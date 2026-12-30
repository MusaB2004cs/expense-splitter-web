/*
 * قطّة / Gatta: the home page's first screen, one of the site's three signature moments (DESIGN_SYSTEM.md, Motion).
 *
 * A night majlis. As the intro's word flies to the header, the lights come up on the stage, the camera settles in on
 * the dallah, and the Sadu band is woven onto the wall: its four strips come in from either side in turn, as the
 * shuttle goes back and forth. Then the brass
 * dallah, holding the whole pot (380), lifts and pours it into four finjans, each to the same level: 95 apiece (pour.js
 * plays that part, from the same scene). About 5 s, once a visit. A tap finishes it at once, and so does scrolling it
 * away or leaving the tab. Reduced motion, or poured already this visit: the scene as index.html draws it. Weak phones
 * (html.is-lite): the lights come up, no weaving, and the pour's own flat version.
 *
 * index.html draws the scene poured, and its script after the hero sets the start (.is-film: the lights down, the
 * dallah full, the cups empty) when the film is going to play; it finishes the scene by itself if this file never comes.
 * While the stage is under the sticky header, the header and the browser's bar take the stage's colours
 * (html.home-stage, which index.html sets before the first paint).
 *
 * DINNER is the dinner the words on the page tell (tests/story.test.js keeps them in step).
 */
(function () {
  'use strict';
  const DINNER = [240, 80, 60, 0]; // what each paid, in the order of heroName1–4: 380 in all, 95 each
  if (typeof module === 'object' && module.exports) module.exports = { DINNER };
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const hero = document.getElementById('hero');
  const host = document.getElementById('hero-pour');
  const Gatta = (window.Gatta = window.Gatta || {});
  if (!hero || !host || !Gatta.pour) return;
  const motion = Gatta.motion || { reduced: () => false, lite: () => false, watch() {} };

  /* ---- The header on the stage: while the hero still reaches below the header's bottom edge ---- */
  function onStage(on) {
    if (root.classList.contains('home-stage') === on) return;
    root.classList.toggle('home-stage', on);
    if (Gatta.themeColor) Gatta.themeColor();
  }
  let seen = true; // is any of the hero on screen
  if (typeof IntersectionObserver === 'function') {
    let under = null;
    const watch = () => {
      if (under) under.disconnect();
      const header = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 64;
      under = new IntersectionObserver((entries) => onStage(entries[entries.length - 1].isIntersecting), { rootMargin: `-${header}px 0px 0px 0px` });
      under.observe(hero);
    };
    watch();
    if (window.matchMedia) matchMedia('(min-width: 641px)').addEventListener('change', watch); // the header's height changes there
    new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting;
      if (!seen) finish(); // scrolled away (or the home page put away): simply its end
    }).observe(hero);
  }

  /* ---- The film ---- */
  const pour = Gatta.pour(host, { once: 'gattaHeroPoured', film: true, kind: 'hero', fixedLabels: true });
  const film = hero.classList.contains('is-film');
  hero.setAttribute('data-film', film ? 'waiting' : 'none'); // taken over: index.html's fallback leaves it alone
  pour.show({ key: 'hero', cups: 4, names: null, labels: null, levels: [1, 1, 1, 1] }); // the film's start, or its end if poured this visit
  if (!film) pour.finish();

  const veil = hero.querySelector('.hero-veil');
  const glow = hero.querySelector('.stage-glow');
  const strips = [...hero.querySelectorAll('.band-row')];
  const LIGHTS = 'cubic-bezier(0.45, 0, 0.25, 1)', WEAVE = 'cubic-bezier(0.3, 0.6, 0.2, 1)'; // WEAVE: a thread drawn through, slowing as it comes taut
  const CAMERA = 'cubic-bezier(0.22, 0.55, 0.25, 1)'; // a long, slowing glide that comes to rest without a stop
  let anims = [], timers = [], started = false, done = !film;

  /** The scene as index.html draws it, whatever was playing */
  function finish() {
    if (done) return;
    done = true;
    anims.forEach((a) => a.cancel());
    timers.forEach(clearTimeout);
    anims = [];
    timers = [];
    hero.classList.remove('is-film');
    hero.setAttribute('data-film', 'done');
    if (pour.state !== 'poured') pour.finish();
    // the words rising in under the intro's word (index.html, fly()) are there at once too
    if (document.getAnimations) document.getAnimations().forEach((a) => { if (a.id === 'gatta-rise') a.finish(); });
  }

  function play() {
    if (done || started) return;
    started = true;
    if (document.hidden || !seen || !veil.animate || motion.reduced()) { finish(); return; }
    hero.setAttribute('data-film', 'playing');
    hero.classList.remove('is-film'); // the end is in the CSS: everything below plays towards it
    const lite = motion.lite();
    // the lights come up: the room first, then the lamp's warmth on the wall behind the dallah
    anims.push(veil.animate([{ opacity: 0.94 }, { opacity: 0 }], { duration: lite ? 600 : 850, delay: 120, easing: LIGHTS, fill: 'backwards' }));
    if (!lite) {
      motion.watch(2000);
      anims.push(glow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1500, delay: 260, easing: 'ease-out', fill: 'backwards' }));
      // the camera: while the lights come up it moves in on the dallah, 4% closer, and is at rest as the pour gets going.
      // The stage only (the scene and its cups' names): the words over it are titles, and stay where they are
      anims.push(host.animate([{ transform: 'scale(0.96)' }, { transform: 'none' }], { duration: 2600, easing: CAMERA, fill: 'backwards' }));
      // the band: each strip comes in from a side, the first from the right (as Arabic is written), the next from the left
      strips.forEach((strip, i) => {
        const from = (i % 2 ? -1 : 1) * 30;
        anims.push(strip.animate([
          { transform: `translateX(${from}vw)`, opacity: 0 },
          { opacity: 1, offset: 0.4 },
          { transform: 'translateX(0)', opacity: 1 },
        ], { duration: 1150, delay: 480 + i * 120, easing: WEAVE, fill: 'backwards' }));
      });
    }
    // the host takes the dallah as the band settles; pour.js plays the rest (and finishes it on a tap or off screen)
    timers.push(setTimeout(() => { if (!done) pour.play(); }, lite ? 450 : 1350));
    timers.push(setTimeout(() => { done = true; hero.setAttribute('data-film', 'done'); }, lite ? 1600 : 2200)); // the stage is lit: the rest is the pour's
  }

  /* When: as the intro's word flies to the header (or as the intro ends, skipped or not), or at once without it */
  if (film) {
    if (root.classList.contains('intro-on')) {
      window.addEventListener('gatta:intro-landing', play, { once: true });
      window.addEventListener('gatta:intro-settled', play, { once: true });
    } else timers.push(setTimeout(play, 120));
  }
  hero.addEventListener('pointerdown', () => { if (!done) finish(); else if (pour.state === 'pouring') pour.finish(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !root.classList.contains('intro-on')) finish(); });

  /* How it works, under the hero: what each one paid is spun out as a thread of wool when the steps come into view,
     once (600 ms, scenes.css). Already in view, or with reduced motion, the threads are simply there */
  const how = document.getElementById('how');
  const paid = how && how.querySelector('.how-paid');
  if (paid && !motion.reduced() && typeof motion.inView === 'function' && paid.getBoundingClientRect().top > innerHeight) {
    how.classList.add('is-waiting');
    motion.inView(paid, () => how.classList.remove('is-waiting'), 0.6);
  }

  Gatta.hero = { play, finish };
})();
