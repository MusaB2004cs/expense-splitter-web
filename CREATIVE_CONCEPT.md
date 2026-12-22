# Gatta · قطّة: creative concept

This is Phase 2 of the redesign: the proposal, written before any site code changed. Work is on branch `creative-redesign`.

**Decision (18 Dec 2026): B «سفرة القطّة», with A's living box and C's Sadu details** (the recommendation in section 7).
- Both open questions use my defaults (section 8): site CSS may fade the intro's overlay, and compression waited for the host. The host runs Apache, so `.htaccess` now does it.
- Order of work: first the loading fixes, as their own commit and measured with real Lighthouse before and after; then Phases 3 to 5. There is a review checkpoint after Phase 4 steps 1 and 2 (hero, hand-off and scroll story).

- **Sketches:** open [`concept/index.html`](concept/index.html), the concept board.
  - Each direction has its own page with the hero, its frame zero (add `?f0` to the URL) and one signature moment you can replay. The pages also have a dark mode toggle.
  - The sketches are rough HTML and SVG. They reuse the intro's own box, coin, note and Sadu band.
- **Audit, with every number:** [`concept/AUDIT.md`](concept/AUDIT.md).
- `CREATIVE_CONCEPT.md` and the `concept/` folder are design files. They are not part of the site and should not be uploaded with it.

---

## 1. What the audit found

| Lab, Lighthouse throttling (not official scores) | FCP | LCP | CLS | TBT | Est. Performance |
|---|---|---|---|---|---|
| Mobile, first visit (what Lighthouse measures) | 4.9 s | 4.9 s | 0 | 0 ms | **63–73** |
| Mobile, intro already seen | 2.7 s | 3.2 s | 0.003 | 12 ms | 79–89 |
| Desktop, first visit | 1.5 s | 5.4 s | 0.011 | 0 ms | 62–72 |
| Desktop, intro already seen | 0.74 s | 1.24 s | 0.028 | 0 ms | 87–97 |

Measured in Chrome 159 with Lighthouse's own throttling settings, median of 3 runs, served locally without compression. The score is a range because Speed Index wasn't measured. The official Lighthouse runs are in [`concept/qa/lighthouse.md`](concept/qa/lighthouse.md).

**Three problems to fix, whichever direction wins:**

1. **First paint.** A first-time phone visitor sees about 4.4 s of blank page, then the 3.8 s intro, and the page itself only at about 8.5 s.
   - The causes are render-blocking font and style requests, a parser-blocking `app.js`, and the page being hidden until the intro mounts.
2. **The hand-off is a cut.** The intro ends on a teal box, a Baloo wordmark and warm cream. Then a page with a different logo, font, palette and layout appears.
3. **The brand stops at the intro.**
   - The Sadu band, the coin, the note, coral and gold all live only inside it.
   - The site drifted to its own palette: paper `#f4f2ec`, amber `#ee7434`, teal `#0b6b5d`.
   - It also has a second wordmark ("Gatta" in Instrument Serif).

**What feels generic or flat today:**
- Template tool cards.
- A plain calculator form.
- A standard tabbed sign-in card.
- A spinner and skeleton for loading.
- Empty states that reuse the logo.
- No 404: unknown links fall back silently.
- Motion only plays on entrance, with nothing responding to scroll or touch.
- No sound or haptics.
- A dark mode that recolours rather than having its own mood.

**What to keep:**
- Tabular digits.
- Transform/opacity-only motion and reduced-motion handling.
- AA contrast.
- RTL-first layout and real labels.
- The receipt and ticket paper trail, as a supporting motif.

---

## 2. The shared foundation (all three directions)

### 2.1 The hand-off contract: frame zero is the intro's last frame

| The intro's last frame (unchanged) | Frame zero of the new hero |
|---|---|
| ![intro](concept/before/intro-final-1280.jpg) | ![frame zero](concept/previews/f0-1280.jpg) |

1. **The page background is the intro's own glow.**
   - Light: `radial-gradient(circle at 50% 42%, #FFE9CC, #FFF7EC 68%)`. Dark: `#123430 → #0A1614`.
   - Until the intro mounts, the visitor sees the intro's first frame instead of a blank grey page.
2. **The hero is painted under the intro from the start, not hidden.** Its first state is exactly the intro's last frame:
   - the same box at the same size and position;
   - «قطّة / GATTA» in Baloo Bhaijaan 2 in the same place.

   In the sketches, the box and the wordmark match the intro's measured last frame to about 1 px at 360×800, and vertically at 1280×800. The 7 px sideways difference at 1280 is the scrollbar (see the note below).
3. **When the intro starts its own exit, site CSS fades the whole overlay** (`#gatta-intro`, opacity only).
   - The exit starts at 3.5 s (`gtk-handoffOut`), or as soon as the visitor skips (`gtk-skip`). Both show up as `animationstart` events the site can listen for.
   - The intro's box and the hero's box cross-fade in place, so nothing jumps.
   - `gatta-intro.js` is not edited. The site only listens to its events and styles its outer element.
4. **Each direction then continues the camera move its own way.**
   - A: the box comes alive.
   - B: the box lands on a table.
   - C: a Sadu band weaves out from under it.
5. **Fallback with zero intrusion,** if you'd rather the site never style the overlay:
   - Wait for `gatta-intro:end`.
   - Because frame zero equals the intro's last frame, the only visible change is a 300 ms dip to the same background. That is still far better than today's cut.
6. **Return visits and reduced motion:**
   - Return visits paint frame zero immediately and play the continuation once (≤ 900 ms).
   - With reduced motion, the intro plays its own 1.6 s calm version, then the hero appears settled with a 200 ms fade and no camera move.

**Scrollbar.** The intro locks scrolling, which hides the scrollbar, while the page has one. That moves the page's centre line by about 7 px, and it is the same layout shift the audit found. `scrollbar-gutter: stable` keeps both on one centre line; to be verified in Phase 4.

### 2.2 Performance architecture

**Targets (Lighthouse mobile):**

| Metric | Target | Budget |
|---|---|---|
| Performance | ≥ 90 | ≥ 90 |
| LCP | ≤ 2.0 s | 2.5 s |
| CLS | ≤ 0.02 | 0.1 |
| TBT | ≤ 100 ms | — |
| INP | ≤ 150 ms | 200 ms |

**How:**
- **Fonts, self-hosted as woff2 subsets:**
  - Tajawal 400/500/700/800;
  - Baloo Bhaijaan 2 800 (display subset);
  - Plex Sans Arabic digits (tabular).

  The two fonts used above the fold are preloaded. Tajawal 300 (unused), Tajawal 900 and Instrument Serif are dropped. Fallback fonts get metric overrides so the swap doesn't shift text.
- **CSS:** the hero's critical CSS is inlined (about 12 KB), and the rest loads without blocking the first paint.
- **JavaScript:**
  - `app.js` becomes `defer`, with execution order kept.
  - Each scene is a small module that loads when it comes near the viewport.
  - There is no animation library. The whole motion system stays at or under 25 KB gzipped.
- **The hero is inline SVG** (the box is about 3 KB), so there are no hero images to wait for.
- **Scroll effects** use CSS scroll-driven animations (`animation-timeline: view()`), which run off the main thread.
  - Where they aren't supported, an IntersectionObserver plays each scene once.
  - Off-screen scenes pause, and sections below the fold use `content-visibility: auto` with reserved sizes.
- **Only `transform`, `opacity` and SVG `stroke-dashoffset` animate.**
  - Springs are precomputed CSS `linear()` curves: no per-frame JavaScript.
  - Coins ride arcs on keyframes sampled from the path, which are still only transforms.
- **Layout shift:** `scrollbar-gutter: stable`, and reserved space for the calculator and tool cards that JS renders today.
- **Compression and caching:** Brotli or gzip plus long caching for versioned files, through `.htaccess` (the host runs Apache; see `DEPLOY.md`).

**Why the intro can stay.** Suppose FCP is 1.6 s, LCP 2.0 s, TBT about 0 and CLS about 0. Lighthouse's own scoring curves then give a mobile Performance score of **91 to 98**, even if the intro keeps Speed Index as high as 8 s.

**LCP during the intro.** The hero is painted under the overlay, and Chrome's LCP doesn't take occlusion into account (to be verified in Phase 4). If it does, LCP is the intro's own banknote, which paints when the intro starts: about 1.5 s once loading is fixed.

### 2.3 One brand system: the intro is the source of truth

| Role | Light | Dark | Use |
|---|---|---|---|
| Paper | `#FFF7EC`, glow `#FFE9CC` | `#0A1614`, glow `#123430` | page |
| Ink | `#123B37` (11.6:1) | `#EAFBF8` (17.3:1) | text |
| Muted | `#5C6B68` (5.3:1) | `#9DB8B3` (8.7:1) | secondary text |
| Teal, box | `#0EA99A` | `#0D9488` | the box and decoration only (2.8:1: never text on paper) |
| Teal, primary | `#08806F` (white text 4.85:1) | `#34E4CE` (dark text 11.5:1) | primary actions |
| Teal, text | `#077566` (5.3:1) | `#34E4CE` | links, "owed to you" |
| Coral | `#FF6A45` / `#E85430` (3.4:1, marks) | `#FF9B78` (9.0:1) | "you owe" marks |
| Coral, text | `#B8401F` (5.2:1) | `#FF9B78` | "you owe" amounts |
| Gold | `#FFE3A3` / `#FFB347` / `#E07A2C` | same | coins, arcs, glow; never text on paper |
| Gold, text | `#9A5414` (5.4:1) | `#FFB347` (10.4:1) | rare accents |
| Sadu | cream `#F4ECD8`, rule `#063F39`, triangle `#0EA99A`, heart `#E0A63A` | muted wool tones | bands only |

- **Colour roles:** coral replaces today's amber for "you owe". Red stays for errors only.
- **Type:**
  - **Baloo Bhaijaan 2** 800 for the wordmark and display headings.
  - **Tajawal** for everything else.
  - **Plex Sans Arabic digits** for every number.
  - No letter-spacing on Arabic. Instrument Serif is retired.
- **Never:** cats, camels or palms, emoji, glassmorphism, or generic gradients. Gradients appear only where the intro has them: box shading, coin metal and the background glow.

### 2.4 Sound and haptics

> **Round 2:** replaced by a single welcome sound with the intro, and no switch. See "Sound" in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). What follows is the round 1 plan.

- **The toggle:** one header button, «الصوت» (`aria-pressed`). It is off by default and the choice is remembered in localStorage (`gatta_sound`).
- **Sounds** are synthesized with WebAudio, so there are no audio files and the code is about 2 KB. Nothing is created until the visitor turns sound on.
- **Haptics** use `navigator.vibrate`, only with the toggle on and on devices that support it (Android; iOS has no vibrate API). Patterns are 8 to 15 ms.
- **Every sound has a visual twin.** Nothing depends on hearing it.

### 2.5 Accessibility and the calm version

- **Decoration vs. content:** decorative scenes are `aria-hidden`. The content is real text, labels, buttons and `aria-live` numbers, and the page reads completely with animation off.
- **Reduced motion is a designed version, not an absence:**
  - final states and 200 ms fades;
  - no scrubbing, no parallax, no travelling coins;
  - Easter eggs shrink to a single coin.
- **No scroll-jacking:** nothing is pinned longer than its own content and nothing snaps. Only the intro locks scrolling.
- **Targets, focus and contrast:** 44 px touch targets, visible focus, 4.5:1 for text and 3:1 for marks.
- **Direction:** RTL first, using logical properties. LTR mirrors correctly: arcs, transfer arrows and the odometer follow `dir`.

---

## 3. Direction A: «القطّة الحيّة», The Living Pot

> **Big idea: the box from the intro never leaves. It's your group's pot, and the whole site is what goes in and comes out of it.**

| Hero | Signature moment: the pour |
|---|---|
| ![A hero](concept/previews/a-hero-1280.jpg) | ![A moment](concept/previews/a-moment-1280.jpg) |

**Feeling.** Warm, generous, a little playful: the moment everyone drops their share in and someone says «يلا، خلّصنا».

**Hero.**
- The box stays exactly where the intro left it.
- After the cross-fade:
  - two or three coins hop inside it and one gold coin floats above with a soft glow;
  - the friends' shares (ريم 240, نواف 80, سارة 60) fly in along dotted gold arcs;
  - the header and the line «كل واحد يحط اللي عليه في القطّة… والباقي علينا.» fade up.
- On scroll, the box docks: into the header on phones, or as a quiet sticky companion on wide screens.

```
+----------------------------------------------------------+
| [Log in] [sound: off] [night] [EN]                       |
|                          (o)   <- one coin floats        |
|  (Reem 240) .  .       o    o  <- coins hop in the box   |
|                  .   ________     .  (Nawaf 80)          |
|                    /  coins   \ .                        |
|                   /____________\    (Sarah 60)           |
|                   |  THE  BOX  |   <- the intro's box,   |
|                   |____________|      same place, size   |
|                        qatta / GATTA  <- intro wordmark  |
|         tagline  [Calculate now]  [New account]          |
+----------------------------------------------------------+
```

**Signature moments.**
1. **The pour** (calculator), sketched:
   - Typing the bill drops coins into the box: one per ~50 SAR, 12 at most.
   - Adding people makes coins hop out into one pile per person.
   - The per-person amount rolls on an odometer.
   - The real form and an `aria-live` result stay underneath.
2. **Coins follow the story.** Three short sections show a coin taking a different path: paying in, getting paid back, settling between two people. The arcs are triggered by scroll, not scrubbed.
3. **«خالصين», the lid closes.** When a group reaches zero, the four flaps fold shut and a tape with «خالص» stamps across.
4. **Coin rain.** Tapping the hero box five times rains coins for 1.6 s on one canvas layer. With reduced motion, a single coin pops instead.
5. **The empty pot.** Empty states and the 404 show the open, empty box: «القطّة فاضية… الصفحة اللي تدورها مو هنا».

**Motion language.** Physical and springy.

| Element | Timing and easing |
|---|---|
| Coins | soft spring (damping 0.62, about 800 ms) |
| UI | firm spring (damping 0.8, about 480 ms) |
| Falls | gravity ease-in, 420 ms, with a 120 ms squash on landing |
| Staggers | 35–70 ms |

- Arcs are two nested transforms (linear sideways, gravity downward), not motion paths.
- The only loop is a slow 6 s "breath" on the floating coin, and it pauses off-screen.

**Type and colour.** Baloo, big and round, for headings. Teal and gold dominate, and coral is kept for "you owe". At night it is the same box under one warm pendant light.

**Sound and haptics.**
- A coin "tink" (two sine partials, 80 ms decay) for each landing, rate-limited.
- A low "thup" (120 Hz, 140 ms) when the lid closes.
- Vibration: 8 ms per landing burst, 10/30/10 ms on the lid.

**Risks and how they're handled.**

| Risk | Mitigation |
|---|---|
| It can feel like a toy, or get repetitive | At most 12 coins move at once, each scene plays once per visit, and it's quieter inside the app. |
| The companion box crowds small screens | It docks into the header below 1024 px. |
| Many moving nodes on low-end phones | Recycled nodes, transforms only, and the rain is one canvas created on demand. |
| It explains paying in well, but settling up less clearly than B | — |

**Performance.** The hero adds about 3 KB of SVG, the pour uses at most 12 nodes, and there is no library.

---

## 4. Direction B: «سفرة القطّة», The Table, in three acts

> **Big idea: every split is a table. We gather, we count, we settle, and the box from the intro lands in the middle of it.**

| Hero | Signature moment: three acts |
|---|---|
| ![B hero](concept/previews/b-hero-1280.jpg) | ![B moment](concept/previews/b-moment-1280.jpg) |

**Feeling.** The warmth and fairness of friends around one سفرة: calm, clear, a little ceremonial.

**Hero.** The intro's camera keeps pulling back:
- the box shrinks to 60% and lands on a round table that fades in under it;
- the table has a Sadu runner with fringed ends;
- four seats appear with initials and coin stacks, and the stacks are uneven because ريم paid most;
- a dashed «+ أضف» seat invites more people;
- the wordmark flies into the header (a FLIP, transform only);
- the heading is «نجمع، نحسب، ونسوّي.» with the subline «قطّة تقسم مصاريف الطلعة بينكم بالعدل… ومحد يدفع أكثر من حقّه.».

```
+----------------------------------------------------------+
| [Log in] [sound: off] [night] [EN]       qatta GATTA  <--+-- wordmark flew here
|            (S)                         (N)               |
|      .-------------------------------------------.      |
|  (F)    ~~ Sadu runner ~~ [ BOX ] ~~~~     stack (R)     |  <- the box landed (60%)
|      '-------------------------------------------'      |
|                        (+ add)                           |
|                  We pool, we count, we settle.           |
|         tagline  [Calculate now]  [New account]          |
+----------------------------------------------------------+
```

**The scroll story** is three sections. The scene follows the visitor's own scrolling, without pinning or snapping.

| Act | What happens |
|---|---|
| «نجمع», we pool | Coins arc from what each person paid into the box, and the total (380.00) rolls above it. |
| «نحسب», we count | Thin gold arcs fan out from the box to each seat with the fair share (380 ÷ 4 = 95.00). Each seat takes its state colour: teal is owed, coral owes. |
| «نسوّي», we settle | The fewest possible transfers draw between seats (فهد 95, سارة 35, نواف 15 → ريم). When the last one lands, the stacks level out and «خالصين» is stamped on the table. |

The same four friends and the same 380 SAR dinner run through the whole site, from the hero to the calculator to the stamp.

**Signature moments.**
1. **The landing:** the hand-off continuation above.
2. **Three acts at one table,** with golden arcs and the «خالصين» stamp. This one is sketched.
   - The act titles' dots drop into place like the intro's wordmark dots. These three words only, drawn as SVG lettering.
3. **The table calculator:**
   - seats equal the number of people (2–12), and stack height follows each share;
   - arcs redraw on every change and the per-person amount rolls on an odometer;
   - the form stays a real form and the result is `aria-live`.
4. **«خالصين» in the app:**
   - a group is a table, members are seats and balances are stacks;
   - when a group reaches zero, the stacks level out and the stamp presses in, once per group.
5. **Sadu as the thread** (borrowed from C):
   - the runner becomes the loading indicator, weaving across;
   - focus rings get a woven detail;
   - section dividers weave in as they scroll into view.

**Easter eggs.** Coin rain from the box after five taps. The 404 is an empty table with an empty box: «القطّة فاضية… الصفحة اللي تدورها مو هنا».

**Motion language.** Ceremonial and precise.
- Arcs draw in 600–750 ms on `cubic-bezier(.2,.7,.2,1)`.
- Coins ride the arcs and land with the soft spring.
- Odometer digits roll in 500 ms, 30 ms apart, in reading order.
- Acts scrub with the scroll.
- Four durations cover everything: 120 / 240 / 480 / 720 ms.

**Type and colour.**
- Baloo for the act titles.
- Colour roles: teal is the pot, the table and primary actions; gold is money moving; coral is "owes"; teal text is "owed".
- At night, «ليل المجلس»: teal-black, one warm lamp over the table, and the Sadu in muted wool tones (see the dark previews on the board).

**Sound and haptics.**
- A wooden "tok" when a coin lands on the table (a short filtered noise plus 900 Hz).
- A "tink" in the box.
- A stamp "thud" (110 Hz, 160 ms) with a 12/40/12 ms vibration.
- The odometer is silent.

**Risks and how they're handled.**

| Risk | Mitigation |
|---|---|
| The most work of the three | One table component is reused everywhere: hero, acts, calculator, group screen and 404. |
| Many people at 360 px | Beyond 6 people, seats become dots with a count. The numbers always live in text. |
| Scroll scenes can feel like scroll-jacking | Each act scrubs only within its own section, with no pinning beyond its content height and no snapping. |
| The tone must stay contemporary | No props (no dallah, no palms): only the table, the people and the runner. |
| Browsers without scroll-driven animations | An IntersectionObserver plays each act once. |

**Performance.** Each act has at most 60 animated SVG nodes, and only composited properties change. Scenes start when they come near the viewport, and `content-visibility: auto` applies below the fold.

---

## 5. Direction C: «سدو», The Woven Ledger

> **Big idea: every share is a thread. When the group is settled, the pattern closes.**

| Hero | Signature moment: the pattern closes |
|---|---|
| ![C hero](concept/previews/c-hero-1280.jpg) | ![C moment](concept/previews/c-moment-1280.jpg) |

**Feeling.** Crafted, calm, proud: heritage in a modern, editorial frame. Quiet confidence rather than play.

**Hero.**
- The box stays in place.
- The banknote's Sadu border, scaled up, weaves outward from under it to both edges of the screen, a column at a time like a loom, and the box stands on it.
- A thin woven strip crowns the page.
- The line is «كل واحد خيط في القطّة، ولما تتسوّون تكتمل النقشة.».

```
+----------------------------------------------------------+
|/\/\/\/\/\/\/\/\/\/\/\/ thin Sadu strip /\/\/\/\/\/\/\/\/\/|
| [Log in] [sound: off] [night] [EN]                       |
|                     ______________                       |
|                    /  coins+notes \   <- the intro's box  |
|                   |    THE  BOX    |                     |
|<><><><><><><><><><|________________|><><><><><><><><><><>|  <- the band weaves out
|                       qatta / GATTA                      |     from under the box
|         tagline  [Calculate now]  [New account]          |
+----------------------------------------------------------+
```

**Signature moments.**
1. **The loom.** Bands never just appear: they weave out from the centre with a stepped rhythm. The hero band, every divider, and progress bars all behave this way.
2. **A thread for each person.** Each member gets a thread colour, and a debt is a gap in the pattern: a dashed, open diamond.
3. **The pattern closes.** This one is sketched.
   - Each paid transfer draws its thread up and fills its diamond in four stitches.
   - The last stitch lights the gold hearts (the gold diamond from the banknote's border), and «خالصين» appears.
4. **Woven UI:**
   - the 6-box code fills like stitches;
   - loading is a shuttle crossing a band;
   - focus rings are a stitched outline.
5. **404:** an unravelled thread, with «القطّة فاضية… الصفحة اللي تدورها مو هنا».

**Motion language.** The loom's rhythm: stepped and deliberate.
- `steps()` for weaving: 35 ms per column, 90 ms per stitch.
- Ease-out for settling, with no bounce.
- Sequences of 700–1100 ms.
- The calmest of the three.

**Type and colour.**
- Baloo for the wordmark only, and Tajawal at generous sizes for an editorial feel.
- The palette is the note's own: cream, deep teal, teal and gold.
- At night: woven wool on a dark ground.

**Sound and haptics.**
- A soft shuttle "swish" (filtered noise, 120 ms) when a band completes.
- A two-note chime when the pattern closes.
- At most a 6 ms tick per row.

**Risks and how they're handled.**

| Risk | Mitigation |
|---|---|
| Abstraction: "thread = person" needs teaching | Numbers must stay primary. |
| Colour means person here, which competes with colour meaning state (owes / owed) | State moves into words and signs. |
| Cultural accuracy: Sadu has real motifs and meanings | Use them with care and check references; avoid random "ethnic" decoration. |
| Patterns near text hurt reading | Bands never sit behind text, and they stay at or under 24 px tall except in the hero. |
| It reads as "heritage" more than "money" | — |

**Performance.** The cheapest of the three: patterns are tiny SVG tiles, animated with opacity and transforms per column.

---

## 6. Side by side

| | A · Living Pot | B · The Table | C · Sadu |
|---|---|---|---|
| Explains the product | paying in | all of it: pool → count → settle | in the abstract |
| Feeling | playful, warm | warm, fair, ceremonial | calm, proud, crafted |
| Hand-off from the intro | the box stays | the box lands on a table | a band weaves from under the box |
| Saudi identity | coin, note | سفرة and Sadu runner | Sadu everywhere |
| Carries into the signed-in app | a pot per group | group = table, members = seats | a thread per person |
| Build effort | medium | high | medium |
| Performance risk | medium (many coins) | medium (scenes) | low |
| Accessibility risk | low | medium (scenes need their text twins) | medium (patterns near text; colour = person) |

---

## 7. Recommendation: B, with A's living box and C's Sadu details

**Why B:**
1. **The story is the product.** «نجمع، نحسب، نسوّي» is what Gatta does, in three words anyone reads in a second.
2. **The intro's box has somewhere to go.** It lands in the middle of a table, so the hand-off becomes a continuation.
3. **The calculator stops being a form.** It's the same table as the hero, with the same friends and the same numbers.
4. **It carries into the app without new metaphors:** group = table, members = seats, balances = stacks, settling = arcs, and «خالصين» as the payoff.
5. **It's Saudi without props.** Friends around a سفرة with a Sadu runner is contemporary, not folkloric.
6. **It stays fast.** SVG and compositor-only motion, scenes loaded lazily, and the numbers in 2.2 still hold.

**What it borrows:**
- From A, the living box: coins settling in the box, the coin rain and the empty-pot 404.
- From C, Sadu as the system's thread: the runner, loading, a focus-ring detail and woven dividers.

**What I'll watch:**
- Build effort: one table component reused everywhere.
- Legibility at 360 px: the table stays readable and roomy. Past a set number of seats the rest fold into one "+N" seat, and names and amounts never overlap. The exact rule is in `DESIGN_SYSTEM.md`.
- Scroll scenes: they stay scroll-linked and are never pinned.

**Also asked for when B was chosen:**
- Signed-in screens use the table motif lightly. Daily use stays fast, and transitions are short (300 ms at most) and skippable.
- The «خالصين» stamp is the emotional peak. It appears only when balances are actually zero, and it has a calm version for reduced motion.
- The hand-off must keep skip (click or Esc), the reduced-motion intro and the once-per-session rule working.

---

## 8. After you choose

1. **Phase 3:** the design system.
   - Tokens (colour, type, space, radius, motion) and a motion system (durations, easings, springs, stagger rules, the reduced-motion map).
   - Shared components, logical properties throughout, and `DESIGN_SYSTEM.md`.
2. **Phase 4,** on `creative-redesign`, with one commit per step:
   1. hero and hand-off;
   2. scroll story;
   3. calculator scene (calculation functions and tests unchanged);
   4. sign-in screens and the 6-box code;
   5. signed-in app screens;
   6. 404, loading and error states.
3. **Phase 5:** QA.
   - Unit tests.
   - Official Lighthouse before and after.
   - Widths 360/390/768/1280/1440, light and dark, RTL and LTR.
   - Reduced motion, keyboard and screen reader.
   - No console errors and no layout shift.

**Open questions: decided, both with my defaults (18 Dec 2026).**
- Can site CSS fade the intro's overlay at the hand-off (no change to `gatta-intro.js`)? **Yes.** Site CSS fades `#gatta-intro` (opacity only) at the hand-off. The zero-intrusion fallback in 2.1 stays as the backup.
- Does the production host for the static site compress files (gzip or brotli)? **Answered: it runs Apache, so `.htaccess` adds both, and long caching for versioned files. `DEPLOY.md` has the checks to run on the host.** Lighthouse is measured both uncompressed and gzipped.

**Held back so far, and why:**

| Idea | Why it's held back |
|---|---|
| Device-tilt parallax on the box | It needs a motion-sensor permission prompt on iOS, and parallax is on the brief's "calm version" list. |
| A coin physics engine (around 80 KB) | Precomputed springs do the job. |
| Recorded sound files | Synthesized sounds are smaller and easy to tune. |
| A WebGL/3D box | The 2D SVG matches the intro and costs about 3 KB. |
| A shareable «خالصين» card for settled groups | It's a new feature, not presentation. |
| Falling dots on every heading | Fonts can't separate the dots, so only 3–5 display words drawn as SVG. |
