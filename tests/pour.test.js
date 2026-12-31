'use strict';
/*
 * The pour's arithmetic (pour-core.js): the dallah starts full, holds exactly what the cups get, its level falls with
 * every cup (by the belly's real volume) and it is empty after the last; the emptier it is, the further it is tipped;
 * the whole pour lasts 3.5 to 4.5 s.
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
  /* not a straight line: in the wide middle a given volume makes less height than near the narrow floor */
  assert.ok(core.height(0.25) > 0.25 && core.height(0.25) < 0.3, `a quarter left stands at ${core.height(0.25)}`);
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

test('the pour lasts 3.5 to 4.5 s, a little longer with more cups, and its parts add up', () => {
  let last = 0;
  for (let n = 1; n <= 8; n++) {
    const t = core.timing(n);
    assert.ok(t.total >= 3500 && t.total <= 4500, `${n} cups: ${t.total} ms`);
    assert.ok(t.total >= last, `${n} cups last no less than ${n - 1}`);
    last = t.total;
    assert.ok(t.each > 250, `${n} cups: ${t.each} ms a cup`);
    assert.ok(t.move <= 300, `${n} cups: ${t.move} ms from cup to cup`);
    near(t.lift + n * t.each + (n - 1) * t.move + t.back, t.total, 1e-6, `${n} cups:`);
  }
  assert.equal(core.timing(3).total, 3667);
  assert.equal(core.timing(8).total, 4500);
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
