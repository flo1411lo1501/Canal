#!/usr/bin/env python3
"""Genera la voz escena por escena con Kokoro y arma la línea de tiempo exacta."""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf
from kokoro import KPipeline

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOK = json.loads((ROOT / 'brand/tokens.json').read_text(encoding='utf-8'))
SR = 24000
FPS = TOK['fps']
SPF = SR // FPS  # 800 muestras por fotograma: cada escena dura un número entero de fotogramas

slug = sys.argv[1]
script = json.loads((ROOT / 'videos' / slug / 'script.json').read_text(encoding='utf-8'))
lang = script.get('lang', 'es')
pipe = KPipeline(lang_code={'es': 'e', 'en': 'a'}[lang])
voice = script.get('voice') or TOK['voices'][lang]
speed = float(script.get('speed', 1.0))

pub = ROOT / 'public' / slug
work = ROOT / 'work' / slug / 'audio'
pub.mkdir(parents=True, exist_ok=True)
work.mkdir(parents=True, exist_ok=True)


def trim(a, thr=0.01, pad=int(0.03 * SR)):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    return a[max(0, idx[0] - pad): idx[-1] + pad]


timeline, chunks, start, too_long = [], [], 0, []
for sc in script['scenes']:
    parts = []
    for r in pipe(sc['text'], voice=voice, speed=speed):
        a = r.audio if hasattr(r, 'audio') else r[2]
        a = a.detach().cpu().numpy() if hasattr(a, 'detach') else np.asarray(a)
        parts.append(a.astype(np.float32))
    a = trim(np.concatenate(parts))
    sec = len(a) / SR
    if sec > TOK['audio']['max_scene_s']:
        too_long.append(f"{sc['id']}: {sec:.1f} s")
    # pausa fija entre escenas (no hay silencios que recortar después)
    a = np.concatenate([a, np.zeros(int(TOK['audio']['gap_s'] * SR), dtype=np.float32)])
    frames = -(-len(a) // SPF)
    a = np.pad(a, (0, frames * SPF - len(a)))
    sf.write(work / (sc['id'] + '.wav'), a, SR)
    chunks.append(a)
    timeline.append({'id': sc['id'], 'start': start, 'frames': frames, 'sec': round(sec, 2)})
    start += frames

sf.write(pub / 'voice.wav', np.concatenate(chunks), SR)
(pub / 'timeline.json').write_text(
    json.dumps({'fps': FPS, 'total_frames': start, 'scenes': timeline}, ensure_ascii=False, indent=1),
    encoding='utf-8',
)
print(f'Duración total: {start / FPS / 60:.2f} min en {len(timeline)} escenas')
if too_long:
    print('ESCENAS DEMASIADO LARGAS (acortá el texto de estas escenas):')
    print('\n'.join(too_long))
    sys.exit(1)
