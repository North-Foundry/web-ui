import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { type VNode, createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type NativeSelectModule = typeof import('../../src/components/native-select/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: NativeSelectModule;

/**
 * Starts Vite so the tests can render the native select through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/native-select/index.ts') as NativeSelectModule;
});

/**
 * Closes the Vite server used to render the native select.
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
 * Renders a native select with one group of options and the given attributes.
 */
function nativeSelect(props: Record<string, unknown> = {}): Promise<string> {
  return render(() =>
    h(ui.NativeSelect, props, () => [
      h(ui.NativeSelectOption, { value: 'root' }, () => 'Root'),
      h(ui.NativeSelectOptGroup, { label: 'Company' }, () =>
        h(ui.NativeSelectOption, { value: 'support' }, () => 'Support'),
      ),
    ]),
  );
}

test('attributes reach the select and the class its wrapper', async () => {
  const html = await nativeSelect({ id: 'scope', class: 'mine', disabled: true, 'aria-invalid': 'true' });
  const select = html.match(/<select[^>]*>/)?.[0] ?? '';
  assert.match(select, /id="scope"/);
  assert.match(select, / disabled/);
  assert.match(select, /aria-invalid="true"/);
  assert.doesNotMatch(select, /mine/);
  assert.match(html, /class="[^"]*mine[^"]*"[^>]*><select|data-slot="native-select-wrapper"[^>]*mine/);
});

test('the size is on the select, the default one unless another is asked for', async () => {
  assert.match(await nativeSelect(), /<select[^>]*data-size="default"/);
  assert.match(await nativeSelect({ size: 'sm' }), /<select[^>]*data-size="sm"/);
});

test('options and groups are native, and the arrow is hidden from screen readers', async () => {
  const html = await nativeSelect();
  assert.match(html, /<option[^>]*value="root"/);
  assert.match(html, /<optgroup[^>]*label="Company"[^>]*>.*Support/);
  assert.match(html, /<svg[^>]*aria-hidden="true"/);
});
