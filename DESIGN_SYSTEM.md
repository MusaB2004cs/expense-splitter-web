# قطّة / Gatta: design system

Direction **L «الخلاصة»** (round 3). One brand, drawn by one hand: the letters of «قطّة» on the brand teal, gold only where there is money, warm paper everywhere else. The reasons for each choice are in [DECISIONS.md](DECISIONS.md) (round 3, L), and what was taken out to get here is in [REDUCTION.md](REDUCTION.md). How it should feel and sound is in [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md).

Three rules hold the whole system together:

1. **One motif a screen, besides the type.** Each idea has one home (table below). If a screen feels busy, take something away.
2. **Three signature moments.** The intro, the hero sum and «خالصين». Everything else that moves is quick and quiet: 600 ms at most.
3. **Calm inside the app.** Signed in, surfaces are paper and bone, teal is the accent, gold is money. The teal field is only the first screen of the home page and the top of a group.

## Where things are

| File | What it holds |
|---|---|
| `index.html`, first `<style>` | **All tokens**, the two font faces, the header, buttons, and the whole first screen: intro, hero, the parapet edge |
| `index.html`, top of `<body>` | The shared drawings, reused with `<use href="#g-…">`: the wordmark, the intro's letters, the finjan, the Sadu tile, the icons |
| `index.html`, scripts | Before the first paint: theme, language, whether the intro plays. Just after `<body>`: the intro itself |
| `hero.js` | The hero sum |
| `story.js` | "How it works": the bars settling on the gold line |
| `cards.js` | The calculator's hand of cards (`Gatta.cards`) |
| `scenes.css` | Everything that moves below the first screen: rolling numbers, the bars, the cards, «خالصين», the finjan |
| `motion.js` | The motion system (`Gatta.motion`) |
| `styles.css` | Shared components and the signed-in screens |
| `quick-calc.css`, `hub.css`, `group-tools.css`, `forgot-password.css` | The calculator; the home's tools, the personal tools and the wheel; polls and the checklist; the password reset |
| `wheel.js` | «فكّنا من الحيرة»: the fair pick and the wheel |
| `404.html` | The page for a wrong address. It stands on its own, so it holds copies of what it needs |
| `tests/design-system.test.js`, `static-copy.test.js`, `not-found.test.js`, `story.test.js`, `wheel.test.js` | The rules below, checked |

There is no build step. After changing any CSS, JS or font file, run `php tools/stamp.php` so browsers fetch the new one.

## Colour

Tokens have a light and a dark value (`:root` and `:root[data-theme="dark"]`). Use the token, never the hex.

| Role | Token | Light | Dark |
|---|---|---|---|
| Page | `--bg` | `#f4efe4` warm paper | `#0d1211` |
| Card, raised paper | `--surface` | `#fffdf8` | `#141a18` |
| Bone (quiet panels, tabs) | `--surface-2`, `--surface-hover` | `#ede6d8`, `#e6decd` | `#1b2320`, `#222b28` |
| Text | `--text`, `--text-muted`, `--text-faint` | `#15201d`, `#4f5b57`, `#5a6560` | `#f1ece1`, `#a7b0ac`, `#949e99` |
| Lines | `--border`, `--border-strong`, `--field-border` | `#e0d8c8`, `#cbbfa8`, `#857c6b` | `#232c29`, `#36423e`, `#6e7a75` |
| The teal field | `--field` with `--on-field`, `--on-field-2` | `#0b5e52` with `#f4efe4`, `#bcd5cd` | `#0a3d36` with `#f1ece1`, `#a9c9c0` |
| Press it | `--accent-solid` with `--on-accent` | `#0b5e52` | `#4fcbb3` |
| Teal words, teal marks | `--accent-text`, `--accent`, `--accent-soft` | `#0a5a4e`, `#0b6e5f`, `#dcebe5` | `#4fcbb3`, `#3fb9a3`, `#12332d` |
| Money coming to you | `--positive`, `--positive-soft` | `#0a5a4e`, `#dcebe5` | `#4fcbb3`, `#12332d` |
| Money you owe (the one coral) | `--owe`, `--owe-soft`, `--owe-solid` | `#b23f27`, `#f8e3da`, `#e06a4c` | `#ff8d73`, `#3a231c`, `#f07a5e` |
| Errors only | `--negative`, `--negative-soft` | `#a3233b`, `#fbe3e6` | `#ff8fa3`, `#3a1c24` |
| Money itself | `--gold`, `--gold-text` | `#e7b243`, `#7a4e0a` | `#e7b243`, `#e7b243` |
| The wordmark | `--wordmark` | `#08806f` | `#4fcbb3` |
| Focus ring | `--focus` | `#15201d` (gold on the teal field) | `#f1ece1` |

Rules:
- **Teal is what you can press, or money coming to you. Coral is money you owe, and only yours is coloured: in a list of other people, amounts stay ink. Red is only for errors. Gold is money itself:** totals, the rule under a total, the hero's shares, the double rule over a sum. Gold is never a button, a badge or a decoration.
- On the teal field the focus ring is gold (`.on-field`, `.home-top`, the home header, the intro), because ink would be lost there.
- Colour never carries a meaning alone: an amount also has a sign or a word («لك», «عليك», «خالص»).
- Text keeps 4.5:1 on every background it is used on, and marks keep 3:1. `tests/design-system.test.js` lists every pair.
- No gradients, no glass, no blur. Shadows are low and warm (`--shadow-sm`, `--shadow-md`, `--shadow-lg`).
- High-contrast themes (Windows) remove every background and shadow. Whatever only those show, such as the selected tab, uses the system's `Highlight` there. The rules are at the end of `styles.css`.

## Type

One family, **Alexandria**, variable (100 to 900), self-hosted in two files cut from the same font:

| File | Holds | Size |
|---|---|---|
| `fonts/alexandria-var-arabic.woff2` | Arabic, Arabic digits, the space and punctuation | 39 KB |
| `fonts/alexandria-var-latin.woff2` | Latin, digits, punctuation | 30 KB |

`--font` puts the page's language first (`'Alexandria Arabic', 'Alexandria Latin', …` in Arabic, the other way round in English), so an Arabic page downloads no Latin file until there is Latin text on it. Nothing comes from Google or any other host; a test rejects it.

| Use | Weight | Size token |
|---|---|---|
| Display headlines (hero, "how it works") | 800 | `--fs-display` |
| Page titles, big figures | 800 | `--fs-4xl`, `--fs-figure` |
| Section titles | 700 to 800 | `--fs-2xl`, `--fs-3xl` |
| Body | 400 | `--fs-md` |
| Labels, buttons | 600 to 700 | `--fs-sm`, `--fs-md` |
| The empty figure («0», «404») | 100 | `--fs-4xl`, larger on the lost page |

- Arabic is never letter-spaced. Uppercase and tracking are for short Latin labels only.
- Figures are tabular (`font-variant-numeric: tabular-nums`), so amounts line up.
- An amount never wraps away from its currency (a no-break space, `&nbsp;` or `\u00a0`).
- Big headlines and short centred texts balance their lines (`text-wrap: balance`): no word alone on the last line.
- The wordmark is drawn (`#g-word`, `#g-gatta`), never typed, so it is right before any font loads. It is unchanged from round 2.

## Space, corners, line

- Space: `--space-1` to `--space-8` (4, 8, 12, 16, 24, 32, 48, 64 px). Page width `--page` 1120 px, side padding `--pad`.
- Corners: `--radius-control` 8 (buttons, fields), `--radius-md` 8 (chips, small panels), `--radius-lg` 12 (cards and dialogs), `--radius-xs` 4 and `--radius-sm` 6 for small marks. Nothing is rounder than 12, except pills (`--radius-full`).
- **One line: `--line`, 2 px**, with round joins. The finjan, the parapet's steps, the Sadu threads, the sheet's middle line, the wheel's ring and ticks, the tabs' underline and the steps of the password reset all use it.
- Anything you press is at least 44 px each way.

## The motifs: one home each

Every motif is drawn with the same 2 px line, flat fills, square ends and small round corners, so they look made by the same hand.

| Motif | From | Its one home | Nowhere else |
|---|---|---|---|
| The letters of «قطّة» moving | K, F | The intro, then the wordmark in the header | |
| The hero sum | F, K | The first screen of the home page | |
| The parapet (شرفات), a row of small stepped merlons, 24 × 12 px | I | Where the home's teal field meets the page, and the edge of the sign-in card's head | Never a background, never on a card |
| Bars on one gold line | C | "How it works" | |
| The Sadu band | G | «خالصين», when a group is settled | It is the only Sadu on the site |
| The score sheet («لهم» / «عليهم») and the hand of cards | J | A group's balances and the calculator's who-paid-what; the cards above the calculator | |
| The finjan, line-drawn | H | Beside a member who is square | |

## Motion

| Token | Time | For |
|---|---|---|
| `--t-micro` | 120 ms | press, hover |
| `--t-ui` | 200 ms | everything on signed-in screens, the theme change |
| `--t-scene` | 400 ms | a part of a scene |
| `--t-arc` | 600 ms | the longest anything may take outside the three signature moments |

Curves: `--ease-out` (arriving), `--ease-in-out` (travelling), `--ease-fall` (dropping).

**The three signature moments**

| Moment | Where | Length | Plays |
|---|---|---|---|
| The intro | First visit of the session | ≈ 2.3 s | Once a session |
| The hero sum | Home, first screen | ≈ 2.3 s | Once a visit, while on screen |
| «خالصين» | A settled group's balances | ≈ 1.7 s | Once a group (`gatta_stamped`) |

Everything else: the bars settling (under 600 ms), the deal of the cards (380 ms, 35 ms between cards), the finjan's shake (560 ms, once a visit for each member), lists coming in (200 ms), a dialog rising (200 ms over a 120 ms dimming). The wheel's spin (3.8 s) is the tool itself, started by a press, and is shown at once with reduced motion.

Rules:
1. Only `transform` and `opacity` animate (plus `visibility` at the end of a keyframe). The theme change is a View Transition. The test rejects anything else.
2. The final state is in the CSS, and animations only play towards it. Cancelled, skipped or unsupported, the page is simply finished.
3. Nothing loops for more than 5 seconds except loading indicators. In a background tab everything pauses. Nothing is pinned, snapped or scrolled for the visitor.
4. No `backdrop-filter` anywhere.
5. Scripts move things with `transform`, never with the `translate`, `rotate` or `scale` properties: Chrome can't hand those properties of an SVG to the compositor, so they wait for the main thread. A test checks.

**With "reduce motion" on:** the intro is the still word, then a 320 ms fade; the hero sum and the calculator's cards fade; the bars stand at what each one paid, with the gold line across; «خالصين» shows its band already divided; the finjan doesn't shake; the wheel shows its result at once; the loader is a still line.

**The flat version (`html.is-lite`)**, for phones that can't keep up: the cards fade in instead of being dealt and the sum crossfades. Used from the start with 2 GB of memory or less, 2 cores or fewer, 4 GB together with 4 cores, or Save-Data on. On other devices frames are counted while something really moves; under 45 a second for a whole second, and the page switches for the rest of the visit (`gatta_pace` in `sessionStorage`). In code: `Gatta.motion.lite()` and the event `gatta:lite`.

`Gatta.motion`: `play(el, frames, opts)`, `fade(el)`, `inView(el, fn)`, `rest(el)`, `reel(steps)`, `odometer(el, text)`, `lite()`, `watch(ms)`. Each is described in the file.

## The intro

On the teal field, the letters of «قطّة» stand apart, ق on the right and ة on the left, and slide together the way Arabic letters join, right to left in both languages. The dots and the shadda drop into place. Then the word flies to the wordmark in the header and the page rises in under it.

| Time | What happens |
|---|---|
| 0.08 s | The letters fade in, apart |
| 0.38 to 1.2 s | They join |
| 0.76 to 1.4 s | The dots and the shadda drop in |
| 1.55 to 2.25 s | The word flies to the header; the field fades from 1.8 s and taps reach the page from then |

| Case | What happens |
|---|---|
| Skipped (tap or click anywhere, Esc, Enter, Space, Tab) | The layer fades in 200 ms. The click that follows a skipping tap is caught, so nothing under it is pressed; Tab goes on into the page. |
| Reduced motion | The word, still, for 0.9 s, then a 320 ms fade. |
| Same session again | No intro. |
| No Web Animations, or the intro's animations fail | The page shows at once. |
| The intro's script never runs | The first script in the page settles everything at 5.6 s (classes, layer, the `gatta:intro-settled` event), so the hero sum and the guest sign-in prompt still start. |
| Anything hangs | The script ends it at 5.4 s, and the CSS hides the layer and takes it out of reach of every tap at 5.5 s whatever happens. The page under it has the same safety net, so it can never stay hidden or blocked. |

The intro is in `index.html` itself (drawings, styles and a short script). It loads nothing. Each letter slides inside its own HTML box (`.intro-letter`), so the compositor runs the join even while the page loads underneath.

## The home page

- **First screen, on the teal field.** The headline «خلّوا القسمة علينا.» in display weight, and the hero sum: four names, what each paid, one gold rule. What each paid runs together into the total, the rule breaks into four equal pieces and the shares land on them (`hero.js`). The finished poster is in `index.html`, so it reads the same without the script. The parapet is the field's lower edge.
- **How it works.** «نجمع، نحسب، ونسوّي.» as big as the hero. The dinner as bars, what each paid, with one gold line across at the fair share; once in view the bars settle onto it (`story.js`). The three steps under it say the same thing in words. From 900 px the chart stands beside the headline, feet on one line, and the headline takes the wider column (1.3 to 1), so it stacks in three lines in both languages. `tests/story.test.js` keeps `DINNER` and the sentences in step.
- **The calculator.** See below.
- **The tools.** Four cards, paper, one icon each.

## The calculator

The form is a paper card. The answer is typography: one big figure with the gold rule under it.

- **Equal split:** «كل واحد يدفع 95.00 ر.س», the bill under it. With a tip, the bill, the tip and the total as rows, then what each share holds. Rounding says what it collects and the difference.
- **Who paid what:** the score sheet («لهم» / «عليهم»), the names that are square under it, then who pays whom in short lines. The total and the fair share are one line under the headline.
- **The cards** above it are the same answer as a hand: one card a person, their share or what they get back (+) or owe (−). They are dealt when the split first appears or the number of people changes, under 600 ms. A person without a name shows their number. More than six: five cards and «+N». The cards are a picture (`aria-hidden`); the words say everything.
- On phones the cards come first, then the form. From 900 px the answer stands beside the form and stays in view.

## Inside the app

- **Dashboard:** the net figure in display size with the gold rule, what is owed to you and what you owe under it, then the groups as plain cards, then the tools in two labelled groups and the calculator.
- **A group:** the teal field at the top, with the name, the total in gold, and the counts. The back link sits on the field. Everything under the tabs is calm.
- **Balances:** the score sheet. A line down the middle, «لهم» and «عليهم», each column totalled under a double gold rule. Amounts owed to someone are teal; amounts others owe stay ink; yours are coral when you owe. Whoever is square is listed under it with the finjan. Who pays whom follows in short lines, from → to, the amount.
- **«مين يحوّل لمين»:** one row a transfer: from → to, the amount, «سجّل التحويل». Your own is the filled button. The confirm dialog shows the transfer large on bone, with the gold rule.
- **«خالصين»:** when every balance is zero, one thread a member comes in, the threads weave into one Sadu band, and the band divides into as many equal parts as there are members (2 to 12), each ending on whole teeth. Once a group; after that, and with reduced motion, the band is simply there. A group without expenses is new, not settled: it gets the empty state instead.
- A page that opens puts the focus on its title, the only `h1` in view. A refresh or a change of language draws the page again without replaying anything.

## The wheel («فكّنا من الحيرة»)

- **The pick is fair:** the winner is drawn first with `crypto.getRandomValues` (no modulo bias) and the spin only shows it. «لفّها مرة ثانية» and «استبعد هذا ولفّ» are both kept. Space or Enter spins; the result is announced (`aria-live`).
- **Twelve colours** from the brand: deep teal, sand, coral, teal-black, mint, gold, rust, bone, sea, bronze, peach, khaki. Each slice has its own colour; a slice's neighbours are never of the same tier (deep, middle, light), the last and the first included. Words are paper on the deep tier and ink on the others: at least 5.4:1 in light, 5.0:1 in dark. Dark mode has its own twelve. `tests/wheel.test.js` checks the order.
- **Frame:** a paper disc, slices separated by 2 px of paper, a 2 px ink ring with a tick at each slice border, a hub with a dot. **Pointer:** a pin at the top in ink. **Winner:** the picked slice keeps its colour; the others step back to one neutral (`--surface-2`, under the disc), the borders stay as paper lines and their names turn to `--text-muted` (5.7:1 light, 7.2:1 dark); the card shows the name large with a rule in the winner's colour.
- Labels are never upside down in either language. With reduced motion the result is shown at once.

## Signing in and the password reset

- The dialog's head is the wordmark and its line on bone, with the parapet as its edge; on phones it is on top, from 860 px beside the form.
- The demo account is a plain button. Login and register are one segmented control.
- The reset's three steps are joined by one 2 px line, teal as far as you have got. The code is six boxes. Every password can be shown with the same eye button.

## Nothing here, not found, not loaded

| State | Picture | What it offers |
|---|---|---|
| Nothing yet | The figure «0», in the thinnest weight | The first step, as a button, when there is one |
| No such page, or a group you can't open | «404», large and thin, with the gold rule | One way back |
| It didn't load | Words only | What to check, and «جرّب مرة ثانية» |
| Loading | The shape of what is coming (`.skeleton`), or a 2 px line that runs | Nothing to press |

`404.html` is the lost page for addresses the server doesn't know. Its addresses all start with a slash. Change a token, a rule, a word or a drawing it copies, and the test asks for the copy too.

## Arabic first

- Logical properties everywhere (`margin-inline-start`, `inset-inline-end`, `text-align: start`). The test rejects left and right, except in the password fields, which are always left to right.
- Arabic joins right to left in both languages, so the intro does too.
- Changing the language lays out every word again; what is on screen goes first.
- The page is served in Arabic. The first screen also carries its English (`data-en`), so it is right before `app.js` runs; a test keeps both the same as the translations.
- Decorative pictures are `aria-hidden`. The same facts are always in real text next to them.
