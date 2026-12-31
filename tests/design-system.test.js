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
  '--text': ['--bg', '--surface', '--surface-2', '--surface-hover', '--field-bg', '--accent-soft', '--positive-soft', '--warp'], // the soft two: under a poll's vote bars; --warp: a word beside the threads' empty track
  '--text-muted': ['--bg', '--surface', '--surface-2', '--surface-hover', '--accent-soft', '--positive-soft', '--warp'],
  '--text-faint': ['--bg', '--surface', '--surface-2', '--field-bg'],
  '--accent-text': ['--bg', '--surface', '--surface-2', '--accent-soft', '--warp'],
  '--wordmark': ['--surface'],
  '--on-accent': ['--accent-solid'],
  '--positive': ['--bg', '--surface', '--surface-2', '--positive-soft', '--warp'],
  '--owe': ['--bg', '--surface', '--surface-2', '--owe-soft'],
  '--negative': ['--bg', '--surface', '--negative-soft'],
  '--gold-text': ['--bg', '--surface', '--warp'], // the pot: the steps' sums, a group's spending, the expenses' total
};
/* Marks, borders of controls and large lettering (3:1) */
const MARKS = {
  '--accent': ['--bg', '--surface', '--surface-2'],
  '--wordmark': ['--bg'],
  '--field-border': ['--bg', '--surface', '--surface-2', '--field-bg'],
  '--focus': ['--bg', '--surface', '--surface-2'],
  '--gold': ['--bg', '--surface'], // the dallah's one line
  '--positive-solid': ['--surface'], // a balance's thread: money coming back
  '--owe-solid': ['--surface'], // and money owed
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

/* The home page has no stage of its own since round 5.1: the hero, the intro over it and the header wear the page's
   theme, daylight or night, like everything else. No block but the two themes' own gives a colour token a value */
test('the hero, the intro and the header have no colours of their own: they wear the page\'s theme', () => {
  const colours = new Set(Object.keys(light).filter((name) => /^#[0-9a-f]{6}$/i.test(light[name])));
  assert.ok(colours.size >= 20, colours.size + ' colour tokens');
  let blocks = 0;
  for (const [, selector, body] of inline.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = selector.trim();
    if (sel === ':root' || sel === ':root[data-theme="dark"]') continue;
    blocks++;
    for (const [, name] of body.matchAll(/(--[\w-]+)\s*:/g)) assert.ok(!colours.has(name), `${sel} sets ${name}`);
  }
  assert.ok(blocks > 100, blocks + ' blocks');
  assert.doesNotMatch(html + read('app.js'), /home-stage/, 'no night stage on the home page');
});

/* The browser draws its own parts (the scrollbar, a field's insides) in the theme's scheme: light by day, dark by night,
   and nothing paints the page's scrollbar a colour of its own (round 5's was the night's, on the stage) */
test('the browser\'s own parts follow the theme: its colour scheme, and no scrollbar colour of the page\'s', () => {
  assert.match(inline, /\n {2}:root \{[^}]*color-scheme: light;/, 'by day');
  assert.match(inline, /\n {2}:root\[data-theme="dark"\] \{[^}]*color-scheme: dark;/, 'by night');
  for (const [file, text] of [['index.html', inline], ...Object.entries(css)]) assert.doesNotMatch(text, /scrollbar-color/, file);
});

/* The intro is woven on the hero's own ground, so the two are one film: one rule draws both grounds, by day and by
   night, each the first screen under the header, and the intro's paper under it is the page's own */
test('the intro is woven on the hero\'s own ground: one rule draws both, by day and by night', () => {
  assert.match(inline, /\n {2}\.hero::before, \.intro-ground \{/, 'by day');
  assert.match(inline, /\n {2}:root\[data-theme="dark"\] \.hero::before, :root\[data-theme="dark"\] \.intro-ground \{/, 'by night');
  assert.match(inline, /\.hero, \.intro \{ --first: calc\(100svh - var\(--header-h\)\); \}/, 'both sized to the first screen under the header');
  assert.match(inline, /\.intro-ground \{ top: var\(--header-h\); \}/, 'the intro\'s starts under the header, as the hero\'s does');
  assert.match(inline, /\.intro-back \{[^}]*background: var\(--bg\);/, 'and lies on the page\'s own paper');
});

/* The hero's band is 380 and every thread is as long as its share of it, so length is money; the whole band is four
   tiles of the cloth and each piece one. Cut, the pieces part by --gap, and the outer two end on the page's text edges
   (under the title and the buttons), whatever the screen: --m is the text edge and one and a half gaps */
test('the hero\'s band is 380, every thread its share of it, and its four pieces end on the page\'s text edges', () => {
  const { DINNER } = require('../hero.js');
  const pot = DINNER.reduce((a, b) => a + b, 0);
  assert.equal(pot, 380);
  const shares = [...html.matchAll(/<i class="yarn yarn-\d" style="--p:([\d.]+)"><\/i>/g)].map((m) => +m[1]);
  assert.deepEqual(shares, DINNER.filter(Boolean).map((paid) => +(paid / pot).toFixed(5)));
  assert.match(html, /<span class="woven loom-whole"><svg viewBox="0 0 380 24"/, 'the whole band');
  assert.deepEqual([...html.matchAll(/<span class="woven loom-piece" style="--j:(\d)"><svg viewBox="0 0 95 24"/g)].map((m) => m[1]), ['0', '1', '2', '3'], 'four pieces of 95');
  const m = inline.match(/\.loom \{[^}]*--m: ([^;]+);/);
  assert.equal(m && m[1], 'calc(max(var(--pad), (100% - var(--page)) / 2 + var(--pad)) + 1.5 * var(--gap))');
  assert.match(inline, /\.loom-piece \{ inset-inline-start: calc\(var\(--m\) \+ \(100% - 2 \* var\(--m\)\) \* var\(--j\) \/ 4 \+ \(var\(--j\) - 1\.5\) \* var\(--gap\)\); width: calc\(\(100% - 2 \* var\(--m\)\) \/ 4\); \}/);
  assert.match(inline, /\.hero-head, \.hero-side \{[^}]*max-width: var\(--page\); margin: 0 auto; padding-inline: var\(--pad\);/, 'the text edges');
  /* worked through for a phone, a tablet and two desktops: the first piece starts and the last ends on the text edge */
  for (const w of [360, 390, 768, 1280, 1920]) {
    const pad = Math.min(56, Math.max(20, 0.05 * w)), gap = Math.min(22, Math.max(10, 0.016 * w));
    const edge = Math.max(pad, (w - 1200) / 2 + pad), inset = edge + 1.5 * gap, piece = (w - 2 * inset) / 4;
    const start = (j) => inset + (w - 2 * inset) * j / 4 + (j - 1.5) * gap;
    assert.ok(Math.abs(start(0) - edge) < 1e-9 && Math.abs(start(3) + piece - (w - edge)) < 1e-9, w + ' px');
  }
  assert.match(inline, /--page: 1200px;/);
  assert.match(inline, /--pad: clamp\(20px, 5vw, 56px\);/);
  assert.match(inline, /--gap: clamp\(10px, 1\.6vw, 22px\);/);
});

/* Nothing wears the night by day (round 5.1): no class forces the dark theme's colours on a card any more (round 5's
   .on-stage), and the night's own colours (its paper and surfaces, the wall behind the band, the floor, the room in
   shadow) are only ever written in rules for the dark theme */
test('nothing wears the night by day: the night\'s own colours only in the dark theme\'s rules', () => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');
  const night = [dark['--bg'], dark['--surface'], dark['--surface-2'], dark['--text'], dark['--text-muted'], dark['--text-faint'], '#211b17', '#1f1812', 'rgba(10, 8, 6',
    'rgba(' + rgb(dark['--text']), 'rgba(' + rgb(dark['--text-muted'])].map((c) => c.toLowerCase()); // its paper, its inks (as hex or rgba), the wall, the floor, the room in shadow
  let rules = 0;
  for (const [file, text] of [['index.html', inline], ...Object.entries(css)]) {
    for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/data-theme="dark"/.test(selector)) continue;
      rules++;
      for (const colour of night) assert.ok(!body.toLowerCase().includes(colour), `${file}: ${selector.trim()} paints ${colour} by day`);
    }
  }
  assert.ok(rules > 500, rules + ' rules');
  for (const file of ['index.html', 'app.js', '404.html', ...sheets]) assert.doesNotMatch(read(file), /on-stage|home-stage/, file);
});

/* The sign-in card's band is the one app.js weaves for «خالصين» (bandHtml()): the hero's cloth, in four strips */
test('the sign-in card\'s band is the hero\'s cloth, as app.js weaves it', () => {
  const app = read('app.js');
  const code = app.slice(app.indexOf('const BAND_ROWS'), app.indexOf('\n}\n', app.indexOf('function bandHtml()')) + 3);
  const bandHtml = new Function(code + '\nreturn bandHtml;')();
  const band = html.match(/<span class="auth-band">([^]*?)<\/span>\n/);
  assert.ok(band, 'the sign-in card\'s band');
  assert.equal(band[1], bandHtml());
  assert.equal((band[1].match(/fill="url\(#g-band\)"/g) || []).length, 4, 'four strips of the hero\'s cloth');
  assert.doesNotMatch(html + app, /#g-weave|#g-ribs|#g-drape/, 'round 5\'s band is gone');
});

/* The warp, the empty track a thread is spun along: seen on an ordinary screen, still faint (DESIGN_SYSTEM.md, Colour) */
for (const [name, theme] of [['light', light], ['dark', dark]]) {
  test(`${name}: the warp is a step off the ground, 1.3 to 1.5:1`, () => {
    const ratio = contrast(theme, '--warp', '--bg');
    assert.ok(ratio >= 1.3 && ratio <= 1.5, `--warp on --bg is ${ratio.toFixed(2)}:1`);
  });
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

test('scripts move things with transform, never with the translate, rotate or scale properties', () => {
  // Chrome can't hand those properties of an SVG to the compositor: the intro's letters stalled while the page loaded
  const scripts = [...[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => ['index.html', m[1]]),
    ...fs.readdirSync(root).filter((f) => f.endsWith('.js')).map((f) => [f, read(f)])];
  for (const [file, source] of scripts) assert.doesNotMatch(source, /[{,]\s*['"]?(?:translate|rotate|scale)['"]?\s*:/, file);
});

test('nothing blurs what scrolls beneath it', () => { // worked out again for every frame: see Motion in DESIGN_SYSTEM.md
  for (const [file, source] of [...Object.entries(css), ['index.html', inline]]) assert.doesNotMatch(source, /backdrop-filter\s*:/, file);
});

test('every shared drawing that is used exists', () => {
  const ids = new Set([...html.matchAll(/\sid="([\w-]+)"/g)].map((m) => m[1]));
  const sources = [html, ...fs.readdirSync(root).filter((f) => /\.(js|css)$/.test(f)).map(read)].join('\n');
  for (const [, id] of sources.matchAll(/(?:href="#|url\(#)(g-[\w-]+)/g)) assert.ok(ids.has(id), '#' + id);
});
