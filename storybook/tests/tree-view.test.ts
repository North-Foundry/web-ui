import assert from 'node:assert/strict';
import { test } from 'vitest';

import { treeViewRows } from '../../src/components/tree-view/TreeView';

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
