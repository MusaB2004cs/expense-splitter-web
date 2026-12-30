/*
 * قطّة / Gatta — the loom, one of the site's three signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * What each one paid is a thread: your 240, a friend's 80, another's 60, and nothing from the third (their names follow
 * «شباب | بنات», app.js). The threads are woven into one band, the pot of 380, and the band is cut into four equal
 * pieces that go back to the four: 95 each, a piece of your thread for everyone, with the two friends' threads in the
 * last two. About 3.3 s, once a visit, when the intro has landed (or at once when it has already played this session),
 * and only while the loom is on screen. Reduced motion, or a phone on the flat version: the threads simply fade into
 * the pieces.
 *
 * The finished loom is drawn by index.html, so without this file it simply reads that way. The inline script after
 * it sets data-stage="paid" (what each one paid) as it is parsed, and takes it off again if this file never arrives.
 * DINNER is the dinner the words on the page tell (tests/story.test.js keeps them in step).
 */
(function () {
  'use strict';
  const DINNER = [240, 80, 60, 0]; // what each paid, in the order of heroName1–4
  if (typeof module === 'object' && module.exports) module.exports = { DINNER };
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const loom = document.getElementById('hero-loom');
  const Gatta = (window.Gatta = window.Gatta || {});
  if (!loom) return;
  const motion = Gatta.motion || { reduced: () => false, lite: () => false, inView: (el, fn) => fn(), watch() {} };
  loom.setAttribute('data-woven', ''); // taken over: the inline fallback leaves it alone

  const tracks = loom.querySelector('.loom-tracks');
  const threads = [...loom.querySelectorAll('.loom-thread')];
  const pieces = [...loom.querySelectorAll('.loom-piece')];
  const guides = [...loom.querySelectorAll('.loom-guide')];
  const POT = DINNER.reduce((a, b) => a + b, 0);
  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const num = (el, name) => Number(el.style.getPropertyValue(name)) || 0;

  let done = false;
  function finish() { // the loom as index.html draws it
    done = true;
    loom.removeAttribute('data-stage');
  }

  function run() {
    if (done) return;
    if (!tracks.animate || motion.reduced() || motion.lite()) { finish(); return; } // the CSS cross-fades
    done = true;
    motion.watch(3300);
    const W = tracks.clientWidth, row = guides[1].offsetTop - guides[0].offsetTop;
    const sign = getComputedStyle(tracks).direction === 'rtl' ? -1 : 1;
    // the weave lines up across the joins: each length of thread starts its ticks where it sits in the band
    const phase = (from, len) => `${(-(sign < 0 ? W - from - len : from)).toFixed(1)}px`;
    threads.forEach((t) => t.style.setProperty('--bx', phase(num(t, '--at') / POT * W, num(t, '--p') / POT * W)));
    pieces.forEach((p, j) => {
      let at = j * W / 4;
      p.querySelectorAll('b').forEach((b) => { const len = b.getBoundingClientRect().width; b.style.setProperty('--bx', phase(at, len)); at += len; });
    });

    // 1. each thread goes to the middle of the loom and lines up after the one before: one band, the pot
    const joins = threads.map((t, i) => {
      const dx = sign * (num(t, '--at') / POT) * W, dy = (1.5 - i) * row;
      return t.animate([{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }], { duration: 900, delay: 120 + i * 110, easing: IO, fill: 'forwards' });
    });
    setTimeout(() => loom.setAttribute('data-stage', 'pot'), 420);

    // 2. the band is cut into four equal pieces, and each goes back to its row; the shares come when they land
    setTimeout(() => {
      loom.classList.add('is-cut');
      finish();
      joins.forEach((a) => a.cancel()); // hidden by the CSS from here
      pieces.forEach((p, j) => {
        const dx = sign * j * W / 4, dy = (1.5 - j) * row, cut = sign * (j - 1.5) * 7;
        p.animate([
          { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` },
          { transform: `translate(${(dx + cut).toFixed(1)}px, ${dy.toFixed(1)}px)`, offset: 0.22 },
          { transform: 'none' },
        ], { duration: 1050, delay: 60 + j * 90, easing: EXPO, fill: 'backwards' });
      });
      setTimeout(() => loom.classList.remove('is-cut'), 1500);
    }, 1900);
  }

  /* When: after the intro, with the loom on screen, a moment after it settles */
  function arm() {
    motion.inView(loom, () => setTimeout(motion.reduced() || motion.lite() ? finish : run, motion.reduced() ? 700 : 260), 0.5);
  }
  if (!loom.hasAttribute('data-stage')) done = true; // the inline fallback already finished it
  else if (root.classList.contains('intro-settled')) arm();
  else window.addEventListener('gatta:intro-settled', arm, { once: true });

  /* A tab that wasn't looked at while it loaded: nothing to watch, so the loom is simply finished */
  document.addEventListener('visibilitychange', () => { if (document.hidden && !done && !root.classList.contains('intro-on')) finish(); });

  Gatta.hero = { run, finish };
})();
