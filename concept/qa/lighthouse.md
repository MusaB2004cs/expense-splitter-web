# Lighthouse record

Lighthouse 12.8.2, Chrome 159, its standard mobile settings (slow 4G, CPU slowed 4×) and desktop settings.

**Reading the numbers:** this laptop runs on battery and its speed drifts, which moves the score by 10 points or more on its own. A run was only kept if Lighthouse's own CPU benchmark was above 2,000 (they were all between 2,600 and 3,100). The versions are always measured in turns.

## Checkpoint: the original site against the new hero, hand-off and story

Mobile, gzip, middle value of 3 runs each. "Original" is the site before the loading fixes (`3c51dec`), "now" is `54fa0af`.

| | First visit, original | First visit, now | Intro already seen, original | Intro already seen, now |
|---|---|---|---|---|
| **Performance** | 81 | **94** | 92 | **96** |
| First paint (FCP) | 3.6 s | 1.6 s | 1.7 s | 1.4 s |
| Largest paint (LCP) | 3.6 s | 2.8 s | 3.3 s | 2.7 s |
| Blocking time (TBT) | 0 ms | 6 ms | 2 ms | 39 ms |
| Layout shift (CLS) | 0.06 | 0.07 | 0.00 | 0.00 |

- "First visit" means arriving from another site, as from a search result or a shared link. "Intro already seen" is a second visit in the same tab, with the browser cache emptied as Lighthouse does.
- The single runs: first visit 80, 82, 81 → 99, 94, 94. Intro already seen 92, 92, 91 → 96, 96, 96.
- On a real Apache with the `.htaccess` (Brotli), one run each: first visit 87, intro already seen 96. The 87 is explained below.
- Accessibility and SEO are 100 in every run. Best Practices is 69, for two reasons: the test server has no HTTPS, and the six code boxes of the password reset block pasting (fixed in Phase 4, step 4).

### Not measured since the last changes

The battery ran down, and Windows then slows the processor too far for valid runs. These are the last valid numbers; the originals are from step 1.

| | Original | Last valid | Measured on |
|---|---|---|---|
| Desktop, first visit | 92 | 94 (3 runs) | `a3697fd`, before the intro's earlier start and the smoother hand-off |
| Desktop, intro already seen | 100 | 100 (3 runs) | `a3697fd` |
| Intro already seen, browser cache kept (what returning visitors get), mobile and desktop | – | 100 | `ab6537a`, after the loading fixes |

## Which element is the LCP

| | Original | After the loading fixes | Now |
|---|---|---|---|
| First visit, mobile | the intro's banknote, `div.gt-note` | the same banknote | **the hero's heading**, `h1#hero-title` |
| First visit, desktop | the banknote | the page's paper texture, behind the intro | the heading |
| Intro already seen, mobile | the tagline, `p.brand-tagline` | the tagline | the heading |
| Intro already seen, desktop | the old title, `h1.brand-title` | the old title | the heading |

**One exception, now fixed.** In 1 of 4 first visits on mobile, the intro's banknote was still picked, and that run scored 87. The cause was a font: until Baloo arrived, the heading was drawn in the device's own font, which made it slightly smaller (12,643 px²) than the banknote at its largest (13,593 px²). It now starts in a stand-in of the same size as the final heading (19,320 px², `e6ddebc`). In a test of 10 first visits the browser picked the heading every time. The scores above are from just before that fix.

## Was there a score drop?

**No.** Nothing was traded away: not the faster first paint, not the intro. What still costs points:

- **LCP is 2.7 to 2.9 s in Lighthouse's estimate, above the 2.5 s budget.** On mobile Lighthouse calculates this number: it assumes that everything downloaded before the heading appeared had to come first, including the intro. With the slow connection and processor really applied, the heading appears after 1.7 s.
- **CLS of 0.06 to 0.07 on first visits** is the intro's own font arriving from Google halfway through. The original has the same, it isn't visible, and it can't be changed from outside the intro. The limit is 0.1.

**Run the usual way, Lighthouse gives a first visit anything from 75 to 91** (original: 80 and 81). It opens the site from an empty tab, and Chrome waits about 0.3 s to close that tab just as the intro starts. Nearly all of it is waiting, but Lighthouse counts it four times over as blocking time. The original had the same wait, hidden before its late first paint. Visitors coming from another page don't have it, which is why the table above measures it that way.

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
