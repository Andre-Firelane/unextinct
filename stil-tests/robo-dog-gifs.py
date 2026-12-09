# Robo-Hund: Vorschau-GIFs aus den Bögen (render.cjs robo-dog … 4), dazu ein Übersichtsbild.
# python robo-parrot-gifs.py   (im Ordner stil-tests; vorher robo-dog-anim.sh)
import json, os
from PIL import Image
from gifsave import save_gif

SAND = (234, 213, 170, 255)
d = os.path.dirname(os.path.abspath(__file__))


def cells(name, scale=None):
    m = json.load(open(f'{d}/{name}-meta.json'))
    sheet = Image.open(f'{d}/{name}-{scale}.png' if scale else f'{d}/{name}.png').convert('RGBA')
    cw, ch = (m['CW'] * scale, m['CH'] * scale) if scale else (m['CW'], m['CH'])
    return [sheet.crop(((i % m['COLS']) * cw, (i // m['COLS']) * ch, (i % m['COLS'] + 1) * cw, (i // m['COLS'] + 1) * ch)) for i in range(m['N'])]


def on_sand(c):
    bg = Image.new('RGBA', c.size, SAND)
    bg.alpha_composite(c)
    return bg


names = {'idle': 'stehen', 'walk': 'laufen', 'trot': 'traben', 'sniff': 'spuernase', 'dig': 'buddeln', 'joy': 'freude',
         'doze': 'doesen', 'idleBack': 'stehen-hinten', 'walkBack': 'laufen-hinten'}
overview = []
for kind, de in names.items():
    fr = [on_sand(c) for c in cells(f'robo-dog-{kind}', 4)]
    reps = max(1, 48 // len(fr))
    save_gif(fr * reps, f'{d}/robo-hund-{de}-gross.gif', 50 if kind in ('walk', 'trot', 'walkBack') else 70)
    overview.append((de, [fr[i * len(fr) // 6] for i in range(6)]))

w, h = overview[0][1][0].size
ov = Image.new('RGBA', (w * 6, h * len(overview)), SAND)
for r, (_, frs) in enumerate(overview):
    for c, f in enumerate(frs):
        ov.alpha_composite(f, (c * w, r * h))
ov.convert('RGB').save(f'{d}/robo-hund-bewegungen.png')
print('ok')
