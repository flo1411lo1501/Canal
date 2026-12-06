#!/usr/bin/env python3
"""Saca un cuadro por escena del preview y arma hojas de contactos para que Claude las revise."""
import json
import pathlib
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
slug = sys.argv[1]
tl = json.loads((ROOT / 'public' / slug / 'timeline.json').read_text(encoding='utf-8'))
preview = ROOT / 'out' / 'preview.mp4'
q = ROOT / 'qa' / slug
q.mkdir(parents=True, exist_ok=True)

try:
    font = ImageFont.load_default(size=28)
except TypeError:
    font = ImageFont.load_default()

tiles = []
for t in tl['scenes']:
    sec = (t['start'] + t['frames'] // 2) / tl['fps']
    png = q / (t['id'] + '.png')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{sec:.3f}', '-i', str(preview),
         '-frames:v', '1', '-vf', 'scale=640:-1', str(png)],
        check=True,
    )
    tiles.append((t['id'], png))

for n in range(0, len(tiles), 12):
    sheet = Image.new('RGB', (3 * 640, 4 * 360), (15, 23, 42))
    d = ImageDraw.Draw(sheet)
    for k, (sid, png) in enumerate(tiles[n:n + 12]):
        x, y = (k % 3) * 640, (k // 3) * 360
        sheet.paste(Image.open(png), (x, y))
        d.text((x + 10, y + 8), sid, fill=(255, 255, 255), font=font)
    sheet.save(q / f'hoja_{n // 12 + 1:02d}.png')

for _, png in tiles:
    png.unlink()
print('Hojas de contactos listas en', q)
