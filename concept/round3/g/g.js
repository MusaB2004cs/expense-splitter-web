/* Direction G, «السدو الحديث»: the loom. The intro weaves the name row by row, the shuttle going right to left and
   back again, on the same warp lines the page sits on. On the home screen what each one paid is a thread; the threads
   weave into one band, and the band is cut into four equal pieces that go back to the four people. When a group is
   settled the strips that hung loose pull straight. Everything moves by transform and opacity only. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)', IO = 'cubic-bezier(0.65, 0, 0.35, 1)', WEAVE = 'cubic-bezier(0.45, 0, 0.25, 1)';

  /* ---------- The loom: threads weave into one band, the band is cut into equal pieces ---------- */
  const loom = $('#loom'), tracks = $('.loom-tracks', loom);
  const threads = [...loom.querySelectorAll('.thread')], pieces = [...loom.querySelectorAll('.piece')], guides = [...loom.querySelectorAll('.guide')];
  let started = false;
  function settle() { started = true; loom.classList.add('is-split'); }
  function runLoom() {
    if (started) return;
    started = true;
    const W = tracks.clientWidth, rowh = guides[1].offsetTop - guides[0].offsetTop;
    const sign = getComputedStyle(tracks).direction === 'rtl' ? -1 : 1;
    // the weave lines up across the joins: every piece of thread starts its pattern where the band would
    const phase = (from, len) => `${(-(sign < 0 ? W - from - len : from)).toFixed(1)}px`;
    threads.forEach((t) => { const at = +t.style.getPropertyValue('--at') / 380 * W, len = +t.style.getPropertyValue('--p') / 380 * W; t.style.setProperty('--bx', phase(at, len)); });
    pieces.forEach((p, j) => { let at = j * W / 4; p.querySelectorAll('b').forEach((b) => { const len = b.getBoundingClientRect().width; b.style.setProperty('--bx', phase(at, len)); at += len; }); });
    // 1. each thread goes to the middle row and lines up after the one before: one band of 380
    const joins = threads.map((t, i) => {
      const dx = sign * (+t.style.getPropertyValue('--at') / 380) * W, dy = (1.5 - i) * rowh;
      return t.animate([{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }], { duration: 900, delay: 120 + i * 110, easing: IO, fill: 'forwards' });
    });
    setTimeout(() => loom.classList.add('is-joined'), 260);
    // 2. the band is cut in four equal pieces, and each goes back to its row
    setTimeout(() => {
      loom.classList.add('is-split');
      joins.forEach((a) => a.cancel()); // hidden by the class from here
      pieces.forEach((p, j) => {
        const dx = sign * j * W / 4, dy = (1.5 - j) * rowh, cut = sign * (j - 1.5) * 7;
        p.animate([
          { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` },
          { transform: `translate(${(dx + cut).toFixed(1)}px, ${dy.toFixed(1)}px)`, offset: 0.22 },
          { transform: 'none' },
        ], { duration: 1050, delay: 60 + j * 90, easing: EXPO, fill: 'backwards' });
      });
    }, 1750);
  }
  function armLoom(delay) {
    // reduced motion: the threads fade into the equal pieces, nothing travels
    Kit.onSeen(loom, () => setTimeout(Kit.calm() ? settle : runLoom, Kit.calm() ? 900 : delay), '0px 0px -20% 0px');
  }

  /* ---------- The intro: the name is woven in, row by row ---------- */
  const name = $('#g-name'), rows = [...name.querySelectorAll('.g-row')];
  const show = (el, cls, delay = 0) => { if (!el) return; el.style.animationDelay = `${delay}ms`; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const timers = [];
  Kit.intro({
    longest: 3400,
    play({ end, over }) {
      $('.g-warp').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease', fill: 'forwards' });
      rows.forEach((row, i) => {
        const leftward = i % 2 === 0; // the first pass goes right to left, as Arabic is written; the next comes back
        const cover = $('.g-cover', row), weft = $('.g-weft', row), d = 460, delay = 260 + i * 160;
        cover.style.transformOrigin = leftward ? 'left center' : 'right center';
        weft.style.transformOrigin = leftward ? 'right center' : 'left center';
        cover.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: d, delay, easing: WEAVE, fill: 'both' });
        weft.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.999 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: d, delay, easing: WEAVE, fill: 'both' });
        weft.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: delay + d + 120, easing: 'ease', fill: 'forwards', composite: 'replace' });
      });
      // woven: the name goes to its place in the header and the page comes up on the same warp
      timers.push(setTimeout(() => {
        if (over()) return;
        const b = $('.brand svg').getBoundingClientRect(), w = $('.g-word', name).getBoundingClientRect();
        const dx = b.left + b.width / 2 - (w.left + w.width / 2), dy = b.top + b.height / 2 - (w.top + w.height / 2);
        name.animate([{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(b.width / w.width).toFixed(4)})` }], { duration: 820, easing: IO, fill: 'forwards' });
        $('.g-bg').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 320, easing: 'ease', fill: 'forwards' });
        $('.g-warp').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 700, easing: 'ease', fill: 'forwards' });
        root.classList.remove('intro-playing');
        $('.brand').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 740, fill: 'backwards' });
        show($('.top-nav'), 'fade-in', 480);
        document.querySelectorAll('.display .w').forEach((el, i) => show(el, 'rise-in', 420 + i * 110));
        show($('.loom'), 'fade-in', 640);
        show($('.hero-foot'), 'fade-in', 780);
        timers.push(setTimeout(end, 920));
      }, 2050));
    },
    skip() {
      timers.forEach(clearTimeout);
      root.classList.remove('intro-playing');
    },
    done(how) {
      armLoom(how === 'played' ? 600 : 400);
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

  /* ---------- The wheel ---------- */
  const deco = () => '<circle class="g-rim" r="98.4"/><circle class="g-hub" r="14"/><path class="g-eye" d="M0 -7L6 0L0 7L-6 0Z"/>';
  const pointer = '<svg class="wheel-pointer" viewBox="-14 -3 28 33" focusable="false" aria-hidden="true"><path class="g-tooth" d="M-12 0H12L0 26Z"/><path class="g-tooth-in" d="M-5 3.5H5L0 13.5Z"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'g', deco, pointer, flap: true, flapMax: 10, glowR: 95.6, buttons: { primary: 'btn btn-teal', ghost: 'btn btn-line' } });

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
  window.R3 = { wheel, runLoom };
})();
