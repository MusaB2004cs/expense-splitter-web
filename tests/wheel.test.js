'use strict';
/*
 * Unit tests for the raffle wheel's maths (wheel.js): the fair draw, where the spin stops,
 * the slice colours and how suggestions are cleaned.
 * Run with:  node --test tests/*.test.js   (or: node --test tests/wheel.test.js)
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const w = require('../wheel.js');

const { MIN, MAX, MAX_LEN, cleanLabel, sameKey, addLabels, cleanList, toneOf, fairIndex, landing, pickedAt, isFlipped } = w;

/** A small seeded generator (xorshift32), so the counts below are the same on every run. */
function seeded(seed) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    return x;
  };
}

test('a wheel takes 2 to 12 suggestions of up to 60 characters', () => {
  assert.equal(MIN, 2);
  assert.equal(MAX, 12);
  assert.equal(MAX_LEN, 60);
});

test('a suggestion is one line with its spaces collapsed, cut at 60 characters without splitting an emoji', () => {
  assert.equal(cleanLabel('  مطعم   الرومانسية \n '), 'مطعم الرومانسية');
  assert.equal(cleanLabel('a'.repeat(80)).length, 60);
  const emoji = '😀'.repeat(70);
  assert.equal(Array.from(cleanLabel(emoji)).length, 60);
  assert.ok(!cleanLabel(emoji).endsWith('\ud83d'), 'no half of a surrogate pair at the end');
  assert.equal(cleanLabel(null), '');
});

test('two suggestions are the same despite case, spaces, harakat, tatweel or the form of alef and yaa', () => {
  assert.equal(sameKey('Burger'), sameKey('  burger '));
  assert.equal(sameKey('مَنْدِي'), sameKey('مندي'));
  assert.equal(sameKey('شـاورما'), sameKey('شاورما'));
  assert.equal(sameKey('أكلة'), sameKey('اكلة'));
  assert.equal(sameKey('مقهى'), sameKey('مقهي'));
  assert.notEqual(sameKey('برجر'), sameKey('بيتزا'));
});

test('adding: Enter adds one, a blank or a duplicate is refused with the right message', () => {
  let r = addLabels([], 'مندي');
  assert.deepEqual(r, { items: ['مندي'], added: 1, error: '' });
  r = addLabels(['مندي'], 'مَندي ');
  assert.deepEqual(r, { items: ['مندي'], added: 0, error: 'errWheelDuplicate' });
  r = addLabels(['مندي'], '   ');
  assert.deepEqual(r, { items: ['مندي'], added: 0, error: 'errWheelEmpty' });
});

test('adding: a pasted list goes in line by line, duplicates skipped quietly when others went in', () => {
  const r = addLabels(['برجر'], 'شاورما\nبرجر\n\nبيتزا\r\nشاورما');
  assert.deepEqual(r.items, ['برجر', 'شاورما', 'بيتزا']);
  assert.equal(r.added, 2);
  assert.equal(r.error, '');
});

test('adding: the 13th is refused and says the wheel is full; the list given is never changed', () => {
  const twelve = Array.from({ length: 12 }, (_, i) => `خيار ${i + 1}`);
  const before = twelve.slice();
  const r = addLabels(twelve, 'واحد زيادة');
  assert.equal(r.items.length, 12);
  assert.equal(r.error, 'errWheelFull');
  assert.deepEqual(twelve, before);
  const partly = addLabels(twelve.slice(0, 11), 'أ\nب\nج');
  assert.equal(partly.items.length, 12);
  assert.equal(partly.added, 1);
  assert.equal(partly.error, 'errWheelFull', 'something was left out, so say so');
});

test('a saved list is cleaned: no blanks, duplicates or non-text, 12 at most', () => {
  assert.deepEqual(cleanList(['a', ' ', 'A', 3, null, 'b ']), ['a', 'b']);
  assert.equal(cleanList(Array.from({ length: 30 }, (_, i) => String(i))).length, 12);
  assert.deepEqual(cleanList('not a list'), []);
});

test('slice colours: twelve, every slice its own, never two of the same tier side by side (the last and the first included)', () => {
  for (let n = 2; n <= MAX; n += 1) {
    const tones = Array.from({ length: n }, (_, i) => toneOf(i, n));
    assert.equal(new Set(tones).size, n, `n=${n}: ${tones}`);
    for (let i = 0; i < n; i += 1) {
      assert.ok(Number.isInteger(tones[i]) && tones[i] >= 0 && tones[i] < 12, `n=${n}: colour ${tones[i]}`);
      assert.notEqual(tones[i] % 3, tones[(i + 1) % n] % 3, `n=${n}: slices ${i} and ${(i + 1) % n}`);
    }
  }
});

test('the draw: every slice equally likely (no modulo bias), whatever the count', () => {
  for (let n = MIN; n <= MAX; n += 1) {
    const random = seeded(n * 7919);
    const counts = new Array(n).fill(0);
    const draws = 24000 * n;
    for (let k = 0; k < draws; k += 1) counts[fairIndex(n, random)] += 1;
    for (const c of counts) assert.ok(Math.abs(c / draws - 1 / n) < 0.01 / n * 3, `n=${n}: ${counts}`);
  }
});

test('the draw: values that would favour the first slices are thrown away', () => {
  // 2^32 leaves 4 over when divided by 7, so the top four values would make slices 0-3 a little likelier
  const values = [0xffffffff, 0xfffffffc, 9];
  let i = 0;
  assert.equal(fairIndex(7, () => values[i++]), 9 % 7);
  assert.equal(i, 3, 'both top values were refused');
  assert.equal(fairIndex(7, () => 0xfffffffb), 0xfffffffb % 7, 'the highest fair value is kept');
});

test('the spin stops exactly on the drawn slice, after four to six full turns', () => {
  const random = seeded(42);
  for (let k = 0; k < 4000; k += 1) {
    const n = MIN + (random() % (MAX - MIN + 1));
    const index = random() % n;
    const from = ((random() % 72000) - 36000) / 10;
    const offset = (random() / 0x100000000 - 0.5) * 0.7;
    const to = landing(from, index, n, offset);
    assert.equal(pickedAt(to, n), index, `n=${n} index=${index} from=${from} offset=${offset}`);
    assert.ok(to - from > 4 * 360 && to - from < 6 * 360, `turns: ${(to - from) / 360}`);
  }
});

test('labels on the left half of the wheel are turned round, those on the right are not', () => {
  // four slices, no turn: centres at 45°, 135° (right half), 225°, 315° (left half)
  assert.deepEqual([0, 1, 2, 3].map((i) => isFlipped(i, 4, 0)), [false, false, true, true]);
  // turned by 180°: the halves swap
  assert.deepEqual([0, 1, 2, 3].map((i) => isFlipped(i, 4, 180)), [true, true, false, false]);
});
