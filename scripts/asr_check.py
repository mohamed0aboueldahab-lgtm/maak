# -*- coding: utf-8 -*-
"""يفرّغ كل مقطع بمحرك تعرّف مفتوح ويقارن ما سمعه بالشكل المطلوب نطقه."""
import json, os, re, sys, time

from faster_whisper import WhisperModel, BatchedInferencePipeline
from faster_whisper.audio import decode_audio

MANIFEST = json.load(open('/tmp/spoken_manifest.json', encoding='utf-8'))
OUT = '/tmp/asr_results.jsonl'

done = set()
if os.path.exists(OUT):
    for line in open(OUT, encoding='utf-8'):
        try:
            done.add(json.loads(line)['key'])
        except Exception:
            pass

DIACRITICS = re.compile(r'[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED]')


def norm(s):
    s = DIACRITICS.sub('', s)
    s = s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا')
    s = s.replace('ى', 'ي').replace('ة', 'ه')
    s = re.sub(r'[^\u0621-\u064A\s]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def ratio(a, b):
    import difflib
    return difflib.SequenceMatcher(None, a, b).ratio()


model = WhisperModel('small', device='cpu', compute_type='int8')
pipe = BatchedInferencePipeline(model=model)

keys = [k for k in MANIFEST if k not in done]
print('remaining', len(keys))

start = time.time()
CHUNK = 40
with open(OUT, 'a', encoding='utf-8') as fh:
    for i in range(0, len(keys), CHUNK):
        batch = keys[i:i + CHUNK]
        paths = ['/tmp/maak/assets/audio/%s/%02d.mp3' % (k.split(':')[0], int(k.split(':')[1])) for k in batch]
        arrays = [decode_audio(p) for p in paths]
        segments, info = pipe.transcribe(arrays, language='ar', batch_size=8, beam_size=1)
        heard_by_path = {}
        for seg in segments:
            p = paths[seg.idx] if hasattr(seg, 'idx') else None
            if p is None:
                continue
            heard_by_path[p] = heard_by_path.get(p, '') + ' ' + seg.text
        for k, p in zip(batch, paths):
            heard = heard_by_path.get(p, '').strip()
            target = MANIFEST[k]['spoken']
            score = ratio(norm(heard), norm(target))
            fh.write(json.dumps({'key': k, 'heard': heard, 'target': target, 'score': round(score, 3)}, ensure_ascii=False) + '\n')
        fh.flush()
        print('done', i + len(batch), 'in', round(time.time() - start, 1), 's')
