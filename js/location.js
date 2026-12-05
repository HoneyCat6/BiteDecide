/* =====================================================================
   BiteDecide — location.js
   Browser Geolocation, rounded-coord Overpass caching, multi-mirror
   API fallback, Haversine math. Keyless & fair-use friendly.
   ===================================================================== */

export let PINS = {};

export function setPins(pins){ PINS = pins; }
export const OVERPASS_CACHE_KEY = "bitedecide_overpass_v1";
export const OVERPASS_TTL = 20 * 60 * 1000; // 20 minutes (FR-04)
export const OVERPASS_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
];
const FETCH_TIMEOUT = 12000;

/* ---------- math ---------- */

export function haversineMeters(a, b){
  const R = 6371000, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function walkMins(meters){
  return Math.max(1, Math.round(meters / 80)); // ~80m/min walking pace
}

/* ---------- active location ---------- */

export function activeLocation(state){
  return state.liveCoords || PINS[state.activePinKey] || PINS.gate;
}

/* ---------- Geolocation ---------- */

/* Resolves { ok, coords } or { ok:false, code } without throwing. */
export function getPosition(){
  return new Promise(resolve => {
    if(!navigator.geolocation){
      resolve({ ok: false, code: "unsupported" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ ok: true, coords: { lat: pos.coords.latitude, lng: pos.coords.longitude } }),
      err => resolve({ ok: false, code: err.code === 1 ? "denied" : "unavailable" }),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  });
}

/* ---------- Overpass: rounded-coord cache + multi-mirror ---------- */

function readCache(){
  try{ return JSON.parse(localStorage.getItem(OVERPASS_CACHE_KEY)) || {}; }
  catch(e){ return {}; }
}

function writeCache(key, places){
  const c = readCache();
  c[key] = { t: Date.now(), places };
  try{ localStorage.setItem(OVERPASS_CACHE_KEY, JSON.stringify(c)); }catch(e){}
}

export function pruneOverpassCache(maxAgeMs = 60 * 60 * 1000){
  const c = readCache();
  const now = Date.now();
  let changed = false;
  Object.keys(c).forEach(k => { if(now - c[k].t > maxAgeMs){ delete c[k]; changed = true; } });
  if(changed) try{ localStorage.setItem(OVERPASS_CACHE_KEY, JSON.stringify(c)); }catch(e){}
}

function cacheKey(lat, lng, radius){
  return lat.toFixed(3) + "," + lng.toFixed(3) + "," + radius;
}

function buildQuery(lat, lng, radius){
  return `[out:json][timeout:25];(node["amenity"~"^(restaurant|cafe|fast_food|food_court)$"](around:${radius},${lat},${lng}););out body 40;`;
}

async function fetchMirror(url, query){
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
  try{
    const res = await fetch(url + "?data=" + encodeURIComponent(query), { signal: ctrl.signal });
    clearTimeout(timer);
    if(!res.ok) throw new Error("http " + res.status);
    return await res.json();
  }catch(err){
    clearTimeout(timer);
    throw err;
  }
}

function toPlaces(data){
  return (data.elements || []).filter(e => e.tags && e.tags.name).map(e => ({
    id: "osm-" + e.id,
    name: e.tags.name,
    kind: "place",
    effort: "walk-out",
    budget: budgetFromAmenity(e.tags.amenity),
    vibe: vibeFromCuisine(e.tags.cuisine || ""),
    mealTime: "any",
    lat: e.lat, lng: e.lon,
    ingredients: [],
    prepTip: e.tags.cuisine ? "Cuisine: " + e.tags.cuisine : "Discovered nearby via OpenStreetMap",
    lastEatenAt: null
  }));
}

function budgetFromAmenity(a){
  if(a === "fast_food" || a === "food_court") return "$";
  if(a === "cafe") return "$$";
  return "$$";
}

function vibeFromCuisine(c){
  if(!c) return "any";
  if(/noodle|soup|ramen|pho|broth/.test(c)) return "soupy";
  if(/hotpot|sichuan|szechuan|thai|kimchi|spicy|malatang/.test(c)) return "spicy";
  if(/salad|juice|vegan|vegetarian|sushi|yogurt/.test(c)) return "light";
  if(/burger|steak|bbq|pizza|nasi|ayam|rice|rice_box/.test(c)) return "heavy";
  return "any";
}

/* Resolves { places, cached, degraded } — never throws (NFR-02). */
export async function fetchNearbyPlaces(lat, lng, radius){
  const key = cacheKey(lat, lng, radius);
  const cache = readCache();
  const hit = cache[key];
  if(hit && Date.now() - hit.t < OVERPASS_TTL) return { places: hit.places, cached: true };

  const query = buildQuery(lat, lng, radius);
  for(const mirror of OVERPASS_MIRRORS){
    try{
      const data = await fetchMirror(mirror, query);
      const places = toPlaces(data);
      writeCache(key, places);
      return { places, cached: false };
    }catch(err){
      // try the next mirror
    }
  }
  // all mirrors failed — stale cache beats nothing
  if(hit) return { places: hit.places, cached: true, degraded: true };
  return { places: [], cached: false, degraded: true };
}
