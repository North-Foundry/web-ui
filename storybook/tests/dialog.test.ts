import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { alertDialogContentClasses } from '../../src/components/alert-dialog/AlertDialogContent';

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

test('the body carries its own slot and starts neither scrolled nor in the tab order', async () => {
  const html = await render(() => h(dialog.DialogBody, { class: 'grid' }, () => 'Body'));

  assert.match(html, /data-slot="dialog-body"/);
  assert.match(html, /class="[^"]*overflow-y-auto[^"]* grid"/);
  assert.doesNotMatch(html, /data-scrolled|tabindex/);
});

test('the body starts at the line of underlined tabs placed before it', async () => {
  const html = await render(() => h(dialog.DialogBody));
  const afterTabs = /\[\[data-slot=tabs-list\]\[data-variant=border\]\+&(?:amp;)?\]/.source;

  // As much as the dialog's gap goes from between the two to inside the part that scrolls.
  assert.match(html, new RegExp(`${afterTabs}:-mt-4\\b`));
  assert.match(html, new RegExp(`${afterTabs}:pt-4\\b`));
});

test('the small dialog is as wide as an alert dialog', () => {
  const width = /sm:max-w-\S+/;

  assert.equal(
    width.exec(dialog.dialogContentVariants({ size: 'sm' }))?.[0],
    width.exec(alertDialogContentClasses)?.[0],
  );
});

test('each size has a width of its own and the default is the one without a size', () => {
  const widths = (['sm', 'default', 'lg', 'xl'] as const).map((size) => {
    return /sm:max-w-\S+/.exec(dialog.dialogContentVariants({ size }))?.[0];
  });

  assert.equal(new Set(widths).size, widths.length);
  assert.ok(widths.every(Boolean));
  assert.equal(dialog.dialogContentVariants(), dialog.dialogContentVariants({ size: 'default' }));
});

test('only a dialog that is not at full height stops at a height of its own', () => {
  assert.match(dialog.dialogContentVariants(), /max-h-/);
  assert.doesNotMatch(dialog.dialogContentVariants({ fullHeight: true }), /max-h-/);
  assert.match(dialog.dialogContentVariants({ fullHeight: true }), /\sh-\[/);
});

test('the header and footer take the alert dialog layout and their own slots', async () => {
  const html = await render(() => [
    h(dialog.DialogHeader, null, () => 'Header'),
    h(dialog.DialogFooter, null, () => 'Footer'),
  ]);

  assert.match(html, /data-slot="dialog-header" class="flex flex-col gap-2/);
  assert.match(html, /data-slot="dialog-footer" class="flex flex-col-reverse gap-2/);
});

test('a name wider than the dialog breaks instead of widening its column', async () => {
  const title = await render(() =>
    h(dialog.Dialog, { open: true }, () => h(dialog.DialogTitle, null, () => 'Delete a file')),
  );
  const { alertDialogContentClasses } = await server.ssrLoadModule(
    '/src/components/alert-dialog/AlertDialogContent.ts',
  ) as { alertDialogContentClasses: string };

  assert.match(title, /class="[^"]*\bwrap-anywhere\b/);
  assert.match(alertDialogContentClasses, /\bgrid-cols-1\b/);
});

test('the dialog body scrolls right up to the footer that follows it', async () => {
  const html = await render(() => h(dialog.DialogBody, null, () => 'Body'));

  assert.match(html, /has-\[\+\[data-slot=dialog-footer\]\]:-mb-4/);
  assert.match(html, /has-\[\+\[data-slot=dialog-footer\]\]:pb-4/);
});
