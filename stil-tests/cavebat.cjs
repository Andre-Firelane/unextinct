// Fledermäuse in der Bärenhöhle (plan.md 6d.7, neues Konzept: Phase 2): hängen in Trauben unter Felskanten, fliegen als
// Schwarm auf, wenn Ivy ohne Leise-Sohlen darunter durchläuft, und erschrecken das Bärenjunge. Kein eigenes Tier zum Fangen,
// nur Höhlenleben. Klein (Spannweite etwa ein Drittel von Ivys Höhe).
// hang(o): hängt kopfüber, Flügel eingewickelt, Fußpunkt (0,0) = Krallen an der Felskante
// fly(o):  fliegt, von vorn leicht von oben, Mitte (0,0); o.p 0…1 Flügelschlag
// Entwürfe A–D sind nur Einstellungen (VARIANTS), siehe cavebat-varianten.cjs.
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: braunes Fell, dunkle Flughäute, spitze Ohren, kleine Augen',
    fur: '#7A5A44', furD: '#5A4232', wing: '#3E3430', wingL: '#5A4C46', ear: '#4A3C36', earIn: '#8A6A5C', eye: '#1A1412', head: 1, earL: 1, eyeR: 1 },
  B: { label: 'Langohr, niedlich: runder Kopf, sehr große Ohren, große Augen, hellbraun',
    fur: '#A27E5E', furD: '#7E5E44', wing: '#55463E', wingL: '#6E5E54', ear: '#8A6A56', earIn: '#E0A69A', eye: '#1A1412', head: 1.25, earL: 1.9, eyeR: 1.7, round: true },
  C: { label: 'Kantig (wie Säbelzahn, Nashorn): schiefergrau, spitze Flügelfinger, bernsteinfarbene Augen',
    fur: '#5C5A5E', furD: '#444246', wing: '#2E2C32', wingL: '#46444C', ear: '#3A383E', earIn: '#6E6A70', eye: '#F2B34A', head: 1.05, earL: 1.2, eyeR: 1.2, sharp: true, glow: true },
  D: { label: 'Höhlenhell: grau-weißes Fell, dunkle Flügel, leuchtende Augen (sieht man im Dunkeln zuerst)',
    fur: '#C9C4BC', furD: '#A59E94', wing: '#3A3634', wingL: '#55504C', ear: '#8E8780', earIn: '#C8A8A0', eye: '#9FE8F0', head: 1.1, earL: 1.3, eyeR: 1.4, glow: true },
};
const VARIANT = { id: 'A' };   // gewählt (Andre, 16. Dezember 2026): naturnah braun, ohne Leuchtaugen
const V = () => VARIANTS[VARIANT.id];
const P = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ' Z';

// Kopf mit Ohren und Augen, Mitte (0,0); up = -1: kopfüber (Ohren nach unten)
function head(v, up, eyesOnly = false) {
  const h = v.head, e = v.earL, s = up;   // s = 1 aufrecht, -1 kopfüber
  const ear = (dx) => `<path d="${P([[dx * 2.2 * h, -1.5 * s * h], [dx * (3.6 + 1.6 * e) * h, -(5.5 + 4 * e) * s * h], [dx * 5.4 * h, -0.5 * s * h]])}" fill="${v.ear}"/>`
    + `<path d="${P([[dx * 3 * h, -1.6 * s * h], [dx * (3.8 + 1.3 * e) * h, -(4.6 + 3.2 * e) * s * h], [dx * 4.6 * h, -1 * s * h]])}" fill="${v.earIn}"/>`;
  const face = v.round
    ? `<ellipse cx="0" cy="0" rx="${f(4.6 * h)}" ry="${f(4.2 * h)}" fill="${v.fur}"/>`
    : `<path d="${P([[-4.4 * h, -2 * s * h], [0, -3.8 * s * h], [4.4 * h, -2 * s * h], [3.4 * h, 2.6 * s * h], [0, 4.4 * s * h], [-3.4 * h, 2.6 * s * h]])}" fill="${v.fur}"/>`;
  const er = 0.9 * v.eyeR;
  const eyes = [-1.7, 1.7].map((dx) => (v.glow ? `<circle cx="${f(dx * h)}" cy="${f(-0.2 * s * h)}" r="${f(er * 1.9)}" fill="${v.eye}" opacity="0.35"/>` : '')
    + `<circle cx="${f(dx * h)}" cy="${f(-0.2 * s * h)}" r="${f(er)}" fill="${v.eye}"/>` + (v.glow ? '' : `<circle cx="${f(dx * h + 0.35 * er)}" cy="${f(-0.2 * s * h - 0.4 * er)}" r="${f(0.35 * er)}" fill="#FFFFFF"/>`)).join('');
  const snout = `<path d="${P([[-1.2 * h, 1.6 * s * h], [1.2 * h, 1.6 * s * h], [0, 2.8 * s * h]])}" fill="${v.furD}"/>`;
  if (eyesOnly) return v.glow ? eyes : '';
  return ear(-1) + ear(1) + face + snout + eyes;
}

// kopfüber hängend, Flügel eng um den Körper (wie ein Tropfen), o.sway: leichtes Pendeln (Grad)
function hang(o = {}) {
  const v = V(), sw = o.sway || 0;
  if (o.eyesOnly) return `<g transform="rotate(${f(sw)} 0 0)"><g transform="translate(0 ${f(21 + 2.6 * v.head)})">${head(v, -1, true)}</g></g>`;
  const body = v.sharp
    ? P([[-1.2, 0], [1.2, 0], [5.6, 5], [6.2, 13], [4, 19], [0, 21], [-4, 19], [-6.2, 13], [-5.6, 5]])
    : P([[-1.2, 0], [1.2, 0], [4.8, 4], [6.4, 10], [5.8, 16], [3.2, 20], [0, 21], [-3.2, 20], [-5.8, 16], [-6.4, 10], [-4.8, 4]]);
  const fold = P([[-6.2, 6], [-1, 3.5], [0, 19.5], [-4.2, 18.5]]);
  return `<g transform="rotate(${f(sw)} 0 0)">
    <path d="M-1.6 0 L-1 -1.8 M1.6 0 L1 -1.8" stroke="${v.wing}" stroke-width="0.9" stroke-linecap="round"/>
    <path d="${body}" fill="${v.wing}"/>
    <path d="${fold}" fill="${v.wingL}"/>
    <path d="M-0.8 3 L0.8 3 L1.6 12 L0 14.5 L-1.6 12 Z" fill="${v.fur}" opacity="0.9"/>
    <g transform="translate(0 ${f(21 + 2.6 * v.head)})">${head(v, -1)}</g>
  </g>`;
}

// fliegend: o.p Flügelschlag 0…1 (0 oben, 0.5 unten)
function fly(o = {}) {
  const v = V(), p = o.p || 0, k = Math.cos(2 * Math.PI * p);   // 1 Flügel oben, -1 unten
  if (o.eyesOnly) return `<g transform="translate(0 ${f(-3 - 2.4 * v.head)})">${head(v, 1, true)}</g>`;   // nur die Leuchtaugen (über der Dunkelheit)
  const tipY = -9 * k, midY = -3 * k;
  const wing = (s) => {
    const pts = v.sharp
      ? [[s * 3, -1.5], [s * 10, midY - 3], [s * 19, tipY], [s * 15.5, tipY * 0.5 + 4], [s * 12, midY + 4.5], [s * 8.5, 5], [s * 3, 4]]
      : [[s * 3, -1.5], [s * 10, midY - 2.5], [s * 18, tipY], [s * 16, tipY * 0.55 + 3.5], [s * 13, midY + 3], [s * 11, midY + 5.5], [s * 7.5, 4.6], [s * 3, 4]];
    const bones = [[s * 10, midY - 2.5], [s * 18, tipY], [s * 13, midY + 3]];
    return `<path d="${P(pts)}" fill="${v.wing}"/>`
      + bones.map(([x, y]) => `<path d="M${f(s * 3)} 0 L${f(x)} ${f(y)}" stroke="${v.wingL}" stroke-width="0.7"/>`).join('');
  };
  const body = v.round ? `<ellipse cx="0" cy="2" rx="3.6" ry="5.4" fill="${v.fur}"/>` : `<path d="${P([[-3.2, -2], [3.2, -2], [3.6, 4], [1.6, 8], [-1.6, 8], [-3.6, 4]])}" fill="${v.fur}"/>`;
  return wing(-1) + wing(1) + body + `<path d="M-1.4 6.5 L0 9.5 L1.4 6.5" fill="${v.furD}"/>` + `<g transform="translate(0 ${f(-3 - 2.4 * v.head)})">${head(v, 1)}</g>`;
}

// ---- Bewegungen (p 0…1) ----
// Hängen (48, Schleife): pendelt leicht, zieht ab und zu die Flügel enger, ein Ohr zuckt (über leichtes Kippen)
const hangIdle = (p) => {
  const tw = p > 0.62 && p < 0.7 ? Math.sin((p - 0.62) / 0.08 * Math.PI) : 0;
  return `<g transform="scale(${f(1 + 0.04 * tw)} ${f(1 - 0.03 * tw)})">${hang({ sway: 5 * Math.sin(2 * Math.PI * p) + 3 * tw })}</g>`;
};
// Aufschrecken (12, einmal): zittert kurz, lässt los, dreht sich im Fallen um und breitet die Flügel aus (Ende = fly)
const wake = (p) => {
  if (p < 0.3) return hang({ sway: 9 * Math.sin(p * 60) * (1 - p / 0.3 * 0.3) });
  const k = (p - 0.3) / 0.7, e = 1 - (1 - k) * (1 - k);
  return `<g transform="translate(0 ${f(14 + 6 * e)}) rotate(${f(180 * (1 - e))}) scale(${f(0.6 + 0.4 * e)})">${fly({ p: 0.5 + 0.5 * k })}</g>`;
};
// Fliegen (8, Schleife): schneller Flügelschlag, Körper hebt und senkt sich gegenläufig
const flyLoop = (p) => `<g transform="translate(0 ${f(20 + 1.6 * Math.cos(2 * Math.PI * p))})">${fly({ p })}</g>`;
const CELL = { CW: 46, CH: 50, FX: 23, FY: 6 };   // Fußpunkt = Krallen an der Felskante; fliegend Mitte 20 darunter

module.exports = { VARIANTS, VARIANT, hang, fly, hangIdle, wake, flyLoop, CELL };
