/* =========================================================
   CMS — Dashboard (overview, jump-to-section cards)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.registry) return;
  const { esc } = window.CMS.h;

  function mount(panel) {
    const sections = window.CMS.registry.all().filter(s => s.adminModule);
    const grouped = {
      content:  sections.filter(s => (s.group || 'content') === 'content'),
      site:     sections.filter(s => s.group === 'site'),
      settings: sections.filter(s => s.group === 'settings')
    };

    function statusFor(s) {
      // For DraftStore-backed singletons, expose draft/published status
      const ds = (window.CMS[s.type] && window.CMS[s.type].ds);
      if (!ds || !ds.isPublished) return '';
      const dirty = ds.isDirty();
      const published = ds.isPublished();
      if (!published) return '<span class="cms-dash-card-meta"><b>Draft only</b></span>';
      if (dirty)      return '<span class="cms-dash-card-meta"><b>Live</b> · draft changes</span>';
      return '<span class="cms-dash-card-meta"><b>Live</b> · in sync</span>';
    }

    function group(label, items) {
      if (!items.length) return '';
      return `
        <div>
          <span class="cms-side-group-label">${esc(label)}</span>
          <div class="cms-dash-grid">
            ${items.map(s => `
              <button type="button" class="cms-dash-card" data-view="${esc(s.type)}">
                <svg class="ic"><use href="#${esc(s.icon || 'i-grid')}"/></svg>
                <span class="cms-dash-card-title">${esc(s.label)}</span>
                ${statusFor(s)}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    panel.innerHTML = `
      <div class="cms-dash">
        <div>
          <span class="adm-eyebrow"><i>0</i>Dashboard</span>
          <h2 class="adm-title">Welcome <em>back.</em></h2>
        </div>
        ${group('Content', grouped.content)}
        ${group('Site',    grouped.site)}
        ${group('Settings',grouped.settings)}
      </div>
    `;

    panel.addEventListener('click', (e) => {
      const card = e.target.closest('[data-view]');
      if (!card) return;
      const view = card.dataset.view;
      // Tell the admin shell to switch views
      document.dispatchEvent(new CustomEvent('cms:goto', { detail: { view } }));
    });
  }

  const adminModule = { type: 'dashboard', label: 'Dashboard', icon: 'i-grid', group: 'site', order: 1, mount };

  window.CMS = window.CMS || {};
  window.CMS.dashboard = { adminModule };
  window.CMS.registry.register({ type: 'dashboard', label: 'Dashboard', icon: 'i-grid', group: 'site', order: 1, adminModule });
})();
