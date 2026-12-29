/*
 * قطّة / Gatta — the calculator's cards (direction L, from J's Baloot evening).
 *
 * Beside the calculator's words, the same answer as a hand of cards: one card a person, their share (equal split) or
 * what they get back or still owe (who paid what). When the calculator first splits, or the number of people
 * changes, the hand is dealt from the deck: under 600 ms, transform and opacity only. Reduced motion and the flat
 * version for weak phones: the cards simply fade in. A picture only (aria-hidden): the words beside it say everything.
 *
 *   Gatta.cards(host)          -> { show(state), point(index), stop() }
 *   Gatta.cards.short(amount)  an amount short enough for a card
 * show() takes what quick-calc.js knows: { people: [{ name, amount, tone }], others, full | shares }; a person without a name shows their number.
 */
(function () {
  'use strict';
  const Gatta = (window.Gatta = window.Gatta || {});
  const MAX = 6; // more than this: five cards and a «+N» card
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /** An amount short enough for a card. The exact figure is always in the text beside it. */
  function short(amount) {
    const n = Math.abs(amount);
    if (n >= 999999.5) return (n / 1e6).toFixed(n < 9995000 ? 2 : 1).replace(/\.?0+$/, '') + 'M';
    if (n >= 10000) return Math.round(n).toLocaleString('en-US');
    return n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  }

  function cards(host) {
    const motion = Gatta.motion || { reduced: () => true, lite: () => true, watch() {} };
    let key = '';
    let figures = false;
    let pointed = -1;
    let running = [];

    const face = (p, i) => {
      const tone = p.tone ? ' is-' + p.tone : '';
      const who = p.name ? `<bdi class="card-who">${esc(p.name)}</bdi>` : `<span class="card-who card-n">${i + 1}</span>`;
      const amount = p.amount != null && p.amount !== '' ? `<span class="card-amt">${esc(p.amount)}</span>` : '';
      return `<li class="card${tone}${amount ? '' : ' is-blank'}" style="--k:${i}">${who}${amount}</li>`;
    };

    function deal() {
      running.forEach((a) => a.cancel());
      running = [];
      const hand = [...host.querySelectorAll('.card')];
      if (!hand.length || !host.animate) return;
      const flat = motion.reduced() || motion.lite();
      const deck = host.getBoundingClientRect();
      const from = [deck.left + deck.width / 2, deck.top - 12];
      motion.watch(700);
      hand.forEach((el, i) => {
        if (flat) {
          running.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: i * 20, easing: 'linear', fill: 'backwards' }));
          return;
        }
        const r = el.getBoundingClientRect();
        const dx = from[0] - (r.left + r.width / 2), dy = from[1] - (r.top + r.height / 2);
        running.push(el.animate([
          { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${i % 2 ? 8 : -8}deg) scale(0.9)`, opacity: 0 },
          { opacity: 1, offset: 0.35 },
          { transform: 'none', opacity: 1 },
        ], { duration: 380, delay: i * 35, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', composite: 'add', fill: 'backwards' }));
      });
    }

    function show(state) {
      const people = state.people || [];
      const n = people.length;
      const shown = n > MAX ? people.slice(0, MAX - 1) : people;
      const rest = n - shown.length;
      const has = people.some((p) => p.amount != null && p.amount !== '');
      const total = shown.length + (rest ? 1 : 0);
      const html = shown.map(face).join('') +
        (rest ? `<li class="card is-more" style="--k:${shown.length}"><span class="card-who">${esc(state.others || '')}</span><span class="card-amt">+${rest}</span></li>` : '');
      host.innerHTML = `<ol class="cards-hand" style="--n:${total}" role="presentation">${html}</ol>`;
      if (pointed >= 0) point(pointed);
      const now = (state.full !== undefined ? 'paid' : 'equal') + ':' + total;
      const fresh = has && (!figures || now !== key);
      key = now;
      figures = has;
      if (fresh) deal();
    }

    function point(index) {
      pointed = index;
      host.querySelectorAll('.card').forEach((el, i) => el.classList.toggle('is-pointed', i === index));
    }

    function stop() {
      running.forEach((a) => a.cancel());
      running = [];
    }

    return { show, point, stop };
  }

  cards.short = short;
  Gatta.cards = cards;
})();
