// Stil-Test: das Zentrum der Zuflucht (Gegenwart) als isometrische Szene.
// Hauptgebäude mit Glaskuppel und Funkmast, Ablegestelle (Aufzug der Arche), Hightech-Werkstatt mit Labor,
// Platz, Speichen-Wege, Ränder der Habitate. Drei Material-Varianten der Forschungsstation.
// Aufruf: node zuflucht.cjs  -> zuflucht-A.svg, zuflucht-B.svg, zuflucht-C.svg
const fs = require('fs');
const path = require('path');
const { DEFS, shadow, dodoFront, dodoBack, girl } = require('./chars.cjs');
const chars = require('./chars.cjs');

// ---- Iso-Grundlagen (64x32-Kacheln, z in Weltpixeln nach oben) ----
const P = (tx, ty, z = 0) => [(tx - ty) * 32, (tx + ty) * 16 - z];
const pts = (a) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const line = (a, b, col, w = 1, extra = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}"${extra}/>`;
const isoCircle = (cx, cy, r, z = 0, n = 32) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2; return P(cx + r * Math.cos(t), cy + r * Math.sin(t), z);
});

// Boden der Gegenwart: gleich in allen Varianten
const G = {
  grass: '#93B77A', grass2: '#8AAF71', grassD: '#7DA265', path: '#DDD3BF', pathD: '#C4B79E',
  plaza: '#E6DDCB', plazaD: '#D3C8B2', water: '#56B2A9', waterD: '#3A968F', foam: '#BFE3D6',
  leaf: '#4E8F5E', leafL: '#6AA873', leafD: '#3B7350', trunk: '#8C6440', trunkD: '#6F4E31',
  hedge: '#5E9A62', hedgeL: '#76B176', hedgeD: '#4A7F50', stone: '#B5AA95', stoneL: '#CFC6B3', stoneD: '#968B76',
  ink: '#2C3A44', cream: '#F7EEDC', coral: '#E9876D', coralD: '#C96B53', ochre: '#E8B84E', teal: '#3E9E9A', tealD: '#2E7C74',
  screen: '#8FE3DA', glow: '#C9F2EC',
};

// ---- Varianten der Station ----
const VARIANTS = {
  A: { name: 'Weiße Feldstation',
    wall: '#F1EADB', wallD: '#D6CBB5', roof: '#3E9E9A', roofD: '#2E7C74', roofTop: '#4FAAA5',
    base: '#B5AA95', baseD: '#968B76', trim: '#2C3A44', glass: '#8FD3CC', glassD: '#63B6B0', glassL: '#C4ECE6',
    accent: '#E9876D', accentD: '#C96B53', panel: '#3B4F63', panelL: '#5A7189', seam: '#E2D8C4', seamD: '#C6BAA2',
    pipe: '#C98A48', pipeD: '#A56E36', cladding: 'seams', windows: 'rect' },
  B: { name: 'Holz und Glas',
    wall: '#9A6A45', wallD: '#7A5236', roof: '#7FA86B', roofD: '#5F8A52', roofTop: '#8DB678',
    base: '#B5AA95', baseD: '#968B76', trim: '#3A2C24', glass: '#8FD3CC', glassD: '#63B6B0', glassL: '#C4ECE6',
    accent: '#E8B84E', accentD: '#C89436', panel: '#3B4F63', panelL: '#5A7189', seam: '#8A5D3B', seamD: '#6B462D',
    pipe: '#C98A48', pipeD: '#A56E36', cladding: 'boards', windows: 'tall', band: '#F1EADB', bandD: '#D6CBB5' },
  C: { name: 'Arche-Metall',
    wall: '#CCD6D8', wallD: '#A5B2B7', roof: '#5D6F7A', roofD: '#4A5A64', roofTop: '#6C7F8A',
    base: '#B5AA95', baseD: '#968B76', trim: '#2C3A44', glass: '#8FD3CC', glassD: '#63B6B0', glassL: '#C4ECE6',
    accent: '#E9876D', accentD: '#C96B53', panel: '#3B4F63', panelL: '#5A7189', seam: '#B9C5C9', seamD: '#93A1A6',
    pipe: '#C98A48', pipeD: '#A56E36', cladding: 'panels', windows: 'round' },
};

// ---- Bausteine ----
// Quader: Grundfläche [x0,x0+w] x [y0,y0+d], von z0 bis z0+h. Licht oben links: Deckel hell, linke Wand hell, rechte dunkel.
const box = (x0, y0, w, d, z0, h, top, left, right) =>
  poly([P(x0, y0 + d, z0), P(x0 + w, y0 + d, z0), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], left) +
  poly([P(x0 + w, y0 + d, z0), P(x0 + w, y0, z0), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h)], right) +
  (top ? poly([P(x0, y0, z0 + h), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], top) : '');
// Rechteck auf der linken (vorderen) Wand: u entlang x, z nach oben
const onL = (b, u0, u1, z0, z1) => [P(b.x + u0, b.y + b.d, z0), P(b.x + u1, b.y + b.d, z0), P(b.x + u1, b.y + b.d, z1), P(b.x + u0, b.y + b.d, z1)];
// Rechteck auf der rechten Wand: v von der vorderen Ecke nach hinten
const onR = (b, v0, v1, z0, z1) => [P(b.x + b.w, b.y + b.d - v0, z0), P(b.x + b.w, b.y + b.d - v1, z0), P(b.x + b.w, b.y + b.d - v1, z1), P(b.x + b.w, b.y + b.d - v0, z1)];
const ellOnL = (b, u, z, r, fill) => { const [x, y] = P(b.x + u, b.y + b.d, z); return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.72}" ry="${r}" transform="skewY(26.57) translate(0 0)" fill="${fill}"/>`; };

// Fenster je Variante
const windowL = (S, b, u, z, w = 0.7, h = 30) => {
  if (S.windows === 'round') {
    const [x, y] = P(b.x + u + w / 2, b.y + b.d, z + h / 2);
    return `<g transform="translate(${x} ${y}) matrix(1 0.5 0 1 0 0)"><circle r="${h * 0.48}" fill="${S.trim}"/><circle r="${h * 0.38}" fill="${S.glass}"/><path d="M${-h * 0.38} 0 A${h * 0.38} ${h * 0.38} 0 0 1 0 ${-h * 0.38} L0 0 Z" fill="${S.glassL}"/></g>`;
  }
  const hh = S.windows === 'tall' ? h * 1.35 : h;
  return poly(onL(b, u - 0.06, u + w + 0.06, z - 3, z + hh + 3), S.trim) + poly(onL(b, u, u + w, z, z + hh), S.glass) +
    poly(onL(b, u, u + w * 0.45, z + hh * 0.45, z + hh), S.glassL);
};
const windowR = (S, b, v, z, w = 0.7, h = 30) => {
  if (S.windows === 'round') {
    const [x, y] = P(b.x + b.w, b.y + b.d - v - w / 2, z + h / 2);
    return `<g transform="translate(${x} ${y}) matrix(1 -0.5 0 1 0 0)"><circle r="${h * 0.48}" fill="${S.trim}"/><circle r="${h * 0.38}" fill="${S.glassD}"/></g>`;
  }
  const hh = S.windows === 'tall' ? h * 1.35 : h;
  return poly(onR(b, v - 0.06, v + w + 0.06, z - 3, z + hh + 3), S.trim) + poly(onR(b, v, v + w, z, z + hh), S.glassD);
};

// Wandverkleidung: Fugen (A), Bretter (B), Paneele mit Nieten (C)
const cladding = (S, b, z0, z1) => {
  let o = '';
  if (S.cladding === 'seams') {
    for (let u = 1; u < b.w; u += 1) o += line(P(b.x + u, b.y + b.d, z0), P(b.x + u, b.y + b.d, z1), S.seam, 1.2);
    for (let v = 1; v < b.d; v += 1) o += line(P(b.x + b.w, b.y + b.d - v, z0), P(b.x + b.w, b.y + b.d - v, z1), S.seamD, 1.2);
  } else if (S.cladding === 'boards') {
    for (let z = z0 + 7; z < z1; z += 7) {
      o += line(P(b.x, b.y + b.d, z), P(b.x + b.w, b.y + b.d, z), S.seam, 1);
      o += line(P(b.x + b.w, b.y + b.d, z), P(b.x + b.w, b.y, z), S.seamD, 1);
    }
  } else {
    for (let u = 0.75; u < b.w; u += 0.75) o += line(P(b.x + u, b.y + b.d, z0), P(b.x + u, b.y + b.d, z1), S.seamD, 1);
    for (let v = 0.75; v < b.d; v += 0.75) o += line(P(b.x + b.w, b.y + b.d - v, z0), P(b.x + b.w, b.y + b.d - v, z1), '#8A989D', 1);
    const zm = (z0 + z1) / 2;
    o += line(P(b.x, b.y + b.d, zm), P(b.x + b.w, b.y + b.d, zm), S.seamD, 1);
    o += line(P(b.x + b.w, b.y + b.d, zm), P(b.x + b.w, b.y, zm), '#8A989D', 1);
  }
  return o;
};

// Gebäudekörper mit Natursteinsockel, Wand, Dachkante
const building = (S, b, h, opts = {}) => {
  const baseH = 10, roofH = 7;
  let o = '';
  o += `<g opacity="0.16">${poly([P(b.x + b.w, b.y + b.d), P(b.x + b.w + 1.2, b.y + b.d - 0.3), P(b.x + b.w + 1.2, b.y - 0.6), P(b.x + b.w, b.y)], G.ink)}</g>`;
  o += box(b.x, b.y, b.w, b.d, 0, baseH, null, S.base, S.baseD);
  // Steinfugen im Sockel
  for (let u = 0.4; u < b.w; u += 0.55) o += line(P(b.x + u, b.y + b.d, 2), P(b.x + u, b.y + b.d, baseH - 2), S.baseD, 0.8, ' opacity="0.6"');
  o += box(b.x, b.y, b.w, b.d, baseH, h - baseH, null, S.wall, S.wallD);
  o += cladding(S, b, baseH, h);
  if (S.band) { o += poly(onL(b, 0, b.w, h - 16, h), S.band) + poly(onR(b, 0, b.d, h - 16, h), S.bandD); }
  // Dach: flache Platte mit Überstand
  const e = 0.15;
  o += box(b.x - e, b.y - e, b.w + 2 * e, b.d + 2 * e, h, roofH, opts.roofTop || S.roofTop, S.roof, S.roofD);
  return o;
};

// Glaskuppel (Gewächshaus) aus flachen Facetten, nur sichtbare gezeichnet
const dome = (S, cx, cy, z, R, H) => {
  const NL = 14, NR = 4;
  const pt = (i, j) => { const t = (i / NL) * Math.PI * 2, a = (j / NR) * Math.PI / 2;
    return { p: P(cx + R * Math.cos(a) * Math.cos(t), cy + R * Math.cos(a) * Math.sin(t), z + H * Math.sin(a)),
      n: [Math.cos(a) * Math.cos(t), Math.cos(a) * Math.sin(t), Math.sin(a)] }; };
  const quads = [];
  for (let j = 0; j < NR; j++) for (let i = 0; i < NL; i++) {
    const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
    const a = q.map(v => v.p);
    let area = 0; for (let k = 0; k < a.length; k++) { const [x1, y1] = a[k], [x2, y2] = a[(k + 1) % a.length]; area += x1 * y2 - x2 * y1; }
    if (area >= 0) continue;
    const n = q.reduce((s, v) => [s[0] + v.n[0], s[1] + v.n[1], s[2] + v.n[2]], [0, 0, 0]);
    const lit = n[1] * 0.5 - n[0] * 0.25 + n[2] * 0.8;
    quads.push({ a, col: lit > 2.2 ? S.glassL : lit > 0.6 ? S.glass : S.glassD, depth: a[0][1] });
  }
  let o = `<g opacity="0.14">${poly(isoCircle(cx + 0.5, cy + 0.2, R, z), G.ink)}</g>`;
  // Pflanzen hinter dem Glas
  o += quads.map(q => poly(q.a, q.col, ` stroke="${S.trim}" stroke-width="1.6" stroke-linejoin="round"`)).join('');
  const [px, py] = P(cx, cy, z);
  o += `<g opacity="0.55"><circle cx="${px - 12}" cy="${py - 10}" r="9" fill="${G.leaf}"/><circle cx="${px + 8}" cy="${py - 14}" r="11" fill="${G.leaf}"/><circle cx="${px - 2}" cy="${py - 22}" r="8" fill="${G.leafL}"/></g>`;
  o += poly(isoCircle(cx, cy, R * 1.04, z), 'none', ` stroke="${S.trim}" stroke-width="3"`);
  return o;
};

// Funkmast als Gitterturm mit Schüssel und Licht
const mast = (S, tx, ty, z, h) => {
  const [x, y] = P(tx, ty, z);
  let o = `<path d="M${x - 7} ${y} L${x - 1.5} ${y - h} M${x + 7} ${y} L${x + 1.5} ${y - h}" stroke="${S.trim}" stroke-width="2.2"/>`;
  for (let k = 0; k < 6; k++) {
    const y1 = y - (k / 6) * h, y2 = y - ((k + 1) / 6) * h, w1 = 7 - (k / 6) * 5.5, w2 = 7 - ((k + 1) / 6) * 5.5;
    o += `<path d="M${x - w1} ${y1} L${x + w2} ${y2} M${x + w1} ${y1} L${x - w2} ${y2}" stroke="${S.trim}" stroke-width="1"/>`;
  }
  o += `<g transform="translate(${x + 4} ${y - h * 0.62}) rotate(-25)"><ellipse rx="5" ry="12" fill="${S.wallD}"/><ellipse cx="-1.5" rx="3.5" ry="10" fill="${S.wall}"/><line x1="0" y1="0" x2="10" y2="0" stroke="${S.trim}" stroke-width="1.4"/></g>`;
  o += `<circle cx="${x}" cy="${y - h - 3}" r="3.5" fill="${S.accent}"/><circle cx="${x}" cy="${y - h - 3}" r="7" fill="${S.accent}" opacity="0.25"/>`;
  return o;
};

// Solarpaneele auf einem Dach
const solar = (S, x0, y0, z, n) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = [P(x0 + i * 0.9, y0, z + 2), P(x0 + i * 0.9 + 0.75, y0, z + 2), P(x0 + i * 0.9 + 0.75, y0 + 1.2, z + 12), P(x0 + i * 0.9, y0 + 1.2, z + 12)];
    o += poly([P(x0 + i * 0.9, y0 + 1.2, z), P(x0 + i * 0.9 + 0.75, y0 + 1.2, z), a[2], a[3]], S.trim);
    o += poly(a, S.panel) + line(P(x0 + i * 0.9 + 0.375, y0, z + 2), P(x0 + i * 0.9 + 0.375, y0 + 1.2, z + 12), S.panelL, 0.8) +
      line(P(x0 + i * 0.9, y0 + 0.6, z + 7), P(x0 + i * 0.9 + 0.75, y0 + 0.6, z + 7), S.panelL, 0.8);
  }
  return o;
};

// Oberlichter (Sheddach) der Werkstatt
const sawtooth = (S, b, z, n) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const x = b.x + 0.4 + i * ((b.w - 0.8) / n), w = (b.w - 0.8) / n * 0.8;
    const y0 = b.y + 0.4, y1 = b.y + b.d - 0.4;
    // senkrechte Glasseite nach vorn links, schräges Blech nach hinten
    o += poly([P(x, y1, z), P(x + w, y1, z), P(x + w, y1, z + 14), P(x, y1, z + 14)], S.glass);
    o += poly([P(x + w, y1, z), P(x + w, y0, z), P(x + w, y0, z + 14), P(x + w, y1, z + 14)], S.roofD);
    o += poly([P(x, y0, z + 14), P(x + w, y0, z + 14), P(x + w, y1, z + 14), P(x, y1, z + 14)], S.roofTop);
    o += line(P(x, y1, z + 14), P(x + w, y1, z + 14), S.trim, 1.4);
  }
  return o;
};

// Lüfter auf dem Dach
const vent = (S, tx, ty, z) => box(tx, ty, 0.5, 0.5, z, 10, S.wallD, S.wall, S.wallD) + poly(isoCircle(tx + 0.25, ty + 0.25, 0.18, z + 10), S.trim);

// Baum (Laubbaum, kantig) und Busch
const tree = (s = 1) => `<g transform="scale(${s})">${shadow(30)}
  <path d="M-4 0 L-3 -38 L3 -38 L4 0 Z" fill="${G.trunk}"/><path d="M0 0 L0 -38 L3 -38 L4 0 Z" fill="${G.trunkD}"/>
  <path d="M-34 -48 L-22 -78 L0 -92 L24 -80 L34 -52 L22 -32 L-20 -30 Z" fill="${G.leaf}"/>
  <path d="M-34 -48 L-22 -78 L0 -92 L-4 -66 L-18 -50 Z" fill="${G.leafL}"/>
  <path d="M34 -52 L22 -32 L-2 -34 L12 -52 Z" fill="${G.leafD}"/></g>`;
const shrub = (s = 1) => `<g transform="scale(${s})">${shadow(18)}
  <path d="M-18 0 L-16 -14 L-4 -22 L10 -20 L18 -8 L16 0 Z" fill="${G.hedge}"/><path d="M-16 -14 L-4 -22 L-2 -12 L-12 -6 Z" fill="${G.hedgeL}"/></g>`;
const planter = (S, s = 1) => `<g transform="scale(${s})">${shadow(16)}
  <path d="M-12 0 L-14 -12 L14 -12 L12 0 Z" fill="${S.base}"/><path d="M2 0 L2 -12 L14 -12 L12 0 Z" fill="${S.baseD}"/>
  <circle cx="-6" cy="-18" r="8" fill="${G.leaf}"/><circle cx="6" cy="-20" r="9" fill="${G.leaf}"/><circle cx="-3" cy="-24" r="6" fill="${G.leafL}"/>
  <circle cx="8" cy="-24" r="2.2" fill="${G.coral}"/><circle cx="-8" cy="-17" r="2.2" fill="${G.ochre}"/></g>`;
const bench = (S) => `${shadow(18)}<path d="M-16 -8 L4 2 L16 -4 L-4 -14 Z" fill="${S.pipe}"/><path d="M-16 -8 L4 2 L4 5 L-16 -5 Z" fill="${S.pipeD}"/>
  <path d="M-14 -5 L-14 0 M2 3 L2 8 M14 -2 L14 2" stroke="${S.trim}" stroke-width="2"/>`;
const crate = (S, s = 1) => `<g transform="scale(${s})">${shadow(16)}
  ${box(-0.25, -0.25, 0.5, 0.5, 0, 18, S.accent, S.accent, S.accentD).replace(/^/, '')}
  ${line(P(-0.25, 0.25, 9), P(0.25, 0.25, 9), S.accentD, 1.2)}</g>`;
const lamp = (S) => `<line x1="0" y1="0" x2="0" y2="-38" stroke="${S.trim}" stroke-width="2.4"/><rect x="-5" y="-46" width="10" height="9" fill="${S.trim}"/><rect x="-3.5" y="-44.5" width="7" height="6" fill="${G.glow}"/>`;

// Forscher im Kittel: der Junge aus chars.cjs, Hemd und Hose als weißer Kittel
const KITTEL = '#FBF6EC', KITTELD = '#E3D9C6';
const scientist = (hair = '#6B4A32', hairD = '#553A26', skin) => {
  let s = chars.boy ? chars.boy() : '';
  const CC = chars.C;
  const rep = (a, b) => { s = s.split(`fill="${a}"`).join(`fill="${b}"`); };
  rep(CC.teal, KITTEL); rep(CC.tealD, KITTELD); rep(CC.ochre, KITTEL); rep(CC.ochreD, KITTELD);
  rep(CC.shorts, KITTEL); rep(CC.shortsL, KITTELD); rep(CC.coralD, '#3B4F63'); rep(CC.coral, '#5A7189');
  rep(CC.hair, hair); rep(CC.hairD, hairD);
  if (skin) { rep(CC.skin, skin[0]); rep(CC.skinD, skin[1]); }
  // Klemmbrett in der Hand
  s += `<g transform="translate(14 -44) rotate(12)"><rect x="-1" y="-1" width="11" height="14" fill="#8C6440"/><rect x="0.5" y="1" width="8" height="10.5" fill="${G.cream}"/><path d="M2 4 L7 4 M2 6.5 L7 6.5 M2 9 L5.5 9" stroke="#7D8FA3" stroke-width="0.9"/></g>`;
  return s;
};

// ---- Szene ----
const scene = (key) => {
  const S = VARIANTS[key];
  let ground = '', objs = [];
  const put = (x, y, svg, flip = false) => objs.push({ x, y, svg, flip });
  const putT = (tx, ty, svg, flip) => { const [x, y] = P(tx, ty); put(x, y, svg, flip); };
  // für Zeichnungen in absoluten Koordinaten: nur nach Tiefe sortieren, nicht verschieben
  const putAbs = (x, y, svg) => put(x, y, `<g transform="translate(${-x} ${-y})">${svg}</g>`);

  // Wiese mit leichtem Schachbrett
  for (let tx = -16; tx <= 16; tx++) for (let ty = -16; ty <= 16; ty++) {
    const c = ((tx * 7 + ty * 13) % 5 === 0) ? G.grass2 : G.grass;
    ground += poly([P(tx, ty), P(tx + 1, ty), P(tx + 1, ty + 1), P(tx, ty + 1)], c, ` stroke="${c}" stroke-width="0.6"`);
  }
  // Bach unten links mit Brücke (Grenze eines Habitats)
  const brook = [];
  for (let i = 0; i <= 24; i++) { const tx = -16 + i; brook.push([tx, 12.5 + Math.sin(i * 0.5) * 0.8]); }
  const bandW = 0.9;
  ground += poly([...brook.map(([tx, ty]) => P(tx, ty - bandW - 0.25)), ...brook.slice().reverse().map(([tx, ty]) => P(tx, ty + bandW + 0.25))], G.foam);
  ground += poly([...brook.map(([tx, ty]) => P(tx, ty - bandW, -3)), ...brook.slice().reverse().map(([tx, ty]) => P(tx, ty + bandW, -3))], G.water);
  for (let i = 2; i < 22; i += 3) { const [x, y] = P(brook[i][0], brook[i][1], -3); ground += `<path d="M${x - 8} ${y} q4 -3 8 0 t8 0" stroke="${G.foam}" stroke-width="1.6" fill="none" opacity="0.7"/>`; }

  // Speichen-Wege und Rundweg
  const spoke = (ang, r0, r1, w = 0.9) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy * w, ny = dx * w;
    const a = [P(dx * r0 + nx, dy * r0 + ny), P(dx * r1 + nx, dy * r1 + ny), P(dx * r1 - nx, dy * r1 - ny), P(dx * r0 - nx, dy * r0 - ny)];
    return poly(a, G.path);
  };
  const ring = (r, w) => {
    const outer = isoCircle(0, 0, r + w, 0, 64), inner = isoCircle(0, 0, r - w, 0, 64);
    return `<path d="M${pts(outer).split(' ').join(' L')} Z M${pts(inner.reverse()).split(' ').join(' L')} Z" fill="${G.path}" fill-rule="evenodd"/>`;
  };
  ground += ring(11.5, 0.75);
  for (const a of [0, 45, 90, 168, 340]) ground += spoke(a * Math.PI / 180, 3, 11.5);
  // Platz in der Mitte mit Plattenmuster
  ground += poly(isoCircle(0, 0, 3.8, 0, 48), G.pathD) + poly(isoCircle(0, 0, 3.5, 0, 48), G.plaza);
  for (let t = -3; t <= 3; t++) {
    const h = Math.sqrt(Math.max(0, 3.5 * 3.5 - t * t));
    ground += line(P(t, -h), P(t, h), G.plazaD, 0.8) + line(P(-h, t), P(h, t), G.plazaD, 0.8);
  }
  ground += poly(isoCircle(0, 0, 1.1, 0, 32), G.pathD);

  // ---- Gebäude (Lage in Kacheln) ----
  // Hauptgebäude hinten in der Mitte
  const H = { x: -7.5, y: -7.5, w: 5, d: 5 };
  let hs = building(S, H, 132);
  // Eingang auf der vorderen linken Wand mit Vordach
  hs += poly(onL(H, 1.9, 3.1, 10, 74), S.trim) + poly(onL(H, 2.0, 3.0, 10, 70), S.glassD) + poly(onL(H, 2.5, 2.52, 10, 70), S.trim);
  hs += box(H.x + 1.7, H.y + H.d, 1.6, 0.7, 76, 5, S.accent, S.accent, S.accentD);
  for (const u of [0.45, 3.65]) hs += windowL(S, H, u, 36, 0.9, 30);
  for (const u of [0.45, 2.05, 3.65]) hs += windowL(S, H, u, 92, 0.9, 26);
  for (const v of [0.5, 2.0, 3.5]) { hs += windowR(S, H, v, 36, 0.9, 30); hs += windowR(S, H, v, 92, 0.9, 26); }
  // Schild über dem Eingang
  hs += poly(onL(H, 1.5, 3.5, 82, 88), S.trim);
  // Rankpflanze an der Ecke (rustikal)
  { const [x, y] = P(H.x + 0.2, H.y + H.d, 10);
    hs += `<path d="M${x + 4} ${y} L${x + 8} ${y - 40} L${x + 3} ${y - 70} L${x + 10} ${y - 100}" stroke="${G.leafD}" stroke-width="2" fill="none"/>`;
    for (let k = 0; k < 9; k++) hs += `<circle cx="${x + 3 + (k % 3) * 4}" cy="${y - 8 - k * 11}" r="${5 - (k % 2)}" fill="${k % 2 ? G.leafL : G.leaf}"/>`; }
  hs += vent(S, H.x + 0.3, H.y + 0.3, 139);
  hs += dome(S, H.x + 2.6, H.y + 2.6, 139, 1.8, 62);
  hs += mast(S, H.x + 4.4, H.y + 0.6, 139, 78);
  putAbs(...P(H.x + H.w, H.y + H.d), hs);

  // Werkstatt rechts: große Halle mit Rolltor, Sheddach, Solarpaneele
  const W = { x: 3, y: -9, w: 4.5, d: 5 };
  let ws = building(S, W, 104);
  // offenes Rolltor mit Blick hinein
  ws += poly(onL(W, 0.8, 3.4, 10, 80), S.trim) + poly(onL(W, 0.9, 3.3, 10, 76), '#34444F');
  ws += poly(onL(W, 0.9, 3.3, 66, 76), S.wallD) + line(P(W.x + 0.9, W.y + W.d, 70), P(W.x + 3.3, W.y + W.d, 70), S.trim, 0.8);
  // Werkbank mit Bildschirm und Roboterarm im Inneren
  ws += poly(onL(W, 1.2, 2.4, 10, 30), '#4A5A64') + poly(onL(W, 1.3, 1.9, 34, 50), G.screen) + poly(onL(W, 1.35, 1.6, 42, 48), G.glow);
  { const [x, y] = P(W.x + 2.9, W.y + W.d, 10);
    ws += `<path d="M${x} ${y} L${x} ${y - 22} L${x - 14} ${y - 44} L${x - 4} ${y - 54}" stroke="${S.accent}" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="${x}" cy="${y - 22}" r="4" fill="${S.accentD}"/><circle cx="${x - 14}" cy="${y - 44}" r="4" fill="${S.accentD}"/><circle cx="${x - 4}" cy="${y - 54}" r="3" fill="${G.glow}"/>`; }
  ws += poly(onL(W, 3.8, 5.6, 40, 70), S.trim) + poly(onL(W, 3.9, 5.5, 42, 68), S.glass) + poly(onL(W, 3.9, 4.6, 55, 68), S.glassL);
  for (const v of [0.6, 2.2, 3.8]) ws += windowR(S, W, v, 46, 0.9, 26);
  // Warnstreifen am Tor
  for (let k = 0; k < 6; k++) ws += poly(onL(W, 0.8 + k * 0.44, 1.0 + k * 0.44, 80, 86), k % 2 ? S.trim : G.ochre);
  ws += sawtooth(S, W, 111, 3);
  ws += solar(S, W.x + 3.4, W.y + 0.3, 111, 0);
  putAbs(...P(W.x + W.w, W.y + W.d), ws);

  // Labor vor der Werkstatt: viel Glas, Leuchten, Schüssel
  const L = { x: -1.5, y: -8, w: 4, d: 3.5 };
  let ls = building(S, L, 78, {});
  ls += poly(onL(L, 0.3, 3.7, 26, 66), S.trim) + poly(onL(L, 0.4, 3.6, 28, 64), S.glass);
  for (let u = 1.25; u < 3.6; u += 0.85) ls += poly(onL(L, u, u + 0.06, 28, 64), S.trim);
  ls += poly(onL(L, 0.4, 1.2, 46, 64), S.glassL);
  // Mikroskop und Kolben hinter dem Glas
  { const [x, y] = P(L.x + 2.2, L.y + L.d, 30);
    ls += `<rect x="${x - 20}" y="${y - 8}" width="50" height="6" fill="#4A5A64"/><path d="M${x - 10} ${y - 8} L${x - 10} ${y - 24} L${x - 4} ${y - 30}" stroke="${G.ink}" stroke-width="3" fill="none"/><circle cx="${x + 12}" cy="${y - 13}" r="5" fill="${G.coral}"/><rect x="${x + 10}" y="${y - 24}" width="4" height="8" fill="${G.coral}"/><circle cx="${x + 24}" cy="${y - 12}" r="4" fill="${G.ochre}"/>`; }
  for (const v of [0.4, 1.8]) ls += windowR(S, L, v, 34, 0.8, 26);
  ls += vent(S, L.x + 0.5, L.y + 0.6, 85) + vent(S, L.x + 1.3, L.y + 0.6, 85);
  ls += solar(S, L.x + 2.0, L.y + 0.4, 85, 2);
  putAbs(...P(L.x + L.w, L.y + L.d), ls);

  // Steg mit Rohren zwischen Labor und Werkstatt
  { const a = P(L.x + L.w, L.y + 1.2, 54), b = P(W.x, L.y + 1.2, 54);
    put(...P(W.x, L.y + 2.5), `<g transform="translate(${-P(W.x, L.y + 2.5)[0]} ${-P(W.x, L.y + 2.5)[1]})"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${S.pipeD}" stroke-width="9"/><line x1="${a[0]}" y1="${a[1] - 2}" x2="${b[0]}" y2="${b[1] - 2}" stroke="${S.pipe}" stroke-width="4"/></g>`); }

  // Ablegestelle links: runde Plattform, Markierungen, Seile zur Arche, Planungstisch, Transportkisten
  const A = { cx: -7.2, cy: 1.8 };
  let as = '';
  as += `<g opacity="0.10">${poly(isoCircle(A.cx + 1.4, A.cy - 1.5, 4.4, 0, 40), G.ink)}</g>`;   // Schatten der Arche
  as += poly(isoCircle(A.cx, A.cy, 2.9, 0, 40), S.baseD);
  as += poly(isoCircle(A.cx, A.cy, 2.9, 6, 40), S.base);
  as += poly(isoCircle(A.cx, A.cy, 2.55, 6, 40), '#CBC3B1');
  as += poly(isoCircle(A.cx, A.cy, 1.9, 6, 40), 'none', ` stroke="${G.ochre}" stroke-width="3" stroke-dasharray="10 8"`);
  as += poly(isoCircle(A.cx, A.cy, 0.9, 6, 24), S.accent);
  as += poly(isoCircle(A.cx, A.cy, 0.6, 6, 24), '#CBC3B1');
  for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4; const p = P(A.cx + 2.3 * Math.cos(t), A.cy + 2.3 * Math.sin(t), 6);
    as += `<rect x="${p[0] - 2.5}" y="${p[1] - 14}" width="5" height="14" fill="${S.trim}"/><circle cx="${p[0]}" cy="${p[1] - 15}" r="2.6" fill="${G.ochre}"/>`; }
  { const [ox, oy] = P(A.cx, A.cy + 2.9); put(ox, oy, `<g transform="translate(${-ox} ${-oy})">${as}</g>`); }
  // Seile nach oben (die Arche ankert darüber), laufen zusammen
  { const [ox, oy] = P(A.cx, A.cy - 2.9); const top = P(A.cx, A.cy, 640);
    let c = '';
    for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4; const p = P(A.cx + 2.3 * Math.cos(t), A.cy + 2.3 * Math.sin(t), 22);
      c += `<line x1="${p[0]}" y1="${p[1]}" x2="${top[0] + (p[0] - top[0]) * 0.35}" y2="${top[1]}" stroke="${G.ink}" stroke-width="1.8" opacity="0.8"/>`; }
    put(ox, oy, `<g transform="translate(${-ox} ${-oy})">${c}</g>`); }
  putT(A.cx + 3.4, A.cy + 1.6, crate(S, 1));
  putT(A.cx + 3.9, A.cy + 2.2, crate(S, 0.8));
  // Planungstisch mit Karte
  putT(A.cx + 2.6, A.cy - 2.4, `${shadow(20)}<path d="M-20 -22 L2 -11 L22 -21 L0 -32 Z" fill="${S.wall}"/><path d="M-20 -22 L2 -11 L2 -7 L-20 -18 Z" fill="${S.wallD}"/><path d="M2 -11 L22 -21 L22 -17 L2 -7 Z" fill="${S.wallD}"/><path d="M-12 -22 L1 -15.5 L13 -21.5 L0 -28 Z" fill="${G.screen}"/><path d="M-6 -22 L0 -19 L6 -22" stroke="${G.tealD}" stroke-width="1.2" fill="none"/><path d="M-16 -18 L-16 0 M18 -17 L18 -2 M2 -7 L2 4" stroke="${S.trim}" stroke-width="2.4"/>`);

  // Platz: Baum im Beet in der Mitte, Bänke, Laternen, Pflanzkübel
  putT(0, 0, tree(1.1));
  putT(-1.6, 1.6, bench(S));
  putT(1.8, -1.2, bench(S), true);
  putT(-3.2, 1.6, lamp(S)); putT(2.6, 2.6, lamp(S)); putT(1.2, -3.2, lamp(S));
  putT(H.x - 0.3, H.y + H.d + 0.6, planter(S)); putT(H.x + 4.3, H.y + H.d + 0.6, planter(S));
  putT(L.x - 0.4, L.y + L.d + 0.6, planter(S, 0.9));

  // Ränder der Habitate: Hecken, Bäume, Steine, Dodos hinter der Hecke
  for (const [tx, ty, s] of [[-12, 4, 1], [-11, 8, 0.9], [4, 12, 1.05], [12, 2, 0.95], [-4, 12, 1], [12, -6, 1], [-12, -4, 1], [-3, 6.5, 0.85], [9.5, -1.2, 0.9], [8.5, -12, 1], [-11, -11, 1]]) putT(tx, ty, tree(s));
  for (const [tx, ty] of [[-8, 6], [-5.5, 7.5], [7.5, 4.8], [5, 7.2], [-1.2, 8.6], [8.6, 0.8], [7.5, -5]]) putT(tx, ty, shrub(1));
  // niedrige Steinmauer als natürliche Grenze rechts unten
  for (let k = 0; k < 7; k++) putT(10.2 + k * 0.5, 1.4 - k * 0.5 + (k % 2) * 0.1, `${shadow(12)}<path d="M-12 0 L-10 -9 L-2 -13 L9 -11 L12 -3 L9 1 Z" fill="${G.stone}"/><path d="M-10 -9 L-2 -13 L9 -11 L2 -7 Z" fill="${G.stoneL}"/>`);
  putT(11.6, 3.4, `<g transform="scale(0.8)">${dodoFront()}</g>`);
  putT(13.4, 2.2, `<g transform="scale(0.8)">${dodoBack()}</g>`, true);

  // Figuren: Ivy auf dem Platz, Forscher mit Kittel und Klemmbrett
  putT(-1.4, 2.6, `<g transform="scale(0.8)">${girl()}</g>`);
  putT(1.2, 0.9, `<g transform="scale(0.8)">${scientist()}</g>`, true);
  putT(5.4, 3.2, `<g transform="scale(0.8)">${scientist('#C9C2B4', '#A8A092', ['#D8A27C', '#C08862'])}</g>`);
  putT(A.cx + 1.4, A.cy + 3.6, `<g transform="scale(0.8)">${scientist('#2C3A44', '#1E2A32', ['#B9805A', '#9E6A48'])}</g>`, true);

  objs.sort((a, b) => a.y - b.y);
  const objSvg = objs.map(o => `<g transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})${o.flip ? ' scale(-1 1)' : ''}">${o.svg}</g>`).join('\n');

  const cx = 0, cy = -60, VW = 1280, VH = 720;
  const label = `<g transform="translate(${cx - VW / 2 + 20} ${cy - VH / 2 + 20})"><rect x="0" y="0" width="${S.name.length * 9.5 + 50}" height="30" fill="${G.cream}"/><text x="12" y="21" font-family="Bahnschrift, Barlow, sans-serif" font-size="17" fill="${G.ink}">${key}: ${S.name}</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx - VW / 2} ${cy - VH / 2} ${VW} ${VH}" width="1600" height="900">
<defs>${DEFS}</defs>
<rect x="${cx - VW}" y="${cy - VH}" width="${VW * 2}" height="${VH * 2}" fill="${G.grassD}"/>
${ground}
${objSvg}
${label}
</svg>`;
};

if (require.main === module) {
  for (const k of Object.keys(VARIANTS)) fs.writeFileSync(path.join(__dirname, `zuflucht-${k}.svg`), scene(k));
  console.log('ok');
}
module.exports = { scene, VARIANTS };
