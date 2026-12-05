const CACHE = "awde-shell-v2";
const APP_SHELL_PATHS = [
  "/manifest.json",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];
const ASSET_PATTERN = /\b(?:src|href)=["'](\/assets\/[^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const response = await fetch("/", { cache: "reload" });
    if (!response.ok) throw new Error(`Failed to cache app shell: ${response.status}`);
    const html = await response.clone().text();
    const assets = [...html.matchAll(ASSET_PATTERN)].map((match) => match[1]);

    await cache.put("/", response.clone());
    await cache.put("/index.html", response.clone());
    for (const path of new Set([...assets, ...APP_SHELL_PATHS])) {
      const asset = await fetch(path, { cache: "reload" });
      if (!asset.ok) throw new Error(`Failed to cache ${path}: ${asset.status}`);
      await cache.put(path, asset);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const oldCachePrefixes = ["awde-shell-", "shell-v"];
    const oldCaches = (await caches.keys()).filter((name) =>
      name !== CACHE && oldCachePrefixes.some((prefix) => name.startsWith(prefix))
    );
    await Promise.all(oldCaches.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put("/", response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match("/");
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return;

  if (url.pathname === "/") {
    event.respondWith(networkFirst(request));
    return;
  }
  if (url.pathname.startsWith("/assets/") || APP_SHELL_PATHS.includes(url.pathname) || url.pathname === "/index.html") {
    event.respondWith(cacheFirst(request));
  }
});
