'use strict';
/*
 * Design-system checks: the tokens in index.html and how the stylesheets use them.
 * Run with:  node --test tests/*.test.js
 * No dependencies: node:test + node:assert only. The rules are explained in DESIGN_SYSTEM.md.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const html = read('index.html');
const inline = noComments(html.match(/<style>([\s\S]*?)<\/style>/)[1]);
const sheets = fs.readdirSync(root).filter((f) => f.endsWith('.css'));
const css = Object.fromEntries(sheets.map((f) => [f, noComments(read(f))]));

/** Custom properties of the first block whose selector is exactly `selector`. */
function tokensOf(selector) {
  const start = inline.indexOf(selector + ' {');
  assert.notEqual(start, -1, 'no token block for ' + selector);
  const block = inline.slice(inline.indexOf('{', start) + 1, inline.indexOf('}', start));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
const light = tokensOf(':root');
const dark = { ...light, ...tokensOf(':root[data-theme="dark"]') };

function colour(theme, name) {
  let value = theme[name];
  for (let i = 0; i < 5 && /^var\(/.test(value || ''); i++) value = theme[value.slice(4, -1).trim()];
  assert.match(value || '', /^#[0-9a-f]{6}$/i, name + ' should be a six-digit hex colour, got ' + value);
  return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
}
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (theme, a, b) => {
  const [x, y] = [luminance(colour(theme, a)), luminance(colour(theme, b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/* Every colour that carries words, with every ground it is used on (WCAG AA: 4.5:1) */
const TEXT = {
  '--text': ['--bg', '--glow', '--surface', '--surface-2', '--surface-hover', '--paper', '--paper-2', '--field-bg', '--table', '--accent-soft', '--positive-soft'], // the soft two: under a poll's vote bars
  '--text-muted': ['--bg', '--glow', '--surface', '--surface-2', '--surface-hover', '--paper', '--paper-2', '--table', '--accent-soft', '--positive-soft'],
  '--text-faint': ['--bg', '--surface', '--surface-2', '--field-bg', '--paper-2'],
  '--accent-text': ['--bg', '--glow', '--surface', '--surface-2', '--accent-soft', '--table', '--paper'],
  '--wordmark': ['--surface'],
  '--on-accent': ['--accent-solid'],
  '--positive': ['--bg', '--surface', '--positive-soft', '--stub-pos', '--paper', '--table'],
  '--owe': ['--bg', '--glow', '--surface', '--owe-soft', '--stub-owe', '--paper', '--table'],
  '--negative': ['--bg', '--surface', '--negative-soft'],
  '--gold-text': ['--bg', '--glow', '--surface', '--table'],
  '--ink-text': ['--ink', '--ink-2'],
  '--ink-muted': ['--ink', '--ink-2'],
  '--ink-accent': ['--ink'],
  '--ink-pos': ['--ink'],
  '--ink-owe': ['--ink'],
};
/* Marks, borders of controls and large lettering (3:1) */
const MARKS = {
  '--accent': ['--bg', '--glow', '--surface', '--surface-2'],
  '--wordmark': ['--bg', '--glow'],
  '--viz-pos': ['--bg', '--surface', '--surface-2'],
  '--viz-owe': ['--bg', '--surface', '--surface-2'],
  '--ink-viz-pos': ['--ink'],
  '--ink-viz-owe': ['--ink'],
  '--field-border': ['--bg', '--surface', '--surface-2', '--field-bg'],
};

for (const [name, theme] of [['light', light], ['dark', dark]]) {
  for (const [kind, pairs, least] of [['text', TEXT, 4.5], ['marks', MARKS, 3]]) {
    test(`${name}: ${kind} keep at least ${least}:1 on every ground they are used on`, () => {
      for (const [fg, grounds] of Object.entries(pairs)) {
        for (const bg of grounds) {
          const ratio = contrast(theme, fg, bg);
          assert.ok(ratio >= least, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
        }
      }
    });
  }
}

test('tokens are defined in one place: no stylesheet redefines one', () => {
  const allowed = ['--control-h', '--control-h-sm']; // bigger touch targets on coarse pointers
  for (const [file, source] of Object.entries(css)) {
    for (const [, name] of source.matchAll(/(--[\w-]+)\s*:/g)) {
      assert.ok(!(name in light) || allowed.includes(name), `${file} redefines ${name}`);
    }
  }
});

test('every custom property that is used is defined somewhere', () => {
  const scripts = fs.readdirSync(root).filter((f) => f.endsWith('.js')).map(read).join('\n');
  const everything = Object.values(css).join('\n') + inline + html + scripts;
  const defined = new Set([...everything.matchAll(/(--[\w-]+)['"]?\s*[:,]/g)].map((m) => m[1]));
  for (const [file, source] of [...Object.entries(css), ['index.html', inline]]) {
    for (const [, name, fallback] of source.matchAll(/var\((--[\w-]+)\s*(,)?/g)) {
      assert.ok(fallback || defined.has(name), `${file} uses ${name}, which is not defined`);
    }
  }
});

test('RTL first: no physical left/right where a logical property exists', () => {
  const physical = /(?:^|[\s;{])(?:margin|padding|border)-(?:left|right)\s*:|text-align:\s*(?:left|right)|float:\s*(?:left|right)/;
  const exceptions = {
    'forgot-password.css': /\.fp-password input/, // an always-LTR field, see the comment there
    'hub.css': /\.wheel-label/, // the raffle wheel's labels lie in a turned slice: there right is the rim, not a reading direction
    // a notch's safe area is on a physical side; only this exact rule is let through
    'index.html': /^\s*body\s*\{\s*padding-left:\s*env\(safe-area-inset-left, 0px\);\s*padding-right:\s*env\(safe-area-inset-right, 0px\);\s*$/,
  };
  for (const [file, source] of [...Object.entries(css), ['index.html', inline]]) {
    for (const rule of source.split('}')) {
      if (exceptions[file] && exceptions[file].test(rule)) continue;
      assert.doesNotMatch(rule, physical, `${file}: ${rule.trim().slice(0, 120)}`);
    }
  }
});

test('the browser bar colours match the page background', () => {
  const metas = [...html.matchAll(/<meta name="theme-color"[^>]*>/g)].map((m) => m[0]);
  assert.equal(metas.length, 2);
  assert.ok(metas.some((m) => m.includes(light['--bg'])) && metas.some((m) => m.includes(dark['--bg'])));
  assert.ok(read('app.js').includes(`'${dark['--bg']}' : '${light['--bg']}'`), 'syncThemeColor in app.js');
});

test('motion.js uses the same times and curves as the tokens', () => {
  const source = read('motion.js');
  for (const name of ['micro', 'ui', 'scene', 'arc']) {
    assert.match(source, new RegExp(name + ': ' + light['--t-' + name].replace('ms', '') + '\\b'), name);
  }
  for (const name of ['--ease-out', '--ease-in-out', '--ease-fall']) assert.ok(source.includes(light[name]), name);
});

test('only transform and opacity are animated', () => {
  const allowed = /^(?:transform|translate|rotate|scale|opacity|visibility|animation-timing-function|offset-distance|--[\w-]+)$/;
  for (const [file, source] of [...Object.entries(css), ['index.html', inline]]) {
    for (const m of source.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
      for (const [, prop] of m[2].matchAll(/([\w-]+)\s*:/g)) assert.match(prop, allowed, `${file}: @keyframes ${m[1]} animates ${prop}`);
    }
    for (const m of source.matchAll(/transition:\s*([^;}]+)/g)) {
      for (const part of m[1].replace(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g, '').split(',')) {
        const prop = part.trim().split(/\s+/)[0];
        if (prop !== 'none') assert.match(prop, allowed, `${file}: a transition on ${prop}`);
      }
    }
  }
});

test('nothing blurs what scrolls beneath it', () => { // worked out again for every frame: see Motion in DESIGN_SYSTEM.md
  for (const [file, source] of [...Object.entries(css), ['index.html', inline]]) assert.doesNotMatch(source, /backdrop-filter\s*:/, file);
});

test('the money in the box is a whole picture: well formed, and it needs nothing from the page', () => {
  const uri = html.match(/<image [^>]*href="(data:image\/svg\+xml,[^"]+)"/)[1];
  const svg = decodeURIComponent(uri.slice(uri.indexOf(',') + 1));
  const open = [];
  for (const [, end, name, self] of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    if (end) assert.equal(open.pop(), name, 'closed in the wrong order'); else if (!self) open.push(name);
  }
  assert.deepEqual(open, [], 'left open');
  const ids = new Set([...svg.matchAll(/ id='([\w-]+)'/g)].map((m) => m[1]));
  for (const [, id] of svg.matchAll(/(?:href='|url\()#([\w-]+)/g)) assert.ok(ids.has(id), `#${id} isn't in the picture`);
  assert.doesNotMatch(svg, /var\(|https?:(?!\/\/www\.w3\.org\/2000\/svg')/); // the page's colours and files don't reach in there
});

test('every shared drawing that is used exists', () => {
  const ids = new Set([...html.matchAll(/\sid="([\w-]+)"/g)].map((m) => m[1]));
  const sources = [html, ...fs.readdirSync(root).filter((f) => /\.(js|css)$/.test(f)).map(read)].join('\n');
  for (const [, id] of sources.matchAll(/(?:href="#|url\(#)(g-[\w-]+)/g)) assert.ok(ids.has(id), '#' + id);
});
