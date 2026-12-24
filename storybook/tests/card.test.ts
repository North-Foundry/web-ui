import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { type VNode, createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type CardModule = typeof import('../../src/components/card/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: CardModule;

/**
 * Starts Vite so the tests can render the card through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/card/index.ts') as CardModule;
});

/**
 * Closes the Vite server used to render the card.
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

test('a card carries its size where its parts and the themes find it', async () => {
  assert.match(await render(() => h(ui.Card)), /data-slot="card"[^>]*data-size="default"/);
  assert.match(await render(() => h(ui.Card, { size: 'lg' })), /data-slot="card"[^>]*data-size="lg"/);
});

test('a card and its title take the element their page needs', async () => {
  const html = await render(() => h(ui.Card, { as: 'section' }, () => h(ui.CardTitle, { as: 'h2' }, () => 'Server')));

  assert.match(html, /<section[^>]*data-slot="card"/);
  assert.match(html, /<h2[^>]*data-slot="card-title"/);
});

test('the classes given to a part replace its own', async () => {
  const html = await render(() => h(ui.CardContent, { class: 'px-0' }));

  assert.match(html, /px-0/);
  assert.doesNotMatch(html, /px-\(--card-space\)/);
});
