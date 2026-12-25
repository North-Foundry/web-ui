import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { type VNode, createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type SkeletonModule = typeof import('../../src/components/skeleton/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: SkeletonModule;

/**
 * Starts Vite so the tests can render the skeleton through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/skeleton/index.ts') as SkeletonModule;
});

/**
 * Closes the Vite server used to render the skeleton.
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

test('a skeleton is hidden from screen readers and takes its size from its user', async () => {
  const html = await render(() => h(ui.Skeleton, { class: 'h-3 w-10 rounded-full' }));
  assert.match(html, /data-slot="skeleton"/);
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /class="[^"]*h-3 w-10 rounded-full"/);
  assert.doesNotMatch(html, /[\s"]rounded[\s"]/);
});

test('a skeleton stands still when motion is reduced', async () => {
  assert.match(await render(() => h(ui.Skeleton)), /animate-pulse[^"]*motion-reduce:animate-none/);
});
