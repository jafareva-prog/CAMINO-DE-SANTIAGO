/* Guarda la app para que funcione sin cobertura. Sube el número al publicar cambios. */
const V = 'camino-v2';
const F = ['./', 'index.html', 'css/app.css', 'vendor/leaflet.css', 'vendor/leaflet.js', 'data/ruta.js', 'data/plan.js', 'data/comida.js', 'data/equipo.js', 'js/base.js', 'js/ruta.js', 'js/nube.js', 'js/nube-config.js', 'vendor/firebase-app.js', 'vendor/firebase-firestore.js', 'js/vistas.js', 'js/app.js', 'img/icono.svg', 'fonts/alegreya.woff2', 'fonts/as400.woff2', 'fonts/as500.woff2', 'fonts/as700.woff2', 'fonts/as800.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  /* Primero la red, para ver siempre lo último; si no hay, la copia guardada. */
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
