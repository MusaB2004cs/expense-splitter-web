# V5 audit: round 4.1 seen cold

What I looked at: round 4.1 «السدو والقهوة» (tag `redesign-v4.1`, `b8ed462`).

How I looked at it:

- As a first-time visitor, with the intro playing, on a phone (390 × 844) and a desktop (1280 × 800).
- Then every screen in the round 4.1 gallery (`concept/final-v4.1/`): Arabic and English, light and dark.
- I judged it the way an Awwwards or Apple-level jury would, against the goal of this round: *a first-time visitor says "wow" within 5 seconds, and the site stays elegant, clear and professional everywhere.*

Each problem has an id (F1, H3 …). Round 5 fixes them and DECISIONS.md refers back to them. The last part of this file checks the result against this list.

## The first five seconds

**Phone, Arabic or English, light or dark**

| Time | What the visitor sees |
| --- | --- |
| 0.0–0.4 s | An empty screen of flat paper (or flat near-black), with faint vertical hairlines. |
| 0.4–1.4 s | Teal strokes slide in and build the wordmark «قطّة» in the middle. |
| 1.4–1.8 s | The word flies to the header at 34 px and the page appears. |
| 1.8–5 s | A big headline. Under it, four thin striped bars marked «240 / 80 / 60 / 0» slide and merge into one bar, «380». |

**Desktop:** the same, wider. The headline and its paragraph sit at one side. The bars stretch across the whole width, so a name sits about 1,000 px away from its number. Half the screen is empty paper.

**Verdict: tidy, not wow.** The craft is correct, and nothing is wrong to the eye. But nothing is memorable either: it reads as a good typographic template. These are the reasons:

- **F1 – No material, no light, no depth.** Every surface is one flat colour, and every drawing is a 2 px line or a flat fill. Nothing has a light source, a shadow, a texture or a sheen, so the site looks like a wireframe drawn well.
- **F2 – The stars are missing from the opening.** The concept is *weaving gathers the money, pouring shares it fairly*, but the first screen has neither a loom nor a dallah. The "threads" are bars 12 px tall. At that size their Sadu teeth read as a barcode, and the merge reads as a bar chart. The dallah, the one object people would remember, only appears far below, as a thin line drawing about 80 px tall.
- **F3 – The intro is a loading animation, not an opening.** A flat wordmark builds itself on an empty page, then leaves. It sets no mood, it says nothing about gathering or coffee, and it hands over to a page that looks unrelated to it.
- **F4 – The colour is mono-teal.** The colours are teal on cream, with three dyes in slivers. The deep Sadu red, the charcoal and the gold never get room to be rich. Dark mode is teal on almost-black, which is flat too.
- **F5 – The composition is weak on wide screens.** Nothing anchors the right half (the left half in English). The hero has no focal point beyond the headline.

## The jury's view

- **Concept: strong, but underused.** The idea is good: Sadu for gathering, the dallah for fair sharing, «قطّة» for pooling. The execution keeps the idea in small diagrams instead of letting it carry the page.
- **Craft: correct, but cheap-looking.** Hairline borders frame everything: cards, inputs, tabs and icons in boxes. The vertical "warp" hairlines behind the page read as a debug grid. Shadows are absent, or are the default.
- **Typography: one strong voice, no hierarchy.** The Kufam headline is the only confident text.
  - Everything else is small grey Zain: 12–14 px labels such as «اللي دفعه كل واحد.», «أسماء المثال: شباب | بنات», helper lines and the tools' blurbs.
  - Kufam's Latin is quirky (the curled W of "We pool it together"). It looks amateurish in the English headline.
  - The «GATTA» spaced capitals beside the Arabic wordmark add noise and make the header look like a generic logo lockup.
- **Motion: tidy, but mechanical.**
  - Things slide and stop. Nothing anticipates, overshoots or settles.
  - The dallah rotates about a fixed pin, as if it weighs nothing. It does not lift first, and it does not ease back down.
  - The stream is a straight line that appears and disappears. It doesn't start strong, thin out or end with a drip.
  - Each cup fills as a flat rectangle, with no surface and no ripple.
  - The dallah never empties, so the pour does not show *the pot being shared*.
- **Details: unfinished.**
  - The empty states show a giant «0», which reads like a counter that failed to load.
  - Most icons are line drawings in bordered squares, the stock look.
  - The «خالصين» moment, the emotional payoff of the app, is a small flat band with two empty cups.

## Screen by screen

### Intro
- **I1:** Flat teal strokes on flat paper, with no texture and no light (F1, F3).
- **I2:** The vertical hairlines make a grid backdrop, a cliché.
- **I3:** It lands the wordmark at 34 px on a phone and 40 px on a desktop. That is small for a brand that has just held the whole screen. Round 5 asks for 38 and 48 px.
- **I4:** The coffee and the Sadu band never appear in it. It doesn't foreshadow the hero.

### Header
- **N1:** The wordmark is small, and the «GATTA» spaced label next to it on wide screens is noise.
- **N2:** The controls (EN, theme, «حساب جديد», «دخول») mix plain text, an icon and an outlined box. They look unrelated, and «دخول» looks like a default outline button.
- **N3:** `scroll-padding-top` is a fixed 80 px. It isn't tied to the header's real height, so a focused field can still end up close to the header, or under it (WCAG 2.4.11).

### Hero
- **H1:** There is no dallah and no real loom on the first screen (F2).
- **H2:** The bars are 12 px tall and too small for their Sadu pattern to read as wool. They look like a striped progress bar.
- **H3:** On a desktop, the names and the numbers sit at opposite ends of a wide row.
- **H4:** «أسماء المثال: شباب | بنات» looks like metadata. Visitors won't find it, or won't know what it does.
- **H5:** The default example uses names, «أنت، نور، جود، ريان». Round 5 asks for «أنت، الثاني، الثالث، الرابع» until the visitor picks «شباب» or «بنات».
- **H6:** The lede is small and grey, and the calls to action are small: a short teal block and an underlined link. On a phone they sit near the fold, so the page doesn't invite a tap.
- **H7:** In English, Kufam's Latin forms weaken the headline.
- **H8:** Nothing in the hero has depth. Its only "texture" is a hairline grid.

### How it works (the story)
- **S1:** Three columns of paragraphs that repeat the numbers. It reads like documentation: nothing moves, and nothing is shown.
- **S2:** The steps don't echo the hero's objects (threads gathering, the dallah pouring), so the story and the hero feel like two different sites.

### Quick calculator (home and dashboard)
- **C1:** The dallah is a thin 2 px gold outline, about 80 px tall on a phone. It reads as clip-art (F1).
- **C2:** It doesn't empty as it pours, so the total isn't visibly shared out.
- **C3:** The physics is wrong:
  - It doesn't lift before tilting, and its tilt doesn't grow as it empties.
  - The stream has no shape.
  - The cups fill as flat rectangles.
- **C4:** The labels under the cups are tiny. Above eight people, «+N» is easy to miss.
- **C5:** The result card is solid: a big number above a long table with hairlines. But the table's rows are all the same weight.
- **C6:** In the light theme, the people stepper sits half under the sticky header once the pour is centred. axe flags it as a target that is partly hidden (round 4.1 counted 3 of these).

### Guest tools (budget, list, wheel, IOU)
- **T1:** Four identical feature cards, each a line icon in a bordered square, a title and a line of text. Generic.

### Sign in and create account
- **A1:** The left panel is a wordmark with a tagline floating on empty cream. It looks like a placeholder.
- **A2:** The form is correct but default: small labels, flat inputs, and a tab switch from a UI kit. «جرّب الحساب التجريبي» is styled like an input, not like an inviting shortcut.

### Dashboard
- **D1:** A sea of near-identical cards with thin borders and small text. The groups and the calculator sidebar weigh the same, so the eye has nowhere to land.
- **D2:** The empty state's giant «0» looks broken.
- **D3:** The group cards' figures («لك / عليك») don't stand out from their labels. The most important number on each card is the same size as the meta text.

### Group page
- **G1:** The header is plain: the name, a member count and buttons. The group doesn't feel like *a gathering*.
- **G2:** On a phone, the tabs are cut at the screen edge. They scroll, but nothing hints at it.
- **G3:** The ledger and the balances are flat rows. They work, but the money (the gold) and the people (the dyes) don't carry the colour.

### «خالصين» (everyone is square)
- **K1:** It is the payoff of the whole app, yet it is a small flat band with two empty cups. It is easy to miss and doesn't feel like a moment.

### Dialogs (expense, settle-up, member, poll, IOU …)
- **M1:** They are consistent and clear, but plain: hairline inputs, and a flat card on a dark veil.

### 404
- **E1:** A huge «404» in Zain, the line «القطّة فاضية…», and a button. Clear and witty, but bare: it could be any site's 404.

### Loading
- **L1:** The skeleton bars are fine. Keep them calm.

## What already works (keep)

- **The concept and the words:** «نجمع القطّة سوا، ونقسمها بالعدل.», «قطّتك», «خالصين», the voice rules.
- **The wordmark and the app mark:** unchanged by the brief.
- **The behaviour:**
  - The calculator's maths, the wheel's fair pick, sign-in, groups, balances, settle-up and the API: all tested (89 tests).
  - Accessibility: keyboard, reduced motion, contrast pairs tested, axe clean in dark mode.
  - Speed: Lighthouse on a phone, first visit 96, then 100; layout shift 0; 58–60 fps.
- **The discipline:**
  - Only transform and opacity animate.
  - No sound, no blur, nothing that hijacks scrolling.
  - Fonts are self-hosted.

## The list to fix, in order

**Must fix for the "wow" (first five seconds)**
1. A cinematic opening (F3, I1–I4): a textured, lit stage. The threads weave the band, and that hands over to the hero without a cut.
2. A hero with a real focal point (F2, F5, H1, H2, H8). The loom and a brass dallah are the stars. The headline is big and expressive, and the layout is composed for the phone *and* the wide screen.
3. Materials and light (F1, F4): wool on the threads, a paper grain, brass on the dallah, soft shadows, and a rich but restrained palette with real teal, gold, deep Sadu red, cream and charcoal.
4. Motion with weight (the jury's motion notes, C3): anticipation, follow-through and settling, a pour that empties the dallah, and a stream that thins and drips.

**Must fix for elegance everywhere**
5. Typography (H7, the jury's notes):
   - Choose the faces again (at most two, self-hosted).
   - Build a real hierarchy, and stop the walls of small grey text.
   - Fix the Latin headline.
6. The dallah (C1–C4): a realistic one with a coffee window, its level falling per cup, and its tilt growing as it empties.
7. «خالصين» (K1): a real moment.
8. Inside the app (D1–D3, G1–G3, T1, A1–A2, M1, E1):
   - refined cards with a clear figure hierarchy;
   - empty states without the giant «0»;
   - a group header that feels like a gathering;
   - a hint that the tabs scroll;
   - a sign-in panel that is not a placeholder;
   - a 404 with character.

**Pending items (from the brief)**
9. The default example without names, «أنت، الثاني، الثالث، الرابع» (H5).
10. The wordmark at 48 px on a desktop and 38 px on a phone, a link home on every screen, with the intro landing exactly on it (I3, N1).
11. `scroll-padding-top` from the real header height plus a gap (N3, C6). axe must find 0 issues.
12. Round 4.1's seven open points, each settled and logged.

## Judged after round 5

The same first visit as at the top, on the final build: a phone (390 × 844) and your laptop's window (1280 × 665, with Windows' scrollbars), in Arabic and the light theme. DECISIONS.md (round 5, "The wow test") has the three rounds of filming. This is the last one.

### The first five seconds, again

**Phone (390 × 844), Arabic, light theme, a first visit**

| Time | What the visitor sees |
| --- | --- |
| 0.0–0.2 s | The night wall, already lit by the lamp, with a fine grain. |
| 0.2–1.3 s | Seven rows are woven across, a teal thread at a time, and «قطّة» appears row by row. |
| 1.4–2.1 s | The word flies to the header and lands on its wordmark (38 px). Under it the room comes up: the lamp, the Sadu band woven in strip by strip, the brass dallah and four finjans. |
| 1.9–2.6 s | The headline rises, then the lede, the button and the names. The camera settles in on the dallah. |
| 2.8–6.6 s | The dallah lifts with the whole pot (380), tips and pours 95 into each cup. Its level falls in the window, it tips further as it empties, and each cup's «95» rolls in. A last drop, and it goes back to its place as a little steam rises. |

**Laptop (1280 × 665):** the same film, composed for the wide screen. The title runs across the top. The scene is under it, with the dallah 274 px tall in the lamp's pool. The lede and the buttons sit under the band, beside the cups.

**Verdict: an opening, not a template.** Within 5 s the visitor has watched the word being woven, the room light up around a brass dallah, and the first cups poured. The five reasons at the top (F1–F5) are gone.

- **Concept:** the page carries it now: the weave gathers, the pour shares, and the dallah empties into equal cups.
- **Craft:** paper, wool, brass and porcelain under one light. Hairlines stay only where a field needs an edge.
- **Typography:** Kufam 800 leads in Arabic and Zain 800 in English, over Zain for the text. The calculator's labels are a size up.
- **Motion:** it has weight now. The dallah lifts, tips further as it empties, and settles. The stream thins, and the coffee ripples in the cup.
- **Details:** an empty finjan instead of «0», stage cards for the figures that matter, and «خالصين» as a moment.

### Item by item

**Fixed** means the problem is gone. **Partly** means it is better but still there; the reason follows. **Kept** means I left it as it was, on purpose.

| Item | Now | Where |
| --- | --- | --- |
| F1 No material, light or depth | **Fixed.** Paper grain, wool ribs with a drape, brass, porcelain, and one lamp with soft shadows. | V4 |
| F2 The stars are missing | **Fixed.** The dallah and the band are the first screen: on your laptop the dallah is 274 px tall (round 4.1's drawing: about 80 px). | V1, V2 |
| F3 The intro is a loading animation | **Fixed.** The intro weaves on the hero's own lit wall, and the hero's film starts as the word lands: one film, no cut. | V3 |
| F4 Mono-teal | **Fixed.** Teal, Sadu red, gold and cream on charcoal, with room to be rich. | V1, V15 |
| F5 Weak on wide screens | **Fixed.** The title runs across the top, the scene is as big as the screen allows, and the lamp's pool leads the eye to the dallah. | V2, wow test round 1 |
| I1 Flat strokes on flat paper | **Fixed.** The wall is lit and grained from the first frame. | V3, wow test round 1 |
| I2 The grid of hairlines | **Fixed.** Gone. | V3 |
| I3 The word lands small | **Fixed.** It lands at 48 px on a desktop and 38 px on a phone, within 0.05 px of the header's word. | V12 |
| I4 No coffee, no band | **Fixed.** The intro is the hero's first shot: the same wall and lamp, then the band and the dallah as the word lands. | V3 |
| N1 Small word, «GATTA» beside it | **Fixed.** 48/38 px, and «GATTA» is only on the sign-in card. | V12 |
| N2 Unrelated controls | **Partly.** «دخول»'s outline is now the fields' edge, quieter still on the stage. The controls are still of three kinds (a teal word, an outline, two quiet icons). I kept them as the order of importance: make an account, log in, then the language and the theme. | V10, V15 |
| N3 A fixed scroll padding | **Fixed.** The header's real height plus 16 px. | V13 |
| H1 No dallah, no loom | **Fixed.** | V1 |
| H2 The bars read as a progress bar | **Fixed.** The band is wide wool across the wall, its motif ribbed and draped. | V4 |
| H3 Names far from their numbers | **Fixed.** Each name and its share are under its cup. | V2, V7 |
| H4 «شباب \| بنات» looks like metadata | **Fixed.** It is a two-part switch with 44 px buttons. On a desktop it sits under the cups it renames, and on a phone at the foot of the first screen. | V11 |
| H5 Names in the default example | **Fixed.** «أنت، الثاني، الثالث، الرابع». | V11 |
| H6 A small lede and small buttons | **Fixed.** The main button is 56 px tall with a soft teal shadow, and on a phone the title, the whole scene, the lede and the button are on the first screen. The lede keeps its size (18 to 22 px), but in light ink on the night it no longer reads as small grey text. | V2 |
| H7 Kufam's Latin in English | **Fixed.** Zain 800 for the English headings. | V5 |
| H8 No depth in the hero | **Fixed.** | V4 |
| S1, S2 The story reads like documentation | **Fixed.** Three sheets, each with a drawing in the hero's objects. | V10 |
| C1 A clip-art dallah | **Fixed.** The brass dallah with its window. | V7 |
| C2 It doesn't empty | **Fixed.** The level falls cup by cup, to the dregs. | V7 |
| C3 Wrong physics | **Fixed.** It lifts, tips further as it empties, the stream thins and drips, and each cup fills with a ripple. | V6, V7 |
| C4 Tiny labels, an easy-to-miss «+N» | **Fixed.** «قطّته» over each share, a size up, and «+N» above eight. | V7, V10 |
| C5 The answer's rows weigh the same | **Kept.** Seen again, the rows already step: quiet labels, bold figures, and each one's total in teal. Round 5 put the dallah over them instead of redrawing the table. | — |
| C6 The stepper under the header | **Fixed.** A control the browser scrolls to, or one in focus, stops 16 px under the header. | V13 |
| T1 Four identical feature cards | **Fixed.** Paper cards, each icon on a round plate, with an arrow that nudges towards the tool. | V10 |
| A1 The placeholder panel | **Fixed.** A corner of the night majlis beside the form. | V10 |
| A2 A default form | **Fixed.** The demo account is an invitation, not a row that looks like a field. | V10 |
| D1 A sea of equal cards | **Fixed.** Your balance is the one stage card on the dashboard. | V9 |
| D2 The giant «0» | **Fixed.** An empty finjan instead. | V10 |
| D3 Figures as small as their labels | **Fixed.** «لك» or «عليك» over a bigger figure with a lighter currency. | V9, V10 |
| G1 A plain group header | **Fixed.** A stage card: the name, the total in gold, and the group's people as a row of initials. | V9 |
| G2 The tabs cut at the edge | **Kept.** They already fade at the edge that scrolls. | V10 |
| G3 Flat ledger rows | **Partly.** The pot is gold, and a transfer you confirm takes its row's colour. The rows themselves stay on calm paper, as the working screens should. | V9, V10 |
| K1 A small «خالصين» | **Fixed.** A corner of the majlis: the band, an empty finjan for each member and the word bigger, about 2 s the first time. | V8 |
| M1 Plain dialogs | **Fixed.** A sheet of the same paper, set down with a little weight, with the amount as the form's big figure. | V10 |
| E1 A bare 404 | **Fixed.** The dallah tipped over an empty finjan, a last drop and nothing after it. | V10 |
| L1 The skeleton bars | **Kept.** | — |

### Still open

- **N2 and G3 (partly), C5 (kept):** the reasons are in the table above.
- **A brand-new browser's first visit.** In a fresh browser profile, as Lighthouse uses, the screen can hold still for about half a second at the start of the intro. The graphics card is preparing the scene's drawings, and the weaving's first rows then appear at once instead of sliding in. A browser that has drawn the page once doesn't do this, and it doesn't cost the Lighthouse score (measured with the scene left out). DECISIONS.md (round 5, Numbers, and Not sure, point 9) says what I tried and what would fix it.
- **A night first screen for a light-theme visitor** (DECISIONS.md, V1, and Not sure, point 1).
