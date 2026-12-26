import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ResizableModule = typeof import('../../src/components/resizable/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let resizable: ResizableModule;

/**
 * Starts Vite so the tests can render the resizable panels through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  resizable = await server.ssrLoadModule(
    '/src/components/resizable/index.ts',
  ) as ResizableModule;
});

/**
 * Closes the Vite server used to render the resizable panels.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a component tree built by `tree` through Vue SSR.
 */
async function render(tree: () => unknown): Promise<string> {
  return renderToString(createSSRApp({ render: tree as never }));
}

/**
 * Renders two panels in a direction, with a handle between them that takes `handleProps`.
 */
function renderPanels(
  direction: 'horizontal' | 'vertical',
  handleProps: Record<string, unknown> = {},
): Promise<string> {
  return render(() =>
    h(resizable.ResizablePanelGroup, { direction }, () => [
      h(resizable.ResizablePanel, { defaultSize: 30 }, () => 'Folders'),
      h(resizable.ResizableHandle, { 'aria-label': 'Resize folders', ...handleProps }),
      h(resizable.ResizablePanel, { defaultSize: 70 }, () => 'Messages'),
    ]),
  );
}

test('a handle is a plain line that can be named and focused', async () => {
  const html = await renderPanels('horizontal', { class: 'my-handle' });
  const handle = html.match(/<div[^>]*data-slot="resizable-handle"[^>]*>/)?.[0] ?? '';
  assert.match(handle, /role="separator"/);
  assert.match(handle, /aria-label="Resize folders"/);
  assert.match(handle, /tabindex="0"/);
  assert.match(handle, /class="[^"]*\bmy-handle\b/);
  assert.doesNotMatch(html, /data-slot="resizable-grip"/);
  assert.equal(html.match(/data-slot="resizable-panel"/g)?.length, 2);
});

test('with-handle draws a grip on the line', async () => {
  const html = await renderPanels('horizontal', { withHandle: true });
  assert.match(html, /data-slot="resizable-grip"/);
  assert.match(html, /<svg[^>]*aria-hidden="true"/);
});

test('stacked panels have a handle that lies across them', async () => {
  const html = await renderPanels('vertical');
  const handle = html.match(/<div[^>]*data-slot="resizable-handle"[^>]*>/)?.[0] ?? '';
  assert.match(handle, /data-orientation="vertical"/);
  assert.match(handle, /aria-orientation="horizontal"/);
});
