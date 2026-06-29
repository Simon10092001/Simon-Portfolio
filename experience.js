/* =========================================================
   CMS — Experience (timeline collection of jobs)
   Singleton at root, with `items` array. Draft/publish.
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone, uid } = window.CMS.h;
  const { DraftStore, autosave, dragList } = window.CMS.widgets;

  const TYPE = 'experience';
  const DEFAULT = {
    eyebrow_number: '04',
    eyebrow: 'Experience',
    title_pre: 'The journey',
    title_em: 'so far.',
    items: [
      { id: 'e_sa', monogram: 'SA', role: 'Imaging Specialist',           company: 'Shreejan Associates · Wolt Project',          location: '', period: 'Now',         is_current: true,  order: 0 },
      { id: 'e_sd', monogram: 'SD', role: 'Print Layout Designer',        company: 'Sadvidya Digital Education Pvt. Ltd.',        location: 'Bangalore',  period: '', is_current: false, order: 1 },
      { id: 'e_gb', monogram: 'GB', role: 'Graphic Designer — Print',     company: 'Graphic Bridge',                              location: 'Coimbatore', period: '', is_current: false, order: 2 },
      { id: 'e_te', monogram: 'TE', role: 'Graphic Designer & Video Editor', company: 'Tupberry Enterprises Pvt. Ltd.',           location: 'Coimbatore', period: '', is_current: false, order: 3 }
    ]
  };
  const ds = DraftStore(TYPE, DEFAULT);

  function render(target) {
    if (!target) return;
    const d = ds.loadPublished();
    const ordered = (d.items || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const rows = ordered.map(it => {
      const when = it.is_current
        ? `<span class="tl-when">${esc(it.period || 'Now')}</span>`
        : (it.location
            ? `<span class="tl-when"><svg class="ic"><use href="#i-pin"/></svg>${esc(it.location)}</span>`
            : (it.period ? `<span class="tl-when">${esc(it.period)}</span>` : ''));
      return `
        <div class="tl-row reveal">
          <span class="tl-mono"${it.is_current ? ' data-on' : ''}>${esc(it.monogram)}</span>
          <div class="tl-body">
            <div class="tl-top"><b>${esc(it.role)}</b>${when}</div>
            <span class="tl-co">${esc(it.company)}</span>
          </div>
        </div>
      `;
    }).join('');
    target.innerHTML = `
      <div class="container">
        <div class="reveal sec-head">
          <span class="eyebrow"><i>${esc(d.eyebrow_number)}</i>${esc(d.eyebrow)}</span>
          <h2 class="display">${esc(d.title_pre)} <em>${esc(d.title_em)}</em></h2>
        </div>
        <div class="timeline">${rows}</div>
      </div>
    `;
  }

  /* Admin */
  function row(it, idx, total) {
    return `
      <li class="cms-coll-row" draggable="true" data-idx="${idx}" data-id="${esc(it.id)}">
        <span class="cms-coll-handle">⋮⋮</span>
        <div class="cms-coll-form" style="display:grid;grid-template-columns:80px 1fr 1fr;gap:8px;flex:1">
          <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input data-key="monogram" type="text" maxlength="3" value="${esc(it.monogram)}" placeholder="SA"></label>
          <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input data-key="role" type="text" value="${esc(it.role)}" placeholder="Role"></label>
          <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-bag"/></svg></span><input data-key="company" type="text" value="${esc(it.company)}" placeholder="Company"></label>
          <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-pin"/></svg></span><input data-key="location" type="text" value="${esc(it.location || '')}" placeholder="Location"></label>
          <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-cal"/></svg></span><input data-key="period" type="text" value="${esc(it.period || '')}" placeholder="2024 — Now"></label>
          <label class="hero-toggle" style="justify-content:center"><input data-key="is_current" type="checkbox" ${it.is_current ? 'checked' : ''}><span>Current</span></label>
        </div>
        <div class="cms-coll-actions">
          <button type="button" class="icon-btn" data-act="up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}><svg class="ic" style="transform:rotate(-90deg)"><use href="#i-arrow"/></svg></button>
          <button type="button" class="icon-btn" data-act="down" data-idx="${idx}" ${idx === total - 1 ? 'disabled' : ''}><svg class="ic" style="transform:rotate(90deg)"><use href="#i-arrow"/></svg></button>
          <button type="button" class="icon-btn danger" data-act="del" data-idx="${idx}"><svg class="ic"><use href="#i-trash"/></svg></button>
        </div>
      </li>
    `;
  }

  function form(d) {
    const dirty = ds.isDirty();
    return `
      <div class="cms-editor">
        <header class="cms-editor-head">
          <div>
            <span class="adm-eyebrow"><i>E</i>Experience · Collection</span>
            <h2 class="adm-title">Edit <em>experience timeline.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="eSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="eRevert" ${dirty ? '' : 'disabled'}><svg class="ic"><use href="#i-close"/></svg><span>Revert</span></button>
            <button type="button" class="btn btn-solid" id="ePublish"><svg class="ic"><use href="#i-check"/></svg><span>Publish</span></button>
          </div>
        </header>
        <form id="eForm" class="adm-form" autocomplete="off">
          <fieldset class="hero-fs">
            <legend>Section heading</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:0 0 110px"><span class="adm-label"><svg class="ic"><use href="#i-grid"/></svg></span><input id="eEN" type="text" maxlength="3" value="${esc(d.eyebrow_number)}" placeholder="04"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="eEL" type="text" value="${esc(d.eyebrow)}" placeholder="Experience"></label>
            </div>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="eTP" type="text" value="${esc(d.title_pre)}" placeholder="The journey"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="eTE" type="text" value="${esc(d.title_em)}" placeholder="so far."></label>
            </div>
          </fieldset>
          <fieldset class="hero-fs">
            <legend>Jobs</legend>
            <ul class="cms-coll-list" id="eList">
              ${d.items.slice().sort((a,b) => (a.order||0)-(b.order||0)).map((it,i,a) => row(it,i,a.length)).join('')}
            </ul>
            <button type="button" class="btn btn-ghost cms-add" id="eAdd"><svg class="ic"><use href="#i-plus"/></svg><span>Add job</span></button>
          </fieldset>
        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const list = $('#eList'), saveEl = $('#eSave'), pubBtn = $('#ePublish'), revBtn = $('#eRevert');
    let current = clone(initial);

    function read() {
      const items = [];
      list.querySelectorAll('.cms-coll-row').forEach((li, idx) => {
        items.push({
          id: li.dataset.id,
          monogram: li.querySelector('[data-key="monogram"]').value,
          role:     li.querySelector('[data-key="role"]').value,
          company:  li.querySelector('[data-key="company"]').value,
          location: li.querySelector('[data-key="location"]').value,
          period:   li.querySelector('[data-key="period"]').value,
          is_current: li.querySelector('[data-key="is_current"]').checked,
          order: idx
        });
      });
      current = {
        eyebrow_number: $('#eEN').value, eyebrow: $('#eEL').value,
        title_pre: $('#eTP').value, title_em: $('#eTE').value, items
      };
      return current;
    }

    const saver = autosave({ statusEl: saveEl, read: () => read(), save: (d) => ds.saveDraft(d), onSaved: refresh });
    function refresh() { const dirty = ds.isDirty(); revBtn.disabled = !dirty; if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync'; }

    $('#eForm').addEventListener('input', () => saver.trigger());
    $('#eForm').addEventListener('change', () => saver.trigger());

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]'); if (!btn) return;
      const idx = +btn.dataset.idx; read();
      if (btn.dataset.act === 'del') current.items.splice(idx, 1);
      else if (btn.dataset.act === 'up' && idx > 0)   [current.items[idx-1], current.items[idx]] = [current.items[idx], current.items[idx-1]];
      else if (btn.dataset.act === 'down' && idx < current.items.length - 1) [current.items[idx+1], current.items[idx]] = [current.items[idx], current.items[idx+1]];
      current.items.forEach((it, i) => it.order = i);
      list.innerHTML = current.items.map((it,i,a) => row(it,i,a.length)).join('');
      saver.trigger();
    });

    dragList(list, { rowSelector: '.cms-coll-row', onReorder: (from, to) => {
      read();
      const item = current.items.splice(from, 1)[0];
      current.items.splice(to, 0, item);
      current.items.forEach((it, i) => it.order = i);
      list.innerHTML = current.items.map((it,i,a) => row(it,i,a.length)).join('');
      saver.trigger();
    }});

    $('#eAdd').addEventListener('click', () => {
      read();
      current.items.push({ id: uid('e_'), monogram: 'XX', role: 'New role', company: 'Company', location: '', period: '', is_current: false, order: current.items.length });
      list.innerHTML = current.items.map((it,i,a) => row(it,i,a.length)).join('');
      saver.trigger();
    });

    pubBtn.addEventListener('click', () => { read(); ds.saveDraft(current); ds.publish(); saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved'; refresh(); setTimeout(() => { saveEl.dataset.state = ''; refresh(); }, 1500); });
    revBtn.addEventListener('click', () => { if (!confirm('Discard draft?')) return; ds.revert(); const f = ds.loadDraft(); panel.innerHTML = form(f); wire(panel, f); });
    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });
    refresh();
  }

  const adminModule = { type: TYPE, label: 'Experience', icon: 'i-bag', group: 'content', order: 50, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); } };

  window.CMS.experience = { TYPE, DEFAULT, render, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({ type: TYPE, label: 'Experience', icon: 'i-bag', group: 'content', order: 50, singleton: true, render, adminModule });
})();
