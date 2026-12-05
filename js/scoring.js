/* =====================================================================
   BiteDecide — scoring.js
   Pure decision engine: filtering, cooldown timers, protein rotation,
   perishable boost, meal pairing, weighted spin, bracket logic.
   No DOM access — fully unit-testable.
   ===================================================================== */

export const RECIPE_CD_STUDENT = 72 * 3600 * 1000;  // 72h
export const RECIPE_CD_HOME    = 96 * 3600 * 1000;  // 96h
export const PROTEIN_CD        = 48 * 3600 * 1000;  // 48h
export const EPS_MAX = 10;

/* ---------- helpers ---------- */

export function currentMealWindow(){
  const h = new Date().getHours();
  if(h < 11) return "breakfast";
  if(h <= 16) return "lunch";
  return "dinner";
}

export function hoursLeft(ts, cdMs){
  const left = (ts + cdMs) - Date.now();
  return left <= 0 ? null : Math.max(1, Math.round(left / 3600000));
}

/* ---------- Student pool (FR-03/05/06, §6 formula) ---------- */

export function studentFiltersMatch(item, filters, loc){
  const f = filters;
  if(f.entry === "what"  && item.kind !== "dish") return false;
  if(f.entry === "where" && item.kind !== "place") return false;
  if(f.budgetSel.length && !f.budgetSel.includes(item.budget)) return false;
  if(f.vibeSel.length && item.vibe !== "any" && !f.vibeSel.includes(item.vibe)) return false;
  if(item.kind === "place" && f.entry !== "what"){
    if(loc && (item.lat == null || haversineMeters(loc, item) > f.radius)) return false;
  }
  if(f.effortSel.length){
    if(item.kind === "place"){
      if(!f.effortSel.some(e => ["no-cook","walk-out","delivery"].includes(e))) return false;
    }else{
      if(!f.effortSel.includes(item.effort)) return false;
    }
  }
  return true;
}

export function scoreStudent(item, missing, dist){
  let s = 100;
  if(missing.length === 0 && (item.ingredients || []).length > 0) s += 25;          // W_completeness
  if(item.mealTime !== "any" && item.mealTime === currentMealWindow()) s += 20;     // W_context (clock)
  if(item.kind === "place" && dist != null && dist <= 500) s += 15;                 // W_context (distance)
  if(item.lastEatenAt && Date.now() - item.lastEatenAt < RECIPE_CD_STUDENT) s -= 60; // P_recipe
  s += Math.random() * EPS_MAX;                                                     // ε
  return Math.round(s * 10) / 10;
}

export function buildStudentPool(state, filters, loc, extras = []){
  const pantrySet = new Set(state.studentPantry);
  const fromItems = state.studentItems
    .filter(item => studentFiltersMatch(item, filters, loc))
    .map(item => {
      const missing = (item.ingredients || []).filter(i => !pantrySet.has(i));
      let dist = null, walkMins = null;
      if(item.kind === "place" && item.lat != null && loc){
        dist = Math.round(haversineMeters(loc, item));
        walkMins = Math.max(1, Math.round(dist / 80));
      }
      return { item, missing, dist, walkMins, score: scoreStudent(item, missing, dist) };
    });
  const osmCandidates = extras
    .filter(item => studentFiltersMatch(item, filters, loc))
    .map(item => {
      const dist = item.lat != null && loc ? Math.round(haversineMeters(loc, item)) : null;
      const walkMins = dist != null ? Math.max(1, Math.round(dist / 80)) : null;
      return { item, missing: [], dist, walkMins, score: scoreStudent(item, [], dist) };
    });
  const pool = fromItems.concat(osmCandidates);
  if(filters.vetoedIds && filters.vetoedIds.length){
    return pool.filter(c => !filters.vetoedIds.includes(c.item.id));
  }
  return pool;
}

/* ---------- Home pool (FR-07/08/09/10, §6 formula) ---------- */

export function homeFiltersMatch(r, filters){
  if(filters.methodSel.length && !filters.methodSel.includes(r.method)) return false;
  if(filters.tasteSel.length && !filters.tasteSel.includes(r.taste)) return false;
  return true;
}

export function homeEligibility(r, state){
  const fridgeSet = new Set(state.fridgeItems);
  const missing = (r.ingredients || []).filter(i => !fridgeSet.has(i));
  if(missing.length === 0) return { ok: true, missing: [] };
  if(missing.length === 1 && state.allowOneMissing) return { ok: true, missing };
  return { ok: false, missing };
}

export function scoreHome(r, missing, state){
  let s = 100;
  const useSoonSet = new Set(state.useSoonItems);
  s += 40 * (r.ingredients || []).filter(i => useSoonSet.has(i)).length;              // W_perishable
  if(missing.length === 0 && (r.ingredients || []).length > 0) s += 25;
  else if(missing.length === 1) s -= 12;                                             // W_completeness
  if(r.lastCookedAt && Date.now() - r.lastCookedAt < RECIPE_CD_HOME) s -= 60;        // P_recipe
  if(r.primaryProtein && (state.history || []).some(h =>
      h.persona === "home" && h.protein === r.primaryProtein &&
      Date.now() - h.timestamp < PROTEIN_CD)) s -= 45;                               // P_protein
  s += Math.random() * EPS_MAX;
  return Math.round(s * 10) / 10;
}

export function buildHomePool(state, filters, role){ // role: 'main' | 'side'
  const pool = state.homeRecipes
    .filter(r => r.role === role)
    .filter(r => homeFiltersMatch(r, filters))
    .map(r => {
      const e = homeEligibility(r, state);
      return e.ok ? { item: r, missing: e.missing, score: scoreHome(r, e.missing, state) } : null;
    })
    .filter(Boolean);
  if(filters.vetoedIds && filters.vetoedIds.length){
    return pool.filter(c => !filters.vetoedIds.includes(c.item.id));
  }
  return pool;
}

/* Complementary side: avoid duplicating the main's protein, keep Use-Soon boost. */
export function pairSide(main, state, filters){
  const sides = buildHomePool(state, filters, "side");
  if(!sides.length) return null;
  const scored = sides.map(s => {
    let adj = s.score;
    if(main.item.primaryProtein && s.item.primaryProtein === main.item.primaryProtein) adj -= 35;
    return { ...s, adj: Math.round(adj * 10) / 10 };
  }).sort((a,b) => b.adj - a.adj);
  return scored[0];
}

/* ---------- Selection ---------- */

/* Smart weighted spin: weight by max(score, 1)² — favors leaders, keeps variety. */
export function weightedPick(pool){
  const weights = pool.map(c => Math.pow(Math.max(c.score, 1), 2));
  const total = weights.reduce((a,b) => a+b, 0);
  let r = Math.random() * total;
  for(let i=0;i<pool.length;i++){ r -= weights[i]; if(r <= 0) return pool[i]; }
  return pool[pool.length-1];
}

/* Bracket: top-8 by score, shuffled for fair seeding. */
export function bracketSeeds(pool){
  if(!pool || !pool.length) return [];
  const seeds = pool.slice().sort((a,b) => b.score - a.score).slice(0, 8);
  for(let i = seeds.length-1; i > 0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [seeds[i], seeds[j]] = [seeds[j], seeds[i]];
  }
  return seeds;
}

export function bracketPairs(seeds){
  if(seeds.length === 1) return [[seeds[0], null]];
  const pairs = [];
  for(let i = 0; i + 1 < seeds.length; i += 2) pairs.push([seeds[i], seeds[i+1]]);
  if(seeds.length % 2 === 1) pairs.push([seeds[seeds.length-1], null]); // bye
  return pairs;
}

/* ---------- Logging & cooldowns (FR-10) ---------- */

export function logStudent(state, item){
  item.lastEatenAt = Date.now();
  state.history.unshift({
    id: uid("log"), persona: "student", title: item.name, protein: null, timestamp: Date.now()
  });
  state.history = state.history.slice(0, 60);
  return state;
}

export function logHome(state, main, side){
  const now = Date.now();
  const sideItem = side ? (side.item || side) : null; // accept candidate wrapper or raw recipe
  main.lastCookedAt = now;
  if(sideItem) sideItem.lastCookedAt = now;
  const title = sideItem ? main.name + " + " + sideItem.name : main.name;
  state.history.unshift({
    id: uid("log"), persona: "home", title, protein: main.primaryProtein, timestamp: now
  });
  state.history = state.history.slice(0, 60);
  // clear Use Soon flags on consumed perishables
  const consumed = new Set([...(main.ingredients||[]), ...(sideItem ? sideItem.ingredients || [] : [])]);
  state.useSoonItems = state.useSoonItems.filter(i => !consumed.has(i));
  return state;
}

/* ---------- Veto pruning (FR-12) ---------- */

export function vetoPrunedIds(persona, result, pool, reason){
  const prune = [];
  pool.forEach(c => {
    let hit = false;
    if(persona === "student"){
      if(reason === "far_missing")  hit = (c.dist != null && c.dist > 500) || c.missing.length > 0;
      if(reason === "pricey_prep")  hit = c.item.budget !== "$" || (c.item.kind === "dish" && ["dorm-prep","30m"].some(x => (c.item.effort||"").includes(x)) && (c.item.ingredients||[]).length >= 3);
      if(reason === "vibe")         hit = c.item.vibe === result.item.vibe && c.item.id !== result.item.id;
    }else{
      if(reason === "far_missing")  hit = c.missing.length > 0;
      if(reason === "pricey_prep")  hit = (c.item.durationMins || 0) > 25;
      if(reason === "vibe")         hit = c.item.taste === result.item.taste && c.item.id !== result.item.id;
    }
    if(hit) prune.push(c.item.id);
  });
  return prune;
}

/* ---------- math (re-exported for app convenience) ---------- */

export function haversineMeters(a, b){
  const R = 6371000, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function uid(prefix){
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2,7);
}
