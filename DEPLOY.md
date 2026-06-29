# Deploying to Firebase Hosting

This folder is a fully static site — no build step, no backend. You upload the files as-is.

---

## One-time setup

1. **Install the Firebase CLI** (only once, globally):
   ```bash
   npm install -g firebase-tools
   ```
   Or use the no-install runner: `npx firebase-tools <command>`.

2. **Log in to Firebase**:
   ```bash
   firebase login
   ```
   A browser tab opens — sign in with the Google account that owns the Firebase project.

3. **Tell Firebase which project to deploy to**.
   Open `.firebaserc` and replace `YOUR-FIREBASE-PROJECT-ID` with your Firebase project ID (the one from the Firebase console URL, e.g. `simonselvam-portfolio`).

   Alternatively, run this once from inside the folder:
   ```bash
   firebase use --add
   ```
   and pick the project.

---

## Deploy

From inside this folder:

```bash
firebase deploy --only hosting
```

That's it. The CLI uploads every file in this folder (minus the ignored ones in `firebase.json`) and gives you the live URL on `https://<project-id>.web.app` and `https://<project-id>.firebaseapp.com`.

To deploy to a **custom domain** (e.g. `simonselvam.com`), add the domain in the Firebase Console → Hosting → Add custom domain, follow the DNS steps, and the same `firebase deploy` keeps pushing to that domain too.

---

## What gets uploaded

```
.
├── index.html       (public portfolio)
├── admin.html       (CMS — keyed at /admin too via redirect)
├── 404.html         (graceful fallback)
├── robots.txt       (blocks /admin from indexing)
├── css/             (all stylesheets)
├── js/              (main.js, admin.js, cms/*)
└── assets/          (images, videos, logos, résumé)
```

Excluded by `firebase.json`:
- `firebase.json`, `.firebaserc`, `.firebase/`
- `README.txt`, `DEPLOY.md`, `deploy.bat`
- Any dotfiles, `node_modules`, `Thumbs.db`, `desktop.ini`

---

## Caching rules (already set in `firebase.json`)

| Path | Cache | Why |
|---|---|---|
| `*.html` | `no-cache, must-revalidate` | Edits to your HTML show instantly |
| `*.css`, `*.js` | `max-age=3600` (1h) | Fast page loads, edits visible within the hour |
| `/assets/**` | `max-age=604800` (7d) | Big media doesn't re-download |

If you want **instant CSS/JS updates** during heavy iteration, deploy with `--force` or temporarily lower the headers in `firebase.json` to `no-cache`.

---

## Security notes — read before going live

1. **Admin password is in the JS source.** Right now `js/admin.js` has `simon` / `12345` hardcoded. Anyone can View Source and read it. For a public deploy:
   - Change it (`js/admin.js` line ~10: `const VALID = { user: '…', pass: '…' };`)
   - Better: replace the local check with **Firebase Authentication** (Google sign-in or email/password). The existing `gotoDash()` flow is ready to swap.
2. **`/admin` is reachable** by anyone who knows the URL. `robots.txt` keeps it out of search results, but it's not actually private. Use Firebase Auth (above) for real protection.
3. **All CMS content lives in browser localStorage** — admin edits are per-device. Editing on your laptop doesn't sync to a tablet. If you want cross-device sync, swap `js/cms/store.js`'s four methods (`get`/`put`/`remove`/`subscribe`) for a Firestore implementation; nothing else needs changing.

---

## Preview before deploying

To run the production-style server locally:

```bash
firebase serve --only hosting
```

This serves the folder on `http://localhost:5000` with the same headers and rewrites Firebase will use in production.

---

## Rollback

Every deploy creates a release in the Firebase Console → Hosting → Release history. Click any past release → **Rollback** to instantly revert.

---

## After-deploy checklist

- [ ] Visit the live URL → portfolio renders
- [ ] Visit `/admin` → login works
- [ ] In admin, edit a project → publish → reload public → change is live
- [ ] Open DevTools Network tab on the live site → no 404s, no mixed content warnings
- [ ] Run a Lighthouse audit (DevTools → Lighthouse) → aim for 90+ on Performance, 100 on Accessibility / Best Practices / SEO
- [ ] Test on a phone → responsive, fast, no horizontal scroll
- [ ] Set up the custom domain (optional)
- [ ] Replace admin password / wire Firebase Auth (recommended)
