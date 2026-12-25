import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type AlertModule = typeof import('../../src/components/alert/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: AlertModule;

/**
 * Starts Vite so the tests can render the alert through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/alert/index.ts') as AlertModule;
});

/**
 * Closes the Vite server used to render the alert.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders one alert with the given props to HTML through Vue's server renderer.
 */
async function render(props: Record<string, unknown> = {}): Promise<string> {
  return renderToString(createSSRApp({ render: () => h(ui.Alert, props, () => 'Saved') }));
}

test('an alert carries its variant on data-variant, default when none is given', async () => {
  assert.match(await render(), /data-slot="alert"[^>]*data-variant="default"/);
  assert.match(await render({ variant: 'warning' }), /data-variant="warning"/);
  assert.match(await render({ variant: 'success' }), /data-variant="success"/);
  assert.match(await render({ variant: 'destructive' }), /data-variant="destructive"/);
});

test('only a destructive alert interrupts screen readers, unless the caller sets the role', async () => {
  assert.match(await render(), /role="status"/);
  assert.match(await render({ variant: 'warning' }), /role="status"/);
  assert.match(await render({ variant: 'success' }), /role="status"/);
  assert.match(await render({ variant: 'destructive' }), /role="alert"/);
  assert.match(await render({ variant: 'destructive', role: 'status' }), /role="status"/);
});
