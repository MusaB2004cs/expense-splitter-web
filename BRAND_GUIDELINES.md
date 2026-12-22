# قطّة / Gatta: brand guidelines

How the brand looks, sounds and moves, wherever it appears: the site, the app icon on a phone, a link shared in a chat. The visual board is [concept/brand/index.html](concept/brand/index.html). How the site builds all of this (tokens, files, motion code) is in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). If the two ever disagree, this file says what is intended and the code is fixed to match.

## 1. The idea

«قطّة» is what Saudis call pooling money: everyone puts in, and nobody pays more than their share. The brand's picture of it is a table with friends around it, a box in the middle, and coins going into the box.

- **Warm**: paper, wood and Sadu wool, never cold glass.
- **Sure of its numbers**: teal, tabular figures, amounts that always line up.
- **Quick**: short words, short motion, one clear thing to do on each screen.

It has nothing to do with cats. No cat, paw, whisker, ear or tail, at any size, anywhere.

## 2. Logo

### The wordmark

«قطّة», drawn in Baloo Bhaijaan 2 ExtraBold and kept as a drawing (`#g-word` in `index.html`), so it looks right before any font has loaded. Never type the word in a font in its place.

The Latin name is **GATTA** in spaced capitals (`#g-gatta`). It only ever appears beside or under the Arabic wordmark, never alone as the logo.

| Lockup | How | Where |
|---|---|---|
| Wordmark | «قطّة» alone | Headers on phones, the loading screen |
| Side by side | GATTA on the wordmark's baseline, 0.31 H tall, 0.37 H away (H = the wordmark's height) | Headers from 641 px, the 404 page |
| Stacked | GATTA centred under the wordmark, 0.2 H tall, 0.1 H below it | The sign-in card, the share image |

- **Clear space**: x is a fifth of H, about one dot of the «ق». Keep 2x clear on every side: no text, edge or picture inside it.
- **Smallest size**: 20 px high on a screen (39 px wide), 40 px for the stacked lockup, and GATTA never under 8 px high. In print, 8 mm high.
- **Colours**: teal (`--wordmark`: #08806F on light, #34E4CE on dark); cream #F3FBF8 on the ink panel; plain black or plain white for print, embossing or a one-colour stamp.
- **Never**: stretch, slant or rotate it; outline it; add a shadow, glow or gradient; colour it coral, gold or red; set it over a busy photo; set the Latin name first on an Arabic page; add a cat.

### The app mark

The «ق» of the wordmark on its own, cream on teal, with its two dots as gold coins.

| Part | Value |
|---|---|
| Tile | Teal #08806F. On the home-screen icons it is shaded from above, #0D9A86 to #07705F, like the box, so it holds its own next to glossy neighbours; the favicons stay flat. A square for iOS and the maskable icon, which the phone rounds itself; corners of 22.5% for `favicon.svg`, `icon-192.png` and `icon-512.png` |
| Letter | Cream #FFF7EC, the «ق» of Baloo Bhaijaan 2 ExtraBold |
| Dots | Coin gold #F3C25A, flat: no rim, no shine, nothing that could read as a pair of eyes |
| Letter height | 68% of the tile, dots included; 56% in the maskable icon (Android crops it to a circle, so it stays inside the middle 80%); 75% in the favicons, so it survives at 16 px |

Files, all in the site's root and listed in `manifest.webmanifest`: `favicon.svg`, `favicon.ico` (16, 32 and 48 px), `apple-touch-icon.png` (180 px), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`. The share image is `og-image.jpg` (1200 × 630, JPEG at quality 88: 83 KB, well under the 300 KB some chat apps accept), drawn from `concept/brand/og-image.html`.

- **Never**: put the whole wordmark in the icon (it can't be read at 60 px); use another tile colour on another platform; animate the mark; add a border or a shadow to it.

## 3. Colour

Colours have jobs. Use the token for the job, never a hex. Every pair below keeps WCAG AA in both themes; the board lists the exact ratio of each one, and `tests/design-system.test.js` checks them.

| Job | Token | Light | Dark | Lowest ratio |
|---|---|---|---|---|
| Page | `--bg` | #FFF7EC | #0A1614 | |
| Card | `--surface`, `--surface-2` | #FFFFFF, #FDF5E9 | #11211E, #172A27 | |
| Headline panel | `--ink` with `--ink-text` | #0A3D37 | #0D2E2A | 11.5 : 1 |
| Text | `--text` | #123B37 | #EAFBF8 | 11.6 : 1 |
| Secondary text | `--text-muted` | #5C6B68 | #9DB8B3 | 5.3 : 1 |
| **Primary**: what you press | `--accent-solid` with `--on-accent` | #08806F | #34E4CE | 4.9 : 1 |
| Teal words and links | `--accent-text` | #077566 | #34E4CE | 5.3 : 1 |
| **Accent**: money itself | `--gold`, `--gold-hi`, `--gold-deep` (drawings), `--gold-text` (words) | #8F4D11 | #FFB347 | 6.5 : 1 |
| Owed to you, success | `--positive`, on `--positive-soft` | #077566 | #4FE3CF | 4.8 : 1 |
| You owe | `--owe`, on `--owe-soft` | #B03A1B | #FF9B78 | 5.1 : 1 |
| Warning | `--warning`, on `--warning-soft` | #8F4D11 | #FFB347 | 5.8 : 1 |
| Error | `--negative`, on `--negative-soft` | #AE1C42 | #FF8FA3 | 5.7 : 1 |

- **Teal is what you can press, or money coming to you. Coral is money you owe. Red is only for errors. Gold is money itself.**
- One teal button per screen: the thing most people came to do. Everything else is outlined, plain or a link.
- Warning shares gold's brown, so it never appears without the warning icon and a sentence: a bare brown number is always money.
- Colour never says anything alone. An amount also has a word or a sign («لك», «عليك», «خالص»), a state has an icon.
- No gradients, except where the intro has them (the box, the coin, the page's glow and the headline panel) and the soft top-down shade of the home-screen icon.

## 4. Type

| Family | Weights | For |
|---|---|---|
| Baloo Bhaijaan 2 (`--font-display`) | 800 | The wordmark, page titles, stamps. Never for what people typed, such as group names |
| Tajawal (`--font`) | 400 text, 500 quiet labels, 700 buttons and labels, 800 titles in cards | Everything people read |
| IBM Plex Sans Arabic, digits only | 400 to 700 | Every number. Tabular, so amounts line up by themselves |

| Step | Token | Size | Line height | Used for |
|---|---|---|---|---|
| xs | `--fs-xs` | 12 px | 1.35 | Tags, badges, the Latin small capitals |
| sm | `--fs-sm` | 14 px | 1.5 | Secondary text, hints, dates, small buttons |
| md | `--fs-md` | 16 px | 1.6 Arabic, 1.5 English | Text, fields, buttons, the line under a page title |
| lg | `--fs-lg` | 18 px | 1.4 | Card, panel and dialog titles; amounts in a list |
| xl | `--fs-xl` | 20 to 24 px | 1.3 | Section titles |
| 2xl | `--fs-2xl` | 24 to 32 px | 1.2 | Page titles |
| 3xl | `--fs-3xl` | 32 to 44 px | 1.15 | Big amounts, the 404 title |
| 4xl | `--fs-4xl` | 42 to 67 px | 1.1 | The story's three words |

The home page's heading has its own size and its own small font file (`--font-hero`). The names, amounts and coins on the drawn tables are sized from the seat (`--av`), so they stay in proportion with the drawing.

- Arabic is never letter-spaced and never set in capitals. Spaced capitals are for short Latin labels only, three words at most.
- Nothing under 12 px. Fields are 16 px, so iPhones don't zoom into them.
- **Money**: two decimals, always (4,066.55). Thousands separated by a comma. «ر.س» after the number in Arabic, SAR in English. Western digits in both languages, the way Saudi banks write amounts. A signed amount keeps its sign in front in Arabic too (`direction: ltr` on the number).

## 5. Icons

One set: **Lucide** 1.95 (ISC licence, free for commercial use), with a raffle wheel drawn on the same grid. All of them are in one sprite at the top of `index.html` (`#i-<name>`), written by `Gatta.icon(name, size)`.

- **Grid**: 24 × 24, drawn inside the middle 20 × 20.
- **Line**: 2 px at 24, 1.75 px at 20 and 1.5 px at 16 (2, 2.1 and 2.25 grid units), so all three sizes look equally heavy. Round ends, round corners, no fills.
- **Sizes**: 16 in small buttons and beside small text; **20 everywhere else** (buttons, fields, rows, menus, messages, header buttons); 24 on the tool tiles.
- **Colour**: an icon takes the colour of its words (`currentColor`). On the tool tiles all four are teal on pale teal: coral and gold mean money there, so they are not decoration.
- **Placement**: before the label, 8 px from it, centred on the line. An icon-only button is at least 44 × 44, with a name for screen readers (`aria-label`) and a tooltip. Icons themselves are hidden from screen readers.
- **Right to left**: icons that point somewhere mirror in Arabic: back, forward, log out, transfer. Icons that show time going round or a sign don't: check, refresh, reset, the clock, the lock.

| Icon | Means | Icon | Means |
|---|---|---|---|
| plus | Add, create | trash | Delete |
| back, forward | Go back, go on (mirrored) | x | Remove, close |
| copy, share | Copy or share a result | check | Done, a rule that is met |
| reset | Start over | refresh | Load again |
| calculator | The calculator | pie | My share this month (the budget) |
| wheel | Help us decide (the raffle) | vote | A poll |
| dice | A random pick | checklist | Who's bringing what |
| ledger | The IOU ledger | users, user | Members, a member |
| transfer | A transfer between two people | device | Kept on this device |
| eye, eye-off | Show or hide a password | lock | Private |
| sun, moon | Light or dark | menu, chevron-down | Open a menu or a section |
| log-out | Log out (mirrored) | success, warning, error, info | Messages |

## 6. Drawings

Four drawings, all from the intro, and each with a job:

| Drawing | Means | Where |
|---|---|---|
| **The box** | The pot: the money everyone put in | The hero, the calculator, the story, empty and lost pages |
| **The coin** | Money, the two-tone riyal | Only where money really moves or stacks up |
| **The table** | The people sharing | The hero, the story, the calculator, a group (from above on its card, live on its page), sign-in |
| **The Sadu weave** | The edge of things | Thin bands: dividers, the loader, the reset code. Never behind text |

- **How much**: the home page tells a story, so it has whole scenes. Signed-in screens are for daily use: a small table on each group's card and the live table on a group, nothing more. Dialogs and forms have no drawings, except the seat that waits for you at sign-in.
- **Nothing here, not found, not loaded, loading**: one picture each (the empty table, the table seen from far, a snapped band, the band being woven), so they are told apart before a word is read.
- **Never**: confetti, sparkles, emoji, stock 3D shapes, glassy blur, palm trees, camels, coffee pots, or a cat. A drawing never frames content and never sits behind words.

## 7. Space, shape and depth

- **Space**: a 4 px grid. `--space-1` to `--space-8` are 4, 8, 12, 16, 24, 32, 48 and 64 px.
- **Page**: 16 px from the edge on phones, 24 px from 768 px; content at most 1120 px wide; 16 px between cards on phones, 24 px on wider screens.
- **Inside**: cards 16 px, panels and dialogs 24 px; 8 px between a label and its field, 24 px between groups of fields.
- **Corners**: 6 px small chips, 8 px tags, 12 px small cards and inputs inside cards, 14 px buttons and fields (`--radius-control`), 18 px cards, 24 px panels and dialogs, round for pills and avatars. Something inside a rounded box has the box's radius minus the gap between them.
- **Depth**: four levels, and only these.

| Level | Token | For |
|---|---|---|
| 0 Flat | a 1 px border (`--border`) | Things inside a card, fields, quiet buttons |
| 1 Card | `--shadow-card` | Cards, tickets, the calculator |
| 2 Raised | `--shadow-raise` | A card under the pointer, the sticky header once the page has scrolled |
| 3 Over the page | `--shadow-lg` | Dialogs, menus, messages |

The headline panel has its own shadow (`--shadow-ink`) and the primary button its teal glow (`--shadow-accent`).

- **Touch**: anything you press is at least 44 × 44 px.

## 8. Motion

Motion shows money moving. It never decorates.

- Four times: 120 ms (a press), 240 ms (signed-in screens), 480 ms (a coin settling, the stamp), 720 ms (an arc between two people). Five curves: arriving, travelling, falling, and two springs for coins and the stamp.
- Only position, size and opacity move, so a phone never has to lay the page out again in the middle of a movement.
- On signed-in screens nothing takes longer than 300 ms and nothing stands between a tap and its answer.
- "Reduce motion" gets a calm version that is complete: every final state, reached with a short fade.
- Loops stop when they're off screen, and decoration never loops for more than 5 seconds.
- **Sound**: one welcome sound of 1.4 s with the intro, and nothing else. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md#sound).

## 9. Voice

Talk like the friend in the group who's good with numbers: warm, short, exact.

- **Arabic**: Saudi white dialect, easy for any Arab to read. Asking is the plain imperative Saudi apps use for everyone («اكتب»، «جرّب»), never «أدخل» or «يرجى». Words for people don't assume a gender: «شلّتك», not «ربعك». Next to someone's name, no verb that would say whether they're a man or a woman: «من جيب ريم», «من عند نواف», «سؤال سارة», not «دفعها ريم». (A row's «له» and «عليه» follow «العضو», as Arabic does for a member.) Buttons are imperatives too: «أضف», «احفظ», «احذف», «أكّد الرمز», «سوّ القروب»; only Cancel and Close keep their nouns, «إلغاء» and «إغلاق». One action has one name everywhere: «أضفه للقطّة». What happened is said by us, in the plural («سجّلنا المصروف»), never «تم ... بنجاح» or «حدث خطأ». No blame: «ما قدرنا نحفظ، جرّب مرة ثانية».
- **Everyday words**: «الإيميل»، «لازم»، «مو»، «الحين»، «بس»، «مرة ثانية». A password's length is counted in «خانات».
- **English**: plain and friendly, sentence case everywhere ("New group", not "New Group"), contractions are fine. "You", never "the user".
- **Punctuation**: Arabic text uses «،» «؛» «؟» and «…». Quotation marks are «» in Arabic and "" in English. A sentence ends with a full stop in both languages: every error, hint, description and page subtitle. Buttons, labels, titles, placeholders, ranges («من 2 إلى 50 شخص») and one-line confirmations («سجّلنا المصروف») never do.
- **Numbers**: exact, never "about". Names stay as people wrote them.

### Glossary

| Arabic | English | Means | Not |
|---|---|---|---|
| قطّة | Gatta | The brand | |
| القطّة | the pot | The money everyone puts in | قطّة for a group |
| القروب، قروباتي، قروب جديد | group, My groups, New group | People sharing costs in the app | مجموعة، قطّاتي |
| صاحب القروب | owner | Whoever made the group | منشئ، Creator |
| الأعضاء، عضو | members, member | The people in a group | |
| مصروف، مصاريف | expense, expenses | Something somebody paid for | فاتورة (except a real bill) |
| دفعها | paid by | Who paid | |
| لك | you get back | Money owed to you | دائن |
| عليك | you owe | Money you owe | مدين |
| خالص، خالصين | settled, all settled | Nobody owes anything | مسدّد، تمت التسوية |
| تحويل، حوّل | transfer, pay | Money from one person to another | دفعة |
| مين يحوّل لمين | Who pays whom | The suggested transfers | |
| الحاسبة | the calculator | The quick calculator | |
| شلّتك | your friends | The people themselves, in a sentence | the thing in the app |
| ر.س | SAR | Saudi riyals, after the number | SR، ريال (in amounts) |
| فكّنا من الحيرة | Help us decide | The raffle wheel and polls | |
| مين بيجيب وش؟ | Who's bringing what? | The shared checklist | |
| دفتر الذمّة | IOU ledger | Who owes whom, outside a group | |
| حصّتي هالشهر | My share this month | Your share of this month's pots, against a budget | قطّاتي |
