/* Direction H, «القهوة»: the dallah. The intro draws it in one gold line and sets it down on the page. On the home
   screen it pours into four finjans, the first on the right as coffee is served, and moves on from cup to cup until all
   four hold the same; the pot's 380 goes down by 95 at each. A settled group shakes the empty cup. Everything moves by
   transform, opacity and the line's own dash, nothing else. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';

  /* ---------- The pour ---------- */
  const pour = $('#pour'), dallah = $('#dallah'), stream = $('.stream', pour);
  const coffee = [...pour.querySelectorAll('.coffee')], who = [...pour.querySelectorAll('.who')], potN = $('.pot-n', pour);
  const CUPX = [420, 320, 220, 120];
  const REST = [565, 270, 0];
  const POSE = (i) => [CUPX[i] + 136.9, 204.5, -35]; // the spout's tip right over the cup, at y 150
  const tf = ([x, y, r]) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r}deg) scale(0.8) translate(-105px, -256px)`;
  let started = false;
  function settle() { started = true; pour.classList.add('is-poured'); who.forEach((w) => w.classList.add('is-full')); potN.textContent = '0'; }
  function runPour() {
    if (started) return;
    started = true;
    const MOVE0 = 700, POUR = 560, MOVE = 420, BACK = 760;
    const T = MOVE0 + 4 * POUR + 3 * MOVE + BACK;
    const frames = [];
    const kf = (t, pose, easing = 'linear') => frames.push({ offset: Math.min(1, t / T), transform: tf(pose), easing });
    let t = 0;
    kf(0, REST, IO);
    t += MOVE0;
    for (let i = 0; i < 4; i++) {
      kf(t, POSE(i));
      const start = t;
      // the stream falls, the cup fills, the stream stops at the cup
      const x = CUPX[i];
      stream.animate([
        { transform: `translate(${x}px, 152px) scaleY(0)`, opacity: 1 },
        { transform: `translate(${x}px, 152px) scaleY(1)`, opacity: 1, offset: 0.28 },
        { transform: `translate(${x}px, 152px) scaleY(1)`, opacity: 1, offset: 0.7 },
        { transform: `translate(${x}px, 242px) scaleY(0)`, opacity: 1 },
      ], { duration: POUR, delay: start, easing: 'linear' });
      coffee[i].animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 400, delay: start + 110, easing: OUT, fill: 'forwards' });
      setTimeout(() => {
        who[i].classList.add('is-full');
        Kit.count(potN, 380 - 95 * i, 380 - 95 * (i + 1), 360, (n) => String(Math.round(n)));
      }, start + 220);
      t += POUR;
      kf(t, POSE(i), IO);
      if (i < 3) {
        // the host straightens a little and steps to the next guest
        const [x0] = POSE(i), [x1] = POSE(i + 1);
        kf(t + MOVE / 2, [(x0 + x1) / 2, 196, -16], IO);
        t += MOVE;
      }
    }
    kf(t, POSE(3), IO);
    t += BACK;
    kf(t, REST);
    dallah.animate(frames, { duration: T, fill: 'forwards' });
    setTimeout(() => pour.classList.add('is-poured'), T - BACK / 2);
  }
  function armPour(delay) {
    // reduced motion: the cups are simply full, and the numbers change
    Kit.onSeen(pour, () => setTimeout(Kit.calm() ? settle : runPour, Kit.calm() ? 900 : delay), '0px 0px -15% 0px');
  }

  /* ---------- The intro: the dallah draws itself, the name appears, both go to their places ---------- */
  const big = $('.h-dallah-big'), word = $('.h-word');
  const show = (el, cls, delay = 0) => { if (!el) return; el.style.animationDelay = `${delay}ms`; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const timers = [];
  const fly = (el, to, ms) => {
    const a = el.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (a.left + a.width / 2), dy = to.top + to.height / 2 - (a.top + a.height / 2);
    return el.animate([{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(to.width / a.width).toFixed(4)})` }], { duration: ms, easing: IO, fill: 'forwards' });
  };
  Kit.intro({
    longest: 3500,
    play({ end, over }) {
      pour.classList.add('is-handing');
      big.querySelectorAll('path').forEach((p, i) => p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1000, delay: 120 + i * 130, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'both' }));
      word.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 1150, easing: OUT, fill: 'both' });
      timers.push(setTimeout(() => {
        if (over()) return;
        root.classList.remove('intro-playing');
        // the name to the header, the dallah to its place on the page
        fly(word, $('.brand svg').getBoundingClientRect(), 820);
        const to = $('.h-line', dallah).getBoundingClientRect(), from = $('.h-line', big).getBoundingClientRect();
        const s = to.width / from.width, b = big.getBoundingClientRect();
        // the drawing's lines sit inside the svg box: move the box so the lines land on the page's lines
        const dx = to.left + to.width / 2 - (from.left + from.width / 2) - (from.left + from.width / 2 - (b.left + b.width / 2)) * (s - 1);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2) - (from.top + from.height / 2 - (b.top + b.height / 2)) * (s - 1);
        big.animate([{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${s.toFixed(4)})` }], { duration: 900, easing: IO, fill: 'forwards' });
        $('.h-bg').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, delay: 260, easing: 'ease', fill: 'forwards' });
        $('.brand').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 740, fill: 'backwards' });
        show($('.top-nav'), 'fade-in', 480);
        document.querySelectorAll('.hero-words > *').forEach((el, i) => show(el, 'rise-in', 380 + i * 110));
        ['.ground', '.cups'].forEach((s2) => show($(s2, pour), 'fade-in', 620));
        pour.querySelectorAll('.pour-stage > span, .pour-note').forEach((el) => show(el, 'fade-in', 760));
        timers.push(setTimeout(() => { pour.classList.remove('is-handing'); end(); }, 960));
      }, 2050));
    },
    skip() {
      timers.forEach(clearTimeout);
      root.classList.remove('intro-playing');
      pour.classList.remove('is-handing');
    },
    done(how) {
      pour.classList.remove('is-handing');
      armPour(how === 'played' ? 500 : 400);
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
  const deco = () => '<circle class="h-ring" r="99.2"/><circle class="h-ring-2" r="95.6"/><circle class="h-hub" r="12"/><circle class="h-hub-in" r="4.2"/>';
  const pointer = '<svg class="wheel-pointer" viewBox="-14 -4 28 42" focusable="false" aria-hidden="true"><path class="h-drop" d="M0 34C-7 22 -11 15 -11 9A11 11 0 0 1 11 9C11 15 7 22 0 34Z"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'h', deco, pointer, flap: true, flapMax: 9, glowR: 90.2, buttons: { primary: 'btn btn-teal', ghost: 'btn btn-line' } });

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
  window.R3 = { wheel, runPour };
})();
