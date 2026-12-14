import asyncio, json, os, re, subprocess, sys

os.chdir('/tmp/maak')
import edge_tts

src = open('src/data/dialects.ts', encoding='utf-8').read()

VOICES = {
    'ar-EG': 'ar-EG-SalmaNeural',
    'ar-SA': 'ar-SA-ZariyahNeural',
    'ar-AE': 'ar-AE-FatimaNeural',
    'ar-KW': 'ar-KW-NouraNeural',
    'ar-QA': 'ar-QA-AmalNeural',
    'ar-OM': 'ar-OM-AyshaNeural',
    'ar-YE': 'ar-YE-MaryamNeural',
    'ar-MA': 'ar-MA-MounaNeural',
    'ar-DZ': 'ar-DZ-AminaNeural',
    'ar-TN': 'ar-TN-ReemNeural',
}

# استخراج كتل النصوص لكل لهجة
def block(name):
    start = src.index(name)
    end = src.index('\n};', start)
    return src[start:end]

card_block = block('export const CARD_TEXTS')
quick_block = block('export const QUICK_TEXTS')

def texts_from(blk):
    out = {}
    for m in re.finditer(r"'?(ar-[A-Z]{2})'?: \[(.*?)\n  \],", blk, re.S):
        code, body = m.group(1), m.group(2)
        out[code] = re.findall(r"'([^']+)'", body)
    return out

cards = texts_from(card_block)
quicks = texts_from(quick_block)
rate_text = re.search(r"RATE_TEST_TEXT = '([^']+)'", src).group(1)

print('dialects:', len(cards), 'cards each:', {k: len(v) for k, v in cards.items()})

os.makedirs('assets/audio', exist_ok=True)
jobs = []
for code in VOICES:
    os.makedirs('assets/audio/' + code, exist_ok=True)
    texts = cards[code] + quicks[code] + [rate_text]
    for i, text in enumerate(texts):
        jobs.append((code, i, text))

print('clips:', len(jobs))

async def one(code, i, text):
    raw = '/tmp/raw_%s_%02d.mp3' % (code, i)
    out = 'assets/audio/%s/%02d.mp3' % (code, i)
    if os.path.exists(out):
        return code, i, text
    try:
        comm = edge_tts.Communicate(text, VOICES[code])
        await comm.save(raw)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-ac', '1', '-b:a', '32k', out], check=True)
        os.remove(raw)
        return code, i, text
    except Exception as e:
        print('FAIL', code, i, str(e)[:100])
        return None

async def main():
    sem = asyncio.Semaphore(6)
    async def limited(job):
        async with sem:
            return await one(*job)
    results = await asyncio.gather(*[limited(j) for j in jobs])
    manifest = {}
    for r in results:
        if not r:
            continue
        code, i, text = r
        manifest.setdefault(code, {})[text] = '%s/%02d.mp3' % (code, i)
    json.dump(manifest, open('/tmp/dialect_manifest.json', 'w'), ensure_ascii=False, indent=1)
    print('done', sum(len(v) for v in manifest.values()))

asyncio.run(main())
