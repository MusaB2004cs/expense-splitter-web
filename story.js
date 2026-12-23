/*
 * قطّة / Gatta — the story: one dinner, three acts, the same table
 *
 * نجمع (everyone's money goes in the box), نحسب (everyone's fair share comes out of it), نسوّي (the fewest transfers,
 * and the stamp). The words are in index.html and say everything; what is drawn here is decoration beside them.
 *
 * Each scene follows the visitor's own scrolling (Gatta.motion.scene): nothing is pinned, the scroll is never moved, and
 * nothing is measured, laid out or painted while it moves. With reduced motion a scene is simply its finished picture.
 * Phones that can't keep up get the lighter one (lite): one coin for each payer, and arcs that simply appear. Every number comes from the calculator's own functions
 * (quick-calc-core.js), and the stamp only lands if they say that everybody is even. tests/story.test.js runs the same
 * dinner through them and checks the numbers in the text.
 */
(function () {
  'use strict';

  /* What each of the four paid, in riyals: Reem, Nawaf, Sara, Fahad (who forgot his wallet) */
  const DINNER = [240, 80, 60, 0];

  if (typeof document === 'undefined') { module.exports = { DINNER }; return; }
  const story = document.getElementById('story');
  const { motion, table } = window.Gatta || {};
  const maths = window.GattaQuickCalc;
  if (!story || !motion || !table || !maths || typeof IntersectionObserver !== 'function') return; // the text is enough

  const { scene, reel, dial, lineAt, arc, ride, wipe, press, ease, reduced, fade, inView, lite, watch } = motion;


  /* ---- The dinner, worked out ---- */
  const bill = maths.settleUp(DINNER.map((paid) => ({ paidHalalas: paid * 100 })));
  const balances = [bill.people.map((p) => p.balanceHalalas)]; // before any transfer, then after each one
  bill.transfers.forEach(({ from, to, amountHalalas }) => {
    const next = balances[balances.length - 1].slice();
    next[from] += amountHalalas;
    next[to] -= amountHalalas;
    balances.push(next);
  });
  const allEven = balances[balances.length - 1].every((b) => b === 0);

  const PLACES = [25, -40, 220, 155].map(table.place); // the hero's seats
  const riyals = (halalas) => table.short(halalas / 100);
  const tone = (halalas) => (halalas > 0 ? 'pos' : halalas < 0 ? 'owe' : 'zero');
  const signed = (halalas) => ({ text: (halalas > 0 ? '+' : halalas < 0 ? '−' : '') + riyals(halalas), cls: 'is-' + tone(halalas) });

  /* ---- The stage: everything that stands on the table ---- */
  const art = (id, cls = 'box-art') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;
  const ring = (halalas) => `<i class="seat-ring is-${tone(halalas)}"></i>`;

  const coinShape = document.createElement('span');
  coinShape.className = 'coin';
  coinShape.innerHTML = art('g-coin', '');

  /** amounts[i]: the lines under person i's name. rings[i]: the colours their seat goes through. coins[i]: in front of them.
      fills: the box starts empty. Everything is measured here, once, before anything else is added. */
  function stage(root, { amounts, rings = [], coins = [], fills = false, sum = '', stamp = '' }) {
    root.innerHTML = `<div class="table-top"></div>${art('g-runner', 'runner')}` +
      coins.map((n, i) => (n ? table.stack(n, PLACES[i]) : '')).join('') +
      `<div class="pot">${fills ? art('g-box-empty') : ''}${art('g-box', 'box-art pot-full')}</div>` +
      PLACES.map((place, i) => table.seat({ name: t('heroName' + (i + 1)), initial: t('heroInitial' + (i + 1)), amount: '' }, place, 'span')).join('') +
      sum + stamp;
    const seats = [...root.querySelectorAll('.seat')];
    seats.forEach((seat, i) => {
      seat.querySelector('.seat-amt').innerHTML = reel(amounts[i]);
      seat.querySelector('.seat-av').insertAdjacentHTML('beforeend', (rings[i] || []).map(ring).join(''));
    });

    // Arcs and coins are drawn in pixels, from where things really are, so they mirror in English by themselves
    const frame = root.getBoundingClientRect();
    const at = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - frame.left + r.width / 2, y: r.top - frame.top + r.height / 2 }; };
    const pot = root.querySelector('.pot').getBoundingClientRect();
    const size = parseFloat(getComputedStyle(root).getPropertyValue('--av')) || 44;
    const mouth = { x: pot.left - frame.left + pot.width / 2, y: pot.top - frame.top + pot.height * 0.17 }; // where coins go in
    const stacks = [...root.querySelectorAll('.stack')].map((el) => ({ el, ...at(el) }));
    return {
      root, seats, mouth, size, pot: { w: pot.width, h: pot.height },
      points: seats.map(at),
      stacks: coins.map((n) => (n ? stacks.shift() : null)),
      /** An arc, in a window that can slide over it (wipe) */
      line(path, cls = '') {
        root.insertAdjacentHTML('beforeend', table.line(path, cls));
        return { el: root.lastElementChild, side: path.side };
      },
      coin: () => root.appendChild(coinShape.cloneNode(true)),
    };
  }

  /* ---- Tracks: [element, keyframes, from, to, easing], where from and to are parts of the scene ---- */
  const draw = ({ el, side }, from, to) => {
    if (lite()) return [[el, [{ opacity: 0 }, { opacity: 1 }], from, (from + to) / 2]];
    const [frames, inside] = wipe(side);
    return [[el, frames, from, to, ease.out], [el.firstElementChild, inside, from, to, ease.out]];
  };
  const appear = (el, from, to, start = 'none') => [el, [{ opacity: 0, transform: start }, { opacity: 1, transform: 'none' }], from, to, ease.out];
  const vanish = (el, from, to) => [el, [{ opacity: 1 }, { opacity: 0 }], from, to];
  /** Rolls a reel from line k to line k + 1 (of n). The last line is where it rests in the CSS. */
  const roll = (strip, k, n, from, to) => [strip, [{ transform: lineAt(k, n) }, { transform: lineAt(k + 1, n) }], from, to, ease.inOut];
  const restAt = (strip, line, n) => { strip.style.transform = lineAt(line, n); return strip; };

  /* A coin in flight is `share` of the scene long */
  const flight = (el, path, from, to, size, land = 0.8) => [el, ride(path, { size, turn: 220, land }), from, to];

  /* Reels with more than one step need one animation per step; each only fills forwards until the next one starts */
  function steps(strip, n, moments) {
    restAt(strip, n - 1, n);
    const first = moments[0][0];
    const last = moments[moments.length - 1][1];
    const span = last - first || 1;
    const frames = [{ transform: lineAt(0, n), offset: 0, easing: ease.inOut }];
    moments.forEach(([from, to], k) => {
      if (k) frames.push({ transform: lineAt(k, n), offset: (from - first) / span, easing: ease.inOut });
      frames.push({ transform: lineAt(k + 1, n), offset: (to - first) / span, easing: 'linear' });
    });
    return [strip, frames, first, last];
  }


  const pill = (inside) => `<span class="act-sum">${inside}</span>`;
  const currency = () => `<span class="amt-cur">${t('currency')}</span>`;

  /* ==========================================================================
     Act 1, نجمع: what everyone paid goes into the box, and the total rolls up
     ========================================================================== */
  function pool(root) {
    const totals = [0];
    DINNER.forEach((paid) => { if (paid) totals.push(totals[totals.length - 1] + paid); });
    const counter = dial(totals.map(String));
    const coins = DINNER.map((paid) => Math.ceil(paid / 40));
    const s = stage(root, { amounts: DINNER.map((paid) => [String(paid)]), coins, fills: true, sum: pill(`${counter.html} ${currency()}`) });

    const tracks = [];
    const payers = DINNER.map((paid, i) => i).filter((i) => DINNER[i]);
    const windows = [[0, 0.46], [0.36, 0.72], [0.62, 1]]; // each payer's part of the scene, overlapping a little
    const small = s.size * 0.46;
    payers.forEach((i, k) => {
      const [start, end] = windows[k];
      const length = end - start;
      const from = { x: s.stacks[i].x, y: s.stacks[i].y - coins[i] * small * 0.16 };
      const path = arc(from, s.mouth, Math.max(26, s.pot.h * 0.42));
      tracks.push(...draw(s.line(path), start, start + length * 0.3));
      const pile = s.stacks[i].el;
      const discs = lite() ? [pile.firstElementChild] : [...pile.querySelectorAll('.disc')].reverse(); // the top one leaves first
      const gap = (length * 0.4) / Math.max(1, discs.length - 1);
      discs.forEach((disc, n) => {
        const off = start + length * 0.12 + n * gap;
        const land = off + length * 0.4;
        tracks.push(vanish(disc, off, off + 0.012), flight(s.coin(), path, off, land, small, 0.7));

      });
      const landed = start + length * 0.94;
      tracks.push([s.root.querySelector('.pot-full'), [{ opacity: k / payers.length }, { opacity: (k + 1) / payers.length }], start + length * 0.5, landed]);
      windows[k].landed = landed;
    });
    // The total: one column per digit, each rolling to its own stops
    const strips = [...s.root.querySelectorAll('.act-sum .reel-strip')];
    counter.columns.filter((c) => c.rolls).forEach((column, i) => {
      const n = column.lines.length;
      const frames = [];
      column.stops.forEach((stop, k) => {
        const at = k ? windows[k - 1].landed : 0;
        if (k) frames.push({ transform: lineAt(column.stops[k - 1], n), offset: Math.max(0, at - 0.12), easing: ease.out });
        frames.push({ transform: lineAt(stop, n), offset: at, easing: 'linear' });
      });
      frames.push({ ...frames[frames.length - 1], offset: 1 });
      restAt(strips[i], column.stops[column.stops.length - 1], n);
      tracks.push([strips[i], frames, 0, 1]);
    });
    return { tracks: joined(tracks) };
  }

  /** Several fades of one element (the box filling up) become one animation, so they don't cover each other. */
  function joined(tracks) {
    const box = tracks.filter(([el]) => el.classList.contains('pot-full'));
    if (box.length < 2) return tracks;
    const frames = [{ opacity: box[0][1][0].opacity, offset: 0 }];
    box.forEach(([, [a, b], from, to]) => frames.push({ opacity: a.opacity, offset: from }, { opacity: b.opacity, offset: to }));
    frames.push({ opacity: 1, offset: 1 });
    return [...tracks.filter((track) => !box.includes(track)), [box[0][0], frames, 0, 1]];
  }

  /* ==========================================================================
     Act 2, نحسب: the same share goes back to everyone, and what is left is who owes whom
     ========================================================================== */
  function count(root) {
    const share = riyals(bill.people[0].shareHalalas);
    const total = riyals(bill.totalHalalas);
    const s = stage(root, {
      amounts: bill.people.map((p) => [riyals(p.paidHalalas), signed(p.balanceHalalas)]),
      rings: bill.people.map((p) => [p.balanceHalalas]),
      sum: pill(reel([`${total} ${t('currency')}`, { text: `${total} ÷ ${DINNER.length} = ${share}`, cls: 'is-sum' }, t('storyShare', { amount: share })])),
    });
    const tracks = [steps(s.root.querySelector('.act-sum .reel-strip'), 3, [[0.04, 0.14], [0.34, 0.46]])];
    const order = [1, 2, 0, 3]; // the back of the table first
    order.forEach((i, k) => {
      const start = 0.14 + k * 0.1;
      const to = { x: s.points[i].x, y: s.points[i].y };
      const away = Math.sign(to.x - s.mouth.x);
      to.x -= away * s.size * 0.5;
      to.y -= s.size * 0.28;
      const path = arc({ x: s.mouth.x + away * s.pot.w * 0.12, y: s.mouth.y }, to, PLACES[i].back ? s.size * 0.5 : s.size * 0.95);
      tracks.push(...draw(s.line(path), start, start + 0.2), flight(s.coin(), path, start + 0.08, start + 0.36, s.size * 0.46, 0.85));
      tracks.push(steps(s.seats[i].querySelector('.reel-strip'), 2, [[start + 0.33, start + 0.48]]));
      tracks.push(appear(s.seats[i].querySelector('.seat-ring'), start + 0.34, start + 0.44));
    });
    return { tracks };
  }

  /* ==========================================================================
     Act 3, نسوّي: the fewest transfers, and when everyone is even, the stamp
     ========================================================================== */
  function settle(root) {
    const people = bill.people.map((_, i) => i);
    // A person's line only rolls when a transfer touches them
    const lines = people.map((i) => {
      const seen = [0];
      balances.forEach((b, k) => { if (k && b[i] !== balances[k - 1][i]) seen.push(k); });
      return seen;
    });
    const s = stage(root, {
      amounts: people.map((i) => lines[i].map((k) => signed(balances[k][i]))),
      rings: people.map((i) => [balances[0][i], 0]),
      stamp: `<span class="stamp stamp-lg act-stamp">${t('stampAllSettled')}</span>`,
    });
    const tracks = [];
    const rolls = people.map(() => []);
    const part = 0.84 / bill.transfers.length;
    const peak = s.mouth.y - s.size * 0.8; // transfers between front seats rise to here, clear of the box
    bill.transfers.forEach(({ from, to, amountHalalas }, k) => {
      const start = k * part;
      const a = { ...s.points[from] };
      const b = { ...s.points[to] };
      const across = Math.abs(a.x - b.x) > s.size * 2;
      const side = Math.sign(b.x - s.mouth.x);
      if (across) { a.x += side * s.size * 0.42; b.x -= side * s.size * 0.42; a.y -= s.size * 0.36; b.y -= s.size * 0.36; } else { a.x += side * s.size * 0.52; b.x += side * s.size * 0.2; b.y -= s.size * 0.5; }
      // One from a back seat passes over those, with room for both tags; next to each other, it goes round the outside
      const path = across ? arc(a, b, PLACES[from].back ? (a.y * 0.91 + b.y * 0.09 - peak + 22) / 0.42 : (a.y - peak) * 2) : arc(a, b, s.size * 0.1, side * s.size * 0.5);
      tracks.push(...draw(s.line(path, 'is-pay'), start, start + part * 0.42));
      const middle = path.at(across ? (PLACES[from].back ? 0.3 : 0.36) : 0.6); // nearer to who pays, and clear of the seats
      const tag = document.createElement('span');
      tag.className = 'arc-tag';
      tag.style.left = middle.x.toFixed(1) + 'px';
      tag.style.top = middle.y.toFixed(1) + 'px';
      tag.innerHTML = `<span>${riyals(amountHalalas)}</span>`;
      s.root.append(tag);
      tracks.push(appear(tag.firstChild, start + part * 0.16, start + part * 0.34, 'scale(0.4)'));
      tracks.push(flight(s.coin(), path, start + part * 0.28, start + part * 0.78, s.size * 0.5, 0.9));
      const landed = start + part * 0.74;
      [from, to].forEach((i) => rolls[i].push([landed, landed + part * 0.24]));

    });
    people.forEach((i) => {
      if (!rolls[i].length) return;
      tracks.push(steps(s.seats[i].querySelector('.reel-strip'), lines[i].length, rolls[i]));
      const [owed, even] = s.seats[i].querySelectorAll('.seat-ring');
      const done = rolls[i][rolls[i].length - 1];
      tracks.push(vanish(owed, done[0], done[1]), appear(even, done[0], done[1]));
    });

    /* The stamp. Pressed once the last transfer has landed (0.95), lifted again if the visitor scrolls back up (0.9).
       With reduced motion the transfers are already there, and it fades in when the table comes into view */
    const stamp = root.querySelector('.act-stamp');
    if (reduced()) {
      if (allEven) inView(root, () => { root.classList.add('is-settled'); fade(stamp); }, 0.7);
      return { tracks, settle: 62 };
    }
    let pressed = null;
    function mark(on) {
      if (!allEven || on === pressed) return;
      const live = pressed !== null; // not when the page opens already scrolled past it
      pressed = on;
      root.classList.toggle('is-settled', on);
      if (!on || !live) return;
      press(stamp, { shake: lite() ? [] : [...root.querySelectorAll('.table-top, .runner, .pot, .seat')] });
    }
    const marks = [[0.9, (past) => { if (!past) mark(false); }], [0.95, (past) => { if (past) mark(true); }]];
    return { tracks, marks, settle: 62 };
  }

  /* ---- Putting them up: one at a time while nothing else is going on, so there is nothing left to build during a scroll;
     and again when the screen, the language or the pace changes ---- */
  const header = document.querySelector('.home-header');
  /** Where a scene ends, as scene() counts it: while its whole table is clear of the header, so sooner on a low screen. */
  function endOf(root, usual) {
    const screen = window.innerHeight;
    const clear = (screen - (header ? header.offsetHeight : 0) - 12) / (screen + root.offsetHeight);
    return Math.max(36, Math.min(usual, clear * 100));
  }
  const acts = [['pool', pool], ['count', count], ['settle', settle]].map(([name, build]) => {
    const root = document.querySelector(`#act-${name} .act-table`);
    const title = document.querySelector(`#act-${name} .act-word`);
    let running = null;
    let width = 0;
    let usual = 58;
    let end = 0;
    const put = () => {
      if (running) running.cancel();
      width = root.clientWidth;
      root.classList.remove('is-settled');
      const built = build(root);
      usual = built.settle || 58;
      end = endOf(root, usual);
      running = scene(root, built.tracks, { marks: built.marks, settle: end });
    };
    // The dots of the title drop into place, like the wordmark's do in the intro
    if (title && !lite()) {
      scene(title, [...title.querySelectorAll('.act-dot')].map((dot, i) => [dot, [
        { opacity: 0, transform: 'translateY(-420px)', easing: ease.fall },
        { opacity: 1, transform: 'translateY(0)', offset: 0.6, easing: 'ease-out' },
        { opacity: 1, transform: 'translateY(-46px)', offset: 0.8, easing: 'ease-in' },
        { opacity: 1, transform: 'translateY(0)' },
      ], i * 0.16, 0.5 + i * 0.16]), { enter: 14, settle: 40, duration: 900 });
    }
    // A phone's address bar sliding away changes the end by a point or so: not worth drawing everything again
    return {
      root, put, built: () => width > 0, drop: () => { width = 0; }, measure: () => running.measure(),
      stale: () => root.clientWidth !== width || Math.abs(endOf(root, usual) - end) > 2,
    };
  });
  const actOf = (root) => acts.find((act) => act.root === root);

  // Whoever scrolls there before its turn: a little before it's needed (not so early that act 1 is drawn during the landing)
  const near = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target);
    if (!actOf(e.target).built()) actOf(e.target).put();
  }), { rootMargin: '30% 0px' });
  const idle = window.requestIdleCallback ? (fn) => window.requestIdleCallback(fn, { timeout: 4000 }) : (fn) => setTimeout(fn, 300);
  const prepare = () => {
    const next = acts.find((act) => !act.built());
    if (!next || !next.root.clientWidth) return; // a tool or the app is open: then `near` does it, once the page is back
    next.put();
    idle(prepare);
  };
  const begin = () => { // after the hand-off, which has the first second to itself
    acts.forEach((act) => near.observe(act.root));
    setTimeout(idle, 1300, prepare);
  };
  if (document.documentElement.classList.contains('intro-settled')) begin();
  else window.addEventListener('gatta:intro-settled', begin, { once: true });

  const later = (act) => { act.drop(); near.observe(act.root); }; // again, but only once it's near or its turn comes
  let waiting = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(waiting);
    waiting = requestAnimationFrame(() => acts.forEach((act) => {
      if (!act.built()) return;
      if (!act.stale()) act.measure();
      else if (act.root.clientWidth) act.put();
      else later(act); // a tool or the app is open
    }));
  });

  /* Frames are counted while the story itself is being scrolled (motion.js). If it turns out to be too much, the acts
     already drawn are drawn again, lighter: one at a time, each after a pause of a second in the scrolling (the gap
     between two flicks is shorter), when the page is idle, and the one on screen only once it's out of sight. Drawing
     one takes a slow phone a tenth of a second or more, which would hold up the scroll. */
  const moving = () => watch();
  new IntersectionObserver((entries) => {
    window[entries[entries.length - 1].isIntersecting ? 'addEventListener' : 'removeEventListener']('scroll', moving, { passive: true });
  }).observe(story);
  window.addEventListener('gatta:lite', () => {
    const heavy = new Set(acts.filter((act) => act.built()).map((act) => act.root));
    if (!heavy.size) return; // none drawn yet: they'll be drawn lighter in their turn
    const shown = new Map(); // an act → is it on screen?
    const QUIET = 1000;
    let moved = 0, timer = 0;
    const redraw = () => {
      if (performance.now() - moved < QUIET) return; // scrolling again: soon() comes back once it stops
      const root = [...heavy].find((r) => !shown.get(r));
      if (!root) return; // what's left is on screen: its turn comes when it's out of sight
      heavy.delete(root);
      if (root.clientWidth) actOf(root).put(); // 0: a tool or the app is open
      if (heavy.size) soon(); // the next one after another pause
      else { out.disconnect(); window.removeEventListener('scroll', scrolled); }
    };
    const soon = () => { clearTimeout(timer); timer = setTimeout(idle, QUIET, redraw); };
    const scrolled = () => { moved = performance.now(); soon(); };
    const out = new IntersectionObserver((entries) => { entries.forEach((e) => shown.set(e.target, e.isIntersecting)); soon(); });
    heavy.forEach((root) => out.observe(root));
    window.addEventListener('scroll', scrolled, { passive: true });
  });

  /* The band after the last act is woven from the start side: a window slides in while its content slides back */
  const band = story.querySelector('.sadu-window');
  let woven = null;
  const weave = () => {
    if (woven) woven.cancel();
    const side = document.documentElement.dir === 'rtl' ? 100 : -100;
    const slide = (from) => [{ transform: `translateX(${from}%)` }, { transform: 'none' }];
    woven = scene(band.parentElement, [[band, slide(side), 0, 1], [band.firstElementChild, slide(-side), 0, 1]], { enter: 6, settle: 34, duration: 1200 });
  };
  weave();
  /* In the other language: first the words, then the act on screen, and the others one at a time */
  new MutationObserver(() => {
    const drawn = acts.filter((act) => act.built());
    drawn.forEach(later);
    if (drawn.length) setTimeout(idle, 500, prepare);
    requestAnimationFrame(() => setTimeout(weave));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  /* «كيف تشتغل قطّة؟» (in the hero and the menu) is a plain link to #story. This only makes the way there smooth */
  document.querySelectorAll('a[href="#story"]').forEach((cue) => cue.addEventListener('click', () => {
    if (reduced()) return;
    const page = document.documentElement.style;
    const done = () => { page.scrollBehavior = ''; };
    page.scrollBehavior = 'smooth';
    window.addEventListener('scrollend', done, { once: true });
    setTimeout(done, 1500);
  }));
})();
