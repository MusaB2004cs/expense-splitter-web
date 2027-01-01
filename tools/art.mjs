// قطّة / Gatta: the coffee's drawings in the sprite (rounds 5 and 5.3), made from numbers so their shapes stay exact.
//
//   node tools/art.mjs            prints the block
//   node tools/art.mjs --write    puts it in index.html, between <!-- art: begin --> and <!-- art: end -->
//
// The block holds:
//   - #g-dallah-glass: the glass of the dallah's window, drawn over the coffee in it. The dallah itself is a picture
//     since round 5.3 (dallah.webp, rendered by tools/dallah.mjs), and the coffee in its window is HTML
//     (.dallah-window: pour.js), so it can fall cup by cup and stay level when the dallah tips.
//   - #g-finjan: a porcelain finjan, small and handleless, a thin gold line under its rim, its inside seen through the
//     mouth; #g-finjan-lip: its gold rim, drawn over the coffee.
// Both are seen from 26° above the floor, as the dallah is (tools/coffee-view.mjs): from there a third of a cup of coffee
// (the most the host pours) shows over the front of the rim.
// The numbers the stylesheets need (the finjan's mouth, the coffee's place in it) are printed at the end of the block
// as a comment, so a change here shows what to change there.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ELEV, DALLAH_VIEW, DALLAH_WINDOW } from './coffee-view.mjs';

const core = createRequire(import.meta.url)('../pour-core.js');
const E = ELEV * Math.PI / 180, SE = Math.sin(E), CE = Math.cos(E), TE = Math.tan(E);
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
function sample(pts, step) { // the same curve through a profile's points, sampled about every `step`
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('');

/* ---- The finjan (viewBox 0 0 64 54): turned about x = 32, the middle of its foot on the floor at y = 45.1 ---- */
const AXF = 32, FLOOR = 45.1;
const Y = (h, z = 0) => FLOOR - (h * CE - z * SE); // a point at height h, z toward the viewer, on the screen
/* its outside, [height, radius]: the low foot ring, the bowl widening from it, nearly upright at the top, the lip
   turned out a hair; the inside is pour-core.js's FINJAN (the coffee's arithmetic uses the same), the wall between */
const OUTER = [[0, 11.4], [0.5, 12.3], [2.1, 12.6], [3.3, 12.0], [3.6, 12.5], [5.4, 15.5], [8.4, 19.3], [12.0, 22.6], [16.0, 25.1], [20.2, 26.8], [24.4, 27.8], [28.4, 28.2], [31.6, 28.3], [33.9, 28.72], [34.8, 28.8]];
const INNER = core.FINJAN;
const RIM = { h: OUTER[OUTER.length - 1][0], r: OUTER[OUTER.length - 1][1] }; // the rim's outer edge
const MOUTH = { h: INNER[INNER.length - 1][0], r: INNER[INNER.length - 1][1] }; // and its inner edge
const ring = (h, r) => ({ cx: AXF, cy: Y(h), rx: r, ry: r * SE }); // a circle of the cup, as the screen shows it
const rimE = ring(RIM.h, RIM.r), mouthE = ring(MOUTH.h, MOUTH.r);
/* the outside's lower edge: for each x across the cup, the lowest point on the screen of any of its circles there
   (the front of each), so the bowl's side, its foot and the foot's edge make one outline, as they would */
const prof = sample(OUTER, 0.25);
const lower = Array.from({ length: 73 }, (_, k) => {
  const x = -RIM.r * Math.cos(Math.PI * k / 72);
  let y = -Infinity;
  for (const [h, r] of prof) if (Math.abs(x) <= r) y = Math.max(y, Y(h, Math.sqrt(r * r - x * x)));
  return [AXF + x, y];
});
/* the outside: along that edge from left to right, and back along the front of the rim */
const body = `M${P(lower[0])}${cr(lower)}A${f(rimE.rx)} ${f(rimE.ry)} 0 0 1 ${P(lower[0])}Z`;
const near = (h) => { let i = 0; for (let k = 1; k < prof.length; k++) if (Math.abs(prof[k][0] - h) < Math.abs(prof[i][0] - h)) i = k; return i; };
const radiusAt = (h) => prof[near(h)][1];
/* how far round toward the viewer the side stops being seen, at a height: where the line of sight grazes it */
const grazing = (h) => { const i = near(h), a = prof[Math.max(0, i - 2)], b = prof[Math.min(prof.length - 1, i + 2)]; return Math.asin(Math.max(-0.98, Math.min(0.98, (b[1] - a[1]) / ((b[0] - a[0]) || 1e-6) * TE))); };
const front = (h, r) => { const e = ring(h, r); return `M${P([AXF - r, e.cy])}A${f(e.rx)} ${f(e.ry)} 0 0 0 ${P([AXF + r, e.cy])}`; };
/* the glaze's light: a soft streak down the left of the bowl, where the big light at the upper left shows in it */
const streak = sample([[31, 0.56], [25, 0.56], [19, 0.58], [14, 0.62], [10.5, 0.68]], 1.2).map(([h, d]) => { const r = radiusAt(h), a = Math.PI - grazing(h) - d; return [AXF + r * Math.cos(a), Y(h, r * Math.sin(a))]; }); // always a little inside the side that is seen
const finjanDefs = `<linearGradient id="gf-por" x1="0" x2="1">${stops([[0, '#cbc1b0'], [0.07, '#e4ddd0'], [0.2, '#f7f3ec'], [0.31, '#fffefb'], [0.44, '#fbf8f2'], [0.63, '#ede7dc'], [0.82, '#dad1c1'], [0.94, '#c8bca8'], [1, '#d2c7b4']])}</linearGradient>`
  + `<linearGradient id="gf-fall" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#fff', 0.2], [0.35, '#fff', 0], [0.7, '#5a4630', 0], [1, '#5a4630', 0.26]])}</linearGradient>`
  + `<linearGradient id="gf-in" x1="0" x2="1">${stops([[0, '#b7ab97'], [0.22, '#d3c9b8'], [0.55, '#ebe4d8'], [0.82, '#f6f1e9'], [1, '#e6dfd2']])}</linearGradient>`
  + `<linearGradient id="gf-deep" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#fff', 0.35], [0.3, '#fff', 0], [0.62, '#4e3e2a', 0.1], [1, '#4e3e2a', 0.42]])}</linearGradient>`
  + `<radialGradient id="gf-hollow" cx=".62" cy=".38" r=".62">${stops([[0.55, '#4e3e2a', 0], [1, '#4e3e2a', 0.34]])}</radialGradient>`
  + `<linearGradient id="gf-gold" x1="0" x2="1">${stops([[0, '#8d6a26'], [0.2, '#d6b25f'], [0.34, '#fbe7ae'], [0.5, '#c99d46'], [0.78, '#a47d33'], [1, '#7b5b1f']])}</linearGradient>`
  + `<clipPath id="gf-body"><path d="${body}"/></clipPath>`
  + `<linearGradient id="gf-glaze" x1="0" x2="0" y1="0" y2="1">${stops([[0, '#fff', 0], [0.2, '#fff', 0.75], [0.65, '#fff', 0.45], [1, '#fff', 0]])}</linearGradient>`;
const finjan = `<symbol id="g-finjan" viewBox="0 0 64 54"><g stroke="none">`
  + `<path d="${body}" fill="url(#gf-por)"/><path d="${body}" fill="url(#gf-fall)"/>`
  + `<path d="${front(3.45, 12.1)}" fill="none" stroke="#6b5840" stroke-opacity=".22" stroke-width=".7"/>` // where the bowl meets its foot
  + `<path d="M${P(streak[0])}${cr(streak)}" fill="none" stroke="url(#gf-glaze)" stroke-width="2.6" stroke-linecap="round" clip-path="url(#gf-body)"/>`
  + `<ellipse cx="${AXF}" cy="${f(mouthE.cy)}" rx="${f(mouthE.rx)}" ry="${f(mouthE.ry)}" fill="url(#gf-in)"/>`
  + `<ellipse cx="${AXF}" cy="${f(mouthE.cy)}" rx="${f(mouthE.rx)}" ry="${f(mouthE.ry)}" fill="url(#gf-deep)"/>`
  + `<ellipse cx="${AXF}" cy="${f(mouthE.cy)}" rx="${f(mouthE.rx)}" ry="${f(mouthE.ry)}" fill="url(#gf-hollow)"/>`
  + `<path d="M${P([AXF - mouthE.rx + 0.4, mouthE.cy])}A${f(mouthE.rx - 0.4)} ${f(mouthE.ry - 0.4)} 0 0 1 ${P([AXF + mouthE.rx - 0.4, mouthE.cy])}" fill="none" stroke="#6b5840" stroke-opacity=".16" stroke-width="1.2"/>` // the rim's shadow inside, at the back
  + `</g></symbol>`;
/* the rim: the thin top of the wall between its outer and inner edges, in gold; the light on its front, at the left */
const lip = `<symbol id="g-finjan-lip" viewBox="0 0 64 54"><g stroke="none">`
  + `<path d="M${P([AXF - rimE.rx, rimE.cy])}A${f(rimE.rx)} ${f(rimE.ry)} 0 1 0 ${P([AXF + rimE.rx, rimE.cy])}A${f(rimE.rx)} ${f(rimE.ry)} 0 1 0 ${P([AXF - rimE.rx, rimE.cy])}ZM${P([AXF - mouthE.rx, mouthE.cy])}A${f(mouthE.rx)} ${f(mouthE.ry)} 0 1 1 ${P([AXF + mouthE.rx, mouthE.cy])}A${f(mouthE.rx)} ${f(mouthE.ry)} 0 1 1 ${P([AXF - mouthE.rx, mouthE.cy])}Z" fill="url(#gf-gold)" fill-rule="evenodd"/>`
  + `<path d="M${P([AXF - rimE.rx * 0.8, rimE.cy + rimE.ry * Math.sqrt(1 - 0.64)])}A${f(rimE.rx)} ${f(rimE.ry)} 0 0 0 ${P([AXF - rimE.rx * 0.28, rimE.cy + rimE.ry * 0.96])}" fill="none" stroke="#fffaf0" stroke-opacity=".9" stroke-width=".5" stroke-linecap="round"/>`
  + `</g></symbol>`;

/* ---- The dallah's window: its glass, in the picture's units (tools/coffee-view.mjs) ---- */
const V = DALLAH_VIEW, W = DALLAH_WINDOW;
const glassDefs = `<linearGradient id="gd-glass" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#fff', 0], [0.2, '#fff', 0.26], [0.3, '#fff', 0.05], [0.58, '#fff', 0], [0.7, '#fff', 0.1], [0.78, '#fff', 0]])}</linearGradient>`
  + `<radialGradient id="gd-edge" cx=".5" cy=".5" r=".5">${stops([[0.78, '#1a0f04', 0], [1, '#1a0f04', 0.5]])}</radialGradient>`;
const glass = `<symbol id="g-dallah-glass" viewBox="${V.join(' ')}"><g stroke="none">`
  + `<path d="M${W.cx - W.rx} ${W.cy}A${W.rx} ${W.ry} 0 0 1 ${W.cx + W.rx} ${W.cy}A${W.rx} ${f(W.ry * 0.42)} 0 0 0 ${W.cx - W.rx} ${W.cy}Z" fill="#140b03" opacity=".3"/>` // the band's shadow over the top of the opening
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx}" ry="${W.ry}" fill="url(#gd-edge)"/>` // and all round its edge
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx}" ry="${W.ry}" fill="url(#gd-glass)"/>` // the glass: the big light, and a faint one low at the right
  + `<ellipse cx="${W.cx}" cy="${W.cy}" rx="${W.rx}" ry="${W.ry}" fill="none" stroke="#1a0f04" stroke-opacity=".55" stroke-width=".8"/>`
  + `</g></symbol>`;

/* ---- the numbers for the stylesheets (scenes.css) and pour.js ---- */
const level1 = core.cup(1), s1 = ring(level1.h, level1.r), mouthBox = { left: AXF - mouthE.rx, top: mouthE.cy - mouthE.ry, w: 2 * mouthE.rx, h: 2 * mouthE.ry };
const pc = (v) => +(v * 100).toFixed(3);
const numbers = {
  mouth: { left: pc(mouthBox.left / 64), top: pc(mouthBox.top / 54), width: pc(mouthBox.w / 64), height: pc(mouthBox.h / 54) },
  coffee: { left: pc((s1.cx - s1.rx - mouthBox.left) / mouthBox.w), top: pc((s1.cy - s1.ry - mouthBox.top) / mouthBox.h), width: pc(2 * s1.rx / mouthBox.w), height: pc(2 * s1.ry / mouthBox.h) },
  floor: FLOOR, mouthY: f(mouthE.cy), frontRim: f(mouthE.cy + mouthE.ry), top: f(rimE.cy - rimE.ry), foot: f(Math.max(...lower.map((p) => p[1]))),
};

const block = `<!-- art: begin (made by tools/art.mjs: change it there, then node tools/art.mjs --write) -->
  <defs>${glassDefs}${finjanDefs}</defs>
  <!-- The glass of the dallah's window, over the coffee in it (the dallah is a picture, dallah.webp; its coffee is HTML: .dallah-window) -->
  ${glass}
  <!-- The finjan in porcelain, its inside seen through the mouth, and its gold rim, drawn over the coffee -->
  ${finjan}
  ${lip}
  <!-- numbers for scenes.css and pour.js: ${JSON.stringify(numbers)} -->
  <!-- art: end -->`;

const here = path.dirname(fileURLToPath(import.meta.url));
if (process.argv.includes('--write')) {
  const file = path.join(here, '..', 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const a = html.indexOf('<!-- art: begin'), b = html.indexOf('<!-- art: end -->');
  if (a < 0 || b < a) throw new Error('index.html has no art: begin / art: end block');
  fs.writeFileSync(file, html.slice(0, a) + block.trimStart() + html.slice(b + '<!-- art: end -->'.length));
  console.log(`index.html: the art block written (${block.length} characters); ${JSON.stringify(numbers)}`);
} else process.stdout.write(block + '\n');
