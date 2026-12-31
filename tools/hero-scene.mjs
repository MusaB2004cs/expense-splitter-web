// قطّة / Gatta: the home page's first screen, drawn into index.html so it is there at the first paint, without any script.
//
//   node tools/hero-scene.mjs            prints the three blocks
//   node tools/hero-scene.mjs --write    puts them in index.html, each between its own begin and end markers
//
// «الشريط» (round 5.1): what each one paid is a woollen thread as long as their share of the pot (DINNER, in hero.js), the
// three threads are woven into one band of 380, and the band is cut into four equal pieces, 95 each. Three blocks:
//   - hero scene  the scene's markup (index.html's script after it plays it): the threads with a name and a figure at
//                 their tips, the band and its pot, the four pieces with a name over each and 95 under it. It is drawn
//                 cut, the answer, so it reads that way without the film. The names are the page's copies (data-i18n,
//                 data-en, as app.js has them: tests/static-copy.test.js), and so is the pot.
//   - hero weave  the band's cloth for the sprite: one tile of 76 x 22 woven cells, exactly a quarter of the band (95 of
//                 its 380 units), so a cut always falls between two tiles and the four pieces are the same cloth. The
//                 dyes are classes (index.html gives them the theme's colours): the threads' own teal, gold and red,
//                 with goat-hair black and cream for the edges. #g-band-ribs shades every woven cell, #g-band-drape
//                 rounds the band.
//   - wool        the threads' wool, as two small tiles in the stylesheet: --wool, the plies twisted at an angle and
//                 their fibres, shading only (the dye is the thread's own colour under it), and --wool-halo, the stray
//                 hairs along a thread's two edges, a mask the dye shows through.
// tests/pour.test.js checks that the blocks in index.html are what this prints.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const { DINNER } = createRequire(import.meta.url)(path.join(root, 'hero.js'));

/* ---- The words, from app.js: the page is written in Arabic with the default names, and carries its English (data-en) ---- */
const app = read('app.js');
const tr = new Function('return ' + app.slice(app.indexOf('const translations = {') + 'const translations = '.length, app.indexOf('\n};', app.indexOf('const translations = {')) + 2))();
const namesAt = app.indexOf('const EXAMPLE_NAMES = {');
const names = new Function('return ' + app.slice(namesAt + 'const EXAMPLE_NAMES = '.length, app.indexOf('\n};', namesAt) + 2))();
const fill = (text, lang) => text.replace(/\{name([ABC])\}/g, (_, x) => names[lang].mixed['ABC'.indexOf(x)]);
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const word = (key) => `<span data-i18n="${key}" data-en="${attr(fill(tr.en[key], 'en'))}">${fill(tr.ar[key], 'ar')}</span>`;

/* ---- The scene ---- */
const pot = DINNER.reduce((a, b) => a + b, 0), share = pot / DINNER.length;
const fr = (x) => +x.toFixed(5);
const cloth = (w) => `<svg viewBox="0 0 ${w} 24" preserveAspectRatio="none" focusable="false"><rect width="${w}" height="24" fill="url(#g-band)"/><rect width="${w}" height="24" fill="url(#g-band-ribs)"/><rect width="${w}" height="24" fill="url(#g-band-drape)"/></svg>`;
const lanes = DINNER.map((paid, i) => `<div class="loom-lane" style="--i:${i}">`
  + (paid ? `<i class="yarn yarn-${i + 1}" style="--p:${fr(paid / pot)}"></i>` : '')
  + `<span class="loom-tag" style="--p:${fr(paid / pot)}"><span>${word('heroName' + (i + 1))}<b>${paid}</b></span></span></div>`).join('');
const quarters = (make) => DINNER.map((_, j) => make(j)).join('');
const scene = `<div class="loom" id="hero-loom" aria-hidden="true">`
  + `<div class="loom-yarns"><div class="loom-yarns-in">${lanes}</div></div>`
  + `<div class="loom-line">`
  + `<span class="loom-pot"><span><small>${word('heroPot')}</small><b>${pot}</b></span></span>`
  + `<div class="loom-band"><div class="loom-band-in"><span class="woven loom-whole">${cloth(pot)}</span></div></div>`
  + quarters((j) => `<span class="woven loom-piece" style="--j:${j}">${cloth(share)}</span>`)
  + quarters((j) => `<span class="loom-who" style="--j:${j}"><span>${word('heroName' + (j + 1))}</span></span>`)
  + quarters((j) => `<span class="loom-fig" style="--j:${j}"><span>${share}</span></span>`)
  + `<i class="loom-glint"></i>` + [1, 2, 3].map((j) => `<i class="loom-snip" style="--j:${j}"></i>`).join('')
  + `</div></div>`;
const sceneBlock = `<!-- hero scene: begin (made by tools/hero-scene.mjs from hero.js's DINNER: change it there, then node tools/hero-scene.mjs --write) -->
          ${scene}
          <!-- hero scene: end -->`;

/* ---- The band's cloth: 76 x 22 cells to a tile (95 x 24 of the band's units: a quarter, two eyes) ---- */
const ROWS = 22, COLS = 76;
function dye(c, r) {
  const R = r >= ROWS / 2 ? ROWS - 1 - r : r; // the band is the same from either edge
  if (R === 0) return 'k';                      // a black selvedge
  if (R === 1) return 'w';                      // cream
  const m = c % 4;
  if (R === 2) return m === 3 ? 'w' : 'k';      // the teeth («الضروس»), two rows: a black tooth every four cells, pointing in
  if (R === 3) return m === 1 ? 'k' : 'w';
  if (R === 4) return 'g';                      // a gold line
  // the field: a teal ground with two big eyes («العين») to a tile, on a chain of teal and gold grains
  const y = r - (ROWS - 1) / 2, x = c - (c < COLS / 2 ? 18.5 : 56.5);
  const d = Math.abs(x) / 11 + Math.abs(y) / 5.6;
  if (d <= 0.14) return 'w';
  if (d <= 0.36) return 'r';
  if (d <= 0.5) return 'k';
  if (d <= 0.7) return 'g';
  if (d <= 0.8) return 't';
  if (d <= 0.92) return 'w';
  if (Math.abs(y) <= 0.5) return c % 3 === 0 ? 'g' : 't';
  return 't';
}
const runs = {};
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS;) {
    const k = dye(c, r);
    let e = c;
    while (e + 1 < COLS && dye(e + 1, r) === k) e++;
    if (k !== 't') (runs[k] = runs[k] || []).push(`M${c} ${r}h${e - c + 1}v1h-${e - c + 1}z`); // the teal is the ground under them all
    c = e + 1;
  }
}
const cell = `scale(${+(share / COLS).toFixed(4)} ${+(24 / ROWS).toFixed(5)})`;
const weave = `<pattern id="g-band" width="${COLS}" height="${ROWS}" patternUnits="userSpaceOnUse" patternTransform="${cell}"><path class="dye-t" d="M0 0h${COLS}v${ROWS}H0z"/>`
  + ['k', 'w', 'g', 'r'].map((k) => `<path class="dye-${k}" d="${runs[k].join('')}"/>`).join('') + '</pattern>'
  + `<linearGradient id="g-band-rib" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".24"/><stop offset=".38" stop-color="#fff" stop-opacity=".05"/><stop offset=".72" stop-opacity=".1"/><stop offset="1" stop-opacity=".4"/></linearGradient>`
  + `<pattern id="g-band-ribs" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="${cell}"><rect x=".07" y=".05" width=".86" height=".9" rx=".43" fill="url(#g-band-rib)"/></pattern>`
  + `<linearGradient id="g-band-drape" x2="0" y2="1"><stop stop-color="#fff6e0" stop-opacity=".22"/><stop offset=".28" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-opacity=".05"/><stop offset="1" stop-opacity=".34"/></linearGradient>`;
const weaveBlock = `<!-- hero weave: begin (made by tools/hero-scene.mjs: change it there, then node tools/hero-scene.mjs --write) -->
  ${weave}
  <!-- hero weave: end -->`;

/* ---- The wool ---- */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const n1 = (n) => (+n).toFixed(1).replace(/^(-?)0\./, '$1.').replace(/\.0$/, '');
const pt = (x, y) => `${n1(x)} ${n1(y)}`.replace(/ -/g, '-');
/* The plies: three to a tile of 39 x 24, twisted at 56°, each lit across its width (a dark groove between them), and
   fibres along the twist, light and dark, faint and clear. A fibre that crosses the tile's edge is drawn on both sides */
function ply({ H = 24, C = 13, N = 3, slant = 56, seed = 9, fibres = 90, groove = 0.2, hi = 0.26, lo = 0.3 } = {}) {
  const W = C * N, r = rng(seed), a = (slant * Math.PI) / 180;
  const lit = `<linearGradient id="c"><stop stop-opacity="${lo}"/><stop offset=".16" stop-opacity="${+(lo * 0.25).toFixed(2)}"/><stop offset=".42" stop-color="#fff" stop-opacity="${hi}"/><stop offset=".64" stop-color="#fff" stop-opacity="${+(hi * 0.42).toFixed(2)}"/><stop offset=".88" stop-opacity="${+(lo * 0.3).toFixed(2)}"/><stop offset="1" stop-opacity="${+(lo * 0.9).toFixed(2)}"/></linearGradient>`;
  let plies = '';
  for (let i = -1; i <= N; i++) { const cx = n1(i * C + C / 2); plies += `<ellipse cx="${cx}" cy="${H / 2}" rx="${n1(C * 0.56)}" ry="${n1(H * 0.82)}" transform="rotate(${90 - slant} ${cx} ${H / 2})"/>`; }
  const groups = { lf: [], lc: [], df: [], dc: [] };
  for (let k = 0; k < fibres; k++) {
    const cx = r() * W, cy = r() * H, len = H * (0.14 + r() * 0.42), ang = a + (r() - 0.5) * 0.5, dx = Math.cos(ang), dy = -Math.sin(ang), bend = (r() - 0.5) * 1.4;
    const x1 = cx - dx * len / 2, y1 = cy - dy * len / 2, x2 = cx + dx * len / 2, y2 = cy + dy * len / 2;
    const mx = (x1 + x2) / 2 - bend * dy, my = (y1 + y2) / 2 + bend * dx;
    const key = (r() < 0.55 ? 'l' : 'd') + (r() < 0.45 ? 'c' : 'f');
    const offs = [0];
    if (Math.min(x1, x2, mx) < 0) offs.push(W);
    if (Math.max(x1, x2, mx) > W) offs.push(-W);
    for (const o of offs) groups[key].push(`M${pt(x1 + o, y1)}Q${pt(mx + o, my)} ${pt(x2 + o, y2)}`);
  }
  const look = { lf: ['#fff', 0.12, 0.3], lc: ['#fff', 0.24, 0.36], df: ['#000', 0.1, 0.3], dc: ['#000', 0.2, 0.36] };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${lit}</defs><path d="M0 0h${W}v${H}H0z" opacity="${groove}"/><g fill="url(#c)">${plies}</g>`
    + `<g fill="none" stroke-linecap="round">${Object.entries(groups).map(([k, d]) => `<path d="${d.join('')}" stroke="${look[k][0]}" stroke-opacity="${look[k][1]}" stroke-width="${look[k][2]}"/>`).join('')}</g></svg>`;
}
/* The halo: short curled hairs leaving the thread's two edges, in a tile 3.2 units taller than the thread on each side */
function halo({ H = 24, W = 39, pad = 3.2, n = 46, seed = 5 } = {}) {
  const r = rng(seed), groups = { a: [], b: [] };
  for (let k = 0; k < n; k++) {
    const top = r() < 0.5, x = r() * W, len = 0.8 + r() * 2.6, out = (0.2 + r() * 0.8) * (top ? -1 : 1), lean = (r() - 0.35) * 2.2;
    const y0 = top ? pad + 0.9 + r() * 0.8 : pad + H - 0.9 - r() * 0.8;
    const x2 = x + lean * len, y2 = y0 + out * len, cx = x + lean * len * 0.15 + (r() - 0.5) * 1.6, cy = y0 + out * len * 0.9;
    const key = r() < 0.5 ? 'a' : 'b';
    const offs = [0];
    if (Math.min(x, x2, cx) < 0) offs.push(W);
    if (Math.max(x, x2, cx) > W) offs.push(-W);
    for (const o of offs) groups[key].push(`M${pt(x + o, y0)}Q${pt(cx + o, cy)} ${pt(x2 + o, y2)}`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${n1(H + 2 * pad)}"><g fill="none" stroke="#fff" stroke-linecap="round"><path d="${groups.a.join('')}" stroke-opacity=".5" stroke-width=".22"/><path d="${groups.b.join('')}" stroke-opacity=".8" stroke-width=".3"/></g></svg>`;
}
const url = (svg) => `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
const woolBlock = `/* wool: begin (made by tools/hero-scene.mjs: change it there, then node tools/hero-scene.mjs --write) */
  :root {
    --wool: ${url(ply())};
    --wool-halo: ${url(halo())};
  }
  /* wool: end */`;

const blocks = [
  ['<!-- hero scene: begin', '<!-- hero scene: end -->', sceneBlock],
  ['<!-- hero weave: begin', '<!-- hero weave: end -->', weaveBlock],
  ['/* wool: begin', '/* wool: end */', woolBlock],
];
export { blocks };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write')) {
    const file = path.join(root, 'index.html');
    let page = fs.readFileSync(file, 'utf8');
    for (const [from, to, block] of blocks) {
      const a = page.indexOf(from), b = page.indexOf(to);
      if (a < 0 || b < a) throw new Error(`index.html has no ${from} … ${to} block`);
      page = page.slice(0, a) + block.trimStart() + page.slice(b + to.length);
      console.log(`index.html: ${from.replace(/^\W+/, '').replace(/: begin$/, '')} written (${block.length} characters)`);
    }
    fs.writeFileSync(file, page);
  } else process.stdout.write(blocks.map((b) => b[2]).join('\n') + '\n');
}
