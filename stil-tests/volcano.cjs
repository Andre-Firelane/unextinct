// Objekte für den Kartentyp Vulkan (Réunion), im flachen Stil: Lavabrocken, Farn, abgestorbener Baum, Fumarole.
// Ursprung = Bodenpunkt, Licht von oben links.
const { C } = require('./chars.cjs');

const shadow = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${rx * 0.3}" fill="${C.ink}" opacity="0.16"/>`;

// Lavabrocken: kantiger, poröser Basalt (v 0 groß, 1 flach, 2 Gruppe)
function lavaRock(p, v) {
  const D = '#3E3A38', M = '#544E4B', L = '#6B6460';
  const pores = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${D}"/>`).join('');
  if (v === 0) return `${shadow(20)}<path d="M-19 0 L-16 -15 L-5 -24 L9 -21 L18 -9 L17 1 Z" fill="${M}"/>
    <path d="M-16 -15 L-5 -24 L9 -21 L2 -13 L-9 -11 Z" fill="${L}"/><path d="M9 -21 L18 -9 L17 1 L6 1 L2 -13 Z" fill="${D}"/>
    ${pores([[-8, -6, 1.4], [-2, -9, 1], [-11, -3, 0.9], [6, -5, 1.1]])}`;
  if (v === 1) return `${shadow(22)}<path d="M-22 0 L-18 -8 L-4 -12 L12 -10 L21 -4 L20 1 Z" fill="${M}"/>
    <path d="M-18 -8 L-4 -12 L12 -10 L4 -5 L-10 -4 Z" fill="${L}"/><path d="M12 -10 L21 -4 L20 1 L8 1 L4 -5 Z" fill="${D}"/>
    ${pores([[-9, -3, 1.1], [0, -4, 0.9], [7, -3, 1]])}`;
  return `${shadow(22)}<path d="M-20 0 L-17 -10 L-8 -13 L-3 -5 L-6 1 Z" fill="${M}"/><path d="M-17 -10 L-8 -13 L-6 -8 L-14 -7 Z" fill="${L}"/>
    <path d="M-2 1 L0 -14 L9 -18 L18 -10 L17 1 Z" fill="${M}"/><path d="M0 -14 L9 -18 L12 -12 L4 -9 Z" fill="${L}"/><path d="M12 -12 L18 -10 L17 1 L10 1 Z" fill="${D}"/>
    ${pores([[-12, -4, 1], [6, -6, 1.2], [3, -11, 0.8]])}`;
}

// Farn: Wedel strahlen aus der Mitte (v 0 grün, 1 jung/hell)
function fern(p, v) {
  const G = v ? '#7FB08A' : '#4E9A7E', D = v ? '#5E9070' : '#2E7C74';
  const frond = (a, len, col) => {
    let s = `<g transform="rotate(${a})"><path d="M0 0 Q${len * 0.3} ${-len * 0.55} 0 ${-len}" fill="none" stroke="${col}" stroke-width="1.6"/>`;
    for (let i = 1; i <= 5; i++) {
      const t = i / 6, y = -len * t, x = len * 0.3 * Math.sin(Math.PI * t) * 0.9, w = 6 * (1 - t * 0.7);
      s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${(x - w).toFixed(1)} ${(y + 2).toFixed(1)} L${x.toFixed(1)} ${(y - 2).toFixed(1)} Z M${x.toFixed(1)} ${y.toFixed(1)} L${(x + w).toFixed(1)} ${(y + 1).toFixed(1)} L${x.toFixed(1)} ${(y - 2.5).toFixed(1)} Z" fill="${col}"/>`;
    }
    return s + '</g>';
  };
  return `${shadow(16)}${frond(-62, 18, D)}${frond(58, 17, D)}${frond(-28, 22, G)}${frond(24, 21, G)}${frond(-4, 24, G)}`;
}

// abgestorbener Baum: heller, kahler Stamm mit wenigen Ästen (Lava hat ihn umflossen)
function snag() {
  const W = '#CFC6B8', S = '#A89E90';
  return `${shadow(12)}<path d="M-3 0 L-2 -30 L-8 -44 L-6 -45 L0 -34 L1 -50 L3 -50 L3 -36 L10 -46 L12 -45 L4 -30 L3 0 Z" fill="${W}"/>
    <path d="M0 0 L1 -32 L3 -36 L3 0 Z M4 -30 L10 -42 L12 -45 L5 -33 Z" fill="${S}"/>
    <path d="M-2 -18 L-10 -24 L-9 -26 L-1 -21 Z" fill="${W}"/>`;
}

// Fumarole: Spalte im Boden mit gelbem Schwefelrand (der Dampf kommt im Spiel dazu)
function vent() {
  return `<path d="M-14 1 L-8 -2 L-2 0 L4 -3 L12 -1 L15 2 L8 4 L0 3 L-8 5 Z" fill="#E8B84E" opacity="0.85"/>
    <path d="M-10 1 L-4 -1 L2 1 L8 -1 L11 1 L6 2 L-1 2 L-7 3 Z" fill="#2C2624"/>`;
}

// Sonnenfelsen: flache, warme Basaltplatte, auf der sich ein Skink sonnt (Oberseite ROCK_TOP über dem Boden)
const ROCK_TOP = 6;
function baskRock() {
  return `${shadow(26)}<path d="M-26 0 L-22 -5 L-4 -9 L16 -8 L26 -3 L24 1 L2 4 Z" fill="#4A4441"/>
    <path d="M-22 -5 L-4 -9 L16 -8 L26 -3 L20 -1 L0 1 L-18 0 Z" fill="#6E6560"/>
    <path d="M-22 -5 L-4 -9 L6 -8.4 L-6 -5 L-16 -3.6 Z" fill="#857B73"/>`;
}
// Felsspalte: dunkles Loch mit Rand, darin wohnt ein Skink
function crevice() {
  return `<path d="M-11 1 L-8 -3 L0 -4.5 L9 -3 L12 1 L6 3.5 L-4 3.5 Z" fill="#5E5752"/>
    <path d="M-8 0.5 L-5 -2.2 L1 -3 L7 -1.8 L8.5 0.8 L4 2.4 L-3 2.4 Z" fill="#1E1A19"/>
    <path d="M-8 -3 L0 -4.5 L9 -3 L4 -3.2 L-3 -3.4 Z" fill="#7A716A"/>`;
}

const CELLS = {
  lavaRock: { CW: 48, CH: 32, FX: 24, FY: 26 },
  fern: { CW: 52, CH: 34, FX: 26, FY: 28 },
  snag: { CW: 28, CH: 56, FX: 14, FY: 52 },
  vent: { CW: 34, CH: 12, FX: 17, FY: 6 },
  baskRock: { CW: 60, CH: 20, FX: 30, FY: 12 },
  crevice: { CW: 28, CH: 12, FX: 14, FY: 6 },
};
module.exports = { lavaRock, fern, snag, vent, baskRock, crevice, ROCK_TOP, CELLS };
