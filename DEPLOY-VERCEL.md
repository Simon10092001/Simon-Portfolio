# Deploy to Vercel — step by step

This folder is fully prepared for Vercel.

Two paths: one-click (recommended) or manual CLI.

---

## Path A — One click (Windows)

After `vercel login` has been done once (Step 2 below), every future deploy is:

**Double-click `deploy-vercel.bat`** in this folder.

That script handles the cd + login check + production deploy automatically.

---

## Path B — Manual CLI (works on any OS)

### Step 1 — Install (one time)

```powershell
npm install -g vercel
```

Verify:
```powershell
vercel --version
```

### Step 2 — Sign in (one time)

```powershell
vercel login
```

Pick the same login method you used to sign up at vercel.com (GitHub / GitLab / Bitbucket / Email). Browser opens, you confirm, PowerShell shows ✔ success.

### Step 3 — Navigate INTO the project folder

> The most common deploy error happens when you forget this step. Vercel scans the **current directory**, so if you're in `C:\Users\82208\`, it tries to upload your whole home folder.

```powershell
cd "C:\Users\82208\Downloads\Portfolio Website\Simon-Portfolio-Premium"
```

Verify you're in the right place:
```powershell
dir
```
You should see `index.html`, `admin.html`, `vercel.json`, `assets`, `css`, `js`. **If not, do not deploy yet.**

### Step 4 — Deploy

```powershell
vercel --prod
```

First time it'll ask:
- "Set up and deploy?" → **Y**
- Scope → your account name (Enter)
- Link to existing project? → **Y** if your `simon-portfolio` already exists in the dashboard, otherwise **N**
- Project name → press Enter (uses the folder name) or type your own
- In which directory is your code located? → **`.`** (Enter)
- Modify settings? → **N**

After ~30 seconds:

```
✅ Production: https://simon-portfolio.vercel.app
```

Open the URL. The site is live.

### Step 5 — Future updates

After any edit:

```powershell
vercel --prod
```

Re-runs in ~20 seconds. Same URL.

Or just double-click `deploy-vercel.bat`.

---

## What Vercel will upload

```
index.html
admin.html
404.html
robots.txt
vercel.json     ← read by Vercel, never served
css/            ← all stylesheets
js/             ← main.js, admin.js, cms/*
assets/         ← images, videos, logos, résumé
```

What gets **excluded** (per `.vercelignore`):
- `firebase.json`, `.firebaserc`, `deploy*.bat`
- `README.txt`, `DEPLOY*.md`
- `node_modules/`, `.git/`, `.vscode/`, OS junk

---

## What `vercel.json` does

| Rule | Effect |
|---|---|
| `cleanUrls: true` | `/about.html` is served at `/about` |
| `/admin` → `/admin.html` redirect | shorter URL for the CMS |
| `*.html` no-cache | edits show instantly |
| `/css/**`, `/js/**` 1-hour cache | fast loads, edits visible within the hour |
| `/assets/**` 7-day cache | big media doesn't re-download |
| Security headers | `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` |

---

## Common errors & fixes

| Error | Cause | Fix |
|---|---|---|
| `EPERM: scandir 'C:\Users\…\AppData\…'` | You ran `vercel` from your home folder, not the project folder | `cd` into the project folder (Step 3) and retry |
| `Project not found` | The CLI thinks you're linking to a project that doesn't exist | Delete `.vercel/` folder if it exists, retry |
| `Cannot find user / not authenticated` | Login expired | `vercel logout` then `vercel login` |
| Live site shows old version after deploy | Browser cache | Hard-refresh (Ctrl+Shift+R) once; subsequent loads use the new headers |

---

## Custom domain (e.g. simonselvam.com)

1. Vercel Dashboard → your project → **Settings → Domains**
2. Type `simonselvam.com` → **Add**
3. Vercel shows the DNS records to set
4. Add those records at your registrar (GoDaddy / Namecheap / Cloudflare)
5. Wait 5 min – few hours for DNS to propagate
6. HTTPS issued automatically — site is live on your custom domain

Same `vercel --prod` continues pushing to both URLs (the `.vercel.app` and your custom).

---

## Security — before sharing the live URL publicly

The admin password is client-side JavaScript. Anyone can View Source on `admin.html` and read it.

**Change it in `js/admin.js` around line 10:**

```js
const VALID = { user: 'simon', pass: '12345' };
```

Set a strong password (not `12345`). Save → run `vercel --prod` again. For real security, swap the local check for an authentication service (Auth0, Clerk, Firebase Auth, or a simple Edge Function).

Also: `/admin` is reachable by anyone who knows the URL. `robots.txt` keeps it out of search results, but it's not actually private. Use real auth before exposing anything sensitive.

---

## Rollback

Every deploy is preserved. Vercel Dashboard → your project → **Deployments** → pick an older one → "Promote to Production". Instant rollback.

---

## After-deploy checklist

- [ ] Open the live URL → portfolio renders
- [ ] Visit `/admin` → login works, you can edit and publish
- [ ] DevTools Network tab → no 404s
- [ ] Run a Lighthouse audit (DevTools → Lighthouse) → aim 90+ across the board
- [ ] Test on a phone
- [ ] Change the admin password
- [ ] (Optional) Add custom domain
