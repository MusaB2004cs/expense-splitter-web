/* The font files themselves: what each really has, what the pages ask of them, and what a first visit downloads.
   Run with: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const index = read('index.html'), notFound = read('404.html'), app = read('app.js');
const sheets = ['styles.css', 'quick-calc.css', 'forgot-password.css', 'group-tools.css', 'hub.css', 'scenes.css'].map(read);

/* The characters a woff2 file maps to a glyph: its tables are one Brotli stream, and cmap is never transformed. */
const TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];
function characters(file) {
  const b = fs.readFileSync(path.join(root, file));
  assert.equal(b.toString('latin1', 0, 4), 'wOF2', file + ' is a woff2 file');
  let p = 48;
  const number = () => { let v = 0; for (let i = 0; i < 5; i++) { const x = b[p++]; v = v * 128 + (x & 127); if (!(x & 128)) return v; } throw new Error('bad number in ' + file); };
  const tables = [];
  for (let i = 0, n = b.readUInt16BE(12); i < n; i++) {
    const flags = b[p++];
    const tag = (flags & 63) === 63 ? b.toString('latin1', p, (p += 4)) : TAGS[flags & 63];
    const length = number();
    const transformed = tag === 'glyf' || tag === 'loca' ? flags >> 6 === 0 : flags >> 6 !== 0;
    tables.push({ tag, length: transformed ? number() : length });
  }
  const data = zlib.brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20)));
  let at = 0; const cmap = tables.map((t) => { const s = data.subarray(at, at + t.length); at += t.length; return [t.tag, s]; }).find(([tag]) => tag === 'cmap')[1];
  const records = Array.from({ length: cmap.readUInt16BE(2) }, (_, i) => ({ platform: cmap.readUInt16BE(4 + i * 8), encoding: cmap.readUInt16BE(6 + i * 8), offset: cmap.readUInt32BE(8 + i * 8) }));
  const record = records.find((r) => r.platform === 3 && r.encoding === 10) || records.find((r) => r.platform === 3 && r.encoding === 1) || records.find((r) => r.platform === 0);
  const t = cmap.subarray(record.offset), chars = new Set();
  if (t.readUInt16BE(0) === 12) {
    for (let g = 0, n = t.readUInt32BE(12); g < n; g++) for (let c = t.readUInt32BE(16 + g * 12); c <= t.readUInt32BE(20 + g * 12); c++) chars.add(c);
  } else {
    assert.equal(t.readUInt16BE(0), 4, file + ': a cmap this test can read');
    const segments = t.readUInt16BE(6) / 2, ends = 14, starts = ends + segments * 2 + 2, deltas = starts + segments * 2, offsets = deltas + segments * 2;
    for (let i = 0; i < segments; i++) {
      const start = t.readUInt16BE(starts + i * 2), end = t.readUInt16BE(ends + i * 2), delta = t.readInt16BE(deltas + i * 2), offset = t.readUInt16BE(offsets + i * 2);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let glyph = offset ? t.readUInt16BE(offsets + i * 2 + offset + (c - start) * 2) : c;
        if (glyph) glyph = (glyph + delta) & 0xffff;
        if (glyph) chars.add(c);
      }
    }
  }
  return new Set([...chars].filter((c) => c >= 0x20));
}

const faces = (page) => [...page.matchAll(/@font-face \{ font-family: '([^']+)'; font-weight: (\d+); [^}]*?src: url\(\/?(fonts\/[\w.-]+\.woff2)[^)]*\)[^}]*?unicode-range: ([^;]+); \}/g)]
  .map(([, family, weight, file, ranges]) => {
    const declared = new Set();
    for (const range of ranges.split(',')) {
      const [from, to = from] = range.trim().slice(2).split('-').map((hex) => parseInt(hex, 16));
      for (let c = from; c <= to; c++) declared.add(c);
    }
    return { family, weight: +weight, file, declared };
  });
const hex = (list) => list.map((c) => 'U+' + c.toString(16).toUpperCase()).join(', ');

/* A character in a face's range but not in its file costs a download for nothing; a character in the file but not in
   its range makes the browser look further, in the other language's file. The joiners and the left-to-right mark
   (U+200C-200E) draw nothing and are declared in the Arabic files without being in them. */
test('every unicode-range declares exactly the characters its file has', () => {
  const list = faces(index);
  assert.ok(list.length >= 8, list.length + ' faces');
  for (const face of list) {
    const has = characters(face.file);
    const extra = [...face.declared].filter((c) => !has.has(c) && !(c >= 0x200c && c <= 0x200e));
    const missing = [...has].filter((c) => !face.declared.has(c));
    assert.equal(hex(extra), '', `${face.file}: declared, not in the file`);
    assert.equal(hex(missing), '', `${face.file}: in the file, not declared`);
  }
});

test('404.html declares the same faces as index.html', () => {
  assert.deepEqual(faces(notFound).map((f) => [f.family, f.weight, f.file, hex([...f.declared])]), faces(index).map((f) => [f.family, f.weight, f.file, hex([...f.declared])]));
});

/* Kufam sets the big Arabic headings at 800 only (Zain's 800 sets the English ones); its 400 is only the ten figures of
   the big «0» and «404». A heading asking for another weight would get the 800 anyway, and the figure in any other
   character would fall back to Zain. */
test('the heading face is asked only for the weights it has: 800, and 400 for the figures', () => {
  const kufam = faces(index).filter((f) => /^Kufam /.test(f.family));
  assert.deepEqual([...new Set(kufam.map((f) => f.weight))].sort(), [400, 800]);
  assert.ok(faces(index).some((f) => f.family === 'Zain Latin' && f.weight === 800), 'English headings: Zain at 800');
  for (const face of kufam.filter((f) => f.weight === 400)) assert.equal(hex([...face.declared]), hex([0x20, ...'0123456789'].map((c) => (typeof c === 'number' ? c : c.charCodeAt(0)))), face.family);
  const css = [index, notFound, ...sheets].join('\n').replace(/\/\*[^]*?\*\//g, '');
  let checked = 0;
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*font-family: var\(--font-display\)[^{}]*)\}/g)) {
    const weight = body.match(/font-weight: (\w+)/);
    if (!weight) continue;
    checked++;
    if (/\.empty-figure|\.loom-(?:tag b|fig|pot b)/.test(selector)) assert.equal(weight[1], '400', selector.trim()); // figures: the 400 file has the digits only
    else assert.equal(weight[1], '800', selector.trim());
  }
  assert.ok(checked >= 6, checked + ' rules');
  const figures = [...app.matchAll(/emptyFigure\('([^']*)'\)/g), ...notFound.matchAll(/class="empty-figure"[^>]*>([^<]*)</g)].map((m) => m[1]);
  assert.ok(figures.length >= 2, figures.join(' ')); // «404», in app.js and in 404.html (an empty state has a finjan)
  for (const figure of figures) assert.match(figure, /^[0-9]+$/, 'the empty figure is digits only');
  /* the hero's figures (what each paid, the pot, the pieces) are digits only too, in both languages */
  const scene = index.slice(index.indexOf('<!-- hero scene: begin'), index.indexOf('<!-- hero scene: end'));
  const hero = [...scene.matchAll(/<b>([^<]*)<\/b>/g), ...scene.matchAll(/class="loom-fig"[^>]*><span>([^<]*)</g)].map((m) => m[1]);
  assert.equal(hero.length, 9, hero.join(' '));
  for (const figure of hero) assert.match(figure, /^[0-9]+$/, 'the hero\'s figures are digits only');
});

/* Bold is 700. The browser's own "bolder" asks for 900 inside bold text, a weight no file has: the digits then came from
   the English headings' 800 file, a download the Arabic page never needs, and «ر.س» beside them from the regular one
   (the story's amounts, round 5) */
test('bold is 700, inside bold text too: nothing asks for a weight above 800', () => {
  assert.match(index, /\n {2}b, strong \{ font-weight: 700; \}/, 'index.html: b and strong are 700');
  const css = [index, notFound, ...sheets].join('\n').replace(/\/\*[^]*?\*\//g, '');
  assert.doesNotMatch(css, /font-weight:\s*(?:bolder|9\d\d)\b/);
  for (const [, weight] of css.matchAll(/font-weight:\s*(\d+)/g)) assert.ok(+weight <= 800, 'font-weight: ' + weight);
});

/* The fonts a first visit preloads: each language its own three files (text 400 and 700, headings 800), nothing of the
   other language's, and at most 95 KB in all. The budget is what keeps the phone's first visit at 95 or more. */
test('a first visit preloads its own language\'s fonts, at most 95 KB', () => {
  const lists = index.match(/\(root\.lang === 'en'\s*\? \[([^\]]+)\]\s*: \[([^\]]+)\]\s*\)/);
  assert.ok(lists, 'the preload lists');
  for (const [lang, list] of [['en', lists[1]], ['ar', lists[2]]]) {
    const files = [...list.matchAll(/'(fonts\/[\w.-]+\.woff2)\?v=[0-9a-f]+'/g)].map((m) => m[1]);
    assert.equal(files.length, 3, lang + ': ' + files.join(' '));
    for (const file of files) assert.match(file, lang === 'en' ? /-latin\.woff2$/ : /-arabic\.woff2$/, lang);
    const bytes = files.reduce((sum, file) => sum + fs.statSync(path.join(root, file)).size, 0);
    assert.ok(bytes <= 95000, `${lang}: ${bytes} bytes of fonts`);
    const declared = new Set(faces(index).map((f) => f.file));
    for (const file of files) assert.ok(declared.has(file), file + ' is a face of the page');
  }
});
