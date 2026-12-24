import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

type ToggleGroupModule = typeof import('../../src/components/toggle-group/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: ToggleGroupModule;

/**
 * Starts Vite so the tests can render the toggle group through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule(
    '/src/components/toggle-group/index.ts',
  ) as ToggleGroupModule;
});

/**
 * Closes the Vite server used to render the toggle group.
 */
afterAll(async () => {
  await server.close();
});

/**
 * Renders a group of two items, "a" and "b", with the given props.
 */
function group(props: Record<string, unknown>): Promise<string> {
  return renderToString(createSSRApp({
    /**
     * Builds the group and its items.
     */
    render: () => h(ui.ToggleGroup, props, () => [
      h(ui.ToggleGroupItem, { value: 'a' }, () => 'A'),
      h(ui.ToggleGroupItem, { value: 'b' }, () => 'B'),
    ]),
  }));
}

/**
 * Returns the opening tags of the items.
 */
function items(html: string): string[] {
  return html.match(/<button[^>]*data-slot="toggle-group-item"[^>]*>/g) ?? [];
}

test('a single group holds only the chosen item down', async () => {
  const [first, second] = items(await group({ type: 'single', defaultValue: 'a' }));
  assert.match(first, /data-state="on"/);
  assert.match(second, /data-state="off"/);
});

test('a multiple group holds every chosen item down', async () => {
  const tags = items(await group({ type: 'multiple', defaultValue: ['a', 'b'] }));
  assert.equal(tags.length, 2);
  for (const tag of tags) {
    assert.match(tag, /data-state="on"/);
  }
});

test('items take the size of their group and the outline button of the theme', async () => {
  for (const tag of items(await group({ type: 'single', size: 'sm' }))) {
    assert.match(tag, /data-size="sm"/);
    assert.match(tag, /data-variant="outline"/);
    assert.match(tag, /\bh-control-sm\b/);
  }
});

test('a group names its orientation, along the row by default', async () => {
  assert.match(await group({ type: 'single' }), /data-orientation="horizontal"/);
  assert.match(
    await group({ type: 'single', orientation: 'vertical' }),
    /data-slot="toggle-group"[^>]*data-orientation="vertical"/,
  );
});

test('every framed theme holds the chosen item down', () => {
  const themes = `${root}src/styles/themes/`;
  const chromes = readdirSync(themes).filter((file) => /(?<!north-foundry)-chrome\.css$/.test(file));
  for (const file of chromes) {
    /**
     * Windows 7 is drawn by the Vista chrome.
     */
    if (file === 'windows-7-chrome.css') {
      continue;
    }
    assert.match(
      readFileSync(themes + file, 'utf8'),
      /\[data-slot='toggle-group-item'\]\[data-variant\]\[data-state='on'\]/,
      file,
    );
  }
});
