// Australien, erster Landschafts-Entwurf (plan.md 6f.0: Dürre, alles dreht sich ums Wasserloch).
// Ein Billabong mit Treppenkante (eckig wie der See im Schmelzwassertal), Schlammring mit Trockenrissen,
// ein ausgetrocknetes Bachbett führt zu Geröll, das die Quelle staut (Wasserloch vergrößern, 6f.0).
// Eukalyptus (Geisterbaum-Stämme), Termitenhügel, Spinifex, rote Sandsteinbrocken; Ivy zum Größenvergleich.
// 4 Looks auf demselben Ausschnitt.
// node stil-tests/australien.cjs [A,B] → stil-tests/australien.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');

const f = (n) => Number((+n).toFixed(1));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const g = (x, y) => [(x - y) * 32, (x + y) * 16];
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function noise(seed, cell) {
  const r = rng(seed), G = 60, grid = []; for (let i = 0; i < G * G; i++) grid.push(r());
  const sm = (t) => t * t * (3 - 2 * t), at = (i, j) => grid[(j + 2) * G + (i + 2)];
  return (x, y) => { const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = sm(fx - i), v = sm(fy - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
}

const V = {
  A: { label: 'A  Rote Erde: Outback, wenig Gras, silbergrüne Eukalypten, Termitenhügel',
    land: ['#C86A3F', '#BE6139', '#D27849'], patch: null, patchAmt: 0,
    water: ['#5E9A8C', '#579286'], deep: '#3F7A70', mud: ['#7A4A32', '#86533A'], dry: ['#C99A72', '#BE8F68'], crack: '#9A6A4A',
    bed: ['#DDBB8C', '#C9A374'], spin: ['#C9B65C', '#A99840', '#DCC878'], leaf: ['#9DB2A0', '#88A08E', '#B4C6B4'], trunk: ['#EEE8DC', '#CFC6B6'],
    mound: ['#C97C4A', '#B06A3C', '#DA9462'], rock: ['#A84E34', '#C2603F', '#8E4029'], haze: '#EBCB9F', trees: 7, spinN: 30, rocks: 5, grassN: 6 },
  B: { label: 'B  Eukalyptus-Savanne: nur Ocker, Gras, mehr Bäume',
    land: ['#C8944E', '#BD8A46', '#D29F5A'], patch: null, patchAmt: 0,
    water: ['#5A9488', '#538C80'], deep: '#3C746A', mud: ['#73482F', '#7F5137'], dry: ['#C9A070', '#BD9566'], crack: '#94683F',
    bed: ['#E0C390', '#CCAA78'], spin: ['#B8B452', '#98963C', '#CFCB70'], leaf: ['#8EA884', '#7C9674', '#A4BC98'], trunk: ['#ECE6D8', '#CCC2B0'],
    mound: ['#C3804E', '#AA6C40', '#D69A66'], rock: ['#A65236', '#BE6442', '#8C442C'], haze: '#EFD8A8', trees: 12, spinN: 18, rocks: 4, grassN: 40 },
  C: { label: 'C  Mittagshitze: ausgeblichen, harte Sonne, Hitzeflimmern',
    land: ['#E2AA7A', '#D9A070', '#EAB88A'], patch: null, patchAmt: 0,
    water: ['#7FB4A6', '#77AC9E'], deep: '#5C9486', mud: ['#93634A', '#9F6E54'], dry: ['#E2BE98', '#D8B48E'], crack: '#B8885E',
    bed: ['#F0D8B0', '#E0C49A'], spin: ['#D8CA80', '#BCAE62', '#E8DC9A'], leaf: ['#B6C6B6', '#A6B8A6', '#C8D6C6'], trunk: ['#F6F2EA', '#DCD4C6'],
    mound: ['#D9966A', '#C4845A', '#E8AE84'], rock: ['#C06A4C', '#D47E5E', '#A85A3E'], haze: '#F6E6C8', trees: 7, spinN: 26, rocks: 5, grassN: 6, shimmer: true },
  get Z() { return { ...V.D, label: 'Nahansicht (Look D): Boab und Grasbäume', zoom: 1.55, at: [10.6, 17.8] }; },
  D: { label: 'D  Roter Sandstein: Felsstufen, tiefe Abendsonne, lange Schatten',
    land: ['#B65638', '#AC4E32', '#C2623F'], patch: null, patchAmt: 0,
    water: ['#4E8C88', '#47847F'], deep: '#336C69', mud: ['#6A3C2A', '#764431'], dry: ['#B98262', '#AE785A'], crack: '#8A5638',
    bed: ['#D7A57A', '#C2906A'], spin: ['#C4A650', '#A48A3A', '#D8BC6A'], leaf: ['#8CA28E', '#7A927E', '#A2B6A2'], trunk: ['#F0DCC8', '#CDB49C'],
    mound: ['#BE6E44', '#A45C38', '#D2885C'], rock: ['#9C4430', '#B4553A', '#7E3424'], haze: '#E6A882', trees: 6, spinN: 24, rocks: 7, bigRocks: true, grassN: 6, longShadow: true },
};

// --- Bausteine, Ursprung = Fußpunkt ---
const shade = (v, rx, ry) => v.longShadow
  ? `<ellipse cx="${f(rx * 0.9)}" cy="${f(ry * 0.4)}" rx="${f(rx * 1.8)}" ry="${f(ry)}" fill="#3A1A10" opacity="0.2"/>`
  : `<ellipse cx="0" cy="0" rx="${f(rx)}" ry="${f(ry)}" fill="#3A1A10" opacity="0.17"/>`;

// Eukalyptus: heller, glatter Stamm (Geisterbaum), gegabelt, lockere eckige Laubbüschel mit Lücken
// part: 'all' (Standard), 'trunk' (Schatten + Stamm) oder 'crown' (Äste + Laub); der Zufall läuft immer gleich durch
function gum(v, k, r, part = 'all') {
  const T = v.trunk, L = v.leaf, lean = (r() - 0.5) * 10;
  let s = shade(v, 34 * k, 10 * k);
  const tr = [[-4 * k, 0], [-3 * k, -40 * k], [lean * k - 2 * k, -78 * k], [lean * k + 2 * k, -78 * k], [3.5 * k, -40 * k], [4.5 * k, 0]];
  s += poly(tr, T[0]) + poly([tr[3], tr[4], tr[5], [1 * k, 0], [1 * k, -40 * k]], T[1]);
  const trunk = s; s = '';
  const br = [[-26, -96, -46], [22, -100, -50], [lean - 4, -112, -70]];   // Äste: Spitze x, y, Abzweig y
  for (const [bx, by, sy] of br) s += `<path d="M${f(lean * 0.6 * k)} ${f(sy * k)} L${f(bx * k)} ${f(by * k)}" stroke="${T[1]}" stroke-width="${f(2.6 * k)}" stroke-linecap="round"/>`;
  const blob = (cx, cy, rr, c) => { const P = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + r() * 0.4, q = rr * (0.75 + r() * 0.35);
    P.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.62]); } return poly(P, c); };
  const clumps = [[-28, -98, 20], [24, -102, 22], [lean - 4, -118, 20], [-8, -86, 14], [40, -88, 12], [-44, -86, 12]];
  for (const [cx, cy, rr] of clumps) { s += blob(cx * k, (cy + 6) * k, rr * k, L[1]); s += blob(cx * k - 2 * k, cy * k, rr * 0.86 * k, L[0]); s += blob(cx * k - 5 * k, (cy - 4) * k, rr * 0.45 * k, L[2]); }
  // herabhängende Blättchen
  for (let i = 0; i < 12; i++) { const [cx, cy, rr] = clumps[i % clumps.length], x = (cx + (r() - 0.5) * rr * 1.6) * k, y = (cy + rr * 0.45) * k;
    s += poly([[x - 1.6 * k, y], [x + 1.6 * k, y], [x, y + 7 * k]], L[i % 2 ? 1 : 0]); }
  return part === 'trunk' ? trunk : part === 'crown' ? s : trunk + s;
}
// Grasbaum (Xanthorrhoea): schwarzer, verkohlter Stamm, Schopf aus dünnen Halmen, darunter ein Rock aus trockenen Halmen, langer Blütenspeer
function grasstree(v, k, r, spear = true) {
  const H = 46 * k, lean = (r() - 0.5) * 6 * k;
  let s = shade(v, 18 * k, 5 * k);
  const tr = [[-6 * k, 0], [-5 * k, -H * 0.5], [lean - 5 * k, -H], [lean + 5 * k, -H], [5 * k, -H * 0.5], [6.5 * k, 0]];
  s += poly(tr, '#2E2622') + poly([tr[0], tr[1], tr[2], [lean - 1 * k, -H], [-1 * k, 0]], '#463A32');
  for (let i = 1; i < 6; i++) { const y = -H * i / 6; s += `<path d="M${f(-5.5 * k + lean * i / 6)} ${f(y)} l${f(11 * k)} ${f(-2 * k)}" stroke="#1E1814" stroke-width="${f(1 * k)}" opacity="0.7"/>`; }
  const cx = lean, cy = -H - 2 * k;
  for (let i = 0; i < 26; i++) { const a = Math.PI * (0.15 + 0.7 * i / 25), len = (16 + r() * 5) * k;   // Rock: hängt nach unten
    s += `<path d="M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a) * len * 1.1)} ${f(cy + Math.sin(a) * len * 0.75)}" stroke="${i % 2 ? '#B89A5A' : '#9C7E46'}" stroke-width="${f(1.2 * k)}" stroke-linecap="round"/>`; }
  for (let i = 0; i < 40; i++) { const a = Math.PI * (1.02 + 0.96 * i / 39), len = (20 + r() * 8) * k;   // grüner Schopf
    s += `<path d="M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a) * len * 1.15)} ${f(cy + Math.sin(a) * len)}" stroke="${['#7E9A5A', '#93AE6A', '#6A8650'][i % 3]}" stroke-width="${f(1.2 * k)}" stroke-linecap="round"/>`; }
  if (spear) { const sh = (52 + r() * 18) * k, tx = cx + (r() - 0.3) * 6 * k;
    s += `<path d="M${f(cx)} ${f(cy)} L${f(tx)} ${f(cy - sh)}" stroke="#7A5A3A" stroke-width="${f(2.2 * k)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(cx + (tx - cx) * 0.45)} ${f(cy - sh * 0.45)} L${f(tx)} ${f(cy - sh)}" stroke="#E6D8A8" stroke-width="${f(4.2 * k)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(cx + (tx - cx) * 0.45)} ${f(cy - sh * 0.45)} L${f(tx)} ${f(cy - sh)}" stroke="#C9B67C" stroke-width="${f(1.4 * k)}" stroke-dasharray="1.5 2.5"/>`; }
  return s;
}
// Boab (Flaschenbaum): bauchiger, glatter Stamm, kurze dicke Äste, kleine lockere Krone
function boab(v, k, r) {
  const B = v.boab || ['#A8988C', '#8C7C72', '#BDAEA2'];
  let s = shade(v, 40 * k, 12 * k);
  const P = [[-24, 0], [-32, -18], [-34, -40], [-28, -60], [-16, -74], [-10, -84], [10, -84], [16, -74], [28, -60], [34, -40], [32, -18], [24, 0]].map(([x, y]) => [x * k, y * k]);
  s += poly(P, B[1]) + poly([P[0], P[1], P[2], P[3], P[4], P[5], [-2 * k, -84 * k], [-6 * k, -40 * k], [-4 * k, 0]], B[0]) + poly([[-26 * k, -46 * k], [-22 * k, -64 * k], [-14 * k, -72 * k], [-18 * k, -52 * k]], B[2]);
  for (const [x0, y0, x1, y1] of [[-8, -84, -30, -112], [-2, -84, -6, -122], [6, -84, 22, -116], [9, -82, 40, -100], [-9, -82, -42, -96]]) {
    s += `<path d="M${f(x0 * k)} ${f(y0 * k)} L${f(x1 * k)} ${f(y1 * k)}" stroke="${B[1]}" stroke-width="${f(6 * k)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(x1 * k)} ${f(y1 * k)} l${f((x1 > 0 ? 8 : -8) * k)} ${f(-8 * k)} M${f(x1 * k)} ${f(y1 * k)} l${f(2 * k)} ${f(-11 * k)}" stroke="${B[1]}" stroke-width="${f(2.6 * k)}" stroke-linecap="round"/>`; }
  const blob = (cx, cy, rr, c) => { const Q = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + r() * 0.5, q = rr * (0.75 + r() * 0.35); Q.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.6]); } return poly(Q, c); };
  for (const [cx, cy, rr] of [[-32, -116, 11], [-6, -128, 12], [24, -120, 11], [42, -104, 9], [-44, -100, 9]]) s += blob(cx * k, cy * k, rr * k, v.leaf[1]) + blob((cx - 2) * k, (cy - 3) * k, rr * 0.7 * k, v.leaf[0]);
  return s;
}
// Totholz: umgefallener, ausgebleichter Ast
const deadLog = (v, k) => shade(v, 26 * k, 6 * k) + poly([[-24 * k, -2 * k], [22 * k, -9 * k], [24 * k, -4 * k], [-22 * k, 3 * k]], v.trunk[1]) + poly([[-24 * k, -2 * k], [22 * k, -9 * k], [21 * k, -11 * k], [-23 * k, -5 * k]], v.trunk[0])
  + `<path d="M${f(6 * k)} ${f(-6 * k)} L${f(14 * k)} ${f(-18 * k)}" stroke="${v.trunk[1]}" stroke-width="${f(2.4 * k)}" stroke-linecap="round"/>`;
// Termitenhügel: hoher, kantiger Kegel mit Nebenspitze
function mound(v, k) {
  const M = v.mound;
  const P = [[-15, 0], [-13, -18], [-10, -32], [-6, -46], [-2, -54], [3, -50], [6, -40], [9, -26], [12, -12], [15, 0]].map(([x, y]) => [x * k, y * k]);
  const Q = [[6, 0], [9, -14], [13, -24], [17, -20], [20, -8], [21, 0]].map(([x, y]) => [x * k, y * k]);
  return shade(v, 22 * k, 6 * k) + poly(Q, M[1]) + poly([Q[0], Q[1], Q[2], [14 * k, -6 * k]], M[0]) + poly(P, M[1]) + poly([P[0], P[1], P[2], P[3], P[4], [-1 * k, -30 * k], [-3 * k, 0]], M[0])
    + poly([[-6 * k, -46 * k], [-2 * k, -54 * k], [0, -44 * k]], M[2]) + `<path d="M${f(-9 * k)} ${f(-20 * k)} l${f(5 * k)} ${f(-2 * k)} M${f(4 * k)} ${f(-30 * k)} l${f(4 * k)} ${f(2 * k)}" stroke="${M[1]}" stroke-width="${f(1.2 * k)}" opacity="0.8"/>`;
}
// Termitenhügel, aufgemacht (Ameisenigel, plan.md 6f „Der Schnorchler“): big = false: Ivy hat ein kleines Loch unten
// hineingegraben (Erdhäufchen davor, ein paar Termiten); big = true: ein großes Tier hat ihn weit aufgebrochen (Spitze weg,
// helles Inneres mit Gängen, Brocken am Boden, Termiten wimmeln)
function moundOpen(v, k, big) {
  const M = v.mound, T = '#F2E6CC';
  const bugs = (list) => list.map(([x, y]) => `<ellipse cx="${f(x * k)}" cy="${f(y * k)}" rx="${f(0.9 * k)}" ry="${f(0.55 * k)}" fill="${T}"/>`).join('');
  if (!big) {
    let s = mound(v, k);
    s += poly([[-7 * k, 0], [-6 * k, -8 * k], [-1 * k, -11 * k], [3 * k, -8 * k], [4 * k, 0]], '#4A2A1C');
    s += poly([[-6 * k, -1 * k], [-5 * k, -7 * k], [-1 * k, -9 * k], [2 * k, -7 * k], [3 * k, -1 * k]], '#2E1A12');
    s += poly([[-14 * k, 2 * k], [-11 * k, -2 * k], [-6 * k, 1 * k], [-9 * k, 3 * k]], M[0]) + poly([[4 * k, 3 * k], [8 * k, -1 * k], [12 * k, 2 * k], [8 * k, 4 * k]], M[1]);
    return s + bugs([[-3, -5], [0, -3], [-8, 1], [6, 1], [-2, -8]]);
  }
  let s = shade(v, 24 * k, 7 * k);
  const Q = [[6, 0], [9, -14], [13, -24], [17, -20], [20, -8], [21, 0]].map(([x, y]) => [x * k, y * k]);
  s += poly(Q, M[1]) + poly([Q[0], Q[1], Q[2], [14 * k, -6 * k]], M[0]);
  // Stumpf mit gezackter Bruchkante, innen hell mit dunklen Gängen
  const P = [[-15, 0], [-13, -16], [-11, -26], [-7, -24], [-4, -30], [0, -25], [4, -29], [7, -22], [10, -14], [13, -6], [15, 0]].map(([x, y]) => [x * k, y * k]);
  s += poly(P, M[1]) + poly([P[0], P[1], P[2], [-6 * k, -18 * k], [-3 * k, 0]], M[0]);
  s += poly([[-11 * k, -26 * k], [-7 * k, -24 * k], [-4 * k, -30 * k], [0, -25 * k], [4 * k, -29 * k], [7 * k, -22 * k], [5 * k, -17 * k], [-1 * k, -15 * k], [-8 * k, -18 * k]], M[2]);
  s += [[-6, -21, 1.6], [-1, -19, 1.3], [3, -23, 1.4], [-3, -24, 1], [1, -16, 1]].map(([x, y, r]) => `<ellipse cx="${f(x * k)}" cy="${f(y * k)}" rx="${f(r * k)}" ry="${f(r * 0.7 * k)}" fill="#5A3220"/>`).join('');
  // Brocken am Boden
  s += [[-20, 1, 5, 3, 0], [18, 3, 4, 2.6, 1], [-12, 5, 3.4, 2.2, 1], [24, -1, 3, 2, 0], [-26, -2, 3, 2, 1], [9, 6, 3, 2, 0]].map(([x, y, w, h, c]) =>
    poly([[(x - w) * k, y * k], [(x - w * 0.4) * k, (y - h) * k], [(x + w) * k, (y - h * 0.6) * k], [(x + w * 0.8) * k, y * k]], M[c])).join('');
  return s + bugs([[-6, -24], [-2, -21], [2, -26], [4, -20], [-8, -20], [0, -17], [-14, 3], [16, 4], [-18, -1], [21, 1], [-4, 4], [6, 5]]);
}
// Spinifex: stachelige, runde Grasbulte
function spinifex(v, k, r) {
  const S = v.spin;
  let s = `<ellipse cx="0" cy="0" rx="${f(16 * k)}" ry="${f(5 * k)}" fill="#3A1A10" opacity="0.14"/>`;
  s += `<ellipse cx="0" cy="${f(-4 * k)}" rx="${f(13 * k)}" ry="${f(6 * k)}" fill="${S[1]}"/>`;
  for (let i = 0; i < 22; i++) { const a = Math.PI * (0.05 + 0.9 * i / 21), len = (12 + r() * 6) * k, x0 = Math.cos(a) * 5 * k;
    s += `<path d="M${f(x0)} ${f(-3 * k)} L${f(-Math.cos(a) * len * 1.25)} ${f(-3 * k - Math.sin(a) * len)}" stroke="${S[i % 3 === 0 ? 2 : i % 2]}" stroke-width="${f(1.3 * k)}" stroke-linecap="round"/>`; }
  return s;
}
// Grasbüschel (Savanne)
const tuft = (v, s) => Array.from({ length: 6 }, (_, i) => { const x = (i - 2.5) * 2.2 * s, h = (9 + ((i * 7) % 5) * 2.4) * s; return poly([[x - 1.3 * s, 0], [x + (i - 2.5) * 1.3 * s, -h], [x + 1.3 * s, 0]], v.spin[i % 2 ? 2 : 0]); }).join('');
// Sandsteinbrocken: Blöcke mit flacher Oberseite (Schichtung)
function rock(v, w, h, r) {
  const R = v.rock, j = () => 0.94 + r() * 0.1; h = Math.min(h, w * 0.75);
  const P = [[-w, 0], [-w * 0.95, -h * 0.5 * j()], [-w * 0.7, -h * j()], [-w * 0.1, -h * 1.05 * j()], [w * 0.45, -h * 0.9 * j()], [w * 0.85, -h * 0.55 * j()], [w, 0]];
  let s = shade(v, w * 1.3, w * 0.42);
  s += poly(P, R[2]) + poly([P[0], P[1], P[2], P[3], [w * 0.05, -h * 0.55], [-w * 0.15, 0]], R[0]) + poly([P[2], P[3], P[4], [w * 0.1, -h * 0.8], [-w * 0.5, -h * 0.82]], R[1]);
  for (let i = 1; i < 3; i++) { const y = -h * i / 3.2; s += `<path d="M${f(-w * 0.92)} ${f(y)} L${f(w * 0.2)} ${f(y + 2)} L${f(w * 0.8)} ${f(y - 1)}" fill="none" stroke="${R[2]}" stroke-width="1.2" opacity="0.55"/>`; }
  return s;
}
// Geröll im Bachbett: Haufen aus Steinen und einem Ast, dahinter ein feuchter Fleck (die gestaute Quelle)
function rubble(v, r) {
  let s = `<ellipse cx="6" cy="-6" rx="30" ry="10" fill="${v.mud[0]}" opacity="0.55"/><ellipse cx="10" cy="-9" rx="12" ry="4" fill="${v.water[0]}" opacity="0.8"/>`;
  s += shade(v, 30, 9);
  for (const [x, y, w] of [[-14, 4, 9], [2, 6, 11], [16, 2, 8], [-6, -4, 10], [10, -6, 9], [0, -14, 8]]) s += `<g transform="translate(${x} ${y})">${rock(v, w, w * 0.9, r)}</g>`;
  s += `<path d="M-22 -2 L20 -20" stroke="${v.trunk[1]}" stroke-width="4" stroke-linecap="round"/><path d="M-22 -3 L20 -21" stroke="${v.trunk[0]}" stroke-width="2" stroke-linecap="round"/>`;
  return s;
}
// Binsen am Wasser
const reeds = (k) => Array.from({ length: 7 }, (_, i) => { const x = (i - 3) * 2 * k, h = (12 + (i * 5) % 7) * k; return `<path d="M${f(x)} 0 L${f(x + (i - 3) * 0.9 * k)} ${f(-h)}" stroke="${i % 2 ? '#6E8A4A' : '#86A058'}" stroke-width="${f(1.4 * k)}" stroke-linecap="round"/>`; }).join('');

const N = 36;
function scene(id) {
  const v = V[id], r = rng(2207), nA = noise(13, 2.4), nP = noise(91, 4.5), nL = noise(57, 1.6);
  // Billabong: Treppenkante entlang der Kacheln, Schlammring, dann ein Ring Trockenrisse (die Dürre zieht das Wasser zurück)
  const LX = 19, LY = 16;
  const ld = (tx, ty) => Math.hypot((tx + 0.5 - LX) * 0.85, (ty + 0.5 - LY) * 1.15) + (nL(tx, ty) - 0.5) * 1.6;
  const inL = (tx, ty) => ld(tx, ty) < 3.3, inMud = (tx, ty) => !inL(tx, ty) && ld(tx, ty) < 4.4, inDry = (tx, ty) => !inL(tx, ty) && !inMud(tx, ty) && ld(tx, ty) < 5.6;
  // trockenes Bachbett: vom Ufer nach oben rechts bis zum Geröll
  const BED = []; for (let t = 0; t <= 1.0001; t += 0.02) { const tx = 20.6 - t * 3.0 + Math.sin(t * 6) * 0.6, ty = 13.2 - t * 3.4 - Math.sin(t * 6) * 0.4; BED.push([tx, ty]); }
  const dBed = (tx, ty) => Math.min(...BED.map(([a, b]) => Math.hypot(a - tx, b - ty)));
  let ground = '', deco = '';
  const items = [];
  const put = (tx, ty, svg, dz = 0.5) => { const [x, y] = g(tx, ty); items.push([tx + ty + dz, `<g transform="translate(${f(x)} ${f(y)})">${svg}</g>`]); };
  for (let tx = 2; tx < N; tx++) for (let ty = 2; ty < N; ty++) {
    const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)];
    let col;
    if (inL(tx, ty)) col = ld(tx, ty) < 1.8 ? v.deep : v.water[(tx + ty) % 2];
    else if (inMud(tx, ty)) col = v.mud[(tx + ty) % 2];
    else if (inDry(tx, ty)) col = v.dry[(tx + ty) % 2];
    else { const alt = nA(tx, ty) > 0.58 ? 1 : nA(ty, tx) > 0.68 ? 2 : 0; col = v.patch && nP(tx, ty) < v.patchAmt ? v.patch[alt % 2] : v.land[alt]; }
    ground += poly(T, col, ` stroke="${col}" stroke-width="0.6"`);
    // Trockenrisse: eckige Polygon-Risse auf dem hellen Schlammring
    if (inDry(tx, ty)) { const [x, y] = g(tx + 0.5, ty + 0.5);
      deco += `<path d="M${f(x - 16)} ${f(y)} L${f(x - 5)} ${f(y - 3)} L${f(x + 2)} ${f(y + 4)} L${f(x + 14)} ${f(y + 1)} M${f(x - 5)} ${f(y - 3)} L${f(x - 2)} ${f(y - 10)} M${f(x + 2)} ${f(y + 4)} L${f(x)} ${f(y + 11)}" fill="none" stroke="${v.crack}" stroke-width="1.2" opacity="0.8"/>`; }
  }
  // Uferkante: dunkle Unterkante vorn an den Wasserkacheln (Höhenstufe)
  for (let tx = 10; tx < 30; tx++) for (let ty = 8; ty < 26; ty++) if (inL(tx, ty)) {
    if (!inL(tx, ty + 1)) { const [a, b] = [g(tx, ty + 1), g(tx + 1, ty + 1)]; deco += `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" stroke="#2E5450" stroke-width="2.4" opacity="0.5"/>`; }
    if (!inL(tx + 1, ty)) { const [a, b] = [g(tx + 1, ty), g(tx + 1, ty + 1)]; deco += `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" stroke="#2E5450" stroke-width="2.4" opacity="0.5"/>`; }
  }
  // Wasserglitzer
  for (let k = 0; k < 14; k++) { const tx = LX - 2.5 + r() * 5, ty = LY - 2 + r() * 4; if (!inL(Math.floor(tx), Math.floor(ty))) continue; const [x, y] = g(tx, ty);
    deco += `<path d="M${f(x - 6)} ${f(y)} L${f(x + 6)} ${f(y)}" stroke="#E8F4EE" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`; }
  // Bachbett: helles Sandband mit dunklerem Rand, Kiesel
  const PX = 22.6, bd = 'M' + BED.map(([a, b]) => g(a, b)).map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
  ground += `<path d="${bd}" fill="none" stroke="${v.bed[1]}" stroke-width="${f(1.7 * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  ground += `<path d="${bd}" fill="none" stroke="${v.bed[0]}" stroke-width="${f(1.2 * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let k = 0; k < 900; k++) { const tx = 14 + r() * 9, ty = 6 + r() * 10; if (dBed(tx, ty) > 0.6) continue; const [px, py] = g(tx, ty);
    deco += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(1.4 + r() * 1.6)}" ry="${f(0.9 + r() * 0.7)}" fill="${r() < 0.5 ? '#9C7A5A' : '#F2E0C2'}"/>`; }
  const [ex, ey] = BED[BED.length - 1]; put(ex - 0.2, ey - 0.2, `<g transform="scale(1.5)">${rubble(v, r)}</g>`, 0.2);
  const water = (tx, ty) => inL(Math.floor(tx), Math.floor(ty)) || inMud(Math.floor(tx), Math.floor(ty));
  const free = (tx, ty, m = 0.6) => [[0, 0], [m, m], [-m, -m], [m, -m], [-m, m]].every(([a, b]) => !water(tx + a, ty + b)) && dBed(tx, ty) > 1 + m * 0.5;
  const PL = [['boab', 10.6, 19.8], ['gt', 12.8, 22.8], ['gt', 9.6, 16.6], ['gt', 26.5, 20.5]];
  const keep = [[16, 21, 4], [17.6, 9.8, 2.6], ...PL.map(([, a, b]) => [a, b, 2.2])], nearKeep = (tx, ty) => keep.some(([a, b, d]) => Math.hypot(a - tx, b - ty) < d);
  const used = [], roomy = (tx, ty, d) => used.every(([a, b]) => Math.hypot(a - tx, b - ty) > d);
  const place = (n, d, test, draw) => { for (let k = 0, c = 0; k < 3000 && c < n; k++) { const tx = 6 + r() * 25, ty = 6 + r() * 25;
    if (!test(tx, ty) || nearKeep(tx, ty) || !roomy(tx, ty, d)) continue; used.push([tx, ty]); put(tx, ty, draw()); c++; } };
  // Bäume stehen lieber nah am Wasser (mehr als die Hälfte am Ufer)
  place(Math.ceil(v.trees * 0.6), 2.4, (tx, ty) => free(tx, ty, 1) && ld(Math.floor(tx), Math.floor(ty)) < 8, () => gum(v, 0.85 + r() * 0.3, r));
  place(Math.floor(v.trees * 0.4), 2.4, (tx, ty) => free(tx, ty, 1), () => gum(v, 0.75 + r() * 0.3, r));
  place(4, 2.6, (tx, ty) => free(tx, ty, 1) && ld(Math.floor(tx), Math.floor(ty)) > 6, () => mound(v, 0.9 + r() * 0.35));
  place(v.rocks, 2.2, (tx, ty) => free(tx, ty, 1.2), () => v.bigRocks ? rock(v, 22 + r() * 18, 22 + r() * 26, r) : rock(v, 16 + r() * 12, 12 + r() * 8, r));
  place(2, 2, (tx, ty) => free(tx, ty, 0.8), () => deadLog(v, 0.8 + r() * 0.3));
  place(v.spinN, 1, (tx, ty) => free(tx, ty, 0.4), () => spinifex(v, 0.8 + r() * 0.5, r));
  for (let k = 0, n = 0; k < 3000 && n < v.grassN; k++) { const tx = 5 + r() * 27, ty = 5 + r() * 27; if (!free(tx, ty, 0.3)) continue; put(tx, ty, tuft(v, 0.8 + r() * 0.5)); n++; }
  for (let k = 0, n = 0; k < 3000 && n < 10; k++) { const tx = LX - 5 + r() * 10, ty = LY - 5 + r() * 10; const a = Math.floor(tx), b = Math.floor(ty);
    if (!inMud(a, b) || inL(a, b)) continue; put(tx, ty, reeds(0.9 + r() * 0.3)); n++; }
  for (const [t, a, b] of PL) put(a, b, t === 'boab' ? boab(v, 1, r) : grasstree(v, 1 + r() * 0.2, r));
  place(5, 2, (tx, ty) => free(tx, ty, 0.8) && ld(Math.floor(tx), Math.floor(ty)) > 7, () => grasstree(v, 0.8 + r() * 0.3, r, r() < 0.6));
  // Ivy steht am Ufer
  put(16, 21, `<g transform="scale(0.95)">${girl.idle(0)}</g>`, 1);
  items.sort((a, b) => a[0] - b[0]);
  // Hitzeflimmern (Look C)
  let air = '';
  if (v.shimmer) for (let k = 0; k < 16; k++) { const [x, y] = g(6 + r() * 26, 6 + r() * 26);
    air += `<path d="M${f(x - 30)} ${f(y)} q10 -4 20 0 t20 0 t20 0" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity="0.32"/>`; }
  const [cx, cy] = g(18, 18);
  const defs = `<radialGradient id="tf${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="560"><stop offset="0.55" stop-color="${v.haze}" stop-opacity="0"/><stop offset="1" stop-color="${v.haze}" stop-opacity="1"/></radialGradient>`
    + (v.longShadow ? `<linearGradient id="ev${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9A50" stop-opacity="0.16"/><stop offset="1" stop-color="#6A2A4A" stop-opacity="0.14"/></linearGradient>` : '');
  const fog = `<rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#tf${id})"/>` + (v.longShadow ? `<rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#ev${id})"/>` : '');
  return { defs, body: ground + deco + items.map((i) => i[1]).join('') + air + fog, label: v.label, bg: v.haze, zoom: v.zoom, at: v.at };
}

if (require.main === module) {
  const PW = 820, PH = 500, Z = 1.0, cx = g(18, 18);
  let defs = DEFS, body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#26323B"/>`;
  const IDS = process.argv[2] ? process.argv[2].split(',') : ['C', 'D', 'B', 'Z'];
  IDS.forEach((id, i) => {
    const s = scene(id), x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
    defs += s.defs + `<clipPath id="cp${id}"><rect x="${x0 + 8}" y="${y0 + 8}" width="${PW - 16}" height="${PH - 16}" rx="8"/></clipPath>`;
    body += `<g clip-path="url(#cp${id})"><rect x="${x0}" y="${y0}" width="${PW}" height="${PH}" fill="${s.bg}"/>`;
    const c2 = s.at ? g(...s.at) : cx; body += `<g transform="translate(${x0 + PW / 2} ${y0 + PH / 2}) scale(${s.zoom ?? Z}) translate(${-c2[0]} ${-c2[1]})">${s.body}</g></g>`;
    body += `<rect x="${x0 + 18}" y="${y0 + 18}" width="${s.label.length * 7.6 + 20}" height="30" rx="6" fill="#F7EEDC" opacity="0.94"/>`;
    body += `<text x="${x0 + 28}" y="${y0 + 39}" font-family="Bahnschrift, sans-serif" font-size="14" fill="${C.ink}">${s.label}</text>`;
  });
  const HH = Math.ceil(IDS.length / 2) * PH, WW = Math.min(2, IDS.length) * PW;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${HH}" width="${WW}" height="${HH}"><defs>${defs}</defs>${body}</svg>`;
  const out = path.join(__dirname, process.argv[2] ? `australien-${IDS.join('-')}.svg` : 'australien.svg');
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: WW, height: HH } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
module.exports = { scene, V, gum, mound, moundOpen, spinifex, rock, grasstree, boab, deadLog, rubble, reeds, tuft };
