# TESTING.md — Automated Verification Guide

JSONDelta `v0.1.0` uses a two-tier automated test strategy:
1. **Vitest** for deterministic unit testing of validation, structural diffing, path escaping, security safeguards, complexity limits, and report serialization.
2. **Playwright (Chromium)** for real browser verification of themes, theme persistence, editors, file uploads, filters, search, local report downloads, and responsive viewports.

---

## 1. Unit Tests (Vitest)

**Location:** `tests/unit/compareJson.test.js`

### Run Command
```powershell
npm test
```

### Covered Scenarios (22 Tests)
1. Identical JSON documents (`0` differences, accurate unchanged leaf count).
2. Added object properties.
3. Removed object properties.
4. Modified string values.
5. Modified numeric values.
6. Modified boolean values (`true` → `false` classified as `changed`, never `removed`).
7. Explicit `null` values versus missing object properties (`{"name":null}` vs `{}`).
8. Deeply nested object modifications.
9. Trailing array element additions (by index).
10. Trailing array element removals (by index).
11. In-place array element value modifications (by index).
12. Object key-order independence.
13. Whitespace and formatting independence.
14. Value data-type changes (`true` vs `"true"`, array vs object).
15. Root arrays and root primitive JSON values (`string`, `number`).
16. Invalid JSON syntax rejection (trailing commas, unexpected tokens).
17. Empty and whitespace-only input rejection.
18. Unambiguous bracket escaping for special JSON keys (`"first name"`, `"a.b"`, `'quote"key'`, `""`) and prototype-pollution immunity for `__proto__` and `constructor`.
19. Exact benchmark verification for the `TaskFlow Pro` dataset (`1 Added, 0 Removed, 5 Changed, 6 Unchanged`).
20. Zero double-counting of parent containers or removed subtrees.
21. Exported report schema verification and confirmation that unchanged confidential document fields are excluded.
22. Enforcement of `512 KiB` input size bounds and nesting depth limits with explicit incomplete-comparison warnings.

---

## 2. End-to-End Browser Tests (Playwright)

**Location:** `tests/e2e/jsondelta.spec.js`

### Run Commands
Build the production bundle first (Playwright runs against `vite preview` on `http://127.0.0.1:4173`):

```powershell
npm run build
npm run test:e2e
```

*(If Chromium is not yet installed in Playwright on a fresh machine, run `npx playwright install chromium` once.)*

### Covered Browser Workflows (7 E2E Specs)
- **Startup & Storage Hygiene:** Confirms accurate default `1 / 0 / 5 / 6` summary counts, 6 diff rows, and verifies that `localStorage` never stores JSON content.
- **Theme Switching & Persistence:** Toggles Light Mode ↔ Dark Mode, verifies `data-theme` attribute and distinct computed background colors, and reloads the page to confirm persistence.
- **Clear, Load Example & Custom Compare:** Clears editors, reloads the synthetic example via `Load Example`, runs custom JSON edits, and verifies accessible error alerts on broken JSON.
- **Filters & Path Search:** Exercises `Added`, `Removed` (empty-state + reset), and path search (`settings`) while confirming summary counts remain unmutated.
- **Local `.json` Upload:** Uploads UTF-8 `.json` buffers into Original and Modified editors, checks filename badges and diff updates, and verifies `.txt` extension rejection.
- **Local Report Export:** Captures the browser file download from `Export Report`, parses the downloaded JSON file, and validates schema metadata, counts, and sensitive-data notice.
- **Responsive Viewports:** Tests `1920×1080`, `1366×768`, `1024×768`, `768×1024`, and `390×844` for zero horizontal page overflow, visible controls, and vertical editor stacking on mobile.
