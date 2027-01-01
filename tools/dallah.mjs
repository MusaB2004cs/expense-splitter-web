// قطّة / Gatta: the brass dallah of the calculator's pour (round 5.3), rendered from numbers.
//
//   node tools/dallah.mjs [out.png]           renders it (a PNG, the master) and prints the numbers pour.js needs
//   QUICK=1 node tools/dallah.mjs [out.png]   once a pixel and a coarser light: for trying shapes, in a second
//   node tools/dallah.mjs --numbers           only the numbers, from the geometry, without drawing (tests/pour.test.js)
//   node tools/dallah.mjs --frames <folder>   the same dallah tipped 8°, 16° … 72°, lit as the room lights it then: a PNG
//                                             each (dallah-8.png …), for pour.js to lay over the upright one as it tips
//
// A Saudi dallah, built as geometry and lit as polished brass: the flared foot, the round belly with its window, the
// long waist with its ring, the chest that opens to the rolled rim, the stepped lid, the knob and the crescent; the
// long spout rising from the belly into its open beak, a bird's, its edge rolled; the strap handle with its thumb rest.
// It is seen from 26° above, as the finjans are (tools/art.mjs), so a third of a cup of coffee shows over the rim.
// Every part is a mesh (a profile turned about the axis, or a tube along a curve), drawn with a depth buffer at three
// times the size and shaded as metal: what it reflects (a studio: a big soft light at the upper left, a thin one behind
// at the right, a small one in front, the dark room, the warm table and its horizon) through brass's own colour,
// blurred a little (polished, not a mirror), rougher in the engraving, darker in the creases.
// The window's opening is dark: the coffee in it is HTML (pour.js), so it can fall cup by cup and stay level; the glass
// over it is #g-dallah-glass (tools/art.mjs). The site serves the PNG as WebP (dallah.webp): Chrome's canvas encodes it.
// Tipped (--frames), the dallah is drawn upright as before, but the room it reflects is turned the other way about the
// line of sight: pour.js turns the picture by the tilt, and the light comes back to where it stands in the room. With
// no perspective that is exact. A frame's edge fades out over its outer 1 to 2.5 pixels, so the upright picture under
// it always draws the outline, and a frame never doubles it.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { ELEV as ELEV_DEG, DALLAH_VIEW, DALLAH_BASE, DALLAH_WINDOW } from './coffee-view.mjs';

const NUMBERS = process.argv.includes('--numbers'), QUICK = !!process.env.QUICK || NUMBERS;
const FRAMES = process.argv.includes('--frames') ? process.argv[process.argv.indexOf('--frames') + 1] : null;
export const FRAME_STEP = 8, FRAME_MAX = 72; // pour.js: FRAMES (core.TILT_EMPTY is the furthest it tips)
const ELEV = ELEV_DEG * Math.PI / 180, S = Math.sin(ELEV), C = Math.cos(ELEV);
const [AX, Y0] = DALLAH_BASE; // the axis, and where the middle of the foot's base stands on the screen
/* world: x right, y up, z toward the viewer; the screen: X right, Y down; depth grows toward the viewer */
const sy = (y, z) => Y0 - (y * C - z * S);
const dep = (y, z) => y * S + z * C;
const V = [0, S, C]; // toward the viewer
const VIEW = process.env.VIEW ? process.env.VIEW.split(',').map(Number) : DALLAH_VIEW; // the picture's box, in the drawing's units (x, y, width, height); VIEW=x,y,w,h crops, to look closely
const PPU = +process.env.PPU || 2; // pixels a unit
const SS = QUICK ? 1 : 3; // samples a pixel, each way
const W = Math.round(VIEW[2] * PPU), H = Math.round(VIEW[3] * PPU), SW = W * SS, SH = H * SS;

/* ---- buffers, one sample each ---- */
const depth = new Float32Array(SW * SH).fill(-1e9);
const nx = new Float32Array(SW * SH), ny = new Float32Array(SW * SH), nz = new Float32Array(SW * SH);
const mat = new Uint8Array(SW * SH), back = new Uint8Array(SW * SH), uu = new Float32Array(SW * SH), vv = new Float32Array(SW * SH);

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (v) => { const L = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / L, v[1] / L, v[2] / L]; };
const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const bump = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));

/* ---- the outline: every corner drawn, on the screen, kept as two convex hulls (all of it; and all but the beak and
   the top of the spout, which may come down to the cups), folded whenever they grow long: exactly the hulls of all ---- */
function hullOf(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const q of p) { while (lower.length > 1 && turn(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  for (const q of p.reverse()) { while (upper.length > 1 && turn(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}
const outline = { all: [], body: [] };
function keep(p) {
  const q = [p[0], sy(p[1], p[2])];
  outline.all.push(q);
  if (!(p[8] === M.lip || (p[8] === M.spout && p[7] > 0.5))) outline.body.push(q);
  for (const k of ['all', 'body']) if (outline[k].length > 60000) outline[k] = hullOf(outline[k]);
}

/* ---- a triangle: each corner [x, y, z, nx, ny, nz, u, v, material] ---- */
function tri(a, b, c) {
  keep(a); keep(b); keep(c);
  if (NUMBERS) return;
  /* the face's own normal, turned to agree with its corners': it says whether the viewer sees its outside or, through
     the beak's opening, its inside */
  let g = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
  if (g[0] * (a[3] + b[3] + c[3]) + g[1] * (a[4] + b[4] + c[4]) + g[2] * (a[5] + b[5] + c[5]) < 0) g = [-g[0], -g[1], -g[2]];
  const inside = dot(g, V) < 0 ? 1 : 0;
  const P = [a, b, c].map((p) => [(p[0] - VIEW[0]) * PPU * SS, (sy(p[1], p[2]) - VIEW[1]) * PPU * SS, dep(p[1], p[2])]);
  const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0]))), x1 = Math.min(SW - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])));
  const y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1]))), y1 = Math.min(SH - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])));
  const area = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]);
  if (Math.abs(area) < 1e-9) return;
  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5;
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5;
      const w0 = ((P[1][0] - px) * (P[2][1] - py) - (P[2][0] - px) * (P[1][1] - py)) / area;
      const w1 = ((P[2][0] - px) * (P[0][1] - py) - (P[0][0] - px) * (P[2][1] - py)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
      const d = w0 * P[0][2] + w1 * P[1][2] + w2 * P[2][2], i = y * SW + x;
      if (d <= depth[i]) continue;
      depth[i] = d;
      const n0 = w0 * a[3] + w1 * b[3] + w2 * c[3], n1 = w0 * a[4] + w1 * b[4] + w2 * c[4], n2 = w0 * a[5] + w1 * b[5] + w2 * c[5];
      const L = Math.hypot(n0, n1, n2) || 1;
      nx[i] = n0 / L; ny[i] = n1 / L; nz[i] = n2 / L;
      uu[i] = w0 * a[6] + w1 * b[6] + w2 * c[6]; vv[i] = w0 * a[7] + w1 * b[7] + w2 * c[7];
      mat[i] = a[8]; back[i] = inside;
    }
  }
}
const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };

/* ---- smooth curves through points (Catmull-Rom), sampled densely ---- */
function spline(pts, step = 0.35) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}

/* ---- a profile [height, radius], bottom to top, turned about the axis ---- */
const SEG = 200;
function revolve(profile, material) {
  const pts = spline(profile, 0.3);
  const nrm = pts.map((p, i) => { // outward, in the profile's plane: (dh, -dr)
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dh = b[0] - a[0], dr = b[1] - a[1], L = Math.hypot(dh, dr) || 1;
    return [dh / L, -dr / L]; // [radial, up]
  });
  for (let i = 0; i < pts.length - 1; i++) {
    for (let s = 0; s < SEG; s++) {
      const v = (j, k) => {
        const ang = (k % SEG) / SEG * Math.PI * 2, [h, r] = pts[j], [nr, nu] = nrm[j];
        return [AX + r * Math.cos(ang), h, r * Math.sin(ang), nr * Math.cos(ang), nu, nr * Math.sin(ang), ang, h, material];
      };
      quad(v(i, s), v(i + 1, s), v(i + 1, s + 1), v(i, s + 1));
    }
  }
  return pts;
}
const radiusOf = (pts, h) => { // a turned profile's radius at a height
  for (let i = 1; i < pts.length; i++) if ((pts[i - 1][0] - h) * (pts[i][0] - h) <= 0 && pts[i][0] !== pts[i - 1][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (h - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
  return NaN;
};

/* ---- a tube along a curve in the plane of the drawing (z = 0). prof(t) gives its half-widths across (rq, in the
   plane) and in depth (rz), how far its middle is lifted off the curve (to the curve's inner side), and how wide it is
   open on that side (a half-angle: the beak) ---- */
function planarTube(path, prof, material, ringN = 48) {
  const n = path.length;
  const q = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)];
    const tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
    return [-ty / L, tx / L];
  });
  const rings = path.map((p, i) => {
    const t = i / (n - 1), { rq, rz, lift = 0, open = 0 } = prof(t), [qx, qy] = q[i];
    const cx = p[0] - lift * qx, cy = p[1] - lift * qy, a = Math.max(rq, 1e-3), c = Math.max(rz, 1e-3);
    const ring = [];
    for (let k = 0; k <= ringN; k++) {
      const b = Math.PI + open + (k / ringN) * (2 * Math.PI - 2 * open), cb = Math.cos(b), sb = Math.sin(b);
      const g = norm([cb / a * qx, cb / a * qy, sb / c]);
      ring.push([cx + rq * cb * qx, cy + rq * cb * qy, rz * sb, g[0], g[1], g[2], b, t, material]);
    }
    return ring;
  });
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < ringN; k++) quad(rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]);
  return rings;
}

/* ---- a round tube along any curve in space (its frame carried along without twisting) ---- */
function tube3(pts, radius, material, ringN = 14, closed = false) {
  const n = pts.length, at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const T = pts.map((p, i) => norm([at(i + 1)[0] - at(i - 1)[0], at(i + 1)[1] - at(i - 1)[1], at(i + 1)[2] - at(i - 1)[2]]));
  const N = [norm(Math.abs(T[0][2]) < 0.9 ? cross(T[0], [0, 0, 1]) : cross(T[0], [1, 0, 0]))];
  for (let i = 1; i < n; i++) { const p = N[i - 1], d = dot(p, T[i]); N.push(norm([p[0] - d * T[i][0], p[1] - d * T[i][1], p[2] - d * T[i][2]])); }
  const r = typeof radius === 'function' ? radius : () => radius;
  const ring = (i, k) => {
    const j = (i + n) % n, b = k / ringN * Math.PI * 2, B = cross(T[j], N[j]), c = Math.cos(b), s = Math.sin(b), rr = r(j / (n - 1));
    const o = [c * N[j][0] + s * B[0], c * N[j][1] + s * B[1], c * N[j][2] + s * B[2]];
    return [pts[j][0] + rr * o[0], pts[j][1] + rr * o[1], pts[j][2] + rr * o[2], o[0], o[1], o[2], b, j / (n - 1), material];
  };
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < ringN; k++) quad(ring(i, k), ring(i + 1, k), ring(i + 1, k + 1), ring(i, k + 1));
}

/* ---- a ball, or a flattened one (a rivet's head: squashed along a direction) ---- */
function ball(cx, cy, cz, r, material, squash = null) {
  const N = 22;
  for (let i = 0; i < N; i++) for (let k = 0; k < N * 2; k++) {
    const v = (a, b) => {
      const th = a / N * Math.PI, ph = b / (N * 2) * Math.PI * 2;
      let p = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], g = p.slice();
      if (squash) { const [d, f] = squash, along = dot(p, d); p = [p[0] - d[0] * along * (1 - f), p[1] - d[1] * along * (1 - f), p[2] - d[2] * along * (1 - f)]; const gl = dot(g, d); g = norm([g[0] + d[0] * gl * (1 / f - 1), g[1] + d[1] * gl * (1 / f - 1), g[2] + d[2] * gl * (1 / f - 1)]); }
      return [cx + r * p[0], cy + r * p[1], cz + r * p[2], g[0], g[1], g[2], ph, th, material];
    };
    quad(v(i, k), v(i + 1, k), v(i + 1, k + 1), v(i, k + 1));
  }
}

/* ====================================================================================================== */
/* The dallah                                                                                              */
/* ====================================================================================================== */
const M = { body: 1, spout: 2, handle: 3, crescent: 4, lid: 5, lip: 6, rivet: 7 };
/* the body, from the foot's edge to the rim: the belly round and widest low, the long waist with a ring on it, the
   chest opening to the rim */
const FOOT = [[0, 31.0], [0.7, 32.6], [2.0, 33.0], [3.6, 31.6], [5.2, 29.2], [6.8, 28.0], [7.6, 27.9]];
const BELLY = [[7.6, 28.4], [10, 33.0], [14, 38.6], [20, 43.4], [27, 46.6], [35, 47.8], [43, 47.0], [51, 44.2], [59, 39.6], [67, 34.0], [75, 28.4], [82, 23.8], [88, 20.6], [92.2, 19.2], [93.4, 20.4], [94.6, 20.2], [95.8, 18.6], [100, 16.9], [106, 16.1], [112, 16.4], [118, 17.8], [124, 20.6], [130, 24.6], [135.5, 28.9], [139.6, 32.0], [142.4, 33.8]];
const RIM = [[142.4, 33.8], [143.1, 35.3], [144.7, 36.0], [146.7, 35.7], [147.8, 34.5], [148.1, 32.6], [148.1, 29.8]];
const LID1 = [[148.1, 29.8], [149.4, 29.9], [151.8, 29.1], [155.4, 27.0], [159.4, 23.9], [162.8, 20.7], [165.2, 18.2]];
const COLLAR = [[165.2, 19.0], [165.9, 19.9], [167.2, 20.1], [168.4, 19.5], [168.9, 18.0], [168.9, 15.6]];
const LID2 = [[168.9, 15.6], [170.2, 15.7], [172.8, 14.8], [176.0, 13.0], [179.0, 10.6], [181.4, 8.2]];
const NECK = [[181.4, 7.4], [182.0, 8.1], [183.2, 8.2], [184.1, 7.0], [184.6, 4.6], [188.8, 3.4], [189.8, 3.8]];
const KNOB = [[189.8, 3.8], [190.4, 5.0], [191.8, 6.2], [193.8, 6.7], [195.8, 6.3], [197.2, 5.1], [198.0, 3.6], [198.6, 2.3], [202.0, 1.6]];
const CRESCENT = { cy: 209.6, R1: 8.4, R2: 7.0, off: 3.5, th: 1.6 };

/* the window, on the belly's front: an ellipse on the screen (so the HTML coffee behind its glass fits it exactly),
   and the brass band round it, raised, with twelve rivets */
const WIN = DALLAH_WINDOW;

/* the spout: from inside the belly, out and up in one long curve; then the beak, open on top, its lower edge rising to
   the point */
const SPINE = [[AX - 30, 25], [AX - 54, 37], [AX - 69, 58], [AX - 78, 86], [AX - 85, 112], [AX - 93, 131], [AX - 103, 142]];
const BEAK = [[AX - 103, 142], [AX - 116, 148], [AX - 134, 153]];
const R_SPOUT = 5.0;
const spoutR = (t) => R_SPOUT + 2.7 * Math.pow(1 - t, 1.6) + 6 * Math.exp(-t * 14) + 1.25 * bump(t, 0.16, 0.022) + 0.9 * bump(t, 0.205, 0.016);
/* the handle: from the chest under the rim, out and over, down to the belly's shoulder; a strap, wider than it is deep */
const HANDLE = [[AX + 25, 133], [AX + 40, 146], [AX + 58, 148], [AX + 72, 138], [AX + 79, 118], [AX + 77, 96], [AX + 68, 77], [AX + 54, 63], [AX + 38, 56]];

function build() {
  const profile = revolve(FOOT, M.body).concat(revolve(BELLY, M.body), revolve(RIM, M.body));
  [LID1, COLLAR, LID2, NECK, KNOB].forEach((p) => revolve(p, M.lid));
  /* the crescent on its stem: the difference of two circles, horns up, a little thick, its edges rounded */
  const { cy, R1, R2, off, th } = CRESCENT;
  const inside2 = (x, y) => Math.hypot(x - AX, y - (cy + off)) < R2;
  const inC = (x, y) => Math.hypot(x - AX, y - cy) <= R1 && !inside2(x, y);
  const step = 0.16;
  for (let x = AX - R1; x < AX + R1; x += step) for (let y = cy - R1; y < cy + R1; y += step) {
    if (!(inC(x, y) && inC(x + step, y) && inC(x + step, y + step) && inC(x, y + step))) continue;
    const v = (px, py, zs) => {
      const dIn = Math.hypot(px - AX, py - (cy + off)) - R2, dOut = R1 - Math.hypot(px - AX, py - cy), e = Math.min(dIn, dOut), bev = Math.max(0, 1 - e / 1.3);
      let gx, gy;
      if (dIn < dOut) { gx = (px - AX) / (dIn + R2); gy = (py - cy - off) / (dIn + R2); } else { gx = -(px - AX) / (R1 - dOut); gy = -(py - cy) / (R1 - dOut); }
      const k = 0.95 * bev * bev;
      return [px, py, zs * th * (1 - 0.35 * bev * bev), -gx * k, -gy * k, zs, 0, 0, M.crescent];
    };
    quad(v(x, y, 1), v(x + step, y, 1), v(x + step, y + step, 1), v(x, y + step, 1));
  }
  /* the spout and its beak, one tube: past the spout's end the curve runs on into the beak; there the tube opens on
     top, its half-width swells and then falls to the point, and its middle rises, so its upper edge runs straight on
     into the point while its lower edge comes up to meet it */
  const sp = spline(SPINE, 0.45), bk = spline(BEAK, 0.3);
  const path = sp.concat(bk.slice(1)), nSp = sp.length - 1, nAll = path.length - 1;
  const beakOf = (t) => { const i = t * nAll; return i <= nSp ? -1 : (i - nSp) / (nAll - nSp); };
  const prof = (t) => {
    const b = beakOf(t);
    if (b < 0) { const r = spoutR((t * nAll) / nSp); return { rq: r, rz: r }; }
    /* the upper edge stays where the spout's top was; the lower one rises, slowly and then faster, to the point; so
       the half-width is whatever joins them at that opening, and the trough flares as it opens */
    const open = (80 * smooth(0, 0.42, b) + 30 * smooth(0.42, 1, b)) * Math.PI / 180, low = R_SPOUT * (-1 - 0.45 * Math.sin(Math.PI * b) * Math.sqrt(1 - b) + 2 * Math.pow(b, 1.7)); // a little chin under it first
    const r = (R_SPOUT - low) / (1 + Math.cos(open));
    return { rq: r, rz: r * 1.06, lift: R_SPOUT - r * Math.cos(open), open };
  };
  const rings = planarTube(path, prof, M.spout, 48);
  /* the beak's edge, rolled: round the opening from where it starts, out to the point and back */
  const start = rings.findIndex((ring, i) => beakOf(i / nAll) >= 0 && prof(i / nAll).open > 0.02);
  const sideA = rings.slice(start).map((r) => r[0].slice(0, 3)), sideB = rings.slice(start).map((r) => r[r.length - 1].slice(0, 3));
  const loop = sideA.concat(sideB.slice(0, -1).reverse()).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1], p[2] - a[i - 1][2]) > 0.12);
  tube3(loop, (u) => 0.62 * (0.3 + 0.7 * smooth(0, 0.14, Math.min(u, 1 - u))), M.lip, 12, true); // finer where the opening starts
  /* the handle: the strap, a little fuller where it bends; a rivet plate at each end; the thumb rest, a curl on top */
  const hp = spline(HANDLE, 0.45);
  planarTube(hp, (t) => ({ rq: 3.7 + 0.5 * Math.sin(Math.PI * t), rz: 2.5 }), M.handle, 32);
  ball(AX + 26.6, 134.4, 0, 3.4, M.rivet, [norm([-1, 0.15, 0]), 0.45]);
  ball(AX + 39.6, 56.2, 0, 3.4, M.rivet, [norm([-0.75, -0.66, 0]), 0.45]);
  ball(AX + 46.4, 150.6, 0, 2.9, M.handle, [[0, 1, 0], 0.62]);
  ball(AX + 46.4, 153.4, 0, 1.7, M.handle);
  const grip = hp.reduce((a, p) => (p[0] > a[0] ? p : a), hp[0]);
  return { tip: bk[bk.length - 1], grip, profile, beakFrom: (start / nAll) };
}

/* ====================================================================================================== */
/* Light                                                                                                   */
/* ====================================================================================================== */
const KEY = norm([-0.6, 0.5, 0.62]), RIMD = norm([0.9, 0.24, -0.36]), KICK = norm([0.5, 0.06, 0.86]);
function box(r, dir, w, h) { // a soft rectangular light about a direction: how much of it a direction sees
  const d = dot(r, dir); if (d <= 0) return 0;
  const side = norm([dir[2], 0, -dir[0]]), up = cross(side, dir);
  const a = Math.atan2(dot(r, side), d), b = Math.atan2(dot(r, up), d);
  return (1 - smooth(w * 0.6, w, Math.abs(a))) * (1 - smooth(h * 0.6, h, Math.abs(b)));
}
function env(r) { // what the brass reflects, in linear light
  const y = r[1];
  let c0 = 0.034, c1 = 0.025, c2 = 0.017; // the room: dark and warm
  const up = smooth(0.1, 1, y); c0 += 0.13 * up; c1 += 0.118 * up; c2 += 0.1 * up; // lighter overhead
  if (y < 0.03) { // the table, lit, under a sharp horizon; darker straight down, in the dallah's own shadow
    const t = smooth(0.03, -0.08, y), sh = 1 - 0.62 * smooth(-0.45, -0.95, y);
    c0 += (0.58 * sh - c0) * t; c1 += (0.44 * sh - c1) * t; c2 += (0.29 * sh - c2) * t;
  }
  const k = 7.5 * box(r, KEY, 0.36, 0.52), rim = 3.4 * box(r, RIMD, 0.075, 0.62), kick = 1.5 * box(r, KICK, 0.17, 0.1);
  return [c0 + k + rim + kick, c1 + k * 0.955 + rim * 0.92 + kick * 0.95, c2 + k * 0.88 + rim * 0.8 + kick * 0.88];
}
/* directions about the reflection, for brass that is polished but not a mirror */
const CONE = (() => { const out = [], n = QUICK ? 8 : 36; for (let i = 0; i < n; i++) { const a = i * 2.39996, rr = Math.sqrt((i + 0.5) / n); out.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return out; })();
function blurred(r, rough) {
  const t1 = norm(Math.abs(r[1]) < 0.9 ? [r[2], 0, -r[0]] : [1, 0, 0]), t2 = cross(r, t1);
  let s0 = 0, s1 = 0, s2 = 0;
  for (const [a, b] of CONE) {
    const e = env(norm([r[0] + rough * (a * t1[0] + b * t2[0]), r[1] + rough * (a * t1[1] + b * t2[1]), r[2] + rough * (a * t1[2] + b * t2[2])]));
    s0 += e[0]; s1 += e[1]; s2 += e[2];
  }
  return [s0 / CONE.length, s1 / CONE.length, s2 / CONE.length];
}
const F0 = [0.96, 0.72, 0.355]; // brass
/* the room, turned about the line of sight (V) by TURN: the dallah tipped that far, lit as the room lights it then */
let TURN = 0;
function inRoom(r) {
  if (!TURN) return r;
  const c = Math.cos(TURN), s = Math.sin(TURN), kv = dot(V, r), x = cross(V, r);
  return [0, 1, 2].map((j) => r[j] * c + x[j] * s + V[j] * kv * (1 - c));
}

/* the engraving, in the surface's own terms (the angle round it, the height): a band over the belly above the window,
   two lines with a zigzag between them and a dot in every other triangle; dots between two lines on the chest; two
   lines on the lid */
function groove(m, ang, h) {
  const line = (yy, w) => 1 - smooth(w * 0.5, w, Math.abs(h - yy));
  let g = 0;
  if (m === M.body && h > 60 && h < 72.5) {
    g = Math.max(line(61.2, 0.7), line(71.6, 0.7));
    const per = 0.17, f = ((ang / per) % 1 + 1) % 1, zig = 62.5 + 7.8 * Math.abs(f - 0.5) * 2;
    g = Math.max(g, line(zig, 0.65));
    const up = f < 0.5, dx = (f - (up ? 0.25 : 0.75)) * per * 38, dy = h - (up ? 68.6 : 64.4);
    g = Math.max(g, 1 - smooth(0.5, 0.85, Math.hypot(dx, dy)));
  }
  if (m === M.body && h > 122 && h < 131) {
    g = Math.max(line(123.4, 0.55), line(129.8, 0.55));
    const per = 0.22, f = ((ang / per) % 1 + 1) % 1, d = Math.hypot((f - 0.5) * per * 24, h - 126.6);
    g = Math.max(g, 1 - smooth(0.5, 0.9, d));
  }
  if (m === M.lid && ((h > 151.6 && h < 152.8) || (h > 157.8 && h < 159))) g = Math.max(line(152.2, 0.5), line(158.4, 0.5));
  return g;
}

/* the screen direction that leads out of the window's ellipse, carried onto the surface */
const onSurface = (n, dx, dy) => { const d = [dx, -dy * C, dy * S], k = dot(d, n); return norm([d[0] - k * n[0], d[1] - k * n[1], d[2] - k * n[2]]); };

function shade(i, X, Y) {
  let n = [nx[i], ny[i], nz[i]];
  const m = mat[i], inside = back[i];
  if (inside) n = [-n[0], -n[1], -n[2]];
  const px = VIEW[0] + (X + 0.5) / (PPU * SS), py = VIEW[1] + (Y + 0.5) / (PPU * SS);
  let rough = m === M.handle ? 0.11 : 0.085, dark = 0, occl = inside ? 0.42 : 1;
  if (m === M.body) {
    const ex = (px - WIN.cx) / WIN.rx, ey = (py - WIN.cy) / WIN.ry, e = Math.hypot(ex, ey);
    if (e < 1) { // the opening: the dallah's dark inside, a little lighter low down (the coffee is drawn over it)
      const k = smooth(-1, 1, ey);
      return [0.012 + 0.016 * k, 0.008 + 0.01 * k, 0.004 + 0.005 * k];
    }
    if (e < 1 + WIN.band) { // the band: raised, rounded at both edges; its rivets
      const t = (e - 1) / WIN.band, slope = t < 0.3 ? -(1 - t / 0.3) * 1.6 : t > 0.72 ? ((t - 0.72) / 0.28) * 1.5 : 0;
      const o = onSurface(n, ex / WIN.rx, ey / WIN.ry);
      n = norm([n[0] + o[0] * slope, n[1] + o[1] * slope, n[2] + o[2] * slope]);
      const q = Math.atan2(ey, ex), qk = Math.round(q / (Math.PI / 6)) * (Math.PI / 6), mid = 1 + WIN.band * 0.5;
      const rx = WIN.cx + WIN.rx * mid * Math.cos(qk), ry = WIN.cy + WIN.ry * mid * Math.sin(qk), dr = Math.hypot(px - rx, py - ry);
      if (dr < 1.15) { const o2 = onSurface(n, (px - rx) / dr || 0, (py - ry) / dr || 0), s = dr / 1.15 * 1.4; n = norm([n[0] + o2[0] * s, n[1] + o2[1] * s, n[2] + o2[2] * s]); rough = 0.07; }
    }
    if (e >= 1 && e < 1.05) occl *= 0.55 + 0.45 * smooth(1, 1.05, e); // the opening's edge, in shadow
  }
  const g = groove(m, uu[i], vv[i]);
  if (g > 0) { dark = g * 0.62; rough += 0.32 * g; }
  /* occlusion from the depth around: the creases, the joints of the spout and the handle, under the rim and the lid */
  const d0 = depth[i];
  let occ = 0, cnt = 0;
  const R = 6.5 * SS;
  for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) {
    for (const s of [0.3, 0.65, 1]) {
      const xx = Math.round(X + ox * R * s), yy = Math.round(Y + oy * R * s);
      if (xx < 0 || yy < 0 || xx >= SW || yy >= SH) continue;
      const j = yy * SW + xx; if (!mat[j]) continue;
      const dd = depth[j] - d0; cnt++;
      if (dd > 0.5) occ += Math.min(1, (dd - 0.5) / 4.5) * (1 - s * 0.45);
    }
  }
  occl *= 1 - 0.6 * Math.min(1, occ / Math.max(1, cnt) * 2.4);
  const ndv = Math.max(0, dot(n, V));
  const r = norm([2 * ndv * n[0] - V[0], 2 * ndv * n[1] - V[1], 2 * ndv * n[2] - V[2]]);
  const e = blurred(inRoom(r), rough * (QUICK ? 1.8 : 1.5));
  const fr = Math.pow(1 - ndv, 5);
  return [0, 1, 2].map((k) => { const F = F0[k] + (1 - F0[k]) * fr; return e[k] * F * (1 - dark * 0.8) * occl; });
}

/* ---- tone (a filmic curve), and out ---- */
const aces = (x) => { x *= 0.92; return Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); };
const tone = (x) => Math.pow(Math.max(0, aces(x)), 1 / 2.2);
function png(w, h, rgba) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ---- a hull thinned to the points that matter: the corner that changes it least goes, while it changes it by less
   than 0.6 units (the chord cuts inside the hull by at most that; the cups are kept 8 units clear) ---- */
function thin(h) {
  const p = h.slice(), off = (i) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length], q = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / L; };
  while (p.length > 3) { let k = 0; for (let i = 1; i < p.length; i++) if (off(i) < off(k)) k = i; if (off(k) >= 0.6) break; p.splice(k, 1); }
  return p.map((q) => [+q[0].toFixed(1), +q[1].toFixed(1)]);
}

const t0 = Date.now();
const spots = build();
function render() {
  const out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let j = 0; j < SS; j++) for (let k = 0; k < SS; k++) {
      const X = x * SS + k, Y = y * SS + j, i = Y * SW + X;
      if (!mat[i]) continue;
      const c = shade(i, X, Y); r += tone(c[0]); g += tone(c[1]); b += tone(c[2]); a++;
    }
    const o = (y * W + x) * 4;
    if (a) {
      out[o] = Math.round(r / a * 255); out[o + 1] = Math.round(g / a * 255); out[o + 2] = Math.round(b / a * 255); out[o + 3] = Math.round(a / (SS * SS) * 255);
    }
  }
  return out;
}
/* how far each pixel's middle is inside the outline, in pixels (a chamfer distance over the samples: 3 and 4 for a
   step and a diagonal one) */
function inside() {
  const d = new Float32Array(SW * SH), big = 1e9;
  for (let i = 0; i < SW * SH; i++) d[i] = mat[i] ? big : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= SW || y >= SH ? 0 : d[y * SW + x]);
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = y * SW + x; if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 3, at(x, y - 1) + 3, at(x - 1, y - 1) + 4, at(x + 1, y - 1) + 4); }
  for (let y = SH - 1; y >= 0; y--) for (let x = SW - 1; x >= 0; x--) { const i = y * SW + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 3, at(x, y + 1) + 3, at(x + 1, y + 1) + 4, at(x - 1, y + 1) + 4); }
  const px = new Float32Array(W * H), m = Math.floor(SS / 2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px[y * W + x] = d[(y * SS + m) * SW + x * SS + m] / 3 / SS;
  return px;
}
const file = NUMBERS || FRAMES ? null : process.argv.slice(2).find((a) => !a.startsWith('--')) || 'dallah.png';
if (file) fs.writeFileSync(file, png(W, H, render()));
const frames = [];
if (FRAMES) {
  fs.mkdirSync(FRAMES, { recursive: true });
  const deep = inside();
  for (let T = FRAME_STEP; T <= FRAME_MAX; T += FRAME_STEP) {
    TURN = T * Math.PI / 180;
    const out = render();
    for (let i = 0; i < W * H; i++) out[i * 4 + 3] = Math.round(out[i * 4 + 3] * smooth(1, 2.5, deep[i]));
    const name = `${FRAMES}/dallah-${T}.png`;
    fs.writeFileSync(name, png(W, H, out));
    frames.push(name);
  }
  TURN = 0;
}
const all = hullOf(outline.all), body = hullOf(outline.body);
const bx0 = Math.min(...all.map((q) => q[0])), by0 = Math.min(...all.map((q) => q[1])), bx1 = Math.max(...all.map((q) => q[0])), by1 = Math.max(...all.map((q) => q[1]));
const P = (x, y, z = 0) => [+x.toFixed(2), +sy(y, z).toFixed(2)];
/* the coffee's room in the window (pour-core.js): the belly's radius at the heights whose front the window shows, from
   just above the opening's foot (the dregs show as a sliver) up to a sixth of it under its top (full, a strip stays
   dark above the coffee, so its surface shows), every 2 units of the screen, bottom to top */
const frontY = (h) => sy(h, radiusOf(spots.profile, h));
const floor = WIN.cy + WIN.ry - 1.2, full = WIN.cy - WIN.ry + 2 * WIN.ry / 6;
const belly = [];
for (let h = 8, want = floor; h < 90 && want >= full - 1e-9; h += 0.01) { const yy = frontY(h); if (yy <= want) { belly.push([+yy.toFixed(2), +radiusOf(spots.profile, h).toFixed(2)]); want = want - 2 < full && want > full + 1e-9 ? full : want - 2; } }
const pc = (v) => +v.toFixed(3);
console.log(JSON.stringify({
  file, ...(frames.length ? { frames } : {}), size: [W, H], ms: Date.now() - t0, view: VIEW, bbox: [+bx0.toFixed(1), +by0.toFixed(1), +bx1.toFixed(1), +by1.toFixed(1)], base: [AX, Y0],
  tip: P(spots.tip[0], spots.tip[1]), grip: P(spots.grip[0], spots.grip[1]),
  window: { ...WIN, css: { left: pc((WIN.cx - WIN.rx - VIEW[0]) / VIEW[2] * 100), top: pc((WIN.cy - WIN.ry - VIEW[1]) / VIEW[3] * 100), width: pc(2 * WIN.rx / VIEW[2] * 100), height: pc(2 * WIN.ry / VIEW[3] * 100) } },
  hull: thin(body), crown: thin(all), belly,
}));
