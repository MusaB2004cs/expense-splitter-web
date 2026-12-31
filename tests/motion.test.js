'use strict';
/*
 * The flat version (motion.js): while something moves, frames are counted, and a visit that drops under 45 a second
 * for a second is drawn flat (html.is-lite) from then on. The site's own scripts arriving don't count against the
 * phone: while index.html's loader brings those for below the first screen (gattaStartup.busy), frames aren't counted.
 * And the film's moving parts stay on the compositor, where a busy page thread costs them nothing; the calculator's first
 * pour starts on a picture on the screen, what it will move drawn once first, out of sight.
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

/* The film's frames are drawn by the compositor, so a busy page (the scripts for below the first screen arrive while the
   threads move) costs it nothing. Chrome puts only one running animation of a property per element there: a second one
   sends both to the page's thread. Round 5.1 measured it: two moves per thread dropped a 4x visit to 34 fps */
test('the film\'s moving parts stay on the compositor: one animation each, and the rises made as the failsafe ends', () => {
  const film = html.slice(html.indexOf('function weaveHero() {'), html.indexOf('/* ---- The first moment of motion ---- */'));
  const code = film.slice(film.indexOf('var chain = function'), film.indexOf('var lanes = '));
  const made = [];
  const chain = vm.runInNewContext(`(function () { var A = function (el, frames, opts) { made.push({ el: el, frames: frames, opts: opts }); }; ${code} return chain; })()`, { made });
  chain('lane', [
    { at: 60, duration: 940, frames: [{ transform: 'a', offset: 0 }, { transform: 'b', offset: 0.5, easing: 'ease' }, { transform: 'c', offset: 1 }] },
    { at: 1700, duration: 780, frames: [{ transform: 'c' }, { transform: 'd' }] }
  ], { fill: 'both' });
  const [{ frames, opts }] = made;
  assert.equal(opts.delay, 60); assert.equal(opts.duration, 2420); assert.equal(opts.fill, 'both');
  assert.deepEqual(Array.from(frames, (k) => +k.offset.toFixed(4)), [0, +(470 / 2420).toFixed(4), +(940 / 2420).toFixed(4), +(1640 / 2420).toFixed(4), 1], 'each move keeps its own time, held still between');
  assert.equal(frames[1].easing, 'ease', 'and its own easing, keyframe by keyframe');
  assert.doesNotMatch(film, /\bA\(l,/, 'a thread moves only through chain');
  assert.equal(film.match(/chain\(l, \[/g).length, 1, 'both its moves in one');
  assert.equal(film.match(/chain\(tag\.firstChild, /g).length, 2, 'the names: the fourth one\'s roll in and out in one');
  assert.match(html, /root\.classList\.add\('intro-landing'\);\s*rise\(\);/, 'the rises are made with the class that ends the CSS failsafe\'s opacity animation on the same words');
  assert.doesNotMatch(html, /id: 'gatta-rise', duration: 600, delay: FLY/, 'not at the start, while that one still runs');
});

test('the first pour of a page starts on a picture on the screen: what it will move is drawn once first, out of sight', () => {
  const pour = fs.readFileSync(path.join(root, 'pour.js'), 'utf8');
  const scenes = fs.readFileSync(path.join(root, 'scenes.css'), 'utf8');
  const run = pour.slice(pour.indexOf('function run() {'), pour.indexOf("state = 'pouring';"));
  assert.match(run, /if \(!warmed\) \{ warm\(\); return; \}/, 'the first pour warms up first');
  assert.ok(run.indexOf('motion.reduced()') < run.indexOf('warm()'), 'with reduced motion there is no pour, so nothing to warm');
  const warm = pour.slice(pour.indexOf('function warm() {'), pour.indexOf('function run() {'));
  assert.match(warm, /\[el\.stream, el\.drip, \.\.\.el\.coffees, \.\.\.el\.ripples, \.\.\.el\.steams\]/, 'every part that is clear at rest');
  assert.match(warm, /p\.style\.opacity = '0\.001'/, 'drawn, but a thousandth of its colour: nothing changes on the screen');
  assert.match(warm, /if \(p\.style\.opacity === '0\.001'\) p\.style\.opacity = was\[i\]/, 'and given back as it was');
  assert.match(warm, /n\+\+ > 1 && now - last < 25/, 'it pours once the frames come steadily, as the intro starts');
  assert.match(warm, /setTimeout\(go, 300\)/, '300 ms at most');
  assert.match(warm, /if \(state === from && model === of\) run\(\);/, 'a new answer or a redraw meanwhile has the last word');
  assert.match(scenes, /\.pour\.is-warming :is\(\.pour-stream, \.pour-drip, \.finjan-coffee, \.finjan-ripple, \.finjan-steam\) \{ transition: none; will-change: transform, opacity; \}/, 'each on its own layer, as it will be while it pours, and no transition to and from the thousandth');
});
