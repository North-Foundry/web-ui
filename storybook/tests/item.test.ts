import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { type VNode, createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ItemModule = typeof import('../../src/components/item/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: ItemModule;

/**
 * Starts Vite so the tests can render the item through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/item/index.ts') as ItemModule;
});

/**
 * Closes the Vite server used to render the item.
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

test('an item carries its variant and size where the themes find them', async () => {
  assert.match(await render(() => h(ui.Item)), /data-slot="item"[^>]*data-variant="default"[^>]*data-size="default"/);
  assert.match(
    await render(() => h(ui.Item, { variant: 'muted', size: 'xs' })),
    /data-variant="muted"[^>]*data-size="xs"/,
  );
});

test('an item is a list entry only inside a group', async () => {
  assert.doesNotMatch(await render(() => h(ui.Item)), /role=/);

  const list = await render(() => h(ui.ItemGroup, () => [h(ui.Item), h(ui.Item)]));
  assert.match(list, /role="list"/);
  assert.equal(list.match(/role="listitem"/g)?.length, 2);
});

test('a link used as the item keeps its own role in a group', async () => {
  const list = await render(() => h(ui.ItemGroup, () => h(ui.Item, { asChild: true }, () => h('a', { href: '#x' }, 'Members'))));
  assert.match(list, /<a[^>]*data-slot="item"/);
  assert.doesNotMatch(list, /role="listitem"/);
});

test('a joined group closes the gap and joins its items, whether wrapped or not', async () => {
  const joined = await render(() =>
    h(ui.ItemGroup, { joined: true }, () => [
      h(ui.Item),
      h('div', { role: 'listitem' }, h(ui.Item, { as: 'button' })),
    ]),
  );
  assert.doesNotMatch(joined, /\bgap-2\b/);
  assert.equal(joined.match(/\brounded-none\b/g)?.length, 2);

  const separate = await render(() => h(ui.ItemGroup, () => h(ui.Item)));
  assert.match(separate, /\bgap-2\b/);
  assert.doesNotMatch(separate, /\brounded-none\b/);
});
