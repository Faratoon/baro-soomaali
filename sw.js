const CACHE = "baro-v12";
const SHELL = ["./", "index.html", "app.html", "styles.css", "app.js", "landing.js", "auth.js", "profile.js", "pwa.js", "manifest.webmanifest", "data/topics.json", "data/links.json", "data/audio.json", "demo.gif", "screens/mobile-home.png", "screens/mobile-cards.png", "screens/desktop-landing.png", "icon-192.png", "icon-512.png"];

// cache: "reload" — haddii kale HTTP cache-du waxay soo celin kartaa fayl duugoobay
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(SHELL.map((u) => fetch(u, { cache: "reload" }).then((r) => c.put(u, r)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// cache-first: audio la maqlo hal mar ayaa offline u noqda
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then((hit) =>
      hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
    )
  );
});
