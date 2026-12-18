// Objekte für den Kartentyp „Hochgras & Kalkplateau“ (Rodrigues), im flachen Stil: Kalkfelsen, Kalkfels mit Höhle,
// Schraubenbaum (Pandanus, mit Stelzwurzeln). Ursprung = Bodenpunkt, Licht von oben links.
const { C } = require('./chars.cjs');

const shadow = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${rx * 0.3}" fill="${C.ink}" opacity="0.16"/>`;
const LIME = { L: '#EDE6D3', M: '#D6CDB5', D: '#B4A98E', DD: '#8F8570', hole: '#3A3430' };

// Kalkfelsen: hell, rundlich-kantig, mit Rillen vom Regen (v 0 groß, 1 flach, 2 Gruppe)
function limeRock(p, v) {
  const { L, M, D } = LIME;
  const groove = (pts) => pts.map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${D}" stroke-width="1.1" stroke-linecap="round"/>`).join('');
  if (v === 0) return `${shadow(20)}<path d="M-19 0 L-18 -13 L-8 -23 L6 -23 L17 -12 L18 0 Z" fill="${M}"/>
    <path d="M-18 -13 L-8 -23 L6 -23 L1 -15 L-10 -12 Z" fill="${L}"/><path d="M6 -23 L17 -12 L18 0 L8 0 L1 -15 Z" fill="${D}"/>
    ${groove([[-12, -10, -11, -3], [-5, -11, -5, -2], [11, -14, 12, -5]])}`;
  if (v === 1) return `${shadow(22)}<path d="M-22 0 L-19 -8 L-6 -12 L12 -11 L21 -5 L20 0 Z" fill="${M}"/>
    <path d="M-19 -8 L-6 -12 L12 -11 L4 -6 L-10 -5 Z" fill="${L}"/><path d="M12 -11 L21 -5 L20 0 L9 0 L4 -6 Z" fill="${D}"/>
    ${groove([[-11, -5, -10, -1], [-1, -6, 0, -1]])}`;
  return `${shadow(22)}<path d="M-21 0 L-18 -10 L-9 -13 L-4 -5 L-6 0 Z" fill="${M}"/><path d="M-18 -10 L-9 -13 L-7 -8 L-15 -7 Z" fill="${L}"/>
    <path d="M-3 0 L-1 -15 L9 -19 L18 -10 L17 0 Z" fill="${M}"/><path d="M-1 -15 L9 -19 L12 -12 L4 -9 Z" fill="${L}"/><path d="M12 -12 L18 -10 L17 0 L10 0 Z" fill="${D}"/>
    ${groove([[2, -8, 3, -2], [-14, -5, -13, -1]])}`;
}

// Kalkfels mit Höhle: breiter Hügel aus Kalkstein, vorn ein dunkler Höhleneingang (später Bau des Erdferkels, Eulen)
function cave() {
  const { L, M, D, DD, hole } = LIME;
  return `${shadow(46)}
    <path d="M-46 0 L-44 -18 L-32 -34 L-12 -42 L10 -41 L30 -33 L44 -18 L46 0 Z" fill="${M}"/>
    <path d="M-44 -18 L-32 -34 L-12 -42 L10 -41 L2 -31 L-20 -26 L-34 -14 Z" fill="${L}"/>
    <path d="M10 -41 L30 -33 L44 -18 L46 0 L26 0 L24 -20 L2 -31 Z" fill="${D}"/>
    <path d="M-17 0 L-16 -13 L-8 -21 L3 -21 L10 -13 L11 0 Z" fill="${DD}"/>
    <path d="M-14 0 L-13 -11 L-7 -18 L2 -18 L8 -11 L8 0 Z" fill="${hole}"/>
    <path d="M-30 -8 L-28 -2 M-36 -20 L-33 -13 M20 -26 L22 -19 M34 -14 L35 -6" stroke="${D}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M-40 -3 L-34 -9 L-30 -3 Z M30 -2 L36 -7 L40 -2 Z" fill="#B48A3E"/>`;
}

// Schraubenbaum (Pandanus): schräger Stamm auf Stelzwurzeln, Schopf aus langen, schmalen Blättern
function pandanus(p, v) {
  const T = '#9C7A55', TD = '#7E6043', G = v ? '#5E9A70' : '#4E8E6A', GL = v ? '#7DB38A' : '#6DA982', GD = '#356E55';
  const lean = v ? -6 : 7;
  let leaves = '';
  const tip = [lean, -58];
  const leaf = (a, len, col) => {
    const r = a * Math.PI / 180, ex = tip[0] + Math.cos(r) * len, ey = tip[1] + Math.sin(r) * len;
    const mx = tip[0] + Math.cos(r) * len * 0.5, my = tip[1] + Math.sin(r) * len * 0.5 - 4;
    const nx = -Math.sin(r) * 2.6, ny = Math.cos(r) * 2.6;
    return `<path d="M${(tip[0] + nx).toFixed(1)} ${(tip[1] + ny).toFixed(1)} L${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} L${ex.toFixed(1)} ${(ey + 6).toFixed(1)} L${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} L${(tip[0] - nx).toFixed(1)} ${(tip[1] - ny).toFixed(1)} Z" fill="${col}"/>`;
  };
  for (const [a, l, c] of [[200, 26, GD], [-20, 27, GD], [235, 24, G], [-55, 24, G], [170, 28, G], [10, 28, G], [-80, 22, GL], [-110, 22, GL], [255, 20, GL], [-90, 18, GL]]) leaves += leaf(a, l, c);
  return `${shadow(18)}
    <path d="M-12 0 L${lean * 0.3 - 2} -16 L${lean * 0.3 + 1} -15 L-9 0 Z M12 0 L${lean * 0.3 + 3} -16 L${lean * 0.3} -14 L9 0 Z M-2 0 L${lean * 0.3 - 1} -15 L${lean * 0.3 + 2} -15 L2 0 Z" fill="${TD}"/>
    <path d="M${lean * 0.3 - 3} -14 L${lean - 3} -58 L${lean + 3} -58 L${lean * 0.3 + 3} -14 Z" fill="${T}"/>
    <path d="M${lean * 0.3 + 1} -14 L${lean + 1} -58 L${lean + 3} -58 L${lean * 0.3 + 3} -14 Z" fill="${TD}"/>
    <!--crown-->${leaves}`;
}

// Sonnenfelsen aus Kalk (flache, warme Platte) und Felsspalte im Kalk: wie auf dem Vulkan, nur hell (Wohnung des Skinks)
function limeBask() {
  const { L, M, D } = LIME;
  return `${shadow(26)}<path d="M-26 0 L-22 -5 L-4 -9 L16 -8 L26 -3 L24 1 L2 4 Z" fill="${D}"/>
    <path d="M-22 -5 L-4 -9 L16 -8 L26 -3 L20 -1 L0 1 L-18 0 Z" fill="${M}"/>
    <path d="M-22 -5 L-4 -9 L6 -8.4 L-6 -5 L-16 -3.6 Z" fill="${L}"/>
    <path d="M-8 -3 L-6 0 M8 -4 L10 -1" stroke="${D}" stroke-width="1" stroke-linecap="round"/>`;
}
function limeCrevice() {
  const { L, D, DD } = LIME;
  return `<path d="M-11 1 L-8 -3 L0 -4.5 L9 -3 L12 1 L6 3.5 L-4 3.5 Z" fill="${D}"/>
    <path d="M-8 0.5 L-5 -2.2 L1 -3 L7 -1.8 L8.5 0.8 L4 2.4 L-3 2.4 Z" fill="#2E2925"/>
    <path d="M-8 -3 L0 -4.5 L9 -3 L4 -3.2 L-3 -3.4 Z" fill="${L}"/><path d="M-11 1 L-4 3.5 L6 3.5 L12 1" fill="none" stroke="${DD}" stroke-width="0.8"/>`;
}
const CELLS = {
  limeRock: { CW: 48, CH: 34, FX: 24, FY: 28 },
  limeBask: { CW: 60, CH: 20, FX: 30, FY: 12 }, limeCrevice: { CW: 28, CH: 12, FX: 14, FY: 6 },
  cave: { CW: 100, CH: 54, FX: 50, FY: 48 },
  pandanus: { CW: 80, CH: 100, FX: 40, FY: 92 },
};
module.exports = { limeRock, cave, pandanus, limeBask, limeCrevice, CELLS, LIME };
