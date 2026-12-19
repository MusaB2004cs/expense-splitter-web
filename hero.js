/*
 * قطّة / Gatta — the hero: the hand-off from the intro, and the living box
 *
 * The intro ends on its box and the wordmark in the middle of the screen. The page has the same box, already on
 * its table, so the hand-off is one camera move: every piece starts where the intro left it and travels to its own
 * place. It is all decoration. If this file is late, the intro simply fades to the finished page (index.html).
 *
 * window.Gatta.hero.land(intro, hold) is called by the startup script in index.html while the intro stands still on
 * its last picture. The same picture stays still here for `hold` ms, long enough to fade one into the other, then
 * the move starts. Any tap, key or scroll finishes it at once.
 */
(function () {
  'use strict';

  const Gatta = (window.Gatta = window.Gatta || {});
  const hero = document.getElementById('hero');
  if (!hero || !Gatta.motion) return;

  const { play, fade, ease, time, reduced, inView, lite, watch } = Gatta.motion;
  const one = (selector, root = hero) => root.querySelector(selector);
  const all = (selector, root = hero) => [...root.querySelectorAll(selector)];
  const header = document.querySelector('.home-header');
  const pot = one('.pot');
  const coins = one('.pot-coins');
  const seeThrough = !!(window.CSS && CSS.supports('animation-timeline', 'scroll()')); // is the header clear at the top of the page?

  /* ---- The hand-off ----
     The intro's last frame, in its own units: measured from the centre of the screen and scaled by --gt-scale */
  const LAST = {
    box: { x: 0, y: -50, w: 344 },                    // the centre of the box's picture, and its width
    word: { x: -75, y: 88.5, w: 150, h: 76.7 },       // «قطّة»
    latin: { x: -48.25, y: 172.1, w: 96.5, h: 15.3 }, // GATTA; 6.4 further left in Arabic
  };
  let landing = [];

  function finish() {
    const running = landing;
    landing = [];
    running.forEach((a) => a.finish());
    ['pointerdown', 'keydown', 'wheel'].forEach((type) => window.removeEventListener(type, finish, true));
  }

  function land(intro, hold = 0) { // true = the hero has taken over
    if (!intro || reduced() || !pot.animate) return false;
    const screen = intro.getBoundingClientRect();
    const box = pot.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > screen.height) return false; // scrolled past the hero: a plain fade
    const unit = parseFloat(intro.style.getPropertyValue('--gt-scale')) || 1;
    const middle = { x: screen.left + screen.width / 2, y: screen.top + screen.height / 2 };
    const names = ['word', 'latin'].map((name) => {
      const at = LAST[name];
      const shift = name === 'latin' && document.documentElement.dir === 'rtl' ? -6.4 : 0;
      return {
        name,
        from: { left: middle.x + (at.x + shift) * unit, top: middle.y + at.y * unit, width: at.w * unit, height: at.h * unit },
        to: one('.brand-' + name, header).getBoundingClientRect(),
      };
    });

    const move = (el, frames, delay, duration, easing = ease.out, more) => {
      const a = play(el, frames, { delay: hold + delay, duration, easing, ...more });
      if (a) landing.push(a);
      return a;
    };
    const arrive = (el, from, delay, duration, easing) => move(el, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], delay, duration, easing);

    // The box: pulls back from the intro's place and lands, with a little weight
    const dx = middle.x + LAST.box.x * unit - (box.left + box.width / 2);
    const dy = middle.y + LAST.box.y * unit - (box.top + box.height / 2);
    move(pot, [
      { transform: `translate(${dx}px, ${dy}px) scale(${(LAST.box.w * unit) / box.width})`, easing: ease.inOut },
      { transform: 'translate(0, 2px) scale(1.015, 0.97)', offset: 0.84, easing: 'ease-out' },
      { transform: 'none' },
    ], 60, 900, 'linear');

    // The table slides in under it, and the runner unrolls to both sides
    move(one('.lamp'), [{ opacity: 0 }, { opacity: 1 }], 300, time.arc, 'linear');
    arrive(one('.table-top'), 'scale(0.82)', 260, 520);
    arrive(one('.runner'), 'scaleX(0.2)', 420, time.scene);

    // People sit down, and put their coins on the table
    all('.seat').forEach((el, i) => arrive(el, 'scale(0.4)', 520 + i * 55, time.scene, ease.soft));
    all('.discs').forEach((el, i) => arrive(el, 'translateY(-30px)', 700 + i * 70, 400, ease.firm));

    // The wordmark passes behind the box on its way to the header; on phones GATTA has none, so it stays behind and fades
    names.forEach(({ name, from, to }) => {
      const flying = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      flying.setAttribute('class', 'fly brand-' + name);
      flying.setAttribute('aria-hidden', 'true');
      if (!seeThrough) flying.style.zIndex = 30;
      flying.innerHTML = `<use href="#g-${name === 'word' ? 'word' : 'gatta'}"/>`;
      Object.entries(from).forEach(([side, px]) => { flying.style[side] = px + 'px'; });
      document.body.append(flying);
      const a = to.width
        ? move(flying, [{ transform: 'none' }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` }], 110, 700, ease.inOut, { fill: 'both' })
        : move(flying, [{ opacity: 1 }, { opacity: 0 }], 60, time.ui, 'linear', { fill: 'both' });
      a.onfinish = () => flying.remove();
      if (to.width) move(one('.brand-' + name, header), [{ opacity: 0 }, { opacity: 0 }], 0, 810, 'linear');
    });
    move(one('.app-header-actions', header), [{ opacity: 0 }, { opacity: 1 }], 640, time.ui, 'linear');

    // And the words
    all('.hero-text > *, .hero-cue').forEach((el, i) => arrive(el, 'translateY(18px)', 620 + i * 70, time.scene));

    ['pointerdown', 'keydown', 'wheel'].forEach((type) => window.addEventListener(type, finish, { capture: true, passive: true }));
    watch(hold + 1300); // can this phone keep up?
    Promise.allSettled(landing.map((a) => a.finished)).then(finish);
    return true;
  }

  /* ---- The living box ----
     A few coins jump in the box when it lands, when it comes back into view and when a mouse passes over it:
     never in an endless loop, and never when nobody sees it. A tap drops in a coin; five quick taps, and it rains. */
  const JUMP = [
    { transform: 'translateY(45%) rotate(0deg)', opacity: 0, easing: 'ease-out' },
    { transform: 'translateY(0) rotate(3deg)', opacity: 1, offset: 0.1, easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)' },
    { transform: 'translateY(-190%) rotate(16deg)', opacity: 1, offset: 0.46, easing: ease.fall },
    { transform: 'translateY(0) rotate(26deg)', opacity: 1, offset: 0.86, easing: 'ease-in' },
    { transform: 'translateY(45%) rotate(28deg)', opacity: 0 },
  ];
  let seen = true; // is the box on screen?
  let jumping = 0;
  function jump(rounds = 1) {
    if (reduced() || !seen || document.hidden || performance.now() < jumping) return;
    jumping = performance.now() + rounds * 1900;
    all('.hop', coins).slice(0, lite() ? 1 : 3).forEach((coin, i) => play(coin, JUMP, { duration: 680, delay: [0, 150, 420][i] || 0, easing: 'linear' }));
    if (rounds > 1) setTimeout(jump, 1950, rounds - 1);
  }

  function drop() {
    const coin = one('.hop', coins).cloneNode(true);
    coin.style.left = `${26 + Math.random() * 36}%`;
    coins.append(coin);
    const landed = () => {
      coin.remove();
      if (Gatta.sound) Gatta.sound.tink();
      play(pot, [{ transform: 'scale(1.03, 0.955)' }, { transform: 'none' }], { duration: 420, easing: ease.soft });
    };
    const fall = play(coin, [
      { transform: 'translateY(-620%) rotate(-150deg)', opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { transform: 'translateY(0) rotate(0deg)', opacity: 1, offset: 0.94 },
      { transform: 'translateY(40%) rotate(8deg)', opacity: 0 },
    ], { duration: 460, easing: ease.fall });
    const calm = fall || fade(coin, { duration: 900 }); // with reduced motion the coin just appears in the box
    if (!calm) { landed(); return; }
    if (!fall) calm.effect.setKeyframes([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }]);
    calm.onfinish = landed;
  }

  let taps = [];
  pot.addEventListener('click', () => {
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < 2600), now];
    drop();
    if (taps.length >= 5) { taps = []; if (!reduced()) setTimeout(rain, 380); }
  });
  pot.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') jump(); });

  /* ---- Coin rain: 1.8 s on one canvas over the hero, then it is gone. A shower in the lighter version ---- */
  function coinPicture(size) { // the two-tone coin, drawn once
    const picture = document.createElement('canvas');
    picture.width = picture.height = size;
    const c = picture.getContext('2d');
    const disc = (r, colour) => { c.fillStyle = colour; c.beginPath(); c.arc(size / 2, size / 2, (size / 2) * r, 0, 7); c.fill(); };
    const metal = (stops) => {
      const g = c.createLinearGradient(0, 0, size, size);
      stops.forEach((colour, i) => g.addColorStop(i / (stops.length - 1), colour));
      return g;
    };
    disc(1, '#a06a1f');
    disc(0.95, metal(['#ffe7a6', '#f3c25a', '#c8862a', '#f0c46a']));
    disc(0.62, '#6e7a80');
    disc(0.59, metal(['#ffffff', '#dfe6e8', '#b4bfc4']));
    return picture;
  }
  function rain() {
    if (one('.coin-rain')) return;
    const box = pot.getBoundingClientRect();
    const sharp = Math.min(lite() ? 1 : 2, window.devicePixelRatio || 1);
    const canvas = document.createElement('canvas');
    canvas.className = 'coin-rain';
    canvas.setAttribute('aria-hidden', 'true');
    hero.append(canvas);
    const area = canvas.getBoundingClientRect(); // the hero and the header above it
    canvas.width = Math.round(area.width * sharp);
    canvas.height = Math.round(area.height * sharp);
    const c = canvas.getContext('2d');
    const size = Math.max(22, box.width * 0.12);
    const picture = coinPicture(Math.round(size * sharp));
    const gravity = area.height * 3.4;
    const start = { x: box.left - area.left + box.width / 2, y: box.top - area.top + box.height * 0.2 };
    const flying = Array.from({ length: lite() ? 16 : 44 }, (_, i) => ({
      wait: (i % 22) * 0.014,
      vx: (Math.random() - 0.5) * Math.min(area.width * 1.5, 1300),
      vy: -area.height * (0.85 + Math.random() * 0.85),
      turn: 5 + Math.random() * 9,
      lean: (Math.random() - 0.5) * 1.2,
    }));
    const began = performance.now();
    (function frame(now) {
      const t = (now - began) / 1000;
      c.clearRect(0, 0, canvas.width, canvas.height);
      flying.forEach((f) => {
        const s = t - f.wait;
        if (s <= 0) return;
        const x = start.x + f.vx * s;
        const y = start.y + f.vy * s + (gravity * s * s) / 2;
        if (y > area.height + size) return;
        const half = size * 0.5 * sharp;
        c.setTransform(1, 0, 0, 1, x * sharp, y * sharp);
        c.rotate(f.lean);
        c.scale(1, Math.max(0.12, Math.abs(Math.cos(f.turn * s)))); // spinning end over end
        c.drawImage(picture, -half, -half, half * 2, half * 2);
      });
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (t < 1.8 && seen) requestAnimationFrame(frame); else canvas.remove();
    })(began);
    if (Gatta.sound) [0, 90, 200, 330, 480, 700].forEach((ms) => setTimeout(Gatta.sound.tink, ms));
  }

  /* The first jumps: once the page is all there, and then whenever the box comes back on screen */
  const settled = () => {
    setTimeout(jump, 500, 2);
    let away = false;
    if (typeof IntersectionObserver === 'function') {
      new IntersectionObserver((entries) => {
        const share = entries[entries.length - 1].intersectionRatio;
        seen = share > 0;
        if (share >= 0.6 && away) jump();
        away = share < 0.6;
      }, { threshold: [0, 0.6] }).observe(pot);
    }
  };
  if (document.documentElement.classList.contains('intro-settled')) inView(pot, settled);
  else window.addEventListener('gatta:intro-settled', () => inView(pot, settled), { once: true });

  Gatta.hero = { land, jump };
})();
