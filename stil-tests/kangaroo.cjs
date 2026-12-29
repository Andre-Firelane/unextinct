// Riesenkänguru (Procoptodon, Australien, plan.md 6f): gut 2 m groß, kurzes, fast affenartiges Gesicht,
// lange Arme mit zwei langen Krallenfingern, ein großer Zeh am Hinterfuß.
// Seitlich, Blick nach links, Fußpunkt (0,0). Eine Pose-Funktion für alles; die vier Entwürfe sind nur Einstellungen
// (VARIANTS), siehe kangaroo-varianten.cjs.
const { C } = require('./chars.cjs');
const { f, ik } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: rotbraun wie ein Rotes Riesenkänguru, schlank, kurzes flaches Gesicht',
    fur: '#B8643E', furD: '#934C2E', furL: '#CF7E56', belly: '#EAD7BE', skin: '#3A2620', paw: '#5A3424', ear: '#E9B8A0',
    head: 1, eye: 1, ears: 1, body: 1, legs: 1, tail: 1, arms: 1 },
  B: { label: 'Freundlich: rundlich, großer Kopf und große Augen, sandfarben, runde Ohren, kurzer dicker Schwanz',
    fur: '#D2A06A', furD: '#B08050', furL: '#E4B986', belly: '#F4E6CC', skin: '#5A3C2C', paw: '#8A6040', ear: '#F2C8B0',
    head: 1.32, eye: 2, ears: 0.8, body: 1.06, legs: 0.88, tail: 0.85, arms: 0.9, cute: true, round: true },
  C: { label: 'Kantig (wie Mammut und Säbelzahn): graubraun, breite Brust, schwerer Körper, dunkles Affengesicht',
    fur: '#8C7360', furD: '#6C5646', furL: '#A88E78', belly: '#CDBBA4', skin: '#2E2420', paw: '#3E302A', ear: '#C8A894', face: '#4E3E34',
    head: 1.12, eye: 1.3, ears: 0.95, body: 1.1, legs: 1, tail: 1.05, arms: 1.1, angular: true },
  D: { label: 'Auffällig: blaugrau mit dunkler Gesichtsmaske, dunklen Händen und Füßen, heller Bauch, Rückenstreifen',
    fur: '#7E8A94', furD: '#5E6A74', furL: '#9AA6AE', belly: '#E8E2D6', skin: '#22262A', paw: '#2E3438', ear: '#D8B8AC', face: '#3A4046',
    head: 1.1, eye: 1.4, ears: 1.1, body: 1, legs: 1, tail: 1.1, arms: 1, mask: true, stripe: '#4A545C' },
};
const VARIANT = { id: 'A' };
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 18. Dezember 2026 (Kandidaten kangaroo-varianten-selten.cjs)
const RARE = {
  S3: { tier: 'rare', name: { en: 'black-tailed kangaroo', de: 'Schwarzschwanz' }, say: { en: 'a black-tailed kangaroo', de: 'ein Schwarzschwanz-Känguru' },
    look: { fur: '#CDA26E', furD: '#AC8454', furL: '#DDB886', belly: '#F2E4CC', tailTip: '#2E2420', earTip: '#2E2420', tail: 1.15 } },
  S4: { tier: 'rare', name: { en: 'red-necked kangaroo', de: 'Rotnacken' }, say: { en: 'a red-necked kangaroo', de: 'ein Rotnacken-Känguru' },
    look: { fur: '#8E8A84', furD: '#706C66', furL: '#A6A29C', belly: '#E6E0D6', neck: '#B85A34' } },
  E2: { tier: 'epic', size: 1.12, name: { en: 'black kangaroo', de: 'schwarzes Känguru' }, say: { en: 'a black kangaroo', de: 'ein schwarzes Känguru' },
    look: { fur: '#34302E', furD: '#24201E', furL: '#4A4542', belly: '#A8A29A', ear: '#8A6A60', skin: '#1A1614', paw: '#1A1614' } },
  // Gelbfuß mit großen Augen und dunkler Maske wie Entwurf D (Andre)
  E3: { tier: 'epic', name: { en: 'yellow-footed kangaroo', de: 'Gelbfuß' }, say: { en: 'a yellow-footed kangaroo', de: 'ein Gelbfuß-Känguru' },
    look: { fur: '#9A9690', furD: '#7C7872', furL: '#B2AEA8', belly: '#F0EADE', limb: '#E0A23C', limbD: '#BE842A', tailRings: '#5A4A3A', ear: '#E8B070', earTip: '#E0A23C',
      eye: 1.4, mask: true, face: '#4A4642', paw: '#3A3430' } },
};   // gewählt (Andre, 18. Dezember 2026): A ohne Schnauzenstreifen
const SIZE = { v: 1.0 };    // Kopf über Ivy; so passt es noch in die Schlange (Andre, 18. Dezember 2026; vorher 1,25 = Lastenplattform)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

const rad = (d) => d * Math.PI / 180;
const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const rot = ([x, y], d) => { const a = rad(d), c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const P = ([x, y]) => `${f(x)} ${f(y)}`;
// geschlossene Form: weich (Catmull-Rom) oder eckig
function shape(pts, col, angular, extra = '') {
  if (angular) return `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${col}"${extra}/>`;
  const n = pts.length; let d = `M${P(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${P(c1)} ${P(c2)} ${P(p2)}`;
  }
  return `<path d="${d} Z" fill="${col}"${extra}/>`;
}
// Glied von A nach B, Breite wA → wB, runde Enden
function seg(A, B, wA, wB, col) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return `<polygon points="${f(A[0] + nx * wA / 2)},${f(A[1] + ny * wA / 2)} ${f(B[0] + nx * wB / 2)},${f(B[1] + ny * wB / 2)} ${f(B[0] - nx * wB / 2)},${f(B[1] - ny * wB / 2)} ${f(A[0] - nx * wA / 2)},${f(A[1] - ny * wA / 2)}" fill="${col}"/>` +
    `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="${f(wA / 2)}" fill="${col}"/><circle cx="${f(B[0])}" cy="${f(B[1])}" r="${f(wB / 2)}" fill="${col}"/>`;
}
// dicker Schwanz entlang einer Bézierkurve, verjüngt
// Stück [t0, t1] desselben Schwanzes (Spitze, Ringe), gleiche Breite wie taper an dieser Stelle
function taperPart(p0, p1, p2, t0, t1, w0, w1, col) {
  const B = (t) => { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; };
  const c = [(1 - t0) * (1 - t1) * p0[0] + ((1 - t0) * t1 + t0 * (1 - t1)) * p1[0] + t0 * t1 * p2[0], (1 - t0) * (1 - t1) * p0[1] + ((1 - t0) * t1 + t0 * (1 - t1)) * p1[1] + t0 * t1 * p2[1]];
  return taper(B(t0), c, B(t1), (w0 + (w1 - w0) * t0) * 1.02, (w0 + (w1 - w0) * t1) * 1.02, col, false);
}
function taper(p0, p1, p2, w0, w1, col, angular) {
  const L = [], R = [], n = angular ? 4 : 12;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const tx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), ty = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const l = Math.hypot(tx, ty) || 1, w = (w0 + (w1 - w0) * t) / 2;
    L.push([x - ty / l * w, y + tx / l * w]); R.push([x + ty / l * w, y - tx / l * w]);
  }
  return `<polygon points="${[...L, ...R.reverse()].map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${col}"/>` +
    (angular ? '' : `<circle cx="${f(p2[0])}" cy="${f(p2[1])}" r="${f(w1 / 2)}" fill="${col}"/>`);
}

// Kopf, Ursprung am Genick; kurzes, tiefes Gesicht nach links. o: eye, mouth (0..1), ear (Grad), rot
function head(o = {}) {
  const v = V(), a = v.angular, e = o.eye || 'open';
  let s = '';
  const ear = (dx, col, inner) => `<g transform="translate(${dx} -6) rotate(${f(-14 + (o.ear || 0))}) scale(${v.ears})">` +
    (v.round ? `<ellipse cx="3" cy="-10" rx="5.5" ry="9" fill="${col}"/>${inner ? `<ellipse cx="2.6" cy="-9" rx="3" ry="6" fill="${v.ear}"/>` : ''}`
      : a ? `<polygon points="-3,0 4,-22 8,0" fill="${col}"/>${inner ? `<polygon points="0,-1 4,-17 6,-1" fill="${v.ear}"/>` : ''}`
        : `<path d="M-3 0 C-3 -10 1 -20 4 -22 C8 -18 9 -8 7 0 Z" fill="${col}"/>${inner ? `<path d="M0 -1 C0 -8 2.5 -15 4 -17 C6 -13 6 -6 5 -1 Z" fill="${v.ear}"/>` : ''}`) +
    (v.earTip ? `<path d="M0.2 -14 C1.5 -18 3 -21 4 -22 C6.5 -19.5 8 -16 8.4 -13 C6 -14.5 2.5 -14.8 0.2 -14 Z" fill="${v.earTip}"/>` : '') + '</g>';
  s += ear(-1, v.furD, false);
  // Schädel: rund und kurz, Schnauze tief und stumpf
  const skull = v.round
    ? [[6, -2], [3, -11], [-6, -14], [-15, -10], [-20, -2], [-20, 5], [-14, 9], [-4, 9], [4, 6]]
    : [[6, -1], [2, -11], [-7, -13], [-14, -9], [-19, -3], [-20, 5], [-15, 10], [-5, 10], [4, 7]];
  s += shape(skull, v.fur, a);
  if (v.mask || v.face) s += shape(v.round ? [[-6, -6], [-15, -7], [-20, -1], [-20, 5], [-13, 7], [-8, 2]] : [[-5, -5], [-14, -7], [-21, -1], [-22, 5], [-16, 8], [-8, 3]], v.face, a, ` opacity="${v.mask ? 0.95 : 0.55}"`);
  // helles Kinn / Maul
  s += shape([[-19, 5], [-12, 8], [-4, 8], [-10, 9.5], [-17, 9]], v.belly, a, ' opacity="0.85"');
  if (v.cheek) s += `<path d="M-19 3 C-15 2 -11 3 -7 5" stroke="${v.cheek}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  // Nase: breit, dunkel
  s += a ? `<polygon points="-23,0 -19,-2 -18,3 -22,4" fill="${v.skin}"/>` : `<ellipse cx="-19" cy="0.5" rx="2.8" ry="2.4" fill="${v.skin}"/>`;
  // Maul
  const m = o.mouth || 0;
  s += m > 0.05 ? `<path d="M-20 5 L-11 5.5 L-${f(17 - m)} ${f(7 + 4 * m)} Z" fill="#6A3A32"/>` : `<path d="M-20 5.5 Q-16 6.5 -12 5.5" stroke="${v.skin}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  // Auge (weit vorn wie beim Affen)
  const ex = -10, ey = -4, r = 1.5 * v.eye;
  if (e === 'closed') s += `<path d="M${ex - r - 0.6} ${ey} Q${ex} ${ey + r} ${ex + r + 0.6} ${ey}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - r - 0.6} ${ey + 0.8} Q${ex} ${ey - r} ${ex + r + 0.6} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  else {
    const wide = e === 'wide';
    s += (v.cute || wide || v.mask ? `<circle cx="${ex}" cy="${ey}" r="${f(r + (wide ? 1.4 : 1))}" fill="#FFFFFF"/>` : '') +
      `<circle cx="${ex}" cy="${ey}" r="${f(r)}" fill="${C.ink}"/><circle cx="${f(ex - r * 0.35)}" cy="${f(ey - r * 0.4)}" r="${f(r * 0.38)}" fill="${C.cream}"/><circle class="eyeM" cx="${ex}" cy="${ey}" r="0" data-r="${f(r)}"/>`;   // eyeM: Augenmarke (aufgeregt)
    if (!v.cute) s += `<path d="M${ex - r - 1.5} ${ey - r - 1.2} Q${ex} ${ey - r - 2.4} ${ex + r + 1.5} ${ey - r - 0.8}" stroke="${v.mask ? v.face : v.furD}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  }
  s += ear(3, v.fur, true);
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Bein: großer Oberschenkel, dünner Unterschenkel, langer Fuß mit einem großen Zeh
// ball: Zehengelenk (Ende des langen Mittelfußes); fehlt es, liegt der Fuß gerade (Zehen in Verlängerung)
function leg(v, H, heel, toe, far, ball) {
  // v.limb: Unterschenkel und Fuß in eigener Farbe (Gelbfuß), der Oberschenkel bleibt Fell
  const col = far ? v.furD : v.fur, low = v.limb ? (far ? v.limbD : v.limb) : col, foot = v.limb ? low : v.mask ? v.paw : v.furD;
  const L1 = 26 * v.legs, L2 = 30 * v.legs;
  const K = ik(H, heel, L1, L2, -1);
  let s = '';
  s += seg(K, heel, 9, 6, low);
  // Fuß: langer Mittelfuß, vorn Zehen mit eigenem Gelenk (darauf springt es), große Kralle
  const B = ball || lp(heel, toe, 0.68);
  const dx = toe[0] - B[0], dy = toe[1] - B[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const tip = [toe[0] + ux * 4, toe[1] + uy * 4];
  s += seg(heel, B, 7, 5.5, foot) + seg(B, toe, 5.5, 4.5, foot);
  s += `<path d="M${P(add(toe, [-uy * 2.3, ux * 2.3]))} L${P(tip)} L${P(add(toe, [uy * 2.3, -ux * 2.3]))} Z" fill="${v.skin}"/>`;
  // Oberschenkel: großer Tropfen von Hüfte zu Knie
  const kx = K[0] - H[0], ky = K[1] - H[1], kl = Math.hypot(kx, ky), nx = -ky / kl, ny = kx / kl, R = 17 * v.legs * (v.round ? 1.08 : 1);
  const thigh = [add(H, [-kx / kl * R, -ky / kl * R]), add(H, [nx * R, ny * R]), add(K, [nx * 5, ny * 5]), add(K, [kx / kl * 4, ky / kl * 4]), add(K, [-nx * 5, -ny * 5]), add(H, [-nx * R, -ny * R])];
  s += shape(thigh, col, v.angular);
  if (!far) s += shape([add(H, [nx * R * 0.6 - kx / kl * R * 0.5, ny * R * 0.6 - ky / kl * R * 0.5]), add(H, [nx * R * 0.85, ny * R * 0.85]), add(K, [nx * 4, ny * 4]), add(H, [kx / kl * 6, ky / kl * 6])], v.furL, v.angular, ' opacity="0.55"');
  return s;
}
// Arm: lang, zwei lange Krallenfinger
function arm(v, S, hand, far) {
  const col = far ? v.furD : v.fur, low = v.limb ? (far ? v.limbD : v.limb) : col, L = 16 * v.arms;
  const E = ik(S, hand, L, L, 1);
  let s = seg(S, E, 7, 5.5, col) + seg(E, hand, 5.5, 4.5, low);
  const dx = hand[0] - E[0], dy = hand[1] - E[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const pc = v.mask ? v.paw : far ? v.furD : v.furD;
  for (const sp of [-0.35, 0.3]) {
    const a = Math.atan2(uy, ux) + sp, tip = [hand[0] + Math.cos(a) * 7, hand[1] + Math.sin(a) * 7];
    s += seg(hand, tip, 2.6, 1.6, pc) + `<circle cx="${f(tip[0] + Math.cos(a) * 1.2)}" cy="${f(tip[1] + Math.sin(a) * 1.2)}" r="1" fill="${v.skin}"/>`;
  }
  return s;
}

// Rumpf im eigenen System: Hüfte (0,0), Achse nach oben, vorn = links
function torso(v, chest = 1) {
  const B = v.body, a = v.angular;
  const k = ([x, y]) => [x * B * (y < -30 ? chest : 1), y * B];
  const pts = (v.round
    ? [[-10, 8], [-20, -14], [-17, -40], [-9, -58], [4, -61], [12, -44], [24, -18], [26, 2], [10, 13]]
    : a ? [[-10, 7], [-19, -16], [-17, -42], [-8, -59], [5, -61], [12, -44], [25, -20], [26, 2], [10, 12]]
      : [[-10, 6], [-18, -16], [-15, -40], [-8, -58], [4, -62], [12, -44], [24, -18], [26, 2], [10, 12]]).map(k);
  let s = shape(pts, v.fur, a);
  if (v.stripe) s += `<path d="M${P(k([5, -58]))} Q${P(k([14, -40]))} ${P(k([24, -10]))}" stroke="${v.stripe}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // farbiger Nacken und Schultern (Rotnacken)
  if (v.neck) s += shape([[-9, -57], [4, -62], [12, -44], [8, -34], [-4, -40]].map(k), v.neck, a, ' opacity="0.92"');
  // dunkle Querbänder über den unteren Rücken
  if (v.bands) for (const [y, l] of [[-36, 7], [-27, 9], [-18, 10], [-9, 9]]) {
    s += `<path d="M${P(k([Math.min(24, 13 + (y + 44) * 0.42), y]))} l${f(-l)} ${f(2.5)}" stroke="${v.bands}" stroke-width="3.2" stroke-linecap="round"/>`; }
  // helle Tupfen auf dem Rücken
  if (v.spots) for (const [x, y, r] of [[8, -48, 1.8], [14, -36, 2.2], [6, -32, 1.6], [19, -24, 2], [12, -20, 1.6], [20, -10, 1.8], [2, -44, 1.4], [10, -6, 1.5]])
    s += `<circle cx="${f(k([x, y])[0])}" cy="${f(k([x, y])[1])}" r="${r}" fill="${v.spots}"/>`;
  s += shape([[-10, 6], [-18, -16], [-15, -40], [-8, -56], [-3, -50], [-7, -36], [-9, -16], [-4, 4]].map(k), v.belly, a);
  // Beutel
  s += `<path d="M${P(k([-17, -14]))} Q${P(k([-12, -9]))} ${P(k([-6, -12]))}" stroke="${v.furD}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  // Fellstriche
  for (const [x, y] of [[4, -48], [10, -34], [16, -22], [2, -30], [8, -14]]) s += `<path d="M${P(k([x, y]))} l1.5 4.5" stroke="${v.furD}" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>`;
  return s;
}

// o: lean (Grad, − = nach vorn), hip (Hüfthöhe), feet {heel, toe} (relativ zur Hüftlinie x, Boden y) für near/far,
// hand {near, far} relativ zur Schulter, tail {mid, end}, head {…}, headRot, chest, lift (in der Luft), shadow
function pose(o = {}) {
  const v = V();
  const lift = o.lift || 0, hipY = -(o.hip ?? 38) - lift, H = [6, hipY], lean = o.lean ?? -26;
  const W = (p) => add(H, rot(p, lean));
  let s = o.shadow === false ? '' : `<ellipse cx="12" cy="0" rx="${f(44 * v.body * (1 - lift / 120))}" ry="7" fill="${C.ink}" opacity="0.16"/>`;
  const ft = o.feet || {};
  const near = ft.near || { heel: [16, -3], toe: [-24, -1] }, far = ft.far || { heel: [near.heel[0] + 5, near.heel[1]], toe: [near.toe[0] + 5, near.toe[1]] };
  const F = (p) => [p[0], p[1] - lift];
  // Schwanz
  const tb = W([18 * v.body, -2]), tl = o.tail || {};
  const tEnd = tl.end || [74 * v.tail, -2], tMid = tl.mid || [50 * v.tail, -6];
  const tw0 = 15 * v.tail * (v.round ? 1.15 : 1), tw1 = 4 * v.tail;
  s += taper(tb, F(tMid), F(tEnd), tw0, tw1, v.fur, v.angular);
  if (v.tailRings) for (const t of [0.38, 0.52, 0.66, 0.8]) s += taperPart(tb, F(tMid), F(tEnd), t, t + 0.065, tw0, tw1, v.tailRings);
  if (v.tailTip) s += taperPart(tb, F(tMid), F(tEnd), 0.72, 1, tw0, tw1, v.tailTip);
  if (v.stripe) s += taper(add(tb, [2, -3]), F(add(tMid, [0, -3])), F(add(tEnd, [-6, -1])), 3, 1, v.stripe, false);
  // ferne Glieder
  const SH = W([-8 * v.body, -48 * v.body]);
  const hd = o.hand || {};
  s += leg(v, add(H, [4, -1]), F(far.heel), F(far.toe), true, far.ball && F(far.ball));
  s += arm(v, add(SH, [4, 0]), add(SH, hd.far || [-6, 26]), true);
  // Rumpf
  s += `<g transform="translate(${P(H)}) rotate(${f(lean)})">${torso(v, (o.chest || 1) * (v.chest || 1))}</g>`;
  // nahes Bein
  s += leg(v, H, F(near.heel), F(near.toe), false, near.ball && F(near.ball));
  // Kopf
  const N = W([-2 * v.body, -60 * v.body]);
  s += `<g transform="translate(${P(add(N, [-1, -4]))})">${head({ ...(o.head || {}), rot: o.headRot ?? (lean * -0.85 + (o.head?.rot || 0)) })}</g>`;
  // naher Arm
  s += arm(v, SH, add(SH, hd.near || [-10, 26]), false);
  // Eukalyptus-Ast in der Hand (heruntergezogen)
  if (o.branch) { const h = add(SH, hd.near), q = (dx, dy) => P(add(h, [dx, dy]));
    s += `<path d="M${q(-44, -30)} Q${q(-14, -18)} ${q(4, 6)}" stroke="#CFC6B6" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      [[-36, -24], [-26, -20], [-16, -14], [-6, -6], [2, 2], [-30, -26]].map(([x, y], i) => { const c = add(h, [x, y]);
        return `<ellipse cx="${f(c[0])}" cy="${f(c[1] + 6)}" rx="3" ry="7.5" transform="rotate(${i % 2 ? 22 : -12} ${f(c[0])} ${f(c[1] + 6)})" fill="${i % 3 ? '#9DB2A0' : '#88A08E'}"/>`; }).join('');
    s += arm(v, SH, h, false); }
  if (o.extra) s += o.extra;
  return `<g transform="scale(${f(SIZE.v)})">${s}</g>`;
}

// feste Posen für die Entwürfe
const POSES = {
  stand: () => pose({}),
  alarm: () => pose({ lean: -3, hip: 50, chest: 1.18, feet: { near: { heel: [8, -16], toe: [-20, -12] }, far: { heel: [14, -6], toe: [-16, -1] } },
    hand: { near: [-8, 18], far: [-2, 20] }, tail: { mid: [44, -4], end: [66, -1] }, head: { eye: 'wide', ear: 14, mouth: 0.5 }, headRot: 4,
    extra: [[-28, -4, -38, -8], [-26, 2, -38, 4], [0, 2, 8, 6]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="#7A4A32" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`).join('') +
      `<ellipse cx="-6" cy="0" rx="14" ry="3" fill="#C98A5A" opacity="0.5"/>` }),
  hop: () => pose({ lean: -64, hip: 40, lift: 26, feet: { near: { heel: [28, -18], toe: [46, 4] }, far: { heel: [33, -18], toe: [51, 4] } },
    hand: { near: [-10, 16], far: [-6, 17] }, tail: { mid: [52, -52], end: [86, -50] }, headRot: 2, head: { ear: 18 } }),
  drink: () => pose({ lean: -112, hip: 28, feet: { near: { heel: [18, -3], toe: [-20, -1] } }, hand: { near: [-6, 8], far: [1, 8] },
    headRot: -30, head: { eye: 'closed' }, tail: { mid: [52, -4], end: [80, -1] } }),
  reach: () => pose({ lean: -6, hip: 46, branch: true, hand: { near: [-14, -24], far: [-8, -20] }, headRot: -14, head: { mouth: 0.4, eye: 'happy' } }),
};


// ---------- Bewegungen (p 0..1, Schleife); nur von vorn wie alle Tiere im Spiel ----------
const AIR = [0.2, 0.9];       // Teil des Hüpf-Zyklus, in dem es in der Luft ist (wie ROO_AIR in ClearingScene.js)
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
// Fußstellungen über den Hüpf-Zyklus [p, Ferse, Zehengelenk, Zehenspitze] (Boden = 0, in der Luft hebt pose alles mit lift an).
// Beim Hüpfen berühren nur die Zehen den Boden, die Ferse bleibt oben (wie echte Kängurus): landen auf den Zehen, abstoßen
// von den Zehen, in der Luft hängt der Mittelfuß schräg nach vorn unten und die Zehen knicken nach vorn ab
const FOOT = [
  [0, [16, -20], [-1, -2], [-13, 0]], [0.08, [16, -20], [-1, -2], [-13, 0]],
  [0.2, [32, -26], [26, -2], [14, 0]],
  [0.36, [42, -20], [32, 2], [20, 5]], [0.6, [42, -20], [32, 2], [20, 5]],
  [0.82, [22, -16], [4, -6], [-8, -3]], [0.92, [16, -20], [-1, -3], [-13, -1]],
  [1, [16, -20], [-1, -2], [-13, 0]],
];
const footAt = (p) => {
  let k = 1; while (k < FOOT.length - 1 && FOOT[k][0] < p) k++;
  const [a, h0, b0, t0] = FOOT[k - 1], [b, h1, b1, t1] = FOOT[k], t = ramp(p, a, b);
  return { heel: lp(h0, h1, t), ball: lp(b0, b1, t), toe: lp(t0, t1, t) };
};
const farOf = (n) => ({ heel: [n.heel[0] + 5, n.heel[1]], ball: n.ball && [n.ball[0] + 5, n.ball[1]], toe: [n.toe[0] + 5, n.toe[1]] });
// stehen: atmen, Ohr zuckt, blinzeln, schaut sich kurz um
const idle = (p = 0) => {
  const tw = Math.abs(p - 0.3) < 0.04 ? 12 : 0;
  return pose({ chest: 1 + 0.025 * Math.sin(p * TAU), hip: 38 + 0.6 * Math.sin(p * TAU), lean: -26 + 1.5 * Math.sin(p * TAU),
    head: { eye: p > 0.62 && p < 0.67 ? 'closed' : 'open', ear: tw, rot: 6 * bump(p, 0.75, 0.98) }, hand: { near: [-10, 26 + Math.sin(p * TAU)], far: [-6, 26 + Math.sin(p * TAU)] } });
};
// hüpfen: ducken, abstoßen, Beine nach hinten, in der Luft nach vorn holen, landen (ein Satz je Zyklus)
const hopAt = (p, o = {}) => {
  const air = ramp(p, 0.14, 0.36) * (1 - ramp(p, 0.78, 0.95)), lift = (o.high || 26) * bump(p, AIR[0], AIR[1]);
  const crouch = bump(p, 0, 0.14) + bump(p, 0.9, 1);
  // Hüfte: aus der Hocke hochstrecken (Abstoßen), in der Luft hoch, zur Landung wieder tief
  const hip = 34 - 5 * crouch + 12 * bump(p, 0.1, 0.4) + 6 * air;
  const n = footAt(p);
  // fast waagerecht: Kopf, Rücken und Schwanz in einer Linie; der Kopf nickt nur leicht (beim Landen kurz runter)
  const lean = lerp(-62, -80, air), headRot = lerp(6, -4, air) - 10 * (bump(p, 0.86, 1) + bump(p, 0, 0.1));
  // Arme hängen gerade nach unten (relativ zur Schulter, in Weltrichtung)
  const hang = [-1, lerp(23, 29, air)];
  return pose({ lift, hip, lean, chest: 1, headRot, feet: { near: n, far: farOf(n) },
    hand: { near: hang, far: [hang[0] + 4, hang[1]] },
    tail: { mid: lp([50, -18], [54, -30 - 6], air), end: lp([80, -12], [92, -36], air) }, ...o });
};
const walk = (p) => hopAt(p);
// auf den Zehen stehen (Ferse oben), wie beim Hüpfen
const TIPTOE = { heel: [16, -18], ball: [-1, -2], toe: [-13, 0] };
const up = (f, h) => ({ heel: [f.heel[0], f.heel[1] - h], ball: [f.ball[0], f.ball[1] - h], toe: [f.toe[0], f.toe[1] - h] });
// Staub (beim Aufstampfen, Landen): k 0..1 wächst und verblasst
const dust = (x, k) => k <= 0 ? '' : [[-10, -3, 5], [0, -6, 6], [11, -3, 5]].map(([dx, dy, r]) =>
  `<circle cx="${f(x + dx * (0.6 + k))}" cy="${f(dy * (0.5 + k))}" r="${f(r * (0.5 + k * 0.7))}" fill="#D9B48A" opacity="${f(0.7 * (1 - k))}"/>`).join('');
// Wassertropfen (nass, erschöpft): fallen in einer Schleife
const drops = (p, pts) => pts.map(([x, y, o], i) => { const q = (p * 2 + o) % 1;
  return `<ellipse cx="${x}" cy="${f(y + q * 30)}" rx="1.3" ry="2" fill="#7EB8D0" opacity="${f(0.9 * (1 - q))}"/>`; }).join('');

// freuen: zwei kleine Hüpfer auf der Stelle auf den Zehen, Augen zu, Unterarme federn nach vorn mit (Ellbogen bleiben unten, Andre)
const joy = (p) => {
  const h = Math.abs(Math.sin(p * TAU)), crouch = 1 - Math.min(1, h * 3);
  return pose({ lift: 10 * h, hip: 36 - 4 * crouch, lean: -20, head: { eye: 'happy', ear: 8 * h, mouth: 0.3 }, headRot: 14,
    hand: { near: [-14 - 3 * h, 20 - 4 * h], far: [-9 - 3 * h, 21 - 4 * h] }, feet: { near: up(TIPTOE, 3 * h) } });
};
// trinken an der Tränke: Kopf unten, leckt (Maul auf/zu), schaut alle paar Sekunden kurz auf
const drink = (p) => {
  const look = bump(p, 0.62, 0.86);
  const lap = (1 - look) * Math.max(0, Math.sin(p * TAU * 6));
  return pose({ lean: -100 + 20 * look, hip: 34 + 3 * look, hand: { near: [-6, 16 - 6 * look], far: [1, 16 - 6 * look] },
    headRot: -46 + 44 * look, head: { eye: look > 0.3 ? 'open' : 'closed', mouth: 0.5 * lap, ear: 10 * look },
    tail: { mid: [52, -4], end: [80, -1] } });
};
// Alarm: ganz aufgerichtet, Brust breit, trommelt zweimal mit dem Hinterfuß (Krach), Staub beim Aufstampfen
const alarm = (p) => {
  const q = (p * 2) % 1, lift = 24 * bump(q, 0.1, 0.45), hit = q > 0.45 ? (q - 0.45) / 0.4 : 0;
  return pose({ lean: -3, hip: 50, chest: 1.18 + 0.03 * Math.sin(p * TAU * 2),
    feet: { near: { heel: [8 + lift * 0.3, -14 - lift], ball: [-6, -2 - lift], toe: [-18, -1 - lift * 0.8] }, far: { heel: [14, -10], ball: [0, -1], toe: [-12, 0] } },
    hand: { near: [-8, 18], far: [-2, 20] }, tail: { mid: [44, -4], end: [66, -1] },
    head: { eye: 'wide', ear: 14, mouth: 0.4 * bump(q, 0.4, 0.7) }, headRot: 4 + 3 * Math.sin(p * TAU),
    extra: hit > 0 && hit < 1 ? dust(-8, hit) : '' });
};
// flüchten: große, flache Sätze (Spielgröße: TRAVEL_RUN je Zyklus), Ohren angelegt
const run = (p) => hopAt(p, { high: 34, lean: lerp(-70, -86, ramp(p, 0.14, 0.36) * (1 - ramp(p, 0.78, 0.95))), head: { ear: 26, eye: 'wide' } });
// Eukalyptuszweig: Ursprung = Griff (Stielmitte), Spitze mit den Blättern in Richtung ang (Grad); eaten 0..1 frisst die
// Blätter von der Spitze her, op = Deckkraft
function twig(at, ang, eaten = 0, op = 1) {
  const leaves = [[20, -3, -30], [17, 3, 35], [13, -3, -40], [10, 3, 30], [6, -3, -35], [3, 3, 40]];
  const gone = Math.round(eaten * leaves.length), tip = 22 - (eaten > 0.98 ? 12 : gone * 3);
  let s = `<path d="M-6 0 Q8 -1.5 ${f(tip)} 0" stroke="#B8A890" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  leaves.forEach(([x, y, r], i) => { if (i < gone) return;
    s += `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="2.4" transform="rotate(${r} ${x} ${y})" fill="${i % 3 ? '#9DB2A0' : '#88A08E'}"/>`; });
  return `<g transform="translate(${P(at)}) rotate(${f(ang)})" opacity="${f(op)}">${s}</g>`;
}
// Laub fressen (BROWSE_T Sekunden): bückt sich, hebt einen Eukalyptuszweig vom Boden auf, richtet sich auf und knabbert
// eine Weile daran (kleine Bisse, die Blätter verschwinden von der Spitze her, die Hand schiebt nach), dann sinkt die Hand
// langsam in die Stehhaltung von idle zurück. Der Zweig erscheint am Anfang leise am Boden, am Ende ist er aufgefressen.
const BROWSE_T = 5.2;
const browse = (p) => {
  const v = V(), b = v.body, t = p * BROWSE_T, rs = (a, c) => ramp(t, a, c);
  const down = rs(0.15, 1.0) * (1 - rs(1.25, 1.95));               // gebückt
  const up = rs(1.25, 1.95) * (1 - rs(4.35, 5.2));                 // aufgerichtet, Hand am Maul
  const lean = lerp(lerp(-26, -96, down), -20, up * (1 - down)), hip = lerp(38, 33, down) + 2 * up;
  const H = [6, -hip], SH = add(H, rot([-8 * b, -48 * b], lean));
  // Knabbern: alle 0,55 s ein kleiner Biss (Hand schiebt den Zweig ans Maul), dazwischen kauen
  const nib = t > 1.95 && t < 4.3 ? (t - 1.95) / 0.55 % 1 : -1;
  const bite = nib < 0 ? 0 : bump(nib, 0, 0.3), chew = nib < 0 ? 0 : Math.max(0, Math.sin(nib * TAU * 2)) * (nib > 0.3 ? 1 : 0);
  // nach dem letzten Bissen noch etwas weiterkauen, während die Hand sinkt
  const after = t >= 4.3 && t < 5.0 ? Math.max(0, Math.sin((t - 4.3) * TAU * 3.5)) * (1 - rs(4.6, 5.0)) : 0;
  const headRot = lerp(lerp(22, -48, down), 12, up * (1 - down)) + 4 * bite + 2 * (chew + after);
  // Maul in Weltkoordinaten (wie in pose: Genick + Kopfdrehung)
  const N = add(add(H, rot([-2 * b, -60 * b], lean)), [-1, -4]), mouth = add(N, rot([-17 * v.head, 6 * v.head], headRot));
  const G = [-46, -2];                                              // Zweig am Boden (Griff), vor den Zehen
  const held = t >= 1.15, eaten = rs(2.0, 4.25);
  // Hand so, dass die vorderste noch übrige Blattreihe am Maul liegt; der Zweig zeigt schräg nach vorn oben
  const MA = rad(-118), reachL = 20 - 17 * eaten + 3 - 3 * bite;
  const atMouth = add(mouth, [-Math.cos(MA) * reachL, -Math.sin(MA) * reachL]);
  const rel = (w) => [w[0] - SH[0], w[1] - SH[1]], IDLE = [-10, 26];
  let handN;
  if (t < 1.15) handN = lp(IDLE, rel(G), rs(0.4, 1.05));
  else if (t < 4.3) handN = rel(lp(G, atMouth, rs(1.25, 1.95)));
  else handN = lp(rel(atMouth), IDLE, rs(4.3, 5.2));
  const hw = add(SH, handN);
  const ang = held ? lerp(180, -118, rs(1.25, 1.95)) : 180;
  const op = rs(0, 0.35) * (1 - rs(4.2, 4.4));
  return pose({ lean, hip, headRot, hand: { near: handN, far: lp([-6, 26], [-2, 14], down) },
    head: { mouth: Math.max(0.5 * bite, 0.35 * chew, 0.3 * after), eye: chew > 0.6 || after > 0.6 ? 'happy' : 'open', ear: 6 * down },
    tail: down > 0.01 ? { mid: lp([50, -6], [52, -4], down), end: lp([74, -2], [80, -1], down) } : undefined,
    extra: op > 0.01 ? twig(held ? hw : G, ang, eaten, op) : '' });
};
// sich wehren (bis zur Brust im Wasser, die Dingos davor): aufgerichtet, schlägt abwechselnd mit den Armen nach vorn, Maul auf
const defend = (p) => {
  const a = Math.max(0, Math.sin(p * TAU * 2)), b = Math.max(0, -Math.sin(p * TAU * 2));
  return pose({ lean: -4 - 4 * (a + b), hip: 48, chest: 1.15, head: { eye: 'wide', mouth: 0.5 + 0.4 * (a + b), ear: 20 }, headRot: 10,
    hand: { near: [-10 - 22 * a, 14 - 14 * a], far: [-6 - 22 * b, 16 - 14 * b] }, feet: { near: TIPTOE }, tail: { mid: [44, -4], end: [66, -1] } });
};
// nass und erschöpft (nach der Flucht ins Wasser): Kopf hängt, hechelt, Tropfen fallen von Bauch, Armen und Schwanz
const tired = (p) => {
  const pant = Math.max(0, Math.sin(p * TAU * 4));
  return pose({ lean: -38, hip: 33, chest: 1 + 0.05 * pant, headRot: -14, head: { mouth: 0.35 + 0.4 * pant, eye: p > 0.4 && p < 0.47 ? 'closed' : 'open', ear: 24 },
    hand: { near: [-6, 30], far: [-2, 30] }, extra: drops(p, [[-14, -30, 0], [-4, -20, 0.4], [22, -12, 0.7], [44, -10, 0.2], [-20, -20, 0.55]]) });
};
// Ruf (für den Rekorder): tiefes Husten/Grunzen, Kopf vor, Maul zweimal auf, Brust pumpt
const call = (p) => {
  const c = bump(p, 0.1, 0.45) + bump(p, 0.5, 0.85);
  return pose({ lean: -26 - 6 * c, hip: 38, chest: 1 + 0.08 * c, headRot: 14 - 12 * c, head: { mouth: 0.9 * c, ear: -4 * c } });
};
// schlafen: liegt lang auf dem Boden, Kopf auf den Armen, atmet, Augen zu
const sleep = (p) => {
  const br = Math.sin(p * TAU);
  return pose({ lean: -96, hip: 24 + 0.6 * br, chest: 1 + 0.03 * br, headRot: -6, head: { eye: 'closed', ear: 30 },
    feet: { near: { heel: [34, -4], ball: [8, -2], toe: [-4, -1] } }, hand: { near: [-14, 9], far: [-8, 9] },
    tail: { mid: [52, -2], end: [82, -1] } });
};
const CELL = { CW: 220, CH: 160, FX: 96, FY: 148 };
const CELLS = { run: { CW: 240, CH: 170, FX: 96, FY: 158 } };
const TRAVEL = 60;            // nur für den Bau; im Spiel bewegt es sich nur in der Luft (ROO_* in ClearingScene.js)
const RUN_TRAVEL = 84;
const ANIMS = { idle, walk, joy, drink, alarm, run, browse, defend, tired, call, sleep };

module.exports = { BROWSE_T, VARIANTS, VARIANT, RARE, SIZE, LOOK, setLook, pose, head, POSES, ...ANIMS, ANIMS, CELL, CELLS, TRAVEL, RUN_TRAVEL, AIR };
