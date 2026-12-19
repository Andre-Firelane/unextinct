// Landkrokodil (Quinkana, Australien, plan.md 6f „Der Wächter am Wasser“): Entwürfe A–D als Standbilder.
// Seitlich wie Skink und Schildkröte: Kopf links, Fußpunkt (0,0) unter dem Bauch. Quinkana war ein Landjäger: hohe Beine
// unter dem Körper (läuft hoch aufgerichtet), hohe schmale Schnauze mit gesägten Zähnen, Knochenplatten auf dem Rücken.
// Posen: stehen, laufen, im Wasser (nur Augen und Rücken), sonnt sich mit offenem Maul (satt = bereit).
const { C } = require('./chars.cjs');

const f = (v) => +(+v).toFixed(2);
const poly = (pts, col, extra = '') => `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${col}"${extra}/>`;
const lerp = (pts) => (x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  return pts[pts.length - 1][1];
};
const range = (a, b, st) => { const r = []; for (let x = a; x <= b + 1e-9; x += st) r.push(x); return r; };
const side = (xs, top, bot) => [...xs.map((x) => [x, top(x)]), ...xs.slice().reverse().map((x) => [x, bot(x)])];
const seg = (a, b, wa, wb, c) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c);
};

const VARIANTS = {
  A: { label: 'A  naturnah: olivbraun, hohe Beine, schmale hohe Schnauze, Knochenplatten',
    c: { back: '#6E6A45', backL: '#85805A', flank: '#57532F', belly: '#D8CFA4', scute: '#4A4628', legD: '#4A4628', eye: '#E8C440' }, hs: 1, L: 13, H: 13 },
  B: { label: 'B  freundlich: großer Kopf, runde Augen, sandfarben mit dunklen Bändern, kürzere Beine',
    c: { back: '#B58B55', backL: '#CDA56C', flank: '#94693C', belly: '#EBD9B0', scute: '#7A5430', legD: '#7A5430', eye: '#F2D060' }, hs: 1.28, L: 10, H: 14, bands: '#8A6034', bigEye: true },
  C: { label: 'C  Outback-Rot: rotbraun wie die Felsen, helle Rückenplatten, gelbe Augen',
    c: { back: '#8E4A32', backL: '#A85E40', flank: '#6E3622', belly: '#E2C29A', scute: '#C47A54', legD: '#5A2C1C', eye: '#F0C030' }, hs: 1.05, L: 14, H: 13 },
  D: { label: 'D  Landläufer: graugrün, schlank, sehr lange Beine, Querbänder',
    c: { back: '#6F7A5E', backL: '#889474', flank: '#56604A', belly: '#D6D3B4', scute: '#46503A', legD: '#46503A', eye: '#E8D050' }, hs: 1.1, L: 18, H: 11, bands: '#3E4A36' },
};
const VARIANT = { id: 'D' };   // gewählt: D Landläufer (Andre, 19. Dezember 2026; Schnauze dünner)
// Aussehen der seltenen Varianten (plan.md 5.9): c überschreibt Farben, bands (Farbe oder false), spots (Farbe: dunkle Tupfen
// auf dem Rücken), eyePink (Albino)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 19. Dezember 2026 (quinkana-varianten-selten.png)
const RARE = {
  S2: { tier: 'rare', name: { en: 'dark land crocodile', de: 'Dunkel-Krokodil' }, say: { en: 'a dark land crocodile', de: 'ein Dunkel-Krokodil' },
    look: { c: { back: '#3E4234', backL: '#4E5442', flank: '#2E3226', belly: '#CFCB9E', scute: '#2A2E22', legD: '#2A2E22' }, bands: '#C8C078' } },
  S5: { tier: 'rare', name: { en: 'slate crocodile', de: 'Schiefer-Krokodil' }, say: { en: 'a slate crocodile', de: 'ein Schiefer-Krokodil' },
    look: { c: { back: '#66727E', backL: '#7E8A96', flank: '#525C66', belly: '#DCDCD4', scute: '#444C56', legD: '#444C56' }, bands: '#4A545E' } },
  E1: { tier: 'epic', name: { en: 'albino crocodile', de: 'Albino-Krokodil' }, say: { en: 'an albino crocodile', de: 'ein Albino-Krokodil' },
    look: { c: { back: '#F0ECE4', backL: '#FFFFFF', flank: '#DED6CC', belly: '#FFFFFF', scute: '#E8C8C4', legD: '#D8CEC2', eye: '#E87A8A' }, bands: false } },
  E3: { tier: 'epic', name: { en: 'night crocodile', de: 'Nacht-Krokodil' }, say: { en: 'a night crocodile', de: 'ein Nacht-Krokodil' },
    look: { c: { back: '#2E3A5A', backL: '#3E4C70', flank: '#222C46', belly: '#A8B4CC', scute: '#1C2440', legD: '#1C2440', eye: '#6FE6E0' }, bands: false, spots: '#9ED8E8' } },
};
const SIZE = 1.5;   // im Spiel: so viel größer gezeichnet (gut eine Ivy lang, Kopf auf Kniehöhe)

// o: low (liegt flach, 0..1), gape (Maul auf, Grad), legs { nf, nb, ff, fb } Fuß-Versatz nach vorn/hinten und Hub,
// eye ('open'|'closed'), headRot (Grad, + = Schnauze hoch), bob (Körper hoch/runter, - = hoch), breath (0..1),
// tail (Schwanzspitze hoch), tailA/tailPh (Welle durch den Schwanz), throat (Kehle bläht sich, 0..1)
function pose(o = {}) {
  const V = { ...VARIANTS[VARIANT.id], ...(LOOK.bands !== undefined ? { bands: LOOK.bands } : {}) }, K = { ...V.c, ...(LOOK.c || {}) }, low = o.low || 0;
  const L = V.L * (1 - low) + 1.5 * low, H = V.H * (1 + 0.05 * (o.breath || 0)), by = -L - 1 + (o.bob || 0);   // Bauch über dem Boden
  const TOP = [[-27, by - H * 0.72], [-18, by - H], [0, by - H - 1], [14, by - H * 0.92], [24, by - H * 0.62], [40, by - H * 0.36 + low * 1.5], [64, -2.2 + (o.bob || 0) * 0.3]];
  const BOT = [[-27, by - 2], [-18, by], [0, by + 1], [14, by], [24, by * 0.78], [40, by * 0.45], [64, -1 + (o.bob || 0) * 0.3]];
  const tw = (x) => (x <= 20 ? 0 : ((o.tail || 0) * ((x - 20) / 44) ** 1.5 + (o.tailA || 0) * Math.sin((o.tailPh || 0) - (x - 20) / 9) * ((x - 20) / 44)));
  const top = (x) => lerp(TOP)(x) - tw(x), bot = (x) => lerp(BOT)(x) - tw(x), mid = (x) => top(x) + (bot(x) - top(x)) * 0.5;
  const legs = o.legs || {};
  let s = `<ellipse cx="2" cy="0" rx="${f(54 + 4 * low)}" ry="5.5" fill="${C.ink}" opacity="0.17"/>`;
  // Bein: Hüfte im Körper, Knie/Ellbogen, Fuß mit vier Zehen; liegt es flach, stehen die Beine zur Seite
  const leg = (x, near, hind, c) => {
    const st = c || {}, u = st.u || 0, lift = st.lift || 0, col = near ? K.flank : K.legD;
    const hip = [x, by - 3], foot = [x + u - (hind ? -2 : 2) * low * 2, -lift + (near ? 0.6 : -0.6) + low * (near ? 1.5 : -1.5)];
    const knee = [x + (hind ? -3 : 3) * (1 - low) + u * 0.4 + (hind ? 4 : -4) * low, (hip[1] + foot[1]) / 2 - low * 2];
    const w = near ? 3.3 : 3;
    const toes = [-4.6, -3.2, -1.8, 1.2].map((tx) => `<path d="M${f(foot[0])} ${f(foot[1])} L${f(foot[0] + tx)} ${f(foot[1] + 0.4)}" stroke="${K.legD}" stroke-width="1.2" stroke-linecap="round"/>`).join('');
    return seg(hip, knee, w * 0.9, w * 0.6, col) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="${f(w * 0.6)}" fill="${col}"/>` + seg(knee, foot, w * 0.55, w * 0.45, col) + toes;
  };
  s += leg(-17, false, false, legs.ff) + leg(12, false, true, legs.fb);
  // Rumpf und Schwanz
  const xs = range(-27, 64, 1);
  s += poly(side(xs, top, bot), K.flank);
  s += poly(side(range(-24, 30, 1), (x) => mid(x) + 1, bot), K.belly);
  s += poly(side(xs, top, mid), K.back);
  s += poly(side(range(-22, 36, 1), top, (x) => top(x) + (mid(x) - top(x)) * 0.38), K.backL);
  if (V.bands) for (const bx of [-12, -2, 8, 18, 28, 38, 48]) {
    const w = bx > 30 ? 2.6 : 3.4;
    s += poly([[bx - w / 2, top(bx - w / 2) + 0.2], [bx + w / 2, top(bx + w / 2) + 0.2], [bx + w / 2 + 1, mid(bx + w / 2) + 1.5], [bx - w / 2 + 1, mid(bx - w / 2) + 1.5]], V.bands);
  }
  if (LOOK.spots) for (const [x, dy, rr] of [[-14, 3, 1.3], [-6, 2, 1.1], [2, 3.5, 1.4], [9, 2.2, 1.1], [16, 3, 1.2], [24, 1.8, 1], [31, 2.4, 0.9], [38, 1.4, 0.8], [-10, 6, 0.9], [5, 6.4, 1], [20, 5, 0.8]])
    s += `<circle cx="${x}" cy="${f(top(x) + dy)}" r="${rr}" fill="${LOOK.spots}"/>`;
  // Knochenplatten: zwei Reihen kleiner Höcker auf dem Rücken, am Schwanz ein gezackter Kamm
  for (let x = -20; x <= 22; x += 3.6) s += `<rect x="${f(x - 1.1)}" y="${f(top(x) - 1.2)}" width="2.2" height="2" rx="0.6" fill="${K.scute}"/><rect x="${f(x + 0.7)}" y="${f(top(x) + 1.6)}" width="2" height="1.6" rx="0.5" fill="${K.scute}" opacity="0.8"/>`;
  for (let x = 24; x <= 58; x += 3.4) s += poly([[x - 1.5, top(x) + 0.3], [x, top(x) - 2.4 * (1 - (x - 24) / 40)], [x + 1.5, top(x) + 0.3]], K.scute);
  // Kopf: Gelenk bei x -27; obere Schädel-Hälfte dreht sich beim Maul-Aufreißen
  const hs = V.hs, hx = -27, hy = by - 3, hh = H * 0.72;
  const P = (pts) => pts.map(([x, y]) => [hx + x * hs, hy + y * hs]);
  const th = o.throat || 0;
  const lower = P([[0, 0.6], [-20, 0.8], [-33, 0.4], [-34, 1.8], [-24, 2.3], [-12, 3.4 + 1.5 * th], [-4, 5 + 2.4 * th], [0, 4.8 + 1.5 * th]]);
  const upper = P([[2, 0.6], [0, -hh * 0.95 / hs], [-5, -hh * 1.12 / hs], [-10, -hh * 1.02 / hs], [-14, -7], [-21, -4.6], [-29, -3.8], [-34, -3.3], [-35.5, -1.8], [-35.5, -0.6], [-20, 0.8], [0, 0.8]]);
  const teeth = range(-31, -6, 2.6).map((x) => { const [tx, ty] = [hx + x * hs, hy + 0.7 * hs]; return poly([[tx - 0.8, ty], [tx + 0.8, ty], [tx, ty + 1.6]], '#FBF5E6'); }).join('');
  const lowTeeth = range(-30, -8, 2.6).map((x) => { const [tx, ty] = [hx + (x + 1.3) * hs, hy + 0.7 * hs]; return poly([[tx - 0.7, ty], [tx + 0.7, ty], [tx, ty - 1.4]], '#FBF5E6'); }).join('');
  const ex = hx - 7 * hs, ey = hy - hh * 1.02, er = V.bigEye ? 2.6 : 1.9;
  const eye = o.eye === 'closed'
    ? `<path d="M${f(ex - er)} ${f(ey)} Q${f(ex)} ${f(ey + er * 0.8)} ${f(ex + er)} ${f(ey)}" fill="none" stroke="${C.ink}" stroke-width="0.9"/>`
    : `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${K.eye}"/>` + (V.bigEye
      ? `<circle cx="${f(ex - 0.5)}" cy="${f(ey)}" r="${f(er * 0.6)}" fill="${C.ink}"/><circle cx="${f(ex - 1)}" cy="${f(ey - 0.8)}" r="0.6" fill="#fff"/>`
      : `<ellipse cx="${f(ex)}" cy="${f(ey)}" rx="0.5" ry="${f(er * 0.85)}" fill="${C.ink}"/>`);
  const brow = `<path d="M${f(ex - er - 0.6)} ${f(ey - er * 0.6)} Q${f(ex)} ${f(ey - er - 1.4)} ${f(ex + er + 0.8)} ${f(ey - er * 0.4)} Z" fill="${K.back}"/>`;
  const nostril = `<ellipse cx="${f(hx - 33.6 * hs)}" cy="${f(hy - 3.3 * hs)}" rx="1" ry="0.6" fill="${C.ink}" opacity="0.6"/>`;
  const gape = o.gape || 0, hr = o.headRot || 0;
  const inside = gape ? poly(P([[0, 0.8], [-31, 0.6], [-31, -2], [0, -1]]), '#C9635A') : '';
  const upperG = `<g transform="rotate(${f(gape)} ${f(hx)} ${f(hy + 0.8 * hs)})">${poly(upper, K.back)}${poly(P([[0, -hh * 0.5 / hs], [-14, -3.4], [-22, -2.2], [-33, -1.6], [-35.5, -0.6], [-20, 0.8], [0, 0.8]]), K.flank)}${brow}${eye}${nostril}${teeth}</g>`;
  s += `<g transform="rotate(${f(-hr)} ${f(hx + 2)} ${f(hy)})">${inside}${poly(lower, K.belly)}${lowTeeth}${upperG}</g>`;
  s += leg(-19, true, false, legs.nf) + leg(10, true, true, legs.nb);
  return s;
}

// Posen für die Entwürfe
const POSES = {
  stand: () => pose({}),
  walk: () => pose({ legs: { nf: { u: -4 }, fb: { u: -4 }, ff: { u: 4, lift: 1.5 }, nb: { u: 4, lift: 1.5 } }, headRot: -3 }),
  bask: () => pose({ low: 1, gape: 26, eye: 'closed', headRot: 4 }),
  // im Wasser: flach liegend, eingesunken; über der Wasserlinie (y 0) nur Augen, Schnauzenspitze und Rücken
  water: (id) => {
    const V = VARIANTS[VARIANT.id], sink = V.H * 0.62 + 2.5, cid = `qw${id || VARIANT.id}`;
    return `<ellipse cx="0" cy="2" rx="70" ry="12" fill="#5E9EA8"/><clipPath id="${cid}"><rect x="-90" y="-60" width="180" height="60"/></clipPath>` +
      `<g clip-path="url(#${cid})"><g transform="translate(0 ${f(sink)})">${pose({ low: 1 })}</g></g>` +
      `<path d="M-52 0.5 Q-40 -1.4 -28 0.5 M-10 0.8 Q4 -1 18 0.8 M30 0.6 Q42 -1.2 56 0.6" fill="none" stroke="#CDEBEE" stroke-width="1.2" stroke-linecap="round"/>`;
  },
};

// ---------- Bewegungen (Entwurf D, im Spiel SIZE-fach) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const S = (svg) => `<g transform="scale(${SIZE})">${svg}</g>`;
const blink = (p, ...at) => (at.some((a) => p > a && p < a + 0.035) ? 'closed' : 'open');
// Kreuzgang wie bei Echsen: nah vorn + fern hinten zusammen, dann die anderen beiden
const STEP_A = 4.5, STEP_H = 2.2;
const foot = (q) => ({ u: STEP_A * Math.cos(q), lift: STEP_H * Math.max(0, Math.sin(q)) });
const gaitLegs = (p) => { const a = TAU * p; return { nf: foot(a), fb: foot(a), ff: foot(a + Math.PI), nb: foot(a + Math.PI) }; };

// stehen (48): atmet, Schwanz wiegt leicht, blinzelt zweimal, dreht den Kopf kurz
const idle = (p) => S(pose({ breath: 0.5 + 0.5 * Math.sin(TAU * p * 2), tailA: 1, tailPh: TAU * p, headRot: 3 * bump(p, 0.5, 0.8), eye: blink(p, 0.3, 0.82) }));
// laufen (12): hoch aufgerichtet im Kreuzgang, Körper wippt, Schwanz schlängelt
const walk = (p) => S(pose({ legs: gaitLegs(p), bob: -0.5 * Math.abs(Math.sin(TAU * p)), tailA: 2.2, tailPh: TAU * p, headRot: 1.5 * Math.sin(TAU * p) }));
// im Wasser (48, liegt still): Augen und Rücken über der Wasserlinie, schaukelt leicht, Ringe
let clipN = 0;
function ringHalves(cx, cy, rx, ry, attr) {
  const Lp = `${f(cx - rx)} ${f(cy)}`, R = `${f(cx + rx)} ${f(cy)}`;
  return [`<path d="M${Lp} A${f(rx)} ${f(ry)} 0 0 1 ${R}" fill="none" ${attr}/>`, `<path d="M${Lp} A${f(rx)} ${f(ry)} 0 0 0 ${R}" fill="none" ${attr}/>`];
}
function inWater(o, ring, wake = 0) {
  const V = VARIANTS[VARIANT.id], sink = V.H * 0.62 + 2.5 + (o.sinkMore || 0), id = `qc${clipN++}`;
  const [b1, f1] = ringHalves(-6, 0.6, 52 + 10 * ring, 6 + 1.5 * ring, `stroke="#DDF2EC" stroke-width="0.8" opacity="${f(0.6 - 0.45 * ring)}"`);
  const [b2, f2] = ringHalves(-6, 0.4, 46, 4.6, 'stroke="#DDF2EC" stroke-width="1" opacity="0.8"');
  const wk = wake ? `<path d="M-64 0.5 L-40 -2.5 M-64 0.5 L-40 3.5" stroke="#EAF7F3" stroke-width="0.9" opacity="${f(0.5 + 0.4 * wake)}" fill="none"/>` : '';
  return S(b1 + b2 + `<clipPath id="${id}"><rect x="-90" y="-60" width="180" height="60"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${f(sink)})">${pose({ low: 1, ...o })}</g></g>` + f1 + f2 + wk);
}
const float = (p) => inWater({ sinkMore: 0.5 * Math.sin(TAU * p), eye: blink(p, 0.4), tailA: 0.6, tailPh: TAU * p }, p);
// schwimmen (12): Schwanz schlägt kräftig, Bugwelle vor der Schnauze
const swim = (p) => inWater({ tailA: 3.2, tailPh: TAU * p, sinkMore: 0.3 * Math.sin(TAU * p * 2) }, (p * 2) % 1, 1);
// fressen (24): Kopf runter, Maul auf, schnappt zu, wirft den Kopf hoch und schluckt
const eat = (p) => {
  const down = bump(p, 0, 0.4), toss = bump(p, 0.36, 0.78);
  const gape = p < 0.22 ? 30 * bump(p, 0, 0.44) : p < 0.3 ? 30 * (1 - (p - 0.22) / 0.08) : 14 * bump(p, 0.4, 0.75);
  return S(pose({ headRot: -12 * down + 24 * toss, gape, throat: bump(p, 0.7, 1), bob: 1.2 * down, tailA: 1.2, tailPh: TAU * p }));
};
// sonnt sich satt mit offenem Maul (48, bereit): liegt flach, atmet langsam, Augen zu
const bask = (p) => S(pose({ low: 1, gape: 24 + 3 * Math.sin(TAU * p), eye: 'closed', headRot: 4, breath: 0.5 + 0.5 * Math.sin(TAU * p) }));
// schlafen (48): liegt flach, Maul zu
const sleep = (p) => S(pose({ low: 1, eye: 'closed', breath: 0.5 + 0.5 * Math.sin(TAU * p), tailA: 0.4, tailPh: TAU * p }));
// fauchen (24, Alarm): richtet sich hoch auf, reißt das Maul auf, Schwanz peitscht
const hiss = (p) => S(pose({ bob: -2.5 * bump(p, 0, 0.3) - 2.5 * (p > 0.3 ? 1 : 0) * (1 - bump(p, 0.85, 1.15)), headRot: 10 * bump(p, 0.05, 0.95), gape: 38 * bump(p, 0.15, 0.9), throat: 0.6 * bump(p, 0.2, 0.9), tailA: 4, tailPh: TAU * p * 2 }));
// freuen (24): zwei kleine Hüpfer, Schwanz wedelt, Maul leicht offen
const joy = (p) => S(pose({ bob: -2.2 * (bump(p, 0, 0.45) + bump(p, 0.5, 0.95)), gape: 10, headRot: 6 * Math.sin(TAU * p), tailA: 3, tailPh: TAU * p * 2,
  legs: { nf: { lift: 1.5 * bump(p, 0.05, 0.4) }, ff: { lift: 1.5 * bump(p, 0.55, 0.9) } } }));
// Ruf (24): Kopf hoch, Kehle bläht sich, Körper zittert (tiefes Grollen)
const call = (p) => S(pose({ headRot: 16 * bump(p, 0, 1), gape: 6 * bump(p, 0.2, 0.8), throat: bump(p, 0.15, 0.85), bob: 0.4 * Math.sin(TAU * p * 8) * bump(p, 0.2, 0.8) }));

const ANIMS = { idle, walk, float, swim, eat, bask, sleep, hiss, joy, call };
const N = { idle: 48, walk: 12, float: 48, swim: 12, eat: 24, bask: 48, sleep: 48, hiss: 24, joy: 24, call: 24 };
const CELL = { CW: 220, CH: 104, FX: 110, FY: 92 };
const TRAVEL = 2 * STEP_A * SIZE;   // ein Kreuzgang-Zyklus

module.exports = { RARE, LOOK, setLook, VARIANTS, VARIANT, SIZE, pose, POSES, ...ANIMS, ANIMS, N, CELL, TRAVEL };
