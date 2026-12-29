# Reduction: what G + H took away

## Round 4: from L to G + H «السدو والقهوة»

The brief for round 4: replace L with G «السدو الحديث» and H's pour, and remove L's visuals that don't belong (K's moving letters on teal, C's bars, J's score sheet and cards, the parapets) unless an element genuinely fits G. This is everything that went, screen by screen, then across the site, and what stayed because it fits. L itself is kept whole at the tag and branch `backup-before-G`; to go back, see [RESTORE.md](RESTORE.md).

### Screen by screen

| Screen | Removed from L | What carries it now |
|---|---|---|
| Intro | K's eight letter pieces sliding together on the teal field, the dots and the shadda dropping in, the gold focus ring on the field | On the warp, a shuttle weaves «قطّة» in row by row, then the word flies to the header. Same safety net, same skip keys, same calm version |
| Home, first screen | The teal field (`.home-top`, `--field`, `--on-field`, `--on-field-2`, `.on-field`), the hero sum (amounts running into one gold rule that breaks into pieces), the parapet along the field's lower edge | The loom on warm paper: four threads, one woven band (the pot, 380, in gold), four equal pieces (95 each, in teal). The faint warp behind it |
| Home, how it works | C's bars settling on one gold line (`story.js`), the chart beside the headline | Typography: «كيف تشتغل قطّة؟» and three steps under 2 px rules, on the warp as it fades out |
| Home, calculator | J's hand of cards above the form (`cards.js`, `Gatta.cards`, the «+N غيرهم» card), the gold rule under the headline, the score sheet in who-paid-what | H's pour under the answer: a dallah fills one finjan a person, all to the same level, «صبّ مرة ثانية» pours again. One row a person with a thread as long as the balance |
| Sign in | The parapet along the edge of the card's head | One 2 px line between the head and the form; the title in the display face |
| Dashboard | The gold rule under the net figure | The figure alone; the line under it says which way it goes, in teal or coral |
| A group | The teal field at the top with the back link on it; the score sheet: two columns with a line down the middle, «لهم» and «عليهم» each totalled under a double gold rule | The warp at the top, fading under the name; two short lists with a thread a person, teal (gets back) or coral (owes), who pays whom under them |
| Settle-up dialog | The gold rule | The transfer large on a quiet panel |
| Settled group | L's «خالصين»: one thread a member coming in, woven into a band that divides into equal parts | The band's pieces close up into one whole Sadu band, then the empty finjans on them shake once together |
| Personal tools | The budget card's gold rule | The total alone |
| Wheel | L's paper disc with a tick at each slice border, the pin pointer, L's twelve colours (sand, mint, rust, bronze, khaki…) | A woven rim (madder red, cream weft), a clean hub with a teal dot, a wedge pointer, twelve Sadu colours |
| Empty states, lost page, 404 | The gold rule under «404»; Alexandria at weight 100 | «0» and «404» in Reem Kufi 400, on their own |
| Money totals | The double gold rule over a sum | One 2 px ink rule |

### Across the site

- **The teal field** is gone everywhere: the first screen, the top of a group, the focus ring that turned gold on it. Teal is now only what you press, shares and money coming back.
- **Gold** is no longer a rule under figures (six were removed: dashboard, calculator headline, settle card, lost page, budget card, money totals). It is the dallah's line, the coffee and a pot's total.
- **Motifs**: the parapet (both homes), the bars, the score sheet and the cards are gone. G's warp, loom and Sadu band and H's dallah and finjans replace them, one home each.
- **Motion**: the letters' join, the sum's run, the bars settling and the cards' deal are gone. The three moments are now the weave (≈ 2.2 s), the loom (≈ 3.3 s) and the pour (≈ 3.5 s); everything else stays under 600 ms a part.
- **Typefaces**: the one place round 4 added weight. Alexandria (one family, 2 files, 69 KB) became Zain for every word and Reem Kufi for big headings (8 files, 154 KB in all; two of them are the language switch's one word, «EN» and «عربي», cut from Zain's bold, 2.5 and 4.4 KB). A first visit to an Arabic page loads the three Arabic files, 85 KB, and the 2.5 KB «EN»; the Latin files come later, for a name typed in English in the calculator. The brief allows two faces; Lighthouse is measured with them.
- **Tokens**: 3 removed (`--field`, `--on-field`, `--on-field-2`), 11 added (`--warp`, `--cols`, `--coffee`, `--thread-1`, `--thread-2`, `--thread-3`, `--sadu-red`, `--sadu-ink`, `--sadu-cream`, `--tick`, `--font-display`). Nearly every colour value changed (warmer paper, charcoal text), corners went from 8 and 12 px to 4 and 8, the page from 1120 to 1200 px, the type scale one step up for Zain.
- **Code**: `story.js` and `cards.js` deleted; `pour.js` added; `hero.js` rewritten from the sum to the loom; the dead `is-away` toggles in `hub.js` removed. The site's own code (HTML, CSS and JavaScript, without the 404 page): 18 files, 603 KB before compression, to 17 files, 610 KB; the pour is the one new piece.
- **Drawings** in `index.html`: the intro's eight letter pieces are gone. New: the dallah. The Sadu tile became a pattern (`#g-sadu`) the band is cut from; the finjan is unchanged.
- **Words**: «غيرهم» (the cards' «+N») and the two score-sheet words nothing used any more («المجموع», «ولا أحد.») removed in both languages; «صبّ مرة ثانية» added; the hero's headline and the title of "how it works" rewritten.
- **Tests**: none removed. Three changed because what they checked changed: the font tests (Zain per language, and "two typefaces at most"), the contrast pairs (the teal field's pairs gone; the dallah's gold and the two balance threads added as marks), and `tests/story.test.js`, which now reads the loom's dinner from `hero.js`. 82 tests before, 82 now, all passing.

### What stayed from L, because it fits G

- The roles of the colours (teal, coral, red for errors only, warm paper), the calm signed-in screens, one teal button a screen.
- One 2 px line for everything drawn (now with round caps, so the dallah and the threads match), one motif a screen, three signature moments, 600 ms for the rest.
- The finjan beside a member who is square (it was H's already), and the Sadu band as the picture of «خالصين» (G's).
- Typography instead of pictures for nothing here, not found and not loaded; the running 2 px loader.
- The intro's safety net and skip keys, `motion.js`, the flat version for weak phones, the calm version for reduced motion.
- The wheel's fair pick, both buttons, the keyboard, the rule that neighbouring slices are never of the same tier.
- The wordmark and the app mark, unchanged, as the brief asks.

## Round 3: what L took away from v2

Round 3's rule was "less, but better": one motif a screen besides the type, three signature moments, and when a screen feels busy, remove instead of adding. This is everything direction L removed from redesign-v2 (the tag `redesign-v2`, and the round-3 prototypes after it), screen by screen, then across the site. To get any of it back, see [RESTORE.md](RESTORE.md).

### Screen by screen

| Screen | Removed | What carries it now |
|---|---|---|
| Intro | The box and its coins, the camera move, the intro's own script (`gatta-intro/gatta-intro.js`, 77 KB) and its request to Google Fonts | The letters of «قطّة» joining on the teal field, then flying to the header. Drawn and timed inside `index.html`; it loads nothing |
| Home, first screen | The table with four friends and a free seat, the box in the middle, coin stacks, the page's warm glow, the ink headline panel | Type on the teal field: the headline, the hero sum (four amounts, one gold rule, four equal shares), one button and one link. The parapet is the field's edge |
| Home, how it works | Three drawn tables (one per act), coins flying on arcs, the stamp, the Sadu band at the end of the story, scenes that followed the scroll | One bar chart on one gold line, settling once in under 600 ms, and three short numbered steps |
| Home, calculator | The live table with seats and arcs, the tickets under it, the meters, the paper receipt with its perforation, the repeated rows (the bill twice, the number of people you had just typed, the total twice in who-paid-what) | A hand of cards above the form; the answer as one big figure with the gold rule; the score sheet and short lines for who pays whom |
| Home, tools | Pictures and stamps on the cards | Four paper cards, one icon each |
| Sign in | The table with your seat taking your initial while you type, the demo account as a coin ticket with a stub | The wordmark and its line on bone, the parapet as the card's edge, the demo account as a plain row |
| Password reset | The Sadu band woven under the six code boxes, the running-stitch line between the steps | Six boxes; one solid 2 px line between the steps |
| Dashboard | A table seen from above on every group card, ticket-shaped cards, the ink panel behind the summary | Plain cards; the net figure in display size with the gold rule |
| A group | The live table beside the balances, transfer tickets with stubs and perforations, the stamp pressed on settling, the table drawn in the header | The teal band at the top, the score sheet («لهم» / «عليهم»), short lines for who pays whom, plain transfer rows |
| Settle-up dialog | The ticket, stamped, closing by itself | The transfer large on bone, with the gold rule |
| Settled group | The stamp «خالص» (560 ms press, table bounce) | «خالصين»: the threads weave into one Sadu band that divides into equal parts. The only Sadu on the site |
| Personal tools | The ledger's notebook binding, the budget card's ink panel, receipt-style lists | Paper cards and plain lists |
| Wheel | The v2 frame, hub, pointer and result card; its 8-colour palette | A new frame, hub, pin and winner card in L's line, and 12 colours |
| Empty states | The empty table and an open, empty box in a dashed frame | A thin «0» |
| Lost page and 404 | The empty table seen from far, the box that wobbled once | A thin «404» with the gold rule |
| Error state | A Sadu band that snapped | Words and «جرّب مرة ثانية» |
| Loading | The Sadu band being woven | A 2 px line that runs (still with reduced motion) |

### Across the site

- **Sound**: the welcome sound, its files and all audio code (removed at the start of round 3, `2c5b1f4`). L checked again: no audio file, no `Audio`, no `AudioContext`, no `<audio>`.
- **Typefaces**: from three families in 16 files (Baloo Bhaijaan 2 for titles plus a 4 KB subset for the hero, Tajawal in 4 weights × 2 scripts, IBM Plex Sans Arabic digits in 4 weights), 148 KB, to one, Alexandria, in 2 files, 69 KB.
- **Motifs**: the table, the box, the coin, the stamp, tickets, receipts, perforations, paper grain, the notebook binding, the running stitch, the Sadu band as a divider or loader. What stays has one home each (see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), The motifs).
- **Motion**: coins on arcs, arcs drawn with a sliding window, coin rain, the landing on the table, springs, the stamp's press and the table's bounce, scroll-linked scenes, the box's jump and wobble. Outside the three signature moments nothing takes longer than 600 ms.
- **Colour**: gradients and glows (the page glow, the box's shading, the coin's metal, the ink panel) and the second accent (`--accent-2-…`). One coral is left, for "you owe".
- **Tokens**: 66 removed, 9 added. Gone: `--glow`, `--teal`, `--accent-solid-hover`, `--accent-strong`, the four `--accent-2-…`, `--gold-hi`, `--gold-deep`, the ten `--ink-…`, the four `--sadu-…`, `--table`, `--table-rim`, `--table-hi`, `--table-shadow`, `--pot-shadow`, `--lamp`, the four `--paper-…`, `--perf`, the three `--stub-…`, `--viz-pos`, `--viz-owe`, `--ink-viz-pos`, `--ink-viz-owe`, `--focus-ring`, `--focus-stitch`, `--shadow-accent`, `--shadow-ink`, `--shadow-xs`, `--shadow-card`, `--shadow-raise`, `--font-display`, `--font-hero`, `--radius-xl`, `--spring-soft`, `--spring-firm`, `--btn-glow`, `--btn-layer`, and the table's geometry (`--rx`, `--ry`, `--tilt`, `--av`, `--tag`, `--pot`, `--rim`, `--disc`, `--cy`, `--ring`). New: `--field`, `--on-field`, `--on-field-2`, `--focus`, `--fs-display`, `--fs-figure`, `--line`, `--page`, `--pad`.
- **Code**: `table.js`, `live-table.js` and `gatta-intro/gatta-intro.js` are gone, and so are 31 functions of the table, the tickets, the meters, the coins and the old landing in the files that stayed. The site's own code went from 800 KB to 600 KB before compression.
- **Drawings** in `index.html`: the coin, the runner and the four parts of the box are gone. New: the wordmark in eight pieces for the intro, the finjan and the Sadu tile.
- **Words**: 18 translation keys that nothing used any more, in both languages (the seat, the tickets, the hero's acts and initials, the story's label, the stamp).
- **Tests**: `tests/table.test.js` (11 tests of seat placement), the hero heading's font subset test and the box picture test, because what they tested is gone. Two tests were added: every font file is Alexandria and comes from this site; scripts move things with `transform` only. 93 tests before, 82 now, all passing.
