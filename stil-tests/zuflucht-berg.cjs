// Stil-Test: Zuflucht als geheimer Forschungskomplex im Berg.
// Bild 1 (zuflucht-berg-hoehle):   vorne die dunkle Höhle mit Sci-Fi-Einrichtung, hier ist Prof. Noah.
// Bild 2 (zuflucht-berg-werkstatt): große Werkstatt mit Labor, nur ein Ausschnitt; am Eingang der Q-Typ.
// Bild 3 (zuflucht-berg-balkon):   Felsvorsprung mit Ablegestelle, unten das verwachsene Tal der Habitate.
// Bild 4 (zuflucht-berg-korridor): Aufenthaltsbereich im Glaskorridor unten im Tal, Blick ins Gehege.
// Bild 5 (zuflucht-berg-habitat):  Beobachtungshöhle, hinter der Glasscheibe ein Habitat halb in der Höhle.
// Aufruf: node zuflucht-berg.cjs
const fs = require('fs');
const path = require('path');
const chars = require('./chars.cjs');
const { DEFS, shadow, dodoFront, dodoBack, girl } = chars;
const { palm } = require('./scene.cjs');

const P = (tx, ty, z = 0) => [(tx - ty) * 32, (tx + ty) * 16 - z];
const pts = (a) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const line = (a, b, col, w = 1, extra = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}"${extra}/>`;
const isoCircle = (cx, cy, r, z = 0, n = 32, ry = r) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2; return P(cx + r * Math.cos(t), cy + ry * Math.sin(t), z);
});
const box = (x0, y0, w, d, z0, h, top, left, right) =>
  poly([P(x0, y0 + d, z0), P(x0 + w, y0 + d, z0), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], left) +
  poly([P(x0 + w, y0 + d, z0), P(x0 + w, y0, z0), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h)], right) +
  (top ? poly([P(x0, y0, z0 + h), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], top) : '');

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const C = {
  ink: '#2C3A44', cream: '#F7EEDC', coral: '#E9876D', coralD: '#C96B53', ochre: '#E8B84E', ochreD: '#C89436', teal: '#3E9E9A', tealD: '#2E7C74',
  moss: '#6E9A5E', mossL: '#86B272', leaf: '#4E8F5E', leafL: '#6AA873', leafD: '#3B7350', trunk: '#8C6440', trunkD: '#6F4E31',
  glass: '#8FD3CC', glassD: '#63B6B0', glassL: '#C4ECE6', glow: '#B8F3EA', screen: '#7FE0D6', screenD: '#4FBFB4',
  metal: '#5D6F7A', metalD: '#4A5A64', metalL: '#7E909A', steel: '#3A4650', steelD: '#2C363E', steelL: '#4C5A66',
  water: '#56B2A9', waterD: '#3A968F', foam: '#BFE3D6',
  warm: '#FFD99A', warmD: '#E8B866',
};
// Felstöne: Höhle (dunkel), Werkstatt (mittel), Klippe außen (hell, warm)
const ROCK = {
  cave: { base: '#45413B', alt: '#4E4A43', ledge: '#625C53', crack: '#2D2A26', cut: '#24221F', floor: '#3A3732', floorL: '#433F39' },
  work: { base: '#6E685E', alt: '#776F64', ledge: '#8A8275', crack: '#4E4943', cut: '#2E2B27', floor: '#B9B2A4', floorL: '#C6C0B3' },
  cliff: { base: '#8E8676', alt: '#857D6E', ledge: '#ABA393', crack: '#635C51', cut: '#4A463F' },
};

// ---- Fels: Gesteinsschichten mit heller Oberkante, ein paar Risse, Moos auf den Kanten ----
// at(u, z) gibt den Bildpunkt auf der Wand. Schichten laufen leicht schräg, jede Schicht ein Ton.
const strata = (at, u0, u1, z0, z1, T, o = {}) => {
  const n = Math.max(2, Math.round((u1 - u0) / 1.3));
  const us = Array.from({ length: n + 1 }, (_, i) => u0 + (u1 - u0) * i / n);
  const tilt = (rnd() - 0.5) * 6;
  let prev = us.map(() => z0), out = '', z = z0, k = 0;
  while (z < z1 - 1) {
    z += (o.band || 38) + rnd() * (o.band || 38);
    const done = z >= z1 - 12;
    const cur = us.map((u, i) => done ? z1 : Math.min(z1, z + (i - n / 2) * tilt * 0.3 + (rnd() - 0.5) * 14));
    const band = [...us.map((u, i) => at(u, prev[i])), ...us.map((u, i) => at(u, cur[i])).reverse()];
    out += poly(band, k % 2 ? T.alt : T.base);
    if (!done) {
      // helle Kante oben auf der Schicht darunter (Licht von oben)
      const strip = [...us.map((u, i) => at(u, cur[i])), ...us.map((u, i) => at(u, cur[i] - 4)).reverse()];
      out += poly(strip, T.ledge);
      if (o.moss) for (let i = 0; i < n; i++) if (rnd() < o.moss) {
        const a = at(us[i], cur[i]), b = at(us[i + 1], cur[i + 1]);
        out += `<path d="M${a[0]} ${a[1]} L${(a[0] * 2 + b[0]) / 3} ${(a[1] * 2 + b[1]) / 3 - 5} L${(a[0] + b[0] * 2) / 3} ${(a[1] + b[1] * 2) / 3 - 3} L${b[0]} ${b[1]} L${b[0]} ${b[1] + 3} L${a[0]} ${a[1] + 3} Z" fill="${rnd() < 0.5 ? C.moss : C.mossL}"/>`;
        if (rnd() < 0.4) { const len = 14 + rnd() * 40; out += `<path d="M${a[0] + 6} ${a[1]} L${a[0] + 7} ${a[1] + len}" stroke="${C.leafD}" stroke-width="1.6"/>` + Array.from({ length: Math.floor(len / 8) }, (_, j) => `<circle cx="${a[0] + 6 + (j % 2 ? 3 : -2)}" cy="${a[1] + 5 + j * 8}" r="3" fill="${j % 2 ? C.leafL : C.leaf}"/>`).join(''); }
      }
    }
    prev = cur; k++;
  }
  // Risse
  for (let c = 0; c < (o.cracks ?? Math.round((u1 - u0) / 3)); c++) {
    const u = u0 + 0.5 + rnd() * (u1 - u0 - 1), zt = z0 + (z1 - z0) * (0.3 + rnd() * 0.6), len = 50 + rnd() * 90;
    // nie unter die Wand (Andre, 21. Dezember 2026: ein Riss ragte in den Weg)
    const a = at(u, zt), b = at(u + 0.15, Math.max(z0, zt - len * 0.5)), c2 = at(u - 0.05, Math.max(z0, zt - len));
    out += `<path d="M${a[0]} ${a[1]} L${b[0] + 2} ${b[1]} L${c2[0]} ${c2[1]} L${b[0] - 1} ${b[1] + 2} Z" fill="${T.crack}"/>`;
  }
  return out;
};
// Tropfsteine an der oberen Schnittkante einer Wand
const stalactites = (at, u0, u1, z, T) => {
  let o = '';
  for (let u = u0 + 0.3; u < u1; u += 0.5 + rnd() * 0.9) {
    const w = 0.12 + rnd() * 0.2, len = 18 + rnd() * 50;
    const a = at(u - w, z), b = at(u + w, z), t = at(u + w * 0.2, z - len);
    o += poly([a, b, t], rnd() < 0.5 ? T.base : T.alt) + poly([a, at(u, z), t], T.ledge, ' opacity="0.5"');
  }
  return o;
};
const stalagmite = (T, s = 1) => `<g transform="scale(${s})">${shadow(14)}<path d="M-12 0 L-4 -34 L-1 -46 L3 -30 L12 0 Z" fill="${T.base}"/><path d="M-12 0 L-4 -34 L-1 -46 L-2 0 Z" fill="${T.ledge}"/></g>`;

// ---- Pflanzen ----
const LEAVES = [[C.leaf, C.leafL, C.leafD], ['#5B9A55', '#78B46A', '#457A45'], ['#3F7F5A', '#58996C', '#2F6448'], ['#6A9A4A', '#86B25E', '#527A3A']];
const tree = (s = 1, v = 0) => { const [m, l, d] = LEAVES[v % LEAVES.length]; return `<g transform="scale(${s})">${shadow(30)}
  <path d="M-4 0 L-3 -38 L3 -38 L4 0 Z" fill="${C.trunk}"/><path d="M0 0 L0 -38 L3 -38 L4 0 Z" fill="${C.trunkD}"/>
  <path d="M-34 -48 L-22 -78 L0 -92 L24 -80 L34 -52 L22 -32 L-20 -30 Z" fill="${m}"/>
  <path d="M-34 -48 L-22 -78 L0 -92 L-4 -66 L-18 -50 Z" fill="${l}"/>
  <path d="M34 -52 L22 -32 L-2 -34 L12 -52 Z" fill="${d}"/></g>`; };
const broad = (s = 1, v = 1) => { const [m, l, d] = LEAVES[v % LEAVES.length]; return `<g transform="scale(${s})">${shadow(40)}
  <path d="M-5 0 L-4 -30 L4 -30 L5 0 Z" fill="${C.trunkD}"/>
  <path d="M-52 -40 L-36 -66 L-6 -74 L22 -72 L50 -54 L46 -36 L14 -26 L-30 -26 Z" fill="${m}"/>
  <path d="M-52 -40 L-36 -66 L-6 -74 L-12 -54 L-34 -40 Z" fill="${l}"/>
  <path d="M50 -54 L46 -36 L14 -26 L22 -44 Z" fill="${d}"/></g>`; };
const fern = (s = 1) => `<g transform="scale(${s})">
  <path d="M0 0 L-22 -10 L-8 -4 Z M0 0 L-16 -22 L-4 -6 Z M0 0 L2 -26 L4 -4 Z M0 0 L18 -20 L5 -5 Z M0 0 L24 -8 L7 -2 Z" fill="${C.leaf}"/>
  <path d="M0 0 L-16 -22 L-4 -6 Z M0 0 L2 -26 L4 -4 Z" fill="${C.leafL}"/></g>`;
const bigFern = (s = 1) => `<g transform="scale(${s})">${shadow(20)}
  <path d="M0 0 C-14 -12 -30 -16 -42 -10 C-28 -10 -14 -4 0 0 Z M0 0 C-10 -22 -22 -36 -30 -40 C-22 -26 -12 -12 0 0 Z M0 0 C0 -24 4 -40 10 -46 C8 -30 4 -14 0 0 Z M0 0 C12 -18 28 -28 38 -28 C26 -20 14 -10 0 0 Z M0 0 C16 -6 32 -4 42 4 C28 0 14 0 0 0 Z" fill="#4A8A50"/>
  <path d="M0 0 C-10 -22 -22 -36 -30 -40 C-22 -26 -12 -12 0 0 Z M0 0 C0 -24 4 -40 10 -46 C8 -30 4 -14 0 0 Z" fill="#66A666"/></g>`;
const shrub = (s = 1, v = 0) => { const [m, l] = LEAVES[v % LEAVES.length]; return `<g transform="scale(${s})">${shadow(18)}
  <path d="M-18 0 L-16 -14 L-4 -22 L10 -20 L18 -8 L16 0 Z" fill="${m}"/><path d="M-16 -14 L-4 -22 L-2 -12 L-12 -6 Z" fill="${l}"/></g>`; };
const bigPlant = (s = 1, pot = '#4A5A64', potD = '#3A4650') => `<g transform="scale(${s})">${shadow(20)}
  <path d="M-14 0 L-16 -16 L16 -16 L14 0 Z" fill="${pot}"/><path d="M2 0 L2 -16 L16 -16 L14 0 Z" fill="${potD}"/>
  <path d="M0 -16 C-10 -40 -34 -50 -40 -44 C-30 -40 -16 -30 -2 -16 Z" fill="${C.leaf}"/>
  <path d="M0 -16 C6 -46 26 -60 34 -54 C24 -46 12 -32 2 -16 Z" fill="${C.leafL}"/>
  <path d="M0 -16 C-4 -50 -2 -70 6 -74 C4 -58 4 -36 2 -16 Z" fill="${C.leaf}"/>
  <path d="M0 -16 C12 -30 34 -30 40 -22 C28 -22 14 -18 2 -16 Z" fill="${C.leafD}"/></g>`;
const mossPatch = (w = 30) => `<path d="M${-w / 2} 0 L${-w / 3} -4 L0 -6 L${w / 3} -3 L${w / 2} 0 Z" fill="${C.moss}"/><path d="M${-w / 3} -4 L0 -6 L-2 -2 Z" fill="${C.mossL}"/>`;

// Glaskuppel aus Facetten (durchsichtig)
const dome = (cx, cy, z, R, H, inner = '') => {
  const NL = 16, NR = 4;
  const pt = (i, j) => { const t = (i / NL) * Math.PI * 2, a = (j / NR) * Math.PI / 2;
    return { p: P(cx + R * Math.cos(a) * Math.cos(t), cy + R * Math.cos(a) * Math.sin(t), z + H * Math.sin(a)),
      n: [Math.cos(a) * Math.cos(t), Math.cos(a) * Math.sin(t), Math.sin(a)] }; };
  let o = poly(isoCircle(cx, cy, R, z, 40), '#4F7E4C') + inner;
  for (let j = 0; j < NR; j++) for (let i = 0; i < NL; i++) {
    const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], a = q.map(v => v.p);
    let area = 0; for (let k = 0; k < 4; k++) { const [x1, y1] = a[k], [x2, y2] = a[(k + 1) % 4]; area += x1 * y2 - x2 * y1; }
    if (area >= 0) continue;
    const n = q.reduce((s, v) => [s[0] + v.n[0], s[1] + v.n[1], s[2] + v.n[2]], [0, 0, 0]);
    const lit = n[1] * 0.5 - n[0] * 0.25 + n[2] * 0.8;
    o += poly(a, lit > 2.2 ? C.glassL : C.glass, ` fill-opacity="${lit > 2.2 ? 0.5 : 0.28}" stroke="${C.metal}" stroke-width="1.4" stroke-linejoin="round"`);
  }
  return o + poly(isoCircle(cx, cy, R, z, 40), 'none', ` stroke="${C.metalD}" stroke-width="2.4"`);
};
// Glaskorridor, Ranken auf dem Dach
const corridor = (x0, y0, w, d, z, h = 34) => {
  let o = box(x0, y0, w, d, z, 5, C.metalL, C.metal, C.metalD);
  const z1 = z + 5, z2 = z + 5 + h;
  o += poly([P(x0, y0 + d, z1), P(x0 + w, y0 + d, z1), P(x0 + w, y0 + d, z2), P(x0, y0 + d, z2)], C.glass, ' fill-opacity="0.42"');
  o += poly([P(x0 + w, y0 + d, z1), P(x0 + w, y0, z1), P(x0 + w, y0, z2), P(x0 + w, y0 + d, z2)], C.glassD, ' fill-opacity="0.48"');
  o += poly([P(x0, y0, z2), P(x0 + w, y0, z2), P(x0 + w, y0 + d, z2), P(x0, y0 + d, z2)], C.glassL, ' fill-opacity="0.6"');
  const long = w >= d, n = Math.max(1, Math.round((long ? w : d) / 1.2));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    if (long) { const x = x0 + w * t; o += line(P(x, y0 + d, z1), P(x, y0 + d, z2), C.metal, 1.6) + line(P(x, y0 + d, z2), P(x, y0, z2), C.metal, 1.2); }
    else { const y = y0 + d * (1 - t); o += line(P(x0 + w, y, z1), P(x0 + w, y, z2), C.metalD, 1.6) + line(P(x0 + w, y, z2), P(x0, y, z2), C.metal, 1.2); }
  }
  o += poly([P(x0, y0, z2), P(x0 + w, y0, z2), P(x0 + w, y0 + d, z2), P(x0, y0 + d, z2)], 'none', ` stroke="${C.metal}" stroke-width="1.6"`);
  // Ranken und Blätter, die über das Glas wachsen
  const len = long ? w : d;
  for (let k = 0; k < len * 1.6; k++) {
    if (rnd() < 0.45) continue;
    const t = rnd(), [x, y] = long ? P(x0 + w * t, y0 + d * rnd(), z2) : P(x0 + w * rnd(), y0 + d * t, z2);
    o += `<circle cx="${x}" cy="${y}" r="${4 + rnd() * 4}" fill="${rnd() < 0.5 ? C.leaf : C.leafL}"/>`;
    if (rnd() < 0.5) { const hang = 8 + rnd() * 18; o += `<path d="M${x} ${y} L${x + 1} ${y + hang}" stroke="${C.leafD}" stroke-width="1.4"/><circle cx="${x + 1}" cy="${y + hang}" r="2.6" fill="${C.leaf}"/>`; }
  }
  return o;
};
const fenceGlass = (a, b, z, h = 22) => {
  const [ax, ay] = a, [bx, by] = b;
  let o = poly([P(ax, ay, z), P(bx, by, z), P(bx, by, z + h), P(ax, ay, z + h)], C.glass, ' fill-opacity="0.35"');
  o += line(P(ax, ay, z + h), P(bx, by, z + h), C.metal, 2.4);
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 1.2));
  for (let k = 0; k <= n; k++) { const t = k / n; const x = ax + (bx - ax) * t, y = ay + (by - ay) * t; o += line(P(x, y, z), P(x, y, z + h), C.metalD, 2); }
  return o;
};

// ---- Figuren ----
// Erwachsene der Zuflucht (Andre): ohne Nase, ohne Rucksack, Antenne und Fliegerbrille (das ist Ivys Ausrüstung).
// Laborkittel über Hemd und langer Hose, Blick schräg nach rechts wie Ivy. Fußpunkt (0, 0).
// hs: Frisur (short, bob, bun, bald); ez: Prof. Noah wie im Funkbild (Halbglatze, weiße Büschel, runde Brille, Headset, großer Schnauzer über dem Mund)
const HS = { '#2C3A44': 'short', '#C9C2B4': 'bald', '#8A5A3B': 'bob', '#8C4A2A': 'bun', '#6B4A32': 'bob' };
const person = ({ coat = '#FBF6EC', coatD = '#E3D9C6', shirt = C.teal, shirtD = C.tealD, pants = '#3B4F63', pantsD = '#2F4052',
  hair = '#6B4A32', hairD = '#553A26', skin = ['#F0C29E', '#DDA77F'], prop = 'clip', specs = false, hs = HS[hair] || 'short', ez = false, overall = false } = {}) => {
  const [sk, skD] = skin, ink = C.ink;
  let o = shadow(16);
  // Haare hinten (Bob, Dutt)
  if (hs === 'bob') o += `<path d="M-13 -94 L-15 -80 L-13 -72 L-5 -74 L-6 -90 Z" fill="${hairD}"/>`;
  if (hs === 'bun') o += `<circle cx="-11" cy="-100" r="5.6" fill="${hairD}"/>`;
  // Beine, Schuhe
  o += `<rect x="-7.5" y="-36" width="6" height="29" fill="${pants}"/><rect x="2" y="-36" width="6" height="28" fill="${pantsD}"/>`;
  o += `<path d="M-8.5 -7 L-1 -7 L3 -3.5 L3 1 L-8.5 1 Z" fill="#4A3A30"/><path d="M1 -8 L8.5 -8 L12.5 -4.5 L12.5 -1 L1 -1 Z" fill="#3A2C24"/>`;
  // Kittel (bis übers Knie), vorne offen: Hemd in der Mitte
  const cl = overall ? -34 : -28;
  o += `<path d="M-12 -73 L12 -73 L14.5 ${cl} L-14.5 ${cl} Z" fill="${coat}"/><path d="M3 -73 L12 -73 L14.5 ${cl} L3.5 ${cl} Z" fill="${coatD}"/>`;
  if (!overall) o += `<path d="M-3.5 -73 L4.5 -73 L2.2 -54 L-1.4 -54 Z" fill="${shirt}"/><path d="M0.4 -73 L4.5 -73 L2.2 -54 L0.6 -60 Z" fill="${shirtD}"/>` +
    `<path d="M-3.5 -73 L-7 -72 L-1.4 -54 Z" fill="${coatD}"/><path d="M4.5 -73 L8 -72 L2.2 -54 Z" fill="${coat}" opacity="0.7"/>` +
    `<rect x="-11" y="-48" width="6" height="5" fill="${coatD}"/><rect x="-10" y="-64" width="4" height="1.6" fill="${C.teal}"/>`;
  else o += `<rect x="-6" y="-66" width="12" height="9" fill="${coatD}"/><path d="M-12 -46 L14 -46 L14 -43 L-12 -43 Z" fill="${coatD}"/>`;
  // Arme
  o += `<path d="M-12 -72 L-17.5 -69 L-18.5 -47 L-13 -47 Z" fill="${coat}"/><rect x="-18.5" y="-49" width="5.5" height="9" rx="2.6" fill="${sk}"/>`;
  o += `<path d="M12 -72 L17.5 -69 L18.5 -47 L13 -47 Z" fill="${coatD}"/><rect x="13" y="-49" width="5.5" height="8" rx="2.6" fill="${skD}"/>`;
  // Hals, Kopf, Ohr
  o += `<rect x="-3" y="-78" width="6" height="6" fill="${skD}"/><circle cx="1" cy="-88" r="13.5" fill="${sk}"/><ellipse cx="-8.5" cy="-87" rx="2.8" ry="3.8" fill="${skD}"/>`;
  // Frisur vorne
  if (hs === 'short') o += `<path d="M-13 -86 L-13.5 -95 L-8 -100.5 L1 -102.5 L9 -101 L14 -96 L14.5 -91 L10 -93.5 L4 -92.5 L-3 -94.5 L-6.5 -92 L-7 -85 L-11 -82 Z" fill="${hair}"/><path d="M-13 -86 L-13.5 -95 L-8 -100.5 L-8 -93 L-7 -85 L-11 -82 Z" fill="${hairD}"/>`;
  if (hs === 'bob' || hs === 'bun') o += `<path d="M-13.5 -84 L-14 -95 L-8 -101 L1 -103 L9 -101.5 L14.5 -95.5 L15 -88 C11 -91 6 -93 1 -96 C-2 -93 -5 -92 -7 -91.5 L-7.5 -82 Z" fill="${hair}"/><path d="M-13.5 -84 L-14 -95 L-8 -101 L-8.5 -91 L-7.5 -82 Z" fill="${hairD}"/>`;
  if (hs === 'bald') o += `<path d="M-13 -82 L-14.5 -92 L-10 -95 L-8 -90 L-7.5 -83 Z" fill="${hair}"/><path d="M12 -96 L15.5 -93 L15 -89 L12.5 -91 Z" fill="${hair}"/>`;
  if (ez) {
    // weiße Büschel über den Ohren, Glatze oben, Headset mit Mikrofon
    o += `<path d="M-9 -97 L-15 -95 L-18 -89 L-15.5 -88.5 L-18.5 -83 L-14.5 -83.5 L-16 -78 L-11.5 -80 L-8 -86 Z" fill="${hair}"/><path d="M-9 -97 L-12 -90 L-8 -86 L-11.5 -80 L-14 -84 Z" fill="${hairD}"/>`;
    o += `<path d="M12.5 -97 L16.5 -95.5 L15.5 -92 L17.5 -90 L14.5 -88.5 Z" fill="${hair}"/>`;
    o += `<path d="M-9 -88 C-10 -104 13 -108 15 -96" fill="none" stroke="#3B4F63" stroke-width="2.2" stroke-linecap="round"/><rect x="-12.5" y="-91" width="6.5" height="9" rx="2.6" fill="#3B4F63"/>`;
    o += `<path d="M-8 -82 C-6 -77 0 -75.5 4 -76.5" fill="none" stroke="#3B4F63" stroke-width="1.3" stroke-linecap="round"/><circle cx="4.5" cy="-76.5" r="1.7" fill="${C.coral}"/>`;
    o += `<path d="M-1 -78 L3 -71 L7 -78 Z" fill="#FFFFFF"/><path d="M-1 -76 L3 -73.5 L-1 -71 Z M7 -76 L3 -73.5 L7 -71 Z" fill="${C.coral}"/>`;
    // buschige Brauen
    o += `<path d="M2.4 -95.6 L4.6 -97.6 L7.6 -96.6 L8 -94.6 L4.4 -94.4 Z M10.4 -95.8 L12.4 -97.4 L15 -96.4 L14.8 -94.6 L11 -94.4 Z" fill="${hair}"/>`;
  }
  // Augen (EZ: dicke runde Brille, große Augen)
  if (ez) o += `<circle cx="5.4" cy="-88" r="4.4" fill="#D7F0EC" stroke="${ink}" stroke-width="1.6"/><ellipse cx="12.4" cy="-88" rx="3.4" ry="4.2" fill="#D7F0EC" stroke="${ink}" stroke-width="1.6"/><path d="M9.8 -88 L9.1 -88" stroke="${ink}" stroke-width="1.3"/>`;
  o += `<ellipse cx="5.4" cy="-87.6" rx="1.5" ry="2" fill="${ink}"/><ellipse cx="12.2" cy="-87.6" rx="1.4" ry="2" fill="${ink}"/>`;
  if (specs && !ez) o += `<rect x="1.6" y="-91" width="7.4" height="6" rx="2" fill="none" stroke="${ink}" stroke-width="1.2"/><rect x="9.8" y="-91" width="5.6" height="6" rx="2" fill="none" stroke="${ink}" stroke-width="1.2"/>`;
  if (!ez) o += `<path d="M3 -92.5 L7.4 -93 M10 -93 L13.2 -92.5" stroke="${hairD}" stroke-width="1.1" stroke-linecap="round"/>`;
  o += `<circle cx="2.6" cy="-82.6" r="2.2" fill="${C.coral}" opacity="0.4"/>`;
  // Mund (EZ: großer weißer Zwirbelbart über dem Mund)
  if (ez) o += `<g transform="translate(8.6 -81) scale(1.12) translate(-8.6 81)"><path d="M8.6 -83 C5.6 -83.6 2 -83 -0.4 -81.4 C-2.4 -80.4 -4 -81.4 -4.4 -83.4 C-5.6 -80 -2.6 -77 1 -77.6 C4 -78.2 6.6 -78.8 8.6 -78.8 Z" fill="${hair}"/>` +
    `<path d="M8.6 -83 C11.6 -83.6 14.6 -83 16.4 -83.8 C18.2 -84.4 18.8 -86.2 18 -87.6 C20.2 -84.8 18.6 -80.4 15 -79 C12.6 -78.4 10.4 -78.8 8.6 -78.8 Z" fill="${hair}"/>` +
    `<path d="M-0.4 -78.6 C3 -79.4 6 -79.8 8.6 -79.6 C11 -79.8 13.4 -79.4 15.6 -79.2 C13.4 -78.4 11 -78.6 8.6 -78.6 C6 -78.6 3.2 -78.2 -0.4 -77.6 Z" fill="${hairD}"/></g>`;
  else o += `<path d="M6 -81 Q8.6 -79 11.2 -81" fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round"/>`;
  if (prop === 'clip') o += `<g transform="translate(15 -52) rotate(12)"><rect x="-1" y="-1" width="11" height="14" fill="#8C6440"/><rect x="0.5" y="1" width="8" height="10.5" fill="${C.cream}"/><path d="M2 4 L7 4 M2 6.5 L7 6.5 M2 9 L5.5 9" stroke="#7D8FA3" stroke-width="0.9"/></g>`;
  if (prop === 'wrench') o += `<g transform="translate(17 -46) rotate(-30)"><rect x="-1.5" y="0" width="3" height="16" fill="${C.metalL}"/><path d="M-4 -6 L4 -6 L4 0 L1.5 0 L1.5 -3 L-1.5 -3 L-1.5 0 L-4 0 Z" fill="${C.metalL}"/></g>`;
  return o;
};
const scientist = (o = {}) => person(o);
const profEZ = () => person({ hair: '#F4F1EA', hairD: '#D8D2C4', skin: ['#EDBB98', '#D9A07C'], ez: true, hs: 'none', prop: 'none' });
const qType = () => person({ coat: '#5D6F7A', coatD: '#4A5A64', pants: '#5D6F7A', pantsD: '#4A5A64', hair: '#2C3A44', hairD: '#1E2A32', skin: ['#E2B48E', '#C99A74'], specs: true, prop: 'wrench', overall: true });
const fig = (svg, s = 0.8) => `<g transform="scale(${s})">${svg}</g>`;
// warme Felsplatte (Sonnenplatz der Skinke)
const warmRock = (s2 = 1) => `<g transform="scale(${s2})">${shadow(20)}<path d="M-26 0 L-22 -10 L-6 -16 L14 -15 L26 -6 L24 0 Z" fill="#D8C9A6"/><path d="M-22 -10 L-6 -16 L14 -15 L4 -10 L-12 -7 Z" fill="#EADFC4"/><path d="M26 -6 L24 0 L8 0 L4 -10 L14 -15 Z" fill="#BFAE88"/></g>`;
// Holo-Tafel je Tierart (Andre): durchsichtiger Bildschirm mit dem Tier auf einer Säule. Noch nicht gerettet: gestrichelter
// Umriss mit „?“. Im Spiel steht je nach Sammlung die eine oder die andere (cond).
const FIGS = { kangaroo: require('./kangaroo.cjs'), quinkana: require('./quinkana.cjs'), megalania: require('./megalania.cjs'), meiolania: require('./meiolania.cjs'), echidna: require('./echidna.cjs'), parakeet: require('./parakeet.cjs'), thunderbird: require('./thunderbird.cjs'), bearcub: { icon: () => require('./bear.cjs').cubIdle(0) }, dodo: require('./dodo.cjs'), tortoise: require('./tortoise.cjs'), skink: require('./skink.cjs'), rail: require('./rail.cjs'),
  parrot: require('./parrot.cjs'), lemur: require('./lemur.cjs'), hippo: require('./hippo.cjs'), flyingfox: require('./flyingfox.cjs'),
  elephantbird: require('./elephantbird.cjs'), ebchick: require('./ebchick.cjs'), mammoth: require('./mammoth.cjs'), rhino: require('./rhino.cjs'), auk: require('./auk.cjs'), duck: require('./duck.cjs'), deer: require('./deer.cjs'), smilodon: require('./smilodon.cjs'), pika: require('./pika.cjs'), teratorn: require('./teratorn.cjs'), thylacine: require('./thylacine.cjs') };
const ICON_BOX = { thunderbird: [-54.7, -127.2, 128.6, 135.7], meiolania: [-72, -48, 142, 56], echidna: [-47.9, -60.3, 91.9, 65.5], parakeet: [-25.5, -34.5, 66.4, 51], quinkana: [-99.1, -48.6, 195.1, 56.9], megalania: [-115, -70.2, 282.2, 79.7], bearcub: [-47.8, -43.3, 69.5, 48.1], dodo: [-34, -58.6, 68, 65], tortoise: [-55.8, -49.7, 92.2, 58.7], skink: [-33, -20, 68, 25],
  flyingfox: [-16.5, -0.6, 28.1, 57.2], rail: [-47.3, -43.6, 73.4, 47.8], lemur: [-17.1, -68.1, 54.6, 72.6],
  hippo: [-68.5, -65.3, 116.7, 65.3], parrot: [-26, -58, 48, 74], elephantbird: [-60, -180, 133.9, 186.3], ebchick: [-30, -54, 50.9, 57.8],
  mammoth: [-170.7, -165.8, 238.1, 165.9], rhino: [-126.8, -126, 190.9, 126], auk: [-30, -64, 54, 68], duck: [-37, -47, 62, 50], deer: [-105, -185, 161, 186], smilodon: [-92.7, -93.6, 142.7, 93.6], pika: [-38.3, -48.7, 61.7, 52.3], teratorn: [-46.4, -57.2, 89.2, 58], kangaroo: [-47.3, -130.4, 123.3, 137.4], thylacine: [-72.2, -69.7, 138.4, 75.1] };
// axis: in welcher Ebene der Bildschirm steht (isometrisch, Andre 10. Dezember 2026): 'x' parallel zur hinteren Scheibe
// (Glas bei kleinerem y), 'y' parallel zur linken (Glas bei kleinerem x). Der flache Bildschirm wird dafür geschert.
const holoSvg = (hx, hy, sp, owned, axis = 'x') => {
  let h = poly(isoCircle(hx, hy, 1.1, 0, 28), C.screen, ' opacity="0.08"');
  h += poly(isoCircle(hx, hy, 0.42, 0, 24), C.steelD) + poly(isoCircle(hx, hy, 0.42, 16, 24), C.steelL) + poly(isoCircle(hx, hy, 0.28, 16.5, 24), owned ? C.screenD : C.steel);
  const [ax, ay] = P(hx, hy, 28), sh = axis === 'x' ? 0.5 : -0.5;   // etwas höher: die tiefere Ecke bleibt über der Säule
  if (owned) {
    const [x, y, w, hh] = ICON_BOX[sp], k = Math.min(42 / w, 48 / hh), M = FIGS[sp];
    h += `<g transform="translate(${ax} ${ay}) matrix(1 ${sh} 0 1 0 0)"><rect x="-26" y="-74" width="52" height="66" fill="${C.screen}" fill-opacity="0.22" stroke="${C.glow}" stroke-width="1.6"/>` +
      `<g transform="translate(${(-(x + w / 2) * k).toFixed(1)} ${(-38 - (y + hh / 2) * k).toFixed(1)}) scale(${k.toFixed(3)})" opacity="0.85">${(M.icon || M.idle)(0)}</g>` +
      `<path d="M-20 -68 L2 -68" stroke="${C.glow}" stroke-width="2"/><path d="M-26 -12 L26 -12" stroke="${C.glow}" stroke-width="1" opacity="0.6"/></g>`;
  } else h += `<g transform="translate(${ax} ${ay}) matrix(1 ${sh} 0 1 0 0)"><rect x="-26" y="-74" width="52" height="66" fill="${C.steel}" fill-opacity="0.25" stroke="${C.screenD}" stroke-width="1.4" stroke-dasharray="5 4"/>` +
    `<text x="0" y="-32" text-anchor="middle" font-family="Bahnschrift, sans-serif" font-size="22" fill="${C.screenD}">?</text></g>`;
  return h;
};
// beide Fassungen einer Holo-Tafel in die Szene (fürs Bild zählt die gerettete)
// Plätze zum Studieren (Forscher, plan.md 7.0): zwei neben jeder Holo-Tafel, Blick durchs Glas ins Gehege (-y oder -x)
const studyAt = (hx, hy, sp, face = '-y', sd = 1.1) => (face === '-y' ? [[hx - sd, hy + 0.4], [hx + sd, hy + 0.4]] : [[hx + 0.4, hy - 1.1], [hx + 0.4, hy + 1.1]])
  .map((at) => ({ at, face, sp }));
const holo = (S, hx, hy, sp, axis = 'x') => { for (const owned of [true, false]) S.putAbs(hx + 0.42, hy + 0.42, holoSvg(hx, hy, sp, owned, axis), { foot: { c: [hx, hy], r: 0.5 }, cond: { sp, owned }, tag: 'holo-' + sp }); };

// Offenes Regal mit Tiefe (Andre): Rückwand, Seitenwände, Böden, die Dinge stehen innen auf den Böden.
// open 'y': steht an der rechten Wand (ty klein), offen nach vorne links; open 'x': an der linken Wand, offen nach vorne rechts.
// items[level] = [[Anteil entlang, Breite, Höhe, Farbe, Farbe dunkel], …] (Anteil 0..1)
const openShelf = (x0, y0, w, d, h, levels, open, items = []) => {
  const t = 0.09, inner = '#2A3640', innerL = '#34424D', board = [C.steelL, C.steel, C.steelD];
  let o = '';
  if (open === 'y') {
    o += poly([P(x0, y0, 0), P(x0 + w, y0, 0), P(x0 + w, y0, h), P(x0, y0, h)], inner);
    o += box(x0, y0, t, d, 0, h, C.steelL, C.steel, innerL);
  } else {
    o += poly([P(x0, y0, 0), P(x0, y0 + d, 0), P(x0, y0 + d, h), P(x0, y0, h)], inner);
    o += box(x0, y0, w, t, 0, h, C.steelL, innerL, C.steelD);
  }
  levels.forEach((z, i) => {
    if (open === 'y') {
      o += poly([P(x0 + t, y0, z + 3), P(x0 + w - t, y0, z + 3), P(x0 + w - t, y0, z + 12), P(x0 + t, y0, z + 12)], '#000', ' opacity="0.18"');   // Schatten unter dem Boden darüber
      o += box(x0 + t, y0, w - 2 * t, d, z, 3, ...board);
      for (const [a, iw, ih, c1, c2] of items[i] || []) { const x = x0 + t + (w - 2 * t - iw) * a; o += box(x, y0 + 0.2, iw, d - 0.35, z + 3, ih, c1, c1, c2); }
    } else {
      o += poly([P(x0, y0 + t, z + 3), P(x0, y0 + d - t, z + 3), P(x0, y0 + d - t, z + 12), P(x0, y0 + t, z + 12)], '#000', ' opacity="0.18"');
      o += box(x0, y0 + t, w, d - 2 * t, z, 3, ...board);
      for (const [a, iw, ih, c1, c2] of items[i] || []) { const y = y0 + t + (d - 2 * t - iw) * a; o += box(x0 + 0.2, y, w - 0.35, iw, z + 3, ih, c1, c2, c1) +
        poly([P(x0 + w - 0.15, y + iw * 0.25, z + 3 + ih * 0.35), P(x0 + w - 0.15, y + iw * 0.75, z + 3 + ih * 0.35), P(x0 + w - 0.15, y + iw * 0.75, z + 3 + ih * 0.7), P(x0 + w - 0.15, y + iw * 0.25, z + 3 + ih * 0.7)], C.cream, ' opacity="0.85"'); }
    }
  });
  if (open === 'y') o += box(x0 + w - t, y0, t, d, 0, h, C.steelL, C.steel, C.steelD);
  else o += box(x0, y0 + d - t, w, t, 0, h, C.steelL, C.steel, C.steelD);
  o += box(x0, y0, w, d, h - 4, 4, C.steelL, C.steel, C.steelD);
  return o;
};

// ---- Ausgabe ----
const finish = (name, VB, bg, layers, title) => {
  const [cx, cy, VW, VH] = VB;
  const label = `<g transform="translate(${cx - VW / 2 + 18} ${cy - VH / 2 + 18})"><rect width="${title.length * 8.6 + 30}" height="28" fill="${C.cream}"/><text x="12" y="20" font-family="Bahnschrift, Barlow, sans-serif" font-size="16" fill="${C.ink}">${title}</text></g>`;
  fs.writeFileSync(path.join(__dirname, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx - VW / 2} ${cy - VH / 2} ${VW} ${VH}" width="1600" height="900">
<defs>${DEFS}</defs><rect x="${cx - VW}" y="${cy - VH}" width="${VW * 2}" height="${VH * 2}" fill="${bg}"/>
${layers}
${label}</svg>`);
};
// Szene: Objekte nach Fußpunkt sortiert. meta (fürs Spiel, maps/refuge.cjs):
//   foot: [x0, y0, x1, y1] (Kachel-Rechteck) oder { c: [tx, ty], r } (Kreis): Ivy kann da nicht hin, Tiefe nach der Mitte
//   decal: liegt flach auf dem Boden (im Spiel ins Hintergrundbild); skip: nur fürs Bild (Ivy, Tiere: im Spiel lebendig)
//   npc: Figur (steht, im Spiel ein Bild mit Fußpunkt); cond: nur zeigen, wenn … (z. B. { sp: 'dodo', owned: true })
const scene = () => {
  const objs = [];
  const put = (x, y, svg, flip, meta = {}) => objs.push({ x, y, svg, flip, ...meta });
  const wrap = (o) => `<g transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})${o.flip ? ' scale(-1 1)' : ''}">${o.svg}</g>`;
  return {
    putT: (tx, ty, svg, flip, meta) => { const [x, y] = P(tx, ty); put(x, y, svg, flip, { foot: { c: [tx, ty], r: 0.3 }, ...meta }); },
    putAbs: (tx, ty, svg, meta) => { const [x, y] = P(tx, ty); put(x, y, `<g transform="translate(${-x} ${-y})">${svg}</g>`, false, meta); },
    svg: () => objs.filter((o) => !o.cond || o.cond.owned !== false).sort((a, b) => a.y - b.y).map(wrap).join('\n'),
    // fürs Spiel: jedes Objekt als eigenes Bild in Weltkoordinaten (ohne die Figuren nur fürs Bild)
    items: () => objs.filter((o) => !o.skip).map((o) => ({ svg: wrap(o), x: o.x, y: o.y, foot: o.foot || null, decal: !!o.decal, npc: !!o.npc, cond: o.cond || null, tag: o.tag || null })),
  };
};
const SKIP = { skip: true };
const DECAL = { decal: true, foot: null };
const box2 = (x0, y0, x1, y1) => ({ foot: [x0, y0, x1, y1] });
// Raum mit zwei Felswänden hinten, vorne weggeschnitten
const roomShell = (X, Y, WH, T, o = {}) => {
  const atL = (u, z) => P(0, u, z), atR = (u, z) => P(u, 0, z);
  let s = strata(atL, 0, Y, 0, WH, T, { moss: o.moss, band: o.band }) + strata(atR, 0, X, 0, WH, { ...T, base: T.alt, alt: T.base }, { moss: o.moss, band: o.band });
  // Schattenseite der rechten Wand etwas dunkler
  s += poly([atR(0, 0), atR(X, 0), atR(X, WH), atR(0, WH)], '#000', ' opacity="0.12"');
  s += poly([P(-0.9, -0.9, WH), P(X, -0.9, WH), P(X, 0, WH), P(0, 0, WH), P(0, Y, WH), P(-0.9, Y, WH)], T.cut);
  if (o.stalactites) s += stalactites(atL, 0, Y, WH, T) + stalactites(atR, 0, X, WH, T);
  return { s, atL, atR };
};
const roomCut = (X, Y, WH, T) =>
  poly([P(0, Y), P(X, Y), P(X, Y, -40), P(0, Y, -40)], T.alt) + poly([P(X, Y), P(X, 0), P(X, 0, -40), P(X, Y, -40)], T.base) +
  poly([P(0, Y, 0), P(-0.9, Y, 0), P(-0.9, Y, WH), P(0, Y, WH)], T.cut) + poly([P(X, 0, 0), P(X, -0.9, 0), P(X, -0.9, WH), P(X, 0, WH)], T.cut);

// =====================================================================
// Bild 1: die Höhle (vorne), dunkel, Fels mit Sci-Fi-Einrichtung
// =====================================================================
// Film zur Bedrohung (plan.md 8d.4, Andre 11. Dezember 2026): läuft groß auf dem Riesenbildschirm hinter Prof. Noah (im Spiel
// lebendig, src/film.js). Fürs Vorschaubild: CAVE_SCREEN = { film: Bild (data-URL), W, H, label } (stil-tests/film-bildschirm.cjs).
let CAVE_SCREEN = null;
// Bild auf eine senkrechte Fläche: von (ax, ay) nach (bx, by) (Kacheln), oben z1, unten z0; Ausschnitt u0..u1 des Bilds
let filmClip = 0;
const filmOn = (ax, ay, bx, by, z0, z1, u0 = 0, u1 = 1) => {
  const F = CAVE_SCREEN, [x0, y0] = P(ax, ay, z1), [x1, y1] = P(bx, by, z1), w = (u1 - u0) * F.W, id = `fclip${filmClip++}`;
  return `<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width="${w}" height="${F.H}"/></clipPath>` +
    `<g transform="matrix(${(x1 - x0) / w} ${(y1 - y0) / w} 0 ${(z1 - z0) / F.H} ${x0} ${y0})"><g clip-path="url(#${id})"><image href="${F.film}" x="${-u0 * F.W}" y="0" width="${F.W}" height="${F.H}" preserveAspectRatio="none"/></g></g>`;
};
const hoehle = (draw = true) => {
  seed = 11;
  const T = ROCK.cave, X = 17, Y = 13, WH = 230;
  const { s: shell, atL, atR } = roomShell(X, Y, WH, T, { stalactites: true, band: 46 });
  let back = shell;
  const S = scene();

  // Boden: Naturfels mit flachen Platten
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], T.floor);
  for (let i = 0; i < 60; i++) {
    const tx = rnd() * (X - 1.4), ty = rnd() * (Y - 1.4), w = 0.8 + rnd() * 1.4, d = 0.6 + rnd() * 1.2;
    back += poly([P(tx + rnd() * 0.3, ty), P(tx + w, ty + rnd() * 0.3), P(tx + w - rnd() * 0.3, ty + d), P(tx, ty + d - rnd() * 0.3)], T.floorL);
  }
  // Unterirdischer See hinten links, klein in der Ecke unter dem Wasserfall (Andre, 12. Dezember 2026: vorher so groß, dass
  // die Tür zur Aufzuchtstation in eine Lücke links gequetscht war; jetzt steht sie an der Rückwand dahinter)
  const LAKE = [1.5, 3.5, 1.25, 1.3];
  back += poly(isoCircle(LAKE[0], LAKE[1], LAKE[2] + 0.25, 0, 32, LAKE[3] + 0.25), T.cut) + poly(isoCircle(LAKE[0], LAKE[1], LAKE[2], -4, 32, LAKE[3]), '#1F3A3C');
  for (let k = 0; k < 3; k++) { const [x, y] = P(0.9 + rnd() * 1.2, 2.9 + rnd() * 1.2, -4); back += `<path d="M${x - 8} ${y} L${x + 8} ${y}" stroke="${C.screenD}" stroke-width="1.5" opacity="0.5"/>`; }
  // dünner Wasserfall aus einem Spalt in der linken Wand
  back += poly([atL(2.6, 0), atL(3.0, 0), atL(3.0, 150), atL(2.6, 150)], '#2E5F60') + poly([atL(2.72, 0), atL(2.86, 0), atL(2.86, 150), atL(2.72, 150)], C.screenD, ' opacity="0.6"');

  // Öffnung hinaus zum Felsvorsprung: heller Spalt in der linken Wand, Lichtkeil auf dem Boden
  const op = [atL(7.0, 0), atL(9.6, 0), atL(9.6, 70), atL(9.0, 130), atL(8.4, 150), atL(7.6, 120), atL(7.0, 80)];
  back += `<clipPath id="op"><polygon points="${pts(op)}"/></clipPath>`;
  back += poly(op, '#CDE8E0');
  { const [ox, oy] = atL(8.3, 40); back += `<path d="M${ox - 60} ${oy + 30} L${ox - 10} ${oy - 10} L${ox + 30} ${oy + 6} L${ox + 60} ${oy - 4} L${ox + 60} ${oy + 60} L${ox - 60} ${oy + 60} Z" fill="#9CC2B4" clip-path="url(#op)"/>`; }
  back += poly([P(0, 7.0), P(0, 9.6), P(5.5, 11.4), P(5.5, 8.8)], C.cream, ' opacity="0.13"');
  back += poly([P(0, 7.5), P(0, 9.1), P(3.5, 10.2), P(3.5, 8.6)], C.cream, ' opacity="0.12"');

  // Tor zur Werkstatt (rechte Wand): warmes Licht, Warnstreifen
  const door = [atR(11.4, 0), atR(14.2, 0), atR(14.2, 96), atR(13.6, 108), atR(12.0, 108), atR(11.4, 96)];
  back += poly(door, C.warmD) + poly([atR(11.7, 0), atR(13.9, 0), atR(13.9, 90), atR(11.7, 90)], C.warm);
  back += poly(door, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
  for (let k = 0; k < 7; k++) back += poly([atR(11.4 + k * 0.4, 112), atR(11.6 + k * 0.4, 112), atR(11.6 + k * 0.4, 118), atR(11.4 + k * 0.4, 118)], k % 2 ? C.ink : C.ochre);
  back += poly([P(11.4, 0), P(14.2, 0), P(14.8, 3.2), P(12.0, 3.2)], C.warm, ' opacity="0.16"');
  // Tunnel zum Tal (linke Wand, vorne): grünes Leuchten
  const tun = [atL(11.0, 0), atL(12.6, 0), atL(12.6, 80), atL(11.8, 92), atL(11.0, 80)];
  back += poly(tun, '#2F5A3E') + poly(tun, C.leafL, ' opacity="0.35"') + poly(tun, 'none', ` stroke="${C.teal}" stroke-width="5" stroke-linejoin="round"`);

  // Große Pinnwand mit den Bewerbungen (Andre): linke Wand, darunter frei, damit Ivy davor stehen kann
  { const u0 = 3.9, u1 = 6.7, z0 = 46, z1 = 138, q = (a, b, c, d, col, ex = '') => poly([atL(a, c), atL(b, c), atL(b, d), atL(a, d)], col, ex);
    back += q(u0 - 0.12, u1 + 0.12, z0 - 8, z1 + 8, C.steelD) + q(u0, u1, z0, z1, '#B98A5A') + q(u0, u1, z0, z0 + 5, '#9C7246');
    back += q(u0 + 0.6, u1 - 0.6, z1 + 12, z1 + 26, C.steelL) + q(u0 + 0.7, u1 - 0.7, z1 + 15, z1 + 23, C.screen);   // Leuchtschild darüber
    // die Karten darauf zeichnet das Spiel (RefugeScene.markLetters): offene Bewerbungen und der nächste Brief
    back += poly([P(0, u0), P(0, u1), P(1.4, u1 + 0.3), P(1.4, u0 + 0.3)], C.screen, ' opacity="0.06"'); }

  // Leitungen und ein Lichtband
  back += line(atR(0.5, 160), atR(10.8, 168), C.steelD, 7) + line(atR(0.5, 158), atR(10.8, 166), C.steelL, 2);
  back += line(atR(3.0, 30), atR(10.6, 30), C.screen, 2, ' opacity="0.7"');   // erst rechts der Tür zur Aufzuchtstation

  // Kommandostand: erhöhte Metallplattform, dahinter ein riesiger flacher Bildschirm auf zwei Füßen (Andre 11. Dezember 2026:
  // statt der runden Bildschirmwand; Plattform schmaler, damit Ivy näher an Prof. Noah und den Bildschirm kommt)
  const PX = 6.2, PY = 1.0, PW = 5.2, PD = 3.4, ND = -1.0;
  let cmd = box(PX, PY, PW, PD, 0, 14, C.steel, C.steelL, C.steelD);
  for (let i = 1; i < PW; i++) cmd += line(P(PX + i, PY, 14), P(PX + i, PY + PD, 14), C.steelD, 1);
  for (let j = 1; j < PD; j++) cmd += line(P(PX, PY + j, 14), P(PX + PW, PY + j, 14), C.steelD, 1);
  cmd += line(P(PX, PY + PD, 14), P(PX + PW, PY + PD, 14), C.screen, 2.5) + line(P(PX + PW, PY + PD, 14), P(PX + PW, PY, 14), C.screen, 2.5);
  cmd += box(PX + 1.8, PY + PD, 1.6, 0.5, 0, 7, C.steelL, C.steelL, C.steelD);
  // Bildschirm: eigenes Bild hinter dem Pult (im Spiel liegt der Film darüber, unter dem Pult); Füße auf der Plattform
  const FS = { a: [PX - 0.6, PY + 0.35], b: [PX + PW + 0.6, PY + 0.35], z0: 40, z1: 162 }, [sa, sb, yy] = [FS.a[0], FS.b[0], FS.a[1]];
  for (const fx of [sa + 1.2, sb - 1.2]) cmd += box(fx - 0.12, yy - 0.12, 0.24, 0.24, 14, 22, C.steelL, C.steel, C.steelD);
  let scrn = poly([P(sa - 0.12, yy, 34), P(sb + 0.12, yy, 34), P(sb + 0.12, yy, 168), P(sa - 0.12, yy, 168)], C.steelD);
  scrn += poly([P(sa, yy, FS.z0), P(sb, yy, FS.z0), P(sb, yy, FS.z1), P(sa, yy, FS.z1)], '#0E1A20');
  if (draw && CAVE_SCREEN) scrn += filmOn(sa, yy, sb, yy, FS.z0, FS.z1);
  scrn += line(P(sa - 0.12, yy, 168), P(sb + 0.12, yy, 168), C.screen, 2, ' opacity="0.7"');
  S.putAbs(sb + 0.12, yy, scrn, { foot: [sa - 0.12, yy - 0.1, sb + 0.12, yy + 0.1], tag: 'film' });
  cmd += box(PX + 1.3, PY + 2.2 + ND, 2.6, 0.7, 14, 26, C.steelL, C.steel, C.steelD);
  cmd += poly([P(PX + 1.4, PY + 2.2 + ND, 40), P(PX + 3.8, PY + 2.2 + ND, 40), P(PX + 3.8, PY + 2.6 + ND, 40), P(PX + 1.4, PY + 2.6 + ND, 40)], C.screenD);
  for (let k = 0; k < 6; k++) { const [x, y] = P(PX + 1.6 + k * 0.38, PY + 2.75 + ND, 40); cmd += `<rect x="${x - 2}" y="${y - 2}" width="4" height="2.4" fill="${[C.coral, C.ochre, C.screen][k % 3]}"/>`; }
  // Prof. Noah steht auf dem Pult (14 hoch): im Vorschaubild fest, im Spiel animiert (workers unten, look 'ez')
  if (draw) cmd += `<g transform="translate(${P(PX + 2.6, PY + 3.6 + ND, 14)[0]} ${P(PX + 2.6, PY + 3.6 + ND, 14)[1]}) scale(-1 1)">${fig(profEZ())}</g>`;
  S.putAbs(PX + PW, PY + PD, cmd, box2(PX - 0.2, 0, PX + PW + 0.1, PY + PD + 0.5));

  // Holo-Tisch: Holo-Globus über einem runden Tisch
  { const hx = 8.6, hy = 9.2;
    let h = poly(isoCircle(hx, hy, 2.2, 0, 32), C.screen, ' opacity="0.08"');
    h += poly(isoCircle(hx, hy, 1.1, 0, 28), C.steelD) + poly(isoCircle(hx, hy, 1.1, 24, 28), C.steelL) + poly(isoCircle(hx, hy, 0.8, 24.5, 28), C.screenD);
    const bot = isoCircle(hx, hy, 1.1, 0, 28), topc = isoCircle(hx, hy, 1.1, 24, 28);
    for (let k = 1; k < 14; k++) h += line(bot[k], topc[k], C.steel, 2);
    h += poly([P(hx - 0.7, hy - 0.7, 25), P(hx + 0.7, hy + 0.7, 25), P(hx + 0.2, hy + 0.2, 110), P(hx - 0.2, hy - 0.2, 110)], C.screen, ' opacity="0.12"');
    const [ax, ay] = P(hx, hy, 82);
    // Holo-Globus (Andre): durchsichtige Kugel mit Längen- und Breitenkreisen, Kontinente als Flecken, dreht sich nicht (Bild)
    { const R = 34, cy = -20, lit = C.glow;
      h += `<g transform="translate(${ax} ${ay})" opacity="0.9"><circle cx="0" cy="${cy}" r="${R}" fill="${C.screen}" fill-opacity="0.18" stroke="${lit}" stroke-width="2"/>`;
      for (const k of [0.35, 0.7]) h += `<ellipse cx="0" cy="${cy}" rx="${(R * k).toFixed(1)}" ry="${R}" fill="none" stroke="${C.screen}" stroke-width="1" opacity="0.7"/>`;
      for (const t of [-0.6, 0, 0.6]) { const yy = cy + R * t, rr = R * Math.sqrt(1 - t * t); h += `<ellipse cx="0" cy="${yy.toFixed(1)}" rx="${rr.toFixed(1)}" ry="${(rr * 0.22).toFixed(1)}" fill="none" stroke="${C.screen}" stroke-width="1" opacity="0.7"/>`; }
      h += `<path d="M-20 ${cy - 18} L-6 ${cy - 22} L2 ${cy - 14} L-4 ${cy - 4} L-14 ${cy - 6} L-22 ${cy - 10} Z M6 ${cy - 2} L18 ${cy - 6} L24 ${cy + 4} L16 ${cy + 16} L8 ${cy + 12} Z M-18 ${cy + 8} L-8 ${cy + 10} L-10 ${cy + 20} Z" fill="${C.screen}" fill-opacity="0.55"/>`;
      h += `<circle cx="14" cy="${cy + 6}" r="2.6" fill="${C.coral}"/><circle cx="14" cy="${cy + 6}" r="6" fill="none" stroke="${C.coral}" stroke-width="1" opacity="0.7"/>`;
      h += `</g>`; }
    S.putAbs(hx + 1.1, hy + 1.1, h, { foot: { c: [hx, hy], r: 1.2 }, tag: 'plan' }); }   // Holo-Globus = Expedition planen (Andre)

  // Tür zur Alk-Halle (rechte Wand, wo früher das Regal stand, Andre 11. Dezember 2026): kaltes blaues Licht, bereift
  { const dr = [atR(14.5, 0), atR(16.7, 0), atR(16.7, 118), atR(16.2, 128), atR(15.0, 128), atR(14.5, 118)];   // so hoch, dass Erwachsene durchpassen (Andre)
    back += poly(dr, '#4F7E92') + poly([atR(14.8, 0), atR(16.4, 0), atR(16.4, 112), atR(14.8, 112)], '#CFE9F2');
    back += poly(dr, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
    back += poly([P(14.5, 0), P(16.7, 0), P(17.0, 2.6), P(14.9, 2.6)], '#BFE3EE', ' opacity="0.14"'); }
  // Tür zur Aufzuchtstation (plan.md 7.0c, Andre 12. Dezember 2026): Rückwand hinter dem See, gleich an der Ecke,
  // groß wie die Tür zur Alk-Halle, warmes Licht wie im Brutlabor; bis zum Freischalten verschlossen (Schloss zeichnet das Spiel)
  { const dr = [atR(0.85, 0), atR(2.75, 0), atR(2.75, 108), atR(2.3, 118), atR(1.3, 118), atR(0.85, 108)];
    back += poly(dr, C.warmD) + poly([atR(1.1, 0), atR(2.5, 0), atR(2.5, 104), atR(1.1, 104)], '#F4D9A0');
    back += poly(dr, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
    back += poly([P(0.9, 0), P(2.7, 0), P(3.0, 1.8), P(1.3, 1.8)], C.warm, ' opacity="0.12"'); }
  // Kisten neben der Tür
  S.putT(15.6, 4.2, `${shadow(16)}${box(-0.35, -0.35, 0.7, 0.7, 0, 22, C.steelL, C.steel, C.steelD)}${line(P(-0.35, 0.35, 11), P(0.35, 0.35, 11), C.ochre, 2)}`, false, box2(15.2, 3.8, 16.0, 4.6));
  S.putT(14.8, 4.8, `${shadow(12)}${box(-0.25, -0.25, 0.5, 0.5, 0, 16, C.steelL, C.steel, C.steelD)}`, false, box2(14.5, 4.5, 15.1, 5.1));
  // Tropfsteine am Boden, Lampen mit warmem Licht, Pflanze
  S.putT(0.9, 10.2, stalagmite(T, 1.4)); S.putT(2.0, 12.4, stalagmite(T, 0.9)); S.putT(16.0, 11.4, stalagmite(T, 1.2)); S.putT(16.4, 8.6, stalagmite(T, 0.8));
  for (const [tx, ty] of [[5.2, 9.6], [13.4, 7.6]]) {
    S.putAbs(tx - 1.3, ty - 1.3, poly(isoCircle(tx, ty, 1.3, 0, 24), C.warm, ' opacity="0.12"'), DECAL);
    S.putT(tx, ty, `<line x1="0" y1="0" x2="0" y2="-54" stroke="${C.steelL}" stroke-width="2.4"/><path d="M-7 -54 L7 -54 L4 -62 L-4 -62 Z" fill="${C.steelL}"/><rect x="-5" y="-55" width="10" height="3" fill="${C.warm}"/>`);
  }
  S.putT(14.4, 10.4, bigPlant(1.1, C.steel, C.steelD));
  // Figuren
  S.putT(7.0, 10.4, fig(girl()), false, SKIP);
  S.putT(6.0, 11.8, fig(dodoFront()), true, SKIP);
  // Assistent von Prof. Noah: im Spiel animiert (workers unten), im Vorschaubild als stehende Figur
  S.putT(14.2, 7.0, fig(scientist({ hair: '#2C3A44', hairD: '#1E2A32', skin: ['#B9805A', '#9E6A48'] })), false, SKIP);

  const c = P(8.5, 6.5);
  if (draw) finish('zuflucht-berg-hoehle' + (CAVE_SCREEN ? '-film' : ''), [c[0], c[1] - 70, 1280, 720], T.cut, back + S.svg() + roomCut(X, Y, WH, T), CAVE_SCREEN ? CAVE_SCREEN.label : 'Im Berg: die Höhle (Prof. Noah am Kommandostand)');
  // Spieldaten: Türen in der Wand (zone = Kacheln, in die man hineinläuft; spawn = wo man ankommt)
  return { id: 'cave', X, Y, sky: T.cut, bg: back, room: S.items(), front: roomCut(X, Y, WH, T),
    walk: { rects: [[0.4, 0.4, X, Y]], holes: [{ e: [LAKE[0], LAKE[1], LAKE[2] + 0.2, LAKE[3] + 0.2] }] },
    // Namen über den Leuten, die man ansprechen kann (at: Fußpunkt in Kacheln, z: Höhe über dem Boden)
    // Prof. Noah ist vorerst nicht ansprechbar (Andre: keine Story-Dialoge), daher kein Namensschild; später spricht er Ivy von sich aus an
    // Stellen, an denen Ivy etwas tun kann (E): Pinnwand mit den Bewerbungen öffnet die Tafel „Bewerbungen“
    spots: [{ tag: 'pin', at: [0.9, 5.3], r: 1.7, label: 'actPin', icon: 'pin', board: [0, 3.9, 6.7, 46, 138] }],
    doors: [{ id: 'ledge', to: 'ledge', zone: [0, 7.3, 0.6, 9.3], spawn: [1.3, 8.3], label: { at: [0, 8.3], z: 150 } },   // Höhlendurchgang: offen, ohne Tür
      { id: 'workshop', to: 'workshop', zone: [11.6, 0, 14.0, 0.6], spawn: [12.8, 1.3], gate: { plane: 'y', at: 0, u0: 11.7, u1: 13.9, h: 90, kind: 'metal' } },
      { id: 'observe', to: 'observe', zone: [0, 11.1, 0.6, 12.5], spawn: [1.3, 11.8], gate: { plane: 'x', at: 0, u0: 11.15, u1: 12.45, h: 78, kind: 'metal' } },
      { id: 'aukhall', to: 'aukhall', zone: [14.8, 0, 16.4, 0.6], spawn: [15.6, 1.4], gate: { plane: 'y', at: 0, u0: 14.85, u1: 16.35, h: 110, kind: 'frost' } },
      // Aufzuchtstation: lock = erst nach dem Freischalten (60 Wissen, src/nursery.js)
      { id: 'nursery', to: 'nursery', lock: 'nursery', zone: [1.1, 0, 2.5, 0.6], spawn: [1.8, 1.25], gate: { plane: 'y', at: 0, u0: 1.1, u1: 2.5, h: 104, kind: 'metal' } }],
    // Assistent (Andre): schreibt am Platz mit, prüft das Regal und die Kisten, Klemmbrett immer in der Hand ('carry' = Laufen mit Klemmbrett)
    // Prof. Noah: steht (14 hoch) auf dem Pult, daher 14/32 Kacheln nach hinten versetzt, damit er an derselben Stelle im Bild steht
    film: FS,   // Riesenbildschirm: Film darauf (src/film.js)
    workers: [{ look: 'ez', at: [PX + 2.6 - 14 / 32, PY + 3.6 + ND - 14 / 32], steps: [['do', 'idle', 600, '+y']] },
      { look: 'assist', at: [14.2, 7.0], steps: [['do', 'idle', 8, '+x'], ['go', 13.6, 4.2, 'carry'], ['do', 'idle', 4, '+x'],
      ['go', 15.6, 5.5, 'carry'], ['do', 'idleBack', 3, '-y'], ['go', 14.2, 7.0, 'carry'], ['do', 'idle', 7, '+x']] }],
    start: [8.0, 11.0] };
};

// =====================================================================
// Bild 2: Werkstatt und Labor, groß, nur ein Ausschnitt; am Eingang der Q-Typ
// =====================================================================
const werkstatt = (draw = true) => {
  seed = 33;
  const T = ROCK.work, X = 26, Y = 15, WH = 220;
  const { s: shell, atL, atR } = roomShell(X, Y, WH, T, { band: 50 });
  let back = shell;
  const S = scene();
  // Boden: Metallplatten, gelb-schwarze Fahrspur
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], T.floor);
  for (let i = 1; i < X; i++) back += line(P(i, 0), P(i, Y), T.floorL, 1.2);
  for (let j = 1; j < Y; j++) back += line(P(0, j), P(X, j), T.floorL, 1.2);
  for (let i = 0; i < X; i += 0.8) back += poly([P(i, 8.4), P(i + 0.4, 8.4), P(i + 0.4, 8.7), P(i, 8.7)], C.ochre) + poly([P(i + 0.4, 8.4), P(i + 0.8, 8.4), P(i + 0.8, 8.7), P(i + 0.4, 8.7)], C.ink);
  // Arbeitslicht oben an beiden Wänden, Kranschiene
  back += line(atR(0, 186), atR(X, 186), C.warm, 4) + line(atL(0, 186), atL(Y, 186), C.warm, 4);
  back += line(P(0, 5.5, 200), P(X, 5.5, 200), C.steelD, 8) + line(P(0, 5.5, 202), P(X, 5.5, 202), C.steelL, 2);

  // Eingang links (aus der Höhle)
  const door = [atL(9.4, 0), atL(12.2, 0), atL(12.2, 96), atL(11.6, 108), atL(10.0, 108), atL(9.4, 96)];
  back += poly(door, ROCK.cave.cut) + poly(door, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
  for (let k = 0; k < 7; k++) back += poly([atL(9.4 + k * 0.4, 112), atL(9.6 + k * 0.4, 112), atL(9.6 + k * 0.4, 118), atL(9.4 + k * 0.4, 118)], k % 2 ? C.ink : C.ochre);
  // Regal mit Teilekisten an der linken Wand (hinten)
  { const cols = [[C.coral, C.coralD], [C.ochre, C.ochreD], [C.teal, C.tealD], [C.metalL, C.steel]];
    const lv = [4, 32, 60, 88].map((z, i) => [0, 1, 2, 3].map((k) => [k / 3, 0.62, 16, ...cols[(k + i) % 4]]));
    S.putAbs(1.1, 4.8, openShelf(0.2, 1.4, 0.95, 3.4, 114, [4, 32, 60, 88], 'x', lv), box2(0, 1.3, 1.2, 4.9)); }

  // Rechte Wand: Deko (Andre: Erfindungen gibt es im Menü beim Q-Typ, die Wand zeigt keine Liste): Baupläne, Werkzeugwand, Pinnwand
  { const W = (u, z) => atR(u, z), quad = (u0, u1, z0, z1, col, ex = '') => poly([W(u0, z0), W(u1, z0), W(u1, z1), W(u0, z1)], col, ex);
    const ln = (pts2, col, w2 = 1.6) => `<polyline points="${pts(pts2.map(([u, z]) => W(u, z)))}" fill="none" stroke="${col}" stroke-width="${w2}" stroke-linejoin="round"/>`;
    back += line(atR(2.3, 150), atR(13.9, 150), C.screen, 3);
    const blueprint = (u, kind) => {
      let o = quad(u - 0.08, u + 2.08, 58, 132, C.steelL) + quad(u, u + 2, 64, 126, '#2F5F78');
      for (let k = 1; k < 5; k++) o += ln([[u + k * 0.4, 64], [u + k * 0.4, 126]], '#4D7D96', 0.8);
      for (let k = 1; k < 4; k++) o += ln([[u, 64 + k * 15.5], [u + 2, 64 + k * 15.5]], '#4D7D96', 0.8);
      const L = '#E6F2F2';
      if (kind === 0) {   // Robo-Hund von der Seite
        o += ln([[u + 0.3, 76], [u + 0.4, 90], [u + 1.4, 90], [u + 1.5, 76]], L) + ln([[u + 0.4, 90], [u + 0.45, 100], [u + 1.35, 100], [u + 1.4, 90]], L) +
          ln([[u + 1.35, 100], [u + 1.7, 108], [u + 1.85, 102], [u + 1.5, 96]], L) + ln([[u + 0.4, 98], [u + 0.15, 106]], L);
      } else {            // Zahnrad und Maßlinien
        const cu = u + 0.9, cz = 96, ring = [];
        for (let k = 0; k <= 16; k++) { const an = k / 16 * Math.PI * 2, r = k % 2 ? 0.42 : 0.55; ring.push([cu + Math.cos(an) * r, cz + Math.sin(an) * r * 30]); }
        o += ln(ring, L) + ln([[u + 1.55, 80], [u + 1.55, 112]], L, 1) + ln([[u + 1.45, 80], [u + 1.65, 80]], L, 1) + ln([[u + 1.45, 112], [u + 1.65, 112]], L, 1);
      }
      return o + quad(u + 0.2, u + 0.9, 118, 122, L, ' opacity="0.8"');
    };
    back += blueprint(2.6, 0) + blueprint(5.2, 1);
    // Werkzeugwand: Lochplatte mit Schatten der Werkzeuge
    { const u = 8.0; back += quad(u - 0.08, u + 2.48, 56, 134, C.steelD) + quad(u, u + 2.4, 62, 128, '#B9AE98');
      for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const [x, y] = W(u + 0.15 + i * 0.27, 66 + j * 9.5); back += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="0.9" fill="#8E846F"/>`; }
      back += ln([[u + 0.4, 120], [u + 0.4, 84]], C.ink, 3) + ln([[u + 0.25, 84], [u + 0.55, 84]], C.ink, 4) + ln([[u + 0.9, 120], [u + 0.9, 92]], C.coral, 3) + ln([[u + 0.8, 92], [u + 1.0, 92]], C.coral, 5) +
        ln([[u + 1.4, 118], [u + 1.4, 88], [u + 1.55, 84], [u + 1.65, 88], [u + 1.65, 118]], C.metalL, 2.4) + ln([[u + 2.0, 122], [u + 2.0, 96]], C.ochre, 3.6) + ln([[u + 1.9, 96], [u + 2.1, 96]], C.ink, 3); }
    // Pinnwand mit Zetteln und Fotos
    { const u = 11.2; back += quad(u - 0.08, u + 2.28, 60, 128, C.steelL) + quad(u, u + 2.2, 66, 122, '#B98A5A');
      for (const [du, dz, col] of [[0.15, 98, C.cream], [0.75, 104, '#F2E4A6'], [1.4, 96, C.cream], [0.35, 72, '#CFE7E0'], [1.15, 74, C.cream]]) back += quad(u + du, u + du + 0.55, dz, dz + 15, col) + quad(u + du + 0.22, u + du + 0.32, dz + 13, dz + 15, C.coral); }
    // warme Arbeitslampen über der Wand
    for (const u of [3.6, 6.2, 9.2, 12.3]) { const [lx, ly] = atR(u, 142); back += `<rect x="${lx - 5}" y="${ly - 4}" width="10" height="5" fill="${C.ink}"/><rect x="${lx - 4}" y="${ly + 1}" width="8" height="2" fill="${C.warm}"/>`; }
  }

  // Labor hinten rechts hinter Glas
  const LB = { x: 15.5, y: 0.3, w: 8.0, d: 4.6, h: 120 };
  let lab = box(LB.x, LB.y, LB.w, LB.d, 0, 2, '#DCD7CC', '#C9C3B6', '#C9C3B6');
  for (const [tx, ty] of [[16.6, 1.2], [18.0, 1.2], [19.4, 1.2]]) {
    lab += poly(isoCircle(tx, ty, 0.5, 2, 20), C.steelD) + poly(isoCircle(tx, ty, 0.42, 2, 20), C.glass, ' fill-opacity="0.5"');
    const [x, y] = P(tx, ty, 2);
    lab += `<rect x="${x - 19}" y="${y - 86}" width="38" height="86" fill="${C.glass}" fill-opacity="0.35"/><path d="M${x} ${y - 6} L${x} ${y - 40} M${x} ${y - 24} L${x - 10} ${y - 34} M${x} ${y - 30} L${x + 10} ${y - 44}" stroke="${C.leafD}" stroke-width="2"/><circle cx="${x - 10}" cy="${y - 36}" r="6" fill="${C.leafL}"/><circle cx="${x + 10}" cy="${y - 46}" r="7" fill="${C.leaf}"/><circle cx="${x}" cy="${y - 44}" r="5" fill="${C.leafL}"/>`;
    lab += `<rect x="${x - 4}" y="${y - 70}" width="2" height="2" fill="${C.glow}"/><rect x="${x + 6}" y="${y - 58}" width="2" height="2" fill="${C.glow}"/>`;
    lab += poly(isoCircle(tx, ty, 0.5, 88, 20), C.steel) + `<rect x="${x - 19}" y="${y - 92}" width="38" height="6" fill="${C.steelL}"/>`;
  }
  lab += box(19.8, 0.8, 3.2, 0.9, 2, 30, '#EFEBE2', '#D4CDBE', '#C2BAA9');
  { const [x, y] = P(20.4, 1.2, 32); lab += `<path d="M${x - 4} ${y} L${x + 6} ${y} M${x} ${y} L${x} ${y - 18} L${x + 6} ${y - 24}" stroke="${C.ink}" stroke-width="3" fill="none"/><rect x="${x + 4}" y="${y - 28}" width="5" height="7" fill="${C.ink}"/>`; }
  { const [x, y] = P(21.8, 1.1, 32); lab += `<circle cx="${x}" cy="${y - 6}" r="5" fill="${C.coral}"/><rect x="${x - 2}" y="${y - 16}" width="4" height="8" fill="${C.coral}"/><circle cx="${x + 12}" cy="${y - 2}" r="4" fill="${C.ochre}"/><rect x="${x + 22}" y="${y - 10}" width="12" height="10" fill="${C.screenD}"/>`; }
  lab += `<g transform="translate(${P(21.4, 2.6)[0]} ${P(21.4, 2.6)[1]})">${fig(scientist({ hair: '#C9C2B4', hairD: '#A8A092', skin: ['#D8A27C', '#C08862'] }))}</g>`;
  lab += poly([P(LB.x, LB.y + LB.d, 2), P(LB.x + LB.w, LB.y + LB.d, 2), P(LB.x + LB.w, LB.y + LB.d, LB.h), P(LB.x, LB.y + LB.d, LB.h)], C.glass, ' fill-opacity="0.25"');
  for (let k = 0; k <= 8; k++) lab += line(P(LB.x + LB.w * k / 8, LB.y + LB.d, 2), P(LB.x + LB.w * k / 8, LB.y + LB.d, LB.h), C.metal, 2.2);
  lab += line(P(LB.x, LB.y + LB.d, LB.h), P(LB.x + LB.w, LB.y + LB.d, LB.h), C.metal, 3) + line(P(LB.x, LB.y + LB.d, 2), P(LB.x, LB.y, 2), C.metal, 2) + line(P(LB.x, LB.y + LB.d, 2), P(LB.x, LB.y + LB.d, LB.h), C.metal, 3);
  lab += poly([P(LB.x + LB.w, LB.y + LB.d, 2), P(LB.x + LB.w, LB.y, 2), P(LB.x + LB.w, LB.y, LB.h), P(LB.x + LB.w, LB.y + LB.d, LB.h)], C.glassD, ' fill-opacity="0.3"');
  for (let k = 0; k <= 3; k++) lab += line(P(LB.x + LB.w, LB.y + LB.d * (1 - k / 3), 2), P(LB.x + LB.w, LB.y + LB.d * (1 - k / 3), LB.h), C.metalD, 2.2);
  lab += line(P(LB.x + LB.w, LB.y + LB.d, LB.h), P(LB.x + LB.w, LB.y, LB.h), C.metalD, 3);
  lab += poly([P(16.0, LB.y + LB.d, 96), P(18.2, LB.y + LB.d, 96), P(18.2, LB.y + LB.d, 108), P(16.0, LB.y + LB.d, 108)], C.teal);
  S.putAbs(LB.x + LB.w, LB.y + LB.d, lab, box2(LB.x, 0, LB.x + LB.w + 0.1, LB.y + LB.d + 0.1));

  // ---- Geräte ----
  // Werkbank: Schubladen, Schraubstock, Werkzeugwand mit hängendem Werkzeug, Gelenklampe, Bildschirm mit Tastatur, Teileschale
  const bench = (x, y, o = {}) => {
    let s = box(x, y, 2.8, 1.1, 0, 30, '#9AA6AD', C.metal, C.metalD);
    s += poly([P(x, y + 1.1, 30), P(x + 2.8, y + 1.1, 30), P(x + 2.8, y + 1.1, 26), P(x, y + 1.1, 26)], '#B98A55');   // Holzkante
    for (let k = 0; k < 3; k++) { const u0 = x + 0.15 + k * 0.9;
      s += poly([P(u0, y + 1.1, 6), P(u0 + 0.8, y + 1.1, 6), P(u0 + 0.8, y + 1.1, 22), P(u0, y + 1.1, 22)], '#6C7E88');
      s += line(P(u0 + 0.3, y + 1.1, 16), P(u0 + 0.5, y + 1.1, 16), C.ink, 2); }
    // Werkzeugwand hinten auf der Bank
    s += poly([P(x + 0.1, y + 0.1, 30), P(x + 2.0, y + 0.1, 30), P(x + 2.0, y + 0.1, 74), P(x + 0.1, y + 0.1, 74)], C.steelL);
    const t = (u, z, svg) => { const [px, py] = P(x + u, y + 0.1, z); return `<g transform="translate(${px} ${py}) matrix(1 0.5 0 1 0 0)">${svg}</g>`; };
    s += t(0.4, 66, `<rect x="-1.5" y="0" width="3" height="16" fill="${C.metalL}"/><path d="M-4 0 L4 0 L4 4 L1.5 4 L1.5 2 L-1.5 2 L-1.5 4 L-4 4 Z" fill="${C.metalL}"/>`);
    s += t(0.8, 68, `<rect x="-1.2" y="0" width="2.4" height="18" fill="#B98A55"/><rect x="-5" y="-2" width="10" height="5" fill="${C.ink}"/>`);
    s += t(1.2, 66, `<rect x="-1" y="6" width="2" height="12" fill="${C.metalL}"/><rect x="-2.5" y="0" width="5" height="7" fill="${C.coral}"/>`);
    s += t(1.6, 66, `<path d="M-5 0 L5 0 L3 14 L-3 14 Z" fill="none" stroke="${C.ochre}" stroke-width="2"/>`);
    // Schraubstock
    s += box(x + 0.2, y + 0.6, 0.5, 0.35, 30, 10, C.steelL, C.steel, C.steelD) + box(x + 0.25, y + 0.95, 0.4, 0.15, 30, 7, C.steelL, C.steelL, C.steel);
    // Teileschale
    s += box(x + 1.0, y + 0.6, 0.6, 0.35, 30, 3, C.steelD, C.steel, C.steelD);
    for (let k = 0; k < 5; k++) { const [px, py] = P(x + 1.1 + k * 0.1, y + 0.75, 33); s += `<circle cx="${px}" cy="${py - 1}" r="1.6" fill="${[C.ochre, C.coral, C.screen, C.metalL, C.ochre][k]}"/>`; }
    // Gelenklampe mit Lichtkegel
    { const [px, py] = P(x + 2.0, y + 0.4, 30);
      s += `<path d="M${px - 6} ${py + 2} L${px + 6} ${py + 2} L${px + 10} ${py + 12} L${px - 18} ${py + 12} Z" fill="${C.warm}" opacity="0.18"/><path d="M${px} ${py} L${px - 4} ${py - 22} L${px - 16} ${py - 30}" stroke="${C.ink}" stroke-width="2" fill="none"/><path d="M${px - 22} ${py - 32} L${px - 10} ${py - 34} L${px - 12} ${py - 26} Z" fill="${C.ochre}"/><rect x="${px - 3}" y="${py - 2}" width="6" height="3" fill="${C.ink}"/>`; }
    if (o.screen) { const [sx, sy] = P(x + 2.4, y + 0.35, 30);
      s += `<rect x="${sx - 1.5}" y="${sy - 12}" width="3" height="12" fill="${C.ink}"/><path d="M${sx - 14} ${sy - 36} L${sx + 16} ${sy - 21} L${sx + 16} ${sy - 4} L${sx - 14} ${sy - 19} Z" fill="${C.ink}"/><path d="M${sx - 12} ${sy - 33} L${sx + 14} ${sy - 20} L${sx + 14} ${sy - 7} L${sx - 12} ${sy - 20} Z" fill="${C.screen}"/><path d="M${sx - 8} ${sy - 27} L${sx + 4} ${sy - 21} M${sx - 8} ${sy - 22} L${sx + 8} ${sy - 14}" stroke="${C.tealD}" stroke-width="1.4"/>`;
      const [kx, ky] = P(x + 2.2, y + 0.85, 30); s += `<path d="M${kx - 10} ${ky - 1} L${kx + 4} ${ky + 6} L${kx + 12} ${ky + 2} L${kx - 2} ${ky - 5} Z" fill="${C.ink}"/>`; }
    return s;
  };
  S.putAbs(10.8, 5.1, bench(8.0, 4.0, { screen: true }), box2(8.0, 4.0, 10.8, 5.1));
  S.putAbs(13.6, 11.5, bench(10.8, 10.4, { screen: true }), box2(10.8, 10.4, 13.6, 11.5));

  // 3D-Drucker: Glaskasten, halb gedrucktes Teil, Düse, Statuslicht
  { let p = box(12.6, 3.6, 1.2, 1.0, 0, 18, C.steel, C.steelL, C.steelD);
    const [cx, cy] = P(13.2, 4.1, 18);
    p += `<path d="M${cx - 10} ${cy} L${cx + 6} ${cy + 6} L${cx + 12} ${cy} L${cx} ${cy - 6} Z" fill="${C.teal}"/><path d="M${cx - 10} ${cy} L${cx + 6} ${cy + 6} L${cx + 6} ${cy - 4} L${cx - 10} ${cy - 10} Z" fill="${C.tealD}"/>`;
    p += `<rect x="${cx - 2}" y="${cy - 30}" width="4" height="10" fill="${C.ink}"/><path d="M${cx - 2} ${cy - 20} L${cx + 2} ${cy - 20} L${cx} ${cy - 15} Z" fill="${C.coral}"/>`;
    p += poly([P(12.6, 4.6, 18), P(13.8, 4.6, 18), P(13.8, 4.6, 62), P(12.6, 4.6, 62)], C.glass, ' fill-opacity="0.3"') + poly([P(13.8, 4.6, 18), P(13.8, 3.6, 18), P(13.8, 3.6, 62), P(13.8, 4.6, 62)], C.glassD, ' fill-opacity="0.35"');
    p += box(12.6, 3.6, 1.2, 1.0, 62, 6, C.steelL, C.steel, C.steelD);
    const [lx, ly] = P(13.8, 4.6, 10); p += `<circle cx="${lx - 4}" cy="${ly}" r="2.4" fill="${C.screen}"/>`;
    S.putAbs(13.8, 4.6, p, box2(12.6, 3.6, 13.8, 4.6)); }

  // Montagestand: halb gebauter Robo-Hund, offene Klappe, Kabel zum Diagnosewagen, Funken
  S.putT(8.2, 12.2, `${shadow(28)}${box(-0.8, -0.5, 1.6, 1.0, 0, 16, C.steelL, C.steel, C.steelD)}
    <rect x="-3" y="-34" width="6" height="18" fill="${C.steelD}"/>
    <g transform="translate(0 -34)"><path d="M-26 0 L-24 -12 L-20 -20 L-6 -22 L12 -22 L18 -30 L28 -28 L28 -18 L20 -14 L20 0 L15 0 L14 -10 L-12 -10 L-14 0 Z" fill="${C.metalL}"/>
      <path d="M-8 -20 L6 -20 L6 -10 L-8 -10 Z" fill="${C.steelD}"/><path d="M-6 -18 L4 -12 M4 -18 L-6 -12" stroke="${C.coral}" stroke-width="1.2"/><path d="M-8 -20 L-14 -30 L0 -30 L6 -20 Z" fill="${C.metal}"/>
      <circle cx="23" cy="-24" r="2.4" fill="${C.screen}"/><path d="M-20 -20 L-28 -28" stroke="${C.metalL}" stroke-width="3"/></g>
    <path d="M-2 -46 C-20 -40 -30 -20 -46 -14" stroke="${C.ink}" stroke-width="2" fill="none"/>
    <g fill="${C.ochre}"><path d="M10 -64 L12 -70 L14 -64 L20 -62 L14 -60 L12 -54 L10 -60 L4 -62 Z"/><circle cx="22" cy="-72" r="1.6"/><circle cx="4" cy="-74" r="1.4"/><circle cx="18" cy="-54" r="1.2"/></g>`, false, box2(7.4, 11.7, 9.0, 12.7));
  S.putT(6.6, 12.9, `${shadow(14)}${box(-0.35, -0.3, 0.7, 0.6, 4, 30, C.steelL, C.steel, C.steelD)}<circle cx="-6" cy="2" r="3" fill="${C.ink}"/><circle cx="8" cy="0" r="3" fill="${C.ink}"/><path d="M-12 -52 L12 -40 L12 -26 L-12 -38 Z" fill="${C.ink}"/><path d="M-10 -49 L10 -39 L10 -29 L-10 -39 Z" fill="${C.screenD}"/><path d="M-8 -42 L-4 -44 L0 -38 L4 -42 L8 -36" stroke="${C.glow}" stroke-width="1.2" fill="none"/>`, false, box2(6.25, 12.6, 6.95, 13.2));

  // Industrie-Roboterarm mit Sicherheitszone, hält ein Bauteil
  { let a = '';
    for (let i = 0; i < 2.4; i += 0.3) a += poly([P(15.6 + i, 6.6), P(15.75 + i, 6.6), P(15.75 + i, 6.75), P(15.6 + i, 6.75)], C.ochre) + poly([P(15.6 + i, 9.0), P(15.75 + i, 9.0), P(15.75 + i, 9.15), P(15.6 + i, 9.15)], C.ochre);
    S.putAbs(18, 9.15, a, DECAL); }
  S.putT(16.8, 7.8, `${shadow(22)}${box(-0.45, -0.45, 0.9, 0.9, 0, 12, C.steelL, C.steel, C.steelD)}
    <path d="M0 -12 L0 -62 L-40 -98 L-26 -122" stroke="${C.coralD}" stroke-width="14" fill="none" stroke-linejoin="round"/>
    <path d="M0 -12 L0 -62 L-40 -98 L-26 -122" stroke="${C.coral}" stroke-width="9" fill="none" stroke-linejoin="round"/>
    <circle cx="0" cy="-62" r="8" fill="${C.steel}"/><circle cx="-40" cy="-98" r="7" fill="${C.steel}"/><circle cx="0" cy="-62" r="3" fill="${C.metalL}"/><circle cx="-40" cy="-98" r="3" fill="${C.metalL}"/>
    <path d="M-30 -126 L-20 -116 M-28 -114 L-18 -124" stroke="${C.ink}" stroke-width="3.5"/><rect x="-24" y="-124" width="14" height="10" fill="${C.teal}" transform="rotate(-20 -17 -119)"/>
    <path d="M6 -14 C14 -30 10 -50 4 -60" stroke="${C.ink}" stroke-width="2" fill="none"/>`, false, box2(15.6, 6.6, 17.9, 9.1));

  // Kran: Laufkatze auf der Schiene, Kette, Haken mit Kiste
  { const [x, y] = P(7.4, 5.5, 200), [bx, by] = P(7.4, 5.5, 96);
    S.putAbs(7.4, 5.6, `<rect x="${x - 14}" y="${y - 4}" width="28" height="12" fill="${C.ochre}"/><rect x="${x - 14}" y="${y + 4}" width="28" height="4" fill="${C.ochreD}"/>
      <line x1="${x}" y1="${y + 8}" x2="${bx}" y2="${by - 14}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="4 2"/>
      <path d="M${bx - 4} ${by - 14} L${bx + 4} ${by - 14} L${bx + 4} ${by - 8} C${bx + 4} ${by - 2} ${bx - 6} ${by - 2} ${bx - 6} ${by - 7}" stroke="${C.ink}" stroke-width="2.4" fill="none"/>
      <path d="M${bx - 6} ${by - 7} L${bx - 22} ${by + 6} M${bx - 6} ${by - 7} L${bx + 12} ${by + 4}" stroke="${C.ink}" stroke-width="1.4"/>
      <g transform="translate(${bx - 4} ${by + 34})">${box(-0.4, -0.4, 0.8, 0.8, 0, 26, C.coral, C.coral, C.coralD)}</g>`, { foot: null, over: true }); }

  // Testkammer: Glaskasten mit Warnlicht, darin qualmt ein Prototyp
  { let k = box(21.2, 8.8, 1.6, 1.4, 0, 8, C.steelL, C.steel, C.steelD);
    const [px, py] = P(22.0, 9.5, 8);
    k += `<path d="M${px - 8} ${py} L${px - 2} ${py - 12} L${px + 8} ${py - 8} L${px + 6} ${py} Z" fill="${C.teal}"/><circle cx="${px + 2}" cy="${py - 24}" r="8" fill="#DDD8CC" opacity="0.85"/><circle cx="${px - 6}" cy="${py - 36}" r="7" fill="#DDD8CC" opacity="0.7"/><circle cx="${px + 4}" cy="${py - 46}" r="6" fill="#DDD8CC" opacity="0.55"/>`;
    k += poly([P(21.2, 10.2, 8), P(22.8, 10.2, 8), P(22.8, 10.2, 66), P(21.2, 10.2, 66)], C.glass, ' fill-opacity="0.3"') + poly([P(22.8, 10.2, 8), P(22.8, 8.8, 8), P(22.8, 8.8, 66), P(22.8, 10.2, 66)], C.glassD, ' fill-opacity="0.35"');
    k += line(P(21.2, 10.2, 8), P(21.2, 10.2, 66), C.steel, 2.5) + line(P(22.8, 10.2, 8), P(22.8, 10.2, 66), C.steel, 2.5) + line(P(22.8, 8.8, 8), P(22.8, 8.8, 66), C.steel, 2.5);
    k += box(21.2, 8.8, 1.6, 1.4, 66, 5, C.steelL, C.steel, C.steelD);
    const [wx, wy] = P(22.0, 9.5, 71); k += `<rect x="${wx - 4}" y="${wy - 10}" width="8" height="10" fill="${C.coral}"/><circle cx="${wx}" cy="${wy - 10}" r="9" fill="${C.coral}" opacity="0.25"/>`;
    S.putAbs(22.8, 10.2, k, box2(21.2, 8.8, 22.8, 10.2)); }

  // Q-Typ am Eingang: Ausgabetisch mit Schubladen, Lampe, drei Prototypen unter Tüchern
  { let t = box(2.0, 6.4, 3.6, 1.2, 0, 30, '#9AA6AD', C.metal, C.metalD);
    t += poly([P(2.0, 7.6, 30), P(5.6, 7.6, 30), P(5.6, 7.6, 26), P(2.0, 7.6, 26)], '#B98A55');
    for (let k = 0; k < 4; k++) { const u0 = 2.12 + k * 0.87; t += poly([P(u0, 7.6, 6), P(u0 + 0.78, 7.6, 6), P(u0 + 0.78, 7.6, 22), P(u0, 7.6, 22)], '#6C7E88') + line(P(u0 + 0.28, 7.6, 16), P(u0 + 0.5, 7.6, 16), C.ink, 2); }
    const cloth = (tx, ty, col, colL, colD, h = 22) => { const [x, y] = P(tx, ty, 30); return `<path d="M${x - 16} ${y} L${x - 10} ${y - h} L${x + 4} ${y - h - 6} L${x + 14} ${y - h + 2} L${x + 16} ${y} L${x} ${y + 6} Z" fill="${col}"/><path d="M${x - 16} ${y} L${x - 10} ${y - h} L${x + 4} ${y - h - 6} L${x - 2} ${y - 4} Z" fill="${colL}"/><path d="M${x + 16} ${y} L${x} ${y + 6} L${x + 4} ${y - 8} Z" fill="${colD}"/>`; };
    t += cloth(2.7, 7.0, C.coral, '#F09E86', C.coralD) + cloth(3.8, 7.0, C.teal, '#57B3AE', C.tealD, 28) + cloth(4.9, 7.0, C.ochre, '#F2D27E', C.ochreD, 18);
    { const [px, py] = P(5.4, 6.6, 30); t += `<path d="M${px} ${py} L${px - 2} ${py - 24} L${px - 12} ${py - 32}" stroke="${C.ink}" stroke-width="2" fill="none"/><path d="M${px - 18} ${py - 34} L${px - 6} ${py - 36} L${px - 8} ${py - 28} Z" fill="${C.ochre}"/>`; }
    S.putAbs(5.6, 7.6, t, box2(2.0, 6.4, 5.6, 7.6)); }
  S.putT(3.6, 5.4, fig(qType()), false, SKIP);   // im Spiel animiert (workers, look 'q')
  S.putT(3.0, 9.8, fig(girl()), true, SKIP);

  // Kisten, Pflanzen, Lichtflecken
  S.putT(7.0, 1.6, `${shadow(16)}${box(-0.4, -0.4, 0.8, 0.8, 0, 24, C.coral, C.coral, C.coralD)}`, false, box2(6.6, 1.2, 7.4, 2.0));
  S.putT(6.2, 1.4, `${shadow(14)}${box(-0.3, -0.3, 0.6, 0.6, 0, 18, C.ochre, C.ochre, C.ochreD)}`, false, box2(5.9, 1.1, 6.5, 1.7));
  S.putT(1.0, 13.8, bigPlant(1.0, C.steel, C.steelD));
  S.putT(14.4, 13.6, bigPlant(0.9, C.steel, C.steelD));
  for (const [tx, ty] of [[7.0, 7.0], [15.0, 8.6], [9.0, 2.6]]) S.putAbs(tx - 1.6, ty - 1.6, poly(isoCircle(tx, ty, 1.6, 0, 24), C.warm, ' opacity="0.12"'), DECAL);

  const c = P(9.5, 7.5);
  if (draw) finish('zuflucht-berg-werkstatt', [c[0] + 60, c[1] - 60, 1280, 720], T.cut, back + S.svg() + roomCut(X, Y, WH, T), 'Im Berg: Werkstatt und Labor (Ausschnitt), am Eingang der Q-Typ');
  return { id: 'workshop', X, Y, sky: T.cut, bg: back, room: S.items(), front: roomCut(X, Y, WH, T),
    walk: { rects: [[0.4, 0.4, X, Y]], holes: [] },
    // Deko-Leute (Andre, plan.md 7.0): einfache Abläufe in Schleife, Aussehen und Bewegungen in stil-tests/worker.cjs.
    // ['go', tx, ty, 'carry'?] läuft hin (Wegsuche im Spiel), ['do', anim, Sekunden, Blick] arbeitet; Blick +x/+y vorn, -x/-y von hinten
    workers: [
      { look: 'q', at: [3.6, 5.4], steps: [['do', 'idle', 600, '+x']] },
      { look: 'mechA', at: [6.8, 11.8], steps: [['do', 'work', 9, '+x'], ['go', 1.8, 3.1], ['do', 'reach', 3.5, '-x'], ['go', 6.8, 11.8, 'carry'], ['do', 'work', 10, '+x'], ['do', 'idle', 2, '+y']] },
      { look: 'mechB', at: [9.4, 5.8], steps: [['do', 'workBack', 9, '-y'], ['go', 12.7, 5.3], ['do', 'idleBack', 4, '-y'], ['go', 12.2, 12.1], ['do', 'workBack', 9, '-y'], ['do', 'idle', 2, '+x'], ['go', 9.4, 5.8]] },
      { look: 'tech', at: [20.4, 9.5], steps: [['do', 'tablet', 7, '+x'], ['go', 12.3, 1.3], ['do', 'idleBack', 4, '-y'], ['go', 15.6, 9.2], ['do', 'tablet', 5, '+x'], ['go', 20.4, 9.5]] },
    ],
    names: [{ key: 'npcQ', at: [3.6, 5.4], z: 0 }],
    // Q ansprechen (E vor seinem Ausgabetisch): Erfindungen mit Wissen bauen (src/ui/qPanel.js)
    spots: [{ tag: 'q', at: [3.6, 8.4], r: 1.9, label: 'actQ', icon: 'wrench' }],
    doors: [{ id: 'cave', to: 'cave', zone: [0, 9.6, 0.6, 12.0], spawn: [1.3, 10.8], gate: { plane: 'x', at: 0, u0: 9.7, u1: 11.9, h: 92, kind: 'metal' } }], start: [3.0, 10.4] };
};

// =====================================================================
// Bild 4: Aufenthaltsbereich im Glaskorridor, unten im Tal
// =====================================================================
const korridor = (draw = true) => {
  seed = 55;
  const X = 11, Y = 8, GH = 112;
  const B = scene(), F = scene();   // B: hinter den Glaswänden, F: davor und innen
  let g = poly([P(-40, -40), P(50, -40), P(50, 50), P(-40, 50)], '#557F4C');
  for (let i = 0; i < 520; i++) { const tx = -18 + rnd() * 44, ty = -18 + rnd() * 44, r = 0.4 + rnd() * 1.1; g += poly(isoCircle(tx, ty, r, 0, 7), ['#4A7344', '#5E8A52', '#4F7A47', '#64904F'][i % 4]); }
  // Gehege hinter der Glaswand: Lichtung mit Nestern, Weg vom Tor. CL: Mitte und Halbachsen der drei Ausbaustufen
  // (größer seit 9. Dezember 2026, Andre: Dodos und Rallen wirkten gequetscht; nach hinten und links, rechts ist der Wald)
  const CL = [[5.6, -5.2, 5.0, 3.3], [5.4, -5.9, 5.8, 4.0], [5.2, -6.5, 6.5, 4.6]];
  g += poly(isoCircle(CL[0][0], CL[0][1], CL[0][2] + 0.4, 0, 30, CL[0][3] + 0.4), '#7FA86B');
  for (let i = 0; i < 30; i++) { const a = rnd() * 6.28, r = rnd(); g += poly(isoCircle(CL[0][0] + Math.cos(a) * CL[0][2] * 0.9 * r, CL[0][1] + Math.sin(a) * CL[0][3] * 0.92 * r, 0.3 + rnd() * 0.4, 0, 6), '#8DB678'); }
  g += poly([P(8.0, 0), P(9.4, 0), P(9.2, -2.6), P(8.2, -2.6)], '#C9B48E');
  for (const [tx, ty] of [[4.0, -4.4], [8.2, -5.6]]) { const [x, y] = P(tx, ty); g += `<ellipse cx="${x}" cy="${y - 3}" rx="16" ry="7" fill="${C.trunk}"/><ellipse cx="${x}" cy="${y - 5}" rx="11" ry="4" fill="#8E5E32"/><ellipse cx="${x + 2}" cy="${y - 9}" rx="5" ry="6.5" fill="${C.cream}"/>`; }
  // Elefantenvogel-Wiese: Erdhügel mit Nest (Mitte, Höhe), Wasserloch (Mitte, Halbachsen). Ohne rnd(), damit der übrige
  // Dschungel bleibt, wie er war
  const GN = [-5.3, 15.4], GN_H = 24, GW = [-2.1, 18.7, 1.15, 0.95];
  // Elefantenvogel-Wiese: heller Grasboden, Weg vom Tor
  g += poly(isoCircle(-4.0, 16.7, 4.8, 0, 32, 4.8), '#7FA86B');
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = rnd(); g += poly(isoCircle(-4.0 + Math.cos(a) * 4.0 * r, 16.7 + Math.sin(a) * 4.0 * r, 0.3 + rnd() * 0.4, 0, 6), '#8DB678'); }
  g += poly([P(-0.6, 16.0), P(0.8, 16.0), P(0.8, 17.4), P(-0.6, 17.4)], '#C9B48E');
  // Wasserloch: Schlammrand, heller Saum, Wasser, ein paar Lichtstreifen
  g += poly(isoCircle(GW[0], GW[1], GW[2] + 0.35, 0, 26, GW[3] + 0.3), '#8C7A5A') + poly(isoCircle(GW[0], GW[1], GW[2] + 0.1, 0, 26, GW[3] + 0.08), C.foam) + poly(isoCircle(GW[0], GW[1], GW[2], -2, 26, GW[3]), C.water);
  for (let k = 0; k < 4; k++) { const [x, y] = P(GW[0] - 0.5 + [0.2, 0.7, 0.4, 0.9][k], GW[1] - 0.4 + [0.3, 0.1, 0.6, 0.5][k] * 0.8, -2); g += `<path d="M${x - 7} ${y} L${x + 7} ${y}" stroke="${C.foam}" stroke-width="1.4" opacity="0.7"/>`; }
  // Fußspuren rund ums Wasser (drei Zehen)
  for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.4, [x, y] = P(GW[0] + Math.cos(a) * 1.9, GW[1] + Math.sin(a) * 1.6); g += `<path d="M${x} ${y} l-7 -2 M${x} ${y} l-7 2 M${x} ${y} l-6 4" stroke="#5E8A52" stroke-width="1.6" stroke-linecap="round"/>`; }
  // Flusspferde: großer Teich links hinter der Glaswand mit Schlammufer
  g += poly(isoCircle(-4.6, 4.0, 4.0, 0, 34, 3.4), '#8C7A5A') + poly(isoCircle(-4.6, 4.0, 3.6, 0, 34, 3.1), C.foam) + poly(isoCircle(-4.6, 4.0, 3.3, -2, 34, 2.8), C.water);
  for (let k = 0; k < 10; k++) { const [x, y] = P(-6.6 + rnd() * 4, 2.2 + rnd() * 3.6, -2); g += `<path d="M${x - 9} ${y} L${x + 9} ${y}" stroke="${C.foam}" stroke-width="1.5" opacity="0.7"/>`; }
  // Boden des Pavillons: Holzdeck, vordere Kante
  g += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], '#C9A97A');
  for (let j = 0.5; j < Y; j += 0.5) g += line(P(0, j), P(X, j), '#B8976A', 1);
  g += poly([P(0, Y), P(X, Y), P(X, Y, -10), P(0, Y, -10)], '#9C7C52') + poly([P(X, Y), P(X, 0), P(X, 0, -10), P(X, Y, -10)], '#7F6442');
  // Korridor-Arme: breite Glashallen, so hoch wie der Pavillon, große Scheiben
  // door: Tür zum Outback (Australien) in der hinteren Scheibe der linken Halle, gleich hinter dem Pavillon (18. Dezember 2026; Andre: nicht dicht an der Schneetür)
  const RA = { x: X, y: 1.6, w: 16, d: 3.6, gap: [12.6, 14.2] }, LA = { x: 0.8, y: Y, w: 3.6, d: 16, gap: [7.9, 9.5], door: [2.9, 4.5] };
  const arms = [[RA.x, RA.y, RA.w, RA.d], [LA.x, LA.y, LA.w, LA.d]];
  for (const [x, y, w, d] of arms) { g += poly([P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)], '#C9A97A');
    if (w > d) for (let j = y + 0.5; j < y + d; j += 0.5) g += line(P(x, j), P(x + w, j), '#B8976A', 1);
    else for (let i = x + 0.5; i < x + w; i += 0.5) g += line(P(i, y), P(i, y + d), '#B8976A', 1); }

  // Pflanzen ringsum (dicht), nicht im Pavillon, nicht auf Wegen, im Gehege lockerer, vor den Hallen nur niedrig
  // Gehege (Kachel-Vielecke): Dodos und Rallen auf der Lichtung, Skinke am Teich, Papageien hinter der rechten Halle
  const ell = (cx, cy, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 6.283), cy + ry * Math.sin(i / n * 6.283)]);
  const pens = [
    { id: 'clearing', sp: ['dodo', 'rail'], polys: CL.map(([cx, cy, rx, ry]) => ell(cx, cy, rx, ry, 18)), layer: 0 },
    { id: 'hippos', sp: ['hippo'], polys: [[[-10.0, 0.6], [-0.8, 0.6], [-0.8, 7.4], [-10.0, 7.4]], [[-12.6, -0.4], [-0.8, -0.4], [-0.8, 8.8], [-12.6, 8.8]],
      [[-15.2, -1.6], [-0.8, -1.6], [-0.8, 10.2], [-15.2, 10.2]]], water: { e: [-4.6, 4.0, 3.1, 2.6] }, layer: 0 },
    // Endling (plan.md 4.8): eigene Wiese des Elefantenvogels links neben der Halle zum Aufzug, Tor in deren Scheibe; kein Ausbau
    { id: 'giants', sp: ['elephantbird', 'ebchick'], polys: [ell(-4.0, 16.7, 4.4, 4.4, 18)], layer: 0,
      water: { e: [GW[0], GW[1], GW[2] * 0.85, GW[3] * 0.85] }, nest: [...GN, GN_H] },   // Erdhügel mit Nest (dort brütet sie), Wasserloch
    { id: 'forest', sp: ['lemur', 'parrot'], polys: [-4.6, -6.6, -8.6].map((y0) => [[X + 1.0, y0], [X + 14.5, y0], [X + 14.5, RA.y - 0.8], [X + 1.0, RA.y - 0.8]]), layer: 0 },
  ];
  // Ausbau bei Q (PENS in src/collection.js): Stufe 0 ist poly; der Dschungel zwischen den Stufen weicht (cond.below)
  for (const q of pens) q.poly = q.polys[0];
  const inPoly = (pl, x, y) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const penAt = (tx, ty) => pens.find((q) => inPoly(q.poly, tx, ty));
  // Ring des Ausbaus: in welchem Gehege und ab welcher Stufe liegt der Punkt (nur außerhalb von Stufe 0)
  const ringAt = (tx, ty) => { for (const q of pens) for (let k = 1; k < q.polys.length; k++) if (inPoly(q.polys[k], tx, ty)) return { q, k }; return null; };
  const keep = (tx, ty) => { const v = Math.sin(tx * 127.1 + ty * 311.7) * 43758.5453; return v - Math.floor(v); };   // eigener Zufall, ändert den übrigen Dschungel nicht
  const free = (tx, ty) => (tx > -0.6 && tx < X + 0.6 && ty > -0.6 && ty < Y + 0.6) || arms.some(([x, y, w, d]) => tx > x - 0.6 && tx < x + w + 0.6 && ty > y - 0.6 && ty < y + d + 0.6)
    || Math.hypot((tx + 4.6) / 4.2, (ty - 4.0) / 3.6) < 1 || (tx > 7.6 && tx < 9.8 && ty > -3 && ty < 0)
    || (tx > -1.6 && tx < 0.2 && ty > 1.6 && ty < 3.8) || (tx > -1.4 && tx < 0.8 && ty > 15.6 && ty < 17.8) || (tx > X + 12.3 && tx < X + 14.5 && ty > 0.2 && ty < 1.8);
  // Weg zur Outback-Tür: Pflanzen dort fallen weg, ohne die Zufallsfolge zu ändern (sonst wächst der ganze Dschungel anders)
  const toOutback = (tx, ty) => tx > -7 && tx < 1 && ty > Y + LA.door[0] - 0.4 && ty < Y + LA.door[1] + 0.4;
  // Weg hinter der Outback-Tür: rote Erde, führt in den Dschungel (dort liegt der Outback-Bereich)
  g += poly([P(-7, Y + LA.door[0] + 0.1), P(LA.x, Y + LA.door[0] + 0.1), P(LA.x, Y + LA.door[1] - 0.1), P(-7, Y + LA.door[1] - 0.1)], '#C98A5E');
  for (let u = -6.6; u < LA.x; u += 0.9) g += line(P(u, Y + LA.door[0] + 0.15), P(u, Y + LA.door[1] - 0.15), '#B57A50', 1.2);
  const FF = scene();   // vor den vorderen Glaswänden der Hallen
  const behind = (tx, ty) => tx < 0 || ty < 0 || (tx > X && ty < RA.y) || (ty > Y && tx < LA.x);
  for (let i = 0; i < 1100; i++) {
    const tx = -16 + rnd() * 46, ty = -16 + rnd() * 46;
    if (free(tx, ty)) continue;
    const pen = penAt(tx, ty);
    // Kattas und Papageien (Andre: zu voll): lockerer als früher, damit man die Tiere sieht
    if (pen && rnd() < (pen.id === 'forest' ? 0.8 : pen.id === 'giants' ? 0.95 : 0.88)) continue;
    const r = rnd(), v = Math.floor(rnd() * 4);
    let svg;
    if (!behind(tx, ty)) svg = r < 0.5 ? bigFern(0.6 + rnd() * 0.5) : shrub(0.8 + rnd() * 0.5, v);
    else if (r < 0.3) svg = tree(0.85 + rnd() * 0.5, v);
    else if (r < 0.5) svg = broad(0.8 + rnd() * 0.5, v);
    else if (r < 0.64) svg = palm(90 + rnd() * 50, (rnd() - 0.5) * 30, 0);
    else if (r < 0.84) svg = bigFern(0.9 + rnd() * 0.6);
    else svg = shrub(1 + rnd() * 0.6, v);
    // im Ring: die meisten Pflanzen weichen beim Ausbau, ein paar bleiben (so locker wie im Gehege)
    const ring = !pen && ringAt(tx, ty), go = ring && keep(tx, ty) < (ring.q.id === 'forest' ? 0.8 : 0.88);
    // Wald der Kattas: keine breiten Laubkronen (verdecken die Tiere), sondern schlanke Palmen; nah an der Scheibe nur Niedriges.
    // Eigener Zufall (keep), damit der übrige Dschungel gleich bleibt
    if ((pen && pen.id === 'forest') || (ring && ring.q.id === 'forest')) {
      const k = keep(tx + 0.37, ty + 0.11);
      if (ty > RA.y - 3.4) svg = k < 0.5 ? fern(1.0 + k * 0.6) : shrub(0.6 + k * 0.3, v);
      else if (r < 0.5) svg = palm(100 + k * 40, (k - 0.5) * 24, 0);
      else if (r >= 0.64 && r < 0.84) svg = bigFern(0.7 + k * 0.3);
    }
    const flip = rnd() < 0.5;
    if (toOutback(tx, ty)) continue;
    (behind(tx, ty) ? B : FF).putT(tx, ty, svg, flip, go ? { cond: { pen: ring.q.id, below: ring.k } } : undefined);
  }
  // Lichtung: heller Boden wächst mit (Ring um die vorige Stufe, flach)
  { const st = CL.map(([cx, cy, rx, ry]) => [cx, cy, rx + 0.4, ry + 0.4]).map(([cx, cy, r, ry]) => isoCircle(cx, cy, r, 0, 30, ry));
    for (let k = 1; k < st.length; k++) { let o = `<path d="M${pts(st[k])}Z M${pts(st[k - 1])}Z" fill="#7FA86B" fill-rule="evenodd"/>`;
      for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, [cx, cy, r, ry] = CL.slice(1).map(([x, y, rx, ry2]) => [x, y, rx + 0.1, ry2 + 0.2])[k - 1]; o += poly(isoCircle(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * ry * 0.92, 0.3 + rnd() * 0.4, 0, 6), '#8DB678'); }
      B.putAbs(0, 0, o, { decal: true, foot: null, cond: { pen: 'clearing', min: k } }); } }
  // Elefantenvogel-Wiese: Erdhügel mit Nest (sortiert mit den Tieren; die Mutter sitzt im Spiel darauf), Schilf am Wasser,
  // eine Tamarinde wie auf Madagaskar, ein paar Steine
  { const MAD = require('./madagascar.cjs'), H = GN_H;
    let m = `<ellipse cx="4" cy="6" rx="84" ry="30" fill="${C.ink}" opacity="0.15"/>`;
    m += `<path d="M-78 0 C-70 -14 -52 -${H} -30 -${H + 4} L30 -${H + 4} C52 -${H} 70 -14 78 0 C60 22 -60 22 -78 0 Z" fill="#8A6A48"/>`;
    m += `<path d="M78 0 C70 -14 52 -${H} 30 -${H + 4} L18 -${H} C40 -${H - 6} 56 -10 60 12 C70 8 76 4 78 0 Z" fill="#735638"/>`;
    m += `<ellipse cx="0" cy="-${H}" rx="54" ry="22" fill="#7FA86B"/><ellipse cx="-6" cy="-${H + 3}" rx="36" ry="13" fill="#8DB678"/>`;
    for (const [x, y] of [[-48, -14], [-30, -4], [44, -12], [20, 2], [-8, 6]]) m += `<path d="M${x} ${y} l-3 -9 M${x} ${y} l1 -11 M${x} ${y} l5 -8" stroke="#5E8A52" stroke-width="2" stroke-linecap="round"/>`;
    m += `<g transform="translate(0 -${H}) scale(1.25)">${MAD.nest()}</g>`;
    B.putT(GN[0], GN[1], m, false, { foot: { c: GN, r: 1.2 } });
    for (let k = 0; k < 6; k++) { const a = 2.2 + k * 0.32, tx = GW[0] + Math.cos(a) * (GW[2] + 0.3), ty = GW[1] + Math.sin(a) * (GW[3] + 0.25);
      B.putT(tx, ty, `<path d="M0 0 L-3 -22 M2 0 L3 -26 M-1 0 L-8 -17 M3 0 L9 -18" stroke="#6E8A4A" stroke-width="2" stroke-linecap="round"/><ellipse cx="3" cy="-26" rx="1.8" ry="4.5" fill="#8C5E3C"/>`, k % 2 === 0, { foot: { c: [tx, ty], r: 0.15 } }); }
    B.putT(-2.4, 13.4, MAD.tamarind(0), false, { foot: { c: [-2.4, 13.4], r: 0.5 } });
    for (const [tx, ty, k] of [[-7.4, 17.6, 1.1], [-3.6, 20.2, 0.8], [-6.2, 19.2, 0.7]]) B.putT(tx, ty, warmRock(k), k < 1, { foot: { c: [tx, ty], r: 0.5 * k } }); }
  // Tiere im Gehege, einer ganz nah an der Scheibe
  B.putT(5.6, -1.0, fig(dodoFront()), true, SKIP);
  if (draw) { const HP = require('./hippo.cjs'); B.putT(-4.4, 4.2, fig(HP.float(0.3)), false, SKIP); B.putT(-1.8, 1.6, fig(HP.idle(0.2)), true, SKIP); }
  B.putT(4.6, -4.0, fig(dodoBack()), false, SKIP); B.putT(7.6, -5.0, fig(dodoFront()), false, SKIP);

  // Glaswände hinten (y = 0 und x = 0), Tor ins Gehege
  let walls = '';
  const pane = (a, b, fill, op) => poly([P(...a, 6), P(...b, 6), P(...b, GH), P(...a, GH)], fill, ` fill-opacity="${op}"`);
  walls += box(0, -0.15, X, 0.15, 0, 6, C.metalL, C.metal, C.metalD) + box(-0.15, 0, 0.15, Y, 0, 6, C.metalL, C.metal, C.metalD);
  const HG = [1.9, 3.5];   // Tor zu den Flusspferden in der linken Scheibe
  walls += pane([0, 0], [7.6, 0], C.glass, 0.2) + pane([9.8, 0], [X, 0], C.glass, 0.2) + pane([0, 0], [0, HG[0]], C.glassL, 0.22) + pane([0, HG[1]], [0, Y], C.glassL, 0.22);
  walls += poly([P(0, HG[0], 96), P(0, HG[1], 96), P(0, HG[1], GH), P(0, HG[0], GH)], C.glassL, ' fill-opacity="0.22"');
  for (const u of [0, 2.5, 5.0, 7.6, 9.8, X]) walls += line(P(u, 0, 6), P(u, 0, GH), C.metal, 2.4);
  for (const v of [0, HG[0], HG[1], 5.8, Y]) walls += line(P(0, v, 6), P(0, v, GH), C.metal, 2.4);
  // kurze Scheiben zwischen Pavillon und Hallen
  walls += pane([X, 0], [X, RA.y], C.glassD, 0.2) + line(P(X, RA.y, 6), P(X, RA.y, GH), C.metal, 2.4) + line(P(X, 0, GH), P(X, RA.y, GH), C.metalD, 5);
  walls += pane([0, Y], [LA.x, Y], C.glass, 0.2) + line(P(LA.x, Y, 6), P(LA.x, Y, GH), C.metal, 2.4) + line(P(0, Y, GH), P(LA.x, Y, GH), C.metalD, 5);
  walls += line(P(0, 0, 60), P(7.6, 0, 60), C.metal, 1.4) + line(P(9.8, 0, 60), P(X, 0, 60), C.metal, 1.4) + line(P(0, 0, 60), P(0, HG[0], 60), C.metal, 1.4) + line(P(0, HG[1], 60), P(0, Y, 60), C.metal, 1.4);
  walls += line(P(0, 0, GH), P(X, 0, GH), C.metalD, 5) + line(P(0, 0, GH), P(0, Y, GH), C.metalD, 5);
  // Tor: Rahmen, Doppeltür, Leuchtstreifen
  if (draw) { walls += poly([P(7.6, 0, 0), P(9.8, 0, 0), P(9.8, 0, 96), P(7.6, 0, 96)], C.steel);
    walls += poly([P(7.75, 0, 0), P(8.65, 0, 0), P(8.65, 0, 88), P(7.75, 0, 88)], C.glass, ' fill-opacity="0.55"') + poly([P(8.75, 0, 0), P(9.65, 0, 0), P(9.65, 0, 88), P(8.75, 0, 88)], C.glass, ' fill-opacity="0.55"');
    walls += poly([P(0, HG[0], 0), P(0, HG[1], 0), P(0, HG[1], 88), P(0, HG[0], 88)], C.glassL, ' fill-opacity="0.45"'); }
  else walls += poly([P(7.6, 0, 88), P(9.8, 0, 88), P(9.8, 0, 96), P(7.6, 0, 96)], C.steel);
  walls += line(P(7.6, 0, 92), P(9.8, 0, 92), C.glow, 3) + poly([P(7.6, 0, 96), P(9.8, 0, 96), P(9.8, 0, GH), P(7.6, 0, GH)], C.steelL);
  // Ranken über den oberen Rahmen
  for (const [a, b, n] of [[[0, 0], [X, 0], 22], [[0, 0], [0, Y], 16]]) for (let k = 0; k < n; k++) {
    const t = rnd(), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, [px, py] = P(x, y, GH);
    walls += `<circle cx="${px}" cy="${py - 2}" r="${4 + rnd() * 4}" fill="${rnd() < 0.5 ? C.leaf : C.leafL}"/>`;
    if (rnd() < 0.5) { const h = 10 + rnd() * 30; walls += `<path d="M${px} ${py} L${px + 1} ${py + h}" stroke="${C.leafD}" stroke-width="1.4"/><circle cx="${px + 1}" cy="${py + h}" r="2.6" fill="${C.leaf}"/>`; }
  }

  // Schnittkante vorne: Sockel, niedrige Scheibe, dunkle Oberkante (wie bei den Räumen im Berg)
  const cutEdge = (a, b, col) => { const up = (p, z) => [p[0], p[1] - z];
    return poly([a, b, up(b, 6), up(a, 6)], C.metal) + poly([up(a, 6), up(b, 6), up(b, 26), up(a, 26)], col, ' fill-opacity="0.3"') +
      line(up(a, 27), up(b, 27), C.steelD, 4) + line(up(a, 6), up(a, 27), C.metal, 2.4) + line(up(b, 6), up(b, 27), C.metal, 2.4); };
  // Glashallen: hintere Wand in walls, vordere Wand und Dach in front
  const hall = ({ x, y, w, d, gap, door }, part) => {
    const long = w > d, len = long ? w : d, SP = 2.4;
    const at = (t, s, z) => long ? P(x + t, y + s, z) : P(x + s, y + t, z);   // t entlang der Halle, s quer
    const wall = (s, op, col) => {
      // gap: Tor (t0..t1) in der hinteren Scheibe, dort nur oben Glas; door: Übergang (Outback, 18. Dezember 2026), Tür etwas höher
      const gs = [gap, door].filter(Boolean).sort((a, b) => a[0] - b[0]);
      const spans = []; let t0 = 0; for (const q of gs) { spans.push([t0, q[0]]); t0 = q[1]; } spans.push([t0, len]);
      let o = spans.map(([t0, t1]) => poly([at(t0, s, 6), at(t1, s, 6), at(t1, s, GH), at(t0, s, GH)], col, ` fill-opacity="${op}"`) + line(at(t0, s, 70), at(t1, s, 70), C.metal, 1.4)).join('');
      for (const q of gs) { const top = q === door ? 100 : 96; o += poly([at(q[0], s, top), at(q[1], s, top), at(q[1], s, GH), at(q[0], s, GH)], col, ` fill-opacity="${op}"`) +
        (draw ? poly([at(q[0], s, 0), at(q[1], s, 0), at(q[1], s, top - 8), at(q[0], s, top - 8)], C.glass, ' fill-opacity="0.45"') : ''); }
      if (door) o += poly([at(door[0] - 0.12, s, 0), at(door[0], s, 0), at(door[0], s, 104), at(door[0] - 0.12, s, 104)], C.steel) + poly([at(door[1], s, 0), at(door[1] + 0.12, s, 0), at(door[1] + 0.12, s, 104), at(door[1], s, 104)], C.steel) +
        poly([at(door[0] - 0.12, s, 100), at(door[1] + 0.12, s, 100), at(door[1] + 0.12, s, 108), at(door[0] - 0.12, s, 108)], C.steel) + line(at(door[0], s, 104), at(door[1], s, 104), C.warm, 3);
      o += poly([at(0, s, 0), at(len, s, 0), at(len, s, 6), at(0, s, 6)], C.metal);
      for (let t = 0; t <= len + 0.01; t += SP) if (!gs.some((q) => t > q[0] + 0.05 && t < q[1] - 0.05)) o += line(at(t, s, 6), at(t, s, GH), C.metal, 2.4);
      for (const q of gs) o += line(at(q[0], s, 6), at(q[0], s, GH), C.metal, 2.4) + line(at(q[1], s, 6), at(q[1], s, GH), C.metal, 2.4);
      o += line(at(0, s, GH), at(len, s, GH), C.metalD, 5);
      return o; };
    if (part === 'back') { let o = wall(0, 0.2, long ? C.glass : C.glassL);
      for (let k = 0; k < len * 1.6; k++) { if (rnd() < 0.35) continue;
        const [px, py] = at(rnd() * len, 0, GH);
        o += `<circle cx="${px}" cy="${py - 2}" r="${4 + rnd() * 4}" fill="${rnd() < 0.5 ? C.leaf : C.leafL}"/>`;
        if (rnd() < 0.5) { const h = 10 + rnd() * 30; o += `<path d="M${px} ${py} L${px + 1} ${py + h}" stroke="${C.leafD}" stroke-width="1.4"/><circle cx="${px + 1}" cy="${py + h}" r="2.6" fill="${C.leaf}"/>`; } }
      return o; }
    // vorne weggeschnitten: niedrige Glaskante mit Schnittkante
    return cutEdge(at(0, long ? d : w, 0), at(len, long ? d : w, 0), long ? C.glass : C.glassD);
  };
  walls += hall(RA, 'back') + hall(LA, 'back');
  // Wegweiser zum Schneegehege (Andre, 10. Dezember 2026): Tafel an der linken Scheibe gleich am Anfang der linken Halle,
  // Schneeflocke und Pfeil die Halle entlang (zur bereiften Tür am Ende)
  {
    const Q = (u, z) => P(LA.x + 0.04, Y + u, z), PX = 35.8;   // in der Scheibe: u die Halle entlang, z hoch; 1 u ≈ 35.8 px
    const u0 = 5.3, u1 = 7.1, z0 = 60, z1 = 96, zm = (z0 + z1) / 2;
    walls += line(Q(u0 + 0.2, z1), Q(u0 + 0.2, GH), C.metalD, 1.6) + line(Q(u1 - 0.2, z1), Q(u1 - 0.2, GH), C.metalD, 1.6);
    walls += poly([Q(u0, z0), Q(u1, z0), Q(u1, z1), Q(u0, z1)], '#2C3A44') + poly([Q(u0, z1 - 4), Q(u1, z1 - 4), Q(u1, z1), Q(u0, z1)], '#9ED8F5');
    const fc = u0 + 0.5;
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI / 3, du = Math.cos(a) * 11 / PX, dz = Math.sin(a) * 11;
      walls += line(Q(fc - du, zm - dz), Q(fc + du, zm + dz), '#FFFFFF', 2.2);
      for (const sg of [1, -1]) {   // kleine Zweige an den Enden
        const eu = fc + sg * du * 0.62, ez = zm + sg * dz * 0.62;
        for (const b of [0.6, -0.6]) { const ba = a + (sg > 0 ? 0 : Math.PI) + b * 1.0; walls += line(Q(eu, ez), Q(eu + Math.cos(ba) * 4.5 / PX, ez + Math.sin(ba) * 4.5), '#FFFFFF', 1.4); }
      }
    }
    const a0 = u0 + 0.95, a1 = u1 - 0.15;
    walls += poly([Q(a0, zm - 3), Q(a1 - 0.3, zm - 3), Q(a1 - 0.3, zm - 9), Q(a1, zm), Q(a1 - 0.3, zm + 9), Q(a1 - 0.3, zm + 3), Q(a0, zm + 3)], '#9ED8F5');
  }
  // Ende der Hallen: Glastür rechts zur Beobachtungshöhle; links (am Elefantenvogel vorbei) eine geschlossene, bereifte Tür
  // zu den späteren Schneegehegen (Eiszeit, plan.md 6d). Der Aufzug zum Felsvorsprung steht seit 9. Dezember 2026 mitten im
  // Pavillon (vordere Ecke zur rechten Halle; Andre: man kam zuerst am Elefantenvogel vorbei und erst spät zu den Dodos)
  const endDoor = (pts4, glow) => { const [a0, a1, b1, b0] = pts4;   // unten links, unten rechts, oben rechts, oben links
    return (draw ? poly(pts4, '#9FD8A8', ' fill-opacity="0.45"') : '') + poly(pts4, 'none', ` stroke="${C.steel}" stroke-width="6" stroke-linejoin="round"`) +
      (draw ? line([(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2], [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2], C.steel, 2) : '') + line([b0[0], b0[1] + 6], [b1[0], b1[1] + 6], glow, 3); };
  const RE = RA.x + RA.w, LE = LA.y + LA.d;
  const EL = [RA.y + RA.d + 0.15, Y - 0.15];   // Aufzug in der vorderen Scheibe x = X
  const snow = (() => { const q = [P(LA.x, LE, 0), P(LA.x + LA.w, LE, 0), P(LA.x + LA.w, LE, 100), P(LA.x, LE, 100)];
    // im Spiel ist die Tür eine Schleuse (Tor 'frost' in RefugeScene), das Bild zeigt nur den Rahmen
    let o = draw ? poly(q, '#E4F3FA', ' fill-opacity="0.82"') + poly([P(LA.x, LE, 0), P(LA.x + LA.w, LE, 0), P(LA.x + LA.w, LE, 14), P(LA.x, LE, 14)], '#FFFFFF', ' fill-opacity="0.7"') : '';
    if (draw) for (const [u, z, r] of [[0.7, 70, 7], [2.6, 46, 9], [1.6, 24, 6], [3.0, 84, 5]]) { const [x, y] = P(LA.x + u, LE, z);
      o += `<path d="M${x - r} ${y} L${x + r} ${y} M${x - r / 2} ${y - r * 0.85} L${x + r / 2} ${y + r * 0.85} M${x - r / 2} ${y + r * 0.85} L${x + r / 2} ${y - r * 0.85}" stroke="#B9DDEE" stroke-width="1.6" stroke-linecap="round"/>`; }
    return o + endDoor(q, '#9ED8F5'); })();
  const ends = endDoor([P(RE, RA.y + RA.d, 0), P(RE, RA.y, 0), P(RE, RA.y, 100), P(RE, RA.y + RA.d, 100)], C.glow) + snow +
    endDoor([P(X, Y - 0.05, 0), P(X, RA.y + RA.d + 0.05, 0), P(X, RA.y + RA.d + 0.05, 100), P(X, Y - 0.05, 100)], C.warm);
  const hallFront = hall(RA, 'front') + hall(LA, 'front') + cutEdge(P(LA.x + LA.w, Y), P(X, Y), C.glass) + ends;
  // Einrichtung in den Hallen: Bänke an der hinteren Scheibe, Pflanzkästen, Forscherin unterwegs
  F.putAbs(X + 2.4, RA.y + 0.2, box(X + 2.4, RA.y + 0.2, 3.2, 0.7, 0, 12, '#B9874F', '#9A6E3E', '#7F5A32') + box(X + 2.5, RA.y + 0.3, 3.0, 0.5, 12, 5, '#57B3AE', C.teal, C.tealD), box2(X + 2.4, RA.y, X + 5.6, RA.y + 0.9));
  F.putAbs(X + 7.4, RA.y + 0.2, box(X + 7.4, RA.y + 0.2, 2.2, 0.6, 0, 16, '#8C6440', '#7F5A32', '#6F4E31'), box2(X + 7.4, RA.y, X + 9.6, RA.y + 0.8));
  F.putT(X + 8.5, RA.y + 0.5, `<g transform="translate(0 -16)">${bigFern(0.8)}</g>`, false, { foot: null, over: true }); F.putT(X + 7.8, RA.y + 0.5, `<g transform="translate(0 -16)">${fern(1.2)}</g>`, false, { foot: null, over: true });
  F.putAbs(LA.x + 0.2, Y + 13.0, box(LA.x + 0.2, Y + 12.4, 0.7, 2.8, 0, 12, '#B9874F', '#9A6E3E', '#7F5A32') + box(LA.x + 0.3, Y + 12.5, 0.5, 2.6, 12, 5, '#57B3AE', C.teal, C.tealD), box2(LA.x, Y + 12.4, LA.x + 0.9, Y + 15.2));   // Bank weiter hinten (vorn ist die Outback-Tür)
  holo(F, X + 6.5, RA.y + 0.7, 'lemur'); holo(F, X + 11.2, RA.y + 0.7, 'parrot'); holo(F, LA.x + 0.9, Y + 11.2, 'ebchick', 'y');

  // ---- Einrichtung ----
  // Bank vor der Scheibe zum Gehege, Polster, Rückenlehne zum Raum
  F.putAbs(1.0, 0.6, box(1.0, 0.6, 5.4, 0.9, 0, 14, '#B9874F', '#9A6E3E', '#7F5A32') + box(1.1, 0.7, 5.2, 0.7, 14, 6, '#57B3AE', C.teal, C.tealD) + box(1.0, 1.4, 5.4, 0.2, 14, 22, '#B9874F', '#9A6E3E', '#7F5A32'), box2(1.0, 0, 6.4, 1.6));
  // Fernrohr am Teich-Fenster
  F.putT(1.4, 4.4, `${shadow(12)}<path d="M0 0 L0 -40 M-8 4 L0 -30 M8 4 L0 -30" stroke="${C.ink}" stroke-width="2.4"/><g transform="translate(0 -44) rotate(-28)"><rect x="-18" y="-5" width="30" height="10" rx="2" fill="${C.metal}"/><rect x="-24" y="-6" width="8" height="12" rx="2" fill="${C.ochre}"/><rect x="10" y="-3.5" width="6" height="7" fill="${C.ink}"/></g>`);
  // Pflanzinsel mit Baum und Sitzring
  { const cx = 7.4, cy = 4.8, r = 1.6;
    let p = poly(isoCircle(cx, cy, r, 0, 32), '#7A7366');
    const bot = isoCircle(cx, cy, r, 0, 32), topc = isoCircle(cx, cy, r, 18, 32);
    for (let k = 0; k < 32; k++) { const k2 = (k + 1) % 32; const mid = (k + 0.5) / 32 * Math.PI * 2; const facing = Math.cos(mid) + Math.sin(mid);
      if (facing > -0.3) p += poly([bot[k], bot[k2], topc[k2], topc[k]], Math.sin(mid) > Math.cos(mid) ? '#9A6E3E' : '#7F5A32'); }
    p += poly(isoCircle(cx, cy, r, 18, 32), '#B9874F') + poly(isoCircle(cx, cy, r - 0.35, 18, 32), '#4F7A47');
    F.putAbs(cx + r * 0.7, cy + r * 0.7, p, { foot: { c: [cx, cy], r: r + 0.1 } });
    F.putT(cx + 1.2, cy + 1.2, `<g transform="translate(0 -56)">${tree(1.3, 1)}</g><g transform="translate(14 -53)">${bigFern(0.7)}</g>`, false, { foot: { c: [cx, cy], r: r + 0.1 } }); }
  // Sitzsäcke
  F.putT(3.6, 6.4, `${shadow(16)}<path d="M-16 0 C-18 -14 -6 -20 4 -18 C16 -16 18 -4 14 0 Z" fill="${C.coral}"/><path d="M-16 0 C-18 -14 -6 -20 4 -18 C-2 -14 -6 -6 -4 0 Z" fill="#F09E86"/>`);
  F.putT(4.8, 7.0, `${shadow(16)}<path d="M-16 0 C-18 -14 -6 -20 4 -18 C16 -16 18 -4 14 0 Z" fill="${C.ochre}"/><path d="M-16 0 C-18 -14 -6 -20 4 -18 C-2 -14 -6 -6 -4 0 Z" fill="#F2D27E"/>`);
  // Pflanzen in Kübeln an den Ecken
  F.putT(0.6, 7.2, bigPlant(1.0, '#9A6E3E', '#7F5A32'));
  F.putT(6.3, 7.4, bigPlant(1.0, '#9A6E3E', '#7F5A32'));
  // Holo-Tafeln der Arten in den Gehegen hinter dem Glas
  holo(F, 7.0, 0.9, 'dodo'); holo(F, 10.7, 0.5, 'rail'); holo(F, 0.9, 6.0, 'hippo', 'y');
  // Figuren: Ivy an der Scheibe, Forscher mit Klemmbrett, einer am Fernrohr
  F.putT(4.0, 2.4, fig(girl()), false, SKIP);

  const c = P(5.5, 3.5);
  if (draw) finish('zuflucht-berg-korridor', [c[0], c[1] - 40, 1280, 720], '#557F4C', g + B.svg() + walls + doorSign('x', LA.x, Y + (LA.door[0] + LA.door[1]) / 2, 104, 'outback') + F.svg() + hallFront + FF.svg(), 'Im Tal: Aufenthaltsbereich im Glaskorridor');
  // Ausschnitt um die Outback-Tür (Vorschau, 18. Dezember 2026)
  if (draw) { const d = P(LA.x - 1, Y + 3.5); finish('zuflucht-berg-tal-outback', [d[0], d[1] - 60, 1280, 720], '#557F4C', g + B.svg() + walls + doorSign('x', LA.x, Y + (LA.door[0] + LA.door[1]) / 2, 104, 'outback') + F.svg() + hallFront + FF.svg(), 'Tal: Tür zum Outback in der linken Halle'); }
  // Spieldaten: Ivy im Pavillon und in den Hallen; Pflanzen hinter dem Glas: in einem Gehege eigene Bilder, sonst im Hintergrund
  const study = [...studyAt(X + 6.5, RA.y + 0.7, 'lemur'), ...studyAt(X + 11.2, RA.y + 0.7, 'parrot'), ...studyAt(7.0, 0.9, 'dodo'),
    ...studyAt(10.7, 0.5, 'rail'), ...studyAt(0.9, 6.0, 'hippo', '-x'), ...studyAt(LA.x + 0.9, Y + 11.2, 'ebchick', '-x')];
  return { id: 'valley', study, sky: '#557F4C', bg: g, jungle: B.items(), glass: walls, room: F.items(), front: hallFront + FF.svg(), pens,
    walk: { rects: [[0.35, 0.35, X - 0.15, Y - 0.15], [X - 0.5, RA.y + 0.4, RE - 0.2, RA.y + RA.d - 0.15], [LA.x + 0.4, Y - 0.5, LA.x + LA.w - 0.15, LE - 0.2]], holes: [] },
    doors: [{ id: 'observe', to: 'observe', zone: [RE - 0.9, RA.y, RE, RA.y + RA.d], spawn: [RE - 1.8, RA.y + RA.d / 2], gate: { plane: 'x', at: RE, u0: RA.y, u1: RA.y + RA.d, h: 100, kind: 'glass', front: true } },
      { id: 'ledge', to: 'ledge', zone: [X - 0.9, EL[0], X, EL[1]], spawn: [X - 1.9, (EL[0] + EL[1]) / 2], gate: { plane: 'x', at: X, u0: EL[0], u1: EL[1], h: 100, kind: 'glass', front: true } },
      // Tür in der hinteren Scheibe der linken Halle: Outback (Australien, 18. Dezember 2026)
      { id: 'outback', to: 'outback', zone: [LA.x, Y + LA.door[0], LA.x + 0.9, Y + LA.door[1]], spawn: [LA.x + 1.9, Y + (LA.door[0] + LA.door[1]) / 2], gate: { plane: 'x', at: LA.x, u0: Y + LA.door[0], u1: Y + LA.door[1], h: 96, kind: 'glass' } },
      // bereifte Tür am Ende der linken Halle: Schneegehege (Eiszeit, 10. Dezember 2026)
      { id: 'snow', to: 'snow', zone: [LA.x, LE - 0.9, LA.x + LA.w, LE], spawn: [LA.x + LA.w / 2, LE - 1.9], gate: { plane: 'y', at: LE, u0: LA.x, u1: LA.x + LA.w, h: 100, kind: 'frost', front: true } }],
    // Tore in die Gehege (Andre: Gehege begehbar): Schiebetür im Glas, link = Durchgang (Kacheln), Gehegeseite: Koordinate < at
    gates: [{ plane: 'y', at: 0, u0: 7.75, u1: 9.65, h: 88, kind: 'glass', frame: true, pen: 'clearing', link: [7.85, -2.8, 9.55, 0.45] },
      { plane: 'x', at: 0, u0: HG[0], u1: HG[1], h: 88, kind: 'glass', frame: true, pen: 'hippos', link: [-1.3, HG[0] + 0.1, 0.45, HG[1] - 0.1] },
      { plane: 'y', at: RA.y, u0: X + RA.gap[0], u1: X + RA.gap[1], h: 88, kind: 'glass', frame: true, pen: 'forest', link: [X + RA.gap[0] + 0.1, 0.3, X + RA.gap[1] - 0.1, RA.y + 0.45] },
      { plane: 'x', at: LA.x, u0: Y + LA.gap[0], u1: Y + LA.gap[1], h: 88, kind: 'glass', frame: true, pen: 'giants', link: [LA.x - 1.3, Y + LA.gap[0] + 0.1, LA.x + 0.45, Y + LA.gap[1] - 0.1] }],
    start: [4.0, 2.4], bounds: { x: P(-8, 24)[0] - 100, y: P(-8, -8)[1] - 260, w: P(28, -8)[0] - P(-8, 24)[0] + 200, h: P(28, 24)[1] - P(-8, -8)[1] + 300 } };
};

// =====================================================================
// Bild 3: Felsvorsprung mit Ablegestelle, unten das verwachsene Tal
// =====================================================================
const balkon = (draw = true) => {
  seed = 21;
  const ZV = -190, T = ROCK.cliff;
  let valley = '';
  const V = scene(), O = scene();
  const vAbs = (tx, ty, svg) => V.putAbs(tx, ty, svg);
  const vT = (tx, ty, svg, flip) => V.putT(tx, ty, `<g transform="translate(0 ${-ZV})">${svg}</g>`, flip);

  // Boden des Tals: dichtes Unterholz statt Wiese
  valley += poly([P(-40, -40, ZV), P(60, -40, ZV), P(60, 60, ZV), P(-40, 60, ZV)], '#557F4C');
  for (let i = 0; i < 500; i++) {
    const tx = -14 + rnd() * 50, ty = 2 + rnd() * 40, r = 0.4 + rnd() * 1.1;
    valley += poly(isoCircle(tx, ty, r, ZV, 7), ['#4A7344', '#5E8A52', '#4F7A47', '#64904F'][i % 4]);
  }
  // Bach vom Wasserfall, schlängelt sich durch
  const brook = []; for (let i = 0; i <= 30; i++) brook.push([14.6 + Math.sin(i * 0.45) * 1.6 + i * 0.05, 1 + i * 1.1]);
  valley += poly([...brook.map(([x, y]) => P(x - 0.7, y, ZV)), ...brook.slice().reverse().map(([x, y]) => P(x + 0.7, y, ZV))], C.foam);
  valley += poly([...brook.map(([x, y]) => P(x - 0.5, y, ZV - 2)), ...brook.slice().reverse().map(([x, y]) => P(x + 0.5, y, ZV - 2))], C.water);

  // Glaskorridore: verwinkelt, vom Fuß des Berges in den Dschungel
  const corr = [[7.4, 11.2, 1, 4.6], [7.4, 14.8, 4.2, 1], [10.6, 14.8, 1, 4.8], [4.2, 18.6, 7.4, 1], [4.2, 18.6, 1, 4.4], [10.6, 19.6, 5.2, 1]];
  const keep = [];
  corr.forEach(([x, y, w, d]) => { vAbs(x + w, y + d, corridor(x, y, w, d, ZV)); keep.push([x - 0.5, y - 0.5, x + w + 0.5, y + d + 0.5]); });
  // Kuppeln (ganz eingewachsen) und Beobachtungskanzeln
  const domeIn = (cx, cy, R) => { let s = ''; for (let k = 0; k < 6; k++) { const a = k * 1.1, r = R * 0.55; const [x, y] = P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, ZV); s += `<g transform="translate(${x} ${y}) scale(0.65)">${k % 2 ? tree(1, k) : broad(0.8, k)}</g>`; } return s; };
  vAbs(6.8, 26.0, dome(4.6, 23.8, ZV, 2.4, 92, domeIn(4.6, 23.8, 2.4))); keep.push([2, 21, 7.2, 26.4]);
  vAbs(18.2, 22.6, dome(16.6, 21.0, ZV, 1.8, 70, domeIn(16.6, 21.0, 1.8))); keep.push([14.6, 19, 18.6, 23]);
  vAbs(12.2, 16.4, dome(11.6, 15.8, ZV, 0.7, 28)); keep.push([10.6, 14.6, 12.6, 16.8]);
  vAbs(8.6, 19.8, dome(8.0, 19.2, ZV, 0.6, 26)); keep.push([7.2, 18.4, 8.8, 20]);
  // Freigehege rechts: Glaswand mit Tor, darin eine kleine Lichtung mit Dodos
  valley += poly(isoCircle(22.5, 8.5, 2.6, ZV, 24, 2.2), '#7FA86B');
  { let s = fenceGlass([19.2, 4.2], [19.2, 12.6], ZV, 30) + fenceGlass([19.2, 12.6], [27, 12.6], ZV, 30);
    s += poly([P(19.2, 9.4, ZV), P(19.2, 7.6, ZV), P(19.2, 7.6, ZV + 42), P(19.2, 9.4, ZV + 42)], C.metal) + poly([P(19.2, 9.2, ZV), P(19.2, 7.8, ZV), P(19.2, 7.8, ZV + 36), P(19.2, 9.2, ZV + 36)], C.glassD);
    s += line(P(19.2, 9.4, ZV + 44), P(19.2, 7.6, ZV + 44), C.glow, 3);
    vAbs(27, 12.6, s); }
  vAbs(19.2, 9.0, corridor(15.8, 8.0, 3.4, 1.0, ZV)); keep.push([15.3, 7.5, 19.6, 9.5]);
  keep.push([20.2, 6.4, 25, 10.8]);
  vT(21.6, 8.2, fig(dodoFront(), 0.6)); vT(22.8, 8.8, fig(dodoBack(), 0.6), true); vT(23.4, 7.6, fig(dodoFront(), 0.6));
  // Dichter Dschungel
  const inKeep = (tx, ty) => keep.some(([a, b, c, d]) => tx > a && tx < c && ty > b && ty < d) || brook.some(([x, y]) => Math.hypot(x - tx, y - ty) < 0.9);
  for (let i = 0; i < 820; i++) {
    const tx = -14 + rnd() * 46, ty = 6 + rnd() * 36;
    if (tx < 0.6 || ty < 0.6 || tx + ty < 16 || inKeep(tx, ty)) continue;
    const r = rnd(), v = Math.floor(rnd() * 4);
    let svg;
    if (r < 0.28) svg = tree(0.75 + rnd() * 0.45, v);
    else if (r < 0.48) svg = broad(0.7 + rnd() * 0.5, v);
    else if (r < 0.6) svg = palm(70 + rnd() * 40, (rnd() - 0.5) * 30, 0);
    else if (r < 0.8) svg = bigFern(0.8 + rnd() * 0.6);
    else svg = shrub(1 + rnd() * 0.6, v);
    vT(tx, ty, svg, rnd() < 0.5);
  }

  // Berg: zwei Felswände der Ecke mit Gesteinsschichten und Moos
  const XL = 12, YL = 10, shade = { ...T, base: '#7A7366', alt: '#716A5E', ledge: '#958D7E' };
  let mount = '';
  mount += strata((u, z) => P(0, u, z), -6, YL + 14, ZV, 620, T, { moss: 0.16, band: 40, cracks: 8 });
  mount += strata((u, z) => P(u, 0, z), 0, XL + 22, ZV, 620, shade, { moss: 0.16, band: 40, cracks: 10 });
  for (let k = 0; k < 16; k++) { const u = rnd() * (YL + 13), z = 30 + rnd() * 420; const [x, y] = P(0, u, z); mount += `<g transform="translate(${x} ${y})">${fern(0.8)}</g>`; }
  for (let k = 0; k < 14; k++) { const u = rnd() * (XL + 21), z = 120 + rnd() * 360; const [x, y] = P(u, 0, z); mount += `<g transform="translate(${x} ${y})">${fern(0.7)}</g>`; }
  // Wasserfall rechts
  mount += poly(isoCircle(14.6, 1.0, 1.2, ZV, 24), C.foam);
  mount += poly([P(14.2, 0, 620), P(15.0, 0, 620), P(15.0, 0, ZV), P(14.2, 0, ZV)], C.water) + poly([P(14.4, 0, 620), P(14.6, 0, 620), P(14.6, 0, ZV), P(14.4, 0, ZV)], C.foam, ' opacity="0.8"');
  // Höhleneingang mit Schiebetüren, Lichtschlitze der Station
  const door = [P(2.6, 0, 0), P(6.6, 0, 0), P(6.6, 0, 96), P(5.6, 0, 120), P(3.6, 0, 120), P(2.6, 0, 96)];
  mount += poly(door, '#2A3238') + poly([P(3.2, 0, 0), P(6.0, 0, 0), P(6.0, 0, 90), P(3.2, 0, 90)], C.glow, ' opacity="0.3"');
  // Schiebetüren selbst: im Spiel beweglich (gate in doors), hier nur fürs Vorschaubild
  if (draw) mount += poly([P(3.2, 0, 0), P(4.55, 0, 0), P(4.55, 0, 90), P(3.2, 0, 90)], C.glass, ' fill-opacity="0.5"') + poly([P(4.65, 0, 0), P(6.0, 0, 0), P(6.0, 0, 90), P(4.65, 0, 90)], C.glass, ' fill-opacity="0.5"');
  mount += poly(door, 'none', ` stroke="${C.metal}" stroke-width="6" stroke-linejoin="round"`) + line(P(3.0, 0, 104), P(6.2, 0, 104), C.glow, 3);
  for (const [u, z] of [[8.5, 70], [10.2, 70], [8.5, 150], [10.2, 150], [11.9, 150]]) mount += poly([P(u, 0, z), P(u + 1.1, 0, z), P(u + 1.1, 0, z + 26), P(u, 0, z + 26)], C.metal) + poly([P(u + 0.08, 0, z + 3), P(u + 1.02, 0, z + 3), P(u + 1.02, 0, z + 23), P(u + 0.08, 0, z + 23)], C.glow);
  // Aufzug hinunter ins Tal (linke Felswand)
  { const d = [P(0, 6.4, 0), P(0, 8.2, 0), P(0, 8.2, 92), P(0, 6.4, 92)];
    mount += poly(d, C.steel) + poly([P(0, 6.55, 0), P(0, 8.05, 0), P(0, 8.05, 84), P(0, 6.55, 84)], '#2A3238');
    if (draw) mount += poly([P(0, 6.55, 0), P(0, 7.25, 0), P(0, 7.25, 84), P(0, 6.55, 84)], '#9FD8A8', ' fill-opacity="0.55"') + poly([P(0, 7.35, 0), P(0, 8.05, 0), P(0, 8.05, 84), P(0, 7.35, 84)], '#9FD8A8', ' fill-opacity="0.55"');
    mount += poly(d, 'none', ` stroke="${C.metal}" stroke-width="5"`) + line(P(0, 6.4, 98), P(0, 8.2, 98), C.warm, 3); }
  for (const [u, z] of [[3.5, 170], [6.5, 170]]) mount += poly([P(0, u, z), P(0, u + 1.1, z), P(0, u + 1.1, z + 26), P(0, u, z + 26)], C.metal) + poly([P(0, u + 0.08, z + 3), P(0, u + 1.02, z + 3), P(0, u + 1.02, z + 23), P(0, u + 0.08, z + 23)], C.glow);

  // Vorsprung: Felsplatte, Klippenwände mit Schichten
  const ledge = [[0, 0], [XL, 0], [XL + 0.6, 2.4], [XL - 0.4, 5.2], [XL - 2.6, 7.6], [8.0, 9.4], [4.6, YL + 0.4], [1.6, YL - 0.2], [0, YL]];
  let cliff = '';
  for (let i = 0; i < ledge.length; i++) {
    const a = ledge[i], b = ledge[(i + 1) % ledge.length], ex = b[0] - a[0], ey = b[1] - a[1], nx = ey, ny = -ex;
    if (nx + ny <= 0.01) continue;
    cliff += strata((u, z) => P(a[0] + ex * u, a[1] + ey * u, z), 0, 1, ZV, 0, ny > nx ? T : shade, { moss: 0.3, band: 34, cracks: 1 });
  }
  let top = poly(ledge.map(([x, y]) => P(x, y)), '#A69E8E');
  for (let k = 0; k < 14; k++) { const tx = 1 + rnd() * (XL - 2), ty = 1 + rnd() * (YL - 2); top += poly([P(tx, ty), P(tx + 0.9, ty + 0.1), P(tx + 0.6, ty + 0.8)], '#9A9282'); }
  for (let k = 0; k < 5; k++) top += poly([P(3.6 + k * 0.1, 0.6 + k * 1.05), P(5.6 + k * 0.1, 0.6 + k * 1.05), P(5.6 + k * 0.1, 1.45 + k * 1.05), P(3.6 + k * 0.1, 1.45 + k * 1.05)], '#C9C2B4');
  const A = { cx: 6.6, cy: 6.4 };
  top += poly(isoCircle(A.cx, A.cy, 2.7, 0, 40), C.metalD) + poly(isoCircle(A.cx, A.cy, 2.7, 5, 40), '#D9D3C6') + poly(isoCircle(A.cx, A.cy, 2.35, 5, 40), '#E6E1D6');
  top += poly(isoCircle(A.cx, A.cy, 1.8, 5, 40), 'none', ` stroke="${C.ochre}" stroke-width="3" stroke-dasharray="10 8"`);
  top += poly(isoCircle(A.cx, A.cy, 0.85, 5, 24), C.coral) + poly(isoCircle(A.cx, A.cy, 0.55, 5, 24), '#E6E1D6');
  for (const [tx, ty] of [[1, 8.6], [10.6, 3], [9.6, 6.6], [2.4, 4.8], [11.2, 1.2], [0.6, 3.2]]) top += `<g transform="translate(${P(tx, ty)[0]} ${P(tx, ty)[1]})">${mossPatch(40)}</g>`;

  const rail = fenceGlass([XL + 0.3, 2.4], [XL - 0.7, 5.2], 0) + fenceGlass([XL - 0.7, 5.2], [XL - 2.9, 7.6], 0) + fenceGlass([XL - 2.9, 7.6], [8.0, 9.1], 0) + fenceGlass([8.0, 9.1], [4.6, YL + 0.1], 0) + fenceGlass([4.6, YL + 0.1], [1.6, YL - 0.5], 0);
  { const top0 = P(A.cx, A.cy, 760); let c = '';
    for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4; const p = P(A.cx + 2.1 * Math.cos(t), A.cy + 2.1 * Math.sin(t), 5);
      c += `<rect x="${p[0] - 2.5}" y="${p[1] - 14}" width="5" height="14" fill="${C.ink}"/><circle cx="${p[0]}" cy="${p[1] - 15}" r="2.6" fill="${C.ochre}"/>`;
      c += `<line x1="${p[0]}" y1="${p[1] - 14}" x2="${top0[0] + (p[0] - top0[0]) * 0.3}" y2="${top0[1]}" stroke="${C.ink}" stroke-width="1.8" opacity="0.8"/>`; }
    O.putAbs(A.cx - 2.2, A.cy - 2.2, c, DECAL); }
  O.putT(9.4, 2.0, `${shadow(14)}${box(-0.3, -0.3, 0.6, 0.6, 0, 20, C.coral, C.coral, C.coralD)}`, false, box2(9.1, 1.7, 9.7, 2.3));
  O.putT(10.0, 2.6, `${shadow(12)}${box(-0.25, -0.25, 0.5, 0.5, 0, 16, C.ochre, C.ochre, C.ochreD)}`, false, box2(9.75, 2.35, 10.25, 2.85));
  O.putT(8.6, 1.4, `${shadow(20)}<path d="M-20 -22 L2 -11 L22 -21 L0 -32 Z" fill="#EFEBE2"/><path d="M-20 -22 L2 -11 L2 -7 L-20 -18 Z" fill="#D4CDBE"/><path d="M-12 -22 L1 -15.5 L13 -21.5 L0 -28 Z" fill="${C.screen}"/><path d="M-16 -18 L-16 0 M18 -17 L18 -2 M2 -7 L2 4" stroke="${C.metal}" stroke-width="2.4"/>`, false, { foot: { c: [8.6, 1.4], r: 0.7 } });   // Pult: nur Deko, Abflug ist der Landekreis
  O.putT(1.0, 6.4, bigFern(1.2)); O.putT(11.0, 0.8, bigFern(1.0)); O.putT(1.2, 1.6, bigFern(1.3)); O.putT(0.8, 9.2, fern(1.2));
  O.putT(2.6, 6.0, fig(girl()), false, SKIP);
  O.putT(8.6, 4.0, fig(dodoFront()), false, SKIP);
  O.putT(7.6, 3.4, fig(dodoBack()), true, SKIP);

  const vb = P(6, 5);
  if (draw) finish('zuflucht-berg-balkon', [vb[0] + 60, vb[1] + 150, 1600, 900], '#557F4C',
    valley + mount + cliff + top + V.svg() + O.svg() + rail, 'Im Berg: der Felsvorsprung, unten das Tal der Habitate');
  // Spieldaten: Ivy läuft auf der Felsplatte (innerhalb der Reling); die Reling liegt vorn über allem
  return { id: 'ledge', sky: '#557F4C', bg: valley + mount + cliff + top + V.svg(), room: O.items(), front: rail,
    walk: { polys: [[[0.4, 0.5], [XL - 0.2, 0.5], [XL - 0.1, 2.4], [XL - 1.0, 5.0], [XL - 3.0, 7.1], [8.0, 8.6], [4.6, 9.5], [1.7, 9.2], [0.4, 9.3]]], holes: [] },
    doors: [{ id: 'cave', to: 'cave', zone: [2.9, 0, 6.3, 0.75], spawn: [4.6, 1.5], gate: { plane: 'y', at: 0, u0: 3.2, u1: 6.0, h: 90, kind: 'glass' } },
      { id: 'valley', to: 'valley', zone: [0, 6.5, 0.75, 8.1], spawn: [1.5, 7.3], gate: { plane: 'x', at: 0, u0: 6.55, u1: 8.05, h: 84, kind: 'metal' } }],
    // Abflug = der Landekreis (Andre): darin steht Ivy, E bricht auf; Schild vorn am Kreisrand (frei von Ivy)
    // Arche-Crew: tippt am Pult, prüft den Landekreis von zwei Seiten
    workers: [{ look: 'dock', at: [8.6, 2.4], steps: [['do', 'workBack', 6, '-y'], ['go', 3.6, 5.6], ['do', 'tablet', 6, '+x'], ['go', 6.0, 3.4], ['do', 'tablet', 5, '+y'], ['go', 8.6, 2.4]] }],
    spots: [{ tag: 'go', at: [A.cx, A.cy], r: 2.4, label: 'actGo', icon: 'lift', sign: { key: 'lblGo', at: [A.cx + 1.7, A.cy + 1.7], z: 0 } }],
    pad: [A.cx, A.cy], start: [A.cx, A.cy], bounds: { x: vb[0] - 700, y: vb[1] - 350, w: 1400, h: 950 } };
};

// =====================================================================
// Bild 5: Beobachtungshöhle. Vorne Höhle mit Sci-Fi-Einrichtung, hinter einer großen Glasscheibe das Habitat,
// das halb noch in der Höhle liegt und nach hinten rechts ins Tageslicht übergeht. Drei Gehege: Flughunde, Skinke, Schildkröten.
// =====================================================================
const habitat = (draw = true) => {
  seed = 77;
  const T = ROCK.cave, X = 26, Y = 19, WH = 250, GY = 13, GH = 170;
  const K = 1.3;   // Gehege 1,3-mal so tief wie im ersten Bild (Andre: größer)
  const FOX = require('./flyingfox.cjs'), LEM = require('./lemur.cjs'), HIP = require('./hippo.cjs'), TOR = require('./tortoise.cjs'), GIRL = require('./girl.cjs');
  const atL = (u, z) => P(0, u, z), atR = (u, z) => P(u, 0, z);
  const MX = 14.6;   // ab hier ist die hintere Wand offen: Höhlenmund ins Tal
  let back = strata(atL, 0, Y, 0, WH, T, { moss: 0.12, band: 46 }) + strata(atR, 0, MX + 0.6, 0, WH, { ...T, base: T.alt, alt: T.base }, { moss: 0.2, band: 46 });
  back += poly([atR(0, 0), atR(MX + 0.6, 0), atR(MX + 0.6, WH), atR(0, WH)], '#000', ' opacity="0.12"');
  // Höhlenmund: Blick ins Tal (Himmel, ferne Hänge, Dschungel)
  const mouth = [atR(MX, 0), atR(MX + 0.7, 50), atR(MX + 0.2, 110), atR(MX + 0.9, 170), atR(MX + 0.5, WH), atR(X, WH), atR(X, 0)];
  back += `<clipPath id="mouth"><polygon points="${pts(mouth)}"/></clipPath><g clip-path="url(#mouth)">`;
  back += `<rect x="300" y="-400" width="700" height="900" fill="#DCEFE6"/>`;
  back += `<path d="M300 150 L420 40 L520 90 L640 -10 L760 70 L900 20 L1000 80 L1000 500 L300 500 Z" fill="#B3D3C2"/>`;
  back += `<path d="M300 210 L440 130 L560 170 L700 110 L860 180 L1000 140 L1000 500 L300 500 Z" fill="#94BFA0"/>`;
  // Kronen am Talboden, von der Bodenkante aus nach oben
  for (let i = 0; i < 70; i++) { const x = 460 + rnd() * 380, base = 233 + (x - 467) * 0.5, y = base - 10 - rnd() * 70;
    back += `<circle cx="${x}" cy="${y}" r="${14 + rnd() * 18}" fill="${['#8CBF86', '#7FB477', '#6FA36A', '#9CC994'][i % 4]}"/>`; }
  for (let i = 0; i < 6; i++) { const x = 500 + i * 60 + rnd() * 30, base = 233 + (x - 467) * 0.5 - 40; back += `<g transform="translate(${x} ${base + 20}) scale(0.4)">${palm(130, (rnd() - 0.5) * 20, 0)}</g>`; }
  back += `</g>`;
  back += poly(mouth, 'none', ` stroke="${T.ledge}" stroke-width="6" stroke-linejoin="round"`);
  // Kante des Höhlenmunds: Felsrand mit Moos und Ranken
  for (let z = 10; z < WH; z += 14 + rnd() * 20) { const [x, y] = atR(MX + 0.5 + 0.3 * Math.sin(z / 30), z); back += `<circle cx="${x + 4}" cy="${y}" r="${4 + rnd() * 5}" fill="${rnd() < 0.5 ? C.moss : C.leaf}"/>`; }
  back += poly([P(-0.9, -0.9, WH), P(MX + 0.5, -0.9, WH), P(MX + 0.5, 0, WH), P(0, 0, WH), P(0, Y, WH), P(-0.9, Y, WH)], T.cut);
  back += stalactites(atL, 0, Y, WH, T) + stalactites(atR, 0, MX, WH, T);
  // Ranken hängen oben aus dem Höhlenmund
  for (let u = MX + 0.8; u < X; u += 0.4 + rnd() * 0.6) { const [x, y] = atR(u, WH), h = 30 + rnd() * 90;
    back += `<path d="M${x} ${y} L${x + 2} ${y + h}" stroke="${C.leafD}" stroke-width="1.6"/>` + Array.from({ length: Math.floor(h / 10) }, (_, j) => `<circle cx="${x + (j % 2 ? 4 : -2)}" cy="${y + 6 + j * 10}" r="3.2" fill="${j % 2 ? C.leafL : C.leaf}"/>`).join(''); }

  // Boden: überall Fels, im Habitat von links (Höhle) nach rechts (Tal) immer grüner
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], T.floor);
  back += poly([P(16.4, 0), P(X, 0), P(X, GY), P(16.4, GY)], '#6F9A5E');
  for (let i = 0; i < 900; i++) {
    const tx = rnd() * X, ty = rnd() * GY, k = tx / X + (rnd() - 0.5) * 0.35;
    if (k < 0.28 && rnd() < 0.7) continue;
    const col = k < 0.3 ? ['#4A4F3E', '#46503F'][i % 2] : k < 0.62 ? ['#55704A', '#5E7F4E', '#4F6844'][i % 3] : ['#7FA86B', '#8DB678', '#76A262'][i % 3];
    back += poly(isoCircle(tx, ty, 0.25 + rnd() * 0.5, 0, 7), col);
  }
  // Tageslicht aus dem Höhlenmund auf dem Boden
  back += poly([P(MX, 0), P(X, 0), P(X, 7.5 * K), P(19, 8.6 * K)], C.cream, ' opacity="0.16"');
  back += poly([P(MX + 2, 0), P(X - 2, 0), P(X - 3, 5 * K), P(19.5, 6 * K)], C.cream, ' opacity="0.1"');
  // Gehege 1: Höhlenteich
  back += poly(isoCircle(4.0, 4.4, 3.0, 0, 32, 2.6), T.cut) + poly(isoCircle(4.0, 4.4, 2.7, -4, 32, 2.3), '#1F3A3C');
  for (let k = 0; k < 6; k++) { const [x, y] = P(2.8 + rnd() * 2.6, 3.2 + rnd() * 2.4, -4); back += `<path d="M${x - 10} ${y} L${x + 10} ${y}" stroke="${C.screenD}" stroke-width="1.5" opacity="0.5"/>`; }
  // Gehege 3: Schildkröten, Schlammsuhle
  back += poly(isoCircle(21.4, 6.0, 2.0, 0, 30, 1.5), '#8C7A5A') + poly(isoCircle(21.4, 6.0, 1.6, -2, 30, 1.15), '#76664A');
  // Gehege 2: Wärmelampen werfen Licht auf die Felsplatten der Skinke
  for (const [tx, ty] of [[11.0, 4.2], [13.8, 8.6]]) back += poly(isoCircle(tx, ty, 1.5, 0, 24), C.warm, ' opacity="0.16"');
  // Lichtstrahlen aus dem Höhlenmund in der Luft
  for (const [u, w, gx, gy] of [[17, 1.6, 19.5, 7], [21, 2.0, 23, 9], [24.2, 1.2, 25.4, 10.6]]) back += poly([atR(u, WH), atR(u + w, WH), P(gx + w, gy), P(gx, gy)], C.cream, ' opacity="0.07"');

  // Innenbereich vorne: Steg aus Metallplatten an der Scheibe, Leuchtlinie
  back += poly([P(0, GY), P(X, GY), P(X, GY + 2.2), P(0, GY + 2.2)], C.steel);
  for (let i = 1; i < X; i += 1.3) back += line(P(i, GY), P(i, GY + 2.2), C.steelD, 1);
  back += line(P(0, GY + 2.2), P(X, GY + 2.2), C.screen, 2, ' opacity="0.7"');
  for (let i = 0; i < 40; i++) {
    const tx = rnd() * (X - 1.4), ty = GY + 2.4 + rnd() * (Y - GY - 3.6), w = 0.8 + rnd() * 1.4, d = 0.6 + rnd() * 1.0;
    back += poly([P(tx + rnd() * 0.3, ty), P(tx + w, ty + rnd() * 0.3), P(tx + w - rnd() * 0.3, ty + d), P(tx, ty + d - rnd() * 0.3)], T.floorL);
  }
  // Tunnel zur Höhle (linke Wand, vorne), warmes Licht
  const door = [atL(15.4, 0), atL(17.8, 0), atL(17.8, 92), atL(17.2, 104), atL(16.0, 104), atL(15.4, 92)];
  back += poly(door, C.warmD) + poly([atL(15.7, 0), atL(17.5, 0), atL(17.5, 86), atL(15.7, 86)], C.warm) + poly(door, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
  back += poly([P(0, 15.4), P(0, 17.8), P(2.6, 18.6), P(2.6, 16.2)], C.warm, ' opacity="0.14"');
  // Tür zum Aquarium (plan.md 5.7), bläuliches Licht
  { const aq = [atL(13.45, 0), atL(15.05, 0), atL(15.05, 118), atL(14.65, 128), atL(13.85, 128), atL(13.45, 118)];
    back += poly(aq, '#1E3A52') + poly([atL(13.65, 0), atL(14.85, 0), atL(14.85, 112), atL(13.65, 112)], '#3E7FA8') + poly(aq, 'none', ` stroke="${C.steelL}" stroke-width="6" stroke-linejoin="round"`);
    back += poly([P(0, 13.45), P(0, 15.05), P(2.0, 15.7), P(2.0, 14.1)], '#7FD3E8', ' opacity="0.12"'); }
  back += line(atL(0.4, 200), atL(18.6, 204), C.steelD, 7) + line(atL(0.4, 198), atL(18.6, 202), C.steelL, 2);

  const roosts = [];   // Hängeplätze der Flughunde (Weltpunkte am Ast)
  // ---- Habitat: H2 links der Glaswand im Gehege, H3 rechts davon ----
  const H2 = scene(), H3 = scene();
    const rockT = { base: '#5A564E', alt: '#655F55', ledge: '#7A7367' };
  const boulder = (s = 1, moss = false) => `<g transform="scale(${s})">${shadow(22)}<path d="M-24 0 L-22 -18 L-10 -30 L8 -32 L22 -20 L24 0 Z" fill="${rockT.base}"/><path d="M-22 -18 L-10 -30 L8 -32 L4 -22 L-12 -16 Z" fill="${rockT.ledge}"/><path d="M24 0 L22 -20 L8 -32 L4 -22 L8 0 Z" fill="${rockT.alt}"/>${moss ? `<path d="M-18 -20 L-8 -29 L6 -31 L2 -25 L-10 -19 Z" fill="${C.moss}"/>` : ''}</g>`;
  // Trennung Gehege 1 | 2: Felsrücken
  for (let ty = 0.5; ty < GY - 0.4; ty += 0.7 + rnd() * 0.4) H2.putT(8.4 + (rnd() - 0.5) * 0.4, ty, boulder(1.0 + rnd() * 0.7, rnd() < 0.6), rnd() < 0.5);
  // Gehege 1: Felsbogen, an dem die Flughunde hängen; leuchtende Pilze
  // Gehege 1: Felssäule bis zur Decke, ein dicker Ast aus der Wand, daran hängen die Flughunde
  { const cx = 5.8, cy = 10.6;   // nah an der Scheibe und tiefer, sonst verdeckt der obere Glasbalken die Flughunde (Andre)
    let a = poly([P(cx - 0.7, cy + 0.5, 0), P(cx + 0.6, cy + 0.6, 0), P(cx + 0.3, cy + 0.3, 90), P(cx + 0.35, cy + 0.35, 170), P(cx + 0.55, cy + 0.55, WH), P(cx - 0.6, cy + 0.6, WH), P(cx - 0.3, cy + 0.3, 160), P(cx - 0.4, cy + 0.4, 80)], rockT.base);
    a += poly([P(cx - 0.7, cy + 0.5, 0), P(cx - 0.05, cy + 0.6, 0), P(cx - 0.05, cy + 0.35, 120), P(cx - 0.1, cy + 0.6, WH), P(cx - 0.6, cy + 0.6, WH), P(cx - 0.3, cy + 0.3, 160), P(cx - 0.4, cy + 0.4, 80)], rockT.ledge);
    for (const z of [40, 96, 150, 205]) a += poly([P(cx - 0.4, cy + 0.4, z), P(cx + 0.4, cy + 0.4, z + 6), P(cx + 0.4, cy + 0.4, z + 2), P(cx - 0.4, cy + 0.4, z - 4)], T.crack);
    const A = P(0, cy, 84), Bp = P(cx - 0.2, cy, 66);   // tief genug, dass der obere Glasbalken die Flughunde nicht verdeckt (Andre 2026-12-10)
    a += line(A, Bp, C.trunkD, 11) + line([A[0], A[1] - 3], [Bp[0], Bp[1] - 3], C.trunk, 6);
    a += line(P(2.6, cy, 77), P(2.8, cy - 1.2, 113), C.trunkD, 5);
    for (let t = 0.05; t < 1; t += 0.06) if (rnd() < 0.5) { const x = A[0] + (Bp[0] - A[0]) * t, y = A[1] + (Bp[1] - A[1]) * t, h = 8 + rnd() * 20; a += `<path d="M${x} ${y} L${x + 1} ${y + h}" stroke="${C.leafD}" stroke-width="1.4"/><circle cx="${x + 1}" cy="${y + h}" r="2.6" fill="${C.leaf}"/>`; }
    const bats = [0.18, 0.38, 0.58, 0.8].map((t) => [A[0] + (Bp[0] - A[0]) * t, A[1] + (Bp[1] - A[1]) * t + 4]);
    roosts.push(...bats);
    if (draw) for (const [x, y] of bats) H2.putAbs(cx + 0.7, cy + 0.7, `<g transform="translate(${x} ${y})">${FOX.sleep(rnd())}</g>`, SKIP);
    H2.putAbs(cx + 0.6, cy + 0.6, a, { foot: { c: [cx, cy + 0.5], r: 0.7 }, tag: 'roost' }); }
  for (const [tx, ty] of [[0.9, 9.8], [3.8, 11.4], [6.6, 2.6], [7.4, 11.4], [0.8, 2.0], [3.4, 9.6]]) H2.putT(tx, ty, `<path d="M0 0 L0 -6" stroke="#C9D6CF" stroke-width="2"/><ellipse cx="0" cy="-7" rx="5" ry="2.6" fill="#9FF0E0"/><circle cx="0" cy="-8" r="9" fill="#9FF0E0" opacity="0.15"/><path d="M5 0 L5 -4" stroke="#C9D6CF" stroke-width="1.6"/><ellipse cx="5" cy="-5" rx="3.4" ry="1.8" fill="#7FE0D6"/>`);
  for (const [tx, ty, s] of [[0.8, 7.0, 1.1], [7.4, 6.2, 0.9], [2.2, 1.0, 1.2]]) H2.putT(tx, ty, stalagmite(T, s));
  for (const [tx, ty] of [[7.2, 12.2], [3.4, 12.3], [5.0, 12.1]]) H2.putT(tx, ty, fern(1.1));
  // Gehege 2: Lemuren mit Baum, Kletterplattform, Farnen
  H2.putT(15.4, 1.8, tree(1.2, 2)); H2.putT(9.8, 1.4, broad(0.9, 1));
  for (const [tx, ty, k] of [[11.0, 4.2, 1.3], [13.8, 8.6, 1.4], [10.4, 10.2, 1.0], [14.6, 3.6, 0.9]]) H2.putT(tx, ty, warmRock(k), rnd() < 0.5, { foot: { c: [tx, ty], r: 0.6 * k } });
  // Wärmelampen an Stangen
  for (const [tx, ty] of [[11.8, 3.4], [14.6, 7.8]]) H2.putT(tx, ty, `<line x1="0" y1="0" x2="0" y2="-96" stroke="${C.steelL}" stroke-width="2.4"/><path d="M0 -96 L-22 -90" stroke="${C.steelL}" stroke-width="2.4"/><path d="M-30 -86 L-16 -94 L-14 -86 Z" fill="${C.steel}"/><path d="M-28 -86 L-16 -92 L-15 -87 Z" fill="${C.coral}"/>`, false, { foot: { c: [tx, ty], r: 0.2 } });
  const SK = require('./skink.cjs');
  if (draw) { H2.putT(11.0, 4.4, fig(SK.idle(0.2)), false, SKIP); H2.putT(13.6, 8.8, fig(SK.idle(0.6)), true, SKIP); }
  for (const [tx, ty] of [[9.4, 12.0], [15.6, 11.8], [12.4, 6.2], [9.4, 6.4]]) H2.putT(tx, ty, rnd() < 0.5 ? fern(1.2) : shrub(0.8, 3), rnd() < 0.5);
  // Ausbau bei Q: in der Höhle füllen die Gehege schon den Raum, dafür kommt Einrichtung dazu (cond.min)
  const lamp = `<line x1="0" y1="0" x2="0" y2="-96" stroke="${C.steelL}" stroke-width="2.4"/><path d="M0 -96 L-22 -90" stroke="${C.steelL}" stroke-width="2.4"/><path d="M-30 -86 L-16 -94 L-14 -86 Z" fill="${C.steel}"/><path d="M-28 -86 L-16 -92 L-15 -87 Z" fill="${C.coral}"/>`;
  const mush = `<path d="M0 0 L0 -6" stroke="#C9D6CF" stroke-width="2"/><ellipse cx="0" cy="-7" rx="5" ry="2.6" fill="#9FF0E0"/><circle cx="0" cy="-8" r="9" fill="#9FF0E0" opacity="0.15"/><path d="M5 0 L5 -4" stroke="#C9D6CF" stroke-width="1.6"/><ellipse cx="5" cy="-5" rx="3.4" ry="1.8" fill="#7FE0D6"/>`;
  const up = (pen, min) => ({ cond: { pen, min } });
  for (const [k, rx, ry, rs, lx, ly] of [[1, 12.4, 10.8, 1.2, 13.2, 10.0], [2, 10.2, 7.8, 1.1, 10.9, 7.0]]) {
    H2.putAbs(rx + 1.5, ry + 1.5, poly(isoCircle(rx, ry, 1.5, 0, 24), C.warm, ' opacity="0.16"'), { decal: true, foot: null, ...up('skinks', k) });
    H2.putT(rx, ry, warmRock(rs), k === 2, { foot: { c: [rx, ry], r: 0.6 * rs }, ...up('skinks', k) });
    H2.putT(lx, ly, lamp, false, { foot: { c: [lx, ly], r: 0.2 }, ...up('skinks', k) }); }
  for (const [tx, ty] of [[2.0, 11.6], [6.8, 10.2], [1.4, 5.2]]) H2.putT(tx, ty, mush, false, up('bats', 1));
  H2.putT(7.3, 5.8, mush, true, up('bats', 2)); H2.putT(1.2, 12.0, stalagmite(T, 0.9), false, up('bats', 2)); H2.putT(7.2, 1.6, stalagmite(T, 1.2), true, up('bats', 2));
  H3.putAbs(20.6 + 1.6, 9.6 + 1.2, poly(isoCircle(20.6, 9.6, 1.6, 0, 30, 1.2), '#8C7A5A') + poly(isoCircle(20.6, 9.6, 1.25, -2, 30, 0.9), '#76664A'), { decal: true, foot: null, ...up('tortoises', 1) });
  H3.putT(23.6, 10.8, bigFern(1.0), false, up('tortoises', 1));
  H3.putT(23.4, 7.6, palm(110, 8, 0), false, up('tortoises', 2)); H3.putT(18.0, 3.8, shrub(1.2, 2), true, up('tortoises', 2)); H3.putT(22.6, 3.0, bigFern(0.9), false, up('tortoises', 2));
  // Trennung Gehege 2 | 3: niedrige Glaswand
  const fence = fenceGlass([16.4, 0.3], [16.4, GY - 0.2], 0, 48);
  // Gehege 3: Flusspferde und Schildkröten im Tageslicht
  H3.putT(18.6, 9.9, fig(TOR.idle(0.1)), false, SKIP); H3.putT(19.2, 3.4, fig(TOR.idle(0.5)), true, SKIP);
  H3.putT(17.6, 1.2, palm(120, -8, 0)); H3.putT(25.2, 2.0, broad(1.2, 3)); H3.putT(24.6, 4.4, palm(100, 12, 0));
  for (const [tx, ty] of [[17.2, 12.0], [20.0, 12.1], [25.4, 11.7], [18.2, 6.0], [25.0, 7.6], [17.4, 7.5]]) H3.putT(tx, ty, rnd() < 0.5 ? bigFern(0.8 + rnd() * 0.4) : shrub(1 + rnd() * 0.4, Math.floor(rnd() * 4)), rnd() < 0.5);

  // ---- Die große Glasscheibe ----
  let glass = box(0, GY - 0.12, X, 0.24, 0, 8, C.steelL, C.steel, C.steelD);
  // Tore in die Gehege (Andre: begehbar): Flughunde, Skinke, Schildkröten; dort ist die Scheibe bis 96 offen
  const HGT = [[0.5, 2.1, 'bats'], [11.75, 13.45, 'skinks'], [22.0, 23.8, 'tortoises']];
  { let u = 0; for (const [a, b] of HGT) { glass += poly([P(u, GY, 8), P(a, GY, 8), P(a, GY, GH), P(u, GY, GH)], C.glass, ' fill-opacity="0.16"') + poly([P(a, GY, 96), P(b, GY, 96), P(b, GY, GH), P(a, GY, GH)], C.glass, ' fill-opacity="0.16"'); u = b; }
    glass += poly([P(u, GY, 8), P(X, GY, 8), P(X, GY, GH), P(u, GY, GH)], C.glass, ' fill-opacity="0.16"'); }
  // Spiegelungen: helle schräge Streifen
  for (const u of [3.0, 7.2, 14.6, 18.6]) glass += poly([P(u, GY, 30), P(u + 0.6, GY, 30), P(u + 1.8, GY, 150), P(u + 1.2, GY, 150)], C.glassL, ' opacity="0.22"') + poly([P(u + 0.9, GY, 30), P(u + 1.1, GY, 30), P(u + 2.3, GY, 150), P(u + 2.1, GY, 150)], C.glassL, ' opacity="0.18"');
  const PANES = [0, 2.6, 5.2, 7.8, 10.4, 11.6, 13.6, 16.4, 19.0, 21.6, 24.2, X];
  for (const u of PANES) glass += box(u - 0.08, GY - 0.08, 0.16, 0.16, 8, GH - 8, C.steelL, C.steel, C.steelD);
  // Türen der Tore: im Spiel beweglich, nur fürs Vorschaubild fest
  if (draw) for (const [a, b] of HGT) glass += poly([P(a, GY, 8), P(b, GY, 8), P(b, GY, 92), P(a, GY, 92)], C.glass, ' fill-opacity="0.45"') + line(P((a + b) / 2, GY, 8), P((a + b) / 2, GY, 92), C.steel, 2);
  // oberer Träger mit kleinen Strahlern
  glass += box(0, GY - 0.2, X, 0.4, GH, 12, C.steelL, C.steel, C.steelD);
  for (let u = 1.3; u < X; u += 2.6) { const [x, y] = P(u, GY - 0.2, GH); glass += `<rect x="${x - 4}" y="${y - 2}" width="8" height="4" fill="${C.warm}"/>`; }
  // Schilder je Gehege am Fuß der Scheibe
  for (const [u, col] of [[4.0, C.screenD], [8.9, C.ochre], [19.6, C.coral]]) glass += poly([P(u, GY + 0.13, 12), P(u + 1.4, GY + 0.13, 12), P(u + 1.4, GY + 0.13, 26), P(u, GY + 0.13, 26)], col);

  // ---- Innen: Beobachtungsplätze ----
  const I = scene();
  const desk = (x, y, w, icon) => { let o = box(x, y, w, 0.8, 0, 30, C.steelL, C.steel, C.steelD);
    o += box(x + 0.15, y + 0.15, w - 0.3, 0.1, 30, 22, C.steelD, C.steelD, C.steelD) + poly([P(x + 0.25, y + 0.25, 33), P(x + w - 0.25, y + 0.25, 33), P(x + w - 0.25, y + 0.25, 50), P(x + 0.25, y + 0.25, 50)], C.screenD);
    for (let k = 0; k < 3; k++) o += line(P(x + 0.4, y + 0.25, 38 + k * 4), P(x + 0.4 + (w - 0.8) * (0.4 + rnd() * 0.5), y + 0.25, 38 + k * 4), C.tealD, 1.6);
    if (icon) { const [ix, iy] = P(x + w - 0.6, y + 0.25, 36); o += `<g transform="translate(${ix} ${iy}) scale(0.22)">${icon}</g>`; }
    for (let k = 0; k < 4; k++) { const [px, py] = P(x + 0.3 + k * 0.3, y + 0.6, 30); o += `<rect x="${px - 2}" y="${py - 1.5}" width="4" height="2.4" fill="${[C.coral, C.ochre, C.screen][k % 3]}"/>`; }
    return o; };
  I.putAbs(4.6, GY + 1.2, desk(2.4, GY + 0.4, 2.2, FOX.sleep(0)), box2(2.4, GY + 0.3, 4.6, GY + 1.2));
  I.putAbs(21.6, GY + 1.2, desk(19.2, GY + 0.4, 2.4, TOR.idle(0)), box2(19.2, GY + 0.3, 21.6, GY + 1.2));
  // Spektiv auf Stativ zum Flusspferd
  I.putT(25.0, GY + 0.8, `${shadow(12)}<path d="M0 0 L0 -40 M-8 4 L0 -30 M8 4 L0 -30" stroke="${C.ink}" stroke-width="2.4"/><g transform="translate(0 -44) rotate(-22)"><rect x="-18" y="-5" width="30" height="10" rx="2" fill="${C.metal}"/><rect x="-24" y="-6" width="8" height="12" rx="2" fill="${C.ochre}"/><rect x="10" y="-3.5" width="6" height="7" fill="${C.ink}"/></g>`);
  // Holo-Tafeln: je Art eine Säule an der Scheibe
  holo(I, 6.6, GY + 1.0, 'flyingfox'); holo(I, 9.6, GY + 1.0, 'skink'); holo(I, 17.2, GY + 1.0, 'tortoise');
  // Futterwagen am Tor
  I.putAbs(14.4, GY + 1.6, box(13.6, GY + 0.9, 0.8, 0.7, 6, 18, C.steelL, C.steel, C.steelD) + box(13.7, GY + 1.0, 0.25, 0.25, 24, 8, C.ochre, C.ochre, C.ochreD) + box(14.05, GY + 1.0, 0.25, 0.25, 24, 8, C.coral, C.coral, C.coralD) +
    `<circle cx="${P(13.7, GY + 1.6, 3)[0]}" cy="${P(13.7, GY + 1.6, 3)[1]}" r="3" fill="${C.ink}"/><circle cx="${P(14.3, GY + 1.6, 3)[0]}" cy="${P(14.3, GY + 1.6, 3)[1]}" r="3" fill="${C.ink}"/>`, box2(13.6, GY + 0.9, 14.4, GY + 1.6));
  // Bank zur Scheibe
  I.putAbs(18.0, GY + 3.4, box(15.0, GY + 2.8, 3.0, 0.6, 0, 12, C.steelL, C.steel, C.steelD) + box(15.1, GY + 2.9, 2.8, 0.4, 12, 4, '#57B3AE', C.teal, C.tealD), box2(15.0, GY + 2.8, 18.0, GY + 3.4));
  // Kisten, Kabel, Tropfsteine, Lampen
  I.putT(25.0, 17.6, stalagmite(T, 1.4)); I.putT(1.2, 18.2, stalagmite(T, 1.1)); I.putT(24.2, 18.4, stalagmite(T, 0.8));
  I.putT(6.4, 18.0, `${shadow(16)}${box(-0.35, -0.35, 0.7, 0.7, 0, 22, C.steelL, C.steel, C.steelD)}${line(P(-0.35, 0.35, 11), P(0.35, 0.35, 11), C.ochre, 2)}`);
  I.putT(7.2, 18.3, `${shadow(12)}${box(-0.25, -0.25, 0.5, 0.5, 0, 16, C.steelL, C.steel, C.steelD)}`);
  for (const [tx, ty] of [[5.0, 16.4], [17.0, 17.6]]) {
    I.putAbs(tx - 1.3, ty - 1.3, poly(isoCircle(tx, ty, 1.3, 0, 24), C.warm, ' opacity="0.12"'), DECAL);
    I.putT(tx, ty, `<line x1="0" y1="0" x2="0" y2="-54" stroke="${C.steelL}" stroke-width="2.4"/><path d="M-7 -54 L7 -54 L4 -62 L-4 -62 Z" fill="${C.steelL}"/><rect x="-5" y="-55" width="10" height="3" fill="${C.warm}"/>`);
  }
  I.putT(21.6, 18.0, bigPlant(1.0, C.steel, C.steelD));
  // Probentisch mit Mikroskop und Gläsern
  { const x = 1.6, y = 16.0; let t = box(x, y, 2.4, 0.9, 0, 28, C.steelL, C.steel, C.steelD);
    const [mx, my] = P(x + 0.6, y + 0.45, 28);
    t += `<g transform="translate(${mx} ${my})"><rect x="-6" y="-3" width="12" height="3" fill="${C.ink}"/><path d="M-2 -3 L-2 -16 L4 -24 L7 -22 L2 -15 L2 -3 Z" fill="${C.metalL}"/><rect x="2" y="-30" width="5" height="9" fill="${C.ink}" transform="rotate(-20 4 -25)"/><rect x="-5" y="-11" width="10" height="2" fill="${C.metal}"/></g>`;
    for (const [k, col] of [[1.3, C.screen], [1.6, '#9FD07A'], [1.9, C.ochre]]) { const [jx, jy] = P(x + k, y + 0.45, 28); t += `<rect x="${jx - 3.5}" y="${jy - 14}" width="7" height="14" fill="${C.glassL}" fill-opacity="0.7"/><rect x="${jx - 3.5}" y="${jy - 8}" width="7" height="8" fill="${col}"/><rect x="${jx - 4}" y="${jy - 16}" width="8" height="3" fill="${C.steelD}"/>`; }
    I.putAbs(x + 2.4, y + 0.9, t, box2(x, y, x + 2.4, y + 0.9)); }
  I.putT(12.8, 18.2, `${shadow(18)}${box(-0.4, -0.4, 0.8, 0.8, 0, 24, C.steelL, C.steel, C.steelD)}${box(-0.3, -0.3, 0.6, 0.6, 24, 16, C.steelL, C.steel, C.steelD)}${line(P(-0.4, 0.4, 12), P(0.4, 0.4, 12), C.coral, 2)}`);
  // Figuren: Ivy von hinten an der Scheibe, Forscher beobachten
  I.putT(10.6, GY + 0.7, fig(GIRL.idleBack(0)), false, SKIP);
  // Tor ins Tal: Portal am rechten Ende (Glasschiebetür, Leuchtstreifen)
  { const x = X - 0.25, y0 = GY + 1.4, y1 = GY + 3.6; let d = box(x - 0.2, y0 - 0.2, 0.4, 0.3, 0, 104, C.steelL, C.steel, C.steelD) + box(x - 0.2, y1 - 0.1, 0.4, 0.3, 0, 104, C.steelL, C.steel, C.steelD);
    if (draw) d += poly([P(x, y0, 0), P(x, y1, 0), P(x, y1, 96), P(x, y0, 96)], '#9FD8A8', ' fill-opacity="0.55"') + line(P(x, (y0 + y1) / 2, 0), P(x, (y0 + y1) / 2, 96), C.steel, 2);
    d += box(x - 0.2, y0 - 0.2, 0.4, y1 - y0 + 0.4, 96, 10, C.steelL, C.steel, C.steelD) + line(P(x + 0.2, y0, 100), P(x + 0.2, y1, 100), C.glow, 3);
    I.putAbs(X, y1 + 0.2, d, { foot: null, over: true }); }

  const c = P(13, 9.5);
  if (draw) finish('zuflucht-berg-habitat', [c[0], c[1] - 110, 1440, 810], T.cut,
    back + H2.svg() + fence + H3.svg() + glass + I.svg() + roomCut(X, Y, WH, T), 'Im Berg: Beobachtungshöhle mit Habitat hinter Glas');
  // Spieldaten: Gehege (Kachel-Vielecke, je Art) mit Teich/Wasser; Ivy nur vorne im Innenraum
  const pens = [
    { id: 'bats', sp: ['flyingfox'], poly: [[0.4, 0.8], [7.6, 0.8], [7.6, GY - 0.6], [0.4, GY - 0.6]], hole: { e: [4.0, 4.4, 3.1, 2.7] }, roosts, layer: 0 },
    { id: 'skinks', sp: ['skink'], poly: [[9.2, 0.8], [15.8, 0.8], [15.8, GY - 0.6], [9.2, GY - 0.6]], layer: 0 },
    { id: 'tortoises', sp: ['tortoise'], poly: [[17.0, 1.0], [X - 0.6, 1.0], [X - 0.6, GY - 0.6], [17.0, GY - 0.6]], layer: 2 },
  ];
  const study = [...studyAt(6.6, GY + 1.0, 'flyingfox'), ...studyAt(9.6, GY + 1.0, 'skink'), ...studyAt(17.2, GY + 1.0, 'tortoise')];
  return { id: 'observe', study, X, Y, sky: T.cut, bg: back, pen: [...H2.items().map((o) => ({ ...o, layer: 0 })), ...H3.items().map((o) => ({ ...o, layer: 2 }))],
    penMid: fence, glass, room: I.items(), front: roomCut(X, Y, WH, T), pens,
    walk: { rects: [[0.4, GY + 0.5, X - 0.3, Y]], holes: [] },
    gates: HGT.map(([a, b, pen]) => ({ plane: 'y', at: GY, u0: a, u1: b, h: 92, kind: 'glass', frame: true, pen, link: [a + 0.1, GY - 1.0, b - 0.1, GY + 0.6] })),
    doors: [{ id: 'cave', to: 'cave', zone: [0, 15.6, 0.6, 17.6], spawn: [1.3, 16.6], gate: { plane: 'x', at: 0, u0: 15.7, u1: 17.5, h: 86, kind: 'metal' } },
      { id: 'aquarium', to: 'aquarium', zone: [0, 13.6, 0.6, 14.9], spawn: [1.3, 14.25], gate: { plane: 'x', at: 0, u0: 13.65, u1: 14.85, h: 110, kind: 'metal' } },
      { id: 'valley', to: 'valley', zone: [X - 0.8, GY + 1.5, X, GY + 3.5], spawn: [X - 1.6, GY + 2.5], gate: { plane: 'x', at: X - 0.25, u0: GY + 1.4, u1: GY + 3.6, h: 96, kind: 'glass', front: true } }], start: [10.6, GY + 1.4] };
};

// =====================================================================
// Bild 6: Aquarium (plan.md 5.7), eigener Raum an der Beobachtungshöhle (Tür in deren linker Wand). Dunkler Höhlenraum,
// die ganze Rückseite ist eine Scheibe in eine Unterwasser-Grotte. Darin schwimmen die mitgenommenen ausgestorbenen Fische
// in Seitenansicht (stil-tests/fische.cjs), vorne Steg, Bank und das Fisch-Pult (öffnet das Fischbuch).
// Varianten: A Meer | Fluss getrennt durch einen Felsrücken, B ein großes Becken für alle, C wie A, aber tiefblau mit Leuchtpflanzen.
// =====================================================================
const aquarium = (v = 'A', draw = true) => {
  seed = 91;
  const FI = require('./fische.cjs').FISH, GIRL = require('./girl.cjs');
  const T = ROCK.cave, X = 16, Y = 14, WH = 230, GY = 7.5, WL = 170;   // WL: Wasserhöhe
  const deep = v === 'C';
  const split = v !== 'B', RX = 9.6;   // Felsrücken zwischen Meer (links) und Fluss (rechts)
  const W = deep ? { sea: '#1E4F7A', river: '#244F4A', surf: '#3E7FA8', sand: '#6E7F86', ray: '#7FD3E8' }
    : { sea: '#2F86A8', river: '#3F7F6A', surf: '#8FD3E8', sand: '#D9C79E', ray: '#E8FAFF' };
  const sh = roomShell(X, Y, WH, T, { stalactites: true, band: 46, moss: 0.1 });
  let back = sh.s;
  const { atL, atR } = sh;
  // Boden: Fels vorne, im Becken Sand (Meer) und Kies (Fluss)
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], T.floor);
  back += poly([P(0, 0), P(split ? RX : X, 0), P(split ? RX : X, GY), P(0, GY)], W.sand);
  if (split) back += poly([P(RX, 0), P(X, 0), P(X, GY), P(RX, GY)], deep ? '#4E5A52' : '#9A9478');
  for (let i = 0; i < 260; i++) { const tx = rnd() * X, ty = rnd() * GY, river = split && tx > RX;
    back += poly(isoCircle(tx, ty, 0.12 + rnd() * 0.25, 0, 6), river ? (rnd() < 0.5 ? '#7E7A62' : '#6A6A58') : (deep ? '#5E6E76' : rnd() < 0.5 ? '#E8D9B2' : '#C9B68A')); }
  // Lichtmuster auf dem Grund
  for (let i = 0; i < 40; i++) { const tx = rnd() * X, ty = rnd() * GY, [x, y] = P(tx, ty);
    back += `<path d="M${x - 14} ${y} Q${x - 6} ${y - 4} ${x} ${y} T${x + 14} ${y}" stroke="${W.ray}" stroke-width="1.4" fill="none" opacity="${deep ? 0.15 : 0.35}"/>`; }
  // Wasser hinten (über Wänden und Grund im Becken)
  const vol = (u0, u1, col, op) => poly([P(u0, GY, 0), P(u1, GY, 0), P(u1, 0, 0), P(u1, 0, WL), P(u0, 0, WL), P(u0, GY, WL)], col, ` opacity="${op}"`);
  back += split ? vol(0, RX, W.sea, 0.5) + vol(RX, X, W.river, 0.5) : vol(0, X, W.sea, 0.5);
  // linke Beckenwand (Wasser bis WL) etwas dunkler
  back += poly([atL(0, 0), atL(GY, 0), atL(GY, WL), atL(0, WL)], deep ? '#0E2A40' : '#1F5A74', ' opacity="0.35"');

  // ---- im Becken: Deko und Fische, nach Fußpunkt ----
  const U = scene();
  const Sw = scene();   // Pflanzen, die im Spiel schwingen (eigene Bilder, tag 'sway')
  const rockT = { base: deep ? '#3E4650' : '#5E6A70', alt: deep ? '#46505A' : '#6C787E', ledge: deep ? '#56606A' : '#86929A' };
  const boulder = (s = 1) => `<g transform="scale(${s})"><path d="M-24 0 L-22 -18 L-10 -30 L8 -32 L22 -20 L24 0 Z" fill="${rockT.base}"/><path d="M-22 -18 L-10 -30 L8 -32 L4 -22 L-12 -16 Z" fill="${rockT.ledge}"/><path d="M24 0 L22 -20 L8 -32 L4 -22 L8 0 Z" fill="${rockT.alt}"/></g>`;
  const kelp = (h, col = '#4E8F5E', colL = '#6AA873') => { let s = ''; for (let k = 0; k < 3; k++) { const dx = (k - 1) * 6;
    s += `<path d="M${dx} 0 C${dx - 8} ${-h * 0.3} ${dx + 8} ${-h * 0.6} ${dx - 2} ${-h * (0.8 + k * 0.08)}" stroke="${k === 1 ? colL : col}" stroke-width="5" fill="none" stroke-linecap="round"/>`; } return s; };
  const coral = (kind, col, colD) => kind === 'branch'
    ? `<path d="M0 0 L-2 -14 L-12 -26 M-2 -14 L6 -30 M6 -30 L2 -40 M6 -30 L14 -38 M-12 -26 L-16 -36" stroke="${col}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M0 0 L-2 -14 L6 -30" stroke="${colD}" stroke-width="2.4" fill="none"/>`
    : kind === 'brain' ? `<path d="M-16 0 C-16 -16 16 -16 16 0 Z" fill="${col}"/><path d="M-12 -4 C-6 -10 0 -2 6 -9 M-8 -9 C-2 -13 6 -12 10 -6" stroke="${colD}" stroke-width="1.6" fill="none"/>`
    : `<path d="M-10 0 L-14 -22 L-6 -10 L-4 -30 L2 -12 L6 -28 L8 -10 L14 -20 L10 0 Z" fill="${col}"/><path d="M-4 -30 L2 -12 L-1 0 L-6 -10 Z" fill="${colD}"/>`;
  const root = () => `<path d="M0 0 C-10 -20 -30 -30 -40 -60 M-12 -24 C-20 -30 -30 -32 -36 -28 M0 0 C10 -16 24 -22 30 -44" stroke="#5E4A34" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 0 C-10 -20 -30 -30 -40 -60" stroke="#7A6248" stroke-width="2" fill="none"/>`;
  const glowPlant = () => `<path d="M0 0 C-4 -14 4 -22 0 -34" stroke="#4FBFB4" stroke-width="3" fill="none"/><circle cx="0" cy="-34" r="4" fill="#9FF0E0"/><circle cx="0" cy="-34" r="12" fill="#9FF0E0" opacity="0.18"/><circle cx="-4" cy="-18" r="2.4" fill="#7FE0D6"/>`;
  const reefLeft = split ? RX - 0.4 : X - 0.4;
  // Felsen an der Rückwand, Steine im Sand
  for (let u = 0.6; u < X - 0.4; u += 1.1 + rnd() * 1.4) U.putT(u, 0.5 + rnd() * 0.8, boulder(1.2 + rnd() * 1.3));
  for (let i = 0; i < 6; i++) U.putT(0.4 + rnd() * 1.0, 1.5 + rnd() * (GY - 2.5), boulder(0.9 + rnd() * 0.8));
  if (split) for (let ty = 0.6; ty < GY - 0.3; ty += 0.6 + rnd() * 0.3) U.putT(RX + (rnd() - 0.5) * 0.4, ty, boulder(1.1 + rnd() * 0.6), rnd() < 0.5);
  if (!split) { // Felsbogen in der Mitte
    U.putAbs(11.5, 3.2, `<path d="${(() => { const a = P(9.4, 2.6), b = P(13.6, 2.6); return `M${a[0]} ${a[1]} L${a[0] + 6} ${a[1] - 90} Q${(a[0] + b[0]) / 2} ${a[1] - 150} ${b[0] - 6} ${b[1] - 90} L${b[0]} ${b[1]} L${b[0] - 22} ${b[1]} L${b[0] - 26} ${b[1] - 80} Q${(a[0] + b[0]) / 2} ${a[1] - 118} ${a[0] + 26} ${a[1] - 80} L${a[0] + 22} ${a[1]} Z`; })()}" fill="${rockT.base}"/>`); }
  // Meer: Korallen und Tang
  const CORALS = deep ? [['branch', '#9A6FD0', '#7A4FB0'], ['brain', '#4FBFB4', '#2E7C74'], ['fan', '#5F8FD6', '#3A6FAE']]
    : [['branch', '#E9876D', '#C96B53'], ['brain', '#E8B84E', '#C89436'], ['fan', '#D97AA0', '#B85C7E'], ['branch', '#F2A285', '#E9876D']];
  for (let i = 0; i < 16; i++) { const c = CORALS[i % CORALS.length]; U.putT(0.8 + rnd() * (reefLeft - 1.2), 1.2 + rnd() * (GY - 2.2), `<g transform="scale(${1 + rnd() * 0.6})">${coral(...c)}</g>`, rnd() < 0.5); }
  for (let i = 0; i < 7; i++) Sw.putT(0.8 + rnd() * (reefLeft - 1.2), 0.9 + rnd() * (GY - 1.6), kelp(90 + rnd() * 70, deep ? '#2F6448' : '#4E8F5E', deep ? '#3F7F5A' : '#6AA873'));
  // Fluss: Wurzeln, Wasserpflanzen
  if (split) { for (let i = 0; i < 4; i++) U.putT(RX + 1.2 + rnd() * (X - RX - 2), 0.8 + rnd() * 2.5, `<g transform="scale(${1.2 + rnd() * 0.8})">${root()}</g>`, rnd() < 0.5);
    for (let i = 0; i < 9; i++) Sw.putT(RX + 0.8 + rnd() * (X - RX - 1.4), 1 + rnd() * (GY - 1.8), kelp(50 + rnd() * 60, '#5B7A3A', '#7A9A4A')); }
  if (deep) for (let i = 0; i < 12; i++) Sw.putT(0.6 + rnd() * (X - 1.2), 0.8 + rnd() * (GY - 1.4), glowPlant(), rnd() < 0.5);
  // Fische (nur die ausgestorbenen leben hier): Größe wie im Spiel (Quastenflosser etwa so lang wie Ivy groß ist)
  const len = (cm) => 82 * Math.sqrt(cm / 150);
  const fishAt = (id, tx, ty, z, right) => { const k = len(FI[id].cm || 30) / 100, [x, y] = P(tx, ty, z);
    U.putAbs(tx, ty, `<g transform="translate(${(x - 50 * k * (right ? -1 : 1)).toFixed(1)} ${y.toFixed(1)}) scale(${right ? -k : k} ${k})">${FI[id].draw()}</g>`); };
  const SEA = [['coelacanth', 2.4, 4.4, 110, false], ['coelacanth', 6.4, 3.0, 56, true], ['dapedium', 3.8, 6.2, 136, true], ['dapedium', 4.6, 6.5, 122, true], ['dapedium', 7.6, 5.4, 34, false]];
  const RIV = [['lungfish', 12.6, 4.0, 60, false], ['bothriolepis', 11.0, 6.2, 16, true], ['bothriolepis', 14.2, 5.6, 100, false]];
  if (draw) for (const [id, tx, ty, z, r] of split ? [...SEA, ...RIV] : [...SEA, ...RIV.map(([i, a, b, c, d]) => [i, a - 1, b, c, d])]) fishAt(id, tx, ty, z, r);
  // Bläschen
  for (let i = 0; i < 26; i++) { const [x, y] = P(rnd() * X, rnd() * GY, 20 + rnd() * (WL - 30)); if (draw) U.putAbs(GY, GY, `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.2 + rnd() * 2).toFixed(1)}" fill="none" stroke="#E8FAFF" stroke-width="1" opacity="0.6"/>`); }
  // Wasser vorne (leicht) und Lichtstrahlen von oben
  let front = split ? vol(0, RX, W.sea, 0.14) + vol(RX, X, W.river, 0.14) : vol(0, X, W.sea, 0.14);
  for (const [u, w] of [[1.5, 1.2], [5, 0.9], [8, 1.4], [12, 1.0]]) front += poly([P(u, 0, WL), P(u + w, 0, WL), P(u + w + 2, GY, 0), P(u + 2, GY, 0)], W.ray, ` opacity="${deep ? 0.05 : 0.1}"`);
  // Wasseroberfläche
  front += poly([P(0, 0, WL), P(X, 0, WL), P(X, GY, WL), P(0, GY, WL)], W.surf, ' opacity="0.28"');
  for (let i = 0; i < 18; i++) { const [x, y] = P(rnd() * X, rnd() * GY, WL); front += `<path d="M${x - 12} ${y} Q${x} ${y - 3} ${x + 12} ${y}" stroke="#E8FAFF" stroke-width="1.2" fill="none" opacity="0.5"/>`; }
  // Scheibe mit Rahmen
  let glass = box(0, GY - 0.12, X, 0.24, 0, 8, C.steelL, C.steel, C.steelD);
  glass += poly([P(0, GY, 8), P(X, GY, 8), P(X, GY, WL + 14), P(0, GY, WL + 14)], C.glass, ' fill-opacity="0.12"');
  for (const u of [2.2, 6.6, 11.4]) glass += poly([P(u, GY, 30), P(u + 0.6, GY, 30), P(u + 1.8, GY, 170), P(u + 1.2, GY, 170)], C.glassL, ' opacity="0.2"');
  for (let u = 0; u <= X + 0.01; u += X / 5) glass += box(u - 0.08, GY - 0.08, 0.16, 0.16, 8, WL + 6, C.steelL, C.steel, C.steelD);
  glass += box(0, GY - 0.2, X, 0.4, WL + 14, 12, C.steelL, C.steel, C.steelD);
  for (let u = 1.6; u < X; u += 3.2) { const [x, y] = P(u, GY - 0.2, WL + 14); glass += `<rect x="${x - 4}" y="${y - 2}" width="8" height="4" fill="${C.screen}"/>`; }
  // Schilder Meer / Fluss am Fuß der Scheibe
  if (split) for (const [u, col] of [[4.0, '#4F8FD6'], [12.0, '#6E9A5E']]) glass += poly([P(u, GY + 0.13, 12), P(u + 1.6, GY + 0.13, 12), P(u + 1.6, GY + 0.13, 26), P(u, GY + 0.13, 26)], col);
  // ---- Innen: Steg, Bank, Fisch-Pult, Tür zur Beobachtungshöhle ----
  let inner = poly([P(0, GY), P(X, GY), P(X, GY + 1.8), P(0, GY + 1.8)], C.steel);
  for (let i = 1; i < X; i += 1.3) inner += line(P(i, GY), P(i, GY + 1.8), C.steelD, 1);
  inner += line(P(0, GY + 1.8), P(X, GY + 1.8), C.screen, 2, ' opacity="0.7"');
  // bläuliches Licht vom Becken auf dem Boden
  inner += poly([P(0, GY + 1.8), P(X, GY + 1.8), P(X, GY + 5), P(0, GY + 5.4)], deep ? '#3E7FA8' : '#8FD3E8', ' opacity="0.1"');
  const door = [atL(9.6, 0), atL(11.8, 0), atL(11.8, 118), atL(11.2, 128), atL(10.2, 128), atL(9.6, 118)];   // so hoch wie die Alk-Tür (Andre)
  inner += poly(door, C.warmD) + poly([atL(9.9, 0), atL(11.5, 0), atL(11.5, 112), atL(9.9, 112)], C.warm) + poly(door, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
  inner += poly([P(0, 9.6), P(0, 11.8), P(2.4, 12.6), P(2.4, 10.4)], C.warm, ' opacity="0.14"');
  const I = scene();
  // Fisch-Pult: schräger Bildschirm mit Fischumriss (E öffnet das Fischbuch)
  { const x = 7.0, y = GY + 0.5; let d = box(x, y, 2.0, 0.7, 0, 28, C.steelL, C.steel, C.steelD);
    d += poly([P(x + 0.15, y + 0.2, 30), P(x + 1.85, y + 0.2, 30), P(x + 1.85, y + 0.2, 54), P(x + 0.15, y + 0.2, 54)], C.screenD);
    const [fx, fy] = P(x + 1.0, y + 0.2, 42); d += `<g transform="translate(${fx - 18} ${fy}) scale(0.36)">${FI.coelacanth.draw()}</g>`;
    I.putAbs(x + 2.0, y + 0.7, d, box2(x, y, x + 2.0, y + 0.7)); }
  // Bänke zur Scheibe
  for (const bx of [2.6, 11.0]) I.putAbs(bx + 3.0, GY + 3.6, box(bx, GY + 3.0, 3.0, 0.6, 0, 12, C.steelL, C.steel, C.steelD) + box(bx + 0.1, GY + 3.1, 2.8, 0.4, 12, 4, '#57B3AE', C.teal, C.tealD), box2(bx, GY + 3.0, bx + 3.0, GY + 3.6));
  I.putT(14.8, 12.8, bigPlant(1.0, C.steel, C.steelD)); I.putT(1.4, 13.2, stalagmite(T, 1.1)); I.putT(15.2, 9.8, stalagmite(T, 0.8));
  if (draw) I.putT(5.0, GY + 0.8, fig(GIRL.idleBack(0)), false, SKIP);
  const c = P(8, 7);
  if (draw) finish(`zuflucht-berg-aquarium-${v}`, [c[0], c[1] - 100, 1000, 562], T.cut,
    back + U.svg() + Sw.svg() + front + glass + inner + I.svg() + roomCut(X, Y, WH, T),
    { A: 'Aquarium A: Meer und Fluss getrennt (Felsrücken)', B: 'Aquarium B: ein großes Becken für alle', C: 'Aquarium C: wie A, tiefblau mit Leuchtpflanzen' }[v]);
  // Spieldaten: Becken (tank) für die lebenden Fische: Meer links, Fluss rechts; das Pult öffnet das Fischbuch
  return { id: 'aquarium', X, Y, sky: T.cut, bg: back + U.svg() + inner, pen: Sw.items().map((o) => ({ ...o, tag: 'sway', layer: 0 })), penMid: front, glass, room: I.items(), front: roomCut(X, Y, WH, T),
    tank: { sea: [0.7, RX - 0.5], river: [RX + 0.5, X - 0.6], ty: [GY - 3.4, GY - 0.6], z: [16, 96], top: WL, gy: GY },
    walk: { rects: [[0.4, GY + 0.5, X - 0.3, Y]], holes: [] },
    spots: [{ tag: 'fishbook', at: [8.0, GY + 1.7], r: 1.8, label: 'actFishBook', icon: 'rod' }],
    doors: [{ id: 'observe', to: 'observe', zone: [0, 9.8, 0.6, 11.6], spawn: [1.3, 10.7], gate: { plane: 'x', at: 0, u0: 9.9, u1: 11.5, h: 110, kind: 'metal' } }], start: [8.0, GY + 2.6] };
};

// =====================================================================
// Bild 7: Schneegehege (Eiszeit, plan.md 6d), hinter der bereiften Tür am Ende der linken Halle der Außenstation.
// Kalter Glaspavillon mit Holzdeck, dahinter verschneite Steppe (Bilder wie auf der Mammutsteppe, stil-tests/eis-steppe.cjs).
// Das Gehege wächst mit dem Ausbau bei Q (3 Stufen, nach hinten); später wohnen hier auch die anderen Eiszeit-Tiere.
// =====================================================================
const schnee = (draw = true) => {
  seed = 77;
  const ST = require('./eis-steppe.cjs').STEPPE;
  // Grüner Streifen (Insel) vorne, X × Y; Knickwand aus Glas trennt ihn vom Schnee; Erker (Bucht) ragt in den Schnee.
  // Kompakt (Andre): von der Tür zur Außenstation (links) sind es nur ein paar Schritte bis in den Erker.
  const X = 13, Y = 5, WY = 0.6, GH = 300;
  const E = { x0: 3.5, x1: 10, y0: -5 };                 // Erker: von x0 bis x1, nach hinten bis y0
  const WL = [[0, WY], [2.6, WY], [E.x0, -0.3], [E.x0, E.y0], [E.x1, E.y0], [E.x1, -0.3], [E.x1 + 0.9, WY], [X + 12, WY]];
  const RX = -7, RY = -6;                                // Felsecke des Berges links hinten
  const DV = [2.0, 3.6];                                  // Tür zur Außenstation (in der Wand x = 0)
  const GT = [0.7, 2.0];                                  // Tor ins Gehege (Pfleger), im linken Wandstück
  const inPoly = (pl, x, y) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const B = scene(), F = scene();
  const SNOW = ['#F3F5F3', '#E4EBEE', '#DCE5EA'], GR = ['#7FAE62', '#93C070', '#6A9852'];
  const behind = (tx, ty) => inPoly([...WL, [X + 12, -40], [-12, -40], [-12, WY]], tx, ty);
  const inErker = (tx, ty) => tx > E.x0 && tx < E.x1 && ty > E.y0 && ty < WY;
  // Boden: Schnee hinten, Gras vorne (nur der Streifen), Erker mit Holzdeck
  let g = poly([P(-40, -40), P(50, -40), P(50, WY), P(-40, WY)], SNOW[1]);
  for (let i = 0; i < 420; i++) { const tx = -16 + rnd() * 40, ty = -22 + rnd() * 22, r = 0.4 + rnd() * 1.2; if (!behind(tx, ty)) continue; g += poly(isoCircle(tx, ty, r, 0, 6), SNOW[i % 3]); }
  g += poly([P(0, WY), P(2.6, WY), P(E.x0, -0.3), P(E.x1, -0.3), P(E.x1 + 0.9, WY), P(X + 12, WY), P(X + 12, Y), P(0, Y)], GR[0]);
  for (let i = 0; i < 90; i++) { const tx = rnd() * (X + 8), ty = WY + rnd() * (Y - WY); g += poly(isoCircle(tx, ty, 0.3 + rnd() * 0.6, 0, 7), GR[1 + (i % 2)], ' opacity="0.7"'); }
  g += poly([P(E.x0, E.y0), P(E.x1, E.y0), P(E.x1, -0.3), P(E.x0, -0.3)], '#C9A97A');
  for (let u = E.x0 + 0.5; u < E.x1; u += 0.5) g += line(P(u, E.y0), P(u, -0.3), '#B8976A', 1);
  // Felswand des Berges links (Andre: keine leeren Flächen): Hier endet die Halle der Außenstation im Berg; Moos und Ranken
  // Ecke des Berges links hinten (x = RX, nach hinten bis y = RY): Hinter Erker und Pflegertor bleibt offener Schnee
  g += strata((u, z) => P(u, RY, z), -40, RX, -80, 760, { ...ROCK.cliff, base: ROCK.cliff.alt, alt: ROCK.cliff.base }, { moss: 0.25, band: 42, cracks: 10 });
  g += strata((u, z) => P(RX, u, z), RY, Y + 12, -80, 760, ROCK.cliff, { moss: 0.3, band: 42, cracks: 8 });
  g += poly([P(RX, WY), P(0, WY), P(0, Y + 16), P(RX, Y + 16)], GR[0]);   // Grün zwischen Fels und Hallenende
  // vorn: kein Schnitt, der Grünstreifen geht in dichtes Dschungelgrün über (wie im Tal; Andre: keine leeren Flächen)
  g += poly([P(-0.5, Y), P(X + 14, Y), P(X + 14, Y + 16), P(-0.5, Y + 16)], '#557F4C');
  for (let i = 0; i < 160; i++) { const tx = -0.5 + rnd() * (X + 14), ty = Y + rnd() * 16; g += poly(isoCircle(tx, ty, 0.4 + rnd() * 1.1, 0, 7), ['#4A7344', '#5E8A52', '#4F7A47', '#64904F'][i % 4]); }
  // Weg von der Tür am Erker vorbei
  g += poly([P(0, DV[0] + 0.1), P(X + 12, DV[0] + 0.1), P(X + 12, DV[1] - 0.1), P(0, DV[1] - 0.1)], '#D8C9A6');
  for (let u = 0.6; u < X + 12; u += 0.9) g += line(P(u, DV[0] + 0.1), P(u, DV[1] - 0.1), '#BFAE88', 1.2);
  g += poly([P(E.x0 + 2, -0.3), P(E.x1 - 2, -0.3), P(E.x1 - 2, DV[0] + 0.1), P(E.x0 + 2, DV[0] + 0.1)], '#D8C9A6');
  g += poly([P(GT[0] + 0.1, WY), P(GT[1] - 0.1, WY), P(GT[1] - 0.1, DV[0] + 0.1), P(GT[0] + 0.1, DV[0] + 0.1)], '#D8C9A6');   // Weg zum Tor ins Gehege

  // Gehege: eckig, hinter der Wand, um den Erker herum (Abstand, sonst ragen Tiere ins Deck); drei Ausbaustufen nach hinten
  const notch = (x0, x1, y1) => [[x1, -0.6], [E.x1 + 1.4, -0.6], [E.x1 + 1.4, E.y0 - 1.4], [E.x0 - 1.4, E.y0 - 1.4], [E.x0 - 1.4, -0.6], [x0, -0.6], [x0, y1], [x1, y1]];
  const SP = [notch(-2, 17, -9), notch(-3.5, 20, -11.5), notch(-5, 23, -14)];   // links bleibt Platz bis zur Felsecke (RX, RY)
  const pens = [{ id: 'snow', sp: ['mammoth', 'rhino', 'deer'], polys: SP, layer: 0 }];   // Riesenalk in der Alk-Halle, Säbelzahnkatze und Teratorn im Raubtiergehege (11. Dezember 2026)
  for (const q of pens) q.poly = q.polys[0];
  const ringAt = (tx, ty) => { for (const q of pens) for (let k = 1; k < q.polys.length; k++) if (inPoly(q.polys[k], tx, ty)) return { q, k }; return null; };
  // hinter der Wand: Lärchen, Findlinge, Zwergweiden, Schneewehen; im Gehege nur Grasbüschel und Wehen; im Ring weicht beim Ausbau das meiste
  for (let i = 0; i < 200; i++) {
    const tx = -14 + rnd() * 36, ty = -20 + rnd() * 20;
    if ((tx < RX + 0.6 && ty > RY - 1) || tx < RX - 6 || !behind(tx, ty) || !behind(tx + 1, ty + 1) || (tx > E.x0 - 1 && tx < E.x1 + 1 && ty > E.y0 - 1)) continue;
    const pen = inPoly(pens[0].poly, tx, ty), r = rnd(), v = Math.floor(rnd() * 3);
    let svg;
    if (pen) { if (rnd() < 0.75) continue; svg = rnd() < 0.3 ? ST.drift(null, v % 2) : ST.steppetuft(null, v); }
    else if (r < 0.22) svg = ST.larch(null, v % 2);
    else if (r < 0.36) svg = ST.erratic(null, v);
    else if (r < 0.5) svg = ST.willow(null, v % 2);
    else if (r < 0.7) svg = ST.drift(null, v % 2);
    else svg = ST.steppetuft(null, v);
    const ring = !pen && ringAt(tx, ty), go = ring && rnd() < 0.85;
    B.putT(tx, ty, svg, rnd() < 0.5, go ? { cond: { pen: 'snow', below: ring.k } } : undefined);
  }
  // im Gehege: Kratzstein und Heuraufe
  B.putT(13.6, -3.4, ST.erratic(null, 1), false, { foot: { c: [13.6, -3.4], r: 0.6 } });
  B.putT(1.3, -3.0, `<path d="M-28 -6 L28 -6 L22 -26 L-22 -26 Z" fill="#8C6440"/><path d="M-24 -24 C-18 -40 -4 -34 0 -42 C6 -34 18 -40 24 -24 Z" fill="#D8C27B"/>` +
    `<path d="M-28 -6 L-28 2 M28 -6 L28 2 M-28 -16 L28 -16" stroke="#6F4E31" stroke-width="3"/>`, false, { foot: { c: [1.3, -3.0], r: 0.5 } });
  // Schneekanonen im Gehege (Andre: beleben es): Gestell, schräges Rohr mit Lüfter hinten; der Schnee fliegt im Spiel (snowGuns)
  const GUN = (flip) => `${shadow(20)}<path d="M-14 0 L14 0 L10 -6 L-10 -6 Z" fill="${C.steel}"/><path d="M-2 -6 L-4 -40 M2 -6 L4 -40" stroke="${C.metalD}" stroke-width="4"/>` +
    `<g transform="translate(0 -46) rotate(-58)"><rect x="-26" y="-13" width="50" height="26" rx="5" fill="${C.metalL}"/><rect x="-26" y="-13" width="50" height="9" rx="4" fill="#9FB0BA"/>` +
    `<rect x="4" y="-13" width="6" height="26" fill="${C.teal}"/><rect x="24" y="-9" width="10" height="18" rx="3" fill="${C.metal}"/><circle cx="35" cy="0" r="5" fill="#BFE3EE"/>` +
    `<circle cx="-26" cy="0" r="14" fill="${C.metal}"/><circle cx="-26" cy="0" r="10" fill="${C.steel}"/><path d="M-34 0 L-18 0 M-26 -8 L-26 8" stroke="${C.metalL}" stroke-width="2.5"/></g>` +
    (draw ? Array.from({ length: 26 }, (_, i) => { const k = (i * 37 % 26) / 26; return `<circle cx="${(22 + k * 70 + ((i * 13) % 7) * 3 - 9).toFixed(1)}" cy="${(-84 - Math.sin(k * 2.6) * 120 + k * 40).toFixed(1)}" r="${(1.4 + ((i * 7) % 5) * 0.4).toFixed(1)}" fill="#FFFFFF" stroke="#B9CCD6" stroke-width="0.8" opacity="${(0.95 - k * 0.6).toFixed(2)}"/>`; }).join('') : '');
  const snowGuns = [{ at: [15.0, -5.8], dir: -1 }, { at: [10.5, -8.6], dir: -1 }];
  for (const q of snowGuns) { B.putT(...q.at, GUN(q.dir < 0), q.dir < 0, { foot: { c: q.at, r: 0.55 } }); B.putT(q.at[0] + q.dir * 2.0, q.at[1] + 0.9, ST.drift(null, 0), q.dir < 0); }
  if (draw) { const MM = require('./mammoth.cjs'), RH = require('./rhino.cjs');
    B.putT(1.2, -7.2, fig(MM.idle(0.2)), false, SKIP); B.putT(6.5, -8.0, fig(MM.graze(0.5)), true, SKIP); B.putT(13.5, -1.6, fig(RH.graze(0.3)), true, SKIP); B.putT(16.5, -4.6, fig(RH.idle(0.3)), false, SKIP); }

  // Glaswand: ein Linienzug in voller Höhe, der Erker ist nur eine Ausbuchtung derselben Wand (Andre: sonst hängen Streben in der
  // Luft). Überall dasselbe ruhige Raster: senkrechte Pfosten, keine Querstreben; Raureif unten, Sockel, Oberkante.
  const pane = (a, b, H = GH, z0 = 0) => {
    let s = poly([P(...a, 8), P(...b, 8), P(...b, H), P(...a, H)], C.glassL, ' fill-opacity="0.24"');
    if (!z0) s += poly([P(...a, 8), P(...b, 8), P(...b, 26), P(...a, 26)], '#FFFFFF', ' opacity="0.5"') + poly([P(...a, 0), P(...b, 0), P(...b, 8), P(...a, 8)], '#B9BDB6');
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.3));
    for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line(P(...q, z0), P(...q, H), C.metal, i === 0 || i === n ? 3.4 : 2); }
    return s + line(P(...a, H), P(...b, H), C.metalD, 4);
  };
  let walls = '';
  walls += pane([E.x0, E.y0], [E.x1, E.y0]) + pane([E.x0, -0.3], [E.x0, E.y0]);           // Erker: Rückwand, linke Wand
  walls += pane([RX, WY], [-0.5, WY]) + pane([0, WY], [GT[0], WY]) + pane([GT[1], WY], [2.6, WY]) + pane([2.6, WY], [E.x0, -0.3]);
  walls += pane([E.x1, -0.3], [E.x1 + 0.9, WY]) + pane([E.x1 + 0.9, WY], [X + 12, WY]);
  // Tor ins Gehege (Pfleger): Glas darüber, Rahmen in Gelb, Leuchtstreifen
  walls += pane([GT[0], WY], [GT[1], WY], GH, 106);
  walls += poly([P(GT[0] - 0.12, WY, 0), P(GT[0], WY, 0), P(GT[0], WY, 106), P(GT[0] - 0.12, WY, 106)], C.ochre) + poly([P(GT[1], WY, 0), P(GT[1] + 0.12, WY, 0), P(GT[1] + 0.12, WY, 106), P(GT[1], WY, 106)], C.ochre) +
    poly([P(GT[0] - 0.12, WY, 96), P(GT[1] + 0.12, WY, 96), P(GT[1] + 0.12, WY, 106), P(GT[0] - 0.12, WY, 106)], C.ochre) + line(P(GT[0], WY, 101), P(GT[1], WY, 101), C.warm, 2.5);
  // Gebäudeende links (Halle der Außenstation) mit Tür zurück
  walls += box(-0.5, WY - 0.2, 0.5, Y - WY + 0.2, 0, 120, '#8E9AA2', '#7E8A92', '#6E7A82');
  walls += poly([P(0, DV[0], 0), P(0, DV[1], 0), P(0, DV[1], 100), P(0, DV[0], 100)], C.glassL, ' fill-opacity="0.5"') + line(P(0, DV[0], 104), P(0, DV[1], 104), C.warm, 3);
  // vorne: rechte Erkerwand (über Ivy und den Tafeln; der Erker hat kein Dach, Andre), Schnittkante des Grasstreifens
  let front = pane([E.x1, -0.3], [E.x1, E.y0]);   // rechte Erkerwand steht vor dem Deck
  // Glasschleuse rechts quer über den Weg ins Raubtiergehege: Pfosten und Sturz (die Flügel macht das Spiel, Tor 'glass')
  for (const y0 of [DV[0] - 0.35, DV[1] + 0.05]) F.putAbs(X + 0.15, y0 + 0.3, box(X - 0.15, y0, 0.3, 0.3, 0, 120, C.metalL, C.metal, C.metalD), box2(X - 0.15, y0, X + 0.15, y0 + 0.3));   // Pfosten: mit Ivy sortiert
  front += box(X - 0.15, DV[0] - 0.35, 0.3, DV[1] - DV[0] + 0.7, 120, 10, C.metalL, C.metal, C.metalD) + line(P(X, DV[0], 110), P(X, DV[1], 110), C.warm, 3);

  // Einrichtung: Holo-Tafeln an der Erker-Rückwand, Bank, Wärmestrahler; vorne Inselgrün (Palmen, Farne, Büsche)
  // Rückwand: Mammut, Nashorn, Säbelzahnkatze (seit 11. Dezember 2026 drei, enger); linke Erkerwand: Riesenhirsch hinten, Teratorn vorn
  holo(F, 5.4, E.y0 + 0.9, 'mammoth'); holo(F, 8.1, E.y0 + 0.9, 'rhino'); holo(F, E.x0 + 0.9, -2.4, 'deer', 'y');
  F.putAbs(7.6, -1.4, box(5.8, -2.0, 1.8, 0.6, 0, 14, '#B9874F', '#9A6E3E', '#7F5A32') + box(5.9, -1.9, 1.6, 0.4, 14, 6, '#57B3AE', C.teal, C.tealD), box2(5.7, -2.1, 7.7, -1.3));
  const green = [[1.2, 4.4, 'palm', 1], [5.0, 4.6, 'bush', 1], [7.6, 4.5, 'fern', 1.1], [11.2, 4.4, 'palm', 0], [13, 4.0, 'bush', 1.1], [12.2, 1.2, 'fern', 1.2],
    [1.2, 1.3, 'fern', 1], [0.5, 1.0, 'bush', 1.2], [0.5, 4.5, 'bush', 1.3], [0.6, 4.0, 'fern', 1.2], [15, 1.4, 'palm', 1], [16, 4.2, 'bush', 1], [3.0, 4.7, 'fern', 0.9], [9.4, 4.7, 'shrub', 1], [14.2, 2.6, 'flower', 1]];
  for (const [tx, ty, k, s] of green) {
    const svg = k === 'palm' ? palm(110 + s * 30, (rnd() - 0.5) * 24, 0) : k === 'bush' ? shrub(s, 1) : k === 'fern' ? bigFern(s * 0.8) : k === 'shrub' ? shrub(s, 0)
      : `${[[-6, -2, C.coral], [2, -4, C.ochre], [7, 0, C.coral]].map(([x, y, c]) => `<path d="M${x} 0 L${x} ${y - 6}" stroke="${C.leaf}" stroke-width="1.5"/><circle cx="${x}" cy="${y - 7}" r="2.6" fill="${c}"/>`).join('')}`;
    F.putT(tx, ty, svg, rnd() < 0.5, { foot: { c: [tx, ty], r: k === 'palm' ? 0.35 : 0.3 } });
  }
  // Dschungel vor dem Streifen: vorn niedrig (Farne, Büsche), weiter weg höher (Bäume, große Blätter)
  for (let i = 0; i < 70; i++) {
    const tx = -0.2 + rnd() * (X + 12), ty = Y + 0.7 + rnd() * 9, far = ty - Y, r = rnd();
    const svg = far < 2.2 ? (r < 0.5 ? bigFern(0.7 + rnd() * 0.4) : shrub(0.9 + rnd() * 0.4, Math.floor(rnd() * 4)))
      : r < 0.35 ? tree(0.8 + rnd() * 0.4, Math.floor(rnd() * 4)) : r < 0.6 ? broad(0.8 + rnd() * 0.3, Math.floor(rnd() * 4)) : r < 0.8 ? shrub(1.2 + rnd() * 0.4, Math.floor(rnd() * 4)) : bigFern(1.1);
    F.putT(tx, ty, svg, rnd() < 0.5, { foot: null });
  }
  for (let i = 0; i < 18; i++) {
    const tx = RX + 0.5 + rnd() * (-1.2 - RX), ty = WY + 0.6 + rnd() * (Y - WY + 1), r = rnd();
    F.putT(tx, ty, r < 0.3 ? tree(0.8 + rnd() * 0.3, Math.floor(rnd() * 4)) : r < 0.6 ? broad(0.8, Math.floor(rnd() * 4)) : r < 0.8 ? bigFern(1) : shrub(1.2, Math.floor(rnd() * 4)), rnd() < 0.5, { foot: null });
  }
  if (draw) F.putT(6.8, -2.8, fig(girl()), false, SKIP);

  const c = P(6, -1);
  if (draw) finish('zuflucht-berg-schnee', [c[0], c[1] - 60, 1280, 720], SNOW[1], g + B.svg() + walls + F.svg() + front, 'Schneegehege (Eiszeit)');
  return { id: 'snow', snowGuns: snowGuns.map((q) => ({ ...q, tip: [q.dir * 20, -78] })), snowArea: [[-6, -14], [22, -0.8]], snowSkip: [E.x0 - 0.5, E.y0 - 0.5, E.x1 + 0.5, WY + 1], study: [...studyAt(5.4, E.y0 + 0.9, 'mammoth', '-y', 0.85), ...studyAt(8.1, E.y0 + 0.9, 'rhino', '-y', 0.85), ...studyAt(E.x0 + 0.9, -2.4, 'deer', '-x')], sky: SNOW[1], bg: g, jungle: B.items(), glass: walls, room: F.items(), front, pens,
    walk: { rects: [[0.35, WY + 0.4, X, Y - 0.3], [E.x0 + 0.3, E.y0 + 0.3, E.x1 - 0.3, WY + 0.6]], holes: [] },
    doors: [{ id: 'valley', to: 'valley', zone: [0, DV[0], 0.6, DV[1]], spawn: [1.2, (DV[0] + DV[1]) / 2], gate: { plane: 'x', at: 0, u0: DV[0], u1: DV[1], h: 96, kind: 'glass' } },
      // rechts am Ende des Wegs: Glasschleuse ins Raubtiergehege (11. Dezember 2026)
      { id: 'predators', to: 'predators', zone: [X - 0.6, DV[0], X, DV[1]], spawn: [X - 1.2, (DV[0] + DV[1]) / 2], gate: { plane: 'x', at: X, u0: DV[0], u1: DV[1], h: 100, kind: 'glass' } }],
    gates: [{ plane: 'y', at: WY, u0: GT[0] + 0.1, u1: GT[1] - 0.1, h: 88, kind: 'glass', frame: true, pen: 'snow', link: [GT[0] + 0.2, -1.6, GT[1] - 0.2, WY + 0.9] }],
    start: [6.8, -0.3], bounds: { x: P(-2, Y + 2)[0] - 100, y: P(-6, -12)[1] - 200, w: P(X + 2, -8)[0] - P(-2, Y + 2)[0] + 200, h: P(X + 2, Y + 2)[1] - P(-6, -12)[1] + 260 } };
};

// =====================================================================
// Bild 8: Alk-Halle (Andre, 11. Dezember 2026, Entwurf C „Tauchfenster“, stil-tests/alk-halle.cjs). Kleine Kühlhalle im Berg,
// Tür von der Höhle (rechte Wand, neben der Werkstatt). Hinten Höhlenfels mit Eiszapfen, links Rippenblech. Das Gehege ist
// ein erhöhter Block: links ein Felssockel mit Schnee (Ivy kommt über Felsstufen und ein Glastor hinauf), rechts ein Becken
// mit zwei großen Eisschollen; vorn am Becken das Unterwasserfenster, hinter dem die Alke tauchen.
// Höhen (heights): Treppe steigt von 0 auf Z, der Sockel ist Z hoch. Das Spiel hebt Ivy, Hilde und die Alke um diese Höhe an.
// =====================================================================
const BEAR_TITLE = { A: 'Bärenhöhle A: Felsgrotte mit Überhang', B: 'Bärenhöhle B: hohler Baumstamm', C: 'Bärenhöhle C: Felshügel mit Bau' };
const alkhalle = (draw = true, PIKA = true, BEAR = null) => {   // BEAR: Entwurf Bärenhöhle vorn links (A–C), die Halle wird dafür um DY tiefer   // PIKA: Pfeifhasen ebenerdig rechts neben dem Becken (Andre, 11. Dezember 2026)
  seed = 61;
  const DY = BEAR ? 7.2 : 0, Y0 = 10;   // Bärenhöhle: x 0…BW, y Y0…Y (vorn links, gegenüber vom Alk-Sockel)
  const T = ROCK.cave, XA = 13, X = PIKA ? 18.6 : 13, Y = 10 + DY, WH = 210;   // XA: rechte Kante des Beckens; PIKA: Pfeifhasen-Sockel rechts daneben (Entwurf)
  const R = 5, PX = 5, Z = 48, WZ = Z - 8;        // R: Vorderkante Gehege, PX: Sockel | Becken, Z: Sockelhöhe, WZ: Wasserspiegel
  const ST = [0.35, 1.6], SD = 2.0;               // Treppe: x von … bis, Tiefe nach vorn
  const DC = [R + 2.6, R + 4.2];                  // Tür zur Höhle (linke Wand)
  const SNOWC = ['#EEF2F3', '#E2E9EC', '#F6F8F8'], ICE = { top: '#E4F6FB', side: '#BFE3EE', sideD: '#8FC6D8' };
  const WAT = { top: '#3F8FB0', deep: '#235A74', mid: '#2C6F8E', light: '#6FB6D0', sand: '#5E7480' };
  const sh = roomShell(X, Y, WH, T, { stalactites: false, band: 44 });
  let back = sh.s;
  const { atL, atR } = sh;
  // linke Wand: Kühlhalle aus Rippenblech (hinten bleibt die Felskante des Berges sichtbar), Kühlrohre, Raureif unten
  const q = (at, u0, u1, z0, z1, col, ex = '') => poly([at(u0, z0), at(u1, z0), at(u1, z1), at(u0, z1)], col, ex);
  back += q(atL, 1.0, Y, 0, WH - 26, '#B4C1C8');
  for (let u = 1.25; u < Y; u += 0.25) back += line(atL(u, 0), atL(u, WH - 26), '#A2B0B8', 1.1);
  back += q(atL, 1.0, Y, WH - 30, WH - 26, '#8E9CA4') + poly([atL(0.75, 0), atL(1.0, 0), atL(1.0, WH - 26), atL(0.82, WH - 10), atL(0.7, WH * 0.6)], T.crack);
  back += line(atL(1.0, 150), atL(Y, 150), '#4F9CBF', 4) + line(atL(1.0, 158), atL(Y, 158), '#7FC4E0', 2);
  back += q(atL, 1.0, Y, 0, 14, '#FFFFFF', ' opacity="0.55"');
  // Rückwand: Eiszapfen an der Felskante oben, Eiskruste unten, Kältedüse mit Nebel
  for (let u = 0.4; u < X; u += 0.35 + rnd() * 0.6) { const a = atR(u - 0.08, WH), b = atR(u + 0.08, WH), t = atR(u, WH - 14 - rnd() * 34); back += poly([a, b, t], rnd() < 0.5 ? ICE.top : ICE.side); }
  back += poly([atR(0, Z), atR(X, Z), atR(X, Z + 18), atR(0, Z + 26)], ICE.top, ' opacity="0.45"');
  // Kältemaschine an der Rückwand: Gehäuse mit Lamellen vorn und Lämpchen; der kalte Nebel pustet im Spiel (chiller)
  const CH = { nx: 10.2, nz: 168 };
  { const { nx, nz } = CH; back += box(nx - 0.45, 0, 0.9, 0.55, nz - 14, 26, C.metalL, C.metal, C.metalD);
    for (let k = 0; k < 4; k++) back += line(P(nx - 0.38, 0.55, nz - 9 + k * 5), P(nx + 0.38, 0.55, nz - 9 + k * 5), C.metalD, 1.6);
    back += line(P(nx - 0.2, 0, nz + 12), P(nx - 0.2, 0, nz + 40), C.metalD, 3) + line(P(nx + 0.2, 0, nz + 12), P(nx + 0.2, 0, nz + 40), C.metalD, 3);
    if (draw) for (let i = 0; i < 6; i++) { const k = (i + 1) / 6, [x, y] = P(nx - k * 0.6, k * 2.2, nz - 14 - k * 46); back += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(8 + k * 24).toFixed(1)}" ry="${(4 + k * 9).toFixed(1)}" fill="#FFFFFF" opacity="${(0.32 - k * 0.22).toFixed(2)}"/>`; } }
  // Boden vorn: Stahlplatten, bläuliches Licht aus dem Fenster
  back += poly([P(0, R), P(X, R), P(X, Y), P(0, Y)], C.steel);
  for (let u = 1.3; u < X; u += 1.3) back += line(P(u, R), P(u, Y), C.steelD, 1);
  for (let v = R + 1.3; v < Y; v += 1.3) back += line(P(0, v), P(X, v), C.steelD, 1);
  back += poly([P(PX, R), P(X, R), P(X, R + 2.6), P(PX + 0.6, R + 2.4)], '#6FB6D0', ' opacity="0.1"');
  // Tür zur Höhle (linke Wand): warmes Licht aus der Höhle, Rahmen
  { const door = [atL(DC[0] - 0.2, 0), atL(DC[1] + 0.2, 0), atL(DC[1] + 0.2, 118), atL(DC[1] - 0.4, 130), atL(DC[0] + 0.4, 130), atL(DC[0] - 0.2, 118)];   // Erwachsene passen durch
    back += poly(door, C.warmD) + q(atL, DC[0], DC[1], 0, 112, C.warm) + poly(door, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
    back += poly([P(0, DC[0]), P(0, DC[1]), P(2.2, DC[1] + 0.6), P(2.2, DC[0] + 0.6)], C.warm, ' opacity="0.13"'); }
  // ---- Gehege-Block ----
  // Becken: Wasserfläche (WZ), darüber die Seitenwand des Sockels; Schollen
  back += poly([P(PX, 0, WZ), P(XA, 0, WZ), P(XA, R, WZ), P(PX, R, WZ)], WAT.top);
  back += poly([P(PX, 0, WZ), P(XA, 0, WZ), P(XA - 0.6, 0.6, WZ), P(PX + 0.6, 0.6, WZ)], WAT.mid, ' opacity="0.6"');
  for (let i = 0; i < 10; i++) { const u = PX + 0.6 + rnd() * (XA - PX - 1.6), v = 0.8 + rnd() * (R - 1.2); back += line(P(u, v, WZ), P(u + 0.7, v, WZ), WAT.light, 2, ' opacity="0.7" stroke-linecap="round"'); }
  back += poly([P(PX, 0, WZ), P(PX, R, WZ), P(PX, R, Z), P(PX, 0, Z)], T.base) + poly([P(PX, 0, Z - 3), P(PX, R, Z - 3), P(PX, R, Z), P(PX, 0, Z)], T.ledge);
  const FLOES = [[9.6, 1.6, 1.35], [7.2, 3.3, 1.05]];
  for (const [cx, cy, r] of FLOES) {
    const base = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + rnd() * 0.4, k = 0.82 + rnd() * 0.25; return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * 0.8]; });
    for (let i = 0; i < 6; i++) { const a = base[i], b = base[(i + 1) % 6]; back += poly([P(...a, WZ), P(...b, WZ), P(...b, WZ + 6), P(...a, WZ + 6)], i < 3 ? ICE.sideD : ICE.side); }
    back += poly(base.map(([x, y]) => P(x, y, WZ + 6)), ICE.top) + poly(base.map(([x, y]) => P(cx + (x - cx) * 0.6, cy + (y - cy) * 0.6, WZ + 6)), '#FFFFFF', ' opacity="0.5"');
  }
  // Sockel: Oberseite Schnee mit Felsflecken, Vorderseite Fels in Schichten
  back += poly([P(0, 0, Z), P(PX, 0, Z), P(PX, R, Z), P(0, R, Z)], SNOWC[0]);
  for (let i = 0; i < 26; i++) { const tx = 0.3 + rnd() * (PX - 0.6), ty = 0.3 + rnd() * (R - 0.6); back += poly(isoCircle(tx, ty, 0.25 + rnd() * 0.5, Z, 6), SNOWC[i % 3]); }
  back += strata((u, z) => P(u, R, z), 0, PX, 0, Z, { ...T, base: '#5A554D', alt: '#635D54' }, { band: 16, cracks: 2 });
  back += poly([P(0, R, Z), P(PX, R, Z), P(PX, R, Z - 4), P(0, R, Z - 3)], '#FFFFFF', ' opacity="0.8"');
  // Treppe: sechs Felsstufen vom Steg hinauf, hinten die höchste
  const NS = 6, sd = SD / NS;
  for (let k = 0; k < NS; k++) { const h = Z * (NS - k) / NS - Z / NS * 0.5;
    back += box(ST[0] - 0.35, R + k * sd, ST[1] - ST[0] + 0.35, sd, 0, h, '#8A8275', '#6E685E', '#5A554D');
    back += poly([P(ST[0] - 0.35, R + k * sd, h), P(ST[1], R + k * sd, h), P(ST[1], R + k * sd + 0.06, h), P(ST[0] - 0.35, R + k * sd + 0.06, h)], '#FFFFFF', ' opacity="0.5"'); }
  // Steg-Sockel unter dem Fenster
  back += poly([P(PX, R, 0), P(XA, R, 0), P(XA, R, 6), P(PX, R, 6)], C.steelD);

  // ---- Entwurf (Andre, 11. Dezember 2026): Pfeifhasen rechts neben dem Becken, ebenerdig, Tür vorn ----
  const PIK = [], ZP = 4, PD = [X - 1.9, X - 0.5];   // ebenerdig (Andre): nur eine flache Kante, Eingang durch eine Glastür vorn
  if (PIKA) {
    const MOR = ['#A3A6A8', '#94979A'], STONE = ['#5E666C', '#C2C6C8', '#80878C'];
    back += poly([P(XA, 0, ZP), P(X, 0, ZP), P(X, R, ZP), P(XA, R, ZP)], MOR[0]);
    for (let tx = Math.floor(XA); tx < X; tx++) for (let ty = 0; ty < R; ty++) if ((tx * 7 + ty * 3) % 5 < 2) back += poly([P(Math.max(XA, tx), ty, ZP), P(Math.min(X, tx + 1), ty, ZP), P(Math.min(X, tx + 1), Math.min(R, ty + 1), ZP), P(Math.max(XA, tx), Math.min(R, ty + 1), ZP)], MOR[1]);
    const GR = [X - 2.4, 0.25, X - 0.25, 1.7];
    back += poly([P(GR[0], GR[1], ZP), P(GR[2], GR[1], ZP), P(GR[2], GR[3], ZP), P(GR[0], GR[3], ZP)], '#9DA66E') + poly([P(GR[0], GR[3], ZP), P(GR[2], GR[3], ZP), P(GR[2], GR[3], ZP - 3), P(GR[0], GR[3], ZP - 3)], '#7E8752');
    for (let i = 0; i < 4; i++) { const tx = XA + 0.5 + rnd() * 2.5, ty = 0.5 + rnd() * (R - 1); back += poly(isoCircle(tx, ty, 0.3 + rnd() * 0.3, ZP, 6), SNOWC[i % 3]); }
    for (let i = 0; i < 900; i++) { const tx = XA + rnd() * (X - XA), ty = rnd() * R; if (tx > GR[0] - 0.1 && ty < GR[3] + 0.1) continue; if (rnd() > 0.55) continue; const [x, y] = P(tx, ty, ZP), s2 = 1.2 + rnd() * 2.2;
      back += poly([[x - s2, y + s2 * 0.3], [x - s2 * 0.6, y - s2 * 0.5], [x + s2 * 0.5, y - s2 * 0.6], [x + s2, y + s2 * 0.2], [x + s2 * 0.2, y + s2 * 0.6]], STONE[i % 3]); }
    back += 
    back += poly([P(XA, R, ZP), P(X, R, ZP), P(X, R, ZP - 4), P(XA, R, ZP - 3)], '#FFFFFF', ' opacity="0.8"');
    // Baue
    for (const [tx, ty] of [[XA + 1.4, 1.2], [XA + 3.4, 3.0], [XA + 2.6, 0.7]]) { const [x, y] = P(tx, ty, ZP);
      back += `<ellipse cx="${x}" cy="${y}" rx="15" ry="7" fill="#2A2522"/><ellipse cx="${x}" cy="${y - 1}" rx="10" ry="4.5" fill="#15110F"/>`;
      for (const [dx, dy, k] of [[-17, 1, 0], [-10, 7, 1], [2, 8, 2], [13, 6, 0], [18, -1, 1], [9, -7, 2], [-7, -7, 0]]) back += poly([[x + dx - 4, y + dy + 1], [x + dx - 3, y + dy - 3], [x + dx + 2, y + dy - 4], [x + dx + 4, y + dy], [x + dx, y + dy + 2]], STONE[k]); }
    PIK.push(GR);
  }

  // ---- Entwurf Bärenhöhle (Andre, 17. Dezember 2026): kleine, muckelige Höhle fürs Junge der Höhlenbärin, vorn links
  // gegenüber vom Alk-Sockel (die Halle ist dafür um DY tiefer). Rückwand ist die linke Hallenwand (dort Fels statt Blech).
  // A Felsgrotte mit Überhang, B hohler Baumstamm, C Felshügel mit Bau. Stroh, warmes Licht; Glas zum Gang, Tür rechts vorn.
  const BW = 5.8, BD = [Y - 1.9, Y - 0.5], ZB = 4;
  const bearPn = [], bearRoom = [];   // bearRoom: Felsdach als Bild im Raum (liegt vor der hinteren Scheibe)
  if (BEAR) {
    const WARM = '#FFC46A', STRAW = ['#D9B866', '#C9A24E', '#E8CD84'], EARTH = '#5C4A3C', EARTHL = '#6B5646';
    const RK = { top: '#6E685E', l: '#57524A', r: '#4A463F', hi: '#8A8275' }, RH = 70;   // Fels bleibt unter der Oberkante der Scheiben (80), ragt nicht aus dem Gehege
    back += strata(atL, Y0, Y, 0, RH, { ...T, base: '#4F4840', alt: '#584F45' }, { band: 18, cracks: 2 });
    { const lip = [atL(Y0 + 0.05, 0)], edge = []; for (let z = 0; z <= RH; z += 15) { const p = atL(Y0 - 0.12 - rnd() * 0.3, z); lip.push(p); edge.push(p); }   // zackiger Übergang zum Blech
      lip.push(atL(Y0 + 0.05, RH)); back += poly(lip, '#4F4840'); for (let i = 1; i < edge.length; i++) back += line(edge[i - 1], edge[i], '#6E685E', 2.5, ' stroke-linecap="round"'); }
    { const e = [atL(Y0, 0), atL(Y0, RH)]; for (let u = Y0; u <= Y + 0.01; u += 0.5) e.push(atL(u, RH - rnd() * 12)); e.push(atL(Y, 0)); back += poly(e.slice(1, -1).concat([atL(Y, RH), atL(Y0, RH)]), '#4F4840'); }
    const fl = [P(0, Y0, ZB), P(BW, Y0, ZB), P(BW, Y, ZB), P(0, Y, ZB)];
    back += poly(fl, BEAR === 'B' ? '#8A6444' : EARTH);
    if (BEAR === 'B') for (let u = 0.5; u < BW; u += 0.5) back += line(P(u, Y0, ZB), P(u, Y, ZB), '#6E4E34', 1.2);
    else for (let i = 0; i < 40; i++) back += poly(isoCircle(rnd() * BW, Y0 + rnd() * DY, 0.15 + rnd() * 0.25, ZB, 6), EARTHL);
    back += poly([P(BW, Y0, ZB), P(BW, Y, ZB), P(BW, Y, 0), P(BW, Y0, 0)], '#3E332A');
    back += poly(isoCircle(1.9, Y0 + 2.3, 2.0, ZB, 28, 1.6), WARM, ' opacity="0.16"') + poly(isoCircle(1.9, Y0 + 2.3, 1.2, ZB, 28, 1.0), WARM, ' opacity="0.14"');
    for (let i = 0; i < 14; i++) { const [x, y] = P(0.4 + rnd() * (BW - 0.8), Y0 + 0.4 + rnd() * (DY - 0.8), ZB); back += line([x, y], [x + 5, y - 1.5], STRAW[i % 3], 1.3); }
    const strawBed = (tx, ty, r) => { let o = poly(isoCircle(tx, ty, r, ZB, 18, r * 0.8), STRAW[1]) + poly(isoCircle(tx, ty, r * 0.75, ZB + 3, 18, r * 0.6), STRAW[0]);
      for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = rnd() * r, [x, y] = P(tx + Math.cos(a) * d, ty + Math.sin(a) * d * 0.8, ZB + 4), l = 4 + rnd() * 5, b2 = rnd() * 3.14;
        o += line([x, y], [x + Math.cos(b2) * l, y + Math.sin(b2) * l * 0.5], rnd() < 0.5 ? STRAW[2] : '#B8913E', 1.3, ' stroke-linecap="round"'); }
      return o; };
    const Bm = require('./bear.cjs');
    const cub = (tx, ty, f = false) => { if (!draw) return '';   // im Spiel liegen dort die echten Jungen
      const [x, y] = P(tx, ty, ZB + 4); return `<g transform="translate(${x} ${y})${f ? ' scale(-1 1)' : ''}">${fig(Bm.cubSleep(0.3), 0.8)}</g>`; };
    const put = (tx, ty, svg) => bearPn.push([P(tx, ty)[1], svg]);
    const lamp = (tx, ty, z, len = 70) => { const [x, y] = P(tx, ty, z); return `<circle cx="${x}" cy="${y}" r="30" fill="${WARM}" opacity="0.18"/><circle cx="${x}" cy="${y}" r="14" fill="${WARM}" opacity="0.3"/>`
      + `<path d="M${x} ${y - len} L${x} ${y - 8}" stroke="#2A2622" stroke-width="1.6"/><path d="M${x - 8} ${y - 6} L${x - 5} ${y - 12} L${x + 5} ${y - 12} L${x + 8} ${y - 6} Z" fill="#7A4E2E"/><circle cx="${x}" cy="${y - 3}" r="4" fill="#FFE2A0"/>`; };
    put(1.8, Y - 1.4, strawBed(1.8, Y - 1.5, 1.0) + cub(1.8, Y - 1.5));   // zweites Nest vorn: Platz für ein weiteres Junges
    if (BEAR === 'A') {   // Felsdach aus der Wand, darunter das Strohnest; Felsbank an der Wand
      back += box(0, Y0, 0.6, DY, ZB, 26, RK.top, RK.l, RK.r);
      bearRoom.push([1.9, Y0 + 4.5, box(0, Y0 + 0.9, 1.9, 3.6, 54, 16, RK.top, RK.l, RK.r)
        + poly([P(1.9, Y0 + 0.9, 54), P(1.9, Y0 + 4.5, 54), P(1.9, Y0 + 3.8, 47), P(1.9, Y0 + 2.7, 51), P(1.9, Y0 + 1.6, 46)], RK.r), [0, Y0 + 0.9, 1.9, Y0 + 4.5]]);   // niedriges Felsdach, weg von der Tür
      put(1.7, Y0 + 2.4, strawBed(1.7, Y0 + 2.3, 1.15) + cub(1.75, Y0 + 2.3, true));
      put(2.1, Y0 + 4.4, lamp(1.85, Y0 + 4.2, 34, 18));   // Lampe hängt unter dem Felsdach
    } else if (BEAR === 'B') {   // hohler Stamm an der Wand, Öffnung nach vorn; Stroh daneben; Wärmelampe auf Ständer
      const [x0, y0] = P(1.1, Y0 + 0.5, ZB), [x1, y1] = P(1.1, Y0 + 4.4, ZB), r = 26;
      put(1.1, Y0 + 4.4, `<path d="M${x0} ${y0 - 2 * r} L${x1} ${y1 - 2 * r} L${x1} ${y1} L${x0} ${y0} Z" fill="#7A5638"/>`
        + `<path d="M${x0} ${y0 - 2 * r} L${x1} ${y1 - 2 * r} L${x1} ${y1 - 2 * r + 8} L${x0} ${y0 - 2 * r + 8} Z" fill="#94694A"/>`
        + `<ellipse cx="${x1}" cy="${y1 - r}" rx="${r * 0.62}" ry="${r}" fill="#B98B5E"/><ellipse cx="${x1}" cy="${y1 - r}" rx="${r * 0.45}" ry="${r * 0.75}" fill="#2E2219"/>`);
      put(3.0, Y0 + 2.6, strawBed(3.0, Y0 + 2.5, 1.1) + cub(3.0, Y0 + 2.5));
      const [x, y] = P(4.5, Y0 + 0.6, ZB); put(4.5, Y0 + 0.6, `<path d="M${x} ${y} L${x} ${y - 90} L${x - 26} ${y - 100}" stroke="${C.metalD}" stroke-width="3" fill="none"/><path d="M${x - 18} ${y - 104} L${x - 36} ${y - 100} L${x - 30} ${y - 88} Z" fill="#B04A2E"/>`
        + `<circle cx="${x - 30}" cy="${y - 90}" r="26" fill="#FF8A4A" opacity="0.16"/><circle cx="${x - 30}" cy="${y - 92}" r="5" fill="#FFB070"/>`);
    } else if (BEAR === 'C') {   // runder Felshügel an der Wand, Eingang nach rechts zum Gang, warmes Licht drinnen
      const [cx, cy] = P(1.2, Y0 + 2.0, ZB);
      put(1.2, Y0 + 2.0, `<g transform="translate(${cx} ${cy}) scale(-1 1)"><path d="M-110 18 C-110 -70 -50 -120 10 -118 C80 -112 118 -50 110 22 Z" fill="${RK.l}"/>`
        + `<path d="M-96 -30 C-80 -90 -30 -116 10 -116 C-20 -96 -60 -70 -70 -20 Z" fill="${RK.hi}" opacity="0.7"/>`
        + `<path d="M40 -104 C90 -80 116 -30 110 22 L60 26 C70 -20 60 -70 40 -104 Z" fill="${RK.r}"/>`
        + `<path d="M-30 28 C-32 -20 -10 -44 18 -44 C46 -44 66 -18 64 30 Z" fill="#1E1814"/><ellipse cx="18" cy="8" rx="40" ry="22" fill="${WARM}" opacity="0.22"/></g>`);
      put(2.4, Y0 + 2.9, strawBed(2.4, Y0 + 2.8, 1.0) + cub(2.4, Y0 + 2.8, true));
      put(3.6, Y0 + 0.8, lamp(3.4, Y0 + 0.9, 110));
    }
  }

  back += bearPn.sort((a, b) => a[0] - b[0]).map((o) => o[1]).join('');
  // ---- Unterwasserfenster (penMid: vor den Tieren auf dem Wasser, hinter den Tauchern) ----
  const W0 = PX, W1 = XA;
  let win = poly([P(W0, R, 6), P(W1, R, 6), P(W1, R, WZ), P(W0, R, WZ)], '#1F5F80');
  win += poly([P(W0, R, WZ - 10), P(W1, R, WZ - 10), P(W1, R, WZ), P(W0, R, WZ)], WAT.light, ' opacity="0.5"');
  win += poly([P(W0, R, 6), P(W1, R, 6), P(W1, R, 14), P(W0, R, 13)], WAT.sand);
  for (let u = W0 + 0.4; u < W1 - 0.3; u += 0.5 + rnd() * 0.8) { const [x, y] = P(u, R, 12); win += `<path d="M${x - 8} ${y + 2} L${x - 5} ${y - 5 - rnd() * 4} L${x + 3} ${y - 7} L${x + 8} ${y + 2} Z" fill="${rnd() < 0.5 ? '#4A5A64' : '#55666F'}"/>`; }
  for (const u of [W0 + 1.2, W0 + 3.6, W0 + 6.2]) win += poly([P(u, R, WZ), P(u + 0.5, R, WZ), P(u + 1.1, R, 8), P(u + 0.6, R, 8)], '#E8FAFF', ' opacity="0.1"');
  // rechte Seite: ebenso eine Scheibe mit Wasserkörper, Sand und Steinen (Andre: sonst wie in eine Schachtel geschaut)
  back += poly([P(XA, 0, 0), P(XA, R, 0), P(XA, R, 6), P(XA, 0, 6)], C.steelD);
  win += poly([P(XA, 0, 6), P(XA, R, 6), P(XA, R, WZ), P(XA, 0, WZ)], '#1A5472');
  win += poly([P(XA, 0, WZ - 10), P(XA, R, WZ - 10), P(XA, R, WZ), P(XA, 0, WZ)], WAT.light, ' opacity="0.45"');
  win += poly([P(XA, 0, 6), P(XA, R, 6), P(XA, R, 13), P(XA, 0, 14)], WAT.sand);
  for (let v = 0.5; v < R - 0.3; v += 0.6 + rnd() * 0.8) { const [x, y] = P(XA, v, 12); win += `<path d="M${x - 6} ${y + 2} L${x - 3} ${y - 4 - rnd() * 3} L${x + 4} ${y - 5} L${x + 7} ${y + 2} Z" fill="${rnd() < 0.5 ? '#46565F' : '#51626B'}"/>`; }
  for (const v of [0.8, 2.9]) win += poly([P(XA, v, WZ), P(XA, v + 0.45, WZ), P(XA, v + 0.9, 8), P(XA, v + 0.45, 8)], '#E8FAFF', ' opacity="0.1"');
  // ---- Glas: Rahmen des Fensters, Scheibe über dem Rand, Brüstung auf dem Sockel (Lücke fürs Tor) ----
  let glass = poly([P(W0, R, 6), P(W1, R, 6), P(W1, R, Z + 34), P(W0, R, Z + 34)], C.glassL, ' fill-opacity="0.1"');
  for (const u of [W0 + 1.0, W0 + 4.0]) glass += poly([P(u, R, 12), P(u + 0.4, R, 12), P(u + 1.0, R, Z + 28), P(u + 0.6, R, Z + 28)], '#FFFFFF', ' opacity="0.14"');
  for (let u = W0; u <= W1 + 0.01; u += (W1 - W0) / 4) glass += line(P(u, R, 4), P(u, R, Z + 34), C.metal, 3);
  glass += line(P(W0, R, Z + 34), P(W1, R, Z + 34), C.metalD, 3.5) + line(P(W0, R, 5), P(W1, R, 5), C.metalD, 4) + line(P(W0, R, WZ + 1), P(W1, R, WZ + 1), C.metalL, 1.5, ' opacity="0.6"');
  const rail = (u0, u1) => { let s = poly([P(u0, R, Z + 2), P(u1, R, Z + 2), P(u1, R, Z + 32), P(u0, R, Z + 32)], C.glassL, ' fill-opacity="0.3"');
    const n = Math.max(1, Math.round(u1 - u0)); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; s += line(P(u, R, Z), P(u, R, Z + 32), C.metal, 2); }
    return s + line(P(u0, R, Z + 32), P(u1, R, Z + 32), C.metalD, 3); };
  glass += rail(ST[1] + 0.1, PX);
  if (PIKA) {   // Glaswand vorn, so hoch wie das Beckenfenster; rechts eine Tür auf Bodenhöhe (gelber Rahmen wie die Pflegertore)
    const [D0, D1] = PD, H = Z + 34;
    // im Spiel zeichnet das Tor sich selbst (gates): dort bleibt die Scheibe an der Tür offen
    for (const [u0, u1] of draw ? [[XA, X]] : [[XA, D0], [D1, X]]) glass += poly([P(u0, R, 0), P(u1, R, 0), P(u1, R, H), P(u0, R, H)], C.glassL, ' fill-opacity="0.12"');
    glass += poly([P(XA + 0.8, R, 6), P(XA + 1.2, R, 6), P(XA + 1.8, R, H - 6), P(XA + 1.4, R, H - 6)], '#FFFFFF', ' opacity="0.14"');
    for (const u of [XA, XA + (D0 - XA) / 2, D0, D1, X]) glass += line(P(u, R, 0), P(u, R, H), C.metal, 3);
    glass += line(P(XA, R, H), P(X, R, H), C.metalD, 3.5) + line(P(XA, R, 2), P(X, R, 2), C.metalD, 4);
    if (draw) glass += poly([P(D0, R, 2), P(D1, R, 2), P(D1, R, 74), P(D0, R, 74)], C.ochre, ' fill-opacity="0.22"') + poly([P(D0, R, 2), P(D1, R, 2), P(D1, R, 74), P(D0, R, 74)], 'none', ` stroke="${C.ochreD}" stroke-width="3"`);
    const [hx, hy] = P(D1 - 0.25, R, 38); if (draw) glass += `<rect x="${hx - 2}" y="${hy - 8}" width="4" height="16" rx="2" fill="${C.ochreD}"/>`;
  }
  // Bärenhöhle: Glas hinten (zum Gang) und rechts, rechts vorn die gelbe Pflegertür. Die Höhle liegt vor dem Gang, darum
  // stehen die Scheiben im Spiel als Bilder im Innenraum (sortiert mit Ivy und den Jungen, Gehege room: true); das Tor zeichnet sich dort selbst
  const bearGlass = [];
  if (BEAR) {
    const H = 80, side = (v0, v1) => { let g = poly([P(BW, v0, 0), P(BW, v1, 0), P(BW, v1, H), P(BW, v0, H)], C.glassL, ' fill-opacity="0.12"');
      for (const v of [v0, v1]) g += line(P(BW, v, 0), P(BW, v, H), C.metal, 3);
      return g + line(P(BW, v0, H), P(BW, v1, H), C.metalD, 3.5) + line(P(BW, v0, 2), P(BW, v1, 2), C.metalD, 4); };
    let g = poly([P(0, Y0, 0), P(BW, Y0, 0), P(BW, Y0, H), P(0, Y0, H)], C.glassL, ' fill-opacity="0.1"');
    for (const u of [0, BW / 2, BW]) g += line(P(u, Y0, 0), P(u, Y0, H), C.metal, 3);
    g += line(P(0, Y0, H), P(BW, Y0, H), C.metalD, 3.5) + line(P(0, Y0, 2), P(BW, Y0, 2), C.metalD, 4);
    bearGlass.push([BW / 2, Y0, g, [0, Y0 - 0.06, BW, Y0 + 0.06]]);
    bearGlass.push([BW, (Y0 + BD[0]) / 2, side(Y0, BD[0]) + line(P(BW, Y0 + 1.6, 0), P(BW, Y0 + 1.6, H), C.metal, 3), [BW - 0.06, Y0, BW + 0.06, BD[0]]]);
    let d = side(BD[1], Y);
    if (draw) d = side(BD[0], BD[1]) + d + poly([P(BW, BD[0], 2), P(BW, BD[1], 2), P(BW, BD[1], 74), P(BW, BD[0], 74)], C.ochre, ' fill-opacity="0.22"')
      + poly([P(BW, BD[0], 2), P(BW, BD[1], 2), P(BW, BD[1], 74), P(BW, BD[0], 74)], 'none', ` stroke="${C.ochreD}" stroke-width="3"`);
    bearGlass.push([BW, (BD[1] + Y) / 2, d, [BW - 0.06, BD[1], BW + 0.06, Y]]);
  }
  // Scheibe rechts mit Rahmen (wie vorn), oben Brüstung bis zur Ecke
  glass += poly([P(XA, 0, 6), P(XA, R, 6), P(XA, R, Z + 34), P(XA, 0, Z + 34)], C.glassL, ' fill-opacity="0.1"');
  glass += poly([P(XA, 1.2, 12), P(XA, 1.6, 12), P(XA, 2.2, Z + 28), P(XA, 1.8, Z + 28)], '#FFFFFF', ' opacity="0.12"');
  for (let v = 0; v <= R + 0.01; v += R / 2) glass += line(P(XA, v, 4), P(XA, v, Z + 34), C.metal, 3);
  glass += line(P(XA, 0, Z + 34), P(XA, R, Z + 34), C.metalD, 3.5) + line(P(XA, 0, 5), P(XA, R, 5), C.metalD, 4) + line(P(XA, 0, WZ + 1), P(XA, R, WZ + 1), C.metalL, 1.5, ' opacity="0.6"');

  // ---- Gehege-Bilder (mit den Alken sortiert): Felsbrocken und Eisbrocken auf dem Sockel ----
  const Pn = scene();
  const rockAt = (tx, ty, s, ice = false) => { const [x, y] = P(tx, ty, Z), k = s;
    const [a, b, c] = ice ? [ICE.side, ICE.top, ICE.sideD] : ['#6E685E', '#8A8275', '#57524A'];
    Pn.putAbs(tx, ty, `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0 L-16 -16 L-4 -24 L10 -22 L20 -10 L18 0 Z" fill="${a}"/><path d="M-16 -16 L-4 -24 L10 -22 L4 -14 L-10 -12 Z" fill="${b}"/><path d="M20 -10 L18 0 L6 0 L4 -14 L10 -22 Z" fill="${c}"/><path d="M-16 -16 L-4 -24 L2 -22 L-8 -18 Z" fill="#FFFFFF" opacity="0.7"/></g>`, { foot: { c: [tx, ty], r: 0.45 * k } }); };
  rockAt(0.9, 0.9, 1.3); rockAt(3.8, 0.7, 1.0); rockAt(4.3, 1.6, 0.7, true);
  if (PIKA) { const [GR] = PIK;   // Heuhaufen und Grasbüschel der Pfeifhasen (auch im Spiel)
      const hay = (tx, ty) => { const [x, y] = P(tx, ty, ZP); return `<g transform="translate(${x} ${y})"><path d="M-20 2 L-14 -10 L-2 -16 L12 -13 L20 -2 L16 4 L-12 5 Z" fill="#C9A85A"/><path d="M-14 -10 L-2 -16 L12 -13 L2 -8 L-8 -6 Z" fill="#E2C57A"/></g>`; };
      Pn.putAbs(XA + 4.0, 3.4, hay(XA + 4.0, 3.4), { foot: { c: [XA + 4.0, 3.4], r: 0.45 } });
      for (let i = 0; i < 9; i++) { const tx = GR[0] + 0.3 + rnd() * (GR[2] - GR[0] - 0.6), ty = GR[1] + 0.3 + rnd() * (GR[3] - GR[1] - 0.5), [x, y] = P(tx, ty, ZP); Pn.putAbs(tx, ty, `<g transform="translate(${x} ${y})">${Array.from({ length: 6 }, (_, k) => { const xx = (k - 2.5) * 2.4, hh = 8 + ((k * 7) % 5) * 2; return poly([[xx - 1.4, 0], [xx + (k - 2.5) * 1.3, -hh], [xx + 1.4, 0]], k % 2 ? '#8E9450' : '#B6B86C'); }).join('')}</g>`, DECAL); } }
  if (draw) { const AUK = require('./auk.cjs');
    for (const [tx, ty, z, fl] of [[1.6, 2.4, Z, false], [3.0, 3.4, Z, true], [9.3, 1.4, WZ + 6, false], [9.9, 1.9, WZ + 6, true], [7.2, 3.3, WZ + 6, true]]) { const [x, y] = P(tx, ty, z); Pn.putAbs(tx, ty, `<g transform="translate(${x} ${y})${fl ? ' scale(-1 1)' : ''}">${fig(AUK.idle(0.3))}</g>`, SKIP); }
    { const [x, y] = P(11.4, 3.8, WZ); Pn.putAbs(11.4, 3.8, `<g transform="translate(${x} ${y})">${fig(AUK.swim(0.2))}</g>`, SKIP); }
    const DUCK = require('./duck.cjs');   // Labradorenten: eine auf dem Wasser, eine auf dem Sockel
    for (const [tx, ty, z, k, fl] of [[8.0, 1.2, WZ, 'swim', false], [2.2, 1.4, Z, 'idle', true]]) { const [x, y] = P(tx, ty, z); Pn.putAbs(tx, ty, `<g transform="translate(${x} ${y})${fl ? ' scale(-1 1)' : ''}">${fig(DUCK[k](0.3))}</g>`, SKIP); }
    if (PIKA) { const PK = require('./pika.cjs');
      for (const [tx, ty, a, fl] of [[XA + 4.05, 3.35, PK.idle(0.2), false], [XA + 1.45, 1.3, PK.emerge(0.5), true], [X - 1.4, 2.2, PK.carry(0.3), true]]) { const [x, y] = P(tx, ty, ZP); Pn.putAbs(tx, ty, `<g transform="translate(${x} ${y})${fl ? ' scale(-1 1)' : ''}">${fig(a, 0.62)}</g>`, SKIP); } }
    { const [x, y] = P(8.6, R, 24); win += `<g transform="translate(${x} ${y})">${fig(AUK.dive(0.2))}</g>`; } }

  // ---- Innen: Holo-Säule, Bank, Handlauf an der Treppe, Pflanze ----
  const I = scene();
  const HX = 2.8, HY = R + 1.1, HX2 = 4.9;   // vor dem Sockel, das Fenster bleibt frei; rechts die Tafel der Labradorenten
  holo(I, HX, HY, 'auk'); holo(I, HX2, HY, 'duck');
  if (PIKA) holo(I, XA + 2.7, HY + 0.2, 'pika');
  if (BEAR) { holo(I, BW + 1.1, Y0 + 3.4, 'bearcub', 'y'); for (const [tx, ty, g, f] of [...bearGlass, ...bearRoom]) I.putAbs(tx, ty, g, box2(...f)); }
  I.putAbs(11.6, R + 2.6, box(9.4, R + 2.0, 2.2, 0.6, 0, 12, C.steelL, C.steel, C.steelD) + box(9.5, R + 2.1, 2.0, 0.4, 12, 4, '#57B3AE', C.teal, C.tealD), box2(9.4, R + 2.0, 11.6, R + 2.6));
  { const hz = (v) => Z * (1 - (v - R) / SD) + 30; let h = '';
    for (const v of [R + 0.15, R + SD / 2, R + SD]) h += line(P(ST[1] + 0.05, v, Math.max(0, hz(v) - 30)), P(ST[1] + 0.05, v, hz(v)), C.steelL, 2.4);
    h += line(P(ST[1] + 0.05, R + 0.15, hz(R + 0.15)), P(ST[1] + 0.05, R + SD, hz(R + SD)), C.screenD, 2.6);
    I.putAbs(ST[1] + 0.3, R + SD, h, box2(ST[1], R, ST[1] + 0.3, R + SD + 0.05)); }
  I.putT(X - 0.7, Y - 0.8, bigPlant(1.0, C.steel, C.steelD)); I.putT(BEAR ? 8.6 : 4.4, Y - 0.6, stalagmite(T, 0.9));
  if (draw) I.putT(7.6, R + 1.3, fig(girl()), false, SKIP);

  const c = P(PIKA ? 9.3 : 6.5, 5 + DY / 2);
  if (draw) finish(BEAR ? 'baer-hoehle-' + BEAR : PIKA ? 'zuflucht-berg-alkhalle-pika' : 'zuflucht-berg-alkhalle', [c[0], c[1] - 80, PIKA ? 1340 : 1100, (PIKA ? 754 : 620) + DY * 64], T.cut, back + Pn.svg() + win + glass + I.svg() + roomCut(X, Y, WH, T), BEAR ? BEAR_TITLE[BEAR] : PIKA ? 'Alk-Halle mit Pfeifhasen (Entwurf)' : 'Alk-Halle (Kühlhalle in der Höhle)');
  return { id: 'aukhall', X, Y, sky: T.cut, bg: back, pen: Pn.items().map((o) => ({ ...o, layer: 0 })), penMid: win, glass, room: I.items(), front: roomCut(X, Y, WH, T),
    pens: [{ id: 'auks', sp: ['auk', 'duck'], poly: [[0.3, 0.3], [X - 0.3, 0.3], [X - 0.3, R - 0.25], [0.3, R - 0.25]], layer: 0,
      hall: { land: [0.35, 0.35, PX - 0.3, R - 0.3], landZ: Z, pool: [PX + 0.5, 0.5, X - 0.45, R - 0.4], waterZ: WZ,
        floes: FLOES.map(([cx, cy, r]) => [cx, cy, +(r * 0.55).toFixed(2), WZ + 6]), win: { u0: W0 + 0.3, u1: W1 - 0.3, at: R, z0: 12, z1: WZ - 8 } } },
      ...(BEAR ? [{ id: 'bearcave', sp: ['bear', 'bearcub'], poly: [[0.85, Y0 + 0.35], [BW - 0.3, Y0 + 0.35], [BW - 0.3, Y - 0.3], [0.85, Y - 0.3]], layer: 0, room: true }] : []),
      ...(PIKA ? [{ id: 'pikas', sp: ['pika'], poly: [[XA + 0.45, 0.3], [X - 0.3, 0.3], [X - 0.3, R - 0.25], [XA + 0.45, R - 0.25]], layer: 0 }] : [])],
    heights: [{ r: [0, R - 0.02, ST[1] + 0.05, R + SD + 0.05], ramp: [R, Z, R + SD, 0] }, { r: [0, 0, PX, R], z: Z }],
    gates: [{ plane: 'y', at: R, u0: ST[0] - 0.2, u1: ST[1], z0: Z, h: 34, kind: 'glass', frame: true, pen: 'auks', link: [ST[0] - 0.2, R - 1.1, ST[1], R + 0.45] },
      ...(BEAR ? [{ plane: 'x', at: BW, u0: BD[0], u1: BD[1], h: 74, kind: 'glass', frame: true, pen: 'bearcave', link: [BW - 0.6, BD[0] + 0.1, BW + 1.0, BD[1] - 0.1] }] : []),
      ...(PIKA ? [{ plane: 'y', at: R, u0: PD[0], u1: PD[1], h: 74, kind: 'glass', frame: true, pen: 'pikas', link: [PD[0] + 0.1, R - 1.0, PD[1] - 0.1, R + 0.6] }] : [])],
    study: [...studyAt(HX, HY, 'auk', '-y', 0.85), ...studyAt(HX2, HY, 'duck', '-y', 0.85), ...(PIKA ? studyAt(XA + 2.7, HY + 0.2, 'pika', '-y', 0.85) : []), ...(BEAR ? studyAt(BW + 1.1, Y0 + 3.4, 'bearcub', '-x') : [])],
    walk: { rects: BEAR ? [[0.35, R + 0.35, X - 0.3, Y0 - 0.2], [BW + 0.2, Y0 - 0.3, X - 0.3, Y - 0.3]] : [[0.35, R + 0.35, X - 0.3, Y - 0.3]], holes: [] },
    doors: [{ id: 'cave', to: 'cave', zone: [0, DC[0], 0.6, DC[1]], spawn: [1.3, (DC[0] + DC[1]) / 2], gate: { plane: 'x', at: 0, u0: DC[0] + 0.05, u1: DC[1] - 0.05, h: 110, kind: 'metal' } }],
    start: [6.0, R + 2.6],
    chiller: { at: [CH.nx, 0.55], z: CH.nz - 12, lamp: [CH.nx + 0.3, 0.55, CH.nz + 6] } };
};


// =====================================================================
// Entwurf: Geröllkammer der Riesenpfeifhasen (Andre, 11. Dezember 2026: drinnen, neben der Alk-Halle). Kleiner kühler Raum:
// hinten ein Felssockel mit Moränen-Geröll, drei Bauen, Heuhaufen und einem Grasstreifen (dort holen sie Halme), vorn eine
// niedrige Glasbrüstung mit Pflegertor und Treppe, davor die Holo-Säule. Tür links zur Alk-Halle.
// =====================================================================
const geroell = (draw = true) => {
  seed = 83;
  const T = ROCK.cave, X = 10, Y = 9, WH = 190;
  const R = 4.4, Z = 30;                          // R: Vorderkante Sockel, Z: Sockelhöhe
  const ST = [0.35, 1.4], SD = 1.4;               // Treppe zum Pflegertor
  const DC = [R + 1.9, R + 3.5];                  // Tür zur Alk-Halle (linke Wand)
  const MOR = ['#A3A6A8', '#94979A', '#B4B6B7'], STONE = ['#5E666C', '#C2C6C8', '#80878C'], SNOW = ['#F3F6F7', '#E6EDF0'];
  const sh = roomShell(X, Y, WH, T, { stalactites: false, band: 40 });
  let back = sh.s;
  const { atL, atR } = sh;
  const q = (at, u0, u1, z0, z1, col, ex = '') => poly([at(u0, z0), at(u1, z0), at(u1, z1), at(u0, z1)], col, ex);
  // linke Wand: Rippenblech wie in der Alk-Halle (kühler Raum), Kühlrohr, Raureif unten
  back += q(atL, 1.0, Y, 0, WH - 30, '#B4C1C8');
  for (let u = 1.25; u < Y; u += 0.25) back += line(atL(u, 0), atL(u, WH - 30), '#A2B0B8', 1.1);
  back += q(atL, 1.0, Y, WH - 34, WH - 30, '#8E9CA4');
  back += line(atL(1.0, 138), atL(Y, 138), '#4F9CBF', 4) + line(atL(1.0, 146), atL(Y, 146), '#7FC4E0', 2);
  back += q(atL, 1.0, Y, 0, 12, '#FFFFFF', ' opacity="0.5"');
  // Rückwand: Fels, oben ein Lichtband (kaltes Tageslicht), unten Raureif
  back += q(atR, 0.6, X - 0.6, WH - 52, WH - 40, '#DFF3F8') + q(atR, 0.6, X - 0.6, WH - 40, WH - 38, '#9FC9D6');
  back += poly([atR(0, Z), atR(X, Z), atR(X, Z + 16), atR(0, Z + 22)], '#E4F6FB', ' opacity="0.35"');
  // Boden vorn: Stahlplatten
  back += poly([P(0, R), P(X, R), P(X, Y), P(0, Y)], C.steel);
  for (let u = 1.3; u < X; u += 1.3) back += line(P(u, R), P(u, Y), C.steelD, 1);
  for (let v = R + 1.3; v < Y; v += 1.3) back += line(P(0, v), P(X, v), C.steelD, 1);
  // Tür zur Alk-Halle: bläuliches Licht (dort ist es kalt und nass)
  { const door = [atL(DC[0] - 0.2, 0), atL(DC[1] + 0.2, 0), atL(DC[1] + 0.2, 104), atL(DC[1] - 0.4, 114), atL(DC[0] + 0.4, 114), atL(DC[0] - 0.2, 104)];
    back += poly(door, '#2C6F8E') + q(atL, DC[0], DC[1], 0, 98, '#6FB6D0') + poly(door, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`);
    back += poly([P(0, DC[0]), P(0, DC[1]), P(2.0, DC[1] + 0.6), P(2.0, DC[0] + 0.6)], '#6FB6D0', ' opacity="0.12"'); }
  // ---- Sockel: Oberseite Moräne (Kacheln grau, Geröll), Schneeflecken, Grasstreifen hinten rechts ----
  back += poly([P(0, 0, Z), P(X, 0, Z), P(X, R, Z), P(0, R, Z)], MOR[0]);
  for (let tx = 0; tx < X; tx++) for (let ty = 0; ty < Math.ceil(R); ty++) if ((tx * 7 + ty * 3) % 5 < 2) back += poly([P(tx, ty, Z), P(Math.min(X, tx + 1), ty, Z), P(Math.min(X, tx + 1), Math.min(R, ty + 1), Z), P(tx, Math.min(R, ty + 1), Z)], MOR[1]);
  for (let i = 0; i < 7; i++) { const tx = 0.6 + rnd() * (X - 4), ty = 0.4 + rnd() * (R - 0.8); back += poly(isoCircle(tx, ty, 0.3 + rnd() * 0.4, Z, 6), SNOW[i % 2]); }
  const GR = [X - 3.2, 0.25, X - 0.3, 1.9];      // Grasstreifen (Wiese im Kasten): hier holen sie Halme
  back += poly([P(GR[0], GR[1], Z), P(GR[2], GR[1], Z), P(GR[2], GR[3], Z), P(GR[0], GR[3], Z)], '#9DA66E') + poly([P(GR[0], GR[3], Z), P(GR[2], GR[3], Z), P(GR[2], GR[3], Z - 3), P(GR[0], GR[3], Z - 3)], '#7E8752');
  for (let i = 0; i < 1400; i++) { const tx = rnd() * X, ty = rnd() * R; if (tx > GR[0] - 0.1 && ty < GR[3] + 0.1) continue; const [x, y] = P(tx, ty, Z), s2 = 1.2 + rnd() * 2.2;
    if (rnd() < 0.55) back += poly([[x - s2, y + s2 * 0.3], [x - s2 * 0.6, y - s2 * 0.5], [x + s2 * 0.5, y - s2 * 0.6], [x + s2, y + s2 * 0.2], [x + s2 * 0.2, y + s2 * 0.6]], STONE[i % 3]); }
  back += strata((u, z) => P(u, R, z), 0, X, 0, Z, { ...T, base: '#5A554D', alt: '#635D54' }, { band: 12, cracks: 0 });
  back += poly([P(0, R, Z), P(X, R, Z), P(X, R, Z - 3), P(0, R, Z - 2)], '#FFFFFF', ' opacity="0.7"');
  // Treppe: vier Felsstufen vom Boden zum Pflegertor
  const NS = 4, sd = SD / NS;
  for (let k = 0; k < NS; k++) { const h = Z * (NS - k) / NS - Z / NS * 0.5;
    back += box(ST[0] - 0.3, R + k * sd, ST[1] - ST[0] + 0.3, sd, 0, h, '#8A8275', '#6E685E', '#5A554D'); }
  // Baue: Loch mit Steinring, auf dem Sockel
  const DENS = [[1.9, 1.3], [4.4, 2.7], [6.0, 1.0]];
  for (const [tx, ty] of DENS) { const [x, y] = P(tx, ty, Z);
    back += `<ellipse cx="${x}" cy="${y}" rx="15" ry="7" fill="#2A2522"/><ellipse cx="${x}" cy="${y - 1}" rx="10" ry="4.5" fill="#15110F"/>`;
    for (const [dx, dy, i] of [[-17, 1, 0], [-10, 7, 1], [2, 8, 2], [13, 6, 0], [18, -1, 1], [9, -7, 2], [-7, -7, 0]]) back += poly([[x + dx - 4, y + dy + 1], [x + dx - 3, y + dy - 3], [x + dx + 2, y + dy - 4], [x + dx + 4, y + dy], [x + dx, y + dy + 2]], STONE[i]); }

  // ---- Gehege-Bilder: Heuhaufen, Findlinge, Grasbüschel, Pfeifhasen ----
  const Pn = scene();
  const rockAt = (tx, ty, k) => { const [x, y] = P(tx, ty, Z);
    Pn.putAbs(tx, ty, `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0 L-16 -16 L-4 -24 L10 -22 L20 -10 L18 0 Z" fill="#80878C"/><path d="M-16 -16 L-4 -24 L10 -22 L4 -14 L-10 -12 Z" fill="#C2C6C8"/><path d="M20 -10 L18 0 L6 0 L4 -14 L10 -22 Z" fill="#5E666C"/><path d="M-16 -16 L-4 -24 L2 -22 L-8 -18 Z" fill="#FFFFFF" opacity="0.8"/></g>`, { foot: { c: [tx, ty], r: 0.4 * k } }); };
  rockAt(0.9, 0.7, 1.2); rockAt(3.2, 0.6, 0.8); rockAt(8.8, 3.4, 1.0);
  const hay = (tx, ty, k = 1) => { const [x, y] = P(tx, ty, Z);
    let h = `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="2" rx="22" ry="7" fill="#22313A" opacity="0.16"/><path d="M-20 2 L-14 -10 L-2 -16 L12 -13 L20 -2 L16 4 L-12 5 Z" fill="#C9A85A"/><path d="M-14 -10 L-2 -16 L12 -13 L2 -8 L-8 -6 Z" fill="#E2C57A"/>`;
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.32; h += `<path d="M${(Math.cos(a) * 12).toFixed(1)} ${(-6 + Math.sin(a) * 8).toFixed(1)} l${(Math.cos(a) * 8).toFixed(1)} ${(Math.sin(a) * 5).toFixed(1)}" stroke="#B8954A" stroke-width="1.3"/>`; }
    return h + '</g>'; };
  Pn.putAbs(5.2, 3.2, hay(5.2, 3.2, 1.1), { foot: { c: [5.2, 3.2], r: 0.5 } });
  const tuft = (tx, ty) => { const [x, y] = P(tx, ty, Z); return `<g transform="translate(${x} ${y})">${Array.from({ length: 6 }, (_, i) => { const xx = (i - 2.5) * 2.4, hh = 8 + ((i * 7) % 5) * 2; return poly([[xx - 1.4, 0], [xx + (i - 2.5) * 1.3, -hh], [xx + 1.4, 0]], i % 2 ? '#8E9450' : '#B6B86C'); }).join('')}</g>`; };
  for (let i = 0; i < 12; i++) { const tx = GR[0] + 0.3 + rnd() * (GR[2] - GR[0] - 0.6), ty = GR[1] + 0.3 + rnd() * (GR[3] - GR[1] - 0.5); Pn.putAbs(tx, ty, tuft(tx, ty), SKIP); }
  if (draw) { const PK = require('./pika.cjs');
    const at = (tx, ty, svg, fl) => { const [x, y] = P(tx, ty, Z); Pn.putAbs(tx, ty, `<g transform="translate(${x} ${y})${fl ? ' scale(-1 1)' : ''}">${fig(svg, 0.62)}</g>`, SKIP); };
    at(5.25, 3.15, PK.idle(0.2), false);          // sitzt auf dem Heuhaufen
    at(7.6, 2.3, PK.carry(0.3), true);            // trägt Halme heim
    at(1.95, 1.45, PK.emerge(0.5), false); }      // schaut aus dem Bau

  // ---- Glas: niedrige Brüstung auf dem Sockel, Lücke fürs Pflegertor über der Treppe ----
  let glass = '';
  const rail = (u0, u1) => { let s2 = poly([P(u0, R, Z + 2), P(u1, R, Z + 2), P(u1, R, Z + 26), P(u0, R, Z + 26)], C.glassL, ' fill-opacity="0.3"');
    const n = Math.max(1, Math.round(u1 - u0)); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; s2 += line(P(u, R, Z), P(u, R, Z + 26), C.metal, 2); }
    return s2 + line(P(u0, R, Z + 26), P(u1, R, Z + 26), C.metalD, 3); };
  glass += rail(ST[1] + 0.1, X);
  { const [a, b] = [P(ST[0] - 0.2, R, Z), P(ST[1], R, Z)]; glass += poly([a, b, P(ST[1], R, Z + 30), P(ST[0] - 0.2, R, Z + 30)], C.ochre, ' fill-opacity="0.25"') + line(P(ST[0] - 0.2, R, Z + 30), P(ST[1], R, Z + 30), C.ochreD, 3); }

  // ---- Innen: Holo-Säule, Bank, Pflanze ----
  const I = scene();
  const HX = 3.6, HY = R + 1.1;
  holo(I, HX, HY, 'pika');
  I.putAbs(8.8, R + 2.6, box(7.0, R + 2.0, 2.0, 0.6, 0, 12, C.steelL, C.steel, C.steelD) + box(7.1, R + 2.1, 1.8, 0.4, 12, 4, '#57B3AE', C.teal, C.tealD), box2(7.0, R + 2.0, 9.0, R + 2.6));
  I.putT(9.3, Y - 0.7, bigPlant(0.9, C.steel, C.steelD));
  if (draw) I.putT(5.6, R + 1.6, fig(girl()), false, SKIP);

  const c = P(5, 4.6);
  if (draw) finish('zuflucht-berg-geroell', [c[0], c[1] - 70, 900, 506], T.cut, back + Pn.svg() + glass + I.svg() + roomCut(X, Y, WH, T), 'Geröllkammer der Riesenpfeifhasen (Entwurf)');
};


// ---- Raubtier-Außengehege (Entwürfe 11. Dezember 2026): zweiter Außenbereich neben dem Schneegehege ----
// Säbelzahnkatze und Teratorn ziehen aus dem Schneegehege aus (Andre: Beute und Räuber getrennt, Schneegehege zu voll).
// Gleicher Aufbau wie das Schneegehege (Grünstreifen mit Weg, Knick-Glaswand, Erker mit zwei Holo-Tafeln, Pflegertor),
// Zugang links durch eine Glasschleuse vom Ende des Schneegehege-Wegs. Im Gehege: ein großer Stufenfels für die Katzen,
// große knorrige, abgestorbene Bäume und Sitzstangen aus Treibholz für die Teratorne. Varianten A–D: Anordnung.
// Fels als Prisma aus einem Umriss (Kacheln), Seiten nur, wo man sie sieht; Bänder und Schneekappe oben
const rockPrism = (pl, z0, z1, T, snow = true) => {
  const cx = pl.reduce((s2, q) => s2 + q[0], 0) / pl.length, cy = pl.reduce((s2, q) => s2 + q[1], 0) / pl.length;
  let o = '';
  const faces = [];
  for (let i = 0; i < pl.length; i++) {
    const a = pl[i], b = pl[(i + 1) % pl.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
    if (nx + ny <= 0.01) continue;
    faces.push({ a, b, nx, ny, d: mx + my });
  }
  faces.sort((p2, q) => p2.d - q.d);
  const mix = (c1, c2, t) => '#' + [0, 2, 4].map((k) => Math.round(parseInt(c1.slice(1 + k, 3 + k), 16) * (1 - t) + parseInt(c2.slice(1 + k, 3 + k), 16) * t).toString(16).padStart(2, '0')).join('');
  for (const f of faces) {
    const l = Math.hypot(f.nx, f.ny), k = (f.nx - f.ny) / l;   // +1: nach rechts unten (hell), −1: nach links unten (dunkel)
    o += poly([P(...f.a, z0), P(...f.b, z0), P(...f.b, z1), P(...f.a, z1)], mix(T.left, T.right, (k + 1) / 2));
    if (rnd() < 0.6) { const u = 0.25 + rnd() * 0.5, q = [f.a[0] + (f.b[0] - f.a[0]) * u, f.a[1] + (f.b[1] - f.a[1]) * u], zz = z0 + (z1 - z0) * (0.35 + rnd() * 0.4);
      o += `<polyline points="${pts([P(...q, z1 - 2), P(q[0] + 0.08, q[1], zz + 8), P(...q, zz)])}" fill="none" stroke="${T.crack}" stroke-width="1.6" opacity="0.6"/>`; }
  }
  o += poly(pl.map((q) => P(...q, z1)), T.top);
  // Kante oben hell, Schneefleck hinten auf der Platte
  if (snow) { const sx = cx - 0.25, sy = cy - 0.25; o += poly(pl.map((q, i) => P(sx + (q[0] - cx) * (0.55 + (i % 3) * 0.08), sy + (q[1] - cy) * (0.55 + (i % 2) * 0.1), z1)), '#F6F8F8'); }
  return o;
};
const blob = (cx, cy, rx, ry, n = 9, j = 0.18) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2, r = 1 + (rnd() - 0.5) * 2 * j; return [cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r];
});
const ROCKP = { top: '#C9CED1', right: '#A7AFB5', left: '#7A848B', crack: '#59626A' };   // wie die Findlinge der Steppe
// Stufenfels: Stufen werden nach hinten kleiner, oben eine flache Liegeplatte; gibt die Liegeplätze (Kacheln + Höhe) zurück
const stepRock = (cx, cy, s = 1, tiers = 3) => {
  let o = '', z = 0;
  const spots = [];
  for (let k = 0; k < tiers; k++) {
    const f = 1 - k * 0.3, h = (k === 0 ? 46 : 38) * s;
    const ox = cx - k * 0.55 * s, oy = cy - k * 0.45 * s;
    o += rockPrism(blob(ox, oy, 2.8 * s * f, 2.2 * s * f, 8, 0.26), z, z + h, ROCKP);
    z += h;
    spots.push({ tx: ox + 0.3 * s * f, ty: oy + 0.5 * s * f, z });
  }
  return { svg: o, spots };
};
// knorriger, abgestorbener Baum: gedrehter Stamm, kantige Äste (Segmente als Vierecke), Schnee auf den Ästen.
// Gibt das Bild (Fußpunkt 0,0) und Sitzplätze auf den dicken, flachen Ästen zurück
const snag = (s = 1, v = 0) => {
  const bark = ['#8A7B69', '#7D6E5D', '#93836F'][v % 3], dark = '#5F5245', light = '#A99A84';
  let o = shadowE(40 * s, 12 * s), sit = [];
  const seg = (x0, y0, x1, y1, w0, w1) => {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
    const q = [[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]];
    o += `<polygon points="${pts(q)}" fill="${bark}"/>`;
    o += `<polygon points="${pts([q[0], q[1], [x1 + nx * w1 * 0.2, y1 + ny * w1 * 0.2], [x0 + nx * w0 * 0.2, y0 + ny * w0 * 0.2]])}" fill="${dark}" opacity="0.55"/>`;
    if (Math.abs(Math.cos(a)) > 0.5 && w0 > 3) o += `<polygon points="${pts([[x0 - nx * w0, y0 - ny * w0], [x1 - nx * w1, y1 - ny * w1], [x1 - nx * w1 * 0.1, y1 - ny * w1 * 0.1 - 2.5], [x0 - nx * w0 * 0.1, y0 - ny * w0 * 0.1 - 3]])}" fill="#FFFFFF" opacity="0.9"/>`;
    else o += `<polygon points="${pts([[x0 - nx * w0, y0 - ny * w0], [x1 - nx * w1, y1 - ny * w1], [x1 - nx * w1 * 0.55, y1 - ny * w1 * 0.55], [x0 - nx * w0 * 0.55, y0 - ny * w0 * 0.55]])}" fill="${light}" opacity="0.6"/>`;
  };
  const grow = (x, y, ang, len, w, depth) => {
    const n = 3, pts2 = [[x, y]];
    for (let i = 1; i <= n; i++) { const a = ang + (rnd() - 0.5) * 0.6; const p = pts2[i - 1]; pts2.push([p[0] + Math.cos(a) * len / n, p[1] + Math.sin(a) * len / n]); }
    for (let i = 0; i < n; i++) seg(...pts2[i], ...pts2[i + 1], w * (1 - i / n * 0.6), w * (1 - (i + 1) / n * 0.6));
    if (depth > 0) for (let k = 0; k < 2; k++) { const p = pts2[1 + Math.floor(rnd() * 2) + 1] || pts2[n]; grow(...p, ang + (k ? 0.7 : -0.7) + (rnd() - 0.5) * 0.4, len * 0.55, w * 0.45, depth - 1); }
    return pts2;
  };
  // Stamm: zwei leicht gegeneinander gedrehte Stücke, Wurzelanläufe
  const H = 150 * s, lean = (v % 2 ? 1 : -1) * 14 * s;
  o += `<polygon points="${pts([[-22 * s, 0], [-9 * s, -16 * s], [9 * s, -16 * s], [24 * s, 0], [8 * s, -4 * s], [-6 * s, -4 * s]])}" fill="${dark}"/>`;
  seg(0, 0, lean * 0.4, -H * 0.5, 13 * s, 10 * s); seg(lean * 0.4, -H * 0.5, lean, -H, 10 * s, 6 * s);
  o += `<polygon points="${pts([[lean * 0.4 - 4 * s, -H * 0.42], [lean * 0.4 + 3 * s, -H * 0.36], [lean * 0.4 + 1 * s, -H * 0.3]])}" fill="${dark}"/>`;   // Astloch
  // zwei dicke, fast waagrechte Äste (Sitzplätze), darüber dünnere
  for (const side of [-1, 1]) {
    const y0 = -H * (side < 0 ? 0.62 : 0.78), x0 = lean * (side < 0 ? 0.55 : 0.75), L = (side < 0 ? 78 : 66) * s;
    const p = grow(x0, y0, side < 0 ? Math.PI + 0.12 : -0.1, L, 6.5 * s, 1);
    sit.push({ x: (p[1][0] + p[2][0]) / 2, y: (p[1][1] + p[2][1]) / 2 - 5 * s });
  }
  grow(lean, -H, -Math.PI / 2 - 0.3, 48 * s, 5 * s, 1); grow(lean, -H, -Math.PI / 2 + 0.5, 40 * s, 4 * s, 1);
  return { svg: o, sit };
};
const shadowE = (rx, ry) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="#000" opacity="0.12"/>`;
// Sitzstangen aus Treibholz: zwei schräge Pfosten, ein langer Querbalken, ein kurzer Ast oben; gibt Sitzplätze zurück
const perch = (s = 1, v = 0) => {
  const wood = '#A08C72', dark = '#7A6853', snowT = '#FFFFFF';
  const H1 = 118 * s, H2 = 92 * s, W = 64 * s;
  let o = shadowE(54 * s, 14 * s);
  const log = (x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    o += `<polygon points="${pts([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]])}" fill="${wood}"/><polygon points="${pts([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 + nx * 0.2, y1 + ny * 0.2], [x0 + nx * 0.2, y0 + ny * 0.2]])}" fill="${dark}" opacity="0.6"/>`; };
  log(-W * 0.55, 0, -W * 0.45, -H1, 6 * s); log(W * 0.55, 0, W * 0.5, -H2, 5.5 * s);
  log(-W * 0.8, -H2 * 0.95, W * 0.8, -H2 * 0.82, 5 * s);
  o += `<polygon points="${pts([[-W * 0.8, -H2 * 0.95 - 5 * s], [W * 0.8, -H2 * 0.82 - 5 * s], [W * 0.75, -H2 * 0.82 - 8 * s], [-W * 0.75, -H2 * 0.95 - 8 * s]])}" fill="${snowT}"/>`;
  log(-W * 0.45, -H1, -W * 0.05, -H1 - 22 * s, 3.5 * s);
  return { svg: o, sit: [{ x: -W * 0.45, y: -H1 - 2 }, { x: W * 0.15, y: -H2 * 0.88 - 5 * s }] };
};
const raubtier = (V = 'A', draw = true) => {
  seed = { A: 91, B: 93, C: 95, D: 97 }[V] || 91;
  const ST = require('./eis-steppe.cjs').STEPPE, SM = require('./smilodon.cjs'), TE = require('./teratorn.cjs');
  const X = 12, Y = 5, WY = 0.6, GH = 300;
  const E = { x0: 3.4, x1: 8.6, y0: -4.2 };
  const WL = [[0, WY], [2.6, WY], [E.x0, -0.3], [E.x0, E.y0], [E.x1, E.y0], [E.x1, -0.3], [E.x1 + 0.9, WY], [X + 12, WY]];
  const DV = [2.0, 3.6], GT = [0.7, 2.0];
  const inPoly = (pl, x, y) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const B = scene(), F = scene();
  const SNOW = ['#F3F5F3', '#E4EBEE', '#DCE5EA'], GR = ['#7FAE62', '#93C070', '#6A9852'];
  const behind = (tx, ty) => inPoly([...WL, [X + 12, -40], [-12, -40], [-12, WY]], tx, ty);
  // Boden wie im Schneegehege
  let g = poly([P(-40, -40), P(50, -40), P(50, WY), P(-40, WY)], SNOW[1]);
  for (let i = 0; i < 420; i++) { const tx = -16 + rnd() * 40, ty = -22 + rnd() * 22, r = 0.4 + rnd() * 1.2; if (!behind(tx, ty)) continue; g += poly(isoCircle(tx, ty, r, 0, 6), SNOW[i % 3]); }
  g += poly([P(-8, WY), P(2.6, WY), P(E.x0, -0.3), P(E.x1, -0.3), P(E.x1 + 0.9, WY), P(X + 12, WY), P(X + 12, Y), P(-8, Y)], GR[0]);
  for (let i = 0; i < 90; i++) { const tx = -4 + rnd() * (X + 12), ty = WY + rnd() * (Y - WY); g += poly(isoCircle(tx, ty, 0.3 + rnd() * 0.6, 0, 7), GR[1 + (i % 2)], ' opacity="0.7"'); }
  g += poly([P(E.x0, E.y0), P(E.x1, E.y0), P(E.x1, -0.3), P(E.x0, -0.3)], '#C9A97A');
  for (let u = E.x0 + 0.5; u < E.x1; u += 0.5) g += line(P(u, E.y0), P(u, -0.3), '#B8976A', 1);
  g += poly([P(-0.5, Y), P(X + 14, Y), P(X + 14, Y + 16), P(-0.5, Y + 16)], '#557F4C');
  for (let i = 0; i < 160; i++) { const tx = -4 + rnd() * (X + 18), ty = Y + rnd() * 16; g += poly(isoCircle(tx, ty, 0.4 + rnd() * 1.1, 0, 7), ['#4A7344', '#5E8A52', '#4F7A47', '#64904F'][i % 4]); }
  g += poly([P(-8, DV[0] + 0.1), P(X + 1.2, DV[0] + 0.1), P(X + 1.2, DV[1] - 0.1), P(-8, DV[1] - 0.1)], '#D8C9A6');   // Weg endet rechts im Grün
  g += poly([P(GT[0] + 0.1, WY), P(GT[1] - 0.1, WY), P(GT[1] - 0.1, DV[0] + 0.1), P(GT[0] + 0.1, DV[0] + 0.1)], '#D8C9A6');
  // hinten: Schnee mit Lärchen, Findlingen und Wehen (dünn, die großen Dinge stehen im Gehege)
  // Gehege: eckig um den Erker herum, drei Ausbaustufen nach hinten und zur Seite (wie im Schneegehege)
  const notch = (x0, x1, y1) => [[x1, -0.6], [E.x1 + 1.4, -0.6], [E.x1 + 1.4, E.y0 - 1.4], [E.x0 - 1.4, E.y0 - 1.4], [E.x0 - 1.4, -0.6], [x0, -0.6], [x0, y1], [x1, y1]];
  const SP = [notch(-3, 17, -10.5), notch(-4.5, 19.5, -12.5), notch(-6, 22, -14.5)], pen = SP[2];
  for (let i = 0; i < 120; i++) {
    const tx = -12 + rnd() * 36, ty = -22 + rnd() * 22;
    if (!behind(tx, ty) || !behind(tx + 1, ty + 1) || (tx > E.x0 - 1 && tx < E.x1 + 1 && ty > E.y0 - 1)) continue;
    const inPen = inPoly(pen, tx, ty), r = rnd(), v = Math.floor(rnd() * 3);
    if (inPen) { if (rnd() < 0.7) continue; B.putT(tx, ty, rnd() < 0.4 ? ST.drift(null, v % 2) : ST.steppetuft(null, v), rnd() < 0.5, { foot: null }); continue; }   // flach, sperrt nicht
    B.putT(tx, ty, r < 0.35 ? ST.larch(null, v % 2) : r < 0.5 ? ST.erratic(null, v) : r < 0.7 ? ST.drift(null, v % 2) : ST.steppetuft(null, v), rnd() < 0.5);
  }
  // Tiere fürs Bild
  const cat = (tx, ty, z, svg, flip) => B.putT(tx, ty, `<g transform="translate(0 ${-z})">${fig(svg)}</g>`, flip, SKIP);
  const bird = (x, y, svg, flip) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${flip ? ' scale(-1 1)' : ''}">${fig(svg)}</g>`;
  const perches = [];   // Sitzplätze im Spiel (src/scenes/RefugeScene.js, mode 'perch')
  const sitsOf = (tx, ty, t) => { const [x, y] = P(tx, ty); for (const q of t.sit) perches.push({ sp: 'teratorn', x: +(x + q.x).toFixed(1), y: +(y + 0.5).toFixed(1), z: +(0.5 - q.y).toFixed(1) }); };
  const deadTree = (tx, ty, s, v, birds = []) => { const t = snag(s, v); sitsOf(tx, ty, t); B.putT(tx, ty, t.svg + (draw ? birds.map(([i, svg, fl]) => bird(t.sit[i].x, t.sit[i].y, svg, fl)).join('') : ''), false, { foot: { c: [tx, ty], r: 0.5 } }); };
  const pole = (tx, ty, s, birds = []) => { const t = perch(s); sitsOf(tx, ty, t); B.putT(tx, ty, t.svg + (draw ? birds.map(([i, svg, fl]) => bird(t.sit[i].x, t.sit[i].y, svg, fl)).join('') : ''), false, { foot: { c: [tx, ty], r: 0.6 } }); };
  // Tier oben auf einem Fels: gehört ins Bild des Felsens (sonst deckt der Fels es zu)
  const onTop = (tx, ty, z, svg, fl) => { const [x, y] = P(tx, ty); return `<g transform="translate(${x.toFixed(1)} ${(y - z).toFixed(1)})${fl ? ' scale(-1 1)' : ''}">${fig(svg)}</g>`; };
  const rock = (tx, ty, s, tiers, cats = []) => { const r = stepRock(tx, ty, s, tiers);
    const top = draw ? cats.map(([k, svg, fl, dx = 0, dy = 0]) => { const p = r.spots[k]; return onTop(p.tx + dx, p.ty + dy, p.z, svg, fl); }).join('') : '';
    B.putAbs(tx + 2.2 * s, ty + 2.2 * s, r.svg + top, { foot: { c: [tx, ty], r: 2.4 * s } }); };
  const T = TE, S = SM;
  const title = {
    A: 'Raubtiergehege A: Stufenfels in der Mitte, Bäume links und rechts',
    B: 'Raubtiergehege B: Felsrücken links, Baumgruppe rechts',
    C: 'Raubtiergehege C: Fels mit Baum obendrauf',
    D: 'Raubtiergehege D: Felswand hinten mit Absätzen',
  }[V];
  if (V === 'A') {
    rock(13.4, -6.6, 1.1, 3, [[2, S.doze(0), false], [1, S.lurk(0.3), true, 0.6, 0.6], [0, S.idle(0.2), false, 1.4, 1.0]]);
    deadTree(1.0, -6.6, 1.15, 0, [[0, T.idle(0.1), false], [1, T.spreadUp(0.5), true]]);
    deadTree(18.4, -4.2, 1.0, 1, [[1, T.sleep(0.2), true]]);
    pole(9.6, -9.6, 1, [[0, T.idle(0.4), true]]);
  } else if (V === 'B') {
    // Felsrücken: drei zusammenhängende Blöcke von hinten links nach vorn
    rock(-3.4, -5.6, 1.0, 3, [[2, S.doze(0), true]]);
    rock(0.4, -3.2, 0.75, 2, [[1, S.lurk(0.3), false]]);
    deadTree(13.2, -7.0, 1.2, 0, [[0, T.idle(0.1), false], [1, T.call(0.3), true]]);
    deadTree(16.8, -4.0, 1.0, 1, [[0, T.spreadUp(0.5), false]]);
    deadTree(15.6, -10.2, 0.95, 2, []);
    pole(10.8, -2.4, 0.9, [[1, T.idle(0.6), true]]);
    cat(6.2, -9.6, 0, S.idle(0.2), true);
  } else if (V === 'C') {
    // großer Fels in der Mitte, ein knorriger Baum wächst oben aus ihm heraus: Katzen unten und auf den Stufen, Vögel im Baum
    const r = stepRock(12.0, -6.6, 1.25, 2);
    const t = snag(1.15, 0), top = r.spots[1];
    const [bx, by] = P(top.tx - 0.3, top.ty - 0.3);
    // Sitzplätze fürs Spiel (Welt): x, y = Bodenpunkt für die Tiefe, z = so hoch darüber; Katzen springen vom Bodenpunkt base hinauf
    const rockY = P(12.0, -6.6)[1];
    for (const [tx, ty, z, b] of [[13.3, -5.1, r.spots[0].z, [14.6, -3.6]], [11.2, -4.9, r.spots[0].z, [10.8, -3.0]], [12.2, -6.3, top.z, [15.0, -6.0]]]) {
      const [x, y] = P(tx, ty); perches.push({ sp: 'smilodon', x: +x.toFixed(1), y: +y.toFixed(1), z, base: P(...b).map((v) => +v.toFixed(1)) });
    }
    for (const q of t.sit) perches.push({ sp: 'teratorn', x: +(bx + q.x).toFixed(1), y: +(rockY + 0.5).toFixed(1), z: +(rockY + 0.5 - (by - top.z + q.y)).toFixed(1) });
    const birds = draw ? [[0, T.idle(0.1), false], [1, T.spreadUp(0.5), true]].map(([i, svg, fl]) => bird(t.sit[i].x, t.sit[i].y, svg, fl)).join('') : '';
    B.putAbs(12.0 + 2.6, -6.6 + 2.6, r.svg + `<g transform="translate(${bx.toFixed(1)} ${(by - top.z).toFixed(1)})">${t.svg}${birds}</g>`, { foot: { c: [12.0, -6.6], r: 2.8 } });
    if (draw) { const p0 = r.spots[0]; B.putAbs(12.0 + 2.7, -6.6 + 2.7, onTop(p0.tx + 0.9, p0.ty + 0.9, p0.z, S.doze(0), true), SKIP); }
    cat(7.4, -9.4, 0, S.lurk(0.3), false);
    pole(1.6, -6.8, 1, [[0, T.idle(0.4), false], [1, T.sleep(0.2), true]]);
    pole(15.8, -2.6, 0.85, []);
    deadTree(-1.8, -9.0, 1.0, 1, [[1, T.call(0.3), true]]);
  } else {
    // Felswand hinten mit drei Absätzen (Katzen oben), davor eine Höhle als Unterschlupf; vorne Bäume und Stangen
    g += strata((u, z) => P(u, -12, z), -10, 22, 0, 260, ROCK.cliff, { moss: 0.05, band: 40, cracks: 8 });
    const ledges = [[-1.5, -10.2, 3.4, 1.6, 70], [6.0, -10.4, 4.4, 1.6, 120], [13.5, -10.2, 4.0, 1.6, 60]];
    const onLedge = [[1, 7.6, -9.6, S.doze(0), false], [2, 14.8, -9.4, S.lurk(0.3), true]];
    ledges.forEach(([x0, y0, w, d, z], i) => B.putAbs(x0 + w, y0 + d, rockPrism(blob(x0 + w / 2, y0 + d / 2, w / 2, d / 2, 7, 0.15), 0, z, ROCKP) +
      (draw ? onLedge.filter((q) => q[0] === i).map(([, tx, ty, svg, fl]) => onTop(tx, ty, z, svg, fl)).join('') : ''), { foot: [x0, y0, x0 + w, y0 + d] }));
    // Höhle: dunkles Loch in der Wand unter dem mittleren Absatz
    g += poly([P(10.6, -12, 0), P(12.4, -12, 0), P(12.2, -12, 54), P(11.4, -12, 68), P(10.8, -12, 50)], '#3A352F');
    deadTree(1.4, -5.4, 1.1, 0, [[0, T.idle(0.1), false], [1, T.spreadUp(0.5), true]]);
    deadTree(17.6, -5.0, 1.0, 2, [[0, T.sleep(0.2), false]]);
    pole(10.4, -5.6, 0.95, [[0, T.call(0.3), true]]);
    cat(13.0, -2.6, 0, S.idle(0.2), true);
  }

  // Glaswand und Erker wie im Schneegehege
  const pane = (a, b, H = GH, z0 = 0) => {
    let s = poly([P(...a, 8), P(...b, 8), P(...b, H), P(...a, H)], C.glassL, ' fill-opacity="0.24"');
    if (!z0) s += poly([P(...a, 8), P(...b, 8), P(...b, 26), P(...a, 26)], '#FFFFFF', ' opacity="0.5"') + poly([P(...a, 0), P(...b, 0), P(...b, 8), P(...a, 8)], '#B9BDB6');
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.3));
    for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line(P(...q, z0), P(...q, H), C.metal, i === 0 || i === n ? 3.4 : 2); }
    return s + line(P(...a, H), P(...b, H), C.metalD, 4);
  };
  let walls = '';
  walls += pane([E.x0, E.y0], [E.x1, E.y0]) + pane([E.x0, -0.3], [E.x0, E.y0]);
  walls += pane([-8, WY], [GT[0], WY]) + pane([GT[1], WY], [2.6, WY]) + pane([2.6, WY], [E.x0, -0.3]);
  walls += pane([E.x1, -0.3], [E.x1 + 0.9, WY]) + pane([E.x1 + 0.9, WY], [X + 12, WY]);
  walls += pane([GT[0], WY], [GT[1], WY], GH, 106);
  walls += poly([P(GT[0] - 0.12, WY, 0), P(GT[0], WY, 0), P(GT[0], WY, 106), P(GT[0] - 0.12, WY, 106)], C.ochre) + poly([P(GT[1], WY, 0), P(GT[1] + 0.12, WY, 0), P(GT[1] + 0.12, WY, 106), P(GT[1], WY, 106)], C.ochre) +
    poly([P(GT[0] - 0.12, WY, 96), P(GT[1] + 0.12, WY, 96), P(GT[1] + 0.12, WY, 106), P(GT[0] - 0.12, WY, 106)], C.ochre) + line(P(GT[0], WY, 101), P(GT[1], WY, 101), C.warm, 2.5);
  let front = pane([E.x1, -0.3], [E.x1, E.y0]);
  // Glasschleuse links quer über den Weg (vom Schneegehege): zwei Pfosten, Glasflügel, Schild mit Schneeflocke
  const SX = 0;
  for (const y0 of [DV[0] - 0.35, DV[1] + 0.05]) F.putAbs(SX + 0.15, y0 + 0.3, box(SX - 0.15, y0, 0.3, 0.3, 0, 120, C.metalL, C.metal, C.metalD), box2(SX - 0.15, y0, SX + 0.15, y0 + 0.3));
  front += (draw ? poly([P(SX, DV[0], 4), P(SX, DV[1], 4), P(SX, DV[1], 104), P(SX, DV[0], 104)], C.glassL, ' fill-opacity="0.45"') : '') + line(P(SX, DV[0], 110), P(SX, DV[1], 110), C.warm, 3) +
    box(SX - 0.15, DV[0] - 0.35, 0.3, DV[1] - DV[0] + 0.7, 120, 10, C.metalL, C.metal, C.metalD);
  // Erker: Holo-Tafeln (Katze an der Rückwand, Teratorn an der linken Wand), Bank
  holo(F, 6.0, E.y0 + 0.9, 'smilodon'); holo(F, E.x0 + 0.9, -2.0, 'teratorn', 'y');
  F.putAbs(7.6, -1.2, box(5.8, -1.8, 1.8, 0.6, 0, 14, '#B9874F', '#9A6E3E', '#7F5A32') + box(5.9, -1.7, 1.6, 0.4, 14, 6, '#57B3AE', C.teal, C.tealD), box2(5.7, -1.9, 7.7, -1.1));
  const green = [[-3.0, 4.4, 'palm', 1], [-5.6, 1.3, 'bush', 1.1], [1.2, 4.4, 'fern', 1], [5.0, 4.6, 'bush', 1], [7.6, 4.5, 'fern', 1.1], [11.2, 4.4, 'palm', 0], [13, 4.0, 'bush', 1.1], [12.2, 1.2, 'fern', 1.2],
    [1.2, 1.3, 'fern', 1], [15, 1.4, 'palm', 1], [16, 4.2, 'bush', 1], [3.0, 4.7, 'fern', 0.9], [9.4, 4.7, 'shrub', 1], [14.2, 2.6, 'flower', 1],
    [X + 1.5, 2.6, 'bush', 1.4], [X + 2.6, 3.0, 'fern', 1.2], [X + 1.9, 1.5, 'shrub', 1.3], [X + 3.2, 1.8, 'bush', 1.2], [X + 2.2, 4.0, 'palm', 1]];
  for (const [tx, ty, k, s] of green) {
    const svg = k === 'palm' ? palm(110 + s * 30, (rnd() - 0.5) * 24, 0) : k === 'bush' ? shrub(s, 1) : k === 'fern' ? bigFern(s * 0.8) : k === 'shrub' ? shrub(s, 0)
      : `${[[-6, -2, C.coral], [2, -4, C.ochre], [7, 0, C.coral]].map(([x, y, c]) => `<path d="M${x} 0 L${x} ${y - 6}" stroke="${C.leaf}" stroke-width="1.5"/><circle cx="${x}" cy="${y - 7}" r="2.6" fill="${c}"/>`).join('')}`;
    F.putT(tx, ty, svg, rnd() < 0.5, { foot: { c: [tx, ty], r: k === 'palm' ? 0.35 : 0.3 } });
  }
  for (let i = 0; i < 80; i++) {
    const tx = -6 + rnd() * (X + 16), ty = Y + 0.7 + rnd() * 9, far = ty - Y, r = rnd();
    const svg = far < 2.2 ? (r < 0.5 ? bigFern(0.7 + rnd() * 0.4) : shrub(0.9 + rnd() * 0.4, Math.floor(rnd() * 4)))
      : r < 0.35 ? tree(0.8 + rnd() * 0.4, Math.floor(rnd() * 4)) : r < 0.6 ? broad(0.8 + rnd() * 0.3, Math.floor(rnd() * 4)) : r < 0.8 ? shrub(1.2 + rnd() * 0.4, Math.floor(rnd() * 4)) : bigFern(1.1);
    F.putT(tx, ty, svg, rnd() < 0.5, { foot: null });
  }
  if (draw) F.putT(6.2, -2.4, fig(girl()), false, SKIP);
  const c = P(6, -3);
  if (draw) finish(`raubtier-gehege-${V}`, [c[0], c[1] - 40, 1280, 720], SNOW[1], g + B.svg() + walls + F.svg() + front, title);
  const pens = [{ id: 'predators', sp: ['smilodon', 'teratorn'], polys: SP, poly: SP[0], layer: 0, perches }];
  return { id: 'predators', snowGuns: [], snowArea: [[-6, -15], [22, -0.8]], snowSkip: [E.x0 - 0.5, E.y0 - 0.5, E.x1 + 0.5, WY + 1],
    study: [...studyAt(6.0, E.y0 + 0.9, 'smilodon', '-y', 0.85), ...studyAt(E.x0 + 0.9, -2.0, 'teratorn', '-x')],
    sky: SNOW[1], bg: g, jungle: B.items(), glass: walls, room: F.items(), front, pens,
    walk: { rects: [[0.35, WY + 0.4, X, Y - 0.3], [E.x0 + 0.3, E.y0 + 0.3, E.x1 - 0.3, WY + 0.6]], holes: [] },
    doors: [{ id: 'snow', to: 'snow', zone: [0, DV[0], 0.6, DV[1]], spawn: [1.2, (DV[0] + DV[1]) / 2], gate: { plane: 'x', at: 0, u0: DV[0], u1: DV[1], h: 100, kind: 'glass' } }],
    gates: [{ plane: 'y', at: WY, u0: GT[0] + 0.1, u1: GT[1] - 0.1, h: 88, kind: 'glass', frame: true, pen: 'predators', link: [GT[0] + 0.2, -1.6, GT[1] - 0.2, WY + 0.9] }],
    start: [6.2, -0.3], bounds: { x: P(-2, Y + 2)[0] - 100, y: P(-6, -14)[1] - 200, w: P(X + 2, -8)[0] - P(-2, Y + 2)[0] + 200, h: P(X + 2, Y + 2)[1] - P(-6, -14)[1] + 260 } };
};

// Outback-Gehege (Känguru, später weitere Australier): Außenbereich vom Tal aus. Andre (18. Dezember 2026): nicht so stark
// abgetrennt wie das Schneegehege (keine hohe Glaswand), heller Sand, nicht so trocken. Entwürfe A–D unterscheiden sich in der
// Abgrenzung: A Holzzaun, B Sandsteinmauer, C Graben (unsichtbar), D niedrige Glasbrüstung.
// node zuflucht-berg.cjs outback → outback-gehege-A..D.png
const outback = (V = 'A', draw = true) => {
  seed = { A: 131, B: 133, C: 135, D: 137 }[V] || 131;
  const AU = require('./australien.cjs'), KG = require('./kangaroo.cjs');
  const OV = { ...AU.V.B, land: ['#E8CD9E', '#E0C290', '#EED7AC'], spin: ['#A9BA62', '#8FA24C', '#C4D07C'], leaf: ['#8FB088', '#7C9C76', '#A6C49C'],
    mound: ['#D8A06A', '#C48A56', '#E6B482'], rock: ['#C47A54', '#D68E66', '#A86444'] };
  const X = 13, Y = 5, WY = 0.6;
  const E = { x0: 3.6, x1: 9.0, y0: -3.2 };            // Aussichtsdeck ragt ins Gehege
  const DV = [2.0, 3.6];                               // Tür zum Tal (Wand x = 0)
  const GT = [0.7, 2.0];                               // Pflegertor
  const inPoly = (pl, x, y) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const B = scene(), F = scene();
  const SAND = OV.land, GRASS = ['#A9BA6A', '#9AAE5C', '#B8C67A'], GR = ['#7FAE62', '#93C070', '#6A9852'];
  const behind = (tx, ty) => ty < WY && !(tx > E.x0 && tx < E.x1 && ty > E.y0);
  // Boden: heller Sand mit vielen Grasflecken (nicht so trocken), vorne Inselgrün; der Übergang ist weich (Sandzungen im Grün)
  let g = poly([P(-40, -40), P(50, -40), P(50, WY), P(-40, WY)], SAND[1]);
  for (let i = 0; i < 420; i++) { const tx = -16 + rnd() * 42, ty = -22 + rnd() * 23, r = 0.4 + rnd() * 1.3; g += poly(isoCircle(tx, ty, r, 0, 7), SAND[i % 3]); }
  for (let i = 0; i < 70; i++) { const tx = -12 + rnd() * 36, ty = -18 + rnd() * 18, r = 0.6 + rnd() * 1.6; g += poly(isoCircle(tx, ty, r, 0, 9, r * 0.8), GRASS[i % 3], ' opacity="0.85"'); }
  g += poly([P(-8, WY), P(X + 12, WY), P(X + 12, Y), P(-8, Y)], GR[0]);
  for (let i = 0; i < 90; i++) { const tx = -4 + rnd() * (X + 12), ty = WY + rnd() * (Y - WY); g += poly(isoCircle(tx, ty, 0.3 + rnd() * 0.6, 0, 7), GR[1 + (i % 2)], ' opacity="0.7"'); }
  if (V !== 'C') for (let i = 0; i < 26; i++) { const tx = -4 + rnd() * (X + 12), ty = WY + rnd() * 0.9; g += poly(isoCircle(tx, ty, 0.3 + rnd() * 0.5, 0, 7), SAND[i % 3]); }
  g += poly([P(-0.5, Y), P(X + 14, Y), P(X + 14, Y + 16), P(-0.5, Y + 16)], '#557F4C');
  for (let i = 0; i < 160; i++) { const tx = -4 + rnd() * (X + 18), ty = Y + rnd() * 16; g += poly(isoCircle(tx, ty, 0.4 + rnd() * 1.1, 0, 7), ['#4A7344', '#5E8A52', '#4F7A47', '#64904F'][i % 4]); }
  g += poly([P(0, DV[0] + 0.1), P(X + 12, DV[0] + 0.1), P(X + 12, DV[1] - 0.1), P(0, DV[1] - 0.1)], '#D8C9A6');
  for (let u = 0.6; u < X + 12; u += 0.9) g += line(P(u, DV[0] + 0.1), P(u, DV[1] - 0.1), '#BFAE88', 1.2);
  g += poly([P(GT[0] + 0.1, WY), P(GT[1] - 0.1, WY), P(GT[1] - 0.1, DV[0] + 0.1), P(GT[0] + 0.1, DV[0] + 0.1)], '#D8C9A6');
  // Deck: Holz, Weg vom Pfad hinauf
  g += poly([P(E.x0, E.y0), P(E.x1, E.y0), P(E.x1, WY), P(E.x0, WY)], '#C9A97A');
  for (let u = E.x0 + 0.5; u < E.x1; u += 0.5) g += line(P(u, E.y0), P(u, WY), '#B8976A', 1);
  g += poly([P(E.x0 + 1.8, WY), P(E.x1 - 1.8, WY), P(E.x1 - 1.8, DV[0] + 0.1), P(E.x0 + 1.8, DV[0] + 0.1)], '#C9A97A');
  // Wasserloch (Billabong) rechts hinten, Gras am Ufer
  const WH = [14.2, -6.4, 2.2, 1.5];
  g += poly(isoCircle(WH[0], WH[1], WH[2] + 0.9, 0, 30, WH[3] + 0.8), GRASS[1]) + poly(isoCircle(WH[0], WH[1], WH[2] + 0.35, 0, 30, WH[3] + 0.3), '#A88E62') +
    poly(isoCircle(WH[0], WH[1], WH[2] + 0.1, 0, 30, WH[3] + 0.08), '#E4EEDC') + poly(isoCircle(WH[0], WH[1], WH[2], -2, 30, WH[3]), '#6FB2A4');
  for (let k = 0; k < 4; k++) { const [x, y] = P(WH[0] - 0.8 + k * 0.5, WH[1] - 0.3 + (k % 2) * 0.5, -2); g += `<path d="M${x - 8} ${y} L${x + 8} ${y}" stroke="#E4EEDC" stroke-width="1.4" opacity="0.7"/>`; }

  // Gehege: hinter der Abgrenzung, um das Deck herum, drei Ausbaustufen nach hinten (Platz für weitere Australier)
  const notch = (x0, x1, y1) => [[x1, WY - 0.4], [E.x1 + 1.0, WY - 0.4], [E.x1 + 1.0, E.y0 - 1.0], [E.x0 - 1.0, E.y0 - 1.0], [E.x0 - 1.0, WY - 0.4], [x0, WY - 0.4], [x0, y1], [x1, y1]];
  const SP = [notch(-2, 18, -10), notch(-3.5, 20.5, -12.5), notch(-5, 23, -15)];
  const pens = [{ id: 'outback', sp: ['kangaroo'], polys: SP, poly: SP[0], layer: 0 }];
  // Pflanzen: im Gehege lockerer Eukalyptus, Grasbäume, Grasbüschel; außerhalb dichter
  const gum = (tx, ty, k) => B.putT(tx, ty, AU.gum(OV, k, rnd), rnd() < 0.5, { foot: { c: [tx, ty], r: 0.35 } });
  for (let i = 0; i < 170; i++) {
    const tx = -14 + rnd() * 38, ty = -22 + rnd() * 22;
    if (!behind(tx, ty) || !behind(tx + 1, ty + 1) || (tx > E.x0 - 1 && tx < E.x1 + 1 && ty > E.y0 - 1.2) || Math.hypot((tx - WH[0]) / 3.4, (ty - WH[1]) / 2.6) < 1) continue;
    const inPen = inPoly(SP[0], tx, ty), r = rnd();
    if (inPen) { if (rnd() < 0.6) continue; B.putT(tx, ty, r < 0.6 ? AU.tuft(OV, 0.9 + rnd() * 0.4) : AU.spinifex(OV, 0.8 + rnd() * 0.3, rnd), rnd() < 0.5, { foot: null }); continue; }
    B.putT(tx, ty, r < 0.22 ? AU.gum(OV, 0.85 + rnd() * 0.3, rnd) : r < 0.32 ? AU.grasstree(OV, 0.9 + rnd() * 0.2, rnd, rnd() < 0.5) : r < 0.42 ? AU.rock(OV, 16 + rnd() * 12, 12 + rnd() * 8, rnd) : r < 0.7 ? AU.spinifex(OV, 0.9 + rnd() * 0.3, rnd) : AU.tuft(OV, 1 + rnd() * 0.3), rnd() < 0.5);
  }
  // im Gehege: Schattenbäume, Grasbäume, Termitenhügel, Felsen, Totholz, Schilf am Wasser
  gum(1.0, -6.4, 1.25); gum(11.8, -3.0, 1.05); gum(7.2, -8.6, 1.15); gum(18.6, -2.2, 0.95);
  B.putT(-0.6, -2.4, AU.grasstree(OV, 1.0, rnd, true), false, { foot: { c: [-0.6, -2.4], r: 0.3 } });
  B.putT(15.6, -9.6, AU.grasstree(OV, 1.1, rnd, true), true, { foot: { c: [15.6, -9.6], r: 0.3 } });
  B.putT(3.0, -9.4, AU.mound(OV, 1.0), false, { foot: { c: [3.0, -9.4], r: 0.45 } });
  B.putT(10.8, -6.8, AU.rock(OV, 26, 18, rnd), false, { foot: { c: [10.8, -6.8], r: 0.6 } });
  B.putT(-1.4, -4.6, AU.rock(OV, 18, 12, rnd), true, { foot: { c: [-1.4, -4.6], r: 0.45 } });
  B.putT(5.4, -6.0, AU.deadLog(OV, 1.1), false, { foot: { c: [5.4, -6.0], r: 0.5 } });
  for (let k = 0; k < 6; k++) { const a = 3.4 + k * 0.38, tx = WH[0] + Math.cos(a) * (WH[2] + 0.3), ty = WH[1] + Math.sin(a) * (WH[3] + 0.25); B.putT(tx, ty, AU.reeds(0.9 + (k % 2) * 0.25), k % 2 === 0, { foot: null }); }
  if (draw) {
    B.putT(1.6, -5.4, fig(KG.sleep(0.3)), false, SKIP);
    B.putT(12.6, -5.6, fig(KG.drink ? KG.drink(0.3) : KG.idle(0.3)), true, SKIP);
    B.putT(10.4, -1.6, fig(KG.idle(0.2)), true, SKIP);
    B.putT(6.6, -5.0, fig(KG.browse ? KG.browse(0.4) : KG.idle(0.6)), false, SKIP);
  }

  // Abgrenzung entlang einer Linie (vorne WY, ums Deck herum); Lücke fürs Pflegertor
  const LINE = [[-8, WY], [GT[0], WY], null, [GT[1], WY], [E.x0, WY], [E.x0, E.y0], [E.x1, E.y0], [E.x1, WY], [X + 12, WY]];
  const segs = []; for (let i = 0; i < LINE.length - 1; i++) if (LINE[i] && LINE[i + 1]) segs.push([LINE[i], LINE[i + 1]]);
  const W = '#9A6E3E', WD = '#7F5A32', WL = '#B9874F';
  let walls = '', front = '';
  const isFront = ([a, b]) => a[0] === E.x1 && b[0] === E.x1;   // rechte Deckseite steht vor Ivy
  const fence = ([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.2));
    let s = '';
    if (V === 'A') {   // Holzzaun: Pfosten, zwei Latten
      for (const z of [16, 32]) s += line(P(...a, z), P(...b, z), WD, 5) + line(P(...a, z + 1.5), P(...b, z + 1.5), WL, 2);
      for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line(P(...q, 0), P(...q, 40), WD, 5) + line(P(...q, 0), P(...q, 40), W, 3); }
    } else if (V === 'B') {   // Sandsteinmauer, kniehoch, Gras obendrauf
      const H = 24, o = a[1] === b[1] ? [0, -0.25] : [0.25, 0], a2 = [a[0] + o[0], a[1] + o[1]], b2 = [b[0] + o[0], b[1] + o[1]];
      s += poly([P(...a, 0), P(...b, 0), P(...b, H), P(...a, H)], a[1] === b[1] ? '#D49A6E' : '#BC8058') + poly([P(...a, H), P(...b, H), P(...b2, H), P(...a2, H)], '#E6B48A');
      for (let i = 0; i < n * 2; i++) { const t = (i + 0.5) / (n * 2), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line(P(...q, 2), P(...q, H - 2), '#B87A52', 1.2); }
      s += line(P(...a, H / 2), P(...b, H / 2), '#B87A52', 1.2);
      for (let i = 0; i < n * 2; i++) { const t = rnd(), [x, y] = P(a[0] + (b[0] - a[0]) * t + o[0] / 2, a[1] + (b[1] - a[1]) * t + o[1] / 2, H); s += `<path d="M${x - 4} ${y} l-2 -7 M${x} ${y} l0 -9 M${x + 4} ${y} l2 -7" stroke="${GRASS[i % 2]}" stroke-width="1.6" stroke-linecap="round"/>`; }
    } else if (V === 'C') {   // Graben: Steinkante am Weg, Böschung hinab; kein Zaun im Blick
      const o = a[1] === b[1] ? [0, -0.9] : [a[0] === E.x0 ? -0.9 : 0.9, 0], a2 = [a[0] + o[0], a[1] + o[1]], b2 = [b[0] + o[0], b[1] + o[1]];
      s += poly([P(...a, 0), P(...b, 0), P(...b2, 0), P(...a2, 0)], '#B8996A') + poly([P(...a, 0), P(...b, 0), P(...b, -2), P(...a, -2)], '#7A5E3E');
      s += line(P(...a2), P(...b2), '#A6885A', 3) + line(P(...a, 4), P(...b, 4), '#D8C9A6', 6) + line(P(...a, 1), P(...b, 1), '#A99878', 2);
    } else {   // niedrige Glasbrüstung mit Handlauf
      const H = 46;
      s += poly([P(...a, 6), P(...b, 6), P(...b, H), P(...a, H)], C.glassL, ' fill-opacity="0.3"') + poly([P(...a, 0), P(...b, 0), P(...b, 6), P(...a, 6)], '#B9BDB6');
      for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line(P(...q, 0), P(...q, H), C.metal, 2.4); }
      s += line(P(...a, H), P(...b, H), WL, 5);
    }
    return s;
  };
  for (const sg of segs) if (isFront(sg)) front += fence(sg); else walls += fence(sg);
  // Pflegertor: niedriges Gatter (bei C ein Steg über den Graben)
  walls += V === 'C' ? poly([P(GT[0] + 0.1, WY), P(GT[1] - 0.1, WY), P(GT[1] - 0.1, WY - 0.9), P(GT[0] + 0.1, WY - 0.9)], '#B9874F')
    : line(P(GT[0], WY, 0), P(GT[0], WY, 48), C.ochre, 5) + line(P(GT[1], WY, 0), P(GT[1], WY, 48), C.ochre, 5) + line(P(GT[0], WY, 30), P(GT[1], WY, 30), C.ochre, 3) + line(P(GT[0], WY, 14), P(GT[1], WY, 14), C.ochre, 3) + line(P(GT[0], WY, 14), P(GT[1], WY, 30), C.ochre, 2);
  // Gebäudeende links (Halle vom Tal) mit Tür
  walls += box(-0.5, WY - 0.2, 0.5, Y - WY + 0.2, 0, 120, '#8E9AA2', '#7E8A92', '#6E7A82');
  walls += poly([P(0, DV[0], 0), P(0, DV[1], 0), P(0, DV[1], 100), P(0, DV[0], 100)], C.glassL, ' fill-opacity="0.5"') + line(P(0, DV[0], 104), P(0, DV[1], 104), C.warm, 3);
  // Deck: Holo-Tafel Känguru, Bank
  holo(F, 6.3, E.y0 + 0.9, 'kangaroo');
  F.putAbs(8.6, -0.6, box(7.0, -1.2, 1.6, 0.6, 0, 14, '#B9874F', '#9A6E3E', '#7F5A32') + box(7.1, -1.1, 1.4, 0.4, 14, 6, '#57B3AE', C.teal, C.tealD), box2(6.9, -1.3, 8.7, -0.5));
  const green = [[1.2, 4.4, 'palm', 1], [5.0, 4.6, 'bush', 1], [7.6, 4.5, 'fern', 1.1], [11.2, 4.4, 'palm', 0], [13, 4.0, 'bush', 1.1], [12.2, 1.2, 'fern', 1.2],
    [0.5, 4.5, 'bush', 1.3], [15, 1.4, 'palm', 1], [16, 4.2, 'bush', 1], [3.0, 4.7, 'fern', 0.9], [9.4, 4.7, 'shrub', 1], [14.2, 2.6, 'flower', 1]];
  for (const [tx, ty, k, s] of green) {
    const svg = k === 'palm' ? palm(110 + s * 30, (rnd() - 0.5) * 24, 0) : k === 'bush' ? shrub(s, 1) : k === 'fern' ? bigFern(s * 0.8) : k === 'shrub' ? shrub(s, 0)
      : `${[[-6, -2, C.coral], [2, -4, C.ochre], [7, 0, C.coral]].map(([x, y, c]) => `<path d="M${x} 0 L${x} ${y - 6}" stroke="${C.leaf}" stroke-width="1.5"/><circle cx="${x}" cy="${y - 7}" r="2.6" fill="${c}"/>`).join('')}`;
    F.putT(tx, ty, svg, rnd() < 0.5, { foot: { c: [tx, ty], r: k === 'palm' ? 0.35 : 0.3 } });
  }
  for (let i = 0; i < 70; i++) {
    const tx = -0.2 + rnd() * (X + 12), ty = Y + 0.7 + rnd() * 9, far = ty - Y, r = rnd();
    const svg = far < 2.2 ? (r < 0.5 ? bigFern(0.7 + rnd() * 0.4) : shrub(0.9 + rnd() * 0.4, Math.floor(rnd() * 4)))
      : r < 0.35 ? tree(0.8 + rnd() * 0.4, Math.floor(rnd() * 4)) : r < 0.6 ? broad(0.8 + rnd() * 0.3, Math.floor(rnd() * 4)) : r < 0.8 ? shrub(1.2 + rnd() * 0.4, Math.floor(rnd() * 4)) : bigFern(1.1);
    F.putT(tx, ty, svg, rnd() < 0.5, { foot: null });
  }
  if (draw) F.putT(5.6, -1.4, fig(girl()), false, SKIP);
  const title = { A: 'Outback A: niedriger Holzzaun', B: 'Outback B: kniehohe Sandsteinmauer', C: 'Outback C: Graben, kein Zaun im Blick', D: 'Outback D: niedrige Glasbrüstung' }[V];
  const c = P(6, -2.5);
  if (draw) finish(`outback-gehege-${V}`, [c[0], c[1] - 50, 1280, 720], SAND[1], g + B.svg() + walls + F.svg() + front, title);
  return { id: 'outback', pens, bg: g, jungle: B.items(), glass: walls, room: F.items(), front };
};

// Schluchtweg (grober Entwurf, 18. Dezember 2026): Weg in einer flachen roten Schlucht. Hinten hohe Felswand mit Gehege oben
// (Tiere schauen herab), vorne nur eine niedrige Stufe (sonst verdeckt sie den Weg), Felsbrücke quer drüber, rechts läuft die
// Schlucht aus und der Weg geht ohne Zaun mitten durchs Gehege (begehbarer Teil).
// node zuflucht-berg.cjs schlucht → schlucht-entwurf.png
const schlucht = (draw = true) => {
  seed = 151;
  const AU = require('./australien.cjs'), KG = require('./kangaroo.cjs');
  const OV = { ...AU.V.B, land: ['#E8CD9E', '#E0C290', '#EED7AC'], spin: ['#A9BA62', '#8FA24C', '#C4D07C'], leaf: ['#8FB088', '#7C9C76', '#A6C49C'], mound: ['#D8A06A', '#C48A56', '#E6B482'], rock: ['#C47A54', '#D68E66', '#A86444'] };
  const RED = { base: '#C47A54', alt: '#B86E4A', ledge: '#DE9E72', crack: '#8E4E34', cut: '#6E3A26' };
  const SAND = OV.land, GRASS = ['#A9BA6A', '#9AAE5C', '#B8C67A'];
  const H = 110, LO = 34, CW = 4.2, R0 = 15, R1 = 17.5, XE = 30;   // Wandhöhe hinten, Stufe vorne, Schluchtbreite, Rampe von R0 bis R1
  const at = (tx, ty, z, svg) => `<g transform="translate(0 ${-z})">${svg}</g>`;
  const patches = (x0, x1, y0, y1, z, n, cols, op = 0.85) => { let o = ''; for (let i = 0; i < n; i++) { const tx = x0 + rnd() * (x1 - x0), ty = y0 + rnd() * (y1 - y0), r = 0.5 + rnd() * 1.4; o += poly(isoCircle(tx, ty, r, z, 9, r * 0.8), cols[i % cols.length], ` opacity="${op}"`); } return o; };
  // Fels links: Ende des Bergs mit der Tür vom Tal
  let cliff = poly([P(-8, -14, H + 40), P(0, -14, H + 40), P(0, 14, H + 40), P(-8, 14, H + 40)], RED.ledge) + strata((u, z) => P(0, u, z), -14, 14, 0, H + 40, RED, { band: 30, cracks: 6 });
  cliff += poly([P(0, 1.2, 0), P(0, 3.0, 0), P(0, 3.0, 92), P(0, 1.2, 92)], '#3A2A22') + poly([P(0, 1.3, 0), P(0, 2.9, 0), P(0, 2.9, 86), P(0, 1.3, 86)], C.glassL, ' fill-opacity="0.45"') + line(P(0, 1.2, 96), P(0, 3.0, 96), C.warm, 3);
  // Hochebene hinten (Gehege oben), Rampe hinab, flaches Land rechts
  let back = poly([P(0, -14, H), P(R0, -14, H), P(R0, 0, H), P(0, 0, H)], SAND[1]) + patches(0, R0, -14, 0, H, 40, SAND) + patches(0, R0, -14, -0.6, H, 18, GRASS);
  back += poly([P(R0, -14, H), P(R1, -14, 0), P(R1, 0, 0), P(R0, 0, H)], SAND[0]);
  const wall = strata((u, z) => P(u, 0, z), 0, R0, 0, H, RED, { band: 26, cracks: 5 }) + poly([P(R0, 0, 0), P(R1, 0, 0), P(R0, 0, H)], RED.alt) + line(P(0, 0, H), P(R0, 0, H), RED.ledge, 3);
  // Schluchtboden und Land rechts, Weg aus Steinplatten
  let floor = poly([P(0, 0), P(R1, 0), P(R1, -14), P(XE, -14), P(XE, 14), P(0, 14)], SAND[1]) + patches(R1, XE, -14, 14, 0, 50, SAND) + patches(R1, XE, -14, 14, 0, 26, GRASS);
  floor += poly([P(0, 0), P(R1, 0), P(R1, CW), P(0, CW)], '#E2C496') + patches(0.3, R0, 0.2, CW - 0.2, 0, 16, ['#D8B886', '#EAD0A4']);
  for (let u = 0.3; u < XE - 1; u += 0.75) { const w = 0.55 + (Math.floor(u * 7) % 3) * 0.08, y0 = 1.3 + ((u * 13) % 1) * 0.15; floor += poly([P(u, y0), P(u + w, y0), P(u + w, y0 + 1.1), P(u, y0 + 1.1)], '#D2C2A0') + poly([P(u + 0.05, y0 + 0.05), P(u + w - 0.05, y0 + 0.05), P(u + w - 0.05, y0 + 1.0), P(u + 0.05, y0 + 1.0)], '#E4D6B6'); }
  // Stufe vorne (niedrig, zweites Gehege), Rampe hinab
  let frontT = poly([P(0, CW, LO), P(R0, CW, LO), P(R0, 14, LO), P(0, 14, LO)], SAND[2]) + patches(0, R0, CW, 14, LO, 30, SAND) + patches(0, R0, CW + 0.4, 14, LO, 14, GRASS);
  frontT += poly([P(R0, CW, LO), P(R1, CW, 0), P(R1, 14, 0), P(R0, 14, LO)], SAND[0]) + line(P(0, CW, LO), P(R0, CW, LO), RED.ledge, 4) + line(P(R0, CW, LO), P(R1, CW, 0), RED.ledge, 4);
  for (let u = 0.4; u < R0; u += 0.9 + rnd() * 0.6) { const [x, y] = P(u, CW + 0.15, LO); frontT += `<ellipse cx="${x}" cy="${y}" rx="${9 + rnd() * 6}" ry="5" fill="${RED.base}"/><ellipse cx="${x - 2}" cy="${y - 2}" rx="${6 + rnd() * 4}" ry="3" fill="${RED.ledge}"/>`; }
  // Felsbrücke von der Hochebene zur Stufe
  const BX = [10.4, 11.8], bm = (BX[0] + BX[1]) / 2;
  const bridge = poly([P(BX[1], -0.2, H), P(BX[1], CW + 0.2, LO), P(BX[1], CW + 0.2, LO - 14), P(BX[1], 1.6, H - 50), P(BX[1], -0.2, H - 30)], RED.alt) +
    poly([P(BX[0], -0.2, H), P(BX[1], -0.2, H), P(BX[1], CW + 0.2, LO), P(BX[0], CW + 0.2, LO)], '#E0B488') +
    line(P(BX[0], -0.2, H), P(BX[0], CW + 0.2, LO), RED.ledge, 2) + line(P(BX[1], -0.2, H), P(BX[1], CW + 0.2, LO), RED.crack, 2);
  // Pflanzen und Tiere je Ebene
  const PL = scene(), CF = scene(), FT = scene();
  for (let i = 0; i < 60; i++) { const tx = 0.6 + rnd() * (R0 - 1), ty = -13 + rnd() * 12.4, r = rnd(); if (tx > BX[0] - 0.6 && tx < BX[1] + 0.6 && ty > -1.5) continue;
    PL.putT(tx, ty, at(0, 0, H, r < 0.2 ? AU.gum(OV, 0.9 + rnd() * 0.3, rnd) : r < 0.3 ? AU.grasstree(OV, 1, rnd, rnd() < 0.5) : r < 0.6 ? AU.spinifex(OV, 0.9, rnd) : AU.tuft(OV, 1.1)), rnd() < 0.5); }
  PL.putT(4.0, -8, at(0, 0, H, AU.mound(OV, 1)), false);
  for (let i = 0; i < 70; i++) { const tx = R1 + 0.3 + rnd() * (XE - R1), ty = -13 + rnd() * 26, r = rnd(); if (ty > 0.6 && ty < 3.4) continue;
    CF.putT(tx, ty, r < 0.2 ? AU.gum(OV, 0.9 + rnd() * 0.3, rnd) : r < 0.28 ? AU.grasstree(OV, 1, rnd, true) : r < 0.6 ? AU.spinifex(OV, 0.9, rnd) : AU.tuft(OV, 1.1), rnd() < 0.5); }
  // begehbarer Teil: nur Steine am Wegrand
  for (let u = R1 + 0.4; u < XE - 1; u += 1.1) for (const ty of [1.05, 2.75]) CF.putT(u, ty, `<g transform="scale(0.32)">${warmRock(1)}</g>`, rnd() < 0.5);
  for (let i = 0; i < 18; i++) { const tx = 0.4 + rnd() * (R0 - 0.8), ty = rnd() < 0.5 ? 0.35 : CW - 0.5; CF.putT(tx, ty, rnd() < 0.5 ? AU.tuft(OV, 0.9) : AU.rock(OV, 10 + rnd() * 6, 8, rnd), rnd() < 0.5); }
  for (let i = 0; i < 40; i++) { const tx = 0.6 + rnd() * (R0 - 1), ty = CW + 1.6 + rnd() * 9, r = rnd();
    FT.putT(tx, ty, at(0, 0, LO, ty > CW + 4 && r < 0.3 ? AU.gum(OV, 1, rnd) : r < 0.6 ? AU.spinifex(OV, 0.9, rnd) : AU.tuft(OV, 1.1)), rnd() < 0.5); }
  holo(CF, 4.2, 0.7, 'kangaroo');
  if (draw) {
    PL.putT(6.4, -0.8, at(0, 0, H, fig(KG.idle(0.2))), true, SKIP);
    PL.putT(3.0, -4.2, at(0, 0, H, fig(KG.sleep(0.3))), false, SKIP);
    PL.putT(13.4, -3.2, at(0, 0, H, fig(KG.browse(0.4))), false, SKIP);
    FT.putT(7.6, CW + 1.0, at(0, 0, LO, fig(KG.idle(0.6))), false, SKIP);
    CF.putT(20.2, -0.6, fig(KG.idle(0.4)), true, SKIP);
    CF.putT(22.4, 3.8, fig(KG.browse(0.2)), true, SKIP);
    CF.putT(6.4, 2.0, fig(girl()), false, SKIP);
  }
  const hop = draw ? (() => { const [x, y] = P(bm, 1.8, (H + LO) / 2 + 6); return `<g transform="translate(${x} ${y}) scale(-1 1)">${fig(KG.run ? KG.run(0.3) : KG.idle(0))}</g>`; })() : '';
  const c = P(11, 1.5);
  if (draw) finish('schlucht-entwurf', [c[0], c[1] - 60, 1400, 788], SAND[1],
    cliff + back + PL.svg() + wall + floor + CF.svg() + bridge + hop + frontT + FT.svg(), 'Schluchtweg (grob): hinten hohe Wand mit Gehege oben, vorne niedrige Stufe, Brücke, rechts begehbar');
};

// Outback-Bereich (Australien), erstes Stück: das Kängurustück (Grundriss stil-tests/outback-plan.png, 18. Dezember 2026).
// Tür vom Tal, Schlucht A mit Gehege ① oben auf der Hochebene (Tiere schauen herab), Felsbrücke, Platz mit Holo-Tafel, Weg
// hinauf in den begehbaren Teil (kein Zaun, Ivy ist mitten im Gehege), Rampe zwischen Hochebene und begehbarem Teil.
// Gehege flach (Andre: sonst sieht man die Tiere selten), dahinter ein Felsrücken; Lieblingsplätze (favs) vorne.
// Höhe: die Hochebene liegt H über dem Boden. Im Spiel ist sie eine flache Lauffläche, um H/32 Kacheln nach hinten verschoben
// (in der Schrägansicht ist Höhe nur eine Verschiebung im Bild); Bilder darauf stehen an der verschobenen Stelle.
// Später: Stufe ② vorne, Brücke über ③ (Holzrampe am Platz), Schlucht B (Ende des Querwegs); beides mit Seil zu.
// node zuflucht-berg.cjs kaenguru → kaenguru-stueck.png
const kaenguru = (draw = true) => {
  seed = 171;
  const AU = require('./australien.cjs'), KG = require('./kangaroo.cjs');
  const OV = { ...AU.V.B, land: ['#E8CD9E', '#E0C290', '#EED7AC'], spin: ['#A9BA62', '#8FA24C', '#C4D07C'], leaf: ['#8FB088', '#7C9C76', '#A6C49C'], mound: ['#D8A06A', '#C48A56', '#E6B482'], rock: ['#C47A54', '#D68E66', '#A86444'] };
  const RED = { base: '#C47A54', alt: '#B86E4A', ledge: '#DE9E72', crack: '#8E4E34', cut: '#6E3A26' };
  const SAND = OV.land, GRASS = ['#A9BA6A', '#9AAE5C', '#B8C67A'], PAVE = ['#D2C2A0', '#E4D6B6'];
  const H = 110, LO = 34, CW = 4.2, h = H / 32;   // Wand hinten, Stufe vorne, Schluchtbreite, Höhe der Hochebene in Kacheln
  const PX = 14, PB = -5, WB = -8, RY = -2.6, RE = 16.2, RT = 180, XE = 34;   // Hochebene x 0..PX, y PB..0; Rampe bis RE; begehbarer Teil bis WB; Felsrücken RT hoch
  const UP = [16.9, 18.3], TY = [-5.6, -4.2], HUB = [17.6, 2.1, 2.3], QE = 28.6, DV = [1.2, 3.0];   // Weg hinauf, Querweg (endet bei QE), Platz, Tür
  const WT = [25.4, -2.4, 1.4, 0.9];   // Tränke am Weg
  // ③ Billabong (Landkrokodil, 19. Dezember 2026): abgesenkte Grube vorn rechts vom Platz, man schaut über ein Seil hinab.
  // BB = Grube x0, y0, x1, y1 (oben am Rand), BD = Tiefe; im Spiel ist ihr Boden um BD/32 Kacheln nach vorn verschoben
  // (wie die Hochebene nach hinten). Nach vorn offen wie ein Flussbett (vorn keine hohe Kante, Regel des Outback-Bereichs);
  // rechts deckt der Boden (Ebene front) den Rand ab.
  const QH = [24.2, 2.55];   // Holo-Tafel des Landkrokodils
  const BB = [19.8, 4.9, 31.0, 17.0], BD = 56, bd = BD / 32, BV = [BB[1] - 0.05, 4.75];   // BV: Weg am Rand (Seil)
  // ④ Felsplateau (Riesenwaran, Lageplan stil-tests/outback-plan.png, 19. Dezember 2026): rechts am Ende des Querwegs
  // (Schlucht B), MP = x0, y0, x1, y1 oben, PH hoch; vorn links eine Rampe (RA: x0, x1, y0, y1) vom Weg hinauf, Tor am Fuß.
  // Im Spiel liegt die Oberseite um ph Kacheln nach hinten verschoben (wie die Hochebene ①). XE2: Land reicht jetzt bis hier.
  const MP = [34.0, -15.0, 44.0, -7.4], PH = 64, ph = PH / 32, RA = [34.2, 38.0, -7.4, -6.0], LA = 39.4, XE2 = 47, MH = [40.6, -6.7], PE = 43.4;
  // RA: Treppe vor der Plateauwand (x0 unten, x1 oben, y hinten an der Wand, y vorn), LA: Ende des Absatzes oben; MH: Holo-Tafel
  // (hinter dem Weg am Fuß der Wand, rechts neben dem Absatz), PE: Ende des Wegs
  // ⑤ Farnschlucht (Beutelwolf, 21. Dezember 2026; Lageplan: rechts vom Billabong): kühle, abgesenkte Schlucht vor dem Querweg.
  // FG = x0, y0 (hinten, am Weg), x1, y1 oben am Rand, GD tief (Boden im Spiel um gd nach vorn verschoben, wie ③).
  // Hinten am Rand die Beobachtungshütte (FH: x von, bis), daneben das Tor (FL: Absatz), von dort eine Treppe an der
  // Rückwand hinunter (endet bei FS). FW: Wasserfall an der Rückwand mit Becken, TQ: Holo-Tafel rechts neben der Hütte, längs (Andre).
  const FG = [32.9, -2.6, 47.0, 10.0], GD = 72, gd = GD / 32, FH = [33.4, 35.9], FL = [40.8, 41.75], FS = 45.75, FB = -1.45, FW = [37.6, -1.5], TQ = [37.0, -3.45];
  const up =(z, svg) => `<g transform="translate(0 ${-z})">${svg}</g>`;
  // Flecken bleiben in ihrer Fläche (Andre, 21. Dezember 2026: sie ragten über Kanten und Tür)
  const patches = (x0, x1, y0, y1, z, n, cols, op = 0.85) => { let o = ''; for (let i = 0; i < n; i++) { const tx = x0 + rnd() * (x1 - x0), ty = y0 + rnd() * (y1 - y0), r = Math.min(0.5 + rnd() * 1.4, tx - x0, x1 - tx, (ty - y0) / 0.8, (y1 - ty) / 0.8); if (r < 0.25) continue; o += poly(isoCircle(tx, ty, r, z, 9, r * 0.8), cols[i % cols.length], ` opacity="${op}"`); } return o; };
  const slab = (a, b, c, d) => poly([P(a, b), P(c, b), P(c, d), P(a, d)], PAVE[0]) + poly([P(a + 0.05, b + 0.05), P(c - 0.05, b + 0.05), P(c - 0.05, d - 0.05), P(a + 0.05, d - 0.05)], PAVE[1]);
  const slabsX = (x0, x1, y0, y1) => { let o = ''; for (let u = x0; u < x1 - 0.3; u += 0.75) o += slab(u, y0, u + 0.6, y1); return o; };
  const slabsY = (x0, x1, y0, y1) => { let o = ''; for (let v = y0; v < y1 - 0.3; v += 0.75) o += slab(x0, v, x1, v + 0.6); return o; };
  const B = scene(), F = scene(), FT = scene();
  // Bilder auf der Hochebene: an der verschobenen Stelle (sortiert mit den Tieren dort)
  const onTop = (tx, ty, svg, flip, r) => B.putT(tx - h, ty - h, svg, flip, r ? { foot: { c: [tx - h, ty - h], r } } : { foot: null });

  // Fels links: Bergende mit der Tür vom Tal (die Flügel macht das Spiel)
  let g = poly([P(-8, -18, H + 40), P(0, -18, H + 40), P(0, 14, H + 40), P(-8, 14, H + 40)], RED.ledge) + strata((u, z) => P(0, u, z), -18, 14, 0, H + 40, RED, { band: 30, cracks: 7 });
  g += poly([P(0, DV[0] - 0.15, 0), P(0, DV[1] + 0.15, 0), P(0, DV[1] + 0.15, 100), P(0, DV[0] - 0.15, 100)], C.steel) + poly([P(0, DV[0], 0), P(0, DV[1], 0), P(0, DV[1], 92), P(0, DV[0], 92)], '#3A2A22') +
    (draw ? poly([P(0, DV[0] + 0.05, 0), P(0, DV[1] - 0.05, 0), P(0, DV[1] - 0.05, 88), P(0, DV[0] + 0.05, 88)], C.glassL, ' fill-opacity="0.45"') : '') + line(P(0, DV[0], 96), P(0, DV[1], 96), C.warm, 3);
  // Felsrücken hinten: schließt Hochebene und begehbaren Teil ab
  g += poly([P(-8, -18, RT), P(XE, -18, RT), P(XE, WB, RT), P(RE, WB, RT), P(RE, PB, RT), P(0, PB, RT)], RED.ledge) + patches(0, XE, -17, WB, RT, 24, ['#D8A070', '#E2AE80'], 0.8);
  g += poly([P(XE, -18, RT), P(XE2 + 4, -18, RT), P(XE2 + 4, MP[1], RT), P(XE, MP[1], RT)], RED.ledge) + patches(XE, XE2 + 4, -17, MP[1], RT, 8, ['#D8A070', '#E2AE80'], 0.8)
    + strata((u, z) => P(u, MP[1], z), XE, MP[2], 0, RT, RED, { band: 30, cracks: 4 }) + strata((u, z) => P(XE, u, z), MP[1], WB, 0, RT, { ...RED, base: RED.alt, alt: RED.base }, { band: 30, cracks: 2 });
  g += strata((u, z) => P(u, PB, z), 0, RE, 0, RT, RED, { band: 30, cracks: 4 }) + strata((u, z) => P(RE, u, z), WB, PB, 0, RT, { ...RED, base: RED.alt, alt: RED.base }, { band: 30, cracks: 2 }) + strata((u, z) => P(u, WB, z), RE, XE, 0, RT, RED, { band: 30, cracks: 6 });
  // Boden unten: Schlucht, Platz, begehbarer Teil, Land rechts und vorn
  g += poly([P(0, 0), P(PX, 0), P(PX, PB), P(RE, PB), P(RE, WB), P(XE, WB), P(XE, MP[1]), P(MP[2], MP[1]), P(MP[2], MP[3]), P(XE2 + 4, MP[3]), P(XE2 + 4, 14), P(0, 14)], SAND[1]) + patches(XE, XE2 + 4, MP[3], 4, 0, 24, SAND) + patches(XE, XE2 + 4, MP[3], 4, 0, 12, GRASS) + patches(RE, XE, WB, 14, 0, 60, SAND) + patches(RE, XE, WB, -1, 0, 30, GRASS) + patches(20, XE, 0, 14, 0, 16, GRASS);
  g += poly([P(0, 0), P(PX, 0), P(PX, CW), P(0, CW)], '#E2C496') + poly([P(PX, 0), P(UP[0] - 0.4, 0), P(UP[0] - 0.4, RY), P(PX, RY)], '#E2C496');
  g += poly(isoCircle(WT[0], WT[1], WT[2] + 0.6, 0, 26, WT[3] + 0.5), GRASS[1]) + poly(isoCircle(WT[0], WT[1], WT[2] + 0.2, 0, 26, WT[3] + 0.15), '#A88E62') + poly(isoCircle(WT[0], WT[1], WT[2], -2, 26, WT[3]), '#6FB2A4');
  for (let k = 0; k < 3; k++) { const [x, y] = P(WT[0] - 0.6 + k * 0.5, WT[1] - 0.2 + (k % 2) * 0.4, -2); g += `<path d="M${x - 7} ${y} L${x + 7} ${y}" stroke="#E4EEDC" stroke-width="1.3" opacity="0.7"/>`; }
  g += slabsX(0.3, HUB[0] - 1.6, 0.75, 2.15) + slabsY(UP[0], UP[1], TY[1], HUB[1] - 1.6) + slabsX(UP[0], RA[0] - 0.1, TY[0], TY[1]);
  g += poly(isoCircle(HUB[0], HUB[1], HUB[2] + 0.15, 0, 32), '#BFAE88') + poly(isoCircle(HUB[0], HUB[1], HUB[2], 0, 32), PAVE[1]);
  for (let k = 0; k < 3; k++) g += `<path d="M${pts(isoCircle(HUB[0], HUB[1], 0.8 + k * 0.5, 0, 32))}Z" fill="none" stroke="${PAVE[0]}" stroke-width="1.5"/>`;
  // ④ Felsplateau: Oberseite, Wand nach vorn; davor die Treppe an der Wand entlang (steigt nach rechts) mit flachem Absatz oben,
  // der mit seiner ganzen Breite an die Kante stößt (Andre, 19. Dezember 2026: vorher endete die Rampe an einer Ecke)
  { const [x0, y0, x1, y1] = MP, [ra0, ra1, rb0, rb1] = RA;
    g += poly([P(x0, y0, PH), P(x1, y0, PH), P(x1, y1, PH), P(x0, y1, PH)], '#E6B886') + patches(x0 + 0.4, x1 - 0.4, y0 + 0.4, y1 - 0.4, PH, 22, ['#EEC898', '#DCAA78', '#D6B482'], 0.9) + patches(x0 + 0.5, x1 - 0.5, y0 + 0.5, y0 + 4, PH, 8, GRASS, 0.7);
    g += strata((u, z) => P(u, y1, z), x0, x1, 0, PH, RED, { band: 30, cracks: 5 }) + line(P(x0, y1, PH), P(x1, y1, PH), RED.ledge, 3);
    // Treppe: Lauffläche mit Stufenkanten, Seitenwand vorn; Absatz oben mit Wand vorn und rechts
    g += poly([P(ra0, rb0, 0), P(ra1, rb0, PH), P(ra1, rb1, PH), P(ra0, rb1, 0)], '#D8B888') + poly([P(ra0, rb1, 0), P(ra1, rb1, 0), P(ra1, rb1, PH)], RED.alt);
    const NS = 9;
    for (let k = 1; k < NS; k++) { const u = ra0 + (ra1 - ra0) * k / NS, z = PH * k / NS; g += line(P(u, rb0 + 0.05, z), P(u, rb1 - 0.05, z), '#B8946A', 1.6) + line(P(u + 0.06, rb0 + 0.05, z - 1), P(u + 0.06, rb1 - 0.05, z - 1), '#EED2A6', 1); }
    g += poly([P(ra1, rb0, PH), P(LA, rb0, PH), P(LA, rb1, PH), P(ra1, rb1, PH)], '#D8B888') + poly([P(ra1, rb1, 0), P(LA, rb1, 0), P(LA, rb1, PH), P(ra1, rb1, PH)], RED.base)
      + poly([P(LA, rb0, 0), P(LA, rb1, 0), P(LA, rb1, PH), P(LA, rb0, PH)], RED.alt);
    g += line(P(ra0, rb1, 0), P(ra1, rb1, PH), RED.ledge, 3) + line(P(ra1, rb1, PH), P(LA, rb1, PH), RED.ledge, 3) + line(P(LA, rb1, PH), P(LA, rb0, PH), RED.ledge, 3);
    // Sonnenstein: flache Platte hinten (Lieblingsplatz), dazu eine Platte an der Kante (er schaut herab)
    g += poly(isoCircle(38.8, -11.4, 1.5, PH, 9, 1.0), '#B96E4A') + poly(isoCircle(38.8, -11.4, 1.3, PH + 6, 9, 0.85), '#D88E62') + poly(isoCircle(38.6, -11.5, 0.9, PH + 6.5, 9, 0.55), '#E6A276');
    g += poly(isoCircle(41.6, -8.4, 1.1, PH, 9, 0.6), '#B96E4A') + poly(isoCircle(41.6, -8.4, 0.95, PH + 4, 9, 0.5), '#DE9A6E');
    // rechts vom Plateau: die hohe Felswand kommt bis an den Weg vor (das Plateau sitzt als Stufe in der Wand); als Bild in der
    // sortierten Ebene, damit sie die Warane auf dem Plateau verdeckt (Ivy auf dem Weg steht davor)
    B.putAbs(MP[2] + 0.05, MP[3] + 0.05, poly([P(MP[2], MP[1], RT), P(XE2 + 4, MP[1], RT), P(XE2 + 4, MP[3], RT), P(MP[2], MP[3], RT)], RED.ledge) + patches(MP[2] + 0.3, XE2 + 4, MP[1] + 0.3, MP[3] - 0.3, RT, 6, ['#D8A070', '#E2AE80'], 0.8)
    + strata((u, z) => P(u, MP[3], z), MP[2], XE2 + 4, 0, RT, RED, { band: 30, cracks: 3 }) + line(P(MP[2], MP[3], RT), P(XE2 + 4, MP[3], RT), RED.ledge, 3), { foot: null });
    g += slabsX(RA[0] - 0.1, PE, TY[0], TY[1]) + slabsY(RA[0] - 0.5, RA[0] + 0.2, RA[3] + 0.1, TY[0] + 0.3); }   // Weg bis vor den Felsblock, kurzer Abzweig zur Rampe
  // ③ Billabong: Boden, hintere und linke Wand (die anderen sieht man nicht), Altarm als Bogen, Schlammrand, Sandbank
  const [B0, B1, B2, B3] = BB, BZ = -BD;
  g += poly([P(B0, B1, BZ), P(B2, B1, BZ), P(B2, B3, BZ), P(B0, B3, BZ)], '#D9B886') + patches(B0 + 0.3, B2 - 0.3, B1 + 0.3, B3 - 0.3, BZ, 30, ['#E2C496', '#CDAA78', '#D6B482']);
  // Bach: kommt vorn aus dem flachen Bett, wird in der Mitte ein Becken (dort treiben die Krokodile) und verschwindet hinten
  // in einer Höhle in der Felswand (Andre, 19. Dezember 2026)
  const CL = [[22.4, 16.4], [22.5, 15.4], [22.8, 14.0], [23.4, 12.2], [24.8, 10.2], [25.8, 8.2], [26.3, 6.3], [26.4, 4.4]], CWD = [0.05, 0.35, 0.8, 1.25, 1.7, 1.5, 1.0, 0.95];
  const arm = (k, z, dy = 0) => { const L = [], R = [];
    CL.forEach(([x, y], i) => { const a = CL[Math.max(0, i - 1)], b = CL[Math.min(CL.length - 1, i + 1)], dx = b[0] - a[0], dyy = b[1] - a[1], l = Math.hypot(dx, dyy) || 1, w = CWD[i] * k;
      L.push(P(x - dyy / l * w, y + dx / l * w + dy, z)); R.unshift(P(x + dyy / l * w, y - dx / l * w + dy, z)); });
    return [...L, ...R]; };
  g += poly(arm(1.35, BZ), '#8E6E48') + poly(arm(1.1, BZ - 1), '#5E9AA0') + poly(arm(0.62, BZ - 2), '#4E8A92');
  for (const [x0, y0] of [[22.9, 13.8], [23.8, 11.6], [25.0, 9.6], [25.9, 7.6]]) { const [x, y] = P(x0, y0, BZ - 2); g += `<path d="M${x - 8} ${y} L${x + 8} ${y}" stroke="#E4EEDC" stroke-width="1.3" opacity="0.6"/>`; }
  g += poly(isoCircle(28.6, 11.0, 1.9, BZ, 24, 1.1), '#E8D2A2') + poly(isoCircle(28.6, 11.0, 1.4, BZ, 24, 0.75), '#F0DDB0');   // Sandbank (Sonnenplatz)
  g += strata((u, z) => P(u, B1, z), B0, B2, BZ, 0, RED, { band: 22, cracks: 5 }) + strata((u, z) => P(B0, u, z), B1, B1 + 4.5, BZ, 0, { ...RED, base: RED.alt, alt: RED.base }, { band: 22, cracks: 3 });
  // linke Wand läuft vorn als Uferböschung flach ins Bett aus (vorn keine hohe Kante)
  g += poly([P(B0, B1 + 4.5, 0), P(B0, B1 + 4.5, BZ), P(B0, B1 + 9, BZ)], RED.alt) + poly([P(B0, B1 + 4.5, 0), P(B0 - 1.2, B1 + 4.5, 0), P(B0 - 1.2, B1 + 9, BZ), P(B0, B1 + 9, BZ)], '#E2C496');
  { const cave = (u0, u1, z1) => { const o = []; for (let i = 0; i <= 12; i++) { const t = i / 12; o.push(P(u0 + (u1 - u0) * t, B1, BZ + Math.sin(t * Math.PI) * (z1 - BZ) * (0.75 + 0.25 * Math.sin(t * Math.PI)))); } return o; };
    g += poly(cave(25.1, 27.8, BZ + 44), RED.cut) + poly(cave(25.35, 27.55, BZ + 38), '#2A1C16');
    g += poly([P(25.45, B1, BZ - 1), P(27.45, B1, BZ - 1), P(27.3, B1 + 0.5, BZ - 1), P(25.55, B1 + 0.5, BZ - 1)], '#2E5A60');   // Wasser läuft in die Höhle
    for (const [u, z] of [[25.2, BZ + 30], [27.7, BZ + 26], [26.4, BZ + 46]]) { const [x, y] = P(u, B1, z); g += `<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="${RED.ledge}" opacity="0.8"/>`; } }
  g += line(P(B0, B1, 0), P(B2, B1, 0), RED.ledge, 3) + line(P(B0, B1, 0), P(B0, B1 + 4.5, 0), RED.ledge, 3) + line(P(B0, B1 + 4.5, 0), P(B0, B1 + 9, BZ), RED.ledge, 3);
  g += slabsX(B0 + 0.2, B2 - 0.4, 3.35, BV[1] - 0.1);   // Weg am Rand
  // ⑤ Farnschlucht: Moosboden, Rückwand und linke Wand (feuchter, dunkler Sandstein mit Moos), Wasserfall mit Becken und Bach,
  // Absatz am Tor und Steintreppe an der Rückwand hinunter. Kühle Farben (Andre: Tasmanien, anders als das rote Outback)
  const FZ = -GD, MOSS = ['#7E9C6A', '#6E8E5E', '#8EAE78', '#9AB482'], WET = { base: '#8A7666', alt: '#7E6A5C', ledge: '#A48E7A', crack: '#5A4A3E', cut: '#3A2E26' };
  const fern = (k, r = rnd) => { let s = `<ellipse cx="0" cy="0" rx="${(14 * k).toFixed(1)}" ry="${(4 * k).toFixed(1)}" fill="#1E2A18" opacity="0.18"/>`;
    for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 6), L = (13 + r() * 6) * k, ex = Math.cos(a) * L * 1.3, ey = Math.sin(a) * L * 0.75, c = ['#4E7E4A', '#5E9456', '#3E6A40'][i % 3];
      s += `<path d="M0 0 Q${(ex * 0.45).toFixed(1)} ${(ey * 1.5 - 4 * k).toFixed(1)} ${ex.toFixed(1)} ${(ey + 3 * k).toFixed(1)}" stroke="${c}" stroke-width="${(3.4 * k).toFixed(1)}" fill="none" stroke-linecap="round"/>`; }
    return s; };
  const treeFern = (k, r = rnd) => { const T = 46 * k; let s = `<ellipse cx="0" cy="0" rx="${(20 * k).toFixed(1)}" ry="${(6 * k).toFixed(1)}" fill="#1E2A18" opacity="0.2"/>`;
    s += `<path d="M${-3.4 * k} 0 L${-2.6 * k} ${-T} L${2.8 * k} ${-T} L${3.6 * k} 0 Z" fill="#5A4434"/><path d="M${-3.4 * k} 0 L${-2.6 * k} ${-T} L${-0.4 * k} ${-T} L${-0.6 * k} 0 Z" fill="#6E5642"/>`;
    for (let z = 6; z < T - 4; z += 7 * k) s += `<path d="M${-3 * k} ${(-z).toFixed(1)} l${6 * k} -2" stroke="#3E2E24" stroke-width="${(1.2 * k).toFixed(1)}"/>`;
    const fr = (a, L, c, w) => { const ex = Math.cos(a) * L, ey = Math.sin(a) * L * 0.55; return `<path d="M0 ${-T} Q${(ex * 0.5).toFixed(1)} ${(-T + ey - 16 * k).toFixed(1)} ${ex.toFixed(1)} ${(-T + ey + 8 * k).toFixed(1)}" stroke="${c}" stroke-width="${w.toFixed(1)}" fill="none" stroke-linecap="round"/>`; };
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 9) * 2 + r() * 0.3; if (Math.sin(a) < -0.2) s += fr(a, (30 + r() * 6) * k, '#3E6A40', 6 * k); }
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 9) * 2 + r() * 0.3; if (Math.sin(a) >= -0.2) s += fr(a, (30 + r() * 8) * k, i % 2 ? '#5E9456' : '#4E8048', 6.4 * k); }
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.1 + i / 6); s += fr(a, 18 * k, '#7AAE68', 2 * k); }
    return s + `<ellipse cx="0" cy="${(-T - 2 * k).toFixed(1)}" rx="${(5 * k).toFixed(1)}" ry="${(3 * k).toFixed(1)}" fill="#6E5642"/>`; };
  { const [x0, y0, x1, y1] = FG, y2 = y1;   // Boden nur bis zum Rand vorn (sonst schaute seine Kante unter dem Boden davor hervor)
    g += poly([P(x0, y0, FZ), P(x1, y0, FZ), P(x1, y2, FZ), P(x0, y2, FZ)], '#5E7A50') + patches(x0 + 0.2, x1 - 0.2, y0 + 0.2, y2 - 0.3, FZ, 54, MOSS, 0.75) + patches(x0 + 0.3, x1 - 0.3, y0 + 0.3, y1, FZ, 14, ['#8A7A5A', '#9A8A66'], 0.45);
    // Bach: vom Becken unter dem Wasserfall nach vorn
    const brook = [[FW[0] - 0.2, FW[1] + 0.5], [37.0, 1.0], [36.0, 3.0], [36.8, 5.4], [36.0, 8.0], [36.4, 10.0]].map(([x, y]) => P(x, y, FZ - 1));
    const bp = 'M' + brook.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    g += `<path d="${bp}" stroke="#6E8456" stroke-width="22" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${bp}" stroke="#5E9AA0" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${bp}" stroke="#7AB4B6" stroke-width="3" fill="none" stroke-dasharray="6 14" stroke-linejoin="round"/>`;
    g += poly(isoCircle(FW[0], FW[1], 1.25, FZ, 26, 0.9), '#6E8456') + poly(isoCircle(FW[0], FW[1], 1.05, FZ - 1, 26, 0.72), '#4E8A92') + poly(isoCircle(FW[0] + 0.1, FW[1] + 0.1, 0.6, FZ - 1, 20, 0.4), '#5E9AA0');
    // Wände
    g += strata((u, z) => P(u, y0, z), x0, x1, FZ, 0, WET, { band: 16, cracks: 6 }) + strata((u, z) => P(x0, u, z), y0, y2, FZ, 0, { ...WET, base: WET.alt, alt: WET.base }, { band: 16, cracks: 4 });
    for (let u = x0 + 0.2; u < x1; u += 0.5 + rnd() * 0.6) { const [x, y] = P(u, y0, -2 - rnd() * 6); g += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(6 + rnd() * 8).toFixed(1)}" ry="${(3 + rnd() * 3).toFixed(1)}" fill="${MOSS[Math.abs(u * 3 | 0) % 4]}" opacity="0.95"/>`;
      if (rnd() < 0.45) { const L = 10 + rnd() * 18; g += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(rnd() * 4 - 2).toFixed(1)} ${(L * 0.6).toFixed(1)} ${(rnd() * 6 - 3).toFixed(1)} ${L.toFixed(1)}" stroke="#5E8A50" stroke-width="2" fill="none" stroke-linecap="round"/>`; } }
    for (let u = y0 + 0.2; u < y1; u += 0.5 + rnd() * 0.6) { const [x, y] = P(x0, u, -2 - rnd() * 6); g += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(5 + rnd() * 6).toFixed(1)}" ry="${(3 + rnd() * 3).toFixed(1)}" fill="${MOSS[Math.abs(u * 3 | 0) % 4]}" opacity="0.95"/>`; }
    // Wasserfall: dünner Schleier an der Rückwand, unten Gischt
    g += poly([P(FW[0] - 0.22, y0, 0), P(FW[0] + 0.22, y0, 0), P(FW[0] + 0.34, y0, FZ), P(FW[0] - 0.34, y0, FZ)], '#CFE8E4', ' opacity="0.85"');
    for (const d of [-0.12, 0.05, 0.18]) g += line(P(FW[0] + d, y0, -2), P(FW[0] + d * 1.4, y0, FZ + 4), '#F2FAF8', 1.4, ' opacity="0.8"');
    { const [x, y] = P(FW[0], y0 + 0.35, FZ); g += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="16" ry="6" fill="#EAF6F2" opacity="0.75"/>`; }
    // Absatz am Tor und Treppe (Stufen nach rechts hinunter)
    g += poly([P(FL[0], y0, 0), P(FL[1], y0, 0), P(FL[1], FB, 0), P(FL[0], FB, 0)], '#B8A288') + poly([P(FL[0], FB, 0), P(FL[1], FB, 0), P(FL[1], FB, FZ), P(FL[0], FB, FZ)], WET.base);
    g += poly([P(FL[1], y0, 0), P(FS, y0, FZ), P(FS, FB, FZ), P(FL[1], FB, 0)], '#B8A288') + poly([P(FL[1], FB, 0), P(FS, FB, FZ), P(FL[1], FB, FZ)], WET.alt);
    for (let k = 1; k < 8; k++) { const u = FL[1] + (FS - FL[1]) * k / 8, z = FZ * k / 8; g += line(P(u, y0 + 0.05, z), P(u, FB - 0.05, z), '#8E7A62', 1.6) + line(P(u + 0.05, y0 + 0.05, z - 1), P(u + 0.05, FB - 0.05, z - 1), '#D0BCA0', 1); }
    g += line(P(FL[0], FB, 0), P(FL[1], FB, 0), WET.ledge, 3) + line(P(FL[1], FB, 0), P(FS, FB, FZ), WET.ledge, 3) + line(P(FL[0], y0, 0), P(FL[0], FB, 0), WET.ledge, 2);
    g += line(P(x0, y0, 0), P(FL[0], y0, 0), WET.ledge, 3) + line(P(FL[1], y0, 0), P(x1, y0, 0), WET.ledge, 3) + line(P(x0, y0, 0), P(x0, y1, 0), WET.ledge, 3);
    // Rand hinten (zwischen Weg und Schlucht): Moos im Sand, Boden der Hütte
    g += patches(x0, x1, TY[1] + 0.2, y0 - 0.1, 0, 10, ['#B4B484', '#A6AE7A'], 0.6);
    g += box(FH[0], TY[1], FH[1] - FH[0], y0 - TY[1], 0, 4, '#A88458', '#8C6440', '#6F4E31');
    for (let u = FH[0] + 0.4; u < FH[1]; u += 0.4) g += line(P(u, TY[1] + 0.02, 4), P(u, y0 - 0.02, 4), '#8C6A44', 1); }
  // Hochebene (Gehege ① oben) und Rampe hinab in den begehbaren Teil
  g += poly([P(0, PB, H), P(PX, PB, H), P(PX, 0, H), P(0, 0, H)], SAND[1]) + patches(0, PX, PB, 0, H, 20, SAND) + patches(0, PX, PB, -0.6, H, 10, GRASS);
  g += poly([P(PX, PB, H), P(RE, PB, 0), P(RE, RY, 0), P(PX, RY, H)], SAND[0]);
  // Wände der Schlucht (vorne sichtbar, verdecken nie den Weg)
  g += strata((u, z) => P(u, 0, z), 0, PX, 0, H, RED, { band: 26, cracks: 5 }) + line(P(0, 0, H), P(PX, 0, H), RED.ledge, 3)
    + strata((u, z) => P(PX, u, z), RY, 0, 0, H, { ...RED, base: RED.alt, alt: RED.base }, { band: 26, cracks: 2 }) + line(P(PX, RY, H), P(PX, 0, H), RED.ledge, 3)
    + poly([P(PX, RY, 0), P(RE, RY, 0), P(PX, RY, H)], RED.alt) + line(P(PX, RY, H), P(RE, RY, 0), RED.ledge, 3);
  // ② Termitenwiese (Hornschildkröte, später Riesenschnabeligel und Paradiessittich; 19. Dezember 2026): die niedrige Stufe vorn.
  // Ihre Oberseite liegt im Hintergrund (Tiere und Pflanzen darauf werden mit Ivy sortiert, Gehege room: true); von hier aus
  // sieht man ihre hintere Kante nicht, sie liegt im Bild bei y = CW - lo. Darum läuft Ivy im Schluchtweg nur bis TWY (sonst
  // stünde sie scheinbar schon auf der Stufe; die Wegplatten liegen darum bei 0.75–2.15, Andre 21. Dezember 2026: sie kam nur bis zur Wegmitte; näher am Tor und an der Felsbrücke stimmte die Reihenfolge nicht). Tor bei x 7.8–9.0 (die Pfosten bleiben vorn über allem).
  const lo = LO / 32, TWY = 2.15, TWP = [3.4, 11.6, 1.1, 0.6];   // Tränke auf der Stufe: Mitte, Halbachsen
  const MOUNDS = [[2.6, 7.6, 1.15], [6.4, 10.4, 0.95], [11.6, 8.6, 1.25], [12.4, 12.6, 0.9]];   // Termitenhügel (x, y, Größe)
  const PK_MOUNDS = [[3.4, -3.8, 1, true], [8.0, -3.6, 1.2, true], [23.8, -6.9, 1.15, false]];   // Termitenhügel im Kängurugehege (x, y, Größe, auf der Hochebene): Sitzplätze der Sittiche
  g += poly([P(0, CW, LO), P(PX, CW, LO), P(PX, 14, LO), P(0, 14, LO)], SAND[2]) + patches(0, PX, CW, 14, LO, 30, SAND) + patches(0, PX, CW + 0.4, 14, LO, 22, GRASS);
  g += poly([P(PX, CW, 0), P(PX, 14, 0), P(PX, 14, LO), P(PX, CW, LO)], RED.alt) + line(P(PX, CW, LO), P(PX, 14, LO), RED.ledge, 3)
    + poly([P(0, 14, 0), P(PX, 14, 0), P(PX, 14, LO), P(0, 14, LO)], RED.base) + line(P(0, 14, LO), P(PX, 14, LO), RED.ledge, 3);
  g += poly(isoCircle(TWP[0], TWP[1], TWP[2] + 0.5, LO, 26, TWP[3] + 0.4), GRASS[1]) + poly(isoCircle(TWP[0], TWP[1], TWP[2] + 0.15, LO, 26, TWP[3] + 0.12), '#A88E62') + poly(isoCircle(TWP[0], TWP[1], TWP[2], LO - 2, 26, TWP[3]), '#6FB2A4');
  for (let k = 0; k < 2; k++) { const [x, y] = P(TWP[0] - 0.4 + k * 0.6, TWP[1] - 0.1 + k * 0.25, LO - 2); g += `<path d="M${x - 6} ${y} L${x + 6} ${y}" stroke="#E4EEDC" stroke-width="1.3" opacity="0.7"/>`; }
  for (let u = 0.4; u < PX; u += 0.9 + rnd() * 0.6) { if (u > 7.6 && u < 9.2) continue; const [x, y] = P(u, CW + 0.15, LO); g += `<ellipse cx="${x}" cy="${y}" rx="${9 + rnd() * 6}" ry="5" fill="${RED.base}"/><ellipse cx="${x - 2}" cy="${y - 2}" rx="${6 + rnd() * 4}" ry="3" fill="${RED.ledge}"/>`; }
  // vorne über allem: Torpfosten der Stufe, Felsbrücke
  // Tor der Stufe: steht auf ihrer Kante und wird mit Ivy sortiert (Andre, 21. Dezember 2026: vorher vorn über allem, Ivy stand
  // immer dahinter); Grundfläche an der verschobenen Stelle
  let front = '';
  for (const [u, bar] of [[7.8, false], [9.0, true]]) F.putAbs(u - lo + 0.12, CW - lo + 0.12, line(P(u, CW, LO), P(u, CW, LO + 100), C.ochre, 4)
    + (bar ? line(P(7.8, CW, LO + 96), P(9.0, CW, LO + 96), C.ochre, 3) + line(P(7.8, CW, LO + 70), P(9.0, CW, LO + 92), C.ochre, 2) : ''), { foot: { c: [+(u - lo).toFixed(2), +(CW - lo).toFixed(2)], r: 0.1 } });
  const BX = [9.6, 10.8];
  // Felsbrücke: läuft auf der Stufe flach aus (Andre: das untere Ende stand vorher über dem Boden), Fuß mit ein paar Steinen
  const BE = CW + 1.0;
  const rbridge = poly([P(BX[1], -0.2, H), P(BX[1], BE, LO), P(BX[1], CW, LO), P(BX[1], 1.6, H - 50), P(BX[1], -0.2, H - 30)], RED.alt) +
    poly([P(BX[0], -0.2, H), P(BX[1], -0.2, H), P(BX[1], BE, LO), P(BX[0], BE, LO)], '#E0B488') + line(P(BX[0], -0.2, H), P(BX[0], BE, LO), RED.ledge, 2) +
    [[BX[0] - 0.25, BE - 0.2, 7], [BX[1] + 0.3, BE - 0.5, 9], [BX[1] + 0.1, BE + 0.15, 6]].map(([tx, ty, r]) => { const [x, y] = P(tx, ty, LO); return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="${RED.base}"/><ellipse cx="${x - 1.5}" cy="${y - 1.5}" rx="${r * 0.65}" ry="${r * 0.35}" fill="${RED.ledge}"/>`; }).join('');
  const R0 = HUB[1] + HUB[2] + 0.1;
  let later = poly([P(UP[0] - 0.1, R0, 0), P(UP[1] + 0.1, R0, 0), P(UP[1] + 0.1, 12, 50), P(UP[0] - 0.1, 12, 50)], '#9A6E3E') + poly([P(UP[0], R0, 2), P(UP[1], R0, 2), P(UP[1], 12, 52), P(UP[0], 12, 52)], '#B9874F');
  for (let v = R0 + 0.4; v < 12; v += 0.5) later += line(P(UP[0], v, 2 + (v - R0) * 6.5), P(UP[1], v, 2 + (v - R0) * 6.5), '#9A6E3E', 1.2);
  const rope = (a, b, z) => line(P(...a, 0), P(...a, z + 6), C.steelD, 3) + line(P(...b, 0), P(...b, z + 6), C.steelD, 3) + `<path d="M${P(...a, z)[0]} ${P(...a, z)[1]} Q${(P(...a, z)[0] + P(...b, z)[0]) / 2} ${(P(...a, z)[1] + P(...b, z)[1]) / 2 + 8} ${P(...b, z)[0]} ${P(...b, z)[1]}" stroke="${C.coral}" stroke-width="3" fill="none"/>`;
  void later;   // Holzrampe zur Brücke über ③ entfällt: ③ ist jetzt die Grube vorn rechts (Andre, 19. Dezember 2026)
  void rbridge;   // Felsbrücke entfällt (Andre, 21. Dezember 2026: ohne Aufgabe, Ivy stand immer dahinter)
  // vorn und rechts: Boden über dem Rand der Grube (der Boden der Grube liegt BD tiefer und rutscht im Bild nach unten)
  front += poly([P(B2, B1, 0), P(FG[0], B1, 0), P(FG[0], B3, 0), P(B2, B3, 0)], SAND[1]);   // ohne Flecken: der Streifen ist schmal, sie ragten in die Farnschlucht (Andre)
  for (let v = B1 + 0.4; v < B3; v += 0.8 + rnd() * 0.5) { const [x, y] = P(B2 + 0.12, v, 0); front += `<ellipse cx="${x}" cy="${y}" rx="${7 + rnd() * 4}" ry="4" fill="${RED.base}"/><ellipse cx="${x - 2}" cy="${y - 1.5}" rx="${5 + rnd() * 3}" ry="2.4" fill="${RED.ledge}"/>`; }
  // ⑤ vorn und rechts: Boden über dem Rand der Farnschlucht (deckt den verschobenen Boden ab), Steine und Farne am Rand,
  // (Nebel entfernt, Andre: lag über allem)
  { const [x0, y0, x1, y1] = FG, X = XE2 + 4;
    front += poly([P(x1, y0), P(X, y0), P(X, 14), P(x0 - 0.1, 14), P(x0 - 0.1, y1), P(x1, y1)], SAND[1]) + patches(x1 + 0.2, X, y0, 14, 0, 14, SAND) + patches(x0, X, y1 + 0.2, 14, 0, 14, SAND) + patches(x1 + 0.3, X, y0, 14, 0, 8, GRASS) + patches(x0, X, y1 + 0.4, 14, 0, 6, GRASS);
    for (let u = x0 + 0.1; u < x1; u += 0.7 + rnd() * 0.5) { const [x, y] = P(u, y1 + 0.1, 0); front += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(7 + rnd() * 4).toFixed(1)}" ry="4" fill="${WET.base}"/><ellipse cx="${(x - 2).toFixed(1)}" cy="${(y - 1.5).toFixed(1)}" rx="${(5 + rnd() * 3).toFixed(1)}" ry="2.4" fill="${MOSS[Math.abs(u * 7 | 0) % 4]}"/>`; }
    for (let v = y0 + 0.2; v < y1; v += 0.7 + rnd() * 0.5) { const [x, y] = P(x1 + 0.1, v, 0); front += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(7 + rnd() * 4).toFixed(1)}" ry="4" fill="${WET.base}"/><ellipse cx="${(x - 2).toFixed(1)}" cy="${(y - 1.5).toFixed(1)}" rx="${(5 + rnd() * 3).toFixed(1)}" ry="2.4" fill="${MOSS[Math.abs(v * 7 | 0) % 4]}"/>`; }
    for (let i = 0; i < 9; i++) { const [x, y] = P(x0 + 0.6 + rnd() * (x1 - x0 - 1), y1 + 0.35 + rnd() * 0.3, 0); front += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${fern(0.9 + rnd() * 0.3)}</g>`; }
    for (let i = 0; i < 6; i++) { const [x, y] = P(x1 + 0.35 + rnd() * 0.3, y0 + 1 + rnd() * (y1 - y0 - 1.5), 0); front += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${fern(0.9 + rnd() * 0.3)}</g>`; }
  }
  // ⑤ Beobachtungshütte am Rand (hinten offen zum Weg; Seitenwände, vorn eine halbhohe Brüstung mit breitem Fenster, Dach mit Moos),
  // Tor daneben über dem Absatz, Geländer am übrigen Rand
  // Alles im Innenraum (F, sortiert mit Ivy). Tiefe = Mitte der Grundfläche, darum kleine Grundflächen an der passenden Ecke
  // (Andre: Ivy stand vor der Hütte): linke Wand hinten, rechte Wand in Stücken, Brüstung und Dach vorn rechts
  { const [x0, y0, x1] = FG, W = FH[1] - FH[0], ZR = 96, wood = ['#A88458', '#8C6440', '#6F4E31'];
    const plank = (a, b, z0, z1, n) => { let o = ''; for (let k = 1; k < n; k++) { const t = k / n; o += line(P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0), P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z1), '#6F4E31', 1); } return o; };
    F.putAbs(FH[0] + 0.1, y0 - 0.15, box(FH[0], TY[1], 0.12, y0 - TY[1] - 0.12, 0, ZR - 8, wood[0], wood[1], '#9A7450') + plank([FH[0] + 0.12, TY[1]], [FH[0] + 0.12, y0 - 0.12], 0, ZR - 8, 5), { foot: [FH[0] - 0.05, TY[1], FH[0] + 0.15, TY[1] + 0.15] });
    { const n = 4, L = y0 - 0.12 - TY[1];
      for (let k = 0; k < n; k++) { const v0 = TY[1] + L * k / n, v1 = TY[1] + L * (k + 1) / n;
        F.putAbs(FH[1] + 0.05, v1, box(FH[1] - 0.12, v0, 0.12, v1 - v0, 0, ZR - 8, wood[0], wood[1], '#9A7450') + plank([FH[1], v0], [FH[1], v1], 0, ZR - 8, 2), { foot: [FH[1] - 0.12, v0, FH[1], v1] }); } }
    let fr = box(FH[0], y0 - 0.14, W, 0.14, 0, 36, wood[0], wood[1], wood[2]) + plank([FH[0], y0], [FH[1], y0], 0, 36, 7) + box(FH[0] - 0.05, y0 - 0.2, W + 0.1, 0.24, 36, 5, '#B8946A', '#9A7450', wood[2]);
    for (const u of [FH[0], FH[0] + W / 2 - 0.07, FH[1] - 0.14]) fr += box(u, y0 - 0.14, 0.14, 0.14, 41, ZR - 49, wood[0], wood[1], wood[2]);
    fr += box(FH[0], y0 - 0.14, W, 0.14, ZR - 18, 10, wood[0], wood[1], wood[2]);
    // Dach: flach, fällt nach vorn, steht etwas über; Rindenschindeln mit Moos
    const r0 = FH[0] - 0.25, r1 = FH[1] + 0.12, rb = TY[1] - 0.2, rf = y0 + 0.3, zb = ZR + 16, zf = ZR - 4;
    fr += poly([P(r0, rb, zb), P(r1, rb, zb), P(r1, rf, zf), P(r0, rf, zf)], '#6E5A44') + poly([P(r0, rf, zf), P(r1, rf, zf), P(r1, rf, zf - 5), P(r0, rf, zf - 5)], '#4E3E30') + poly([P(r1, rb, zb), P(r1, rf, zf), P(r1, rf, zf - 5), P(r1, rb, zb - 5)], '#5A4836');
    for (let k = 1; k < 5; k++) { const t = k / 5; fr += line(P(r0, rb + (rf - rb) * t, zb + (zf - zb) * t), P(r1, rb + (rf - rb) * t, zb + (zf - zb) * t), '#5A4836', 1.4); }
    for (let i = 0; i < 9; i++) { const u = r0 + 0.3 + rnd() * (r1 - r0 - 0.6), t = rnd(); const [x, y] = P(u, rb + (rf - rb) * t, zb + (zf - zb) * t); fr += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(5 + rnd() * 7).toFixed(1)}" ry="${(2.5 + rnd() * 2).toFixed(1)}" fill="${MOSS[i % 4]}"/>`; }
    F.putAbs(FH[1] + 0.3, y0 + 0.4, fr, { foot: [FH[1] - 0.3, y0 - 0.16, FH[1] + 0.02, y0 + 0.02] });
    // Tor: zwei Pfosten und Querbalken über dem Absatz (offen)
    F.putAbs(FL[1] + 0.1, y0 + 0.1, line(P(FL[0], y0, 0), P(FL[0], y0, 100), wood[1], 5) + line(P(FL[1], y0, 0), P(FL[1], y0, 100), wood[1], 5) + line(P(FL[0], y0, 96), P(FL[1], y0, 96), wood[1], 4) + line(P(FL[0], y0, 88), P(FL[1], y0, 88), wood[0], 2), { foot: null });
    // Geländer: Pfosten mit zwei Latten (zwischen Hütte und Tor, rechts vom Tor)
    const rail = (a, b) => line(P(a, y0 - 0.08, 0), P(a, y0 - 0.08, 36), wood[2], 4) + line(P(b, y0 - 0.08, 0), P(b, y0 - 0.08, 36), wood[2], 4) + line(P(a, y0 - 0.08, 34), P(b, y0 - 0.08, 34), wood[1], 3) + line(P(a, y0 - 0.08, 18), P(b, y0 - 0.08, 18), wood[1], 2.4);
    for (const [s, e] of [[FH[1] + 0.05, FL[0] - 0.05], [FL[1] + 0.05, x1 - 0.1]]) { if (e - s < 0.4) continue; const n = Math.max(1, Math.round((e - s) / 1.6)); for (let k = 0; k < n; k++) { const a = s + (e - s) * k / n, b = s + (e - s) * (k + 1) / n; F.putAbs(b + 0.1, y0 + 0.05, rail(a, b), { foot: [a, y0 - 0.15, b, y0] }); } } }
  // Ende des Querwegs: Seil quer hinter der Holo-Tafel (Schlucht B geht später weiter zum Endling)
  B.putAbs(PE + 0.2, TY[1] + 0.2, rope([PE, TY[0] - 0.1], [PE, TY[1] + 0.1], 30), { foot: [PE - 0.15, TY[0] - 0.2, PE + 0.15, TY[1] + 0.2] });
  // Tor am Fuß der Rampe (zwei Pfosten, Querbalken oben; offen, Ivy und Hilde gehen hindurch)
  B.putAbs(RA[0] + 0.15, RA[3] + 0.1, line(P(RA[0], RA[2], 0), P(RA[0], RA[2], 104), C.ochre, 5) + line(P(RA[0], RA[3], 0), P(RA[0], RA[3], 104), C.ochre, 5) + line(P(RA[0], RA[2], 100), P(RA[0], RA[3], 100), C.ochre, 4) + line(P(RA[0], RA[2], 92), P(RA[0], RA[3], 92), C.ochre, 2), { foot: null });
  { const posts = []; for (let u = B0 + 0.1; u <= B2 - 0.3; u += 2.2) posts.push([u, B1 - 0.12]);
    for (let i = 0; i + 1 < posts.length; i++) { const a = posts[i], b = posts[i + 1]; F.putAbs(b[0] + 0.1, b[1] + 0.1, rope(a, b, 26), { foot: [a[0], a[1] - 0.1, b[0], b[1] + 0.1] }); }
    const side = [[B0 - 0.12, B1 - 0.12], [B0 - 0.12, B1 + 2.3], [B0 - 0.12, B1 + 4.5]];
    for (let i = 0; i + 1 < side.length; i++) { const a = side[i], b = side[i + 1]; F.putAbs(b[0] + 0.1, b[1] + 0.1, rope(a, b, 26), { foot: [a[0] - 0.1, a[1], a[0] + 0.1, b[1]] }); } }

  // Gehege ①: Hochebene (verschoben) + Rampe + begehbarer Teil; drei Ausbaustufen zur Seite (nicht nach hinten)
  const penPoly = (XR) => [[-h, PB - h], [PX - h, PB - h], [RE, PB], [RE, WB + 0.4], [XR, WB + 0.4], [XR, -1.2], [16.4, -1.2], [RE, RY], [PX - h, RY - h], [PX - h, -h], [-h, -h]];
  const SP = [QE, 31, 33.4].map(penPoly);
  // Lieblingsplätze vorne: Kante der Hochebene, am Weg, an der Tränke (Andre: auch mit wenigen Tieren sichtbar)
  const favs = [[2.6, -0.9], [5.4, -0.8], [8.2, -1.0], [12.2, -0.9]].map(([x, y]) => [x - h, y - h]).concat([[19.8, -2.8], [22.4, -3.2], [24.0, -1.7], [26.8, -3.3], [21.2, -6.4]]).map((q) => q.map((v) => +v.toFixed(2)));
  // Paradiessittich (Andre, 22. Dezember 2026: im großen offenen Gehege bei den Kängurus, die Termitenwiese war zu voll):
  // Sitzplätze oben auf den Termitenhügeln (Spitze, bei den großen auch der Höcker daneben) und auf dem Fels der Hochebene;
  // er fliegt hinauf (RefugeScene mode 'perch'). Hochebene um h verschoben, begehbarer Teil unverschoben
  const perches = [];
  for (const [x, y, k, top] of PK_MOUNDS) { const [px, py] = top ? P(x - h, y - h) : P(x, y);
    perches.push({ sp: 'parakeet', x: +(px - 2 * k).toFixed(1), y: +(py + 0.5).toFixed(1), z: +(51 * k).toFixed(1) });
    if (k > 1.1) perches.push({ sp: 'parakeet', x: +(px + 14 * k).toFixed(1), y: +(py + 0.6).toFixed(1), z: +(22 * k).toFixed(1) }); }
  { const [px, py] = P(12.4 - h, -3.6 - h); perches.push({ sp: 'parakeet', x: +(px - 3).toFixed(1), y: +(py + 0.5).toFixed(1), z: 18 }); }
  const pens = [{ id: 'outback', sp: ['kangaroo', 'parakeet', 'thunderbird'], polys: SP, poly: SP[0], layer: 0, water: { e: [WT[0], WT[1], WT[2] * 0.85, WT[3] * 0.85] }, favs, feed: [21.0, -3.0, '-y'], perches }];   // feed: Hilde füttert am Weg (kein Tor)
  // ③ Billabong: Boden der Grube (um bd verschoben) und die Uferböschung links als Rampe hinunter (Ivy und Hilde dürfen hinein,
  // wie in den begehbaren Teil); Wasser = das Becken in der Mitte des Bachs (dort treiben sie), Lieblingsplätze: Sandbank,
  // Schatten am Eukalyptus, am Stamm, vorn im Bett; Hilde füttert vorn im Bett mit Blick zur Felswand (die Krokodile kommen her)
  { const X0 = +(BB[0] + bd).toFixed(2), Y0 = +(BB[1] + bd).toFixed(2), X1 = BB[2] - 0.4, Y1 = 16.4, T = BB[1] + 4.5, Bt = +(BB[1] + 9 + bd).toFixed(2);
    const bp = [[X0, Y0], [X1, Y0], [X1, Y1], [+(BB[0] - 1.2 + bd + 0.2).toFixed(2), Y1], [BB[0] - 1.2, T], [BB[0], T], [X0, Bt]];
    pens.push({ id: 'billabong', sp: ['quinkana'], polys: [bp, bp, bp], poly: bp, layer: 0, water: { e: [+(25.3 + bd).toFixed(2), +(9.2 + bd).toFixed(2), 0.9, 1.4], wade: CL.map(([x, y], k) => [+(x + bd).toFixed(2), +(y + bd).toFixed(2), +(Math.max(0.3, CWD[k]) * 1.05).toFixed(2)]) },   // Bach: Mittellinie mit halber Breite (wie gezeichnet, arm 1.1)
      favs: [[30.1, 12.6], [23.8, 8.4], [28.6, 8.0], [24.4, 13.6]], feed: [22.2, 15.4, '+x'] }); }   // links vom Bach (der Bach teilt die Grube, die Böschung kommt links herunter)
  // ④ Felsplateau: Oberseite um ph verschoben, Rampe vom Tor (unverschoben am Fuß) bis zur Kante; Lieblingsplätze:
  // Sonnenstein, Platte an der Kante, hinten im Gras; Hilde füttert oben rechts neben der Rampe
  { const [x0, y0, x1, y1] = MP, [ra0, ra1, rb0, rb1] = RA, sh = (x, y) => [+(x - ph).toFixed(2), +(y - ph).toFixed(2)];
    // Plateau (verschoben), Absatz (verschoben, stößt an die Kante), Treppe (vom Fuß unverschoben bis oben verschoben)
    const mp = [sh(x0 + 0.3, y0 + 0.4), sh(x1 - 1.6, y0 + 0.4), sh(x1 - 1.6, y1 - 0.15), sh(LA - 0.1, y1 - 0.15), sh(LA - 0.1, rb1 - 0.1), sh(ra1, rb1 - 0.1), [ra0, rb1 - 0.1], [ra0, rb0 + 0.1], sh(ra1, rb0 + 0.1), sh(x0 + 0.3, y1 - 0.15)];
    pens.push({ id: 'monitors', sp: ['megalania'], polys: [mp, mp, mp], poly: mp, layer: 0,
      favs: [sh(38.8, -11.4), sh(41.6, -8.4), sh(39.0, -8.0), sh(36.2, -12.6)], feed: [...sh(39.4, -9.6), '-y'] }); }

  // ② Termitenwiese: Fläche der Stufe (um lo verschoben), dazu die Kerbe am Tor (vom Weg hinauf, unverschoben bis verschoben);
  // nicht unter den Brückenfuß. Gehege im Raum sortiert (room: true), weil die Stufe vor dem Weg liegt
  { const sh = (x, y) => [+(x - lo).toFixed(2), +(y - lo).toFixed(2)], Y0 = CW + 0.35;
    const tp = [sh(0.5, Y0), sh(7.9, Y0), [7.95, TWY - 0.1], [8.85, TWY - 0.1], sh(8.9, Y0), sh(9.3, Y0), sh(9.3, CW + 1.7), sh(11.2, CW + 1.7), sh(11.2, Y0), sh(13.5, Y0), sh(13.5, 13.6), sh(0.5, 13.6)];
    pens.push({ id: 'termites', sp: ['meiolania', 'echidna'], polys: [tp, tp, tp], poly: tp, layer: 0, room: true, water: { e: [...sh(TWP[0], TWP[1]), TWP[2] * 0.85, TWP[3] * 0.85] },
      favs: [sh(2.6, 8.9), sh(11.4, 10.0), sh(4.6, 11.0), sh(9.0, 7.2), sh(12.6, 6.4)], feed: [...sh(8.4, CW + 1.6), '+y'] }); }
  // ⑤ Farnschlucht: Boden um gd verschoben (nur der sichtbare Teil: vorn und rechts deckt der Rand ab), Absatz am Tor
  // (unverschoben) und Treppe (vom Absatz unverschoben bis unten verschoben). Lieblingsplätze: hohler Stamm (Versteck),
  // am Becken, am Felsen, Moos vorn; Hilde füttert am Fuß der Treppe
  { const sh = (x, y) => [+(x + gd).toFixed(2), +(y + gd).toFixed(2)], [x0, y0, x1, y1] = FG, fy = +(y0 + gd + 0.25).toFixed(2), fx = +(x0 + gd + 0.3).toFixed(2);
    const fp = [[FL[0], y0 - 0.05], [FL[1], y0 - 0.05], sh(FS, y0), [x1 - 0.4, fy], [x1 - 0.4, y1 - 0.3], [fx, y1 - 0.3], [fx, fy], [+(FS + 0.2).toFixed(2), fy], [FL[1], FB - 0.05], [FL[0], FB - 0.05]];
    pens.push({ id: 'ferns', sp: ['thylacine'], polys: [fp, fp, fp], poly: fp, layer: 0, water: { e: [...sh(FW[0], FW[1]), 0.85, 0.6] },
      favs: [sh(38.4, 3.9), sh(38.8, -0.4), sh(42.2, 2.9), sh(39.8, 5.2), sh(34.4, 3.4)], feed: [...sh(42.4, -0.3), '+y'] }); }

  // Pflanzen auf der Hochebene
  for (let i = 0; i < 26; i++) { const tx = 0.6 + rnd() * (PX - 1), ty = PB + 0.4 + rnd() * (-PB - 1.0), r = rnd(), fl = rnd() < 0.5; if (tx > BX[0] - 0.6 && tx < BX[1] + 0.6 && ty > -1.5) continue;
    if (r < 0.18) onTop(tx, ty, AU.gum(OV, 0.9 + rnd() * 0.3, rnd), fl, 0.35); else if (r < 0.26) onTop(tx, ty, AU.grasstree(OV, 1, rnd, rnd() < 0.5), fl, 0.3); else onTop(tx, ty, r < 0.55 ? AU.spinifex(OV, 0.9, rnd) : AU.tuft(OV, 1.1), fl); }
  for (const [x, y, k, top] of PK_MOUNDS) if (top) onTop(x, y, AU.mound(OV, k), false, 0.45 * k); else B.putT(x, y, AU.mound(OV, k), false, { foot: { c: [x, y], r: 0.45 * k } });
  onTop(12.4, -3.6, AU.rock(OV, 26, 18, rnd), false, 0.6);
  // Felsrücken: Eukalyptus und Grasbäume als Kulisse (Hintergrund)
  for (let i = 0; i < 40; i++) { const tx = -2 + rnd() * 36, ty = -17 + rnd() * 8.5, a = rnd(), b = rnd(), fl = rnd() < 0.5; if (ty > (tx < RE ? PB : WB) - 0.6) continue;
    B.putT(tx - RT / 32, ty - RT / 32, a < 0.45 ? AU.gum(OV, 0.9 + b * 0.3, rnd) : a < 0.7 ? AU.spinifex(OV, 1, rnd) : AU.grasstree(OV, 1, rnd, true), fl, { foot: null }); }
  // begehbarer Teil und Land rechts und vorn: Eukalyptus, Gras; Wege, Platz und Tränke bleiben frei
  for (let i = 0; i < 80; i++) { const tx = RE + 0.3 + rnd() * (XE - RE - 0.3), ty = WB + 0.4 + rnd() * (14 - WB - 0.4), r = rnd(), fl = rnd() < 0.5, k = 0.9 + rnd() * 0.3;
    if ((tx > UP[0] - 0.7 && tx < UP[1] + 0.7) || (ty > TY[0] - 0.7 && ty < TY[1] + 0.7 && tx < QE + 0.5) || Math.hypot(tx - HUB[0], ty - HUB[1]) < HUB[2] + 1 || (tx < RE + 2 && ty > RY && ty < CW + 0.5)
      || Math.hypot((tx - WT[0]) / 2.4, (ty - WT[1]) / 1.8) < 1 || (tx > 18.0 && ty > 2.6) ||  (tx > FG[0] - 0.7 && ty > FG[1] - 0.8) || Math.hypot(tx - QH[0], ty - QH[1]) < 1.3) continue;
    const inPen = ty < -1, S = inPen ? B : F, tall = r < 0.24;
    const svg = r < 0.17 ? AU.gum(OV, k, rnd) : r < 0.24 ? AU.grasstree(OV, 1, rnd, true) : r < 0.55 ? AU.spinifex(OV, 0.9, rnd) : AU.tuft(OV, 1.1);
    S.putT(tx, ty, svg, fl, tall ? { foot: { c: [tx, ty], r: 0.35 } } : { foot: null }); }
  for (let v = TY[1] + 0.5; v < RY + 1; v += 1.1) for (const tx of [UP[0] - 0.2, UP[1] + 0.2]) B.putT(tx, v, `<g transform="scale(0.3)">${warmRock(1)}</g>`, rnd() < 0.5, { foot: null });
  for (let u = UP[1] + 0.6; u < RA[0] - 0.4; u += 1.1) for (const ty of [TY[0] - 0.2, TY[1] + 0.2]) B.putT(u, ty, `<g transform="scale(0.3)">${warmRock(1)}</g>`, rnd() < 0.5, { foot: null });
  for (let i = 0; i < 14; i++) { const tx = 0.4 + rnd() * (PX - 0.8), ty = rnd() < 0.5 ? 0.3 : CW - 0.4, a = rnd(), fl = rnd() < 0.5; F.putT(tx, ty, a < 0.6 ? AU.tuft(OV, 0.9) : AU.rock(OV, 10 + rnd() * 6, 8, rnd), fl, { foot: null }); }
  // ② auf der Stufe (verschoben um lo, mit den Tieren und Ivy sortiert): Termitenhügel, Schattenbäume hinten an den Seiten,
  // Spinifex und Büschel; Tor, Brückenfuß, Tränke und die Mitte (Laufwege) bleiben frei
  const onStep = (tx, ty, svg, fl, r) => F.putT(tx - lo, ty - lo, svg, fl, r ? { foot: { c: [+(tx - lo).toFixed(2), +(ty - lo).toFixed(2)], r } } : { foot: null });
  for (const [x, y, k] of MOUNDS) onStep(x, y, AU.mound(OV, k), x > 7, 0.45 * k);
  onStep(0.9, 12.9, AU.gum(OV, 1.15, rnd), false, 0.35); onStep(13.2, 6.0, AU.gum(OV, 1.05, rnd), true, 0.35); onStep(9.4, 13.2, AU.grasstree(OV, 1, rnd, true), false, 0.3);
  onStep(5.2, 6.2, AU.rock(OV, 22, 14, rnd), false, 0.45); onStep(TWP[0] + 1.6, TWP[1] + 0.9, AU.reeds(0.9), false); onStep(TWP[0] - 1.4, TWP[1] - 0.4, AU.reeds(1), true);
  for (let i = 0; i < 40; i++) { const tx = 0.5 + rnd() * (PX - 1), ty = CW + 0.6 + rnd() * (13.5 - CW), r = rnd(), fl = rnd() < 0.5;
    if ((tx > 7.2 && tx < 11.4 && ty < CW + 1.8) || Math.hypot((tx - TWP[0]) / (TWP[2] + 0.7), (ty - TWP[1]) / (TWP[3] + 0.7)) < 1 || MOUNDS.some(([x, y, k]) => Math.hypot(tx - x, ty - y) < 0.9 * k + 0.3)) continue;
    onStep(tx, ty, r < 0.4 ? AU.spinifex(OV, 0.85, rnd) : AU.tuft(OV, 1.05), fl); }
  void FT; void up;
  // ③ in der Grube (an der um bd verschobenen Stelle, sortiert mit den Krokodilen): Eukalyptus aus der Tiefe, Stamm, Binsen am Altarm
  const inPit = (tx, ty, svg, fl, r) => B.putT(tx + bd, ty + bd, svg, fl, r ? { foot: { c: [tx + bd, ty + bd], r } } : { foot: null });
  inPit(30.2, 13.4, AU.gum(OV, 1.25, rnd), false, 0.4);   // rechts vorn: hohe Kronen ragen sonst übers Seil (Bilder der Grube liegen im Spiel darunter, Andre)   // nicht am Rand: Bilder der Grube liegen im Spiel unter dem Seil (Andre)
  inPit(30.0, 7.6, AU.gum(OV, 1.1, rnd), true, 0.35);   // weg vom Rand (unter dem Seil, Andre)
  inPit(21.4, 9.6, AU.deadLog(OV, 1.3), false, 0.5);
  inPit(29.4, 9.0, AU.rock(OV, 22, 14, rnd), false, 0.5);
  for (let k = 1; k < CL.length - 1; k++) for (const sd of [-1, 1]) { const [x, y] = CL[k], w = CWD[k] * 1.45 + 0.3; if (k === 4 && sd > 0) continue; inPit(x + sd * w * 0.7, y - sd * w * 0.5, AU.reeds(0.9 + (k % 3) * 0.2), k % 2 === 0); }
  for (let i = 0; i < 10; i++) inPit(B0 + 0.5 + rnd() * (B2 - B0 - 1), B1 + 0.4 + rnd() * 1.0, AU.tuft(OV, 1), rnd() < 0.5);
  inPit(21.4, 12.6, AU.rock(OV, 20, 12, rnd), true, 0.45); inPit(28.0, 14.2, AU.gum(OV, 1.0, rnd), false, 0.35);
  // Boden vorn über der Grube: ein paar Büschel und ein Eukalyptus rechts
  for (let i = 0; i < 16; i++) inPit(B0 + 0.5 + rnd() * (B2 - B0 - 3), 11.5 + rnd() * 4, rnd() < 0.7 ? AU.tuft(OV, 1.1) : AU.spinifex(OV, 0.8, rnd), rnd() < 0.5);
  // ④ auf dem Plateau (verschoben, sortiert mit dem Waran): ein Eukalyptus hinten, Spinifex, Büschel; rechts daneben Land
  const onPlat = (tx, ty, svg, fl, r) => B.putT(tx - ph, ty - ph, svg, fl, r ? { foot: { c: [tx - ph, ty - ph], r } } : { foot: null });
  onPlat(36.0, -14.0, AU.gum(OV, 1.2, rnd), false, 0.4); onPlat(43.0, -13.6, AU.grasstree(OV, 1, rnd, true), true, 0.3);
  for (let i = 0; i < 14; i++) { const tx = MP[0] + 0.5 + rnd() * (MP[2] - MP[0] - 1), ty = MP[1] + 0.4 + rnd() * 5.5; if (Math.hypot(tx - 38.8, ty + 11.4) < 2) continue; onPlat(tx, ty, rnd() < 0.5 ? AU.spinifex(OV, 0.9, rnd) : AU.tuft(OV, 1.1), rnd() < 0.5); }
  // ⑤ in der Farnschlucht (verschoben um gd, mit den Beutelwölfen sortiert): Baumfarne, ein dunkler Baum hinten rechts,
  // hohler Stamm (Versteck) und Felsen, dazu Farne; Treppe, Becken, Bach und die Wege der Tiere bleiben frei
  const inGorge = (tx, ty, svg, fl, r) => B.putT(tx + gd, ty + gd, svg, fl, r ? { foot: { c: [+(tx + gd).toFixed(2), +(ty + gd).toFixed(2)], r } } : { foot: null });
  const GV = { ...OV, leaf: ['#4E7A52', '#3E6646', '#5E8E5E'], trunk: ['#8A7A66', '#6E604E'], rock: ['#8A8272', '#9C9484', '#6E685C'] };
  inGorge(44.6, 1.6, AU.gum(GV, 1.35, rnd), true, 0.4);   // nicht am Rand: Bilder der Schlucht liegen im Spiel unter dem Geländer (Andre)
  for (const [x, y, k, fl] of [[34.5, 1.6, 1.15, false], [37.2, 6.6, 1.0, true], [44.4, 4.0, 1.2, true], [41.4, 7.6, 0.95, false], [40.6, 0.2, 0.85, true]]) inGorge(x, y, treeFern(k), fl, 0.3);
  inGorge(38.4, 3.2, AU.deadLog({ ...GV, trunk: ['#7A6A52', '#5E5040'] }, 1.5) + `<ellipse cx="-14" cy="-4" rx="5" ry="3.5" fill="#2A2018"/><ellipse cx="6" cy="-9" rx="9" ry="3" fill="${MOSS[0]}"/><ellipse cx="-8" cy="-5" rx="6" ry="2.4" fill="${MOSS[2]}"/>`, false, 0.5);
  inGorge(42.8, 2.0, AU.rock(GV, 26, 18, rnd) + `<ellipse cx="-4" cy="-15" rx="10" ry="3" fill="${MOSS[1]}"/>`, false, 0.55);
  inGorge(34.4, 5.0, AU.rock(GV, 16, 10, rnd), true, 0.35);
  for (let i = 0; i < 46; i++) { const tx = FG[0] + 0.4 + rnd() * (FG[2] - FG[0] - 0.8), ty = FG[1] + 0.4 + rnd() * (FG[3] - FG[1] - 1.2);
    if ((tx > FL[0] - 0.3 && tx < FS + 0.8 && ty < FB + 0.6) || Math.hypot((tx - FW[0]) / 1.6, (ty - FW[1]) / 1.2) < 1 || (tx > 35.4 && tx < 37.6 && ty > 0) || Math.hypot(tx - 38.4, ty - 3.2) < 1.2 || Math.hypot(tx - 42.8, ty - 2.0) < 0.9 || Math.hypot(tx - 39.6, ty - 4.6) < 1.1) continue;
    inGorge(tx, ty, fern(0.8 + rnd() * 0.4), rnd() < 0.5); }
  for (let i = 0; i < 12; i++) { const tx = RA[0] + 0.6 + rnd() * (XE2 - RA[0]), ty = TY[1] + 0.8 + rnd() * 6, r = rnd(); if ((tx < 36 && ty < -2) || (tx > FG[0] - 0.6 && ty > FG[1] - 0.8)) continue;
    F.putT(tx, ty, r < 0.3 ? AU.gum(OV, 1, rnd) : r < 0.65 ? AU.spinifex(OV, 0.9, rnd) : AU.tuft(OV, 1.1), rnd() < 0.5, r < 0.3 ? { foot: { c: [tx, ty], r: 0.35 } } : { foot: null }); }
  holo(F, MH[0], MH[1], 'megalania', 'x');
  holo(F, TQ[0], TQ[1], 'thylacine', 'x');   // Beutelwolf: rechts neben der Hütte, längs (Andre, 21. Dezember 2026); das Tor liegt weiter rechts
  holo(F, 5.6, 0.3, 'meiolania');
  holo(F, 7.8, 0.3, 'echidna');
  holo(F, 10.2, 0.3, 'parakeet');   // Paradiessittich: rechts neben dem Ameisenigel, vor der Hochebene (Kängurugehege ①)   // Ameisenigel: neben der Hornschildkröte, auch Termitenwiese ②   // Hornschildkröte: an der Schluchtwand gegenüber der Stufe   // Riesenwaran: am Ende des Querwegs vor der Rampe
  // Platz: Schattenbaum, Bank, Holo-Tafel
  F.putT(15.0, 3.7, AU.gum(OV, 1.25, rnd), false, { foot: { c: [15.0, 3.7], r: 0.4 } });   // vor dem Weg (Andre: stand am Weg, Ivy blieb zwischen Baum und Fels hängen)
  F.putAbs(20.6, 3.0, box(19.9, 1.4, 0.5, 1.6, 0, 14, '#B9874F', '#9A6E3E', '#7F5A32') + box(20.0, 1.5, 0.3, 1.4, 14, 6, '#57B3AE', C.teal, C.tealD), box2(19.9, 1.4, 20.4, 3.0));
  holo(F, 19.5, 0.6, 'kangaroo');
  holo(F, 19.0, 3.4, 'thunderbird', 'y');   // Donnervogel (Genyornis), Kängurugehege ①: der freigehaltene Platz am Weg
  holo(F, QH[0], QH[1], 'quinkana', 'x');   // Landkrokodil: neben dem Weg am Rand der Grube (nicht darauf)
  if (draw) {
    B.putT(7.0 - h, -0.7 - h, fig(KG.idle(0.2)), true, SKIP);
    B.putT(2.2 - h, -2.2 - h, fig(KG.sleep(0.3)), false, SKIP);
    B.putT(11.6 - h, -2.6 - h, fig(KG.browse(0.4)), false, SKIP);
    B.putT(17.6, -2.4, fig(KG.run(0.35)), true, SKIP);
    B.putT(22.4, -6.6, fig(KG.browse(0.2)), true, SKIP);
    B.putT(24.6, -2.6, fig(KG.drink(0.4)), true, SKIP);
    const QK = require('./quinkana.cjs');
    B.putT(28.6 + bd, 10.9 + bd, fig(QK.bask(0.3)), false, SKIP);
    B.putT(25.0 + bd, 9.4 + bd, fig(QK.float(0.5)), true, SKIP);
    const MG = require('./megalania.cjs');
    B.putT(38.8 - ph, -11.4 - ph, fig(MG.pant(0.3)), false, SKIP);
    B.putT(40.0 - ph, -8.1 - ph, fig(MG.lurk(0.5)), true, SKIP);
    const HT = require('./meiolania.cjs');
    F.putT(2.6 - lo + 1.4, 8.9 - lo + 0.3, fig(HT.idle(0.2)), false, SKIP);
    F.putT(TWP[0] + 1.3 - lo, TWP[1] - 0.6 - lo, fig(HT.drink(0.3)), false, SKIP);
    F.putT(10.6 - lo, 9.4 - lo, fig(HT.eat(0.5)), true, SKIP);
    const PK = require('./parakeet.cjs');
    for (const [i, [x, y, k, top]] of PK_MOUNDS.entries()) { const [tx, ty] = top ? [x - h, y - h] : [x, y], [px, py] = P(tx, ty);
      B.putAbs(tx + 0.02, ty + 0.02, `<g transform="translate(${(px - 2 * k).toFixed(1)} ${(py - 51 * k).toFixed(1)})${i % 2 ? ' scale(-1 1)' : ''}">${fig(i === 1 ? PK.call(0.3) : PK.idle(0.2 * i))}</g>`, SKIP); }
    B.putT(20.6, -3.6, fig(PK.eat(0.4)), false, SKIP);
    const TBF = require('./thunderbird.cjs');
    B.putT(16.4, -4.2, fig(TBF.peck(0.3)), false, SKIP);
    F.putT(39.6, -5.2, fig(girl()), false, SKIP);
    const TW = require('./thylacine.cjs');
    B.putT(38.6 + gd, 4.0 + gd, fig(TW.lie(0.3)), false, SKIP);
    B.putT(FW[0] + 1.1 + gd, FW[1] + 0.5 + gd, fig(TW.drink(0.4)), true, SKIP);
    B.putT(41.6 + gd, 5.4 + gd, fig(TW.sniff(0.2)), true, SKIP);
    F.putT(34.6, -3.3, fig(girl()), false, SKIP);
    F.putT(23.0, 4.0, fig(girl()), false, SKIP);
    F.putT(16.8, 2.4, fig(girl()), false, SKIP);
  }
  const hop = draw ? (() => { const [x, y] = P((BX[0] + BX[1]) / 2, 1.8, (H + LO) / 2 + 6); return `<g transform="translate(${x} ${y}) scale(-1 1)">${fig(KG.run(0.3))}</g>`; })() : '';
  const c = process.env.VIEW === 'termiten' ? P(7, 7) : process.env.VIEW === 'billabong' ? P(24, 8) : process.env.VIEW === 'waran' ? P(36, -6) : process.env.VIEW === 'rampe' ? P(35.5, -9) : process.env.VIEW === 'farn' ? P(39.5, 1) : P(15, 0);
  if (draw) finish('kaenguru-stueck', (process.env.VIEW === 'rampe' ? [c[0], c[1] - 40, 700, 394] : [c[0], c[1] - 40, 1760, 990]), SAND[1], g + B.svg() + F.svg() + front, 'Outback: Kängurustück (Schlucht A, Gehege oben, Platz, begehbarer Teil)');
  const hubPoly = Array.from({ length: 16 }, (_, i) => [HUB[0] + Math.cos(i / 16 * 6.283) * (HUB[2] - 0.2), HUB[1] + Math.sin(i / 16 * 6.283) * (HUB[2] - 0.2)].map((v) => +v.toFixed(2)));
  return { id: 'outback', sky: SAND[1], bg: g, jungle: B.items(), room: F.items(), front, pens,
    study: [...studyAt(19.5, 0.6, 'kangaroo', '-y', 0.85), ...studyAt(QH[0], QH[1], 'quinkana', '-y', 0.85), ...studyAt(MH[0], MH[1], 'megalania', '-y', 0.85), ...studyAt(5.6, 0.3, 'meiolania', '-y', 0.85), ...studyAt(7.8, 0.3, 'echidna', '-y', 0.85), ...studyAt(10.2, 0.3, 'parakeet', '-y', 0.85), ...studyAt(TQ[0], TQ[1], 'thylacine', '-y', 0.7)],
    // Laufen: Schlucht (vorn bis 2.95, sonst verdeckt die Stufe die Füße), Land rechts neben der Stufe (Andre: keine unnötigen Sperrflächen), Platz, Weg hinauf; im Gehege überall (pens)
    walk: { rects: [[0.3, 0.4, 15.8, 2.95], [13.8, 0.4, 15.8, 3.0], [14.1, 0.4, 18.6, 4.6], [15.6, 0.3, UP[0] + 0.3, 1.8], [UP[0] + 0.1, -1.5, UP[1] - 0.1, 0.6], [18.5, 2.8, BB[2] - 0.4, 4.7], [18.5, 2.8, BB[0] - 0.15, BB[1] + 4.6], [QE - 0.3, TY[0], PE - 0.2, TY[1]], [MH[0] - 1.3, MH[1] + 0.3, MH[0] + 1.3, TY[1]], [RA[0] - 0.7, RA[2], RA[0] + 0.3, TY[1]], [18.5, -1.2, BB[2] - 0.4, 2.9], [QE - 0.3, TY[1] - 0.05, FG[0] - 0.2, BB[1] - 0.2], [FH[0] + 0.2, TY[1] - 0.1, FH[1] - 0.2, FG[1] - 0.3], [FH[1] + 0.12, TY[1] - 0.1, FL[0], FG[1] - 0.2], [FL[0], TY[1] - 0.1, FL[1], FG[1]]], polys: [hubPoly], holes: [] },   // dazu: Weg am Rand von ③ und links hinunter zur Böschung
    doors: [{ id: 'valley', to: 'valley', zone: [0, DV[0], 0.6, DV[1]], spawn: [1.3, (DV[0] + DV[1]) / 2], gate: { plane: 'x', at: 0, u0: DV[0], u1: DV[1], h: 92, kind: 'glass' } }],
    start: [2.4, 2.1], bounds: { x: P(-1, 9)[0] - 60, y: P(0, -18)[1] - RT - 60, w: P(XE2, -9)[0] - P(-1, 9)[0] + 120, h: P(45, 13)[1] + 20 - (P(0, -18)[1] - RT - 60) } };
};

// sections: zuletzt die Aufzuchtstation (plan.md 7.0c) aus stil-tests/aufzucht.cjs
// Schilder über den Türen (Andre, 12. Dezember 2026: wie die Schneeflocke zum Schneegehege; man sieht, wohin es geht):
// dunkle Tafel in der Wand über dem Tor mit einem Symbol je Ziel. Die Schrift „Raum ▸“ zeichnet das Spiel darüber.
const SIGN_ICON = {
  workshop: (c) => `<path d="M-9 9 L3 -3" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/><path d="M2 -9 A6.5 6.5 0 1 0 9 -2 L5 -2 L2 -5 Z" fill="${c}"/>`,
  observe: (c) => `<ellipse cx="0" cy="4" rx="5.5" ry="4.6" fill="${c}"/>` + [[-7.5, -2.5], [-3, -7], [3, -7], [7.5, -2.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3" fill="${c}"/>`).join(''),
  valley: (c) => `<path d="M0 -10 L8 3 L3 3 L3 10 L-3 10 L-3 3 L-8 3 Z" fill="${c}"/>`,
  nursery: (c) => `<path d="M0 -10 C7 -10 8 3 7 5 C5.5 9.5 -5.5 9.5 -7 5 C-8 3 -7 -10 0 -10 Z" fill="${c}"/><circle cx="-2.4" cy="-3" r="1.5" fill="#2C3A44" opacity="0.25"/>`,
  snow: (c) => [0, 60, 120].map((a) => `<path d="M0 -10 L0 10 M-3 -7 L0 -4.5 L3 -7 M-3 7 L0 4.5 L3 7" transform="rotate(${a})" stroke="${c}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join(''),
  aukhall: (c) => `<path d="M-9 4 L-4 -9 L1 -3 L4 -7 L9 4 Z" fill="${c}"/><path d="M-10 7 Q-5 4 0 7 T10 7" stroke="#9ED8F5" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  aquarium: (c) => `<path d="M-9 0 C-5 -7 4 -7 7 0 C4 7 -5 7 -9 0 Z M6 0 L11 -5 L11 5 Z" fill="${c}"/><circle cx="-4" cy="-1" r="1.3" fill="#2C3A44"/>`,
  predators: (c) => [-5, 0, 5].map((x) => `<path d="M${x + 3} -9 Q${x} 0 ${x - 3} 9" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join(''),
  ledge: (c) => `<ellipse cx="0" cy="-3" rx="10" ry="5.5" fill="${c}"/><path d="M-5 2 L-3 6 M5 2 L3 6" stroke="${c}" stroke-width="1.4"/><rect x="-4.5" y="5.5" width="9" height="4" rx="1" fill="${c}"/>`,
  outback: (c) => `<circle cx="5" cy="-5" r="4.5" fill="${c}"/><path d="M-11 9 L-4 -1 L0 3 L4 -2 L11 9 Z" fill="${c}"/>`,
  cave: (c) => `<circle r="9.5" fill="none" stroke="${c}" stroke-width="1.8"/><ellipse rx="4" ry="9.5" fill="none" stroke="${c}" stroke-width="1.3"/><path d="M-9.5 0 L9.5 0 M-8 -5 L8 -5 M-8 5 L8 5" stroke="${c}" stroke-width="1.3"/>`,
};
const SIGN_TINT = { outback: '#E0A070', nursery: '#F4D9A0', snow: '#9ED8F5', aukhall: '#9ED8F5', workshop: C.ochre, predators: C.coral, valley: C.leafL, observe: C.leafL };
// Tafel in der Wandebene: plane 'x' (Wand bei x = at, u = ty) oder 'y' (Wand bei y = at, u = tx); um Mitte, z unten
function doorSign(plane, at, um, z, to) {
  const ic = SIGN_ICON[to];
  if (!ic) return '';
  const [cx, cy] = plane === 'y' ? P(um, at, z + 15) : P(at, um, z + 15);
  const m = plane === 'y' ? '0.894 0.447' : '0.894 -0.447';   // Leserichtung in der Wand
  return `<g transform="matrix(${m} 0 1 ${cx.toFixed(1)} ${cy.toFixed(1)})"><rect x="-17" y="-15" width="34" height="30" rx="3" fill="#2C3A44"/>`
    + `<rect x="-17" y="-15" width="34" height="4" rx="2" fill="${SIGN_TINT[to] || C.screen}"/><g transform="translate(0 2)">${ic('#FFF7EA')}</g></g>`;
}
function signDoors(list) {
  for (const s of list) for (const d of s.doors || []) {
    const G = d.gate;
    if (G) { const svg = doorSign(G.plane, G.at, (G.u0 + G.u1) / 2, G.h + 8, d.to); if (G.front) s.front = (s.front || '') + svg; else s.bg += svg; }
    else if (d.label && d.label.at[0] === 0) { s.bg += doorSign('x', 0, d.label.at[1], d.label.z + 4, d.to); d.label = { ...d.label, z: d.label.z + 44 }; }
  }
  return list;
}
module.exports = { caveScreen: (o) => { CAVE_SCREEN = o; filmClip = 0; hoehle(true); CAVE_SCREEN = null; }, sections: () => signDoors([hoehle(false), werkstatt(false), balkon(false), korridor(false), habitat(false), aquarium('C', false), schnee(false), raubtier('C', false), kaenguru(false), alkhalle(false, true, 'A'), require('./aufzucht.cjs').section()]), P, person, profEZ, qType,
  // Bausteine für eigene Entwurfs-Skripte (z. B. stil-tests/aufzucht.cjs)
  kit: { C, ROCK, P, poly, line, pts, box, isoCircle, strata, stalactites, stalagmite, roomShell, roomCut, scene, finish, holo, openShelf,
    tree, broad, shrub, bigFern, bigPlant, mossPatch, warmRock, fig, SKIP, DECAL, box2, setSeed: (s) => { seed = s; } } };
// node zuflucht-berg.cjs aquarium: nur die Aquarium-Entwürfe
if (require.main === module && process.argv[2] === 'aquarium') { for (const v of ['A', 'B', 'C']) aquarium(v); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'schnee') { schnee(); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'raubtier') { for (const v of ['A', 'B', 'C', 'D']) raubtier(v); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'outback') { for (const v of (process.argv[3] || 'A,B,C,D').split(',')) outback(v); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'schlucht') { schlucht(); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'kaenguru') { kaenguru(); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'alk') { alkhalle(); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'baer') { for (const v of (process.argv[3] || 'A,B,C').split(',')) alkhalle(true, true, v); console.log('ok'); }
else if (require.main === module && process.argv[2] === 'pika') { geroell(); console.log('ok'); }
else if (require.main === module) { hoehle(); werkstatt(); balkon(); korridor(); habitat(); console.log('ok'); }
