/* ==========================================================================
   قطّة / Gatta — the raffle wheel («فكّنا من الحيرة»)
   --------------------------------------------------------------------------
   The tool's first way to decide: type the suggestions, spin, the wheel picks
   one. The winner is drawn first (crypto.getRandomValues, without modulo
   bias) and the spin only shows it. Each place keeps its own list on this
   device: the tools page, and every group's tab. Polls (group-tools.js) are
   the second way, behind the «التصويت» tab.

     hub.js, group-tools.js   GattaWheel.render({ key, names, heading }),
                              GattaWheel.modeTabs(id, openPolls), .panel(), .mode
     tests/wheel.test.js      the maths below, through require('./wheel.js')

   Typing, spinning and the result are handled here, by delegation on document.
   Motion: the disc turns (transform only); with reduced motion the result
   shows at once and fades in.
   ========================================================================== */
(function (root) {
  'use strict';

  const MIN = 2;      // fewer can't be a draw
  const MAX = 12;     // more and the labels no longer fit on the wheel
  const MAX_LEN = 60;

  /* ---------- Maths: no DOM, tested in tests/wheel.test.js ---------- */

  const mod = (a, b) => ((a % b) + b) % b;

  /** One line, spaces collapsed, at most MAX_LEN characters (an emoji counts as one). */
  function cleanLabel(value) {
    const text = String(value ?? '').replace(/\s+/g, ' ').trim();
    return Array.from(text).slice(0, MAX_LEN).join('').trim();
  }

  /** Two suggestions are the same if they differ only in case, spaces, harakat, tatweel or the form of alef / yaa. */
  function sameKey(value) {
    return cleanLabel(value).normalize('NFC')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .toLocaleLowerCase();
  }

  /**
   * Adds what was typed or pasted (one suggestion a line) to `items`, which is left as it is.
   * Returns the new list, how many went in, and the problem to show, if any: a duplicate only
   * when nothing went in, a full wheel whenever something was left out.
   */
  function addLabels(items, text) {
    const out = items.slice();
    let added = 0;
    let duplicate = false;
    let full = false;
    for (const line of String(text ?? '').split(/[\r\n\t]+/)) {
      const label = cleanLabel(line);
      if (!label) continue;
      if (out.some((x) => sameKey(x) === sameKey(label))) { duplicate = true; continue; }
      if (out.length >= MAX) { full = true; break; }
      out.push(label);
      added += 1;
    }
    let error = '';
    if (full) error = 'errWheelFull';
    else if (!added) error = duplicate ? 'errWheelDuplicate' : 'errWheelEmpty';
    return { items: out, added, error };
  }

  /** A saved list, cleaned: no blanks, no duplicates, at most MAX. */
  const cleanList = (list) => addLabels([], (Array.isArray(list) ? list : []).filter((x) => typeof x === 'string').join('\n')).items;

  /**
   * Twelve colours, one a slice: slice i wears colour i. The colours come in three lightness tiers in turn (i % 3: deep,
   * pale, mid), so two slices side by side are never from the same tier. When the last slice would be deep like the
   * first (4, 7 or 10 slices), it takes the next colour instead, a pale one no other slice wears.
   */
  const toneOf = (i, n) => (n > 1 && n % 3 === 1 && i === n - 1 ? i + 1 : i);

  /** A whole number in [0, n), every value equally likely: draws that would favour the first slices are thrown away. */
  function fairIndex(n, random32) {
    const limit = Math.floor(0x100000000 / n) * n;
    let x;
    do { x = random32(); } while (x >= limit);
    return x % n;
  }

  /**
   * The rotation (degrees, clockwise) that stops slice `index` of `n` under the pointer at the top,
   * `turns` full turns after `from`. `offset`, within ±0.5, moves the stop inside the slice.
   */
  function landing(from, index, n, offset = 0, turns = 5) {
    const target = mod(-(index + 0.5 + offset) * (360 / n), 360);
    return from - mod(from, 360) + turns * 360 + target;
  }

  /** The slice under the pointer when the wheel is turned by `rotation`. */
  const pickedAt = (rotation, n) => Math.floor(mod(-rotation, 360) / (360 / n)) % n;

  /** A label on the left half of the wheel (where it stops) is turned round, so it never reads upside down. */
  function isFlipped(i, n, rotation) {
    const a = mod((i + 0.5) * (360 / n) + rotation, 360);
    return a > 180 && a < 360;
  }

  const core = Object.freeze({ MIN, MAX, MAX_LEN, cleanLabel, sameKey, addLabels, cleanList, toneOf, fairIndex, landing, pickedAt, isFlipped });
  if (typeof module === 'object' && module.exports) {
    module.exports = core;
    return;
  }

  /* ---------- In the page ---------- */

  if (typeof t !== 'function' || typeof storage === 'undefined' || !root.crypto || !root.crypto.getRandomValues) return;

  const STORE_KEY = 'gatta_wheel_v1';
  const GROUP_LISTS = 20;    // the groups whose lists are kept (the latest ones)
  const SPIN_MS = 3800;
  const SPIN_EASE = 'cubic-bezier(0.16, 0.84, 0.3, 1)'; // a strong push, then a long, even slow-down
  const TURN_LABELS_AT = 160; // ms into the spin, at full speed: the labels turn to read upright where it will stop
  const ICON_X = Gatta.icon('x', 16);

  const random32 = () => root.crypto.getRandomValues(new Uint32Array(1))[0];
  const unit = () => random32() / 0x100000000;
  const calm = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let mode = 'wheel';        // 'wheel' | 'vote', shared by the tools page and the group tabs for this visit
  let saved = null;          // { tools: [...], g12: [...] }
  const places = new Map();  // key → its list and what the wheel shows

  function savedLists() {
    if (saved) return saved;
    try { saved = JSON.parse(storage.get(STORE_KEY)); } catch (_) { saved = null; }
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
    return saved;
  }

  function persist(key, items) {
    const lists = savedLists();
    delete lists[key];
    lists[key] = items; // the latest last
    const groups = Object.keys(lists).filter((k) => k !== 'tools');
    groups.slice(0, Math.max(0, groups.length - GROUP_LISTS)).forEach((k) => { delete lists[k]; });
    storage.set(STORE_KEY, JSON.stringify(lists));
  }

  function place(key) {
    let p = places.get(key);
    if (!p) {
      const list = savedLists()[key];
      p = {
        key,
        items: Array.isArray(list) ? cleanList(list) : [],
        sample: !Array.isArray(list), // nothing typed here yet: four examples, in the page's language
        rotation: 0,
        result: -1,
        spinning: false,
        error: '',
        names: null,
        heading: 'h2',
      };
      places.set(key, p);
    }
    return p;
  }

  const samples = () => t('wheelSamples').split(/[،,]\s*/);
  const itemsOf = (p) => (p.sample ? samples() : p.items);

  function setItems(p, items) {
    p.items = items;
    p.sample = false;
    p.result = -1;
    persist(p.key, items);
  }

  /* ---------- Markup ---------- */

  const R = 91; // the slices; the woven rim runs from them out to the ring at 99

  /** [x, y] of the point `r` from the centre, `deg` clockwise from the top */
  function xy(deg, r) {
    const a = (deg * Math.PI) / 180;
    return [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)];
  }

  function discHtml(p) {
    const items = itemsOf(p);
    const n = items.length;
    const step = 360 / Math.max(n, 1);
    let slices = '';
    let edges = '';
    let win = '';
    if (n < 2) {
      slices = `<circle class="wheel-slice t${n ? 0 : 1}" r="${R}"/>`;
    } else {
      for (let i = 0; i < n; i += 1) {
        const [x0, y0] = xy(i * step, R);
        const [x1, y1] = xy((i + 1) * step, R);
        const d = `M0 0L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z`;
        slices += `<path class="wheel-slice t${toneOf(i, n)}${i === p.result ? ' is-picked' : ''}" d="${d}"/>`;
        edges += `M0 0L${x0} ${y0}`; // and the border itself, which stays when the slices step back
        if (i === p.result) win = d; // drawn over the borders: the picked slice in the one ink line
      }
    }
    const labels = items.map((label, i) => {
      const cls = `wheel-label t${n < 2 ? 0 : toneOf(i, n)}${isFlipped(i, n, p.rotation) ? ' is-flipped' : ''}${i === p.result ? ' is-picked' : ''}`;
      return `<span class="${cls}" style="--a:${((i + 0.5) * step).toFixed(3)}deg"><span dir="auto">${escapeHtml(label)}</span></span>`;
    }).join('');
    const line = 'vector-effect="non-scaling-stroke"'; // the one line: 2px at any size
    // the woven rim: a red band, crossed by cream threads in two rows half a step apart (60 crossings a row)
    const rim = '<circle class="wheel-rim" r="95.5" stroke-width="9"/>'
      + '<circle class="wheel-weft" r="97.4" stroke-width="3" pathLength="120" stroke-dasharray="1 1"/>'
      + '<circle class="wheel-weft" r="93.6" stroke-width="3" pathLength="120" stroke-dasharray="1 1" stroke-dashoffset="1"/>';
    return `<svg viewBox="-100 -100 200 200" width="200" height="200" focusable="false"><circle class="wheel-back" r="100"/>${slices}` +
      `${edges ? `<path class="wheel-edge" d="${edges}" ${line}/>` : ''}${win ? `<path class="wheel-win" d="${win}" ${line}/>` : ''}${rim}<circle class="wheel-ring" r="99" ${line}/><circle class="wheel-ring" r="91" ${line}/>` +
      `<circle class="wheel-hub" r="14" ${line}/><circle class="wheel-hub-dot" r="4.5"/></svg>${labels}`;
  }

  function wheelHtml(p) {
    const n = itemsOf(p).length;
    return `
      <div class="wheel${p.result >= 0 ? ' has-result' : ''}${n > 8 ? ' is-crowded' : ''}" aria-hidden="true">
        <div class="wheel-face"><div class="wheel-disc" style="transform:rotate(${p.rotation.toFixed(3)}deg)">${discHtml(p)}</div></div>
        <svg class="wheel-pointer" viewBox="-12 -12 24 36" width="24" height="36" focusable="false"><path d="M0 23L-10 -2H10Z" vector-effect="non-scaling-stroke"/></svg>
      </div>`;
  }

  function actionsHtml(p) {
    const items = itemsOf(p);
    const winner = p.spinning ? null : items[p.result];
    if (p.spinning || winner != null) return resultHtml(p, items, winner);
    const few = items.length < MIN;
    const hint = `wheel-few-${p.key}`;
    return `
      <button type="button" class="btn btn-primary wheel-spin" data-action="wheel-spin"${few ? ` aria-disabled="true" aria-describedby="${hint}"` : ''}>${Gatta.icon('wheel', 20)}<span>${t('wheelSpinBtn')}</span></button>
      ${few ? `<p class="field-hint wheel-few" id="${hint}">${t('wheelNeedTwo')}</p>` : ''}`;
  }

  /* The result's card. It comes as the wheel starts to turn, already the size it will have, with a bar where the
     winner will go: so when the wheel stops nothing under it moves (a move that late counts as layout shift). */
  function resultHtml(p, items, winner) {
    const waiting = winner == null;
    const main = waiting
      ? `<button type="button" class="btn btn-primary wheel-spin" data-action="wheel-spin" aria-disabled="true">${Gatta.icon('wheel', 20)}<span>${t('wheelSpinningBtn')}</span></button>`
      : `<button type="button" class="btn btn-primary" data-action="wheel-again">${Gatta.icon('refresh', 20)}<span>${t('wheelAgainBtn')}</span></button>`;
    const tone = waiting ? '' : ` t${toneOf(p.result, items.length)}`; // the card's rule wears the winning slice's colour
    const drop = items.length > MIN ? `<button type="button" class="btn btn-ghost" data-action="wheel-drop"${waiting ? ' disabled' : ''}>${t('wheelDropBtn')}</button>` : '';
    return `
        <div class="wheel-result${tone}${waiting ? ' is-waiting' : p.revealed ? ' is-revealed' : ''}">
          <p class="wheel-result-kicker">${t(waiting ? 'wheelWaitKicker' : 'wheelPickedKicker')}</p>
          <p class="wheel-result-label">${waiting ? '<span class="wheel-result-wait" aria-hidden="true"></span>' : bdi(winner)}</p>
          <div class="wheel-result-actions">${main}${drop}</div>
        </div>`;
  }

  function editorHtml(p) {
    const items = itemsOf(p);
    const n = items.length;
    const full = n >= MAX;
    const id = p.key;
    const H = p.heading;
    const chips = items.map((label, i) => `
      <li class="wheel-chip">
        <span class="wheel-chip-dot t${n < 2 ? 0 : toneOf(i, n)}" aria-hidden="true"></span>
        <span class="wheel-chip-label">${bdi(label)}</span>
        <button type="button" class="wheel-chip-x" data-action="wheel-remove" data-index="${i}" aria-label="${escapeHtml(t('wheelRemoveLabel', { label: isolate(label) }))}">${ICON_X}</button>
      </li>`).join('');
    const foot = [
      p.sample ? `<p class="field-hint wheel-sample-note">${t('wheelSampleNote')}</p>` : '',
      p.names ? `<button type="button" class="btn btn-ghost btn-sm" data-action="wheel-names">${Gatta.icon('users', 16)}<span>${t('wheelNamesBtn')}</span></button>` : '',
      n ? `<button type="button" class="hub-link wheel-clear" data-action="wheel-clear">${t('wheelClearBtn')}</button>` : '',
    ].join('');
    return `
      <div class="wheel-editor-head">
        <${H} class="wheel-editor-title" id="wheel-title-${id}">${t('wheelListTitle')}</${H}>
        <span class="wheel-count">${escapeHtml(t('wheelCount', { n, max: MAX }))}</span>
      </div>
      <form class="wheel-add" data-wheel-add novalidate>
        <input type="text" class="gt-input wheel-input${p.error ? ' invalid' : ''}" id="wheel-input-${id}" data-wheel-input
          aria-labelledby="wheel-title-${id}" aria-describedby="wheel-error-${id}"${p.error ? ' aria-invalid="true"' : ''}
          maxlength="${MAX_LEN}" autocomplete="off" enterkeyhint="enter" placeholder="${escapeHtml(t(full ? 'wheelFullPh' : 'wheelInputPh'))}"${full ? ' disabled' : ''}>
        <button type="submit" class="btn btn-ghost"${full ? ' disabled' : ''}>${ICONS.plus}<span>${t('wheelAddBtn')}</span></button>
      </form>
      <p class="wheel-error" id="wheel-error-${id}" role="alert">${p.error ? escapeHtml(t(p.error)) : ''}</p>
      ${n ? `<ul class="wheel-chips" aria-labelledby="wheel-title-${id}">${chips}</ul>` : `<p class="field-hint">${t('wheelEmptyHint')}</p>`}
      ${foot ? `<div class="wheel-editor-foot">${foot}</div>` : ''}`;
  }

  /**
   * The wheel for one place. `key`: 'tools', or 'g' + the group's id. `names`: for a group, a function
   * giving its members' names («أضف أسماء القروب»). `heading`: the level of the list's title.
   */
  function render({ key, names = null, heading = 'h2' }) {
    const p = place(key);
    p.names = typeof names === 'function' ? names : null;
    p.heading = heading === 'h3' ? 'h3' : 'h2';
    return `
      <div class="wheel-tool${p.spinning ? ' is-spinning' : ''}" data-wheel="${escapeHtml(p.key)}">
        <p class="gt-sr" aria-live="polite" data-wheel-live></p>
        <div class="wheel-stage">${wheelHtml(p)}<div class="wheel-actions" data-wheel-actions>${actionsHtml(p)}</div></div>
        <div class="panel-card wheel-editor"${p.spinning ? ' inert' : ''}>${editorHtml(p)}</div>
      </div>`;
  }

  /* Redraws part of a wheel that is on screen (the host may have drawn it again since: look it up by key) */
  const boxOf = (key) => document.querySelector(`.wheel-tool[data-wheel="${key}"]`);
  function redraw(p, parts = 'all') {
    const box = boxOf(p.key);
    if (!box) return null;
    box.classList.toggle('is-spinning', p.spinning);
    box.querySelector('.wheel-editor').inert = p.spinning; // nothing changes the list while it turns
    if (parts === 'all') {
      box.querySelector('.wheel-stage').innerHTML = `${wheelHtml(p)}<div class="wheel-actions" data-wheel-actions>${actionsHtml(p)}</div>`;
      box.querySelector('.wheel-editor').innerHTML = editorHtml(p);
    } else {
      box.querySelector('[data-wheel-actions]').innerHTML = actionsHtml(p);
    }
    return box;
  }
  function announce(box, text) {
    const live = box && box.querySelector('[data-wheel-live]');
    if (!live) return;
    live.textContent = '';
    setTimeout(() => { live.textContent = text; }, 60); // a fresh change, so the same words are read again
  }
  function focusIn(box, selector) {
    const el = box && box.querySelector(selector);
    if (el) el.focus({ preventScroll: true });
  }

  /* ---------- What the buttons do ---------- */

  function add(box, p, text) {
    if (p.spinning) return;
    const base = p.sample ? [] : p.items; // the examples go as soon as something real is typed
    const result = addLabels(base, text);
    if (result.added) setItems(p, result.items);
    p.error = result.error;
    redraw(p);
    if (result.added === 1) announce(box, t('wheelAddedLive', { label: isolate(result.items[result.items.length - 1]) }));
    else if (result.added > 1) announce(box, t('wheelCount', { n: result.items.length, max: MAX }));
    focusIn(box, itemsOf(p).length >= MAX ? '[data-action="wheel-spin"]' : '[data-wheel-input]');
  }

  function remove(box, p, index) {
    if (p.spinning) return;
    const items = itemsOf(p).slice();
    if (!(index >= 0 && index < items.length)) return;
    const [gone] = items.splice(index, 1);
    p.error = '';
    setItems(p, items);
    redraw(p);
    announce(box, t('wheelRemovedLive', { label: isolate(gone) }));
    const xs = box.querySelectorAll('[data-action="wheel-remove"]');
    if (xs.length) xs[Math.min(index, xs.length - 1)].focus({ preventScroll: true });
    else focusIn(box, '[data-wheel-input]');
  }

  function clear(box, p) {
    if (p.spinning) return;
    if (!p.sample && p.items.length > MIN && !root.confirm(t('confirmWheelClear'))) return;
    p.error = '';
    setItems(p, []);
    redraw(p);
    focusIn(box, '[data-wheel-input]');
  }

  function addNames(box, p) {
    if (p.spinning || !p.names) return;
    const result = addLabels(p.sample ? [] : p.items, p.names().join('\n'));
    if (result.added) setItems(p, result.items);
    p.error = result.error === 'errWheelDuplicate' ? 'errWheelNamesThere' : result.error === 'errWheelFull' ? 'errWheelFull' : '';
    redraw(p);
    if (result.added) announce(box, t('wheelNamesLive'));
    focusIn(box, '[data-action="wheel-spin"]');
  }

  function drop(box, p) {
    if (p.spinning || p.result < 0) return;
    const items = itemsOf(p).slice();
    const [gone] = items.splice(p.result, 1);
    setItems(p, items);
    redraw(p);
    announce(box, t('wheelRemovedLive', { label: isolate(gone) }));
    spin(boxOf(p.key), p);
  }

  /** The winner is drawn now; the spin only shows it. */
  function spin(box, p) {
    if (!box || p.spinning) return;
    const items = itemsOf(p);
    const n = items.length;
    if (n < MIN) {
      focusIn(box, '[data-wheel-input]');
      return;
    }
    const index = fairIndex(n, random32);
    const from = p.rotation;
    const to = landing(from, index, n, (unit() - 0.5) * 0.7);
    const disc = box.querySelector('.wheel-disc');
    const hadFocus = box.contains(document.activeElement);
    p.rotation = to;
    p.result = -1;
    p.error = '';

    const show = (revealed) => {
      p.spinning = false;
      p.rotation = mod(to, 360); // the same place, in smaller numbers
      p.result = index;
      p.revealed = revealed; // the card is already there: only the winner comes in
      const now = redraw(p);
      p.revealed = false;
      if (!now) return;
      const focusWasHere = now.contains(document.activeElement) || document.activeElement === document.body;
      announce(now, t('wheelPickedLive', { label: isolate(items[index]) }));
      if (focusWasHere || hadFocus) focusIn(now, '[data-action="wheel-again"]');
    };

    if (calm() || !disc || typeof disc.animate !== 'function') {
      show(false);
      return;
    }
    p.spinning = true;
    redraw(p, 'actions'); // the result's card, waiting, with the spin button busy in it
    if (hadFocus) focusIn(box, '[data-action="wheel-spin"]');
    box.querySelector('.wheel').classList.remove('has-result');
    disc.style.transform = `rotate(${to.toFixed(3)}deg)`;
    disc.animate([{ transform: `rotate(${from.toFixed(3)}deg)` }, { transform: `rotate(${to.toFixed(3)}deg)` }], { duration: SPIN_MS, easing: SPIN_EASE });
    setTimeout(() => {
      disc.querySelectorAll('.wheel-label').forEach((el, i) => el.classList.toggle('is-flipped', isFlipped(i, n, to)));
    }, TURN_LABELS_AT);
    setTimeout(() => show(true), SPIN_MS + 60);
  }

  /* ---------- Events ---------- */

  const placeOf = (el) => {
    const box = el.closest && el.closest('.wheel-tool');
    const p = box && places.get(box.dataset.wheel);
    return p ? { box, p } : null;
  };

  document.addEventListener('click', (e) => {
    const at = placeOf(e.target);
    if (!at) return;
    const { box, p } = at;
    const el = e.target.closest('[data-action], .wheel');
    if (!el) return;
    if (el.classList.contains('wheel')) {
      spin(box, p); // a tap on the wheel spins it too (the button is the way for keyboards and screen readers)
      return;
    }
    switch (el.dataset.action) {
      case 'wheel-spin':
      case 'wheel-again': spin(box, p); break;
      case 'wheel-drop': drop(box, p); break;
      case 'wheel-remove': remove(box, p, Number(el.dataset.index)); break;
      case 'wheel-clear': clear(box, p); break;
      case 'wheel-names': addNames(box, p); break;
      default: break;
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest && e.target.closest('[data-wheel-add]');
    const at = form && placeOf(form);
    if (!at) return;
    e.preventDefault();
    const input = form.querySelector('[data-wheel-input]');
    add(at.box, at.p, input ? input.value : '');
  });

  // A pasted list (one a line) goes in whole
  document.addEventListener('paste', (e) => {
    const input = e.target.closest && e.target.closest('[data-wheel-input]');
    const at = input && placeOf(input);
    const text = e.clipboardData && e.clipboardData.getData('text');
    if (!at || !text || !/[\r\n]/.test(text.trim())) return;
    e.preventDefault();
    add(at.box, at.p, text);
  });

  // Typing again clears the last problem
  document.addEventListener('input', (e) => {
    const input = e.target.closest && e.target.closest('[data-wheel-input]');
    const at = input && placeOf(input);
    if (!at || !at.p.error) return;
    at.p.error = '';
    input.classList.remove('invalid');
    input.removeAttribute('aria-invalid');
    const error = at.box.querySelector('.wheel-error');
    if (error) error.textContent = '';
  });

  // Wheel ⇄ vote tabs: the arrow keys, Home and End move between the two (the host draws the view and focuses the tab)
  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest && e.target.closest('[data-action="poll-mode"]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const tabs = [...tab.parentElement.querySelectorAll('[data-action="poll-mode"]')];
    const target = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[tabs.length - 1] : tabs.find((x) => x !== tab);
    if (target && target !== tab) target.click();
  });

  // On log out the groups' lists (members' names) go, and the next visit starts on the wheel again
  document.addEventListener('gatta:logout', () => {
    const lists = savedLists();
    Object.keys(lists).filter((k) => k !== 'tools').forEach((k) => { delete lists[k]; });
    storage.set(STORE_KEY, JSON.stringify(lists));
    [...places.keys()].filter((k) => k !== 'tools').forEach((k) => places.delete(k));
    mode = 'wheel';
  });

  /* ---------- Wheel ⇄ vote ---------- */

  /** The two ways to decide, as tabs. `id` makes the ids unique; `openPolls` puts a count on «التصويت». */
  function modeTabs(id, openPolls = 0) {
    const tabs = [['wheel', 'wheel', 'wheelModeWheel'], ['vote', 'vote', 'wheelModeVote']].map(([m, icon, key]) => {
      const on = mode === m;
      const count = m === 'vote' && openPolls > 0
        ? `<span class="tab-count" aria-hidden="true">${openPolls}</span><span class="gt-sr">${escapeHtml(root.GroupTools ? root.GroupTools.plural('statPollsOpen', openPolls) : String(openPolls))}</span>`
        : '';
      return `<button type="button" class="auth-tab${on ? ' active' : ''}" role="tab" id="pm-${id}-${m}" aria-selected="${on}" aria-controls="pm-${id}-panel" tabindex="${on ? 0 : -1}" data-action="poll-mode" data-mode="${m}">${Gatta.icon(icon, 16)}<span>${t(key)}</span>${count}</button>`;
    }).join('');
    return `<div class="auth-tabs hub-tabs wheel-modes" role="tablist" aria-label="${escapeHtml(t('wheelModesLabel'))}">${tabs}</div>`;
  }
  const panel = (id, html) => `<div id="pm-${id}-panel" role="tabpanel" aria-labelledby="pm-${id}-${mode}">${html}</div>`;

  root.GattaWheel = Object.freeze({
    render,
    modeTabs,
    panel,
    get mode() { return mode; },
    set mode(value) { mode = value === 'vote' ? 'vote' : 'wheel'; },
    core,
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
