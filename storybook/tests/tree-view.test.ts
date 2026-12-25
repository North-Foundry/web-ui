import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, test } from 'vitest';
import { createServer, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { treeViewRows } from '../../src/components/tree-view/TreeView';

type TreeViewModule = typeof import('../../src/components/tree-view/index.ts');

const root = fileURLToPath(new URL('../../', import.meta.url));
let server: ViteDevServer;
let ui: TreeViewModule;

/**
 * Starts Vite so the tests can render the tree through Vue SSR.
 */
beforeAll(async () => {
  server = await createServer({
    root,
    configFile: false,
    plugins: [vue()],
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ui = await server.ssrLoadModule('/src/components/tree-view/index.ts') as TreeViewModule;
});

/**
 * Closes the Vite server used to render the tree.
 */
afterAll(async () => {
  await server.close();
});

/**
 * The guides of each row, in visible order, as one line per row.
 */
function guides(levels: number[]): string[] {
  return treeViewRows(levels.map((level) => ({ level }))).map((row) => row.guides.join(' '));
}

test('root rows get no guides', () => {
  assert.deepEqual(guides([1, 1, 1]), ['', '', '']);
});

test('children pass the connector on until the last one ends it', () => {
  assert.deepEqual(guides([1, 2, 2, 2, 1]), ['', 'tee', 'tee', 'elbow', '']);
});

test('an ancestor with later siblings keeps its line through its descendants', () => {
  /*
   * app
   *   api
   *     hello
   *       route.ts
   *   page.tsx
   * lib
   */
  assert.deepEqual(guides([1, 2, 3, 4, 2, 1]), [
    '',
    'tee',
    'line elbow',
    'line blank elbow',
    'elbow',
    '',
  ]);
});

test('a last ancestor leaves its column blank', () => {
  assert.deepEqual(guides([1, 2, 3, 3]), ['', 'elbow', 'blank tee', 'blank elbow']);
});

/**
 * The markup of an open two-level tree.
 */
function render(props: { lines?: boolean }): Promise<string> {
  const items = [{ id: 'app', children: [{ id: 'page' }, { id: 'layout' }] }];
  return renderToString(
    createSSRApp({
      render: () =>
        h(ui.TreeView, {
          items,
          getKey: (item: Record<string, unknown>) => String(item.id),
          defaultExpanded: ['app'],
          ...props,
        }),
    }),
  );
}

test('connector lines are on unless the tree turns them off', async () => {
  const on = await render({});
  assert.match(on, /data-guide="tee"/);
  assert.match(on, /data-guide="elbow"/);
  assert.match(on, /data-lines/);

  const off = await render({ lines: false });
  assert.equal(off.match(/data-guide="blank"/g)?.length, 2);
  assert.doesNotMatch(off, /data-guide="(line|tee|elbow)"|data-lines/);
});
