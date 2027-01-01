/* Guarda la app para que funcione sin cobertura. Sube el número al publicar cambios. */
const V = 'camino-v8';
const FOTOS = 'camino-fotos'; /* las de la guía: no cambian, así que se conservan entre versiones */
const F = ['./', 'index.html', 'css/app.css', 'vendor/leaflet.css', 'vendor/leaflet.js', 'data/ruta.js', 'data/plan.js', 'data/semanas.js', 'data/lecturas.js', 'data/comida.js', 'data/equipo.js', 'js/base.js', 'js/ruta.js', 'js/disena.js', 'js/semana.js', 'js/progreso.js', 'js/comer.js', 'js/guia.js', 'data/guia.js', 'js/nube.js', 'js/nube-config.js', 'vendor/firebase-app.js', 'vendor/firebase-auth.js', 'vendor/firebase-firestore.js', 'js/vistas.js', 'js/app.js', 'img/icono.svg', 'img/concha.svg', 'img/meseta.jpg', 'img/meseta-m.jpg', 'fonts/marcellus.woff2', 'fonts/sourcesans.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== FOTOS).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || e.request.url.includes('/__/')) return; /* lo de /__/ es el inicio de sesión */
  if (e.request.url.includes('/img/guia/')) return e.respondWith(caches.open(FOTOS).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  /* Primero la red, para ver siempre lo último; si no hay, la copia guardada. */
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
