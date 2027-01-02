# Copy changes, round 5.3's calls

Four strings changed on 2 January 2027, all for the names under the calculator's cups (your call 7 on round 5.3): one went and three are new. All 1108 strings of the translations (565 Arabic, 543 English) were compared with `redesign-v5.2`, along with the text every screen shows and every `aria-label`, `alt`, `title` and `content` in `index.html` and `404.html`. Nothing else differs. Round 5.3 itself changed no string. The decisions are in [DECISIONS.md](DECISIONS.md) (round 5.3's calls, Z7).

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `qcCupShare` | قطّته | (removed) | Pays → (removed) | Each cup now shows its person's name over their amount, so the word over every cup went. |
| `qcCupsSr` | (new) | قطّة كل واحد: {list}. | (new) → What each one pays: {list}. | The cups are a picture that screen readers skip. This line, read after the answer, gives each name with its amount: «قطّة كل واحد: نور 95.00 ر.س، فهد 95.00 ر.س.» |
| `qcCupsJoin` | (new) | «، » | (new) → ", " | Joins the names in that line. |
| `qcCupsMore` | (new) | و{n} غيرهم | (new) → and {n} more | Ends the line past eight people, where the cups show «+N»: «… و1 غيرهم.» |

**The cups' own names** (`CUP_NAMES` in `app.js`; names, not strings of the translations), for a person whose name wasn't typed:

| Set | Arabic | English |
|---|---|---|
| The first cup | أنت | You |
| No names picked | الثاني، الثالث، الرابع، الخامس، السادس، السابع، الثامن | B, C, D, E, F, G, H |
| «شباب» | فهد، نواف، سعود، خالد، تركي، ماجد، بندر | Fahad, Nawaf, Saud, Khalid, Turki, Majed, Bandar |
| «بنات» | ريم، سارة، نوف، لمى، هيا، دانة، شهد | Reem, Sara, Nouf, Lama, Haya, Dana, Shahad |

The first three of each set are the example's, as before (`EXAMPLE_NAMES`), and the rest carry it on to the pour's eight cups. A name typed in «مين دفع كم» takes the cup's place, as the calculator shows it (a second «نور» is «نور (2)»). The tests keep the first three the example's and every letter in the font files.

# Copy changes, round 5.1

One string changed in round 5.1 (31 December 2026): the share image's description, because the picture changed. Every other word is round 5's. All 1104 strings of the translations (563 Arabic, 541 English), the text every screen shows, and every `aria-label`, `alt`, `title` and `content` in `index.html` and `404.html` were compared with `redesign-v5`, and nothing else differs. The hero's caption for screen readers stays «380 على أربعة: قطّة كل واحد 95 ر.س.» (`heroSumShare`), which is still true of the new picture. The decisions are in [DECISIONS.md](DECISIONS.md) (round 5.1).

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| (share image's alt text, `og:image:alt`) | قطّة: نجمع القطّة سوا، ونقسمها بالعدل. دلّة نحاس قدّام شريط سدو، صبّت القطّة كلها، 380، في أربعة فناجين بالتساوي: قطّة كل واحد 95 ر.س. | قطّة: نجمع القطّة سوا، ونقسمها بالعدل. شريط سدو منسوج من خيوط اللي دفعوا، مقصوص أربع قطع بالتساوي، فوق كل قطعة اسم وتحتها 95: قطّة كل واحد من 380. | (Arabic only) | The picture a shared link shows is the new first screen by day: the band cut into four, a name over each and 95 under it. The dallah has left it. |

# Copy changes, round 5

Every Arabic and English string that changed in round 5 (30 and 31 December 2026), old → new, with the reason. Round 5 was mostly visual, so the list is short: the words that moved into pictures, the default example without names, and what a native read and a proofread found. The decisions are in [DECISIONS.md](DECISIONS.md) (round 5). "Key" is the string's name in `app.js` (`translations`); index.html carries the same words where it shows them before the script runs.

**What changed, in short**

- **The default example has no names:** «أنت، الثاني، الثالث، الرابع» (English: You, B, C, D). Names appear only when the visitor picks «شباب» (فهد، نواف، سعود) or «بنات» (ريم، سارة، نوف). A field's example still has to be a name, so the fields' hints keep names given to boys and girls alike (نور، جود، ريان) until the visitor picks.
- **The numbers moved out of the sentences and into the pictures.** Each step of «كيف تشتغل قطّة؟» now has its own drawing: what each one paid on a thread of wool with «القطّة 380 ر.س» at the foot, four finjans filled to the same level with «قطّة كل واحد 95 ر.س», and the three transfers ending in «خالصين.». The sentences tell the story and the rule, and stop repeating digits that the drawings already show.
- **In the calculator each finjan says «قطّته»** with its amount. In English the cups say "Pays", because "Share" is the button beside them. In the hero each cup has its person's name and 95, and the dallah is labelled «القطّة 380».
- **What a native Saudi read and a proofread changed:** «إلى» before a name instead of «لـ» and a space (it showed as a stray letter), «ما ضبطت» (white dialect) instead of «ما زبطت», a full stop at the end of the tagline, one curly apostrophe made straight like the rest, and no-break spaces that keep the English labels on the ledger's tool card whole.
- **Nothing else changed.** All 563 Arabic and 541 English strings were read again. The 22 strings with no English are Arabic plural forms (two, few, many) that English doesn't have.

## Home page

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| (example names) | نور، جود، ريان | الثاني، الثالث، الرابع | Noor, Jood, Rayan → B, C, D | The brief: the default example uses no names, and names come only from «شباب \| بنات». After «أنت», the order («الثاني» …) says who is who without guessing anyone's gender. In English, "You, B, C, D" fits the narrow cup labels; "Second" or "Friend 2" read worse in "{name} for dessert". |
| `act1Text` | أنت دفعت المشاوي 240، و{nameA} الحلا 80، و{nameB} العصيرات 60، ومحفظة {nameC} في البيت. كله ينجمع في القطّة: 380 ر.س. | أنت دفعت المشاوي، و{nameA} الحلا، و{nameB} العصيرات، ومحفظة {nameC} في البيت. | You paid 240 for the grills, {nameA} 80 for dessert, {nameB} 60 for juices, and {nameC}'s wallet stayed at home. It all goes in the pot: 380 SAR. → You paid for the grills, {nameA} for dessert, {nameB} for juices, and {nameC}'s wallet stayed at home. | What each one paid is drawn in the step now, each amount on its own thread of wool, with «القطّة 380 ر.س» at the foot. Digits in both places made the step a wall of numbers. |
| `act2Text` | نقسمها على أربعة: قطّة كل واحد 95 ر.س. يعني أنت لك 145، وعلى {nameA} 15، وعلى {nameB} 35، وعلى {nameC} 95. | نقسم القطّة على أربعة بالتساوي. | Split four ways, that's 95 SAR each. You get 145 back; {nameA} owes 15, {nameB} 35 and {nameC} 95. → We split the pot four ways, evenly. | The step shows four equal finjans with «قطّة كل واحد 95 ر.س» at its foot. The sentence states the rule; the drawing shows the result. |
| `act3Text` | ثلاث تحويلات بس، كلها لك أنت: من {nameC} 95، ومن {nameB} 35، ومن {nameA} 15. وبعدها؟ خالصين. | اللي دفع أقل من قطّته يحوّل الفرق، وكلها لك أنت. ثلاث تحويلات بس. | Just three transfers. You get 95 from {nameC}, 35 from {nameB} and 15 from {nameA}. And then? All settled. → Whoever paid less than their share sends the difference, all of it to you. Just three transfers. | The three transfers are drawn in the step. The old sentence listed them but never said why they happen; this one gives the rule in one line. |
| `heroSumText` | أنت دفعت 240 ر.س، و{nameA} 80، و{nameB} 60، و{nameC} ولا ريال. المجموع 380، يعني قطّة كل واحد 95 ر.س. | (removed) | You paid 240 SAR, {nameA} 80, {nameB} 60 and {nameC} nothing. 380 in all, so 95 SAR each. → (removed) | The hero shows the sum instead of telling it: the dallah, labelled «القطّة 380», pours four finjans, each with its person's name and 95. The full story is one scroll away in «كيف تشتغل قطّة؟». |
| `heroSumPaid` | اللي دفعه كل واحد. | (removed) | What each one paid. → (removed) | It labelled the old hero's threads, which are gone. |
| `heroPot` | (new) | القطّة | (new) → The pot | New: the label under the hero's dallah, «القطّة 380», and the foot of the first step, «القطّة 380 ر.س». |
| `howEach` | (new) | قطّة كل واحد | (new) → Each person's share | New: the foot of the second step, «قطّة كل واحد 95 ر.س», with no-break spaces so it never splits. |
| (share image's alt text) | قطّة: نجمع القطّة سوا، ونقسمها بالعدل. أربعة أسماء وأربعة خيوط تنجمع في شريط واحد، ينقسم على أربعة: قطّة كل واحد 95 ر.س. | قطّة: نجمع القطّة سوا، ونقسمها بالعدل. دلّة نحاس قدّام شريط سدو، صبّت القطّة كلها، 380، في أربعة فناجين بالتساوي: قطّة كل واحد 95 ر.س. | (Arabic only) | The picture a shared link shows is the new first screen, so its description says what is in it now. |

## The calculator

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `qcCupShare` | (new) | قطّته | (new) → Pays | New: the label over each finjan when the calculator pours the result. In English, "Share" was also the name of the button beside the cups, so the cups say what each person does: pays. |
| `qcTransferSentence` | على {from} تحويل {amount} لـ {to} | على {from} تحويل {amount} إلى {to} | (unchanged) | «لـ» joined to a name by a no-break space shows as a stray letter, «لـ نور». «إلى» reads cleanly before any name. |
| `qcPrivacyMember` | (unchanged) | (unchanged) | This stays on your device and isn’t added to your groups. → This stays on your device and isn't added to your groups. | The only curly apostrophe in the English; the rest are straight. |

## Fields' examples

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `phName` | {nameA} أحمد | {hintA} أحمد | {nameA} Ahmed → {hintA} Ahmed | The default example's «الثاني» isn't a name, and a name field's example must be one. Field hints keep نور، جود، ريان until the visitor picks «شباب» or «بنات», then follow the same names as the cups. |
| `phItemWho` | {nameB} | {hintB} | {nameB} → {hintB} | Same. |
| `phLedgerPerson` | {nameC} | {hintC} | {nameC} → {hintC} | Same. |

## Groups, sign-in and errors

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `settleSentence` | بنسجّل تحويل {amount} من {from} لـ {to}، والأرصدة تتحدّث على طول. | بنسجّل تحويل {amount} من {from} إلى {to}، والأرصدة تتحدّث على طول. | (unchanged) | Same as `qcTransferSentence`: «لـ» and a space before a name showed as a stray letter. |
| `authTagline` | قسّم المصاريف مع شلّتك بدون إحراج | قسّم المصاريف مع شلّتك بدون إحراج. | Split expenses with friends, effortlessly → Split expenses with friends, minus the awkwardness. | It is a sentence, so it takes a full stop like the hero's line. The English now says what the Arabic says («بدون إحراج»): the awkwardness, not the effort. |
| `errGeneric` | ما زبطت هالمرة، جرّب مرة ثانية. | ما ضبطت هالمرة، جرّب مرة ثانية. | (unchanged) | «زبطت» is Hijazi and Levantine. «ضبطت» is what the white dialect says. |

## The dashboard's tools

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `statLedger` | (unchanged) | (unchanged) | Owed to you {owed} · You owe {owe} → the same words, with no-break spaces inside "Owed to you" and "You owe" | On a phone's tool card the line broke inside the phrase: "Owed to / you 0.00 SAR". Now each label stays whole, and the line can only break between a label and its amount. |

# Copy changes, round 4.1

Every Arabic and English string that changed in round 4.1 (30 December 2026), old → new, with the reason. The rules behind them are in [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) (Voice and the glossary); the decisions are in [DECISIONS.md](DECISIONS.md) (round 4.1). "Key" is the string's name in `app.js` (`translations`); index.html and 404.html carry the same words where they show them before the script runs.

**What changed, in short**

- **The hero line:** «ننسجها سوا، ونقسمها بالعدل.» → «نجمع القطّة سوا، ونقسمها بالعدل.» The words say what the site does; the loom under them shows the weaving.
- **«حصّة» is gone everywhere.** Your own amount is «قطّتك» («قطّتي هالشهر», «أضفها لقطّتي»); the per-person amount is «قطّة كل واحد» («قطّة كل واحد 95 ر.س»); in a member's row it is «قطّته», beside «دفع». In "who paid what", the weights are counted in qattas: «كل واحد عليه قطّة (1)، واكتب 2 للي يدفع الضعف.» Balances keep the plain «لك / عليك / له / عليه».
- **No gender is guessed.** The home page's example starts from «أنت» and uses names given to boys and girls alike (نور، جود، ريان) until the visitor picks «شباب» or «بنات»; no verb follows a name in the example's sentences. The examples inside fields (a name, who brings an item, a ledger entry) follow the same choice.
- **Buttons are verbs** («انسخ النتيجة»، «شارك»، «غيّر الإيميل»، «سوّ حسابي»), and one action has one name («دخول» on the tab, the button and the header).
- **«قطّة كل واحد» never breaks across two lines**, and an amount never leaves its currency (no-break spaces).
- **English** follows the meaning, not the words: it keeps "share" where Arabic says «قطّة».

## Home page and header

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `heroTitle` | ننسجها سوا، ونقسمها بالعدل. | نجمع القطّة سوا، ونقسمها بالعدل. | We weave it together, and split it fairly. → We pool it together and split it fairly. | «ننسجها» was a metaphor that means nothing in words. The line now says what the site does; the loom under it shows the weaving. |
| `heroLede` | قطّة تجمع اللي دفعه كل واحد، وتقسمه بينكم بالعدل، وتقول لكم مين يحوّل لمين. | اكتب مين دفع وكم، ونحسب لك قطّة كل واحد ومين يحوّل لمين. | Gatta adds up what everyone paid, splits it fairly and tells you who pays whom. → Type who paid what, and we'll work out everyone's share and who pays whom. | The old line repeated the title. This one says how it works, with the brand word for the share. |
| `heroName1` | ريم | أنت | Reem → You | The visitor is the first person of the example, so no gender is guessed («أنت» is written the same for both). |
| `heroName2` | نواف | {nameA} | Nawaf → {nameA} | The example's names come from the «شباب \| بنات» choice; neutral names until the visitor picks one. |
| `heroName3` | سارة | {nameB} | Sara → {nameB} | Same. |
| `heroName4` | فهد | {nameC} | Fahad → {nameC} | Same. |
| `heroSumText` | ريم دفعت 240 ر.س، ونواف 80، وسارة 60، وفهد ما دفع شي. المجموع 380، يعني 95 ر.س على كل واحد. | أنت دفعت 240 ر.س، و{nameA} 80، و{nameB} 60، و{nameC} ولا ريال. المجموع 380، يعني قطّة كل واحد 95 ر.س. | Reem paid 240 SAR, Nawaf 80, Sara 60 and Fahad nothing. 380 in all, so 95 SAR each. → You paid 240 SAR, {nameA} 80, {nameB} 60 and {nameC} nothing. 380 in all, so 95 SAR each. | «ريم دفعت … وفهد ما دفع» gave each name a gender. No verb follows a name now; «قطّة كل واحد» for the share. |
| `heroSumShare` | 380 على أربعة: 95 ر.س لكل واحد. | 380 على أربعة: قطّة كل واحد 95 ر.س. | 380 split four ways: 95 SAR each. (unchanged) | The per-person amount is «قطّة كل واحد» everywhere. |
| `act2Title` | نحسب | نقسم | We count → We split | Echoes the hero line («نجمع … ونقسمها»): pool, split, settle. |
| `act3Title` | نسوّي | نصفّي | We settle (unchanged) | «نسوّي» alone reads "we do"; «نصفّي الحساب» is what people say for settling up. |
| `act1Text` | ريم دفعت المشاوي 240، ونواف الحلا 80، وسارة العصيرات 60، وفهد نسي محفظته. كله ينجمع في القطّة: 380 ر.س. | أنت دفعت المشاوي 240، و{nameA} الحلا 80، و{nameB} العصيرات 60، ومحفظة {nameC} في البيت. كله ينجمع في القطّة: 380 ر.س. | Reem paid 240 for the grills, Nawaf 80 for dessert, Sara 60 for juices, and Fahad forgot his wallet. It all goes in the pot: 380 SAR. → You paid 240 for the grills, {nameA} 80 for dessert, {nameB} 60 for juices, and {nameC}'s wallet stayed at home. It all goes in the pot: 380 SAR. | «ريم دفعت … وفهد نسي محفظته» gave two names a gender. Now no verb follows a name, and the amount keeps its currency on its line. |
| `act2Text` | نقسمها على أربعة: 95 ر.س على كل واحد. يعني ريم لها 145، ونواف عليه 15، وسارة عليها 35، وفهد عليه 95. | نقسمها على أربعة: قطّة كل واحد 95 ر.س. يعني أنت لك 145، وعلى {nameA} 15، وعلى {nameB} 35، وعلى {nameC} 95. | Split four ways, that is 95 SAR each. So Reem is owed 145, Nawaf owes 15, Sara owes 35 and Fahad owes 95. → Split four ways, that's 95 SAR each. You get 145 back; {nameA} owes 15, {nameB} 35 and {nameC} 95. | «له / عليه / عليها» told each name's gender; «لك» and «على فلان» don't. «قطّة كل واحد» for the share. |
| `act3Text` | ثلاث تحويلات بس، كلها لريم: فهد 95، وسارة 35، ونواف 15. وبعدها؟ خالصين. | ثلاث تحويلات بس، كلها لك أنت: من {nameC} 95، ومن {nameB} 35، ومن {nameA} 15. وبعدها؟ خالصين. | Just three transfers, all to Reem: 95 from Fahad, 35 from Sara and 15 from Nawaf. And then? All settled. → Just three transfers. You get 95 from {nameC}, 35 from {nameB} and 15 from {nameA}. And then? All settled. | Same story, told without a gendered word. |
| `introSkip` | تخطّي | تجاوز | Skip (unchanged) | «تخطّي» reads as a feminine imperative; «تجاوز» is the usual "Skip" and has no gender. |
| `examplesLabel` | (new) | أسماء المثال | (new) → Example names | New: the label of the «شباب \| بنات» switch. |
| `examplesBoys` | (new) | شباب | (new) → Guys | New. |
| `examplesGirls` | (new) | بنات | (new) → Girls | New. |
| `brandHome` | (new) | قطّة: الصفحة الرئيسية | (new) → Gatta: home page | New: the wordmark is a link to the home page now. |

## The calculator

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `qcJumpCta` | احسبوها الحين | احسبها الحين | Split it now (unchanged) | The site speaks to one person everywhere else («اكتب»، «جرّب»). |
| `qcTipLabel` | الخدمة / البقشيش % (اختياري) | نسبة الخدمة أو البقشيش (اختياري) | Service / tip % (optional) → Service or tip, % (optional) | The «%» and the slash floated in the middle of the label. |
| `qcTipAmount` | الخدمة / البقشيش ({pct}%) | الخدمة أو البقشيش ({pct}%) | Service / tip ({pct}%) → Service or tip ({pct}%) | «أو» reads better than a slash. |
| `qcColWeight` | الحصّة | القطّات | Share → Shares | «حصّة» is gone. Everyone counts for one qatta, and someone can count for two. |
| `qcSplitCustom` | حصص مختلفة | مو بالتساوي | Custom shares → Not equally | Says the choice plainly, beside «بالتساوي». |
| `qcWeightsHint` | مثلاً: 1، 1، 2، يعني صاحب الـ 2 يدفع ضعف الباقين. | كل واحد عليه قطّة (1)، واكتب 2 للي يدفع الضعف. | Example: 1, 1, 2, where a share of 2 pays twice as much as the others. → Everyone counts as 1; type 2 for someone who pays double. | The brand word as the unit, and an instruction instead of a puzzle («صاحب الـ 2»). |
| `qcWeightAria` | حصّة {name} | كم قطّة على {name} | {name}'s share → Shares for {name} | «حصّة» is gone. |
| `qcErrWeightInvalid` | اكتب حصّة صحيحة، مثل 1 أو 2. | اكتب عدد القطّات، مثل 1 أو 2. | Enter a share, like 1 or 2. → Enter a number of shares, like 1 or 2. | «حصّة» is gone. |
| `qcErrWeightRange` | الحصّة من 0 إلى 100. | القطّات من 0 إلى 100. | Between 0 and 100. (unchanged) | «حصّة» is gone. |
| `qcErrWeightsZero` | لازم شخص واحد على الأقل تكون حصّته أكبر من صفر. | لازم يكون على واحد منكم قطّة على الأقل. | At least one person needs a share above zero. (unchanged) | «حصّة» is gone, and it's shorter. |
| `qcCopy` | نسخ النتيجة | انسخ النتيجة | Copy result (unchanged) | Buttons are imperatives. |
| `qcShare` | مشاركة | شارك | Share (unchanged) | Buttons are imperatives. |
| `qcCtaLink` | سجّل مجاناً | سجّل مجانًا | Create a free account (unchanged) | Tanween on the letter before the alif, the recommended spelling, used the same way everywhere now. |
| `qcEqualPrompt` | اكتب مبلغ الفاتورة وعدد الأشخاص، وتطلع لك النتيجة هنا على طول. | اكتب المبلغ وعدد الأشخاص، وتطلع لك قطّة كل واحد هنا على طول. | Enter the total and the number of people to see the result here instantly. → Enter the total and the number of people to see each person's share here. | Says what comes out, in the brand word. |
| `qcEachPays` | كل واحد يدفع {amount} | قطّة كل واحد {amount} | Each person pays {amount} (unchanged) | The per-person amount is «قطّة كل واحد». |
| `qcPerPerson` | على كل واحد | قطّة كل واحد | Per person (unchanged) | Same. |
| `qcFairShare` | على كل واحد | قطّة كل واحد | Each person's share (unchanged) | Same. |
| `qcAllEven` | الكل خالص! ما فيه تحويلات | كلكم خالصين! ما فيه تحويلات | Everyone's even! No transfers needed → All square! No transfers needed | «الكل خالص» put everyone in the singular. |
| `qcErrAmountTooLarge` | المبلغ لازم يكون 1,000,000 ر.س أو أقل. | أكثر شي مليون ر.س. | The amount must be 1,000,000 SAR or less. (unchanged) | The same shape as «أكثر شي 50 شخص.», and a word instead of seven digits. |
| `qcSaveMonth` | أضفها لحصّتي | أضفها لقطّتي | Add to my share (unchanged) | «حصّتي» is gone; the button names the tool it adds to («قطّتي هالشهر»). |

## Groups and balances

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `errForbidden` | ما عندك صلاحية لهذا. | ما عندك صلاحية تسوّي هذا. | You don't have permission to do that. (unchanged) | «لهذا» was left hanging. |
| `shareWord` | الحصّة | قطّته | share (unchanged) | «الحصّة» is gone. Beside «دفع» in a member's row, so «القطّة» (the pot) can't be misread. |
| `perMemberShare` | على كل واحد: {amount} | قطّة كل واحد: {amount} | Each member's share: {amount} (unchanged) | The per-person amount is «قطّة كل واحد». |
| `allSettledDesc` | ما فيه تحويلات مطلوبة، كل واحد دفع اللي عليه. | ما فيه تحويلات، كل واحد دفع قطّته. | No transfers needed: everyone paid their share. (unchanged) | Shorter, and in the brand word. |

## Tools (the wheel, polls, «قطّتي هالشهر»)

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `toastQattaSaved` | أضفنا حصّتك ({amount}) لهالشهر | أضفنا قطّتك ({amount}) لهالشهر | Added your share ({amount}) to this month (unchanged) | «حصّتك» is gone. |
| `noQattatDescGuest` | احسب قطّة بالحاسبة واضغط «أضفها لحصّتي». | احسب قطّة بالحاسبة واضغط «أضفها لقطّتي». | Split a bill with the calculator and tap “Add to my share”. (unchanged) | The button's new name. |
| `toolBudget` | حصّتي هالشهر | قطّتي هالشهر | My share this month (unchanged) | «حصّتي» is gone: your share is «قطّتك». |
| `budgetSubtitle` | نجمع حصّتك من كل قطّاتك هالشهر تلقائياً. | نجمع لك كل قطّاتك هالشهر تلقائيًا. | Your share of every split this month, added up for you. (unchanged) | «حصّتك من كل قطّاتك» said "share" twice; one brand word now. |
| `toolsTitle` | قائمة الأدوات | أدوات الطلعة | Outing tools (unchanged) | «قائمة الأدوات» was a literal "list of tools"; this says what they are for (and matches the English). |
| `drawBtn` | قرّع لنا | سوّ قرعة | Pick for us (unchanged) | «قرّع لنا» is unusual; «سوّ قرعة» is what people say. |
| `wheelInputPh` | مثلاً: كبسة | مثلًا: كبسة | e.g. Kabsa (unchanged) | Tanween spelled the same way everywhere. |
| `descBudget` | كم طلع عليك من قطّاتك هالشهر، وحط لك ميزانية تمشي عليها. | شوف كم طلع عليك من قطّاتك هالشهر، وحط لك ميزانية تمشي عليها. | What your outings cost you this month, with an optional budget. (unchanged) | It began with «كم» but asked nothing; «شوف» makes it a sentence. |
| `noQattatDesc` | أي مصروف ينضاف في قطّاتك ينحسب هنا تلقائياً. | أي مصروف ينضاف في قروباتك ينحسب هنا تلقائيًا. | Every expense added in your groups shows up here automatically. (unchanged) | Expenses are added in groups, as the English says, not "in your qattas"; tanween spelled as everywhere else. |
| `errAlreadyDecided` | الخيار محسوم. | التصويت محسوم من قبل. | This one is already decided. (unchanged) | «الخيار محسوم» didn't say what was decided: the poll is. |

## Signing in

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `authRegisterTitle` | ابدأ قطّتك | حيّاك في قطّة | Start your Gatta → Welcome to Gatta | «ابدأ قطّتك» now clashes with «قطّتك» (your share). A Saudi welcome instead, the same in writing for him and her. |
| `tryGuest` | جرّب الحساب التجريبي | ادخل بالحساب التجريبي | Try the demo account (unchanged) | «جرّب الحساب التجريبي» said "try" twice. |
| `loginTab` | تسجيل الدخول | دخول | Log in (unchanged) | One action, one name: the tab now matches the button and the header («دخول»). |
| `registerSubmit` | أنشئ حسابي | سوّ حسابي | Create my account (unchanged) | The everyday verb, as in «سوّ القروب»; «أنشئ» is formal. |

## Forgot password

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `fpChangeEmail` | تغيير الإيميل | غيّر الإيميل | Change email (unchanged) | Buttons are imperatives. |

## Examples inside fields

| Key | Arabic before | Arabic now | English before → now | Why |
|---|---|---|---|---|
| `phName` | سارة أحمد | {nameA} أحمد | Sara Ahmed → {nameA} Ahmed | A name field's example guessed the visitor's gender («سارة أحمد»). It follows «شباب \| بنات» now, neutral by default. |
| `phItemWho` | سعود | {nameB} | Saud → {nameB} | Same («سعود»). |
| `phLedgerPerson` | أبو فهد | {nameC} | Fahad → {nameC} | Same («أبو فهد»). |

`{nameA}`, `{nameB}` and `{nameC}` are the example's three friends: نور، جود، ريان by default (Noor, Jood, Rayan), فهد، نواف، سعود with «شباب», ريم، سارة، نوف with «بنات» (`EXAMPLE_NAMES` in app.js).

## Outside the translations

| Where | Before | Now | Why |
|---|---|---|---|
| The page's description, its share description and the app manifest | قسّم المصاريف مع شلّتك بدون إحراج: احسب القطّة، خلّوا العجلة تختار، وزّعوا الأغراض، وسجّل ذممك. | قسّم المصاريف مع شلّتك بالعدل: احسب قطّة كل واحد، وخلّ العجلة تختار، ووزّع أغراض الطلعة، وسجّل ذممك. | It talked to one person and to a group in the same sentence («قسّم … خلّوا»); now to one person throughout, with «قطّة كل واحد». |
| The share image and its description (og-image.jpg) | «ننسجها سوا، ونقسمها بالعدل.», ريم / نواف / سارة / فهد, «95 ر.س لكل واحد» | «نجمع القطّة سوا، ونقسمها بالعدل.», أنت / نور / جود / ريان, «قطّة كل واحد 95 ر.س» | The new line and the neutral example. |
| The wordmark in the header (and on the 404 page) | a picture named «قطّة» | a link named «قطّة: الصفحة الرئيسية» | It goes to the home page now. |

## Read and left as they were

- **The two emails** (the reset code and "your password changed"): they live in the API (`expense-splitter/resources/views/mail/`), which this round does not touch. Read through: no «حصّة», short, natural Saudi wording («هلا …،», «الرمز صالح 10 دقائق بس.», «إذا مو أنت اللي غيّرتها …»). Nothing to change.
- **Everything else**: the other 502 Arabic strings were read one by one on the screens they belong to and kept. They already follow the voice: Saudi white dialect, «القروب», «خالص / خالصين», imperatives such as «اكتب»، «جرّب»، «اختار», sentences that end with a full stop, «ر.س» kept.
- **Members' rows** keep the generic masculine of «العضو» («له / عليه», «دفع», now «قطّته»), as Arabic interfaces do for a person whose gender the app doesn't know. Only the examples, which the site writes itself, had to stop guessing.
