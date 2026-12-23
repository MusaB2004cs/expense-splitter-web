# Checks

Round 2 first, then round 1's record (Phase 5), unchanged.

## Round 2: publish-ready (tag `redesign-v2`)

The round-2 build, `bdb310a` on `creative-redesign` (the site's code; later commits only change these notes and the gallery), checked on 2026-12-22 and 23 in Chrome 159, Firefox 158, Edge 159 and WebKit 27.2 (Safari's engine, through Playwright). The site was served on this laptop, and every API answer came from memory, so no check touched the database or a real account. Speed was measured on 2026-12-23 with the laptop plugged in ([lighthouse.md](lighthouse.md), [smoothness.md](smoothness.md)).

The first Chrome batches (every screen, 20 px text, wider spacing, forced colours, reduced motion) ran while the last three fixes went in: the wheel at 320 px, `group-tools.css` (D41) and the account button's name (D42). Everything those touch was checked again on the final code: the long-text and narrow batches, axe, the keyboard walk, Edge, Firefox, WebKit and the intro's failures. The last two fixes change only what is drawn under the intro (D43, the hero's box drawn with the first paint) and what the story does once it switches to its lighter version (D44, the acts redrawn one at a time, in pauses). After D43 the tests, the intro's 45 failure visits in Chrome, WebKit's 30 checks and the hand-off on a phone and a desktop ran once more; after D44 the tests, WebKit's 30 checks, and the switch forced in the middle of a scroll: 6 traced visits at 6× CPU with each version, the coins in each act and a screenshot of every act afterwards. The speed measurements ran last, on the final code.

| Check | What was covered | Result |
|---|---|---|
| Automated tests (`node --test tests/*.test.js`) | 93 tests: round 1's, plus the wheel's fairness (4,000 landings over 2 to 12 slices), its colours and limits, full stops at the end of sentences, and the static copies with their no-break spaces | All pass |
| Every screen | 41 screens × 360, 390, 768, 1280 and 1440 px × Arabic and English × light and dark: 820 screens | Clean |
| The tools filled with their longest texts | 14 tool screens (the wheel before and after a spin, the vote, every tool, signed in and as a guest) × 320, 360, 390, 768 and 1280 px × both languages × both themes: 280 | Clean |
| A narrow phone and a low window | Every screen at 320 × 640 and 740 × 360, both languages, both themes: 328 | Clean, apart from the reset code's boxes at 320 px (kept, below) |
| Browser text at 20 px instead of 16 | Every screen at 360 and 1280 px, both languages: 164 | Clean |
| Wider text spacing (WCAG 1.4.12) | The same 164 | Clean |
| Forced colours (Windows high contrast) | Every screen at 390 and 1280 px, both languages, both themes: 328 | Clean |
| Reduced motion | The same 328 | Clean, round 1's one finding kept on purpose (below) |
| The keyboard alone | Every screen at 390 and 1280 px in both languages, by Tab only: 988 stops | Clean, two findings reviewed (below) |
| axe-core, all WCAG rules plus the experimental ones | 51 screens and states (every tab, tool, dialog and state, the wheel spinning and stopped, signing in) in Arabic light at 390 px, English dark at 1280, Arabic dark at 1280 and English light at 390: 204 | 0 violations, after one fix (D42) |
| Firefox 158 | Every screen at 390 and 1280 px, both languages, both themes (328); then every screen at 390 px told it has a touch screen (`pointer: coarse`), both languages and themes (164) | Clean (mouse sizes, and three tabs caught mid-animation: below) |
| Edge 159 | Every screen at 390 and 1280 px, both languages, both themes: 328 | Clean |
| WebKit 27.2 (Safari's engine) | 30 checks on an emulated iPhone 13 and as desktop Safari: the intro and its failsafe, no sideways scrolling, safe areas, every field 16 px, the calculator's keypad, groups, the wheel, dialogs and Esc, back, the theme and language switches, reduced motion, console | All pass |
| Every way the intro can fail | Chrome: 15 kinds of failure on the home page, signed in and on a tool's address (45 visits). Firefox: the same without "blocked", which needs Chrome's DevTools (42) | Always the right page, usable: 0 problems in 87 visits (times below) |
| Behaviour | The wheel (38 checks: spin, landing, keyboard, paste, limits, reduced motion, tabs, group names, log out), addresses and back/forward as a guest and signed in (32), no sideways slide after a spin (360 and 390 px), when the welcome sound plays in Chrome and Firefox | All pass |
| Through Apache with the real `.htaccess` | Security headers, compression, cache, the manifest and icons as Chrome reads them, a title per screen, repository files answering 404, `404.html` (38 checks), the console | All as intended: nosniff, a referrer policy, no framing (`X-Frame-Options` and `frame-ancestors`), a permissions policy; Brotli or gzip; a year's cache on stamped files and `no-cache` on the page; console clean |

**When the page shows if the intro fails** (home page, signed in, a tool's address)

| What happens to the intro | Chrome | Firefox |
|---|---|---|
| It plays normally | 3.6 to 3.8 s, when it ends | 3.5 to 3.8 s |
| It fails outright: blocked, 404, a dropped connection, an empty or broken file, it throws | 0.18 to 0.30 s | 0.19 to 0.23 s |
| It never starts: hangs, trickles in, comes late | 2.65 to 2.68 s: the 2.5 s failsafe counts from the start-up script | 2.67 to 2.84 s |
| It starts but never ends | 3.5 to 3.8 s, when its time is up | 3.5 to 3.7 s |
| The stylesheets are slow (4 s each in the test) | 2.66 to 2.68 s, with a loading band until they arrive | 2.66 to 2.67 s |

**Found and fixed in round 2**
- **Layout shift:**
  - The wheel's result card came in when the wheel stopped, and pushed what was under it down: 0.076 on a phone. The card now comes with the tap, already its final size (D40).
  - On a page opened by its address, the wheel jumped across the page when `group-tools.css` arrived late: 0.16 to 0.18 on a desktop. It now loads before the first paint, as the other stylesheets do (D41).
- **At 320 px** the wheel's list of suggestions was wider than the screen and cut «أضف» and «امسح الكل» off.
- **At 360 px** a rounding option broke as «لأقرب 1 / ر.س».
- **After a spin inside a group,** the page could slide 23 px sideways on a phone.
- **The account button** was named «حسابك» only, while showing the person's name, so voice control couldn't press it by that name (D42).
- **Lighthouse, a phone's first visit:** 3 runs of 5 scored 85–86. The hero's box, drawn when the intro stood still, counted as the page's largest element at the hand-off (4.1 s). It's now drawn with the first paint, under the intro (D43).
- **A slow phone, the story's scroll:** when the lighter version switched on in the middle of the story, every act off screen was redrawn at once, during the scroll (tasks of up to 200 ms at 6× CPU). They are now redrawn one at a time, each in a pause of a second (D44).
- **iPhones:** the vote's "add an option" field was 14 px, so Safari zoomed in on it; the page didn't keep clear of the notch held sideways.

**Kept, with the reason**
- **Reduced motion:** the header's paper still fades in over the first 96 px of scrolling, as in round 1: opacity only, following the reader's own scrolling.
- **Keyboard on the wheel's page at 1280 px:** from «لفّ العجلة» the focus goes up to the suggestions field. The wheel and its button are the first column, the suggestions card the second, and the focus finishes one column first, as it does on a phone and on the dashboard.
- **At 320 px** the reset code's six boxes are 39 × 56 px: more area than 44 × 44, and far over WCAG 2.2's 24 px.
- **One layout shift inside the intro, 0.063,** on a first visit with an empty cache: the intro's own font arrives from Google during its camera move. Nothing on screen moves (the overlay fills the screen at every 100 ms step), round 1 does exactly the same, and only `gatta-intro.js` could change it (DECISIONS.md, self-review).
- **Two console lines the browser writes itself** when the API answers 404 (a group that isn't there) or 401 (a session that ended). The site logs nothing; see DECISIONS.md, Blocked.
- **Firefox:** with a mouse, the matrix lists the tools' sign-in link and «امسح الكل» (36 px) and the two-way tabs (40 px) at 390 px as small. Those are their sizes for a mouse, which is allowed (24 px). Told that it has a touch screen, Firefox gives them 44 px; that run flagged three tabs at 41 px only while they popped in (from 94% to full size), and they measure 174 × 44 once still. Firefox also doesn't know scroll-driven animations yet, so it gets the IntersectionObserver version of the story, as planned.

**How round 2's checks differ from round 1's**
- The matrices have ten more screens: the wheel after a spin and the vote, each in a group and as a guest; a group's link opened signed out; the password reset's code step; and the poll, checklist, ledger and budget dialogs.
- The console check counts warnings as well as errors.
- Safari's engine was checked through Playwright's WebKit, and Edge was added.

**Not checked in round 2**
- **Safari on a real iPhone or Mac:** WebKit through Playwright stood in. What it can't show is on the phone test list in [LAUNCH_CHECKLIST.md](../../LAUNCH_CHECKLIST.md) (DECISIONS.md, Blocked).
- **A real Android phone,** and **a real screen reader** with a person listening, as in round 1.

## Round 1: Phase 5 checks (tag `redesign-v1`)

The final build, `4e8b5b3` on `creative-redesign`, checked on 2026-12-21, and its speed again on 2026-12-22. Chrome 159 and Firefox 158 drove the site, served on this laptop. Every API answer came from memory, so no check touched the database or a real account.

### In one table

| Check | What was covered | Result |
|---|---|---|
| Automated tests (`node --test tests/*.test.js`) | 78 tests: colours and contrast, the copy in `index.html` against `app.js`, what loads when, `404.html`, the story's marks, the calculator's maths, the table's seats | All pass |
| Every screen | 31 screens × 360, 390, 768, 1280 and 1440 px × Arabic and English × light and dark: 620 screens | Clean |
| The tools filled with their longest texts | 10 tool screens × 320, 360, 390, 768 and 1280 px × both languages × both themes: 200 | Clean |
| A narrow phone and a low window | Every screen at 320 × 640 and 740 × 360 (a phone on its side), both languages, both themes: 248 | Clean |
| Browser text at 20 px instead of 16 | Every screen at 360 and 1280 px, both languages: 124 | Clean |
| Wider text spacing (WCAG 1.4.12) | The same 124, with line height 1.5, letter spacing 0.12 em, word spacing 0.16 em and paragraph spacing 2 em | Clean |
| Forced colours (Windows high contrast) | Every screen at 390 and 1280 px, both languages, both themes: 248 | Clean |
| Reduced motion | The same 248, with the system asking for less motion | Clean, one finding kept on purpose (below) |
| The keyboard alone | Every screen at 390 and 1280 px in both languages, by Tab only: 726 stops | Clean, one finding reviewed (below) |
| axe-core, all WCAG rules plus the experimental ones | The main screens; every state of the sign-in dialog; every tab, tool, dialog and state of the app in Arabic light and English dark; 168 states of the tools filled with content | 0 violations |
| Every way the intro can fail | 15 kinds of failure (blocked, 404, empty, never starts, hangs, throws, slow styles, a trickle…) on the home page, signed in and on a tool's address: 45 visits | Always the right page, usable (times below) |
| Behaviour | Sign-in dialog (112 checks), the app (56), the phone menu (26), the ledger by keyboard, buttons pressed before `app.js` (54), a wrong address in the site, `404.html` behind Apache (38) | All pass |
| Firefox 158 | No errors; every screen at 390 and 1280 px in both languages; then every screen at 390 px told it has a touch screen (`pointer: coarse`), both languages and both themes: 124 | Clean |
| Smoothness and speed, plugged in (22 December) | Scrolling, the landing and every part of using the site at phone and laptop size, at full speed and with the processor slowed 4× and 6×; Lighthouse against `24cccb2` | Scrolling 57 to 60 fps with no long tasks; using the site 54 to 60 fps on screen, and the screen answers a tap or key within 0.11 s at 4×; Lighthouse 98 and 100 on mobile, 100 on desktop ([smoothness.md](smoothness.md), [lighthouse.md](lighthouse.md)) |

**When the page shows if the intro fails** (home page, signed in, a tool's address):

| What happens to the intro | The page is there after |
|---|---|
| It plays normally | 3.8 s, when it ends |
| It fails outright: blocked, 404, an empty or broken file, it throws | 0.17 to 0.29 s |
| It never starts: hangs, trickles in, comes late | 2.65 to 2.71 s: the 2.5 s failsafe counts from the start-up script |
| It starts but never ends | 3.5 to 3.8 s, when its time is up |
| The stylesheets are slow (signed in or a tool) | 2.67 s, with a loading band until they arrive |

Each screen of the matrices is checked for sideways scrolling, things outside the window, tap targets (44 px on a touch screen, 24 px with a mouse), cut-off text, layout shift, the page's title, console errors, and whether every control can be reached. That last one scrolls only what a person can scroll, then checks that the control's middle and both ends are really on top at that point.

### Findings, and what became of them

**Fixed in this phase**
- On a 320 px phone the delete button of a very large amount in «دفتر الذمة» was cut off. The reach check found it.
- In the tools' lists a long text pushed its amount and buttons to an empty line, and a separator dot could hang at the end of a line.
- The ledger's state button wasn't read out starting with the word on it, so it couldn't be pressed by voice. Delete buttons now say what they delete, and the visitors' polls have their headings in order.
- **Layout shift:**
  - The calculator's table and a group's table changed height when their script arrived: 46 px on phones under 352 px, and at almost every width for a group's table. The stylesheet now works the size out the way the drawing code does, and a test keeps the two in step.
  - A calculator left on «مين دفع كم» came back with a taller table.
  - On a wide screen the tools under the groups jumped as the groups loaded: on every visit for somebody with no groups yet (0.066), and on the first visit on a device. During that first load they now wait out of sight.

**Kept, with the reason**
- **Reduced motion:** the header's background still fades in over the first 96 px of scrolling. It changes opacity only and follows the reader's own scrolling, never a clock. WCAG's guidance doesn't count opacity changes as motion, and without the fade the page's first screen loses its open top.
- **Keyboard on the 1280 px dashboard:** from the last tool card the focus goes up to the calculator. The calculator is the second column beside the groups and tools, and the focus finishes the first column before starting the second, which is how the page reads.
- **axe couldn't decide** on some text, and these were looked at by hand:
  - Text on cards whose background is drawn by a pseudo-element or a gradient. Those colours are design tokens, and the tests check each text colour against each background it is used on.
  - Text over a poll's vote bars. Those pairs weren't in the tests, so they were measured and added. The lowest is grey text on a bar in the light theme, at 4.82:1 against the 4.5 needed.
  - Icon buttons, which have no visible text to match.

**Small things left**
- **A cold first visit in English:** the wide dashboard's header buttons and the calculator move a few pixels when the Latin font arrives (layout shift 0.005, in 3 of 5 loads). In Arabic it never happened. Stopping it would mean fallback fonts tuned to Tajawal's Latin letters at four weights.
- **The home page's tools:** they grow 8 px in the first second, while they are still far below the screen. It only matters for somebody already scrolled down there.
- **Firefox:** with a mouse, the matrix lists the dialogs' close buttons (36 px), the sign-in link in the tools (36 px) and the ledger's tabs (40 px) as small. Those are their sizes for a mouse, which is allowed (24 px). Told that it has a touch screen, Firefox gives all of them 44 px, and the touch run found nothing small. Firefox also doesn't know scroll-driven animations yet, so it gets the IntersectionObserver version of the story, as planned.

### How the checks were made

- The test harness lives outside the repo, in the session's scratchpad: a portable Node 22, puppeteer-core, axe-core and Lighthouse 12. It isn't a dependency of the project.
- **Wider text spacing** is applied before the page's first paint, the way a reader's own style sheet would be. Added after the page has loaded, the page re-flowing under it counted as layout shift, and 24 screens failed for that reason alone.
- **Layout shift** on the dashboard depends on what the device remembers of the group count. It was measured both ways: as a first visit on a device and as a usual visit.

### Not checked

- **Safari** on a Mac, iPhone or iPad.
- **A real Android phone.** Chrome's CPU throttling stands in for a slow phone, but the graphics chip stays a laptop's.
- **A real screen reader** (NVDA, VoiceOver, TalkBack). The accessibility tree, axe and the keyboard walk stand in for one, but don't replace a person listening to it.
