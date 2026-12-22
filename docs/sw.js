/* «معاك» — خدمة العمل دون إنترنت */
const CACHE = 'maak-ea35ee070c5a0da5986a8edea8d599ad';
const SHELL = [
  "/maak/",
  "/maak/index.html",
  "/maak/manifest.webmanifest",
  "/maak/pwa-192.png",
  "/maak/pwa-512.png",
  "/maak/pwa-maskable-512.png",
  "/maak/_expo/static/js/web/entry-ea35ee070c5a0da5986a8edea8d599ad.js",
  "/maak/assets/assets/audio/ar-EG/00.44cf6787409615fc9aa4d34dfa482d6e.mp3",
  "/maak/assets/assets/audio/ar-EG/01.9ed8cc79de8f5481994a50c6bac94080.mp3",
  "/maak/assets/assets/audio/ar-EG/02.a57e4a38204531754e1bf25733efaa09.mp3",
  "/maak/assets/assets/audio/ar-EG/03.02cd8b66374c7f5ab778af95f960c98f.mp3",
  "/maak/assets/assets/audio/ar-EG/04.0cdcaddc6067d2f538d84a109d9ca840.mp3",
  "/maak/assets/assets/audio/ar-EG/05.d2068fd3a640f36277f1055013a32be2.mp3",
  "/maak/assets/assets/audio/ar-EG/06.d91c6efd45b4bda095f96f080a9ba763.mp3",
  "/maak/assets/assets/audio/ar-EG/07.ac448da161f5cc919f6b52ebffd0bd09.mp3",
  "/maak/assets/assets/audio/ar-EG/08.952c4a9aeb4e251a24b0b16651010417.mp3",
  "/maak/assets/assets/audio/ar-EG/09.7b72201d584f8b0b5b70976761f88ecd.mp3",
  "/maak/assets/assets/audio/ar-EG/10.3460e454c7b4720193dcc2a21f2d4ba9.mp3",
  "/maak/assets/assets/audio/ar-EG/11.7295472c05c48db2955983b5149fb9cd.mp3",
  "/maak/assets/assets/audio/ar-EG/12.0b2b324ff5358bd55c93b0a0f8ffa71f.mp3",
  "/maak/assets/assets/audio/ar-EG/13.ac7191f80afb236bdd6b8b0844a1d255.mp3",
  "/maak/assets/assets/audio/ar-EG/14.cdb991748b4c3dc7ab22330d39d87878.mp3",
  "/maak/assets/assets/audio/ar-EG/15.b6d3a69b698b519a59c13b89bacf6fa5.mp3",
  "/maak/assets/assets/audio/ar-EG/16.43636ad990302b499255dd1a846bfead.mp3",
  "/maak/assets/assets/audio/ar-EG/17.689c2391fe7ce5153de92c37d3c75198.mp3",
  "/maak/assets/assets/audio/ar-EG/18.296bf15c2d411e7bbd0aab516d0bd820.mp3",
  "/maak/assets/assets/audio/ar-EG/19.e2c99eab3423b9d5f2d1b4e8bc7a0555.mp3",
  "/maak/assets/assets/audio/ar-EG/20.43cea1df864c016a0bf0e20967103d20.mp3",
  "/maak/assets/assets/audio/ar-EG/21.a88284d986d236c6ad50c16b51874613.mp3",
  "/maak/assets/assets/audio/ar-EG/22.d47916bbbe109cdff0a8206d09b8c9e4.mp3",
  "/maak/assets/assets/audio/ar-EG/23.af05157708037ba5a8519647d091fdd5.mp3",
  "/maak/assets/assets/audio/ar-EG/24.064d648e2e0601470ad86bba4d41d35a.mp3",
  "/maak/assets/assets/audio/ar-EG/25.06f5b27d3af5f98eba0a2ad5e573df63.mp3",
  "/maak/assets/assets/audio/ar-EG/26.07323f06de81cb91a5121e693e8ca25c.mp3",
  "/maak/assets/assets/audio/ar-EG/27.6fe82b621f39fd111650057fd6e5d34e.mp3",
  "/maak/assets/assets/audio/ar-EG/28.ee52b5b34533aba8aa7e8cca31def5e9.mp3",
  "/maak/assets/assets/audio/ar-EG/29.e1e727adc90d7744f6a5a90f0febfba4.mp3",
  "/maak/assets/assets/audio/ar-EG/30.c914ea921723849f0888af52dfbd4076.mp3",
  "/maak/assets/assets/audio/ar-EG/31.e9aadbfd70659a0eb69bce487c3af382.mp3",
  "/maak/assets/assets/audio/ar-EG/32.7f4b31b10f1b41c7e9f579ef8812f6ef.mp3",
  "/maak/assets/assets/audio/ar-EG/33.2890bd739cb696d9fce9a290ccce6d17.mp3",
  "/maak/assets/assets/audio/ar-EG/34.8e4d10407a0f08e84938d030d5f0028f.mp3",
  "/maak/assets/assets/audio/ar-EG/35.092abdaf9e388a1bdd8406e40ce32a18.mp3",
  "/maak/assets/assets/audio/ar-EG/36.2993b769b1dad310fec5c0349b6f1c59.mp3",
  "/maak/assets/assets/audio/ar-EG/37.cbf718cd6f5e478917eba56d9d55dfba.mp3",
  "/maak/assets/assets/audio/ar-EG/38.baacc474264ff3f161958b359cbf97ca.mp3"
];
const INDEX = '/maak/index.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // دفعات صغيرة: كل ملف على حدة حتى لا يُفشل التثبيت بملف مفقود،
      // وبالتتابع حتى لا يرفض الخادم عشرات الطلبات المتزامنة.
      const BATCH = 6;
      for (let i = 0; i < SHELL.length; i += BATCH) {
        await Promise.all(SHELL.slice(i, i + BATCH).map((url) => cache.add(url).catch(() => null)));
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        // نُبقي كاش القاموس الذي نزّله المستخدم بنفسه (maak-media-*) ونحذف نسخ البناء القديمة فقط.
        Promise.all(
          keys
            .filter((key) => key !== CACHE && !key.startsWith('maak-media'))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // التنقل: الشبكة أولًا، وعند انقطاعها النسخة المحفوظة من صفحة التطبيق.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(INDEX, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(INDEX).then((cached) => cached || caches.match('__BASE__/'))),
    );
    return;
  }

  // الأصول (الحزمة، الأصوات، الفيديو): المحفوظ أولًا ثم الشبكة مع حفظها.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
    }),
  );
});
