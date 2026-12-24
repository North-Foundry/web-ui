import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { type ViteDevServer, createServer } from 'vite';
import { afterAll, beforeAll, test } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type SidebarModule = typeof import('../../src/components/sidebar/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let sidebar: SidebarModule;

/**
 * Starts Vite so the tests can render the sidebar through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  sidebar = await server.ssrLoadModule('/src/components/sidebar/index.ts') as SidebarModule;
});

/**
 * Closes the Vite server used to render the sidebar.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a sidebar that collapses to icons, with one current row, its badge and a trigger.
 */
async function renderSidebar(defaultOpen?: boolean): Promise<string> {
  const app = createSSRApp({
    /**
     * Puts the row in the provider and the sidebar.
     */
    render: () =>
      h(sidebar.SidebarProvider, { defaultOpen }, () => [
        h(sidebar.Sidebar, { collapsible: 'icon' }, () =>
          h(sidebar.SidebarMenuItem, null, () => [
            h(sidebar.SidebarMenuButton, { isActive: true, tooltip: 'Inbox' }, () =>
              h('span', 'Inbox'),
            ),
            h(sidebar.SidebarMenuBadge, null, () => '12'),
          ]),
        ),
        h(sidebar.SidebarTrigger, { label: 'Open or close' }),
      ]),
  });
  return renderToString(app);
}

test('the sidebar is open until it is collapsed', async () => {
  assert.match(await renderSidebar(), /data-state="expanded" data-collapsible(?:="")? /);
  assert.match(await renderSidebar(false), /data-state="collapsed" data-collapsible="icon"/);
});

test('the cookie collapses the sidebar only when it says so', () => {
  assert.equal(sidebar.isSidebarOpen(undefined), true);
  assert.equal(sidebar.isSidebarOpen('a=1; sidebar_state=true'), true);
  assert.equal(sidebar.isSidebarOpen('a=1; sidebar_state=false'), false);
});

test('a row keeps its slot and marks the current page', async () => {
  const html = await renderSidebar();

  assert.match(html, /data-slot="sidebar-menu-button"[^>]*data-active="true"/);
  assert.match(html, /data-slot="sidebar-menu-badge"/);
});

test('the trigger takes a translated label', async () => {
  assert.match(await renderSidebar(), /aria-label="Open or close"/);
});
