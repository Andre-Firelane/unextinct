// Tasmanischer Regenwald (Australien, plan.md 6f.3), erster Entwurf 23. Dezember 2026: Südbuche (Myrtenbuche) mit dichter,
// dunkler Krone, Baumfarn (brauner Faserstamm, Wedelkrone), Bodenfarn, bemooster Fels, bemooster Stamm. Gleicher flacher,
// eckiger Stil wie stil-tests/australien.cjs. Bäume mit der Marke <!--crown--> (Stamm | Krone, wiegt im Wind; Drehpunkte
// in tools/build-art.cjs SWAY). Vorschau: node stil-tests/regenwald.cjs → regenwald.png
const f = (n) => Number((+n).toFixed(1));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const sd = (i) => rng(9100 + i * 7919);
const CROWN = '<!--crown-->';

const R = {
  land: ['#5F7E48', '#577642', '#688A50'], moss: ['#6E9450', '#7FA45C', '#5A7C40'], mud: ['#4A3E2C', '#54462F'], bank: ['#7C7458', '#71694F'],
  water: ['#4F8C84', '#48847C'], deep: '#2F6560', haze: '#C9D8C4',
  trunk: ['#5A4434', '#46352A'], bark: ['#7A5A40', '#5E4430'], leaf: ['#2F5A36', '#3A6A40', '#4A7C4A'], frond: ['#4E8A3E', '#3E7432', '#66A04C'],
  rock: ['#8A8C84', '#74766E', '#5E605A'],
};
const shade = (rx, ry) => `<ellipse cx="0" cy="0" rx="${f(rx)}" ry="${f(ry)}" fill="#1E2A18" opacity="0.22"/>`;

// Südbuche: kräftiger dunkler Stamm, dichte, runde, dunkelgrüne Laubballen in drei Tönen
const BEECH_K = [0.9, 1.0, 1.15];
const BEECH_PIVOT = BEECH_K.map((k) => [0, f(-58 * k)]);
function beech(i) {
  const k = BEECH_K[i], r = sd(i), T = R.trunk, L = R.leaf;
  let s = shade(40 * k, 12 * k);
  const tr = [[-6 * k, 0], [-4.5 * k, -40 * k], [-3 * k, -62 * k], [3 * k, -62 * k], [5 * k, -40 * k], [7 * k, 0]];
  s += poly(tr, T[0]) + poly([tr[3], tr[4], tr[5], [1 * k, 0], [1 * k, -50 * k]], T[1]);
  s += poly([[-6 * k, 0], [-12 * k, 2 * k], [-4 * k, -6 * k]], T[1]) + poly([[7 * k, 0], [13 * k, 2 * k], [5 * k, -6 * k]], T[0]);   // Wurzelanlauf
  s += CROWN;
  const blob = (cx, cy, rr, c) => { const P = []; for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2 + r() * 0.3, q = rr * (0.82 + r() * 0.25);
    P.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.7]); } return poly(P, c); };
  const clumps = [[-26, -78, 24], [24, -80, 24], [0, -100, 28], [-14, -64, 18], [18, -64, 18], [-34, -94, 16], [34, -96, 16], [4, -120, 18]];
  for (const [cx, cy, rr] of clumps) { s += blob(cx * k, (cy + 6) * k, rr * k, L[0]); s += blob(cx * k - 2 * k, cy * k, rr * 0.85 * k, L[1]); s += blob(cx * k - 6 * k, (cy - 6) * k, rr * 0.42 * k, L[2]); }
  return s;
}
// Baumfarn (Dicksonia): brauner, faseriger Stamm, oben ein Schirm aus langen, gefiederten Wedeln
const FERN_K = [0.85, 1.0, 1.2];
const FERN_PIVOT = FERN_K.map((k) => [0, f(-46 * k)]);
function frond(a, len, k, c, c2, droop) {
  // gefiederter Wedel: Mittelrippe als leichter Bogen, Fiedern als schmale Dreiecke beidseits
  const ux = Math.cos(a), uy = Math.sin(a) * 0.55, n = 9;
  let s = '', px = 0, py = 0;
  const P = [];
  for (let j = 0; j <= n; j++) { const t = j / n; P.push([ux * len * t, uy * len * t + droop * t * t * k]); }
  s += `<path d="M${P.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')}" fill="none" stroke="${c2}" stroke-width="${f(1.4 * k)}" stroke-linecap="round"/>`;
  for (let j = 1; j < n; j++) {
    const [x, y] = P[j], [x2, y2] = P[j + 1], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const w = (1 - j / n) * 9 * k + 2 * k;
    for (const sg of [-1, 1]) s += poly([[x, y], [x + dx * 0.9, y + dy * 0.9], [x + dx * 0.2 + nx * w * sg, y + dy * 0.2 + ny * w * sg + 2 * k]], j % 2 ? c : c2);
    px = x; py = y;
  }
  return s;
}
function treefern(i) {
  const k = FERN_K[i], r = sd(10 + i), B = R.bark, F = R.frond;
  let s = shade(30 * k, 9 * k);
  const tr = [[-5 * k, 0], [-4.5 * k, -46 * k], [4.5 * k, -46 * k], [5 * k, 0]];
  s += poly(tr, B[0]) + poly([[1 * k, 0], [1 * k, -46 * k], tr[2], tr[3]], B[1]);
  for (let j = 0; j < 7; j++) { const y = -6 * k - j * 6 * k; s += `<path d="M${f(-4.5 * k)} ${f(y)} L${f(4.5 * k)} ${f(y - 2 * k)}" stroke="${B[1]}" stroke-width="${f(1.6 * k)}" opacity="0.7"/>`; }
  s += CROWN;
  // Krone oben am Stamm: hinten (aufrecht), dann seitlich, vorn (hängend)
  let c = '';
  const back = [-2.3, -1.85, -1.3, -0.85], side = [-2.9, -0.2, 3.1, 0.35], front = [2.3, 1.6, 0.95];
  for (const a of back) c += frond(a + (r() - 0.5) * 0.2, (44 + r() * 8) * k, k, F[1], F[0], -4);
  for (const a of side) c += frond(a + (r() - 0.5) * 0.2, (50 + r() * 6) * k, k, F[0], F[1], 22);
  for (const a of front) c += frond(a + (r() - 0.5) * 0.2, (42 + r() * 6) * k, k, F[2], F[0], 26);
  c += `<ellipse cx="0" cy="${f(-2 * k)}" rx="${f(5 * k)}" ry="${f(3 * k)}" fill="${B[0]}"/>`;
  return s + `<g transform="translate(0 ${f(-46 * k)})">${c}</g>`;
}
// Bodenfarn: niedriger Busch aus Wedeln
function fern(i) {
  const k = [0.8, 1.0, 1.2][i], r = sd(20 + i), F = R.frond;
  let s = shade(20 * k, 6 * k);
  const tilt = (a) => (a + Math.PI) % (Math.PI * 2);
  for (const a of [-2.6, -2.1, -1.55, -1.0, -0.55]) s += `<g transform="translate(0 ${f(-3 * k)})">${frond(a + (r() - 0.5) * 0.3, (28 + r() * 6) * k, k * 0.9, F[1], F[0], 4)}</g>`;
  for (const a of [-3.0, -0.15, 2.7, 0.5, 2.0, 1.1]) s += `<g transform="translate(0 ${f(-2 * k)})">${frond(a + (r() - 0.5) * 0.3, (26 + r() * 5) * k, k * 0.9, F[0], F[2], 10)}</g>`;
  void tilt;
  return s;
}
// bemooster Fels: grauer Block, oben ein Mooskissen
function mossrock(i) {
  const [w, h] = [[16, 12], [24, 18], [32, 22]][i], r = sd(30 + i), Rk = R.rock, M = R.moss, j = () => 0.92 + r() * 0.14;
  const P = [[-w, 0], [-w * 0.95, -h * 0.55 * j()], [-w * 0.6, -h * j()], [0, -h * 1.05 * j()], [w * 0.55, -h * 0.9 * j()], [w * 0.9, -h * 0.5 * j()], [w, 0]];
  let s = shade(w * 1.25, w * 0.4);
  s += poly(P, Rk[1]) + poly([P[0], P[1], P[2], P[3], [w * 0.05, -h * 0.5], [-w * 0.2, 0]], Rk[0]);
  s += poly([[-w * 0.7, -h * 0.92], [-w * 0.3, -h * 1.12], [w * 0.2, -h * 1.1], [w * 0.62, -h * 0.9], [w * 0.3, -h * 0.72], [-w * 0.35, -h * 0.74]], M[0]);
  s += poly([[-w * 0.5, -h * 0.98], [-w * 0.1, -h * 1.12], [w * 0.3, -h * 1.02], [-w * 0.05, -h * 0.9]], M[1]);
  s += poly([[-w * 0.95, -h * 0.5], [-w * 0.8, -h * 0.75], [-w * 0.7, -h * 0.4]], M[2]);
  return s;
}
// bemooster Stamm am Boden
function mosslog(i) {
  const k = [0.9, 1.15][i], T = R.trunk, M = R.moss;
  let s = shade(28 * k, 7 * k);
  s += poly([[-26 * k, -2 * k], [24 * k, -10 * k], [26 * k, -4 * k], [-24 * k, 4 * k]], T[1]) + poly([[-26 * k, -2 * k], [24 * k, -10 * k], [23 * k, -13 * k], [-25 * k, -6 * k]], T[0]);
  s += `<ellipse cx="${f(25 * k)}" cy="${f(-7 * k)}" rx="${f(2.6 * k)}" ry="${f(4 * k)}" fill="${R.bark[0]}"/>`;
  s += poly([[-20 * k, -5 * k], [-6 * k, -9 * k], [8 * k, -10 * k], [2 * k, -6 * k], [-14 * k, -3 * k]], M[0]) + poly([[-12 * k, -6 * k], [-2 * k, -9 * k], [4 * k, -8 * k], [-6 * k, -5 * k]], M[1]);
  for (const x of [-16, -4, 10]) s += poly([[x * k, -5 * k], [(x + 3) * k, -15 * k], [(x + 5) * k, -6 * k]], R.frond[1]);
  return s;
}

// ---- Weichere Wedel (Andre, 23. Dezember 2026: die ersten Farne waren zu stachelig). Vier Entwürfe für einen Wedel: ----
// A weiches Blatt: ein langes, spitz zulaufendes Blatt mit runden Kanten und heller Mittelrippe
// B runde Läppchen: kleine Ovale beidseits der Rippe, zur Spitze kleiner
// C Band mit Wellenkante: breites Blatt, dessen Rand in sanften Bögen gewellt ist
// D Blattbüschel: Farn als runde Rosette aus überlappenden, weichen Blattzungen (kein einzelner Wedel)
function softFrond(style, a, len, k, c, c2, droop) {
  const ux = Math.cos(a), uy = Math.sin(a) * 0.55, n = 10, P = [];
  for (let j = 0; j <= n; j++) { const t = j / n; P.push([ux * len * t, uy * len * t + droop * t * t * k]); }
  const nrm = (j) => { const [x, y] = P[Math.max(0, j - 1)], [x2, y2] = P[Math.min(n, j + 1)], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const W = (t) => Math.sin(Math.PI * Math.min(1, t * 1.15)) * (style === 'C' ? 12 : 10.5) * k * (1 - t * 0.3);
  let s = '';
  if (style === 'A' || style === 'C') {
    const L = [], R = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n, [nx, ny] = nrm(j), w = W(t) * (style === 'C' ? (j % 2 ? 1.05 : 0.62) : 1);
      L.push([P[j][0] + nx * w, P[j][1] + ny * w]); R.push([P[j][0] - nx * w, P[j][1] - ny * w]);
    }
    const path = (pts) => pts.map(([x, y], i) => (i ? 'L' : 'M') + f(x) + ' ' + f(y)).join(' ');
    s += `<path d="${path([...L, ...R.reverse()])} Z" fill="${c}" stroke="${c}" stroke-width="${f(1.2 * k)}" stroke-linejoin="round"/>`;
    s += `<path d="${path(L)}" fill="none" stroke="${c2}" stroke-width="${f(1.6 * k)}" stroke-linejoin="round" opacity="0.55"/>`;
    s += `<path d="${path(P)}" fill="none" stroke="${R_.rib}" stroke-width="${f(1.1 * k)}" stroke-linecap="round" opacity="0.7"/>`;
  } else if (style === 'B') {
    s += `<path d="M${P.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')}" fill="none" stroke="${c2}" stroke-width="${f(1.4 * k)}" stroke-linecap="round"/>`;
    for (let j = 1; j < n; j++) {
      const t = j / n, [nx, ny] = nrm(j), w = W(t) * 0.55 + 1.2 * k, [x, y] = P[j];
      for (const sg of [-1, 1]) s += `<ellipse cx="${f(x + nx * w * 0.7 * sg)}" cy="${f(y + ny * w * 0.7 * sg)}" rx="${f(w * 0.62)}" ry="${f(w * 0.4)}" fill="${j % 2 ? c : c2}" transform="rotate(${f(Math.atan2(ny * sg, nx * sg) * 180 / Math.PI)} ${f(x + nx * w * 0.7 * sg)} ${f(y + ny * w * 0.7 * sg)})"/>`;
    }
  }
  return s;
}
const R_ = { rib: '#9CC27A' };
// Bodenfarn in Stil A–D
function fernV(style, i) {
  const k = [0.85, 1.0, 1.2][i], r = sd(40 + i), F = R.frond;
  let s = shade(22 * k, 7 * k);
  if (style === 'D') {
    const blob = (cx, cy, w, h, ang, c) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(w)}" ry="${f(h)}" fill="${c}" transform="rotate(${f(ang)} ${f(cx)} ${f(cy)})"/>`;
    for (const [a, c] of [[-150, F[1]], [-30, F[1]], [-115, F[0]], [-65, F[0]], [-90, F[2]], [-175, F[0]], [-5, F[0]]]) {
      const rad = a * Math.PI / 180, d = 12 * k;
      s += blob(Math.cos(rad) * d, -6 * k + Math.sin(rad) * d * 0.7, 14 * k, 5.5 * k, a, c);
    }
    return s;
  }
  for (const a of [-2.6, -2.1, -1.55, -1.0, -0.55]) s += `<g transform="translate(0 ${f(-3 * k)})">${softFrond(style, a + (r() - 0.5) * 0.3, (26 + r() * 5) * k, k * 0.85, F[1], F[0], 4)}</g>`;
  for (const a of [-3.0, -0.15, 2.7, 0.45]) s += `<g transform="translate(0 ${f(-2 * k)})">${softFrond(style, a + (r() - 0.5) * 0.3, (24 + r() * 4) * k, k * 0.85, F[0], F[2], 9)}</g>`;
  return s;
}
// Baumfarn in Stil A–D (Stamm wie gehabt)
function treefernV(style, i) {
  const k = FERN_K[i], r = sd(50 + i), B = R.bark, F = R.frond;
  let s = shade(30 * k, 9 * k);
  const tr = [[-5 * k, 0], [-4.5 * k, -46 * k], [4.5 * k, -46 * k], [5 * k, 0]];
  s += poly(tr, B[0]) + poly([[1 * k, 0], [1 * k, -46 * k], tr[2], tr[3]], B[1]);
  for (let j = 0; j < 7; j++) { const y = -6 * k - j * 6 * k; s += `<path d="M${f(-4.5 * k)} ${f(y)} L${f(4.5 * k)} ${f(y - 2 * k)}" stroke="${B[1]}" stroke-width="${f(1.6 * k)}" opacity="0.7"/>`; }
  s += CROWN;
  let c = '';
  if (style === 'D') {
    const blob = (cx, cy, w, h, ang, col) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(w)}" ry="${f(h)}" fill="${col}" transform="rotate(${f(ang)} ${f(cx)} ${f(cy)})"/>`;
    for (const [a, col, d] of [[-160, F[1], 24], [-20, F[1], 24], [-125, F[0], 22], [-55, F[0], 22], [-90, F[1], 18], [160, F[0], 22], [20, F[0], 22], [-90, F[2], 6], [135, F[2], 16], [45, F[2], 16]]) {
      const rad = a * Math.PI / 180;
      c += blob(Math.cos(rad) * d * k, Math.sin(rad) * d * 0.45 * k + (a > 0 ? 6 * k : 0), 20 * k, 7 * k, a > 90 || a < -90 ? a + 180 : a, col);
    }
  } else {
    const back = [-2.3, -1.85, -1.3, -0.85], side = [-2.9, -0.2, 3.1, 0.35], front = [2.3, 1.6, 0.95];
    for (const a of back) c += softFrond(style, a + (r() - 0.5) * 0.2, (44 + r() * 8) * k, k * 1.1, F[1], F[0], -4);
    for (const a of side) c += softFrond(style, a + (r() - 0.5) * 0.2, (48 + r() * 6) * k, k * 1.1, F[0], F[1], 22);
    for (const a of front) c += softFrond(style, a + (r() - 0.5) * 0.2, (40 + r() * 6) * k, k * 1.1, F[2], F[0], 26);
  }
  c += `<ellipse cx="0" cy="${f(-2 * k)}" rx="${f(5 * k)}" ry="${f(3 * k)}" fill="${B[0]}"/>`;
  return s + `<g transform="translate(0 ${f(-46 * k)})">${c}</g>`;
}

// Farne im Spiel: Entwurf A (weiche Wedel, Andre 23. Dezember 2026)
const RAINFOREST = {
  CELLS: {
    beech: { CW: 140, CH: 170, FX: 70, FY: 156 }, treefern: { CW: 150, CH: 150, FX: 75, FY: 132 }, fern: { CW: 100, CH: 60, FX: 50, FY: 44 },
    mossrock: { CW: 90, CH: 56, FX: 45, FY: 44 }, mosslog: { CW: 76, CH: 40, FX: 38, FY: 28 },
  },
  PIVOT: { beech: BEECH_PIVOT, treefern: FERN_PIVOT },
  beech: (p, i) => beech(i), treefern: (p, i) => treefernV('A', i), fern: (p, i) => fernV('A', i), mossrock: (p, i) => mossrock(i), mosslog: (p, i) => mosslog(i),
  palette: R,
};
module.exports = { RAINFOREST };

// Vorschau: alle Teile nebeneinander, Ivy zum Größenvergleich
if (require.main === module) {
  const fs = require('fs'), path = require('path');
  const { DEFS } = require('./chars.cjs'), girl = require('./girl.cjs');
  if (process.argv[2] === 'farne') {   // node stil-tests/regenwald.cjs farne → regenwald-farne.png (Entwürfe A–D)
    const W = 1200, H = 560;
    let body = `<rect width="${W}" height="${H}" fill="${R.land[0]}"/>`;
    ['A', 'B', 'C', 'D'].forEach((st, n) => {
      const x0 = 40 + n * 290, gy = 250;
      body += `<text x="${x0 + 10}" y="40" font-family="sans-serif" font-size="26" font-weight="700" fill="#F4F0E0">${st}</text>`;
      body += `<g transform="translate(${x0 + 80} ${gy})">${treefernV(st, 1).replace(CROWN, '')}</g>`;
      body += `<g transform="translate(${x0 + 200} ${gy + 10})">${treefernV(st, 0).replace(CROWN, '')}</g>`;
      body += `<g transform="translate(${x0 + 60} ${gy + 200})">${fernV(st, 2)}</g><g transform="translate(${x0 + 150} ${gy + 220})">${fernV(st, 1)}</g><g transform="translate(${x0 + 230} ${gy + 200})">${fernV(st, 0)}</g>`;
    });
    body += `<g transform="translate(1150 ${H - 20})">${girl.idle(0)}</g>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
    const out = path.join(__dirname, 'regenwald-farne.svg'); fs.writeFileSync(out, svg);
    let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
      for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
    (async () => { const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
      await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close(); console.log(out.replace('.svg', '.png')); })();
    return;
  }
  const W = 1100, H = 300, GY = 220;
  let body = `<rect width="${W}" height="${H}" fill="${R.land[0]}"/>`;
  const items = [['beech', 0, 80], ['beech', 1, 210], ['beech', 2, 350], ['treefern', 0, 480], ['treefern', 1, 580], ['treefern', 2, 700], ['fern', 0, 790], ['fern', 2, 860], ['mossrock', 1, 940], ['mosslog', 1, 1030]];
  for (const [k, i, x] of items) body += `<g transform="translate(${x} ${GY})">${RAINFOREST[k](0, i).replace(CROWN, '')}</g>`;
  body += `<g transform="translate(620 ${GY + 40})">${girl.idle(0)}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
  const out = path.join(__dirname, 'regenwald.svg'); fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => { const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close(); console.log(out.replace('.svg', '.png')); })();
}
