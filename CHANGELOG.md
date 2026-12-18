# Changelog

Newest first. The redesign lives on branch `creative-redesign`; the plan is in [CREATIVE_CONCEPT.md](CREATIVE_CONCEPT.md).

## Unreleased: creative redesign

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

**Unchanged:** `gatta-intro.js`, the API, sign-in, and how data is loaded and saved.

**Checked**
- The intro plays once per session, skips on click or Esc, and has its reduced-motion version.
- The page still opens when the intro file is blocked.
- Arabic and English, light and dark, 360 to 1280 px, guest and signed in. No console errors.
- All 31 calculator tests pass.
