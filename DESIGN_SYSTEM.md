# قطّة / Gatta: design system

Direction **«السدو والقهوة»** (rounds 4 and 4.1), staged in round 5 as «المجلس» and in round 5.1 as **«الشريط», the woven band.** Two Saudi gestures tell the one story the app is about: **weaving is gathering the money; cutting the band, or pouring the coffee, is sharing it fairly.** The first screen tells it in wool. What each one paid is a thread as long as their part, the threads are woven into one band (the pot), and the band is cut into equal pieces, one a person. Under the calculator's answer, the brass dallah pours the same story into one finjan a person. The reasons for each choice are in [DECISIONS.md](DECISIONS.md) (round 5.1 first), what was taken out to get here is in [REDUCTION.md](REDUCTION.md), and how it should feel and sound is in [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md).

Three rules hold the whole system together:

1. **One scene a screen, besides the type.** Each idea has one home (table below). If a screen feels busy, take something away.
2. **Four signature moments:** the intro's weave, the hero's film, the pour, and «خالصين» inside the app, the one that is earned. Everything else that moves is quick and quiet: 600 ms at most for each part.
3. **One theme at a time, everywhere.** In the light theme every part of the site is paper in window light, and in the dark theme every part is the lamp-lit night: the first screen, the intro, the header, the cards and the scenes. The figures that matter (your balance, a group's top, the transfer you confirm, «خالصين») sit on a stage card, light by day and dark at night.

## Where things are

| File | What it holds |
|---|---|
| `index.html`, first `<style>` | **All tokens**, the nine font faces, the header, buttons, and the whole first screen: the hero «الشريط» (its ground, the threads' wool, the band and its pieces) and the intro |
| `index.html`, top of `<body>` | The shared drawings, reused with `<use href="#g-…">` or as a fill: the hero's cloth (`#g-band`, ribbed by `#g-band-ribs`, rounded by `#g-band-drape`), the wordmark, the porcelain finjan and the glass over the dallah's window, the icons |
| `index.html`, scripts | Before the first paint: the theme (and following the system's), the language, whether the intro plays. Just after `<body>`: the intro's markup. Just after the hero: the intro and the hero's film, as one timeline, from the still opening frame |
| `hero.js` | `DINNER`, the dinner the page tells; `Gatta.hero.finish()`, the film's end at once; the frame count while the film plays (for the flat version); the threads of «كيف تشتغل قطّة؟». The film itself is in `index.html` |
| `pour-core.js` | The pour's arithmetic, without the page: the dallah's level after each cup, its tilt, the timing, and where the names and amounts under the cups go when they crowd each other (`tests/pour.test.js`) |
| `pour.js` | The pour (`Gatta.pour`), under the calculator's answer |
| `tools/art.mjs` | Draws the finjan and the glass over the dallah's window from numbers into `index.html`: `node tools/art.mjs --write` |
| `tools/dallah.mjs`, `dallah.webp`, `dallah-8.webp` … `dallah-72.webp` | Renders the brass dallah from its geometry, lit as polished metal (round 5.3): `node tools/dallah.mjs out.png` makes the master, which Chrome's canvas encodes as `dallah.webp` (quality 0.9); `--frames <folder>` renders it tipped 8° to 72°, every 8°, lit as the room lights it then, for the pour to lay over the upright one (encoded the same way as `dallah-8.webp` …); `--numbers` prints what `pour.js` and `pour-core.js` take from it, without drawing (`tests/pour.test.js`). `tools/coffee-view.mjs` holds what both tools share: the height the scene is seen from (26°), the dallah's box and its window |
| `tools/hero-scene.mjs` | Writes the hero into `index.html` from `DINNER`, already cut: the scene (the threads, the band, the pieces), the cloth (`#g-band`) and the wool's two tiles (`--wool`, `--wool-halo`): `node tools/hero-scene.mjs --write` |
| `scenes.css` | What moves below the first screen: rolling numbers, «كيف تشتغل قطّة؟», the dallah, the finjans and their pour (the calculator's), «خالصين», the finjan beside a settled member |
| `motion.js` | The motion system (`Gatta.motion`) |
| `styles.css` | Shared components, the stage cards (`.stage-card`), the dialogs, the sign-in card and the signed-in screens, with a group's balances (`.tally`) |
| `quick-calc.css`, `hub.css`, `group-tools.css`, `forgot-password.css` | The calculator; the home's tools, the personal tools and the wheel; polls and the checklist; the password reset |
| `wheel.js` | «فكّنا من الحيرة»: the fair pick and the wheel |
| `404.html` | The page for a wrong address. It stands on its own, so it holds copies of what it needs |
| `tests/design-system.test.js`, `fonts.test.js`, `pour.test.js`, `static-copy.test.js`, `not-found.test.js`, `story.test.js`, `wheel.test.js`, `quick-calc.test.js`, `loading.test.js`, `motion.test.js` | The rules below and the sums, checked |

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
| The hero's threads, and the band's dyes: teal, gold, madder red | `--yarn-1`, `--yarn-2`, `--yarn-3` | `#0b6e5f`, `#c8902c`, `#9e3524` | `#2db29c`, `#e0ae4e`, `#d8634c` |
| The band's goat-hair black and cream | `--weave-dark`, `--weave-light` | `#231c15`, `#efe3c8` | `#0d0a07`, `#e9dcc0` |
| The light across the wool (daylight; the lamp) | `--sheen` (r, g, b) | `255, 255, 255` | `255, 231, 189` |
| The intro's warp | `--loom` | `#c1b29b` | `#4b3f2e` |
| Shadows; the ones the wool and the cloth cast on the paper | `--shadow-rgb`; the hero's `--cast` | `31, 26, 20`; `74, 52, 26` | `0, 0, 0` |
| Gold words (a pot's total) | `--gold-text` | `#7a4e0a` | `#e9bb5c` |
| The Sadu dyes of the wheel's rim | `--sadu-red`, `--sadu-cream` | `#9a3626`, `#efe3c8` | `#b9473a`, `#e6d8bb` |
| Where the warp crosses a woven thread (the wheel winner's) | `--tick` | paper at 50 % | the night at 42 % |
| The wordmark | `--wordmark` | `#08806f` | `#4fcbb3` |
| Focus ring | `--focus` | `#1f1a14` | `#f3ebdd` |
| The paper's grain | `--grain-dark` (dark specks, on light paper), `--grain-light` (light specks, on dark paper and the stage) | | |

**No stage (since round 5.1).** Nothing wears the other theme. The hero, the intro, the header, the stage cards, «خالصين» and the sign-in scene take the theme's own tokens. `tests/design-system.test.js` checks that no rule outside the two theme blocks sets a colour token, and that the night's colours (its paper, surfaces and text) appear only in rules for the dark theme. The browser's own parts (scrollbars, form controls) follow `color-scheme`. A `.stage-card` adds a corner of light at its start corner (daylight by day, the lamp at night), the grain, and a strip of the hero's band woven along its foot (`stageTrim()` in `app.js`, `--trim-h`, 18 px).

Rules:
- **Teal is what you can press, a share, or money coming to you. Coral is money you owe. Red is only for errors. Gold is the dallah, the coffee and money itself:** every pot (a group's total, the expenses' total, the sum at the foot of each step of «كيف تشتغل قطّة؟») and the money highlights. Never a button, a badge or a decoration.
- **The cloth's dyes live in the threads, the band and the wheel only:** the hero's threads and band; the band's strips on the stage cards, in «خالصين» and in the sign-in card; the threads of «كيف تشتغل قطّة؟»; the wheel's rim and slices (its own Sadu red and cream). Never as a background.
- Colour never carries a meaning alone: an amount also has a sign or a word («لك», «عليك», «خالص»).
- Text keeps 4.5:1 on every background it is used on, and marks keep 3:1 (the balance threads, the intro's teal weft, the controls' edges). `tests/design-system.test.js` lists every pair.
- **Gradients are light falling on a material, never decoration:** the window light across the paper by day, the lamp's warmth at night and the shade beyond it, the light across the wool, the band's drape, the brass and the porcelain (in the drawings), the floor. No glass, no blur. Shadows are low and warm (`--shadow-sm`, `--shadow-md`, `--shadow-lg`), and each object casts a soft shadow on the paper or the floor.
- High-contrast themes (Windows) remove every background and shadow. The threads of the balances become `CanvasText`; whatever only those themes show, such as the selected tab, uses the system's `Highlight`. The rules are at the end of `styles.css`.

## Type

Two families, both self-hosted, nothing from Google or any other host (a test rejects it):

| Family | For | Files | Size |
|---|---|---|---|
| **Zain**, 400 and 700 | Every word: body, labels, buttons, figures | `fonts/zain-400-arabic.woff2`, `zain-700-arabic.woff2`, `zain-400-latin.woff2`, `zain-700-latin.woff2` | 34, 34, 21, 21 KB |
| **Kufam**, 800 | Arabic headings only: the hero, section and page titles, step titles, «خالصين», the wheel's winner | `fonts/kufam-800-arabic.woff2` | 23 KB |
| **Zain**, 800, Latin | English headings only, the same roles | `fonts/zain-800-latin.woff2` | 21 KB |
| **Kufam**, 400, figures only | The hero's figures and «404»: its ten digits | `fonts/kufam-400-figures.woff2` | 5.6 KB |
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
| The hero's figures (each thread's amount, the pot's 380, the four 95s) | Kufam 400 (its figures only) | the 95s `--fig`, 28 to 53 px |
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
- **One line: `--line`, 2 px, with round caps and joins,** for what is drawn as a line: the icons, the rules, the tabs' underline, the steps of the password reset, the wheel's rings, the threads' edges. Totals sit over a hairline of `--border-strong`, not a heavy rule. The objects of the scenes (the threads, the band, the dallah, the finjans) are painted with light instead.
- Anything you press is at least 44 px each way.

## The motifs: one home each

The objects are painted the same way everywhere: wool as twisted plies with stray hairs and a light across it, the cloth ribbed under a soft drape, brass with a highlight and a dark core, porcelain with a gold rim, all under the theme's light (the window by day, the lamp at night). Everything else (icons, the balances' threads, diagrams) is drawn with the one 2 px line.

| Motif | Its home | Nowhere else |
|---|---|---|
| A shuttle weaving «قطّة» | The intro, on an empty loom on the hero's ground; then the wordmark in the header | |
| The threads and the band: three threads of wool as long as what each one paid, woven into one band of 380, cut into four pieces of 95 | The home page's first screen | The band whole in the sign-in card; its four pieces in «كيف تشتغل قطّة؟»; an empty loom with a loose thread on the page that isn't there |
| The pour: a Saudi dallah in polished brass, rendered as a picture (a long beak curving up from the belly and opening like a bird's, a round belly with an engraved band and a window on the coffee, a waisted neck with a ring, a stepped lid, a crescent finial, a strap handle with a thumb rest), and small handleless porcelain finjans with a gold rim on a low foot; all seen from 26° above, so the coffee in a cup shows over its rim | Under the calculator's answer | |
| The band, woven (`#g-band`) | The hero | Cut to size: «خالصين»'s band, the stage cards' trim, the sign-in card's; the Sadu red and cream make the wheel's rim |
| A thread of wool | What each one paid: in the hero and in the first step of «كيف تشتغل قطّة؟»; a balance, in a group's balances and the calculator's who-paid-what | |
| The finjan, alone and still | Beside a member who is square (it shakes once: «بس، كفاية»); empty, where nothing has been poured yet (an empty state, a square group's card, «خالصين») | |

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
| The weave | First visit of the session, after a still frame (until the first picture is on the screen, then 300 ms at most) | ≈ 2 s | Once a session |
| The hero's film | Home, first screen, from 150 ms after the intro's word takes off: the three threads are pulled in from beyond the screen's edge, a name and a figure at each tip (each peeks in, gives, runs, overshoots and comes taut); the names go and the threads come down onto one line, end to end; the shuttle crosses, the band opening behind it where the threads were, a light riding it and «القطّة 380» over it; the cloth is beaten in; three snips, and the four pieces part, a name over each and 95 under it | ≈ 5.3 s | Once a visit; a tap, scrolling it away or leaving the tab finishes it |
| The pour | Under the calculator's answer | 5.25 s for two cups, 8.46 s for four, 10.45 s for eight (3.4 s for one): the coffee flows 1 s a cup, down to 0.8 s with eight | The calculator: the first answer of a visit, once typing has paused; «صبّ مرة ثانية» pours again |
| «خالصين» | A group, the first time it is seen settled | ≈ 2 s | Once a group (`gatta_stamped`) |

**The pour, step by step** (round 5.3). The dallah starts full, and its window shows the coffee. The host takes its weight (it dips a hair), lifts it, leaning back a little, and brings it over the first cup, the one on the right, as coffee is served (1.05 s with two cups, 0.6 s with eight); a wisp of steam leaves the beak. Over each cup the beak tips down: 46° when full, up to 72° nearly empty, set by what is left, and it tips a little further while it pours. As it tips, its shine stays where the room's light is: the same dallah, lit at every 8° of tilt, is laid over the picture in turn, each near its own angle (`pour.js`: `FRAME_ART`, fetched only as the calculator comes within a screen's height; weak phones, reduced motion and a pour that starts before they arrive keep the one picture). The coffee comes in a stream: clear amber, narrowing as it falls, light along its edge and running down it, wavering a little; where it lands, rings spread on the coffee, which rises to that person's share, a third of a cup for the largest. The beak starts up, the stream thins and breaks, and two drops follow; the coffee sways and settles, and a little steam rises from it (2.1 s): by day a faint warm white in two wisps, so it never reads as smoke; at night white, in four. In the window the level falls by that cup's share of the volume (`pour-core.js` measures it on the belly's real shape), its surface staying level a little behind the turning brass. The dallah comes back up a little, is carried, a hair higher, to the next cup (350 ms, down to 150 ms with eight), and pours again. After the last cup only the dregs are left (7 % of what it held); it is carried home over the cups, coming upright, and set down without a bump (0.85 s down to 0.68 s); a last wisp leaves the beak. The dallah always holds exactly what the cups get. The coffee flows for 1 s a cup up to four cups, then 0.95 s down to 0.8 s with eight, and the moves between cups tighten the most, so the whole stays under 10.5 s (`pour-core.js`: `TIMES`).

**The quiet ones:** a settled member's finjan shaking once (560 ms, once for each member while they stay square, `gatta_shook`), the threads of «كيف تشتغل قطّة؟» spun out as they come into view (600 ms, once), lists coming in (200 ms), a dialog rising and settling from a hair smaller (280 ms; it leaves at once), a tool card's arrow nudging forward under the pointer. The wheel's spin (3.8 s) is the tool itself, started by a press, and is shown at once with reduced motion.

Rules:
1. Only `transform` and `opacity` animate (plus `visibility` at the end of a keyframe). The coffee in a finjan is its surface, an ellipse drawn at the largest share that stands lower and narrower for a smaller one (the cup is a bowl: by volume); the stream and its drops move and stretch, its light slides down it and it wavers by a skew; the level in the dallah's window slides down. The theme change is a View Transition. The test rejects anything else, `stroke` and `stroke-dashoffset` included.
2. The final state is in the CSS, and animations only play towards it. Cancelled, skipped or unsupported, the page is simply finished: the hero's scene is written into the page already cut.
3. Nothing loops for more than 5 seconds except loading indicators. In a background tab everything pauses. Nothing is pinned, snapped or scrolled for the visitor.
4. No `backdrop-filter` anywhere. No sound anywhere.
5. Scripts move things with `transform`, never with the `translate`, `rotate` or `scale` properties: Chrome can't hand those properties of an SVG to the compositor, so they wait for the main thread. A test checks.
6. Inside a moment, words and figures roll, never fade: the old one goes up out of its line as the new one comes up into it, at full strength the whole way, and its line clips it (`odometer`, «خالصين»'s word and sentence, the cups' shares). A fading word is faint for a moment, and a contrast check made at that moment fails: Lighthouse checks the first screen while the hero's film plays. With reduced motion they crossfade in place instead.
7. **One running animation of a property per element.** Chrome hands only that to the compositor; a second one on the same element sends both to the page's thread, where any busy moment drops their frames. A part that moves twice gets both moves as one animation (`chain()` in the film's script), and an animation is never made while another of the same property still runs on its element (the words that rise under the intro are made as the class that ends the CSS failsafe's animation goes on). `tests/motion.test.js` checks the film.
8. **Motion starts on a picture that is on the screen.** The intro's still frame waits for the browser's paint timing, then for two steady frames, 300 ms at most after it. A brand-new browser ticks animation frames for a few hundred ms before it shows anything, and a film started on them is already moving when it is first seen (`tests/loading.test.js`). The calculator's first pour of a page does the same: at rest the coffee, the stream and its drops, the ripples and the steam are clear, so they have never been drawn, and a fresh browser would compile the graphics card's programs for them in the pour's first 0.1 to 0.2 s. So the scene draws them once first, out of sight (a thousandth of their colour, each on its own layer), the coffee at a full share: at an empty cup's level it is not drawn at all, which cost a brand-new browser's first pour three or four frames until round 5.3. It pours when the frames come steadily again, 300 ms at most (`tests/motion.test.js`). Each part the pour moves has its own layer in that still picture, and a cup's parts keep theirs to the end of the pour: a part that took its layer only as the pour began was drawn then, and one that gave it back mid-pour had what lay under it drawn again. The stream's shape is cut on a part inside it that doesn't move by itself (`.pour-body`), so the cut is drawn with the stream, not as a layer of its own (round 5.3). The dallah's tilt pictures are drawn in that still picture too, the first time a pour uses them, and again after the scene is redrawn. And a rising coffee starts just inside the rim, clear, and comes into sight as it reaches the rim: wholly behind the rim it is not drawn at all, and drawing it the moment it first showed cost the pour a frame per cup (`pour.js`: `SEEN`; `tests/pour.test.js`). And the coffee's art now comes into view only below the first screen: the finjan in the last step of «كيف تشتغل قطّة؟» and the calculator's scene. A fresh browser would compile their programs as the first scroll reached them, 0.1 to 0.3 s without a new frame. So copies of both, at rest as the first scroll meets them, are drawn once over the page at a thousandth, on a layer of their own (painted into the page at a thousandth, they would be skipped as nothing), the first time the page has been still for 300 ms after the film: never during it, and never while the visitor scrolls, taps or types. They go when the frames come steadily, 600 ms at most (`pour.js`: `warmArt`). What shows only while it pours is left to the first pour's own warm-up: drawn here too, it made this one burst longer, and a scroll that begins during it waits for its end. The copy takes no tap, click, focus or scroll (`pointer-events: none`, `inert`, `aria-hidden`). But in a brand-new browser a tap or a scroll that lands in its burst waits for the card, about a quarter of a second; on a later visit the copy is gone within 70 ms. Waiting instead until the calculator comes within a screen's height was measured and dropped: it does so as soon as the first scroll starts, and that scroll then took the burst (DECISIONS.md, round 5.2).

**With "reduce motion" on:** the intro is the still word, then a 320 ms fade; the hero is simply there, cut into its four pieces; the calculator's cups are simply poured, each to its share, and the dallah empty; «خالصين» is there with its band and its cups still; no finjan shakes; the wheel shows its result at once; the loader is a still line.

**The flat version (`html.is-lite`)**, for phones that can't keep up: the hero's threads come straight in, the shuttle carries no light, the cloth isn't beaten and there are no scissors; the cups fill together while the dallah stays where it is and its level falls; no stream, no drop, no steam, no tilt pictures (never fetched); «خالصين» only brings its strips up. Used from the start with 2 GB of memory or less, 2 cores or fewer, 4 GB together with 4 cores, or Save-Data on. On other devices frames are counted while something really moves; under 45 a second for a whole second, and the page switches for the rest of the visit (`gatta_pace` in `sessionStorage`). Frames aren't counted while the site's own scripts arrive: on the home page, index.html's loader sets `gattaStartup.busy` from the moment it adds the scripts for below the first screen until they have run and been drawn, because that work says nothing about the phone (round 5). In code: `Gatta.motion.lite()` and the event `gatta:lite`.

`Gatta.motion`: `play(el, frames, opts)`, `fade(el)`, `inView(el, fn)`, `rest(el)`, `reel(steps)`, `odometer(el, text)`, `lite()`, `watch(ms)`. Each is described in the file.

## The intro

On the hero's own ground (window light on paper by day, the lamp on the night wall in the dark theme; a test keeps the two grounds one), an empty loom: its warp of fine threads (`--loom`) and on it the faint drawing of «قطّة», the weaver's. It holds still while the page gets ready: until the browser's first picture is on the screen, then two steady frames, 300 ms at most after it. Then a shuttle weaves the word in, seven rows one after the other, right to left first as Arabic is written, then back; each pass uncovers its slice of the word and leaves a thread in one of the hero's three dyes. The word flies to the wordmark in the header, and 150 ms later the hero's threads start coming in under it.

| From the first moment of motion | What happens |
|---|---|
| Before it | The still frame: the empty loom and the faint word on the hero's ground, while the first picture is made, then 300 ms at most |
| 0 to 1.12 s | The seven rows are woven, 120 ms apart, 400 ms each; each row's thread fades once it has passed |
| 1.3 to 2.0 s | The word flies to the header and lands on the wordmark exactly (within 0.05 px, from 358 to 1920 px wide, in both languages; `gatta:intro-landing`); the header's buttons fade in; the hero's first thread starts at 1.51 s; the loom fades from 1.56 s, and taps reach the page from then |
| 1.82 to 2.52 s | The words rise in under it, 600 ms each: the title once the word has cleared its lines (1.82 s), then the lede, the buttons and the names (1.92 s). They are made as the word takes off and finish after the intro has gone (2.04 s); a tap on the hero shows them at once, and when the intro is skipped they are simply there as its layer fades |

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

- **First screen: «الشريط».** The headline «نجمع القطّة سوا، ونقسمها بالعدل.» runs across the top. Under it, as wide as the page's text, the band of 380 cut into four pieces of 95: a name over each (أنت، الثاني، الثالث، الرابع until the visitor picks «شباب» or «بنات»; the names roll in, `app.js`) and 95 under it. The film tells how it got there (Motion). Then the lede, «احسبها الحين» and «كيف تشتغل قطّة؟». The band spans the text column less one and a half gaps on each side (`--m`), so the pieces' outer edges line up with the title's at every width; it is 34 px tall on a phone, 50 px from 641 px wide and 56 px from 1000 px. On a phone the title, the scene, the lede and the main button fill the first screen. It is all CSS, so nothing moves once the page is drawn. The ground: by day two bars of window light cross the paper, warm in the top corner and in shade in the far one; at night the lamp lights the band and the edges fall into shadow.
- **«كيف تشتغل قطّة؟».** Three sheets of paper, «نجمع»، «نقسم»، «نصفّي», each a sentence and a drawing in the hero's objects with its sum at the foot over a hairline: what each one paid as a thread of wool in its own dye, as long as their part of the biggest (the pot, 380, in gold); the band's four pieces of the same cloth, a name over each (قطّة كل واحد 95); the three transfers, all to «أنت», and the finjan with «خالصين.». On a wide screen the sheets line up row by row (subgrid). `tests/story.test.js` checks every figure against the calculator and `hero.js`'s `DINNER`, each number with the right person.
- **The calculator.** See below.
- **The tools.** Four cards on the paper's grain, each icon on a round plate of the teal's quiet ground, and a forward arrow at the foot.

## The calculator

The form is a paper card. The answer is the pour, then the words under it: the words carry everything, the cups show it.

- **Equal split:** «قطّة كل واحد 95.00 ر.س» in teal, the bill under it. With a tip, the bill, the tip and the total as rows, then what each share holds. Rounding says what it collects and the difference. «ابدأ من جديد» is a quiet word at the foot of the form.
- **Who paid what:** one row a person with their balance and a thread as long as it, teal if they get money back, coral if they owe; the names that are square under it with a still finjan; then who pays whom in short lines.
- **The pour** (see Motion): one finjan a person, each with the person's name over their amount («نور» over «95 ر.س»): the name typed in «مين دفع كم» (as the calculator shows it: a second «نور» is «نور (2)»), or the cup's own, «أنت» and then «الثاني، الثالث… الثامن», or the «شباب | بنات» names once picked (`app.js`: `CUP_NAMES`); «قسمة بالتساوي» has no names to type, so its cups have their own. Every cup ends at the same level when the split is equal. With «مو بالتساوي» each cup holds its own share in proportion, the largest at a third of the cup, by volume, as a host serves it: a finjan is never filled. It plays by itself once a visit (`gattaPoured` in `sessionStorage`), for the first answer, when typing has paused for 650 ms and the cups are on screen, and a tap finishes it at once. Later answers change the cups in place: the coffee glides to its new level and the shares that changed roll in, 400 ms at most. «صبّ مرة ثانية» fills the dallah and pours again. Eight cups at most; more people are «+N». Labels are measured: in one line under the cups while they fit; then a size smaller (14 px); then every other one a line lower, with two cups' room each; then a size smaller again; then the amounts without «ر.س». Crowded labels move apart as little as they can, in order, never more than 0.4 of a cup's step from their cup, and may use the room beside the scene on a wide screen (`pour-core.js`: `spread`). A name longer than its room ends in «…», the whole name in its `title`. The scene is a picture (`aria-hidden`); the answer says every name with its amount to a screen reader («قطّة كل واحد: نور 95.00 ر.س، …», «و{n} غيرهم» past eight), and the words say everything.
- On phones the answer comes under the form. From 900 px it stands beside the form, the pour at its top, and stays in view.

## Inside the app

- **Dashboard:** your balance on a stage card: «لك» on teal or «عليك» on coral as a chip, the figure large, what is owed to you and what you owe under it. Then the groups as paper cards, each with «لك» or «عليك» over a bigger figure (and «خالص» beside an empty finjan), then the tools in two labelled groups and the calculator.
- **A group:** its top is a stage card: the name (display face), what it has spent in gold, how many expenses, and its people as a row of initials (six, four on a phone) with how many in all. The back link is a plain link. Everything under the tabs is calm paper; the tabs fade at the edge that scrolls.
- **Balances:** two short lists, «لهم» and «عليهم». Each row is a name, an amount (teal if they get it, coral if they owe it) and a thread whose length is the balance against the largest one. Whoever is square is listed under it with the finjan. Who pays whom follows in short lines, from → to, the amount.
- **«مين يحوّل لمين»:** one row a transfer: from → to, the amount, «سجّل التحويل». Your own is the filled button. The confirm dialog shows the transfer on a small stage card, its amount in the colour of its row (coral if you pay, green if it comes to you).
- **«خالصين»:** when every balance is truly zero, a card in the theme's light (daylight by day, the lamp at night): the hero's band across it, an empty finjan on the floor for each member (eight at most, then «+N»), and the word under them. The first time: the light comes up, the band's strips are woven in from either side, the cups rise, the word and then the sentence roll up into their lines, and the cups give the guest's shake one after the other. After that, and with reduced motion, it is simply there. A group without expenses is new, not settled: it gets the empty state instead.
- **Dialogs:** a sheet of paper with its grain, its title in the display face; an amount being typed is the form's big figure (`.input-money`), and the field in focus wears a soft halo of the teal's quiet ground.
- A page that opens puts the focus on its title, the only `h1` in view. A refresh or a change of language draws the page again without replaying anything.

## The wheel («فكّنا من الحيرة»)

- **The pick is fair:** the winner is drawn first with `crypto.getRandomValues` (no modulo bias) and the spin only shows it. «لفّها مرة ثانية» and «استبعد هذا ولفّ» are both kept. Space or Enter spins; the result is announced (`aria-live`).
- **Twelve colours** from the Sadu and the brand: teal, cream, gold, madder red, sky, coral, charcoal, blush, sea green, indigo, sage, cornflower. Each slice has its own colour; a slice's neighbours are never of the same tier (deep, middle, pale), the last and the first included. Words are paper on the deep tier and ink on the others: at least 6.0:1 in light, 5.4:1 in dark. Dark mode has its own twelve. `tests/wheel.test.js` checks the order.
- **Frame:** a woven rim: a band of madder red with cream weft in two staggered rows, like a Sadu edge, between two 2 px ink rings. A paper hub with a teal dot. **Pointer:** an ink wedge at the top. **Winner:** the picked slice keeps its colour and is outlined in the one 2 px ink line (so a pale one still stands out); the others step back to one neutral (`--surface-2`) and their names turn to `--text-muted`; the card shows the name large in the display face, over a short woven thread in the winner's colour.
- Labels are never upside down in either language. With reduced motion the result is shown at once.

## Signing in and the password reset

- Beside the form (on top on phones) is a corner of the hero's ground (window light by day, the lamp at night): the wordmark with GATTA and its line, on the grain, and at its foot the hero's band, whole, as a group's money is before it is shared out (on a phone only the band, as a strip under the wordmark). From 860 px it stands beside the form. The title is in the display face.
- The demo account is an invitation on the teal's quiet ground. Login and register are one segmented control.
- The reset's three steps are joined by one 2 px line, teal as far as you have got. The code is six boxes. Every password can be shown with the same eye button.

## Nothing here, not found, not loaded

| State | Picture | What it offers |
|---|---|---|
| Nothing yet | An empty finjan: the coffee not poured yet | The first step, as a button, when there is one |
| No such page, or a group you can't open | An empty loom: the warp between two beams, and one loose thread of teal wool hanging from it, over «404» and «القطّة فاضية…» | One way back |
| It didn't load | Words only | What to check, and «جرّب مرة ثانية» |
| Loading | The shape of what is coming (`.skeleton`), or a 2 px line that runs | Nothing to press |

`404.html` is the lost page for addresses the server doesn't know. Its addresses all start with a slash. Change a token, a rule, a word or a drawing it copies (the loom, and the tokens it is drawn with), and the test asks for the copy too.

## Arabic first

- Logical properties everywhere (`margin-inline-start`, `inset-inline-end`, `text-align: start`). The test rejects left and right margins, paddings, borders, alignment and floats, except in the password fields, which are always left to right, and the wheel's labels, which lie in a turned slice. The pour's scene is a picture laid out left to right in its own coordinates, the same in both languages. The hero follows the reading direction: the threads come in from the screen's start edge (the right in Arabic), and «أنت»'s piece is at the start.
- The intro's shuttle starts from the right, and the dallah pours the right-hand cup first, in both languages.
- Changing the language lays out every word again; what is on screen goes first.
- The page is served in Arabic. The first screen also carries its English (`data-en`), so it is right before `app.js` runs; a test keeps both the same as the translations.
- Decorative pictures are `aria-hidden`. The same facts are always in real text next to them.
