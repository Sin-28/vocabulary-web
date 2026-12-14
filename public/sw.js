/* global self,caches,URL,fetch */
// Vite replaces these only for a complete production build.
const version = "sin-shell-BUILD_ID";
const files = ["BUILD_FILES"];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches.open(version).then(async (cache) => {
      await Promise.all(
        files.map(async (path) => {
          const response = await fetch(path, {
            cache: "reload",
            credentials: "omit",
            redirect: "error",
          });
          const type = response.headers.get("content-type") ?? "";
          const expected =
            path === "/"
              ? /text\/html/
              : path.endsWith(".css")
                ? /text\/css/
                : path.endsWith(".js")
                  ? /javascript/
                  : path.endsWith(".svg")
                    ? /image\/svg/
                    : /json/;
          if (!response.ok || !expected.test(type))
            throw Error("Invalid static asset");
          await cache.put(path, response);
        }),
      );
    }),
  ),
);
// Wait for the last tab using the previous build to close.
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
      )
      .then(() => self.clients.claim()),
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
    !files.includes(url.pathname)
  )
    return;
  event.respondWith(
    caches
      .open(version)
      .then(async (cache) => (await cache.match(url.pathname)) ?? fetch(req)),
  );
});
