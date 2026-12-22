# Lighthouse record

Lighthouse 12.8.2, Chrome 159, its standard mobile settings (slow 4G, CPU slowed 4×) and desktop settings. Measured on 2026-12-20 with the laptop plugged in (and the final build again on 2026-12-22), the two versions always in turns. A run only counts if Lighthouse's own CPU benchmark is above 2,000; they were all above 3,000.

"Before" is the site before any of this work (`3c51dec`), "after" is `24cccb2`.

## The final build scores the same (22 December)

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
