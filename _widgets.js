/* =========================================================
   CMS — Shared widget primitives
     · DraftStore — wraps store with draft/published/publish/revert
     · autosave   — debounced save wrapper with status indicator
     · iconOptions — <option> list of public-sprite icons
     · dragList   — generic drag-and-drop reorder for <li> rows
   ========================================================= */
(function () {
  'use strict';

  if (!window.CMS || !window.CMS.store || !window.CMS.h) {
    console.error('[CMS/widgets] needs store.js + _helpers.js loaded first');
    return;
  }

  const { store } = window.CMS;
  const { clone, deepEqual, stripStamps } = window.CMS.h;

  /* ---------- DraftStore — for singletons that need draft/publish ---------- */
  function DraftStore(type, DEFAULT) {
    const record = () => store.get(type) || { draft: null, published: null };

    function loadPublished() {
      const r = record();
      if (r.published) return clone(r.published);
      if (r.draft) return clone(r.draft);
      return clone(DEFAULT);
    }

    function loadDraft() {
      const r = record();
      if (r.draft) return clone(r.draft);
      if (r.published) return clone(r.published);
      return clone(DEFAULT);
    }

    function saveDraft(data) {
      const r = record();
      r.draft = Object.assign({}, data, { updated_at: new Date().toISOString() });
      return store.put(type, r);
    }

    function publish() {
      const r = record();
      const src = r.draft || r.published || clone(DEFAULT);
      r.published = Object.assign({}, src, { published_at: new Date().toISOString() });
      r.draft = clone(r.published);
      return store.put(type, r);
    }

    function revert() {
      const r = record();
      r.draft = r.published ? clone(r.published) : clone(DEFAULT);
      return store.put(type, r);
    }

    function isDirty() {
      const r = record();
      if (!r.draft) return false;
      if (!r.published) return true;
      return !deepEqual(stripStamps(r.draft), stripStamps(r.published));
    }

    function isPublished() {
      const r = record();
      return !!r.published;
    }

    function unpublish() {
      const r = record();
      r.published = null;
      return store.put(type, r);
    }

    return { loadPublished, loadDraft, saveDraft, publish, revert, isDirty, isPublished, unpublish };
  }

  /* ---------- autosave — wraps any field-reading function in debounced save ---------- */
  function autosave(opts) {
    // opts: { statusEl, read(), save(data), delay = 400, onSaved? }
    const delay = opts.delay || 400;
    let timer = null;

    function setStatus(text, state) {
      if (!opts.statusEl) return;
      opts.statusEl.textContent = text;
      opts.statusEl.dataset.state = state || '';
    }

    function trigger() {
      const data = opts.read();
      setStatus('Saving…', 'saving');
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          opts.save(data);
          setStatus('Saved ✓', 'saved');
          opts.onSaved && opts.onSaved(data);
          setTimeout(() => { if (opts.statusEl && opts.statusEl.dataset.state === 'saved') setStatus('', ''); }, 1400);
        } catch (e) {
          console.error(e);
          setStatus('Save failed', 'error');
        }
      }, delay);
    }

    function flush() {
      clearTimeout(timer);
      try { opts.save(opts.read()); } catch {}
    }

    return { trigger, flush };
  }

  /* ---------- iconOptions — curated icons that exist in the public sprite ---------- */
  const PUBLIC_ICONS = [
    'i-pin', 'i-cal', 'i-cap', 'i-mail', 'i-phone', 'i-bag',
    'i-spark', 'i-layers', 'i-grid', 'i-share', 'i-book', 'i-print',
    'i-film', 'i-pen', 'i-behance', 'i-instagram', 'i-linkedin', 'i-whatsapp',
    'i-check', 'i-arrow', 'i-arrow-ur', 'i-download', 'i-play', 'i-up'
  ];
  function iconOptions(selected) {
    return PUBLIC_ICONS.map(i =>
      `<option value="${i}" ${i === selected ? 'selected' : ''}>${i}</option>`
    ).join('');
  }

  /* ---------- dragList — generic reorder for any <ul> of [data-idx] <li>s ---------- */
  function dragList(listEl, opts) {
    // opts: { onReorder(fromIdx, toIdx), rowSelector = '.row', dragClass='dragging', overClass='drag-over' }
    const rowSel = opts.rowSelector || '.row';
    let from = null;

    listEl.addEventListener('dragstart', (e) => {
      const li = e.target.closest(rowSel);
      if (!li) return;
      from = +li.dataset.idx;
      li.classList.add('dragging');
    });
    listEl.addEventListener('dragend', () => {
      listEl.querySelectorAll(rowSel).forEach(el => el.classList.remove('dragging', 'drag-over'));
      from = null;
    });
    listEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      const li = e.target.closest(rowSel);
      if (!li || from === null) return;
      listEl.querySelectorAll(rowSel).forEach(el => el.classList.remove('drag-over'));
      li.classList.add('drag-over');
    });
    listEl.addEventListener('drop', (e) => {
      e.preventDefault();
      const li = e.target.closest(rowSel);
      if (!li || from === null) return;
      const to = +li.dataset.idx;
      if (from === to) return;
      opts.onReorder(from, to);
    });
  }

  window.CMS.widgets = { DraftStore, autosave, iconOptions, dragList, PUBLIC_ICONS };
})();
