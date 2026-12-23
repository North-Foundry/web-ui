import assert from 'node:assert/strict';
import { test } from 'vitest';

import { readTypedPage } from '../../src/components/pagination/Pagination';

test('a typed page is brought within those that exist, and anything else is refused', () => {
  assert.equal(readTypedPage(' 7 ', 12), 7);
  assert.equal(readTypedPage('99', 12), 12);
  assert.equal(readTypedPage('0', 12), 1);
  for (const text of ['', 'abc', '-3', '2.5', '1e1']) {
    assert.equal(readTypedPage(text, 12), undefined);
  }
});
