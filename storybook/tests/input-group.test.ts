import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type Component, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type InputGroupModule = typeof import('../../src/components/input-group/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: InputGroupModule;

/**
 * Starts Vite so the tests can render the input group through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/input-group/index.ts') as InputGroupModule;
});

/**
 * Closes the Vite server used to render the input group.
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
 * Returns the class list of the first element carrying the given `data-slot`.
 */
function classesOf(html: string, slot: string): string[] {
  const tag = html.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`))?.[0];
  assert.ok(tag, `Expected an element with data-slot="${slot}"`);
  return (tag.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
}

/**
 * Lists the classes of a control that would draw a field surface of their own: a background, a
 * border, a shadow, a ring or an opacity other than the neutral values the group control sets.
 * Text-entry concerns (`placeholder:`, `selection:`, `file:`) are not surfaces.
 */
function surfaceLeaks(classes: string[]): string[] {
  const neutral = new Set(['bg-transparent', 'border-0', 'shadow-none', 'ring-0', 'opacity-100']);
  return classes.filter((name) => {
    const variants = name.split(':');
    const utility = variants.pop() ?? '';
    if (variants.some((variant) => ['placeholder', 'selection', 'file'].includes(variant))) {
      return false;
    }
    const isSurface = /^(bg-|shadow-|opacity-|border$|border-\d|ring-\d|ring-\[)/.test(utility);
    return isSurface && !neutral.has(utility);
  });
}

test('the group control draws no surface of its own in any state', async () => {
  const { InputGroup, InputGroupInput, InputGroupTextarea } = ui;

  for (const control of [InputGroupInput, InputGroupTextarea] as Component[]) {
    const html = await ssr(() => h(InputGroup, null, () => h(control, { 'aria-label': 'Field' })));
    const classes = classesOf(html, 'input-group-control');
    assert.deepEqual(surfaceLeaks(classes), [], 'Surface utilities must be cleared with their own variants');
    assert.ok(classes.includes('dark:hover:bg-transparent'), 'The dark hover background must be cleared');
  }
});

test('the group owns hover, focus, invalid and disabled for its control only', async () => {
  const { InputGroup, InputGroupInput } = ui;
  const classes = classesOf(await ssr(() => h(InputGroup, null, () => h(InputGroupInput))), 'input-group');

  assert.ok(classes.includes('hover:border-rule-strong'));
  assert.ok(!classes.some((name) => name.startsWith('hover:bg-') || name.includes(':hover:bg-')),
    'Hover must not change the background');
  for (const state of [':focus-visible]', '[aria-invalid=true]]', ':disabled]']) {
    const scoped = classes.filter((name) => name.includes(state));
    assert.ok(scoped.length > 0, `The group must style ${state}`);
    assert.ok(scoped.every((name) => name.includes('[data-slot=input-group-control]')),
      `${state} must only follow the control, not a button inside an addon`);
  }
});

test('group buttons do not submit a form unless asked to', async () => {
  const { InputGroupButton } = ui;
  const plain = await ssr(() => h(InputGroupButton, { 'aria-label': 'Clear' }));
  const submit = await ssr(() => h(InputGroupButton, { type: 'submit' }, () => 'Search'));

  assert.match(plain, /<button[^>]*type="button"/);
  assert.match(submit, /<button[^>]*type="submit"/);
});
