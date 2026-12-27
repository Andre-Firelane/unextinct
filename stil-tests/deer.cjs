// Riesenhirsch (Megaloceros, Eiszeit, plan.md 6d): größter Hirsch, der je lebte, Schaufelgeweih bis 3,6 m Spannweite,
// Schulterbuckel, dunkles Halsband. Seitlich, Blick nach links (wie Mammut und Wollnashorn), Fußpunkt (0,0).
// Eine Pose-Funktion für alles; die vier Entwürfe sind nur Einstellungen (VARIANTS), siehe deer-varianten.cjs.
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: rotbraun, schlank, lange Beine, riesiges flaches Schaufelgeweih, dunkles Halsband',
    fur: '#8E8172', furD: '#6E6356', furL: '#AA9E8E', belly: '#DCD3C4', collar: '#3A302A', skin: '#2E2824', ant: '#E2D3B4', antD: '#BFAE8C',   // Fell F3 Graubraun (Andre, 11. Dezember 2026)
    head: 1, eye: 1, leg: 1, body: 1, ant1: 1, tines: 7, hump: 1, bib: true },
  B: { label: 'Freundlich: großer Kopf, große Augen, kürzere Beine, rundes Geweih wie zwei Hände',
    fur: '#C08A55', furD: '#986A3E', furL: '#DDB07E', belly: '#EEDDBF', collar: '#7A5236', skin: '#4A3426', ant: '#EFE4CC', antD: '#CDBFA0',
    head: 1.3, eye: 2, leg: 0.82, body: 0.95, ant1: 0.8, tines: 5, hump: 0.7, cute: true, round: true },
  C: { label: 'Kantig (wie Mammut und Nashorn): dunkelbraun, Haardecke mit Strähnen am Hals, Geweih mit vielen Zacken',
    fur: '#8C5A3A', furD: '#6A4029', furL: '#AE7A54', belly: '#C9A67E', collar: '#3E2618', hairCol: '#4E3022', skin: '#3A2A22', ant: '#E8DCC2', antD: '#C8B896',
    head: 1.15, eye: 1.3, leg: 0.95, body: 1, ant1: 1.1, tines: 9, hump: 1.2, angular: true, mane: true },
  D: { label: 'Winterfell: graubeige, dicke helle Halsmähne, dunkle Beine, Geweih mit Raureif',
    fur: '#B4A58C', furD: '#8E8068', furL: '#D2C6AE', belly: '#EAE2D2', collar: '#6E604C', hairCol: '#EDE4D2', skin: '#3E352C', ant: '#DCD2BC', antD: '#B4A88E', legCol: '#6E604C',
    head: 1.1, eye: 1.3, leg: 0.92, body: 1.05, ant1: 1, tines: 7, hump: 1, mane: true, frost: true },
};
const A = VARIANTS.A;
Object.assign(VARIANTS, {
  A1: { ...A, label: 'A1 Lange Enden: Schaufel nach hinten oben, die hinteren Enden lang wie Finger, Augsprosse',
    fan: { bx: 10, by: 6, R: 20, a0: 12, a1: 92, tl: [6, 7, 8, 9, 10, 8], spr: [[0.35, 150, 12]], el: 0.55, tw: 0.2, groove: 1 } },
  A2: { ...A, label: 'A2 Sprosse und Schaufel: längere Stange mit Augsprosse und Mittelsprosse, dann die Schaufel',
    fan: { bx: 16, by: 10, R: 18, a0: 5, a1: 85, tl: [5, 8, 6, 9, 7], spr: [[0.25, 150, 11], [0.7, 95, 9]], curl: 10, el: 0.4, groove: 1 } },
  A3: { ...A, label: 'A3 Breite Platte: sehr breit und flach, viele kurze Enden, tiefe Kerben',
    fan: { bx: 10, by: 4, R: 22, a0: 0, a1: 70, tl: [4, 5, 4, 5, 4, 5, 4], spr: [[0.4, 150, 10]], el: 0.7, tw: 0.28 } },
  A4: { ...A, label: 'A4 Krone: Schaufel steil nach oben, Enden leicht gebogen, dunkler Ansatz und helle Spitzen',
    fan: { bx: 8, by: 10, R: 19, a0: 25, a1: 115, tl: [6, 8, 9, 8, 6], spr: [[0.3, 160, 11], [0.6, 175, 8]], curl: 14, el: 0.25, tipCol: '#FBF6EA', groove: 1 },
    antD: '#A89474', antDD: '#8C7A5C' },
});
const VARIANT = { id: 'A4' };   // gewählt (Andre, 11. Dezember 2026): Körper A, Geweih A4 Krone, dunkles Brusthaar
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 11. Dezember 2026
const RARE = {
  S1: { tier: 'rare', name: { en: 'golden stag', de: 'Goldhirsch' }, say: { en: 'a golden giant deer', de: 'ein goldener Riesenhirsch' },
    look: { fur: '#C4954E', furD: '#9C7036', furL: '#DCB06A', belly: '#F0E2C2', collar: '#5A3C22', skin: '#3A2A22' } },
  S2: { tier: 'rare', name: { en: 'spotted stag', de: 'Tupfenhirsch' }, say: { en: 'a spotted giant deer', de: 'ein getupfter Riesenhirsch' },
    look: { spots: '#EFE6D6' } },
  E1: { tier: 'epic', name: { en: 'white stag', de: 'weißer Hirsch' }, say: { en: 'a white giant deer', de: 'ein weißer Riesenhirsch' },
    look: { fur: '#EFE8DC', furD: '#D4CABA', furL: '#FBF7F0', belly: '#FFFFFF', collar: '#C8BCA8', skin: '#C9958A', ant: '#F6EEDC', antD: '#DCCFB4', antDD: '#C8B898' } },
  // Schwarzhirsch mit großem Geweih (Krone ein Drittel größer, dritte Sprosse)
  E2: { tier: 'epic', name: { en: 'black stag', de: 'Schwarzhirsch' }, say: { en: 'a black giant deer', de: 'ein schwarzer Riesenhirsch' },
    look: { fur: '#3A3430', furD: '#2A2522', furL: '#524A44', belly: '#8A7E72', collar: '#151210', skin: '#1E1A18', ant: '#E8D29A', antD: '#C8B07A', antDD: '#A8925E',
      ant1: 1.35, fan: { ...VARIANTS.A4.fan, tl: [6, 8, 9, 10, 9, 8, 6], spr: [[0.3, 160, 12], [0.55, 175, 9], [0.8, 120, 7]] } } },
};
const SIZE = { v: 1.1 };   // etwa so hoch wie das Wollnashorn, mit Geweih höher
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

// Schaufelgeweih: zwei breite Schaufeln, eine nach hinten (über den Hals), eine nach vorn (hinter dem Kopf, dunkler),
// beide flach nach oben geneigt; Zacken am oberen Rand. dir: +1 hinten, -1 vorn
function palm(v, dir, col) {
  const k = v.ant1, n = v.tines, len = (v.round ? 30 : 44) * k, wid = (v.round ? 15 : 13) * k;
  const tilt = v.round ? 0.75 : 0.42;            // wie steil die Schaufel steigt
  const X = (u, w) => dir * u, Y = (u, w) => -u * tilt - w;
  const pts = [[X(-2), 2], [X(3), -6]];
  // unterer Rand
  for (const t of [0.35, 0.7, 1]) pts.push([X(len * t), Y(len * t, -2 + (v.round ? -3 : 0) * t)]);
  // Zacken am oberen Rand, von außen nach innen
  for (let i = 0; i <= n; i++) {
    const t = 1 - i / n, u = 8 + (len - 8) * t, w = wid * Math.sin(Math.PI * (0.15 + 0.85 * t)) + 2;
    pts.push([X(u), Y(u, w)]);
    if (i < n) { const t2 = 1 - (i + 0.5) / n, u2 = 8 + (len - 8) * t2, w2 = wid * Math.sin(Math.PI * (0.15 + 0.85 * t2)) + 2;
      const tl = (v.round ? 4 : v.angular ? 9 : 6.5) * (0.6 + 0.6 * t2);
      pts.push([X(u2 + (v.angular ? 2 : 1)), Y(u2, w2 + tl)]); }
  }
  pts.push([X(4), -12]);
  let s = `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${col}"/>`;
  return { s, pts };
}
// Ausgestaltetes Geweih (v.fan): Stange nach außen, Augsprosse nach vorn, evtl. Mittelsprosse auf der Stange,
// dann eine Schaufel als Fächer um den Stangenende-Punkt; Enden am Rand mit eigenen Längen (fan.tl), Rillen, Schatten.
// dir: +1 nach hinten (vorderes Geweih), -1 nach vorn (hinteres, dunkler)
function fanAntler(v, dir, far) {
  const F = v.fan, k = v.ant1, col = far ? v.antD : v.ant, dark = far ? v.antDD || '#9C8C6C' : v.antD;
  const rad = (d) => d * Math.PI / 180, pt = (x, y) => `${f(x)},${f(y)}`;
  const Bx = dir * F.bx * k, By = -F.by * k;
  let s = '';
  // Stange (verjüngt)
  const nx = -By, ny = Bx, nl = Math.hypot(nx, ny) || 1, w0 = 3.4 * k, w1 = 2.6 * k;
  s += `<polygon points="${pt(nx / nl * w0, ny / nl * w0)} ${pt(Bx + nx / nl * w1, By + ny / nl * w1)} ${pt(Bx - nx / nl * w1, By - ny / nl * w1)} ${pt(-nx / nl * w0, -ny / nl * w0)}" fill="${col}"/>`;
  // Sprossen: [t auf der Stange, Winkel (Grad, 0 = nach außen, 90 = nach oben), Länge]
  const tine = (x, y, ang, len, w, c) => { const a = rad(ang), ex = x + dir * Math.cos(a) * len, ey = y - Math.sin(a) * len;
    const px = -Math.sin(a) * w * dir, py = -Math.cos(a) * w;
    const mx = (x + ex) / 2 + dir * Math.cos(a + rad(F.curl || 0)) * len * 0.06, my = (y + ey) / 2 - Math.sin(a + rad(F.curl || 0)) * len * 0.06;
    return `<path d="M${pt(x + px, y + py)} Q${pt(mx + px * 0.5, my + py * 0.5)} ${pt(ex, ey)} Q${pt(mx - px * 0.5, my - py * 0.5)} ${pt(x - px, y - py)} Z" fill="${c}"/>`; };
  for (const [t, ang, len] of F.spr || []) s += tine(Bx * t, By * t, ang, len * k, 2.2 * k, col);
  // Schaufel: Fächer um B von Winkel a0 bis a1 (0 = nach außen, 90 = nach oben), Radius R
  const R = F.R * k, n = F.tl.length;
  const edge = (a, r) => [Bx + dir * Math.cos(rad(a)) * r, By - Math.sin(rad(a)) * r];
  const eg = (a, r) => edge(a, r * (1 + (F.el || 0) * (1 - (a - F.a0) / (F.a1 - F.a0))));
  const pts = [[Bx - dir * 2 * k, By + 3 * k], edge(F.a0 - 8, R * 0.55)];
  const tips = [];
  const el = (a) => 1 + (F.el || 0) * (1 - (a - F.a0) / (F.a1 - F.a0));   // Schaufel nach hinten länger
  const wS = (F.a1 - F.a0) / n;
  for (let i = 0; i < n; i++) {
    const a = F.a0 + wS * (i + 0.5), aL = F.a0 + wS * i;
    const r = R * (F.rs ? F.rs[i] : 1) * el(a), rw = (F.tw || 0.24) * wS;
    pts.push(edge(aL + 0.04 * wS, r * 0.97), edge(a - rw, r));
    const tip = edge(a + (F.curl || 0) * 0.3, r + F.tl[i] * k); pts.push(tip); tips.push(tip);
    pts.push(edge(a + rw, r));
    if (i === n - 1) pts.push(edge(F.a1, r * 0.95));
  }
  pts.push(edge(F.a1 + 10, R * 0.5), [Bx + dir * 1 * k, By - 3 * k]);
  s += `<polygon points="${pts.map(([x, y]) => pt(x, y)).join(' ')}" fill="${col}"/>`;
  // Schatten am Ansatz der Schaufel, Rillen zu den Enden, helle Spitzen
  s += `<path d="M${pt(...edge(F.a0 - 6, R * 0.5))} Q${pt(...edge((F.a0 + F.a1) / 2, R * 0.35))} ${pt(...edge(F.a1 + 6, R * 0.45))} L${pt(Bx, By)} Z" fill="${dark}" opacity="${far ? 0.5 : 0.45}"/>`;
  if (!far) {
    for (let i = 1; i < n; i += F.groove || 2) { const a = F.a0 + (F.a1 - F.a0) * i / n;
      s += `<path d="M${pt(...eg(a, R * 0.32))} L${pt(...eg(a, R * 0.8))}" stroke="${dark}" stroke-width="${f(0.9 * k)}" stroke-linecap="round" opacity="0.55"/>`; }
    s += `<path d="M${pt(...edge(F.a0 + 6, R * 0.55))} Q${pt(...edge((F.a0 + F.a1) * 0.45, R * 0.85))} ${pt(...edge(F.a1 - 10, R * 0.7))} L${pt(...edge(F.a1 - 14, R * 0.5))} Q${pt(...edge((F.a0 + F.a1) * 0.45, R * 0.6))} ${pt(...edge(F.a0 + 10, R * 0.45))} Z" fill="#FFFFFF" opacity="0.22"/>`;
    if (F.tipCol || v.frost) tips.forEach(([x, y]) => { s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.3 * k)}" fill="${v.frost ? '#FFFFFF' : F.tipCol}"/>`; });
  }
  return s;
}

function antler(v, far) {
  if (v.fan && v.brokenAnt && !far) return fanAntler({ ...v, fan: { ...v.fan, R: v.fan.R * 0.45, tl: [3, 1, 4], spr: v.fan.spr.slice(0, 1), tipCol: null, a1: v.fan.a0 + 40 } }, 1, false);
  if (v.fan) return fanAntler(v, far ? -1 : 1, far);
  const col = far ? v.antD : v.ant;
  let s = '';
  // Augsprosse nach vorn
  if (!far) s += `<path d="M-1 -2 L-10 -9 L-11 -6 L-2 2 Z" fill="${col}"/>`;
  const p = palm(v, far ? -1 : 1, col);
  s += p.s;
  if (!far) {
    const top = p.pts.filter((_, i) => i > 4);
    s += `<path d="M4 -6 L${f(top[Math.floor(top.length * 0.2)][0] * 0.8)} ${f(top[Math.floor(top.length * 0.2)][1] * 0.6)} L${f(top[Math.floor(top.length * 0.6)][0] * 0.7)} ${f(top[Math.floor(top.length * 0.6)][1] * 0.6)} Z" fill="#FFFFFF" opacity="0.2"/>`;
    if (v.frost) top.filter((_, i) => i % 2).forEach((q) => { s += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="1.5" fill="#FFFFFF" opacity="0.9"/>`; });
  }
  return s;
}

// Kopf, Ursprung am Geweihansatz (Stirn); Schnauze nach links unten. o: eye ('open'|'closed'|'happy'), mouth (0..1), ear (Grad)
function head(o = {}) {
  const v = V();
  let s = '';
  s += `<g transform="translate(2 -1)">${antler(v, true)}</g>`;
  // Schädel: lang, Schnauze vorn unten
  s += v.angular
    ? `<path d="M8 -2 L-4 -6 L-18 2 L-30 14 L-30 20 L-22 22 L-8 16 L6 10 Z" fill="${v.fur}"/>`
    : v.round
      ? `<path d="M9 0 C4 -8 -12 -8 -20 2 C-26 8 -28 14 -26 18 C-23 21 -16 20 -8 16 C2 12 12 8 9 0 Z" fill="${v.fur}"/>`
      : `<path d="M8 -2 C2 -7 -10 -6 -18 2 C-25 9 -31 15 -30 19 C-28 22 -20 21 -10 16 C0 12 10 8 8 -2 Z" fill="${v.fur}"/>`;
  // Nase und Maul
  if (!o.back) s += v.round ? `<ellipse cx="-25" cy="15" rx="2.4" ry="2" fill="${v.skin}"/>` : `<path d="M-30 17 C-31 20 -28 22 -25 21 C-26 19 -27 17 -30 17 Z" fill="${v.skin}"/>`;
  if (!o.back && (o.mouth || 0) > 0.05) s += `<path d="M-26 20 L-16 18 L-${f(20 + 2 * o.mouth)} ${f(22 + 5 * o.mouth)} Z" fill="#6A3A32"/>`;
  // helles Kinn
  if (!o.back) s += `<path d="M-26 20 C-20 22 -12 20 -6 16 C-12 19 -20 21 -26 20 Z" fill="${v.belly}" opacity="0.8"/>`;
  // Ohr: lang, zeigt nach hinten oben
  s += `<g transform="translate(6 2) rotate(${f(-20 + (o.ear || 0))})"><path d="M0 0 C4 -3 14 -4 18 -1 C14 2 6 4 0 3 Z" fill="${v.furD}"/><path d="M3 0.5 C6 -1 12 -1.5 15 -0.5 C12 1 7 1.6 3 1.8 Z" fill="${v.belly}" opacity="0.7"/></g>`;
  // Auge
  const ex = -10, ey = 4, r = 1.6 * v.eye, e = o.back ? 'none' : o.eye || 'open';
  if (e === 'closed') s += `<path d="M${ex - r - 0.6} ${ey} Q${ex} ${ey + r} ${ex + r + 0.6} ${ey}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - r - 0.6} ${ey + 0.8} Q${ex} ${ey - r} ${ex + r + 0.6} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  else if (e !== 'none') s += (v.cute ? `<circle cx="${ex}" cy="${ey}" r="${f(r + 1)}" fill="#FFFFFF"/>` : '') +
    `<circle class="eyeM" cx="${ex}" cy="${ey}" r="0" data-r="${f(r)}"/><circle cx="${ex}" cy="${ey}" r="${f(r)}" fill="${C.ink}"/><circle cx="${f(ex - r * 0.35)}" cy="${f(ey - r * 0.4)}" r="${f(r * 0.38)}" fill="${C.cream}"/>`;
  if (!o.back && (o.steam || 0) > 0.02) { const st = o.steam;
    s += [[-32, 22, 3], [-40, 20, 4.5], [-50, 17, 6]].map(([x, y, rr], i) => `<circle cx="${f(x - st * 8 * (i + 1))}" cy="${f(y - st * 4 * i)}" r="${f(rr * (0.5 + st))}" fill="#FFFFFF" opacity="${f(0.8 * (1 - st * 0.6))}"/>`).join(''); }
  // vorderes Geweih
  s += `<g transform="translate(2 -2)">${antler(v, false)}</g>`;
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Bein: schlank, Gelenk in der Mitte (vorn Knie nach vorn, hinten Sprunggelenk nach hinten), dunkler Huf
function leg(v, x, top, len, w, col, back, dx = 0, lift = 0) {
  const kx = x + dx * 0.5 + (back ? 5 : -1), ky = -len * 0.48 - lift * 0.6;
  const fx = x + dx, fy = -lift;
  const s = `<polygon points="${f(x - w / 2)},${f(-top)} ${f(x + w / 2)},${f(-top)} ${f(kx + w * 0.3)},${f(ky)} ${f(fx + w * 0.22)},${f(fy - 4)} ${f(fx - w * 0.22)},${f(fy - 4)} ${f(kx - w * 0.3)},${f(ky)}" fill="${col}"/>`;
  return s + `<path d="M${f(fx - w * 0.3 - 1)} ${f(fy)} L${f(fx + w * 0.3)} ${f(fy)} L${f(fx + w * 0.25)} ${f(fy - 4.5)} L${f(fx - w * 0.25)} ${f(fy - 4.5)} Z" fill="${v.skin}"/>`;
}

// o: legs {nf, nb, ff, fb: [dx, lift]} oder step, bob, neck (Grad, − = Kopf runter), head {…}, tail, shadow
function pose(o = {}) {
  const v = V();
  const L = 48 * v.leg, b = o.bob || 0, B = v.body, hp = v.hump;
  const st = o.step || 0, lift = (k) => Math.max(0, k) * 4;
  const lgs = o.legs || { nf: [5 * st, lift(-st)], fb: [5 * st, lift(-st)], ff: [-5 * st, lift(st)], nb: [-5 * st, lift(st)] };
  let s = o.shadow === false ? '' : `<ellipse cx="2" cy="0" rx="${f(48 * B)}" ry="8" fill="${C.ink}" opacity="0.16"/>`;
  const legCol = v.legCol || v.furD;
  const legAt = (k, x, w, col, back) => leg(v, x * B, L + 6 + b, L, w, col, back, lgs[k][0], lgs[k][1]);
  s += legAt('ff', -18, 8, legCol, false) + legAt('fb', 34, 10, legCol, true);
  const y0 = -L - b;
  const P = (x, y) => `${f(x * B)} ${f(y0 - y)}`;
  let r = '';
  // Rumpf: tiefe Brust vorn, hoher Schulterbuckel, Rücken fällt zum Hinterteil
  const H = 34 + 6 * hp;
  r += v.angular
    ? `<path d="M${P(-34, 4)} L${P(-38, 22)} L${P(-26, H)} L${P(-8, H - 2)} L${P(20, 30)} L${P(42, 28)} L${P(46, 14)} L${P(40, 0)} L${P(-20, -2)} Z" fill="${v.fur}"/>`
    : `<path d="M${P(-34, 6)} C${P(-40, 22)} ${P(-30, H + 2)} ${P(-14, H)} C${P(4, H - 4)} ${P(26, 32)} ${P(40, 28)} C${P(48, 24)} ${P(48, 8)} ${P(40, 2)} C${P(20, -4)} ${P(-14, -4)} ${P(-34, 6)} Z" fill="${v.fur}"/>`;
  // heller Bauch, helles Hinterteil (Spiegel)
  r += `<path d="M${P(-24, 1)} C${P(-6, -3)} ${P(22, -3)} ${P(36, 2)} C${P(20, 4)} ${P(-6, 4)} ${P(-24, 1)} Z" fill="${v.belly}"/>`;
  r += `<path d="M${P(40, 26)} C${P(48, 20)} ${P(48, 8)} ${P(42, 4)} C${P(44, 12)} ${P(44, 20)} ${P(40, 26)} Z" fill="${v.belly}"/>`;
  // Schwanz: kurz
  const ta = (o.tail || 0);
  r += `<path d="M${P(44, 24)} l${f(4 + ta * 0.05)} ${f(6 - ta * 0.1)}" stroke="${v.furD}" stroke-width="3" stroke-linecap="round"/>`;
  // Fellstriche
  for (const [x, y] of [[-20, 26], [-4, 30], [14, 24], [-12, 14], [6, 14], [26, 16]]) r += `<path d="M${P(x, y)} l${f(-1.5)} ${f(5)}" stroke="${v.furD}" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>`;
  if (v.spots) for (const [x, y, rr] of [[-16, 30, 1.6], [-6, 33, 1.8], [4, 31, 1.7], [14, 29, 1.8], [24, 27, 1.6], [32, 24, 1.4], [-10, 25, 1.3], [0, 26, 1.5], [10, 24, 1.5], [20, 22, 1.4], [28, 19, 1.2], [-2, 20, 1.1], [16, 17, 1.1]])
    r += `<circle cx="${f(x * B)}" cy="${f(y0 - y)}" r="${f(rr)}" fill="${v.spots}"/>`;
  // Hals mit Kopf: dreht um den Halsansatz (neck); dunkles Halsband, Mähne
  const nx = -26 * B, ny = y0 - 26, na = o.neck || 0;
  let n = '';
  n += v.angular
    ? `<path d="M${f(-2)} ${f(-14)} L${f(8)} ${f(8)} L${f(-14)} ${f(16)} L${f(-30)} ${f(-16)} L${f(-18)} ${f(-30)} Z" fill="${v.fur}"/>`
    // schlanker Hals, Ansatz reicht weit in den Rumpf (keine Kante am Buckel)
    : `<path d="M${f(10)} ${f(-3)} C${f(2)} ${f(-12)} ${f(-8)} ${f(-23)} ${f(-17)} ${f(-33)} L${f(-29)} ${f(-23)} C${f(-24)} ${f(-11)} ${f(-21)} ${f(0)} ${f(-17)} ${f(14)} L${f(14)} ${f(16)} Z" fill="${v.neckCol || v.fur}"/>`;
  if (v.bib) { // dunkles Brusthaar vorn am Hals: Band an der Vorderkante, Strähnen hängen nach vorn unten
    const bz = (t) => { const u = 1 - t, X = [-29, -24, -21, -17], Y = [-23, -11, 0, 14];
      return [u * u * u * X[0] + 3 * u * u * t * X[1] + 3 * u * t * t * X[2] + t * t * t * X[3], u * u * u * Y[0] + 3 * u * u * t * Y[1] + 3 * u * t * t * Y[2] + t * t * t * Y[3]]; };
    const nrm = (t) => { const a = bz(Math.max(0, t - 0.01)), b = bz(Math.min(1, t + 0.01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const t0 = 0.22, N = 11, out = [], inn = [];
    for (let i = 0; i <= N; i++) {
      const t = t0 + (1.02 - t0) * i / N, [x, y] = bz(Math.min(1, t)), [mx, my] = nrm(Math.min(1, t)), w = 2.5 + 7 * (i / N);
      inn.push([x - mx * w + 2, y - my * w]);
      if (i % 2) { const len = 1.6 + 1.6 * Math.sin(Math.PI * i / N); out.push([x + mx * len - 0.3, y + my * len + len * 0.7]); }
      else out.push([x + mx * 0.6, y + my * 0.6]);
    }
    out.push([-13, 17], [-6, 16]);
    n += `<polygon points="${[...out, ...inn.reverse()].map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${v.collar}"/>`;
    for (const t of [0.4, 0.55, 0.7, 0.85]) { const [x, y] = bz(t), [mx, my] = nrm(t);
      n += `<path d="M${f(x - mx * 4 + 1)} ${f(y - my * 4)} l${f(mx * 2.5 - 0.5)} ${f(4)}" stroke="${v.fur}" stroke-width="0.9" stroke-linecap="round" opacity="0.5"/>`; }
  } else n += `<path d="M${f(-24)} ${f(-14)} C${f(-18)} ${f(-6)} ${f(-6)} ${f(-2)} ${f(2)} ${f(0)} L${f(2)} ${f(8)} C${f(-10)} ${f(8)} ${f(-22)} ${f(0)} ${f(-26)} ${f(-8)} Z" fill="${v.collar}"/>`;
  if (v.mane) { // Halsmähne: Strähnen hängen unten am Hals
    let d = `M${f(-26)} ${f(-22)}`;
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = -26 + 24 * t, y = -22 + 30 * t; d += ` L${f(x - 1)} ${f(y + (i % 2 ? 5 : 11))} L${f(x + 1.5)} ${f(y)}`; }
    n += `<path d="${d} L${f(0)} ${f(4)} L${f(-8)} ${f(-6)} Z" fill="${v.hairCol}"/>`; }
  // o.turn (Kopf drehen, neues Fangsystem): 'front' = zur Kamera (schmal), 'back' = über die Schulter (gespiegelt)
  const tf = o.turn === 'back' ? ' scale(-1 1)' : o.turn === 'front' ? ' scale(0.62 1)' : '';
  n += `<g transform="translate(-24 -28)${tf}">${head({ ...(o.head || {}), back: o.back })}</g>`;
  const ng = `<g transform="translate(${f(nx)} ${f(ny)}) rotate(${f(na)})">${n}</g>`;
  r = o.back ? ng + r : r + ng;
  s += `<g transform="rotate(${f(o.lean || 0)} 0 ${f(y0 - 20)})">${r}</g>`;
  s += legAt('nf', -26, 9, v.fur, false) + legAt('nb', 26, 11, v.fur, true);
  if (o.bush) s += willow(-78 + (o.bush.dx || 0), 0, o.bush.shake || 0);
  for (const [x, y, a, op] of o.leaves || []) s += `<path d="M${f(x)} ${f(y)} q3 -2 6 0 q-3 2 -6 0 Z" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="#8FA27A" opacity="${f(op)}"/>`;
  return `<g transform="scale(${f(o.back ? -SIZE.v : SIZE.v)} ${f(SIZE.v)})">${s}</g>`;
}

// Weidengebüsch (zum Festhängen mit dem Geweih): dichte rötliche Zweige, schmale graugrüne Blätter; sh: Wackeln
function willow(x, y, sh = 0) {
  let s = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="40" ry="7" fill="#2C3A44" opacity="0.14"/>`;
  const tw = [[-30, -88, -6], [-18, -112, -3], [-6, -124, 0], [6, -118, 2], [18, -104, 4], [30, -84, 7], [-24, -70, -8], [24, -66, 8], [0, -96, 1]];
  for (const [dx, h, lean] of tw) { const sx = sh * (h / -120);
    s += `<path d="M${f(x + dx * 0.4)} ${f(y)} Q${f(x + dx * 0.8 + sx * 0.5)} ${f(y + h * 0.5)} ${f(x + dx + lean + sx)} ${f(y + h)}" fill="none" stroke="#7A4E3A" stroke-width="2.4" stroke-linecap="round"/>`; }
  // Laubballen, Licht oben
  for (const [dx, dy, r, c] of [[-22, -60, 24, '#6E8462'], [20, -58, 24, '#6E8462'], [0, -82, 28, '#7A9070'], [-16, -100, 20, '#869C7A'], [14, -98, 20, '#869C7A'], [0, -114, 14, '#93A886'], [-30, -34, 16, '#647A58'], [30, -32, 16, '#647A58']]) {
    const sx = sh * (dy / -120);
    s += `<ellipse cx="${f(x + dx + sx)}" cy="${f(y + dy)}" rx="${f(r)}" ry="${f(r * 0.8)}" fill="${c}"/>`; }
  for (let i = 0; i < 26; i++) { const a = i * 2.39, rr = 8 + (i * 37) % 44, dx = Math.cos(a) * rr * 0.75, dy = -64 - Math.sin(a) * rr * 0.9, sx = sh * (dy / -120);
    s += `<path d="M${f(x + dx + sx)} ${f(y + dy)} q4 -2.5 8 0 q-4 2.5 -8 0 Z" transform="rotate(${f((i * 47) % 360)} ${f(x + dx + sx)} ${f(y + dy)})" fill="${i % 3 ? '#A2B492' : '#5E7452'}"/>`; }
  return s;
}

// ---------- Bewegungen ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const STAND = { nf: [0, 0], nb: [0, 0], ff: [0, 0], fb: [0, 0] };
const gait = (p, A, Hh) => { const l2 = (q) => [A * Math.cos(TAU * p + q), Hh * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), fb: l2(0), ff: l2(Math.PI), nb: l2(Math.PI) }; };
// Trab: diagonale Beinpaare zusammen, höher angehoben
const trotLegs = (p, A, Hh) => { const l2 = (q) => [A * Math.cos(TAU * p + q), Hh * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), fb: l2(0.2), ff: l2(Math.PI), nb: l2(Math.PI + 0.2) }; };
// Stehen (48): atmet, ein Ohr zuckt, blinzelt, Schwanz zuckt, Kopf hebt sich kurz (sichert)
function idleO(p) {
  const br = Math.sin(TAU * p), look = bump(p, 0.45, 0.75);
  return { legs: STAND, bob: 0.5 * br, neck: 2 * br + 6 * look, tail: 30 * bump(p, 0.15, 0.22),
    head: { rot: -3 * look, ear: -18 * bump(p, 0.3, 0.36), eye: p > 0.85 && p < 0.89 ? 'closed' : 'open' } };
}
// Laufen (12): gemächlich, Kopf nickt
const WALK_A = 8, TROT_A = 13;
function walkO(p) {
  return { legs: gait(p, WALK_A, 5), bob: 1.2 * Math.abs(Math.sin(TAU * p)), neck: 2.5 * Math.sin(TAU * p * 2), tail: 8 * Math.sin(TAU * p),
    head: { rot: -1.5 * Math.sin(TAU * p * 2) } };
}
// Weglaufen (8, scheu): hoher Trab, Kopf hoch, Ohren zurück, Schwanz hoch
function trotO(p) {
  const s1 = Math.sin(TAU * p * 2);
  return { legs: trotLegs(p, TROT_A, 10), bob: -3 + 2.5 * Math.abs(s1), lean: -1.5 * s1, neck: 10 + 2 * s1, tail: 60,
    head: { rot: -6, ear: -24 } };
}
// Grasen (48): Hals tief, rupft zweimal, kaut, schaut kurz auf
function grazeO(p) {
  const down = ramp(p, 0, 0.12) * (1 - ramp(p, 0.88, 1)), tug = bump(p, 0.3, 0.38) + bump(p, 0.55, 0.63);
  const chew = bump(p, 0.12, 0.88) * Math.max(0, Math.sin(TAU * p * 8));
  return { legs: { ...STAND, nf: [-3 * down, 0] }, bob: 0.3 * Math.sin(TAU * p), neck: -62 * down + 4 * tug, tail: 14 * Math.sin(TAU * p * 2),
    head: { rot: -6 * down, mouth: 0.35 * chew, eye: chew > 0.3 ? 'closed' : 'open', ear: -6 * tug } };
}
// Röhren (24): Hals nach oben gestreckt, Maul weit auf, Dampfwolke, Brust bebt
function bellowO(p) {
  const up = ramp(p, 0, 0.25) * (1 - ramp(p, 0.8, 1)), call = bump(p, 0.25, 0.8);
  return { legs: { ...STAND, nf: [-2 * up, 0], nb: [3 * up, 0] }, lean: 2 * up, bob: -0.8 * call * Math.sin(TAU * p * 6), neck: 26 * up, tail: 20 * up,
    head: { rot: 18 * up, mouth: call, eye: call > 0.3 ? 'closed' : 'open', ear: -20 * up, steam: ramp(p, 0.35, 0.95) * (1 - ramp(p, 0.95, 1)) } };
}
// Alarm (24, einmal abgespielt, das letzte Bild bleibt stehen): Kopf hoch, Ohren gespitzt, Schwanz hoch, ein Tritt mit
// dem Vorderhuf; danach steht er still und starrt (Andre: zweimal stampfen in der Schleife sah nach Zappeln aus)
function alertO(p) {
  const up = ramp(p, 0, 0.35), st = bump(p, 0.4, 0.62);
  return { legs: { ...STAND, nf: [-2 * st, 5 * st] }, bob: 0.4 * st, neck: 14 * up, tail: 50 * up,
    head: { rot: -5 * up, ear: -28 * up, eye: 'open' } };
}
// Festhängen (24): Geweih im Weidengebüsch, zerrt nach hinten, schüttelt den Kopf, Blätter fliegen
function stuckO(p) {
  const w = Math.sin(TAU * p * 2), pull = 0.5 + 0.5 * Math.sin(TAU * p);
  const lf = (q, x, y) => { const t = (p * 2 + q) % 1; return [x - 10 * t, y + 30 * t, 200 * t, 0.9 * (1 - t)]; };
  return { legs: { nf: [-6, 0], ff: [-6, 0], nb: [6 + 3 * pull, 0], fb: [6 + 3 * pull, 0] }, lean: 3 * pull, bob: 1,
    neck: -18 + 3 * w, tail: 30 * Math.sin(TAU * p * 4),
    head: { rot: 7 * w, eye: 'closed', ear: -20 },
    bush: { shake: 6 * w }, leaves: [lf(0, -70, -118), lf(0.33, -90, -104), lf(0.66, -60, -96)] };
}
// Freude beim Fang (24): kleine Bocksprünge, Kopf schwingt, Augen fröhlich
function joyO(p) {
  const h = Math.abs(Math.sin(TAU * p * 2));
  return { legs: { nf: [-2, 5 * h], ff: [-2, 5 * h], nb: [2, 2 * h], fb: [2, 2 * h] }, bob: -4 * h, lean: 2 * h, neck: 6 * h,
    tail: 40 * Math.sin(TAU * p * 4), head: { rot: 5 * Math.sin(TAU * p * 2), ear: -14 * h, eye: 'happy' } };
}

const Fn = (fn, extra = {}) => (p = 0) => pose({ ...fn(p), ...extra });
// Weg pro Zyklus (für die Bildrate): ein Fuß gleitet in der halben Runde 2·A zurück
const TRAVEL = 4 * WALK_A * SIZE.v, TRAVEL_RUN = 4 * TROT_A * SIZE.v;
const ANIM = {
  idle: Fn(idleO), idleLook: Fn(idleO, { turn: 'back' }), idleBack: Fn(idleO, { back: true }), walk: Fn(walkO), walkBack: Fn(walkO, { back: true }),   // idleLook: schaut zurück (Kopf gespiegelt, Andre B)
  trot: Fn(trotO), trotBack: Fn(trotO, { back: true }), graze: Fn(grazeO), bellow: Fn(bellowO),
  stuck: Fn(stuckO), joy: Fn(joyO), alert: Fn(alertO),
};
// Standbilder für die Entwurfsblätter
ANIM.graze0 = () => pose({ ...grazeO(0.4) });
ANIM.bellow0 = () => pose({ ...bellowO(0.5) });

module.exports = { VARIANTS, VARIANT, LOOK, SIZE, RARE, TRAVEL, TRAVEL_RUN, RUN_TRAVEL: TRAVEL_RUN, setLook, pose, head, willow, ...ANIM,
  icon: () => pose({ shadow: false }), CELL: { CW: 300, CH: 260, FX: 150, FY: 220 },
  // gemessen über alle Bilder und Varianten (measure-svg im Browser), ~3 Rand
  CELLS: {
    idle: { CW: 167, CH: 200, FX: 108, FY: 188 }, idleLook: { CW: 190, CH: 200, FX: 108, FY: 188 }, idleBack: { CW: 166, CH: 200, FX: 58, FY: 188 },
    walk: { CW: 167, CH: 196, FX: 108, FY: 184 }, walkBack: { CW: 166, CH: 196, FX: 58, FY: 184 },
    trot: { CW: 178, CH: 211, FX: 115, FY: 199 }, trotBack: { CW: 178, CH: 211, FX: 63, FY: 199 },
    graze: { CW: 216, CH: 191, FX: 158, FY: 179 }, bellow: { CW: 224, CH: 258, FX: 154, FY: 246 },
    stuck: { CW: 206, CH: 208, FX: 143, FY: 196 }, joy: { CW: 172, CH: 201, FX: 110, FY: 189 },
    alert: { CW: 170, CH: 211, FX: 111, FY: 199 } } };
