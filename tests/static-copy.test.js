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
      if (name) assert.equal(value, translations.ar[name], name);
    }
  }
});

test('every English copy on the first screen is the English translation', () => {
  const early = tags.filter((t) => t.attribute('data-en') !== null);
  assert.ok(early.length > 15, early.length + ' found');
  for (const t of early) assert.equal(t.attribute('data-en'), translations.en[t.label || t.key], t.label || t.key);
});

/* Each language has its own font files, with the space and punctuation in both. One character outside its own files
   would make every visitor download the other language's as well. */
const faces = [...html.matchAll(/@font-face \{ font-family: '([^']+)';[^}]*?unicode-range: ([^;]+);/g)].map(([, family, ranges]) => ({
  family,
  has: (code) => ranges.split(',').some((range) => {
    const [from, to = from] = range.trim().slice(2).split('-').map((hex) => parseInt(hex, 16));
    return code >= from && code <= to;
  }),
}));
for (const [lang, own, otherScript] of [['ar', 'Arabic', /[A-Za-z]/], ['en', 'Latin', /[\u0600-\u06FF]/]]) {
  test(`every character of the ${lang} text is in its own font files`, () => {
    const files = faces.filter((f) => f.family === 'IBM Plex Sans Arabic' || f.family === 'Tajawal ' + own);
    assert.ok(files.length >= 5, files.length + ' files');
    for (const [key, text] of Object.entries(translations[lang])) {
      if (/^pageTitle/.test(key)) continue; // the tab's title: the browser draws it, in its own font
      for (const char of String(text).replace(/\{\w+\}/g, '')) {
        if (!otherScript.test(char)) assert.ok(files.some((f) => f.has(char.codePointAt(0))), `${key}: ${JSON.stringify(char)}`);
      }
    }
  });
}

/* The heading has a small font of its own, so it is right from the first paint. A letter that isn't in it would be
   drawn from another file, and Arabic letters from two files don't join. */
test('every letter of the hero heading is in its own small font', () => {
  for (const [lang, family] of [['ar', 'Gatta Hero Arabic'], ['en', 'Gatta Hero Latin']]) {
    const own = faces.find((f) => f.family === family);
    const heading = ['heroAct1', 'heroAct2', 'heroAct3'].map((key) => translations[lang][key]).join(' ');
    assert.ok(heading.length > 15, heading);
    for (const char of heading) assert.ok(own.has(char.codePointAt(0)), family + ': ' + JSON.stringify(char));
  }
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
