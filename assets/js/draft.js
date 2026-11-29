/**
 * Entwürfe: Formulare mit data-draft="<Schlüssel>" werden im Browser zwischengespeichert,
 * beim nächsten Öffnen kann der Entwurf wiederhergestellt werden. Zusätzlich warnt der Browser
 * vor dem Verlassen der Seite, solange ungespeicherte Änderungen vorliegen.
 * Gespeichert wird nur lokal (localStorage), nichts verlässt den Browser. Passwörter, Dateien und
 * CSRF-Felder werden nie gesichert.
 */
(() => {
  'use strict';
  const MAX_AGE = 14 * 86400 * 1000;
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* voll oder gesperrt */ } },
    del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* ignorieren */ } },
  };

  document.querySelectorAll('form[data-draft]').forEach((form) => {
    const key = 'vo.draft.' + form.dataset.draft;
    let dirty = false, submitting = false, timer = 0, restoring = false;

    const tracked = () => Array.from(form.elements).filter((el) => el.name && !el.name.startsWith('_') && el.name !== 'stay'
      && !['file', 'password', 'submit', 'button', 'reset'].includes(el.type) && !el.disabled);

    const snapshot = () => tracked().map((el) => ({ n: el.name, t: el.type, v: el.value, c: el.checked }));
    const hasContent = (snap) => snap.some((f) => (f.t === 'checkbox' || f.t === 'radio') ? false : (f.v || '').trim() !== '' && f.t !== 'hidden' && f.t !== 'select-one');

    const save = () => {
      const snap = snapshot();
      if (!hasContent(snap)) { store.del(key); return; }
      store.set(key, { time: Date.now(), submitted: false, fields: snap });
    };
    const touch = () => {
      if (restoring) return;
      dirty = true;
      clearTimeout(timer);
      timer = setTimeout(save, 700);
    };
    const onUser = (e) => { if (e.isTrusted) touch(); };   // nur echte Eingaben, keine programmatischen Änderungen
    form.addEventListener('input', onUser);
    form.addEventListener('change', onUser);
    const items = form.querySelector('[data-items]');
    if (items) new MutationObserver(touch).observe(items, { childList: true });

    form.addEventListener('submit', () => {
      submitting = true;
      clearTimeout(timer);
      const d = store.get(key);
      if (d) { d.submitted = true; store.set(key, d); }
    });
    window.addEventListener('beforeunload', (e) => {
      if (dirty && !submitting) { e.preventDefault(); e.returnValue = ''; }
    });

    /* ------------------------------------------------ Wiederherstellen */
    const restore = (d) => {
      restoring = true;
      const rows = {};
      const order = [];
      d.fields.forEach((f) => {
        const m = f.n.match(/^items\[(\d+)\]\[([a-z_]+)\]$/);
        if (m) {
          if (!rows[m[1]]) { rows[m[1]] = {}; order.push(m[1]); }
          rows[m[1]][m[2]] = f.v;
          return;
        }
        Array.from(form.elements).filter((el) => el.name === f.n).forEach((el) => {
          if (el.type === 'checkbox' || el.type === 'radio') {
            if (el.value === f.v) { el.checked = !!f.c; el.dispatchEvent(new Event('change', { bubbles: true })); }
          } else if (el.value !== f.v) {
            el.value = f.v;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
      });
      if (order.length) form.dispatchEvent(new CustomEvent('draft:items', { detail: order.map((id) => rows[id]) }));
      restoring = false;
      dirty = true;
    };

    if (form.hasAttribute('data-draft-posted')) return;   // Seite wurde nach einem Fehler neu angezeigt: Entwurf bleibt unverändert
    const d = store.get(key);
    if (!d || !Array.isArray(d.fields)) return;
    if (d.submitted || Date.now() - d.time > MAX_AGE) { store.del(key); return; }

    const when = new Date(d.time).toLocaleString('de-CH', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const bar = document.createElement('div');
    bar.className = 'col-span-full flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200/80';
    bar.setAttribute('role', 'status');
    bar.innerHTML = `<i class="bx bx-edit-alt text-xl text-amber-600"></i><span class="min-w-0 flex-1">Es gibt einen nicht gespeicherten Entwurf vom <strong>${when}</strong>.</span>
      <button type="button" class="btn btn-secondary btn-sm" data-d-restore>Wiederherstellen</button>
      <button type="button" class="btn btn-ghost btn-sm" data-d-discard>Verwerfen</button>`;
    form.prepend(bar);
    bar.addEventListener('click', (e) => {
      if (e.target.closest('[data-d-restore]')) { restore(d); bar.remove(); window.toast && window.toast('Entwurf wiederhergestellt.', 'success'); }
      else if (e.target.closest('[data-d-discard]')) { store.del(key); bar.remove(); }
    });
  });
})();
