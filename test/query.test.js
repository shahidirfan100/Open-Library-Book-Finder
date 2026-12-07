import assert from 'node:assert/strict';
import test from 'node:test';

import { buildSearchQuery, clampResults, DEFAULT_QUERY, MAX_RESULTS, pickSort } from '../src/query.js';

test('no input at all falls back to the documented default query', () => {
    assert.equal(buildSearchQuery({}), DEFAULT_QUERY);
});

test('author alone ignores the untouched default query', () => {
    assert.equal(buildSearchQuery({ query: DEFAULT_QUERY, author: 'Stephen King' }), 'author:Stephen King');
});

test('subject alone ignores the untouched default query', () => {
    assert.equal(buildSearchQuery({ query: DEFAULT_QUERY, subject: 'science fiction' }), 'subject:science fiction');
});

test('an explicit non-default query still combines with a filter', () => {
    assert.equal(buildSearchQuery({ query: 'rust', author: 'Steve Klabnik' }), 'rust author:Steve Klabnik');
});

test('the default query counts as unset when a filter is present', () => {
    assert.equal(buildSearchQuery({ query: DEFAULT_QUERY, author: 'Douglas Crockford' }), 'author:Douglas Crockford');
});

test('author and subject combine', () => {
    assert.equal(buildSearchQuery({ author: 'Ursula K. Le Guin', subject: 'fantasy' }), 'author:Ursula K. Le Guin subject:fantasy');
});

test('results are clamped into the supported range', () => {
    assert.equal(clampResults(undefined), 20);
    assert.equal(clampResults('abc'), 20);
    assert.equal(clampResults(0), 20);
    assert.equal(clampResults(50), 50);
    assert.equal(clampResults(1.9), 1);
    assert.equal(clampResults(99999), MAX_RESULTS);
});

test('unknown sort values fall back to relevance', () => {
    assert.equal(pickSort('rating'), 'rating');
    assert.equal(pickSort('ratings_average'), 'relevance');
    assert.equal(pickSort(undefined), 'relevance');
});
