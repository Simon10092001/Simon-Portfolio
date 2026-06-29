/* =========================================================
   CMS — Shared helpers (no DOM, no UI)
   Every module imports from window.CMS.h
   ========================================================= */
(function () {
  'use strict';

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function mergeDeep(base, over) {
    if (!over) return clone(base);
    const out = clone(base);
    Object.keys(over).forEach(k => {
      const v = over[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        out[k] = mergeDeep(base[k] || {}, v);
      } else {
        out[k] = v;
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
    if (/^(https?:|data:|blob:|mailto:|tel:|#|\/)/.test(p)) return p;
    return p.split('/').map(encodeURIComponent).join('/');
  }

  function uid(prefix) {
    return (prefix || 'i_') + Math.random().toString(36).slice(2, 9);
  }

  function debounce(fn, ms) {
    let t = null;
    return function () {
      const args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(ctx, args), ms);
    };
  }

  function deepEqual(a, b) {
    try { return JSON.stringify(a) === JSON.stringify(b); }
    catch { return a === b; }
  }

  function stripStamps(o) {
    const c = Object.assign({}, o);
    delete c.updated_at; delete c.published_at;
    return c;
  }

  window.CMS = window.CMS || {};
  window.CMS.h = { clone, mergeDeep, esc, encPath, uid, debounce, deepEqual, stripStamps };
})();
