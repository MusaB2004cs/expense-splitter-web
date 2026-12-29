/* Direction K, «الأفضل من الكل»: the best of the eleven together. The intro joins the name's letters on the teal field
   and sends the word up to the header. On the home screen what each one paid runs together into one gold sum on a
   gold rule; the rule breaks into four equal pieces and four equal shares land on them. A settled group spells
   «خالصين» letter by letter and weaves the one Sadu band in under it. Everything moves by transform and opacity. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)', IO = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const DROP = 'cubic-bezier(0.34, 1.45, 0.64, 1)', GATHER = 'cubic-bezier(0.55, 0, 0.75, 0.2)';
  const centreOf = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const toward = (el, [cx, cy], s) => { const [x, y] = centreOf(el); return `translate(${(cx - x).toFixed(1)}px, ${(cy - y).toFixed(1)}px) scale(${s})`; };

  /* ---------- The sum: four amounts run into one gold sum, its rule breaks into four equal pieces ---------- */
  const eq = $('#eq'), stage = $('.eq-stage', eq), sum = $('.eq-sum', eq);
  const paid = [...eq.querySelectorAll('.eq-paid')], shares = [...eq.querySelectorAll('.eq-share')], segs = [...eq.querySelectorAll('.eq-seg')];
  let started = false;
  if (!Kit.calm()) eq.classList.add('is-waiting'); // the rule is drawn with the sum
  function settle() { started = true; eq.classList.remove('is-waiting'); eq.classList.add('is-split'); }
  function runSplit() {
    if (started) return;
    started = true;
    const mid = centreOf(stage);
    // joined, each piece covers half the gap on either side of it, and the four read as one rule
    const gap = parseFloat(getComputedStyle(stage).columnGap) || 24;
    const joined = (s) => `scaleX(${(1 + (gap + 2) / s.offsetWidth).toFixed(4)})`;
    // 1. what each one paid runs to the middle…
    const gathers = paid.map((el, i) => el.animate([{ transform: 'none', opacity: 1 }, { transform: toward(el, mid, 0.35), opacity: 0 }], { duration: 640, delay: i * 70, easing: GATHER, fill: 'forwards' }));
    // 2. …and is one gold number there, on one gold rule
    const sumIn = sum.animate([{ transform: 'scale(0.55)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 560, easing: EXPO, fill: 'forwards' });
    segs.forEach((s) => s.animate([{ transform: 'scaleX(0)' }, { transform: joined(s) }], { duration: 720, delay: 620, easing: IO, fill: 'forwards' }));
    // 3. the rule breaks into four equal pieces, and four equal shares land on them
    setTimeout(() => {
      eq.classList.add('is-split');
      gathers.forEach((a) => a.cancel()); // hidden by the class from here
      const sumOut = sum.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.86)', opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      sumOut.onfinish = () => { sumIn.cancel(); sumOut.cancel(); };
      segs.forEach((s) => s.animate([{ transform: joined(s) }, { transform: 'scaleX(1)' }], { duration: 640, delay: 140, easing: EXPO, fill: 'forwards' }));
      shares.forEach((el, i) => el.animate([{ transform: toward(el, mid, 0.35), opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 820, delay: 60 + i * 70, easing: EXPO, fill: 'backwards' }));
      setTimeout(() => eq.classList.remove('is-waiting'), 900);
    }, 1900);
  }
  function armSplit(delay) {
    // reduced motion: the amounts fade to the shares, nothing travels
    Kit.onSeen(eq, () => setTimeout(Kit.calm() ? settle : runSplit, Kit.calm() ? 900 : delay), '0px 0px -20% 0px');
  }

  /* ---------- The intro: the name's letters join on the teal field ---------- */
  const word = $('#k-word'), parts = [...word.querySelectorAll('.k-part')];
  const show = (el, cls, delay = 0) => { if (!el) return; el.style.animationDelay = `${delay}ms`; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const timers = [];
  Kit.intro({
    longest: 3300,
    play({ end, over }) {
      const r = word.getBoundingClientRect(), W = r.width, H = r.height;
      const apart = { q: 0.15 * W, t: 0, h: -0.15 * W }; // ق stands off to the right, ة to the left
      let mark = 0;
      parts.forEach((p) => {
        const dx = apart[p.dataset.l];
        p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 120, fill: 'both' });
        if (dx) p.animate([{ translate: `${dx.toFixed(1)}px 0` }, { translate: '0 0' }], { duration: 980, delay: 560, easing: EXPO, fill: 'backwards' });
        if (p.classList.contains('k-mark')) p.animate([{ transform: `translateY(${(-0.3 * H).toFixed(1)}px)` }, { transform: 'none' }], { duration: 600, delay: 1000 + mark++ * 55, easing: DROP, fill: 'backwards' });
      });
      // the word goes to its place in the header, and the poster is set around it
      timers.push(setTimeout(() => {
        if (over()) return;
        const b = $('.brand svg').getBoundingClientRect(), w = word.getBoundingClientRect();
        const dx = b.left + b.width / 2 - (w.left + w.width / 2), dy = b.top + b.height / 2 - (w.top + w.height / 2);
        word.animate([{ transform: 'none' }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(b.width / w.width).toFixed(4)})` }], { duration: 820, easing: IO, fill: 'forwards' });
        $('.k-bg').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 300, easing: 'ease', fill: 'forwards' });
        root.classList.remove('intro-playing');
        $('.brand').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 740, fill: 'backwards' }); // there the moment the word lands
        show($('.top-nav'), 'fade-in', 480);
        document.querySelectorAll('.display .w').forEach((el, i) => show(el, 'rise-in', 400 + i * 90));
        show(eq, 'fade-in', 640);
        show($('.hero-foot'), 'fade-in', 760);
        timers.push(setTimeout(end, 900));
      }, 2050));
    },
    skip() {
      timers.forEach(clearTimeout);
      root.classList.remove('intro-playing');
    },
    done(how) {
      armSplit(how === 'played' ? 700 : 400);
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

  /* ---------- The wheel: flat, a solid hub with a gold heart, a heavy pointer ---------- */
  const deco = () => '<circle class="k-hub" r="15"/><circle class="k-hub-in" r="5.5"/>';
  const pointer = '<svg class="wheel-pointer" viewBox="-14 -3 28 34" focusable="false" aria-hidden="true"><path class="k-needle" d="M-10 0H10L0 25Z"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'k', deco, pointer, flap: true, flapMax: 10, glowR: 98.4, buttons: { primary: 'btn btn-ink', ghost: 'btn btn-line' } });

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
  window.R3 = { wheel, runSplit };
})();
