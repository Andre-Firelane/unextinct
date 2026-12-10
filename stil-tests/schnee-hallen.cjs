// Entwürfe Schneegehege (Andre, 10. Dezember 2026): keine offene Eislandschaft auf der Insel, sondern gekühlte, abgetrennte
// Bereiche mit künstlichem Schnee; eckig wie der Rest der Zuflucht (keine runde Fläche).
//   A Kühlhalle     große rechteckige Halle, Rippenwände, Oberlichter, Schneekanonen an der Wand
//   B Kuppel        Kuppel aus Dreiecksscheiben (eckig), achteckiges Gehege darin
//   C Kältekammern  zwei Kammern nebeneinander hinter Glas (je Art eine), Kältetechnik an der Rückwand
//   D Eishöhle      gekühlte Felshalle im Berg, Eis an den Wänden, Schneedüsen an der Decke
// Aufruf: node schnee-hallen.cjs  → schnee-hallen.svg (alle vier nebeneinander)
const fs = require('fs');
const path = require('path');
const { DEFS, shadow, girl } = require('./chars.cjs');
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
const at = (tx, ty, svg, flip = false) => { const [x, y] = P(tx, ty); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${flip ? ' scale(-1 1)' : ''}">${svg}</g>`; };
const fig = (svg, s = 0.8) => `<g transform="scale(${s})">${svg}</g>`;

const C = {
  ink: '#2C3A44', metal: '#5D6F7A', metalD: '#4A5A64', metalL: '#7E909A', steel: '#3A4650', steelL: '#4C5A66',
  glassL: '#C4ECE6', teal: '#3E9E9A', tealD: '#2E7C74', warm: '#FFD99A',
  snow: '#F3F5F3', snowB: '#E4EBEE', snowS: '#CBD8DE', snowD: '#B7C7CF', ice: '#BFE3EE', iceD: '#8FC6D8', iceL: '#E4F6FB',
  deck: '#9AA7AE', deckL: '#AEB9BF', deckD: '#7E8B92', cool: '#7FC4E0', coolD: '#4F9CBF',
  rock: '#6E685E', rockA: '#776F64', rockL: '#8A8275', rockD: '#4E4943',
};

// eckige Schneewehe: Sechseck-Grund, darauf kleinere helle Kappe (flach geschliffen, wie aus der Schneekanone)
const drift = (cx, cy, r, h = 10) => {
  h *= 1.8;
  const base = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.3; return [cx + Math.cos(a) * r * (0.8 + 0.3 * ((i * 7) % 3) / 2), cy + Math.sin(a) * r * 0.75]; });
  const top = base.map(([x, y]) => [cx + (x - cx) * 0.55, cy + (y - cy) * 0.55]);
  let o = poly(base.map(([x, y]) => P(x + 0.15, y + 0.15)), C.snowD, ' opacity="0.6"');
  for (let i = 0; i < 6; i++) { const a = base[i], b = base[(i + 1) % 6], c = top[(i + 1) % 6], d = top[i];
    o += poly([P(...a), P(...b), P(...c, h), P(...d, h)], i < 2 ? '#D2DDE2' : i < 4 ? '#C3D1D8' : '#E6EDF0'); }
  return o + poly(top.map(([x, y]) => P(x, y, h)), C.snow);
};
// Schneefall: kleine weiße Flocken im Bereich
const flakes = (x0, y0, x1, y1, z0, z1, n) => { let o = ''; for (let i = 0; i < n; i++) { const [x, y] = P(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), z0 + rnd() * (z1 - z0)); o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd() * 1.4).toFixed(1)}" fill="#FFFFFF" opacity="${(0.6 + rnd() * 0.4).toFixed(2)}"/>`; } return o; };
// Schneekanone an der Wand: Gehäuse, Rohr, Sprühkegel aus Flocken
const cannon = (tx, ty, z, dir = [1, 1]) => {
  const [x, y] = P(tx, ty, z);
  let o = box(tx - 0.3, ty - 0.3, 0.6, 0.6, z - 10, 20, C.metalL, C.metal, C.metalD);
  const [ex, ey] = P(tx + dir[0] * 1.0, ty + dir[1] * 1.0, z - 4);
  o += `<path d="M${x} ${y - 2} L${ex} ${ey}" stroke="${C.steel}" stroke-width="7" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="4.5" fill="${C.cool}"/>`;
  for (let i = 0; i < 22; i++) { const k = rnd(), s = rnd() - 0.5; const [fx, fy] = P(tx + dir[0] * (1.2 + k * 2.6) + s * k * 1.2 * dir[1], ty + dir[1] * (1.2 + k * 2.6) - s * k * 1.2 * dir[0], z - 6 - k * 30);
    o += `<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="${(1.2 + rnd() * 1.6).toFixed(1)}" fill="#FFFFFF" opacity="${(0.9 - k * 0.5).toFixed(2)}"/>`; }
  return o;
};
// Glasbrüstung zwischen Gehege und Besuchersteg (Ebene ty = const, von u0 bis u1)
const railY = (ty, u0, u1, h = 30) => {
  let o = poly([P(u0, ty, 2), P(u1, ty, 2), P(u1, ty, h), P(u0, ty, h)], C.glassL, ' fill-opacity="0.35"');
  for (let u = u0; u <= u1 + 0.01; u += 1) o += line(P(u, ty, 0), P(u, ty, h), C.metal, 2);
  return o + line(P(u0, ty, h), P(u1, ty, h), C.metalD, 3) + line(P(u0, ty, 2), P(u1, ty, 2), C.metalD, 2);
};
// Steg vorn (Metallgitter), Schnittkante
const deck = (x0, y0, x1, y1) => {
  let o = poly([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], C.deck);
  for (let u = x0 + 0.5; u < x1; u += 0.5) o += line(P(u, y0), P(u, y1), C.deckD, 0.8, ' opacity="0.5"');
  return o;
};
const cutFront = (W, D, col = C.deckD) => poly([P(0, D), P(W, D), P(W, D, -12), P(0, D, -12)], col) + poly([P(W, D), P(W, 0), P(W, 0, -12), P(W, D, -12)], C.steel);
const coldTint = (W, D, H) => poly([P(0, 0, H), P(W, 0, H), P(W, 0), P(W, D), P(0, D), P(0, D, H)], '#DDF2FA', ' opacity="0.12"');
const animals = (mx, my, rx, ry) => at(mx, my, fig(MM.idle(0.2))) + at(rx, ry, fig(RH.idle(0.4)), true);

// ---------- A: Kühlhalle ----------
function hallA() {
  seed = 11;
  const W = 14, D = 10, H = 190, R = 6.5;   // R: Brüstung (Gehege dahinter, Steg davor)
  let o = poly([P(0, 0), P(W, 0), P(W, D), P(0, D)], C.snowB);
  // Rückwände: Rippenblech, Kühlrohre, Oberlichter
  o += poly([P(0, 0), P(W, 0), P(W, 0, H), P(0, 0, H)], '#C9D4DA') + poly([P(0, 0), P(0, D), P(0, D, H), P(0, 0, H)], '#B4C1C8');
  for (let u = 0.5; u < W; u += 0.5) o += line(P(u, 0, 0), P(u, 0, H), '#B6C3CA', 1.2);
  for (let v = 0.5; v < D; v += 0.5) o += line(P(0, v, 0), P(0, v, H), '#A2B0B8', 1.2);
  for (const z of [120, 128]) o += line(P(0, 0, z), P(W, 0, z), C.coolD, 3) + line(P(0, 0, z), P(0, D, z), C.coolD, 3);
  for (let u = 1; u < W; u += 3) o += poly([P(u, 0, 150), P(u + 2, 0, 150), P(u + 2, 0, 180), P(u, 0, 180)], C.glassL);
  // Raureif unten an den Wänden
  o += poly([P(0, 0, 0), P(W, 0, 0), P(W, 0, 14), P(0, 0, 18)], '#FFFFFF', ' opacity="0.7"') + poly([P(0, 0, 0), P(0, D, 0), P(0, D, 12), P(0, 0, 18)], '#FFFFFF', ' opacity="0.7"');
  // Gehege: Schneeboden, Wehen, Felsblock, Heuraufe
  o += poly([P(0.2, 0.2), P(W - 0.2, 0.2), P(W - 0.2, R), P(0.2, R)], C.snow);
  o += drift(2.2, 1.6, 1.6, 12) + drift(8.4, 1.4, 1.3, 9) + drift(12, 3.2, 1.2, 10) + drift(4.8, 4.6, 0.9, 7);
  o += box(10.2, 0.6, 1.2, 1.0, 0, 26, '#9AA3A8', '#7D878D', '#6A7379');
  o += box(5.6, 0.3, 1.6, 0.5, 0, 18, '#8C6440', '#7A5636', '#6F4E31') + `<path d="${(() => { const [a, b] = P(5.6, 0.55, 18), [c, d] = P(7.2, 0.55, 18); return `M${a} ${b} Q${(a + c) / 2} ${b - 16} ${c} ${d}`; })()}" fill="#D8C27B"/>`;
  o += cannon(3.2, 0, 150, [0.2, 1]) + cannon(0, 3.8, 150, [1, 0.2]) + cannon(11.2, 0, 150, [-0.1, 1]);
  o += animals(4.4, 3.2, 9.6, 4.4);
  o += flakes(0.3, 0.3, W - 0.3, R, 10, 160, 90);
  o += railY(R, 0, W);
  o += deck(0, R, W, D);
  o += at(6.2, 8.2, girl()) + at(10.5, 8.0, bench());
  o += coldTint(W, D, H) + cutFront(W, D);
  return { o, W, D, H, title: 'A Kühlhalle' };
}

// ---------- B: Kuppel aus Dreiecksscheiben ----------
function domeB() {
  seed = 23;
  const W = 14, D = 11, cx = 7, cy = 5, RX = 6.6, H = 230;
  let o = poly([P(0, 0), P(W, 0), P(W, D), P(0, D)], C.deckL);
  // Achteck-Gehege
  const oct = (r, z = 0) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * Math.PI * 2; return P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z); });
  // Kuppel: Ringe auf einer Halbkugel, je Ring versetzt; Dreiecke zwischen den Ringen
  const rings = [0, 0.38, 0.72, 1.0].map((e, k) => ({ e, n: [12, 12, 8, 1][k], off: k * 0.5 }));
  const vert = (rg, i) => { const az = (i + rg.off) / rg.n * Math.PI * 2, el = rg.e * Math.PI / 2; return { az, p: P(cx + Math.cos(az) * Math.cos(el) * RX, cy + Math.sin(az) * Math.cos(el) * RX, Math.sin(el) * H) }; };
  const tris = [];
  for (let k = 0; k < 3; k++) {
    const A = rings[k], B = rings[k + 1];
    for (let i = 0; i < A.n; i++) {
      const a0 = vert(A, i), a1 = vert(A, i + 1);
      if (B.n === 1) { tris.push([a0, a1, vert(B, 0)]); continue; }
      const j = Math.floor(i * B.n / A.n), b0 = vert(B, j), b1 = vert(B, j + 1);
      tris.push([a0, a1, b0]); if (Math.floor((i + 1) * B.n / A.n) !== j) tris.push([a1, b1, b0]);
    }
  }
  const back = (t) => { const az = t.reduce((v, q) => v + q.az, 0) / 3; return Math.cos(az) + Math.sin(az) < 0.3; };   // zeigt vom Betrachter weg
  // hintere Hälfte: Scheiben (bereift), Rahmen
  for (const t of tris.filter(back)) o += poly(t.map((q) => q.p), rnd() < 0.3 ? '#D6EEF5' : '#C4E4EE', ' fill-opacity="0.9"');
  for (const t of tris.filter(back)) for (let i = 0; i < 3; i++) o += line(t[i].p, t[(i + 1) % 3].p, C.metal, 2);
  o += poly(oct(5.4), C.metalD) + poly(oct(5.2), C.snow);
  o += drift(4.2, 2.6, 1.3, 11) + drift(9.6, 3.0, 1.1, 9) + drift(5.6, 7.2, 0.8, 6);
  o += box(8.1, 1.0, 1.0, 0.9, 0, 24, '#9AA3A8', '#7D878D', '#6A7379');
  // Schneedüse oben in der Kuppel
  { const [x, y] = P(cx, cy, H - 10); o += `<path d="M${x} ${y - 30} L${x} ${y}" stroke="${C.steel}" stroke-width="4"/>` + box(cx - 0.35, cy - 0.35, 0.7, 0.7, H - 34, 16, C.metalL, C.metal, C.metalD); }
  o += animals(5.6, 4.2, 8.6, 5.6);
  o += flakes(2, 1, 12, 9, 20, 210, 110);
  // vordere Hälfte nur als Sockel mit Glasbrüstung (aufgeschnitten)
  const ring = oct(5.4);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, b = (i + 1.5) / 8 * Math.PI * 2; if (Math.cos(a) + Math.sin(a) > -0.2 || Math.cos(b) + Math.sin(b) > -0.2) {
    const p0 = ring[i], p1 = ring[(i + 1) % 8]; o += poly([p0, p1, [p1[0], p1[1] - 28], [p0[0], p0[1] - 28]], C.glassL, ' fill-opacity="0.35"') + line([p0[0], p0[1] - 28], [p1[0], p1[1] - 28], C.metalD, 3) + line(p0, [p0[0], p0[1] - 28], C.metal, 2); } }
  o += at(10.6, 9.6, girl()) + at(3.2, 9.8, bench());
  o += cutFront(W, D);
  return { o, W, D, H, title: 'B Kuppel' };
}

// ---------- C: zwei Kältekammern ----------
function chambersC() {
  seed = 37;
  const W = 16, D = 9, H = 150, R = 5.6, M = 8;
  let o = poly([P(0, 0), P(W, 0), P(W, D), P(0, D)], C.snowB);
  o += poly([P(0, 0), P(W, 0), P(W, 0, H), P(0, 0, H)], '#CFD9DE') + poly([P(0, 0), P(0, D), P(0, D, H), P(0, 0, H)], '#B9C6CC');
  // Kältetechnik an der Rückwand: Kästen mit Lüftern, Rohre, blaue Leuchtstreifen
  for (const u of [1.2, 9.2]) { o += box(u, 0, 2.4, 0.5, 70, 46, C.metalL, C.metal, C.metalD);
    for (const k of [0, 1]) { const [x, y] = P(u + 0.6 + k * 1.2, 0.5, 93); o += `<ellipse cx="${x}" cy="${y}" rx="11" ry="12" fill="${C.steel}"/><path d="M${x - 8} ${y} L${x + 8} ${y} M${x} ${y - 9} L${x} ${y + 9}" stroke="${C.metalL}" stroke-width="2"/>`; } }
  o += line(P(0, 0, 130), P(W, 0, 130), C.coolD, 4) + line(P(0, 0, 138), P(W, 0, 138), C.cool, 2);
  // Trennwand zwischen den Kammern (Glas mit Rahmen) und Decke als Kante
  o += poly([P(M, 0, 0), P(M, R, 0), P(M, R, H - 20), P(M, 0, H - 20)], C.glassL, ' fill-opacity="0.45"') + line(P(M, 0, H - 20), P(M, R, H - 20), C.metalD, 4) + line(P(M, 0), P(M, R), C.metalD, 3);
  // Kammern: Schnee, Wehen, je eine Schneekanone; Schilder mit Art
  o += poly([P(0.2, 0.2), P(M - 0.1, 0.2), P(M - 0.1, R), P(0.2, R)], C.snow) + poly([P(M + 0.1, 0.2), P(W - 0.2, 0.2), P(W - 0.2, R), P(M + 0.1, R)], C.snow);
  o += drift(2.4, 1.6, 1.4, 11) + drift(6.2, 1.4, 1.0, 8) + drift(10.6, 1.8, 1.2, 10) + drift(14.2, 3.6, 1.1, 9) + drift(12.4, 4.4, 0.8, 6);
  o += cannon(4.4, 0, 120, [0, 1]) + cannon(12.6, 0, 120, [0, 1]);
  o += at(3.8, 3.4, fig(MM.idle(0.2))) + at(12.2, 3.2, fig(RH.idle(0.4)), true);
  o += flakes(0.3, 0.3, W - 0.3, R, 10, 130, 100);
  o += railY(R, 0, W, 40) + poly([P(M, R, 0), P(M, R, 40), P(M, R + 0.2, 40), P(M, R + 0.2, 0)], C.metalD);
  o += deck(0, R, W, D);
  for (const [u, col] of [[3.6, C.teal], [11.6, C.teal]]) o += poly([P(u, R, 46), P(u + 1.0, R, 46), P(u + 1.0, R, 60), P(u, R, 60)], col);
  o += at(8.4, 7.4, girl());
  o += coldTint(W, D, H) + cutFront(W, D);
  return { o, W, D, H, title: 'C Kältekammern' };
}

// ---------- D: Eishöhle im Berg ----------
function caveD() {
  seed = 51;
  const W = 14, D = 10, H = 200, R = 6.4;
  let o = poly([P(0, 0), P(W, 0), P(W, D), P(0, D)], C.snowB);
  // Felswände in Schichten, Eis darüber (Kristalle), Düsen an der Decke
  const wall = (pt, len) => { let s = ''; for (let z = 0; z < H; z += 34) { const z1 = Math.min(H, z + 34); s += poly([pt(0, z), pt(len, z), pt(len, z1), pt(0, z1)], (z / 34) % 2 ? C.rockA : C.rock) + poly([pt(0, z1 - 4), pt(len, z1 - 4), pt(len, z1), pt(0, z1)], C.rockL); } return s; };
  o += wall((u, z) => P(u, 0, z), W) + wall((u, z) => P(0, u, z), D);
  const shard = (p, h, w, col) => `<polygon points="${p[0] - w},${p[1]} ${p[0] - w * 0.3},${p[1] - h} ${p[0] + w * 0.4},${p[1] - h * 0.7} ${p[0] + w},${p[1]}" fill="${col}"/>`;
  for (let i = 0; i < 26; i++) { const u = rnd(), side = i % 2; const p = side ? P(u * W, 0, rnd() * 40) : P(0, u * D, rnd() * 40); o += shard(p, 30 + rnd() * 50, 8 + rnd() * 8, rnd() < 0.5 ? C.ice : C.iceL); }
  for (let i = 0; i < 14; i++) { const u = rnd(), side = i % 2; const p = side ? P(u * W, 0, H) : P(0, u * D, H); o += `<polygon points="${p[0] - 6},${p[1]} ${p[0]},${p[1] + 20 + rnd() * 26} ${p[0] + 6},${p[1]}" fill="${C.iceL}"/>`; }
  o += poly([P(0.2, 0.2), P(W - 0.2, 0.2), P(W - 0.2, R), P(0.2, R)], C.snow);
  o += drift(2.6, 1.8, 1.6, 12) + drift(9.0, 1.4, 1.3, 10) + drift(12.2, 4.0, 1.1, 8);
  o += poly([P(5.6, 0.6), P(7.8, 0.6), P(8.2, 1.8), P(5.2, 1.8)], C.iceD) + poly([P(5.8, 0.8), P(7.6, 0.8), P(7.9, 1.6), P(5.5, 1.6)], C.ice);   // gefrorener Tümpel, eckig
  // Düsen: hängen an Stangen von oben, Schnee rieselt
  for (const [u, v] of [[3.5, 2.5], [10, 2.5]]) { const [x, y] = P(u, v, H); const [x2, y2] = P(u, v, H - 50); o += `<path d="M${x} ${y} L${x2} ${y2}" stroke="${C.steel}" stroke-width="3"/>` + box(u - 0.3, v - 0.3, 0.6, 0.6, H - 62, 12, C.metalL, C.metal, C.metalD) + `<circle cx="${x2}" cy="${y2 + 14}" r="5" fill="${C.cool}"/>`; }
  o += animals(4.4, 3.6, 10.2, 4.6);
  o += flakes(0.4, 0.4, W - 0.4, R, 10, 150, 110);
  o += railY(R, 0, W);
  o += deck(0, R, W, D);
  o += at(6.6, 8.2, girl()) + at(11, 8.0, lamp());
  o += cutFront(W, D, C.rockD);
  return { o, W, D, H, title: 'D Eishöhle' };
}

function bench() { return `${shadow(16)}` + `<g>${['M-26 -2 L26 -2 L26 -14 L-26 -14 Z'].map((d) => `<path d="${d}" fill="#B9874F"/>`).join('')}<path d="M-26 -14 L26 -14 L22 -20 L-22 -20 Z" fill="#57B3AE"/></g>`; }
function lamp() { return `${shadow(10)}<path d="M0 0 L0 -64" stroke="${C.steel}" stroke-width="3"/><path d="M-12 -64 L12 -64 L8 -76 L-8 -76 Z" fill="${C.metal}"/><path d="M-9 -64 L9 -64" stroke="#FFB36B" stroke-width="3"/><ellipse cx="0" cy="-58" rx="16" ry="6" fill="#FFB36B" opacity="0.25"/>`; }

const parts = [hallA(), domeB(), chambersC(), caveD()];
const CW = 860, CH = 600;
let out = '';
parts.forEach((p, i) => {
  const x0 = -p.D * 32 - 30, x1 = p.W * 32 + 30, y0 = -p.H - 20, y1 = (p.W + p.D) * 16 + 30;
  const vb = [x0, y0, x1 - x0, y1 - y0];
  const ox = (i % 2) * CW, oy = Math.floor(i / 2) * CH;
  out += `<svg x="${ox}" y="${oy + 30}" width="${CW}" height="${CH - 30}" viewBox="${vb.join(' ')}">${p.o}</svg>` +
    `<text x="${ox + 16}" y="${oy + 26}" font-family="Segoe UI, sans-serif" font-size="22" fill="${C.ink}">${p.title}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW * 2} ${CH * 2}" width="${CW * 2}" height="${CH * 2}"><defs>${DEFS}</defs><rect width="100%" height="100%" fill="#EEF2F3"/>${out}</svg>`;
fs.writeFileSync(path.join(__dirname, 'schnee-hallen.svg'), svg);
console.log('ok');
