/* Modo sin conexión: guarda una copia de la app (no de tus datos).
   Cada vez que cambies un archivo, sube el número de VERSION. */
const VERSION = 'kk-10';
const ARCHIVOS = ['./',
  'index.html',
  'manifest.webmanifest',
  'css/estilo.css',
  'js/00-config.js',
  'js/01-nucleo.js',
  'js/02-almacen.js',
  'js/03-iconos.js',
  'js/04-muestras.js',
  'js/05-datos.js',
  'js/06-imagen.js',
  'js/07-ventanas.js',
  'js/08-figura.js',
  'js/09-recomendador.js',
  'js/09b-clima.js',
  'js/10-inicio.js',
  'js/11-closet.js',
  'js/12-probador.js',
  'js/12b-simulador.js',
  'js/13-agenda-favoritos.js',
  'js/13b-nube.js',
  'js/14-ajustes.js',
  'js/15-app.js',
  'fuentes/dot-jp.woff2',
  'fuentes/dot.woff2',
  'fuentes/rounded-500.woff2',
  'fuentes/rounded-800.woff2',
  'iconos/icono-192.png',
  'iconos/icono-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kk-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// Primero internet (para recibir mejoras) y, si no hay, la copia guardada
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
