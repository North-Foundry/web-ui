import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type SpinnerModule = typeof import('../../src/components/spinner/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: SpinnerModule;

/**
 * Starts Vite so the tests can render the spinner through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/spinner/index.ts') as SpinnerModule;
});

/**
 * Closes the Vite server used to render the spinner.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders one spinner with the given props to HTML through Vue's server renderer.
 */
async function render(props: Record<string, unknown> = {}): Promise<string> {
  return renderToString(createSSRApp({ render: () => h(ui.Spinner, props) }));
}

test('a spinner is a status announced as loading, with its glyph hidden', async () => {
  const html = await render();
  assert.match(html, /^<span[^>]*data-slot="spinner"/);
  assert.match(html, /role="status"/);
  assert.match(html, new RegExp(`aria-label="${ui.SPINNER_LABEL}"`));
  assert.match(html, /<svg[^>]*aria-hidden="true"/);
});

test('a spinner announces its own label', async () => {
  const html = await render({ label: 'Saving' });
  assert.match(html, /aria-label="Saving"/);
});

test('a spinner takes the icon size steps, and a class overrides its size', async () => {
  assert.match(await render(), /class="[^"]*\bsize-4\b/);
  assert.match(await render({ size: 'lg' }), /class="[^"]*\bsize-5\b/);

  const html = await render({ class: 'size-12' });
  assert.match(html, /^<span[^>]*class="[^"]*\bsize-12\b/);
  assert.doesNotMatch(html, /^<span[^>]*class="[^"]*\bsize-4\b/);
});
