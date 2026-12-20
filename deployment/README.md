# Deployment Notes

No live deployment has been configured or tested yet. This file records the build and hosting facts for the app and the step-by-step deployment checklist. The deployment itself is done by the team.

Live URL: <add after deployment>

## Build

```bash
cd frontend
npm install
npm run build
```

The production build is written to `frontend/dist/` (static `index.html` plus hashed assets).

To check the build locally:

```bash
npm run preview
```

The API must be running for the app to load data (see below).

## Automated checks

The GitHub Actions workflow `.github/workflows/ci.yml` runs on every push and pull request: Node 20, `npm ci`, `npm run build`, and `npm test` inside `frontend/`. See `docs/bonus_testing.md` for the local test commands.

## API URL

The frontend reads `VITE_API_URL` at build time and falls back to `http://localhost:3001`:

```js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
```

Set it in `frontend/.env` (or as a build environment variable) before `npm run build`, for example:

```bash
VITE_API_URL=https://your-api.example.com
```

Vite replaces `import.meta.env.VITE_API_URL` with a fixed string during the build, so changing it on Vercel/Netlify requires a new deployment (redeploy). Do not include a trailing slash.

If the API is not reachable, pages show an error box ("Cannot reach the server...") with a "Try again" button, and actions show error toasts.

## Backend

The only backend in this repository is the local mock API:

```bash
cd frontend
npm run api
```

It runs `json-server --watch ../backend/db.json --port 3001 --delay 600` and stores data in `backend/db.json`. It is meant for local demos only (plain-text demo passwords, no real authentication, no per-user data). It is not a production server.

A deployed frontend needs `VITE_API_URL` pointing to any REST API that exposes the endpoints used by `frontend/src/services/api.js`: `/exercises`, `/routines`, `/history`, `/settings`, and `/users`.

## Step 1 — Deploy the json-server API to Render (free web service)

Render can run `json-server` as a Node web service, which gives the frontend an HTTPS URL for `VITE_API_URL`.

1. Push this repository to GitHub (the `backend/db.json` file is used as the seed data).
2. In Render: **New → Web Service**, then connect the GitHub repository.
3. Settings:
   * **Root Directory:** leave empty (repository root) or `backend` (if you set `backend`, adjust the paths below).
   * **Runtime:** Node
   * **Build Command:** `npm install -g json-server@0.17.4`
   * **Start Command:** `json-server --watch backend/db.json --port $PORT --host 0.0.0.0`
   * **Instance Type:** Free (for a demo)
4. Add an environment variable if needed: nothing extra is required; Render sets `$PORT` automatically. The API listens on all interfaces because of `--host 0.0.0.0`.
5. Wait for the deploy, then open the service URL (for example `https://her-motion-api.onrender.com/exercises`). You should see the JSON list of exercises.
6. Copy the base URL (no trailing slash). This is the value for `VITE_API_URL`.

Important warnings:

* **No `--delay` in production.** The local `npm run api` script uses `--delay 600` to simulate slow network calls. Do not add `--delay` to the Render Start Command: it makes every production request 600 ms slower and is only useful for testing loading states locally.
* **CORS.** `json-server` 0.17 enables CORS by default (`Access-Control-Allow-Origin: *`), so the deployed frontend can call it from a different origin. If you later put your own server or proxy in front of it, make sure responses include `Access-Control-Allow-Origin` for your frontend origin (for example `https://your-app.vercel.app`), allow the `Content-Type` header, and allow the `GET, POST, PUT, PATCH, DELETE, OPTIONS` methods. Without CORS headers the browser blocks the requests and the pages show "Cannot reach the server...".
* **Ephemeral filesystem.** Render's free instances use an ephemeral filesystem. Changes saved to `backend/db.json` (new routines, history entries, users, settings) are lost when the service restarts, spins down, or is redeployed. On the free plan the service also sleeps after inactivity, so the first request may take a few seconds. The seed data from the repository always comes back after a restart.
* **Demo security only.** Passwords are stored and compared in plain text by json-server and this API is publicly writable. Do not put real personal data or real passwords in the deployed demo.

## Step 2 — Deploy the frontend to Vercel

The SPA fallback config is already in the repository at `frontend/vercel.json` (it rewrites every path to `/index.html`).

1. In Vercel: **Add New → Project**, then import the GitHub repository.
2. Settings:
   * **Framework Preset:** Vite
   * **Root Directory:** `frontend`
   * **Build Command:** `npm run build` (default)
   * **Output Directory:** `dist` (default)
   * **Install Command:** `npm install` (default)
3. Environment Variables: add `VITE_API_URL` with the Render API URL from Step 1 (for example `https://her-motion-api.onrender.com`).
4. Click **Deploy**. When it finishes, open the Vercel URL.
5. Replace `Live URL: <add after deployment>` at the top of this file with the deployed URL.
6. Check direct URLs on refresh: open `/exercises`, `/routines`, and `/routines/routine-1/workout` directly or refresh them; they must load the app, not a 404, thanks to `vercel.json`.

## Step 2 (alternative) — Deploy the frontend to Netlify

`frontend/public/_redirects` contains `/* /index.html 200`, and Vite copies it into `dist/` during the build, so Netlify gets the SPA fallback automatically.

1. In Netlify: **Add new site → Import an existing project**, then pick the GitHub repository.
2. Settings:
   * **Base directory:** `frontend`
   * **Build command:** `npm run build`
   * **Publish directory:** `frontend/dist` (Netlify shows it relative to the base directory as `dist`)
3. Site settings → **Environment variables**: add `VITE_API_URL` with the Render API URL.
4. Click **Deploy site**. Open the Netlify URL and test a refresh on `/exercises` (must not show Netlify's 404 page).
5. Replace `Live URL: <add after deployment>` at the top of this file.

For other hosts (for example GitHub Pages or Nginx):

* **Nginx:** `try_files $uri $uri/ /index.html;`
* Other static hosts: configure a rewrite of all unknown paths to `/index.html` with status 200.

## Single-Page App Fallback (why it is needed)

React Router uses browser history, so the host must serve `index.html` for unknown paths such as `/routines` or `/exercises/glute-bridge`. Without this fallback, refreshing a direct URL returns a 404 from the host even though the app works when navigating from the home page. The included files are:

* `frontend/vercel.json` — rewrite `/(.*)` to `/index.html` for Vercel.
* `frontend/public/_redirects` — `/* /index.html 200` for Netlify.

## Checklist Before Publishing

- [ ] `npm run build` succeeds.
- [ ] `npm test` succeeds.
- [ ] Render web service is running and `https://<api-host>/exercises` returns JSON.
- [ ] `VITE_API_URL` is set in the frontend host and the site is rebuilt after setting it.
- [ ] Host is configured for SPA fallback and direct URLs load on refresh (`/exercises`, `/routines`).
- [ ] API is reachable over HTTPS and CORS allows the frontend origin.
- [ ] Login, register, routines CRUD, workout save, and settings save work against the deployed API.
- [ ] `Live URL: <add after deployment>` at the top of this file is replaced with the real URL.
