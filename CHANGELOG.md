# Changelog

Newest first. The redesign lives on branch `creative-redesign`; the plan is in [CREATIVE_CONCEPT.md](CREATIVE_CONCEPT.md).

## Round 5.3: the coffee pour, as Saudi coffee is served (tag `redesign-v5.3`)

Started from round 5.2 (`redesign-v5.2`), saved first as `backup-before-v5.3` ([RESTORE.md](RESTORE.md) has the commands to go back). Only the calculator's pour changed; choices are in [DECISIONS.md](DECISIONS.md) (round 5.3, and round 5.3's calls). Your calls on it (2 January 2027) are in this entry too. Four strings changed with them, all for the names under the cups ([COPY_CHANGES.md](COPY_CHANGES.md)).

**Changed**
- **The dallah is a picture of polished brass** (`dallah.webp`, 23 KB), rendered from its geometry by `tools/dallah.mjs`: the long curved beak opening like a bird's, the round belly with an engraved band and the window on the coffee, the waisted neck with its ring, the stepped lid, the crescent finial, the strap handle with its thumb rest, on a soft shadow. The finjans are redrawn in white porcelain with a gold rim (`tools/art.mjs`). Both are seen from 26° above, so the coffee in a cup shows over its rim. As the dallah tips, its shine stays where the room's light is: nine more pictures of it, tipped every 8° up to 72° and lit as the room lights it then (`dallah-8.webp` … `dallah-72.webp`, 22 to 23 KB each), are fetched as the calculator comes within a screen's height and laid over it in turn. Weak phones, reduced motion and a pour before they arrive keep the one picture. The dallah carries no name.
- **The coffee is Saudi coffee:** honey-gold and clear, a little darker where it is deep, golden at its edge, with a thin line of foam; a deeper amber in the dallah's window, where the eye looks through the whole belly.
- **The stream is liquid:** clear amber, narrowing as it falls, light along its edge and running down it, wavering a little. It thins and breaks as the beak comes up, and two drops follow. Rings spread where it lands, the coffee rises and sways as it settles, and a little steam rises from the cups and from the beak: by day faint and warm white, in two wisps, so it never reads as smoke; at night white, in four.
- **Served as a host serves:** each finjan gets a third of a cup at most, by volume; the others in proportion. Over each cup the dallah tips, pours, comes back up a little, moves to the next cup and pours again; it tips further as it empties (46° to 72°).
- **Slower, with the moves between cups tighter:** the coffee flows for 1 s a cup up to four cups (0.8 s with eight), the move between cups takes 350 ms down to 150, with a moment before the first tilt and a calm set-down: 5.25 s for two cups, 8.46 s for four, 10.45 s for eight (3.4 s for one).
- **Each cup has its person's name over their amount** («نور» over «95 ر.س»): the names typed in «مين دفع كم», otherwise «أنت، الثاني، الثالث…», or the «شباب | بنات» names once picked. A long name ends in «…», with the whole name in its title. Crowded labels go a size smaller, then every other one a line lower, then drop «ر.س», and move apart as little as they can. Screen readers hear every name with its amount after the answer. «قطّته» is no longer over the cups.
- **Kept:** the floor line under the cups, a tap finishes it, «صبّ مرة ثانية» fills the dallah again and pours again, reduced motion shows the poured cups at once, weak phones get the cups filling together, it plays by itself once a visit, later answers glide in place, and more than eight people show as eight cups and «+N».

**Fixed**
- The dallah's foot could dip close to the cups on its right as the beak came up after a pour: it now always clears them.
- A frame was lost as each cup's coffee came into sight over the rim. The coffee now starts just inside the rim, clear, so it is drawn before it shows.
- A brand-new browser's first pour lost three or four frames: the still picture drawn before it, out of sight, left out the coffee. It now draws it at a full share.
- **Steady layers** (from `try-v5.3-layers`, your call): every part the pour moves takes its layer in the still picture before the pour, each cup's parts keep theirs to its end, and the stream's shape is cut on a part that doesn't move by itself. A brand-new browser's first pour waits less at its very start, and the phone no longer loses a frame at the third cup.

**Tried and not kept**
- **The wordmark engraved on the dallah** (your call): «قطّة» recessed in the brass of its shoulder, catching the light. At 360 to 390 px it was a smudge 10 to 18 px wide, so it came out, with no «ق» in its place ([DECISIONS.md](DECISIONS.md), round 5.3's calls, Z6).

Tests: 125, all passing. Round 5.3 added 4: a cup holds a third; pour.js, pour-core.js and the CSS use the numbers the drawing tools print, for the dallah and for the finjans; a rising coffee starts just inside the rim, clear. Your calls added 5 and replaced 1: the coffee flows 0.8 to 1 s a cup, and four cups take about 8.5 s (it replaces the old timing test); crowded labels move apart as little as they can; the tilt pictures, one every 8°, fetched only near the calculator; the stream's shape is cut on a part that doesn't move by itself; the cups' own names go on from the example's. The level and warm-up tests follow the pour.

## Round 5.2: the coffee's warm-up, measured (tag `redesign-v5.2`)

Started from the tag `redesign-v5.1`. Nothing on the site changes. This round checked round 5.1's invisible copy of the coffee's drawings, and looked into the pauses in the pour ([DECISIONS.md](DECISIONS.md), round 5.2).

**Checked**
- **The invisible copy takes no tap, click or scroll.**
  - On a phone, every tap on the button under it reached the button and did its job.
  - On a desktop, every click on a button did, within 3 ms.
  - Focus never enters it, and every scroll moved the page.
  - In a brand-new browser, a tap or a scroll during its burst waits about a quarter of a second for the graphics card. On a later visit it waits 23 to 62 ms.
- **The pauses in the pour don't come from the copy.** In a brand-new browser, about one first pour in ten misses a frame or more, with or without it (6 of 60 visits each).

**Tried and dropped**
- **Warming the coffee's drawings when the calculator nears,** at an idle moment once the calculator is within a screen's height. It is that near as soon as the first scroll starts, so the burst landed in that scroll: 0.26 to 0.38 s in every visit, where the copy after the film waits 77 ms at most. The pauses stayed (9 of 60).

Tests: 117, unchanged.

## Round 5.1: «الشريط», the woven band (tag `redesign-v5.1`)

Started from the tag `redesign-v5`, also saved as `backup-before-v5.1` ([RESTORE.md](RESTORE.md) has the commands to go back). Two notes from testing round 5: the dallah didn't belong in the first screen, and the light theme was broken in the hero. So the first screen tells the story in wool again (round 4's threads, rebuilt with round 5's craft), the dallah pours only in the calculator, and every part of the site follows the theme. Choices are in [DECISIONS.md](DECISIONS.md) (round 5.1), the one changed string in [COPY_CHANGES.md](COPY_CHANGES.md), and every screen of v5 beside v5.1, in both themes, in [concept/final-v5.1/](concept/final-v5.1/index.html).

**Added**
- **The hero «الشريط».** What each one paid is a thread of wool as long as their part of the pot: 240, 80, 60, and nothing for the fourth.
  - The film: the threads are pulled in from beyond the screen's edge, a name and a figure at each tip; each peeks in, gives a little, runs, overshoots and comes taut.
  - The names go, and the threads come down onto one line, end to end: the band's whole width, 380.
  - A shuttle crosses, and the band opens behind it where the threads were, with a light riding it and «القطّة 380» over it. The cloth is beaten in.
  - Three snips, and the four pieces part, a name over each and 95 under it.
  - About 5.3 s, once a visit. A tap, scrolling it away or leaving the tab finishes it.
- **Wool you can see:** twisted plies with stray hairs (two small tiles, `--wool` and `--wool-halo`, drawn by `tools/hero-scene.mjs`), a light across each thread and a soft shadow on the paper. The band is ribbed and draped, and each quarter of it is one tile of the cloth, so the four pieces are the same cloth.
- **A daylight hero and intro:** warm paper, two bars of window light, soft warm shadows. At night, the lamp. Both are designed, not inverted.
- **The intro on an empty loom,** on the hero's own ground: the warp and the word faint on it, still until the browser's first picture is on the screen (then 300 ms at most). The shuttle weaves «قطّة» in seven rows, each leaving a thread in one of the hero's dyes. The word flies to the header, and the hero's threads follow 150 ms later, so the intro and the hero are one film.

**Changed**
- **One theme at a time, everywhere.** Round 5's night stage is gone. In the light theme the hero, the intro, the header, the stage cards, «خالصين», the sign-in card and the calculator's scene are light; in the dark theme they are all dark. A switch (the system's setting or the toggle) changes everything in the same frame, the film included, and the first picture is always in the right theme.
- **The stage cards inside the app** (your balance, a group's top, the transfer you confirm) are light cards by day, with a corner of window light and the paper's grain. At night they keep the lamp.
- **One band through the whole site:** the hero's cloth (`#g-band`, a teal field with eyes of gold, madder red and cream) is also the stage cards' trim, «خالصين»'s band and the sign-in card's. Round 5's red band is gone; the wheel keeps its Sadu red and cream.
- **The dallah pours only in the calculator,** exactly as in round 5: the level falling cup by cup, the tilt as it empties, «صبّ مرة ثانية», the skip, reduced motion and the flat version. Its styles moved to `scenes.css`, and its scripts load with the calculator, below the first screen.
- **«كيف تشتغل قطّة؟»:** the first step's threads are in the hero's dyes and wool, and the second step shows the band's four pieces instead of four cups.
- **The 404 page:** an empty loom with one loose thread, instead of the dallah tipped over an empty cup.
- **The share image** is the new first screen by day: the headline over the band cut into four, a name over each and 95 under it. Its description says so.
- **The hero's figures** use Kufam 400's digits, the 404's file (5.6 KB, not preloaded).

**Fixed along the way**
- **The jump at the start of a first visit.** A brand-new browser ticks animation frames for a few hundred ms before it shows anything, so the intro was already moving when it was first seen. The still frame now waits for the browser's paint timing and two steady frames, 300 ms at most. In a fresh profile the intro and the film run at 58 to 60 frames a second from their first frame of motion, at full speed and with the processor slowed four times.
- **Dropped frames mid-film on slow machines.** 17 of the film's 88 animations ran on the page's thread, because some parts had two animations of the same property at once. Each part's moves are now one animation, and 75 of 79 run on the compositor (the other four change nothing on screen).
- **A hitch at the start of the first pour.** At rest the coffee, the stream and its drop, the ripples and the steam are clear, so a brand-new browser had never drawn them, and it compiled the graphics card's programs for them as the pour began: 0.1 to 0.2 s without a new frame (half a second in one visit with the processor slowed 4×). In round 5 the hero's dallah had paid for that on the first screen. Now the first pour of a page draws them once, out of sight, and starts when the frames come steadily, 300 ms at most: about 0.1 s later in a brand-new browser, two or three frames otherwise. Nothing else about the pour changed.
- **A stall in the first scroll.** Since this round the first screen draws no coffee: the finjan first appears in the last step of «كيف تشتغل قطّة؟», and the dallah's scene in the calculator. A brand-new browser compiled the graphics card's programs for them as the first scroll reached them: 0.1 to 0.3 s without a new frame. In round 5 the hero's dallah and cups had paid for that on the first screen. Now copies of both are drawn once, out of sight, the first time the page is still after the film, and taken away when the frames come steadily, 600 ms at most. Nothing on the screen changes.
- The sign-in dialog's close button was night cream, invisible by day.
- The pot's label rolled out before its hold had ended.
- «خالصين» by day showed an edge at the foot of its scene.

Tests: 110 → 117, none removed; four of round 5's stage tests now check the new hero.

## Round 5: «المجلس», a night majlis (tag `redesign-v5`)

Started from the tag `redesign-v4.1`, also saved as `backup-before-v5` ([RESTORE.md](RESTORE.md) has the commands to go back). The same soul, staged: «السدو والقهوة» in a night majlis, made of paper, wool, brass and porcelain under one lamp, with a dallah that empties with every cup, and the same craft inside the app. Choices are in [DECISIONS.md](DECISIONS.md) (round 5), the audit they answer in [V5_AUDIT.md](V5_AUDIT.md), every changed string in [COPY_CHANGES.md](COPY_CHANGES.md), and every screen of v4.1 beside v5 in [concept/final-v5/](concept/final-v5/index.html).

**Added**
- **The night majlis**, the first screen, in both themes. One lamp burns behind the dallah, the Sadu band runs across the wall, four porcelain finjans sit on the floor, and the room beyond is in shadow. While the stage is under the header, the header and the browser's bar take its colours.
- **The hero's film.** As the intro's word flies to the header, the lights come up and the camera settles in on the dallah. The band's four strips are woven in from either side. Then the dallah lifts with the whole pot (380) and pours 95 into each cup. It plays once a visit; a tap, scrolling or leaving the tab finishes it.
- **A brass dallah with a window.** The coffee shows through a cutaway in its belly.
  - After each cup the level falls by that cup's share of the belly's volume, and the dallah tips further as it empties (46° to 84°). A little coffee stays at the bottom (7%).
  - `pour-core.js` holds the maths, tested without the page. `tools/art.mjs` draws the dallah and the finjans, and `tools/hero-scene.mjs` the scene.
- **Materials:** a fine paper grain, wool ribs and a drape on the band, brass highlights, porcelain cups with a gold rim, and soft shadows.
- **«خالصين» as a moment:** a corner of the majlis with the band, an empty finjan for each member and the word bigger. It plays the first time a group is seen settled, about 2 s, once.
- **Stage cards in the app:** your balance, a group's top and the transfer you confirm each sit on a small piece of the night, with a woven trim.
- **The sign-in card** has a corner of the majlis beside the form. **404.html** shows the dallah tipped over an empty finjan.

**Changed**
- **Headings: Kufam 800 in Arabic, Zain 800 in English.** Kufam's Latin is gone, and Zain 400/700 stays for text. The fonts are 167 KB in all: a first visit loads 92 KB in Arabic, 63 KB in English.
- **The default example has no names:** «أنت، الثاني، الثالث، الرابع» ("You, B, C, D"). Names come only from «شباب | بنات».
- **The header's wordmark** is 48 px on a desktop and 38 px on a phone, with no «GATTA» beside it. It is a link home on every screen, and the intro lands on it exactly.
- **`scroll-padding-top`** is the header's real height plus 16 px (WCAG 2.4.11).
- **The desktop hero:** the title runs across the top, with the stage under it and the words and buttons under the band. The scene is as big as the screen allows: in a 1280 × 665 window the dallah is 274 px tall.
- **The intro** weaves on the lit wall instead of flat paper, without the grid. The warp's hairlines are gone from the working screens too.
- **"How it works":** three sheets of paper, each with a drawing in the hero's objects.
- **Round 4's rules:**
  - gold on every pot;
  - the Sadu dyes on the stage cards' trim and on «خالصين»;
  - hairlines under totals;
  - secondary buttons drawn with the fields' edge;
  - the night stage in both themes.
- **The share image** is the new first screen.
- **On the home page, the scripts for what is below the first screen (the calculator, the tools, the password reset) wait until it is complete.** Without the intro they come at once. After the intro they come once its words have risen, or sooner if the visitor taps, types or scrolls. A button pressed before they arrive stays down and is pressed when they do. Until then the first screen has the network and the processor to itself. While they arrive, the frame count that picks the flat version for weak phones leaves them out: they are the site's own work, not the phone's.

**Fixed along the way**
- On a laptop at 150% scaling the scene was a strip, with a dallah 170 px tall. The first screen also ran past the fold at 1280 × 800 and 1920 × 950.
- On a desktop the band ran behind «كيف تشتغل قطّة؟».
- Windows drew a cream scrollbar down the edge of the night, and while the intro played its strip showed the paper.
- In the dark theme the members' initials were loose letters, and «قطّة كل واحد» could break across two lines.
- «لـ» and a space before a name showed as a stray letter.
- The words under the intro's word began to rise while it was still flying across them. The intro's end also cut their rise short, so the lede and the buttons jumped the last fifth of the way.
- On phones the dashboard's tool cards left a word alone on a line («وابدأ», «هالشهر»), and in English the ledger's line broke inside "Owed to you".
- The bold amounts in "How it works" asked for a weight that no font file has. On an Arabic page their digits came from the English headings' file, one more download.

Tests: 89 → 110, none removed.

## Round 4.1: polishing «السدو والقهوة» (tag `redesign-v4.1`)

Started from the tag `redesign-v4`. The same direction, polished: the words, the example's names, the header wordmark, the dallah and its pour, the Sadu grid and the type. Choices are in [DECISIONS.md](DECISIONS.md) (round 4.1), every changed string in [COPY_CHANGES.md](COPY_CHANGES.md), and every screen of v4 beside v4.1 in [concept/final-v4.1/](concept/final-v4.1/index.html).

**Added**
- **«شباب | بنات»** under the loom: the example's friends are نور، جود، ريان until the visitor picks boys' or girls' names; the choice is remembered on the device and changes only the examples (the loom, the story, the examples inside fields). The first person of the example is «أنت».
- **tests/fonts.test.js**: it reads the font files and checks every `unicode-range`, the faces of the 404 page, the weights asked of the heading face and a 95 KB budget for a first visit.

**Changed**
- **Words**, in everyday Saudi Arabic: the hero's line «نجمع القطّة سوا، ونقسمها بالعدل.»; «حصّة» replaced by «قطّتك» and «قطّة كل واحد» everywhere; buttons as verbs; "how it works" in three steps «نجمع / نقسم / نصفّي». English follows the meaning.
- **The header wordmark** is bigger (40 px, 34 on phones) and a link home on every screen, named «قطّة: الصفحة الرئيسية», with the focus ring and a light hover; the intro still lands on it exactly.
- **A new dallah**, drawn from real Gulf dallahs (a crescent beak from the upper body, a pear body with a waist, a stepped neck, a cone lid with a crescent), and finjans with a turned-out lip on a foot.
- **The pour**: the host holds the dallah by its handle and tips the beak down over each cup; the stream thins as it stops; the coffee rises and settles. It pours by itself once a visit; later answers glide in place within 400 ms; «صبّ مرة ثانية» pours again.
- **Headings in Kufam** instead of Reem Kufi, with their own sizes; Zain stays for every word. A first Arabic visit loads 92 KB of fonts (85 before).
- **The Sadu grid** a step stronger on the landing page and the top of a group (1.36:1 light, 1.33:1 dark); every word over it keeps 4.5:1.
- **The share image**, redrawn with the new line, names and type.

**Fixed along the way**
- On phones the title of "how it works" was larger than the hero.
- «لأقرب 1 ر.س» broke in two on phones; each rounding choice is now as wide as its words.
- 29 texts left one word alone on their last line; none do now.
- The sign-up footnote went from 14 to 16 px, and «ر.س» beside a group's total from 11 to 14 px.
- A pointer over the wordmark faded its focus ring; only the drawing lightens now.
- With larger text on a phone, the transfer dialog's «Cancel» stuck out of its card (as in v4); a dialog's two buttons now take a row each when they don't fit side by side.

Tests: 82 → 89, none removed.

## Round 4: direction G + H «السدو والقهوة» (tag `redesign-v4`)

Started from the tag `redesign-v3` (L). G «السدو الحديث» is the identity and H's coffee shares the money out: weaving is gathering it, pouring is sharing it fairly. Applied straight to the real site, on every screen. Choices are in [DECISIONS.md](DECISIONS.md), what left with L in [REDUCTION.md](REDUCTION.md), how to go back to L or to v2 in [RESTORE.md](RESTORE.md), and every screen before and after in [concept/final-v4/](concept/final-v4/index.html).

**Added**
- **A new intro** (G): seven rows of wool weave over «قطّة» on the warp, a shuttle leaving a teal thread in each row, and the word flies to the header. About 2.2 s, once a session, skippable, with failsafes and a calm version. It lives in `index.html` and loads nothing.
- **The loom** (G), the home's first screen: what four friends paid are four threads, woven into one band (the pot, 380) that is cut into four equal pieces of 95.
- **The warp** (G): one faint hairline at every column edge, under the landing page and the top of a group. Inside the app it is gone.
- **The pour** (H): under the calculator's answer, a dallah drawn in one gold line pours a finjan for each person, every cup to the same level with its share under it. «صبّ مرة ثانية» pours again and a tap finishes it. Up to 8 cups, then «+N». Full cups at once with reduced motion; the cups fill together on weak phones.
- **«خالصين»** (G + H): the band's pieces close into one whole Sadu band and the empty finjans shake once together.
- **The settled member's finjan** gives the «بس، كفاية» shake once each time they become square.
- **Balances as threads**: «لهم» and «عليهم», each balance a short thread in teal or coral, with who pays whom under it.
- **A woven wheel**: a Sadu rim, a clean hub and pointer, 12 colours with every slice readable in light and dark, and a winner card on a woven thread.
- **A new share image**: the loom and the wordmark, made from the site's own page.

**Changed**
- **Two typefaces**: Zain for every word, Reem Kufi for big headings (eight self-hosted files, 154 KB, two of them the language switch's one word cut from Zain's bold), instead of Alexandria (69 KB).
- **The palette**: wool-cream paper and charcoal; teal for shares, numbers and actions; gold only for the dallah, the coffee and a pot's total; coral for what you owe; the Sadu dyes only in the band, the warp and the wheel. No teal field anywhere.
- **One hand** for every drawing: a 2 px line with round caps, and small square corners (2 to 8 px).
- **Words**: the hero's line «ننسجها سوا، ونقسمها بالعدل.», "how it works" now titled «كيف تشتغل قطّة؟», and a new button, «صبّ مرة ثانية».
- **404.html**, BRAND_GUIDELINES.md and DESIGN_SYSTEM.md describe G + H.

**Removed**
- L's teal field and parapets, the joining letters of its intro, the bars of "how it works", the score sheet, the dealt cards and the six gold rules under figures; `story.js`, `cards.js` and Alexandria; three unused words.

**Fixed along the way**
- The finjan's outline animated its colour when a cup turned teal (only transform and opacity may move); the colour now changes at once.
- The dallah and the finjans sat off their marks: an outer `viewBox` around a symbol that has its own.
- The pour on wide screens sat in the middle of its column, away from the words it illustrates.
- The warp ran on into the calculator; it now fades out under "how it works".
- The pour's stream was four animations on one element, which Chrome can't run on the compositor; it is one animation over the whole pour now.
- A first visit downloaded the other language's fonts before the page showed: the calculator's for a name typed in the other language (now when it is first touched, or 4 s after the intro, once the loom is done), and the language switch's one word (now two small cuts of Zain's bold, drawn the same to the pixel). The phone's first visit scores 96 (the middle of five runs) instead of 95.
- A pale winner on the wheel (sky, cream, blush) hardly stood out from the slices that step back; the drawn slice is now outlined in the one ink line.
- The calculator's answer set its currency as large and as teal as the number; it now steps back as on every other figure.
- The cups' labels stayed hidden after eight cups or more until the page was reloaded; and names too wide for their cups (English names in «مين دفع كم» on a phone) took the shares with them. Now the names give way and the shares stay.
- «لـ» could end a line alone in the settle sentence; it is tied to the name after it.
- Lighthouse read accessibility 97 on a second visit: it checks the first screen while the loom plays, and caught the pot's total half faded. The loom's figures and words, and the cups' shares, now roll into their lines at full strength instead of fading, so none is faint at any moment; the finished loom and cups are the same to the pixel.
- «خالصين.» and its line faded in under the band; they are simply there now, and the band closing and the cups shaking are the whole moment.

## Round 3: direction L «الخلاصة» (tag `redesign-v3`)

Started from the tag `redesign-v2`. Eleven directions were prototyped (A to K, in [concept/round3/](concept/round3/index.html)); L takes the ideas kept from C, F, G, H, I, J and K and gives each one home, on every screen. Choices are in [DECISIONS.md](DECISIONS.md), what was taken away in [REDUCTION.md](REDUCTION.md), how to go back in [RESTORE.md](RESTORE.md), and every screen before and after in [concept/final-v3/](concept/final-v3/index.html).

**Added**
- **A new intro** (F): the letters of «قطّة» join the way Arabic letters connect and the word flies to the header, about 2.3 s, once a session, skippable, with a failsafe and a calm version. It lives in `index.html` and loads nothing.
- **The hero sum** (F, K): what four friends paid runs into one gold total that splits into four equal shares, on the brand teal.
- **How it works** (C): one chart, the bars settling on one gold line, beside a very big headline.
- **«خالصين»** (G): the payment threads weave into one Sadu band that divides into equal parts. The only Sadu on the site.
- **The parapet** (I): a thin row of Najdi merlons where the teal field ends and on the sign-in card.
- **The score sheet and the cards** (J): balances as «لهم» / «عليهم» with who pays whom under it, in a group and in the calculator; a hand of cards dealt when the calculator splits, flat on weak phones.
- **The finjan** (H): a line-drawn cup beside whoever is square, with one small shake.
- **A new wheel**: frame, hub, pin and winner card in L's line, and 12 colours, each slice readable.

**Changed**
- **One typeface**, Alexandria (2 self-hosted files, 69 KB), instead of three families in 16 files (148 KB).
- **One palette**: warm paper, ink, the brand teal as a field only on the home's first screen and the top of a group, gold only for money, one coral for what you owe. Calm surfaces inside the app.
- **Empty, lost, error and loading states** are typography: a thin «0», a thin «404», words, a 2 px line.
- **404.html** is rebuilt from the site's own pieces.
- **Words**: new sign-in titles («هلا والله», «ابدأ قطّتك»), the hero's line, «خالصين.», full stops where sentences lacked them.
- **DESIGN_SYSTEM.md and BRAND_GUIDELINES.md** describe L.

**Removed**
- All sound: the welcome sound, its two files and the code that played it. The site is silent.
- The table, the box, coins, tickets, receipts, stamps, the old intro (`gatta-intro.js`), `table.js`, `live-table.js`, 66 tokens and 18 unused translation keys.

**Fixed along the way**
- The focus ring on the teal field was ink, about 2.2:1; it is gold there now.
- If the page was scrolled during the hero sum, its shares flew in from the wrong place.
- The tap that skipped the intro also pressed the button under it; now nothing under it is pressed, and Tab skips too.
- If the intro's animations fail, the page shows at once; if its script never runs, the page settles at 5.6 s and the hero sum still starts.
- The wheel's result: the slices that weren't picked turned muddy in dark mode and their names faded; now they step back to one neutral with readable names.
- The small «ر.س» in the who-pays-whom lines was below 4.5:1 on coral and teal.
- "How it works" on wide screens: the chart now stands beside the headline instead of alone under it.
- The note under «خالصين» and the empty states no longer leave one word alone on their last line.
- "How it works" in English on wide screens broke into five short lines; the headline now takes the wider column and stacks in three, as in Arabic.
- The intro's letters joined on the main thread and stuttered on slow phones while the page loaded; they now slide on the compositor (at 6× slowdown: 52–56 → 58–60 frames a second).

## Round 2: publish-ready (tag `redesign-v2`)

Started from the tag `redesign-v1`. Choices made along the way are in [DECISIONS.md](DECISIONS.md).

### Identity

**Added**
- **[BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) and the brand board** ([concept/brand/index.html](concept/brand/index.html)): logo rules, the «ق» app mark, colour roles checked AA in both themes, one type scale, one icon set, drawings, space, motion, voice and a glossary.
- **App icons and a share image**, made from the mark: `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` and `og-image.jpg` (1200 × 630).

**Changed**
- **One icon set:** every icon is now Lucide (ISC, see [LICENSE-icons.txt](LICENSE-icons.txt)) or the drawn wheel, from one sprite, at 16, 20 or 24 px with the same weight. Round 1 had nine sizes and six line widths.
- **One type scale:** eight size tokens replace 45 sizes; nothing is under 12 px; buttons are 16 px.
- **Words:** a group is «القروب», the money «القطّة»; the budget tool is «حصّتي هالشهر» / My share this month; English is in sentence case with Log in / Create account everywhere.

### Every screen: what was wrong, and what changed

Phone and desktop, both languages, both themes, checked against the guidelines after each change.

- **Header (every page):** four boxed buttons on phones, and the name and Log out took a row of their own → quiet theme and language buttons, one bordered action, and the account in a small menu (name, email, Log out).
- **Home, hero:** «حساب جديد» and «إنشاء حساب» for the same thing → one label on every button.
- **Home, story (three acts):** fine as it was; icons and sizes follow the scale.
- **Home, calculator (equal, who paid, settled):** remove buttons drew a × of their own and the copy button competed with the hero → the icon set's x; the copy button stays the section's one action.
- **Home, tools:** coral and gold tool icons used money's colours as decoration → all four teal.
- **Phone menu:** a filled «إنشاء حساب» inside a 4-button header → the same label as everywhere, in a lighter header.
- **Log in, create account:** a cramped close button on the drawing, and "Register" next to "Log in" → a close button with its own plate, "Create account".
- **Reset password (email, code, new password, done):** checks at 12 and 14 px with heavy strokes → the icon set's check in roomier badges.
- **Dashboard:** two teal buttons (New group and the calculator's copy) → the calculator's copy steps back; tool icons all teal.
- **Dashboard, no groups:** New group twice, in the header and in the empty state → only the empty state's button.
- **Dashboard, loading:** unchanged skeleton.
- **Group page (members, expenses, balances):** the tab bar cut a word in half at the screen's edge → it fades out where more tabs wait.
- **Group page, who pays whom:** a teal button on every transfer → teal only on the transfer you make.
- **Group page, settled; big group; new group with the guide:** fine as they were; icons and sizes follow the scale.
- **Group page, checklist:** a teal button on every row → row buttons are secondary, Add item is the action.
- **«فكّنا من الحيرة» (tools page and group tab):** polls were the only way to decide, and a poll card could carry two teal buttons → the raffle wheel opens first (below); polls are the second tab, where «قرّع لنا» and «أضفه للقطّة» are secondary and «تصويت جديد» is the one teal button.
- **Tools (IOU ledger, My share this month, checklist, group picker), signed in and as a guest:** the budget tool was «مصاريف قطّاتي هالشهر» / My Qattat this month → «حصّتي هالشهر» / My share this month; teal icons.
- **Dialogs (new group, add member, add expense, confirm transfer, new IOU, budget, poll, item):** a boxed × that turned red on hover → a quiet close button with the icon set's x.
- **Not found, no access, failed to load, the 404 page:** «تدورها» without its shadda; the 404 page's language button didn't match the site's → fixed.

### The raffle wheel («فكّنا من الحيرة»)

- **Added:** the wheel is the tool's first tab, on the tools page and in every group; «التصويت» (the polls, with the number open) is the second.
- **Suggestions:** Enter adds the next one and a pasted list goes in line by line; 2 to 12, up to 60 characters; blanks and duplicates are refused (case, spaces, harakat, tatweel and the forms of alef and yaa don't count); long ones end in … on the wheel and show whole in the result. A first visit shows four examples that go when you add your own; in a group, «أضف أسماء القروب» puts the members on it.
- **Fair:** the winner is drawn first with `crypto.getRandomValues` (no modulo bias); the spin (3.8 s, 4 to 6 turns, one ease-out curve, transform only) only shows it and stops inside that slice. Space or Enter on «لفّ العجلة» spins, and so does a tap on the wheel.
- **Result:** a card with the full text, «لفّها مرة ثانية» and «استبعد هذا ولفّ», read out by a live region; focus moves to «لفّها مرة ثانية». Reduced motion: no spin, the card fades in.
- **Look:** the brand board's three tones in turn, never two alike side by side; labels along the slice, turned round on the left half so none reads upside down; the pointer and rim in the text colour.
- **Kept on the device:** one list for the tools page and one per group; logging out forgets the groups' lists.
- **Tests:** `tests/wheel.test.js` (fairness over 2 to 12 slices, 4,000 landings, colours, cleaning and limits), plus a browser run of 38 checks (keyboard, paste, limits, reduced motion, tabs, group names, log out, no console errors).

### Ready to publish

- **Back to your groups is quicker:** the dashboard stays drawn while a group or tool is open, and is drawn again only when something on it changed. With nothing changed, a mid-range phone has the first frame ready in 51 ms instead of 67, a slow one in 86 instead of 98; after a transfer the list is drawn again, as before (D29).
- **Tab titles name the screen** («قروباتي | قطّة», the group's name, the tool's), in the page's language.
- **Installable:** a web manifest (standalone, the paper colour), the icon set and an iPhone home-screen title.
- **Share previews:** Open Graph and Twitter tags with `og-image.jpg`; `tools/stamp.php` makes its address whole once `gatta-site` is filled in.
- **Security headers** on every response (nosniff, referrer policy, no framing, a permissions policy), and repository files (`concept/`, `tests/`, `tools/`, `.md`…) answer 404 if uploaded by mistake.
- **Forms on phones:** every field is 16 px, so iPhones no longer zoom in on the vote's "add an option" field; the log-in email is marked as the account's username for password managers.
- **iPhones held sideways:** the page keeps clear of the notch (it already reached the screen's edges, but nothing kept the content off it).
- **Addresses and back:** a group's address, signed out, opens the log-in dialog (after the intro) and logging in opens the group; when a session ends the dialog opens with the toast; back or forward closes a guest's open dialog; a missing or closed group names itself in the tab.
- **Punctuation:** every error, hint and page subtitle that is a sentence ends with a full stop in both languages (35 Arabic and 32 English messages fixed); a test keeps it that way.
- **[LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md):** launch day in order: the site's address, stamping, the API's `.env` and mail, HTTPS, the upload, the server checks (compression, cache, headers, 404), a mail test and ten minutes on your own phone.
- **One name per action:** buttons are imperatives everywhere («أضف عضو», «احفظ كلمة المرور», «سوّ القروب»); the vote's «حوّلها لمصروف» is «أضفه للقطّة», like the checklist and the dialog both open; «دفعها ريم» and «جابه ريم» became «من جيب ريم» and «من عند ريم», with no verb to get a woman's name wrong.
- **The wheel on phones:** after a spin inside a group, the page could slide up to 23 px sideways; the disc now turns inside a round frame that clips it.
- **The wheel's result:** its card appears as the wheel starts to turn («وين بتوقف؟»), already its final size, so nothing under the wheel jumps when it stops.
- **A group that's gone:** a member's button says «رجوع لقروباتي», where it goes; a guest's still says «رجوع للرئيسية».
- **Tools opened by their address:** group-tools.css now loads before the first paint there, as the other stylesheets do, so the wheel no longer jumps across the page when it arrives on a slow connection (layout shift up to 0.18).
- **The wheel at 320 px** (a page zoomed to 400%): its list of suggestions fits the screen; «أضف» and «امسح الكل» were cut off at its edge.
- **The calculator at 360 px:** a rounding option keeps its number with its currency («لأقرب» / «1 ر.س»).
- **The account button says the name it shows:** on wide screens voice control can press it by the person's name; its name was only «حسابك».
- **First visits on a phone score as they should:** the hero's box is drawn with the first paint, under the intro, instead of when the intro stands still. Chrome had been counting it as the page's largest element at the hand-off (4.1 s), and Lighthouse dropped to 85 in 3 runs of 5 (D43).
- **A slow phone keeps scrolling smoothly when the story lightens:** if the lighter version switches on in the middle of the story, the acts already drawn are redrawn one at a time, each in a pause of a second, instead of all together during the scroll (D44).
- **Server mail:** the API's `.env.production` sends through SMTP, with the account's username and password left empty for the server.
- Removed an unused date helper from `hub.js`.

### Checks

The whole record is in [concept/qa/checks.md](concept/qa/checks.md); speed in [lighthouse.md](concept/qa/lighthouse.md) and [smoothness.md](concept/qa/smoothness.md). Measured plugged in, on the final code.

| | Round 1 (`redesign-v1`) | Round 2 |
|---|---|---|
| Lighthouse, phone, first visit (middle of 5 runs, in turns) | 98 | 98 |
| Lighthouse, phone later visits, and desktop | 100 | 100 |
| Layout shift (CLS), a phone's first visit | 0.001 | 0.001 |
| Scrolling the home page at 6× CPU, phone: slowest act · long tasks in 6 visits | 59 · none | 60 · one, of 54 ms |
| Using the site at 4× CPU, phone: frames on screen · slowest answer to a tap or key | 54–60 · 111 ms | 55–60 · 102 ms |
| Back to your groups with nothing changed: first frame ready (phone 4× / 6×) | 67 / 98 ms | 51 / 86 ms |
| Automated tests | 78, all passing | 93, all passing |
| axe-core violations | 0 | 0, on 204 screens and states |

- **Every screen** (820: 41 screens × 5 widths × 2 languages × 2 themes), and again with the longest texts, at 320 px, with 20 px text, wider spacing, forced colours and reduced motion: clean. The keyboard alone: 988 stops, clean.
- **Firefox 158 and Edge 159:** clean. **WebKit 27.2** (Safari's engine, through Playwright) on an iPhone 13 and as desktop Safari: 30 of 30 checks each. A real iPhone isn't available here: it's on the phone test list in [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md).
- **The intro failing in 15 ways,** in Chrome and Firefox (87 visits): the right page every time, usable.
- **Through Apache with the real `.htaccess`** (38 checks): the security headers, compression, caching, the manifest and icons, a title per screen, and the 404 page.

## Round 1: creative redesign (tag `redesign-v1`)

### Final checks

**Changed**
- **The language button answers about twice as fast on a slow phone:** in 0.13 to 0.22 s, where it took 0.31 to 0.42. What's on screen changes first, and the rest of the page right after it. Nothing moves under whoever is reading.
- The money in the box is one picture instead of 54 drawn pieces. It looks the same, and weak phones open the page and the sign-in dialog a little sooner.
- In the tools' lists, a long text wraps beside its amount and its buttons. It used to push them to an empty line below.
- Where a line like «دفعها ريم · 11 ديسمبر 2026» breaks, the dot goes away instead of hanging at the end.
- On the tools' cards an amount stays in one piece with «ر.س», and «لك … · عليك …» breaks between the two.

**Fixed**
- In Windows' high-contrast themes, the selected tab looked like the others, and the field being typed in wasn't marked.
- If the window changed size, or the language changed, while a tool was open, the story on the home page kept the arcs of the old one.
- On a 320 px phone, the delete button of a very large amount in «دفتر الذمة» was cut off.
- The button «باقي» is read out with that word first, so it can be pressed by voice. Delete buttons say what they delete, and the visitors' polls have headings in the right order.
- When its script arrived, the calculator's table could change height (by 46 px on phones narrower than 352 px, a few pixels at some wider sizes), and a group's table did at almost every width. Whatever was under it moved. Both tables now start at the height they're drawn at, also when the calculator comes back on «مين دفع كم» with a name under each seat.
- On a wide screen, the tools under your groups jumped down as the groups loaded: on every visit for somebody with no groups yet, on a first visit on a device, and after groups were added elsewhere. They now appear in their place once the groups are in. The calculator beside them can be used at once, as before.

### The first screen comes first

On the home page, twelve scripts and six stylesheets used to download next to the few things a visitor sees first.

**Changed**
- **They now start once the first screen has been painted.** That screen is complete in `index.html`, so nothing on it changes when they arrive. Signed-in pages still load everything at once, because they can't show anything without it.
- The heading is the first thing to read, so it has a font file with only its own letters: 4 KB instead of 21, and the browser asks for it before any other. It looks exactly the same.

**Added**
- **A button pressed too early is no longer lost.** On a slow phone the first screen is there about two seconds before the app. «دخول» pressed in that time stays down, and opens the moment the app is ready.
- `tests/loading.test.js`: no file is missing from the list of what to load, and nothing else on the page can hold it back.

Lighthouse on a phone, original site against this one: 82 → 98 on a first visit, 92 → 100 on a later one. On a desktop: 90 → 100, and 100 both times. Every run, and what was tried, is in [concept/qa/lighthouse.md](concept/qa/lighthouse.md).

### When there's nothing to show

A wrong address used to open the home page without a word, and a deleted group showed an error with a button that could never help.

**Added**
- **A page for wrong addresses:** the table with nobody at it and an empty box, «القطّة فاضية… الصفحة اللي تدورها مو هنا». It's there inside the site, and as `404.html` for addresses the server doesn't know.
- A deleted group, and a group you aren't a member of, each say so and offer the way home.
- When something doesn't load, a snapped Sadu band, what to check, and a button to try again.

**Changed**
- Empty lists show the empty table, the same picture everywhere.
- While the dashboard loads, it already has the shape it will have, so nothing jumps when your groups arrive.
- «ما قدرنا نوصل للسيرفر» now tells people to check their connection. It used to ask them whether the API was running.

### Your groups at the table

The signed-in screens keep their layout and their speed, and the table gives them a picture.

**Added**
- **The group's table**, beside Balances and «مين يحوّل لمين»: who paid, who is owed, and the transfers running from seat to seat. It shows what the list says, and on phones it's above the list.
- **«خالصين» is pressed on it when nobody owes anything.** Each group gets that moment once. After that the stamp is simply there, until a new expense lifts it.
- A small table seen from above on every group's card, with a seat for each member and yours in the colour of your balance.

**Changed**
- A group's title appears as soon as you open it, while its sums load.
- A group without expenses says «بدون مصاريف للحين». It used to be stamped «خالص» before anybody had paid anything.
- A group's card is a real link, so it can be opened in a new tab.
- Lists arrive within 300 ms, however long they are, and nothing is replayed after a refresh or a change of language.
- Each page has one main title, and it takes the keyboard focus when the page opens.
- In Balances, the amounts line up at the end of each row.

**Fixed**
- The cards of «دفتر الذمة» and «مصاريف قطّاتي هالشهر» stayed without their figures whenever the page was reloaded.
- Messages at the top of the screen no longer take a tap meant for the button under them.
- The refresh button keeps the focus.

### Your seat at the table

Signing in used to be a plain card. Now it's the free seat from the hero: four friends are at the table, and the fifth place takes your initial as you type.

**Added**
- **The table in the dialog**, beside the form on wide screens and above it on phones. Titles that say where you are: «مكانك محجوز» to sign in, «لك مكان على السفرة» for a new account.
- The demo account is a ticket with a stub.
- **The six-digit code is woven:** each digit adds a piece of Sadu band under its box. The steps of a password reset are sewn together with a running stitch.
- A button that shows the password, when signing in and signing up too. It's masked again as the form is sent.

**Changed**
- A new account fits on a laptop screen: the password and its confirmation stand side by side.
- Pasting into the code boxes is only taken over when there are digits to fill in.

**Fixed**
- After a wrong password, the keyboard focus returns to the button instead of getting lost.
- The strip where the scrollbar was stayed bright next to the dimmed page.

How sign-in works, and what is sent, is unchanged.

### The calculator's table

The calculator used to be a form with a list of results. Now the answer happens on the same table as in the hero and the story, with the visitor's own numbers.

**Added**
- **Everyone has a seat** (`live-table.js`). Change the number of people and the table makes room. The bill stands above the box, each share lands in front of its seat, and coins bring it there.
- **«مين دفع كم» as a picture:** what each one paid is stacked in front of them, what they're owed or owe is written at their seat, and the transfers run from one to the other. When nobody owes anything, «خالصين» is pressed on the table.
- The amounts in the answer roll to their new value. Screen readers hear the finished number, once.
- Three tests for the ways money takes, for 2 to 10 people at 14 widths, on the hero's table and on this lower one: no arc crosses anybody's face, name or amount.

**Changed**
- The bill's field is the largest one, because it's where everybody starts.
- On phones the table stays above the form. On wider screens it stands beside it and stays in view while you type.
- The ribbon of shares is gone; the table says the same.

The calculations and their tests are unchanged.

### Smooth on weak phones

The scroll story froze for a moment when its first act came in, and it dropped frames on slow processors. Now it runs at 60 frames a second even with the processor slowed six times, and no task holds up the scroll. All the numbers, before and after, are in [concept/qa/smoothness.md](concept/qa/smoothness.md).

**Changed**
- Only `transform` and `opacity` move. The arcs used to be redrawn on every frame.
- The story is built while the page is idle, not during the scroll, and nothing is measured while scrolling.
- The money in the box is a lighter drawing that looks the same. The old one had 54 pieces with dashed borders and tiny lettering, and drawing it caused the freeze.
- The header and the dim behind dialogs no longer blur what is beneath them.
- The page's table is drawn under the intro when the intro stands still, not in its busiest moment.

**Added**
- **A lighter version** for phones that can't keep up: fewer coins, simpler arcs, no moving shadows. It's chosen from the phone's memory and processor and from Save-Data, or as soon as a visit drops under 45 frames a second.
- Everything pauses in a background tab.

### Sign-up from anywhere

**Added**
- «إنشاء حساب» is in the header, which stays on screen while you scroll. On phones it's the first thing in a new menu, with links to the calculator, the tools and «كيف تشتغل قطّة؟».

### The intro can no longer hold the page back

**Changed**
- The intro loads with `async`. A slow or stuck download used to keep every script after it waiting, and a signed-in page stayed empty.
- **It has 2.5 s to start.** If it's blocked, broken or too slow, the page shows itself and the intro is dropped, for guests and signed-in visitors alike. If it starts and gets stuck, its overlay is removed after 5.5 s.
- A signed-in page that needs a moment shows the woven band instead of nothing.

Tested with the file blocked, hanging, at 4 KB a second, cut off, empty, and throwing at every stage: 14 kinds of failure, each on the home page, signed in, and on a tool's address. All of them end on the right page, with scrolling unlocked.

### Scroll story

Under the hero, one dinner shows how قطّة works: four friends pay, the shares are worked out, and three transfers settle it.

**Added**
- **Three acts** (`story.js`): نجمع, نحسب, نسوّي. Each is a real sentence beside a table that follows your scrolling. Nothing is pinned, and the scroll is never moved for you.
- **The «خالصين» stamp** lands when the last transfer does, and only because the calculator's own functions say everyone is at zero.
- The calm version, with reduced motion: finished pictures, and the stamp fades in when you reach it. Browsers without scroll timelines play each act once. Without JavaScript, the text tells the whole story.
- «كيف تشتغل قطّة؟» at the bottom of the hero goes to the story.
- `tests/story.test.js`: the numbers and names in the text match the calculator, in Arabic and English.

**Changed**
- Pages download only their own language's fonts: 74 KB instead of 122 KB on the Arabic home page. Spaces and full stops used to bring in the Latin files.
- The language button's spoken name contains what it shows («EN»), and the header is a landmark for screen readers.
- Arabic headings no longer jump when their font arrives: until then they're drawn in one of the device's own fonts, scaled to the same width and height.
- On a slow phone the intro starts about half a second sooner: the table under it is drawn after the intro's first frame, not before.

### Hero and hand-off

The intro no longer cuts to a different page. Its box lands on a table, and the wordmark flies to its place in the header.

**Added**
- **The hero**: four friends around a سفرة with a Sadu runner, the intro's box in the middle, their coins in front of them, and a free seat that leads to the calculator. The heading is «نجمع، نحسب، ونسوّي.»
- **The hand-off** (`hero.js`): the intro's last picture becomes the page's while both stand still, so there is no cut to see. Then everything moves to its place, over 860 ms after the intro is gone. Any tap, key or scroll finishes it. Skipping the intro, reduced motion and once per session work as before; `DESIGN_SYSTEM.md` lists every case.
- **The living box**: tap it to drop in a riyal. Five quick taps, and it rains.
- The focus ring is a running stitch.
- `tests/static-copy.test.js`: the Arabic and English already in the page are the same as the translations in `app.js`.

**Changed**
- The first screen's styles are inside `index.html`, so on the home page no stylesheet holds back the first paint, on any visit.
- After it has played, the intro isn't downloaded again in the same session.
- The veil and the intro follow the theme chosen on the site, not only the system's.
- English visitors no longer see Arabic for a moment before `app.js` runs.
- The calculator comes right after the hero, before the tools. The guest header is simpler: language, theme, «دخول».

**Removed**
- The old hero (receipt, ticket and stamp) and its styles.

### Design system, part 2: shared pieces

**Added**
- **`DESIGN_SYSTEM.md`**: colours, type, motion, the table and the other shared pieces, with the rules behind them.
- **The table** (`table.js` and `.table`): seats people around it and stacks their coins. Phones show 6 places, tablets 8, desktops 10; with more people the last place is «+N». Tests check 1 to 50 people at 14 widths for overlaps.
- **`motion.js`**: one place for everything that moves, including the calm version for "reduce motion". Scenes follow the visitor's own scrolling, and nothing is pinned.
- **Sadu weave** from the intro's banknote: the loading indicator is now a band being woven.

**Changed**
- The old vault logo is gone. The brand is the intro's own wordmark and box, drawn as vectors, and empty states show the same box, empty. New favicon to match.
- "You owe" no longer blinks.

### Design system, part 1: the intro's colours and type

**Changed**
- The whole site now uses the intro's palette: warm paper, teal, coral for "you owe", gold for money, and a night theme with the intro's own teal-black.
- Every colour, size and duration is a token, and all tokens are in one place: the first `<style>` in `index.html`.
- Display headings, the brand and the stamps use **Baloo Bhaijaan 2**, the wordmark's own typeface, served from this site.
- On the signed-in screens nothing that moves takes longer than 300 ms, apart from the stamp.
- Form fields align with logical properties, so Arabic and English mirror on their own.

**Removed**
- Tajawal 900 and Instrument Serif, the amber "you owe" colour, and the paper grain behind the page (receipts and tickets keep it).

**Added**
- `tests/design-system.test.js`: checks every text colour against every background it is used on (4.5:1, marks 3:1, light and dark), that tokens are defined once, and that no rule uses left/right where a logical property exists.

### Compression and caching (Apache)

| | Before | Gzip | Brotli |
|---|---|---|---|
| `index.html` | 77 KB | 16 KB | 15 KB |
| All HTML, CSS and JS | 593 KB | 152 KB | 143 KB |

**Added**
- **`.htaccess`** turns on Brotli where the server has it, and gzip otherwise, for HTML, CSS, JS, SVG and JSON. CSS, JS, SVG and font files with a `?v=` in their address are cached for a year; the page itself is checked on every load, so a new version shows up immediately. Every rule is wrapped in `<IfModule>`.
- **`tools/stamp.php`** writes that `?v=` into every reference, as a hash of the file's content. Run it before every upload.
- **`DEPLOY.md`**: how to upload, how to check it works, and what to do if the host ignores `.htaccess`.

**Checked** on a local Apache 2.4:
- Brotli, gzip, and neither, with each module missing in turn: the site always loads.
- An unchanged page costs a 304 and no download.
- With `AllowOverride None` the file is ignored and the site still works. If overrides are allowed but `FileInfo` isn't, Apache answers every page with error 500; `DEPLOY.md` says what to do.

### Step 1: loading fixes

A first visit on a slow phone used to open on a blank screen for several seconds, because the page waited for Google's font styles, five stylesheets and `app.js` before it could paint or start the intro.

| First visit, slow 4G phone (median of 5 runs) | Before | After |
|---|---|---|
| First paint, uncompressed | 3.7 s | **0.8 s** |
| Intro starts, uncompressed | 5.2 s | **2.5 s** |
| Page ready, uncompressed | 9.5 s | **6.9 s** |
| First paint, gzip | 2.4 s | **0.9 s** |
| Intro starts, gzip | 2.7 s | **1.5 s** |
| Page ready, gzip | 7.1 s | **5.9 s** |

Measured in Chrome 159 with the throttling really applied (562.5 ms latency, 1.47 Mbps, CPU slowed 4×, 412 × 823, cache off). "Page ready" is when the intro has ended and the page is fully shown.

![Filmstrip, gzip](concept/qa/step1-first-visit-gzip.jpg)

**Changed**
- **The first paint is the intro's own background,** light or dark, drawn by a few lines of CSS inside `index.html`. Nothing has to download first.
- **The intro downloads first.** Its script has high priority, and the stylesheets start once it is playing. The page gets ready behind it and is only shown once it is fully styled.
- **Return visits load as before:** the styles come first, so the page never flashes unstyled.
- **`app.js` no longer blocks the page** (`defer`, same order as before).
- **Fonts are served from `fonts/`** instead of Google Fonts. They are the same files, under the Open Font License.
- **Fewer layout jumps:** the scrollbar keeps its space while the intro or a dialog locks scrolling, and the home tool cards keep their space until they are filled in.

Lighthouse scores before and after, for first and return visits, are in [concept/qa/lighthouse.md](concept/qa/lighthouse.md).

**Unchanged:** `gatta-intro.js`, the API, sign-in, and how data is loaded and saved.

**Checked**
- The intro plays once per session, skips on click or Esc, and has its reduced-motion version.
- The page still opens when the intro file is blocked.
- Arabic and English, light and dark, 360 to 1280 px, guest and signed in. No console errors.
- All 31 calculator tests pass.
