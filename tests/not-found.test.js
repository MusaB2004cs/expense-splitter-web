'use strict';
/*
 * 404.html has to stand on its own: the server shows it for any wrong address, at any depth, and it must not wait
 * for a stylesheet or a script. So it holds copies of words, colours, rules and drawings that live elsewhere.
 * These checks keep the copies the same as the originals.
 * Run with:  node --test tests/*.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replace(/\r\n/g, '\n');
const page = read('404.html'), index = read('index.html'), css = read('styles.css'), app = read('app.js');

/** Rules compare without their comments and spacing: the two files indent them differently. */
const bare = (s) => s.replace(/\/\*[^]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};]) ?/g, '$1');
const constant = (name) => { // the value of a plain constant in app.js
  const from = app.indexOf(`const ${name} = `) + `const ${name} = `.length;
  return new Function('return ' + app.slice(from, app.indexOf(';\n', from)))();
};

test('the server shows it for a wrong address, and for a folder nobody may list', () => {
  const rules = read('.htaccess');
  assert.match(rules, /^ErrorDocument 404 \/404\.html$/m);
  assert.match(rules, /^ErrorDocument 403 \/404\.html$/m);
});

test('it works at any depth: every address starts at the site\'s root', () => {
  const addresses = [...page.matchAll(/(?:href|src)="([^"]*)"|url\(([^)]*)\)/g)].map((m) => m[1] ?? m[2]);
  assert.ok(addresses.length > 5, addresses.length + ' found');
  for (const address of addresses) assert.match(address, /^(?:\/(?!\/)|#|data:)/, address);
  assert.doesNotMatch(page, /<link rel="stylesheet"|<script[^>]+src=/);
});

test('its words are the site\'s, in both languages', () => {
  const words = constant('translations');
  const spoken = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
  for (const key of ['lostTitle', 'lostDesc', 'backToHome']) {
    for (const lang of ['ar', 'en']) assert.ok(spoken.includes(`<span lang="${lang}">${words[lang][key]}</span>`), `${lang} ${key}`);
  }
  for (const lang of ['ar', 'en']) assert.ok(page.includes(`data-${lang}="${words[lang].switchLangShort}"`), lang);
  assert.ok(page.includes(`<title>${words.ar.lostTitle} | `));
  assert.ok(page.includes(`aria-label="${words.ar.switchLangShort}" data-ar`));
});

test('its colours, sizes and curves are the site\'s', () => {
  for (const start of [':root {', ':root[lang="en"] {', ':root[data-theme="dark"] {']) {
    const tokens = (text) => new Map([...text.slice(text.indexOf(start), text.indexOf('\n  }', text.indexOf(start))).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, n, v]) => [n, v]));
    const theirs = tokens(index), ours = tokens(page);
    assert.ok(ours.size >= 1, start); // English only changes the order of the fonts
    for (const [name, value] of ours) assert.equal(value, theirs.get(name), start + ' ' + name);
  }
  const defined = new Set([...page.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
  for (const [, name] of page.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(defined.has(name), name + ' is used but not defined');
});

test('its fonts are the site\'s', () => {
  const faces = page.match(/@font-face \{[^\n]*\}/g);
  assert.ok(faces.length >= 2); // Zain and Kufam: an Arabic file and a Latin one each
  for (const face of faces) assert.ok(index.includes(face.replace('url(/fonts/', 'url(fonts/')), face.slice(0, 80));
});

test('the rules it shares with the site are the same there', () => {
  const shared = page.slice(page.indexOf('/* ---- Buttons, header and brand'), page.indexOf('@media (pointer: coarse)'));
  const originals = bare(index.slice(index.indexOf('<style>'), index.indexOf('</style>'))) + bare(css);
  const rules = [];
  for (let text = bare(shared), from = 0, depth = 0, i = 0; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}' && !--depth) { rules.push(text.slice(from, i + 1).trim()); from = i + 1; }
  }
  assert.ok(rules.length > 20, rules.length + ' found');
  const own = ['.lang-toggle:active{transform: scale(0.94);}']; // written together with .icon-toggle there
  for (const rule of rules) if (!own.includes(rule)) assert.ok(originals.includes(rule), rule);
});

test('the empty figure is the one the site shows, and its drawings are the site\'s', () => {
  const figure = page.slice(page.indexOf('<p class="empty-figure"'), page.indexOf('<h1')).trim();
  assert.equal(figure, constant('emptyFigure')('404'));
  assert.ok(page.includes(constant('LOST_ART')), 'the empty pot is drawn as the site draws it'); // an empty loom: one row begun, its thread let go
  assert.doesNotMatch(page, /g-dallah|g-finjan/, 'the coffee is the calculator\'s alone (round 5.1)');

  // Its drawings, and the gradients they are painted with, are the site's own, and every one it points to is there
  const drawings = [...page.matchAll(/<(symbol|linearGradient|radialGradient|pattern) id="([\w-]+)"[^]*?<\/\1>/g)];
  const ids = new Set(drawings.map((d) => d[2]));
  assert.ok(ids.has('g-word'), [...ids].join()); // the wordmark; the empty loom is drawn in place
  for (const [drawing, , id] of drawings) assert.ok(index.includes(drawing), id + ' is drawn differently');
  for (const [, a, b] of page.matchAll(/href="#([\w-]+)"|url\(#([\w-]+)\)/g)) assert.ok(ids.has(a || b), (a || b) + ' is missing');
});
