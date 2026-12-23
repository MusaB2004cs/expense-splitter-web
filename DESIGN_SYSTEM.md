# قطّة / Gatta: design system

The look and motion of direction B, «سفرة القطّة» (see [CREATIVE_CONCEPT.md](CREATIVE_CONCEPT.md)). Every split is a table: people sit around it, money is stacked on it, and the box from the intro stands in the middle.

The intro (`gatta-intro/gatta-intro.js`) is the source for the colours, the box, the coin, the wordmark and the Sadu weave. It is never edited. The page continues the picture it ends on.

## Where things are

| File | What it holds |
|---|---|
| `index.html`, first `<style>` | **All tokens**, plus the styles of the first screen: brand, table, hero, startup |
| `index.html`, top of `<body>` | The shared drawings, reused with `<use href="#g-…">` |
| `index.html`, first `<script>` | What to show first, and the hand-off from the intro |
| `hero.js` | The landing on the table, the living box |
| `story.js` | The three acts under the hero |
| `styles.css` | Shared components |
| `scenes.css` | Sadu weave, loader, rolling numbers, arcs, coins |
| `motion.js` | The motion system (`Gatta.motion`) |
| `table.js` | Who sits where at the table, and the way money takes between them (`Gatta.table`) |
| `live-table.js` | A table that follows its numbers: the calculator's, and a group's (`Gatta.liveTable`) |
| `sound/welcome.ogg`, `sound/welcome.mp3` | The one sound: the welcome, played with the intro by `index.html` (see [Sound](#sound)) |
| `404.html` | The page for a wrong address. It stands on its own, so it holds copies of what it needs |
| `tests/design-system.test.js`, `table.test.js`, `story.test.js`, `static-copy.test.js`, `not-found.test.js` | The rules below, checked |

There is no build step. After changing any CSS, JS or font file, run `php tools/stamp.php` so browsers fetch the new one.

## Colour

Tokens have a light and a dark value (`:root` and `:root[data-theme="dark"]`). Use the token, never the hex.

| Role | Token | Light | Dark |
|---|---|---|---|
| Page, and its glow | `--bg`, `--glow` | `#fff7ec`, `#ffe9cc` | `#0a1614`, `#123430` |
| Card | `--surface` | `#ffffff` | `#11211e` |
| Text, secondary text | `--text`, `--text-muted` | `#123b37`, `#5c6b68` | `#eafbf8`, `#9db8b3` |
| Press it | `--accent-solid` with `--on-accent` | `#08806f` | `#34e4ce` |
| Teal words | `--accent-text` | `#077566` | `#34e4ce` |
| Owed to you | `--positive` (words), `--viz-pos` (marks) | `#077566`, `#0b9586` | `#4fe3cf`, `#2bb9a8` |
| You owe | `--owe` (words), `--viz-owe` (marks) | `#b03a1b`, `#e85430` | `#ff9b78`, `#ff8a63` |
| Error | `--negative` | `#ae1c42` | `#ff8fa3` |
| Money | `--gold-hi`, `--gold`, `--gold-deep` | `#ffe3a3`, `#ffb347`, `#e07a2c` | same |
| Gold words | `--gold-text` | `#8f4d11` | `#ffb347` |
| Headline panel | `--ink` with `--ink-text` | `#0a3d37` | `#0d2e2a` |
| Table and runner | `--table`, `--table-rim`, `--sadu-…` | warm wood, wool | teal-black, muted wool |

Rules:
- **Teal is what you can press, or money coming to you. Coral is money you owe. Red is only for errors. Gold is money itself.**
- `--teal` and the golds are for drawings. Words use `--accent-text`, `--owe`, `--positive` or `--gold-text`.
- Focus is a running stitch (`--focus-stitch`), like the edge of the table.
- High-contrast themes (Windows) remove every background and shadow. Whatever only those show, such as the selected tab, needs the system's `Highlight` there. The rules are at the end of `styles.css`.
- Colour never carries a meaning alone: an amount also has a sign or a word («لك», «عليك», «خالص»).
- Text keeps 4.5:1 on every background it is used on, and marks keep 3:1. The test lists every pair.
- No gradients except where the intro has them: box shading, coin metal, the page glow and the headline panel.

## Type

| Use | Family | Notes |
|---|---|---|
| Wordmark, page titles, stamps | `--font-display` ('Gatta Display', Baloo Bhaijaan 2 800) | Not for text people typed, such as group names |
| The home page's heading | `--font-hero` (the same font with only that heading's letters, 4 KB) | Only for those words. If they change, `fonts/README.txt` says how to get a new file |
| Everything else | `--font` (Tajawal 400, 500, 700, 800) | |
| Every number | IBM Plex Sans Arabic digits, tabular | Comes with `--font`, so amounts line up by themselves |

- Arabic is never letter-spaced. Uppercase and tracking are for Latin labels only.
- Arabic and Latin are separate font files, and `--font` puts the page's own language first. Both have the space and the punctuation, so an Arabic page downloads no Latin file until there is Latin text on it. A test checks every string.
- Until Baloo arrives, Arabic headings are drawn in a bold font the device already has ('Gatta Standby': Segoe UI on Windows, Arial on Apple devices, Noto Naskh on Android). Each is scaled to Baloo's width, height and baseline, so nothing moves when it takes over.
- Signed amounts are `direction: ltr; unicode-bidi: isolate`, so the sign stays in front in Arabic.
- The wordmark is drawn (`#g-word`, `#g-gatta`), so it's right before any font loads.

## Space, corners, controls

- Space: `--space-1` to `--space-8` (4, 8, 12, 16, 24, 32, 48, 64 px).
- Corners: `--radius-control` 14 (buttons, fields), `--radius-lg` 18 (cards), `--radius-xl` 24 (panels).
- Anything you press is at least 44 px high.

## Motion

| Token | Time | For |
|---|---|---|
| `--t-micro` | 120 ms | press, hover |
| `--t-ui` | 240 ms | everything on signed-in screens |
| `--t-scene` | 480 ms | the stamp, a seat, a coin settling |
| `--t-arc` | 720 ms | an arc, and the coin on it |

Curves: `--ease-out` (arriving), `--ease-in-out` (travelling), `--ease-fall` (dropping), `--spring-soft` (coins, seats), `--spring-firm` (the stamp).

Rules:
1. Only `transform` and `opacity` animate, so nothing is laid out or painted again while it moves. An arc is drawn with them too: a window slides over the finished line (`wipe`).
2. The final state is in the CSS, and animations only play towards it. Cancelled, skipped or unsupported, the page is simply finished.
3. Signed-in screens: 300 ms at most, a whole list included, only loading indicators loop, and nothing blocks a tap. The exception is settling up: «خالصين» takes 560 ms to press, once for each group.
4. Scroll scenes follow the visitor's own scrolling. Nothing is pinned, snapped or scrolled for them. Browsers without scroll timelines play a scene once, when it comes into view.
5. Loops stop while they are off screen (`Gatta.motion.rest`), and decoration never loops for more than 5 seconds: the coins in the box jump when it lands, when it comes back into view and when a mouse passes over it. In a background tab everything pauses.
6. Nothing is measured or built while the visitor scrolls, and there is no scroll listener that does work. What has to happen at a moment of a scene (the stamp) is a *mark*: a line on the screen that the browser watches.
7. No `backdrop-filter`, anywhere. The header is a plain sheet and a dialog simply dims the page: a blur is worked out again for every frame that moves beneath it. The test rejects it.

**The lighter version (`html.is-lite`).** For phones that can't keep up: one coin for each payer instead of one per 40 riyals, arcs that simply appear, no shadows on what moves, a third of the coins in the rain, and no bounce of the table under the stamp. Everything else is the same.
- Used from the start with 2 GB of memory or less, 2 processor cores or fewer, 4 GB together with 4 cores, or Save-Data on.
- On other devices, frames are counted while something really moves (the landing, scrolling through the story). Under 45 a second for a whole second, and the page switches. The acts already drawn are drawn again one at a time, each after a pause of a second in the scrolling, and an act on screen at that moment only once it is out of sight (D44).
- It lasts for the visit (`gatta_pace` in `sessionStorage`). In code: `Gatta.motion.lite()`, and the event `gatta:lite` when it switches.

**With "reduce motion" on:**

| Normally | Calm version |
|---|---|
| Coins travel, arcs draw | The finished arcs and amounts, with a 200 ms fade |
| Numbers roll | The number changes |
| The stamp is pressed | The stamp fades in |
| Scenes follow the scroll | Scenes show their final state |
| Coin rain | One coin |
| The loader weaves | The whole band, still |
| The empty box wobbles once on a lost page | It stands still |

`Gatta.motion`: `play(el, frames, opts)`, `fade(el)`, `scene(el, tracks, opts)`, `arc(from, to, lift, aside)`, `ride(arc)` and `wipe(side)`, `press(stamp)`, `reel(steps)`, `dial(steps)`, `odometer(el, text)`, `inView(el, fn)`, `rest(el)`, `lite()`, `watch(ms)`. Each is described in the file. Frame rates are in [concept/qa/smoothness.md](concept/qa/smoothness.md).

## From the intro to the page

The hero is painted under the intro, finished: its words and the box at once, the rest of its table 2.75 s in, when the intro's last piece has landed and it stands still. Drawing the table any sooner makes the intro stutter; the box is the exception because on a phone it is the page's largest picture, and Chrome would count it as appearing at the hand-off (D43). The animations only start from the intro's last frame and play towards what is already there.

| Case | What happens |
|---|---|
| First visit | The intro stands still for its last 600 ms. During the last 200 of them the page fades its overlay over the same picture in the same place, with nothing moving, so there is no cut to see. At 3.5 s the box lands on the table, the wordmark flies to the header, people sit down and the words rise. Done 860 ms after the intro is gone. |
| Skipped (tap, Esc, Enter, Space) | The overlay fades to the finished page. No landing. |
| Any tap, key or scroll during the landing | It finishes at once. |
| Reduced motion | The intro's own calm version, then a fade. Nothing travels. |
| Same session again | No intro, and it isn't downloaded. The words are there with the first paint; the box settles in 720 ms. |
| Signed in, or a tool's address | The overlay fades to that page. |
| `hero.js` is late | A plain fade. |
| The intro is blocked or broken | The page shows as soon as the download fails or the script throws, normally within 0.3 s. |
| The intro is slow or hangs | It has 2.5 s to start, counted from the first lines of the page. Then the page shows and the intro is dropped; it never appears later, over the page. |
| The intro starts but never ends | Its overlay is removed after 5.5 s, and scrolling is unlocked. |
| A signed-in page or a tool isn't ready when the intro is over | The woven band on the page's own background (`.boot`), until it is. |

The intro loads with `async`, so nothing on the page waits for it: not the app, not the stylesheets of a signed-in page.

**What loads when.** The guest home page's first screen is finished by `index.html` alone: its styles are in the page, and it looks the same before any script has run. So the scripts and the other stylesheets start once that screen has been painted (`gattaStartup.painted`); on a first visit the stylesheets also wait for the intro to start. Signed-in pages and tools can't show anything without them, so there everything starts at once. Both lists are at the end of `<head>`, in the order the files need each other, and `tests/loading.test.js` checks that nothing is missing from them.

A button pressed before `app.js` has run stays down (`.is-down`) and is pressed again as soon as it has, once. Links work without it.

`LAST` in `hero.js` holds the intro's last frame in the intro's own units. If a new intro is ever exported, measure it again there.

## The story

One dinner in three acts, always at the same table: نجمع (everyone's money goes into the box), نحسب (a fair share comes out for each person), نسوّي (three transfers, then the stamp). `story.js` draws it.

- The sentences in `index.html` say everything on their own. The tables beside them are decoration.
- The scenes are drawn from `quick-calc-core.js`, never from typed numbers. To change the dinner, change `DINNER` and the sentences in both languages; `tests/story.test.js` fails until they agree.
- A scene follows the scroll, and is finished when its table is a little above the middle of the screen. On a low screen (a laptop) it finishes sooner, while the whole table is still clear of the header.
- «خالصين» is pressed only if every balance is zero, after the last transfer has landed. Scrolling back up lifts it.
- The acts are built one at a time while the page is idle, from 1.3 s after the landing, so nothing is built during a scroll. Whoever scrolls there sooner gets them just ahead of time. They are built again when the screen or the language changes; if a tool is open then, as soon as the home page is back.

- Tags, names, amounts and the stamp keep clear of each other from 320 to 1920 px in both languages.

## The calculator

The same table, with the visitor's own numbers on it. `quick-calc-core.js` works them out, `quick-calc.js` writes them in words, and `live-table.js` draws them. The picture is `aria-hidden`: the answer, the receipt and the transfers are all real text beside it.

| | Equal split | Who paid what |
|---|---|---|
| In the box | The bill with its tip, or what rounding collects | The box is full |
| At a seat | That person's share | Their name, and what they're owed (+) or owe (−) |
| The stack | Their share: one coin up to 10 riyals, six from about 320 | What they paid, next to whoever paid most |
| What runs | Gold arcs from the box to everyone | Coral arcs from whoever owes to whoever is owed |
| The stamp | Never | «خالصين», only when nobody owes anything |

- Numbers change with every key. Coins set off once the visitor pauses for 280 ms, so nothing flies while they type.
- The amount is written on an arc only when neither end already shows it, and only where it touches nothing. The tickets below have all of them.
- The table is lower than the one in the hero (`measure(width, { compact: true })`), so the answer fits on a phone's screen. In the equal split nobody has a name, so one line goes under each seat and the table gets lower still.
- Before `live-table.js` has measured a table, it already has the height it will be drawn at: `scenes.css` works out `measure()`'s sizes from the table's width (`100cqw`), so nothing under it moves. Every live table needs a box as wide as itself with `container-type: inline-size` (`.qc-grid` or `.qc-output`, `.group-table-box`). If `measure()` changes, change those rules too: `tests/table.test.js` checks that they agree. A calculator left on «مين دفع كم» comes back with a name under each seat: `index.html` reads what `quick-calc.js` saved and marks it (`html.qc-named`) before the first paint.
- The number over the box has no currency sign: there's no room for one between two seats, and the answer above has it.
- On phones the table comes first, then the form, so it's in sight while typing. From 900 px it stands beside the form and stays there while the page scrolls.
- Whoever's row is being typed in stands out at the table.
- On the dashboard nothing travels: changes take 240 ms.

## Signing in

The hero keeps a free seat. The sign-in dialog is that seat: four friends are at the table, and the fifth place is yours. It takes your initial while you type your name or email. The table is a picture only (`aria-hidden`), and `app.js` does the one thing it can do, in `syncYourSeat()`.

- From 860 px the table stands beside the form. On phones it's on top, and it gets lower on short screens. It leaves when a phone lies on its side, and during a password reset on a short phone, because the form needs the height.
- The demo account is a ticket (`.guest-pass`): its name on the main part, the way in on the stub.
- Every password can be shown, with the same eye button. All of them are masked again when the form is sent or a tab is chosen.
- The three steps of a password reset are sewn together with a running stitch, in teal as far as you have got. Under the six boxes of the code a Sadu band is woven, one piece for each digit. Each piece is a window that slides one way while its band slides the other, so the pattern stands still and only `transform` moves.
- A button that was busy gets the focus back if nothing else took it.

## Signed in

These screens are for daily use, so the table is there for a glance and never in the way.

- **A group from above** (`tableArt`) is on its card, in its header and wherever a group is picked: a seat for each member, eight at most, yours filled in the colour of your balance.
- **The group's table** (`live-table.js`) stands beside Balances and «مين يحوّل لمين», or above them on phones. It draws what the list has already fetched. The two tabs share one table, so going from one to the other only adds or lifts the arcs. You sit near the front. Pointing at a row or a ticket picks that person out.
- **«خالصين» is pressed once for each group** and then simply stays on its table. It's lifted as soon as somebody owes something again (`gatta_stamped` in `localStorage`). A group without expenses is new, not settled, so it gets no stamp.
- A group's card is one link over the whole ticket. Its name and its balance are what a screen reader says, and it opens in a new tab like any link.
- A page that opens puts the focus on its title, the only `h1` in view. A group's title is there at once, from what the dashboard knew, while the sums load.
- A refresh or a change of language draws the page again without replaying anything (`state.calm`), and the focus stays where it was.
- After a transfer is recorded, its ticket is stamped and the dialog closes by itself after half a second, or at the next tap or key.


## Nothing here, not found, not loaded

Four states, each with its own picture, so they are told apart before a word is read.

| State | Picture | What it offers |
|---|---|---|
| Nothing yet: no groups, no expenses, no IOUs | The table without people and an open, empty box, in a dashed frame (`EMPTY_TABLE` in `renderEmptyState`) | The first step, as a button, when there is one |
| No such page, or a group you can't open | The same table, large and without a frame. The box wobbles once, as if somebody checked it (`renderLost`) | One way back home. The address stays in the bar, so it can be corrected |
| It didn't load | A Sadu band that snapped (`CUT_BAND` in `renderErrorState`) | What to check, and «جرّب مرة ثانية» |
| Loading | The shape of what is coming (`.skeleton`), or the woven band when the shape isn't known | Nothing to press |

- The dashboard remembers how many groups there were (`gatta_group_count`), so its skeleton is as tall as the page that replaces it. The count can still be wrong (a first visit on this device, groups added elsewhere, or no groups yet behind a loading band), so during the groups' first load the tools wait out of sight (`.dash-layout.is-loading`), and so does the calculator where it comes under them. Nothing under the groups moves when they arrive.
- A group that was deleted and a group you aren't a member of get different words, because what you can do about it differs.
- `404.html` is the lost page for addresses the server doesn't know. It may be shown at any depth, so its addresses all start with a slash. Change a token, a rule, a word or a drawing it copies, and the test asks for the copy too.

## The table

```html
<div class="table">
  <div class="table-top"></div>
  <svg class="runner"><use href="#g-runner"/></svg>
  <span class="stack" style="--c:.906;--s:.423">…coins…</span>
  <div class="pot"><svg class="box-art"><use href="#g-box"/></svg></div>
  <ul class="seats">…seats from Gatta.table.seats(people, width)…</ul>
</div>
```

- `--rx` and `--ry` are the ring people sit on, `--pot` the box, `--av` a seat. Everything else follows from them.
- A seat's place is a cosine and a sine (`--c`, `--s`). 0° is the start side (right in Arabic, left in English) and 90° is the front, so the table mirrors by itself.
- A name and an amount sit on the outside of their seat, away from the table.

**How many people are shown.** It depends on the table's own width, not the screen's:

| Table width | Places |
|---|---|
| under 480 px (phones) | 6 |
| 480 to 767 px | 8 |
| 768 px and up | 10 |

With more people, the last place becomes **«+N»** for everyone else, so N is always 2 or more. On a 360 px phone, 6 people are all shown, and 7 people are five seats and «+2». The full list is always in the text beside the table.

- Up to five people have set places. From six on, neighbours are equally far apart measured in seats, not in degrees.
- Long names end in «…». Amounts drop their decimals from 10,000 and become «1.25M» from a million; the exact figure is in the text.
- Money runs over the box, in front of it, or round the outside between neighbours (`table.transfer`), and never through another seat's face, name or amount.
- `tests/table.test.js` checks 1 to 50 people at 14 widths: no seat overlaps another, leaves the table's box, or covers the pot. For 2 to 10 people it also checks every possible transfer, in both directions of reading.

## Other shared pieces

| Piece | How | Notes |
|---|---|---|
| Brand | `.brand` with `#g-word` and `#g-gatta` | `role="img"` with the label «قطّة» |
| Box | `.box-art` with `#g-box`, `#g-box-empty` | The empty one always stands on the empty table: see the section above on empty states. The money in the full one is a single picture inside `#g-in`, so each box on the page is a few shapes instead of hundreds |
| Coins in front of a person | `Gatta.table.stack(n, place)` | Height is a picture, never the only figure |
| A group from above | `tableArt(count, tone)` | Beside the number of members, never instead of it |
| Sadu band | `.sadu` with `fill="url(#g-weave)"` | Dividers and the loader. Never behind text |
| Loader | `.loader` with `role="status"` | Buttons keep the small `.spinner` |
| Stamp | `.stamp`, `.stamp-lg`, `.stamp-in` | **Only when the balance really is zero** |
| Receipt, ticket | `.receipt`, `.ticket` | Paper grain is for these only |
| Facts in a row | `factsHtml(…)`, `.facts` | «دفعها ريم · 11 ديسمبر»: the dot shows only between two facts on the same line. Don't type «·» between them |


## Sound

There is one sound, and only one: a welcome of 1.4 s that comes with the intro. Two coins drop into the box, then an oud-like string plucks a rising D, A, D. It was computed for this site (`sound/welcome.ogg` 10 KB, `sound/welcome.mp3` 10 KB), so no licence comes with it. Nothing else on the site makes a sound, and there is no switch.

| When | What happens |
|---|---|
| The intro starts | The file is fetched. The sound is tried as the intro's first coin lands (610 ms) |
| The browser refuses (most first visits: no tap yet) | Nothing is shown. The first tap, click or key during the intro plays it |
| A tap or a skipping key in the intro's first second | No sound at all: the visitor wants to get in |
| The intro is over | No more tries. A sound that was asked for but is still loading 600 ms later is dropped |
| Reduced motion, Save-Data, a hidden tab, or the same session again | Never |

- On iPhones the sound is "ambient" (`navigator.audioSession`): it obeys the mute switch and doesn't stop the visitor's music.
- Firefox says beforehand whether it would allow it (`navigator.getAutoplayPolicy`), so it is only tried there when allowed; elsewhere a refused `play()` is caught. Either way the console stays clean.
- To change it, replace both files (same length or shorter) and run `php tools/stamp.php`.

## Arabic first

- Logical properties everywhere (`margin-inline-start`, `inset-inline-end`, `text-align: start`). The test rejects left and right, except in the password fields, which are always left to right.
- Pictures drawn in pixels (arcs, coins in flight) measure the seats on screen, so they mirror too.
- Changing the language lays out every word again. What's on screen goes first. The sections that are off screen keep their height for a moment and follow one at a time (`offScreenLater` in `app.js`), so the button answers at once on weak phones too, and nothing moves under the reader.
- The page is served in Arabic. The first screen also carries its English (`data-en`), so it is right before `app.js` runs; a test keeps both the same as the translations.
- Decorative scenes are `aria-hidden`. The same facts are always in real text next to them.
