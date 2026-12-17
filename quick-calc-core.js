/*
 * قطّة / Gatta: Quick calculator, pure money maths (no DOM, no network, no storage).
 *
 * Every amount is an integer number of halalas (1 SAR = 100 halalas). Nothing here
 * does arithmetic on fractional money, so totals and transfers always add up exactly.
 *
 * Used in the browser as window.GattaQuickCalc (quick-calc.js) and by the Node unit
 * tests via require('./quick-calc-core.js') (tests/quick-calc.test.js).
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GattaQuickCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const HALALAS_PER_SAR = 100;
  const MAX_AMOUNT_HALALAS = 1000000 * HALALAS_PER_SAR; // 1,000,000 SAR per typed amount
  const MIN_PEOPLE = 2;
  const MAX_PEOPLE = 50;
  const MAX_TIP_BASIS_POINTS = 3000;      // 30.00 %  (1 basis point = 0.01 %)
  const MAX_WEIGHT_UNITS = 10000;         // a share/weight of 100.00, in hundredths
  const DEFAULT_WEIGHT_UNITS = 100;       // an empty share counts as 1
  const ROUNDING_UNITS = Object.freeze({ none: 0, 1: 100, 5: 500 }); // halalas
  const CURRENCY = Object.freeze({ ar: 'ر.س', en: 'SAR' });            // same as app.js `currency`

  /* ------------------------------------------------------------------ */
  /* Integer helpers                                                     */
  /* ------------------------------------------------------------------ */

  function assertInt(value, min, max, name) {
    if (!Number.isSafeInteger(value) || value < min || value > max) {
      throw new RangeError(`${name} must be an integer from ${min} to ${max} (got ${value})`);
    }
  }

  /** floor(a / b) for non-negative safe integers, exact (corrects any float rounding). */
  function floorDiv(a, b) {
    let q = Math.floor(a / b);
    if (q * b > a) q -= 1;
    else if ((q + 1) * b <= a) q += 1;
    return q;
  }

  /** round(n / d) with halves rounded up, for non-negative integers. */
  function divRoundHalfUp(n, d) {
    return floorDiv(2 * n + d, 2 * d);
  }

  function sum(values) {
    return values.reduce((acc, v) => acc + v, 0);
  }

  /* ------------------------------------------------------------------ */
  /* Parsing typed numbers                                               */
  /* ------------------------------------------------------------------ */

  /**
   * Normalises what people actually type into a plain ASCII number string:
   * Arabic-Indic (٠-٩) and Persian (۰-۹) digits, the Arabic decimal separator (٫),
   * Arabic/full-width commas, Arabic thousands separators (٬), apostrophes, spaces,
   * invisible bidi marks and Unicode minus signs.
   */
  function normalizeNumberText(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
      .replace(/٫/g, '.')
      .replace(/[،，]/g, ',')
      .replace(/[٬'’]/g, '')
      .replace(/[\s​-‏؜‪-‮⁦-⁩]/g, '')
      .replace(/[−‒–—﹣－]/g, '-');
  }

  function fail(error) {
    return { ok: false, error };
  }

  /**
   * Parses a typed decimal into an integer count of 1/100 units ("12.5" → 1250).
   * Commas are thousands separators ("1,200.50") unless the whole value looks like a
   * decimal comma ("10,5" / "10,50"). Extra decimal places are accepted only if they
   * are zeros ("12.500"). Errors: empty, invalid, negative, decimals, tooLarge.
   */
  function parseHundredths(raw) {
    let s = normalizeNumberText(raw);
    if (s === '') return fail('empty');

    let negative = false;
    if (s[0] === '-' || s[0] === '+') {
      negative = s[0] === '-';
      s = s.slice(1);
    } else if (s[s.length - 1] === '-') { // "50-" can come from typing in an RTL field
      negative = true;
      s = s.slice(0, -1);
    }
    if (s === '') return fail(negative ? 'negative' : 'invalid');

    if (s.includes(',')) {
      if (!s.includes('.') && /^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
      else if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
      else return fail('invalid');
    }

    const m = /^(\d*)(?:\.(\d*))?$/.exec(s);
    if (!m || (m[1] === '' && !m[2])) return fail('invalid');

    const intDigits = m[1].replace(/^0+(?=\d)/, '') || '0';
    let frac = m[2] || '';
    if (frac.length > 2) {
      if (/[^0]/.test(frac.slice(2))) return negative ? fail('negative') : fail('decimals');
      frac = frac.slice(0, 2);
    }
    if (intDigits.length > 12) return fail(negative ? 'negative' : 'tooLarge');

    const units = Number(intDigits) * 100 + Number(frac.padEnd(2, '0'));
    if (negative && units > 0) return fail('negative');
    return { ok: true, units };
  }

  /**
   * Parses a money amount typed in SAR into halalas.
   *   parseAmount('١٢٣٫٥٠') → { ok: true, halalas: 12350, value: 123.5 }
   *   parseAmount('-5')     → { ok: false, error: 'negative' }
   * options.allowZero (default true): when false, 0 gives error 'zero'.
   * options.optional (default false): when true, an empty value means 0.
   * options.maxHalalas (default 1,000,000 SAR): above it gives error 'tooLarge'.
   * Errors: empty, invalid, negative, decimals, tooLarge, zero.
   */
  function parseAmount(raw, options) {
    const opts = options || {};
    const max = opts.maxHalalas == null ? MAX_AMOUNT_HALALAS : opts.maxHalalas;
    const r = parseHundredths(raw);
    if (!r.ok) {
      if (r.error === 'empty' && opts.optional) return { ok: true, halalas: 0, value: 0, empty: true };
      return r;
    }
    if (r.units > max) return fail('tooLarge');
    if (opts.allowZero === false && r.units === 0) return fail('zero');
    return { ok: true, halalas: r.units, value: r.units / HALALAS_PER_SAR };
  }

  /**
   * Parses a whole number of people (2–50 by default).
   * Errors: empty, invalid (not a whole number), tooFew, tooMany.
   */
  function parseCount(raw, min, max) {
    const lo = min == null ? MIN_PEOPLE : min;
    const hi = max == null ? MAX_PEOPLE : max;
    const s = normalizeNumberText(raw);
    if (s === '') return fail('empty');
    if (/^-\d+$/.test(s) || /^\d+-$/.test(s)) return fail('tooFew');
    if (!/^\+?\d+$/.test(s)) return fail('invalid');
    const digits = s.replace(/^\+/, '').replace(/^0+(?=\d)/, '');
    if (digits.length > 6) return fail('tooMany');
    const count = Number(digits);
    if (count < lo) return fail('tooFew');
    if (count > hi) return fail('tooMany');
    return { ok: true, count };
  }

  /**
   * Parses the optional service/tip percentage (0–30, up to 2 decimals; "%"/"٪" allowed).
   * Empty means 0. Returns basis points: parsePercent('12.5') → { ok: true, basisPoints: 1250 }.
   * Errors: invalid, negative, decimals, tooLarge.
   */
  function parsePercent(raw) {
    const r = parseHundredths(String(raw == null ? '' : raw).replace(/[%٪]/g, ''));
    if (!r.ok) return r.error === 'empty' ? { ok: true, basisPoints: 0, empty: true } : r;
    if (r.units > MAX_TIP_BASIS_POINTS) return fail('tooLarge');
    return { ok: true, basisPoints: r.units };
  }

  /**
   * Parses a custom share/weight (0–100, up to 2 decimals). Empty means 1.
   * Returns hundredths: parseWeight('1.5') → { ok: true, units: 150 }.
   * Errors: invalid, negative, decimals, tooLarge.
   */
  function parseWeight(raw) {
    const r = parseHundredths(raw);
    if (!r.ok) return r.error === 'empty' ? { ok: true, units: DEFAULT_WEIGHT_UNITS, empty: true } : r;
    if (r.units > MAX_WEIGHT_UNITS) return fail('tooLarge');
    return { ok: true, units: r.units };
  }

  /* ------------------------------------------------------------------ */
  /* Mode 1: equal split                                                 */
  /* ------------------------------------------------------------------ */

  /**
   * Splits a bill equally, in halalas.
   *   input.totalHalalas          1 … 100,000,000
   *   input.people                2 … 50
   *   input.tipBasisPoints        0 … 3000 (optional; 1000 = 10 %)
   *   input.roundingUnitHalalas   0 (none), 100 (nearest 1 SAR) or 500 (nearest 5 SAR)
   *
   * The tip is rounded half-up to the halala. Leftover halalas that don't divide evenly
   * go one each to the first people, so `shares` always adds up to the grand total.
   * With rounding, everyone pays the grand total ÷ people rounded half-up to the unit,
   * and `difference` = collected − grand total (> 0 extra collected, < 0 shortfall).
   */
  function splitEqual(input) {
    const opts = input || {};
    const total = opts.totalHalalas;
    const people = opts.people;
    const tipBp = opts.tipBasisPoints == null ? 0 : opts.tipBasisPoints;
    const unit = opts.roundingUnitHalalas == null ? 0 : opts.roundingUnitHalalas;

    assertInt(total, 1, MAX_AMOUNT_HALALAS, 'totalHalalas');
    assertInt(people, MIN_PEOPLE, MAX_PEOPLE, 'people');
    assertInt(tipBp, 0, MAX_TIP_BASIS_POINTS, 'tipBasisPoints');
    if (unit !== 0 && unit !== 100 && unit !== 500) {
      throw new RangeError(`roundingUnitHalalas must be 0, 100 or 500 (got ${unit})`);
    }

    const tip = divRoundHalfUp(total * tipBp, 10000);
    const grand = total + tip;
    const base = floorDiv(grand, people);
    const remainder = grand - base * people;
    const shares = [];
    for (let i = 0; i < people; i++) shares.push(base + (i < remainder ? 1 : 0));

    const groups = [];
    if (remainder > 0) groups.push({ count: remainder, amountHalalas: base + 1 });
    if (people - remainder > 0) groups.push({ count: people - remainder, amountHalalas: base });

    let rounding = null;
    if (unit > 0) {
      const perPerson = divRoundHalfUp(grand, people * unit) * unit;
      const collected = perPerson * people;
      rounding = {
        unitHalalas: unit,
        perPersonHalalas: perPerson,
        collectedHalalas: collected,
        differenceHalalas: collected - grand,
      };
    }

    return {
      totalHalalas: total,
      tipBasisPoints: tipBp,
      tipHalalas: tip,
      grandTotalHalalas: grand,
      people,
      even: remainder === 0,
      remainderHalalas: remainder,
      groups,
      shares,
      rounding,
    };
  }

  /* ------------------------------------------------------------------ */
  /* Mode 2: who paid what → settle up                                   */
  /* ------------------------------------------------------------------ */

  /**
   * Splits `total` halalas in proportion to integer `weights` (largest-remainder method).
   * Leftover halalas go to the largest fractional remainders, ties to the earlier person,
   * so equal weights behave exactly like splitEqual. The result always sums to `total`.
   */
  function allocate(total, weights) {
    const W = sum(weights);
    if (W <= 0) throw new RangeError('At least one weight must be greater than zero');
    const shares = [];
    const remainders = [];
    weights.forEach((w) => {
      const product = total * w;
      const share = floorDiv(product, W);
      shares.push(share);
      remainders.push(product - share * W);
    });
    const leftover = total - sum(shares);
    const order = weights.map((_, i) => i).sort((a, b) => remainders[b] - remainders[a] || a - b);
    for (let k = 0; k < leftover; k++) shares[order[k]] += 1;
    return shares;
  }

  /**
   * Greedy settle-up: repeatedly the largest debtor pays the largest creditor
   * (ties: earliest person). Works on integer halalas, so it ends with every balance
   * at exactly zero, using at most n − 1 transfers.
   */
  function greedyTransfers(balances) {
    const bal = balances.slice();
    const transfers = [];
    for (let guard = 0; guard < bal.length; guard++) {
      let debtor = -1;
      let creditor = -1;
      for (let i = 0; i < bal.length; i++) {
        if (bal[i] < 0 && (debtor < 0 || bal[i] < bal[debtor])) debtor = i;
        if (bal[i] > 0 && (creditor < 0 || bal[i] > bal[creditor])) creditor = i;
      }
      if (debtor < 0 || creditor < 0) break;
      const amount = Math.min(-bal[debtor], bal[creditor]);
      transfers.push({ from: debtor, to: creditor, amountHalalas: amount });
      bal[debtor] += amount;
      bal[creditor] -= amount;
    }
    return transfers;
  }

  /**
   * Works out fair shares, balances and the transfers that settle everyone.
   *   participants: [{ name, paidHalalas, weight }]  (2 … 50 people; weight only used
   *                 when options.weighted, in any integer unit, e.g. hundredths)
   *   options.weighted: false (default) shares the total equally.
   * Balance = paid − share (> 0 gets money back, < 0 owes). Balances sum to zero and
   * the transfers move exactly those amounts.
   */
  function settleUp(participants, options) {
    if (!Array.isArray(participants)) throw new TypeError('participants must be an array');
    assertInt(participants.length, MIN_PEOPLE, MAX_PEOPLE, 'participants.length');
    const weighted = !!(options && options.weighted);

    const paid = participants.map((p, i) => {
      const value = p && p.paidHalalas;
      assertInt(value, 0, MAX_AMOUNT_HALALAS, `participants[${i}].paidHalalas`);
      return value;
    });
    const weights = participants.map((p, i) => {
      if (!weighted) return 1;
      const w = p && p.weight != null ? p.weight : DEFAULT_WEIGHT_UNITS;
      assertInt(w, 0, MAX_WEIGHT_UNITS, `participants[${i}].weight`);
      return w;
    });

    const total = sum(paid);
    const shares = allocate(total, weights);
    const balances = paid.map((value, i) => value - shares[i]);
    const transfers = greedyTransfers(balances);

    return {
      totalHalalas: total,
      weighted,
      people: participants.map((p, i) => ({
        index: i,
        name: p && p.name != null ? String(p.name) : '',
        paidHalalas: paid[i],
        shareHalalas: shares[i],
        balanceHalalas: balances[i],
      })),
      transfers,
      allEven: transfers.length === 0,
    };
  }

  /**
   * Display names for the people list: trimmed, the default for empty ones
   * (defaultName(n) with n counted from 1), and " (2)", " (3)"… on repeats.
   */
  function resolveNames(rawNames, defaultName) {
    const seen = new Map();
    return rawNames.map((raw, i) => {
      const base = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim() || defaultName(i + 1);
      const key = base.toLocaleLowerCase();
      const count = (seen.get(key) || 0) + 1;
      seen.set(key, count);
      return count === 1 ? base : `${base} (${count})`;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Formatting                                                          */
  /* ------------------------------------------------------------------ */

  let amountFormatter = null;

  /**
   * "1,234.50": 2 decimals, Latin digits, like the rest of the site (app.js uses
   * Intl.NumberFormat('en-US') in both languages). The value goes to Intl as an exact
   * decimal string built from integers, so no floating-point step is involved.
   */
  function formatAmount(halalas) {
    assertInt(halalas, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 'halalas');
    if (!amountFormatter) {
      amountFormatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    const abs = Math.abs(halalas);
    const sar = floorDiv(abs, HALALAS_PER_SAR);
    const rest = abs - sar * HALALAS_PER_SAR;
    const text = amountFormatter.format(`${sar}.${String(rest).padStart(2, '0')}`);
    return (halalas < 0 ? '-' : '') + text;
  }

  /** formatMoney(8750, 'ar') → "87.50 ر.س"; formatMoney(8750, 'en') → "87.50 SAR". */
  function formatMoney(halalas, lang) {
    return `${formatAmount(halalas)} ${lang === 'en' ? CURRENCY.en : CURRENCY.ar}`;
  }

  return Object.freeze({
    HALALAS_PER_SAR,
    MAX_AMOUNT_HALALAS,
    MIN_PEOPLE,
    MAX_PEOPLE,
    MAX_TIP_BASIS_POINTS,
    MAX_WEIGHT_UNITS,
    DEFAULT_WEIGHT_UNITS,
    ROUNDING_UNITS,
    normalizeNumberText,
    parseAmount,
    parseCount,
    parsePercent,
    parseWeight,
    splitEqual,
    allocate,
    settleUp,
    resolveNames,
    formatAmount,
    formatMoney,
  });
});
