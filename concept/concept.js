/* Gatta — concept sketches: shared helpers (design workspace only, not part of the site). */
(function () {
  var html = document.documentElement;
  var q = new URLSearchParams(location.search);
  // ?f0   = stay on frame zero (the intro's last frame)
  // ?shot = settled state, no autoplay, no concept chrome (for screenshots)
  // default: start on frame zero, then play the hand-off as if the intro had just ended
  var autoplay = !q.has('f0') && !q.has('shot');
  if (q.has('f0') || autoplay) html.classList.add('f0');
  if (q.has('shot')) html.classList.add('shot');
  if (q.get('theme') === 'dark') html.setAttribute('data-theme', 'dark');

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // WAAPI helper: only transform / opacity / stroke-dashoffset are ever animated in these sketches.
  function play(el, frames, opts) {
    if (!el) return null;
    if (reduced) {
      // designed calm version: no travel, at most a short fade into the final state
      var last = frames[frames.length - 1];
      var fade = last && 'opacity' in last ? [{ opacity: 0 }, { opacity: last.opacity }] : null;
      return fade ? el.animate(fade, { duration: 200, fill: 'both', delay: Math.min(opts.delay || 0, 300) }) : null;
    }
    return el.animate(frames, Object.assign({ fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)' }, opts));
  }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // play a moment once, when it scrolls into view (the IntersectionObserver path the real build uses as a fallback)
  function onView(el, fn) {
    if (!el || !autoplay) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { threshold: 0.35 });
    io.observe(el);
  }
  function start(fn) { if (autoplay) setTimeout(fn, 450); }

  window.SK = { reduced: reduced, play: play, all: all, onView: onView, start: start, autoplay: autoplay };

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-theme-toggle]');
    if (t) {
      var dark = html.getAttribute('data-theme') !== 'dark';
      if (dark) html.setAttribute('data-theme', 'dark'); else html.removeAttribute('data-theme');
      t.setAttribute('aria-pressed', String(dark));
      return;
    }
    var r = e.target.closest('[data-replay]');
    if (r && typeof window[r.getAttribute('data-replay')] === 'function') window[r.getAttribute('data-replay')]();
  });
})();
