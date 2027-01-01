'use strict';
/*
 * The pour's arithmetic (pour-core.js): the dallah starts full, holds exactly what the cups get, its level falls with
 * every cup (by the belly's real volume) and it is empty after the last; the emptier it is, the further it is tipped;
 * each cup is poured slowly enough to watch (0.88 to 1.3 s), the whole pour lasts 10 s at most, and a finjan gets a
 * third of a cup at the most (round 5.3). Then the numbers pour.js and the CSS take from the drawings, checked against
 * the tools that draw them, and where a rising coffee starts: just inside the rim, clear, so that it is drawn before it
 * shows.
 * Run with: node --test tests/*.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../pour-core.js');

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg || ''} ${a} is not within ${eps} of ${b}`);

/* The belly's volume up to a height, integrated here independently (Simpson's rule on πr², r read off the table) */
function volumeUpTo(h) {
  const B = core.BELLY, y0 = core.FLOOR, y1 = y0 - h * (core.FLOOR - core.FULL_MARK);
  const r = (y) => { for (let i = 1; i < B.length; i++) { if (y <= B[i - 1][0] && y >= B[i][0]) return B[i - 1][1] + (B[i][1] - B[i - 1][1]) * (B[i - 1][0] - y) / (B[i - 1][0] - B[i][0]); } return B[B.length - 1][1]; };
  const n = 2000, dy = (y0 - y1) / n;
  let s = 0;
  for (let i = 0; i <= n; i++) { const y = y0 - i * dy, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += w * Math.PI * r(y) ** 2; }
  return s * dy / 3;
}

test('full is the full mark, empty is the floor', () => {
  assert.equal(core.height(1), 1);
  assert.equal(core.height(0), 0);
  assert.equal(core.surfaceY(1), core.FULL_MARK);
  assert.equal(core.surfaceY(0), core.FLOOR);
  assert.equal(core.height(-0.2), 0, 'less than empty is empty');
  assert.equal(core.height(1.4), 1, 'more than full is full');
});

test('the level stands where the volume left in the belly puts it (the belly is wider in the middle)', () => {
  const all = volumeUpTo(1);
  for (const f of [0.1, 0.25, 0.5, 0.75, 0.9]) near(volumeUpTo(core.height(f)) / all, f, 0.004, `fraction ${f}:`);
  /* not a straight line: the window shows the belly where it is widest and it narrows above, so the bottom quarter of
     the coffee stands lower than a quarter of the way up (round 5.3's dallah; round 5's window was on a narrower part) */
  assert.ok(core.height(0.25) > 0.2 && core.height(0.25) < 0.245, `a quarter left stands at ${core.height(0.25)}`);
  assert.ok(core.height(0.75) > 0.7 && core.height(0.75) < 0.745, `three quarters left stand at ${core.height(0.75)}`);
});

test('the level only ever falls as coffee leaves', () => {
  let last = 2;
  for (let i = 100; i >= 0; i--) { const h = core.height(i / 100); assert.ok(h <= last, `height(${i / 100}) = ${h} after ${last}`); last = h; }
});

test('four equal cups: the dallah holds exactly what they get, a quarter leaves with each, and it is empty after the last', () => {
  const steps = core.remaining([1, 1, 1, 1]);
  assert.deepEqual(steps.map((s) => s.before), [1, 0.75, 0.5, 0.25]);
  assert.deepEqual(steps.map((s) => s.after), [0.75, 0.5, 0.25, 0]);
  assert.deepEqual(steps.map((s) => s.share), [0.25, 0.25, 0.25, 0.25]);
  const sum = steps.reduce((a, s) => a + s.share, 0);
  assert.equal(sum, 1, 'the cups take all of it, no more');
});

test('the level after each cup, three and eight cups: lower every time, empty after the last', () => {
  for (const n of [3, 8]) {
    const p = core.plan(Array(n).fill(1));
    assert.equal(p.cups.length, n);
    assert.equal(p.cups[0].heightBefore, 1, 'it starts full');
    for (let i = 0; i < n; i++) {
      const c = p.cups[i];
      near(c.after, (n - 1 - i) / n, 1e-12, `cup ${i + 1} of ${n} leaves`);
      near(c.heightAfter, core.height((n - 1 - i) / n), 1e-12, `cup ${i + 1} of ${n} level`);
      assert.ok(c.heightAfter < c.heightBefore, `cup ${i + 1} of ${n}: the level falls`);
      if (i) assert.equal(c.heightBefore, p.cups[i - 1].heightAfter, 'each cup starts where the last one left it');
    }
    assert.equal(p.cups[n - 1].heightAfter, 0, `empty after the last of ${n} cups`);
  }
});

test('unequal shares: each cup takes its own part, and the last still empties it', () => {
  const steps = core.remaining([2, 1, 1]);
  assert.deepEqual(steps.map((s) => s.share), [0.5, 0.25, 0.25]);
  assert.deepEqual(steps.map((s) => s.after), [0.5, 0.25, 0]);
  const zero = core.remaining([1, 1, 0]); // a cup that gets nothing: what was left before it was already nothing
  assert.deepEqual(zero.map((s) => s.after), [0.5, 0, 0]);
  assert.deepEqual(core.remaining([0, 0]).map((s) => s.after), [0, 0], 'nothing to pour: nothing in it');
});

test('more than eight cups: only the eight drawn are poured, and the dallah empties on the eighth', () => {
  const p = core.plan(Array(13).fill(1));
  assert.equal(p.cups.length, 8);
  assert.equal(p.cups[7].after, 0);
  assert.equal(p.cups[7].heightAfter, 0);
});

test('the emptier it is, the further it is tipped', () => {
  assert.equal(core.tilt(1), core.TILT_FULL);
  assert.equal(core.tilt(0), core.TILT_EMPTY);
  let last = -1;
  for (let i = 100; i >= 0; i--) { const a = core.tilt(i / 100); assert.ok(a > last, `tilt(${i / 100}) = ${a}`); last = a; }
  assert.ok(core.TILT_HOLD < core.TILT_FULL, 'held over a cup, it is not yet pouring');
  const p = core.plan([1, 1, 1, 1]);
  p.cups.forEach((c, i) => { assert.ok(c.to > c.from, `cup ${i + 1}: it tips further as the coffee leaves`); if (i) assert.ok(c.from > p.cups[i - 1].from, `cup ${i + 1} starts further tipped than cup ${i}`); });
});

test('each cup is poured slowly enough to watch, the whole pour lasts 10 s at most, and its parts add up', () => {
  let last = 0;
  for (let n = 1; n <= 8; n++) {
    const t = core.timing(n);
    assert.ok(t.total >= 3000 && t.total <= 10000, `${n} cups: ${t.total} ms`);
    assert.ok(t.total >= last, `${n} cups last no less than ${n - 1}`);
    last = t.total;
    assert.ok(t.each >= 880 && t.each <= 1300, `${n} cups: ${t.each} ms a cup`); // tipped, poured and brought up again: about 0.9 to 1.3 s
    assert.ok(t.move <= 480, `${n} cups: ${t.move} ms from cup to cup`);
    assert.ok(t.lift >= 700, `${n} cups: ${t.lift} ms to take it up, the moment before included`);
    if (n > 2) { const before = core.timing(n - 1); assert.ok(t.each < before.each && t.move < before.move, `${n} cups: each cup and each move a little quicker than with ${n - 1}`); }
    near(t.lift + n * t.each + (n - 1) * t.move + t.back, t.total, 1e-6, `${n} cups:`);
  }
  assert.equal(core.timing(2).total, 5080);
  assert.equal(core.timing(4).total, 7621);
  assert.equal(core.timing(8).total, 9900);
  assert.equal(core.timing(20).cups, 8, 'eight cups at most');
  const p = core.plan(Array(5).fill(1));
  p.cups.forEach((c, i) => { if (i) assert.ok(c.at > p.cups[i - 1].at); });
  near(p.cups[4].at + p.each + p.back, p.total, 1e-6, 'the last cup ends where the way back starts:');
});

/* The page draws what pour.js would: the window's two levels in the CSS, and the home page's whole scene */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function pourJs() {
  const sandbox = { document: { addEventListener() {} }, sessionStorage: { getItem: () => null, setItem() {} } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, 'pour-core.js'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'pour.js'), 'utf8'), sandbox);
  return sandbox.Gatta.pour;
}

test('the CSS starts the dallah full and leaves only the dregs once poured, at the levels pour.js uses', () => {
  const { levels } = pourJs();
  const scenes = fs.readFileSync(path.join(root, 'scenes.css'), 'utf8'); // the calculator's coffee: only it draws the dallah since round 5.1
  const rule = (selector) => { const m = scenes.match(new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\{ transform: translateY\\(([\\d.]+%)\\)')); assert.ok(m, selector); return m[1]; };
  assert.equal(rule('\n.dallah-level'), levels.full);
  assert.equal(rule('\n.pour.is-poured .dallah-level'), levels.empty);
  assert.ok(parseFloat(levels.empty) > 85 && parseFloat(levels.empty) < 95, `nearly empty: ${levels.empty}`);
});

test('the home page\'s scene in index.html is the one tools/hero-scene.mjs draws from hero.js', () => {
  const out = execFileSync(process.execPath, [path.join(root, 'tools', 'hero-scene.mjs')], { encoding: 'utf8' });
  const marks = [['<!-- hero scene: begin', '<!-- hero scene: end -->'], ['<!-- hero weave: begin', '<!-- hero weave: end -->'], ['/* wool: begin', '/* wool: end */']];
  for (const [from, to] of marks) { // the scene, the cloth's weave (in the sprite) and the wool (in the CSS)
    const block = out.slice(out.indexOf(from), out.indexOf(to) + to.length), a = page.indexOf(from), b = page.indexOf(to) + to.length;
    assert.ok(out.indexOf(from) >= 0 && block.length > 200, 'the tool prints ' + from);
    assert.ok(a > 0 && b > a, 'index.html has ' + from);
    assert.equal(page.slice(a, b), block, 'run node tools/hero-scene.mjs --write');
  }
});

/* The dallah and the finjan in index.html's sprite are the ones tools/art.mjs draws (round 5.1 took the old band out of
   both, and the How cups' coffee out of the page) */
test('the coffee\'s drawings in index.html are the ones tools/art.mjs draws', () => {
  const out = execFileSync(process.execPath, [path.join(root, 'tools', 'art.mjs')], { encoding: 'utf8' }).trim();
  const a = page.indexOf('<!-- art: begin'), b = page.indexOf('<!-- art: end -->') + '<!-- art: end -->'.length;
  assert.ok(a > 0 && b > a, 'the markers');
  assert.equal(page.slice(a, b), out, 'run node tools/art.mjs --write');
});

/* A finjan is never filled: the largest share is a third of what the cup holds, by volume (its inside is a bowl, narrow
   at the bottom, so a third stands about half way up); every other share in proportion to it */
test('the largest share is a third of the cup, by volume, and the others are in proportion', () => {
  const F = core.FINJAN, r = (h) => { for (let i = 1; i < F.length; i++) if (h <= F[i][0]) return F[i - 1][1] + (F[i][1] - F[i - 1][1]) * (h - F[i - 1][0]) / (F[i][0] - F[i - 1][0]); return F[F.length - 1][1]; };
  const upTo = (h) => { const n = 2000, h0 = F[0][0], dh = (h - h0) / n; let s = 0; for (let i = 0; i <= n; i++) { const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += w * Math.PI * r(h0 + i * dh) ** 2; } return s * dh / 3; };
  const all = upTo(F[F.length - 1][0]);
  assert.equal(core.CUP_SHARE, 1 / 3);
  for (const l of [1, 0.75, 0.5, 0.25, 0.1]) near(upTo(core.cup(l).h) / all, l / 3, 0.003, `level ${l}:`);
  const depth = (core.cup(1).h - F[0][0]) / (F[F.length - 1][0] - F[0][0]);
  assert.ok(depth > 0.45 && depth < 0.6, `a third of the cup stands ${depth} of the way up its inside`);
  let last = -1;
  for (let i = 0; i <= 100; i++) { const c = core.cup(i / 100); assert.ok(c.h > last || i === 0, `level ${i / 100}`); assert.ok(c.r <= F[F.length - 1][1]); last = c.h; }
  assert.ok(core.cup(1.5).volume <= 0.5, 'even at its highest, while it settles, far from full');
});

/* The numbers pour.js and the CSS take from the drawings are the drawings' own. node tools/dallah.mjs --numbers works
   them out from the dallah's model, without drawing it; tools/art.mjs writes the finjan's into index.html */
test('the dallah in pour.js, pour-core.js and the CSS is where tools/dallah.mjs drew it', () => {
  const out = JSON.parse(execFileSync(process.execPath, [path.join(root, 'tools', 'dallah.mjs'), '--numbers'], { encoding: 'utf8' }));
  const art = JSON.parse(JSON.stringify(pourJs().art)); // out of the sandbox
  assert.deepEqual(art.VIEW, out.view, 'its box');
  assert.deepEqual(art.BASE, out.base, 'the middle of its foot');
  assert.deepEqual(art.TIP, out.tip, 'the beak\'s tip');
  assert.deepEqual(art.GRIP, out.grip, 'where the hand holds it');
  assert.deepEqual(art.HULL, out.hull, 'its outline but for the beak');
  assert.deepEqual(art.CROWN, out.crown, 'its whole outline');
  for (const k of ['cx', 'cy', 'rx', 'ry']) assert.equal(art.WIN[k], out.window[k], 'its window: ' + k);
  assert.deepEqual(JSON.parse(JSON.stringify(core.BELLY)), out.belly, 'the belly behind the window (pour-core.js)');
  assert.deepEqual([out.size[0] / out.view[2], out.size[1] / out.view[3]], [2, 2], 'drawn at two pixels a unit');
  const scenes = fs.readFileSync(path.join(root, 'scenes.css'), 'utf8');
  const m = scenes.match(/\n\.dallah-window \{ position: absolute; left: ([\d.]+)%; top: ([\d.]+)%; width: ([\d.]+)%; height: ([\d.]+)%;/);
  assert.ok(m, '.dallah-window');
  const w = out.window.css;
  assert.deepEqual(m.slice(1).map(Number), [w.left, w.top, w.width, w.height], 'the window in the CSS');
  assert.match(fs.readFileSync(path.join(root, 'pour.js'), 'utf8'), new RegExp(`width="${out.size[0]}" height="${out.size[1]}"`), 'the picture\'s size in its <img>');
  const webp = fs.readFileSync(path.join(root, 'dallah.webp'));
  assert.equal(webp.toString('latin1', 0, 4) + webp.toString('latin1', 8, 12), 'RIFFWEBP', 'dallah.webp is a WebP');
  assert.ok(webp.length < 50 * 1024, `and light: ${webp.length} bytes`);
});

test('the finjan\'s coffee in pour.js and the CSS is where tools/art.mjs drew the cup', () => {
  const at = page.indexOf('<!-- numbers for scenes.css and pour.js: ');
  assert.ok(at > 0, 'the numbers in the art block');
  const out = JSON.parse(page.slice(at + '<!-- numbers for scenes.css and pour.js: '.length, page.indexOf(' -->', at)));
  const art = JSON.parse(JSON.stringify(pourJs().art));
  assert.deepEqual(art.CUP, { floor: out.floor, mouth: out.mouthY, frontRim: out.frontRim }, 'the foot, the mouth and the front of the rim');
  const scenes = fs.readFileSync(path.join(root, 'scenes.css'), 'utf8');
  const box = (sel) => { const m = scenes.match(new RegExp('\\n' + sel.replace('.', '\\.') + ' \\{ position: absolute; left: ([\\d.]+)%; top: ([\\d.]+)%; width: ([\\d.]+)%; height: ([\\d.]+)%;')); assert.ok(m, sel); return m.slice(1).map(Number); };
  for (const [sel, k] of [['.finjan-mouth', 'mouth'], ['.finjan-coffee', 'coffee']]) assert.deepEqual(box(sel), [out[k].left, out[k].top, out[k].width, out[k].height], sel);
  const sway = scenes.match(/\n\.finjan-sway \{ position: absolute; inset: 0; transform-origin: 50% ([\d.]+)%; \}/);
  assert.ok(sway, '.finjan-sway');
  near(+sway[1], out.coffee.top + out.coffee.height / 2, 0.006, 'the coffee sways about the middle of its surface:');
});

/* Low in the bowl the coffee is wholly behind the front of the rim: the mouth's box clips all of it, a browser does not
   draw it, and drawing it the moment it first shows cost the pour a frame per cup (round 5.3). Worked out here from the
   CSS boxes (in heights of the mouth) and the coffee's transform: moved down a share of its own height, scaled about its
   middle */
test('a rising coffee starts just inside the rim, clear: drawn before it shows, seen only once it is poured that high', () => {
  const at = page.indexOf('<!-- numbers for scenes.css and pour.js: ');
  const out = JSON.parse(page.slice(at + '<!-- numbers for scenes.css and pour.js: '.length, page.indexOf(' -->', at)));
  const top = out.coffee.top / 100, tall = out.coffee.height / 100; // the coffee's box, in heights of the mouth (its containing block)
  const EL = core.ELEV * Math.PI / 180, FULL = core.cup(1);
  const edge = (level) => { const c = core.cup(level); const down = (FULL.h - c.h) * Math.cos(EL) / (2 * FULL.r * Math.sin(EL)), s = c.r / FULL.r; return top + tall / 2 + down * tall - s * tall / 2; }; // the far edge of its surface
  const seen = JSON.parse(JSON.stringify(pourJs().seen)); // out of the sandbox
  near(edge(seen.first), 1, 0.002, 'it first shows where the far edge of its surface reaches the bottom of the mouth:');
  near(edge(seen.start), 0.95, 0.002, 'it starts a twentieth of the mouth inside it:');
  assert.ok(seen.first > 0.2 && seen.first < seen.start, `under ${seen.first.toFixed(3)} it is wholly behind the rim; it starts at ${seen.start.toFixed(3)}`);
  near(1 - edge(1), 1 - out.coffee.top / 100, 1e-9, 'a full share stands where the drawing has it:');
  const pour = fs.readFileSync(path.join(root, 'pour.js'), 'utf8');
  const rise = pour.slice(pour.indexOf('const rise = ('), pour.indexOf("], { duration, delay, easing: 'linear', fill: 'backwards' }));"));
  assert.match(rise, /at = \(level\) => level \/ l \* flowing, hidden = cupCoffee\(SEEN\)/, 'as it rises, its level grows in a straight line; under SEEN it stands at SEEN');
  assert.match(rise, /\[\{ transform: hidden, opacity: 0, offset: 0 \}\]/, 'clear at first');
  assert.match(rise, /if \(l > FIRST\) frames\.push\(\{ transform: hidden, opacity: 0, offset: at\(FIRST\) \}\)/, 'still clear when it would first show over the rim');
  assert.match(rise, /if \(l > SEEN\) frames\.push\(\{ transform: hidden, opacity: 1, offset: at\(SEEN\) \}, \.\.\.\[0\.12, 0\.3, 0\.52, 0\.76\]\.filter\(\(s\) => l \* s > SEEN\)/, 'in full at SEEN, and from there it rises as it always did');
  assert.match(rise, /\{ transform: cupCoffee\(l\), opacity: l > FIRST \? 1 : 0, offset: flowing \}/, 'where it ends it is seen, however little shows over the rim');
  assert.match(pour, /c\.animate\(\[\{ transform: cupCoffee\(SEEN\), opacity: 0 \}, \{ transform: cupCoffee\(l\)/, 'cups drawn anew after a pour rise from there too');
  assert.doesNotMatch(pour, /cupCoffee\(0\.02/, 'never from deeper');
});
