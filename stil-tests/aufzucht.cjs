// Entwürfe Aufzuchtstation (plan.md 7.0c, Andre 12. Dezember 2026): Raum der Zuflucht im Berg, in dem Junge aufwachsen.
// Vier Stufen je Junges (Ei, Baby, halbwüchsig, fast erwachsen), Brutkästen (warm und kalt für die Eiszeit), Boxen für die
// Babys, ein Auslauf, am Ende das Tor ins große Tal. Ausbaustufen: Brutkasten → mehr Plätze + Kälteinkubator → Auslauf.
//   A Brutlabor        heller Laborraum: Brutkästen an der Rückwand, Babyboxen in einer Reihe, Auslauf rechts vor dem Taltor
//   B Nestterrassen    warme Höhle: Felsstufen von hinten links nach vorn, oben Eier, Mitte Babys, unten Auslauf und Taltor
//   C Lichthof         Lichtschacht von oben auf eine Moosinsel in der Mitte, Brutkästen hinten, Schlafnischen in der Wand
//   D Wachstumsweg     langer Raum in vier Abschnitten nebeneinander, je Stufe einer, das Junge zieht weiter bis zum Taltor
// Aufruf: node aufzucht.cjs → aufzucht-A.svg … aufzucht-D.svg, dann node svg-png.cjs aufzucht-*.svg
const { kit } = require('./zuflucht-berg.cjs');
const { C, ROCK, P, poly, line, box, box2, isoCircle, strata, roomShell, roomCut, scene, finish, openShelf, tree, shrub, bigFern, bigPlant, stalagmite, fig, SKIP, setSeed } = kit;
const { girl, shadow } = require('./chars.cjs');
const DODO = require('./dodo.cjs'), MAM = require('./mammoth.cjs'), TORT = require('./tortoise.cjs'), LEM = require('./lemur.cjs');
const HIP = require('./hippo.cjs'), AUK = require('./auk.cjs'), PAR = require('./parrot.cjs'), W = require('./worker.cjs');

let seed = 5;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (v) => v.toFixed(1);
const at = (tx, ty, z, svg, flip = false) => { const [x, y] = P(tx, ty, z); return `<g transform="translate(${f(x)} ${f(y)})${flip ? ' scale(-1 1)' : ''}">${svg}</g>`; };
const q = (pt, u0, u1, z0, z1, col, ex = '') => poly([pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)], col, ex);
const W1 = { wood: '#C9A06A', woodD: '#A88050', woodDD: '#8A6640', straw: '#E2C57A', strawD: '#C9A85A', strawL: '#F0DB9A',
  blanket: ['#F2B8A6', '#E9876D'], blanket2: ['#BFE3DA', '#7FC4B8'], warmGlow: '#FFC870', cold: '#CFEFFA', coldD: '#8FC6D8', grass: '#86B272', grassD: '#6E9A5E', grassL: '#A3C98A' };

// ---- Tiere (Junge): vorhandene Figuren kleiner ----
const baby = {
  dodo: (p = 0.2, s = 0.42) => fig(DODO.idle(p), s),
  dodoEat: (p = 0.3, s = 0.42) => fig(DODO.eat(p), s),
  tort: (p = 0.2, s = 0.36) => fig(TORT.idle(p), s),
  lemur: (p = 0.2, s = 0.46) => fig(LEM.idle(p), s),
  lemurJoy: (p = 0.4, s = 0.46) => fig(LEM.joy(p), s),
  hippo: (p = 0.2, s = 0.36) => fig(HIP.idle(p), s),
  calf: (p = 0.2, s = 0.62) => fig(MAM.calfIdle(p), s),
  calfJoy: (p = 0.4, s = 0.62) => fig(MAM.calfJoy(p), s),
  auk: (p = 0.2, s = 0.5) => fig(AUK.idle(p), s),
  parrot: (p = 0.2, s = 0.5) => fig(PAR.idleGround(p), s),
};
// Ei: Farbe je Art (Dodo creme, Schildkröte weiß und rund, Alk grünlich mit Kritzeln, Papagei weiß)
const EGG = { dodo: ['#F2E8D2', '#D8CCB2', '#C9BC9C'], tort: ['#F7F4EC', '#DED8C8', null], auk: ['#DCE8D2', '#B9C9AE', '#4E5A4A'], parrot: ['#FBF8F0', '#E2DCCC', null] };
const egg = (k = 'dodo', s = 1, tilt = 0) => { const [c, d, sp] = EGG[k], ry = k === 'tort' ? 7.6 : 9.2;
  return `<g transform="rotate(${tilt}) scale(${s})"><ellipse cx="0" cy="${-ry}" rx="7" ry="${ry}" fill="${c}"/><path d="M-7 ${-ry + 1} C-7 2 7 2 7 ${-ry + 1} C5 ${-ry * 0.4} -5 ${-ry * 0.4} -7 ${-ry + 1} Z" fill="${d}" opacity="0.8"/>` +
    (sp ? (k === 'auk' ? `<path d="M-4 -12 L-1 -13 L1 -10 M2 -7 L4 -9 M-3 -6 L-1 -5" stroke="${sp}" stroke-width="1" fill="none"/>` : `<circle cx="-2" cy="-12" r="1.3" fill="${sp}"/><circle cx="3" cy="-7" r="1.1" fill="${sp}"/>`) : '') +
    `<ellipse cx="-2.5" cy="${-ry * 1.45}" rx="2" ry="1.2" fill="#FFFFFF" opacity="0.7"/></g>`; };
// Stroh-Nestmulde (flach)
const nest = (r = 18) => `<ellipse cx="0" cy="0" rx="${r}" ry="${r * 0.45}" fill="${W1.strawD}"/><ellipse cx="0" cy="-1.5" rx="${r * 0.75}" ry="${r * 0.3}" fill="${W1.straw}"/>` +
  Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, x = Math.cos(a) * r * 0.9, y = Math.sin(a) * r * 0.4; return `<path d="M${f(x - 3)} ${f(y)} L${f(x + 3)} ${f(y - 2)}" stroke="${W1.strawL}" stroke-width="1.4"/>`; }).join('');
// Decke (gefaltet) unter einem Baby
const blanket = (c = W1.blanket, w = 22) => `<path d="M${-w} 2 L${-w * 0.4} ${-w * 0.25} L${w} ${-w * 0.05} L${w * 0.4} ${w * 0.25} Z" fill="${c[0]}"/>` +
  `<path d="M${-w * 0.7} ${w * 0.1} L${-w * 0.1} ${-w * 0.15} M${-w * 0.2} ${w * 0.2} L${w * 0.4} ${-w * 0.05}" stroke="${c[1]}" stroke-width="2"/>`;
// Fläschchen, Ball, Bürste (klein, im Bild)
const bottle = () => `<rect x="-3" y="-14" width="6" height="12" rx="1.5" fill="#F4F8F8"/><rect x="-3" y="-8" width="6" height="6" rx="1" fill="#F4E3B4"/><path d="M-2 -14 L-1 -18 L1 -18 L2 -14 Z" fill="${C.coral}"/>`;
const ball = (c = C.coral) => `${shadow(7)}<circle cx="0" cy="-6" r="6" fill="${c}"/><path d="M-6 -6 Q0 -2 6 -6" stroke="#FFFFFF" stroke-width="1.6" fill="none"/><circle cx="-2" cy="-9" r="1.4" fill="#FFFFFF" opacity="0.6"/>`;
const logS = (s = 1) => `<g transform="scale(${s})">${shadow(30)}<path d="M-30 -4 L18 -16 L24 -6 L-24 6 Z" fill="${W1.woodD}"/><path d="M-30 -4 L18 -16 L20 -12 L-28 0 Z" fill="${W1.wood}"/><ellipse cx="21" cy="-11" rx="4" ry="5.5" fill="#E2C59A"/><ellipse cx="21" cy="-11" rx="2" ry="3" fill="${W1.woodD}"/></g>`;

// ---- Brutkasten: Stahlschrank mit Glashaube, Stroh, Eier; warm (orange Lampe) oder kalt (Eiszeit, blau, Raureif) ----
const incubator = (tx, ty, cold = false, eggs = [['dodo', 0.4, 0.5]], ex = {}) => {
  const w = ex.w || 1.3, d = 1.0, H = 28, G = 26;
  let o = shadow(46, 12).replace('<ellipse', `<ellipse transform="translate(${f(P(tx + w / 2, ty + d / 2)[0])} ${f(P(tx + w / 2, ty + d / 2)[1])})"`);
  o += box(tx, ty, w, d, 0, H, C.steelL, cold ? '#5E7C8C' : C.steel, cold ? '#4A6472' : C.steelD);
  const off = !!ex.off;   // off: Lampe aus (im Spiel macht das Junge das Licht passend an: warm, kalt, Nestkörbchen)
  // Anzeige vorn: Wachstumsbalken
  o += poly([P(tx + 0.15, ty + d, 9), P(tx + 0.75, ty + d, 9), P(tx + 0.75, ty + d, 20), P(tx + 0.15, ty + d, 20)], '#1E2A32');
  o += poly([P(tx + 0.2, ty + d, 12), P(tx + 0.2 + 0.5 * (ex.fill ?? 0.6), ty + d, 12), P(tx + 0.2 + 0.5 * (ex.fill ?? 0.6), ty + d, 16), P(tx + 0.2, ty + d, 16)], cold ? W1.cold : C.screen);
  o += `<circle cx="${f(P(tx + w - 0.25, ty + d, 15)[0])}" cy="${f(P(tx + w - 0.25, ty + d, 15)[1])}" r="2.4" fill="${off ? '#8A969C' : cold ? '#7FD0F0' : C.ochre}"/>`;
  // Innenraum: Stroh, Glut, Eier
  const g0 = [tx + 0.08, ty + 0.08], g1 = [tx + w - 0.08, ty + d - 0.08];
  o += poly([P(g0[0], g0[1], H), P(g1[0], g0[1], H), P(g1[0], g1[1], H), P(g0[0], g1[1], H)], cold ? '#E4F2F6' : W1.straw);
  o += poly([P(g0[0], g0[1], H), P(g1[0], g0[1], H), P(g1[0], g0[1], H + G), P(g0[0], g0[1], H + G)], C.glassL, ' fill-opacity="0.22"') +
    poly([P(g0[0], g0[1], H), P(g0[0], g1[1], H), P(g0[0], g1[1], H + G), P(g0[0], g0[1], H + G)], C.glassL, ' fill-opacity="0.18"');
  if (!off) { const [x, y] = P(tx + w / 2, ty + d / 2, H + 6); o += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="34" ry="16" fill="${cold ? '#BFEFFF' : W1.warmGlow}" opacity="${cold ? 0.35 : 0.45}"/>`; }
  for (const [k, u, v, tilt = 0] of eggs) o += at(tx + u * w, ty + v * d + 0.1, H, egg(k, 1.35, tilt));
  if (cold) for (let i = 0; i < 7; i++) { const [x, y] = P(tx + 0.15 + rnd() * (w - 0.3), ty + 0.15 + rnd() * 0.7, H + 4 + rnd() * 20); o += `<path d="M${f(x - 2.5)} ${f(y)} L${f(x + 2.5)} ${f(y)} M${f(x)} ${f(y - 2.5)} L${f(x)} ${f(y + 2.5)}" stroke="#FFFFFF" stroke-width="1" opacity="0.8"/>`; }
  // Haube vorn und rechts, oben Lampenleiste
  o += poly([P(g0[0], g1[1], H), P(g1[0], g1[1], H), P(g1[0], g1[1], H + G), P(g0[0], g1[1], H + G)], cold ? '#DFF6FF' : C.glassL, ` fill-opacity="${cold ? 0.4 : 0.2}"`) +
    poly([P(g1[0], g0[1], H), P(g1[0], g1[1], H), P(g1[0], g1[1], H + G), P(g1[0], g0[1], H + G)], cold ? '#DFF6FF' : C.glassL, ` fill-opacity="${cold ? 0.45 : 0.26}"`);
  o += poly([P(g0[0], g0[1], H + G), P(g1[0], g0[1], H + G), P(g1[0], g1[1], H + G), P(g0[0], g1[1], H + G)], C.glassL, ' fill-opacity="0.18"');
  for (const [a, b] of [[[g0[0], g1[1]], [g1[0], g1[1]]], [[g1[0], g0[1]], [g1[0], g1[1]]], [[g0[0], g0[1]], [g1[0], g0[1]]], [[g0[0], g0[1]], [g0[0], g1[1]]]]) o += line(P(...a, H + G), P(...b, H + G), C.metal, 2);
  for (const c of [[g0[0], g1[1]], [g1[0], g1[1]], [g1[0], g0[1]]]) o += line(P(...c, H), P(...c, H + G), C.metal, 2);
  o += box(tx + 0.3, ty + 0.35, w - 0.6, 0.3, H + G, 4, off ? '#C9D2D6' : cold ? '#9FE3FF' : '#FFD99A', C.metal, C.metalD);
  if (cold) o += poly([P(tx, ty + d, H), P(tx + w, ty + d, H), P(tx + w, ty + d, H - 5), P(tx, ty + d, H - 3)], '#FFFFFF', ' opacity="0.8"');
  return o;
};

// ---- Babybox: niedriger Holzkasten mit Stroh, Decke, Glas vorn und rechts ----
const nestBox = (x0, y0, w, d, inner = [], o2 = {}) => {
  const h = o2.h ?? 20, z = 6;
  let o = box(x0, y0, w, d, 0, z, W1.wood, W1.woodD, W1.woodDD);
  o += poly([P(x0, y0, z), P(x0 + w, y0, z), P(x0 + w, y0 + d, z), P(x0, y0 + d, z)], W1.straw);
  for (let i = 0; i < 14; i++) { const [x, y] = P(x0 + 0.1 + rnd() * (w - 0.2), y0 + 0.1 + rnd() * (d - 0.2), z); o += `<path d="M${f(x - 3)} ${f(y + 1)} L${f(x + 3)} ${f(y - 1)}" stroke="${i % 2 ? W1.strawL : W1.strawD}" stroke-width="1.4"/>`; }
  o += poly([P(x0, y0, z), P(x0 + w, y0, z), P(x0 + w, y0, z + h), P(x0, y0, z + h)], '#E9DFC9') + poly([P(x0, y0, z), P(x0, y0 + d, z), P(x0, y0 + d, z + h), P(x0, y0, z + h)], '#D8CCB2');
  for (const [tx, ty, svg, fl] of inner) o += at(tx, ty, z, svg, fl);
  if (!o2.open) o += poly([P(x0, y0 + d, z), P(x0 + w, y0 + d, z), P(x0 + w, y0 + d, z + h), P(x0, y0 + d, z + h)], C.glassL, ' fill-opacity="0.22"') +
    poly([P(x0 + w, y0, z), P(x0 + w, y0 + d, z), P(x0 + w, y0 + d, z + h), P(x0 + w, y0, z + h)], C.glassL, ' fill-opacity="0.28"');
  if (o2.open) o += box(x0, y0 + d - 0.12, w, 0.12, z, 5, W1.wood, W1.woodD, W1.woodDD) + box(x0 + w - 0.12, y0, 0.12, d, z, 5, W1.wood, W1.woodD, W1.woodDD);
  else {
    for (const [a, b] of [[[x0, y0 + d], [x0 + w, y0 + d]], [[x0 + w, y0], [x0 + w, y0 + d]], [[x0, y0], [x0 + w, y0]], [[x0, y0], [x0, y0 + d]]]) o += line(P(...a, z + h), P(...b, z + h), W1.woodD, 3);
    for (const c of [[x0, y0 + d], [x0 + w, y0 + d], [x0 + w, y0]]) o += line(P(...c, z), P(...c, z + h), W1.woodD, 3);
  }
  if (o2.tag) { const [x, y] = P(x0 + w * 0.5, y0 + d, z + h + 2); o += `<g transform="translate(${f(x)} ${f(y)})"><rect x="-9" y="-1" width="18" height="11" rx="2" fill="${C.cream}"/><text x="0" y="8" text-anchor="middle" font-family="Bahnschrift, sans-serif" font-size="8" fill="${C.ink}">${o2.tag}</text></g>`; }
  return o;
};

// ---- Wärmelampe von der Decke (Bild über den Tieren), Lichtfleck am Boden (in den Hintergrund) ----
const lampHang = (tx, ty, z, top) => { const [x, y] = P(tx, ty, z), [, yt] = P(tx, ty, top);
  return `<line x1="${f(x)}" y1="${f(yt)}" x2="${f(x)}" y2="${f(y - 8)}" stroke="${C.steelL}" stroke-width="2"/>` +
    `<path d="M${f(x - 9)} ${f(y)} L${f(x - 5)} ${f(y - 9)} L${f(x + 5)} ${f(y - 9)} L${f(x + 9)} ${f(y)} Z" fill="${C.steel}"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="9" ry="3" fill="${C.ochre}"/>` +
    `<polygon points="${f(x - 8)},${f(y)} ${f(x + 8)},${f(y)} ${f(x + 34)},${f(y + 70)} ${f(x - 34)},${f(y + 70)}" fill="${W1.warmGlow}" opacity="0.10"/>`; };
const glowSpot = (tx, ty, z = 0, r = 1.2, col = W1.warmGlow, op = 0.22) => poly(isoCircle(tx, ty, r, z, 20), col, ` opacity="${op}"`);

// ---- Holzzaun (Auslauf): Pfosten alle 0,5, zwei Latten ----
const fence = (a, b, h = 18) => { let o = ''; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.5));
  for (const z of [h * 0.45, h]) o += poly([P(...a, z - 3), P(...b, z - 3), P(...b, z), P(...a, z)], W1.wood);
  for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o += line(P(...p, 0), P(...p, h + 3), W1.woodD, 3); }
  return o; };
// Auslauf: Gras mit Büscheln (flach, Hintergrund)
const grassPatch = (x0, y0, x1, y1, z = 0) => { let o = poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], W1.grass);
  for (let i = 0; i < 40; i++) { const tx = x0 + 0.2 + rnd() * (x1 - x0 - 0.4), ty = y0 + 0.2 + rnd() * (y1 - y0 - 0.4); o += poly(isoCircle(tx, ty, 0.2 + rnd() * 0.35, z, 6), i % 2 ? W1.grassL : W1.grassD, ' opacity="0.7"'); }
  for (let i = 0; i < 24; i++) { const [x, y] = P(x0 + 0.2 + rnd() * (x1 - x0 - 0.4), y0 + 0.2 + rnd() * (y1 - y0 - 0.4), z); o += `<path d="M${f(x - 3)} ${f(y)} L${f(x - 1)} ${f(y - 7)} L${f(x)} ${f(y)} L${f(x + 2)} ${f(y - 6)} L${f(x + 3)} ${f(y)} Z" fill="${W1.grassD}"/>`; }
  return o; };

// ---- Tor ins große Tal in der Rückwand (Ebene y = 0): Tageslicht, Wiese, Bäume, Berge ----
const valleyGate = (pt, u0, u1, H = 150, spill = [0.9, 2.8]) => {
  const top = [pt(u0, 0), pt(u1, 0), pt(u1, H - 16), pt(u1 - 0.4, H), pt(u0 + 0.4, H), pt(u0, H - 16)];
  let o = poly(top, '#CFEADF');
  o += poly([pt(u0, 0), pt(u1, 0), pt(u1, 70), pt((u0 + u1) * 0.5 + 0.4, 96), pt(u0 + 0.6, 76), pt(u0, 82)], '#A9CBBE');
  o += poly([pt(u0, 0), pt(u1, 0), pt(u1, 44), pt(u1 - 0.8, 52), pt(u0 + 1.1, 40), pt(u0, 46)], '#86B272');
  for (const [u, s] of [[u0 + 0.5, 0.5], [u0 + 1.3, 0.38], [u1 - 0.6, 0.46]]) { const [x, y] = pt(u, 38); o += `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M-30 0 L0 -90 L30 0 Z" fill="#5E9A5E"/><path d="M0 -90 L30 0 L6 0 Z" fill="#4E8650"/></g>`; }
  o += poly([pt(u0, 0), pt(u1, 0), pt(u1, 22), pt(u0, 26)], '#9BC77E');
  o += poly(top, 'none', ` stroke="${C.steelL}" stroke-width="8" stroke-linejoin="round"`);
  o += line(pt(u0 + 0.3, H + 8), pt(u1 - 0.3, H + 8), C.mossL, 4);
  return o; };
// Lichtfleck vom Taltor auf dem Boden
const gateSpill = (u0, u1, depth = 2.6) => poly([P(u0, 0), P(u1, 0), P(u1 + 0.5, depth), P(u0 + 0.5, depth)], '#F4FBE8', ' opacity="0.22"');
// Tür zur Höhle in der linken Wand (Ebene x = 0), warmes Licht wie in der Alk-Halle
const caveDoor = (atL, a, b) => { const door = [atL(a - 0.2, 0), atL(b + 0.2, 0), atL(b + 0.2, 118), atL(b - 0.4, 130), atL(a + 0.4, 130), atL(a - 0.2, 118)];
  return poly(door, C.warmD) + q(atL, a, b, 0, 112, C.warm) + poly(door, 'none', ` stroke="${C.steelL}" stroke-width="7" stroke-linejoin="round"`) +
    poly([P(0, a), P(0, b), P(2.0, b + 0.5), P(2.0, a + 0.5)], C.warm, ' opacity="0.13"'); };
// Tafel mit den vier Stufen an der Wand: Ei → Fläschchen → Ball → Pfote (nur Bilder). axis 'x' = Rückwand, 'y' = linke Wand
const stageBoard = (pt, u0, z0, axis = 'x', w = 2.6) => {
  const u1 = u0 + w, z1 = z0 + 34, sh = axis === 'x' ? 0.5 : -0.5;
  let o = q(pt, u0, u1, z0, z1, C.cream) + poly([pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)], 'none', ` stroke="${C.steelL}" stroke-width="3"`);
  const icons = [egg('dodo', 1.1), `<g transform="translate(0 2)">${bottle()}</g>`, `<g transform="translate(0 2)"><circle cx="0" cy="-6" r="6.5" fill="${C.coral}"/><path d="M-6.5 -6 Q0 -2 6.5 -6" stroke="#FFFFFF" stroke-width="1.6" fill="none"/></g>`,
    `<g transform="translate(0 -6)"><ellipse cx="0" cy="2" rx="5" ry="4" fill="${C.ink}"/><circle cx="-5" cy="-4" r="2" fill="${C.ink}"/><circle cx="-1.6" cy="-6.6" r="2" fill="${C.ink}"/><circle cx="2" cy="-6.6" r="2" fill="${C.ink}"/><circle cx="5.2" cy="-4" r="2" fill="${C.ink}"/></g>`];
  icons.forEach((ic, i) => { const [x, y] = pt(u0 + w * (i + 0.5) / 4, z0 + 9); o += `<g transform="translate(${f(x)} ${f(y)}) matrix(1 ${sh} 0 1 0 0)">${ic}</g>`;
    if (i < 3) { const [ax, ay] = pt(u0 + w * (i + 1) / 4, z0 + 17); o += `<g transform="translate(${f(ax)} ${f(ay)}) matrix(1 ${sh} 0 1 0 0)"><path d="M-2 -3 L2 0 L-2 3" stroke="${C.tealD}" stroke-width="1.6" fill="none"/></g>`; } });
  return o; };
const people = {
  hilde: (p = 0.3) => fig(W.draw('keeper', 'bucketIdle', p)),
  ivy: () => fig(girl()),
  sci: () => fig(W.draw('tech', 'tablet', 0.3)),
};

// =====================================================================
// A Brutlabor
// =====================================================================
function variantA() {
  setSeed(201); seed = 201;
  const T = ROCK.cave, X = 14, Y = 10, WH = 200;
  const sh = roomShell(X, Y, WH, T, { band: 44 }), { atL, atR } = sh;
  let back = sh.s;
  // helle Verkleidung unten an den Wänden (Labor), Leiste
  back += q(atR, 0, X, 0, 92, '#E9E2D2') + q(atR, 0, X, 88, 92, C.teal) + q(atL, 0, Y, 0, 92, '#DDD5C3') + q(atL, 0, Y, 88, 92, C.teal);
  for (let u = 1; u < X; u += 1) back += line(atR(u, 0), atR(u, 88), '#D6CDB9', 1);
  for (let u = 1; u < Y; u += 1) back += line(atL(u, 0), atL(u, 88), '#C9C0AC', 1);
  // Boden: helle warme Fliesen
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], '#CDBF9F');
  for (let u = 1; u < X; u++) back += line(P(u, 0), P(u, Y), '#BDAE8C', 1);
  for (let v = 1; v < Y; v++) back += line(P(0, v), P(X, v), '#BDAE8C', 1);
  // Taltor rechts in der Rückwand, Auslauf davor
  const G0 = 9.6, G1 = 12.6;
  back += valleyGate(atR, G0, G1, 150);
  back += grassPatch(8.4, 0, X, 6.2) + gateSpill(G0, G1);
  back += caveDoor(atL, 6.8, 8.4);
  back += stageBoard(atR, 1.4, 110, 'x', 3.2);
  back += glowSpot(3.2, 4.4) + glowSpot(5.8, 4.4);
  const I = scene(), over = [];
  // Brutkästen an der Rückwand: drei warm, einer kalt (Eiszeit)
  I.putAbs(1.6, 1.1, incubator(0.3, 0.1, false, [['dodo', 0.3, 0.45, -8], ['dodo', 0.65, 0.55, 6]], { fill: 0.7 }));
  I.putAbs(3.1, 1.1, incubator(1.8, 0.1, false, [['tort', 0.25, 0.45], ['tort', 0.5, 0.6], ['tort', 0.75, 0.45]], { fill: 0.3 }));
  I.putAbs(4.6, 1.1, incubator(3.3, 0.1, false, [['parrot', 0.5, 0.5, 10]], { fill: 0.9 }));
  I.putAbs(6.4, 1.1, incubator(5.1, 0.1, true, [['auk', 0.5, 0.5, -6]], { fill: 0.5 }));
  // Regal an der linken Wand: Decken, Fläschchen, Futterdosen
  I.putAbs(0.9, 4.2, openShelf(0.05, 1.8, 0.8, 2.2, 80, [14, 40, 64], 'x', [[[0.1, 0.5, 12, W1.blanket[0], W1.blanket[1]], [0.75, 0.5, 12, W1.blanket2[0], W1.blanket2[1]]], [[0.2, 0.35, 14, '#F4F8F8', '#D6DEE0'], [0.55, 0.35, 14, '#F4F8F8', '#D6DEE0'], [0.9, 0.35, 14, '#F4E3B4', '#D9C48E']], [[0.3, 0.6, 10, C.ochre, C.ochreD]]]));
  // Babyboxen in einer Reihe
  I.putAbs(3.2, 5.2, nestBox(1.6, 3.8, 1.6, 1.4, [[2.2, 4.4, blanket(W1.blanket) + baby.dodo(0.2)], [2.8, 4.7, baby.dodo(0.6), true]]));
  I.putAbs(5.0, 5.2, nestBox(3.6, 3.8, 1.4, 1.4, [[4.2, 4.5, blanket(W1.blanket2) + baby.tort(0.2)], [4.6, 4.8, bottle()]]));
  I.putAbs(6.8, 5.2, nestBox(5.4, 3.8, 1.4, 1.4, [[6.1, 4.6, blanket(W1.blanket) + baby.lemur(0.2)]]));
  over.push(lampHang(2.4, 4.5, 120, WH), lampHang(4.3, 4.5, 120, WH), lampHang(6.1, 4.5, 120, WH));
  // Auslauf: Zaun links und vorn (Lücke als Tor), Baumstamm, Ball, Wassermulde; Mammutkalb, junges Flusspferd, junger Lemur
  I.putAbs(8.5, 6.2, fence([8.4, 0.2], [8.4, 6.2]), { foot: [8.3, 0, 8.5, 6.2] });
  I.putAbs(11.0, 6.25, fence([8.4, 6.2], [10.0, 6.2]) + fence([11.2, 6.2], [X, 6.2]), { foot: [8.4, 6.1, X, 6.3] });
  I.putT(10.4, 2.6, logS(1.1));
  back += poly(isoCircle(12.4, 4.6, 0.9, 0, 10), '#7FB8C8') + poly(isoCircle(12.4, 4.6, 0.7, 0, 10), '#A6D4DE');
  I.putT(11.2, 3.6, baby.calf(0.3), true, SKIP);
  I.putT(12.2, 4.3, baby.hippo(0.4), false, SKIP);
  I.putT(9.6, 4.6, ball());
  I.putT(10.0, 1.6, baby.lemurJoy(0.5), false, SKIP);
  // Hilde mit Eimer am Auslauf, Forscherin am Kälteinkubator, Ivy vor den Boxen
  I.putT(10.6, 7.0, people.hilde(0.3), true, SKIP);
  I.putT(6.2, 2.0, people.sci(), false, SKIP);
  I.putT(4.6, 7.2, people.ivy(), false, SKIP);
  I.putT(X - 0.8, Y - 0.8, bigPlant(1.0, C.steel, C.steelD));
  return { name: 'aufzucht-A', X, Y, WH, T, layers: back + I.svg() + over.join('') + roomCut(X, Y, WH, T),
    title: 'A Brutlabor: Brutkästen hinten, Babyboxen in der Reihe, Auslauf vor dem Taltor', c: [6.8, 5], vb: [1240, 698] };
}

// =====================================================================
// B Nestterrassen (warme Höhle)
// =====================================================================
function variantB() {
  setSeed(303); seed = 303;
  const T = ROCK.cave, X = 14, Y = 10, WH = 210;
  const sh = roomShell(X, Y, WH, T, { band: 40, moss: 0.2, stalactites: true }), { atL, atR } = sh;
  let back = sh.s;
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], T.floor);
  for (let i = 0; i < 40; i++) back += poly(isoCircle(rnd() * X, rnd() * Y, 0.3 + rnd() * 0.6, 0, 6), T.floorL, ' opacity="0.7"');
  // Taltor rechts hinten, davor Moos und Gras bis an die unterste Terrasse
  const G0 = 10.0, G1 = 13.0;
  back += valleyGate(atR, G0, G1, 160);
  back += grassPatch(7.0, 0, X, 5.4) + gateSpill(G0, G1, 3.2);
  back += caveDoor(atL, 7.4, 9.0);
  // Kältenische in der linken Wand (Eiszeit-Eier): Eis, blaues Licht
  back += poly([atL(1.0, 74), atL(2.6, 74), atL(2.6, 118), atL(2.2, 126), atL(1.4, 126), atL(1.0, 118)], '#2C3A44') +
    poly([atL(1.1, 74), atL(2.5, 74), atL(2.5, 116), atL(1.1, 116)], '#9FD8EE', ' opacity="0.35"');
  back += at(0, 1.8, 74, egg('auk', 1.1, -6)) + at(0, 2.1, 74, egg('auk', 1.0, 8));
  for (let i = 0; i < 6; i++) { const [x, y] = atL(1.1 + rnd() * 1.4, 126); back += `<polygon points="${f(x - 3)},${f(y)} ${f(x)},${f(y + 8 + rnd() * 8)} ${f(x + 3)},${f(y)}" fill="#E4F6FB"/>`; }
  back += stageBoard(atR, 1.0, 120, 'x', 3.0);
  const I = scene(), over = [];
  // Terrassen: oben (Eier), Mitte (Babys), unten Boden (Auslauf); Treppe vorn links
  const TER = [[0, 0, 6.6, 2.6, 52], [0, 2.6, 4.6, 2.2, 26]];
  const terr = (x0, y0, w, d, z) => box(x0, y0, w, d, 0, z, '#625C53', '#4E4A43', '#45413B') + poly([P(x0, y0, z), P(x0 + w, y0, z), P(x0 + w, y0 + d, z), P(x0, y0 + d, z)], W1.straw, ' opacity="0.55"') +
    poly([P(x0, y0 + d, z), P(x0 + w, y0 + d, z), P(x0 + w, y0 + d, z - 4), P(x0, y0 + d, z - 4)], '#8A8275');
  // oberste Terrasse mit Nestmulden, Eiern, Lampen
  let t1 = terr(...TER[0]);
  for (const [tx, ty, eggs] of [[1.2, 1.2, [['dodo', -8, -8], ['dodo', 7, 4]]], [3.0, 1.0, [['tort', -6, 0], ['tort', 4, -4], ['tort', 8, 3]]], [4.9, 1.3, [['parrot', 0, 0]]]]) {
    const [x, y] = P(tx, ty, 52); t1 += `<g transform="translate(${f(x)} ${f(y)})">${nest(22)}${eggs.map(([k, dx, dy]) => `<g transform="translate(${dx} ${dy})">${egg(k)}</g>`).join('')}</g>`;
    back += '';
  }
  t1 += at(5.8, 2.0, 52, baby.dodo(0.3), true);
  I.putAbs(6.6, 2.6, t1, { foot: [0, 0, 6.6, 2.6] });
  over.push(lampHang(1.2, 1.2, 140, WH), lampHang(3.0, 1.0, 140, WH), lampHang(4.9, 1.3, 140, WH));
  // mittlere Terrasse: Babys auf Decken, Fläschchen
  let t2 = terr(...TER[1]);
  t2 += at(1.0, 3.6, 26, nest(20) + blanket(W1.blanket) + baby.dodo(0.6)) + at(2.6, 3.8, 26, nest(20) + blanket(W1.blanket2) + baby.tort(0.3)) + at(3.9, 3.5, 26, baby.lemur(0.2), true) + at(3.4, 4.3, 26, bottle());
  I.putAbs(4.6, 4.8, t2, { foot: [0, 2.6, 4.6, 4.8] });
  // Stufen zwischen den Terrassen (vorn rechts an der mittleren, rechts an der oberen)
  for (let k = 0; k < 3; k++) I.putAbs(5.2 + k * 0.45, 2.9, box(4.6 + k * 0.45, 2.6, 0.45, 0.9, 0, 26 - k * 9 + 0, '#8A8275', '#6E685E', '#5A554D'), { foot: [4.6, 2.6, 6, 3.5] });
  for (let k = 0; k < 3; k++) I.putAbs(4.6, 5.2 + k * 0.45, box(3.4, 4.8 + k * 0.45, 1.2, 0.45, 0, 26 - (k + 1) * 8, '#8A8275', '#6E685E', '#5A554D'), { foot: [3.4, 4.8, 4.6, 6.2] });
  // Auslauf unten: Bachlauf aus dem Fels, Baumstamm, Farn; Kalb, Flusspferd, Lemur auf dem Stamm
  I.putAbs(9.6, 4.6, poly([P(7.6, 3.2), P(9.6, 3.0), P(9.8, 3.8), P(7.8, 4.2)], '#6FB6C8') + poly([P(7.8, 3.4), P(9.4, 3.2), P(9.5, 3.7), P(7.9, 3.9)], '#A6D4DE', ' opacity="0.7"'), { decal: true, foot: null });
  I.putT(11.6, 2.4, logS(1.1));
  I.putT(12.8, 4.6, bigFern(0.9)); I.putT(7.4, 0.8, bigFern(0.8));
  I.putT(10.0, 3.8, baby.calfJoy(0.4), true, SKIP);
  I.putT(8.6, 4.4, baby.hippo(0.3), false, SKIP);
  I.putT(12.4, 3.4, ball(C.ochre));
  // Fels-Findlinge als Rand des Auslaufs statt Zaun
  for (const [tx, ty, s] of [[7.2, 5.6, 1.0], [8.6, 5.8, 0.8], [11.4, 5.8, 0.9], [13.2, 5.6, 1.1]]) I.putT(tx, ty, `<g transform="scale(${s})">${shadow(22)}<path d="M-22 0 L-18 -14 L-4 -22 L12 -20 L22 -8 L20 0 Z" fill="#6E685E"/><path d="M-18 -14 L-4 -22 L12 -20 L4 -12 L-10 -10 Z" fill="#8A8275"/></g>`);
  I.putT(7.6, 7.2, people.hilde(0.3), true, SKIP);
  I.putT(5.6, 7.4, people.ivy(), false, SKIP);
  I.putT(1.6, 8.6, stalagmite(T, 1.0)); I.putT(X - 0.8, Y - 1.0, stalagmite(T, 0.8));
  back += glowSpot(1.2, 1.2, 52, 1.0) + glowSpot(3.0, 1.0, 52, 1.0) + glowSpot(4.9, 1.3, 52, 1.0);
  return { name: 'aufzucht-B', X, Y, WH, T, layers: back + I.svg() + over.join('') + roomCut(X, Y, WH, T),
    title: 'B Nestterrassen: oben Eier, Mitte Babys, unten der Auslauf, dann das Taltor', c: [6.8, 5], vb: [1240, 698] };
}

// =====================================================================
// C Lichthof (Lichtschacht auf eine Moosinsel)
// =====================================================================
function variantC() {
  setSeed(407); seed = 407;
  const T = ROCK.cave, X = 14, Y = 11, WH = 220;
  const sh = roomShell(X, Y, WH, T, { band: 46, moss: 0.25 }), { atL, atR } = sh;
  let back = sh.s;
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], '#C9BC9E');
  for (let u = 1; u < X; u++) back += line(P(u, 0), P(u, Y), '#B9AA88', 1);
  for (let v = 1; v < Y; v++) back += line(P(0, v), P(X, v), '#B9AA88', 1);
  const G0 = 10.4, G1 = 13.2;
  back += valleyGate(atR, G0, G1, 150) + gateSpill(G0, G1, 2.4);
  back += caveDoor(atL, 8.0, 9.6);
  // Schlafnischen in der linken Wand: zwei Reihen, Decken, Babys darin
  const niche = (u0, u1, z0, z1, inner) => poly([atL(u0, z0), atL(u1, z0), atL(u1, z1), atL(u0, z1)], '#2A2622') + poly([P(0.01, u0, z0), P(0.01, u1, z0), P(0.6, u1, z0), P(0.6, u0, z0)], W1.straw) +
    inner + poly([atL(u0 - 0.08, z0 - 6), atL(u1 + 0.08, z0 - 6), atL(u1 + 0.08, z0), atL(u0 - 0.08, z0)], W1.woodD) + poly([atL(u0, z0), atL(u1, z0), atL(u1, z1), atL(u0, z1)], '#FFC870', ' opacity="0.12"');
  back += niche(1.2, 2.6, 30, 62, at(0.3, 2.0, 30, blanket(W1.blanket) + baby.dodo(0.2), true)) + niche(3.0, 4.4, 30, 62, at(0.3, 3.8, 30, blanket(W1.blanket2) + baby.tort(0.3), true)) +
    niche(4.8, 6.2, 30, 62, at(0.3, 5.6, 30, blanket(W1.blanket) + baby.lemur(0.3), true));
  back += niche(1.2, 2.6, 78, 110, '') + niche(3.0, 4.4, 78, 110, at(0.3, 3.8, 78, blanket(W1.blanket2) + baby.parrot(0.3), true)) + niche(4.8, 6.2, 78, 110, '');
  back += stageBoard(atR, 1.0, 120, 'x', 3.0);
  // Lichtschacht: Loch in der Decke (oben im Bild), Lichtsäule, Lichtfleck
  const CX = 7.6, CY = 5.6, R = 2.2;
  const oct = (r, z) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * Math.PI * 2; return P(CX + Math.cos(a) * r, CY + Math.sin(a) * r, z); });
  back += poly(oct(R + 0.7, 0), '#F8EFD0', ' opacity="0.35"');
  const I = scene(), over = [];
  // Moosinsel: achteckiger Sockel, Moos, kleiner Baum, Baumstamm, Wasserschale
  let isl = '';
  const o8 = oct(R, 0), o8t = oct(R, 14);
  for (let i = 0; i < 8; i++) { const a = o8[i], b = o8[(i + 1) % 8], at2 = o8t[i], bt = o8t[(i + 1) % 8]; if (b[1] + a[1] > 2 * P(CX, CY)[1] - 10) isl += poly([a, b, bt, at2], i % 2 ? '#8A8275' : '#7A7366'); }
  isl += poly(o8t, W1.grass) + poly(oct(R - 0.3, 14), W1.grassL, ' opacity="0.4"');
  for (let i = 0; i < 18; i++) { const a = rnd() * Math.PI * 2, r = rnd() * (R - 0.4), [x, y] = P(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 14); isl += `<path d="M${f(x - 3)} ${f(y)} L${f(x - 1)} ${f(y - 7)} L${f(x)} ${f(y)} L${f(x + 2)} ${f(y - 6)} L${f(x + 3)} ${f(y)} Z" fill="${W1.grassD}"/>`; }
  isl += at(CX - 0.8, CY - 0.9, 14, tree(0.9, 1)) + at(CX + 0.9, CY - 0.2, 14, logS(0.8)) + at(CX + 0.5, CY + 1.0, 14, ball());
  isl += at(CX - 0.2, CY + 0.4, 14, baby.calf(0.3)) + at(CX + 1.2, CY + 0.9, 14, baby.hippo(0.5), true) + at(CX - 1.3, CY + 0.6, 14, baby.dodoEat(0.4), true);
  I.putAbs(CX + R, CY + R, isl, { foot: { c: [CX, CY], r: R } });
  // Lichtsäule über allem
  { const top = oct(R + 0.4, WH + 60), bot = oct(R + 0.7, 14); over.push(`<polygon points="${[top[3], top[4], top[5], top[6], top[7], top[0], bot[0], bot[7], bot[6], bot[5], bot[4], bot[3]].map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="#FFF6D8" opacity="0.16"/>`); }
  // Brutkästen an der Rückwand, einer kalt
  I.putAbs(2.0, 1.1, incubator(0.7, 0.1, false, [['dodo', 0.35, 0.5, -6], ['dodo', 0.7, 0.5, 8]], { fill: 0.6 }));
  I.putAbs(3.6, 1.1, incubator(2.3, 0.1, false, [['tort', 0.3, 0.5], ['tort', 0.7, 0.5]], { fill: 0.2 }));
  I.putAbs(5.2, 1.1, incubator(3.9, 0.1, true, [['auk', 0.5, 0.5, 6]], { fill: 0.8 }));
  I.putAbs(6.8, 1.1, incubator(5.5, 0.1, false, [['parrot', 0.5, 0.5]], { fill: 0.4 }));
  I.putT(4.2, 3.0, people.sci(), false, SKIP);
  I.putT(11.2, 8.4, people.hilde(0.3), true, SKIP);
  I.putT(5.0, 8.6, people.ivy(), false, SKIP);
  I.putT(X - 0.8, Y - 0.8, bigPlant(1.0, C.steel, C.steelD)); I.putT(X - 0.8, 3.4, bigPlant(0.9, C.steel, C.steelD));
  // Bank am Lichthof
  I.putAbs(9.6, 9.2, box(7.6, 8.6, 2.0, 0.6, 0, 12, C.steelL, C.steel, C.steelD) + box(7.7, 8.7, 1.8, 0.4, 12, 4, '#57B3AE', C.teal, C.tealD), { foot: [7.6, 8.6, 9.6, 9.2] });
  return { name: 'aufzucht-C', X, Y, WH, T, layers: back + I.svg() + over.join('') + roomCut(X, Y, WH, T),
    title: 'C Lichthof: Moosinsel unter dem Lichtschacht, Schlafnischen in der Wand, Brutkästen hinten', c: [6.8, 5.5], vb: [1280, 720] };
}

// =====================================================================
// D Wachstumsweg (vier Abschnitte nebeneinander)
// =====================================================================
function variantD() {
  setSeed(509); seed = 509;
  const T = ROCK.cave, X = 19, Y = 8.5, WH = 190, R = 4.6;   // R: Vorderkante der Abschnitte, davor der Gang
  const sh = roomShell(X, Y, WH, T, { band: 44 }), { atL, atR } = sh;
  let back = sh.s;
  back += q(atR, 0, X, 0, 84, '#E9E2D2') + q(atR, 0, X, 80, 84, C.teal) + q(atL, 0, Y, 0, 84, '#DDD5C3') + q(atL, 0, Y, 80, 84, C.teal);
  // Gang vorn: Stahlplatten
  back += poly([P(0, R), P(X, R), P(X, Y), P(0, Y)], '#B9B2A4');
  for (let u = 1; u < X; u++) back += line(P(u, R), P(u, Y), '#A8A092', 1);
  // vier Abschnitte, Boden je Stufe anders: Fliesen warm, Decken-Teppich, Sand/Kork, Gras
  const Z = [[0, 4.2, '#E6D3AE', 'Ei'], [4.2, 8.8, '#F2D6C8', 'Baby'], [8.8, 13.6, '#D8C9A6', 'halb'], [13.6, X, W1.grass, 'groß']];
  for (const [u0, u1, col] of Z) back += poly([P(u0, 0), P(u1, 0), P(u1, R), P(u0, R)], col);
  back += grassPatch(13.6, 0, X, R);
  for (let i = 0; i < 30; i++) back += poly(isoCircle(8.9 + rnd() * 4.6, 0.2 + rnd() * 4.2, 0.15 + rnd() * 0.3, 0, 6), '#C9B78E', ' opacity="0.7"');
  // Teppich im Baby-Abschnitt
  back += poly([P(4.8, 0.6), P(8.2, 0.6), P(8.2, 3.6), P(4.8, 3.6)], W1.blanket[0], ' opacity="0.8"');
  for (let u = 5.2; u < 8.2; u += 0.8) back += poly([P(u, 0.6), P(u + 0.3, 0.6), P(u + 0.3, 3.6), P(u, 3.6)], '#FFFFFF', ' opacity="0.25"');
  // Taltor am Ende (Rückwand ganz rechts)
  const G0 = 15.2, G1 = 18.2;
  back += valleyGate(atR, G0, G1, 150) + gateSpill(G0, G1, 2.6);
  back += caveDoor(atL, 5.6, 7.2);
  // Schilder über jedem Abschnitt (Bild der Stufe)
  const icon = [egg('dodo', 1.4), `<g transform="translate(0 3) scale(1.3)">${bottle()}</g>`, `<g transform="scale(1.3)"><circle cx="0" cy="-6" r="6.5" fill="${C.coral}"/><path d="M-6.5 -6 Q0 -2 6.5 -6" stroke="#FFFFFF" stroke-width="1.6" fill="none"/></g>`,
    `<g transform="translate(0 -8) scale(1.3)"><ellipse cx="0" cy="2" rx="5" ry="4" fill="${C.ink}"/><circle cx="-5" cy="-4" r="2" fill="${C.ink}"/><circle cx="-1.6" cy="-6.6" r="2" fill="${C.ink}"/><circle cx="2" cy="-6.6" r="2" fill="${C.ink}"/><circle cx="5.2" cy="-4" r="2" fill="${C.ink}"/></g>`];
  Z.forEach(([u0, u1], i) => { const m = i === 3 ? 14.4 : (u0 + u1) / 2; back += q(atR, m - 0.7, m + 0.7, 104, 134, C.cream) + poly([atR(m - 0.7, 104), atR(m + 0.7, 104), atR(m + 0.7, 134), atR(m - 0.7, 134)], 'none', ` stroke="${C.teal}" stroke-width="3"`);
    const [x, y] = atR(m, 112); back += `<g transform="translate(${f(x)} ${f(y)}) matrix(1 0.5 0 1 0 0)">${icon[i]}</g>`; });
  const I = scene(), over = [];
  // Trennwände aus Glas zwischen den Abschnitten (niedrig) und vorn mit Türchen
  const pane = (a, b, h = 34) => { let s = poly([P(...a, 0), P(...b, 0), P(...b, h), P(...a, h)], C.glassL, ' fill-opacity="0.25"');
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.2));
    for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line(P(...p, 0), P(...p, h), C.metal, 2); }
    return s + line(P(...a, h), P(...b, h), C.metalD, 3); };
  for (const [u0] of Z.slice(1)) I.putAbs(u0 + 0.05, R, pane([u0, 0.2], [u0, R - 1.2]) , { foot: [u0 - 0.05, 0, u0 + 0.05, R - 1.2] });
  // Durchgänge zwischen den Abschnitten (hinten offen ist Glas, vorn 1,2 frei: hier wandert das Junge weiter)
  for (const [u0, u1] of Z) I.putAbs(u1, R + 0.05, pane([u0 + (u0 ? 0 : 0), R], [u0 + 0.6, R]) + pane([u1 - 0.6, R], [u1, R]), { foot: [u0, R - 0.05, u1, R + 0.05] });
  // Abschnitt 1: Brutkästen (zwei warm, einer kalt) und Lampe
  I.putAbs(1.4, 1.1, incubator(0.1, 0.1, false, [['dodo', 0.35, 0.5, -6], ['dodo', 0.7, 0.5, 8]], { fill: 0.6 }));
  I.putAbs(2.8, 1.1, incubator(1.5, 0.1, false, [['tort', 0.3, 0.5], ['tort', 0.7, 0.5]], { fill: 0.3 }));
  I.putAbs(2.1, 3.0, incubator(0.8, 2.0, true, [['auk', 0.5, 0.5, 6]], { fill: 0.8 }));
  I.putT(3.6, 3.6, people.sci(), false, SKIP);
  // Abschnitt 2: Babys auf dem Teppich, Körbchen, Fläschchen
  I.putT(5.6, 1.4, nest(24) + blanket(W1.blanket2) + baby.dodo(0.2));
  I.putT(7.4, 1.6, nest(24) + baby.tort(0.3));
  I.putT(6.4, 2.8, baby.lemur(0.2), true, SKIP); I.putT(6.9, 3.2, bottle());
  over.push(lampHang(5.6, 1.4, 110, WH), lampHang(7.4, 1.6, 110, WH));
  // Abschnitt 3: Spielplatz: Rampe, Ball, Stamm, Bürste an der Wand; Kalb und Flusspferd
  I.putAbs(12.2, 1.4, box(9.4, 0.3, 2.8, 1.1, 0, 12, '#B9874F', '#9A6E3E', '#7F5A32'), { foot: [9.4, 0.3, 12.2, 1.4] });
  I.putT(12.4, 3.0, logS(0.9));
  I.putT(9.8, 2.6, ball()); I.putT(11.0, 3.4, baby.calfJoy(0.4), false, SKIP); I.putT(9.6, 2.0, baby.hippo(0.3), true, SKIP);
  // Abschnitt 4: Gras, Bäumchen, fast erwachsenes Kalb schaut zum Taltor
  I.putT(14.4, 1.0, tree(0.9, 1)); I.putT(18.4, 3.6, shrub(1.2, 1));
  I.putT(16.4, 2.4, fig(MAM.calfIdleBack(0.3), 0.8), false, SKIP);
  I.putT(15.0, 3.4, baby.lemurJoy(0.6), true, SKIP);
  // Gang: Hilde, Ivy, Bank
  I.putT(9.4, 6.0, people.hilde(0.3), false, SKIP);
  I.putT(6.4, 6.6, people.ivy(), false, SKIP);
  I.putAbs(15.4, 7.6, box(13.4, 7.0, 2.0, 0.6, 0, 12, C.steelL, C.steel, C.steelD) + box(13.5, 7.1, 1.8, 0.4, 12, 4, '#57B3AE', C.teal, C.tealD), { foot: [13.4, 7.0, 15.4, 7.6] });
  I.putT(X - 0.8, Y - 0.8, bigPlant(1.0, C.steel, C.steelD));
  return { name: 'aufzucht-D', X, Y, WH, T, layers: back + I.svg() + over.join('') + roomCut(X, Y, WH, T),
    title: 'D Wachstumsweg: vier Abschnitte, je Stufe einer, am Ende das Taltor', c: [9.0, 4.4], vb: [1400, 788] };
}

// =====================================================================
// Spiel: die Aufzuchtstation als begehbarer Abschnitt der Zuflucht (Entwurf A, plan.md 7.0c). Ohne Tiere und Leute im Bild:
// Eier, Junge und Hilde setzt das Spiel selbst hinein (src/nursery.js). Tür zur Höhle links, Tor ins Tal hinten rechts (Bild).
// nursery: incub = Brutplätze [tx, ty, w] (Ei oben auf der Haube), boxes = Babyboxen [x0, y0, w, d], yard = Auslauf
// [x0, y0, x1, y1] (yardBig: ab Ausbaustufe 2) (Halbwüchsige und fast Erwachsene laufen dort), gap = Lücke im Zaun vorn (Ivy geht hinein)
// =====================================================================
function section() {
  setSeed(201); seed = 201;
  const T = ROCK.cave, X = 14, Y = 10, WH = 200;
  const sh = roomShell(X, Y, WH, T, { band: 44 }), { atL, atR } = sh;
  let back = sh.s;
  back += q(atR, 0, X, 0, 92, '#E9E2D2') + q(atR, 0, X, 88, 92, C.teal) + q(atL, 0, Y, 0, 92, '#DDD5C3') + q(atL, 0, Y, 88, 92, C.teal);
  for (let u = 1; u < X; u += 1) back += line(atR(u, 0), atR(u, 88), '#D6CDB9', 1);
  for (let u = 1; u < Y; u += 1) back += line(atL(u, 0), atL(u, 88), '#C9C0AC', 1);
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], '#CDBF9F');
  for (let u = 1; u < X; u++) back += line(P(u, 0), P(u, Y), '#BDAE8C', 1);
  for (let v = 1; v < Y; v++) back += line(P(0, v), P(X, v), '#BDAE8C', 1);
  const G0 = 9.6, G1 = 12.6;
  back += valleyGate(atR, G0, G1, 150);
  back += grassPatch(8.4, 0, X, 6.2) + gateSpill(G0, G1);
  back += caveDoor(atL, 6.8, 8.4);
  back += stageBoard(atR, 1.4, 110, 'x', 3.2);
  back += glowSpot(2.3, 4.5) + glowSpot(4.6, 4.5) + glowSpot(6.9, 4.5);
  back += poly(isoCircle(12.4, 4.6, 0.9, 0, 10), '#7FB8C8') + poly(isoCircle(12.4, 4.6, 0.7, 0, 10), '#A6D4DE');
  const I = scene();
  // Plätze wachsen mit dem Ausbau (Andre, 13. Dezember 2026: jede Stufe hat so viele Plätze, wie die Station Junge aufnimmt):
  // Stufe 0 je 2, Stufe 1 je 4, Stufe 2 je 6 (cond.nl: ab dieser Ausbaustufe). Brutplätze ohne festes Aussehen: Lampe aus,
  // das Spiel macht sie je nach Junges an (warm, kalt für Eiszeit-Eier, Nestkörbchen für neugeborene Säuger)
  const lvOf = (i) => (i < 2 ? 0 : i < 4 ? 1 : 2), cnd = (i) => (lvOf(i) ? { cond: { nl: lvOf(i) } } : {});
  const incub = Array.from({ length: 6 }, (_, i) => [0.3 + i * 1.28, 0.1, 1.15]);
  incub.forEach(([tx, ty, w], i) => I.putAbs(tx + w, ty + 1.0, incubator(tx, ty, false, [], { fill: 0, off: true, w }), { ...box2(tx, ty, tx + w, ty + 1.0), ...cnd(i) }));
  I.putAbs(0.9, 4.2, openShelf(0.05, 1.8, 0.8, 2.2, 80, [14, 40, 64], 'x', [[[0.1, 0.5, 12, W1.blanket[0], W1.blanket[1]], [0.75, 0.5, 12, W1.blanket2[0], W1.blanket2[1]]], [[0.2, 0.35, 14, '#F4F8F8', '#D6DEE0'], [0.55, 0.35, 14, '#F4F8F8', '#D6DEE0'], [0.9, 0.35, 14, '#F4E3B4', '#D9C48E']], [[0.3, 0.6, 10, C.ochre, C.ochreD]]]), box2(0, 1.8, 0.9, 4.2));
  // Babyboxen ohne Glas (das Junge steht im Spiel als eigenes Bild darin), Decke als Lager
  const boxes = Array.from({ length: 6 }, (_, i) => [1.2 + i * 1.17, 3.8, 1.05, 1.3]);
  boxes.forEach(([x0, y0, w, d], i) => I.putAbs(x0 + w, y0 + d, nestBox(x0, y0, w, d, [[x0 + w * 0.45, y0 + d * 0.55, blanket(i % 2 ? W1.blanket2 : W1.blanket, 17)]], { open: true }), { ...box2(x0, y0, x0 + w, y0 + d), ...cnd(i) }));
  const over = [lampHang(2.3, 4.5, 120, WH), lampHang(4.6, 4.5, 120, WH), lampHang(6.9, 4.5, 120, WH)].join('');
  // Auslauf: Zaun links und vorn mit Lücke, Baumstamm, Ball; Stufe 2: Zaun vorn weiter vorne (größerer Auslauf, Gras dazu)
  const YF = 6.2, YB = 8.0, small = { cond: { nlb: 2 } }, big = { cond: { nl: 2 } };
  I.putAbs(8.5, YF, fence([8.4, 0.2], [8.4, YF]), { foot: [8.25, 0, 8.55, YF + 0.1] });
  I.putAbs(11.0, YF + 0.05, fence([8.4, YF], [10.0, YF]), { foot: [8.4, YF - 0.15, 10.0, YF + 0.15], ...small });
  I.putAbs(X, YF + 0.05, fence([11.2, YF], [X, YF]), { foot: [11.2, YF - 0.15, X, YF + 0.15], ...small });
  I.putAbs(8.5, YB, fence([8.4, YF], [8.4, YB]), { foot: [8.25, YF, 8.55, YB + 0.1], ...big });
  I.putAbs(11.0, YB + 0.05, fence([8.4, YB], [10.0, YB]), { foot: [8.4, YB - 0.15, 10.0, YB + 0.15], ...big });
  I.putAbs(X, YB + 0.05, fence([11.2, YB], [X, YB]), { foot: [11.2, YB - 0.15, X, YB + 0.15], ...big });
  I.putAbs(8.4, YF, grassPatch(8.4, YF, X, YB), { decal: true, foot: null, ...big });
  I.putT(10.4, 2.6, logS(1.1), false, box2(9.7, 2.2, 11.1, 3.0));
  I.putT(9.6, 4.6, ball(), false, box2(9.4, 4.4, 9.8, 4.8));
  I.putT(X - 0.8, Y - 0.8, bigPlant(1.0, C.steel, C.steelD));
  return { id: 'nursery', X, Y, sky: T.cut, bg: back, room: I.items(), front: over + roomCut(X, Y, WH, T),
    walk: { rects: [[0.4, 0.4, X, Y]], holes: [{ e: [12.4, 4.6, 1.0, 0.85] }] },
    nursery: { incub, boxes, yard: [8.9, 0.6, 13.6, 5.7], yardBig: [8.9, 0.6, 13.6, 7.5], gap: [10.1, 11.1], gate: [G0, G1] },
    workers: [{ look: 'keeper', at: [7.6, 8.9], steps: [['do', 'idle', 9, '+x'], ['go', 7.4, 6.6], ['do', 'idleBack', 4, '-y'], ['go', 7.6, 8.9], ['do', 'idle', 6, '+x']] }],
    doors: [{ id: 'cave', to: 'cave', zone: [0, 6.8, 0.6, 8.4], spawn: [1.3, 7.6], gate: { plane: 'x', at: 0, u0: 6.75, u1: 8.45, h: 112, kind: 'metal' } }], start: [4.6, 7.4] };
}
module.exports = { section };

if (require.main === module) {
  for (const v of [variantA(), variantB(), variantC(), variantD()]) {
    const c = P(...v.c);
    finish(v.name, [c[0], c[1] - 70, ...v.vb], v.T.cut, v.layers, v.title);
  }
  console.log('ok');
}
