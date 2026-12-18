/*
 * قطّة / Gatta — the table (سفرة): where people sit, and what is stacked in front of them
 *
 * One table is reused everywhere: the hero, the story, and later the calculator and a group's page. The shape is
 * CSS (.table in index.html); this file decides who sits where, so that names and amounts never touch.
 *
 * Angles: 0° is the start side (right in Arabic, left in English), 90° is the front, towards the reader. Seats
 * spread from -40° through the front to 220°; the gap at the back belongs to the box.
 *
 * The places are plain geometry, so they are also tested in Node (tests/table.test.js).
 */
(function (root, factory) {
  'use strict';
  const table = factory();
  if (typeof module === 'object' && module.exports) module.exports = table;
  else (root.Gatta = root.Gatta || {}).table = table;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FIRST = -40;
  const LAST = 220;
  /* Up to five people have set places. Four leave the front open, as in the hero, where it's the empty seat */
  const FEW = [[], [90], [15, 165], [15, 90, 165], [FIRST, 25, 155, LAST], [FIRST, 25, 90, 155, LAST]];
  const GAP = 6;   // free pixels around every seat

  /** Seats a table shows at this width. With more people the last place becomes «+N» for everyone else. */
  const capacity = (width) => (width < 480 ? 6 : width < 768 ? 8 : 10);

  /** Sizes for a table `width` px wide. `amounts`: is there a second line under each name? */
  function measure(width, { amounts = true } = {}) {
    const wide = width >= 768;
    const avatar = wide ? 52 : 44;
    const tag = { w: wide ? 92 : 68, h: amounts ? 36 : 18 };
    const rx = Math.min(width / 2 - tag.w / 2 - 4, 400);
    const ry = Math.round(Math.min(150, Math.max(104, width * 0.27)));
    const pot = Math.round(Math.min(wide ? 250 : 150, rx * (wide ? 0.72 : 1.05)));
    return { width, rx, ry, avatar, tag, pot, seat: { w: Math.max(avatar, tag.w) + GAP, h: avatar + 5 + tag.h + GAP } };
  }

  const place = (degrees) => {
    const a = (degrees * Math.PI) / 180;
    return { c: Number(Math.cos(a).toFixed(3)), s: Number(Math.sin(a).toFixed(3)), back: Math.sin(a) < -0.2 };
  };

  /** How far apart two places are, in seats: they are clear of each other from 1 up, either way. */
  const apart = (a, b, { rx, ry, seat }) => Math.max(Math.abs(a.c - b.c) * rx / seat.w, Math.abs(a.s - b.s) * ry / seat.h);

  /* The ring in half degrees, from the first place to the last */
  const ring = [];
  for (let d = FIRST; d <= LAST; d += 0.5) ring.push({ d, c: Math.cos((d * Math.PI) / 180), s: Math.sin((d * Math.PI) / 180) });

  /**
   * Places for n seats, as cos/sin on the ring. From six people on, neighbours are equally far apart measured in seats, not in
   * degrees: at the sides of a wide, flat ring, equal angles would pile the seats on top of each other.
   */
  function places(n, size) {
    if (n < FEW.length) return (FEW[n] || []).map(place);
    const walk = (gap) => { // the n seats when neighbours are `gap` apart, or null if they don't fit
      const stops = [ring[0]];
      for (let i = 1; i < ring.length && stops.length < n; i++) {
        if (apart(stops[stops.length - 1], ring[i], size) >= gap) stops.push(ring[i]);
      }
      return stops.length === n ? stops : null;
    };
    let low = 0;
    let high = 12;
    for (let i = 0; i < 14; i++) { // the widest gap that still fits
      const gap = (low + high) / 2;
      if (walk(gap)) low = gap; else high = gap;
    }
    // Walked from one side, the rounding adds up on the other: average the walk with its mirror image
    const stops = walk(low);
    return stops.map((p, i) => place((p.d + 180 - stops[n - 1 - i].d) / 2));
  }

  /** Who is shown: everyone, or the first few and a «+N» seat for the rest. */
  function seating(people, width) {
    const max = capacity(width);
    if (people.length <= max) return { shown: people, more: 0 };
    return { shown: people.slice(0, max - 1), more: people.length - (max - 1) };
  }

  /** The box each seat occupies, label included, from the table's centre. Used by the tests. */
  function seatBox(p, size) {
    const x = p.c * size.rx;
    const y = p.s * size.ry;
    const half = size.avatar / 2;
    const label = 5 + size.tag.h;
    return {
      left: x - Math.max(half, size.tag.w / 2), right: x + Math.max(half, size.tag.w / 2),
      top: y - half - (p.back ? label : 0), bottom: y + half + (p.back ? 0 : label),
    };
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /** An amount short enough for a seat. The exact figure is always in the text beside the table. */
  function short(amount) {
    const n = Math.abs(amount);
    if (n >= 999999.5) return (n / 1e6).toFixed(n < 9995000 ? 2 : 1).replace(/\.?0+$/, '') + 'M';
    if (n >= 10000) return Math.round(n).toLocaleString('en-US');
    return n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  }

  /** One seat. person: { name, initial, amount (text), tone: 'pos' | 'owe' | 'zero', you } */
  function seat(person, p, tag = 'li') {
    const tone = person.tone ? ' is-' + person.tone : '';
    return `<${tag} class="seat${tone}${p.back ? ' is-back' : ''}${person.more ? ' is-more' : ''}${person.you ? ' is-you' : ''}" style="--c:${p.c};--s:${p.s}">` +
      `<span class="seat-av" aria-hidden="true">${esc(person.initial || [...String(person.name || '؟').trim()][0] || '؟')}</span>` +
      `<span class="seat-tag"><bdi class="seat-name">${esc(person.name)}</bdi>${person.amount != null ? `<span class="seat-amt">${esc(person.amount)}</span>` : ''}</span></${tag}>`;
  }

  /** Seats for a list of people. more: (n) => { name, label } words the «+N» seat. */
  function seats(people, width, { more = (n) => ({ name: '', label: '+' + n }), amounts = true } = {}) {
    const size = measure(width, { amounts });
    const { shown, more: rest } = seating(people, width);
    const spots = places(shown.length + (rest ? 1 : 0), size);
    const html = shown.map((person, i) => seat(person, spots[i])).join('') +
      (rest ? seat({ ...more(rest), initial: '+' + rest, more: true }, spots[shown.length]) : '');
    return { html: `<ul class="seats" role="list">${html}</ul>`, size, rest };
  }

  /** A stack of n coins, the bottom one first. */
  const stack = (n, p, reach = '') =>
    `<span class="stack" style="--c:${p.c};--s:${p.s}${reach}"><span class="discs">${'<i class="disc"></i>'.repeat(n)}</span></span>`;

  return { capacity, measure, place, places, apart, seating, seatBox, seat, seats, short, stack };
});
