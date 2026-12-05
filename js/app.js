/* =====================================================================
   BiteDecide — app.js
   UI state controller, delegated event listeners, screen routing,
   dark-mode toggle. Imports the engine modules and renders screens.
   ===================================================================== */

import { t, setLang, renderLangChrome, i18nState } from "./i18n.js";
import {
  loadState, saveState, resetState, setDataPacks,
  readHashLink, applyLinkData, encodeShareLink, exportJSON, importJSONText
} from "./storage.js";
import {
  RECIPE_CD_STUDENT, RECIPE_CD_HOME, PROTEIN_CD,
  buildStudentPool, buildHomePool, pairSide, weightedPick, bracketSeeds,
  bracketPairs, logStudent, logHome, vetoPrunedIds, uid
} from "./scoring.js";
import {
  PINS, activeLocation, getPosition, fetchNearbyPlaces, pruneOverpassCache, walkMins, setPins
} from "./location.js";
/* ---------------- app state ---------------- */

let ING_CATALOG = { proteins: [], veggies: [] };

const ui = {
  tab: "decide",
  theme: localStorage.getItem("bitedecide_theme") ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  student: { entry: "what", effortSel: [], budgetSel: [], vibeSel: [], radius: 1000, locStatus: "", locLoading: false },
  home: { methodSel: [], tasteSel: [], format: "set" },
  session: null, // { persona, vetoedIds, result, bracket, vetoOpen }
  pendingLink: null,
  osmPool: []
};

let state = null; // loaded in boot() once data packs arrive

const $ = sel => document.querySelector(sel);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function toast(msg, ms = 2600){
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._h);
  el._h = setTimeout(() => el.classList.remove("show"), ms);
}

async function copyText(text){
  try{ await navigator.clipboard.writeText(text); return true; }
  catch(e){
    try{
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove(); return true;
    }catch(_){ return false; }
  }
}

function timeAgo(ts){
  const m = Math.floor((Date.now()-ts)/60000);
  if(m < 1) return t("justNow");
  if(m < 60) return m + "m";
  const h = Math.floor(m/60);
  if(h < 24) return h + "h";
  return Math.floor(h/24) + "d";
}

/* ---------------- option catalogs (i18n-aware) ---------------- */

const EFFORTS = [
  { v:"no-cook",    key:"eNoCook" },   { v:"dorm-prep", key:"eDormPrep" },
  { v:"walk-out",   key:"eWalkOut" },  { v:"delivery",  key:"eDelivery" }
];
const BUDGETS = [ { v:"$" }, { v:"$$" }, { v:"$$$" } ];
const VIBES = [
  { v:"spicy", key:"vSpicy" }, { v:"soupy", key:"vSoupy" },
  { v:"light", key:"vLight" }, { v:"heavy", key:"vHeavy" }
];
const METHODS = [
  { v:"15m-express",   key:"mExpress" },  { v:"30m-weeknight", key:"mWeeknight" },
  { v:"one-pot",       key:"mOnePot" },   { v:"weekend",       key:"mWeekend" }
];
const TASTES = [
  { v:"mild",   key:"tMild" },   { v:"spicy", key:"tSpicy" },
  { v:"light",  key:"tLight" },  { v:"hearty", key:"tHearty" }
];
const PROTEIN_OPTIONS = ["Chicken","Fish","Beef","Eggs","Tofu","Minced Pork","Pork Ribs","Pork","Lamb","Seafood"];

/* ---------------- theme ---------------- */

function applyTheme(){
  document.documentElement.setAttribute("data-theme", ui.theme);
  const btn = $("#btn-theme");
  if(btn) btn.textContent = ui.theme === "dark" ? "☀️" : "🌙";
}
function toggleTheme(){
  ui.theme = ui.theme === "dark" ? "light" : "dark";
  try{ localStorage.setItem("bitedecide_theme", ui.theme); }catch(e){}
  applyTheme();
}

/* ---------------- session & decisions ---------------- */

function startSession(persona){
  const prev = ui.session && ui.session.persona === persona && Array.isArray(ui.session.vetoedIds)
    ? ui.session.vetoedIds.slice() : null;
  ui.session = { persona, vetoedIds: prev || [], result: null, bracket: null, vetoOpen: false };
}

function studentFilters(){
  return { ...ui.student, vetoedIds: ui.session && ui.session.persona === "student" ? ui.session.vetoedIds : [] };
}
function homeFilters(){
  return { methodSel: ui.home.methodSel, tasteSel: ui.home.tasteSel,
           vetoedIds: ui.session && ui.session.persona === "home" ? ui.session.vetoedIds : [] };
}

function doStudentSpin(){
  const pool = buildStudentPool(state, studentFilters(), activeLocation(state), ui.osmPool);
  if(!pool.length){ toast(t("toastNoMatch")); render(); return; }
  startSession("student");
  ui.session.result = weightedPick(pool);
  render();
}

function doHomeSpin(){
  const mains = buildHomePool(state, homeFilters(), "main");
  if(!mains.length){ toast(t("toastNoMatchHome")); render(); return; }
  startSession("home");
  const pick = weightedPick(mains);
  ui.session.result = { ...pick, pairedSide: ui.home.format === "set" ? pairSide(pick, state, homeFilters()) : null };
  render();
}

function startBracket(){
  let seeds, persona;
  if(state.activePersona === "student"){
    persona = "student";
    seeds = buildStudentPool(state, studentFilters(), activeLocation(state), ui.osmPool);
  }else{
    persona = "home";
    seeds = buildHomePool(state, homeFilters(), "main");
  }
  if(!seeds.length){ toast(t("toastNoCand")); return; }
  if(seeds.length === 1){ toast(t("toastBracketOne")); }
  startSession(persona);
  ui.session.bracket = { seeds: bracketSeeds(seeds) };
  render();
}

function bracketChoose(pick, other){
  const b = ui.session.bracket;
  b.seeds = b.seeds.filter(c => c !== other);
  if(b.seeds.length === 1){
    const champion = b.seeds[0];
    ui.session.bracket = null;
    if(ui.session.persona === "home"){
      ui.session.result = { ...champion, pairedSide: ui.home.format === "set" ? pairSide(champion, state, homeFilters()) : null };
    }else{
      ui.session.result = champion;
    }
    render();
    toast(t("champion"));
  }else{
    render();
  }
}

function vetoPrune(reason){
  const s = ui.session;
  if(!s || !s.result) return;
  const r = s.result;
  const pool = s.persona === "student"
    ? buildStudentPool(state, studentFilters(), activeLocation(state), ui.osmPool)
    : buildHomePool(state, homeFilters(), "main");
  const extraIds = vetoPrunedIds(s.persona, r, pool, reason);
  extraIds.forEach(id => { if(!s.vetoedIds.includes(id)) s.vetoedIds.push(id); });
  s.vetoOpen = false;
  if(s.persona === "student") doStudentSpin(); else doHomeSpin();
}

function groceryText(missing){
  return t("groceryMsg", { list: missing.join(", ") });
}
async function shareGrocery(missing){
  const ok = await copyText(groceryText(missing));
  toast(ok ? t("toastGroceryOk") : t("toastGroceryFail") + "\n" + groceryText(missing), 4200);
}

function mapsUrl(c){
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.item.name);
}

/* ---------------- discovery ---------------- */

async function discoverNearby(){
  const loc = activeLocation(state);
  const { places, cached, degraded } = await fetchNearbyPlaces(loc.lat, loc.lng, ui.student.radius);
  const existing = new Set(state.studentItems.filter(i => i.kind === "place").map(i => i.id));
  ui.osmPool = places.filter(p => !existing.has(p.id));
  ui.student.locLoading = false;
  ui.student.locStatus = degraded
    ? t("stOverpassDown")
    : (cached ? t("stCached") + " " + ui.osmPool.length + " " + t("stNearbyCached") : t("stFound") + " " + ui.osmPool.length + " " + t("stNearby"));
  render();
}

async function useGPS(){
  if(!navigator.geolocation){ ui.student.locStatus = t("stGpsNotSup"); render(); return; }
  ui.student.locLoading = true; ui.student.locStatus = "";
  render();
  const res = await getPosition();
  if(res.ok){
    state.liveCoords = res.coords;
    ui.student.locLoading = false;
    ui.student.locStatus = t("stDiscovering");
    saveState(state);
    if(ui.student.entry !== "what") discoverNearby(); else render();
  }else{
    ui.student.locLoading = false;
    ui.student.locStatus = res.code === "denied" ? t("stGpsDenied") : t("stGpsUnavail");
    state.liveCoords = null;
    render();
  }
}

/* ---------------- rendering ---------------- */

function render(){
  $("#btn-persona-student").setAttribute("aria-pressed", String(state.activePersona === "student"));
  $("#btn-persona-home").setAttribute("aria-pressed", String(state.activePersona === "home"));
  document.querySelectorAll("nav.tabs button").forEach(b =>
    b.setAttribute("aria-selected", String(b.dataset.tab === ui.tab)));
  const content = $("#tab-content");
  if(ui.tab === "decide") renderDecide(content);
  else if(ui.tab === "pool") renderPool(content);
  else renderHistory(content);
  renderLangChrome();
}

function pillGroup(list, sel, action){
  return '<div class="pill-row">' + list.map(p =>
    `<button class="pill" data-action="${action}" data-v="${p.v}" aria-pressed="${sel.includes(p.v)}">${p.key ? t(p.key) : p.v}</button>`
  ).join("") + '</div>';
}

function renderDecide(root){
  let html = state.activePersona === "student" ? studentDecideHTML() : homeDecideHTML();
  if(ui.session){
    if(ui.session.bracket) html += bracketHTML();
    else if(ui.session.result) html += resultHTML();
  }
  root.innerHTML = html;
  updateBottomBar();
}

function studentDecideHTML(){
  const f = ui.student;
  const pool = buildStudentPool(state, studentFilters(), activeLocation(state), ui.osmPool);
  let loc = "";
  if(f.entry !== "what"){
    const pinOpts = Object.entries(PINS).map(([k,p]) =>
      `<option value="${k}" ${state.activePinKey===k && !state.liveCoords ? "selected":""}>${esc(p.label)}</option>`).join("");
    loc = `
    <div class="card">
      <h2>${t("locTitle")}</h2>
      <div class="sub">${t("locSub")}</div>
      <div style="display:flex;gap:8px;margin-bottom:10px">
        <button class="btn btn-dark btn-sm" data-action="use-gps" style="flex:1">${t("useGps")}</button>
        <select id="pin-select" style="flex:1" aria-label="${t("pinLabel")}">${pinOpts}</select>
      </div>
      <div class="field-row">
        <div class="field">
          <label>${t("radiusLabel")}</label>
          <select id="radius-select" aria-label="${t("radiusLabel")}">
            <option value="500" ${f.radius===500?"selected":""}>${t("r500")}</option>
            <option value="1000" ${f.radius===1000?"selected":""}>${t("r1000")}</option>
            <option value="2500" ${f.radius===2500?"selected":""}>${t("r2500")}</option>
          </select>
        </div>
      </div>
      <div class="loc-status">${
        f.locLoading ? '<span class="spinner"></span> ' + t("stFinding")
        : f.locStatus ? esc(f.locStatus)
        : state.liveCoords
          ? `${t("stGpsActive")} (${state.liveCoords.lat.toFixed(4)}, ${state.liveCoords.lng.toFixed(4)})`
          : t("stUsingPin") + " " + esc(PINS[state.activePinKey].label)
      }</div>
    </div>`;
  }
  return `
  <div class="card">
    <h2>${t("studentTitle")}</h2>
    <div class="sub">${t("studentSub")}</div>
    <div class="segmented" role="group" aria-label="${t("studentTitle")}" style="margin-bottom:14px">
      <button data-action="student-entry" data-v="what" aria-pressed="${f.entry==='what'}">${t("entryWhat")}</button>
      <button data-action="student-entry" data-v="where" aria-pressed="${f.entry==='where'}">${t("entryWhere")}</button>
      <button data-action="student-entry" data-v="both" aria-pressed="${f.entry==='both'}">${t("entryBoth")}</button>
    </div>
    <div class="section-label">${t("fEffort")}</div>
    ${pillGroup(EFFORTS, f.effortSel, "student-effort")}
    <div class="section-label">${t("fBudget")}</div>
    ${pillGroup(BUDGETS, f.budgetSel, "student-budget")}
    <div class="section-label">${t("fVibe")}</div>
    ${pillGroup(VIBES, f.vibeSel, "student-vibe")}
  </div>
  ${loc}
  <div id="pool-guard"></div>
  <div class="match-note" style="text-align:center;font-size:.74rem;color:var(--ink-2);font-weight:700;margin-bottom:12px">
    ${pool.length} ${t(pool.length===1 ? "candidate" : "candidates")} ${t("poolCount")}
  </div>`;
}

function homeDecideHTML(){
  const fridgeSet = new Set(state.fridgeItems);
  const useSoonSet = new Set(state.useSoonItems);
  // dropdown options: not-yet-in-fridge ingredients per category
  const ddOptions = items => items
    .filter(i => !fridgeSet.has(i))
    .map(i => `<option value="${esc(i)}">${esc(i)}</option>`).join("");
  // selected items stay as compact chips with 🔥 + remove
  const pickedChips = state.fridgeItems.map(i =>
    `<span class="chip-wrap">
      <button class="chip" data-action="toggle-fridge" data-v="${esc(i)}" aria-checked="true" title="${t("removeBtn")}">${esc(i)}</button>
      <button class="flame usesoon" data-action="toggle-usesoon" data-v="${esc(i)}" aria-checked="${useSoonSet.has(i)}" title="${t("usesUseSoon")}" aria-label="${t("usesUseSoon")}: ${esc(i)}">🔥</button>
      <button class="chip-x" data-action="toggle-fridge" data-v="${esc(i)}" title="${t("removeBtn")}" aria-label="${t("removeBtn")}: ${esc(i)}">✕</button>
    </span>`).join("");
  const mainsCount = buildHomePool(state, homeFilters(), "main").length;
  return `
  <div class="card">
    <h2>${t("fridgeTitle")}</h2>
    <div class="sub">${t("fridgeSub")}</div>
    <div class="field-row">
      <div class="field">
        <label for="fridge-protein-select">${t("catProteins")}</label>
        <select id="fridge-protein-select" data-fridge-add="protein">
          <option value="">${t("fridgePick")}</option>
          ${ddOptions(ING_CATALOG.proteins)}
        </select>
      </div>
      <div class="field">
        <label for="fridge-veggie-select">${t("catVeggies")}</label>
        <select id="fridge-veggie-select" data-fridge-add="veggie">
          <option value="">${t("fridgePick")}</option>
          ${ddOptions(ING_CATALOG.veggies)}
        </select>
      </div>
    </div>
    <div class="section-label">${t("inFridge")}</div>
    ${pickedChips
      ? `<div class="chip-grid">${pickedChips}</div>`
      : `<div class="empty-note">${t("fridgeEmpty")}</div>`}
    <div class="switch-row" style="margin-top:12px">
      <span><span class="lbl">${t("useSoonTitle")}</span>
        <span class="desc">${t("useSoonDesc")}</span></span>
      <button class="switch" role="switch" aria-checked="${state.allowOneMissing}" aria-label="${t("useSoonSw")}" data-action="toggle-one-missing"></button>
    </div>
  </div>
  <div class="card">
    <h2>${t("funnelTitle")}</h2>
    <div class="sub">${t("funnelSub")}</div>
    <div class="section-label">${t("fMethod")}</div>
    ${pillGroup(METHODS, ui.home.methodSel, "home-method")}
    <div class="section-label">${t("fTaste")}</div>
    ${pillGroup(TASTES, ui.home.tasteSel, "home-taste")}
    <div class="section-label">${t("fFormat")}</div>
    <div class="segmented" role="group" aria-label="${t("fFormat")}">
      <button data-action="home-format" data-v="single" aria-pressed="${ui.home.format==='single'}">${t("fmtSingle")}</button>
      <button data-action="home-format" data-v="set" aria-pressed="${ui.home.format==='set'}">${t("fmtSet")}</button>
    </div>
  </div>
  <div class="match-note" style="text-align:center;font-size:.74rem;color:var(--ink-2);font-weight:700;margin-bottom:12px">
    ${mainsCount} ${t("dinnerIdeas")}
  </div>`;
}

/* ----- result cards ----- */

function resultHTML(){
  const s = ui.session;
  return s.persona === "student" ? studentResultHTML(s.result) : homeResultHTML(s.result);
}

function studentResultHTML(r){
  const it = r.item;
  const pills = [];
  if(it.kind === "dish" && it.effort === "dorm-prep") pills.push(`<span class="meta-pill">⏱️ 15m</span>`);
  if(r.dist != null) pills.push(`<span class="meta-pill num">📍 ${r.dist >= 1000 ? (r.dist/1000).toFixed(1)+"km" : r.dist+"m"} · ${r.walkMins}m ${t("walk")}</span>`);
  pills.push(`<span class="meta-pill">${esc(it.budget)} ${t("budgetPill")}</span>`);
  if(it.vibe !== "any") pills.push(`<span class="meta-pill">${t("v" + cap(it.vibe))}</span>`);
  const useSoonHit = (it.ingredients||[]).some(i => state.useSoonItems.includes(i));
  if(useSoonHit) pills.push(`<span class="meta-pill warn">🔥 ${t("usesUseSoon")} ${t("catProteins") === "Protein" ? "Use-Soon item" : "bahan Use-Soon"}</span>`);
  if(r.missing.length === 0 && (it.ingredients||[]).length) pills.push(`<span class="meta-pill">${t("allInPantry")}</span>`);
  const ings = (it.ingredients||[]).length
    ? `<div class="ing-row">${it.ingredients.map(i =>
        `<span class="ing ${r.missing.includes(i) ? "missing" : ""}">${esc(i)}${r.missing.includes(i) ? " " + t("missing") : ""}</span>`).join("")}</div>` : "";
  const mapLink = it.kind === "place"
    ? `<a class="meta-pill map" href="${mapsUrl(r)}" target="_blank" rel="noopener">${t("openInMaps")}</a>` : "";
  const onCd = it.lastEatenAt && Date.now()-it.lastEatenAt < RECIPE_CD_STUDENT;
  return `
  <div class="card result-card">
    <span class="winner-tag">${t("tonightPick")}</span>
    <div class="result-title">${esc(it.name)}</div>
    <div class="meta-pills">${pills.join("")}</div>
    ${it.prepTip ? `<div class="prep-tip">${esc(it.prepTip)}</div>` : ""}
    ${ings}
    <div class="meta-pills">${mapLink}</div>
    ${onCd ? `<div class="meta-pills"><span class="meta-pill warn">${t("onCd")}</span></div>` : ""}
    <div class="result-actions">
      <button class="btn btn-dark btn-sm" data-action="log-student">${t("logEaten")}</button>
      <button class="btn btn-ghost btn-sm" data-action="veto-open">${t("vetoReroll")}</button>
      <button class="btn btn-ghost btn-sm" data-action="clear-session">${t("differentPick")}</button>
    </div>
    ${ui.session.vetoOpen ? vetoReasonsHTML() : ""}
  </div>`;
}

function homeResultHTML(r){
  const it = r.item;
  const side = r.pairedSide;
  const pills = [`<span class="meta-pill num">⏱️ ${it.durationMins}m</span>`];
  const useSoonHits = (it.ingredients||[]).filter(i => state.useSoonItems.includes(i));
  if(useSoonHits.length) pills.push(`<span class="meta-pill warn">🔥 ${t("usesUseSoon")} ${esc(useSoonHits.join(", "))}</span>`);
  if(r.missing.length === 0 && (it.ingredients||[]).length) pills.push(`<span class="meta-pill">${t("allInFridge")}</span>`);
  const ingRow = list => `<div class="ing-row">${list.map(i =>
    `<span class="ing ${r.missing.includes(i) ? "missing" : ""}">${esc(i)}${r.missing.includes(i) ? " " + t("missing") : ""}</span>`).join("")}</div>`;
  const grocery = r.missing.length === 1
    ? `<div style="background:rgba(217,155,38,.12);border:1px solid rgba(217,155,38,.4);border-radius:12px;padding:12px;margin-bottom:12px">
         <div style="font-size:.78rem;font-weight:700;margin-bottom:6px">${t("groceryAway")} ${esc(r.missing[0])}</div>
         <button class="btn btn-primary btn-sm" data-action="share-grocery">${t("shareGrocery")}</button>
       </div>` : "";
  const sideHtml = side ? `
    <div class="side-card">
      <h4>${t("pairedSide")}</h4>
      <div class="nm">${esc(side.item.name)}</div>
      <div class="lr-meta"><span class="num">⏱️ ${side.item.durationMins}m</span>${side.missing.length ? `<span class="cd-badge">${t("missing").replace("· ","")} ${esc(side.missing.join(", "))}</span>` : t("inFridge")}</div>
      <div class="prep-tip" style="margin-top:8px;margin-bottom:0">${esc(side.item.steps)}</div>
    </div>` : "";
  return `
  <div class="card result-card">
    <span class="winner-tag">${t("tonightDinner")}</span>
    <div class="result-title">${esc(it.name)}</div>
    <div class="meta-pills">${pills.join("")}</div>
    ${grocery}
    <div class="prep-tip">${esc(it.steps)}</div>
    ${ingRow(it.ingredients || [])}
    ${sideHtml}
    <div class="result-actions" style="margin-top:12px">
      <button class="btn btn-primary btn-sm" data-action="log-home">${t("logDinner")}</button>
      <button class="btn btn-ghost btn-sm" data-action="veto-open">${t("vetoReroll")}</button>
      <button class="btn btn-ghost btn-sm" data-action="clear-session">${t("differentPick")}</button>
    </div>
    ${ui.session.vetoOpen ? vetoReasonsHTML() : ""}
  </div>`;
}

function vetoReasonsHTML(){
  return `
  <div class="veto-reasons" role="group" aria-label="${t("vetoAsk")}">
    <div style="font-size:.7rem;font-weight:800;color:var(--terra);text-transform:uppercase;letter-spacing:.1em">${t("vetoAsk")}</div>
    <button data-action="veto" data-v="far_missing">${t("vFar")}</button>
    <button data-action="veto" data-v="pricey_prep">${t("vPricey")}</button>
    <button data-action="veto" data-v="vibe">${t("vVibe")}</button>
  </div>`;
}

/* ----- bracket ----- */

function bracketHTML(){
  const b = ui.session.bracket;
  const pairs = bracketPairs(b.seeds);
  const total = b.seeds.length;
  const card = c => {
    if(!c) return `<div class="bracket-card" style="opacity:.5;align-items:center;justify-content:center"><span style="font-size:.72rem;color:var(--ink-2);font-weight:700">${t("bye")}</span></div>`;
    const meta = [];
    if(ui.session.persona === "student"){
      if(c.dist != null) meta.push(`<span class="num">📍 ${c.dist}m · ${c.walkMins}m ${t("walk")}</span>`);
      meta.push(`<span>${esc(c.item.budget)}</span>`);
      if(c.item.vibe !== "any") meta.push(`<span>${t("v" + cap(c.item.vibe))}</span>`);
    }else{
      meta.push(`<span class="num">⏱️ ${c.item.durationMins}m</span><span>${esc(c.item.primaryProtein)}</span>`);
      if(c.missing.length) meta.push(`<span class="cd-badge">${t("missing").replace("· ","")} ${c.missing.length}</span>`);
    }
    return `<button class="bracket-card" data-action="bracket-pick" data-id="${esc(c.item.id)}">
      <span class="bc-name">${esc(c.item.name)}</span>
      <span><span class="bc-meta">${meta.join("")}</span><span class="pick-hint">${t("tapAdvance")}</span></span>
    </button>`;
  };
  const pair = pairs.find(p => p[1] !== null);
  if(!pair){ setTimeout(() => bracketChoose(pairs[0][0], null), 0); return ""; }
  return `
  <div class="card">
    <div class="bracket-round">${t("bracketTitle")} · ${total} ${t("bracketLeft")}</div>
    <div class="sub" style="font-size:.74rem;color:var(--ink-2);margin-bottom:12px">${t("bracketSub")}</div>
    <div class="bracket-pair">
      ${card(pair[0])}
      ${card(pair[1])}
    </div>
  </div>`;
}

/* ----- bottom bar ----- */

function updateBottomBar(){
  const bar = $("#bottom-bar");
  if(ui.tab !== "decide"){ bar.classList.remove("visible"); return; }
  bar.classList.add("visible");
  const pool = state.activePersona === "student"
    ? buildStudentPool(state, studentFilters(), activeLocation(state), ui.osmPool).length
    : buildHomePool(state, homeFilters(), "main").length;
  $("#cta-main").textContent = state.activePersona === "student" ? t("ctaStudent") : t("ctaHome");
  $("#cta-bracket").style.display = pool >= 2 ? "" : "none";
  $("#match-count").textContent = pool === 0
    ? t("matchEmpty")
    : pool + " " + t(pool===1 ? "candidate" : "candidates") + " " + t("matchReady");
}

/* ----- pool tab ----- */

function effortLabel(v){
  return { "no-cook":t("eNoCook"), "dorm-prep":t("eDormPrep"), "walk-out":t("eWalkOut"), "delivery":t("eDelivery") }[v] || v;
}
function mealTimeLabel(v){
  return { breakfast:t("fBreakfast"), lunch:t("fLunch"), dinner:t("fDinner") }[v] || v;
}
function methodLabel(v){
  const map = { "15m-express":t("mExpress"), "30m-weeknight":t("mWeeknight"), "one-pot":t("mOnePot"), "weekend":t("mWeekend") };
  return (map[v] || v).replace(/^[^\s]+ /, "");
}
function tasteLabel(v){
  return { mild:t("tMild"), spicy:t("tSpicy"), light:t("tLight"), hearty:t("tHearty") }[v] || v;
}

function renderPool(root){
  root.innerHTML = state.activePersona === "student" ? studentPoolHTML() : homePoolHTML();
}

function studentPoolHTML(){
  return `
  <div class="card">
    <h2>${t("pantryTitle")}</h2>
    <div class="sub">${t("pantrySub")}</div>
    <div class="chip-grid" style="margin-bottom:12px">
      ${state.studentPantry.map(i => `<span class="chip-wrap"><span class="chip" aria-checked="true">${esc(i)}</span>
        <button class="flame" data-action="del-pantry" data-v="${esc(i)}" title="${t("deleteBtn")}" style="display:inline-flex;background:rgba(200,90,50,.1);color:var(--terra);border:1px solid rgba(200,90,50,.3)">✕</button></span>`).join("") || `<span class="empty-note" style="width:100%">—</span>`}
    </div>
    <form data-form="add-pantry" style="display:flex;gap:8px">
      <input type="text" name="item" placeholder="${t("addPlaceholder")}" aria-label="${t("addPlaceholder")}" required>
      <button class="btn btn-dark btn-sm" type="submit">${t("addBtn")}</button>
    </form>
  </div>
  <div class="card">
    <h2>${t("poolTitle")}</h2>
    <div class="sub">${t("poolSub")}</div>
    ${studentItemsList()}
    <details class="editor">
      <summary>${t("addDishPlace")}</summary>
      ${studentItemForm(null)}
    </details>
  </div>`;
}

function cdChipForStudent(it){
  const h = it.lastEatenAt ? hoursLeftView(it.lastEatenAt, RECIPE_CD_STUDENT) : null;
  return h ? `<span class="cd-badge">❄️ ${h}${t("cdHours")}</span>` : "";
}
function hoursLeftView(ts, cdMs){
  const left = (ts + cdMs) - Date.now();
  return left <= 0 ? null : Math.max(1, Math.round(left / 3600000));
}

function studentItemsList(){
  if(!state.studentItems.length) return `<div class="empty-note">—</div>`;
  return state.studentItems.map(it => `
    <div class="list-row">
      <div class="lr-main">
        <div class="lr-name">${it.kind === "place" ? "📍 " : "🍳 "}${esc(it.name)} ${cdChipForStudent(it)}</div>
        <div class="lr-meta">
          <span>${esc(it.budget)}</span>
          <span>${effortLabel(it.effort)}</span>
          ${it.vibe !== "any" ? `<span>${t("v" + cap(it.vibe))}</span>` : ""}
          ${it.mealTime !== "any" ? `<span>${mealTimeLabel(it.mealTime)}</span>` : ""}
          ${(it.ingredients||[]).length ? `<span>· ${esc((it.ingredients||[]).join(", "))}</span>` : ""}
        </div>
      </div>
      <div class="lr-actions">
        <button data-action="edit-item" data-id="${esc(it.id)}">${t("editBtn")}</button>
        <button class="del" data-action="del-item" data-id="${esc(it.id)}">${t("deleteBtn")}</button>
      </div>
    </div>`).join("") + `<div id="edit-item-slot"></div>`;
}

function studentItemForm(existing){
  const it = existing || { name:"", kind:"dish", effort:"dorm-prep", budget:"$", vibe:"any", mealTime:"any", ingredients:"", prepTip:"", lat:"", lng:"" };
  const opt = (v,l,cur) => `<option value="${v}" ${cur===v?"selected":""}>${l}</option>`;
  return `
  <form data-form="save-item" data-id="${esc(it.id||"")}">
    <div class="field"><label>${t("fName")}</label><input type="text" name="name" value="${esc(it.name)}" required></div>
    <div class="field-row">
      <div class="field"><label>${t("fType")}</label><select name="kind">
        ${opt("dish",t("fDish"),it.kind)}${opt("place",t("fPlace"),it.kind)}
      </select></div>
      <div class="field"><label>${t("fBudget")}</label><select name="budget">
        ${opt("$","$",it.budget)}${opt("$$","$$",it.budget)}${opt("$$$","$$$",it.budget)}
      </select></div>
    </div>
    <div class="field-row">
      <div class="field"><label>${t("fEffortL")}</label><select name="effort">
        ${opt("no-cook",t("eNoCook"),it.effort)}${opt("dorm-prep",t("eDormPrep"),it.effort)}${opt("walk-out",t("eWalkOut"),it.effort)}${opt("delivery",t("eDelivery"),it.effort)}
      </select></div>
      <div class="field"><label>${t("fVibeL")}</label><select name="vibe">
        ${opt("any",i18nState.lang==="bm"?"Bebas":"Any",it.vibe)}${opt("spicy",t("vSpicy"),it.vibe)}${opt("soupy",t("vSoupy"),it.vibe)}${opt("light",t("vLight"),it.vibe)}${opt("heavy",t("vHeavy"),it.vibe)}
      </select></div>
    </div>
    <div class="field-row">
      <div class="field"><label>${t("fBestTime")}</label><select name="mealTime">
        ${opt("any",t("fAnyTime"),it.mealTime)}${opt("breakfast",t("fBreakfast"),it.mealTime)}${opt("lunch",t("fLunch"),it.mealTime)}${opt("dinner",t("fDinner"),it.mealTime)}
      </select></div>
      <div class="field"><label>${t("fCoords")}</label><input type="text" name="coords" value="${it.lat!=null?it.lat+","+it.lng:""}" placeholder="3.1408, 101.6932"></div>
    </div>
    <div class="field"><label>${t("fIngredients")}</label><input type="text" name="ingredients" value="${esc((it.ingredients||[]).join(", "))}" placeholder="Eggs, Rice"></div>
    <div class="field"><label>${t("fTip")}</label><input type="text" name="prepTip" value="${esc(it.prepTip||"")}"></div>
    <button class="btn btn-primary btn-sm" type="submit">${existing ? t("saveChanges") : t("addToPool")}</button>
  </form>`;
}

function homePoolHTML(){
  return `
  <div class="card">
    <h2>${t("recipeTitle")}</h2>
    <div class="sub">${t("recipeSub")}</div>
    ${homeRecipeList()}
    <details class="editor">
      <summary>${t("addRecipe")}</summary>
      ${homeRecipeForm(null)}
    </details>
  </div>`;
}

function homeRecipeList(){
  if(!state.homeRecipes.length) return `<div class="empty-note">—</div>`;
  const rows = state.homeRecipes.map(r => {
    const cdR = r.lastCookedAt ? hoursLeftView(r.lastCookedAt, RECIPE_CD_HOME) : null;
    const lastProteinLog = r.primaryProtein
      ? state.history.find(h => h.persona==="home" && h.protein===r.primaryProtein) : null;
    const cdP = lastProteinLog && Date.now()-lastProteinLog.timestamp < PROTEIN_CD
      ? hoursLeftView(lastProteinLog.timestamp, PROTEIN_CD) : null;
    return `
    <div class="list-row">
      <div class="lr-main">
        <div class="lr-name">${r.role === "main" ? "🍛" : "🥬"} ${esc(r.name)}
          ${cdR ? `<span class="cd-badge">${t("cdRecipe")} ${cdR}h</span>` : ""}
          ${cdP ? `<span class="cd-badge">🍳 ${esc(r.primaryProtein)} ${cdP}h</span>` : ""}
        </div>
        <div class="lr-meta">
          <span>${r.role === "main" ? t("main") + " · " + esc(r.primaryProtein||"") : t("side")}</span>
          <span class="num">⏱️ ${r.durationMins}m</span>
          <span>${methodLabel(r.method)}</span>
          <span>${tasteLabel(r.taste)}</span>
          <span>· ${esc((r.ingredients||[]).join(", "))}</span>
        </div>
      </div>
      <div class="lr-actions">
        <button data-action="edit-recipe" data-id="${esc(r.id)}">${t("editBtn")}</button>
        <button class="del" data-action="del-recipe" data-id="${esc(r.id)}">${t("deleteBtn")}</button>
      </div>
    </div>`;
  }).join("");
  return rows + '<div id="edit-recipe-slot"></div>';
}

function homeRecipeForm(existing){
  const r = existing || { name:"", role:"main", primaryProtein:"Chicken", method:"30m-weeknight", durationMins:30, taste:"mild", ingredients:"", steps:"" };
  const opt = (v,l,cur) => `<option value="${v}" ${cur===v?"selected":""}>${l}</option>`;
  return `
  <form data-form="save-recipe" data-id="${esc(r.id||"")}">
    <div class="field"><label>${t("fName")}</label><input type="text" name="name" value="${esc(r.name)}" required></div>
    <div class="field-row">
      <div class="field"><label>${t("fRole")}</label><select name="role">${opt("main",t("mainRole"),r.role)}${opt("side",t("sideRole"),r.role)}</select></div>
      <div class="field"><label>${t("fProtein")}</label><select name="primaryProtein">${PROTEIN_OPTIONS.map(p=>opt(p,p,r.primaryProtein||"")).join("")}</select></div>
    </div>
    <div class="field-row">
      <div class="field"><label>${t("fMethodL")}</label><select name="method">
        ${opt("15m-express",t("mExpress"),r.method)}${opt("30m-weeknight",t("mWeeknight"),r.method)}
        ${opt("one-pot",t("mOnePot"),r.method)}${opt("weekend",t("mWeekend"),r.method)}
      </select></div>
      <div class="field"><label>${t("fDuration")}</label><input type="number" name="durationMins" min="5" max="240" value="${r.durationMins}" required></div>
    </div>
    <div class="field"><label>${t("fTasteL")}</label><select name="taste">
      ${opt("mild",t("tMild"),r.taste)}${opt("spicy",t("tSpicy"),r.taste)}${opt("light",t("tLight"),r.taste)}${opt("hearty",t("tHearty"),r.taste)}
    </select></div>
    <div class="field"><label>${t("fIngredients")}</label><input type="text" name="ingredients" value="${esc((r.ingredients||[]).join(", "))}" placeholder="Chicken, Garlic & Ginger" required></div>
    <div class="field"><label>${t("fSteps")}</label><textarea name="steps" style="font-family:inherit;font-size:.8rem">${esc(r.steps||"")}</textarea></div>
    <button class="btn btn-primary btn-sm" type="submit">${existing ? t("saveChanges") : t("addToPool")}</button>
  </form>`;
}

/* ----- history & sync tab ----- */

function renderHistory(root){
  const h = state.history;
  const cdR = state.homeRecipes.filter(r => r.lastCookedAt && hoursLeftView(r.lastCookedAt, RECIPE_CD_HOME));
  const recentProteins = [];
  state.history.forEach(x => {
    if(x.persona === "home" && x.protein && Date.now()-x.timestamp < PROTEIN_CD && !recentProteins.some(p => p.protein === x.protein))
      recentProteins.push({ protein: x.protein, ts: x.timestamp });
  });
  const cdS = state.studentItems.filter(it => it.lastEatenAt && hoursLeftView(it.lastEatenAt, RECIPE_CD_STUDENT));
  root.innerHTML = `
  <div class="card">
    <h2>${t("logTitle")}</h2>
    <div class="sub">${t("logSub")}</div>
    ${h.length ? h.map(x => `
      <div class="list-row">
        <div class="lr-main">
          <div class="lr-name">${x.persona === "student" ? "🎓" : "🍲"} ${esc(x.title)}</div>
          <div class="lr-meta"><span>${x.persona === "student" ? t("studentLbl") : t("homeLbl")}</span>
            ${x.protein ? `<span>${t("proteinLbl")} ${esc(x.protein)}</span>` : ""}
            <span>${timeAgo(x.timestamp)}</span></div>
        </div>
        <div class="lr-actions"><button class="del" data-action="del-history" data-id="${esc(x.id)}">${t("removeBtn")}</button></div>
      </div>`).join("") : `<div class="empty-note">${t("nothingLogged")}</div>`}
  </div>
  <div class="card">
    <h2>${t("cdTitle")}</h2>
    <div class="sub">${t("cdSub")}</div>
    ${cdR.length || recentProteins.length || cdS.length ? "" : `<div class="empty-note">${t("noCd")}</div>`}
    ${cdR.map(r => `<div class="list-row"><div class="lr-main">
      <div class="lr-name">🍛 ${esc(r.name)}</div>
      <div class="lr-meta"><span class="cd-badge num">${t("cdRecipeFull")} ${hoursLeftView(r.lastCookedAt, RECIPE_CD_HOME)}${t("cdLeft")}</span></div>
    </div></div>`).join("")}
    ${recentProteins.map(p => `<div class="list-row"><div class="lr-main">
      <div class="lr-name">🥚 ${esc(p.protein)}</div>
      <div class="lr-meta"><span class="cd-badge num">${t("cdProteinFull")} ${hoursLeftView(p.ts, PROTEIN_CD)}${t("cdProteinLeft")}</span></div>
    </div></div>`).join("")}
    ${cdS.map(it => `<div class="list-row"><div class="lr-main">
      <div class="lr-name">🎓 ${esc(it.name)}</div>
      <div class="lr-meta"><span class="cd-badge num">${t("cdRecencyFull")} ${hoursLeftView(it.lastEatenAt, RECIPE_CD_STUDENT)}${t("cdLeft")}</span></div>
    </div></div>`).join("")}
  </div>
  <div class="card">
    <h2>${t("syncTitle")}</h2>
    <div class="sub">${t("syncSub")}</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">
      <button class="btn btn-dark btn-sm" data-action="gen-link">${t("genLink")}</button>
      <button class="btn btn-ghost btn-sm" data-action="export-json">${t("exportJson")}</button>
      <label class="btn btn-ghost btn-sm" style="cursor:pointer">${t("importFile")}
        <input type="file" id="import-file" accept=".json,application/json" style="display:none">
      </label>
    </div>
    <details class="editor">
      <summary>📋 ${t("pasteJson")}</summary>
      <form data-form="import-paste">
        <textarea name="json" placeholder="${t("pastePlaceholder")}" aria-label="${t("pasteJson")}"></textarea>
        <button class="btn btn-primary btn-sm" type="submit" style="margin-top:10px">${t("restorePaste")}</button>
      </form>
    </details>
  </div>
  <div class="card">
    <h2>${t("dangerTitle")}</h2>
    <div class="sub">${t("dangerSub")}</div>
    <button class="btn btn-danger btn-sm" data-action="reset-all">${t("resetAll")}</button>
  </div>`;
}

/* ---------------- events (delegated) ---------------- */

function toggleSel(arr, v){
  const i = arr.indexOf(v);
  if(i >= 0) arr.splice(i,1); else arr.push(v);
}

document.addEventListener("click", ev => {
  const btn = ev.target.closest("[data-action]");
  if(!btn) return;
  const a = btn.dataset.action;

  if(a === "switch-persona"){
    state.activePersona = btn.dataset.persona;
    ui.session = null; saveState(state); render();
  }
  else if(a === "tab"){ ui.tab = btn.dataset.tab; render(); }
  else if(a === "toggle-theme"){ toggleTheme(); }

  /* student funnel */
  else if(a === "student-entry"){
    const wasWhere = ui.student.entry !== "what";
    ui.student.entry = btn.dataset.v;
    ui.session = null;
    if(!wasWhere && ui.student.entry !== "what" && !ui.osmPool.length) discoverNearby();
    else render();
  }
  else if(a === "student-effort"){ toggleSel(ui.student.effortSel, btn.dataset.v); render(); }
  else if(a === "student-budget"){ toggleSel(ui.student.budgetSel, btn.dataset.v); render(); }
  else if(a === "student-vibe"){ toggleSel(ui.student.vibeSel, btn.dataset.v); render(); }
  else if(a === "use-gps"){ useGPS(); }

  /* home funnel */
  else if(a === "toggle-fridge"){
    const v = btn.dataset.v;
    const i = state.fridgeItems.indexOf(v);
    if(i >= 0){ state.fridgeItems.splice(i,1); state.useSoonItems = state.useSoonItems.filter(x => x!==v); }
    else state.fridgeItems.push(v);
    saveState(state); render();
  }
  else if(a === "toggle-usesoon"){
    const v = btn.dataset.v;
    const i = state.useSoonItems.indexOf(v);
    if(i >= 0) state.useSoonItems.splice(i,1); else state.useSoonItems.push(v);
    saveState(state); render();
  }
  else if(a === "toggle-one-missing"){ state.allowOneMissing = !state.allowOneMissing; saveState(state); render(); }
  else if(a === "home-method"){ toggleSel(ui.home.methodSel, btn.dataset.v); render(); }
  else if(a === "home-taste"){ toggleSel(ui.home.tasteSel, btn.dataset.v); render(); }
  else if(a === "home-format"){ ui.home.format = btn.dataset.v; render(); }

  /* decisions */
  else if(a === "spin"){ state.activePersona === "student" ? doStudentSpin() : doHomeSpin(); }
  else if(a === "bracket"){ startBracket(); }
  else if(a === "bracket-pick"){
    const b = ui.session.bracket;
    const pairs = bracketPairs(b.seeds);
    const pair = pairs.find(p => p[1] !== null);
    const pick = pair.find(c => c && c.item.id === btn.dataset.id);
    if(pick){ const other = pair.find(c => c && c !== pick); bracketChoose(pick, other); }
  }
  else if(a === "veto-open"){ ui.session.vetoOpen = !ui.session.vetoOpen; render(); }
  else if(a === "veto"){ vetoPrune(btn.dataset.v); }
  else if(a === "clear-session"){ ui.session = null; render(); }
  else if(a === "log-student"){
    logStudent(state, ui.session.result.item);
    saveState(state); render();
    toast(t("toastLoggedS"));
  }
  else if(a === "log-home"){
    logHome(state, ui.session.result.item, ui.session.result.pairedSide);
    ui.session = null;
    saveState(state); render();
    toast(t("toastLoggedH"));
  }
  else if(a === "share-grocery"){ shareGrocery(ui.session.result.missing); }

  /* pool CRUD */
  else if(a === "del-pantry"){
    state.studentPantry = state.studentPantry.filter(x => x !== btn.dataset.v);
    saveState(state); render();
  }
  else if(a === "del-item"){
    state.studentItems = state.studentItems.filter(x => x.id !== btn.dataset.id);
    saveState(state); render(); toast(t("toastRemoved"));
  }
  else if(a === "del-recipe"){
    state.homeRecipes = state.homeRecipes.filter(x => x.id !== btn.dataset.id);
    saveState(state); render(); toast(t("toastRecipeDel"));
  }
  else if(a === "edit-item"){
    const it = state.studentItems.find(x => x.id === btn.dataset.id);
    if(it){
      $("#edit-item-slot").innerHTML =
        `<details class="editor" open><summary>${t("editing")} ${esc(it.name)}</summary>${studentItemForm(it)}</details>`;
      $("#edit-item-slot").scrollIntoView({ behavior:"smooth", block:"center" });
    }
  }
  else if(a === "edit-recipe"){
    const r = state.homeRecipes.find(x => x.id === btn.dataset.id);
    if(r){
      $("#edit-recipe-slot").innerHTML =
        `<details class="editor" open><summary>${t("editing")} ${esc(r.name)}</summary>${homeRecipeForm(r)}</details>`;
      $("#edit-recipe-slot").scrollIntoView({ behavior:"smooth", block:"center" });
    }
  }

  /* history / sync */
  else if(a === "del-history"){
    state.history = state.history.filter(x => x.id !== btn.dataset.id);
    saveState(state); render();
  }
  else if(a === "gen-link"){
    (async () => {
      const url = encodeShareLink(state);
      const ok = await copyText(url);
      toast(ok ? t("toastLinkOk") : (i18nState.lang === "bm" ? "⚠️ Salinan gagal — pautan di console" : "⚠️ Copy failed — link is in the console"), 3200);
      if(!ok) console.log(url);
    })();
  }
  else if(a === "export-json"){ exportJSON(state); toast(t("toastExport")); }
  else if(a === "apply-link"){
    state = applyLinkData(ui.pendingLink);
    ui.pendingLink = null;
    $("#sync-banner").classList.remove("show");
    ui.session = null;
    render();
    toast(t("toastLinkApplied"));
  }
  else if(a === "dismiss-link"){
    ui.pendingLink = null;
    $("#sync-banner").classList.remove("show");
    history.replaceState(null, "", location.pathname);
  }
  else if(a === "reset-all"){
    if(confirm(i18nState.lang === "bm"
      ? "Set semula SEMUA data BiteDecide pada peranti ini ke asalan?"
      : "Reset ALL BiteDecide data on this device back to defaults?")){
      state = resetState();
      ui.session = null;
      render();
      toast(t("toastReset"));
    }
  }
});

document.addEventListener("click", ev => {
  const b = ev.target.closest(".pill-toggle button[data-persona], .pill-toggle.lang button, nav.tabs button, #btn-theme");
  if(!b) return;
  if(b.dataset.persona){
    state.activePersona = b.dataset.persona;
    ui.session = null; saveState(state); render();
  }else if(b.dataset.lang){
    if(b.dataset.lang !== i18nState.lang){ setLang(b.dataset.lang); render(); }
  }else if(b.dataset.tab){
    ui.tab = b.dataset.tab; render();
  }else if(b.id === "btn-theme"){
    toggleTheme();
  }
});

$("#cta-main").addEventListener("click", () => state.activePersona === "student" ? doStudentSpin() : doHomeSpin());
$("#cta-bracket").addEventListener("click", startBracket);

/* selects + file import (delegated change) */
document.addEventListener("change", ev => {
  const el = ev.target;
  if(el.dataset && el.dataset.fridgeAdd){ // fridge ingredient dropdowns
    const v = el.value;
    if(v && !state.fridgeItems.includes(v)){
      state.fridgeItems.push(v);
      saveState(state);
      render();
    }else if(!v){
      render(); // placeholder re-selected after a re-render
    }
  }
  else if(el.id === "pin-select"){
    state.activePinKey = el.value;
    state.liveCoords = null;
    ui.student.locStatus = t("stUsingPin") + " " + PINS[state.activePinKey].label;
    saveState(state);
    if(ui.student.entry !== "what" && !ui.osmPool.length) discoverNearby(); else render();
  }
  else if(el.id === "radius-select"){
    const r = parseInt(el.value, 10);
    if(r !== ui.student.radius){
      ui.student.radius = r;
      state.radiusMeters = r;
      ui.student.locStatus = "";
      saveState(state);
      if(ui.student.entry !== "what") discoverNearby(); else render();
    }
  }
  else if(el.id === "import-file"){
    const file = el.files && el.files[0];
    if(!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      const res = importJSONText(rd.result);
      if(res.ok){ state = res.state; ui.session = null; render(); toast(t("toastRestored") + " file"); }
      else toast(t("toastBadJson"));
    };
    rd.readAsText(file);
    el.value = "";
  }
});

/* forms (delegated submit) */
document.addEventListener("submit", ev => {
  const form = ev.target.closest("form[data-form]");
  if(!form) return;
  ev.preventDefault();
  const fd = new FormData(form);
  const kind = form.dataset.form;
  if(kind === "add-pantry"){
    const v = String(fd.get("item")||"").trim();
    if(v && !state.studentPantry.includes(v)) state.studentPantry.push(v);
    saveState(state); render();
  }
  else if(kind === "save-item"){
    const id = form.dataset.id;
    const existing = id ? state.studentItems.find(x => x.id === id) : null;
    const coordsRaw = String(fd.get("coords")||"").trim();
    const m = coordsRaw.match(/(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/);
    const obj = {
      id: existing ? existing.id : uid("st"),
      name: String(fd.get("name")||"").trim(),
      kind: fd.get("kind"),
      effort: fd.get("effort"),
      budget: fd.get("budget"),
      vibe: fd.get("vibe"),
      mealTime: fd.get("mealTime"),
      lat: m ? parseFloat(m[1]) : null,
      lng: m ? parseFloat(m[2]) : null,
      ingredients: String(fd.get("ingredients")||"").split(",").map(s=>s.trim()).filter(Boolean),
      prepTip: String(fd.get("prepTip")||"").trim(),
      lastEatenAt: existing ? existing.lastEatenAt : null
    };
    if(!obj.name) return;
    if(existing) Object.assign(existing, obj);
    else state.studentItems.push(obj);
    saveState(state); render();
    toast(existing ? t("toastSaved") : t("toastAdded"));
  }
  else if(kind === "save-recipe"){
    const id = form.dataset.id;
    const existing = id ? state.homeRecipes.find(x => x.id === id) : null;
    const obj = {
      id: existing ? existing.id : uid("hm"),
      name: String(fd.get("name")||"").trim(),
      role: fd.get("role"),
      primaryProtein: fd.get("role") === "side" ? null : fd.get("primaryProtein"),
      method: fd.get("method"),
      durationMins: parseInt(fd.get("durationMins")||"30", 10),
      taste: fd.get("taste"),
      ingredients: String(fd.get("ingredients")||"").split(",").map(s=>s.trim()).filter(Boolean),
      steps: String(fd.get("steps")||"").trim(),
      lastCookedAt: existing ? existing.lastCookedAt : null
    };
    if(!obj.name || !obj.ingredients.length) return;
    if(existing) Object.assign(existing, obj);
    else state.homeRecipes.push(obj);
    saveState(state); render();
    toast(existing ? t("toastRecipeSaved") : t("toastRecipeAdded"));
  }
  else if(kind === "import-paste"){
    const res = importJSONText(String(fd.get("json")||""));
    if(res.ok){ state = res.state; ui.session = null; render(); toast(t("toastRestored") + " JSON"); }
    else toast(t("toastBadJson"));
  }
});

/* ---------------- init ---------------- */

(async function boot(){
  const [studentPack, homePack] = await Promise.all([
    fetch("./data/student-pack.json").then(r => r.json()),
    fetch("./data/home-dinner-pack.json").then(r => r.json())
  ]);
  setDataPacks(studentPack, homePack);
  ING_CATALOG = homePack.pantryStaples;
  setPins(studentPack.campusPins);
  state = loadState();
  ui.student.radius = state.radiusMeters || 1000;
  pruneOverpassCache();
  applyTheme();
  renderLangChrome();
  const link = readHashLink();
  if(link){
    ui.pendingLink = link.pending;
    $("#sync-banner").classList.add("show");
  }
  render();
})().catch(err => {
  console.error("BiteDecide boot failed:", err);
});
