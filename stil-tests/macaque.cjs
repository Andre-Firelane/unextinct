// Javaneraffe / Langschwanzmakak (Macaca fascicularis): von Seefahrern auf Mauritius eingeschleppt, fraß Dodo-Eier.
// Im Spiel ein Störenfried (nicht zu fangen): sitzt in Palmen, zieht zwischen ihnen umher, klaut Futter.
// Seitlich gesehen, Blick nach links (wie Dodo, Schildkröte, Skink), Fußpunkt (0,0). Eine Pose-Funktion für alles; die
// vier Entwürfe sind nur Einstellungen (VARIANTS), VARIANT wählt den fürs Spiel (siehe macaque-varianten.cjs).
const { C } = require('./chars.cjs');
const { TAU, f, bump, ik, bone } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: graubraun, helles Gesicht, langer Schwanz, Backenbart',
    fur: '#8C8270', furD: '#6E6556', furL: '#A89D88', belly: '#CFC5AE', face: '#DDB8A4', faceD: '#BE9682', skin: '#4E4237',
    head: 1, eye: 1.5, limb: 1, tail: 1.15, curl: 0.15, ruff: true, crest: false, grin: false },
  B: { label: 'Frech: großer Kopf, große Augen, warmes Braun, grinst',
    fur: '#9A7650', furD: '#7A5A3A', furL: '#B8946A', belly: '#E3CDA4', face: '#EBBBA3', faceD: '#CC957E', skin: '#5A4030',
    head: 1.3, eye: 2.3, limb: 0.88, tail: 0.95, curl: 0.55, ruff: false, crest: false, grin: true },
  C: { label: 'Schlank: lange Arme, Schwanz eingerollt, Haarschopf',
    fur: '#9E9580', furD: '#7C7462', furL: '#BAB19B', belly: '#DAD2BC', face: '#CDA493', faceD: '#AD8472', skin: '#4A4038',
    head: 0.95, eye: 1.5, limb: 1.18, tail: 1.4, curl: 0.85, ruff: false, crest: true, grin: false },
  D: { label: 'Kräftig: dunkelbraun, rosiges Gesicht, Backenbart, Schopf',
    fur: '#6E5440', furD: '#523E2F', furL: '#8A6C52', belly: '#CDB592', face: '#E09A88', faceD: '#C07A68', skin: '#3C2E24',
    head: 1.08, eye: 1.7, limb: 1, tail: 1.05, curl: 0.3, ruff: true, crest: true, grin: false },
};
const VARIANT = { id: 'A' };
const V = () => VARIANTS[VARIANT.id];

const FRUIT = '#E9876D', FRUIT_L = '#F2A285', LEAF = '#4E9A7E';
const fruit = (x, y, s = 0.6) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">
  <path d="M-6 0 C-6 -4 -3 -6 0 -6 C4 -6 6.5 -3 6.5 0 C6.5 4 3.5 6 0 6 C-3.5 6 -6 4 -6 0 Z" fill="${FRUIT}"/>
  <path d="M-6 0 C-6 -4 -3 -6 0 -6 C-2 -4 -3 -1 -2.5 3 C-4.5 2.5 -6 1.5 -6 0 Z" fill="${FRUIT_L}"/>
  <path d="M0.6 -6 C3 -9 6 -8 7 -6 C4.5 -5.4 2.5 -5.4 0.6 -6 Z" fill="${LEAF}"/></g>`;

// Kopf, Ursprung am Hals; Blick nach links. o: rot, eye ('open'|'closed'|'happy'), mouth (0..1), chew
function head(o) {
  const v = V(), e = o.eye || 'open', m = o.mouth || 0;
  let s = '';
  if (v.crest) s += `<path d="M-3 -12.5 L-1 -17 L1 -13.5 L3 -16.5 L4.5 -12 Z" fill="${v.furD}"/>`;
  s += `<path d="M-6.5 -10 C-5 -14 3 -14.5 6 -11 C8.5 -8 8 -2 5 0.5 C1 2.5 -5 2 -7 -1 Z" fill="${v.fur}"/>`;     // Schädel
  s += `<path d="M-6.5 -10 C-5 -14 3 -14.5 6 -11 C2 -12.5 -3 -12 -6.5 -10 Z" fill="${v.furL}"/>`;
  if (v.ruff) s += `<path d="M2 -6 L9 -4 L4.5 -2 L9 1 L3 1.5 Z" fill="${v.furL}"/>`;                    // Backenbart
  s += `<circle cx="3.5" cy="-6.5" r="2.1" fill="${v.faceD}"/>`;                                        // Ohr
  s += `<path d="M-8.5 -8.5 C-6 -10.5 -1 -10 0.5 -7 C1.5 -4 0.5 -0.5 -3 0.5 C-6 1 -9 -1 -9.5 -4 Z" fill="${v.face}"/>`; // Gesicht
  s += `<path d="M-9.5 -5 C-11.5 -5 -12.5 -3 -12 -1.5 C-11.2 0.5 -8.5 0.8 -6.5 0 C-6 -2 -7 -4.5 -9.5 -5 Z" fill="${v.faceD}"/>`;   // Schnauze
  s += `<circle cx="-11.2" cy="-2.6" r="0.5" fill="${v.skin}"/>`;
  if (m > 0.05) s += `<path d="M-11.5 -0.8 L-7 -0.4 L-10 ${f(1 + 2 * m)} Z" fill="#7A3E36"/>`;
  else if (v.grin) s += `<path d="M-11.5 -0.9 Q-9 1.2 -6.8 -0.6" fill="none" stroke="${v.skin}" stroke-width="0.8" stroke-linecap="round"/>`;
  else s += `<path d="M-11.3 -0.7 L-7.5 -0.4" stroke="${v.skin}" stroke-width="0.7" stroke-linecap="round"/>`;
  s += `<path d="M-8.8 -8.6 L-3.2 -9.2" stroke="${v.furD}" stroke-width="1.1" stroke-linecap="round"/>`;   // Brauenwulst
  const ex = -5.8, ey = -6.6, r = v.eye;
  if (e === 'closed') s += `<path d="M${f(ex - r)} ${ey} Q${ex} ${f(ey + r * 0.7)} ${f(ex + r)} ${ey}" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${f(ex - r)} ${f(ey + 0.4)} Q${ex} ${f(ey - r)} ${f(ex + r)} ${f(ey + 0.4)}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  else s += `<circle cx="${ex}" cy="${ey}" r="${r}" fill="${C.ink}"/><circle cx="${f(ex - r * 0.35)}" cy="${f(ey - r * 0.35)}" r="${f(r * 0.33)}" fill="${C.cream}"/>`;
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${v.head})">${s}</g>`;
}

// Schwanz ab der Hüfte: Richtung a (Grad, 0 = nach rechts, 90 = nach unten), Einrollen curl (Grad je Glied), Länge
function tail(H, a, curl) {
  const v = V(), n = 12, L = 30 * v.tail / n;
  let p = H, ang = a * Math.PI / 180, s = '';
  for (let i = 0; i < n; i++) {
    ang += (curl * (1 + v.curl * 2) * (i / n)) * Math.PI / 180;
    const q = [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L];
    const w = 3.4 - 2.4 * i / n;
    s += bone(p, q, w, w - 0.2, i > n - 3 ? v.furD : v.fur) + `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f((w - 0.2) / 2)}" fill="${i > n - 3 ? v.furD : v.fur}"/>`;
    p = q;
  }
  return s;
}

// Glied mit Gelenk: von A zum Ziel T (Längen l1, l2; bend +1/−1), Hand/Fuß als kleines Oval
// bend 'down': das Gelenk hängt nach unten (Arme vor der Brust, z. B. beim Fressen)
function limb(A, T, l1, l2, bend, col, w) {
  const v = V(), L1 = l1 * v.limb, L2 = l2 * v.limb;
  const J = bend === 'down' ? [ik(A, T, L1, L2, 1), ik(A, T, L1, L2, -1)].sort((a, b) => b[1] - a[1])[0] : ik(A, T, L1, L2, bend);
  return bone(A, J, w, w * 0.8, col) + `<circle cx="${f(J[0])}" cy="${f(J[1])}" r="${f(w * 0.4)}" fill="${col}"/>` +
    bone(J, T, w * 0.8, w * 0.6, col) + `<ellipse cx="${f(T[0])}" cy="${f(T[1])}" rx="${f(w * 0.55)}" ry="${f(w * 0.4)}" fill="${v.skin}"/>`;
}

// o: H (Hüfte), S (Schulter), bob, legN/legF/armN/armF: Ziele für Füße/Hände, kneeB/elbowB: Gelenkrichtung,
// tailA/tailCurl, head {rot, eye, mouth}, fruit: 'hands' | 'mouth' | null, shadow (false im Baum)
function pose(o) {
  const v = V(), b = o.bob || 0;
  const up = (p) => [p[0], p[1] - b];
  const H = up(o.H), S = up(o.S);
  const dx = S[0] - H[0], dy = S[1] - H[1], l = Math.hypot(dx, dy), n = [dy / l, -dx / l];   // n zeigt nach vorn/unten
  const neck = [S[0] + dx / l * 4 + n[0] * 1, S[1] + dy / l * 4 + n[1] * 1];
  let s = o.shadow === false ? '' : `<ellipse cx="0" cy="0" rx="17" ry="4" fill="${C.ink}" opacity="0.16"/>`;
  s += limb(S, o.armF, 9, 9, o.elbowB ?? 1, v.furD, 3.8) + limb(H, o.legF, 10, 10, o.kneeB ?? -1, v.furD, 4.6);
  s += tail(H, o.tailA, o.tailCurl || 0);
  s += bone(H, S, 13, 11, v.fur) + `<circle cx="${f(H[0])}" cy="${f(H[1])}" r="6.5" fill="${v.fur}"/><circle cx="${f(S[0])}" cy="${f(S[1])}" r="5.5" fill="${v.fur}"/>`;
  const mH = [H[0] + n[0] * 3.2, H[1] + n[1] * 3.2], mS = [S[0] + n[0] * 2.6, S[1] + n[1] * 2.6];
  s += bone(mH, mS, 6.5, 5.5, v.belly);
  const tH = [H[0] - n[0] * 3.4, H[1] - n[1] * 3.4], tS = [S[0] - n[0] * 3, S[1] - n[1] * 3];
  s += bone(tH, tS, 4, 3.5, v.furL);                                                     // Licht auf dem Rücken
  s += limb(H, o.legN, 10, 10, o.kneeB ?? -1, v.fur, 4.8);
  const hd = o.head || {};
  s += `<g transform="translate(${f(neck[0])} ${f(neck[1])})">${head(hd)}</g>`;
  if (o.fruit === 'mouth') s += fruit(neck[0] - 12 * v.head, neck[1] - 1.5 * v.head, 0.55);
  // Frucht in den Händen: liegt zwischen den Händen, die vordere Hand greift von vorn darum
  if (o.fruit === 'hands') s += fruit(o.armN[0] - 0.5, o.armN[1] - 2.2, 0.55);
  s += limb(S, o.armN, 9, 9, o.elbowB ?? 1, v.fur, 4);
  return s;
}

// ---------- Bewegungen ----------
// Sitzen (Schleife, 48; im Baum ohne Schatten): Knie hoch, Hände auf den Knien, schaut sich um, kratzt sich, Schwanz hängt
function sitP(p, tree = true) {
  const br = Math.sin(TAU * p), scr = bump(p, 0.6, 0.8);
  const look = 16 * bump(p, 0.1, 0.4) - 10 * bump(p, 0.42, 0.55);
  return {
    H: [5, -5], S: [1, -24 - 0.4 * br], legN: [-7, 0], legF: [-3, -0.5], kneeB: 1, elbowB: -1,
    armN: [-11, -6], armF: scr > 0.05 ? [3 - 3 * scr, -27 + 2 * Math.sin(TAU * p * 12)] : [-8, -5],
    tailA: 75, tailCurl: 2 + 2 * Math.sin(TAU * p), head: { rot: look, eye: p > 0.9 && p < 0.94 ? 'closed' : 'open' }, shadow: !tree,
  };
}
// Unruhig (Schleife, 24): auf allen vieren, wippt, reckt den Kopf zum nächsten Baum, Schwanz peitscht – gleich geht es los
function restlessP(p) {
  const bob = 1.5 * Math.abs(Math.sin(TAU * p * 2));
  return {
    bob, H: [9, -15], S: [-8, -19], legN: [11, 0], legF: [7, -1], armN: [-11, 0], armF: [-7, -1], kneeB: -1, elbowB: 1,
    tailA: -70 + 18 * Math.sin(TAU * p * 2), tailCurl: -6, head: { rot: -14 + 6 * Math.sin(TAU * p * 2), mouth: 0.4 * bump(p, 0.2, 0.45) }, shadow: false,
  };
}
// Laufen (Schleife, 12): Galopp, Vorder- und Hinterbeine paarweise, Schwanz hoch im Bogen
function runP(p, fr = null) {
  const c = (q) => ({ x: 7 * Math.cos(TAU * q), y: -Math.max(0, 4 * Math.sin(TAU * q)) });
  const a = c(p), h = c(p + 0.45);
  const bob = 2 * Math.abs(Math.sin(TAU * p));
  return {
    bob, H: [9, -15 + Math.sin(TAU * p) * 1.5], S: [-9, -17 - Math.sin(TAU * p) * 1.5],
    armN: [-12 + a.x, a.y + bob], armF: [-9 + a.x * 0.8, a.y - 1 + bob], legN: [11 + h.x, h.y + bob], legF: [13 + h.x * 0.8, h.y - 1 + bob],
    kneeB: -1, elbowB: 1, tailA: -60 + 8 * Math.sin(TAU * p), tailCurl: -9, head: { rot: -4 }, fruit: fr,
  };
}
// Klettern (Schleife, 12): senkrecht am Stamm, Hände und Füße greifen abwechselnd, Kopf schaut nach oben
function climbP(p, fr = null) {
  const k = Math.sin(TAU * p);
  return {
    H: [3, -9], S: [1, -27], armN: [-5, -35 - 3 * k], armF: [-2, -31 + 3 * k], legN: [-4, -1 + 3 * k], legF: [-1, -4 - 3 * k],
    kneeB: 1, elbowB: -1, tailA: 95, tailCurl: 3, head: { rot: 28 }, fruit: fr, shadow: false,
  };
}
// Fressen (Schleife, 24): sitzt im Baum, hält die Frucht mit beiden Händen am Maul und kaut
function eatP(p) {
  const chew = 0.5 + 0.5 * Math.sin(TAU * p * 3);
  return {
    H: [5, -5], S: [1, -24], legN: [-7, 0], legF: [-3, -0.5], kneeB: 1,
    armN: [-10, -21 - 1.5 * chew], armF: [-8, -22 - 1.5 * chew], elbowB: 'down', tailA: 75, tailCurl: 2,
    head: { rot: -10 + 3 * chew, mouth: chew > 0.6 ? 0.5 : 0 },
    fruit: 'hands', shadow: false,
  };
}

const ANIM = {
  sit: (p) => pose(sitP(p)), sitGround: (p) => pose(sitP(p, false)), restless: (p) => pose(restlessP(p)),
  run: (p) => pose(runP(p)), runFruit: (p) => pose(runP(p, 'mouth')),
  climb: (p) => pose(climbP(p)), climbFruit: (p) => pose(climbP(p, 'mouth')), eat: (p) => pose(eatP(p)),
};
// Laufweg pro Galoppsprung (in Figur-Einheiten), für die Bildrate beim Laufen
const TRAVEL = 20;
module.exports = { VARIANTS, VARIANT, TRAVEL, pose, sitP, restlessP, runP, climbP, eatP, ...ANIM, idle: ANIM.sitGround,
  CELL: { CW: 90, CH: 84, FX: 45, FY: 54 } };
