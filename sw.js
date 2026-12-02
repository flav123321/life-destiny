// Service worker : réseau d'abord (toujours la dernière version en ligne), cache en secours (hors-ligne).
const CACHE = 'life-destiny-v1';
const FILES = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/data/assets.js',
  './js/data/countries.js',
  './js/data/crimes.js',
  './js/data/education.js',
  './js/data/events.js',
  './js/data/illnesses.js',
  './js/data/jobs.js',
  './js/data/pets.js',
  './js/data/ribbons.js',
  './js/engine/activities.js',
  './js/engine/age.js',
  './js/engine/career.js',
  './js/engine/crime.js',
  './js/engine/education.js',
  './js/engine/events.js',
  './js/engine/health.js',
  './js/engine/index.js',
  './js/engine/legacy.js',
  './js/engine/money.js',
  './js/engine/relations.js',
  './js/main.js',
  './js/rng.js',
  './js/state.js',
  './js/ui/modal.js',
  './js/ui/panels.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
