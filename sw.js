const CACHE = "mammal-v8.0.0";
const ASSETS = [
  "./interstellar.css",
  "./src/stellar-ui.js",
  "./src/data/interstellar.js",
  "./src/systems/galaxy.js",
  "./src/systems/stellar-state.js",
  "./src/systems/interstellar.js",
  "./executive.css",
  "./src/audio.js",
  "./src/executive-ui.js",
  "./src/data/experience.js",
  "./src/systems/experience.js",
  "./src/systems/construction.js",
  "./src/systems/statistics.js",
  "./",
  "./discovery.css",
  "./eras.css",
  "./icon.svg",
  "./icons/mammal-180.png",
  "./icons/mammal-192.png",
  "./icons/mammal-512.png",
  "./index.html",
  "./intelligence.css",
  "./manifest.webmanifest",
  "./src/app.js",
  "./src/bootstrap.js",
  "./src/catalog.js",
  "./src/chairman-art.js",
  "./src/content.js",
  "./src/corporate-art.js",
  "./src/corporate-ui.js",
  "./src/data/achievements.js",
  "./src/data/ascension.js",
  "./src/data/automation.js",
  "./src/data/buildings.js",
  "./src/data/challenges.js",
  "./src/data/config.js",
  "./src/data/corporate.js",
  "./src/data/dialogue.js",
  "./src/data/discovery.js",
  "./src/data/economy.js",
  "./src/data/eras.js",
  "./src/data/events.js",
  "./src/data/intelligence.js",
  "./src/data/research.js",
  "./src/data/world.js",
  "./src/discovery-ui.js",
  "./src/engine.js",
  "./src/icons.js",
  "./src/intelligence-art.js",
  "./src/intelligence-ui.js",
  "./src/persistence/state.js",
  "./src/persistence/store.js",
  "./src/systems/achievements.js",
  "./src/systems/ascension.js",
  "./src/systems/automation.js",
  "./src/systems/challenges.js",
  "./src/systems/economy.js",
  "./src/systems/executive.js",
  "./src/systems/history.js",
  "./src/systems/intelligence-state.js",
  "./src/systems/intelligence.js",
  "./src/systems/leisure.js",
  "./src/systems/organisation.js",
  "./src/systems/planner.js",
  "./src/systems/progression.js",
  "./src/systems/research.js",
  "./src/systems/rules.js",
  "./src/systems/science.js",
  "./src/systems/simulation.js",
  "./src/systems/story.js",
  "./src/world.js",
  "./style.css",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(
          ASSETS.map((url) => new Request(url, { cache: "reload" })),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("mammal-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (event) => {
  if (
    event.request.method !== "GET" ||
    new URL(event.request.url).origin !== self.location.origin
  )
    return;
  event.respondWith(
    fetch(event.request, { cache: "no-cache" })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE).then((cache) => cache.put(event.request, copy)),
          );
        }
        return response;
      })
      .catch(
        async () =>
          (await caches.match(event.request, { ignoreSearch: true })) ||
          (event.request.mode === "navigate"
            ? await caches.match("./index.html")
            : Response.error()),
      ),
  );
});
