/* Direction D, «ليلة المجلس»: one warm light in the dark. The intro: what each one paid is a light, and the lights
   drift together into one point that the page keeps. Lower down, the one light becomes four equal lights (the fair
   share). A group, once square, gets the same light behind «خالصين». Lights move only by transform and opacity. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const SHARE = 95, TALLEST = 240;
  const scaleOf = (paid) => (paid > 0 ? Math.sqrt(paid / TALLEST) : 0.16); // by area; the one who paid nothing is an ember

  /* ---------- How it works: four lights gather into one; one becomes four equal lights ---------- */
  const pool = $('#pool');
  const orbs = [...pool.querySelectorAll('.p-orb')];
  const whole = $('.p-whole', pool);
  const nums = [...pool.querySelectorAll('.p-names b')];
  let pooled = false;
  function even() { pool.classList.add('is-even'); nums.forEach((n) => { n.textContent = String(SHARE); }); }
  function runPool() {
    if (pooled) return;
    pooled = true;
    if (Kit.calm()) { even(); return; }
    const stage = $('.p-stage', pool).getBoundingClientRect();
    const cx = stage.left + stage.width / 2;
    const dxs = orbs.map((o) => { const r = o.getBoundingClientRect(); return cx - (r.left + r.width / 2); });
    const k = (o) => scaleOf(+o.style.getPropertyValue('--paid'));
    const eq = Math.sqrt(SHARE / TALLEST);
    orbs.forEach((o, i) => {
      o.animate([{ transform: `translateX(0) scale(${k(o)})`, opacity: 1 }, { transform: `translateX(${dxs[i].toFixed(1)}px) scale(${(k(o) * 0.5).toFixed(3)})`, opacity: 0 }], { duration: 900, delay: i * 70, easing: IO, fill: 'forwards' });
    });
    whole.animate([{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 800, delay: 640, easing: OUT, fill: 'forwards' });
    setTimeout(() => {
      whole.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.45)' }], { duration: 700, easing: IO, fill: 'forwards' });
      orbs.forEach((o, i) => {
        o.getAnimations().forEach((a) => a.cancel());
        o.animate([{ transform: `translateX(${dxs[i].toFixed(1)}px) scale(0.25)`, opacity: 0 }, { transform: `translateX(0) scale(${eq.toFixed(3)})`, opacity: 1 }], { duration: 950, delay: 60 + i * 50, easing: IO, fill: 'backwards' });
      });
      pool.classList.add('is-even');
      nums.forEach((n) => Kit.count(n, +n.dataset.paid, SHARE, 950, (v) => String(Math.round(v))));
    }, 1900);
  }
  function armPool() {
    if (Kit.calm()) { pooled = true; even(); return; }
    Kit.onSeen(pool, () => setTimeout(runPool, 250), '0px 0px -25% 0px');
  }

  /* ---------- The intro ---------- */
  const intro = $('#intro');
  const lights = [...intro.querySelectorAll('.i-light')];
  const one = $('.i-one', intro), word = $('.i-word', intro), night = $('.i-night', intro);
  const heroLight = $('#hero-light');
  // where each light starts, around the point they meet (in parts of the smaller side of the screen)
  const START = [[-0.36, -0.2], [0.32, -0.27], [0.38, 0.15], [-0.26, 0.25]];
  const show = (els, cls) => els.forEach((el) => { if (el) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); } });
  Kit.intro({
    longest: 4000,
    play({ end }) {
      const u = Math.min(innerWidth, innerHeight), wide = Math.min(1.5, Math.max(1, innerWidth / innerHeight));
      lights.forEach((l, i) => {
        const x = START[i][0] * u * wide, y = START[i][1] * u, s = scaleOf(+l.dataset.v);
        const bx = x * 0.4 - y * 0.22, by = y * 0.4 + x * 0.14; // a gentle bend on the way in, never a straight line
        l.animate([{ opacity: 0, transform: `translate(${x}px, ${y}px) scale(${s * 0.55})` }, { opacity: 1, transform: `translate(${x}px, ${y}px) scale(${s})` }], { duration: 700, delay: 140 + i * 120, easing: OUT, fill: 'both' });
        l.animate([{ transform: `translate(${x}px, ${y}px) scale(${s})` }, { transform: `translate(${bx}px, ${by}px) scale(${s * 0.82})`, offset: 0.55 }, { transform: 'translate(0px, 0px) scale(0.42)' }], { duration: 1150 + i * 40, delay: 950 + i * 85, easing: IO, fill: 'forwards' });
        l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 950 + i * 85 + 1050 + i * 40, fill: 'forwards' });
      });
      // the point they make: it flares a little, then rests
      one.animate([{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1.22)', offset: 0.45 }, { opacity: 1, transform: 'scale(1)' }], { duration: 1000, delay: 1900, easing: OUT, fill: 'both' });
      word.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 2380, easing: OUT, fill: 'both' });
      setTimeout(() => { // the hand-off: the name goes, the point settles where the page keeps it, the night lifts
        word.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' });
        const from = one.getBoundingClientRect(), to = heroLight.getBoundingClientRect();
        if (to.width > 0) {
          const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
          one.getAnimations().forEach((a) => a.cancel());
          one.style.opacity = '1';
          const k = to.width / from.width, core = $('.core', one);
          one.animate([{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${k.toFixed(4)})` }], { duration: 850, easing: IO, fill: 'forwards' });
          // the halo grows to the page's light; the bright point keeps its size, so the swap does not show
          if (core) core.animate([{ transform: 'none' }, { transform: `scale(${(1 / k).toFixed(4)})` }], { duration: 850, easing: IO, fill: 'forwards' });
        } else {
          one.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' });
        }
        night.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 820, easing: 'ease', fill: 'forwards' });
        setTimeout(() => {
          root.classList.remove('intro-playing');
          heroLight.style.opacity = '0';
          show([$('.top')], 'fade-in');
          show([...document.querySelectorAll('.display .ln'), $('.hero .lede'), $('.ctas')], 'rise-in');
          document.querySelectorAll('.display .ln').forEach((el, i) => { el.style.animationDelay = `${i * 120}ms`; });
          $('.hero .lede').style.animationDelay = '240ms';
          $('.ctas').style.animationDelay = '340ms';
        }, 260);
        setTimeout(() => { heroLight.style.opacity = ''; one.style.visibility = 'hidden'; }, 870); // the page's own light takes over
        setTimeout(end, 1000);
      }, 3020);
    },
    skip() { root.classList.remove('intro-playing'); },
    done() { armPool(); },
  });

  /* ---------- A group: your number, then the list ---------- */
  const G = Kit.group;
  function rowHtml(m, b) {
    const cls = b > 0.004 ? 'is-pos' : b < -0.004 ? 'is-neg' : 'is-zero';
    const label = b > 0.004 ? 'له' : b < -0.004 ? (m.you ? 'عليك' : 'عليه') : 'خالص';
    return `<li><div><p class="row-name">${m.name}${m.you ? ' <span class="you-tag">(أنت)</span>' : ''}</p>
      <p class="row-meta">دفع <span class="num">${m.paid.toFixed(2)}</span> · الحصّة <span class="num">${G.share.toFixed(2)}</span></p></div>
      <div class="row-bal ${cls}"><p class="row-amount"><span class="num">${Kit.amount(b)}</span><span class="cur">ر.س</span></p><p class="row-label">${label}</p></div></li>`;
  }
  function showGroup(settled) {
    $('#balances').innerHTML = G.members.map((m) => rowHtml(m, settled ? 0 : m.balance)).join('');
    const you = $('#you');
    $('.you-owe', you).hidden = settled;
    $('.you-done', you).hidden = !settled;
    you.classList.toggle('is-done', settled);
    you.classList.remove('is-celebrating');
    void you.offsetWidth;
    you.classList.toggle('is-celebrating', settled);
  }

  /* ---------- The wheel ---------- */
  const deco = () => '<circle class="d-rim-band" r="97.6"/><circle class="d-rim" r="99.3"/><circle class="d-rim-in" r="95.6"/><circle class="d-hub" r="13"/><circle class="d-hub-ring" r="13"/><circle class="d-hub-dot" r="2.8"/>';
  const pointer = '<svg class="wheel-pointer" viewBox="-13 -4 26 44" focusable="false" aria-hidden="true"><path class="d-needle" d="M0 38C-2 26-9 14-9 6A9 9 0 0 1 9 6C9 14 2 26 0 38Z"/><circle class="d-needle-dot" cy="5.5" r="2.6"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'd', deco, pointer, flap: true, flapMax: 10, glowR: 94.6, buttons: { primary: 'btn btn-gold', ghost: 'btn btn-line' } });

  // Wheel ⇄ vote: the vote stays as it is on the site; here it only says so
  $('.modes').addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    document.querySelectorAll('.modes [role="tab"]').forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    const vote = tab.id === 'm-vote';
    $('#m-panel').setAttribute('aria-labelledby', tab.id);
    $('#wheel-tool').hidden = vote;
    let n = $('#vote-note');
    if (vote && !n) { $('#m-panel').insertAdjacentHTML('beforeend', '<p class="lede" id="vote-note" style="margin-top:40px;text-align:center">التصويت يبقى مثل ما هو في الموقع.</p>'); n = $('#vote-note'); }
    if (n) n.hidden = !vote;
  });

  /* ---------- Screens ---------- */
  window.addEventListener('kit:view', (e) => {
    const v = e.detail.view;
    if (v === 'group' || v === 'settled') showGroup(v === 'settled');
  });
  window.R3 = { wheel, runPool };
})();
