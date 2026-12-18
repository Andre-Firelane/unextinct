// Objekte für den Kartentyp „Fluss & Mangrove“ (Mauritius), im flachen, kantigen Stil: Mangrove mit Stelzwurzeln
// (Bögen aus dem Boden, kurzer Stamm, breite, flache Krone). Ursprung = Bodenpunkt, Licht von oben links.
// v 0 breit und niedrig, 1 höher und schmaler.
const { C } = require('./chars.cjs');
const f = (n) => n.toFixed(1);
const shadow = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${f(rx * 0.3)}" fill="${C.ink}" opacity="0.16"/>`;
const ROOT = { D: '#5B4A3A', M: '#74604B', L: '#8E7A60' };
const LEAF = { D: '#2E6248', M: '#3D7A57', L: '#57936A', LL: '#78AE7F' };

function blob(cx, cy, rx, ry, k, seed, col) {
  let d = '';
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + seed, w = 0.86 + 0.14 * Math.sin(seed * 7 + i * 2.3);
    d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * rx * w)} ${f(cy + Math.sin(a) * ry * w)} `;
  }
  return `<path d="${d}Z" fill="${col}"/>`;
}

const MANGROVE = [{ h: 46, rx: 50, ry: 24 }, { h: 58, rx: 40, ry: 28 }];
function mangrove(p, v) {
  const { h, rx, ry } = MANGROVE[v], top = -h * 0.42;     // dort teilen sich die Wurzeln
  let s = shadow(34);
  // Stelzwurzeln: kantige Bögen vom Stamm schräg nach unten, hinten dunkler, vorn heller
  const roots = [[-30, 2, ROOT.D], [26, -3, ROOT.D], [-18, 5, ROOT.M], [16, 6, ROOT.M], [-6, 7, ROOT.L], [30, 4, ROOT.M]];
  for (const [ex, ey, col] of roots) {
    const mx = ex * 0.55, my = top - 6 + Math.abs(ex) * 0.05;
    s += `<path d="M-2 ${f(top)} L${f(mx)} ${f(my)} L${f(ex)} ${f(ey)} L${f(ex + (ex < 0 ? 3 : -3))} ${f(ey)} L${f(mx + (ex < 0 ? 2 : -2))} ${f(my + 3)} L2 ${f(top + 3)} Z" fill="${col}"/>`;
  }
  // Stamm
  s += `<path d="M-4 ${f(top + 2)} L-3 ${-h} L4 ${-h} L5 ${f(top + 2)} Z" fill="${ROOT.M}"/><path d="M-4 ${f(top + 2)} L-3 ${-h} L0 ${-h} L0 ${f(top + 2)} Z" fill="${ROOT.L}"/>`;
  // Krone: breit und flach (ab der Marke: eigenes Bild, wiegt sich im Spiel)
  s += '<!--crown-->';
  const cy = -h - ry * 0.45;
  s += blob(0, cy + 3, rx, ry, 12, v * 1.3 + 0.2, LEAF.D);
  s += blob(-rx * 0.4, cy - 1, rx * 0.6, ry * 0.7, 9, v + 0.7, LEAF.M);
  s += blob(rx * 0.38, cy - 2, rx * 0.58, ry * 0.68, 9, v + 1.6, LEAF.M);
  s += blob(-rx * 0.12, cy - ry * 0.4, rx * 0.6, ry * 0.5, 9, v + 2.4, LEAF.L);
  s += blob(-rx * 0.42, cy - ry * 0.5, rx * 0.28, ry * 0.28, 7, v + 3.1, LEAF.LL);
  return s;
}

// Quelle: Felsspalt am Fuß einer Plateauwand, aus dem der Fluss kommt. Ursprung = Mitte der Wandunterkante.
// Gezeichnet für die rechte Wand (+x, die Wand fällt nach links unten ab); für die linke Wand spiegelt das Spiel.
// Dunkler Spalt in der Wand, Wasserzunge, die herausläuft, Brocken links und rechts davor, einer oben auf der Kante.
const STONE = { L: '#BBAB8C', M: '#9E8C6C', D: '#7B6B51', DD: '#5C5040', cave: '#2E2A26', water: '#7CC7BC', foam: '#E8F6F0' };
function boulder(cx, cy, r, seed) {
  const k = 7, pts = [];
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + seed, w = 0.8 + 0.2 * Math.sin(seed * 5 + i * 2.1);
    pts.push([cx + Math.cos(a) * r * w, cy + Math.sin(a) * r * 0.75 * w]);
  }
  const P = (l) => l.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
  // Körper, Schattenseite rechts unten, Lichtfläche links oben
  let s = `<ellipse cx="${f(cx + 2)}" cy="${f(cy + r * 0.55)}" rx="${f(r * 1.05)}" ry="${f(r * 0.3)}" fill="${C.ink}" opacity="0.18"/>`;
  s += `<polygon points="${P(pts)}" fill="${STONE.M}"/>`;
  s += `<polygon points="${P(pts.slice(0, 4).map(([x, y]) => [x + (cx - x) * 0.05, y + (cy - y) * 0.05]).concat([[cx, cy]]))}" fill="${STONE.D}"/>`;
  s += `<polygon points="${P(pts.slice(3, 7).map(([x, y]) => [x + (cx - x) * 0.25, y + (cy - y) * 0.25]).concat([[cx - r * 0.1, cy - r * 0.1]]))}" fill="${STONE.L}"/>`;
  return s;
}
function spring() {
  // Wand: Unterkante läuft durch (0,0) mit Richtung (-32,16); 16 hoch
  const E = 16, u = [-0.894, 0.447], at = (t, h) => [t * u[0], t * u[1] - h];
  const P = (l) => l.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
  let s = '';
  // Spalt (Höhle) in der Wand
  s += `<polygon points="${P([at(-8, 0), at(-6, 11), at(-1, E - 1), at(4, 12), at(8, 0)])}" fill="${STONE.cave}"/>`;
  s += `<polygon points="${P([at(-8, 0), at(-6, 11), at(-4, 12), at(-5, 0)])}" fill="${STONE.DD}"/>`;
  // Wasserzunge: aus dem Spalt nach vorn (rechts unten) ins Flussbett, mit Schaumkanten
  s += `<polygon points="${P([at(-7, 0.5), at(7, 0.5), [12, 13], [-2, 18]])}" fill="${STONE.water}"/>`;
  s += `<path d="M${P([at(-5, 0.5)])} L${f(2)} ${f(14)} M${P([at(0, 0.5)])} L${f(7)} ${f(12)} M${P([at(5, 0.5)])} L${f(10)} ${f(9)}" stroke="${STONE.foam}" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>`;
  // Brocken: links und rechts vor der Wand, einer auf der Kante oben
  s += boulder(-1, -E - 6, 9, 2.6);
  s += boulder(19, -7, 12, 0.4);
  s += boulder(-16, 1, 11, 1.7);
  s += boulder(25, 7, 8, 3.3);
  s += boulder(-22, 13, 7, 4.1);
  return s;
}

const CELLS = { mangrove: { CW: 120, CH: 120, FX: 60, FY: 104 }, spring: { CW: 80, CH: 66, FX: 40, FY: 40 } };
module.exports = { mangrove, MANGROVE, spring, CELLS };
