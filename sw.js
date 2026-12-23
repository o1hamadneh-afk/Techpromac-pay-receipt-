/* TechProMac Smart Receipts — service worker (GitHub Pages friendly: all paths relative to the SW scope).
   Same-origin static files only; NEVER caches API/auth/storage calls (other origin). Network-first so updates
   and config.js edits apply immediately; the cache is only an offline fallback for the app shell. */
const VERSION = "tpm-v3";
const CACHE = `static-${VERSION}`;
const SCOPE = self.registration.scope;
const SHELL = ["", "index.html", "app.js", "app.css", "config.js", "manifest.webmanifest", "logo.png", "icon-192.png"].map((p) => new URL(p, SCOPE).href);

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => undefined))); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match(new URL("index.html", SCOPE).href) : Response.error())))
  );
});
