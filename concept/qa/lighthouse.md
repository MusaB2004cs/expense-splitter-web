# Lighthouse record

Lighthouse 12.8.2, Chrome 159, its standard mobile settings (slow 4G, CPU slowed 4×) and desktop settings. Measured with the laptop plugged in on 2026-12-20, the final build of round 1 again on 2026-12-22, and round 2 against round 1 on 2026-12-23, the two versions always in turns. A run only counts if Lighthouse's own CPU benchmark is above 2,000.

In round 1's sections, "before" is the site before any of this work (`3c51dec`), and "after" is `24cccb2`.

## Round 2 (23 December): round 1's build against round 2's

Round 1's build (the tag `redesign-v1`, `d70875f`) and round 2's final build (`bdb310a`), measured in turns, with the same settings as below.
- **Plugged in for every run:** the power was checked before each one, and a run during which the charger went in or out would have been thrown away. None was.
- **Benchmark:** Lighthouse's CPU benchmark was between 3,314 and 3,971 in all 32 runs (on 20 and 22 December, 2,991 to 3,881). None was below the 2,000 a run needs to count.
- **Power mode:** Windows was set to "Best performance".

| Middle value (mobile 5 runs, desktop 3) | Mobile, first visit | Mobile, intro already seen | Desktop, first visit | Desktop, intro already seen |
|---|---|---|---|---|
| **Performance**, round 1 → round 2 | 98 → **98** | 100 → **100** | 100 → **100** | 100 → **100** |
| First paint (FCP) | 1.6 s → **1.6 s** | 1.2 s → **1.2 s** | 0.37 s → **0.31 s** | 0.29 s → **0.29 s** |
| Largest paint (LCP) | 2.1 s → **2.1 s** | 1.4 s → **1.5 s** | 0.46 s → **0.51 s** | 0.33 s → **0.37 s** |
| Blocking time (TBT) | 2 ms → **7 ms** | 0 ms → **0 ms** | 0 ms → **0 ms** | 0 ms → **0 ms** |
| Layout shift (CLS) | 0.001 → **0.001** | 0.000 → **0.000** | 0.000 → **0.000** | 0.000 → **0.000** |

- **Single runs, mobile, first visit:** round 1 85, 98, 99, 98, 98; round 2 98, 98, 98, 97, 94. Intro already seen: round 1 100, 100, 100, 100, 100; round 2 100, 100, 100, 100, 100. Desktop: round 1 100, 100, 100 and 100, 100, 100; round 2 100, 99, 100 and 100, 100, 100.
- **The layout shift inside the intro** (below) was caught in 1 of round 2's 5 first visits on mobile and 0 of round 1's.
- **The largest element:** on a phone's first visit, the hero's box in round 2 (round 1: the hero's box or the heading); intro already seen, the hero's box (round 1: the hero's box). On desktop, the heading.
- **The two runs under 97:** round 1's 85 is the race described below, which it still loses now and then (its box counted at the hand-off: LCP 4.3 s). Round 2's 94 caught the intro's layout shift (0.066) and painted the box a little late (LCP 2.7 s).
- **Later visits, a little later in the simulation:** the largest paint moves from 1.36 to 1.51 s on mobile and from 0.33 to 0.37 s on desktop, with the score at 100 either way. Round 2 has a web manifest (D32), and Chrome reads it while the page loads and fetches its 192 px icon (8.3 KB); Lighthouse's simulated slow 4G counts that download against the page. The page itself paints no later: in the run as it happened, its largest element appeared at 117 ms, against round 1's 140. The HTML is also 2.7 KB larger compressed (the new screens' words and the wheel).

### On the way: a phone's first visit scored 85 (D43)

The first full measurement of round 2, at 02:20 that night (benchmark about 3,600), had a phone's first visit at 100, 85, 86, 85 and 98: a middle value of 86, where round 1's build scored 86, 99, 98, 98 and 99. The runs at 85 all had the same LCP, 4.1 s, and the same element: the money in the hero's box, not the heading.
- **Why the box:** on a phone the box is the page's largest element (23,098 px² at 412 px wide, against the heading's 19,320). Round 1 already drew the table under the intro only once the intro stands still (2.75 s), so that drawing it doesn't make the intro stutter. Whenever Lighthouse was still recording at that moment (its recording ends 2.9 to 3.3 s in), it counted the box as the largest paint, then. Round 2's build lost that race in 3 runs of 5, round 1's in 1.
- **The fix:** the box is now drawn with the first paint, under the intro, like the heading; the table top, the seats and the coins still wait (D43). On a phone the box is now counted at the first paint, at 360, 390 and 412 px, and never again.
- **What it costs:** nothing that can be measured on the intro. It starts and shows its first frame at the same moment (314 / 400 ms against 320 / 403 at 4× CPU; 1,536 / 1,601 against 1,539 / 1,598 on slow 4G), and runs at the same frame rate (57 to 58 fps at 4×, 8 visits each, in turns).
- **Measured before the final runs,** while the laptop was running slow (benchmark 2,100 to 2,800): with the fix 90, 93, 92, 93, 93, and in turns with the build before it, 94 and 93 against 85 and 85.

### The layout shift inside the intro

On a first visit with an empty cache, Chrome counts one layout shift of 0.063, about a second in, inside the intro: its own font (Baloo Bhaijaan 2, which `gatta-intro.js` asks Google Fonts for) arrives during the camera move. Nothing on screen moves: the overlay was measured every 100 ms, and it fills the screen throughout. Round 1's build does exactly the same (0.063 on every visit with an empty cache, 0 with the font cached), and Lighthouse catches it in some runs only. It's under Google's limit of 0.1, and only the intro itself could remove it, by serving its font itself or waiting for it before the camera moves; `gatta-intro.js` stays untouched.

## Round 1's final build scores the same (22 December)

The last fixes of Phase 5 came after `24cccb2`. So the final build, `4e8b5b3`, was measured against `24cccb2` on 22 December, the two in turns, with the same settings.
- **Plugged in for every run:** the power was checked before each one, and a run during which the charger went in or out would have been thrown away. None was.
- **Benchmark:** Lighthouse's CPU benchmark was between 2,991 and 3,881 in all 32 runs.
- **Power mode:** Windows was set to "Best performance".

| Middle value (mobile 5 runs, desktop 3) | Mobile, first visit | Mobile, intro already seen | Desktop, first visit | Desktop, intro already seen |
|---|---|---|---|---|
| **Performance**, `24cccb2` → final | 98 → **98** | 100 → **100** | 100 → **100** | 100 → **100** |
| Largest paint (LCP) | 2.1 → 2.1 s | 1.4 → 1.4 s | 0.46 → 0.46 s | 0.34 → 0.33 s |
| Blocking time (TBT) | 6 → 3 ms | 0 → 0 ms | 0 → 0 ms | 0 → 0 ms |
| Layout shift (CLS) | 0.001 → 0.001 | 0.000 → 0.000 | 0.000 → 0.000 | 0.000 → 0.000 |

- The single runs of the final build on mobile: first visit 99, 98, 98, 98, 98; intro already seen 100 five times. On desktop 100 in every run.
- One thing changed: on a later visit on a phone, the largest element is now the money in the hero's box, at the same moment the heading was (1.4 s). The box became one picture instead of 54 drawn pieces in the final checks, and Chrome counts a picture.

## Before and after

**Mobile** (gzip, middle value of 5 runs)

| | First visit, before | after | Intro already seen, before | after |
|---|---|---|---|---|
| **Performance** | 82 | **98** | 92 | **100** |
| First paint (FCP) | 3.6 s | 1.6 s | 1.6 s | 1.2 s |
| Largest paint (LCP), budget 2.5 s | 3.6 s | **2.1 s** | 3.3 s | **1.4 s** |
| Blocking time (TBT) | 0 ms | 2 ms | 0 ms | 0 ms |
| Layout shift (CLS), budget 0.1 | 0.000 | 0.001 | 0.002 | 0.000 |

**Desktop** (gzip, middle value of 3 runs)

| | First visit, before | after | Intro already seen, before | after |
|---|---|---|---|---|
| **Performance** | 90 | **100** | 100 | **100** |
| Largest paint (LCP) | 1.5 s | **0.4 s** | 0.5 s | **0.3 s** |
| Blocking time (TBT) | 0 ms | 0 ms | 0 ms | 0 ms |
| Layout shift (CLS) | 0.011 | 0.000 | 0.027 | 0.000 |

**A repeat visit with the browser's cache kept,** which is what returning visitors have (Apache, middle value of 3 runs)

| | Mobile, before | after | Desktop, before | after |
|---|---|---|---|---|
| **Performance** | 100 | **100** | 100 | **100** |
| Largest paint (LCP) | 0.2 s | 0.7 s | 0.1 s | 0.2 s |

The half second is the price of always showing the latest version. An Apache without rules lets the browser reuse an old page for a while without asking; the new `.htaccess` has it ask every time, and the answer is usually "nothing new".

**Other categories:** Accessibility and SEO are 100 in every run. Best Practices went from 69 to 79; what's left is that the test server has no HTTPS.

- "First visit" means arriving from another site, as from a search result or a shared link. "Intro already seen" is a second visit in the same tab with the browser cache emptied, as Lighthouse does.
- The single runs on mobile: first visit 82, 83, 81, 81, 82 → 100, 98, 98, 98, 98. Intro already seen 92, 92, 92, 95, 96 → 100 five times.
- On Apache with the new `.htaccess` (Brotli), mobile: first visit 99, 99, 99, intro already seen 100, 100, 100.
- Started from an empty tab, as Lighthouse does when you run it yourself: 81, 82, 82 → 99, 99, 98.
- Layout shift was 0.06 in one of the 31 runs: the intro's own font came late from Google. It can't be seen, and it can't be changed from outside the intro.

## With a slow phone really applied

On mobile, Lighthouse calculates its times from a fast run. These are measured, with the delays really there: 562.5 ms latency, 1.47 Mbps, CPU slowed 4×, gzip, empty cache, middle value of 5 visits.

| | Before | After |
|---|---|---|
| First visit: the intro starts | 2.4 s | **1.4 s** |
| First visit: the page is shown | 6.8 s | **5.3 s** |
| Intro already seen: the largest text is there | 2.9 s | **1.0 s** |

On a first visit the heading is painted under the intro, and Chrome counts it as the largest paint although the intro covers it. What a visitor sees first is the intro, so the first two rows are the ones that matter there.

## What was tried for the LCP

It stood at 2.8 s on a first visit, above the budget of 2.5.

| Tried (mobile, 3 runs or more each) | Performance, first visit | LCP, first visit | LCP, intro already seen | |
|---|---|---|---|---|
| Starting point: the first screen's styles are in the page, its fonts are requested first | 94–96 | 2.6–2.9 s | 2.9 s | |
| A font file with only the heading's letters (4 KB), requested before any other | 94–96 | 2.8–2.9 s | 2.9 s | kept: it's less to download, even if it can't be measured |
| The same font written into the page itself | 94–95 | 2.9–3.0 s | 2.9–3.0 s | dropped |
| Making sure the first screen needs no script | – | – | – | it already didn't: without any script file it looks the same, to the pixel |
| **Starting the scripts and the other stylesheets after the first paint** | **98–100** | **1.4–2.1 s** | **1.4 s** | kept |

Why only the last one helped: the heading was already painted as early as it could be, but twelve scripts and six stylesheets finished downloading in the same moment, and Lighthouse assumes that the heading had to wait for them. So this step improved the estimate. With the slow phone really applied, the heading and the intro came just as soon without it; what that phone gained, in the table above, comes from the earlier steps. The design wasn't changed for any of this.

The price is that the buttons on the first screen work a little later than the words appear. A button pressed in between isn't lost: it stays down, and does its job as soon as the app is ready.

## Which element is the LCP

| | Before | After the loading fixes (step 1) | Now |
|---|---|---|---|
| First visit, mobile | the intro's banknote, `div.gt-note` | the same banknote | **the hero's heading**, `h1#hero-title` |
| First visit, desktop | the banknote | the page's paper texture, behind the intro | the heading |
| Intro already seen, mobile | the tagline, `p.brand-tagline` | the tagline | the heading (in the final build, the money in the box, at the same moment) |
| Intro already seen, desktop | the old title or the calculator's | the old title | the heading |

The heading was picked in all 31 runs of `24cccb2`. An earlier version sometimes lost to the banknote (1 run in 4, and that run scored 87), because the heading started in the device's own, smaller font. It now has the right size from its first moment.

## Step 1 (loading fixes), for reference

Median of 5 runs on mobile and 3 on desktop.

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| **First visit** (from an empty tab), no compression | 69 | 69 | 94 | 93 |
| **First visit** (from an empty tab), gzip | 82 | 82 | 92 | 96 |
| **Intro already seen**, no compression | 77 | **74** | 98 | 98 |
| **Intro already seen**, gzip | 94 | 94 | 100 | 100 |

With the new `.htaccess` on a real Apache (Brotli and caching; 3 runs on mobile, 1 on desktop):

| | Mobile | Desktop |
|---|---|---|
| First visit (from an empty tab) | 83 | 95 |
| Intro already seen, browser cache empty | 94 | 100 |
| **Intro already seen, browser cache kept** (what returning visitors get) | **100** | **100** |

The 3 points lost on return visits without compression were fixable: the hero's styles and fonts. The hero step did that: its styles are inside the page, its fonts are requested first, the heading is painted at once under the intro, and the browser paints a first frame before the intro starts drawing.
