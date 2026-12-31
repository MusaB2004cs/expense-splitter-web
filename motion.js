/*
 * قطّة / Gatta — motion system (no dependencies)
 *
 * Everything that moves goes through here, so one switch covers all of it:
 *   - only transform and opacity are animated, so nothing is laid out or painted again while it moves;
 *   - final states live in the CSS. An animation only plays *towards* them, so if it is cancelled, skipped or
 *     not supported, the page is simply finished;
 *   - with "reduce motion" on, nothing travels: what changes fades;
 *   - on a phone that can't keep up, the same moments are drawn flat (html.is-lite);
 *   - in a background tab, everything is paused.
 * The site has three signature moments (the intro, the hero's film, the pour) and one earned one inside the app («خالصين»);
 * everything else lasts --t-arc at most.
 *
 * window.Gatta.motion (see DESIGN_SYSTEM.md):
 *   play(el, frames, opts)          one animation; null when motion is off
 *   fade(el, opts)                  the calm stand-in: a short fade, allowed with reduced motion
 *   inView(el, fn), rest(el)        run once when visible; pause loops while off screen
 *   reel(steps), odometer(el, text) numbers that roll
 *   lite(), watch(ms)               the flat version; count frames for a while, to find out if it's needed
 */
(function () {
  'use strict';

  const Gatta = (window.Gatta = window.Gatta || {});
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* The same values as the CSS tokens (tests/design-system.test.js keeps them in step) */
  const time = { micro: 120, ui: 200, scene: 400, arc: 600 };
  const curves = {
    out: 'cubic-bezier(0.16, 1, 0.3, 1)',
    inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
    fall: 'cubic-bezier(0.55, 0, 1, 0.45)',
  };
  const ease = { ...curves, gather: 'cubic-bezier(0.55, 0, 0.75, 0.2)' };

  const reduced = () => calm.matches;

  /* ---- The flat version ----
     The same moments without travel or depth (html.is-lite): the hero's lights come up without the weaving, the cups
     fill together while the dallah stays put and empties. Used from the start on weak phones and with Save-Data on. On the others, frames are counted while
     something really moves (not while the site's own scripts arrive, below): under 45 a second for a second, and it's the flat one for the rest of the visit. */
  const STEADY = 45;
  const root = document.documentElement;
  const device = { memory: navigator.deviceMemory || 8, cores: navigator.hardwareConcurrency || 8, saving: !!(navigator.connection && navigator.connection.saveData) };
  let light = false;
  function lighten() {
    if (light) return;
    light = true;
    root.classList.add('is-lite');
    try { sessionStorage.setItem('gatta_pace', 'lite'); } catch (_) { /* measured again on the next page, then */ }
    window.dispatchEvent(new CustomEvent('gatta:lite'));
  }
  let before = '';
  try { before = sessionStorage.getItem('gatta_pace'); } catch (_) { /* storage off */ }
  if (before === 'lite' || device.saving || device.memory <= 2 || device.cores <= 2 || (device.memory <= 4 && device.cores <= 4)) lighten();

  const pace = { until: 0, last: 0, spent: 0, frames: 0 };
  /* index.html's loader brings the scripts for below the first screen while the hero's film plays. Until they have run
     and what they made has been drawn (gattaStartup.busy), the page's thread is busy once with our own code. That says
     nothing about the phone, and the film runs on the compositor meanwhile, so those frames aren't counted. */
  const startup = window.gattaStartup || {};
  function count(now) {
    const gap = now - pace.last;
    pace.last = now;
    if (gap < 1000 && !startup.busy) { pace.spent += gap; pace.frames += 1; } // longer: the tab was away
    if (pace.spent >= 1000) {
      if ((pace.frames / pace.spent) * 1000 < STEADY) lighten();
      pace.spent = pace.frames = 0;
    }
    if (!light && now < pace.until) requestAnimationFrame(count); else pace.until = 0;
  }
  /** Something is moving for the next `ms`: count frames until then. */
  function watch(ms = 250) {
    if (light || reduced()) return;
    const now = performance.now();
    if (!pace.until) { pace.last = now; requestAnimationFrame(count); }
    pace.until = now + ms;
  }

  /* ---- A background tab: nothing moves until it's back. The intro keeps its own clock ---- */
  let paused = [];
  document.addEventListener('visibilitychange', () => {
    if (!document.getAnimations) return;
    if (document.hidden) {
      paused = document.getAnimations().filter((a) => a.playState === 'running' && a.timeline === document.timeline && !(a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.intro')));
      paused.forEach((a) => a.pause());
    } else {
      paused.forEach((a) => { if (a.playState === 'paused') a.play(); });
      paused = [];
    }
  });

  function play(el, frames, opts = {}) {
    if (!el || !el.animate || (reduced() && !opts.calm)) return null;
    const { duration = time.ui, delay = 0, easing = curves.out, fill = 'backwards', iterations = 1, composite } = opts;
    return el.animate(frames, { duration, delay, easing, fill, iterations, ...(composite ? { composite } : {}) });
  }
  const fade = (el, opts = {}) => play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: time.ui, easing: 'linear', calm: true, ...opts });

  /* ---- Visibility ---- */
  const hasObserver = typeof IntersectionObserver === 'function';

  /** Runs `fn` once, the first time `share` of the element is on screen. */
  function inView(el, fn, share = 0.35) {
    if (!hasObserver) { fn(); return; }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn();
    }, { threshold: share });
    io.observe(el);
  }

  /** Looping animations inside `el` stop while it is off screen (.is-resting pauses them in the CSS). */
  function rest(el) {
    if (!hasObserver) return;
    new IntersectionObserver((entries) => {
      el.classList.toggle('is-resting', !entries[entries.length - 1].isIntersecting);
    }, { rootMargin: '10%' }).observe(el);
  }

  /* ---- Numbers that roll ----
     A reel shows one line of a strip and slides the strip; dial() rolls digit by digit, like a counter. Decorative:
     the real number is in the text beside it, or set on the element once the roll ends. */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const line = (s, cls = '') => `<span class="reel-line${cls}">${s === '' ? '&nbsp;' : esc(s)}</span>`;

  /** steps: strings or { text, cls }. */
  function reel(steps) {
    const lines = steps.map((s) => (typeof s === 'string' ? line(s) : line(s.text, s.cls ? ' ' + s.cls : '')));
    return `<span class="reel"><span class="reel-strip">${lines.join('')}</span></span>`;
  }

  /** Columns for a list of equal-format numbers; stops[k] is the line each column shows at step k. */
  function dial(steps) {
    const width = Math.max(...steps.map((s) => s.length));
    const padded = steps.map((s) => s.padStart(width, ' '));
    const columns = [];
    for (let i = 0; i < width; i++) {
      const lines = [padded[0][i]];
      const stops = [0];
      for (let k = 1; k < padded.length; k++) {
        const to = padded[k][i];
        let now = lines[lines.length - 1];
        if (to !== now) {
          if (/\d/.test(to)) { // roll upwards through the digits in between
            let d = /\d/.test(now) ? Number(now) : 0;
            do { d = (d + 1) % 10; lines.push(String(d)); } while (String(d) !== to);
          } else lines.push(to);
        }
        stops.push(lines.length - 1);
      }
      columns.push({ lines, stops, rolls: lines.length > 1 || /\d/.test(lines[0]) });
    }
    const html = columns.map((c) => (c.rolls
      ? `<span class="reel"><span class="reel-strip">${c.lines.map((l) => line(l.trim())).join('')}</span></span>`
      : `<span class="reel-fixed">${esc(c.lines[0].trim())}</span>`)).join('');
    return { html: `<span class="dial" dir="ltr">${html}</span>`, columns };
  }
  const lineAt = (index, count) => `translateY(${(-100 * index / count).toFixed(3)}%)`;

  /** Rolls the number in `el` to `text`: 400 ms, digits 30 ms apart in reading order. */
  function odometer(el, text, { duration = time.scene, gap = 30 } = {}) {
    const was = el.dataset.number || el.textContent.trim();
    (el.rolling || []).forEach((a) => a.cancel());
    el.rolling = [];
    el.dataset.number = text;
    if (was === text || reduced() || light || !el.animate || !/\d/.test(was)) { el.textContent = text; return; }
    const d = dial([was, text]);
    el.innerHTML = d.html;
    const rolling = d.columns.filter((c) => c.rolls);
    let last = null;
    [...el.querySelectorAll('.reel-strip')].forEach((strip, i) => {
      const { lines, stops } = rolling[i];
      strip.style.transform = lineAt(stops[1], lines.length);
      const a = play(strip, [{ transform: lineAt(0, lines.length) }, { transform: lineAt(stops[1], lines.length) }], { duration, delay: i * gap, easing: ease.out });
      if (a) { el.rolling.push(a); last = a; }
    });
    if (last) last.onfinish = () => { el.textContent = text; }; // back to plain text
  }

  Gatta.motion = { time, ease, reduced, play, fade, inView, rest, reel, dial, lineAt, odometer, lite: () => light, watch };
})();
