/*
 * قطّة / Gatta — "how it works" (direction L; the settling bars come from direction C).
 *
 * One dinner: what each of the four paid stands as a bar, and one gold line runs across them at the fair share. Once,
 * when the chart comes into view, the line is drawn and the bars settle onto it: four equal shares. Under 600 ms,
 * transform only. Its resting state (index.html) is the bars at what each one paid with the gold line across, which
 * already says who is over and who is under, so with reduced motion, or without this file, nothing is missing.
 * The words beside it tell the same dinner; tests/story.test.js keeps them and DINNER in step.
 */
(function () {
  'use strict';
  const DINNER = [240, 80, 60, 0]; // what each paid, in the order of heroName1–4
  if (typeof module === 'object' && module.exports) module.exports = { DINNER };
  if (typeof document === 'undefined') return;

  const chart = document.getElementById('how-chart');
  const motion = (window.Gatta || {}).motion;
  if (!chart || !motion || motion.reduced()) return;
  chart.classList.add('is-armed'); // the line waits to be drawn
  motion.inView(chart, () => {
    chart.classList.add('is-even');
    motion.watch(700);
  }, 0.6);
})();
