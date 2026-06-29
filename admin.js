/* Simon Selvam — Admin (minimalist, premium)
   Self-contained localStorage CMS — icon-driven UI */
(() => {
  'use strict';

  /* ---------- Tokens ---------- */
  const AUTH_KEY = 'simon-adm-auth';
  const STORE_KEY = 'simon-adm-projects-v2';   // schema includes images array
  // Demo credentials (matches the original portfolio's local-mode flow)
  const VALID = { user: 'simon', pass: '12345' };

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const stored = localStorage.getItem('simon-theme');
  if (stored) root.setAttribute('data-theme', stored);
  document.getElementById('themeBtn')?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (next === 'light') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', next);
    localStorage.setItem('simon-theme', next);
  });

  /* ---------- Elements ---------- */
  const loginEl = document.getElementById('login');
  const dashEl = document.getElementById('dash');

  /* ---------- LOGIN ---------- */
  const loginForm = document.getElementById('loginForm');
  const loginErr = document.getElementById('loginErr');
  const pEye = document.getElementById('pEye');
  const pInput = document.getElementById('p');

  pEye?.addEventListener('click', () => {
    const visible = pInput.type === 'text';
    pInput.type = visible ? 'password' : 'text';
    pEye.classList.toggle('on', !visible);
  });

  function gotoDash() {
    loginEl.hidden = true;
    loginEl.style.display = 'none';
    dashEl.hidden = false;
    buildSidebar();
    render();
    renderTools();
    // Restore last view (default: dashboard)
    let last = 'dashboard';
    try { last = localStorage.getItem('simon-cms-last-view') || 'dashboard'; } catch {}
    if (!document.querySelector(`.cms-view[data-view="${last}"]`)) last = 'dashboard';
    setActiveView(last);
  }
  function gotoLogin() {
    loginEl.hidden = false;
    loginEl.style.display = '';
    dashEl.hidden = true;
  }

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('u').value.trim();
    const p = pInput.value;
    if (u === VALID.user && p === VALID.pass) {
      sessionStorage.setItem(AUTH_KEY, '1');
      loginErr.classList.remove('show');
      gotoDash();
    } else {
      loginErr.classList.add('show');
      pInput.value = '';
      pInput.focus();
    }
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_KEY);
    gotoLogin();
  });

  /* ---------- Storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    // Seed defaults — mirror the projects shown on the public site,
    // with full images arrays so the media editor is populated.
    const seed = [
      { id: id(), title: 'Vehicle Wrap · Brand Identity', cat: 'branding', status: 'published',
        cover: 'assets/Visiting Card/Polivu.jpg',
        images: [
          'assets/Visiting Card/Polivu.jpg',
          'assets/Visiting Card/Tupberry.jpeg',
          'assets/Visiting Card/RK.jpg',
          'assets/Visiting Card/Jessika VC.jpg',
          'assets/Visiting Card/yjj.jpg',
          'assets/Visiting Card/090d19222670257.67eadee63dc85.jpg',
          'assets/Vanu Jewels.jpg'
        ],
        link: 'https://www.behance.net/ssimon3' },
      { id: id(), title: 'Logo & Brand Identity', cat: 'branding', status: 'published',
        cover: 'assets/Brand Identity/design-a-creative-logo-and-complete-branding-kit-for-you-0ae3.jpg',
        images: [
          'assets/Brand Identity/design-a-creative-logo-and-complete-branding-kit-for-you-0ae3.jpg',
          'assets/Logo/logo moo rest 1.jpg'
        ],
        link: 'https://www.behance.net/ssimon3' },
      { id: id(), title: 'Editorial · Kindergarten Books', cat: 'print', status: 'published',
        cover: 'assets/Book/images.jpg',
        images: [
          'assets/Book/images.jpg',
          'assets/Book/360_F_229446376_OLuIhMz5fxBypuU45CpkY4E2PjzXK9hY.jpg'
        ],
        link: 'https://www.behance.net/ssimon3' },
      { id: id(), title: 'Social Media System', cat: 'social', status: 'published',
        cover: 'assets/Social Media/INSTAGRAM.jpg',
        images: [
          'assets/Social Media/INSTAGRAM.jpg',
          'assets/Social Media/Artboard 1.jpg',
          'assets/Social Media/04-07-2025 (1).jpg',
          'assets/Social Media/04-07-2025 (2).jpg',
          'assets/Social Media/04-07-2025 (3).jpg',
          'assets/Social Media/04-07-2025 (4).jpg',
          'assets/Social Media/23-04-2024 (2).jpg',
          'assets/Social Media/watch 1.jpg',
          'assets/Social Media/phot poster.jpg',
          'assets/Social Media/phot poster BOOK NOW.jpg',
          'assets/Social Media/man dress post (ind).jpg',
          'assets/Social Media/google-phone.gif',
          'assets/Social Media/google-phon-2.gif',
          'assets/Social Media/google-phone-3.gif'
        ],
        link: 'https://www.behance.net/ssimon3' },
      { id: id(), title: 'Flyers & Posters', cat: 'print', status: 'published',
        cover: 'assets/Flyer/Flyer_v3_pr.jpg',
        images: [
          'assets/Flyer/Flyer_v3_pr.jpg',
          'assets/Flyer/Flyer_v3_pr_.jpg',
          'assets/Flyer/Artboard 1pr.jpg',
          'assets/Flyer/TIPS.jpg',
          'assets/Flyer/Tupberry-flyer.jpg',
          'assets/Flyer/tuperrt Flyer.jpeg'
        ],
        link: 'https://www.behance.net/ssimon3' },
      { id: id(), title: 'Apparel · Print', cat: 'print', status: 'draft',
        cover: 'assets/Print Design/T shart.jpg',
        images: ['assets/Print Design/T shart.jpg'],
        link: '' },
      { id: id(), title: 'Motion Reel', cat: 'motion', status: 'published',
        cover: 'assets/Video/InShot_20230705_161136350.mp4',
        images: [
          'assets/Video/InShot_20230705_161136350.mp4',
          'assets/Video/InShot_20230707_205744236.mp4'
        ],
        link: 'https://www.instagram.com/innovation_graphics10' }
    ];
    save(seed);
    return seed;
  }
  function save(list) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
      return true;
    } catch (err) {
      // Most likely QuotaExceededError — usually from large media data URLs
      console.error('[admin] save failed:', err);
      toast('Storage full — remove large uploads');
      return false;
    }
  }
  function id() { return 'p_' + Math.random().toString(36).slice(2, 9); }

  /* ---------- Tools storage (shared with main site) ---------- */
  const TOOLS_KEY = 'simon-tools';
  const FIGMA_SVG =
    '<svg viewBox="0 0 38 57" aria-hidden="true">' +
    '<path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/>' +
    '<path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/>' +
    '<path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/>' +
    '<path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/>' +
    '<path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/>' +
    '</svg>';
  const DEFAULT_TOOLS = [
    { id:'t_ps', name:'Adobe Photoshop',     type:'mono', glyph:'Ps', bg:'#001E36', fg:'#31A8FF' },
    { id:'t_ai', name:'Adobe Illustrator',   type:'mono', glyph:'Ai', bg:'#330000', fg:'#FF9A00' },
    { id:'t_id', name:'Adobe InDesign',      type:'mono', glyph:'Id', bg:'#49021F', fg:'#FF3F92' },
    { id:'t_ae', name:'Adobe After Effects', type:'mono', glyph:'Ae', bg:'#00005B', fg:'#9999FF' },
    { id:'t_pr', name:'Adobe Premiere Pro',  type:'mono', glyph:'Pr', bg:'#2A0634', fg:'#EA77FF' },
    { id:'t_lr', name:'Adobe Lightroom',     type:'mono', glyph:'Lr', bg:'#001E36', fg:'#31A8FF' },
    { id:'t_fg', name:'Figma',               type:'svg',  svg:FIGMA_SVG },
    { id:'t_cd', name:'CorelDRAW',           type:'image', image:'assets/Tools Logos/coreldraw-icon.svg' },
    { id:'t_cl', name:'Claude AI',           type:'image', image:'assets/Tools Logos/claude-ai-icon.svg' },
    { id:'t_cv', name:'Canva',               type:'image', image:'assets/Tools Logos/canva-icon.svg' },
    { id:'t_au', name:'Adobe Audition',      type:'mono', glyph:'Au', bg:'#00005B', fg:'#9999FF' },
    { id:'t_cc', name:'Adobe Creative Cloud',type:'image', image:'assets/Tools Logos/Adobe_Creative_Cloud_rainbow_icon.svg' }
  ];
  function loadTools() {
    try {
      const raw = localStorage.getItem(TOOLS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const seed = DEFAULT_TOOLS.slice();
    saveTools(seed);
    return seed;
  }
  function saveTools(list) {
    try {
      localStorage.setItem(TOOLS_KEY, JSON.stringify(list));
      return true;
    } catch (err) {
      console.error('[admin] saveTools failed:', err);
      toast('Storage full — remove large uploads');
      return false;
    }
  }
  function tid() { return 't_' + Math.random().toString(36).slice(2, 9); }

  let state = {
    projects: load(),
    tools: loadTools(),
    filter: 'all',
    q: '',
    toolFilter: 'all',
    toolQ: ''
  };

  /* ---------- Render ---------- */
  const grid = document.getElementById('admGrid');
  const empty = document.getElementById('admEmpty');
  const statTotal = document.getElementById('statTotal');
  const statPub = document.getElementById('statPub');
  const statTools = document.getElementById('statTools');

  function render() {
    statTotal.textContent = state.projects.length;
    statPub.textContent = state.projects.filter(p => p.status === 'published').length;
    if (statTools) statTools.textContent = state.tools.length;

    const q = state.q.toLowerCase();
    const list = state.projects.filter(p => {
      const matchCat = state.filter === 'all' || p.cat === state.filter;
      const matchQ = !q || (p.title || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    grid.innerHTML = '';
    if (!list.length) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    list.forEach(p => {
      const card = document.createElement('article');
      card.className = 'adm-card' + (p.status === 'draft' ? ' is-draft' : '');
      const isVideo = /\.(mp4|webm|mov)$/i.test(p.cover || '');
      const cover = p.cover
        ? (isVideo
            ? `<video src="${escAttr(p.cover)}" muted loop playsinline autoplay preload="metadata"></video>`
            : `<img src="${escAttr(p.cover)}" alt="${escAttr(p.title)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'adm-thumb-empty',innerHTML:'<svg class=&quot;ic&quot;><use href=&quot;#i-image&quot;/></svg>'}))">`)
        : `<div class="adm-thumb-empty"><svg class="ic"><use href="#i-image"/></svg></div>`;

      card.innerHTML = `
        <div class="adm-thumb">
          ${cover}
          <span class="adm-status"><span class="adm-status-dot"></span>${p.status === 'published' ? 'Live' : 'Draft'}</span>
        </div>
        <div class="adm-card-body">
          <span class="adm-card-cat"><svg class="ic"><use href="#i-tag"/></svg>${esc(p.cat)}</span>
          <h3 class="adm-card-title">${esc(p.title)}</h3>
        </div>
        <div class="adm-card-actions">
          ${p.link ? `<a class="icon-btn" href="${escAttr(p.link)}" target="_blank" rel="noopener" title="Open link"><svg class="ic"><use href="#i-arrow-ur"/></svg></a>` : ''}
          <button class="icon-btn" data-act="toggle" data-id="${p.id}" title="Toggle status"><svg class="ic"><use href="#i-eye2"/></svg></button>
          <button class="icon-btn" data-act="edit" data-id="${p.id}" title="Edit"><svg class="ic"><use href="#i-edit"/></svg></button>
          <button class="icon-btn danger" data-act="del" data-id="${p.id}" title="Delete"><svg class="ic"><use href="#i-trash"/></svg></button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function esc(s) { return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function escAttr(s) { return esc(s); }

  /* ---------- Search + filter ---------- */
  document.getElementById('qSearch')?.addEventListener('input', (e) => {
    state.q = e.target.value;
    render();
  });
  document.getElementById('admFilters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    document.querySelectorAll('#admFilters .chip').forEach(b => b.classList.toggle('active', b === btn));
    state.filter = btn.dataset.filter;
    render();
  });

  /* ---------- Card actions ---------- */
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    const act = btn.dataset.act;
    if (act === 'toggle') {
      const p = state.projects.find(x => x.id === id);
      if (!p) return;
      p.status = p.status === 'published' ? 'draft' : 'published';
      save(state.projects);
      render();
      toast(p.status === 'published' ? 'Published' : 'Set to draft');
    } else if (act === 'edit') {
      openEditor(state.projects.find(x => x.id === id));
    } else if (act === 'del') {
      askConfirm('project', id);
    }
  });

  /* ---------- Editor modal ---------- */
  const editor = document.getElementById('editor');
  const editorTitle = document.getElementById('editorTitle');
  const projForm = document.getElementById('projForm');
  const fId = document.getElementById('fId');
  const fTitle = document.getElementById('fTitle');
  const fCat = document.getElementById('fCat');
  const fStatus = document.getElementById('fStatus');
  const fSize = document.getElementById('fSize');
  const fCover = document.getElementById('fCover');
  const fLink = document.getElementById('fLink');
  const fMediaList = document.getElementById('fMediaList');
  const fMediaEmpty = document.getElementById('fMediaEmpty');
  const fMediaUpload = document.getElementById('fMediaUpload');
  const fAddPath = document.getElementById('fAddPath');

  let editorMedia = [];   // working copy of media array while editor is open

  document.getElementById('addBtn')?.addEventListener('click', () => openEditor());

  function openEditor(p) {
    if (p) {
      editorTitle.textContent = 'Edit project';
      fId.value = p.id;
      fTitle.value = p.title || '';
      fCat.value = p.cat || 'branding';
      fStatus.value = p.status || 'published';
      if (fSize) fSize.value = p.size || 'medium';
      fCover.value = p.cover || '';
      fLink.value = p.link || '';
      editorMedia = (p.images || []).slice();
      // Backfill: if cover exists but isn't in images, include it as first item
      if (p.cover && !editorMedia.includes(p.cover)) editorMedia.unshift(p.cover);
    } else {
      editorTitle.textContent = 'New project';
      fId.value = '';
      projForm.reset();
      fCat.value = 'branding';
      fStatus.value = 'published';
      if (fSize) fSize.value = 'medium';
      editorMedia = [];
    }
    renderMediaList();
    editor.classList.add('open');
    editor.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => fTitle.focus(), 50);
  }
  function closeEditor() {
    editor.classList.remove('open');
    editor.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* ---- Media list rendering ---- */
  const isVidPath = (s) => /\.(mp4|webm|mov)$/i.test(s || '');

  function renderMediaList() {
    if (!fMediaList) return;
    fMediaList.innerHTML = '';
    fMediaEmpty.hidden = editorMedia.length > 0;
    editorMedia.forEach((src, idx) => {
      const li = document.createElement('li');
      li.className = 'adm-media-item' + (idx === 0 ? ' is-cover' : '');
      li.draggable = true;
      li.dataset.idx = idx;
      const thumb = isVidPath(src)
        ? `<video src="${escAttr(encPath(src))}" muted playsinline preload="metadata"></video>`
        : `<img src="${escAttr(encPath(src))}" alt="" onerror="this.style.opacity=.2">`;
      const shortSrc = src.length > 56 ? src.slice(0, 28) + '…' + src.slice(-24) : src;
      li.innerHTML = `
        <span class="adm-media-handle" title="Drag to reorder">⋮⋮</span>
        <span class="adm-media-thumb">${thumb}</span>
        <div class="adm-media-meta">
          <span class="adm-media-src" title="${escAttr(src)}">${esc(shortSrc)}</span>
          ${idx === 0 ? '<span class="adm-media-badge">Cover</span>' : ''}
        </div>
        <div class="adm-media-row-actions">
          <button type="button" class="icon-btn" data-mact="up"   data-idx="${idx}" title="Move up"   ${idx === 0 ? 'disabled' : ''}><svg class="ic" style="transform:rotate(-90deg)"><use href="#i-arrow"/></svg></button>
          <button type="button" class="icon-btn" data-mact="down" data-idx="${idx}" title="Move down" ${idx === editorMedia.length - 1 ? 'disabled' : ''}><svg class="ic" style="transform:rotate(90deg)"><use href="#i-arrow"/></svg></button>
          <button type="button" class="icon-btn danger" data-mact="del" data-idx="${idx}" title="Remove"><svg class="ic"><use href="#i-trash"/></svg></button>
        </div>
      `;
      fMediaList.appendChild(li);
    });
  }

  /* Card actions on the media list */
  fMediaList?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mact]');
    if (!btn) return;
    const idx = +btn.dataset.idx;
    const act = btn.dataset.mact;
    if (act === 'del') {
      editorMedia.splice(idx, 1);
    } else if (act === 'up' && idx > 0) {
      [editorMedia[idx - 1], editorMedia[idx]] = [editorMedia[idx], editorMedia[idx - 1]];
    } else if (act === 'down' && idx < editorMedia.length - 1) {
      [editorMedia[idx + 1], editorMedia[idx]] = [editorMedia[idx], editorMedia[idx + 1]];
    }
    syncCover();
    renderMediaList();
  });

  /* Drag-and-drop reorder */
  let dragIdx = null;
  fMediaList?.addEventListener('dragstart', (e) => {
    const li = e.target.closest('.adm-media-item');
    if (!li) return;
    dragIdx = +li.dataset.idx;
    li.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  fMediaList?.addEventListener('dragend', (e) => {
    fMediaList.querySelectorAll('.adm-media-item').forEach(el => el.classList.remove('dragging', 'drag-over'));
    dragIdx = null;
  });
  fMediaList?.addEventListener('dragover', (e) => {
    e.preventDefault();
    const li = e.target.closest('.adm-media-item');
    if (!li || dragIdx === null) return;
    fMediaList.querySelectorAll('.adm-media-item').forEach(el => el.classList.remove('drag-over'));
    li.classList.add('drag-over');
  });
  fMediaList?.addEventListener('drop', (e) => {
    e.preventDefault();
    const li = e.target.closest('.adm-media-item');
    if (!li || dragIdx === null) return;
    const dropIdx = +li.dataset.idx;
    if (dragIdx === dropIdx) return;
    const item = editorMedia.splice(dragIdx, 1)[0];
    editorMedia.splice(dropIdx, 0, item);
    syncCover();
    renderMediaList();
  });

  /* Auto-sync the cover field with the first media item if user hasn't edited it */
  function syncCover() {
    if (editorMedia.length && (!fCover.value.trim() || fCover.dataset.auto === '1')) {
      fCover.value = editorMedia[0];
      fCover.dataset.auto = '1';
    }
  }
  fCover?.addEventListener('input', () => { fCover.dataset.auto = '0'; });

  /* Upload — embed file as data URL so it works offline */
  fMediaUpload?.addEventListener('change', (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    Promise.all(files.map(file => new Promise(res => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.readAsDataURL(file);
    }))).then(urls => {
      editorMedia.push(...urls);
      syncCover();
      renderMediaList();
      fMediaUpload.value = '';
    });
  });

  /* Add by path (prompt) */
  fAddPath?.addEventListener('click', () => {
    const p = window.prompt('Image / video path or URL:', 'assets/');
    if (!p) return;
    editorMedia.push(p.trim());
    syncCover();
    renderMediaList();
  });

  projForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      title: fTitle.value.trim(),
      cat: fCat.value,
      status: fStatus.value,
      size: (fSize && fSize.value) || 'medium',
      cover: fCover.value.trim() || editorMedia[0] || '',
      link: fLink.value.trim(),
      images: editorMedia.slice()
    };
    if (!data.title) return;
    if (fId.value) {
      const p = state.projects.find(x => x.id === fId.value);
      Object.assign(p, data);
    } else {
      state.projects.unshift({ id: id(), ...data });
    }
    save(state.projects);
    closeEditor();
    render();
    toast('Saved');
  });

  /* ---------- Confirm modal (handles project + tool deletes) ---------- */
  const confirm = document.getElementById('confirm');
  const confirmYes = document.getElementById('confirmYes');
  let pendingDel = null;     // { kind: 'project' | 'tool', id }

  function askConfirm(kind, idVal) {
    pendingDel = { kind, id: idVal };
    confirm.classList.add('open');
    confirm.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeConfirm() {
    pendingDel = null;
    confirm.classList.remove('open');
    confirm.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  confirmYes.addEventListener('click', () => {
    if (!pendingDel) return;
    if (pendingDel.kind === 'tool') {
      state.tools = state.tools.filter(x => x.id !== pendingDel.id);
      saveTools(state.tools);
      renderTools();
    } else {
      state.projects = state.projects.filter(x => x.id !== pendingDel.id);
      save(state.projects);
      render();
    }
    closeConfirm();
    toast('Deleted');
  });

  /* =========================================================
     CMS SHELL — sidebar built from registry, lazy-mount on
     view activation. Any section that registers with
     window.CMS.registry shows up here automatically.
     Built-in legacy views (projects, tools) are included too.
     ========================================================= */
  const sidebar = document.getElementById('cmsSidebar');
  const views   = Array.from(document.querySelectorAll('.cms-view'));
  const mounted = new Set();

  // Built-in (legacy) views that don't live in the registry
  const BUILTIN = [
    { type: 'projects', label: 'Projects', icon: 'i-grid', group: 'content', order: 40 },
    { type: 'tools',    label: 'Tools',    icon: 'i-tag',  group: 'content', order: 41 }
  ];

  function allSections() {
    const reg = (window.CMS && window.CMS.registry) ? window.CMS.registry.all() : [];
    const seen = new Set(reg.map(s => s.type));
    const merged = reg.slice();
    BUILTIN.forEach(b => { if (!seen.has(b.type)) merged.push(b); });
    return merged.sort((a, b) => (a.order || 100) - (b.order || 100));
  }

  function buildSidebar() {
    if (!sidebar) return;
    const sections = allSections();
    const groups = {
      content:  sections.filter(s => (s.group || 'content') === 'content'),
      site:     sections.filter(s => s.group === 'site'),
      settings: sections.filter(s => s.group === 'settings')
    };
    function linkHtml(s) {
      return `
        <button class="cms-side-link" data-view="${esc(s.type)}">
          <svg class="ic"><use href="#${esc(s.icon || 'i-grid')}"/></svg>
          <span>${esc(s.label)}</span>
        </button>
      `;
    }
    function groupHtml(label, items) {
      if (!items.length) return '';
      return `
        <div class="cms-side-group">
          <span class="cms-side-group-label">${esc(label)}</span>
          ${items.map(linkHtml).join('')}
        </div>
      `;
    }
    sidebar.innerHTML = `
      <div class="cms-side-brand">
        <a class="brand" href="index.html">Simon<span>.</span></a>
      </div>
      ${groupHtml('Overview', groups.site.filter(s => s.type === 'dashboard'))}
      ${groupHtml('Content', groups.content)}
      ${groupHtml('Site',    groups.site.filter(s => s.type !== 'dashboard'))}
      ${groupHtml('Settings',groups.settings)}
      <div class="cms-side-foot">
        <a class="icon-btn" href="index.html" target="_blank" title="View site"><svg class="ic"><use href="#i-globe"/></svg></a>
        <button class="icon-btn" id="themeBtnSide" title="Toggle theme"><svg class="ic ic-sun"><use href="#i-sun"/></svg><svg class="ic ic-moon"><use href="#i-moon"/></svg></button>
        <button class="icon-btn" id="logoutBtnSide" title="Sign out"><svg class="ic"><use href="#i-logout"/></svg></button>
      </div>
    `;

    // Re-wire theme + logout in footer (same handlers, different elements)
    sidebar.querySelector('#themeBtnSide')?.addEventListener('click', () => themeBtn?.click());
    sidebar.querySelector('#logoutBtnSide')?.addEventListener('click', () => {
      sessionStorage.removeItem(AUTH_KEY); gotoLogin();
    });
  }

  function setActiveView(view) {
    sidebar?.querySelectorAll('.cms-side-link').forEach(b => {
      b.classList.toggle('active', b.dataset.view === view);
    });
    views.forEach(v => v.classList.toggle('active', v.dataset.view === view));
    mountCmsView(view);
    try { localStorage.setItem('simon-cms-last-view', view); } catch {}
  }

  function mountCmsView(view) {
    if (mounted.has(view)) return;
    const host = document.querySelector(`.cms-view[data-view="${view}"] [data-cms-mount="${view}"]`);
    if (!host) { mounted.add(view); return; }
    const reg = window.CMS && window.CMS.registry && window.CMS.registry.get(view);
    const mod = (reg && reg.adminModule) ? reg.adminModule : null;
    if (mod && typeof mod.mount === 'function') {
      mod.mount(host);
      mounted.add(view);
    }
  }

  // Hook clicks on any sidebar link
  sidebar?.addEventListener('click', (e) => {
    const btn = e.target.closest('.cms-side-link');
    if (!btn) return;
    setActiveView(btn.dataset.view);
  });

  // Dashboard cards dispatch this to jump to a section
  document.addEventListener('cms:goto', (e) => setActiveView(e.detail.view));

  /* =========================================================
     TOOLS — render, filter, edit, delete
     ========================================================= */
  const toolGrid = document.getElementById('admToolGrid');
  const toolEmpty = document.getElementById('admToolEmpty');

  function renderTools() {
    if (statTools) statTools.textContent = state.tools.length;
    if (!toolGrid) return;
    const q = state.toolQ.toLowerCase();
    const list = state.tools.filter(t => {
      const matchFilter = state.toolFilter === 'all'
        || (state.toolFilter === 'mono' && t.type === 'mono')
        || (state.toolFilter === 'image' && (t.type === 'image' || t.type === 'svg'));
      const matchQ = !q || (t.name || '').toLowerCase().includes(q);
      return matchFilter && matchQ;
    });
    toolGrid.innerHTML = '';
    if (!list.length) {
      toolEmpty.hidden = false;
      return;
    }
    toolEmpty.hidden = true;
    list.forEach(t => {
      const card = document.createElement('article');
      card.className = 'adm-tool-card';
      card.innerHTML = `
        <div class="adm-tool-thumb">${toolMark(t)}</div>
        <div class="adm-tool-body">
          <span class="adm-card-cat"><svg class="ic"><use href="#i-tag"/></svg>${t.type}</span>
          <h3 class="adm-card-title">${esc(t.name)}</h3>
        </div>
        <div class="adm-card-actions">
          <button class="icon-btn" data-tact="edit" data-id="${t.id}" title="Edit"><svg class="ic"><use href="#i-edit"/></svg></button>
          <button class="icon-btn danger" data-tact="del"  data-id="${t.id}" title="Delete"><svg class="ic"><use href="#i-trash"/></svg></button>
        </div>
      `;
      toolGrid.appendChild(card);
    });
  }

  function toolMark(t) {
    if (t.type === 'mono') {
      return `<span class="logo logo-mono" style="--bg:${escAttr(t.bg)};--fg:${escAttr(t.fg)}">${esc(t.glyph)}</span>`;
    }
    if (t.type === 'svg' && t.svg) {
      return `<span class="logo logo-plain">${t.svg}</span>`;
    }
    const src = encPath(t.image || '');
    return `<span class="logo logo-plain"><img src="${escAttr(src)}" alt=""></span>`;
  }
  function encPath(p) {
    if (!p) return '';
    if (/^(https?:|data:|blob:)/.test(p)) return p;
    return p.split('/').map(encodeURIComponent).join('/');
  }

  /* ---- Tools search + filter ---- */
  document.getElementById('qSearchTools')?.addEventListener('input', (e) => {
    state.toolQ = e.target.value;
    renderTools();
  });
  document.getElementById('admToolFilters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    document.querySelectorAll('#admToolFilters .chip').forEach(b => b.classList.toggle('active', b === btn));
    state.toolFilter = btn.dataset.filter;
    renderTools();
  });

  /* ---- Tool card actions ---- */
  toolGrid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tact]');
    if (!btn) return;
    const idVal = btn.dataset.id;
    const act = btn.dataset.tact;
    if (act === 'edit')  openToolEditor(state.tools.find(x => x.id === idVal));
    else if (act === 'del') askConfirm('tool', idVal);
  });

  /* ---- Reset to defaults ---- */
  document.getElementById('resetToolsBtn')?.addEventListener('click', () => {
    if (!window.confirm('Reset tools to the original 12 logos?')) return;
    state.tools = DEFAULT_TOOLS.slice();
    saveTools(state.tools);
    renderTools();
    toast('Defaults restored');
  });

  /* =========================================================
     TOOL EDITOR
     ========================================================= */
  const toolEditor = document.getElementById('toolEditor');
  const toolEditorTitle = document.getElementById('toolEditorTitle');
  const toolForm = document.getElementById('toolForm');
  const tfId = document.getElementById('tfId');
  const tfName = document.getElementById('tfName');
  const tfType = document.getElementById('tfType');
  const tfGlyph = document.getElementById('tfGlyph');
  const tfBg = document.getElementById('tfBg');
  const tfFg = document.getElementById('tfFg');
  const tfImage = document.getElementById('tfImage');
  const tfUpload = document.getElementById('tfUpload');
  const tfPreview = document.getElementById('tfPreview');

  document.getElementById('addToolBtn')?.addEventListener('click', () => openToolEditor());

  function openToolEditor(t) {
    toolForm.reset();
    if (t) {
      toolEditorTitle.textContent = 'Edit tool';
      tfId.value = t.id;
      tfName.value = t.name || '';
      tfType.value = t.type === 'svg' ? 'image' : (t.type || 'mono');
      tfGlyph.value = t.glyph || '';
      tfBg.value = t.bg || '';
      tfFg.value = t.fg || '';
      tfImage.value = t.image || '';
    } else {
      toolEditorTitle.textContent = 'New tool';
      tfId.value = '';
      tfType.value = 'mono';
      tfBg.value = '#001E36';
      tfFg.value = '#31A8FF';
    }
    syncToolFields();
    updatePreview();
    toolEditor.classList.add('open');
    toolEditor.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => tfName.focus(), 50);
  }
  function closeToolEditor() {
    toolEditor.classList.remove('open');
    toolEditor.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function syncToolFields() {
    const isMono = tfType.value === 'mono';
    document.querySelectorAll('.tf-mono').forEach(el => el.style.display = isMono ? '' : 'none');
    document.querySelectorAll('.tf-image').forEach(el => el.style.display = isMono ? 'none' : '');
  }
  function previewToolFromForm() {
    return {
      name: tfName.value || 'Preview',
      type: tfType.value === 'mono' ? 'mono' : 'image',
      glyph: tfGlyph.value || '?',
      bg: tfBg.value || '#001E36',
      fg: tfFg.value || '#31A8FF',
      image: tfImage.value || ''
    };
  }
  function updatePreview() {
    if (!tfPreview) return;
    const t = previewToolFromForm();
    tfPreview.title = t.name;
    tfPreview.innerHTML = toolMark(t) + `<span class="logo-label">${esc(t.name)}</span>`;
  }
  ['input', 'change'].forEach(ev => toolForm?.addEventListener(ev, updatePreview));
  tfType?.addEventListener('change', () => { syncToolFields(); updatePreview(); });

  /* File upload → embed as data URL so the image works without saving to disk */
  tfUpload?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      tfImage.value = reader.result;     // data: URL
      updatePreview();
    };
    reader.readAsDataURL(file);
  });

  toolForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!tfName.value.trim()) return;
    const isMono = tfType.value === 'mono';
    const data = {
      name: tfName.value.trim(),
      type: isMono ? 'mono' : 'image',
      glyph: isMono ? (tfGlyph.value.trim() || '?').slice(0, 3) : '',
      bg: isMono ? (tfBg.value.trim() || '#001E36') : '',
      fg: isMono ? (tfFg.value.trim() || '#31A8FF') : '',
      image: isMono ? '' : tfImage.value.trim()
    };
    if (tfId.value) {
      const t = state.tools.find(x => x.id === tfId.value);
      if (t) {
        // Drop legacy svg field if user switched type
        delete t.svg;
        Object.assign(t, data);
      }
    } else {
      state.tools.push({ id: tid(), ...data });
    }
    saveTools(state.tools);
    closeToolEditor();
    renderTools();
    render();
    toast('Tool saved');
  });

  /* Generic close for modals */
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) {
      const m = e.target.closest('.adm-modal');
      if (m === editor) closeEditor();
      else if (m === toolEditor) closeToolEditor();
      else if (m === confirm) closeConfirm();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (toolEditor.classList.contains('open')) closeToolEditor();
    else if (editor.classList.contains('open')) closeEditor();
    else if (confirm.classList.contains('open')) closeConfirm();
  });

  /* ---------- Toast ---------- */
  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.querySelector('span').textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 1800);
  }

  /* ---------- Boot ---------- */
  if (sessionStorage.getItem(AUTH_KEY) === '1') gotoDash();
  else gotoLogin();
})();
