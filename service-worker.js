const CACHE_NAME = "db-logic-master-v2";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",

  // Shared resources
  "./assets/style.css",
  "./assets/exam.css",
  "./assets/app.js",
  "./assets/exam.js",
  "./assets/logo.png",
  "./assets/install.js",

  // Unit 4
  "./unit-4/index.html",
  "./unit-4/round1.html",
  "./unit-4/round2.html",
  "./unit-4/round3.html",
  "./unit-4/round4.html",
  "./unit-4/round5.html",
  "./unit-4/round6.html",

  // Unit 5
  "./unit-5/index.html",
  "./unit-5/round1.html",
  "./unit-5/round2.html",
  "./unit-5/round3.html",
  "./unit-5/round4.html",
  "./unit-5/round5.html",
  "./unit-5/round6.html",

  // Unit 6
  "./unit-6/index.html",
  "./unit-6/round1.html",
  "./unit-6/round2.html",
  "./unit-6/round3.html",
  "./unit-6/round4.html",
  "./unit-6/round5.html",
  "./unit-6/round6.html"
];

// INSTALL
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// FETCH: NETWORK FIRST
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Ignore external websites
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then(response => {
        if (response.ok && response.type === "basic") {
          const copy = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, copy));
        }

        return response;
      })
      .catch(async () => {
        // Use cached version if offline
        const cached = await caches.match(request);

        if (cached) return cached;

        // Offline homepage fallback
        if (request.mode === "navigate") {
          const homepage = await caches.match("./index.html");

          if (homepage) return homepage;
        }

        return new Response(
          "You are offline and this resource is not available.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain"
            }
          }
        );
      })
  );
});