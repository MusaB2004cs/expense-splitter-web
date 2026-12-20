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
/* Both tables at each of them: the roomy one, and the lower one of the calculator and the signed-in pages */
const TABLES = WIDTHS.flatMap((width) => [false, true].map((compact) => ({ width, size: table.measure(width, { compact }), name: width + 'px' + (compact ? ' (compact)' : '') })));

test('no two seats overlap, for 1 to 50 people at every width, with and without amounts', () => {
  for (const { width, name, size: full } of TABLES) {
    for (const size of [full, table.measure(width, { amounts: false })]) {
      for (let n = 1; n <= 50; n++) {
        const { shown, more } = table.seating(people(n), width);
        const boxes = table.places(shown.length + (more ? 1 : 0), size).map((p) => table.seatBox(p, size));
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b, j) => {
          assert.ok(!overlap(a, b), `${n} people at ${name}: seats ${i + 1} and ${i + j + 2} overlap`);
        }));
      }
    }
  }
});

test('every seat stays inside the table\'s own width', () => {
  for (const { width, size, name } of TABLES) {
    for (let n = 1; n <= 12; n++) {
      table.places(Math.min(n, table.capacity(width)), size).forEach((p) => {
        const box = table.seatBox(p, size);
        assert.ok(box.left >= -width / 2 && box.right <= width / 2, `${n} people at ${name}: ${box.left}..${box.right}`);
      });
    }
  }
});

test('no seat sits on the box in the middle', () => {
  for (const { width, size, name } of TABLES) {
    const h = size.pot * 0.523;
    const body = { left: -size.pot * 0.4, right: size.pot * 0.4, top: -h * 0.75, bottom: h * 0.25 };
    for (let n = 1; n <= 12; n++) {
      table.places(Math.min(n, table.capacity(width)), size).forEach((p, i) => {
        assert.ok(!overlap(table.seatBox(p, size), body), `${n} people at ${name}: seat ${i + 1} covers the box`);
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

/* The curve motion.arc() draws for a route */
const curve = ({ from, to, lift, aside }) => {
  const top = { x: (from.x + to.x) / 2 + aside, y: Math.min(from.y, to.y) - lift };
  return (t) => ({ x: (1 - t) ** 2 * from.x + 2 * t * (1 - t) * top.x + t * t * to.x, y: (1 - t) ** 2 * from.y + 2 * t * (1 - t) * top.y + t * t * to.y });
};

test('money passes between two people without touching anybody else, their name or their amount', () => {
  for (const { width, size, name } of TABLES) {
    for (const side of [1, -1]) {
      const plan = table.plan(size, side);
      for (let n = 2; n <= table.capacity(width); n++) {
        const places = table.places(n, size);
        const seats = places.map(plan.seat);
        const boxes = places.map(plan.bounds);
        for (let a = 0; a < n; a++) {
          for (let b = 0; b < n; b++) {
            if (a === b) continue;
            for (let over = 0; over < 4; over++) {
              const at = curve(table.transfer(seats[a], seats[b], plan, { next: Math.abs(a - b) === 1, over }));
              for (let i = 0; i <= 40; i++) {
                const p = at(i / 40);
                const where = `${n} people at ${name}, side ${side}, ${a + 1} to ${b + 1}, over ${over}, at ${i / 40}`;
                assert.ok(p.x >= -1 && p.x <= width + 1 && p.y >= 0, 'leaves the table: ' + where);
                boxes.forEach((box, k) => {
                  const av = seats[k];
                  if (k !== a && k !== b) assert.ok(Math.hypot(p.x - av.x, p.y - av.y) > size.avatar / 2, `crosses seat ${k + 1}: ${where}`);
                  const tag = av.back ? { top: box.top, bottom: av.y - size.avatar / 2 } : { top: av.y + size.avatar / 2, bottom: box.bottom };
                  assert.ok(!(p.x > box.left && p.x < box.right && p.y > tag.top && p.y < tag.bottom), `crosses the name of seat ${k + 1}: ${where}`);
                });
              }
            }
          }
        }
      }
    }
  }
});

test('a share leaves the box and reaches its seat without touching another one', () => {
  for (const { width, size, name } of TABLES) {
    const plan = table.plan(size, 1);
    for (let n = 1; n <= table.capacity(width); n++) {
      const seats = table.places(n, size).map(plan.seat);
      seats.forEach((seat, a) => {
        const at = curve(table.share(seat, plan));
        for (let i = 0; i <= 40; i++) {
          const p = at(i / 40);
          seats.forEach((other, k) => assert.ok(k === a || Math.hypot(p.x - other.x, p.y - other.y) > size.avatar / 2, `${n} people at ${name}: the share of ${a + 1} crosses seat ${k + 1}`));
        }
      });
    }
  }
});

test('labels on a path take a free place, or none', () => {
  const at = (t) => ({ x: 200 * t, y: 50 });
  assert.equal(table.label(at, 30, 20, []).x, 100);
  const middle = { left: 80, right: 120, top: 30, bottom: 70 };
  const spot = table.label(at, 30, 20, [middle]);
  assert.ok(spot && !overlap(spot.box, middle));
  assert.equal(table.label(at, 30, 20, [{ left: 0, right: 200, top: 0, bottom: 100 }]), null);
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

test('a live table starts at the size table.js will give it: scenes.css works it out from the table\'s width', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const scenes = read('scenes.css');
  const block = scenes.slice(scenes.indexOf('@supports (width: 1cqw)'));
  const numbers = (text, re) => {
    const m = text.match(re);
    assert.ok(m, `not found: ${re}`);
    return m.slice(1).map(Number);
  };
  const [rxOff, rxMax, oneLine] = numbers(scenes, /\.live-table \{ --rx: min\(50% - ([\d.]+)px, ([\d.]+)px\); --ry: [^;]+; --tag: ([\d.]+)px;/);
  const [ryMin, ryK, ryMax] = numbers(block, /\.live-table \{ --ry-cq: clamp\(([\d.]+)px, ([\d.]+)cqw, ([\d.]+)px\)/);
  const [potMax, potOff, potK] = numbers(block, /\.live-table \{ --ry-cq: [^;]+; --pot-cq: min\(([\d.]+)px, \(50cqw - ([\d.]+)px\) \* ([\d.]+)\)/);
  const [lowAt, lowMin, lowK, lowMax] = numbers(block, /@container \(min-width: ([\d.]+)px\) \{ \.live-table \{ --ry-cq: clamp\(([\d.]+)px, ([\d.]+)cqw, ([\d.]+)px\)/);
  const [wideAt, wideAv, wideRxOff, wideRxMax, wideTagW, widePotMax, widePotOff, widePotK] = numbers(block,
    /@container \(min-width: ([\d.]+)px\) \{ \.live-table \{ --av: ([\d.]+)px; --rx: min\(50% - ([\d.]+)px, ([\d.]+)px\); --tag-w: ([\d.]+)px; --pot-cq: min\(([\d.]+)px, \(50cqw - ([\d.]+)px\) \* ([\d.]+)\)/);
  const [twoLines] = numbers(read('styles.css'), /\.table\.group-table \{ --tag: ([\d.]+)px; \}/);
  const [namedCalc] = numbers(read('quick-calc.css'), /html\.qc-named #qc-table \{ --tag: ([\d.]+)px; \}/);
  const [av] = numbers(read('index.html'), /\.table \{[^}]*?--av: ([\d.]+)px;/);
  const clamp = (min, value, max) => Math.min(max, Math.max(min, value));
  for (let width = 240; width <= 1600; width++) {
    const wide = width >= wideAt;
    const guess = {
      ry: Math.round(width >= lowAt ? clamp(lowMin, (width * lowK) / 100, lowMax) : clamp(ryMin, (width * ryK) / 100, ryMax)),
      pot: Math.round(wide ? Math.min(widePotMax, (width / 2 - widePotOff) * widePotK) : Math.min(potMax, (width / 2 - potOff) * potK)),
      rx: wide ? Math.min(width / 2 - wideRxOff, wideRxMax) : Math.min(width / 2 - rxOff, rxMax),
      avatar: wide ? wideAv : av,
    };
    const drawn = table.measure(width, { compact: true });
    assert.deepEqual(guess, { ry: drawn.ry, pot: drawn.pot, rx: drawn.rx, avatar: drawn.avatar }, `a ${width} px table`);
    if (wide) assert.equal(wideTagW, drawn.tag.w, `a ${width} px table: room for a label`);
  }
  // The calculator's seats start without names (one line under each), unless it was left on «مين دفع كم»; a group's have a name and an amount (two)
  assert.equal(oneLine, table.measure(400, { compact: true, amounts: false }).tag.h);
  assert.equal(twoLines, table.measure(400, { compact: true, amounts: true }).tag.h);
  assert.equal(namedCalc, table.measure(400, { compact: true, amounts: true }).tag.h);
});
