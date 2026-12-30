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

This part is filled in by the "wow" test at the end of round 5 (see DECISIONS.md, round 5, "The wow test").
