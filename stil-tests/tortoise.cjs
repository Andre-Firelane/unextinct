// Mauritius-Riesenschildkröte (Cylindraspis), schräg von vorn mit Blick nach links (wie der Dodo), dazu Rückansicht.
// Kuppelpanzer aus kantigen Platten, Licht von oben links. Kopf und Beine liegen HINTER dem Panzer: beim Zurückziehen
// (hide) gleiten sie darunter und verschwinden, der Panzer sinkt auf den Boden.
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL } = require('./rig.cjs');

const T = {
  shell: '#8E7B5C', shellL: '#A8936F', shellD: '#6F5F46', rim: '#5E503B', plate: '#9C8865',
  skin: '#9C9282', skinL: '#B3A998', skinD: '#7E7566', claw: '#E3D6BC', mouth: '#5B3A30',
};
const WALK = { A: 4.2, STANCE: 0.62, LIFT: 2.4, TILT: 0 };
const DIR = [1, -0.5];                 // Fuß schiebt in der Standphase nach hinten (oben rechts), wie beim Dodo
const cycle = footCycle(WALK);
// Größe: 10 % kleiner als zuerst (Andre, 3. Dezember 2026: neben dem Zwergflusspferd, das größer sein soll)
const SIZE = 0.9;
const TRAVEL = (2 * WALK.A) / WALK.STANCE * SIZE;

// Stummelbein (Säule mit Krallen). top = Ansatz unter dem Panzer, base = Fußpunkt im Stand
function leg(c, top, base, col, colD, hide, dir = DIR) {
  const fx = base[0] + dir[0] * c.u + 4 * hide * Math.sign(-top[0] || 1) * 0.5;
  const fy = base[1] + dir[1] * c.u - c.lift - 9 * hide;
  const tx = top[0], ty = top[1] - 6 * hide;
  return `<path d="M${f(tx - 5)} ${f(ty)} L${f(tx + 5)} ${f(ty)} L${f(fx + 5.5)} ${f(fy - 1)} L${f(fx + 5)} ${f(fy + 1)} L${f(fx - 5.5)} ${f(fy + 1)} L${f(fx - 5.5)} ${f(fy - 1)} Z" fill="${col}"/>` +
    `<path d="M${f(tx + 1.5)} ${f(ty)} L${f(tx + 5)} ${f(ty)} L${f(fx + 5.5)} ${f(fy - 1)} L${f(fx + 5)} ${f(fy + 1)} L${f(fx + 2)} ${f(fy + 1)} Z" fill="${colD}"/>` +
    `<path d="M${f(fx - 5.5)} ${f(fy + 1)} L${f(fx - 4)} ${f(fy - 1.5)} L${f(fx - 2.5)} ${f(fy + 1)} Z M${f(fx - 1.5)} ${f(fy + 1)} L${f(fx)} ${f(fy - 1.5)} L${f(fx + 1.5)} ${f(fy + 1)} Z" fill="${T.claw}"/>`;
}

// Kopf mit Hals, Ursprung am Halsansatz unter dem Panzer. o.open: Maul (0..1), o.eye: 'open'|'blink'|'happy'
function head(o) {
  const op = o.open || 0;
  const eye = o.eye === 'none' ? '' : o.eye === 'happy'
    ? `<path d="M-23.6 -10.6 Q-21.6 -13 -19.6 -10.6" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`
    : o.eye === 'blink'
    ? `<path d="M-23.4 -11 Q-21.6 -9.8 -19.8 -11" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`
    : `<circle cx="-21.6" cy="-11.2" r="1.9" fill="${C.ink}"/><circle cx="-22.1" cy="-11.8" r="0.6" fill="${C.cream}"/>`;
  return `
    <path d="M4 -6 L-2 -9 L-12 -11 L-15 -5 L-6 -1 L4 2 Z" fill="${T.skin}"/>
    <path d="M-15 -5 L-6 -1 L4 2 L4 -1 L-8 -4 Z" fill="${T.skinD}"/>
    <path d="M-6 -8 L-3 -5 M-9 -9 L-7 -5" stroke="${T.skinD}" stroke-width="0.9" stroke-linecap="round"/>
    <g transform="rotate(${f(-14 * op)} -15 -7)">
      <path d="M-15 -7 L-27 -6.6 L-29.5 -4.8 L-26 -3 L-15 -3.2 Z" fill="${T.skinD}"/>
    </g>
    ${op > 0.05 ? `<path d="M-15 -7 L-28 -7.2 L-26 -5 Z" fill="${T.mouth}"/>` : ''}
    <path d="M-11 -12 L-17 -16.4 L-25 -15.6 L-29.6 -11.6 L-30 -7.4 L-27 -6.6 L-15 -7 L-10 -6 Z" fill="${T.skin}"/>
    <path d="M-17 -16.4 L-25 -15.6 L-29.6 -11.6 L-24 -12.6 L-16 -13.4 Z" fill="${T.skinL}"/>
    <path d="M-30 -7.4 L-27 -6.6 L-15 -7" fill="none" stroke="${T.mouth}" stroke-width="0.8" stroke-linecap="round"/>
    <circle cx="-28.2" cy="-10.4" r="0.6" fill="${C.ink}"/>
    ${eye}`;
}

// ---- Panzer: hohe Kuppel aus einzelnen Hornplatten ----
// Die Kuppel ist in Fugenfarbe gefüllt; darauf liegen die Platten etwas kleiner, sodass dunkle Fugen bleiben. Jede Platte
// hat einen helleren Kern (Wachstumsring). Licht von oben links: links oben hell, rechts im Schatten. Vorn ist der Rand
// über dem Hals leicht aufgebogen, unten läuft ein Rand aus kleinen Randplatten mit gezackter Kante.
const DOME = 'M-37 -10 L-38 -20 L-34 -33 L-25 -45 L-11 -53 L5 -55 L20 -51 L31 -42 L37 -29 L39 -16 L33 -8 L-30 -7 Z';
const RIM = 'M-37 -10 L-38 -20 L-33 -17.5 L-24 -14.5 L-10 -13.5 L6 -13.5 L20 -14.5 L31 -16.5 L39 -19 L39 -16 L33 -8 L-30 -7 Z';
const TONES = {
  lit: ['#AE9873', '#C2AC85'], mid: ['#917D5D', '#A48F6C'], dark: ['#71604A', '#806E55'],
};
const SEAM = '#594B38';
const hexPts = (cx, cy, rx, ry, k) => {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    pts.push(`${f(cx + Math.cos(a) * rx * k)} ${f(cy + Math.sin(a) * ry * k)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
};
// Reihen von vorn (links) nach hinten (rechts): oben die Rückenplatten, darunter zwei Reihen Seitenplatten
const PLATES = [
  [-20, -43, 8.6, 6.4], [-5, -48.5, 8.8, 6.2], [11, -48.5, 8.8, 6.2], [25, -42, 8.4, 6.4],
  [-30, -31, 7.6, 7], [-15, -34.5, 8.4, 7.2], [1, -36.5, 8.6, 7.2], [17, -35.5, 8.4, 7.2], [31, -30, 7.6, 7],
  [-24, -22.5, 7.8, 5.4], [-8, -24.5, 8.2, 5.6], [8, -24.5, 8.2, 5.6], [23, -23, 7.8, 5.4], [36, -22, 5.6, 5],
];
const tone = (x, y) => (x > 16 ? 'dark' : x < -6 && y < -26 ? 'lit' : x < -18 ? 'lit' : 'mid');
let SHELL_SVG = '';
for (const [x, y, rx, ry] of PLATES) {
  const [base, core] = TONES[tone(x, y)];
  SHELL_SVG += `<path d="${hexPts(x, y, rx, ry, 0.9)}" fill="${base}"/><path d="${hexPts(x - 0.6, y - 0.5, rx, ry, 0.5)}" fill="${core}"/>`;
}
// Randplatten mit gezackter Unterkante (jede Platte unten leicht spitz)
let RIM_SVG = '';
const RX = [-37, -30, -23, -16, -9, -2, 5, 12, 19, 26, 33, 39];
for (let i = 0; i + 1 < RX.length; i++) {
  const a = RX[i], b = RX[i + 1], m = (a + b) / 2;
  const topA = -17.5 + (a + 37) * 0.0, yTop = (x) => (x < -33 ? -19 + (x + 37) * 0.4 : -15.5 + Math.abs(x - 0) * 0.04 + (x > 20 ? (x - 20) * 0.16 : 0));
  const yBot = (x) => -7.5 - (x > 30 ? (x - 30) * 0.15 : 0) - (x < -30 ? (-30 - x) * 0.35 : 0);
  const col = m > 16 ? '#5E503B' : m < -20 ? '#7C6A50' : '#6B5B44';
  RIM_SVG += `<path d="M${f(a + 0.5)} ${f(yTop(a) + 0.6)} L${f(b - 0.5)} ${f(yTop(b) + 0.6)} L${f(b - 0.6)} ${f(yBot(b) - 0.8)} L${f(m)} ${f(yBot(m) + 0.6)} L${f(a + 0.6)} ${f(yBot(a) - 0.8)} Z" fill="${col}"/>`;
}
function shell(bob) {
  return `<g transform="translate(0 ${f(bob)})">
    <path d="${DOME}" fill="${SEAM}"/>
    <clipPath id="tsDome"><path d="${DOME}"/></clipPath>
    <g clip-path="url(#tsDome)">${SHELL_SVG}</g>
    <path d="${RIM}" fill="${SEAM}"/>
    ${RIM_SVG}
    <path d="M-38 -20 L-34 -33 L-25 -45 L-11 -53 L5 -55 L-8 -52 L-22 -44 L-31 -32 L-35.5 -20 Z" fill="#D2BE97" opacity="0.55"/>
  </g>`;
}

// o: bob, roll, near/far (Fußzustände vorn/hinten), head {x,y,rot}, open, eye, hide (0 draußen … 1 ganz drin)
function pose(o) {
  const h = o.hide || 0;
  const hd = o.head || { x: 0, y: 0, rot: 0 };
  const hx = hd.x + 22 * h, hy = hd.y + 3 * h, hs = 1.2 * (1 - 0.25 * h);
  return `<g transform="scale(${SIZE})">
  <ellipse cx="0" cy="0" rx="${f(38 - 2 * h)}" ry="10" fill="${C.ink}" opacity="0.16"/>
  <g transform="rotate(${f(o.roll || 0)} 0 -10)">
    ${leg(o.farFront, [-12, -14 + o.bob], [-12, -4], T.skinD, T.rim, h)}
    ${leg(o.farBack, [24, -15 + o.bob], [24, -5], T.skinD, T.rim, h)}
    ${leg(o.nearBack, [14, -12 + o.bob], [14, 1], T.skin, T.skinD, h)}
    ${leg(o.nearFront, [-22, -11 + o.bob], [-22, 0], T.skin, T.skinD, h)}
    <g transform="translate(${f(-26 + hx)} ${f(-14 + hy + o.bob)}) rotate(${f(hd.rot)} 4 0) scale(${f(hs)})">${head({ open: o.open, eye: o.eye })}</g>
    ${shell(o.bob + 3 * h)}
  </g></g>`;
}

function legsWalk(p) { return { nearFront: cycle(p), farBack: cycle(p), farFront: cycle(p + 0.5), nearBack: cycle(p + 0.5) }; }
const still = () => ({ nearFront: STILL, farBack: STILL, farFront: STILL, nearBack: STILL });

// Laufen: gemächlich, Panzer schaukelt, Kopf nickt im Schritt
function walk(p) {
  return pose({
    bob: -0.7 * Math.abs(Math.sin(TAU * p)), roll: 1.6 * Math.sin(TAU * p),
    ...legsWalk(p), head: { x: -1.4 * Math.cos(2 * TAU * p), y: 0.4 * Math.sin(2 * TAU * p), rot: 0 },
  });
}
// Ruhe: atmet (Kopf leicht vor und zurück), schaut sich um, blinzelt
function idle(p) {
  const br = Math.sin(TAU * p);
  return pose({
    bob: -0.3 * (0.5 + 0.5 * br), roll: 0, ...still(),
    head: { x: -0.8 * br, y: 0, rot: -6 * bump(p, 0.35, 0.65) + 4 * bump(p, 0.7, 0.9) },
    eye: p >= 0.12 && p < 0.16 ? 'blink' : 'open',
  });
}
// Zurückziehen (12 Bilder, vorwärts = hinein, rückwärts abgespielt = heraus)
function hide(p) {
  const h = Math.min(1, p * 12 / 11);
  const e = h * h * (3 - 2 * h);
  return pose({ bob: 0, roll: 0, ...still(), head: { x: 0, y: 0, rot: 0 }, hide: e, eye: e > 0.3 ? 'blink' : 'open' });
}
// Fressen (Schleife, 24 Bilder): Kopf gesenkt, Maul auf und zu
function eat(p) {
  const chew = 0.5 + 0.5 * Math.sin(TAU * p * 3);
  return pose({
    bob: 0.4, roll: -1, ...still(),
    head: { x: -2, y: 5 + 0.8 * chew, rot: -16 + 3 * chew }, open: chew > 0.55 ? (chew - 0.55) / 0.45 : 0,
    eye: p >= 0.5 && p < 0.56 ? 'blink' : 'open',
  });
}
// Rufen (einmal, 24 Bilder): Hals gestreckt, Kopf hoch, Maul auf (ein tiefes Brummen)
function call(p) {
  const e = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return pose({
    bob: -1 * e, roll: 0, ...still(),
    head: { x: -4 * e, y: -4 * e, rot: 18 * e }, open: e * (0.75 + 0.25 * Math.sin(TAU * p * 4)),
  });
}
// Freude beim Fang (einmal, 24 Bilder): Kopf wippt zweimal hoch, Füße tippeln, Augen zugekniffen
function joy(p) {
  const nod = Math.abs(Math.sin(TAU * p * 2));
  const tap = (k) => ({ u: 0, lift: 2.5 * Math.max(0, Math.sin(TAU * p * 4 + k)), tilt: 0 });
  return pose({
    bob: -1.5 * nod, roll: 2 * Math.sin(TAU * p * 2), nearFront: tap(0), farBack: tap(0), farFront: tap(Math.PI), nearBack: tap(Math.PI),
    head: { x: -2 * nod, y: -3 * nod, rot: 14 * nod }, open: 0.5 * bump(p, 0.1, 0.6), eye: p > 0.05 && p < 0.95 ? 'happy' : 'open',
  });
}

// ---- Rückansicht: Blick nach oben rechts (weg vom Betrachter) ----
const DIR_B = [-1, 0.5];
function poseBack(o) {
  const hd = o.head || { x: 0, y: 0, rot: 0 };
  return `<g transform="scale(${SIZE})">
  <ellipse cx="0" cy="0" rx="38" ry="10" fill="${C.ink}" opacity="0.16"/>
  <g transform="rotate(${f(o.roll || 0)} 0 -10)">
    <g transform="translate(${f(19 + hd.x)} ${f(-27 + hd.y + o.bob)}) rotate(${f(hd.rot - 16)}) scale(-0.88 0.88)">${head({ eye: 'none' })}</g>
    ${leg(o.farFront, [-14, -15 + o.bob], [-16, -6], T.skinD, T.rim, 0, DIR_B)}
    ${leg(o.farBack, [22, -15 + o.bob], [22, -6], T.skinD, T.rim, 0, DIR_B)}
    ${leg(o.nearBack, [-18, -11 + o.bob], [-18, 0], T.skin, T.skinD, 0, DIR_B)}
    ${leg(o.nearFront, [16, -11 + o.bob], [17, 1], T.skin, T.skinD, 0, DIR_B)}
    ${shell(o.bob)}
    <path d="M-29 ${f(-9 + o.bob)} L-35 ${f(-4 + o.bob)} L-27 ${f(-6 + o.bob)} Z" fill="${T.skinD}"/>
  </g></g>`;
}
function walkBack(p) {
  const c = footCycle({ ...WALK, TILT: 0 });
  return poseBack({
    bob: -0.7 * Math.abs(Math.sin(TAU * p)), roll: -1.6 * Math.sin(TAU * p),
    nearFront: c(p), farBack: c(p), farFront: c(p + 0.5), nearBack: c(p + 0.5),
    head: { x: 1.2 * Math.cos(2 * TAU * p), y: -0.6 * Math.cos(2 * TAU * p), rot: 0 },
  });
}
function idleBack(p) {
  const br = Math.sin(TAU * p);
  return poseBack({ bob: -0.3 * (0.5 + 0.5 * br), roll: 0, ...still(), head: { x: 0.8 * br, y: -0.4 * br, rot: 5 * bump(p, 0.4, 0.7) } });
}

module.exports = { SIZE, pose, walk, idle, hide, eat, call, joy, poseBack, walkBack, idleBack, TRAVEL, DIR, DIR_B, T,
  CELL: { CW: 130, CH: 72, FX: 70, FY: 62 } };
