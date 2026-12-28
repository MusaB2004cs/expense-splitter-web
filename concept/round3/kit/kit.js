/* Round 3 prototypes: what the three directions share. The theme switch, the four screens of a prototype
   (home, a group's balances, the same group settled, the wheel), the intro's rules (once a session, skippable,
   never stuck, calm with reduced motion) and the made-up group. Not part of the site. */
(function () {
  'use strict';
  const root = document.documentElement;
  const Kit = (window.Kit = {});
  const media = (q) => !!(window.matchMedia && matchMedia(q).matches);
  Kit.calm = () => media('(prefers-reduced-motion: reduce)');
  Kit.dir = root.dataset.dir || 'x';

  /* ---------- Numbers ---------- */
  Kit.amount = (n) => Math.abs(n).toFixed(2);
  Kit.money = (n) => Kit.amount(n) + '\u00A0ر.س'; // never wraps between the number and the currency

  /* ---------- The made-up group (the same people as the site's story) ---------- */
  // Shares are equal: 380 / 5 = 76. Positive: gets back; negative: owes.
  Kit.group = {
    name: 'كشتة الثمامة',
    note: 'حطب وشوي وسواليف إلى الفجر',
    total: 380,
    expenses: 3,
    members: [
      { name: 'عبدالله', you: true, paid: 0 },
      { name: 'ريم الحربي', paid: 240 },
      { name: 'نواف', paid: 80 },
      { name: 'سارة القحطاني', paid: 60 },
      { name: 'فهد', paid: 0 },
    ],
  };
  Kit.group.share = Kit.group.total / Kit.group.members.length;
  Kit.group.members.forEach((m) => { m.balance = +(m.paid - Kit.group.share).toFixed(2); });
  Kit.group.you = Kit.group.members.find((m) => m.you);
  // The hero's story: four friends, 380 between them, 95 each
  Kit.story = [{ name: 'ريم', paid: 240 }, { name: 'نواف', paid: 80 }, { name: 'سارة', paid: 60 }, { name: 'فهد', paid: 0 }];
  Kit.tabs = ['الأعضاء', 'المصاريف', 'الأرصدة', 'مين يحوّل لمين', 'فكّنا من الحيرة', 'مين بيجيب وش؟'];

  /* ---------- Theme ---------- */
  function setTheme(theme, keep = true) {
    root.dataset.theme = theme;
    if (keep) { try { localStorage.setItem('r3-theme', theme); } catch (e) { /* storage off */ } } // kept only when someone chose it
    document.querySelectorAll('[data-kit-theme]').forEach((b) => {
      b.setAttribute('aria-label', theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن');
      b.setAttribute('aria-pressed', String(theme === 'dark'));
    });
    window.dispatchEvent(new CustomEvent('kit:theme', { detail: theme }));
  }
  Kit.setTheme = setTheme;
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-kit-theme]');
    if (!button) return;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition && !Kit.calm()) document.startViewTransition(() => setTheme(next));
    else setTheme(next);
  });

  /* ---------- Screens ---------- */
  const VIEWS = ['home', 'group', 'settled', 'wheel'];
  let firstRoute = true;
  function route() {
    const asked = location.hash.slice(1);
    const view = VIEWS.includes(asked) ? asked : 'home';
    const shown = view === 'settled' ? 'group' : view;
    // only the screens in <main>: <html> carries data-view too, and must never be hidden
    document.querySelectorAll('main [data-view]').forEach((el) => { el.hidden = el.dataset.view !== shown; });
    root.dataset.view = view;
    document.querySelectorAll('.proto-nav a[href^="#"]').forEach((a) => {
      if (a.getAttribute('href') === '#' + view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    window.dispatchEvent(new CustomEvent('kit:view', { detail: { view, first: firstRoute } }));
    if (!firstRoute) {
      window.scrollTo(0, 0);
      const title = document.querySelector(`[data-view="${shown}"] h1`);
      if (title) { title.setAttribute('tabindex', '-1'); title.focus({ preventScroll: true }); }
    }
    firstRoute = false;
  }
  window.addEventListener('hashchange', route);
  Kit.route = route;

  /* ---------- The intro ---------- */
  /**
   * Plays the page's intro if the first script in <head> asked for one (html.intro-on: once a session, or ?intro=1).
   * play({ end }) runs it and calls end() when its own exit is over; skip() jumps to the end state when the visitor
   * taps or presses Escape, Enter or Space; calm() is the reduced-motion version (a still frame, then a fade).
   * done(how) runs once, whatever happened: 'played', 'skipped', 'calm', 'failed' or 'none'.
   */
  Kit.intro = function ({ play, skip, calm, done, longest = 4200 }) {
    const el = document.getElementById('intro');
    const finishWith = (how) => { try { if (done) done(how); } catch (e) { console.error(e); } };
    if (!el || !root.classList.contains('intro-on')) { finishWith('none'); return; }
    try { sessionStorage.setItem('r3-intro-' + Kit.dir, '1'); } catch (e) { /* storage off: it may play again */ }
    root.classList.add('intro-lock');
    let over = false;
    const cleanup = () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onTap, true);
      window.removeEventListener('error', onError);
      clearTimeout(guard);
    };
    const end = (how) => {
      if (over) return;
      over = true;
      cleanup();
      root.classList.remove('intro-on', 'intro-lock', 'intro-playing', 'intro-calm');
      el.remove();
      finishWith(how);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      skipNow();
    };
    const onTap = (e) => { e.preventDefault(); skipNow(); };
    const onError = () => end('failed'); // anything broken while it plays: the page, now
    function skipNow() {
      if (over) return;
      cleanup();
      root.classList.add('intro-skipping');
      try { if (skip) skip(); } catch (e) { console.error(e); }
      setTimeout(() => { root.classList.remove('intro-skipping'); end('skipped'); }, 220);
    }
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onTap, true); // a tap anywhere: some pages lift their object above the overlay
    window.addEventListener('error', onError);
    const guard = setTimeout(() => end('failed'), longest + 1500); // stuck: never leave the page hidden
    if (Kit.calm()) {
      root.classList.add('intro-calm');
      try { if (calm) calm(); } catch (e) { console.error(e); }
      setTimeout(() => {
        el.style.transition = 'opacity 300ms ease';
        el.style.opacity = '0';
        setTimeout(() => end('calm'), 320);
      }, 700);
      return;
    }
    root.classList.add('intro-playing');
    try { play({ end: () => end('played'), over: () => over }); } catch (e) { console.error(e); end('failed'); }
  };

  /* ---------- Small helpers ---------- */
  Kit.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  Kit.ease = {
    out: (t) => 1 - Math.pow(1 - t, 3),
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outBack: (t, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  };
  /** Counts a number shown in `el` from `from` to `to` (text only; respects reduced motion). */
  Kit.count = function (el, from, to, ms = 900, format = Kit.amount) {
    if (!el) return;
    if (Kit.calm() || ms <= 0) { el.textContent = format(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      el.textContent = format(from + (to - from) * Kit.ease.out(t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  /** First time `el` comes on screen, run `fn` (once). */
  Kit.onSeen = function (el, fn, margin = '0px 0px -15% 0px') {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { rootMargin: margin });
    io.observe(el);
  };

  /* Tabs move with the arrow keys (the next tab is on the left in Arabic), Home and End, as on the site */
  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest && e.target.closest('[role="tablist"] [role="tab"]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const rtl = getComputedStyle(tab).direction === 'rtl';
    let i = tabs.indexOf(tab);
    if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = tabs.length - 1;
    else i = (i + ((e.key === 'ArrowLeft') === rtl ? 1 : -1) + tabs.length) % tabs.length;
    e.preventDefault();
    tabs[i].focus();
    tabs[i].click();
  });

  document.addEventListener('DOMContentLoaded', () => {
    setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false); // the page's own default (a dark-first page, the system) is not a choice to pass on
    route();
  });
})();
