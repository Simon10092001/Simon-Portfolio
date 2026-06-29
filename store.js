/* =========================================================
   CMS — Storage Abstraction (v1: localStorage)
   ---------------------------------------------------------
   Every caller (renderer, admin module, anything) goes
   through this single API. The day we migrate to Supabase /
   Sanity / Firestore, we re-implement these four methods
   against the new backend — nothing else changes.

   Interface:
     get(type, id?)                  — read singleton or one record
     put(type, dataOrId, dataIfList) — write singleton or one record
     remove(type, id?)               — delete
     subscribe(type, callback)       — react to changes (same tab + cross-tab)
   ========================================================= */
(function () {
  'use strict';

  const NAMESPACE = 'simon-cms';
  const channel = new EventTarget();

  function key(type, id) {
    return id ? `${NAMESPACE}:${type}:${id}` : `${NAMESPACE}:${type}`;
  }

  function get(type, id) {
    try {
      const raw = localStorage.getItem(key(type, id));
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('[CMS] get failed:', e);
      return null;
    }
  }

  function put(type, dataOrId, dataIfList) {
    const isSingleton = dataIfList === undefined;
    const id = isSingleton ? null : dataOrId;
    const payload = isSingleton ? dataOrId : dataIfList;

    const stamped = Object.assign({}, payload, {
      updated_at: new Date().toISOString()
    });

    try {
      localStorage.setItem(key(type, id), JSON.stringify(stamped));
      emit(type, id, stamped);
      return stamped;
    } catch (e) {
      console.error('[CMS] put failed:', e);
      throw e;
    }
  }

  function remove(type, id) {
    localStorage.removeItem(key(type, id));
    emit(type, id, null);
  }

  function subscribe(type, fn) {
    const handler = (e) => { if (e.detail.type === type) fn(e.detail); };
    channel.addEventListener('change', handler);
    return () => channel.removeEventListener('change', handler);
  }

  function emit(type, id, value) {
    channel.dispatchEvent(new CustomEvent('change', {
      detail: { type, id, value }
    }));
  }

  // Cross-tab sync — relay native storage events through the channel
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key.indexOf(NAMESPACE + ':') !== 0) return;
    const parts = e.key.split(':');
    const type = parts[1];
    const id = parts[2] || null;
    const value = e.newValue ? JSON.parse(e.newValue) : null;
    emit(type, id, value);
  });

  window.CMS = window.CMS || {};
  window.CMS.store = { get, put, remove, subscribe };
})();
