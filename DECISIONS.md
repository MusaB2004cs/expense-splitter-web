# Decisions, round 4: direction G + H «السدو والقهوة»

Every choice I made on my own while replacing L with **G «السدو الحديث»** and **H's pour**, straight on the real site (29 and 30 December 2026), with the reason and what I didn't do, so you can check them in one place. Weaving is gathering the money, pouring is sharing it fairly. What left L is in [REDUCTION.md](REDUCTION.md); how to go back to L or to v2 is in [RESTORE.md](RESTORE.md). Round 3's decisions follow below, unchanged.

Branch `creative-redesign`. Before anything changed: the tag and the branch `backup-before-G` at `fc03933` (= L, `redesign-v3`), pushed to GitHub and checked with `git ls-remote`; `backup-before-L` and `redesign-v2` untouched.

## Check these first

1. **Two typefaces: Zain for every word, Reem Kufi for big headings** (G3). I did not keep H's Ruqʿa: its calligraphic curves fight the square geometry of the weave. Fonts now weigh 154 KB in all (L had 69 KB); a first visit to an Arabic page loads 87 KB of them, and Lighthouse scores the phone's first visit 96 where L scored 97.
2. **The pour plays by itself** when an answer first appears and typing has paused for 0.65 s, once the cups are on screen (G10). «صبّ مرة ثانية» pours again; a tap finishes it at once. After that, new answers refill the cups in place without pouring again.
3. **Two lines of copy changed** (G21): the hero «ننسجها سوا، ونقسمها بالعدل.» / "We weave it together, and split it fairly.", and the title of "how it works" «كيف تشتغل قطّة؟» / "How does it work?". New: «صبّ مرة ثانية» / "Pour again".
4. **A settled member's finjan shakes once each time they become square**, remembered on the device (G12), not once a session: otherwise it would shake again on every visit.
5. **The wheel's twelve colours** (G16): teal, cream, gold, madder red, sky, coral, charcoal, blush, sea green, indigo, sage, cornflower. Indigo, sky and cornflower are not Sadu dyes: twelve slices need more hues than the five Sadu ones to stay apart for colour-blind eyes.
6. **Tests: 82 before, 82 now** (G22). None removed; three changed because what they checked changed.

## The base

**G1. Backup first.** Tag and branch `backup-before-G` at `fc03933`, both pushed and checked with `git ls-remote`. [RESTORE.md](RESTORE.md) has the commands to go back to L or to v2, committed on their own (`3e753c7`) before any change to the design.

**G2. A name: «السدو والقهوة»** (the Sadu and the coffee). It appears only in code comments and these documents.

**G3. Two typefaces.**
- Choice: **Zain** (400 and 700, self-hosted, an Arabic and a Latin file for each weight) for every word, and **Reem Kufi** (variable 400 to 700, two files) for big headings only: the hero, page titles, section and step titles, «خالصين.», the empty figures and the wheel's winner.
- Why Zain: a clean, open, contemporary Arabic with a matching Latin and tabular digits (checked: every digit has the same advance), comfortable from 14 px labels to large figures. Why Reem Kufi: a modern Kufi, square like the weave, so the big headings and the Sadu speak one geometry.
- Not done: H's Ruqʿa (lovely in a coffee scene, but its curves fight the weave, and the brief allows it only for big headings anyway); one family only (Zain's 700 is too soft for display sizes beside the woven band).
- Zain has two weights: everything is written as 400 or 700 (500, 600 and 800 would only show the nearest of the two). Zain is drawn small on its body, so the type scale moved one step up: body text is 18 px.
- Each `unicode-range` declares only what its file holds (checked against each file's character map), so an Arabic page never downloads a Latin file for a stray character. Nothing comes from Google or another host. The language switch's one word has its own two small cuts of Zain's bold (G31).

**G4. The palette.** Wool-cream paper `#F6F0E4` and charcoal `#1F1A14`; the brand teal `#0B6E5F` for shares, numbers and what you press; gold only for the dallah's line (`#A2752B`), the coffee (`#D6A54E`) and a pot's total (`#7A4E0A` as text); coral for "owes" (`#B23F27`, its thread `#D65A3A`); the Sadu dyes (madder red `#9A3626`, black `#2A2420`, cream `#EFE3C8`) only in the band, the warp and the wheel. Dark mode is a goat-hair tent: `#15120E`, with mint `#46CDB7`. Every text pair keeps 4.5:1 and every mark 3:1 in both themes; the test checks them.

**G5. No teal field anywhere.** K's teal field (the home's first screen, the top of a group) is gone. Teal is an accent on paper everywhere; the change from L is visible on every screen at first glance.

**G6. The warp.** One faint hairline at every column edge (6 columns on phones, 12 from 900 px), `#E7DDC9` on `#F6F0E4`: 1.2:1 on purpose, texture that never reads as lines to look at. Two homes: under the landing page (the hero, then "how it works", where a mask fades it out before the calculator) and at the top of a group, fading out under the name. Inside the app it is gone. The hero and the calculator sit on the same columns.

**G7. One hand.** One 2 px line with round caps and joins for the dallah, the finjans, the stream, the ground under the cups, the rules and the wheel's rings; 2 px corners on the threads; small square corners elsewhere (4 px controls, 6 to 8 px cards and dialogs, from L's 8 and 12). Threads carry small ticks where the warp crosses them, so they read as woven rather than as bars.

## The three signature moments

**G8. The intro (G): the weave.**
- On the warp, «قطّة» lies under seven rows of wool. A shuttle crosses each row in turn, 120 ms apart and 400 ms each, right to left first as Arabic is written, then back, and leaves a teal thread where the wool was. At 1.42 s the word flies to the wordmark in the header (0.7 s) and the page rises in under it. 2.2 s in all.
- Kept from L, because it works: once a session; skipped by a tap anywhere, Esc, Enter, Space or Tab (the tap's click is caught, Tab goes on into the page); the 5.4 s script failsafe and the 5.5 s CSS failsafe; the page at once if its animations fail; the first script settles everything at 5.6 s if the intro's own script never runs. Reduced motion: the still word for 0.9 s, then a 320 ms fade.
- The rows are HTML boxes moved by `transform`, so the compositor weaves even while the page loads underneath. It loads nothing.
- Not done: a gold weft. Gold is money, and the name is not money.

**G9. The loom (G), the home's first screen.** «ننسجها سوا، ونقسمها بالعدل.» Four names; what each paid is a thread (Reem 240 in teal, Nawaf 80 in gold, Sara 60 in madder red, Fahad nothing). The threads slide into one band, the pot of 380 in gold, and the band is cut into four equal pieces that go back to the four: 95 each in teal, a piece of Reem's thread for everyone and Nawaf's and Sara's in the last two. About 3.3 s, once a visit, after the intro has landed, only while on screen. The finished loom is in `index.html`, so it reads the same without the script. Reduced motion: what each paid, then the finished pieces, without travel. Weak phones: a crossfade.

**G10. The pour (H), under the calculator's answer.**
- A dallah, one gold line, pours one finjan a person, the first on the right as coffee is served (in both languages), and moves from cup to cup; every cup ends at the same level when the split is equal, with its share under it (with names in «مين دفع كم»). With different shares each cup holds its own share. A finjan is never filled to the brim: two thirds is full.
- Length: 3.5 s for four cups or more, less for two or three (H's prototype took about 5 s). Up to 8 cups, then «+N». Labels are measured under the cups: names too wide (English names in «مين دفع كم» on a phone) give way and the shares stay; when the shares can't fit either (8 cups on a phone) they are left to the words under the scene.
- When: the first time an answer appears, once typing has paused for 650 ms and at least 60% of the scene is on screen. «صبّ مرة ثانية» pours again. A tap on the scene finishes it at once. A resize or a hidden tab finishes it. Later answers refill the cups in place: pouring again on every keystroke would be noise.
- The coffee rises by a sliding window (the cup's box moves down while the coffee inside moves up), so only `transform` animates and the curved bottom of the coffee keeps its shape. My first version scaled the coffee, which squashed its curve past the cup's outline at low levels.
- Reduced motion: the cups are simply full. Weak phones: the cups fill together and the dallah stays where it is.
- It is a picture (`aria-hidden`): the words under it say everything, and the button «صبّ مرة ثانية» is a real button with a name.

## One home for each idea

**G11. «خالصين» (G + H).** When every balance is truly zero (to the halala, as before), the band's pieces, one a member (2 to 8), close up into one whole Sadu band (560 ms), then the empty finjans on them shake once together (560 ms): about 1.3 s, every part under 600 ms. Once a group (`gatta_stamped`, kept from L); after that, and with reduced motion, the band is simply there. A group without expenses gets the empty state, not «خالصين».

**G12. The settled member's finjan (H).** Beside each member who is square, a still finjan; the first time they are square, it gives the «بس، كفاية» shake (560 ms, after 280 ms). Remembered on the device per group and member (`gatta_shook`, at most 400 entries), and forgotten when they owe again, so it shakes again the next time they settle. L shook it once a visit, which meant every visit.

**G13. Balances: a thread a balance (G).** Two short lists, «لهم» and «عليهم». Each row: the name, the amount (teal if they get it back, coral if they owe it) and a thread whose length is the balance against the largest one (at most 320 px, at least 8). Whoever is square is listed under them with the finjan; who pays whom follows in short lines. No columns, no double rules, no totals: the brief asked for clear, calm rows.

**G14. The calculator's who-paid-what** uses the same rows as a group's balances, so a person reads one language in both places.

**G15. Calm inside the app.** Dashboard, groups, tools, dialogs and sign-in: plain paper, teal accents. The six gold rules L put under figures are gone; the dashboard's net figure stands alone. The sign-in card's head is separated from the form by one 2 px line instead of the parapet.

**G16. The wheel (G).**
- Rim: a band of madder red with cream weft in two staggered rows, like a Sadu edge, between two 2 px ink rings. Hub: paper with a teal dot. Pointer: an ink wedge. Winner card: the name in Reem Kufi over a short woven thread in the winner's colour.
- Twelve colours, three tiers (deep, mid, pale), never the same tier side by side, the last and the first included: words at least 6.0:1 in light and 5.4:1 in dark (paper on the deep tier, ink on the others). Dark mode has its own twelve.
- Kept: the fair pick (`crypto.getRandomValues`, the winner drawn before the spin), «لفّها مرة ثانية» and «استبعد هذا ولفّ», Space and Enter, the announcement, labels never upside down, the result at once with reduced motion, the 3.8 s spin (the spin is the tool).

**G17. Nothing here, not found, not loaded.** Typography: «0» and «404» in Reem Kufi's lightest weight (Zain has no thin weight), words with «جرّب مرة ثانية», a running 2 px line. The gold rule under «404» is gone.

**G18. `404.html`** is rebuilt from the new tokens, faces and rules; its test checks the copies.

**G19. The share image** (`og-image.jpg`) was still round 1's table and box, which L never replaced. It is now the stacked wordmark, the hero's line and the finished loom on the warp, 58 KB, made from the site's own `index.html` by `concept/brand/og-image.html`. Its alt text says what it shows.

## Details

**G20. "How it works"** is typography on the fading warp: the title and three steps, «نجمع»، «نحسب»، «نسوّي», each under a 2 px rule. L's bars on a gold line are gone: the loom just above already tells the same dinner as a picture, and one motif a screen is enough.

**G21. Words.** The hero's line is new because the picture is new: «ننسجها سوا، ونقسمها بالعدل.» ("We weave it together, and split it fairly.") says what the loom shows. The old line «نجمع، نحسب، ونسوّي.» was the title of "how it works"; that section is now titled with the question the hero's link asks, «كيف تشتغل قطّة؟», so the link and its destination say the same thing. «صبّ مرة ثانية» is an imperative, as every button is. Removed: «غيرهم» (the cards' «+N»), «المجموع» and «ولا أحد.» (the score sheet's), in both languages.

**G22. Tests.** 82 before, 82 now, all passing. Changed: the font tests (Zain per language; "two typefaces at most", by family name), the contrast pairs (the teal field's pairs gone; the dallah's gold and the two balance threads added as marks at 3:1), and `tests/story.test.js`, which now reads the loom's dinner from `hero.js` instead of the deleted `story.js`. No functional test was removed.

**G23. Files.** Deleted: `story.js`, `cards.js`, the two Alexandria files. Added: `pour.js`, the six Zain and Reem Kufi files with their licences, and the two small cuts of Zain's bold for the language switch (G31). Rewritten: `hero.js` (the loom), `scenes.css`. The API, the database, sign-in, the sums and how anything is fetched or saved are unchanged; the balances tab still also asks the existing `GET /groups/{id}/simplify` for the who-pays-whom lines, as in L.

**G24. Sound.** None, anywhere, as before.

## Found in the self-check, and fixed

**G25. The cups' outline animated its colour.** A `stroke` transition on the finjan, when the cup of the person being typed turns teal, failed the design-system test (only `transform` and `opacity` animate). The colour now changes at once.

**G26. Drawings shifted inside their boxes.** An outer `viewBox` around a `<use>` of a symbol that has its own `viewBox` moved the dallah and the finjans off their marks. The outer boxes now have none.

**G27. The pour on a wide screen** sat in the middle of its column, away from the words it illustrates, and small. It now starts where the words start, and is a little larger from 900 px.

**G28. The warp ran on into the calculator.** It now fades out under "how it works", so the calculator and everything after it are plain paper.

**G29. The share image and three documents still showed older directions** (the share image round 1's table, the launch checklist's 404 and speed notes round 2's). Replaced.

**G30. The pour seemed to drop frames.** The first frame report read the pour at 47 to 51 frames a second while the loom held 60. Two causes, one of them real. The stream was four animations of one property on one element (one per cup), which Chrome can't hand to the compositor; it is now one animation over the whole pour (`8da605c`). The other was my measuring: Chrome headless opens an 800 × 600 window, and the phone page (1081 × 2402 pixels) lay mostly outside it, so the cups' changes never reached the screen, the display skipped those frames as having nothing new, and the report counted them as dropped. With a window that holds the whole page, the pour reads 60 at full speed and with the processor slowed 4×; over six visits a setting it dropped 0 to 3 of about 1,270 frames, no more often than the build before the last changes did. Every frame number below was measured that way, L's as well.

**G31. The first visit fetched the other language's fonts.** Lighthouse scored the phone's first visit 95 on every run, at the edge: one slow run read 94. The first visit downloaded fonts it did not need before the page showed. The calculator asked for the other language's regular file at once, for names typed in the other language; it now asks when the calculator is first touched or focused, or 4 s after the intro has landed, once the loom has finished (`95294ba`, `44cf436`, and the 4 s in the self-check). And the language switch's one word, «EN» on an Arabic page and «عربي» on an English one, pulled the other language's whole bold file (21 or 34 KB) for two to four letters. That word now comes from two small cuts of Zain's bold, 2.5 and 4.4 KB, declared at weight 701, a weight only the switch asks for. They keep the bold file's hinting and layout, and the switch is drawn the same to the pixel: 0 pixels differ in 24 screenshots (1×, 2× and 2.625×, both languages, both themes, home and app). Without the hinting the cuts were 0.6 and 1.8 KB, but Windows drew the edges a little differently. Result, on the final build: 95, 96, 96, 96, 96 over five runs (the middle one 96; the first visit of a cold browser is the slowest), the largest paint 2.8 s instead of 2.9 s, 270 KB instead of 287 (simulated, as Lighthouse reports them). Not done: putting the fonts inside the page (the fonts stay files on this site, which the tests check), and leaving the hero visible under the intro, which scores 100 only because Lighthouse cannot see that the intro covers it: a visitor would see the same page.

**G32. A pale winner was hard to see on the wheel.** When the wheel stops, the other slices step back to the paper field; a cream, sky or blush winner was then close to that field in light mode (the card under the wheel named it, but the wheel itself said little). The drawn slice is now outlined in the one 2 px ink line, the same as the rings and the hub, fading in with the rest (360 ms), and hidden while the wheel turns. Checked with pale and deep winners, light and dark, at 390 and 1280 px.

**G33. The calculator's answer shouted its currency.** «95.00 ر.س» was set with «ر.س» as large and as teal as the number, the only figure on the site that did so: the dashboard, a group's total and its balances all let the currency step back. The answer now does the same: the number in teal, the currency at half its size, regular, in the muted ink (the faded teal would fail AA). The digits still roll to the new amount, and screen readers still hear the whole amount once.

**G34. The cups' labels never came back.** Once the cups were too crowded for labels (8 cups on a phone), going back to fewer people left them hidden until the page was reloaded: the check measured the hidden row, where everything is 0 wide. It now measures the labels drawn in full each time. And the labels give way in two steps instead of one: in «مين دفع كم» on a phone the English names were too wide, which hid the shares as well; now the names give way and the shares stay under the cups.

**G35. A lone «لـ» at the end of a line.** In the settle dialog, «بنسجّل تحويل 76.00 ر.س من عبدالله لـ ريم الحربي…» could break after «لـ», which then reads like a stray letter. «لـ» and «الـ» are now tied to the word after them with a no-break space (the settle sentence, the calculator's transfers, the weights hint).

**G36. Faint figures in the middle of the loom.** Lighthouse scored accessibility 97 instead of 100 on seven of its eight visits with the intro already seen. It checks the page as soon as the page has loaded, which is while the loom plays, and each time it caught the pot's total half faded, nearly invisible (contrast 1.0 against the 3:1 large text needs). The loom's figures and notes crossfaded, so for about 1.6 s of its 3.3 s some of its text was faint: axe's contrast check, run again and again through the loom, failed at 11 to 13 moments in each of four variants. They now roll instead, as the calculator's figures already did: the old one goes up out of its line while the new one comes up into it, at full strength the whole way, and the line clips it; out of sight it is also transparent. The cups' shares come up into their lines the same way. With reduced motion they still crossfade in place, so nothing travels. Result: no failing moment in the loom or the pour (73 to 79 checks a loom, 58 to 60 a pour, four variants), and the finished loom and cups are the same to the pixel as before: as they are, with reduced motion and in the flat version (24 comparisons). Lighthouse now scores accessibility 100 on all 16 runs (phone and desktop, first and later visits). A new rule in DESIGN_SYSTEM.md says it for every moment: words and figures roll, never fade.

**G37. «خالصين» had words fading in.** «خالصين.» and its line rose in (600 ms, with a fade) while the band closed, a third movement in a moment the brief describes as the band and the cups, and faint words for a moment, which the new rule rules out. They are simply there now; the band closing and the cups shaking are the whole moment. Checked as it plays, at 390 and 1280 px: no failing moment.

## How I checked

- **Tests:** all 82 pass (`node --test tests/*.test.js`).
- **Every screen, every size:** 492 screens on the final build (360, 390 and 1280 px × Arabic and English × light and dark; guest and signed in, every tab, tool and dialog): no sideways scrolling, overlap, cut-off text or console error. The same 492 again with reduced motion: nothing left moving on any screen, no issue. And with forced colours (Windows high contrast): the same 492, no issue.
- **Keyboard only:** 1104 stops with Tab alone at 390 and 1280 px in both languages. Every control shows its focus, can be reached and has a name; dialogs keep the focus and give it back on Esc (a dialog opened from the phone's header menu gives it back to the menu's button, as the menu has closed). Three places where the order goes back up a column on wide screens: the wheel's button to the suggestions field and the last tool card to the calculator tab (both as in rounds 2 and 3), and the calculator's last field to the answer's first button («صبّ مرة ثانية», or «ابدأ من جديد» before there is an answer), because on wide screens the answer stands beside the form. Reading order, accepted. Walked again on the final build: the same.
- **axe:** every screen, dialog and state (57) in four variants (Arabic light at 390 px, English dark at 1280, Arabic dark at 1280, English light at 390), 228 runs on the final build, including the home page while the loom plays, the calculator mid-pour and a settled group: 0 issues. And its contrast check run again and again through the loom, the pour and «خالصين» as they play, in four and two variants: no failing moment (G36, G37).
- **The intro, case by case:** plays and lands on the header wordmark at 2.2 s on a phone (2.26 s with the processor slowed 4×); once a session; skipped by Esc, Enter, Space, Tab and a tap (nothing under the tap is pressed, and Tab goes on to the first control); reduced motion (the still word, gone at 1.27 s); the flat version (2.19 s); animations broken on purpose (the page at once); the intro's script removed (the page at 5.6 s); scripts off (the finished page, no layer).
- **The pour, case by case:** waits while you type and pours 0.65 s after the last key; all four cups at the same level with 95 under each; «صبّ مرة ثانية» pours again; a new amount refills the cups in place (100 each) without pouring again; a tap mid-pour finishes it; reduced motion shows the full cups at once; the flat version fills the cups together; 11 people at 360, 390 and 1280 px show 8 cups and «+3»; who-paid-what 240 / 80 / 60 / 0 gives four cups with names at 95 each; different shares 1 : 1 : 2 give 100 / 100 / 200. No console errors.
- **The labels under the cups:** 11 people, then 4 again, at 360 and 390 px: the labels come back; «مين دفع كم» with five people: Arabic names and shares under the cups, English shares alone (the names are too wide), both at 360 and 390 px.
- **The way back:** the commands of [RESTORE.md](RESTORE.md), tried in a throwaway copy of the repository on the final build: the revert to L and the revert to v2 both end with no difference from their backup (`git diff --stat` prints nothing).

## Numbers

Measured on the final build (`6e39718`; the commits after it change only documents and the gallery) on 30 December, with the laptop plugged in for every run (checked before each one; a run during which the charger went in or out would have been done again). L (`redesign-v3`) was measured earlier the same night, on the same laptop, server and settings. Frame visits ran in a window that holds the whole page (G30).

**Lighthouse**, the middle of 5 runs each on the phone profile and 3 on desktop.

|  | Score | First paint | Largest paint | Blocking time | Layout shift | Downloaded |
|---|---|---|---|---|---|---|
| Phone, first visit, the intro plays: L | 97 | 1.1 s | 2.6 s | 0 ms | 0.000 | 249 KB |
| Phone, first visit, the intro plays: G + H | 96 | 0.9 s | 2.8 s | 0 ms | 0.000 | 270 KB |
| Phone, intro already seen: L | 100 | 1.1 s | 1.7 s | 0 ms | 0.000 | 249 KB |
| Phone, intro already seen: G + H | 100 | 0.9 s | 1.7 s | 0 ms | 0.000 | 270 KB |
| Desktop, first visit, the intro plays: L | 100 | 0.3 s | 0.6 s | 0 ms | 0.000 | 249 KB |
| Desktop, first visit, the intro plays: G + H | 100 | 0.2 s | 0.6 s | 0 ms | 0.000 | 270 KB |
| Desktop, intro already seen: L | 100 | 0.3 s | 0.4 s | 0 ms | 0.000 | 249 KB |
| Desktop, intro already seen: G + H | 100 | 0.2 s | 0.4 s | 0 ms | 0.000 | 270 KB |

Scores, run by run: Phone, first visit, the intro plays: L 97, 97, 97, 97, 97; Phone, first visit, the intro plays: G + H 95, 96, 96, 96, 96; Phone, intro already seen: L 100, 100, 100, 100, 100; Phone, intro already seen: G + H 100, 100, 100, 100, 100; Desktop, first visit, the intro plays: L 100, 100, 100; Desktop, first visit, the intro plays: G + H 100, 100, 100; Desktop, intro already seen: L 100, 100, 100; Desktop, intro already seen: G + H 100, 100, 100.

Accessibility / best practices / SEO (medians): Phone, first visit, the intro plays: L 100/79/100; Phone, first visit, the intro plays: G + H 100/79/100; Phone, intro already seen: L 100/79/100; Phone, intro already seen: G + H 100/79/100; Desktop, first visit, the intro plays: L 100/79/100; Desktop, first visit, the intro plays: G + H 100/79/100; Desktop, intro already seen: L 100/79/100; Desktop, intro already seen: G + H 100/79/100.

**Frames a second** (Chrome's frame report, middle of 3 visits; first visit / later visit)

| Frames a second | Phone, full speed | 4× | Laptop, full speed | 4× |
|---|---|---|---|---|
| The intro: G + H | 59 / 60 | 59 / 60 | 58 / 60 | 59 / 60 |
| The intro: L | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| The loom (L: the hero sum): G + H | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| The loom (L: the hero sum): L | 60 / 59 | 60 / 60 | 60 / 60 | 60 / 60 |
| Scrolling to «how it works»: G + H | 59 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Scrolling to «how it works»: L | 59 / 60 | 60 / 60 | 59 / 60 | 59 / 60 |
| Through «how it works»: G + H | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Through «how it works»: L | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Through the calculator: G + H | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Through the calculator: L | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Into the tools: G + H | 60 / 60 | 60 / 60 | – | – |
| Into the tools: L | 60 / 60 | 60 / 60 | – | – |
| The pour (G + H only): G + H | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Top to bottom, fast: G + H | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Top to bottom, fast: L | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Long tasks while scrolling (all 6 visits): G + H | none | none | none | none |
| Long tasks while scrolling (all 6 visits): L | none | none | none | none |

On the laptop the page reaches its end before the tools reach the top, so «Into the tools» has nothing to scroll there (L and G + H alike): –. Long tasks outside the scrolling: only while the page loads under the intro, at 4× and 6× (up to 0.16 s at 4×, 0.24 s at 6×), and one of 63 ms as the intro lands in one flat visit at 6×; none during the loom or the pour.

Dropped frames in the pour, all 6 visits (about 1,270 frames wanted in each setting): phone 1× 2, phone 4× 0, laptop 1× 1, laptop 4× 3. The pour alone, 10 visits a build on the laptop at 4×: 4 dropped frames on the build before the figures rolled, 1 on the final build, so the few drops are noise rather than the change.

| Phone, processor slowed 6× (2 visits each, both shown) | Full version | Flat version (weak phones) |
|---|---|---|
| The intro | 59 / 60 | 58–59 / 60 |
| The loom | 58–60 / 60 | 60 / 60 |
| The pour | 60 / 59–60 | 60 / 60 |
| Top to bottom, fast | 60 / 59–60 | 59–60 / 60 |

Processor check before the visits: 137 to 168 ms (about 150 ms is normal speed).

## Not sure: your call

1. **Zain and Reem Kufi rather than H's Ruqʿa** (G3). Reem Kufi's square letters match the weave; a Ruqʿa heading would bring H's warmth back but fight the grid. The two faces also cost 154 KB in all against L's 69 KB (a first visit to an Arabic page loads 87 KB of them): the phone's first visit scores 96, where L scored 97.
2. **The new hero line and the new title of "how it works"** (G21): «ننسجها سوا، ونقسمها بالعدل.» and «كيف تشتغل قطّة؟». If you'd rather keep «نجمع، نحسب، ونسوّي.» somewhere, it fits as the title of "how it works" again.
3. **The pour plays by itself** the first time an answer appears (G10). It could instead wait for «صبّ» to be pressed; I chose the moment the answer appears because that is when the cups mean something, and it never repeats on its own.
4. **Eight cups on a phone have no labels under them** (G10): at 360 px the amounts would overlap, so they are left to the words under the scene («كل واحد يدفع …»). The cups still show the equal level.
5. **The settled member's shake is remembered on the device** (G12), per group and member, and comes back each time they settle again. Once a session would be simpler but would shake on every visit.
6. **The wheel's twelve colours include three that are not Sadu dyes** (indigo, sky, cornflower; G16), so that twelve slices stay apart for colour-blind eyes. A pale winner (sky, cream, blush) is outlined in ink so it still stands out from the slices that step back (G32).
7. **The warp is very faint on purpose** (G6, 1.2:1 in light and 1.1:1 in dark): on some screens it may not show at all. That is the brief's "never wallpaper"; one step darker would make it a visible grid.

# Decisions, round 3: direction L

Every choice I made on my own while building direction **L «الخلاصة»** straight into the real site (29 December 2026), with the reason and what I didn't do, so you can check them in one place. L takes the ideas you liked from C, F, G, H, I, J and K and gives each one a single home. What it took away is in [REDUCTION.md](REDUCTION.md); how to go back is in [RESTORE.md](RESTORE.md). Round 2's decisions follow below, unchanged.

Branch `creative-redesign`. Before anything changed: the tag and the branch `backup-before-L` at `efbf30c` (redesign-v2 plus the round-3 prototypes), pushed to GitHub and checked with `git ls-remote`.

## Check these first

1. **One typeface, Alexandria** (L3). It replaces Baloo Bhaijaan 2, Tajawal and the Plex digits on every screen. The wordmark and the app mark stay exactly as they were.
2. **The intro** (L6): «قطّة»'s letters join and the word flies to the header, about 2.3 s, once a session. It replaces `gatta-intro.js` and the box with its coins.
3. **Balances as a Baloot score sheet** (L11). To draw who pays whom under it, the balances tab now also asks the API for the group's suggested transfers, with the same request «مين يحوّل لمين» already made. No change to the API.
4. **Words that changed** (L20): the sign-in titles, the hero's line, «خالصين.» and the sheet's «لهم» / «عليهم».
5. **The wheel** (L15): a new look and 12 colours. Its spin still lasts 3.8 s, longer than the 600 ms everything else gets, because the spin is the tool.
6. **Tests**: 93 before, 82 now (L21). The 13 that went tested the table, the box and the hero's font subset, which no longer exist; two were added.

## The base

**L1. Backup first.** Tag and branch `backup-before-L` at `efbf30c`, both pushed and checked with `git ls-remote`. [RESTORE.md](RESTORE.md) has the commands, committed on their own (`d2f358d`) before any change to the design.

**L2. A name: «الخلاصة»** (the essence). It is the distilled version of the seven directions you liked, not an eighth idea. The name appears only in code comments and these documents.

**L3. One typeface: Alexandria.**
- Choice: Alexandria, variable 100 to 900, in two self-hosted files cut from the same font (Arabic 39 KB, Latin 30 KB), with tabular figures. The page's own language comes first in `--font`, so an Arabic page needs no Latin file until Latin text appears.
- Why: the brief allows two typefaces at most; one is more coherent. K and C, your favourites for boldness, were both drawn in Alexandria alone, and its geometric Arabic carries very large headlines and small labels alike. Its 100 weight gives the thin empty figures («0», «404») without a second family.
- Not done: keeping Tajawal for text (two families for no gain), or Baloo for headings (it would fight the wordmark, which is drawn from Baloo).
- The wordmark stays a drawing from Baloo, and the app mark is unchanged, as asked.

**L4. One palette.** Warm paper (`#F4EFE4`) and ink (`#15201D`); the brand teal as a field (`#0B5E52`); teal as the accent inside the app; gold (`#E7B243`) only for money; one coral (`#B23F27`) for "you owe"; red only for errors. Dark mode is its own palette: near-black `#0D1211`, a dark teal field `#0A3D36`, mint `#4FCBB3`. Every text pair keeps 4.5:1 and every mark 3:1 in both themes; `tests/design-system.test.js` checks 52 pairs in each theme.

**L5. Where the teal field goes (K).** The first screen of the home page and the top of a group's page, nowhere else. Inside the app, surfaces are paper and bone, and teal is an accent.

## The three signature moments

**L6. The intro (F).**
- Choice: on the teal field, ق and ة start 15% of the word's width apart and slide together over 0.82 s (right to left in both languages, as Arabic joins); the dots and the shadda drop in; at 1.55 s the word flies to the wordmark in the header (0.7 s) and the page rises under it. About 2.3 s in all (K asked for about 2.5).
- Kept from before: once a session (`gattaIntroSeen`), skippable by a tap anywhere, Esc, Enter or Space, and a failsafe: the script ends it at 5.4 s, and the CSS hides the layer and takes it out of reach of taps at 5.5 s whatever happens (the invisible-layer fix). The page under it has the same safety net, so it can't stay hidden.
- Added in the self-check (L27, L28): Tab skips too; the tap that skips no longer presses what is under it; if the intro's animations fail, the page shows at once; if its script never runs, the first script in the page settles everything at 5.6 s.
- Reduced motion: the still word for 0.9 s, then a 320 ms fade.
- It lives in `index.html` (the eight pieces of the wordmark, a few styles, one short script) and loads nothing: no script file, no font of its own, no external host. `gatta-intro/gatta-intro.js` and its Google Fonts request are deleted.

**L7. The hero sum (F, K).** Four names and what each paid (240, 80, 60, 0) stand on one gold rule; the amounts run together into the total, 380, the rule breaks into four equal pieces and 95 lands on each. About 2.3 s, once a visit, only while the poster is on screen. The finished poster is in `index.html`, so it reads without the script. The four shares stay in one row on phones from 390 px (K's improvement), 2 × 2 below. Reduced motion and the flat version: a crossfade.

**L8. «خالصين» (G).** When every balance is zero, one thread per member comes in from alternate sides, the threads weave into one Sadu band, and the band divides into as many equal parts as there are members (2 to 12), each ending on whole teeth (a tooth is one 22 px tile). About 1.7 s, once a group (`gatta_stamped`, as the stamp was). It replaces the stamp. It is the only place the Sadu appears. Polls and the checklist never show it: they have no money.

## One home for each idea

**L9. The parapet (I).** A row of small stepped merlons, a 24 × 12 px tile with 4 px steps, drawn as a mask in the colour of what lies below it. Two homes: the lower edge of the home's teal field, and the edge of the sign-in card's head. My first tile had 2 px steps and read as a zigzag at phone size; the 4 px steps read as Najdi.

**L10. Bars on one gold line (C).** "How it works" is one chart: the four amounts as bars, one gold line at the fair share; once in view the bars settle onto it, under 600 ms. Its resting state (the bars at what each paid, the line across) already says who is over and who is under, so reduced motion loses nothing. The headline is as big as the hero's (C's boldness).

**L11. Balances as a score sheet (J).**
- Choice: a line down the middle, «لهم» and «عليهم», each column totalled under a double gold rule. Amounts owed to someone are teal; what others owe stays ink; only your own debt is coral. Whoever is square is listed under the sheet with the finjan, and who pays whom follows in short lines.
- The extra request: the who-pays-whom lines need the suggested transfers, which the balances endpoint doesn't return, so the tab also calls the existing `GET /groups/{id}/simplify`, the same request «مين يحوّل لمين» makes, and keeps the answer for that tab. If it fails, the sheet still shows, without the lines. No change to the API, the database or how anything is saved.
- Not done: colouring every debt coral. With 11 people owing, the sheet turned into a wall of coral and the one that matters, yours, no longer stood out.

**L12. The calculator's cards (J).** A hand of cards above the form: one card a person, their share or what they get back (+) or owe (−). Dealt from above in 380 ms, 35 ms apart, when the split first appears or the number of people changes; never while typing the same split. More than six people: five cards and «+N». A person without a name shows their number. The flat version and reduced motion fade them in. They are a picture (`aria-hidden`); the text says everything.

**L13. The finjan (H).** A line-drawn cup, 19 × 14 px, in the 2 px line, beside each member who is square. The first time in a visit it gives the "enough" shake: 560 ms, after 280 ms. With reduced motion it stays still.

**L14. Calm inside the app.** Dashboard, groups, tools, dialogs and the sign-in card: paper and bone, teal as the accent, gold only on totals. The dashboard's net figure is the one big number, with the gold rule.

**L15. The wheel.**
- Choice: a new frame (a paper disc, 2 px of paper between slices, a 2 px ink ring with a tick at each border, a hub with a dot), a pin for the pointer, and a winner card with the name large and a rule in the winner's colour; the other slices step back into one quiet field (L29).
- 12 colours: deep teal, sand, coral, teal-black, mint, gold, rust, bone, sea, bronze, peach, khaki. Each slice has its own colour, and neighbours never share a tier (deep, middle, light), the last and the first included: with 4, 7 or 10 slices the last slice takes the next colour instead. Checked with the colour-blindness simulations: in light, words at least 5.41:1 and neighbours at least 14.1 apart (ΔE ×100, protanopia, the worst case); in dark, 5.05:1 and 11.2.
- Kept: the fair pick (`crypto.getRandomValues`, the winner drawn before the spin), «لفّها مرة ثانية» and «استبعد هذا ولفّ», Space and Enter, the announcement, labels never upside down, the result at once with reduced motion.
- The spin keeps its 3.8 s. The brief caps everything but three moments at 600 ms; a 600 ms spin would look like a glitch and tell nobody it was fair. It only plays when someone presses «لفّ العجلة».

**L16. Nothing here, not found, not loaded.** Typography instead of pictures: a thin «0», a thin «404» with the gold rule (money: «القطّة فاضية…»), words and «جرّب مرة ثانية», and a running 2 px line for loading (still with reduced motion).

**L17. `404.html`** is rebuilt from the site's own tokens, font faces, header and lost-page rules, so it looks like L. Its test now also checks that the figure and the drawings are the site's.

## Details

**L18. The focus ring is gold on the teal field.** Ink on the teal field measured about 2.2:1, below the 3:1 a focus ring needs. On the field (the home's first screen, the group band, the intro) the ring is gold (4.0:1 light, 6.3:1 dark).

**L19. The group's band reaches the window's edges without widening the page.** It is painted with a wide shadow and clipped, instead of a stretched pseudo-element, which made phones 990 px wide.

**L20. Words.** Changed or new, in both languages; the index.html copies follow.
- Sign in: «هلا والله» / "Welcome back"; register: «ابدأ قطّتك» / "Start your Gatta", "One minute, and your first group is ready." (v2's titles were about taking your seat at the table, which is gone.)
- A group you can't open: «هذا القروب لأعضائه بس» / "This group is for its members only".
- Hero line: «قطّة تجمع اللي دفعه كل واحد، وتقسمه بينكم بالعدل، وتقول لكم مين يحوّل لمين.» / "Gatta adds up what everyone paid, splits it fairly and tells you who pays whom."
- The score sheet: «لهم» / «عليهم» ("Owed" / "Owe"), «المجموع», «ولا أحد.», «خالصين» ("Settled") for the names that are square; the settled state: «خالصين.» / "All settled."
- Full stops added where a sentence lacked one: the calculator's privacy lines, the first-group guide's three steps, the copy-failed message.
- 18 keys nothing used any more are removed from both languages.
- The big statements end with a full stop on purpose: «خلّوا القسمة علينا.», «نجمع، نحسب، ونسوّي.», «خالصين.». BRAND_GUIDELINES.md §9 says so.

**L21. Tests: 93 to 82.** Removed: `tests/table.test.js` (11 tests of seat placement, for the table that's gone), the hero heading's font subset test, and the box picture test. Rewritten: the font tests (every font file is Alexandria, from this site, nothing from Google), the contrast pairs (L's tokens), the wheel's colour order (12 colours, never the same tier side by side), the 404 page (its figure and drawings are the site's). Added: two, the second in the self-check (L33). All 82 pass.

**L22. Sound.** Removed at the start of round 3 (`2c5b1f4`); checked again for L: no audio file, no audio element, no audio API anywhere.

**L23. The calculator says each thing once.** The bill was under the big figure and again in the rows, the number of people repeated the field above it, and in who-paid-what the total was in the line and in the rows. Now the rows appear only with a tip (bill, tip, total), and who-paid-what's total and fair share are one line. Copy and Share still give the full summary.

**L24. English says "settled".** The new strings first said "square"; every other English string says "settled", so they do too.

**L25. One regression I caused and fixed.** Rewriting the group's tabs, I dropped the button beside the title of the vote and checklist tabs («أضف غرض», «تصويت جديد»). Found in the screen-by-screen review, restored, and the actions, handlers and API calls of every script were then compared with the last commit: identical.

## Found in the self-check, and fixed

**L26. The hero sum measured its middle once.** If you scrolled while it played, the four shares flew in from where the middle had been and, for a moment, covered the link under the poster. It now measures the middle again when the sum splits, and the figures never catch taps.

**L27. The tap that skipped the intro also pressed the button under it.** On a phone, a tap on the intro scrolled straight to the calculator. The click that follows a skipping tap is now caught on its way down; the next tap works as usual. Tab also skips now, and the focus goes on into the page.

**L28. A broken intro gives the page back at once.** If the intro's animation code fails, the page now shows at once instead of after the 5.4 s failsafe. If the intro's script never runs at all, the first script in the page settles everything at 5.6 s, so the hero sum and the guest sign-in prompt still start (before, they waited for an event that never came).

**L29. The wheel's result.** The slices that weren't picked faded to a third of their colour: pastel in light mode, muddy olive and brown in dark, and their names hard to read. Now they step back to one neutral under the disc, the borders stay as 2 px paper lines, and their names turn to the muted ink (5.7:1 light, 7.2:1 dark). The picked slice keeps its colour, and the card under the wheel still names it.

**L30. "How it works" on wide screens.** From 900 px the chart stands beside the big headline, their feet on one line, and the three steps run under both. Before, the chart sat alone under the headline with half the width empty.

**L31. The currency in the who-pays-whom lines.** axe found the small «ر.س» there faded below 4.5:1 on coral and teal (3.5 and 4.3). It now takes the muted ink, as in the score sheet.

**L32. Esc in a dialog opened from the phone menu.** The focus goes back to the menu button, not to the button inside the closed menu, which nobody could see. That was already the app's behaviour; my keyboard check expected the hidden button and was corrected.

**L33. The intro's join ran on the main thread.** The frame report showed the intro at 52 to 56 frames a second with the processor slowed 6× (the middle of three visits), while scrolling held 58 to 60. Chrome can't hand the `translate` property of an SVG to the compositor, so the letters joined on the main thread and waited whenever the page's scripts were loading underneath. Each letter now slides inside its own HTML box with `transform`, which the compositor runs: 58 to 60 at 6×, same look, same timing. A new test keeps every script on `transform`.

**L34. One word alone under «خالصين».** The note under the settled band ended with «عليه.» ("share.") alone on its second line, in one of the three signature moments. That note and the centred texts of the empty states now balance their lines (`text-wrap: balance`, which keeps the number of lines).

**L35. "How it works" in English on a wide screen** broke into five short lines ("We / pool, we / count, / we / settle."): at 1280 px the headline is 97 px tall in half of the width. The headline now takes the wider column (1.3 to 1), so it stacks in three lines in both languages, «نجمع، / نحسب، / ونسوّي.» and "We pool, / we count, / we settle.", at every width from 900 px, and the whole section fits the screen. Checked again at 7 widths: no overflow, overlap or cut-off text.

## How I checked

- **Tests:** all 82 pass (`node --test tests/*.test.js`).
- **Every screen, every size:** 820 screens (360, 390, 768, 1280 and 1440 px × Arabic and English × light and dark, guest and signed in, every dialog): no sideways scrolling, no overlap, no cut-off text, no console errors. The home page again at 7 widths after L30.
- **Keyboard only:** 958 stops with Tab alone. Every control shows its focus, can be reached and has a name; dialogs keep the focus and give it back on Esc. Two places where the order goes back up a column on wide screens (the wheel's button to the suggestions field, the last tool card to the calculator tab): reading order, same as round 2, accepted then.
- **axe:** 204 screens in four variants: 4 findings, all L31; after the fix, 0.
- **The intro, case by case:** plays and lands on the header wordmark (2.3 s on a phone, 2.3 s on a laptop, 2.4 s with the CPU slowed 4×); once a session; skipped by Esc, Enter, Space, Tab, a tap and a click (gone in about 240 ms, nothing pressed, nothing scrolled); reduced motion (still word, gone at 1.26 s); flat version; animations broken on purpose (page at once); script removed (page at 5.6 s); scripts off (the finished page, no layer).
- **Reduced motion everywhere:** nothing travels: the hero sum and the cards crossfade, the bars and «خالصين» rest, the finjan stays still, the wheel shows its result at once with a 200 ms fade. With full motion every moment plays as described above.

## Numbers

Measured on the final build (`4f7c5b6`; the two changes after it, L34 and L35, only move line breaks) against redesign-v2 (`43b12c3`) on 29 December, in turns, with the laptop plugged in for every run (checked before each one; a run during which the charger went in or out would have been done again). The processor check took 139 to 173 ms before the frame visits (about 150 ms is normal speed).

**Lighthouse**, the middle of 5 runs each on the phone profile and 3 on desktop. L's first-visit scores: 97, 97, 97, 97, 97 on the phone; 100, 100, 100 on desktop. A first visit plays the intro, as a new visitor sees it.

|  | Score | First paint | Largest paint | Blocking time | Layout shift | Downloaded |
|---|---|---|---|---|---|---|
| Phone, first visit, the intro plays: v2 | 98 | 1.3 s | 2.1 s | 5 ms | 0.001 | 357 KB |
| Phone, first visit, the intro plays: L | 97 | 1.1 s | 2.6 s | 0 ms | 0.000 | 249 KB |
| Phone, intro already seen: v2 | 100 | 1.2 s | 1.5 s | 0 ms | 0.000 | 297 KB |
| Phone, intro already seen: L | 100 | 1.1 s | 1.7 s | 0 ms | 0.000 | 249 KB |
| Desktop, first visit, the intro plays: v2 | 100 | 0.4 s | 0.5 s | 0 ms | 0.000 | 357 KB |
| Desktop, first visit, the intro plays: L | 100 | 0.3 s | 0.6 s | 0 ms | 0.000 | 249 KB |
| Desktop, intro already seen: v2 | 100 | 0.3 s | 0.4 s | 0 ms | 0.000 | 297 KB |
| Desktop, intro already seen: L | 100 | 0.3 s | 0.4 s | 0 ms | 0.000 | 249 KB |

- **A first visit on a phone scores 97 every time** (v2: 95 to 98, middle 98). Its largest paint is the hero's headline, which the intro uncovers as the word reaches the header (2.6 s; v2's was a drawing inside the box, at 2.1 s). L downloads 30% less (249 KB against 357 KB), and nothing blocks the page.
- **Best practices reads 79 for both builds** only because the test server is plain http (Lighthouse's two HTTPS checks); every other check in that group passes. Accessibility 100 and SEO 100 in every L run.

**Frames a second** (Chrome's frame report, middle of 3 visits; first visit / later visit)

| Frames a second | Phone, full speed | 4× | 6× | Laptop, full speed | 4× | 6× |
|---|---|---|---|---|---|---|
| The intro | 59 / 60 | 60 / 59 | 60 / 58 | 60 / 59 | 59 / 59 | 58 / 58 |
| The hand-off: the hero sum | 60 / 60 | 60 / 60 | 59 / 59 | 57 / 57 | 57 / 56 | 54 / 54 |
| Scrolling to «how it works» | 60 / 60 | 59 / 60 | 58 / 60 | 59 / 60 | 57 / 60 | 57 / 60 |
| Through «how it works» (the bars) | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Through the calculator | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Into the tools | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Top to bottom, fast | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Long tasks while scrolling (all 6 visits) | none | none | none | none | none | none |

- **The intro** runs on the compositor (L33), so it holds its frames while the page loads underneath. The few frames it misses at 6× come with the first paint, when the whole first screen is drawn for the first time, and at the hand-over to the page.
- **The hand-off on the laptop** reads a little under 60 because the frame report counts every frame the display skips as dropped, including frames where nothing on screen changed. In traces at full speed every one of them was such a frame: the first frames of the gather and the last of the gold rule move less than a pixel, and every frame with something new on it arrived in time. At 6×, two in one visit of two were real.
- **Scrolling to «how it works» on a laptop's first visit** misses a frame or two while the graphics process draws the page below the first screen for the first time; later visits read 60.
- **Against v2** (concept/qa/smoothness.md, 23 December): scrolling read 58 to 60 then and reads 57 to 60 now, 60 everywhere past the first screen; v2's intro read 56 to 59, L's reads 58 to 60.

**Weight**

|  | v2 | L |
|---|---|---|
| Fonts | 16 files, 148 KB (three families) | 2 files, 69 KB (Alexandria, Arabic and Latin) |
| Site code: HTML, CSS and JavaScript, without the 404 page | 802 KB | 603 KB |
| The 404 page | 30 KB | 15 KB |
| What the intro downloads | `gatta-intro.js` (77 KB) and Baloo Bhaijaan 2 from Google Fonts | nothing: it is inside `index.html` |
| Requests to other hosts | Google Fonts, on a first visit | none |
| Sound files | none (removed at the start of round 3; v2 had a welcome sound) | none |
| Tests | 93 | 82, all passing |

**Checks**: every test passes (82). 820 screens at 5 widths in Arabic and English, light and dark: no sideways scrolling, overlap, cut-off text or console error. 958 keyboard stops. axe: 0 issues on 204 screens.

## Not sure: your call

1. **Alexandria everywhere.** It carries the big headlines very well; in long Arabic paragraphs at 15 to 16 px it is a little wide. If you'd rather have a quieter text face, a second family for body text is the one thing the brief still allows (two at most). I kept one for coherence.
2. **A group of 13 makes a long score sheet** (two names under «لهم», eleven under «عليهم»). Everything is readable and nothing is cut, but on a phone the sheet alone is about 1.7 screens tall, because each name keeps what they paid and their share under it, as in v2. Folding the sheet after eight names, or leaving those two lines to the Expenses tab, would shorten it.
3. **The calculator before anything is typed, on a desktop:** two outlined cards and one line of help beside a tall form. Quiet on purpose; it could look empty to you.
4. **Signs on the cards in Arabic:** a share you get back reads «164+» on screen, which is how an Arabic line orders a sign and a number (the plus is read first, on the right). I left the browser's order rather than force "+164".
5. **The wheel's spin, 3.8 s** (L15), the one motion longer than 600 ms besides the three moments.
6. **A pale winning slice on the wheel** (sand, bone, peach) stands out less from the neutral field in light mode. The pin and the card under the wheel still name it.
7. **If the intro's script never runs at all** (a blocker that removes inline scripts, for example), the teal layer covers the page until 5.5 to 5.6 s. Anything shorter could cut a real intro on a slow phone. Every other failure gives the page back at once.

---

# Decisions, round 2

Every choice I made on my own during round 2 (started 22 December 2026, while you were asleep), with the alternatives and the reason, so you can check them in one place. The newest entries of each section are at the bottom. Things I could not do are under [Blocked](#blocked).

Branch `creative-redesign`, starting from the tag `redesign-v1` (`d70875f`).

## Check these first

1. **The words** (D1, D14, D39): «القروب» for a group, «القطّة» for the money, imperatives on buttons, no gendered verb next to a name. They touch every screen.
2. **The new mark and the share image** (D6, D7, D12): the «ق» with two gold coins for its dots, on the browser tab and the home-screen icons, and a 1200 × 630 share image in Arabic only.
3. **The wheel** (D21 to D26): the first tab of «فكّنا من الحيرة» everywhere, the winner drawn before anything moves, how it spins, and its result.
4. **Launch settings** (D33, D35): the security headers, with no HTTPS redirect in .htaccess (the host should do it), and the API's mail lines, with Gmail's username and password left empty for you.
5. **Two speed fixes found at the very end** (D43, D44), and one layout shift left inside the intro (under Self-review critiques): only gatta-intro.js could remove it.

## Ground rules I kept

- **Not touched:** `gatta-intro/gatta-intro.js` (its hash is checked before every commit), the Laravel API, the database, the sign-in logic, and how data is fetched or saved.
- **`.env.production`** is in the backend folder (`expense-splitter/`), outside this repository and ignored by its git. The brief asks for its mail lines, so I changed those lines only. No other backend file was changed.
- No merge into `main`, no deploy, no pull request. The branch and the tag `redesign-v2` are pushed at the end.

## Words

**D1. A group is «القروب», the money is «القطّة».**
- Choice: «القروب» for a group of people in the app («قروباتي», «قروب جديد», «صاحب القروب»). «القطّة» for the money pooled and for the brand («في القطّة: 380 ر.س.»). «خالصين» / «خالص» for settled.
- Alternatives: keep «قطّة» for a group, as in round 1; use «مجموعة».
- Why: your brief lists «القروب» as a term. Round 1 used «قطّة» for both the brand and a group, so «قطّاتي» could mean "my groups" or "my pools". «القروب» is what people already call a WhatsApp group, and «مجموعة» reads like a form. «شلّتك» stays only where a sentence means "your friends", the people, not the thing in the app.

## Withdrawn

**D2 to D5** were withdrawn in round 3, on 25 December 2026: the site makes no sound at all.

## Brand

**D6. The app mark is the «ق» of the wordmark, with its two dots as gold coins.**
- Choice: the «ق» of Baloo Bhaijaan 2 ExtraBold, cream on a teal tile, its dots flat coin gold. No picture at all.
- Alternatives: the box with a coin dropping in; the whole wordmark squeezed into a tile; the letter on ink or cream tiles; a Sadu band across the tile; coins with a rim and a shine.
- Why: one letter is what still reads at 16 px and on a home screen; the box and the whole wordmark turned to mush below 48 px when I tried them. «ق» opens «قطّة», and coins for dots put the money idea into the letter itself. Coins with a rim read as two eyes, a face, which a brand that must never suggest a cat can't risk, so they are flat. Ink tiles vanish on dark wallpapers and cream ones wash out on light ones; teal holds on both. The Sadu band was noise at small sizes.

**D7. A soft shade and a bigger letter on the home-screen icons.**
- Choice: on the home-screen icons the tile is shaded from above (#0D9A86 to #07705F) and the letter fills 68% of it. The favicons stay flat with a 75% letter. The maskable icon keeps the letter at 56% so Android's circle never cuts it.
- Alternatives: flat everywhere with a 63% letter, my first version.
- Why: next to the glossy icons on a real home screen (mocked on the board, light and dark), the flat tile looked dull and its letter small. The shade is the same light from above as on the box, so it still looks like us. It's the one gradient outside the intro's drawings, written into the guidelines as an exception.

**D8. Icons: Lucide, adapted, plus one icon drawn for the wheel.**
- Choice: 33 icons from Lucide 1.95 (ISC licence: free to use and change, notice kept in BRAND_GUIDELINES.md and in the page's sprite), on its 24-px grid with round ends and joins, in one sprite inside the page, plus one wheel icon drawn in the same style. Sizes 16, 20 and 24 px only. The strokes are optically matched: 2.25 at 16 px, 2.1 at 20 px, 2 at 24 px, so every size looks equally heavy.
- Alternatives: draw all 34 from scratch; Phosphor, Tabler or Heroicons; keep round 1's mix.
- Why: round 1 had nine sizes and six stroke widths from different sources. Lucide's shapes are plain and its strokes are round like the Baloo wordmark and the Tajawal text, and it has every symbol the site needs. Drawing 34 from scratch would take hours the screens need, and would come out less even than a set drawn as one. Lucide has no plain wheel (its ferris wheel says "fairground"), so I drew one: four spokes, a rim and a pointer.

**D9. Only icons that point along the line turn round in Arabic.**
- Choice: back, forward, sign out and transfer are mirrored in Arabic. Everything else stays as drawn: the check, the circular arrows, the calculator, share, the eye, the dice.
- Alternatives: mirror every icon; mirror none.
- Why: an arrow that means "back" has to point the way Arabic reads back. A mirrored check mark or calculator just looks wrong.

**D10. Warning is a brown amber, and never shown without its icon.**
- Choice: warning #8F4D11 on light, #FFB347 on dark, with soft tints, from the gold family. Every warning carries the triangle icon and words.
- Alternatives: a separate orange; yellow.
- Why: orange sits too close to coral, which already means "you owe", and yellow fails contrast on the paper. Because the brown is near gold, it never relies on colour alone.

**D11. One type scale for the whole site.**
- Choice: eight steps (12, 14, 16, 18, 20–24, 24–32, 32–44 and 42–67 px), each with its own line height, as tokens. Button text 16 px (14 px on small buttons). Text in fields 16 px.
- Alternatives: keep round 1's 45 different sizes.
- Why: so headings, labels and money look related on every screen. 16 px in fields also stops iPhones from zooming in when a field is tapped.

**D12. The share image is Arabic only, and everything sits in the middle.**
- Choice: 1200 × 630: the lockup, «نجمع، نحسب، ونسوّي.», one line under it, and the box on the table with four seats, centred.
- Alternatives: separate Arabic and English images; the words on the right and the drawing on the left.
- Why: the site opens in Arabic, and one image can't carry two languages without crowding. Some chat apps crop link images to a square in the middle, so everything that matters is in the middle.

**D13. The wheel's colours: three tones, no gold, no coral.**
- Choice: the slices take teal, sand and ink in turn (dark mode: bright teal, deep green, grey-green), each with the text colour that passes AA on it. When the count would put two equal tones side by side, the last slice takes the middle tone.
- Alternatives: a rainbow; the brand's teal, gold and coral.
- Why: gold means money and coral means "you owe", so a wheel stopping on coral would read as a debt. Three tones in turn always keep neighbours apart and look like the rest of the brand.

## Copy

**D14. The words, applied everywhere.**
- Choice: every place that meant a group now says «القروب» («قروباتي», «قروب جديد», «صاحب القروب», «رجوع لقروباتي»); «القطّة» stays where it means the money («القطّة لسه فاضية»، «أضفه للقطّة»، «حط ريال في القطّة») and for the brand («كيف تشتغل قطّة؟»). In English: sentence case everywhere ("New group", not "New Group"), and one pair of words for accounts: "Log in" and "Create account" (round 1 mixed in "Sign in", "Register" and "Create an account"). Arabic: «حساب جديد» and «دخول» on every button.
- Alternatives: keep round 1's mix; "Sign in" in English.
- Why: one thing, one word. "Log in" is what the buttons already said, so it changed the fewest places people see first.

**D15. The budget tool is «حصّتي هالشهر» / "My share this month".**
- Choice: the tool, its button under the calculator («أضفها لحصّتي» / "Add to my share") and its messages use "share". Inside it, one outing's bill is still «قطّة» in Arabic (the money pooled), and a "split" in English.
- Alternatives: «مصاريف قطّاتي هالشهر» / "My Qattat this month", as in round 1.
- Why: «قطّاتي» now reads as "my groups" to nobody, and "Qattat" means nothing to an English reader. The tool shows what your share of everything cost you this month, so it says that.

**D16. The note under the login form stays, reworded.**
- Choice: «مشروع للعرض، فلا تكتب فيه بيانات حقيقية.» / "A portfolio project, so please don't enter real data."
- Alternatives: delete it; keep «مشروع للعرض بس، وكل البيانات فيه وهمية» / "all data is mock".
- Why: it has been there since the first commit, so it is your message, not mine to remove. But "all the data is fake" isn't true once someone signs up, and it read as if the whole site were broken. **If the site goes live as a real product, delete this line** (the key `demoNote` in app.js and its copy in index.html).

**D17. Errors in plain words.**
- Choice: «ما زبطت هالمرة، جرّب مرة ثانية.» / "That didn't work. Try again." for the generic error; English errors lose their "Please" and say what to do ("Enter a group name").
- Alternatives: «صار خطأ» / "Something went wrong. Please try again."
- Why: the voice rules ban «حدث خطأ» and its cousins; a short, friendly sentence that says what to do next is the same voice in both languages.

## Screens

**D18. The account lives in a small menu.**
- Choice: the avatar (and the name, on wide screens) opens a menu with the name, the email and Log out; the theme and language buttons lose their boxes.
- Alternatives: the name and a Log out button in the header row, as in round 1; an icon-only Log out.
- Why: on a phone round 1's header wrapped into two rows, and Log out sat next to buttons used every day. A `<details>` menu needs no ARIA menu roles, works with the keyboard as it is, and closes on Escape, a tap outside, or when focus leaves.

**D19. One teal button a screen.**
- Choice: the screen's main action is the only filled teal button; everything else is a ghost button or a link. In lists the row buttons are ghost; on «مين يحوّل لمين» only the transfer you make is teal; signed in, the dashboard's calculator copy button is ghost (New group is the action); with no groups, New group appears once, in the empty state.
- Alternatives: teal for every "positive" action, as in round 1.
- Why: you asked for one clear primary action per screen, and eight teal buttons on a checklist said nothing about which one mattered.

**D20. The group's tab bar fades at the edge where more tabs wait.**
- Choice: a soft fade (mask) on the side that scrolls, on the start side too once scrolled.
- Alternatives: arrow buttons; two rows of tabs; a select on phones.
- Why: it says "more this way" without adding controls, and the open tab is already scrolled into view.

## Raffle wheel

**D21. The wheel is the first tab of «فكّنا من الحيرة», everywhere.**
- Choice: on the tools page and in every group's tab, two tabs: «العجلة» (open first) and «التصويت» (the polls, with the number open). The choice holds for the visit, so Vote → pick a group lands on that group's polls. «تصويت جديد» shows beside the title only on the Vote tab.
- Alternatives: a fifth tool; the wheel only on the tools page; remembering the tab across visits.
- Why: the brief makes the wheel the tool's default and keeps polls as the second way. One tool with two ways keeps the four-tile grid, and a fresh visit always opens on the wheel.

**D22. The winner is drawn before anything moves.**
- Choice: `crypto.getRandomValues` with rejection sampling (values that would favour the first slices are thrown away), then the rotation that stops inside that slice, at a random point within ±35% of its centre.
- Alternatives: `Math.random()`; letting an eased spin decide where it stops.
- Why: as the brief asks; and a winner decided by the animation would depend on frame timing. The landing is tested (4,000 random spins, 2 to 12 slices).

**D23. Four examples on a first visit.**
- Choice: «مندي، شاورما، برجر، بيتزا» / "Mandi, Shawarma, Burger, Pizza", with a note that they go when you add your own. They aren't saved: the first thing you type replaces them (removing one example keeps the other three).
- Alternatives: an empty wheel; examples that stay until deleted one by one.
- Why: an empty wheel can't spin and teaches nothing; deleting four chips before typing your own would be a chore.

**D24. 2 to 12 suggestions, 60 characters, no duplicates.**
- Choice: Enter adds and keeps the cursor in the box; a pasted list goes in line by line; duplicates are found ignoring case, spaces, harakat, tatweel and the forms of alef and yaa; the 13th is refused with «العجلة تشيل 12 اقتراح بس.». Long text ends in … on the wheel and shows whole in the result.
- Alternatives: up to 20, like polls; one big text box.
- Why: past 12 the labels can't be read on a 280-px wheel. «أكلة» and «اكلة» are the same word typed two ways. Chips with a remove button are easier on a phone than editing lines in a text box.

**D25. How it spins.**
- Choice: 3.8 s, one curve (`cubic-bezier(0.16, 0.84, 0.3, 1)`: a strong push, a long even slow-down), 4 to 6 turns, transform only. The labels turn to read upright where it will stop 160 ms in, at full speed, where nobody can see it. A tap on the wheel spins it too.
- Alternatives: a bounce at the end.
- Why: the brief asks for 3–4 s and natural easing. A bounce reads as a toy.

**D26. The result.**
- Choice: a card in place of the spin button (where you were already looking): «العجلة اختارت», the full text, «لفّها مرة ثانية» (teal) and «استبعد هذا ولفّ» (only from three suggestions up: with two, one would be left). The other slices dim to half. A live region reads the winner; focus moves to «لفّها مرة ثانية». Reduced motion: no spin, and the card fades in over 0.2 s.
- Alternatives: a dialog; a toast; confetti.
- Why: a dialog interrupts friends deciding around one phone, a toast vanishes, and confetti is motion for its own sake.

**D27. Each place keeps its own list, on the device.**
- Choice: localStorage `gatta_wheel_v1`: one list for the tools page and one per group (the latest 20 groups). In a group «أضف أسماء القروب» puts the members on the wheel. Logging out deletes the groups' lists (they hold members' names); the tools page's list stays.
- Alternatives: one shared list; saving lists to the account.
- Why: a group's names don't belong on the tools page, and saving to the account would need the API, which this round doesn't change.

**D28. The wheel's labels use physical right and left.**
- Choice: inside a turned slice, "right" is the rim, not a reading direction, so the labels align right (left when turned round). The RTL check in tests/design-system.test.js makes an exception for `.wheel-label` only, with that reason.
- Alternatives: logical `end`, which flips with the text's direction and would push Arabic labels to the hub.
- Why: the labels must hug the rim in both languages.

## Publish-ready

**D29. Back to your groups reuses the drawn dashboard.**
- Choice: the dashboard stays drawn while a group or tool is open, and is drawn again only when its groups or the language changed (a change inside a group already empties the cached list). Its entrance doesn't replay, and its tool cards skip identical redraws.
- Alternatives: keep redrawing from the cache (round 1); cache the HTML string.
- Why: round 1 measured 0.10 to 0.28 s for this tap on slowed phones, and I took all of it for the redraw. Keeping the DOM is the cheapest possible answer, and the data checks keep it from going stale. (Measured afterwards, in turns with round 1, the gain is smaller than that suggested: see the self-review.)

**D30. The share image is a JPEG, and one setting makes its address whole.**
- Choice: `og-image.jpg` (83 KB) replaces `og-image.png` (287 KB). `<meta name="gatta-site">` in index.html holds the site's address; `tools/stamp.php` writes it in front of the image in `og:image` (and says so when it's empty). Open Graph and `twitter:card` tags, `og:locale` ar_SA with en_US as the alternate. No `og:url` or canonical link.
- Alternatives: keep the PNG; a placeholder domain in the tags; write the absolute address by hand.
- Why: WhatsApp, the app most Saudi friends would share it in, skips images over about 300 KB, and most apps need a whole address. The site's address isn't known yet (it's yours to choose), and a placeholder would be a "silly mistake" on launch day. A canonical or `og:url` pointing at a wrong address does more harm than none.

**D31. The tab's title names the screen.**
- Choice: «قروباتي | قطّة», «<the group's name> | قطّة», «فكّنا من الحيرة | قطّة», «القطّة فاضية… | قطّة»; the home page keeps the full title. In English: "My groups | Gatta" and so on. It follows a language switch.
- Alternatives: one title for everything (round 1, Arabic even in English); also changing the meta description per screen.
- Why: tabs, history and screen readers name the page by its title. Search engines only see the page as served, so per-screen descriptions would change nothing.

**D32. A web manifest, standalone, in the paper colour.**
- Choice: `manifest.webmanifest` with the app icons (including the maskable one), `display: standalone`, `theme_color` and `background_color` #fff7ec (the light theme's background, as in the theme-color meta), `start_url` and `scope` "./" so it also works in a folder. `apple-mobile-web-app-title` «قطّة» for iPhone home screens.
- Alternatives: teal as the theme colour; `display: browser`.
- Why: the page's bar is already the paper colour; teal there would clash with the light page. Standalone suits an app people open at the table, and every screen has its own back button.

**D33. Security headers, and no HTTPS redirect in .htaccess.**
- Choice: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` with `Content-Security-Policy: frame-ancestors 'none'`, and `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, all with `always` so 404s get them too. Copying and sharing aren't restricted. No HSTS and no HTTP→HTTPS redirect in the file: LAUNCH_CHECKLIST.md turns HTTPS on in the host's panel.
- Alternatives: a full Content-Security-Policy; `browsing-topics=()`; a rewrite to HTTPS.
- Why: a full CSP would need hashes for the inline scripts and the stylesheets' `onload`, a bigger change than this round should make. This Chrome logs a warning for `browsing-topics` (the feature is gone), and the brief asks for a clean console. Behind a proxy that ends HTTPS itself (the API's host has one), a redirect in .htaccess can loop forever.

**D34. Files for the repository answer 404 if uploaded by mistake.**
- Choice: `concept/`, `tests/`, `tools/`, dotfiles (except `/.well-known/`) and `.md`, `.php`, `.sh`, `.ps1`, `.mjs`, `.log` files get the 404 page, with `RedirectMatch` (mod_alias).
- Alternatives: `Require all denied`.
- Why: `Require` needs `AllowOverride AuthConfig`, and a host that only allows FileInfo would answer every page with error 500. `/.well-known/` must stay open for the certificate check when HTTPS is switched on.

**D35. The server's mail settings: Gmail's SMTP, with the account left for you.**
- Choice: in the API's git-ignored `.env.production`, only the mail lines changed: `MAIL_MAILER=smtp`, `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587` (STARTTLS, `MAIL_SCHEME` stays null), `MAIL_USERNAME=` and `MAIL_PASSWORD=` empty, `MAIL_FROM_ADDRESS="${MAIL_USERNAME}"` and `MAIL_FROM_NAME="قطّة"`, with a one-line comment above them. Checked by parsing a scratch copy with Laravel's own env parser and a test username: the sender address followed it. No value was printed, and nothing in the API repository changed.
- Alternatives: keep the old local placeholders (127.0.0.1:2525, which can't send from a server); leave the host and port empty for you too; keep `${APP_NAME}` («Expense Splitter») as the sender's name.
- Why: Gmail is what already works on your laptop, so filling two lines is enough on launch day (LAUNCH_CHECKLIST.md says how to switch to another provider). Gmail rewrites any sender that isn't the signed-in account, so the sender follows the username instead of a second address to keep in step. The emails themselves say «قطّة», as your local sender name already does.

**D36. Phones: 16 px fields, the notch's safe area, and the browser's own tap colour on text links.**
- Choice: the one field under 16 px (`.gt-input`, the vote's "add an option") is now 16 px. With `viewport-fit=cover` already set, `body` gets the left and right safe-area insets (0 everywhere but a notched phone held sideways), in a rule of its own that the RTL test lets through by name. Buttons, cards and the group card's link show their own pressed state, so they drop the tap highlight; plain text links keep iOS's. The log-in email has `autocomplete="username"`, as Apple and Chrome ask for on sign-in forms; sign-up keeps `email`.
- Alternatives: remove `viewport-fit=cover` and let Safari letterbox; pad every section instead of the body; `font-size: 16px` only on iOS; no tap highlight anywhere.
- Why: iOS zooms in on any field under 16 px and doesn't zoom back. Padding the body is one rule, and in Chrome's notch emulation (47 px each side, landscape) the header, hero and dashboard all start at 47 px; the page's background colour fills the strip, as Safari's own letterbox would. The bottom needed nothing: every page already ends with 48 px or more, above the home bar's 34. A text link with no feedback at all would feel broken.

**D37. Addresses and the back button.**
- Choice: a signed-out visitor who opens a group's address gets the log-in dialog once the page has settled (after the intro, if it plays), with the lead «ادخل، ونفتح لك القروب على طول.»; logging in already lands in that group. When a session ends, the toast now comes with the log-in dialog open, and the address waits behind it. A guest's dialog closes when the screen changes (back, forward, a typed address), as a member's already did. A group that isn't there, or isn't yours, names that in the tab's title; while a group's name is on its way the tab says «القروب | قطّة», not «قروباتي».
- Alternatives: leave group links on the home page with no word about them; a history entry for every dialog, so that back only closes it.
- Why: a link that silently shows the home page reads as broken. A history entry per dialog is what some apps do, but it touches every dialog's open and close and is easy to get wrong (double backs, stale entries); closing the dialog while going back is what the brief's "sensible" needs. Checked in a browser: 32 checks (both kinds of visitor, back and forward, unknown addresses, the intro, a 401), all pass.

**D38. A sentence ends with a full stop, in both languages.**
- Choice: every error, hint, description and page subtitle that is a sentence ends with «.» / "."; buttons, labels, titles, placeholders, ranges and one-line confirmations («سجّلنا المصروف») don't. 35 Arabic and 32 English messages changed (30 log-in, group and calculator errors, two page subtitles, three notes). «أكثر شي 1,000,000 ر.س» became «المبلغ لازم يكون 1,000,000 ر.س أو أقل.», so no sentence ends on the abbreviation's letters. The rule is in BRAND_GUIDELINES.md, and a test checks every error and subtitle.
- Alternatives: no full stop on any one-sentence message; leave them mixed.
- Why: they were split almost in half (33 with, 30 without), the English sometimes disagreed with the Arabic, and two tool pages side by side ended their subtitles differently. The newer half (reset password, tools, wheel) already used full stops, so this was the smaller change.

**D39. One name per action, imperatives on buttons, and no gendered verb next to a name.**
- Choice: action buttons are imperatives in both places they were nouns: «أضف» (four dialogs), «أضف عضو», «أضف مصروف», «أضف شخص», «سوّ القروب», «احذف», «أكّد الرمز», «احفظ كلمة المرور», and the guide's «أضف شلّتك». Cancel and Close keep «إلغاء» and «إغلاق». A vote's «حوّلها لمصروف» / "Log as expense" opened the dialog called «أضفه للقطّة» / "Add to expenses", which the checklist's button already says: it now says that too, and its badge agrees with «الفايز» («انضاف للقطّة»). Five templates put a masculine verb before any name («دفعها ريم», «جابه ريم», «فتحه ريم»): they became «من جيب {name}», «من عند {name}», «من عند {name} بـ {amount}», «سؤال {name}» and, for screen readers, «المبلغ من جيب {name}». The rules are in BRAND_GUIDELINES.md, section 9.
- Alternatives: leave the labels as they were; ask for each member's gender; also replace «له» and «عليه» in the balance rows.
- Why: the older screens (sign-in, groups, calculator) used nouns and the newer ones imperatives, so two dialogs side by side read differently, and the voice rules already ask for the imperative. Half the demo's names are women's, so «دفعها ريم الحربي» showed on the first group anyone opens. «له» and «عليه» stayed: they follow «العضو», the way Arabic speaks of a member, and the replacements («مستحق»، «مطلوب») would turn the friendliest screen into a bank statement.

**D40. The wheel's result card comes with the tap.**
- Choice: when a spin starts, the result's card appears at once, in a waiting state the same size as the result: «وين بتوقف؟» / "Where will it stop?", a soft bar where the winner will go, the spin button busy and «استبعد هذا ولفّ» disabled. When the wheel stops only the words change, and the winner fades in. The card's two buttons are always one under the other, so their widths can't change its height.
- Alternatives: keep the card's space empty under the spin button from the start (a gap before anyone has spun); show the winner in a dialog (an extra tap to close it, and it covers the wheel); lay the card over the wheel's lower half.
- Why: on a phone the list sits under the wheel. A card that appeared 4.6 s after the tap pushed it down 156 px, which counts as an unexpected layout shift (0.076 on that screen; Google's limit is 0.1 for a whole visit, and round 1 kept the site near 0). A move that answers a tap within half a second is expected, by people and by the metric. Measured after the change: no unexpected shift at 360, 390, 768 or 1280 px, in either language, and the wheel's 38 checks pass.

**D41. group-tools.css holds the first paint on pages other than home.**
- Choice: on a page opened by its address with the intro already seen (a tool, a group, the dashboard), group-tools.css (6.9 KB) now waits with the other stylesheets before the first paint, as styles.css and hub.css already did. The home page is unchanged: nothing holds its first paint.
- Alternatives: move the wheel's few rules from group-tools.css into hub.css; hide the tool until the sheet arrives.
- Why: round 1 loaded group-tools.css late because no first view needed it. Round 2 made «فكّنا من الحيرة» a page people open from a link, and its panel and field use that sheet. With the sheet 1.5 s late (a slow connection), the wheel jumped across the page when it arrived: a layout shift of 0.16 to 0.18 on a desktop, 0.02 to 0.06 on a phone. Found by the QA matrix, where three pages loading at once delayed the sheet. Blocking a 6.9 KB file that loads in parallel costs nothing measurable; moving rules between files would split the tools' styles in two places. Measured after: no shift with the sheet 1.5 s late.

**D42. The account button says the name it shows.**
- Choice: the account button in the header is now named by the name shown on it, then «حسابك» ("Your account"), through `aria-labelledby`. Its avatar's letter is drawn by CSS from a `data-initial` attribute, so it stays out of the name. It looks exactly as before.
- Alternatives: keep the fixed label «حسابك»; set the label from the script; name it from its content with a hidden word.
- Why: on wide screens the button shows the person's name, but its spoken name was only «حسابك». Someone using voice control says what they see ("click Sara") and nothing happened (WCAG 2.5.3, label in name). axe found it on every signed-in page at 1280 px. A label set by the script would be overwritten by the language switch, which re-applies `data-i18n-aria-label`; a name from the content would put the letter badge between the words. `aria-labelledby` follows the language switch by itself. Checked with a test account: its name then «حسابك», or then "Your account" after switching to English, at 390 and 1280 px; axe is clean on it.

**D43. The hero's box is drawn with the first paint.**
- Choice: on a first visit, the table under the intro still waits until the intro stands still (2.75 s), as in round 1, but its box no longer waits: it's drawn with the first paint, hidden under the intro like the heading. The table top, runner, people and coins still wait. Their names wait too, so their fonts aren't downloaded early.
- Alternatives: keep the whole table waiting (round 1); make the box smaller on phones so the heading stays the largest element; draw the money in the box as shapes again (Chrome doesn't count shapes as a picture).
- Why: on a phone the box is the page's largest element (23,098 px² against the heading's 19,320 at 412 px wide). Drawn at 2.75 s, Chrome reported it as appearing then, and whenever Lighthouse was still recording at that moment the LCP jumped to about 4.1 s. 3 of 5 first visits scored 85–86, median 86 (round 1's build lost the same race 1 time in 5 the same night). Now it's counted at the first paint at 360, 390 and 412 px, and never again. Measured cost: the intro starts and shows its first frame at the same time (314/400 ms against 320/403 at 4× CPU, 1536/1601 against 1539/1598 on slow 4G), and its frame rate is the same (57–58 fps at 4×, 8 interleaved visits each). Two early tasks grow by about 8 ms, and the moment the rest of the table is drawn grows by 15 ms, while the intro stands still. A smaller box changes the design for a number; shapes are what made the box heavy, and round 1 removed them for smoothness.

**D44. If the lighter version switches on during the story, its acts are redrawn one at a time, in pauses.**
- Choice: when a phone turns out too slow for the full story (under 45 fps for a second, round 1's rule), the acts it has already drawn are drawn again, lighter, one at a time: each after a pause of a second in the scrolling, while the page is idle, and the act on screen only once it's out of sight. Acts not drawn yet are drawn lighter in their turn, as before.
- Alternatives: draw all the acts off screen again at once (round 1); redraw them 0.4 s after the scrolling stops (my first version); leave them as they are until the next visit.
- Why: in round 2's frame report at 6× CPU, the switch sometimes came in the middle of the story rather than during the hand-off (probably because round 2's hand-off is smoother, so the slow second comes later), and round 1's handler then redrew every act off screen in that same moment: tasks of up to 200 ms in the middle of a scroll, the very stutter the lighter version is there to prevent. Redrawing one act takes a slow phone 60 to 200 ms, so it has to fall in a pause, and a real one: 0.4 s is the gap between two flicks, and the redraw then landed just as the next one began. With the switch forced during act 1 at 6× CPU, 6 visits each, in turns: with 0.4 s, the redraw held up the start of the next stretch of scrolling in every visit (54 to 67 ms; the trace names story.js's redraw); with a second, no task of the site's own held up a scroll. A reader who stops for a second or more is usually reading, and the acts are lighter within a few seconds (act 1 drops from 20 coins to 13, the same as a visit that starts lighter); the three acts look the same afterwards (screenshots), the console stays clean, and WebKit's 30 checks pass on a phone and a desktop. Leaving them heavy would keep the motion the phone has just shown it can't hold.

## Self-review critiques

The brief asked me to review my own work strictly, as an award jury would, instead of waiting for you. Each round below is what I saw in the screenshots and what I changed.

### App mark, round 1: six versions on light and dark home screens
- Only the teal tile works on every wallpaper. Ink disappears on dark, cream washes out on light.
- The Sadu band across the tile is noise below 64 px.
- Coins with a silver middle read as two eyes, and the «ق» becomes a face. For this brand that rules them out.
- The box-and-coin mark is lovely at 512 px and a smudge at 32.
- Changed: kept the teal tile and the letter; dropped the band, the box version and the coin middles.

### App mark, round 2
- With flat gold dots, the «ق» reads as a letter at 16, 32, 48 and 64 px and inside all four Android shapes.
- Among bright, glossy neighbours, the flat tile looked quiet and the letter small.
- Changed: a soft shade and a 68% letter on the home-screen icons; the favicons stay flat (D7).

### Brand board, round 1
- The wordmarks didn't show at all (an SVG mistake). A jury would stop reading there.
- The app icon looked dull next to its neighbours.
- The wheel had no words on its slices, and one gold slice (gold means money).
- The table drawings were too small to judge.
- The receipt's English caption came out scrambled inside the Arabic page.
- Buttons, fields and messages weren't defined anywhere, so the screens would have had nothing to follow.
- On a phone the page was wider than the screen.
- Changed: all seven, plus a components section.

### Brand board, round 2
- The four messages (done, note, warning, error) didn't share one shape: the warning was a tinted box, the others white cards.
- Arabic amounts put «ر.س» on the wrong side, because the whole amount was set left to right.
- Browser tabs and the file list still overflowed on a phone.
- Changed: one shape for all four messages; only the number is isolated now, so «ر.س» follows it as Arabic reads; wrapping on small screens.

### Brand board, round 3
- The file list sat alone in half a row. Changed: tabs and files side by side, the share image full width under them.
- On a phone the top links ran into the wordmark. Changed: the links scroll sideways on their own line.
- Originality and distinctiveness: teal and gold aren't rare in Saudi finance, so the brand can't rely on colour. What sets it apart is the drawn wordmark, the «ق» with coin dots, the warm paper and the Sadu band; next to the purple, mint and blue wallet apps on most phones the icon is still easy to find.
- Hierarchy and consistency: one teal button per screen, colours with one job each, one icon style, one type scale. Every colour pair passes AA in both themes (the lowest is 4.8:1 for text).
- Arabic type: no letter-spacing on Arabic, Arabic commas and question marks, numbers isolated so they never flip, line heights loose enough for the dots and marks.
- Left as is: the browser-tab card is shorter than the file card beside it, so it has some white space at the bottom. Not worth another round.

### The whole site, as a picky first-time visitor
I went through every screen on a 390 px phone (Arabic, light), then on a desktop (English, dark), then at 360, 768 and 1920 px, as someone opening it for the first time would. What I found:
- After a spin inside a group, the page could slide up to 23 px sideways on a phone: the turned disc's square box reached past the screen's edge. Changed: the disc turns inside a round frame that clips it (`.wheel-face`). Checked at 360 and 390 px, in both languages, before, during and after a spin.
- The same action had two names: the vote's «حوّلها لمصروف» opened a dialog called «أضفه للقطّة». Changed: one name (D39).
- The older screens' buttons were nouns («إضافة», «إنشاء»), the newer ones imperatives. Changed: imperatives everywhere but Cancel and Close (D39).
- «دفعها ريم الحربي» on the first group anyone opens. Changed: no gendered verb next to a name (D39).
- On a group that's gone, a member's button said «رجوع للرئيسية» and went to their groups. Changed: it says «رجوع لقروباتي», where it goes; a guest's still says «رجوع للرئيسية».
- A signed-out visitor's group link silently showed the home page, and back left a guest's dialog open. Changed: D37.
- The tab said «قروباتي» on a group that isn't there. Changed: it names the problem (D37).
- At 360 px the calculator's rounding options broke as «لأقرب 1 / ر.س». Changed: a no-break space keeps the number with its currency («لأقرب» / «1 ر.س»), as every other amount on the site already did.
- The vote's "add an option" field was 14 px, so an iPhone zoomed in on it. Changed: 16 px (D36).
- At 320 px (what a page zoomed to 400% gets) the wheel's list of suggestions was 16 px wider than the screen, and «أضف» and «امسح الكل» were cut off at its edge: a form field doesn't shrink below its own width inside an `auto` grid column. Changed: the column is `minmax(0, 1fr)` and the field gives way, so the button keeps its word. Checked at 320 and 360 px, both languages, with the longest texts.
- About half the messages ended with a full stop. Changed: D38.
- Left as is: at 320 px the reset code's six boxes are 39 × 56 px, under the site's 44 px aim for touch. They have more area than 44 × 44, far more than WCAG 2.2's 24 px, the focus moves on by itself as you type, and a pasted code fills all six; from 360 px up they are 44 px or wider. Making them 44 px at 320 would mean squeezing the dialog's margins for this one step or splitting the code in two rows, both worse than 5 px.
- On a wide screen the account button showed the person's name, but voice control couldn't press it by that name. Changed: D42.
- Left as is: on the wheel's page at 1280 px, Tab goes from «لفّ العجلة» up to the suggestions field. The wheel and its button are the first column (the right one in Arabic) and the suggestions card the second, and the focus finishes one column before the next, the way the page reads and the order it has on a phone. The dashboard does the same between the groups and the calculator (round 1).
- Left as is: with reduced motion on, the header's paper still fades in over the first 96 px of scrolling. Round 1 kept it on purpose: it changes opacity only and follows the reader's own scrolling, never a clock (concept/qa/checks.md).
- Left as is: digits come from Plex in both languages, so amounts line up in columns; next to Tajawal's Latin letters a digit looks a little larger ("5 SAR"). It's the same in every amount, so it reads as a style, not a slip.
- Lighthouse on a phone scored first visits 85–86 in 3 runs of 5: the hero's box counted as the page's largest element at the hand-off, 4.1 s in. Changed: D43.
- At 6× CPU on a phone, round 2's story scroll had two long tasks (139 and 52 ms) in three visits where round 1's build had none: the lighter version sometimes switched on during the scroll, and its redraw ran there and then. Changed: D44. My first fix waited 0.4 s after the scroll, which is only the gap between two flicks, so the redraw still landed as the next one began; it now waits for a pause of a second.
- Going back to your groups: measured in turns with round 1, D29's gain is modest. With nothing changed in the group, the first frame after the tap is ready in 51 ms instead of 67 at 4× CPU, and 86 instead of 98 at 6×. After a transfer the list has changed and is drawn again in both rounds, which take the same time (89 and 84 ms to the first change on screen at 4×). Most of what's left isn't the drawing D29 removed: it's the browser laying the list out again as it's shown, since a hidden view (`display: none`) keeps no layout. My note in D29 that the redraw was all of it was wrong. Left as is: keeping the layout as well (`content-visibility`) would change how every view is hidden, too big a change for the end of this round, and 51 ms on a mid-range phone is already well under the 100 ms that reads as instant.
- Left as is: on a first visit with an empty cache, Chrome counts one layout shift of 0.063 inside the intro, about a second in, when the intro's own font (Baloo Bhaijaan 2, from Google Fonts) arrives during its camera move. Nothing on screen jumps: the overlay was measured every 100 ms and fills the screen throughout. Round 1's build does exactly the same (every visit with an empty cache, 0.063; with the font cached, 0), and Lighthouse catches it in some runs only. It's under Google's 0.1 limit either way. Only the intro can remove it, by serving its font itself or waiting for it before the camera moves, and gatta-intro.js stays untouched.

## Blocked

- **Two console lines the browser writes itself.** When the API answers 404 (a group that isn't there) or 401 (a session that ended), Chrome logs "Failed to load resource: the server responded with a status of 404/401". The site's own code logs nothing on those screens: it shows the right page or dialog. A page can't silence the browser's network log, and avoiding it would mean the API answering those cases with 200, which this round must not change. Every other screen has a clean console.
- **Safari on a real iPhone or Mac.** None is available here. The best alternative, as the brief suggested: WebKit 27.2 (Safari's engine) through Playwright, on an emulated iPhone 13 and as desktop Safari, 30 checks, all passing (concept/qa/checks.md). What WebKit on Windows can't show: the real notch and home bar (the safe-area insets were checked by forcing them in Chrome), the toolbar that changes `100vh`, and the tap highlight, which Windows' WebKit doesn't support. Those four are on the phone test list in [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md).
