#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""تركيب مقاطع لهجاتي محل مقاطع مايكروسوفت.

الاستخدام:
  python3 scripts/install-lahajati.py --init          # يسجّل المقاطع الحالية كمصدرها edge-tts
  python3 scripts/install-lahajati.py --dir CLIPS      # يركّب مقاطع لهجاتي مكانها
  python3 scripts/install-lahajati.py --report         # يقول كل مقطع مصدره إيه

أسماء الملفات المقبولة في مجلد CLIPS:
  ar-TN_16.mp3 | ar-TN-16.mp3 | TN-16.mp3 | 16.mp3 داخل مجلد اسمه ar-TN
  الصيغ: mp3 wav m4a ogg aac opus (تتحول mp3 أحادي 64k)
"""
import argparse, json, os, re, shutil, subprocess, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, 'assets', 'audio')
PROV = os.path.join(AUDIO, 'PROVENANCE.json')
DIALECTS = ['ar-EG', 'ar-SA', 'ar-AE', 'ar-KW', 'ar-QA', 'ar-OM', 'ar-YE', 'ar-MA', 'ar-DZ', 'ar-TN']
CODES = {d.split('-')[1]: d for d in DIALECTS}


def load_prov():
    if os.path.exists(PROV):
        return json.load(open(PROV))
    return {}


def save_prov(p):
    json.dump(p, open(PROV, 'w'), ensure_ascii=False, indent=1, sort_keys=True)


def expected_keys():
    keys = []
    for d in DIALECTS:
        dd = os.path.join(AUDIO, d)
        if not os.path.isdir(dd):
            continue
        for f in sorted(os.listdir(dd)):
            m = re.fullmatch(r'(\d+)\.mp3', f)
            if m:
                keys.append('%s:%d' % (d, int(m.group(1))))
    return keys


def init():
    p = load_prov()
    n = 0
    for k in expected_keys():
        if k not in p:
            p[k] = {'source': 'edge-tts'}
            n += 1
    save_prov(p)
    print('سجّلت %d مقطع كمصدر edge-tts، الإجمالي %d' % (n, len(p)))


def parse_key(path, dialect_hint=None):
    stem = os.path.splitext(os.path.basename(path))[0]
    for d in DIALECTS:
        if d in stem:
            m = re.search(r'(\d+)', stem.replace(d, ''))
            if m:
                return '%s:%d' % (d, int(m.group(1)))
    if dialect_hint:
        m = re.fullmatch(r'\D*(\d+)\D*', stem)
        if m:
            return '%s:%d' % (dialect_hint, int(m.group(1)))
    return None


def to_mp3(src, dst):
    tmp = dst + '.tmp.mp3'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', src,
                    '-c:a', 'libmp3lame', '-b:a', '64k', '-ac', '1', '-ar', '44100', tmp], check=True)
    shutil.move(tmp, dst)


def install(folder):
    want = set(expected_keys())
    if not want:
        sys.exit('مفيش مقاطع في assets/audio — شغل --init الأول')
    found, skipped, bad = {}, [], []
    for dirpath, _dirnames, filenames in os.walk(folder):
        hint = None
        base = os.path.basename(dirpath)
        if base in CODES:
            hint = CODES[base]
        for f in sorted(filenames):
            if os.path.splitext(f)[1].lower() not in ('.mp3', '.wav', '.m4a', '.ogg', '.aac', '.opus'):
                continue
            full = os.path.join(dirpath, f)
            k = parse_key(full, hint)
            if k is None:
                bad.append(full)
                continue
            if k not in want:
                bad.append(full)
                continue
            if k in found:
                skipped.append((full, 'مكرر لـ ' + k))
                continue
            found[k] = full
    p = load_prov()
    done = 0
    for k, src in sorted(found.items()):
        d, i = k.split(':')
        dst = os.path.join(AUDIO, d, '%02d.mp3' % int(i))
        try:
            to_mp3(src, dst)
        except subprocess.CalledProcessError as e:
            print('فشل تحويل %s: %s' % (src, e))
            continue
        p[k] = {'source': 'lahajati', 'from': os.path.basename(src),
                'installed_at': datetime.datetime.now().isoformat(timespec='seconds')}
        done += 1
    save_prov(p)
    missing = sorted(want - set(found))
    print('اتركّب %d مقطع من لهجاتي' % done)
    print('ناقص %d:' % len(missing), ' '.join(missing[:40]) + (' ...' if len(missing) > 40 else ''))
    if bad:
        print('ملفات مش عارف أسميها (%d):' % len(bad))
        for b in bad[:15]:
            print('  ', b)
    if skipped:
        print('مكرر (%d):' % len(skipped))
        for s in skipped[:5]:
            print('  ', s)


def report():
    p = load_prov()
    keys = expected_keys()
    from collections import Counter
    c = Counter(p.get(k, {}).get('source', 'unknown') for k in keys)
    print('إجمالي المقاطع: %d' % len(keys))
    for s, n in c.most_common():
        print('  %-10s %d' % (s, n))
    left = [k for k in keys if p.get(k, {}).get('source') != 'lahajati']
    if left:
        print('لسه مش لهجاتي (%d):' % len(left), ' '.join(left[:40]) + (' ...' if len(left) > 40 else ''))
        return 1
    print('كل المقاطع من لهجاتي.')
    return 0


# ---- بنك الكلمات (assets/words/w-NNN.mp3) ----
WORDS_DIR = os.path.join(ROOT, 'assets', 'words')
WORDS_PROV = os.path.join(WORDS_DIR, 'PROVENANCE.json')


def word_keys():
    if not os.path.isdir(WORDS_DIR):
        return []
    return sorted(os.path.splitext(f)[0] for f in os.listdir(WORDS_DIR) if re.fullmatch(r'w-\d+\.mp3', f))


def _word_prov():
    return json.load(open(WORDS_PROV)) if os.path.exists(WORDS_PROV) else {}


def init_words():
    p = _word_prov()
    n = 0
    for k in word_keys():
        if k not in p:
            p[k] = {'source': 'edge-tts'}
            n += 1
    json.dump(p, open(WORDS_PROV, 'w'), ensure_ascii=False, indent=1, sort_keys=True)
    print('سجّلت %d كلمة كمصدر edge-tts، الإجمالي %d' % (n, len(p)))


def install_words(folder):
    want = set(word_keys())
    found = {}
    for dirpath, _d, files in os.walk(folder):
        for f in sorted(files):
            if os.path.splitext(f)[1].lower() not in ('.mp3', '.wav', '.m4a', '.ogg', '.aac', '.opus'):
                continue
            m = re.search(r'(w-\d+)', f)
            if not m:
                continue
            k = m.group(1)
            if k in want and k not in found:
                found[k] = os.path.join(dirpath, f)
    p = _word_prov()
    done = 0
    for k, src in sorted(found.items()):
        dst = os.path.join(WORDS_DIR, k + '.mp3')
        try:
            to_mp3(src, dst)
        except subprocess.CalledProcessError as e:
            print('فشل تحويل %s: %s' % (src, e))
            continue
        p[k] = {'source': 'lahajati', 'from': os.path.basename(src),
                'installed_at': datetime.datetime.now().isoformat(timespec='seconds')}
        done += 1
    json.dump(p, open(WORDS_PROV, 'w'), ensure_ascii=False, indent=1, sort_keys=True)
    missing = sorted(want - set(found))
    print('اتركّب %d كلمة من لهجاتي' % done)
    print('ناقص %d:' % len(missing), ' '.join(missing[:40]) + (' ...' if len(missing) > 40 else ''))


def report_words():
    p = _word_prov()
    keys = word_keys()
    from collections import Counter
    c = Counter(p.get(k, {}).get('source', 'unknown') for k in keys)
    print('إجمالي الكلمات: %d' % len(keys))
    for s, n in c.most_common():
        print('  %-10s %d' % (s, n))
    left = [k for k in keys if p.get(k, {}).get('source') != 'lahajati']
    if left:
        print('لسه مش لهجاتي (%d):' % len(left), ' '.join(left[:40]) + (' ...' if len(left) > 40 else ''))
        return 1
    print('كل الكلمات من لهجاتي.')
    return 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--init', action='store_true')
    ap.add_argument('--dir')
    ap.add_argument('--report', action='store_true')
    ap.add_argument('--init-words', action='store_true')
    ap.add_argument('--dir-words')
    ap.add_argument('--report-words', action='store_true')
    a = ap.parse_args()
    if a.init:
        init()
    elif a.dir:
        install(a.dir)
    elif a.report:
        sys.exit(report())
    elif a.init_words:
        init_words()
    elif a.dir_words:
        install_words(a.dir_words)
    elif a.report_words:
        sys.exit(report_words())
    else:
        ap.print_help()
