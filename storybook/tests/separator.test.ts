import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type SeparatorModule = typeof import('../../src/components/separator/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: SeparatorModule;

/**
 * Starts Vite so the tests can render the separator through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule(
    '/src/components/separator/index.ts',
  ) as SeparatorModule;
});

/**
 * Closes the Vite server used to render the separator.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a tree of vnodes to HTML through Vue's server renderer.
 */
function ssr(render: () => VNode): Promise<string> {
  return renderToString(createSSRApp({ render }));
}

test('a separator is a decorative line across its container unless told otherwise', async () => {
  const line = await ssr(() => h(ui.Separator, { class: 'my-4' }));
  assert.match(line, /data-slot="separator"/);
  assert.match(line, /data-orientation="horizontal"/);
  assert.match(line, /role="none"/);
  assert.match(line, /class="[^"]*\bmy-4\b/);

  const announced = await ssr(() => h(ui.Separator, { decorative: false }));
  assert.match(announced, /role="separator"/);
  assert.doesNotMatch(announced, /aria-orientation/);
});

test('a vertical separator says so when it is announced', async () => {
  const html = await ssr(() => h(ui.Separator, { orientation: 'vertical', decorative: false }));
  assert.match(html, /data-orientation="vertical"/);
  assert.match(html, /aria-orientation="vertical"/);
});

test('every framed theme draws its own separator', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome.
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    assert.match(readFileSync(themes + file, 'utf8'), /data-slot='separator'/, file);
  }
});
