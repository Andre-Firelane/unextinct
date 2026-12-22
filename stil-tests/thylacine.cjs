// Beutelwolf (Australien/Tasmanien, plan.md 6f, Fang „Der stille Verfolger“): langer Rumpf, kurze Beine, Streifen
// auf dem hinteren Rücken, steifer dicker Schwanz (wie ein Känguru), runde kurze Stehohren, langer Kiefer, der
// sich fast 80 Grad weit öffnet (Gähn-Drohung). Seitlich, Blick nach links, Fußpunkt (0,0).
// Eine Pose-Funktion; die vier Entwürfe sind nur Einstellungen (VARIANTS), siehe thylacine-varianten.cjs.
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: sandig graubraun, 14 schmale dunkle Streifen, heller Augenring, steifer Schwanz',
    fur: '#B59570', furD: '#8E7254', furL: '#CBAE88', belly: '#E8D8BC', nose: '#2E2420', stripe: '#4A3426', eyeCol: '#3A2C24',
    head: 1, eye: 1, ears: 1, leg: 1, body: 1, stripes: 14, sw: 1.6, ring: true },
  B: { label: 'Freundlich: großer Kopf, große Augen, ockerfarben, rundlich, wenige breite Streifen',
    fur: '#D4A266', furD: '#B4844C', furL: '#E6BE88', belly: '#F6EAD2', nose: '#4A3028', stripe: '#6A4430',
    head: 1.35, eye: 2, ears: 1.25, leg: 0.88, body: 0.95, round: true, cute: true, stripes: 7, sw: 3.2 },
  C: { label: 'Kantig (wie Dingo und Säbelzahn): gelbbraun, Streifen als spitze Keile, schmale Schnauze',
    fur: '#C39A5E', furD: '#9C7644', furL: '#D8B47C', belly: '#EEDDBC', nose: '#2A201C', stripe: '#4E3220', eyeCol: '#D89A36',
    head: 1.1, eye: 1.25, ears: 1.1, leg: 1, body: 1.02, angular: true, stripes: 11, sw: 2.6, wedge: true, cheek: true },
  D: { label: 'Nachtschatten: kühles Graubraun, helle Gesichtsmaske, große helle Augen (nachtaktiv), dunkle Streifen',
    fur: '#8A7C6E', furD: '#6A5E52', furL: '#A49686', belly: '#DCD2C2', nose: '#1A1614', stripe: '#2E2622', eyeCol: '#F0C860',
    head: 1.12, eye: 1.55, ears: 1.1, leg: 1, body: 1, stripes: 12, sw: 2, mask: '#E4DACA', eyeRim: true },
};
// Mischung (Andre, 21. Dezember 2026): Farbe von A, Gesicht von D, Streifen von B
const A0 = VARIANTS.A, B0 = VARIANTS.B, D0 = VARIANTS.D;
VARIANTS.E = { ...A0, label: 'E: Farbe A, Gesicht D, Streifen B', ring: false,
  head: D0.head, eye: D0.eye, ears: D0.ears, eyeCol: D0.eyeCol, eyeRim: true, mask: '#E6D6BC',
  stripes: B0.stripes, sw: B0.sw, softStripes: true, stripe: '#5E4230' };
// Knopfaugen statt Mandelaugen (Andre, 21. Dezember 2026, zum Vergleich): F klein wie beim Känguru, G etwas größer
VARIANTS.F = { ...VARIANTS.E, label: 'F: wie E, Knopfaugen (klein, wie Känguru)', button: 1.6 };
VARIANTS.G = { ...VARIANTS.E, label: 'G: wie E, Knopfaugen (etwas größer)', button: 2.1 };
const VARIANT = { id: 'G' };   // gewählt (Andre, 21. Dezember 2026): E mit Knopfaugen, etwas größer als beim Känguru
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 21. Dezember 2026 (thylacine-varianten-selten.png)
const RARE = {
  S1: { tier: 'rare', name: { en: 'red thylacine', de: 'Rotfuchs-Beutelwolf' }, say: { en: 'a red thylacine', de: 'ein Rotfuchs-Beutelwolf' },
    look: { fur: '#B8774A', furD: '#955C36', furL: '#CC9064', belly: '#F0DCC0', mask: '#F0DCC0', stripe: '#4A2A1C' } },
  S2: { tier: 'rare', name: { en: 'silver thylacine', de: 'Silber-Beutelwolf' }, say: { en: 'a silver thylacine', de: 'ein Silber-Beutelwolf' },
    look: { fur: '#A8A49C', furD: '#87837C', furL: '#BEBAB2', belly: '#ECE8E0', mask: '#EEEAE2', stripe: '#2A2826' } },
  E1: { tier: 'epic', name: { en: 'albino thylacine', de: 'Albino-Beutelwolf' }, say: { en: 'an albino thylacine', de: 'ein Albino-Beutelwolf' },
    look: { fur: '#EEE8DE', furD: '#D6CEC2', furL: '#FAF6F0', belly: '#FFFFFF', mask: '#FFFFFF', stripe: '#D8C4A8', eyeCol: '#E87A8A', btnCol: '#C85A6A', nose: '#D88A8A' } },
  E2: { tier: 'epic', name: { en: 'black thylacine', de: 'schwarzer Beutelwolf' }, say: { en: 'a black thylacine', de: 'ein schwarzer Beutelwolf' },
    look: { fur: '#34302E', furD: '#24201E', furL: '#4A4542', belly: '#6A6460', mask: '#8A847E', stripe: '#C8C4BC', eyeCol: '#F0C860' } },
};
const SIZE = { v: 0.9 };   // etwas größer als der Dingo (0,85), Schulter unter Ivys Hüfte
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
let CLIP = 0;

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

// Kopf, Ursprung am Hinterkopf (Ohransatz), Schnauze nach links. o: mouth 0..1 (1 = Gähn-Drohung, fast 80 Grad),
// eye open|closed|half|wide, ear (Grad, + = angelegt), rot
function head(o = {}) {
  const v = V(), g = (o.mouth || 0) * 34;
  let s = '';
  const ear = (far) => {
    const sh = v.angular ? 'M-5 1 L-4 -9 L0 -12 L4 -8 L4 1 Z' : v.round ? 'M-6 1 C-8 -9 -3 -14 1 -13 C5 -12 6 -5 4 1 Z' : 'M-5 1 C-6 -6 -3 -11 0 -11 C3 -11 5 -6 4 1 Z';
    let e = `<path d="${sh}" fill="${far ? v.furD : v.fur}"/>`;
    if (!far) e += `<path d="${v.angular ? 'M-3 0 L-2.4 -7 L0 -9 L2 -6 L2 0 Z' : 'M-3 0 C-3.6 -4 -2 -7.5 0 -7.5 C2 -7.5 2.6 -4 2 0 Z'}" fill="#D8A890" opacity="0.75"/>`;
    return `<g transform="translate(${(far ? 3 : -2) + (v.earDx || 0)} -8) rotate(${f(o.ear || 0)}) scale(${v.ears})">${e}</g>`;
  };
  s += ear(true);
  // Unterkiefer (dreht sich um den Mundwinkel weit nach unten)
  // Unterkiefer endet am Gelenk (Andre: geschlossen ragte er hinten zu weit in Kopf und Hals)
  const jaw = v.angular ? `<path d="M-30 2 L-11 3 L-12 4.6 L-24 6 Z" fill="${v.belly}"/>`
    : `<path d="M-30 2 C-22 1.4 -15 2 -11 3 L-11.5 4.4 C-16 5.8 -23 6.2 -28.5 4.5 Z" fill="${v.belly}"/>`;   // läuft zum Gelenk hin spitz zu
  // Offenes Maul: Gelenk am Mundwinkel unter dem Auge (nicht hinten am Kopf), dahinter bleibt die Wange geschlossen;
  // kleiner dunkler Rachen nur am Mundwinkel, die Zunge liegt flach auf dem Unterkiefer und dreht mit ihm
  const HX = -12, HY = 3.6;
  const rot = (x, y) => { const t = -g * Math.PI / 180, dx = x - HX, dy = y - HY; return [HX + dx * Math.cos(t) - dy * Math.sin(t), HY + dx * Math.sin(t) + dy * Math.cos(t)]; };
  if (g > 1) {
    const [lx, ly] = rot(-19, 2.4);
    s += `<path d="M${HX} ${HY} L-19 2 Q${f((-19 + lx) / 2 + 2)} ${f((2 + ly) / 2)} ${f(lx)} ${f(ly)} Z" fill="#4A3030"/>`;
    if (g > 12) s += `<path d="M-29 1.5 L-27.6 4.2 L-26.2 1.5 Z M-20 2 L-19.2 3.6 L-18.4 2 Z" fill="#FFFFFF"/>`;
  }
  const tongue = g > 1 ? `<path d="M-24 2.2 C-20 1.2 -16 1.4 -12.5 2.4 L-12.5 3.6 C-16 3.6 -20 3.8 -23.6 3.6 C-24.6 3.2 -24.6 2.6 -24 2.2 Z" fill="#C97C78"/>` : '';
  s += `<g transform="rotate(${f(-g)} ${HX} ${HY})">${jaw}${tongue}${g > 12 ? '<path d="M-28 2.4 L-26.8 -0.2 L-25.6 2.4 Z" fill="#FFFFFF"/>' : ''}</g>`;
  if (g > 1) {   // Wange hinter dem Mundwinkel: verbindet Schädel und gesenkten Unterkiefer
    const [ax, ay] = rot(-12, 7.6), [bx, by] = rot(-5, 7.8);
    s += `<path d="M${HX} ${HY} L-4 4.6 L2 4.4 L${f(Math.max(bx, -2))} ${f(by)} L${f(ax)} ${f(ay)} Z" fill="${v.belly}"/>`;
  }
  // Schädel: lang, kräftige Schnauze, flache Stirn
  const skull = v.round
    ? [[6, -2], [3, -10], [-6, -13], [-15, -11], [-21, -6], [-31, -3], [-33, 1], [-28, 3], [-6, 5], [4, 4]]
    : v.angular
      ? [[6, -2], [2, -10], [-8, -12], [-17, -9], [-23, -5], [-33, -2.6], [-34, 1], [-29, 2.6], [-6, 4.4], [4, 4]]
      : [[6, -2], [2, -10], [-8, -12], [-17, -9.5], [-23, -5.2], [-33, -2.6], [-34.5, 0.6], [-29, 2.6], [-6, 4.8], [4, 4]];
  s += `<path d="${path(v, skull)}" fill="${v.fur}"/>`;
  if (v.mask) s += `<path d="${path(v, [[-7, -9], [-17, -8], [-24, -4], [-33, -1.5], [-33, 1], [-26, 2.8], [-10, 4], [-4, 0]])}" fill="${v.mask}" opacity="0.85"/>`;
  else s += `<path d="${path(v, [[-22, -1.2], [-33, -0.8], [-33.6, 1], [-29, 2.6], [-12, 4.4], [-6, 4], [-8, 0]])}" fill="${v.belly}"/>`;
  if (v.cheek) s += `<path d="M-13 -2 L-3 -4 L1 4 L-10 5 Z" fill="${v.belly}" opacity="0.85"/>`;
  if (v.round) s += `<ellipse cx="-6" cy="1" rx="6" ry="4.5" fill="${v.belly}" opacity="0.8"/>`;
  s += `<path d="M-21 -5.8 L-32 -2.8" stroke="${v.furD}" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>`;
  // Nase
  s += `<path d="M-35.4 -1.8 C-34 -3.6 -31.4 -3.4 -30.6 -2 C-31 -0.2 -33.6 0.6 -35.2 -0.4 Z" fill="${v.nose}"/>`;
  // kurze Schnauze (Junges): alles bis hier vorn um x = -8 gestaucht, das Auge rückt mit, bleibt aber rund
  const sn = v.snout || 1;
  if (sn !== 1) s = `<g transform="translate(-8 0) scale(${f(sn)} 1) translate(8 0)">${s}</g>`;
  // Auge mit hellem Ring (echt: helle Flecken ums Auge)
  const ex = -8 + ((v.round ? -13 : -14) + 8) * sn, ey = v.round ? -5.5 : -5.4, r = 1.3 * v.eye * (o.eye === 'wide' ? 1.15 : 1), e = o.eye || 'open';
  if (v.ring) s += `<ellipse cx="${ex}" cy="${ey}" rx="${f(r + 2.6)}" ry="${f(r + 2)}" fill="${v.belly}" opacity="0.9"/>`;
  if (e === 'closed') s += `<path d="M${f(ex - r - 0.8)} ${ey} Q${ex} ${f(ey + r + 0.5)} ${f(ex + r + 0.8)} ${ey}" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${f(ex - r - 0.8)} ${f(ey + 0.8)} Q${ex} ${f(ey - r - 0.5)} ${f(ex + r + 0.8)} ${f(ey + 0.8)}" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`;
  else if (v.button) {   // Knopfauge wie beim Känguru (Andre, 21. Dezember 2026): dunkler Punkt, heller Glanz, Braue
    const rb = v.button * (o.eye === 'wide' ? 1.15 : 1);
    if (o.eye === 'wide') s += `<circle cx="${ex}" cy="${ey}" r="${f(rb + 1.3)}" fill="#FFFFFF"/>`;
    s += `<circle cx="${ex}" cy="${ey}" r="${f(rb)}" fill="${v.btnCol || C.ink}"/><circle cx="${f(ex - rb * 0.35)}" cy="${f(ey - rb * 0.4)}" r="${f(rb * 0.38)}" fill="${C.cream}"/>`;
    if (e === 'half') s += `<path d="M${f(ex - rb - 1.2)} ${f(ey - 0.3)} L${f(ex + rb + 1.2)} ${f(ey - 0.8)}" stroke="${v.furD}" stroke-width="1.8" stroke-linecap="round"/>`;
    else if (!v.noBrow) s += `<path d="M${f(ex - rb - 1.5)} ${f(ey - rb - 1.2)} Q${ex} ${f(ey - rb - 2.4)} ${f(ex + rb + 1.5)} ${f(ey - rb - 0.8)}" stroke="${v.furD}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  }
  else {
    if (v.cute) s += `<circle cx="${ex}" cy="${ey}" r="${f(r + 1)}" fill="#FFFFFF"/><circle cx="${f(ex - 0.3)}" cy="${ey}" r="${f(r)}" fill="${C.ink}"/>`;
    else s += `<path d="M${f(ex - r - 1.2)} ${f(ey + 0.4)} Q${ex} ${f(ey - r - 0.8)} ${f(ex + r + 1)} ${f(ey - 0.6)} Q${ex} ${f(ey + r + 0.4)} ${f(ex - r - 1.2)} ${f(ey + 0.4)} Z" fill="${v.eyeCol}"${v.eyeRim ? ` stroke="${C.ink}" stroke-width="0.7"` : ''}/><circle cx="${f(ex - 0.2)}" cy="${f(ey - 0.1)}" r="${f(r * 0.62)}" fill="${C.ink}"/>`;
    s += `<circle cx="${f(ex - r * 0.5)}" cy="${f(ey - r * 0.45)}" r="${f(r * 0.3)}" fill="${C.cream}"/>`;
    if (e === 'half') s += `<path d="M${f(ex - r - 1.6)} ${f(ey - 0.4)} L${f(ex + r + 1.4)} ${f(ey - 1)}" stroke="${v.furD}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  s += ear(false);
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Bein: vorn gerade; hinten langer Mittelfuß (Ferse tief, echt: läuft hinten fast auf der ganzen Sohle)
function leg(v, x, top, len, w, col, back, dx = 0, lift = 0) {
  const kx = x + dx * 0.5 + (back ? 7 : -0.5), ky = (back ? -len * 0.3 : -len * 0.48) - lift * 0.6;
  const fx = x + dx, fy = -lift, tw = back ? w * 1.6 : w;
  const pts = [[x - tw / 2, -top], [x + tw / 2, -top], [kx + w * 0.34, ky], [fx + w * 0.3, fy - 3], [fx - w * 0.3, fy - 3], [kx - w * 0.34, ky]];
  let s = `<polygon points="${pts.map(([a, b]) => `${f(a)},${f(b)}`).join(' ')}" fill="${col}"/>`;
  s += `<path d="M${f(fx - w * 0.5 - (back ? 4 : 2))} ${f(fy)} Q${f(fx - w * 0.5 - (back ? 4 : 2))} ${f(fy - 4)} ${f(fx)} ${f(fy - 4)} Q${f(fx + w * 0.4)} ${f(fy - 4)} ${f(fx + w * 0.4)} ${f(fy)} Z" fill="${col}"/>`;
  return s;
}

// Schwanz: dick am Ansatz, lang und steif, fast waagrecht (echt: konnte ihn kaum wedeln); ta Grad (+ = hoch)
function tail(v, ta, x, y) {
  const sh = v.angular ? 'M-2 -5 L14 -3.4 L32 -0.8 L42 1.4 L32 3.4 L14 5 L-2 7 Z'
    : 'M-2 -5 C10 -4 24 -1.6 40 0.6 C43 1 43 2.6 40 3 C24 4 10 5.4 -2 7 Z';
  let s = `<path d="${sh}" fill="${v.fur}"/><path d="${v.angular ? 'M-2 3 L20 3.6 L40 2.6 L20 5.2 L-2 7 Z' : 'M-2 3 C12 3.4 26 3 40 2.4 C26 4.2 12 5.6 -2 7 Z'}" fill="${v.furD}" opacity="0.45"/>`;
  // Streifen laufen ein Stück auf den Schwanzansatz
  for (let i = 0; i < 2; i++) s += `<path d="M${2 + i * 5} -4.8 L${f(3.4 + i * 5)} 1 L${f(4.4 + i * 5)} -4.6 Z" fill="${v.stripe}" opacity="0.9"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(-ta)}) scale(${v.tailK || 1})">${s}</g>`;
}

// o: legs {nf, nb, ff, fb: [dx, lift]}, bob, crouch, neck (Grad, + = Kopf hoch), dip, lean, tail, head {…}, lie, shadow
function pose(o = {}) {
  const v = V(), B = v.body, cr = o.crouch || 0, L = (o.lie ? 4 : 21) * v.leg, b = (o.bob || 0) + 6 * cr;
  const lgs = o.legs || STAND;
  let s = o.shadow === false ? '' : `<ellipse cx="4" cy="0" rx="${f(40 * B)}" ry="6" fill="${C.ink}" opacity="0.16"/>`;
  const legAt = (k, x, w, col, back) => leg(v, x * B, L + 5 - b, L - b, w, col, back, lgs[k][0], lgs[k][1]);
  if (o.lie) {   // liegt: Vorderpfoten nach vorn gestreckt, Hinterbein eingeschlagen
    s += `<path d="M${f(-18 * B)} -1 L${f(-38 * B)} -1 Q${f(-40 * B)} -4 ${f(-37 * B)} -5 L${f(-18 * B)} -7 Z" fill="${v.furD}"/>`;
  } else s += legAt('ff', -18, 6.5, v.furD, false) + legAt('fb', 22, 6, v.furD, true) + legAt('nf', -24, 7, v.fur, false) + legAt('nb', 18, 7.5, v.fur, true);
  const y0 = -L + b, P = (x, y) => [x * B, y0 - y];
  // Rumpf: lang, fast gerade Rückenlinie, Kruppe kaum höher (Hinterbeine länger als vorn)
  const bodyPts = v.round
    ? [[-28, 6], [-32, 16], [-24, 25], [-6, 24], [14, 24], [30, 22], [34, 12], [28, 3], [10, 5], [-10, 3]]
    : v.angular
      ? [[-26, 4], [-31, 14], [-25, 23], [-6, 22], [14, 22], [30, 22], [33, 12], [27, 3], [10, 5], [-10, 3]]
      : [[-26, 4], [-31, 15], [-24, 24], [-6, 22.5], [14, 22], [30, 21.5], [33, 12], [27, 3], [10, 5], [-10, 3]];
  const bd = path(v, bodyPts.map(([x, y]) => P(x, y)));
  let r = `<path d="${bd}" fill="${v.fur}"/>`;
  r += `<path d="${path(v, [[-26, 4], [-31, 15], [-26, 18], [-20, 8], [-6, 3], [10, 5.5], [-6, 2]].map(([x, y]) => P(x, y)))}" fill="${v.belly}"/>`;   // Brust und Bauch hell
  r += `<path d="${path(v, [[18, 8], [27, 3], [33, 12], [30, 20], [20, 16]].map(([x, y]) => P(x, y)))}" fill="${v.furD}" opacity="0.28"/>`;   // Keule
  // Streifen: vom hinteren Rücken bis zum Schwanzansatz, vorn kurz, hinten lang (im Rumpf abgeschnitten)
  const id = `thyc${CLIP++}`, n = v.stripes, x0 = v.stripeFrom ?? -2, x1 = 31;
  let st = '';
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0, x = x0 + (x1 - x0) * t, len = 6 + 10 * Math.min(1, t * 1.3), w = v.sw * (0.75 + 0.4 * Math.sin(Math.PI * t));
    const [ax, ay] = P(x - w / 2, 26), [bx, by] = P(x + w / 2, 26), [cx, cy] = P(x + 1.6, 26 - len);
    st += v.wedge || !(v.round || v.softStripes) ? `<path d="M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)} L${f(cx)} ${f(cy)} Z" fill="${v.stripe}"/>`
      : `<path d="M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)} Q${f(cx + w * 0.6)} ${f(cy + 2)} ${f(cx)} ${f(cy)} Q${f(cx - w * 0.4)} ${f(cy + 2)} ${f(ax)} ${f(ay)} Z" fill="${v.stripe}"/>`;
  }
  if (v.saddle) r += `<path d="${path(v, [[-20, 22], [0, 23], [20, 22.5], [30, 21], [26, 14], [6, 15], [-14, 16]].map(([x, y]) => P(x, y)))}" fill="${v.saddle}" opacity="0.75"/>`;   // dunkler Sattel
  r += `<clipPath id="${id}"><path d="${bd}"/></clipPath><g clip-path="url(#${id})" opacity="0.9">${st}</g>`;
  r = tail(v, o.tail ?? -4, 31 * B, y0 - 16) + r;   // Schwanz hinter dem Rumpf
  // Hals und Kopf
  let nk = `<path d="${path(v, [[8, -2], [2, -12], [-8, -14], [-12, 4], [-4, 10], [8, 6]])}" fill="${v.fur}"/>`;
  nk += `<path d="${path(v, [[-12, 4], [-10, -4], [-4, 4], [4, 7], [-4, 10]])}" fill="${v.belly}" opacity="0.95"/>`;
  nk += `<g transform="translate(-6 -12)">${head(o.head || {})}</g>`;
  if (o.dip) nk = `<path d="${path(v, [[2, -10], [-10, -12], [-10 - o.dip * 0.4, -12 + o.dip], [2 - o.dip * 0.4, -2 + o.dip]])}" fill="${v.fur}"/>` + nk.replace('<g transform="translate(-6 -12)">', `<g transform="translate(${f(-6 - o.dip * 0.4)} ${f(-12 + o.dip)})">`);
  const [nx, ny] = P(-25, 21);
  r += `<g transform="translate(${f(nx)} ${f(ny)}) rotate(${f((o.neck || 0) - 22)})">${nk}</g>`;
  if (o.lie) r += `<path d="M${f(-20 * B)} -0.5 L${f(-36 * B)} -0.5 Q${f(-38 * B)} -3.6 ${f(-35 * B)} -4.4 L${f(-20 * B)} -6 Z" fill="${v.fur}"/>`;
  if (o.lie) r += `<path d="${path(v, [[16, 2], [30, 4], [32, 12], [22, 13], [12, 8]].map(([x, y]) => P(x, y)))}" fill="${v.furD}" opacity="0.35"/>`;   // Hinterbein unterm Bauch
  s += `<g transform="rotate(${f(o.lean || 0)} 0 ${f(y0 - 14)})">${r}</g>`;
  return `<g transform="scale(${f(SIZE.v)})">${s}</g>`;
}

const TAU = Math.PI * 2;
const STAND = { nf: [0, 0], nb: [0, 0], ff: [0, 0], fb: [0, 0] };
const trot = (p, A = 7, H = 4) => { const l2 = (q) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), nb: l2(0), ff: l2(Math.PI), fb: l2(Math.PI) }; };
const POSES = {
  stand: () => pose({}),
  follow: () => pose({ legs: trot(0.2, 6, 3), bob: -1, neck: -14, tail: -6, head: { rot: 8 } }),   // folgt in Abstand, Kopf tief, schaut zu Ivy
  lie: () => pose({ lie: true, neck: 2, tail: -2, head: { eye: 'half', ear: 6 } }),
  gape: () => pose({ legs: { ...STAND, nb: [3, 0], fb: [3, 0] }, lean: 4, neck: 16, tail: -2, head: { mouth: 1, rot: -10, ear: 22, eye: 'wide' } }),
  shy: () => pose({ legs: { ...STAND, nf: [5, 0], ff: [5, 0] }, crouch: 0.4, lean: 6, neck: -4, tail: -12, head: { ear: 30, rot: 6 } }),   // weicht zurück
  sniff: () => pose({ legs: { ...STAND, nf: [-4, 0] }, lean: -4, neck: -10, tail: -2, head: { rot: -4, eye: 'half' } }),   // schnuppert an Ivys Hand = bereit
};

// ---------- Bewegungen (p = 0..1; Bildzahl in N, 12 Bilder pro Sekunde) ----------
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const blink = (p, a) => (p > a && p < a + 0.04 ? 'closed' : 'open');
const TROT_A = 6, RUN_A = 11;
// Stehen (48): atmet, schaut umher, ein Ohr dreht, Schwanz bleibt steif (echt: kaum gewedelt)
function idleO(p) {
  const br = Math.sin(TAU * p), look = bump(p, 0.35, 0.65);
  return { bob: 0.3 * br, neck: 1.2 * br + 5 * look, tail: -4 + 1.5 * br, head: { rot: -4 * look, ear: -10 * bump(p, 0.72, 0.8), eye: blink(p, 0.86) } };
}
// Traben (12): leise, Kopf tief, schaut zu Ivy (folgt ihr in Abstand)
function walkO(p) { return { legs: trot(p, TROT_A, 3.6), bob: -0.7 * Math.abs(Math.sin(TAU * p * 2)), neck: -12 + 1.2 * Math.sin(TAU * p * 2), tail: -6 + Math.sin(TAU * p), head: { rot: 7 } }; }
// Rennen (8): flieht ins Versteck, gestreckt, Ohren angelegt
function runO(p) {
  const l2 = (q, A, H) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { legs: { nf: l2(0, RUN_A, 6), ff: l2(0.5, RUN_A, 6), nb: l2(Math.PI, RUN_A, 5), fb: l2(Math.PI + 0.5, RUN_A, 5) },
    bob: -1.5 + 2.5 * Math.abs(Math.sin(TAU * p)), lean: -2 * Math.sin(TAU * p), neck: -10, tail: -2 + 2 * Math.sin(TAU * p), head: { ear: 30 } };
}
// Liegen (48): abgelegt, Kopf auf, atmet, blinzelt träge, ein Ohr dreht
function lieO(p) { const br = Math.sin(TAU * p); return { lie: true, bob: 0.25 * br, neck: 2 + 0.8 * br, tail: -2, head: { eye: blink(p, 0.5) === 'closed' ? 'closed' : 'half', ear: 6 - 10 * bump(p, 0.2, 0.3) } }; }
// Schlafen (48): liegt, Kopf auf den Pfoten, Augen zu
function sleepO(p) { const br = Math.sin(TAU * p); return { lie: true, bob: 0.4 * br, neck: -16 + 1 * br, tail: -2, head: { eye: 'closed', ear: 10, rot: 8 } }; }
// Gähn-Drohung (24, einmal, letztes Bild bleibt): hebt den Kopf, reißt das Maul auf, Ohren zurück
function gapeO(p) { const u = ramp(p, 0, 0.45); return { legs: { ...STAND, nb: [3 * u, 0], fb: [3 * u, 0] }, lean: 4 * u, neck: 16 * u, tail: -4 + 2 * u, head: { mouth: u, rot: -10 * u, ear: 22 * u, eye: u > 0.4 ? 'wide' : 'open' } }; }
// Schnuppern (48): steht ganz nah an Ivys Hand, Kopf vorgestreckt, Nase tupft (bereit)
function sniffO(p) { const n = Math.sin(TAU * p * 4); return { legs: { ...STAND, nf: [-4, 0] }, lean: -4, neck: -10 + 1.5 * n, tail: -2 + 1.5 * Math.sin(TAU * p), head: { rot: -4 + 2 * n, eye: 'half', ear: -4 } }; }
// Freude (24): hüpft einmal steif auf, Maul ein wenig auf
function joyO(p) { const h = bump(p, 0.15, 0.6); return { legs: { nf: [-2 * h, 4 * h], ff: [-2 * h, 4 * h], nb: [2 * h, 2 * h], fb: [2 * h, 2 * h] }, bob: -8 * h, lean: -4 * h, neck: 8 * h, tail: 6 * h, head: { mouth: 0.35 * h, eye: 'happy', ear: -6 * h } }; }
// Ruf (24): heiseres Husten-Bellen, Kopf hoch, Maul kurz zweimal auf
function callO(p) { const u = bump(p, 0, 1), m = bump(p, 0.15, 0.4) + bump(p, 0.5, 0.75); return { neck: 14 * u, tail: -4, lean: 2 * u, head: { mouth: 0.45 * m, rot: -8 * u, ear: 8 * u, eye: m > 0.5 ? 'closed' : 'open' } }; }
// Fressen (24): Kopf am Boden, kaut
function eatO(p) { const c = Math.max(0, Math.sin(TAU * p * 3)); return { legs: { ...STAND, nf: [-3, 0], ff: [-3, 0] }, lean: -6, neck: -52 + 4 * c, dip: 10, tail: -4, head: { rot: 22, mouth: 0.3 * c, ear: 6, eye: c > 0.6 ? 'closed' : 'open' } }; }
// Trinken (24): Kopf zum Wasser, leckt
function drinkO(p) { const c = Math.max(0, Math.sin(TAU * p * 4)); return { legs: { ...STAND, nf: [-4, 0], ff: [-4, 0] }, crouch: 0.3, lean: -7, neck: -58, dip: 13, tail: -4, head: { rot: 28, mouth: 0.15 * c, ear: 4 } }; }
const Fn = (fn) => (p = 0) => pose(fn(p));
const ANIMS = { idle: Fn(idleO), walk: Fn(walkO), run: Fn(runO), lie: Fn(lieO), sleep: Fn(sleepO), gape: Fn(gapeO), sniff: Fn(sniffO),
  joy: Fn(joyO), call: Fn(callO), eat: Fn(eatO), drink: Fn(drinkO) };
const N = { idle: 48, walk: 12, run: 8, lie: 48, sleep: 48, gape: 24, sniff: 48, joy: 24, call: 24, eat: 24, drink: 24 };
// Weg pro Zyklus: ein Fuß gleitet in der halben Runde 2·A zurück
const TRAVEL = 4 * TROT_A * SIZE.v, RUN_TRAVEL = 4 * RUN_A * SIZE.v;
const CELL = { CW: 164, CH: 110, FX: 86, FY: 88 };   // gemessen (tools/measure-svg.cjs): x -79 bis 71, y -82 bis 18
module.exports = { VARIANTS, VARIANT, RARE, LOOK, SIZE, setLook, pose, head, POSES, ...ANIMS, ANIMS, N, TRAVEL, RUN_TRAVEL, CELL };
