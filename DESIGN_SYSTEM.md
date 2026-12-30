# قطّة / Gatta: design system

Direction **G + H «السدو والقهوة»** (round 4). Two Saudi gestures tell the one story the app is about: **weaving is gathering the money, pouring is sharing it fairly.** A faint modern Sadu grid holds the landing page together; what each person paid is a thread, the threads are woven into one band (the pot) and the band is cut into equal pieces (the shares). In the calculator a dallah pours one finjan a person, every cup to the same level. The reasons for each choice are in [DECISIONS.md](DECISIONS.md) (round 4), what was taken out of L to get here is in [REDUCTION.md](REDUCTION.md), and how it should feel and sound is in [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md).

Three rules hold the whole system together:

1. **One motif a screen, besides the type.** Each idea has one home (table below). If a screen feels busy, take something away.
2. **Three signature moments:** the intro's weave, the loom on the home page and the pour in the calculator. Everything else that moves is quick and quiet: 600 ms at most for each part.
3. **Calm inside the app.** Signed in, surfaces are paper, teal is the accent, gold is money. The warp shows only on the landing page and at the top of a group, and fades out before the content starts.

## Where things are

| File | What it holds |
|---|---|
| `index.html`, first `<style>` | **All tokens**, the eight font faces, the header, buttons, the warp, and the whole first screen: the intro and the loom |
| `index.html`, top of `<body>` | The shared drawings, reused with `<use href="#g-…">`: the wordmark, the dallah, the finjan, the Sadu pattern, the icons |
| `index.html`, scripts | Before the first paint: theme, language, whether the intro plays. Just after `<body>`: the intro itself |
| `hero.js` | The loom (the home page's first screen) |
| `pour.js` | The pour (`Gatta.pour`), under the calculator's answer |
| `scenes.css` | Everything that moves below the first screen: rolling numbers, "how it works", the pour, «خالصين», the finjan |
| `motion.js` | The motion system (`Gatta.motion`) |
| `styles.css` | Shared components and the signed-in screens, with a group's balances (`.tally`) |
| `quick-calc.css`, `hub.css`, `group-tools.css`, `forgot-password.css` | The calculator; the home's tools, the personal tools and the wheel; polls and the checklist; the password reset |
| `wheel.js` | «فكّنا من الحيرة»: the fair pick and the wheel |
| `404.html` | The page for a wrong address. It stands on its own, so it holds copies of what it needs |
| `tests/design-system.test.js`, `static-copy.test.js`, `not-found.test.js`, `story.test.js`, `wheel.test.js`, `quick-calc.test.js`, `loading.test.js` | The rules below and the sums, checked |

There is no build step. After changing any CSS, JS or font file, run `php tools/stamp.php` so browsers fetch the new one.

## Colour

Tokens have a light and a dark value (`:root` and `:root[data-theme="dark"]`). Use the token, never the hex.

| Role | Token | Light | Dark |
|---|---|---|---|
| Page, warm paper | `--bg` | `#f6f0e4` | `#15120e` |
| Card, raised paper | `--surface` | `#fffcf5` | `#1d1914` |
| Quiet panels, tabs | `--surface-2`, `--surface-hover` | `#ede4d2`, `#e6dcc8` | `#26201a`, `#2e271f` |
| Text, charcoal | `--text`, `--text-muted`, `--text-faint` | `#1f1a14`, `#5c5244`, `#675d4e` | `#f3ebdd`, `#b9ad99`, `#a89d8a` |
| Lines | `--border`, `--border-strong`, `--field-border` (a field's edge) | `#e0d5c0`, `#cdbfa5`, `#8c8170` | `#322b23`, `#4a4034`, `#85796a` |
| The warp | `--warp` | `#dccfb6` | `#332a21` |
| Press it | `--accent-solid` with `--on-accent` | `#0b6e5f` with `#fbf7ee` | `#46cdb7` with `#0e1a17` |
| Teal words, teal marks | `--accent-text`, `--accent`, `--accent-soft` | `#095e51`, `#0b6e5f`, `#dceae2` | `#5fd6c1`, `#46cdb7`, `#14302a` |
| Money coming to you | `--positive`, `--positive-solid` (its thread), `--positive-soft` | `#095e51`, `#0e7c6b`, `#dceae2` | `#5fd6c1`, `#2db29c`, `#14302a` |
| Money you owe (the one coral) | `--owe`, `--owe-solid` (its thread), `--owe-soft` | `#b23f27`, `#d65a3a`, `#f7e2d8` | `#ff8d73`, `#f07a5e`, `#3a231c` |
| Errors only | `--negative`, `--negative-soft` | `#a3233b`, `#fbe3e6` | `#ff8fa3`, `#3a1c24` |
| Gold: the dallah's line, money marks | `--gold` | `#a2752b` | `#e2b45c` |
| The coffee | `--coffee` | `#d6a54e` | `#c99b46` |
| Gold words (a pot's total) | `--gold-text` | `#7a4e0a` | `#e9bb5c` |
| The loom's threads | `--thread-1`, `--thread-2`, `--thread-3` | `#0b6e5f`, `#d29a33`, `#a23a2a` | `#2db29c`, `#e0ae4e`, `#d8634c` |
| The Sadu dyes | `--sadu-red`, `--sadu-ink`, `--sadu-cream` | `#9a3626`, `#2a2420`, `#efe3c8` | `#b9473a`, `#0d0b08`, `#e6d8bb` |
| Where the warp crosses a thread | `--tick` | paper at 50 % | the night at 42 % |
| The wordmark | `--wordmark` | `#08806f` | `#4fcbb3` |
| Focus ring | `--focus` | `#1f1a14` | `#f3ebdd` |

Rules:
- **Teal is what you can press, a share, or money coming to you. Coral is money you owe. Red is only for errors. Gold is the dallah, the coffee and money itself** (a pot's total, the money highlights): never a button, a badge or a decoration.
- **The Sadu dyes (madder red, black, cream) live in three places only:** the woven band («خالصين» and the loom's threads), the warp, and the wheel's rim and slices. Softly, never as a background.
- Colour never carries a meaning alone: an amount also has a sign or a word («لك», «عليك», «خالص»).
- Text keeps 4.5:1 on every background it is used on, and marks keep 3:1 (the dallah's gold line, the balance threads, the warp's teal weft in the intro). `tests/design-system.test.js` lists every pair.
- No gradients, no glass, no blur. Shadows are low and warm (`--shadow-sm`, `--shadow-md`, `--shadow-lg`). The only gradients in the CSS are the warp's hairlines and the masks that fade it out.
- High-contrast themes (Windows) remove every background and shadow. The threads of the balances become `CanvasText`; whatever only those themes show, such as the selected tab, uses the system's `Highlight`. The rules are at the end of `styles.css`.

## Type

Two families, both self-hosted, nothing from Google or any other host (a test rejects it):

| Family | For | Files | Size |
|---|---|---|---|
| **Zain**, 400 and 700 | Every word: body, labels, buttons, figures | `fonts/zain-400-arabic.woff2`, `zain-700-arabic.woff2`, `zain-400-latin.woff2`, `zain-700-latin.woff2` | 34, 34, 21, 21 KB |
| **Kufam**, 700 | Big headings only: the hero, section and page titles, step titles, «خالصين», the wheel's winner | `fonts/kufam-700-arabic.woff2`, `kufam-700-latin.woff2` | 23, 18 KB |
| **Kufam**, 400, figures only | The empty figure («0», «404»): its ten digits | `fonts/kufam-400-figures.woff2` | 5.6 KB |
| **Zain** bold, declared at 701 | The language switch's one word: «عربي» and «EN» only | `fonts/zain-toggle-arabic.woff2`, `zain-toggle-latin.woff2` | 4.4, 2.5 KB |

`--font` puts the page's language first (`'Zain Arabic', 'Zain Latin', …` in Arabic, the other way round in English), so an Arabic page downloads no Latin file until there is Latin text on it. Each `unicode-range` declares exactly what its file holds: `tests/fonts.test.js` reads the files and checks it. A first visit preloads its language's three files (Zain 400 and 700, Kufam 700): 92 KB in Arabic, 60 KB in English; the test keeps that under 95 KB.

Kufam's Arabic file holds the letters Saudi Arabic uses (with پ چ ڤ گ ک ی, for names), the digits and the punctuation. A letter it lacks in a group's name comes from Zain, already loaded.

Zain has two weights, so 500 shows as 400 and 600 or 800 as 700: write 400 or 700. The one exception is the language switch, at 701: that weight picks two small cuts of Zain's bold, the same letters with their hinting, that hold only «عربي» and «EN», so the switch never makes a page fetch the other language's whole bold file for one word. Nothing else may use 701.

| Use | Face, weight | Size token |
|---|---|---|
| The hero's headline | Kufam 700 | `--fs-display` (36 px on a phone, 80 px at most) |
| "How it works", the calculator's and the tools' titles | Kufam 700 | `--fs-head-lg` (28 to 52 px) |
| Page titles, a group's name, the wheel's winner | Kufam 700 | `--fs-head-md` (26 to 44 px) |
| Step titles, the sign-in and reset titles | Kufam 700 | `--fs-head-sm` (22 to 30 px) |
| «خالصين» | Kufam 700 | `--fs-figure` |
| Big figures (the net, a share, the pot) | Zain 700 | `--fs-figure`, `--fs-4xl` |
| Body | Zain 400 | `--fs-md` |
| Labels, buttons, amounts in rows | Zain 700 | `--fs-sm` to `--fs-xl` |
| The empty figure («0», «404») | Kufam 400 (its figures only) | `--fs-4xl`, larger on the lost page |

- Arabic is never letter-spaced. Uppercase and tracking are for short Latin labels only.
- Figures are tabular (`font-variant-numeric: tabular-nums`), so amounts line up.
- An amount never wraps away from its currency (a no-break space, `&nbsp;` or `\u00a0`).
- In a figure the number leads and the currency steps back (`.amt-cur`: half the size at most, regular weight, in `--text-muted` beside a coloured number): the dashboard, a group's total and balances, the calculator's answer.
- No word alone on a last line. Headings balance their lines (`text-wrap: balance`, on every `h1` to `h4` and the classes that act as headings); every other text is `text-wrap: pretty` (set on `body`). Where neither can help, a three-word title on two lines, the last two words are tied with a no-break space («مين بيجيب\u00a0وش؟»), so the first word goes down alone, never the last.
- Kufam's headings have their own steps (`--fs-head-lg`, `-md`, `-sm`): Kufam is wide and big for its size, and Zain's figures keep `--fs-2xl` to `--fs-4xl`. On a 360 px phone every title the site writes fits on one line, and the hero on two.
- Body text is 18 px (`--fs-md`), secondary text 16 px (`--fs-sm`); 14 px (`--fs-xs`) is for labels of a word or two, never a sentence. A currency beside a figure is never under 13 px.
- The wordmark is drawn (`#g-word`, `#g-gatta`), never typed, so it is right before any font loads. It is unchanged since round 2, and so is the app mark.

## Space, corners, line

- Space: `--space-1` to `--space-8` (4, 8, 12, 16, 24, 32, 48, 64 px). Page width `--page` 1200 px, side padding `--pad`.
- **The grid:** `--cols`, 6 columns, 12 from 900 px. The warp draws a hairline at every column edge, and the hero and the calculator sit on the same columns.
- Corners: small and square, like weaving. `--radius-control` 4 (buttons, fields), `--radius-sm` 4, `--radius-md` 6 (chips, small panels), `--radius-lg` 8 (cards and dialogs), `--radius-xs` 2 for threads and small marks. Nothing is rounder than 8, except pills (`--radius-full`).
- **One line: `--line`, 2 px, with round caps and joins.** The dallah, the finjans, the stream, the ground under the cups, the Sadu teeth, the loom's edges, the rules over the steps and the figures, the wheel's rings, the tabs' underline and the steps of the password reset all use it.
- Anything you press is at least 44 px each way.

## The motifs: one home each

Every motif is drawn with the same 2 px line, flat fills and 2 px corners, so the threads, the Sadu, the dallah and the finjans look made by the same hand.

| Motif | From | Its home | Nowhere else |
|---|---|---|---|
| The warp: one hairline at every column edge | G | Under the landing page (the hero, then "how it works", fading out) and the top of a group, fading out under its name | Never inside cards, never on signed-in pages below the header |
| A shuttle weaving «قطّة» | G | The intro, then the wordmark in the header | |
| The loom: threads, one band, equal pieces | G | The home page's first screen | |
| The dallah and the finjans pouring: a Gulf dallah (a pear body with a gentle waist, a stepped neck, the beak leaving the upper body as a crescent, a rounded-cone lid with a bead, a bud and a crescent, the handle from under the rim to the belly; the body and the beak are one outline) and small handleless finjans with a turned-out lip on a low foot | H | Under the calculator's answer | |
| The Sadu band, woven | G | «خالصين», when a group is settled; its dyes also make the wheel's rim | |
| The finjan, alone and still | H | Beside a member who is square (it shakes once: «بس، كفاية») | |
| A thread a balance | G | A group's balances and the calculator's who-paid-what | |

## Motion

| Token | Time | For |
|---|---|---|
| `--t-micro` | 120 ms | press, hover |
| `--t-ui` | 200 ms | everything on signed-in screens, the theme change |
| `--t-scene` | 400 ms | a part of a scene |
| `--t-arc` | 600 ms | the longest any part may take outside the three signature moments |

Curves: `--ease-out` (arriving), `--ease-in-out` (travelling), `--ease-fall` (dropping).

**The three signature moments**

| Moment | Where | Length | Plays |
|---|---|---|---|
| The weave | First visit of the session | ≈ 2.2 s | Once a session |
| The loom | Home, first screen | ≈ 3.3 s | Once a visit, while on screen |
| The pour | Under the calculator's answer | ≈ 3.7 s (four cups) | The first answer of a visit, once typing has paused; and «صبّ مرة ثانية» |

**The quiet ones:** «خالصين» (the band's pieces close up in 560 ms, then the empty finjans shake together, 560 ms: about 1.3 s in all, once a group, `gatta_stamped`), a settled member's finjan shaking once (560 ms, once for each member while they stay square, `gatta_shook`), lists coming in (200 ms), a dialog rising (200 ms over a 120 ms dimming). The wheel's spin (3.8 s) is the tool itself, started by a press, and is shown at once with reduced motion.

Rules:
1. Only `transform` and `opacity` animate (plus `visibility` at the end of a keyframe). The coffee rises by a sliding window (the cup's box moves down while the coffee inside moves up), never by scaling. The theme change is a View Transition. The test rejects anything else, `stroke` and `stroke-dashoffset` included.
2. The final state is in the CSS, and animations only play towards it. Cancelled, skipped or unsupported, the page is simply finished.
3. Nothing loops for more than 5 seconds except loading indicators. In a background tab everything pauses. Nothing is pinned, snapped or scrolled for the visitor.
4. No `backdrop-filter` anywhere. No sound anywhere.
5. Scripts move things with `transform`, never with the `translate`, `rotate` or `scale` properties: Chrome can't hand those properties of an SVG to the compositor, so they wait for the main thread. A test checks.
6. Inside a moment, words and figures roll, never fade: the old one goes up out of its line as the new one comes up into it, at full strength the whole way, and its line clips it (`odometer`, the loom's figures and notes, the cups' shares). A fading word is faint for a moment, and a contrast check made at that moment fails: Lighthouse checks the first screen while the loom plays. With reduced motion they crossfade in place instead.

**With "reduce motion" on:** the intro is the still word, then a 320 ms fade; the loom shows what each one paid, then the finished pieces, without anything moving; the cups are simply full; «خالصين» shows its band already joined and the cups still; no finjan shakes; the wheel shows its result at once; the loader is a still line.

**The flat version (`html.is-lite`)**, for phones that can't keep up: the loom crossfades from the threads to the pieces (its figures still roll), and the cups fill together while the dallah stays where it is. Used from the start with 2 GB of memory or less, 2 cores or fewer, 4 GB together with 4 cores, or Save-Data on. On other devices frames are counted while something really moves; under 45 a second for a whole second, and the page switches for the rest of the visit (`gatta_pace` in `sessionStorage`). In code: `Gatta.motion.lite()` and the event `gatta:lite`.

`Gatta.motion`: `play(el, frames, opts)`, `fade(el)`, `inView(el, fn)`, `rest(el)`, `reel(steps)`, `odometer(el, text)`, `lite()`, `watch(ms)`. Each is described in the file.

## The intro

On the warp, «قطّة» is hidden under seven rows of wool. A shuttle crosses the rows one after the other, right to left first as Arabic is written, then back, and leaves a teal thread where the wool was: the word is woven in. Then the word flies to the wordmark in the header and the page rises in under it, on the same warp.

| Time | What happens |
|---|---|
| 0 to 0.42 s | The warp fades in |
| 0.18 to 1.3 s | The seven rows are woven, 120 ms apart, 400 ms each; each row's thread fades once it has passed |
| 1.42 to 2.12 s | The word flies to the header; the wool fades from 1.68 s and taps reach the page from then |

| Case | What happens |
|---|---|
| Skipped (tap or click anywhere, Esc, Enter, Space, Tab) | The layer fades in 200 ms. The click that follows a skipping tap is caught, so nothing under it is pressed; Tab goes on into the page. |
| Reduced motion | The word, still, for 0.9 s, then a 320 ms fade. |
| Same session again | No intro. |
| No Web Animations, or the intro's animations fail | The page shows at once. |
| The intro's script never runs | The first script in the page settles everything at 5.6 s (classes, layer, the `gatta:intro-settled` event), so the loom and the guest sign-in prompt still start. |
| Anything hangs | The script ends it at 5.4 s, and the CSS hides the layer and takes it out of reach of every tap at 5.5 s whatever happens. The page under it has the same safety net, so it can never stay hidden or blocked. |

The intro is in `index.html` itself (drawings, styles and a short script). It loads nothing. Every row is an HTML box moved by `transform`, so the compositor weaves even while the page loads underneath.

## The home page

- **First screen: the loom.** The headline «نجمع القطّة سوا، ونقسمها بالعدل.», then four names and what each paid as threads: you («أنت») 240, then three friends 80, 60 and nothing (نور، جود، ريان until the visitor picks «شباب» or «بنات» under the loom: the names roll in, `app.js`). The threads slide into one band, the pot of 380 in gold, and the band is cut into four equal pieces, 95 each in teal, a piece of your thread for everyone and the two friends' threads in the last two (`hero.js`). Where the warp crosses a thread there are small ticks, so it reads as woven. The finished loom is in `index.html`, so it reads the same without the script.
- **How it works.** «كيف تشتغل قطّة؟» in the display face, and three steps, «نجمع»، «نحسب»، «نسوّي», each under a 2 px rule: the same dinner in words. The warp runs on from the hero and fades out before the calculator. `tests/story.test.js` keeps the loom's `DINNER` and the sentences in step.
- **The calculator.** See below.
- **The tools.** Four cards, paper, one icon each.

## The calculator

The form is a paper card. The answer is the pour, then the words under it: the words carry everything, the cups show it.

- **Equal split:** «كل واحد يدفع 95.00 ر.س» in teal, the bill under it. With a tip, the bill, the tip and the total as rows, then what each share holds. Rounding says what it collects and the difference.
- **Who paid what:** one row a person with their balance and a thread as long as it, teal if they get money back, coral if they owe; the names that are square under it with a still finjan; then who pays whom in short lines.
- **The pour:** a Gulf dallah in one gold line, held by its handle, serves one finjan a person, the first on the right as coffee is served. Over each cup it turns about the handle until the beak points down; a thin stream falls behind the rim, the coffee rises to that person's share and settles, and the stream thins and stops as the dallah straightens. It is carried a little higher to the next guest, and at the end it is carried back above its place and set down. Every cup ends at the same level when the split is equal, with its share under it (and the person's name, in the second mode). With «مو بالتساوي» each cup holds its own share, the largest at two thirds. It plays by itself once a visit (`gattaPoured` in `sessionStorage`), for the first answer, when typing has paused for 650 ms and the cups are on screen: about 3.7 s, and a tap on it finishes it at once. Later answers change the cups in place: the coffee glides to its new level and the shares that changed roll in, 400 ms at most. «صبّ مرة ثانية» pours again. Eight cups at most; more people are «+N». Labels are measured: names too wide for their cups give way first and the shares stay; shares too wide as well (eight cups on a phone) are left to the words. A finjan is never filled to the brim: two thirds is a full one. The scene is a picture (`aria-hidden`); the words say everything.
- On phones the answer comes under the form. From 900 px it stands beside the form, the pour at its top, and stays in view.

## Inside the app

- **Dashboard:** the net figure large, what is owed to you and what you owe under it, then the groups as plain cards, then the tools in two labelled groups and the calculator.
- **A group:** its top on the warp, fading out under the name (display face) and a 2 px rule over the counts and the total in gold. The back link is a plain link. Everything under the tabs is calm, plain paper.
- **Balances:** two short lists, «لهم» and «عليهم». Each row is a name, an amount (teal if they get it, coral if they owe it) and a thread whose length is the balance against the largest one. Whoever is square is listed under it with the finjan. Who pays whom follows in short lines, from → to, the amount.
- **«مين يحوّل لمين»:** one row a transfer: from → to, the amount, «سجّل التحويل». Your own is the filled button. The confirm dialog shows the transfer large on a quiet panel.
- **«خالصين»:** when every balance is truly zero, the band's pieces, one a member (2 to 8), close up into one Sadu band, then the empty finjans on them shake once together; the words under it stay still. Once a group; after that, and with reduced motion, the band is simply there. A group without expenses is new, not settled: it gets the empty state instead.
- A page that opens puts the focus on its title, the only `h1` in view. A refresh or a change of language draws the page again without replaying anything.

## The wheel («فكّنا من الحيرة»)

- **The pick is fair:** the winner is drawn first with `crypto.getRandomValues` (no modulo bias) and the spin only shows it. «لفّها مرة ثانية» and «استبعد هذا ولفّ» are both kept. Space or Enter spins; the result is announced (`aria-live`).
- **Twelve colours** from the Sadu and the brand: teal, cream, gold, madder red, sky, coral, charcoal, blush, sea green, indigo, sage, cornflower. Each slice has its own colour; a slice's neighbours are never of the same tier (deep, middle, pale), the last and the first included. Words are paper on the deep tier and ink on the others: at least 6.0:1 in light, 5.4:1 in dark. Dark mode has its own twelve. `tests/wheel.test.js` checks the order.
- **Frame:** a woven rim: a band of madder red with cream weft in two staggered rows, like a Sadu edge, between two 2 px ink rings. A paper hub with a teal dot. **Pointer:** an ink wedge at the top. **Winner:** the picked slice keeps its colour and is outlined in the one 2 px ink line (so a pale one still stands out); the others step back to one neutral (`--surface-2`) and their names turn to `--text-muted`; the card shows the name large in the display face, over a short woven thread in the winner's colour.
- Labels are never upside down in either language. With reduced motion the result is shown at once.

## Signing in and the password reset

- The dialog's head is the wordmark and its line on a quiet panel, separated from the form by one 2 px line; on phones it is on top, from 860 px beside the form. The title is in the display face.
- The demo account is a plain button. Login and register are one segmented control.
- The reset's three steps are joined by one 2 px line, teal as far as you have got. The code is six boxes. Every password can be shown with the same eye button.

## Nothing here, not found, not loaded

| State | Picture | What it offers |
|---|---|---|
| Nothing yet | The figure «0», in the display face's lightest weight | The first step, as a button, when there is one |
| No such page, or a group you can't open | «404», large and light | One way back |
| It didn't load | Words only | What to check, and «جرّب مرة ثانية» |
| Loading | The shape of what is coming (`.skeleton`), or a 2 px line that runs | Nothing to press |

`404.html` is the lost page for addresses the server doesn't know. Its addresses all start with a slash. Change a token, a rule, a word or a drawing it copies, and the test asks for the copy too.

## Arabic first

- Logical properties everywhere (`margin-inline-start`, `inset-inline-end`, `text-align: start`). The test rejects left and right margins, paddings, borders, alignment and floats, except in the password fields, which are always left to right, and the wheel's labels, which lie in a turned slice. The drawings (the pour, the band) are pictures laid out left to right in their own coordinates, the same in both languages.
- The intro's shuttle starts from the right, and the dallah pours the right-hand cup first, in both languages.
- Changing the language lays out every word again; what is on screen goes first.
- The page is served in Arabic. The first screen also carries its English (`data-en`), so it is right before `app.js` runs; a test keeps both the same as the translations.
- Decorative pictures are `aria-hidden`. The same facts are always in real text next to them.
