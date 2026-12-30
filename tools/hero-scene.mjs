// قطّة / Gatta: the home page's scene, drawn into index.html so it is there at the first paint, without any script.
//
//   node tools/hero-scene.mjs            prints the block
//   node tools/hero-scene.mjs --write    puts it in index.html, between <!-- hero scene: begin --> and <!-- hero scene: end -->
//
// The scene is pour.js's own (Gatta.pour.markup(4, 'hero')), so the film plays on exactly what is drawn, with the stage
// around it: a warm light on the wall, the Sadu band hanging there (four strips, which hero.js weaves in), the floor
// and the shade at the edges. It is drawn poured (.is-poured): four full cups and an empty dallah, the answer; index.html's
// script turns it back to the start when the film is going to play. The names under the cups are the page's copies
// (data-i18n, data-en, as app.js has them: tests/static-copy.test.js), and so is the pot under the dallah.
// tests/pour.test.js checks that the block in index.html is what this prints.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/* pour.js, as a page would run it */
const sandbox = { document: { addEventListener() {} }, sessionStorage: { getItem: () => null, setItem() {} } };
sandbox.window = sandbox; // window is the global object, as in a page (pour-core.js puts itself on globalThis)
vm.createContext(sandbox);
vm.runInContext(`${read('pour-core.js')}\n${read('pour.js')}`, sandbox);
const { pour } = sandbox.Gatta;

/* The names, from app.js: the page is written in Arabic with the default names, and carries its English (data-en) */
const app = read('app.js');
const tr = new Function('return ' + app.slice(app.indexOf('const translations = {') + 'const translations = '.length, app.indexOf('\n};', app.indexOf('const translations = {')) + 2))();
const namesAt = app.indexOf('const EXAMPLE_NAMES = {');
const names = new Function('return ' + app.slice(namesAt + 'const EXAMPLE_NAMES = '.length, app.indexOf('\n};', namesAt) + 2))();
const fill = (text, lang) => text.replace(/\{name([ABC])\}/g, (_, x) => names[lang].mixed['ABC'.indexOf(x)]);
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const name = (i) => { const key = 'heroName' + (i + 1); return `<b><span data-i18n="${key}" data-en="${attr(fill(tr.en[key], 'en'))}">${fill(tr.ar[key], 'ar')}</span></b>`; };

let html = pour.markup(4, 'hero');
/* The stage, under the cups: in the scene's own units, so the band always hangs at the same height behind the dallah */
const H = Number(html.match(/--h:(\d+)/)[1]);
const pct = (u) => `${(u / H * 100).toFixed(3)}%`;
const BAND = [150, 70]; // top and height, in the scene's units: a majlis's Sadu runs along the wall at the height of the cushions, just above the cups
const strips = [[0, 6], [6, 11], [11, 16], [16, 22]]; // rows of ribs (each 4 units of the 88 in a tile)
const strip = ([a, b]) => `<svg class="band-row" viewBox="0 ${a * 4} 20000 ${(b - a) * 4}" preserveAspectRatio="xMidYMin slice" style="top:${(a / 22 * 100).toFixed(3)}%;height:${((b - a) / 22 * 100).toFixed(3)}%" focusable="false"><rect y="${a * 4}" width="20000" height="${(b - a) * 4}" fill="url(#g-weave)"/><rect y="${a * 4}" width="20000" height="${(b - a) * 4}" fill="url(#g-ribs)"/></svg>`;
const stage = `<i class="stage-glow"></i>`
  + `<span class="stage-band" style="top:${pct(BAND[0])};height:${pct(BAND[1])}">${strips.map(strip).join('')}<i class="band-drape"></i></span>`
  + `<i class="stage-floor"></i><i class="stage-shade"></i>`;
html = html.replace(/(<div class="pour-scene"[^>]*>)/, `$1${stage}`);
/* Under the cups, the names and the shares; under the dallah, the pot */
const share = '95', pot = '380';
let i = 0;
html = html.replace(/<span class="pour-label" data-i="(\d)" style="([^"]*)"><\/span>/g, (_, n, style) => `<span class="pour-label" data-i="${n}" style="${style}">${name(i++)}<span>${share}</span></span>`);
const rest = html.match(/class="pour-dallah" style="left:([\d.]+)%;[^"]*width:([\d.]+)%/);
const potAt = (Number(rest[1]) + Number(rest[2]) * ((112 + 4) / 200)).toFixed(3); // the dallah's axis, where its base is
html = html.replace(/(<div class="pour-labels"[^>]*>)/, `$1<span class="pour-label hero-pot" style="left:${potAt}%"><b><span data-i18n="heroPot" data-en="${attr(tr.en.heroPot)}">${tr.ar.heroPot}</span></b><span>${pot}</span></span>`);
html = html.replace('<div class="pour-labels"', '<div class="pour-labels has-names"');

const block = `<!-- hero scene: begin (made by tools/hero-scene.mjs from pour.js: change it there, then node tools/hero-scene.mjs --write) -->
          <div class="pour hero-pour is-poured" id="hero-pour" style="--w:${html.match(/--w:(\d+)/)[1]};--h:${H}" aria-hidden="true">${html}</div>
          <!-- hero scene: end -->`;

if (process.argv.includes('--write')) {
  const file = path.join(root, 'index.html');
  const page = fs.readFileSync(file, 'utf8');
  const a = page.indexOf('<!-- hero scene: begin'), b = page.indexOf('<!-- hero scene: end -->');
  if (a < 0 || b < a) throw new Error('index.html has no hero scene: begin / hero scene: end block');
  fs.writeFileSync(file, page.slice(0, a) + block.trimStart() + page.slice(b + '<!-- hero scene: end -->'.length));
  console.log(`index.html: the hero scene written (${block.length} characters)`);
} else process.stdout.write(block + '\n');

