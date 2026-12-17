import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type SonnerModule = typeof import('../../src/components/sonner/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: SonnerModule;

/**
 * Starts Vite so the tests can render the toaster through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/sonner/index.ts') as SonnerModule;
});

/**
 * Closes the Vite server used to render the toaster.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a toaster with the given props.
 */
async function renderToaster(props: Record<string, unknown> = {}): Promise<string> {
  return renderToString(createSSRApp({ render: () => h(ui.Toaster, props) }));
}

test('a toaster sits bottom right, inherits the page font and carries its slot', async () => {
  const html = await renderToaster();

  assert.match(html, /<ol data-sonner-toaster[^>]*class="toaster group font-\[inherit\]"/);
  assert.match(html, /data-y-position="bottom" data-x-position="right"/);
  assert.match(html, /data-slot="toaster"/);
});

test('a toaster keeps the caller\'s class and position', async () => {
  const html = await renderToaster({ class: 'mt-4', position: 'top-left' });

  assert.match(html, /class="toaster group font-\[inherit\] mt-4"/);
  assert.match(html, /data-y-position="top" data-x-position="left"/);
});
