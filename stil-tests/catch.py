# Fang-Szene mit zwei Dodos: Aufzug steht unten, sie steigt aus, nimmt beim ersten Dodo den Ruf auf
# (Aufnahme-Ritual), fängt ihn, fängt den zweiten ohne Ritual, und fährt mit beiden hoch.
# python catch.py <arbeitsordner> <zielordner>
import sys, os, json, math
from PIL import Image, ImageOps, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gifsave import save_gif

d, out = sys.argv[1], sys.argv[2]
MS = 40


def sheet(name, scale=2):
    m = json.load(open(f'{d}/{name}-meta.json'))
    im = Image.open(f'{d}/{name}-{scale}.png').convert('RGBA')
    cw, ch = m['CW'] * scale, m['CH'] * scale
    cells = [im.crop(((i % m['COLS']) * cw, (i // m['COLS']) * ch, (i % m['COLS'] + 1) * cw, (i // m['COLS'] + 1) * ch)) for i in range(m['N'])]
    return cells, m


S = {n: sheet(n) for n in ['girl-walk', 'girl-walkBack', 'girl-idle', 'girl-listen', 'girl-reach',
                           'dodo-walk', 'dodo-walkBack', 'dodo-idle', 'dodo-idleBack', 'dodo-call', 'dodo-joy',
                           'fx-arcsBlue', 'fx-arcsTeal', 'fx-rings', 'fx-noteBlue', 'fx-noteTeal', 'fx-progress',
                           'fx-liftBack', 'fx-liftFront', 'fx-liftShadow']}
winds = [Image.open(f'{d}/wind-catch-{i}.png').convert('RGBA') for i in range(24)]


def place(img, name, idx, x, y, mirror=False, alpha=1.0):
    cells, m = S[name]
    cell = cells[idx % m['N']]
    if mirror:
        cell = ImageOps.mirror(cell)
        fx = m['CW'] * 2 - m['FX'] * 2
    else:
        fx = m['FX'] * 2
    if alpha < 1:
        cell = cell.copy()
        cell.putalpha(cell.getchannel('A').point(lambda a: int(a * alpha)))
    sx, sy = (x + 320) * 2, (y - 48) * 2
    img.alpha_composite(cell, (int(round(sx - fx)), int(round(sy - m['FY'] * 2))))


ease_in = lambda t: t ** 2.2
step_g = S['girl-walk'][1]['TRAVEL'] / 12
step_d = S['dodo-walk'][1]['TRAVEL'] / 12
dist = lambda a, b: math.hypot(b[0] - a[0], b[1] - a[1])
lerp = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)

LIFT = (22.0, 345.0)
G_LIFT = (58.0, 350.0)         # ihr Platz auf der Plattform
G1 = (-80.0, 300.0)            # vor Dodo 1
G2 = (12.0, 300.0)             # vor Dodo 2
G_END = (-8.0, 350.0)           # ihr Platz auf der Plattform am Ende

# ---- Ablauf der Forscherin als Abschnitte ----
segs = []
def walk(a, b): segs.append(('walk', max(1, int(dist(a, b) / step_g)), (a, b)))
def stay(kind, n, mirror): segs.append((kind, n, mirror))

walk(G_LIFT, G1)                           # 0 aussteigen, hin zu Dodo 1 (nach oben links)
stay('girl-idle', 10, True)                # 1
stay('girl-listen', 96, True)              # 2 Aufnahme-Ritual
stay('girl-idle', 22, True)                # 3 Note "Ruf gespeichert"
stay('girl-reach', 24, True)               # 4 Ruf abspielen für Dodo 1
stay('girl-idle', 16, True)                # 5
walk(G1, G2)                               # 6 Dodo 1 folgt
stay('girl-idle', 6, True)                 # 7 dreht sich zu Dodo 2 (links unter ihr)
stay('girl-reach', 24, True)               # 8 Dodo 2: ohne Ritual, direkt abspielen
stay('girl-idle', 20, True)                # 9
walk(G2, (52.0, 320.0))                    # 10 Schlenker: nach unten rechts ...
walk((52.0, 320.0), (92.0, 300.0))         # 11 ... nach oben rechts ...
walk((92.0, 300.0), G_END)                 # 12 ... und im Bogen von hinten auf den Aufzug
stay('girl-idle', 400, False)              # 13

marks, girl = [], []
k = 0
pos = G_LIFT
for kind, n, data in segs:
    marks.append(k)
    for i in range(n):
        if kind == 'walk':
            a, b = data
            pos = lerp(a, b, (i + 1) / n)
            dx, dy = b[0] - a[0], b[1] - a[1]
            back = dy < 0
            girl.append((pos, 'girl-walkBack' if back else 'girl-walk', i, (dx > 0) if back else (dx < 0)))
        else:
            girl.append((pos, kind, i, data))
    k += n
T_REC, T_NOTE, T_REACH1, T_WALK2, T_REACH2, T_WALK3, END_WALK = marks[2], marks[3], marks[4], marks[6], marks[8], marks[10], marks[13]

CALLS = [T_REC + 4, T_REC + 36, T_REC + 68]
J1 = T_REACH1 + 14
J2 = T_REACH2 + 14

dodos = [
    dict(start=(-152.0, 302.0), mirror=True, calls=CALLS, joy=J1, follow=J1 + 24, keep=50.0, spot=(54.0, 360.0)),
    dict(start=(-44.0, 342.0), mirror=True, calls=[], joy=J2, follow=J2 + 24, keep=50.0, spot=(36.0, 332.0)),
]

# ---- Folgen simulieren: Schlange, jedes Tier folgt der Spur seines Vordermanns ----
GAP = 54.0


def trail_point(trail, back):
    rest = back
    for i in range(len(trail) - 1, 0, -1):
        a, b = trail[i], trail[i - 1]
        seg = dist(a, b)
        if seg >= rest:
            return lerp(a, b, rest / seg) if seg else a
        rest -= seg
    return trail[0]


def order(dd, k):
    """Reihenfolge in der Schlange: der zuletzt gefangene Dodo steht vor ihr und reiht sich direkt hinter ihr ein."""
    active = [x for x in dodos if k >= x['follow']]
    active.sort(key=lambda x: -x['follow'])
    return active.index(dd) if dd in active else None


girl_trail = [G_LIFT]
for dd in dodos:
    dd['pos'] = list(dd['start']); dd['last'] = (1 if dd['mirror'] else -1, 0.3); dd['acc'] = 0.0
    dd['track'] = []; dd['trail'] = [tuple(dd['start'])]
for k in range(len(girl)):
    g = girl[k][0]
    if dist(g, girl_trail[-1]) > 0.5:
        girl_trail.append(g)
    active = sorted([x for x in dodos if k >= x['follow']], key=lambda x: -x['follow'])
    lead_trail = girl_trail
    for dd in dodos:
        dd['moving'] = False
    for dd in active:
        tgt = dd['spot'] if k >= END_WALK - 6 else trail_point(lead_trail, GAP)
        dx, dy = tgt[0] - dd['pos'][0], tgt[1] - dd['pos'][1]
        dl = math.hypot(dx, dy)
        if dl > 0.4:
            v = min(dl, step_g * 1.3)
            dd['pos'][0] += dx / dl * v; dd['pos'][1] += dy / dl * v
            dd['acc'] += v / step_d
            if v > 0.3:
                dd['last'] = (dx, dy); dd['moving'] = True
        if dist(tuple(dd['pos']), dd['trail'][-1]) > 0.5:
            dd['trail'].append(tuple(dd['pos']))
        lead_trail = dd['trail']
    for dd in dodos:
        dd['track'].append((tuple(dd['pos']), dd['moving'], dd['last'], dd['acc']))

arrive = max(max((k for k, t in enumerate(dd['track']) if t[1]), default=0) for dd in dodos)
U0 = max(END_WALK, arrive) + 18
U1 = U0 + 54
TOTAL = U1 + 14


def lift_h(k):
    return 0.0 if k < U0 else -380 * ease_in(min(1, (k - U0) / (U1 - U0)))


def antenna(name, mirror):
    if name == 'girl-walkBack':
        return (-26.4 if mirror else 26.4, -91)
    return (31.5 if mirror else -31.5, -93)


def dodo_head(name, mirror):
    if 'Back' in name:
        return (-11 if mirror else 11, -54)
    return (10 if mirror else -10, -52)


CROP = (110, 184, 900, 674)
OX, OY = (CROP[0] / 2 - 320), (CROP[1] / 2 + 48)


def draw_links(img, links, k):
    SS = 4
    w, h = img.size
    layer = Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0))
    dr = ImageDraw.Draw(layer)

    def dot(x, y, r, a):
        px, py = (x - OX) * 2 * SS, (y - OY) * 2 * SS
        rr = r * 2 * SS
        dr.ellipse((px - rr, py - rr, px + rr, py + rr), fill=(46, 124, 116, int(a)))

    for kind, a, b, strength in links:
        if strength <= 0:
            continue
        if kind == 'band':                      # kurzer, deutlicher Bogen im Fang-Moment
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12
            n = max(3, int((dist(a, b) + 1) / 7))
            ph = (k * 0.2) % 1
            for i in range(n):
                t = (i + ph) / n
                x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mx + t * t * b[0]
                y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * my + t * t * b[1]
                dot(x, y, 1.2 * (0.75 + 0.5 * math.sin(math.pi * t)), 200 * strength)
        else:                                    # dezente Kette: drei kleine Punkte am Boden, wandern langsam
            ph = (k * 0.035) % 1
            for i in range(3):
                t = 0.2 + 0.6 * ((i / 3 + ph) % 1)
                x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                fadeend = math.sin(math.pi * (t - 0.2) / 0.6)
                dot(x, y, 0.95, 120 * strength * fadeend)
    img.alpha_composite(layer.resize((w, h), Image.LANCZOS))


frames = []
for k in range(TOTAL):
    img = winds[(k // 4) % 24].copy()
    H = lift_h(k)
    rising = k >= U0
    lh = H if rising else 0.0
    if H > -330:
        place(img, 'fx-liftShadow', 0, LIFT[0], LIFT[1], alpha=max(0.0, 1 + H / 330))
    place(img, 'fx-liftBack', 0, LIFT[0], LIFT[1] + H)

    gp, gname, gi, gm = girl[min(k, len(girl) - 1)]
    gpos = (gp[0], gp[1] + lh)
    actors = [(gpos[1], gname, gi, gpos, gm)]
    dstate = []
    for j, dd in enumerate(dodos):
        pos, moving, last, acc = dd['track'][min(k, len(dd['track']) - 1)]
        ci = next((k - c for c in dd['calls'] if 0 <= k - c < 24), None)
        if ci is not None:
            nm, idx, mir = 'dodo-call', ci, dd['mirror']
        elif dd['joy'] <= k < dd['joy'] + 24:
            nm, idx, mir = 'dodo-joy', k - dd['joy'], dd['mirror']
        elif moving:
            back = last[1] < 0
            nm, mir, idx = ('dodo-walkBack' if back else 'dodo-walk'), ((last[0] < 0) if back else (last[0] > 0)), int(acc)
        elif k < dd['follow']:
            nm, idx, mir = 'dodo-idle', k + 17 * j, dd['mirror']
        else:
            back = last[1] < 0
            nm, idx, mir = ('dodo-idleBack' if back else 'dodo-idle'), k + 17 * j, ((last[0] < 0) if back else (last[0] > 0))
        p = (pos[0], pos[1] + lh)
        actors.append((p[1], nm, idx, p, mir))
        dstate.append((dd, p, nm, mir, ci))
    for _, nm, idx, p, mir in sorted(actors, key=lambda s: s[0]):
        place(img, nm, idx, p[0], p[1], mir)
    place(img, 'fx-liftFront', 0, LIFT[0], LIFT[1] + H)

    # ---- Effekte ----
    ax, ay = antenna(gname, gm)
    ant = (gpos[0] + ax, gpos[1] + ay)
    links = []
    for dd, p, nm, mir, ci in dstate:
        sgn = 1 if dd['mirror'] else -1
        if ci is not None and 3 <= ci < 21:
            place(img, 'fx-arcsBlue', ci - 3, p[0] + 30 * sgn, p[1] - 50, mirror=dd['mirror'])
        if dd['joy'] + 3 <= k < dd['joy'] + 19:
            place(img, 'fx-arcsTeal', k - dd['joy'] - 3, p[0] + 30 * sgn, p[1] - 50, mirror=dd['mirror'])
        if dd['joy'] + 6 <= k < dd['joy'] + 30:
            place(img, 'fx-noteTeal', k - dd['joy'] - 6, p[0] + 4 * sgn, p[1] - 74)
        t0 = k - dd['joy'] - 12                   # Verbindungs-Moment: Band Antenne -> Tier, wird gleich wieder schwach
        if 0 <= t0 < 30:
            st = min(1.0, t0 / 6) * (1 - max(0, t0 - 10) / 20)
            hx, hy = dodo_head(nm, mir)
            links.append(('band', ant, (p[0] + hx, p[1] + hy), st))
    # dezente Kette am Boden entlang der Schlange: sie -> 1. Tier -> 2. Tier ...
    chain = [gpos] + [p for dd, p, nm, mir, ci in sorted([x for x in dstate if k >= x[0]['follow']], key=lambda s: order(s[0], k))]
    fade = 1.0 if not rising else max(0.0, 1 - (k - U0) / 16)
    for a, b in zip(chain, chain[1:]):
        st = fade * min(1.0, (k - max(dd['follow'] for dd in dodos if k >= dd['follow'])) / 10 + 0.0) if False else fade
        links.append(('chain', (a[0], a[1] - 2), (b[0], b[1] - 2), st))
    if T_REC <= k < T_NOTE + 8:
        p1 = dstate[0][1]
        done = sum(1 for c in CALLS if k >= c + 20)
        part = next(((k - c) / 20 for c in CALLS if 0 <= k - c < 20), 0)
        place(img, 'fx-progress', int(min(1.0, (done + part) / 3) * 24), p1[0] + 2, p1[1] - 74,
              alpha=1.0 if k < T_NOTE else 1 - (k - T_NOTE) / 8)
    if T_NOTE <= k < T_NOTE + 24:
        place(img, 'fx-noteBlue', k - T_NOTE, ant[0], ant[1] - 14)
    for r in (T_REACH1, T_REACH2):
        if r + 3 <= k < r + 27:
            place(img, 'fx-rings', k - r - 3, ant[0], ant[1])
    if links:
        fr = img.crop(CROP)
        draw_links(fr, links, k)
        img.paste(fr, CROP[:2])
    frames.append(img.crop(CROP))

save_gif(frames, f'{out}/fang-szene.gif', MS)
for i, k in enumerate([J1 + 20, T_WALK2 + 16, J2 + 16, T_WALK3 + 14, marks[11] + 10, marks[12] + 4, END_WALK - 4, U0 + 20]):
    frames[min(k, TOTAL - 1)].convert('RGB').save(f'{d}/fang-{i}.png')
print('ok', TOTAL, 'Bilder =', round(TOTAL * MS / 1000, 1), 's')
