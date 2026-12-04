/* Service worker: permette di aprire l'app anche senza connessione.
   - la pagina: prima la rete (per avere sempre l'ultima versione), se manca usa la copia salvata
   - librerie e font (SheetJS, Google Fonts): copia salvata, aggiornata in background
   - le chiamate a Google Drive non vengono mai salvate in cache */
const CACHE = "cassa-cene-v2";
const SHELL = ["./", "./index.html", "./favicon.svg"];
const LIBS = ["https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL).catch(() => {});
    for (const u of LIBS) { try { await c.put(u, await fetch(u, { mode: "no-cors" })); } catch (_) {} }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (/googleapis\.com$|accounts\.google\.com$/.test(url.hostname) && !url.hostname.startsWith("fonts.")) return;

  if (req.mode === "navigate" || url.origin === location.origin) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        const c = await caches.open(CACHE); c.put(req, res.clone());
        return res;
      } catch (_) {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match("./index.html")) || Response.error();
      }
    })());
    return;
  }

  if (/cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      const net = fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => null);
      return hit || (await net) || Response.error();
    })());
  }
});
