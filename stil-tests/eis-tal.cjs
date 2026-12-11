// Eiszeit, dritte Karte: Schmelzwassertal (plan.md 6d.4: Mammut, Riesenhirsch, Säbelzahnkatze). Stil-Test für Look & Feel.
// Breites Tal mit verzweigten flachen Bächen, Kiesbänken, Wollgras, einem kleinen See, Weidengebüsch an den Bächen.
// 4 Looks auf demselben Ausschnitt, Ivy, Mammut und Riesenhirsch zum Größenvergleich.
// node stil-tests/eis-tal.cjs → stil-tests/eis-tal.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const M = require('./mammoth.cjs');
const H = require('./deer.cjs');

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
  // B mit eckigem See (Andre, 11. Dezember 2026: runde Seen beißen sich mit der eckigen Grafik)
  get B1() { return { ...V.B, label: 'B1  Grünes Tal, See als Vieleck mit Kieskante', lake: 'facet' }; },
  get B2() { return { ...V.B, label: 'B2  Grünes Tal, See mit Treppenkante entlang der Kacheln', lake: 'step' }; },
  A: { label: 'A  Kiesbänke: graue Kiesinseln zwischen vielen türkisen Bächen, Schneeflecken',
    land: ['#B9B48E', '#AEA983', '#C3BE98'], gravel: ['#B4B2AA', '#A7A59D'], water: ['#6FB6C2', '#66ADBA'], deep: '#4C93A3', foam: '#E8F6F8',
    snow: ['#F1F4F4', '#E2E8EA'], snowAmt: 0.28, willow: { twig: '#7A4E3A', leaf: ['#7E9470', '#8FA580', '#6C8260'] }, grass: ['#C9B678', '#A99A5E'], cotton: 0.6, fog: '#E6ECEE', mist: 0 },
  B: { label: 'B  Grünes Tal: olivgrüne Tundra mit Blümchen, dunkelblaue Bäche, breite Weidengürtel',
    land: ['#9DA66E', '#929B64', '#A8B078'], gravel: ['#A9A69A', '#9D9A8E'], water: ['#4E8FA8', '#48879F'], deep: '#3A748C', foam: '#DDEEF4',
    snow: ['#F1F4F4', '#E2E8EA'], snowAmt: 0.12, willow: { twig: '#6E4434', leaf: ['#6A8A58', '#7C9C68', '#5A7A4A'] }, grass: ['#B6B86C', '#8E9450'], cotton: 1, fog: '#E2EAE6', mist: 0, flowers: true },
  C: { label: 'C  Morgennebel: blass, Nebelbänke über dem Wasser, bereifte Weiden',
    land: ['#C9C8B4', '#BFBEAA', '#D2D1BE'], gravel: ['#C2C2BC', '#B6B6B0'], water: ['#8DBCC8', '#86B4C0'], deep: '#6EA0AE', foam: '#F2FAFB',
    snow: ['#F6F8F8', '#EAEFF1'], snowAmt: 0.35, willow: { twig: '#8A6A5C', leaf: ['#A6B4A2', '#B8C4B4', '#98A894'] }, grass: ['#D2C79A', '#B8AE84'], cotton: 0.5, fog: '#EEF2F3', mist: 1, frost: true },
  D: { label: 'D  Herbst: rostrote Weiden, goldenes Gras, blaues Wasser, erster Schnee',
    land: ['#C7A85E', '#BB9C54', '#D1B46A'], gravel: ['#B0AA9C', '#A39E90'], water: ['#5C9EC0', '#5696B6'], deep: '#447FA0', foam: '#E6F2F8',
    snow: ['#F4F6F6', '#E6ECEE'], snowAmt: 0.18, willow: { twig: '#6A3A2A', leaf: ['#C2603A', '#D27A44', '#A84E30'] }, grass: ['#D8B65A', '#B8923E'], cotton: 0.4, fog: '#EAE6DE', mist: 0 },
};

// Weidengebüsch (Karten-Fassung, wie im Feststeck-Bild des Riesenhirschs, nur in den Farben des Looks)
function willow(v, k, r) {
  const W = v.willow;
  let s = `<ellipse cx="0" cy="0" rx="${f(40 * k)}" ry="${f(8 * k)}" fill="#2C3A44" opacity="0.14"/>`;
  for (const [dx, h, lean] of [[-30, -70, -6], [-14, -92, -3], [0, -100, 0], [14, -94, 3], [30, -72, 7]]) s += `<path d="M${f(dx * 0.4 * k)} 0 Q${f(dx * 0.8 * k)} ${f(h * 0.5 * k)} ${f((dx + lean) * k)} ${f(h * k)}" fill="none" stroke="${W.twig}" stroke-width="${f(2.2 * k)}" stroke-linecap="round"/>`;
  for (const [dx, dy, rr, c] of [[-22, -48, 22, 0], [20, -46, 22, 0], [0, -66, 26, 1], [-14, -82, 18, 1], [12, -80, 18, 1], [0, -94, 12, 1], [-30, -26, 14, 2], [30, -24, 14, 2]])
    s += `<ellipse cx="${f(dx * k)}" cy="${f(dy * k)}" rx="${f(rr * k)}" ry="${f(rr * 0.8 * k)}" fill="${W.leaf[c]}"/>`;
  for (let i = 0; i < 18; i++) { const a = i * 2.39, rr = 8 + (i * 37) % 36, dx = Math.cos(a) * rr * 0.75 * k, dy = (-54 - Math.sin(a) * rr * 0.9) * k;
    s += `<path d="M${f(dx)} ${f(dy)} q${f(4 * k)} ${f(-2.5 * k)} ${f(8 * k)} 0 q${f(-4 * k)} ${f(2.5 * k)} ${f(-8 * k)} 0 Z" transform="rotate(${(i * 47) % 360} ${f(dx)} ${f(dy)})" fill="${v.frost ? '#FFFFFF' : i % 3 ? W.leaf[1] : W.leaf[2]}" opacity="${v.frost ? 0.8 : 1}"/>`; }
  return s;
}
// Wollgras: grüne Halme mit weißen Bauschen
function cotton(v, k) {
  let s = '';
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 2.6 * k, h = (10 + (i * 7) % 5 * 2) * k, tx = x + (i - 2) * 0.8 * k;
    s += `<path d="M${f(x)} 0 L${f(tx)} ${f(-h)}" stroke="${v.grass[1]}" stroke-width="${f(1.2 * k)}"/>`;
    if (i % 2 === 0 || i === 1) s += `<ellipse cx="${f(tx)}" cy="${f(-h - 1.5 * k)}" rx="${f(2.4 * k)}" ry="${f(2 * k)}" fill="#FFFFFF"/>`; }
  return s;
}
const tuft = (v, s) => Array.from({ length: 6 }, (_, i) => { const x = (i - 2.5) * 2.2 * s, h = (8 + ((i * 7) % 5) * 2) * s; return poly([[x - 1.3 * s, 0], [x + (i - 2.5) * 1.2 * s, -h], [x + 1.3 * s, 0]], v.grass[i % 2]); }).join('');

const N = 36;
function scene(id) {
  const v = V[id], r = rng(4711), nA = noise(13, 2.4), nS = noise(77, 5), nB = noise(31, 3.2);
  // drei verzweigte Bäche laufen schräg durchs Tal (von oben rechts nach unten links), dazu ein kleiner See
  const u = (tx, ty) => tx - ty, w = (tx, ty) => tx + ty;          // u quer zum Tal, w entlang
  const chans = [[-5, 2.4, 0.5], [2.5, 3.0, 0.42], [9.5, 2.0, 0.34]];  // Mitte, Schwung, Breite
  const dCh = (tx, ty) => Math.min(...chans.map(([c, a, wd], i) => Math.abs(u(tx, ty) - (c + a * Math.sin(w(tx, ty) * 0.22 + i * 1.7) + (nB(tx, ty) - 0.5) * 1.6)) - wd));
  const lake = (tx, ty) => Math.hypot((tx - 25) * 0.9, (ty - 15) * 1.2) < (v.lake ? 4.6 : 3.2);
  const water = (tx, ty) => dCh(tx, ty) < 0 || lake(tx, ty);
  const bank = (tx, ty) => !water(tx, ty) && (dCh(tx, ty) < 1.1 || Math.hypot((tx - 25) * 0.9, (ty - 15) * 1.2) < 4.2);
  let ground = '';
  const items = [];
  const put = (tx, ty, svg, dz = 0.5) => { const [x, y] = g(tx, ty); items.push([tx + ty + dz, `<g transform="translate(${f(x)} ${f(y)})">${svg}</g>`]); };
  for (let tx = 2; tx < N; tx++) for (let ty = 2; ty < N; ty++) {
    const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)];
    const alt = nA(tx, ty) > 0.55 ? 1 : nA(ty, tx) > 0.7 ? 2 : 0;
    const snowy = nS(tx, ty) < v.snowAmt;
    const col = snowy ? v.snow[alt % 2] : v.land[alt];
    ground += poly(T, col, ` stroke="${col}" stroke-width="0.6"`);
  }
  // Bäche als glatte Bänder: Kiesufer, Wasser, helle Mitte, Strömungsbögen; See als Ellipse mit Kiesrand
  const center = (c, a2, i, ww) => { const tx0 = (ww + 0) / 2; let uu = c + a2 * Math.sin(ww * 0.22 + i * 1.7); for (let k = 0; k < 3; k++) uu = c + a2 * Math.sin(ww * 0.22 + i * 1.7) + (nB((ww + uu) / 2, (ww - uu) / 2) - 0.5) * 1.6; return g((ww + uu) / 2, (ww - uu) / 2); };
  const PX = 22.6;   // Pixel je Kachel quer zum Tal (Diagonale)
  let inflow = null;   // letztes Stück des kleinen Bachs (läuft über den Kiesring bis ins Wasser)
  chans.forEach(([c, a2, wd], i) => {
    const P = [];
    if (i === 2 && v.lake) { for (let ww = 4; ww <= 37; ww += 0.5) { const [x, y] = center(c, a2, i, ww), [lx, ly] = g(25, 15), t = Math.max(0, (ww - 30) / 7);
      P.push([x + (lx - x) * t * t, y + (ly - y) * t * t]); } }
    else for (let ww = 4; ww <= 2 * N; ww += 0.5) P.push(center(c, a2, i, ww));
    const d = 'M' + P.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
    if (i === 2 && v.lake) inflow = { P: P.slice(-16), wd };
    ground += `<path d="${d}" fill="none" stroke="${v.gravel[0]}" stroke-width="${f((wd * 2 + 1.5) * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    ground += `<path d="${d}" fill="none" stroke="${v.gravel[1]}" stroke-width="${f((wd * 2 + 0.7) * PX)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 9" opacity="0.8"/>`;
    ground += `<path d="${d}" fill="none" stroke="${v.water[0]}" stroke-width="${f(wd * 2 * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    ground += `<path d="${d}" fill="none" stroke="${v.deep}" stroke-width="${f(wd * 0.8 * PX)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`;
    for (let k = 6; k < P.length - 2; k += 5) { const [x, y] = P[k]; ground += `<path d="M${f(x - 6)} ${f(y)} Q${f(x)} ${f(y - 3)} ${f(x + 6)} ${f(y)}" fill="none" stroke="${v.foam}" stroke-width="1.5" stroke-linecap="round" opacity="0.85"/>`; }
  });
  if (v.lake === 'facet') {   // Vieleck mit schrägen, geraden Kanten (Kachelkoordinaten)
    const Lt = [[21.6, 13.4], [23.4, 11.4], [27.2, 11.2], [29.2, 13], [29.4, 16.4], [27.4, 18.6], [23.6, 18.8], [21.4, 16.4]];
    const sc = (k) => Lt.map(([x, y]) => g(25 + (x - 25) * k, 15 + (y - 15) * k));
    ground += poly(sc(1.22), v.gravel[0]) + poly(sc(1.12), v.gravel[1]) + poly(sc(1), v.water[0]) + poly(sc(0.62), v.deep, ' opacity="0.75"');
    // Kanten der Kiesstufe: dunkle Unterkante vorn (Höhenstufe zum Wasser)
    const A = sc(1); for (let k = 3; k <= 6; k++) { const [x0, y0] = A[k], [x1, y1] = A[(k + 1) % A.length]; ground += `<path d="M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}" stroke="#7E8C8E" stroke-width="3" opacity="0.5"/>`; }
  } else if (v.lake === 'step') {   // Treppenkante: ganze Kacheln Wasser, ein Kachelring Kies
    const inL = (tx, ty) => Math.hypot((tx + 0.5 - 25) * 0.9, (ty + 0.5 - 15) * 1.2) < 3.4;
    const near = (tx, ty) => !inL(tx, ty) && [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].some(([a, b]) => inL(tx + a, ty + b));
    for (let tx = 18; tx < 33; tx++) for (let ty = 8; ty < 23; ty++) {
      const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)];
      if (inL(tx, ty)) { const deep = Math.hypot((tx + 0.5 - 25) * 0.9, (ty + 0.5 - 15) * 1.2) < 2; const c = deep ? v.deep : v.water[(tx + ty) % 2]; ground += poly(T, c, ` stroke="${c}" stroke-width="0.6"`); }
      else if (near(tx, ty)) ground += poly(T, v.gravel[(tx + ty) % 2], ` stroke="${v.gravel[(tx + ty) % 2]}" stroke-width="0.6"`);
    }
    // der kleine Bach fließt über den Kiesring hinein (nur Wasser, ohne eigenes Kiesufer)
    if (inflow) { const toT = ([x, y]) => [(x / 32 + y / 16) / 2, (y / 16 - x / 32) / 2];
      const k = inflow.P.findIndex((q) => { const [a2, b2] = toT(q); return inL(Math.floor(a2), Math.floor(b2)); });
      if (k > 0) inflow.P = inflow.P.slice(0, k + 1); }
    if (inflow) { const d = 'M' + inflow.P.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
      ground += `<path d="${d}" fill="none" stroke="${v.water[0]}" stroke-width="${f(inflow.wd * 2 * PX)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      ground += `<path d="${d}" fill="none" stroke="${v.deep}" stroke-width="${f(inflow.wd * 0.8 * PX)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`; }
  } else { const L = []; for (let k = 0; k < 40; k++) { const a2 = k / 40 * Math.PI * 2; L.push(g(25 + Math.cos(a2) * 3.2 / 0.9, 15 + Math.sin(a2) * 3.2 / 1.2)); }
    const ring = (sc) => { const [cx0, cy0] = g(25, 15); return L.map(([x, y]) => [cx0 + (x - cx0) * sc, cy0 + (y - cy0) * sc]); };
    ground += poly(ring(1.25), v.gravel[0]) + poly(ring(1), v.water[0]) + poly(ring(0.6), v.deep, ' opacity="0.7"'); }
  // Kieselsteine auf den Ufern
  for (let k = 0; k < 2500; k++) { const tx = 3 + r() * 32, ty = 3 + r() * 32; if (!bank(tx, ty)) continue; const [px, py] = g(tx, ty);
    ground += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(1.6 + r() * 1.8)}" ry="${f(1 + r() * 0.8)}" fill="${r() < 0.5 ? '#8F8D86' : '#D8D6CE'}"/>`; }
  const free = (tx, ty, m = 0.6) => !water(tx, ty) && !water(tx + m, ty + m) && !water(tx - m, ty - m) && !water(tx + m, ty - m) && !water(tx - m, ty + m);
  const keep = [[17, 21], [21, 15], [22, 24]], nearKeep = (tx, ty) => keep.some(([a, b]) => Math.hypot(a - tx, b - ty) < 3);
  // Weidengebüsch an den Bächen (am Ufer, in Gruppen), Wollgras in feuchten Senken, Grasbüschel, Blümchen
  for (let k = 0, n = 0; k < 2000 && n < (id === 'B' ? 16 : 11); k++) { const tx = 5 + r() * 26, ty = 5 + r() * 26;
    if (!free(tx, ty, 1) || dCh(tx, ty) > 2.4 || nearKeep(tx, ty)) continue; put(tx, ty, willow(v, 0.55 + r() * 0.3, r)); n++; }
  for (let k = 0, n = 0; k < 2000 && n < 34 * v.cotton; k++) { const tx = 5 + r() * 26, ty = 5 + r() * 26; if (!free(tx, ty, 0.3) || dCh(tx, ty) > 3) continue; put(tx, ty, cotton(v, 0.9 + r() * 0.4)); n++; }
  for (let k = 0, n = 0; k < 2000 && n < 26; k++) { const tx = 5 + r() * 26, ty = 5 + r() * 26; if (!free(tx, ty, 0.3)) continue; put(tx, ty, tuft(v, 0.8 + r() * 0.5)); n++; }
  if (v.flowers) for (let k = 0, n = 0; k < 2000 && n < 40; k++) { const tx = 5 + r() * 26, ty = 5 + r() * 26; if (!free(tx, ty, 0.3) || bank(tx, ty)) continue;
    const [x, y] = g(tx, ty); ground += `<circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="${['#F4E36A', '#F2F2F2', '#C58AD0'][n % 3]}"/>`; n++; }
  // Findlinge
  const rock = (w, h) => { const P = [[-w, 0], [-w * 0.9, -h * 0.55], [-w * 0.3, -h], [w * 0.5, -h * 0.85], [w, 0]];
    return `<ellipse cx="0" cy="0" rx="${f(w * 1.1)}" ry="${f(w * 0.4)}" fill="#22313A" opacity="0.15"/>` + poly(P, '#7E858B') + poly([P[0], P[1], P[2], [0, -h * 0.35], [-w * 0.2, 0]], '#9AA0A5') + (r() < 0.5 ? poly([[-w * 0.75, -h * 0.62], P[2], P[3], [w * 0.1, -h * 0.72]], v.snow[0]) : ''); };
  for (let k = 0, n = 0; k < 500 && n < 4; k++) { const tx = 6 + r() * 24, ty = 6 + r() * 24; if (!free(tx, ty, 1.2)) continue; put(tx, ty, rock(16 + r() * 16, 18 + r() * 18)); n++; }
  // Tiere und Ivy (frei stehende Plätze nahe der Bildmitte)
  const spot = (tx, ty) => { for (let d = 0; d < 6; d += 0.5) for (let a = 0; a < 8; a++) { const x = tx + Math.cos(a) * d, y = ty + Math.sin(a) * d; if (free(x, y, 1.2)) return [x, y]; } return [tx, ty]; };
  girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
  const [ix, iy] = spot(17, 21); put(ix, iy, `<g transform="scale(0.95)">${girl.idle(0)}</g>`, 1);
  girl.WINTER.look = null;
  const [mx, my] = spot(21, 15); put(mx, my, `<g transform="scale(0.62)">${M.idle(0.2)}</g>`, 1);
  const [dx, dy] = spot(22, 24); put(dx, dy, `<g transform="scale(-0.6 0.6)">${H.bellow(0.5)}</g>`, 1);
  items.sort((a, b) => a[0] - b[0]);
  // Nebel: Ränder blass; im Look C zusätzlich Nebelbänke über dem Wasser
  let mist = '';
  if (v.mist) for (let k = 0; k < 9; k++) { const tx = 6 + k * 2.6, ty = 8 + ((k * 5) % 7) * 2.6; if (!water(tx, ty)) continue; const [x, y] = g(tx, ty);
    mist += `<ellipse cx="${f(x)}" cy="${f(y - 10)}" rx="${f(70 + (k % 3) * 20)}" ry="${f(16 + (k % 2) * 6)}" fill="#FFFFFF" opacity="0.55"/>`; }
  const [cx, cy] = g(18, 18);
  const defs = `<radialGradient id="tf${id}" gradientUnits="userSpaceOnUse" cx="${f(cx)}" cy="${f(cy)}" r="560"><stop offset="0.55" stop-color="${v.fog}" stop-opacity="0"/><stop offset="1" stop-color="${v.fog}" stop-opacity="1"/></radialGradient>`;
  const fog = `<rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#tf${id})"/>`;
  return { defs, body: ground + items.map((i) => i[1]).join('') + mist + fog, label: v.label, bg: v.fog };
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
  const HH = Math.ceil(IDS.length / 2) * PH;
  const WW = Math.min(2, IDS.length) * PW;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${HH}" width="${WW}" height="${HH}"><defs>${defs}</defs>${body}</svg>`;
  const out = path.join(__dirname, process.argv[2] ? `eis-tal-${IDS.join('-')}.svg` : 'eis-tal.svg');
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: WW, height: HH } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
module.exports = { scene, V, willow, cotton };

// ---------- Spielbilder für das Schmelzwassertal (Look B2, plan.md 6d.8): Ursprung = Fußpunkt ----------
const VB = V.B2;
const VALLEY = {
  CELLS: { vwillow: { CW: 84, CH: 84, FX: 42, FY: 76 }, cotton: { CW: 32, CH: 36, FX: 16, FY: 32 }, vtuft: { CW: 34, CH: 28, FX: 17, FY: 24 } },
  vwillow: (p, i) => willow(VB, [0.6, 0.72][i], rng(50 + i)),
  cotton: (p, i) => cotton(VB, [0.9, 1.05, 1.2][i]),
  vtuft: (p, i) => tuft(VB, [0.85, 1.05, 1.2][i]),
  palette: VB,
};
module.exports.VALLEY = VALLEY;
