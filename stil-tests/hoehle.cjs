// Eiszeit-Endling: die Höhle der Bärin (plan.md 6d.7). Stil-Test für Look & Feel: eine Kammer mit Eingang links (Schnee,
// Tageslicht), Gang nach rechts in die Tiefe, Felswände als hohe Blöcke (vorn niedrig, damit man den Boden sieht),
// Höhlenmalerei an der hinteren Wand, Tropfsteine, Knochen, die schlafende Bärin mit Jungem, Ivy.
// 4 Looks auf demselben Ausschnitt; unten rechts klein: so im Spiel, dunkel mit Ivys Lichtkreis.
// node stil-tests/hoehle.cjs [A,B] → stil-tests/hoehle.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const Br = require('./bear.cjs');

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
  A: { label: 'A  Kalkstein: helle ockerfarbene Wände mit Schichten, Tropfsteine, rote Malerei',
    floor: ['#B19C78', '#A69170', '#BCA884'], top: '#4E443A', side: '#CDB894', sideD: '#AA9672', strata: '#B8A27C', drip: '#DCCDAA', dripD: '#BDAA84',
    paint: '#A8482C', paint2: '#2E2622', dark: '#0E0C10', stalag: 9, icicle: 0 },
  B: { label: 'B  Eiskeller: graue Wände mit Eisglasur, Eiszapfen, gefrorene Pfützen, Reif am Boden',
    floor: ['#97A7AE', '#8C9CA4', '#A5B4BA'], top: '#323C44', side: '#8494A0', sideD: '#677884', strata: '#93A3AE', drip: '#E4F4FA', dripD: '#B8DCEA',
    paint: '#9C4430', paint2: '#202830', dark: '#0A0E16', stalag: 0, icicle: 1, glaze: '#D2ECF4', frost: true, puddle: '#BFE2EE' },
  C: { label: 'C  Dunkler Fels, kantig (wie die Eiszeit-Tiere): Facetten, Pfützen, Moos am Eingang, mehr Knochen',
    floor: ['#6C6762', '#625D58', '#77726B'], top: '#25221F', side: '#7E7871', sideD: '#5C5752', strata: '#88827A', drip: '#9A948A', dripD: '#7A746C',
    paint: '#B5543A', paint2: '#E8DFD0', dark: '#0B0A0A', stalag: 4, icicle: 0, facets: true, moss: '#6F8A4C', puddle: '#4C6470', bones: 2 },
  D: { label: 'D  Lehm und Wurzeln: rotbrauner Lehm, Baumwurzeln hängen von oben, Malerei mit Kohle',
    floor: ['#966A4C', '#8A6046', '#A47658'], top: '#3E2C22', side: '#B07A52', sideD: '#8C5E3E', strata: '#A06C48', drip: '#C4946C', dripD: '#A27650',
    paint: '#1E1612', paint2: '#EDE2CC', dark: '#0E0A08', stalag: 3, icicle: 0, roots: '#4E3624' },
};
V.C2 = { ...V.C, label: 'C2  Dunkler Fels, kantig, mit Wurzeln aus D: Facetten, Pfützen, Moos am Eingang, Knochen, Wurzeln hängen von oben', roots: '#4A3628' };
const PICK = 'C2';   // gewählt (Andre, 13. Dezember 2026): dunkler kantiger Fels C mit den Wurzeln aus D
const SNOW = ['#F2F5F6', '#E3EAEE'], DAY = '#FFF8E6';

const N = 26, H = 76, HF = 16;
function scene(id) {
  const v = V[id], r = rng(4242), nA = noise(13, 2.2), nW = noise(77, 2.6);
  const U = (tx, ty) => tx - ty, W = (tx, ty) => tx + ty + 1;
  const floorAt = (tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= N || ty >= N) return false;
    const u = U(tx, ty), w = W(tx, ty), n = (nW(tx, ty) - 0.5) * 0.5;
    if ((u / 8.5) ** 2 + ((w - 26) / 7.2) ** 2 < 1 + n) return true;                       // Kammer
    if (u <= -6 && u >= -19 && Math.abs(w - (28 - (u + 6) * 0.15)) < 2.6 + n * 2) return true;   // Eingang links
    if (u >= 6 && u <= 19 && Math.abs(w - (20 - (u - 6) * 0.25)) < 1.6 + n * 1.5) return true;   // Gang nach rechts
    return false;
  };
  const snowy = (tx, ty) => U(tx, ty) < -11 + (nA(tx, ty) - 0.5) * 3;
  const items = [];
  let ground = '';
  const put = (tx, ty, svg, dz = 0.5) => { const [x, y] = g(tx, ty); items.push([tx + ty + dz, `<g transform="translate(${f(x)} ${f(y)})">${svg}</g>`]); };
  // Boden
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    if (!floorAt(tx, ty)) continue;
    const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)], k = nA(tx, ty);
    const col = snowy(tx, ty) ? SNOW[k > 0.5 ? 1 : 0] : v.floor[k < 0.4 ? 0 : k < 0.7 ? 1 : 2];
    ground += poly(T, col, ` stroke="${col}" stroke-width="0.6"`);
  }
  // Kiesel, Reif, Pfützen, Moos
  for (let k = 0; k < 140; k++) { const tx = r() * N, ty = r() * N; if (!floorAt(Math.floor(tx), Math.floor(ty)) || snowy(tx, ty)) continue; const [x, y] = g(tx, ty);
    ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(1.5 + r() * 2.5)}" ry="${f(1 + r() * 1.2)}" fill="${k % 2 ? v.dripD : v.strata}" opacity="0.8"/>`; }
  if (v.frost) for (let k = 0; k < 40; k++) { const tx = r() * N, ty = r() * N; if (!floorAt(Math.floor(tx), Math.floor(ty))) continue; const [x, y] = g(tx, ty);
    ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(8 + r() * 14)}" ry="${f(4 + r() * 6)}" fill="#EEF7FA" opacity="0.55"/>`; }
  if (v.puddle) for (const [tx, ty, s] of [[13.5, 14.2, 1], [10.2, 16.8, 0.7], [17.5, 7.5, 0.6]]) { if (!floorAt(Math.floor(tx), Math.floor(ty))) continue; const [x, y] = g(tx, ty);
    ground += `<path d="M${f(x - 26 * s)} ${f(y)} L${f(x - 6 * s)} ${f(y - 9 * s)} L${f(x + 22 * s)} ${f(y - 4 * s)} L${f(x + 14 * s)} ${f(y + 8 * s)} Z" fill="${v.puddle}" opacity="0.9"/>`
      + `<path d="M${f(x - 10 * s)} ${f(y - 3 * s)} l${f(14 * s)} ${f(-2 * s)}" stroke="#FFFFFF" stroke-width="1.4" opacity="0.6"/>`; }
  if (v.moss) for (let k = 0; k < 30; k++) { const tx = r() * N, ty = r() * N; const u = U(tx, ty); if (u > -7 || !floorAt(Math.floor(tx), Math.floor(ty)) || snowy(tx, ty)) continue; const [x, y] = g(tx, ty);
    ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4 + r() * 7)}" ry="${f(2 + r() * 3)}" fill="${v.moss}" opacity="0.85"/>`; }
  // Schlafmulde der Bärin (rechts in der Kammer), mit ausgescharrtem Rand
  const den = [16.2, 11.6];
  { const [x, y] = g(...den); ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="92" ry="40" fill="${v.dripD}" opacity="0.55"/><ellipse cx="${f(x)}" cy="${f(y + 2)}" rx="78" ry="32" fill="${v.floor[0]}" opacity="0.9"/>`
    + `<ellipse cx="${f(x - 4)}" cy="${f(y + 3)}" rx="64" ry="25" fill="${v.dripD}" opacity="0.35"/>`; }
  // Tageslicht am Eingang
  { const [x, y] = g(4.5, 17.5); ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="230" ry="110" fill="${DAY}" opacity="0.35"/>`; }

  // Felsblöcke: hinten (Boden davor) hoch, vorn (Boden dahinter) niedrig, damit der Boden sichtbar bleibt
  const frontRock = (tx, ty) => { for (let k = 1; k <= N; k++) if (floorAt(tx - k, ty - k) || floorAt(tx - k, ty - k + 1) || floorAt(tx - k + 1, ty - k)) return true; return false; };
  const faces = [];   // Wandflächen mit Boden davor: für Malerei, Kratzer, Tropfsteine
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    if (floorAt(tx, ty)) continue;
    const near = [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [0, 2], [2, 2]].some(([a, b]) => floorAt(tx + a, ty + b));
    const h = frontRock(tx, ty) ? (near ? HF + (nA(tx * 2, ty) - 0.5) * 8 : HF) : near ? H + (nA(tx, ty * 2) - 0.5) * 22 : H + 12;
    const A = g(tx, ty), B = g(tx + 1, ty), Cc = g(tx + 1, ty + 1), D = g(tx, ty + 1);
    const up = (p) => [p[0], p[1] - h];
    let s = '';
    const sw = floorAt(tx, ty + 1), se = floorAt(tx + 1, ty);   // Fläche zeigt zum Boden
    // linke Fläche (zeigt nach +ty), rechte Fläche (zeigt nach +tx)
    if (!near) { items.push([tx + ty + 1.2, poly([up(A), up(B), up(Cc), up(D)], v.dark, ` stroke="${v.dark}" stroke-width="0.8"`)]); continue; }   // tiefer Fels: nur Dunkelheit
    if (ty < N - 1) s += poly([D, Cc, up(Cc), up(D)], v.side); if (tx < N - 1) s += poly([Cc, B, up(B), up(Cc)], v.sideD);
    if (v.facets) { s += poly([D, [(D[0] + Cc[0]) / 2, (D[1] + Cc[1]) / 2 - h * 0.45], up(D)], v.sideD, ' opacity="0.45"') + poly([B, [(B[0] + Cc[0]) / 2, (B[1] + Cc[1]) / 2 - h * 0.6], up(B)], v.top, ' opacity="0.25"'); }
    else for (const k of [0.28, 0.55, 0.8]) { const z = h * k + (nA(tx + k * 9, ty) - 0.5) * 6; if (z > h - 4) continue;
      s += `<path d="M${f(D[0])} ${f(D[1] - z)} L${f(Cc[0])} ${f(Cc[1] - z)} L${f(B[0])} ${f(B[1] - z)}" fill="none" stroke="${v.strata}" stroke-width="1.6" opacity="0.8"/>`; }
    if (v.glaze && h > 30) s += poly([D, Cc, [Cc[0], Cc[1] - h * 0.45], [D[0], D[1] - h * 0.3]], v.glaze, ' opacity="0.55"') + poly([Cc, B, [B[0], B[1] - h * 0.35], [Cc[0], Cc[1] - h * 0.5]], v.glaze, ' opacity="0.4"');
    const tc = near ? v.top : v.dark; s += poly([up(A), up(B), up(Cc), up(D)], tc, ` stroke="${tc}" stroke-width="0.8"`);
    if (h > 30 && (sw || se)) faces.push({ tx, ty, h, sw, se, D, Cc, B });
    items.push([tx + ty + 1.2, s]);
  }
  // Dinge an den Wänden: Malerei (hintere Wand mitten über der Kammer), Kratzspuren, Eiszapfen, Wurzeln
  const onFace = (fc, side, x, y, svg) => {   // x 0..32 entlang der Fläche, y nach oben vom Boden
    const [ox, oy] = side === 'sw' ? fc.D : fc.Cc, sl = side === 'sw' ? 0.5 : -0.5;
    return `<g transform="matrix(1 ${sl} 0 1 ${f(ox)} ${f(oy)})"><g transform="translate(${f(x)} ${f(-y)})">${svg}</g></g>`;
  };
  const back = faces.filter((fc) => fc.sw && Math.abs(U(fc.tx, fc.ty)) < 8).sort((a, b) => U(a.tx, a.ty) - U(b.tx, b.ty));
  const P = v.paint, P2 = v.paint2;
  const bearPaint = `<path d="M-12 0 C-12 -6 -6 -9 0 -9 C4 -12 9 -11 11 -8 L14 -8 L13 -5 L10 -4 L10 0 L7 0 L7 -3 L-6 -3 L-6 0 L-9 0 Z" fill="${P}"/>`;
  const mammothPaint = `<path d="M-13 0 L-13 -8 C-13 -14 -4 -16 2 -13 C6 -15 11 -13 12 -9 C14 -6 14 -1 16 1 L13 1 C12 -2 11 -4 10 -5 L9 0 L6 0 L6 -4 L-6 -4 L-6 0 L-9 0 L-9 -3 Z" fill="${P}"/><path d="M11 -6 C14 -4 14 0 11 1" fill="none" stroke="${P2}" stroke-width="1.2"/>`;
  const hand = (c) => `<path d="M-3 0 L-3 -5 L-4.5 -10 L-3.2 -10.4 L-1.8 -6 L-1.4 -12 L0 -12 L0.4 -6.4 L1.4 -12 L2.8 -11.6 L2.2 -6 L3.6 -10.6 L4.8 -10 L3.6 -4 L3 0 Z" fill="${c}" opacity="0.85"/>`;
  const deerPaint = `<path d="M-10 0 L-9 -6 L4 -7 L8 -11 L10 -10 L7 -5 L6 0 L4 0 L4 -4 L-6 -4 L-7 0 Z" fill="${P2 === '#E8DFD0' || P2 === '#EDE2CC' ? P : P2}"/><path d="M8 -11 L6 -16 M8 -11 L11 -15 M7 -14 L4 -16" stroke="${P2 === '#E8DFD0' || P2 === '#EDE2CC' ? P : P2}" stroke-width="1"/>`;
  const art = [];
  if (back.length >= 3) {
    const mid = Math.floor(back.length / 2);
    const pick = [back[mid - 1], back[mid], back[mid + 1], back[Math.max(0, mid - 3)]];
    art.push([pick[0], onFace(pick[0], 'sw', 16, 38, `<g transform="scale(1.1)">${mammothPaint}</g>`)]);
    art.push([pick[1], onFace(pick[1], 'sw', 16, 40, `<g transform="scale(1.15)">${bearPaint}</g>`)]);
    art.push([pick[2], onFace(pick[2], 'sw', 10, 34, hand(P)) + onFace(pick[2], 'sw', 22, 40, hand(P2 === '#202830' || P2 === '#2E2622' ? P : P2))]);
    art.push([pick[3], onFace(pick[3], 'sw', 16, 34, deerPaint)]);
  }
  // Kratzspuren der Bärin an der rechten Wand (nahe der Mulde)
  const scr = faces.filter((fc) => fc.sw && U(fc.tx, fc.ty) > 3 && U(fc.tx, fc.ty) < 9).slice(0, 2);
  for (const fc of scr) art.push([fc, onFace(fc, 'sw', 14, 30, [0, 4, 8].map((k) => `<path d="M${k - 4} -8 L${k} 10" stroke="${v.top}" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>`).join(''))]);
  for (const [fc, svg] of art) items.push([fc.tx + fc.ty + 1.25, svg]);
  // Eiszapfen / Tropfsteine oben an den Wandkanten, Wurzeln
  for (const fc of faces) {
    const k = r();
    if (v.icicle && k < 0.7) { let s = ''; for (const x of [5, 12, 19, 26]) { const l = 6 + r() * 12; s += `<path d="M${x - 2.4} 0 L${x + 2.4} 0 L${x} ${f(l)} Z" fill="${v.drip}"/><path d="M${x} 0 L${x + 2.4} 0 L${x} ${f(l)} Z" fill="${v.dripD}" opacity="0.7"/>`; }
      if (fc.sw) items.push([fc.tx + fc.ty + 1.26, onFace(fc, 'sw', 0, fc.h, s)]); if (fc.se) items.push([fc.tx + fc.ty + 1.26, onFace(fc, 'se', 0, fc.h, s)]); }
    else if (v.stalag && k < 0.45) { let s = ''; for (const x of [7, 17, 25]) { const l = 4 + r() * 9; s += `<path d="M${x - 3} 0 L${x + 3} 0 L${x} ${f(l)} Z" fill="${v.drip}"/>`; }
      if (fc.sw) items.push([fc.tx + fc.ty + 1.26, onFace(fc, 'sw', 0, fc.h, s)]); }
    if (v.roots && k > 0.45 && fc.sw) { let s = ''; for (const x of [4, 14, 24]) { if (r() < 0.35) continue; const l = 18 + r() * 26, b = (r() - 0.5) * 8;
      s += `<path d="M${x} 0 C${f(x + b)} ${f(l * 0.4)} ${f(x - b)} ${f(l * 0.7)} ${f(x + b * 0.5)} ${f(l)}" fill="none" stroke="${v.roots}" stroke-width="2.4" stroke-linecap="round"/><path d="M${f(x + b * 0.6)} ${f(l * 0.5)} l5 7" stroke="${v.roots}" stroke-width="1.3" stroke-linecap="round"/>`; }
      items.push([fc.tx + fc.ty + 1.27, onFace(fc, 'sw', 0, fc.h, s)]); }
  }
  // Stalagmiten am Boden
  const stalagmite = (s) => `<ellipse cx="0" cy="0" rx="${f(9 * s)}" ry="${f(4 * s)}" fill="${v.dripD}" opacity="0.6"/><path d="M${f(-8 * s)} 0 L${f(-2 * s)} ${f(-34 * s)} L${f(1 * s)} ${f(-36 * s)} L${f(8 * s)} 0 Z" fill="${v.drip}"/><path d="M${f(1 * s)} ${f(-36 * s)} L${f(8 * s)} 0 L${f(1 * s)} 0 Z" fill="${v.dripD}"/>`;
  const stalAt = [[6.2, 8.6, 1], [6.8, 9.4, 0.6], [19.3, 6.3, 0.9], [20.1, 5.8, 0.55], [9.2, 18.6, 0.7], [12.4, 6.6, 0.8], [21.5, 12.2, 0.7], [17.3, 18.5, 0.6], [5.5, 15.5, 0.5]];
  for (let i = 0; i < Math.min(v.stalag, stalAt.length); i++) { const [tx, ty, s] = stalAt[i]; if (floorAt(Math.floor(tx), Math.floor(ty))) put(tx, ty, v.facets ? `<path d="M${f(-9 * s)} 0 L${f(-4 * s)} ${f(-22 * s)} L${f(2 * s)} ${f(-30 * s)} L${f(9 * s)} 0 Z" fill="${v.drip}"/><path d="M${f(2 * s)} ${f(-30 * s)} L${f(9 * s)} 0 L${f(1 * s)} 0 Z" fill="${v.dripD}"/>` : stalagmite(s)); }
  if (v.icicle) for (const [tx, ty, s] of [[7, 9, 0.8], [19.4, 6.4, 0.7], [12.6, 18.4, 0.6]]) if (floorAt(Math.floor(tx), Math.floor(ty))) put(tx, ty, `<path d="M${f(-7 * s)} 0 L${f(-1 * s)} ${f(-20 * s)} L${f(6 * s)} 0 Z" fill="${v.drip}" opacity="0.9"/><path d="M${f(-1 * s)} ${f(-20 * s)} L${f(6 * s)} 0 L${f(0)} 0 Z" fill="${v.dripD}"/>`);
  // Knochen (alte Bärenknochen): Schädel und Röhrenknochen
  const bone = (a) => `<g transform="rotate(${a})"><rect x="-9" y="-1.4" width="18" height="2.8" rx="1.4" fill="#E9E1CE"/><circle cx="-9" cy="-1.4" r="2" fill="#E9E1CE"/><circle cx="-9" cy="1.4" r="2" fill="#E9E1CE"/><circle cx="9" cy="-1.4" r="2" fill="#E9E1CE"/><circle cx="9" cy="1.4" r="2" fill="#E9E1CE"/></g>`;
  const skull = `<path d="M-10 0 C-10 -7 -4 -10 2 -9 C7 -8 10 -5 10 -1 L6 1 L-6 1 Z" fill="#E9E1CE"/><circle cx="-2" cy="-4" r="1.8" fill="#4A4038"/><path d="M-10 0 L-13 1 L-12 3 L-6 2 Z" fill="#DCD2BC"/>`;
  const boneSpots = [[8.4, 15.3], [9.1, 15.9], [20.2, 13.6], [14.2, 18.2], [7.6, 12.2]];
  for (let i = 0; i < 2 + (v.bones || 0) + 1; i++) { const [tx, ty] = boneSpots[i]; if (floorAt(Math.floor(tx), Math.floor(ty))) put(tx, ty, i === 0 || i === 3 ? skull : bone(i * 37 % 90 - 30)); }
  // Schneewehe im Eingang
  for (const [tx, ty, s] of [[3.2, 19.6, 1.2], [5.2, 20.8, 0.9], [2.4, 17.1, 0.8]]) if (floorAt(Math.floor(tx), Math.floor(ty))) put(tx, ty, `<path d="M${f(-30 * s)} 0 C${f(-20 * s)} ${f(-12 * s)} ${f(10 * s)} ${f(-14 * s)} ${f(30 * s)} 0 Z" fill="${SNOW[0]}"/><path d="M${f(-4 * s)} ${f(-10 * s)} C${f(10 * s)} ${f(-10 * s)} ${f(22 * s)} ${f(-5 * s)} ${f(30 * s)} 0 L${f(10 * s)} 0 Z" fill="${SNOW[1]}"/>`);
  // Bärin (Koloss-Pose, größer als normale Tiere) mit Jungem, Ivy
  put(den[0], den[1], `<g transform="scale(1.3)">${Br.sleep({ breath: 0.5 })}</g>`, 1);
  put(den[0] - 1.6, den[1] + 2.2, `<g transform="scale(0.95)">${Br.cubSleep(0.3)}</g>`, 1.1);
  girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
  const ivy = [9.4, 14.2];
  put(...ivy, `<g transform="scale(0.95)">${girl.idle(0)}</g>`, 1);
  girl.WINTER.look = null;
  items.sort((a, b) => a[0] - b[0]);
  return { body: ground + items.map((i) => i[1]).join(''), ivy: g(...ivy), center: g(11.6, 10.4) };
}

if (require.main === module) {
  const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(V);
  const PW = 900, PH = 600, Z = 0.74, IW = 300, IH = 200, IZ = 0.36;
  let body = '';
  ids.forEach((id, i) => {
    const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, s = scene(id), v = V[id], [cx, cy] = s.center, [ix, iy] = s.ivy;
    const dark = `<g><rect x="-2000" y="-2000" width="4000" height="4000" fill="${v.dark}" opacity="0.9" mask="url(#lm${id})"/></g>`;
    body += `<g transform="translate(${x0} ${y0})"><clipPath id="cp${id}"><rect width="${PW}" height="${PH}"/></clipPath><clipPath id="ci${id}"><rect width="${IW}" height="${IH}"/></clipPath>
      <mask id="lm${id}" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4000" height="4000"><rect x="-2000" y="-2000" width="4000" height="4000" fill="white"/>
        <circle cx="${f(ix)}" cy="${f(iy - 30)}" r="150" fill="url(#lg${id})"/><ellipse cx="${f(g(3, 18)[0])}" cy="${f(g(3, 18)[1])}" rx="260" ry="150" fill="url(#lg${id})"/></mask>
      <radialGradient id="lg${id}"><stop offset="0.55" stop-color="black"/><stop offset="1" stop-color="white"/></radialGradient>
      <g clip-path="url(#cp${id})"><rect width="${PW}" height="${PH}" fill="${v.dark}"/>
      <g transform="translate(${PW / 2} ${PH / 2 + 10}) scale(${Z}) translate(${-cx} ${-cy})">${s.body}</g></g>
      <g transform="translate(${PW - IW - 10} ${PH - IH - 10})"><rect x="-3" y="-3" width="${IW + 6}" height="${IH + 6}" fill="#F3F5F3"/><g clip-path="url(#ci${id})"><rect width="${IW}" height="${IH}" fill="${v.dark}"/>
        <g transform="translate(${IW / 2} ${IH / 2 + 10}) scale(${IZ}) translate(${-cx} ${-cy})">${s.body}${dark}</g></g>
        <text x="6" y="${IH - 8}" font-family="Trebuchet MS, Arial" font-size="12" fill="#F3F5F3">im Spiel: dunkel, nur Ivys Licht</text></g>
      <rect x="0" y="0" width="${PW}" height="34" fill="#F3F5F3" opacity="0.92"/>
      <text x="14" y="23" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${v.label}</text>
      <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
  });
  const WW = Math.min(2, ids.length) * PW, HH = Math.ceil(ids.length / 2) * PH;
  const out = path.join(__dirname, process.argv[2] ? `hoehle-${ids.join('-')}.svg` : 'hoehle.svg');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${HH}" width="${WW}" height="${HH}"><defs>${DEFS}</defs>${body}</svg>`;
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: WW, height: HH } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
module.exports = { scene, V, PICK };
