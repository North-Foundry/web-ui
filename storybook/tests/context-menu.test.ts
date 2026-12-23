import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ContextMenuModule = typeof import('../../src/components/context-menu/index.ts');
type RekaModule = typeof import('./fixtures/reka-menu.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: ContextMenuModule;
let reka: RekaModule;

/**
 * Starts Vite so the tests can render the menu through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule(
    '/src/components/context-menu/index.ts',
  ) as ContextMenuModule;
  reka = await server.ssrLoadModule('/storybook/tests/fixtures/reka-menu.ts') as RekaModule;
});

/**
 * Closes the Vite server used to render the menu.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders an open menu holding the rows built by `rows`, below its area, and returns its markup.
 * The rows sit in reka's own panel, as the portal of ours renders nothing on the server. Classes
 * and Vue's fragment comments are left out.
 */
async function renderMenu(rows: () => unknown): Promise<string> {
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(ui.ContextMenu, { open: true, modal: false }, () => [
          h(ui.ContextMenuTrigger, { as: 'div', tabindex: 0 }, () => 'Files'),
          h(reka.ContextMenuContent, null, rows as never),
        ]),
    }),
  );
  return html.replace(/ class="[^"]*"/g, '').replace(/<!--[[\]]-->/g, '');
}

test('the area is the element asked for and knows whether its menu is open', async () => {
  const html = await renderMenu(() => h(ui.ContextMenuItem, null, () => 'Copy'));
  const area = html.match(/<div[^>]*data-slot="context-menu-trigger"[^>]*>/)?.[0] ?? '';

  assert.match(area, /data-state="open"/);
  assert.match(area, /tabindex="0"/);
  assert.match(html, /role="menu"/);
  assert.match(html, /data-slot="context-menu-item" data-variant="default"/);
});

test('only the chosen check and radio rows show their mark', async () => {
  const html = await renderMenu(() => [
    h(ui.ContextMenuCheckboxItem, { modelValue: true }, () => 'Show hidden files'),
    h(ui.ContextMenuCheckboxItem, { modelValue: false }, () => 'Show extensions'),
    h(ui.ContextMenuRadioGroup, { modelValue: 'name' }, () => [
      h(ui.ContextMenuRadioItem, { value: 'name' }, () => 'Name'),
      h(ui.ContextMenuRadioItem, { value: 'date' }, () => 'Date'),
    ]),
  ]);

  assert.equal(html.match(/role="menuitemcheckbox"/g)?.length, 2);
  assert.equal(html.match(/data-slot="context-menu-check"/g)?.length, 1);
  assert.equal(html.match(/role="menuitemradio"/g)?.length, 2);
  assert.equal(html.match(/data-slot="context-menu-radio-dot"/g)?.length, 1);
});

test('a submenu title ends with its arrow and an item with its shortcut', async () => {
  const html = await renderMenu(() => [
    h(ui.ContextMenuItem, null, () => ['Copy', h(ui.ContextMenuShortcut, null, () => 'Ctrl+C')]),
    h(ui.ContextMenuSub, null, () => [
      h(ui.ContextMenuSubTrigger, { inset: true }, () => 'Send to'),
    ]),
  ]);

  assert.match(html, /Copy<span data-slot="context-menu-shortcut">Ctrl\+C<\/span>/);
  assert.match(html, /data-slot="context-menu-sub-trigger" data-inset[ >]/);
  assert.match(html, /Send to<svg[^>]*data-slot="context-menu-sub-arrow"/);
});

test('every framed theme draws the panel of its menus', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    // Windows 7 is drawn by the Vista chrome.
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    assert.match(readFileSync(themes + file, 'utf8'), /data-slot='context-menu-content'/, file);
  }
});
