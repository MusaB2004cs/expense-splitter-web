// قطّة / Gatta: the drawings with depth (round 5), made from numbers so their shapes can be tuned and kept exact.
//
//   node tools/art.mjs            prints the block
//   node tools/art.mjs --write    puts it in index.html, between <!-- art: begin --> and <!-- art: end -->
//
// The block holds:
//   - #g-dallah: a Saudi dallah in brass (the long beak, the waisted body, the stepped lid with its crescent, the handle),
//     with a window in its belly; the coffee in the window is not drawn here: pour.js and the static scenes put it there,
//     as HTML (.dallah-window), so it can fall cup by cup and stay level when the dallah tips.
//   - #g-dallah-glass: the window's rim and its reflection, drawn over that coffee.
//   - #g-finjan: a porcelain finjan, its inside seen through the mouth; #g-finjan-lip: its rim, over the coffee.
//   - #g-weave: the Sadu band as woven ribs: madder red, goat-hair black, cream, with the four people's threads (teal,
//     gold) in it, the teeth («الضروس») at its edges and a chain of eyes («العين») down its middle; #g-ribs shades
//     every rib, and #g-drape gives the band its roundness.
// The numbers the pages need (the window's place, the beak's tip, the grip) are in pour-core.js and the stylesheets,
// and are printed at the end of the block as a comment, so a change here shows what to change there.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const f = (n) => +(+n).toFixed(2);
const P = (p) => `${f(p[0])} ${f(p[1])}`;
function cr(pts) { // Catmull-Rom through the points, as cubic Béziers
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${P([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${P([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${P(p2)}`;
  }
  return d;
}
const revolve = (profile, ax) => { // a solid of revolution about x = ax, from [y, r] bottom to top
  const right = profile.map(([y, r]) => [ax + r, y]), left = profile.slice().reverse().map(([y, r]) => [ax - r, y]);
  return `M${P(right[0])}${cr(right)} L${P(left[0])}${cr(left)}Z`;
};

/* ---- The dallah (viewBox -4 30 200 226; it stands on y = 250, its axis at x = 112) ---- */
const AX = 112;
const PROFILE = {
  foot: [[250, 32], [248.2, 33.2], [245.6, 31.6], [243.2, 27.6]],
  body: [[243.6, 28], [240.5, 33.5], [236, 39.5], [230, 44], [223, 46.4], [216, 46], [208, 43.4], [199, 38], [190, 30.6], [182, 23.4], [174, 18], [166, 15], [159, 14.2], [152, 15], [145, 17.6], [138, 21.4], [132, 25.6], [127.4, 29.8]],
  collar: [[128.2, 30.4], [126.4, 32.6], [121.8, 32.6], [119.8, 29.2]],
  lid1: [[120.4, 26.6], [117, 26.1], [112, 24.2], [107, 20.6], [103, 16.6], [101, 14.6]],
  ring2: [[101.6, 15.4], [100.2, 17.2], [97.4, 17.2], [96, 14]],
  lid2: [[96.6, 13.4], [93, 12.6], [89.6, 10.2], [86.6, 6.6], [85.2, 5]],
  neck: [[85.6, 4.6], [82, 3.5], [79, 3.7], [77.6, 4.6]],
};
const WINDOW = { cx: AX, cy: 217, rx: 26, ry: 18.6 };
const bez = (p, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
const SPINE = [[84, 228], [44, 226], [46, 150], [13, 109]];
function tube(spine = SPINE, w0 = 26, w1 = 7, n = 14) { // the spout: a tube along its spine, flared into the belly, ending in the beak
  const a = [], b = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = bez(spine, t), q = bez(spine, Math.min(1, t + 0.01)), o = bez(spine, Math.max(0, t - 0.01));
    const dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L;
    const w = (w1 + (w0 - w1) * Math.exp(-t * 7) + 1.6 * Math.pow(t, 6)) / 2;
    a.push([p[0] + nx * w, p[1] + ny * w]); b.push([p[0] - nx * w, p[1] - ny * w]);
  }
  const tip = a[n], low = b[n], end = bez(spine, 1), pre = bez(spine, 0.985), dx = end[0] - pre[0], dy = end[1] - pre[1], L = Math.hypot(dx, dy);
  const beak = [tip[0] + dx / L * 12 - 2.4, tip[1] + dy / L * 12 - 3.4];
  const d = `M${P(a[0])}${cr(a)} C${P([tip[0] + dx / L * 4, tip[1] + dy / L * 4 - 1.6])} ${P([beak[0] + 2, beak[1] + 0.6])} ${P(beak)} C${P([beak[0] + 1.6, beak[1] + 2.8])} ${P([low[0] - 1, low[1] - 1])} ${P(low)}${cr(b.slice().reverse())}Z`;
  const mouth = `M${P([tip[0] + dx / L * 1.2, tip[1] + dy / L * 1.2])} C${P([tip[0] + dx / L * 6, tip[1] + dy / L * 6 + 0.8])} ${P([low[0] + dx / L * 3, low[1] + dy / L * 3 + 0.6])} ${P(low)} C${P([low[0] - 2.4, low[1] - 3.6])} ${P([tip[0] + 1.6, tip[1] + 1.4])} ${P([tip[0] + dx / L * 1.2, tip[1] + dy / L * 1.2])}Z`;
  return { d, mouth, a, b, beak };
}
const T = tube();
const HANDLE = 'M136 124C160 111 187 119 188 148C189 174 173 199 154 215L150 205C165 191 176 170 175 149C174 131 160 124 139 134Z';
const THUMB = 'M160.6 115.2C162.4 109.6 166 105.6 170.4 104.4C173.6 103.6 175.8 106 174.6 109C173.6 111.4 172.6 114.4 172.6 117.6Z';
function crescent(cx, cy) {
  const r1 = 8.6, r2 = 7.4, d = 3.7, y = (r2 * r2 - r1 * r1 - d * d) / (2 * d), x = Math.sqrt(r1 * r1 - y * y);
  return `M${f(cx - x)} ${f(cy + y)}A${r1} ${r1} 0 1 0 ${f(cx + x)} ${f(cy + y)}A${r2} ${r2} 0 1 1 ${f(cx - x)} ${f(cy + y)}Z`;
}
const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('');
const BRASS = [[0, '#2c1905'], [0.08, '#5e3a0f'], [0.2, '#a8752a'], [0.29, '#e2bb69'], [0.335, '#fff0c6'], [0.37, '#e7c06a'], [0.46, '#b07a2c'], [0.62, '#7c5017'], [0.76, '#5a380d'], [0.88, '#8a5f22'], [0.95, '#5d3b10'], [1, '#2a1804']];
const ring = (t) => { const i = Math.round(t * 14); return [T.a[i], T.b[i]]; };
const spoutRings = [0.3, 0.62].map((t) => {
  const [a, b] = ring(t), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ex = (a[0] - b[0]) * 0.62, ey = (a[1] - b[1]) * 0.62;
  return `<path d="M${P([mx + ex, my + ey])}L${P([mx - ex, my - ey])}" stroke="url(#gd-spout)" stroke-width="3.4" stroke-linecap="round"/><path d="M${P([mx + ex, my + ey])}L${P([mx - ex, my - ey])}" stroke="#fff3cc" stroke-width=".7" stroke-linecap="round" opacity=".7" transform="translate(-.5 -.9)"/>`;
}).join('');
const spoutLight = `M${T.a.slice(2, 14).map((p, i) => { const q = T.b[i + 2]; return P([p[0] * 0.72 + q[0] * 0.28, p[1] * 0.72 + q[1] * 0.28]); }).join('L')}`;
const W = WINDOW;
const dallahDefs = `<linearGradient id="gd-brass" x1="0" x2="1" y1="0" y2="0">${stops(BRASS)}</linearGradient>`
  + `<linearGradient id="gd-fall" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#fff2c8', 0.22], [0.45, '#000', 0], [1, '#1a0f02', 0.42]])}</linearGradient>`
  + `<linearGradient id="gd-spout" x1="0" y1="0" x2="1" y2=".55">${stops([[0, '#4a300e'], [0.3, '#d8b062'], [0.42, '#fbe9b4'], [0.55, '#c39343'], [0.85, '#6d4815'], [1, '#3a250a']])}</linearGradient>`
  + `<linearGradient id="gd-handle" x1="0" y1="0" x2="1" y2="0">${stops([[0, '#4b310e'], [0.45, '#a77830'], [0.7, '#e2bd70'], [0.85, '#9b6d27'], [1, '#3f290b']])}</linearGradient>`
  + `<linearGradient id="gd-inside" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#170d04'], [1, '#382209']])}</linearGradient>`
  + `<linearGradient id="gd-glass" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#fff', 0], [0.28, '#fff', 0.2], [0.36, '#fff', 0.04], [0.6, '#fff', 0], [0.72, '#fff', 0.09], [0.8, '#fff', 0]])}</linearGradient>`
  + `<linearGradient id="gd-spec" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#fff', 0], [0.35, '#fff', 0.55], [0.8, '#fff', 0.25], [1, '#fff', 0]])}</linearGradient>`;
const dallah = `<symbol id="g-dallah" viewBox="-4 30 200 226"><g stroke="none">`
  + `<path d="${HANDLE}" fill="url(#gd-handle)"/><path d="${THUMB}" fill="url(#gd-handle)"/>`
  + `<path d="M138 130C158 120 180 126 181.5 148" fill="none" stroke="#fff1c2" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>`
  + `<path d="${T.d}" fill="url(#gd-spout)"/>`
  + `<path d="${spoutLight}" fill="none" stroke="#fff4d2" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${T.mouth}" fill="#2a1906"/>${spoutRings}`
  + `<path d="${revolve(PROFILE.foot, AX)}" fill="url(#gd-brass)"/>`
  + `<path d="${revolve(PROFILE.body, AX)}" fill="url(#gd-brass)"/><path d="${revolve(PROFILE.body, AX)}" fill="url(#gd-fall)"/>`
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx + 2.2}" ry="${W.ry + 2.2}" fill="#3b2609" opacity=".55"/>`
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx}" ry="${W.ry}" fill="url(#gd-inside)"/>`
  + `<path d="M86.5 233C82.5 222 82.6 204 89.6 191" fill="none" stroke="url(#gd-spec)" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`
  + `<path d="M103 156C101 148 99.6 140 97.6 133" fill="none" stroke="url(#gd-spec)" stroke-width="2" stroke-linecap="round" opacity=".7"/>`
  + `<path d="${revolve(PROFILE.collar, AX)}" fill="url(#gd-brass)"/>`
  + `<path d="M${AX - 31} 124H${AX + 31}" stroke="#3a2508" stroke-opacity=".45" stroke-width=".9" stroke-dasharray="1.2 1.6"/>`
  + ['lid1', 'ring2', 'lid2', 'neck'].map((k) => `<path d="${revolve(PROFILE[k], AX)}" fill="url(#gd-brass)"/>`).join('')
  + `<circle cx="${AX}" cy="73.4" r="5.2" fill="url(#gd-brass)"/><rect x="${AX - 1.6}" y="62.4" width="3.2" height="6.6" fill="url(#gd-brass)"/>`
  + `<path d="${crescent(AX, 54.2)}" fill="url(#gd-brass)"/>`
  + `<path d="M${AX - 13} 117C${AX - 11} 110 ${AX - 7} 105 ${AX - 3} 102.4" fill="none" stroke="#fff6d8" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/>`
  + `<path d="M${AX - 6.5} 95C${AX - 6} 91 ${AX - 4} 88.6 ${AX - 2} 87.2" fill="none" stroke="#fff6d8" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/>`
  + `<circle cx="${AX - 2}" cy="71.6" r="1.4" fill="#fff6d8" opacity=".7"/>`
  + `</g></symbol>`;
const glass = `<symbol id="g-dallah-glass" viewBox="-4 30 200 226"><g stroke="none">`
  + `<path d="M${W.cx - W.rx} ${W.cy}A${W.rx} ${W.ry} 0 0 1 ${W.cx + W.rx} ${W.cy}A${W.rx} ${W.ry * 0.3} 0 0 0 ${W.cx - W.rx} ${W.cy}Z" fill="#000" opacity=".22"/>`
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx}" ry="${W.ry}" fill="url(#gd-glass)"/>`
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx}" ry="${W.ry}" fill="none" stroke="#f9e4a6" stroke-width="1.5"/>`
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx + 1.5}" ry="${W.ry + 1.5}" fill="none" stroke="#2c1c06" stroke-opacity=".5" stroke-width=".8"/>`
  + `</g></symbol>`;

/* ---- The finjan (viewBox 0 0 64 54; its mouth an ellipse about (32, 12), 27 by 7) ---- */
const finjanDefs = `<linearGradient id="gf-por" x1="0" x2="1">${stops([[0, '#cdbfa6'], [0.16, '#efe7d8'], [0.34, '#fffdf8'], [0.6, '#ede3d2'], [0.86, '#d3c4aa'], [1, '#b9a98d']])}</linearGradient>`
  + `<linearGradient id="gf-in" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#c2b194'], [0.5, '#e4dacb'], [1, '#f6f0e5']])}</linearGradient>`
  + `<radialGradient id="gf-floor" cx=".5" cy=".5" r=".5">${stops([[0, '#cbbb9f'], [1, '#e9e0d1', 0]])}</radialGradient>`;
const finjan = `<symbol id="g-finjan" viewBox="0 0 64 54"><g stroke="none">`
  + `<path d="M22.4 44.6H41.6L43 48.8C43.2 49.6 42.6 50.2 41.8 50.2H22.2C21.4 50.2 20.8 49.6 21 48.8Z" fill="url(#gf-por)"/>`
  + `<path d="M5 12A27 7 0 0 0 59 12C59 27 50.4 39.8 41.6 45H22.4C13.6 39.8 5 27 5 12Z" fill="url(#gf-por)"/>`
  + `<path d="M7.2 18.4A25 6.6 0 0 0 56.8 18.4" fill="none" stroke="#c99a40" stroke-width="1.5"/>`
  + `<path d="M8.6 21.2A23.6 6.4 0 0 0 55.4 21.2" fill="none" stroke="#c99a40" stroke-width=".6" opacity=".8"/>`
  + `<ellipse cx="32" cy="12" rx="27" ry="7" fill="url(#gf-in)"/>`
  + `<ellipse cx="32" cy="16.4" rx="12" ry="2.6" fill="url(#gf-floor)"/>`
  + `<path d="M14 22C15.6 30 19 36.6 23.4 41" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`
  + `</g></symbol>`;
const lip = `<symbol id="g-finjan-lip" viewBox="0 0 64 54"><g fill="none">`
  + `<ellipse cx="32" cy="12" rx="27" ry="7" stroke="#c99a40" stroke-width="1.2"/>`
  + `<path d="M5.6 12.8A27 7 0 0 0 58.4 12.8" stroke="#fffaf0" stroke-width=".8" opacity=".85"/>`
  + `</g></symbol>`;

/* ---- The Sadu band: a 52 × 22 grid of ribs, 3 × 4 units each (156 × 88), two eyes a tile ---- */
const COLS = 52, ROWS = 22, CW = 3, CH = 4;
const DYE = { k: '#211b17', w: '#ecdfc3', r: '#8e2a21', g: '#c99a3e', t: '#0f6b5f', o: '#b5532c' };
function dye(c, r) {
  if (r <= 1 || r >= 20) return 'k';
  if (r === 2 || r === 19) return 'w';
  const tooth = (row, width) => { const m = c % 6; return m >= (5 - width) / 2 && m < (5 + width) / 2; };
  if (r === 3) return tooth(r, 5) ? 'k' : 'w';
  if (r === 4) return tooth(r, 3) ? 'k' : 'w';
  if (r === 5) return tooth(r, 1) ? 'k' : 'w';
  if (r === 18) return tooth(r, 5) ? 'k' : 'w';
  if (r === 17) return tooth(r, 3) ? 'k' : 'w';
  if (r === 16) return tooth(r, 1) ? 'k' : 'w';
  if (r === 6 || r === 15) return 'g';
  // the field, rows 7..14: an eye at the middle of each half, a comb between them
  const half = c < 26 ? 0 : 1, x = (c % 26) - 12.5, y = r - 10.5;
  const d = Math.abs(x) / 9.5 + Math.abs(y) / 4;
  if (d <= 0.32) return half ? 't' : 'g';
  if (d <= 0.62) return 'k';
  if (d <= 0.88) return 'w';
  if (Math.abs(x) >= 11.5 && r >= 9 && r <= 12) return (r === 9 || r === 12) ? 'o' : 'w';
  return 'r';
}
function weaveTile() {
  const runs = {};
  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      const k = dye(c, r);
      let e = c;
      while (e + 1 < COLS && dye(e + 1, r) === k) e++;
      (runs[k] = runs[k] || []).push(`M${c * CW} ${r * CH}h${(e - c + 1) * CW}v${CH}h-${(e - c + 1) * CW}z`);
      c = e + 1;
    }
  }
  return Object.entries(runs).map(([k, d]) => `<path fill="${DYE[k]}" d="${d.join('')}"/>`).join('');
}
const weaveDefs = `<pattern id="g-weave" width="${COLS * CW}" height="${ROWS * CH}" patternUnits="userSpaceOnUse">${weaveTile()}</pattern>`
  + `<linearGradient id="g-rib" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#fff', 0.2], [0.4, '#fff', 0.04], [0.75, '#000', 0.08], [1, '#000', 0.34]])}</linearGradient>`
  + `<pattern id="g-ribs" width="${CW}" height="${CH}" patternUnits="userSpaceOnUse"><rect x=".25" y=".15" width="${CW - 0.5}" height="${CH - 0.3}" rx="1.2" fill="url(#g-rib)"/><rect x="${CW - 0.3}" width=".3" height="${CH}" fill="#000" opacity=".22"/></pattern>`
  + `<linearGradient id="g-drape" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#fff4dc', 0.16], [0.3, '#fff', 0], [0.72, '#000', 0.06], [1, '#000', 0.36]])}</linearGradient>`;

const block = `<!-- art: begin (made by tools/art.mjs: change it there, then node tools/art.mjs --write) -->
  <defs>${dallahDefs}${finjanDefs}${weaveDefs}</defs>
  <!-- The dallah in brass, a window in its belly (the coffee in it is HTML: .dallah-window), and the window's glass -->
  ${dallah}
  ${glass}
  <!-- The finjan in porcelain, its inside seen through the mouth, and its rim, drawn over the coffee -->
  ${finjan}
  ${lip}
  <!-- numbers for pour-core.js and the stylesheets: window ${JSON.stringify(W)}, beak tip ${P(T.beak)}, base ${AX} 250, viewBox -4 30 200 226 -->
  <!-- art: end -->`;

const here = path.dirname(fileURLToPath(import.meta.url));
if (process.argv.includes('--write')) {
  const file = path.join(here, '..', 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const a = html.indexOf('<!-- art: begin'), b = html.indexOf('<!-- art: end -->');
  if (a < 0 || b < a) throw new Error('index.html has no art: begin / art: end block');
  fs.writeFileSync(file, html.slice(0, a) + block.trimStart() + html.slice(b + '<!-- art: end -->'.length));
  console.log(`index.html: the art block written (${block.length} characters); beak tip ${P(T.beak)}`);
} else process.stdout.write(block + '\n');
