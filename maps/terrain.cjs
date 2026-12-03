// Höhenstufe: Plateau-Kacheln und Rampen als einzelne Bildteile (Ursprung = Mitte der Kachel am Boden, also ohne Höhe).
// Eine Stufe ist E Weltpixel hoch. Sichtbar sind nur die Wände nach +x (rechts, dunkler) und +y (links, heller),
// genau wie die Klippen an der Küste. Rampen liegen auf der unteren Kachel vor dem Plateau.
// Farben kommen aus der Palette des Kartentyps (P.tops, P.cliffL, P.cliffR); Lava hat eine eigene Zeichnung.
const E = 16;
const mix = (hex, k, to = 255) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
const EDGE = '#3A3430';                                   // Schattenlinie an den hinteren Kanten (dort geht es hinunter)

// Plateau-Kachel: col = Farbe der Fläche (Index in P.tops; wird etwas heller: wirkt erhöht), left/right = Wand vorn
// sichtbar, bx/by = hintere Kante zu -x/-y fällt ab. col === P.lavaTop: Lavasee (glühend, dunkle Kruste)
function highTile(P, col, left, right, bx = 0, by = 0) {
  const lava = col === P.lavaTop;
  const top = lava ? P.tops[col] : mix(P.tops[col], 0.11);
  const lip = mix(P.cliffL, 0.25);
  let s = '';
  if (right) s += `<polygon points="32,${-E} 0,${16 - E} 0,16 32,0" fill="${P.cliffR}"/>`;
  if (left) s += `<polygon points="-32,${-E} 0,${16 - E} 0,16 -32,0" fill="${P.cliffL}"/>`;
  s += `<polygon points="0,${-16 - E} 32,${-E} 0,${16 - E} -32,${-E}" fill="${top}" stroke="${top}" stroke-width="0.8" stroke-linejoin="round"/>`;
  if (lava) {
    s += `<path d="M-14 ${-E - 4} L-6 ${-E - 8} L2 ${-E - 5} L-4 ${-E} Z M6 ${-E + 3} L14 ${-E - 1} L18 ${-E + 3} L10 ${-E + 7} Z M-20 ${-E + 2} L-12 ${-E + 4} L-16 ${-E + 7} Z" fill="#7A2E1F" opacity="0.75"/>`;
    s += `<path d="M-6 ${-E - 11} L0 ${-E - 13} L4 ${-E - 10} Z" fill="#F4D77E"/>`;
  }
  if (bx) s += `<path d="M0 ${-16 - E} L-32 ${-E}" stroke="${EDGE}" stroke-width="1.6" opacity="0.45"/>`;
  if (by) s += `<path d="M0 ${-16 - E} L32 ${-E}" stroke="${EDGE}" stroke-width="1.6" opacity="0.45"/>`;
  if (right) s += `<path d="M32 ${-E} L0 ${16 - E}" stroke="${lip}" stroke-width="1.4" opacity="0.7"/>`;
  if (left) s += `<path d="M-32 ${-E} L0 ${16 - E}" stroke="${lip}" stroke-width="1.4" opacity="0.7"/>`;
  return s;
}
// Glühen über einem Lavasee (wird im Spiel ein- und ausgeblendet)
function lavaGlow() {
  return `<polygon points="0,${-16 - E} 32,${-E} 0,${16 - E} -32,${-E}" fill="#F4D77E" opacity="0.8"/>
    <polygon points="0,${-10 - E} 20,${-E} 0,${10 - E} -20,${-E}" fill="#FFF3C4" opacity="0.6"/>`;
}
// Rampe: glatte, sanfte Schräge. dir 'x' (Plateau bei tx-1) oder 'y' (Plateau bei ty-1); Seitenwand nur außen
function ramp(P, dir, col, side = 1) {
  const base = P.tops[col];
  const top = dir === 'x' ? mix(base, 0.02) : mix(base, 0.07);
  const b = [0, -16 - E], f0 = [0, 16];
  let pts, wall = '';
  if (dir === 'x') {
    pts = [b, [32, 0], f0, [-32, -E]];
    if (side) wall = `<polygon points="-32,${-E} 0,16 -32,0" fill="${P.cliffL}"/>`;
  } else {
    pts = [b, [32, -E], f0, [-32, 0]];
    if (side) wall = `<polygon points="32,${-E} 0,16 32,0" fill="${P.cliffR}"/>`;
  }
  return wall + `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${top}" stroke="${top}" stroke-width="0.8" stroke-linejoin="round"/>`;
}

const CELL = { CW: 68, CH: 52, FX: 34, FY: 34 };
module.exports = { E, highTile, ramp, lavaGlow, CELL, mix };
