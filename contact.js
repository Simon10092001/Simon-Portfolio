/* =========================================================
   CMS — Contact (singleton)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone, uid } = window.CMS.h;
  const { DraftStore, autosave, iconOptions, dragList } = window.CMS.widgets;

  const TYPE = 'contact';
  const DEFAULT = {
    eyebrow_number: '06',
    eyebrow: 'Contact',
    title_pre: 'Let\'s build something',
    title_em: 'great.',
    email: 'simonselvam82@gmail.com',
    phone: '+918220824751',
    cta_email_label: 'Email me',
    cta_resume_label: 'Résumé',
    cta_resume_href: 'assets/Resume_Apr 2025.pdf',
    socials: [
      { id: 'so_em', icon: 'i-mail',      label: 'Email',     href: 'mailto:simonselvam82@gmail.com',         order: 0, visible: true },
      { id: 'so_ph', icon: 'i-phone',     label: 'Call',      href: 'tel:+918220824751',                      order: 1, visible: true },
      { id: 'so_wa', icon: 'i-whatsapp',  label: 'WhatsApp',  href: 'https://wa.me/918220824751',             order: 2, visible: true },
      { id: 'so_be', icon: 'i-behance',   label: 'Behance',   href: 'https://www.behance.net/ssimon3',        order: 3, visible: true },
      { id: 'so_ig', icon: 'i-instagram', label: 'Instagram', href: 'https://www.instagram.com/innovation_graphics10', order: 4, visible: true },
      { id: 'so_li', icon: 'i-linkedin',  label: 'LinkedIn',  href: 'https://www.linkedin.com/in/simon-s-3453b7212',   order: 5, visible: true }
    ]
  };
  const ds = DraftStore(TYPE, DEFAULT);

  function render(target) {
    if (!target) return;
    const d = ds.loadPublished();
    const socs = (d.socials || []).filter(s => s.visible !== false)
      .slice().sort((a,b) => (a.order||0)-(b.order||0))
      .map(s => `<a class="soc" href="${esc(s.href)}" target="_blank" rel="noopener" title="${esc(s.label)}" aria-label="${esc(s.label)}"><svg class="ic"><use href="#${esc(s.icon)}"/></svg></a>`)
      .join('');
    target.innerHTML = `
      <div class="container contact-inner reveal">
        <span class="eyebrow eyebrow--center"><i>${esc(d.eyebrow_number)}</i>${esc(d.eyebrow)}</span>
        <h2 class="display contact-title">${esc(d.title_pre)} <em>${esc(d.title_em)}</em></h2>
        <div class="contact-actions">
          <a class="btn btn-solid btn-lg" href="mailto:${esc(d.email)}"><svg class="ic"><use href="#i-mail"/></svg><span>${esc(d.cta_email_label)}</span></a>
          <a class="btn btn-ghost btn-lg" href="${esc(d.cta_resume_href)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-arrow-ur"/></svg><span>${esc(d.cta_resume_label)}</span></a>
        </div>
        <div class="social-row">${socs}</div>
      </div>
    `;
  }

  function socRow(s, idx, total) {
    return `
      <li class="cms-coll-row" draggable="true" data-idx="${idx}" data-id="${esc(s.id)}">
        <span class="cms-coll-handle">⋮⋮</span>
        <div class="hero-row" style="flex:1">
          <label class="adm-field" style="flex:0 0 140px"><span class="adm-label"><svg class="ic"><use href="#${esc(s.icon)}"/></svg></span><select data-key="icon">${iconOptions(s.icon)}</select></label>
          <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input data-key="label" type="text" value="${esc(s.label)}" placeholder="Platform"></label>
          <label class="adm-field" style="flex:2"><span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span><input data-key="href" type="text" value="${esc(s.href)}" placeholder="https://"></label>
        </div>
        <div class="cms-coll-actions">
          <label class="hero-toggle"><input data-key="visible" type="checkbox" ${s.visible !== false ? 'checked' : ''}><span>Show</span></label>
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
            <span class="adm-eyebrow"><i>C</i>Contact · Singleton</span>
            <h2 class="adm-title">Edit <em>contact section.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="cSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="cRevert" ${dirty ? '' : 'disabled'}><svg class="ic"><use href="#i-close"/></svg><span>Revert</span></button>
            <button type="button" class="btn btn-solid" id="cPublish"><svg class="ic"><use href="#i-check"/></svg><span>Publish</span></button>
          </div>
        </header>
        <form id="cForm" class="adm-form" autocomplete="off">
          <fieldset class="hero-fs">
            <legend>Section heading</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:0 0 110px"><span class="adm-label"><svg class="ic"><use href="#i-grid"/></svg></span><input id="cEN" type="text" maxlength="3" value="${esc(d.eyebrow_number)}"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="cEL" type="text" value="${esc(d.eyebrow)}"></label>
            </div>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="cTP" type="text" value="${esc(d.title_pre)}"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="cTE" type="text" value="${esc(d.title_em)}"></label>
            </div>
          </fieldset>
          <fieldset class="hero-fs">
            <legend>Primary CTAs</legend>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-mail"/></svg></span><input id="cEmail" type="text" value="${esc(d.email)}" placeholder="email@…"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="cEmlLbl" type="text" value="${esc(d.cta_email_label)}" placeholder="Email me"></label>
            </div>
            <div class="hero-row">
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="cResLbl" type="text" value="${esc(d.cta_resume_label)}" placeholder="Résumé"></label>
              <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span><input id="cResHref" type="text" value="${esc(d.cta_resume_href)}" placeholder="assets/…"></label>
            </div>
            <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-phone"/></svg></span><input id="cPhone" type="text" value="${esc(d.phone)}" placeholder="+91…"></label>
          </fieldset>
          <fieldset class="hero-fs">
            <legend>Social links</legend>
            <ul class="cms-coll-list" id="cList">
              ${d.socials.slice().sort((a,b)=>(a.order||0)-(b.order||0)).map((s,i,a)=>socRow(s,i,a.length)).join('')}
            </ul>
            <button type="button" class="btn btn-ghost cms-add" id="cAdd"><svg class="ic"><use href="#i-plus"/></svg><span>Add social</span></button>
          </fieldset>
        </form>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const list = $('#cList'), saveEl = $('#cSave'), pubBtn = $('#cPublish'), revBtn = $('#cRevert');
    let current = clone(initial);

    function read() {
      const socials = [];
      list.querySelectorAll('.cms-coll-row').forEach((li, idx) => {
        socials.push({
          id: li.dataset.id,
          icon: li.querySelector('[data-key="icon"]').value,
          label: li.querySelector('[data-key="label"]').value,
          href: li.querySelector('[data-key="href"]').value,
          visible: li.querySelector('[data-key="visible"]').checked,
          order: idx
        });
      });
      current = {
        eyebrow_number: $('#cEN').value, eyebrow: $('#cEL').value,
        title_pre: $('#cTP').value, title_em: $('#cTE').value,
        email: $('#cEmail').value, phone: $('#cPhone').value,
        cta_email_label: $('#cEmlLbl').value,
        cta_resume_label: $('#cResLbl').value,
        cta_resume_href: $('#cResHref').value,
        socials
      };
      return current;
    }
    const saver = autosave({ statusEl: saveEl, read, save: (d) => ds.saveDraft(d), onSaved: refresh });
    function refresh() { const dirty = ds.isDirty(); revBtn.disabled = !dirty; if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync'; }

    $('#cForm').addEventListener('input', () => saver.trigger());
    $('#cForm').addEventListener('change', () => saver.trigger());
    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act="del"]'); if (!btn) return;
      read(); current.socials.splice(+btn.dataset.idx, 1);
      current.socials.forEach((s, i) => s.order = i);
      list.innerHTML = current.socials.map((s,i,a)=>socRow(s,i,a.length)).join('');
      saver.trigger();
    });
    dragList(list, { rowSelector: '.cms-coll-row', onReorder: (from, to) => {
      read();
      const item = current.socials.splice(from, 1)[0];
      current.socials.splice(to, 0, item);
      current.socials.forEach((s, i) => s.order = i);
      list.innerHTML = current.socials.map((s,i,a)=>socRow(s,i,a.length)).join('');
      saver.trigger();
    }});
    $('#cAdd').addEventListener('click', () => {
      read();
      current.socials.push({ id: uid('so_'), icon: 'i-share', label: 'New', href: 'https://', visible: true, order: current.socials.length });
      list.innerHTML = current.socials.map((s,i,a)=>socRow(s,i,a.length)).join('');
      saver.trigger();
    });
    pubBtn.addEventListener('click', () => { read(); ds.saveDraft(current); ds.publish(); saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved'; refresh(); setTimeout(() => { saveEl.dataset.state = ''; refresh(); }, 1500); });
    revBtn.addEventListener('click', () => { if (!confirm('Discard draft?')) return; ds.revert(); const f = ds.loadDraft(); panel.innerHTML = form(f); wire(panel, f); });
    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });
    refresh();
  }

  const adminModule = { type: TYPE, label: 'Contact', icon: 'i-mail', group: 'content', order: 70, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); } };

  window.CMS.contact = { TYPE, DEFAULT, render, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({ type: TYPE, label: 'Contact', icon: 'i-mail', group: 'content', order: 70, singleton: true, render, adminModule });
})();
