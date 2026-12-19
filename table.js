/*
 * قطّة / Gatta — the table (سفرة): where people sit, and what is stacked in front of them
 *
 * One table is reused everywhere: the hero, the story, the calculator and a group's page. The shape is CSS (.table in
 * index.html); this file decides who sits where, and which way money takes between them, so that names and amounts
 * never touch.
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

  /** Sizes for a table `width` px wide. amounts: is there a second line under each name? compact: a lower table, for screens people use every day. */
  function measure(width, { amounts = true, compact = false } = {}) {
    const wide = width >= 768;
    const avatar = wide ? 52 : 44;
    const tag = { w: wide ? 92 : 68, h: amounts ? 36 : 18 };
    const rx = Math.min(width / 2 - tag.w / 2 - 4, 400);
    const ry = Math.round(compact && width >= 320 ? Math.min(130, Math.max(76, width * 0.2)) : Math.min(150, Math.max(104, width * 0.27)));
    const pot = Math.round(Math.min(wide ? (compact ? 190 : 250) : 150, rx * (wide ? 0.72 : 1.05))); // on a low table, room above the box for what passes over it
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

  /* ---- In pixels, for what is drawn on the table (arcs, coins in flight) ---- */

  /** The table from its top left corner. side: 1 when the start side is on the right (Arabic), -1 when it's on the left.
      The numbers are those of .table in index.html, with --tag set to size.tag.h. */
  function plan(size, side = 1) {
    const x = size.width / 2;
    const y = size.ry * 0.643 + size.avatar / 2 + size.tag.h + 5;
    const h = (size.pot * 180) / 344;
    return {
      x, y, avatar: size.avatar, front: y + size.ry, height: y + size.ry + size.avatar / 2 + size.tag.h + 5,
      box: { w: size.pot, top: y - h * 0.7, mouth: y - h * 0.53, bottom: y + h * 0.3 },
      steep: Math.min(0.6, (size.avatar - 2) / size.tag.w), // the steepest way up from a seat at the back that misses its own label
      seat: (p) => ({ x: x + side * p.c * size.rx, y: y + p.s * size.ry, back: p.back }),
      bounds(p) { // a seat's box, label included
        const b = seatBox({ ...p, c: side * p.c }, size);
        return { left: x + b.left, right: x + b.right, top: y + b.top, bottom: y + b.bottom };
      },
    };
  }

  /* A route is { from, to, lift, aside }, for motion.arc(): a curve from one end to the other through a point `over` */
  const through = (from, to, over) => ({ from, to, lift: Math.min(from.y, to.y) - over.y, aside: over.x - (from.x + to.x) / 2 });

  /** A share on its way out of the box to a seat. */
  function share(seat, { x, box, avatar }) {
    const off = seat.x - x;
    const away = Math.abs(off) < avatar * 0.6 ? 0 : Math.sign(off);
    const from = { x: x + away * box.w * 0.12, y: box.mouth };
    if (!away) return through(from, { x: seat.x, y: seat.y - avatar * 0.58 }, { x: x + box.w * 0.62, y: box.mouth - avatar * 0.5 }); // in front: round the side of the box
    const to = { x: seat.x - away * avatar * 0.5, y: seat.y - avatar * 0.28 };
    const round = seat.back ? 0 : Math.max(0, box.w * 0.6 - Math.abs(to.x - x)); // near the middle: round the side of the box as well
    return { from, to, lift: avatar * (seat.back ? 0.5 : 0.95), aside: away * round };
  }

  /** The way money takes from one seat to another. next: do they sit side by side? over: how many go over the box already;
      each one passes a little higher. */
  function transfer(a, b, { x, y, box, avatar, front, steep }, { next = false, over = 0 } = {}) {
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const same = (a.x - x) * (b.x - x) > 0 && Math.min(Math.abs(a.x - x), Math.abs(b.x - x)) > avatar * 0.6;
    if (same && next && a.back !== b.back) { // neighbours at the side: round the outside
      const way = Math.sign(a.x - x);
      const end = (s) => (s.back ? { x: s.x + way * avatar * 0.54, y: s.y + avatar * 0.06 } : { x: s.x + way * avatar * 0.2, y: s.y - avatar * 0.5 });
      const ends = [end(a), end(b)];
      return { from: ends[0], to: ends[1], lift: avatar * 0.1, aside: way * avatar * 0.5, outside: true };
    }
    let top;
    let passes = false;
    if (same) top = { x: mid.x + (x - mid.x) * 0.8, y: mid.y + (y - mid.y) * 0.5 }; // on one side: across the table's surface
    else {
      const t = a.x === b.x ? 0.5 : Math.min(1, Math.max(0, (x - a.x) / (b.x - a.x)));
      const height = a.y + (b.y - a.y) * t; // where a straight line would pass the middle
      passes = height < box.bottom + 8;
      const peak = passes
        ? Math.min(box.top - 8, (a.back && b.back ? a.y - avatar * 0.3 : Infinity)) - (over % 4) * 11
        : (box.bottom + Math.min(height, front - avatar / 2)) / 2; // in front of the box, behind whoever sits in the middle
      top = { x: x + (mid.x - x) * 0.4, y: 2 * peak - mid.y };
    }
    [a, b].forEach((s) => { if (s.back) top.y = Math.max(top.y, s.y - Math.abs(top.x - s.x) * steep); });
    const leave = (s) => { // from the edge of a seat, towards the curve
      const d = Math.hypot(top.x - s.x, top.y - s.y) || 1;
      const r = avatar / 2 + 3;
      return { x: s.x + ((top.x - s.x) / d) * r, y: s.y + ((top.y - s.y) / d) * r };
    };
    return { ...through(leave(a), leave(b), top), passes };
  }

  /** A place on a path (at(0) to at(1)) for a label, where it touches nothing in `taken`. Null if there is none: the same
      figure is always in the text. */
  function label(at, w, h, taken) {
    for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73]) {
      const p = at(t);
      const box = { left: p.x - w / 2, right: p.x + w / 2, top: p.y - h / 2, bottom: p.y + h / 2 };
      if (!taken.some((o) => box.left < o.right && o.left < box.right && box.top < o.bottom && o.top < box.bottom)) return { ...p, box };
    }
    return null;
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

  /** An arc (motion.arc), in a window that can slide over it (motion.wipe). */
  function line(path, cls = '') {
    const { x, y, w, h } = path.box(3);
    return `<span class="arc${cls && ' ' + cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">` +
      `<span><svg viewBox="${x} ${y} ${w} ${h}" focusable="false"><path d="${path.d}"/></svg></span></span>`;
  }

  return { capacity, measure, place, places, apart, seating, seatBox, plan, share, transfer, label, seat, seats, short, stack, line };
});
