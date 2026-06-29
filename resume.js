/* =========================================================
   CMS — Résumé (shared singleton)
   ---------------------------------------------------------
   One upload box. The saved file fans out to every place
   that references the résumé:
     · nav.resume.href           (top-right "Résumé" pill)
     · hero.buttons.secondary.href (hero ghost button)
     · contact.cta_resume_href   (contact "Résumé" CTA)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone } = window.CMS.h;
  const { autosave } = window.CMS.widgets;

  const TYPE = 'resume';
  const DEFAULT = {
    label: 'Résumé',
    href: 'assets/Resume_Apr 2025.pdf',
    filename: '',
    size: 0
  };

  function load() {
    const stored = window.CMS.store.get(TYPE);
    return stored || clone(DEFAULT);
  }
  function save(data) {
    return window.CMS.store.put(TYPE, data);
  }

  /* ---------- Public API ---------- */
  function getHref() { return (load().href || '').trim(); }
  function getLabel() { return (load().label || 'Résumé').trim(); }

  /* ---------- Fan-out: push current href/label into every section ---------- */
  function fanout(href, label) {
    // Nav (singleton with draft/publish)
    if (window.CMS.nav && window.CMS.nav.ds) {
      const d = window.CMS.nav.ds.loadDraft();
      d.resume = d.resume || {};
      d.resume.href = href;
      if (label) d.resume.label = label;
      window.CMS.nav.ds.saveDraft(d);
    }
    // Hero (flat singleton, no draft layer)
    if (window.CMS.hero && window.CMS.hero.load && window.CMS.hero.save) {
      const d = window.CMS.hero.load();
      d.buttons = d.buttons || {};
      d.buttons.secondary = d.buttons.secondary || {};
      d.buttons.secondary.href = href;
      if (label) d.buttons.secondary.label = label;
      window.CMS.hero.save(d);
    }
    // Contact (singleton with draft/publish)
    if (window.CMS.contact && window.CMS.contact.ds) {
      const d = window.CMS.contact.ds.loadDraft();
      d.cta_resume_href = href;
      if (label) d.cta_resume_label = label;
      window.CMS.contact.ds.saveDraft(d);
    }
  }

  function publishAll() {
    if (window.CMS.nav && window.CMS.nav.ds)     window.CMS.nav.ds.publish();
    if (window.CMS.contact && window.CMS.contact.ds) window.CMS.contact.ds.publish();
    // hero is immediate (no draft layer) — already live after save()
  }

  /* ---------- Admin UI ---------- */
  function form(d) {
    const isEmbedded = (d.href || '').startsWith('data:');
    const kb = isEmbedded ? Math.round(d.href.length / 1024).toLocaleString() : '';
    return `
      <div class="cms-editor">
        <header class="cms-editor-head">
          <div>
            <span class="adm-eyebrow"><i>R</i>Résumé · Shared</span>
            <h2 class="adm-title">Upload <em>your résumé.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="rSave" data-state="">In sync</span>
            <button type="button" class="btn btn-solid" id="rPublish">
              <svg class="ic"><use href="#i-check"/></svg><span>Publish everywhere</span>
            </button>
          </div>
        </header>

        <form id="rForm" class="adm-form" autocomplete="off">

          <fieldset class="hero-fs">
            <legend>One file, used everywhere</legend>
            <p class="cms-hint" style="margin:0 0 10px">
              The résumé set here is shared by the <b>top-nav button</b>,
              the <b>hero secondary button</b>, and the <b>contact CTA</b>.
              Drop a PDF here and every Résumé link updates at once.
            </p>

            <!-- Drop-zone upload -->
            <label class="resume-drop" id="rDrop">
              <input id="rUpload" type="file" accept="application/pdf,.pdf" hidden>
              <svg class="ic" style="width:32px;height:32px;color:var(--hi)"><use href="#i-download"/></svg>
              <b>Drop a PDF here or click to upload</b>
              <span class="cms-hint" style="margin:0">Recommended: ≤ 2 MB · larger files may exceed browser storage</span>
            </label>

            <!-- Current state -->
            <div class="resume-state" id="rState">
              ${d.href ? `
                <div class="resume-state-line">
                  <svg class="ic"><use href="#i-check"/></svg>
                  <div>
                    <b>${isEmbedded ? 'Embedded PDF' : 'External path'}</b>
                    ${isEmbedded
                      ? `<span class="resume-state-meta">${kb} KB${d.filename ? ' · ' + esc(d.filename) : ''}</span>`
                      : `<span class="resume-state-meta">${esc(d.href)}</span>`}
                  </div>
                </div>
              ` : `
                <div class="resume-state-line empty">
                  <svg class="ic"><use href="#i-close"/></svg>
                  <span>No résumé set yet — upload a PDF or paste a path below.</span>
                </div>
              `}
              <div class="resume-state-actions">
                ${d.href ? `<a class="btn btn-ghost" href="${esc(d.href)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-arrow-ur"/></svg><span>Preview</span></a>` : ''}
                ${d.href ? `<button type="button" class="btn btn-ghost" id="rClear"><svg class="ic"><use href="#i-trash"/></svg><span>Clear</span></button>` : ''}
              </div>
            </div>

            <div class="hero-row">
              <label class="adm-field" style="flex:0 0 200px">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="rLbl" type="text" value="${esc(d.label)}" placeholder="Résumé">
              </label>
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span>
                <input id="rHref" type="text" value="${esc(d.href)}" placeholder="assets/Resume.pdf or paste any URL">
              </label>
            </div>
          </fieldset>

        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const saveEl = $('#rSave'), drop = $('#rDrop'), upload = $('#rUpload');
    const hrefIn = $('#rHref'), lblIn = $('#rLbl');
    let current = clone(initial);

    function read() {
      current = {
        label: lblIn.value.trim() || 'Résumé',
        href: hrefIn.value.trim(),
        filename: current.filename || '',
        size: current.size || 0
      };
      return current;
    }

    const saver = autosave({
      statusEl: saveEl,
      read: () => read(),
      save: (d) => { save(d); fanout(d.href, d.label); },
      onSaved: () => {
        // Refresh the visible state pill
        const fresh = load();
        replaceState(fresh);
      }
    });

    function replaceState(d) {
      const isEmb = (d.href || '').startsWith('data:');
      const kb = isEmb ? Math.round(d.href.length / 1024).toLocaleString() : '';
      const stateEl = $('#rState');
      if (!stateEl) return;
      stateEl.outerHTML = `
        <div class="resume-state" id="rState">
          ${d.href ? `
            <div class="resume-state-line">
              <svg class="ic"><use href="#i-check"/></svg>
              <div>
                <b>${isEmb ? 'Embedded PDF' : 'External path'}</b>
                ${isEmb
                  ? `<span class="resume-state-meta">${kb} KB${d.filename ? ' · ' + esc(d.filename) : ''}</span>`
                  : `<span class="resume-state-meta">${esc(d.href)}</span>`}
              </div>
            </div>
          ` : `
            <div class="resume-state-line empty">
              <svg class="ic"><use href="#i-close"/></svg>
              <span>No résumé set yet — upload a PDF or paste a path.</span>
            </div>
          `}
          <div class="resume-state-actions">
            ${d.href ? `<a class="btn btn-ghost" href="${esc(d.href)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-arrow-ur"/></svg><span>Preview</span></a>` : ''}
            ${d.href ? `<button type="button" class="btn btn-ghost" id="rClear"><svg class="ic"><use href="#i-trash"/></svg><span>Clear</span></button>` : ''}
          </div>
        </div>
      `;
      bindClear();
    }

    function bindClear() {
      const clr = $('#rClear');
      if (!clr) return;
      clr.addEventListener('click', () => {
        if (!confirm('Remove the résumé from every section?')) return;
        hrefIn.value = '';
        current.filename = ''; current.size = 0;
        saver.trigger();
      });
    }

    function ingestFile(file) {
      if (!file) return;
      const sizeMB = (file.size / 1024 / 1024).toFixed(2);
      if (file.size > 4 * 1024 * 1024) {
        if (!confirm(`This PDF is ${sizeMB} MB. Embedding it may exceed browser storage.\n\nTip: drop the PDF into your assets/ folder and paste the path instead.\n\nEmbed anyway?`)) return;
      }
      const r = new FileReader();
      r.onload = () => {
        hrefIn.value = r.result;
        current.filename = file.name;
        current.size = file.size;
        saver.trigger();
      };
      r.onerror = () => alert('Failed to read PDF: ' + (r.error && r.error.message));
      r.readAsDataURL(file);
    }

    upload.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      ingestFile(f);
      e.target.value = '';
    });

    /* Drag & drop on the drop-zone */
    ['dragenter', 'dragover'].forEach(ev =>
      drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('drag-over'); }));
    ['dragleave', 'drop'].forEach(ev =>
      drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('drag-over'); }));
    drop.addEventListener('drop', (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && /\.pdf$|application\/pdf/i.test(f.name + ' ' + f.type)) ingestFile(f);
      else if (f) alert('Only PDF files are supported.');
    });

    /* Typed inputs */
    [hrefIn, lblIn].forEach(el => el.addEventListener('input', () => saver.trigger()));

    /* Publish — promotes draft on all sections that have draft/publish */
    $('#rPublish').addEventListener('click', () => {
      read(); save(current); fanout(current.href, current.label); publishAll();
      saveEl.textContent = 'Published everywhere ✓'; saveEl.dataset.state = 'saved';
      setTimeout(() => { saveEl.dataset.state = ''; saveEl.textContent = 'In sync'; }, 1800);
    });

    /* Last-chance save on tab close */
    window.addEventListener('beforeunload', () => { try { read(); save(current); fanout(current.href, current.label); } catch {} });

    bindClear();
  }

  const adminModule = {
    type: TYPE, label: 'Résumé', icon: 'i-download', group: 'site', order: 5,
    mount(panel) { const d = load(); panel.innerHTML = form(d); wire(panel, d); }
  };

  window.CMS = window.CMS || {};
  window.CMS.resume = { TYPE, DEFAULT, load, save, getHref, getLabel, fanout, publishAll, adminModule };

  window.CMS.registry && window.CMS.registry.register({
    type: TYPE, label: 'Résumé', icon: 'i-download', group: 'site', order: 5, singleton: true, adminModule
  });
})();
