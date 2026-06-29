/* =========================================================
   CMS — Site Settings (singleton + backup/restore)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone } = window.CMS.h;
  const { DraftStore, autosave } = window.CMS.widgets;

  const TYPE = 'settings';
  const DEFAULT = {
    site_name: 'Simon Selvam',
    site_tagline: 'Portfolio',
    default_theme: 'auto',   // 'light' | 'dark' | 'auto'
    primary_accent: '#C7B594',
    favicon: '',
    locale: 'en'
  };
  const ds = DraftStore(TYPE, DEFAULT);

  function apply() {
    const d = ds.loadPublished();
    if (d.default_theme && d.default_theme !== 'auto') {
      if (!localStorage.getItem('simon-theme')) {
        if (d.default_theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
        else document.documentElement.removeAttribute('data-theme');
      }
    }
    if (d.locale) document.documentElement.lang = d.locale;
  }

  /* ---------- Backup / restore everything ---------- */
  function exportAll() {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf('simon-cms:') === 0) out[k] = localStorage.getItem(k);
    }
    return out;
  }
  function importAll(blob) {
    if (!blob || typeof blob !== 'object') return false;
    Object.keys(blob).forEach(k => {
      if (k.indexOf('simon-cms:') === 0) localStorage.setItem(k, blob[k]);
    });
    return true;
  }

  function form(d) {
    const dirty = ds.isDirty();
    return `
      <div class="cms-editor">
        <header class="cms-editor-head">
          <div>
            <span class="adm-eyebrow"><i>S</i>Settings · Singleton</span>
            <h2 class="adm-title">Edit <em>site settings.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="stSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="stRevert" ${dirty ? '' : 'disabled'}><svg class="ic"><use href="#i-close"/></svg><span>Revert</span></button>
            <button type="button" class="btn btn-solid" id="stPublish"><svg class="ic"><use href="#i-check"/></svg><span>Publish</span></button>
          </div>
        </header>

        <form id="stForm" class="adm-form" autocomplete="off">
          <fieldset class="hero-fs">
            <legend>Site identity</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="stName" type="text" value="${esc(d.site_name)}" placeholder="Site name"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="stTag" type="text" value="${esc(d.site_tagline)}" placeholder="Tagline"></label>
            </div>
            <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-image"/></svg></span><input id="stFav" type="text" value="${esc(d.favicon)}" placeholder="Favicon path (optional)"></label>
          </fieldset>
          <fieldset class="hero-fs">
            <legend>Appearance</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-sun"/></svg></span>
                <select id="stTheme">
                  <option value="auto"  ${d.default_theme==='auto'?'selected':''}>Auto (respect user choice)</option>
                  <option value="light" ${d.default_theme==='light'?'selected':''}>Light by default</option>
                  <option value="dark"  ${d.default_theme==='dark'?'selected':''}>Dark by default</option>
                </select>
              </label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="stAcc" type="text" value="${esc(d.primary_accent)}" placeholder="#C7B594"></label>
              <label class="adm-field" style="flex:0 0 110px"><span class="adm-label"><svg class="ic"><use href="#i-globe"/></svg></span><input id="stLoc" type="text" maxlength="5" value="${esc(d.locale)}" placeholder="en"></label>
            </div>
          </fieldset>
          <fieldset class="hero-fs">
            <legend>Backup &amp; restore</legend>
            <p class="cms-hint">Every section's content is stored in <code>simon-cms:*</code> localStorage keys. Export for safekeeping, or restore from a JSON file.</p>
            <div class="hero-row">
              <button type="button" class="btn btn-ghost" id="stExport"><svg class="ic"><use href="#i-download"/></svg><span>Export all content</span></button>
              <label class="btn btn-ghost" style="cursor:pointer;position:relative;overflow:hidden">
                <svg class="ic"><use href="#i-plus"/></svg><span>Restore from file</span>
                <input id="stImport" type="file" accept="application/json" style="position:absolute;inset:0;opacity:0;cursor:pointer">
              </label>
            </div>
          </fieldset>
        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const saveEl = $('#stSave'), pubBtn = $('#stPublish'), revBtn = $('#stRevert');
    let current = clone(initial);
    function read() {
      current = {
        site_name: $('#stName').value, site_tagline: $('#stTag').value, favicon: $('#stFav').value,
        default_theme: $('#stTheme').value, primary_accent: $('#stAcc').value, locale: $('#stLoc').value
      };
      return current;
    }
    const saver = autosave({ statusEl: saveEl, read, save: (d) => ds.saveDraft(d), onSaved: refresh });
    function refresh() { const dirty = ds.isDirty(); revBtn.disabled = !dirty; if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync'; }
    $('#stForm').addEventListener('input', () => saver.trigger());
    $('#stForm').addEventListener('change', () => saver.trigger());
    pubBtn.addEventListener('click', () => { read(); ds.saveDraft(current); ds.publish(); apply(); saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved'; refresh(); setTimeout(() => { saveEl.dataset.state = ''; refresh(); }, 1500); });
    revBtn.addEventListener('click', () => { if (!confirm('Discard draft?')) return; ds.revert(); const f = ds.loadDraft(); panel.innerHTML = form(f); wire(panel, f); });

    $('#stExport').addEventListener('click', () => {
      const data = exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url; a.download = `simon-cms-backup-${stamp}.json`; a.click();
      URL.revokeObjectURL(url);
    });
    $('#stImport').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!confirm('Restore will overwrite ALL existing CMS content. Continue?')) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const blob = JSON.parse(r.result);
          importAll(blob);
          alert('Restore complete. Reloading…'); location.reload();
        } catch (err) { alert('Restore failed: ' + err.message); }
      };
      r.readAsText(file);
    });

    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });
    refresh();
  }

  const adminModule = { type: TYPE, label: 'Site settings', icon: 'i-grid', group: 'settings', order: 220, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); } };

  window.CMS.settings = { TYPE, DEFAULT, apply, exportAll, importAll, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({ type: TYPE, label: 'Site settings', icon: 'i-grid', group: 'settings', order: 220, singleton: true, adminModule });
})();
