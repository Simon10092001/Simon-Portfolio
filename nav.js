/* =========================================================
   CMS — Navigation (singleton with embedded items array)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone, uid } = window.CMS.h;
  const { DraftStore, autosave, dragList } = window.CMS.widgets;

  const TYPE = 'nav';
  const DEFAULT = {
    logo: { text: 'Simon', accent: '.' },
    items: [
      { id: 'n_about',    label: 'About',         anchor: '#about',    num: '01', visible: true,  order: 0 },
      { id: 'n_skills',   label: 'Toolkit',       anchor: '#skills',   num: '02', visible: true,  order: 1 },
      { id: 'n_work',     label: 'Work',          anchor: '#work',     num: '03', visible: true,  order: 2 },
      { id: 'n_path',     label: 'Experience',    anchor: '#path',     num: '04', visible: true,  order: 3 },
      { id: 'n_services', label: 'Capabilities',  anchor: '#services', num: '05', visible: true,  order: 4 },
      { id: 'n_contact',  label: 'Contact',       anchor: '#contact',  num: '06', visible: true,  order: 5 }
    ],
    resume: { label: 'Résumé', href: 'assets/Resume_Apr 2025.pdf', new_tab: true, visible: true },
    cta:    { label: 'Hire me', href: '#contact', visible: true }
  };

  const ds = DraftStore(TYPE, DEFAULT);

  /* ---------- Public renderer ---------- */
  function render(target) {
    if (!target) return;
    const d = ds.loadPublished();
    const items = (d.items || []).filter(i => i.visible !== false)
      .slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const navDots = items.map(i =>
      `<a href="${esc(i.anchor)}" data-tip="${esc(i.label)}">${esc(i.num)}</a>`
    ).join('');
    const resumeBtn = d.resume && d.resume.visible !== false
      ? `<a class="nav-text-btn" href="${esc(d.resume.href)}"`
        + (d.resume.new_tab ? ' target="_blank" rel="noopener"' : '')
        + ` title="${esc(d.resume.label)}">${esc(d.resume.label)}</a>`
      : '';
    const cta = d.cta && d.cta.visible !== false
      ? `<a class="pill-cta" href="${esc(d.cta.href)}" aria-label="${esc(d.cta.label)}">
          <svg class="ic"><use href="#i-mail"/></svg><span>${esc(d.cta.label)}</span>
        </a>`
      : '';
    target.innerHTML = `
      <a class="brand" href="#home" aria-label="${esc(d.logo.text)} — home">${esc(d.logo.text)}<span>${esc(d.logo.accent)}</span></a>
      <div class="nav-dots" id="navDots">${navDots}</div>
      <div class="nav-actions">
        <button class="icon-btn" id="themeBtn" aria-label="Toggle theme" title="Toggle light / dark">
          <svg class="ic ic-sun"><use href="#i-sun"/></svg><svg class="ic ic-moon"><use href="#i-moon"/></svg>
        </button>
        ${resumeBtn}
        ${cta}
      </div>
    `;
  }

  /* ---------- Admin module ---------- */
  function itemRow(it, idx, total) {
    return `
      <li class="cms-coll-row" draggable="true" data-idx="${idx}" data-id="${esc(it.id)}">
        <span class="cms-coll-handle">⋮⋮</span>
        <div class="hero-row" style="flex:1">
          <label class="adm-field" style="flex:0 0 70px">
            <span class="adm-label"><svg class="ic"><use href="#i-grid"/></svg></span>
            <input data-key="num" type="text" maxlength="3" value="${esc(it.num)}" placeholder="01">
          </label>
          <label class="adm-field" style="flex:1">
            <span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span>
            <input data-key="label" type="text" value="${esc(it.label)}" placeholder="Label">
          </label>
          <label class="adm-field" style="flex:1">
            <span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span>
            <input data-key="anchor" type="text" value="${esc(it.anchor)}" placeholder="#section">
          </label>
        </div>
        <div class="cms-coll-actions">
          <label class="hero-toggle" title="Visible"><input data-key="visible" type="checkbox" ${it.visible !== false ? 'checked' : ''}><span>Show</span></label>
          <button type="button" class="icon-btn danger" data-act="del" data-idx="${idx}" title="Delete"><svg class="ic"><use href="#i-trash"/></svg></button>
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
            <span class="adm-eyebrow"><i>N</i>Navigation · Singleton</span>
            <h2 class="adm-title">Edit <em>navigation.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="nSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="nRevert" ${dirty ? '' : 'disabled'}><svg class="ic"><use href="#i-close"/></svg><span>Revert</span></button>
            <button type="button" class="btn btn-solid" id="nPublish"><svg class="ic"><use href="#i-check"/></svg><span>Publish</span></button>
          </div>
        </header>

        <form id="nForm" class="adm-form" autocomplete="off">

          <fieldset class="hero-fs">
            <legend>Logo</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="nLogo" type="text" value="${esc(d.logo.text)}" placeholder="Simon">
              </label>
              <label class="adm-field" style="flex:0 0 90px">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="nLogoAcc" type="text" maxlength="3" value="${esc(d.logo.accent)}" placeholder=".">
              </label>
            </div>
          </fieldset>

          <fieldset class="hero-fs">
            <legend>Navigation items</legend>
            <ul class="cms-coll-list" id="nList">
              ${d.items.slice().sort((a,b) => (a.order||0)-(b.order||0)).map((it,i,a) => itemRow(it,i,a.length)).join('')}
            </ul>
            <button type="button" class="btn btn-ghost cms-add" id="nAdd"><svg class="ic"><use href="#i-plus"/></svg><span>Add nav item</span></button>
          </fieldset>

          <fieldset class="hero-fs">
            <legend>Résumé link</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="nRLbl" type="text" value="${esc(d.resume.label)}" placeholder="Résumé">
              </label>
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span>
                <input id="nRHref" type="text" value="${esc(d.resume.href)}" placeholder="assets/Resume.pdf">
              </label>
            </div>

            <!-- PDF upload — embeds the file as a data URL into the href.
                 No backend required; keep under ~2 MB so localStorage holds. -->
            <div class="hero-row">
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-download"/></svg></span>
                <input id="nRUpload" type="file" accept="application/pdf,.pdf">
              </label>
              <span class="cms-hint" id="nRMeta" style="flex:1;margin:0;align-self:center"></span>
            </div>

            <div class="hero-row">
              <label class="hero-toggle"><input id="nRTab" type="checkbox" ${d.resume.new_tab ? 'checked' : ''}><span>Open in new tab</span></label>
              <label class="hero-toggle"><input id="nRShow" type="checkbox" ${d.resume.visible !== false ? 'checked' : ''}><span>Visible</span></label>
            </div>
          </fieldset>

          <fieldset class="hero-fs">
            <legend>CTA button (top-right)</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="nCLbl" type="text" value="${esc(d.cta.label)}" placeholder="Hire me">
              </label>
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span>
                <input id="nCHref" type="text" value="${esc(d.cta.href)}" placeholder="#contact">
              </label>
            </div>
            <label class="hero-toggle"><input id="nCShow" type="checkbox" ${d.cta.visible !== false ? 'checked' : ''}><span>Visible</span></label>
          </fieldset>

        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const list = $('#nList'), saveEl = $('#nSave'), pubBtn = $('#nPublish'), revBtn = $('#nRevert');
    let current = clone(initial);

    function read() {
      const items = [];
      list.querySelectorAll('.cms-coll-row').forEach((li, idx) => {
        items.push({
          id: li.dataset.id,
          num:     li.querySelector('[data-key="num"]').value,
          label:   li.querySelector('[data-key="label"]').value,
          anchor:  li.querySelector('[data-key="anchor"]').value,
          visible: li.querySelector('[data-key="visible"]').checked,
          order: idx
        });
      });
      current = {
        logo: { text: $('#nLogo').value, accent: $('#nLogoAcc').value },
        items,
        resume: { label: $('#nRLbl').value, href: $('#nRHref').value, new_tab: $('#nRTab').checked, visible: $('#nRShow').checked },
        cta:    { label: $('#nCLbl').value, href: $('#nCHref').value, visible: $('#nCShow').checked }
      };
      return current;
    }

    const saver = autosave({ statusEl: saveEl, read: () => read(), save: (d) => ds.saveDraft(d), onSaved: refresh });
    function refresh() { const dirty = ds.isDirty(); revBtn.disabled = !dirty; if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync'; }

    $('#nForm').addEventListener('input', () => saver.trigger());
    $('#nForm').addEventListener('change', () => saver.trigger());

    /* PDF upload → data: URL into the href field */
    const upload = $('#nRUpload'), hrefIn = $('#nRHref'), meta = $('#nRMeta');
    function showHrefMeta() {
      const v = (hrefIn.value || '').trim();
      if (!v) { meta.textContent = ''; return; }
      if (v.startsWith('data:')) {
        const kb = Math.round(v.length / 1024);
        meta.innerHTML = `<b>Embedded PDF</b> · ${kb.toLocaleString()} KB`;
      } else {
        meta.innerHTML = `<b>External path</b> · ${esc(v.length > 56 ? v.slice(0, 28) + '…' + v.slice(-24) : v)}`;
      }
    }
    hrefIn.addEventListener('input', showHrefMeta);
    upload.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const sizeMB = (file.size / 1024 / 1024).toFixed(2);
      if (file.size > 4 * 1024 * 1024) {
        if (!confirm(`This PDF is ${sizeMB} MB. Embedding it will use a lot of browser storage and may exceed the 5–10 MB quota.\n\nRecommended: drop the PDF into your assets folder and paste the path instead.\n\nEmbed anyway?`)) {
          upload.value = ''; return;
        }
      }
      const reader = new FileReader();
      reader.onload = () => {
        hrefIn.value = reader.result;
        showHrefMeta();
        saver.trigger();
        upload.value = '';
      };
      reader.onerror = () => alert('Failed to read PDF: ' + (reader.error && reader.error.message));
      reader.readAsDataURL(file);
    });
    showHrefMeta();

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act="del"]'); if (!btn) return;
      read();
      current.items.splice(+btn.dataset.idx, 1);
      current.items.forEach((it, i) => it.order = i);
      list.innerHTML = current.items.map((it,i,a) => itemRow(it,i,a.length)).join('');
      saver.trigger();
    });

    dragList(list, {
      rowSelector: '.cms-coll-row',
      onReorder: (from, to) => {
        read();
        const item = current.items.splice(from, 1)[0];
        current.items.splice(to, 0, item);
        current.items.forEach((it, i) => it.order = i);
        list.innerHTML = current.items.map((it,i,a) => itemRow(it,i,a.length)).join('');
        saver.trigger();
      }
    });

    $('#nAdd').addEventListener('click', () => {
      read();
      const num = String(current.items.length + 1).padStart(2, '0');
      current.items.push({ id: uid('n_'), num, label: 'New item', anchor: '#', visible: true, order: current.items.length });
      list.innerHTML = current.items.map((it,i,a) => itemRow(it,i,a.length)).join('');
      saver.trigger();
    });

    pubBtn.addEventListener('click', () => { read(); ds.saveDraft(current); ds.publish(); saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved'; refresh(); setTimeout(() => { saveEl.dataset.state = ''; refresh(); }, 1500); });
    revBtn.addEventListener('click', () => { if (!confirm('Discard draft?')) return; ds.revert(); const f = ds.loadDraft(); panel.innerHTML = form(f); wire(panel, f); });
    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });

    refresh();
  }

  const adminModule = { type: TYPE, label: 'Navigation', icon: 'i-grid', group: 'content', order: 10, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); } };

  window.CMS.nav = { TYPE, DEFAULT, render, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({ type: TYPE, label: 'Navigation', icon: 'i-grid', group: 'content', order: 10, singleton: true, render, adminModule });
})();
