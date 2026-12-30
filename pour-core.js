/*
 * قطّة / Gatta: the pour's arithmetic (no DOM). pour.js draws it.
 *
 * The dallah starts full and holds exactly what the cups will get. Each cup takes its share out of it. This file works out:
 *   - how high the coffee stands in the dallah's window after each cup, from the volume of its belly (a solid of
 *     revolution, so a centimetre of coffee in the wide middle holds more than one near the floor);
 *   - how far the host has to tip it: the emptier it is, the further;
 *   - how long each part of the pour takes, so four cups or eight, it lasts 3.5 to 4.5 s and never drags.
 *
 * Used in the browser as Gatta.pourCore (pour.js) and by the Node tests via require('./pour-core.js')
 * (tests/pour.test.js).
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.Gatta = root.Gatta || {}).pourCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* The dallah's belly, inside, in the units of its drawing (#g-dallah in index.html): [y, radius] from the floor of
     the window up to the full mark. The window shows this part of it; full leaves a strip of the window dark above
     the coffee, so its surface always shows. */
  const BELLY = Object.freeze([[234.6, 38], [233, 39.2], [230, 41.5], [226.5, 43.1], [223, 43.9], [219.5, 44], [216, 43.5], [212, 42.3], [208, 40.9], [204.5, 39]]);
  const FLOOR = BELLY[0][0];
  const FULL_MARK = BELLY[BELLY.length - 1][0];

  /* Tipping: a full dallah pours at 46°; nearly empty, the host has to turn it to 84° */
  const TILT_FULL = 46;
  const TILT_EMPTY = 84;
  const TILT_HOLD = 30; // over a cup, the beak not yet down: no coffee comes

  /* Timing, in ms: the whole pour lasts from 3.5 s (two cups) to 4.5 s (eight cups, the most drawn) */
  const MAX_CUPS = 8;
  const SHORTEST = 3500;
  const LONGEST = 4500;
  const LIFT = 620; // the host lifts the dallah and carries it over the first cup
  const BACK = 620; // and, at the end, carries it back and sets it down
  const MOVE_MAX = 300; // from one cup to the next, at most

  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  /* The volume of the belly from its floor up to y, a table at every 0.1 unit (the trapezoid rule on πr²) */
  const STEP = 0.1;
  const radiusAt = (y) => {
    for (let i = 1; i < BELLY.length; i++) {
      const [y0, r0] = BELLY[i - 1], [y1, r1] = BELLY[i];
      if (y <= y0 && y >= y1) return r0 + (r1 - r0) * (y0 - y) / (y0 - y1);
    }
    return y > FLOOR ? BELLY[0][1] : BELLY[BELLY.length - 1][1];
  };
  const TABLE = (() => {
    const t = [0];
    let v = 0;
    for (let y = FLOOR; y > FULL_MARK + 1e-9; y -= STEP) {
      const a = radiusAt(y), b = radiusAt(Math.max(FULL_MARK, y - STEP));
      v += Math.PI * (a * a + b * b) / 2 * Math.min(STEP, y - FULL_MARK);
      t.push(v);
    }
    return t;
  })();
  const VOLUME = TABLE[TABLE.length - 1];

  /** How high the coffee stands, from the window's floor (0) to the full mark (1), when `fraction` of a full dallah
      is left in it. Not the fraction itself: the belly is wider in the middle. */
  function height(fraction) {
    const f = clamp(+fraction || 0, 0, 1);
    if (f === 0) return 0;
    if (f === 1) return 1;
    const want = f * VOLUME;
    let lo = 0, hi = TABLE.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (TABLE[mid] < want) lo = mid; else hi = mid; }
    const part = (want - TABLE[lo]) / (TABLE[hi] - TABLE[lo] || 1);
    return clamp((lo + part) * STEP / (FLOOR - FULL_MARK), 0, 1);
  }
  /** The same, as the y of the surface in the drawing's units */
  const surfaceY = (fraction) => FLOOR - height(fraction) * (FLOOR - FULL_MARK);

  /** How far the host tips it to pour, in degrees, with `fraction` of a full dallah left in it */
  function tilt(fraction) {
    const f = clamp(+fraction || 0, 0, 1);
    return TILT_FULL + (TILT_EMPTY - TILT_FULL) * Math.pow(1 - f, 0.85);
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
    const total = Math.round(cups <= 2 ? SHORTEST : SHORTEST + (LONGEST - SHORTEST) * (cups - 2) / (MAX_CUPS - 2));
    const between = total - LIFT - BACK; // the pours and the moves from cup to cup
    const move = cups > 1 ? Math.min(MOVE_MAX, 0.3 * between / cups) : 0;
    const each = (between - (cups - 1) * move) / cups;
    return { cups, total, lift: LIFT, back: BACK, move, each };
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

  return Object.freeze({ BELLY, FLOOR, FULL_MARK, TILT_FULL, TILT_EMPTY, TILT_HOLD, MAX_CUPS, SHORTEST, LONGEST, height, surfaceY, tilt, remaining, timing, plan });
});
