# Robo-Papagei: Vorschau-GIFs aus den Bögen (render.cjs robo-parrot … 4 und robo-parrot-szene.cjs), dazu ein Übersichtsbild.
# python robo-parrot-gifs.py   (im Ordner stil-tests; vorher robo-parrot-anim.sh)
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


names = {'idle': 'sitzen', 'idleBack': 'sitzen-hinten', 'hover': 'schweben', 'hoverBack': 'schweben-hinten', 'lift': 'abheben-landen',
         'chatter': 'plappern', 'joy': 'freude', 'doze': 'doesen', 'scan': 'rundflug-umschauen'}
overview = []
for kind, de in names.items():
    fr = [on_sand(c) for c in cells(f'robo-parrot-{kind}', 4)]
    if kind == 'lift':                      # Abheben, kurz schweben, Landen (rückwärts)
        hov = [on_sand(c) for c in cells('robo-parrot-hover', 4)]
        fr = [fr[0]] * 10 + fr + hov + fr[::-1] + [fr[0]] * 10
    save_gif(fr, f'{d}/robo-papagei-{de}-gross.gif', 70)
    overview.append((de, [fr[i * len(fr) // 6] for i in range(6)]))

# Übersicht: je Bewegung eine Reihe mit 6 Bildern
w, h = overview[0][1][0].size
ov = Image.new('RGBA', (w * 6, h * len(overview)), SAND)
for r, (_, frs) in enumerate(overview):
    for c, f in enumerate(frs):
        ov.alpha_composite(f, (c * w, r * h))
ov.convert('RGB').save(f'{d}/robo-papagei-bewegungen.png')

for name, de in [('robo-szene-schulter', 'robo-papagei-schulter-szene'), ('robo-szene-laufen', 'robo-papagei-laufen-szene')]:
    fr = cells(name)
    save_gif(fr, f'{d}/{de}.gif', 70 if 'schulter' in name else 40)
    sel = [fr[i * len(fr) // 8] for i in range(8)]
    sw, shh = sel[0].size
    strip = Image.new('RGBA', (sw * 4, shh * 2))
    for i, f in enumerate(sel):
        strip.alpha_composite(f, ((i % 4) * sw, (i // 4) * shh))
    strip.convert('RGB').save(f'{d}/{de}-bilder.png')
print('ok')
