/* =========================================================
   CMS — Footer (singleton)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone, uid } = window.CMS.h;
  const { DraftStore, autosave, iconOptions } = window.CMS.widgets;

  const TYPE = 'footer';
  const DEFAULT = {
    logo_text: 'Simon',
    logo_accent: '.',
    copy: '© {year} Simon Selvam',
    show_year: true,
    links: [
      { id: 'f_be', icon: 'i-behance',   label: 'Behance',   href: 'https://www.behance.net/ssimon3' },
      { id: 'f_ig', icon: 'i-instagram', label: 'Instagram', href: 'https://www.instagram.com/innovation_graphics10' },
      { id: 'f_li', icon: 'i-linkedin',  label: 'LinkedIn',  href: 'https://www.linkedin.com/in/simon-s-3453b7212' }
    ]
  };
  const ds = DraftStore(TYPE, DEFAULT);

  function render(target) {
    if (!target) return;
    const d = ds.loadPublished();
    const copy = (d.copy || '').replace('{year}', new Date().getFullYear());
    const socs = (d.links || []).map(l =>
      `<a href="${esc(l.href)}" target="_blank" rel="noopener" aria-label="${esc(l.label)}"><svg class="ic"><use href="#${esc(l.icon)}"/></svg></a>`
    ).join('');
    target.innerHTML = `
      <a class="brand" href="#home">${esc(d.logo_text)}<span>${esc(d.logo_accent)}</span></a>
      <div class="foot-soc">${socs}</div>
      <span class="foot-copy">${esc(copy)}</span>
    `;
  }

  function linkRow(l, idx) {
    return `
      <li class="cms-coll-row" data-idx="${idx}" data-id="${esc(l.id)}">
        <div class="hero-row" style="flex:1">
          <label class="adm-field" style="flex:0 0 140px"><span class="adm-label"><svg class="ic"><use href="#${esc(l.icon)}"/></svg></span><select data-key="icon">${iconOptions(l.icon)}</select></label>
          <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input data-key="label" type="text" value="${esc(l.label)}"></label>
          <label class="adm-field" style="flex:2"><span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span><input data-key="href" type="text" value="${esc(l.href)}"></label>
        </div>
        <div class="cms-coll-actions">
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
            <span class="adm-eyebrow"><i>F</i>Footer · Singleton</span>
            <h2 class="adm-title">Edit <em>footer.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="fSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="fRevert" ${dirty ? '' : 'disabled'}><svg class="ic"><use href="#i-close"/></svg><span>Revert</span></button>
            <button type="button" class="btn btn-solid" id="fPublish"><svg class="ic"><use href="#i-check"/></svg><span>Publish</span></button>
          </div>
        </header>
        <form id="fForm" class="adm-form" autocomplete="off">
          <fieldset class="hero-fs">
            <legend>Branding</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="fLogo" type="text" value="${esc(d.logo_text)}"></label>
              <label class="adm-field" style="flex:0 0 80px"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="fAcc" type="text" maxlength="3" value="${esc(d.logo_accent)}"></label>
            </div>
            <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="fCopy" type="text" value="${esc(d.copy)}" placeholder="© {year} Your Name"></label>
            <p class="cms-hint"><b>{year}</b> is replaced automatically with the current year.</p>
          </fieldset>
          <fieldset class="hero-fs">
            <legend>Social links</legend>
            <ul class="cms-coll-list" id="fList">
              ${d.links.map((l, i) => linkRow(l, i)).join('')}
            </ul>
            <button type="button" class="btn btn-ghost cms-add" id="fAdd"><svg class="ic"><use href="#i-plus"/></svg><span>Add link</span></button>
          </fieldset>
        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const list = $('#fList'), saveEl = $('#fSave'), pubBtn = $('#fPublish'), revBtn = $('#fRevert');
    let current = clone(initial);

    function read() {
      const links = [];
      list.querySelectorAll('.cms-coll-row').forEach((li) => {
        links.push({
          id: li.dataset.id,
          icon: li.querySelector('[data-key="icon"]').value,
          label: li.querySelector('[data-key="label"]').value,
          href: li.querySelector('[data-key="href"]').value
        });
      });
      current = { logo_text: $('#fLogo').value, logo_accent: $('#fAcc').value, copy: $('#fCopy').value, links };
      return current;
    }
    const saver = autosave({ statusEl: saveEl, read, save: (d) => ds.saveDraft(d), onSaved: refresh });
    function refresh() { const dirty = ds.isDirty(); revBtn.disabled = !dirty; if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync'; }

    $('#fForm').addEventListener('input', () => saver.trigger());
    $('#fForm').addEventListener('change', () => saver.trigger());
    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act="del"]'); if (!btn) return;
      read(); current.links.splice(+btn.dataset.idx, 1);
      list.innerHTML = current.links.map((l, i) => linkRow(l, i)).join('');
      saver.trigger();
    });
    $('#fAdd').addEventListener('click', () => {
      read();
      current.links.push({ id: uid('f_'), icon: 'i-share', label: 'New', href: 'https://' });
      list.innerHTML = current.links.map((l, i) => linkRow(l, i)).join('');
      saver.trigger();
    });
    pubBtn.addEventListener('click', () => { read(); ds.saveDraft(current); ds.publish(); saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved'; refresh(); setTimeout(() => { saveEl.dataset.state = ''; refresh(); }, 1500); });
    revBtn.addEventListener('click', () => { if (!confirm('Discard draft?')) return; ds.revert(); const f = ds.loadDraft(); panel.innerHTML = form(f); wire(panel, f); });
    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });
    refresh();
  }

  const adminModule = { type: TYPE, label: 'Footer', icon: 'i-grid', group: 'content', order: 80, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); } };

  window.CMS.footer = { TYPE, DEFAULT, render, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({ type: TYPE, label: 'Footer', icon: 'i-grid', group: 'content', order: 80, singleton: true, render, adminModule });
})();
