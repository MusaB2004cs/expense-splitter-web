/*
 * قطّة / Gatta — motion system (no dependencies)
 *
 * Everything that moves goes through here, so one switch covers all of it:
 *   - only transform and opacity are animated, so nothing is laid out or painted again while it moves;
 *   - final states live in the CSS. An animation only plays *towards* them, so if it is cancelled, skipped or
 *     not supported, the page is simply finished;
 *   - with "reduce motion" on, nothing travels. Scenes show their final state with a 200 ms fade;
 *   - on a phone that can't keep up, the same scenes are drawn with less in them (lite);
 *   - in a background tab, everything is paused.
 *
 * window.Gatta.motion (see DESIGN_SYSTEM.md):
 *   play(el, frames, opts)          one animation; null when motion is off
 *   fade(el, opts)                  the calm stand-in: a 200 ms fade, allowed with reduced motion
 *   scene(el, tracks, opts)         a scene linked to the visitor's own scrolling
 *   arc(from, to, lift, aside)      a coin's path: rises `lift` px, and leans `aside` px to one side
 *   ride(arc, opts)                 the keyframes that carry something along it
 *   wipe(from)                      the two sets of keyframes that uncover a picture from one side
 *   press(stamp, opts)              the stamp comes down on the table
 *   reel(steps), odometer(el, text) numbers that roll
 *   inView(el, fn), rest(el)        run once when visible; pause loops while off screen
 *   lite(), watch(ms)               the lighter version; count frames for a while, to find out if it's needed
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

  /* ---- The lighter version ----
     The same scenes with fewer coins, arcs that simply appear, and no shadows on what moves (html.is-lite). Used from
     the start on weak phones and with Save-Data on. On the others, frames are counted while something really moves (the
     hand-off, scrolling through the story): under 45 a second for a second, and it's the lighter one for the rest of the visit. */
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
  function count(now) {
    const gap = now - pace.last;
    pace.last = now;
    if (gap < 1000) { pace.spent += gap; pace.frames += 1; } // longer: the tab was away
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

  /* ---- A background tab: nothing moves until it's back. The intro looks after itself ---- */
  let paused = [];
  document.addEventListener('visibilitychange', () => {
    if (!document.getAnimations) return;
    if (document.hidden) {
      paused = document.getAnimations().filter((a) => a.playState === 'running' && a.timeline === document.timeline && !(a.effect && a.effect.target && a.effect.target.closest('#gatta-intro')));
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
    return {
      d: `M${n(from.x)} ${n(from.y)}Q${n(top.x)} ${n(top.y)} ${n(to.x)} ${n(to.y)}`,
      at,
      /** The box around it, `room` px bigger on every side. */
      box(room = 0) {
        const points = Array.from({ length: 25 }, (_, i) => at(i / 24));
        const x = points.map((p) => p.x);
        const y = points.map((p) => p.y);
        const left = Math.floor(Math.min(...x) - room);
        const up = Math.floor(Math.min(...y) - room);
        return { x: left, y: up, w: Math.ceil(Math.max(...x) + room) - left, h: Math.ceil(Math.max(...y) + room) - up };
      },
      /** The side it starts from, for wipe(): along its longer way. */
      side: Math.abs(to.x - from.x) >= Math.abs(to.y - from.y) ? (to.x > from.x ? 'left' : 'right') : (to.y > from.y ? 'top' : 'bottom'),
    };
  }

  /** Uncovers a picture from one side, as if it were being drawn: a window slides in while its content slides back by the
      same amount, so the picture stays where it is. Keyframes for the window and for the content: two transforms, no repaint. */
  function wipe(from) {
    const [axis, way] = { left: ['X', -1], right: ['X', 1], top: ['Y', -1], bottom: ['Y', 1] }[from];
    return [way, -way].map((w) => [{ transform: `translate${axis}(${w * 100}%)` }, { transform: 'none' }]);
  }

  /** Transform keyframes that carry an element (placed at 0, 0 of the same box) along an arc, easing in and out. */
  function ride(path, { steps = 14, size = 0, turn = 0, land = 1 } = {}) {
    const frames = [];
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const t = s * s * (3 - 2 * s);
      const p = path.at(t);
      const scale = 1 + (land - 1) * t * t;
      frames.push({
        transform: `translate(${(p.x - size / 2).toFixed(1)}px, ${(p.y - size / 2).toFixed(1)}px) rotate(${Math.round(turn * t)}deg) scale(${scale.toFixed(3)})`,
        opacity: i === 0 || i === steps ? 0 : 1,
        offset: i === 0 ? 0 : i === steps ? 1 : 0.02 + 0.96 * s,
      });
    }
    return frames;
  }

  /** The stamp comes down. `onLand` is the moment it touches the table (a sound), and `shake` what jumps a little then. */
  function press(stamp, { onLand, shake = [] } = {}) {
    const coming = play(stamp, [
      { opacity: 0, transform: 'rotate(var(--stamp-rot)) scale(2.1)', easing: ease.fall },
      { opacity: 1, transform: 'rotate(var(--stamp-rot)) scale(0.9)', offset: 0.34, easing: ease.firm },
      { opacity: 1, transform: 'rotate(var(--stamp-rot)) scale(1)' },
    ], { duration: 560, easing: 'linear' });
    if (coming) setTimeout(() => {
      if (onLand) onLand();
      shake.forEach((el, i) => play(el, [{ transform: 'none' }, { transform: `translateY(${i < 2 ? 3 : -5}px)` }, { transform: 'none' }], { duration: 300, delay: i < 2 ? 0 : 20 + i * 12, easing: 'ease-out' }));
    }, 190);
    return coming;
  }

  /* ---- Scenes that follow the scroll ----
     tracks: [element, keyframes, from, to, easing], where from/to are fractions of the scene (an easing is for two
     keyframes; more than two bring their own). The scene runs while its element travels from `enter` to `settle` (percent of the way across the viewport) and then rests
     in its final state. It is never pinned and never moves the scroll. Browsers with scroll timelines run it
     off the main thread; the others play it once, on a clock, when it comes into view.
     marks: [at, fn], moments in the scene. fn(true) when it goes past one, fn(false) when it comes back above it, and
     once right away with where things stand. They are invisible lines on the screen, so nothing runs while scrolling. */
  const linked = typeof window.ViewTimeline === 'function';

  /** A track's keyframes spread over the whole scene: it holds still before its part and after it. All the animations of a
      scene then begin and end together, and in between the main thread has nothing to do. */
  function spread(frames, from, to, easing) {
    const last = frames.length - 1;
    const placed = frames.map((f, i) => ({ ...f, offset: Math.min(1, from + (to - from) * ('offset' in f ? f.offset : i / last)) }));
    if (easing) placed[0].easing = easing;
    if (from > 0) placed.unshift({ ...frames[0], easing: 'linear', offset: 0 });
    if (to < 1) placed.push({ ...frames[last], offset: 1 });
    return placed;
  }

  function scene(el, tracks, { enter = 24, settle = 58, duration = 2600, marks = [] } = {}) {
    if (reduced() || !el.animate) return { cancel() {}, measure() {} };
    let pending = []; // observers or timers, one for each mark
    const at = (f) => enter + (settle - enter) * f; // percent of the way across the viewport

    if (linked) {
      const timeline = new window.ViewTimeline({ subject: el, axis: 'block' });
      const range = { rangeStart: `cover ${enter.toFixed(2)}%`, rangeEnd: `cover ${settle.toFixed(2)}%` };
      const running = tracks.map(([target, ...track]) => target.animate(spread(...track), { timeline, fill: 'both', ...range }));
      const clear = () => { pending.forEach((observer) => observer.disconnect()); pending = []; };
      const measure = () => { // the lines: where the top of `el` is at each mark. Again when the screen changes
        clear();
        if (!hasObserver || !marks.length) return;
        const way = window.innerHeight + el.offsetHeight;
        pending = marks.map(([f, fn]) => {
          const observer = new IntersectionObserver((entries) => fn(entries[entries.length - 1].isIntersecting), { rootMargin: `99999px 0px -${Math.round((at(f) / 100) * way)}px 0px` });
          observer.observe(el);
          return observer;
        });
      };
      measure();
      return { measure, cancel() { clear(); running.forEach((a) => a.cancel()); } };
    }

    let cancelled = false;
    const running = tracks.map(([target, ...track]) => {
      const a = target.animate(spread(...track), { duration, fill: 'both' });
      a.pause();
      return a;
    });
    marks.forEach(([, fn]) => fn(false));
    inView(el, () => {
      if (cancelled) return;
      running.forEach((a) => a.play());
      pending = marks.map(([f, fn]) => setTimeout(fn, f * duration, true));
    }, 0.45);
    return {
      measure() {},
      cancel() {
        cancelled = true;
        pending.forEach(clearTimeout);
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
  function odometer(el, text, { duration = 500, gap = 30 } = {}) {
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
      const a = play(strip, [{ transform: lineAt(0, lines.length) }, { transform: lineAt(stops[1], lines.length) }], { duration, delay: i * gap, easing: ease.out });
      if (a) { el.rolling.push(a); last = a; }
    });
    if (last) last.onfinish = () => { el.textContent = text; }; // back to plain text
  }

  Gatta.motion = { time, ease, reduced, play, fade, inView, rest, arc, ride, wipe, press, scene, reel, dial, lineAt, odometer, lite: () => light, watch };
})();
