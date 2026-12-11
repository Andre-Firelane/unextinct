// Eiszeit, vierte Karte: Gletscherrand (ersetzt den Höhlenberg, plan.md 6d.4; Wollnashorn, Säbelzahnkatze, Teratorn, Riesenpfeifhase).
// Stil-Test für Look & Feel: hinten die Gletscherzunge als eckige Eiswand (Kartenrand), davor ein Gürtel Moränen-Geröll mit
// Pfeifhasen-Bauen, ein Schmelzwasserbach aus einem Eistor, Schneewehen, Findlinge, Spalten im Eis.
// 4 Looks auf demselben Ausschnitt, Ivy, Wollnashorn, Säbelzahnkatze und Pfeifhase zum Größenvergleich.
// node stil-tests/eis-gletscher.cjs [A,B] → stil-tests/eis-gletscher.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const RH = require('./rhino.cjs');
const SM = require('./smilodon.cjs');
const PK = require('./pika.cjs');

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
  A: { label: 'A  Blaues Eis: hellblaue Gletscherwand, graue Moräne, türkiser Bach, Schneeboden mit Gras',
    land: ['#E9EEF0', '#DDE5E8', '#C9C6A4'], landMix: 0.3, moraine: ['#9A9A96', '#8A8B88', '#ABAAA4'], stone: ['#6E7275', '#B9B8B2', '#858886'],
    ice: { top: '#EAF7FB', side: '#A9DCEC', sideD: '#7FC2DA', band: '#C9EBF4', crack: '#3F7F9E', cave: '#1F5470' },
    water: ['#5FC2CF', '#55B8C6'], deep: '#3C98AC', foam: '#EAF8FA', drift: ['#FFFFFF', '#E3ECF1', '#C8D8E2'], lichen: 0, fog: '#E8EFF2', H: 64 },
  B: { label: 'B  Moräne und Flechten: brauner Schutt, Moos und Flechten, mehr Felsen, Eis etwas grauer',
    land: ['#A9A486', '#9E997B', '#B3AE90'], landMix: 0.65, moraine: ['#8C8378', '#7E766C', '#9A9186'], stone: ['#5F5A55', '#ADA59A', '#7A736B'],
    ice: { top: '#E4EFF2', side: '#A6CCD8', sideD: '#7EAABC', band: '#C4DCE3', crack: '#4A7385', cave: '#22475A' },
    water: ['#5AA8B8', '#529FAF'], deep: '#3D8495', foam: '#E2F0F2', drift: ['#F6F8F8', '#E3EAEC', '#CCD7DB'], lichen: 1, fog: '#E4E8E6', H: 56, rocks: 9 },
  C: { label: 'C  Weißes Schneefeld: viel Schnee mit blauen Schatten, dunkle Spalten auch im Boden',
    land: ['#F3F6F7', '#E6EDF0', '#D7E2E8'], landMix: 0.08, moraine: ['#A3A6A8', '#94979A', '#B4B6B7'], stone: ['#5E666C', '#C2C6C8', '#80878C'],
    ice: { top: '#F4FBFD', side: '#B6E0EE', sideD: '#86C3DA', band: '#D6EFF6', crack: '#2E6A88', cave: '#173F56' },
    water: ['#4FB2C6', '#48A8BC'], deep: '#2F8AA0', foam: '#F2FAFC', drift: ['#FFFFFF', '#E6EEF2', '#C6D6E0'], lichen: 0, fog: '#EDF2F5', H: 72, groundCracks: true },
  D: { label: 'D  Alpenglühen: Abendlicht, rosa-violettes Eis, kühler Boden, warme Lichtkanten',
    land: ['#D9D3D6', '#CDC6CC', '#B8B39C'], landMix: 0.3, moraine: ['#968C90', '#877E83', '#A69CA0'], stone: ['#635A62', '#C2B4B4', '#7E7378'],
    ice: { top: '#FBE9EC', side: '#C9B8DA', sideD: '#9C8EBE', band: '#E8D3E2', crack: '#5E4E86', cave: '#2E2650' },
    water: ['#6EA6C8', '#669EC0'], deep: '#4C82A8', foam: '#F6EEF4', drift: ['#FFF4F2', '#EADFE6', '#CFC4D6'], lichen: 0, fog: '#E9DDE3', H: 64, glow: '#FFB48A' },
};

const N = 36;
function scene(id) {
  const v = V[id], r = rng(9091), nA = noise(13, 2.4), nE = noise(55, 3.5), nM = noise(91, 2.2), nB = noise(31, 3.2);
  const u = (tx, ty) => tx - ty, w = (tx, ty) => tx + ty;
  // Eisrand: hinten (kleines w) liegt die Gletscherzunge, ganze Kacheln (eckig), mit einer Zunge nach vorn
  const edgeW = (uu) => 27 + 2.2 * Math.sin(uu * 0.3) + (uu > -3 && uu < 5 ? 3.5 : 0) + (nE(uu + 40, 3) - 0.5) * 2;
  const glac = (tx, ty) => w(tx, ty) < edgeW(u(tx, ty));
  const morW = (tx, ty) => w(tx, ty) - edgeW(u(tx, ty));            // Abstand zum Eis
  const moraine = (tx, ty) => !glac(tx, ty) && morW(tx, ty) < 3.2 + (nM(tx, ty) - 0.5) * 2.4;
  // Bach: kommt aus dem Eistor vorn an der Zunge und läuft nach vorn links
  const chan = (ww) => 1 + 2.2 * Math.sin(ww * 0.24 + 0.6) + (nB(ww, 3) - 0.5) * 1.4;
  const WD = 0.55;
  const dCh = (tx, ty) => Math.abs(u(tx, ty) - chan(w(tx, ty))) - WD;
  const water = (tx, ty) => !glac(tx, ty) && dCh(tx, ty) < 0;
  const items = [];
  let ground = '', ice = '';
  const put = (tx, ty, svg, dz = 0.5) => { const [x, y] = g(tx, ty); items.push([tx + ty + dz, `<g transform="translate(${f(x)} ${f(y)})">${svg}</g>`]); };

  // Boden
  for (let tx = 2; tx < N; tx++) for (let ty = 2; ty < N; ty++) {
    if (glac(tx, ty)) continue;
    const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)];
    let col;
    if (moraine(tx, ty)) col = v.moraine[(nA(tx, ty) > 0.55 ? 1 : 0) + (nA(ty, tx) > 0.72 ? 1 : 0)];
    else { const k = nA(tx, ty); col = k < 1 - v.landMix ? v.land[k > 0.42 ? 1 : 0] : v.land[2]; }
    ground += poly(T, col, ` stroke="${col}" stroke-width="0.6"`);
  }
  // Flechten (B): gelbgrüne und rostrote Flecken auf dem Boden
  if (v.lichen) for (let k = 0; k < 160; k++) { const tx = 4 + r() * 30, ty = 4 + r() * 30; if (glac(tx, ty) || water(tx, ty)) continue; const [x, y] = g(tx, ty);
    ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3 + r() * 5)}" ry="${f(1.6 + r() * 2)}" fill="${['#9FAE5A', '#B7B26A', '#B86E48', '#7F9A62'][k % 4]}" opacity="0.8"/>`; }
  // Spalten im Boden (C): dunkle, eckige Risse im Schnee (Hindernis, Kante)
  if (v.groundCracks) for (const [tx, ty, len] of [[11, 26, 4], [25, 24, 3], [16, 31, 3]]) {
    const P = [g(tx, ty), g(tx + len * 0.5, ty - 0.3), g(tx + len, ty + 0.2)], Q = [g(tx + len, ty + 0.5), g(tx + len * 0.5, ty + 0.1), g(tx, ty + 0.35)];
    ground += poly([...P, ...Q], v.ice.crack) + poly([P[0], P[1], P[2], [P[2][0], P[2][1] + 3], [P[1][0], P[1][1] + 3], [P[0][0], P[0][1] + 3]], v.ice.sideD); }
  // Bach mit Kiesufer
  const PX = 22.6, P = [];
  let w0 = null;
  for (let ww = 14; ww <= 2 * N; ww += 0.5) { const uu = chan(ww); if (w0 === null && ww >= edgeW(uu) - 0.5) w0 = ww; if (w0 !== null) P.push(g((ww + uu) / 2, (ww - uu) / 2)); }
  const d = 'M' + P.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
  ground += `<path d="${d}" fill="none" stroke="${v.moraine[2]}" stroke-width="${f((WD * 2 + 1.4) * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  ground += `<path d="${d}" fill="none" stroke="${v.water[0]}" stroke-width="${f(WD * 2 * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  ground += `<path d="${d}" fill="none" stroke="${v.deep}" stroke-width="${f(WD * 0.8 * PX)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`;
  for (let k = 3; k < P.length - 2; k += 4) { const [x, y] = P[k]; ground += `<path d="M${f(x - 6)} ${f(y)} Q${f(x)} ${f(y - 3)} ${f(x + 6)} ${f(y)}" fill="none" stroke="${v.foam}" stroke-width="1.5" stroke-linecap="round" opacity="0.85"/>`; }
  // Geröll: viele eckige Steinchen auf der Moräne, wenige auf dem Boden
  for (let k = 0; k < 2600; k++) { const tx = 3 + r() * 32, ty = 3 + r() * 32; if (glac(tx, ty) || water(tx, ty)) continue; const mo = moraine(tx, ty); if (!mo && r() > 0.06) continue;
    const [x, y] = g(tx, ty), s = mo ? 1.6 + r() * 3.2 : 1.2 + r() * 1.6, c = v.stone[k % 3];
    ground += poly([[x - s, y + s * 0.3], [x - s * 0.6, y - s * 0.5], [x + s * 0.5, y - s * 0.6], [x + s, y + s * 0.2], [x + s * 0.2, y + s * 0.6]], c); }

  // Gletscher: Kacheln nach Tiefe, Seitenflächen dort, wo vorn kein Eis mehr ist; Bänder in der Wand, Eistor am Bach
  const H = v.H, up = ([x, y], h) => [x, y - h];
  const tiles = [];
  for (let tx = -4; tx < N + 4; tx++) for (let ty = -4; ty < N + 4; ty++) if (glac(tx, ty)) tiles.push([tx, ty]);
  tiles.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
  const hOf = (tx, ty) => H + Math.round((nE(tx * 1.7, ty * 1.7) - 0.5) * 3) * 10 - (morW(tx, ty) > -1.5 ? 12 : 0);   // Stufen: vorn niedriger
  for (const [tx, ty] of tiles) {
    const h = hOf(tx, ty);
    const a = g(tx, ty), b = g(tx + 1, ty), c = g(tx + 1, ty + 1), dd = g(tx, ty + 1);
    const hS = glac(tx, ty + 1) ? Math.min(h, hOf(tx, ty + 1)) : 0, hE = glac(tx + 1, ty) ? Math.min(h, hOf(tx + 1, ty)) : 0;
    if (hS < h) { ice += poly([up(dd, hS), up(c, hS), up(c, h), up(dd, h)], v.ice.side);
      for (const k of [0.35, 0.7]) { const z = hS + (h - hS) * k; ice += `<path d="M${f(dd[0])} ${f(dd[1] - z)} L${f(c[0])} ${f(c[1] - z)}" stroke="${v.ice.band}" stroke-width="2" opacity="0.8"/>`; } }
    if (hE < h) { ice += poly([up(b, hE), up(c, hE), up(c, h), up(b, h)], v.ice.sideD);
      for (const k of [0.35, 0.7]) { const z = hE + (h - hE) * k; ice += `<path d="M${f(b[0])} ${f(b[1] - z)} L${f(c[0])} ${f(c[1] - z)}" stroke="${v.ice.side}" stroke-width="2" opacity="0.8"/>`; } }
    ice += poly([up(a, h), up(b, h), up(c, h), up(dd, h)], v.ice.top, ` stroke="${v.ice.top}" stroke-width="0.6"`);
    if (v.glow && hE < h) ice += `<path d="M${f(b[0])} ${f(b[1] - h)} L${f(c[0])} ${f(c[1] - h)}" stroke="${v.glow}" stroke-width="2.5" opacity="0.8"/>`;
  }
  // Spalten auf dem Eis: dunkle, schmale Keile quer zur Zunge
  for (const [tx, ty] of [[8, 13], [13, 8], [17, 5], [5, 17], [21, 2]]) { if (!glac(tx, ty) || !glac(tx + 2, ty + 1)) continue; const h = hOf(tx, ty);
    const A = up(g(tx, ty), h), B = up(g(tx + 2.2, ty - 0.6), h), Cc = up(g(tx + 2.4, ty - 0.2), h), D2 = up(g(tx + 0.2, ty + 0.4), h);
    ice += poly([A, B, Cc, D2], v.ice.crack) + poly([A, B, [B[0], B[1] + 4], [A[0], A[1] + 4]], v.ice.sideD); }
  // Eistor, aus dem der Bach kommt
  { const uu = chan(w0), tx = (w0 + uu) / 2 - 0.9, ty = (w0 - uu) / 2 - 0.9, [x, y] = g(tx + 0.5, ty + 1);
    ice += `<path d="M${f(x - 22)} ${f(y + 6)} L${f(x - 18)} ${f(y - 22)} L${f(x - 4)} ${f(y - 34)} L${f(x + 12)} ${f(y - 26)} L${f(x + 18)} ${f(y + 2)} Z" fill="${v.ice.cave}"/>`; }
  // Eisblöcke (Séracs) auf der Zunge
  const serac = (s) => { const top = v.ice.top, A = [[-16, 0], [-14, -26], [0, -36], [16, -28], [16, 0]];
    return poly(A, v.ice.side) + poly([[0, -36], [16, -28], [16, 0], [2, 4], [0, -14]], v.ice.sideD) + poly([[-14, -26], [0, -36], [16, -28], [2, -20]], top); };
  for (const [tx, ty, s] of [[10, 10, 1], [15, 6, 0.8], [6, 15, 0.9], [19, 4, 0.7]]) if (glac(tx, ty)) { const [x, y] = g(tx, ty); ice += `<g transform="translate(${f(x)} ${f(y - hOf(tx, ty))}) scale(${s})">${serac()}</g>`; }

  const free = (tx, ty, m = 0.6) => [[0, 0], [m, m], [-m, -m], [m, -m], [-m, m]].every(([a, b]) => !glac(tx + a, ty + b) && !water(tx + a, ty + b));
  // Pfeifhasen-Baue in der Moräne: Loch mit Steinring
  const den = () => `<ellipse cx="0" cy="0" rx="13" ry="6" fill="#2A2522"/><ellipse cx="0" cy="-1" rx="9" ry="4" fill="#15110F"/>`
    + [[-15, 1], [-9, 6], [2, 7], [12, 5], [16, -1], [8, -6], [-6, -6]].map(([x, y], i) => poly([[x - 4, y + 1], [x - 3, y - 3], [x + 2, y - 4], [x + 4, y], [x, y + 2]], v.stone[i % 3])).join('');
  const dens = [];
  for (let k = 0; k < 3000 && dens.length < 3; k++) { const tx = 5 + r() * 26, ty = 5 + r() * 26;
    if (!moraine(tx, ty) || !free(tx, ty, 0.8) || dens.some(([a, b]) => Math.hypot(a - tx, b - ty) < 5)) continue; dens.push([tx, ty]); }
  for (const [tx, ty] of dens) { const [x, y] = g(tx, ty); ground += `<g transform="translate(${f(x)} ${f(y)})">${den()}</g>`; }
  // Schneewehen: eckige weiße Hügel, im Windschatten von Findlingen
  const drift = (s) => { const D = v.drift; return `<ellipse cx="0" cy="2" rx="${f(40 * s)}" ry="${f(10 * s)}" fill="#22313A" opacity="0.1"/>`
    + poly([[-40 * s, 0], [-24 * s, -14 * s], [6 * s, -20 * s], [36 * s, -8 * s], [40 * s, 0]], D[1]) + poly([[-40 * s, 0], [-24 * s, -14 * s], [6 * s, -20 * s], [0, 0]], D[0]) + poly([[6 * s, -20 * s], [36 * s, -8 * s], [40 * s, 0], [14 * s, 0]], D[2]); };
  // Findlinge
  const rock = (wd, h) => { const Q = [[-wd, 0], [-wd * 0.9, -h * 0.55], [-wd * 0.3, -h], [wd * 0.5, -h * 0.85], [wd, 0]];
    return `<ellipse cx="0" cy="0" rx="${f(wd * 1.1)}" ry="${f(wd * 0.4)}" fill="#22313A" opacity="0.15"/>` + poly(Q, v.stone[2]) + poly([Q[0], Q[1], Q[2], [0, -h * 0.35], [-wd * 0.2, 0]], v.stone[1]) + (r() < 0.6 ? poly([[-wd * 0.75, -h * 0.62], Q[2], Q[3], [wd * 0.1, -h * 0.72]], v.drift[0]) : ''); };
  const keep = [[18, 23], [24, 21], [23, 28]], nearKeep = (tx, ty) => keep.some(([a, b]) => Math.hypot(a - tx, b - ty) < 3) || dens.some(([a, b]) => Math.hypot(a - tx, b - ty) < 2);
  for (let k = 0, n = 0; k < 800 && n < (v.rocks || 6); k++) { const tx = 6 + r() * 26, ty = 6 + r() * 26; if (!free(tx, ty, 1.2) || nearKeep(tx, ty)) continue;
    put(tx, ty, rock(16 + r() * 18, 18 + r() * 22)); if (r() < 0.6 && free(tx + 1.2, ty + 0.6, 1)) put(tx + 1.2, ty + 0.6, drift(0.6 + r() * 0.4)); n++; }
  for (let k = 0, n = 0; k < 800 && n < 5; k++) { const tx = 6 + r() * 26, ty = 6 + r() * 26; if (!free(tx, ty, 1.2) || nearKeep(tx, ty) || moraine(tx, ty)) continue; put(tx, ty, drift(0.8 + r() * 0.5)); n++; }
  // Zwergweiden und Grasbüschel (wenig), nicht auf der Moräne
  const tuft = (s) => Array.from({ length: 6 }, (_, i) => { const x = (i - 2.5) * 2.2 * s, h = (7 + ((i * 7) % 5) * 2) * s; return poly([[x - 1.3 * s, 0], [x + (i - 2.5) * 1.2 * s, -h], [x + 1.3 * s, 0]], ['#B9B07A', '#958E5A'][i % 2]); }).join('');
  for (let k = 0, n = 0; k < 2000 && n < (id === 'C' ? 6 : 18); k++) { const tx = 5 + r() * 26, ty = 5 + r() * 26; if (!free(tx, ty, 0.3) || moraine(tx, ty)) continue; put(tx, ty, tuft(0.8 + r() * 0.5)); n++; }

  // Tiere und Ivy
  const spot = (tx, ty) => { for (let dd = 0; dd < 6; dd += 0.5) for (let a = 0; a < 8; a++) { const x = tx + Math.cos(a) * dd, y = ty + Math.sin(a) * dd; if (free(x, y, 1.2)) return [x, y]; } return [tx, ty]; };
  girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
  const [ix, iy] = spot(18, 23); put(ix, iy, `<g transform="scale(0.95)">${girl.idle(0)}</g>`, 1);
  girl.WINTER.look = null;
  const [rx, ry] = spot(24, 21); put(rx, ry, `<g transform="scale(-0.62 0.62)">${RH.idle(0.2)}</g>`, 1);
  const [sx, sy] = spot(23, 28); put(sx, sy, `<g transform="scale(-0.62 0.62)">${SM.idle(0.4)}</g>`, 1);
  if (dens[0]) { const [px, py] = dens[0]; put(px + 0.5, py + 0.3, `<g transform="scale(0.8)">${PK.idle(0.2)}</g>`, 1); }
  items.sort((a, b) => a[0] - b[0]);
  const [cx, cy] = g(18, 18);
  const defs = `<radialGradient id="gf${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="560"><stop offset="0.55" stop-color="${v.fog}" stop-opacity="0"/><stop offset="1" stop-color="${v.fog}" stop-opacity="1"/></radialGradient>`;
  const fog = `<rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#gf${id})"/>`;
  const tint = v.glow ? `<rect x="-3000" y="-3000" width="6000" height="6000" fill="${v.glow}" opacity="0.08"/>` : '';
  return { defs, body: ground + ice + items.map((i) => i[1]).join('') + tint + fog, label: v.label, bg: v.fog };
}

if (require.main === module) {
  const PW = 820, PH = 500, Z = 1.0, cx = g(18, 19);
  let defs = DEFS, body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#26323B"/>`;
  const IDS = process.argv[2] ? process.argv[2].split(',') : ['A', 'B', 'C', 'D'];
  IDS.forEach((id, i) => {
    const s = scene(id), x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
    defs += s.defs + `<clipPath id="cp${id}"><rect x="${x0 + 8}" y="${y0 + 8}" width="${PW - 16}" height="${PH - 16}" rx="8"/></clipPath>`;
    body += `<g clip-path="url(#cp${id})"><rect x="${x0}" y="${y0}" width="${PW}" height="${PH}" fill="${s.bg}"/>`;
    body += `<g transform="translate(${x0 + PW / 2} ${y0 + PH / 2}) scale(${Z}) translate(${-cx[0]} ${-cx[1]})">${s.body}</g></g>`;
    body += `<rect x="${x0 + 18}" y="${y0 + 18}" width="${s.label.length * 7.2 + 20}" height="30" rx="6" fill="#F7EEDC" opacity="0.94"/>`;
    body += `<text x="${x0 + 28}" y="${y0 + 39}" font-family="Bahnschrift, sans-serif" font-size="14" fill="${C.ink}">${s.label}</text>`;
  });
  const HH = Math.ceil(IDS.length / 2) * PH, WW = Math.min(2, IDS.length) * PW;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${HH}" width="${WW}" height="${HH}"><defs>${defs}</defs>${body}</svg>`;
  const out = path.join(__dirname, process.argv[2] ? `eis-gletscher-${IDS.join('-')}.svg` : 'eis-gletscher.svg');
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const dd of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, dd, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: WW, height: HH } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
module.exports = { scene, V };

// ---------- Spielbilder für den Gletscherrand (Look C, plan.md 6d.4): Ursprung = Fußpunkt (Mitte der Kachel) ----------
// Eiswand: ein Eisblock je Kachel (64 × 32), verschieden hoch; nebeneinander gestellt ergeben sie die eckige Gletscherwand
// mit Stufen. Bänder in den Seitenflächen, Bild 3 mit einer Spalte oben.
const VC = V.C, WALL_H = [56, 72, 88, 72];
function iceBlock(h, crack) {
  const I = VC.ice, T = [0, -16 - h], R = [32, -h], B = [0, 16 - h], L = [-32, -h];
  let s = poly([[-32, 0], [0, 16], [0, 16 - h], [-32, -h]], I.side) + poly([[0, 16], [32, 0], [32, -h], [0, 16 - h]], I.sideD);
  for (const k of [0.3, 0.62]) { const z = h * k; s += `<path d="M-32 ${f(-z)} L0 ${f(16 - z)} L32 ${f(-z)}" fill="none" stroke="${I.band}" stroke-width="2" opacity="0.75"/>`; }
  s += poly([T, R, B, L], I.top, ` stroke="${I.top}" stroke-width="0.8"`);
  if (crack) s += poly([[-14, -h - 3], [6, -h - 9], [16, -h - 5], [-4, -h + 1]], I.crack) + poly([[-14, -h - 3], [6, -h - 9], [6, -h - 7], [-14, -h - 1]], I.sideD);
  return s;
}
// Eistor: hoher Eisblock, links vorn eine Höhlenöffnung, aus der der Schmelzwasserbach kommt (gespiegelt für die andere Seite)
function iceGate() {
  const I = VC.ice, h = 88;
  let s = iceBlock(h, false);
  const yb = (x) => 16 * (x + 32) / 32;   // Unterkante der linken Seite
  const arch = [[-27, yb(-27)], [-27, yb(-27) - 26], [-22, yb(-22) - 40], [-15, yb(-15) - 46], [-8, yb(-8) - 38], [-4, yb(-4) - 24], [-4, yb(-4)]];
  s += poly(arch.map(([x, y]) => [x - 2, y - 2]), I.sideD) + poly(arch, I.cave);
  s += poly([[-24, yb(-24)], [-24, yb(-24) - 20], [-16, yb(-16) - 34], [-9, yb(-9) - 22], [-7, yb(-7)]], '#0E2C3E');
  s += poly([[-26, yb(-26)], [-5, yb(-5)], [-8, yb(-8) - 5], [-23, yb(-23) - 5]], VC.water[0]);   // Wasser kommt heraus
  s += `<path d="M-22 ${f(yb(-22) - 2)} L-12 ${f(yb(-12) - 3)}" stroke="${VC.foam}" stroke-width="1.6" stroke-linecap="round"/>`;
  for (const x of [-25, -18, -11]) s += poly([[x, yb(x) - 30 + (x % 3)], [x + 2.5, yb(x) - 30], [x + 1.2, yb(x) - 21]], '#E8F6FB');   // Eiszapfen
  return s;
}
const GLACIER = {
  CELLS: { icewall: { CW: 66, CH: 124, FX: 33, FY: 105 }, icegate: { CW: 66, CH: 140, FX: 33, FY: 121 } },
  icewall: (p, i) => iceBlock(WALL_H[i], i === 3),
  icegate: () => iceGate(),
  palette: VC,
};
module.exports.GLACIER = GLACIER;
