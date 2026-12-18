// Objekte für die Endling-Lichtung Madagaskar (Elefantenvogel, plan.md 4.8), flacher, kantiger Stil, Ursprung = Bodenpunkt,
// Licht von oben links: Affenbrotbaum (zwei Formen), Tamarinde (Fruchtbaum, Station 1), Nestmulde (auf der Anhöhe),
// Fußabdruck des Elefantenvogels, sehr hohes Gras (etwa anderthalbmal so hoch wie Ivy, nur Kopf und Hals des Vogels
// schauen heraus).
const { C } = require('./chars.cjs');
const { clump } = require('./tallgrass.cjs');
const f = (n) => n.toFixed(1);
const shadow = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${f(rx * 0.3)}" fill="${C.ink}" opacity="0.16"/>`;

const BARK = { M: '#A88D7A', L: '#C2A893', D: '#8A705F', DD: '#6F584A', ring: '#9A806D' };
const LEAF = { D: '#4E7A3E', M: '#62914A', L: '#7FAA5A', LL: '#9CC071' };
const TAM = { T: '#5E4636', TL: '#7A5C46', pod: '#8A5A34', podL: '#A8744A' };
const SAV = { back: '#9C8A3A', mid: '#B9A44C', front: '#D2BE66', tip: '#E9D892', base: '#7A6A2C' };   // Savannengras, goldgrün

function blob(cx, cy, rx, ry, k, seed, col) {
  let d = '';
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + seed, w = 0.84 + 0.16 * Math.sin(seed * 7 + i * 2.3);
    d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * rx * w)} ${f(cy + Math.sin(a) * ry * w)} `;
  }
  return `<path d="${d}Z" fill="${col}"/>`;
}

// Affenbrotbaum: dicker Flaschenstamm, oben ein flacher Kranz aus kurzen Ästen mit kleinen Laubbüscheln.
// v 0: hoch und schlank (Grandidier), 1: bauchig und kürzer
const BAOBAB = [{ h: 150, w: 22, belly: 1.05, top: 15 }, { h: 118, w: 30, belly: 1.3, top: 17 }];
function baobab(p, v) {
  const { h, w, belly, top } = BAOBAB[v];
  let s = shadow(w * 1.5);
  const bw = w * belly;
  // Stamm: unten breit (Wurzelfuß), bauchig, oben schmaler
  s += `<path d="M${-w - 6} 0 C${-bw} ${-h * 0.2} ${-bw} ${-h * 0.55} ${-top} ${-h} L${top} ${-h} C${bw} ${-h * 0.55} ${bw} ${-h * 0.2} ${w + 6} 0 Z" fill="${BARK.M}"/>`;
  s += `<path d="M${-w - 6} 0 C${-bw} ${-h * 0.2} ${-bw} ${-h * 0.55} ${-top} ${-h} L${-top * 0.2} ${-h} C${-bw * 0.45} ${-h * 0.55} ${-bw * 0.5} ${-h * 0.2} ${-w * 0.35} 0 Z" fill="${BARK.L}"/>`;
  s += `<path d="M${w * 0.45} 0 C${bw * 0.6} ${-h * 0.2} ${bw * 0.6} ${-h * 0.55} ${top * 0.5} ${-h} L${top} ${-h} C${bw} ${-h * 0.55} ${bw} ${-h * 0.2} ${w + 6} 0 Z" fill="${BARK.D}"/>`;
  // Rindenringe
  for (const k of [0.3, 0.5, 0.72]) s += `<path d="M${f(-bw * 0.8)} ${f(-h * k)} Q0 ${f(-h * k + 4)} ${f(bw * 0.8)} ${f(-h * k)}" fill="none" stroke="${BARK.ring}" stroke-width="1.4" opacity="0.6"/>`;
  // Äste: kurz und knorrig, flach ausgebreitet (ab der Marke: Krone, wiegt sich im Spiel)
  s += '<!--crown-->';
  const br = [[-1, -0.25, 34], [-0.5, -0.9, 30], [0.1, -1, 28], [0.6, -0.8, 30], [1, -0.2, 34]];
  for (const [dx, dy, l] of br) {
    const x1 = dx * l, y1 = -h + dy * l * 0.55;
    s += `<path d="M${f(dx * top * 0.6 - 4)} ${-h + 2} L${f(x1 - 2)} ${f(y1)} L${f(x1 + 3)} ${f(y1 - 1)} L${f(dx * top * 0.6 + 4)} ${-h + 2} Z" fill="${BARK.DD}"/>`;
  }
  // Laubbüschel auf den Astenden
  br.forEach(([dx, dy, l], i) => {
    const x1 = dx * l, y1 = -h + dy * l * 0.55 - 6;
    s += blob(x1, y1 + 2, 15, 9, 8, i + v, LEAF.D) + blob(x1 - 2, y1 - 1, 11, 7, 7, i + 0.7, LEAF.M) + blob(x1 - 4, y1 - 3, 6, 4, 6, i + 1.3, LEAF.L);
  });
  return s;
}

// Tamarinde: knorriger kurzer Stamm, breite runde Krone, braune Hülsen hängen unten heraus (hier frisst der Vogel)
function tamarind(p, v = 0) {
  const h = 64, rx = 64, ry = 42, cy = -h - ry * 0.5;
  let s = shadow(48);
  s += `<path d="M-12 0 L-7 -10 L-9 ${-h} L9 ${-h} L7 -10 L12 0 L4 -3 L0 0 L-4 -3 Z" fill="${TAM.T}"/>`;
  s += `<path d="M-12 0 L-7 -10 L-9 ${-h} L-2 ${-h} L-2 -4 L-4 -3 Z" fill="${TAM.TL}"/>`;
  s += `<path d="M-5 ${-h + 8} L-26 ${-h - 12} L-21 ${-h - 15} L-1 ${-h} Z M4 ${-h + 6} L28 ${-h - 10} L24 ${-h - 14} L2 ${-h - 2} Z" fill="${TAM.T}"/>`;
  s += '<!--crown-->';   // ab hier Krone (wiegt sich im Spiel)
  s += blob(0, cy + 6, rx, ry, 13, 1.1 + v, LEAF.D);
  s += blob(-rx * 0.35, cy, rx * 0.62, ry * 0.68, 10, 0.5 + v, LEAF.M);
  s += blob(rx * 0.34, cy - 2, rx * 0.6, ry * 0.64, 10, 1.6 + v, LEAF.M);
  s += blob(-rx * 0.12, cy - ry * 0.42, rx * 0.6, ry * 0.5, 10, 2.4 + v, LEAF.L);
  s += blob(-rx * 0.42, cy - ry * 0.55, rx * 0.26, ry * 0.26, 7, 3.1, LEAF.LL);
  // Hülsen am Kronenrand unten
  for (const [x, y, a] of [[-44, 4, 12], [-24, 14, -8], [6, 16, 10], [30, 10, -14], [48, 0, 8], [-8, 8, 4]]) {
    s += `<g transform="translate(${x} ${cy + ry * 0.5 + y}) rotate(${a})"><path d="M-2 0 C-3 6 -2.5 12 0 16 C2.5 12 3 6 2 0 Z" fill="${TAM.pod}"/><path d="M-2 0 C-3 6 -2.5 12 0 16 L0 0 Z" fill="${TAM.podL}"/></g>`;
  }
  return s;
}

// Nestmulde: flache Mulde im Boden mit einem Ring aus Erde, Zweigen und Federn (das Ei gehört hierher)
function nest() {
  let s = `<ellipse cx="0" cy="0" rx="34" ry="15" fill="#8A5A3C"/>`;
  s += `<ellipse cx="0" cy="1" rx="24" ry="9.5" fill="#6E4430"/><ellipse cx="2" cy="2" rx="16" ry="6" fill="#5C3727"/>`;
  const tw = ['#7A5A3A', '#9A7650', '#5E4430'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, r = 28 + (i % 3) * 2, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.44, l = 7 + (i % 4) * 2, an = a * 57.3 + 90 + (i % 2 ? 25 : -25);
    s += `<path d="M${f(x)} ${f(y)} l${f(Math.cos(an / 57.3) * l)} ${f(Math.sin(an / 57.3) * l * 0.5)}" stroke="${tw[i % 3]}" stroke-width="2" stroke-linecap="round"/>`;
  }
  // zwei dunkle Federn am Rand
  s += `<path d="M24 -6 C30 -10 36 -9 38 -6 C33 -6 29 -4 26 -2 Z M-30 6 C-36 4 -40 7 -40 10 C-36 9 -33 9 -29 9 Z" fill="#3A3634"/>`;
  return s;
}

// Fußabdruck: drei breite Zehen nach vorn, im Gras dunkel eingedrückt. Liegt flach auf dem Boden (Blick nach links)
function print() {
  return `<g fill="#5A4A26" opacity="0.55"><path d="M0 0 L-10 -1.6 L-17 -0.6 L-10 1.2 L-15 4 L-12 5 L-3 1.8 L0 2.4 L4 1.2 Z M-2 -0.6 L-9 -4.6 L-11 -3.6 L-3 0.8 Z"/>
    <ellipse cx="2" cy="0.6" rx="4" ry="2" /></g>`;
}

// sehr hohes Gras: wie die Büschel der anderen Karten, nur dreimal so hoch und goldgrün
const HIGH_H = 100;
const highGrass = (i) => clump(SAV, i, 0, HIGH_H);

const CELLS = {
  baobab: { CW: 120, CH: 200, FX: 60, FY: 186 },
  tamarind: { CW: 150, CH: 156, FX: 75, FY: 138 },
  nest: { CW: 84, CH: 40, FX: 42, FY: 20 },
  print: { CW: 26, CH: 12, FX: 18, FY: 6 },
  highGrass: { CW: 92, CH: 140, FX: 46, FY: 128 },
};
module.exports = { baobab, tamarind, nest, print, highGrass, BAOBAB, CELLS, SAV, HIGH_H };
