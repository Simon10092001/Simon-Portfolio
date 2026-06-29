/* =========================================================
   CMS — Services / Capabilities (collection)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone, uid } = window.CMS.h;
  const { DraftStore, autosave, iconOptions, dragList } = window.CMS.widgets;

  const TYPE = 'services';
  const DEFAULT = {
    eyebrow_number: '05',
    eyebrow: 'Capabilities',
    title_pre: 'What I can',
    title_em: 'do for you.',
    items: [
      { id: 's_mo', icon: 'i-spark', name: 'Motion Graphics', order: 0 },
      { id: 's_vi', icon: 'i-film',  name: 'Video Editing',   order: 1 },
      { id: 's_br', icon: 'i-pen',   name: 'Brand Identity',  order: 2 },
      { id: 's_pr', icon: 'i-print', name: 'Print Design',    order: 3 },
      { id: 's_so', icon: 'i-share', name: 'Social Media',    order: 4 },
      { id: 's_ed', icon: 'i-book',  name: 'Editorial',       order: 5 }
    ]
  };
  const ds = DraftStore(TYPE, DEFAULT);

  function render(target) {
    if (!target) return;
    const d = ds.loadPublished();
    const ordered = (d.items || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const tiles = ordered.map(it => `
      <div class="svc reveal"><svg class="ic"><use href="#${esc(it.icon)}"/></svg><b>${esc(it.name)}</b></div>
    `).join('');
    target.innerHTML = `
      <div class="container">
        <div class="reveal sec-head">
          <span class="eyebrow"><i>${esc(d.eyebrow_number)}</i>${esc(d.eyebrow)}</span>
          <h2 class="display">${esc(d.title_pre)} <em>${esc(d.title_em)}</em></h2>
        </div>
        <div class="svc-grid stagger">${tiles}</div>
      </div>
    `;
  }

  function row(it, idx, total) {
    return `
      <li class="cms-coll-row" draggable="true" data-idx="${idx}" data-id="${esc(it.id)}">
        <span class="cms-coll-handle">⋮⋮</span>
        <div class="hero-row" style="flex:1">
          <label class="adm-field" style="flex:0 0 130px"><span class="adm-label"><svg class="ic"><use href="#${esc(it.icon || 'i-grid')}"/></svg></span><select data-key="icon">${iconOptions(it.icon || 'i-grid')}</select></label>
          <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input data-key="name" type="text" value="${esc(it.name)}" placeholder="Capability name"></label>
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
            <span class="adm-eyebrow"><i>S</i>Services · Collection</span>
            <h2 class="adm-title">Edit <em>capabilities.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="sSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="sRevert" ${dirty ? '' : 'disabled'}><svg class="ic"><use href="#i-close"/></svg><span>Revert</span></button>
            <button type="button" class="btn btn-solid" id="sPublish"><svg class="ic"><use href="#i-check"/></svg><span>Publish</span></button>
          </div>
        </header>
        <form id="sForm" class="adm-form" autocomplete="off">
          <fieldset class="hero-fs">
            <legend>Section heading</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:0 0 110px"><span class="adm-label"><svg class="ic"><use href="#i-grid"/></svg></span><input id="sEN" type="text" maxlength="3" value="${esc(d.eyebrow_number)}"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="sEL" type="text" value="${esc(d.eyebrow)}"></label>
            </div>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="sTP" type="text" value="${esc(d.title_pre)}"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="sTE" type="text" value="${esc(d.title_em)}"></label>
            </div>
          </fieldset>
          <fieldset class="hero-fs">
            <legend>Capabilities</legend>
            <ul class="cms-coll-list" id="sList">
              ${d.items.slice().sort((a,b)=>(a.order||0)-(b.order||0)).map((it,i,a)=>row(it,i,a.length)).join('')}
            </ul>
            <button type="button" class="btn btn-ghost cms-add" id="sAdd"><svg class="ic"><use href="#i-plus"/></svg><span>Add capability</span></button>
          </fieldset>
        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const list = $('#sList'), saveEl = $('#sSave'), pubBtn = $('#sPublish'), revBtn = $('#sRevert');
    let current = clone(initial);

    function read() {
      const items = [];
      list.querySelectorAll('.cms-coll-row').forEach((li, idx) => {
        items.push({
          id: li.dataset.id,
          icon: li.querySelector('[data-key="icon"]').value,
          name: li.querySelector('[data-key="name"]').value,
          order: idx
        });
      });
      current = { eyebrow_number: $('#sEN').value, eyebrow: $('#sEL').value, title_pre: $('#sTP').value, title_em: $('#sTE').value, items };
      return current;
    }
    const saver = autosave({ statusEl: saveEl, read, save: (d) => ds.saveDraft(d), onSaved: refresh });
    function refresh() { const dirty = ds.isDirty(); revBtn.disabled = !dirty; if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync'; }

    $('#sForm').addEventListener('input', () => saver.trigger());
    $('#sForm').addEventListener('change', () => saver.trigger());
    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]'); if (!btn) return;
      const idx = +btn.dataset.idx; read();
      if (btn.dataset.act === 'del') current.items.splice(idx, 1);
      else if (btn.dataset.act === 'up' && idx > 0)   [current.items[idx-1], current.items[idx]] = [current.items[idx], current.items[idx-1]];
      else if (btn.dataset.act === 'down' && idx < current.items.length - 1) [current.items[idx+1], current.items[idx]] = [current.items[idx], current.items[idx+1]];
      current.items.forEach((it, i) => it.order = i);
      list.innerHTML = current.items.map((it,i,a)=>row(it,i,a.length)).join('');
      saver.trigger();
    });
    dragList(list, { rowSelector: '.cms-coll-row', onReorder: (from, to) => {
      read();
      const item = current.items.splice(from, 1)[0];
      current.items.splice(to, 0, item);
      current.items.forEach((it, i) => it.order = i);
      list.innerHTML = current.items.map((it,i,a)=>row(it,i,a.length)).join('');
      saver.trigger();
    }});
    $('#sAdd').addEventListener('click', () => {
      read();
      current.items.push({ id: uid('s_'), icon: 'i-spark', name: 'New capability', order: current.items.length });
      list.innerHTML = current.items.map((it,i,a)=>row(it,i,a.length)).join('');
      saver.trigger();
    });
    pubBtn.addEventListener('click', () => { read(); ds.saveDraft(current); ds.publish(); saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved'; refresh(); setTimeout(() => { saveEl.dataset.state = ''; refresh(); }, 1500); });
    revBtn.addEventListener('click', () => { if (!confirm('Discard draft?')) return; ds.revert(); const f = ds.loadDraft(); panel.innerHTML = form(f); wire(panel, f); });
    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });
    refresh();
  }

  const adminModule = { type: TYPE, label: 'Services', icon: 'i-spark', group: 'content', order: 60, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); } };

  window.CMS.services = { TYPE, DEFAULT, render, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({ type: TYPE, label: 'Services', icon: 'i-spark', group: 'content', order: 60, singleton: true, render, adminModule });
})();
