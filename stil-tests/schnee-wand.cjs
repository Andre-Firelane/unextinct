// Entwürfe Schneegehege, Runde 2 (Andre, 10. Dezember 2026): Der Schneebereich ist riesig und nie ganz zu sehen. Man erkennt
// ihn an einer großen Glas- bzw. Kuppelwand, die den weißen Schnee vom grünen Inselboden trennt. Dahinter Platz für viele Tiere.
//   A Gerade Glaswand    hohe Wand quer durchs Bild, oben angeschnitten
//   B Kuppelrand         Rand einer riesigen Kuppel aus Dreiecksscheiben, die Mitte liegt weit hinten außerhalb des Bilds
//   C Knickwand + Erker  Wand in Knicken, ein gläserner Aussichtserker ragt in den Schnee
//   D Wand mit Tor       Sockel aus Beton, darüber Glas, ein großes Tor für die Pfleger, etwas Schnee weht heraus
// Aufruf: node schnee-wand.cjs → schnee-wand.svg
const fs = require('fs');
const path = require('path');
const { DEFS, shadow, girl } = require('./chars.cjs');
const { palm } = require('./scene.cjs');
const ST = require('./eis-steppe.cjs').STEPPE;
const MM = require('./mammoth.cjs'), RH = require('./rhino.cjs');

const P = (tx, ty, z = 0) => [(tx - ty) * 32, (tx + ty) * 16 - z];
const pts = (a) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const line = (a, b, col, w = 1, extra = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}"${extra}/>`;
const box = (x0, y0, w, d, z0, h, top, left, right) =>
  poly([P(x0, y0 + d, z0), P(x0 + w, y0 + d, z0), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], left) +
  poly([P(x0 + w, y0 + d, z0), P(x0 + w, y0, z0), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h)], right) +
  (top ? poly([P(x0, y0, z0 + h), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], top) : '');
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const fig = (svg, s = 0.8) => `<g transform="scale(${s})">${svg}</g>`;
const C = {
  ink: '#2C3A44', metal: '#5D6F7A', metalD: '#4A5A64', metalL: '#7E909A', steel: '#3A4650', glassL: '#C4ECE6',
  snow: '#F3F5F3', snowB: '#E4EBEE', snowD: '#C9D6DC', grass: '#7FAE62', grassL: '#93C070', grassD: '#6A9852', path: '#D8C9A6', pathD: '#BFAE88',
  concrete: '#B9BDB6', concreteD: '#9DA29A', cool: '#7FC4E0', leaf: '#4E8F5E', leafL: '#6AA873',
};

// Szene: Objekte mit Fußpunkt, nach y sortiert; snow = hinter der Wand
const items = () => { const L = []; return { put: (tx, ty, svg, flip = false) => { const [x, y] = P(tx, ty); L.push({ y, s: `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${flip ? ' scale(-1 1)' : ''}">${svg}</g>` }); }, svg: () => L.sort((a, b) => a.y - b.y).map((o) => o.s).join('') }; };
const bush = (s = 1) => `<g transform="scale(${s})">${shadow(18)}<path d="M-20 -2 L-16 -18 L-4 -26 L8 -24 L18 -14 L20 -2 Z" fill="${C.leaf}"/><path d="M-16 -18 L-4 -26 L8 -24 L0 -14 L-10 -10 Z" fill="${C.leafL}"/></g>`;
const tuft = () => `<path d="M-6 0 L-4 -9 L-1 0 M0 0 L2 -11 L4 0 M4 0 L7 -7 L8 0" stroke="${C.grassD}" stroke-width="2" fill="none"/>`;
const bench = () => `${shadow(16)}<path d="M-26 -2 L26 -2 L26 -14 L-26 -14 Z" fill="#B9874F"/><path d="M-26 -14 L26 -14 L22 -20 L-22 -20 Z" fill="#57B3AE"/>`;
const sign = () => `${shadow(8)}<path d="M0 0 L0 -40" stroke="${C.steel}" stroke-width="3"/><rect x="-16" y="-62" width="32" height="24" rx="3" fill="${C.glassL}" opacity="0.85"/><path d="M-9 -48 l6 -6 l6 6 l6 -6" stroke="#3E9E9A" stroke-width="2" fill="none"/>`;
// Schnee-Wehe (Bild der Steppe), Lärche, Findling, Grasbüschel im Schnee
const snowProp = (r) => (r < 0.3 ? ST.drift(null, Math.floor(rnd() * 2)) : r < 0.5 ? ST.larch(null, Math.floor(rnd() * 2)) : r < 0.62 ? ST.erratic(null, Math.floor(rnd() * 3)) : ST.steppetuft(null, Math.floor(rnd() * 3)));
const flakes = (inside, n, x0, y0, x1, y1, zmax) => { let o = ''; for (let i = 0; i < n; i++) { const tx = x0 + rnd() * (x1 - x0), ty = y0 + rnd() * (y1 - y0); if (!inside(tx, ty)) continue; const [x, y] = P(tx, ty, rnd() * zmax); o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd() * 1.5).toFixed(1)}" fill="#FFFFFF" opacity="0.85"/>`; } return o; };
const inPoly = (pl, x, y) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

// Glasfeld zwischen zwei Bodenpunkten a, b (Kacheln), Höhe H; Sockel, Sprossen je ~1,2 Kacheln, Querstreben, Raureif unten
function pane(a, b, H, o = {}) {
  const base = o.base ?? 10;
  let s = poly([P(...a, base), P(...b, base), P(...b, H), P(...a, H)], C.glassL, ` fill-opacity="${o.op ?? 0.28}"`);
  s += poly([P(...a, base), P(...b, base), P(...b, base + 22), P(...a, base + 22)], '#FFFFFF', ' opacity="0.45"');   // Raureif
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (o.step || 1.2)));
  for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s += line(P(...q, 0), P(...q, H), C.metal, i === 0 || i === n ? 3.5 : 2.2); }
  for (const z of o.bars || [90, 180]) s += line(P(...a, z), P(...b, z), C.metal, 1.6);
  s += poly([P(...a, 0), P(...b, 0), P(...b, base), P(...a, base)], C.concrete) + line(P(...a, H), P(...b, H), C.metalD, 4);
  return s;
}

// Grund: grün überall, Schnee in der Fläche snowPoly; Weg, Pflanzen vorne; Schnee-Objekte und Tiere hinten
function world(snowPoly, inside, wallSvg, front, view, extraBack = '') {
  let g = poly([P(-40, -40), P(60, -40), P(60, 60), P(-40, 60)], C.grass);
  for (let i = 0; i < 260; i++) { const tx = -20 + rnd() * 50, ty = -20 + rnd() * 50; if (inside(tx, ty)) continue; const r = 0.4 + rnd() * 1.0;
    g += poly(Array.from({ length: 7 }, (_, k) => P(tx + Math.cos(k / 7 * 6.28) * r, ty + Math.sin(k / 7 * 6.28) * r)), rnd() < 0.5 ? C.grassL : C.grassD, ' opacity="0.6"'); }
  g += poly(snowPoly.map((q) => P(...q)), C.snowB);
  for (let i = 0; i < 160; i++) { const tx = -30 + rnd() * 60, ty = -40 + rnd() * 50; if (!inside(tx, ty)) continue; const r = 0.5 + rnd() * 1.4;
    g += poly(Array.from({ length: 6 }, (_, k) => P(tx + Math.cos(k / 6 * 6.28 + 0.3) * r, ty + Math.sin(k / 6 * 6.28 + 0.3) * r)), rnd() < 0.5 ? C.snow : C.snowD, ' opacity="0.8"'); }
  const B = items();
  for (let i = 0; i < 140; i++) { const tx = -30 + rnd() * 60, ty = -40 + rnd() * 50; if (!inside(tx, ty) || !inside(tx + 1.2, ty + 1.2)) continue; B.put(tx, ty, snowProp(rnd()), rnd() < 0.5); }
  front.animals.forEach(([sp, tx, ty, flip, pose]) => B.put(tx, ty, fig(sp === 'm' ? MM[pose || 'idle'](0.2 + tx * 0.01) : sp === 'c' ? MM.calfIdle(0.3) : RH[pose || 'idle'](0.3)), flip));
  const F = items();
  front.put(F);
  const fl = flakes(inside, 260, -30, -40, 30, 10, 260);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')}" width="${view[2]}" height="${view[3]}"><defs>${DEFS}</defs>${g}${extraBack}${B.svg()}${fl}${wallSvg}${F.svg()}</svg>`;
}
const frontStuff = (F, ivy, extra = []) => {
  for (let i = 0; i < 40; i++) F.put(-6 + rnd() * 30, 4 + rnd() * 14, tuft());
  for (const [tx, ty, k, s] of extra) F.put(tx, ty, k === 'palm' ? palm(100 + s * 30, (rnd() - 0.5) * 24, 0) : k === 'bush' ? bush(s) : k === 'bench' ? bench() : sign(), rnd() < 0.5);
  F.put(...ivy, girl());
};
const pathAlong = (a, b, w = 1.1) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2;
  let s = poly([P(a[0] + nx, a[1] + ny), P(b[0] + nx, b[1] + ny), P(b[0] - nx, b[1] - ny), P(a[0] - nx, a[1] - ny)], C.path);
  for (let t = 0.6; t < L; t += 0.9) { const q = [a[0] + dx / L * t, a[1] + dy / L * t]; s += line(P(q[0] + nx, q[1] + ny), P(q[0] - nx, q[1] - ny), C.pathD, 1.2); } return s; };

const VIEW = (cx, cy) => { const [x, y] = P(cx, cy); return [x - 640, y - 420, 1280, 720]; };

// ---------- A: gerade Glaswand (Ebene ty = 0) ----------
function A() {
  seed = 5;
  const inside = (tx, ty) => ty < 0;
  const H = 420;
  const wall = pane([-30, 0], [40, 0], H, { step: 1.4, bars: [120, 240, 360] });
  const front = { animals: [['m', 6, -6, false], ['c', 7.6, -5.4, false], ['m', 2, -10, true, 'graze'], ['r', 11, -3.2, true], ['r', -1, -4.5, false, 'graze']],
    put: (F) => frontStuff(F, [7.2, 3.6], [[2, 3, 'bench'], [11.5, 2.4, 'sign'], [-2, 6, 'palm', 1], [15, 7, 'palm', 0], [13.5, 4.4, 'bush', 1.1], [0.5, 2.0, 'bush', 0.9]]) };
  const back = pathAlong([-6, 2.2], [20, 2.2], 1.3);
  return world([[-40, 0], [60, 0], [60, -60], [-40, -60]], inside, wall, front, VIEW(6, -1), back);
}

// ---------- B: Kuppelrand ----------
function B() {
  seed = 9;
  const cx = 2, cy = -26, R = 27, N = 40, H0 = 520;   // Mitte weit hinten, riesig
  const ring = (k, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (i + k * 0.5) / n * Math.PI * 2; return [cx + Math.cos(a) * R * Math.cos(k * 0.22), cy + Math.sin(a) * R * Math.cos(k * 0.22)]; });
  const zOf = (k) => Math.sin(k * 0.22) * H0 * 1.4;
  const foot = ring(0, N).slice(0, N);
  const inside = (tx, ty) => inPoly(foot, tx, ty);
  // nur die vorderen Scheiben (zum Betrachter): Dreiecke zwischen Ring 0 und 1 und 1 und 2
  let wall = '';
  const r0 = ring(0, N), r1 = ring(1, N), r2 = ring(2, N);
  const front = (p) => p[0] + p[1] > cx + cy + 8;
  for (let i = 0; i < N; i++) {
    const tris = [[[r0[i], 0], [r0[i + 1], 0], [r1[i], 1]], [[r0[i + 1], 0], [r1[i + 1], 1], [r1[i], 1]], [[r1[i], 1], [r1[i + 1], 1], [r2[i], 2]], [[r1[i + 1], 1], [r2[i + 1], 2], [r2[i], 2]]];
    for (const t of tris) {
      if (!t.every(([p]) => front(p))) continue;
      const q = t.map(([p, k]) => P(p[0], p[1], zOf(k)));
      wall += poly(q, C.glassL, ` fill-opacity="${0.22 + (i % 3) * 0.05}"`);
      for (let j = 0; j < 3; j++) wall += line(q[j], q[(j + 1) % 3], C.metal, 2.4);
    }
  }
  // Sockel unten
  for (let i = 0; i < N; i++) if (front(r0[i]) && front(r0[i + 1])) wall += poly([P(...r0[i], 0), P(...r0[i + 1], 0), P(...r0[i + 1], 12), P(...r0[i], 12)], C.concrete) + poly([P(...r0[i], 12), P(...r0[i + 1], 12), P(...r0[i + 1], 30), P(...r0[i], 30)], '#FFFFFF', ' opacity="0.45"');
  const fr = { animals: [['m', 4, -9, false], ['c', 5.6, -8.4, false], ['m', 0, -11, true, 'graze'], ['r', 9, -5.5, true], ['r', -4, -6, false, 'graze']],
    put: (F) => frontStuff(F, [6.4, 3.4], [[1.6, 2.8, 'bench'], [10.5, 1.6, 'sign'], [-4, 5, 'palm', 1], [14, 4, 'palm', 0], [12.5, 2.6, 'bush', 1.1], [-1, 2.4, 'bush', 0.9]]) };
  const back = pathAlong([-8, 2.4], [18, 0.4], 1.3);
  return world(foot, inside, wall, fr, VIEW(5, -2), back);
}

// ---------- C: Knickwand mit gläsernem Erker in den Schnee ----------
function Cw() {
  seed = 13;
  const H = 360;
  // Wand als Linienzug (vorne grün), Erker von x 4..9 bis ty -4
  const Wl = [[-30, 1], [2, 1], [4, -0.2], [4, -4], [9, -4], [9, -0.2], [11, 1], [24, -1], [40, -1]];
  const foot = [...Wl, [40, -60], [-30, -60]];
  const inside = (tx, ty) => inPoly(foot, tx, ty) && !(tx > 4 && tx < 9 && ty > -4 && ty < 1);
  let wall = '';
  for (let i = 0; i < Wl.length - 1; i++) {
    const a = Wl[i], b = Wl[i + 1], erker = i >= 2 && i <= 5;
    wall += pane(a, b, erker ? 130 : H, { step: 1.3, bars: erker ? [70] : [120, 240] });
  }
  wall += poly([P(4, -4, 130), P(9, -4, 130), P(9, -0.2, 130), P(4, -0.2, 130)], C.glassL, ' fill-opacity="0.35"');   // Glasdach des Erkers
  wall += line(P(4, -4, 130), P(9, -4, 130), C.metalD, 3) + line(P(9, -4, 130), P(9, -0.2, 130), C.metalD, 3);
  const erkerFloor = poly([P(4.1, -3.9), P(8.9, -3.9), P(8.9, 0.8), P(4.1, 0.8)], '#C9A97A');
  const fr = { animals: [['m', 2, -9, false], ['c', 3.6, -8.4, false], ['m', 11, -10, true, 'graze'], ['r', 12.5, -4, true], ['r', -2, -4, false, 'graze']],
    put: (F) => { frontStuff(F, [6.6, -1.8], [[5.4, -0.8, 'bench'], [13, 3.4, 'sign'], [-2, 6, 'palm', 1], [16, 6, 'palm', 0], [14, 2.4, 'bush', 1.1], [0, 3.2, 'bush', 0.9]]); } };
  const back = pathAlong([-6, 3.2], [20, 3.2], 1.3) + pathAlong([6.5, 3.2], [6.5, 0.8], 1.2) + erkerFloor;
  return world(foot, inside, wall, fr, VIEW(6, -2), back);
}

// ---------- D: Sockelwand mit Tor ----------
function D() {
  seed = 17;
  const H = 400, G0 = 6, G1 = 9.5;   // Tor zwischen G0 und G1
  const inside = (tx, ty) => ty < 0;
  let wall = pane([-30, 0], [G0, 0], H, { base: 60, step: 1.6, bars: [200, 300] }) + pane([G1, 0], [40, 0], H, { base: 60, step: 1.6, bars: [200, 300] });
  // Betonsockel hoch, Tor mit Rahmen und Rolltor (halb offen), über dem Tor Glas
  for (const [a, b] of [[[-30, 0], [G0, 0]], [[G1, 0], [40, 0]]]) wall += poly([P(...a, 0), P(...b, 0), P(...b, 60), P(...a, 60)], C.concrete) + line(P(...a, 60), P(...b, 60), C.concreteD, 3);
  wall += pane([G0, 0], [G1, 0], H, { base: 130, step: 1.75, bars: [250] });
  wall += poly([P(G0, 0, 70), P(G1, 0, 70), P(G1, 0, 130), P(G0, 0, 130)], C.metalL);
  for (let z = 76; z < 130; z += 8) wall += line(P(G0, 0, z), P(G1, 0, z), C.metal, 1.4);
  wall += poly([P(G0 - 0.3, 0, 0), P(G0, 0, 0), P(G0, 0, 136), P(G0 - 0.3, 0, 136)], '#E8B84E') + poly([P(G1, 0, 0), P(G1 + 0.3, 0, 0), P(G1 + 0.3, 0, 136), P(G1, 0, 136)], '#E8B84E') + poly([P(G0 - 0.3, 0, 130), P(G1 + 0.3, 0, 130), P(G1 + 0.3, 0, 140), P(G0 - 0.3, 0, 140)], '#E8B84E');
  // Schnee weht unter dem Tor heraus auf den grünen Boden
  let spill = poly([P(G0, 0), P(G1, 0), P(G1 - 0.4, 1.4), P(G0 + 1.6, 2.1), P(G0 + 0.3, 1.0)], C.snow, ' opacity="0.9"');
  for (let i = 0; i < 18; i++) { const [x, y] = P(G0 + rnd() * (G1 - G0), rnd() * 2.6); spill += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd() * 2).toFixed(1)}" fill="#FFFFFF"/>`; }
  const fr = { animals: [['m', 5, -7, false], ['c', 6.6, -6.4, false], ['m', 0, -11, true, 'graze'], ['r', 11, -4, true], ['r', -2, -4, false, 'graze']],
    put: (F) => frontStuff(F, [10.6, 3.4], [[2, 2.8, 'bench'], [12.5, 1.8, 'sign'], [-2, 6, 'palm', 1], [16, 6, 'palm', 0], [14.5, 3.6, 'bush', 1.1], [0.4, 1.8, 'bush', 0.9]]) };
  const back = pathAlong([-6, 2.4], [20, 2.4], 1.3) + pathAlong([7.75, 2.4], [7.75, 0], 2.6) + spill;
  return world([[-40, 0], [60, 0], [60, -60], [-40, -60]], inside, wall, fr, VIEW(6, -1), back);
}

module.exports = { P, poly, line, box, pane, world, items, frontStuff, pathAlong, bush, tuft, bench, sign, inPoly, fig, C, MM, RH, palm, girl, shadow, DEFS,
  rnd: () => rnd(), setSeed: (v) => { seed = v; }, VIEW };
if (require.main === module) {
const parts = [['A Gerade Glaswand', A()], ['B Kuppelrand', B()], ['C Knickwand mit Erker', Cw()], ['D Wand mit Tor', D()]];
const W = 860, Hh = 500;
let out = '';
parts.forEach(([title, svg], i) => {
  const inner = svg.replace(/^<svg [^>]*>/, '').replace(/<\/svg>$/, '');
  const vb = svg.match(/viewBox="([^"]+)"/)[1];
  const ox = (i % 2) * W, oy = Math.floor(i / 2) * (Hh + 34);
  out += `<svg x="${ox}" y="${oy + 34}" width="${W - 10}" height="${Hh}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${inner}</svg><text x="${ox + 12}" y="${oy + 26}" font-family="Segoe UI, sans-serif" font-size="22" fill="${C.ink}">${title}</text>`;
});
fs.writeFileSync(path.join(__dirname, 'schnee-wand.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * 2} ${(Hh + 34) * 2}" width="${W * 2}" height="${(Hh + 34) * 2}"><rect width="100%" height="100%" fill="#EEF2F3"/>${out}</svg>`);
console.log('ok');
}
