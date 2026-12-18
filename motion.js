/*
 * قطّة / Gatta — motion system (no dependencies)
 *
 * Everything that moves goes through here, so one switch covers all of it:
 *   - only transform, opacity and stroke-dashoffset are animated;
 *   - final states live in the CSS. An animation only plays *towards* them, so if it is cancelled, skipped or
 *     not supported, the page is simply finished;
 *   - with "reduce motion" on, nothing travels. Scenes show their final state with a 200 ms fade.
 *
 * window.Gatta.motion (see DESIGN_SYSTEM.md):
 *   play(el, frames, opts)          one animation; null when motion is off
 *   fade(el, opts)                  the calm stand-in: a 200 ms fade, allowed with reduced motion
 *   scene(el, tracks, opts)         a scene linked to the visitor's own scrolling
 *   arc(from, to, lift, aside)      a coin's path: rises `lift` px, and leans `aside` px to one side
 *   ride(arc, opts)                 the keyframes that carry something along it
 *   reel(steps), odometer(el, text) numbers that roll
 *   inView(el, fn), rest(el)        run once when visible; pause loops while off screen
 */
(function () {
  'use strict';

  const Gatta = (window.Gatta = window.Gatta || {});
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* The same values as the CSS tokens (tests/design-system.test.js keeps them in step) */
  const time = { micro: 120, ui: 240, scene: 480, arc: 720 };
  const curves = {
    out: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
    inOut: 'cubic-bezier(0.6, 0, 0.3, 1)',
    fall: 'cubic-bezier(0.55, 0, 1, 0.45)',
  };
  const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const springs = !!(window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)'));
  const spring = (name, plain) => {
    let value = '';
    return () => value || (value = (springs && token(name)) || plain);
  };
  const ease = {
    ...curves,
    get soft() { return soft(); },
    get firm() { return firm(); },
  };
  const soft = spring('--spring-soft', 'cubic-bezier(0.34, 1.4, 0.64, 1)');
  const firm = spring('--spring-firm', 'cubic-bezier(0.3, 1.15, 0.5, 1)');

  const reduced = () => calm.matches;

  function play(el, frames, opts = {}) {
    if (!el || !el.animate || (reduced() && !opts.calm)) return null;
    const { duration = time.ui, delay = 0, easing = curves.out, fill = 'backwards', iterations = 1, composite } = opts;
    return el.animate(frames, { duration, delay, easing, fill, iterations, ...(composite ? { composite } : {}) });
  }
  const fade = (el, opts = {}) => play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'linear', calm: true, ...opts });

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

  /* ---- Arcs: a quadratic curve that rises `lift` px above its higher end ---- */
  function arc(from, to, lift, aside = 0) {
    const top = { x: (from.x + to.x) / 2 + aside, y: Math.min(from.y, to.y) - lift };
    const at = (t) => {
      const u = 1 - t;
      return { x: u * u * from.x + 2 * u * t * top.x + t * t * to.x, y: u * u * from.y + 2 * u * t * top.y + t * t * to.y };
    };
    const n = (v) => v.toFixed(1);
    return { d: `M${n(from.x)} ${n(from.y)}Q${n(top.x)} ${n(top.y)} ${n(to.x)} ${n(to.y)}`, at, angle: Math.atan2(to.y - top.y, to.x - top.x) };
  }

  /** Transform keyframes that carry an element (placed at 0, 0 of the same box) along an arc. */
  function ride(path, { steps = 12, size = 0, turn = 0, land = 1 } = {}) {
    const frames = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = path.at(t);
      const scale = 1 + (land - 1) * t * t;
      frames.push({
        transform: `translate(${(p.x - size / 2).toFixed(1)}px, ${(p.y - size / 2).toFixed(1)}px) rotate(${Math.round(turn * t)}deg) scale(${scale.toFixed(3)})`,
        opacity: i === 0 || i === steps ? 0 : 1,
        offset: i === 0 ? 0 : i === steps ? 1 : 0.02 + 0.96 * t,
      });
    }
    return frames;
  }

  /* ---- Scenes that follow the scroll ----
     tracks: [element, keyframes, from, to, easing], where from/to are fractions of the scene. The scene runs
     while its element travels from `enter` to `settle` (percent of the way across the viewport) and then rests
     in its final state. It is never pinned and never moves the scroll. Browsers with scroll timelines run it
     off the main thread; the others play it once, on a clock, when it comes into view. */
  const linked = typeof window.ViewTimeline === 'function';

  function scene(el, tracks, { enter = 24, settle = 58, duration = 2600, onProgress = null } = {}) {
    if (reduced() || !el.animate) {
      if (onProgress) onProgress(1);
      return { cancel() {} };
    }
    const running = [];
    let frame = 0;
    let watcher = null;
    let watching = false;

    if (linked) {
      const timeline = new window.ViewTimeline({ subject: el, axis: 'block' });
      const point = (f) => `cover ${(enter + (settle - enter) * f).toFixed(2)}%`;
      tracks.forEach(([target, frames, from, to, easing = 'linear']) => {
        running.push(target.animate(frames, { timeline, fill: 'both', easing, rangeStart: point(from), rangeEnd: point(to) }));
      });
      const report = () => {
        frame = 0;
        const box = el.getBoundingClientRect();
        const covered = ((window.innerHeight - box.top) / (window.innerHeight + box.height)) * 100;
        onProgress(Math.min(1, Math.max(0, (covered - enter) / (settle - enter))));
      };
      const onScroll = () => { if (!frame) frame = requestAnimationFrame(report); };
      if (onProgress) {
        const listen = (on) => {
          if (on === watching) return;
          watching = on;
          window[on ? 'addEventListener' : 'removeEventListener']('scroll', onScroll, { passive: true });
          onScroll();
        };
        if (hasObserver) {
          watcher = new IntersectionObserver((entries) => listen(entries[entries.length - 1].isIntersecting));
          watcher.observe(el);
        } else listen(true);
      }
      return {
        cancel() {
          running.forEach((a) => a.cancel());
          if (watcher) watcher.disconnect();
          if (watching) window.removeEventListener('scroll', onScroll);
          cancelAnimationFrame(frame);
        },
      };
    }

    let cancelled = false;
    tracks.forEach(([target, frames, from, to, easing = 'linear']) => {
      const a = target.animate(frames, { duration: Math.max(1, (to - from) * duration), delay: from * duration, fill: 'both', easing });
      a.pause();
      running.push(a);
    });
    if (onProgress) onProgress(0);
    inView(el, () => {
      if (cancelled) return;
      running.forEach((a) => a.play());
      if (!onProgress) return;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        onProgress(p);
        if (p < 1 && !cancelled) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, 0.45);
    return {
      cancel() {
        cancelled = true;
        cancelAnimationFrame(frame);
        running.forEach((a) => a.cancel());
      },
    };
  }

  /* ---- Numbers that roll ----
     A reel shows one line of a strip and slides the strip. reel() swaps whole values (a balance as each transfer
     lands); dial() rolls digit by digit, like a counter. Both are decorative: the real number is in the text
     beside them, or set on the element once the roll ends. */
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

  /** Rolls the number in `el` to `text`: 500 ms, digits 30 ms apart in reading order. */
  function odometer(el, text) {
    const before = el.dataset.number || el.textContent.trim();
    (el.rolling || []).forEach((a) => a.cancel());
    el.rolling = [];
    el.dataset.number = text;
    if (before === text || reduced() || !el.animate || !/\d/.test(before)) { el.textContent = text; return; }
    const d = dial([before, text]);
    el.innerHTML = d.html;
    const rolling = d.columns.filter((c) => c.rolls);
    let last = null;
    [...el.querySelectorAll('.reel-strip')].forEach((strip, i) => {
      const { lines, stops } = rolling[i];
      strip.style.transform = lineAt(stops[1], lines.length);
      const a = play(strip, [{ transform: lineAt(0, lines.length) }, { transform: lineAt(stops[1], lines.length) }], { duration: 500, delay: i * 30, easing: ease.out });
      if (a) { el.rolling.push(a); last = a; }
    });
    if (last) last.onfinish = () => { el.textContent = text; }; // back to plain text
  }

  Gatta.motion = { time, ease, reduced, play, fade, inView, rest, arc, ride, scene, reel, dial, lineAt, odometer };
})();
