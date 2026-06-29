/* =========================================================
   CMS — Portfolio Grid layout (singleton)
   ---------------------------------------------------------
   Centralised grid settings (mode, columns, gap, radius,
   aspect ratio) plus a live preview. Settings are applied
   to the public site as CSS custom properties on
   <html> + a class on .work-grid; per-card sizing comes
   from the existing project record's `size` field
   (small | medium | large | wide | tall | featured).
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone } = window.CMS.h;
  const { autosave } = window.CMS.widgets;

  const TYPE = 'portfolioGrid';
  const DEFAULT = {
    mode: 'grid',                  // 'grid' | 'masonry'
    columns: { desktop: 5, tablet: 3, mobile: 2 },
    gap: 14,                       // px
    card_radius: 8,                // px
    aspect: '808/632',             // CSS aspect-ratio
    hover_zoom: true,
    show_title_on_hover: true
  };

  const ASPECTS = [
    { v: '808/632', l: 'Standard · 808:632' },
    { v: '4/3',     l: 'Classic · 4:3' },
    { v: '3/2',     l: 'Photo · 3:2' },
    { v: '16/9',    l: 'Widescreen · 16:9' },
    { v: '1/1',     l: 'Square · 1:1' },
    { v: '3/4',     l: 'Portrait · 3:4' }
  ];

  function load() { return window.CMS.store.get(TYPE) || clone(DEFAULT); }
  function save(d) { return window.CMS.store.put(TYPE, d); }

  /* ---------- Apply CSS variables + grid mode class ---------- */
  function apply() {
    const d = load();
    const root = document.documentElement;
    root.style.setProperty('--pg-cols-desktop', d.columns.desktop);
    root.style.setProperty('--pg-cols-tablet',  d.columns.tablet);
    root.style.setProperty('--pg-cols-mobile',  d.columns.mobile);
    root.style.setProperty('--pg-gap',          d.gap + 'px');
    root.style.setProperty('--pg-radius',       d.card_radius + 'px');
    root.style.setProperty('--pg-aspect',       d.aspect);
    document.querySelectorAll('.work-grid').forEach(g => {
      g.classList.toggle('is-masonry', d.mode === 'masonry');
      g.classList.toggle('no-zoom',    d.hover_zoom === false);
      g.classList.toggle('no-title',   d.show_title_on_hover === false);
    });
  }

  /* ---------- Admin form ---------- */
  function form(d) {
    return `
      <div class="cms-editor">
        <header class="cms-editor-head">
          <div>
            <span class="adm-eyebrow"><i>G</i>Portfolio grid · Layout</span>
            <h2 class="adm-title">Edit <em>grid layout.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="pgSave" data-state="">Saved</span>
            <button type="button" class="btn btn-ghost" id="pgReset"><svg class="ic"><use href="#i-logout"/></svg><span>Reset defaults</span></button>
          </div>
        </header>

        <div class="cms-editor-grid">
          <form id="pgForm" class="adm-form" autocomplete="off">

            <fieldset class="hero-fs">
              <legend>Layout mode</legend>
              <div class="pg-mode-row">
                <label class="pg-mode-card" data-val="grid">
                  <input type="radio" name="pgMode" value="grid" ${d.mode === 'grid' ? 'checked' : ''}>
                  <div class="pg-mode-preview pg-mode-preview-grid">
                    <span></span><span></span><span></span><span></span>
                    <span></span><span></span><span></span><span></span>
                  </div>
                  <div class="pg-mode-meta"><b>Grid</b><span>Uniform cards · Behance-style</span></div>
                </label>
                <label class="pg-mode-card" data-val="masonry">
                  <input type="radio" name="pgMode" value="masonry" ${d.mode === 'masonry' ? 'checked' : ''}>
                  <div class="pg-mode-preview pg-mode-preview-masonry">
                    <span></span><span></span><span></span>
                    <span></span><span></span><span></span>
                  </div>
                  <div class="pg-mode-meta"><b>Masonry</b><span>Natural heights · Pinterest-style</span></div>
                </label>
              </div>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Columns per breakpoint</legend>
              <div class="pg-slider"><label>Desktop · <b id="pgColsDV">${d.columns.desktop}</b></label>
                <input id="pgColsD" type="range" min="2" max="8" value="${d.columns.desktop}"></div>
              <div class="pg-slider"><label>Tablet · <b id="pgColsTV">${d.columns.tablet}</b></label>
                <input id="pgColsT" type="range" min="1" max="6" value="${d.columns.tablet}"></div>
              <div class="pg-slider"><label>Mobile · <b id="pgColsMV">${d.columns.mobile}</b></label>
                <input id="pgColsM" type="range" min="1" max="3" value="${d.columns.mobile}"></div>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Spacing &amp; corners</legend>
              <div class="pg-slider"><label>Gap · <b id="pgGapV">${d.gap}px</b></label>
                <input id="pgGap" type="range" min="0" max="40" value="${d.gap}"></div>
              <div class="pg-slider"><label>Card corner · <b id="pgRadV">${d.card_radius}px</b></label>
                <input id="pgRad" type="range" min="0" max="28" value="${d.card_radius}"></div>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Aspect ratio</legend>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-image"/></svg></span>
                <select id="pgAspect">
                  ${ASPECTS.map(a => `<option value="${a.v}" ${a.v === d.aspect ? 'selected' : ''}>${a.l}</option>`).join('')}
                </select>
              </label>
              <p class="cms-hint">Only applies in <b>Grid</b> mode. Masonry uses natural image heights.</p>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Behaviour</legend>
              <label class="hero-toggle"><input id="pgZoom"  type="checkbox" ${d.hover_zoom ? 'checked' : ''}><span>Image zoom on hover</span></label>
              <label class="hero-toggle"><input id="pgTitle" type="checkbox" ${d.show_title_on_hover ? 'checked' : ''}><span>Show project title on hover</span></label>
            </fieldset>

          </form>

          <aside class="cms-preview">
            <span class="cms-preview-label">Live preview</span>
            <div class="pg-preview" id="pgPreview"></div>
            <p class="cms-preview-hint">Card sizes (small/medium/large/wide/tall/featured) are set per project in the <b>Projects</b> editor.</p>
          </aside>
        </div>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const saveEl = $('#pgSave'), prev = $('#pgPreview');
    let current = clone(initial);

    function read() {
      current = {
        mode: panel.querySelector('input[name="pgMode"]:checked').value,
        columns: {
          desktop: +$('#pgColsD').value,
          tablet:  +$('#pgColsT').value,
          mobile:  +$('#pgColsM').value
        },
        gap: +$('#pgGap').value,
        card_radius: +$('#pgRad').value,
        aspect: $('#pgAspect').value,
        hover_zoom: $('#pgZoom').checked,
        show_title_on_hover: $('#pgTitle').checked
      };
      // Mirror values into the live labels
      $('#pgColsDV').textContent = current.columns.desktop;
      $('#pgColsTV').textContent = current.columns.tablet;
      $('#pgColsMV').textContent = current.columns.mobile;
      $('#pgGapV').textContent = current.gap + 'px';
      $('#pgRadV').textContent = current.card_radius + 'px';
      return current;
    }

    /* Live preview — mini grid using the chosen settings. Sample cards
       include each size variant so the user can see all behaviours. */
    const SAMPLE = [
      { s: 'featured' }, { s: 'medium' }, { s: 'medium' },
      { s: 'wide' },     { s: 'tall' },
      { s: 'medium' },   { s: 'medium' },
      { s: 'large' },    { s: 'small' }, { s: 'medium' }
    ];
    function renderPreview() {
      const d = current;
      const isMasonry = d.mode === 'masonry';
      const cards = SAMPLE.map((c, i) => `
        <div class="pg-card" data-size="${c.s}" style="--h:${80 + (i*13)%70}px">
          <span class="pg-card-tag">${c.s}</span>
        </div>
      `).join('');
      prev.innerHTML = `
        <div class="pg-grid ${isMasonry ? 'is-masonry' : ''}"
             style="--cols:${d.columns.desktop};--gap:${Math.max(4, d.gap/2)}px;--r:${d.card_radius/2}px;--ar:${d.aspect.replace(':','/')}">
          ${cards}
        </div>
      `;
    }

    const saver = autosave({
      statusEl: saveEl,
      read: () => read(),
      save: (d) => { save(d); apply(); },
      onSaved: () => {}
    });

    panel.querySelector('#pgForm').addEventListener('input', () => { saver.trigger(); renderPreview(); });
    panel.querySelector('#pgForm').addEventListener('change', () => { saver.trigger(); renderPreview(); });

    $('#pgReset').addEventListener('click', () => {
      if (!confirm('Reset all grid settings to defaults?')) return;
      save(clone(DEFAULT)); apply();
      panel.innerHTML = form(load()); wire(panel, load());
    });

    window.addEventListener('beforeunload', () => { try { read(); save(current); } catch {} });

    renderPreview();
  }

  const adminModule = {
    type: TYPE, label: 'Grid layout', icon: 'i-grid', group: 'content', order: 45, singleton: true,
    mount(panel) { const d = load(); panel.innerHTML = form(d); wire(panel, d); }
  };

  window.CMS = window.CMS || {};
  window.CMS.portfolioGrid = { TYPE, DEFAULT, load, save, apply, adminModule };

  window.CMS.registry && window.CMS.registry.register({
    type: TYPE, label: 'Grid layout', icon: 'i-grid', group: 'content', order: 45,
    singleton: true, render: apply, adminModule
  });
})();
