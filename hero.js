/* =========================================================
   CMS — Hero singleton
   ---------------------------------------------------------
   One file owns:
     1. DEFAULT (seed) data + schema documentation
     2. load() / save() against window.CMS.store
     3. render(target) — fills the public .hero element with
        the SAME HTML, classes, and reveal hooks as before
     4. adminModule — mounts the editor (form + live preview
        + autosave + publish toggle) into an admin panel.
   ========================================================= */
(function () {
  'use strict';

  if (!window.CMS || !window.CMS.store) {
    console.error('[CMS/hero] store not loaded — load js/cms/store.js first');
    return;
  }

  const TYPE = 'hero';
  const store = window.CMS.store;

  /* =========================================================
     JSON STRUCTURE (also the seed if nothing is stored yet)
     =========================================================
     {
       published: boolean,            // public site shows it?
       status: {
         open:  boolean,              // show the status pill?
         label: string                // "Open to work"
       },
       name: { first, last },         // <h1>{first}<em>{last}</em></h1>
       role: string,                  // "Motion & Graphic Designer"
       location: string,              // "Bangalore, IN"
       portrait: string,              // image path / URL / data:
       portrait_alt: string,
       portrait_caption: string,      // shown in the figcaption pill
       buttons: {
         primary:   { label, href, open_new_tab },
         secondary: { label, href, open_new_tab }
       },
       stats: [
         { value, suffix, label },    // 3 items
         ...
       ],
       updated_at: ISO timestamp       // injected by store.put()
     }
     ========================================================= */
  const DEFAULT = {
    published: true,
    status: { open: true, label: 'Open to work' },
    name: { first: 'Simon', last: 'Selvam' },
    role: 'Motion & Graphic Designer',
    location: 'Bangalore, IN',
    portrait: 'assets/Simon Selvam.jpeg',
    portrait_alt: 'Portrait of Simon Selvam',
    portrait_caption: 'Available now',
    buttons: {
      primary:   { label: 'View work', href: '#work', open_new_tab: false },
      secondary: { label: 'Résumé', href: 'assets/Resume_Apr 2025.pdf', open_new_tab: true }
    },
    stats: [
      { value: 3, suffix: '+', label: 'Years of experience' },
      { value: 4, suffix: '+', label: 'Studios worked' },
      { value: 6, suffix: '+', label: 'Design domains' }
    ]
  };

  function load() {
    const stored = store.get(TYPE);
    return stored ? mergeDeep(DEFAULT, stored) : clone(DEFAULT);
  }

  function save(data) {
    return store.put(TYPE, data);
  }

  /* ---------- tiny helpers ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function mergeDeep(base, over) {
    const out = clone(base);
    Object.keys(over || {}).forEach(k => {
      if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k])) {
        out[k] = mergeDeep(base[k] || {}, over[k]);
      } else {
        out[k] = over[k];
      }
    });
    return out;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function encPath(p) {
    if (!p) return '';
    if (/^(https?:|data:|blob:|#|\/)/.test(p)) return p;
    return p.split('/').map(encodeURIComponent).join('/');
  }

  /* =========================================================
     PUBLIC RENDERER
     Outputs the EXACT same markup the original hardcoded hero
     used — same classes, same reveal animation hooks, same
     [data-count] counters, same scroll cue.
     ========================================================= */
  function render(target) {
    if (!target) return;
    const d = load();

    // Unpublished singleton: hide entirely
    if (d.published === false) {
      target.hidden = true;
      target.innerHTML = '';
      return;
    }
    target.hidden = false;

    const statusPill = d.status && d.status.open && d.status.label
      ? `<span class="status reveal"><span class="status-dot"></span>${esc(d.status.label)}</span>`
      : '';

    const btnPrimary = d.buttons.primary && d.buttons.primary.label
      ? `<a class="btn btn-solid" href="${esc(d.buttons.primary.href || '#')}"`
        + (d.buttons.primary.open_new_tab ? ' target="_blank" rel="noopener"' : '')
        + `><span>${esc(d.buttons.primary.label)}</span>`
        + `<svg class="ic"><use href="#i-arrow"/></svg></a>`
      : '';

    const btnSecondary = d.buttons.secondary && d.buttons.secondary.label
      ? `<a class="btn btn-ghost" href="${esc(encPath(d.buttons.secondary.href || '#'))}"`
        + (d.buttons.secondary.open_new_tab ? ' target="_blank" rel="noopener"' : '')
        + `><svg class="ic"><use href="#i-arrow-ur"/></svg>`
        + `<span>${esc(d.buttons.secondary.label)}</span></a>`
      : '';

    const statTiles = (d.stats || []).map(s => `
      <div class="stat">
        <b data-count="${esc(s.value)}" data-suffix="${esc(s.suffix || '')}">0</b>
        <span>${esc(s.label)}</span>
      </div>
    `).join('');

    const portraitImg = d.portrait
      ? `<img src="${esc(encPath(d.portrait))}" alt="${esc(d.portrait_alt || '')}"`
        + ` onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'portrait-fallback',textContent:'SS'}))">`
      : `<div class="portrait-fallback">SS</div>`;

    target.innerHTML = `
      <div class="hero-inner">
        <div class="hero-left">
          ${statusPill}
          <h1 class="reveal" style="--d:.05s">${esc(d.name.first)}<br><em>${esc(d.name.last)}</em></h1>
          <p class="role reveal" style="--d:.12s">
            <svg class="ic"><use href="#i-spark"/></svg>${esc(d.role)}
            <span class="dot-sep"></span>
            <svg class="ic"><use href="#i-pin"/></svg>${esc(d.location)}
          </p>
          <div class="hero-actions reveal" style="--d:.2s">
            ${btnPrimary}
            ${btnSecondary}
          </div>
          <div class="hero-stats reveal" style="--d:.28s">
            ${statTiles}
          </div>
        </div>
        <div class="hero-right reveal" style="--d:.18s">
          <figure class="portrait">
            ${portraitImg}
            <figcaption class="portrait-tag"><span class="status-dot"></span>${esc(d.portrait_caption || '')}</figcaption>
          </figure>
        </div>
      </div>
      <a class="scroll-cue" href="#about" aria-label="Scroll down"><span class="mouse"></span></a>
    `;
  }

  /* =========================================================
     ADMIN MODULE
     Mounts an editor (form + autosave + publish toggle +
     live mini-preview) into a host element on the admin page.
     ========================================================= */
  const adminModule = {
    type: TYPE,
    label: 'Hero',
    icon: 'i-spark',
    singleton: true,
    mount(panel) {
      const data = load();
      panel.innerHTML = formMarkup(data);
      wireForm(panel, data);
    }
  };

  function formMarkup(d) {
    return `
      <div class="hero-admin">
        <header class="hero-admin-head">
          <div>
            <span class="adm-eyebrow"><i>H</i>Hero · Singleton</span>
            <h2 class="adm-title">Edit <em>hero section.</em></h2>
          </div>
          <div class="hero-admin-meta">
            <span class="hero-save" id="heroSaveStatus" data-state="">Saved</span>
            <label class="hero-publish">
              <input type="checkbox" id="heroPublished" ${d.published !== false ? 'checked' : ''}>
              <span>Published</span>
            </label>
          </div>
        </header>

        <div class="hero-admin-grid">

          <form id="heroForm" class="adm-form hero-form" autocomplete="off">

            <fieldset class="hero-fs">
              <legend>Status badge</legend>
              <div class="hero-row">
                <label class="adm-field" style="flex:1">
                  <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                  <input id="hStatusLabel" type="text" value="${esc(d.status.label)}" placeholder="Open to work">
                </label>
                <label class="hero-toggle">
                  <input type="checkbox" id="hStatusOpen" ${d.status.open ? 'checked' : ''}>
                  <span>Show</span>
                </label>
              </div>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Name</legend>
              <div class="hero-row">
                <label class="adm-field">
                  <span class="adm-label"><svg class="ic"><use href="#i-user"/></svg></span>
                  <input id="hNameFirst" type="text" value="${esc(d.name.first)}" placeholder="First">
                </label>
                <label class="adm-field">
                  <span class="adm-label"><svg class="ic"><use href="#i-user"/></svg></span>
                  <input id="hNameLast" type="text" value="${esc(d.name.last)}" placeholder="Last">
                </label>
              </div>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Subtitle</legend>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-spark"/></svg></span>
                <input id="hRole" type="text" value="${esc(d.role)}" placeholder="Motion & Graphic Designer">
              </label>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-pin"/></svg></span>
                <input id="hLocation" type="text" value="${esc(d.location)}" placeholder="Bangalore, IN">
              </label>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Portrait</legend>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-image"/></svg></span>
                <input id="hPortrait" type="text" value="${esc(d.portrait)}" placeholder="assets/your-photo.jpg">
              </label>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-image"/></svg></span>
                <input id="hPortraitUpload" type="file" accept="image/*">
              </label>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="hPortraitCaption" type="text" value="${esc(d.portrait_caption)}" placeholder="Available now">
              </label>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Primary button</legend>
              <div class="hero-row">
                <label class="adm-field">
                  <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                  <input id="hBtn1Label" type="text" value="${esc(d.buttons.primary.label)}" placeholder="View work">
                </label>
                <label class="adm-field">
                  <span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span>
                  <input id="hBtn1Href" type="text" value="${esc(d.buttons.primary.href)}" placeholder="#work">
                </label>
              </div>
              <label class="hero-toggle">
                <input type="checkbox" id="hBtn1New" ${d.buttons.primary.open_new_tab ? 'checked' : ''}>
                <span>Open in new tab</span>
              </label>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Secondary button (Résumé)</legend>
              <div class="hero-row">
                <label class="adm-field">
                  <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                  <input id="hBtn2Label" type="text" value="${esc(d.buttons.secondary.label)}" placeholder="Résumé">
                </label>
                <label class="adm-field">
                  <span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span>
                  <input id="hBtn2Href" type="text" value="${esc(d.buttons.secondary.href)}" placeholder="assets/Resume.pdf">
                </label>
              </div>
              <label class="hero-toggle">
                <input type="checkbox" id="hBtn2New" ${d.buttons.secondary.open_new_tab ? 'checked' : ''}>
                <span>Open in new tab</span>
              </label>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Stats</legend>
              ${(d.stats || []).map((s, i) => `
                <div class="hero-row hero-stat-row">
                  <label class="adm-field" style="flex:0 0 90px">
                    <span class="adm-label"><svg class="ic"><use href="#i-grid"/></svg></span>
                    <input data-stat="${i}" data-key="value" type="number" value="${esc(s.value)}" placeholder="3" min="0">
                  </label>
                  <label class="adm-field" style="flex:0 0 80px">
                    <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                    <input data-stat="${i}" data-key="suffix" type="text" value="${esc(s.suffix)}" placeholder="+" maxlength="3">
                  </label>
                  <label class="adm-field" style="flex:1">
                    <span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span>
                    <input data-stat="${i}" data-key="label" type="text" value="${esc(s.label)}" placeholder="Years of experience">
                  </label>
                </div>
              `).join('')}
            </fieldset>

          </form>

          <aside class="hero-preview">
            <span class="hero-preview-label">Live preview</span>
            <div class="hero-preview-body" id="heroPreview"></div>
            <p class="hero-preview-hint">Reload the main site to see changes there.</p>
          </aside>

        </div>
      </div>
    `;
  }

  function wireForm(panel, initial) {
    const form    = panel.querySelector('#heroForm');
    const status  = panel.querySelector('#heroSaveStatus');
    const publish = panel.querySelector('#heroPublished');
    const preview = panel.querySelector('#heroPreview');
    const upload  = panel.querySelector('#hPortraitUpload');
    const portrait = panel.querySelector('#hPortrait');

    let current = clone(initial);
    let saveTimer = null;

    function readForm() {
      current = {
        published: publish.checked,
        status: {
          open: panel.querySelector('#hStatusOpen').checked,
          label: panel.querySelector('#hStatusLabel').value
        },
        name: {
          first: panel.querySelector('#hNameFirst').value,
          last:  panel.querySelector('#hNameLast').value
        },
        role: panel.querySelector('#hRole').value,
        location: panel.querySelector('#hLocation').value,
        portrait: portrait.value,
        portrait_alt: current.portrait_alt,
        portrait_caption: panel.querySelector('#hPortraitCaption').value,
        buttons: {
          primary: {
            label: panel.querySelector('#hBtn1Label').value,
            href:  panel.querySelector('#hBtn1Href').value,
            open_new_tab: panel.querySelector('#hBtn1New').checked
          },
          secondary: {
            label: panel.querySelector('#hBtn2Label').value,
            href:  panel.querySelector('#hBtn2Href').value,
            open_new_tab: panel.querySelector('#hBtn2New').checked
          }
        },
        stats: [0, 1, 2].map(i => ({
          value:  parseInt(panel.querySelector(`[data-stat="${i}"][data-key="value"]`).value, 10) || 0,
          suffix: panel.querySelector(`[data-stat="${i}"][data-key="suffix"]`).value,
          label:  panel.querySelector(`[data-stat="${i}"][data-key="label"]`).value
        }))
      };
    }

    function renderPreview() {
      const d = current;
      const previewHtml = `
        <div class="hero-mini ${d.published === false ? 'is-unpublished' : ''}">
          ${d.status.open ? `<span class="hero-mini-status"><span class="status-dot"></span>${esc(d.status.label)}</span>` : ''}
          <div class="hero-mini-row">
            <div class="hero-mini-text">
              <h3 class="hero-mini-name">${esc(d.name.first)}<br><em>${esc(d.name.last)}</em></h3>
              <p class="hero-mini-role">${esc(d.role)} · ${esc(d.location)}</p>
              <div class="hero-mini-actions">
                <span class="hero-mini-btn primary">${esc(d.buttons.primary.label || '—')}</span>
                <span class="hero-mini-btn ghost">${esc(d.buttons.secondary.label || '—')}</span>
              </div>
              <div class="hero-mini-stats">
                ${d.stats.map(s => `<div><b>${esc(s.value)}${esc(s.suffix)}</b><span>${esc(s.label)}</span></div>`).join('')}
              </div>
            </div>
            ${d.portrait
              ? `<div class="hero-mini-portrait" style="background-image:url('${esc(encPath(d.portrait))}')"></div>`
              : '<div class="hero-mini-portrait is-empty">SS</div>'}
          </div>
          ${d.published === false ? '<span class="hero-mini-flag">Hidden — public site will not show this</span>' : ''}
        </div>
      `;
      preview.innerHTML = previewHtml;
    }

    function setStatus(text, state) {
      status.textContent = text;
      status.dataset.state = state || '';
    }

    function scheduleSave() {
      readForm();
      renderPreview();
      setStatus('Saving…', 'saving');
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        try {
          save(current);
          setStatus('Saved ✓', 'saved');
          // fade after a moment
          setTimeout(() => { if (status.dataset.state === 'saved') setStatus('Saved', ''); }, 1500);
        } catch (e) {
          setStatus('Save failed', 'error');
        }
      }, 400);
    }

    // Any input or change in the form → autosave
    form.addEventListener('input', scheduleSave);
    form.addEventListener('change', scheduleSave);
    publish.addEventListener('change', scheduleSave);

    // Portrait upload → embed as data URL into the portrait path field
    upload.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        portrait.value = reader.result;
        scheduleSave();
        upload.value = '';
      };
      reader.readAsDataURL(file);
    });

    // Last-chance save on tab close
    window.addEventListener('beforeunload', () => {
      try { readForm(); save(current); } catch {}
    });

    renderPreview();
  }

  /* =========================================================
     EXPORT
     ========================================================= */
  window.CMS = window.CMS || {};
  window.CMS.hero = {
    TYPE,
    DEFAULT,
    load,
    save,
    render,
    adminModule
  };

  // Register with the sidebar / renderer registry if available
  if (window.CMS.registry) {
    window.CMS.registry.register({
      type: TYPE, label: 'Hero', icon: 'i-spark',
      group: 'content', order: 20, singleton: true,
      render, adminModule
    });
  }
})();
