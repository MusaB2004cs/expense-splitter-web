/*
 * قطّة / Gatta — the pour, one of the site's three signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * The calculator's answer as Saudi coffee. The dallah, drawn in one gold line, pours a finjan for each person, the
 * first on the right as coffee is served, and moves on from cup to cup until every one holds its share: all to the
 * same level when the split is equal. It plays once an answer appears, when typing has paused and the cups are on
 * screen: about 3.5 s, and a tap finishes it at once. «صبّ مرة ثانية» pours again. After that the cups follow the
 * answer in place. Reduced motion: the cups are simply full. Weak phones (html.is-lite): the cups fill together and
 * the dallah stays where it is. Eight cups at most; more people are «+N».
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

  /* The scene in drawing units (the dallah's own drawing, at 0.62): the ground, the cups on it, the dallah to their right */
  const MAX = 8;
  const STEP = 72, GROUND = 200, RIM = GROUND - 36, HEIGHT = 214, EDGE = 40, MORE = 46;
  const SCALE = 0.62;
  const BOX = [200 * SCALE, 226 * SCALE]; // the dallah's drawing box (viewBox -6 36 200 226)
  const BASE = [111 * SCALE, 220 * SCALE]; // the middle of its base, inside that box: it stands and turns on it
  const REST = 116; // from the first cup to the dallah's base, at rest
  const TILT = -35; // pouring
  const TIP = [-103.4, -43.4]; // the spout's tip from the base, tilted
  const LIFT = 18; // the base above the rims while pouring, clear of the cup it has just filled
  const STREAM = 71; // from the tip into the cup
  const CUP = [64, 46]; // the finjan's box (viewBox -32 -6 64 46), its rim 6 below the top
  const COFFEE = 'M-25 7H25C23 21 17 31 9 32.5H-9C-17 31 -23 21 -25 7Z';
  /* The coffee keeps its shape and rises in a window: the window (.pour-fill) moves down as far as its content moves up,
     so only the bottom of the coffee shows. Its top and floor in % of the cup's box; and a finjan is never poured full,
     two thirds at most, as coffee is served */
  const TOP = (7 + 6) / 46 * 100, FLOOR = (32.5 + 6) / 46 * 100, FULL = 0.66;
  const depth = (level) => FLOOR - (level > 0 ? Math.max(0.12, Math.min(1, level)) : 0) * FULL * (FLOOR - TOP);

  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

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
      const cupHtml = (cx, i) => `<span class="pour-cup" data-i="${i}" style="left:${pc(cx - CUP[0] / 2, g.width)};top:${pc(RIM - 6, HEIGHT)};width:${pc(CUP[0], g.width)};height:${pc(CUP[1], HEIGHT)}">`
        + `<i class="pour-fill"><svg viewBox="-32 -6 64 46" focusable="false"><path d="${COFFEE}"/></svg></i>`
        + '<svg class="pour-finjan" focusable="false"><use href="#g-finjan"/></svg></span>';
      host.innerHTML = `<div class="pour-scene" style="--w:${g.width};--h:${HEIGHT}">`
        + `<i class="pour-ground"></i>`
        + g.x.map(cupHtml).join('')
        + (g.more > 0 ? `<span class="pour-more" style="left:${pc(EDGE + MORE - CUP[0] / 2 - 6, g.width)};top:${pc(RIM + 15, HEIGHT)}">+${g.more}</span>` : '') // it ends just before the last cup
        + `<i class="pour-stream" style="top:${pc(RIM - LIFT + TIP[1] + 0.6, HEIGHT)};height:${pc(STREAM, HEIGHT)}"></i>`
        + `<span class="pour-dallah" style="left:${pc(g.rest - BASE[0], g.width)};top:${pc(GROUND - BASE[1], HEIGHT)};width:${pc(BOX[0], g.width)};height:${pc(BOX[1], HEIGHT)}">`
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
    /* Fills each cup from empty to where fillTo left it: the window and the coffee in it, together */
    function rise(i, timing) {
      const empty = FLOOR.toFixed(3);
      anims.push(el.fills[i].animate([{ transform: `translateY(${empty}%)` }, { transform: el.fills[i].style.transform }], timing));
      anims.push(el.coffees[i].animate([{ transform: `translateY(-${empty}%)` }, { transform: el.coffees[i].style.transform }], timing));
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
      const BUDGET = 2600, FIRST = 380, BACK = 520;
      const move = Math.min(300, 0.45 * BUDGET / n), each = Math.min(560, (BUDGET - (n - 1) * move) / n);
      const total = FIRST + n * each + (n - 1) * move + BACK;
      const pose = (i) => [g.x[i] - TIP[0] - g.rest, RIM - LIFT - GROUND, TILT]; // from the rest, in units
      const tf = ([x, y, r]) => `translate(${(x * k).toFixed(1)}px, ${(y * k).toFixed(1)}px) rotate(${r}deg)`;
      const frames = [{ offset: 0, transform: tf([0, 0, 0]), easing: IO }];
      const at = (t, p, easing = 'linear') => frames.push({ offset: Math.min(1, t / total), transform: tf(p), easing });
      /* The stream is one animation over the whole pour, as the dallah is: two animations of one property on one
         element can't run on the compositor, so a stream a cup made every pour wait for the main thread */
      const L = STREAM * k, sx = (i) => ((g.x[i] - g.x[n - 1]) * k).toFixed(1);
      const stream = [{ offset: 0, transform: `translate(${sx(0)}px, 0px) scaleY(0)`, opacity: 1 }];
      const flow = (t, i, y, s) => stream.push({ offset: Math.min(1, t / total), transform: `translate(${sx(i)}px, ${y}px) scaleY(${s})`, opacity: 1 });
      el.stream.style.left = `${((g.x[n - 1] / g.width) * 100).toFixed(3)}%`;
      motion.watch(total);

      let t = FIRST;
      for (let i = 0; i < n; i++) {
        at(t, pose(i));
        // the coffee falls, the cup fills to its level, the last of it drops in
        flow(t, i, 0, 0);
        flow(t + each * 0.3, i, 0, 1);
        flow(t + each * 0.72, i, 0, 1);
        flow(t + each, i, L.toFixed(1), 0);
        rise(i, { duration: each * 0.72, delay: t + each * 0.2, easing: OUT, fill: 'backwards' });
        const amount = el.labels[i].querySelector('span');
        if (amount) anims.push(amount.animate(ROLL_IN, { duration: 260, delay: t + each * 0.5, easing: OUT, fill: 'backwards' }));
        t += each;
        at(t, pose(i), IO);
        if (i < n - 1) { // the host straightens a little and steps to the next guest
          const [x0] = pose(i), [x1] = pose(i + 1);
          at(t + move / 2, [(x0 + x1) / 2, RIM - LIFT - GROUND - 8, TILT * 0.45], IO);
          t += move;
        }
      }
      at(total, [0, 0, 0]);
      flow(total, n - 1, L.toFixed(1), 0);
      anims.push(el.stream.animate(stream, { duration: total, easing: 'linear' }));
      anims.push(el.dallah.animate(frames, { duration: total, fill: 'none' }));
      timers.push(setTimeout(finish, total + 20));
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
      if (state === 'poured' && m.key === key) { fillTo(m.levels); return; } // the same answer, refined: the cups follow
      if (state === 'pouring') { if (redraw) finish(); else fillTo(m.levels); return; }
      if (state === 'poured' && m.key !== key) { finish(); return; } // poured already: no second pour unasked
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
