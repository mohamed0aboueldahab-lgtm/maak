# -*- coding: utf-8 -*-
"""يولّد الصوت من الشكل المنطوق (بالحركات) ويحفظ مفتاحه بالنص المعروض."""
import asyncio, json, os, re, subprocess, sys

os.chdir('/tmp/maak')
sys.path.insert(0, '/tmp/maak/scripts')
from spoken_forms import SPOKEN
import edge_tts

VOICES = {
    'ar-EG': 'ar-EG-SalmaNeural', 'ar-SA': 'ar-SA-ZariyahNeural', 'ar-AE': 'ar-AE-FatimaNeural',
    'ar-KW': 'ar-KW-NouraNeural', 'ar-QA': 'ar-QA-AmalNeural', 'ar-OM': 'ar-OM-AyshaNeural',
    'ar-YE': 'ar-YE-MaryamNeural', 'ar-MA': 'ar-MA-MounaNeural', 'ar-DZ': 'ar-DZ-AminaNeural',
    'ar-TN': 'ar-TN-ReemNeural',
}

src = open('src/data/dialects.ts', encoding='utf-8').read()

def block(name):
    start = src.index(name)
    end = src.index('\n};', start)
    return src[start:end]

def texts_from(blk):
    out = {}
    for m in re.finditer(r"'?(ar-[A-Z]{2})'?: \[(.*?)\n  \],", blk, re.S):
        out[m.group(1)] = re.findall(r"'([^']+)'", m.group(2))
    return out

cards = texts_from(block('export const CARD_TEXTS'))
quicks = texts_from(block('export const QUICK_TEXTS'))
rate_text = re.search(r"RATE_TEST_TEXT = '([^']+)'", src).group(1)

def spoken(text):
    out = []
    for word in text.split(' '):
        core = word.strip('؟!،.')
        suffix = word[len(core):]
        out.append(SPOKEN.get(core, core) + suffix)
    return ' '.join(out)

jobs = []
for code in VOICES:
    texts = cards[code] + quicks[code] + [rate_text]
    for i, t in enumerate(texts):
        jobs.append((code, i, t, spoken(t)))

json.dump({f'{c}:{i}': {'text': t, 'spoken': s} for c, i, t, s in jobs},
          open('/tmp/spoken_manifest.json', 'w'), ensure_ascii=False, indent=1)

only = set(sys.argv[1:])

async def one(code, i, text, spoken_text):
    if only and f'{code}:{i}' not in only:
        return None
    raw = '/tmp/raw2_%s_%02d.mp3' % (code, i)
    out = 'assets/audio/%s/%02d.mp3' % (code, i)
    try:
        comm = edge_tts.Communicate(spoken_text, VOICES[code])
        await comm.save(raw)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-ac', '1', '-b:a', '32k', out], check=True)
        os.remove(raw)
        return code, i
    except Exception as e:
        print('FAIL', code, i, str(e)[:100])
        return None

async def main():
    sem = asyncio.Semaphore(6)
    async def limited(job):
        async with sem:
            return await one(*job)
    res = await asyncio.gather(*[limited(j) for j in jobs])
    print('generated', len([r for r in res if r]))

asyncio.run(main())
