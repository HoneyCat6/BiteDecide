# BiteDecide — Modular Refactoring & Optimization Prompt

## Context & Goal
Refactor the existing single-file HTML prototype (`index.html`) in the `HoneyCat6/BiteDecide` repository into a clean, modular, zero-build static web application optimized for **GitHub Pages** and **offline mobile PWA usage**, while preserving all existing functionality.

---

## 1. Visual Theme & UI Direction: "Botanical Sage & Frosted Glass"
Restyle the interface to follow the **Botanical Sage & Frosted Glass (Calm Kitchen Planner)** design system while ensuring crisp readability in both bright kitchens and dim dorm rooms:
- **Color Palette (CSS Custom Properties in `css/theme.css`):**
  - Canvas background: Soft sage-tinted off-white (`#F3F6F2`) with subtle organic botanical gradient accents.
  - Primary Header & Navigation Surface: Deep Forest Green (`#1E3A2F`) with crisp cream/white text (`#F8FAF7`).
  - Cards & Containers: Frosted translucent glass panels (`rgba(255, 255, 255, 0.78)`, `backdrop-filter: blur(12px)`) with soft `1px solid rgba(30, 58, 47, 0.12)` borders and `16px–20px` rounded corners.
  - Primary Action Buttons & Priority Badges: Warm Honey Amber (`#D99B26` / `#E5A93B`) with high-contrast dark espresso text (`#1F241E`).
  - Active Chips & Selected States: Botanical Sage (`#4A7C59` / `#D8E6DC`).
  - Optional Dark Mode Toggle: Provide a header sun/moon toggle that shifts surfaces to deep botanical slate (`#131C18`) with frosted dark glass cards while keeping honey amber and sage accents intact.
- **Mobile-First Ergonomics:**
  - Anchor primary decision CTAs (`Next`, `Spin`, `I'm Eating This`) in the lower thumb zone on mobile viewports.
  - Use minimum `44px × 44px` tap targets for all filter pills, ingredient chips, and 1v1 bracket cards.

---

## 2. Target Repository Architecture (Zero Build Step)
Use native browser **ES Modules** (`<script type="module">`) and relative paths (`./`) so the app runs directly on GitHub Pages without Node/Vite compilation:

```text
BiteDecide/
├── index.html                 # Clean semantic app shell + modal containers
├── manifest.json              # PWA Web App Manifest (standalone display, icons, theme colors)
├── sw.js                      # Service Worker (cache-first app shell, network-first API fallback)
├── css/
│   └── theme.css              # Botanical Sage & Frosted Glass styles, variables, dark mode, animations
├── data/
│   ├── student-pack.json      # Pre-built Student Mode meals, dorm staples, and sample campus spots
│   └── home-dinner-pack.json  # Pre-built Home Dinner recipes (single, main, side) and pantry staples
└── js/
    ├── app.js                 # UI state controller, delegated event listeners, screen routing
    ├── storage.js             # localStorage state manager, schema versioning, JSON export/import, #data= URL sync
    ├── scoring.js             # Filtering, cooldown timers, protein rotation, perishable boost, meal pairing
    └── location.js            # Browser Geolocation, rounded-coord caching, multi-mirror Overpass API, Haversine math