import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type DialogModule = typeof import('../../src/components/dialog/index.ts');
type ButtonModule = typeof import('../../src/components/button/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let dialog: DialogModule;
let button: ButtonModule;

/**
 * Starts Vite so the tests can render the dialog through Vue SSR.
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
  button = await server.ssrLoadModule(`${components}/button/index.ts`) as ButtonModule;
});

/**
 * Closes the Vite server used to render the dialog.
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

test('a dialog trigger and close control with as-child leave the button its own slot', async () => {
  const html = await render(() =>
    h(dialog.Dialog, null, () => [
      h(dialog.DialogTrigger, { asChild: true }, () => h(button.Button, null, () => 'Open')),
      h(dialog.DialogClose, { asChild: true }, () => h(button.Button, null, () => 'Cancel')),
    ]),
  );

  assert.equal(html.match(/data-slot="button"/g)?.length, 2);
  assert.doesNotMatch(html, /data-slot="dialog-(trigger|close)"/);
});

test('a dialog trigger without as-child marks its own element', async () => {
  const html = await render(() =>
    h(dialog.Dialog, null, () => h(dialog.DialogTrigger, null, () => 'Open')),
  );

  assert.match(html, /data-slot="dialog-trigger"/);
});

test('the header and footer take the alert dialog layout and their own slots', async () => {
  const html = await render(() => [
    h(dialog.DialogHeader, null, () => 'Header'),
    h(dialog.DialogFooter, null, () => 'Footer'),
  ]);

  assert.match(html, /data-slot="dialog-header" class="flex flex-col gap-2/);
  assert.match(html, /data-slot="dialog-footer" class="flex flex-col-reverse gap-2/);
});
