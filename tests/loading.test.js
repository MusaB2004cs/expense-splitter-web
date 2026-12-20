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

test('nothing else on the page loads a script or a stylesheet', () => {
  const page = html.replace(/<script>[^]*?<\/script>|<noscript>[^]*?<\/noscript>|<!--[^]*?-->/g, '');
  assert.doesNotMatch(page, /<script|rel="stylesheet"|@import/);
});
