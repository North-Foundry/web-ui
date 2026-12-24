import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type MenuModule = typeof import('../../src/components/dropdown-menu/index.ts');
type RekaModule = typeof import('./fixtures/reka-menu.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let menu: MenuModule;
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
  menu = await server.ssrLoadModule(
    '/src/components/dropdown-menu/index.ts',
  ) as MenuModule;
  reka = await server.ssrLoadModule('/storybook/tests/fixtures/reka-menu.ts') as RekaModule;
});

/**
 * Closes the Vite server used to render the menu.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders an open menu holding the rows built by `rows` and returns its markup. The panel's portal
 * renders nothing on the server, so the rows sit in reka's own panel, which renders in place.
 * Classes are left out, as their variants would match the attributes the tests look for, and so
 * are the comments Vue leaves around fragments.
 */
async function renderOpenMenu(rows: () => unknown): Promise<string> {
  const html = await renderToString(
    createSSRApp({
      render: () =>
        h(menu.DropdownMenu, { open: true, modal: false }, () => [
          h(menu.DropdownMenuTrigger, null, () => 'Open'),
          h(reka.DropdownMenuContent, null, rows as never),
        ]),
    }),
  );
  return html.replace(/ class="[^"]*"/g, '').replace(/<!--[[\]]-->/g, '');
}

test('a checked option shows its check in the gutter, and an unchecked one does not', async () => {
  const html = await renderOpenMenu(() => [
    h(menu.DropdownMenuCheckboxItem, { modelValue: true }, () => 'Toolbar'),
    h(menu.DropdownMenuCheckboxItem, { modelValue: false }, () => 'Status bar'),
  ]);

  assert.equal(html.match(/data-slot="dropdown-menu-checkbox-item"/g)?.length, 2);
  assert.equal(html.match(/role="menuitemcheckbox"/g)?.length, 2);
  assert.equal(html.match(/data-slot="dropdown-menu-checkbox-indicator"/g)?.length, 2);
  assert.equal(html.match(/data-slot="dropdown-menu-check"/g)?.length, 1);
});

test('a sub-trigger ends with its arrow and an inset row is marked for alignment', async () => {
  const html = await renderOpenMenu(() => [
    h(menu.DropdownMenuSub, null, () => [
      h(menu.DropdownMenuSubTrigger, { inset: true }, () => 'Sort by'),
    ]),
    h(menu.DropdownMenuItem, { inset: true }, () => 'Refresh'),
    h(menu.DropdownMenuItem, null, () => 'Copy'),
  ]);

  assert.match(html, /data-slot="dropdown-menu-sub-trigger" data-inset[ >]/);
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(html, /Sort by<svg[^>]*data-slot="dropdown-menu-sub-arrow"/);
  assert.equal(html.match(/data-slot="dropdown-menu-item"[^>]*data-inset[ >]/g)?.length, 1);
});

test('a shortcut sits at the end of its item', async () => {
  const html = await renderOpenMenu(() =>
    h(menu.DropdownMenuItem, null, () => [
      'Refresh',
      h(menu.DropdownMenuShortcut, null, () => 'F5'),
    ]),
  );

  assert.match(html, /Refresh<span data-slot="dropdown-menu-shortcut">F5<\/span>/);
});

test('the account heading shows its avatar only on request and is marked either way', async () => {
  const account = { name: 'Ada Lovelace', description: 'ada@example.com' };
  const plain = await renderOpenMenu(() => h(menu.DropdownMenuAccount, account, () => 'Owner'));
  const pictured = await renderOpenMenu(() =>
    h(menu.DropdownMenuAccount, { ...account, avatar: true }),
  );

  for (const html of [plain, pictured]) {
    assert.match(html, /data-slot="dropdown-menu-label"[^>]*data-account/);
    assert.match(html, /Ada Lovelace<\/span><span>ada@example\.com/);
  }

  assert.match(plain, /ada@example\.com<\/span>Owner/);
  assert.doesNotMatch(plain, /data-slot="avatar"/);
  assert.match(pictured, /data-slot="avatar"/);
});
