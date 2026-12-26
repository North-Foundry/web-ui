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

test('tabs that do not fit go on to another row, within the panel', async () => {
  for (const variant of ['box', 'border', 'lift'] as const) {
    assert.match(tag(await tabs(variant), 'tabs-list'), /\bflex-wrap\b.*\bmax-w-full\b/);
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

test('framed panels keep their content off the edge, unless the caller sets a padding', async () => {
  assert.match(tag(await tabs(), 'tabs-content'), /p-\(--tabs-panel-padding\)/);
  assert.match(tag(await tabs('lift'), 'tabs-content'), /p-\(--tabs-panel-padding,/);
  for (const variant of ['box', 'border'] as const) {
    assert.doesNotMatch(tag(await tabs(variant), 'tabs-content'), /--tabs-panel-padding/);
  }

  const bare = await ssr(() =>
    h(ui.Tabs, { defaultValue: 'a' }, () => h(ui.TabsContent, { value: 'a', class: 'p-0' })),
  );
  assert.doesNotMatch(tag(bare, 'tabs-content'), /--tabs-panel-padding/);
});

test('a theme that frames the panel gives it a padding through the variable', () => {
  const themes = `${root}src/styles/themes/`;
  let framed = 0;
  for (const file of readdirSync(themes).filter((name) => name.endsWith('-chrome.css'))) {
    const css = readFileSync(`${themes}${file}`, 'utf8');
    // The rule that places the panel over its row of tabs, or KITT's for the theme's own kind.
    const rules = css.matchAll(
      /\[data-slot='tabs-content'\]:not\([^{]*\) \{\n([^}]*(?:z-index: 2|--kt-plastic\))[^}]*)\}/g,
    );
    for (const [, body] of rules) {
      framed += 1;
      assert.match(body, /--tabs-panel-padding: /, file);
      assert.doesNotMatch(body, /^ {2}padding: /m, file);
    }
  }
  assert.equal(framed, 8);
});
