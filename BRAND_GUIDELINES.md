# قطّة / Gatta: brand guidelines

How the brand looks, speaks and moves, wherever it appears: the site, the app icon on a phone, a link shared in a chat. This is direction **«السدو والقهوة»** (rounds 4 and 4.1), staged in round 5 as «المجلس» and in round 5.1 as **«الشريط», the woven band**. The before and after of every screen, in both themes, is in [concept/final-v5.1/index.html](concept/final-v5.1/index.html) (round 5's in [concept/final-v5/index.html](concept/final-v5/index.html)). How the site builds all of this (tokens, files, motion code) is in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). If the two ever disagree, this file says what is intended and the code is fixed to match.

## 1. The idea

«قطّة» is what Saudis call pooling money: everyone puts in, and nobody pays more than their share. The brand tells it with two crafts every Saudi knows, Sadu weaving and Arabic coffee:

- **Weaving is gathering.** What each one paid is a thread of wool, as long as their part. The threads are woven into one band, as everyone's money is gathered into one pot.
- **Sharing is fair to the last thread, and to the last drop.** The band is cut into equal pieces, one a person, all of the same cloth. Under the calculator's answer the dallah does the same with coffee: it holds the whole pot and pours it out, one finjan a person, every cup to exactly the same level, until it is empty. The finjan's little shake means «بس، كفاية»: enough, thank you. Here it means «خالص»: nothing more to pay.

How it should feel:

- **Warm**: wool and paper in window light by day, under one lamp at night; the hospitality of coffee; Saudi without folklore.
- **Crafted**: real materials, gently: wool with its plies and stray hairs, a ribbed cloth, brass that catches the light, porcelain, a fine paper grain. Felt more than seen.
- **Exact**: tabular figures, threads exactly as long as what each one paid, equal pieces and equal cups, amounts that always line up, a dallah that holds exactly what the cups get.
- **Calm where people work**: inside the app, the page and teal; the band comes back only where a figure matters.

Less, but better: every element has to earn its place. One scene a screen, besides the type.

It has nothing to do with cats. No cat, paw, whisker, ear or tail, at any size, anywhere.

## 2. Logo

### The wordmark

«قطّة», drawn from Baloo Bhaijaan 2 ExtraBold and kept as a drawing (`#g-word` in `index.html`), so it looks right before any font has loaded. Never type the word in a font in its place. The site's typefaces changed in rounds 3, 4 and 5; the wordmark did not.

Not on the dallah: engraved on its brass in round 5.3, as you asked, it couldn't be read at phone sizes, so the dallah carries no name and no «ق» either (DECISIONS.md, round 5.3's calls, Z6).

The Latin name is **GATTA** in spaced capitals (`#g-gatta`). It only ever appears beside or under the Arabic wordmark, never alone as the logo.

| Lockup | How | Where |
|---|---|---|
| Wordmark | «قطّة» alone | The header on every screen and on the 404 page (48 px high; 38 px up to 640 px wide, 34 px under 360), the loading screen, the intro |
| Side by side | GATTA on the wordmark's baseline, 0.31 H tall, 0.37 H away (H = the wordmark's height) | Not on the site since round 5; for print and partners' pages |
| Stacked | GATTA centred under the wordmark, 0.2 H tall, 0.1 H below it | The sign-in card |

- **Clear space**: x is a fifth of H, about one dot of the «ق». Keep 2x clear on every side: no text, edge or picture inside it.
- **Smallest size**: 20 px high on a screen (39 px wide), 40 px for the stacked lockup, and GATTA never under 8 px high. In print, 8 mm high.
- **Colours**: teal (`--wordmark`: #08806F on light, #4FCBB3 on dark); cream on the app mark's teal tile; plain black or plain white for print, embossing or a one-colour stamp.
- **In the header** it is a link to the home page («/»), named «قطّة: الصفحة الرئيسية» ("Gatta: home page"), on every screen and on the 404 page. Its target is at least 44 px high; the keyboard's focus ring sits 4 px around it; a pointer over it lightens the drawing to 78%, while the focus ring stays sharp.
- **Moving**: only in the intro, where it is woven in row by row on an empty loom, on the first screen's own ground, and then flies to the header, landing on the header's size exactly, whatever it is. Nowhere else.
- **Never**: stretch, slant or rotate it; outline it; add a shadow, glow or gradient; colour it coral, gold or red; set it over a busy photo or over the Sadu; set the Latin name first on an Arabic page; add a cat.

### The app mark

Unchanged since round 2: the «ق» of the wordmark on its own, cream on teal, with its two dots as gold coins.

| Part | Value |
|---|---|
| Tile | Teal #08806F. On the home-screen icons it is shaded from above, #0D9A86 to #07705F, so it holds its own next to glossy neighbours; the favicons stay flat. A square for iOS and the maskable icon, which the phone rounds itself; corners of 22.5% for `favicon.svg`, `icon-192.png` and `icon-512.png` |
| Letter | Cream #FFF7EC, the «ق» of Baloo Bhaijaan 2 ExtraBold |
| Dots | Coin gold #F3C25A, flat: no rim, no shine, nothing that could read as a pair of eyes |
| Letter height | 68% of the tile, dots included; 56% in the maskable icon (Android crops it to a circle, so it stays inside the middle 80%); 75% in the favicons, so it survives at 16 px |

Files, all in the site's root and listed in `manifest.webmanifest`: `favicon.svg`, `favicon.ico` (16, 32 and 48 px), `apple-touch-icon.png` (180 px), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`. The share image is `og-image.jpg` (1200 × 630): the first screen itself, rendered by the site: by day: the wordmark in the header, the line «نجمع القطّة سوا، ونقسمها بالعدل.», and under it the band cut into four pieces, a name over each (أنت، الثاني، الثالث، الرابع) and 95 under it. `concept/brand/og-image.css` says how to render it again.

- **Never**: put the whole wordmark in the icon (it can't be read at 60 px); use another tile colour on another platform; animate the mark; add a border or a shadow to it.

## 3. Colour

One palette: the brand teal, gold for the coffee and money, warm paper and charcoal, one coral for "you owe", and the dyes of the wool kept for the threads and the band. Colours have jobs: use the token for the job, never a hex. Every pair keeps WCAG AA in both themes; `tests/design-system.test.js` checks each one.

| Job | Token | Light | Dark | Lowest ratio (light / dark) |
|---|---|---|---|---|
| Page, warm paper | `--bg` | #F6F0E4 | #15120E | |
| Card, quiet panel | `--surface`, `--surface-2` | #FFFCF5, #EDE4D2 | #1D1914, #26201A | |
| Text, charcoal | `--text` | #1F1A14 | #F3EBDD | 12.7 / 12.4 |
| Secondary text | `--text-muted` | #5C5244 | #B9AD99 | 5.6 / 6.7 |
| **Primary**: what you press | `--accent-solid` with `--on-accent` | #0B6E5F | #46CDB7 | 5.8 / 9.1 |
| Teal words, shares, links | `--accent-text` | #095E51 | #5FD6C1 | 6.1 / 8.0 |
| Owed to you | `--positive`; its thread `--positive-solid` | #095E51; #0E7C6B | #5FD6C1; #2DB29C | 6.1 / 8.0; 5.0 / 6.6 (mark) |
| You owe: the one coral | `--owe`; its thread `--owe-solid` | #B23F27; #D65A3A | #FF8D73; #F07A5E | 4.6 / 6.5; 3.8 / 6.4 (mark) |
| Error | `--negative` | #A3233B | #FF8FA3 | 6.0 / 7.1 |
| Money marks | `--gold` | #A2752B | #E2B45C | 3.6 / 9.1 (mark) |
| **The coffee** | `--coffee` | #D6A54E | #C99B46 | inside the finjan |
| A pot's total in words | `--gold-text` | #7A4E0A | #E9BB5C | 6.3 / 9.8 |
| **The Sadu dyes** of the wheel's rim: madder red, cream | `--sadu-red`, `--sadu-cream` | #9A3626, #EFE3C8 | #B9473A, #E6D8BB | |
| **The wool's dyes**: the hero's threads and the band, teal, gold and madder red | `--yarn-1`, `--yarn-2`, `--yarn-3` | #0B6E5F, #C8902C, #9E3524 | #2DB29C, #E0AE4E, #D8634C | in the wool, never text |
| The band's goat-hair black and cream | `--weave-dark`, `--weave-light` | #231C15, #EFE3C8 | #0D0A07, #E9DCC0 | in the band only |
| The intro's warp: the empty loom | `--loom` | #C1B29B | #4B3F2E | |
| The warp: the empty track a thread is spun along | `--warp` | #DCCFB6 | #332A21 | 1.36 / 1.33: seen on an ordinary screen, still faint |

**One theme at a time, everywhere.** In the light theme every part of the site is paper in window light: the first screen, the intro, the header, the cards and the scenes. In the dark theme every part is the lamp-lit night. Nothing wears the other theme, and a switch (the system's setting or the site's toggle) changes everything at once, even in the middle of the film. Each is designed, not inverted: by day two bars of window light cross the paper and the wool casts warm, soft shadows on it; at night the lamp lights the band and the edges fall into shadow.

- **Teal is what you can press, a share, or money coming to you. Coral is money you owe. Red is only for errors. Gold is the coffee, the brass and money itself:** every pot (a group's total, the expenses' total, the sums in «كيف تشتغل قطّة؟»). Never a button, a badge or an ornament.
- **The dyes stay in the wool**: the hero's threads and band, the band cut to size for «خالصين», along the foot of the stage cards and in the sign-in card, the threads of «كيف تشتغل قطّة؟», and the wheel's rim. There they are dyes, not signals. Never a background, never behind words.
- **The stage cards are for the figures that matter**: your balance on the dashboard, a group's top, the transfer you confirm, «خالصين». They carry a corner of the theme's light and the band along their foot, light by day and dark at night. Everything you work on stays plain.
- One teal button per screen: the thing most people came to do. Everything else is outlined, plain or a link.
- Colour never says anything alone. An amount also has a word or a sign («لك», «عليك», «خالص»), a state has an icon.
- **Gradients are light on a material**: the light across the wool, the band's drape, the brass, the porcelain, the window light on the paper by day, the lamp's warmth and the shade beyond it at night. Never a decorative wash; no glass, no blur. The app icon keeps its soft top-down shade.

## 4. Type

Two typefaces, both self-hosted: nine files, 167 KB together. A first visit to an Arabic page loads the three Arabic ones, 92 KB, and the language switch's «EN», a 2.5 KB cut of Zain's bold; an English page loads its three, 63 KB. The other language's files come later, for a name typed in it in the calculator. Nothing is loaded from Google or any other host.

- **Zain**, for every word: a clean, open Arabic text face with a matching Latin, in two weights. Its digits are tabular. Its Latin 800 sets the English headings.
- **Kufam**, for Arabic headings only, at 800: a modern Kufi, square like the weave, so the headings and the Sadu speak the same geometry, with every letter drawn the way people read it (its «ج» is never mistaken for a «ب»). Never for body text, labels or amounts. Round 5 chose it again against 25 other Arabic faces (DECISIONS.md, V5).

| Face, weight | For |
|---|---|
| Kufam 800 | Arabic headlines, section and page titles, step and dialog titles, «خالصين», the wheel's winner |
| Zain 800, Latin | The same headings in English |
| Kufam 400 | The hero's figures and «404»: a file of its ten digits |
| Zain 700 | Big figures, buttons, labels, names, amounts in a list |
| Zain 400 | Everything people read |

| Step | Token | Size | Used for |
|---|---|---|---|
| xs | `--fs-xs` | 14 px | Tags, badges, the Latin small capitals |
| sm | `--fs-sm` | 16 px | Secondary text, hints, dates, small buttons |
| md | `--fs-md` | 18 px | Text, fields, buttons |
| lg | `--fs-lg` | 20 px | Card titles, amounts in a list, the main button on the home page |
| xl | `--fs-xl` | 22 to 26 px | Dialog titles, a balance, a transfer |
| 2xl | `--fs-2xl` | 26 to 34 px | A group's figures, an amount being typed, the expenses' total |
| 3xl | `--fs-3xl` | 34 to 52 px | A transfer's amount, the calculator's answer in the dashboard |
| 4xl | `--fs-4xl` | 42 to 74 px | The calculator's answer, the dashboard's figure, a month's total |
| figure | `--fs-figure` | 28 to 48 px | A group's total |

Kufam's headings have their own steps, smaller than the figures': Kufam is wide and its letters are big for their size.

| Step | Token | Size | Used for |
|---|---|---|---|
| head-sm | `--fs-head-sm` | 22 to 30 px | Step titles, the sign-in and reset titles |
| head-md | `--fs-head-md` | 26 to 44 px | Page titles, a group's name, the 404 title, the wheel's winner |
| head-lg | `--fs-head-lg` | 28 to 52 px | «كيف تشتغل قطّة؟», the calculator's and the tools' titles |
| «خالصين» | its own | 36 to 56 px | The word, under the cups |
| hero | its own | 38 to 76 px, and on a desktop at most a tenth of the screen's height | The home page's headline |

Zain is drawn small on its body, so its steps are a little larger than a typical Latin scale: Arabic at 18 px reads like Latin at 16.

- **Big and sure on the home page, plain inside the app.** The landing headline is the largest thing on screen; signed-in screens use the display face only for a page title, a dialog's title and «خالصين».
- Arabic is never letter-spaced and never set in capitals. Spaced capitals are for short Latin labels only, three words at most.
- Nothing under 14 px, and 14 px only for a label of a word or two; a sentence is 16 px at least. Fields are 18 px on touch screens, so iPhones don't zoom into them.
- **No word alone on a last line.** Titles balance their lines; other text avoids a lone last word. Every title the site writes fits on one line on a 360 px phone, and the headline on two.
- **Money**: two decimals, always (4,066.55). Thousands separated by a comma. «ر.س» after the number in Arabic, SAR in English, never wrapped away from it. Western digits in both languages, the way Saudi banks write amounts.

## 5. Icons

One set: **Lucide** (ISC licence, free for commercial use), with a raffle wheel drawn on the same grid. All of them are in one sprite at the top of `index.html` (`#i-<name>`), written by `Gatta.icon(name, size)`.

- **Grid**: 24 × 24, drawn inside the middle 20 × 20.
- **Line**: 2 px at 24, 1.75 px at 20 and 1.5 px at 16, so all three sizes look equally heavy. Round ends, round corners, no fills: the same hand as the threads and the rules.
- **Sizes**: 16 in small buttons and beside small text; **20 everywhere else**; 24 on the tool cards.
- **Colour**: an icon takes the colour of its words (`currentColor`). On the tool cards all four are teal on a round plate of pale teal: coral and gold mean money, so they are not decoration.
- **Placement**: before the label, 8 px from it. An icon-only button is at least 44 × 44, with a name for screen readers (`aria-label`). Icons themselves are hidden from screen readers.
- **Right to left**: icons that point somewhere mirror in Arabic: back, forward, log out, transfer. Icons that show time going round or a sign don't.

## 6. Motifs

Each Saudi detail has one home. The objects (the threads, the band, the dallah, the finjans) are painted with light: wool as twisted plies with stray hairs and a light across it, the cloth ribbed under a soft drape, brass with a highlight and a dark core, porcelain with a gold rim, all under the theme's light (a window by day, the lamp at night). Icons, threads and rules are drawn with the one 2 px line. **One scene a screen, besides the type.** If a screen feels busy, remove; don't add.

| Motif | Means | Its home |
|---|---|---|
| **«قطّة» woven in** | Everyone's threads make the name | The intro, on an empty loom |
| **The threads, woven and cut**: three threads of wool as long as what each one paid, woven into one band of 380, cut into four equal pieces of 95 | Gathered, then shared fairly | The home page's first screen and the share image |
| **The dallah and the finjans** | Sharing it fairly: the dallah holds exactly the pot and pours every cup to the same level, until it is empty. A Saudi dallah as it really is, in polished brass (a picture rendered from its geometry since round 5.3, its shine staying where the room's light is as it tips): the long curved beak, the round belly with its engraved band, the waisted neck, the stepped lid with its crescent finial, the strap handle; no name on it (the wordmark, engraved, couldn't be read on a phone: round 5.3); small handleless porcelain finjans with a gold rim, each poured a third full at most | The calculator's answer, and nowhere else |
| **The band** | Everyone's threads in one cloth | Cut to size: whole beside the sign-in form, across «خالصين», along the foot of the stage cards; its four pieces in «كيف تشتغل قطّة؟»; its Sadu red and cream in the wheel's rim |
| **A thread of wool** | How much each one paid; how much is owed, and which way | The hero, the first step of «كيف تشتغل قطّة؟», a group's balances, the calculator's who-paid-what |
| **The finjan's shake** | «بس، كفاية»: enough, nothing more to pay | Beside a member who is square, once; the empty cups on «خالصين» |
| **An empty finjan** | Nothing poured yet | Empty states; a group's card when you're square |

- **Inside the app** the motifs are rarer still: the stage cards with their woven trim, the balance threads, the finjan, «خالصين». Forms have none; dialogs only the transfer being confirmed, on a small stage card.
- **Nothing here, not found, not loaded, loading**: an empty finjan; an empty loom with one loose thread, over «404»; words with a way to try again; a running 2 px line.
- **Never**: confetti, sparkles, emoji, stock 3D shapes, glassy blur, palm trees, camels, a ball of yarn (a cat's toy), a dallah or a Sadu pattern used as decoration, coins as eyes, or a cat. A motif never frames content, never fills a background, and never sits behind words.

## 7. Space, shape and depth

- **Space**: a 4 px grid. `--space-1` to `--space-8` are 4, 8, 12, 16, 24, 32, 48 and 64 px.
- **Page**: 20 to 56 px from the edge (`--pad`); content at most 1200 px wide.
- **Corners**: small and square, as woven things are: 2 px for threads and small marks, 4 px for buttons, fields and chips, 6 px for small panels and stage cards, 8 px for cards and dialogs, round for pills, avatars and the tools' icon plates. Nothing rounder.
- **Line**: one weight, 2 px, round caps and joins, for icons, threads and drawn rules. Hairlines (1 px) separate rows and sit over totals.
- **Depth**: three shadows, low and warm: `--shadow-sm` (things that sit on the page), `--shadow-md` (a card that lifts), `--shadow-lg` (dialogs and menus). Flat things have a 1 px border. In a scene each object casts a soft shadow: a warm one on the paper by day, a deeper one under the lamp at night.
- **Texture**: a fine paper grain on the hero, the stage cards, the steps of «كيف تشتغل قطّة؟», the tool cards and the dialogs. Felt more than seen.
- **Touch**: anything you press is at least 44 × 44 px.

## 8. Motion

Motion shows money being gathered and shared. It never decorates. Things move with weight: they lift before they travel, follow through, and settle.

- **Four signature moments, and only four**: the weave of the intro (≈ 2 s after a still opening frame, once a session); the hero's film (the threads are pulled in, woven into one band and cut into four equal pieces: ≈ 5.3 s, once a visit); the pour in the calculator (5 to 10 s by the number of cups, each cup poured slowly enough to watch, for the first answer of a visit; later answers glide in place within 400 ms; «صبّ مرة ثانية» pours again, a tap finishes it); and «خالصين» inside the app (≈ 2 s, once a group).
- **The threads have weight**: each is pulled in from beyond the screen's edge, peeks in, gives a little, runs, overshoots and comes taut; the shuttle crosses with a light riding it; the cloth is beaten in; the pieces part and settle.
- **The pour is physical, and it is served as Saudi coffee is** (round 5.3): the coffee is honey-gold and clear, never dark; the dallah starts full and its window shows the coffee falling by each cup's share; over each cup it tips, pours, comes back up a little and moves on, tipping further as it empties (46° to 72°); the stream narrows as it falls, catches the light and wavers, then thins and breaks into a drop or two; a finjan gets a third of a cup at most, with rings where the stream lands and a sway as it settles; a little steam rises from the cups and the beak: by day faint and warm white, never smoke; at night white. Under each cup, the person's name and their amount.
- **Everything else is quick and quiet**, 600 ms at most for each part: a finjan's shake, the threads spun out in «كيف تشتغل قطّة؟», lists and dialogs. The wheel's spin is the one exception, because the spin is the tool.
- Only position, size and opacity move, so a phone never lays the page out again in the middle of a movement.
- "Reduce motion" gets a calm version that is complete: every final state, without anything travelling. Weak phones get a flat version of the same moments: the threads come straight in and the band is woven without its light, its beat or the scissors; the cups fill together while the dallah stays put and empties.
- Nothing loops for more than 5 seconds, except a loading line.
- **Silent**: the site never plays a sound. There is no audio file and no audio code.

## 9. Voice

Talk like the friend in the group who's good with numbers: warm, short, exact.

- **Arabic**: Saudi white dialect, easy for any Arab to read. Asking is the plain imperative Saudi apps use for everyone («اكتب»، «جرّب»), never «أدخل» or «يرجى». Words for people don't assume a gender: «شلّتك», not «ربعك». Next to someone's name, no verb that would say whether they're a man or a woman: «من جيب ريم», «من عند نواف», «سؤال سارة». (A row's «له», «عليه», «دفع» and «قطّته» follow «العضو», as Arabic does for a member.) **The site never guesses the reader's gender**: its example starts from «أنت», written the same for him and her, and has no names («أنت، الثاني، الثالث، الرابع») until the visitor picks «شباب» or «بنات» under the home page's scene; the examples inside fields use names given to boys and girls alike (نور، جود، ريان) until then; the example's sentences put no verb after a name («ومحفظة الرابع في البيت»). Buttons are imperatives too: «أضف», «احفظ», «احذف», «أكّد الرمز», «سوّ القروب», «صبّ مرة ثانية»; only Cancel and Close keep their nouns, «إلغاء» and «إغلاق». One action has one name everywhere: «أضفه للقطّة». What happened is said by us, in the plural («سجّلنا المصروف»), never «تم ... بنجاح» or «حدث خطأ». No blame: «ما قدرنا نحفظ، جرّب مرة ثانية».
- **Everyday words**: «الإيميل»، «لازم»، «مو»، «الحين»، «بس»، «مرة ثانية». A password's length is counted in «خانات».
- **Plain words, pictures for the metaphor**: the band shows the weaving and the dallah the pouring; the words never do («ننسجها», «نصبّها» and the like are out). The one exception is the replay button under the pour, «صبّ مرة ثانية», which names what it does.
- **The share is «قطّة», never «حصّة»**: your own amount is «قطّتك» («قطّتي هالشهر», «أضفها لقطّتي»), the per-person amount «قطّة كل واحد» («قطّة كل واحد 95 ر.س», kept on one line with no-break spaces), a member's own amount «قطّته», in their row. Over each cup of the calculator's pour: the person's name and their amount. In "who paid what", weights are counted in qattas: «كل واحد عليه قطّة (1)، واكتب 2 للي يدفع الضعف.» Where the brand word would be awkward, plain «لك / عليك» (and «له / عليه» for a member).
- **Before a name, «إلى»**: «تحويل 95 ر.س من نواف إلى ريم» reads cleanly; «لـ» joined to a name by a space shows as a stray letter.
- **Spelling**: tanween on the letter before the alif («مجانًا»، «مثلًا»، «تلقائيًا»).
- **English**: plain and friendly, sentence case everywhere ("New group", not "New Group"), contractions are fine, straight apostrophes. "You", never "the user".
- **Punctuation**: Arabic text uses «،» «؛» «؟» and «…». Quotation marks are «» in Arabic and "" in English. A sentence ends with a full stop in both languages: every error, hint, description, page subtitle and the tagline. Buttons, labels, titles, placeholders, ranges («من 2 إلى 50 شخص») and one-line confirmations («سجّلنا المصروف») never do. The two big statements end with one on purpose, because they are said with confidence: «نجمع القطّة سوا، ونقسمها بالعدل.» and «خالصين.».
- **Numbers**: exact, never "about". Names stay as people wrote them.

### Glossary

| Arabic | English | Means | Not |
|---|---|---|---|
| قطّة | Gatta | The brand | |
| القطّة | the pot | The money everyone puts in | قطّة for a group |
| قطّتك، قطّتي | your share, my share | Your own part of the pot | حصّتك، نصيبك |
| قطّة كل واحد | each person's share, … each | The per-person amount | حصّة كل واحد، على كل واحد (as a label) |
| قطّته | (their) share | A member's own part, in their row | الحصّة |
| القطّات (in "who paid what") | shares | How many parts a person pays: 1 each, 2 for double | الحصص، الأوزان |
| القروب، قروباتي، قروب جديد | group, My groups, New group | People sharing costs in the app | مجموعة، قطّاتي |
| صاحب القروب | owner | Whoever made the group | منشئ، Creator |
| الأعضاء، عضو | members, member | The people in a group | |
| مصروف، مصاريف | expense, expenses | Something somebody paid for | فاتورة (except a real bill) |
| لك | you get back | Money owed to you | دائن |
| عليك | you owe | Money you owe | مدين |
| لهم / عليهم | Owed / Owe | The two lists of a group's balances | |
| خالص، خالصين | settled, all settled | Nobody owes anything | مسدّد، تمت التسوية |
| تحويل، حوّل | transfer, pay | Money from one person to another | دفعة |
| مين يحوّل لمين | Who pays whom | The suggested transfers | |
| الحاسبة | the calculator | The quick calculator | |
| صبّ مرة ثانية | Pour again | Replay the pour under the calculator's answer | |
| شلّتك | your friends | The people themselves, in a sentence | the thing in the app |
| ر.س | SAR | Saudi riyals, after the number | SR، ريال (in amounts) |
| فكّنا من الحيرة | Help us decide | The raffle wheel and polls | |
| مين بيجيب وش؟ | Who's bringing what? | The shared checklist | |
| دفتر الذمّة | IOU ledger | Who owes whom, outside a group | |
| قطّتي هالشهر | My share this month | Your share of this month's pots, against a budget | حصّتي، قطّاتي |
| أسماء المثال: شباب \| بنات | Example names: Guys \| Girls | Which names the home page's example uses | |
| دخول | Log in | Signing in: the tab, the button and the header | تسجيل الدخول (on a button or tab) |
| أدوات الطلعة | Outing tools | The four tools | قائمة الأدوات |
