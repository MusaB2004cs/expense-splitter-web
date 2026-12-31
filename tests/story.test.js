'use strict';
/*
 * The home page tells one dinner in three acts («كيف تشتغل قطّة؟»). Its words are written by hand and its figures (what
 * each one paid, the band's four pieces, the transfers) are typed into index.html, so these checks keep both telling the
 * calculator's story, in both languages: the words leave the numbers to the figures, and the figures are the
 * calculator's results, each with the right person.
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

const index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const how = index.slice(index.indexOf('<section class="how'), index.indexOf('</section>', index.indexOf('<section class="how')));
const figure = (cls) => { const at = how.indexOf(`class="how-figure ${cls}"`); assert.ok(at > 0, cls); return how.slice(at, how.indexOf('</ul>', at)); };
const foots = [...how.matchAll(/<p class="how-foot[^"]*">[^]*?<\/p>/g)].map((m) => m[0]);
const amounts = (html) => [...html.matchAll(/<b>(\d+)/g)].map((m) => Number(m[1]));
const people = (html) => [...html.matchAll(/data-i18n="heroName(\d)"/g)].map((m) => Number(m[1]) - 1); // 0 is «أنت»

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
    for (const act of ['act1Text', 'act2Text', 'act3Text']) assert.deepEqual(numbers(t[act]), [], act + ' leaves the numbers to its figure');
    assert.deepEqual(amounts(figure('how-paid')), DINNER, 'what each one paid');
    const most = Math.max(...DINNER);
    [...figure('how-paid').matchAll(/--k:([\d.]+)/g)].forEach((m, i) => assert.ok(Math.abs(Number(m[1]) - DINNER[i] / most) < 0.001, 'thread ' + i));
    assert.deepEqual(amounts(foots[0]), [riyals(bill.totalHalalas)], 'the pot');
    assert.ok(bill.people.every((p) => p.shareHalalas === bill.people[0].shareHalalas), 'the four pieces the same length');
    assert.equal((figure('how-pieces').match(/<svg class="how-piece" viewBox="0 0 95 24"[^>]*><rect width="95" height="24" fill="url\(#g-band\)"/g) || []).length, 4, 'each piece a quarter of the hero\'s band (95 of 380), the same cloth');
    assert.deepEqual(amounts(foots[1]), [riyals(bill.people[0].shareHalalas)], 'each one\'s share');
    assert.deepEqual(amounts(figure('how-moves')), bill.transfers.map((x) => riyals(x.amountHalalas)), 'the transfers');
  });

  test(`and they belong to the right people (${lang})`, () => {
    const order = (text, who) => who.map((i) => text.indexOf(names[i]));
    const rising = (list) => list.every((at, i) => at >= 0 && (!i || at > list[i - 1]));
    assert.ok(rising(order(t.act1Text, [0, 1, 2, 3])), 'act 1 names everyone in the order of DINNER');
    assert.deepEqual(people(figure('how-paid')), [0, 1, 2, 3], 'a thread each, in the order of DINNER');
    assert.deepEqual(people(figure('how-pieces')), [0, 1, 2, 3], 'a piece each');
    // Act 3's figure: each transfer as who pays, then who is paid, in the calculator's order (all of them to «أنت»)
    assert.deepEqual(people(figure('how-moves')), bill.transfers.flatMap((x) => [x.from, x.to]), 'act 3 follows the transfers');
  });
}
