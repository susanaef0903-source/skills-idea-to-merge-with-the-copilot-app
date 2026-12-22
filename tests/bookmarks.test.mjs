import test from 'node:test';
import assert from 'node:assert/strict';

import {
  formatBookmark,
  normalizeUrl,
  parseBookmarks,
} from '../src/lib/bookmarks.ts';

test('URL with and without https normalizes to the same saved value', () => {
  assert.equal(normalizeUrl('https://example.com'), 'https://example.com/');
  assert.equal(normalizeUrl('example.com'), 'https://example.com/');
  assert.equal(normalizeUrl('https://example.com'), normalizeUrl('example.com'));
});

test('empty stored values recover as an empty array', () => {
  assert.deepEqual(parseBookmarks(null), []);
  assert.deepEqual(parseBookmarks(''), []);
});

test('corrupted stored values recover as an empty array', () => {
  assert.deepEqual(parseBookmarks('{not valid json'), []);
});

test('legacy and non-array stored values recover as an empty array', () => {
  assert.deepEqual(parseBookmarks('{"url":"https://example.com","slug":"mona-7fk2"}'), []);
  assert.deepEqual(parseBookmarks('"https://example.com"'), []);
  assert.deepEqual(parseBookmarks('42'), []);
});

test('malformed array entries are dropped', () => {
  const raw = JSON.stringify([
    { url: 'https://example.com', slug: 'mona-7fk2' },
    { url: 42, slug: 'mona-bad' },
    { url: 'https://legacy.example', slug: '' },
    null,
  ]);

  assert.deepEqual(parseBookmarks(raw), [
    { url: 'https://example.com', slug: 'mona-7fk2' },
  ]);
});

test('saved bookmark formats with the exact separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://example.com', slug: 'mona-7fk2' }),
    'https://example.com :: mona-7fk2',
  );
});
