/* Simon Selvam — Premium portfolio
   Minimal, icon-driven interactions */
(() => {
  'use strict';

  /* =========================================================
     CMS — registry-driven render of every dynamic section.
     Each section in the DOM carries [data-cms="<type>"];
     main.js asks the registry for the matching renderer.
     Runs BEFORE observers so revealed/.stagger/[data-count]
     elements get observed correctly.
     ========================================================= */
  function renderSection(type, mount) {
    if (!window.CMS) return;
    const reg = window.CMS.registry && window.CMS.registry.get(type);
    const mod = (reg && reg.render) ? reg : window.CMS[type];
    if (mod && typeof mod.render === 'function') mod.render(mount);
  }

  function renderAll() {
    document.querySelectorAll('[data-cms]').forEach((mount) => {
      renderSection(mount.dataset.cms, mount);
    });
    // SEO + Settings are <head>-only / non-DOM renderers, run them too
    if (window.CMS && window.CMS.seo)      window.CMS.seo.render();
    if (window.CMS && window.CMS.settings) window.CMS.settings.apply();
  }
  renderAll();

  // Live re-render on any CMS change (same tab via subscribe + cross-tab via
  // storage event). Skip reveal/counter animations on re-render so editors
  // see the new state immediately.
  if (window.CMS && window.CMS.store) {
    const types = ['nav','hero','about','experience','services','contact','footer','seo','settings','tools','projects'];
    types.forEach(t => {
      window.CMS.store.subscribe(t, () => {
        document.querySelectorAll(`[data-cms="${t}"]`).forEach((mount) => {
          renderSection(t, mount);
          mount.querySelectorAll('.reveal, .stagger').forEach(el => el.classList.add('in'));
          mount.querySelectorAll('[data-count]').forEach(el => {
            const target = parseInt(el.dataset.count, 10) || 0;
            el.textContent = target + (el.dataset.suffix || '');
          });
        });
        if (t === 'seo'      && window.CMS.seo)      window.CMS.seo.render();
        if (t === 'settings' && window.CMS.settings) window.CMS.settings.apply();
      });
    });
  }

  /* ---------- Year ---------- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeBtn');
  const stored = localStorage.getItem('simon-theme');
  if (stored) root.setAttribute('data-theme', stored);
  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (next === 'light') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', next);
    localStorage.setItem('simon-theme', next);
  });

  /* ---------- Scroll progress ---------- */
  const bar = document.getElementById('scrollProgress');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (bar) bar.style.width = pct + '%';
    document.getElementById('nav')?.classList.toggle('scrolled', h.scrollTop > 20);
    document.getElementById('toTop')?.classList.toggle('show', h.scrollTop > 600);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Back to top ---------- */
  document.getElementById('toTop')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, .stagger').forEach(el => io.observe(el));

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10) || 0;
      const suf = el.dataset.suffix || '';
      const dur = 1100;
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));

  /* ---------- Active nav dot ---------- */
  const navLinks = document.querySelectorAll('#navDots a');
  const sections = [...navLinks].map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const nio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l => l.classList.toggle(
          'is-active',
          l.getAttribute('href') === '#' + e.target.id
        ));
      }
    });
  }, { threshold: 0.45 });
  sections.forEach(s => nio.observe(s));

  /* =========================================================
     TOOLS — rendered from shared storage (editable in admin)
     ========================================================= */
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
    return DEFAULT_TOOLS.slice();
  }

  function encPath(p) {
    // Encode each segment so spaces / unicode in asset paths still resolve
    if (!p) return '';
    if (/^(https?:|data:|blob:)/.test(p)) return p;
    return p.split('/').map(encodeURIComponent).join('/');
  }

  function escHtml(s) {
    return String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  }

  function renderTools() {
    const grid = document.getElementById('toolGrid');
    if (!grid) return;
    const tools = loadTools();
    grid.innerHTML = '';
    tools.forEach(t => {
      const tile = document.createElement('div');
      tile.className = 'tool';
      tile.title = t.name;
      let inner = '';
      if (t.type === 'mono') {
        inner = `<span class="logo logo-mono" style="--bg:${escHtml(t.bg)};--fg:${escHtml(t.fg)}">${escHtml(t.glyph)}</span>`;
      } else if (t.type === 'svg' && t.svg) {
        inner = `<span class="logo logo-plain">${t.svg}</span>`;
      } else {
        inner = `<span class="logo logo-plain"><img src="${encPath(t.image)}" alt="" loading="lazy"></span>`;
      }
      tile.innerHTML = inner + `<span class="logo-label">${escHtml(t.name)}</span>`;
      grid.appendChild(tile);
    });
  }

  renderTools();
  // Re-render if admin saves new tools in another tab
  window.addEventListener('storage', (e) => { if (e.key === TOOLS_KEY) renderTools(); });

  /* =========================================================
     WORK — read live from admin storage, fall back to defaults.
     ROOT CAUSE FIX: previously this section used a hardcoded
     PROJECTS const, so admin saves never reached the public
     site. We now read `simon-adm-projects-v2` (the same key
     admin writes to), normalise the shape, and re-render on
     every storage change.
     ========================================================= */
  const PROJECTS_KEY = 'simon-adm-projects-v2';

  // Smart asset resolver: prefix `assets/` only when needed.
  // Handles bare repo-relative paths, already-prefixed paths,
  // data: / blob: / http(s): URLs, and root-relative `/foo` paths.
  function A(p) {
    if (!p) return '';
    if (/^(https?:|data:|blob:|\/)/.test(p)) return p;
    const encoded = p.split('/').map(encodeURIComponent).join('/');
    return /^assets\//.test(p) ? encoded : 'assets/' + encoded;
  }
  const isVideo = (p) => /\.(mp4|webm|mov)$/i.test(p || '');

  // Defaults used when localStorage is empty. The admin's load()
  // seeds the same projects with the same paths, so the public
  // site and admin always agree on first-run content.
  const DEFAULT_PROJECTS = [
    { id:'van',   title:'Vehicle Wrap · Brand Identity',  cat:'branding', status:'published', cover:'assets/Visiting Card/Polivu.jpg', link:'https://www.behance.net/ssimon3',
      images:['assets/Visiting Card/Polivu.jpg','assets/Visiting Card/Tupberry.jpeg','assets/Visiting Card/RK.jpg','assets/Visiting Card/Jessika VC.jpg','assets/Visiting Card/yjj.jpg','assets/Visiting Card/090d19222670257.67eadee63dc85.jpg','assets/Vanu Jewels.jpg'] },
    { id:'brand', title:'Logo & Brand Identity',          cat:'branding', status:'published', cover:'assets/Brand Identity/design-a-creative-logo-and-complete-branding-kit-for-you-0ae3.jpg', link:'https://www.behance.net/ssimon3',
      images:['assets/Brand Identity/design-a-creative-logo-and-complete-branding-kit-for-you-0ae3.jpg','assets/Logo/logo moo rest 1.jpg'] },
    { id:'books', title:'Editorial · Kindergarten Books', cat:'print',    status:'published', cover:'assets/Book/images.jpg',          link:'https://www.behance.net/ssimon3',
      images:['assets/Book/images.jpg','assets/Book/360_F_229446376_OLuIhMz5fxBypuU45CpkY4E2PjzXK9hY.jpg'] },
    { id:'social',title:'Social Media System',            cat:'social',   status:'published', cover:'assets/Social Media/INSTAGRAM.jpg', link:'https://www.behance.net/ssimon3',
      images:['assets/Social Media/INSTAGRAM.jpg','assets/Social Media/Artboard 1.jpg','assets/Social Media/04-07-2025 (1).jpg','assets/Social Media/04-07-2025 (2).jpg','assets/Social Media/04-07-2025 (3).jpg','assets/Social Media/04-07-2025 (4).jpg','assets/Social Media/23-04-2024 (2).jpg','assets/Social Media/watch 1.jpg','assets/Social Media/phot poster.jpg','assets/Social Media/phot poster BOOK NOW.jpg','assets/Social Media/man dress post (ind).jpg','assets/Social Media/google-phone.gif','assets/Social Media/google-phon-2.gif','assets/Social Media/google-phone-3.gif'] },
    { id:'flyer', title:'Flyers & Posters',               cat:'print',    status:'published', cover:'assets/Flyer/Flyer_v3_pr.jpg',    link:'https://www.behance.net/ssimon3',
      images:['assets/Flyer/Flyer_v3_pr.jpg','assets/Flyer/Flyer_v3_pr_.jpg','assets/Flyer/Artboard 1pr.jpg','assets/Flyer/TIPS.jpg','assets/Flyer/Tupberry-flyer.jpg','assets/Flyer/tuperrt Flyer.jpeg'] },
    { id:'print', title:'Apparel · Print',                cat:'print',    status:'draft',     cover:'assets/Print Design/T shart.jpg', link:'',
      images:['assets/Print Design/T shart.jpg'] },
    { id:'reel',  title:'Motion Reel',                    cat:'motion',   status:'published', cover:'assets/Video/InShot_20230705_161136350.mp4', link:'https://www.instagram.com/innovation_graphics10',
      images:['assets/Video/InShot_20230705_161136350.mp4','assets/Video/InShot_20230707_205744236.mp4'] }
  ];

  // Map admin's `cat` to the public site's icon for the lightbox header.
  const CAT_ICON = {
    branding: 'i-pen',  print: 'i-print', social: 'i-share',
    motion:   'i-film', graphic: 'i-pen', book:   'i-book'
  };

  function loadProjects() {
    let stored = null;
    try {
      const raw = localStorage.getItem(PROJECTS_KEY);
      if (raw) stored = JSON.parse(raw);
    } catch (e) {
      console.warn('[main] failed to parse stored projects', e);
    }
    const source = (Array.isArray(stored) && stored.length) ? stored : DEFAULT_PROJECTS;
    return source
      .filter(p => p && p.status !== 'draft')   // never render drafts on the public site
      .map(normalizeProject);
  }

  // Bridge admin's stored shape to the renderer's expected shape.
  // Tolerates missing fields, picks an icon from the category, and
  // auto-flags videos as reels.
  function normalizeProject(p) {
    const cover = p.cover || (Array.isArray(p.images) ? p.images[0] : '') || '';
    const reel = !!p.isReel || isVideo(cover);
    const validSizes = ['small','medium','large','wide','tall','featured'];
    const size = validSizes.indexOf(p.size) >= 0 ? p.size : 'medium';
    return {
      id:      p.id || ('p_' + Math.random().toString(36).slice(2, 8)),
      title:   p.title || '',
      cat:     p.cat || 'graphic',
      icon:    p.icon || (reel ? 'i-film' : (CAT_ICON[p.cat] || 'i-grid')),
      isReel:  reel,
      size,
      cover,
      images:  (Array.isArray(p.images) && p.images.length) ? p.images : (cover ? [cover] : []),
      behance: p.behance || p.link || ''
    };
  }

  const grid = document.getElementById('workGrid');
  const filters = document.getElementById('filters');
  const empty = document.getElementById('workEmpty');

  // Cached render state — survives across re-renders so the filter
  // chip remains in sync after admin saves.
  let currentProjects = [];
  let currentFilter = 'all';

  function renderProjects() {
    if (!grid) return;
    currentProjects = loadProjects();
    grid.innerHTML = '';
    currentProjects.forEach((p, i) => {
      const card = document.createElement('div');
      card.className = `card reveal ${p.isReel ? 'reel' : ''}`;
      card.dataset.cat = p.cat;
      card.dataset.id = p.id;
      // Bento sizing — admin selects per-project, CSS reads via [data-size]
      card.dataset.size = p.size || 'medium';
      card.style.setProperty('--d', (0.05 * i) + 's');
      const coverSrc = A(p.cover);
      const coverEl = isVideo(p.cover)
        ? `<video src="${coverSrc}" muted loop playsinline autoplay preload="metadata"></video>`
        : `<img src="${coverSrc}" alt="${escHtml(p.title)}" loading="lazy">`;
      card.innerHTML = `
        ${coverEl}
        ${p.isReel ? `<div class="play"><svg class="ic"><use href="#i-play"/></svg></div>` : ''}
        <span class="card-name">${escHtml(p.title)}</span>
      `;
      grid.appendChild(card);
      io.observe(card);
    });
    // Re-apply grid CSS variables + masonry class after re-render
    if (window.CMS && window.CMS.portfolioGrid) window.CMS.portfolioGrid.apply();
    applyFilter();
  }

  function applyFilter() {
    if (!grid) return;
    let shown = 0;
    grid.querySelectorAll('.card').forEach(c => {
      const match = currentFilter === 'all' || (c.dataset.cat || '').split(' ').includes(currentFilter);
      c.style.display = match ? '' : 'none';
      if (match) shown++;
    });
    if (empty) empty.hidden = shown !== 0;
  }

  // Event delegation — survives re-renders, no need to re-bind per card.
  grid?.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    const proj = currentProjects.find(p => p.id === card.dataset.id);
    if (proj) openLightbox(proj);
  });

  /* ---------- Filters ---------- */
  filters?.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    filters.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b === btn));
    currentFilter = btn.dataset.filter;
    applyFilter();
  });

  // First paint
  renderProjects();

  // Cross-tab live update: when admin saves in another tab the
  // storage event fires here and we re-render with fresh data.
  window.addEventListener('storage', (e) => {
    if (e.key === PROJECTS_KEY) renderProjects();
  });

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbGrid = document.getElementById('lbGrid');
  const lbTitle = document.getElementById('lbTitle');
  const lbIcon = document.getElementById('lbIcon');
  const lbLink = document.getElementById('lbLink');

  function openLightbox(p) {
    lbTitle.textContent = p.title;
    lbIcon.querySelector('use').setAttribute('href', '#' + p.icon);
    lbLink.href = p.behance || '#';
    lbGrid.innerHTML = '';
    p.images.forEach(src => {
      if (isVideo(src)) {
        const v = document.createElement('video');
        v.src = A(src);
        v.controls = true;
        v.muted = true;
        v.playsInline = true;
        v.preload = 'metadata';
        // Tag portrait (reel) vs landscape (video) based on natural dimensions
        v.addEventListener('loadedmetadata', () => {
          if (v.videoHeight > v.videoWidth) v.classList.add('is-portrait');
          else v.classList.add('is-landscape');
        });
        lbGrid.appendChild(v);
      } else {
        const im = document.createElement('img');
        im.src = A(src);
        im.loading = 'lazy';
        im.alt = p.title;
        lbGrid.appendChild(im);
      }
    });
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbGrid.querySelectorAll('video').forEach(v => v.pause());
  }
  document.getElementById('lbOverlay')?.addEventListener('click', closeLightbox);
  document.getElementById('lbClose')?.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lb.classList.contains('open')) closeLightbox();
  });

  /* ---------- Smooth in-page links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const tgt = document.querySelector(id);
        if (tgt) {
          e.preventDefault();
          tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* ---------- Lightweight toast (used if needed) ---------- */
  window.toast = (msg = 'Done') => {
    const t = document.getElementById('toast');
    if (!t) return;
    t.querySelector('span').textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 1800);
  };

})();
