# Baut alle Vorschau-GIFs aus den gerenderten Bögen (render-all.sh) und den Wind-Hintergründen (wind-*.png).
# python anim-gifs.py <arbeitsordner> <zielordner>
import sys, os, json
from PIL import Image, ImageOps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gifsave import save_gif

d, out = sys.argv[1], sys.argv[2]
SAND = (234, 213, 170, 255)
MS = 70        # Ruhe
MS_WALK = 40   # Laufen: flotter Takt (12 Bilder ≈ 0,5 s pro Doppelschritt)


def frames_of(name, scale):
    m = json.load(open(f'{d}/{name}-meta.json'))
    sheet = Image.open(f'{d}/{name}-{scale}.png').convert('RGBA')
    cw, ch = m['CW'] * scale, m['CH'] * scale
    cells = [sheet.crop(((i % m['COLS']) * cw, (i // m['COLS']) * ch, (i % m['COLS'] + 1) * cw, (i // m['COLS'] + 1) * ch)) for i in range(m['N'])]
    return cells, m


# 1) große GIFs auf Sand
for name, fname in [('dodo-walk', 'dodo-laufen-gross'), ('dodo-idle', 'dodo-ruhe-gross'),
                    ('girl-walk', 'forscherin-laufen-gross'), ('girl-idle', 'forscherin-ruhe-gross'),
                    ('dodo-walkBack', 'dodo-hinten-laufen-gross'), ('dodo-idleBack', 'dodo-hinten-ruhe-gross'),
                    ('girl-walkBack', 'forscherin-hinten-laufen-gross'), ('girl-idleBack', 'forscherin-hinten-ruhe-gross')]:
    cells, m = frames_of(name, 4)
    fr = []
    for c in cells:
        bg = Image.new('RGBA', c.size, SAND)
        bg.alpha_composite(c)
        fr.append(bg)
    save_gif(fr, f'{out}/{fname}.gif', MS_WALK if 'walk' in name else MS)

winds = [Image.open(f'{d}/wind-{i}.png').convert('RGBA') for i in range(24)]


def place(img, cell, m, x, y, mirror=False):
    if mirror:
        cell = ImageOps.mirror(cell)
        fx = m['CW'] * 2 - m['FX'] * 2
    else:
        fx = m['FX'] * 2
    sx, sy = (x + 320) * 2, (y - 48) * 2
    img.alpha_composite(cell, (int(round(sx - fx)), int(round(sy - m['FY'] * 2))))


# 2) Ruhe in der Szene: Forscherin und Dodo stehen beisammen, Palmen im Wind
gi, gm = frames_of('girl-idle', 2)
di, dmm = frames_of('dodo-idle', 2)
fr = []
for k in range(96):
    img = winds[(k // 2) % 24].copy()
    place(img, gi[k % gm['N']], gm, -125, 288)
    place(img, di[(k + 20) % dmm['N']], dmm, -75, 300)
    fr.append(img.crop((60, 200, 620, 720)))
save_gif(fr, f'{out}/ruhe-szene.gif', MS)

# 3) Laufen in der Szene: Forscherin läuft nach unten rechts, Dodo (gespiegelt) folgt
gw, gwm = frames_of('girl-walk', 2)
dw, dwm = frames_of('dodo-walk', 2)
step = gwm['TRAVEL'] / gwm['N']
ratio = step / (dwm['TRAVEL'] / dwm['N'])     # Dodo trippelt schneller, damit er mithält
vx, vy = step, step * 0.5
gx, gy, ox, oy = -190.0, 255.0, -224.0, 238.0
fr = []
for k in range(72):
    img = winds[(k // 3) % 24].copy()
    sprites = [(gy, gw[k % gwm['N']], gwm, gx, gy, False), (oy, dw[int(k * ratio + 3) % dwm['N']], dwm, ox, oy, True)]
    for _, cell, m, x, y, mir in sorted(sprites, key=lambda s: s[0]):
        place(img, cell, m, x, y, mir)
    fr.append(img.crop((60, 40, 760, 720)))
    gx += vx; gy += vy; ox += vx; oy += vy
save_gif(fr, f'{out}/forscherin-mit-dodo-szene.gif', MS_WALK)
fr[30].convert('RGB').save(f'{d}/check-walk.png')
print('ok')

# 4) Runde über alle vier Richtungen: Forscherin läuft ein Quadrat, der Dodo folgt auf ihrer Spur
gb, gbm = frames_of('girl-walkBack', 2)
db, dbm = frames_of('dodo-walkBack', 2)
SIDE = 24
step_g = gwm['TRAVEL'] / gwm['N']
step_d = dwm['TRAVEL'] / dwm['N']
# Richtung: (Bewegung, Forscherin-Bilder, gespiegelt?, Dodo-Bilder, gespiegelt?)
SIDES = [((1, 0.5), gw, gwm, False, dw, dwm, True),     # nach unten rechts
         ((1, -0.5), gb, gbm, True, db, dbm, False),    # nach oben rechts
         ((-1, -0.5), gb, gbm, False, db, dbm, True),   # nach oben links
         ((-1, 0.5), gw, gwm, True, dw, dwm, False)]    # nach unten links
TOTAL = SIDE * 4
start = (-175.0, 280.0)


def path(t):
    t %= TOTAL
    x, y = start
    for i in range(4):
        n = min(SIDE, t - i * SIDE)
        if n <= 0:
            break
        x += SIDES[i][0][0] * step_g * n
        y += SIDES[i][0][1] * step_g * n
    return x, y, SIDES[min(3, int(t // SIDE))]


LAG = 17
fr = []
for k in range(TOTAL):
    img = winds[(k // 4) % 24].copy()
    gx_, gy_, gs = path(k)
    ox_, oy_, ds = path(k - LAG)
    di = int(k * step_g / step_d)
    sprites = [(gy_, gs[1][k % gs[2]['N']], gs[2], gx_, gy_, gs[3]),
               (oy_, ds[4][di % ds[5]['N']], ds[5], ox_, oy_, ds[6])]
    for _, cell, m, x, y, mir in sorted(sprites, key=lambda s: s[0]):
        place(img, cell, m, x, y, mir)
    fr.append(img.crop((170, 140, 650, 580)))
save_gif(fr, f'{out}/runde-alle-richtungen.gif', MS_WALK)
for i, k in enumerate([8, 32, 56, 80]):
    fr[k].convert('RGB').save(f'{d}/runde-{i}.png')
print('runde ok')
