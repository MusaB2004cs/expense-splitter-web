/* Direction A, «المنصّة»: the page around one object. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const stage = $('#stage');
  let scene = null;

  /* ---------- The box ---------- */
  function mountScene() {
    if (window.A3D && stage) {
      try { scene = window.A3D.mount(stage, { theme: root.dataset.theme, word: window.R3Marks.worda, qaf: window.R3Marks.qafa, keep: /[?&]film=1/.test(location.search) }); } catch (e) { console.error(e); scene = null; }
    }
    if (!scene && stage) { // no WebGL: the page is complete without it
      stage.insertAdjacentHTML('afterbegin', '<div class="stage-fallback" aria-hidden="true"><svg viewBox="0 0 240 150"><rect x="20" y="40" width="200" height="96" rx="22" fill="var(--accent)"/><rect x="84" y="34" width="72" height="12" rx="6" fill="var(--gold)"/></svg></div>');
    }
  }
  mountScene();
  window.addEventListener('kit:theme', (e) => { if (scene) scene.setTheme(e.detail); });

  // A tap on the box drops a riyal in (three at most in the air)
  let inAir = 0;
  $('.stage-tap').addEventListener('click', () => {
    if (!scene || inAir >= 3 || Kit.calm() || root.classList.contains('intro-on')) return; // the tap that skips the intro drops nothing
    inAir++; scene.drop(); setTimeout(() => { inAir--; }, 1400);
  });

  // While the first screen scrolls away, the box turns a little, as on a turntable
  let ticking = false;
  function onScroll() {
    if (ticking || !scene || root.dataset.view !== 'home') return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const span = stage.offsetTop + stage.offsetHeight * 0.7;
      scene.setScroll(Kit.calm() ? 0 : window.scrollY / Math.max(1, span));
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- The intro ---------- */
  const intro = $('#intro');
  const copy = [$('.top'), $('.hero-copy')];
  Kit.intro({
    longest: 3600,
    play({ end }) {
      const r = stage.getBoundingClientRect();
      const dy = window.innerHeight * 0.5 - (r.top + r.height / 2);
      stage.style.transform = `translateY(${dy.toFixed(1)}px) scale(1.06)`;
      if (scene) {
        // On the dark stage the light comes up; on the light one the picture fades in
        if (root.dataset.theme === 'dark') scene.lightsUp(1100);
        else { const c = scene.canvas; c.style.opacity = '0'; c.getBoundingClientRect(); c.style.transition = 'opacity 700ms ease'; c.style.opacity = '1'; }
        scene.intro({ hold: 600, ms: 1300 });
      }
      setTimeout(() => intro.classList.add('is-word-in'), 1700);
      setTimeout(() => { // the hand-off: the page comes in around the box
        stage.style.transition = 'transform 900ms cubic-bezier(0.45, 0, 0.15, 1)';
        stage.style.transform = '';
        intro.style.transition = 'opacity 520ms ease';
        intro.style.opacity = '0';
        root.classList.remove('intro-playing');
        copy.forEach((el, i) => el && el.classList.add(i ? 'land-in-2' : 'land-in'));
        setTimeout(end, 940);
      }, 2500);
    },
    skip() {
      stage.style.transition = 'transform 200ms ease';
      stage.style.transform = '';
      root.classList.remove('intro-playing');
    },
    done() {
      stage.style.transition = '';
      stage.style.transform = '';
      if (scene) { scene.canvas.style.transition = ''; scene.canvas.style.opacity = ''; }
      if (scene) scene.wake();
    },
  });

  /* ---------- The group ---------- */
  const G = Kit.group;
  function balancesHtml(settled) {
    return G.members.map((m) => {
      const b = settled ? 0 : m.balance;
      const cls = b > 0.004 ? 'is-pos' : b < -0.004 ? 'is-neg' : 'is-zero';
      const label = b > 0.004 ? 'له' : b < -0.004 ? (m.you ? 'عليك' : 'عليه') : 'خالص';
      return `<li><span class="av" aria-hidden="true">${m.name[0]}</span>
        <div class="who"><p class="who-name">${m.name}${m.you ? ' <span class="you-tag">(أنت)</span>' : ''}</p>
        <p class="who-meta">دفع <span class="num">${m.paid.toFixed(2)}</span> · الحصّة <span class="num">${G.share.toFixed(2)}</span></p></div>
        <div class="bal ${cls}"><p class="bal-amount"><span class="num">${Kit.amount(b)}</span>&nbsp;ر.س</p><p class="bal-label">${label}</p></div></li>`;
    }).join('');
  }
  function showGroup(settled) {
    $('#balances').innerHTML = balancesHtml(settled);
    const you = $('#you');
    you.querySelector('.you-owe').hidden = settled;
    you.querySelector('.you-done').hidden = !settled;
    you.classList.toggle('is-celebrating', settled);
  }

  /* ---------- The wheel: a dial with a metal rim, a polished hub and a brass needle ---------- */
  const deco = () => `
    <defs>
      <linearGradient id="a-rim" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" style="stop-color:var(--rim-a)"/><stop offset="0.5" style="stop-color:var(--rim-b)"/><stop offset="1" style="stop-color:var(--rim-c)"/></linearGradient>
      <radialGradient id="a-hub" cx="0.36" cy="0.3" r="0.95"><stop offset="0" style="stop-color:var(--rim-a)"/><stop offset="0.55" style="stop-color:var(--rim-b)"/><stop offset="1" style="stop-color:var(--rim-c)"/></radialGradient>
    </defs>
    <circle r="97.7" fill="none" stroke="url(#a-rim)" stroke-width="4.7"/>
    <circle r="95.35" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="0.7"/>
    <circle r="99.65" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="0.5"/>
    <circle r="14" fill="url(#a-hub)"/>
    <circle r="14" fill="none" stroke="rgba(0,0,0,0.2)" stroke-width="0.6"/>
    <circle r="7.5" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="0.6"/>`;
  const pointer = `<svg class="wheel-pointer" viewBox="-15 -13 30 46" focusable="false" aria-hidden="true">
      <defs><linearGradient id="a-needle" x1="0" x2="1"><stop offset="0" style="stop-color:#F6E2A6"/><stop offset="0.5" style="stop-color:#CDA04A"/><stop offset="1" style="stop-color:#8C6322"/></linearGradient></defs>
      <path d="M0 31L-7.2 2.2A7.6 7.6 0 1 1 7.2 2.2Z" fill="url(#a-needle)"/>
      <circle r="2.6" fill="#FFF8E6" opacity="0.9"/></svg>`;
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'a', deco, pointer, pegs: true, pegR: 91.6, pegSize: 1.45, flap: true, glowR: 95.2 });

  // Wheel ⇄ vote: the vote stays as it is on the site; here it only says so
  document.querySelector('.modes').addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    document.querySelectorAll('.modes [role="tab"]').forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    const vote = tab.id === 'm-vote';
    $('#m-panel').setAttribute('aria-labelledby', tab.id);
    $('#wheel-tool').hidden = vote;
    let note = $('#vote-note');
    if (vote && !note) { $('#m-panel').insertAdjacentHTML('beforeend', '<p class="lede" id="vote-note" style="text-align:center;margin-top:40px">التصويت يبقى مثل ما هو في الموقع.</p>'); note = $('#vote-note'); }
    if (note) note.hidden = !vote;
  });

  /* ---------- Screens ---------- */
  window.addEventListener('kit:view', (e) => {
    const v = e.detail.view;
    if (v === 'group' || v === 'settled') showGroup(v === 'settled');
    if (v === 'home' && scene) { scene.resize(); onScroll(); }
  });
  window.R3 = { scene: () => scene, wheel };
})();
