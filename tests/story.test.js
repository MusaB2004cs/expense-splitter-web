'use strict';
/*
 * The home page tells one dinner in three acts. Its text is written by hand and its scenes are drawn from the
 * calculator's results, so these checks keep both telling the same story, in both languages.
 * Run with:  node --test tests/*.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DINNER } = require('../hero.js');
const { settleUp } = require('../quick-calc-core.js');

const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = app.indexOf('const translations = {');
const translations = new Function('return ' + app.slice(start + 'const translations = '.length, app.indexOf('\n};', start) + 2))();

const bill = settleUp(DINNER.map((paid) => ({ paidHalalas: paid * 100 })));
const riyals = (halalas) => Math.abs(halalas) / 100;
const numbers = (text) => (text.match(/\d+/g) || []).map(Number);

test('everyone ends up even, with three transfers', () => {
  const left = bill.people.map((p) => p.balanceHalalas);
  bill.transfers.forEach(({ from, to, amountHalalas }) => { left[from] += amountHalalas; left[to] -= amountHalalas; });
  assert.deepEqual(left, [0, 0, 0, 0]); // otherwise the stamp never lands
  assert.equal(bill.transfers.length, 3); // «ثلاث تحويلات بس»
  assert.ok(bill.transfers.every(({ to }) => to === 0)); // «كلها لك أنت»
});

test('every amount is a round number, so nobody has to think about halalas', () => {
  assert.ok([bill.totalHalalas, ...bill.people.flatMap((p) => [p.paidHalalas, p.shareHalalas, p.balanceHalalas])].every((h) => h % 100 === 0));
});

for (const lang of ['ar', 'en']) {
  const t = translations[lang];
  const names = [1, 2, 3, 4].map((i) => t['heroName' + i]);

  test(`the numbers in the text are the calculator's (${lang})`, () => {
    assert.deepEqual(numbers(t.act1Text), [...DINNER.filter(Boolean), riyals(bill.totalHalalas)]);
    assert.deepEqual(numbers(t.act2Text), [riyals(bill.people[0].shareHalalas), ...bill.people.map((p) => riyals(p.balanceHalalas))]);
    assert.deepEqual(numbers(t.act3Text), bill.transfers.map((x) => riyals(x.amountHalalas)));
  });

  test(`and they belong to the right people (${lang})`, () => {
    const order = (text, who) => who.map((i) => text.indexOf(names[i]));
    const rising = (list) => list.every((at, i) => at >= 0 && (!i || at > list[i - 1]));
    assert.ok(rising(order(t.act1Text, [0, 1, 2, 3])), 'act 1 names everyone in the order of DINNER');
    assert.ok(rising(order(t.act2Text, [0, 1, 2, 3])), 'act 2 as well');
    // Act 3 names who pays in the order of the transfers (its first name is the one who is paid)
    assert.ok(rising(order(t.act3Text, [0, ...bill.transfers.map((x) => x.from)])), 'act 3 follows the transfers');
  });
}
