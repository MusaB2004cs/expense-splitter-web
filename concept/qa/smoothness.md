# Smoothness: before and after

**Round 2 (23 December) keeps round 1's standards.** Scrolling runs at 59 to 60 frames a second at every speed, on a phone and a laptop, with one task of 54 ms in 36 stretches at 6× (round 1: none). Using the site shows the same frame rates as round 1, and a tap or key changes the screen within 0.11 s on a mid-range phone (4×). Going back to your groups is a little quicker when nothing changed (D29). Round 2's section comes first; round 1's record follows, unchanged.

## Round 2, measured on 23 December

Round 2 was measured with the same scripts and the same visits as round 1's final build on 22 December (the next section), so the two compare line by line: the scrolling on the final build, `bdb310a`; using the site on the build before it, `7c3788d`, which differs only in when the story's acts are drawn again after a switch to the lighter version (D44).
- **Plugged in for every visit,** checked before each one; a visit during which the charger went in or out would have been done again.
- **The processor's speed was checked before every visit** (the same fixed piece of work, about 150 ms at normal speed; visits wait while it takes over 200 ms): it took 137 to 173 ms. On 22 December it took 136 to 199 ms. Windows' power mode was "Best performance".
- **Back to the groups** was measured for both builds on the same night, since that's the one moment round 2 set out to change (D29).

**Scrolling and the landing** (Chrome's frame report, middle of 3 visits; first visit / later visit)

| Frames per second | Phone, full speed | 4× | 6× | Laptop, full speed | 4× | 6× |
|---|---|---|---|---|---|---|
| The landing (hand-off) | 60 / 60 | 60 / 60 | 59 / 58 | 60 / 60 | 60 / 60 | 59 / 59 |
| A tap on the box | 49 / 60 | 50 / 60 | 50 / 60 | 50 / 60 | 49 / 60 | 48 / 60 |
| Scrolling to the first act | 60 / 60 | 60 / 60 | 59 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| The three acts | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 59 / 60 |
| The rest of the page | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Top to bottom, fast | 60 / 60 | 60 / 60 | 59 / 58 | 60 / 60 | 60 / 60 | 60 / 60 |
| Long tasks while scrolling | none | none | one, 54 ms | none | none | none |

- **Against round 1** (the next section, 22 December): the same within a frame or two, at every speed and on both sizes, and a little better at 6× on a phone: the landing 57 / 54 → 59 / 58, the three acts 59 / 58 → 60 / 60.
- **Long tasks while scrolling:** one, of 54 ms, in 36 stretches of scrolling at 6× on a phone (a first visit, scrolling to the first act). None at full speed or 4×, none on the laptop. Round 1 had none in its run.
- **A tap on the box,** 48 to 50 on a first visit at every speed: it plays for the first time, as in round 1 (46 to 49, and one 60 at 6×).
- **The build before the last fix** (`7c3788d`) had eight tasks of 52 to 84 ms at 6× on a phone: see D44 below.

**Using the site, as seen on screen** (frames per second · first change on screen after a tap or key, typical / slowest, in ms; 3 visits)

| | Phone, full speed | 4× | 6× | Laptop, full speed | 4× |
|---|---|---|---|---|---|
| Calculator: typing the bill | 60 · 17 / 88 | 60 · 19 / 92 | 59 · 24 / 104 | 59 · 17 / 71 | 59 · 16 / 81 |
| Calculator: three more people | 60 · 14 / 17 | 59 · 13 / 48 | 60 · 9 / 82 | 60 · 17 / 26 | 59 · 8 / 51 |
| Calculator: who paid what | 59 · 14 / 17 | 58 · 11 / 55 | 59 · 15 / 96 | 59 · 16 / 27 | 57 · 11 / 50 |
| The sign-in dialog opens and closes | 60 · 17 / 36 | 58 · 19 / 86 | 59 · 18 / 133 | 58 · 17 / 35 | 57 · 18 / 73 |
| The reset code is woven | 55 · 19 / 36 | 55 · 18 / 37 | 54 · 18 / 49 | 55 · 22 / 35 | 55 · 17 / 39 |
| A group opens | 54 · 50 / 51 | 55 · 64 / 83 | 53 · 83 / 85 | 60 · 20 / 25 | 60 · 60 / 61 |
| Its balances | 45 · 47 / 50 | 60 · 43 / 55 | 60 · 59 / 66 | 60 · 11 / 16 | 60 · 39 / 40 |
| Who pays whom | 57 · 47 / 52 | 57 · 47 / 53 | 58 · 49 / 62 | 60 · 18 / 21 | 60 · 27 / 40 |
| Recording a transfer | 60 · 46 / 51 | 60 · 37 / 57 | 59 · 36 / 52 | 60 · 21 / 40 | 59 · 37 / 60 |
| The last transfer, and «خالصين» | 60 · 47 / 52 | 60 · 38 / 63 | 59 · 50 / 112 | 60 · 25 / 37 | 60 · 47 / 62 |
| Back to the groups | 60 · 51 / 52 | 60 · 89 / 102 | 60 · 127 / 129 | 60 · 27 / 28 | 58 · 70 / 72 |
| The intro, first visit | 58 | 57 | 56 | 59 | 58 |
| The landing | 60 | 59 | 57 | 60 | 58 |

- **Against round 1 (the table in the next section, 22 December):** the same within a few frames. The slowest answers move by a few tens of milliseconds either way: recording a transfer at 6×, 131 → 52 ms; the sign-in dialog at 6×, 121 → 133 ms.
- **Its balances, 45 at full speed:** the tab's entrance lasts a handful of pictures, and two late ones read as 45, as in round 1 (42). At 4× the same moment reads 60.
- **The intro and the landing at 6×:** 56 and 57, against 58 and 59 in round 1: within what the same build varies by from one run to the next (round 1's intro read 56 and 58 at full speed in two runs on 22 December). The intro itself is untouched; at 4×, where the two builds were also compared in turns (D43), they are the same.
- **These visits don't scroll through the story** (the calculator is reached with a jump), so the last fix (D44) doesn't touch them.

**Back from a group to your groups** (first change on screen after the tap, typical / slowest, in ms; 3 visits each, the same night)

| | Phone, full speed | 4× | 6× | Laptop, full speed | 4× |
|---|---|---|---|---|---|
| After settling up: round 1 | 46 / 51 | 84 / 84 | 136 / 148 | 38 / 48 | 65 / 76 |
| After settling up: round 2 | 51 / 52 | 89 / 102 | 127 / 129 | 27 / 28 | 70 / 72 |

- **After settling up,** the group's card on the list has changed, so both rounds draw the list again: the same, within the noise.
- **Without a change** (open a group, then go back), round 2 shows the list it kept instead of drawing it again (D29). The first frame after the tap is ready in, middle of 3 runs each, in turns: at 4×, 67 → **51 ms**; at 6×, 98 → **86 ms**. Most of the rest is the browser laying the list out again as it reappears, since a hidden view keeps no layout (DECISIONS.md, self-review).

**On the way: the story's lighter version (D44).** The first frame report of round 2 found a few tasks of 52 to 108 ms while scrolling at 6× on a phone, where round 1 had none. When frames drop for a second, the story switches to its lighter version (round 1's rule), and the acts already drawn are drawn again, lighter; each one takes a slowed phone 60 to 200 ms. Round 1 redrew them all at once, which was harmless while the switch came during the hand-off; in round 2 it sometimes came in the middle of the story, and the redraw then held up the scroll. A first fix redrew them one at a time, 0.4 s after the scrolling stopped. With the switch forced during act 1 at 6×, 6 visits, the redraw still landed as the next stretch of scrolling began, in every visit (54 to 67 ms; the trace names `story.js`'s redraw). The final build waits for a pause of a second, one act per pause: in the same 6 visits no task of the site's own held up a scroll, and the acts are lighter within a few seconds and look the same.

## Round 1

The stutter was real, not the laptop. On the first visit the scroll story froze for about 0.15 s as its first act came in, even on mains power and at full speed. With the processor slowed down, scrolling to it dropped frames on every visit.

**Now scrolling runs at 57 to 60 frames a second, even with the processor slowed 6 times, and no task holds it up. Using the site (the calculator, signing in, a group, settling up) shows 54 to 60 frames a second on screen, and a tap or key changes the screen within 0.11 s on a mid-range phone.** One thing is left that I can't fix: the intro itself (see below).

| Your target | Result on the final build |
|---|---|
| 60 fps at full speed | Met, except during the intro and one pause on the first visit ever (see "What is left") |
| About 50 fps at 4× | Met: 58 to 60 while scrolling, 54 to 60 while using the site, and 47 to 48 in that one moment of the first visit ever |
| No long tasks while scrolling | Met at 1×, 4× and 6×, at both sizes |

Everything was measured with the laptop plugged in: before and after the smoothness pass on 19 December (the tables further down), and again on the final build, `4e8b5b3`, on 22 December (the next section).

## Round 1's final build, measured again on 22 December

- **Plugged in for every visit.** Before each visit the script checked that the laptop was on mains power, and waited while it wasn't. Afterwards it read Windows' power log, and a visit during which the charger went in or out was thrown away and done again.
- **The processor's speed was checked too:** a fixed piece of work that takes about 150 ms at normal speed. Visits waited while it took over 200 ms, and it stayed between 136 and 199 ms. Windows' power mode was "Best performance".
- **A first try on battery is not used.** That night the charger was out from 00:16 to 00:56, and the same check took 460 to 700 ms. None of those numbers appear here.
- **Two ways of counting frames:**
  - Scrolling is counted with Chrome's own frame report, as on 19 December, so the two days compare.
  - Using the site is counted from the pictures: every frame the screen gets is copied, and the frame rate is read from the ones that changed. Chrome's frame report counts four of those moments as almost all dropped frames (from 0 to 17 fps), while the screen changes every 17 ms throughout. The pictures are what a person sees.

**Scrolling and the landing** (Chrome's frame report, middle of 3 visits; first visit / later visit)

| Frames per second | Phone, full speed | 4× | 6× | Laptop, full speed | 4× | 6× |
|---|---|---|---|---|---|---|
| The landing (hand-off) | 60 / 60 | 59 / 59 | 57 / 54 | 60 / 60 | 59 / 60 | 59 / 59 |
| A tap on the box | 49 / 60 | 47 / 60 | 60 / 59 | 46 / 60 | 48 / 60 | 48 / 60 |
| Scrolling to the first act | 60 / 60 | 60 / 59 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 59 |
| The three acts | 60 / 60 | 60 / 60 | 59 / 58 | 60 / 60 | 60 / 60 | 59 / 59 |
| The rest of the page | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 | 60 / 60 |
| Top to bottom, fast | 60 / 60 | 58 / 59 | 60 / 60 | 60 / 60 | 59 / 59 | 57 / 59 |
| Long tasks while scrolling | none | none | none | none | none | none |

"The three acts" gives the slowest of the three. It is the same as on 19 December, within two frames.

**Using the site, as seen on screen** (frames per second · how long the first change on screen took after a tap or key, typical / slowest, in ms; 3 visits)

| | Phone, full speed | 4× | 6× | Laptop, full speed | 4× |
|---|---|---|---|---|---|
| Calculator: typing the bill | 60 · 14 / 73 | 59 · 20 / 111 | 59 · 16 / 108 | 59 · 17 / 78 | 58 · 17 / 86 |
| Calculator: three more people | 60 · 13 / 32 | 60 · 8 / 44 | 59 · 13 / 82 | 60 · 9 / 22 | 59 · 4 / 27 |
| Calculator: who paid what | 59 · 16 / 33 | 58 · 14 / 88 | 58 · 14 / 105 | 59 · 7 / 36 | 59 · 11 / 83 |
| The sign-in dialog opens and closes | 59 · 18 / 40 | 58 · 28 / 84 | 58 · 17 / 121 | 57 · 22 / 44 | 57 · 24 / 85 |
| The reset code is woven | 56 · 7 / 27 | 54 · 14 / 33 | 55 · 21 / 50 | 54 · 9 / 26 | 54 · 20 / 38 |
| A group opens | 57 · 53 / 54 | 55 · 61 / 73 | 56 · 97 / 102 | 60 · 35 / 40 | 60 · 64 / 67 |
| Its balances | 42 · 50 / 55 | 60 · 62 / 70 | 60 · 65 / 125 | 53 · 18 / 19 | 58 · 47 / 98 |
| Who pays whom | 60 · 50 / 51 | 55 · 47 / 57 | 55 · 61 / 65 | 60 · 16 / 20 | 58 · 30 / 32 |
| Recording a transfer | 60 · 47 / 53 | 60 · 45 / 62 | 59 · 44 / 131 | 60 · 18 / 36 | 60 · 48 / 82 |
| The last transfer, and «خالصين» | 60 · 48 / 52 | 60 · 47 / 56 | 60 · 45 / 82 | 60 · 19 / 24 | 59 · 45 / 48 |
| Back to the groups | 60 · 48 / 55 | 60 · 97 / 105 | 60 · 146 / 281 | 60 · 33 / 37 | 59 · 153 / 213 |
| The intro, first visit | 58 | 58 | 58 | 59 | 58 |
| The landing | 60 | 59 | 59 | 60 | 59 |

- **Its balances, 42 at full speed:** the tab's entrance lasts 4 to 6 pictures, and 2 late ones read as 42. At 4× the same moment reads 60.
- **The code, 54 to 56:** each digit pressed costs one frame where its stitch starts.
- **Copying every picture costs the browser some frames,** so these rates are a floor.
- **The intro** is counted in its moving stretches. Its own pause of about half a second is not in the figure (see "What is left").

**Long tasks while using the site** (over 50 ms, from the browser's own record, in 3 visits without copying pictures)
- At full speed, phone and laptop: none.
- At 4×, phone: opening and closing the sign-in dialog 4 (longest 120 ms), a group opening 3 (60 ms), recording a transfer 3 (94 ms), back to the groups 3 (81 ms), who paid what 1 (51 ms).
- At 6×, phone: the same moments and a few more (longest 168 ms, in the sign-in dialog).

**Chrome's frame report for the same moments** (middle of 3 visits): calculator 50 to 58, sign-in dialog 53 to 56, transfers 52 to 58, back to the groups 52 to 60. It reads 0 to 17 fps for the code being woven, a group opening, its balances and who pays whom, at every speed and both sizes. Copied frame by frame, those four change on screen every 17 ms while they move.

**How fast a tap answers was read from the pictures.** The browser also reports a time for each tap or key ("Event Timing", what INP is made of). In headless Chrome that report waits for a later frame once the page has gone still: a letter typed into the sign-in dialog read 0.86 s although it was drawn 2 to 17 ms after the key and on screen 6 ms later. The first changed picture after each tap or key doesn't have that problem.

## 19 December, before and after: how it was measured

- Chrome 159 on this laptop, on mains power, with its own graphics chip. Two sizes: 390 × 844 at 3× sharpness (a phone) and 1440 × 900.
- 4× and 6× are Chrome's CPU throttling: roughly a mid-range and a low-end phone. It slows the processor only; the graphics chip stays a laptop's.
- The frames are counted in Chrome's own performance trace, so they are the ones that reached the screen. The page is scrolled with real mouse-wheel events, at reading speed and once fast from top to bottom.
- Every figure is the middle one of 3 visits. "First visit ever" means nothing is cached, not even Chrome's compiled drawing programs. "Later visit" is a new visit in the same browser.
- The laptop's speed drifts, so the old version was measured in two sessions. The tables use the one in which **the old version did better**. At 6× the other one was far worse (14 to 17 fps on the way to the first act).

## Frames per second, phone size

**First visit ever**

| | Full speed | 4× slower | 6× slower |
|---|---|---|---|
| The intro | 37 → 41 | 37 → 40 | 30 → 41 |
| The landing (hand-off) | 60 → 60 | 60 → 60 | 58 → 59 |
| A tap on the box | 60 → 50 | 60 → 49 | 60 → 49 |
| Scrolling to the first act | 59 → 60 | 54 → 59 | **44 → 60** |
| Act 1, نجمع | **52 → 60** | **50 → 60** | **46 → 60** |
| Act 2, نحسب | 60 → 60 | 60 → 60 | 56 → 60 |
| Act 3, نسوّي | 60 → 60 | 60 → 60 | 59 → 60 |
| The rest of the page | 60 → 60 | 60 → 60 | 60 → 60 |
| Top to bottom, fast | 58 → 60 | 58 → 60 | 51 → 58 |

**Later visit**

| | Full speed | 4× slower | 6× slower |
|---|---|---|---|
| The intro | 55 → 56 | 53 → 54 | 50 → 53 |
| The landing (hand-off) | 60 → 60 | 60 → 60 | 59 → 59 |
| A tap on the box | 60 → 60 | 59 → 60 | 59 → 60 |
| Scrolling to the first act | 60 → 60 | **53 → 60** | **46 → 60** |
| Act 1, نجمع | 60 → 60 | 59 → 60 | 56 → 60 |
| Act 2, نحسب | 60 → 60 | 60 → 60 | 57 → 60 |
| Act 3, نسوّي | 60 → 60 | 60 → 60 | 58 → 59 |
| The rest of the page | 60 → 60 | 60 → 60 | 60 → 60 |
| Top to bottom, fast | 58 → 60 | 56 → 60 | 51 → 58 |

## Long tasks and dropped frames, phone size

Long tasks: how many over 50 ms in one visit, and the longest of all visits. Dropped frames: the middle visit, and in brackets the longest row of them, which is what you see as a freeze.

| | Long tasks at 4× | Long tasks at 6× | Dropped at 4× | Dropped at 6× |
|---|---|---|---|---|
| The intro, first visit | 6.3, 261 ms → 5, 174 ms | 9, 759 ms → 7, 243 ms | 71 (34) → 64 (33) | 99 (44) → 61 (34) |
| The intro, later | 6, 180 ms → 2.3, 130 ms | 10.3, 750 ms → 8.3, 278 ms | 23 (6) → 19 (6) | 32 (12) → 24 (6) |
| The landing, first visit | none → none | 3.7, 243 ms → 3.3, 92 ms | 1 (1) → 0 (1) | 5 (6) → 3 (3) |
| The landing, later | none → 0.3, 60 ms | 4.7, 304 ms → 3, 96 ms | 1 (1) → 1 (1) | 3 (5) → 2 (2) |
| Scrolling to the first act, first visit | none → none | 4.3, 283 ms → **none** | 6 (2) → 1 (1) | 18 (20) → 0 (0) |
| Scrolling to the first act, later | 0.3, 53 ms → **none** | 4.7, 254 ms → **none** | 7 (2) → 0 (0) | 16 (21) → 0 (0) |
| The three acts, first visit | none → none | 3.7, 136 ms → **none** | 9 (8) → 0 (0) | 17 (10) → 0 (1) |
| The three acts, later | none → none | 4, 184 ms → **none** | 1 (1) → 0 (1) | 8 (9) → 1 (2) |
| Top to bottom, fast (both) | none → none | 1.7, 134 ms → **none** | 2 (2) → 0 (2) | 7 (8) → 2 (1) |

At full speed the only long task was in the first-ever intro (166 ms), and it's gone. The graphics chip works less too: 239 → 21 ms per second in act 1, and 160 → 21 in a fast scroll.

## Laptop size

| Frames per second | Full speed | 4× slower | 6× slower |
|---|---|---|---|
| Scrolling to the first act, first visit | 58 → 60 | **53 → 59** | **43 → 60** |
| Scrolling to the first act, later | 60 → 60 | **52 → 60** | **47 → 60** |
| The slowest act, first visit | 57 → 60 | **53 → 60** | **53 → 60** |
| The slowest act, later | 60 → 60 | 59 → 60 | 59 → 60 |
| Top to bottom, fast, first visit | 60 → 60 | 56 → 60 | **49 → 57** |
| Top to bottom, fast, later | 59 → 60 | 55 → 60 | **49 → 57** |
| The landing | 60 → 60 | 60 → 60 | 58 → 59 |
| A tap on the box, first visit | 60 → 50 | 60 → 51 | 59 → 50 |
| The intro, first visit ever | 33 → 38 | 30 → 38 | 27 → 38 |
| The intro, later | 54 → 53 | 51 → 52 | 50 → 52 |

Long tasks while scrolling: up to 3 a visit and 181 ms before, none now. A tap on a later visit is 60 at every speed.

## What caused it, and what changed

| Cause | Change |
|---|---|
| The money in the box was a heavy drawing: 54 notes and coins with dashed borders and tiny lettering. Drawing it at the start of act 1 made the graphics chip compile 12 programs at once. | A lighter drawing that looks the same |
| Each act was built while the visitor scrolled to it | The acts are built one at a time when the page is idle, from 1.3 s after the landing |
| A scroll handler measured the layout to know when to play a sound or press the stamp | No scroll handler. Invisible lines on the screen report those moments |
| The arcs animated their stroke, so every one was redrawn on every frame | A window slides over the finished arc. Two transforms, nothing redrawn |
| Each piece of an act had its own start and end, so animations kept starting and stopping during the scroll | All pieces of an act run together, and hold still before and after their part |
| The header blurred what scrolls beneath it, and dialogs blurred the page | Plain surfaces. A test now rejects any blur behind moving content |
| The page drew its own table in the intro's busiest moment | It's drawn when the intro stands still |

Also new:
- **A lighter version for phones that can't keep up** (your point 4): fewer coins, arcs that simply appear, no shadows on moving parts, a smaller coin rain. It's used from the start on phones with 2 GB of memory, 2 processor cores, or 4 GB with 4 cores, and with Save-Data on. Other devices switch to it as soon as a visit drops under 45 fps for a second. To see it: run `sessionStorage.gatta_pace = 'lite'` in the console and reload.
- **Everything pauses** in a background tab, and loops stop when they're off screen.

## What is left

- **The intro.** Played over an empty page, with nothing of ours loaded, it runs at 43 fps on the first visit ever and 53 later on this laptop, with one freeze of about half a second while Chrome prepares its drawings for the first time. Over our page, at the same phone size, it's now within 3 frames of that on a first visit, and the same later. Going further means changing `gatta-intro.js`, which I don't touch.
  - **On the final build our scripts run while the intro plays,** because they now start after the first paint (the LCP step). The 19 December build was measured against the final one, 5 visits each, in turns. At 4× the intro has 6.4 long tasks a visit instead of 4.8 (longest 310 ms instead of 229), and at 6× 8 instead of 6.8.
  - **On screen it is the same:** 58 fps in its moving stretches for both at 4× and 57 at 6×, as many late frames, and its longest pause 0.68 s against 0.62 at 4×, 0.75 against 0.82 at 6×. A tap to skip it still answers in 35 to 140 ms.
- **One pause of 10 frames (0.16 s), on the first visit ever only**, about 1.5 s after the landing: the graphics chip prepares the acts. It used to happen during the scroll. Now nothing is moving at that moment, unless the visitor is tapping the box. Later visits don't have it.
- **Going back from a group to your groups is the slowest answer:** 0.10 s on a phone at 4×, 0.15 to 0.21 s on a wide screen at 4×, and up to 0.28 s on a phone at 6×. The dashboard is drawn again each time, in one task of 80 to 250 ms on a slowed processor. Keeping it drawn while a group is open would remove that. It changes how the app switches screens, so I left it for after this round.
- **The first time a group's balances are opened in a new browser,** they take 0.18 s instead of 0.05: Chrome prepares its drawing programs that once. A browser in use keeps them.
- These are simulations on a laptop. A real mid-range Android phone is worth a check before launch.
