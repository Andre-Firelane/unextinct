// Stil-Test (plan.md 8d.1): das weite Tal der Zuflucht, Schrägsicht von oben wie im Spiel, weit herausgezoomt.
// Kurzes Bild nach jeder Heimkehr (~2 s): ein neues Tier läuft aus dem Tor ins Tal. Später auch Hauptmenü und großer Moment nach Lauf 1.
// Vier Entwürfe: A Kessel · B See · C Weite mit Dunst · D Zonen (Tropen, Wiese, später Schnee), Station winzig am Berg.
// Aufruf: node tal-panorama.cjs → tal-panorama-A..D.png und tal-panorama.png (alle vier)
const fs = require('fs');
const path = require('path');
const { DEFS } = require('./chars.cjs');
const FIG = { dodo: require('./dodo.cjs'), tortoise: require('./tortoise.cjs'), hippo: require('./hippo.cjs'), lemur: require('./lemur.cjs'), mammoth: require('./mammoth.cjs'), rhino: require('./rhino.cjs') };

const P = (tx, ty, z = 0) => [(tx - ty) * 32, (tx + ty) * 16 - z];
const pts = (a) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const isoCircle = (cx, cy, r, z = 0, n = 32, ry = r, wob = 0) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2, k = 1 + wob * Math.sin(t * 3 + cx) * Math.cos(t * 2 + cy);
  return P(cx + r * k * Math.cos(t), cy + ry * k * Math.sin(t), z);
});
let seed = 5;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const C = {
  ink: '#2C3A44', cream: '#F7EEDC', coral: '#E9876D', ochre: '#E8B84E',
  grass: '#7FAE68', grassL: '#93BF76', grassD: '#6C9A5A', meadow: '#A3C982',
  leaf: '#4E8F5E', leafL: '#6AA873', leafD: '#3B7350', trunk: '#8C6440', trunkD: '#6F4E31',
  water: '#56B2A9', waterD: '#3A968F', foam: '#BFE3D6', glow: '#B8F3EA', metal: '#5D6F7A', steel: '#3A4650',
  rock: '#8E8676', rockA: '#857D6E', rockL: '#ABA393', rockS: '#7A7366', rockSA: '#716A5E', snow: '#EEF3F4', snowD: '#CFDCE0',
};
const LEAVES = [[C.leaf, C.leafL, C.leafD], ['#5B9A55', '#78B46A', '#457A45'], ['#3F7F5A', '#58996C', '#2F6448'], ['#6A9A4A', '#86B25E', '#527A3A']];
const shadow = (rx) => `<ellipse rx="${rx}" ry="${rx * 0.32}" fill="${C.ink}" opacity="0.16"/>`;
const tree = (v = 0) => { const [m, l, d] = LEAVES[v % 4]; return `${shadow(30)}
  <path d="M-4 0 L-3 -38 L3 -38 L4 0 Z" fill="${C.trunk}"/><path d="M0 0 L0 -38 L3 -38 L4 0 Z" fill="${C.trunkD}"/>
  <path d="M-34 -48 L-22 -78 L0 -92 L24 -80 L34 -52 L22 -32 L-20 -30 Z" fill="${m}"/>
  <path d="M-34 -48 L-22 -78 L0 -92 L-4 -66 L-18 -50 Z" fill="${l}"/><path d="M34 -52 L22 -32 L-2 -34 L12 -52 Z" fill="${d}"/>`; };
const broad = (v = 1) => { const [m, l, d] = LEAVES[v % 4]; return `${shadow(40)}
  <path d="M-5 0 L-4 -30 L4 -30 L5 0 Z" fill="${C.trunkD}"/>
  <path d="M-52 -40 L-36 -66 L-6 -74 L22 -72 L50 -54 L46 -36 L14 -26 L-30 -26 Z" fill="${m}"/>
  <path d="M-52 -40 L-36 -66 L-6 -74 L-12 -54 L-34 -40 Z" fill="${l}"/><path d="M50 -54 L46 -36 L14 -26 L22 -44 Z" fill="${d}"/>`; };
const pine = (snow) => `${shadow(22)}<path d="M-3 0 L-3 -14 L3 -14 L3 0 Z" fill="${C.trunkD}"/>
  <path d="M-24 -14 L0 -70 L24 -14 Z" fill="#3F6E55"/><path d="M-24 -14 L0 -70 L-2 -14 Z" fill="#4E8064"/>
  ${snow ? `<path d="M-12 -42 L0 -70 L12 -42 L6 -46 L0 -40 L-6 -46 Z" fill="${C.snow}"/>` : ''}`;
const palm = (h = 90, lean = 10) => `${shadow(18)}<path d="M-3 0 Q${lean / 2} ${-h / 2} ${lean} ${-h} L${lean + 4} ${-h} Q${lean / 2 + 4} ${-h / 2} 3 0 Z" fill="${C.trunk}"/>
  <g transform="translate(${lean + 2} ${-h})">${[-150, -110, -70, -30, 10, 160].map((a, i) => `<path d="M0 0 Q${Math.cos(a * Math.PI / 180) * 22} ${Math.sin(a * Math.PI / 180) * 22 - 8} ${Math.cos(a * Math.PI / 180) * 40} ${Math.sin(a * Math.PI / 180) * 40 + 6} Q${Math.cos(a * Math.PI / 180) * 20} ${Math.sin(a * Math.PI / 180) * 20} 0 4 Z" fill="${i % 2 ? '#3D8A6E' : '#2F7A60'}"/>`).join('')}</g>`;
const shrub = (v = 0) => { const [m, l] = LEAVES[v % 4]; return `${shadow(18)}<path d="M-18 0 L-16 -14 L-4 -22 L10 -20 L18 -8 L16 0 Z" fill="${m}"/><path d="M-16 -14 L-4 -22 L-2 -12 L-12 -6 Z" fill="${l}"/>`; };
const boulder = () => `${shadow(18)}<path d="M-18 0 L-14 -14 L-2 -20 L12 -16 L18 -4 L14 2 L-14 2 Z" fill="#A99A80"/><path d="M-14 -14 L-2 -20 L12 -16 L4 -10 L-8 -9 Z" fill="#C8BA9C"/>`;
const tuft = () => `<path d="M-6 0 L-4 -9 L-1 0 Z M-2 0 L1 -12 L3 0 Z M2 0 L7 -8 L6 0 Z" fill="${C.grassD}"/>`;
const flowers = () => [[-8, -2, C.ochre], [4, 1, C.cream], [10, -3, C.coral]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/>`).join('');

// Tiere: echte Figuren, Rückenansicht läuft weg vom Betrachter
const animal = (sp, s, kind = 'idle', p = 0) => { const M = FIG[sp]; const f = kind === 'walkBack' && M.walkBack ? M.walkBack(p) : kind === 'walk' && M.walk ? M.walk(p) : (M.idle || M.pose)(p); return `<g transform="scale(${s})">${f}</g>`; };
const heart = (x, y, s = 1, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4 C-8 -2 -8 -9 -3 -9 C-1 -9 0 -7 0 -6 C0 -7 1 -9 3 -9 C8 -9 8 -2 0 4 Z" fill="${C.coral}" opacity="${o}"/>`;
const dust = (n = 3) => Array.from({ length: n }, (_, i) => `<ellipse cx="${18 + i * 12}" cy="${-2 - i * 3}" rx="${7 - i}" ry="${4 - i * 0.6}" fill="${C.cream}" opacity="${0.75 - i * 0.2}"/>`).join('');

// Szene: Objekte nach Fußpunkt sortiert
const scene = () => { const objs = []; return {
  put: (tx, ty, svg, flip = false, s = 1) => { const [x, y] = P(tx, ty); objs.push({ x, y, svg: `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${flip ? -s : s} ${s})">${svg}</g>` }); },
  svg: () => objs.sort((a, b) => a.y - b.y).map((o) => o.svg).join('\n'),
}; };

// Felswand: Schichten mit heller Kante, oben mit Gras-/Waldkante; at(u, z) → Bildpunkt
const wall = (at, u0, u1, z0, z1, base, alt, top = C.leafD) => {
  let s = '', z = z0, k = 0; const n = Math.max(2, Math.round((u1 - u0) / 1.5)), us = Array.from({ length: n + 1 }, (_, i) => u0 + (u1 - u0) * i / n);
  let prev = us.map(() => z0);
  while (z < z1 - 1) {
    z += 40 + rnd() * 50; const done = z >= z1 - 20;
    const cur = us.map((u, i) => done ? z1 + Math.sin(u * 1.3) * 18 + Math.cos(u * 0.7) * 22 : z + (rnd() - 0.5) * 18);
    s += poly([...us.map((u, i) => at(u, prev[i])), ...us.map((u, i) => at(u, cur[i])).reverse()], k++ % 2 ? alt : base);
    if (!done) s += poly([...us.map((u, i) => at(u, cur[i])), ...us.map((u, i) => at(u, cur[i] - 5)).reverse()], C.rockL, ' opacity="0.7"');
    else s += poly([...us.map((u, i) => at(u, cur[i] + 16)), ...us.map((u, i) => at(u, cur[i] - 6)).reverse()], top);
    prev = cur;
  }
  for (let i = 0; i < (u1 - u0) * 0.6; i++) { const u = u0 + rnd() * (u1 - u0), zz = z0 + 40 + rnd() * (z1 - z0 - 80); const [x, y] = at(u, zz);
    s += `<path d="M${x} ${y} l${(rnd() - 0.5) * 6} 12 l${(rnd() - 0.5) * 6} 14" stroke="#635C51" stroke-width="1.6" fill="none"/>`;
    if (rnd() < 0.5) s += `<path transform="translate(${x + 6} ${y + 30})" d="M0 0 L-12 -5 L-4 -2 Z M0 0 L2 -12 L3 -2 Z M0 0 L12 -6 L4 -1 Z" fill="${C.leaf}"/>`; }
  return s;
};
// Wasserfall an der Wand bei u, mit Becken
const fall = (at, u, z1, w = 0.8) => { const [a, b, c, d] = [at(u - w / 2, z1), at(u + w / 2, z1), at(u + w / 2, 0), at(u - w / 2, 0)];
  return poly([a, b, c, d], C.water) + poly([at(u - w / 6, z1), at(u + w / 6, z1), at(u + w / 6, 0), at(u - w / 6, 0)], C.foam, ' opacity="0.8"'); };
// offenes Tor im Fels (u0..u1 auf der Wand), Schiebetüren offen, Licht fällt hinaus
const gate = (at, u0, u1, h = 90) => {
  const m = (u0 + u1) / 2, frame = [at(u0, 0), at(u1, 0), at(u1, h), at(m + (u1 - u0) * 0.3, h + 24), at(m - (u1 - u0) * 0.3, h + 24), at(u0, h)];
  return poly(frame, '#2A3238') + poly([at(u0 + 0.15, 0), at(u1 - 0.15, 0), at(u1 - 0.15, h - 6), at(u0 + 0.15, h - 6)], C.glow, ' opacity="0.45"') +
    poly([at(u0 - 0.35, 0), at(u0 + 0.12, 0), at(u0 + 0.12, h), at(u0 - 0.35, h)], C.metal) + poly([at(u1 - 0.12, 0), at(u1 + 0.35, 0), at(u1 + 0.35, h), at(u1 - 0.12, h)], C.metal) +
    poly(frame, 'none', ` stroke="${C.metal}" stroke-width="5" stroke-linejoin="round"`) + `<polyline points="${pts([at(u0 + 0.2, h + 10), at(u1 - 0.2, h + 10)])}" stroke="${C.glow}" stroke-width="3"/>`;
};
// Lichtkegel vor dem Tor auf dem Boden
const gateLight = (tx0, tx1, ty0, depth) => poly([P(tx0, ty0), P(tx1, ty0), P(tx1 + 0.6, ty0 + depth), P(tx0 - 0.6, ty0 + depth)], C.glow, ' opacity="0.18"');
// Bach entlang einer Punktliste
const brook = (list, w = 0.55) => poly([...list.map(([x, y]) => P(x - w - 0.2, y)), ...list.slice().reverse().map(([x, y]) => P(x + w + 0.2, y))], C.foam) +
  poly([...list.map(([x, y]) => P(x - w, y)), ...list.slice().reverse().map(([x, y]) => P(x + w, y))], C.water);
const lake = (cx, cy, r, ry) => poly(isoCircle(cx, cy, r + 0.5, 0, 40, ry + 0.5, 0.08), C.foam) + poly(isoCircle(cx, cy, r, 0, 40, ry, 0.08), C.water) +
  poly(isoCircle(cx - r * 0.15, cy - ry * 0.15, r * 0.6, 0, 30, ry * 0.5, 0.1), C.waterD, ' opacity="0.35"');
// Wiese: Grundfläche + Flecken
const ground = (cols, n = 420, area = [-6, -6, 70, 70]) => {
  let s = poly([P(-60, -60), P(120, -60), P(120, 120), P(-60, 120)], cols[0]);
  for (let i = 0; i < n; i++) { const tx = area[0] + rnd() * (area[2] - area[0]), ty = area[1] + rnd() * (area[3] - area[1]);
    s += poly(isoCircle(tx, ty, 0.8 + rnd() * 2.6, 0, 8, undefined, 0.15), cols[1 + (i % (cols.length - 1))], ' opacity="0.55"'); }
  return s;
};
// Hügel: flache Kuppe als zwei Flächen (Licht von links)
const hill = (cx, cy, r, h, col, colD) => {
  const ring = isoCircle(cx, cy, r, 0, 28, r * 0.8), top = P(cx, cy, h);
  let s = ''; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; s += poly([a, b, top], i < ring.length / 2 ? colD : col); }
  return s;
};

// Ansicht rendern: Kamera auf Kachel (cx, cy), Zoom z
const view = (name, label, cx, cy, zoom, bg, body, haze = '') => {
  const [x, y] = P(cx, cy), W = 1600, H = 900, w = W / zoom, h = H / zoom;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(x - w / 2).toFixed(1)} ${(y - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${W}" height="${H}">
<defs>${DEFS}<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCE8E4" stop-opacity="0.95"/><stop offset="0.12" stop-color="#DCE8E4" stop-opacity="0.5"/><stop offset="0.3" stop-color="#DCE8E4" stop-opacity="0"/></linearGradient></defs>
<rect x="${x - w}" y="${y - h}" width="${w * 2}" height="${h * 2}" fill="${bg}"/>${body}${haze ? `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="url(#haze)"/>` : ''}
<g transform="translate(${x - w / 2 + 14 / zoom} ${y - h / 2 + 14 / zoom}) scale(${1 / zoom})"><rect width="${label.length * 8.6 + 30}" height="28" fill="${C.cream}"/><text x="12" y="20" font-family="Bahnschrift, Barlow, sans-serif" font-size="16" fill="${C.ink}">${label}</text></g></svg>`;
  fs.writeFileSync(path.join(__dirname, `${name}.svg`), svg);
  return { name, svg };
};

// Ankömmling: läuft aus dem Tor (tx, ty) ins Tal, mit Staub und Herzen
const arrival = (S, sp, tx, ty, s, p = 0.25) => {
  S.put(tx, ty, animal(sp, s, 'walk', p) + `<g transform="scale(${s})">${dust()}</g>` + heart(-10 * s, -80 * s, 1.3 * s, 0.95) + heart(8 * s, -98 * s, 1 * s, 0.75) + heart(-22 * s, -100 * s, 0.8 * s, 0.6));
};
// Bewohner verstreut: [sp, tx, ty, s, flip]
const residents = (S, list) => list.forEach(([sp, tx, ty, s, flip, kind]) => S.put(tx, ty, animal(sp, s * 1.5, kind || 'idle', rnd()), flip));
// Bäume als Wäldchen
const grove = (S, cx, cy, r, n, kinds = [tree, broad], avoid = () => false) => {
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r, tx = cx + Math.cos(a) * d, ty = cy + Math.sin(a) * d * 0.9;
    if (avoid(tx, ty)) continue; S.put(tx, ty, kinds[Math.floor(rnd() * kinds.length)](Math.floor(rnd() * 4)), rnd() < 0.5, 0.75 + rnd() * 0.4); }
};
const sprinkle = (S, n, area, f, avoid = () => false) => { for (let i = 0; i < n; i++) { const tx = area[0] + rnd() * (area[2] - area[0]), ty = area[1] + rnd() * (area[3] - area[1]); if (!avoid(tx, ty)) S.put(tx, ty, f(), rnd() < 0.5, 0.6 + rnd() * 0.5); } };

const out = [];
const WL = (u, z) => P(0, u, z), WR = (u, z) => P(u, 0, z);   // linke Wand (x=0), rechte Wand (y=0)

// ---------- A: Kessel ----------
{ seed = 11;
  const S = scene(); let b = ground([C.grass, C.grassL, C.meadow, C.grassD], 520, [0, 0, 50, 50]);
  const br = []; for (let i = 0; i <= 40; i++) br.push([22 + Math.sin(i * 0.32) * 3 + i * 0.12, 0.6 + i * 1.0]);
  b += brook(br);
  b += gateLight(7, 10, 0, 4);
  const avoid = (tx, ty) => br.some(([x, y]) => Math.hypot(x - tx, y - ty) < 1.6) || (tx > 5 && tx < 14 && ty < 9);
  grove(S, 4, 22, 6, 30, [tree, broad], avoid); grove(S, 34, 6, 7, 30, [tree, broad], avoid); grove(S, 16, 34, 5, 18, [tree, broad], avoid); grove(S, 34, 30, 5, 14, [tree, broad], avoid);
  sprinkle(S, 60, [1, 1, 44, 44], tuft, avoid); sprinkle(S, 20, [6, 10, 36, 36], flowers, avoid); sprinkle(S, 10, [2, 2, 44, 44], boulder, avoid); sprinkle(S, 16, [2, 2, 44, 44], () => shrub(Math.floor(rnd() * 4)), avoid);
  residents(S, [['dodo', 18, 14, 0.55], ['dodo', 19.2, 15.4, 0.55, true], ['dodo', 17.4, 16, 0.5], ['tortoise', 26, 20, 0.5, true], ['tortoise', 28, 22, 0.45],
    ['hippo', 22.6, 24, 0.42, true], ['lemur', 6, 19, 0.5], ['dodo', 30, 14, 0.5, true]]);
  arrival(S, 'dodo', 10.5, 9.0, 1.3);
  const walls = wall(WL, -10, 50, 0, 760, C.rock, C.rockA) + wall(WR, 0, 60, 0, 760, C.rockS, C.rockSA) + fall(WR, 22, 760) + gate(WR, 7, 10);
  b += walls + poly(isoCircle(22.1, 1.2, 1.4, 0, 24), C.foam);
  out.push(view('tal-panorama-A', 'A · Kessel: Wände ringsum, Bach vom Wasserfall, Wäldchen und Wiesen', 15, 13, 0.95, '#9FC6D6', b + S.svg()));
}

// ---------- B: See ----------
{ seed = 23;
  const S = scene(); let b = ground([C.grass, C.grassL, C.meadow, C.grassD], 520, [0, 0, 50, 50]);
  b += lake(22, 22, 7, 5.4);
  const br = []; for (let i = 0; i <= 14; i++) br.push([28 + Math.sin(i * 0.5) * 1.2, 0.6 + i * 1.0]);
  b += brook(br, 0.45);
  b += gateLight(6, 9, 0, 4);
  const inLake = (tx, ty) => Math.hypot((tx - 22) / 8, (ty - 22) / 6.4) < 1 || br.some(([x, y]) => Math.hypot(x - tx, y - ty) < 1.4) || (tx > 4 && tx < 13 && ty < 8);
  S.put(22.5, 21.5, palm(80, 12) , false, 0.7); S.put(21.6, 22.2, shrub(1), false, 0.7);   // kleine Insel
  b += poly(isoCircle(22, 22, 1.3, 0, 20, 1.1, 0.1), '#E2D2A6') + poly(isoCircle(22, 22, 1.0, 0, 20, 0.85, 0.1), C.grassL);
  grove(S, 6, 24, 6, 34, [tree, broad], inLake); grove(S, 38, 10, 7, 30, [tree, broad], inLake); grove(S, 30, 38, 6, 26, [tree, broad], inLake);
  sprinkle(S, 70, [1, 1, 44, 44], tuft, inLake); sprinkle(S, 26, [4, 4, 40, 40], flowers, inLake); sprinkle(S, 12, [2, 2, 44, 44], boulder, inLake);
  residents(S, [['hippo', 18.6, 27.6, 0.45], ['hippo', 20, 28.6, 0.4, true], ['dodo', 14, 14, 0.5], ['dodo', 15, 13, 0.5, true], ['tortoise', 28, 16, 0.48, true],
    ['tortoise', 29.6, 17.4, 0.42], ['lemur', 8, 21, 0.5, true], ['dodo', 31, 26, 0.5]]);
  arrival(S, 'dodo', 9.5, 8.5, 1.3);
  b += wall(WL, -10, 50, 0, 700, C.rock, C.rockA) + wall(WR, 0, 60, 0, 700, C.rockS, C.rockSA) + fall(WR, 28, 700, 0.6) + gate(WR, 6, 9);
  out.push(view('tal-panorama-B', 'B · See in der Mitte: Flusspferde am Ufer, kleine Palmeninsel', 16, 15, 0.9, '#9FC6D6', b + S.svg()));
}

// ---------- C: Weite mit Dunst ----------
{ seed = 37;
  const S = scene(); let b = ground([C.grass, C.grassL, C.meadow, C.grassD], 900, [0, 0, 90, 90]);
  const br = []; for (let i = 0; i <= 80; i++) br.push([30 + Math.sin(i * 0.18) * 6 + i * 0.25, 0.6 + i * 1.0]);
  b += brook(br, 0.7);
  b += gateLight(4, 7, 0, 5);
  const avoid = (tx, ty) => br.some(([x, y]) => Math.hypot(x - tx, y - ty) < 1.8) || (tx > 2 && tx < 11 && ty < 9);
  for (const [cx, cy, r, n] of [[8, 26, 7, 40], [40, 8, 8, 40], [22, 46, 9, 40], [50, 34, 8, 36], [62, 14, 10, 40], [34, 64, 10, 40], [66, 50, 10, 40]]) grove(S, cx, cy, r, n, [tree, broad], avoid);
  sprinkle(S, 120, [1, 1, 80, 80], tuft, avoid); sprinkle(S, 30, [4, 4, 60, 60], flowers, avoid); sprinkle(S, 16, [2, 2, 70, 70], boulder, avoid);
  b += hill(70, 70, 14, 120, '#86B072', '#78A266') + hill(48, 78, 10, 80, '#8DB679', '#7EA86C');
  residents(S, [['dodo', 16, 14, 0.55], ['dodo', 17.2, 15, 0.5, true], ['tortoise', 24, 22, 0.5], ['hippo', 34, 28, 0.45, true], ['lemur', 10, 20, 0.5],
    ['dodo', 44, 22, 0.5, true], ['tortoise', 52, 40, 0.5]]);
  arrival(S, 'dodo', 8, 9.5, 1.3);
  // Wände nur hinten links/rechts, weit weg; rechts geht das Tal hinter der Biegung weiter
  b += wall(WL, -10, 60, 0, 900, C.rock, C.rockA) + wall(WR, 0, 52, 0, 900, C.rockS, C.rockSA) + gate(WR, 4, 7) + fall(WL, 30, 900, 0.7);
  out.push(view('tal-panorama-C', 'C · Weite: das Tal zieht sich in die Ferne, Dunst hinten, Hügel', 14, 16, 0.72, '#B9D3D8', b + S.svg(), true));
}

// ---------- D: Zonen (Andre 11. Dezember 2026: D, Schneebereich größer, mit hoher Glas-Knickwand wie im Schneegehege; alle Tiere gleich groß) ----------
// Auch fürs Spiel (tools/build-art.cjs → art/valley.svg, art/valley-glass.svg, art/valley-frost.svg; src/scenes/ValleyScene.js):
// dort laufen die geretteten Tiere lebendig auf den Plätzen (SPOTS); vor ihnen stehen keine Bäume.
// Plätze je Zone (Kacheln): Tropen (Lemur, Papagei, Flughund, Skink), Wiese (Dodo, Schildkröte, Ralle, Elefantenvogel), Bach (Flusspferd),
// Schnee hinter der Glaswand (Eiszeit). Tore: Tor im Fels, aus dem der Neuankömmling läuft (from → to).
const VALLEY = {
  view: [19, 15, 0.72],
  spots: { tropic: [[6, 21], [9, 27], [4, 30], [10, 33]], meadow: [[15, 11], [21, 20], [9, 13], [24, 27], [18, 30], [27, 22]], water: [[10.4, 19.5], [15.6, 29]],
    snow: [[30, 6], [36, 9], [43, 15], [34, 3], [47, 10]] },
  gates: { meadow: { from: [5.5, 0.6], to: [6.2, 6.2] }, snow: { from: [28.5, 0.6], to: [29, 5.6] } },
};
const valleyD = (o = {}) => {
  seed = 51;
  const ST = require('./eis-steppe.cjs').STEPPE;
  const S = scene(), SN = scene(); let b = ground([C.grass, C.grassL, C.meadow, C.grassD], 520, [0, 0, 50, 50]);
  // vor den Plätzen der Tiere keine Bäume (sonst liefen sie im Spiel über die Kronen)
  const spots = Object.values(VALLEY.spots).flat();
  const free = (tx, ty) => spots.some(([sx, sy]) => { const f = (tx + ty) - (sx + sy), l = Math.abs((tx - ty) - (sx - sy)); return (f > -1.5 && f < 4.5 && l < 2.6) || Math.hypot(tx - sx, ty - sy) < 1.8; });
  // Tropen links (dunkler Boden)
  b += poly(isoCircle(5, 30, 12, 0, 30, 12, 0.12), '#5E8A52', ' opacity="0.8"');
  // Schnee hinten rechts: Knickwand aus Glas (Linienzug), dahinter Schnee bis an die Felswand
  const KW = [[19, 0], [19, 8], [25, 13], [34, 13], [38, 19], [60, 19]];
  const inSnow = (tx, ty) => { if (ty < 0) return false; for (let i = 0; i < KW.length - 1; i++) { const [x0, y0] = KW[i], [x1, y1] = KW[i + 1];
    if (ty >= Math.min(y0, y1) && ty <= Math.max(y0, y1) && y1 !== y0) { const xx = x0 + (x1 - x0) * (ty - y0) / (y1 - y0); if (tx > xx) return true; }
    if (y0 === y1 && Math.abs(ty - y0) < 0.01) return tx > x0; } return ty < 19 && tx > 38; };
  const SNOW = ['#F3F5F3', '#E4EBEE', '#DCE5EA'];
  b += poly([...KW.map(([x, y]) => P(x, y)), P(70, 19), P(70, 0)], SNOW[1]);
  for (let i = 0; i < 360; i++) { const tx = 19 + rnd() * 42, ty = rnd() * 19; if (!inSnow(tx, ty) || !inSnow(tx - 0.8, ty + 0.8)) continue; b += poly(isoCircle(tx, ty, 0.5 + rnd() * 1.4, 0, 7), SNOW[i % 3]); }
  // Bach vom Wasserfall, schlängelt sich nach vorn
  const br = []; for (let i = 0; i <= 40; i++) br.push([13 + Math.sin(i * 0.3) * 2.5, 0.6 + i * 1.0]);
  b += brook(br);
  b += gateLight(4, 7, 0, 4) + gateLight(27, 30, 0, 4);
  const avoid = (tx, ty) => br.some(([x, y]) => Math.hypot(x - tx, y - ty) < 1.6) || (tx > 2 && tx < 11 && ty < 9) || inSnow(tx + 1.2, ty - 1.2) && !inSnow(tx - 1.2, ty + 1.2) || (o.game && free(tx, ty));
  const trop = (tx, ty) => Math.hypot(tx - 5, ty - 30) < 11;
  grove(S, 5, 30, 10, 60, [() => palm(70 + rnd() * 40, (rnd() - 0.5) * 20), tree, broad], avoid);
  grove(S, 28, 32, 6, 20, [tree, broad], (tx, ty) => avoid(tx, ty) || trop(tx, ty) || inSnow(tx, ty));
  grove(S, 17, 24, 4, 10, [tree, broad], (tx, ty) => avoid(tx, ty) || inSnow(tx, ty));
  if (o.game) { grove(S, 5, 30, 10, 50, [() => palm(70 + rnd() * 40, (rnd() - 0.5) * 20), tree, broad], avoid); grove(S, 20, 36, 5, 16, [tree, broad], (tx, ty) => avoid(tx, ty) || trop(tx, ty)); grove(S, 24, 14, 3, 8, [tree, broad], (tx, ty) => avoid(tx, ty) || inSnow(tx, ty)); grove(S, 2, 18, 3, 14, [tree, broad], (tx, ty) => avoid(tx, ty) || inSnow(tx, ty)); grove(S, 30, 38, 5, 16, [tree, broad], (tx, ty) => avoid(tx, ty) || inSnow(tx, ty)); }
  sprinkle(S, 60, [1, 1, 44, 44], tuft, (tx, ty) => avoid(tx, ty) || inSnow(tx, ty)); sprinkle(S, 24, [10, 10, 36, 36], flowers, (tx, ty) => avoid(tx, ty) || inSnow(tx, ty));
  // Schnee: Lärchen, Findlinge, Zwergweiden, Wehen (dieselben Bilder wie auf der Mammutsteppe)
  for (let i = 0; i < 130; i++) { const tx = 20 + rnd() * 34, ty = rnd() * 19; if (!inSnow(tx - 1, ty + 1) || (o.game && (free(tx, ty) || (tx > 26 && tx < 31 && ty < 7)))) continue;
    const r = rnd(), v = Math.floor(rnd() * 3); const svg = r < 0.35 ? ST.larch(null, v % 2) : r < 0.5 ? ST.erratic(null, v) : r < 0.65 ? ST.willow(null, v % 2) : r < 0.85 ? ST.drift(null, v % 2) : ST.steppetuft(null, v);
    SN.put(tx, ty, svg, rnd() < 0.5); }
  if (!o.game) {   // Vorschaubild: Tiere gezeichnet, im Spiel laufen sie lebendig
    const A = 0.8;
    residents(S, [['lemur', 4, 26, A / 1.5], ['lemur', 7, 31, A / 1.5, true], ['dodo', 15, 16, A / 1.5], ['dodo', 16.2, 17, A / 1.5, true], ['tortoise', 24, 20, A / 1.5],
      ['hippo', 17.8, 25, A / 1.5, true], ['dodo', 27, 25, A / 1.5]]);
    SN.put(28, 6, animal('mammoth', A * 0.75, 'idle', 0.2)); SN.put(30.5, 7.5, animal('mammoth', A * 0.75, 'idle', 0.6), true);
    SN.put(29.4, 8.6, `<g transform="scale(${A * 0.75})">${FIG.mammoth.calfIdle(0.4)}</g>`); SN.put(40, 13, animal('rhino', A * 0.75, 'idle', 0.3), true);
    arrival(S, 'dodo', 7.5, 8.5, A);
  }
  b += wall(WL, -10, 50, 0, 760, C.rock, C.rockA) + wall(WR, 0, 60, 0, 760, C.rockS, C.rockSA, '#DCE5EA') + fall(WR, 13, 760) + gate(WR, 4, 7) + gate(WR, 27, 30);
  // Knickwand: volle Höhe, Raureif unten, Sockel, Pfosten. frost: Eiszeit noch nicht frei, man sieht nicht hindurch
  const GH = 300, pane = (a, c, frost) => { let s2 = poly([P(...a, 8), P(...c, 8), P(...c, GH), P(...a, GH)], frost ? '#EEF4F5' : '#C4ECE6', ` fill-opacity="${frost ? 0.94 : 0.24}"`) +
    poly([P(...a, 8), P(...c, 8), P(...c, 26), P(...a, 26)], '#FFFFFF', ' opacity="0.5"') + poly([P(...a, 0), P(...c, 0), P(...c, 8), P(...a, 8)], '#B9BDB6');
    const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / 2.2));
    for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; s2 += `<polyline points="${pts([P(...q, 0), P(...q, GH)])}" stroke="${C.metal}" stroke-width="${i === 0 || i === n ? 3.4 : 2}"/>`; }
    return s2 + `<polyline points="${pts([P(...a, GH), P(...c, GH)])}" stroke="#4A5A64" stroke-width="4"/>`; };
  const glass = (frost) => { let g = ''; for (let i = 0; i < KW.length - 1; i++) g += pane(KW[i], KW[i + 1], frost); return g; };
  // Bildausschnitt (Weltpunkte, Kacheln 64 × 32 wie im Spiel)
  const [cx, cy, zoom] = VALLEY.view, [x, y] = P(cx, cy), w = 1600 / zoom, h = 900 / zoom, vb = [x - w / 2, y - h / 2, w, h];
  return { back: b + SN.svg(), front: S.svg(), glass: glass(false), frost: glass(true), vb };
};
{ const v = valleyD();
  out.push(view('tal-panorama-D', 'D · Zonen: Tropen links, Wiese mitte, Schnee hinten rechts hinter der Glas-Knickwand', ...VALLEY.view, '#9FC6D6', v.back + v.glass + v.front)); }
// fürs Spiel: Hintergrund (Boden, Fels, Bäume, Schnee), Glaswand klar und bereift. Die Bäume liegen im Hintergrund, die
// Plätze der Tiere sind frei davon (siehe free).
const files = () => {
  const v = valleyD({ game: true }), [x0, y0, w, h] = v.vb, W = 1600, H = 900;
  const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
  return { meta: { vb: v.vb, spots: VALLEY.spots, gates: VALLEY.gates }, files: [['valley', svg(`<rect x="${x0 - w}" y="${y0 - h}" width="${w * 3}" height="${h * 3}" fill="#9FC6D6"/>` + v.back + v.front)], ['valley-glass', svg(v.glass)], ['valley-frost', svg(v.frost)]] };
};
module.exports = { files, VALLEY };

// Übersicht 2x2 und PNGs
if (require.main === module) {
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const br = await pw.chromium.launch(); const pg = await br.newPage({ viewport: { width: 1600, height: 900 } });
  for (const o of out) { await pg.setContent(`<html><body style="margin:0">${o.svg}</body></html>`); await pg.screenshot({ path: path.join(__dirname, `${o.name}.png`) }); }
  const sheet = `<html><body style="margin:0;display:grid;grid-template-columns:800px 800px;background:#222">${out.map((o) => `<img style="width:800px;height:450px" src="data:image/svg+xml;base64,${Buffer.from(o.svg).toString('base64')}">`).join('')}</body></html>`;
  await pg.setContent(sheet); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(__dirname, 'tal-panorama.png') });
  await br.close(); console.log('ok');
})();
}
