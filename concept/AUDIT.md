# Gatta front end: audit before the redesign (Phase 1)

Date: 2026-12-18 · Branch `creative-redesign` (from `main` at `3c51dec`) · No site code was changed in this phase.

## 1. How it was measured

Official Lighthouse could not be run in this session yet, because Node.js isn't available. These are therefore **lab measurements with Lighthouse's own throttling settings**, taken in Chrome 159 over the DevTools protocol. They are **not official Lighthouse scores**. Official runs replace them before the before/after comparison in Phase 5.

| Profile | Viewport | CPU | Network |
|---|---|---|---|
| Mobile | 412×823 @ 1.75× | 4× slowdown | 562.5 ms RTT, 1.47 Mbps down, 0.68 Mbps up (Lighthouse's "devtools" throttling for slow 4G) |
| Desktop | 1350×940 @ 1× | none | 150 ms RTT, 9.2 Mbps |

- **Metrics:** PerformanceObserver gave FCP, LCP (plus its element), CLS (largest session window, with sources) and long tasks; TBT counts long tasks after FCP. The network log gave transfer by type.
- **Scenarios:** each was run 3 times and the **median** is reported.
  - **A, first visit:** the intro plays. This is what Lighthouse always measures, because it starts with a fresh session.
  - **B, intro already seen this session:** the page on its own.
- **Caveats:**
  - The site was served by a local PHP server **without compression**, so transfer sizes are raw.
  - Google Fonts came from the real network.
- **Estimated Performance scores** are computed from these metrics with Lighthouse's v10+ scoring curves and weights.
  - Speed Index was not measured, so each score is a **range**: the low end assumes the worst Speed Index score and the high end the best.

## 2. Results

| Scenario | FCP | LCP (element) | CLS (source) | TBT | Est. Performance |
|---|---|---|---|---|---|
| Mobile A, first visit | **4.9 s** | **4.9 s** (the intro's banknote) | 0 | 0 ms | **63–73** |
| Mobile B, intro seen | 2.7 s | 3.2 s (hero tagline; one run 5.1 s, the receipt title) | 0.003 (header subtitle) | 12 ms | 79–89 |
| Desktop A, first visit | 1.5 s | **5.4 s** (`#view-auth`, revealed only after the intro) | 0.011 (intro scroll lock, at start and end) | 0 ms | **62–72** |
| Desktop B, intro seen | 0.74 s | 1.24 s (hero amount or receipt title) | 0.028 (calculator and tool cards rendered late by JS) | 0 ms | 87–97 |

Other medians:
- **Mobile A:** DOMContentLoaded 4.8 s, load 5.5 s. The intro starts at 4.2 s and ends at 8.1 s. Long tasks were at most 91 ms (3–4 per load).
- **Mobile B:** DOMContentLoaded 4.7 s, load 4.8 s.
- **DOM size:** 812 elements.

**Budget check (mobile):**

| Budget | Measured | Status |
|---|---|---|
| Performance ≥ 90 | 63–73 (estimated) | missed |
| LCP < 2.5 s | 4.9 s | missed |
| CLS < 0.1 | 0 | met |
| INP < 200 ms | can't be measured in a load test | the short long tasks suggest it's fine; to be checked with interaction traces in Phase 5 |

**Transfer, first visit:** 29 requests, 694 KB raw.

| Type | Raw size | Notes |
|---|---|---|
| HTML | 71 KB | |
| CSS | 135 KB | 5 local files plus 3 Google Fonts stylesheets |
| JavaScript | 365 KB | 7 files |
| Fonts | 123 KB | |
| Third party (counted inside the types above) | 126 KB | |

With gzip, the first-party files would be about 147 KB instead of 580 KB raw.

## 3. What a first-time phone visitor sees (filmstrip, mobile A)

![Blank page at 3.2 s](before/film-mobile-3200.jpg) ![The intro at 5.6 s](before/film-mobile-5600.jpg)

| Time | What's on screen |
|---|---|
| 0 – 4.4 s | A blank warm-grey page (`#f4f2ec`). The frames at 0.8, 1.6, 2.4 and 3.2 s are identical. |
| ~4.2 – 8.1 s | The intro (3.8 s). |
| ~8.1 – 8.5 s | The intro's content fades to its own background and the overlay disappears. Then the page fades in with a different layout, logo, font and palette. |

The first frame of the real page arrives at about **8.5 s**.

## 4. Why: root causes, by impact

1. **Render-blocking requests before the first paint.**
   - Three Google Fonts stylesheets, which need a third-party connection (DNS, TCP and TLS on a 562 ms RTT link).
   - Five local stylesheets (135 KB raw).
2. **`app.js` (127 KB) is a parser-blocking classic script at the end of `<body>`.**
   - The deferred scripts (intro, calculator, forgot-password, tools, hub) all wait for parsing to finish.
   - The intro only mounts at that point, about 4.2 s on mobile.
3. **`html.intro-cover #app { visibility: hidden }` hides the whole page until the intro mounts**, so nothing paints for about 4.4 s.
4. **The page is invisible (opacity 0) under the intro and revealed after it ends**, so on desktop LCP waits for the reveal (5.4 s).
5. **Layout shift sources:**
   - The intro's scroll lock removes the scrollbar, causing a shift at intro start and end (desktop 0.011).
   - The calculator and tool cards render late from JS and push content (0.022–0.030).
6. **No compression on the local server.** The production host's setting is unknown.
7. **Four font families:**
   - Tajawal: 6 weights requested; 300 is never used.
   - IBM Plex Sans Arabic: digits only.
   - Instrument Serif: one word, "Gatta".
   - Baloo Bhaijaan 2: loaded by the intro.

## 5. What feels generic or flat

**Brand and continuity**
1. **The intro and the site look like two brands.**
   - The intro: a teal box full of coins and notes, the Baloo Bhaijaan 2 wordmark and warm cream (`#FFF7EC`).
   - The site: a small chest icon, «قطّة» in Tajawal next to "Gatta" in Instrument Serif italic, and grey paper (`#f4f2ec`).
   - The hand-off is a cut (see `before/intro-final-1280.jpg` and `before/page-after-1280.jpg`).
2. **The palette has drifted from the brand:**

   | Role | Site today | Brand |
   |---|---|---|
   | Background | `#f4f2ec` | `#FFF7EC` |
   | Dark background | `#0a0f11` | `#0A1614` |
   | Teal | `#0b6b5d` / `#0e8a78` | `#08806F` / `#0EA99A` |
   | Accent | amber `#ee7434` | coral `#FF6A45` / `#E85430` |
   | Gold | absent | the coins' gold |

3. **The Saudi identity in the brief stays inside the intro.** The Sadu band, the two-tone coin and the note marked «قطّة» never appear on the site.

**Home (guest)**

4. The hero (a receipt, a transfer ticket and a «خالص» stamp) is well made but static. It doesn't connect to the intro and doesn't respond to the visitor.
5. The four tool cards are template cards (icon chip, title, line) in a grid.
6. Nothing responds to scroll or touch; motion only plays on entrance.
7. The calculator's input side is a plain form. The result receipt is good, but typing numbers doesn't feel like pooling money.

**Auth**

8. A standard tabbed card in a modal. The 6-box code exists (`fp-otp-box`, `autocomplete="one-time-code"`) but is six plain boxes.

**Signed-in app**

9. The dashboard bento and the tickets are solid, but the group screen is a list of cards. Settling up has no moment: the «خالص» stamp only appears in the home illustration.
10. Loading is a generic spinner or skeleton, and empty states reuse the header logo.
11. There is no 404. Unknown routes silently fall back to the dashboard or home.

**Craft**

12. There is no sound, no haptics and no Easter eggs. Dark mode recolours the same scene instead of having its own mood.
13. `index.html` is 72 KB because every view and modal is inside it. That's fine for a no-build SPA, but it delays parsing on slow phones.

**What already works and should stay**
- Tabular digits everywhere.
- Transform/opacity-only motion and reduced-motion handling.
- WCAG AA contrast (101 pairs checked).
- RTL-first layout, real labels and `aria-live` in the calculator.
- The receipt and ticket paper trail, as a secondary motif.

## 6. Intro facts the redesign must respect (read-only; `gatta-intro.js` is not edited)

- **Timing:** 3.8 s in full and 1.6 s with reduced motion. A tap, click or key skips it (260 ms). It plays once per session (`sessionStorage gattaIntroSeen`).
- **Events:** `gatta-intro:start` and `gatta-intro:end`.
- **Exit:** the content fades from 3.5 s to 3.8 s (`gtk-handoffOut`: opacity 1→0, scale 1→1.03), but the overlay's opaque background stays until it unmounts.
- **Last frame, measured at 3.42 s:**

  | Viewport | Box (teal pixels) | «قطّة» glyphs |
  |---|---|---|
  | 360×800 | x 27–330, y 274–433 | x 112–247, y 483–550 |
  | 1280×800 | x 410–866, y 211–451 | x 538–741, y 524–625 |

- **Colours** (light / dark):

  | Role | Light | Dark |
  |---|---|---|
  | Background | `#FFF7EC` (glow `#FFE9CC`) | `#0A1614` (glow `#123430`) |
  | Ink | `#123B37` | `#EAFBF8` |
  | Box faces | `#0EA99A` / `#0B9586` / `#08806F` / `#077566` | `#0D9488` / `#0B8278` / `#0A6F66` / `#085F57` |
  | Coral | `#FF6A45` / `#E85430` | `#FF9B78` / `#FF7E57` |

- **Sadu band on the note:** cream `#F4ECD8`, rules `#063F39`, teal triangles `#0EA99A`, gold heart `#E0A63A`.
