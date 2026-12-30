/*
 * قطّة / Gatta — the pour, one of the site's three signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * The calculator's answer as Saudi coffee. The host lifts the dallah by its handle and serves a finjan for each
 * person, the first on the right as coffee is served: the beak tips down over the cup, a thin stream falls, the coffee
 * rises to that person's share and settles, and the stream thins and stops as the dallah straightens and moves on to
 * the next guest. All to the same level when the split is equal.
 * It plays by itself once a visit, the first time an answer appears (when typing has paused and the cups are on
 * screen): about 3.7 s for four cups, and a tap finishes it at once. After that the cups follow the answer in place: the coffee
 * glides to its new level and the changed amounts roll in, within 400 ms. «صبّ مرة ثانية» pours again.
 * Reduced motion: the cups are simply full. Weak phones (html.is-lite): the cups fill together and the dallah stays
 * where it is. Eight cups at most; more people are «+N».
 *
 * A picture only (aria-hidden): the words under it say all of it. Everything moves by transform and opacity, on
 * HTML boxes, so the compositor runs it even while the page is busy.
 *
 *   const pour = Gatta.pour(host, { again: button });
 *   pour.show({ cups, labels, names, levels, key })   levels null: empty cups, waiting for an answer
 *   pour.point(index)                                 the cup of the person being typed (−1: none)
 *   pour.replay()
 */
(function () {
  'use strict';
  const Gatta = (window.Gatta = window.Gatta || {});

  /* The scene in its own units: the ground, the cups standing on it, the dallah to their right */
  const MAX = 8;
  const STEP = 72, GROUND = 200, RIM = GROUND - 36, HEIGHT = 214, EDGE = 40, MORE = 46;
  const REST = 116; // from the first cup to the dallah's base, at rest
  /* The dallah's drawing (#g-dallah in index.html): its viewBox, the middle of its base, the beak's tip, and the point
     of the handle the host holds. It is drawn at 0.62 of the scene's units. */
  const DALLAH = { box: [6, 25, 180, 227], base: [110, 250], tip: [9, 106], grip: [180, 156] };
  const SCALE = 0.62;
  const inBox = (p) => [(p[0] - DALLAH.box[0]) * SCALE, (p[1] - DALLAH.box[1]) * SCALE];
  const BOX = [DALLAH.box[2] * SCALE, DALLAH.box[3] * SCALE], BASE = inBox(DALLAH.base), GRIP = inBox(DALLAH.grip), TIP = inBox(DALLAH.tip);
  /* Pouring, the dallah turns about its handle until the beak points down over the cup; straightened, the flow stops */
  const POUR = -60, HOLD = -38; // degrees
  const DROP = 34; // from the beak's tip down to the rims, while pouring
  const RAISE = 6; // carried a little higher from one guest to the next
  /* The finjan (#g-finjan, viewBox -28 -4 56 44): its box in the scene, its rim 4 below the top, and the coffee inside */
  const CUP = [56, 44];
  const COFFEE = 'M-21.2 6H21.2C20.8 15 19.6 22 16.8 26.8C15 29 13 30.3 10.5 30.3H-10.5C-13 30.3 -15 29 -16.8 26.8C-19.6 22 -20.8 15 -21.2 6Z';
  const STREAM = DROP + 30.3; // from the beak to the cup's floor: the stream passes behind the rim, the coffee covers its end
  /* The coffee keeps its shape and rises in a window: the window (.pour-fill) moves down as far as its content moves up,
     so only the bottom of the coffee shows. Its top and floor in % of the cup's box; and a finjan is never poured full,
     two thirds at most, as coffee is served */
  const TOP = (6 + 4) / 44 * 100, FLOOR = (30.3 + 4) / 44 * 100, FULL = 0.66;
  const SETTLE = 3.2; // % of the cup: how far the coffee rises past its level before it settles
  const depth = (level) => FLOOR - (level > 0 ? Math.max(0.12, Math.min(1, level)) : 0) * FULL * (FLOOR - TOP);

  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const FALL = 'cubic-bezier(0.55, 0, 1, 0.45)'; // a falling stream gathers speed
  const SPEED = 'cubic-bezier(0.45, 0, 0.7, 0.55)', GLIDE = 'cubic-bezier(0.25, 0.45, 0.35, 1)'; // two halves of one arc: it leaves gathering speed, it arrives slowing down
  const LAND = 'cubic-bezier(0.2, 0.5, 0.3, 1)'; // set down without a bump
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const turn = (v, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };

  /* It pours by itself once a visit: later answers glide. Kept for the tab (sessionStorage), every use in try/catch */
  const POURED = 'gattaPoured';
  const pouredBefore = () => { try { return sessionStorage.getItem(POURED) === '1'; } catch (_) { return false; } };
  const remember = () => { try { sessionStorage.setItem(POURED, '1'); } catch (_) { /* storage off: it may pour again */ } };

  /** An amount short enough for a cup's label. The exact figure is always in the words under the cups. */
  function short(halalas) {
    const n = Math.abs(halalas) / 100;
    if (n >= 999999.5) return (n / 1e6).toFixed(n < 9995000 ? 2 : 1).replace(/\.?0+$/, '') + 'M';
    if (n >= 10000) return Math.round(n).toLocaleString('en-US');
    return n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  }

  function geometry(n) {
    const cups = Math.max(1, Math.min(n, MAX)), extra = n > MAX ? MORE : 0;
    const x = Array.from({ length: cups }, (_, i) => EDGE + extra + (cups - 1 - i) * STEP); // cup 0 on the right
    const rest = x[0] + REST;
    return { cups, more: n - cups, x, rest, width: Math.ceil(rest + 58) };
  }

  Gatta.pour = function pour(host, { again } = {}) {
    const motion = Gatta.motion || { reduced: () => false, lite: () => false, watch() {} };
    let shape = null; // what is drawn: the number of cups
    let model = null; // the last answer shown
    let state = 'empty'; // empty | waiting | pouring | poured
    let key = null; // which answer was poured
    let anims = [], timers = [], wait = 0, seen = false, io = null;
    let el = {};

    /* ---- Drawing ---- */
    function draw(n) {
      const g = geometry(n);
      shape = { n, ...g };
      const pc = (u, of) => `${(u / of * 100).toFixed(3)}%`;
      const cupHtml = (cx, i) => `<span class="pour-cup" data-i="${i}" style="left:${pc(cx - CUP[0] / 2, g.width)};top:${pc(RIM - 4, HEIGHT)};width:${pc(CUP[0], g.width)};height:${pc(CUP[1], HEIGHT)}">`
        + `<i class="pour-fill"><svg viewBox="-28 -4 56 44" focusable="false"><path d="${COFFEE}"/></svg></i>`
        + '<svg class="pour-finjan" focusable="false"><use href="#g-finjan"/></svg></span>';
      host.innerHTML = `<div class="pour-scene" style="--w:${g.width};--h:${HEIGHT}">`
        + `<i class="pour-ground"></i>`
        + `<i class="pour-stream" style="top:${pc(RIM - DROP + 0.6, HEIGHT)};height:${pc(STREAM, HEIGHT)}"></i>` // under the cups: their rims and coffee cover it
        + g.x.map(cupHtml).join('')
        + (g.more > 0 ? `<span class="pour-more" style="left:${pc(EDGE + MORE - CUP[0] / 2 - 6, g.width)};top:${pc(RIM + 15, HEIGHT)}">+${g.more}</span>` : '') // it ends just before the last cup
        + `<span class="pour-dallah" style="left:${pc(g.rest - BASE[0], g.width)};top:${pc(GROUND - BASE[1], HEIGHT)};width:${pc(BOX[0], g.width)};height:${pc(BOX[1], HEIGHT)};transform-origin:${pc(GRIP[0], BOX[0])} ${pc(GRIP[1], BOX[1])}">` // it turns about its handle
        + '<svg focusable="false"><use href="#g-dallah"/></svg></span>'
        + '</div>'
        + `<div class="pour-labels" style="--w:${g.width}">${g.x.map((cx, i) => `<span class="pour-label" data-i="${i}" style="left:${pc(cx, g.width)}"></span>`).join('')}</div>`;
      el = {
        scene: host.querySelector('.pour-scene'),
        dallah: host.querySelector('.pour-dallah'),
        stream: host.querySelector('.pour-stream'),
        fills: [...host.querySelectorAll('.pour-fill')],
        coffees: [...host.querySelectorAll('.pour-fill svg')],
        cups: [...host.querySelectorAll('.pour-cup')],
        labels: [...host.querySelectorAll('.pour-label')],
        row: host.querySelector('.pour-labels'),
      };
      el.scene.addEventListener('pointerdown', () => { if (state === 'pouring') finish(); });
    }

    const amounts = () => el.labels.map((l) => l.querySelector('span')).filter(Boolean);
    const amountTexts = () => (el.labels || []).map((l) => { const s = l.querySelector('span'); return s ? s.textContent : null; });
    /* A share comes up into its line under the cup (the label clips it), at full strength the whole way: it rolls,
       never fades (DESIGN_SYSTEM.md, Motion, rule 6) */
    const ROLL_IN = [{ transform: 'translateY(115%)' }, { transform: 'none' }];

    /* The cups as the answer has them: coffee to each level, a label under each */
    function fillTo(levels) {
      el.fills.forEach((f, i) => {
        const d = depth(levels ? levels[i] || 0 : 0).toFixed(3);
        f.style.transform = `translateY(${d}%)`;
        el.coffees[i].style.transform = `translateY(-${d}%)`;
      });
    }
    /* Fills each cup from empty to where fillTo left it: the window and the coffee in it, together. settle: the
       coffee rises a little past its level at the end and comes back to it */
    function rise(i, timing, settle = false) {
      const empty = FLOOR.toFixed(3), end = parseFloat(el.fills[i].style.transform.slice(11)) || FLOOR;
      const win = [{ transform: `translateY(${empty}%)` }, { transform: `translateY(${end}%)` }];
      const coffee = [{ transform: `translateY(-${empty}%)` }, { transform: `translateY(-${end}%)` }];
      if (settle && end < FLOOR) {
        const over = (end - SETTLE).toFixed(3);
        win.splice(1, 0, { offset: 0.84, transform: `translateY(${over}%)`, easing: 'ease-in-out' });
        coffee.splice(1, 0, { offset: 0.84, transform: `translateY(-${over}%)`, easing: 'ease-in-out' });
      }
      anims.push(el.fills[i].animate(win, timing));
      anims.push(el.coffees[i].animate(coffee, timing));
    }
    function label(m) {
      el.labels.forEach((l, i) => {
        const name = m.names && m.names[i] ? `<b>${esc(m.names[i])}</b>` : '';
        const text = m.labels && m.labels[i] ? `<span>${esc(m.labels[i])}</span>` : '';
        l.innerHTML = name + text;
      });
      el.row.classList.toggle('has-names', !!(m.names && m.names.some(Boolean)));
      requestAnimationFrame(fit);
    }
    /* Labels that don't fit under their cups give way: measured, not guessed, and always drawn in full first (a
       hidden row measures nothing). Names too wide: the shares alone (the names are in the words under the cups).
       Shares too wide as well: one line under the cups says it (quick-calc.js writes it). */
    function fit() {
      if (!el.row || !el.labels.length) return;
      host.classList.remove('is-tight', 'is-unnamed');
      const slot = el.row.clientWidth * STEP / shape.width - 4;
      const widest = (part) => Math.max(0, ...el.labels.map((l) => { const e = l.querySelector(part); return e ? e.offsetWidth : 0; }));
      host.classList.toggle('is-unnamed', widest('b') > slot);
      host.classList.toggle('is-tight', widest('span') > slot);
    }

    function clear() {
      anims.forEach((a) => a.cancel());
      anims = [];
      timers.forEach(clearTimeout);
      timers = [];
      host.classList.remove('is-pouring');
    }

    /* ---- The pour ---- */
    function finish() {
      clear();
      if (!model) return;
      state = 'poured';
      key = model.key;
      fillTo(model.levels);
      host.classList.add('is-poured');
      if (again) again.hidden = false;
    }

    function run() {
      clear();
      if (!model || !model.levels) return;
      if (!el.scene.animate || motion.reduced()) { finish(); return; }
      state = 'pouring';
      key = model.key;
      remember();
      host.classList.add('is-pouring');
      host.classList.remove('is-poured');
      fillTo(model.levels); // the end, under the animations: whatever stops them, the cups are right
      if (again) again.hidden = false;
      if (motion.lite()) { // weak phones: the cups fill together and the dallah stays put; only the shares come up
        el.fills.forEach((f, i) => rise(i, { duration: 520, delay: 60 + i * 50, easing: OUT, fill: 'backwards' }));
        amounts().forEach((a, i) => anims.push(a.animate(ROLL_IN, { duration: 300, delay: 200 + i * 50, easing: OUT, fill: 'backwards' })));
        timers.push(setTimeout(finish, 640 + el.fills.length * 50));
        return;
      }

      const g = shape, n = g.cups, k = el.scene.clientWidth / g.width; // px for a unit
      const BUDGET = 2500, FIRST = 540, BACK = 600 + (n - 1) * 30; // the way back is longer with more guests
      const move = Math.min(320, 0.42 * BUDGET / n), each = Math.min(640, (BUDGET - (n - 1) * move) / n);
      const total = FIRST + n * each + (n - 1) * move + BACK;
      /* The dallah: where its handle is, and how far it is turned. At rest the handle is here; pouring cup i, it is
         where the beak's tip, turned with it, stands DROP above the rims over that cup */
      const grip0 = [g.rest - BASE[0] + GRIP[0], GROUND - BASE[1] + GRIP[1]];
      const reach = turn([TIP[0] - GRIP[0], TIP[1] - GRIP[1]], POUR);
      const held = (i) => [g.x[i] - reach[0], RIM - DROP - reach[1]];
      const tf = (q, r) => `translate(${((q[0] - grip0[0]) * k).toFixed(1)}px, ${((q[1] - grip0[1]) * k).toFixed(1)}px) rotate(${r}deg)`;
      const frames = [{ offset: 0, transform: tf(grip0, 0), easing: SPEED }];
      const at = (t, q, r, easing = 'linear') => frames.push({ offset: Math.min(1, t / total), transform: tf(q, r), easing });
      at(FIRST * 0.42, [grip0[0] - 10, grip0[1] - 46], -10, GLIDE); // lifted off the ground first, then carried over
      /* The stream is one animation over the whole pour, as the dallah is: two animations of one property on one
         element can't run on the compositor, so a stream a cup made every pour wait for the main thread */
      const L = STREAM * k, sx = (i) => ((g.x[i] - g.x[n - 1]) * k).toFixed(1);
      const stream = [{ offset: 0, transform: `translate(${sx(0)}px, 0px) scale(1, 0)`, opacity: 1 }];
      const flow = (t, i, y, w, h, easing = 'linear') => stream.push({ offset: Math.min(1, t / total), transform: `translate(${sx(i)}px, ${y}px) scale(${w}, ${h})`, opacity: 1, easing });
      el.stream.style.left = `${((g.x[n - 1] / g.width) * 100).toFixed(3)}%`;
      motion.watch(total);

      let t = FIRST;
      for (let i = 0; i < n; i++) {
        const q = held(i), tip = each * 0.24, ease = each * 0.3;
        at(t, q, HOLD, OUT); // over the cup, the beak still up
        at(t + tip, q, POUR); // tipped down: the coffee comes
        at(t + each - ease, q, POUR, IO); // held while the cup fills
        // the stream: it falls, it flows, it thins as the beak comes up, and its last drop falls into the cup
        const start = t + tip * 0.8, full = start + each * 0.2, thin = t + each - ease * 0.3;
        flow(start, i, 0, 1, 0, FALL);
        flow(full, i, 0, 1, 1);
        flow(t + each - ease, i, 0, 1, 1);
        flow(thin, i, 0, 0.4, 1, FALL);
        flow(thin + ease * 0.75, i, L.toFixed(1), 0.4, 0);
        // the coffee rises from when the stream reaches it until it stops, and settles
        rise(i, { duration: thin - full + 200, delay: full - each * 0.04, easing: 'cubic-bezier(0.37, 0, 0.3, 1)', fill: 'backwards' }, true);
        const amount = el.labels[i].querySelector('span');
        if (amount) anims.push(amount.animate(ROLL_IN, { duration: 280, delay: full + (thin - full) * 0.45, easing: OUT, fill: 'backwards' }));
        if (i < n - 1) { // straightened, the host carries it a little higher to the next guest
          const q2 = held(i + 1);
          at(t + each, q, HOLD, IO);
          at(t + each + move / 2, [(q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2 - RAISE], HOLD, IO);
          t += each + move;
        } else {
          at(t + each, q, HOLD, SPEED); // carried back above its place, clear of the cups, and set down there
          t += each;
        }
      }
      at(total - BACK * 0.38, [grip0[0], grip0[1] - 40], -8, LAND);
      at(total, grip0, 0);
      flow(total, n - 1, L.toFixed(1), 0.4, 0);
      anims.push(el.stream.animate(stream, { duration: total, easing: 'linear' }));
      anims.push(el.dallah.animate(frames, { duration: total, fill: 'none' }));
      timers.push(setTimeout(finish, total + 20));
    }

    /* After the first pour: the cups follow the answer in place. The coffee glides to its new level (the CSS
       transition, 400 ms; new cups fill from the floor), and each amount that changed rolls into its line */
    function glide(redraw, before) {
      const fresh = redraw || state !== 'poured'; // the cups were empty or new
      clear();
      state = 'poured';
      key = model.key;
      fillTo(model.levels);
      host.classList.add('is-poured');
      if (again) again.hidden = false;
      if (motion.reduced() || !el.scene.animate) return;
      if (redraw) el.fills.forEach((f, i) => rise(i, { duration: 340, delay: i * 8, easing: OUT, fill: 'backwards' })); // 400 ms at most, eight cups too
      el.labels.forEach((l, i) => {
        const s = l.querySelector('span');
        if (s && (fresh || s.textContent !== before[i])) anims.push(s.animate(ROLL_IN, { duration: 300, delay: fresh ? i * 12 : 0, easing: OUT, fill: 'backwards' }));
      });
    }

    /* Pour once an answer has stood still for a moment and the cups are on screen */
    function schedule() {
      clearTimeout(wait);
      wait = setTimeout(() => { if (state === 'waiting') { if (seen) run(); else watchScreen(); } }, 650);
    }
    function watchScreen() {
      if (typeof IntersectionObserver !== 'function') { seen = true; run(); return; }
      if (io) return;
      io = new IntersectionObserver((entries) => {
        seen = entries[entries.length - 1].isIntersecting;
        if (seen && state === 'waiting') schedule();
      }, { threshold: 0.6 });
      io.observe(host);
    }

    function show(m) {
      const n = Math.max(1, m.cups || 1);
      const redraw = !shape || shape.n !== n;
      const before = redraw ? [] : amountTexts();
      if (redraw) { clear(); draw(n); }
      model = m;
      label(m);
      if (!m.levels) { // no answer (yet): empty cups, the dallah at rest
        clear();
        state = 'empty';
        key = null;
        fillTo(null);
        host.classList.remove('is-poured');
        if (again) again.hidden = true;
        return;
      }
      if (state === 'pouring') { if (redraw) finish(); else fillTo(m.levels); return; }
      if (state === 'poured' || pouredBefore()) { glide(redraw, before); return; } // poured once already: no second pour unasked
      state = 'waiting';
      fillTo(null);
      host.classList.remove('is-poured');
      watchScreen();
      schedule();
    }

    function point(index) {
      el.cups && el.cups.forEach((c, i) => c.classList.toggle('is-pointed', i === index));
      el.labels && el.labels.forEach((l, i) => l.classList.toggle('is-pointed', i === index));
    }

    function replay() {
      if (!model || !model.levels) return;
      fillTo(null);
      run();
    }
    if (again) again.addEventListener('click', replay);
    window.addEventListener('resize', () => { if (state === 'pouring') finish(); else if (el.row) fit(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'pouring') finish(); });

    return { show, point, replay };
  };
  Gatta.pour.short = short;
})();
