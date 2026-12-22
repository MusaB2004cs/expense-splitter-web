/* ==========================================================================
   قطّة / Gatta — group tools
   --------------------------------------------------------------------------
   Two extra tabs on the group page, built on app.js (loaded before this
   deferred script): TABS / ASYNC_TABS, api.*, state, t(), handleSubmit(),
   openModal(), withButtonLoading(), loadGroup()…

     «فكّنا من الحيرة»  the raffle wheel first (wheel.js, a list per group), then
                         the group's polls: vote, add options, close, «قرّع لنا»
                         draw among tied options, turn the winner into an expense.
     «مين بيجيب وش؟»    shared checklist: «عليّ» to claim, «مو عليّ» to drop,
                         «أضفه للقطّة» logs it as an expense paid by you.

   Expenses are created by the API through the normal expense endpoint logic,
   so the equal split is exactly the same; afterwards the group reloads.
   ========================================================================== */
(() => {
  'use strict';

  if (typeof TABS === 'undefined' || typeof ASYNC_TABS === 'undefined' ||
      typeof api === 'undefined' || typeof api.getPolls !== 'function') return;
  const content = $('group-detail-content');
  if (!content || !$('modal-new-poll')) return;

  const MAX_POLL_OPTIONS = 20;   // same limit as the API
  const ICON_TRASH = Gatta.icon('trash', 20);
  const ICON_DICE = Gatta.icon('dice', 16);
  const ICON_X = Gatta.icon('x', 16);

  let animateRows = true;      // entrance animation on first render only, not after every tap
  let pendingExpense = null;   // { kind: 'poll' | 'item', id, what }
  let customPollSubmit = null; // hub.js (guest mode) saves new polls / items locally instead of via the API
  let customItemSubmit = null;

  /* ---------- Helpers ---------- */

  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMe = (id) => state.currentUser && sameId(id, state.currentUser.id);
  const sameGroup = (groupId) => sameId(state.currentGroupId, groupId);
  const rowAttrs = (cls, i) => animatedAttrs(cls, animateRows ? i : -1);
  const listJoin = (names) => names.join(state.lang === 'ar' ? '، ' : ', ');
  const members = () => (state.currentGroupData && state.currentGroupData.members) || [];

  /** key_zero / _one / _two / _few / _other for n, by the current language's plural rules */
  function plural(base, n) {
    let category = 'other';
    try { category = new Intl.PluralRules(state.lang).select(n); } catch (_) { /* very old browser */ }
    if (n === 0 && hasTranslation(`${base}_zero`)) category = 'zero'; // "no votes yet" in English too
    const key = `${base}_${category}`;
    return t(hasTranslation(key) ? key : `${base}_other`, { n });
  }

  function normalizePoll(p) {
    return {
      id: p.id,
      title: p.title ?? '',
      createdBy: normalizeUser(p.created_by),
      closed: !!p.closed,
      winnerId: p.winner_option_id ?? null,
      byDraw: !!p.decided_by_draw,
      expenseId: p.expense_id ?? null,
      totalVotes: Number(p.total_votes) || 0,
      tiedIds: Array.isArray(p.tied_option_ids) ? p.tied_option_ids : [],
      myVote: p.my_vote_option_id ?? null,
      canManage: !!p.can_manage,
      options: (p.options || []).map((o) => ({
        id: o.id,
        label: o.label ?? '',
        votes: Number(o.votes) || 0,
        voters: (o.voters || []).map(normalizeUser),
      })),
    };
  }

  function normalizeItem(i) {
    return {
      id: i.id,
      name: i.name ?? '',
      note: i.note ?? '',
      status: i.status || 'open',
      claimedBy: i.claimed_by ? normalizeUser(i.claimed_by) : null,
      expense: i.expense ? { id: i.expense.id, amount: round2(i.expense.amount) } : null,
      canDelete: !!i.can_delete,
    };
  }

  const findCached = (tab, id) => (state.tabCache[tab] || []).find((x) => sameId(x.id, id)) || null;

  function upsert(tab, entry, { prepend = false } = {}) {
    const list = state.tabCache[tab];
    if (!list) return; // not loaded yet: the next render fetches it fresh
    const index = list.findIndex((x) => sameId(x.id, entry.id));
    if (index >= 0) list[index] = entry;
    else if (prepend) list.unshift(entry);
    else list.push(entry);
  }

  function removeCached(tab, id) {
    const list = state.tabCache[tab];
    if (list) state.tabCache[tab] = list.filter((x) => !sameId(x.id, id));
  }

  /**
   * Re-renders the tab from the cache. Focus goes to `focusTarget` when given (the control that
   * makes sense next), otherwise back to the same control if it still exists — never lost to <body>.
   */
  function rerender(tab, focusTarget) {
    if (state.currentTab !== tab || !$('tab-panel')) return;
    const active = document.activeElement;
    const hadFocus = active && content.contains(active);
    const selector = hadFocus && active.dataset && active.dataset.action ? focusSelector(active.dataset) : null;
    animateRows = false;
    try {
      if (state.tabCache[tab]) renderTabPanel();
    } finally {
      animateRows = true;
    }
    const target = (focusTarget && content.querySelector(focusTarget)) || (selector && content.querySelector(selector));
    if (target && (hadFocus || focusTarget)) target.focus({ preventScroll: true });
  }

  function focusSelector(d) {
    let s = `[data-action="${d.action}"]`;
    if (d.pollId) s += `[data-poll-id="${d.pollId}"]`;
    if (d.itemId) s += `[data-item-id="${d.itemId}"]`;
    if (d.optionId) s += `[data-option-id="${d.optionId}"]`;
    return s;
  }

  /** Forget a tab's data and fetch it again (used after a conflict with someone else's change). */
  function refetch(tab) {
    delete state.tabCache[tab];
    if (state.currentTab === tab && $('tab-panel')) renderTabPanel();
  }

  function reportError(err, tab) {
    if (err.message === 'errSession') return;
    showToast(t(errorKey(err)), 'error');
    if ([403, 404, 409, 422].includes(err.status)) refetch(tab);
  }

  /* The tab opens on the raffle wheel (wheel.js); the group's polls are behind «التصويت» */
  const wheel = () => window.GattaWheel || null;
  const onWheel = () => !!wheel() && wheel().mode === 'wheel';

  function renderPollsTab(polls) {
    const w = wheel();
    if (!w) return renderPolls(polls);
    const id = 'g' + String(state.currentGroupId).replace(/[^\w-]/g, '');
    const body = onWheel()
      ? w.render({ key: id, heading: 'h3', names: () => members().map(localizedName) })
      : renderPolls(polls);
    return w.modeTabs(id, polls.filter((p) => !p.closed).length) + w.panel(id, body);
  }

  function switchMode(mode) {
    const w = wheel();
    if (!w) return;
    w.mode = mode;
    rerender('polls', `[data-action="poll-mode"][data-mode="${w.mode}"]`);
  }

  /** Runs `task` with the button's loading state; ignores taps while it's busy. */
  function run(btn, task) {
    if (!btn || btn.disabled || btn.getAttribute('aria-busy') === 'true') return undefined;
    return withButtonLoading(btn, task);
  }

  const headerButton = (action, labelKey) =>
    `<button type="button" class="btn btn-primary btn-sm" data-action="${action}">${ICONS.plus}<span>${t(labelKey)}</span></button>`;

  /** `name`: what gets deleted, so the buttons of a list don't all read the same. */
  const deleteButton = (action, idAttr, id, name) =>
    `<button type="button" class="gt-icon-btn" data-action="${action}" ${idAttr}="${escapeHtml(id)}" aria-label="${escapeHtml(`${t('deleteLabel')}: ${isolate(name)}`)}" title="${escapeHtml(t('deleteLabel'))}">${ICON_TRASH}</button>`;

  /* ==========================================================================
     «فكّنا من الحيرة» — polls
     ========================================================================== */

  /** `heading`: h3 under a group's tab title; the visitors' page has no heading in between, so hub.js asks for h2. */
  function renderPolls(polls, heading = 'h3') {
    if (!polls.length) return renderEmptyState('noPollsTitle', 'noPollsDesc');
    const sorted = [...polls].sort((a, b) => (a.closed - b.closed) || (Number(b.id) - Number(a.id))); // open first, newest first
    return `<div class="gt-list">${sorted.map((p, i) => renderPoll(p, i, heading)).join('')}</div>`;
  }

  function renderPoll(p, i, heading) {
    const winner = p.options.find((o) => sameId(o.id, p.winnerId)) || null;
    const votes = `<span class="nowrap">${escapeHtml(plural('pollVotes', p.totalVotes))}</span>`;
    const meta = factsHtml(!p.local && escapeHtml(t('pollByName', { name: isolate(localizedName(p.createdBy)) })), votes);
    const badge = p.closed
      ? `<span class="badge badge-zero">${t('pollClosedBadge')}</span>`
      : `<span class="badge badge-positive">${t('pollOpenBadge')}</span>`;

    let note = '';
    if (!p.closed) note = `<p class="field-hint">${t(p.local ? 'localPollHint' : 'pollVoteHint')}</p>`;
    else if (!winner) note = `<p class="gt-note">${t(p.totalVotes ? 'pollTieNote' : 'pollNoVotesNote')}</p>`;

    const winnerLine = winner ? `
      <div class="gt-winner">
        <span>${escapeHtml(t('pollWinner', { label: isolate(winner.label) }))}</span>
        ${p.byDraw ? `<span class="badge badge-creator">${t('byDrawBadge')}</span>` : ''}
        ${p.expenseId ? `<span class="badge badge-positive">${t('loggedBadge')}</span>` : ''}
      </div>` : '';

    const actions = [];
    if (!p.closed && p.canManage) {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="poll-close" data-poll-id="${escapeHtml(p.id)}">${t('closePollBtn')}</button>`);
    }
    if (!winner && p.tiedIds.length && p.canManage) {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="poll-draw" data-poll-id="${escapeHtml(p.id)}">${ICON_DICE}<span>${t('drawBtn')}</span></button>`);
    }
    if (!p.closed && p.local && p.canUndo) {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="poll-undo" data-poll-id="${escapeHtml(p.id)}">${t('undoVoteBtn')}</button>`);
    }
    if (winner && !p.expenseId && !p.local) {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="poll-expense" data-poll-id="${escapeHtml(p.id)}">${t('toExpenseBtn')}</button>`);
    }

    const addOption = !p.closed && p.options.length < MAX_POLL_OPTIONS ? `
      <form class="gt-add-option" data-poll-id="${escapeHtml(p.id)}" novalidate>
        <input type="text" class="gt-input" maxlength="80" autocomplete="off" placeholder="${escapeHtml(t('phNewOption'))}" aria-label="${escapeHtml(t('addOptionBtn'))}">
        <button type="submit" class="btn btn-ghost btn-sm">${ICONS.plus}<span>${t('addOptionBtn')}</span></button>
      </form>` : '';

    return `
      <article ${rowAttrs('panel-card gt-poll', i)} data-poll-card="${escapeHtml(p.id)}" aria-labelledby="gt-poll-title-${escapeHtml(p.id)}">
        <header class="gt-poll-head">
          <div class="gt-poll-heading">
            <${heading} class="gt-poll-title" id="gt-poll-title-${escapeHtml(p.id)}">${bdi(p.title)}</${heading}>
            <p class="list-row-sub">${meta}</p>
          </div>
          ${badge}
          ${p.canManage ? deleteButton('poll-delete', 'data-poll-id', p.id, p.title) : ''}
        </header>
        <div class="gt-options" role="group" aria-labelledby="gt-poll-title-${escapeHtml(p.id)}">
          ${p.options.map((o) => renderOption(p, o)).join('')}
        </div>
        ${note}${winnerLine}
        ${actions.length ? `<div class="gt-actions">${actions.join('')}</div>` : ''}
        ${addOption}
      </article>`;
  }

  function renderOption(p, o) {
    const mine = sameId(p.myVote, o.id);
    const won = sameId(p.winnerId, o.id);
    const ratio = p.totalVotes ? o.votes / p.totalVotes : 0;
    const voters = o.voters.length ? `<span class="gt-voters">${escapeHtml(listJoin(o.voters.map(localizedName)))}</span>` : '';
    const cls = `gt-option${mine ? ' is-mine' : ''}${won ? ' is-winner' : ''}`;
    const inner = `
      <span class="gt-option-bar" style="transform:scaleX(${ratio.toFixed(3)})" aria-hidden="true"></span>
      <span class="gt-option-text">
        <span class="gt-option-label">${bdi(o.label)}${mine ? ` <span class="gt-mine">${t('yourVoteTag')}</span>` : ''}</span>
        ${voters}
      </span>
      <span class="gt-option-count"><span aria-hidden="true">${o.votes}</span><span class="gt-sr">${escapeHtml(plural('pollVotes', o.votes))}</span></span>`;
    const ids = `data-poll-id="${escapeHtml(p.id)}" data-option-id="${escapeHtml(o.id)}"`;
    return p.closed
      ? `<div class="${cls}" ${ids}>${inner}</div>`
      : `<button type="button" class="${cls}" data-action="poll-vote" ${ids}${p.local ? '' : ` aria-pressed="${mine}"`}>${inner}</button>`;
  }

  async function vote(btn) {
    const card = btn.closest('.gt-poll');
    if (!card || card.dataset.busy) return;
    card.dataset.busy = 'true';
    card.classList.add('is-busy');
    btn.setAttribute('aria-busy', 'true');
    const groupId = state.currentGroupId;
    try {
      const poll = normalizePoll(await api.pollAction(groupId, btn.dataset.pollId, 'vote', { option_id: Number(btn.dataset.optionId) }));
      if (!sameGroup(groupId)) return;
      upsert('polls', poll);
      rerender('polls');
    } catch (err) {
      if (sameGroup(groupId)) reportError(err, 'polls');
    } finally {
      if (document.contains(card)) {
        delete card.dataset.busy;
        card.classList.remove('is-busy');
        btn.removeAttribute('aria-busy');
      }
    }
  }

  function closePoll(btn) {
    const groupId = state.currentGroupId;
    const pollId = btn.dataset.pollId;
    return run(btn, async () => {
      try {
        const poll = normalizePoll(await api.pollAction(groupId, pollId, 'close'));
        if (!sameGroup(groupId)) return;
        upsert('polls', poll);
        rerender('polls', `[data-poll-card="${pollId}"] .gt-actions button`);
        showToast(t('toastPollClosed'), 'success');
      } catch (err) {
        if (sameGroup(groupId)) reportError(err, 'polls');
      }
    });
  }

  /** «قرّع لنا»: the server picks; a short highlight shuffle over the tied options reveals it. */
  function drawPoll(btn) {
    const groupId = state.currentGroupId;
    const pollId = btn.dataset.pollId;
    const card = btn.closest('.gt-poll');
    const before = findCached('polls', pollId);
    return run(btn, async () => {
      let poll;
      try {
        poll = normalizePoll(await api.pollAction(groupId, pollId, 'draw'));
      } catch (err) {
        if (sameGroup(groupId)) reportError(err, 'polls');
        return;
      }
      if (!sameGroup(groupId)) return;
      await shuffle(card, before ? before.tiedIds : [], poll.winnerId);
      upsert('polls', poll);
      rerender('polls', `[data-poll-card="${pollId}"] .gt-actions button`);
      const winner = poll.options.find((o) => sameId(o.id, poll.winnerId));
      if (winner) showToast(t('toastDrawResult', { label: isolate(winner.label) }), 'success', true);
    });
  }

  function shuffle(card, ids, winnerId) {
    if (!card || reducedMotion()) return Promise.resolve();
    const els = ids.map((id) => card.querySelector(`.gt-option[data-option-id="${id}"]`)).filter(Boolean);
    if (els.length < 2) return Promise.resolve();
    const winnerIndex = Math.max(0, els.findIndex((el) => sameId(el.dataset.optionId, winnerId)));
    const lastStep = els.length * 2 + winnerIndex;
    return new Promise((resolve) => {
      let step = 0;
      const tick = () => {
        els.forEach((el, k) => el.classList.toggle('is-drawing', k === step % els.length));
        if (step >= lastStep) {
          setTimeout(resolve, 380);
          return;
        }
        step += 1;
        setTimeout(tick, 70 + step * 14); // slows down like a wheel settling
      };
      tick();
    });
  }

  function deletePoll(btn) {
    if (!window.confirm(t('confirmDeletePoll'))) return undefined;
    const groupId = state.currentGroupId;
    const pollId = btn.dataset.pollId;
    return run(btn, async () => {
      try {
        await api.deletePoll(groupId, pollId);
        if (!sameGroup(groupId)) return;
        removeCached('polls', pollId);
        rerender('polls', '[data-action="poll-new"]');
        showToast(t('toastPollDeleted'), 'success');
      } catch (err) {
        if (sameGroup(groupId)) reportError(err, 'polls');
      }
    });
  }

  /* Inline "add option" under an open poll */
  async function addOption(form) {
    if (form.dataset.busy) return;
    const input = form.querySelector('input');
    const label = input.value.trim();
    const pollId = form.dataset.pollId;
    const poll = findCached('polls', pollId);
    const fail = (key) => {
      input.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      showToast(t(key), 'error');
    };
    if (!label) return fail('errOptionRequired');
    if (poll && poll.options.some((o) => o.label.trim().toLocaleLowerCase() === label.toLocaleLowerCase())) return fail('errOptionExists');

    form.dataset.busy = 'true';
    const groupId = state.currentGroupId;
    try {
      await withButtonLoading(form.querySelector('[type="submit"]'), async () => {
        const updated = normalizePoll(await api.pollAction(groupId, pollId, 'options', { label }));
        if (!sameGroup(groupId)) return;
        upsert('polls', updated);
        rerender('polls', `[data-poll-card="${pollId}"] .gt-add-option input`);
        showToast(t('toastOptionAdded'), 'success');
      });
    } catch (err) {
      if (!sameGroup(groupId) || err.message === 'errSession') return;
      if (err.message === 'errOptionExists') fail('errOptionExists');
      else reportError(err, 'polls');
    } finally {
      delete form.dataset.busy;
    }
  }

  /* ---- New poll modal: title + a growing list of option inputs ---- */
  const optionInputs = () => [...$('poll-option-inputs').querySelectorAll('input')];

  function renderOptionRows(values, focusIndex = -1) {
    const canRemove = values.length > 2;
    $('poll-option-inputs').innerHTML = values.map((value, i) => {
      const n = i + 1;
      const label = escapeHtml(t('phPollOption', { n }));
      return `
        <div class="gt-option-input">
          <input type="text" id="poll-option-${n}" maxlength="80" autocomplete="off" value="${escapeHtml(value)}" placeholder="${label}" aria-label="${label}">
          ${canRemove ? `<button type="button" class="gt-icon-btn" data-remove-option="${i}" aria-label="${escapeHtml(t('removeOptionLabel'))}">${ICON_X}</button>` : ''}
        </div>`;
    }).join('');
    $('btn-poll-add-row').hidden = values.length >= MAX_POLL_OPTIONS;
    if (focusIndex >= 0) {
      const inputs = optionInputs();
      const target = inputs[Math.min(focusIndex, inputs.length - 1)];
      if (target) target.focus();
    }
  }

  /** handler(title, labels) saves somewhere else (guest mode); without one the poll goes to the current group. */
  function openNewPoll(handler = null) {
    customPollSubmit = handler;
    renderOptionRows(['', '']);
    openModal('modal-new-poll');
  }

  /** handler(name, note, who) as above; withWho shows the guest-only "who's bringing it" field. */
  function openAddItem(handler = null, { withWho = false } = {}) {
    customItemSubmit = handler;
    $('item-who-field').hidden = !withWho;
    openModal('modal-add-item');
  }

  $('btn-poll-add-row').addEventListener('click', () => {
    const values = optionInputs().map((el) => el.value);
    if (values.length >= MAX_POLL_OPTIONS) return;
    renderOptionRows([...values, ''], values.length);
  });

  $('poll-option-inputs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-option]');
    if (!btn) return;
    const index = Number(btn.dataset.removeOption);
    const values = optionInputs().map((el) => el.value).filter((_, i) => i !== index);
    renderOptionRows(values, index);
  });

  handleSubmit('form-new-poll', 'new-poll-error', async () => {
    const title = $('poll-title').value.trim();
    assertValid(title, 'errPollTitleRequired', 'poll-title');
    const inputs = optionInputs();
    const filled = inputs.filter((el) => el.value.trim());
    assertValid(filled.length >= 2, 'errPollOptionsMin', ...inputs.filter((el) => !el.value.trim()).map((el) => el.id));
    const seen = new Set();
    const dupes = filled.filter((el) => {
      const key = el.value.trim().toLocaleLowerCase();
      if (seen.has(key)) return true;
      seen.add(key);
      return false;
    });
    assertValid(!dupes.length, 'errPollOptionDuplicate', ...dupes.map((el) => el.id));
    if (customPollSubmit) {
      await customPollSubmit(title, filled.map((el) => el.value.trim()));
      closeModal('modal-new-poll');
      return;
    }

    const groupId = state.currentGroupId;
    const poll = normalizePoll(await api.createPoll(groupId, title, filled.map((el) => el.value.trim())));
    closeModal('modal-new-poll');
    showToast(t('toastPollCreated'), 'success');
    if (!sameGroup(groupId)) return;
    upsert('polls', poll, { prepend: true });
    if (state.currentTab === 'polls') {
      rerender('polls', `[data-poll-card="${poll.id}"] .gt-option`);
      if (!state.tabCache.polls) renderTabPanel();
    }
  }, 'errPollOptionsMin');

  /* ==========================================================================
     «مين بيجيب وش؟» — checklist
     ========================================================================== */

  function renderChecklist(items) {
    if (!items.length) return renderEmptyState('noItemsTitle', 'noItemsDesc');
    const bought = (it) => (it.status === 'bought' ? 1 : 0);
    const sorted = [...items].sort((a, b) => (bought(a) - bought(b)) || (Number(a.id) - Number(b.id)));
    return `<div class="panel-card">${sorted.map(renderItem).join('')}</div>`;
  }

  function renderItem(it, i) {
    const claimer = it.claimedBy;
    const claimerName = claimer ? localizedName(claimer) : '';
    const mine = it.local ? !!it.mine : claimer && isMe(claimer.id);
    const id = escapeHtml(it.id);

    let status;
    if (it.local && it.status === 'bought') status = mine ? t('itemDoneYou') : claimer ? t('itemDoneBy', { name: isolate(claimerName) }) : t('itemDoneAnon');
    else if (it.status === 'bought') status = t('itemBought', { name: isolate(claimerName), amount: fmtAmount(it.expense ? it.expense.amount : 0) });
    else if (it.status === 'claimed') status = mine ? t('itemClaimedYou') : t('itemClaimed', { name: isolate(claimerName) });
    else status = t('itemOpen');

    const actions = [];
    if (it.local && it.status === 'claimed') {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="item-done" data-item-id="${id}">${t('markDoneBtn')}</button>`);
      if (mine) actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="item-unclaim" data-item-id="${id}">${t('unclaimBtn')}</button>`);
    } else if (it.local && it.status === 'bought') {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="item-undone" data-item-id="${id}">${t('undoDoneBtn')}</button>`);
    } else if (it.status === 'open') {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="item-claim" data-item-id="${id}">${t('claimBtn')}</button>`);
    } else if (it.status === 'claimed' && mine) {
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="item-expense" data-item-id="${id}">${t('addToGattaBtn')}</button>`);
      actions.push(`<button type="button" class="btn btn-ghost btn-sm" data-action="item-unclaim" data-item-id="${id}">${t('unclaimBtn')}</button>`);
    }
    if (it.canDelete) actions.push(deleteButton('item-delete', 'data-item-id', it.id, it.name));

    return `
      <div ${rowAttrs(`list-row gt-item gt-item-${it.status}`, i)} data-item-row="${id}">
        <div class="list-row-main">
          ${claimer || mine ? renderAvatar(claimer ? claimerName : t('youWord'), mine) : '<span class="gt-avatar-empty" aria-hidden="true"></span>'}
          <div class="list-row-text">
            <div class="list-row-name">${bdi(it.name)}</div>
            ${it.note ? `<div class="list-row-sub">${bdi(it.note)}</div>` : ''}
            <div class="gt-status gt-status-${it.status}">${escapeHtml(status)}</div>
          </div>
        </div>
        ${actions.length ? `<div class="gt-row-actions">${actions.join('')}</div>` : ''}
      </div>`;
  }

  function itemStep(btn, method, toastKey) {
    const groupId = state.currentGroupId;
    const itemId = btn.dataset.itemId;
    return run(btn, async () => {
      try {
        const item = normalizeItem(await api.checklistAction(groupId, itemId, method, 'claim'));
        if (!sameGroup(groupId)) return;
        upsert('checklist', item);
        rerender('checklist', `[data-item-row="${itemId}"] button`);
        showToast(t(toastKey), 'success');
      } catch (err) {
        if (sameGroup(groupId)) reportError(err, 'checklist');
      }
    });
  }

  function deleteItem(btn) {
    const itemId = btn.dataset.itemId;
    const item = findCached('checklist', itemId);
    if (!window.confirm(t('confirmDeleteItem', { name: isolate(item ? item.name : '') }))) return undefined;
    const groupId = state.currentGroupId;
    return run(btn, async () => {
      try {
        await api.deleteChecklistItem(groupId, itemId);
        if (!sameGroup(groupId)) return;
        removeCached('checklist', itemId);
        rerender('checklist', '[data-action="item-new"]');
        showToast(t('toastItemDeleted'), 'success');
      } catch (err) {
        if (sameGroup(groupId)) reportError(err, 'checklist');
      }
    });
  }

  handleSubmit('form-add-item', 'add-item-error', async () => {
    const name = $('item-name').value.trim();
    const note = $('item-note').value.trim();
    assertValid(name, 'errItemNameRequired', 'item-name');
    if (customItemSubmit) {
      await customItemSubmit(name, note, $('item-who').value.trim());
      closeModal('modal-add-item');
      return;
    }
    const groupId = state.currentGroupId;
    const item = normalizeItem(await api.addChecklistItem(groupId, name, note));
    closeModal('modal-add-item');
    showToast(t('toastItemAdded'), 'success');
    if (!sameGroup(groupId)) return;
    upsert('checklist', item);
    if (state.currentTab === 'checklist') {
      rerender('checklist', `[data-item-row="${item.id}"] button`);
      if (!state.tabCache.checklist) renderTabPanel();
    }
  }, 'errItemNameRequired');

  /* ==========================================================================
     Shared «أضفه للقطّة» modal (poll winner or a bought item)
     ========================================================================== */

  function fillPaidBy(selectedId) {
    const me = state.currentUser.id;
    const selected = selectedId != null && selectedId !== '' ? selectedId : me;
    $('tool-expense-paidby').innerHTML = members()
      .map((m) => `<option value="${escapeHtml(m.id)}"${sameId(m.id, selected) ? ' selected' : ''}>${escapeHtml(localizedName(m))}${sameId(m.id, me) ? ' ' + escapeHtml(t('createdByYouSuffix')) : ''}</option>`)
      .join('');
  }

  function renderWhat() {
    if (!pendingExpense) return;
    const payer = pendingExpense.kind === 'item'
      ? `<span class="gt-expense-payer">${escapeHtml(t('paidByName', { name: isolate(localizedName(state.currentUser)) }))}</span>`
      : '';
    $('tool-expense-what').innerHTML = `<span>${bdi(pendingExpense.what)}</span>${payer}`;
  }

  /** Same live "each member's share" hint as the add-expense modal. */
  function updatePreview() {
    const el = $('tool-expense-share-preview');
    const count = members().length;
    const amount = parseAmount($('tool-expense-amount').value);
    if (!count || !Number.isFinite(amount) || round2(amount) <= 0 || amount > MAX_AMOUNT) {
      el.hidden = true;
      return;
    }
    const cents = toCents(amount);
    const prefix = cents % count === 0 ? '' : '≈ ';
    el.textContent = t('perMemberShare', { amount: prefix + fmtAmount(cents / count / 100) });
    el.hidden = false;
  }
  $('tool-expense-amount').addEventListener('input', updatePreview);

  function openToolExpense(kind, id) {
    const entry = findCached(kind === 'poll' ? 'polls' : 'checklist', id);
    if (!entry) return;
    let what = entry.name;
    if (kind === 'poll') {
      const winner = entry.options.find((o) => sameId(o.id, entry.winnerId));
      if (!winner) return;
      what = `${entry.title} — ${winner.label}`;
    }
    pendingExpense = { kind, id: entry.id, what };
    $('tool-expense-paidby-field').hidden = kind !== 'poll'; // an item is always paid by whoever bought it
    fillPaidBy();
    renderWhat();
    openModal('modal-tool-expense');
  }

  handleSubmit('form-tool-expense', 'tool-expense-error', async () => {
    const pending = pendingExpense;
    if (!pending) return;
    const amount = validateAmount($('tool-expense-amount').value, 'tool-expense-amount');
    const groupId = state.currentGroupId;
    const tab = pending.kind === 'poll' ? 'polls' : 'checklist';
    try {
      if (pending.kind === 'poll') {
        const payer = members().find((m) => sameId(m.id, $('tool-expense-paidby').value));
        assertValid(payer, 'errRequired', 'tool-expense-paidby');
        await api.pollAction(groupId, pending.id, 'expense', { amount, paid_by: payer.id });
      } else {
        await api.checklistAction(groupId, pending.id, 'POST', 'expense', { amount });
      }
    } catch (err) {
      if ([403, 404, 409].includes(err.status) && sameGroup(groupId)) refetch(tab); // someone else changed it
      throw err;
    }
    closeModal('modal-tool-expense');
    pendingExpense = null;
    showToast(t('toastExpenseAdded'), 'success', true);
    state.groups = null;
    if (sameGroup(groupId)) loadGroup(groupId, { silent: true }); // totals, expenses, balances and this tab
  }, 'errInvalidAmount');

  /* Keep the dynamic bits of open modals in the new language (app.js re-renders the page itself) */
  document.querySelectorAll('.lang-toggle').forEach((el) => el.addEventListener('click', () => {
    if (isModalOpen('modal-new-poll')) renderOptionRows(optionInputs().map((input) => input.value));
    if (isModalOpen('modal-tool-expense')) {
      fillPaidBy($('tool-expense-paidby').value);
      renderWhat();
      updatePreview();
    }
  }));

  /* ==========================================================================
     Wiring
     ========================================================================== */

  content.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !content.contains(el)) return undefined;
    switch (el.dataset.action) {
      case 'poll-mode': return switchMode(el.dataset.mode);
      case 'poll-new': return openNewPoll(null);
      case 'poll-vote': return vote(el);
      case 'poll-close': return closePoll(el);
      case 'poll-draw': return drawPoll(el);
      case 'poll-expense': return openToolExpense('poll', el.dataset.pollId);
      case 'poll-delete': return deletePoll(el);
      case 'item-new': return openAddItem(null);
      case 'item-claim': return itemStep(el, 'POST', 'toastClaimed');
      case 'item-unclaim': return itemStep(el, 'DELETE', 'toastUnclaimed');
      case 'item-expense': return openToolExpense('item', el.dataset.itemId);
      case 'item-delete': return deleteItem(el);
      default: return undefined; // app.js handles the rest
    }
  });

  content.addEventListener('submit', (e) => {
    const form = e.target.closest('.gt-add-option');
    if (!form) return;
    e.preventDefault();
    addOption(form);
  });

  TABS.push({ id: 'polls', labelKey: 'tabPolls' }, { id: 'checklist', labelKey: 'tabChecklist' });
  ASYNC_TABS.polls = {
    titleKey: 'tabPolls',
    load: async (groupId) => (await api.getPolls(groupId)).map(normalizePoll),
    render: renderPollsTab,
    action: () => (onWheel() ? '' : headerButton('poll-new', 'newPollBtn')),
  };
  ASYNC_TABS.checklist = {
    titleKey: 'tabChecklist',
    load: async (groupId) => (await api.getChecklist(groupId)).map(normalizeItem),
    render: renderChecklist,
    action: () => headerButton('item-new', 'addItemBtn'),
  };

  // Shared with hub.js, which shows the same poll / checklist UI for guests from localStorage
  /** Runs a render without the entrance animation (re-render after a tap). */
  function quiet(render) {
    animateRows = false;
    try { return render(); } finally { animateRows = true; }
  }
  window.GroupTools = Object.freeze({ renderPolls, renderChecklist, shuffle, openNewPoll, openAddItem, plural, quiet });

  // A restored #/group/… page may already be on screen: redraw it with the new tabs
  if (state.currentGroupData) renderGroupDetail();
})();
