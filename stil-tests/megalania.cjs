// Riesenwaran (Megalania, Australien, plan.md 6f „Die Dingo-Jagd“): Entwürfe A–D als Standbilder.
// Seitlich wie das Landkrokodil: Kopf links, Fußpunkt (0,0) unter dem Bauch. Waran: deutlicher Hals, schmaler langer Kopf,
// gespaltene Zunge, Beine seitlich abgewinkelt, sehr langer Schwanz, lose Haut an der Kehle (bläht sich im Alarm).
// Posen: stehen, lauern (flach, Zunge züngelt), jagen (rennt hoch auf den Beinen), erschöpft (liegt, hechelt mit offenem
// Maul = bereit), Alarm (Kehle aufgebläht, hoch auf den Beinen, zischt).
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

// c: Farben; pat: Muster auf dem Rücken ('spots' gelbe Tupfenreihen, 'rosettes' helle Ringe, 'bands' Querbänder, 'mottle' Flecken)
// hs: Kopfgröße, NL: Halslänge, L: Beinhöhe, H: Rumpfhöhe, TL: Schwanzlänge, bigEye: runde freundliche Augen
const VARIANTS = {
  A: { label: 'A  naturnah: dunkel graubraun mit Reihen gelber Tupfen, gelbliche Kehle',
    c: { back: '#5E5548', backL: '#72685A', flank: '#4A4238', belly: '#C9BC94', pat: '#D8C070', legD: '#3E372E', eye: '#E0A040', throat: '#D8C88E', tongue: '#5A7FB8' },
    pat: 'spots', hs: 1.1, NL: 13, L: 12, H: 19, TL: 70 },
  B: { label: 'B  Outback-Perentie: rotbraun wie die Felsen, cremefarbene Ringe, gestreifter Schwanz',
    c: { back: '#8A4E32', backL: '#A2623F', flank: '#6E3C24', belly: '#E6CDA0', pat: '#EAD3A6', legD: '#55301C', eye: '#F0B840', throat: '#E8D4AA', tongue: '#D8607A' },
    pat: 'rosettes', hs: 1.05, NL: 15, L: 13, H: 18, TL: 74 },
  C: { label: 'C  freundlich: großer Kopf, runde Augen, oliv mit hellen Bändern, kürzerer Schwanz',
    c: { back: '#7A7A4C', backL: '#909060', flank: '#5E5E36', belly: '#E2DCB0', pat: '#D6D29A', legD: '#4A4A2A', eye: '#F2D060', throat: '#E6E0B6', tongue: '#E07090' },
    pat: 'bands', hs: 1.35, NL: 11, L: 12, H: 19, TL: 58, bigEye: true },
  D: { label: 'D  Koloss: schiefergrau, wuchtig, massiger Kopf, Hautfalten am Hals, fleckig',
    c: { back: '#5A5E5C', backL: '#6E7270', flank: '#464A48', belly: '#B4B2A2', pat: '#3E4240', legD: '#363A38', eye: '#D89838', throat: '#9E9C8C', tongue: '#E0A040' },
    pat: 'mottle', hs: 1.25, NL: 12, L: 12, H: 22, TL: 66, folds: true },
};
const VARIANT = { id: 'D' };   // gewählt: D Koloss (Andre, 19. Dezember 2026); Muster von A und B für seltene Varianten
// Aussehen der seltenen Varianten: c überschreibt Farben, pat das Muster ('spots', 'rosettes', 'bands', 'mottle')
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 19. Dezember 2026 (megalania-varianten-selten.png)
const RARE = {
  S1: { tier: 'rare', name: { en: 'spotted monitor', de: 'Tupfen-Waran' }, say: { en: 'a spotted monitor', de: 'ein Tupfen-Waran' },
    look: { pat: 'spots', c: { back: '#5E5548', backL: '#72685A', flank: '#4A4238', belly: '#C9BC94', pat: '#D8C070', legD: '#3E372E', throat: '#D8C88E', tongue: '#5A7FB8' } } },
  S2: { tier: 'rare', name: { en: 'rock monitor', de: 'Felsen-Waran' }, say: { en: 'a rock monitor', de: 'ein Felsen-Waran' },
    look: { pat: 'rosettes', c: { back: '#8A4E32', backL: '#A2623F', flank: '#6E3C24', belly: '#E6CDA0', pat: '#EAD3A6', legD: '#55301C', throat: '#E8D4AA', tongue: '#D8607A' } } },
  E2: { tier: 'epic', name: { en: 'golden monitor', de: 'Gold-Waran' }, say: { en: 'a golden monitor', de: 'ein Gold-Waran' },
    look: { pat: 'spots', c: { back: '#C89A2E', backL: '#E0B848', flank: '#A67C20', belly: '#F4DC90', pat: '#2C2416', legD: '#6E5214', eye: '#2C2416', throat: '#F4DC90', tongue: '#2C2416' } } },
  E3: { tier: 'epic', name: { en: 'ember monitor', de: 'Glut-Waran' }, say: { en: 'an ember monitor', de: 'ein Glut-Waran' },
    look: { pat: 'rosettes', c: { back: '#26201E', backL: '#342C28', flank: '#1C1614', belly: '#5A3A30', pat: '#F06A3A', legD: '#140E0C', eye: '#F0A040', throat: '#C2502E', tongue: '#F06A3A' } } },
};
const SIZE = 1.9;   // im Spiel: so viel größer gezeichnet (länger als das Landkrokodil, Rücken etwa auf Ivys Hüfthöhe)

// o: low (liegt flach, 0..1), high (steht hoch auf den Beinen, 0..1), gape (Maul auf, Grad), tongue (Zunge draußen, 0..1),
// throat (Kehle aufgebläht, 0..1), legs { nf, nb, ff, fb } Fuß-Versatz u und Hub lift, eye ('open'|'closed'|'half'),
// headRot (Grad, + = Kopf hoch), bob, breath (0..1), tail (Schwanz hoch), tailA/tailPh (Welle)
function pose(o = {}) {
  const V = { ...VARIANTS[VARIANT.id], ...(LOOK.pat ? { pat: LOOK.pat } : {}) }, K = { ...V.c, ...(LOOK.c || {}) }, low = o.low || 0, high = o.high || 0;
  const L = V.L * (1 - low) * (1 + 0.45 * high) + 1.2 * low, H = V.H * (1 + 0.05 * (o.breath || 0)), by = -L - 1 + (o.bob || 0);
  const X0 = -20, X1 = 22, TE = X1 + V.TL, NX = X0 - V.NL;   // Schulter, Hüfte, Schwanzspitze, Halsansatz am Kopf
  const TOP = [[NX, by - H * 0.62], [X0 - 2, by - H * 0.82], [-8, by - H - 1], [8, by - H - 1.4], [X1 - 2, by - H * 0.86], [X1 + 10, by - H * 0.5], [X1 + 30, by * 0.35 - H * 0.2], [TE, -1.6 + (o.bob || 0) * 0.2]];
  const BOT = [[NX, by - H * 0.14], [X0 - 2, by + 0.4], [-8, by + 1.6], [8, by + 1.6], [X1 - 2, by + 0.6], [X1 + 10, by * 0.62], [X1 + 30, by * 0.3], [TE, -0.8 + (o.bob || 0) * 0.2]];
  const tw = (x) => (x <= X1 ? 0 : ((o.tail || 0) * ((x - X1) / V.TL) ** 1.5 + (o.tailA || 0) * Math.sin((o.tailPh || 0) - (x - X1) / 11) * ((x - X1) / V.TL)));
  const top = (x) => lerp(TOP)(x) - tw(x), bot = (x) => lerp(BOT)(x) - tw(x), mid = (x) => top(x) + (bot(x) - top(x)) * 0.5;
  const legs = o.legs || {};
  let s = `<ellipse cx="${f((NX + TE) / 2 - 8)}" cy="0" rx="${f((TE - NX) / 2 + 2)}" ry="5" fill="${C.ink}" opacity="0.16"/>`;
  // Bein: seitlich abgewinkelt (Ellbogen/Knie hoch und nach außen), Fuß mit fünf Krallen
  const leg = (x, near, hind, c) => {
    const st = c || {}, u = st.u || 0, lift = st.lift || 0, col = near ? K.flank : K.legD;
    const hip = [x, by - 2.5], foot = [x + u + (hind ? 3 : -3) * low, -lift + (near ? 0.6 : -0.6) + low * (near ? 1.4 : -1.4)];
    const knee = [x + (hind ? -4 : 4) * (1 - low * 0.5) + u * 0.4, Math.min(hip[1] + 2, (hip[1] + foot[1]) / 2 - 2) - low];
    const w = near ? 3.4 : 3.1;
    const claws = [-4.4, -3.2, -2, -0.8, 1.4].map((tx) => `<path d="M${f(foot[0])} ${f(foot[1])} L${f(foot[0] + tx)} ${f(foot[1] + 0.5)}" stroke="${K.legD}" stroke-width="1.1" stroke-linecap="round"/>`).join('');
    return seg(hip, knee, w, w * 0.7, col) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="${f(w * 0.68)}" fill="${col}"/>` + seg(knee, foot, w * 0.62, w * 0.46, col) + claws;
  };
  s += leg(X0 + 3, false, false, legs.ff) + leg(X1 - 4, false, true, legs.fb);
  // Rumpf, Hals und Schwanz
  const xs = range(NX, TE, 1);
  s += poly(side(xs, top, bot), K.flank);
  s += poly(side(range(NX + 2, X1 + 6, 1), (x) => mid(x) + 1.2, bot), K.belly);
  s += poly(side(xs, top, mid), K.back);
  s += poly(side(range(NX + 3, X1 + 14, 1), top, (x) => top(x) + (mid(x) - top(x)) * 0.36), K.backL);
  // Muster
  const P2 = K.pat;
  if (V.pat === 'spots') for (let x = NX + 6; x < TE - 14; x += 4.2) for (const k of [0.25, 0.62]) {
    if (x > X1 + 20 && k > 0.5) continue;
    s += `<circle cx="${f(x + (k > 0.5 ? 2 : 0))}" cy="${f(top(x) + (mid(x) - top(x)) * k * 1.6)}" r="${f(x > X1 + 10 ? 0.8 : 1.1)}" fill="${P2}"/>`;
  }
  if (V.pat === 'rosettes') {
    for (let x = NX + 8; x < X1 + 12; x += 6) for (const k of [0.35, 0.95]) s += `<circle cx="${f(x + (k > 0.5 ? 3 : 0))}" cy="${f(top(x) + (mid(x) - top(x)) * k * 1.3)}" r="1.7" fill="none" stroke="${P2}" stroke-width="0.9"/>`;
    for (let x = X1 + 16; x < TE - 6; x += 6) s += poly([[x - 1.4, top(x - 1.4)], [x + 1.4, top(x + 1.4)], [x + 1.4, bot(x + 1.4)], [x - 1.4, bot(x - 1.4)]], P2, ' opacity="0.85"');
  }
  if (V.pat === 'bands') for (let x = NX + 6; x < TE - 4; x += 7) {
    const w = x > X1 + 10 ? 2.4 : 3.2;
    s += poly([[x - w / 2, top(x - w / 2) + 0.2], [x + w / 2, top(x + w / 2) + 0.2], [x + w / 2 + 0.6, mid(x + w / 2) + 1.6], [x - w / 2 + 0.6, mid(x - w / 2) + 1.6]], P2);
  }
  if (V.pat === 'mottle') for (const [x, k, r] of [[-30, 0.4, 1.6], [-22, 0.9, 1.3], [-14, 0.3, 2], [-6, 0.8, 1.6], [2, 0.35, 2.2], [10, 0.85, 1.5], [17, 0.4, 1.8], [26, 0.6, 1.4], [34, 0.4, 1.3], [44, 0.5, 1.1], [54, 0.4, 0.9], [64, 0.5, 0.8]])
    if (x < TE - 4) s += `<ellipse cx="${x}" cy="${f(top(x) + (mid(x) - top(x)) * k * 1.4)}" rx="${r}" ry="${f(r * 0.7)}" fill="${P2}" opacity="0.8"/>`;
  if (V.folds) for (const x of [NX + 3, NX + 6, NX + 9]) s += `<path d="M${x} ${f(mid(x) - 1)} Q${x + 1.4} ${f(mid(x) + 2)} ${x} ${f(bot(x) - 0.5)}" fill="none" stroke="${K.legD}" stroke-width="0.7" opacity="0.6"/>`;
  // Kehle (bläht sich auf)
  const th = o.throat || 0, hs = V.hs, hx = NX + 1, hy = by - H * 0.42;
  s += `<ellipse cx="${f(hx + 3)}" cy="${f(hy + 3.4 + th * 2.2)}" rx="${f(6 + th * 5)}" ry="${f(2.6 + th * 5)}" fill="${K.throat}"/><path d="M${f(hx - 2)} ${f(hy + 2 + th * 3)} q4 ${f(1 + th * 2)} 9 0" fill="none" stroke="${K.legD}" stroke-width="0.6" opacity="${f(0.3 + 0.4 * th)}"/>`;
  // Kopf: Gelenk bei hx; schmal und lang, Maul klappt auf, gespaltene Zunge
  const P = (pts) => pts.map(([x, y]) => [hx + x * hs, hy + y * hs]);
  const lower = P([[1, 0.9], [-21, 0.5], [-22.6, 1.4], [-15, 2.6], [-6, 3.8], [1, 4.2]]);
  const upper = P([[2, 0.9], [2, -4.4], [-4, -5.8], [-11, -5.2], [-17, -3.8], [-21.5, -2.4], [-23.6, -1], [-23.4, 0.3], [-21, 0.5]]);
  const ex = hx - 8.5 * hs, ey = hy - 3.4 * hs, er = V.bigEye ? 2.1 : 1.35;
  const eye = o.eye === 'closed'
    ? `<path d="M${f(ex - er)} ${f(ey)} Q${f(ex)} ${f(ey + er * 0.8)} ${f(ex + er)} ${f(ey)}" fill="none" stroke="${C.ink}" stroke-width="0.8"/>`
    : `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${K.eye}"/><circle cx="${f(ex - 0.3)}" cy="${f(ey)}" r="${f(er * 0.55)}" fill="${C.ink}"/>` +
      (V.bigEye ? `<circle cx="${f(ex - 0.7)}" cy="${f(ey - 0.7)}" r="0.55" fill="#fff"/>` : '') +
      (o.eye === 'half' ? `<path d="M${f(ex - er - 0.3)} ${f(ey - 0.1)} L${f(ex + er + 0.3)} ${f(ey - 0.1)} L${f(ex + er + 0.3)} ${f(ey - er - 0.6)} L${f(ex - er - 0.3)} ${f(ey - er - 0.6)} Z" fill="${K.back}"/>` : '');
  const brow = `<path d="M${f(ex - er - 0.8)} ${f(ey - er * 0.5)} Q${f(ex)} ${f(ey - er - 1.3)} ${f(ex + er + 1)} ${f(ey - er * 0.3)} Z" fill="${K.back}"/>`;
  const nostril = `<ellipse cx="${f(hx - 20.4 * hs)}" cy="${f(hy - 2.4 * hs)}" rx="0.8" ry="0.5" fill="${C.ink}" opacity="0.6"/>`;
  const gape = o.gape || 0, hr = o.headRot || 0, tg = o.tongue || 0;
  const tip = [hx - 23 * hs - 11 * tg, hy + 0.4 * hs + (gape ? 1 : 0)];
  const tongue = tg ? `<path d="M${f(hx - 16 * hs)} ${f(hy + 0.5 * hs)} L${f(tip[0])} ${f(tip[1])} M${f(tip[0])} ${f(tip[1])} l-2.6 -1.4 M${f(tip[0])} ${f(tip[1])} l-2.6 1.3" fill="none" stroke="${K.tongue}" stroke-width="0.9" stroke-linecap="round"/>` : '';
  const inside = gape ? poly(P([[1, 0.9], [-20, 0.6], [-20, -1.6], [1, -1.2]]), '#C9635A') : '';
  const mouth = `<path d="M${f(hx - 21 * hs)} ${f(hy + 0.5 * hs)} Q${f(hx - 10 * hs)} ${f(hy + 1.3 * hs)} ${f(hx - 1 * hs)} ${f(hy + 0.6 * hs)}" fill="none" stroke="${C.ink}" stroke-width="0.6" opacity="0.5"/>`;
  const upperG = `<g transform="rotate(${f(gape)} ${f(hx)} ${f(hy + 0.9 * hs)})">${poly(upper, K.back)}${poly(P([[2, -1.8], [-10, -2.4], [-17, -1.8], [-23.4, 0.3], [-21, 0.5], [2, 0.9]]), K.flank)}${brow}${eye}${nostril}</g>`;
  s += `<g transform="rotate(${f(-hr)} ${f(hx + 3)} ${f(hy)})">${inside}${tongue}${poly(lower, K.belly)}${gape ? '' : mouth}${upperG}</g>`;
  s += leg(X0 + 1, true, false, legs.nf) + leg(X1 - 6, true, true, legs.nb);
  return s;
}

const POSES = {
  stand: () => pose({ tongue: 0 }),
  lurk: () => pose({ low: 0.75, tongue: 1, headRot: 2 }),
  hunt: () => pose({ high: 0.6, legs: { nf: { u: -6 }, fb: { u: -6 }, ff: { u: 6, lift: 3 }, nb: { u: 6, lift: 3 } }, headRot: -4, tail: 4, tailA: 2, tailPh: 1 }),
  tired: () => pose({ low: 1, gape: 20, tongue: 0.35, eye: 'half', headRot: 2, breath: 1 }),
  alarm: () => pose({ high: 1, throat: 1, gape: 12, headRot: 8, tail: 6, tailA: 1.5 }),
};

// ---------- Bewegungen (Entwurf D, im Spiel SIZE-fach) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const S = (svg) => `<g transform="scale(${SIZE})">${svg}</g>`;
const blink = (p, ...at) => (at.some((a) => p > a && p < a + 0.035) ? 'closed' : 'open');
// Kreuzgang wie bei Echsen: nah vorn + fern hinten zusammen, dann die anderen beiden
const STEP_A = 5, STEP_H = 2.4;
const foot = (q, k = 1) => ({ u: STEP_A * k * Math.cos(q), lift: STEP_H * k * Math.max(0, Math.sin(q)) });
const gaitLegs = (p, k = 1) => { const a = TAU * p; return { nf: foot(a, k), fb: foot(a, k), ff: foot(a + Math.PI, k), nb: foot(a + Math.PI, k) }; };
// Zunge züngelt: zweimal kurz rein und raus zwischen a und b
const flick = (p, a, b) => (p < a || p > b ? 0 : Math.abs(Math.sin(2 * TAU * (p - a) / (b - a))));

// stehen (48): atmet, Schwanz wiegt, züngelt einmal, blinzelt
const idle = (p) => S(pose({ breath: 0.5 + 0.5 * Math.sin(TAU * p * 2), tailA: 1, tailPh: TAU * p, tongue: flick(p, 0.55, 0.75), headRot: 2 * bump(p, 0.5, 0.8), eye: blink(p, 0.25, 0.85) }));
// laufen (12): schwerer Kreuzgang, Körper wiegt, Kopf pendelt, Schwanz schlängelt
const walk = (p) => S(pose({ legs: gaitLegs(p), bob: -0.6 * Math.abs(Math.sin(TAU * p)), tailA: 2.4, tailPh: TAU * p, headRot: 2 * Math.sin(TAU * p) }));
// rennen (12, Jagd auf die Dingos): hoch auf den Beinen, lange Schritte, Schwanz hoch, Kopf nach vorn
const run = (p) => S(pose({ high: 0.6, legs: gaitLegs(p, 1.5), bob: -1.2 * Math.abs(Math.sin(TAU * p)), tail: 4, tailA: 3, tailPh: TAU * p, headRot: -4 + 2 * Math.sin(TAU * p * 2), gape: 6 }));
// lauern (48): flach im Gras, Kopf leicht hoch, züngelt zweimal, sonst ganz still
const lurk = (p) => S(pose({ low: 0.75, headRot: 2, tongue: Math.max(flick(p, 0.1, 0.3), flick(p, 0.6, 0.8)), eye: blink(p, 0.45), breath: 0.3 + 0.3 * Math.sin(TAU * p) }));
// erschöpft (48, bereit): liegt flach, hechelt mit offenem Maul, Flanken pumpen, Zunge hängt, halbe Augen
const pant = (p) => S(pose({ low: 1, gape: 18 + 6 * Math.sin(TAU * p * 4), tongue: 0.35, eye: 'half', headRot: 2, breath: 0.5 + 0.5 * Math.sin(TAU * p * 4) }));
// zischen (24, Alarm): hoch auf den Beinen, Kehle bläht sich, Maul auf, Schwanz peitscht
const hiss = (p) => S(pose({ high: Math.min(1, p * 4), throat: Math.min(1, p * 3), gape: 14 * bump(p, 0.2, 0.95), headRot: 8 * Math.min(1, p * 4), tail: 6, tailA: 3, tailPh: TAU * p * 2 }));
// fressen (24): Kopf runter, schnappt, wirft den Kopf hoch und schluckt (Kehle)
const eat = (p) => {
  const down = bump(p, 0, 0.4), toss = bump(p, 0.36, 0.78);
  return S(pose({ headRot: -14 * down + 20 * toss, gape: p < 0.3 ? 24 * bump(p, 0, 0.5) : 10 * bump(p, 0.4, 0.75), throat: 0.6 * bump(p, 0.7, 1), bob: 1.2 * down, tailA: 1.2, tailPh: TAU * p }));
};
// schlafen (48): liegt flach, Augen zu
const sleep = (p) => S(pose({ low: 1, eye: 'closed', breath: 0.5 + 0.5 * Math.sin(TAU * p), tailA: 0.4, tailPh: TAU * p }));
// freuen (24): zwei schwere Hüpfer mit den Vorderbeinen, Schwanz wedelt, Zunge
const joy = (p) => S(pose({ bob: -2 * (bump(p, 0, 0.45) + bump(p, 0.5, 0.95)), tongue: flick(p, 0.1, 0.9) * 0.8, headRot: 6 * Math.sin(TAU * p), tailA: 3, tailPh: TAU * p * 2,
  legs: { nf: { lift: 1.8 * bump(p, 0.05, 0.4) }, ff: { lift: 1.8 * bump(p, 0.55, 0.9) } } }));
// Ruf (24): Kopf hoch, Kehle bläht sich, tiefes Zischen
const call = (p) => S(pose({ headRot: 14 * bump(p, 0, 1), gape: 8 * bump(p, 0.2, 0.8), throat: bump(p, 0.15, 0.85), bob: 0.4 * Math.sin(TAU * p * 8) * bump(p, 0.2, 0.8) }));

const ANIMS = { idle, walk, run, lurk, pant, hiss, eat, sleep, joy, call };
const N = { idle: 48, walk: 12, run: 12, lurk: 48, pant: 48, hiss: 24, eat: 24, sleep: 48, joy: 24, call: 24 };
const CELL = { CW: 340, CH: 124, FX: 150, FY: 110 };
const TRAVEL = 2 * STEP_A * SIZE;   // ein Kreuzgang-Zyklus

module.exports = { RARE, VARIANTS, VARIANT, LOOK, setLook, SIZE, pose, POSES, ...ANIMS, ANIMS, N, CELL, TRAVEL };
