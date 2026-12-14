/* global self,caches,URL,fetch */
const version = "sin-shell-2";
const files = ["/icon.svg", "/manifest.webmanifest"];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("sin-shell-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (
    req.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.search ||
    req.headers.has("Authorization") ||
    req.mode === "navigate"
  )
    return;
  if (
    !files.includes(url.pathname) &&
    !/^\/assets\/[\w-]+\.(js|css)$/.test(url.pathname)
  )
    return;
  event.respondWith(
    caches.open(version).then(async (cache) => {
      const cached = await cache.match(req);
      if (cached) return cached;
      const res = await fetch(req);
      if (
        res.ok &&
        !res.redirected &&
        /javascript|text\/css/.test(res.headers.get("Content-Type"))
      )
        await cache.put(req, res.clone());
      return res;
    }),
  );
});
