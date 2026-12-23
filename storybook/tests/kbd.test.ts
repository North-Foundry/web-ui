import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type KbdModule = typeof import('../../src/components/kbd/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: KbdModule;

/**
 * Starts Vite so the tests can render the keys through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/kbd/index.ts') as KbdModule;
});

/**
 * Closes the Vite server used to render the keys.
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

test('a key is a kbd element that keeps its label and takes extra classes', async () => {
  const html = await ssr(() => h(ui.Kbd, { class: 'h-8' }, () => 'Esc'));
  assert.match(html, /^<kbd[^>]*data-slot="kbd"/);
  assert.match(html, />(?:<!--\[-->)?Esc/);
  assert.match(html, /class="[^"]*\bh-8\b/);
  assert.doesNotMatch(html, /class="[^"]*\bh-5\b/);
});

test('a group nests its keys in one kbd element', async () => {
  const html = await ssr(() =>
    h(ui.KbdGroup, null, () => [h(ui.Kbd, null, () => 'Ctrl'), h(ui.Kbd, null, () => 'B')]),
  );
  assert.match(html, /^<kbd[^>]*data-slot="kbd-group"/);
  assert.equal(html.match(/data-slot="kbd"/g)?.length, 2);
});

test('every framed theme draws its own key', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome.
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    assert.match(readFileSync(themes + file, 'utf8'), /data-slot='kbd'/, file);
  }
});
