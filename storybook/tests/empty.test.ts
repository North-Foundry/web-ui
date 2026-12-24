import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { type VNode, createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type EmptyModule = typeof import('../../src/components/empty/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: EmptyModule;

/**
 * Starts Vite so the tests can render the empty state through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/empty/index.ts') as EmptyModule;
});

/**
 * Closes the Vite server used to render the empty state.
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

test('an empty state carries its variant and size where the themes find them', async () => {
  assert.match(await render(() => h(ui.Empty)), /data-slot="empty"[^>]*data-variant="default"[^>]*data-size="default"/);
  assert.match(
    await render(() => h(ui.Empty, { variant: 'outline', size: 'sm' })),
    /data-variant="outline"[^>]*data-size="sm"/,
  );
});

test('an empty state is announced only as its user asks', async () => {
  assert.doesNotMatch(await render(() => h(ui.Empty)), /role=/);
  assert.match(await render(() => h(ui.Empty, { role: 'status' })), /role="status"[^>]*data-slot="empty"|data-slot="empty"[^>]*role="status"/);
});

test('the media marks a failure where the themes find it', async () => {
  assert.match(
    await render(() => h(ui.EmptyMedia, { variant: 'destructive' })),
    /data-slot="empty-media"[^>]*data-variant="destructive"/,
  );
});
