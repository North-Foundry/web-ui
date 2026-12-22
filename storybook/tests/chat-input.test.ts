import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ChatInputModule = typeof import('../../src/components/chat-input/index.ts');
type ChatInputSizeModule = typeof import('../../src/components/chat-input/useChatInputSize.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: ChatInputModule;
let size: ChatInputSizeModule;

/**
 * Starts Vite so the tests can load the chat input and render it through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/chat-input/index.ts') as ChatInputModule;
  size = await server.ssrLoadModule('/src/components/chat-input/useChatInputSize.ts') as ChatInputSizeModule;
});

/**
 * Closes the Vite server used to load the chat input.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a tree of vnodes to HTML through Vue's server renderer.
 */
function ssr(render: () => VNode): Promise<string> {
  return renderToString(createSSRApp({ render }));
}

/**
 * Returns the opening tag of the first element matching `tag` and carrying `marker`.
 */
function tagOf(html: string, tag: string, marker = ''): string {
  const found = html.match(new RegExp(`<${tag}[^>]*${marker}[^>]*>`))?.[0];
  assert.ok(found, `Expected a <${tag}> carrying ${marker || 'anything'}`);
  return found;
}

/**
 * Returns the class list of an opening tag.
 */
function classesOf(openingTag: string): string[] {
  return (openingTag.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
}

/**
 * Returns whether an opening tag carries the attribute `name`, ignoring class names that merely
 * contain it, such as `disabled:opacity-50`.
 */
function hasAttribute(openingTag: string, name: string): boolean {
  return new RegExp(`\\s${name}(=|\\s|/?>)`).test(openingTag.replace(/class="[^"]*"/, ''));
}

/**
 * Builds the key event fields that `isSubmitKey` reads, with every modifier off by default.
 */
function key(fields: Partial<import('../../src/components/chat-input/ChatInput.ts').ChatInputKeyEvent> = {}) {
  return {
    key: 'Enter',
    shiftKey: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    isComposing: false,
    keyCode: 13,
    ...fields,
  };
}

test('the layout changes only when the text crosses the one-row boundary', () => {
  const { nextAutoExpanded } = ui;

  assert.equal(nextAutoExpanded(false, undefined, false), false, 'An empty input starts compact');
  assert.equal(nextAutoExpanded(false, undefined, true), true, 'A multiline initial value starts expanded');
  assert.equal(nextAutoExpanded(true, undefined, false), true, 'default-expanded is kept at the first measurement');

  let expanded = false;
  let previous: boolean | undefined;
  const trace: boolean[] = [];
  for (const multiline of [false, false, true, true, true, false, false]) {
    expanded = nextAutoExpanded(expanded, previous, multiline);
    previous = multiline;
    trace.push(expanded);
  }
  assert.deepEqual(trace, [false, false, true, true, true, false, false],
    'The layout must follow edges only, once in each direction');

  expanded = true;
  previous = undefined;
  for (const multiline of [false, false]) {
    expanded = nextAutoExpanded(expanded, previous, multiline);
    previous = multiline;
  }
  assert.equal(expanded, true, 'default-expanded must survive short text and a cleared value');
  expanded = nextAutoExpanded(nextAutoExpanded(expanded, false, true), true, false);
  assert.equal(expanded, false, 'default-expanded collapses once long text is shortened');
});

test('a message can be sent only when it holds text and nothing blocks it', () => {
  const { canSubmitMessage } = ui;
  const ready = { value: 'Hello', disabled: false, readonly: false, loading: false, allowEmptySubmit: false };

  assert.equal(canSubmitMessage(ready), true);
  assert.equal(canSubmitMessage({ ...ready, value: '' }), false, 'Empty text');
  assert.equal(canSubmitMessage({ ...ready, value: ' \n\t ' }), false, 'Whitespace only');
  assert.equal(canSubmitMessage({ ...ready, disabled: true }), false, 'Disabled');
  assert.equal(canSubmitMessage({ ...ready, readonly: true }), false, 'Read-only');
  assert.equal(canSubmitMessage({ ...ready, loading: true }), false, 'Generating');
  assert.equal(canSubmitMessage({ ...ready, value: '', allowEmptySubmit: true }), true, 'Attachments only');
  assert.equal(canSubmitMessage({ ...ready, value: '', allowEmptySubmit: true, loading: true }), false,
    'Generation still blocks an empty submit');
});

test('Enter submits, Shift+Enter and compositions do not', () => {
  const { isSubmitKey } = ui;

  assert.equal(isSubmitKey(key(), true), true, 'Enter');
  assert.equal(isSubmitKey(key(), false), false, 'Enter with submitOnEnter off');
  assert.equal(isSubmitKey(key({ shiftKey: true }), true), false, 'Shift+Enter');
  assert.equal(isSubmitKey(key({ altKey: true }), true), false, 'Alt+Enter');
  assert.equal(isSubmitKey(key({ ctrlKey: true }), false), true, 'Ctrl+Enter always submits');
  assert.equal(isSubmitKey(key({ metaKey: true }), false), true, 'Cmd+Enter always submits');
  assert.equal(isSubmitKey(key({ isComposing: true }), true), false, 'Enter confirming an IME composition');
  assert.equal(isSubmitKey(key({ keyCode: 229 }), true), false, 'Safari reports the confirming Enter as 229');
  assert.equal(isSubmitKey(key({ isComposing: true, metaKey: true }), true), false, 'No shortcut while composing');
  assert.equal(isSubmitKey(key({ key: 'ArrowUp' }), true), false, 'Other keys are never intercepted');
});

test('row limits are whole, positive and ordered', () => {
  const { resolveRows, CHAT_INPUT_DEFAULT_MAX_ROWS } = ui;

  assert.deepEqual(resolveRows(1, 8), { min: 1, max: 8 });
  assert.deepEqual(resolveRows(0, 0), { min: 1, max: 1 });
  assert.deepEqual(resolveRows(3, 2), { min: 3, max: 3 }, 'The maximum never falls below the minimum');
  assert.deepEqual(resolveRows(2.7, 5.9), { min: 2, max: 5 });
  assert.deepEqual(resolveRows(Number.NaN, Number.POSITIVE_INFINITY), { min: 1, max: CHAT_INPUT_DEFAULT_MAX_ROWS });
});

test('line heights are read in pixels, as factors and as normal', () => {
  const { lineHeightOf } = size;

  assert.equal(lineHeightOf({ lineHeight: '20px', fontSize: '14px' }), 20);
  assert.equal(lineHeightOf({ lineHeight: '1.5', fontSize: '16px' }), 24);
  assert.equal(lineHeightOf({ lineHeight: 'normal', fontSize: '10px' }), 12);
});

test('the server renders one labelled textarea in the compact layout', async () => {
  const { ChatInput } = ui;
  const html = await ssr(() => h(ChatInput, { modelValue: '' }));

  assert.equal(html.match(/<textarea/g)?.length, 1, 'One textarea, never an input');
  assert.doesNotMatch(html, /<input/);
  assert.match(tagOf(html, 'div', 'data-slot="chat-input"'), /data-layout="compact"/);

  const textarea = tagOf(html, 'textarea');
  assert.match(textarea, /aria-label="Message"/);
  assert.match(textarea, /rows="1"/);
  assert.match(textarea, /placeholder="Write a message…"/);
  assert.match(textarea, /enterkeyhint="send"/, 'Before mount Enter is assumed to send');
  assert.ok(classesOf(textarea).includes('overflow-y-hidden'));
  assert.ok(!classesOf(textarea).includes('min-h-16'), 'The textarea minimum height must be cleared');

  const submit = tagOf(html, 'button', 'data-slot="chat-input-submit"');
  assert.match(submit, /aria-label="Send message"/);
  assert.match(submit, /type="button"/, 'The send button must not submit a surrounding form');
  assert.ok(hasAttribute(submit, 'disabled'), 'An empty message cannot be sent');

  assert.equal(html.match(/data-slot="input-group-addon"/g)?.length, 1, 'No addon is rendered for an absent leading slot');
});

test('the expanded layout can start or be pinned without text', async () => {
  const { ChatInput } = ui;

  const initial = await ssr(() => h(ChatInput, { modelValue: '', defaultExpanded: true, minRows: 3 }));
  assert.match(tagOf(initial, 'div', 'data-slot="chat-input"'), /data-layout="expanded"/);
  assert.match(tagOf(initial, 'textarea'), /rows="3"/);

  const pinned = await ssr(() => h(ChatInput, { modelValue: '', layout: 'expanded' }));
  assert.match(tagOf(pinned, 'div', 'data-slot="chat-input"'), /data-layout="expanded"/);
  assert.ok(classesOf(tagOf(pinned, 'textarea')).includes('col-span-3'), 'The textarea takes the whole first row');
});

test('slots, generation and disabled states render the right controls', async () => {
  const { ChatInput } = ui;

  const withSlots = await ssr(() =>
    h(ChatInput, { modelValue: 'Hello' }, {
      leading: () => h('button', { 'aria-label': 'Attach' }),
      trailing: () => h('button', { 'aria-label': 'Dictate' }),
    }),
  );
  const addons = withSlots.match(/<div[^>]*data-slot="input-group-addon"[^>]*>/g) ?? [];
  assert.equal(addons.length, 2);
  assert.ok(classesOf(addons[0] ?? '').includes('col-start-1'), 'Leading controls take the first column');
  assert.ok(classesOf(addons[1] ?? '').includes('col-start-3'), 'Trailing controls take the last column');
  assert.ok(classesOf(tagOf(withSlots, 'textarea')).includes('pl-1.5'), 'The text sits as far from a leading control as the control from the edge');
  assert.ok(!hasAttribute(tagOf(withSlots, 'button', 'data-slot="chat-input-submit"'), 'disabled'), 'Text can be sent');

  const generating = await ssr(() => h(ChatInput, { modelValue: '', loading: true }));
  const stop = tagOf(generating, 'button', 'data-slot="chat-input-submit"');
  assert.match(stop, /aria-label="Stop generating"/);
  assert.ok(!hasAttribute(stop, 'disabled'), 'Stop stays available while generating');
  assert.ok(!hasAttribute(tagOf(generating, 'textarea'), 'disabled') && !hasAttribute(tagOf(generating, 'textarea'), 'readonly'),
    'Typing stays possible while generating');

  const disabled = await ssr(() => h(ChatInput, { modelValue: 'Hello', disabled: true, loading: true }));
  assert.ok(hasAttribute(tagOf(disabled, 'textarea'), 'disabled'));
  assert.ok(hasAttribute(tagOf(disabled, 'button', 'data-slot="chat-input-submit"'), 'disabled'), 'A disabled input cannot be stopped either');

  const custom = await ssr(() =>
    h(ChatInput, { modelValue: 'Hello' }, {
      submit: (props: { canSubmit: boolean; loading: boolean }) =>
        h('button', { 'data-can-submit': String(props.canSubmit), 'data-loading': String(props.loading) }),
    }),
  );
  assert.doesNotMatch(custom, /data-slot="chat-input-submit"/, 'The submit slot replaces the default button');
  assert.match(custom, /data-can-submit="true"/);
  assert.match(custom, /data-loading="false"/);
});

test('attributes reach the textarea and classes reach the field', async () => {
  const { ChatInput } = ui;
  const html = await ssr(() =>
    h(ChatInput, {
      modelValue: '',
      class: 'shadow-none',
      name: 'message',
      maxlength: 4000,
      'aria-describedby': 'hint',
      label: 'Your message',
      submitOnEnter: false,
    }),
  );

  const textarea = tagOf(html, 'textarea');
  assert.match(textarea, /name="message"/);
  assert.match(textarea, /maxlength="4000"/);
  assert.match(textarea, /aria-describedby="hint"/);
  assert.match(textarea, /aria-label="Your message"/);
  assert.doesNotMatch(textarea, /enterkeyhint/, 'Enter inserts a line when submitOnEnter is off');
  assert.ok(classesOf(tagOf(html, 'div', 'data-slot="chat-input"')).includes('shadow-none'));
});
