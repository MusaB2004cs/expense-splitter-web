/* Direction J, «البطاقات»: the cards. The intro deals one card and turns it over: its face is the name, which goes up
   to the header. On the home screen each one's card slides onto the table showing what they paid, and goes face down
   into one pile, the pot, which counts up to 380; then the pile is dealt out again as a hand of four equal cards, 95
   each. A settled group turns your own card over. Everything moves by transform and opacity only. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.2, 0.9, 0.3, 1)';
  const LAND = 'cubic-bezier(0.25, 1.15, 0.5, 1)'; // a card lands with the smallest overshoot

  /* ---------- The table: into the pot face down, then dealt as equal cards ---------- */
  const table = $('#table'), deck = $('.deck', table), cards = [...table.querySelectorAll('.card')], potN = $('.pot-n', table);
  const K = cards.map((c) => parseFloat(c.style.getPropertyValue('--k')));
  const PAID = [240, 80, 60, 0];
  const TILT = [-4, 3, -2, 1.5]; // a pile is never quite square
  // every keyframe has the same list of functions, so the turn over (rotateY) is never mixed up with anything else
  const T = (x, y, r, ry, s = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r}deg) rotateY(${ry}deg) scale(${s})`;
  let started = false;
  table.classList.add('is-pooling');
  if (!Kit.calm()) { table.classList.add('is-waiting'); potN.textContent = '0'; } // the cards come onto an empty table
  function settle() { started = true; table.classList.remove('is-waiting', 'is-pooling'); table.classList.add('is-dealt'); }
  function runTable() {
    if (started) return;
    started = true;
    const w = cards[0].offsetWidth, h = cards[0].offsetHeight;
    const sp = parseFloat(getComputedStyle(deck).getPropertyValue('--sp')) || 0.76;
    const hand = (i) => T(K[i] * sp * w, K[i] * K[i] * 0.05 * h, K[i] * 7.5, 360); // the same place as the CSS gives it
    const pile = (i, ry) => T(0, -i * 1.5, TILT[i], ry);
    const SLIDE = 560, HOLD = 170, FLIP = 380, GAP = 420;
    let sum = 0;
    table.classList.remove('is-waiting');
    cards.forEach((c, i) => {
      const s = i * GAP, f = s + SLIDE + HOLD;
      // 1. the card slides onto the pile, face up: who, and what they paid
      c.animate([{ transform: T(w * 0.9, h * 0.45, 16, 0) }, { transform: pile(i, 0) }], { duration: SLIDE, delay: s, easing: LAND, fill: 'both' });
      $('.front', c).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: s, fill: 'backwards' });
      // 2. it goes face down into the pot, and the pot counts it
      c.animate([{ transform: pile(i, 0) }, { transform: pile(i, 180) }], { duration: FLIP, delay: f, easing: IO, fill: 'forwards' });
      const before = sum;
      sum += PAID[i];
      const after = sum;
      setTimeout(() => Kit.count(potN, before, after, 320, (n) => String(Math.round(n))), f + FLIP / 2);
    });
    // 3. all four face down; a breath; then the pile is dealt out as one hand, every card face up and equal
    const D = 3 * GAP + SLIDE + HOLD + FLIP + 300;
    setTimeout(() => {
      table.classList.add('is-dealt'); // while they lie face down, every face becomes a share
      cards.forEach((c, i) => c.animate([{ transform: pile(i, 180) }, { transform: hand(i) }], { duration: 780, delay: i * 70, easing: OUT, fill: 'forwards' }));
      setTimeout(() => table.classList.remove('is-pooling'), 320);
    }, D);
  }
  function armTable(delay) {
    // reduced motion: the hand is already dealt; what each paid fades into the equal share after a moment
    Kit.onSeen(table, () => setTimeout(Kit.calm() ? settle : runTable, Kit.calm() ? 900 : delay), '0px 0px -15% 0px');
  }

  /* ---------- The intro: one card dealt and turned over; its face is the name ---------- */
  const deal = $('.j-deal'), flip = $('.j-flip'), wrap = $('.j-cardwrap'), word = $('.j-word');
  const show = (el, cls, delay = 0) => { if (!el) return; el.style.animationDelay = `${delay}ms`; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const timers = [];
  Kit.intro({
    longest: 3300,
    play({ end, over }) {
      deal.animate([{ transform: 'translate(30vw, 70vh) rotate(-18deg)' }, { transform: 'none' }], { duration: 760, delay: 80, easing: LAND, fill: 'both' });
      flip.animate([{ transform: 'rotateY(180deg) scale(1)' }, { transform: 'rotateY(90deg) scale(1.08)' }, { transform: 'rotateY(0deg) scale(1)' }], { duration: 660, delay: 960, easing: IO, fill: 'both' });
      word.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1300, easing: 'ease-out', fill: 'both' });
      timers.push(setTimeout(() => {
        if (over()) return;
        const b = $('.brand svg').getBoundingClientRect(), r = word.getBoundingClientRect();
        const dx = b.left + b.width / 2 - (r.left + r.width / 2), dy = b.top + b.height / 2 - (r.top + r.height / 2);
        word.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(b.width / r.width).toFixed(4)})` }], { duration: 820, easing: IO, fill: 'forwards' });
        wrap.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.92)' }], { duration: 420, delay: 60, easing: 'ease', fill: 'forwards' });
        $('.j-bg').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 380, easing: 'ease', fill: 'forwards' });
        root.classList.remove('intro-playing');
        $('.brand').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 740, fill: 'backwards' });
        show($('.top-nav'), 'fade-in', 500);
        document.querySelectorAll('.display .w').forEach((el, i) => show(el, 'rise-in', 460 + i * 110));
        show($('.hero-foot'), 'fade-in', 700);
        show(table, 'fade-in', 620);
        timers.push(setTimeout(end, 920));
      }, 2050));
    },
    skip() {
      timers.forEach(clearTimeout);
      root.classList.remove('intro-playing');
    },
    done(how) {
      armTable(how === 'played' ? 500 : 400);
    },
  });

  /* ---------- A group: your card and the score sheet ---------- */
  const G = Kit.group;
  const money = (n) => `<span class="num">${Kit.amount(n)}</span><span class="cur">ر.س</span>`;
  const nameHtml = (m) => `<p class="l-name">${m.name}${m.you ? ' <span class="you-tag">(أنت)</span>' : ''}</p><p class="l-paid">دفع <span class="num">${m.paid.toFixed(2)}</span></p>`;
  function sheetHtml(settled) {
    const note = `<p class="ledger-note">حصّة كل واحد <span class="nb"><span class="num">${G.share.toFixed(2)}</span>&nbsp;ر.س</span>.</p>`;
    if (settled) {
      return `${note}<div class="sheet is-even"><div class="col"><h3 class="col-h">خالصين كلهم</h3><ul>${G.members.map((m) => `<li>${nameHtml(m)}<p class="l-amount">${money(0)}</p><p class="l-label">خالص</p></li>`).join('')}</ul></div></div>`;
    }
    const pos = G.members.filter((m) => m.balance > 0.004).sort((a, b) => b.balance - a.balance);
    const neg = G.members.filter((m) => m.balance < -0.004).sort((a, b) => (!!b.you - !!a.you) || (a.balance - b.balance));
    const item = (m) => `<li${m.you ? ' class="is-you"' : ''}>${nameHtml(m)}<p class="l-amount">${money(m.balance)}</p>${m.you ? '<p class="l-owe">عليك</p>' : ''}</li>`;
    const total = (list) => list.reduce((s, m) => s + Math.abs(m.balance), 0);
    const col = (cls, title, list) => `<div class="col ${cls}"><h3 class="col-h">${title}</h3><ul>${list.map(item).join('')}</ul><p class="col-sum">المجموع <span class="nb"><span class="num">${total(list).toFixed(2)}</span>&nbsp;ر.س</span></p></div>`;
    return `${note}<div class="sheet">${col('col-pos', 'لهم', pos)}${col('col-neg', 'عليهم', neg)}</div>`;
  }
  function showGroup(settled) {
    $('#ledger').innerHTML = sheetHtml(settled);
    const you = $('#you');
    $('.you-owe', you).hidden = settled;
    $('.you-done', you).hidden = !settled;
    $('.you-act', you).hidden = settled;
    you.classList.remove('is-celebrating');
    void you.offsetWidth;
    you.classList.toggle('is-settled', settled);
    you.classList.toggle('is-celebrating', settled);
  }

  /* ---------- The wheel: a clean ring, a chip for a hub, a card's tab for a pointer ---------- */
  const deco = () => '<circle class="j-rim" r="98.4"/><circle class="j-hub" r="12.5"/><circle class="j-hub-in" r="4.2"/>';
  const pointer = '<svg class="wheel-pointer" viewBox="-15 -2 30 36" focusable="false" aria-hidden="true"><path class="j-point" d="M-10 0H10A4 4 0 0 1 14 4V15L0 32L-14 15V4A4 4 0 0 1 -10 0Z"/><circle class="j-point-in" cx="0" cy="10" r="3"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'j', deco, pointer, flap: true, flapMax: 9, glowR: 98.2, buttons: { primary: 'btn btn-teal', ghost: 'btn btn-line' } });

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
  window.R3 = { wheel, runTable };
})();
