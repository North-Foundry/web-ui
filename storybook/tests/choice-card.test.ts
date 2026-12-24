import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { type VNode, createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type UiModule = typeof import('../../src/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: UiModule;

/**
 * Starts Vite so the tests can render the choice cards through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/index.ts') as UiModule;
});

/**
 * Closes the Vite server used to render the choice cards.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a tree to HTML through Vue's server renderer.
 */
async function render(tree: () => VNode): Promise<string> {
  return renderToString(createSSRApp({ render: tree }));
}

/**
 * Renders two choice cards in a radio group with the given attributes on the first card.
 */
function cards(card: Record<string, unknown> = {}, group: Record<string, unknown> = {}): Promise<string> {
  return render(() =>
    h(ui.RadioGroup, { modelValue: 'mirror', ...group }, () => [
      h(ui.ChoiceCard, { id: 'mirror', value: 'mirror', title: 'Mirror', description: 'Shares folders.', ...card }),
      h(ui.ChoiceCard, { id: 'own', value: 'own', title: 'Independent' }),
    ]),
  );
}

/**
 * Returns the opening tag of the radio with the given id.
 */
function radio(html: string, id: string): string {
  return html.match(new RegExp(`<button[^>]* id="${id}"[^>]*>`))?.[0] ?? '';
}

test('the card labels its radio, named by the title and described by the description', async () => {
  const html = await cards();
  assert.match(html, /<label[^>]*for="mirror"/);
  assert.match(radio(html, 'mirror'), /aria-labelledby="mirror-title"/);
  assert.match(radio(html, 'mirror'), /aria-describedby="mirror-description"/);
  assert.match(html, /id="mirror-title"[^>]*>(?:<!--.-->)*Mirror</);
  assert.match(html, /id="mirror-description"[^>]*>(?:<!--.-->)*\s*Shares folders\./);
  assert.match(radio(html, 'mirror'), /aria-checked="true"/);
  assert.match(radio(html, 'own'), /aria-checked="false"/);
  assert.doesNotMatch(radio(html, 'own'), /aria-describedby/);
});

test('the class goes to the card and other attributes to the radio', async () => {
  const html = await cards({ class: 'mine', 'data-test': 'yes' });
  assert.match(html, /<label[^>]*class="[^"]*mine/);
  assert.doesNotMatch(radio(html, 'mirror'), /mine/);
  assert.match(radio(html, 'mirror'), /data-test="yes"/);
});

test('a card is dimmed and off on its own or with its whole group', async () => {
  const one = await cards({ disabled: true });
  assert.match(radio(one, 'mirror'), / data-disabled/);
  assert.doesNotMatch(radio(one, 'own'), / data-disabled/);
  assert.equal(one.match(/data-disabled="true"/g)?.length, 1);
  const all = await cards({}, { disabled: true });
  assert.match(radio(all, 'own'), / data-disabled/);
  assert.equal(all.match(/data-disabled="true"/g)?.length, 2);
});
