#!/usr/bin/env python3
"""Valida el guion y la marca ANTES de gastar minutos en audio y render."""
import json
import pathlib
import re
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOK = json.loads((ROOT / 'brand/tokens.json').read_text(encoding='utf-8'))
LAYOUTS = {'row', 'flow'}
CAMERAS = {'zoom', 'panL', 'panR', 'panUp'}
SFX = {'none', 'whoosh', 'pop', 'hit'}
TONES = {'neutral', 'alert', 'mech'}
PARTS = ('hook', 'body', 'bridge')
GREETINGS = ('hola', 'bienvenid', 'suscrib', 'antes de empezar', 'en este video', 'hello', 'welcome', 'subscribe')


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def components():
    src = (ROOT / 'brand/components.jsx').read_text(encoding='utf-8')
    return set(re.findall(r'export const ([A-Z]\w*) =', src)) - {'COMPONENTS'}


def lint_brand(errors):
    allowed = {v.lower() for v in TOK['colors'].values()}
    files = [ROOT / 'brand/components.jsx'] + sorted((ROOT / 'src').glob('*.jsx'))
    for p in files:
        t = p.read_text(encoding='utf-8')
        for h in re.findall(r'#[0-9a-fA-F]{3,8}\b', t):
            if h.lower() not in allowed:
                errors.append(f'{p.name}: color {h} fuera de la paleta')
        if p.name == 'components.jsx' and '<text' in t:
            errors.append('components.jsx: hay texto dentro de una ilustración (el texto va por "key")')


def main(path):
    errors, warns = [], []
    lint_brand(errors)
    s = json.loads(pathlib.Path(path).read_text(encoding='utf-8'))
    demo = bool(s.get('demo'))
    comps = components()

    pkg = s.get('package', {})
    title = pkg.get('title', '')
    if not title or len(title) >= 55:
        errors.append(f'título vacío o de 55+ caracteres ({len(title)})')
    th = pkg.get('thumbnail', {})
    if not 2 <= len(th.get('words', '').split()) <= 3:
        errors.append('miniatura: "words" debe tener 2 o 3 palabras')
    if not 1 <= len(th.get('items', [])) <= 3:
        errors.append('miniatura: "items" debe tener de 1 a 3 elementos')
    for it in th.get('items', []):
        if it.get('c') not in comps:
            errors.append(f'miniatura: componente inexistente {it.get("c")}')
    if s.get('music') is not None and not isinstance(s.get('music'), str):
        errors.append('"music" debe ser null o un nombre de archivo')

    scenes = s.get('scenes', [])
    if not scenes:
        errors.append('el guion no tiene escenas')
    ids, prev, sigs = [], None, {}
    words_by_part = {p: 0 for p in PARTS}
    cuts = 0
    for i, sc in enumerate(scenes):
        sid = sc.get('id', f'#{i}')
        if sid in ids:
            errors.append(f'{sid}: id repetido')
        ids.append(sid)
        text = sc.get('text', '')
        n = len(text.split())
        if not 6 <= n <= 18:
            errors.append(f'{sid}: {n} palabras (tienen que ser entre 6 y 18)')
        part = sc.get('part')
        if part not in PARTS:
            errors.append(f'{sid}: "part" debe ser hook, body o bridge')
        else:
            words_by_part[part] += n
        if part == 'hook' and any(norm(g) in norm(text) for g in GREETINGS):
            errors.append(f'{sid}: el gancho no puede saludar ni pedir suscripción')
        items = sc.get('items', [])
        if not 1 <= len(items) <= 3:
            errors.append(f'{sid}: "items" debe tener de 1 a 3 elementos')
        for it in items:
            if it.get('c') not in comps:
                errors.append(f'{sid}: componente inexistente "{it.get("c")}"')
            if it.get('tone', 'neutral') not in TONES:
                errors.append(f'{sid}: tone inválido en un item')
        if sc.get('layout', 'row') not in LAYOUTS:
            errors.append(f'{sid}: layout inválido')
        if sc.get('camera', 'zoom') not in CAMERAS:
            errors.append(f'{sid}: camera inválida')
        if sc.get('sfx', 'none') not in SFX:
            errors.append(f'{sid}: sfx inválido')
        key = sc.get('key', '')
        if not key or norm(key) not in norm(text):
            errors.append(f'{sid}: "key" tiene que aparecer tal cual en el texto')
        if sc.get('music_cut'):
            cuts += 1
        sig = (sc.get('layout', 'row'), tuple(it.get('c') for it in items))
        if sig == prev:
            warns.append(f'{sid}: repite la composición de la escena anterior')
        sigs[sig] = sigs.get(sig, 0) + 1
        prev = sig

    if cuts > 1:
        errors.append('solo una escena puede llevar music_cut')
    if not demo:
        if not 30 <= words_by_part['hook'] <= 60:
            errors.append(f'gancho: {words_by_part["hook"]} palabras (apuntá a 30-60, unos 15-20 s)')
        if not 25 <= words_by_part['bridge'] <= 60:
            errors.append(f'cierre puente: {words_by_part["bridge"]} palabras (apuntá a 25-60, unos 15 s)')
        for sig, n in sigs.items():
            if n > 4:
                warns.append(f'la composición {sig} se usa {n} veces: variá los layouts y componentes')
    for k, sh in enumerate(s.get('shorts', []), 1):
        if sh.get('from') not in ids or sh.get('to') not in ids:
            errors.append(f'short {k}: "from"/"to" tienen que ser ids de escenas')
        elif ids.index(sh['from']) > ids.index(sh['to']):
            errors.append(f'short {k}: "from" va después de "to"')

    for w in warns:
        print('AVISO:', w)
    if errors:
        print('\nERRORES (corregí el guion y volvé a correr):')
        for e in errors:
            print(' -', e)
        sys.exit(1)
    print(f'OK: {len(scenes)} escenas validadas.')


if __name__ == '__main__':
    main(sys.argv[1])
