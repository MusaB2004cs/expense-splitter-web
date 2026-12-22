# Phase 5 checks

The final build, `4e8b5b3` on `creative-redesign`, checked on 2026-12-21, and its speed again on 2026-12-22. Chrome 159 and Firefox 158 drove the site, served on this laptop. Every API answer came from memory, so no check touched the database or a real account.

## In one table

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

## Findings, and what became of them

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

## How the checks were made

- The test harness lives outside the repo, in the session's scratchpad: a portable Node 22, puppeteer-core, axe-core and Lighthouse 12. It isn't a dependency of the project.
- **Wider text spacing** is applied before the page's first paint, the way a reader's own style sheet would be. Added after the page has loaded, the page re-flowing under it counted as layout shift, and 24 screens failed for that reason alone.
- **Layout shift** on the dashboard depends on what the device remembers of the group count. It was measured both ways: as a first visit on a device and as a usual visit.

## Not checked

- **Safari** on a Mac, iPhone or iPad.
- **A real Android phone.** Chrome's CPU throttling stands in for a slow phone, but the graphics chip stays a laptop's.
- **A real screen reader** (NVDA, VoiceOver, TalkBack). The accessibility tree, axe and the keyboard walk stand in for one, but don't replace a person listening to it.
