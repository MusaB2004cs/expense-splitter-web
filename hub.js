/* ==========================================================================
   قطّة / Gatta — home hub & personal tools
   --------------------------------------------------------------------------
   The four tools, reachable straight from the home page:
     «فكّنا من الحيرة»          polls        (guest: one-phone tally · signed in: inside a group)
     «مين بيجيب وش؟»           checklist    (guest: local list     · signed in: inside a group)
     «دفتر الذمة»              ledger       (guest: localStorage   · signed in: /me/ledger)
     «مصاريف قطّاتي هالشهر»    budget       (guest: bills saved from the calculator · signed in: the
                                                                      user's share of group expenses, from /me/outings)
   Guests open a tool at #/tools/<id> inside the home view. Signed-in users get the
   same route in the app shell (app.js routes it to TOOL_VIEWS, filled below).

   After signing in, guest data can be moved into the account: ledger and
   budget in one idempotent POST /me/sync (each entry keeps its local id as client_id),
   open polls and unfinished items into a group the user picks, via the group endpoints.

   Built on app.js (api.*, state, t(), handleSubmit(), openModal()…) and group-tools.js
   (window.GroupTools: the poll / checklist renderers and their modals).
   ========================================================================== */
(() => {
  'use strict';

  if (typeof api === 'undefined' || typeof api.getLedger !== 'function' || typeof TOOL_VIEWS === 'undefined') return;
  const homeGrid = $('home-tools-grid');
  const guestView = $('guest-tool-view');
  if (!homeGrid || !guestView || !$('modal-ledger')) return;
  const GT = window.GroupTools || null;

  const TOOL_ORDER = ['polls', 'checklist', 'ledger', 'budget'];
  const svg = (paths) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const TOOLS = {
    polls: { titleKey: 'tabPolls', descKey: 'descPolls', pickKey: 'pickGroupPolls',
      icon: svg('<path d="M4 20V11M10 20V5M16 20v-6M2 20h20"/><path d="M19 4.5l1.2 1.2L22.5 3"/>') },
    checklist: { titleKey: 'tabChecklist', descKey: 'descChecklist', pickKey: 'pickGroupChecklist',
      icon: svg('<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/>') },
    ledger: { titleKey: 'toolLedger', descKey: 'descLedger', subtitleKey: 'ledgerSubtitle',
      icon: svg('<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18M10 8h5M10 12h5M10 16h3"/>') },
    budget: { titleKey: 'toolBudget', descKey: 'descBudget', subtitleKey: 'budgetSubtitle',
      icon: svg('<path d="M20.5 13A8.5 8.5 0 1 1 11 3.5V13z"/><path d="M14.5 3.3A8.5 8.5 0 0 1 20.7 9.5h-6.2z"/>') },
  };
  const ICON_TRASH = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
  const ICON_DEVICE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';

  const isGuest = () => !state.currentUser;
  const isDemo = () => state.currentUser && String(state.currentUser.email || '').toLowerCase() === GUEST_EMAIL;
  const cents = (n) => toCents(n);
  const sumCents = (list) => list.reduce((s, x) => s + cents(x.amount), 0);

  /* ==========================================================================
     Guest store (localStorage)
     ========================================================================== */

  const GUEST_KEY = 'gatta_guest_v1';
  let guestCache = null;

  function guestData() {
    if (guestCache) return guestCache;
    let raw = null;
    try { raw = JSON.parse(storage.get(GUEST_KEY)); } catch (_) { raw = null; }
    const list = (key) => (raw && Array.isArray(raw[key]) ? raw[key] : []);
    const budget = raw && Number.isFinite(Number(raw.budget)) && Number(raw.budget) > 0 ? round2(raw.budget) : null;
    guestCache = { v: 1, ledger: list('ledger'), outings: list('outings'), budget, polls: list('polls'), checklist: list('checklist'), qattat: list('qattat') };
    return guestCache;
  }
  function saveGuest() {
    storage.set(GUEST_KEY, JSON.stringify(guestData()));
  }
  const newId = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const openPolls = (d) => d.polls.filter((p) => !p.closed);
  const pendingItems = (d) => d.checklist.filter((i) => !i.done);
  function guestHasData() {
    const d = guestData();
    return !!(d.ledger.length || d.budget != null || openPolls(d).length || pendingItems(d).length);
  }

  /* Another tab changed the guest data */
  window.addEventListener('storage', (e) => {
    if (e.key !== GUEST_KEY) return;
    guestCache = null;
    if (isGuest()) refreshVisible();
  });

  /* ==========================================================================
     Dates
     ========================================================================== */

  const pad = (n) => String(n).padStart(2, '0');
  const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const todayIso = () => { const d = new Date(); return `${monthKey(d)}-${pad(d.getDate())}`; };
  function prevMonthKey(key) {
    const [y, m] = key.split('-').map(Number);
    return monthKey(new Date(y, m - 2, 1));
  }
  const locale = () => (state.lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US');
  function monthName(key) {
    const [y, m] = key.split('-').map(Number);
    return new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1));
  }
  function dayName(iso) {
    const [y, m, d] = String(iso).split('-').map(Number);
    if (!y || !m || !d) return '';
    return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
  }
  const isIsoDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(v + 'T00:00:00').getTime());

  /* ==========================================================================
     Data access: the same calls for guests (localStorage) and signed-in users (API)
     ========================================================================== */

  let remote = { ledger: null, budget: null }; // signed-in caches; cleared on sign-in / sign-out

  const normLedger = (e) => ({
    id: e.id,
    direction: e.direction === 'i_owe' ? 'i_owe' : 'owed_to_me',
    person: e.person_name ?? e.person ?? '',
    amount: round2(e.amount),
    note: e.note ?? '',
    settled: !!e.settled,
    createdAt: e.created_at ?? e.createdAt ?? null,
  });
  // «مصاريف قطّاتي»: your share of each Qatta (guest: a bill saved from the calculator; signed in: a group this month)
  const normQatta = (q) => ({ id: q.id, title: q.title || '', amount: round2(q.share), total: round2(q.total), people: q.people || 0, date: q.date || '' });
  const normGroupQatta = (g) => ({ id: g.group_id, groupId: g.group_id, title: localizedField(bilingual(g.name)), amount: round2(g.share), expenses: g.expenses || 0 });
  const normTotals = (x) => ({ total: round2(x && x.groups), count: (x && x.qattat) || 0 });

  const ledger = {
    async list() {
      if (isGuest()) return guestData().ledger.map(normLedger);
      if (!remote.ledger) remote.ledger = (await api.getLedger()).map(normLedger);
      return remote.ledger;
    },
    async add(direction, person, amount, note) {
      if (isGuest()) {
        guestData().ledger.unshift({ id: newId(), direction, person, amount, note, settled: false, createdAt: new Date().toISOString() });
        return saveGuest();
      }
      const entry = normLedger(await api.addLedgerEntry(direction, person, amount, note));
      if (remote.ledger) remote.ledger.unshift(entry);
      return undefined;
    },
    async setSettled(id, settled) {
      if (isGuest()) {
        const e = guestData().ledger.find((x) => x.id === id);
        if (e) e.settled = settled;
        return saveGuest();
      }
      const entry = normLedger(await api.setLedgerSettled(id, settled));
      if (remote.ledger) remote.ledger = remote.ledger.map((x) => (sameId(x.id, entry.id) ? entry : x));
      return undefined;
    },
    async remove(id) {
      if (isGuest()) {
        guestData().ledger = guestData().ledger.filter((x) => x.id !== id);
        return saveGuest();
      }
      await api.deleteLedgerEntry(id);
      if (remote.ledger) remote.ledger = remote.ledger.filter((x) => !sameId(x.id, id));
      return undefined;
    },
  };

  /** The guest's month, from the bills saved with «أضفها لقطّاتي» (same shape as the signed-in summary). */
  function guestSummary() {
    const month = monthKey(new Date());
    const d = guestData();
    const inMonth = (key) => d.qattat.map(normQatta).filter((q) => q.date.startsWith(key + '-'));
    const totals = (key) => { const list = inMonth(key); return { total: sumCents(list) / 100, count: list.length }; };
    const entries = inMonth(month).sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
    return { month, budget: d.budget, entries, thisMonth: totals(month), lastMonth: totals(prevMonthKey(month)) };
  }

  const budget = {
    /** { month, budget, entries (one per Qatta), thisMonth: {total, count}, lastMonth } for the current month */
    async summary() {
      const month = monthKey(new Date());
      if (isGuest()) return guestSummary();
      if (!remote.budget || remote.budget.month !== month) {
        const r = await api.getOutings(month, new Date().getTimezoneOffset());
        remote.budget = {
          month,
          budget: r.budget != null ? round2(r.budget) : null,
          entries: ((r.this_month && r.this_month.by_qatta) || []).map(normGroupQatta),
          thisMonth: normTotals(r.this_month),
          lastMonth: normTotals(r.last_month),
        };
      }
      return remote.budget;
    },
    /** Guests: a bill from the calculator (signed-in totals come from the user's groups) */
    add(q) {
      guestData().qattat.unshift({ id: newId(), title: q.title || '', share: q.share, total: q.total, people: q.people, date: todayIso() });
      saveGuest();
    },
    remove(id) {
      guestData().qattat = guestData().qattat.filter((x) => x.id !== id);
      saveGuest();
    },
    async setTarget(amount) {
      if (isGuest()) {
        guestData().budget = amount;
        return saveGuest();
      }
      await api.setBudget(amount);
      if (remote.budget) remote.budget.budget = amount;
      return undefined;
    },
  };

  /* ---- Guest polls: a one-phone tally (each tap = one vote), same rules as the group polls ---- */
  function pollView(p) {
    const options = p.options.map((o) => ({ id: o.id, label: o.label, votes: o.votes || 0, voters: [] }));
    const total = options.reduce((s, o) => s + o.votes, 0);
    const max = Math.max(0, ...options.map((o) => o.votes));
    const top = options.filter((o) => o.votes === max).map((o) => o.id);
    return {
      id: p.id, title: p.title, local: true, createdBy: null, closed: !!p.closed,
      winnerId: p.winnerId || null, byDraw: !!p.byDraw, expenseId: null, totalVotes: total,
      tiedIds: !p.winnerId && top.length > 1 ? top : [],
      myVote: null, canManage: true, canUndo: Array.isArray(p.history) && p.history.length > 0, options,
    };
  }
  const findPoll = (id) => guestData().polls.find((p) => p.id === id);

  /* ---- Guest checklist: «عليّ» = you, or a name typed when adding ---- */
  function itemView(i) {
    const named = i.who && i.who !== 'me';
    return {
      id: i.id, name: i.name, note: i.note || '', local: true, mine: i.who === 'me',
      status: i.done ? 'bought' : i.who ? 'claimed' : 'open',
      claimedBy: named ? { id: null, name: i.who, nameEn: i.who } : null,
      expense: null, canDelete: true,
    };
  }
  const findItem = (id) => guestData().checklist.find((x) => x.id === id);

  /* ==========================================================================
     Cards (home page for guests, dashboard for signed-in users)
     ========================================================================== */

  function guestNote() {
    return `${ICON_DEVICE}<span>${t('guestBannerText')}</span>
      <button type="button" class="hub-link" data-open-auth="login">${t('guestBannerCta')}</button>`;
  }

  /** The line at the foot of a tool's card, as HTML */
  function stat(id) {
    if (!isGuest()) {
      if (id === 'polls' || id === 'checklist') return escapeHtml(t('statPickGroup'));
      if (id === 'ledger') return remote.ledger ? ledgerStat(remote.ledger) : '';
      return remote.budget ? budgetStat(remote.budget) : '';
    }
    const d = guestData();
    if (id === 'polls') return escapeHtml(d.polls.length ? (GT ? GT.plural('statPollsOpen', openPolls(d).length) : '') : t('statEmpty'));
    if (id === 'checklist') {
      if (!d.checklist.length) return escapeHtml(t('statEmpty'));
      const left = pendingItems(d).length;
      return escapeHtml(left ? (GT ? GT.plural('statItemsLeft', left) : '') : t('statAllReady'));
    }
    if (id === 'ledger') return d.ledger.length ? ledgerStat(d.ledger.map(normLedger)) : escapeHtml(t('statEmpty'));
    return d.qattat.length || d.budget != null ? budgetStat(guestSummary()) : escapeHtml(t('statEmpty'));
  }
  /** A translated sentence whose amounts never break between the figure and the currency */
  function withAmounts(key, amounts) {
    const names = Object.keys(amounts);
    let html = escapeHtml(t(key, Object.fromEntries(names.map((name, i) => [name, `\u0001${i}\u0001`]))));
    names.forEach((name, i) => { html = html.split(`\u0001${i}\u0001`).join(`<span class="nowrap">${escapeHtml(fmtAmount(amounts[name]))}</span>`); });
    return html;
  }
  function ledgerStat(entries) {
    const open = entries.filter((e) => !e.settled);
    const owed = sumCents(open.filter((e) => e.direction === 'owed_to_me')) / 100;
    const owe = sumCents(open.filter((e) => e.direction === 'i_owe')) / 100;
    return factsHtml(...withAmounts('statLedger', { owed, owe }).split(' · ')); // «لك … · عليك …»: two facts
  }
  function budgetStat(s) {
    return s.budget != null
      ? withAmounts('statBudgetOf', { amount: s.thisMonth.total, budget: s.budget })
      : withAmounts('statBudget', { amount: s.thisMonth.total });
  }

  function cardsHtml(animate, ids = TOOL_ORDER) {
    return ids.map((id, i) => {
      const tool = TOOLS[id];
      const value = stat(id);
      return `
        <a href="#/tools/${id}" ${animatedAttrs(`hub-card hub-card-${id}`, animate ? i : -1)} data-hub-tool="${id}">
          <span class="hub-card-icon">${tool.icon}</span>
          <span class="hub-card-text">
            <span class="hub-card-title">${t(tool.titleKey)}</span>
            <span class="hub-card-desc">${t(tool.descKey)}</span>
            <span class="hub-card-stat">${value}</span>
          </span>
        </a>`;
    }).join('');
  }

  function renderHomeCards(animate = false) {
    homeGrid.innerHTML = cardsHtml(animate);
    $('home-guest-note').innerHTML = guestNote();
  }

  /* Dashboard: the same cards in two labelled groups (polls + checklist work inside a قطّة,
     the ledger + monthly spending are yours alone) */
  const TOOL_GROUPS = [['toolsGroupShared', ['polls', 'checklist']], ['toolsGroupPersonal', ['ledger', 'budget']]];
  function dashboardCardsHtml() {
    return TOOL_GROUPS.map(([labelKey, ids], g) => `
      <div class="hub-group" role="group" aria-labelledby="hub-group-${g}">
        <h3 class="hub-group-label" id="hub-group-${g}">${t(labelKey)}</h3>
        <div class="hub-grid hub-grid-compact">${cardsHtml(false, ids)}</div>
      </div>`).join('');
  }

  let dashStatsAt = 0;
  function renderDashboardTools({ refresh = false } = {}) {
    if (isGuest()) return;
    $('dashboard-tools').innerHTML = dashboardCardsHtml();
    renderSyncBanner();
    // Stats for the personal tools: from cache, refreshed in the background now and then
    if (!refresh && Date.now() - dashStatsAt < 30000 && remote.ledger && remote.budget) return;
    dashStatsAt = Date.now();
    const user = state.currentUser;
    Promise.allSettled([ledger.list(), budget.summary()]).then(() => {
      // By id: on a page load the profile is fetched meanwhile, and it's a new object
      if (state.currentUser && sameId(state.currentUser.id, user.id) && isDashboardVisible()) $('dashboard-tools').innerHTML = dashboardCardsHtml();
    });
  }

  function renderSyncBanner() {
    const slot = $('dashboard-sync-slot');
    if (!slot) return;
    slot.innerHTML = !isGuest() && !isDemo() && guestHasData()
      ? `<div class="hub-sync-banner" role="status">${ICON_DEVICE}<span>${t('syncBannerText')}</span>
           <button type="button" class="btn btn-primary btn-sm" data-action="hub-sync-open">${t('syncBannerCta')}</button></div>`
      : '';
  }

  /* Card clicks: route without a full hash round-trip (the href still works for new tabs) */
  function onCardClick(e) {
    const card = e.target.closest('[data-hub-tool]');
    if (!card || e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    openTool(card.dataset.hubTool);
  }
  homeGrid.addEventListener('click', onCardClick);
  $('dashboard-tools').addEventListener('click', onCardClick);
  $('dashboard-sync-slot').addEventListener('click', (e) => {
    if (e.target.closest('[data-action="hub-sync-open"]')) openSync();
  });

  function openTool(id) {
    if (!TOOLS[id]) return;
    if (isGuest()) {
      guestFrom = 'hub';
      history.pushState({ tool: id }, '', location.pathname + location.search + '#/tools/' + id);
      guestRoute();
    } else {
      goToTool(id, 'push');
    }
  }

  /* ==========================================================================
     Tool views
     ========================================================================== */

  let current = null;     // { id, container }
  let drawSeq = 0;
  let animate = true;
  let ledgerTab = 'owed_to_me';
  const rows = (cls, i) => animatedAttrs(cls, animate ? i : -1);

  function header(id, actionHtml = '') {
    const tool = TOOLS[id];
    const subtitle = isGuest() || tool.subtitleKey ? t(tool.subtitleKey || tool.descKey) : t(tool.pickKey);
    return `
      <div class="view-header hub-tool-header">
        <div>
          <h1 class="hub-tool-title" tabindex="-1">${t(tool.titleKey)}</h1>
          <p class="view-subtitle">${subtitle}</p>
        </div>
        ${actionHtml}
      </div>
      ${isGuest() ? `<p class="hub-guest-note">${guestNote()}</p>` : ''}`;
  }
  const actionButton = (action, labelKey) =>
    `<button type="button" class="btn btn-primary" data-action="${action}">${ICONS.plus}<span>${t(labelKey)}</span></button>`;
  const deleteButton = (action, id, name) => // the name is in the label, so the buttons of a list don't all read the same
    `<button type="button" class="gt-icon-btn" data-action="${action}" data-entry-id="${escapeHtml(id)}" aria-label="${escapeHtml(`${t('deleteLabel')}: ${isolate(name)}`)}" title="${escapeHtml(t('deleteLabel'))}">${ICON_TRASH}</button>`;

  const VIEWS = {
    polls: {
      needsLoad: () => !isGuest(),
      load: () => (isGuest() ? guestData().polls.map(pollView) : api.getGroupList()),
      draw(data) {
        if (!isGuest()) return groupPicker('polls', data);
        const body = GT ? GT.renderPolls(data, 'h2') : '';
        return header('polls', actionButton('poll-new', 'newPollBtn')) + body;
      },
    },
    checklist: {
      needsLoad: () => !isGuest(),
      load: () => (isGuest() ? guestData().checklist.map(itemView) : api.getGroupList()),
      draw(data) {
        if (!isGuest()) return groupPicker('checklist', data);
        const body = GT ? GT.renderChecklist(data) : '';
        return header('checklist', actionButton('item-new', 'addItemBtn')) + body;
      },
    },
    ledger: {
      needsLoad: () => !isGuest() && !remote.ledger,
      load: () => ledger.list(),
      draw: (entries) => header('ledger', actionButton('ledger-new', 'addLedgerBtn')) + ledgerBody(entries),
    },
    budget: {
      needsLoad: () => !isGuest() && (!remote.budget || remote.budget.month !== monthKey(new Date())),
      load: () => budget.summary(),
      draw: (s) => header('budget', isGuest() ? actionButton('qatta-calc', 'openCalcBtn') : '') + budgetBody(s),
    },
  };

  /**
   * Draws tool `id` into `container`. With `quiet`, keeps the current view while loading and
   * skips the entrance animation (used after a change); focus returns to the same control.
   */
  async function drawTool(id, container, { quiet = false, focus = null } = {}) {
    const view = VIEWS[id];
    if (!view || !container) return;
    const seq = ++drawSeq;
    const sameView = current && current.id === id && current.container === container;
    current = { id, container };
    const active = document.activeElement;
    const keep = quiet && active && container.contains(active) && active.dataset && active.dataset.action ? focusSelector(active.dataset) : null;
    // Opening a tool shows fresh numbers (a group expense may have changed this month's total);
    // the cache only serves redraws after a change made here.
    if (!quiet && !isGuest()) {
      if (id === 'ledger') remote.ledger = null;
      if (id === 'budget') remote.budget = null;
    }
    if (view.needsLoad() && !(quiet && sameView)) container.innerHTML = header(id) + renderSpinner();
    let data;
    try {
      data = await view.load();
    } catch (err) {
      if (seq !== drawSeq || err.message === 'errSession') return;
      if (quiet) showToast(t(errorKey(err)), 'error');
      else container.innerHTML = header(id) + renderErrorState('hub-retry', err);
      return;
    }
    if (seq !== drawSeq) return;
    animate = !quiet;
    try {
      container.innerHTML = quiet && GT ? GT.quiet(() => view.draw(data)) : view.draw(data);
    } finally {
      animate = true;
    }
    const target = (focus && container.querySelector(focus)) || (keep && container.querySelector(keep));
    if (target) target.focus({ preventScroll: true });
    else if (!quiet) {
      const title = container.querySelector('.hub-tool-title');
      if (title) title.focus({ preventScroll: true });
    }
  }
  function focusSelector(d) {
    let s = `[data-action="${d.action}"]`;
    ['pollId', 'itemId', 'optionId', 'entryId', 'dir'].forEach((k) => {
      if (d[k]) s += `[data-${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}="${d[k]}"]`;
    });
    return s;
  }
  const redraw = (opts = {}) => (current ? drawTool(current.id, current.container, { quiet: true, ...opts }) : undefined);

  /* ---- «دفتر الذمة» ---- */
  function ledgerBody(entries) {
    const tabs = [['owed_to_me', 'ledgerOwedToMe'], ['i_owe', 'ledgerIOwe']].map(([dir, key]) => {
      const on = ledgerTab === dir;
      return `<button type="button" class="auth-tab${on ? ' active' : ''}" role="tab" id="ledger-tab-${dir}" aria-selected="${on}" tabindex="${on ? 0 : -1}" aria-controls="ledger-panel" data-action="ledger-tab" data-dir="${dir}">${t(key)}</button>`;
    }).join('');
    const mine = entries.filter((e) => e.direction === ledgerTab)
      .sort((a, b) => (a.settled - b.settled) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const left = sumCents(mine.filter((e) => !e.settled)) / 100;
    const owed = ledgerTab === 'owed_to_me';
    const summary = mine.length
      ? `<p class="hub-ledger-summary ${owed ? 'balance-positive' : 'balance-negative'}">${escapeHtml(t(owed ? 'ledgerRemainingOwed' : 'ledgerRemainingOwe', { amount: fmtAmount(left) }))}</p>`
      : '';
    const list = mine.length
      ? `<div class="panel-card ledger-book">${mine.map(ledgerRow).join('')}</div>`
      : renderEmptyState(owed ? 'noLedgerOwedTitle' : 'noLedgerOweTitle', owed ? 'noLedgerOwedDesc' : 'noLedgerOweDesc');
    return `
      <div class="auth-tabs hub-tabs" role="tablist">${tabs}</div>
      <div id="ledger-panel" role="tabpanel" aria-labelledby="ledger-tab-${ledgerTab}">${summary}${list}</div>`;
  }

  function ledgerRow(e, i) {
    const date = e.createdAt ? fmtDate(e.createdAt) : '';
    const sub = factsHtml(e.note && bdi(e.note), date && `<span class="nowrap">${escapeHtml(date)}</span>`);
    return `
      <div ${rows(`list-row hub-row${e.settled ? ' is-settled' : ''}`, i)}>
        <div class="list-row-main">
          ${renderAvatar(e.person, false)}
          <div class="list-row-text">
            <div class="list-row-name">${bdi(e.person)}</div>
            ${sub ? `<div class="list-row-sub">${sub}</div>` : ''}
          </div>
        </div>
        <div class="hub-row-end">
          <span class="expense-row-amount">${fmtAmount(e.amount)}</span>
          <span class="hub-row-actions">
            <button type="button" class="hub-status${e.settled ? ' is-settled' : ''}" data-action="ledger-toggle" data-entry-id="${escapeHtml(e.id)}"
              data-settled="${e.settled}" aria-label="${escapeHtml(t(e.settled ? 'markPendingLabel' : 'markSettledLabel', { name: isolate(e.person) }))}">${t(e.settled ? 'ledgerSettled' : 'ledgerPending')}</button>
            ${deleteButton('ledger-delete', e.id, e.person)}
          </span>
        </div>
      </div>`;
  }

  /* ---- «مصاريف طلعاتي هالشهر» ---- */
  function budgetBody(s) {
    const total = s.thisMonth.total;
    const last = s.lastMonth.total;
    let target;
    if (s.budget != null) {
      const ratio = s.budget > 0 ? total / s.budget : 0;
      const over = cents(total) > cents(s.budget);
      const diff = Math.abs(cents(s.budget) - cents(total)) / 100;
      const pct = Math.min(100, Math.round(ratio * 100));
      const level = over ? ' is-over' : ratio >= 0.8 ? ' is-near' : '';
      target = `
        <div class="hub-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${escapeHtml(t('budgetTargetOf', { amount: fmtAmount(s.budget) }))}">
          <span class="hub-progress-fill${level}" style="transform:scaleX(${Math.min(1, ratio).toFixed(3)})"></span>
        </div>
        <div class="hub-budget-row">
          <span>${escapeHtml(t('budgetTargetOf', { amount: fmtAmount(s.budget) }))}</span>
          <span class="${over ? 'balance-negative' : 'balance-positive'}">${escapeHtml(t(over ? 'budgetOver' : 'budgetLeft', { amount: fmtAmount(diff) }))}</span>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-action="budget-edit">${t('editBudgetBtn')}</button>`;
    } else {
      target = `
        <p class="hub-muted">${t('budgetNone')}</p>
        <button type="button" class="btn btn-ghost btn-sm" data-action="budget-edit">${t('setBudgetBtn')}</button>`;
    }

    let compare;
    const delta = cents(total) - cents(last);
    if (cents(last) === 0) compare = `<span class="hub-muted">${t('compareNoLast')}</span>`;
    else if (delta === 0) compare = `<span>${t('compareSame')}</span>`;
    else {
      const less = delta < 0;
      compare = `<span class="${less ? 'balance-positive' : 'hub-warn'}">${escapeHtml(t(less ? 'compareLess' : 'compareMore', { amount: fmtAmount(Math.abs(delta) / 100) }))}</span>`;
    }

    const guest = isGuest();
    const list = s.entries.length
      ? `<div class="receipt receipt-list">${s.entries.map((q, i) => (guest ? guestQattaRow(q, i) : groupQattaRow(q, i))).join('')}</div>`
      : renderEmptyState('noQattatTitle', guest ? 'noQattatDescGuest' : 'noQattatDesc');

    return `
      <div class="panel-card ink-surface hub-budget-card">
        <p class="hub-budget-label">${factsHtml(t('budgetSpentLabel'), `<span class="nowrap">${escapeHtml(monthName(s.month))}</span>`)}</p>
        <p class="hub-budget-total">${amountHtml(total)}</p>
        <p class="hub-muted">${escapeHtml(GT ? GT.plural('budgetQattatCount', s.thisMonth.count) : '')}</p>
        <div class="hub-budget-target">${target}</div>
        <div class="hub-budget-compare">
          ${compare}
          ${cents(last) ? `<span class="hub-muted nowrap">${escapeHtml(t('lastMonthLabel', { amount: fmtAmount(last) }))}</span>` : ''}
        </div>
      </div>
      <div class="tab-panel-header hub-list-header"><h2>${escapeHtml(t('qattatListTitle', { month: monthName(s.month) }))}</h2></div>
      ${list}`;
  }

  /* A bill saved from the calculator (guest) */
  function guestQattaRow(q, i) {
    const sub = factsHtml(escapeHtml(t('qattaOfTotal', { total: fmtAmount(q.total) })), `<span class="nowrap">${escapeHtml(dayName(q.date))}</span>`);
    const title = q.title || t('qattaDefaultTitle', { n: q.people });
    return `
      <div ${rows('list-row hub-row', i)}>
        <div class="list-row-main">
          <div class="list-row-text">
            <div class="list-row-name">${bdi(title)}</div>
            <div class="list-row-sub">${sub}</div>
          </div>
        </div>
        <div class="hub-row-end">
          <span class="expense-row-amount">${fmtAmount(q.amount)}</span>
          ${deleteButton('qatta-delete', q.id, title)}
        </div>
      </div>`;
  }
  /* One of the user's groups this month (signed in): opens the group */
  function groupQattaRow(q, i) {
    return `
      <button type="button" ${rows('list-row hub-row hub-qatta-row', i)} data-action="hub-open-group" data-group-id="${escapeHtml(q.groupId)}">
        <span class="list-row-main">
          ${renderAvatar(q.title, false)}
          <span class="list-row-text">
            <span class="list-row-name">${bdi(q.title)}</span>
            <span class="list-row-sub">${escapeHtml(GT ? GT.plural('qattaExpenses', q.expenses) : '')}</span>
          </span>
        </span>
        <span class="hub-row-end"><span class="expense-row-amount">${fmtAmount(q.amount)}</span></span>
      </button>`;
  }

  /* ---- Signed in: polls and the checklist live in a group, so pick one ---- */
  function groupPicker(id, groups) {
    const body = groups.length
      ? `<div class="groups-grid">${groups.map((g, i) => `
          <button type="button" ${rows('group-card hub-pick-card', i)} data-action="hub-open-group" data-group-id="${escapeHtml(g.id)}">
            <span class="group-card-name">${bdi(localizedField(g.name))}</span>
            <span class="group-card-members">${tableArt(g.member_count)}<span>${countLabel('memberCount', g.member_count)}</span></span>
          </button>`).join('')}</div>`
      : renderEmptyState('emptyGroupsTitle', 'emptyGroupsDesc',
        `<button type="button" class="btn btn-primary" data-action="hub-new-group">${ICONS.plus}<span>${t('emptyGroupsCta')}</span></button>`);
    return `
      <div class="view-header hub-tool-header">
        <div>
          <h1 class="hub-tool-title" tabindex="-1">${t(TOOLS[id].titleKey)}</h1>
          <p class="view-subtitle">${t(TOOLS[id].pickKey)}</p>
        </div>
      </div>
      <div class="tab-panel-header"><h2>${t('pickGroupTitle')}</h2></div>
      ${body}`;
  }

  /* ==========================================================================
     Actions inside a tool view
     ========================================================================== */

  /** Runs a change with the button's loading state, then redraws; errors become a toast. */
  async function change(btn, task, { toast, focus } = {}) {
    // The loading state disables the button (which drops focus), so name the control to come back to
    const back = focus || (btn && btn.dataset && btn.dataset.action ? focusSelector(btn.dataset) : null);
    const run = async () => {
      try {
        await task();
      } catch (err) {
        if (err.message !== 'errSession') showToast(t(errorKey(err)), 'error');
        return;
      }
      await redraw({ focus: back });
      if (toast) showToast(t(toast), 'success');
    };
    if (btn && btn.tagName === 'BUTTON' && !btn.classList.contains('gt-option')) {
      if (btn.disabled || btn.getAttribute('aria-busy') === 'true') return;
      await withButtonLoading(btn, run);
    } else {
      await run();
    }
  }

  function onToolClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el || !e.currentTarget.contains(el)) return;
    const id = el.dataset.entryId;
    const guest = isGuest();
    switch (el.dataset.action) {
      case 'hub-retry': return current && drawTool(current.id, current.container);
      case 'hub-open-group': {
        const tab = current && current.id;
        goToGroup(el.dataset.groupId, 'push');
        if (tab === 'polls' || tab === 'checklist') state.currentTab = tab; // used when the group finishes loading
        return undefined;
      }
      case 'hub-new-group':
        goToDashboard('push');
        return openModal('modal-new-group');

      /* ledger */
      case 'ledger-tab':
        ledgerTab = el.dataset.dir === 'i_owe' ? 'i_owe' : 'owed_to_me';
        return redraw({ focus: `[data-action="ledger-tab"][data-dir="${ledgerTab}"]` });
      case 'ledger-new': return openLedgerModal();
      case 'ledger-toggle': {
        const settled = el.dataset.settled !== 'true';
        return change(el, () => ledger.setSettled(guest ? id : Number(id), settled), { toast: settled ? 'toastLedgerSettled' : 'toastLedgerPending' });
      }
      case 'ledger-delete': {
        const name = el.closest('.list-row').querySelector('.list-row-name').textContent;
        if (!window.confirm(t('confirmDeleteLedger', { name: isolate(name) }))) return undefined;
        return change(el, () => ledger.remove(guest ? id : Number(id)), { toast: 'toastLedgerDeleted', focus: '[data-action="ledger-new"]' });
      }

      /* budget */
      case 'qatta-calc': return goToCalculator();
      case 'budget-edit': return openBudgetModal();
      case 'qatta-delete': {
        const name = el.closest('.list-row').querySelector('.list-row-name').textContent;
        if (!window.confirm(t('confirmDeleteItem', { name: isolate(name) }))) return undefined;
        return change(el, () => budget.remove(id), { toast: 'toastQattaDeleted', focus: '[data-action="qatta-calc"]' });
      }
      default:
        return guest ? onGuestGroupToolAction(el) : undefined;
    }
  }

  /* Guest polls + checklist: same markup and actions as the group tabs, saved locally */
  function onGuestGroupToolAction(el) {
    const pollId = el.dataset.pollId;
    const itemId = el.dataset.itemId;
    const save = () => { saveGuest(); return redraw(); };
    switch (el.dataset.action) {
      case 'poll-new':
        return GT && GT.openNewPoll(async (title, labels) => {
          guestData().polls.unshift({
            id: newId(), title, closed: false, winnerId: null, byDraw: false, history: [],
            options: labels.map((label) => ({ id: newId(), label, votes: 0 })), createdAt: new Date().toISOString(),
          });
          saveGuest();
          showToast(t('toastPollCreated'), 'success');
          await redraw();
          const first = current && current.container.querySelector('.gt-option');
          if (first) first.focus();
        });
      case 'poll-vote': {
        const p = findPoll(pollId);
        const o = p && !p.closed && p.options.find((x) => x.id === el.dataset.optionId);
        if (!o) return undefined;
        o.votes = (o.votes || 0) + 1;
        (p.history = p.history || []).push(o.id);
        return save();
      }
      case 'poll-undo': {
        const p = findPoll(pollId);
        const last = p && !p.closed && p.history && p.history.pop();
        const o = last && p.options.find((x) => x.id === last);
        if (o) o.votes = Math.max(0, (o.votes || 0) - 1);
        return save();
      }
      case 'poll-close': {
        const p = findPoll(pollId);
        if (!p || p.closed) return undefined;
        const view = pollView(p);
        const max = Math.max(...view.options.map((x) => x.votes));
        const leaders = view.options.filter((x) => x.votes === max);
        p.closed = true;
        p.winnerId = leaders.length === 1 ? leaders[0].id : null;
        p.history = [];
        saveGuest();
        showToast(t('toastPollClosed'), 'success');
        return redraw({ focus: `[data-poll-card="${pollId}"] .gt-actions button` });
      }
      case 'poll-draw': {
        const p = findPoll(pollId);
        if (!p || p.winnerId) return undefined;
        const pool = pollView(p).tiedIds;
        const ids = pool.length ? pool : p.options.map((x) => x.id);
        const winnerId = ids[crypto.getRandomValues(new Uint32Array(1))[0] % ids.length];
        Object.assign(p, { closed: true, winnerId, byDraw: true, history: [] });
        saveGuest();
        const card = el.closest('.gt-poll');
        return withButtonLoading(el, async () => {
          if (GT) await GT.shuffle(card, ids, winnerId);
          await redraw({ focus: `[data-poll-card="${pollId}"]` });
          const w = p.options.find((x) => x.id === winnerId);
          showToast(t('toastDrawResult', { label: isolate(w ? w.label : '') }), 'success', true);
        });
      }
      case 'poll-delete': {
        if (!window.confirm(t('confirmDeletePoll'))) return undefined;
        guestData().polls = guestData().polls.filter((p) => p.id !== pollId);
        saveGuest();
        showToast(t('toastPollDeleted'), 'success');
        return redraw({ focus: '[data-action="poll-new"]' });
      }

      case 'item-new':
        return GT && GT.openAddItem(async (name, note, who) => {
          guestData().checklist.push({ id: newId(), name, note, who: who || '', done: false, createdAt: new Date().toISOString() });
          saveGuest();
          showToast(t('toastItemAdded'), 'success');
          await redraw();
        }, { withWho: true });
      case 'item-claim':
      case 'item-unclaim':
      case 'item-done':
      case 'item-undone': {
        const item = findItem(itemId);
        if (!item) return undefined;
        const action = el.dataset.action;
        if (action === 'item-claim') item.who = 'me';
        if (action === 'item-unclaim') item.who = '';
        if (action === 'item-done') item.done = true;
        if (action === 'item-undone') item.done = false;
        saveGuest();
        const toast = { 'item-claim': 'toastClaimed', 'item-unclaim': 'toastUnclaimed', 'item-done': 'toastItemDone' }[action];
        if (toast) showToast(t(toast), 'success');
        return redraw({ focus: `[data-item-row="${itemId}"] button` });
      }
      case 'item-delete': {
        const item = findItem(itemId);
        if (!item || !window.confirm(t('confirmDeleteItem', { name: isolate(item.name) }))) return undefined;
        guestData().checklist = guestData().checklist.filter((x) => x.id !== itemId);
        saveGuest();
        showToast(t('toastItemDeleted'), 'success');
        return redraw({ focus: '[data-action="item-new"]' });
      }
      default: return undefined;
    }
  }

  /* Inline "add option" under a guest poll */
  function onToolSubmit(e) {
    const form = e.target.closest('.gt-add-option');
    if (!form || !isGuest()) return;
    e.preventDefault();
    const input = form.querySelector('input');
    const label = input.value.trim();
    const p = findPoll(form.dataset.pollId);
    const fail = (key) => {
      input.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      showToast(t(key), 'error');
    };
    if (!p || p.closed) return;
    if (!label) return fail('errOptionRequired');
    if (p.options.some((o) => o.label.trim().toLocaleLowerCase() === label.toLocaleLowerCase())) return fail('errOptionExists');
    if (p.options.length >= 20) return fail('errTooManyOptions');
    p.options.push({ id: newId(), label, votes: 0 });
    saveGuest();
    showToast(t('toastOptionAdded'), 'success');
    redraw({ focus: `[data-poll-card="${p.id}"] .gt-add-option input` });
  }

  /* Ledger tabs: arrow keys move between the two */
  function onToolKeydown(e) {
    const tab = e.target.closest('[data-action="ledger-tab"]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    ledgerTab = ledgerTab === 'owed_to_me' ? 'i_owe' : 'owed_to_me';
    if (e.key === 'Home') ledgerTab = 'owed_to_me';
    if (e.key === 'End') ledgerTab = 'i_owe';
    redraw({ focus: `[data-action="ledger-tab"][data-dir="${ledgerTab}"]` });
  }

  [$('guest-tool-content'), $('tool-content')].forEach((el) => {
    el.addEventListener('click', onToolClick);
    el.addEventListener('submit', onToolSubmit);
    el.addEventListener('keydown', onToolKeydown);
  });

  /* ==========================================================================
     Modals: ledger entry, budget
     ========================================================================== */

  function openLedgerModal() {
    openModal('modal-ledger');
    const radio = document.querySelector(`input[name="ledger-direction"][value="${ledgerTab}"]`);
    if (radio) radio.checked = true;
    $('ledger-person').focus();
  }
  handleSubmit('form-ledger', 'ledger-error', async () => {
    const person = $('ledger-person').value.trim();
    assertValid(person, 'errLedgerPersonRequired', 'ledger-person');
    const amount = validateAmount($('ledger-amount').value, 'ledger-amount');
    const note = $('ledger-note').value.trim();
    const checked = document.querySelector('input[name="ledger-direction"]:checked');
    const direction = checked && checked.value === 'i_owe' ? 'i_owe' : 'owed_to_me';
    await ledger.add(direction, person, amount, note);
    closeModal('modal-ledger');
    ledgerTab = direction;
    showToast(t('toastLedgerAdded'), 'success');
    await redraw({ focus: '[data-action="ledger-new"]' });
  }, 'errInvalidAmount');

  /* Guests: back to the home calculator to split a new bill */
  function goToCalculator() {
    guestFrom = null;
    history.pushState(null, '', location.pathname + location.search);
    guestRoute();
    const calc = $('quick-calc');
    if (!calc) return;
    calc.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    const field = $('qc-total');
    if (field && field.offsetParent !== null) field.focus({ preventScroll: true });
  }

  /* «أضفها لقطّاتي» under the calculator result: saves your share of the bill for this month */
  const saveMonthBtn = $('qc-save-month');
  if (saveMonthBtn) saveMonthBtn.addEventListener('click', () => {
    const r = window.QuickCalc && window.QuickCalc.result();
    if (!r || !isGuest()) return;
    budget.add({ share: r.share, total: r.total, people: r.people });
    showToast(t('toastQattaSaved', { amount: fmtAmount(r.share) }), 'success');
    renderHomeCards(false);
  });

  async function openBudgetModal() {
    let s = null;
    try { s = await budget.summary(); } catch (_) { s = null; }
    openModal('modal-budget');
    $('budget-amount').value = s && s.budget != null ? String(s.budget) : '';
    $('btn-budget-clear').hidden = !(s && s.budget != null);
    $('budget-amount').focus();
  }
  handleSubmit('form-budget', 'budget-error', async () => {
    const amount = validateAmount($('budget-amount').value, 'budget-amount');
    await budget.setTarget(amount);
    closeModal('modal-budget');
    showToast(t('toastBudgetSaved'), 'success');
    await redraw({ focus: '[data-action="budget-edit"]' });
  }, 'errInvalidAmount');
  $('btn-budget-clear').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    clearFormError('budget-error');
    try {
      await withButtonLoading(btn, () => budget.setTarget(null));
    } catch (err) {
      if (err.message !== 'errSession') setFormError('budget-error', errorKey(err));
      return;
    }
    closeModal('modal-budget');
    showToast(t('toastBudgetCleared'), 'success');
    await redraw({ focus: '[data-action="budget-edit"]' });
  });

  /* ==========================================================================
     Moving guest data into the account
     ========================================================================== */

  let syncGroups = [];

  async function openSync() {
    if (isGuest() || isDemo() || !guestHasData()) return;
    const d = guestData();
    const polls = openPolls(d).length;
    const items = pendingItems(d).length;
    const lines = [];
    if (d.ledger.length) lines.push(t('syncLedger', { n: d.ledger.length }));
    if (d.budget != null) lines.push(t('syncBudget'));
    if (polls) lines.push(t('syncPolls', { n: polls }));
    if (items) lines.push(t('syncItems', { n: items }));

    const needsGroup = polls + items > 0;
    if (needsGroup) {
      try { syncGroups = await api.getGroupList(); } catch (_) { syncGroups = []; }
    }
    if (isGuest()) return; // signed out while loading
    openModal('modal-sync');
    $('sync-list').innerHTML = lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
    $('sync-group-field').hidden = !needsGroup;
    $('sync-group').innerHTML = syncGroups
      .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(localizedField(g.name))}</option>`)
      .concat(`<option value="new">${escapeHtml(t('syncNewGroupOption'))}</option>`).join('');
    const confirmBtn = $('form-sync').querySelector('[type="submit"]');
    if (confirmBtn) confirmBtn.focus();
  }

  handleSubmit('form-sync', 'sync-error', async () => {
    const d = guestData();
    let failed = false;

    // 1. Ledger + budget: one idempotent request. Bills saved from the calculator stay on this
    //    device: signed in, the month is worked out from the user's real Qattat.
    const payload = {
      ledger: d.ledger.map((e) => ({
        client_id: String(e.id), direction: e.direction === 'i_owe' ? 'i_owe' : 'owed_to_me',
        person_name: String(e.person || '').slice(0, 80), amount: round2(e.amount), note: e.note ? String(e.note).slice(0, 160) : null, settled: !!e.settled,
      })).filter((e) => e.person_name && e.amount > 0),
      outings: [],
      budget: d.budget,
    };
    if (payload.ledger.length || payload.budget != null) {
      await api.syncGuestData(payload); // a failure here stops everything and shows in the form
      d.ledger = [];
      d.budget = null;
      saveGuest();
    }

    // 2. Open polls + unfinished items go into the chosen group (votes stay behind)
    const polls = openPolls(d);
    const items = pendingItems(d);
    if (polls.length || items.length) {
      let groupId = $('sync-group').value;
      if (groupId === 'new' || !groupId) groupId = (await api.createGroup(t('syncNewGroupName'), '')).id;
      for (const p of polls) {
        const labels = [...new Map(p.options.map((o) => [o.label.trim().toLocaleLowerCase(), o.label.trim()])).values()].filter(Boolean).slice(0, 20);
        try {
          if (labels.length >= 2) await api.createPoll(groupId, p.title.slice(0, 120), labels.map((l) => l.slice(0, 80)));
          d.polls = d.polls.filter((x) => x.id !== p.id);
        } catch (err) {
          if (err.message === 'errSession') throw err;
          failed = true;
        }
      }
      for (const item of items) {
        try {
          const note = [item.note, item.who && item.who !== 'me' ? t('itemClaimed', { name: item.who }) : ''].filter(Boolean).join(' · ');
          await api.addChecklistItem(groupId, item.name.slice(0, 120), note.slice(0, 255));
          d.checklist = d.checklist.filter((x) => x.id !== item.id);
        } catch (err) {
          if (err.message === 'errSession') throw err;
          failed = true;
        }
      }
      saveGuest();
    }

    remote = { ledger: null, budget: null };
    state.groups = null;
    closeModal('modal-sync');
    showToast(t(failed ? 'toastSyncPartial' : 'toastSynced'), failed ? 'error' : 'success', !failed);
    afterSync();
  });

  $('btn-sync-discard').addEventListener('click', () => {
    if (!window.confirm(t('confirmDiscard'))) return;
    storage.remove(GUEST_KEY);
    guestCache = null;
    closeModal('modal-sync');
    showToast(t('toastDiscarded'), 'success');
    afterSync();
  });

  function afterSync() {
    if (isDashboardVisible()) {
      renderDashboardTools({ refresh: true });
      loadDashboard();
    } else {
      renderSyncBanner();
      if (current && !$('view-tool').classList.contains('hidden')) drawTool(current.id, current.container);
    }
  }

  /* ==========================================================================
     Routing for guests (#/tools/<id> inside the home view) and sign-in / sign-out
     ========================================================================== */

  let guestFrom = null; // 'hub' when the tool was opened from the cards (so "back" can go back)

  function guestToolFromHash() {
    const m = location.hash.match(/^#\/tools\/([a-z]+)\/?$/);
    return m && TOOLS[m[1]] ? m[1] : null;
  }

  const isLost = () => isGuest() && parseRoute().view === 'lost';

  function guestRoute() {
    if (!isGuest()) return;
    const id = guestToolFromHash();
    const lost = isLost();
    const wasHub = !$('home-hub').classList.contains('hidden');
    $('home-hub').classList.toggle('hidden', !!id || lost);
    guestView.classList.toggle('hidden', !id && !lost);
    document.documentElement.classList.remove('boot-tool'); // index.html held the home page back for a tool's address
    if (id) {
      window.scrollTo(0, 0);
      drawTool(id, $('guest-tool-content'));
    } else if (lost) {
      current = null;
      window.scrollTo(0, 0);
      $('guest-tool-content').innerHTML = renderLost();
      focusTitle($('guest-tool-content').querySelector('h1'));
    } else {
      current = null;
      renderHomeCards(!wasHub);
      if (!wasHub) window.scrollTo(0, 0);
    }
  }
  window.addEventListener('popstate', guestRoute);
  window.addEventListener('hashchange', guestRoute); // a typed or pasted #/tools/<id>

  $('btn-back-home').addEventListener('click', () => {
    if (guestFrom === 'hub') {
      guestFrom = null;
      history.back();
    } else {
      history.pushState(null, '', location.pathname + location.search);
      guestRoute();
    }
  });

  /* The menu in the phone header: an outside tap, Esc or a choice closes it */
  const menu = $('home-menu');
  const closeMenu = (focus) => {
    if (focus) menu.querySelector('summary').focus(); // a dialog opened from the menu also comes back here
    menu.open = false;
  };
  document.addEventListener('pointerdown', (e) => { if (menu.open && !menu.contains(e.target)) closeMenu(false); });
  menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) closeMenu(false); });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(true); });
  menu.addEventListener('click', (e) => {
    const link = e.target.closest('.menu-links a');
    if (link && !guestView.classList.contains('hidden')) { // from a tool's page: back to the home page first
      history.pushState(null, '', location.pathname + location.search);
      guestRoute();
    }
    if (link || e.target.closest('[data-open-auth]')) closeMenu(!link);
  }, true);

  document.addEventListener('gatta:login', (e) => {
    remote = { ledger: null, budget: null };
    current = null;
    dashStatsAt = 0;
    $('guest-tool-content').innerHTML = '';
    $('home-hub').classList.remove('hidden');
    guestView.classList.add('hidden');
    if (isDashboardVisible()) renderDashboardTools({ refresh: true });
    const user = e.detail && e.detail.user;
    const demo = user && String(user.email || '').toLowerCase() === GUEST_EMAIL;
    if (!demo && guestHasData()) setTimeout(openSync, 350); // after the welcome toast and first render
  });

  document.addEventListener('gatta:logout', () => {
    remote = { ledger: null, budget: null };
    current = null;
    $('tool-content').innerHTML = '';
    guestRoute();
  });

  /* Dashboard cards: drawn whenever the dashboard is shown */
  new MutationObserver(() => {
    if (!isGuest() && isDashboardVisible() && !$('app-shell').classList.contains('hidden')) renderDashboardTools();
  }).observe($('view-dashboard'), { attributes: true, attributeFilter: ['class'] });

  /* Language: re-draw what this module drew (app.js does the rest) */
  document.querySelectorAll('.lang-toggle').forEach((el) => el.addEventListener('click', () => {
    if (isGuest()) {
      if (!$('home-hub').classList.contains('hidden')) renderHomeCards(false);
      else if (isLost()) guestRoute();
    } else if (isDashboardVisible()) {
      $('dashboard-tools').innerHTML = dashboardCardsHtml();
      renderSyncBanner();
    }
    if (current && current.container.offsetParent !== null) redraw();
    if (isModalOpen('modal-sync')) { closeModal('modal-sync'); openSync(); }
  }));

  function refreshVisible() {
    if (current && current.container.offsetParent !== null) redraw();
    else if (isGuest()) renderHomeCards(false);
  }

  /* Signed-in routes: app.js calls TOOL_VIEWS[id].render(#tool-content) */
  TOOL_ORDER.forEach((id) => {
    TOOL_VIEWS[id] = { render: (container) => drawTool(id, container) };
  });

  // First paint: whichever view app.js already chose
  if (isGuest()) guestRoute();
  else {
    if (!$('view-tool').classList.contains('hidden')) renderToolView();
    if (isDashboardVisible()) renderDashboardTools({ refresh: true });
  }
})();
