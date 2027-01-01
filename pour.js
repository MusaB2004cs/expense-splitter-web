/*
 * قطّة / Gatta: the pour, one of the site's signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * The answer as Saudi coffee, served as it is served. The dallah (a picture, dallah.webp: tools/dallah.mjs renders it)
 * starts full, with exactly what the cups will get, and its window shows the coffee inside. The host takes its weight,
 * lifts it by the handle (it leans back a little, heavy) and brings it over the first finjan, the one on the right.
 * Over each cup the beak tips down: the emptier the dallah, the further it has to tip (pour-core.js). The coffee comes
 * in a stream, golden and clear, narrowing as it falls, wavering a little, light running down it; where it meets the
 * coffee in the cup, rings spread, and the coffee rises to that person's share: a third of a cup for the largest, never
 * more, the others in proportion. The beak comes up, the stream thins and breaks, a last drop or two fall, and the
 * coffee sways and settles; a little steam rises from it. In the window the level falls by what left, its surface
 * staying level as the dallah turns. The dallah comes up a little, moves on and tips again. After the last cup it is
 * carried back to its place and set down without a bump, and a wisp of steam leaves its beak. As it tips, its shine stays
 * where the room's light is: the same dallah lit at every 8° of tilt is laid over the picture (FRAME_ART), fetched only
 * as the calculator comes near.
 * It plays by itself once a visit (sessionStorage), the first time an answer appears (when typing has paused and the
 * cups are on screen): the coffee flows a second a cup (0.8 s with eight); 5.25 s for two cups, 8.46 s for four, 10.45 s
 * for eight (pour-core.js); a tap finishes it at once.
 * After that the cups follow the answer in place: the coffee glides to its new level and the changed amounts roll in,
 * within 400 ms. «صبّ مرة ثانية» fills the dallah again and pours again.
 * Reduced motion: the cups are simply poured and the dallah empty. Weak phones (html.is-lite): the cups fill together
 * while the dallah stays where it is and its level falls; no stream, no drops, no steam, no tilt frames. Eight cups at
 * most; more people are «+N».
 *
 * A picture only (aria-hidden): the words under it say all of it. Everything moves by transform and opacity, one
 * animation per element, on HTML boxes, so the compositor runs it even while the page is busy.
 *
 *   const pour = Gatta.pour(host, { again: button, once: 'gattaPoured', film: false });
 *   pour.show({ cups, labels, unit, names, levels, key })   levels null: empty cups, a full dallah, waiting for an answer
 *   pour.point(index)                                 the cup of the person being typed (−1: none)
 *   pour.replay()                                     fill the dallah again and pour
 *   pour.play()                                       (film) pour now, unless it was poured this visit
 *   Gatta.pour.markup(n)                              the scene's HTML for n cups, before any answer
 */
(function () {
  'use strict';
  const Gatta = (window.Gatta = window.Gatta || {});
  const core = Gatta.pourCore;

  /* The scene in its own units: the floor, the cups standing on it, the dallah to their right; all seen from the same
     height above the floor (core.ELEV). Two sizes: the calculator's, and a larger one where the dallah is the star */
  const MAX = 8, EDGE = 34, MORE = 50;
  /* The finjan (#g-finjan, viewBox 0 0 64 54: tools/art.mjs draws it and prints these) at 56 units wide: the middle of
     its foot stands on the floor; its mouth, the inside of the rim, is an ellipse about y = 14; the stream goes into it
     behind the front of the rim */
  const CUP_W = 56, CUP_H = 56 * 54 / 64;
  const CUP = { floor: 45.1, mouth: 14, frontRim: 26.14 };
  /* The dallah, the picture dallah.webp (tools/dallah.mjs renders it and prints these: tests/pour.test.js): its box,
     the middle of its foot, the beak's tip, and the point of the handle the host holds, which it turns about */
  const VIEW = [-24, 56, 222, 210];
  const BASE = [112, 250], TIP = [-22, 112.48], GRIP = [191.3, 148.62];
  const ART = 'dallah.webp?v=ac55aa733b';
  /* Tipped, it is lit as the room lights it then (round 5.3): the same dallah at every FRAME_STEP° of tilt, the light held
     where it stands in the room (tools/dallah.mjs --frames). As the host tips it, the two nearest its angle are laid over
     the upright picture, the nearer the stronger; their edges fade, so the upright one always draws the outline. They
     are fetched only as the calculator comes near the screen (NEAR, a screen's height away) and used once decoded and
     drawn (warm). Until then, and on weak phones or with reduced motion, the upright picture turns as it is */
  const FRAME_STEP = 8;
  const FRAME_ART = ['dallah-8.webp?v=fe45ea7d7a', 'dallah-16.webp?v=526fd34359', 'dallah-24.webp?v=9b66d33a8f', 'dallah-32.webp?v=f3241acca7', 'dallah-40.webp?v=aff5df0200', 'dallah-48.webp?v=e8c519bb40', 'dallah-56.webp?v=a69f6b8fa9', 'dallah-64.webp?v=aa27b35147', 'dallah-72.webp?v=664f97f846'];
  const NEAR = '100% 0px 100% 0px';
  /* Its window (.dallah-window), an ellipse: the coffee's surface stands at core.surfaceY(left), in the drawing's units */
  const WIN = { cx: 112, cy: 230, rx: 22.5, ry: 16.6 };
  const WIN_TOP = WIN.cy - WIN.ry, WIN_H = 2 * WIN.ry;
  /* Poured out, a dallah is never quite dry: the grounds and a little coffee stay at the bottom (DREGS, of what it held
     full), so the window still reads as glass with coffee behind it. They never pour, and the cups share the rest */
  const DREGS = 0.07;
  const levelTop = (left) => ((core.surfaceY(DREGS + left * (1 - DREGS)) - WIN_TOP) / WIN_H * 100).toFixed(2) + '%';
  const DROP = 30; // from the beak's tip down to the cup's mouth, at the least, while pouring
  const RAISE = 6; // carried a little higher from one guest to the next
  /* The dallah's outline (the drawing's units), but for the beak and the top of the spout: whatever the angle, its
     lowest point stays CLEAR above the cups' rims, so the further it is tipped, the closer the beak can come down (at
     the least, DROP). CROWN: its whole outline, whose highest points the scene keeps room for, at rest and lifted */
  const HULL = [[24.8, 160.5], [104.7, 58.4], [119.3, 58.4], [186, 122.1], [188.8, 125.7], [194, 137.8], [195.5, 147.3], [195.2, 154.3], [192.5, 166.4], [188.8, 174.7], [155.3, 234.8], [142.1, 254.9], [134.2, 259.9], [120.1, 263.3], [111, 263.7], [96.4, 262], [84.5, 257], [50.3, 220.8], [40.1, 205.8], [34.3, 193.6]];
  const CROWN = [[-21.2, 107.8], [104.7, 58.4], [119.3, 58.4], [186, 122.1], [188.8, 125.7], [194, 137.8], [195.5, 147.3], [195.2, 154.3], [192.5, 166.4], [188.8, 174.7], [155.3, 234.8], [142.1, 254.9], [134.2, 259.9], [120.1, 263.3], [111, 263.7], [96.4, 262], [84.5, 257], [50.3, 220.8], [42.2, 209.3]];
  const CLEAR = 8;
  const LEAN = 3; // lifted, it leans back a hair under its own weight
  const HOME = -18; // carried back over the cups, coming upright
  const SIZES = { calc: { step: 74, rest: 128, zoom: 0.82 }, hero: { step: 66, rest: 156, zoom: 1.03 } }; // zoom: the drawings, scene units per unit of theirs
  const sizes = {};
  function sizeOf(kind) { // everything about the scene that depends on its size, worked out once
    if (sizes[kind]) return sizes[kind];
    const { step, rest, zoom: scale } = SIZES[kind] || SIZES.calc;
    const at = (p) => [(p[0] - VIEW[0]) * scale, (p[1] - VIEW[1]) * scale];
    const z = { step, rest, scale, box: [VIEW[2] * scale, VIEW[3] * scale], base: at(BASE), grip: at(GRIP), tip: at(TIP) };
    const u = CUP_H / 54, rim = CUP.mouth * u; // a unit of the finjan's drawing; from a cup's top to its mouth
    const rel = (p, deg) => turn([p[0] - GRIP[0], p[1] - GRIP[1]], deg).map((v) => v * scale); // a point of it from the handle, turned
    const low = (deg) => Math.max(...HULL.map((p) => rel(p, deg)[1])); // its lowest point, under the handle
    const crown = (deg) => Math.min(...CROWN.map((p) => rel(p, deg)[1])); // its highest (negative: over the handle)
    z.above = (deg) => Math.max(DROP, low(deg) - rel(TIP, deg)[1] + rim + CLEAR); // how high the beak's tip is held over a cup's mouth, tipped by deg (negative: beak down)
    /* Its heights, from the floor up (negative): held over a cup, upright enough not to pour; carried between two, a
       little higher; lifted from its place, leaning back, no higher than that; carried home over the cups, nearly
       upright, just clear of them; and pouring, tipped further and further. The floor is put far enough down for the
       highest, so nothing leaves the scene */
    const cupTop = -CUP.floor * u, hold = -core.TILT_HOLD;
    const gripY = cupTop + rim - z.above(hold) - rel(TIP, hold)[1];
    const top = gripY + crown(hold) - RAISE;
    const lift = top - crown(LEAN), home = cupTop - CLEAR - low(HOME);
    const pouring = []; // pouring, tipped from core.TILT_FULL to core.TILT_EMPTY: the emptier, the higher the hand
    for (let deg = core.TILT_FULL; deg <= core.TILT_EMPTY + 1e-9; deg += (core.TILT_EMPTY - core.TILT_FULL) / 12) pouring.push(cupTop + rim - z.above(-deg) - rel(TIP, -deg)[1] + crown(-deg));
    const highest = Math.min(top, home + crown(HOME), ...pouring, -(BASE[1] - Math.min(...CROWN.map((p) => p[1]))) * scale);
    z.ground = Math.ceil(6 - highest);
    z.height = z.ground + 16; // under the floor: the fronts of the feet, seen from above, and their shadows
    z.lift = z.ground + lift; // the handle's height, lifted and carried home (from the scene's top)
    z.home = z.ground + home;
    z.cupTop = z.ground + cupTop;
    z.mouth = z.cupTop + rim;
    z.lip = z.cupTop + CUP.frontRim * u; // the front of the rim, where the stream goes in
    return (sizes[kind] = z);
  }
  /* The coffee in a finjan: its surface, an ellipse drawn at a full share (level 1, a third of the cup); any other share
     stands where its volume puts it (core.cup: the cup is a bowl), lower and narrower, seen from the same height */
  const EL = core.ELEV * Math.PI / 180, FULL = core.cup(1);
  const cupCoffee = (level) => {
    const c = core.cup(Math.max(0, Math.min(1.1, level)));
    return `translateY(${((FULL.h - c.h) * Math.cos(EL) / (2 * FULL.r * Math.sin(EL)) * 100).toFixed(2)}%) scale(${(c.r / FULL.r).toFixed(4)})`;
  };
  /* Low in the bowl the coffee is wholly behind the front of the rim: the mouth clips all of it (above(level) < 0), and a
     browser then does not draw it at all. Drawing it the moment it first shows costs the pour a frame, cup after cup
     (round 5.3). So a rising coffee starts at SEEN, clear: drawn, a sliver of it a twentieth of the mouth inside the
     rim, but not seen. It comes into sight as the level passes from FIRST, where it would first show over the rim, to
     SEEN (rise, below). above: how far the far edge of the surface stands over the front of the rim, in heights of the
     mouth (the rim is core.FINJAN's last row) */
  const RIM = core.FINJAN[core.FINJAN.length - 1];
  const above = (level) => { const c = core.cup(level); return ((RIM[1] + c.r) * Math.sin(EL) - (RIM[0] - c.h) * Math.cos(EL)) / (2 * RIM[1] * Math.sin(EL)); };
  const levelAbove = (gap) => { let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (above(m) < gap) lo = m; else hi = m; } return hi; };
  const FIRST = levelAbove(0), SEEN = levelAbove(0.05);

  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const FALL = 'cubic-bezier(0.55, 0, 1, 0.45)'; // what falls gathers speed
  const SPEED = 'cubic-bezier(0.45, 0, 0.7, 0.55)', GLIDE = 'cubic-bezier(0.25, 0.45, 0.35, 1)'; // two halves of one arc
  const LAND = 'cubic-bezier(0.2, 0.5, 0.3, 1)'; // set down without a bump
  const SLOSH = 'cubic-bezier(0.34, 1.32, 0.64, 1)'; // the coffee's surface goes a little past level, and back
  /* An easing as the browser reads a keyframe's (cubic-bezier, the keywords, linear) at progress p: the tilt frames
     follow the dallah's turn (run), so they read its keyframes the same way */
  const KEYWORDS = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
  function eased(easing, p) {
    const m = /^cubic-bezier\(([^)]+)\)$/.exec(easing || ''), [x1, y1, x2, y2] = m ? m[1].split(',').map(Number) : KEYWORDS[easing] || KEYWORDS.linear;
    const bz = (a, b, s) => 3 * a * (1 - s) * (1 - s) * s + 3 * b * (1 - s) * s * s + s * s * s;
    let lo = 0, hi = 1;
    for (let k = 0; k < 24; k++) { const s = (lo + hi) / 2; if (bz(x1, x2, s) < p) lo = s; else hi = s; }
    return bz(y1, y2, (lo + hi) / 2);
  }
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
    return { cups, more: n - cups, x, rest, width: Math.ceil(rest + (VIEW[0] + VIEW[2] - BASE[0]) * z.scale + 6) };
  }

  /* The drawings, as HTML around their pictures. The coffee, in the dallah and in the cups, is boxes, so it can move */
  const dallahHtml = () => `<span class="dallah"><img class="dallah-art" src="${ART}" alt="" width="444" height="420" decoding="async" draggable="false">`
    + '<i class="dallah-window"><i class="dallah-level"><i class="dallah-tilt"><i class="dallah-liquid"></i></i></i></i>' // full, as the CSS has it; empty once .is-poured
    + `<svg viewBox="0 0 ${VIEW[2]} ${VIEW[3]}" focusable="false"><use href="#g-dallah-glass"/></svg><i class="dallah-steam"></i></span>`;
  const finjanHtml = () => '<span class="finjan-art"><svg viewBox="0 0 64 54" focusable="false"><use href="#g-finjan"/></svg>'
    + '<i class="finjan-mouth"><i class="finjan-sway"><i class="finjan-coffee"><i class="finjan-ripple"></i></i></i></i>' // the ripple rides on the coffee, wherever it stands; the sway turns it as it settles
    + '<svg viewBox="0 0 64 54" focusable="false"><use href="#g-finjan-lip"/></svg><i class="finjan-steam"></i></span>';

  /** The scene for n cups, before any answer: empty cups, a full dallah at rest. kind: 'calc' or 'hero' */
  function markup(n, kind = 'calc') {
    const z = sizeOf(kind), g = geometry(n, z), H = z.height;
    const cup = (cx, i) => `<span class="pour-cup" data-i="${i}" style="left:${pc(cx - CUP_W / 2, g.width)};top:${pc(z.cupTop, H)};width:${pc(CUP_W, g.width)};height:${pc(CUP_H, H)}">${finjanHtml()}</span>`;
    const sw = 104 * z.scale, sh = 38 * z.scale; // the dallah's shadow on the floor, round its foot, a little toward the back at the right
    const top = pc(z.mouth - DROP, H);
    return `<div class="pour-scene" style="--w:${g.width};--h:${H}">`
      + `<i class="pour-floor" style="top:${pc(z.ground, H)}"></i>`
      + `<i class="pour-shadow" style="left:${pc(g.rest + 6 * z.scale - sw / 2, g.width)};top:${pc(z.ground + 0.5 * z.scale - sh / 2, H)};width:${pc(sw, g.width)};height:${pc(sh, H)}"></i>`
      + g.x.map(cup).join('')
      + `<i class="pour-stream" style="top:${top};height:${pc(z.lip - z.mouth + DROP, H)}"><i class="pour-flow"><i class="pour-body"></i><i class="pour-glint"></i></i></i>` // over the cups, under the dallah: pour.js moves it to the beak
      + `<i class="pour-drip" style="top:${top}"></i><i class="pour-drip" style="top:${top}"></i>`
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
    let frameImgs = null, framesReady = false, framesWarm = false, near = null; // the tilt frames (FRAME_ART)

    /* ---- Drawing ---- */
    function draw(n) {
      const g = geometry(n, z);
      shape = { n, ...g };
      const kept = host.querySelector('.pour-scene');
      if (!kept || kept.querySelectorAll('.pour-cup').length !== g.cups || !!kept.querySelector('.pour-more') !== g.more > 0) host.innerHTML = markup(n, kind); // index.html may have drawn it already
      const drips = host.querySelectorAll('.pour-drip');
      el = {
        scene: host.querySelector('.pour-scene'),
        dallah: host.querySelector('.pour-dallah'),
        level: host.querySelector('.dallah-level'),
        tilt: host.querySelector('.dallah-tilt'),
        vapour: host.querySelector('.dallah-steam'),
        shadow: host.querySelector('.pour-shadow'),
        stream: host.querySelector('.pour-stream'),
        flow: host.querySelector('.pour-flow'),
        glint: host.querySelector('.pour-glint'),
        drip: drips[0],
        drip2: drips[1],
        cups: [...host.querySelectorAll('.pour-cup')],
        sways: [...host.querySelectorAll('.finjan-sway')],
        coffees: [...host.querySelectorAll('.finjan-coffee')],
        ripples: [...host.querySelectorAll('.finjan-ripple')],
        steams: [...host.querySelectorAll('.finjan-steam')],
        labels: [...host.querySelectorAll('.pour-label[data-i]')], // a cup's own
        row: host.querySelector('.pour-labels'),
      };
      el.scene.addEventListener('pointerdown', () => { if (state === 'pouring') finish(); });
      if (framesReady) { placeFrames(); framesWarm = false; } // new layers for them: drawn again before they are used
      watchNear();
    }

    /* ---- The tilt frames (FRAME_ART): fetched once the calculator is near, decoded, then laid over the picture ---- */
    function watchNear() {
      if (near || frameImgs) return;
      if (typeof IntersectionObserver !== 'function') { loadFrames(); return; }
      near = new IntersectionObserver((entries) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        near.disconnect();
        near = null;
        loadFrames();
      }, { rootMargin: NEAR });
      near.observe(host);
    }
    function loadFrames() {
      if (frameImgs || motion.lite() || motion.reduced() || !el.scene || !el.scene.animate) return;
      frameImgs = FRAME_ART.map((src) => {
        const img = new Image(444, 420);
        img.className = 'dallah-frame';
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;
        img.src = src;
        return img;
      });
      Promise.all(frameImgs.map((img) => img.decode())).then(() => {
        framesReady = true;
        host.dataset.frames = 'ready';
        placeFrames();
      }, () => { /* one didn't come: the upright picture goes on turning as it is */ });
    }
    function placeFrames() {
      const art = el.dallah && el.dallah.querySelector('.dallah-art');
      if (art && art.nextElementSibling !== frameImgs[0]) art.after(...frameImgs);
      el.frames = frameImgs;
    }

    const amountOf = (l) => l && l.querySelector(':scope > span'); // a label's amount (its name is a <b>)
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
      if (fixedLabels) { requestAnimationFrame(fit); return; } // index.html wrote them
      el.labels.forEach((l, i) => { // whose cup (the whole name in its title: a long one ends in «…»), over what they pay
        const name = m.names && m.names[i] ? `<b title="${esc(m.names[i])}">${esc(m.names[i])}</b>` : '';
        const text = m.labels && m.labels[i] ? `<span>${esc(m.labels[i])}${m.unit ? `<i class="pour-unit">\u00a0${esc(m.unit)}</i>` : ''}</span>` : '';
        l.innerHTML = name + text;
      });
      el.row.classList.toggle('has-names', !!(m.names && m.names.some(Boolean)));
      requestAnimationFrame(fit);
    }
    /* The labels fit under their cups: measured, not guessed, and always drawn in full first (a hidden row measures
       nothing). In one line under the cups while they fit there; if not, a size smaller (is-small); if not, every other
       label a line lower, with two cups' room each (is-stagger), then a size smaller; then the amounts without «ر.س»
       (is-bare). A name longer than its room ends in «…». Past all that (six-figure amounts for eight cups on a phone)
       they give way to the words under the cups */
    const FITS = [[], ['is-small'], ['is-stagger'], ['is-stagger', 'is-small'], ['is-stagger', 'is-small', 'is-bare']];
    const FIT_ALL = ['is-small', 'is-stagger', 'is-bare', 'is-tight'];
    const GAP = 8; // px at least between two labels side by side
    function fit() {
      if (!el.row || !el.labels.length) return;
      host.classList.remove(...FIT_ALL); // measured as drawn (is-tight hides the row: it measures nothing)
      const W = el.row.clientWidth, slot = W * z.step / shape.width; // from one cup to the next, in px
      if (!W) return;
      const hb = host.getBoundingClientRect(), rb = el.row.getBoundingClientRect(), k = W / (rb.width || W); // a label may use the room
      const lo = Math.min(0, (hb.left - rb.left) * k), hi = Math.max(W, (hb.right - rb.left) * k); // beside the row, to the host's sides
      for (const step of FITS) {
        host.classList.remove(...FIT_ALL);
        host.classList.add(...step);
        if (place(W, lo, hi, slot, step.includes('is-stagger'))) return;
      }
      host.classList.remove(...FIT_ALL);
      host.classList.add('is-tight');
    }
    /* A name has the room between its neighbours in its line (apart: 1 cup, or 2 staggered), an amount a little more.
       The labels of a line sit as near their cups as they can while GAP apart and inside lo..hi, the host's sides (on a
       wide screen the scene keeps to one side, and a label may use the room beside it): core.spread. They fit if no
       amount is cut, a name has room for a few letters, and no label moves more than 0.4 of a cup's step from its cup.
       Staggered, the row is two labels deep */
    function place(W, lo, hi, slot, stagger) {
      const apart = stagger ? 2 : 1, first = el.labels[0];
      el.row.style.setProperty('--name-room', `${(apart * slot - GAP).toFixed(1)}px`);
      el.row.style.setProperty('--room', `${((apart + 0.4) * slot - GAP).toFixed(1)}px`);
      const em = parseFloat(getComputedStyle(first.querySelector('b') || first).fontSize) || 16;
      if (apart * slot - GAP < 2.6 * em || el.labels.some((l) => { const a = amountOf(l); return a && a.scrollWidth > a.clientWidth + 0.5; })) return false;
      const w = el.labels.map((l) => l.offsetWidth), want = el.labels.map((_, i) => shape.x[i] / shape.width * W), at = want.slice();
      for (let r = 0; r < apart; r++) {
        const line = want.map((_, i) => i).filter((i) => i % apart === r).sort((a, b) => want[a] - want[b]); // left to right
        const got = core.spread(line.map((i) => want[i]), line.map((i) => w[i]), lo, hi, GAP);
        if (!got) return false;
        line.forEach((i, j) => { at[i] = got[j]; });
        if (line.some((i) => Math.abs(at[i] - want[i]) > 0.4 * slot)) return false;
      }
      el.labels.forEach((l, i) => { l.style.left = `${at[i].toFixed(1)}px`; });
      const lift = Math.max(...el.labels.map((l) => l.offsetHeight));
      el.row.style.setProperty('--lift', `${lift}px`);
      el.row.style.height = `${apart * lift}px`;
      return true;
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
       the stream and its drops, the ripples and the steam are clear, so they have never been drawn: a fresh browser
       would compile the graphics card's programs for them as they first appear, and lose the pour's first tenth of a
       second. So they are drawn once first, out of sight (a thousandth of their colour, each on its own layer, the
       stream's insides too: .is-warming), the coffee at a full share: at an empty cup's level it is not drawn at all,
       which cost a brand-new browser's first pour three or four frames (round 5.3). The pour starts when the frames come
       steadily again (two in a row under 25 ms apart), 300 ms at most. Whatever changes meanwhile (a new answer, a
       redraw, the pour finished) has the last word */
    let warmed = false;
    function warm() {
      warmed = true;
      const lit = framesReady && el.frames ? el.frames : []; // the tilt frames too, once in: each drawn once before it is used
      const parts = [el.stream, el.drip, el.drip2, el.vapour, ...el.coffees, ...el.ripples, ...el.steams, ...lit].filter(Boolean);
      if (lit.length) framesWarm = true;
      const cups = el.coffees.slice(), was = parts.map((p) => p.style.opacity), shapes = cups.map((c) => c.style.transform), from = state, of = model;
      host.classList.add('is-warming');
      parts.forEach((p) => { p.style.opacity = '0.001'; });
      cups.forEach((c) => { c.style.transform = 'none'; });
      let last = 0, n = 0, done = false;
      const go = () => {
        if (done) return;
        done = true;
        parts.forEach((p, i) => { if (p.style.opacity === '0.001') p.style.opacity = was[i]; });
        cups.forEach((c, i) => { if (c.style.transform === 'none') c.style.transform = shapes[i]; });
        if (cups[0]) void getComputedStyle(cups[0]).transform; // given back while .is-warming still holds their transitions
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
      if (!warmed || (framesReady && !framesWarm)) { warm(); return; }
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
      /* The coffee rises as it is poured: its volume grows with the time (the stream is steady), so in the narrow bottom
         of the bowl the surface climbs quickly and then slower; it goes a hair past its mark and settles. Its level grows
         in a straight line to flowing (at(level): when); under SEEN it stands at SEEN, coming into sight between FIRST
         and SEEN, as it would over the rim (above) */
      const rise = (i, delay, duration, flowing = 0.78) => {
        const l = levels[i], at = (level) => level / l * flowing, hidden = cupCoffee(SEEN);
        const frames = [{ transform: hidden, opacity: 0, offset: 0 }];
        if (l > FIRST) frames.push({ transform: hidden, opacity: 0, offset: at(FIRST) });
        if (l > SEEN) frames.push({ transform: hidden, opacity: 1, offset: at(SEEN) }, ...[0.12, 0.3, 0.52, 0.76].filter((s) => l * s > SEEN).map((s) => ({ transform: cupCoffee(l * s), opacity: 1, offset: s * flowing })));
        anims.push(el.coffees[i].animate([
          ...frames,
          { transform: cupCoffee(l), opacity: l > FIRST ? 1 : 0, offset: flowing },
          { transform: cupCoffee(l * 1.04), opacity: 1, offset: flowing + (1 - flowing) * 0.4, easing: 'ease-in-out' },
          { transform: cupCoffee(l), opacity: 1, offset: 1 },
        ], { duration, delay, easing: 'linear', fill: 'backwards' }));
      };
      const levelAt = (offset, left, easing = 'linear') => ({ offset, transform: `translateY(${levelTop(left)})`, easing });

      if (motion.lite()) { // weak phones: the cups fill together, the dallah stays put and empties; only the shares come up
        el.coffees.forEach((c, i) => rise(i, 60 + i * 50, 560, 0.7));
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
      const frames = [], counter = [], shade = [], turns = [];
      const at = (t, q, r, easing = 'linear') => {
        const offset = Math.min(1, Math.max(0, t / total));
        frames.push({ offset, transform: tf(q, r), easing });
        turns.push({ t: offset * total, r, easing }); // its angle, for the tilt frames
        counter.push({ offset, transform: `rotate(${(-r).toFixed(2)}deg)`, easing: SLOSH }); // the surface stays level: it turns back as much, a little late
        const b = base(q, r), lift = Math.max(0, z.ground - b[1]); // its shadow stays on the floor: under it, smaller and fainter the higher it is
        shade.push({ offset, transform: `translateX(${((b[0] - g.rest) * k).toFixed(1)}px) scale(${Math.max(0.45, 1 - lift / 150).toFixed(3)})`, opacity: Math.max(0.2, 1 - lift / 100).toFixed(3), easing });
      };
      const HOLD = -core.TILT_HOLD;
      const heights = plan.cups.map((c) => Math.max(z.above(-c.from), z.above(-c.to))); // the beak's height over each cup while it pours
      const LEAD = 4; // the stream starts a little inside the beak, under the brass, so it never hangs below it
      const high = Math.max(...heights) + LEAD, reachDown = (h) => h + z.lip - z.mouth; // the stream, from the beak to the front of the rim
      motion.watch(total + 2000);

      /* 1. The host takes its weight (a hair down), lifts it, leaning back a little, and brings it over the first cup */
      const first = held(0, HOLD);
      at(0, grip0, 0, 'cubic-bezier(0.4, 0, 0.6, 1)');
      at(150, [grip0[0], grip0[1] + 1.8], -0.6, 'cubic-bezier(0.3, 0, 0.3, 1)');
      at(plan.lift * 0.5, [grip0[0] + (first[0] - grip0[0]) * 0.32, z.lift], LEAN, GLIDE);
      /* The stream, its drops, the dallah's level, each cup's coffee: one animation each over the whole pour, as the
         dallah is: two animations of one property on one element can't run on the compositor. The stream hangs from the
         highest beak; over each cup it is moved to that beak and drawn as long as its fall */
      const sx = (i) => ((g.x[i] - g.x[n - 1]) * k).toFixed(1);
      const top = (i) => heights[i] + LEAD; // where cup i's stream starts, over its mouth
      const sy = (i, part = 0) => (((high - top(i)) + reachDown(top(i)) * part) * k).toFixed(1);
      const sl = (i) => reachDown(top(i)) / reachDown(high);
      const stream = [{ offset: 0, transform: `translate(${sx(0)}px, ${sy(0)}px) scale(1, 0)`, opacity: 0 }];
      const flow = (t, i, y, w, h, o = 1, easing = 'linear') => stream.push({ offset: Math.min(1, t / total), transform: `translate(${sx(i)}px, ${y}px) scale(${w}, ${h.toFixed(4)})`, opacity: o, easing });
      const drips = [[{ offset: 0, transform: `translate(${sx(0)}px, ${sy(0)}px) scale(0)`, opacity: 0 }], [{ offset: 0, transform: `translate(${sx(0)}px, ${sy(0)}px) scale(0)`, opacity: 0 }]];
      const drop = (d, t, i, y, s, o, easing = 'linear') => drips[d].push({ offset: Math.min(1, t / total), transform: `translate(${sx(i)}px, ${y}px) scale(${s})`, opacity: o, easing });
      const level = [levelAt(0, 1)];
      el.stream.style.left = el.drip.style.left = el.drip2.style.left = `${((g.x[n - 1] / g.width) * 100).toFixed(3)}%`;
      el.stream.style.top = el.drip.style.top = el.drip2.style.top = pc(z.mouth - high, z.height);
      el.stream.style.height = pc(reachDown(high), z.height);

      plan.cups.forEach((c, i) => {
        const t = c.at, from = -c.from, to = -c.to, h = heights[i];
        /* 2. Over the cup the beak tips down and the coffee comes (plan.flow, from start to brk); the dallah tips further
           as it empties (from, to); the beak starts up, the stream thins and breaks, and the dallah comes up to its full
           height (up), not yet upright */
        const start = c.start, brk = c.brk, full = start + 100, thin = brk - 60, gone = brk + 70, up = brk + plan.rise;
        at(t, held(i, HOLD), HOLD, i ? 'cubic-bezier(0.4, 0, 0.5, 1)' : 'cubic-bezier(0.3, 0, 0.4, 1)');
        at(start, held(i, from, h), from, 'cubic-bezier(0.45, 0, 0.35, 1)');
        [0.25, 0.5, 0.75].forEach((s) => { const a = from + (to - from) * s; at(start + (thin - start) * s, held(i, a, h), a); });
        at(thin, held(i, to, h), to, 'cubic-bezier(0.5, 0, 0.4, 1)');
        at(up, held(i, HOLD), HOLD, 'cubic-bezier(0.3, 0, 0.35, 1)'); // up to its full height: held lower, its foot could touch the cups on its right
        // the stream: it falls, flows, wavering (.pour-flow), narrows as the beak starts up and breaks before the beak
        // has moved away from it; a drop or two follow
        flow(start - 1, i, sy(i), 1.15, 0, 0);
        flow(start, i, sy(i), 1.15, 0, 1, FALL);
        flow(full, i, sy(i), 1.12, sl(i));
        flow(start + (thin - start) * 0.45, i, sy(i), 1, sl(i));
        flow(thin, i, sy(i), 0.94, sl(i), 1, 'ease-in');
        flow(brk, i, sy(i), 0.4, sl(i), 1, FALL);
        flow(gone, i, sy(i, 0.9), 0.34, sl(i) * 0.1, 1);
        flow(gone + 1, i, sy(i, 0.9), 0.34, sl(i) * 0.1, 0);
        [[0, brk + 30, 1, 170], [1, brk + 150, 0.72, 165]].forEach(([d, t0, s, fall]) => {
          drop(d, t0 - 1, i, sy(i, 0.02), 0, 0);
          drop(d, t0, i, sy(i, 0.02), s, 1, FALL);
          drop(d, t0 + fall, i, sy(i, 0.97), s, 1);
          drop(d, t0 + fall + 1, i, sy(i, 0.97), s * 0.3, 0);
        });
        // in the cup: the coffee rises while the stream flows, rings spread where it lands, the last drops make the
        // last of them; then the surface sways and settles, and a little steam leaves it
        rise(i, full - 20, thin - full + 380, (thin - full + 20) / (thin - full + 380));
        const ring = 330, rings = Math.max(1, Math.round((brk + 340 - full) / ring));
        anims.push(el.ripples[i].animate([{ transform: 'scale(0.22)', opacity: 0 }, { transform: 'scale(0.38)', opacity: 0.8, offset: 0.14 }, { transform: 'scale(1)', opacity: 0 }], { duration: (brk + 340 - full) / rings, delay: full, iterations: rings, easing: OUT }));
        anims.push(el.sways[i].animate([{ transform: 'none' }, { transform: 'rotate(2.2deg)', offset: 0.15 }, { transform: 'rotate(-1.6deg)', offset: 0.37 }, { transform: 'rotate(0.9deg)', offset: 0.59 }, { transform: 'rotate(-0.4deg)', offset: 0.8 }, { transform: 'none' }], { duration: 1150, delay: thin + 60, easing: 'ease-in-out' }));
        anims.push(el.steams[i].animate([
          { transform: 'translate(0, 14%) scale(0.7, 0.55)', opacity: 0 },
          { transform: 'translate(-5%, -6%) scale(0.9, 0.85)', opacity: 0.6, offset: 0.3 },
          { transform: 'translate(6%, -32%) scale(1.05, 1.2) skewX(-7deg)', opacity: 0.32, offset: 0.64 },
          { transform: 'translate(-3%, -58%) scale(1.15, 1.45) skewX(5deg)', opacity: 0 },
        ], { duration: 2100, delay: gone + 180 + i * 40, easing: 'cubic-bezier(0.3, 0.2, 0.4, 1)', fill: 'backwards' }));
        level.push(levelAt((full + 20) / total, c.before), levelAt(thin / total, c.after));
        const a = amount(i);
        if (a) anims.push(a.animate(ROLL_IN, { duration: 300, delay: full + (thin - full) * 0.45, easing: OUT, fill: 'backwards' }));
        /* 3. Upright again, the host carries it a little higher to the next guest; after the last, back over the cups,
           clear of them, to its place */
        if (i < n - 1) {
          const q = held(i, HOLD), q2 = held(i + 1, HOLD);
          at((up + plan.cups[i + 1].at) / 2, [(q[0] + q2[0]) / 2, q[1] - RAISE], HOLD, IO);
        } else {
          at(up + 60, held(i, HOLD), HOLD, SPEED);
        }
      });
      /* 4. Set down without a bump; its weight settles */
      at(total - plan.back * 0.42, [grip0[0] - 10, z.home], HOME, LAND);
      at(total - 90, [grip0[0], grip0[1] + 1.2], 0, 'cubic-bezier(0.3, 0, 0.4, 1)');
      at(total, grip0, 0);
      flow(total, n - 1, sy(n - 1, 0.9), 0.34, 0, 0);
      drips.forEach((d, j) => drop(j, total, n - 1, sy(n - 1, 0.97), 0.2, 0));
      level.push(levelAt(1, 0));
      anims.push(el.dallah.animate(frames, { duration: total, fill: 'none' }));
      /* The tilt frames, once in and drawn: each follows the dallah's angle, read off its keyframes every 10 ms. Frame j
         (tipped (j + 1) × FRAME_STEP°) comes in over the one before as the dallah tips from j × FRAME_STEP°, shows whole
         while the next comes in over it, and goes half a step after that one is whole, hidden under it (between two
         readings the browser goes straight from one to the next: a frame going at once would show through for 10 ms).
         One animation of its opacity each, over the whole pour; the points on a straight line between two others are
         left out */
      if (framesReady && framesWarm && el.frames) {
        const last = el.frames.length - 1;
        const op = (j, T) => { const lo = j * FRAME_STEP, top = lo + FRAME_STEP; return T <= lo ? 0 : T < top ? (T - lo) / FRAME_STEP : T <= top + 1.5 * FRAME_STEP || j === last ? 1 : 0; };
        const pts = el.frames.map(() => []);
        for (let t = 0, k = 0; ; t = Math.min(total, t + 10)) {
          while (k < turns.length - 2 && turns[k + 1].t <= t) k++;
          const a = turns[k], b = turns[k + 1], span = b.t - a.t, p = span > 0 ? Math.min(1, Math.max(0, (t - a.t) / span)) : 1;
          const T = -(a.r + (b.r - a.r) * eased(a.easing, p)); // degrees tipped toward the cups
          pts.forEach((list, j) => list.push([t, op(j, T)]));
          if (t >= total) break;
        }
        el.frames.forEach((img, j) => {
          const list = pts[j], kept = [list[0]];
          for (let q = 1; q < list.length - 1; q++) {
            const [t0, v0] = kept[kept.length - 1], [t1, v1] = list[q + 1];
            if (Math.abs(list[q][1] - (v0 + (v1 - v0) * (list[q][0] - t0) / (t1 - t0))) > 0.004) kept.push(list[q]);
          }
          kept.push(list[list.length - 1]);
          if (kept.some(([, v]) => v > 0)) anims.push(img.animate(kept.map(([t, v]) => ({ offset: t / total, opacity: +v.toFixed(3) })), { duration: total, fill: 'none' }));
        });
      }
      anims.push(el.tilt.animate(counter, { duration: total, delay: 90, fill: 'both' }));
      anims.push(el.shadow.animate(shade, { duration: total, fill: 'none' }));
      anims.push(el.stream.animate(stream, { duration: total, easing: 'linear' }));
      anims.push(el.drip.animate(drips[0], { duration: total, easing: 'linear' }));
      anims.push(el.drip2.animate(drips[1], { duration: total, easing: 'linear' }));
      anims.push(el.level.animate(level, { duration: total, fill: 'backwards' }));
      /* the stream's liquid: it wavers a little, and light runs down it */
      anims.push(el.flow.animate([{ transform: 'none' }, { transform: 'skewX(1.5deg)', offset: 0.27 }, { transform: 'skewX(-1.1deg)', offset: 0.6 }, { transform: 'skewX(0.6deg)', offset: 0.84 }, { transform: 'none' }], { duration: 470, iterations: Math.ceil(total / 470), easing: 'ease-in-out' }));
      anims.push(el.glint.animate([{ transform: 'none' }, { transform: 'translateY(25%)' }], { duration: 260, iterations: Math.ceil(total / 260) }));
      /* a wisp of steam from the beak: as it is lifted, and once it is set down again */
      const V = total + 1700;
      anims.push(el.vapour.animate([
        { transform: 'translate(0, 10%) scale(0.7)', opacity: 0, offset: 0 },
        { transform: 'translate(-6%, -20%) scale(0.95)', opacity: 0.45, offset: 240 / V },
        { transform: 'translate(4%, -52%) scale(1.15)', opacity: 0, offset: 760 / V },
        { transform: 'translate(0, 10%) scale(0.7)', opacity: 0, offset: (total + 80) / V },
        { transform: 'translate(-5%, -18%) scale(0.95)', opacity: 0.5, offset: (total + 560) / V },
        { transform: 'translate(5%, -40%) scale(1.1) skewX(-6deg)', opacity: 0.28, offset: (total + 1100) / V },
        { transform: 'translate(-2%, -62%) scale(1.25) skewX(4deg)', opacity: 0, offset: 1 },
      ], { duration: V, easing: 'cubic-bezier(0.3, 0.2, 0.4, 1)' }));
      timers.push(setTimeout(() => { // the pour is over; the steam goes on a moment by itself
        state = 'poured';
        host.classList.remove('is-pouring');
        host.classList.add('is-poured');
      }, total + 20));
      timers.push(setTimeout(finish, total + 1800));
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
      if (redraw) el.coffees.forEach((c, i) => { const l = model.levels[i] || 0; anims.push(c.animate([{ transform: cupCoffee(SEEN), opacity: 0 }, { transform: cupCoffee(l), opacity: l > 0 ? 1 : 0 }], { duration: 340, delay: i * 8, easing: OUT, fill: 'backwards' })); }); // 400 ms at most, eight cups too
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
    /** The film: pour now, unless it was poured this visit or motion is reduced */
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
  Gatta.pour.art = { VIEW, BASE, TIP, GRIP, WIN, HULL, CROWN, CUP, ART, FRAME_ART, FRAME_STEP }; // the numbers taken from the drawings (tests/pour.test.js)
  Gatta.pour.seen = { first: FIRST, start: SEEN }; // where a rising coffee would first show, and where it starts (tests/pour.test.js)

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
