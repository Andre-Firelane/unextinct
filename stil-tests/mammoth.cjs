// Wollhaarmammut (Eiszeit, plan.md 6d): das große Herdentier der Steppe. Seitlich gesehen, Blick nach links (wie Dodo,
// Flusspferd, Lemur), Fußpunkt (0,0). Eine Pose-Funktion für alles; die vier Entwürfe sind nur Einstellungen (VARIANTS),
// VARIANT wählt den fürs Spiel (siehe mammoth-varianten.cjs). Junge: pose({ calf: true }) (kleiner, runder, ohne Stoßzähne).
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Klassisch: rotbraunes Fell, hoher Kopf, Buckel, große geschwungene Stoßzähne',
    fur: '#9A5B36', furD: '#7A4428', furL: '#B8754A', skin: '#5A3A2A', tuskCol: '#F1E6CE', tuskD: '#D9C9A6',
    len: 1, high: 1, head: 1, leg: 1, tusk: 1, curl: 1, fringe: 7, ear: 1 },
  B: { label: 'Zottelig: fast schwarzbraun, langer Fellvorhang bis zu den Knien, gerade Stoßzähne',
    fur: '#4E3A2E', furD: '#3A2B22', furL: '#6A5040', skin: '#33261E', tuskCol: '#EDE2C8', tuskD: '#D2C3A0',
    len: 1.05, high: 0.95, head: 0.95, leg: 0.95, tusk: 0.85, curl: 0.35, fringe: 15, ear: 0.9 },
  C: { label: 'Knuffig: rostrot, sehr rund, großer Kopf, kurze Beine, kleine Stoßzähne',
    fur: '#B0663A', furD: '#8E4E2A', furL: '#CC8452', skin: '#6A4430', tuskCol: '#F6EEDC', tuskD: '#E0D2B4',
    len: 0.9, high: 1.05, head: 1.2, leg: 0.82, tusk: 0.6, curl: 1.2, fringe: 5, ear: 1.15, round: true },
  D: { label: 'Kantig: kastanienbraun mit heller Mähne auf dem Buckel, sehr lange gedrehte Stoßzähne',
    fur: '#7A4A32', furD: '#5E3724', furL: '#A06A48', mane: '#C9A27A', skin: '#4A3226', tuskCol: '#F3EAD4', tuskD: '#D6C6A2',
    len: 1.08, high: 1.02, head: 1, leg: 1.05, tusk: 1.3, curl: 1.5, fringe: 9, ear: 0.85, angular: true },
  // nach Andre (9. Dezember 2026): Kopf von D, aber größer, größere Ohren, insgesamt weniger langgezogen
  E: { label: 'wie D: Kopf und Ohren größer, Rumpf kürzer',
    fur: '#7A4A32', furD: '#5E3724', furL: '#A06A48', mane: '#C9A27A', skin: '#4A3226', tuskCol: '#F3EAD4', tuskD: '#D6C6A2',
    len: 0.86, high: 1.04, head: 1.25, leg: 1.02, tusk: 1.1, curl: 1.4, fringe: 9, ear: 1.4, angular: true },
  F: { label: 'wie E, noch kompakter: kürzer und höher, Kopf noch etwas größer',
    fur: '#7A4A32', furD: '#5E3724', furL: '#A06A48', mane: '#C9A27A', skin: '#4A3226', tuskCol: '#F3EAD4', tuskD: '#D6C6A2',
    len: 0.76, high: 1.1, head: 1.35, leg: 1, tusk: 1, curl: 1.4, fringe: 9, ear: 1.55, angular: true },
  G: { label: 'F mit Haardecke: dunkles Fell über Kopf und Buckel, hängt am Rand in Strähnen herab',
    fur: '#7A4A32', furD: '#5E3724', furL: '#A06A48', mane: '#C9A27A', skin: '#4A3226', tuskCol: '#F3EAD4', tuskD: '#D6C6A2',
    len: 0.76, high: 1.1, head: 1.35, leg: 1, tusk: 1, curl: 1.4, fringe: 9, ear: 1.55, angular: true, tufts: true, eyeY: 4, eyeX: 1, eyeK: 0.72 },
};
const VARIANT = { id: 'G' };   // gewählt 9. Dezember 2026 (Andre): Kopf von D, groß, kompakt, Pony, große Ohren
const SIZE = { v: 1.4 };   // deutlich größer als das Flusspferd (Herdentier, 3–4 Plätze), etwa 1,5 × Ivy
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
// Varianten im Spiel (plan.md 5.9, gewählt 10. Dezember 2026, Entwürfe in mammoth-varianten-selten.cjs: S2, S4, E1, E4b)
const RARE = {
  S1: { tier: 'rare', name: { en: 'black mammoth', de: 'schwarzes Mammut' }, say: { en: 'a black mammoth', de: 'ein schwarzes Mammut' },
    look: { fur: '#3A302C', furD: '#2A2220', furL: '#524540', mane: '#8C8580', skin: '#2A201C' } },
  S2: { tier: 'rare', name: { en: 'old warrior', de: 'alter Haudegen' }, say: { en: 'an old warrior mammoth', de: 'ein alter Haudegen' },
    look: { broken: true, mane: '#B8ADA0' } },
  E1: { tier: 'epic', name: { en: 'white mammoth', de: 'weißes Mammut' }, say: { en: 'a white mammoth', de: 'ein weißes Mammut' },
    look: { fur: '#EFE8DC', furD: '#D2C8B8', furL: '#FBF7F0', mane: '#FFFFFF', skin: '#C9958A', tuskCol: '#FFF8EA', tuskD: '#E6DCC6' } },
  E2: { tier: 'epic', name: { en: 'fox mammoth', de: 'Fuchs-Mammut' }, say: { en: 'a fox mammoth', de: 'ein Fuchs-Mammut' },
    look: { fur: '#B4552C', furD: '#8E4020', furL: '#CC6E3E', mane: '#FFF6E6', hairCol: '#EED6AE', skin: '#6A3420', curl: 2.2 } },
};

// spitz zulaufende Form entlang einer Mittellinie (Stoßzahn, Rüssel): pts [[x, y]], Breite w0 → w1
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
// Punkte einer quadratischen Kurve
const bez = (p0, p1, p2, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; });
const bez3 = (p0, p1, p2, p3, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });

// Stoßzahn: aus dem Maul nach vorn unten, dann nach oben und zur Mitte geschwungen. near: der nahe (heller, davor)
function tusk(v, near, calf) {
  const k = v.tusk * (calf ? 0.25 : 1), c = v.curl;
  const p0 = [-17, 12], p1 = [-26 - 6 * k, 22 + 10 * k], p2 = [-44 * k - 14 - 6 * c * k, 24 + 8 * k - 4 * c], p3 = [-40 * k - 18 - 4 * c * k, 8 - 16 * k * (0.6 + 0.4 * c)];
  const off = near ? [0, 0] : [5, -2];
  let pts = bez3(p0, p1, p2, p3).map(([x, y]) => [x + off[0], y + off[1]]);
  // abgebrochener Stoßzahn (seltene Variante): der nahe endet stumpf nach gut einem Drittel
  if (near && v.broken && !calf) { pts = pts.slice(0, 6); return taper(pts, 6.5 * Math.min(1.2, 0.7 + 0.3 * v.tusk), 4.2, v.tuskCol) +
    `<circle cx="${f(pts[5][0])}" cy="${f(pts[5][1])}" r="2.1" fill="${v.tuskD}"/>`; }
  return taper(pts, 6.5 * Math.min(1.2, 0.7 + 0.3 * v.tusk), 1.2, near ? v.tuskCol : v.tuskD);
}

// Kopf, Ursprung am Nacken; Blick nach links. o: rot, eye ('open'|'closed'|'happy'), mouth (0..1), ear (Grad, − = abgespreizt),
// Rüssel: reach (0..1 nach vorn zum Boden greifen), curl (0..1 zum Maul eingerollt), trunk (0..1 hoch: trompeten), sway (seitlich, −1..1)
function head(o = {}, calf) {
  const v = V(), tr = o.trunk || 0;
  let s = '';
  // ferner Stoßzahn hinter dem Kopf
  s += tusk(v, false, calf);
  // Schädel: hohe Kuppel (Mammut-Stirn), Gesicht fällt steil ab
  s += v.angular
    ? `<path d="M10 10 L8 -14 L-2 -26 L-14 -24 L-22 -12 L-24 4 L-18 16 L0 18 Z" fill="${v.fur}"/>`
    : `<path d="M10 10 C10 -10 4 -26 -6 -27 C-16 -28 -23 -18 -24 -6 C-25 4 -22 14 -14 17 C-6 19 6 18 10 10 Z" fill="${v.fur}"/>`;
  s += v.angular
    ? `<path d="M8 -14 L-2 -26 L-14 -24 L-8 -20 Z" fill="${v.mane || v.furL}"/>`
    : `<path d="M4 -22 C-2 -28 -14 -28 -20 -18 C-14 -22 -6 -23 4 -22 Z" fill="${v.furL}"/>`;
  // Haarschopf oben auf der Kuppel: dichter Büschel, wenn v.tufts (Andre), sonst ein kleiner Wirbel
  // Haardecke (Andre): liegt über dem ganzen Kopf und hängt am Rand in Strähnen herunter (Pony vorn), keine Glatze
  s += v.tufts ? `<path d="M-24 -11 L-15 -25.8 L-2 -28 L9.6 -14.6 L11.6 3 L9 -3 L7.6 4 L5.4 -6 L3 -1 L1 -12 L-2 -6 L-5 -15 L-8 -9 L-10 -17 L-13 -11 L-15.4 -18 L-17.6 -8 L-19 -15 L-21.4 -6 L-22 -12 L-24.6 -4 Z" fill="${v.hairCol || v.furD}"/>` +
      `<path d="M-14 -23.6 L-2 -25.8 L6 -16 L2 -18 L-2 -15 L-5 -20 L-9 -17 L-11 -21 Z" fill="${v.mane || v.furL}" opacity="0.55"/>`
    : `<path d="M-4 -26 l-3 -6 l1 6 l-5 -4 l3 5 l-5 -1 l5 3 Z" fill="${v.mane || v.furD}"/>`;
  // von hinten (o.back): nur Hinterkopf mit Haardecke und Ohr, kein Gesicht, kein Rüssel, kein naher Stoßzahn
  if (o.back) return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head * (calf ? 1.25 : 1))})">${s}` +
    `<g transform="translate(2 -4) rotate(${f(o.ear || 0)} 0 -6) scale(${f(v.ear)})"><path d="M0 -8 C6 -9 9 -3 8 3 C7 8 2 9 -1 6 Z" fill="${v.furD}"/></g></g>`;
  // Rüssel: hängt nach unten und rollt sich vorn leicht ein; trompeten: nach vorn oben gestreckt
  const sw = o.sway || 0;
  const hang = bez3([-18, 8], [-27 + 2 * sw, 22], [-26 + 5 * sw, 44], [-32 + 7 * sw, 52]);
  const reach = bez3([-18, 8], [-30, 24], [-40, 40], [-52, 50]);           // greift nach vorn unten ins Gras
  const curl = bez3([-18, 8], [-27, 20], [-24, 30], [-13, 20]);            // rollt Gras zum Maul
  const up = bez3([-18, 6], [-32, 0], [-42, -16], [-40, -32]);            // hoch: trompeten
  const mixP = (A, B, k) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * k, p[1] + (B[i][1] - p[1]) * k]);
  const tp = mixP(mixP(mixP(hang, reach, o.reach || 0), curl, o.curl || 0), up, tr);
  s += taper(tp, 12, 5.5, v.fur);
  const tip = tp[tp.length - 1];
  s += `<ellipse cx="${f(tip[0])}" cy="${f(tip[1])}" rx="3.4" ry="2.6" fill="${v.skin}"/>`;
  s += `<circle class="noseM" cx="${f(tip[0])}" cy="${f(tip[1])}" r="0" data-r="3"/>`;   // unsichtbare Marke: Rüsselspitze (Schnauben)
  // Querfalten am Rüssel
  for (const i of [4, 7, 10]) { const p = tp[i]; s += `<path d="M${f(p[0] - 4)} ${f(p[1])} l7 0.8" stroke="${v.furD}" stroke-width="1" stroke-linecap="round"/>`; }
  // Maul (nur beim Trompeten offen sichtbar)
  if ((o.mouth || 0) > 0.05) s += `<path d="M-14 12 Q-10 ${f(18 + 4 * o.mouth)} -4 14 Z" fill="#7A3B34"/>`;
  // kleines Ohr hinter dem Auge (Kälte: kleine Ohren)
  s += `<g transform="translate(2 -4) rotate(${f(o.ear || 0)} 0 -6) scale(${f(v.ear)})"><path d="M0 -8 C6 -9 9 -3 8 3 C7 8 2 9 -1 6 Z" fill="${v.furD}"/><path d="M1 -5 C4 -5 6 -2 5 2 C4 5 2 5 1 4 Z" fill="${v.skin}" opacity="0.5"/></g>`;
  // Auge
  // Auge: tief und klein wirkt älter (Andre: sonst zu jung); v.eyeY verschiebt nach unten, v.eyeK verkleinert
  if (calf) v.eyeX = v.eyeY = 0, v.eyeK = 1;   // das Junge behält große, hohe Augen
  const ex = -13 + (v.eyeX || 0), ey = -6 + (v.eyeY || 0), e = o.eye || 'open', ek = v.eyeK || 1;
  if (e === 'closed') s += `<path d="M${ex - 2.4} ${ey} Q${ex} ${ey + 1.8} ${ex + 2.4} ${ey}" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - 2.4} ${ey + 0.8} Q${ex} ${ey - 1.8} ${ex + 2.4} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  else s += `<circle class="eyeM" cx="${ex}" cy="${ey}" r="0" data-r="${f(2 * ek)}" data-c="${v.fur}"/><circle cx="${ex}" cy="${ey}" r="${f(2 * ek)}" fill="${C.ink}"/><circle cx="${f(ex - 0.6 * ek)}" cy="${f(ey - 0.7 * ek)}" r="${f(0.7 * ek)}" fill="${C.cream}"/>` +
    `<path d="M${ex - 3} ${f(ey - 3.2 * ek)} Q${ex} ${f(ey - 4.6 * ek)} ${ex + 3} ${f(ey - 3 * ek)}" fill="none" stroke="${v.furD}" stroke-width="1.1" stroke-linecap="round"/>`;
  // naher Stoßzahn vor dem Rüssel
  s += tusk(v, true, calf);
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head * (calf ? 1.25 : 1))})">${s}</g>`;
}

// Bein: dicke Säule, unten Fellmanschette und drei Zehennägel
function leg(v, x, top, w, col, lift = 0, near) {
  const b = -lift;
  let s = `<path d="M${f(x - w / 2)} ${f(-top)} L${f(x + w / 2)} ${f(-top)} L${f(x + w / 2 + 0.6)} ${f(b - 2)} Q${f(x + w / 2 + 0.6)} ${f(b)} ${f(x + w / 2 - 1)} ${f(b)} L${f(x - w / 2 - 0.6)} ${f(b)} Q${f(x - w / 2 - 1.4)} ${f(b)} ${f(x - w / 2 - 1.2)} ${f(b - 2)} Z" fill="${col}"/>`;
  // Fellzotteln über dem Fuß
  const zy = b - 9;
  s += `<path d="M${f(x - w / 2 - 1.5)} ${f(zy)} ${Array.from({ length: 5 }, (_, i) => `L${f(x - w / 2 - 1.5 + (i + 0.5) * (w + 3) / 5)} ${f(zy + (i % 2 ? 2 : 5))}`).join(' ')} L${f(x + w / 2 + 1.5)} ${f(zy)} L${f(x + w / 2 + 1)} ${f(zy - 5)} L${f(x - w / 2 - 1)} ${f(zy - 5)} Z" fill="${near ? v.furD : v.furD}" opacity="${near ? 1 : 0.8}"/>`;
  if (near) s += [-0.3, 0, 0.3].map((k) => `<ellipse cx="${f(x + k * w * 0.9)}" cy="${f(b - 1)}" rx="1.6" ry="1.1" fill="${v.tuskD}"/>`).join('');
  return s;
}

// Fellsaum: Zacken unter einer Linie von (x0, y0) nach (x1, y1), Länge len
function fringe(x0, y0, x1, y1, len, col, n = 14) {
  let d = `M${f(x0)} ${f(y0 - 4)}`;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    d += ` L${f(x - (x1 - x0) / n / 2)} ${f(y + (i % 2 ? len * 0.55 : len))}`;
    d += ` L${f(x)} ${f(y)}`;
  }
  return `<path d="${d} L${f(x1)} ${f(y1 - 4)} Z" fill="${col}"/>`;
}

// o: legs {nf, nb, ff, fb: [dx, lift]} (nah/fern, vorn/hinten) oder step (−1..1), bob, lean (Grad, + = Hinterteil hoch),
// head {rot, eye, mouth, ear, reach, curl, trunk, sway}, hx/hy (Kopf verschieben, + = nach unten), tail (Grad), shadow, calf,
// back (von hinten: gespiegelt, der Kopf hinter dem Rumpf)
function pose(o = {}) {
  const v = V(), calf = !!o.calf;
  const L = v.len * (calf ? 0.85 : 1), Hh = v.high * (calf ? 0.95 : 1), b = o.bob || 0, st = o.step || 0;
  const lg = 30 * v.leg * (calf ? 0.8 : 1);
  const lift = (k) => Math.max(0, k) * 4;
  const lgs = o.legs || { nf: [5 * st, lift(-st)], fb: [5 * st, lift(-st)], ff: [-5 * st, lift(st)], nb: [-5 * st, lift(st)] };
  let s = o.shadow === false ? '' : `<ellipse cx="0" cy="0" rx="${f(58 * L)}" ry="11" fill="${C.ink}" opacity="0.16"/>`;
  const top = lg + 8;
  const legAt = (k, x, w, col, near) => leg(v, x + lgs[k][0], top + b, w, col, lgs[k][1], near);
  // ferne Beine
  s += legAt('ff', -30 * L, 17, v.furD) + legAt('fb', 30 * L, 17, v.furD);
  // Rumpf: hoher Widerrist vorn (Buckel), Rücken fällt nach hinten ab
  const y0 = -lg - b, bx = (x) => x * L, by = (y) => y0 - y * Hh;
  let r = '';
  const hd = o.head || {};
  const headSvg = `<g transform="translate(${f(bx(-46) + (o.hx || 0) + (o.back ? 10 : 0))} ${f(by(46) + (o.hy || 0) - (o.back ? 2 : 0))})">${head({ ...hd, back: o.back }, calf)}</g>`;
  if (o.back) r += headSvg;   // von hinten: Kopf hinter dem Rumpf
  const P = (x, y) => `${f(bx(x))} ${f(by(y))}`;
  if (v.angular) r += `<path d="M${P(-50, 6)} L${P(-54, 30)} L${P(-40, 58)} L${P(-22, 66)} L${P(-4, 60)} L${P(28, 50)} L${P(50, 38)} L${P(54, 16)} L${P(46, 2)} L${P(-40, 0)} Z" fill="${v.fur}"/>`;
  else if (v.round) r += `<path d="M${P(-50, 8)} C${P(-58, 30)} ${P(-46, 62)} ${P(-20, 66)} C${P(6, 68)} ${P(46, 58)} ${P(52, 32)} C${P(56, 12)} ${P(44, 0)} ${P(20, 0)} L${P(-30, 0)} C${P(-44, 0)} ${P(-48, 2)} ${P(-50, 8)} Z" fill="${v.fur}"/>`;
  else r += `<path d="M${P(-50, 8)} C${P(-56, 28)} ${P(-48, 56)} ${P(-26, 64)} C${P(-12, 68)} ${P(4, 60)} ${P(24, 52)} C${P(44, 46)} ${P(54, 34)} ${P(53, 16)} C${P(52, 4)} ${P(44, 0)} ${P(30, 0)} L${P(-36, 0)} C${P(-44, 0)} ${P(-48, 2)} ${P(-50, 8)} Z" fill="${v.fur}"/>`;
  // Licht auf Buckel und Rücken, Schatten am Hinterteil; mit Haardecke (v.tufts) hängt das Fell vom Buckel in Strähnen herab
  if (v.tufts) {
    const top = [[-54, 30], [-40, 58], [-22, 66], [-4, 60], [28, 50], [50, 38]], out = top.map(([x, y]) => [x, y + 1.6]);
    const lo = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22, k = t * (top.length - 1), j = Math.min(top.length - 2, Math.floor(k)), u = k - j;
      const x = top[j][0] + (top[j + 1][0] - top[j][0]) * u, y = top[j][1] + (top[j + 1][1] - top[j][1]) * u;
      lo.push([x, y - (i % 2 ? 6 : 13) * (v.hairLen || 1) * (0.6 + 0.4 * Math.sin(Math.PI * t))]);   // hairLen: längeres Fell
    }
    r += `<path d="M${out.map(([x, y]) => P(x, y)).join(' L')} L${lo.reverse().map(([x, y]) => P(x, y)).join(' L')} Z" fill="${v.hairCol || v.furD}"/>`;   // hairCol: andere Farbe der Haardecke (Variante)
    r += `<path d="M${P(-40, 58.5)} L${P(-22, 66.5)} L${P(-4, 60.5)} L${P(28, 50.5)} L${P(20, 48)} L${P(-6, 56)} L${P(-24, 61)} Z" fill="${v.mane || v.furL}" opacity="0.55"/>`;
  } else r += v.angular
    ? `<path d="M${P(-40, 58)} L${P(-22, 66)} L${P(-4, 60)} L${P(28, 50)} L${P(24, 46)} L${P(-6, 54)} L${P(-24, 58)} Z" fill="${v.mane || v.furL}"/>`
    : `<path d="M${P(-44, 50)} C${P(-34, 64)} ${P(-14, 66)} ${P(4, 60)} C${P(18, 55)} ${P(32, 50)} ${P(42, 44)} C${P(24, 48)} ${P(4, 54)} ${P(-10, 58)} C${P(-24, 60)} ${P(-36, 58)} ${P(-44, 50)} Z" fill="${v.mane || v.furL}"/>`;
  r += `<path d="M${P(44, 42)} C${P(54, 34)} ${P(56, 16)} ${P(48, 4)} C${P(50, 18)} ${P(48, 32)} ${P(44, 42)} Z" fill="${v.furD}"/>`;
  // dichter Büschel auf der Spitze des Buckels
  // Fellsträhnen auf dem Rumpf
  for (const [x, y] of [[-30, 40], [-12, 46], [8, 40], [26, 34], [-22, 24], [0, 26], [20, 20], [38, 24]]) r += `<path d="M${P(x, y)} l${f(-2 * L)} ${f(7 * Hh)}" stroke="${v.furD}" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>`;
  // Raureif (seltene Variante): helle Spitzen an den Strähnen
  if (v.frost) for (const [x, y] of [[-30, 40], [-12, 46], [8, 40], [26, 34], [-22, 24], [0, 26], [20, 20], [38, 24], [-38, 30], [34, 40], [-4, 34], [14, 30]]) r += `<path d="M${P(x - 1, y + 3)} l${f(-1.2 * L)} ${f(4 * Hh)}" stroke="${v.frost}" stroke-width="1.6" stroke-linecap="round"/>`;
  // Fellvorhang unter dem Bauch
  r += fringe(bx(46), by(2), bx(-48), by(4), v.fringe * (calf ? 0.6 : 1), v.fur);
  // Schwanz mit Quaste
  const ta = (o.tail || 0) * Math.PI / 180, tx = bx(52), ty = by(30), ex = tx + 9 * Math.cos(0.9 + ta), ey = ty + 9 * Math.sin(0.9 + ta) + 2;
  r += `<path d="M${f(tx)} ${f(ty)} Q${f(tx + 5)} ${f(ty + 2)} ${f(ex)} ${f(ey)}" fill="none" stroke="${v.furD}" stroke-width="2.4" stroke-linecap="round"/><path d="M${f(ex - 2)} ${f(ey - 1)} l-1 6 l2 -2 l1 4 l1 -4 l2 2 l-1 -6 Z" fill="${v.skin}"/>`;
  // Kopf vorn oben am Buckel
  if (!o.back) r += headSvg;
  s += `<g transform="rotate(${f(o.lean || 0)} 0 ${f(y0 - 30)})">${r}</g>`;
  // nahe Beine
  s += legAt('nf', -36 * L, 19, v.fur, true) + legAt('nb', 26 * L, 19, v.fur, true);
  const sc = SIZE.v * (calf ? 0.5 : 1);
  return `<g transform="scale(${f(o.back ? -sc : sc)} ${f(sc)})">${s}</g>`;
}

// ---------- Bewegungen ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
// Kreuzgang: Fuß vorn/hinten (cos) und angehoben, wenn er nach vorn schwingt (sin > 0)
const gait = (p, A, H) => {
  const leg2 = (q) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: leg2(0), fb: leg2(0), ff: leg2(Math.PI), nb: leg2(Math.PI) };
};
const STAND = { nf: [0, 0], nb: [0, 0], ff: [0, 0], fb: [0, 0] };
// Stehen (48): atmet schwer, der Rüssel pendelt, ein Ohr klappt, blinzelt langsam, Schwanz schlägt
function idleO(p) {
  const br = Math.sin(TAU * p);
  return { legs: STAND, bob: 0.8 * br, tail: 20 * Math.sin(TAU * p * 3) * bump(p, 0.5, 0.8),
    head: { rot: 1.5 * br, sway: 0.6 * Math.sin(TAU * p * 2), reach: 0.1 + 0.08 * Math.sin(TAU * p), ear: -14 * bump(p, 0.25, 0.33),
      eye: p > 0.7 && p < 0.75 ? 'closed' : 'open' } };
}
// Laufen (12): schwerer, gemütlicher Kreuzgang, der Rüssel schwingt mit
const WALK_A = 7;
function walkO(p) {
  return { legs: gait(p, WALK_A, 4), bob: 1.4 * Math.abs(Math.sin(TAU * p)), lean: 1 * Math.sin(TAU * p), tail: 12 * Math.sin(TAU * p),
    head: { rot: 2 * Math.sin(TAU * p * 2), sway: 0.9 * Math.sin(TAU * p), reach: 0.15 } };
}
// Grasen (48): Kopf senkt sich, Rüssel greift weit vorn ins Gras, rollt es zum Maul, kaut, hebt den Kopf
function grazeO(p) {
  const down = ramp(p, 0, 0.18) * (1 - ramp(p, 0.82, 1));
  const reach = ramp(p, 0.05, 0.25) * (1 - ramp(p, 0.42, 0.58)), curl = ramp(p, 0.42, 0.58) * (1 - ramp(p, 0.85, 1));
  const chew = bump(p, 0.58, 0.85) * Math.max(0, Math.sin(TAU * p * 8));
  return { legs: STAND, bob: 0.4 * Math.sin(TAU * p), lean: -2.5 * down, hy: 5 * down, tail: 10 * Math.sin(TAU * p * 2),
    head: { rot: -10 * down + 4 * curl, reach, curl, mouth: 0.35 * chew, eye: chew > 0.2 ? 'closed' : 'open' } };
}
// Trompeten (24): Kopf und Rüssel hoch, Maul auf, Ohren abgespreizt, das Vorderbein stemmt sich
function trumpetO(p) {
  const e = ramp(p, 0, 0.22) * (1 - ramp(p, 0.75, 1));
  return { legs: { nf: [-2 * e, 0], ff: [-2 * e, 0], nb: [0, 0], fb: [0, 0] }, bob: -1.5 * e, lean: 4 * e,
    head: { rot: 14 * e, trunk: e, mouth: e * (0.8 + 0.2 * Math.sin(TAU * p * 6)), ear: -26 * e, eye: e > 0.5 ? 'closed' : 'open' } };
}
// Kreis (24): Abwehr. Kopf gesenkt, Stoßzähne nach vorn, Ohren gespreizt, stampft mit dem nahen Vorderfuß
function defendO(p) {
  const st = bump(p, 0.1, 0.45);
  return { legs: { nf: [-1, 6 * st], ff: [0, 0], nb: [0, 0], fb: [0, 0] }, bob: 0.6 * bump(p, 0.45, 0.55), lean: -5,
    hy: 4, head: { rot: -12 + 3 * Math.sin(TAU * p), curl: 0.45, ear: -28 + 6 * Math.sin(TAU * p * 2), eye: 'open', mouth: 0.2 * st } };
}
// Erschrecken (12): zuckt zusammen, Kopf hoch, Ohren auf, ein Schritt zurück
function startleO(p) {
  const h = bump(p, 0.05, 0.7);
  return { legs: { nf: [4 * h, 4 * h], ff: [4 * h, 0], nb: [0, 0], fb: [0, 0] }, bob: -1 * h, lean: 5 * h, tail: 30 * h,
    head: { rot: 10 * h, trunk: 0.35 * h, ear: -30 * h, eye: 'open' } };
}
// Freude beim Fang (24): wiegt sich, Rüssel schwingt hoch und runter, Augen zugekniffen
function joyO(p) {
  const w = Math.sin(TAU * p * 2);
  return { legs: { nf: [0, 3 * Math.max(0, w)], ff: [0, 3 * Math.max(0, -w)], nb: [0, 0], fb: [0, 0] }, bob: Math.abs(w), lean: 1.5 * w,
    tail: 30 * Math.sin(TAU * p * 4), head: { rot: 5 * Math.sin(TAU * p), trunk: 0.5 + 0.4 * Math.sin(TAU * p * 2), ear: -16 * Math.abs(w), eye: 'happy' } };
}

const F = (fn, extra = {}) => (p) => pose({ ...fn(p), ...extra });
// Weg pro Schritt-Zyklus (für die Bildrate beim Laufen): ein Fuß gleitet in der halben Runde 2·A zurück
const TRAVEL = 4 * WALK_A * SIZE.v, TRAVEL_CALF = TRAVEL * 0.5;
const ANIM = {
  idle: F(idleO), idleBack: F(idleO, { back: true }), walk: F(walkO), walkBack: F(walkO, { back: true }),
  graze: F(grazeO), trumpet: F(trumpetO), defend: F(defendO), startle: F(startleO), joy: F(joyO),
  // das Junge (läuft der Mutter hinterher, plan.md 6d)
  calfIdle: F(idleO, { calf: true }), calfIdleBack: F(idleO, { calf: true, back: true }),
  calfWalk: F(walkO, { calf: true }), calfWalkBack: F(walkO, { calf: true, back: true }), calfJoy: F(joyO, { calf: true }),
};

module.exports = { VARIANTS, VARIANT, LOOK, SIZE, RARE, TRAVEL, TRAVEL_CALF, setLook, pose, head, ...ANIM,
  icon: () => pose({ shadow: false }),
  // Zellen je Bewegung: über alle Bilder und alle Varianten gemessen (tools/measure-svg.cjs, 10. Dezember 2026), 3 Rand.
  // C 8: nur 8 Spalten, sonst wäre der Bogen bei RES 3 breiter als 8192 Pixel (Grenze der Grafikkarte). Ändert sich eine Pose: neu messen.
  CELLS: {
    idle: { CW: 256, CH: 193, FX: 183, FY: 174, C: 8 },
    idleBack: { CW: 232, CH: 195, FX: 73, FY: 176, C: 8 },
    walk: { CW: 259, CH: 196, FX: 185, FY: 177, C: 8 },
    walkBack: { CW: 234, CH: 199, FX: 74, FY: 180, C: 8 },
    graze: { CW: 268, CH: 196, FX: 191, FY: 170, C: 8 },
    trumpet: { CW: 270, CH: 240, FX: 191, FY: 221, C: 8 },
    defend: { CW: 275, CH: 197, FX: 197, FY: 178, C: 8 },
    startle: { CW: 264, CH: 223, FX: 191, FY: 204, C: 8 },
    joy: { CW: 264, CH: 203, FX: 188, FY: 184, C: 8 },
    calfIdle: { CW: 109, CH: 108, FX: 75, FY: 89 },
    calfIdleBack: { CW: 83, CH: 101, FX: 34, FY: 90 },
    calfWalk: { CW: 113, CH: 109, FX: 78, FY: 90 },
    calfWalkBack: { CW: 83, CH: 102, FX: 34, FY: 91 },
    calfJoy: { CW: 113, CH: 104, FX: 77, FY: 93 },
  },
  CELL: { CW: 296, CH: 216, FX: 178, FY: 204 } };
