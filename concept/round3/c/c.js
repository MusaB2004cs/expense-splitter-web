/* Direction C, «الملصق»: the brand teal as a poster, very big words, and the level: bars of what each one paid,
   evening out to the line everyone ends on. Bars move only by scaleY, the line only by scaleX. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const TALLEST = 240, SHARE = 95;

  /* ---------- The level ---------- */
  const level = $('#level');
  const bars = [...level.querySelectorAll('.lv-bar')];
  const nums = [...level.querySelectorAll('.lv-names b')];
  const paidOf = (b) => parseFloat(b.style.getPropertyValue('--paid')) || 0;
  const setBars = (even) => bars.forEach((b) => b.style.setProperty('--k', ((even ? SHARE : paidOf(b)) / TALLEST).toFixed(4)));
  let even = false;
  function levelOut() {
    if (even) return;
    even = true;
    setBars(true);
    level.classList.add('is-level');
    nums.forEach((n) => Kit.count(n, +n.dataset.paid, SHARE, 900, (v) => String(Math.round(v))));
  }
  setBars(false);
  // Once the poster has been on screen for a moment, the bars even out (with reduced motion: already even)
  function armLevel() {
    if (Kit.calm()) { levelOut(); return; }
    Kit.onSeen(level, () => setTimeout(levelOut, 900), '0px 0px -20% 0px');
  }

  /* ---------- The intro: the name wipes in from the right, flies to the header, the poster is set ---------- */
  const intro = $('#intro');
  const mark = $('#intro-mark');
  const markIn = mark.firstElementChild;
  Kit.intro({
    longest: 3000,
    play({ end }) {
      const wipe = { duration: 820, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' };
      mark.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], wipe);
      markIn.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], wipe);
      setTimeout(() => {
        const c = mark.getBoundingClientRect(), t = $('.brand svg').getBoundingClientRect();
        mark.getAnimations().concat(markIn.getAnimations()).forEach((a) => a.cancel());
        const to = `translate(${(t.left - c.left).toFixed(1)}px, ${(t.top - c.top).toFixed(1)}px) scale(${(t.width / c.width).toFixed(4)})`;
        mark.animate([{ transform: 'none' }, { transform: to }], { duration: 760, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' });
        intro.classList.add('is-clear'); // the poster under it is the same teal: the overlay goes, the name stays
        // the poster is set only once the name has nearly landed, so the name never crosses the rising lines
        setTimeout(() => {
          root.classList.remove('intro-playing');
          $('.poster').classList.add('ln-in');
          [$('.hero .lede'), $('.ctas')].forEach((el) => el.classList.add('land-in'));
          [$('.top-nav'), $('.lv-names')].forEach((el) => el.classList.add('fade-in'));
          setTimeout(end, 1000);
        }, 520);
      }, 1250);
    },
    skip() { root.classList.remove('intro-playing'); },
    done() {
      $('.poster').classList.remove('ln-in');
      armLevel();
    },
  });

  /* ---------- A group: the band with your number and the group's level, then the list ---------- */
  const G = Kit.group;
  const mini = $('#mini-bars');
  mini.insertAdjacentHTML('afterbegin', G.members.map((m) => `<span class="mini-bar${m.you ? ' is-you' : ''}" data-paid="${m.paid}"></span>`).join(''));
  const minis = [...mini.querySelectorAll('.mini-bar')];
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
    you.querySelector('.you-owe').hidden = settled;
    you.querySelector('.you-done').hidden = !settled;
    you.classList.remove('is-celebrating');
    you.getBoundingClientRect();
    you.classList.toggle('is-celebrating', settled);
    // square: every bar on the line, yours (gold) included
    requestAnimationFrame(() => minis.forEach((b) => b.style.setProperty('--k', ((settled ? G.share : +b.dataset.paid) / TALLEST).toFixed(4))));
  }

  /* ---------- The wheel: a bold teal rim, a gold hub, a chunky needle ---------- */
  const deco = () => '<circle class="c-rim" r="96.6"/><circle class="c-hub" r="15"/><circle class="c-hub-ring" r="15"/><circle class="c-hub-dot" r="4.6"/>';
  const pointer = '<svg class="wheel-pointer" viewBox="-20 -6 40 50" focusable="false" aria-hidden="true"><path class="c-needle" d="M-15 -3H15Q19 -3 19 1V11L0 41L-19 11V1Q-19 -3 -15 -3Z"/><circle class="c-needle-dot" cy="8" r="4.6"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'c', deco, pointer, pegs: false, flap: true, flapMax: 12, glowR: 95.4, buttons: { primary: 'btn btn-gold', ghost: 'btn btn-outline' } });

  // Wheel ⇄ vote: the vote stays as it is on the site; here it only says so
  document.querySelector('.modes').addEventListener('click', (e) => {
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
  window.R3 = { wheel, levelOut };
})();
