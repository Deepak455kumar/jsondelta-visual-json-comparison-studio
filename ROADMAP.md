# ROADMAP.md — JSONDelta Future Development

JSONDelta `v0.1.0` delivers a focused, accurate, local-only MVP built within a strict two-hour daily portfolio budget. Features from the visual concept mockups that would otherwise have been decorative stubs were intentionally deferred so every control in `v0.1.0` is genuine and tested.

---

### Weekend Improvements

- **Improve UI details:** Refine subtle micro-interactions, row transitions, keyboard shortcut hints, and inline value diff tokens.
- **Refine glass effects:** Tune layered surface contrast and adaptive translucency fallbacks across high-contrast OS modes.
- **Add richer Tree View:** Implement an expandable/collapsible hierarchical JSON diff tree alongside the tabular Diff View and Summary View.
- **Improve Side-by-Side visualization:** Add a synchronized two-column line-by-line document diff view highlighting changed lines in context.
- **Introduce advanced array comparison:** Add optional key-matched array diffing (e.g., matching object elements by `id`) and LCS move detection alongside index-based comparison.
- **Add accessibility improvements:** Expand keyboard shortcuts, roving tabindex navigation inside large diff tables, and high-contrast theme tokens.
- **Optimize large-document performance:** Move tokenization and structural diffing for multi-megabyte documents into a dedicated Web Worker with virtualized table rows.
- **Explore session-only comparison history:** Offer an opt-in, in-memory-only comparison history drawer for the active tab session (automatically cleared on tab close, never persisted to `localStorage`).

---

## Longer-Term Ideas (`v0.2.0+`)

- Lossless arbitrary-precision numeric comparison mode using a custom JSON number lexer for 64-bit IDs and financial decimals.
- JSON Patch (RFC 6902) export format option alongside the JSONDelta report format.
