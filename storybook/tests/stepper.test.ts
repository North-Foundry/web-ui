import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { createServer, type ViteDevServer } from 'vite';
import { afterAll, beforeAll, test } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type StepperModule = typeof import('../../src/components/stepper/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: StepperModule;

/**
 * Starts Vite so the tests can render the stepper through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = (await server.ssrLoadModule(
    '/src/components/stepper/index.ts',
  )) as StepperModule;
});

/**
 * Closes the Vite server used to render the stepper.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders four steps with the second one current.
 */
function steps(props: Record<string, unknown> = {}): Promise<string> {
  return renderToString(
    createSSRApp({
      render: () =>
        h(ui.Stepper, { modelValue: 2, ...props }, () =>
          [1, 2, 3, 4].map((step) =>
            h(ui.StepperItem, { step, key: step }, () => [
              h(ui.StepperTrigger, () => [
                h(ui.StepperIndicator),
                h(ui.StepperTitle, () => `Title ${step}`),
                h(ui.StepperDescription, () => 'More'),
              ]),
              h(ui.StepperSeparator),
            ]),
          ),
        ),
    }),
  );
}

/**
 * Returns the opening tags of the elements with a slot.
 */
function tags(html: string, slot: string): string[] {
  return html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`, 'g')) ?? [];
}

test('steps are done, current or still to come, and only the next one can be chosen', async () => {
  const html = await steps();
  const states = tags(html, 'stepper-item').map((tag) => tag.match(/data-state="(\w+)"/)?.[1]);
  assert.deepEqual(states, ['completed', 'active', 'inactive', 'inactive']);
  const triggers = tags(html, 'stepper-trigger');
  assert.match(triggers[1] ?? '', /aria-current="step"/);
  assert.deepEqual(triggers.map((tag) => /\sdisabled[\s=>]/.test(tag)), [false, false, false, true]);
});

test('without linear every step can be chosen', async () => {
  const triggers = tags(await steps({ linear: false }), 'stepper-trigger');
  assert.ok(triggers.every((tag) => !/\sdisabled[\s=>]/.test(tag)));
});

test('the words come from the translator, and the caller can name the group', async () => {
  const translate = (code: string) => `<${code}>`.replace(/[<>]/g, '!');
  const html = await steps({ translate });
  assert.match(tags(html, 'stepper')[0] ?? '', /aria-label="!stepper\.label!"/);
  assert.equal(html.match(/!stepper\.completed!/g)?.length, 1);
  const named = await steps({ 'aria-label': 'Checkout' });
  assert.match(tags(named, 'stepper')[0] ?? '', /aria-label="Checkout"/);
});

test('the position is announced unless it is turned off', async () => {
  assert.match(await steps(), /role="status"/);
  assert.doesNotMatch(await steps({ announce: false }), /role="status"/);
});

test('titles and descriptions are text that a button may hold', async () => {
  const html = await steps();
  assert.doesNotMatch(html, /<(h4|p)[\s>]/);
  assert.equal(tags(html, 'stepper-separator').length, 4);
});
