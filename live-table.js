/*
 * قطّة / Gatta — a live table: people around it, and what their numbers say drawn on it
 *
 * The calculator and a group's balances use the same one. Whoever draws it hands over what they have already worked out,
 * and says the same in words beside it: the table is a picture only, so its host is aria-hidden.
 *
 * Two pictures. Shares: the bill is in the box, and everyone's share comes out of it. Transfers: what each one paid is
 * stacked in front of them, money runs from seat to seat, and «خالصين» is pressed when everybody is even.
 *
 * Numbers change at once; coins set off when there has been no change for a moment. Nothing is measured on the page: every
 * place follows from the table's width (table.js). In the app itself everything takes 240 ms and no coins travel.
 */
(function () {
  'use strict';

  const { motion, table, sound } = window.Gatta || {};
  if (!motion || !table || typeof ResizeObserver !== 'function') return; // the words are enough
  const { play, fade, arc, ride, wipe, press, reel, lineAt, ease, time, reduced, lite } = motion;

  const PAUSE = 280; // ms without a change before coins set off
  const TONES = ['pos', 'owe', 'zero'];
  const PERSON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" focusable="false"><circle cx="12" cy="8.2" r="4"/><path d="M4.6 20c.5-4.3 3.5-6.4 7.4-6.4s6.9 2.1 7.4 6.4z"/></svg>';
  const COIN = '<span class="coin"><svg focusable="false"><use href="#g-coin"/></svg></span>';
  const SETTING = '<div class="table-top"></div><svg class="runner" focusable="false"><use href="#g-runner"/></svg>' +
    '<div class="pot"><svg class="box-art" focusable="false"><use href="#g-box-empty"/></svg><svg class="box-art pot-full" focusable="false"><use href="#g-box"/></svg></div>' +
    '<span class="act-sum" hidden></span><span class="stamp stamp-lg act-stamp" data-i18n="stampAllSettled"></span>';
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
  const write = (el, text) => { if (el.textContent !== text) el.textContent = text; };

  /**
   * liveTable(host, { compact }): host is an empty .table.live-table; compact lays a lower one. It returns
   *
   * show({ people: [{ name, initial, amount, tone, coins }], others, sum, full, shares, transfers: [{ from, to, amount }], even, quiet })
   *   people     everyone, in order. amount is text; coins (0 to 6) is the height of their stack
   *   others     the name under the «+N» seat, when there are more people than places
   *   sum        what is in the box (text, '' while it's empty); full: money in the box, but no figure
   *   shares     does everyone get a share out of the box?
   *   even       nobody owes anything: the stamp. quiet: it was pressed before, so it's simply there
   * point(i)     the visitor is busy with person i (-1: with nobody): they stand out at the table
   * stop()       the host is about to be thrown away
   */
  window.Gatta.liveTable = function liveTable(host, { compact = false } = {}) {
    host.innerHTML = SETTING;
    const one = (selector) => host.querySelector(selector);
    const [full, sum, stamp] = ['.pot-full', '.act-sum', '.act-stamp'].map(one);
    stamp.textContent = typeof window.t === 'function' ? window.t('stampAllSettled') : '';
    const sitting = []; // one for each place: { seat, stack, x, y, back, bounds }
    let lines = [];     // what runs between them: { el, path, to, amount, tag }
    let coins = [];
    let scene = null;
    let size = null;
    let named = true;   // is there a name over the amounts?
    let plan = null;
    let side = 0;
    let drawn = '';
    let timer = 0;
    let seen = false;   // is it on screen?

    const brisk = () => !!host.closest('#app-shell');
    const hear = (name) => { if (sound && !brisk()) sound[name](); }; // the switch for it is on the home page
    const moves = () => seen && !reduced() && !document.hidden;

    /* ---- Numbers: the old one slides up and the new one in ---- */
    function roll(el, text, moving) {
      const before = el.dataset.now || '';
      if (before === text) return;
      el.dataset.now = text;
      if (!moving || !before || !text) { write(el, text); return; }
      el.innerHTML = reel([before, text]);
      const strip = el.querySelector('.reel-strip');
      strip.style.transform = lineAt(1, 2);
      const a = play(strip, [{ transform: lineAt(0, 2) }, { transform: lineAt(1, 2) }]);
      if (a) a.onfinish = () => write(el, el.dataset.now);
    }

    /* ---- People: everybody moves up when someone joins or leaves ---- */
    function pile(discs, n, moving) {
      while (discs.childElementCount > n) discs.lastElementChild.remove();
      for (let i = discs.childElementCount; i < n; i++) {
        discs.append(make('<i class="disc"></i>'));
        if (moving) play(discs.lastElementChild, [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], { duration: time.ui, delay: i * (brisk() ? 10 : 30), easing: ease.fall });
      }
    }

    function sit(moving) {
      const { shown, more } = table.seating(scene.people, size.width);
      const people = more ? [...shown, { name: named ? scene.others : '', initial: '+' + more, more: true }] : shown;
      while (sitting.length > people.length) { const s = sitting.pop(); s.seat.remove(); s.stack.remove(); }
      table.places(people.length, size).forEach((p, i) => {
        const person = people[i];
        const at = plan.seat(p);
        let s = sitting[i];
        const joins = !s;
        if (joins) {
          s = sitting[i] = { seat: make(table.seat({ name: '', amount: '' }, p, 'span')), stack: make(table.stack(0, p)) };
          host.append(s.stack, s.seat);
        }
        [s.seat, s.stack].forEach((el) => {
          el.style.setProperty('--c', p.c);
          el.style.setProperty('--s', p.s);
          el.classList.toggle('is-back', p.back);
        });
        if (moving && joins) play(s.seat, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none' }], { duration: brisk() ? time.ui : time.scene, easing: ease.soft });
        else if (moving && (s.x !== at.x || s.y !== at.y)) {
          // Added to a slide that is still running, so quick taps on «+» stay smooth
          const slide = (el, x, y) => play(el, [{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }, { transform: 'translate(0, 0)' }], { duration: brisk() ? time.ui : time.scene, composite: 'add' });
          slide(s.seat, s.x - at.x, s.y - at.y);
          slide(s.stack, (s.x - at.x) * 0.68, (s.y - at.y) * 0.62);
        }
        Object.assign(s, at, { bounds: plan.bounds(p), figure: (person.amount || '').replace(/^[+−]/, '') });

        TONES.forEach((tone) => s.seat.classList.toggle('is-' + tone, person.tone === tone));
        s.seat.classList.toggle('is-more', !!person.more);
        s.seat.classList.toggle('is-you', !!person.you);
        const face = s.seat.firstElementChild;
        if (face.dataset.look !== (person.initial || 'person')) {
          face.dataset.look = person.initial || 'person';
          if (person.initial) face.textContent = person.initial; else face.innerHTML = PERSON;
        }
        write(s.seat.querySelector('.seat-name'), person.name || '');
        roll(s.seat.querySelector('.seat-amt'), person.amount || '', moving);
        pile(s.stack.firstElementChild, person.coins || 0, moving);
      });
    }

    /* ---- Money on its way: out of the box, or from seat to seat ---- */
    function routes() {
      if (scene.shares) return sitting.map((s, to) => ({ key: 'box>' + to, to, route: table.share(s, plan) }));
      const last = sitting.length - 1; // with a «+N» seat, everyone who isn't shown sits there
      const found = new Map();
      let over = 0;
      (scene.transfers || []).forEach(({ from, to, amount }) => {
        const a = Math.min(from, last);
        const b = Math.min(to, last);
        const key = a + '>' + b;
        if (a === b) return;
        if (found.has(key)) { found.get(key).amount = ''; return; } // several of them behind one «+N» seat: no single figure
        const route = table.transfer(sitting[a], sitting[b], plan, { next: Math.abs(a - b) === 1, over });
        if (route.passes) over += 1;
        const told = sitting[a].figure === amount || sitting[b].figure === amount; // one of the two says it already
        found.set(key, { key, to: b, route, amount: told ? '' : amount, pays: true });
      });
      return [...found.values()];
    }

    function label() { // the amount on a transfer that neither end tells, where there is room for it
      lines.forEach((l) => { if (l.tag) l.tag.remove(); l.tag = null; });
      if (lines.length > (size.width < 480 ? 4 : 6)) return;
      const taken = sitting.map((s) => s.bounds);
      lines.forEach((l) => {
        if (!l.amount) return;
        const spot = table.label(l.path.at, 14 + l.amount.length * 8.4, 22, taken);
        if (!spot) return;
        taken.push(spot.box);
        l.tag = make(`<span class="arc-tag" style="left:${spot.x.toFixed(1)}px;top:${spot.y.toFixed(1)}px"><span></span></span>`);
        l.tag.firstChild.textContent = l.amount;
        host.append(l.tag);
      });
    }

    function clear() {
      lines.forEach((l) => { l.el.remove(); if (l.tag) l.tag.remove(); });
      coins.forEach((coin) => coin.remove());
      lines = [];
      coins = [];
    }

    function run() {
      const moving = moves();
      const plain = brisk() || lite(); // no travelling, just there
      const gap = scene.shares ? 45 : 130;
      if (!lines.length) {
        lines = routes().map(({ route, to, amount, pays }) => {
          const path = arc(route.from, route.to, route.lift, route.aside);
          const el = make(table.line(path, pays ? 'is-pay' : ''));
          host.append(el);
          return { el, path, to, amount };
        });
        label();
        if (moving) {
          lines.forEach(({ el, path, tag }, k) => {
            const when = { duration: plain ? time.ui : time.scene, delay: plain ? 0 : k * gap };
            if (plain) play(el, [{ opacity: 0 }, { opacity: 1 }], when);
            else wipe(path.side).forEach((frames, inside) => play(inside ? el.firstElementChild : el, frames, when));
            if (tag) play(tag.firstChild, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'none' }], { duration: time.ui, delay: when.delay + (plain ? 0 : 200) });
          });
        } else if (seen && reduced()) lines.forEach(({ el }) => fade(el));
      }
      if (moving && !plain) {
        coins.forEach((coin) => coin.remove());
        coins = lines.map(({ path, to }, k) => {
          const coin = host.appendChild(make(COIN));
          const a = play(coin, ride(path, { size: size.avatar * 0.46, turn: 220, land: 0.85 }), { duration: time.arc, delay: k * gap, easing: 'linear' });
          if (a) a.onfinish = () => {
            coin.remove();
            hear(scene.shares ? 'tink' : 'tok');
            if (sitting[to]) play(sitting[to].seat.firstElementChild, [{ transform: 'scale(1.14)' }, { transform: 'none' }], { easing: ease.soft });
          };
          return coin;
        });
      }
      if (scene.even && !host.classList.contains('is-settled')) {
        if (!seen && sight && !scene.quiet) return; // it waits until somebody is there to see it
        host.classList.add('is-settled');
        if (scene.quiet) return;
        if (moving) press(stamp, { onLand: () => hear('thud'), shake: lite() || brisk() ? [] : [...host.querySelectorAll('.table-top, .runner, .pot, .seat')] });
        else if (seen && reduced()) fade(stamp);
      }
    }

    function update(moving) {
      const way = document.documentElement.dir === 'ltr' ? -1 : 1;
      if (way !== side) { side = way; plan = table.plan(size, side); moving = false; } // mirrored: nobody walks across
      sit(moving);
      host.classList.toggle('is-busy', sitting.some((s) => s.y > plan.front - size.ry * 0.2)); // somebody sits right at the front, where the stamp would go
      full.style.opacity = scene.sum || scene.full ? 1 : 0;
      sum.hidden = !scene.sum;
      roll(sum, scene.sum || '', moving);
      if (!scene.even) host.classList.remove('is-settled');

      const wanted = routes();
      const key = [side, size.width, ...wanted.map((r) => r.key)].join(' ');
      if (key !== drawn) { drawn = key; clear(); } else if (lines.length) {
        lines.forEach((l, i) => { l.amount = wanted[i].amount; });
        label();
      }
      clearTimeout(timer);
      if (!wanted.length && !scene.even) return;
      if (moving) timer = setTimeout(run, brisk() ? 0 : PAUSE); else run();
    }

    function fit(width) {
      size = table.measure(width, { compact, amounts: named }); // without names, one line under each seat is enough
      side = 0;
      const px = { '--rx': size.rx, '--ry': size.ry, '--av': size.avatar, '--pot': size.pot, '--tag': size.tag.h, '--tag-w': size.tag.w };
      Object.entries(px).forEach(([name, value]) => host.style.setProperty(name, value + 'px'));
      if (scene) update(false);
    }

    let waiting = 0;
    const sizes = new ResizeObserver((entries) => {
      const width = Math.round(entries[entries.length - 1].contentRect.width);
      if (!width || (size && size.width === width)) return; // hidden, or only its height changed
      cancelAnimationFrame(waiting);
      waiting = requestAnimationFrame(() => fit(width));
    });
    sizes.observe(host);

    let met = false;
    const sight = typeof IntersectionObserver === 'function' && new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting;
      if (seen && scene && scene.even && size) run();
      if (!seen || met) return;
      met = true; // the first time, people take their seats
      if (moves() && !brisk()) sitting.forEach((s, i) => play(s.seat, [{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'none' }], { duration: time.scene, delay: i * 55, easing: ease.soft }));
    }, { threshold: 0.25 });
    if (sight) sight.observe(host);

    return {
      show(next) {
        const first = !scene;
        const names = next.people.some((person) => person.name);
        scene = next;
        if (!size || names === named) {
          named = names;
          if (size) update(!first && moves());
          else host.style.setProperty('--tag', table.measure(0, { compact, amounts: named }).tag.h + 'px'); // no width yet, but the room under each seat is known: nothing moves when it comes
          return;
        }
        named = names;
        fit(size.width);
      },
      point(i) { sitting.forEach((s, k) => s.seat.classList.toggle('is-active', i >= 0 && k === Math.min(i, sitting.length - 1))); },
      stop() { clearTimeout(timer); cancelAnimationFrame(waiting); sizes.disconnect(); if (sight) sight.disconnect(); },
    };
  };
})();
