/* Direction B, «الحلقة»: the whole, split into equal parts. One ring carries the idea on every screen: on the home
   page it splits the outing's 380 between however many you are; on a group it is the group, your part in coral; when
   everyone is square its parts close into one ring. Arcs move only by stroke-dashoffset and rotation. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const R = 78;
  const TOTAL = 380, MIN = 2, MAX = 10;

  /* ---------- Rings ---------- */
  // n arcs plus, on top, a coral copy of the first: yours. Colour never animates; the copy fades.
  function makeRing(g, count) {
    const arcs = [];
    for (let i = 0; i <= count; i++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', R);
      c.setAttribute('pathLength', '360');
      c.setAttribute('class', i === count ? 'ring-arc is-you' : 'ring-arc');
      c.style.strokeDashoffset = '360';
      c.style.transform = 'rotate(270deg)';
      c.style.opacity = '0';
      g.appendChild(c);
      arcs.push(c);
    }
    return { arcs: arcs.slice(0, count), you: arcs[count] };
  }
  function place(c, start, len) {
    c.style.strokeDashoffset = String(360 - Math.max(0.001, len));
    c.style.transform = `rotate(${(start - 90).toFixed(3)}deg)`;
  }
  /** Splits a ring into n equal parts with gap degrees between them (0: one closed ring). */
  function layout(ring, n, gap, youOn = true) {
    const step = 360 / n;
    ring.arcs.forEach((c, i) => {
      if (i < n) { place(c, i * step + gap / 2, step - gap); c.style.opacity = '1'; }
      else { c.style.strokeDashoffset = '360'; c.style.transform = 'rotate(270deg)'; c.style.opacity = '0'; } // folds away at the top
    });
    place(ring.you, gap / 2, step - gap);
    ring.you.style.opacity = youOn ? '1' : '0';
  }
  const still = (ring, fn) => { // a change with no transition
    const all = [...ring.arcs, ring.you];
    all.forEach((c) => { c.style.transition = 'none'; });
    fn();
    root.getBoundingClientRect();
    all.forEach((c) => { c.style.transition = ''; });
  };

  /* ---------- Home: 380 between however many you are ---------- */
  const ringEl = $('#ring');
  const hero = makeRing($('#ring-arcs'), MAX);
  const note = $('#ring-note');
  const GAP = 4;
  let people = 4, liveTimer = 0;
  function placeNote() {
    const a = ((360 / people / 2 - 90) * Math.PI) / 180;
    note.style.transform = `translate(${(103 * Math.cos(a)).toFixed(2)}px, ${(103 * Math.sin(a)).toFixed(2)}px)`;
  }
  function setPeople(next, animate) {
    next = Math.max(MIN, Math.min(MAX, next));
    const before = TOTAL / people;
    people = next;
    $('#people').textContent = String(people);
    layout(hero, people, GAP);
    placeNote();
    Kit.count($('#each'), before, TOTAL / people, animate ? 520 : 0);
    document.querySelectorAll('.step-btn').forEach((b) => {
      const d = +b.dataset.step;
      b.setAttribute('aria-disabled', String((d < 0 && people <= MIN) || (d > 0 && people >= MAX)));
    });
    if (animate) {
      clearTimeout(liveTimer);
      liveTimer = setTimeout(() => { $('#ring-live').textContent = `العدد ${people}: لكل واحد ${Kit.money(TOTAL / people)}.`; }, 450);
    }
  }
  document.querySelector('.stepper').addEventListener('click', (e) => {
    const b = e.target.closest('.step-btn');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    setPeople(people + +b.dataset.step, true);
  });
  still(hero, () => setPeople(4, false));
  note.style.transition = 'none'; root.getBoundingClientRect(); note.style.transition = '';

  /* ---------- The intro: the ring draws itself, splits into four, the name; then the page is set around it ---------- */
  const intro = $('#intro');
  const whole = ringEl.querySelector('.ring-whole');
  let drawing = null;
  Kit.intro({
    longest: 3300,
    play({ end }) {
      const r = ringEl.getBoundingClientRect();
      const s = Math.min(1.45, (Math.min(innerWidth, innerHeight) * 0.66) / r.width);
      const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
      ringEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${s.toFixed(3)})`;
      still(hero, () => { hero.arcs.forEach((c) => { c.style.opacity = '0'; }); hero.you.style.opacity = '0'; });
      whole.style.opacity = '1';
      drawing = whole.animate([{ strokeDashoffset: 360 }, { strokeDashoffset: 0 }], { duration: 1000, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' });
      setTimeout(() => { // the whole becomes four touching parts, then they part; yours turns coral
        still(hero, () => layout(hero, people, 0, false));
        whole.style.opacity = '0';
        hero.you.style.transition = 'stroke-dashoffset 640ms var(--ease-io), transform 640ms var(--ease-io), opacity 520ms ease 200ms';
        layout(hero, people, GAP);
      }, 1040);
      setTimeout(() => ringEl.classList.add('b-word-in'), 1250);
      setTimeout(() => { // the hand-off
        ringEl.classList.replace('b-word-in', 'b-word-out');
        ringEl.style.transition = 'transform 820ms cubic-bezier(0.65, 0, 0.35, 1)';
        ringEl.style.transform = '';
        intro.style.transition = 'opacity 480ms ease';
        intro.style.opacity = '0';
        root.classList.remove('intro-playing');
        $('.top').classList.add('fade-in');
        $('.hero-copy').classList.add('land-in');
        [$('.ring-total'), $('.stepper')].forEach((el) => el.classList.add('land-in-2'));
        [$('.ring-each'), $('.ring-label'), note].forEach((el) => el.classList.add('fade-in'));
        setTimeout(end, 900);
      }, 2250);
    },
    skip() {
      ringEl.style.transition = 'transform 200ms ease';
      ringEl.style.transform = '';
      if (drawing) drawing.cancel();
      whole.style.opacity = '0';
      still(hero, () => layout(hero, people, GAP));
      root.classList.remove('intro-playing');
    },
    calm() { still(hero, () => layout(hero, people, GAP)); },
    done() {
      ringEl.style.transition = '';
      ringEl.style.transform = '';
      ringEl.classList.remove('b-word-in', 'b-word-out');
      hero.you.style.transition = '';
      if (drawing) { drawing.cancel(); drawing = null; }
      whole.style.opacity = '';
    },
  });

  /* ---------- A group: a ring of five, and the balances on one zero line ---------- */
  const G = Kit.group;
  const pos = makeRing($('#pos-arcs'), G.members.length);
  const youEl = $('#you');
  const list = $('#balances');
  const most = Math.max(...G.members.map((m) => Math.abs(m.balance)));
  function valueHtml(m, b) {
    const tag = b > 0.004 ? 'له' : b < -0.004 ? (m.you ? 'عليك' : 'عليه') : 'خالص';
    return `<span class="nb"><span class="num">${Kit.amount(b)}</span>&nbsp;ر.س</span><span class="bar-tag">${tag}</span>`;
  }
  list.innerHTML = G.members.map((m) => {
    const b = m.balance;
    const bar = Math.abs(b) > 0.004 ? `<span class="bar ${b > 0 ? 'is-pos' : 'is-neg'}" style="--v:${(Math.abs(b) / most).toFixed(4)}"></span>` : '';
    return `<li class="bar-row">
      <div class="bar-who"><p class="bar-name">${m.name}${m.you ? ' <span class="you-tag">(أنت)</span>' : ''}</p>
      <p class="bar-meta">دفع <span class="num">${m.paid.toFixed(2)}</span> · الحصّة <span class="num">${G.share.toFixed(2)}</span></p></div>
      <div class="bar-plot" aria-hidden="true">${bar}</div>
      <p class="bar-val">${valueHtml(m, b)}</p></li>`;
  }).join('');
  list.classList.add('is-zero');
  still(pos, () => layout(pos, G.members.length, 6));

  function showGroup(settled) {
    list.querySelectorAll('.bar-row').forEach((row, i) => { row.querySelector('.bar-val').innerHTML = valueHtml(G.members[i], settled ? 0 : G.members[i].balance); });
    requestAnimationFrame(() => requestAnimationFrame(() => list.classList.toggle('is-zero', settled)));
    youEl.querySelector('.pos-owe').hidden = settled;
    youEl.querySelector('.pos-done').hidden = !settled;
    youEl.classList.remove('is-celebrating');
    youEl.getBoundingClientRect();
    youEl.classList.toggle('is-settled', settled);
    youEl.classList.toggle('is-celebrating', settled);
    layout(pos, G.members.length, settled ? 0 : 6, !settled); // square: the parts close into one ring, yours turns teal
  }

  /* ---------- The wheel: flat slices, an ink rim and hub, an ink needle ---------- */
  const deco = () => '<circle class="b-rim" r="98.4"/><circle class="b-hub" r="11"/><circle class="b-hub-dot" r="3.6"/>';
  const pointer = '<svg class="wheel-pointer" viewBox="-13 -5 26 34" focusable="false" aria-hidden="true"><path class="b-needle" d="M-11 -3H11L0 27Z"/></svg>';
  const wheel = window.Wheel.create($('#wheel-tool'), { key: 'b', deco, pointer, pegs: false, flap: true, flapMax: 9, glowR: 96.6 });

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
  window.R3 = { wheel, setPeople: (k) => setPeople(k, true) };
})();
