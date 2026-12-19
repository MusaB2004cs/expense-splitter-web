/* ==========================================================================
   قطّة / Gatta — forgot password
   --------------------------------------------------------------------------
   Three steps shown inside the auth card, in place of the login form:
     1. email        → POST /auth/password/forgot       (same answer whether or not it is registered)
     2. 6-digit code → POST /auth/password/verify-code  (returns a single-use reset token)
     3. new password → POST /auth/password/reset        → back to sign-in, email prefilled
   Built on app.js, which loads before this deferred script: api.* (through
   request()), t(), withButtonLoading(), switchAuthTab(), clearInvalid()…

   The reset token lives in this closure only: never in localStorage or the DOM.
   It is dropped on success and whenever the flow is left.
   ========================================================================== */
(() => {
  'use strict';

  const view = document.getElementById('fp-view');
  if (!view || typeof api === 'undefined' || typeof api.forgotPassword !== 'function') return;

  const CODE_LENGTH = 6;
  const RESEND_SECONDS = 60;     // the API sends at most one code per minute per email
  const CODE_TTL_SECONDS = 600;  // used if the API doesn't say how long the code lasts
  const REDIRECT_MS = 3000;

  const card = view.closest('.auth-card');
  const panes = { 1: $('fp-step-email'), 2: $('fp-step-code'), 3: $('fp-step-password'), 4: $('fp-step-done') };
  const steps = [...view.querySelectorAll('.fp-step')];
  const boxes = [...view.querySelectorAll('.fp-otp-box')];
  const stitches = [...view.querySelectorAll('.fp-weave > span')]; // a piece of the band for each box
  const ruleItems = [...view.querySelectorAll('.fp-rule')];
  const reveals = [...card.querySelectorAll('.fp-reveal')]; // in every password field of the card
  const requestNewButtons = [...view.querySelectorAll('.fp-request-new')];
  const emailInput = $('fp-email');
  const passwordInput = $('fp-new-password');
  const confirmInput = $('fp-confirm-password');
  const resendBtn = $('fp-resend');
  const verifyBtn = $('fp-verify');
  const saveBtn = $('fp-save');
  const forgotLink = $('btn-forgot-password');

  const flow = {
    open: false,
    run: 0,             // bumped on open / leave, so a late response from an earlier run is ignored
    step: 1,
    email: '',
    resetToken: null,   // memory only
    codeExpiresAt: 0,   // ms timestamp of the current code's expiry; 0 = no usable code
    resendAt: 0,        // ms timestamp from which "resend" is allowed
    resending: false,
    rejectedCode: '',   // the last code the API rejected: not auto-submitted again
    doneEmail: '',
  };
  const errorRenders = {}; // error element id → () => text, re-rendered when the language changes
  let ticker = null;
  let redirectTimer = null;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */

  const toAsciiDigits = (value) => String(value)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))  // Arabic-Indic ٠-٩
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0)); // Persian ۰-۹
  const digitsOnly = (value) => toAsciiDigits(value).replace(/[^0-9]/g, '');
  const sameEmail = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

  /** 42 → "0:42", 75 → "1:15" */
  function clock(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  /** key_one / key_two / key_few / key_other for n, by the current language's plural rules */
  function plural(base, n) {
    let category = 'other';
    try { category = new Intl.PluralRules(state.lang).select(n); } catch (_) { /* very old browser */ }
    const key = `${base}_${category}`;
    return t(hasTranslation(key) ? key : `${base}_other`, { n });
  }

  /** seconds_remaining from a 429 body */
  function waitSeconds(err) {
    const s = Number(err && err.data && err.data.seconds_remaining);
    return Number.isFinite(s) && s > 0 ? Math.ceil(s) : RESEND_SECONDS;
  }

  const tooManyMessage = (err) => {
    const wait = waitSeconds(err);
    return () => t('fpErrTooMany', { time: clock(wait) });
  };

  /* ------------------------------------------------------------------ */
  /* Messages                                                            */
  /* ------------------------------------------------------------------ */

  /** Shows an error (a translation key, or a function that returns the text), then marks and focuses fields. */
  function showError(id, message, fields = []) {
    const el = $(id);
    const render = typeof message === 'function' ? message : () => t(message);
    const text = render();
    errorRenders[id] = render;
    el.hidden = false;
    if (el.textContent === text) {
      // Same text as the error already shown: blank it for a frame so screen readers announce it again
      el.textContent = '';
      requestAnimationFrame(() => { if (errorRenders[id] === render) el.textContent = render(); });
    } else {
      el.textContent = text;
    }
    fields.filter(Boolean).forEach((field) => {
      field.classList.add('invalid');
      field.setAttribute('aria-invalid', 'true');
    });
    if (fields[0]) fields[0].focus();
  }

  function hideError(id) {
    const el = $(id);
    delete errorRenders[id];
    el.hidden = true;
    el.textContent = '';
  }

  /** Polite announcement for screen readers (moving to a step, code sent…) */
  function announce(key) {
    const status = $('fp-status');
    status.textContent = '';
    setTimeout(() => { status.textContent = t(key); }, 60);
  }

  /* ------------------------------------------------------------------ */
  /* Steps                                                               */
  /* ------------------------------------------------------------------ */

  function setStep(step, { focus = true } = {}) {
    flow.step = step;
    Object.entries(panes).forEach(([n, pane]) => pane.classList.toggle('hidden', Number(n) !== step));
    steps.forEach((li, i) => {
      const n = i + 1;
      const done = n < step; // step 4 (success) marks all three done
      li.classList.toggle('is-done', done);
      li.classList.toggle('is-current', n === step);
      if (n === step) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.querySelector('.fp-step-state').textContent = done ? t('fpStepDone') : '';
    });
    if (!focus) return;
    if (step === 1) emailInput.focus();
    else if (step === 2) (boxes.find((box) => !box.value) || boxes[0]).focus();
    else if (step === 3) passwordInput.focus();
    else panes[4].querySelector('.fp-title').focus();
  }

  /* ------------------------------------------------------------------ */
  /* Opening and leaving the flow                                        */
  /* ------------------------------------------------------------------ */

  function openFlow() {
    flow.run++;
    flow.open = true;
    clearFlow();
    emailInput.value = $('login-email').value.trim();
    card.classList.add('is-resetting');
    view.classList.remove('hidden');
    setStep(1);
  }

  /** toLogin: also select the login tab (not when another tab was just chosen); email: prefill the login form. */
  function leaveFlow({ toLogin = true, email = '', focus = null } = {}) {
    if (!flow.open) return;
    flow.run++;
    flow.open = false;
    clearFlow();
    view.classList.add('hidden');
    card.classList.remove('is-resetting');
    if (toLogin) switchAuthTab('login');
    if (email) {
      $('login-email').value = email;
      $('login-password').value = '';
      clearFormError('login-error');
      clearInvalid($('form-login'));
    }
    if (focus) focus.focus();
  }

  /** Forgets everything the flow holds: the token, timers, typed values and messages. */
  function clearFlow() {
    flow.resetToken = null;
    flow.email = '';
    flow.codeExpiresAt = 0;
    flow.resendAt = 0;
    flow.rejectedCode = '';
    flow.doneEmail = '';
    stopTicker();
    clearTimeout(redirectTimer);
    [panes[1], panes[2], panes[3]].forEach((form) => {
      form.reset();
      clearInvalid(form);
      delete form.dataset.busy;
    });
    Object.keys(errorRenders).forEach(hideError);
    requestNewButtons.forEach((btn) => btn.classList.add('hidden'));
    resetCodeBoxes();
    setCodeUsable(true);
    saveBtn.disabled = false;
    $('fp-sent-email').textContent = '';
    $('fp-username').value = '';
    maskPasswords();
    updatePasswordUi();
  }

  /* ------------------------------------------------------------------ */
  /* Step 1: email                                                       */
  /* ------------------------------------------------------------------ */

  panes[1].addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = panes[1];
    if (form.dataset.busy) return;
    hideError('fp-email-error');
    clearInvalid(form);

    const email = emailInput.value.trim();
    if (!email) return showError('fp-email-error', 'errRequired', [emailInput]);
    if (!isValidEmail(email)) return showError('fp-email-error', 'errInvalidEmail', [emailInput]);

    const run = flow.run;
    form.dataset.busy = 'true';
    try {
      const data = await withButtonLoading(form.querySelector('[type="submit"]'), () => api.forgotPassword(email));
      if (run !== flow.run) return;
      codeSent(email, data, 'fpCodeSentNote');
    } catch (err) {
      if (run !== flow.run) return;
      if (err.status === 429) {
        // Asked again within the minute for the address we just sent to: that code is still good
        if (flow.codeExpiresAt > Date.now() && sameEmail(email, flow.email)) {
          showCodeStep(waitSeconds(err), 'fpCodeStillValid');
        } else {
          showError('fp-email-error', tooManyMessage(err));
        }
      } else if (err.status === 422) {
        showError('fp-email-error', 'errInvalidEmail', [emailInput]);
      } else {
        showError('fp-email-error', errorKey(err));
      }
    } finally {
      delete form.dataset.busy;
    }
  });

  /** A code was requested: the answer never says whether the address is registered. */
  function codeSent(email, data, noteKey) {
    const ttl = Number(data && data.expires_in) > 0 ? Number(data.expires_in) : CODE_TTL_SECONDS;
    flow.email = email;
    flow.codeExpiresAt = Date.now() + ttl * 1000;
    showCodeStep(RESEND_SECONDS, noteKey);
  }

  /* ------------------------------------------------------------------ */
  /* Step 2: the code                                                    */
  /* ------------------------------------------------------------------ */

  function showCodeStep(resendSeconds, noteKey) {
    $('fp-sent-email').textContent = flow.email;
    $('fp-username').value = flow.email;
    const note = $('fp-code-note');
    note.dataset.i18n = noteKey; // so a language switch re-translates it
    note.textContent = t(noteKey);
    hideError('fp-code-error');
    resetCodeBoxes();
    setCodeUsable(true);
    flow.rejectedCode = '';
    flow.resendAt = Date.now() + resendSeconds * 1000;
    setStep(2);
    startTicker();
    announce(noteKey);
  }

  function setCodeUsable(usable) {
    boxes.forEach((box) => { box.readOnly = !usable; });
    verifyBtn.disabled = !usable;
    $('fp-code-request-new').classList.toggle('hidden', usable);
  }

  /** The code can't be used any more (expired, or too many wrong tries): offer a new one. */
  function codeUnusable(key) {
    flow.codeExpiresAt = 0;
    resetCodeBoxes();
    setCodeUsable(false);
    showError('fp-code-error', key);
    $('fp-code-request-new').focus();
  }

  const codeValue = () => boxes.map((box) => box.value).join('');

  function clearBoxErrors() {
    boxes.forEach((box) => {
      box.classList.remove('invalid');
      box.removeAttribute('aria-invalid');
    });
  }

  function resetCodeBoxes() {
    boxes.forEach((box) => {
      box.value = '';
      box.classList.remove('is-filled');
    });
    clearBoxErrors();
    syncBoxes();
  }

  function syncBoxes() {
    boxes.forEach((box, i) => {
      box.classList.toggle('is-filled', Boolean(box.value));
      stitches[i].classList.toggle('is-in', Boolean(box.value));
      box.dataset.prev = box.value;
    });
  }

  /** Writes digits into the boxes from `index` on, then moves focus past them. */
  function fillBoxes(index, digits) {
    let i = index;
    for (const digit of digits) {
      if (i >= CODE_LENGTH) break;
      boxes[i].value = digit;
      i++;
    }
    syncBoxes();
    boxes[Math.min(i, CODE_LENGTH - 1)].focus();
    autoSubmit();
  }

  /** A complete code is checked straight away, unless it is the one the API just rejected. */
  function autoSubmit() {
    const code = codeValue();
    if (code.length !== CODE_LENGTH || code === flow.rejectedCode) return;
    if (panes[2].dataset.busy || verifyBtn.disabled) return;
    if (typeof panes[2].requestSubmit === 'function') panes[2].requestSubmit();
    else verifyBtn.click();
  }

  boxes.forEach((box, index) => {
    box.addEventListener('input', () => {
      const previous = box.dataset.prev || '';
      let digits = digitsOnly(box.value);
      // Typed into a box that already had a digit: keep only the new one
      if (previous && digits.length === 2 && digits.includes(previous)) {
        digits = digits[0] === previous ? digits[1] : digits[0];
      }
      clearBoxErrors();
      if (!digits) {
        box.value = '';
        syncBoxes();
      } else if (digits.length >= CODE_LENGTH) {
        fillBoxes(0, digits.slice(0, CODE_LENGTH)); // a whole code: autofill, or a paste without a paste event
      } else if (digits.length === 1) {
        box.value = digits;
        syncBoxes();
        if (index < CODE_LENGTH - 1) boxes[index + 1].focus();
        autoSubmit();
      } else {
        fillBoxes(index, digits);
      }
    });

    box.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !box.value && index > 0) {
        // Empty box: step back and clear the previous digit
        event.preventDefault();
        boxes[index - 1].value = '';
        syncBoxes();
        boxes[index - 1].focus();
      } else if (event.key === 'ArrowLeft' && index > 0) {
        event.preventDefault(); // the boxes are laid out left-to-right in both languages
        boxes[index - 1].focus();
      } else if (event.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
        event.preventDefault();
        boxes[index + 1].focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        boxes[0].focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        boxes[CODE_LENGTH - 1].focus();
      }
    });

    box.addEventListener('paste', (event) => {
      if (box.readOnly) return;
      const clipboard = event.clipboardData || window.clipboardData;
      const digits = digitsOnly(clipboard ? clipboard.getData('text') : '').slice(0, CODE_LENGTH);
      if (!digits) return; // an ordinary paste; the input handler drops whatever isn't a digit
      event.preventDefault();
      clearBoxErrors();
      fillBoxes(digits.length === CODE_LENGTH ? 0 : index, digits);
    });

    box.addEventListener('focus', () => { if (box.value) box.select(); });
  });

  panes[2].addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = panes[2];
    if (form.dataset.busy || verifyBtn.disabled) return;
    hideError('fp-code-error');

    const code = codeValue();
    if (code.length !== CODE_LENGTH) {
      return showError('fp-code-error', 'fpErrCodeIncomplete', boxes.filter((box) => !box.value));
    }

    const run = flow.run;
    form.dataset.busy = 'true';
    boxes.forEach((box) => { box.readOnly = true; });
    try {
      const data = await withButtonLoading(verifyBtn, () => api.verifyResetCode(flow.email, code));
      if (run !== flow.run) return;
      if (!data || typeof data.reset_token !== 'string' || !data.reset_token) throw apiError('errGeneric');
      flow.resetToken = data.reset_token;
      flow.codeExpiresAt = 0; // used up
      stopTicker();
      resetCodeBoxes(); // the used code doesn't stay in the hidden boxes
      showPasswordStep();
    } catch (err) {
      if (run !== flow.run) return;
      boxes.forEach((box) => { box.readOnly = false; });
      handleVerifyError(err, code);
    } finally {
      delete form.dataset.busy;
    }
  });

  function handleVerifyError(err, code) {
    const left = err.data && typeof err.data.attempts_left === 'number' ? err.data.attempts_left : null;
    if (err.status === 422 && left !== null) {
      if (left <= 0) return codeUnusable('fpErrCodeLocked');
      flow.rejectedCode = code;
      resetCodeBoxes();
      return showError('fp-code-error', () => plural('fpErrWrongCode', left), boxes);
    }
    if (err.status === 429) return showError('fp-code-error', tooManyMessage(err));
    if (err.status === 422) return showError('fp-code-error', 'fpErrCodeIncomplete', boxes);
    return showError('fp-code-error', errorKey(err));
  }

  /* Resend: disabled for a minute after each code, with a countdown */
  function startTicker() {
    stopTicker();
    ticker = setInterval(tick, 1000);
    tick();
  }
  function stopTicker() {
    clearInterval(ticker);
    ticker = null;
    renderResend();
  }
  function tick() {
    renderResend();
    if (flow.step === 2 && flow.codeExpiresAt && Date.now() >= flow.codeExpiresAt) codeUnusable('fpErrCodeExpired');
  }
  function renderResend() {
    const left = Math.ceil((flow.resendAt - Date.now()) / 1000);
    resendBtn.disabled = left > 0 || flow.resending || flow.step !== 2;
    resendBtn.textContent = left > 0 ? t('fpResendIn', { time: clock(left) }) : t('fpResend');
    if (flow.resending) resendBtn.insertAdjacentHTML('afterbegin', '<span class="spinner fp-spinner-sm" aria-hidden="true"></span>');
  }

  resendBtn.addEventListener('click', async () => {
    if (resendBtn.disabled || flow.resending) return;
    const run = flow.run;
    const email = flow.email;
    flow.resending = true;
    resendBtn.setAttribute('aria-busy', 'true');
    hideError('fp-code-error');
    renderResend();
    try {
      const data = await api.forgotPassword(email);
      if (run !== flow.run) return;
      codeSent(email, data, 'fpCodeResent');
    } catch (err) {
      if (run !== flow.run) return;
      if (err.status === 429) {
        flow.resendAt = Date.now() + waitSeconds(err) * 1000;
        showError('fp-code-error', tooManyMessage(err));
      } else {
        showError('fp-code-error', errorKey(err));
      }
    } finally {
      flow.resending = false;
      resendBtn.removeAttribute('aria-busy');
      renderResend();
    }
  });

  $('fp-change-email').addEventListener('click', () => {
    stopTicker();
    hideError('fp-code-error');
    emailInput.value = flow.email;
    setStep(1);
    emailInput.select();
  });

  /** Back to step 1 with the email kept, for a fresh code (expired / locked code, expired token). */
  function requestNewCode() {
    const email = flow.email || emailInput.value.trim();
    flow.resetToken = null;
    flow.codeExpiresAt = 0;
    stopTicker();
    hideError('fp-code-error');
    hideError('fp-password-error');
    requestNewButtons.forEach((btn) => btn.classList.add('hidden'));
    resetCodeBoxes();
    setCodeUsable(true);
    panes[3].reset();
    clearInvalid(panes[3]);
    maskPasswords();
    updatePasswordUi();
    saveBtn.disabled = false;
    emailInput.value = email;
    setStep(1);
  }
  requestNewButtons.forEach((btn) => btn.addEventListener('click', requestNewCode));

  /* ------------------------------------------------------------------ */
  /* Step 3: new password                                                */
  /* ------------------------------------------------------------------ */

  function showPasswordStep() {
    panes[3].reset();
    clearInvalid(panes[3]);
    hideError('fp-password-error');
    $('fp-password-request-new').classList.add('hidden');
    $('fp-username').value = flow.email; // reset() emptied it
    saveBtn.disabled = false;
    maskPasswords();
    updatePasswordUi();
    setStep(3);
    announce('fpPasswordTitle');
  }

  /** The same rules as the API: 8+ characters, a letter, a number, confirmed. */
  function passwordRules(password, confirm) {
    return {
      length: [...password].length >= 8,
      letters: /\p{L}/u.test(password),
      numbers: /\p{N}/u.test(password),
      match: password.length > 0 && password === confirm,
    };
  }
  const meetsRules = (rules) => rules.length && rules.letters && rules.numbers;

  const COMMON_PASSWORD = /^(?:password|passw0rd|qwerty|azerty|abc123|letmein|welcome|admin|iloveyou|1q2w3e4r|asdf)/i;

  /** 0 empty, 1 weak … 4 strong. Advice only: the API's rules decide what is accepted. */
  function strengthLevel(password, rules) {
    if (!password) return 0;
    if (!meetsRules(rules) || COMMON_PASSWORD.test(password) || /(.)\1{3,}/u.test(password)) return 1;
    let level = 2;
    if ([...password].length >= 12) level++;
    if (/[^\p{L}\p{N}]/u.test(password) || (/\p{Lu}/u.test(password) && /\p{Ll}/u.test(password))) level++;
    return level;
  }

  function updatePasswordUi() {
    const password = passwordInput.value;
    const rules = passwordRules(password, confirmInput.value);
    ruleItems.forEach((li) => {
      const met = Boolean(rules[li.dataset.rule]);
      li.classList.toggle('is-met', met);
      li.querySelector('.fp-rule-state').textContent = ` (${t(met ? 'fpRuleMet' : 'fpRuleUnmet')})`;
    });
    const level = strengthLevel(password, rules);
    $('fp-strength').dataset.level = String(level);
    $('fp-strength-label').textContent = level
      ? t('fpStrengthLabel', { level: t(`fpStrength${level}`) })
      : t('fpStrengthEmpty');
  }
  passwordInput.addEventListener('input', updatePasswordUi);
  confirmInput.addEventListener('input', updatePasswordUi);

  reveals.forEach((btn) => btn.addEventListener('click', () => {
    const input = $(btn.getAttribute('aria-controls'));
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(show));
  }));

  /* Masked again on the way out as well: password managers look for a password field, and browsers remember what was typed in a text one */
  card.addEventListener('submit', maskPasswords, true);

  function maskPasswords() {
    reveals.forEach((btn) => {
      $(btn.getAttribute('aria-controls')).type = 'password';
      btn.setAttribute('aria-pressed', 'false');
    });
  }

  panes[3].addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = panes[3];
    if (form.dataset.busy || saveBtn.disabled) return;
    hideError('fp-password-error');
    clearInvalid(form);

    const password = passwordInput.value;
    const confirm = confirmInput.value;
    const rules = passwordRules(password, confirm);
    if (!password) return showError('fp-password-error', 'errRequired', [passwordInput]);
    if (!meetsRules(rules)) return showError('fp-password-error', 'fpErrWeakPassword', [passwordInput]);
    if (!rules.match) return showError('fp-password-error', 'errPasswordMismatch', [confirmInput]);
    if (!flow.resetToken) return tokenExpired();

    const run = flow.run;
    form.dataset.busy = 'true';
    try {
      await withButtonLoading(saveBtn, () => api.resetPassword(flow.email, flow.resetToken, password, confirm));
      if (run !== flow.run) return;
      showDone();
    } catch (err) {
      if (run !== flow.run) return;
      handleResetError(err, rules);
    } finally {
      delete form.dataset.busy;
    }
  });

  function handleResetError(err, rules) {
    const fields = (err.data && err.data.errors) || {};
    if (err.status === 422 && (fields.reset_token || fields.email)) return tokenExpired();
    if (err.status === 422 && fields.password) {
      if (!rules.match) return showError('fp-password-error', 'errPasswordMismatch', [confirmInput]);
      if (!meetsRules(rules)) return showError('fp-password-error', 'fpErrWeakPassword', [passwordInput]);
      // Every rule the page can check passed: what's left is "same as the current password"
      return showError('fp-password-error', 'fpErrSamePassword', [passwordInput]);
    }
    if (err.status === 429) return showError('fp-password-error', tooManyMessage(err));
    return showError('fp-password-error', errorKey(err));
  }

  function tokenExpired() {
    flow.resetToken = null;
    saveBtn.disabled = true;
    showError('fp-password-error', 'fpErrTokenExpired');
    const btn = $('fp-password-request-new');
    btn.classList.remove('hidden');
    btn.focus();
  }

  /* ------------------------------------------------------------------ */
  /* Done                                                                */
  /* ------------------------------------------------------------------ */

  function showDone() {
    flow.doneEmail = flow.email;
    flow.resetToken = null;
    panes[3].reset(); // no password left in the page
    maskPasswords();
    updatePasswordUi();
    setStep(4);
    announce('fpRedirecting');
    redirectTimer = setTimeout(goToLogin, REDIRECT_MS);
  }

  function goToLogin() {
    clearTimeout(redirectTimer);
    leaveFlow({ email: flow.doneEmail, focus: $('login-password') });
  }

  /* ------------------------------------------------------------------ */
  /* Wiring                                                              */
  /* ------------------------------------------------------------------ */

  forgotLink.addEventListener('click', openFlow);
  $('fp-back').addEventListener('click', () => leaveFlow({ focus: forgotLink }));
  $('fp-go-login').addEventListener('click', goToLogin);

  // A tab chosen from elsewhere (the calculator's "create account" button clicks #tab-register)
  // closes the flow; app.js's own handler has already switched the tab.
  ['tab-login', 'tab-register'].forEach((id) => $(id).addEventListener('click', () => {
    leaveFlow({ toLogin: false });
    maskPasswords(); // the dialog opens through these tabs: never on a password that is still shown
  }));

  // Leaving the page drops the token too (a page restored from the back/forward cache starts clean)
  window.addEventListener('pagehide', () => leaveFlow());

  /* Text that is built in JS follows the language toggle (app.js updates <html lang>) */
  function renderDynamicText() {
    boxes.forEach((box, i) => box.setAttribute('aria-label', t('fpDigitLabel', { n: i + 1, total: CODE_LENGTH })));
    renderResend();
    updatePasswordUi();
    steps.forEach((li) => {
      li.querySelector('.fp-step-state').textContent = li.classList.contains('is-done') ? t('fpStepDone') : '';
    });
    Object.entries(errorRenders).forEach(([id, render]) => { $(id).textContent = render(); });
  }
  new MutationObserver(renderDynamicText).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  renderDynamicText();
})();
