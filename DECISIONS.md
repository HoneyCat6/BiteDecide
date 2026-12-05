# BiteDecide — Engineering Decisions

This file records every architectural decision made during the modular
refactoring (and any future work). Each entry notes the decision, the
alternatives considered, and the reason.

---

## D-01 · Data packs are `fetch()`ed at boot, not JSON-import-asserted
**Date:** 2026-12-05 · **Status:** Decided

`refactor.md` specified native ES modules with JSON data packs. The obvious
implementation is `import pack from "./data/x.json" with { type: "json" }`,
but JSON import-assertion syntax (`with { type: "json" }`) is only supported
in newer Chromium/Firefox builds and failed silently to boot the app in
older embedded webviews — exactly the mobile environment a PWA targets.

**Decision:** `js/app.js` boots with an async IIFE that `fetch()`es both
JSON packs, then injects them into `storage.js` (`setDataPacks`) and
`location.js` (`setPins`) before any state is built.

**Alternatives considered:** keep import assertions (rejected: browser
support); inline the data in JS modules (rejected: spec asked for `.json`
data packs as separate files).

---

## D-02 · `js/i18n.js` added beyond the spec'd module list
**Date:** 2026-12-05 · **Status:** Decided

`refactor.md` lists five JS modules and says "preserve all existing
functionality." The single-file build had a 200-key EN/BM i18n dictionary;
keeping it inside `app.js` would make that module enormous and mix
concerns.

**Decision:** a sixth module `js/i18n.js` owns the dictionary and `t()`.
It was not in the spec's file tree, but it is required by the "preserve
all existing functionality" constraint.

---

## D-03 · Service worker: cache-first shell, network-first Overpass
**Date:** 2026-12-05 · **Status:** Decided

**Decision:** `sw.js` precaches the app shell at install (versioned
`bitedecide-shell-vN`), serves same-origin GETs cache-first with a
background re-fetch (stale-while-revalidate behavior), tries Overpass
mirrors network-first and falls back to cache, and caches Google Fonts
cache-first. On activate, all caches except the current two names are
deleted.

**Gotcha discovered while testing:** the background re-fetch means a
deploy can serve one stale load after the SW updates; users see the new
version on the next reload. Acceptable for this app (no server data).

---

## D-04 · `logHome()` accepts both raw recipes and candidate wrappers
**Date:** 2026-12-05 · **Status:** Decided

`scoring.js` pools return candidates as `{ item, missing, score }`
wrappers, but `logHome(state, main, side)` originally read `side.name` /
`side.ingredients` directly — a crash whenever a paired side was logged.

**Decision:** `logHome` normalizes with `const sideItem = side ? (side.item
|| side) : null` and uses `sideItem.ingredients || []`. Defensive but
explicit; documented here rather than in a comment.

---

## D-05 · PWA icons are generated flat PNGs
**Date:** 2026-12-05 · **Status:** Decided

No image assets were available. **Decision:** `icons/icon-192.png` and
`icons/icon-512.png` are generated forest-green circles with a honey-amber
center (the brand colors), written with a tiny Node PNG encoder at build
time. Replacing them with real artwork later requires no code change —
just overwrite the files (manifest already references them, `purpose:
"any maskable"`).

---

## D-06 · Language toggle click selector matches `.pill-toggle.lang`
**Date:** 2026-12-05 · **Status:** Decided

The header language group uses class `pill-toggle lang`; the first version
of the delegated listener matched `.lang-toggle button` (the old
single-file class name) and silently swallowed every language click.
**Decision:** selector is `.pill-toggle.lang button`; recorded so nobody
"cleans up" the dual-class markup without checking the JS.

---

## D-07 · Official logo derivatives, adapted to the design system
**Date:** 2026-12-05 · **Status:** Decided

The official logo is a 2400×1792 cartoon illustration (a person weighing
food choices, surrounded by dishes and question marks). To fit the
Botanical Sage & Frosted Glass system, it is adapted rather than used raw:

- **PWA icons (192/512):** square center-crop rendered as a circular badge
  on a Deep Forest `#1E3A2F` disc with a Warm Honey `#E5A93B` ring — the
  circle echoes the app's pill/chip shapes, and the two accents are brand
  constants. Manifest declares the 512 badge as `maskable` (the forest
  disc provides the required safe zone; no content sits near the edge).
- **apple-touch-icon (180):** full-bleed square crop on the canvas color,
  since iOS applies its own squircle mask.
- **Header badge (88px PNG, rendered at 30px):** plain circular crop with
  no ring — the forest header already supplies the dark surround; adding
  a ring there would visually compete with the persona/language pills.
- **Favicon:** the 192 badge replaces the previous 🍃 emoji SVG.

The original `Gemini_Generated_Image_*.jpg` stays in the repo as the
source-of-truth artwork; derivatives are generated with `sharp`
(see the generation script in the commit history). A `node_modules`
directory now exists locally for sharp — it is not committed (ignored) and
is only needed if the derivatives are ever regenerated.

---

## D-08 · Fridge check-in uses dropdown selects, not chip grids
**Date:** 2026-12-05 · **Status:** Decided

User request: the Proteins / Veggies & Pantry Staples chip grids (8 + 22
buttons, two dense rows) were replaced with dropdown selects.

**Decision:** each category renders a `<select>` whose options list only
ingredients *not yet* in the fridge ("Add an ingredient…" placeholder).
Choosing an option moves the ingredient into a compact "In the fridge"
chip row, where each picked chip carries its own 🔥 Use-Soon toggle and
✕ remove button (the chip itself also removes on tap). After every change
the dropdowns re-render with the remaining options.

**Rationale:** 30 chips pushed the actual decision funnel (method/taste/
format) below the fold; two selects keep the card at a glanceable height
while the picked row preserves one-tap access to the two per-item actions
the scoring engine actually uses (fridge membership, Use-Soon flag).

**Details recorded:**
- The per-item buttons use distinct classes (`.flame.usesoon`,
  `.chip-x`) instead of reusing `.flame` — the base `.flame` class is
  `display:none` unless checked, which previously hid the remove button.
- Dropdowns are wired via the delegated `change` listener
  (`data-fridge-add`), consistent with the pin/radius selects.
- BM strings added: `fridgePick`, `inFridge`, `fridgeEmpty`.

---

## D-09 · Dark mode removed entirely
**Date:** 2026-12-05 · **Status:** Decided

User request. The optional sun/moon header toggle and the entire dark
theme are deleted rather than disabled:

- `index.html`: `#btn-theme` button removed from the header.
- `js/app.js`: `ui.theme`, `applyTheme()`, `toggleTheme()`, the
  `prefers-color-scheme` detection, the `bitedecide_theme` localStorage
  key, and both click-handler branches are gone. The app no longer sets
  any `data-theme` attribute.
- `css/theme.css`: the `html[data-theme="dark"]` token block and all 14
  dark-surface override rules deleted; the unused `.icon-toggle` style
  and the body theme-transition are also removed.

The app now renders exclusively in the light Botanical Sage & Frosted
Glass palette (spec §1's core colors). Note: `manifest.json`
`theme_color` (#1E3A2F) is the browser-chrome color, not app theming —
it stays. The `prefers-reduced-motion` media query is unrelated and
stays. Note: `.btn-dark` is a sage-green button style, unrelated to dark
mode — it stays despite the name.
