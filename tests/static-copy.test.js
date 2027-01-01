'use strict';
/*
 * The page is served in Arabic with its text already in the HTML, and the first screen also carries its English
 * (data-en), so nothing has to wait for app.js. These checks keep those copies the same as the translations, and
 * the text within the font files its own language downloads.
 * Run with:  node --test tests/*.test.js
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const source = app.slice(app.indexOf('const translations = {') + 'const translations = '.length, app.indexOf('\n};', app.indexOf('const translations = {')) + 2);
const translations = new Function('return ' + source)();
/* The example's people ({nameA}, {nameB}, {nameC}) and the names in fields ({hintA}, {hintB}, {hintC}): the page is
   written with the default ones, before «شباب | بنات» picks any */
const list = (name) => { const at = app.indexOf(`const ${name} = {`); return new Function('return ' + app.slice(at + `const ${name} = `.length, app.indexOf('\n};', at) + 2))(); };
const names = list('EXAMPLE_NAMES'), hints = list('HINT_NAMES'), cups = list('CUP_NAMES');
const withNames = (text, lang) => (typeof text === 'string' ? text.replace(/\{(name|hint)([ABC])\}/g, (_, kind, x) => (kind === 'name' ? names : hints)[lang].mixed['ABC'.indexOf(x)]) : text);

const plain = (s) => s.replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
const tags = [...html.matchAll(/<[a-z][^<>]*\sdata-(?:i18n|en)[^<>]*>([^<]*)/g)].map(([whole, text]) => {
  const attribute = (name) => { const m = whole.match(new RegExp('\\s' + name + '="([^"]*)"')); return m && plain(m[1]); };
  return { text: plain(text), key: attribute('data-i18n'), label: attribute('data-i18n-aria-label'), hint: attribute('data-i18n-placeholder'), attribute };
});

test('the page has static copies to check', () => assert.ok(tags.length > 100, tags.length + ' found'));

test('both languages have the same keys', () => {
  // Arabic has more plural forms (_two, _few, _many), so those count as one key
  const keys = (t) => [...new Set(Object.keys(t).map((k) => k.replace(/_(?:zero|one|two|few|many|other)$/, '_n')))].sort();
  assert.deepEqual(keys(translations.ar), keys(translations.en));
});

test('sentences end with a full stop: every error, and every page subtitle (BRAND_GUIDELINES.md, Punctuation)', () => {
  const sentence = /^(?:err|qcErr|fpErr)|Subtitle$/;
  for (const lang of ['ar', 'en']) {
    for (const [key, value] of Object.entries(translations[lang])) {
      if (sentence.test(key) && typeof value === 'string') assert.match(value.trim(), /[.!?؟…]$/, `${lang}.${key}: ${value}`);
    }
  }
});

test('every static Arabic copy is the Arabic translation', () => {
  for (const { text, key, label, hint, attribute } of tags) {
    for (const [name, value] of [[key, text], [label, attribute('aria-label')], [hint, attribute('placeholder')]]) {
      if (name) assert.equal(value, withNames(translations.ar[name], 'ar'), name);
    }
  }
});

test('every English copy on the first screen is the English translation', () => {
  const early = tags.filter((t) => t.attribute('data-en') !== null);
  assert.ok(early.length > 15, early.length + ' found');
  for (const t of early) assert.equal(t.attribute('data-en'), withNames(translations.en[t.label || t.key], 'en'), t.label || t.key);
});

test('«شباب | بنات»: the names index.html puts on the hero before the first paint are the ones app.js uses', () => {
  const inline = html.match(/\}\)\(\{ ar: \{ boys: (\[[^\]]*\]), girls: (\[[^\]]*\]) \}, en: \{ boys: (\[[^\]]*\]), girls: (\[[^\]]*\]) \} \}\);/);
  assert.ok(inline, 'the lists in the hero\'s script');
  const [arBoys, arGirls, enBoys, enGirls] = inline.slice(1).map((list) => JSON.parse(list.replace(/'/g, '"')));
  assert.deepEqual({ arBoys, arGirls, enBoys, enGirls }, { arBoys: names.ar.boys, arGirls: names.ar.girls, enBoys: names.en.boys, enGirls: names.en.girls });
  for (const lang of ['ar', 'en']) for (const set of ['mixed', 'boys', 'girls']) assert.equal(names[lang][set].length, 3, lang + ' ' + set);
});

/* Each language has its own font files, with the space and punctuation in both. One character outside its own files
   would make every visitor download the other language's as well. Checked against the text face, Zain, which sets
   every word; the display face, Kufam, sets only big headings and falls back to Zain for anything it lacks. */
const faces = [...html.matchAll(/@font-face \{ font-family: '([^']+)';[^}]*?unicode-range: ([^;]+);/g)].map(([, family, ranges]) => ({
  family,
  has: (code) => ranges.split(',').some((range) => {
    const [from, to = from] = range.trim().slice(2).split('-').map((hex) => parseInt(hex, 16));
    return code >= from && code <= to;
  }),
}));
for (const [lang, own, otherScript] of [['ar', 'Arabic', /[A-Za-z]/], ['en', 'Latin', /[\u0600-\u06FF]/]]) {
  test(`every character of the ${lang} text is in its own font files`, () => {
    const files = faces.filter((f) => f.family === 'Zain ' + own);
    assert.ok(files.length >= 1, files.length + ' files');
    const examples = Object.fromEntries([...Object.entries(names[lang]).map(([set, people]) => ['names.' + set, people.join(' ')]), ...Object.entries(hints[lang]).map(([set, people]) => ['hints.' + set, people.join(' ')]), ...Object.entries(cups[lang]).map(([set, people]) => ['cups.' + set, [].concat(people).join(' ')])]);
    for (const [key, text] of Object.entries({ ...translations[lang], ...examples })) {
      if (/^pageTitle/.test(key)) continue; // the tab's title: the browser draws it, in its own font
      for (const char of String(text).replace(/\{\w+\}/g, '')) {
        if (!otherScript.test(char)) assert.ok(files.some((f) => f.has(char.codePointAt(0))), `${key}: ${JSON.stringify(char)}`);
      }
    }
  });
}

/* The calculator's cups, when no name was typed (app.js: CUP_NAMES): «أنت» first, then seven more, the first three the
   example's own in each set («شباب | بنات», or neither), and no name twice */
test('the cups\' own names go on from the example\'s: «أنت», then seven more in each set', () => {
  assert.equal(cups.ar.you, translations.ar.heroName1);
  assert.equal(cups.en.you, translations.en.heroName1);
  for (const lang of ['ar', 'en']) {
    for (const set of ['mixed', 'boys', 'girls']) {
      const people = cups[lang][set];
      assert.equal(people.length, 7, `${lang} ${set}: eight cups, «أنت» and seven`);
      assert.deepEqual(people.slice(0, 3), names[lang][set], `${lang} ${set}: the example's three first`);
      assert.equal(new Set(people).size, 7, `${lang} ${set}: no name twice`);
    }
  }
});

/* Two typefaces (Zain for text, Kufam for big headings), self-hosted: nothing is loaded from another host, not even a font. */
test('two typefaces, from this site only: every font file is Zain or Kufam, under fonts/', () => {
  const sources = [...html.matchAll(/@font-face \{ font-family: '([^']+)';[^}]*?src: ([^;]+);/g)];
  assert.ok(sources.length >= 2, sources.length + ' faces');
  for (const [, family, src] of sources) {
    assert.match(family, /^(?:Zain|Kufam) (?:Arabic|Latin)$/);
    assert.match(src, /^url\(fonts\/[\w.-]+\.woff2\?v=[0-9a-f]+\) format\('woff2'\)$/, family);
  }
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic|rel="preconnect"/);
});

test('the page\'s own title is the Arabic home title, so the tab reads the same before and after app.js', () => {
  assert.equal(plain(html.match(/<title>([^<]*)<\/title>/)[1]), translations.ar.pageTitleHome);
  assert.equal(plain(html.match(/<meta property="og:title" content="([^"]*)">/)[1]), translations.ar.pageTitleHome);
});

test('the share tags and the page describe it the same way', () => {
  const meta = (attr, name) => plain(html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`))[1]);
  assert.equal(meta('property', 'og:description'), meta('name', 'description'));
  assert.match(meta('property', 'og:image'), /(?:^|\/)og-image\.jpg$/);
  assert.ok(fs.existsSync(path.join(root, 'og-image.jpg')), 'og-image.jpg is in the site');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, icon.src)), icon.src);
  assert.equal(manifest.description, meta('name', 'description'));
  assert.equal(manifest.theme_color, html.match(/<meta name="theme-color" content="(#[0-9a-f]{6})" media="\(prefers-color-scheme: light\)">/)[1]);
});
