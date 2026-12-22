#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يطبّق تعديلات نصوص اللهجات من patches/dialect-rewrites-2026-12-18.json.

شغّله فقط عندما يكون الصوت المطابق جاهزًا: النص والصوت لازم ينزلوا مع بعض.
  python3 patches/apply-dialect-rewrites.py
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'patches', 'dialect-rewrites-2026-12-18.json')
SRC = os.path.join(ROOT, 'src', 'data', 'dialects.ts')

rows = json.load(open(DATA))
s = open(SRC).read()
applied = skipped = 0
for r in rows:
    block = 'CARD_TEXTS' if r['kind'] == 'card' else 'QUICK_TEXTS'
    end = 'QUICK_TEXTS' if r['kind'] == 'card' else 'RATE_TEST_TEXT'
    i = s.index('export const ' + block)
    j = s.index('export const ' + end)
    seg = s[i:j]
    k = seg.index("'%s': [" % r['dialect'])
    e = seg.index('  ],', k)
    body = seg[k:e]
    if "'%s'" % r['after'] in body:
        skipped += 1
        continue
    if "'%s'" % r['before'] not in body:
        print('not found:', r['dialect'], r['index'], r['before'])
        sys.exit(1)
    body = body.replace("'%s'" % r['before'], "'%s'" % r['after'], 1)
    s = s[:i + k] + body + s[i + e:]
    applied += 1
open(SRC, 'w').write(s)
print('applied %d, already applied %d' % (applied, skipped))
