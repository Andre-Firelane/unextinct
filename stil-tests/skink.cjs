// Riesenskink (Réunion/Mauritius), schräg von oben gesehen: Echsen liest man am besten von oben. Der Körper wird in
// eigenen Koordinaten entlang der Laufrichtung gebaut (x = vorn, y = links) und dann in die Bodenebene der Iso-Ansicht
// gelegt, genau wie die Kacheln. Vorder- und Rückansicht sind dieselbe Echse, nur in die andere Richtung gedreht.
// Vorn = Blick nach unten links (wie Dodo und Schildkröte), hinten = nach oben rechts.
const { C } = require('./chars.cjs');
const { TAU, f, bump } = require('./rig.cjs');

const K = {
  body: '#8A7B4C', bodyL: '#A6966A', side: '#6B5E39', belly: '#C9B98A', band: '#5C5131', head: '#94845A',
  leg: '#7A6C42', legD: '#5E5233', eye: C.ink, tongue: '#D9573F', mouth: '#7A3E36',
};
// Bodenebene: eigene Einheit 1 = 1 Weltpixel entlang der Kachelachsen (Iso: x-Achse (−32,16), y-Achse (32,16) je Kachel)
const U = 1 / Math.hypot(32, 16);
const FRONT = [-32 * U, 16 * U, -32 * U, -16 * U];        // vorn: Kopf nach unten links; links = nach oben links
const BACK = [32 * U, -16 * U, 32 * U, 16 * U];           // hinten: Kopf nach oben rechts
const S = 1.15;                                           // Größe (eigene Einheiten → Welt)
const P = (m, x, y, z = 0) => [(m[0] * x + m[2] * y) * S, (m[1] * x + m[3] * y) * S - z];
const poly = (pts, col) => `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${col}"/>`;

// Wirbelsäule von der Schwanzspitze (x −40) bis zur Schnauze (x 26); Breite je Stelle
// kräftig: breiter Rumpf, dicker Kopf mit runder Schnauze, dicker Schwanzansatz (Riesenskink, keine zierliche Eidechse)
const WIDTH = (x) => x > 19 ? 6.6 * Math.sqrt(Math.max(0, (27 - x) / 8)) + 0.8
  : x > 13 ? 6.4 : x > -10 ? 9 + 1.4 * Math.sin(Math.PI * (x + 10) / 23) : Math.max(1, 9 * ((x + 40) / 30) ** 0.8);
const XS = []; for (let x = -40; x <= 27; x += 1.5) XS.push(x);

// o: wave (Schlängeln), ph, h (Höhe des Körpers, vorn/hinten), legs (Fußzustände), head (seitliche Kopfdrehung),
// eye ('open'|'closed'|'happy'), mouth (0..1), tongue (0..1), splay (Beine seitlich gestreckt, Dösen), breath, tail
function lizard(m, o) {
  const off = (x) => o.wave * Math.sin(TAU * (x / 46) - o.ph) * Math.min(1, (x + 44) / 30) + (x > 14 ? o.head * (x - 14) / 12 : 0)
    + (x < -20 ? o.tail * ((-20 - x) / 20) ** 1.5 : 0);
  const hAt = (x) => (x < -12 ? o.hB * Math.max(0.15, (x + 40) / 28) : o.hB) + (o.hF - o.hB) * Math.max(0, Math.min(1, (x + 10) / 30));
  const w = (x) => WIDTH(x) * (1 + (x > -10 && x < 12 ? 0.05 * o.breath : 0));
  const L = XS.map((x) => [x, off(x) + w(x)]), R = XS.map((x) => [x, off(x) - w(x)]).reverse();
  const outline = [...L, ...R];
  let s = '';
  // Schatten auf dem Boden
  s += poly(outline.map(([x, y]) => P(m, x, y * 1.25)), `${C.ink}`).replace('fill=', 'opacity="0.16" fill=');
  // Beine: Ansatz an der Körperseite, Fuß auf dem Boden (Ellenbogen nach außen)
  const legs = [[12, 1, o.legs[0]], [12, -1, o.legs[1]], [-9, 1, o.legs[2]], [-9, -1, o.legs[3]]];
  for (const [lx, side, c] of legs) {
    const sx = lx + c.u * 0.3, base = off(lx);
    const hip = [sx, base + side * (w(lx) - 1)];
    const reach = 6 + 5 * o.splay;
    const foot = [lx + c.u + (o.splay ? -2 : 0), base + side * (w(lx) + reach)];
    const knee = [lx + c.u * 0.5 + 1.5, base + side * (w(lx) + reach * 0.55)];
    const zH = hAt(lx), zK = zH * 0.7 + c.lift, zF = c.lift;
    const col = side > 0 ? K.legD : K.leg;
    const segs = [[hip, zH, knee, zK], [knee, zK, foot, zF]];
    for (const [a, za, b, zb] of segs) {
      const A = P(m, a[0], a[1], za), B = P(m, b[0], b[1], zb), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l * 2.2, ny = dx / l * 2.2;
      s += poly([[A[0] + nx, A[1] + ny], [B[0] + nx * 0.8, B[1] + ny * 0.8], [B[0] - nx * 0.8, B[1] - ny * 0.8], [A[0] - nx, A[1] - ny]], col);
    }
    const F = P(m, foot[0], foot[1], zF);
    s += `<circle cx="${f(F[0])}" cy="${f(F[1])}" r="2.4" fill="${col}"/>`;
  }
  // Körperseite (Dicke) und Rücken
  // Flanke: dieselbe Form tiefer (knapp über dem Boden) in der Seitenfarbe, darüber der Rücken: gibt Volumen
  s += poly(outline.map(([x, y]) => P(m, x, y, hAt(x) * 0.12)), K.belly);
  s += poly(outline.map(([x, y]) => P(m, x, y, hAt(x) * 0.3)), K.side);
  s += poly(outline.map(([x, y]) => P(m, x, y, hAt(x) * 0.7)), K.side);
  s += poly(outline.map(([x, y]) => P(m, x, y, hAt(x))), K.body);
  // heller Rückenstreifen (Licht von oben links) und dunkle Querbänder
  const mid = XS.filter((x) => x > -30 && x < 18);
  s += poly([...mid.map((x) => P(m, x, off(x) + w(x) * 0.55, hAt(x))), ...mid.slice().reverse().map((x) => P(m, x, off(x) + w(x) * 0.1, hAt(x)))], K.bodyL);
  for (const bx of [-24, -14, -4, 6]) {
    const a = bx, b = bx + 3;
    s += poly([P(m, a, off(a) + w(a) * 0.95, hAt(a)), P(m, b, off(b) + w(b) * 0.95, hAt(b)), P(m, b, off(b) - w(b) * 0.95, hAt(b)), P(m, a, off(a) - w(a) * 0.95, hAt(a))], K.band);
  }
  // Kopf: etwas heller, Augen an beiden Seiten, Maul und Zunge vorn
  const hx = 20, ho = off(hx), hz = hAt(hx);
  const eyeAt = (side) => P(m, 20.5, ho + side * 4.4, hz + 0.6);
  const eye = (side) => {
    const [ex, ey] = eyeAt(side);
    if (o.eye === 'closed') return `<path d="M${f(ex - 1.6)} ${f(ey)} L${f(ex + 1.6)} ${f(ey)}" stroke="${K.eye}" stroke-width="0.9" stroke-linecap="round"/>`;
    if (o.eye === 'happy') return `<path d="M${f(ex - 1.6)} ${f(ey + 0.6)} Q${f(ex)} ${f(ey - 1.2)} ${f(ex + 1.6)} ${f(ey + 0.6)}" fill="none" stroke="${K.eye}" stroke-width="0.9" stroke-linecap="round"/>`;
    return `<circle cx="${f(ex)}" cy="${f(ey)}" r="1.3" fill="${K.eye}"/><circle cx="${f(ex - 0.4)}" cy="${f(ey - 0.4)}" r="0.4" fill="${C.cream}"/>`;
  };
  const tipX = 26 + o.head * 0.5;
  if (o.tongue > 0.05) {
    const t0 = P(m, tipX, off(26), hz), t1 = P(m, tipX + 6 * o.tongue, off(26) + 1, hz - 0.5), t2 = P(m, tipX + 6 * o.tongue, off(26) - 1, hz - 0.5);
    s += `<path d="M${f(t0[0])} ${f(t0[1])} L${f(t1[0])} ${f(t1[1])} M${f(t0[0])} ${f(t0[1])} L${f(t2[0])} ${f(t2[1])}" stroke="${K.tongue}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  if (o.mouth > 0.05) {
    const a = P(m, 18, ho + 2.6, hz), b = P(m, tipX + 0.5, off(26), hz + 1.5 * o.mouth), c = P(m, 18, ho - 2.6, hz);
    s += poly([a, b, c], K.mouth);
  }
  s += eye(1) + eye(-1);
  return s;
}

const STAND = { u: 0, lift: 0 };
// Kriechen: diagonale Beinpaare, Körper schlängelt, Schwanz schwingt nach
function crawl(p) {
  const leg = (q) => { q = ((q % 1) + 1) % 1; return q < 0.6 ? { u: 5 - 10 * q / 0.6, lift: 0 } : { u: -5 + 10 * (q - 0.6) / 0.4, lift: 1.6 * Math.sin(Math.PI * (q - 0.6) / 0.4) }; };
  return { wave: 3.2, ph: TAU * p, hF: 10, hB: 8, legs: [leg(p), leg(p + 0.5), leg(p + 0.5), leg(p)], head: -1.2 * Math.sin(TAU * p), eye: 'open', mouth: 0, tongue: 0, splay: 0, breath: 0, tail: 2 * Math.sin(TAU * p - 1) };
}
// Wachsam (Schleife, 48): Vorderkörper hoch, Kopf dreht sich, Zunge züngelt zweimal
function alert(p) {
  const look = 3 * Math.sin(TAU * p) * bump(p, 0.1, 0.9);
  return { wave: 1.2, ph: 1, hF: 17, hB: 8, legs: [STAND, STAND, STAND, STAND], head: look, eye: p > 0.62 && p < 0.66 ? 'closed' : 'open', mouth: 0,
    tongue: bump(p, 0.3, 0.38) + bump(p, 0.75, 0.83), splay: 0, breath: Math.sin(TAU * p * 2), tail: 1.5 * Math.sin(TAU * p) };
}
// Dösen (Schleife, 48): flach, Beine seitlich gestreckt, Augen zu, langsam atmen
function doze(p) {
  return { wave: 2, ph: 0.6, hF: 6, hB: 5, legs: [STAND, STAND, STAND, STAND], head: 0.8 * Math.sin(TAU * p), eye: 'closed', mouth: 0,
    tongue: 0, splay: 1, breath: Math.sin(TAU * p), tail: 0.8 * Math.sin(TAU * p + 1) };
}
// Rufen (einmal, 24): Kopf hoch, Maul auf (ein leises Zischen)
function callA(p) {
  const e = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return { wave: 1, ph: 1, hF: 10 + 8 * e, hB: 8, legs: [STAND, STAND, STAND, STAND], head: 0, eye: 'open', mouth: e * (0.7 + 0.3 * Math.sin(TAU * p * 4)), tongue: 0, splay: 0, breath: 0, tail: 0 };
}
// Freude beim Fang (einmal, 24): Schwanz wedelt, kleiner Hüpfer, Augen zugekniffen
function joyA(p) {
  const hop = Math.abs(Math.sin(TAU * p * 2)) * 3;
  return { wave: 2.4, ph: TAU * p * 3, hF: 10 + hop, hB: 8 + hop * 0.6, legs: [STAND, STAND, STAND, STAND], head: 1.5 * Math.sin(TAU * p * 2), eye: p > 0.05 && p < 0.95 ? 'happy' : 'open',
    mouth: 0.5 * bump(p, 0.1, 0.6), tongue: 0, splay: 0, breath: 0, tail: 6 * Math.sin(TAU * p * 4) };
}

const front = (fn) => (p) => lizard(FRONT, fn(p));
const back = (fn) => (p) => lizard(BACK, fn(p));
// Laufweg pro Bewegungszyklus (Füße 10 Einheiten in der Standphase 60 %): 10 / 0.6 × Größe
const TRAVEL = (10 / 0.6) * S;
module.exports = {
  walk: front(crawl), idle: front(alert), doze: front(doze), call: front(callA), joy: front(joyA),
  walkBack: back(crawl), idleBack: back(alert), TRAVEL,
  CELL: { CW: 100, CH: 70, FX: 50, FY: 42 },
};
