'use strict';
/*
 * The table's seating (table.js): names and amounts must never touch, at any width, for any number of people.
 * Run with:  node --test tests/*.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const table = require('../table.js');

const people = (n) => Array.from({ length: n }, (_, i) => ({ name: 'شخص ' + (i + 1) }));
const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
/* Content widths of the table at 320, 360, 390, 480, 768, 1280 and 1440 px, full-bleed and inside a card */
const WIDTHS = [288, 320, 328, 360, 390, 448, 480, 600, 720, 768, 900, 1120, 1280, 1440];

test('no two seats overlap, for 1 to 50 people at every width, with and without amounts', () => {
  for (const width of WIDTHS) {
    for (const amounts of [true, false]) {
      const size = table.measure(width, { amounts });
      for (let n = 1; n <= 50; n++) {
        const { shown, more } = table.seating(people(n), width);
        const boxes = table.places(shown.length + (more ? 1 : 0), size).map((p) => table.seatBox(p, size));
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b, j) => {
          assert.ok(!overlap(a, b), `${n} people at ${width}px: seats ${i + 1} and ${i + j + 2} overlap`);
        }));
      }
    }
  }
});

test('every seat stays inside the table\'s own width', () => {
  for (const width of WIDTHS) {
    const size = table.measure(width);
    for (let n = 1; n <= 12; n++) {
      table.places(Math.min(n, table.capacity(width)), size).forEach((p) => {
        const box = table.seatBox(p, size);
        assert.ok(box.left >= -width / 2 && box.right <= width / 2, `${n} people at ${width}px: ${box.left}..${box.right}`);
      });
    }
  }
});

test('no seat sits on the box in the middle', () => {
  for (const width of WIDTHS) {
    const size = table.measure(width);
    const h = size.pot * 0.523;
    const body = { left: -size.pot * 0.4, right: size.pot * 0.4, top: -h * 0.75, bottom: h * 0.25 };
    for (let n = 1; n <= 12; n++) {
      table.places(Math.min(n, table.capacity(width)), size).forEach((p, i) => {
        assert.ok(!overlap(table.seatBox(p, size), body), `${n} people at ${width}px: seat ${i + 1} covers the box`);
      });
    }
  }
});

test('«+N»: a phone shows 6 places, a tablet 8, a desktop 10; the last one counts everybody else', () => {
  assert.deepEqual([320, 479, 480, 767, 768, 1440].map(table.capacity), [6, 6, 8, 8, 10, 10]);
  assert.deepEqual([people(6), people(7), people(13)].map((p) => table.seating(p, 360)).map((s) => [s.shown.length, s.more]), [[6, 0], [5, 2], [5, 8]]);
  for (const width of [360, 600, 1280]) {
    for (let n = 1; n <= 50; n++) {
      const { shown, more } = table.seating(people(n), width);
      assert.equal(shown.length + more, n);
      assert.notEqual(more, 1, 'a «+1» seat would take the same room as the person'); // never hide just one
    }
  }
});

test('seats mirror: the same number on each side, the first one at the start side', () => {
  for (let n = 2; n <= 10; n++) {
    const p = table.places(n, table.measure(1280));
    assert.ok(p[0].c > 0 && p[n - 1].c < 0);
    p.forEach((a, i) => assert.ok(Math.abs(a.c + p[n - 1 - i].c) < 0.02 && Math.abs(a.s - p[n - 1 - i].s) < 0.02, `${n}: seat ${i + 1}`));
  }
});

test('amounts on a seat stay short', () => {
  const cases = [[0, '0'], [95, '95'], [33.34, '33.34'], [1662.5, '1,662.50'], [9999.99, '9,999.99'], [12345.67, '12,346'], [999999, '999,999'], [1250000, '1.25M'], [99999999.99, '100M']];
  for (const [amount, text] of cases) assert.equal(table.short(amount), text);
  assert.ok(cases.every(([a]) => table.short(a).length <= 8));
});

test('names are escaped', () => {
  assert.ok(!table.seat({ name: '<img src=x onerror=alert(1)>', amount: '"' }, table.place(90)).includes('<img'));
});
