import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type TabsModule = typeof import('../../src/components/tabs/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: TabsModule;

/**
 * Starts Vite so the tests can render the tabs through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule(
    '/src/components/tabs/index.ts',
  ) as TabsModule;
});

/**
 * Closes the Vite server used to render the tabs.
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

/**
 * Renders two tabs and their panels in a kind, or in the theme's own without one.
 */
function tabs(variant?: 'box' | 'border' | 'lift'): Promise<string> {
  return ssr(() =>
    h(ui.Tabs, { variant, defaultValue: 'a' }, () => [
      h(ui.TabsList, () => [
        h(ui.TabsTrigger, { value: 'a' }, () => 'A'),
        h(ui.TabsTrigger, { value: 'b' }, () => 'B'),
      ]),
      h(ui.TabsContent, { value: 'a' }, () => 'Panel'),
    ]),
  );
}

/**
 * Returns the opening tag of the first element with a slot.
 */
function tag(html: string, slot: string): string {
  return html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? '';
}

test('tabs without a kind leave the choice to the theme', async () => {
  assert.doesNotMatch(await tabs(), /data-variant/);
});

test('the root, the row and the panel carry the kind, and the tabs do not', async () => {
  for (const variant of ['box', 'border', 'lift'] as const) {
    const html = await tabs(variant);
    for (const slot of ['tabs', 'tabs-list', 'tabs-content']) {
      assert.match(tag(html, slot), new RegExp(`data-variant="${variant}"`));
    }
    // Themes style any trigger with a variant as a button.
    assert.doesNotMatch(tag(html, 'tabs-trigger'), /data-variant/);
  }
});

test('every framed theme draws the three kinds of tabs', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome.
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    const css = readFileSync(`${themes}${file}`, 'utf8');
    for (const variant of ['box', 'border', 'lift']) {
      const own = `\\[data-slot='tabs-list'\\]\\[data-variant='${variant}'\\]`;
      const native = `\\[data-slot='tabs-list'\\]:not\\((?![^)]*'${variant}')[^)]*'`;
      assert.match(css, new RegExp(`${own}|${native}`), `${file} draws ${variant}`);
    }
  }
});

test('underlined tabs keep a wider gap than keys in a tray, and folder tabs none', async () => {
  /**
   * Reads the classes of the root of a kind of tabs.
   */
  const root = async (variant: 'box' | 'border' | 'lift') =>
    (await tabs(variant)).match(/<div[^>]*data-slot="tabs"[^>]*>/)?.[0] ?? '';

  assert.match(await root('border'), /\bgap-4\b/);
  assert.match(await root('box'), /\bgap-2\b/);
  assert.match(await root('lift'), /\bgap-0\b/);
});
