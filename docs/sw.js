/* «معاك» — خدمة العمل دون إنترنت */
const CACHE = 'maak-v1';
const BASE = "/maak";
const SHELL = [BASE + '/', BASE + '/index.html', BASE + '/manifest.webmanifest', BASE + '/pwa-192.png', BASE + '/pwa-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // التنقل بين الصفحات: أعطِ الأولوية للشبكة ثم للنسخة المحفوظة.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(BASE + '/index.html', copy));
          return response;
        })
        .catch(() =>
          caches
            .match(BASE + '/index.html')
            .then((cached) => cached || caches.match(BASE + '/')),
        ),
    );
    return;
  }

  // الأصول: من النسخة المحفوظة أولًا، ثم الشبكة مع حفظها للمرة القادمة.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
    }),
  );
});
