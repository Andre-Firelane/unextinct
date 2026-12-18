// Objekte für den Kartentyp „Ebenholzwald“ (Mauritius), im flachen, kantigen Stil: Ebenholzbaum (fast schwarzer Stamm,
// dichte, dunkle Krone), junger Baum (niedrige Astgabel), Baumstumpf, umgestürzter Stamm. Ursprung = Bodenpunkt,
// Licht von oben links. Stumpf, Stamm und junger Baum sind die „niedrigen Plätze“ des Riesenlemurs.
const { C } = require('./chars.cjs');
const f = (n) => n.toFixed(1);
const shadow = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${f(rx * 0.3)}" fill="${C.ink}" opacity="0.16"/>`;
const WOOD = { T: '#3E3430', TL: '#5A4B42', TD: '#2C2522', cut: '#C9A77A', cutD: '#A8865C', bark: '#6E4E36', barkD: '#5A3F2B' };
const LEAF = { D: '#2F5E45', M: '#3F7354', L: '#558A64', LL: '#6FA27A' };

// kantiger Klecks (Krone) um (cx, cy) mit Radien rx, ry; k Ecken, Unregelmäßigkeit aus dem Index
function blob(cx, cy, rx, ry, k, seed, col) {
  let d = '';
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + seed, w = 0.86 + 0.14 * Math.sin(seed * 7 + i * 2.3);
    d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * rx * w)} ${f(cy + Math.sin(a) * ry * w)} `;
  }
  return `<path d="${d}Z" fill="${col}"/>`;
}

// Ebenholzbaum: v 0 hoch und rund, 1 breit, 2 schmal und höher. Stamm bis zur Krone frei (dort klammert der Lemur).
const EBONY = [{ h: 78, rx: 44, ry: 38 }, { h: 70, rx: 54, ry: 34 }, { h: 88, rx: 38, ry: 42 }];
function ebony(p, v) {
  const { h, rx, ry } = EBONY[v], cy = -h - ry * 0.6;
  let s = shadow(30);
  // Stamm mit Wurzelansätzen und zwei Ästen in die Krone
  s += `<path d="M-11 0 L-6 -8 L-6 ${-h} L6 ${-h} L6 -8 L11 0 L4 -3 L0 0 L-4 -3 Z" fill="${WOOD.T}"/>`;
  s += `<path d="M-11 0 L-6 -8 L-6 ${-h} L-1 ${-h} L-1 -4 L-4 -3 Z" fill="${WOOD.TL}"/>`;
  s += `<path d="M-4 ${-h + 6} L-18 ${-h - 14} L-14 ${-h - 16} L-1 ${-h} Z M3 ${-h + 4} L20 ${-h - 12} L17 ${-h - 15} L2 ${-h - 3} Z" fill="${WOOD.T}"/>`;
  // Krone: dunkle Unterseite, Mitte, Licht oben links (ab der Marke: eigenes Bild, wiegt sich im Spiel)
  s += '<!--crown-->';
  s += blob(0, cy + 4, rx, ry, 11, v * 1.7, LEAF.D);
  s += blob(-rx * 0.38, cy - 2, rx * 0.62, ry * 0.7, 9, v + 0.4, LEAF.M);
  s += blob(rx * 0.34, cy - 4, rx * 0.6, ry * 0.66, 9, v + 1.3, LEAF.M);
  s += blob(-rx * 0.1, cy - ry * 0.42, rx * 0.62, ry * 0.55, 9, v + 2.1, LEAF.L);
  s += blob(-rx * 0.38, cy - ry * 0.55, rx * 0.3, ry * 0.3, 7, v + 3.2, LEAF.LL);
  return s;
}

// Junger Baum: dünner Stamm mit tiefer Astgabel (in ~34 Höhe sitzt der Lemur), kleine Krone
function sapling() {
  let s = shadow(16);
  s += `<path d="M-3 0 L-2.5 -34 L2.5 -34 L3 0 Z" fill="${WOOD.bark}"/><path d="M-3 0 L-2.5 -34 L-0.5 -34 L-0.5 0 Z" fill="${WOOD.barkD}"/>`;
  s += `<path d="M-2 -32 L-16 -58 L-12 -60 L1 -36 Z M1 -33 L15 -62 L19 -59 L3 -31 Z" fill="${WOOD.bark}"/>`;
  s += blob(-15, -66, 14, 11, 8, 0.6, LEAF.M) + blob(16, -70, 15, 12, 8, 1.9, LEAF.M);
  s += blob(-17, -70, 8, 6, 7, 2.4, LEAF.L) + blob(13, -75, 9, 6, 7, 0.2, LEAF.L);
  return s;
}

// Baumstumpf: breit, Schnittfläche mit Jahresringen (oben 16 hoch: dort sitzt der Lemur)
function stump() {
  return `${shadow(20)}<path d="M-17 0 L-14 -4 L-14 -16 L14 -16 L14 -4 L17 0 Z" fill="${WOOD.bark}"/>
    <path d="M-17 0 L-14 -4 L-14 -16 L-6 -16 L-6 0 Z" fill="${WOOD.barkD}"/>
    <ellipse cx="0" cy="-16" rx="14" ry="5" fill="${WOOD.cut}"/>
    <ellipse cx="0" cy="-16" rx="8.5" ry="2.8" fill="none" stroke="${WOOD.cutD}" stroke-width="1"/>
    <ellipse cx="0" cy="-16" rx="3.5" ry="1.2" fill="none" stroke="${WOOD.cutD}" stroke-width="1"/>
    <path d="M9 -10 L12 -7 M-10 -9 L-8 -5" stroke="${WOOD.barkD}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M8 -17 L13 -23 L15 -19 Z" fill="${LEAF.L}"/>`;
}

// Umgestürzter Stamm: liegt schräg (von hinten links nach vorn rechts, wie eine Kachelkante), mit Moos und Astansatz
function log() {
  return `<ellipse cx="0" cy="0" rx="40" ry="10" fill="${C.ink}" opacity="0.16"/>
    <path d="M-38 -3 L29 13 L33 -3 L-34 -19 Z" fill="${WOOD.bark}"/>
    <path d="M-34 -19 L33 -3 L32 1 L-35 -14 Z" fill="#8A6A4C"/>
    <path d="M-38 -3 L29 13 L30 8 L-37 -8 Z" fill="${WOOD.barkD}"/>
    <ellipse cx="31" cy="5" rx="6" ry="8.5" fill="${WOOD.cut}"/><ellipse cx="31" cy="5" rx="3" ry="4.2" fill="none" stroke="${WOOD.cutD}" stroke-width="0.9"/>
    <path d="M-22 -17 L-8 -14 L-10 -19 L-20 -20 Z M6 -10 L15 -8 L14 -12 Z" fill="${LEAF.L}"/>
    <path d="M-8 -15 L-14 -29 L-11 -30 L-5 -15 Z" fill="${WOOD.bark}"/>`;
}

const CELLS = {
  ebony: { CW: 130, CH: 190, FX: 65, FY: 176 },
  sapling: { CW: 64, CH: 96, FX: 32, FY: 88 },
  stump: { CW: 44, CH: 36, FX: 22, FY: 28 },
  log: { CW: 90, CH: 44, FX: 45, FY: 28 },
};
// Sitzhöhe der niedrigen Plätze (Weltpixel über dem Boden, dort sitzt der Lemur)
const SEAT = { stump: 16, log: 15, sapling: 34 };
module.exports = { ebony, sapling, stump, log, EBONY, SEAT, CELLS, LEAF, WOOD };
