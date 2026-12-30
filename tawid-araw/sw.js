// Offline copy of the app (INFRA.md section 6). The build fills in the id and the file list. It never sees plan data.
const PRE = "moneytime-", CACHE = PRE + "d0bea03a27", FILES = ["./","./privacy/","./manifest.webmanifest","./assets/index-D7NeKUWY.js","./assets/index-DSZxYLh_.js","./assets/ui-Dz_pBt55.js","./assets/ui-LaLxaupt.css","./assets/young-serif-B1yBw_gy.woff2","./favicon.svg","./icon-180.png","./icon-192.png","./icon-512.png"], HOME = new URL("./", self.location).href;

self.addEventListener("install", (e) => {
  self.skipWaiting(); // open pages already have all their code, and are never reloaded
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); // one failure keeps the old version
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith(PRE) && k !== CACHE).map((k) => caches.delete(k)))));
});
const saved = (q) => caches.open(CACHE).then((c) => c.match(q, { ignoreSearch: true }));
/** Network first; the saved page after 3 seconds or an error. A fetched page is not saved: it may need files that aren't here yet. */
async function page(q) {
  const net = fetch(q, { cache: "no-cache" }), late = new Promise((ok) => setTimeout(ok, 3000));
  net.catch(() => undefined);
  const quick = await Promise.race([net, late]).catch(() => undefined);
  if (quick && quick.status < 500 && quick.status !== 403 && quick.status !== 429) return quick;
  return (await saved(q)) ?? net;
}
self.addEventListener("fetch", (e) => {
  const q = e.request;
  if (q.method !== "GET" || !q.url.startsWith(HOME)) return;
  if (q.mode === "navigate") e.respondWith(page(q));
  else e.respondWith(saved(q).then((r) => r ?? fetch(q)));
});
