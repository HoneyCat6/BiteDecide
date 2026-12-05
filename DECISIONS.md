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
