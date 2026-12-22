# Decisions, round 2

Every choice I made on my own during round 2 (started 22 December 2026, while you were asleep), with the alternatives and the reason, so you can check them in one place. The newest entries of each section are at the bottom. Things I could not do are under [Blocked](#blocked).

Branch `creative-redesign`, starting from the tag `redesign-v1` (`d70875f`).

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
