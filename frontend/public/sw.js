// OWNER: Person 1. Caches the app shell only. NEVER cache /api responses.
const CACHE = "shell-v1";
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/index.html"]))));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).pathname.startsWith("/api")) return;
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
