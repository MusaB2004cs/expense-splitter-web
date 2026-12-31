'use strict';
/*
 * The home page's first screen is finished by index.html alone. Every stylesheet and script of the site comes after
 * it, from two lists at the end of <head>. A file missing from them would never load, and one written into the page
 * any other way could hold back the first paint.
 * Run with:  node --test tests/*.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = (type) => fs.readdirSync(root).filter((f) => f.endsWith(type)).sort();
const between = (from, to) => {
  const start = html.indexOf(from);
  assert.ok(start >= 0, from);
  return html.slice(start, html.indexOf(to, start));
};
const names = (text, type) => [...text.matchAll(new RegExp(`["']([\\w-]+\\${type})\\?v=[0-9a-f]{10}["']`, 'g'))].map((m) => m[1]);

const scripts = names(between('var scripts = [', '];'), '.js');
const styles = names(between("[['styles.css", ']].forEach'), '.css');

test('every script of the site is on the list, once', () => assert.deepEqual([...scripts].sort(), files('.js')));

test('every stylesheet is on the list, once, and in the same order without JavaScript', () => {
  assert.deepEqual([...styles].sort(), files('.css'));
  assert.deepEqual(names(between('<noscript><link rel="stylesheet"', '</noscript>'), '.css'), styles);
});

/* On the home page the scripts for what is below the first screen wait until it is complete, so that a first visit's
   network and processor go to the first screen alone (DECISIONS.md, round 5: Lighthouse's model counts everything that
   arrives before the title is up). The first screen's own are the hero's film and app.js, which runs the header. */
test('on the home page, the scripts for below the first screen come once it is complete', () => {
  const below = new RegExp(between('var below = /', '/;').slice('var below = /'.length));
  const later = scripts.filter((f) => below.test(f));
  assert.deepEqual(later, ['pour-core.js', 'pour.js', 'quick-calc-core.js', 'quick-calc.js', 'forgot-password.js', 'wheel.js', 'group-tools.js', 'hub.js']); // the coffee is the calculator's (below the first screen) since round 5.1
  assert.deepEqual(scripts.slice(0, scripts.length - later.length), ['motion.js', 'app.js', 'hero.js'], 'the first screen\'s come first');
  const loader = between('start.app = function', 'start.sheet = function');
  assert.match(loader, /if \(!start\.home\) \{ document\.write\(scripts\.map/, 'signed-in pages and tools: every script at once');
  assert.match(loader, /a\.id === 'gatta-rise'/, 'after the intro, once its words have risen');
  assert.match(loader, /addEventListener\('gatta:intro-settled', risen/);
  assert.match(loader, /if \(asked \|\| !root\.classList\.contains\('intro-on'\)\) rest\(\);/, 'without the intro, at once');
  assert.match(loader, /reach = \['pointerdown', 'keydown', 'wheel', 'touchstart'\]/, 'sooner if the visitor reaches for the page');
  assert.match(html, /\.hero-title'\), RISE, \{ id: 'gatta-rise'/, 'the words that rise as the word lands are the ones it waits for: the title');
  assert.match(html, /each\('\.hero-side > \*', function \(el\) \{ play\(landing, el, RISE, \{ id: 'gatta-rise'/, 'and the words under the scene');
});

test('nothing else on the page loads a script or a stylesheet', () => {
  const page = html.replace(/<script>[^]*?<\/script>|<noscript>[^]*?<\/noscript>|<!--[^]*?-->/g, '');
  assert.doesNotMatch(page, /<script|rel="stylesheet"|@import/);
});

/* A fresh browser ticks animation frames for a few hundred ms before its first picture is on the screen (it is compiling
   the graphics card's programs). A film started on those frames is already moving when it is first seen: the jump of round
   5.1's brief. So the still frame starts counting at the browser's own report of that picture (paint timing). */
test('the intro\'s still frame waits for the first picture on the screen, then for steady frames, 300 ms at most', () => {
  const still = between('var last = 0, n = 0, shown = false;', '} else go();');
  const steady = still.slice(0, still.indexOf('var types'));
  assert.match(steady, /requestAnimationFrame\(tick\);\s*setTimeout\(go, 300\);/, 'the frames are counted, and the 300 ms run, from that picture');
  assert.match(still, /PerformanceObserver\.supportedEntryTypes/);
  assert.match(still, /new PerformanceObserver\(function \(list, watch\) \{ watch\.disconnect\(\); steady\(\); \}\)\.observe\(\{ type: 'paint', buffered: true \}\)/, 'the first paint, even one already reported');
  assert.match(still, /setTimeout\(steady, 3000\)/, 'and never stuck: the layer settles by 5.4 s in any case');
  assert.match(still, /\} else steady\(\);\s*$/, 'a browser without paint timing counts at once, as before');
  assert.equal(html.match(/setTimeout\(go, 300\)/g).length, 1, 'nothing starts the film on the old count');
});
