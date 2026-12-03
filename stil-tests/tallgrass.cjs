// Hohes Gras: ein Büschel aus spitzen Halmen (flacher, kantiger Stil, Licht von oben links), Fußpunkt (0,0) in der Mitte.
// Ein Büschel deckt etwa eine Kachel; ein Hochgras-Fleck besteht aus vielen Büscheln. Halme hinten dunkler, vorn heller.
// wind: -1..1 neigt die Spitzen (Rascheln und Wind macht das Spiel mit kleinen Drehungen; hier nur für Standbilder).
// Farben je Kartentyp: grün (Strand, Wald) und strohgelb (Hochgras-Savanne).
const { f } = require('./rig.cjs');

const PAL = {
  green: { back: '#3F8A6C', mid: '#4E9A7E', front: '#6DB38F', tip: '#9ACB9C', base: '#2E6E58' },
  dry: { back: '#B48A3E', mid: '#CDA24E', front: '#E2BE6A', tip: '#F1DA96', base: '#8E6C30' },
};

// fester Zufall je Variante, damit Büschel gleich bleiben
function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// variant 0..3: etwas andere Form; h: Grundhöhe; wind: Neigung
function clump(pal, variant = 0, wind = 0, h = 34) {
  const P = PAL[pal] || pal, r = rng(variant + 3);
  const blades = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, v = r() * 2 - 1;           // Lage im Büschel (Raute wie eine Kachel, etwas kleiner)
    if (Math.abs(u) + Math.abs(v) > 1) { i--; continue; }
    const bx = u * 24, by = v * 9;
    const hh = h * (0.62 + r() * 0.5) * (1 - Math.abs(u) * 0.28);
    const lean = (r() - 0.5) * 14 + u * 6;
    const w = 2.4 + r() * 1.8;
    blades.push({ bx, by, hh, lean, w, k: r() });
  }
  blades.sort((a, b) => a.by - b.by);
  let s = `<ellipse cx="0" cy="1" rx="26" ry="9.5" fill="${P.base}" opacity="0.55"/>`;
  for (const b of blades) {
    const depth = (b.by + 9) / 18;                     // 0 hinten … 1 vorn
    const col = depth < 0.35 ? P.back : depth < 0.7 ? P.mid : P.front;
    const tx = b.bx + b.lean + wind * b.hh * 0.32, ty = b.by - b.hh;
    const bend = b.lean * 0.35 + wind * b.hh * 0.12;   // leicht gebogener Halm: Knick in der Mitte
    const mx = b.bx + bend, my = b.by - b.hh * 0.55;
    s += `<path d="M${f(b.bx - b.w)} ${f(b.by)} L${f(mx - b.w * 0.55)} ${f(my)} L${f(tx)} ${f(ty)} L${f(mx + b.w * 0.45)} ${f(my)} L${f(b.bx + b.w)} ${f(b.by)} Z" fill="${col}"/>`;
    // Lichtkante links oben an einigen vorderen Halmen
    if (depth > 0.55 && b.k < 0.5) s += `<path d="M${f(mx - b.w * 0.55)} ${f(my)} L${f(tx)} ${f(ty)} L${f(mx)} ${f(my + 1)} Z" fill="${P.tip}"/>`;
  }
  return s;
}
// Bodenkachel unter dem Gras (etwas dunkler, damit Flecken auch aus der Ferne lesbar sind) liefert die Karte selbst.

const CELL = { CW: 76, CH: 64, FX: 38, FY: 54 };
module.exports = { clump, PAL, CELL };
