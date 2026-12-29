/* Direction I, «نجد»: the parapet. The intro raises a Najdi parapet tooth by tooth, the name stands on it, and the
   wall goes down again as the page comes up. On the home screen what each one paid drops in as a course of mud brick,
   the parapet stands on the finished wall, and four equal openings are cut through it. A settled group's parapet gets
   its missing teeth. Everything moves by transform and opacity only. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.2, 0.9, 0.3, 1)';
  const DROP = 'cubic-bezier(0.32, 1.3, 0.55, 1)', BACK = 'cubic-bezier(0.34, 1.4, 0.64, 1)';

  /* ---------- The wall: courses, the parapet, the openings ---------- */
  const wall = $('#wall'), courses = [...wall.querySelectorAll('.course')], teeth = [...wall.querySelectorAll('.crown svg')], openings = [...wall.querySelectorAll('.opening')];
  let started = false;
  if (!Kit.calm()) wall.classList.add('is-waiting'); // the wall is built in front of you: until then, only the ground
  function settle() { started = true; wall.classList.remove('is-waiting'); wall.classList.add('is-cut', 'is-open'); }
  function runWall() {
    if (started) return;
    started = true;
    wall.classList.remove('is-waiting');
    // 1. the courses drop in, the first payer's at the bottom
    [2, 1, 0].forEach((ci, n) => {
      const c = courses[ci], d = c.offsetTop + c.offsetHeight + 2;
      c.animate([{ transform: `translateY(${-d}px)` }, { transform: 'none' }], { duration: 640, delay: n * 380, easing: DROP, fill: 'backwards' });
    });
    // 2. the parapet stands up on it
    teeth.forEach((t, i) => t.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 420, delay: 1250 + i * 34, easing: OUT, fill: 'backwards' }));
    // 3. four equal openings, cut from the right
    setTimeout(() => {
      wall.classList.add('is-cut');
      openings.forEach((o, j) => o.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 620, delay: j * 130, easing: BACK, fill: 'both' }));
      setTimeout(() => wall.classList.add('is-open'), 4 * 130 + 640);
    }, 2150);
  }
  function armWall(delay) {
    // reduced motion: the finished wall with its openings, after a moment, by a fade
    Kit.onSeen(wall, () => setTimeout(Kit.calm() ? settle : runWall, Kit.calm() ? 900 : delay), '0px 0px -15% 0px');
  }

  /* ---------- The intro: the parapet rises, the name stands on it ---------- */
  const word = $('.i-word'), ts = [...document.querySelectorAll('.i-t')], band = $('.i-band');
  const show = (el, cls, delay = 0) => { if (!el) return; el.style.animationDelay = `${delay}ms`; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const timers = [];
  Kit.intro({
    longest: 3300,
    play({ end, over }) {
      band.style.transformOrigin = 'right center';
      band.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 560, delay: 120, easing: IO, fill: 'both' });
      ts.forEach((t, i) => t.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 520, delay: 420 + i * 105, easing: BACK, fill: 'both' }));
      word.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 1180, easing: OUT, fill: 'both' });
      timers.push(setTimeout(() => {
        if (over()) return;
        const b = $('.brand svg').getBoundingClientRect(), w = word.getBoundingClientRect();
        const dx = b.left + b.width / 2 - (w.left + w.width / 2), dy = b.top + b.height / 2 - (w.top + w.height / 2);
        word.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(b.width / w.width).toFixed(4)})` }], { duration: 820, easing: IO, fill: 'forwards' });
        ts.forEach((t, i) => t.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 380, delay: (ts.length - 1 - i) * 45, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' }));
        band.style.transformOrigin = 'left center';
        band.animate([{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: 440, delay: 300, easing: IO, fill: 'forwards' });
        $('.i-bg').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 380, easing: 'ease', fill: 'forwards' });
        root.classList.remove('intro-playing');
        $('.brand').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 740, fill: 'backwards' });
        show($('.top-nav'), 'fade-in', 500);
        document.querySelectorAll('.display .w').forEach((el, i) => show(el, 'rise-in', 460 + i * 110));
        document.querySelectorAll('.hero-words > :not(.display)').forEach((el) => show(el, 'fade-in', 700));
        show(wall, 'fade-in', 640);
        timers.push(setTimeout(end, 920));
      }, 2050));
    },
    skip() {
      timers.forEach(clearTimeout);
      root.classList.remove('intro-playing');
    },
    done(how) {
      armWall(how === 'played' ? 500 : 400);
    },
  });

  /* ---------- A group ---------- */
  const G = Kit.group;
  function rowHtml(m, b) {
    const label = b > 0.004 ? 'له' : b < -0.004 ? (m.you ? 'عليك' : 'عليه') : 'خالص';
    const tone = b > 0.004 ? ' is-pos' : m.you && b < -0.004 ? ' is-you' : '';
    return `<li><div class="row-who"><p class="row-name">${m.name}${m.you ? ' <span class="you-tag">(أنت)</span>' : ''}</p><p class="row-meta">دفع <span class="num">${m.paid.toFixed(2)}</span> · الحصّة <span class="num">${G.share.toFixed(2)}</span></p></div>
      <div class="row-bal${tone}"><p class="row-amount"><span class="num">${Kit.amount(b)}</span><span class="cur">ر.س</span></p><p class="row-label">${label}</p></div></li>`;
  }
  function showGroup(settled) {
    $('#balances').innerHTML = G.members.map((m) => rowHtml(m, settled ? 0 : m.balance)).join('');
    const you = $('#you');
    $('.you-owe', you).hidden = settled;
    $('.you-done', you).hidden = !settled;
    you.classList.remove('is-celebrating');
    void you.offsetWidth;
    you.classList.toggle('is-celebrating', settled);
  }

  /* ---------- The wheel: a parapet all round ---------- */
  // the rim is a mud wall with its row of small triangular vents, as on Najdi houses
  const vents = Array.from({ length: 18 }, (_, i) => `<path class="i-vent" d="M0 -3.2L3.2 2.4H-3.2Z" transform="rotate(${(i * 20 + 10).toFixed(1)}) translate(0 -91.6)"/>`).join('');
  const deco = () => `<circle class="i-base" r="91.6"/>${vents}<circle class="i-hub" r="13"/><path class="i-hub-in" d="M0 -6.5L6 4.5H-6Z"/>`;
  const pointer = '<svg class="wheel-pointer" viewBox="-15 -2 30 34" focusable="false" aria-hidden="true"><path class="i-point" d="M-13 0H13L0 25Z"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'i', deco, pointer, flap: true, flapMax: 9, glowR: 84.8, buttons: { primary: 'btn btn-teal', ghost: 'btn btn-line' } });

  // Wheel ⇄ vote: the vote stays as it is on the site; here it only says so
  $('.modes').addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    document.querySelectorAll('.modes [role="tab"]').forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    const vote = tab.id === 'm-vote';
    $('#m-panel').setAttribute('aria-labelledby', tab.id);
    $('#wheel-tool').hidden = vote;
    let n = $('#vote-note');
    if (vote && !n) { $('#m-panel').insertAdjacentHTML('beforeend', '<p class="lede" id="vote-note" style="margin-top:40px">التصويت يبقى مثل ما هو في الموقع.</p>'); n = $('#vote-note'); }
    if (n) n.hidden = !vote;
  });

  /* ---------- Screens ---------- */
  window.addEventListener('kit:view', (e) => {
    const v = e.detail.view;
    if (v === 'group' || v === 'settled') showGroup(v === 'settled');
  });
  window.R3 = { wheel, runWall };
})();
