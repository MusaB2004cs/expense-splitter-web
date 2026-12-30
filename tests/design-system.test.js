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

/* The home page's stage (the hero, and the header and the intro over it) and «خالصين» in the app (.on-stage) are dark
   in both themes: the night theme's colours, so everything checked above for the night holds there too */
test('the stage wears the night theme\'s colours', () => {
  const stage = tokensOf('.hero, html.home-stage .home-header, html.home-stage .intro, .on-stage');
  assert.ok(Object.keys(stage).length >= 10, Object.keys(stage).length + ' tokens');
  for (const [name, value] of Object.entries(stage)) assert.equal(value, dark[name], name);
});

/* While the stage is under the header, the page's own scrollbar is the night's too: the wall and a control's edge. The
   page's only: inner scrollers (a dialog's) keep the browser's */
test('the stage\'s scrollbar: the wall\'s colour and a control\'s edge, at least 3:1', () => {
  const rule = inline.match(/html\.home-stage\s*\{\s*scrollbar-color:\s*(#[0-9a-f]{6})\s+(#[0-9a-f]{6});\s*\}/i);
  assert.ok(rule, 'html.home-stage { scrollbar-color: <thumb> <track>; }');
  assert.equal(rule[2], dark['--bg'], 'the track is the stage\'s --bg');
  assert.equal(rule[1], dark['--field-border'], 'the thumb is the stage\'s --field-border');
  assert.ok(contrast(dark, '--field-border', '--bg') >= 3);
  assert.match(inline, /html\.home-stage body\s*\{\s*scrollbar-color:\s*auto;\s*\}/, 'not passed on to inner scrollers');
  assert.match(inline, /html\.home-stage\.intro-lock\s*\{\s*background:\s*#[0-9a-f]{6};\s*\}/i, 'while the intro holds the page, its strip is the wall\'s, not the paper\'s');
});

/* The intro's lit wall: the wool that covers the word's rows is one flat colour, so it must be the wall's own colour
   there (the hero's lamp, 10% over the night), or it would show as it shrinks */
test('the intro\'s wool is the lit wall\'s own colour: the lamp, 10% over the night', () => {
  const wall = inline.match(/html\.home-stage \.intro-bg\s*\{\s*background:[^;]*,\s*(#[0-9a-f]{6});\s*\}/i);
  const wool = inline.match(/html\.home-stage \.intro-cover\s*\{\s*background:\s*(#[0-9a-f]{6});\s*\}/i);
  const lamp = inline.match(/\.stage-glow\s*\{[^}]*rgba\((\d+), (\d+), (\d+), [\d.]+\)/);
  assert.ok(wall && wool && lamp, 'the wall, the wool and the hero\'s lamp');
  assert.equal(wool[1], wall[1]);
  const night = colour(dark, '--bg').map((c) => c * 255);
  const lit = night.map((c, i) => Math.round(c + 0.1 * (+lamp[i + 1] - c)));
  assert.equal(wall[1].toLowerCase(), '#' + lit.map((c) => c.toString(16).padStart(2, '0')).join(''));
});

/* On a desktop the words beside the hero's scene start under its band, so they work out its size too, from the same
   proportions as the scene itself (#hero-pour's --w and --h, which tools/hero-scene.mjs writes) */
test('the words beside the hero\'s scene use the scene\'s own proportions', () => {
  const scene = html.match(/id="hero-pour" style="--w:(\d+);--h:(\d+)"/);
  const pitch = inline.match(/\.hero-pitch\s*\{[^}]*--w:\s*(\d+);\s*--h:\s*(\d+);/);
  assert.ok(scene && pitch, 'both proportions');
  assert.deepEqual([pitch[1], pitch[2]], [scene[1], scene[2]]);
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
