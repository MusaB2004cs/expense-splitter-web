# Lighthouse record

Lighthouse 12.8.2, Chrome 159, its standard mobile settings (slow 4G, CPU slowed 4×) and desktop settings. Median of 5 runs on mobile and 3 on desktop, with the two versions measured in turns.

**Reading the numbers:** this laptop runs on battery and its speed drifts, which moves the score by 10 points or more on its own. Every run here was only kept if Lighthouse's own CPU benchmark was above 2,000 (they were all between 2,600 and 3,000). Earlier runs without that check were thrown away.

## Step 1 (loading fixes): Performance score

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| **First visit** (the intro plays), no compression | 69 | 69 | 94 | 93 |
| **First visit**, gzip | 82 | 82 | 92 | 96 |
| **Intro already seen**, no compression | 77 | **74** | 98 | 98 |
| **Intro already seen**, gzip | 94 | 94 | 100 | 100 |

"Intro already seen" is a second visit in the same tab, with the browser cache emptied as Lighthouse does.

With the new `.htaccess` on a real Apache (Brotli and caching, after step 1; 3 runs on mobile, 1 on desktop):

| | Mobile | Desktop |
|---|---|---|
| First visit | 83 | 95 |
| Intro already seen, browser cache empty | 94 | 100 |
| **Intro already seen, browser cache kept** (what returning visitors get) | **100** | **100** |

Accessibility and SEO are 100 in every run. Best Practices is 69, for two reasons: the test server has no HTTPS, and the six code boxes of the password reset block pasting (fixed in Phase 4, step 4).

## Which element is the LCP

| | Before step 1 | After step 1 |
|---|---|---|
| First visit, mobile | the intro's banknote, `div.gt-note` | the same banknote |
| First visit, desktop | the intro's banknote | the page's paper texture, behind the intro |
| Intro already seen, mobile | the tagline, `p.brand-tagline` | the tagline |
| Intro already seen, desktop | the page title, `h1.brand-title` | the page title |

For the first mobile visit after step 1, Lighthouse itself names no element. The browser does: it is the banknote, which the intro has already removed from the page by the time Lighthouse looks it up.

## Was there a score drop?

- **First visits: no.** The drop in the first measurements came from the laptop slowing down between runs. At equal speed the scores are the same, so nothing was traded away: not the faster first paint, not the intro.
- **Return visits without compression: yes, 3 points,** and it's fixable. The fonts and styles now come from the site's own server and share its connections, and the tagline fades in, so the browser counts it late. With compression the loss is already gone.

**To fix in the hero step:**
- The hero's own styles go inside the page, so its text doesn't wait for a stylesheet.
- The two fonts it uses are requested first.
- The heading is painted at once, under the intro, instead of fading in.
- The browser gets to paint the page's first frame before the intro starts drawing.
