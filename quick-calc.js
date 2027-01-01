/*
 * قطّة / Gatta: Quick calculator UI, the section #quick-calc (on the home page for guests;
 * app.js moves the same element to the dashboard after sign-in).
 *
 * Works without an account and entirely in the browser: no fetch/XHR, nothing is
 * sent anywhere. The last inputs are kept only in localStorage ("gatta.quickcalc.v1").
 * The money maths is in quick-calc-core.js (window.GattaQuickCalc). Text comes from
 * the site's existing i18n (the `translations` + t() in app.js, keys prefixed "qc"),
 * and copy/reset feedback uses the site's existing toasts.
 */
(function () {
  'use strict';

  const core = window.GattaQuickCalc;
  const root = document.getElementById('quick-calc');
  if (!core || !root) return;

  const STORAGE_KEY = 'gatta.quickcalc.v1';
  const START_ROWS = 3;
  const NAME_MAX = 40;
  const INPUT_MAX = 24;

  /* ------------------------------------------------------------------ */
  /* Site helpers (app.js), with fallbacks so a failure there can't break this */
  /* ------------------------------------------------------------------ */

  const tr = (key, vars) => (typeof window.t === 'function' ? window.t(key, vars) : key);
  const toast = (message, type) => {
    if (typeof window.showToast === 'function') window.showToast(message, type);
  };
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'ar');
  const money = (halalas) => core.formatMoney(halalas, lang());
  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
  /* Names typed in one script inside text of the other (FSI … PDI), as app.js does */
  const isolate = (value) => '⁨' + value + '⁩';
  const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const pluralRules = {};
  /** Picks `${key}_${category}` (Intl.PluralRules), falling back to `${key}_other`. */
  function plural(key, n, vars) {
    const l = lang();
    const rules = pluralRules[l] || (pluralRules[l] = new Intl.PluralRules(l));
    const exact = `${key}_${rules.select(n)}`;
    return tr(tr(exact) === exact ? `${key}_other` : exact, Object.assign({ n }, vars));
  }

  function setText(node, text) {
    if (node && node.textContent !== text) node.textContent = text;
  }
  function setAttr(node, name, value) {
    if (node && node.getAttribute(name) !== value) node.setAttribute(name, value);
  }

  /* ------------------------------------------------------------------ */
  /* State + localStorage                                               */
  /* ------------------------------------------------------------------ */

  let rowSeq = 0;
  const str = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
  function newRow(data) {
    const d = data && typeof data === 'object' ? data : {};
    return { id: ++rowSeq, name: str(d.name, NAME_MAX), paid: str(d.paid, INPUT_MAX), weight: str(d.weight, INPUT_MAX) };
  }
  function defaults() {
    return {
      mode: 'equal',
      equal: { total: '', people: '2', tip: '', rounding: 'none' },
      paid: { split: 'equal', rows: Array.from({ length: START_ROWS }, () => newRow()) },
    };
  }

  function save() {
    const data = {
      v: 1,
      mode: calc.mode,
      equal: Object.assign({}, calc.equal),
      paid: {
        split: calc.paid.split,
        rows: calc.paid.rows.map((r) => ({ name: r.name, paid: r.paid, weight: r.weight })),
      },
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      /* private mode / storage full: the calculator keeps working, it just won't remember */
    }
  }

  function load() {
    const d = defaults();
    let data = null;
    try {
      data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (_) {
      return d;
    }
    if (!data || typeof data !== 'object' || data.v !== 1) return d;
    if (data.mode === 'paid') d.mode = 'paid';
    const eq = data.equal && typeof data.equal === 'object' ? data.equal : {};
    d.equal.total = str(eq.total, INPUT_MAX);
    if (typeof eq.people === 'string') d.equal.people = eq.people.slice(0, 3);
    d.equal.tip = str(eq.tip, INPUT_MAX);
    if (['none', '1', '5'].includes(eq.rounding)) d.equal.rounding = eq.rounding;
    const pd = data.paid && typeof data.paid === 'object' ? data.paid : {};
    if (pd.split === 'custom') d.paid.split = 'custom';
    if (Array.isArray(pd.rows) && pd.rows.length >= core.MIN_PEOPLE) {
      d.paid.rows = pd.rows.slice(0, core.MAX_PEOPLE).map(newRow);
    }
    return d;
  }

  function clearSaved() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      /* ignore */
    }
  }

  let calc = load();
  const touched = new Set(); // 'total' / 'people' once left: only then is "empty" an error
  let lastModel = null;      // the last valid result, for copy/share

  /* ------------------------------------------------------------------ */
  /* Elements                                                           */
  /* ------------------------------------------------------------------ */

  const q = (selector) => root.querySelector(selector);
  const el = {
    title: q('#qc-title'),
    tablist: q('[role="tablist"]'),
    tabs: Array.from(root.querySelectorAll('[role="tab"][data-qc-mode]')),
    panels: Array.from(root.querySelectorAll('[role="tabpanel"][data-qc-mode]')),
    total: q('#qc-total'),
    totalError: q('#qc-total-error'),
    people: q('#qc-people'),
    peopleError: q('#qc-people-error'),
    peopleDec: q('[data-qc-action="people-dec"]'),
    peopleInc: q('[data-qc-action="people-inc"]'),
    tip: q('#qc-tip'),
    tipError: q('#qc-tip-error'),
    rounding: Array.from(root.querySelectorAll('input[name="qc-rounding"]')),
    split: Array.from(root.querySelectorAll('input[name="qc-split"]')),
    head: q('.qc-people-head'),
    list: q('#qc-people-list'),
    weightsError: q('#qc-weights-error'),
    weightsHint: q('#qc-weights-hint'),
    add: q('#qc-add-person'),
    maxNote: q('#qc-max-note'),
    summary: q('#qc-summary'),
    details: q('#qc-details'),
    copy: q('#qc-copy'),
    share: q('#qc-share'),
    saveMonth: q('#qc-save-month'), // «أضفها لقطّتي» (hub.js saves it for guests)
  };
  const jumpLinks = document.querySelectorAll('a[href="#quick-calc"]');
  const { motion, pour } = window.Gatta || {};
  const picture = pour && q('#qc-pour') ? pour(q('#qc-pour'), { again: q('#qc-pour-again') }) : null; // the answer poured out as coffee (pour.js)

  /* ------------------------------------------------------------------ */
  /* Tabs                                                                */
  /* ------------------------------------------------------------------ */

  function setMode(mode, focusTab) {
    calc.mode = mode === 'paid' ? 'paid' : 'equal';
    el.tabs.forEach((tab) => {
      const on = tab.dataset.qcMode === calc.mode;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });
    el.panels.forEach((panel) => {
      panel.hidden = panel.dataset.qcMode !== calc.mode;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Inputs                                                              */
  /* ------------------------------------------------------------------ */

  function syncStaticInputs() {
    el.total.value = calc.equal.total;
    el.people.value = calc.equal.people;
    el.tip.value = calc.equal.tip;
    el.rounding.forEach((input) => { input.checked = input.value === calc.equal.rounding; });
    el.split.forEach((input) => { input.checked = input.value === calc.paid.split; });
  }

  const ICON_REMOVE = Gatta.icon('x', 16);

  function rowHtml(row) {
    const id = row.id;
    return `
      <li class="qc-row" data-row-id="${id}">
        <div class="field qc-cell qc-cell-name">
          <label class="qc-sr-only" for="qc-name-${id}" data-qc-label="name"></label>
          <input type="text" id="qc-name-${id}" data-qc-field="name" maxlength="${NAME_MAX}" autocomplete="off" value="${esc(row.name)}">
        </div>
        <div class="field qc-cell qc-cell-paid">
          <label class="qc-sr-only" for="qc-paid-${id}" data-qc-label="paid"></label>
          <input type="text" id="qc-paid-${id}" class="input-ltr" data-qc-field="paid" inputmode="decimal" autocomplete="off" maxlength="${INPUT_MAX}" placeholder="0.00" value="${esc(row.paid)}" aria-describedby="qc-paid-${id}-error">
        </div>
        <div class="field qc-cell qc-cell-weight">
          <label class="qc-sr-only" for="qc-weight-${id}" data-qc-label="weight"></label>
          <input type="text" id="qc-weight-${id}" class="input-ltr" data-qc-field="weight" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="1" value="${esc(row.weight)}" aria-describedby="qc-weight-${id}-error">
        </div>
        <button type="button" class="qc-remove" data-qc-action="remove-person">${ICON_REMOVE}</button>
        <p class="qc-error qc-row-error" id="qc-paid-${id}-error" aria-live="polite"></p>
        <p class="qc-error qc-row-error" id="qc-weight-${id}-error" aria-live="polite"></p>
      </li>`;
  }

  /** Rebuilds the people list (add/remove/split mode); typing never rebuilds it. */
  function renderRows(focusId) {
    const weighted = calc.paid.split === 'custom';
    el.list.classList.toggle('is-weighted', weighted);
    el.head.classList.toggle('is-weighted', weighted);
    el.list.innerHTML = calc.paid.rows.map(rowHtml).join('');
    const full = calc.paid.rows.length >= core.MAX_PEOPLE;
    el.add.disabled = full;
    el.maxNote.hidden = !full;
    syncRowLabels();
    if (focusId) {
      const target = document.getElementById(focusId);
      if (target) target.focus();
    }
  }

  function rowElement(row) {
    return el.list.querySelector(`[data-row-id="${row.id}"]`);
  }

  function displayNames() {
    return core.resolveNames(calc.paid.rows.map((r) => r.name), (n) => tr('qcPersonDefault', { n }));
  }

  /** Labels that depend on position, the typed name or the language. */
  function syncRowLabels() {
    const names = displayNames();
    const canRemove = calc.paid.rows.length > core.MIN_PEOPLE;
    calc.paid.rows.forEach((row, i) => {
      const li = rowElement(row);
      if (!li) return;
      const n = i + 1;
      setText(li.querySelector('[data-qc-label="name"]'), tr('qcNameAria', { n }));
      setText(li.querySelector('[data-qc-label="paid"]'), tr('qcPaidAria', { name: names[i] }));
      setText(li.querySelector('[data-qc-label="weight"]'), tr('qcWeightAria', { name: names[i] }));
      setAttr(li.querySelector('[data-qc-field="name"]'), 'placeholder', tr('qcPersonDefault', { n }));
      const remove = li.querySelector('[data-qc-action="remove-person"]');
      setAttr(remove, 'aria-label', tr('qcRemoveAria', { name: names[i] }));
      remove.disabled = !canRemove;
    });
  }

  const ERROR_KEYS = {
    total: { empty: 'qcErrTotalEmpty', invalid: 'qcErrAmountInvalid', negative: 'qcErrAmountNegative', decimals: 'qcErrAmountDecimals', tooLarge: 'qcErrAmountTooLarge', zero: 'qcErrAmountZero' },
    paid: { invalid: 'qcErrAmountInvalid', negative: 'qcErrAmountNegative', decimals: 'qcErrAmountDecimals', tooLarge: 'qcErrAmountTooLarge' },
    people: { empty: 'qcErrPeopleEmpty', invalid: 'qcErrPeopleInvalid', tooFew: 'qcErrPeopleTooFew', tooMany: 'qcErrPeopleTooMany' },
    tip: { invalid: 'qcErrTipInvalid', negative: 'qcErrTipRange', tooLarge: 'qcErrTipRange', decimals: 'qcErrDecimals' },
    weight: { invalid: 'qcErrWeightInvalid', negative: 'qcErrWeightRange', tooLarge: 'qcErrWeightRange', decimals: 'qcErrDecimals' },
  };

  /** Marks a field invalid (reusing .field's .invalid style) and fills its described-by message. */
  function showError(input, messageEl, kind, error) {
    const key = error ? ERROR_KEYS[kind][error] || 'qcErrAmountInvalid' : null;
    if (!input) return;
    input.classList.toggle('invalid', !!key);
    if (key) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    setText(messageEl, key ? tr(key) : '');
  }

  /** "Empty" only counts as an error once the person has left that field. */
  function visibleError(field, result) {
    if (result.ok) return null;
    return result.error !== 'empty' || touched.has(field) ? result.error : null;
  }

  function setStepDisabled(button, disabled) {
    if (button.disabled === disabled) return;
    if (disabled && document.activeElement === button) el.people.focus(); // keep keyboard focus
    button.disabled = disabled;
  }

  /* ------------------------------------------------------------------ */
  /* Results                                                             */
  /* ------------------------------------------------------------------ */

  let summaryKey = null;
  let detailsKey = null;

  /* On screen, an amount never wraps away from its currency ("280.00 ر.س" stays on one line) */
  const keepAmounts = (html) => html.replace(/(\d) (ر\.س|SAR)/g, '$1&nbsp;$2');

  function setSummary(rawHtml, empty) {
    const html = keepAmounts(rawHtml);
    const key = (empty ? 'e|' : 'r|') + html;
    if (key === summaryKey) return; // unchanged → nothing re-announced
    summaryKey = key;
    el.summary.classList.toggle('is-empty', !!empty);
    el.summary.innerHTML = html;
    rollAmounts();
  }

  /* The amounts in the answer roll to their new value. Screen readers get the finished number, once */
  let rolled = [];
  function rollAmounts() {
    const amounts = Array.from(el.summary.querySelectorAll('.qc-headline .qc-amount'));
    const now = amounts.map((node) => node.textContent);
    const before = rolled.length === now.length ? rolled : now;
    rolled = now;
    if (!motion) return;
    const figure = (text) => (text.match(/\d[\d.,]*/) || [''])[0];
    amounts.forEach((node, i) => {
      const to = figure(now[i]);
      // the figure rolls; the currency keeps its own span (the first digits in the markup are the figure's)
      node.innerHTML = `<span class="qc-sr-only">${esc(now[i])}</span><span aria-hidden="true">${node.innerHTML.replace(to, `<span class="qc-roll">${esc(figure(before[i]))}</span>`)}</span>`;
      motion.odometer(node.querySelector('.qc-roll'), to, root.classList.contains('is-member') ? { duration: 200, gap: 10 } : undefined);
    });
  }
  function setDetails(rawHtml) {
    const html = keepAmounts(rawHtml);
    if (html === detailsKey) return;
    detailsKey = html;
    el.details.innerHTML = html;
  }

  const promptHtml = (key) => `<p class="qc-headline">${esc(tr(key))}</p>`;

  /* The cups under the answer (pour.js): a name and an amount under each, the first eight people. The name is the one
     typed in the calculator, or the cup's own: «أنت», then «الثاني، الثالث…», or the example names once «شباب | بنات»
     picked some (app.js: Gatta.cupName). A screen reader hears them with the answer (cupsSr, in the summary): the
     picture itself is aria-hidden */
  const cupName = (i) => (window.Gatta && typeof window.Gatta.cupName === 'function' && window.Gatta.cupName(i)) || tr('qcPersonDefault', { n: i + 1 });
  function cupNames(count) {
    if (calc.mode === 'equal') return Array.from({ length: Math.min(count, 8) }, (_, i) => cupName(i));
    const typed = displayNames();
    return calc.paid.rows.slice(0, 8).map((row, i) => (row.name.trim() ? typed[i] : cupName(i)));
  }
  function cupsSr(names, amounts, more) {
    const list = names.map((name, i) => `${name} ${money(amounts[i])}`).concat(more > 0 ? [tr('qcCupsMore', { n: more })] : []);
    return `<p class="qc-sr-only">${esc(tr('qcCupsSr', { list: list.join(tr('qcCupsJoin')) }))}</p>`;
  }

  function renderEmpty(key) {
    lastModel = null;
    paidShape = '';
    setSummary(promptHtml(key), true);
    setDetails('');
  }

  /* Who-paid-what: the rows animate in when the shape of the answer changes (the people, or who pays whom), and stay
     still while amounts are being typed. */
  let paidShape = '';
  /* The figure leads and the currency steps back, as on every figure of the site (the dashboard, a group's balances) */
  const amountHtml = (halalas) => `<span class="qc-amount">${esc(core.formatAmount(halalas))}&nbsp;<span class="amt-cur">${esc(tr('currency'))}</span></span>`;
  const icon = (name) => (window.Gatta && window.Gatta.icon ? window.Gatta.icon(name, 16) : '');
  const statHtml = (label, value) => `<div class="group-stat"><dt>${esc(label)}</dt><dd>${value}</dd></div>`;

  function formatPercent(bp) {
    const whole = Math.floor(bp / 100);
    const frac = bp % 100;
    return frac ? `${whole}.${String(frac).padStart(2, '0').replace(/0$/, '')}` : String(whole);
  }

  /** Translates `key`, escapes the text, then inserts the given HTML snippets for its {vars}. */
  function trHtml(key, htmlVars, count) {
    const names = Object.keys(htmlVars);
    const tokens = {};
    names.forEach((name, i) => { tokens[name] = `\u0001${i}\u0001`; });
    let html = esc(count == null ? tr(key, tokens) : plural(key, count, tokens));
    names.forEach((name, i) => { html = html.split(`\u0001${i}\u0001`).join(htmlVars[name]); });
    return html;
  }

  /** "Each person pays 87.50", or the halala groups when it doesn't divide evenly. */
  function exactSentence(r, asHtml) {
    const part = (key, amount, count) => {
      if (asHtml) return trHtml(key, { amount: amountHtml(amount) }, count);
      const vars = { amount: money(amount) };
      return count == null ? tr(key, vars) : plural(key, count, vars);
    };
    if (r.even) return part('qcEachPays', r.groups[0].amountHalalas);
    const parts = r.groups.map((g) => part('qcGroupPays', g.amountHalalas, g.count));
    const join = tr('qcGroupsJoin');
    if (!asHtml) return parts.join(join);
    // On screen each group gets a line of its own: the join's comma ends one line and the rest of it
    // (the Arabic «و») opens the next, so the text is still the same sentence for copy and screen readers.
    const comma = (join.match(/^\s*([,،])/) || ['', ''])[1];
    const rest = join.replace(/^\s*[,،]\s*/, '');
    const last = parts.length - 1;
    return parts.map((p, i) => `<span class="qc-part">${i ? esc(rest) : ''}${p}${i < last ? `${esc(comma)} ` : ''}</span>`).join('');
  }

  /* The split stage, per person: a small heading, then what each share
     holds of the bill and of the tip, and what they add up to. The
     bill is shared out the way splitEqual shares the grand total (leftover halalas one each to the first
     people), so for every person the two parts add up to their share. A figure that differs by a halala
     between people shows as a range. */
  function perPersonHtml(r) {
    const billBase = Math.floor(r.totalHalalas / r.people);
    const billLeft = r.totalHalalas - billBase * r.people;
    const bill = r.shares.map((_, i) => billBase + (i < billLeft ? 1 : 0));
    const tip = r.shares.map((share, i) => share - bill[i]);
    const range = (list) => {
      const lo = Math.min(...list);
      const hi = Math.max(...list);
      return esc(lo === hi ? money(lo) : `${core.formatAmount(lo)}–${money(hi)}`);
    };
    const row = (cls, label, value) => `<div class="group-stat ${cls}"><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
    return `<p class="qc-stat-rule"><span>${esc(tr('qcPerPerson'))}</span></p><dl class="qc-stat-list">${
      row('qc-stat-part', tr('qcPerBill'), range(bill))}${
      row('qc-stat-part qc-stat-tip', tr('qcPerTip'), range(tip))}${
      row('qc-stat-each', tr('qcPerTotal'), range(r.shares))}</dl>`;
  }

  function roundingUnitLabel(r) {
    return tr(r.rounding.unitHalalas === 500 ? 'qcUnit5' : 'qcUnit1');
  }

  function differenceText(diff, fmt) {
    if (diff > 0) return { cls: 'qc-diff-extra', text: tr('qcExtra', { amount: fmt(diff) }) };
    if (diff < 0) return { cls: 'qc-diff-short', text: tr('qcShort', { amount: fmt(-diff) }) };
    return { cls: 'qc-diff-none', text: tr('qcNoDiff') };
  }

  function renderEqual() {
    const e = calc.equal;
    const total = core.parseAmount(e.total, { allowZero: false });
    const people = core.parseCount(e.people);
    const tip = core.parsePercent(e.tip);

    showError(el.total, el.totalError, 'total', visibleError('total', total));
    showError(el.people, el.peopleError, 'people', visibleError('people', people));
    showError(el.tip, el.tipError, 'tip', tip.ok ? null : tip.error);
    setStepDisabled(el.peopleDec, people.ok && people.count <= core.MIN_PEOPLE);
    setStepDisabled(el.peopleInc, people.ok && people.count >= core.MAX_PEOPLE);

    const failed = [total, people, tip].filter((x) => !x.ok);
    if (failed.length) {
      renderEmpty(failed.some((x) => x.error !== 'empty') ? 'qcFixErrors' : 'qcEqualPrompt');
      return;
    }

    const r = core.splitEqual({
      totalHalalas: total.halalas,
      people: people.count,
      tipBasisPoints: tip.basisPoints,
      roundingUnitHalalas: core.ROUNDING_UNITS[e.rounding] || 0,
    });
    lastModel = { mode: 'equal', r };
    paidShape = ''; // the other mode's visuals animate in again when it's opened

    let headline;
    let subline;
    if (r.rounding) {
      const diff = differenceText(r.rounding.differenceHalalas, money);
      headline = trHtml('qcEachPays', { amount: amountHtml(r.rounding.perPersonHalalas) });
      subline = [
        `<span class="nowrap">${esc(tr('qcRoundedNote', { unit: roundingUnitLabel(r) }))}</span>`,
        `<span class="nowrap">${esc(tr('qcRoundedTotal', { amount: money(r.rounding.collectedHalalas) }))}</span>`,
        `<span class="qc-diff nowrap ${diff.cls}">${esc(diff.text)}</span>`,
      ].join(' · ');
    } else {
      headline = exactSentence(r, true);
      subline = r.tipHalalas > 0
        ? esc(`${tr('qcGrandTotal')}: ${money(r.grandTotalHalalas)}`)
        : esc(`${tr('qcBill')}: ${money(r.totalHalalas)}`);
    }
    const eachOf = (i) => (r.rounding ? r.rounding.perPersonHalalas : r.shares[i]);
    const cups = Math.min(r.people, 8);
    setSummary(`<p class="qc-headline">${headline}</p><p class="qc-subline">${subline}</p>${cupsSr(cupNames(cups), Array.from({ length: cups }, (_, i) => eachOf(i)), r.people - cups)}`, false);

    // Rows only when they add something: with a tip, the bill and the tip that make the total. The bill alone is
    // already under the headline, and the number of people is the field right above.
    const stats = r.tipHalalas > 0 ? [
      statHtml(tr('qcBill'), esc(money(r.totalHalalas))),
      statHtml(tr('qcTipAmount', { pct: formatPercent(r.tipBasisPoints) }), esc(money(r.tipHalalas))),
      statHtml(tr('qcGrandTotal'), esc(money(r.grandTotalHalalas))),
    ] : [];
    const perPerson = r.tipHalalas > 0 && !r.rounding ? perPersonHtml(r) : '';
    let notes = '';
    if (r.rounding) {
      notes = `<p class="qc-note">${esc(tr('qcWithoutRounding', { text: exactSentence(r, false) }))}</p>`;
    } else if (!r.even) {
      notes = `<p class="qc-note">${esc(tr('qcRemainderNote', { amount: money(r.remainderHalalas) }))}</p>`;
    }
    const statsHtml = stats.length ? `<div class="qc-stats"><dl class="qc-stat-list">${stats.join('')}</dl>${perPerson}</div>` : '';
    setDetails(`${statsHtml}${notes}`);
  }

  function balanceChip(balance) {
    if (balance > 0) return { cls: 'qc-balance-pos', text: `${tr('getsBackLabel')} ${money(balance)}` };
    if (balance < 0) return { cls: 'qc-balance-owe', text: `${tr('owesLabel')} ${money(-balance)}` };
    return { cls: 'qc-balance-zero', text: tr('settledUpLabel') };
  }

  function fairShareText(r) {
    const shares = r.people.map((p) => p.shareHalalas);
    const min = Math.min(...shares);
    const max = Math.max(...shares);
    if (min === max) return money(min);
    return `${core.formatAmount(min)}–${core.formatAmount(max)} ${tr('currency')}`;
  }

  function renderPaid() {
    const weighted = calc.paid.split === 'custom';
    el.weightsHint.hidden = !weighted;
    const names = displayNames();
    let invalid = false;

    const participants = calc.paid.rows.map((row, i) => {
      const li = rowElement(row);
      const paid = core.parseAmount(row.paid, { optional: true });
      if (li) showError(li.querySelector('[data-qc-field="paid"]'), li.querySelector(`#qc-paid-${row.id}-error`), 'paid', paid.ok ? null : paid.error);
      let weight = core.DEFAULT_WEIGHT_UNITS;
      let weightError = null;
      if (weighted) {
        const w = core.parseWeight(row.weight);
        if (w.ok) weight = w.units;
        else weightError = w.error;
      }
      if (li) showError(li.querySelector('[data-qc-field="weight"]'), li.querySelector(`#qc-weight-${row.id}-error`), 'weight', weightError);
      if (!paid.ok || weightError) invalid = true;
      return { name: names[i], paidHalalas: paid.ok ? paid.halalas : 0, weight };
    });

    const allZeroWeights = weighted && !invalid && participants.every((p) => p.weight === 0);
    setText(el.weightsError, allZeroWeights ? tr('qcErrWeightsZero') : '');
    if (invalid || allZeroWeights) {
      renderEmpty('qcFixErrors');
      return;
    }
    const total = participants.reduce((acc, p) => acc + p.paidHalalas, 0);
    if (total === 0) {
      renderEmpty('qcPaidPrompt');
      return;
    }

    const r = core.settleUp(participants, { weighted });
    lastModel = { mode: 'paid', r };

    const headline = r.allEven ? esc(tr('qcAllEven')) : esc(plural('qcTransfers', r.transfers.length));
    // the total, and the fair share when everyone counts the same: one line, no table of figures under the rows
    const subline = [`${tr('qcTotalSpent')}: ${money(r.totalHalalas)}`].concat(r.weighted ? [] : [`${tr('qcFairShare')}: ${fairShareText(r)}`])
      .map((part) => `<span class="nowrap">${esc(part)}</span>`).join(' · '); // a line breaks between the two, never inside one
    setSummary(`<p class="qc-headline">${headline}</p><p class="qc-subline">${subline}</p>${cupsSr(cupNames(r.people.length), r.people.slice(0, 8).map((p) => p.shareHalalas), r.people.length - 8)}`, false);

    const nameOf = (index) => r.people[index].name;
    const shape = `${r.people.length}|${r.transfers.map((t) => `${t.from}>${t.to}`).join(',')}`;
    el.details.classList.toggle('is-still', shape === paidShape);
    paidShape = shape;
    // «لهم», then «عليهم»: a row each, the balance under it as a thread as long as its share of the biggest one
    const most = Math.max(...r.people.map((p) => Math.abs(p.balanceHalalas)));
    const row = (p) => `
          <li class="tally-row" style="--k:${(Math.abs(p.balanceHalalas) / most).toFixed(4)}">
            <span class="tally-name"><bdi>${esc(p.name)}</bdi></span>
            <span class="tally-amount">${amountHtml(Math.abs(p.balanceHalalas))}</span>
            <span class="tally-thread" aria-hidden="true"></span>
            <span class="tally-meta"><span class="facts"><span>${esc(`${tr('paidWord')} ${money(p.paidHalalas)}`)}</span> <span>${esc(`${tr('shareWord')} ${money(p.shareHalalas)}`)}</span></span></span>
          </li>`;
    const group = (tone, headKey, list) => list.length ? `
        <section class="tally-group is-${tone}" aria-label="${esc(tr(headKey))}">
          <h3 class="tally-head" aria-hidden="true">${esc(tr(headKey))}</h3>
          <ul class="tally-list">${list.map(row).join('')}</ul>
        </section>` : '';
    const square = r.people.filter((p) => !p.balanceHalalas);
    const squareHtml = square.length
      ? `<section class="tally-group is-zero"><h3 class="tally-head">${esc(tr('sheetSquare'))}</h3><ul class="tally-list">${square.map((p) => `<li><svg class="finjan" viewBox="0 0 64 54" aria-hidden="true" focusable="false"><use href="#g-finjan"/><use href="#g-finjan-lip"/></svg><bdi>${esc(p.name)}</bdi></li>`).join('')}</ul></section>`
      : '';
    const tallyHtml = `<div class="tally qc-tally">${group('pos', 'sheetOwed', r.people.filter((p) => p.balanceHalalas > 0))}${group('owe', 'sheetOwes', r.people.filter((p) => p.balanceHalalas < 0))}${squareHtml}</div>`;

    let movesHtml = '';
    if (r.transfers.length) {
      // «فهد ← ريم   95 ر.س»: the arrow points the way the money goes; a screen reader hears the sentence beside it
      const items = r.transfers.map((t, i) => `
        <li class="move stagger-in" style="animation-delay:${Math.min(i, 8) * 40}ms">
          <span class="transfer-route" aria-hidden="true"><bdi>${esc(nameOf(t.from))}</bdi>${icon('forward')}<bdi>${esc(nameOf(t.to))}</bdi></span>
          <span class="move-amount" aria-hidden="true">${amountHtml(t.amountHalalas)}</span>
          <span class="qc-sr-only">${esc(tr('qcTransferSentence', { from: nameOf(t.from), to: nameOf(t.to), amount: money(t.amountHalalas) }))}</span>
        </li>`).join('');
      movesHtml = `<section class="moves qc-moves"><h3 class="moves-title">${esc(tr('qcTransfersTitle'))}</h3><ol class="moves-list">${items}</ol></section>`;
    }

    setDetails(`${tallyHtml}${movesHtml}`);
  }

  function render() {
    syncRowLabels();
    if (calc.mode === 'equal') renderEqual();
    else renderPaid();
    el.copy.disabled = !lastModel;
    el.share.disabled = !lastModel;
    if (el.saveMonth) el.saveMonth.disabled = !lastModel;
    drawTable();
  }

  /* ------------------------------------------------------------------ */
  /* The pour: the same answer as coffee, a finjan for each (pour.js)     */
  /* ------------------------------------------------------------------ */

  let seats = core.MIN_PEOPLE; // the cups stay while the number of people is being retyped
  /* Each finjan holds its share: all to the same level when everyone pays the same. Level 1, the largest share, is a
     third of a cup, by volume (pour-core.js: cup) */
  const levelsOf = (shares) => { const top = Math.max(...shares, 1); return shares.map((s) => s / top); };

  function drawTable() {
    if (!picture) return;
    const r = lastModel && lastModel.mode === calc.mode ? lastModel.r : null;
    const short = (halalas) => pour.short(halalas);
    if (calc.mode === 'equal') {
      const people = core.parseCount(calc.equal.people);
      if (people.ok) seats = people.count;
      const shares = r ? Array.from({ length: Math.min(seats, 8) }, (_, i) => (r.rounding ? r.rounding.perPersonHalalas : r.shares[i])) : null;
      picture.show({ key: 'equal', cups: seats, names: cupNames(seats), labels: shares && shares.map(short), unit: tr('currency'), levels: shares && levelsOf(shares) }); // whose cup, over what they pay
      return;
    }
    const shares = r ? r.people.slice(0, 8).map((p) => p.shareHalalas) : null;
    picture.show({
      key: 'paid',
      cups: calc.paid.rows.length,
      names: cupNames(calc.paid.rows.length), // the name typed, or the cup's own
      labels: shares && shares.map(short),
      unit: tr('currency'),
      levels: shares && levelsOf(shares),
    });
  }

  /* ------------------------------------------------------------------ */
  /* Plain-text summary (copy / share)                                  */
  /* ------------------------------------------------------------------ */

  function summaryText() {
    if (!lastModel) return '';
    const { mode, r } = lastModel;
    const lines = [tr('qcTitle'), tr(mode === 'equal' ? 'qcTabEqual' : 'qcTabPaid')];

    if (mode === 'equal') {
      lines.push(`${tr('qcBill')}: ${money(r.totalHalalas)}`);
      if (r.tipHalalas > 0) {
        lines.push(`${tr('qcTipAmount', { pct: formatPercent(r.tipBasisPoints) })}: ${money(r.tipHalalas)}`);
        lines.push(`${tr('qcGrandTotal')}: ${money(r.grandTotalHalalas)}`);
      }
      lines.push(`${tr('qcPeopleCount')}: ${r.people}`);
      if (r.rounding) {
        const diff = differenceText(r.rounding.differenceHalalas, money);
        lines.push(tr('qcWithoutRounding', { text: exactSentence(r, false) }));
        lines.push(`${tr('qcRoundedNote', { unit: roundingUnitLabel(r) })}: ${tr('qcEachPays', { amount: money(r.rounding.perPersonHalalas) })}`);
        lines.push(`${tr('qcRoundedTotal', { amount: money(r.rounding.collectedHalalas) })} · ${diff.text}`);
      } else {
        lines.push(exactSentence(r, false));
      }
      return lines.join('\n');
    }

    lines.push(`${tr('qcTotalSpent')}: ${money(r.totalHalalas)}`);
    if (!r.weighted) lines.push(`${tr('qcFairShare')}: ${fairShareText(r)}`);
    lines.push('', `${tr('qcBalancesTitle')}:`);
    r.people.forEach((p) => {
      const chip = balanceChip(p.balanceHalalas);
      lines.push(`• ${isolate(p.name)}: ${tr('paidWord')} ${money(p.paidHalalas)} · ${tr('shareWord')} ${money(p.shareHalalas)} · ${chip.text}`);
    });
    lines.push('');
    if (r.allEven) {
      lines.push(tr('qcAllEven'));
    } else {
      lines.push(`${tr('qcTransfersTitle')}:`);
      r.transfers.forEach((t) => {
        lines.push(`• ${tr('qcTransferSentence', {
          from: isolate(r.people[t.from].name),
          to: isolate(r.people[t.to].name),
          amount: money(t.amountHalalas),
        })}`);
      });
    }
    return lines.join('\n');
  }

  function legacyCopy(text) {
    const active = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    area.remove();
    if (active && typeof active.focus === 'function') active.focus();
    return ok;
  }

  async function copyResult() {
    const text = summaryText();
    if (!text) return;
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (_) {
        ok = false;
      }
    }
    if (!ok) ok = legacyCopy(text);
    toast(tr(ok ? 'qcCopied' : 'qcCopyFailed'), ok ? 'success' : 'error');
  }

  async function shareResult() {
    const text = summaryText();
    if (!text) return;
    if (typeof navigator.share === 'function') {
      const data = { text };
      if (typeof navigator.canShare !== 'function' || navigator.canShare(data)) {
        try {
          await navigator.share(data);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return; // the person closed the share sheet
        }
      }
    }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */

  function stepPeople(delta) {
    const current = core.parseCount(calc.equal.people);
    let n;
    if (current.ok) n = current.count + delta;
    else n = current.error === 'tooMany' ? core.MAX_PEOPLE : core.MIN_PEOPLE;
    n = Math.min(core.MAX_PEOPLE, Math.max(core.MIN_PEOPLE, n));
    calc.equal.people = String(n);
    el.people.value = calc.equal.people;
    save();
    render();
  }

  function addPerson() {
    if (calc.paid.rows.length >= core.MAX_PEOPLE) return;
    const row = newRow();
    calc.paid.rows.push(row);
    renderRows(`qc-name-${row.id}`);
    save();
    render();
  }

  function removePerson(button) {
    if (calc.paid.rows.length <= core.MIN_PEOPLE) return;
    const li = button.closest('[data-row-id]');
    const index = li ? calc.paid.rows.findIndex((r) => String(r.id) === li.dataset.rowId) : -1;
    if (index < 0) return;
    calc.paid.rows.splice(index, 1);
    const next = calc.paid.rows[Math.min(index, calc.paid.rows.length - 1)];
    renderRows(`qc-name-${next.id}`);
    save();
    render();
  }

  /** Empty inputs and forget the saved ones; nothing is focused or announced */
  function resetState(mode) {
    calc = defaults();
    calc.mode = mode;
    touched.clear();
    clearSaved();
    syncStaticInputs();
    renderRows();
    setMode(mode);
    render();
  }

  function resetAll() {
    const mode = calc.mode;
    resetState(mode);
    const first = mode === 'equal' ? el.total : el.list.querySelector('input');
    if (first) first.focus();
    toast(tr('qcResetDone'), 'success');
  }

  function scrollToElement(target, instant = false) {
    // Keep the target clear of the sticky header that is showing (home page or signed-in app)
    const bar = Array.from(document.querySelectorAll('.app-header')).find((b) => b.offsetParent !== null);
    const barHeight = bar ? bar.getBoundingClientRect().height : 0;
    const top = target.getBoundingClientRect().top + window.pageYOffset - barHeight - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: instant || reducedMotion() ? 'auto' : 'smooth' });
  }

  /** The CTA opens the register tab of the auth card (a modal on the home page since the hub redesign). */
  function goToSignup(event) {
    if (typeof openAuthModal === 'function') { // app.js
      event.preventDefault();
      openAuthModal('register');
      return;
    }
    const tab = document.getElementById('tab-register');
    const card = document.querySelector('.auth-card');
    if (!tab || !card) return; // fall back to the plain #tab-register link
    event.preventDefault();
    tab.click();
    scrollToElement(card);
    const field = document.getElementById('register-name');
    if (field) field.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  /* Typing. Listened for on document, not on the section: app.js has its own document-level
     input listener that strips .invalid / aria-invalid from the field being typed in (for the
     auth forms). This deferred script runs after app.js, so this listener fires after that one
     and the calculator's validation state is the one that stays. */
  document.addEventListener('input', (event) => {
    const input = event.target;
    if (!root.contains(input)) return;
    const field = input.dataset ? input.dataset.qcField : null;
    if (field === 'total' || field === 'people' || field === 'tip') {
      calc.equal[field] = input.value;
    } else if (field === 'name' || field === 'paid' || field === 'weight') {
      const li = input.closest('[data-row-id]');
      const row = li && calc.paid.rows.find((r) => String(r.id) === li.dataset.rowId);
      if (!row) return;
      row[field] = input.value;
    } else {
      return;
    }
    save();
    render();
  });

  root.addEventListener('change', (event) => {
    const input = event.target;
    if (input.name === 'qc-rounding') {
      calc.equal.rounding = ['1', '5'].includes(input.value) ? input.value : 'none';
    } else if (input.name === 'qc-split') {
      calc.paid.split = input.value === 'custom' ? 'custom' : 'equal';
      renderRows();
    } else {
      return;
    }
    save();
    render();
  });

  root.addEventListener('focusout', (event) => {
    const field = event.target.dataset ? event.target.dataset.qcField : null;
    if ((field === 'total' || field === 'people') && !touched.has(field)) {
      touched.add(field);
      render();
    }
  });

  /* Typing in someone's row: their finjan stands out */
  if (picture) ['focusin', 'focusout'].forEach((type) => el.list.addEventListener(type, (event) => {
    const li = type === 'focusin' && event.target.closest('[data-row-id]');
    picture.point(li ? calc.paid.rows.findIndex((r) => String(r.id) === li.dataset.rowId) : -1);
  }));

  root.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"][data-qc-mode]');
    if (tab && root.contains(tab)) {
      setMode(tab.dataset.qcMode);
      save();
      render();
      return;
    }
    const button = event.target.closest('[data-qc-action]');
    if (!button || !root.contains(button)) return;
    switch (button.dataset.qcAction) {
      case 'people-dec': stepPeople(-1); break;
      case 'people-inc': stepPeople(1); break;
      case 'add-person': addPerson(); break;
      case 'remove-person': removePerson(button); break;
      case 'copy': copyResult(); break;
      case 'share': shareResult(); break;
      case 'reset': resetAll(); break;
      case 'signup': goToSignup(event); break;
      default: break;
    }
  });

  /* Tabs: arrow keys move between them (mirrored in RTL), Home/End jump */
  el.tablist.addEventListener('keydown', (event) => {
    const index = el.tabs.indexOf(document.activeElement);
    if (index < 0) return;
    const rtl = getComputedStyle(el.tablist).direction === 'rtl';
    let next;
    if (event.key === 'ArrowRight') next = rtl ? index - 1 : index + 1;
    else if (event.key === 'ArrowLeft') next = rtl ? index + 1 : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = el.tabs.length - 1;
    else return;
    event.preventDefault();
    next = (next + el.tabs.length) % el.tabs.length;
    setMode(el.tabs[next].dataset.qcMode, true);
    save();
    render();
  });

  /* Up/Down arrows step the number of people, like a native number field */
  el.people.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    stepPeople(event.key === 'ArrowUp' ? 1 : -1);
  });

  /* Hero link: smooth-scroll to the calculator and move focus to its heading */
  jumpLinks.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    scrollToElement(root);
    el.title.focus({ preventScroll: true });
  }));

  /* app.js sets <html lang> when the language changes: re-render the dynamic text */
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('gatta:examples', render); // «شباب | بنات» names the cups too (app.js)

  /* ------------------------------------------------------------------ */
  /* Start                                                               */
  /* ------------------------------------------------------------------ */

  /* Load the font weights the results use, so typing never triggers a font download. --font starts with the page's
     own language, whose file holds the digits and the currency: that one now. The other language's (for a name typed
     in it) comes when the calculator is first touched or focused, or 5 s after the intro has gone: a first visit
     shouldn't fetch it before the page shows, nor while the hero's film plays (the dallah is back in its place about
     4.4 s after the intro). One
     family at a time: asked for together, every file that has a digit would come at once. */
  if (document.fonts && typeof document.fonts.load === 'function') {
    const load = (family) => ['400', '700'].forEach((weight) => document.fonts.load(`${weight} 16px ${family}`, money(0)).catch(() => {}));
    const [own, other] = getComputedStyle(root).fontFamily.split(',');
    load(own);
    if (other) {
      let done = false, timer = 0;
      const now = () => { if (done) return; done = true; clearTimeout(timer); load(other); };
      const later = () => { timer = setTimeout(now, 5000); };
      root.addEventListener('pointerdown', now, { once: true, passive: true });
      root.addEventListener('focusin', now, { once: true });
      if (document.documentElement.classList.contains('intro-settled')) later();
      else window.addEventListener('gatta:intro-settled', later, { once: true });
    }
  }

  /* The results box starts with the static prompt from index.html. This script owns it
     from here (app.js stops re-translating it), and an unchanged prompt isn't re-announced. */
  const staticPrompt = el.summary.querySelector('[data-i18n]');
  if (staticPrompt) staticPrompt.removeAttribute('data-i18n');
  summaryKey = 'e|' + promptHtml('qcEqualPrompt');
  detailsKey = '';

  /* Hooks for the other scripts: reveal() / clear() for app.js (signed-in dashboard), and
     result() for «قطّتي هالشهر» (hub.js): the bill and your share of it.
     Equal split: one person's share (after rounding, if any); who-paid-what: the bill ÷ people. */
  window.QuickCalc = Object.freeze({
    /** Scrolls to the calculator and moves focus to its heading (the signed-in header button, app.js) */
    reveal({ instant = false } = {}) {
      scrollToElement(root, instant);
      el.title.focus({ preventScroll: true });
    },
    /** Log out / session expiry (app.js): what was typed while signed in (amounts, names) doesn't stay behind */
    clear() {
      resetState('equal');
    },
    result() {
      if (!lastModel) return null;
      const { mode, r } = lastModel;
      if (mode === 'equal') {
        const share = r.rounding ? r.rounding.perPersonHalalas : r.shares[0];
        return { total: r.grandTotalHalalas / 100, people: r.people, share: share / 100 };
      }
      const n = r.people.length;
      return { total: r.totalHalalas / 100, people: n, share: Math.round(r.totalHalalas / n) / 100 };
    },
  });

  syncStaticInputs();
  setMode(calc.mode);
  renderRows();
  render();
})();
