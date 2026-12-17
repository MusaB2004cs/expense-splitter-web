'use strict';
/*
 * Unit tests for the Quick Gatta calculator maths (quick-calc-core.js).
 * Run with:  node --test tests/*.test.js   (or: node --test tests/quick-calc.test.js)
 * No dependencies: node:test + node:assert only.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const qc = require('../quick-calc-core.js');

const { splitEqual, settleUp, parseAmount, formatMoney } = qc;

/* ------------------------------------------------------------------ */
/* splitEqual                                                          */
/* ------------------------------------------------------------------ */

test('equal split: 100 / 3 leaves 1 halala for the first person (33.34, 33.33, 33.33)', () => {
  const r = splitEqual({ totalHalalas: 10000, people: 3 });
  assert.deepEqual(r.shares, [3334, 3333, 3333]);
  assert.equal(r.even, false);
  assert.equal(r.remainderHalalas, 1);
  assert.deepEqual(r.groups, [
    { count: 1, amountHalalas: 3334 },
    { count: 2, amountHalalas: 3333 },
  ]);
  assert.equal(r.shares.reduce((a, b) => a + b, 0), 10000);
  assert.equal(r.rounding, null);
});

test('equal split: remainder of 2 goes to the first two people (100.01 / 3)', () => {
  const r = splitEqual({ totalHalalas: 10001, people: 3 });
  assert.deepEqual(r.shares, [3334, 3334, 3333]);
  assert.deepEqual(r.groups, [
    { count: 2, amountHalalas: 3334 },
    { count: 1, amountHalalas: 3333 },
  ]);
});

test('equal split: an even split has a single group', () => {
  const r = splitEqual({ totalHalalas: 35000, people: 4 });
  assert.equal(r.even, true);
  assert.deepEqual(r.groups, [{ count: 4, amountHalalas: 8750 }]);
  assert.equal(formatMoney(r.shares[0], 'ar'), '87.50 ر.س');
});

test('tip: 250 SAR + 10 % among 4 people is 68.75 each', () => {
  const r = splitEqual({ totalHalalas: 25000, people: 4, tipBasisPoints: 1000 });
  assert.equal(r.tipHalalas, 2500);
  assert.equal(r.grandTotalHalalas, 27500);
  assert.deepEqual(r.shares, [6875, 6875, 6875, 6875]);
  assert.equal(r.even, true);
});

test('tip: rounds half-up to the halala (33.33 × 15 % = 4.9995 → 5.00)', () => {
  const r = splitEqual({ totalHalalas: 3333, people: 2, tipBasisPoints: 1500 });
  assert.equal(r.tipHalalas, 500);
  assert.equal(r.grandTotalHalalas, 3833);
  assert.deepEqual(r.shares, [1917, 1916]);
});

test('tip: fractional percentage (12.5 %)', () => {
  const r = splitEqual({ totalHalalas: 8000, people: 2, tipBasisPoints: 1250 });
  assert.equal(r.tipHalalas, 1000);
  assert.deepEqual(r.shares, [4500, 4500]);
});

test('rounding: none keeps the exact halala split', () => {
  const r = splitEqual({ totalHalalas: 25000, people: 4, tipBasisPoints: 1000, roundingUnitHalalas: 0 });
  assert.equal(r.rounding, null);
  assert.deepEqual(r.shares, [6875, 6875, 6875, 6875]);
});

test('rounding: nearest 1 SAR (68.75 → 69.00, 1.00 extra collected)', () => {
  const r = splitEqual({ totalHalalas: 25000, people: 4, tipBasisPoints: 1000, roundingUnitHalalas: 100 });
  assert.deepEqual(r.rounding, {
    unitHalalas: 100,
    perPersonHalalas: 6900,
    collectedHalalas: 27600,
    differenceHalalas: 100,
  });
});

test('rounding: nearest 5 SAR (68.75 → 70.00, 5.00 extra collected)', () => {
  const r = splitEqual({ totalHalalas: 25000, people: 4, tipBasisPoints: 1000, roundingUnitHalalas: 500 });
  assert.deepEqual(r.rounding, {
    unitHalalas: 500,
    perPersonHalalas: 7000,
    collectedHalalas: 28000,
    differenceHalalas: 500,
  });
});

test('rounding: a shortfall is negative (88 / 4 = 22 → nearest 5 is 20, 8.00 short)', () => {
  const r = splitEqual({ totalHalalas: 8800, people: 4, roundingUnitHalalas: 500 });
  assert.equal(r.rounding.perPersonHalalas, 2000);
  assert.equal(r.rounding.collectedHalalas, 8000);
  assert.equal(r.rounding.differenceHalalas, -800);
});

test('rounding: nearest 1 SAR can round down (100.40 / 2 = 50.20 → 50.00, 0.40 short)', () => {
  const r = splitEqual({ totalHalalas: 10040, people: 2, roundingUnitHalalas: 100 });
  assert.equal(r.rounding.perPersonHalalas, 5000);
  assert.equal(r.rounding.differenceHalalas, -40);
});

test('rounding: exact halves round up (5.00 / 2 = 2.50 → 3.00; 135 / 2 = 67.50 → 70.00)', () => {
  assert.equal(splitEqual({ totalHalalas: 500, people: 2, roundingUnitHalalas: 100 }).rounding.perPersonHalalas, 300);
  assert.equal(splitEqual({ totalHalalas: 13500, people: 2, roundingUnitHalalas: 500 }).rounding.perPersonHalalas, 7000);
});

test('rounding: uses the exact share, not the halala split (100 / 3 = 33.33… → nearest 5 is 35)', () => {
  const r = splitEqual({ totalHalalas: 10000, people: 3, roundingUnitHalalas: 500 });
  assert.equal(r.rounding.perPersonHalalas, 3500);
  assert.equal(r.rounding.differenceHalalas, 500);
});

test('splitEqual rejects invalid input', () => {
  assert.throws(() => splitEqual({ totalHalalas: 0, people: 3 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: -100, people: 3 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: 100.5, people: 3 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: 100000001, people: 3 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: 1000, people: 1 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: 1000, people: 51 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: 1000, people: 2.5 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: 1000, people: 2, tipBasisPoints: 3001 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: 1000, people: 2, roundingUnitHalalas: 200 }), RangeError);
  assert.throws(() => splitEqual({ totalHalalas: NaN, people: 2 }), RangeError);
});

/* ------------------------------------------------------------------ */
/* parseAmount and the other input parsers                             */
/* ------------------------------------------------------------------ */

test('parseAmount: Arabic-Indic digits and the Arabic decimal separator ("١٢٣٫٥٠" → 123.50)', () => {
  assert.deepEqual(parseAmount('١٢٣٫٥٠'), { ok: true, halalas: 12350, value: 123.5 });
});

test('parseAmount: Persian digits, Arabic thousands separator, commas and spaces', () => {
  assert.equal(parseAmount('۱۲۳٫۵').halalas, 12350);
  assert.equal(parseAmount('١٬٢٣٤٫٥').halalas, 123450);
  assert.equal(parseAmount('1,234.50').halalas, 123450);
  assert.equal(parseAmount('1,000,000').halalas, 100000000);
  assert.equal(parseAmount('10,5').halalas, 1050);        // decimal comma
  assert.equal(parseAmount('١٠،٥').halalas, 1050);        // Arabic comma as decimal comma
  assert.equal(parseAmount(' 87.50 ').halalas, 8750);
  assert.equal(parseAmount('‏87.50‎').halalas, 8750); // invisible bidi marks
  assert.equal(parseAmount('12.').halalas, 1200);          // mid-typing
  assert.equal(parseAmount('.5').halalas, 50);
  assert.equal(parseAmount('12.500').halalas, 1250);       // trailing zeros are fine
  assert.equal(parseAmount('007').halalas, 700);
  assert.equal(parseAmount('+20').halalas, 2000);
});

test('parseAmount: invalid input gives a reason, never NaN', () => {
  assert.deepEqual(parseAmount(''), { ok: false, error: 'empty' });
  assert.deepEqual(parseAmount('   '), { ok: false, error: 'empty' });
  assert.deepEqual(parseAmount(null), { ok: false, error: 'empty' });
  assert.deepEqual(parseAmount('abc'), { ok: false, error: 'invalid' });
  assert.deepEqual(parseAmount('12a'), { ok: false, error: 'invalid' });
  assert.deepEqual(parseAmount('1.2.3'), { ok: false, error: 'invalid' });
  assert.deepEqual(parseAmount('1,2,3'), { ok: false, error: 'invalid' });
  assert.deepEqual(parseAmount('.'), { ok: false, error: 'invalid' });
  assert.deepEqual(parseAmount('-5'), { ok: false, error: 'negative' });
  assert.deepEqual(parseAmount('−5'), { ok: false, error: 'negative' }); // U+2212 minus
  assert.deepEqual(parseAmount('5-'), { ok: false, error: 'negative' });
  assert.deepEqual(parseAmount('-'), { ok: false, error: 'negative' });
  assert.deepEqual(parseAmount('12.345'), { ok: false, error: 'decimals' });
  assert.deepEqual(parseAmount('1000000.01'), { ok: false, error: 'tooLarge' });
  assert.deepEqual(parseAmount('99999999999999999999'), { ok: false, error: 'tooLarge' });
  assert.equal(parseAmount('1000000').halalas, 100000000); // the maximum itself is allowed
});

test('parseAmount options: zero, optional and custom maximum', () => {
  assert.deepEqual(parseAmount('0'), { ok: true, halalas: 0, value: 0 });
  assert.deepEqual(parseAmount('0', { allowZero: false }), { ok: false, error: 'zero' });
  assert.deepEqual(parseAmount('0.00', { allowZero: false }), { ok: false, error: 'zero' });
  assert.deepEqual(parseAmount('-0'), { ok: true, halalas: 0, value: 0 });
  assert.deepEqual(parseAmount('', { optional: true }), { ok: true, halalas: 0, value: 0, empty: true });
  assert.deepEqual(parseAmount('5.01', { maxHalalas: 500 }), { ok: false, error: 'tooLarge' });
});

test('parseCount: whole numbers of people from 2 to 50', () => {
  assert.deepEqual(qc.parseCount('٣'), { ok: true, count: 3 });
  assert.deepEqual(qc.parseCount(' 50 '), { ok: true, count: 50 });
  assert.deepEqual(qc.parseCount(''), { ok: false, error: 'empty' });
  assert.deepEqual(qc.parseCount('2.5'), { ok: false, error: 'invalid' });
  assert.deepEqual(qc.parseCount('ab'), { ok: false, error: 'invalid' });
  assert.deepEqual(qc.parseCount('1'), { ok: false, error: 'tooFew' });
  assert.deepEqual(qc.parseCount('-3'), { ok: false, error: 'tooFew' });
  assert.deepEqual(qc.parseCount('51'), { ok: false, error: 'tooMany' });
});

test('parsePercent: optional tip from 0 to 30 %, in basis points', () => {
  assert.deepEqual(qc.parsePercent(''), { ok: true, basisPoints: 0, empty: true });
  assert.deepEqual(qc.parsePercent('10'), { ok: true, basisPoints: 1000 });
  assert.deepEqual(qc.parsePercent('١٢٫٥٪'), { ok: true, basisPoints: 1250 });
  assert.deepEqual(qc.parsePercent('30'), { ok: true, basisPoints: 3000 });
  assert.deepEqual(qc.parsePercent('30.5'), { ok: false, error: 'tooLarge' });
  assert.deepEqual(qc.parsePercent('-1'), { ok: false, error: 'negative' });
  assert.deepEqual(qc.parsePercent('x'), { ok: false, error: 'invalid' });
});

test('parseWeight: empty means 1, up to 100 with 2 decimals', () => {
  assert.deepEqual(qc.parseWeight(''), { ok: true, units: 100, empty: true });
  assert.deepEqual(qc.parseWeight('2'), { ok: true, units: 200 });
  assert.deepEqual(qc.parseWeight('١٫٥'), { ok: true, units: 150 });
  assert.deepEqual(qc.parseWeight('0'), { ok: true, units: 0 });
  assert.deepEqual(qc.parseWeight('101'), { ok: false, error: 'tooLarge' });
  assert.deepEqual(qc.parseWeight('-1'), { ok: false, error: 'negative' });
});

/* ------------------------------------------------------------------ */
/* settleUp                                                            */
/* ------------------------------------------------------------------ */

function applyTransfers(result) {
  const bal = result.people.map((p) => p.balanceHalalas);
  for (const t of result.transfers) {
    bal[t.from] += t.amountHalalas;
    bal[t.to] -= t.amountHalalas;
  }
  return bal;
}

test('settle up: Ahmed 300, Sara 0, Ali 60 → Sara pays Ahmed 120, Ali pays Ahmed 60', () => {
  const r = settleUp([
    { name: 'أحمد', paidHalalas: 30000 },
    { name: 'سارة', paidHalalas: 0 },
    { name: 'علي', paidHalalas: 6000 },
  ]);
  assert.equal(r.totalHalalas, 36000);
  assert.deepEqual(r.people.map((p) => p.shareHalalas), [12000, 12000, 12000]);
  assert.deepEqual(r.people.map((p) => p.balanceHalalas), [18000, -12000, -6000]);
  assert.deepEqual(r.transfers, [
    { from: 1, to: 0, amountHalalas: 12000 },
    { from: 2, to: 0, amountHalalas: 6000 },
  ]);
  assert.equal(r.allEven, false);
});

test('settle up: balances sum to zero and transfers settle everyone exactly (randomised)', () => {
  // mulberry32: small deterministic PRNG, so a failure is reproducible
  let seed = 20261216;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const rand = (n) => Math.floor(random() * n);
  for (let round = 0; round < 500; round++) {
    const n = 2 + rand(49);
    const weighted = rand(2) === 1;
    const people = Array.from({ length: n }, (_, i) => ({
      name: `p${i}`,
      paidHalalas: rand(4) === 0 ? 0 : rand(qc.MAX_AMOUNT_HALALAS + 1),
      weight: rand(10) === 0 ? 0 : 1 + rand(qc.MAX_WEIGHT_UNITS),
    }));
    const r = settleUp(people, { weighted });
    const shares = r.people.map((p) => p.shareHalalas);
    const balances = r.people.map((p) => p.balanceHalalas);
    assert.equal(shares.reduce((a, b) => a + b, 0), r.totalHalalas, 'shares add up to the total');
    assert.equal(balances.reduce((a, b) => a + b, 0), 0, 'balances sum to zero');
    assert.ok(r.transfers.length <= n - 1, 'at most n - 1 transfers');
    for (const t of r.transfers) {
      assert.ok(Number.isSafeInteger(t.amountHalalas) && t.amountHalalas > 0, 'positive integer transfers');
      assert.notEqual(t.from, t.to);
    }
    assert.ok(applyTransfers(r).every((b) => b === 0), 'everyone ends at zero');
  }
});

test('settle up: everyone already even → no transfers', () => {
  const r = settleUp([
    { name: 'A', paidHalalas: 10000 },
    { name: 'B', paidHalalas: 10000 },
    { name: 'C', paidHalalas: 10000 },
  ]);
  assert.equal(r.allEven, true);
  assert.deepEqual(r.transfers, []);
  assert.deepEqual(r.people.map((p) => p.balanceHalalas), [0, 0, 0]);
});

test('settle up: nobody paid anything is also even (total 0)', () => {
  const r = settleUp([{ name: 'A', paidHalalas: 0 }, { name: 'B', paidHalalas: 0 }]);
  assert.equal(r.totalHalalas, 0);
  assert.equal(r.allEven, true);
});

test('settle up: custom weights 1, 1, 2', () => {
  const r = settleUp([
    { name: 'A', paidHalalas: 40000, weight: 100 },
    { name: 'B', paidHalalas: 0, weight: 100 },
    { name: 'C', paidHalalas: 0, weight: 200 },
  ], { weighted: true });
  assert.deepEqual(r.people.map((p) => p.shareHalalas), [10000, 10000, 20000]);
  assert.deepEqual(r.people.map((p) => p.balanceHalalas), [30000, -10000, -20000]);
  assert.deepEqual(r.transfers, [
    { from: 2, to: 0, amountHalalas: 20000 },
    { from: 1, to: 0, amountHalalas: 10000 },
  ]);
});

test('settle up: weights are scale-free and leftover halalas go to the largest remainder', () => {
  // 10.00 SAR with weights 1 : 2 → 3.333… and 6.666… → 3.33 and 6.67
  const r = settleUp([
    { name: 'A', paidHalalas: 1000, weight: 1 },
    { name: 'B', paidHalalas: 0, weight: 2 },
  ], { weighted: true });
  assert.deepEqual(r.people.map((p) => p.shareHalalas), [333, 667]);
  // Equal shares put the extra halala on the first person, like splitEqual
  const e = settleUp([
    { name: 'A', paidHalalas: 10000 },
    { name: 'B', paidHalalas: 0 },
    { name: 'C', paidHalalas: 0 },
  ]);
  assert.deepEqual(e.people.map((p) => p.shareHalalas), [3334, 3333, 3333]);
});

test('settle up: a zero weight pays no share', () => {
  const r = settleUp([
    { name: 'A', paidHalalas: 0, weight: 0 },
    { name: 'B', paidHalalas: 5000, weight: 100 },
  ], { weighted: true });
  assert.deepEqual(r.people.map((p) => p.shareHalalas), [0, 5000]);
  assert.equal(r.allEven, true);
});

test('settleUp rejects invalid input', () => {
  assert.throws(() => settleUp([{ name: 'A', paidHalalas: 100 }]), RangeError);
  assert.throws(() => settleUp(Array.from({ length: 51 }, () => ({ paidHalalas: 1 }))), RangeError);
  assert.throws(() => settleUp([{ paidHalalas: -1 }, { paidHalalas: 1 }]), RangeError);
  assert.throws(() => settleUp([{ paidHalalas: 1.5 }, { paidHalalas: 1 }]), RangeError);
  assert.throws(() => settleUp([{ paidHalalas: 100000001 }, { paidHalalas: 1 }]), RangeError);
  assert.throws(() => settleUp([{ paidHalalas: 100, weight: 0 }, { paidHalalas: 0, weight: 0 }], { weighted: true }), RangeError);
  assert.throws(() => settleUp('nope'), TypeError);
});

/* ------------------------------------------------------------------ */
/* formatMoney and names                                               */
/* ------------------------------------------------------------------ */

test('formatMoney: 2 decimals, Latin digits, ر.س / SAR', () => {
  assert.equal(formatMoney(8750, 'ar'), '87.50 ر.س');
  assert.equal(formatMoney(8750, 'en'), '87.50 SAR');
  assert.equal(formatMoney(8750), '87.50 ر.س');
  assert.equal(formatMoney(0, 'ar'), '0.00 ر.س');
  assert.equal(formatMoney(5, 'ar'), '0.05 ر.س');
  assert.equal(formatMoney(123456789, 'en'), '1,234,567.89 SAR');
  assert.equal(formatMoney(100000000, 'ar'), '1,000,000.00 ر.س');
  assert.equal(formatMoney(-1234, 'en'), '-12.34 SAR');
  assert.throws(() => formatMoney(12.5, 'ar'), RangeError);
});

test('resolveNames: defaults for empty names and suffixes for repeats', () => {
  const names = qc.resolveNames(['  أحمد ', '', 'أحمد', 'Sara', 'sara'], (n) => `شخص ${n}`);
  assert.deepEqual(names, ['أحمد', 'شخص 2', 'أحمد (2)', 'Sara', 'sara (2)']);
});
