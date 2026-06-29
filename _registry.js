/* =========================================================
   CMS — Section registry.
   Every content module registers itself here; the admin shell
   builds the sidebar from this registry, and main.js iterates
   it to render public sections.

   Module shape (created in js/cms/<name>.js):
     {
       type:       'about',
       label:      'About',
       icon:       'i-user',
       group:      'content' | 'site' | 'settings',
       singleton:  true | false,
       order:      number,
       render?:    (mountEl) => void,        // public site
       adminModule?: { mount: (host) => void } // admin panel
     }
   ========================================================= */
(function () {
  'use strict';

  const sections = [];
  const channel = new EventTarget();

  function register(mod) {
    if (!mod || !mod.type) return;
    const i = sections.findIndex(s => s.type === mod.type);
    if (i >= 0) sections[i] = mod;
    else sections.push(mod);
    channel.dispatchEvent(new CustomEvent('register', { detail: mod }));
  }

  function get(type) { return sections.find(s => s.type === type); }
  function all() { return sections.slice().sort((a, b) => (a.order || 100) - (b.order || 100)); }
  function byGroup(group) { return all().filter(s => (s.group || 'content') === group); }
  function onRegister(fn) {
    const h = (e) => fn(e.detail);
    channel.addEventListener('register', h);
    return () => channel.removeEventListener('register', h);
  }

  window.CMS = window.CMS || {};
  window.CMS.registry = { register, get, all, byGroup, onRegister };
})();
