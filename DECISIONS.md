# Decisions, round 2

Every choice I made on my own during round 2 (started 22 December 2026, while you were asleep), with the alternatives and the reason, so you can check them in one place. The newest entries of each section are at the bottom. Things I could not do are under [Blocked](#blocked).

Branch `creative-redesign`, starting from the tag `redesign-v1` (`d70875f`).

## Check these first

1. **Listen to the welcome sound** (D2, D3). It was made for this site: 1.4 s, two coins, then a plucked string. It plays as the intro's first coin lands, or at the first tap during the intro when the browser blocks sound.
2. **The words** (D1, D14, D39): «القروب» for a group, «القطّة» for the money, imperatives on buttons, no gendered verb next to a name. They touch every screen.
3. **The new mark and the share image** (D6, D7, D12): the «ق» with two gold coins for its dots, on the browser tab and the home-screen icons, and a 1200 × 630 share image in Arabic only.
4. **The wheel** (D21 to D26): the first tab of «فكّنا من الحيرة» everywhere, the winner drawn before anything moves, how it spins, and its result.
5. **Launch settings** (D33, D35): the security headers, with no HTTPS redirect in .htaccess (the host should do it), and the API's mail lines, with Gmail's username and password left empty for you.
6. **Two speed fixes found at the very end** (D43, D44), and one layout shift left inside the intro (under Self-review critiques): only gatta-intro.js could remove it.

## Ground rules I kept

- **Not touched:** `gatta-intro/gatta-intro.js` (its hash is checked before every commit), the Laravel API, the database, the sign-in logic, and how data is fetched or saved.
- **`.env.production`** is in the backend folder (`expense-splitter/`), outside this repository and ignored by its git. The brief asks for its mail lines, so I changed those lines only. No other backend file was changed.
- No merge into `main`, no deploy, no pull request. The branch and the tag `redesign-v2` are pushed at the end.

## Words

**D1. A group is «القروب», the money is «القطّة».**
- Choice: «القروب» for a group of people in the app («قروباتي», «قروب جديد», «صاحب القروب»). «القطّة» for the money pooled and for the brand («في القطّة: 380 ر.س.»). «خالصين» / «خالص» for settled.
- Alternatives: keep «قطّة» for a group, as in round 1; use «مجموعة».
- Why: your brief lists «القروب» as a term. Round 1 used «قطّة» for both the brand and a group, so «قطّاتي» could mean "my groups" or "my pools". «القروب» is what people already call a WhatsApp group, and «مجموعة» sounds like a form. «شلّتك» stays only where a sentence means "your friends", the people, not the thing in the app.

## Sound

**D2. What the welcome sounds like.**
- Choice: 1.4 s, soft (peaks at −7 dB, then fades). Two coins drop into the box, then an oud-like string plucks a rising D, A and the D above, in a small room. Computed from scratch for this site, so it carries no licence.
- Alternatives: a stock sound with a commercial licence; a plain chime; a maqam phrase (for example Hijaz).
- Why: coins say money, the plucked string says home without turning into a cliché, and the open fifth sounds warm without being a jingle. I can't play sound here, so I checked it by numbers (length, level, a smooth fade) and decoded both files in Chrome. **Please listen to it first thing.** It can be swapped by replacing the two files.

**D3. When it plays.**
- Choice: tried as the intro's first coin lands (0.61 s). If the browser refuses, as it does for most first visits, the first tap, click or key during the intro plays it. A tap in the intro's first second means "skip", so there is no sound then. Once the intro is over there are no more tries.
- Alternatives: start it with the intro at 0 s; still play it after a skip at any moment; allow a tap after the intro.
- Why: at 0.61 s the coins on screen and in the sound land together. One second separates someone in a hurry from someone watching. After the intro the sound would surprise people in the middle of the site, which you ruled out.

**D4. Formats: Ogg Vorbis, with MP3 for Safari.**
- Choice: `welcome.ogg` (10 KB) where the browser plays Vorbis, `welcome.mp3` (10 KB) otherwise. 20 KB in all, and only the one the browser needs is fetched.
- Alternatives: Opus (a little smaller, but I'd have had to write the container by hand); MP3 only; WAV (124 KB).
- Why: these are the two you named, and every current browser plays one of them. The MP3 starts 25 ms late (encoder padding), which can't be heard.

**D5. Polite on phones and slow connections.**
- Choice: on iPhones the sound is "ambient" (it obeys the mute switch and doesn't pause the visitor's music). With Save-Data on, it isn't fetched or played.
- Alternatives: the default audio session, which pauses music and ignores the mute switch.
- Why: a welcome shouldn't stop somebody's music or ring in a silent meeting.

## Brand

**D6. The app mark is the «ق» of the wordmark, with its two dots as gold coins.**
- Choice: the «ق» of Baloo Bhaijaan 2 ExtraBold, cream on a teal tile, its dots flat coin gold. No picture at all.
- Alternatives: the box with a coin dropping in; the whole wordmark squeezed into a tile; the letter on ink or cream tiles; a Sadu band across the tile; coins with a rim and a shine.
- Why: one letter is what still reads at 16 px and on a home screen; the box and the whole wordmark turned to mush below 48 px when I tried them. «ق» opens «قطّة», and coins for dots put the money idea into the letter itself. Coins with a rim read as two eyes, a face, which a brand that must never suggest a cat can't risk, so they are flat. Ink tiles vanish on dark wallpapers and cream ones wash out on light ones; teal holds on both. The Sadu band was noise at small sizes.

**D7. A soft shade and a bigger letter on the home-screen icons.**
- Choice: on the home-screen icons the tile is shaded from above (#0D9A86 to #07705F) and the letter fills 68% of it. The favicons stay flat with a 75% letter. The maskable icon keeps the letter at 56% so Android's circle never cuts it.
- Alternatives: flat everywhere with a 63% letter, my first version.
- Why: next to the glossy icons on a real home screen (mocked on the board, light and dark), the flat tile looked dull and its letter small. The shade is the same light from above as on the box, so it still looks like us. It's the one gradient outside the intro's drawings, written into the guidelines as an exception.

**D8. Icons: Lucide, adapted, plus one icon drawn for the wheel.**
- Choice: 33 icons from Lucide 1.95 (ISC licence: free to use and change, notice kept in BRAND_GUIDELINES.md and in the page's sprite), on its 24-px grid with round ends and joins, in one sprite inside the page, plus one wheel icon drawn in the same style. Sizes 16, 20 and 24 px only. The strokes are optically matched: 2.25 at 16 px, 2.1 at 20 px, 2 at 24 px, so every size looks equally heavy.
- Alternatives: draw all 34 from scratch; Phosphor, Tabler or Heroicons; keep round 1's mix.
- Why: round 1 had nine sizes and six stroke widths from different sources. Lucide's shapes are plain and its strokes are round like the Baloo wordmark and the Tajawal text, and it has every symbol the site needs. Drawing 34 from scratch would take hours the screens need, and would come out less even than a set drawn as one. Lucide has no plain wheel (its ferris wheel says "fairground"), so I drew one: four spokes, a rim and a pointer.

**D9. Only icons that point along the line turn round in Arabic.**
- Choice: back, forward, sign out and transfer are mirrored in Arabic. Everything else stays as drawn: the check, the circular arrows, the calculator, share, the eye, the dice.
- Alternatives: mirror every icon; mirror none.
- Why: an arrow that means "back" has to point the way Arabic reads back. A mirrored check mark or calculator just looks wrong.

**D10. Warning is a brown amber, and never shown without its icon.**
- Choice: warning #8F4D11 on light, #FFB347 on dark, with soft tints, from the gold family. Every warning carries the triangle icon and words.
- Alternatives: a separate orange; yellow.
- Why: orange sits too close to coral, which already means "you owe", and yellow fails contrast on the paper. Because the brown is near gold, it never relies on colour alone.

**D11. One type scale for the whole site.**
- Choice: eight steps (12, 14, 16, 18, 20–24, 24–32, 32–44 and 42–67 px), each with its own line height, as tokens. Button text 16 px (14 px on small buttons). Text in fields 16 px.
- Alternatives: keep round 1's 45 different sizes.
- Why: so headings, labels and money look related on every screen. 16 px in fields also stops iPhones from zooming in when a field is tapped.

**D12. The share image is Arabic only, and everything sits in the middle.**
- Choice: 1200 × 630: the lockup, «نجمع، نحسب، ونسوّي.», one line under it, and the box on the table with four seats, centred.
- Alternatives: separate Arabic and English images; the words on the right and the drawing on the left.
- Why: the site opens in Arabic, and one image can't carry two languages without crowding. Some chat apps crop link images to a square in the middle, so everything that matters is in the middle.

**D13. The wheel's colours: three tones, no gold, no coral.**
- Choice: the slices take teal, sand and ink in turn (dark mode: bright teal, deep green, grey-green), each with the text colour that passes AA on it. When the count would put two equal tones side by side, the last slice takes the middle tone.
- Alternatives: a rainbow; the brand's teal, gold and coral.
- Why: gold means money and coral means "you owe", so a wheel stopping on coral would read as a debt. Three tones in turn always keep neighbours apart and look like the rest of the brand.

## Copy

**D14. The words, applied everywhere.**
- Choice: every place that meant a group now says «القروب» («قروباتي», «قروب جديد», «صاحب القروب», «رجوع لقروباتي»); «القطّة» stays where it means the money («القطّة لسه فاضية»، «أضفه للقطّة»، «حط ريال في القطّة») and for the brand («كيف تشتغل قطّة؟»). In English: sentence case everywhere ("New group", not "New Group"), and one pair of words for accounts: "Log in" and "Create account" (round 1 mixed in "Sign in", "Register" and "Create an account"). Arabic: «حساب جديد» and «دخول» on every button.
- Alternatives: keep round 1's mix; "Sign in" in English.
- Why: one thing, one word. "Log in" is what the buttons already said, so it changed the fewest places people see first.

**D15. The budget tool is «حصّتي هالشهر» / "My share this month".**
- Choice: the tool, its button under the calculator («أضفها لحصّتي» / "Add to my share") and its messages use "share". Inside it, one outing's bill is still «قطّة» in Arabic (the money pooled), and a "split" in English.
- Alternatives: «مصاريف قطّاتي هالشهر» / "My Qattat this month", as in round 1.
- Why: «قطّاتي» now reads as "my groups" to nobody, and "Qattat" means nothing to an English reader. The tool shows what your share of everything cost you this month, so it says that.

**D16. The note under the login form stays, reworded.**
- Choice: «مشروع للعرض، فلا تكتب فيه بيانات حقيقية.» / "A portfolio project, so please don't enter real data."
- Alternatives: delete it; keep «مشروع للعرض بس، وكل البيانات فيه وهمية» / "all data is mock".
- Why: it has been there since the first commit, so it is your message, not mine to remove. But "all the data is fake" isn't true once someone signs up, and it read as if the whole site were broken. **If the site goes live as a real product, delete this line** (the key `demoNote` in app.js and its copy in index.html).

**D17. Errors in plain words.**
- Choice: «ما زبطت هالمرة، جرّب مرة ثانية.» / "That didn't work. Try again." for the generic error; English errors lose their "Please" and say what to do ("Enter a group name").
- Alternatives: «صار خطأ» / "Something went wrong. Please try again."
- Why: the voice rules ban «حدث خطأ» and its cousins; a short, friendly sentence that says what to do next is the same voice in both languages.

## Screens

**D18. The account lives in a small menu.**
- Choice: the avatar (and the name, on wide screens) opens a menu with the name, the email and Log out; the theme and language buttons lose their boxes.
- Alternatives: the name and a Log out button in the header row, as in round 1; an icon-only Log out.
- Why: on a phone round 1's header wrapped into two rows, and Log out sat next to buttons used every day. A `<details>` menu needs no ARIA menu roles, works with the keyboard as it is, and closes on Escape, a tap outside, or when focus leaves.

**D19. One teal button a screen.**
- Choice: the screen's main action is the only filled teal button; everything else is a ghost button or a link. In lists the row buttons are ghost; on «مين يحوّل لمين» only the transfer you make is teal; signed in, the dashboard's calculator copy button is ghost (New group is the action); with no groups, New group appears once, in the empty state.
- Alternatives: teal for every "positive" action, as in round 1.
- Why: you asked for one clear primary action per screen, and eight teal buttons on a checklist said nothing about which one mattered.

**D20. The group's tab bar fades at the edge where more tabs wait.**
- Choice: a soft fade (mask) on the side that scrolls, on the start side too once scrolled.
- Alternatives: arrow buttons; two rows of tabs; a select on phones.
- Why: it says "more this way" without adding controls, and the open tab is already scrolled into view.

## Raffle wheel

**D21. The wheel is the first tab of «فكّنا من الحيرة», everywhere.**
- Choice: on the tools page and in every group's tab, two tabs: «العجلة» (open first) and «التصويت» (the polls, with the number open). The choice holds for the visit, so Vote → pick a group lands on that group's polls. «تصويت جديد» shows beside the title only on the Vote tab.
- Alternatives: a fifth tool; the wheel only on the tools page; remembering the tab across visits.
- Why: the brief makes the wheel the tool's default and keeps polls as the second way. One tool with two ways keeps the four-tile grid, and a fresh visit always opens on the wheel.

**D22. The winner is drawn before anything moves.**
- Choice: `crypto.getRandomValues` with rejection sampling (values that would favour the first slices are thrown away), then the rotation that stops inside that slice, at a random point within ±35% of its centre.
- Alternatives: `Math.random()`; letting an eased spin decide where it stops.
- Why: as the brief asks; and a winner decided by the animation would depend on frame timing. The landing is tested (4,000 random spins, 2 to 12 slices).

**D23. Four examples on a first visit.**
- Choice: «مندي، شاورما، برجر، بيتزا» / "Mandi, Shawarma, Burger, Pizza", with a note that they go when you add your own. They aren't saved: the first thing you type replaces them (removing one example keeps the other three).
- Alternatives: an empty wheel; examples that stay until deleted one by one.
- Why: an empty wheel can't spin and teaches nothing; deleting four chips before typing your own would be a chore.

**D24. 2 to 12 suggestions, 60 characters, no duplicates.**
- Choice: Enter adds and keeps the cursor in the box; a pasted list goes in line by line; duplicates are found ignoring case, spaces, harakat, tatweel and the forms of alef and yaa; the 13th is refused with «العجلة تشيل 12 اقتراح بس.». Long text ends in … on the wheel and shows whole in the result.
- Alternatives: up to 20, like polls; one big text box.
- Why: past 12 the labels can't be read on a 280-px wheel. «أكلة» and «اكلة» are the same word typed two ways. Chips with a remove button are easier on a phone than editing lines in a text box.

**D25. How it spins.**
- Choice: 3.8 s, one curve (`cubic-bezier(0.16, 0.84, 0.3, 1)`: a strong push, a long even slow-down), 4 to 6 turns, transform only. The labels turn to read upright where it will stop 160 ms in, at full speed, where nobody can see it. A tap on the wheel spins it too.
- Alternatives: a bounce at the end; a tick sound.
- Why: the brief asks for 3–4 s and natural easing. A bounce reads as a toy, and a sound would need a new file and the browser's audio rules; the welcome stays the site's one sound (D2).

**D26. The result.**
- Choice: a card in place of the spin button (where you were already looking): «العجلة اختارت», the full text, «لفّها مرة ثانية» (teal) and «استبعد هذا ولفّ» (only from three suggestions up: with two, one would be left). The other slices dim to half. A live region reads the winner; focus moves to «لفّها مرة ثانية». Reduced motion: no spin, and the card fades in over 0.2 s.
- Alternatives: a dialog; a toast; confetti.
- Why: a dialog interrupts friends deciding around one phone, a toast vanishes, and confetti is motion for its own sake.

**D27. Each place keeps its own list, on the device.**
- Choice: localStorage `gatta_wheel_v1`: one list for the tools page and one per group (the latest 20 groups). In a group «أضف أسماء القروب» puts the members on the wheel. Logging out deletes the groups' lists (they hold members' names); the tools page's list stays.
- Alternatives: one shared list; saving lists to the account.
- Why: a group's names don't belong on the tools page, and saving to the account would need the API, which this round doesn't change.

**D28. The wheel's labels use physical right and left.**
- Choice: inside a turned slice, "right" is the rim, not a reading direction, so the labels align right (left when turned round). The RTL check in tests/design-system.test.js makes an exception for `.wheel-label` only, with that reason.
- Alternatives: logical `end`, which flips with the text's direction and would push Arabic labels to the hub.
- Why: the labels must hug the rim in both languages.

## Publish-ready

**D29. Back to your groups reuses the drawn dashboard.**
- Choice: the dashboard stays drawn while a group or tool is open, and is drawn again only when its groups or the language changed (a change inside a group already empties the cached list). Its entrance doesn't replay, and its tool cards skip identical redraws.
- Alternatives: keep redrawing from the cache (round 1); cache the HTML string.
- Why: round 1 measured 0.10 to 0.28 s for this tap on slowed phones, and I took all of it for the redraw. Keeping the DOM is the cheapest possible answer, and the data checks keep it from going stale. (Measured afterwards, in turns with round 1, the gain is smaller than that suggested: see the self-review.)

**D30. The share image is a JPEG, and one setting makes its address whole.**
- Choice: `og-image.jpg` (83 KB) replaces `og-image.png` (287 KB). `<meta name="gatta-site">` in index.html holds the site's address; `tools/stamp.php` writes it in front of the image in `og:image` (and says so when it's empty). Open Graph and `twitter:card` tags, `og:locale` ar_SA with en_US as the alternate. No `og:url` or canonical link.
- Alternatives: keep the PNG; a placeholder domain in the tags; write the absolute address by hand.
- Why: WhatsApp, the app most Saudi friends would share it in, skips images over about 300 KB, and most apps need a whole address. The site's address isn't known yet (it's yours to choose), and a placeholder would be a "silly mistake" on launch day. A canonical or `og:url` pointing at a wrong address does more harm than none.

**D31. The tab's title names the screen.**
- Choice: «قروباتي | قطّة», «<the group's name> | قطّة», «فكّنا من الحيرة | قطّة», «القطّة فاضية… | قطّة»; the home page keeps the full title. In English: "My groups | Gatta" and so on. It follows a language switch.
- Alternatives: one title for everything (round 1, Arabic even in English); also changing the meta description per screen.
- Why: tabs, history and screen readers name the page by its title. Search engines only see the page as served, so per-screen descriptions would change nothing.

**D32. A web manifest, standalone, in the paper colour.**
- Choice: `manifest.webmanifest` with the app icons (including the maskable one), `display: standalone`, `theme_color` and `background_color` #fff7ec (the light theme's background, as in the theme-color meta), `start_url` and `scope` "./" so it also works in a folder. `apple-mobile-web-app-title` «قطّة» for iPhone home screens.
- Alternatives: teal as the theme colour; `display: browser`.
- Why: the page's bar is already the paper colour; teal there would clash with the light page. Standalone suits an app people open at the table, and every screen has its own back button.

**D33. Security headers, and no HTTPS redirect in .htaccess.**
- Choice: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` with `Content-Security-Policy: frame-ancestors 'none'`, and `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, all with `always` so 404s get them too. Copying, sharing and the welcome sound aren't restricted. No HSTS and no HTTP→HTTPS redirect in the file: LAUNCH_CHECKLIST.md turns HTTPS on in the host's panel.
- Alternatives: a full Content-Security-Policy; `browsing-topics=()`; a rewrite to HTTPS.
- Why: a full CSP would need hashes for the inline scripts and the stylesheets' `onload`, a bigger change than this round should make. This Chrome logs a warning for `browsing-topics` (the feature is gone), and the brief asks for a clean console. Behind a proxy that ends HTTPS itself (the API's host has one), a redirect in .htaccess can loop forever.

**D34. Files for the repository answer 404 if uploaded by mistake.**
- Choice: `concept/`, `tests/`, `tools/`, dotfiles (except `/.well-known/`) and `.md`, `.php`, `.sh`, `.ps1`, `.mjs`, `.log` files get the 404 page, with `RedirectMatch` (mod_alias).
- Alternatives: `Require all denied`.
- Why: `Require` needs `AllowOverride AuthConfig`, and a host that only allows FileInfo would answer every page with error 500. `/.well-known/` must stay open for the certificate check when HTTPS is switched on.

**D35. The server's mail settings: Gmail's SMTP, with the account left for you.**
- Choice: in the API's git-ignored `.env.production`, only the mail lines changed: `MAIL_MAILER=smtp`, `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587` (STARTTLS, `MAIL_SCHEME` stays null), `MAIL_USERNAME=` and `MAIL_PASSWORD=` empty, `MAIL_FROM_ADDRESS="${MAIL_USERNAME}"` and `MAIL_FROM_NAME="قطّة"`, with a one-line comment above them. Checked by parsing a scratch copy with Laravel's own env parser and a test username: the sender address followed it. No value was printed, and nothing in the API repository changed.
- Alternatives: keep the old local placeholders (127.0.0.1:2525, which can't send from a server); leave the host and port empty for you too; keep `${APP_NAME}` («Expense Splitter») as the sender's name.
- Why: Gmail is what already works on your laptop, so filling two lines is enough on launch day (LAUNCH_CHECKLIST.md says how to switch to another provider). Gmail rewrites any sender that isn't the signed-in account, so the sender follows the username instead of a second address to keep in step. The emails themselves say «قطّة», as your local sender name already does.

**D36. Phones: 16 px fields, the notch's safe area, and the browser's own tap colour on text links.**
- Choice: the one field under 16 px (`.gt-input`, the vote's "add an option") is now 16 px. With `viewport-fit=cover` already set, `body` gets the left and right safe-area insets (0 everywhere but a notched phone held sideways), in a rule of its own that the RTL test lets through by name. Buttons, cards and the group card's link show their own pressed state, so they drop the tap highlight; plain text links keep iOS's. The log-in email has `autocomplete="username"`, as Apple and Chrome ask for on sign-in forms; sign-up keeps `email`.
- Alternatives: remove `viewport-fit=cover` and let Safari letterbox; pad every section instead of the body; `font-size: 16px` only on iOS; no tap highlight anywhere.
- Why: iOS zooms in on any field under 16 px and doesn't zoom back. Padding the body is one rule, and in Chrome's notch emulation (47 px each side, landscape) the header, hero and dashboard all start at 47 px; the page's background colour fills the strip, as Safari's own letterbox would. The bottom needed nothing: every page already ends with 48 px or more, above the home bar's 34. A text link with no feedback at all would feel broken.

**D37. Addresses and the back button.**
- Choice: a signed-out visitor who opens a group's address gets the log-in dialog once the page has settled (after the intro, if it plays), with the lead «ادخل، ونفتح لك القروب على طول.»; logging in already lands in that group. When a session ends, the toast now comes with the log-in dialog open, and the address waits behind it. A guest's dialog closes when the screen changes (back, forward, a typed address), as a member's already did. A group that isn't there, or isn't yours, names that in the tab's title; while a group's name is on its way the tab says «القروب | قطّة», not «قروباتي».
- Alternatives: leave group links on the home page with no word about them; a history entry for every dialog, so that back only closes it.
- Why: a link that silently shows the home page reads as broken. A history entry per dialog is what some apps do, but it touches every dialog's open and close and is easy to get wrong (double backs, stale entries); closing the dialog while going back is what the brief's "sensible" needs. Checked in a browser: 32 checks (both kinds of visitor, back and forward, unknown addresses, the intro, a 401), all pass.

**D38. A sentence ends with a full stop, in both languages.**
- Choice: every error, hint, description and page subtitle that is a sentence ends with «.» / "."; buttons, labels, titles, placeholders, ranges and one-line confirmations («سجّلنا المصروف») don't. 35 Arabic and 32 English messages changed (30 log-in, group and calculator errors, two page subtitles, three notes). «أكثر شي 1,000,000 ر.س» became «المبلغ لازم يكون 1,000,000 ر.س أو أقل.», so no sentence ends on the abbreviation's letters. The rule is in BRAND_GUIDELINES.md, and a test checks every error and subtitle.
- Alternatives: no full stop on any one-sentence message; leave them mixed.
- Why: they were split almost in half (33 with, 30 without), the English sometimes disagreed with the Arabic, and two tool pages side by side ended their subtitles differently. The newer half (reset password, tools, wheel) already used full stops, so this was the smaller change.

**D39. One name per action, imperatives on buttons, and no gendered verb next to a name.**
- Choice: action buttons are imperatives in both places they were nouns: «أضف» (four dialogs), «أضف عضو», «أضف مصروف», «أضف شخص», «سوّ القروب», «احذف», «أكّد الرمز», «احفظ كلمة المرور», and the guide's «أضف شلّتك». Cancel and Close keep «إلغاء» and «إغلاق». A vote's «حوّلها لمصروف» / "Log as expense" opened the dialog called «أضفه للقطّة» / "Add to expenses", which the checklist's button already says: it now says that too, and its badge agrees with «الفايز» («انضاف للقطّة»). Five templates put a masculine verb before any name («دفعها ريم», «جابه ريم», «فتحه ريم»): they became «من جيب {name}», «من عند {name}», «من عند {name} بـ {amount}», «سؤال {name}» and, for screen readers, «المبلغ من جيب {name}». The rules are in BRAND_GUIDELINES.md, section 9.
- Alternatives: leave the labels as they were; ask for each member's gender; also replace «له» and «عليه» in the balance rows.
- Why: the older screens (sign-in, groups, calculator) used nouns and the newer ones imperatives, so two dialogs side by side read differently, and the voice rules already ask for the imperative. Half the demo's names are women's, so «دفعها ريم الحربي» showed on the first group anyone opens. «له» and «عليه» stayed: they follow «العضو», the way Arabic speaks of a member, and the replacements («مستحق»، «مطلوب») would turn the friendliest screen into a bank statement.

**D40. The wheel's result card comes with the tap.**
- Choice: when a spin starts, the result's card appears at once, in a waiting state the same size as the result: «وين بتوقف؟» / "Where will it stop?", a soft bar where the winner will go, the spin button busy and «استبعد هذا ولفّ» disabled. When the wheel stops only the words change, and the winner fades in. The card's two buttons are always one under the other, so their widths can't change its height.
- Alternatives: keep the card's space empty under the spin button from the start (a gap before anyone has spun); show the winner in a dialog (an extra tap to close it, and it covers the wheel); lay the card over the wheel's lower half.
- Why: on a phone the list sits under the wheel. A card that appeared 4.6 s after the tap pushed it down 156 px, which counts as an unexpected layout shift (0.076 on that screen; Google's limit is 0.1 for a whole visit, and round 1 kept the site near 0). A move that answers a tap within half a second is expected, by people and by the metric. Measured after the change: no unexpected shift at 360, 390, 768 or 1280 px, in either language, and the wheel's 38 checks pass.

**D41. group-tools.css holds the first paint on pages other than home.**
- Choice: on a page opened by its address with the intro already seen (a tool, a group, the dashboard), group-tools.css (6.9 KB) now waits with the other stylesheets before the first paint, as styles.css and hub.css already did. The home page is unchanged: nothing holds its first paint.
- Alternatives: move the wheel's few rules from group-tools.css into hub.css; hide the tool until the sheet arrives.
- Why: round 1 loaded group-tools.css late because no first view needed it. Round 2 made «فكّنا من الحيرة» a page people open from a link, and its panel and field use that sheet. With the sheet 1.5 s late (a slow connection), the wheel jumped across the page when it arrived: a layout shift of 0.16 to 0.18 on a desktop, 0.02 to 0.06 on a phone. Found by the QA matrix, where three pages loading at once delayed the sheet. Blocking a 6.9 KB file that loads in parallel costs nothing measurable; moving rules between files would split the tools' styles in two places. Measured after: no shift with the sheet 1.5 s late.

**D42. The account button says the name it shows.**
- Choice: the account button in the header is now named by the name shown on it, then «حسابك» ("Your account"), through `aria-labelledby`. Its avatar's letter is drawn by CSS from a `data-initial` attribute, so it stays out of the name. It looks exactly as before.
- Alternatives: keep the fixed label «حسابك»; set the label from the script; name it from its content with a hidden word.
- Why: on wide screens the button shows the person's name, but its spoken name was only «حسابك». Someone using voice control says what they see ("click Sara") and nothing happened (WCAG 2.5.3, label in name). axe found it on every signed-in page at 1280 px. A label set by the script would be overwritten by the language switch, which re-applies `data-i18n-aria-label`; a name from the content would put the letter badge between the words. `aria-labelledby` follows the language switch by itself. Checked with a test account: its name then «حسابك», or then "Your account" after switching to English, at 390 and 1280 px; axe is clean on it.

**D43. The hero's box is drawn with the first paint.**
- Choice: on a first visit, the table under the intro still waits until the intro stands still (2.75 s), as in round 1, but its box no longer waits: it's drawn with the first paint, hidden under the intro like the heading. The table top, runner, people and coins still wait. Their names wait too, so their fonts aren't downloaded early.
- Alternatives: keep the whole table waiting (round 1); make the box smaller on phones so the heading stays the largest element; draw the money in the box as shapes again (Chrome doesn't count shapes as a picture).
- Why: on a phone the box is the page's largest element (23,098 px² against the heading's 19,320 at 412 px wide). Drawn at 2.75 s, Chrome reported it as appearing then, and whenever Lighthouse was still recording at that moment the LCP jumped to about 4.1 s. 3 of 5 first visits scored 85–86, median 86 (round 1's build lost the same race 1 time in 5 the same night). Now it's counted at the first paint at 360, 390 and 412 px, and never again. Measured cost: the intro starts and shows its first frame at the same time (314/400 ms against 320/403 at 4× CPU, 1536/1601 against 1539/1598 on slow 4G), and its frame rate is the same (57–58 fps at 4×, 8 interleaved visits each). Two early tasks grow by about 8 ms, and the moment the rest of the table is drawn grows by 15 ms, while the intro stands still. A smaller box changes the design for a number; shapes are what made the box heavy, and round 1 removed them for smoothness.

**D44. If the lighter version switches on during the story, its acts are redrawn one at a time, in pauses.**
- Choice: when a phone turns out too slow for the full story (under 45 fps for a second, round 1's rule), the acts it has already drawn are drawn again, lighter, one at a time: each after a pause of a second in the scrolling, while the page is idle, and the act on screen only once it's out of sight. Acts not drawn yet are drawn lighter in their turn, as before.
- Alternatives: draw all the acts off screen again at once (round 1); redraw them 0.4 s after the scrolling stops (my first version); leave them as they are until the next visit.
- Why: in round 2's frame report at 6× CPU, the switch sometimes came in the middle of the story rather than during the hand-off (probably because round 2's hand-off is smoother, so the slow second comes later), and round 1's handler then redrew every act off screen in that same moment: tasks of up to 200 ms in the middle of a scroll, the very stutter the lighter version is there to prevent. Redrawing one act takes a slow phone 60 to 200 ms, so it has to fall in a pause, and a real one: 0.4 s is the gap between two flicks, and the redraw then landed just as the next one began. With the switch forced during act 1 at 6× CPU, 6 visits each, in turns: with 0.4 s, the redraw held up the start of the next stretch of scrolling in every visit (54 to 67 ms; the trace names story.js's redraw); with a second, no task of the site's own held up a scroll. A reader who stops for a second or more is usually reading, and the acts are lighter within a few seconds (act 1 drops from 20 coins to 13, the same as a visit that starts lighter); the three acts look the same afterwards (screenshots), the console stays clean, and WebKit's 30 checks pass on a phone and a desktop. Leaving them heavy would keep the motion the phone has just shown it can't hold.

## Self-review critiques

The brief asked me to review my own work strictly, as an award jury would, instead of waiting for you. Each round below is what I saw in the screenshots and what I changed.

### App mark, round 1: six versions on light and dark home screens
- Only the teal tile works on every wallpaper. Ink disappears on dark, cream washes out on light.
- The Sadu band across the tile is noise below 64 px.
- Coins with a silver middle read as two eyes, and the «ق» becomes a face. For this brand that rules them out.
- The box-and-coin mark is lovely at 512 px and a smudge at 32.
- Changed: kept the teal tile and the letter; dropped the band, the box version and the coin middles.

### App mark, round 2
- With flat gold dots, the «ق» reads as a letter at 16, 32, 48 and 64 px and inside all four Android shapes.
- Among bright, glossy neighbours, the flat tile looked quiet and the letter small.
- Changed: a soft shade and a 68% letter on the home-screen icons; the favicons stay flat (D7).

### Brand board, round 1
- The wordmarks didn't show at all (an SVG mistake). A jury would stop reading there.
- The app icon looked dull next to its neighbours.
- The wheel had no words on its slices, and one gold slice (gold means money).
- The table drawings were too small to judge.
- The receipt's English caption came out scrambled inside the Arabic page.
- Buttons, fields and messages weren't defined anywhere, so the screens would have had nothing to follow.
- On a phone the page was wider than the screen.
- Changed: all seven, plus a components section.

### Brand board, round 2
- The four messages (done, note, warning, error) didn't share one shape: the warning was a tinted box, the others white cards.
- Arabic amounts put «ر.س» on the wrong side, because the whole amount was set left to right.
- Browser tabs and the file list still overflowed on a phone.
- Changed: one shape for all four messages; only the number is isolated now, so «ر.س» follows it as Arabic reads; wrapping on small screens.

### Brand board, round 3
- The file list sat alone in half a row. Changed: tabs and files side by side, the share image full width under them.
- On a phone the top links ran into the wordmark. Changed: the links scroll sideways on their own line.
- Originality and distinctiveness: teal and gold aren't rare in Saudi finance, so the brand can't rely on colour. What sets it apart is the drawn wordmark, the «ق» with coin dots, the warm paper and the Sadu band; next to the purple, mint and blue wallet apps on most phones the icon is still easy to find.
- Hierarchy and consistency: one teal button per screen, colours with one job each, one icon style, one type scale. Every colour pair passes AA in both themes (the lowest is 4.8:1 for text).
- Arabic type: no letter-spacing on Arabic, Arabic commas and question marks, numbers isolated so they never flip, line heights loose enough for the dots and marks.
- Left as is: the browser-tab card is shorter than the file card beside it, so it has some white space at the bottom. Not worth another round.

### The whole site, as a picky first-time visitor
I went through every screen on a 390 px phone (Arabic, light), then on a desktop (English, dark), then at 360, 768 and 1920 px, as someone opening it for the first time would. What I found:
- After a spin inside a group, the page could slide up to 23 px sideways on a phone: the turned disc's square box reached past the screen's edge. Changed: the disc turns inside a round frame that clips it (`.wheel-face`). Checked at 360 and 390 px, in both languages, before, during and after a spin.
- The same action had two names: the vote's «حوّلها لمصروف» opened a dialog called «أضفه للقطّة». Changed: one name (D39).
- The older screens' buttons were nouns («إضافة», «إنشاء»), the newer ones imperatives. Changed: imperatives everywhere but Cancel and Close (D39).
- «دفعها ريم الحربي» on the first group anyone opens. Changed: no gendered verb next to a name (D39).
- On a group that's gone, a member's button said «رجوع للرئيسية» and went to their groups. Changed: it says «رجوع لقروباتي», where it goes; a guest's still says «رجوع للرئيسية».
- A signed-out visitor's group link silently showed the home page, and back left a guest's dialog open. Changed: D37.
- The tab said «قروباتي» on a group that isn't there. Changed: it names the problem (D37).
- At 360 px the calculator's rounding options broke as «لأقرب 1 / ر.س». Changed: a no-break space keeps the number with its currency («لأقرب» / «1 ر.س»), as every other amount on the site already did.
- The vote's "add an option" field was 14 px, so an iPhone zoomed in on it. Changed: 16 px (D36).
- At 320 px (what a page zoomed to 400% gets) the wheel's list of suggestions was 16 px wider than the screen, and «أضف» and «امسح الكل» were cut off at its edge: a form field doesn't shrink below its own width inside an `auto` grid column. Changed: the column is `minmax(0, 1fr)` and the field gives way, so the button keeps its word. Checked at 320 and 360 px, both languages, with the longest texts.
- About half the messages ended with a full stop. Changed: D38.
- Left as is: at 320 px the reset code's six boxes are 39 × 56 px, under the site's 44 px aim for touch. They have more area than 44 × 44, far more than WCAG 2.2's 24 px, the focus moves on by itself as you type, and a pasted code fills all six; from 360 px up they are 44 px or wider. Making them 44 px at 320 would mean squeezing the dialog's margins for this one step or splitting the code in two rows, both worse than 5 px.
- On a wide screen the account button showed the person's name, but voice control couldn't press it by that name. Changed: D42.
- Left as is: on the wheel's page at 1280 px, Tab goes from «لفّ العجلة» up to the suggestions field. The wheel and its button are the first column (the right one in Arabic) and the suggestions card the second, and the focus finishes one column before the next, the way the page reads and the order it has on a phone. The dashboard does the same between the groups and the calculator (round 1).
- Left as is: with reduced motion on, the header's paper still fades in over the first 96 px of scrolling. Round 1 kept it on purpose: it changes opacity only and follows the reader's own scrolling, never a clock (concept/qa/checks.md).
- Left as is: digits come from Plex in both languages, so amounts line up in columns; next to Tajawal's Latin letters a digit looks a little larger ("5 SAR"). It's the same in every amount, so it reads as a style, not a slip.
- Lighthouse on a phone scored first visits 85–86 in 3 runs of 5: the hero's box counted as the page's largest element at the hand-off, 4.1 s in. Changed: D43.
- At 6× CPU on a phone, round 2's story scroll had two long tasks (139 and 52 ms) in three visits where round 1's build had none: the lighter version sometimes switched on during the scroll, and its redraw ran there and then. Changed: D44. My first fix waited 0.4 s after the scroll, which is only the gap between two flicks, so the redraw still landed as the next one began; it now waits for a pause of a second.
- Going back to your groups: measured in turns with round 1, D29's gain is modest. With nothing changed in the group, the first frame after the tap is ready in 51 ms instead of 67 at 4× CPU, and 86 instead of 98 at 6×. After a transfer the list has changed and is drawn again in both rounds, which take the same time (89 and 84 ms to the first change on screen at 4×). Most of what's left isn't the drawing D29 removed: it's the browser laying the list out again as it's shown, since a hidden view (`display: none`) keeps no layout. My note in D29 that the redraw was all of it was wrong. Left as is: keeping the layout as well (`content-visibility`) would change how every view is hidden, too big a change for the end of this round, and 51 ms on a mid-range phone is already well under the 100 ms that reads as instant.
- Left as is: on a first visit with an empty cache, Chrome counts one layout shift of 0.063 inside the intro, about a second in, when the intro's own font (Baloo Bhaijaan 2, from Google Fonts) arrives during its camera move. Nothing on screen jumps: the overlay was measured every 100 ms and fills the screen throughout. Round 1's build does exactly the same (every visit with an empty cache, 0.063; with the font cached, 0), and Lighthouse catches it in some runs only. It's under Google's 0.1 limit either way. Only the intro can remove it, by serving its font itself or waiting for it before the camera moves, and gatta-intro.js stays untouched.

## Blocked

- **Two console lines the browser writes itself.** When the API answers 404 (a group that isn't there) or 401 (a session that ended), Chrome logs "Failed to load resource: the server responded with a status of 404/401". The site's own code logs nothing on those screens: it shows the right page or dialog. A page can't silence the browser's network log, and avoiding it would mean the API answering those cases with 200, which this round must not change. Every other screen has a clean console.
- **Safari on a real iPhone or Mac.** None is available here. The best alternative, as the brief suggested: WebKit 27.2 (Safari's engine) through Playwright, on an emulated iPhone 13 and as desktop Safari, 30 checks, all passing (concept/qa/checks.md). What WebKit on Windows can't show: iOS's real audio rules for the welcome sound, the real notch and home bar (the safe-area insets were checked by forcing them in Chrome), the toolbar that changes `100vh`, and the tap highlight, which Windows' WebKit doesn't support. Those four are on the phone test list in [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md).
