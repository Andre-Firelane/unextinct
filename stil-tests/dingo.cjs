// Dingo (Australien, plan.md 6f, Störenfried, nicht zu fangen): schlanker Wildhund, Stehohren, buschiger Schwanz,
// weiße Pfoten und Schwanzspitze. Streunt in kleinen Rudeln, schnüffelt nach Futter und Wasser, jagt das Känguru.
// Seitlich, Blick nach links, Fußpunkt (0,0). Eine Pose-Funktion; die vier Entwürfe sind nur Einstellungen (VARIANTS),
// siehe dingo-varianten.cjs.
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: rotgelb, schlank, hochbeinig, weiße Socken, Brust und Schwanzspitze',
    fur: '#C98A48', furD: '#A56C34', furL: '#DDA566', belly: '#F2E2C4', nose: '#2E2420', mark: '#7A4E2A', eyeCol: '#C88A2E',
    head: 1, eye: 1, ears: 1, leg: 1, body: 1, socks: true },
  B: { label: 'Freundlich: großer Kopf, große Augen, große Ohren, sandgelb, rundlich, dicker Plüschschwanz',
    fur: '#DDAA62', furD: '#BE8C48', furL: '#EDC488', belly: '#FAF0DC', nose: '#4A3028', mark: '#9A6A38',
    head: 1.35, eye: 2, ears: 1.3, leg: 0.85, body: 0.95, round: true, cute: true, socks: true, plush: true },
  C: { label: 'Kantig (wie Säbelzahn und Mammut): rostrot, dunkler Sattel, helle Wangen, schmale Schnauze',
    fur: '#BC6E3A', furD: '#94522A', furL: '#D48A54', belly: '#EED8B8', nose: '#2A201C', mark: '#5E3420', eyeCol: '#D89A36',
    head: 1.1, eye: 1.25, ears: 1.1, leg: 1.05, body: 1, angular: true, saddle: '#7E4424', socks: true, cheek: true },
  D: { label: 'Frech: schwarz-lohfarben (echte Farbe), helle Maske über den Augen, struppiger Nacken, wacher Blick',
    fur: '#3A3230', furD: '#2A2422', furL: '#54493F', belly: '#E0B47A', nose: '#1A1614', mark: '#1A1614', eyeCol: '#E0A040',
    head: 1.12, eye: 1.35, ears: 1.1, leg: 1, body: 1, tan: '#D09A5C', mask: true, scruff: true },
};
// Mischungen (Andre, 18. Dezember 2026): Form von C, Farbe von A, etwas größere Ohren, kleiner
const A0 = VARIANTS.A, C0 = VARIANTS.C;
const colA = { fur: A0.fur, furD: A0.furD, furL: A0.furL, belly: A0.belly, nose: A0.nose, mark: A0.mark, eyeCol: '#F6D06A', eyeRim: true, saddle: null };   // helles Auge mit Rand, sonst verschwindet es im Fell
Object.assign(VARIANTS, {
  E: { ...C0, ...colA, label: 'E: Form C, Farbe A, Ohren etwas größer', ears: 1.25 },
  F: { ...C0, ...colA, label: 'F: wie E, mit leichtem dunklem Sattel', ears: 1.25, saddle: '#9A5E2C' },
  G: { ...C0, ...colA, label: 'G: wie E, Ohren noch größer, Kopf etwas größer', ears: 1.4, head: 1.2 },
  H: { ...C0, ...colA, label: 'H: wie E, ohne helle Wangen, schlanker', ears: 1.25, cheek: false, body: 0.92, leg: 1.1 },
});
const VARIANT = { id: 'F' };   // gewählt (Andre, 18. Dezember 2026): Form C, Farbe A, größere Ohren, leichter Sattel, helles Auge
const SIZE = { v: 0.85 };   // kleiner (Andre: viel zu groß), Schulter unter Ivys Hüfte
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

// geschlossener weicher Pfad (Catmull-Rom) oder eckig
function path(v, pts) {
  if (v.angular) return `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z`;
  const n = pts.length, q = (i) => pts[(i + n) % n];
  let d = `M${f(q(0)[0])} ${f(q(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = q(i - 1), p1 = q(i), p2 = q(i + 1), p3 = q(i + 2);
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}

// Kopf, Ursprung am Hinterkopf (Ohransatz), Schnauze nach links. o: mouth 0..1, eye open|closed|happy|half, ear (Grad, + = angelegt), food (trägt etwas im Maul)
function head(o = {}) {
  const v = V(), g = (o.mouth || 0) * 32;   // Gelenk weiter vorn: etwas mehr Winkel für gleich weit offen
  let s = '';
  if (o.back) {   // von hinten (läuft weg): Hinterkopf, beide Ohren, kein Gesicht
    const ear = (x, a, col) => `<g transform="translate(${x} -8) rotate(${f(a)}) scale(${v.ears})"><path d="M-5 1 L-1 -15 L4 1 Z" fill="${col}"/></g>`;
    s += ear(-12, -(o.ear || 0) * 0.5 - 8, v.furD);
    s += `<path d="${path(v, [[6, -2], [2, -10], [-8, -12], [-18, -9], [-24, -3], [-20, 4], [-6, 5], [4, 4]])}" fill="${v.fur}"/><path d="M4 -3 L0 -10 L-8 -11 L-5 -1 Z" fill="${v.furD}" opacity="0.4"/>`;
    s += ear(-1, (o.ear || 0) + 6, v.fur);
    return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
  }
  const ear = (far) => {
    const col = far ? v.furD : (v.tan && !v.mask ? v.fur : v.fur);
    const sh = v.round ? 'M-6 1 C-8 -10 -2 -16 1 -15 C4 -10 5 -4 4 1 Z' : v.angular ? 'M-5 1 L-1 -15 L4 1 Z' : 'M-5 1 C-5 -6 -2 -14 -0.5 -15 C2 -10 4 -4 4 1 Z';
    let e = `<path d="${sh}" fill="${col}"/>`;
    if (!far) e += `<path d="${v.angular ? 'M-3 0 L-1 -10 L2 0 Z' : 'M-3 0 C-3 -5 -1.5 -9 -0.8 -10 C1 -6 2 -3 2 0 Z'}" fill="${v.tan ? v.tan : '#E8B8A0'}" opacity="0.8"/>`;
    return `<g transform="translate(${far ? 3 : -2} -8) rotate(${f(o.ear || 0)}) scale(${v.ears})">${e}</g>`;
  };
  s += ear(true);
  // Unterkiefer (dreht sich um den Mundwinkel)
  const jaw = v.angular ? `<path d="M-27 2 L-6 3 L-6 7 L-22 6 Z" fill="${v.tan || v.belly}"/>`
    : `<path d="M-26 2 C-18 1 -10 2 -6 3 L-6 7 C-12 7.5 -20 6.5 -25 4.5 Z" fill="${v.tan || v.belly}"/>`;
  // Offenes Maul wie beim Beutelwolf: Gelenk am Mundwinkel unter dem Auge, dahinter geschlossene Wange,
  // kleiner dunkler Rachen nur am Mundwinkel, Zunge flach auf dem Unterkiefer
  const HX = -12, HY = 3.4, D2 = Math.PI / 180;
  const rot = (x, y) => { const t = -g * D2, dx = x - HX, dy = y - HY; return [HX + dx * Math.cos(t) - dy * Math.sin(t), HY + dx * Math.sin(t) + dy * Math.cos(t)]; };
  if (g > 1) { const [lx, ly] = rot(-18, 2.2); s += `<path d="M${HX} ${HY} L-18 1.8 Q${f((-18 + lx) / 2 + 2)} ${f((1.8 + ly) / 2)} ${f(lx)} ${f(ly)} Z" fill="#4A3030"/>`; }
  const tongue = g > 1 && !o.food ? `<path d="M-22 1.8 C-18.5 0.9 -15 1.1 -12.5 2.2 L-12.5 3.4 C-15.5 3.4 -19 3.6 -21.6 3.4 C-22.6 3 -22.6 2.3 -22 1.8 Z" fill="#C97C78"/>` : '';
  s += `<g transform="rotate(${f(-g)} ${HX} ${HY})">${jaw}${tongue}${o.food ? `<ellipse cx="-24" cy="2" rx="5" ry="3" fill="${o.food}"/>` : ''}</g>`;
  if (g > 1 && !o.food) s += `<path d="M-24 1.4 L-23 3.6 L-22 1.4 Z" fill="#FFFFFF"/>`;
  if (g > 1) { const [ax, ay] = rot(-12, 7), [bx, by] = rot(-6, 7.2); s += `<path d="M${HX} ${HY} L-6 4.4 L2 4.2 L${f(Math.max(bx, -2))} ${f(by)} L${f(ax)} ${f(ay)} Z" fill="${v.tan || v.belly}"/>`; }
  // Schädel mit langer Schnauze
  const skull = v.round
    ? [[6, -2], [3, -10], [-6, -13], [-15, -11], [-20, -6], [-29, -3], [-31, 1], [-26, 3], [-6, 5], [4, 4]]
    : v.angular
      ? [[6, -2], [2, -10], [-8, -12], [-16, -9], [-22, -5], [-31, -2.5], [-32, 1], [-27, 2.5], [-6, 4], [4, 4]]
      : [[6, -2], [2, -10], [-8, -12], [-16, -9.5], [-22, -5], [-31, -2.5], [-32.5, 0.5], [-27, 2.5], [-6, 4.5], [4, 4]];
  s += `<path d="${path(v, skull)}" fill="${v.fur}"/>`;
  // helle Schnauze / Wange, dunkler Nasenrücken
  if (v.mask) s += `<path d="${path(v, [[-12, -7.5], [-21, -5], [-20, -2.5], [-11, -4.5]])}" fill="${v.tan}"/>` +   // helle Flecken über den Augen
      `<path d="${path(v, [[-23, -2.5], [-31, -1.5], [-31.5, 1], [-27, 2.6], [-14, 3.5], [-10, 1]])}" fill="${v.tan}"/>`;
  else s += `<path d="${path(v, [[-22, -1.5], [-31, -1], [-31.5, 1], [-27, 2.6], [-12, 4.2], [-6, 4], [-8, 0]])}" fill="${v.belly}"/>`;
  if (v.cheek) s += `<path d="M-12 -2 L-3 -4 L1 4 L-9 5 Z" fill="${v.belly}" opacity="0.85"/>`;
  if (v.round) s += `<ellipse cx="-5" cy="1" rx="6" ry="4.5" fill="${v.belly}" opacity="0.8"/>`;
  s += `<path d="M-20 -5.5 L-30 -2.6" stroke="${v.furD}" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>`;
  // Nase
  s += `<path d="M-33.4 -1.8 C-32 -3.6 -29.4 -3.4 -28.6 -2 C-29 -0.2 -31.6 0.6 -33.2 -0.4 Z" fill="${v.nose}"/>`;
  // Auge (mandelförmig, schräg; cute: groß und rund)
  const ex = v.round ? -12 : -13, ey = v.round ? -5.5 : -5.2, r = 1.3 * v.eye, e = o.eye || 'open';
  if (e === 'closed') s += `<path d="M${ex - r - 0.8} ${ey} Q${ex} ${ey + r + 0.5} ${ex + r + 0.8} ${ey}" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - r - 0.8} ${ey + 0.8} Q${ex} ${ey - r - 0.5} ${ex + r + 0.8} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`;
  else {
    if (v.cute) s += `<circle cx="${ex}" cy="${ey}" r="${f(r + 1)}" fill="#FFFFFF"/><circle cx="${ex - 0.3}" cy="${ey}" r="${f(r)}" fill="${C.ink}"/>`;
    else s += `<path d="M${f(ex - r - 1.2)} ${f(ey + 0.4)} Q${ex} ${f(ey - r - 0.8)} ${f(ex + r + 1)} ${f(ey - 0.6)} Q${ex} ${f(ey + r + 0.4)} ${f(ex - r - 1.2)} ${f(ey + 0.4)} Z" fill="${v.eyeCol}"${v.eyeRim ? ` stroke="${C.ink}" stroke-width="0.7"` : ''}/><circle cx="${f(ex - 0.2)}" cy="${f(ey - 0.1)}" r="${f(r * 0.62)}" fill="${C.ink}"/>`;
    s += `<circle cx="${f(ex - r * 0.5)}" cy="${f(ey - r * 0.45)}" r="${f(r * 0.3)}" fill="${C.cream}"/>`;
    if (e === 'half') s += `<path d="M${f(ex - r - 1.6)} ${f(ey - 0.4)} L${f(ex + r + 1.4)} ${f(ey - 1)}" stroke="${v.furD}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  s += ear(false);
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Bein: vorn gerade, hinten mit Sprunggelenk; schmale Pfote; Socke unten hell
function leg(v, x, top, len, w, col, back, dx = 0, lift = 0) {
  const kx = x + dx * 0.5 + (back ? 5 : -0.5), ky = -len * 0.48 - lift * 0.6;
  const fx = x + dx, fy = -lift, tw = back ? w * 1.5 : w;
  const pts = [[x - tw / 2, -top], [x + tw / 2, -top], [kx + w * 0.34, ky], [fx + w * 0.3, fy - 3], [fx - w * 0.3, fy - 3], [kx - w * 0.34, ky]];
  let s = `<polygon points="${pts.map(([a, b]) => `${f(a)},${f(b)}`).join(' ')}" fill="${col}"/>`;
  const sock = v.socks ? v.belly : v.tan || col;
  if (v.socks || v.tan) s += `<polygon points="${f(fx + (kx - fx) * 0.35 + w * 0.32)},${f(fy + (ky - fy) * 0.35)} ${f(fx + w * 0.3)},${f(fy - 3)} ${f(fx - w * 0.3)},${f(fy - 3)} ${f(fx + (kx - fx) * 0.35 - w * 0.32)},${f(fy + (ky - fy) * 0.35)}" fill="${sock}"/>`;
  s += `<path d="M${f(fx - w * 0.5 - 2)} ${f(fy)} Q${f(fx - w * 0.5 - 2)} ${f(fy - 4)} ${f(fx)} ${f(fy - 4)} Q${f(fx + w * 0.4)} ${f(fy - 4)} ${f(fx + w * 0.4)} ${f(fy)} Z" fill="${v.socks ? v.belly : v.tan || col}"/>`;
  return s;
}

// Schwanz: buschig, hängt locker; ta Grad (+ = hoch)
function tail(v, ta, x, y) {
  const k = v.plush ? 1.35 : 1;
  const sh = v.angular ? `M-2 -3 L10 0 L20 10 L24 20 L18 22 L12 12 L-2 4 Z` : `M-2 -3 C8 -2 18 6 23 17 C24 21 20 23 17 20 C13 13 6 7 -2 4 Z`;
  const tip = v.angular ? `M24 20 L18 22 L16 17 L22 15 Z` : `M23 17 C24 21 20 23 17 20 C16.4 18.6 16.2 17.4 16.4 16.4 C18.6 15.6 21.4 15.6 23 17 Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(-ta)}) scale(${k} ${k})"><path d="${sh}" fill="${v.fur}"/>` +
    `<path d="${v.angular ? 'M10 0 L20 10 L14 9 Z' : 'M8 -1 C15 3 19 9 21 14 C16 9 12 5 7 2 Z'}" fill="${v.furD}" opacity="0.5"/>` +
    `<path d="${tip}" fill="${v.tan ? v.tan : '#FFFFFF'}"/></g>`;
}

// o: legs {nf, nb, ff, fb: [dx, lift]}, bob, crouch, neck (Grad, + = Kopf hoch), lean, tail, head {…}, shadow
function pose(o = {}) {
  const v = V(), B = v.body, cr = o.crouch || 0, L = 24 * v.leg, b = (o.bob || 0) + 6 * cr;
  const lgs = o.legs || STAND;
  let s = o.shadow === false ? '' : `<ellipse cx="2" cy="0" rx="${f(34 * B)}" ry="6" fill="${C.ink}" opacity="0.16"/>`;
  const legAt = (k, x, w, col, back) => leg(v, x * B, L + 5 - b, L - b, w, col, back, lgs[k][0], lgs[k][1]);
  // alle Beine hinter dem Rumpf (oben verdeckt, keine Kante am Bauch)
  s += legAt('ff', -16, 6.5, v.furD, false) + legAt('fb', 22, 6, v.furD, true) + legAt('nf', -22, 7, v.fur, false) + legAt('nb', 18, 7.5, v.fur, true);
  const y0 = -L + b, P = (x, y) => [x * B, y0 - y];
  // Rumpf: tiefe Brust vorn, schmale Taille, Kruppe hinten
  const bodyPts = v.round
    ? [[-26, 6], [-30, 16], [-22, 26], [-4, 25], [14, 24], [26, 22], [30, 12], [24, 3], [10, 5], [-8, 3]]
    : [[-24, 4], [-29, 15], [-22, 25], [-6, 23], [12, 22], [26, 21], [29, 12], [24, 4], [12, 7], [-6, 3]];
  let r = `<path d="${path(v, bodyPts.map(([x, y]) => P(x, y)))}" fill="${v.fur}"/>`;
  if (v.saddle) r += `<path d="${path(v, [[-12, 24], [6, 22.8], [20, 22], [14, 16], [-4, 17]].map(([x, y]) => P(x, y)))}" fill="${v.saddle}" opacity="0.7"/>`;
  if (v.tan) r += `<path d="${path(v, [[-24, 4], [-28, 12], [-24, 14], [-18, 6], [-6, 3]].map(([x, y]) => P(x, y)))}" fill="${v.tan}"/>`;
  else r += `<path d="${path(v, [[-24, 4], [-29, 15], [-24, 18], [-20, 8], [-6, 3], [8, 5.5], [-6, 2]].map(([x, y]) => P(x, y)))}" fill="${v.belly}"/>`;   // Brust und Bauch hell
  r += `<path d="${path(v, [[16, 8], [24, 4], [29, 12], [26, 20], [18, 16]].map(([x, y]) => P(x, y)))}" fill="${v.furD}" opacity="0.3"/>`;   // Keule
  for (const [x, y] of [[-14, 18], [2, 19], [16, 18]]) { const [a, c] = P(x, y); r += `<path d="M${f(a)} ${f(c)} l-1.4 4" stroke="${v.furD}" stroke-width="1" stroke-linecap="round" opacity="0.5"/>`; }
  r += tail(v, o.tail ?? 0, 27 * B, y0 - 19);
  // Hals und Kopf
  let n = `<path d="${path(v, [[8, -2], [2, -12], [-8, -14], [-12, 4], [-4, 10], [8, 6]])}" fill="${v.fur}"/>`;
  n += `<path d="${path(v, [[-12, 4], [-10, -4], [-4, 4], [4, 7], [-4, 10]])}" fill="${v.tan || v.belly}" opacity="0.95"/>`;
  if (v.scruff) { let d = 'M4 -12'; for (let i = 0; i <= 6; i++) { const t = i / 6; d += ` L${f(4 + 6 * t + (i % 2 ? 3 : 0))} ${f(-12 + 14 * t)}`; } n += `<path d="${d} L6 4 Z" fill="${v.fur}"/>`; }
  n += `<g transform="translate(-6 -12)">${head({ ...(o.head || {}), back: o.back })}</g>`;
  // dip: Hals länger nach unten gestreckt (schnüffeln, trinken): Kopf rückt am Hals entlang nach vorn unten
  if (o.dip) n = `<path d="${path(v, [[2, -10], [-10, -12], [-10 - o.dip * 0.4, -12 + o.dip], [2 - o.dip * 0.4, -2 + o.dip]])}" fill="${v.fur}"/>` + n.replace('<g transform="translate(-6 -12)">', `<g transform="translate(${f(-6 - o.dip * 0.4)} ${f(-12 + o.dip)})">`);
  const [nx, ny] = P(-24, 22);
  const ng = `<g transform="translate(${f(nx)} ${f(ny)}) rotate(${f(o.neck || 0)})">${n}</g>`;
  r = o.back ? ng + r : r + ng;   // von hinten: Kopf hinter dem Rumpf
  s += `<g transform="rotate(${f(o.lean || 0)} 0 ${f(y0 - 14)})">${r}</g>`;
  return `<g transform="scale(${f(o.back ? -SIZE.v : SIZE.v)} ${f(SIZE.v)})">${s}</g>`;
}

const TAU = Math.PI * 2;
const STAND = { nf: [0, 0], nb: [0, 0], ff: [0, 0], fb: [0, 0] };
const trot = (p, A = 7, H = 4) => { const l2 = (q) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), nb: l2(0), ff: l2(Math.PI), fb: l2(Math.PI) }; };   // Trab: diagonal
const POSES = {
  stand: () => pose({ tail: -10 }),
  trot: () => pose({ legs: trot(0.2), bob: -1, neck: -8, tail: 0, head: { rot: 4 } }),
  sniff: () => pose({ legs: { ...STAND, nf: [-3, 0], ff: [-3, 0] }, lean: -6, neck: -60, dip: 14, tail: 14, head: { rot: 28, ear: -6 } }),
  steal: () => pose({ legs: trot(0.6), bob: -1, neck: -4, tail: 20, head: { food: '#E8C26A', mouth: 0.25, eye: 'happy' } }),
  run: () => pose({ legs: { nf: [-13, 6], ff: [-9, 8], nb: [13, 5], fb: [9, 3] }, bob: -3, lean: -3, neck: -8, tail: 8, head: { ear: 35 } }),
  howl: () => pose({ legs: { ...STAND, nb: [-4, 0], fb: [-4, 0] }, crouch: 0.8, lean: 14, neck: 48, tail: -20, head: { mouth: 0.55, eye: 'closed', rot: -20, ear: 10 } }),
};

// ---------- Bewegungen (p = 0..1; Bilder je Bewegung in dingo-animation.cjs N, 12 Bilder pro Sekunde) ----------
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const TROT_A = 7, RUN_A = 12;
const blink = (p, a) => (p > a && p < a + 0.04 ? 'closed' : 'open');
// Stehen (48): atmet, schaut umher, ein Ohr dreht, Schwanz pendelt locker, blinzelt
function idleO(p) {
  const br = Math.sin(TAU * p), look = bump(p, 0.35, 0.65);
  return { bob: 0.3 * br, neck: 1.2 * br + 6 * look, tail: -10 + 5 * Math.sin(TAU * p * 2), head: { rot: -5 * look, ear: -14 * bump(p, 0.72, 0.8), eye: blink(p, 0.86) } };
}
// Traben (12): diagonal, Kopf etwas tief, leicht federnd
function trotO(p) { return { legs: trot(p, TROT_A, 4.5), bob: -0.8 * Math.abs(Math.sin(TAU * p * 2)), neck: -8 + 1.5 * Math.sin(TAU * p * 2), tail: 2 * Math.sin(TAU * p), head: { rot: 4 } }; }
// Schnüffeln (24): Kopf am Boden, Nase tupft hin und her, Schwanz wedelt
function sniffO(p) {
  const n = Math.sin(TAU * p * 2);
  return { legs: { ...STAND, nf: [-3 + 1.5 * Math.max(0, n), 1.5 * bump(p, 0.4, 0.6)], ff: [-3, 0] }, lean: -6, neck: -60 + 3 * n, dip: 14 + 1.5 * Math.sin(TAU * p * 4), tail: 14 + 8 * Math.sin(TAU * p * 3), head: { rot: 28 + 3 * n, ear: -6 } };
}
// Fressen (24): Kopf am Boden, schlingt, Kiefer auf und zu
function eatO(p) { const c = Math.max(0, Math.sin(TAU * p * 3)); return { legs: { ...STAND, nf: [-3, 0], ff: [-3, 0] }, lean: -6, neck: -56 + 4 * c, dip: 12, tail: 10 + 6 * Math.sin(TAU * p * 2), head: { rot: 22, mouth: 0.35 * c, ear: 8, eye: c > 0.6 ? 'closed' : 'open' } }; }
// Futter wegtragen (12): trabt mit Beute im Maul, Schwanz höher, frech
function carryO(p) { return { ...trotO(p), neck: -2, tail: 16 + 3 * Math.sin(TAU * p), head: { food: '#E8C26A', mouth: 0.25, rot: 0 } }; }
// Trinken (24): Kopf zum Wasser, leckt (Zunge/Kiefer)
function drinkO(p) { const c = Math.max(0, Math.sin(TAU * p * 4)); return { legs: { ...STAND, nf: [-4, 0], ff: [-4, 0] }, crouch: 0.3, lean: -7, neck: -62, dip: 15, tail: 6, head: { rot: 30, mouth: 0.2 * c, ear: 4 } }; }
// Galopp (8): Vorder- und Hinterbeine paarweise, gestreckt, Ohren zurück
function runO(p) {
  const l2 = (q, A, H) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { legs: { nf: l2(0, RUN_A, 7), ff: l2(0.5, RUN_A, 7), nb: l2(Math.PI, RUN_A, 6), fb: l2(Math.PI + 0.5, RUN_A, 6) },
    bob: -2 + 3 * Math.abs(Math.sin(TAU * p)), lean: -2.5 * Math.sin(TAU * p), neck: -8, tail: 8 + 4 * Math.sin(TAU * p), head: { ear: 35 } };
}
// Heulen (48, einmal, letztes Bild bleibt): setzt sich, Kopf hoch, Maul auf, hält, sinkt
function howlO(p) {
  const up = ramp(p, 0, 0.25) * (1 - ramp(p, 0.85, 1)), m = ramp(p, 0.2, 0.32) * (1 - ramp(p, 0.78, 0.88));
  return { legs: { ...STAND, nb: [-4 * up, 0], fb: [-4 * up, 0] }, crouch: 0.8 * up, lean: 14 * up, neck: 48 * up, tail: -20 * up,
    head: { mouth: 0.55 * m * (1 + 0.08 * Math.sin(TAU * p * 6)), eye: m > 0.3 ? 'closed' : 'open', rot: -20 * up, ear: 10 * up } };
}
// Aufmerken (12, einmal): Kopf hoch, Ohren steil, starrt (hört Ivy oder riecht Wasser)
function alertO(p) { const u = ramp(p, 0, 0.5); return { neck: 10 * u, tail: -10 + 14 * u, head: { rot: -6 * u, ear: -12 * u } }; }
const Fn = (fn, extra = {}) => (p = 0) => pose({ ...fn(p), ...extra });
const ANIM = {
  idle: Fn(idleO), idleBack: Fn(idleO, { back: true }), trot: Fn(trotO), trotBack: Fn(trotO, { back: true }), sniff: Fn(sniffO), eat: Fn(eatO),
  carry: Fn(carryO), drink: Fn(drinkO), run: Fn(runO), runBack: Fn(runO, { back: true }), howl: Fn(howlO), alert: Fn(alertO),
};
const N = { idle: 48, idleBack: 48, trot: 12, trotBack: 12, sniff: 24, eat: 24, carry: 12, drink: 24, run: 8, runBack: 8, howl: 48, alert: 12 };
// Weg pro Zyklus: ein Fuß gleitet in der halben Runde 2·A zurück
const TRAVEL = 4 * TROT_A * SIZE.v, RUN_TRAVEL = 4 * RUN_A * SIZE.v;
const CELL = { CW: 134, CH: 92, FX: 68, FY: 80 };   // Vorschau; fürs Spiel später je Bewegung messen (tools/measure-svg.cjs)
module.exports = { VARIANTS, VARIANT, LOOK, SIZE, setLook, pose, head, POSES, ANIM, N, ...ANIM, TRAVEL, RUN_TRAVEL, CELL };
