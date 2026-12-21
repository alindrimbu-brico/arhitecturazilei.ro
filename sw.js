const CACHE = 'arhitectura-zilei-pwa-v6';
const PRECACHE = [
  '/',
  '/index.html',
  '/en/',
  '/en/index.html',
  '/calendar/',
  '/calendar/index.html',
  '/az-app.css',
  '/az-layout.css',
  '/az-config.js',
  '/az-schedule.js',
  '/az-google.js',
  '/az-audio.js',
  '/az-visuals.js',
  '/site.webmanifest',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(PRECACHE.map((url) => c.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fetchWithTimeout(req, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return fetch(req, { signal: ctrl.signal }).finally(() => clearTimeout(t));
}

function navFallbackFor(pathname) {
  if (pathname.startsWith('/en')) return '/en/index.html';
  if (pathname.startsWith('/calendar')) return '/calendar/index.html';
  return '/index.html';
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // Nu interceptăm niciodată cererile externe (Google OAuth / Calendar API / Drive API / Fonts)
  if (u.origin !== self.location.origin) return;

  e.respondWith(
    fetchWithTimeout(req, 4000).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then((c) => c.put(req, clone)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        // Fallback HTML strict pentru navigare, niciodată pentru .js/.css/.json
        if (req.mode === 'navigate') {
          return caches.match(navFallbackFor(u.pathname), { ignoreSearch: true })
            .then((fb) => fb || caches.match('/index.html', { ignoreSearch: true }));
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      })
    )
  );
});
