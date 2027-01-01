'use strict';

/* ==========================================================================
   قطّة / Gatta — front-end
   --------------------------------------------------------------------------
    1. Translations
    2. Config, storage & session
    3. Data normalisation
    4. API layer
    5. State
    6. Helpers (i18n, formatting, validation, markup)
    7. UI primitives (toasts, modals, forms, loading buttons)
    8. Auth view
    9. Language + theme
   10. Routing
   11. Dashboard
   12. Group detail
   13. Init
   ========================================================================== */

/* ==========================================================================
   1. TRANSLATIONS
   ========================================================================== */

const translations = {
  ar: {
    authTagline: 'قسّم المصاريف مع شلّتك بدون إحراج.',
    pageTitleHome: 'قطّة | Gatta — قسّم المصاريف مع شلّتك',
    pageTitle: '{page} | قطّة',
    authLoginTitle: 'هلا والله',
    authLoginLead: 'ادخل وكمّل من وين ما وقفت.',
    authGroupLead: 'ادخل، ونفتح لك القروب على طول.',
    authRegisterTitle: 'حيّاك في قطّة',
    authRegisterLead: 'دقيقة وحدة، وتسوّي أول قروب.',
    tryGuest: 'ادخل بالحساب التجريبي',
    orDivider: 'أو',
    loginTab: 'دخول',
    registerTab: 'حساب جديد',
    emailLabel: 'الإيميل',
    passwordLabel: 'كلمة المرور',
    loginSubmit: 'دخول',
    nameLabel: 'اسمك',
    confirmPasswordLabel: 'تأكيد كلمة المرور',
    registerSubmit: 'سوّ حسابي',
    demoNote: 'مشروع للعرض، فلا تكتب فيه بيانات حقيقية.',
    logout: 'تسجيل الخروج',
    accountLabel: 'حسابك',
    myGroups: 'قروباتي',
    pageGroup: 'القروب', // the tab's title while a group's name is still on its way
    myGroupsSubtitle: 'تابع مصاريفك المشتركة مع شلّتك.',
    newGroup: 'قروب جديد',
    backToGroups: 'رجوع لقروباتي',
    newGroupTitle: 'قروب جديد',
    groupNameLabel: 'اسم القروب',
    groupDescLabel: 'الوصف (اختياري)',
    cancel: 'إلغاء',
    create: 'سوّ القروب',
    addMemberTitle: 'أضف عضو',
    memberEmailLabel: 'إيميل العضو',
    add: 'أضف',
    addExpenseTitle: 'أضف مصروف',
    expenseDescLabel: 'اسم المصروف',
    expenseAmountLabel: 'المبلغ (ر.س)',
    expensePaidByLabel: 'مين دفع؟',
    splitEquallyHint: 'المبلغ ينقسم بالتساوي على كل الأعضاء.',
    settleTitle: 'أكّد التحويل',
    confirmSettle: 'سجّل التحويل',

    currency: 'ر.س',
    memberCount_one: 'عضو واحد',
    memberCount_two: 'عضوين',
    memberCount_few: '{n} أعضاء',
    memberCount_other: '{n} عضو',
    groupCount_one: 'قروب واحد',
    groupCount_two: 'قروبين',
    groupCount_few: '{n} قروبات',
    groupCount_other: '{n} قروب',
    summaryTitle: 'خلاصة حسابك',
    summaryNote: 'صافي حسابك في {groups}',
    summaryOwedToYou: 'لك عند الشلّة',
    summaryYouOwe: 'عليك للشلّة',
    bentoOwedFrom: 'من {groups}',
    bentoOweIn: 'في {groups}',
    bentoNoneOwed: 'محد عنده لك شي',
    bentoNoneOwe: 'ما عليك لأحد شي',
    summaryStatePos: 'لك',
    summaryStateNeg: 'عليك',
    summaryStateZero: 'خالص',
    summaryStateEven: 'لك قد ما عليك',
    groupFresh: 'بدون مصاريف للحين',
    youAreOwedLabel: 'لك',
    youOweLabel: 'عليك',
    getsBackLabel: 'له',
    owesLabel: 'عليه',
    settledUpLabel: 'خالص',
    you: 'أنت',
    creatorBadge: 'صاحب القروب',
    addMemberBtn: 'أضف عضو',
    addExpenseBtn: 'أضف مصروف',
    refresh: 'تحديث',
    tabMembers: 'الأعضاء',
    tabExpenses: 'المصاريف',
    tabBalances: 'الأرصدة',
    tabSettlements: 'مين يحوّل لمين',
    paidWord: 'دفع',
    paidByName: 'من جيب {name}', // no verb: a verb would say whether {name} is a man or a woman
    shareWord: 'قطّته',
    totalSpent: 'إجمالي المصاريف',
    expensesCount: 'عدد المصاريف',
    perMemberShare: 'قطّة\u00a0كل\u00a0واحد: {amount}',
    loading: 'لحظة…',
    emptyGroupsTitle: 'ما عندك قروب للحين',
    emptyGroupsDesc: 'سوّ قروب للرحلة أو العشاء أو الاستراحة، وتابع مين دفع ومين عليه.',
    emptyGroupsCta: 'سوّ أول قروب',
    noExpensesTitle: 'القطّة لسه فاضية',
    noExpensesDesc: 'سجّل أول مصروف، ونحسب لك مين له ومين عليه.',
    allSettledDesc: 'ما فيه تحويلات، كل واحد دفع قطّته.',
    loadErrorTitle: 'ما قدرنا نحمّل البيانات',
    retry: 'جرّب مرة ثانية',
    settleBtn: 'سجّل التحويل',
    settleSentence: 'بنسجّل تحويل {amount} من {from} إلى {to}، والأرصدة تتحدّث على طول.',
    toastGroupCreated: 'القروب جاهز',
    toastMemberAdded: 'أضفنا العضو للقروب',
    toastExpenseAdded: 'سجّلنا المصروف',
    toastSettled: 'سجّلنا التحويل',
    toastRefreshed: 'كل شي محدّث',
    toastWelcome: 'هلا {name}!',
    errRequired: 'كمّل كل الحقول.',
    errInvalidEmail: 'اكتب إيميل صحيح.',
    errInvalidCredentials: 'الإيميل أو كلمة المرور غلط.',
    errPasswordMismatch: 'التأكيد ما يطابق كلمة المرور.',
    errWeakPassword: 'كلمة المرور لازم تكون 8 خانات على الأقل.',
    errEmailInUse: 'هذا الإيميل مسجّل من قبل، جرّب تسجّل دخول.',
    errMemberNotFound: 'ما فيه حساب بهذا الإيميل، خلّه يسوّي حساب أول.',
    errMemberExists: 'هذا العضو موجود في القروب من قبل.',
    errGroupNameRequired: 'اكتب اسم القروب.',
    errInvalidAmount: 'اكتب مبلغ صحيح أكبر من صفر.',
    errAmountTooLarge: 'المبلغ كبير زيادة.',
    errExpenseDescRequired: 'اكتب اسم المصروف.',
    errForbidden: 'ما عندك صلاحية تسوّي هذا.',
    errNotFound: 'اللي تدوّر عليه ما عاد موجود، يمكن انحذف.',
    createdByYouSuffix: '(أنت)',
    errNetwork: 'ما قدرنا نوصل للسيرفر. شيّك على النت وجرّب مرة ثانية.',
    errSession: 'انتهت جلستك، سجّل دخولك مرة ثانية.',
    errGeneric: 'ما ضبطت هالمرة، جرّب مرة ثانية.',

    closeLabel: 'إغلاق',
    toggleThemeLabel: 'تبديل الوضع الليلي',
    phName: '{hintA} أحمد',
    phGroupName: 'رحلة جدة',
    phGroupDesc: 'السكن والأكل والبنزين',
    phExpenseDesc: 'عشاء الخميس',

    /* Quick Gatta calculator: home page section #quick-calc (quick-calc.js) */
    qcJumpCta: 'احسبها الحين',
    qcTitle: 'حاسبة قطّة السريعة',
    qcLead: 'قسّم الفاتورة أو صفِّ الحساب بين الشلّة في ثواني.',
    qcPrivacy: 'بدون تسجيل: الحسبة كلها تصير في متصفحك، وما نرسل أي بيانات.',
    qcPrivacyMember: 'الحسبة هنا على جهازك بس، وما تنضاف لقروباتك.',
    qcModesLabel: 'نوع الحسبة',
    qcTabEqual: 'قسمة بالتساوي',
    qcTabPaid: 'مين دفع كم',
    qcTotalLabel: 'مبلغ الفاتورة (ر.س)',
    qcPeopleLabel: 'كم شخص؟',
    qcPeopleHint: 'من 2 إلى 50 شخص',
    qcPeopleDec: 'نقّص شخص',
    qcPeopleInc: 'زوّد شخص',
    qcTipLabel: 'نسبة الخدمة أو البقشيش (اختياري)',
    qcTipHint: 'من 0 إلى 30%',
    qcRoundLegend: 'التقريب (اختياري)',
    qcRoundNone: 'بدون',
    qcRound1: 'لأقرب 1\u00a0ر.س', // \u00a0: the number never wraps away from its currency
    qcRound5: 'لأقرب 5\u00a0ر.س',
    qcColName: 'الاسم',
    qcColPaid: 'دفع (ر.س)',
    qcColWeight: 'القطّات',
    qcAddPerson: 'أضف شخص',
    qcMaxPeople: 'وصلت للحد الأقصى: 50 شخص',
    qcSplitLegend: 'كيف نقسم المجموع؟',
    qcSplitEqual: 'بالتساوي',
    qcSplitCustom: 'مو بالتساوي',
    qcWeightsHint: 'كل واحد عليه قطّة (1)، واكتب 2 للي يدفع الضعف.',
    qcCopy: 'انسخ النتيجة',
    qcShare: 'شارك',
    qcReset: 'ابدأ من جديد',
    qcCtaText: 'تبي تحفظ القطّة وتتابع مين دفع؟',
    qcCtaLink: 'سجّل مجانًا',
    qcCtaMemberText: 'تبي تسجّلها مع الشلّة وتتابع مين دفع؟',
    qcCtaMemberLink: 'سوّ قروب جديد',
    qcPersonDefault: 'شخص {n}',
    qcPourAgain: 'صبّ مرة ثانية',
    qcCupsSr: 'قطّة كل واحد: {list}.',
    qcCupsJoin: '، ',
    qcCupsMore: 'و{n} غيرهم',
    qcNameAria: 'اسم الشخص {n}',
    qcPaidAria: 'المبلغ من جيب {name}',
    qcWeightAria: 'كم قطّة على {name}',
    qcRemoveAria: 'احذف {name}',
    qcEqualPrompt: 'اكتب المبلغ وعدد الأشخاص، وتطلع لك قطّة\u00a0كل\u00a0واحد هنا على طول.',
    qcPaidPrompt: 'اكتب كم دفع كل شخص، وتطلع لك التحويلات هنا على طول.',
    qcFixErrors: 'صحّح اللي بالأحمر عشان تطلع النتيجة.',
    qcEachPays: 'قطّة\u00a0كل\u00a0واحد {amount}',
    qcGroupPays_one: 'شخص واحد يدفع {amount}',
    qcGroupPays_two: 'شخصين يدفعون {amount}',
    qcGroupPays_few: '{n} أشخاص يدفعون {amount}',
    qcGroupPays_many: '{n} شخص يدفعون {amount}',
    qcGroupPays_other: '{n} شخص يدفعون {amount}',
    qcGroupsJoin: '، و',
    qcRemainderNote: 'المبلغ ما ينقسم بالتساوي، فوزّعنا الباقي ({amount}) هللة هللة على أول الأشخاص.',
    qcBill: 'الفاتورة',
    qcTipAmount: 'الخدمة أو البقشيش ({pct}%)',
    qcGrandTotal: 'الإجمالي مع البقشيش',
    qcPeopleCount: 'عدد الأشخاص',
    qcPerPerson: 'قطّة\u00a0كل\u00a0واحد',
    qcPerBill: 'من الفاتورة',
    qcPerTip: 'من البقشيش',
    qcPerTotal: 'المجموع',
    qcWithoutRounding: 'بدون تقريب: {text}',
    qcRoundedNote: 'بعد التقريب {unit}',
    qcUnit1: 'لأقرب 1 ر.س',
    qcUnit5: 'لأقرب 5 ر.س',
    qcRoundedTotal: 'المجموع {amount}',
    qcExtra: 'زيادة {amount} عن الإجمالي',
    qcShort: 'ناقص {amount} عن الإجمالي',
    qcNoDiff: 'نفس الإجمالي بالضبط',
    qcAllEven: 'كلكم خالصين! ما فيه تحويلات',
    qcTransfers_one: 'تحويل واحد ويخلص الحساب',
    qcTransfers_two: 'تحويلين ويخلص الحساب',
    qcTransfers_few: '{n} تحويلات ويخلص الحساب',
    qcTransfers_many: '{n} تحويل ويخلص الحساب',
    qcTransfers_other: '{n} تحويل ويخلص الحساب',
    qcTotalSpent: 'إجمالي المصاريف',
    qcFairShare: 'قطّة\u00a0كل\u00a0واحد',
    qcTransfersTitle: 'التحويلات',
    qcBalancesTitle: 'الأرصدة',
    qcTransferSentence: 'على {from} تحويل {amount} إلى {to}',
    qcCopied: 'نسخنا النتيجة',
    qcCopyFailed: 'ما قدرنا ننسخها، حدّد النص وانسخه بنفسك.',
    qcResetDone: 'مسحنا الحسبة',
    qcErrTotalEmpty: 'اكتب مبلغ الفاتورة.',
    qcErrAmountInvalid: 'اكتب رقم صحيح، مثل 150 أو 87.50.',
    qcErrAmountNegative: 'المبلغ ما يكون بالسالب.',
    qcErrAmountTooLarge: 'أكثر شي مليون ر.س.',
    qcErrAmountDecimals: 'خانتين بعد الفاصلة بالكثير (هللات).',
    qcErrAmountZero: 'المبلغ لازم يكون أكبر من صفر.',
    qcErrPeopleEmpty: 'اكتب عدد الأشخاص.',
    qcErrPeopleInvalid: 'اكتب عدد صحيح بدون كسور.',
    qcErrPeopleTooFew: 'أقل شي شخصين.',
    qcErrPeopleTooMany: 'أكثر شي 50 شخص.',
    qcErrTipInvalid: 'اكتب نسبة صحيحة، مثل 10.',
    qcErrTipRange: 'النسبة من 0 إلى 30%.',
    qcErrWeightInvalid: 'اكتب عدد القطّات، مثل 1 أو 2.',
    qcErrWeightRange: 'القطّات من 0 إلى 100.',
    qcErrDecimals: 'خانتين بعد الفاصلة بالكثير.',
    qcErrWeightsZero: 'لازم يكون على واحد منكم قطّة على الأقل.',

    /* Forgot password: 3-step flow in the auth card (forgot-password.js) */
    fpForgotLink: 'نسيت كلمة المرور؟',
    fpRegionLabel: 'استعادة كلمة المرور',
    fpBackToLogin: 'رجوع لتسجيل الدخول',
    fpStepsLabel: 'خطوات استعادة كلمة المرور',
    fpStepEmail: 'الإيميل',
    fpStepCode: 'الرمز',
    fpStepPassword: 'كلمة المرور الجديدة',
    fpStepDone: '(تم)',
    fpEmailTitle: 'استعادة كلمة المرور',
    fpEmailLead: 'اكتب الإيميل اللي سجّلت فيه، ونرسل لك رمز تحقق من 6 أرقام.',
    fpSendCode: 'أرسل لي الرمز',
    fpCodeTitle: 'اكتب الرمز',
    fpCodeSentNote: 'إذا كان الإيميل مسجّل عندنا، بيوصلك رمز من 6 أرقام.',
    fpCodeResent: 'إذا كان الإيميل مسجّل عندنا، بيوصلك رمز جديد من 6 أرقام.',
    fpCodeStillValid: 'الرمز اللي أرسلناه قبل شوي لسه شغّال، اكتبه هنا.',
    fpSentTo: 'الإيميل:',
    fpChangeEmail: 'غيّر الإيميل',
    fpCodeLabel: 'رمز التحقق',
    fpDigitLabel: 'الرقم {n} من {total}',
    fpCodeHint: 'الرمز صالح 10 دقائق، وتقدر تلصقه كامل مرة وحدة.',
    fpVerify: 'أكّد الرمز',
    fpResend: 'أرسل الرمز مرة ثانية',
    fpResendIn: 'تقدر تعيد الإرسال بعد {time}',
    fpRequestNew: 'اطلب رمز جديد',
    fpPasswordTitle: 'كلمة مرور جديدة',
    fpPasswordLead: 'اختار كلمة مرور غير اللي تستخدمها الحين.',
    fpNewPasswordLabel: 'كلمة المرور الجديدة',
    fpShowPassword: 'إظهار كلمة المرور',
    fpRulesLabel: 'شروط كلمة المرور',
    fpRuleLength: '8 خانات على الأقل',
    fpRuleLetters: 'فيها حروف',
    fpRuleNumbers: 'فيها أرقام',
    fpRuleMatch: 'التأكيد يطابق كلمة المرور',
    fpRuleMet: 'تمام',
    fpRuleUnmet: 'لسه',
    fpStrengthEmpty: 'قوة كلمة المرور',
    fpStrengthLabel: 'قوة كلمة المرور: {level}',
    fpStrength1: 'ضعيفة',
    fpStrength2: 'مقبولة',
    fpStrength3: 'جيدة',
    fpStrength4: 'قوية',
    fpSavePassword: 'احفظ كلمة المرور',
    fpDoneTitle: 'تغيّرت كلمة المرور',
    fpDoneLead: 'سجّلنا خروجك من كل الأجهزة. ادخل الحين بكلمة المرور الجديدة.',
    fpRedirecting: 'بنرجعك لتسجيل الدخول خلال لحظات…',
    fpGoToLogin: 'سجّل دخولك الحين',
    fpErrCodeIncomplete: 'اكتب الرمز كامل (6 أرقام).',
    fpErrWrongCode_one: 'الرمز غلط. باقي لك محاولة وحدة.',
    fpErrWrongCode_two: 'الرمز غلط. باقي لك محاولتين.',
    fpErrWrongCode_few: 'الرمز غلط. باقي لك {n} محاولات.',
    fpErrWrongCode_other: 'الرمز غلط. باقي لك {n} محاولة.',
    fpErrCodeLocked: 'خلصت محاولاتك لهذا الرمز، اطلب رمز جديد.',
    fpErrCodeExpired: 'الرمز انتهى، اطلب رمز جديد.',
    fpErrTokenExpired: 'انتهى وقت تغيير كلمة المرور، اطلب رمز جديد وابدأ من أول.',
    fpErrTooMany: 'محاولات كثيرة، جرّب بعد {time}.',
    fpErrWeakPassword: 'كلمة المرور لازم تكون 8 خانات على الأقل، وفيها حروف وأرقام.',
    fpErrSamePassword: 'هذي نفس كلمة المرور الحالية، اختار وحدة جديدة.',

    /* Group tools (group-tools.js): polls + checklist */
    tabPolls: 'فكّنا من الحيرة',
    tabChecklist: 'مين بيجيب\u00a0وش؟', // \u00a0: on two lines, «مين» goes alone on the first, never «وش؟» on the last
    deleteLabel: 'احذف',
    addToGattaBtn: 'أضفه للقطّة',
    toolExpenseTitle: 'أضفه للقطّة',
    errAlreadyLogged: 'انضاف للقطّة من قبل.',

    newPollBtn: 'تصويت جديد',
    newPollTitle: 'تصويت جديد',
    pollTitleLabel: 'على وش نصوّت؟',
    phPollTitle: 'وين نتعشى الليلة؟',
    pollOptionsLabel: 'الخيارات',
    phPollOption: 'خيار {n}',
    pollOptionsHint: 'خيارين على الأقل، وأي أحد في القروب يقدر يضيف بعدين.',
    addOptionBtn: 'أضف خيار',
    removeOptionLabel: 'شيل الخيار',
    phNewOption: 'عندك فكرة ثانية؟',
    startPollBtn: 'ابدأ التصويت',
    noPollsTitle: 'ما فيه تصويت للحين',
    noPollsDesc: 'محتارين؟ افتحوا تصويت وخلّوا الأغلبية تقرر.',
    pollOpenBadge: 'مفتوح',
    pollClosedBadge: 'مقفول',
    pollByName: 'سؤال {name}',
    pollVotes_zero: 'محد صوّت للحين',
    pollVotes_one: 'صوت واحد',
    pollVotes_two: 'صوتين',
    pollVotes_few: '{n} أصوات',
    pollVotes_other: '{n} صوت',
    yourVoteTag: 'صوتك',
    pollVoteHint: 'اضغط على خيار عشان تصوّت، ولو غيّرت رأيك اضغطه مرة ثانية.',
    closePollBtn: 'اقفل التصويت',
    drawBtn: 'سوّ قرعة',
    pollTieNote: 'تعادل! خلّوا القرعة تحسمها.',
    pollNoVotesNote: 'محد صوّت، خلّوا القرعة تختار.',
    pollWinner: 'الفايز: {label}',
    byDrawBadge: 'بالقرعة',
    toExpenseBtn: 'أضفه للقطّة', // the same words as the checklist's button and the dialog it opens
    loggedBadge: 'انضاف للقطّة', // agrees with «الفايز», as errAlreadyLogged does
    confirmDeletePoll: 'أكيد تبي تحذف التصويت؟',
    toastPollCreated: 'فتحنا التصويت',
    toastOptionAdded: 'أضفنا الخيار',
    toastPollClosed: 'قفلنا التصويت',
    toastDrawResult: 'القرعة اختارت: {label}',
    toastPollDeleted: 'حذفنا التصويت',
    errPollTitleRequired: 'اكتب على وش تصوّتون.',
    errPollOptionsMin: 'لازم خيارين على الأقل.',
    errPollOptionDuplicate: 'فيه خيار مكرر.',
    errOptionRequired: 'اكتب الخيار أول.',
    errOptionExists: 'هذا الخيار موجود.',
    errTooManyOptions: 'الخيارات كثيرة، ما يمديك تضيف أكثر.',
    errPollClosed: 'التصويت انقفل.',
    errAlreadyDecided: 'التصويت محسوم من قبل.',
    errNoTie: 'فيه خيار فايز، ما يحتاج قرعة.',
    errNoWinner: 'حدّدوا الفايز أول.',

    addItemBtn: 'أضف غرض',
    addItemTitle: 'غرض جديد',
    itemNameLabel: 'وش نحتاج؟',
    phItemName: 'فحم',
    itemNoteLabel: 'ملاحظة (اختياري)',
    phItemNote: 'كيسين كبار',
    noItemsTitle: 'القائمة فاضية',
    noItemsDesc: 'اكتبوا اللي تحتاجونه، وكل واحد يختار وش بيجيب.',
    itemOpen: 'محد أخذه',
    itemClaimed: 'على {name}',
    itemClaimedYou: 'عليك',
    itemBought: 'من عند {name} بـ {amount}',
    claimBtn: 'عليّ',
    unclaimBtn: 'مو عليّ',
    confirmDeleteItem: 'أكيد تبي تحذف «{name}»؟',
    toastItemAdded: 'أضفنا الغرض',
    toastClaimed: 'صار عليك',
    toastUnclaimed: 'رجع للقائمة',
    toastItemDeleted: 'حذفنا الغرض',
    errItemNameRequired: 'اكتب وش الغرض.',
    errAlreadyClaimed: 'أحد سبقك عليه.',
    errNotYours: 'هذا الغرض مو عليك.',

    /* Home hub + personal tools (hub.js) */
    guestBannerText: 'بياناتك محفوظة في هذا الجهاز بس.',
    guestBannerCta: 'سجّل دخول واحفظها في حسابك',
    toolsTitle: 'أدوات الطلعة',
    toolsSubtitle: 'جرّبها الحين، ما تحتاج حساب.',
    toolsGroupShared: 'مع الشلّة',
    toolsGroupPersonal: 'لك بروحك',
    openCalc: 'الحاسبة',
    openCalcLabel: 'الحاسبة السريعة',
    backToHome: 'رجوع للرئيسية',
    backToDashboard: 'رجوع للرئيسية',
    lostTitle: 'القطّة فاضية…',
    lostDesc: 'الصفحة اللي تدوّرها مو هنا.',
    groupGoneTitle: 'هذا القروب مو موجود',
    groupGoneDesc: 'يمكن انحذف، أو الرابط ناقص.',
    groupClosedTitle: 'هذا القروب لأعضائه بس',
    groupClosedDesc: 'اطلب من صاحب القروب يضيفك بإيميلك.',
    toolLedger: 'دفتر الذمّة',
    toolBudget: 'قطّتي هالشهر',
    descPolls: 'محتارين؟ اكتبوا اقتراحاتكم وخلّوا العجلة تختار، أو صوّتوا.',
    descChecklist: 'وزّعوا أغراض الطلعة وكل واحد يعرف وش عليه.',
    descLedger: 'سجّل وش لك عند الناس ووش عليك لهم، لين يصير كله خالص.',
    descBudget: 'شوف كم طلع عليك من قطّاتك هالشهر، وحط لك ميزانية تمشي عليها.',
    statPollsOpen_zero: 'ما فيه تصويت مفتوح',
    statPollsOpen_one: 'تصويت واحد مفتوح',
    statPollsOpen_two: 'تصويتين مفتوحين',
    statPollsOpen_few: '{n} تصويتات مفتوحة',
    statPollsOpen_other: '{n} تصويت مفتوح',
    statItemsLeft_one: 'باقي غرض واحد',
    statItemsLeft_two: 'باقي غرضين',
    statItemsLeft_few: 'باقي {n} أغراض',
    statItemsLeft_other: 'باقي {n} غرض',
    statAllReady: 'كل شي جاهز',
    youWord: 'أنت',
    statLedger: 'لك {owed} · عليك {owe}',
    statBudget: 'طلع عليك {amount} هالشهر',
    statBudgetOf: 'طلع عليك {amount} من {budget}',
    statPickGroup: 'اختار قروب وابدأ',
    statEmpty: 'ابدأ الحين',

    ledgerSubtitle: 'للسلف الصغيرة اللي تنسى مين أخذها.',
    ledgerOwedToMe: 'لي عند الناس',
    ledgerIOwe: 'عليّ للناس',
    addLedgerBtn: 'أضف ذمّة',
    ledgerRemainingOwed: 'باقي لك {amount}',
    ledgerRemainingOwe: 'باقي عليك {amount}',
    ledgerPending: 'باقي',
    ledgerSettled: 'خالص',
    // Read out only. They start with the word on the button, so it can also be pressed by voice
    markSettledLabel: 'باقي، علّمها خالص: {name}',
    markPendingLabel: 'خالص، رجّعها باقي: {name}',
    noLedgerOwedTitle: 'محد عنده لك شي',
    noLedgerOwedDesc: 'لو سلّفت أحد، سجّلها هنا عشان ما تنساها.',
    noLedgerOweTitle: 'ما عليك لأحد شي',
    noLedgerOweDesc: 'لو تسلّفت من أحد، سجّلها وردّها على راحتك.',
    ledgerModalTitle: 'ذمّة جديدة',
    ledgerDirectionLabel: 'وش نوعها؟',
    ledgerPersonLabel: 'الاسم',
    phLedgerPerson: '{hintC}',
    phLedgerNote: 'سلفة عشاء الخميس',
    errLedgerPersonRequired: 'اكتب الاسم.',
    confirmDeleteLedger: 'أكيد تبي تحذف ذمّة {name}؟',
    toastLedgerAdded: 'سجّلناها في الدفتر',
    toastLedgerSettled: 'صارت خالص',
    toastLedgerPending: 'رجعت باقي',
    toastLedgerDeleted: 'حذفناها من الدفتر',

    budgetSubtitle: 'نجمع لك كل قطّاتك هالشهر تلقائيًا.',
    budgetSpentLabel: 'طلع عليك هالشهر',
    budgetTargetOf: 'من ميزانية {amount}',
    budgetLeft: 'باقي لك {amount}',
    budgetOver: 'تعدّيت الميزانية بـ {amount}',
    budgetNone: 'ما حدّدت ميزانية للحين',
    setBudgetBtn: 'حدّد ميزانية',
    editBudgetBtn: 'عدّل الميزانية',
    lastMonthLabel: 'الشهر الماضي: {amount}',
    compareLess: 'أقل من الشهر الماضي بـ {amount}',
    compareMore: 'أكثر من الشهر الماضي بـ {amount}',
    compareSame: 'نفس الشهر الماضي',
    compareNoLast: 'ما كان عندك قطّات الشهر الماضي',
    budgetQattatCount_zero: 'ما شاركت في قطّات هالشهر',
    budgetQattatCount_one: 'من قطّة وحدة',
    budgetQattatCount_two: 'من قطّتين',
    budgetQattatCount_few: 'من {n} قطّات',
    budgetQattatCount_other: 'من {n} قطّة',
    qattatListTitle: 'قطّاتك في {month}',
    qattaExpenses_one: 'مصروف واحد',
    qattaExpenses_two: 'مصروفين',
    qattaExpenses_few: '{n} مصاريف',
    qattaExpenses_other: '{n} مصروف',
    qattaDefaultTitle: 'قطّة بين {n}',
    qattaOfTotal: 'من فاتورة {total}',
    noQattatTitle: 'ما فيه قطّات هالشهر',
    noQattatDesc: 'أي مصروف ينضاف في قروباتك ينحسب هنا تلقائيًا.',
    noQattatDescGuest: 'احسب قطّة بالحاسبة واضغط «أضفها لقطّتي».',
    openCalcBtn: 'احسب قطّة',
    qcSaveMonth: 'أضفها لقطّتي',
    toastQattaSaved: 'أضفنا قطّتك ({amount}) لهالشهر',
    toastQattaDeleted: 'شلناها من حسبة هالشهر',
    budgetModalTitle: 'ميزانيتك الشهرية',
    budgetAmountLabel: 'كم تبي تصرف بالشهر؟ (ر.س)',
    budgetClearBtn: 'شيل الميزانية',
    saveBtn: 'احفظ',
    toastBudgetSaved: 'حفظنا الميزانية',
    toastBudgetCleared: 'شلنا الميزانية',

    localPollHint: 'صوّتوا من نفس الجوال: كل واحد يضغط خياره ويعطيه اللي بعده.',
    undoVoteBtn: 'تراجع عن آخر صوت',
    itemWhoLabel: 'مين بيجيبه؟ (اختياري)',
    phItemWho: '{hintB}',
    markDoneBtn: 'جاهز',
    undoDoneBtn: 'رجّعه',
    itemDoneYou: 'جبته',
    itemDoneBy: 'من عند {name}',
    itemDoneAnon: 'جاهز',
    toastItemDone: 'تمام، جاهز',

    pickGroupTitle: 'اختار القروب',
    pickGroupPolls: 'التصويت يكون داخل القروب عشان كل الشلّة تصوّت.',
    pickGroupChecklist: 'القائمة تكون داخل القروب عشان كل واحد يختار وش بيجيب.',

    wheelModesLabel: 'طريقة الاختيار',
    wheelModeWheel: 'العجلة',
    wheelModeVote: 'التصويت',
    wheelSubtitle: 'اكتبوا الاقتراحات، والعجلة تختار.',
    voteSubtitle: 'صوّتوا، ولو تعادلتوا القرعة تحسمها.',
    wheelListTitle: 'اقتراحاتكم',
    wheelCount: '{n} من {max}',
    wheelInputPh: 'مثلًا: كبسة',
    wheelFullPh: 'العجلة مليانة',
    wheelAddBtn: 'أضف',
    wheelSamples: 'مندي، شاورما، برجر، بيتزا',
    wheelSampleNote: 'هذي أمثلة، تروح أول ما تضيف اقتراحك.',
    wheelEmptyHint: 'اكتب أول اقتراح واضغط «أضف».',
    wheelRemoveLabel: 'شيل {label}',
    wheelClearBtn: 'امسح الكل',
    confirmWheelClear: 'نمسح كل الاقتراحات؟',
    wheelNamesBtn: 'أضف أسماء القروب',
    wheelSpinBtn: 'لفّ العجلة',
    wheelSpinningBtn: 'العجلة تلفّ…',
    wheelNeedTwo: 'اكتب اقتراحين على الأقل عشان تلفّ.',
    wheelWaitKicker: 'وين بتوقف؟',
    wheelPickedKicker: 'العجلة اختارت',
    wheelAgainBtn: 'لفّها مرة ثانية',
    wheelDropBtn: 'استبعد هذا ولفّ',
    wheelPickedLive: 'العجلة اختارت: {label}',
    wheelAddedLive: 'أضفنا {label}',
    wheelRemovedLive: 'شلنا {label}',
    wheelNamesLive: 'أضفنا أسماء القروب',
    errWheelEmpty: 'اكتب الاقتراح أول.',
    errWheelDuplicate: 'هذا الاقتراح موجود.',
    errWheelFull: 'العجلة تشيل 12 اقتراح بس.',
    errWheelNamesThere: 'أسماء القروب موجودة في العجلة.',
    statWheelReady: 'العجلة جاهزة',

    syncTitle: 'عندك بيانات على هذا الجهاز',
    syncLead: 'سجّلتها وأنت ضيف. تبي ننقلها لحسابك عشان تلقاها من أي جهاز؟',
    syncLedger: 'دفتر الذمّة: {n}',
    syncBudget: 'الميزانية الشهرية',
    syncPolls: 'تصويتات مفتوحة: {n}',
    syncItems: 'أغراض القائمة: {n}',
    syncGroupLabel: 'التصويتات والأغراض تروح لأي قروب؟',
    syncNewGroupOption: 'قروب جديد',
    syncNewGroupName: 'طلعتنا الجاية',
    syncVotesNote: 'الأصوات ما تنتقل، بس الأسئلة والخيارات.',
    syncConfirm: 'انقلها لحسابي',
    syncLater: 'بعدين',
    syncDiscard: 'احذفها من الجهاز',
    confirmDiscard: 'أكيد؟ بتنحذف من هذا الجهاز وما ترجع.',
    toastSynced: 'نقلنا بياناتك لحسابك',
    toastSyncPartial: 'نقلنا جزء منها، والباقي محفوظ في الجهاز. جرّب مرة ثانية بعدين.',
    toastDiscarded: 'حذفناها من الجهاز',
    syncBannerText: 'عندك بيانات من وقت ما كنت ضيف، ما انتقلت لحسابك.',
    syncBannerCta: 'انقلها',

    stampSettled: 'خالص',
    receiptTotal: 'الإجمالي',
    guideTitle: 'ثلاث خطوات وتمشي القطّة',
    guideStep1: 'أضف شلّتك',
    guideStep1Desc: 'بالإيميل اللي سجّلوا فيه.',
    guideStep1Wait: 'صاحب القروب يضيفهم بالإيميل.',
    guideStep2: 'سجّل أول مصروف',
    guideStep2Desc: 'مين دفع وكم، والباقي علينا.',
    guideStep3: 'نقسّمها بينكم',
    guideStep3Desc: 'ونقول لكم مين يحوّل لمين.',
    guideDone: 'جاهز',
    heroLede: 'اكتب مين دفع وكم، ونحسب لك قطّة\u00a0كل\u00a0واحد ومين يحوّل لمين.',
    menuLabel: 'القائمة',
    menuSignup: 'حساب جديد',
    menuCalc: 'الحاسبة',
    heroName1: 'أنت',
    heroName2: '{nameA}',
    heroName3: '{nameB}',
    heroName4: '{nameC}',

    switchLangShort: 'غيّر اللغة للإنجليزي، EN',
    heroCue: 'كيف تشتغل قطّة؟',
    act1Title: 'نجمع',
    act1Text: 'أنت دفعت المشاوي، و{nameA} الحلا، و{nameB} العصيرات، ومحفظة {nameC} في البيت.',
    act2Title: 'نقسم',
    act2Text: 'نقسم القطّة على أربعة بالتساوي.',
    howEach: 'قطّة\u00a0كل\u00a0واحد',
    act3Title: 'نصفّي',
    act3Text: 'اللي دفع أقل من قطّته يحوّل الفرق، وكلها لك أنت. ثلاث تحويلات بس.',
    heroTitle: 'نجمع القطّة سوا، ونقسمها بالعدل.',
    heroPot: 'القطّة',
    heroSumShare: '380 على أربعة: قطّة\u00a0كل\u00a0واحد 95\u00a0ر.س.',
    howTitle: 'كيف تشتغل قطّة؟',
    introSkip: 'تجاوز',
    sheetOwed: 'لهم',
    sheetOwes: 'عليهم',
    sheetSquare: 'خالصين',
    moveTo: 'إلى',
    settledWord: 'خالصين.',
    examplesLabel: 'أسماء المثال',
    examplesBoys: 'شباب',
    examplesGirls: 'بنات',
    brandHome: 'قطّة: الصفحة الرئيسية',
  },
  en: {
    authTagline: 'Split expenses with friends, minus the awkwardness.',
    pageTitleHome: 'Gatta | قطّة — Split costs with your friends',
    pageTitle: '{page} | Gatta',
    authLoginTitle: 'Welcome back',
    authLoginLead: 'Log in and pick up where you left off.',
    authGroupLead: "Log in and we'll take you straight to the group.",
    authRegisterTitle: 'Welcome to Gatta',
    authRegisterLead: 'One minute, and your first group is ready.',
    tryGuest: 'Try the demo account',
    orDivider: 'or',
    loginTab: 'Log in',
    registerTab: 'Create account',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    loginSubmit: 'Log in',
    nameLabel: 'Your name',
    confirmPasswordLabel: 'Confirm password',
    registerSubmit: 'Create my account',
    demoNote: "A portfolio project, so please don't enter real data.",
    logout: 'Log out',
    accountLabel: 'Your account',
    myGroups: 'My groups',
    pageGroup: 'Group',
    myGroupsSubtitle: 'Track shared expenses with your friends.',
    newGroup: 'New group',
    backToGroups: 'Back to my groups',
    newGroupTitle: 'New group',
    groupNameLabel: 'Group name',
    groupDescLabel: 'Description (optional)',
    cancel: 'Cancel',
    create: 'Create',
    addMemberTitle: 'Add member',
    memberEmailLabel: "Member's email",
    add: 'Add',
    addExpenseTitle: 'Add expense',
    expenseDescLabel: 'Description',
    expenseAmountLabel: 'Amount (SAR)',
    expensePaidByLabel: 'Who paid?',
    splitEquallyHint: 'The amount is split equally between all members.',
    settleTitle: 'Confirm the transfer',
    confirmSettle: 'Record transfer',

    currency: 'SAR',
    memberCount_one: '1 member',
    memberCount_other: '{n} members',
    groupCount_one: '1 group',
    groupCount_other: '{n} groups',
    summaryTitle: 'Your balance',
    summaryNote: 'Net across {groups}',
    summaryOwedToYou: 'Owed to you',
    summaryYouOwe: 'You owe',
    bentoOwedFrom: 'From {groups}',
    bentoOweIn: 'In {groups}',
    bentoNoneOwed: 'No one owes you',
    bentoNoneOwe: "You don't owe anyone",
    summaryStatePos: "You're owed",
    summaryStateNeg: 'You owe',
    summaryStateZero: 'All settled',
    summaryStateEven: 'It evens out',
    groupFresh: 'No expenses yet',
    youAreOwedLabel: 'owed to you',
    youOweLabel: 'you owe',
    getsBackLabel: 'gets back',
    owesLabel: 'owes',
    settledUpLabel: 'settled up',
    you: 'you',
    creatorBadge: 'Group owner',
    addMemberBtn: 'Add member',
    addExpenseBtn: 'Add expense',
    refresh: 'Refresh',
    tabMembers: 'Members',
    tabExpenses: 'Expenses',
    tabBalances: 'Balances',
    tabSettlements: 'Who pays whom',
    paidWord: 'paid',
    paidByName: 'Paid by {name}',
    shareWord: 'share',
    totalSpent: 'Total spent',
    expensesCount: 'Expenses',
    perMemberShare: "Each member's share: {amount}",
    loading: 'Loading…',
    emptyGroupsTitle: 'No groups yet',
    emptyGroupsDesc: 'Make a group for a trip, a dinner or a weekend away, and keep track of who paid and who owes.',
    emptyGroupsCta: 'Make your first group',
    noExpensesTitle: 'The pot is empty',
    noExpensesDesc: "Add the first expense and we'll work out who owes whom.",
    allSettledDesc: 'No transfers needed: everyone paid their share.',
    loadErrorTitle: "We couldn't load this",
    retry: 'Try again',
    settleBtn: 'Record transfer',
    settleSentence: "We'll record {amount} from {from} to {to}, and the balances update straight away.",
    toastGroupCreated: 'Your group is ready',
    toastMemberAdded: 'Member added',
    toastExpenseAdded: 'Expense added',
    toastSettled: 'Transfer recorded',
    toastRefreshed: 'Everything is up to date',
    toastWelcome: 'Hi {name}!',
    errRequired: 'Fill in every field.',
    errInvalidEmail: 'Enter a valid email address.',
    errInvalidCredentials: 'Wrong email or password.',
    errPasswordMismatch: "The passwords don't match.",
    errWeakPassword: 'Use at least 8 characters for your password.',
    errEmailInUse: 'This email already has an account. Try logging in.',
    errMemberNotFound: 'No account uses this email. Ask them to create one first.',
    errMemberExists: 'This member is already in the group.',
    errGroupNameRequired: 'Enter a group name.',
    errInvalidAmount: 'Enter an amount above zero.',
    errAmountTooLarge: 'That amount is too large.',
    errExpenseDescRequired: 'Enter what the expense was for.',
    errForbidden: "You don't have permission to do that.",
    errNotFound: "We couldn't find that. It may have been deleted.",
    createdByYouSuffix: '(you)',
    errNetwork: "We couldn't reach the server. Check your connection and try again.",
    errSession: 'Your session ended. Log in again.',
    errGeneric: "That didn't work. Try again.",

    closeLabel: 'Close',
    toggleThemeLabel: 'Toggle dark mode',
    phName: '{hintA} Ahmed',
    phGroupName: 'Trip to Jeddah',
    phGroupDesc: 'Stay, food and fuel',
    phExpenseDesc: 'Thursday dinner',

    /* Quick Gatta calculator: home page section #quick-calc (quick-calc.js) */
    qcJumpCta: 'Split it now',
    qcTitle: 'Quick Gatta calculator',
    qcLead: 'Split a bill or settle up with friends in seconds.',
    qcPrivacy: 'No sign-up: everything is calculated in your browser and nothing is sent anywhere.',
    qcPrivacyMember: "This stays on your device and isn't added to your groups.",
    qcModesLabel: 'Calculator mode',
    qcTabEqual: 'Equal split',
    qcTabPaid: 'Who paid what',
    qcTotalLabel: 'Total amount (SAR)',
    qcPeopleLabel: 'Number of people',
    qcPeopleHint: '2 to 50 people',
    qcPeopleDec: 'Fewer people',
    qcPeopleInc: 'More people',
    qcTipLabel: 'Service or tip, % (optional)',
    qcTipHint: '0 to 30%',
    qcRoundLegend: 'Rounding (optional)',
    qcRoundNone: 'None',
    qcRound1: 'Nearest 1\u00a0SAR',
    qcRound5: 'Nearest 5\u00a0SAR',
    qcColName: 'Name',
    qcColPaid: 'Paid (SAR)',
    qcColWeight: 'Shares',
    qcAddPerson: 'Add person',
    qcMaxPeople: "That's the maximum: 50 people",
    qcSplitLegend: 'How to split the total',
    qcSplitEqual: 'Equally',
    qcSplitCustom: 'Not equally',
    qcWeightsHint: 'Everyone counts as 1; type 2 for someone who pays double.',
    qcCopy: 'Copy result',
    qcShare: 'Share',
    qcReset: 'Start over',
    qcCtaText: 'Want to save the pot and track who paid?',
    qcCtaLink: 'Create a free account',
    qcCtaMemberText: 'Want to log it with your group and track who paid?',
    qcCtaMemberLink: 'Make a new group',
    qcPersonDefault: 'Person {n}',
    qcPourAgain: 'Pour again',
    qcCupsSr: 'What each one pays: {list}.',
    qcCupsJoin: ', ',
    qcCupsMore: 'and {n} more',
    qcNameAria: 'Name of person {n}',
    qcPaidAria: 'Amount {name} paid',
    qcWeightAria: 'Shares for {name}',
    qcRemoveAria: 'Remove {name}',
    qcEqualPrompt: "Enter the total and the number of people to see each person's share here.",
    qcPaidPrompt: 'Enter what each person paid to see who owes whom.',
    qcFixErrors: 'Fix the highlighted fields to see the result.',
    qcEachPays: 'Each person pays {amount}',
    qcGroupPays_one: '1 person pays {amount}',
    qcGroupPays_other: '{n} people pay {amount}',
    qcGroupsJoin: ', ',
    qcRemainderNote: "It doesn't divide evenly, so the leftover {amount} goes one halala at a time to the first people.",
    qcBill: 'Bill',
    qcTipAmount: 'Service or tip ({pct}%)',
    qcGrandTotal: 'Total with tip',
    qcPeopleCount: 'People',
    qcPerPerson: 'Per person',
    qcPerBill: 'Bill share',
    qcPerTip: 'Tip share',
    qcPerTotal: 'Total',
    qcWithoutRounding: 'Without rounding: {text}',
    qcRoundedNote: 'Rounded {unit}',
    qcUnit1: 'to the nearest 1 SAR',
    qcUnit5: 'to the nearest 5 SAR',
    qcRoundedTotal: 'collects {amount}',
    qcExtra: '{amount} more than the total',
    qcShort: '{amount} short of the total',
    qcNoDiff: 'matches the total exactly',
    qcAllEven: 'All square! No transfers needed',
    qcTransfers_one: 'One transfer settles everyone',
    qcTransfers_other: '{n} transfers settle everyone',
    qcTotalSpent: 'Total spent',
    qcFairShare: "Each person's share",
    qcTransfersTitle: 'Transfers',
    qcBalancesTitle: 'Balances',
    qcTransferSentence: '{from} pays {to} {amount}',
    qcCopied: 'Result copied',
    qcCopyFailed: "Couldn't copy automatically. Select the text and copy it yourself.",
    qcResetDone: 'Calculator reset',
    qcErrTotalEmpty: 'Enter the total amount.',
    qcErrAmountInvalid: 'Enter a number, like 150 or 87.50.',
    qcErrAmountNegative: "Amounts can't be negative.",
    qcErrAmountTooLarge: 'The amount must be 1,000,000 SAR or less.',
    qcErrAmountDecimals: 'Use at most 2 decimal places (halalas).',
    qcErrAmountZero: 'The amount must be more than zero.',
    qcErrPeopleEmpty: 'Enter the number of people.',
    qcErrPeopleInvalid: 'Enter a whole number.',
    qcErrPeopleTooFew: 'At least 2 people.',
    qcErrPeopleTooMany: 'At most 50 people.',
    qcErrTipInvalid: 'Enter a percentage, like 10.',
    qcErrTipRange: 'Between 0% and 30%.',
    qcErrWeightInvalid: 'Enter a number of shares, like 1 or 2.',
    qcErrWeightRange: 'Between 0 and 100.',
    qcErrDecimals: 'Use at most 2 decimal places.',
    qcErrWeightsZero: 'At least one person needs a share above zero.',

    /* Forgot password: 3-step flow in the auth card (forgot-password.js) */
    fpForgotLink: 'Forgot password?',
    fpRegionLabel: 'Reset your password',
    fpBackToLogin: 'Back to login',
    fpStepsLabel: 'Password reset steps',
    fpStepEmail: 'Email',
    fpStepCode: 'Code',
    fpStepPassword: 'New password',
    fpStepDone: '(done)',
    fpEmailTitle: 'Reset your password',
    fpEmailLead: "Enter the email you signed up with and we'll send you a 6-digit code.",
    fpSendCode: 'Send code',
    fpCodeTitle: 'Enter the code',
    fpCodeSentNote: "If this email is registered with us, you'll get a 6-digit code.",
    fpCodeResent: "If this email is registered with us, you'll get a new 6-digit code.",
    fpCodeStillValid: 'The code we just sent is still valid. Enter it here.',
    fpSentTo: 'Email:',
    fpChangeEmail: 'Change email',
    fpCodeLabel: 'Verification code',
    fpDigitLabel: 'Digit {n} of {total}',
    fpCodeHint: 'The code is valid for 10 minutes. You can paste it in one go.',
    fpVerify: 'Verify code',
    fpResend: 'Resend code',
    fpResendIn: 'Resend code in {time}',
    fpRequestNew: 'Send a new code',
    fpPasswordTitle: 'New password',
    fpPasswordLead: "Choose a password that's different from your current one.",
    fpNewPasswordLabel: 'New password',
    fpShowPassword: 'Show password',
    fpRulesLabel: 'Password requirements',
    fpRuleLength: 'At least 8 characters',
    fpRuleLetters: 'Has letters',
    fpRuleNumbers: 'Has numbers',
    fpRuleMatch: 'Passwords match',
    fpRuleMet: 'done',
    fpRuleUnmet: 'not yet',
    fpStrengthEmpty: 'Password strength',
    fpStrengthLabel: 'Password strength: {level}',
    fpStrength1: 'Weak',
    fpStrength2: 'Fair',
    fpStrength3: 'Good',
    fpStrength4: 'Strong',
    fpSavePassword: 'Save password',
    fpDoneTitle: 'Password changed',
    fpDoneLead: "We've logged you out on all devices. Log in with your new password.",
    fpRedirecting: 'Taking you back to login…',
    fpGoToLogin: 'Log in now',
    fpErrCodeIncomplete: 'Enter the full 6-digit code.',
    fpErrWrongCode_one: "That code isn't right. 1 attempt left.",
    fpErrWrongCode_other: "That code isn't right. {n} attempts left.",
    fpErrCodeLocked: 'Too many wrong tries for this code. Request a new one.',
    fpErrCodeExpired: 'This code has expired. Request a new one.',
    fpErrTokenExpired: 'Your reset session expired. Request a new code and start again.',
    fpErrTooMany: 'Too many attempts. Try again in {time}.',
    fpErrWeakPassword: 'Use at least 8 characters with letters and numbers.',
    fpErrSamePassword: 'Your new password must be different from your current one.',

    /* Group tools (group-tools.js): polls + checklist */
    tabPolls: 'Help us decide',
    tabChecklist: "Who's bringing\u00a0what?",
    deleteLabel: 'Delete',
    addToGattaBtn: 'Add to expenses',
    toolExpenseTitle: 'Add to expenses',
    errAlreadyLogged: 'This was already added to expenses.',

    newPollBtn: 'New poll',
    newPollTitle: 'New poll',
    pollTitleLabel: 'What are we deciding?',
    phPollTitle: 'Where are we eating tonight?',
    pollOptionsLabel: 'Options',
    phPollOption: 'Option {n}',
    pollOptionsHint: 'At least two. Anyone in the group can add more later.',
    addOptionBtn: 'Add option',
    removeOptionLabel: 'Remove option',
    phNewOption: 'Another idea?',
    startPollBtn: 'Start poll',
    noPollsTitle: 'No polls yet',
    noPollsDesc: "Can't decide? Start a poll and let the group pick.",
    pollOpenBadge: 'Open',
    pollClosedBadge: 'Closed',
    pollByName: 'Started by {name}',
    pollVotes_zero: 'No votes yet',
    pollVotes_one: '1 vote',
    pollVotes_other: '{n} votes',
    yourVoteTag: 'Your vote',
    pollVoteHint: 'Tap an option to vote. Tap it again to take your vote back.',
    closePollBtn: 'Close poll',
    drawBtn: 'Pick for us',
    pollTieNote: "It's a tie! Let a random draw settle it.",
    pollNoVotesNote: 'No votes. Let a random draw pick.',
    pollWinner: 'Winner: {label}',
    byDrawBadge: 'By draw',
    toExpenseBtn: 'Add to expenses',
    loggedBadge: 'Added to expenses',
    confirmDeletePoll: 'Delete this poll?',
    toastPollCreated: 'Poll started',
    toastOptionAdded: 'Option added',
    toastPollClosed: 'Poll closed',
    toastDrawResult: 'The draw picked: {label}',
    toastPollDeleted: 'Poll deleted',
    errPollTitleRequired: "Write what you're deciding.",
    errPollOptionsMin: 'Add at least two options.',
    errPollOptionDuplicate: 'Two options are the same.',
    errOptionRequired: 'Type an option first.',
    errOptionExists: "That option's already there.",
    errTooManyOptions: "That's the maximum number of options.",
    errPollClosed: 'This poll is closed.',
    errAlreadyDecided: 'This one is already decided.',
    errNoTie: "One option is ahead, so there's nothing to draw.",
    errNoWinner: 'Pick a winner first.',

    addItemBtn: 'Add item',
    addItemTitle: 'New item',
    itemNameLabel: 'What do we need?',
    phItemName: 'Charcoal',
    itemNoteLabel: 'Note (optional)',
    phItemNote: 'Two big bags',
    noItemsTitle: 'The list is empty',
    noItemsDesc: "List what you need and let everyone pick what they'll bring.",
    itemOpen: 'Nobody yet',
    itemClaimed: '{name} is on it',
    itemClaimedYou: "You're on it",
    itemBought: '{name} got it for {amount}',
    claimBtn: "I'll get it",
    unclaimBtn: 'Drop it',
    confirmDeleteItem: 'Delete “{name}”?',
    toastItemAdded: 'Item added',
    toastClaimed: "It's yours",
    toastUnclaimed: 'Back on the list',
    toastItemDeleted: 'Item deleted',
    errItemNameRequired: 'Write what the item is.',
    errAlreadyClaimed: 'Someone already took it.',
    errNotYours: "This item isn't yours.",

    /* Home hub + personal tools (hub.js) */
    guestBannerText: 'Your data is saved on this device only.',
    guestBannerCta: 'Log in to keep it in your account',
    toolsTitle: 'Outing tools',
    toolsSubtitle: 'Try them now, no account needed.',
    toolsGroupShared: 'With your group',
    toolsGroupPersonal: 'Just for you',
    openCalc: 'Calculator',
    openCalcLabel: 'Quick calculator',
    backToHome: 'Back to home',
    backToDashboard: 'Back to home',
    lostTitle: 'The pot is empty…',
    lostDesc: "The page you're looking for isn't here.",
    groupGoneTitle: "This group isn't here",
    groupGoneDesc: 'It may have been deleted, or the link is incomplete.',
    groupClosedTitle: 'This group is for its members only',
    groupClosedDesc: 'Ask the group owner to add you by email.',
    toolLedger: 'IOU ledger',
    toolBudget: 'My share this month',
    descPolls: "Can't decide? Add your ideas and let the wheel pick, or take a vote.",
    descChecklist: 'Share out the shopping so everyone knows what to bring.',
    descLedger: "Track who owes you and who you owe, until it's all settled.",
    descBudget: 'What your outings cost you this month, with an optional budget.',
    statPollsOpen_zero: 'No open polls',
    statPollsOpen_one: '1 open poll',
    statPollsOpen_other: '{n} open polls',
    statItemsLeft_one: '1 item left',
    statItemsLeft_other: '{n} items left',
    statAllReady: 'All set',
    youWord: 'You',
    statLedger: 'Owed to\u00a0you {owed} · You\u00a0owe {owe}', // \u00a0: on a narrow card the label breaks from its amount, never «Owed to / you»
    statBudget: '{amount} this month',
    statBudgetOf: '{amount} of {budget}',
    statPickGroup: 'Pick a group to start',
    statEmpty: 'Start now',

    ledgerSubtitle: "For the small loans you'd otherwise forget.",
    ledgerOwedToMe: 'Owed to me',
    ledgerIOwe: 'I owe',
    addLedgerBtn: 'Add entry',
    ledgerRemainingOwed: '{amount} still owed to you',
    ledgerRemainingOwe: 'You still owe {amount}',
    ledgerPending: 'Pending',
    ledgerSettled: 'Settled',
    markSettledLabel: 'Pending. Mark as settled: {name}',
    markPendingLabel: 'Settled. Mark as pending: {name}',
    noLedgerOwedTitle: 'Nobody owes you',
    noLedgerOwedDesc: "Lent someone money? Note it here so you don't forget.",
    noLedgerOweTitle: "You don't owe anyone",
    noLedgerOweDesc: 'Borrowed from someone? Note it and pay it back when you can.',
    ledgerModalTitle: 'New entry',
    ledgerDirectionLabel: 'Type',
    ledgerPersonLabel: 'Name',
    phLedgerPerson: '{hintC}',
    phLedgerNote: 'Thursday dinner',
    errLedgerPersonRequired: 'Write the name.',
    confirmDeleteLedger: 'Delete the entry for {name}?',
    toastLedgerAdded: 'Added to the ledger',
    toastLedgerSettled: 'Marked as settled',
    toastLedgerPending: 'Back to pending',
    toastLedgerDeleted: 'Removed from the ledger',

    budgetSubtitle: 'Your share of every split this month, added up for you.',
    budgetSpentLabel: 'Your share this month',
    budgetTargetOf: 'of a {amount} budget',
    budgetLeft: '{amount} left',
    budgetOver: 'Over budget by {amount}',
    budgetNone: 'No budget set yet',
    setBudgetBtn: 'Set a budget',
    editBudgetBtn: 'Edit budget',
    lastMonthLabel: 'Last month: {amount}',
    compareLess: '{amount} less than last month',
    compareMore: '{amount} more than last month',
    compareSame: 'Same as last month',
    compareNoLast: 'No splits last month',
    budgetQattatCount_zero: 'No splits this month',
    budgetQattatCount_one: 'From 1 split',
    budgetQattatCount_other: 'From {n} splits',
    qattatListTitle: 'Your splits in {month}',
    qattaExpenses_one: '1 expense',
    qattaExpenses_other: '{n} expenses',
    qattaDefaultTitle: 'Split between {n}',
    qattaOfTotal: 'of a {total} bill',
    noQattatTitle: 'No splits this month',
    noQattatDesc: 'Every expense added in your groups shows up here automatically.',
    noQattatDescGuest: 'Split a bill with the calculator and tap “Add to my share”.',
    openCalcBtn: 'Split a bill',
    qcSaveMonth: 'Add to my share',
    toastQattaSaved: 'Added your share ({amount}) to this month',
    toastQattaDeleted: 'Removed from this month',
    budgetModalTitle: 'Monthly budget',
    budgetAmountLabel: 'How much per month? (SAR)',
    budgetClearBtn: 'Remove budget',
    saveBtn: 'Save',
    toastBudgetSaved: 'Budget saved',
    toastBudgetCleared: 'Budget removed',

    localPollHint: 'Vote on one phone: tap your pick, then pass it on.',
    undoVoteBtn: 'Undo last vote',
    itemWhoLabel: "Who's bringing it? (optional)",
    phItemWho: '{hintB}',
    markDoneBtn: 'Done',
    undoDoneBtn: 'Undo',
    itemDoneYou: 'You got it',
    itemDoneBy: '{name} got it',
    itemDoneAnon: 'Done',
    toastItemDone: 'Marked as done',

    pickGroupTitle: 'Pick a group',
    pickGroupPolls: 'Polls live inside a group so everyone can vote.',
    pickGroupChecklist: 'The list lives inside a group so everyone can pick what to bring.',

    wheelModesLabel: 'How to decide',
    wheelModeWheel: 'Wheel',
    wheelModeVote: 'Vote',
    wheelSubtitle: 'Add the options and let the wheel pick.',
    voteSubtitle: 'Vote, and let a draw break any tie.',
    wheelListTitle: 'Your suggestions',
    wheelCount: '{n} of {max}',
    wheelInputPh: 'e.g. Kabsa',
    wheelFullPh: 'The wheel is full',
    wheelAddBtn: 'Add',
    wheelSamples: 'Mandi, Shawarma, Burger, Pizza',
    wheelSampleNote: 'These are examples. They go when you add your own.',
    wheelEmptyHint: 'Type your first suggestion and press Add.',
    wheelRemoveLabel: 'Remove {label}',
    wheelClearBtn: 'Clear all',
    confirmWheelClear: 'Clear all the suggestions?',
    wheelNamesBtn: "Add the group's names",
    wheelSpinBtn: 'Spin the wheel',
    wheelSpinningBtn: 'Spinning…',
    wheelNeedTwo: 'Add at least two suggestions to spin.',
    wheelWaitKicker: 'Where will it stop?',
    wheelPickedKicker: 'The wheel picked',
    wheelAgainBtn: 'Spin again',
    wheelDropBtn: 'Remove it and spin',
    wheelPickedLive: 'The wheel picked: {label}',
    wheelAddedLive: 'Added {label}',
    wheelRemovedLive: 'Removed {label}',
    wheelNamesLive: "Added the group's names",
    errWheelEmpty: 'Type a suggestion first.',
    errWheelDuplicate: "That one's already on the wheel.",
    errWheelFull: 'The wheel holds 12 suggestions at most.',
    errWheelNamesThere: "The group's names are already on the wheel.",
    statWheelReady: 'Ready to spin',

    syncTitle: 'You have data on this device',
    syncLead: "You added these as a guest. Move them to your account so they're on every device?",
    syncLedger: 'IOU ledger: {n}',
    syncBudget: 'Monthly budget',
    syncPolls: 'Open polls: {n}',
    syncItems: 'Checklist items: {n}',
    syncGroupLabel: 'Which group gets the polls and items?',
    syncNewGroupOption: 'New group',
    syncNewGroupName: 'Our next outing',
    syncVotesNote: "Votes don't move over, just the questions and options.",
    syncConfirm: 'Move to my account',
    syncLater: 'Later',
    syncDiscard: 'Delete from this device',
    confirmDiscard: "Sure? They'll be deleted from this device for good.",
    toastSynced: 'Your data is now in your account',
    toastSyncPartial: 'Some of it moved; the rest is still on this device. Try again later.',
    toastDiscarded: 'Deleted from this device',
    syncBannerText: "You have guest data that isn't in your account yet.",
    syncBannerCta: 'Move it',

    stampSettled: 'Settled',
    receiptTotal: 'Total',
    guideTitle: 'Three steps to get the pot going',
    guideStep1: 'Add your friends',
    guideStep1Desc: 'Using the email they signed up with.',
    guideStep1Wait: 'The group owner adds them by email.',
    guideStep2: 'Add the first expense',
    guideStep2Desc: 'Who paid and how much; we do the rest.',
    guideStep3: 'We split it for you',
    guideStep3Desc: 'And show who pays whom.',
    guideDone: 'Done',
    heroLede: "Type who paid what, and we'll work out everyone's share and who pays whom.",
    menuLabel: 'Menu',
    menuSignup: 'Create account',
    menuCalc: 'Calculator',
    heroName1: 'You',
    heroName2: '{nameA}',
    heroName3: '{nameB}',
    heroName4: '{nameC}',

    switchLangShort: 'Switch to Arabic, عربي',
    heroCue: 'How does it work?',
    act1Title: 'We pool',
    act1Text: "You paid for the grills, {nameA} for dessert, {nameB} for juices, and {nameC}'s wallet stayed at home.",
    act2Title: 'We split',
    act2Text: 'We split the pot four ways, evenly.',
    howEach: "Each person's share",
    act3Title: 'We settle',
    act3Text: 'Whoever paid less than their share sends the difference, all of it to you. Just three transfers.',
    heroTitle: 'We pool it together and split it fairly.',
    heroPot: 'The pot',
    heroSumShare: '380 split four ways: 95\u00a0SAR each.',
    howTitle: 'How does it work?',
    introSkip: 'Skip',
    sheetOwed: 'Owed',
    sheetOwes: 'Owe',
    sheetSquare: 'Settled',
    moveTo: 'to',
    settledWord: 'All settled.',
    examplesLabel: 'Example names',
    examplesBoys: 'Guys',
    examplesGirls: 'Girls',
    brandHome: 'Gatta: home page',
  },
};

/* The example's people (the cups on the home page and its story: {nameA}, {nameB}, {nameC} in the translations). The
   site never guesses who is reading: the first person is «أنت», written the same for him and her, and until the visitor
   picks «شباب» or «بنات» the others have no names at all, «الثاني، الثالث، الرابع» (in English B, C and D: ordinals
   don't read as names there). Examples only: never a real person's name. index.html puts the chosen names under the cups
   before the first paint, from the same lists (tests/static-copy.test.js keeps them the same). */
const EXAMPLE_NAMES = {
  ar: { mixed: ['الثاني', 'الثالث', 'الرابع'], boys: ['فهد', 'نواف', 'سعود'], girls: ['ريم', 'سارة', 'نوف'] },
  en: { mixed: ['B', 'C', 'D'], boys: ['Fahad', 'Nawaf', 'Saud'], girls: ['Reem', 'Sara', 'Nouf'] },
};
/* The calculator's cups (pour.js), for a person whose name wasn't typed: «أنت» first, then the others as the example
   names them (EXAMPLE_NAMES, «شباب | بنات»), carried on past its three to the eight cups the pour draws. Examples only:
   never a real person's name (tests/static-copy.test.js keeps the first three the example's, and every letter in the
   font files) */
const CUP_NAMES = {
  ar: { you: 'أنت', mixed: ['الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن'], boys: ['فهد', 'نواف', 'سعود', 'خالد', 'تركي', 'ماجد', 'بندر'], girls: ['ريم', 'سارة', 'نوف', 'لمى', 'هيا', 'دانة', 'شهد'] },
  en: { you: 'You', mixed: ['B', 'C', 'D', 'E', 'F', 'G', 'H'], boys: ['Fahad', 'Nawaf', 'Saud', 'Khalid', 'Turki', 'Majed', 'Bandar'], girls: ['Reem', 'Sara', 'Nouf', 'Lama', 'Haya', 'Dana', 'Shahad'] },
};
/* The examples inside fields ({hintA}, {hintB}, {hintC}: a name to type, a person to owe) need real names: names given
   to boys and girls alike, until «شباب» or «بنات» picks the same names as the cups */
const HINT_NAMES = {
  ar: { mixed: ['نور', 'جود', 'ريان'], boys: ['فهد', 'نواف', 'سعود'], girls: ['ريم', 'سارة', 'نوف'] },
  en: { mixed: ['Noor', 'Jood', 'Rayan'], boys: ['Fahad', 'Nawaf', 'Saud'], girls: ['Reem', 'Sara', 'Nouf'] },
};

/* ==========================================================================
   2. CONFIG, STORAGE & SESSION
   ========================================================================== */

/* Local development talks to the local Laravel server; the deployed site uses
   <meta name="gatta-api-base"> from index.html (empty → this site's own /api/v1). */
const API_BASE = (() => {
  const LOCAL_API = 'http://127.0.0.1:8000/api/v1';
  if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return LOCAL_API;
  const meta = document.querySelector('meta[name="gatta-api-base"]');
  const configured = meta ? meta.content.trim().replace(/\/+$/, '') : '';
  return configured || location.origin + '/api/v1';
})();

const REQUEST_TIMEOUT_MS = 15000;
const MAX_AMOUNT = 99999999.99;   // fits a DECIMAL(10,2) column
const BALANCE_EPSILON = 0.005;    // anything under half a halala counts as settled

/* Demo account used by the "Try as Guest" button */
const GUEST_EMAIL = 'guest@gatta.demo';
const GUEST_PASSWORD = 'guest12345';
const GUEST_NAME = 'ضيف';

const STORAGE_KEYS = { token: 'gatta_token', user: 'gatta_user', lang: 'gatta_lang', theme: 'gatta_theme', stamped: 'gatta_stamped', shook: 'gatta_shook', groupCount: 'gatta_group_count', examples: 'gatta_examples' };
const LEGACY_STORAGE_KEYS = ['gatta_user_id']; // left over from the mock-data build

/* localStorage can throw (private mode, disabled storage) — never let that crash the app */
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch (_) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (_) { /* ignore */ } },
  remove(key) { try { localStorage.removeItem(key); } catch (_) { /* ignore */ } },
};

const session = {
  save(user, token) {
    if (token) storage.set(STORAGE_KEYS.token, token);
    storage.set(STORAGE_KEYS.user, JSON.stringify(user));
  },
  clear() {
    storage.remove(STORAGE_KEYS.token);
    storage.remove(STORAGE_KEYS.user);
    storage.remove(STORAGE_KEYS.groupCount);
    LEGACY_STORAGE_KEYS.forEach((key) => storage.remove(key));
  },
  token() {
    return storage.get(STORAGE_KEYS.token);
  },
  user() {
    try {
      const user = JSON.parse(storage.get(STORAGE_KEYS.user));
      return user && user.id != null ? user : null;
    } catch (_) {
      return null;
    }
  },
};

/* ==========================================================================
   3. DATA NORMALISATION
   The API is monolingual and its shapes vary slightly between endpoints;
   everything is funnelled through these helpers so the UI sees one shape.
   ========================================================================== */

/** Accepts either an id or an object with an id. */
function idOf(value) {
  return value !== null && typeof value === 'object' ? value.id : value;
}
/** Ids may arrive as numbers or strings (URL hash, <select> values) — compare loosely but safely. */
function sameId(a, b) {
  const x = idOf(a);
  const y = idOf(b);
  return x != null && y != null && String(x) === String(y);
}
function toNumber(value) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}
/** Rounds half away from zero to 2 decimals (symmetrical for negative balances). */
function round2(value) {
  const n = toNumber(value);
  return (Math.sign(n) * Math.round((Math.abs(n) + Number.EPSILON) * 100)) / 100;
}
function toCents(value) {
  return Math.round(round2(value) * 100);
}

/* The UI expects { ar, en } text; the API returns one string, so mirror it. */
const bilingual = (s) => ({ ar: s ?? '', en: s ?? '' });

function unwrapList(body) {
  if (Array.isArray(body)) return body;
  if (body && Array.isArray(body.data)) return body.data;
  return [];
}
function unwrapItem(body) {
  if (body && body.data && typeof body.data === 'object' && !Array.isArray(body.data)) return body.data;
  return body || {};
}

function normalizeUser(u) {
  if (!u || typeof u !== 'object') return { id: u ?? null, name: '', nameEn: '', email: '' };
  return { id: u.id, name: u.name ?? '', nameEn: u.name ?? '', email: u.email ?? '' };
}

function normalizeGroup(g) {
  const members = Array.isArray(g.members) ? g.members.map(normalizeUser) : [];
  return {
    id: g.id,
    name: bilingual(g.name),
    description: bilingual(g.description),
    created_by: idOf(g.created_by),
    members,
    member_count: g.members_count != null ? toNumber(g.members_count) : members.length,
  };
}

function normalizeExpense(e, members = []) {
  // paid_by may be a full user object or just an id — resolve ids against the member list
  let payer = normalizeUser(e.paid_by);
  if (!payer.name) payer = members.find((m) => sameId(m.id, payer.id)) || payer;
  return {
    id: e.id,
    description: bilingual(e.description),
    amount: round2(e.amount),
    paid_by: payer,
    created_at: e.created_at ?? null,
  };
}

/* ==========================================================================
   4. API LAYER
   ========================================================================== */

const STATUS_ERROR_KEYS = { 403: 'errForbidden', 404: 'errNotFound' };

/** Errors carry a translation key as their message, plus the HTTP status and body. */
function apiError(key, status, data) {
  const err = new Error(key);
  err.status = status ?? null;
  err.data = data ?? null;
  return err;
}

/**
 * Every API call goes through here:
 *  - attaches the Bearer token (or an explicit one, used by logout)
 *  - times out instead of spinning forever
 *  - on 401 with the stored token, ends the session globally
 */
async function request(method, path, body = null, { auth = true, token: explicitToken } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  const usedToken = auth ? explicitToken || session.token() : null;
  if (usedToken) headers.Authorization = 'Bearer ' + usedToken;

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

  let res;
  let text = '';
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null,
      signal: controller ? controller.signal : undefined,
    });
    text = await res.text();
  } catch (_) {
    throw apiError('errNetwork');
  } finally {
    if (timer) clearTimeout(timer);
  }

  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch (_) { data = null; }
  }

  if (res.status === 401 && auth) {
    // Only end the session if this response was for the token we still hold —
    // a late 401 from a previous session must not log out a fresh one.
    if (!explicitToken && usedToken && session.token() === usedToken) {
      session.clear();
      handleSessionExpired();
    }
    throw apiError('errSession', 401, data);
  }
  if (!res.ok) throw apiError(STATUS_ERROR_KEYS[res.status] || 'errGeneric', res.status, data);
  return data;
}

const enc = encodeURIComponent;

function startSession(data) {
  if (!data || !data.token || !data.user) throw apiError('errGeneric');
  const user = normalizeUser(data.user);
  session.save(user, data.token);
  return user;
}

/** Maps a Laravel 422 on /register to the most specific message we have. */
function registerErrorKey(data) {
  const errors = (data && data.errors) || {};
  const first = (field) => String([].concat(errors[field] || [])[0] || '').toLowerCase();
  if (errors.email) return /taken|already|exists/.test(first('email')) ? 'errEmailInUse' : 'errInvalidEmail';
  if (errors.password) return /confirm|match/.test(first('password')) ? 'errPasswordMismatch' : 'errWeakPassword';
  if (errors.name) return 'errRequired';
  return 'errEmailInUse';
}

const api = {
  /* ---- Auth ---- */
  async login(email, password) {
    try {
      return startSession(await request('POST', '/login', { email, password }, { auth: false }));
    } catch (e) {
      if (e.status === 401 || e.status === 422) throw apiError('errInvalidCredentials', e.status, e.data);
      throw e;
    }
  },

  async register(name, email, password, confirm) {
    try {
      // Laravel's `confirmed` rule expects password_confirmation
      const body = { name, email, password, password_confirmation: confirm };
      return startSession(await request('POST', '/register', body, { auth: false }));
    } catch (e) {
      if (e.status === 422) throw apiError(registerErrorKey(e.data), 422, e.data);
      throw e;
    }
  },

  /* No guest endpoint: log in to the demo account, creating it the first time only. */
  async guestLogin() {
    try {
      return await api.login(GUEST_EMAIL, GUEST_PASSWORD);
    } catch (e) {
      if (e.message !== 'errInvalidCredentials') throw e;
      return api.register(GUEST_NAME, GUEST_EMAIL, GUEST_PASSWORD, GUEST_PASSWORD);
    }
  },

  /* Clears the local session immediately, then revokes the token in the background. */
  async logout() {
    const token = session.token();
    session.clear();
    if (!token) return;
    try { await request('POST', '/logout', null, { token }); } catch (_) { /* already logged out locally */ }
  },

  async me() {
    const body = await request('GET', '/me');
    return normalizeUser(body && body.user ? body.user : unwrapItem(body));
  },

  /* ---- Password reset (forgot-password.js): public endpoints, no token ---- */
  forgotPassword(email) {
    return request('POST', '/auth/password/forgot', { email }, { auth: false });
  },
  verifyResetCode(email, code) {
    return request('POST', '/auth/password/verify-code', { email, code }, { auth: false });
  },
  resetPassword(email, resetToken, password, confirm) {
    const body = { email, reset_token: resetToken, password, password_confirmation: confirm };
    return request('POST', '/auth/password/reset', body, { auth: false });
  },

  /* ---- Groups ---- */
  async getGroups(userId) {
    const groups = unwrapList(await request('GET', '/groups'));
    // GroupResource has no my_balance, so read it from each group's balances
    return Promise.all(groups.map(async (raw) => {
      const group = normalizeGroup(raw);
      group.my_balance = null; // null = unknown (shown as "—"), never a misleading 0
      try {
        const balances = await api.getBalances(raw.id);
        const mine = balances.find((b) => sameId(b.user_id, userId));
        group.my_balance = mine ? mine.balance : 0;
        group.fresh = balances.every((b) => !b.paid && !b.owed); // nobody has paid anything yet: new, not settled
      } catch (e) {
        if (e.message === 'errSession') throw e;
      }
      return group;
    }));
  },

  async getGroupDetail(groupId) {
    // GroupResource has no expenses, so fetch both in parallel
    const [groupBody, expensesBody] = await Promise.all([
      request('GET', `/groups/${enc(groupId)}`),
      request('GET', `/groups/${enc(groupId)}/expenses`),
    ]);
    const group = normalizeGroup(unwrapItem(groupBody));
    group.expenses = unwrapList(expensesBody).map((e) => normalizeExpense(e, group.members));
    return group;
  },

  async createGroup(name, description) {
    const body = await request('POST', '/groups', { name, description: description || '' });
    return normalizeGroup(unwrapItem(body));
  },

  async addMember(groupId, email) {
    try {
      const body = await request('POST', `/groups/${enc(groupId)}/members`, { email });
      const group = body && body.group ? body.group : unwrapItem(body);
      return (Array.isArray(group.members) ? group.members : []).map(normalizeUser);
    } catch (e) {
      if (e.status === 422) {
        // errors.email ⇒ unknown email | no field errors ⇒ already a member
        const key = e.data && e.data.errors && e.data.errors.email ? 'errMemberNotFound' : 'errMemberExists';
        throw apiError(key, 422, e.data);
      }
      throw e;
    }
  },

  /* ---- Expenses ---- */
  async addExpense(groupId, description, amount, paidById) {
    const body = await request('POST', `/groups/${enc(groupId)}/expenses`, {
      description,
      amount: round2(amount),
      paid_by: paidById,
    });
    return normalizeExpense(unwrapItem(body));
  },

  /* ---- Balances & settlements ---- */
  async getBalances(groupId) {
    const body = await request('GET', `/groups/${enc(groupId)}/balances`); // { group, balances }
    return ((body && body.balances) || []).map((b) => ({
      user_id: b.user_id,
      name: b.name ?? '',
      nameEn: b.name ?? '',
      paid: round2(b.paid),
      owed: round2(b.owed),
      balance: round2(b.balance),
    }));
  },

  /* "Who pays whom" comes from /simplify */
  async getSettlements(groupId) {
    const body = await request('GET', `/groups/${enc(groupId)}/simplify`); // { group, transactions }
    return ((body && body.transactions) || [])
      .map((tr) => ({
        from: tr.from_id,
        fromName: tr.from ?? '',
        to: tr.to_id,
        toName: tr.to ?? '',
        amount: round2(tr.amount),
      }))
      .filter((tr) => tr.amount > BALANCE_EPSILON); // drop rounding dust
  },

  async recordSettlement(groupId, from, to, amount) {
    await request('POST', `/groups/${enc(groupId)}/settlements`, {
      payer_id: from,
      receiver_id: to,
      amount: round2(amount),
    });
  },

  /* ---- Group tools (group-tools.js): polls & checklist. Raw API objects; the tool normalises them. ---- */
  async getPolls(groupId) {
    return unwrapList(await toolRequest('GET', `/groups/${enc(groupId)}/polls`));
  },
  async createPoll(groupId, title, options) {
    return unwrapItem(await toolRequest('POST', `/groups/${enc(groupId)}/polls`, { title, options }));
  },
  async pollAction(groupId, pollId, action, body = null) { // options | vote | close | draw | expense
    return unwrapItem(await toolRequest('POST', `/groups/${enc(groupId)}/polls/${enc(pollId)}/${action}`, body));
  },
  async deletePoll(groupId, pollId) {
    await toolRequest('DELETE', `/groups/${enc(groupId)}/polls/${enc(pollId)}`);
  },
  async getChecklist(groupId) {
    return unwrapList(await toolRequest('GET', `/groups/${enc(groupId)}/checklist`));
  },
  async addChecklistItem(groupId, name, note) {
    return unwrapItem(await toolRequest('POST', `/groups/${enc(groupId)}/checklist`, { name, note: note || null }));
  },
  async checklistAction(groupId, itemId, method, action, body = null) { // POST|DELETE claim, POST expense
    return unwrapItem(await toolRequest(method, `/groups/${enc(groupId)}/checklist/${enc(itemId)}/${action}`, body));
  },
  async deleteChecklistItem(groupId, itemId) {
    await toolRequest('DELETE', `/groups/${enc(groupId)}/checklist/${enc(itemId)}`);
  },

  /* ---- Personal tools (hub.js): IOU ledger, monthly outings, guest-data sync ---- */
  async getGroupList() { // groups only, without the per-group balance calls of getGroups()
    return unwrapList(await request('GET', '/groups')).map(normalizeGroup);
  },
  async getLedger() {
    return unwrapList(await request('GET', '/me/ledger'));
  },
  addLedgerEntry(direction, personName, amount, note) {
    return request('POST', '/me/ledger', { direction, person_name: personName, amount: round2(amount), note: note || null });
  },
  setLedgerSettled(entryId, settled) {
    return request('PATCH', `/me/ledger/${enc(entryId)}`, { settled });
  },
  async deleteLedgerEntry(entryId) {
    await request('DELETE', `/me/ledger/${enc(entryId)}`);
  },
  getOutings(month, tzOffset) { // «قطّتي هالشهر»: month = 'YYYY-MM' in the user's calendar
    return request('GET', `/me/outings?month=${enc(month)}&tz_offset=${enc(tzOffset)}`);
  },
  setBudget(amount) { // null removes it
    return request('PUT', '/me/budget', { amount: amount == null ? null : round2(amount) });
  },
  syncGuestData(payload) {
    return request('POST', '/me/sync', payload);
  },
};

/* Group-tool errors carry a stable `code`; map it to our own message, never the server's text. */
const TOOL_ERROR_KEYS = {
  poll_closed: 'errPollClosed',
  duplicate_option: 'errOptionExists',
  too_many_options: 'errTooManyOptions',
  invalid_option: 'errNotFound',
  already_decided: 'errAlreadyDecided',
  no_tie: 'errNoTie',
  no_winner: 'errNoWinner',
  already_logged: 'errAlreadyLogged',
  already_claimed: 'errAlreadyClaimed',
  not_yours: 'errNotYours',
};
async function toolRequest(method, path, body = null) {
  try {
    return await request(method, path, body);
  } catch (e) {
    const key = e.data && TOOL_ERROR_KEYS[e.data.code];
    if (key) throw apiError(key, e.status, e.data);
    throw e;
  }
}

/* ==========================================================================
   5. STATE
   ========================================================================== */

const state = {
  lang: storage.get(STORAGE_KEYS.lang) === 'en' ? 'en' : 'ar',
  theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
  currentUser: null,
  groups: null,              // cached dashboard list (null = must fetch)
  dashboardRequest: 0,       // guards against out-of-order dashboard responses
  currentGroupId: null,
  currentGroupData: null,
  groupVersion: 0,           // bumps on every group reload; invalidates in-flight tab loads
  currentTab: 'members',
  tabCache: {},              // { balances, settlements, polls, checklist } for the current group version
  pendingSettlement: null,
  currentTool: null,         // #/tools/<id> (hub.js)
  examples: /^(boys|girls)$/.test(storage.get(STORAGE_KEYS.examples) || '') ? storage.get(STORAGE_KEYS.examples) : 'mixed', // «شباب | بنات»
};

/* ==========================================================================
   6. HELPERS
   ========================================================================== */

const $ = (id) => document.getElementById(id);

/* ---- i18n ---- */
function t(key, vars) {
  const dict = translations[state.lang] || translations.ar;
  let str = dict[key] ?? translations.ar[key] ?? key;
  if (/\{(?:name|hint)[ABC]\}/.test(str)) { // the example's people, and the names in fields, as «شباب | بنات» has them
    const pick = (lists) => (lists[state.lang] || lists.ar)[state.examples] || lists.ar.mixed;
    const names = pick(EXAMPLE_NAMES), hints = pick(HINT_NAMES);
    str = str.replace(/\{(name|hint)([ABC])\}/g, (match, kind, x) => (kind === 'name' ? names : hints)['ABC'.indexOf(x)]);
  }
  if (vars) str = str.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
  return str;
}
function hasTranslation(key) {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(translations.ar, key);
}
/** "{n} …" in the current language's plural form (key_one / _two / _few / … , falling back to _other) */
function countLabel(base, n) {
  let category = 'other';
  try { category = new Intl.PluralRules(state.lang).select(n); } catch (_) { /* very old browser */ }
  const key = `${base}_${category}`;
  return t(hasTranslation(key) ? key : `${base}_other`, { n });
}
/**
 * Turns any thrown error into a translation key.
 * `validationFallback` is used only for server-side validation (422) errors.
 */
function errorKey(err, validationFallback) {
  const key = err && err.message;
  if (hasTranslation(key) && key !== 'errGeneric') return key;
  if (err && err.status === 422 && validationFallback) return validationFallback;
  if (err && !hasTranslation(key)) console.error(err); // unexpected — surface it for debugging
  return 'errGeneric';
}

function localizedName(user) {
  if (!user) return '';
  return state.lang === 'en' && user.nameEn ? user.nameEn : user.name || '';
}
function localizedField(field) {
  if (!field) return '';
  return field[state.lang] || field.ar || field.en || '';
}

/* ---- Formatting ---- */
const amountFormatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Absolute value with grouping — sign is conveyed by colour + label. */
function fmtAmount(value) {
  return amountFormatter.format(Math.abs(round2(value))) + ' ' + t('currency');
}
/** The same amount as markup: the figure, then a smaller currency (for the large numbers on ink panels).
    The space sits inside .amt-cur, so it shrinks with it but still reaches copy/paste and screen readers. */
function amountHtml(value) {
  return `<span class="amt">${amountFormatter.format(Math.abs(round2(value)))}<span class="amt-cur"> ${escapeHtml(t('currency'))}</span></span>`;
}

/** Facts side by side, with a dot between two on the same line (.facts in styles.css). `parts`: HTML, empty ones are left out. */
function factsHtml(...parts) {
  const facts = parts.filter(Boolean).map((part) => `<span>${part}</span>`);
  return facts.length ? `<span class="facts">${facts.join(' ')}</span>` : '';
}

function parseDate(value) {
  if (!value) return null;
  let s = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += 'T00:00:00';     // date-only → local midnight, not UTC
  s = s.replace(/^(\d{4}-\d{2}-\d{2}) (\d)/, '$1T$2')       // "2026-07-10 12:00:00" (Safari)
       .replace(/(\.\d{3})\d+/, '$1');                       // microseconds (Laravel)
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}
function fmtDate(value) {
  const d = parseDate(value);
  if (!d) return '';
  // Gregorian in both languages so the same expense shows the same date
  const locale = state.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US';
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
}

function initials(name) {
  const first = Array.from(String(name || '').trim())[0];
  return first ? first.toUpperCase() : '?';
}

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Safe for both text and attribute contexts. */
function escapeHtml(value) {
  return value == null ? '' : String(value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

/* User-generated text (names, descriptions) can be Arabic inside an English UI or
   vice versa. Isolating it stops punctuation/numbers from being reordered by bidi. */
function bdi(value) {
  return `<bdi>${escapeHtml(value)}</bdi>`;
}
/** Plain-text equivalent of <bdi> (FSI … PDI) for textContent / translated sentences. */
function isolate(value) {
  return '⁨' + (value ?? '') + '⁩';
}

function balanceStatus(balance, isYou = true) {
  const n = round2(balance);
  if (n > BALANCE_EPSILON) return { cls: 'balance-positive', label: t(isYou ? 'youAreOwedLabel' : 'getsBackLabel') };
  if (n < -BALANCE_EPSILON) return { cls: 'balance-negative', label: t(isYou ? 'youOweLabel' : 'owesLabel') };
  return { cls: 'balance-zero', label: t('settledUpLabel') };
}

/* ---- Validation ---- */
class ValidationError extends Error {
  constructor(key, fields) {
    super(key);
    this.fields = fields;
  }
}
function assertValid(condition, key, ...fieldIds) {
  if (!condition) throw new ValidationError(key, fieldIds);
}
function requireFields(...ids) {
  const missing = ids.filter((id) => !$(id).value.trim());
  assertValid(!missing.length, 'errRequired', ...missing);
}
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Parses a user-typed amount. Accepts Arabic-Indic / Persian digits, the Arabic
 * decimal separator (٫), "1,200.50" thousands separators and "10,5" decimal commas.
 * Returns NaN for anything else (including negatives).
 */
function parseAmount(raw) {
  let s = String(raw ?? '')
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, '.')
    .replace(/[\s٬']/g, '');
  if (s.includes(',')) {
    s = !s.includes('.') && /^\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  }
  return /^(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : NaN;
}
function validateAmount(raw, fieldId) {
  const n = parseAmount(raw);
  assertValid(Number.isFinite(n) && round2(n) > 0, 'errInvalidAmount', fieldId);
  assertValid(n <= MAX_AMOUNT, 'errAmountTooLarge', fieldId);
  return round2(n);
}

/* ---- Markup ---- */
const ICONS = {
  plus: Gatta.icon('plus', 16),
  refresh: Gatta.icon('refresh', 16),
  users: Gatta.icon('users', 16),
};

/** class + staggered entrance; pass index < 0 to skip it. A whole list has arrived within 300 ms, however long it is. */
function animatedAttrs(baseClass, index) {
  if (index < 0 || state.calm) return `class="${baseClass}"`;
  return `class="${baseClass} stagger-in" style="animation-delay:${Math.min(index, 4) * 15}ms"`;
}

/** A page that isn't there: its figure, «404», in the display face's thin figures. 404.html shows the same figure,
    drawn the same way. */
const emptyFigure = (figure) => `<p class="empty-figure" aria-hidden="true">${figure}</p>`;
/** Nothing here yet: an empty finjan, the coffee not poured yet. */
const emptyCup = () => '<span class="empty-cup" aria-hidden="true"><svg viewBox="0 0 64 54" focusable="false"><use href="#g-finjan"/><use href="#g-finjan-lip"/></svg></span>';

function renderSpinner() {
  return `<div class="center-py"><span class="loader" role="status" aria-label="${escapeHtml(t('loading'))}"></span></div>`;
}

function renderEmptyState(titleKey, descKey, actionHtml = '') {
  return `
    <div class="empty-state">
      ${emptyCup()}
      <p class="empty-title">${t(titleKey)}</p>
      <p>${t(descKey)}</p>
      ${actionHtml}
    </div>`;
}

function renderErrorState(action, err) {
  const key = errorKey(err);
  return `
    <div class="empty-state error-state" role="alert">
      <p class="empty-title">${t('loadErrorTitle')}</p>
      ${key !== 'errGeneric' ? `<p>${escapeHtml(t(key))}</p>` : ''}
      <button type="button" class="btn btn-primary btn-sm" data-action="${action}">${t('retry')}</button>
    </div>`;
}

/* The pot is empty: the dallah tipped over an empty finjan, and nothing but a last drop comes out. 404.html draws the
   same (tests/not-found.test.js) */
const LOST_ART = '<div class="lost-art" aria-hidden="true"><svg viewBox="0 0 280 190" focusable="false"><path class="lost-warp" d="M68 29V150M80 29V150M92 29V150M104 29V150M116 29V150M128 29V150M140 29V150M152 29V150M164 29V150M176 29V150M188 29V150M200 29V150M212 29V150"/><rect class="lost-beam" x="44" y="18" width="192" height="11" rx="5.5"/><rect class="lost-beam" x="44" y="150" width="192" height="11" rx="5.5"/><path class="lost-yarn" d="M222 139H140C129 139 123 146 123 156C123 166 128 171 126 180"/><path class="lost-ply" d="M222 139H140C129 139 123 146 123 156C123 166 128 171 126 180"/><path class="lost-fray" d="M126 180l-3.5 5.5M126 180l.5 6.5M126 180l4 4.5"/><path class="lost-warp" d="M212 133V145M188 133V145M164 133V145M140 133V145"/></svg></div>';
/** A page with nothing at its address: 'lost' (the address itself), 'groupGone' or 'groupClosed' (a group you can't open).
    404.html is the same page for addresses the server doesn't know. */
function renderLost(kind = 'lost') {
  return `
    <div class="lost">
      ${LOST_ART}
      ${emptyFigure('404')}
      <h1 class="lost-title" tabindex="-1">${t(kind + 'Title')}</h1>
      <p>${t(kind + 'Desc')}</p>
      <a class="btn btn-primary" href="#/">${t(state.currentUser ? 'backToGroups' : 'backToHome')}</a>
    </div>`; // "#/" is a member's groups
}

function renderAvatar(name, isYou) {
  return `<span class="avatar-circle${isYou ? ' avatar-you' : ''}" aria-hidden="true">${escapeHtml(initials(name))}</span>`;
}
function renderYouTag(isYou) {
  return isYou ? ` <span class="you-tag">${t('createdByYouSuffix')}</span>` : '';
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- A transfer: who to whom, and how much (the settlements tab, the lines under the balances, the dialog) ---- */
/** 'is-out' when you pay this transfer, 'is-in' when you receive it (colours the amount). */
function transferTone(tr, me) {
  return sameId(tr.from, me) ? ' is-out' : sameId(tr.to, me) ? ' is-in' : '';
}
/** «فهد ← ريم»: the arrow points the way the money goes, in either language; a screen reader hears «فهد إلى ريم». */
function transferRoute(tr, me) {
  return `<span class="transfer-route"><bdi>${escapeHtml(tr.fromName)}</bdi>${renderYouTag(sameId(tr.from, me))}` +
    `${Gatta.icon('forward', 16)}<span class="sr-only">${t('moveTo')}</span>` +
    `<bdi>${escapeHtml(tr.toName)}</bdi>${renderYouTag(sameId(tr.to, me))}</span>`;
}
function renderTransfer(tr, { tag = 'li', index = -1, end = '' } = {}) {
  const me = state.currentUser ? state.currentUser.id : null;
  return `
    <${tag} ${animatedAttrs('transfer' + transferTone(tr, me), index)}>
      ${transferRoute(tr, me)}
      <span class="transfer-amount">${amountHtml(tr.amount)}</span>
      ${end}
    </${tag}>`;
}

/* ==========================================================================
   7. UI PRIMITIVES
   ========================================================================== */

/* ---- Toasts ---- */
const MAX_TOASTS = 3;

function showToast(message, type) {
  const container = $('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast' + (type ? ' toast-' + type : '');
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.textContent = message;
  container.appendChild(toast);
  while (container.children.length > MAX_TOASTS) container.firstElementChild.remove();
  setTimeout(() => {
    toast.classList.add('toast-leaving');
    setTimeout(() => toast.remove(), 220);
  }, type === 'error' ? 4200 : 2600);
}

/* ---- Translation of static markup ---- */
function translateWithin(root) {
  const nodes = [root, ...root.querySelectorAll('[data-i18n], [data-i18n-placeholder], [data-i18n-aria-label], [data-error-key]')];
  nodes.forEach((el) => {
    const d = el.dataset;
    if (!d) return;
    if (d.i18n && el.textContent !== t(d.i18n)) el.textContent = t(d.i18n); // the first screen is already in its language
    if (d.i18nPlaceholder) el.setAttribute('placeholder', t(d.i18nPlaceholder));
    if (d.i18nAriaLabel) el.setAttribute('aria-label', t(d.i18nAriaLabel));
    if (d.errorKey) el.textContent = t(d.errorKey);
  });
}
function applyStaticTranslations() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  translateWithin(document.body);
  syncPageTitle();
}

/* The tab's title names the screen, then the brand («قروباتي | قطّة»); the home page has the full one.
   `part` is a function, so the title follows a language switch. */
let pageTitlePart = () => '';
function setPageTitle(part) {
  pageTitlePart = typeof part === 'function' ? part : () => part || '';
  syncPageTitle();
}
function syncPageTitle() {
  const page = pageTitlePart();
  document.title = page ? t('pageTitle', { page }) : t('pageTitleHome');
}
const groupTitle = () => {
  const g = state.currentGroupData || (state.groups || []).find((x) => sameId(x.id, state.currentGroupId));
  return g ? localizedField(g.name) : t('pageGroup');
};

/* ---- Form errors & invalid fields ---- */
function setFormError(elId, key) {
  const el = $(elId);
  if (!el) return;
  el.dataset.errorKey = key; // re-translated if the language changes
  el.textContent = t(key);
  el.hidden = false;
}
function clearFormError(elId) {
  const el = $(elId);
  if (!el) return;
  el.hidden = true;
  el.textContent = '';
  delete el.dataset.errorKey;
}
function markInvalid(fieldIds) {
  const fields = fieldIds.map($).filter(Boolean);
  fields.forEach((el) => {
    el.classList.add('invalid');
    el.setAttribute('aria-invalid', 'true');
  });
  if (fields[0]) fields[0].focus();
}
function clearInvalid(root) {
  root.querySelectorAll('.invalid').forEach((el) => {
    el.classList.remove('invalid');
    el.removeAttribute('aria-invalid');
  });
}
document.addEventListener('input', (e) => {
  if (e.target.classList && e.target.classList.contains('invalid')) {
    e.target.classList.remove('invalid');
    e.target.removeAttribute('aria-invalid');
  }
});

/* ---- Loading buttons ---- */
/** Shows a spinner in `btn` (keeping its width) while `task` runs; always restores it. */
async function withButtonLoading(btn, task) {
  if (!btn) return task();
  const original = btn.innerHTML;
  const focused = document.activeElement === btn; // a disabled button loses the focus
  btn.style.minWidth = btn.offsetWidth + 'px';
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>';
  try {
    return await task();
  } finally {
    btn.innerHTML = original;
    btn.disabled = false;
    btn.style.minWidth = '';
    btn.removeAttribute('aria-busy');
    translateWithin(btn); // in case the language changed mid-request
    if (focused && document.activeElement === document.body) btn.focus();
  }
}

/**
 * Wires a form: prevents double submits, clears old errors, shows a loading
 * button, and renders validation / API errors in `errorId`.
 */
function handleSubmit(formId, errorId, task, validationFallback) {
  const form = $(formId);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.busy) return;
    form.dataset.busy = 'true';
    clearFormError(errorId);
    clearInvalid(form);
    try {
      await withButtonLoading(form.querySelector('[type="submit"]'), task);
    } catch (err) {
      if (err.message !== 'errSession') {
        setFormError(errorId, errorKey(err, validationFallback));
        if (err.fields) markInvalid(err.fields);
      }
    } finally {
      delete form.dataset.busy;
    }
  });
}

/* ---- Modals ---- */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let focusBeforeModal = null;

function resetModal(modal) {
  const form = modal.querySelector('form');
  if (form) {
    form.reset();
    clearInvalid(form);
  }
  modal.querySelectorAll('.form-error').forEach((el) => clearFormError(el.id));
  modal.querySelectorAll('.share-preview, .split-visual').forEach((el) => { el.hidden = true; });
}

function openModal(id) {
  const modal = $(id);
  if (!modal) return;
  focusBeforeModal = document.activeElement;
  resetModal(modal); // also clears errors set after a previous close
  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  // Synchronous: focus() flushes the style change above, so no frame wait is needed
  const target = modal.querySelector('.modal-form input, .modal-form select, .modal-form textarea, .modal-footer button');
  if (target) target.focus();
}

function closeModal(id) {
  const modal = $(id);
  if (!modal || modal.classList.contains('hidden')) return;
  modal.classList.add('hidden');
  resetModal(modal);
  if (id === 'modal-settle') state.pendingSettlement = null;
  if (!document.querySelector('.modal-overlay:not(.hidden)')) document.body.classList.remove('modal-open');
  if (focusBeforeModal && document.contains(focusBeforeModal)) focusBeforeModal.focus();
  focusBeforeModal = null;
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay:not(.hidden)').forEach((m) => closeModal(m.id));
}

function topModal() {
  const open = document.querySelectorAll('.modal-overlay:not(.hidden)');
  return open[open.length - 1] || null;
}

/* Close only when the press both started and ended on the backdrop
   (dragging a text selection out of an input must not close the modal). */
let pointerDownTarget = null;
document.addEventListener('pointerdown', (e) => { pointerDownTarget = e.target; });
document.addEventListener('click', (e) => {
  const closer = e.target.closest('[data-close-modal]');
  if (closer) return closeModal(closer.getAttribute('data-close-modal'));
  if (e.target.classList.contains('modal-overlay') && pointerDownTarget === e.target) closeModal(e.target.id);
});

/* Escape closes; Tab is trapped inside the open modal */
document.addEventListener('keydown', (e) => {
  const modal = topModal();
  if (!modal) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeModal(modal.id);
    return;
  }
  if (e.key !== 'Tab') return;
  const items = [...modal.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (!modal.contains(document.activeElement)) {
    e.preventDefault();
    first.focus();
  } else if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

/* ==========================================================================
   8. AUTH VIEW
   ========================================================================== */

/* index.html keeps the home page out of sight (.boot-app) until one of these has run */
const viewChosen = () => document.documentElement.classList.remove('boot-app');

function showAuthSection() {
  viewChosen();
  placeQuickCalc(false);
  $('view-auth').classList.remove('hidden');
  $('app-shell').classList.add('hidden');
}
function showAppSection() {
  viewChosen();
  placeQuickCalc(true);
  $('view-auth').classList.add('hidden');
  $('app-shell').classList.remove('hidden');
}

/* The quick calculator is one element (quick-calc.js keeps its inputs): on the home page for
   guests, on the dashboard once signed in. .is-member swaps the guest-only bits (the no-sign-up
   note, «أضفها لقطّتي», the sign-up link) for the signed-in ones. */
const quickCalcHome = $('quick-calc') ? $('quick-calc').parentNode : null;
function placeQuickCalc(signedIn) {
  const calc = $('quick-calc');
  const slot = $('dash-calc-slot');
  if (!calc || !slot || !quickCalcHome) return;
  const target = signedIn ? slot : quickCalcHome;
  if (calc.parentNode !== target) target.appendChild(calc);
  calc.classList.toggle('is-member', signedIn);
  // One teal button a screen: on the dashboard that is «قروب جديد», so the calculator's copy button steps back
  const copy = $('qc-copy');
  if (copy) { copy.classList.toggle('btn-primary', !signedIn); copy.classList.toggle('btn-ghost', signedIn); }
}

/* Header button: the calculator from any signed-in view, in one tap */
function openQuickCalc() {
  const calc = window.QuickCalc;
  if (!state.currentUser || !calc) return;
  if (isDashboardVisible()) return calc.reveal();
  const cached = !!state.groups;
  const loading = goToDashboard('push');
  calc.reveal();
  // On phones the calculator sits below the groups: a first load can move it, so line it up
  // again unless the user has moved on (focus left its heading)
  if (!cached) loading.then(() => {
    if (document.activeElement === $('qc-title')) calc.reveal({ instant: true });
  });
}
$('btn-open-calc').addEventListener('click', openQuickCalc);
$('qc-new-group').addEventListener('click', () => openModal('modal-new-group'));

function switchAuthTab(which) {
  const isLogin = which === 'login';
  $('tab-login').classList.toggle('active', isLogin);
  $('tab-register').classList.toggle('active', !isLogin);
  $('tab-login').setAttribute('aria-selected', String(isLogin));
  $('tab-register').setAttribute('aria-selected', String(!isLogin));
  $('form-login').classList.toggle('hidden', !isLogin);
  $('form-register').classList.toggle('hidden', isLogin);
  const title = $('auth-modal-title');
  const lead = $('auth-modal-lead');
  title.dataset.i18n = isLogin ? 'authLoginTitle' : 'authRegisterTitle';
  lead.dataset.i18n = !isLogin ? 'authRegisterLead' : parseRoute().view === 'group' ? 'authGroupLead' : 'authLoginLead'; // a group's link waits behind it
  [title, lead].forEach((el) => { el.textContent = t(el.dataset.i18n); });
  title.closest('[role="dialog"]').setAttribute('aria-labelledby', 'auth-modal-title ' + (isLogin ? 'tab-login' : 'tab-register'));
}
$('tab-login').addEventListener('click', () => switchAuthTab('login'));
$('tab-register').addEventListener('click', () => switchAuthTab('register'));

/** The sign-in card lives in a modal on the home page; which = 'login' | 'register'. */
function openAuthModal(which = 'login') {
  if (state.currentUser) return;
  openModal('modal-auth');
  $(which === 'register' ? 'tab-register' : 'tab-login').click(); // also leaves a half-done password reset
  const field = $(which === 'register' ? 'register-name' : 'login-email');
  if (field) field.focus();
}
document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-open-auth]');
  if (opener) openAuthModal(opener.dataset.openAuth);
});

function resetAuthForms() {
  ['form-login', 'form-register'].forEach((id) => {
    $(id).reset();
    clearInvalid($(id));
  });
  clearFormError('login-error');
  clearFormError('register-error');
  switchAuthTab('login');
}

$('btn-guest-login').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  if (btn.disabled) return;
  clearFormError('login-error');
  clearFormError('register-error');
  try {
    const user = await withButtonLoading(btn, () => api.guestLogin());
    onLoginSuccess(user);
  } catch (err) {
    showToast(t(errorKey(err)), 'error');
  }
});

handleSubmit('form-login', 'login-error', async () => {
  requireFields('login-email', 'login-password');
  const email = $('login-email').value.trim();
  const password = $('login-password').value;
  assertValid(isValidEmail(email), 'errInvalidEmail', 'login-email');
  onLoginSuccess(await api.login(email, password));
}, 'errInvalidCredentials');

handleSubmit('form-register', 'register-error', async () => {
  requireFields('register-name', 'register-email', 'register-password', 'register-confirm');
  const name = $('register-name').value.trim();
  const email = $('register-email').value.trim();
  const password = $('register-password').value;
  const confirm = $('register-confirm').value;
  assertValid(isValidEmail(email), 'errInvalidEmail', 'register-email');
  assertValid(password === confirm, 'errPasswordMismatch', 'register-confirm');
  onLoginSuccess(await api.register(name, email, password, confirm));
}, 'errRequired');

function onLoginSuccess(user) {
  state.currentUser = user;
  closeModal('modal-auth');
  resetAuthForms(); // never leave a typed password in the DOM
  renderUserChip();
  showAppSection();
  if (parseRoute().view === 'lost') goToDashboard('replace');
  else routeFromLocation('replace'); // honours a deep link (e.g. after a session expired)
  showToast(t('toastWelcome', { name: isolate(localizedName(user)) }), 'success');
  document.dispatchEvent(new CustomEvent('gatta:login', { detail: { user } }));
}

/** Drops every piece of per-user state; used by logout and session expiry. */
function resetAppState() {
  closeAllModals();
  Object.assign(state, {
    currentUser: null,
    groups: null,
    currentGroupId: null,
    currentGroupData: null,
    currentTab: 'members',
    tabCache: {},
    pendingSettlement: null,
  });
  state.dashboardRequest++;
  state.groupVersion++;
  $('dashboard-content').innerHTML = '';
  dashboardDrawn = '';
  $('group-detail-content').innerHTML = '';
  if (window.QuickCalc) window.QuickCalc.clear(); // the calculator was used signed in
}

/** Called by request() when the stored token is rejected. */
function handleSessionExpired() {
  if (!state.currentUser) return;
  resetAppState();
  showAuthSection();
  showToast(t('errSession'), 'error');
  document.dispatchEvent(new CustomEvent('gatta:logout'));
  if (!isModalOpen('modal-auth')) openAuthModal('login'); // the toast asks for it; the address waits behind it
}

/* The account menu in the header: an outside tap, Esc or a choice closes it */
const userMenu = $('user-menu');
const closeUserMenu = (focus) => {
  if (focus) userMenu.querySelector('summary').focus();
  userMenu.open = false;
};
document.addEventListener('pointerdown', (e) => { if (userMenu.open && !userMenu.contains(e.target)) closeUserMenu(false); });
userMenu.addEventListener('focusout', (e) => { if (e.relatedTarget && !userMenu.contains(e.relatedTarget)) closeUserMenu(false); });
userMenu.addEventListener('keydown', (e) => { if (e.key === 'Escape' && userMenu.open) closeUserMenu(true); });

$('btn-logout').addEventListener('click', () => {
  closeUserMenu(false);
  resetAppState();
  showAuthSection();
  history.replaceState(null, '', location.pathname + location.search);
  api.logout(); // revokes the token in the background
  document.dispatchEvent(new CustomEvent('gatta:logout'));
});

function renderUserChip() {
  const user = state.currentUser;
  if (!user) return;
  const name = localizedName(user);
  $('user-avatar').dataset.initial = initials(name); // drawn by CSS: a badge, not part of the words the button says
  $('user-name-label').textContent = name;
  $('user-menu-name').textContent = name;
  $('user-menu-email').textContent = user.email || '';
}

/* ==========================================================================
   9. LANGUAGE + THEME
   ========================================================================== */

function isDashboardVisible() {
  return !$('view-dashboard').classList.contains('hidden');
}
function isModalOpen(id) {
  return !$(id).classList.contains('hidden');
}

/* In the other language every word is laid out again, and all of them at once kept a weak phone busy for a third of a
   second before anything changed. So the parts that are off screen keep their height for now, and take their turns right
   after the next picture, one at a time. Those above only where the browser keeps what's being read in its place when
   something above it changes its height */
const steady = !!(window.CSS && CSS.supports && CSS.supports('overflow-anchor', 'auto'));
function offScreenLater() {
  const parts = [...document.querySelectorAll('.act, .qc, .home-tools, .dash-section')]
    .map((el) => ({ el, box: el.getBoundingClientRect() }))
    .filter(({ box }) => box.top > window.innerHeight || (steady && box.bottom < 0));
  const set = ({ el }, height, show) => { el.style.height = height; el.style.contentVisibility = show; };
  parts.forEach((part) => set(part, `${part.box.height}px`, 'hidden'));
  const next = () => requestAnimationFrame(() => setTimeout(() => {
    if (!parts.length) return;
    set(parts.shift(), '', '');
    next();
  }));
  next();
}

function setLang(lang) {
  if (!translations[lang] || lang === state.lang) return;
  state.lang = lang;
  storage.set(STORAGE_KEYS.lang, lang);
  if (window.Gatta.hero) window.Gatta.hero.finish(); // the first screen's film runs one way: the page is about to turn round
  offScreenLater();
  applyStaticTranslations();
  if (!state.currentUser) return;

  renderUserChip();
  // Re-render from cached data instead of re-fetching everything
  if (isDashboardVisible()) {
    if (state.groups) renderDashboard(state.groups, { animate: false });
    else loadDashboard();
  } else if (state.currentGroupData) {
    state.calm = true;
    renderGroupDetail();
  } else if (state.currentGroupId) {
    loadGroup(state.currentGroupId);
  } else if (!state.currentTool) {
    renderToolView(); // the lost page; the tools are hub.js's
  }

  if (isModalOpen('modal-add-expense')) {
    populatePaidBySelect($('expense-paidby').value);
    updateSharePreview();
  }
  if (isModalOpen('modal-settle')) renderSettleDescription();
}

function setTheme(theme) {
  state.theme = theme;
  storage.set(STORAGE_KEYS.theme, theme);
  document.documentElement.setAttribute('data-theme', theme);
  syncThemeColor(theme);
}
/* The mobile browser bar follows the app's theme, not only the system one (colours = --bg), on every page, the first
   screen's included: it follows the theme too */
function syncThemeColor(theme = document.documentElement.getAttribute('data-theme')) {
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = theme === 'dark' ? '#15120e' : '#f6f0e4'; });
}
syncThemeColor();
window.Gatta.themeColor = () => syncThemeColor();
/* No theme chosen on the site: the system's, changing with it at once (index.html's first script does the same until
   this file is here) */
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const followSystem = (e) => {
  if (storage.get(STORAGE_KEYS.theme)) return;
  state.theme = e.matches ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  syncThemeColor(state.theme);
};
if (systemTheme.addEventListener) systemTheme.addEventListener('change', followSystem); else if (systemTheme.addListener) systemTheme.addListener(followSystem);

document.querySelectorAll('.lang-toggle').forEach((el) =>
  el.addEventListener('click', () => setLang(state.lang === 'ar' ? 'en' : 'ar')));
/* The theme switch is one composited crossfade of the whole page (View Transitions animate opacity
   only) instead of dozens of colour transitions; instant where unsupported or with reduced motion.
   The crossfade runs its callback a frame later, so the theme is read then: two quick clicks flip twice. */
const flipTheme = () => setTheme(state.theme === 'dark' ? 'light' : 'dark');
document.querySelectorAll('.theme-toggle').forEach((el) =>
  el.addEventListener('click', () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return flipTheme();
    document.startViewTransition(flipTheme).ready.catch(() => {}); // a skipped crossfade is harmless
  }));

/* «شباب | بنات» (under the home page's scene): which names the examples use. Two toggle buttons; pressing the one that is
   down again goes back to no names at all («الثاني، الثالث، الرابع»). Only examples change, never anyone's real name.
   The names over the band's pieces roll into their line (words roll, never fade: DESIGN_SYSTEM.md, Motion, rule 6). */
function setExamples(set) {
  state.examples = set;
  document.dispatchEvent(new CustomEvent('gatta:examples')); // the calculator's cups go by them too (quick-calc.js)
  if (set === 'mixed') storage.remove(STORAGE_KEYS.examples); else storage.set(STORAGE_KEYS.examples, set);
  document.querySelectorAll('[data-examples]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.examples === set)));
  const names = [...document.querySelectorAll('#hero-loom .loom-who [data-i18n]')];
  const before = names.map((n) => n.textContent);
  translateWithin(document.body);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  names.forEach((n, i) => {
    if (n.textContent !== before[i] && n.animate) n.animate([{ transform: 'translateY(115%)' }, { transform: 'none' }], { duration: 360, delay: i * 40, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' });
  });
}
/** The name under the calculator's cup i when none was typed (quick-calc.js): «أنت», then «الثاني، الثالث…», or the
    example names once «شباب» or «بنات» is picked */
window.Gatta.cupName = (i) => {
  const names = CUP_NAMES[state.lang] || CUP_NAMES.ar;
  return i === 0 ? names.you : (names[state.examples] || names.mixed)[i - 1] || '';
};
document.querySelectorAll('[data-examples]').forEach((b) => {
  b.setAttribute('aria-pressed', String(b.dataset.examples === state.examples));
  b.addEventListener('click', () => setExamples(b.getAttribute('aria-pressed') === 'true' ? 'mixed' : b.dataset.examples));
});

/* ==========================================================================
   10. ROUTING  (#/dashboard, #/group/:id, #/tools/:id)
   ========================================================================== */

/* Filled by hub.js: { [id]: { render(container) } } */
const TOOL_VIEWS = {};
const TOOL_IDS = ['polls', 'checklist', 'ledger', 'budget'];

function parseRoute() {
  const match = location.hash.match(/^#\/group\/([^/?#]+)\/?$/);
  if (match) {
    try { return { view: 'group', id: decodeURIComponent(match[1]) }; } catch (_) { /* malformed */ }
  }
  const tool = location.hash.match(/^#\/tools\/([a-z]+)\/?$/);
  if (tool && TOOL_IDS.includes(tool[1])) return { view: 'tool', id: tool[1] };
  return { view: /^#\/(?!$|dashboard\/?$)/.test(location.hash) ? 'lost' : 'dashboard' };
}

/** mode: 'push' | 'replace' | 'none' */
function updateHistory(mode, route) {
  if (mode !== 'push' && mode !== 'replace') return;
  let hash = '#/dashboard';
  if (route.view === 'group') hash = groupHref(route.id);
  else if (route.view === 'tool') hash = '#/tools/' + route.id;
  // Absolute path keeps this working even if a <base href> is ever added
  history[mode === 'push' ? 'pushState' : 'replaceState'](route, '', location.pathname + location.search + hash);
}

function showView(view) {
  $('view-dashboard').classList.toggle('hidden', view !== 'dashboard');
  $('view-group').classList.toggle('hidden', view !== 'group');
  $('view-tool').classList.toggle('hidden', view !== 'tool');
  window.scrollTo(0, 0);
  state.calm = false;
  if (view === 'dashboard') focusTitle($('dash-groups-title'));
  if (view === 'dashboard') setPageTitle(() => t('myGroups'));
  if (view === 'group') setPageTitle(groupTitle);
}

/** In a new view the title takes the focus, unless something on screen still has it. */
function focusTitle(title) {
  const active = document.activeElement;
  if (title && (!active || active === document.body || !active.offsetParent)) title.focus({ preventScroll: true });
}

function goToDashboard(historyMode) {
  closeAllModals();
  Object.assign(state, { currentGroupId: null, currentGroupData: null, tabCache: {}, pendingSettlement: null });
  state.groupVersion++;
  showView('dashboard');
  updateHistory(historyMode, { view: 'dashboard' });
  return loadDashboard();
}

function goToGroup(id, historyMode) {
  closeAllModals();
  Object.assign(state, { currentGroupId: id, currentGroupData: null, currentTab: 'members', tabCache: {}, pendingSettlement: null });
  state.groupVersion++;
  showView('group');
  updateHistory(historyMode, { view: 'group', id });
  loadGroup(id);
}

/** id = null: an address that leads nowhere. It stays in the address bar, so it can be corrected. */
function goToTool(id, historyMode) {
  closeAllModals();
  Object.assign(state, { currentGroupId: null, currentGroupData: null, tabCache: {}, pendingSettlement: null, currentTool: id });
  state.groupVersion++;
  showView('tool');
  if (id) updateHistory(historyMode, { view: 'tool', id });
  renderToolView();
}

/** Draws the current tool (a spinner until hub.js, which is deferred, has registered it), or the lost page. */
function renderToolView() {
  const content = $('tool-content');
  if (!state.currentTool) {
    setPageTitle(() => t('lostTitle'));
    content.innerHTML = renderLost();
    focusTitle(content.querySelector('h1'));
    return;
  }
  const view = TOOL_VIEWS[state.currentTool];
  if (view) view.render(content);
  else content.innerHTML = renderSpinner();
}

function routeFromLocation(historyMode) {
  const route = parseRoute();
  if (route.view === 'group') goToGroup(route.id, historyMode);
  else if (route.view === 'tool') goToTool(route.id, historyMode);
  else if (route.view === 'lost') goToTool(null);
  else goToDashboard(historyMode);
}

window.addEventListener('popstate', (e) => {
  if (!state.currentUser) return;
  const route = e.state && e.state.view ? e.state : null;
  if (!route) return routeFromLocation('replace'); // hand-edited hash
  if (route.view === 'group') goToGroup(route.id, 'none');
  else if (route.view === 'tool') goToTool(route.id, 'none');
  else goToDashboard('none');
});

$('btn-back-dashboard').addEventListener('click', () => goToDashboard('push'));
$('btn-back-tool').addEventListener('click', () => goToDashboard('push'));

/* The wordmark is a link to the home page («/»): a member's groups, a guest's home page, from its top. Without a page load,
   unless a key or another button asks for a new tab. hub.js draws a guest's home page when the address changes. */
document.querySelectorAll('a.brand').forEach((link) => link.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const toTop = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (state.currentUser) {
    if (isDashboardVisible()) toTop();
    else goToDashboard('push');
    return;
  }
  if (location.hash) {
    history.pushState(null, '', location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
  toTop();
}));

/* ==========================================================================
   11. DASHBOARD
   ========================================================================== */

/* The dashboard stays drawn while a group or a tool is open. `dashboardDrawn` says which groups, in which language, it shows:
   coming back to it redraws nothing unless they changed (a group's own changes empty state.groups, so those reload it). */
let dashboardDrawn = '';
const dashboardKey = (groups) => state.lang + '|' + JSON.stringify(groups);

/* While the groups' first load shows a placeholder, what comes after them waits out of sight (hub.css), so nothing moves when
   they take their real height, however many there turn out to be. */
function dashLoading(on) {
  const layout = document.querySelector('#view-dashboard .dash-layout');
  if (layout) layout.classList.toggle('is-loading', on);
}

async function loadDashboard() {
  const requestId = ++state.dashboardRequest;
  const content = $('dashboard-content');
  const cached = state.groups;
  if (cached) {
    if (dashboardDrawn !== dashboardKey(cached)) renderDashboard(cached);
    else settleDashboard(content);
  } else {
    content.innerHTML = renderSkeletons();
    dashboardDrawn = '';
    dashLoading(true);
  }

  try {
    const groups = await api.getGroups(state.currentUser.id);
    if (requestId !== state.dashboardRequest) return; // a newer load (or logout) superseded this one
    state.groups = groups;
    storage.set(STORAGE_KEYS.groupCount, groups.length);
    if (!cached || JSON.stringify(cached) !== JSON.stringify(groups)) {
      renderDashboard(groups, { animate: !cached });
    }
  } catch (err) {
    if (requestId !== state.dashboardRequest || err.message === 'errSession') return;
    if (cached) showToast(t(errorKey(err)), 'error');
    else { content.innerHTML = renderErrorState('retry-dashboard', err); dashboardDrawn = ''; dashLoading(false); }
  }
}

/** The dashboard shown again as it was: a view back from display:none would replay its entrance, so that goes. */
function settleDashboard(content) {
  content.querySelectorAll('.stagger-in').forEach((el) => el.classList.remove('stagger-in'));
  const summary = content.querySelector('.dash-summary');
  if (summary) summary.classList.add('no-entrance');
}

function renderSkeletons() {
  const last = storage.get(STORAGE_KEYS.groupCount);
  if (last === '0') return renderSpinner();
  const cards = '<div class="skeleton skeleton-card"></div>'.repeat(Math.min(Number(last) || 2, 8));
  return `<div role="status" aria-label="${escapeHtml(t('loading'))}">
      <div class="skeleton skeleton-main"></div>
      <div class="groups-grid">${cards}</div>
    </div>`;
}

function renderDashboard(groups, { animate = true } = {}) {
  const content = $('dashboard-content');
  dashLoading(false);
  dashboardDrawn = dashboardKey(groups);
  $('btn-new-group').hidden = !groups.length; // with no groups yet, the empty state's button is the one to press
  if (!groups.length) {
    content.innerHTML = renderEmptyState('emptyGroupsTitle', 'emptyGroupsDesc',
      `<button type="button" class="btn btn-primary" data-action="open-new-group">${ICONS.plus}<span>${t('emptyGroupsCta')}</span></button>`);
    return;
  }
  content.innerHTML = renderBalanceSummary(groups, animate) +
    `<div class="groups-grid">${groups.map((g, i) => renderGroupCard(g, animate ? i : -1)).join('')}</div>`;
}

/** 'pos' (owed to you), 'owe' (you owe) or 'zero' (settled), from a signed balance. */
function balanceState(balance) {
  const cls = balanceStatus(balance, true).cls;
  return cls === 'balance-positive' ? 'pos' : cls === 'balance-negative' ? 'owe' : 'zero';
}

/* Your balance across every group: the net, big, then what you're owed and what you owe. Groups whose
   balance didn't load (null) are left out; with none known there is no summary. */
function renderBalanceSummary(groups, animate) {
  const known = groups.filter((g) => g.my_balance != null);
  if (!known.length) return '';
  let owedCents = 0;
  let oweCents = 0;
  let owedGroups = 0;
  let oweGroups = 0;
  known.forEach((g) => {
    const cents = toCents(g.my_balance);
    if (cents > 0) { owedCents += cents; owedGroups++; }
    else if (cents < 0) { oweCents -= cents; oweGroups++; }
  });
  const tone = balanceState((owedCents - oweCents) / 100);
  const settled = !owedCents && !oweCents;
  const label = settled
    ? (known.some((g) => !g.fresh) ? t('summaryStateZero') : '') // nothing to call settled before the first expense
    : t({ pos: 'summaryStatePos', owe: 'summaryStateNeg', zero: 'summaryStateEven' }[tone]);
  const sideTile = (cents, count, cls, labelKey, metaKey, noneKey) => `
        <div class="bento-tile ${cents ? cls : 'is-zero'}">
          <dt>${t(labelKey)}</dt>
          <dd class="bento-amount">${amountHtml(cents / 100)}</dd>
          <dd class="bento-meta">${escapeHtml(cents ? t(metaKey, { groups: countLabel('groupCount', count) }) : t(noneKey))}</dd>
        </div>`;
  return `
    <section class="dash-summary stage-card${animate ? '' : ' no-entrance'}" aria-labelledby="dash-summary-title">
      <div class="dash-summary-main">
        <div class="dash-summary-head">
          <h2 class="eyebrow dash-summary-title" id="dash-summary-title">${t('summaryTitle')}</h2>
          ${label ? `<span class="dash-summary-state is-${settled ? 'zero' : tone}">${label}</span>` : ''}
        </div>
        <p class="dash-summary-amount">${amountHtml((owedCents - oweCents) / 100)}</p>
        <p class="dash-summary-note">${escapeHtml(t('summaryNote', { groups: countLabel('groupCount', known.length) }))}</p>
      </div>
      <dl class="dash-summary-split">${sideTile(owedCents, owedGroups, 'is-pos', 'summaryOwedToYou', 'bentoOwedFrom', 'bentoNoneOwed')}${sideTile(oweCents, oweGroups, 'is-owe', 'summaryYouOwe', 'bentoOweIn', 'bentoNoneOwe')}
      </dl>
      ${stageTrim()}
    </section>`;
}

/* A group: its name and its people, your balance at the foot: «لك» or «عليك» over the figure, or the empty finjan and
   «خالص». The link covers all of it, so a group opens in a new tab like any other page. */
const groupHref = (id) => '#/group/' + encodeURIComponent(id);

function renderGroupCard(g, index) {
  const known = g.my_balance != null;
  const tone = known ? balanceState(g.my_balance) : '';
  const status = known ? balanceStatus(g.my_balance, true) : { cls: 'balance-zero', label: '' };
  const desc = localizedField(g.description);
  const id = escapeHtml(g.id);
  let foot;
  if (g.fresh) foot = `<span class="balance-label">${t('groupFresh')}</span>`;
  else if (tone === 'zero') foot = `<span class="balance-label">${finjanHtml()}${t('stampSettled')}</span>`; // the empty finjan: enough, thank you
  else foot = `<span class="balance-label">${status.label}</span>
        <span class="balance-amount ${status.cls}">${known ? amountHtml(g.my_balance) : '—'}</span>`;
  return `
    <article ${animatedAttrs('group-card' + (tone ? ' is-' + tone : ''), index)}>
      <div class="group-card-top">
        <h2 class="group-card-name" id="group-name-${id}">${bdi(localizedField(g.name))}</h2>
        ${sameId(g.created_by, state.currentUser.id) ? `<span class="badge badge-creator">${t('creatorBadge')}</span>` : ''}
      </div>
      ${desc ? `<p class="group-card-desc">${bdi(desc)}</p>` : ''}
      <div class="group-card-members">${ICONS.users}<span>${countLabel('memberCount', g.member_count)}</span></div>
      <div class="group-card-balance" id="group-balance-${id}">
        ${foot}
      </div>
      <a class="group-card-link" href="${escapeHtml(groupHref(g.id))}" data-group-id="${id}" aria-labelledby="group-name-${id}" aria-describedby="group-balance-${id}"></a>
    </article>`;
}

/** A click meant for this tab: one with Ctrl, Cmd or Shift is the browser's. */
const plainClick = (e) => !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0);

$('dashboard-content').addEventListener('click', (e) => {
  const link = e.target.closest('.group-card-link');
  if (link) {
    if (!plainClick(e)) return undefined;
    e.preventDefault();
    return goToGroup(link.dataset.groupId, 'push');
  }
  if (e.target.closest('[data-action="open-new-group"]')) return openModal('modal-new-group');
  if (e.target.closest('[data-action="retry-dashboard"]')) return loadDashboard();
  return undefined;
});

$('btn-new-group').addEventListener('click', () => openModal('modal-new-group'));

handleSubmit('form-new-group', 'new-group-error', async () => {
  const name = $('new-group-name').value.trim();
  const desc = $('new-group-desc').value.trim();
  assertValid(name, 'errGroupNameRequired', 'new-group-name');
  const group = await api.createGroup(name, desc);
  closeModal('modal-new-group');
  showToast(t('toastGroupCreated'), 'success');
  state.groups = null;
  // Straight into the new group, where its guide picks up: add friends, then the first expense
  if (group && group.id != null) goToGroup(group.id, 'push');
  else if (isDashboardVisible()) loadDashboard();
}, 'errGroupNameRequired');

/* ==========================================================================
   12. GROUP DETAIL
   ========================================================================== */

const TABS = [
  { id: 'members', labelKey: 'tabMembers' },
  { id: 'expenses', labelKey: 'tabExpenses' },
  { id: 'balances', labelKey: 'tabBalances' },
  { id: 'settlements', labelKey: 'tabSettlements' },
];

/**
 * Loads a group. With `silent`, keeps the current view on screen while fetching
 * (used after mutations / refresh) instead of flashing a spinner.
 * Resolves to true on success.
 */
async function loadGroup(groupId, { silent = false } = {}) {
  const content = $('group-detail-content');
  const keepContent = silent && state.currentGroupData && sameId(state.currentGroupData.id, groupId);
  if (!keepContent) {
    const known = (state.groups || []).find((g) => sameId(g.id, groupId));
    content.innerHTML = (known ? renderGroupHeader(known) : '') + renderSpinner();
  }
  try {
    const group = await api.getGroupDetail(groupId);
    if (!sameId(state.currentGroupId, groupId)) return false; // user navigated away
    state.currentGroupData = group;
    state.tabCache = {};
    state.groupVersion++;
    state.calm = !!keepContent; // a refresh doesn't replay the entrances
    renderGroupDetail();
    if (!keepContent) focusTitle(content.querySelector('.group-detail-title'));
    return true;
  } catch (err) {
    if (!sameId(state.currentGroupId, groupId) || err.message === 'errSession') return false;
    const lost = { 403: 'groupClosed', 404: 'groupGone' }[err.status];
    if (keepContent) showToast(t(errorKey(err)), 'error');
    else content.innerHTML = lost ? renderLost(lost) : renderErrorState('retry-group', err);
    if (lost && !keepContent) {
      setPageTitle(() => t(lost + 'Title'));
      focusTitle(content.querySelector('h1'));
    }
    return false;
  }
}

/** The top of a group's page, a stage card (light by day, the lamp at night): its name, what it has spent, the pot, in gold, and its
    people, sitting together as a row of initials. Without `expenses` (the dashboard's copy, while the group loads) the
    sums and the faces are still to come. */
function renderGroupHeader(g) {
  const me = state.currentUser.id;
  const isCreator = sameId(g.created_by, me);
  const desc = localizedField(g.description);
  const wait = '<span class="stat-wait" aria-hidden="true"></span>';
  const total = g.expenses && g.expenses.reduce((sum, e) => sum + toCents(e.amount), 0) / 100; // summed in halalas: no float drift
  const people = g.expenses ? g.members.length : g.member_count;
  const crowd = g.expenses ? `<span class="crowd" aria-hidden="true">${g.members.slice(0, 6).map((m) => renderAvatar(localizedName(m), sameId(m.id, me))).join('')}</span>` : ''; // the count beside them says how many in all
  return `
    <div class="group-detail-header stage-card">
      <div class="group-detail-info">
        <h1 class="group-detail-title" tabindex="-1">${bdi(localizedField(g.name))}</h1>
        ${desc ? `<p class="group-detail-desc">${bdi(desc)}</p>` : ''}
        ${isCreator ? `<div class="group-detail-meta"><span class="badge badge-creator">${t('creatorBadge')}</span></div>` : ''}
      </div>
      <button type="button" class="btn btn-ghost btn-sm btn-refresh" data-action="refresh-group" aria-label="${escapeHtml(t('refresh'))}"${g.expenses ? '' : ' disabled'}>
        ${ICONS.refresh}<span class="btn-label">${t('refresh')}</span>
      </button>
      <dl class="group-stats">
        <div class="group-stat group-stat-total"><dt>${t('totalSpent')}</dt><dd>${g.expenses ? amountHtml(total) : wait}</dd></div>
        <div class="group-stat"><dt>${t('expensesCount')}</dt><dd>${g.expenses ? g.expenses.length : wait}</dd></div>
        <div class="group-stat group-stat-people"><dt>${t('tabMembers')}</dt><dd>${crowd}<span>${people}</span></dd></div>
      </dl>
      ${stageTrim()}
    </div>`;
}

function renderGroupDetail() {
  const g = state.currentGroupData;
  const content = $('group-detail-content');
  if (!g || !content || !state.currentUser) return;
  syncPageTitle(); // its name is known now
  // Everything is drawn again: whoever was on a button or a tab stays on it
  const active = document.activeElement;
  const back = content.contains(active) && (active.dataset.action ? `[data-action="${active.dataset.action}"]` : '.tab-btn.active');

  content.innerHTML = `
    ${renderGroupHeader(g)}
    ${renderGroupGuide(g, sameId(g.created_by, state.currentUser.id))}
    <div class="tabs-nav" role="tablist">${TABS.map(renderTabButton).join('')}</div>
    <div id="tab-panel" role="tabpanel"></div>`;

  revealActiveTab();
  watchTabEdges(content.querySelector('.tabs-nav'));
  renderTabPanel();
  if (back) (content.querySelector(back) || content.querySelector('.tab-btn.active')).focus({ preventScroll: true });
}

/* Until a group has friends and a first expense, a guide sits above the tabs: three steps, the next
   one highlighted with its action, the finished ones checked off. */
function renderGroupGuide(g, isCreator) {
  const hasFriends = g.members.length > 1;
  const hasExpense = g.expenses.length > 0;
  if (hasFriends && hasExpense) return '';
  const current = hasFriends ? 2 : 1;
  const check = Gatta.icon('check', 16);
  const button = (action, labelKey, primary) =>
    `<button type="button" class="btn ${primary ? 'btn-primary' : 'btn-ghost'} btn-sm" data-action="${action}">${ICONS.plus}<span>${t(labelKey)}</span></button>`;
  const step = (n, done, titleKey, descKey, action) => `
      <li class="guide-step${done ? ' is-done' : n === current ? ' is-current' : ''}"${n === current ? ' aria-current="step"' : ''}>
        <span class="guide-num" aria-hidden="true">${done ? check : n}</span>
        <div class="guide-text">
          <p class="guide-step-title">${t(titleKey)}${done ? `<span class="sr-only"> (${t('guideDone')})</span>` : ''}</p>
          <p class="guide-step-desc">${t(descKey)}</p>
        </div>
        ${done ? '' : action}
      </li>`;
  return `
    <section class="group-guide stagger-in" aria-labelledby="group-guide-title">
      <h2 class="group-guide-title" id="group-guide-title">${t('guideTitle')}</h2>
      <ol class="guide-steps">
        ${step(1, hasFriends, 'guideStep1', isCreator ? 'guideStep1Desc' : 'guideStep1Wait', isCreator ? button('open-add-member', 'addMemberBtn', current === 1) : '')}
        ${step(2, hasExpense, 'guideStep2', 'guideStep2Desc', button('open-add-expense', 'addExpenseBtn', current === 2))}
        ${step(3, false, 'guideStep3', 'guideStep3Desc', '')}
      </ol>
    </section>`;
}

/** After a re-render the tab bar starts scrolled to its beginning: bring the active tab back into view (horizontally only). */
function revealActiveTab() {
  const nav = document.querySelector('#group-detail-content .tabs-nav');
  const btn = nav && nav.querySelector('.tab-btn.active');
  if (!btn) return;
  const n = nav.getBoundingClientRect();
  const b = btn.getBoundingClientRect();
  if (b.left < n.left) nav.scrollLeft -= n.left - b.left + 16;
  else if (b.right > n.right) nav.scrollLeft += b.right - n.right + 16;
}

/* A tab bar wider than the screen fades out at an edge that has more tabs behind it (the mask is in styles.css) */
const tabEdges = typeof ResizeObserver === 'function' ? new ResizeObserver((list) => list.forEach((e) => markTabEdges(e.target))) : null;
let watchedTabs = null;
function markTabEdges(nav) {
  const pos = Math.abs(nav.scrollLeft), max = nav.scrollWidth - nav.clientWidth;
  nav.classList.toggle('more-start', pos > 1);
  nav.classList.toggle('more-end', max - pos > 1);
}
function watchTabEdges(nav) {
  if (!nav) return;
  if (tabEdges) { if (watchedTabs) tabEdges.unobserve(watchedTabs); tabEdges.observe(nav); }
  watchedTabs = nav;
  nav.addEventListener('scroll', () => markTabEdges(nav), { passive: true });
  markTabEdges(nav);
}

function renderTabButton(tab) {
  const active = state.currentTab === tab.id;
  return `<button type="button" class="tab-btn${active ? ' active' : ''}" role="tab" id="tab-btn-${tab.id}"
    aria-selected="${active}" tabindex="${active ? 0 : -1}" data-tab="${tab.id}">${t(tab.labelKey)}</button>`;
}

function selectTab(tabId, { focus = false } = {}) {
  if (!TABS.some((tab) => tab.id === tabId)) return;
  state.currentTab = tabId;
  state.calm = false;
  document.querySelectorAll('#group-detail-content .tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
    if (active) {
      if (focus) btn.focus();
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // keeps it visible on narrow screens
    }
  });
  renderTabPanel();
}

function panelHeader(titleKey, actionHtml = '') {
  return `<div class="tab-panel-header"><h2>${t(titleKey)}</h2>${actionHtml}</div>`;
}

function renderTabPanel() {
  const panel = $('tab-panel');
  const g = state.currentGroupData;
  if (!panel || !g) return;
  panel.setAttribute('aria-labelledby', 'tab-btn-' + state.currentTab);
  if (state.currentTab === 'members') panel.innerHTML = renderMembersTab(g);
  else if (state.currentTab === 'expenses') panel.innerHTML = renderExpensesTab(g);
  else loadAsyncTab(state.currentTab);
}

/* ---- Members ---- */
function renderMembersTab(g) {
  const me = state.currentUser.id;
  const action = sameId(g.created_by, me)
    ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-add-member">${ICONS.plus}<span>${t('addMemberBtn')}</span></button>`
    : '';
  const rows = g.members.map((m, i) => {
    const isYou = sameId(m.id, me);
    const name = localizedName(m);
    return `
      <div ${animatedAttrs('list-row', i)}>
        <div class="list-row-main">
          ${renderAvatar(name, isYou)}
          <div class="list-row-text">
            <div class="list-row-name">${bdi(name)}${renderYouTag(isYou)}</div>
            ${m.email ? `<div class="list-row-sub"><span dir="ltr">${escapeHtml(m.email)}</span></div>` : ''}
          </div>
        </div>
        ${sameId(m.id, g.created_by) ? `<span class="badge badge-creator">${t('creatorBadge')}</span>` : ''}
      </div>`;
  }).join('');
  return panelHeader('tabMembers', action) + `<div class="panel-card">${rows}</div>`;
}

/* ---- Expenses ---- */
function renderExpensesTab(g) {
  const header = panelHeader('tabExpenses',
    `<button type="button" class="btn btn-primary btn-sm" data-action="open-add-expense">${ICONS.plus}<span>${t('addExpenseBtn')}</span></button>`);
  if (!g.expenses.length) return header + renderEmptyState('noExpensesTitle', 'noExpensesDesc');

  const totalCents = g.expenses.reduce((sum, e) => sum + toCents(e.amount), 0);
  const rows = g.expenses.map((e, i) => {
    const payer = localizedName(e.paid_by);
    const date = fmtDate(e.created_at);
    return `
      <div ${animatedAttrs('list-row', i)}>
        <div class="list-row-main">
          ${renderAvatar(payer, sameId(e.paid_by.id, state.currentUser.id))}
          <div class="list-row-text">
            <div class="list-row-name">${bdi(localizedField(e.description))}</div>
            <div class="list-row-sub">${factsHtml(escapeHtml(t('paidByName', { name: isolate(payer) })), date && `<span class="nowrap">${escapeHtml(date)}</span>`)}</div>
          </div>
        </div>
        <span class="expense-row-amount">${fmtAmount(e.amount)}</span>
      </div>`;
  }).join('');
  // The expenses, totalled at the foot over a hairline: the pot, in gold (as at the foot of each step on the home page)
  return header + `
    <div class="panel-card expense-list">${rows}
      <div class="money-total"><span>${t('receiptTotal')}</span><span class="money-total-amount">${amountHtml(totalCents / 100)}</span></div>
    </div>`;
}

/** «خالصين» plays once a group: the first time it is seen settled. After that it's simply there, until something new is owed. */
function wasStamped(id, even) {
  let ids = null;
  try { ids = JSON.parse(storage.get(STORAGE_KEYS.stamped)); } catch (_) { /* not ours: start over */ }
  if (!Array.isArray(ids)) ids = [];
  const had = ids.some((x) => sameId(x, id));
  if (had !== even) storage.set(STORAGE_KEYS.stamped, JSON.stringify(even ? [...ids.slice(-199), id] : ids.filter((x) => !sameId(x, id))));
  return had;
}

/* ---- Balances & settlements (fetched on demand, cached per group version). The balances tab asks for the transfers
   too (the settlements tab's own request), for the who-pays-whom lines under its rows; the settlements tab then has
   them already. ---- */
const ASYNC_TABS = {
  balances: {
    titleKey: 'tabBalances',
    load: async (id) => {
      const [balances, transfers] = await Promise.all([api.getBalances(id), api.getSettlements(id).catch(() => null)]);
      return { balances, transfers };
    },
    render: renderBalances,
    even: (data) => data.balances.every((b) => balanceState(b.balance) === 'zero'),
  },
  settlements: {
    titleKey: 'tabSettlements',
    load: (id) => api.getSettlements(id),
    render: renderSettlements,
    even: (transfers) => !transfers.length,
  },
};

async function loadAsyncTab(tab) {
  const config = ASYNC_TABS[tab];
  if (!config || !$('tab-panel')) return;
  const g = state.currentGroupData;
  const header = panelHeader(config.titleKey, config.action ? config.action() : '');
  const draw = (data) => {
    const panel = $('tab-panel');
    panel.innerHTML = header + config.render(data);
    if (!config.even) return; // polls and the checklist: no money, so no «خالصين»
    const even = !!g.expenses.length && config.even(data);
    const had = wasStamped(g.id, even);
    weave(panel.querySelector('.settled-scene'), even && !had);
  };

  const cached = state.tabCache[tab];
  if (cached) return draw(cached);

  $('tab-panel').innerHTML = header + renderSpinner();
  const groupId = state.currentGroupId;
  const version = state.groupVersion;
  const stillRelevant = () => state.groupVersion === version && state.currentTab === tab && $('tab-panel');
  try {
    const data = await config.load(groupId);
    if (state.groupVersion !== version) return;
    state.tabCache[tab] = data;
    if (tab === 'balances' && data.transfers) state.tabCache.settlements = data.transfers;
    if (stillRelevant()) draw(data);
  } catch (err) {
    if (!stillRelevant() || err.message === 'errSession') return;
    $('tab-panel').innerHTML = header + renderErrorState('retry-tab', err);
  }
}

/* The finjan beside a settled member's name gives its little shake once (enough, thank you): the first time they are
   seen square in this group. Remembered here; owing again forgets it, so being square again shakes it again. */
function finjanHtml(memberId, shake) {
  return `<svg class="finjan${shake ? ' is-shaking' : ''}" viewBox="0 0 64 54" aria-hidden="true" focusable="false"><use href="#g-finjan"/><use href="#g-finjan-lip"/></svg>`;
}
function shookOnce(balances) {
  let seen = null;
  try { seen = JSON.parse(storage.get(STORAGE_KEYS.shook)); } catch (_) { /* not ours: start over */ }
  if (!Array.isArray(seen)) seen = [];
  const keyOf = (b) => `${state.currentGroupId}:${b.user_id}`;
  const fresh = new Set();
  const kept = new Set(seen);
  balances.forEach((b) => {
    const key = keyOf(b);
    if (balanceState(b.balance) !== 'zero') kept.delete(key);
    else if (!kept.has(key)) { fresh.add(key); kept.add(key); }
  });
  if (fresh.size || kept.size !== seen.length) storage.set(STORAGE_KEYS.shook, JSON.stringify([...kept].slice(-400)));
  return (b) => fresh.has(keyOf(b));
}

/** The balances as calm rows: «لهم» first, then «عليهم», each a name and a figure with the balance under them as a
    short thread, as long as its share of the biggest one. Whoever is square follows, each with a finjan; then who
    pays whom, in short lines. Everyone square: «خالصين». */
function renderBalances({ balances, transfers }) {
  if (balances.every((b) => !b.paid && !b.owed)) return renderEmptyState('noExpensesTitle', 'noExpensesDesc');
  if (balances.every((b) => balanceState(b.balance) === 'zero')) return renderSettledState();
  const me = state.currentUser.id;
  const side = (tone) => balances.filter((b) => balanceState(b.balance) === tone);
  const most = Math.max(...balances.map((b) => Math.abs(toCents(b.balance))));
  const row = (b) => {
    const isYou = sameId(b.user_id, me);
    const k = Math.abs(toCents(b.balance)) / most;
    return `
          <li class="tally-row${isYou ? ' is-you' : ''}" style="--k:${k.toFixed(4)}">
            <span class="tally-name">${bdi(localizedName(b))}${renderYouTag(isYou)}</span>
            <span class="tally-amount">${amountHtml(Math.abs(b.balance))}</span>
            <span class="tally-thread" aria-hidden="true"></span>
            <span class="tally-meta">${factsHtml(`<span class="nowrap">${t('paidWord')} ${fmtAmount(b.paid)}</span>`, `<span class="nowrap">${t('shareWord')} ${fmtAmount(b.owed)}</span>`)}</span>
          </li>`;
  };
  const group = (tone, headKey, list) => list.length ? `
      <section class="tally-group is-${tone}" aria-label="${escapeHtml(t(headKey))}">
        <h3 class="tally-head" aria-hidden="true">${t(headKey)}</h3>
        <ul class="tally-list">${list.map(row).join('')}</ul>
      </section>` : '';
  const square = side('zero');
  const shakes = shookOnce(balances);
  return `
    <div class="tally">${group('pos', 'sheetOwed', side('pos'))}${group('owe', 'sheetOwes', side('owe'))}
      ${square.length ? `<section class="tally-group is-zero"><h3 class="tally-head">${t('sheetSquare')}</h3><ul class="tally-list">${square.map((b) => `<li>${finjanHtml(b.user_id, shakes(b))}${bdi(localizedName(b))}${renderYouTag(sameId(b.user_id, me))}</li>`).join('')}</ul></section>` : ''}
    </div>
    ${transfers && transfers.length ? `
    <section class="moves" aria-labelledby="moves-title">
      <h3 class="moves-title" id="moves-title">${t('tabSettlements')}</h3>
      <ul class="moves-list">${transfers.map((tr) => `<li class="move${transferTone(tr, me)}">${transferRoute(tr, me)}<span class="move-amount">${amountHtml(tr.amount)}</span></li>`).join('')}</ul>
    </section>` : ''}`;
}

/* Each transfer is one row; only the one you make has the teal button, the others are there for whoever records them */
function renderSettlements(transfers) {
  if (!transfers.length) return renderSettledState();
  const me = state.currentUser.id;
  const items = transfers.map((tr, i) => renderTransfer(tr, {
    index: i,
    end: `<button type="button" class="btn ${sameId(tr.from, me) ? 'btn-primary' : 'btn-ghost'} btn-sm" data-action="open-settle" data-index="${i}">${t('settleBtn')}</button>`,
  })).join('');
  return `<ol class="transfer-list">${items}</ol>`;
}

/** Nobody owes anybody: «خالصين», under the hero's band and the members' empty finjans, which weave() draws once it is
    on the page. By day a sunlit wall, by night the lamp: it follows the theme like every card. */
function renderSettledState() {
  const g = state.currentGroupData;
  if (!g.expenses.length) return renderEmptyState('noExpensesTitle', 'noExpensesDesc'); // new, not settled
  return `
    <div class="settled" data-people="${Math.max(2, g.members.length)}">
      <div class="settled-scene" aria-hidden="true"></div>
      <h3 class="settled-word"><span>${t('settledWord')}</span></h3>
      <p class="settled-desc"><span>${t('allSettledDesc')}</span></p>
    </div>`;
}

/* The hero's cloth (#g-band, woven by tools/hero-scene.mjs) in strips, ribbed like the hero's band: a strip is a run of
   the tile's 22 rows, scaled by its height so the cloth keeps its proportions at any width. The band is four strips
   under one drape: its edge (selvedge, teeth, gold line), the field's two halves with the eyes, the other edge; --i is
   a strip's place, for the weave. index.html's sign-in card has the same band (tests/design-system.test.js). */
const BAND_ROWS = 22, BAND_ROW = 24 / BAND_ROWS; // the tile's rows, in the band's units (a tile is 95 x 24)
const BAND_STRIPS = [[0, 5], [5, 11], [11, 17], [17, 22]];
const weaveStrip = (from, to, attrs = '') => {
  const y = +(from * BAND_ROW).toFixed(4), h = +((to - from) * BAND_ROW).toFixed(4);
  return `<svg viewBox="0 ${y} 20000 ${h}" preserveAspectRatio="xMidYMin slice" focusable="false"${attrs}>`
    + `<rect y="${y}" width="20000" height="${h}" fill="url(#g-band)"/><rect y="${y}" width="20000" height="${h}" fill="url(#g-band-ribs)"/></svg>`;
};
/** A strip of the cloth woven along the foot of a stage card (the dashboard's balance, a group's top, the transfer
    being confirmed): its field, the eyes, between its two gold lines */
const stageTrim = () => `<span class="stage-trim" aria-hidden="true">${weaveStrip(4, 18)}</span>`;
function bandHtml() {
  return BAND_STRIPS.map(([a, b], i) => weaveStrip(a, b,
    ` class="band-row" style="top:${(a / BAND_ROWS * 100).toFixed(3)}%;height:${((b - a) / BAND_ROWS * 100).toFixed(3)}%;--i:${i}"`)).join('') + '<i class="band-drape"></i>';
}

/* «خالصين», earned: the light on the wall, the band on it and an empty finjan on the floor for each member (eight at most,
   then «+N»). The first time a group is seen settled (wasStamped) the band is woven in, the word rolls up and the
   cups give the guest's shake one after the other, about 2 s (scenes.css); after that, and with reduced motion, it
   is simply there. */
function weave(host, play) {
  if (!host) return;
  const settled = host.parentElement;
  const people = Number(settled.dataset.people) || 2;
  const n = Math.min(people, 8);
  const cups = Array.from({ length: n }, (_, i) => `<span class="settled-cup" style="--i:${i}"><svg viewBox="0 0 64 54" focusable="false"><use href="#g-finjan"/><use href="#g-finjan-lip"/></svg></span>`).join('');
  host.innerHTML = '<i class="settled-glow"></i>'
    + `<span class="settled-band">${bandHtml()}</span><i class="settled-floor"></i>`
    + `<span class="settled-cups">${cups}${people > n ? `<span class="settled-more">+${people - n}</span>` : ''}</span>`;
  if (!play || prefersReducedMotion()) return;
  settled.classList.add('is-weaving');
  const { motion } = window.Gatta || {};
  if (motion) motion.watch(2100);
}

/* ---- Group detail interactions ---- */
async function refreshGroup(btn) {
  if (btn.disabled) return;
  const focused = document.activeElement === btn; // a disabled button loses the focus
  btn.disabled = true;
  btn.classList.add('is-loading');
  const ok = await loadGroup(state.currentGroupId, { silent: true });
  if (ok) {
    showToast(t('toastRefreshed'), 'success');
  } else if (document.contains(btn)) {
    btn.disabled = false;
    btn.classList.remove('is-loading');
  }
  const again = $('group-detail-content').querySelector('[data-action="refresh-group"]'); // a new one, if the page was drawn again
  if (focused && again && document.activeElement === document.body) again.focus({ preventScroll: true });
}

$('group-detail-content').addEventListener('click', (e) => {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) return selectTab(tabBtn.dataset.tab);

  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;
  switch (actionEl.dataset.action) {
    case 'refresh-group': return refreshGroup(actionEl);
    case 'open-add-member': return openModal('modal-add-member');
    case 'open-add-expense': return openAddExpenseModal();
    case 'open-settle': return openSettleModal(Number(actionEl.dataset.index));
    case 'retry-group': return loadGroup(state.currentGroupId);
    case 'retry-tab':
      delete state.tabCache[state.currentTab];
      return renderTabPanel();
    default: return undefined;
  }
});

/* Arrow-key navigation between tabs (direction-aware) */
$('group-detail-content').addEventListener('keydown', (e) => {
  const tabBtn = e.target.closest('.tab-btn');
  if (!tabBtn) return;
  const ids = TABS.map((tab) => tab.id);
  const rtl = document.documentElement.dir === 'rtl';
  let index = ids.indexOf(tabBtn.dataset.tab);
  if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) index = (index + 1) % ids.length;
  else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) index = (index - 1 + ids.length) % ids.length;
  else if (e.key === 'Home') index = 0;
  else if (e.key === 'End') index = ids.length - 1;
  else return;
  e.preventDefault();
  selectTab(ids[index], { focus: true });
});

/* ---- Add member ---- */
handleSubmit('form-add-member', 'add-member-error', async () => {
  const email = $('add-member-email').value.trim();
  assertValid(email, 'errRequired', 'add-member-email');
  assertValid(isValidEmail(email), 'errInvalidEmail', 'add-member-email');
  const members = (state.currentGroupData && state.currentGroupData.members) || [];
  const exists = members.some((m) => m.email && m.email.toLowerCase() === email.toLowerCase());
  assertValid(!exists, 'errMemberExists', 'add-member-email');

  const groupId = state.currentGroupId;
  await api.addMember(groupId, email);
  closeModal('modal-add-member');
  showToast(t('toastMemberAdded'), 'success');
  state.groups = null;
  if (sameId(state.currentGroupId, groupId)) loadGroup(groupId, { silent: true });
}, 'errMemberNotFound');

/* ---- Add expense ---- */
function populatePaidBySelect(selectedId) {
  const members = (state.currentGroupData && state.currentGroupData.members) || [];
  const me = state.currentUser.id;
  const selected = selectedId != null && selectedId !== '' ? selectedId : me; // default: you paid
  $('expense-paidby').innerHTML = members
    .map((m) => `<option value="${escapeHtml(m.id)}"${sameId(m.id, selected) ? ' selected' : ''}>${escapeHtml(localizedName(m))}${sameId(m.id, me) ? ' ' + escapeHtml(t('createdByYouSuffix')) : ''}</option>`)
    .join('');
}

function openAddExpenseModal() {
  populatePaidBySelect();
  openModal('modal-add-expense');
}

/** Live "each member's share" hint — shows ≈ when the split isn't exact to the halala. */
function updateSharePreview() {
  const el = $('expense-share-preview');
  const count = state.currentGroupData ? state.currentGroupData.members.length : 0;
  const amount = parseAmount($('expense-amount').value);
  if (!count || !Number.isFinite(amount) || round2(amount) <= 0 || amount > MAX_AMOUNT) {
    el.hidden = true;
    renderSplitVisual(false);
    return;
  }
  const cents = toCents(amount);
  const prefix = cents % count === 0 ? '' : '≈ ';
  el.textContent = t('perMemberShare', { amount: prefix + fmtAmount(cents / count / 100) });
  el.hidden = false;
  renderSplitVisual(true);
}

/* Who the expense is split between, at a glance: every member's initial, the payer first and
   ringed in gold. Decorative (the sentence above says it); redrawn only when the payer or the
   members change, so it doesn't flicker while the amount is typed. */
let splitVisualKey = '';
function renderSplitVisual(show) {
  const el = $('expense-split-visual');
  const members = (state.currentGroupData && state.currentGroupData.members) || [];
  if (!el) return;
  if (!show || members.length < 2) {
    el.hidden = true;
    return;
  }
  const payerId = $('expense-paidby').value;
  const key = [state.lang, payerId, members.map((m) => m.id).join(',')].join('|');
  if (key === splitVisualKey && !el.hidden) return;
  splitVisualKey = key;
  const me = state.currentUser.id;
  const payer = members.find((m) => sameId(m.id, payerId));
  const ordered = payer ? [payer, ...members.filter((m) => m !== payer)] : members;
  const shown = ordered.slice(0, 8);
  el.innerHTML = shown.map((m, i) => {
    const isPayer = m === payer;
    return `<span class="split-chip${isPayer ? ' is-payer' : ''}" style="animation-delay:${Math.min(i, 4) * 15}ms">${renderAvatar(localizedName(m), sameId(m.id, me))}${isPayer ? `<span class="split-chip-tag">${t('paidWord')}</span>` : ''}</span>`;
  }).join('') + (ordered.length > shown.length ? `<span class="split-chip split-chip-more">+${ordered.length - shown.length}</span>` : '');
  el.hidden = false;
}
$('expense-amount').addEventListener('input', updateSharePreview);
$('expense-paidby').addEventListener('change', updateSharePreview);

handleSubmit('form-add-expense', 'add-expense-error', async () => {
  const desc = $('expense-desc').value.trim();
  assertValid(desc, 'errExpenseDescRequired', 'expense-desc');
  const amount = validateAmount($('expense-amount').value, 'expense-amount');
  const members = (state.currentGroupData && state.currentGroupData.members) || [];
  const payer = members.find((m) => sameId(m.id, $('expense-paidby').value));
  assertValid(payer, 'errRequired', 'expense-paidby');

  const groupId = state.currentGroupId;
  await api.addExpense(groupId, desc, amount, payer.id);
  closeModal('modal-add-expense');
  showToast(t('toastExpenseAdded'), 'success');
  state.groups = null;
  if (sameId(state.currentGroupId, groupId)) loadGroup(groupId, { silent: true });
}, 'errInvalidAmount');

/* ---- Settle up ---- */
function renderSettleDescription() {
  const tr = state.pendingSettlement;
  if (!tr) return;
  const me = state.currentUser.id;
  $('settle-ticket').innerHTML = `<div class="settle-card stage-card${transferTone(tr, me)}">${transferRoute(tr, me)}<span class="transfer-amount">${amountHtml(tr.amount)}</span>${stageTrim()}</div>`; // a picture (aria-hidden): the sentence says it
  $('settle-description').textContent = t('settleSentence', {
    from: isolate(tr.fromName),
    to: isolate(tr.toName),
    amount: fmtAmount(tr.amount),
  });
}

function openSettleModal(index) {
  const tr = (state.tabCache.settlements || [])[index];
  if (!tr) return;
  openModal('modal-settle');
  state.pendingSettlement = tr;
  renderSettleDescription();
}

$('btn-confirm-settle').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const tr = state.pendingSettlement;
  if (!tr || btn.disabled) return;
  clearFormError('settle-error');
  const groupId = state.currentGroupId;
  try {
    await withButtonLoading(btn, () => api.recordSettlement(groupId, tr.from, tr.to, tr.amount));
  } catch (err) {
    if (err.message !== 'errSession') setFormError('settle-error', errorKey(err));
    return;
  }
  state.pendingSettlement = null; // recorded: the same transfer can't be recorded twice
  closeModal('modal-settle');
  showToast(t('toastSettled'), 'success');
  state.groups = null;
  if (sameId(state.currentGroupId, groupId)) {
    state.currentTab = 'settlements';
    loadGroup(groupId, { silent: true });
  }
});

/* ==========================================================================
   13. INIT
   ========================================================================== */

/** Refreshes the cached profile; a 401 here ends the session via request(). */
async function refreshCurrentUser() {
  try {
    const fresh = await api.me();
    const current = state.currentUser;
    if (!current || !sameId(fresh.id, current.id)) return;
    state.currentUser = {
      ...current,
      name: fresh.name || current.name,
      nameEn: fresh.nameEn || current.nameEn,
      email: fresh.email || current.email,
    };
    session.save(state.currentUser);
    renderUserChip();
  } catch (_) {
    /* /me is optional — other failures are non-fatal */
  }
}

function init() {
  applyStaticTranslations();
  LEGACY_STORAGE_KEYS.forEach((key) => storage.remove(key));

  const user = session.user();
  if (!user || !session.token()) {
    session.clear();
    showAuthSection();
    return;
  }
  state.currentUser = user;
  renderUserChip();
  showAppSection();
  routeFromLocation('replace');
  refreshCurrentUser();
}

init();
