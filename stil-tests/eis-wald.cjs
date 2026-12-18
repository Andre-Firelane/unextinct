// Eiszeit, fünfte Karte: Nadelwald & Bach (Taiga, plan.md 6d.4: Riesenhirsch, Säbelzahnkatze, Labradorente).
// Stil-Test für Look & Feel: eine Lichtung im dichten Nadelwald, ein zugefrorener Bach mit Eislöchern (Ente) schlängelt sich
// hindurch, Beerensträucher am Waldrand, umgestürzte Stämme, Schnee unter den Bäumen. 4 Looks auf demselben Ausschnitt,
// Ivy, Riesenhirsch, Säbelzahnkatze und Ente zum Größenvergleich.
// node stil-tests/eis-wald.cjs [A,B] → stil-tests/eis-wald.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const H = require('./deer.cjs');
const SM = require('./smilodon.cjs');
const DK = require('./duck.cjs');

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

// mix: Anteile der Baumarten [Fichte, Lärche, Birke]
const V = {
  A: { label: 'A  Verschneiter Fichtenwald: viel Schnee, dunkle Fichten mit Schneelast, blauweißer Bach',
    land: ['#EEF2F4', '#E2E9EC', '#D3DDE2'], under: '#C9D5DB', snowAmt: 1, spruce: ['#2F4A44', '#3E5D55', '#4D6E64'], load: 1,
    larch: ['#B89656', '#CDAE6A'], mix: [0.85, 0.15, 0], ice: ['#D6EAF2', '#BCDCE8', '#E9F5F9'], hole: ['#3A7590', '#2B5F78'],
    bush: ['#4C6A50', '#5E7C5E'], berry: '#C2384A', moss: null, fog: '#E6EDF0', trunk: '#5B4334' },
  B: { label: 'B  Lärchengold: goldene Lärchen zwischen Fichten, brauner Nadelboden mit Schneeflecken',
    land: ['#A88E66', '#9C835C', '#B39A70'], under: '#8E7756', snowAmt: 0.35, spruce: ['#34503F', '#44624D', '#54735B'], load: 0.4,
    larch: ['#D29A3A', '#E6B44E'], mix: [0.45, 0.55, 0], ice: ['#CFE3EA', '#B4D2DE', '#E4F1F5'], hole: ['#3C6F86', '#2E5C72'],
    bush: ['#5A6A3E', '#6E7E4C'], berry: '#B8323C', moss: null, fog: '#ECE4D6', trunk: '#6A4A36' },
  C: { label: 'C  Dunkle Taiga: Moosboden, dichte Fichten, rote Beeren, dunkles Wasser im Eis',
    land: ['#6E7E58', '#647450', '#7A8A62'], under: '#56664A', snowAmt: 0.18, spruce: ['#22392F', '#2E4A3C', '#3B5A49'], load: 0.25,
    larch: ['#A88A4A', '#BC9E5C'], mix: [1, 0, 0], ice: ['#C8DCE2', '#AACAD4', '#DEEDF1'], hole: ['#24485A', '#1A3A4A'],
    bush: ['#3E5A3A', '#4E6C46'], berry: '#D23A48', moss: ['#8A9A5A', '#7C8C50'], fog: '#DCE2DA', trunk: '#4A3628' },
  D: { label: 'D  Birken und Fichten: helle Birkenstämme, Raureif, blasses Licht, Schnee mit Grasinseln',
    land: ['#E9ECE6', '#DDE3DC', '#C9CFA8'], under: '#CBD3CE', snowAmt: 0.75, spruce: ['#3A5650', '#4A6862', '#5A7A72'], load: 0.7,
    larch: ['#C8B070', '#DCC484'], mix: [0.5, 0, 0.5], ice: ['#D8EAF0', '#BEDAE4', '#EDF6F9'], hole: ['#3E7A92', '#2F657C'],
    bush: ['#6A7A5E', '#7C8C6E'], berry: '#B43A52', moss: null, fog: '#EEF0EE', trunk: '#5B4334', frost: true },
};

const shadow = (w) => `<ellipse cx="0" cy="0" rx="${f(w)}" ry="${f(w * 0.36)}" fill="#22313A" opacity="0.18"/>`;
// Fichte: schmal, spitz, kantige Stufen; Schneelast auf den Ästen (load 0–1)
function spruce(v, s, r) {
  const [d, m, l] = v.spruce, hT = 150 * s;
  let o = shadow(26 * s) + poly([[-3 * s, 0], [-2 * s, -30 * s], [2 * s, -30 * s], [3 * s, 0]], v.trunk) + '<!--crown-->';   // danach: Krone (wiegt sich)
  const T = 6;
  for (let i = 0; i < T; i++) {
    const y = -18 * s - i * (hT - 30 * s) / T, w = (28 - i * 4) * s, h = 36 * s - i * 2 * s;
    o += poly([[-w, y], [0, y - h], [w, y]], d) + poly([[-w, y], [0, y - h], [-w * 0.1, y - 3 * s]], m);
    o += poly([[-w * 0.15, y - h * 0.85], [0, y - h], [w * 0.25, y - h * 0.7]], l);
    if (v.load > r() * 1.1) o += poly([[-w * 0.95, y - 1], [-w * 0.55, y - h * 0.38], [-w * 0.1, y - h * 0.5], [w * 0.2, y - h * 0.32], [w * 0.75, y - 2], [w * 0.4, y - 5 * s], [-w * 0.6, y - 4 * s]], '#FFFFFF');
  }
  if (v.frost) o += poly([[-2 * s, -hT + 6 * s], [0, -hT - 6 * s], [2 * s, -hT + 6 * s]], '#FFFFFF');
  return o;
}
// Lärche: lockerer, kegelig, goldene Nadelbüschel in Etagen
function larch(v, s, r) {
  const [a, b] = v.larch, hT = 140 * s;
  let o = shadow(24 * s) + poly([[-3 * s, 0], [-1.5 * s, -hT], [1.5 * s, -hT], [3 * s, 0]], v.trunk);
  for (let i = 0; i < 7; i++) {
    const y = -26 * s - i * 16 * s, w = (30 - i * 3.8) * s, side = i % 2 ? 1 : -1;
    o += `<path d="M0 ${f(y)} L${f(side * w)} ${f(y - 6 * s)}" stroke="${v.trunk}" stroke-width="${f(1.6 * s)}"/>`;
    o += poly([[side * w * 0.15, y - 2 * s], [side * w * 0.6, y - 14 * s], [side * w * 1.05, y - 6 * s], [side * w * 0.6, y + 3 * s]], i % 3 ? a : b);
    o += poly([[-side * w * 0.1, y - 9 * s], [-side * w * 0.5, y - 18 * s], [-side * w * 0.8, y - 11 * s], [-side * w * 0.45, y - 4 * s]], i % 3 ? b : a);
  }
  o += poly([[-6 * s, -hT + 10 * s], [0, -hT - 8 * s], [6 * s, -hT + 10 * s]], a);
  if (v.load > 0.5) o += poly([[-4 * s, -hT + 4 * s], [0, -hT - 6 * s], [3 * s, -hT + 2 * s]], '#FFFFFF');
  return o;
}
// Birke: weißer Stamm mit schwarzen Strichen, lichte Krone aus wenigen gelblichen Flächen (Raureif bei frost)
function birch(v, s, r) {
  const hT = 120 * s;
  let o = shadow(18 * s) + poly([[-3.2 * s, 0], [-2 * s, -hT], [2 * s, -hT], [3.2 * s, 0]], '#F2F0EA') + poly([[0.6 * s, 0], [0.6 * s, -hT], [2 * s, -hT], [3.2 * s, 0]], '#D6D2C8');
  for (let i = 0; i < 7; i++) { const y = -10 * s - i * 15 * s - r() * 6 * s; o += poly([[-3 * s, y], [1 * s, y - 2 * s], [-0.5 * s, y + 1.5 * s]], '#2C2A28'); }
  for (const [dx, dy, rr] of [[-14, -92, 18], [12, -98, 17], [-2, -112, 18], [-20, -74, 12], [18, -78, 12]]) {
    const cx = dx * s, cy = dy * s, R = rr * s;
    o += poly([[cx - R, cy], [cx - R * 0.4, cy - R * 0.8], [cx + R * 0.6, cy - R * 0.6], [cx + R, cy + R * 0.1], [cx + R * 0.3, cy + R * 0.6], [cx - R * 0.6, cy + R * 0.5]], v.frost ? '#E4ECEC' : '#C8B060', ' opacity="0.9"');
  }
  return o;
}
// Beerenstrauch: niedrige, kantige Polster mit roten Beeren
function bush(v, s, r) {
  let o = shadow(20 * s);
  for (const [dx, dy, w, h, c] of [[-10, -6, 14, 14, 0], [8, -7, 15, 15, 1], [0, -14, 13, 13, 1], [-2, -4, 16, 9, 0]]) {
    o += poly([[dx * s - w * s, dy * s + 4 * s], [dx * s - w * 0.6 * s, dy * s - h * s], [dx * s + w * 0.5 * s, dy * s - h * 0.9 * s], [dx * s + w * s, dy * s + 3 * s]], v.bush[c]);
  }
  for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 34 * s, y = (-4 - r() * 18) * s; o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.1 * s)}" fill="${v.berry}"/>`; }
  if (v.snowAmt > 0.6) o += poly([[-12 * s, -14 * s], [-2 * s, -21 * s], [10 * s, -16 * s], [0, -15 * s]], '#FFFFFF');
  return o;
}
// umgestürzter Stamm (schräg auf dem Boden), Schnee obenauf
function log(v, s) {
  const L = 46 * s, R = 6 * s;
  return shadow(30 * s) + poly([[-L, -R * 0.2 + 6 * s], [L, -R * 0.2 - 10 * s], [L, -R * 2 - 10 * s], [-L, -R * 2 + 6 * s]], v.trunk)
    + poly([[-L, -R * 2 + 6 * s], [L, -R * 2 - 10 * s], [L * 0.9, -R * 2.4 - 10 * s], [-L * 0.9, -R * 2.4 + 6 * s]], v.snowAmt > 0.3 ? '#FFFFFF' : '#7A5A44')
    + `<ellipse cx="${f(L)}" cy="${f(-R * 1.1 - 10 * s)}" rx="${f(R * 0.6)}" ry="${f(R * 1.05)}" fill="#C9A47A"/>`;
}

const N = 36;
function scene(id) {
  const v = V[id], r = rng(5151), nA = noise(13, 2.4), nS = noise(77, 4), nB = noise(31, 3.2), nT = noise(97, 2.6);
  const u = (tx, ty) => tx - ty, w = (tx, ty) => tx + ty;
  // Bach: schlängelt sich von hinten rechts nach vorn links, ganz zugefroren
  const chan = (ww) => -1 + 3.2 * Math.sin(ww * 0.2 + 0.4) + (nB(ww, 2) - 0.5) * 1.4;
  const WD = 0.75;
  const dCh = (tx, ty) => Math.abs(u(tx, ty) - chan(w(tx, ty))) - WD;
  const ice = (tx, ty) => dCh(tx, ty) < 0;
  // Lichtung: offene Fläche in der Mitte, Wald drumherum (Dichte nach Abstand)
  const clear = (tx, ty) => Math.hypot((tx - 18) * 1, (ty - 19) * 1.1) + (nT(tx, ty) - 0.5) * 4;
  let ground = '';
  const items = [];
  const put = (tx, ty, svg, dz = 0.5) => { const [x, y] = g(tx, ty); items.push([tx + ty + dz, `<g transform="translate(${f(x)} ${f(y)})">${svg}</g>`]); };
  for (let tx = 2; tx < N; tx++) for (let ty = 2; ty < N; ty++) {
    const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)];
    const alt = nA(tx, ty) > 0.55 ? 1 : nA(ty, tx) > 0.7 ? 2 : 0;
    const inWood = clear(tx, ty) > 8.5;
    const snowy = nS(tx, ty) < v.snowAmt;
    let col = inWood ? v.under : v.land[alt];
    if (!inWood && !snowy && v.snowAmt < 1) col = v.land[alt];
    if (!inWood && snowy && v.snowAmt < 0.9) col = ['#F1F4F4', '#E3E9EB'][alt % 2];
    if (v.moss && !inWood && nS(ty, tx) > 0.62) col = v.moss[alt % 2];
    ground += poly(T, col, ` stroke="${col}" stroke-width="0.6"`);
  }
  // Bach: Eisband mit hellen Kanten, Risse, drei Eislöcher und eine Scholle
  const PX = 22.6, P = [];
  for (let ww = 4; ww <= 2 * N; ww += 0.5) { let uu = chan(ww); P.push(g((ww + uu) / 2, (ww - uu) / 2)); }
  const d = 'M' + P.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
  ground += `<path d="${d}" fill="none" stroke="${v.ice[1]}" stroke-width="${f((WD * 2 + 0.5) * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  ground += `<path d="${d}" fill="none" stroke="${v.ice[0]}" stroke-width="${f(WD * 2 * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  ground += `<path d="${d}" fill="none" stroke="${v.ice[2]}" stroke-width="${f(WD * 0.6 * PX)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="30 22" opacity="0.9"/>`;
  for (let k = 8; k < P.length - 4; k += 7) { const [x, y] = P[k]; ground += `<path d="M${f(x - 10)} ${f(y - 2)} L${f(x - 2)} ${f(y + 1)} L${f(x + 8)} ${f(y - 3)}" fill="none" stroke="${v.ice[1]}" stroke-width="1.3"/>`; }
  const holes = [];
  for (const ww of [30, 37, 44]) { const uu = chan(ww); const [x, y] = g((ww + uu) / 2, (ww - uu) / 2); holes.push([x, y]);
    ground += `<ellipse cx="${f(x)}" cy="${f(y + 1)}" rx="26" ry="13" fill="${v.ice[2]}"/><ellipse cx="${f(x)}" cy="${f(y + 1)}" rx="22" ry="11" fill="${v.hole[0]}"/><ellipse cx="${f(x + 2)}" cy="${f(y + 3)}" rx="14" ry="6" fill="${v.hole[1]}"/>`; }
  { const ww = 33.5, uu = chan(ww) + 0.3; const [x, y] = g((ww + uu) / 2, (ww - uu) / 2);
    const F = [[-24, 0], [-14, -9], [6, -11], [24, -3], [18, 8], [-8, 10]].map(([a, b]) => [x + a, y + b]);
    ground += poly(F.map(([a, b]) => [a, b + 4]), v.ice[1]) + poly(F, '#F4FAFC'); }
  // Schnee unter den Bäumen: helle Flecken am Waldrand (dort sieht man Spuren)
  for (let k = 0; k < 40; k++) { const tx = 4 + r() * 30, ty = 4 + r() * 30, c = clear(tx, ty); if (c < 7.5 || c > 10.5 || ice(tx, ty)) continue; const [x, y] = g(tx, ty);
    ground += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(26 + r() * 20)}" ry="${f(11 + r() * 6)}" fill="#FFFFFF" opacity="${v.snowAmt > 0.9 ? 0.5 : 0.85}"/>`; }
  // Spuren im Schnee (Hirsch) am Waldrand
  for (let k = 0; k < 8; k++) { const [x, y] = g(10.5 + k * 0.7, 23 - k * 0.15); ground += `<path d="M${f(x - 2)} ${f(y)} l1 3 M${f(x + 1)} ${f(y)} l1 3" stroke="#8C9CA6" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`; }
  const free = (tx, ty, m = 0.6) => !ice(tx, ty) && !ice(tx + m, ty + m) && !ice(tx - m, ty - m) && !ice(tx + m, ty - m) && !ice(tx - m, ty + m);
  const keep = [[17, 21], [21, 16], [22, 24], [14, 17]], nearKeep = (tx, ty, d = 3) => keep.some(([a, b]) => Math.hypot(a - tx, b - ty) < d);
  // Bäume: dicht im Wald, vereinzelt in der Lichtung
  const tree = (s) => { const k = r(); return k < v.mix[0] ? spruce(v, s, r) : k < v.mix[0] + v.mix[1] ? larch(v, s, r) : birch(v, s, r); };
  const placed = [];
  for (let k = 0; k < 5000 && placed.length < 150; k++) {
    const tx = 3 + r() * 32, ty = 3 + r() * 32, c = clear(tx, ty);
    const want = c > 9.5 ? 1 : c > 7.5 ? 0.45 : 0.04;
    if (r() > want || !free(tx, ty, 0.9) || nearKeep(tx, ty, 2.6) || placed.some(([a, b]) => Math.hypot(a - tx, b - ty) < 1.7)) continue;
    placed.push([tx, ty]); put(tx, ty, tree(0.75 + r() * 0.45));
  }
  // Beerensträucher am Waldrand, Stämme, Grasbüschel
  for (let k = 0, n = 0; k < 2000 && n < 9; k++) { const tx = 6 + r() * 24, ty = 6 + r() * 24, c = clear(tx, ty); if (c < 5.5 || c > 8.5 || !free(tx, ty, 0.8) || nearKeep(tx, ty)) continue; put(tx, ty, bush(v, 0.8 + r() * 0.35, r)); n++; }
  for (let k = 0, n = 0; k < 2000 && n < 2; k++) { const tx = 8 + r() * 20, ty = 8 + r() * 20, c = clear(tx, ty); if (c < 4 || c > 8 || !free(tx, ty, 1.6) || nearKeep(tx, ty)) continue; put(tx, ty, log(v, 0.9)); n++; }
  // Tiere und Ivy
  const spot = (tx, ty) => { for (let dd = 0; dd < 6; dd += 0.5) for (let a = 0; a < 8; a++) { const x = tx + Math.cos(a) * dd, y = ty + Math.sin(a) * dd; if (free(x, y, 1.2)) return [x, y]; } return [tx, ty]; };
  girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
  const [ix, iy] = spot(17, 21); put(ix, iy, `<g transform="scale(0.95)">${girl.idle(0)}</g>`, 1);
  girl.WINTER.look = null;
  const [dx, dy] = spot(21, 16); put(dx, dy, `<g transform="scale(-0.6 0.6)">${H.bellow(0.5)}</g>`, 1);
  const [sx, sy] = spot(14, 17); put(sx, sy, `<g transform="scale(0.6)">${SM.idle(0.4)}</g>`, 1);
  { const [hx, hy] = holes[1]; items.push([1e3, `<g transform="translate(${f(hx)} ${f(hy + 4)}) scale(0.62)">${DK.swim(0.3)}</g>`]); }
  items.sort((a, b) => a[0] - b[0]);
  // Waldnebel am Rand
  const [cx, cy] = g(18, 18);
  const defs = `<radialGradient id="tf${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="560"><stop offset="0.55" stop-color="${v.fog}" stop-opacity="0"/><stop offset="1" stop-color="${v.fog}" stop-opacity="1"/></radialGradient>`;
  const fog = `<rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#tf${id})"/>`;
  return { defs, body: ground + items.map((i) => i[1]).join('') + fog, label: v.label, bg: v.fog };
}

if (require.main === module) {
  const PW = 820, PH = 500, Z = 1.0, cx = g(18, 18);
  let defs = DEFS, body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#26323B"/>`;
  const IDS = process.argv[2] ? process.argv[2].split(',') : ['A', 'B', 'C', 'D'];
  IDS.forEach((id, i) => {
    const s = scene(id), x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
    defs += s.defs + `<clipPath id="cp${id}"><rect x="${x0 + 8}" y="${y0 + 8}" width="${PW - 16}" height="${PH - 16}" rx="8"/></clipPath>`;
    body += `<g clip-path="url(#cp${id})"><rect x="${x0}" y="${y0}" width="${PW}" height="${PH}" fill="${s.bg}"/>`;
    body += `<g transform="translate(${x0 + PW / 2} ${y0 + PH / 2}) scale(${Z}) translate(${-cx[0]} ${-cx[1]})">${s.body}</g></g>`;
    body += `<rect x="${x0 + 18}" y="${y0 + 18}" width="${s.label.length * 7.6 + 20}" height="30" rx="6" fill="#F7EEDC" opacity="0.94"/>`;
    body += `<text x="${x0 + 28}" y="${y0 + 39}" font-family="Bahnschrift, sans-serif" font-size="14" fill="${C.ink}">${s.label}</text>`;
  });
  const HH = Math.ceil(IDS.length / 2) * PH, WW = Math.min(2, IDS.length) * PW;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${HH}" width="${WW}" height="${HH}"><defs>${defs}</defs>${body}</svg>`;
  const out = path.join(__dirname, process.argv[2] ? `eis-wald-${IDS.join('-')}.svg` : 'eis-wald.svg');
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: WW, height: HH } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
module.exports = { scene, V, spruce, larch, birch, bush, log };

// ---------- Spielbilder für den Nadelwald (Look C „Dunkle Taiga“, plan.md 6d.4): Ursprung = Fußpunkt ----------
const VC = V.C;
const TAIGA = {
  CELLS: { spruce: { CW: 78, CH: 196, FX: 39, FY: 186 }, berry: { CW: 52, CH: 40, FX: 26, FY: 32 }, tlog: { CW: 112, CH: 52, FX: 56, FY: 40 } },
  spruce: (p, i) => spruce(VC, [0.85, 1.0, 1.15][i], rng(70 + i * 13)),
  berry: (p, i) => bush(VC, [0.8, 0.95][i], rng(90 + i)),
  tlog: (p, i) => log(VC, [0.85, 1][i]),
  palette: VC,
};
module.exports.TAIGA = TAIGA;
