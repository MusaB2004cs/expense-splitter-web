/* Round 3 prototypes: «فكّنا من الحيرة», the raffle wheel, with a new look. The maths below is the site's own
   (wheel.js, tested in tests/wheel.test.js), copied as it is: the winner is drawn with crypto.getRandomValues,
   without modulo bias, BEFORE anything moves, and the spin only shows it. What is new is the drawing: twelve
   colours from the brand, a rim, a hub and a pointer that each direction draws its own way, a spin of 3.6 s that
   eases out and settles back by a degree or two, the pointer flicking at each slice, and the winner lit up.
   Not part of the site. */
(function () {
  'use strict';

  /* ---------- The site's maths, unchanged ---------- */
  const MIN = 2;
  const MAX = 12;
  const MAX_LEN = 60;
  const mod = (a, b) => ((a % b) + b) % b;
  function cleanLabel(value) {
    const text = String(value ?? '').replace(/\s+/g, ' ').trim();
    return Array.from(text).slice(0, MAX_LEN).join('').trim();
  }
  function sameKey(value) {
    return cleanLabel(value).normalize('NFC')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .toLocaleLowerCase();
  }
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
    if (full) error = 'errFull';
    else if (!added) error = duplicate ? 'errDuplicate' : 'errEmpty';
    return { items: out, added, error };
  }
  const cleanList = (list) => addLabels([], (Array.isArray(list) ? list : []).filter((x) => typeof x === 'string').join('\n')).items;
  function fairIndex(n, random32) {
    const limit = Math.floor(0x100000000 / n) * n;
    let x;
    do { x = random32(); } while (x >= limit);
    return x % n;
  }
  function landing(from, index, n, offset = 0, turns = 5) {
    const target = mod(-(index + 0.5 + offset) * (360 / n), 360);
    return from - mod(from, 360) + turns * 360 + target;
  }
  const pickedAt = (rotation, n) => Math.floor(mod(-rotation, 360) / (360 / n)) % n;
  function isFlipped(i, n, rotation) {
    const a = mod((i + 0.5) * (360 / n) + rotation, 360);
    return a > 180 && a < 360;
  }

  /* ---------- Words (the site's own) ---------- */
  const T = {
    listTitle: 'اقتراحاتكم', count: '{n} من {max}', inputPh: 'مثلاً: كبسة', fullPh: 'العجلة مليانة', add: 'أضف',
    samples: 'مندي، شاورما، برجر، بيتزا', sampleNote: 'هذي أمثلة، تروح أول ما تضيف اقتراحك.', emptyHint: 'اكتب أول اقتراح واضغط «أضف».',
    remove: 'شيل {label}', clear: 'امسح الكل', confirmClear: 'نمسح كل الاقتراحات؟', spin: 'لفّ العجلة', spinning: 'العجلة تلفّ…',
    needTwo: 'اكتب اقتراحين على الأقل عشان تلفّ.', waitKicker: 'وين بتوقف؟', pickedKicker: 'العجلة اختارت', again: 'لفّها مرة ثانية',
    drop: 'استبعد هذا ولفّ', pickedLive: 'العجلة اختارت: {label}', addedLive: 'أضفنا {label}', removedLive: 'شلنا {label}',
    errEmpty: 'اكتب الاقتراح أول.', errDuplicate: 'هذا الاقتراح موجود.', errFull: 'العجلة تشيل 12 اقتراح بس.',
  };
  const t = (key, vars = {}) => T[key].replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isolate = (s) => '\u2068' + s + '\u2069';
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const random32 = () => crypto.getRandomValues(new Uint32Array(1))[0];
  const unit = () => random32() / 0x100000000;

  /* ---------- Easing, worked out here too, so the pointer knows where the disc is ---------- */
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (s) => ((ax * s + bx) * s + cx) * s;
    const sy = (s) => ((ay * s + by) * s + cy) * s;
    const dx = (s) => (3 * ax * s + 2 * bx) * s + cx;
    return (x) => {
      let s = x;
      for (let i = 0; i < 8; i++) { const e = sx(s) - x; const d = dx(s); if (Math.abs(e) < 1e-6 || !d) break; s -= e / d; }
      return sy(Math.min(1, Math.max(0, s)));
    };
  }
  const SPIN_MS = 3600;
  const SETTLE_AT = 0.88; // the last 12% of the time: back by a degree or two, to rest
  const EASE_MAIN = [0.15, 0.6, 0.22, 1];
  const EASE_SETTLE = [0.45, 0, 0.35, 1];
  const mainCurve = bezier(...EASE_MAIN);
  const settleCurve = bezier(...EASE_SETTLE);

  /* ---------- One wheel on the page ---------- */
  /**
   * opts: key (storage), deco(n) → static SVG over the disc (rim, hub, gloss), pointer → SVG markup,
   * sep (separator width, in the disc's units out of 200), pegs (bool), flap (pointer flicks), glow (outline colour),
   * buttons: { primary, ghost } class names.
   */
  function create(host, opts = {}) {
    const key = 'r3-wheel-' + (opts.key || 'x');
    const btn = Object.assign({ primary: 'btn btn-primary', ghost: 'btn btn-ghost' }, opts.buttons || {});
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch (e) { saved = null; }
    const p = { items: Array.isArray(saved) ? cleanList(saved) : [], sample: !Array.isArray(saved), rotation: 0, result: -1, spinning: false, error: '', revealed: false };
    const samples = () => T.samples.split(/[،,]\s*/);
    const itemsOf = () => (p.sample ? samples() : p.items);
    const persist = () => { try { localStorage.setItem(key, JSON.stringify(p.items)); } catch (e) { /* storage off */ } };
    const setItems = (items) => { p.items = items; p.sample = false; p.result = -1; persist(); };

    function discHtml() {
      const items = itemsOf();
      const n = items.length;
      const step = 360 / Math.max(n, 1);
      const R = 100;
      const xy = (deg, r) => { const a = (deg * Math.PI) / 180; return [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)]; };
      let slices = '', seps = '', scrims = '', glows = '', pegs = '';
      if (n < 2) {
        slices = `<circle class="w-slice" r="${R}" style="--f:var(--w${n ? 0 : 11})"/>`;
      } else {
        for (let i = 0; i < n; i++) {
          const [x0, y0] = xy(i * step, R + 2);
          const [x1, y1] = xy((i + 1) * step, R + 2);
          const d = `M0 0L${x0} ${y0}A${R + 2} ${R + 2} 0 0 1 ${x1} ${y1}Z`;
          const picked = i === p.result ? ' is-picked' : '';
          slices += `<path class="w-slice${picked}" d="${d}" style="--f:var(--w${i})"/>`;
          scrims += `<path class="w-scrim${picked}" d="${d}"/>`;
          const [gx0, gy0] = xy(i * step, opts.glowR || 97);
          const [gx1, gy1] = xy((i + 1) * step, opts.glowR || 97);
          glows += `<path class="w-glow${picked}" d="M0 0L${gx0} ${gy0}A${opts.glowR || 97} ${opts.glowR || 97} 0 0 1 ${gx1} ${gy1}Z"/>`;
          const [sx, sy] = xy(i * step, R + 2);
          seps += `<path class="w-sep" d="M0 0L${sx} ${sy}"/>`;
          if (opts.pegs) { const [px, py] = xy(i * step, opts.pegR || 92); pegs += `<circle class="w-peg" cx="${px}" cy="${py}" r="${opts.pegSize || 2.2}"/>`; }
        }
      }
      const labels = items.map((label, i) => {
        const cls = `wheel-label${isFlipped(i, n, p.rotation) ? ' is-flipped' : ''}${i === p.result ? ' is-picked' : ''}`;
        return `<span class="${cls}" style="--a:${((i + 0.5) * step).toFixed(3)}deg;--t:var(--w${n < 2 ? (n ? 0 : 11) : i}t)"><span dir="auto">${esc(label)}</span></span>`;
      }).join('');
      return `<svg viewBox="-100 -100 200 200" focusable="false" aria-hidden="true"><g class="w-slices">${slices}</g><g class="w-seps">${seps}</g><g class="w-scrims">${scrims}</g><g class="w-glows">${glows}</g><g class="w-pegs">${pegs}</g></svg>${labels}`;
    }

    function wheelHtml() {
      const n = itemsOf().length;
      return `<div class="wheel${p.result >= 0 ? ' has-result' : ''}${n > 8 ? ' is-crowded' : ''}" aria-hidden="true">
          <div class="wheel-face"><div class="wheel-disc" style="transform:rotate(${p.rotation.toFixed(3)}deg)">${discHtml()}</div></div>
          ${opts.deco ? `<svg class="wheel-deco" viewBox="-100 -100 200 200" focusable="false" aria-hidden="true">${opts.deco(n)}</svg>` : ''}
          ${opts.pointer || ''}
        </div>`;
    }

    function actionsHtml() {
      const items = itemsOf();
      const winner = p.spinning ? null : items[p.result];
      if (p.spinning || winner != null) return resultHtml(items, winner);
      const few = items.length < MIN;
      return `<button type="button" class="${btn.primary} wt-spin" data-w="spin"${few ? ' aria-disabled="true" aria-describedby="wt-few"' : ''}>${opts.spinIcon || ''}<span>${t('spin')}</span></button>
        ${few ? `<p class="wt-note" id="wt-few">${t('needTwo')}</p>` : ''}`;
    }

    function resultHtml(items, winner) {
      const waiting = winner == null;
      const main = waiting
        ? `<button type="button" class="${btn.primary} wt-spin" data-w="spin" aria-disabled="true">${opts.spinIcon || ''}<span>${t('spinning')}</span></button>`
        : `<button type="button" class="${btn.primary} wt-again" data-w="again">${opts.againIcon || ''}<span>${t('again')}</span></button>`;
      const drop = items.length > MIN ? `<button type="button" class="${btn.ghost} wt-drop" data-w="drop"${waiting ? ' disabled' : ''}>${t('drop')}</button>` : '';
      return `<div class="wt-result${waiting ? ' is-waiting' : p.revealed ? ' is-revealed' : ''}">
          <p class="wt-kicker">${t(waiting ? 'waitKicker' : 'pickedKicker')}</p>
          <p class="wt-winner">${waiting ? '<span class="wt-wait" aria-hidden="true"></span>' : `<bdi>${esc(winner)}</bdi>`}</p>
          <div class="wt-buttons">${main}${drop}</div>
        </div>`;
    }

    function editorHtml() {
      const items = itemsOf();
      const n = items.length;
      const full = n >= MAX;
      const chips = items.map((label, i) => `<li class="wt-chip"><span class="wt-dot" style="--f:var(--w${n < 2 ? 0 : i})" aria-hidden="true"></span><bdi class="wt-chip-label">${esc(label)}</bdi><button type="button" class="wt-chip-x" data-w="remove" data-i="${i}" aria-label="${esc(t('remove', { label: isolate(label) }))}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></li>`).join('');
      return `<div class="wt-head"><h2 class="wt-title" id="wt-title-${opts.key}">${t('listTitle')}</h2><span class="wt-count num">${t('count', { n, max: MAX })}</span></div>
        <form class="wt-form" data-w-form novalidate>
          <input type="text" class="wt-input${p.error ? ' is-invalid' : ''}" id="wt-input-${opts.key}" data-w-input aria-labelledby="wt-title-${opts.key}" aria-describedby="wt-error-${opts.key}"${p.error ? ' aria-invalid="true"' : ''} maxlength="${MAX_LEN}" autocomplete="off" enterkeyhint="enter" placeholder="${esc(t(full ? 'fullPh' : 'inputPh'))}"${full ? ' disabled' : ''}>
          <button type="submit" class="${btn.ghost} wt-add"${full ? ' disabled' : ''}>${t('add')}</button>
        </form>
        <p class="wt-error" id="wt-error-${opts.key}" role="alert">${p.error ? esc(t(p.error)) : ''}</p>
        ${n ? `<ul class="wt-chips" aria-labelledby="wt-title-${opts.key}">${chips}</ul>` : `<p class="wt-note">${t('emptyHint')}</p>`}
        <div class="wt-foot">${p.sample ? `<p class="wt-note">${t('sampleNote')}</p>` : '<span></span>'}${n ? `<button type="button" class="wt-clear" data-w="clear">${t('clear')}</button>` : ''}</div>`;
    }

    host.classList.add('wt');
    host.innerHTML = `<p class="sr" aria-live="polite" data-w-live></p>
      <div class="wt-stage">${wheelHtml()}<div class="wt-actions" data-w-actions>${actionsHtml()}</div></div>
      <div class="wt-editor">${editorHtml()}</div>`;

    const $ = (sel) => host.querySelector(sel);
    function redraw(parts = 'all') {
      host.classList.toggle('is-spinning', p.spinning);
      $('.wt-editor').inert = p.spinning;
      if (parts === 'all') {
        $('.wt-stage').innerHTML = `${wheelHtml()}<div class="wt-actions" data-w-actions>${actionsHtml()}</div>`;
        $('.wt-editor').innerHTML = editorHtml();
      } else {
        $('[data-w-actions]').innerHTML = actionsHtml();
      }
    }
    function announce(text) {
      const live = $('[data-w-live]');
      live.textContent = '';
      setTimeout(() => { live.textContent = text; }, 60);
    }
    const focusIn = (sel) => { const el = $(sel); if (el) el.focus({ preventScroll: true }); };

    function add(text) {
      if (p.spinning) return;
      const result = addLabels(p.sample ? [] : p.items, text);
      if (result.added) setItems(result.items);
      p.error = result.error;
      redraw();
      if (result.added === 1) announce(t('addedLive', { label: isolate(result.items[result.items.length - 1]) }));
      else if (result.added > 1) announce(t('count', { n: result.items.length, max: MAX }));
      focusIn(itemsOf().length >= MAX ? '[data-w="spin"]' : '[data-w-input]');
    }
    function remove(i) {
      if (p.spinning) return;
      const items = itemsOf().slice();
      if (!(i >= 0 && i < items.length)) return;
      const [gone] = items.splice(i, 1);
      p.error = '';
      setItems(items);
      redraw();
      announce(t('removedLive', { label: isolate(gone) }));
      const xs = host.querySelectorAll('[data-w="remove"]');
      if (xs.length) xs[Math.min(i, xs.length - 1)].focus({ preventScroll: true });
      else focusIn('[data-w-input]');
    }
    function clear() {
      if (p.spinning) return;
      if (!p.sample && p.items.length > MIN && !confirm(t('confirmClear'))) return;
      p.error = '';
      setItems([]);
      redraw();
      focusIn('[data-w-input]');
    }
    function drop() {
      if (p.spinning || p.result < 0) return;
      const items = itemsOf().slice();
      const [gone] = items.splice(p.result, 1);
      setItems(items);
      redraw();
      announce(t('removedLive', { label: isolate(gone) }));
      spin();
    }

    /* The pointer flicks each time a slice edge passes under it: where the disc is comes from the same curves */
    function flapper(from, to, over, n) {
      const pointer = $('.wheel-pointer');
      if (!opts.flap || !pointer || typeof pointer.animate !== 'function') return () => {};
      const step = 360 / n;
      const angleAt = (k) => (k <= SETTLE_AT ? from + (to + over - from) * mainCurve(k / SETTLE_AT) : to + over - over * settleCurve((k - SETTLE_AT) / (1 - SETTLE_AT)));
      const t0 = performance.now();
      let last = Math.floor(from / step), lastAngle = from, lastT = t0, raf = 0, kick = null;
      const frame = (now) => {
        const k = Math.min(1, (now - t0) / SPIN_MS);
        const a = angleAt(k);
        const edge = Math.floor(a / step);
        const speed = Math.abs(a - lastAngle) / Math.max(1, now - lastT); // degrees a millisecond
        if (edge !== last) {
          last = edge;
          const deflect = Math.min(opts.flapMax || 16, 6 + speed * 6);
          const ms = Math.max(70, Math.min(260, (step / Math.max(speed, 0.01)) * 0.85));
          if (kick) kick.cancel();
          kick = pointer.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${(a > lastAngle ? -1 : 1) * deflect}deg)`, offset: 0.3 }, { transform: 'rotate(0deg)' }], { duration: ms, easing: 'ease-out' });
        }
        lastAngle = a; lastT = now;
        if (k < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      return () => cancelAnimationFrame(raf);
    }

    /** The winner is drawn now; the spin only shows it. */
    function spin() {
      if (p.spinning) return;
      const items = itemsOf();
      const n = items.length;
      if (n < MIN) { focusIn('[data-w-input]'); return; }
      const index = fairIndex(n, random32);
      const from = p.rotation;
      const to = landing(from, index, n, (unit() - 0.5) * 0.7);
      const step = 360 / n;
      const room = mod(-to, 360) - index * step; // how far the stop is from the slice's edge it moves towards
      const over = Math.min(opts.settle ?? 2.2, room * 0.6);
      const disc = $('.wheel-disc');
      const hadFocus = host.contains(document.activeElement);
      p.rotation = to;
      p.result = -1;
      p.error = '';
      const show = (revealed) => {
        p.spinning = false;
        p.rotation = mod(to, 360);
        p.result = index;
        p.revealed = revealed;
        redraw();
        p.revealed = false;
        announce(t('pickedLive', { label: isolate(items[index]) }));
        if (hadFocus || document.activeElement === document.body) focusIn('[data-w="again"]');
        if (opts.onPick) opts.onPick(items[index], index);
      };
      if (calm() || !disc || typeof disc.animate !== 'function') { show(false); return; }
      p.spinning = true;
      redraw('actions');
      if (hadFocus) focusIn('[data-w="spin"]');
      $('.wheel').classList.remove('has-result');
      disc.style.transform = `rotate(${to.toFixed(3)}deg)`;
      disc.animate([
        { transform: `rotate(${from.toFixed(3)}deg)`, easing: `cubic-bezier(${EASE_MAIN.join(',')})` },
        { transform: `rotate(${(to + over).toFixed(3)}deg)`, offset: SETTLE_AT, easing: `cubic-bezier(${EASE_SETTLE.join(',')})` },
        { transform: `rotate(${to.toFixed(3)}deg)` },
      ], { duration: SPIN_MS });
      const stopFlap = flapper(from, to, over, n);
      setTimeout(() => { disc.querySelectorAll('.wheel-label').forEach((el, i) => el.classList.toggle('is-flipped', isFlipped(i, n, to))); }, 160);
      if (opts.onSpin) opts.onSpin();
      setTimeout(() => { stopFlap(); show(true); }, SPIN_MS + 60);
    }

    host.addEventListener('click', (e) => {
      if (e.target.closest('.wheel')) { spin(); return; }
      const el = e.target.closest('[data-w]');
      if (!el) return;
      switch (el.dataset.w) {
        case 'spin': case 'again': spin(); break;
        case 'drop': drop(); break;
        case 'remove': remove(Number(el.dataset.i)); break;
        case 'clear': clear(); break;
        default: break;
      }
    });
    host.addEventListener('submit', (e) => {
      if (!e.target.closest('[data-w-form]')) return;
      e.preventDefault();
      const input = $('[data-w-input]');
      add(input ? input.value : '');
    });
    host.addEventListener('paste', (e) => {
      if (!e.target.closest('[data-w-input]')) return;
      const text = e.clipboardData && e.clipboardData.getData('text');
      if (!text || !/[\r\n]/.test(text.trim())) return;
      e.preventDefault();
      add(text);
    });
    host.addEventListener('input', (e) => {
      const input = e.target.closest('[data-w-input]');
      if (!input || !p.error) return;
      p.error = '';
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      $('.wt-error').textContent = '';
    });
    return { spin, add, get state() { return p; }, redraw };
  }

  window.Wheel = Object.freeze({ create, core: Object.freeze({ MIN, MAX, MAX_LEN, cleanLabel, sameKey, addLabels, cleanList, fairIndex, landing, pickedAt, isFlipped }) });
})();
