/**
 * بعد `expo export`، نحوّل الموقع الثابت إلى تطبيق ويب قابل للتثبيت ويعمل دون إنترنت:
 *  - <html lang="ar" dir="rtl">
 *  - manifest + أيقونات
 *  - service worker يخزّن هيكل التطبيق وأصوله
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.cwd(), 'dist');
const BASE = (process.env.MAAK_BASE ?? '').replace(/\/$/, '');
const indexPath = path.join(DIST, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html غير موجود. شغّل expo export أولًا.');
  process.exit(1);
}

const MANIFEST = {
  name: 'معاك – MA’AK',
  short_name: 'معاك',
  description:
    'تطبيق عربي يساعد الصم وضعاف السمع على التواصل: تحويل الكلام إلى نص، الكتابة والقراءة بصوت، تنبيهات مرئية، بطاقات تواصل، وقاموس لغة الإشارة.',
  lang: 'ar',
  dir: 'rtl',
  start_url: `${BASE}/`,
  scope: `${BASE}/`,
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#f5fbfe',
  theme_color: '#007374',
  icons: [
    { src: `${BASE}/pwa-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${BASE}/pwa-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: `${BASE}/pwa-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

const collect = (dir, filter, prefix) => {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (!filter || filter(entry.name)) {
        out.push(prefix + '/' + path.relative(DIST, full).split(path.sep).join('/'));
      }
    }
  };
  walk(dir);
  return out;
};

const bundleFiles = collect(path.join(DIST, '_expo'), (n) => n.endsWith('.js') || n.endsWith('.css'), BASE);
const entryMatch = (bundleFiles.find((f) => f.indexOf('/entry-') >= 0) || '').match(/entry-([a-f0-9]+)/);
const buildId = entryMatch ? entryMatch[1] : 'v1';
// ما يُخزَّن مسبقًا: الهيكل + الحزمة + أيقونات التثبيت + صوت اللهجة الافتراضية (مصر).
// الفيديو وباقي اللهجات تُخزَّن عند أول استخدام حتى لا يكبر التثبيت.
const defaultAudio = collect(path.join(DIST, 'assets', 'assets', 'audio', 'ar-EG'), (n) => n.endsWith('.mp3'), BASE);
const SHELL = [
  BASE + '/',
  BASE + '/index.html',
  BASE + '/manifest.webmanifest',
  BASE + '/pwa-192.png',
  BASE + '/pwa-512.png',
  BASE + '/pwa-maskable-512.png',
  ...bundleFiles,
  ...defaultAudio,
];

const SERVICE_WORKER = `/* «معاك» — خدمة العمل دون إنترنت */
const CACHE = 'maak-__BUILD__';
const SHELL = __SHELL__;
const INDEX = '__BASE__/index.html';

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
`
  .replace('__BUILD__', buildId)
  .replace('__BASE__', BASE)
  .replace('__SHELL__', JSON.stringify(SHELL, null, 2));

const SW_REGISTER = `
<script>
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('${BASE}/sw.js').catch(function () {});
    });
  }
</script>
`;

let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(/<html([^>]*)>/, (_match, attrs) => {
  const cleaned = String(attrs)
    .replace(/\slang="[^"]*"/, '')
    .replace(/\sdir="[^"]*"/, '');
  return `<html${cleaned} lang="ar" dir="rtl">`;
});

const headExtras = `
  <link rel="manifest" href="${BASE}/manifest.webmanifest" />
  <meta name="theme-color" content="#007374" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="معاك" />
  <link rel="apple-touch-icon" href="${BASE}/pwa-192.png" />
  <meta name="mobile-web-app-capable" content="yes" />
`;

if (!html.includes('manifest.webmanifest')) {
  html = html.replace('</head>', `${headExtras}</head>`);
}

if (!html.includes('sw.js')) {
  html = html.replace('</body>', `${SW_REGISTER}</body>`);
}

fs.writeFileSync(indexPath, html);
fs.writeFileSync(path.join(DIST, 'manifest.webmanifest'), JSON.stringify(MANIFEST, null, 2));
fs.writeFileSync(path.join(DIST, 'sw.js'), SERVICE_WORKER);

for (const [source, target] of [
  ['assets/pwa-192.png', 'pwa-192.png'],
  ['assets/pwa-512.png', 'pwa-512.png'],
  ['assets/pwa-maskable-512.png', 'pwa-maskable-512.png'],
]) {
  const from = path.resolve(process.cwd(), source);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(DIST, target));
}

console.log('تم تجهيز PWA: manifest + service worker + lang/dir');
console.log('cache:', buildId, '| precached:', SHELL.length, '| egypt audio:', defaultAudio.length);
