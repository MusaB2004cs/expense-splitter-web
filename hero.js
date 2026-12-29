/*
 * قطّة / Gatta — the hero sum, one of the site's three signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * What each one paid runs together into one gold sum on one gold rule; the rule breaks into four equal pieces and
 * four equal shares land on them. About 2.3 s, once a visit, when the intro has landed (or at once when it has
 * already played this session), and only while the poster is on screen. Reduced motion, or a phone on the flat
 * version: the amounts simply fade into the shares.
 *
 * The finished poster is drawn by index.html, so without this file it simply reads that way. The inline script after
 * the poster sets .is-before (the amounts paid) as it is parsed, and takes it off again if this file never arrives.
 */
(function () {
  'use strict';
  const root = document.documentElement;
  const sum = document.getElementById('hero-sum');
  const Gatta = (window.Gatta = window.Gatta || {});
  if (!sum) return;
  const motion = Gatta.motion || { reduced: () => false, lite: () => false, inView: (el, fn) => fn(), watch() {}, ease: {} };
  sum.setAttribute('data-sum', ''); // taken over: the inline fallback leaves it alone

  const stage = sum.querySelector('.sum-stage');
  const total = sum.querySelector('.sum-total');
  const paid = [...sum.querySelectorAll('.sum-paid')];
  const shares = [...sum.querySelectorAll('.sum-share')];
  const segs = [...sum.querySelectorAll('.sum-seg')];
  const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)', IO = 'cubic-bezier(0.65, 0, 0.35, 1)', GATHER = 'cubic-bezier(0.55, 0, 0.75, 0.2)';
  const centre = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const toward = (el, [cx, cy], s) => { const [x, y] = centre(el); return `translate(${(cx - x).toFixed(1)}px, ${(cy - y).toFixed(1)}px) scale(${s})`; };

  let done = false;
  function finish() { // the poster as index.html draws it
    done = true;
    sum.classList.remove('is-before');
  }

  /* Reduced motion and the flat version: nothing travels, the figures cross-fade (index.html, .sum-paid/.sum-share) */
  function calm() {
    if (done) return;
    finish();
  }

  function run() {
    if (done) return;
    if (!stage.animate || motion.reduced() || motion.lite()) { calm(); return; }
    done = true;
    motion.watch(2400);
    // the middle is measured again at each step, in the same frame as the figures: a scroll in between can't skew it
    let mid = centre(stage);
    const gap = parseFloat(getComputedStyle(stage).columnGap) || 24;
    // joined, each piece also covers half the gap on either side of it, and the four read as one rule
    const joined = (s) => `scaleX(${(1 + (gap + 2) / Math.max(1, s.offsetWidth)).toFixed(4)})`;

    // 1. what each one paid runs to the middle…
    const gathers = paid.map((el, i) => el.animate([{ transform: 'none', opacity: 1 }, { transform: toward(el, mid, 0.35), opacity: 0 }], { duration: 520, delay: i * 50, easing: GATHER, fill: 'forwards' }));
    // 2. …and is one gold number there, on one gold rule
    const sumIn = total.animate([{ transform: 'scale(0.55)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: 380, easing: EXPO, fill: 'forwards' });
    const grow = segs.map((s) => s.animate([{ transform: 'scaleX(0)' }, { transform: joined(s) }], { duration: 600, delay: 420, easing: IO, fill: 'forwards' }));

    // 3. the rule breaks into four equal pieces, and four equal shares land on them
    setTimeout(() => {
      mid = centre(stage);
      sum.classList.remove('is-before');
      gathers.forEach((a) => a.cancel()); // hidden by the class from here
      const sumOut = total.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.86)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
      sumOut.onfinish = () => { sumIn.cancel(); sumOut.cancel(); };
      segs.forEach((s, i) => {
        const part = s.animate([{ transform: joined(s) }, { transform: 'scaleX(1)' }], { duration: 560, delay: 100, easing: EXPO, fill: 'backwards' });
        part.onfinish = () => grow[i].cancel();
        grow[i].cancel();
      });
      shares.forEach((el, i) => el.animate([{ transform: toward(el, mid, 0.35), opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 40 + i * 50, easing: EXPO, fill: 'backwards' }));
    }, 1350);
  }

  /* When: after the intro, with the poster on screen, a moment after it settles */
  function arm() {
    motion.inView(sum, () => setTimeout(motion.reduced() || motion.lite() ? calm : run, motion.reduced() ? 700 : 260), 0.4);
  }
  if (!sum.classList.contains('is-before')) done = true; // reduced motion from the start: index.html left the poster finished
  else if (root.classList.contains('intro-settled')) arm();
  else window.addEventListener('gatta:intro-settled', arm, { once: true });

  /* A tab that wasn't looked at while it loaded: nothing to watch, so the poster is simply finished */
  document.addEventListener('visibilitychange', () => { if (document.hidden && !done && !root.classList.contains('intro-on')) finish(); });

  Gatta.hero = { run, finish };
})();
