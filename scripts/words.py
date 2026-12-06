#!/usr/bin/env python3
"""Con Whisper, encuentra el instante exacto en que se dice cada palabra clave."""
import json
import pathlib
import re
import sys
import unicodedata

from faster_whisper import WhisperModel

ROOT = pathlib.Path(__file__).resolve().parent.parent
slug = sys.argv[1]
script = json.loads((ROOT / 'videos' / slug / 'script.json').read_text(encoding='utf-8'))
tl_path = ROOT / 'public' / slug / 'timeline.json'
tl = json.loads(tl_path.read_text(encoding='utf-8'))
lang = script.get('lang', 'es')
by_id = {s['id']: s for s in script['scenes']}
model = WhisperModel('small', device='cpu', compute_type='int8')


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', '', s)


for t in tl['scenes']:
    words = norm(by_id[t['id']]['key']).split()
    first = words[0] if words else ''
    segs, _ = model.transcribe(
        str(ROOT / 'work' / slug / 'audio' / (t['id'] + '.wav')), language=lang, word_timestamps=True
    )
    at = None
    for seg in segs:
        for w in seg.words or []:
            if first and first in norm(w.word):
                at = w.start
                break
        if at is not None:
            break
    if at is None:
        at = 0.3
        print(f'AVISO {t["id"]}: no encontré "{first}" en el audio; uso 0.3 s')
    t['keyAt'] = max(0, min(int(at * tl['fps']) - 2, t['frames'] - 10))

tl_path.write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding='utf-8')
print('Marcas por palabra listas.')
