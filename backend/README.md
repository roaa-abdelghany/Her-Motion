# Build and Deployment

This project is a static React SPA built with Vite. It needs no environment variables, database, or backend server. All mock data is bundled at build time, and user changes are stored in the browser's `localStorage`.

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- Any static file host (Netlify, Vercel, GitHub Pages, Apache, Nginx, or a school server)

## Install

From the repository root:

```bash
cd frontend
npm install
```

## Development

```bash
npm run dev
```

Vite prints a local URL, normally `http://localhost:5173`. The dev server supports direct URLs such as `/routines/gentle-strength/edit` out of the box.

## Production Build

```bash
cd frontend
npm run build
```

The output is written to `frontend/dist/`:

```text
dist/
├── index.html
├── assets/
│   ├── index-*.css
│   └── index-*.js
└── images/
```

`frontend/dist/` is ignored by Git and should be generated on the build machine, not committed.

## Preview the Production Build

```bash
cd frontend
npm run preview
```

`vite preview` serves `dist/` locally and falls back to `index.html` for client-side routes. Use it to verify the production bundle before deploying.

## Deploying to a Static Host

Upload the **contents of `frontend/dist/`** (not the `dist` folder itself) to the web root.

Because the app uses `BrowserRouter`, the host must return `index.html` for any path that is not a real file. Without this rewrite, refreshing `/dashboard` or opening `/routines/gentle-strength/edit` directly returns a 404.

### Netlify

Create `frontend/public/_redirects` with:

```text
/*    /index.html   200
```

Vite copies `public/` into `dist/`, so the file is deployed automatically. Alternatively, add the same rule in the Netlify dashboard under **Site settings → Build & deploy → Redirects**.

### Vercel

Add a `vercel.json` at the project root (or configure the rewrite in the dashboard):

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Set the project root to `frontend`, the build command to `npm run build`, and the output directory to `dist`.

### Apache

In `.htaccess` inside the deployed folder:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### Nginx

```nginx
server {
  listen 80;
  server_name example.com;
  root /var/www/her-motion;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

## Hosting in a Subdirectory

If the app will live at `https://example.com/her-motion/` instead of the domain root, set Vite's `base` option before building:

```js
// frontend/vite.config.js
export default defineConfig({
  plugins: [react()],
  base: '/her-motion/',
});
```

Rebuild and upload `dist/` again. All asset URLs will include the subdirectory prefix.

## Caching Notes

- `dist/assets/` files include a content hash in their names. They can be cached for a long time (`Cache-Control: public, max-age=31536000, immutable`).
- `index.html` should not be cached aggressively, so users receive new deployments. Use `Cache-Control: no-cache` or a short max-age.
- If you change the caching rules, verify that a hard refresh is not required after a new deployment.

## Post-Deployment Checks

1. Open the home page and confirm images and styles load.
2. Open `/dashboard` directly in a new tab and refresh it; the page must load, not 404.
3. Open `/routines/gentle-strength/edit` directly and refresh.
4. Create a routine, save a workout, change the theme, and reload to confirm `localStorage` persistence.
5. Check the browser console for errors and failed asset requests.
6. Test at 375px width and with a keyboard (Tab, Enter, Escape).

## Troubleshooting

| Problem | Cause | Fix |
| --- | --- | --- |
| Direct URLs return 404 | Host has no SPA fallback | Add the rewrite rule for your host |
| Blank page after upload | Files were uploaded one level too deep | Upload the contents of `dist/`, not the `dist` folder |
| Assets 404 under a subdirectory | `base` not set | Set `base` in `vite.config.js` and rebuild |
| Old version still appears | `index.html` cached | Set `no-cache` for `index.html` or hard refresh |
| Build warns about a chunk over 500 kB | Recharts is large | Warning only; the build still succeeds |
