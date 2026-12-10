// Eiszeit, zweite Karte: Felsküste (Riesenalk, plan.md 6d.2). Stil-Test für Look & Feel, noch keine Spielkarte.
// Land oben, Meer unten (geht in Nebel über, wie der Rand der Steppe). An der Küste Felsbänder (erhöht), auf denen die Alke
// sitzen; im Wasser Fischschatten, Eisschollen, ein bettelnder Alk. 4 Looks auf demselben Ausschnitt, Ivy zum Größenvergleich.
// node stil-tests/eis-kueste.cjs → stil-tests/eis-kueste.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const auk = require('./auk.cjs');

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
  A: { label: 'A  Grauer Fels: Felsbänder mit Moos, dunkles Meer, weiße Gischt',
    land: ['#9A9C94', '#8E918A', '#A6A79E'], snow: ['#F1F4F4', '#E2E8EA'], snowAmt: 0.3, top: ['#8A9096', '#7E858B'], side: ['#6E757C', '#565C62'],
    moss: '#8FA36A', sea: ['#3E6F80', '#386676'], deep: '#2E5866', foam: '#F4FAFB', fog: '#E3E9EB', shade: '#22313A', stacks: 0, floes: 4, kind: 'rock' },
  B: { label: 'B  Schneeküste: alles verschneit, türkises Wasser, viele Eisschollen',
    land: ['#F3F6F7', '#E6EDF0', '#DCE6EB'], snow: ['#FFFFFF', '#EEF4F7'], snowAmt: 1, top: ['#EEF3F5', '#E2EAEE'], side: ['#A9BCC6', '#8EA4B0'],
    moss: null, sea: ['#4FA3B5', '#4799AB'], deep: '#3A8597', foam: '#FFFFFF', fog: '#EEF4F7', shade: '#2E5A70', stacks: 0, floes: 9, kind: 'snow' },
  C: { label: 'C  Kiesstrand: heller Kies, Felsnadeln im Meer, graublaues Wasser',
    land: ['#C2BCB0', '#B6B0A4', '#CBC6BB'], snow: ['#F1F4F4', '#E2E8EA'], snowAmt: 0.22, top: ['#A9A9A2', '#9C9D96'], side: ['#7E8180', '#686B6B'],
    moss: '#9FAE7A', sea: ['#4F7F95', '#48768B'], deep: '#3C677B', foam: '#F2F7F9', fog: '#E4E9EC', shade: '#26343C', stacks: 4, floes: 3, kind: 'pebble' },
  D: { label: 'D  Basalt: dunkle Säulen als Stufen, orange Flechten, tiefes Meer',
    land: ['#7A7E80', '#6E7274', '#868A8B'], snow: ['#F1F4F4', '#E2E8EA'], snowAmt: 0.25, top: ['#55595E', '#4C5055'], side: ['#3E4247', '#34383C'],
    moss: '#D88A3A', sea: ['#2F5F70', '#2A5666'], deep: '#234A58', foam: '#EAF4F7', fog: '#DDE4E7', shade: '#1C262C', stacks: 0, floes: 3, kind: 'basalt' },
};

const N = 34;
function scene(id) {
  const v = V[id], r = rng(2024), nA = noise(13, 2.4), nS = noise(77, 5), nC = noise(41, 4);
  // Küstenlinie: Wasser, wenn tx + ty über der wackelnden Grenze liegt (unten im Bild)
  const coast = (tx, ty) => 37 + (nC(tx - ty + 40, 3) - 0.5) * 7;
  const water = (tx, ty) => tx + ty > coast(tx, ty);
  const ledge = (tx, ty) => !water(tx, ty) && (water(tx + 1, ty) || water(tx, ty + 1) || water(tx + 1, ty + 1) || water(tx + 2, ty + 1) || water(tx + 1, ty + 2));
  const H = (tx, ty) => (v.kind === 'basalt' ? 16 + ((tx * 7 + ty * 13) % 3) * 8 : 18);
  let ground = '';
  const items = [];
  const put = (tx, ty, svg, dz = 0.5) => { const [x, y] = g(tx, ty); items.push([tx + ty + dz, `<g transform="translate(${f(x)} ${f(y)})">${svg}</g>`]); };
  for (let tx = 2; tx < N; tx++) for (let ty = 2; ty < N; ty++) {
    const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)];
    if (water(tx, ty)) {
      const far = tx + ty - coast(tx, ty);
      ground += poly(T, far > 4 ? v.deep : v.sea[(tx + ty) % 2], ` stroke="${far > 4 ? v.deep : v.sea[(tx + ty) % 2]}" stroke-width="0.6"`);
      continue;
    }
    const alt = nA(tx, ty) > 0.55 ? 1 : nA(ty, tx) > 0.7 ? 2 : 0;
    const snowy = nS(tx, ty) < v.snowAmt;
    if (ledge(tx, ty)) {       // Felsband: erhöhte Kachel, Seitenwände zum Wasser hin
      const h = H(tx, ty), up = (p) => [p[0], p[1] - h];
      let s = '';
      ground += poly(T, v.side[1]);
      if (water(tx, ty + 1) || !ledge(tx, ty + 1)) s += poly([up(T[3]), up(T[2]), T[2], T[3]], v.side[0]);
      if (water(tx + 1, ty) || !ledge(tx + 1, ty)) s += poly([up(T[1]), up(T[2]), T[2], T[1]], v.side[1]);
      const topCol = snowy ? v.snow[0] : v.top[(tx + ty) % 2];
      if (v.kind === 'basalt') { const c = up(g(tx + 0.5, ty + 0.5)); s += poly(T.map(up), v.top[1]) + poly([0, 1, 2, 3, 4, 5].map((k) => [c[0] + Math.cos(k * Math.PI / 3) * 26, c[1] + Math.sin(k * Math.PI / 3) * 13]), topCol); }
      else s += poly(T.map(up), topCol, ` stroke="${topCol}" stroke-width="0.6"`);
      if (v.moss && !snowy && r() < 0.5) { const [mx, my] = up(g(tx + 0.2 + r() * 0.6, ty + 0.2 + r() * 0.6)); s += `<ellipse cx="${f(mx)}" cy="${f(my)}" rx="${f(5 + r() * 6)}" ry="${f(2.5 + r() * 2)}" fill="${v.moss}" opacity="0.85"/>`; }
      items.push([tx + ty + 1.05, s]);
      continue;
    }
    const col = snowy ? v.snow[alt % 2] : v.land[alt];
    ground += poly(T, col, ` stroke="${col}" stroke-width="0.6"`);
    if (v.kind === 'pebble' && !snowy) for (let k = 0; k < 3; k++) { const [px, py] = g(tx + r(), ty + r()); ground += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(2 + r() * 2)}" ry="${f(1.2 + r())}" fill="${r() < 0.5 ? '#A39D91' : '#D6D1C6'}"/>`; }
  }
  // Gischt entlang der Küste: weiße Säume auf dem Wasser vor den Felsbändern
  for (let tx = 2; tx < N; tx++) for (let ty = 2; ty < N; ty++) if (water(tx, ty) && (!water(tx - 1, ty) || !water(tx, ty - 1))) {
    const [x, y] = g(tx + 0.5, ty + 0.3); ground += `<path d="M${f(x - 18)} ${f(y)} Q${f(x)} ${f(y - 5)} ${f(x + 18)} ${f(y)}" fill="none" stroke="${v.foam}" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`;
  }
  // Fischschatten
  for (const [tx, ty, big] of [[22, 21.5, 1], [17.5, 24.5, 0], [25.5, 18, 0], [20, 26, 1]]) { const [x, y] = g(tx, ty); ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${big ? 13 : 8}" ry="${big ? 5 : 3.4}" fill="#16303A" opacity="0.35"/>`; }
  // Eisschollen
  for (let k = 0, n = 0; k < 400 && n < v.floes; k++) {
    const tx = 10 + r() * 22, ty = 10 + r() * 22; if (!water(tx, ty) || !water(tx - 1.5, ty - 1.5) || tx + ty > 48) continue;
    const w = 14 + r() * 22, h = w * 0.5, P = [[-w, 0], [-w * 0.6, -h * 0.7], [w * 0.3, -h * 0.8], [w, -h * 0.1], [w * 0.6, h * 0.6], [-w * 0.5, h * 0.55]];
    put(tx, ty, poly(P.map(([a, b]) => [a, b + 4]), '#9FCFDD') + poly(P, '#F4FAFC') + poly([P[0], P[1], P[2], [0, -h * 0.2]], '#FFFFFF'), 0.1); n++;
  }
  // Felsnadeln im Meer (C)
  for (let k = 0, n = 0; k < 300 && n < v.stacks; k++) {
    const tx = 14 + r() * 16, ty = 14 + r() * 16; if (!water(tx, ty) || !water(tx - 2, ty - 2) || tx + ty > 46) continue;
    const w = 14 + r() * 8, h = 50 + r() * 50;
    put(tx, ty, `<ellipse cx="0" cy="2" rx="${f(w * 1.3)}" ry="${f(w * 0.45)}" fill="none" stroke="${v.foam}" stroke-width="2"/>` + poly([[-w, 0], [-w * 0.8, -h * 0.7], [-w * 0.2, -h], [w * 0.5, -h * 0.85], [w, 0]], v.side[0]) +
      poly([[-w * 0.2, -h], [w * 0.5, -h * 0.85], [w, 0], [w * 0.2, 0]], v.side[1]) + poly([[-w * 0.5, -h * 0.9], [-w * 0.2, -h], [w * 0.4, -h * 0.87], [w * 0.1, -h * 0.78]], v.snow[0]), 0.8); n++;
  }
  // Land: Findlinge, Treibholz, Strandgras, Schneewehen
  const freeLand = (tx, ty) => !water(tx, ty) && !ledge(tx, ty) && !water(tx + 2, ty + 2);
  const rock = (w, h) => { const P = [[-w, 0], [-w * 0.9, -h * 0.55], [-w * 0.3, -h], [w * 0.5, -h * 0.85], [w, 0]];
    return `<ellipse cx="0" cy="0" rx="${f(w * 1.1)}" ry="${f(w * 0.4)}" fill="${v.shade}" opacity="0.15"/>` + poly(P, v.side[0]) + poly([P[0], P[1], P[2], [0, -h * 0.35], [-w * 0.2, 0]], v.top[0]) + (r() < 0.6 ? poly([[-w * 0.75, -h * 0.62], P[2], P[3], [w * 0.1, -h * 0.72]], v.snow[0]) : ''); };
  const tuft = (s) => Array.from({ length: 6 }, (_, i) => { const x = (i - 2.5) * 2.2 * s, h = (8 + ((i * 7) % 5) * 2) * s; return poly([[x - 1.3 * s, 0], [x + (i - 2.5) * 1.2 * s, -h], [x + 1.3 * s, 0]], i % 2 ? '#C9B678' : '#A99A5E'); }).join('');
  const wood = () => `<path d="M-22 0 L20 -6 L22 -2 L-20 4 Z" fill="#9A8064"/><path d="M-22 0 L20 -6 L20 -4 L-21 2 Z" fill="#B49A7C"/><path d="M8 -4 L14 -12" stroke="#9A8064" stroke-width="3" stroke-linecap="round"/>`;
  for (let k = 0, n = 0; k < 500 && n < 7; k++) { const tx = 6 + r() * 20, ty = 6 + r() * 20; if (!freeLand(tx, ty)) continue; put(tx, ty, rock(16 + r() * 20, 18 + r() * 22)); n++; }
  for (let k = 0, n = 0; k < 600 && n < (v.kind === 'snow' ? 6 : 30); k++) { const tx = 6 + r() * 22, ty = 6 + r() * 22; if (!freeLand(tx, ty)) continue; put(tx, ty, tuft(0.8 + r() * 0.5)); n++; }
  for (let k = 0, n = 0; k < 300 && n < 3; k++) { const tx = 8 + r() * 20, ty = 8 + r() * 20; if (!freeLand(tx, ty)) continue; put(tx, ty, wood()); n++; }
  // Alke auf den Felsbändern, einer bettelt im Wasser; Ivy angelt am Rand
  const onLedge = []; for (let tx = 10; tx < 30; tx++) for (let ty = 10; ty < 30; ty++) if (ledge(tx, ty) && Math.abs(tx - ty) < 9) onLedge.push([tx, ty]);
  onLedge.sort((a, b) => (a[0] - a[1]) - (b[0] - b[1]));
  const pick = [onLedge[Math.floor(onLedge.length * 0.62)], onLedge[Math.floor(onLedge.length * 0.68)], onLedge[Math.floor(onLedge.length * 0.8)]];
  auk.VARIANT.id = 'B';
  pick.forEach(([tx, ty], i) => put(tx + 0.5, ty + 0.5, `<g transform="translate(0 ${-H(tx, ty)})${i === 1 ? ' scale(-1 1)' : ''}">${i === 2 ? auk.walk(0.3) : auk.idle(i * 0.3)}</g>`, 1.2));
  const [ix, iy] = onLedge[Math.floor(onLedge.length * 0.4)];
  girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
  put(ix + 0.5, iy + 0.5, `<g transform="translate(0 ${-H(ix, iy)}) scale(0.95)">${girl.idle(0)}</g>`, 1.2);
  girl.WINTER.look = null;
  // bettelnder Alk vor Ivy im Wasser
  for (let d = 2; d < 6; d++) if (water(ix + d, iy + d)) { put(ix + d + 0.8, iy + d + 0.8, auk.beg(0.25), 0.2); break; }
  items.sort((a, b) => a[0] - b[0]);
  // Meer geht in Nebel über (unten), dahinter nichts
  const [ax, ay] = g(25, 25);
  const defs = `<linearGradient id="kf${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(ay + 40)}" x2="0" y2="${f(ay + 220)}"><stop offset="0" stop-color="${v.fog}" stop-opacity="0"/><stop offset="1" stop-color="${v.fog}" stop-opacity="1"/></linearGradient>`;
  const fog = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="url(#kf${id})"/>`;
  return { defs, body: ground + items.map((i) => i[1]).join('') + fog, label: v.label, bg: v.fog };
}

if (require.main === module) {
  const PW = 820, PH = 500, Z = 1.15, cx = g(18, 18);
  let defs = DEFS, body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#26323B"/>`;
  ['A', 'B', 'C', 'D'].forEach((id, i) => {
    const s = scene(id), x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
    defs += s.defs + `<clipPath id="cp${id}"><rect x="${x0 + 8}" y="${y0 + 8}" width="${PW - 16}" height="${PH - 16}" rx="8"/></clipPath>`;
    body += `<g clip-path="url(#cp${id})"><rect x="${x0}" y="${y0}" width="${PW}" height="${PH}" fill="${s.bg}"/>`;
    body += `<g transform="translate(${x0 + PW / 2} ${y0 + PH / 2 - 10}) scale(${Z}) translate(${-cx[0]} ${-cx[1] - 30})">${s.body}</g></g>`;
    body += `<rect x="${x0 + 18}" y="${y0 + 18}" width="${s.label.length * 7.6 + 20}" height="30" rx="6" fill="#F7EEDC" opacity="0.94"/>`;
    body += `<text x="${x0 + 28}" y="${y0 + 39}" font-family="Bahnschrift, sans-serif" font-size="14" fill="${C.ink}">${s.label}</text>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${defs}</defs>${body}</svg>`;
  const out = path.join(__dirname, 'eis-kueste.svg');
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: PW * 2, height: PH * 2 } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
module.exports = { scene, V };

// ---------- Spielbilder für die Felsküste (Look D Basalt, Andre 10. Dezember 2026): Ursprung = Fußpunkt ----------
const KV = V.D;
const seededK = (i) => rng(3000 + i * 7919);
// eine sechseckige Basaltsäule: Fuß bei (x, 0), Höhe h, halbe Breite w; Deckel hell (oft Schnee/Flechte), Seiten dunkel
function hexCol(x, y, w, h, top, r) {
  const hx = (k) => [x + Math.cos(k * Math.PI / 3) * w, y + Math.sin(k * Math.PI / 3) * w * 0.5];
  const T = [0, 1, 2, 3, 4, 5].map((k) => { const [a, b] = hx(k); return [a, b - h]; });
  const B = [0, 1, 2, 3, 4, 5].map(hx);
  let s = poly([T[0], T[1], B[1], B[0]], KV.side[1]) + poly([T[1], T[2], B[2], B[1]], KV.side[0]) + poly([T[2], T[3], B[3], B[2]], '#464A4F');
  s += poly(T, top);
  if (r() < 0.18) { const [mx, my] = [x + (r() - 0.5) * w * 0.8, y - h + (r() - 0.5) * w * 0.3]; s += `<ellipse cx="${f(mx)}" cy="${f(my)}" rx="${f(w * 0.35)}" ry="${f(w * 0.16)}" fill="${KV.moss}" opacity="0.9"/>`; }
  return s;
}
// Säulengruppe im Wasser vor dem Ufer: hinten hoch, vorne niedrig (die Höhenstufen an der Wasserkante); kein Gischtring (Andre)
function basalt(i) {
  const r = seededK(i), cols = [];
  const n = [3, 4, 5][i];
  for (let k = 0; k < n; k++) cols.push([(k - (n - 1) / 2) * 15 + (r() - 0.5) * 6, -((k % 2) * 6) + (r() - 0.5) * 3, 9 + r() * 2, 12 + r() * 26 - (k % 2) * 8]);
  cols.sort((a, b) => a[1] - b[1]);
  let s = '';
  for (const [x, y, w, h] of cols) s += hexCol(x, y, w, Math.max(6, h), r() < 0.35 ? KV.snow[0] : KV.top[Math.floor(r() * 2)], r);
  return s;
}
// dunkler Uferfels (an Land, Rand und innen)
function darkRock(w, h, r) {
  const j = () => (r() - 0.5) * 0.12;
  const P = [[-1, 0], [-0.95 + j(), -0.5 + j()], [-0.5 + j(), -0.92], [0.2 + j(), -1], [0.8 + j(), -0.66 + j()], [1, 0]].map(([x, y]) => [x * w, y * h]);
  const ridge = [0.05 * w, -0.35 * h];
  let s = `<ellipse cx="0" cy="0" rx="${f(w * 1.1)}" ry="${f(w * 0.4)}" fill="${KV.shade}" opacity="0.18"/>`;
  s += poly(P, KV.side[0]) + poly([P[0], P[1], P[2], P[3], ridge, [-0.2 * w, 0]], KV.top[0]) + poly([ridge, P[3], P[4], P[5], [0.3 * w, 0]], KV.side[1]);
  if (r() < 0.7) s += poly([[P[1][0] * 0.9, P[1][1] * 0.95], P[2], P[3], [P[4][0] * 0.95, P[4][1] * 0.98], [0.3 * w, -0.72 * h], [-0.2 * w, -0.66 * h]], KV.snow[0]);
  else s += `<ellipse cx="${f(-0.3 * w)}" cy="${f(-0.6 * h)}" rx="${f(w * 0.3)}" ry="${f(h * 0.12)}" fill="${KV.moss}" opacity="0.9"/>`;
  return s;
}
function driftwood(i) {
  const k = [1, 1.25][i];
  return `<g transform="scale(${k})"><ellipse cx="0" cy="2" rx="24" ry="5" fill="${KV.shade}" opacity="0.15"/><path d="M-22 0 L20 -6 L22 -2 L-20 4 Z" fill="#9A8064"/><path d="M-22 0 L20 -6 L20 -4 L-21 2 Z" fill="#B49A7C"/>` +
    (i ? '<path d="M8 -4 L14 -12" stroke="#9A8064" stroke-width="3" stroke-linecap="round"/>' : '<path d="M-6 -1 L-12 -9" stroke="#9A8064" stroke-width="3" stroke-linecap="round"/>') + '</g>';
}
function shoreGrass(s) {
  return Array.from({ length: 6 }, (_, i) => { const x = (i - 2.5) * 2.2 * s, h = (8 + ((i * 7) % 5) * 2) * s; return poly([[x - 1.3 * s, 0], [x + (i - 2.5) * 1.2 * s, -h], [x + 1.3 * s, 0]], i % 2 ? '#C9B678' : '#A99A5E'); }).join('');
}
function floe(i) {
  const w = [16, 24, 32][i], h = w * 0.5, P = [[-w, 0], [-w * 0.6, -h * 0.7], [w * 0.3, -h * 0.8], [w, -h * 0.1], [w * 0.6, h * 0.6], [-w * 0.5, h * 0.55]];
  return poly(P.map(([a, b]) => [a, b + 4]), '#9FCFDD') + poly(P, '#F4FAFC') + poly([P[0], P[1], P[2], [0, -h * 0.2]], '#FFFFFF');
}
const COAST = {
  CELLS: { basalt: { CW: 130, CH: 80, FX: 65, FY: 58 }, darkrock: { CW: 110, CH: 80, FX: 55, FY: 66 }, driftwood: { CW: 70, CH: 40, FX: 35, FY: 26 },
    shoregrass: { CW: 34, CH: 28, FX: 17, FY: 24 }, floe: { CW: 80, CH: 40, FX: 40, FY: 22 } },
  basalt: (p, i) => basalt(i),
  darkrock: (p, i) => darkRock([[30, 34], [22, 22], [42, 46]][i][0], [[30, 34], [22, 22], [42, 46]][i][1], seededK(10 + i)),
  driftwood: (p, i) => driftwood(i),
  shoregrass: (p, i) => shoreGrass([0.85, 1.05, 1.2][i]),
  floe: (p, i) => floe(i),
  palette: KV,
};
module.exports.COAST = COAST;
