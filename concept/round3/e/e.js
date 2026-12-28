/* Direction E, «الفاتورة»: the bill. The intro prints it out of a slot, line by line, and tears its foot into four equal
   shares; the page is then set around it. On later visits the bill is already printed, and tears once when seen.
   A square group prints «خالصين» on its statement. Paper moves only by transform; the masks only cut edges. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const IO = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

  /* ---------- The bill: printed, then torn into equal shares ---------- */
  const bill = $('#bill'), paper = $('#bill-paper'), body = $('.bill-body', bill);
  const stubs = [...bill.querySelectorAll('.stub')];
  let torn = false;
  function tear(animate) {
    if (torn) return;
    torn = true;
    bill.classList.add('is-torn');
    if (!animate || Kit.calm()) return;
    body.animate([{ transform: 'none' }, { transform: 'translateY(-4px)', offset: 0.35 }, { transform: 'none' }], { duration: 440, easing: OUT });
    stubs.forEach((s, i) => {
      const rest = getComputedStyle(s).transform; // where each share comes to rest
      s.animate([{ transform: 'none' }, { transform: 'translateY(5px)', offset: 0.2 }, { transform: rest }], { duration: 680 + i * 40, delay: i * 50, easing: OUT, fill: 'backwards' });
    });
  }
  /** The paper comes out of the slot in four pushes, as a till printer feeds it. */
  function print() {
    const move = 'cubic-bezier(0.3, 0.6, 0.4, 1)';
    const at = (y, offset, easing = 'linear') => ({ transform: `translateY(${y}%)`, offset, easing });
    const a = paper.animate([at(-100, 0, move), at(-77, 0.17), at(-77, 0.23, move), at(-53, 0.41), at(-53, 0.47, move), at(-28, 0.65), at(-28, 0.71, move), at(-6, 0.89), at(-6, 0.93, move), at(0, 1)], { duration: 1500, fill: 'both' });
    a.onfinish = () => a.cancel(); // its end is where the paper sits anyway
    return a;
  }

  /* ---------- The intro ---------- */
  const show = (el, cls, delay = 0) => { if (!el) return; el.style.animationDelay = `${delay}ms`; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  Kit.intro({
    longest: 3600,
    play({ end }) {
      // it prints in the middle of the screen, then takes its place beside the words
      const r = bill.getBoundingClientRect();
      const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
      const centred = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      bill.style.transform = centred;
      print();
      setTimeout(() => tear(true), 1650);
      setTimeout(() => {
        bill.style.transform = '';
        bill.animate([{ transform: centred }, { transform: 'none' }], { duration: 850, easing: IO });
        root.classList.remove('intro-playing');
        show($('.top'), 'fade-in', 250);
        show($('.hero-copy'), 'rise-in', 320);
        show($('.how'), 'fade-in', 500);
        setTimeout(end, 950);
      }, 2500);
    },
    skip() {
      root.classList.remove('intro-playing');
      paper.getAnimations().forEach((a) => a.cancel());
      bill.style.transform = '';
      tear(false);
    },
    done(how) {
      if (how === 'none') Kit.onSeen($('.bill-stubs', bill), () => setTimeout(() => tear(true), 600), '0px 0px -12% 0px'); // when the shares themselves are in sight
      else tear(false);
    },
  });

  /* ---------- A group: a statement ---------- */
  const G = Kit.group;
  function rowHtml(m, b) {
    const label = b > 0.004 ? 'له' : b < -0.004 ? (m.you ? 'عليك' : 'عليه') : 'خالص';
    return `<li><p class="row-line"><span class="row-name">${m.name}${m.you ? ' <span class="you-tag">(أنت)</span>' : ''}</span><i aria-hidden="true"></i><span class="row-amount"><span class="num">${Kit.amount(b)}</span><span class="cur">ر.س</span></span></p>
      <p class="row-sub"><span>دفع <span class="num">${m.paid.toFixed(2)}</span> · الحصّة <span class="num">${G.share.toFixed(2)}</span></span><span class="row-label">${label}</span></p></li>`;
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

  /* ---------- The wheel: a dial ---------- */
  let ticks = '';
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180, major = i % 6 === 0, r1 = major ? 89.4 : 91.4, r2 = 96.6;
    ticks += `<line class="e-tick${major ? ' is-major' : ''}" x1="${(r1 * Math.sin(a)).toFixed(2)}" y1="${(-r1 * Math.cos(a)).toFixed(2)}" x2="${(r2 * Math.sin(a)).toFixed(2)}" y2="${(-r2 * Math.cos(a)).toFixed(2)}"/>`;
  }
  const deco = () => `${ticks}<circle class="e-edge" r="86"/><circle class="e-hub" r="11"/><circle class="e-hub-dot" r="2.4"/>`;
  const pointer = '<svg class="wheel-pointer" viewBox="-9 0 18 38" focusable="false" aria-hidden="true"><path class="e-needle" d="M-8 0H8L0 36Z"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'e', deco, pointer, flap: true, flapMax: 12, glowR: 84.6, buttons: { primary: 'btn btn-ink', ghost: 'btn btn-line' } });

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
  window.R3 = { wheel, tear };
})();
