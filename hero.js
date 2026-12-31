/*
 * قطّة / Gatta: the home page's first screen, one of the site's three signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * «الشريط»: what each one paid is a woollen thread as long as their share of the pot. The three threads are pulled in from
 * beyond the screen's edge, woven into one band of 380, and the band is cut into four equal pieces, 95 each. The film
 * itself is in index.html (the second script after the hero), made with the intro as one timeline before anything
 * moves, so it never waits for this file; index.html also draws the scene, from DINNER (tools/hero-scene.mjs).
 *
 * This file keeps:
 *   - DINNER, the dinner the page tells (tests/story.test.js keeps the words and the figures in step with it);
 *   - Gatta.hero.finish(): the film's end, at once (app.js asks for it when the language, and so the direction, changes);
 *   - motion.js's frame count while the film plays, to find a phone that needs the flat version;
 *   - «كيف تشتغل قطّة؟»: what each one paid is spun out as a thread of wool when the steps come into view, once.
 */
(function () {
  'use strict';
  const DINNER = [240, 80, 60, 0]; // what each paid, in the order of heroName1–4: 380 in all, 95 each
  if (typeof module === 'object' && module.exports) module.exports = { DINNER };
  if (typeof document === 'undefined') return;

  const Gatta = (window.Gatta = window.Gatta || {});
  const motion = Gatta.motion || { reduced: () => false, watch() {} };
  const film = () => window.gattaFilm || { finish() {}, playing: () => false };

  Gatta.hero = { finish: () => film().finish() };
  if (film().playing()) motion.watch(2000);

  /* How it works, under the hero: what each one paid is spun out as a thread of wool when the steps come into view,
     once (600 ms, scenes.css). Already in view, or with reduced motion, the threads are simply there */
  const how = document.getElementById('how');
  const paid = how && how.querySelector('.how-paid');
  if (paid && !motion.reduced() && typeof motion.inView === 'function' && paid.getBoundingClientRect().top > innerHeight) {
    how.classList.add('is-waiting');
    motion.inView(paid, () => how.classList.remove('is-waiting'), 0.6);
  }
})();
