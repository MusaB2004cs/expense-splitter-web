'use strict';
/*
 * The flat version (motion.js): while something moves, frames are counted, and a visit that drops under 45 a second
 * for a second is drawn flat (html.is-lite) from then on. The site's own scripts arriving don't count against the
 * phone: while index.html's loader brings those for below the first screen (gattaStartup.busy), frames aren't counted.
 * Run with: node --test tests/*.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'motion.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

/** motion.js on a page of its own, on a fast phone, with a clock and frames driven by hand */
function page() {
  let now = 0, queue = [];
  const classes = new Set();
  const sandbox = {
    performance: { now: () => now },
    requestAnimationFrame: (fn) => queue.push(fn),
    matchMedia: () => ({ matches: false }),
    navigator: { deviceMemory: 8, hardwareConcurrency: 8 },
    sessionStorage: { getItem: () => null, setItem() {} },
    document: { documentElement: { classList: { add: (c) => classes.add(c) } }, addEventListener() {} },
    CustomEvent: class { constructor(type) { this.type = type; } },
    dispatchEvent() {},
    gattaStartup: { busy: false },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return {
    motion: sandbox.Gatta.motion,
    startup: sandbox.gattaStartup,
    lite: () => classes.has('is-lite'),
    /** a frame at time t (ms): the callbacks asked for since the last one run */
    frame(t) { now = t; const due = queue; queue = []; due.forEach((fn) => fn(t)); },
  };
}

/** 3 s of something moving at 60 frames a second, with the page's thread held from 1200 to 1520 ms */
function filmWithAHold(p, busyFrom, busyTo) {
  p.motion.watch(3000);
  for (let t = 1000 / 60; t <= 3000; t += 1000 / 60) {
    if (t > 1200 && t < 1520) continue;
    if (busyFrom != null) p.startup.busy = t >= busyFrom && t < busyTo;
    p.frame(t);
  }
}

test('a second with the page\'s thread held for 320 ms is under 45 frames: the visit is drawn flat', () => {
  const p = page();
  assert.equal(p.lite(), false, 'a fast phone starts with the full version');
  filmWithAHold(p);
  assert.equal(p.lite(), true);
});

test('the same hold while the site\'s own scripts arrive (gattaStartup.busy) doesn\'t count against the phone', () => {
  const p = page();
  filmWithAHold(p, 1150, 1560); // busy from before the hold until the frame after the one that ends it, as index.html sets it
  assert.equal(p.lite(), false);
});

test('a phone that can\'t keep up is still found, scripts arriving or not', () => {
  const p = page();
  p.motion.watch(3000);
  for (let t = 28; t <= 3000; t += 28) { p.startup.busy = t > 1000 && t < 1300; p.frame(t); } // 36 frames a second
  assert.equal(p.lite(), true);
});

test('index.html marks the scripts for below the first screen as busy, until they have run and been drawn', () => {
  const loader = html.slice(html.indexOf('start.app = function'), html.indexOf('start.sheet = function'));
  assert.match(loader, /start\.busy = true;\s*add\(scripts\.filter\(function \(f\) \{ return below\.test\(f\); \}\)\);/, 'set just before they are added');
  assert.match(loader, /function ready\(\) \{\s*if \(--waiting\) return;\s*requestAnimationFrame\(function \(\) \{ requestAnimationFrame\(function \(\) \{ start\.busy = false; \}\); \}\);/,
    'cleared two frames after the last of them (hub.js) has run, so the frame that draws what they made is left out too');
  assert.match(source, /if \(gap < 1000 && !startup\.busy\) \{/, 'motion.js reads it at every frame, so it is never missed');
});
