# Product Requirements Document (PRD): BiteDecide

**Version:** 2.0  
**Status:** Ready for Development / GitHub Pages Deployment  
**Architecture:** 100% Client-Side Single-Page Application (Zero Backend, Zero API Keys)  
**Visual Theme:** Botanical Sage & Frosted Glass (Calm Kitchen Planner)  

---

## 1. Executive Summary & Product Vision

**BiteDecide** is a lightweight, mobile-first, 100% client-side web application designed to eliminate daily food decision fatigue in under 15 seconds. Hosted statically on **GitHub Pages**, the system requires no user accounts, backend databases, or paid API keys.

BiteDecide serves two distinct everyday personas through a unified, tag-driven decision engine and an instant top-level persona toggle:
1. **Student Mode ("What & Where to Eat"):** Helps university students decide between dorm pantry cooking, campus food stalls, and nearby restaurants using browser GPS, OpenStreetMap Overpass API discovery, budget constraints, and 3-day anti-recency cooldowns.
2. **Home Dinner Mode ("Calm Kitchen Planner"):** Helps housewives and home cooks decide what to cook for dinner by prioritizing perishable refrigerator ingredients (*"Use Soon"*), rotating weekly proteins, pairing main protein dishes with complementary vegetable/soup sides, and generating 1-tap grocery text messages for missing ingredients.

---

## 2. Target Personas & Core Pain Points

### 2.1 Persona A: University Student
* **Context:** Tired after classes or studying late in a dorm; operating on a tight budget with limited dorm cooking appliances.
* **Pain Points:**
  * Pure randomizers suggest unrealistic meals (e.g., expensive sit-down restaurants when broke, or stovetop recipes when no stove is available).
  * Scrolling food delivery apps wastes 20+ minutes and leads to overspending.
  * Repeating the same 2–3 cafeteria meals every day.
* **Key Goal:** Settle on a realistic meal or walkable nearby spot within 15 seconds.

### 2.2 Persona B: Housewife / Home Cook
* **Context:** Planning family dinner in the late afternoon/evening while managing perishable fridge inventory and varying family preferences.
* **Pain Points:**
  * *"What should I cook tonight?"* decision paralysis despite having ingredients in the fridge.
  * Perishable vegetables or thawed meats spoiling because they were forgotten.
  * Serving the same protein (e.g., chicken) three nights in a row.
  * Asking family members open-ended questions (*"What do you want?"*) yields *"I don't know."*
* **Key Goal:** Turn available fridge ingredients into a balanced dinner plan, reduce food waste, and involve family members via quick 1v1 choices.

---

## 3. UI/UX Design Specification: Botanical Sage & Frosted Glass

The interface adopts the **Botanical Sage & Frosted Glass (Calm Kitchen Planner)** aesthetic—designed to feel calm, organic, legible under bright overhead kitchen lighting, and comfortable during evening browsing.

### 3.1 Color Palette & Tokens
| Token Role | Hex / Tailwind Equivalent | Usage |
| :--- | :--- | :--- |
| **Deep Forest Header** | `#1B3B2B` (`emerald-950` / custom forest) | Top app header, active persona pill background, primary section anchors |
| **Botanical Sage Canvas** | `#EEF3EE` / `#E4ECE5` | Main viewport background with subtle organic warmth |
| **Frosted Glass Cards** | `rgba(255, 255, 255, 0.78)` + `backdrop-filter: blur(12px)` | Decision cards, filter containers, recipe breakdowns (`border: 1px solid rgba(255,255,255,0.6)`) |
| **Soft Sage Chip (Active)** | `#D4E4D7` with `#1B3B2B` text | Checked fridge/pantry ingredients & active filter pills |
| **Warm Honey Amber** | `#D99B26` / `#F59E0B` | Primary CTAs (*Find Dinner*, *Share Grocery Text*, *1v1 Bracket*), *Use Soon* perishable alerts |
| **Muted Terracotta Alert** | `#C85A32` | *Use Soon* perishable flame badges and active protein cooldown indicators |
| **Primary Ink / Secondary** | `#18261E` / `#4A5D52` | High-contrast body copy and secondary metadata |

### 3.2 Typography & Layout Ergonomics
* **Font Family:** `Plus Jakarta Sans` or `Inter` with tabular numerals (`font-variant-numeric: tabular-nums`) for walking distances (`450m`), prep durations (`15m`), and cooldown timers.
* **Mobile-First Container:** Centered `max-w-[560px]` column with bottom-weighted primary CTAs positioned in the natural mobile thumb zone.
* **Scannable Card Density:** Maximum 3 metadata pills per card (e.g., `⏱️ 15m`, `🔥 Uses Leafy Greens`, `✅ All in Fridge`).

---

## 4. Functional Requirements

### 4.1 Global Navigation & Persona Switcher
* **FR-01 (Persona Switcher):** A persistent two-pill toggle in the Deep Forest header allowing 1-tap switching between **🎓 Student Mode** and **🍳 Home Dinner** without reloading the page.
* **FR-02 (3-Tab Architecture):**
  1. **✨ Decide:** The 4-step guided decision flow tailored to the active persona.
  2. **🧺 Pantry & Pool:** Ingredient check-in manager and custom meal/place/recipe CRUD editor.
  3. **🔄 History & Sync:** Meal/dinner log, active cooldown viewer, and zero-backend URL/JSON sync tools.

### 4.2 Student Mode ("What & Where to Eat")
* **FR-03 (3 Entry Modes):**
  * *Decide What:* Filters dorm recipes and dish cravings.
  * *Decide Where:* Filters campus stalls and nearby venues within radius.
  * *Decide Both:* Merges home/dorm dishes and outside places into a unified scored pool.
* **FR-04 (Client-Side Location & Overpass Discovery):**
  * Captures coordinates via Browser Geolocation API (`navigator.geolocation`) with instant fallback to saved campus pins (e.g., *Main Campus Gate*, *Engineering Library*, *Student Dorms*).
  * Queries OpenStreetMap's keyless **Overpass API** for `restaurant`, `cafe`, `fast_food`, and `food_court` nodes within `500m`, `1km`, or `2.5km`.
  * Caches Overpass responses in `localStorage` for **20 minutes** keyed by rounded coordinates + radius to respect API fair-use limits and enable offline speed.
  * Computes geodesic distance and walking time (`~80m/min`) via the **Haversine formula**.
* **FR-05 (3-Tap Constraint Funnel):** Filters by **Effort** (`No-Cook`, `15-Min Dorm`, `Walk Out`, `Delivery`), **Budget** (`$`, `$$`, `$$$`), and **Vibe** (`Spicy`, `Soupy`, `Light`, `Heavy`), displaying a live match counter and an **Empty-Pool Guardrail** if 0 items match.
* **FR-06 (Google Maps Deep Link):** Winning outside spots generate a keyless Google Maps search URL (`https://www.google.com/maps/search/?api=1&query=...`) for live hours, reviews, and navigation.

### 4.3 Home Dinner Mode ("Calm Kitchen Planner")
* **FR-07 (Fridge Check-In & Perishable Priority):**
  * Categorized ingredient chips (**Proteins** vs. **Veggies & Pantry Staples**).
  * Each checked ingredient has a secondary **🔥 Use Soon** toggle to flag perishables (e.g., wilting greens, thawed meat). Recipes utilizing *Use Soon* items receive a `+40` scoring boost.
* **FR-08 (1-Ingredient-Away Grocery Bridge):**
  * A toggle switch (`Allow 1-Ingredient-Away Recipes`) includes dinners missing at most 1 required ingredient.
  * When a 1-ingredient-away recipe wins, the result card displays a warm honey **Share Grocery Text** button that copies a pre-formatted message (e.g., *"Hi! Could you pick up Leafy Greens on the way home for dinner tonight?"*) to the clipboard.
* **FR-09 (Kitchen & Family 3-Tap Funnel):**
  * **Time & Method:** `15-Min Express` | `30-Min Weeknight` | `One-Pot / Air Fryer` | `Weekend Project`
  * **Household Taste:** `Kid-Friendly / Mild` | `Spicy` | `Light & Healthy` | `Hearty Comfort`
  * **Meal Format:** `Single-Dish Meal` vs. `Balanced Dinner Set` (automatically pairs 1 eligible `main` protein recipe with 1 complementary `side` vegetable/soup recipe).
* **FR-10 (Weekly Protein Rotation Cooldown):**
  * Logging a cooked dinner applies a **4-day cooldown** (`-60` score) to the exact recipe(s) and a **48-hour rotation cooldown** (`-45` score) to the primary protein category (e.g., cooking *Chicken* tonight boosts *Fish*, *Eggs*, or *Tofu* tomorrow) while clearing the *Use Soon* flag on consumed perishables.

### 4.4 Shared Decision Engines & Memory Loop
* **FR-11 (1v1 Tournament Bracket / "Pass-the-Phone" Vote):**
  * Pairs up to 8 filtered candidates head-to-head until 1 winner survives. Framed in Home Dinner Mode as a quick tie-breaker to hand to children or a partner.
* **FR-12 (Smart Weighted Spin + Guided Veto Loop):**
  * Selects from the top-scored candidates. Tapping **Veto & Re-roll** prompts a 1-tap reason (*Too far / Missing item*, *Too pricey / Too much prep*, *Wrong vibe / Not in mood*) and prunes matching candidates from the active session before re-rolling.

### 4.5 Zero-Backend Data Portability (GitHub Pages)
* **FR-13 (`localStorage` Persistence):** All custom recipes, student pools, fridge inventory, and eating history persist automatically in `localStorage`.
* **FR-14 (URL-Hash State Sync `#data=`):** Encodes the user's configuration into a Base64 URL fragment so lists curated on a desktop browser can be opened immediately on a mobile phone via a single link.
* **FR-15 (JSON Backup & Restore):** One-click `.json` file export, file upload import, and raw JSON paste drawer.

---

## 5. Client-Side Data Schema (`localStorage`)

```json
{
  "activePersona": "home",
  "studentItems": [
    {
      "id": "st-1",
      "name": "10-Min Garlic Egg Fried Rice",
      "kind": "dish",
      "effort": "dorm-prep",
      "budget": "$",
      "vibe": "heavy",
      "mealTime": "any",
      "lat": null,
      "lng": null,
      "ingredients": ["Eggs", "Rice"],
      "prepTip": "Scramble 2 eggs, toss in day-old rice with soy sauce & garlic.",
      "lastEatenAt": null
    }
  ],
  "studentPantry": ["Eggs", "Rice", "Instant Noodles", "Bread"],
  "activePinKey": "gate",
  "liveCoords": null,
  "radiusMeters": 1000,
  "homeRecipes": [
    {
      "id": "hm-m1",
      "name": "Steamed Ginger Scallion Fish Fillet",
      "role": "main",
      "primaryProtein": "Fish",
      "method": "15m-express",
      "durationMins": 15,
      "taste": "light",
      "ingredients": ["Fish", "Garlic & Ginger"],
      "steps": "Top fish fillets with ginger; steam 8-10 mins; drizzle warm soy sauce.",
      "lastCookedAt": null
    }
  ],
  "fridgeItems": ["Fish", "Leafy Greens", "Garlic & Ginger", "Rice"],
  "useSoonItems": ["Leafy Greens"],
  "allowOneMissing": true,
  "history": [
    {
      "id": "log-1733322000000",
      "persona": "home",
      "title": "Steamed Ginger Scallion Fish Fillet + Garlic Stir-Fried Leafy Greens",
      "protein": "Fish",
      "timestamp": 1733322000000
    }
  ]
}
```

---

## 6. Scoring & Recommendation Formula

For every eligible candidate $c$, the deterministic weighted score $S(c)$ is calculated client-side prior to bracket seeding or weighted spin selection:

$$S(c) = 100 + W_{\text{perishable}}(c) + W_{\text{completeness}}(c) + W_{\text{context}}(c) - P_{\text{recipe}}(c) - P_{\text{protein}}(c) + \epsilon$$

Where:
* $W_{\text{perishable}}(c) = +40 \times N_{\text{useSoon}}$ (number of checked *Use Soon* fridge items utilized).
* $W_{\text{completeness}}(c) = +25$ if all ingredients are on hand (`missing = 0`), or $-12$ if `1-Ingredient-Away`.
* $W_{\text{context}}(c) = +20$ if Student Mode `mealTime` matches current clock window (`<11:00` breakfast, `11:00–16:00` lunch, `>16:00` dinner) or $+15$ if venue distance $\le 500\text{m}$.
* $P_{\text{recipe}}(c) = 60$ if exact meal/recipe was logged within the cooldown window ($72\text{h}$ Student / $96\text{h}$ Home).
* $P_{\text{protein}}(c) = 45$ (Home Mode only) if `primaryProtein` matches a dinner logged within the past $48\text{h}$.
* $\epsilon \sim U(0, 10)$ introduces subtle tie-breaking variety across sessions.

---

## 7. Non-Functional Requirements & Edge Cases

* **NFR-01 (Static Hosting Compatibility):** Must run cleanly from a single `index.html` (or static asset bundle) on GitHub Pages over HTTPS without server-side routing or environment secrets.
* **NFR-02 (Graceful Offline & API Degradation):** If GPS permission is denied or `overpass-api.de` times out, the app must seamlessly fall back to cached places, saved campus pins, and local recipes without blocking the user flow.
* **NFR-03 (Accessibility & Contrast):** Maintain WCAG AA contrast ratios (`>= 4.5:1`) between Deep Forest / Espresso ink and Frosted Glass / Sage surfaces, with visible focus rings and `aria-checked` states on custom switches.

---

## 8. Release Roadmap & Success Metrics

### Release Milestones
1. **v1.0 (Core Dual-Persona MVP):** Single-file `index.html` with Student Mode, Home Dinner Mode, Botanical Sage & Frosted Glass UI, Overpass API caching, 1v1 Bracket, and `#data=` URL sync.
2. **v1.1 (PWA & Offline Polish):** Add `manifest.json` and a Service Worker for "Add to Home Screen" installation on iOS/Android.
3. **v1.2 (Household Sharing):** Add a "Merge Shared List" option when opening a `#data=` link so roommates or spouses can combine recipe books without overwriting existing items.

### Portfolio & Usage Success Metrics
* **Time-to-Decision:** Median time from opening the app to locking in a meal/dinner winner under **20 seconds**.
* **Zero-Waste Conversion:** Percentage of Home Dinner logs that utilize at least one flagged *Use Soon* perishable ingredient.
* **GitHub Pages Readiness:** Lighthouse Performance & Accessibility scores $\ge 95$ on mobile viewports.