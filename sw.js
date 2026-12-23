/**
 * sw.js — Offline-first Service Worker for Civil MCQ Practice & Mock Test
 * Caches the app shell so the app loads instantaneously without internet.
 * Note: IndexedDB data is always local per browser/device and never touched by the SW.
 */

const CACHE_NAME = 'civil-mcq-shell-v1.2.0';
const APP_SHELL_FILES = [
  './',
  './index.html',
  './styles.css',
  './db.js',
  './parsers.js',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Install: pre-cache all static app shell assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

// Activate: remove old caches cleanly
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch: cache-first for same-origin GET requests, with network fallback and runtime cache update
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cachedResponse) => {
      if (cachedResponse) {
        // Revalidate in the background to keep local edits fresh on reload
        fetch(req)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const clone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
            }
          })
          .catch(() => {
            // Offline — keep serving cached asset silently
          });
        return cachedResponse;
      }

      return fetch(req)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200) {
            return networkResponse;
          }
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          return networkResponse;
        })
        .catch(() => {
          // Fallback to cached index.html for navigation requests while offline
          if (req.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline resource unavailable.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain' }
          });
        });
    })
  );
});
