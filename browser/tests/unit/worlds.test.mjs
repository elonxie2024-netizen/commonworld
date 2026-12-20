import test from 'node:test';
import assert from 'node:assert/strict';
import {readAddress, addressFor, keyOf, nextRun, PEOPLE} from '../../dist/ui/worlds.js';

test('a fresh or unreadable address asks for a random seed', () => {
  for (const q of ['', '?seed=random', '?seed=abc', '?seed=-4', '?seed=1.5']) assert.equal(readAddress(q).seed, null, q);
  assert.deepEqual(readAddress('?seed=42'), {seed: 42, run: 1, people: PEOPLE});
});

test('an address carries what it needs and reads back the same', () => {
  assert.equal(addressFor({seed: 42}), '?seed=42');
  for (const w of [{seed: 7, run: 1, people: PEOPLE}, {seed: 7, run: 3, people: 500}]) assert.deepEqual(readAddress(addressFor(w)), w);
});

test('the same seed started again gets its own place, so nothing is written over', () => {
  const saved = [{seed: 42, run: 1, people: PEOPLE}, {seed: 42, run: 2, people: PEOPLE}, {seed: 42, run: 5, people: 500}];
  assert.equal(nextRun(saved, 42, PEOPLE), 3);
  assert.equal(nextRun(saved, 9, PEOPLE), 1);
  assert.notEqual(keyOf(saved[0]), keyOf(saved[1]));
});
