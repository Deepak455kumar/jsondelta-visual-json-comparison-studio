# DEPLOYMENT.md — GitHub & Vercel Readiness

JSONDelta `v0.1.0` is a 100% static client-side Vite + React application requiring no server runtime, database, or environment secrets.

---

## 1. Suggested GitHub Repository Structure

**Suggested Repository Name:** `jsondelta-visual-json-comparison-studio`

### Included Files
- `src/` — React components, iterative JSON comparison engine, validation, export, and CSS themes.
- `tests/` — Vitest unit tests (`tests/unit/`) and Playwright E2E browser tests (`tests/e2e/`).
- `docs/` — Approved Light Mode and Dark Mode UI design reference images.
- `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `playwright.config.js`, `.gitignore`.
- `README.md`, `DESIGN.md`, `TESTING.md`, `ROADMAP.md`, `DEPLOYMENT.md`.

### Excluded Paths (Configured in `.gitignore`)
- `node_modules/`
- `dist/`
- `playwright-report/`, `test-results/`, `blob-report/`
- `coverage/`
- `.env`, `.env.*`, `*.log`, `*.tmp`

---

## 2. Vercel Static Deployment Configuration

When importing the repository into Vercel, use the standard Vite preset:

| Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Vite` |
| **Root Directory** | `./` |
| **Install Command** | `npm ci` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Environment Variables** | *None required* |

---

## 3. Deployment Considerations

- **No SPA Rewrite Required:** JSONDelta is a single-route studio application served from `/index.html`, so default static asset serving works out of the box on Vercel, GitHub Pages, Cloudflare Pages, or Netlify.
- **Client-Side Privacy Guarantee:** Because there are no serverless functions or analytics beacons, deployed instances process all JSON strictly within the visitor's browser memory.
