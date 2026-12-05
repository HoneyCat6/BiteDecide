/* =====================================================================
   BiteDecide — storage.js
   localStorage state manager, schema versioning, JSON export/import,
   #data= URL sync. Zero backend: everything stays on-device.
   ===================================================================== */

/* Data packs are fetched at boot (works in every browser, no import-assertion support needed)
   and injected here before any state is built. */
let studentPack = null, homePack = null;

export function setDataPacks(student, home){
  studentPack = student; homePack = home;
}

export function packsLoaded(){
  return !!studentPack && !!homePack;
}

export const LS_KEY = "bitedecide_v1";
export const SCHEMA_VERSION = 2;

const deep = obj => JSON.parse(JSON.stringify(obj));

/* Seed state assembled from the JSON data packs. */
export function seedState(){
  if(!packsLoaded()) throw new Error("data packs not loaded yet");
  return {
    _schema: SCHEMA_VERSION,
    activePersona: "home",
    studentItems: deep(studentPack.items),
    studentPantry: deep(studentPack.pantryStaples),
    activePinKey: "gate",
    liveCoords: null,
    radiusMeters: 1000,
    homeRecipes: deep(homePack.recipes),
    fridgeItems: deep(homePack.fridgeStarter),
    useSoonItems: deep(homePack.useSoonStarter),
    allowOneMissing: true,
    history: []
  };
}

export function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return seedState();
    const s = JSON.parse(raw);
    if(!s || typeof s !== "object") return seedState();
    // merge over seed so schema additions are always present
    const merged = Object.assign(seedState(), s);
    merged._schema = SCHEMA_VERSION;
    return merged;
  }catch(e){
    if(packsLoaded()) return seedState();
    throw new Error("data packs not loaded yet");
  }
}

export function saveState(state){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); return true; }
  catch(e){ return false; }
}

export function resetState(){
  const s = seedState();
  saveState(s);
  return s;
}

/* ---------- #data= URL sync (FR-14) ---------- */

function b64encode(str){ return btoa(unescape(encodeURIComponent(str))); }
function b64decode(b64){ return decodeURIComponent(escape(atob(b64))); }

export function syncPayload(state){
  return {
    activePersona: state.activePersona,
    studentItems: state.studentItems,
    studentPantry: state.studentPantry,
    activePinKey: state.activePinKey,
    homeRecipes: state.homeRecipes,
    fridgeItems: state.fridgeItems,
    useSoonItems: state.useSoonItems,
    allowOneMissing: state.allowOneMissing
  };
}

export function encodeShareLink(state){
  return location.origin + location.pathname + "#data=" + b64encode(JSON.stringify(syncPayload(state)));
}

/* Returns { pending } or null; caller decides to show the banner. */
export function readHashLink(){
  if(!location.hash.startsWith("#data=")) return null;
  try{
    const obj = JSON.parse(b64decode(location.hash.slice(6)));
    if(obj && typeof obj === "object" && (obj.homeRecipes || obj.studentItems)) return { pending: obj };
  }catch(e){ /* malformed link — ignore */ }
  return null;
}

export function applyLinkData(pending){
  const merged = Object.assign(seedState(), pending);
  merged._schema = SCHEMA_VERSION;
  saveState(merged);
  history.replaceState(null, "", location.pathname);
  return merged;
}

/* ---------- JSON backup & restore (FR-15) ---------- */

export function exportJSON(state){
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "bitedecide-backup-" + new Date().toISOString().slice(0,10) + ".json";
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* Returns { ok, state } — ok=false means the text isn't a BiteDecide backup. */
export function importJSONText(txt){
  try{
    const obj = JSON.parse(txt);
    if(!obj || typeof obj !== "object" || !(obj.homeRecipes || obj.studentItems)) throw new Error("missing fields");
    const merged = Object.assign(seedState(), obj);
    merged._schema = SCHEMA_VERSION;
    saveState(merged);
    return { ok: true, state: merged };
  }catch(e){
    return { ok: false };
  }
}
