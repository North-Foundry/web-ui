import assert from 'node:assert/strict';
import { test } from 'vitest';

import { progressStatusText } from '../../src/components/progress/Progress';

test('a bar running normally leaves its value to the percentage label', () => {
  assert.equal(progressStatusText('normal', 40), undefined);
});

test('a paused or failed bar reads out its status and percentage', () => {
  assert.equal(progressStatusText('paused', 40), 'Paused, 40%');
  assert.equal(progressStatusText('error', 3, 8), 'Error, 38%');
});

test('the percentage stays within the track', () => {
  assert.equal(progressStatusText('paused', 120), 'Paused, 100%');
  assert.equal(progressStatusText('error', -5), 'Error, 0%');
});

test('a paused bar without a value reads out its status alone', () => {
  assert.equal(progressStatusText('paused', null), 'Paused');
});
