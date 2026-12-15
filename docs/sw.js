/* «معاك» — خدمة العمل دون إنترنت */
const CACHE = 'maak-7ec28a8f55b762cc93dc55fbb87495cc';
const SHELL = [
  "/maak/",
  "/maak/index.html",
  "/maak/manifest.webmanifest",
  "/maak/pwa-192.png",
  "/maak/pwa-512.png",
  "/maak/pwa-maskable-512.png",
  "/maak/_expo/static/js/web/entry-7ec28a8f55b762cc93dc55fbb87495cc.js",
  "/maak/assets/assets/audio/ar-EG/00.f5e8b6f857953b82b6d65fa8d86b1c29.mp3",
  "/maak/assets/assets/audio/ar-EG/01.e29e4102376c1cb818cd6663981a4a84.mp3",
  "/maak/assets/assets/audio/ar-EG/02.7e6986bb25b8e1892599269277f215c8.mp3",
  "/maak/assets/assets/audio/ar-EG/03.453a62f714616a837f5c17493dc41807.mp3",
  "/maak/assets/assets/audio/ar-EG/04.0e8d2261954611994a1ce98218d280fe.mp3",
  "/maak/assets/assets/audio/ar-EG/05.023bb955f114de34fc0a2ff9929ac2a8.mp3",
  "/maak/assets/assets/audio/ar-EG/06.ab9861ee2f16503d32e4d82e6163ca7e.mp3",
  "/maak/assets/assets/audio/ar-EG/07.9a71d6d39a5002a850a73ee59aa6e04d.mp3",
  "/maak/assets/assets/audio/ar-EG/08.80a069b407245ab74bd43fac9c18917f.mp3",
  "/maak/assets/assets/audio/ar-EG/09.b22bc84499d18836e7cb33aca474f7ba.mp3",
  "/maak/assets/assets/audio/ar-EG/10.4f83083faafbaf95a8c1d4f404fceacd.mp3",
  "/maak/assets/assets/audio/ar-EG/11.8c3378aeab44c89ef64c8e82e8c23946.mp3",
  "/maak/assets/assets/audio/ar-EG/12.bd48930be4d67f73d0abd3846b2c2329.mp3",
  "/maak/assets/assets/audio/ar-EG/13.c409f30f48c9401c22ca7a3d91a42634.mp3",
  "/maak/assets/assets/audio/ar-EG/14.706de66d1c7f340cb87f26cf0159c2a8.mp3",
  "/maak/assets/assets/audio/ar-EG/15.6aa94f24a437b7806ec2f74dccab4477.mp3",
  "/maak/assets/assets/audio/ar-EG/16.bcc01de460bb1e357a39cd680395955d.mp3",
  "/maak/assets/assets/audio/ar-EG/17.f84f361a29da63e6cd9cda3a9c3893cc.mp3",
  "/maak/assets/assets/audio/ar-EG/18.1e79a84a42057184f2c15c71d5cebbcc.mp3",
  "/maak/assets/assets/audio/ar-EG/19.b6fdacae5d27ced8bd3d599c5f27c28a.mp3",
  "/maak/assets/assets/audio/ar-EG/20.0e6600666b95446be0f8d4f7b2cddcb6.mp3",
  "/maak/assets/assets/audio/ar-EG/21.61e1b86ceb8ea74f0bdf21e2556863f2.mp3",
  "/maak/assets/assets/audio/ar-EG/22.35f9f8e46f0067cc18c2ac9aa8e48873.mp3",
  "/maak/assets/assets/audio/ar-EG/23.5294f936850c63a77b04d1a0d276066f.mp3",
  "/maak/assets/assets/audio/ar-EG/24.1e77f7e619cd90879026b27fd4b24082.mp3",
  "/maak/assets/assets/audio/ar-EG/25.4aadae0f5543fc2e06c30ee460ef5cb4.mp3",
  "/maak/assets/assets/audio/ar-EG/26.6a61cc28e2098a25194ae38b627353a1.mp3",
  "/maak/assets/assets/audio/ar-EG/27.89cad9f55fd20be97d54aebaa6cfbf74.mp3",
  "/maak/assets/assets/audio/ar-EG/28.3d0f171691e87e4730c883027d491b7d.mp3",
  "/maak/assets/assets/audio/ar-EG/29.dd7b37a8f9937801b425af0df7a88004.mp3",
  "/maak/assets/assets/audio/ar-EG/30.559ebb767986120a5e15175b81ea95d8.mp3",
  "/maak/assets/assets/audio/ar-EG/31.2b12f6fc6cab34f98cf4fcebf1a8cff1.mp3",
  "/maak/assets/assets/audio/ar-EG/32.a9d712a0010685f99a95cd230ddfb3b1.mp3",
  "/maak/assets/assets/audio/ar-EG/33.91f48e8c3016f3b9e67d04982204ffcc.mp3",
  "/maak/assets/assets/audio/ar-EG/34.9e19594d0c81bc4ddb0bc8944b2bc0ca.mp3",
  "/maak/assets/assets/audio/ar-EG/35.1b7b9d397b424cbfad6b03eb028915c2.mp3",
  "/maak/assets/assets/audio/ar-EG/36.bd01af290e20191a7fe6420c1a077695.mp3",
  "/maak/assets/assets/audio/ar-EG/37.4a17cb83204bd8d43b9ead1cd415c497.mp3",
  "/maak/assets/assets/audio/ar-EG/38.283dcceced39c400b9fad3e4c8925f2e.mp3"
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
