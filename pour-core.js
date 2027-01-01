/*
 * قطّة / Gatta: the pour's arithmetic (no DOM). pour.js draws it.
 *
 * The dallah starts full and holds exactly what the cups will get. Each cup takes its share out of it. This file works out:
 *   - how high the coffee stands in the dallah's window after each cup, from the volume of its belly (a solid of
 *     revolution, so a centimetre of coffee where the belly is wide holds more than one where it is narrow);
 *   - how far the host has to tip it: the emptier it is, the further;
 *   - how much stands in each finjan: never a full cup, a third of one for the largest share, and the others in
 *     proportion, by the cup's own volume (it is a bowl, narrow at the bottom);
 *   - how long each part of the pour takes: slow enough to watch every cup being poured, and never more than about
 *     10 s, however many cups.
 *
 * Used in the browser as Gatta.pourCore (pour.js) and by the Node tools and tests via require('./pour-core.js')
 * (tools/art.mjs draws the finjan's inside from FINJAN; tests/pour.test.js).
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.Gatta = root.Gatta || {}).pourCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* The dallah's belly, inside, as its window shows it (the picture dallah.webp, tools/dallah.mjs): [y on the screen,
     radius], in the units of the drawing, from the floor of the window up to the full mark; the front of the belly at
     each height stands at that y. The window is low on the belly, where it is widest. Full leaves a strip of the window
     dark above the coffee, so its surface always shows. node tools/dallah.mjs --numbers prints it (tests/pour.test.js). */
  const BELLY = Object.freeze([[245.4, 46.87], [243.4, 47.37], [241.39, 47.67], [239.4, 47.8], [237.4, 47.77], [235.39, 47.6], [233.4, 47.3], [231.39, 46.87], [229.4, 46.33], [227.4, 45.68], [225.39, 44.95], [223.39, 44.14], [221.39, 43.24], [219.39, 42.27], [218.93, 42.03]]);
  const FLOOR = BELLY[0][0];
  const FULL_MARK = BELLY[BELLY.length - 1][0];

  /* The scene is seen from 26° above the floor (the dallah's picture, tools/dallah.mjs, and the finjans, tools/art.mjs):
     from there a third of a cup of coffee, about half the cup's depth, shows over its front rim; from lower, it hides */
  const ELEV = 26;

  /* Tipping: a full dallah pours at 46°; nearly empty, the host has to turn it to 72° (further, round 5.3's long beak
     would hang straight down and lift the body high over the cups) */
  const TILT_FULL = 46;
  const TILT_EMPTY = 72;
  const TILT_HOLD = 30; // over a cup, the beak not yet down: no coffee comes

  /* The finjan's inside, in the units of its drawing (#g-finjan, viewBox 0 0 64 54; tools/art.mjs draws it from this):
     [height over the floor, radius], from the bottom of the bowl up to the inside of the rim. The host never fills a
     cup: a share as large as the largest (level 1) is a third of what the cup holds. */
  const FINJAN = Object.freeze([[5.4, 0], [5.6, 6.2], [6.2, 10.8], [7.4, 14.4], [9.3, 17.7], [12.3, 21.0], [15.8, 23.5], [19.8, 25.4], [24.0, 26.5], [28.2, 27.1], [32.0, 27.4], [34.6, 27.7]]);
  const CUP_SHARE = 1 / 3;

  /* Timing, in ms. Over each cup the host tips the dallah, pours and brings it up again; then carries it to the next.
     From two cups to eight, the pouring stays long enough to watch (1.3 s a cup down to 0.88 s) and the rest tightens:
     from one cup to the next 480 down to 200 ms; lifting it, with the moment before it as the hand takes its weight,
     and carrying it over the first cup 1050 down to 750 ms; carrying it back and setting it down 950 down to 710 ms.
     Two cups take 5.1 s, four 7.6 s, eight 9.9 s: about 10 s at most. One cup, 3.3 s. */
  const MAX_CUPS = 8;
  const EACH = Object.freeze([1300, 880]);
  const MOVE = Object.freeze([480, 200]);
  const LIFT = Object.freeze([1050, 750]);
  const BACK = Object.freeze([950, 710]);

  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const between = (table, x) => { // a table [x, y] with x running one way: y, straight between its points
    for (let i = 1; i < table.length; i++) {
      const [x0, y0] = table[i - 1], [x1, y1] = table[i];
      if ((x - x0) * (x - x1) <= 0 && x0 !== x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return (Math.abs(x - table[0][0]) < Math.abs(x - table[table.length - 1][0]) ? table[0] : table[table.length - 1])[1];
  };
  /* A solid's volume up to each step of its axis, from a start to an end (the trapezoid rule on πr²) */
  function volumes(table, from, to, step) {
    const t = [0], dir = Math.sign(to - from);
    let v = 0;
    for (let x = from; (to - x) * dir > 1e-9; x += step * dir) {
      const next = (to - x) * dir < step ? to : x + step * dir, a = between(table, x), b = between(table, next);
      v += Math.PI * (a * a + b * b) / 2 * Math.abs(next - x);
      t.push(v);
    }
    return t;
  }
  /* Where a volume is reached in such a table: the fraction of the way from its start to its end */
  function reach(t, want) {
    let lo = 0, hi = t.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (t[mid] < want) lo = mid; else hi = mid; }
    const part = (want - t[lo]) / (t[hi] - t[lo] || 1);
    return clamp((lo + part) / (t.length - 1), 0, 1);
  }

  /* The belly from its floor up to y, a table at every 0.1 unit */
  const STEP = 0.1;
  const TABLE = volumes(BELLY, FLOOR, FULL_MARK, STEP);
  const VOLUME = TABLE[TABLE.length - 1];

  /** How high the coffee stands, from the window's floor (0) to the full mark (1), when `fraction` of a full dallah
      is left in it. Not the fraction itself: the belly's width changes with height. */
  function height(fraction) {
    const f = clamp(+fraction || 0, 0, 1);
    if (f === 0) return 0;
    if (f === 1) return 1;
    return reach(TABLE, f * VOLUME);
  }
  /** The same, as the y of the surface in the drawing's units */
  const surfaceY = (fraction) => FLOOR - height(fraction) * (FLOOR - FULL_MARK);

  /** How far the host tips it to pour, in degrees, with `fraction` of a full dallah left in it */
  function tilt(fraction) {
    const f = clamp(+fraction || 0, 0, 1);
    return TILT_FULL + (TILT_EMPTY - TILT_FULL) * Math.pow(1 - f, 0.85);
  }

  /* The finjan from the bottom of its bowl up, a table at every 0.05 unit */
  const CUP_FLOOR = FINJAN[0][0], CUP_RIM = FINJAN[FINJAN.length - 1][0];
  const CUP_TABLE = volumes(FINJAN, CUP_FLOOR, CUP_RIM, 0.05);
  const CUP_VOLUME = CUP_TABLE[CUP_TABLE.length - 1];

  /** The coffee in a finjan for a share `level` of the largest (1: a third of the cup; a little over 1 while it rises
      past its mark and settles): how high its surface stands over the floor and how wide it is, in the drawing's units,
      and the volume it is, as a fraction of the whole cup */
  function cup(level) {
    const l = clamp(+level || 0, 0, 1.5), volume = l * CUP_SHARE;
    const h = CUP_FLOOR + reach(CUP_TABLE, volume * CUP_VOLUME) * (CUP_RIM - CUP_FLOOR);
    return { h, r: between(FINJAN, h), volume };
  }

  /** What is left in the dallah before and after each cup. levels: what each cup gets, as poured (any scale: they are
      shares of what the dallah holds, which is their sum). The last cup empties it. */
  function remaining(levels) {
    const cups = (levels || []).map((l) => Math.max(0, +l || 0));
    const total = cups.reduce((a, b) => a + b, 0);
    const steps = [];
    let left = total;
    cups.forEach((c, i) => {
      const before = total ? left / total : 0;
      left = i === cups.length - 1 ? 0 : Math.max(0, left - c);
      steps.push({ before, after: total ? left / total : 0, share: total ? c / total : 0 });
    });
    return steps;
  }

  /** How long the pour lasts for n cups (n is the cups drawn, eight at most), and how it splits up */
  function timing(n) {
    const cups = clamp(Math.round(+n || 1), 1, MAX_CUPS);
    const k = Math.max(0, cups - 2) / (MAX_CUPS - 2), at = ([a, b]) => Math.round(a + (b - a) * k);
    const each = at(EACH), move = cups > 1 ? at(MOVE) : 0, lift = at(LIFT), back = at(BACK);
    return { cups, total: lift + cups * each + (cups - 1) * move + back, lift, back, move, each };
  }

  /** Everything pour.js needs, cup by cup: when it starts (ms from the start), what is left before and after, the tilt
      while pouring (it tips a little further as the coffee leaves), and the heights of the coffee in the window */
  function plan(levels) {
    const steps = remaining((levels || []).slice(0, MAX_CUPS)); // the cups drawn: the dallah holds what they get
    const tm = timing(steps.length);
    let t = tm.lift;
    return {
      ...tm,
      cups: steps.map((s, i) => {
        const at = t;
        t += tm.each + (i < steps.length - 1 ? tm.move : 0);
        return { ...s, at, from: tilt(s.before), to: tilt(Math.max(s.after, 0)), heightBefore: height(s.before), heightAfter: height(s.after) };
      }),
    };
  }

  return Object.freeze({ ELEV, BELLY, FLOOR, FULL_MARK, TILT_FULL, TILT_EMPTY, TILT_HOLD, FINJAN, CUP_SHARE, MAX_CUPS, EACH, MOVE, LIFT, BACK, height, surfaceY, tilt, cup, remaining, timing, plan });
});
