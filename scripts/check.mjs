/**
 * فحوص آلية تعمل على كل دفعة (GitHub Actions) وتفشل بصوت عالٍ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const pass = (name) => results.push({ name, status: 'PASS', detail: '' });
const fail = (name, detail) => results.push({ name, status: 'FAIL', detail });
const skip = (name, detail) => results.push({ name, status: 'SKIP', detail });

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function dialectBlocks(source, exportName) {
  const start = source.indexOf(`export const ${exportName}`);
  if (start < 0) return null;
  const end = source.indexOf('\n};', start);
  const body = source.slice(start, end);
  const out = {};
  const re = /'(ar-[A-Z]{2})': \[(.*?)\]/gs;
  let m;
  while ((m = re.exec(body)) !== null) {
    out[m[1]] = [...m[2].matchAll(/'([^']*)'/g)].map((x) => x[1]);
  }
  return out;
}

const norm = (value) =>
  value
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const dialectsSrc = read('src/data/dialects.ts');
const cards = dialectBlocks(dialectsSrc, 'CARD_TEXTS');
const quick = dialectBlocks(dialectsSrc, 'QUICK_TEXTS');
const msaSrc = read('src/data/phrases.ts');
const msa = [...msaSrc.matchAll(/text: '([^']*)'/g)].map((m) => m[1]);

// 1) شكل قوائم النصوص
{
  const problems = [];
  const codes = Object.keys(cards ?? {});
  if (codes.length !== 10) problems.push(`عدد اللهجات ${codes.length} بدل 10`);
  for (const code of codes) {
    if (cards[code].length !== 32) problems.push(`${code}: ${cards[code].length} بطاقة بدل 32`);
    const q = quick?.[code] ?? [];
    if (q.length !== 6) problems.push(`${code}: ${q.length} رسالة سريعة بدل 6`);
  }
  if (!/export const RATE_TEXTS: Record<DialectCode, string>/.test(dialectsSrc)) {
    problems.push('RATE_TEXTS غير موجودة أو ليست لكل اللهجات');
  }
  problems.length ? fail('1. نصوص اللهجات (39 لكل لهجة)', problems.join(' | ')) : pass('1. نصوص اللهجات (39 لكل لهجة)');
}

// 2) تسرّب الفصحى
{
  const baselinePath = path.join(ROOT, 'scripts/msa-baseline.json');
  const baseline = fs.existsSync(baselinePath) ? JSON.parse(fs.readFileSync(baselinePath, 'utf8')) : {};
  const leaked = {};
  for (const [code, list] of Object.entries(cards ?? {})) {
    const known = new Set(baseline[code] ?? []);
    list.forEach((text, index) => {
      if (index === 10) return;
      if (index < msa.length && norm(text) === norm(msa[index]) && !known.has(index)) {
        (leaked[code] ??= []).push(index);
      }
    });
  }
  const detail = Object.entries(leaked)
    .map(([code, idx]) => `${code}: ${idx.join(', ')}`)
    .join(' | ');
  detail
    ? fail('2. تسرّب الفصحى في نصوص اللهجات', `أسطر جديدة تطابق الفصحى: ${detail}`)
    : pass('2. تسرّب الفصحى في نصوص اللهجات');
}

// 3) مدخلات الكاش المسبق موجودة
{
  const swPath = path.join(ROOT, 'docs/sw.js');
  if (!fs.existsSync(swPath)) {
    fail('3. كاش الخدمة', 'docs/sw.js غير موجود — هل تم البناء؟');
  } else {
    const sw = fs.readFileSync(swPath, 'utf8');
    const block = sw.match(/const SHELL = (\[[\s\S]*?\]);/);
    let missing = [];
    if (block) {
      const urls = JSON.parse(block[1]);
      missing = urls
        .filter((u) => u.startsWith('/maak/'))
        .map((u) => u.replace('/maak/', ''))
        .filter((rel) => rel && !fs.existsSync(path.join(ROOT, 'docs', rel)));
    } else {
      missing = ['تعذّر قراءة قائمة SHELL من sw.js'];
    }
    missing.length
      ? fail('3. كاش الخدمة', `ملفات مذكورة وغير موجودة: ${missing.slice(0, 5).join(', ')}`)
      : pass('3. كاش الخدمة');
  }
}

// 4) مسار الصوت على الويب
{
  const voice = read('src/lib/voice.ts');
  const problems = [];
  if (!/if \(typeof asset === 'string'\) return asset;/.test(voice)) {
    problems.push('assetUri لا تُرجع الرابط النصي أولًا (regression في صوت الويب)');
  }
  if (!/Platform\.OS === 'web'/.test(voice)) problems.push("لا يوجد فرع Platform.OS === 'web' في playAssets");
  problems.length ? fail('4. مسار الصوت على الويب', problems.join(' | ')) : pass('4. مسار الصوت على الويب');
}

// 5) أصول الصوت والفيديو
{
  const count = (dir, ext) => {
    let n = 0;
    const walk = (d) => {
      if (!fs.existsSync(d)) return;
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith(ext)) n += 1;
      }
    };
    walk(dir);
    return n;
  };
  const rows = [
    ['mp3', count(path.join(ROOT, 'assets'), '.mp3'), count(path.join(ROOT, 'docs/assets'), '.mp3')],
    ['mp4', count(path.join(ROOT, 'assets'), '.mp4'), count(path.join(ROOT, 'docs/assets'), '.mp4')],
  ];
  const problems = rows
    .filter(([, a, b]) => a === 0 || a !== b)
    .map(([ext, a, b]) => `${ext}: assets ${a} / docs ${b}`);
  problems.length ? fail('5. أصول الصوت والفيديو', problems.join(' | ')) : pass('5. أصول الصوت والفيديو');
}

// 6) كل شاشة تفتح بلا أخطاء
{
  const routes = ['/', '/settings', '/speak', '/speech', '/conversation', '/cards', '/signs', '/alerts', '/licenses'];
  let chromium = null;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    chromium = null;
  }
  if (!chromium) {
    skip('6. فحص الشاشات', 'playwright غير مثبت محليًا — يعمل في GitHub Actions');
  } else {
    const { createServer } = await import('node:http');
    const serve = (req, res) => {
      const url = decodeURIComponent((req.url ?? '/').split('?')[0]);
      let file = path.join(ROOT, 'docs', url.replace(/^\/maak/, ''));
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(ROOT, 'docs', 'index.html');
      const ext = path.extname(file);
      const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' };
      res.writeHead(200, { 'content-type': types[ext] ?? 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    };
    const server = createServer(serve);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    const browser = await chromium.launch();
    const problems = [];
    try {
      for (const route of routes) {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
        const errors = [];
        page.on('pageerror', (error) => errors.push(String(error)));
        page.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text());
        });
        try {
          await page.goto(`http://127.0.0.1:${port}/maak${route}`, { waitUntil: 'load', timeout: 30000 });
          await page.waitForTimeout(1500);
          const text = (await page.innerText('body')).trim();
          if (text.length < 200) errors.push(`الصفحة شبه فارغة (${text.length} حرف)`);
        } catch (error) {
          errors.push(String(error));
        }
        await page.close();
        if (errors.length) problems.push(`${route}: ${errors.slice(0, 2).join(' / ')}`);
      }
    } finally {
      await browser.close();
      server.close();
    }
    problems.length ? fail('6. فحص الشاشات', problems.join(' | ')) : pass('6. فحص الشاشات');
  }
}

let failed = 0;
for (const r of results) {
  if (r.status === 'FAIL') failed += 1;
  console.log(`[${r.status}] ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
if (failed) {
  console.log(`\nفشل ${failed} فحص من ${results.length}.`);
  process.exit(1);
}
console.log(`\nكل الفحوص نجحت (${results.filter((r) => r.status === 'PASS').length} ناجح، ${results.filter((r) => r.status === 'SKIP').length} متخطّى).`);
