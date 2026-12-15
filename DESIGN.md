# DESIGN.md — JSONDelta UI & Design System

## 1. Visual Identity

JSONDelta `v0.1.0` implements both approved visual design references stored in `docs/`:
- **Approved Light Mode:** `docs/jsondelta-light-mode.jpg`
- **Approved Dark Mode:** `docs/jsondelta-dark-mode.jpg`

Both themes share a cohesive saffron-orange accent identity paired with restrained glassmorphism so the workspace feels crisp, calm, and practical during extended debugging sessions.

---

## 2. Theme Palettes

### Light Mode (`[data-theme="light"]`)
- **Canvas:** Warm ivory (`#FAF6EF` to `#F7F1E7`) with subtle apricot-saffron SVG ambient wave ribbons.
- **Panels & Cards:** Translucent cream/off-white (`rgba(255, 253, 249, 0.86)`) with neutral warm-gray borders (`rgba(214, 203, 188, 0.78)`) and soft low-elevation shadows.
- **Editor Surface:** Crisp warm inset `#F6F3EE` with `#EDE8E0` line-number gutter.
- **Brand Accent:** Saffron gradient (`#F79424` → `#E67312`).
- **Syntax Highlighting:** Ocean-blue keys (`#165482`), berry-crimson strings (`#A61E4D`), burnt-saffron numbers and booleans (`#C0560A`).

### Dark Mode (`[data-theme="dark"]`)
- **Canvas:** Deep navy-charcoal (`#0E1420` / `#111927`) with understated warm amber and muted teal ambient ribbons.
- **Panels & Cards:** Translucent slate-navy (`rgba(24, 33, 49, 0.82)`) with controlled slate borders (`rgba(65, 81, 109, 0.52)`).
- **Editor Surface:** Deep charcoal `#121824` with `#0E141F` line-number gutter.
- **Brand & Path Accents:** Saffron highlights (`#F69224`) paired with muted teal JSON paths and keys (`#5ECAD8`).
- **Syntax Highlighting:** Muted-teal keys (`#5ECAD8`), soft emerald strings (`#76DE8A`), warm amber numbers and booleans (`#F69D3D`).

---

## 3. Restrained Glassmorphism

- Backdrop blur is capped at `8px–10px` on top navigation and primary cards.
- Zero neon glow, zero harsh specular highlights, and zero screenshot backgrounds.
- Editor code stages and table cells use solid or high-legibility inset fills so syntax contrast remains readable across long documents.

---

## 4. Accessibility & Non-Color Status Signaling

Change statuses never rely solely on red, amber, or green color:
- **Added:** Green accent bar + `+` icon + explicit `Added` badge label.
- **Removed:** Red accent bar + `−` icon + explicit `Removed` badge label.
- **Changed:** Amber accent bar + `⇄` icon + explicit `Changed` badge label.
- **Unchanged:** Blue accent + `=` icon + explicit `Unchanged` label.

Additional accessibility provisions:
- Native `<textarea>` editors linked to visible `<label>` headings for screen-reader and keyboard compatibility.
- High-visibility `:focus-visible` outlines (`2.5px solid var(--focus-ring)`).
- `role="status"` / `aria-live="polite"` comparison announcements and `role="alert"` validation/limit banners.
- `@media (prefers-reduced-motion: reduce)` disables non-essential transitions and smooth-scroll animations.

---

## 5. Responsive Layout Breakpoints

- **Desktop (`1920×1080`, `1366×768`):** 3-column workspace (`Original JSON` | `Swap + Compare CTA` | `Modified JSON`) with 4 horizontal summary cards aligned beside the hero heading.
- **Small Laptop / Landscape Tablet (`1024×768`):** Hero heading stacks cleanly above a 4-column summary card strip while keeping side-by-side editors.
- **Portrait Tablet (`768×1024`):** Dual editors stack vertically with a horizontal Swap + Compare action bar directly between them.
- **Mobile (`390×844`):** 2×2 summary card grid, stacked editors (`240px` internal scroll height), full-width search and filter controls, and horizontally scrollable difference table container with zero page-level overflow.

---

## 6. Correction to Mockup Illustrative Counts

In the static design references, the sample `TaskFlow Pro` payload showed illustrative mockup counts (`2 Added, 1 Removed, 3 Changed`) and mislabeled `$.product.settings.autoSave` (`true` → `false`) as `Removed`. JSONDelta dynamically computes accurate semantic counts (`1 Added, 0 Removed, 5 Changed, 6 Unchanged` leaf values; `6` total differences).
