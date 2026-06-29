/* =========================================================
   CMS — SEO (singleton, applied to <head> at runtime)
   ========================================================= */
(function () {
  'use strict';
  if (!window.CMS || !window.CMS.store) return;
  const { esc, clone } = window.CMS.h;
  const { DraftStore, autosave } = window.CMS.widgets;

  const TYPE = 'seo';
  const DEFAULT = {
    title: 'Simon Selvam — Motion & Graphic Designer',
    description: 'Simon Selvam — Motion Graphic Designer, Graphic Designer & Video Editor, Bangalore. 3+ years across brand identity, print, social media and motion.',
    keywords: 'motion graphics, graphic design, brand identity, video editing, Bangalore',
    author: 'Simon Selvam',
    canonical: 'https://simonselvam.com/',
    og_title: 'Simon Selvam — Motion & Graphic Designer',
    og_description: 'Brand identity, print, social media & motion. 3+ years crafting work that moves.',
    og_image: 'assets/Simon Selvam.jpeg',
    og_type: 'website',
    twitter_card: 'summary_large_image',
    theme_color: '#F3F0EA'
  };
  const ds = DraftStore(TYPE, DEFAULT);

  /* On the public page, apply SEO meta tags at render time */
  function render() {
    const d = ds.loadPublished();
    setMeta('title', d.title);
    setMeta('description', d.description);
    setMeta('keywords', d.keywords);
    setMeta('author', d.author);
    setMeta('theme-color', d.theme_color);
    setProp('og:type', d.og_type);
    setProp('og:title', d.og_title || d.title);
    setProp('og:description', d.og_description || d.description);
    setProp('og:image', d.og_image);
    setProp('og:url', d.canonical);
    setMetaName('twitter:card', d.twitter_card);
    setLink('canonical', d.canonical);
    if (d.title) document.title = d.title;
  }

  function setMeta(name, content) {
    if (content == null) return;
    let el = document.querySelector(`meta[name="${name}"]`);
    if (!el) { el = document.createElement('meta'); el.name = name; document.head.appendChild(el); }
    el.content = content;
  }
  function setMetaName(name, content) { setMeta(name, content); }
  function setProp(prop, content) {
    if (content == null) return;
    let el = document.querySelector(`meta[property="${prop}"]`);
    if (!el) { el = document.createElement('meta'); el.setAttribute('property', prop); document.head.appendChild(el); }
    el.content = content;
  }
  function setLink(rel, href) {
    if (href == null) return;
    let el = document.querySelector(`link[rel="${rel}"]`);
    if (!el) { el = document.createElement('link'); el.rel = rel; document.head.appendChild(el); }
    el.href = href;
  }

  /* Admin */
  function form(d) {
    const dirty = ds.isDirty();
    return `
      <div class="cms-editor">
        <header class="cms-editor-head">
          <div>
            <span class="adm-eyebrow"><i>S</i>SEO · Singleton</span>
            <h2 class="adm-title">Edit <em>SEO &amp; meta tags.</em></h2>
          </div>
          <div class="cms-editor-meta">
            <span class="hero-save" id="oSave" data-state="">${dirty ? 'Draft' : 'In sync'}</span>
            <button type="button" class="btn btn-ghost" id="oRevert" ${dirty ? '' : 'disabled'}><svg class="ic"><use href="#i-close"/></svg><span>Revert</span></button>
            <button type="button" class="btn btn-solid" id="oPublish"><svg class="ic"><use href="#i-check"/></svg><span>Publish</span></button>
          </div>
        </header>

        <div class="cms-editor-grid">
          <form id="oForm" class="adm-form" autocomplete="off">
            <fieldset class="hero-fs">
              <legend>Page meta</legend>
              <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="oTitle" type="text" value="${esc(d.title)}" placeholder="Page title"></label>
              <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><textarea id="oDesc" rows="3" placeholder="Meta description">${esc(d.description)}</textarea></label>
              <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="oKw" type="text" value="${esc(d.keywords)}" placeholder="keyword, keyword, keyword"></label>
              <div class="hero-row">
                <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-user"/></svg></span><input id="oAuth" type="text" value="${esc(d.author)}" placeholder="Author"></label>
                <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-link"/></svg></span><input id="oCanon" type="text" value="${esc(d.canonical)}" placeholder="https://yoursite.com/"></label>
              </div>
              <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="oTheme" type="text" value="${esc(d.theme_color)}" placeholder="#F3F0EA"></label>
            </fieldset>

            <fieldset class="hero-fs">
              <legend>Open Graph / social sharing</legend>
              <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><input id="oOgT" type="text" value="${esc(d.og_title)}" placeholder="OG title"></label>
              <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-edit"/></svg></span><textarea id="oOgD" rows="2" placeholder="OG description">${esc(d.og_description)}</textarea></label>
              <label class="adm-field"><span class="adm-label"><svg class="ic"><use href="#i-image"/></svg></span><input id="oOgI" type="text" value="${esc(d.og_image)}" placeholder="assets/og-cover.jpg"></label>
              <div class="hero-row">
                <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="oOgTy" type="text" value="${esc(d.og_type)}" placeholder="website"></label>
                <label class="adm-field" style="flex:1"><span class="adm-label"><svg class="ic"><use href="#i-tag"/></svg></span><input id="oTw" type="text" value="${esc(d.twitter_card)}" placeholder="summary_large_image"></label>
              </div>
            </fieldset>
          </form>

          <aside class="cms-preview">
            <span class="cms-preview-label">Search-result preview</span>
            <div id="oPrev"></div>
            <p class="cms-preview-hint">SEO changes apply on next page load.</p>
          </aside>
        </div>
      </div>
    `;
  }

  function wire(panel, initial) {
    const $ = (s) => panel.querySelector(s);
    const saveEl = $('#oSave'), pubBtn = $('#oPublish'), revBtn = $('#oRevert'), prev = $('#oPrev');
    let current = clone(initial);
    function read() {
      current = {
        title: $('#oTitle').value, description: $('#oDesc').value, keywords: $('#oKw').value,
        author: $('#oAuth').value, canonical: $('#oCanon').value, theme_color: $('#oTheme').value,
        og_title: $('#oOgT').value, og_description: $('#oOgD').value, og_image: $('#oOgI').value,
        og_type: $('#oOgTy').value, twitter_card: $('#oTw').value
      };
      return current;
    }
    function renderPrev() {
      const d = current;
      prev.innerHTML = `
        <div class="cms-serp">
          <span class="cms-serp-url">${esc(d.canonical || 'https://yoursite.com/')}</span>
          <span class="cms-serp-title">${esc(d.title || 'Untitled')}</span>
          <span class="cms-serp-desc">${esc(d.description || '')}</span>
        </div>
      `;
    }
    const saver = autosave({ statusEl: saveEl, read, save: (d) => ds.saveDraft(d), onSaved: refresh });
    function refresh() { const dirty = ds.isDirty(); revBtn.disabled = !dirty; if (!saveEl.dataset.state) saveEl.textContent = dirty ? 'Draft · unpublished changes' : 'In sync'; }
    $('#oForm').addEventListener('input', () => { saver.trigger(); renderPrev(); });
    $('#oForm').addEventListener('change', () => { saver.trigger(); renderPrev(); });
    pubBtn.addEventListener('click', () => { read(); ds.saveDraft(current); ds.publish(); saveEl.textContent = 'Published ✓'; saveEl.dataset.state = 'saved'; refresh(); setTimeout(() => { saveEl.dataset.state = ''; refresh(); }, 1500); });
    revBtn.addEventListener('click', () => { if (!confirm('Discard draft?')) return; ds.revert(); const f = ds.loadDraft(); panel.innerHTML = form(f); wire(panel, f); });
    window.addEventListener('beforeunload', () => { try { read(); ds.saveDraft(current); } catch {} });
    renderPrev(); refresh();
  }

  const adminModule = { type: TYPE, label: 'SEO settings', icon: 'i-globe', group: 'settings', order: 200, singleton: true,
    mount(panel) { const d = ds.loadDraft(); panel.innerHTML = form(d); wire(panel, d); } };

  window.CMS.seo = { TYPE, DEFAULT, render, adminModule, ds };
  window.CMS.registry && window.CMS.registry.register({ type: TYPE, label: 'SEO settings', icon: 'i-globe', group: 'settings', order: 200, singleton: true, render, adminModule });
})();
