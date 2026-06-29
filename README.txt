SIMON SELVAM — PORTFOLIO (Premium Edition + CMS)
=================================================

A premium, minimalist portfolio site with a built-in admin CMS.
Every section is editable from /admin without touching code.


PREVIEW LOCALLY
---------------
Just double-click index.html — the site runs as a static page.

For the admin: open admin.html and sign in
  Username:  simon
  Password:  12345
(Change these in js/admin.js before going live.)


DEPLOY TO VERCEL
----------------
1. Install the Vercel CLI (one time):         npm install -g vercel
2. Log in:                                    vercel login
3. From this folder, link + deploy:           vercel --prod

Or just double-click  _deploy\deploy-vercel.bat  on Windows after step 1+2.

Full details + checklist + security notes:    see _deploy\DEPLOY-VERCEL.md


WHAT'S INSIDE
-------------
index.html       Public portfolio (renders from CMS data)
admin.html       Admin dashboard (sidebar: Dashboard / Hero / About / Projects /
                 Tools / Grid layout / Experience / Services / Contact / Footer /
                 SEO / Résumé / Contact info / Site settings)
404.html         Friendly not-found page
robots.txt       Disallows /admin from search engines
vercel.json      Vercel hosting config (cache headers, redirects, security)
.vercelignore    Files excluded from upload

css/             style.css + cms-*.css (design system + admin shells)
js/              main.js (public renderer) + admin.js (CRUD)
js/cms/          one file per CMS section:
                   _helpers.js, _registry.js, _widgets.js, store.js
                   nav.js, hero.js, about.js, experience.js, services.js,
                   contact.js, footer.js, seo.js, settings.js, dashboard.js,
                   resume.js, contactinfo.js, portfolioGrid.js
assets/          Images, videos, logos, résumé PDF
_deploy/         Deploy script + deploy guide (Vercel)
                   deploy-vercel.bat   — double-click to deploy
                   DEPLOY-VERCEL.md    — full instructions


ARCHITECTURE
------------
* Single storage abstraction (js/cms/store.js) — localStorage today,
  swap to Firestore / Supabase / Sanity tomorrow by re-implementing
  four methods. Nothing else changes.
* Every CMS section is one self-registering module that exports
  { DEFAULT, render, adminModule }. Drop in a new file, register
  one line in admin.html, and it appears in the sidebar.
* Public site: index.html has empty [data-cms="<type>"] mount points;
  main.js walks them and asks the registry for each renderer.
* Admin: sidebar built dynamically from the registry. Lazy-mounts on
  tab activation. Autosave + Publish/Revert (draft model) per section.


CMS LOGIN
---------
URL:        /admin   (or /admin.html)
Username:   simon
Password:   12345     (change in js/admin.js line ~10)

>>> IMPORTANT: the admin password is in client-side JS. Anyone with
    View Source can read it. Before exposing the site publicly:
      a) change to a strong password, OR
      b) swap the local check for Firebase Authentication.


COMMON EDITS
------------
* Hero copy / portrait / stats   → Admin → Hero
* About + facts                  → Admin → About
* Add / edit / reorder projects  → Admin → Projects
* Grid layout (cols, gap, mode)  → Admin → Grid layout
* Replace résumé PDF             → Admin → Résumé (one upload, fans out)
* Update email/phone/WhatsApp    → Admin → Contact info (one form, fans out)
* SEO meta + OG image            → Admin → SEO settings
* Backup all content as JSON     → Admin → Site settings → Export


BACKUP / RESTORE
----------------
Admin → Site settings → "Export all content" downloads a single
simon-cms-backup-YYYY-MM-DD.json. "Restore from file" replays it.
Take a fresh export before any big change.
