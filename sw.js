// Kuas-Meda service worker: lets the site open without a connection. Network first, so online visitors always get fresh files.
const CACHE = "km-v3";
const SHELL = ["./", "index.html", "manifest.webmanifest", "assets/css/styles.css", "assets/img/favicon.svg", "assets/img/icon-192.png",
  "assets/js/main.js", "assets/js/data.js", "assets/js/dom.js", "assets/js/hub.js", "assets/js/i18n.js", "assets/js/share.js", "assets/js/views.js", "assets/js/lang/om.js", "assets/js/lang/so.js", "assets/js/lang/aa.js",
  "data/clubs.json", "data/standings.json", "data/matches.json", "data/champions.json", "data/meta.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(async () => (await caches.match(req)) || (req.mode === "navigate" ? caches.match("index.html") : Response.error())));
});
