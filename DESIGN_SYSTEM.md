# قطّة / Gatta: design system

Direction **«السدو والقهوة»** (rounds 4 and 4.1), staged in round 5 as **«المجلس», a night majlis.** Two Saudi gestures tell the one story the app is about: **weaving is gathering the money, pouring is sharing it fairly.** The first screen is a majlis at night: a Sadu band hangs on the wall, and a brass dallah holding the whole pot pours it into one finjan a person, every cup to the same level. Inside the app the same night comes back in small pieces, wherever a figure matters. The reasons for each choice are in [DECISIONS.md](DECISIONS.md) (round 5 first), what was taken out to get here is in [REDUCTION.md](REDUCTION.md), and how it should feel and sound is in [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md).

Three rules hold the whole system together:

1. **One scene a screen, besides the type.** Each idea has one home (table below). If a screen feels busy, take something away.
2. **Four signature moments:** the intro's weave, the hero's film, the pour, and «خالصين» inside the app, the one that is earned. Everything else that moves is quick and quiet: 600 ms at most for each part.
3. **The night for the figures, paper for the work.** The first screen is night in both themes. Signed in, you work on paper; the figures that matter (your balance, a group's top, the transfer you confirm, «خالصين») sit on a small piece of the night, a stage card.

## Where things are

| File | What it holds |
|---|---|
| `index.html`, first `<style>` | **All tokens**, the nine font faces, the header, buttons, and the whole first screen: the hero «المجلس», the art (the dallah, the finjans), the pour's styles and the intro |
| `index.html`, top of `<body>` | The shared drawings, reused with `<use href="#g-…">`: the wordmark, the brass dallah and porcelain finjans, the Sadu weave (`#g-weave`, ribbed like wool by `#g-ribs`), the icons |
| `index.html`, scripts | Before the first paint: theme, language, whether the intro plays, and the stage's colours for the header (`html.home-stage`). Just after `<body>`: the intro. Just after the hero: the start of its film |
| `hero.js` | The hero's film (the lights and the camera, the band woven in, then the pour) and the threads of «كيف تشتغل قطّة؟» |
| `pour-core.js` | The pour's arithmetic, without the page: the dallah's level after each cup, its tilt, the timing (`tests/pour.test.js`) |
| `pour.js` | The pour (`Gatta.pour`): the hero's and the calculator's |
| `tools/art.mjs` | Paints the dallah and the finjans from numbers into `index.html`: `node tools/art.mjs --write` |
| `tools/hero-scene.mjs` | Writes the hero's scene into `index.html`, already poured, from `pour.js`: `node tools/hero-scene.mjs --write` |
| `scenes.css` | What moves below the first screen: rolling numbers, «كيف تشتغل قطّة؟», the calculator's pour around its scene, «خالصين», the finjan beside a settled member |
| `motion.js` | The motion system (`Gatta.motion`) |
| `styles.css` | Shared components, the stage cards (`.stage-card`), the dialogs, the sign-in card and the signed-in screens, with a group's balances (`.tally`) |
| `quick-calc.css`, `hub.css`, `group-tools.css`, `forgot-password.css` | The calculator; the home's tools, the personal tools and the wheel; polls and the checklist; the password reset |
| `wheel.js` | «فكّنا من الحيرة»: the fair pick and the wheel |
| `404.html` | The page for a wrong address. It stands on its own, so it holds copies of what it needs |
| `tests/design-system.test.js`, `fonts.test.js`, `pour.test.js`, `static-copy.test.js`, `not-found.test.js`, `story.test.js`, `wheel.test.js`, `quick-calc.test.js`, `loading.test.js` | The rules below and the sums, checked |

There is no build step. After changing any CSS, JS or font file, run `php tools/stamp.php` so browsers fetch the new one.

## Colour

Tokens have a light and a dark value (`:root` and `:root[data-theme="dark"]`). Use the token, never the hex.

| Role | Token | Light | Dark |
|---|---|---|---|
| Page, warm paper | `--bg` | `#f6f0e4` | `#15120e` |
| Card, raised paper | `--surface` | `#fffcf5` | `#1d1914` |
| Quiet panels, tabs | `--surface-2`, `--surface-hover` | `#ede4d2`, `#e6dcc8` | `#26201a`, `#2e271f` |
| Text, charcoal | `--text`, `--text-muted`, `--text-faint` | `#1f1a14`, `#5c5244`, `#675d4e` | `#f3ebdd`, `#b9ad99`, `#a89d8a` |
| Lines | `--border`, `--border-strong`, `--field-border` (a field's edge, a secondary button's) | `#e0d5c0`, `#cdbfa5`, `#8c8170` | `#322b23`, `#4a4034`, `#85796a` |
| The warp: the faintest line, the empty track a thread is spun along | `--warp` | `#dccfb6` | `#332a21` |
| Press it | `--accent-solid` with `--on-accent` | `#0b6e5f` with `#fbf7ee` | `#46cdb7` with `#0e1a17` |
| Teal words, teal marks | `--accent-text`, `--accent`, `--accent-soft` | `#095e51`, `#0b6e5f`, `#dceae2` | `#5fd6c1`, `#46cdb7`, `#14302a` |
| Money coming to you | `--positive`, `--positive-solid` (its thread), `--positive-soft` | `#095e51`, `#0e7c6b`, `#dceae2` | `#5fd6c1`, `#2db29c`, `#14302a` |
| Money you owe (the one coral) | `--owe`, `--owe-solid` (its thread), `--owe-soft` | `#b23f27`, `#d65a3a`, `#f7e2d8` | `#ff8d73`, `#f07a5e`, `#3a231c` |
| Errors only | `--negative`, `--negative-soft` | `#a3233b`, `#fbe3e6` | `#ff8fa3`, `#3a1c24` |
| Gold: money marks | `--gold` | `#a2752b` | `#e2b45c` |
| The coffee | `--coffee` | `#d6a54e` | `#c99b46` |
| Gold words (a pot's total) | `--gold-text` | `#7a4e0a` | `#e9bb5c` |
| The Sadu dyes of the wheel's rim | `--sadu-red`, `--sadu-cream` | `#9a3626`, `#efe3c8` | `#b9473a`, `#e6d8bb` |
| Where the warp crosses a woven thread (the wheel winner's) | `--tick` | paper at 50 % | the night at 42 % |
| The wordmark | `--wordmark` | `#08806f` | `#4fcbb3` |
| Focus ring | `--focus` | `#1f1a14` | `#f3ebdd` |
| The paper's grain | `--grain-dark` (dark specks, on light paper), `--grain-light` (light specks, on dark paper and the stage) | | |

**The stage.** The hero, the header while the hero is under it (`html.home-stage`), the intro and every `.on-stage` (the stage cards, «خالصين», the sign-in scene) wear the dark column in both themes: `tests/design-system.test.js` checks that each of their tokens is the dark theme's. While `html.home-stage` is on, the page's own scrollbar is the night's too (`scrollbar-color`: the stage's `--bg` and `--field-border`), not a white strip down the side of the night on Windows; inner scrollers keep the browser's. A `.stage-card` adds the lamp's warmth at its start corner, the grain, and a strip of the band woven along its foot (`stageTrim()` in `app.js`, `--trim-h`, 18 px).

Rules:
- **Teal is what you can press, a share, or money coming to you. Coral is money you owe. Red is only for errors. Gold is the dallah, the coffee and money itself:** every pot (a group's total, the expenses' total, the sum at the foot of each step of «كيف تشتغل قطّة؟») and the money highlights. Never a button, a badge or a decoration.
- **The Sadu dyes (madder red, black, cream) live in the band and the wheel only:** the band on the hero's wall, its strips on the stage cards and in «خالصين», and the wheel's rim and slices. Never as a background.
- Colour never carries a meaning alone: an amount also has a sign or a word («لك», «عليك», «خالص»).
- Text keeps 4.5:1 on every background it is used on, and marks keep 3:1 (the balance threads, the intro's teal weft, the controls' edges). `tests/design-system.test.js` lists every pair.
- **Gradients are light falling on a material, never decoration:** the brass and the porcelain (in the drawings), the lamp's warmth on the wall, the shade of the room beyond it, the band's drape, the floor. No glass, no blur. Shadows are low and warm (`--shadow-sm`, `--shadow-md`, `--shadow-lg`), and on the stage each object has a soft shadow on the floor.
- High-contrast themes (Windows) remove every background and shadow. The threads of the balances become `CanvasText`; whatever only those themes show, such as the selected tab, uses the system's `Highlight`. The rules are at the end of `styles.css`.

## Type

Two families, both self-hosted, nothing from Google or any other host (a test rejects it):

| Family | For | Files | Size |
|---|---|---|---|
| **Zain**, 400 and 700 | Every word: body, labels, buttons, figures | `fonts/zain-400-arabic.woff2`, `zain-700-arabic.woff2`, `zain-400-latin.woff2`, `zain-700-latin.woff2` | 34, 34, 21, 21 KB |
| **Kufam**, 800 | Arabic headings only: the hero, section and page titles, step titles, «خالصين», the wheel's winner | `fonts/kufam-800-arabic.woff2` | 23 KB |
| **Zain**, 800, Latin | English headings only, the same roles | `fonts/zain-800-latin.woff2` | 21 KB |
| **Kufam**, 400, figures only | «404»: its ten digits | `fonts/kufam-400-figures.woff2` | 5.6 KB |
| **Zain** bold, declared at 701 | The language switch's one word: «عربي» and «EN» only | `fonts/zain-toggle-arabic.woff2`, `zain-toggle-latin.woff2` | 4.4, 2.5 KB |

`--font` puts the page's language first (`'Zain Arabic', 'Zain Latin', …` in Arabic, the other way round in English), and so does `--font-display` (Kufam's Arabic first in Arabic, Zain's Latin first in English), so an Arabic page downloads no Latin file until there is Latin text on it. Each `unicode-range` declares exactly what its file holds: `tests/fonts.test.js` reads the files and checks it. A first visit preloads its language's three files (Zain 400 and 700, and the headings' face): 92 KB in Arabic, 63 KB in English; the test keeps that under 95 KB.

Kufam's Arabic file holds the letters Saudi Arabic uses (with پ چ ڤ گ ک ی, for names), the digits and the punctuation. A letter it lacks in a group's name comes from Zain, already loaded.

Zain's Arabic has two weights, so 500 shows as 400 and 600 as 700: write 400 or 700 for text. Headings ask for 800, which is Kufam in Arabic and Zain's Latin 800 in English (the test allows the heading face no other weight, and 400 only for the figures). The one other exception is the language switch, at 701: that weight picks two small cuts of Zain's bold, the same letters with their hinting, that hold only «عربي» and «EN», so the switch never makes a page fetch the other language's whole bold file for one word. Nothing else may use 701. `<b>` and `<strong>` are 700 too, inside bold text as well: the browser's own "bolder" asks for 900 there, a weight no file has, and an Arabic page then drew those digits from the English headings' 800 file, one more download (round 5; the test allows nothing above 800).

| Use | Face, weight | Size |
|---|---|---|
| The hero's headline | Kufam 800 (Zain 800 in English) | 38 px on a phone to 76 px, and from 900 px wide never more than 10.2 % of the screen's height |
| «كيف تشتغل قطّة؟», the calculator's and the tools' titles | Kufam 800 | `--fs-head-lg` (28 to 52 px) |
| Page titles, a group's name, the wheel's winner | Kufam 800 | `--fs-head-md` (26 to 44 px) |
| Step titles, dialog titles, the sign-in and reset titles | Kufam 800 | `--fs-head-sm` (22 to 30 px), dialogs `--fs-xl` |
| «خالصين» | Kufam 800 | 36 to 56 px |
| Big figures (the net, a share, a group's total, an amount being typed) | Zain 700 | `--fs-2xl` to `--fs-4xl`, `--fs-figure` (a group's total) |
| Body | Zain 400 | `--fs-md` |
| Labels, buttons, amounts in rows | Zain 700 | `--fs-sm` to `--fs-xl` |
| «404» | Kufam 400 (its figures only) | larger than `--fs-4xl`, on the lost page |

- Arabic is never letter-spaced. Uppercase and tracking are for short Latin labels only.
- Figures are tabular (`font-variant-numeric: tabular-nums`), so amounts line up.
- An amount never wraps away from its currency (a no-break space, `&nbsp;` or `\u00a0`), and neither do the words of «قطّة كل واحد».
- In a figure the number leads and the currency steps back (`.amt-cur`: half the size at most, regular weight, in `--text-muted` beside a coloured number): the dashboard, a group's total and balances, the expenses' total, the calculator's answer.
- No word alone on a last line. Headings balance their lines (`text-wrap: balance`, on every `h1` to `h4` and the classes that act as headings); every other text is `text-wrap: pretty` (set on `body`). Where neither can help, a three-word title on two lines, the last two words are tied with a no-break space («مين بيجيب\u00a0وش؟»), so the first word goes down alone, never the last.
- Kufam's headings have their own steps (`--fs-head-lg`, `-md`, `-sm`): Kufam is wide and big for its size, and Zain's figures keep `--fs-2xl` to `--fs-4xl`. On a 360 px phone every title the site writes fits on one line, and the hero on two.
- Body text is 18 px (`--fs-md`), secondary text 16 px (`--fs-sm`); 14 px (`--fs-xs`) is for labels of a word or two, never a sentence. A currency beside a figure is never under 13 px.
- The wordmark is drawn (`#g-word`, `#g-gatta`), never typed, so it is right before any font loads. It is unchanged since round 2, and so is the app mark. In the header it is the word alone, 48 px tall (38 px on phones, 34 px under 360 px); `#g-gatta` (GATTA) joins it only on the sign-in card.

## Space, corners, line

- Space: `--space-1` to `--space-8` (4, 8, 12, 16, 24, 32, 48, 64 px). Page width `--page` 1200 px, side padding `--pad`.
- The sticky header is `--header-h` tall (64 px, 76 px from 641 px wide). `scroll-padding-top` is that plus 16 px, so a focused or scrolled-to element always stops under it (WCAG 2.4.11), and the calculator's answer sticks under the same height.
- Corners: small and square, like weaving. `--radius-control` 4 (buttons, fields), `--radius-sm` 4, `--radius-md` 6 (chips, small panels, stage cards), `--radius-lg` 8 (cards and dialogs), `--radius-xs` 2 for threads and small marks. Nothing is rounder than 8, except pills and round plates (`--radius-full`: the initials, the tools' icons).
- **One line: `--line`, 2 px, with round caps and joins,** for what is drawn as a line: the icons, the rules, the tabs' underline, the steps of the password reset, the wheel's rings, the threads' edges. Totals sit over a hairline of `--border-strong`, not a heavy rule. The objects of the scene (the dallah, the finjans, the band) are painted with light instead.
- Anything you press is at least 44 px each way.

## The motifs: one home each

The objects of the majlis are painted the same way everywhere: brass with a highlight and a dark core, porcelain with a gold rim, wool ribbed under a soft drape, all under one warm light from behind the dallah. Everything else (icons, threads, diagrams) is drawn with the one 2 px line.

| Motif | Its home | Nowhere else |
|---|---|---|
| A shuttle weaving «قطّة» | The intro, on the night wall; then the wordmark in the header | |
| The night majlis: the Sadu band on the wall, the brass dallah, the finjans on the floor | The home page's first screen | A corner of it in the sign-in card, «خالصين» and the page that isn't there |
| The pour: a Gulf dallah (a long beak curving from the upper body, a waisted body, a stepped neck, a cone lid with a crescent finial, the handle) and small handleless finjans with a turned-out lip on a low foot | The hero, and under the calculator's answer | |
| The Sadu band, woven | The hero's wall | Cut to size: «خالصين»'s band, the stage cards' trim; its dyes make the wheel's rim |
| A thread of wool | What each one paid, in the first step of «كيف تشتغل قطّة؟»; a balance, in a group's balances and the calculator's who-paid-what | |
| The finjan, alone and still | Beside a member who is square (it shakes once: «بس، كفاية»); empty, where nothing has been poured yet (an empty state, a square group's card) | |

## Motion

| Token | Time | For |
|---|---|---|
| `--t-micro` | 120 ms | press, hover |
| `--t-ui` | 200 ms | everything on signed-in screens, the theme change |
| `--t-scene` | 400 ms | a part of a scene |
| `--t-arc` | 600 ms | the longest any part may take outside the four signature moments |

Curves: `--ease-out` (arriving), `--ease-in-out` (travelling), `--ease-fall` (dropping). The pour has its own (in `pour.js`): what falls gathers speed, the dallah is set down without a bump, and the coffee's surface goes a little past level and back.

**The four signature moments**

| Moment | Where | Length | Plays |
|---|---|---|---|
| The weave | First visit of the session | ≈ 2.2 s | Once a session |
| The hero's film | Home, first screen, from the moment the intro's word flies to the header: the lights come up (0.85 s) while the camera settles in on the dallah (the stage 4% closer, slowing to rest over 2.6 s; the words stay put; not in the flat version), the band's four strips are woven in from either side (to 2 s), the dallah lifts and pours | ≈ 5.2 s with four cups | Once a visit; a tap, scrolling it away or leaving the tab finishes it |
| The pour | The hero, and under the calculator's answer | 3.5 s for one or two cups, up to 4.5 s for eight (3.8 s for four) | The calculator: the first answer of a visit, once typing has paused; «صبّ مرة ثانية» pours again |
| «خالصين» | A group, the first time it is seen settled | ≈ 2 s | Once a group (`gatta_stamped`) |

**The pour, step by step.** The dallah starts full, and its window shows the coffee. The host lifts it and carries it over the first cup (620 ms), the one on the right, as coffee is served. Over each cup it tips until the beak is down: 46° when full, up to 84° nearly empty, set by what is left. The stream starts strong, thins and breaks, and a last drop falls. The cup's coffee rises with a ripple and settles; in the window the level falls by that cup's share of the volume (`pour-core.js` measures it on the belly's real shape, so it falls slower in the wide middle), its surface staying level a little behind the turning brass. After the last cup only the dregs are left (7 % of what it held), the dallah is carried back and set down (620 ms), and a little steam rises once (1.5 s). The dallah always holds exactly what the cups get.

**The quiet ones:** a settled member's finjan shaking once (560 ms, once for each member while they stay square, `gatta_shook`), the threads of «كيف تشتغل قطّة؟» spun out as they come into view (600 ms, once), lists coming in (200 ms), a dialog rising and settling from a hair smaller (280 ms; it leaves at once), a tool card's arrow nudging forward under the pointer. The wheel's spin (3.8 s) is the tool itself, started by a press, and is shown at once with reduced motion.

Rules:
1. Only `transform` and `opacity` animate (plus `visibility` at the end of a keyframe). The coffee in a finjan is its surface, an ellipse that rises and widens as the cup does; the level in the dallah's window slides down. The theme change is a View Transition. The test rejects anything else, `stroke` and `stroke-dashoffset` included.
2. The final state is in the CSS, and animations only play towards it. Cancelled, skipped or unsupported, the page is simply finished: the hero's scene is written into the page already poured.
3. Nothing loops for more than 5 seconds except loading indicators. In a background tab everything pauses. Nothing is pinned, snapped or scrolled for the visitor.
4. No `backdrop-filter` anywhere. No sound anywhere.
5. Scripts move things with `transform`, never with the `translate`, `rotate` or `scale` properties: Chrome can't hand those properties of an SVG to the compositor, so they wait for the main thread. A test checks.
6. Inside a moment, words and figures roll, never fade: the old one goes up out of its line as the new one comes up into it, at full strength the whole way, and its line clips it (`odometer`, «خالصين»'s word and sentence, the cups' shares). A fading word is faint for a moment, and a contrast check made at that moment fails: Lighthouse checks the first screen while the hero's film plays. With reduced motion they crossfade in place instead.

**With "reduce motion" on:** the intro is the still word, then a 320 ms fade; the hero is simply there, poured; the calculator's cups are simply full; «خالصين» is there with its band and its cups still; no finjan shakes; the wheel shows its result at once; the loader is a still line.

**The flat version (`html.is-lite`)**, for phones that can't keep up: the hero's lights come up without the weaving; the cups fill together while the dallah stays where it is and its level falls; no stream, no drop, no steam; «خالصين» only brings its strips up. Used from the start with 2 GB of memory or less, 2 cores or fewer, 4 GB together with 4 cores, or Save-Data on. On other devices frames are counted while something really moves; under 45 a second for a whole second, and the page switches for the rest of the visit (`gatta_pace` in `sessionStorage`). Frames aren't counted while the site's own scripts arrive: on the home page, index.html's loader sets `gattaStartup.busy` from the moment it adds the scripts for below the first screen until they have run and been drawn, because that work says nothing about the phone (round 5). In code: `Gatta.motion.lite()` and the event `gatta:lite`.

`Gatta.motion`: `play(el, frames, opts)`, `fade(el)`, `inView(el, fn)`, `rest(el)`, `reel(steps)`, `odometer(el, text)`, `lite()`, `watch(ms)`. Each is described in the file.

## The intro

On the night wall of the first screen, lit by the lamp (an even warmth over the whole word, falling away into shadow and grain towards the edges), «قطّة» is hidden under seven rows of wool. The wool is the lit wall's own colour (#2a2114: the lamp, 10% over the night), so it never shows as it shrinks; a test keeps the two equal. A shuttle crosses the rows one after the other, right to left first as Arabic is written, then back, and leaves a teal thread where the wool was: the word is woven in. Then the word flies to the wordmark in the header, and the hero's film starts under it.

| Time | What happens |
|---|---|
| 0 to 0.18 s | The night wall, the word under its wool |
| 0.18 to 1.3 s | The seven rows are woven, 120 ms apart, 400 ms each; each row's thread fades once it has passed |
| 1.42 to 2.12 s | The word flies to the header and lands on the wordmark exactly (within 0.05 px, at 48 px and at 38 px); the hero's film starts (`gatta:intro-landing`); the wool fades from 1.68 s and taps reach the page from then |
| 1.94 to 2.64 s | The words rise in under it, 600 ms each: the title once the word has cleared its lines (1.94 s), then the lede, the buttons and the names (2.04 s). They are script animations, so they finish after the intro has gone; a tap on the hero shows them at once, and when the intro is skipped they are simply there as its layer fades |

| Case | What happens |
|---|---|
| Skipped (tap or click anywhere, Esc, Enter, Space, Tab) | The layer fades in 200 ms. The click that follows a skipping tap is caught, so nothing under it is pressed; Tab goes on into the page. |
| Reduced motion | The word, still, for 0.9 s, then a 320 ms fade. |
| Same session again | No intro. |
| No Web Animations, or the intro's animations fail | The page shows at once. |
| The intro's script never runs | The first script in the page settles everything at 5.6 s (classes, layer, the `gatta:intro-settled` event), so the hero and the guest sign-in prompt still start. |
| Anything hangs | The script ends it at 5.4 s, and the CSS hides the layer and takes it out of reach of every tap at 5.5 s whatever happens. The page under it has the same safety net, so it can never stay hidden or blocked. |

The intro is in `index.html` itself (drawings, styles and a short script). It loads nothing. Every row is an HTML box moved by `transform`, so the compositor weaves even while the page loads underneath.

## The home page

- **First screen: «المجلس».** The headline «نجمع القطّة سوا، ونقسمها بالعدل.» runs across the top. Under it, the night majlis: the lamp's warmth on the wall, the Sadu band across it, and the brass dallah holding the whole pot (380) in front of it, labelled «القطّة 380»; it pours four finjans of 95, one for each person, each labelled with its person and 95 (أنت، الثاني، الثالث، الرابع until the visitor picks «شباب» or «بنات»; the names roll in, `app.js`). Then the lede, «احسبها الحين» and «كيف تشتغل قطّة؟». On a phone the title, the scene, the lede and the main button fill the first screen. From 900 px wide the scene stands on one side and grows into the room the title leaves beside it, as far as its band can go without reaching the title (and, in Arabic, the dallah without reaching the title's last word); on the other side the lede and the buttons stand under the band, level with the cups, never on it. All CSS (the words work out the scene's size from the same proportions, `--col`), so nothing moves once the page is drawn, and every first screen from 900 × 560 to 1920 × 1200 fits. The lamp lights a pool on the wall around the dallah: the band is bright behind it and goes dark towards the screen's edges and the words (`.stage-shade`, sized in `vw` because a radial gradient's size may not mix % and px).
- **«كيف تشتغل قطّة؟».** Three sheets of paper, «نجمع»، «نقسم»، «نصفّي», each a sentence and a drawing in the hero's objects with its sum at the foot over a hairline: what each one paid as a thread of wool, as long as their part of the biggest (the pot, 380, in gold); four cups poured to the same level (قطّة كل واحد 95); the three transfers, all to «أنت», and the finjan with «خالصين.». On a wide screen the sheets line up row by row (subgrid). `tests/story.test.js` checks every figure against the calculator and `hero.js`'s `DINNER`, each number with the right person.
- **The calculator.** See below.
- **The tools.** Four cards on the paper's grain, each icon on a round plate of the teal's quiet ground, and a forward arrow at the foot.

## The calculator

The form is a paper card. The answer is the pour, then the words under it: the words carry everything, the cups show it.

- **Equal split:** «قطّة كل واحد 95.00 ر.س» in teal, the bill under it. With a tip, the bill, the tip and the total as rows, then what each share holds. Rounding says what it collects and the difference. «ابدأ من جديد» is a quiet word at the foot of the form.
- **Who paid what:** one row a person with their balance and a thread as long as it, teal if they get money back, coral if they owe; the names that are square under it with a still finjan; then who pays whom in short lines.
- **The pour** (see Motion): one finjan a person, each labelled «قطّته» over its share ("Pays" in English); every cup ends at the same level when the split is equal. With «مو بالتساوي» each cup holds its own share, the largest at two thirds: a finjan is never filled to the brim. It plays by itself once a visit (`gattaPoured` in `sessionStorage`), for the first answer, when typing has paused for 650 ms and the cups are on screen, and a tap finishes it at once. Later answers change the cups in place: the coffee glides to its new level and the shares that changed roll in, 400 ms at most. «صبّ مرة ثانية» fills the dallah and pours again. Eight cups at most; more people are «+N». Labels are measured: names too wide for their cups give way first and the shares stay; shares too wide as well (eight cups on a phone) are left to the words. The scene is a picture (`aria-hidden`); the words say everything.
- On phones the answer comes under the form. From 900 px it stands beside the form, the pour at its top, and stays in view.

## Inside the app

- **Dashboard:** your balance on a stage card: «لك» on teal or «عليك» on coral as a chip, the figure large, what is owed to you and what you owe under it. Then the groups as paper cards, each with «لك» or «عليك» over a bigger figure (and «خالص» beside an empty finjan), then the tools in two labelled groups and the calculator.
- **A group:** its top is a stage card: the name (display face), what it has spent in gold, how many expenses, and its people as a row of initials (six, four on a phone) with how many in all. The back link is a plain link. Everything under the tabs is calm paper; the tabs fade at the edge that scrolls.
- **Balances:** two short lists, «لهم» and «عليهم». Each row is a name, an amount (teal if they get it, coral if they owe it) and a thread whose length is the balance against the largest one. Whoever is square is listed under it with the finjan. Who pays whom follows in short lines, from → to, the amount.
- **«مين يحوّل لمين»:** one row a transfer: from → to, the amount, «سجّل التحويل». Your own is the filled button. The confirm dialog shows the transfer on a small stage card, its amount in the colour of its row (coral if you pay, green if it comes to you).
- **«خالصين»:** when every balance is truly zero, a corner of the night majlis: the band across the card, an empty finjan on the floor for each member (eight at most, then «+N»), and the word under them. The first time: the lamp comes up, the band's strips are woven in from either side, the cups rise, the word and then the sentence roll up into their lines, and the cups give the guest's shake one after the other. After that, and with reduced motion, it is simply there. A group without expenses is new, not settled: it gets the empty state instead.
- **Dialogs:** a sheet of paper with its grain, its title in the display face; an amount being typed is the form's big figure (`.input-money`), and the field in focus wears a soft halo of the teal's quiet ground.
- A page that opens puts the focus on its title, the only `h1` in view. A refresh or a change of language draws the page again without replaying anything.

## The wheel («فكّنا من الحيرة»)

- **The pick is fair:** the winner is drawn first with `crypto.getRandomValues` (no modulo bias) and the spin only shows it. «لفّها مرة ثانية» and «استبعد هذا ولفّ» are both kept. Space or Enter spins; the result is announced (`aria-live`).
- **Twelve colours** from the Sadu and the brand: teal, cream, gold, madder red, sky, coral, charcoal, blush, sea green, indigo, sage, cornflower. Each slice has its own colour; a slice's neighbours are never of the same tier (deep, middle, pale), the last and the first included. Words are paper on the deep tier and ink on the others: at least 6.0:1 in light, 5.4:1 in dark. Dark mode has its own twelve. `tests/wheel.test.js` checks the order.
- **Frame:** a woven rim: a band of madder red with cream weft in two staggered rows, like a Sadu edge, between two 2 px ink rings. A paper hub with a teal dot. **Pointer:** an ink wedge at the top. **Winner:** the picked slice keeps its colour and is outlined in the one 2 px ink line (so a pale one still stands out); the others step back to one neutral (`--surface-2`) and their names turn to `--text-muted`; the card shows the name large in the display face, over a short woven thread in the winner's colour.
- Labels are never upside down in either language. With reduced motion the result is shown at once.

## Signing in and the password reset

- Beside the form (on top on phones) is a corner of the night majlis: the wordmark with GATTA and its line under the lamp, on the grain, and at its foot the Sadu band with the brass dallah and two poured cups (on a phone only the band, as a strip under the wordmark). From 860 px it stands beside the form. The title is in the display face.
- The demo account is an invitation on the teal's quiet ground. Login and register are one segmented control.
- The reset's three steps are joined by one 2 px line, teal as far as you have got. The code is six boxes. Every password can be shown with the same eye button.

## Nothing here, not found, not loaded

| State | Picture | What it offers |
|---|---|---|
| Nothing yet | An empty finjan: the coffee not poured yet | The first step, as a button, when there is one |
| No such page, or a group you can't open | The brass dallah tipped over an empty finjan, a last drop and nothing after it, over «404» and «القطّة فاضية…» | One way back |
| It didn't load | Words only | What to check, and «جرّب مرة ثانية» |
| Loading | The shape of what is coming (`.skeleton`), or a 2 px line that runs | Nothing to press |

`404.html` is the lost page for addresses the server doesn't know. Its addresses all start with a slash. Change a token, a rule, a word or a drawing it copies (the dallah, the finjan and the gradients they are painted with), and the test asks for the copy too.

## Arabic first

- Logical properties everywhere (`margin-inline-start`, `inset-inline-end`, `text-align: start`). The test rejects left and right margins, paddings, borders, alignment and floats, except in the password fields, which are always left to right, and the wheel's labels, which lie in a turned slice. The scenes (the pour, the band, the majlis) are pictures laid out left to right in their own coordinates, the same in both languages.
- The intro's shuttle starts from the right, and the dallah pours the right-hand cup first, in both languages.
- Changing the language lays out every word again; what is on screen goes first.
- The page is served in Arabic. The first screen also carries its English (`data-en`), so it is right before `app.js` runs; a test keeps both the same as the translations.
- Decorative pictures are `aria-hidden`. The same facts are always in real text next to them.
