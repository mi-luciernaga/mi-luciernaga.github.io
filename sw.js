/* Mi Luciérnaga · Service Worker
   - La página (index.html) va primero a la red: si subís una versión nueva a GitHub, se ve al instante.
     Si no hay internet, abre la última copia guardada.
   - Íconos y manifest: se guardan y se sirven desde la copia (cambian poco).
   - Firebase, Google y todo lo que no sea de este sitio NO pasa por acá: la cuenta y los amigos siempre van directo a la red.
   Al cambiar este archivo, subí el número de VERSION para que los teléfonos tiren la copia vieja. */
const VERSION = 'v1';
const CACHE = 'mi-luciernaga-' + VERSION;
const CORE = ['/', '/index.html', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mi-luciernaga-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase, Google, fuentes: directo a la red

  // Páginas: red primero, copia si no hay conexión
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('/index.html', copy)); }
          return res;
        })
        .catch(() => caches.match('/index.html').then((r) => r || caches.match('/')))
    );
    return;
  }

  // Lo demás del sitio (íconos, manifest): copia primero y se actualiza por detrás
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
