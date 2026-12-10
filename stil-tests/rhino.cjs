// Wollnashorn (Eiszeit, plan.md 6d): stürmt los, wenn Ivy zu nah kommt; rennt es in eine Schneewehe, steckt es fest.
// Seitlich gesehen, Blick nach links (wie Mammut, Flusspferd), Fußpunkt (0,0). Eine Pose-Funktion für alles; die vier
// Entwürfe sind nur Einstellungen (VARIANTS), VARIANT wählt den fürs Spiel (siehe rhino-varianten.cjs).
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Klassisch: graubraunes Zottelfell, langes leicht gebogenes Horn, Kopf tief',
    fur: '#8A6A4A', furD: '#6A4E36', furL: '#A88A64', skin: '#4E3E32', horn: '#D9CDB4', hornD: '#B8A88A',
    len: 1, high: 1, head: 1, leg: 1, horn1: 1, horn2: 1, bend: 0.5, fringe: 8, hump: 1 },
  B: { label: 'Bulldozer: fast schwarz, mächtiger Buckel, kurze dicke Beine, breites Schaufelhorn',
    fur: '#4A3E36', furD: '#352C26', furL: '#66574C', skin: '#2E2620', horn: '#CFC3A8', hornD: '#AFA286',
    len: 1.05, high: 0.95, head: 1.05, leg: 0.85, horn1: 0.9, horn2: 0.8, bend: 0.2, fringe: 11, hump: 1.35, shovel: true },
  C: { label: 'Knuffig: sandfarben, rund, großer Kopf, kurzes Horn, helle Mähne',
    fur: '#B89A6A', furD: '#94784E', furL: '#D4BA88', mane: '#EADCB8', skin: '#6A5440', horn: '#EFE6D2', hornD: '#D4C8AE',
    len: 0.88, high: 1.05, head: 1.25, leg: 0.85, horn1: 0.7, horn2: 0.7, bend: 0.8, fringe: 6, hump: 0.9, round: true },
  D: { label: 'Kantig (wie das Mammut): rotbraun, dunkle Haardecke über Kopf und Buckel, langes Säbelhorn',
    fur: '#7E5236', furD: '#5E3A26', furL: '#A06C48', mane: '#C9A27A', hairCol: '#4E3022', skin: '#4A3226', horn: '#E8DCC2', hornD: '#C8B896',
    len: 0.95, high: 1.05, head: 1.15, leg: 0.95, horn1: 1.25, horn2: 1, bend: 0.9, fringe: 9, hump: 1.1, angular: true, tufts: true },
  // nach Andre (10. Dezember 2026): Rumpf von C, Fell und Farbe von D, Öhrchen oben auf dem Kopf weiter vorn, aufgestellt
  E: { label: 'Rumpf von C, Fell von D (heller als das Mammut), Öhrchen oben, langes Säbelhorn (von D)',
    fur: '#A0724A', furD: '#7C5435', furL: '#C09066', mane: '#D8B88E', hairCol: '#5E3E2A', skin: '#4A3226', horn: '#E8DCC2', hornD: '#C8B896',
    len: 0.88, high: 1.05, head: 1.25, leg: 0.85, horn1: 1.2, horn2: 1, bend: 0.9, fringe: 8, hump: 0.9, round: true, tufts: true, earUp: true },
  F: { label: 'wie E, aber mit dem kurzen Horn von C',
    fur: '#A0724A', furD: '#7C5435', furL: '#C09066', mane: '#D8B88E', hairCol: '#5E3E2A', skin: '#4A3226', horn: '#E8DCC2', hornD: '#C8B896',
    len: 0.88, high: 1.05, head: 1.25, leg: 0.85, horn1: 0.7, horn2: 0.7, bend: 0.8, fringe: 8, hump: 0.9, round: true, tufts: true, earUp: true },
};
const VARIANT = { id: 'E' };   // gewählt 10. Dezember 2026 (Andre): Rumpf von C, Fell von D heller, Öhrchen oben, langes Horn
const SIZE = { v: 1.15 };
// Varianten im Spiel (plan.md 5.9, gewählt 10. Dezember 2026, Entwürfe in rhino-varianten-selten.cjs)
const RARE = {
  S1: { tier: 'rare', name: { en: 'silver-grey rhino', de: 'silbergraues Nashorn' }, say: { en: 'a silver-grey rhino', de: 'ein silbergraues Nashorn' },
    look: { fur: '#8C8A86', furD: '#6E6C68', furL: '#A8A6A2', mane: '#E2E0DA', hairCol: '#5A5854', skin: '#3E3C3A' } },
  S2: { tier: 'rare', name: { en: 'stub horn', de: 'Stummelhorn' }, say: { en: 'a stub-horned rhino', de: 'ein Stummelhorn' },
    look: { fur: '#5E4232', furD: '#46302A', furL: '#7A5844', hairCol: '#3A2820', horn1: 0.55, bend: 0.3 } },
  E1: { tier: 'epic', name: { en: 'white rhino', de: 'weißes Nashorn' }, say: { en: 'a white woolly rhino', de: 'ein weißes Wollnashorn' },
    look: { fur: '#EFE8DC', furD: '#D2C8B8', furL: '#FBF7F0', mane: '#FFFFFF', hairCol: '#DCD2C0', skin: '#C9958A', horn: '#FFF8EA', hornD: '#E6DCC6' } },
  E2: { tier: 'epic', name: { en: 'silver shaggy', de: 'Silber-Zottel' }, say: { en: 'a silver shaggy rhino', de: 'ein Silber-Zottel' },
    look: { pony: true, hairLen: 2.2, fringe: 18, fur: '#8C8A86', furD: '#6E6C68', furL: '#A8A6A2', mane: '#FFFFFF', hairCol: '#E8E6E0', skin: '#3E3C3A' } },
};   // größer als das Flusspferd, kleiner als das Mammut
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

function taper(pts, w0, w1, col) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = (w0 + (w1 - w0) * (i / (n - 1))) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  return `<polygon points="${[...L, ...R.reverse()].map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${col}"/>`;
}
const bez = (p0, p1, p2, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; });

// Kopf, Ursprung am Nacken; Blick nach links, Schnauze vorn unten. o: rot (− = Kopf gesenkt), eye ('open'|'closed'|'happy'|'angry'),
// ear (Grad), snort (0..1: Dampfwölkchen aus den Nüstern), mouth (0..1)
function head(o = {}) {
  const v = V();
  let s = '';
  // Schädel: lang, keilförmig, oben flach, die Schnauze breit
  s += v.angular
    ? `<path d="M10 -14 L-8 -20 L-30 -14 L-46 0 L-50 12 L-42 18 L-20 16 L6 12 Z" fill="${v.fur}"/>`
    : v.round
      ? `<path d="M10 -12 C0 -22 -22 -22 -34 -12 C-44 -6 -52 0 -53 6 C-53 10 -49 12 -45 12 C-40 16 -32 19 -20 18 C-6 17 12 10 10 -12 Z" fill="${v.fur}"/>`
      : `<path d="M10 -14 C-2 -20 -20 -20 -32 -12 C-42 -6 -50 4 -49 13 C-46 19 -30 18 -14 15 C0 13 10 8 10 -14 Z" fill="${v.fur}"/>`;
  // Lippe und Nüstern (von hinten, o.back: kein Gesicht)
  // Oberlippe vorn (greift Gras), der Unterkiefer liegt dahinter zurück
  if (!o.back) s += v.round
    ? `<path d="M-53 6 C-53 10 -49 12.5 -44 12 C-46 10.5 -48 8 -48 5 Z" fill="${v.skin}"/><path d="M-44 12 C-41 14.5 -37 15.5 -33 15" fill="none" stroke="${v.skin}" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="-49" cy="3" rx="1.6" ry="1.1" fill="${v.skin}"/>`
    : `<path d="M-50 11 C-50 16 -46 19 -40 18 C-42 15 -44 12 -50 11 Z" fill="${v.skin}"/><ellipse cx="-46" cy="7" rx="1.6" ry="1.1" fill="${v.skin}"/>`;
  if (!o.back && (o.mouth || 0) > 0.05) s += v.round ? `<path d="M-43 12 Q-38 ${f(16 + 3 * o.mouth)} -33 15 Z" fill="#6A3A32"/>` : `<path d="M-44 15 Q-38 ${f(19 + 3 * o.mouth)} -32 15 Z" fill="#6A3A32"/>`;
  // helle Stirn
  if (!o.back) s += `<path d="M6 -14 C-4 -19 -18 -19 -28 -13 C-16 -15 -4 -15 6 -14 Z" fill="${v.mane || v.furL}" opacity="0.8"/>`;
  // Haardecke (wie beim Mammut): über Stirn und Nacken, Strähnen hängen
  if (v.tufts) s += v.round
    ? `<path d="M12 -12 C4 -21 -14 -23 -26 -16 L-28 -9 L-24 -13 L-21 -7 L-17 -12 L-13 -6 L-9 -11 L-5 -5 L-1 -10 L3 -4 L7 -9 L11 -2 Z" fill="${v.hairCol}"/>`
    : `<path d="M12 -16 L-4 -22 L-22 -19 L-26 -12 L-22 -15 L-19 -9 L-15 -14 L-12 -8 L-8 -13 L-4 -7 L0 -12 L4 -5 L8 -10 L12 -2 Z" fill="${v.hairCol}"/>`;
  // Hörner: vorderes lang (auf der Nase), hinteres kurz (über den Augen)
  const k1 = v.horn1, k2 = v.horn2, bd = v.bend;
  // runder Kopf (E, F): beide Hörner höher, oben auf dem Nasenrücken (Andre: saß zu weit unten)
  const up1 = v.round ? 8 : 0, up2 = v.round ? 7 : 0;
  const h1 = bez([-41, 4 - up1], [-47 - 6 * k1, -14 * k1 - up1], [-41 - 10 * k1 + 14 * bd * k1, -38 * k1 - up1]);
  s += v.shovel ? taper(h1, 16, 6, v.horn) + taper(h1.map(([x, y]) => [x + 2, y]), 6, 2, v.hornD)
    : taper(h1, 11, 1.2, v.horn) + taper(h1.slice(0, 6).map(([x, y]) => [x + 2.5, y]), 3, 1, v.hornD);
  const h2 = bez([-24, -10 - up2], [-27, -20 * k2 - up2], [-23 + 4 * bd, -26 * k2 - up2]);
  s += taper(h2, 8, 1.2, v.hornD);
  // Ohr: klein, spitz, zuckt
  const earAt = v.earUp ? 'translate(-5 -15)' : 'translate(4 -14)', ek = v.earUp ? 1.25 : 1;
  const ear = `<g transform="${earAt} rotate(${f((o.ear || 0) + (v.earUp ? -8 : 0))}) scale(${ek})"><path d="${v.earUp ? 'M-1 6 L-0.5 -2 L3 -13 L8.5 -2 L9 6 Z' : 'M0 0 L3 -12 L8 -1 Z'}" fill="${v.furD}"/><path d="M2 -2 L3.4 -9 L6 -2 Z" fill="${v.skin}" opacity="0.5"/></g>`;
  s += ear;
  // Auge: klein, tief
  const ex = -18, ey = -4, e = o.back ? 'none' : o.eye || 'open';
  if (e === 'none') { /* von hinten */ } else if (e === 'fierce') {
    // grimmig (Scharren, Ansturm): Auge halb von einer schweren, schräg nach vorn gezogenen Braue verdeckt, Zornesfalte
    s += `<circle cx="${ex}" cy="${ey + 0.4}" r="1.8" fill="${C.ink}"/><circle cx="${ex - 0.6}" cy="${ey + 0.6}" r="0.55" fill="${C.cream}"/>` +
      `<path d="M${ex - 4.4} ${ey - 0.6} L${ex - 3.6} ${ey + 0.6} L${ex + 3.4} ${ey - 1.2} L${ex + 3.8} ${ey - 4.2} L${ex - 2.4} ${ey - 2.8} Z" fill="${v.furD}"/>` +
      `<path d="M${ex - 5} ${ey - 0.4} L${ex + 4} ${ey - 4.6}" stroke="${C.ink}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M${ex - 7} ${ey - 3.5} l-2.4 -1.6 M${ex - 6.4} ${ey - 1} l-2.8 -0.6" stroke="${v.furD}" stroke-width="1.1" stroke-linecap="round"/>`;
  } else if (e === 'closed') s += `<path d="M${ex - 2.2} ${ey} Q${ex} ${ey + 1.6} ${ex + 2.2} ${ey}" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - 2.2} ${ey + 0.8} Q${ex} ${ey - 1.6} ${ex + 2.2} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  else s += `<circle cx="${ex}" cy="${ey}" r="1.7" fill="${C.ink}"/><circle cx="${ex - 0.5}" cy="${ey - 0.6}" r="0.6" fill="${C.cream}"/>` +
    (e === 'angry' ? `<path d="M${ex - 3.4} ${ey - 4.4} L${ex + 3} ${ey - 2}" stroke="${C.ink}" stroke-width="1.4" stroke-linecap="round"/>`
      : `<path d="M${ex - 3} ${ey - 3} Q${ex} ${ey - 4.4} ${ex + 3} ${ey - 2.8}" fill="none" stroke="${v.furD}" stroke-width="1.1" stroke-linecap="round"/>`);
  // langer Pony (Variante): Haare hängen über Stirn und Augen, verdecken sie ganz
  if (v.pony) s += `<path d="M14 -14 C4 -24 -18 -25 -32 -16 L-33 -6 L-30 -11 L-28 2 L-25 -7 L-22 5 L-19 -5 L-16 4 L-13 -6 L-9 3 L-6 -7 L-2 1 L1 -8 L5 -2 L8 -9 L12 -1 Z" fill="${v.hairCol || v.furD}"/>` +
    `<path d="M4 -20 C-6 -23 -18 -22 -26 -16 C-16 -19 -6 -19 4 -17 Z" fill="${v.mane || v.furL}" opacity="0.6"/>`;
  // Schnaufen: zwei Dampfwölkchen vor den Nüstern
  const sn = o.snort || 0;
  if (sn > 0.02 && !o.back) s += [[-56, 8, 4], [-63, 4, 5.5]].map(([x, y, r], i) => `<circle cx="${f(x - sn * 6 * (i + 1))}" cy="${f(y - sn * 3)}" r="${f(r * (0.5 + sn))}" fill="#FFFFFF" opacity="${f(0.85 * (1 - sn * 0.5))}"/>`).join('');
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Bein: kurz und stämmig, unten Fellmanschette, drei Zehen
function leg(v, x, top, w, col, lift = 0, near) {
  const b = -lift;
  let s = `<path d="M${f(x - w / 2)} ${f(-top)} L${f(x + w / 2)} ${f(-top)} L${f(x + w / 2 + 0.4)} ${f(b - 2)} Q${f(x + w / 2)} ${f(b)} ${f(x + w / 2 - 1.5)} ${f(b)} L${f(x - w / 2 - 0.4)} ${f(b)} Q${f(x - w / 2 - 1.2)} ${f(b)} ${f(x - w / 2 - 1)} ${f(b - 2)} Z" fill="${col}"/>`;
  const zy = b - 8;
  s += `<path d="M${f(x - w / 2 - 1.5)} ${f(zy)} ${Array.from({ length: 4 }, (_, i) => `L${f(x - w / 2 - 1.5 + (i + 0.5) * (w + 3) / 4)} ${f(zy + (i % 2 ? 2 : 4.5))}`).join(' ')} L${f(x + w / 2 + 1.5)} ${f(zy)} L${f(x + w / 2 + 1)} ${f(zy - 5)} L${f(x - w / 2 - 1)} ${f(zy - 5)} Z" fill="${v.furD}" opacity="${near ? 1 : 0.8}"/>`;
  if (near) s += [-0.3, 0.05, 0.38].map((k) => `<ellipse cx="${f(x + k * w)}" cy="${f(b - 1)}" rx="1.5" ry="1" fill="${v.hornD}"/>`).join('');
  return s;
}
function fringe(x0, y0, x1, y1, len, col, n = 14) {
  let d = `M${f(x0)} ${f(y0 - 4)}`;
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    d += ` L${f(x - (x1 - x0) / n / 2)} ${f(y + (i % 2 ? len * 0.55 : len))} L${f(x)} ${f(y)}`; }
  return `<path d="${d} L${f(x1)} ${f(y1 - 4)} Z" fill="${col}"/>`;
}

// o: legs {nf, nb, ff, fb: [dx, lift]} oder step (−1..1), bob, lean (Grad), head {rot, eye, ear, snort, mouth}, hx/hy, tail, shadow
function pose(o = {}) {
  const v = V();
  const L = v.len, Hh = v.high, b = o.bob || 0, st = o.step || 0, lg = 20 * v.leg, hp = v.hump;
  const lift = (k) => Math.max(0, k) * 4;
  const lgs = o.legs || { nf: [5 * st, lift(-st)], fb: [5 * st, lift(-st)], ff: [-5 * st, lift(st)], nb: [-5 * st, lift(st)] };
  let s = o.shadow === false ? '' : `<ellipse cx="0" cy="0" rx="${f(60 * L)}" ry="10" fill="${C.ink}" opacity="0.16"/>`;
  const top = lg + 8;
  const legAt = (k, x, w, col, near) => leg(v, x + lgs[k][0], top + b, w, col, lgs[k][1], near);
  s += legAt('ff', -32 * L, 15, v.furD) + legAt('fb', 34 * L, 15, v.furD);
  const y0 = -lg - b, bx = (x) => x * L, by = (y) => y0 - y * Hh;
  const P = (x, y) => `${f(bx(x))} ${f(by(y))}`;
  let r = '';
  // Rumpf: lang und tief, Buckel über den Schultern, Rücken fällt zum Hinterteil
  const H1 = 50 + 8 * hp;
  if (v.angular) r += `<path d="M${P(-54, 6)} L${P(-58, 26)} L${P(-44, 44)} L${P(-30, H1)} L${P(-12, 46)} L${P(20, 42)} L${P(48, 36)} L${P(56, 18)} L${P(50, 2)} L${P(-44, 0)} Z" fill="${v.fur}"/>`;
  else if (v.round) r += `<path d="M${P(-54, 8)} C${P(-62, 30)} ${P(-44, H1 + 2)} ${P(-26, H1)} C${P(0, H1 - 2)} ${P(46, 46)} ${P(54, 26)} C${P(58, 10)} ${P(46, 0)} ${P(20, 0)} L${P(-36, 0)} C${P(-48, 0)} ${P(-52, 2)} ${P(-54, 8)} Z" fill="${v.fur}"/>`;
  else r += `<path d="M${P(-54, 8)} C${P(-60, 26)} ${P(-48, 46)} ${P(-30, H1)} C${P(-16, H1 + 2)} ${P(-4, 46)} ${P(20, 42)} C${P(42, 39)} ${P(56, 32)} ${P(56, 16)} C${P(56, 4)} ${P(46, 0)} ${P(30, 0)} L${P(-40, 0)} C${P(-48, 0)} ${P(-52, 2)} ${P(-54, 8)} Z" fill="${v.fur}"/>`;
  // Mähne über dem Buckel, Haardecke mit Strähnen (D)
  if (v.tufts) {
    const tp = v.round ? [[-58, 24], [-48, 42], [-30, H1 + 1], [-6, H1 - 2], [24, 48], [46, 40], [55, 24]] : [[-58, 26], [-44, 44], [-30, H1], [-12, 46], [20, 42], [48, 36]], lo = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, k = t * (tp.length - 1), j = Math.min(tp.length - 2, Math.floor(k)), u = k - j;
      const x = tp[j][0] + (tp[j + 1][0] - tp[j][0]) * u, y = tp[j][1] + (tp[j + 1][1] - tp[j][1]) * u;
      lo.push([x, y - (i % 2 ? 5 : 11) * (v.hairLen || 1) * (0.6 + 0.4 * Math.sin(Math.PI * t))]); }
    r += `<path d="M${tp.map(([x, y]) => P(x, y + 1.5)).join(' L')} L${lo.reverse().map(([x, y]) => P(x, y)).join(' L')} Z" fill="${v.hairCol}"/>`;
    r += `<path d="M${P(-44, 44.5)} L${P(-30, H1 + 0.5)} L${P(-12, 46.5)} L${P(-14, 43)} L${P(-30, H1 - 4)} L${P(-42, 41)} Z" fill="${v.mane}" opacity="0.55"/>`;
  } else r += `<path d="M${P(-48, 40)} C${P(-40, H1 + 2)} ${P(-22, H1 + 2)} ${P(-8, 46)} C${P(-20, H1 - 4)} ${P(-36, H1 - 4)} ${P(-48, 40)} Z" fill="${v.mane || v.furL}"/>`;
  r += `<path d="M${P(50, 34)} C${P(58, 26)} ${P(58, 10)} ${P(50, 2)} C${P(53, 14)} ${P(52, 26)} ${P(50, 34)} Z" fill="${v.furD}"/>`;
  if (!v.curls) for (const [x, y] of [[-36, 34], [-18, 38], [2, 34], [24, 30], [-26, 20], [-6, 22], [16, 16], [38, 22]]) r += `<path d="M${P(x, y)} l${f(-2 * L)} ${f(7 * Hh * (v.hairLen || 1))}" stroke="${v.furD}" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>`;
  // Locken (Variante): kleine Kringel statt Strähnen
  if (v.curls) for (const [x, y] of [[-40, 30], [-28, 40], [-14, 42], [2, 38], [18, 34], [34, 30], [-32, 18], [-16, 26], [0, 22], [16, 18], [32, 16], [44, 24], [-22, 10], [8, 8], [26, 6]]) {
    const [cx, cy] = [bx(x), by(y)];
    r += `<path d="M${f(cx - 3.5)} ${f(cy)} a3.5 3.5 0 1 1 3.5 3.5" fill="none" stroke="${v.curls}" stroke-width="1.6" stroke-linecap="round"/>`; }
  // Mähne (Variante): hoher Kamm aus Zacken vom Nacken über den Buckel
  if (v.crest) { const cp = [[-56, 30], [-46, 44], [-32, H1 + 1], [-16, H1], [0, 48], [14, 44]]; let d = `M${P(...cp[0])}`;
    for (let i = 0; i < cp.length - 1; i++) { const [x0, y0c] = cp[i], [x1, y1c] = cp[i + 1], h = 12 * (1 - Math.abs(i - 2) / 4);
      d += ` L${P((x0 + x1) / 2 + 2, (y0c + y1c) / 2 + h)} L${P(x1, y1c)}`; }
    r += `<path d="${d} L${P(14, 40)} L${P(-56, 24)} Z" fill="${v.crest}"/>`; }
  if (v.frost) for (const [x, y] of [[-36, 34], [-18, 38], [2, 34], [24, 30], [-26, 20], [-6, 22], [16, 16], [38, 22]]) r += `<path d="M${P(x - 1, y + 3)} l${f(-1.2 * L)} ${f(4 * Hh)}" stroke="${v.frost}" stroke-width="1.6" stroke-linecap="round"/>`;
  r += fringe(bx(50), by(2), bx(-52), by(4), v.fringe, v.fur);
  // kurzer Schwanz mit Quaste
  const ta = (o.tail || 0) * Math.PI / 180, tx = bx(55), ty = by(26), ex = tx + 8 * Math.cos(1 + ta), ey = ty + 8 * Math.sin(1 + ta) + 2;
  r += `<path d="M${f(tx)} ${f(ty)} Q${f(tx + 4)} ${f(ty + 2)} ${f(ex)} ${f(ey)}" fill="none" stroke="${v.furD}" stroke-width="2.2" stroke-linecap="round"/><path d="M${f(ex - 2)} ${f(ey - 1)} l-1 5 l2 -2 l1 4 l1 -4 l2 2 l-1 -5 Z" fill="${v.skin}"/>`;
  // Kopf tief vorn am Buckel; von hinten (o.back) hinter dem Rumpf
  const hs = `<g transform="translate(${f(bx(-50) + (o.hx || 0) + (o.back ? 36 : 0))} ${f(by(24) + (o.hy || 0) - (o.back ? 10 : 0))})${o.back ? ' scale(0.88)' : ''}">${head({ ...(o.head || {}), back: o.back })}</g>`;
  // Schneeklumpen um den Kopf, der im großen Haufen steckt (o.drift, Andre: Nashorn bleibt vor dem Haufen, nur der Kopf steckt drin); von hinten zwischen Kopf und Rumpf (der Kopf steckt drin)
  const dr = o.drift ? drift(bx(-84) + (o.drift.dx || 0) + (o.back ? 18 : 0), 2, o.drift.k || 1) : '';
  r = o.back ? hs + dr + r : r + hs;
  s += `<g transform="rotate(${f(o.lean || 0)} 0 ${f(y0 - 20)})">${r}</g>`;
  s += legAt('nf', -38 * L, 17, v.fur, true) + legAt('nb', 28 * L, 17, v.fur, true);
  if (!o.back) s += dr;
  // Schneestaub (o.puffs: [[x, y, r, Deckkraft]])
  for (const [x, y, rr, op] of o.puffs || []) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="#FFFFFF" opacity="${f(op)}"/>`;
  return `<g transform="scale(${f(o.back ? -SIZE.v : SIZE.v)} ${f(SIZE.v)})">${s}</g>`;
}

// Schneewehe (zum Feststecken): Hügel mit hellem Licht oben, k: Größe
function drift(x, y, k = 1) {
  const w = 50 * k, h = 40 * k;
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * 1.05)}" ry="7" fill="#2C3A44" opacity="0.14"/>` +
    `<path d="M${f(x - w)} ${f(y)} C${f(x - w * 0.8)} ${f(y - h * 0.9)} ${f(x - w * 0.2)} ${f(y - h * 1.2)} ${f(x + w * 0.3)} ${f(y - h * 0.9)} C${f(x + w * 0.7)} ${f(y - h * 0.6)} ${f(x + w * 0.9)} ${f(y - h * 0.3)} ${f(x + w)} ${f(y)} Z" fill="#E4EBEE"/>` +
    `<path d="M${f(x - w)} ${f(y)} C${f(x - w * 0.8)} ${f(y - h * 0.9)} ${f(x - w * 0.2)} ${f(y - h * 1.2)} ${f(x + w * 0.3)} ${f(y - h * 0.9)} C${f(x - w * 0.1)} ${f(y - h * 0.95)} ${f(x - w * 0.6)} ${f(y - h * 0.6)} ${f(x - w * 0.75)} ${f(y)} Z" fill="#F3F5F3"/>` +
    `<path d="M${f(x - w * 0.55)} ${f(y - h * 0.82)} C${f(x - w * 0.3)} ${f(y - h * 1.08)} ${f(x)} ${f(y - h * 1.12)} ${f(x + w * 0.2)} ${f(y - h * 0.98)}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>`;
}

// ---------- Bewegungen (plan.md 6d: Ansage, Ansturm, Bremsen, Festrennen) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const STAND = { nf: [0, 0], nb: [0, 0], ff: [0, 0], fb: [0, 0] };
const gait = (p, A, H) => { const l2 = (q) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), fb: l2(0), ff: l2(Math.PI), nb: l2(Math.PI) }; };
// Galopp: Vorderbeine zusammen, Hinterbeine zusammen, gegeneinander versetzt
const gallop = (p, A, H) => { const l2 = (q) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), ff: l2(0.5), nb: l2(Math.PI), fb: l2(Math.PI + 0.5) }; };
// Stehen (48): atmet, ein Ohr zuckt, blinzelt, der Schwanz schlägt
function idleO(p) {
  const br = Math.sin(TAU * p);
  return { legs: STAND, bob: 0.6 * br, tail: 20 * Math.sin(TAU * p * 3) * bump(p, 0.5, 0.8),
    head: { rot: 1.2 * br, ear: -16 * bump(p, 0.25, 0.32), eye: p > 0.7 && p < 0.75 ? 'closed' : 'open' } };
}
// Laufen (12): gemütlich, der Kopf nickt
const WALK_A = 6, RUN_A = 13;
function walkO(p) {
  return { legs: gait(p, WALK_A, 4), bob: 1.2 * Math.abs(Math.sin(TAU * p)), lean: 0.8 * Math.sin(TAU * p), tail: 10 * Math.sin(TAU * p),
    head: { rot: 2 * Math.sin(TAU * p * 2) } };
}
// Grasen (48): Kopf tief, rupft mit der Oberlippe, kaut
function grazeO(p) {
  const down = ramp(p, 0, 0.15) * (1 - ramp(p, 0.85, 1)), tug = bump(p, 0.3, 0.4) + bump(p, 0.55, 0.65);
  const chew = bump(p, 0.15, 0.85) * Math.max(0, Math.sin(TAU * p * 8));
  return { legs: STAND, bob: 0.3 * Math.sin(TAU * p), lean: -3 * down, hy: 7 * down - 2 * tug, tail: 10 * Math.sin(TAU * p * 2),
    head: { rot: -16 * down + 4 * tug, mouth: 0.4 * chew, eye: chew > 0.3 ? 'closed' : 'open' } };
}
// Scharren (24, Ansage): Kopf gesenkt, Ohren angelegt, der nahe Vorderfuß kratzt zweimal nach hinten, schnaubt, Schneestaub
function scrapeO(p) {
  const q = (p * 2) % 1, back = ramp(q, 0, 0.45), fwd = ramp(q, 0.55, 0.95);
  const dx = -4 + 14 * back - 14 * fwd, lift = 5 * bump(q, 0.5, 1);
  const kick = bump(q, 0.2, 0.55);
  return { legs: { nf: [dx, lift], ff: [0, 0], nb: [0, 0], fb: [0, 0] }, lean: -3, hy: 4, tail: -20,
    head: { rot: -14 + 2 * Math.sin(TAU * p * 2), eye: 'fierce', ear: -22, snort: bump(p, 0.35, 0.7) + bump(p, 0.85, 1) * 0.7 },
    puffs: kick > 0.05 ? [[-30 + 14 * back, -4 - 6 * kick, 4 + 3 * kick, 0.85 * kick], [-22 + 18 * back, -8 - 8 * kick, 3 + 2 * kick, 0.6 * kick]] : [] };
}
// Ansturm (8): Galopp, Kopf tief, Horn vorn, Ohren angelegt, Schwanz hoch, Schnee spritzt hinter den Hinterbeinen
function chargeO(p) {
  const s = Math.sin(TAU * p);
  return { legs: gallop(p, RUN_A, 7), bob: -2 + 2.5 * Math.abs(s), lean: -4 + 3 * s, hy: 3, tail: -45,
    head: { rot: -16 + 2 * s, eye: 'fierce', ear: -28 },
    puffs: [[40 + 8 * p, -4 - 6 * p, 5 + 5 * p, 0.8 * (1 - p)], [52 + 10 * p, -8 - 8 * p, 4 + 4 * p, 0.6 * (1 - p)], [30 + 6 * ((p + 0.5) % 1), -3, 4, 0.5]] };
}
// Bremsen (12, einmal): rutscht mit gestemmten Vorderbeinen, lehnt sich zurück, Schnee spritzt nach vorn, steht
function brakeO(p) {
  const sl = 1 - ramp(p, 0.1, 0.8), k = bump(p, 0, 0.7);
  return { legs: { nf: [-12 * sl, 0], ff: [-10 * sl, 0], nb: [6 * sl, 2 * sl], fb: [8 * sl, 0] }, lean: 7 * sl, bob: -1 * sl, tail: -30 * sl,
    head: { rot: -4 + 8 * sl, eye: 'open', ear: -14 * sl },
    puffs: [[-70 - 10 * p, -4 - 10 * k, 6 + 6 * k, 0.9 * k], [-82 - 14 * p, -12 - 12 * k, 5 + 4 * k, 0.7 * k], [-58 - 6 * p, -2, 5 * k + 2, 0.8 * k]] };
}
// Schnauben (24, gereizt): wirft den Kopf, stampft, Dampf aus den Nüstern
function snortO(p) {
  const t = bump(p, 0.1, 0.45), st = bump(p, 0.55, 0.75);
  return { legs: { nf: [0, 5 * st], ff: [0, 0], nb: [0, 0], fb: [0, 0] }, lean: 2 * t - 1, bob: 0.8 * st, tail: 30 * Math.sin(TAU * p * 2),
    head: { rot: -8 + 14 * t, eye: 'angry', ear: -18 + 10 * t, snort: bump(p, 0.3, 0.8), mouth: 0.3 * t } };
}
// Festgerannt (24): Kopf und Horn in der Schneewehe, zappelt mit den Hinterbeinen, wackelt, schnauft, Schnee fliegt
function stuckO(p) {
  const w = Math.sin(TAU * p * 2);
  return { legs: { nf: [-4, 0], ff: [-4, 0], nb: [4 + 4 * w, 4 * Math.max(0, w)], fb: [4 - 4 * w, 4 * Math.max(0, -w)] }, lean: -7 + 1.5 * w, hx: -8, hy: 8,
    tail: 30 * Math.sin(TAU * p * 4), head: { rot: -10 + 2 * w, eye: 'closed', ear: -10 + 8 * w, snort: 0.4 + 0.3 * Math.abs(w) }, drift: { dx: 10, k: 0.72 },
    puffs: [[-96 + 6 * Math.sin(TAU * p), -44 - 10 * ((p * 2) % 1), 4, 0.8 * (1 - (p * 2) % 1)], [-70, -50 - 12 * ((p * 2 + 0.5) % 1), 3.5, 0.7 * (1 - (p * 2 + 0.5) % 1)]] };
}
// Freude beim Fang (24): kleine Hüpfer, Schwanz wedelt, Augen zu
function joyO(p) {
  const h = Math.abs(Math.sin(TAU * p * 2));
  return { legs: { nf: [0, 3 * h], ff: [0, 3 * h], nb: [0, 0], fb: [0, 0] }, bob: -3 * h, lean: 2 * h,
    tail: 30 * Math.sin(TAU * p * 4), head: { rot: 6 * h - 2, ear: -12 * h, eye: 'happy' } };
}

const F = (fn, extra = {}) => (p) => pose({ ...fn(p), ...extra });
// Weg pro Zyklus (für die Bildrate): ein Fuß gleitet in der halben Runde 2·A zurück
const TRAVEL = 4 * WALK_A * SIZE.v, TRAVEL_RUN = 4 * RUN_A * SIZE.v;
const ANIM = {
  idle: F(idleO), idleBack: F(idleO, { back: true }), walk: F(walkO), walkBack: F(walkO, { back: true }),
  graze: F(grazeO), scrape: F(scrapeO), charge: F(chargeO),   // Scharren, Ansturm, Bremsen nur von der Seite (Andre: von hinten sah es komisch aus), auch nach oben
  brake: F(brakeO), snort: F(snortO), stuck: F(stuckO), stuckBack: F(stuckO, { back: true }), joy: F(joyO),
};

module.exports = { VARIANTS, VARIANT, LOOK, SIZE, RARE, TRAVEL, TRAVEL_RUN, RUN_TRAVEL: TRAVEL_RUN, setLook, pose, head, ...ANIM, icon: () => pose({ shadow: false }),
  CELL: { CW: 300, CH: 200, FX: 170, FY: 170 },
  // gemessen über alle Bilder und Varianten (tools/measure-svg.cjs), ~3 Rand; C = Spalten (Blattbreite ≤ 8192 bei RES 3)
  CELLS: {
    idle: { CW: 201, CH: 146, FX: 132, FY: 132 }, idleBack: { CW: 150, CH: 148, FX: 70, FY: 134 },
    walk: { CW: 203, CH: 149, FX: 134, FY: 134 }, walkBack: { CW: 152, CH: 150, FX: 69, FY: 136 },
    graze: { CW: 223, CH: 146, FX: 153, FY: 130 }, scrape: { CW: 264, CH: 155, FX: 192, FY: 131, C: 8 },
    charge: { CW: 241, CH: 160, FX: 159, FY: 137, C: 8 }, brake: { CW: 217, CH: 163, FX: 136, FY: 148 },
    snort: { CW: 256, CH: 153, FX: 185, FY: 139, C: 8 }, stuck: { CW: 275, CH: 171, FX: 198, FY: 132, C: 8 },
    stuckBack: { CW: 215, CH: 165, FX: 77, FY: 133 }, joy: { CW: 206, CH: 150, FX: 133, FY: 136 } } };
