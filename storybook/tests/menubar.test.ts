import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type MenubarModule = typeof import('../../src/components/menubar/index.ts');
type RekaModule = typeof import('./fixtures/reka-menu.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: MenubarModule;
let reka: RekaModule;

/**
 * Starts Vite so the tests can render the menu bar through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule(
    '/src/components/menubar/index.ts',
  ) as MenubarModule;
  reka = await server.ssrLoadModule('/storybook/tests/fixtures/reka-menu.ts') as RekaModule;
});

/**
 * Closes the Vite server used to render the menu bar.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a bar whose File menu is open and holds the rows built by `rows`, next to a closed and
 * disabled Help menu, and returns its markup. The rows sit in reka's own panel, as the portal of
 * ours renders nothing on the server. Classes and Vue's fragment comments are left out.
 */
async function renderBar(rows: () => unknown): Promise<string> {
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(ui.Menubar, { modelValue: 'file' }, () => [
          h(ui.MenubarMenu, { value: 'file' }, () => [
            h(ui.MenubarTrigger, null, () => 'File'),
            h(reka.MenubarContent, null, rows as never),
          ]),
          h(ui.MenubarMenu, { value: 'help' }, () => [
            h(ui.MenubarTrigger, { disabled: true }, () => 'Help'),
          ]),
        ]),
    }),
  );
  return html.replace(/ class="[^"]*"/g, '').replace(/<!--[[\]]-->/g, '');
}

test('the bar holds a title per menu and marks the open and the disabled one', async () => {
  const html = await renderBar(() => h(ui.MenubarItem, null, () => 'New'));
  const titles = html.match(/<button[^>]*data-slot="menubar-trigger"[^>]*>/g) ?? [];

  assert.match(html, /role="menubar"/);
  assert.match(html, /data-slot="menubar"/);
  assert.equal(titles.length, 2);
  assert.match(titles[0]!, /data-state="open"/);
  assert.match(titles[1]!, /data-state="closed"/);
  assert.match(titles[1]!, /data-disabled/);
});

test('only the chosen check and radio rows show their mark', async () => {
  const html = await renderBar(() => [
    h(ui.MenubarCheckboxItem, { modelValue: true }, () => 'Toolbar'),
    h(ui.MenubarCheckboxItem, { modelValue: false }, () => 'Status bar'),
    h(ui.MenubarRadioGroup, { modelValue: 'fit' }, () => [
      h(ui.MenubarRadioItem, { value: 'fit' }, () => 'Fit to window'),
      h(ui.MenubarRadioItem, { value: 'actual' }, () => 'Actual size'),
    ]),
  ]);

  assert.equal(html.match(/role="menuitemcheckbox"/g)?.length, 2);
  assert.equal(html.match(/data-slot="menubar-check"/g)?.length, 1);
  assert.equal(html.match(/role="menuitemradio"/g)?.length, 2);
  assert.equal(html.match(/data-slot="menubar-radio-dot"/g)?.length, 1);
});

test('a submenu title ends with its arrow and an item with its shortcut', async () => {
  const html = await renderBar(() => [
    h(ui.MenubarItem, null, () => ['New', h(ui.MenubarShortcut, null, () => 'Ctrl+N')]),
    h(ui.MenubarSub, null, () => [h(ui.MenubarSubTrigger, { inset: true }, () => 'Share')]),
  ]);

  assert.match(html, /New<span data-slot="menubar-shortcut">Ctrl\+N<\/span>/);
  assert.match(html, /data-slot="menubar-sub-trigger" data-inset[ >]/);
  assert.match(html, /Share<svg[^>]*data-slot="menubar-sub-arrow"/);
});

test('every framed theme draws its own menu bar', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome.
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    assert.match(readFileSync(themes + file, 'utf8'), /data-slot='menubar'/, file);
  }
});
