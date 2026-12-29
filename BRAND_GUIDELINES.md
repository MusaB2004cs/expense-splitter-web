# قطّة / Gatta: brand guidelines

How the brand looks, speaks and moves, wherever it appears: the site, the app icon on a phone, a link shared in a chat. This is direction **L «الخلاصة»** (round 3). The before and after of every screen is in [concept/final-v3/index.html](concept/final-v3/index.html). How the site builds all of this (tokens, files, motion code) is in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). If the two ever disagree, this file says what is intended and the code is fixed to match.

## 1. The idea

«قطّة» is what Saudis call pooling money: everyone puts in, and nobody pays more than their share. L says it with the name itself: the letters of «قطّة» come together the way Arabic letters join, and on the first screen what four friends paid runs into one sum that splits into four equal shares.

- **Confident**: big words on the brand teal, a few strong figures, nothing to decode.
- **Exact**: tabular figures, gold only where there is money, amounts that always line up.
- **Ours**: a few Saudi details, each in one place and drawn thin: the Najdi parapet, the Sadu band, the Baloot score sheet, the finjan.
- **Calm where people work**: inside the app, paper and bone, teal as the accent.

Less, but better: every element has to earn its place. One motif a screen, besides the type.

It has nothing to do with cats. No cat, paw, whisker, ear or tail, at any size, anywhere.

## 2. Logo

### The wordmark

«قطّة», drawn from Baloo Bhaijaan 2 ExtraBold and kept as a drawing (`#g-word` in `index.html`), so it looks right before any font has loaded. Never type the word in a font in its place. The site's typeface changed in round 3; the wordmark did not.

The Latin name is **GATTA** in spaced capitals (`#g-gatta`). It only ever appears beside or under the Arabic wordmark, never alone as the logo.

| Lockup | How | Where |
|---|---|---|
| Wordmark | «قطّة» alone | Headers on phones, the loading screen, the intro |
| Side by side | GATTA on the wordmark's baseline, 0.31 H tall, 0.37 H away (H = the wordmark's height) | Headers from 641 px, the 404 page |
| Stacked | GATTA centred under the wordmark, 0.2 H tall, 0.1 H below it | The sign-in card, the share image |

- **Clear space**: x is a fifth of H, about one dot of the «ق». Keep 2x clear on every side: no text, edge or picture inside it.
- **Smallest size**: 20 px high on a screen (39 px wide), 40 px for the stacked lockup, and GATTA never under 8 px high. In print, 8 mm high.
- **Colours**: teal (`--wordmark`: #08806F on light, #4FCBB3 on dark); paper #F4EFE4 on the teal field; plain black or plain white for print, embossing or a one-colour stamp.
- **Moving**: only in the intro, where its letters join and the word flies to the header. Nowhere else.
- **Never**: stretch, slant or rotate it; outline it; add a shadow, glow or gradient; colour it coral, gold or red; set it over a busy photo; set the Latin name first on an Arabic page; add a cat.

### The app mark

Unchanged in round 3: the «ق» of the wordmark on its own, cream on teal, with its two dots as gold coins.

| Part | Value |
|---|---|
| Tile | Teal #08806F. On the home-screen icons it is shaded from above, #0D9A86 to #07705F, so it holds its own next to glossy neighbours; the favicons stay flat. A square for iOS and the maskable icon, which the phone rounds itself; corners of 22.5% for `favicon.svg`, `icon-192.png` and `icon-512.png` |
| Letter | Cream #FFF7EC, the «ق» of Baloo Bhaijaan 2 ExtraBold |
| Dots | Coin gold #F3C25A, flat: no rim, no shine, nothing that could read as a pair of eyes |
| Letter height | 68% of the tile, dots included; 56% in the maskable icon (Android crops it to a circle, so it stays inside the middle 80%); 75% in the favicons, so it survives at 16 px |

Files, all in the site's root and listed in `manifest.webmanifest`: `favicon.svg`, `favicon.ico` (16, 32 and 48 px), `apple-touch-icon.png` (180 px), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`. The share image is `og-image.jpg` (1200 × 630).

- **Never**: put the whole wordmark in the icon (it can't be read at 60 px); use another tile colour on another platform; animate the mark; add a border or a shadow to it.

## 3. Colour

One palette: the brand teal, gold for money, warm neutrals, and one coral for "you owe". Colours have jobs: use the token for the job, never a hex. Every pair keeps WCAG AA in both themes; `tests/design-system.test.js` checks each one.

| Job | Token | Light | Dark | Lowest ratio (light / dark) |
|---|---|---|---|---|
| Page | `--bg` | #F4EFE4 warm paper | #0D1211 | |
| Card, bone | `--surface`, `--surface-2` | #FFFDF8, #EDE6D8 | #141A18, #1B2320 | |
| The teal field | `--field` with `--on-field` | #0B5E52 | #0A3D36 | 6.7 / 10.3 |
| Text | `--text` | #15201D | #F1ECE1 | 12.5 / 11.6 |
| Secondary text | `--text-muted` | #4F5B57 | #A7B0AC | 5.3 / 6.1 |
| **Primary**: what you press | `--accent-solid` with `--on-accent` | #0B5E52 | #4FCBB3 | 7.5 / 9.5 |
| Teal words and links | `--accent-text` | #0A5A4E | #4FCBB3 | 6.5 / 6.8 |
| **Money itself** | `--gold` (marks, figures on the field), `--gold-text` (words) | #E7B243, #7A4E0A | #E7B243 | 6.3 / 9.1 (words) |
| Owed to you | `--positive`, on `--positive-soft` | #0A5A4E | #4FCBB3 | 6.5 / 6.8 |
| You owe: the one coral | `--owe`, on `--owe-soft` | #B23F27 | #FF8D73 | 4.7 / 6.5 |
| Error | `--negative`, on `--negative-soft` | #A3233B | #FF8FA3 | 6.0 / 7.1 |

- **Teal is what you can press, or money coming to you. Coral is money you owe. Red is only for errors. Gold is money itself:** the hero's shares, a total, the short rule under a big figure, the double rule over a sum. Never a button, a badge or an ornament.
- **Where the teal field goes**: the first screen of the home page and the top of a group's page. Nowhere else. Inside the app, teal is an accent on paper.
- One teal button per screen: the thing most people came to do. Everything else is outlined, plain or a link.
- Colour never says anything alone. An amount also has a word or a sign («لك», «عليك», «خالص»), a state has an icon.
- No gradients, no glass, no glow. The only shading is the home-screen icon's soft top-down shade.

## 4. Type

One typeface: **Alexandria**, a modern geometric Arabic and Latin family, variable from 100 to 900, self-hosted (two files, 69 KB together). Nothing is loaded from Google or any other host.

| Weight | For |
|---|---|
| 800 | Headlines, page titles, big figures |
| 700 | Section and card titles, buttons, amounts in a list |
| 600 | Labels, names |
| 400 | Everything people read |
| 100 | The empty figure only («0», «404») |

| Step | Token | Size | Used for |
|---|---|---|---|
| xs | `--fs-xs` | 12 px | Tags, badges, the Latin small capitals |
| sm | `--fs-sm` | 14 px | Secondary text, hints, dates, small buttons |
| md | `--fs-md` | 16 px | Text, fields, buttons |
| lg | `--fs-lg` | 18 px | Card and dialog titles, amounts in a list |
| xl | `--fs-xl` | 20 to 24 px | Section titles |
| 2xl | `--fs-2xl` | 24 to 32 px | The score sheet's amounts |
| 3xl | `--fs-3xl` | 32 to 48 px | Big amounts, the 404 title |
| 4xl | `--fs-4xl` | 40 to 72 px | Page titles, the dashboard's figure |
| display | `--fs-display` | 42 to 102 px | The home page's two headlines |

- **Big and sure on the home page, plain inside the app.** The landing headlines are the largest thing on screen; signed-in screens use them only for a page title and one figure.
- Arabic is never letter-spaced and never set in capitals. Spaced capitals are for short Latin labels only, three words at most.
- Nothing under 12 px. Fields are 16 px, so iPhones don't zoom into them.
- **Money**: two decimals, always (4,066.55). Thousands separated by a comma. «ر.س» after the number in Arabic, SAR in English, never wrapped away from it. Western digits in both languages, the way Saudi banks write amounts.

## 5. Icons

One set: **Lucide** (ISC licence, free for commercial use), with a raffle wheel drawn on the same grid. All of them are in one sprite at the top of `index.html` (`#i-<name>`), written by `Gatta.icon(name, size)`.

- **Grid**: 24 × 24, drawn inside the middle 20 × 20.
- **Line**: 2 px at 24, 1.75 px at 20 and 1.5 px at 16, so all three sizes look equally heavy. Round ends, round corners, no fills: the same hand as the motifs.
- **Sizes**: 16 in small buttons and beside small text; **20 everywhere else**; 24 on the tool cards.
- **Colour**: an icon takes the colour of its words (`currentColor`). On the tool cards all four are teal on pale teal: coral and gold mean money, so they are not decoration.
- **Placement**: before the label, 8 px from it. An icon-only button is at least 44 × 44, with a name for screen readers (`aria-label`). Icons themselves are hidden from screen readers.
- **Right to left**: icons that point somewhere mirror in Arabic: back, forward, log out, transfer. Icons that show time going round or a sign don't.

## 6. Motifs

A few Saudi details, each with one home, all drawn with the same 2 px line, flat fills and small round corners, as if by one hand. **One motif a screen, besides the type.** If a screen feels busy, remove; don't add.

| Motif | Means | Its one home |
|---|---|---|
| **The letters of «قطّة» joining** | People coming together | The intro |
| **The sum that splits** | Everyone's money, then equal shares | The home page's first screen |
| **The parapet (شرفات)** | A Najdi edge, the top of a mud-brick wall | Thin: where the home's teal field ends, and the edge of the sign-in card's head |
| **Bars on one gold line** | Over, under, then even | "How it works" |
| **The Sadu band** | Everyone's threads in one weave | «خالصين» only: the threads weave into one band that divides into equal parts, ending on whole teeth |
| **The score sheet and the cards** | A Baloot evening: «لهم» / «عليهم», a hand dealt | A group's balances, the calculator |
| **The finjan** | "Enough, thank you": the cup's little shake | Beside a member who is square, once |

- **Inside the app** the motifs are rarer still: the teal band at the top of a group, the score sheet, the finjan, «خالصين». Dialogs and forms have none, except the parapet on the sign-in card.
- **Nothing here, not found, not loaded, loading**: typography, not pictures: a thin «0», a thin «404» with the gold rule, words with a way to try again, and a running 2 px line.
- **Never**: confetti, sparkles, emoji, stock 3D shapes, glassy blur, palm trees, camels, coffee pots used as decoration, coins as eyes, or a cat. A motif never frames content, never fills a background, and never sits behind words.

## 7. Space, shape and depth

- **Space**: a 4 px grid. `--space-1` to `--space-8` are 4, 8, 12, 16, 24, 32, 48 and 64 px.
- **Page**: 20 to 48 px from the edge (`--pad`); content at most 1120 px wide.
- **Corners**: 4 and 6 px for small marks, 8 px for buttons, fields and chips, 12 px for cards and dialogs, round for pills and avatars. Nothing rounder.
- **Line**: one weight, 2 px, for every motif and every drawn rule. Hairlines (1 px) only separate rows.
- **Depth**: three shadows, low and warm: `--shadow-sm` (things that sit on the page), `--shadow-md` (a card that lifts), `--shadow-lg` (dialogs and menus). Flat things have a 1 px border.
- **Touch**: anything you press is at least 44 × 44 px.

## 8. Motion

Motion shows money coming together and splitting. It never decorates.

- **Three signature moments, and only three**: the intro (≈ 2.3 s, once a session), the hero sum (≈ 2.3 s, once a visit) and «خالصين» (≈ 1.7 s, once a group).
- **Everything else is quick and quiet**, 600 ms at most: the bars settling, the cards being dealt, the finjan's shake, lists and dialogs. The wheel's spin is the one exception, because the spin is the tool.
- Only position, size and opacity move, so a phone never lays the page out again in the middle of a movement.
- "Reduce motion" gets a calm version that is complete: every final state, reached with a short fade. Weak phones get a flat version of the same moments.
- Nothing loops for more than 5 seconds, except a loading line.
- **Silent**: the site never plays a sound. There is no audio file and no audio code.

## 9. Voice

Talk like the friend in the group who's good with numbers: warm, short, exact.

- **Arabic**: Saudi white dialect, easy for any Arab to read. Asking is the plain imperative Saudi apps use for everyone («اكتب»، «جرّب»), never «أدخل» or «يرجى». Words for people don't assume a gender: «شلّتك», not «ربعك». Next to someone's name, no verb that would say whether they're a man or a woman: «من جيب ريم», «من عند نواف», «سؤال سارة». (A row's «له» and «عليه» follow «العضو», as Arabic does for a member.) Buttons are imperatives too: «أضف», «احفظ», «احذف», «أكّد الرمز», «سوّ القروب»; only Cancel and Close keep their nouns, «إلغاء» and «إغلاق». One action has one name everywhere: «أضفه للقطّة». What happened is said by us, in the plural («سجّلنا المصروف»), never «تم ... بنجاح» or «حدث خطأ». No blame: «ما قدرنا نحفظ، جرّب مرة ثانية».
- **Everyday words**: «الإيميل»، «لازم»، «مو»، «الحين»، «بس»، «مرة ثانية». A password's length is counted in «خانات».
- **English**: plain and friendly, sentence case everywhere ("New group", not "New Group"), contractions are fine. "You", never "the user".
- **Punctuation**: Arabic text uses «،» «؛» «؟» and «…». Quotation marks are «» in Arabic and "" in English. A sentence ends with a full stop in both languages: every error, hint, description and page subtitle. Buttons, labels, titles, placeholders, ranges («من 2 إلى 50 شخص») and one-line confirmations («سجّلنا المصروف») never do. The big statements of L end with one on purpose, because they are said with confidence: «خلّوا القسمة علينا.», «نجمع، نحسب، ونسوّي.», «خالصين.».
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
| لك | you get back | Money owed to you | دائن |
| عليك | you owe | Money you owe | مدين |
| لهم / عليهم | Owed / Owe | The two columns of the score sheet | |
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
