Self-hosted web fonts for قطّة / Gatta (declared in the first <style> of index.html, and copied into 404.html).

Two families, Google Fonts' own woff2 files, downloaded unmodified from fonts.googleapis.com, and two small cuts of
Zain's bold made from them (below). tests/fonts.test.js reads every file and checks that its unicode-range in
index.html declares exactly the characters it has. Nothing is loaded from Google or any other host at run time.

- Zain, for every word: weights 400 and 700, an Arabic file and a Latin file for each. Its digits are tabular, so
  amounts line up in columns.
  - zain-400-arabic.woff2 (34 KB), zain-700-arabic.woff2 (34 KB): text= subsets with every Arabic letter Zain has,
    plus the space, the digits and the punctuation Arabic text uses (، ؛ ؟ « » … — and the rest listed in their
    unicode-range), so an Arabic page needs these files and nothing else.
  - zain-400-latin.woff2 (21 KB), zain-700-latin.woff2 (21 KB): Google's latin subset, for English pages and Latin
    words (emails, numbers typed in an English page).
  - zain-800-latin.woff2 (21 KB): Google's latin subset at 800, for the big headings of English pages (round 5:
    Kufam's Latin letters are quirky, the curled W above all; see DECISIONS.md, round 5).
- Kufam, for the big Arabic headings only (the hero, section and page titles, step titles, «خالصين», the 404): weight
  800 since round 5 (700 before; it replaced Reem Kufi in round 4.1: see DECISIONS.md, R14).
  - kufam-800-arabic.woff2 (23 KB): a text= subset of the letters Saudi Arabic uses (U+621-63A, U+640-655 with the
    marks, and پ چ ڤ گ ک ی for names), the Arabic and Western digits, the space and the punctuation. Kufam's whole
    Arabic set would be 40 KB: most of it is letters of other languages, which a heading takes from Zain if it ever
    needs one. Its address is the second one below, with wght@800.
  - kufam-400-figures.woff2 (5.6 KB): its ten digits and the space at weight 400, for the big «0» and «404» only
    (.empty-figure asks for 400, and only digits): declared in 'Kufam Arabic' (an English page draws them in Zain).
- The language switch's one word, cut from Zain's bold and declared at weight 701, which only .lang-toggle asks for:
  - zain-toggle-arabic.woff2 (4.4 KB): «عربي» (U+628, U+631, U+639, U+64A), from zain-700-arabic.woff2.
  - zain-toggle-latin.woff2 (2.5 KB): «EN» (U+45, U+4E), from zain-700-latin.woff2.
  Without them the switch alone made every first visit download the other language's whole bold file (21 or 34 KB) for
  one word. They keep the bold file's hinting and OpenType layout, so the word is drawn pixel for pixel as before.
  To make them again, with HarfBuzz's hb-subset and Google's woff2 tools, default options:
    woff2_decompress zain-700-latin.woff2
    hb-subset zain-700-latin.ttf --unicodes=45,4E --output-file=zain-toggle-latin.ttf
    woff2_compress zain-toggle-latin.ttf
  and the same for zain-700-arabic with --unicodes=628,631,639,64A. Should the switch's words change, cut them again.

Each unicode-range in index.html declares only what its file really has (the zero-width joiners and marks
U+200C-200E excepted: they draw nothing). A character outside the range makes the browser look in the other
language's file, so one stray character would make every visitor download both. The tests
(tests/static-copy.test.js) fail if a character of the Arabic or English text is not in its own language's Zain file.

To make the files again, open the four addresses at the end of this file in Chrome, download the files they
name (for Zain, one a weight), and keep the unicode-ranges in index.html in step with the characters in them
(tests/fonts.test.js tells you if they are not).
Keep each address under about 8 KB: a longer one is ignored and Google sends every subset.

Zain and Kufam are licensed under the SIL Open Font License 1.1: the licences, with their copyrights, are in
OFL-Zain.txt and OFL-Kufam.txt in this folder.

The addresses (Zain's Arabic files, then Kufam's Arabic file, with wght@800 for kufam-800-arabic.woff2, its old Latin file,
no longer used, and its figures file; zain-800-latin.woff2 is https://fonts.googleapis.com/css2?family=Zain:wght@800, latin):
https://fonts.googleapis.com/css2?family=Zain:wght@400;700&text=%20!%22%23%24%25%26'()*%2B%2C-.%2F0123456789%3A%3B%3C%3D%3E%3F%C2%A0%C2%AB%C2%B7%C2%BB%C3%97%C3%B7%E2%80%93%E2%80%94%E2%80%98%E2%80%99%E2%80%9C%E2%80%9D%E2%80%A6%E2%88%92%D8%80%D8%81%D8%82%D8%83%D8%84%D8%85%D8%86%D8%87%D8%88%D8%89%D8%8A%D8%8B%D8%8C%D8%8D%D8%8E%D8%8F%D8%90%D8%91%D8%92%D8%93%D8%94%D8%95%D8%96%D8%97%D8%98%D8%99%D8%9A%D8%9B%D8%9C%D8%9D%D8%9E%D8%9F%D8%A0%D8%A1%D8%A2%D8%A3%D8%A4%D8%A5%D8%A6%D8%A7%D8%A8%D8%A9%D8%AA%D8%AB%D8%AC%D8%AD%D8%AE%D8%AF%D8%B0%D8%B1%D8%B2%D8%B3%D8%B4%D8%B5%D8%B6%D8%B7%D8%B8%D8%B9%D8%BA%D8%BB%D8%BC%D8%BD%D8%BE%D8%BF%D9%80%D9%81%D9%82%D9%83%D9%84%D9%85%D9%86%D9%87%D9%88%D9%89%D9%8A%D9%8B%D9%8C%D9%8D%D9%8E%D9%8F%D9%90%D9%91%D9%92%D9%93%D9%94%D9%95%D9%96%D9%97%D9%98%D9%99%D9%9A%D9%9B%D9%9C%D9%9D%D9%9E%D9%9F%D9%A0%D9%A1%D9%A2%D9%A3%D9%A4%D9%A5%D9%A6%D9%A7%D9%A8%D9%A9%D9%AA%D9%AB%D9%AC%D9%AD%D9%AE%D9%AF%D9%B0%D9%B1%D9%B2%D9%B3%D9%B4%D9%B5%D9%B6%D9%B7%D9%B8%D9%B9%D9%BA%D9%BB%D9%BC%D9%BD%D9%BE%D9%BF%DA%80%DA%81%DA%82%DA%83%DA%84%DA%85%DA%86%DA%87%DA%88%DA%89%DA%8A%DA%8B%DA%8C%DA%8D%DA%8E%DA%8F%DA%90%DA%91%DA%92%DA%93%DA%94%DA%95%DA%96%DA%97%DA%98%DA%99%DA%9A%DA%9B%DA%9C%DA%9D%DA%9E%DA%9F%DA%A0%DA%A1%DA%A2%DA%A3%DA%A4%DA%A5%DA%A6%DA%A7%DA%A8%DA%A9%DA%AA%DA%AB%DA%AC%DA%AD%DA%AE%DA%AF%DA%B0%DA%B1%DA%B2%DA%B3%DA%B4%DA%B5%DA%B6%DA%B7%DA%B8%DA%B9%DA%BA%DA%BB%DA%BC%DA%BD%DA%BE%DA%BF%DB%80%DB%81%DB%82%DB%83%DB%84%DB%85%DB%86%DB%87%DB%88%DB%89%DB%8A%DB%8B%DB%8C%DB%8D%DB%8E%DB%8F%DB%90%DB%91%DB%92%DB%93%DB%94%DB%95%DB%96%DB%97%DB%98%DB%99%DB%9A%DB%9B%DB%9C%DB%9D%DB%9E%DB%9F%DB%A0%DB%A1%DB%A2%DB%A3%DB%A4%DB%A5%DB%A6%DB%A7%DB%A8%DB%A9%DB%AA%DB%AB%DB%AC%DB%AD%DB%AE%DB%AF%DB%B0%DB%B1%DB%B2%DB%B3%DB%B4%DB%B5%DB%B6%DB%B7%DB%B8%DB%B9%DB%BA%DB%BB%DB%BC%DB%BD%DB%BE%DB%BF%DD%90%DD%91%DD%92%DD%93%DD%94%DD%95%DD%96%DD%97%DD%98%DD%99%DD%9A%DD%9B%DD%9C%DD%9D%DD%9E%DD%9F%DD%A0%DD%A1%DD%A2%DD%A3%DD%A4%DD%A5%DD%A6%DD%A7%DD%A8%DD%A9%DD%AA%DD%AB%DD%AC%DD%AD%DD%AE%DD%AF%DD%B0%DD%B1%DD%B2%DD%B3%DD%B4%DD%B5%DD%B6%DD%B7%DD%B8%DD%B9%DD%BA%DD%BB%DD%BC%DD%BD%DD%BE%DD%BF%E2%80%8C%E2%80%8D%E2%80%8E%E2%80%90%E2%80%91%E2%81%8F%E2%B9%81
https://fonts.googleapis.com/css2?family=Kufam:wght@700&text=%20!%22%23%24%25%26'()*%2B%2C-.%2F0123456789%3A%3B%3C%3D%3E%3F%C2%A0%C2%AB%C2%B7%C2%BB%C3%97%C3%B7%E2%80%93%E2%80%94%E2%80%98%E2%80%99%E2%80%9C%E2%80%9D%E2%80%A6%E2%88%92%E2%80%8C%E2%80%8D%E2%80%8E%D8%8C%D8%9B%D8%9F%D8%A1%D8%A2%D8%A3%D8%A4%D8%A5%D8%A6%D8%A7%D8%A8%D8%A9%D8%AA%D8%AB%D8%AC%D8%AD%D8%AE%D8%AF%D8%B0%D8%B1%D8%B2%D8%B3%D8%B4%D8%B5%D8%B6%D8%B7%D8%B8%D8%B9%D8%BA%D9%80%D9%81%D9%82%D9%83%D9%84%D9%85%D9%86%D9%87%D9%88%D9%89%D9%8A%D9%8B%D9%8C%D9%8D%D9%8E%D9%8F%D9%90%D9%91%D9%92%D9%93%D9%94%D9%95%D9%A0%D9%A1%D9%A2%D9%A3%D9%A4%D9%A5%D9%A6%D9%A7%D9%A8%D9%A9%D9%B0%D9%BE%DA%86%DA%A4%DA%A9%DA%AF%DB%8C
https://fonts.googleapis.com/css2?family=Kufam:wght@700&text=%20!%22%23%24%25%26'()*%2B%2C-.%2F0123456789%3A%3B%3C%3D%3E%3F%40ABCDEFGHIJKLMNOPQRSTUVWXYZ%5B%5C%5D%5E_%60abcdefghijklmnopqrstuvwxyz%7B%7C%7D~%C2%A0%C3%97%E2%80%93%E2%80%94%E2%80%98%E2%80%99%E2%80%9C%E2%80%9D%E2%80%A6%E2%88%92
https://fonts.googleapis.com/css2?family=Kufam:wght@400&text=0123456789
