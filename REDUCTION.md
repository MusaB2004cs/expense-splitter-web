# Reduction: what L took away

Round 3's rule was "less, but better": one motif a screen besides the type, three signature moments, and when a screen feels busy, remove instead of adding. This is everything direction L removed from redesign-v2 (the tag `redesign-v2`, and the round-3 prototypes after it), screen by screen, then across the site. To get any of it back, see [RESTORE.md](RESTORE.md).

## Screen by screen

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

## Across the site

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
