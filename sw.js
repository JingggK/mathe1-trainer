// Nummer bei jeder Veröffentlichung erhöhen, damit alle Geräte die neue Version laden
const PREFIX = 'mathe1-', CACHE = `${PREFIX}2`;
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/matlab.js', 'js/klausur.js', 'js/lexikon.js', 'js/tex.js', 'js/fig.js', 'js/hash.js', 'js/outputs.js',
  'js/kapitel/h.js', 'js/kapitel/index.js', 'js/kapitel/k01.js', 'js/kapitel/k02.js', 'js/kapitel/k03.js', 'js/kapitel/k04.js', 'js/kapitel/k05.js', 'js/kapitel/k06.js', 'js/kapitel/k07.js', 'js/kapitel/k08.js', 'js/kapitel/k09.js', 'js/kapitel/k10.js', 'js/kapitel/k11.js', 'js/kapitel/k12.js', 'js/kapitel/k13.js', 'js/kapitel/k14.js', 'js/kapitel/k15.js', 'js/hilfe.js', 'js/blaetter.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : null) || fetch(e.request))); });
