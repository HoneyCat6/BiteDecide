/* =====================================================================
   BiteDecide — sw.js
   Cache-first app shell for full offline PWA usage, network-first for
   the Overpass API (with cache fallback). Versioned cache names.
   ===================================================================== */

const APP_CACHE = "bitedecide-shell-v3";
const API_CACHE = "bitedecide-api-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/theme.css",
  "./js/app.js",
  "./js/i18n.js",
  "./js/storage.js",
  "./js/scoring.js",
  "./js/location.js",
  "./data/student-pack.json",
  "./data/home-dinner-pack.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/logo-badge.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== APP_CACHE && k !== API_CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if(req.method !== "GET") return;
  const url = new URL(req.url);

  /* Overpass API: network-first, fall back to cache (never block the app) */
  if(url.hostname.includes("overpass")){
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(API_CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() =>
        caches.match(req).then(hit => hit || new Response(JSON.stringify({ elements: [] }), {
          headers: { "Content-Type": "application/json" }
        }))
      )
    );
    return;
  }

  /* Google Fonts: cache-first, they rarely change */
  if(url.hostname.includes("fonts.googleapis.com") || url.hostname.includes("fonts.gstatic.com")){
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(APP_CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }))
    );
    return;
  }

  /* App shell + same-origin assets: cache-first, refresh in background */
  if(url.origin === self.location.origin){
    event.respondWith(
      caches.match(req).then(hit => {
        const fetching = fetch(req).then(res => {
          if(res.ok){
            const copy = res.clone();
            caches.open(APP_CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit);
        return hit || fetching;
      })
    );
  }
});
