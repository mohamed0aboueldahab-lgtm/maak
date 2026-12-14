import re, json, subprocess, os, sys

os.chdir('/tmp/maak')
os.makedirs('assets/audio', exist_ok=True)
src = open('src/data/phrases.ts', encoding='utf-8').read()
texts = re.findall(r"text: '([^']+)'", src)
quick_block = src.split('QUICK_MESSAGES')[1]
quick = re.findall(r"^\s+'([^']+)',?$", quick_block, re.M)
extra = ['هذه سرعة القراءة المختارة في الإعدادات']

all_texts = []
for t in texts + quick + extra:
    if t not in all_texts:
        all_texts.append(t)

print('count', len(all_texts))
manifest = {}
for i, t in enumerate(all_texts):
    fn = 'phrase-%02d.mp3' % i
    path = os.path.join('assets/audio', fn)
    if not os.path.exists(path):
        r = subprocess.run(
            [sys.executable, '-m', 'edge_tts', '--voice', 'ar-EG-SalmaNeural', '--text', t, '--write-media', path],
            capture_output=True, text=True)
        if r.returncode != 0:
            print('FAIL', t, r.stderr[-200:])
            continue
    manifest[t] = fn

json.dump(manifest, open('/tmp/audio_manifest.json', 'w'), ensure_ascii=False, indent=1)
print('done', len(manifest))
