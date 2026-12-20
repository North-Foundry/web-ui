import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ScrollAreaModule = typeof import('../../src/components/scroll-area/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let scrollArea: ScrollAreaModule;

/**
 * Starts Vite so the tests can render the scroll area through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  scrollArea = await server.ssrLoadModule(
    '/src/components/scroll-area/index.ts',
  ) as ScrollAreaModule;
});

/**
 * Closes the Vite server used to render the scroll area.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a component tree built by `tree` through Vue SSR.
 */
async function render(tree: () => unknown): Promise<string> {
  return renderToString(createSSRApp({ render: tree as never }));
}

test('a scroll area wraps its content in a viewport the themes can find', async () => {
  const html = await render(() =>
    h(scrollArea.ScrollArea, { class: 'h-40' }, () => h('p', null, 'Release notes')),
  );
  assert.match(html, /data-slot="scroll-area"[^>]*class="[^"]*h-40/);
  assert.match(html, /data-slot="scroll-area-viewport"/);
  assert.match(html, /Release notes/);
});

test('the viewport scrolls vertically only while its content overflows', async () => {
  const html = await render(() => h(scrollArea.ScrollArea, null, () => 'Content'));
  const viewport = html.match(/<div[^>]*data-slot="scroll-area-viewport"[^>]*>/)?.[0] ?? '';
  assert.match(viewport, /overflow-y:\s*auto/);
});
