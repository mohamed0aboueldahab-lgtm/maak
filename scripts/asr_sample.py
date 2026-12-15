# -*- coding: utf-8 -*-
import json, re, difflib, sys

from faster_whisper import WhisperModel

MANIFEST = json.load(open('/tmp/spoken_manifest.json', encoding='utf-8'))
DIACRITICS = re.compile(r'[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED]')


def norm(s):
    s = DIACRITICS.sub('', s)
    s = s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    s = re.sub(r'[^\u0621-\u064A\s]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=8)
codes = ['ar-EG', 'ar-SA', 'ar-AE', 'ar-KW', 'ar-QA', 'ar-OM', 'ar-YE', 'ar-MA', 'ar-DZ', 'ar-TN']
indices = [int(x) for x in sys.argv[1:]] or [0, 1, 2, 3, 6, 7]

rows = []
for code in codes:
    for i in indices:
        key = '%s:%d' % (code, i)
        path = '/tmp/maak/assets/audio/%s/%02d.mp3' % (code, i)
        segs, _ = model.transcribe(path, language='ar', beam_size=1, vad_filter=False)
        heard = ' '.join(s.text.strip() for s in segs).strip()
        target = MANIFEST[key]['spoken']
        score = difflib.SequenceMatcher(None, norm(heard), norm(target)).ratio()
        rows.append({'key': key, 'heard': heard, 'target': target, 'score': round(score, 3)})
        print(key, '|', round(score, 2), '|', MANIFEST[key]['text'], '=>', heard)

json.dump(rows, open('/tmp/asr_sample.json', 'w'), ensure_ascii=False, indent=1)
avg = sum(r['score'] for r in rows) / len(rows)
print('AVG', round(avg, 3), 'PASS(>=0.75)', sum(1 for r in rows if r['score'] >= 0.75), '/', len(rows))
