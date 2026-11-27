/* Dars kuzatuvi: internetsiz ishlash. Ilova fayllari birinchi ochilishda qurilmaga saqlanadi.
   Fayllar o'zgarganda VERSION ni oshiring: yangi nusxa keyingi ochilishda ishga tushadi. */
const VERSION = "dars-kuzatuvi-1";
const CORE = ["./", "index.html", "manifest.webmanifest", "vendor/jspdf.umd.min.js", "vendor/jspdf.plugin.autotable.min.js",
  "vendor/pdf-font.js", "icons/icon-192.png", "icons/icon-512.png"];
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const own = url.origin === self.location.origin;
  if (!own && !FONT_HOSTS.includes(url.hostname)) return;
  /* Avval saqlangan nusxa beriladi, fonda yangisi olib qo'yiladi. Tarmoq yo'q bo'lsa, saqlangani ishlaydi. */
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, {ignoreSearch: own});
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || (req.mode === "navigate" ? (await cache.match("index.html")) : null) || Response.error();
  }));
});
