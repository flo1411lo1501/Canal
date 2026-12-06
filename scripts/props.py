#!/usr/bin/env python3
"""Arma los archivos que lee Remotion: video, Shorts, miniatura y texto para publicar."""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
slug = sys.argv[1]
script = json.loads((ROOT / 'videos' / slug / 'script.json').read_text(encoding='utf-8'))
pub = ROOT / 'public' / slug
tl = json.loads((pub / 'timeline.json').read_text(encoding='utf-8'))


def dump(name, obj):
    (pub / name).write_text(json.dumps(obj, ensure_ascii=False), encoding='utf-8')


dump('props.json', {'slug': slug, 'script': script, 'timeline': tl})
dump('thumb.json', {'package': script['package']})

ids = [s['id'] for s in tl['scenes']]
errs = []
for k, sh in enumerate(script.get('shorts', []), 1):
    i, j = ids.index(sh['from']), ids.index(sh['to'])
    frames = tl['scenes'][j]['start'] + tl['scenes'][j]['frames'] - tl['scenes'][i]['start']
    sec = frames / tl['fps']
    if sec > 59:
        errs.append(f'short {k}: dura {sec:.0f} s (máximo 59)')
    dump(
        f'short_{k}.json',
        {
            'slug': slug,
            'script': script,
            'timeline': tl,
            'fromId': sh['from'],
            'toId': sh['to'],
            'caption': sh.get('caption', ''),
        },
    )

p = script['package']
fuentes = '\n'.join('- ' + f for f in script.get('fuentes', []))
(pub / 'publicar.txt').write_text(
    f"TITULO\n{p['title']}\n\nDESCRIPCION\n{p.get('description', '')}\n\nETIQUETAS\n{', '.join(p.get('tags', []))}\n\nFUENTES\n{fuentes}\n",
    encoding='utf-8',
)
if errs:
    print('\n'.join(errs))
    sys.exit(1)
print('Props listos.')
