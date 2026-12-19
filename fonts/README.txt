Self-hosted web fonts for قطّة / Gatta (declared in the first <style> of index.html).

These are Google Fonts' own woff2 files, downloaded unmodified from fonts.googleapis.com:
- Tajawal 400, 500, 700 and 800: everything people read
- Baloo Bhaijaan 2 800: the wordmark and display headings.
  The stylesheet calls it 'Gatta Display', because the intro (gatta-intro.js) declares the original
  name from Google Fonts and the two must not mix
  Both come as a Latin file (Google's latin subset) and an Arabic one (a text= subset: every character of
  Google's arabic subset, plus the space and the punctuation Arabic text uses, so an Arabic page doesn't
  need the Latin file for a full stop)
- Baloo Bhaijaan 2 800 again, with only the letters of the home page's heading (hero-arabic, hero-latin):
  Google's text= subset of "نجمع، نحسب، ونسوّي." and "We pool, we count, we settle.", 4 and 2 KB.
  If the heading changes, open https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@800&text=...
  in Chrome with the new words, download the file it names, and copy its unicode-range to index.html.
  The tests fail until every letter of the heading is in that range
- IBM Plex Sans Arabic 400 to 700, digits and number signs only (Google's text= subset)

All three families are licensed under the SIL Open Font License 1.1. Each licence, with its
copyright and any Reserved Font Name, is in the matching OFL-*.txt file in this folder.
