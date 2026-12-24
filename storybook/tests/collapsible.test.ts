import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { type VNode, createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type CollapsibleModule = typeof import('../../src/components/collapsible/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: CollapsibleModule;

/**
 * Starts Vite so the tests can render the collapsible through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/collapsible/index.ts') as CollapsibleModule;
});

/**
 * Closes the Vite server used to render the collapsible.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a tree to HTML through Vue's server renderer.
 */
async function render(tree: () => VNode): Promise<string> {
  return renderToString(createSSRApp({ render: tree }));
}

/**
 * Renders a collapsible with a trigger and a panel, open or closed.
 */
function collapsible(defaultOpen: boolean): Promise<string> {
  return render(() =>
    h(ui.Collapsible, { defaultOpen }, () => [
      h(ui.CollapsibleTrigger, () => 'Advanced'),
      h(ui.CollapsibleContent, { class: 'pt-6' }, () => 'Settings'),
    ]),
  );
}

test('a collapsible renders its content only while it is open', async () => {
  const closed = await collapsible(false);
  assert.match(closed, /aria-expanded="false"/);
  assert.doesNotMatch(closed, /Settings/);

  const open = await collapsible(true);
  assert.match(open, /aria-expanded="true"/);
  assert.match(open, /data-slot="collapsible-panel" class="pt-6"[^>]*>.*Settings/);
});

test('the content slides only when motion is welcome', async () => {
  const html = await collapsible(true);
  assert.doesNotMatch(html, /(?<!motion-safe:)data-\[state=(open|closed)\]:animate/);
  assert.match(html, /motion-safe:data-\[state=open\]:animate-collapsible-open/);
});

test('a control used as the trigger keeps its slot and look', async () => {
  const html = await render(() =>
    h(ui.Collapsible, () =>
      h(ui.CollapsibleTrigger, { asChild: true }, () =>
        h('button', { 'data-slot': 'button', class: 'mine' }, 'Help'),
      ),
    ),
  );
  assert.match(html, /<button[^>]*data-slot="button"/);
  assert.match(html, /class="mine"/);
  assert.doesNotMatch(html, /collapsible-trigger|collapsible-icon/);
});
