# JSONDelta — Visual JSON Comparison Studio

**Version:** `0.1.0`  
**Stack:** React 18 • Vite 6 • JavaScript (ES Modules) • CSS Custom Properties • Vitest • Playwright

JSONDelta is a privacy-first, browser-based developer utility for comparing two JSON documents structurally and inspecting added properties, removed properties, modified values, and unchanged leaf values across nested objects and arrays.

---

## Approved Design References

- **Light Mode Reference:** [`docs/jsondelta-light-mode.jpg`](./docs/jsondelta-light-mode.jpg)
- **Dark Mode Reference:** [`docs/jsondelta-dark-mode.jpg`](./docs/jsondelta-dark-mode.jpg)

---

## Key Features

- **Dual Line-Numbered JSON Editors:** Edit, type, or paste **Original JSON** and **Modified JSON** side by side on desktop (stacked on mobile) with pure-React lexical syntax highlighting, synchronized line numbers, copy, clear, and one-click editor swap (`↔`).
- **Pre-Comparison JSON Validation:** Detects empty inputs, trailing commas, unexpected tokens, incomplete structures, and oversized inputs (`> 512 KiB`) with reliable line/column reporting when provided by the runtime parser.
- **Local `.json` File Upload:** Validates `.json` file extensions and enforces a `512 KiB` per-file limit *before* reading into memory, decodes strictly as UTF-8, and displays the active filename badge.
- **Iterative Structural Comparison Engine:** Stack-based traversal supporting objects, nested objects, arrays, strings, numbers, booleans, `null`, and primitive JSON roots without call-stack overflow.
- **Dynamic Summary Cards & Views:** Real-time counts for **Added**, **Removed**, **Changed**, and **Unchanged** leaf values, switchable between **Diff View** (structured table) and **Summary** (semantic & root breakdown).
- **Non-Destructive Search & Filtering:** Filter rows by `All Changes`, `Added`, `Removed`, or `Changed` and search JSON paths (`$.product.settings`) without mutating underlying comparison results.
- **Local Report Export & Copy:** Copy or download a structured `.json` comparison report containing metadata, summary counts, and path-level differences — without embedding full source documents.
- **Saffron Light & Dark Themes:** Clean Apple-inspired warm ivory Light Mode and deep navy/slate Dark Mode with restrained glassmorphism, theme persistence (`jsondelta-theme` only), and `prefers-reduced-motion` support.

---

## Installation & Local Usage

### Prerequisites

- **Node.js:** v20+ (tested on Node.js v24)
- **npm:** v10+

### Setup

```powershell
cd "E:\github daily projects\15 dec\JSONDelta Visual JSON Comparison Studio"
npm install
```

### Start Development Server

```powershell
npm run dev
```

### Production Build & Preview

```powershell
npm run build
npm run preview
```

---

## JSON Comparison Semantics

1. **Order-Independent Object Properties:** `{"a":1,"b":2}` and `{"b":2,"a":1}` are treated as structurally identical. Whitespace and indentation differences are ignored.
2. **Null vs. Missing Properties:** `{"name":null}` compared against `{}` reports `$.name` as **Removed**. Explicit `null` values are never conflated with omitted keys.
3. **Strict Data-Type Detection:** Type changes such as `{"active":true}` → `{"active":"true"}` or `null` → `{}` are reported as **Changed** (never mislabeled as Removed).
4. **Consistent Unchanged Leaf Metric:** The **Unchanged** summary count strictly counts unchanged primitive (`string`, `number`, `boolean`) and `null` leaf values. Parent objects and arrays are never double-counted.
5. **Unambiguous Escaped JSONPaths:** Standard identifier keys use dot notation (`$.product.version`), array indices use bracket notation (`$.product.features[1]`), and special keys containing spaces, dots, quotes, or empty strings use JSON-escaped bracket notation (`$["x-trace.mode"]`, `$["first name"]`).

### Array Comparison Limitations (MVP v0.1.0)

In `v0.1.0`, arrays are compared **by index**:
- Same index, different value → **Changed** (`$.items[1]`)
- Additional trailing elements → **Added** (`$.items[3]`)
- Missing trailing elements → **Removed** (`$.items[2]`)

JSONDelta `v0.1.0` does **not** perform LCS/heuristic array move or insertion alignment; inserting an item at index `0` shifts subsequent indices and reports index-by-index changes. Richer array move detection is planned in [`ROADMAP.md`](./ROADMAP.md).

---

## Privacy & Security

- **100% Local Processing:** All JSON parsing, diffing, and report generation run inside your browser tab. No backend, database, or external API requests exist.
- **Zero Confidential Persistence:** Pasted JSON, uploaded files, and comparison history are **never** written to `localStorage`, `sessionStorage`, or cookies. Only the non-sensitive `jsondelta-theme` (`"light"` or `"dark"`) UI preference is persisted.
- **Safe Property & DOM Handling:**
  - Never uses `eval`, `new Function`, or `dangerouslySetInnerHTML`.
  - All JSON paths and values are rendered strictly as plain React text nodes.
  - Uses `Object.prototype.hasOwnProperty.call` and `Set` key tracking so keys like `__proto__`, `constructor`, and `prototype` cannot trigger prototype pollution.
- **Bounded Complexity:** Enforces `512 KiB` per document, `64` maximum nesting levels, `100,000` visited nodes, and `5,000` displayed differences. Whenever a bound is reached, an explicit incomplete-result warning banner is displayed rather than silently truncating results.
- **Report Export Warning:** Exported JSON reports exclude full original/modified documents, but users are explicitly reminded that exported `before` and `after` path values may still contain confidential fields.

---

## Known Limitations

1. **IEEE-754 Numeric Precision:** JSONDelta uses standard JavaScript `JSON.parse`. Integers outside `±9,007,199,254,740,991` (`Number.MAX_SAFE_INTEGER`) or arbitrary-precision decimals (e.g., `1.00000000000000001`) are subject to standard IEEE-754 double-precision rounding during parsing.
2. **Index-Based Array Strategy:** Array reordering or mid-array insertions are compared positionally by index in `v0.1.0`.
3. **Deferred Mockup Views:** Decorative controls that would require larger subsystems (`Tree View`, `Side by Side`, persistent `History`, `Settings`) were intentionally omitted in MVP `v0.1.0` so every visible button is 100% functional. See [`ROADMAP.md`](./ROADMAP.md).

---

## Automated Tests

```powershell
# Run 22 Vitest unit tests (comparison engine, validation, security, export)
npm test

# Build and run 7 Playwright Chromium end-to-end tests across desktop & mobile viewports
npm run build
npm run test:e2e
```

See [`TESTING.md`](./TESTING.md) for detailed coverage notes.
