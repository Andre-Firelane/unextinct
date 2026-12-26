// Riesenskink, Entwurf B (gewählt am 3. Dezember 2026): kompakt und freundlich, großer Kopf mit großen Augen, warmes Bronze
// mit Sprenkeln. Seitlich gesehen wie Dodo und Schildkröte: vorn = Blick nach links (unten links), hinten = nach rechts oben,
// dann sieht man mehr Rücken, keinen Bauch und kein Gesicht. Fußpunkt (0,0) unter dem Bauch.
// Eine Pose-Funktion für alles, darunter die Bewegungen fürs Spiel; skink-ansichten.cjs zeigt die Standbilder.
// (Der erste Skink, schräg von oben in der Bodenebene gezeichnet, steckt in der Git-Geschichte.)
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle } = require('./rig.cjs');

const K = { back: '#B08452', backL: '#CBA06A', flank: '#8B6238', belly: '#EAD7AE', dot: '#6E4C2B', speck: '#E3C08A',
  legN: '#9E7446', legD: '#7A5532', toe: '#5C3F24', mouth: '#5C3A28', tongue: '#D9573F' };

// Aussehen (Varianten, siehe skink-varianten.cjs). Leer = normaler Skink. colors überschreiben K; head/tail: eigene
// Farben für Kopf bzw. Schwanz {back, backL, flank}; bands: dunkle Querbänder (Farbe); stripes: helle Längsstreifen (Farbe);
// dots: false = ohne Tupfen
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
let KK = K;   // Farben der gerade gezeichneten Pose
// Varianten im Spiel (plan.md 5.9, gewählt 4. Dezember 2026, Entwürfe in skink-varianten-selten.cjs). Wie beim Dodo.
const RARE = {
  S1: { tier: 'rare', name: { en: 'olive skink', de: 'Oliv-Skink' }, say: { en: 'an olive skink', de: 'ein Oliv-Skink' },
    look: { colors: { back: '#8A8A4E', backL: '#A3A262', flank: '#6A6B3A', dot: '#4E4F2A', speck: '#C9C58A', legN: '#7E7E46', legD: '#5F6034', toe: '#45462A' } } },
  S2: { tier: 'rare', name: { en: 'banded skink', de: 'gebänderter Skink' }, say: { en: 'a banded skink', de: 'ein gebänderter Skink' },
    look: { bands: '#5E3F22', dots: false } },
  // Rotkopf: dunkler Körper und leuchtender Kopf, damit der Kopf klar heraussticht (Andre: Kontrast stärker)
  E2: { tier: 'epic', name: { en: 'red-headed skink', de: 'Rotkopf-Skink' }, say: { en: 'a red-headed skink', de: 'ein Rotkopf-Skink' },
    look: { colors: { back: '#6E5038', backL: '#84624A', flank: '#523A28', dot: '#3A2818', speck: '#C8A47A', legN: '#664A34', legD: '#4E3828', toe: '#33241A' },
      head: { back: '#F2662A', backL: '#FF8C4A', flank: '#C94E1C', belly: '#FFD2A8', dot: '#8A3A16' } } },
  E4: { tier: 'epic', name: { en: 'striped skink', de: 'Streifen-Skink' }, say: { en: 'a striped skink', de: 'ein Streifen-Skink' },
    look: { stripes: '#F0E0B0', dots: false, colors: { back: '#4A3A2C', backL: '#5C4A3A', flank: '#3A2E24', legN: '#4A3A2C', legD: '#3A2E24', toe: '#2A211A' },
      tail: { back: '#3F7FC8', backL: '#64A0E0', flank: '#2F62A0' } } },
};

const poly = (pts, col) => `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${col}"/>`;
const range = (a, b, st) => { const r = []; for (let x = a; x <= b + 1e-9; x += st) r.push(x); return r; };
const side = (xs, top, bot) => [...xs.map((x) => [x, top(x)]), ...xs.slice().reverse().map((x) => [x, bot(x)])];
const lerp = (pts) => (x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
const seg = (a, b, wa, wb, c) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c);
};

// Bein: Oberarm zum Ellbogen/Knie, Unterarm zum Fuß, drei Zehen. Vorderbein: Ellbogen nach hinten, Zehen nach vorn (links);
// Hinterbein: Knie nach vorn, Zehen nach hinten. splay (Dösen): Bein liegt flach zur Seite, Fuß weiter weg vom Körper
function leg(hip, foot, col, colD, w, hind, splay = 0) {
  const [fx, fy] = foot, d = hind ? -1 : 1, k = w / 3.6;
  const knee = [hip[0] + d * 3.2 * k * (1 - 0.4 * splay), hip[1] + (fy - hip[1]) * (0.45 + 0.3 * splay)];
  const t = hind ? 1 : -1;
  const toes = [[t * 5.2, -0.2], [t * 4.4, -1.6], [t * 3.4, 1]].map(([tx, ty]) =>
    `<path d="M${f(fx)} ${f(fy)} L${f(fx + tx * k)} ${f(fy + ty * k)}" stroke="${KK.toe}" stroke-width="${f(1.1 * k)}" stroke-linecap="round"/>`).join('');
  return seg(hip, knee, w * 0.62, w * 0.48, col) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="${f(w * 0.48)}" fill="${col}"/>` +
    seg(knee, foot, w * 0.45, w * 0.36, colD) + toes + `<circle cx="${f(fx)}" cy="${f(fy)}" r="${f(w * 0.42)}" fill="${colD}"/>`;
}

// Grundform (Seitenansicht, Kopf links): Rückenlinie und Bauchlinie
const TOP = [[-32, -11], [-30, -15], [-25, -19.5], [-18, -20], [-13, -17], [-6, -15.5], [6, -14], [14, -10.5], [22, -6.5], [34, -2.6]];
const BOT = [[-32, -9.5], [-28, -7.2], [-20, -6.8], [-14, -6], [-6, -3.4], [6, -2.8], [16, -2], [34, -1.4]];
const DOTS = [[-6, 3, 1.3], [1, 2.2, 1.5], [8, 3.2, 1.2], [14, 2, 1.1], [20, 1.8, 0.9], [-2, 5.5, 0.9], [5, 6, 1], [12, 5, 0.8]];
const STAND = { u: 0, lift: 0 };

// o: rise (Vorderkörper hoch, 0..1), low (Körper flach am Boden, 0..1; Dösen), head (Kopf neigen, Grad, + = hoch),
// eye ('open'|'closed'|'happy'), mouth (0..1), tongue (0..1), tail (Schwanzspitze hoch/runter), breath,
// legs: { nf, nb, ff, fb } Fußzustände {u, lift} (n = nah, f = fern, f/b = Vorder-/Hinterbein)
// back = Rückansicht (gespiegelt, mehr Rücken, kein Bauch, kein Gesicht)
function pose(o = {}, back = false) {
  KK = { ...K, ...(LOOK.colors || {}) };
  const HC = { ...KK, ...(LOOK.head || {}) }, TC = { ...KK, ...(LOOK.tail || {}) };
  const rise = o.rise || 0, low = o.low || 0, br = o.breath || 0, legs = o.legs || {};
  // Vorderkörper hebt sich (vor x = -6 immer mehr), beim Dösen sinkt alles auf den Boden; der Schwanz kann sich heben
  const lift = (x) => (x < -6 ? rise * 7 * Math.min(1, (-6 - x) / 14) : 0) - low * (x < 16 ? 2.2 : 1) * Math.min(1, (34 - x) / 18);
  const tailUp = (x) => (x > 18 ? (o.tail || 0) * ((x - 18) / 16) ** 1.6 : 0);
  const top = (x) => lerp(TOP)(x) - lift(x) - tailUp(x) - (x > -12 && x < 12 ? 0.5 * br : 0);
  const bot = (x) => Math.min(-0.6, lerp(BOT)(x) - lift(x) * 0.85 - tailUp(x) + low * 1.6 * Math.min(1, (34 - x) / 18));
  const mid = (x) => top(x) + (bot(x) - top(x)) * (back ? 0.66 : 0.48);
  const hip = (x, dy) => [x, bot(x) - dy];
  // Kopf als eigene Drehung um den Hals (x -14)
  const headRot = o.head || 0;
  const xs = range(-32, 34, 1);
  const bodyXs = xs.filter((x) => x >= -14), headXs = range(-32, -13, 1);
  const legW = (n) => (n ? 3.6 : 3.4);
  const ff = legs.ff || STAND, fb = legs.fb || STAND, nf = legs.nf || STAND, nb = legs.nb || STAND;
  const spl = low;
  const footY = (c, near) => (near ? 0.5 : -0.5) - c.lift + (near ? spl * 1.2 : -spl * 1.4);
  const bob = o.bob || 0;
  const shadow = `<ellipse cx="1" cy="0" rx="${f(34 + 2 * low - bob * 0.6)}" ry="${f(5 - bob * 0.08)}" fill="${C.ink}" opacity="0.18"/>`;
  let s = '';
  // ferne Beine
  s += leg(hip(-12, 2), [-15 + ff.u - spl * 2, footY(ff, false)], KK.legD, KK.legD, 3.4, false, spl);
  s += leg(hip(13, 1), [17 + fb.u + spl * 2, footY(fb, false)], KK.legD, KK.legD, 3.2, true, spl);
  // Körper
  const body = (topF, botF, col, xs2 = xs) => poly(side(xs2, topF, botF), col);
  const rot = (svg) => headRot ? `<g transform="rotate(${f(headRot)} -14 ${f((top(-14) + bot(-14)) / 2)})">${svg}</g>` : svg;
  // Rumpf und Schwanz
  s += body(top, bot, KK.flank, bodyXs);
  if (!back) s += body((x) => mid(x) + 0.8, bot, KK.belly, range(-14, 30, 1));
  s += body(top, mid, KK.back, bodyXs);
  s += body(top, (x) => top(x) + (mid(x) - top(x)) * (back ? 0.55 : 0.4), KK.backL, range(-14, 24, 1));
  if (LOOK.tail) {
    // Schwanz in eigener Farbe (ab der Hüfte nach hinten)
    const tx = range(17, 34, 1);
    s += body(top, bot, TC.flank, tx) + body(top, mid, TC.back, tx) + body(top, (x) => top(x) + (mid(x) - top(x)) * (back ? 0.55 : 0.4), TC.backL, range(17, 24, 1));
  }
  if (LOOK.bands) for (const bx of [-10, -2, 6, 14, 22]) {
    const w = bx > 18 ? 2.4 : 3.2;
    s += poly([[bx - w / 2, top(bx - w / 2) + 0.2], [bx + w / 2, top(bx + w / 2) + 0.2], [bx + w / 2 + 0.8, mid(bx + w / 2)], [bx - w / 2 + 0.8, mid(bx - w / 2)]], LOOK.bands);
  }
  if (LOOK.stripes) for (const k of back ? [0.3, 0.75] : [0.28, 0.7]) {
    const pts = range(-13, LOOK.tail ? 18 : 32, 1).map((x) => `${x} ${f(top(x) + (mid(x) - top(x)) * k)}`);
    s += `<path d="M${pts.join(' L')}" fill="none" stroke="${LOOK.stripes}" stroke-width="1.1" stroke-linecap="round"/>`;
  }
  if (LOOK.dots !== false) for (const [x, dy, r] of DOTS) {
    const y = top(x) + dy * (back ? 1.25 : 1);
    s += `<circle cx="${x}" cy="${f(y)}" r="${r}" fill="${KK.dot}"/><circle cx="${x - 0.4}" cy="${f(y - 0.4)}" r="${f(r * 0.4)}" fill="${KK.speck}"/>`;
  }
  // Kopf
  let h = body(top, bot, HC.flank, headXs);
  if (!back) h += body((x) => mid(x) + 0.8, bot, HC.belly, range(-30, -13, 1));
  h += body(top, mid, HC.back, headXs) + body(top, (x) => top(x) + (mid(x) - top(x)) * (back ? 0.55 : 0.4), HC.backL, range(-28, -13, 1));
  if (back) {
    // von hinten: Augen als kleine Buckel oben am Kopf, ein Fleck im Nacken
    h += `<circle cx="-23" cy="${f(top(-23) + 1.6)}" r="1.5" fill="${C.ink}"/><circle cx="-17" cy="${f(top(-17) + 2.4)}" r="1.1" fill="${HC.dot}"/>`;
  } else {
    const ey = -15.2 - lift(-24.5);
    const m = o.mouth || 0, mouthY = -10.4 - lift(-27);
    if (m > 0.05) h += poly([[-31.6, mouthY + 0.2], [-22.5, mouthY - 0.6], [-31, mouthY + 2.6 * m]], KK.mouth);
    else h += `<path d="M-31.6 ${f(mouthY + 0.2)} Q-27 ${f(mouthY + 1.4)} -22.5 ${f(mouthY - 0.6)}" fill="none" stroke="${KK.mouth}" stroke-width="0.9" stroke-linecap="round"/>`;
    if ((o.tongue || 0) > 0.05) {
      const tx = -31.6 - 6 * o.tongue, ty = mouthY + 0.6;
      h += `<path d="M-31.4 ${f(mouthY + 0.4)} L${f(tx)} ${f(ty)} M${f(tx)} ${f(ty)} L${f(tx - 1.6)} ${f(ty - 1)} M${f(tx)} ${f(ty)} L${f(tx - 1.6)} ${f(ty + 1)}" fill="none" stroke="${KK.tongue}" stroke-width="0.9" stroke-linecap="round"/>`;
    }
    const e = o.eye || 'open';
    if (e === 'closed') h += `<path d="M-26.8 ${f(ey + 0.4)} Q-24.5 ${f(ey + 1.6)} -22.2 ${f(ey + 0.4)}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
    else if (e === 'happy') h += `<path d="M-26.8 ${f(ey + 0.8)} Q-24.5 ${f(ey - 1.6)} -22.2 ${f(ey + 0.8)}" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
    else h += `<circle cx="-24.5" cy="${f(ey)}" r="2.4" fill="${C.ink}"/><circle cx="-25.3" cy="${f(ey - 0.8)}" r="0.85" fill="${C.cream}"/><circle class="eyeM" cx="-24.5" cy="${f(ey)}" r="0" data-r="2.4"/>`;   // eyeM: Augenmarke
    h += `<circle cx="-30.2" cy="${f(-12.8 - lift(-30))}" r="0.55" fill="${C.ink}"/>`;
  }
  s += rot(h);
  // nahe Beine
  s += leg(hip(-15, 2), [-18 + nf.u - spl * 2.5, footY(nf, true)], KK.legN, KK.legD, 3.6, false, spl);
  s += leg(hip(12, 1), [15 + nb.u + spl * 2.5, footY(nb, true)], KK.legN, KK.legD, 3.4, true, spl);
  s = shadow + (bob ? `<g transform="translate(0 ${f(-bob)})">${s}</g>` : s);
  return back ? `<g transform="scale(-1 1)">${s}</g>` : s;
}


// ---------- Bewegungen ----------
// Kriechen: diagonale Beinpaare (nah vorn + fern hinten, dann die anderen), Körper wiegt leicht, Kopf nickt, Schwanz schwingt
const WALK = { A: 3.6, STANCE: 0.6, LIFT: 2.2, TILT: 0 };
const cycle = footCycle(WALK);
const TRAVEL = (2 * WALK.A) / WALK.STANCE;
const crawl = (p) => ({
  bob: 0.5 * Math.abs(Math.sin(TAU * p)), rise: 0.12 + 0.06 * Math.sin(TAU * p * 2), head: 1.5 * Math.sin(TAU * p * 2),
  tail: 1.2 * Math.sin(TAU * p - 1), legs: { nf: cycle(p), fb: cycle(p), ff: cycle(p + 0.5), nb: cycle(p + 0.5) },
});
// Wachsam (Schleife, 48): Vorderkörper oben; zwei Liegestütze (wie echte Echsen beim Imponieren), dann züngelt er
// dreimal schnell, schaut hoch und wieder herunter, blinzelt; die Schwanzspitze zuckt
function alert(p) {
  const push = bump(p, 0.04, 0.16) + bump(p, 0.18, 0.3);
  const flick = Math.max(bump(p, 0.4, 0.45), bump(p, 0.47, 0.52), bump(p, 0.54, 0.59));
  const look = 7 * bump(p, 0.64, 0.88) - 3 * bump(p, 0.9, 1);
  return {
    rise: 0.75 + 0.35 * push, head: 3 + look - 3 * push, tongue: flick, mouth: 0,
    eye: p > 0.92 && p < 0.95 ? 'closed' : 'open', breath: Math.sin(TAU * p * 3),
    tail: 1.6 * bump(p, 0.32, 0.4) - 1.2 * bump(p, 0.7, 0.78) + 0.8,
  };
}
// Dösen (Schleife, 48): flach, Augen zu, atmet langsam, Kopf sinkt ein wenig und hebt sich wieder
function doze(p) {
  const br = Math.sin(TAU * p);
  return { low: 1, head: -3 + 0.8 * br, eye: 'closed', breath: br, tail: 0.3 * Math.sin(TAU * p + 1) };
}
// Rufen (einmal, 24): Kopf hoch, Maul auf, ein leises Zischen (Maul flattert)
function callA(p) {
  const e = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return { rise: 0.3 + 0.7 * e, head: 10 * e, mouth: e * (0.7 + 0.3 * Math.sin(TAU * p * 4)), eye: 'open', tail: 1.5 * e };
}
// Freude beim Fang (einmal, 24): zwei kleine Hüpfer, Schwanz wippt, Augen zugekniffen
function joyA(p) {
  const hop = Math.abs(Math.sin(TAU * p * 2)) * 3.2;
  const tuck = { u: 0, lift: -hop * 0.35 };
  return { bob: hop, rise: 0.4 + 0.1 * hop, head: 4 * Math.sin(TAU * p * 2), eye: p > 0.05 && p < 0.95 ? 'happy' : 'open',
    mouth: 0.45 * bump(p, 0.1, 0.6), tail: 3 * Math.sin(TAU * p * 4), legs: { nf: tuck, nb: tuck, ff: tuck, fb: tuck } };
}
const front = (fn) => (p) => pose(fn(p));
const back = (fn) => (p) => pose(fn(p), true);

module.exports = {
  LOOK, RARE, setLook, pose, K, TRAVEL,
  walk: front(crawl), idle: front(alert), doze: front(doze), call: front(callA), joy: front(joyA),
  walkBack: back(crawl), idleBack: back(alert),
  icon: () => pose({}),
  CELL: { CW: 100, CH: 60, FX: 52, FY: 46 },
};
