/* Home Workout service worker: offline support.
   - exercise animations + icons: cache-first (they never change)
   - Next static assets (hashed): cache-first
   - pages: network-first, fall back to cache when offline */
const VERSION = "hw-v2";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const PRECACHE = ["/", "/plan", "/library", "/settings", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.addAll(PRECACHE))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (e) => {
  // warm the cache with all exercise animations so every workout works offline
  if (e.data && e.data.type === "precache" && Array.isArray(e.data.urls)) {
    caches.open(STATIC).then(async (c) => {
      for (const u of e.data.urls) {
        if (!(await c.match(u))) await c.add(u).catch(() => {});
      }
    });
  }
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const isStatic =
    url.pathname.startsWith("/ex/") || url.pathname.startsWith("/_next/static/") || /\.(png|ico|webp|gif|svg|woff2?)$/.test(url.pathname);

  if (isStatic) {
    e.respondWith(
      caches.open(STATIC).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) c.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // pages + RSC payloads: network first
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(PAGES).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
        if (hit) return hit;
        if (req.mode === "navigate") return (await caches.match("/")) || Response.error();
        return Response.error();
      }),
  );
});
