/* Befehlspalette (Strg/Cmd+K oder «/»), globale Suche, Tastaturkürzel und Hilfe («?»). */
(() => {
  'use strict';
  const me = document.currentScript;
  const searchUrl = me?.dataset.searchUrl || '';
  const base = (me?.dataset.base || '/').replace(/\/?$/, '/');
  const isAdmin = me?.dataset.admin === '1';
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const MOD = mac ? '⌘' : 'Strg';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privat */ } },
  };

  const ACTIONS = [
    { t: 'Neue Offerte', i: 'bx-plus', u: 'admin/offers/new', k: 'neu offerte erstellen', hint: 'N' },
    { t: 'Neuer Kunde', i: 'bx-user-plus', u: 'admin/customers/new', k: 'neu kunde erstellen' },
    { t: 'Dashboard', i: 'bx-grid-alt', u: 'admin', k: 'start übersicht', hint: 'G D' },
    { t: 'Offerten', i: 'bx-file', u: 'admin/offers', k: 'liste', hint: 'G O' },
    { t: 'Aufträge', i: 'bx-package', u: 'admin/orders', k: 'bestellungen', hint: 'G A' },
    { t: 'Rechnungen', i: 'bx-receipt', u: 'admin/invoices', k: 'faktura mahnung', hint: 'G R' },
    { t: 'Kunden', i: 'bx-user-pin', u: 'admin/customers', k: 'adressen crm', hint: 'G K' },
    { t: 'Abos', i: 'bx-sync', u: 'admin/subscriptions', k: 'wiederkehrend abonnements' },
    { t: 'Anfragen', i: 'bx-envelope-open', u: 'admin/inquiries', k: 'kontakt' },
    { t: 'Nachrichten', i: 'bx-message-square-dots', u: 'admin/messages', k: 'portal chat' },
    { t: 'Berichte', i: 'bx-bar-chart-alt-2', u: 'admin/reports', k: 'mwst umsatz export' },
    { t: 'Positionsvorlagen', i: 'bx-bookmarks', u: 'admin/templates', k: 'katalog leistungen' },
    { t: 'Mein Profil', i: 'bx-user', u: 'admin/profile', k: 'passwort 2fa passkey' },
    ...(isAdmin ? [
      { t: 'Einstellungen', i: 'bx-cog', u: 'admin/settings', k: 'firma mwst mail' },
      { t: 'KI-Assistent', i: 'bx-bot', u: 'admin/ai', k: 'gateway openai' },
      { t: 'Integrationen', i: 'bx-plug', u: 'admin/integrations', k: 'api webhook token' },
      { t: 'Benutzer', i: 'bx-group', u: 'admin/users', k: 'team' },
      { t: 'Aktivitätsprotokoll', i: 'bx-history', u: 'admin/audit', k: 'audit log' },
    ] : []),
  ];

  /* ------------------------------------------------ Zuletzt besucht */
  const RECENT_KEY = 'vo.recent';
  const rel = location.pathname.replace(/^.*?(admin\/.*)$/, '$1');
  const m = rel.match(/^admin\/(offers|orders|invoices|customers)\/(\d+)$/);
  if (m) {
    const title = document.title.split(' · ')[0].trim();
    const list = store.get(RECENT_KEY, []).filter((r) => r.u !== rel);
    list.unshift({ u: rel, t: title, i: { offers: 'bx-file', orders: 'bx-package', invoices: 'bx-receipt', customers: 'bx-user-pin' }[m[1]] });
    store.set(RECENT_KEY, list.slice(0, 6));
  }

  /* ------------------------------------------------ Overlay */
  let root, input, listEl, items = [], sel = 0, timer = 0, token = 0;
  const build = () => {
    root = document.createElement('div');
    root.className = 'fixed inset-0 z-[90] hidden items-start justify-center p-4 pt-[12vh]';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Suche und Befehle');
    root.innerHTML = `
      <div class="absolute inset-0 bg-slate-900/45 backdrop-blur-[3px]" data-pal-close></div>
      <div class="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
        <div class="flex items-center gap-3 border-b border-slate-100 px-4">
          <i class="bx bx-search text-xl text-slate-400"></i>
          <input class="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400" placeholder="Kunde, Offerte, Auftrag, Rechnung oder Befehl …" autocomplete="off" spellcheck="false" aria-label="Suche">
          <kbd class="hidden rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 sm:block">Esc</kbd>
        </div>
        <div class="max-h-[52vh] overflow-y-auto p-2" role="listbox"></div>
        <div class="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span><kbd class="rounded bg-white px-1 ring-1 ring-slate-200">↑</kbd> <kbd class="rounded bg-white px-1 ring-1 ring-slate-200">↓</kbd> wählen · <kbd class="rounded bg-white px-1 ring-1 ring-slate-200">↵</kbd> öffnen</span>
          <button type="button" class="font-medium text-brand-700 hover:underline" data-pal-help>Tastaturkürzel</button>
        </div>
      </div>`;
    document.body.appendChild(root);
    input = root.querySelector('input'); listEl = root.querySelector('[role=listbox]');
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-pal-close]')) close();
      else if (e.target.closest('[data-pal-help]')) { close(); help(); }
      else { const it = e.target.closest('[data-idx]'); if (it) go(+it.dataset.idx); }
    });
    root.addEventListener('mousemove', (e) => { const it = e.target.closest('[data-idx]'); if (it && +it.dataset.idx !== sel) { sel = +it.dataset.idx; mark(); } });
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(refresh, 160); render(local(input.value.trim()), []); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(true); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(true); }
      else if (e.key === 'Enter') { e.preventDefault(); go(sel, e.ctrlKey || e.metaKey); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
  };

  const local = (q) => {
    const n = q.toLowerCase();
    if (!n) return [];
    return ACTIONS.filter((a) => (a.t + ' ' + a.k).toLowerCase().includes(n));
  };

  const render = (actions, groups) => {
    items = [];
    let html = '';
    const row = (it, icon, sub, hint) => {
      const idx = items.push(it) - 1;
      return `<a href="${esc(base + it.u.replace(/^\//, ''))}" data-idx="${idx}" role="option" class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700" tabindex="-1">
        <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-lg text-slate-500"><i class="bx ${esc(icon)}"></i></span>
        <span class="min-w-0 flex-1"><span class="block truncate font-medium text-slate-900">${esc(it.t)}</span>${sub ? `<span class="block truncate text-xs text-slate-500">${esc(sub)}</span>` : ''}</span>
        ${hint ? `<kbd class="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">${esc(hint)}</kbd>` : ''}</a>`;
    };
    const head = (t) => `<p class="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">${esc(t)}</p>`;
    const q = input.value.trim();
    if (!q) {
      const rec = store.get(RECENT_KEY, []);
      if (rec.length) { html += head('Zuletzt besucht'); rec.forEach((r) => { html += row({ t: r.t, u: r.u }, r.i, '', ''); }); }
      html += head('Schnellzugriff');
      ACTIONS.slice(0, 7).forEach((a) => { html += row({ t: a.t, u: a.u }, a.i, '', a.hint); });
    } else {
      groups.forEach((g) => {
        html += head(g.label);
        g.items.forEach((r) => { html += row({ t: r.title, u: r.url.replace(base, ''), abs: r.url }, g.icon, r.sub, ''); });
      });
      if (actions.length) { html += head('Befehle'); actions.forEach((a) => { html += row({ t: a.t, u: a.u }, a.i, '', a.hint); }); }
      if (!items.length) html = `<p class="px-4 py-8 text-center text-sm text-slate-500">${q.length < 2 ? 'Mindestens 2 Zeichen eingeben …' : 'Keine Treffer.'}</p>`;
    }
    listEl.innerHTML = html;
    sel = Math.min(sel, Math.max(0, items.length - 1));
    mark();
  };

  const mark = (scroll) => {
    listEl.querySelectorAll('[data-idx]').forEach((el) => {
      const on = +el.dataset.idx === sel;
      el.classList.toggle('bg-brand-50', on); el.classList.toggle('ring-1', on); el.classList.toggle('ring-brand-100', on);
      el.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && scroll) el.scrollIntoView({ block: 'nearest' });
    });
  };

  const refresh = async () => {
    const q = input.value.trim();
    const mine = ++token;
    if (q.length < 2) { render(local(q), []); return; }
    try {
      const res = await fetch(`${searchUrl}?q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
      const json = await res.json();
      if (mine === token) render(local(q), json.groups || []);
    } catch (e) { if (mine === token) render(local(q), []); }
  };

  const go = (i, newTab) => {
    const it = items[i];
    if (!it) return;
    const href = it.abs || base + it.u.replace(/^\//, '');
    if (newTab) window.open(href, '_blank', 'noopener'); else location.href = href;
  };

  const open = () => {
    if (!root) build();
    root.classList.remove('hidden'); root.classList.add('flex');
    input.value = ''; sel = 0; render([], []);
    setTimeout(() => input.focus(), 10);
    document.documentElement.classList.add('overflow-hidden');
  };
  const close = () => { if (root) { root.classList.add('hidden'); root.classList.remove('flex'); } document.documentElement.classList.remove('overflow-hidden'); };
  const isOpen = () => root && !root.classList.contains('hidden');

  /* ------------------------------------------------ Hilfe */
  let helpEl;
  const SHORTS = [
    [`${MOD} K  oder  /`, 'Suche und Befehle öffnen'],
    [`${MOD} S`, 'Formular speichern'],
    ['N', 'Neue Offerte'],
    ['G dann D', 'Dashboard'], ['G dann O', 'Offerten'], ['G dann A', 'Aufträge'], ['G dann R', 'Rechnungen'], ['G dann K', 'Kunden'],
    ['?', 'Diese Übersicht'], ['Esc', 'Fenster schliessen'],
  ];
  const help = () => {
    if (!helpEl) {
      helpEl = document.createElement('div');
      helpEl.className = 'fixed inset-0 z-[90] flex items-center justify-center p-4';
      helpEl.innerHTML = `<div class="absolute inset-0 bg-slate-900/45 backdrop-blur-[3px]" data-h-close></div>
        <div class="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-slate-200 sm:p-6" role="dialog" aria-modal="true" aria-label="Tastaturkürzel">
          <div class="mb-3 flex items-center justify-between"><h3 class="text-base font-semibold text-slate-900"><i class="bx bx-command mr-1.5 align-middle text-slate-400"></i>Tastaturkürzel</h3>
          <button type="button" class="btn btn-ghost btn-icon" data-h-close aria-label="Schliessen"><i class="bx bx-x text-2xl"></i></button></div>
          <dl class="divide-y divide-slate-100 text-sm">${SHORTS.map(([k, d]) => `<div class="flex items-center justify-between gap-4 py-2"><dt class="text-slate-600">${esc(d)}</dt><dd><kbd class="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">${esc(k)}</kbd></dd></div>`).join('')}</dl>
        </div>`;
      helpEl.addEventListener('click', (e) => { if (e.target.closest('[data-h-close]')) helpEl.classList.add('hidden'), helpEl.classList.remove('flex'); });
      document.body.appendChild(helpEl);
    }
    helpEl.classList.remove('hidden'); helpEl.classList.add('flex');
  };
  const helpOpen = () => helpEl && !helpEl.classList.contains('hidden');

  /* ------------------------------------------------ Tastatur */
  const typing = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  let gAt = 0;
  const nav = { d: 'admin', o: 'admin/offers', a: 'admin/orders', r: 'admin/invoices', k: 'admin/customers' };
  document.addEventListener('keydown', (e) => {
    const k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'k') { e.preventDefault(); isOpen() ? close() : open(); return; }
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 's') {
      const t = document.activeElement;
      const forms = [...document.querySelectorAll('main form[method="post" i]')].filter((f) => f.querySelector('button:not([type=button]), input[type=submit]') && f.offsetParent !== null);
      const form = (t && t.closest && t.closest('main form[method="post" i]')) || (forms.length === 1 ? forms[0] : null);
      if (form) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.submit(); }
      return;
    }
    if (k === 'Escape') { if (helpOpen()) { helpEl.classList.add('hidden'); helpEl.classList.remove('flex'); } return; }
    if (isOpen() || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('.modal.is-open')) return;
    if (k === '/') { e.preventDefault(); open(); return; }
    if (k === '?') { e.preventDefault(); help(); return; }
    if (k.toLowerCase() === 'n') { location.href = base + 'admin/offers/new'; return; }
    if (k.toLowerCase() === 'g') { gAt = Date.now(); return; }
    if (Date.now() - gAt < 1200 && nav[k.toLowerCase()]) { gAt = 0; location.href = base + nav[k.toLowerCase()]; }
  });

  document.addEventListener('click', (e) => { if (e.target.closest('[data-palette-open]')) { e.preventDefault(); open(); } });
})();
