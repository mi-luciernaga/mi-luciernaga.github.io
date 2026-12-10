/* Mi Luciérnaga · Service Worker (v2, 10/12/2026)
   Hoy index.html no lo registra, pero los teléfonos que lo instalaron antes lo siguen usando:
   esta versión los pone al día y deja de mostrar archivos viejos.
   - Página, .js, .css y .json: SIEMPRE a la red primero, preguntando si cambió (cache: 'no-cache',
     así no se usa la copia del navegador de hasta 10 minutos). Si no hay internet, la última copia guardada.
   - Imágenes, audio y fuentes: copia primero (cambian poco) y se actualizan por detrás.
   - Firebase, Google y todo lo que no sea de este sitio NO pasa por acá.
   - Al guardar un archivo con ?v= nuevo se borran sus versiones viejas.
   Al cambiar este archivo, subí el número de VERSION. */
const VERSION = 'v2';
const CACHE = 'mi-luciernaga-' + VERSION;

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mi-luciernaga-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function guardar(req, res) {
  if (!res || !res.ok || res.type === 'opaque') return;
  const copy = res.clone();
  caches.open(CACHE).then(async (c) => {
    const u = new URL(req.url);
    if (u.search) {
      const viejas = await c.keys();
      await Promise.all(viejas.filter((k) => { const v = new URL(k.url); return v.pathname === u.pathname && v.search !== u.search; }).map((k) => c.delete(k)));
    }
    return c.put(req, copy);
  }).catch(() => {});
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const p = url.pathname;
  const fresco = req.mode === 'navigate' || p === '/' || /\.(html|js|mjs|css|json)$/i.test(p);

  if (fresco) {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) /* con la dirección: una navegación no admite opciones */
        .then((res) => { guardar(req.mode === 'navigate' ? new Request('/index.html') : req, res); return res; })
        .catch(() => caches.match(req.mode === 'navigate' ? '/index.html' : req).then((r) => r || caches.match('/index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => { guardar(req, res); return res; }).catch(() => hit);
      return hit || net;
    })
  );
});
