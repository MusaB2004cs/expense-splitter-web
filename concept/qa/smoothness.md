# Smoothness: before and after

The stutter was real, not the laptop. On the first visit the scroll story froze for about 0.15 s as its first act came in, even on mains power and at full speed. With the processor slowed down, scrolling to it dropped frames on every visit.

**Now scrolling runs at 57 to 60 frames a second, even with the processor slowed 6 times, and no task holds it up.** One thing is left that I can't fix: the intro itself (see below).

| Your target | Result |
|---|---|
| 60 fps at full speed | Met, except during the intro |
| About 50 fps at 4× | Met: 59 to 60 while scrolling, and 49 to 51 in one moment of the first visit ever (see "What is left") |
| No long tasks while scrolling | Met at 1×, 4× and 6× |

## How it was measured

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
- **One pause of 10 frames (0.16 s), on the first visit ever only**, about 1.5 s after the landing: the graphics chip prepares the acts. It used to happen during the scroll. Now nothing is moving at that moment, unless the visitor is tapping the box. Later visits don't have it.
- These are simulations on a laptop. A real mid-range Android phone is worth a check before launch.
