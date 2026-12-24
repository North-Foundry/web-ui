import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type SheetModule = typeof import('../../src/components/sheet/index.ts');
type DialogModule = typeof import('../../src/components/dialog/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let sheet: SheetModule;
let dialog: DialogModule;

/**
 * Starts Vite so the tests can render the sheet through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  const components = '/src/components';
  dialog = await server.ssrLoadModule(`${components}/dialog/index.ts`) as DialogModule;
  sheet = await server.ssrLoadModule(`${components}/sheet/index.ts`) as SheetModule;
});

/**
 * Closes the Vite server used to render the sheet.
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

test('every part but the panel comes from the dialog', () => {
  assert.equal(sheet.Sheet, dialog.Dialog);
  for (const part of [
    'Body', 'Close', 'Description', 'Footer', 'Header', 'Title', 'Trigger',
  ] as const) {
    assert.equal(sheet[`Sheet${part}`], dialog[`Dialog${part}`]);
  }
  assert.notEqual(sheet.SheetContent, dialog.DialogContent);
});

test('the body keeps the slot the themes draw', async () => {
  const html = await render(() => h(sheet.SheetBody, null, () => 'Body'));

  assert.match(html, /data-slot="dialog-body"/);
});

test('each side anchors the panel there and slides it in from there', () => {
  const right = sheet.sheetContentVariants({ side: 'right' });
  const left = sheet.sheetContentVariants({ side: 'left' });

  assert.match(right, /\bright-0\b[^]*slide-in-from-right-10/);
  assert.match(left, /\bleft-0\b[^]*slide-in-from-left-10/);
  assert.doesNotMatch(right, /left/);
  assert.equal(sheet.sheetContentVariants(), sheet.sheetContentVariants({ side: 'right' }));
});

test('each size has a width of its own and the default is the one without a size', () => {
  const widths = (['sm', 'default', 'lg'] as const).map((size) => {
    return /sm:max-w-\S+/.exec(sheet.sheetContentVariants({ size }))?.[0];
  });

  assert.equal(new Set(widths).size, 3);
  assert.ok(widths.every(Boolean));
  assert.equal(sheet.sheetContentVariants(), sheet.sheetContentVariants({ size: 'default' }));
});
