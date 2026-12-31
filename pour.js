/*
 * قطّة / Gatta: the pour, one of the site's three signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * The answer as Saudi coffee. The dallah starts full, with exactly what the cups will get, and its window shows the
 * coffee inside. The host presses it down a hair, lifts it by its handle and serves a finjan for each person, the first
 * on the right as coffee is served. Over each cup the beak tips down; the further the dallah is emptied, the further it
 * has to tip (pour-core.js). A stream starts strong, thins as the beak comes up, and its last drop falls into the cup;
 * the coffee rises to that person's share with a ripple and settles. In the window the level falls by what left, and
 * its surface stays level, sloshing a little behind the brass as the dallah turns. Then the next guest; after the last,
 * the dallah is empty and goes back down to its place, and a little steam rises from the cups.
 * It plays by itself once a visit (sessionStorage), the first time an answer appears (when typing has paused and the
 * cups are on screen): 3.5 to 4.5 s, from two cups to eight; a tap finishes it at once. After that the cups follow the
 * answer in place: the coffee glides to its new level and the changed amounts roll in, within 400 ms.
 * «صبّ مرة ثانية» fills the dallah again and pours again.
 * Reduced motion: the cups are simply full and the dallah empty. Weak phones (html.is-lite): the cups fill together
 * while the dallah stays where it is and its level falls; no stream, no steam. Eight cups at most; more people are «+N».
 *
 * A picture only (aria-hidden): the words under it say all of it. Everything moves by transform and opacity, on
 * HTML boxes, so the compositor runs it even while the page is busy.
 *
 *   const pour = Gatta.pour(host, { again: button, once: 'gattaPoured', film: false });
 *   pour.show({ cups, labels, names, levels, key })   levels null: empty cups, a full dallah, waiting for an answer
 *   pour.point(index)                                 the cup of the person being typed (−1: none)
 *   pour.replay()                                     fill the dallah again and pour
 *   pour.play()                                       (film) pour now, unless it was poured this visit
 *   Gatta.pour.markup(n)                              the scene's HTML for n cups, before any answer
 */
(function () {
  'use strict';
  const Gatta = (window.Gatta = window.Gatta || {});
  const core = Gatta.pourCore;

  /* The scene in its own units: the floor, the cups standing on it, the dallah to their right. Two sizes: the
     calculator's, and the home page's, where the dallah is the star (bigger beside its cups, the cups closer) */
  const MAX = 8, EDGE = 34, MORE = 50;
  /* The finjan (#g-finjan, viewBox 0 0 64 54) at 56 units wide: its foot stands on the floor, its mouth (the rim's
     ellipse, centred 12 below the top) is where the stream ends */
  const CUP_W = 56, CUP_H = 56 * 54 / 64;
  /* The dallah (#g-dallah, viewBox -4 30 200 226): the middle of its base, the beak's tip, and the point of the handle
     the host holds; it turns about that point. tools/art.mjs prints them. Its box's own viewBox starts at 0 0: a <use>
     lays the symbol out from the origin of the svg around it */
  const VIEW = [-4, 30, 200, 226];
  const BASE = [112, 250], TIP = [-0.18, 98.82], GRIP = [183, 140];
  /* Its window (.dallah-window): the coffee's surface stands at core.surfaceY(left), in the drawing's units */
  const WIN_TOP = 217 - 18.6, WIN_H = 2 * 18.6;
  /* Poured out, a dallah is never quite dry: the grounds and a little coffee stay at the bottom (DREGS, of what it held
     full), so the window still reads as glass with coffee behind it. They never pour, and the cups share the rest */
  const DREGS = 0.07;
  const levelTop = (left) => ((core.surfaceY(DREGS + left * (1 - DREGS)) - WIN_TOP) / WIN_H * 100).toFixed(2) + '%';
  const DROP = 30; // from the beak's tip down to the cup's mouth, at the least, while pouring
  const RAISE = 6; // carried a little higher from one guest to the next
  /* The dallah's outline (the drawing's units), but for the beak: whatever the angle, its lowest point stays CLEAR above
     the cups' rims, so the further it is tipped, the closer the beak can come down (above about 55°, DROP). CROWN: its
     highest points, which the scene keeps room for, at rest and lifted */
  const HULL = [[80, 250], [144, 250], [65.6, 223], [158.4, 223], [80, 241], [154, 215], [188, 148], [82, 166], [112, 45.6]];
  const CROWN = [[112, 45.6], [170.4, 104.4], [174.6, 106], [188, 148], [136, 124]];
  const CLEAR = 8;
  const SIZES = { calc: { step: 74, rest: 118, zoom: 0.86 }, hero: { step: 66, rest: 150, zoom: 1.08 } }; // zoom: the drawings, scene units per unit of theirs
  const sizes = {};
  function sizeOf(kind) { // everything about the scene that depends on its size, worked out once
    if (sizes[kind]) return sizes[kind];
    const { step, rest, zoom: scale } = SIZES[kind] || SIZES.calc;
    const at = (p) => [(p[0] - VIEW[0]) * scale, (p[1] - VIEW[1]) * scale];
    const z = { step, rest, scale, box: [VIEW[2] * scale, VIEW[3] * scale], base: at(BASE), grip: at(GRIP), tip: at(TIP) };
    const rim = 12 / 54 * CUP_H; // from a cup's top to its mouth
    z.above = (deg) => { // how high the beak's tip is held over a cup's mouth, tipped by deg (negative: beak down)
      const tip = turn([TIP[0] - GRIP[0], TIP[1] - GRIP[1]], deg)[1];
      const low = Math.max(...HULL.map((p) => turn([p[0] - GRIP[0], p[1] - GRIP[1]], deg)[1]));
      return Math.max(DROP, (low - tip) * scale + rim + CLEAR);
    };
    /* The highest it goes: held over a cup, beak up, carried a little higher between two; or standing at rest. The
       floor is put that far down, so nothing ever leaves the scene */
    const cupTop = -50.2 / 54 * CUP_H, hold = -core.TILT_HOLD;
    const reach = turn([TIP[0] - GRIP[0], TIP[1] - GRIP[1]], hold);
    const gripY = cupTop + rim - z.above(hold) - reach[1] * scale;
    const crown = Math.min(...CROWN.map((p) => turn([p[0] - GRIP[0], p[1] - GRIP[1]], hold)[1] * scale));
    const highest = Math.min(gripY + crown - RAISE, -(BASE[1] - CROWN[0][1]) * scale);
    z.ground = Math.ceil(6 - highest);
    z.height = z.ground + 12;
    z.cupTop = z.ground + cupTop;
    z.mouth = z.cupTop + rim;
    z.lip = z.cupTop + 18.6 / 54 * CUP_H;
    return (sizes[kind] = z);
  }
  /* The coffee in a finjan: an ellipse that rises in the mouth and widens as the cup does; a finjan is never full */
  const cupCoffee = (level) => { const l = Math.max(0, Math.min(1.1, level)); return `translateY(${(36 * (1 - l)).toFixed(2)}%) scale(${((10 + 12 * l) / 22).toFixed(4)})`; };

  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const FALL = 'cubic-bezier(0.55, 0, 1, 0.45)'; // what falls gathers speed
  const SPEED = 'cubic-bezier(0.45, 0, 0.7, 0.55)', GLIDE = 'cubic-bezier(0.25, 0.45, 0.35, 1)'; // two halves of one arc
  const LAND = 'cubic-bezier(0.2, 0.5, 0.3, 1)'; // set down without a bump
  const SLOSH = 'cubic-bezier(0.34, 1.32, 0.64, 1)'; // the coffee's surface goes a little past level, and back
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const turn = (v, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const pc = (u, of) => `${(u / of * 100).toFixed(3)}%`;

  /** An amount short enough for a cup's label. The exact figure is always in the words under the cups. */
  function short(halalas) {
    const n = Math.abs(halalas) / 100;
    if (n >= 999999.5) return (n / 1e6).toFixed(n < 9995000 ? 2 : 1).replace(/\.?0+$/, '') + 'M';
    if (n >= 10000) return Math.round(n).toLocaleString('en-US');
    return n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  }

  function geometry(n, z) {
    const cups = Math.max(1, Math.min(n, MAX)), extra = n > MAX ? MORE : 0;
    const x = Array.from({ length: cups }, (_, i) => EDGE + extra + (cups - 1 - i) * z.step); // cup 0 on the right
    const rest = x[0] + z.rest;
    return { cups, more: n - cups, x, rest, width: Math.ceil(rest + (196 - BASE[0]) * z.scale + 6) };
  }

  /* The drawings, as HTML around their sprites. The dallah's coffee and the cups' are boxes, so they can move */
  const dallahHtml = () => '<span class="dallah"><svg viewBox="0 0 200 226" focusable="false"><use href="#g-dallah"/></svg>'
    + '<i class="dallah-window"><i class="dallah-level"><i class="dallah-tilt"><i class="dallah-liquid"></i></i></i></i>' // full, as the CSS has it; empty once .is-poured
    + '<svg viewBox="0 0 200 226" focusable="false"><use href="#g-dallah-glass"/></svg></span>';
  const finjanHtml = () => '<span class="finjan-art"><svg viewBox="0 0 64 54" focusable="false"><use href="#g-finjan"/></svg>'
    + '<i class="finjan-mouth"><i class="finjan-coffee"><i class="finjan-ripple"></i></i></i>' // the ripple rides on the coffee, wherever it stands
    + '<svg viewBox="0 0 64 54" focusable="false"><use href="#g-finjan-lip"/></svg><i class="finjan-steam"></i></span>';

  /** The scene for n cups, before any answer: empty cups, a full dallah at rest. kind: 'calc' or 'hero' */
  function markup(n, kind = 'calc') {
    const z = sizeOf(kind), g = geometry(n, z), H = z.height;
    const cup = (cx, i) => `<span class="pour-cup" data-i="${i}" style="left:${pc(cx - CUP_W / 2, g.width)};top:${pc(z.cupTop, H)};width:${pc(CUP_W, g.width)};height:${pc(CUP_H, H)}">${finjanHtml()}</span>`;
    const shadow = 104 * z.scale / 0.86;
    return `<div class="pour-scene" style="--w:${g.width};--h:${H}">`
      + `<i class="pour-floor" style="top:${pc(z.ground, H)}"></i>`
      + `<i class="pour-shadow" style="left:${pc(g.rest - shadow / 2, g.width)};top:${pc(z.ground - 6, H)};width:${pc(shadow, g.width)};height:${pc(12, H)}"></i>`
      + g.x.map(cup).join('')
      + `<i class="pour-stream" style="top:${pc(z.mouth - DROP, H)};height:${pc(z.lip - z.mouth + DROP, H)}"></i>` // over the cups, under the dallah: pour.js moves it to the beak
      + `<i class="pour-drip" style="top:${pc(z.mouth - DROP, H)}"></i>`
      + (g.more > 0 ? `<span class="pour-more" style="left:${pc(EDGE + MORE - CUP_W / 2 - 6, g.width)};top:${pc(z.cupTop + 26, H)}">+${g.more}</span>` : '')
      + `<span class="pour-dallah" style="left:${pc(g.rest - z.base[0], g.width)};top:${pc(z.ground - z.base[1], H)};width:${pc(z.box[0], g.width)};height:${pc(z.box[1], H)};transform-origin:${pc(z.grip[0], z.box[0])} ${pc(z.grip[1], z.box[1])}">${dallahHtml()}</span>`
      + '</div>'
      + `<div class="pour-labels" style="--w:${g.width}">${g.x.map((cx, i) => `<span class="pour-label" data-i="${i}" style="left:${pc(cx, g.width)}"></span>`).join('')}</div>`;
  }

  Gatta.pour = function pour(host, { again, once = 'gattaPoured', film = false, kind = 'calc', fixedLabels = false } = {}) {
    const z = sizeOf(kind);
    const motion = Gatta.motion || { reduced: () => false, lite: () => false, watch() {} };
    const pouredBefore = () => { try { return sessionStorage.getItem(once) === '1'; } catch (_) { return false; } };
    const remember = () => { try { sessionStorage.setItem(once, '1'); } catch (_) { /* storage off: it may pour again */ } };
    let shape = null; // what is drawn: the number of cups
    let model = null; // the last answer shown
    let state = 'empty'; // empty | waiting | pouring | poured
    let key = null; // which answer was poured
    let anims = [], timers = [], wait = 0, seen = false, io = null, away = null, wide = 0; // wide: the scene's width as it poured
    let el = {};

    /* ---- Drawing ---- */
    function draw(n) {
      const g = geometry(n, z);
      shape = { n, ...g };
      const kept = host.querySelector('.pour-scene');
      if (!kept || kept.querySelectorAll('.pour-cup').length !== g.cups || !!kept.querySelector('.pour-more') !== g.more > 0) host.innerHTML = markup(n, kind); // index.html may have drawn it already (the home page's scene)
      el = {
        scene: host.querySelector('.pour-scene'),
        dallah: host.querySelector('.pour-dallah'),
        level: host.querySelector('.dallah-level'),
        tilt: host.querySelector('.dallah-tilt'),
        shadow: host.querySelector('.pour-shadow'),
        stream: host.querySelector('.pour-stream'),
        drip: host.querySelector('.pour-drip'),
        cups: [...host.querySelectorAll('.pour-cup')],
        coffees: [...host.querySelectorAll('.finjan-coffee')],
        ripples: [...host.querySelectorAll('.finjan-ripple')],
        steams: [...host.querySelectorAll('.finjan-steam')],
        labels: [...host.querySelectorAll('.pour-label[data-i]')], // a cup's own (the home page also labels its pot)
        row: host.querySelector('.pour-labels'),
      };
      el.scene.addEventListener('pointerdown', () => { if (state === 'pouring') finish(); });
    }

    const amountOf = (l) => l && l.querySelector(':scope > span'); // a label's share (its name is a <b>)
    const amountTexts = () => (el.labels || []).map((l) => { const s = amountOf(l); return s ? s.textContent : null; });
    /* A share comes up into its line under the cup (the label clips it), at full strength the whole way: it rolls,
       never fades (DESIGN_SYSTEM.md, Motion, rule 6) */
    const ROLL_IN = [{ transform: 'translateY(115%)' }, { transform: 'none' }];

    /* The cups as the answer has them, and the dallah: full before it pours, empty after */
    function fillTo(levels) {
      el.coffees.forEach((c, i) => {
        const l = levels ? levels[i] || 0 : 0;
        c.style.transform = cupCoffee(l);
        c.style.opacity = l > 0 ? '1' : '0';
      });
    }
    const dallahAt = (left) => { el.level.style.transform = `translateY(${levelTop(left)})`; };
    function label(m) {
      if (fixedLabels) { requestAnimationFrame(fit); return; } // index.html wrote them (the home page: its names follow «شباب | بنات», app.js)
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
      const slot = el.row.clientWidth * z.step / shape.width - 4;
      const widest = (part) => Math.max(0, ...el.labels.map((l) => { const e = l.querySelector(part); return e ? e.offsetWidth : 0; }));
      host.classList.toggle('is-unnamed', widest(':scope > b') > slot);
      host.classList.toggle('is-tight', widest(':scope > span') > slot);
    }

    function clear() {
      anims.forEach((a) => a.cancel());
      anims = [];
      timers.forEach(clearTimeout);
      timers = [];
      host.classList.remove('is-pouring');
      if (away) { away.disconnect(); away = null; }
    }

    /* ---- The pour ---- */
    function finish() {
      clear();
      if (!model) return;
      state = 'poured';
      key = model.key;
      fillTo(model.levels);
      dallahAt(0);
      host.classList.add('is-poured');
      if (again) again.hidden = false;
    }

    /* The first pour of a page starts on a picture on the screen (DESIGN_SYSTEM.md, Motion, rule 8). At rest the coffee,
       the stream and its drop, the ripples and the steam are clear, so they have never been drawn: a fresh browser
       would compile the graphics card's programs for them as they first appear, and lose the pour's first tenth of a
       second. So they are drawn once first, out of sight (a thousandth of their colour, each on its own layer:
       .is-warming), and the pour starts when the frames come steadily again (two in a row under 25 ms apart), 300 ms
       at most. Whatever changes meanwhile (a new answer, a redraw, the pour finished) has the last word */
    let warmed = false;
    function warm() {
      warmed = true;
      const parts = [el.stream, el.drip, ...el.coffees, ...el.ripples, ...el.steams].filter(Boolean);
      const was = parts.map((p) => p.style.opacity), from = state, of = model;
      host.classList.add('is-warming');
      parts.forEach((p) => { p.style.opacity = '0.001'; });
      let last = 0, n = 0, done = false;
      const go = () => {
        if (done) return;
        done = true;
        parts.forEach((p, i) => { if (p.style.opacity === '0.001') p.style.opacity = was[i]; });
        host.classList.remove('is-warming');
        if (state === from && model === of) run();
      };
      const tick = (now) => { if (done) return; if (n++ > 1 && now - last < 25) { go(); return; } last = now; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      setTimeout(go, 300);
    }

    function run() {
      clear();
      if (!model || !model.levels) return;
      if (!el.scene.animate || motion.reduced()) { finish(); return; }
      if (!warmed) { warm(); return; }
      state = 'pouring';
      key = model.key;
      remember();
      host.classList.add('is-pouring');
      host.classList.remove('is-poured');
      fillTo(model.levels); // the end, under the animations: whatever stops them, the cups are right
      dallahAt(0);
      if (again) again.hidden = false;
      const levels = el.coffees.map((_, i) => Math.max(0, model.levels[i] || 0));
      const plan = core.plan(levels);
      const amount = (i) => amountOf(el.labels[i]);
      const rise = (i, delay, duration) => {
        const end = cupCoffee(levels[i]), over = cupCoffee(levels[i] * 1.06);
        anims.push(el.coffees[i].animate([
          { transform: cupCoffee(0.02), opacity: 0 },
          { transform: cupCoffee(0.08), opacity: 1, offset: 0.08 },
          { transform: over, opacity: 1, offset: 0.82, easing: 'ease-in-out' },
          { transform: end, opacity: 1 },
        ], { duration, delay, easing: 'cubic-bezier(0.37, 0, 0.3, 1)', fill: 'backwards' }));
      };
      const ripple = (i, delay) => { anims.push(el.ripples[i].animate([{ transform: 'scale(0.3)', opacity: 0.9 }, { transform: 'scale(1)', opacity: 0 }], { duration: 520, delay, easing: OUT, fill: 'backwards' })); };
      const steam = (delay) => el.steams.forEach((s, i) => anims.push(s.animate([{ transform: 'translateY(10%) scaleY(0.7)', opacity: 0 }, { transform: 'translateY(-14%)', opacity: 0.5, offset: 0.35 }, { transform: 'translateY(-46%) scaleY(1.15)', opacity: 0 }], { duration: 1500, delay: delay + i * 70, easing: 'cubic-bezier(0.3, 0.2, 0.4, 1)', fill: 'both' })));
      const levelAt = (offset, left, easing = 'linear') => ({ offset, transform: `translateY(${levelTop(left)})`, easing });

      if (motion.lite()) { // weak phones: the cups fill together, the dallah stays put and empties; only the shares come up
        el.coffees.forEach((c, i) => rise(i, 60 + i * 50, 560));
        el.labels.forEach((l, i) => { const a = amount(i); if (a) anims.push(a.animate(ROLL_IN, { duration: 300, delay: 220 + i * 50, easing: OUT, fill: 'backwards' })); });
        anims.push(el.level.animate([{ transform: `translateY(${levelTop(1)})` }, { transform: `translateY(${levelTop(0)})` }], { duration: 620 + el.coffees.length * 50, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'backwards' }));
        timers.push(setTimeout(finish, 700 + el.coffees.length * 50));
        return;
      }

      wide = el.scene.clientWidth;
      const g = shape, n = plan.cups.length, total = plan.total, k = wide / g.width; // px for a unit
      /* The dallah: where its handle is, and how far it is turned. At rest the handle is here; over cup i at an angle,
         it is where the beak's tip, turned with it, stands h above that cup's mouth: high enough for the body to clear
         the cups (above), and the same height all through one cup's pour, so the stream keeps its length */
      const grip0 = [g.rest - z.base[0] + z.grip[0], z.ground - z.base[1] + z.grip[1]];
      const reach = (deg) => turn([z.tip[0] - z.grip[0], z.tip[1] - z.grip[1]], deg);
      const held = (i, deg, h = z.above(deg)) => { const r = reach(deg); return [g.x[i] - r[0], z.mouth - h - r[1]]; };
      const base = (q, deg) => { const b = turn([z.base[0] - z.grip[0], z.base[1] - z.grip[1]], deg); return [q[0] + b[0], q[1] + b[1]]; };
      const tf = (q, r) => `translate(${((q[0] - grip0[0]) * k).toFixed(1)}px, ${((q[1] - grip0[1]) * k).toFixed(1)}px) rotate(${r.toFixed(2)}deg)`;
      const frames = [], counter = [], shade = [];
      const at = (t, q, r, easing = 'linear') => {
        const offset = Math.min(1, Math.max(0, t / total));
        frames.push({ offset, transform: tf(q, r), easing });
        counter.push({ offset, transform: `rotate(${(-r).toFixed(2)}deg)`, easing: SLOSH }); // the surface stays level: it turns back as much, a little late
        const b = base(q, r), lift = Math.max(0, z.ground - b[1]); // its shadow stays on the floor: under it, smaller and fainter the higher it is
        shade.push({ offset, transform: `translateX(${((b[0] - g.rest) * k).toFixed(1)}px) scale(${Math.max(0.45, 1 - lift / 150).toFixed(3)})`, opacity: Math.max(0.22, 1 - lift / 110).toFixed(3), easing });
      };
      const HOLD = -core.TILT_HOLD;
      const heights = plan.cups.map((c) => z.above(-c.from)); // the beak's height over each cup while it pours
      const LEAD = 4; // the stream starts a little inside the beak, under the brass, so it never hangs below it
      const high = Math.max(...heights) + LEAD, reachDown = (h) => h + z.lip - z.mouth; // the stream, from the beak to the coffee
      at(0, grip0, 0, 'cubic-bezier(0.4, 0, 0.6, 1)');
      at(90, [grip0[0], grip0[1] + 1.6], 0, 'cubic-bezier(0.3, 0, 0.5, 1)'); // a hair down first, as a hand takes the weight
      at(plan.lift * 0.45, [grip0[0] - 8, grip0[1] - 44], -6, GLIDE); // lifted, and carried over
      /* The stream, the last drop and the dallah's level are one animation each over the whole pour, as the dallah is:
         two animations of one property on one element can't run on the compositor. The stream hangs from the highest
         beak; over each cup it is moved down to that beak and drawn as long as its fall */
      const sx = (i) => ((g.x[i] - g.x[n - 1]) * k).toFixed(1);
      const top = (i) => heights[i] + LEAD; // where cup i's stream starts, over its mouth
      const sy = (i, part = 0) => (((high - top(i)) + reachDown(top(i)) * part) * k).toFixed(1);
      const sl = (i) => reachDown(top(i)) / reachDown(high);
      const stream = [{ offset: 0, transform: `translate(${sx(0)}px, ${sy(0)}px) scale(1, 0)`, opacity: 0 }];
      const flow = (t, i, y, w, h, o = 1, easing = 'linear') => stream.push({ offset: Math.min(1, t / total), transform: `translate(${sx(i)}px, ${y}px) scale(${w}, ${h.toFixed(4)})`, opacity: o, easing });
      const drip = [{ offset: 0, transform: `translate(${sx(0)}px, ${sy(0)}px) scale(0)`, opacity: 0 }];
      const drop = (t, i, y, s, o, easing = 'linear') => drip.push({ offset: Math.min(1, t / total), transform: `translate(${sx(i)}px, ${y}px) scale(${s})`, opacity: o, easing });
      const level = [levelAt(0, 1)];
      el.stream.style.left = el.drip.style.left = `${((g.x[n - 1] / g.width) * 100).toFixed(3)}%`;
      el.stream.style.top = el.drip.style.top = pc(z.mouth - high, z.height);
      el.stream.style.height = pc(reachDown(high), z.height);
      motion.watch(total + 1600);

      plan.cups.forEach((c, i) => {
        const t = c.at, E = plan.each, from = -c.from, to = -c.to, h = heights[i];
        at(t, held(i, HOLD), HOLD, 'cubic-bezier(0.3, 0, 0.4, 1)'); // over the cup, the beak still up
        at(t + E * 0.06, held(i, HOLD + 3), HOLD + 3, 'cubic-bezier(0.5, 0, 0.3, 1)'); // a breath back before it tips
        at(t + E * 0.22, held(i, from - 2.5, h), from - 2.5, 'cubic-bezier(0.3, 0.6, 0.4, 1)'); // tipped, a little past
        at(t + E * 0.3, held(i, from, h), from); // and steadied: the coffee comes
        [0.42, 0.54, 0.66].forEach((s) => { const a = from + (to - from) * (s - 0.3) / 0.42; at(t + E * s, held(i, a, h), a); }); // it tips further as the coffee leaves
        at(t + E * 0.72, held(i, to, h), to, 'cubic-bezier(0.45, 0, 0.55, 1)');
        at(t + E * 0.88, held(i, HOLD), HOLD, IO); // the beak comes up
        // the stream: it falls, flows strong, thins as the beak comes up, breaks; its last drop falls into the cup
        const start = t + E * 0.2, full = t + E * 0.3, thin = t + E * 0.78, gone = t + E * 0.88;
        flow(start - 1, i, sy(i), 1.15, 0, 0);
        flow(start, i, sy(i), 1.15, 0, 1, FALL);
        flow(full, i, sy(i), 1.15, sl(i));
        flow(t + E * 0.62, i, sy(i), 0.95, sl(i), 1, 'ease-in');
        flow(thin, i, sy(i), 0.4, sl(i), 1, FALL);
        flow(gone, i, sy(i, 0.92), 0.35, sl(i) * 0.08, 1);
        flow(gone + 1, i, sy(i, 0.92), 0.35, sl(i) * 0.08, 0);
        drop(gone - 1, i, sy(i), 0, 0);
        drop(gone, i, sy(i, 0.04), 1, 1, FALL);
        drop(t + E * 0.97, i, sy(i, 0.9), 1, 1);
        drop(t + E * 0.97 + 1, i, sy(i, 0.9), 0.2, 0);
        // the coffee rises from when the stream reaches it until the stream stops, and settles; the dallah empties as much
        rise(i, full - E * 0.02, thin - full + E * 0.14);
        ripple(i, t + E * 0.95);
        level.push(levelAt(full / total, c.before), levelAt(thin / total, c.after));
        const a = amount(i);
        if (a) anims.push(a.animate(ROLL_IN, { duration: 280, delay: full + (thin - full) * 0.45, easing: OUT, fill: 'backwards' }));
        if (i < n - 1) { // straightened, the host carries it a little higher to the next guest
          const q = held(i, HOLD), q2 = held(i + 1, HOLD);
          at(t + E + plan.move / 2, [(q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2 - RAISE], HOLD, IO);
        } else {
          at(t + E, held(i, HOLD), HOLD, SPEED); // carried back over the cups, clear of them, and set down in its place
        }
      });
      const last = held(n - 1, HOLD);
      at(total - plan.back * 0.45, [grip0[0] - 10, last[1] - RAISE], -8, LAND);
      at(total - 70, [grip0[0], grip0[1] + 1], 0, 'cubic-bezier(0.3, 0, 0.4, 1)'); // its weight settles
      at(total, grip0, 0);
      flow(total, n - 1, sy(n - 1, 0.92), 0.35, 0, 0);
      drop(total, n - 1, sy(n - 1, 0.9), 0.2, 0);
      level.push(levelAt(1, 0));
      anims.push(el.dallah.animate(frames, { duration: total, fill: 'none' }));
      anims.push(el.tilt.animate(counter, { duration: total, delay: 90, fill: 'both' }));
      anims.push(el.shadow.animate(shade, { duration: total, fill: 'none' }));
      anims.push(el.stream.animate(stream, { duration: total, easing: 'linear' }));
      anims.push(el.drip.animate(drip, { duration: total, easing: 'linear' }));
      anims.push(el.level.animate(level, { duration: total, fill: 'backwards' }));
      steam(total - plan.back * 0.5);
      timers.push(setTimeout(() => { // the pour is over; the steam goes on a moment by itself
        state = 'poured';
        host.classList.remove('is-pouring');
        host.classList.add('is-poured');
      }, total + 20));
      timers.push(setTimeout(finish, total + 1700));
      /* Off screen it doesn't play on: scrolled away, it is simply finished */
      if (typeof IntersectionObserver === 'function') {
        away = new IntersectionObserver((entries) => { if (!entries[entries.length - 1].isIntersecting && state === 'pouring') finish(); });
        away.observe(host);
      }
    }

    /* After the first pour: the cups follow the answer in place. The coffee glides to its new level (the CSS
       transition, 400 ms; new cups fill from the bottom), and each amount that changed rolls into its line */
    function glide(redraw, before) {
      const fresh = redraw || state !== 'poured'; // the cups were empty or new
      clear();
      state = 'poured';
      key = model.key;
      fillTo(model.levels);
      dallahAt(0);
      host.classList.add('is-poured');
      if (again) again.hidden = false;
      if (motion.reduced() || !el.scene.animate) return;
      if (redraw) el.coffees.forEach((c, i) => { const l = model.levels[i] || 0; anims.push(c.animate([{ transform: cupCoffee(0.02), opacity: 0 }, { transform: cupCoffee(l), opacity: l > 0 ? 1 : 0 }], { duration: 340, delay: i * 8, easing: OUT, fill: 'backwards' })); }); // 400 ms at most, eight cups too
      el.labels.forEach((l, i) => {
        const s = amountOf(l);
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
      if (!m.levels) { // no answer (yet): empty cups, the dallah full at rest
        clear();
        state = 'empty';
        key = null;
        fillTo(null);
        dallahAt(1);
        host.classList.remove('is-poured');
        if (again) again.hidden = true;
        return;
      }
      if (state === 'pouring') { if (redraw) finish(); else fillTo(m.levels); return; }
      if (film && (state === 'poured' || pouredBefore())) { finish(); return; } // a film poured this visit: simply its end
      if (state === 'poured' || pouredBefore()) { glide(redraw, before); return; } // poured once already: no second pour unasked
      state = 'waiting';
      fillTo(null);
      dallahAt(1);
      host.classList.remove('is-poured');
      if (film) return; // the film waits for play()
      watchScreen();
      schedule();
    }

    function point(index) {
      el.cups && el.cups.forEach((c, i) => c.classList.toggle('is-pointed', i === index));
      el.labels && el.labels.forEach((l, i) => l.classList.toggle('is-pointed', i === index));
    }

    /* «صبّ مرة ثانية»: the cups are emptied, the dallah filled again, and it pours */
    function replay() {
      if (!model || !model.levels) return;
      clear();
      fillTo(null);
      if (!motion.reduced() && el.level.animate) {
        anims.push(el.level.animate([{ transform: `translateY(${levelTop(0)})` }, { transform: `translateY(${levelTop(1)})` }], { duration: 360, easing: OUT }));
        timers.push(setTimeout(run, 380));
      } else run();
    }
    /** The film (the home page's scene): pour now, unless it was poured this visit or motion is reduced */
    function play() {
      if (!model || !model.levels) return;
      if (pouredBefore() || motion.reduced()) { finish(); return; }
      run();
    }
    if (again) again.addEventListener('click', replay);
    /* A pour is drawn in pixels for the scene's width: if that changes, it is simply finished. A phone's address bar
       coming and going while the page scrolls changes only the height, so the pour goes on */
    window.addEventListener('resize', () => { if (state === 'pouring') { if (el.scene.clientWidth !== wide) finish(); } else if (el.row) fit(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'pouring') finish(); });

    return { show, point, replay, play, finish, get state() { return state; } };
  };
  Gatta.pour.short = short;
  Gatta.pour.markup = markup;
  Gatta.pour.levels = { full: levelTop(1), empty: levelTop(0) }; // the window's two states, as the CSS has them (tests/pour.test.js)

  /* ---- The coffee's art, drawn once before it is needed (DESIGN_SYSTEM.md, Motion, rule 8) ----
     Since round 5.1 the first screen draws no coffee: the finjan first appears in «كيف تشتغل قطّة؟»'s last step and
     the dallah in the calculator. A browser that has never drawn them compiles the graphics card's programs for them
     as they come into view, and the first scroll down stalls there for 0.1 to 0.3 s. So the first time the page is
     still (the hero's film over, nothing touched for 300 ms), copies of both are drawn once, out of sight: fixed in a
     corner of the screen at a thousandth of their colour, as the first scroll will meet them: the cups empty, the dallah
     full. What shows only while it pours is left to the first pour, which draws it first (warm, above). Drawn here too,
     it made this one burst of the card's work longer, and a scroll that begins during the burst waits for its end.
     They go once the frames come steadily again, 600 ms at most. Nothing on the screen changes */
  function warmArt() {
    const scene = document.querySelector('#qc-pour .pour-scene'), small = document.querySelector('.how-done .finjan');
    const column = scene && document.getElementById('qc-pour').parentNode.clientWidth;
    if (!column && !small) return;
    const box = document.createElement('div');
    box.className = 'art-warm';
    box.setAttribute('aria-hidden', 'true');
    box.setAttribute('inert', '');
    if (column) { // the calculator's scene at its own size (its column's width, its classes, its cups), at rest as the first scroll meets it
      box.insertAdjacentHTML('beforeend', `<div class="qc-pour" style="width:${column}px"><div class="pour"></div></div>`);
      box.querySelector('.pour').appendChild(scene.cloneNode(true));
    }
    if (small) { box.insertAdjacentHTML('beforeend', '<p class="how-done"></p>'); box.lastChild.appendChild(small.cloneNode(true)); }
    document.body.appendChild(box);
    let last = 0, n = 0, done = false;
    const end = () => { if (!done) { done = true; box.remove(); } };
    const tick = (now) => { if (done) return; if (n++ > 2 && now - last < 25) { end(); return; } last = now; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    setTimeout(end, 600);
  }
  /* The first moment the page is still: no film playing, the tab in view, and no scroll, wheel, touch, key or press
     for 300 ms */
  function whenStill(then) {
    const hero = document.getElementById('hero'), kinds = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'];
    const filming = () => !!hero && /^(waiting|playing)$/.test(hero.getAttribute('data-film') || '');
    let timer = 0, watch = null;
    const arm = () => { clearTimeout(timer); timer = setTimeout(fire, 300); };
    function fire() {
      if (filming() || document.hidden) return; // the film's end, or the tab's return, arms it again
      kinds.forEach((k) => removeEventListener(k, arm, true));
      document.removeEventListener('visibilitychange', arm);
      if (watch) watch.disconnect();
      then();
    }
    kinds.forEach((k) => addEventListener(k, arm, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', arm);
    if (hero && typeof MutationObserver === 'function') { watch = new MutationObserver(arm); watch.observe(hero, { attributes: true, attributeFilter: ['data-film'] }); }
    arm();
  }
  if (typeof document !== 'undefined' && window.requestAnimationFrame) whenStill(warmArt);
})();
