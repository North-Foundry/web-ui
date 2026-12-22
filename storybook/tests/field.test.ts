import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, type VNode } from 'vue';
import { renderToString } from 'vue/server-renderer';

type FieldModule = typeof import('../../src/components/field/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: FieldModule;

/**
 * Starts Vite so the tests can render the field family through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/field/index.ts') as FieldModule;
});

/**
 * Closes the Vite server used to render the field family.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a tree of vnodes to HTML through Vue's server renderer, without its fragment markers.
 */
async function ssr(render: () => VNode): Promise<string> {
  const html = await renderToString(createSSRApp({ render }));
  return html.replace(/<!--[\[\]]-->/g, '');
}

test('error messages are reduced to distinct, non-empty strings in order', () => {
  assert.deepEqual(
    ui.fieldErrorMessages(['Too short', { message: 'Needs a digit' }, undefined, { message: '' }, 'Too short']),
    ['Too short', 'Needs a digit'],
  );
  assert.deepEqual(ui.fieldErrorMessages(undefined), []);
});

test('a field error renders nothing without a slot or messages', async () => {
  const html = await ssr(() => h(ui.FieldError, { errors: [undefined, { message: '' }] }));
  assert.doesNotMatch(html, /data-slot="field-error"/);
});

test('a field error shows one message inline and several as a list', async () => {
  const single = await ssr(() => h(ui.FieldError, { errors: [{ message: 'Required' }] }));
  assert.match(single, /role="alert"[^>]*>Required<\/div>/);
  assert.doesNotMatch(single, /<ul/);

  const several = await ssr(() => h(ui.FieldError, { errors: ['Too short', 'Needs a digit'] }));
  assert.match(several, /<li>Too short<\/li><li>Needs a digit<\/li>/);
});

test('the field set is a native fieldset and the label keeps its field slot', async () => {
  const html = await ssr(() =>
    h(ui.FieldSet, null, () => [
      h(ui.FieldLegend, { variant: 'label' }, () => 'Topics'),
      h(ui.Field, { orientation: 'horizontal' }, () => h(ui.FieldLabel, { for: 'topic' }, () => 'Materials')),
    ]),
  );
  assert.match(html, /<fieldset[^>]*data-slot="field-set"/);
  assert.match(html, /<legend[^>]*data-slot="field-legend"[^>]*data-variant="label"|<legend[^>]*data-variant="label"[^>]*data-slot="field-legend"/);
  assert.match(html, /role="group"[^>]*data-slot="field"[^>]*data-orientation="horizontal"/);
  assert.match(html, /<label[^>]*data-slot="field-label"[^>]*for="topic"|<label[^>]*for="topic"[^>]*data-slot="field-label"/);
});
