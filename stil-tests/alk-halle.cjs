// Entwürfe Innengehege Riesenalk (Andre, 11. Dezember 2026): kleine gekühlte Halle in der Höhle, mit Felskante des Berges,
// Wasser zum Tauchen, Platz zum Sitzen am Wasser. Eckig wie der Rest der Zuflucht.
//   A Kühlhalle      Technikhalle: Rippenwände, Felsband hinten, Becken vorn bis an die Glasbrüstung
//   B Felsbucht      Höhlenfels an beiden Wänden, Felsstufen von hinten links hinab ins Becken, Eiszapfen
//   C Tauchfenster   Gehege auf Felssockel, vorn ein Unterwasserfenster: man sieht die Alke tauchen
//   D Schollenbecken fast nur Wasser mit eckigen Eisschollen, Felswand hinten, Kältenebel aus Düsen
// Aufruf: node alk-halle.cjs  → alk-halle.svg (alle vier), dann mit Chrome headless in alk-halle.png
const fs = require('fs');
const path = require('path');
const { DEFS, shadow, girl } = require('./chars.cjs');
const AUK = require('./auk.cjs');

const P = (tx, ty, z = 0) => [(tx - ty) * 32, (tx + ty) * 16 - z];
const pts = (a) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const line = (a, b, col, w = 1, extra = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${w}"${extra}/>`;
const quad = (x0, y0, x1, y1, z, fill, extra = '') => poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], fill, extra);
const box = (x0, y0, w, d, z0, h, top, left, right) =>
  poly([P(x0, y0 + d, z0), P(x0 + w, y0 + d, z0), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], left) +
  poly([P(x0 + w, y0 + d, z0), P(x0 + w, y0, z0), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h)], right) +
  (top ? poly([P(x0, y0, z0 + h), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], top) : '');
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const at = (tx, ty, svg, flip = false, z = 0) => { const [x, y] = P(tx, ty, z); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${flip ? ' scale(-1 1)' : ''}">${svg}</g>`; };
const S = 0.8;   // Maßstab der Figuren
const fig = (svg, s = S) => `<g transform="scale(${s})">${svg}</g>`;

const C = {
  ink: '#2C3A44', metal: '#5D6F7A', metalD: '#4A5A64', metalL: '#7E909A', steel: '#3A4650', steelL: '#4C5A66',
  glassL: '#C4ECE6', teal: '#3E9E9A', glow: '#7FE3DA', screen: '#57C9C0',
  snow: '#F3F5F3', snowB: '#E4EBEE', snowD: '#B7C7CF', ice: '#BFE3EE', iceD: '#8FC6D8', iceL: '#E4F6FB',
  deck: '#9AA7AE', deckL: '#AEB9BF', deckD: '#7E8B92', cool: '#7FC4E0', coolD: '#4F9CBF',
  rock: '#6E685E', rockA: '#776F64', rockL: '#8A8275', rockD: '#4E4943', rockT: '#948C7E',
  water: '#3F8FB0', waterD: '#2C6F8E', waterL: '#6FB6D0', deep: '#235A74',
};

// --- Bausteine ---
const flakes = (x0, y0, x1, y1, z0, z1, n) => { let o = ''; for (let i = 0; i < n; i++) { const [x, y] = P(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), z0 + rnd() * (z1 - z0)); o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd() * 1.2).toFixed(1)}" fill="#FFFFFF" opacity="${(0.5 + rnd() * 0.4).toFixed(2)}"/>`; } return o; };
// Becken: Wasserfläche etwas unter dem Rand, hinten und links sieht man die Beckenwand, Lichtstriche auf dem Wasser
const pool = (x0, y0, x1, y1, z = 0) => {
  let o = poly([P(x0, y0, z), P(x1, y0, z), P(x1, y0, z - 8), P(x0, y0, z - 8)], C.rockD) + poly([P(x0, y0, z), P(x0, y1, z), P(x0, y1, z - 8), P(x0, y0, z - 8)], C.rock);
  o += quad(x0, y0, x1, y1, z - 8, C.water);
  o += poly([P(x0, y0, z - 8), P(x1, y0, z - 8), P(x1 - 0.6, y0 + 0.6, z - 8), P(x0 + 0.6, y0 + 0.6, z - 8)], C.waterD, ' opacity="0.6"');
  for (let i = 0; i < 9; i++) { const u = x0 + 0.6 + rnd() * (x1 - x0 - 1.6), v = y0 + 0.8 + rnd() * (y1 - y0 - 1.2); o += line(P(u, v, z - 8), P(u + 0.7, v, z - 8), C.waterL, 2, ' opacity="0.7" stroke-linecap="round"'); }
  return o;
};
// eckige Eisscholle auf dem Wasser
const floe = (cx, cy, r, z = -8, h = 6) => {
  const base = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + rnd() * 0.5; const k = 0.75 + rnd() * 0.35; return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * 0.8]; });
  let o = '';
  for (let i = 0; i < 6; i++) { const a = base[i], b = base[(i + 1) % 6]; o += poly([P(...a, z), P(...b, z), P(...b, z + h), P(...a, z + h)], i < 3 ? C.iceD : C.ice); }
  return o + poly(base.map(([x, y]) => P(x, y, z + h)), C.iceL) + poly(base.map(([x, y]) => P(cx + (x - cx) * 0.6, cy + (y - cy) * 0.6, z + h)), '#FFFFFF', ' opacity="0.5"');
};
// Felsstufe (Kanten heller, oben ein Hauch Schnee)
const ledge = (x0, y0, w, d, z0, h, snow = true) => box(x0, y0, w, d, z0, h, snow ? C.snowB : C.rockT, C.rock, C.rockD) +
  (snow ? poly([P(x0, y0 + d, z0 + h), P(x0 + w, y0 + d, z0 + h), P(x0 + w, y0 + d, z0 + h - 5), P(x0, y0 + d, z0 + h - 3)], '#FFFFFF', ' opacity="0.8"') : '');
// Felswand in Schichten (Ebene y=0 oder x=0)
const rockWall = (pt, len, H, step = 32) => { let s = ''; for (let z = 0; z < H; z += step) { const z1 = Math.min(H, z + step); s += poly([pt(0, z), pt(len, z), pt(len, z1), pt(0, z1)], (z / step) % 2 ? C.rockA : C.rock) + poly([pt(0, z1 - 4), pt(len, z1 - 4), pt(len, z1), pt(0, z1)], C.rockL); } return s; };
const icicles = (pt, len, n) => { let o = ''; for (let i = 0; i < n; i++) { const p = pt(rnd() * len); o += `<polygon points="${p[0] - 5},${p[1]} ${p[0]},${p[1] + 16 + rnd() * 22} ${p[0] + 5},${p[1]}" fill="${C.iceL}"/>`; } return o; };
// Glasbrüstung entlang y = ty
const railY = (ty, u0, u1, h = 30, z = 0) => {
  let o = poly([P(u0, ty, z + 2), P(u1, ty, z + 2), P(u1, ty, z + h), P(u0, ty, z + h)], C.glassL, ' fill-opacity="0.35"');
  for (let u = u0; u <= u1 + 0.01; u += 1) o += line(P(u, ty, z), P(u, ty, z + h), C.metal, 2);
  return o + line(P(u0, ty, z + h), P(u1, ty, z + h), C.metalD, 3) + line(P(u0, ty, z + 2), P(u1, ty, z + 2), C.metalD, 2);
};
const deck = (x0, y0, x1, y1) => { let o = quad(x0, y0, x1, y1, 0, C.deck); for (let u = x0 + 0.5; u < x1; u += 0.5) o += line(P(u, y0), P(u, y1), C.deckD, 0.8, ' opacity="0.5"'); return o; };
const cutFront = (W, D, col = C.deckD) => poly([P(0, D), P(W, D), P(W, D, -12), P(0, D, -12)], col) + poly([P(W, D), P(W, 0), P(W, 0, -12), P(W, D, -12)], C.steel);
const coldTint = (W, D, H) => poly([P(0, 0, H), P(W, 0, H), P(W, 0), P(W, D), P(0, D), P(0, D, H)], '#DDF2FA', ' opacity="0.12"');
// Kältedüse an der Wand, bläst Nebel
const nozzle = (tx, ty, z, dir = [0, 1]) => {
  let o = box(tx - 0.25, ty - 0.25, 0.5, 0.5, z - 8, 16, C.metalL, C.metal, C.metalD);
  for (let i = 0; i < 6; i++) { const k = (i + 1) / 6; const [x, y] = P(tx + dir[0] * k * 2.4, ty + dir[1] * k * 2.4, z - 10 - k * 40); o += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(8 + k * 22).toFixed(1)}" ry="${(4 + k * 9).toFixed(1)}" fill="#FFFFFF" opacity="${(0.35 - k * 0.25).toFixed(2)}"/>`; }
  return o;
};
// Holo-Säule mit Alk-Bild (vereinfachte Fassung der Holo-Tafel aus zuflucht-berg.cjs)
const holo = (hx, hy) => {
  const iso = (r, z) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return P(hx + Math.cos(a) * r, hy + Math.sin(a) * r, z); });
  let h = poly(iso(1.0, 0), C.screen, ' opacity="0.1"') + poly(iso(0.4, 0), C.steel) + poly(iso(0.4, 16), C.steelL) + poly(iso(0.27, 16.5), '#2E7C74');
  const [ax, ay] = P(hx, hy, 28);
  h += `<g transform="translate(${ax} ${ay}) matrix(1 0.5 0 1 0 0)"><rect x="-26" y="-74" width="52" height="66" fill="${C.screen}" fill-opacity="0.22" stroke="${C.glow}" stroke-width="1.6"/>` +
    `<g transform="translate(2 -14) scale(0.72)" opacity="0.85">${AUK.idle(0)}</g><path d="M-20 -68 L2 -68" stroke="${C.glow}" stroke-width="2"/></g>`;
  return h;
};
// Alke: stehen (idle), schwimmen (swim), tauchen (unter Wasser, waagerecht, bläulich)
const aukStand = (tx, ty, z = 0, flip = false, p = 0) => at(tx, ty, `${shadow(10)}${fig(AUK.idle(p))}`, flip, z);
const aukSwim = (tx, ty, z = -8, flip = false, p = 0) => at(tx, ty, fig(AUK.swim(p)), flip, z);
const aukDive = (x, y, flip = false) => `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}"><g transform="rotate(-78) scale(${S})" opacity="0.9">${AUK.pose({ flap: 50 })}</g>` +
  `<circle cx="-30" cy="-26" r="3" fill="#E8F4F8" opacity="0.7"/><circle cx="-38" cy="-36" r="2" fill="#E8F4F8" opacity="0.6"/><circle cx="-34" cy="-48" r="2.5" fill="#E8F4F8" opacity="0.5"/></g>`;
const fishSmall = (x, y, col = '#C8D6DC') => `<path d="M${x - 9} ${y} Q${x} ${y - 6} ${x + 7} ${y} Q${x} ${y + 6} ${x - 9} ${y} Z M${x + 6} ${y} L${x + 12} ${y - 4} L${x + 12} ${y + 4} Z" fill="${col}" opacity="0.8"/>`;

// ---------- A: Kühlhalle ----------
function hallA() {
  seed = 11;
  const W = 11, D = 8.5, H = 170, R = 5.4;
  let o = quad(0, 0, W, D, 0, C.snowB);
  // Rückwände: Rippenblech, Kühlrohre, Lüftungsgitter; links hinten schaut der Berg herein (Felskante)
  o += poly([P(0, 0), P(W, 0), P(W, 0, H), P(0, 0, H)], '#C9D4DA') + poly([P(0, 0), P(0, D), P(0, D, H), P(0, 0, H)], '#B4C1C8');
  for (let u = 0.5; u < W; u += 0.5) o += line(P(u, 0, 0), P(u, 0, H), '#B6C3CA', 1.2);
  for (let v = 0.5; v < D; v += 0.5) o += line(P(0, v, 0), P(0, v, H), '#A2B0B8', 1.2);
  o += line(P(0, 0, 120), P(W, 0, 120), C.coolD, 4) + line(P(0, 0, 120), P(0, D, 120), C.coolD, 4);
  o += rockWall((u, z) => P(u, 0, z), 3.6, H) + rockWall((u, z) => P(0, u, z), 2.6, H);
  o += poly([P(3.6, 0, 0), P(3.6, 0, H), P(4.1, 0, H), P(4.0, 0, H * 0.6), P(4.3, 0, H * 0.3), P(3.9, 0, 0)], C.rockD);
  o += nozzle(7.5, 0, 140) + nozzle(0, 5.0, 140, [1, 0]);
  // Felsband hinten (zwei Stufen), Becken vorn bis an die Brüstung
  o += ledge(0, 0, W, 1.6, 0, 34) + ledge(0, 1.6, W, 1.2, 0, 16);
  o += pool(0, 2.8, W, R);
  o += floe(7.6, 4.2, 0.9);
  o += aukStand(2.4, 0.9, 34) + aukStand(5.0, 1.0, 34, true, 0.4) + aukStand(8.6, 2.2, 16, false, 0.7) + aukSwim(4.4, 4.2) + aukStand(7.6, 4.2, -2, true, 0.2);
  o += flakes(0.3, 0.3, W - 0.3, R, 20, 150, 40);
  o += railY(R, 0, W);
  o += deck(0, R, W, D);
  o += holo(3.0, R + 1.0) + at(6.6, 7.4, girl());
  o += coldTint(W, D, H) + cutFront(W, D);
  return { o, W, D, H, title: 'A Kühlhalle' };
}

// ---------- B: Felsbucht ----------
function bayB() {
  seed = 23;
  const W = 11, D = 8.5, H = 180, R = 5.4;
  let o = quad(0, 0, W, D, 0, C.snowB);
  o += rockWall((u, z) => P(u, 0, z), W, H) + rockWall((u, z) => P(0, u, z), D, H);
  o += icicles((u) => P(u, 0, H), W, 12) + icicles((u) => P(0, u, H), D, 8);
  // Eiskruste unten an den Wänden
  o += poly([P(0, 0, 0), P(W, 0, 0), P(W, 0, 16), P(0, 0, 26)], C.iceL, ' opacity="0.6"') + poly([P(0, 0, 0), P(0, D, 0), P(0, D, 12), P(0, 0, 26)], C.iceL, ' opacity="0.6"');
  // kalte Leuchte oben (Höhlenlampe) und Düse im Fels
  o += nozzle(0, 2.4, 150, [1, 0.2]);
  // Felsstufen von hinten links nach vorn rechts hinab
  o += ledge(0, 0, 4.2, 3.0, 0, 64) + ledge(4.2, 0, 3.0, 1.8, 0, 44) + ledge(0, 3.0, 2.4, 1.6, 0, 40) + ledge(7.2, 0, 3.8, 1.2, 0, 26) + ledge(2.4, 3.0, 2.2, 1.0, 0, 18);
  o += pool(4.6, 1.8, W, R) + pool(2.4, 4.0, 4.6, R);
  o += floe(9.2, 3.4, 0.7);
  o += aukStand(1.6, 1.4, 64) + aukStand(3.0, 2.0, 64, true, 0.3) + aukStand(5.6, 1.0, 44, false, 0.6) + aukStand(1.2, 3.8, 40, true, 0.5) + aukSwim(7.4, 3.6, -8, true);
  o += railY(R, 0, W);
  o += deck(0, R, W, D);
  o += holo(8.0, R + 1.0) + at(4.8, 7.4, girl());
  o += cutFront(W, D, C.rockD);
  return { o, W, D, H, title: 'B Felsbucht' };
}

// ---------- C: Tauchfenster (Gehege auf Sockel, vorn Unterwasserscheibe) ----------
function windowC() {
  seed = 37;
  const W = 11, D = 8.5, H = 190, R = 5.0, Z = 70;   // Z: Höhe des Gehegebodens über dem Steg
  let o = quad(0, 0, W, D, 0, C.deck);
  o += rockWall((u, z) => P(u, 0, z), W, H) + poly([P(0, 0), P(0, D), P(0, D, H), P(0, 0, H)], '#B4C1C8');
  for (let v = 0.5; v < D; v += 0.5) o += line(P(0, v, 0), P(0, v, H), '#A2B0B8', 1.2);
  o += poly([P(0, 0, 0), P(0, 1.2, 0), P(0, 1.0, H), P(0, 0, H)], C.rockD);
  o += icicles((u) => P(u, 0, H), W, 10);
  o += nozzle(8.6, 0, 165);
  // Sockel: links Fels, rechts Becken bis an die Front; Frontscheibe zeigt das Wasser im Schnitt
  o += box(0, 0, 4.2, R, 0, Z, null, C.rock, C.rockD) + quad(0, 0, 4.2, R, Z, C.snowB);
  o += ledge(0, 0, 4.2, 1.6, Z, 26) + ledge(0, 1.6, 2.2, 1.4, Z, 12);
  // Becken (4.2..W, 0..R), Wasserspiegel bei Z-8; Schnitt vorn: Glas mit Wasser darin
  o += poly([P(4.2, 0, Z), P(W, 0, Z), P(W, 0, 0), P(4.2, 0, 0)], C.deep);
  o += quad(4.2, 0, W, R, Z - 8, C.water) + poly([P(4.2, 0, Z), P(4.2, R, Z), P(4.2, R, Z - 8), P(4.2, 0, Z - 8)], C.rock);
  for (let i = 0; i < 5; i++) { const u = 5 + rnd() * 5, v = 0.6 + rnd() * 3.6; o += line(P(u, v, Z - 8), P(u + 0.7, v, Z - 8), C.waterL, 2, ' opacity="0.7" stroke-linecap="round"'); }
  // zwei größere Schollen mit Alken darauf (Andre, 11. Dezember 2026: wie bei D)
  o += floe(8.6, 1.5, 1.3, Z - 8) + floe(6.2, 3.4, 1.05, Z - 8);
  o += aukStand(1.4, 0.8, Z + 26) + aukStand(3.2, 1.0, Z + 26, true, 0.4) + aukStand(1.2, 2.2, Z + 12, false, 0.7);
  o += aukStand(8.2, 1.3, Z - 2, false, 0.3) + aukStand(9.0, 1.8, Z - 2, true, 0.6) + aukStand(6.2, 3.4, Z - 2, true, 0.1) + aukSwim(9.6, 3.8, Z - 8, true);
  // Front des Beckens: Wasser im Schnitt hinter der Scheibe, Alke tauchen, Fischschwarm, Blasen
  const fr = [P(4.2, R, Z - 8), P(W, R, Z - 8), P(W, R, 4), P(4.2, R, 4)];
  o += poly(fr, C.water) + poly([P(4.2, R, Z - 8), P(W, R, Z - 8), P(W, R, Z - 20), P(4.2, R, Z - 20)], C.waterL, ' opacity="0.45"');
  o += poly([P(4.2, R, 4), P(W, R, 4), P(W, R, 14), P(4.2, R, 14)], C.rockD, ' opacity="0.7"');
  { const [x, y] = P(6.4, R, 34); o += aukDive(x, y); }
  { const [x, y] = P(9.0, R, 22); o += aukDive(x, y, true); }
  for (let i = 0; i < 6; i++) { const [x, y] = P(7.4 + i * 0.25, R, 46 + (i % 2) * 6); o += fishSmall(x, y); }
  o += poly(fr, '#E8F7FB', ' opacity="0.15"');
  for (let u = 4.2; u <= W + 0.01; u += 1.7) o += line(P(u, R, 0), P(u, R, Z + 30), C.metal, 3);
  o += line(P(4.2, R, Z + 30), P(W, R, Z + 30), C.metalD, 3) + line(P(4.2, R, 0), P(W, R, 0), C.metalD, 4);
  o += poly([P(4.2, R, Z - 6), P(W, R, Z - 6), P(W, R, Z + 30), P(4.2, R, Z + 30)], C.glassL, ' fill-opacity="0.3"');
  // Felsseite des Sockels vorn: Brüstung oben drauf
  o += railY(R, 0, 4.2, 30, Z);
  o += deck(0, R, W, D);
  o += holo(2.4, R + 1.2) + at(7.4, 7.0, girl());
  o += coldTint(W, D, H) + cutFront(W, D);
  return { o, W, D, H, title: 'C Tauchfenster' };
}

// ---------- D: Schollenbecken ----------
function floesD() {
  seed = 51;
  const W = 11, D = 8.5, H = 170, R = 5.6;
  let o = quad(0, 0, W, D, 0, C.snowB);
  o += rockWall((u, z) => P(u, 0, z), W, H) + rockWall((u, z) => P(0, u, z), D, H, 40);
  // oben ein Band Kühltechnik im Fels (Gitter, blaue Leiste)
  o += poly([P(0, 0, H - 40), P(W, 0, H - 40), P(W, 0, H - 14), P(0, 0, H - 14)], C.metal);
  for (let u = 0.25; u < W; u += 0.25) o += line(P(u, 0, H - 40), P(u, 0, H - 14), C.metalD, 1);
  o += line(P(0, 0, H - 42), P(W, 0, H - 42), C.cool, 3);
  o += icicles((u) => P(u, 0, H - 40), W, 10) + icicles((u) => P(0, u, H), D, 6);
  o += nozzle(3.0, 0, 120) + nozzle(8.0, 0, 120);
  // schmales Felsufer hinten, sonst Wasser bis an die Brüstung
  o += ledge(0, 0, W, 0.9, 0, 20) + ledge(0, 0.9, 1.6, R - 0.9, 0, 20);
  o += pool(1.6, 0.9, W, R);
  o += floe(3.6, 2.2, 1.1) + floe(6.8, 1.8, 1.3) + floe(9.4, 3.2, 1.0) + floe(5.0, 4.4, 0.7) + floe(8.0, 4.6, 0.6);
  o += aukStand(6.6, 1.6, -2, false, 0.3) + aukStand(7.4, 2.0, -2, true, 0.6) + aukStand(3.6, 2.2, -2, true) + aukStand(0.8, 2.6, 20, false, 0.5) + aukSwim(5.2, 3.0, -8, true) + aukSwim(9.8, 4.6);
  o += flakes(0.3, 0.3, W - 0.3, R, 10, 110, 30);
  o += railY(R, 0, W);
  o += deck(0, R, W, D);
  o += holo(8.4, R + 1.0) + at(4.6, 7.4, girl());
  o += coldTint(W, D, H) + cutFront(W, D, C.rockD);
  return { o, W, D, H, title: 'D Schollenbecken' };
}

const parts = [hallA(), bayB(), windowC(), floesD()];
const CW = 860, CH = 600;
let out = '';
parts.forEach((p, i) => {
  const x0 = -p.D * 32 - 30, x1 = p.W * 32 + 30, y0 = -p.H - 30, y1 = (p.W + p.D) * 16 + 30;
  const ox = (i % 2) * CW, oy = Math.floor(i / 2) * CH;
  out += `<svg x="${ox}" y="${oy + 30}" width="${CW}" height="${CH - 30}" viewBox="${[x0, y0, x1 - x0, y1 - y0].join(' ')}">${p.o}</svg>` +
    `<text x="${ox + 16}" y="${oy + 26}" font-family="Segoe UI, sans-serif" font-size="22" fill="${C.ink}">${p.title}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW * 2} ${CH * 2}" width="${CW * 2}" height="${CH * 2}"><defs>${DEFS}</defs><rect width="100%" height="100%" fill="#EEF2F3"/>${out}</svg>`;
fs.writeFileSync(path.join(__dirname, 'alk-halle.svg'), svg);
console.log('ok');
