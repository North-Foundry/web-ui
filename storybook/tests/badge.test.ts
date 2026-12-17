import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type BadgeModule = typeof import('../../src/components/badge/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: BadgeModule;

/**
 * Starts Vite so the tests can render the badge through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/badge/index.ts') as BadgeModule;
});

/**
 * Closes the Vite server used to render the badge.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders one badge with the given props to HTML through Vue's server renderer.
 */
async function render(props: Record<string, unknown> = {}): Promise<string> {
  return renderToString(createSSRApp({ render: () => h(ui.Badge, props, () => 'New') }));
}

test('a badge carries its variant on data-variant, default when none is given', async () => {
  assert.match(await render(), /data-slot="badge"[^>]*data-variant="default"/);
  assert.match(await render({ variant: 'outline' }), /data-variant="outline"/);
});
