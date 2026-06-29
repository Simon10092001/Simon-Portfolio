/* =========================================================
   CMS — Contact info (shared singleton)
   ---------------------------------------------------------
   One form for email / phone / WhatsApp. On save, the values
   fan out to every place they appear:
     · contact.email                 (Contact section CTA)
     · contact.phone                 (Contact section)
     · contact.socials[email|phone|whatsapp].href
     · floating WhatsApp FAB on index.html
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone } = window.CMS.h;
  const { autosave } = window.CMS.widgets;

  const TYPE = 'contactinfo';
  const DEFAULT = {
    email: 'simonselvam82@gmail.com',
    phone: '+918220824751',
    whatsapp: '918220824751',   // digits only — used in wa.me/<digits>
    whatsapp_message: 'Hi Simon, I found your portfolio.'
  };

  function load() {
    const stored = window.CMS.store.get(TYPE);
    return stored || clone(DEFAULT);
  }
  function save(data) {
    return window.CMS.store.put(TYPE, data);
  }

  /* ---------- Helpers ---------- */
  function mailto(addr) { return addr ? `mailto:${addr}` : ''; }
  function telLink(p)   { return p ? `tel:${(p || '').replace(/\s+/g, '')}` : ''; }
  function waLink(num, msg) {
    if (!num) return '';
    const clean = (num + '').replace(/\D/g, '');
    const m = msg ? `?text=${encodeURIComponent(msg)}` : '';
    return `https://wa.me/${clean}${m}`;
  }

  /* ---------- Public renderer — updates non-section UI (the FAB) ---------- */
  function apply() {
    const d = load();
    const fab = document.querySelector('.fab');
    if (fab) {
      const href = waLink(d.whatsapp, d.whatsapp_message);
      if (href) fab.href = href;
    }
  }

  /* ---------- Fanout to the Contact section's storage ---------- */
  function fanout(d) {
    if (window.CMS.contact && window.CMS.contact.ds) {
      const c = window.CMS.contact.ds.loadDraft();
      c.email = d.email;
      c.phone = d.phone;
      c.socials = (c.socials || []).map(s => {
        const id = s.id || '';
        if (id === 'so_em' || s.icon === 'i-mail') s.href = mailto(d.email);
        if (id === 'so_ph' || s.icon === 'i-phone') s.href = telLink(d.phone);
        if (id === 'so_wa' || s.icon === 'i-whatsapp') s.href = waLink(d.whatsapp, d.whatsapp_message);
        return s;
      });
      window.CMS.contact.ds.saveDraft(c);
    }
  }
  function publishAll() {
    if (window.CMS.contact && window.CMS.contact.ds) window.CMS.contact.ds.publish();
  }

  /* ---------- Admin form ---------- */
  function form(d) {
    return `
      <div class="cms-editor">
        <header class="cms-editor-head">
          <div>
            <span class="adm-eyebrow"><i>C</i>Contact info · Shared</span>
            <h2 class="adm-title">Edit <em>contact details.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="ciSave" data-state="">In sync</span>
            <button type="button" class="btn btn-solid" id="ciPublish">
              <svg class="ic"><use href="#i-check"/></svg><span>Publish everywhere</span>
            </button>
          </div>
        </header>

        <form id="ciForm" class="adm-form" autocomplete="off">
          <fieldset class="hero-fs">
            <legend>One set of details, used everywhere</legend>
            <p class="cms-hint" style="margin:0 0 10px">
              These three values appear on the <b>Contact section</b>, the
              <b>social row</b>, and the <b>floating WhatsApp button</b>. Edit
              them here once and every link updates.
            </p>

            <div class="hero-row">
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-mail"/></svg></span>
                <input id="ciEmail" type="email" value="${esc(d.email)}" placeholder="you@example.com">
              </label>
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-phone"/></svg></span>
                <input id="ciPhone" type="tel" value="${esc(d.phone)}" placeholder="+91 8220 82 4751">
              </label>
            </div>

            <div class="hero-row">
              <label class="adm-field" style="flex:1">
                <span class="adm-label"><svg class="ic"><use href="#i-whatsapp"/></svg></span>
                <input id="ciWa" type="text" value="${esc(d.whatsapp)}" placeholder="918220824751 (country code + number, digits only)">
              </label>
              <label class="adm-field" style="flex:2">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="ciWaMsg" type="text" value="${esc(d.whatsapp_message)}" placeholder="Pre-filled WhatsApp message (optional)">
              </label>
            </div>
          </fieldset>

          <fieldset class="hero-fs">
            <legend>Resolved links · preview</legend>
            <ul class="ci-preview" id="ciPrev"></ul>
          </fieldset>
        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const saveEl = $('#ciSave'), prev = $('#ciPrev');
    let current = clone(initial);

    function read() {
      current = {
        email: $('#ciEmail').value.trim(),
        phone: $('#ciPhone').value.trim(),
        whatsapp: $('#ciWa').value.trim(),
        whatsapp_message: $('#ciWaMsg').value
      };
      return current;
    }

    function renderPrev() {
      const d = current;
      const rows = [
        { ic: 'i-mail',    label: 'Email',    href: mailto(d.email) },
        { ic: 'i-phone',   label: 'Phone',    href: telLink(d.phone) },
        { ic: 'i-whatsapp',label: 'WhatsApp', href: waLink(d.whatsapp, d.whatsapp_message) }
      ];
      prev.innerHTML = rows.map(r => `
        <li class="ci-preview-row">
          <svg class="ic"><use href="#${r.ic}"/></svg>
          <div>
            <b>${r.label}</b>
            ${r.href
              ? `<a href="${esc(r.href)}" target="_blank" rel="noopener">${esc(r.href)}</a>`
              : `<span class="cms-hint" style="margin:0">— not set —</span>`}
          </div>
        </li>
      `).join('');
    }

    const saver = autosave({
      statusEl: saveEl,
      read: () => read(),
      save: (d) => { save(d); fanout(d); apply(); },
      onSaved: () => {}
    });

    $('#ciForm').addEventListener('input', () => { saver.trigger(); renderPrev(); });

    $('#ciPublish').addEventListener('click', () => {
      read(); save(current); fanout(current); apply(); publishAll();
      saveEl.textContent = 'Published everywhere ✓'; saveEl.dataset.state = 'saved';
      setTimeout(() => { saveEl.dataset.state = ''; saveEl.textContent = 'In sync'; }, 1800);
    });

    window.addEventListener('beforeunload', () => { try { read(); save(current); fanout(current); } catch {} });

    renderPrev();
  }

  const adminModule = {
    type: TYPE, label: 'Contact info', icon: 'i-phone', group: 'site', order: 6,
    mount(panel) { const d = load(); panel.innerHTML = form(d); wire(panel, d); }
  };

  window.CMS = window.CMS || {};
  window.CMS.contactinfo = { TYPE, DEFAULT, load, save, fanout, publishAll, apply, adminModule };

  window.CMS.registry && window.CMS.registry.register({
    type: TYPE, label: 'Contact info', icon: 'i-phone', group: 'site', order: 6, singleton: true,
    render: apply,     // public site: apply WhatsApp FAB href on boot
    adminModule
  });
})();
