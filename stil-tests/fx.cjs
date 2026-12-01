// Effekte und Aufzug für die Fang-Szene, im selben flachen Stil.
const { C } = require('./chars.cjs');
const { TAU, f } = require('./rig.cjs');

const SOUND_BLUE = '#4C5D72';   // Ruf des Dodos (seine Farbe)
const SOUND_TEAL = '#2E7C74';   // Ruf-Rekorder (ihre Farbe)
const LIGHT_TEAL = '#8FD3CC';

// Schallbögen, die nach links wandern (Quelle bei 0,0): drei Bögen, versetzt
function arcsOf(col) {
  return (p) => {
    let s = '';
    for (let i = 0; i < 3; i++) {
      const t = (p + i / 3) % 1;
      const x = -6 - 34 * t, r = 5 + 7 * t, op = Math.min(1, 3 * (1 - t)) * Math.min(1, t * 6);
      s += `<path d="M${f(x + r * 0.45)} ${f(-r)} Q${f(x - r * 0.55)} 0 ${f(x + r * 0.45)} ${f(r)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" opacity="${f(op)}"/>`;
    }
    return s;
  };
}
// Wellen aus der Antenne: flache Ringe, die sich ausbreiten
function rings(p) {
  let s = '';
  for (let i = 0; i < 2; i++) {
    const t = (p + i / 2) % 1, r = 3 + 20 * t, op = (1 - t) * Math.min(1, t * 5);
    s += `<ellipse cx="0" cy="0" rx="${f(r)}" ry="${f(r * 0.62)}" fill="none" stroke="${SOUND_TEAL}" stroke-width="2" opacity="${f(op)}"/>`;
  }
  return s;
}
// Note in Sprechblase: springt auf, schwebt, verblasst (einmal)
function noteOf(col, double) {
  return (p) => {
    const pop = p < 0.2 ? 1.25 * Math.sin(Math.PI / 2 * p / 0.2) : p < 0.3 ? 1.25 - 0.25 * (p - 0.2) / 0.1 : 1;
    const y = -10 * p, op = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1;
    const glyph = double
      ? `<path d="M-3.6 3 L-3.6 -5 L3.6 -6.6 L3.6 1.6" fill="none" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-3.6 -5 L3.6 -6.6 L3.6 -4.6 L-3.6 -3 Z" fill="${col}"/><ellipse cx="-5" cy="3.2" rx="2.1" ry="1.6" fill="${col}"/><ellipse cx="2.2" cy="1.8" rx="2.1" ry="1.6" fill="${col}"/>`
      : `<path d="M1.2 2.6 L1.2 -6 Q4 -5 4.4 -2.4" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="-0.6" cy="2.8" rx="2.3" ry="1.8" fill="${col}"/>`;
    return `<g transform="translate(0 ${f(y)}) scale(${f(pop)})" opacity="${f(op)}">
      <path d="M-3 9 L0 13.5 L3 9 Z" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="10.5" fill="${C.cream}"/>${glyph}</g>`;
  };
}
// Fortschrittsring beim Aufnehmen (0..1 über die Bilder)
function progress(p) {
  const r = 7, a0 = -Math.PI / 2, a1 = a0 + TAU * Math.min(p, 0.999);
  const large = p > 0.5 ? 1 : 0;
  const x1 = r * Math.cos(a1), y1 = r * Math.sin(a1);
  const arc = p > 0.01 ? `<path d="M0 ${-r} A${r} ${r} 0 ${large} 1 ${f(x1)} ${f(y1)}" fill="none" stroke="${SOUND_TEAL}" stroke-width="3" stroke-linecap="round"/>` : '';
  return `<circle cx="0" cy="0" r="${r}" fill="none" stroke="${C.cream}" stroke-width="3.6" opacity="0.95"/>${arc}
    <circle cx="0" cy="0" r="2.2" fill="${SOUND_BLUE}"/>`;
}

// ---- Aufzug: Holzplattform an vier Seilen. Ursprung = Mitte der Plattform-Oberseite ----
const W = 66, H = 33, T = 6, RAIL = 13, ROPE_TOP = -420;
const WOOD = '#C99256', WOOD_L = '#DDAA6C', WOOD_D = '#A06A36', WOOD_DD = '#8A5A2E', ROPE = '#E3D6BC';
const pt = { b: [0, -H], r: [W, 0], f: [0, H], l: [-W, 0] };
const rope = (c) => `<path d="M${c[0]} ${c[1] - RAIL} L${f(c[0] * 0.55)} ${ROPE_TOP}" stroke="${ROPE}" stroke-width="1.6"/>`;
const post = (c, col) => `<rect x="${c[0] - 1.6}" y="${c[1] - RAIL}" width="3.2" height="${RAIL}" fill="${col}"/>`;
function liftBack() {
  let planks = '';
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const a = [pt.l[0] + (pt.b[0] - pt.l[0]) * t, pt.l[1] + (pt.b[1] - pt.l[1]) * t];
    const b = [pt.f[0] + (pt.r[0] - pt.f[0]) * t, pt.f[1] + (pt.r[1] - pt.f[1]) * t];
    planks += `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" stroke="${WOOD_D}" stroke-width="0.9" opacity="0.55"/>`;
  }
  return `
  ${rope(pt.b)}${rope(pt.l)}${rope(pt.r)}
  <path d="M${pt.r[0]} 0 L0 ${H} L0 ${H + T} L${pt.r[0]} ${T} Z" fill="${WOOD_DD}"/>
  <path d="M${pt.l[0]} 0 L0 ${H} L0 ${H + T} L${pt.l[0]} ${T} Z" fill="${WOOD_D}"/>
  <path d="M0 ${-H} L${W} 0 L0 ${H} L${-W} 0 Z" fill="${WOOD}"/>
  <path d="M0 ${-H} L${W} 0 L${W * 0.86} 0.9 L0 ${-H + 1.6} L${-W * 0.86} 0.9 L${-W} 0 Z" fill="${WOOD_L}"/>
  ${planks}
  ${post(pt.l, WOOD_D)}${post(pt.b, WOOD_DD)}${post(pt.r, WOOD_DD)}
  <path d="M${pt.l[0]} ${-RAIL} L0 ${-H - RAIL} L${W} ${-RAIL}" fill="none" stroke="${WOOD_D}" stroke-width="2.4" stroke-linejoin="round"/>`;
}
function liftFront() {
  return `
  ${rope(pt.f)}
  ${post(pt.f, WOOD_D)}
  <path d="M${pt.l[0]} ${-RAIL} L0 ${H - RAIL} L${W} ${-RAIL}" fill="none" stroke="${WOOD_D}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M${pt.l[0]} ${-RAIL * 0.5} L0 ${H - RAIL * 0.5} L${W} ${-RAIL * 0.5}" fill="none" stroke="${WOOD_D}" stroke-width="1.4" opacity="0.8"/>`;
}
function liftShadow() {
  return `<path d="M0 ${-H} L${W} 0 L0 ${H} L${-W} 0 Z" fill="${C.ink}" opacity="0.18"/>`;
}

const fx = {
  arcsBlue: arcsOf(SOUND_BLUE), arcsTeal: arcsOf(SOUND_TEAL), rings,
  noteBlue: noteOf(SOUND_BLUE, false), noteTeal: noteOf(SOUND_TEAL, true),
  progress, liftBack, liftFront, liftShadow,
};
const CELLS = {
  arcsBlue: { CW: 60, CH: 40, FX: 52, FY: 20 }, arcsTeal: { CW: 60, CH: 40, FX: 52, FY: 20 },
  rings: { CW: 56, CH: 36, FX: 28, FY: 18 },
  noteBlue: { CW: 34, CH: 50, FX: 17, FY: 32 }, noteTeal: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progress: { CW: 24, CH: 24, FX: 12, FY: 12 },
  liftBack: { CW: 150, CH: 480, FX: 75, FY: 445 }, liftFront: { CW: 150, CH: 480, FX: 75, FY: 445 },
  liftShadow: { CW: 150, CH: 72, FX: 75, FY: 36 },
};
module.exports = { ...fx, CELLS, CELL: CELLS.rings };
