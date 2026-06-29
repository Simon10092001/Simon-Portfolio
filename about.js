/* =========================================================
   CMS — About (singleton, draft/publish)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return console.error('[CMS/about] missing deps');
  const { esc, clone, uid } = window.CMS.h;
  const { DraftStore, autosave, iconOptions, dragList } = window.CMS.widgets;

  const TYPE = 'about';

  const DEFAULT = {
    eyebrow_number: '01',
    eyebrow: 'About',
    title_pre: 'Designer, animator',
    title_em: '& storyteller.',
    description: '',
    cards: [
      { id: 'c_loc', icon: 'i-pin',  label: 'Location',   value: 'Bangalore, India',        href: '',                                  order: 0 },
      { id: 'c_exp', icon: 'i-cal',  label: 'Experience', value: '3+ Years',                href: '',                                  order: 1 },
      { id: 'c_edu', icon: 'i-cap',  label: 'Education',  value: 'Motion Graphics · MAAC',  href: '',                                  order: 2 },
      { id: 'c_eml', icon: 'i-mail', label: 'Email',      value: 'simonselvam82@gmail.com', href: 'mailto:simonselvam82@gmail.com',    order: 3 }
    ]
  };

  const ds = DraftStore(TYPE, DEFAULT);

  /* ---------- Public renderer ---------- */
  function render(target) {
    if (!target) return;
    const d = ds.loadPublished();
    const orderedCards = (d.cards || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const desc = (d.description && d.description.trim())
      ? `<p class="about-desc">${esc(d.description)}</p>` : '';
    const cards = orderedCards.map(c => {
      const inner =
        `<svg class="ic"><use href="#${esc(c.icon || 'i-grid')}"/></svg>` +
        `<div><span>${esc(c.label)}</span><b>${esc(c.value)}</b></div>`;
      return c.href
        ? `<a class="fact" href="${esc(c.href)}">${inner}</a>`
        : `<div class="fact">${inner}</div>`;
    }).join('');
    target.innerHTML = `
      <div class="container about-grid">
        <div class="reveal">
          <span class="eyebrow"><i>${esc(d.eyebrow_number)}</i>${esc(d.eyebrow)}</span>
          <h2 class="display">${esc(d.title_pre)} <em>${esc(d.title_em)}</em></h2>
          ${desc}
        </div>
        <div class="about-cards reveal">${cards}</div>
      </div>
    `;
  }

  /* ---------- Admin module ---------- */
  function cardRow(c, idx, total) {
    return `
      <li class="about-card-row" draggable="true" data-idx="${idx}" data-id="${esc(c.id)}">
        <span class="about-card-handle" title="Drag">⋮⋮</span>
        <div class="about-card-fields">
          <div class="hero-row">
            <label class="adm-field about-card-icon">
              <span class="adm-label"><svg class="ic"><use href="#${esc(c.icon || 'i-grid')}"/></svg></span>
              <select data-key="icon">${iconOptions(c.icon || 'i-grid')}</select>
            </label>
            <label class="adm-field" style="flex:1">
              <span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span>
              <input data-key="label" type="text" value="${esc(c.label)}" placeholder="Label">
            </label>
          </div>
          <div class="hero-row">
            <label class="adm-field" style="flex:1">
              <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
              <input data-key="value" type="text" value="${esc(c.value)}" placeholder="Value">
            </label>
            <label class="adm-field" style="flex:1">
              <span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span>
              <input data-key="href" type="text" value="${esc(c.href || '')}" placeholder="mailto:  tel:  https:">
            </label>
          </div>
        </div>
        <div class="about-card-actions">
          <button type="button" class="icon-btn" data-cact="up"   data-idx="${idx}" title="Up"   ${idx === 0 ? 'disabled' : ''}><svg class="ic" style="transform:rotate(-90deg)"><use href="#i-arrow"/></svg></button>
          <button type="button" class="icon-btn" data-cact="down" data-idx="${idx}" title="Down" ${idx === total - 1 ? 'disabled' : ''}><svg class="ic" style="transform:rotate(90deg)"><use href="#i-arrow"/></svg></button>
          <button type="button" class="icon-btn danger" data-cact="del" data-idx="${idx}" title="Delete"><svg class="ic"><use href="#i-trash"/></svg></button>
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
            <span class="adm-eyebrow"><i>A</i>About · Singleton</span>
            <h2 class="adm-title">Edit <em>about section.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="aSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="aRevert" ${dirty ? '' : 'disabled'}>
              <svg class="ic"><use href="#i-close"/></svg><span>Revert</span>
            </button>
            <button type="button" class="btn btn-solid" id="aPublish">
              <svg class="ic"><use href="#i-check"/></svg><span>Publish</span>
            </button>
          </div>
        </header>

        <div class="cms-editor-grid">
          <form id="aForm" class="adm-form" autocomplete="off">
            <fieldset class="hero-fs">
              <legend>Eyebrow</legend>
              <div class="hero-row">
                <label class="adm-field" style="flex:0 0 110px">
                  <span class="adm-label"><svg class="ic"><use href="#i-grid"/></svg></span>
                  <input id="aEN" type="text" maxlength="3" value="${esc(d.eyebrow_number)}" placeholder="01">
                </label>
                <label class="adm-field" style="flex:1">
                  <span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span>
                  <input id="aEL" type="text" value="${esc(d.eyebrow)}" placeholder="About">
                </label>
              </div>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Heading</legend>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="aTP" type="text" value="${esc(d.title_pre)}" placeholder="Designer, animator">
              </label>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <input id="aTE" type="text" value="${esc(d.title_em)}" placeholder="& storyteller.">
              </label>
              <p class="cms-hint">Second line renders in italic.</p>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Description <span class="cms-opt">optional</span></legend>
              <label class="adm-field">
                <span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span>
                <textarea id="aD" rows="3" placeholder="Leave empty to keep section title-only.">${esc(d.description)}</textarea>
              </label>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>About cards · Facts</legend>
              <ul class="about-cards-list" id="aCL">
                ${d.cards.slice().sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map((c, i, a) => cardRow(c, i, a.length)).join('')}
              </ul>
              <button type="button" class="btn btn-ghost cms-add" id="aAdd">
                <svg class="ic"><use href="#i-plus"/></svg><span>Add card</span>
              </button>
            </fieldset>
          </form>

          <aside class="cms-preview">
            <span class="cms-preview-label">Live preview · draft</span>
            <div id="aPrev"></div>
            <p class="cms-preview-hint">Public site shows the <b>published</b> version. Hit <b>Publish</b> to promote.</p>
          </aside>
        </div>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const list = $('#aCL'), saveEl = $('#aSave'), pubBtn = $('#aPublish'), revBtn = $('#aRevert'), prev = $('#aPrev');
    let current = clone(initial);

    function read() {
      const cards = [];
      list.querySelectorAll('.about-card-row').forEach((li, idx) => {
        cards.push({
          id: li.dataset.id,
          icon:  li.querySelector('[data-key="icon"]').value,
          label: li.querySelector('[data-key="label"]').value,
          value: li.querySelector('[data-key="value"]').value,
          href:  li.querySelector('[data-key="href"]').value,
          order: idx
        });
      });
      current = {
        eyebrow_number: $('#aEN').value, eyebrow: $('#aEL').value,
        title_pre: $('#aTP').value, title_em: $('#aTE').value,
        description: $('#aD').value, cards
      };
      return current;
    }

    function renderPrev() {
      const d = current;
      const cards = d.cards.map(c => `
        <div class="about-mini-fact">
          <svg class="ic"><use href="#${esc(c.icon || 'i-grid')}"/></svg>
          <div><span>${esc(c.label)}</span><b>${esc(c.value)}</b></div>
        </div>
      `).join('');
      prev.innerHTML = `
        <div class="about-mini">
          <span class="hero-mini-status">${esc(d.eyebrow_number)} · ${esc(d.eyebrow)}</span>
          <h3 class="hero-mini-name">${esc(d.title_pre)} <em>${esc(d.title_em)}</em></h3>
          ${d.description ? `<p class="about-mini-desc">${esc(d.description)}</p>` : ''}
          <div class="about-mini-cards">${cards}</div>
        </div>
      `;
    }

    const saver = autosave({
      statusEl: saveEl,
      read: () => read(),
      save: (data) => ds.saveDraft(data),
      onSaved: () => refreshChrome()
    });

    function refreshChrome() {
      const dirty = ds.isDirty();
      revBtn.disabled = !dirty;
      if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync';
    }

    function trigger() { read(); renderPrev(); saver.trigger(); }

    panel.querySelector('#aForm').addEventListener('input', trigger);
    panel.querySelector('#aForm').addEventListener('change', trigger);

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cact]'); if (!btn) return;
      const idx = +btn.dataset.idx; read();
      if (btn.dataset.cact === 'del') current.cards.splice(idx, 1);
      else if (btn.dataset.cact === 'up' && idx > 0)
        [current.cards[idx-1], current.cards[idx]] = [current.cards[idx], current.cards[idx-1]];
      else if (btn.dataset.cact === 'down' && idx < current.cards.length - 1)
        [current.cards[idx+1], current.cards[idx]] = [current.cards[idx], current.cards[idx+1]];
      current.cards.forEach((c, i) => c.order = i);
      list.innerHTML = current.cards.map((c, i, a) => cardRow(c, i, a.length)).join('');
      saver.trigger(); renderPrev();
    });

    dragList(list, {
      rowSelector: '.about-card-row',
      onReorder: (from, to) => {
        read();
        const item = current.cards.splice(from, 1)[0];
        current.cards.splice(to, 0, item);
        current.cards.forEach((c, i) => c.order = i);
        list.innerHTML = current.cards.map((c, i, a) => cardRow(c, i, a.length)).join('');
        saver.trigger(); renderPrev();
      }
    });

    panel.querySelector('#aAdd').addEventListener('click', () => {
      read();
      current.cards.push({ id: uid('c_'), icon: 'i-grid', label: 'New card', value: '', href: '', order: current.cards.length });
      list.innerHTML = current.cards.map((c, i, a) => cardRow(c, i, a.length)).join('');
      saver.trigger(); renderPrev();
    });

    pubBtn.addEventListener('click', () => {
      read(); ds.saveDraft(current); ds.publish();
      saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved';
      refreshChrome();
      setTimeout(() => { saveEl.dataset.state = ''; refreshChrome(); }, 1500);
    });

    revBtn.addEventListener('click', () => {
      if (!confirm('Discard draft and revert to the published version?')) return;
      ds.revert();
      const fresh = ds.loadDraft();
      panel.innerHTML = form(fresh); wire(panel, fresh);
    });

    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });

    renderPrev(); refreshChrome();
  }

  const adminModule = {
    type: TYPE, label: 'About', icon: 'i-user', group: 'content', order: 30, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); }
  };

  window.CMS.about = { TYPE, DEFAULT, render, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({
    type: TYPE, label: 'About', icon: 'i-user', group: 'content', order: 30,
    singleton: true, render, adminModule
  });
})();
