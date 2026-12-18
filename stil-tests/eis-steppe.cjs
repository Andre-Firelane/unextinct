// Eiszeit, erste Karte: Mammutsteppe (plan.md 6d.4). Stil-Test für Look & Feel, noch keine Spielkarte.
// Keine Inseln mehr: Der Rand ist ein dichter Gürtel aus Deko (nicht begehbar), dahinter Nebel (weit herausgezoomt).
// 4 Looks auf demselben Ausschnitt (Ecke der Karte, Ivy zum Größenvergleich), je mit anderer Randdeko.
// node stil-tests/eis-steppe.cjs → stil-tests/eis-steppe.svg + .png (Playwright)
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');

const f = (n) => Number(n.toFixed(1));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const g = (x, y) => [(x - y) * 32, (x + y) * 16];          // Gitterpunkt → Bild (Kachel 64×32)

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function noise(seed, cell) {
  const r = rng(seed), G = 60, grid = []; for (let i = 0; i < G * G; i++) grid.push(r());
  const sm = (t) => t * t * (3 - 2 * t), at = (i, j) => grid[(j + 2) * G + (i + 2)];
  return (x, y) => { const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = sm(fx - i), v = sm(fy - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
}

// ---------- Looks ----------
const V = {
  A: { label: 'A  Steppengelb: trockenes Gras, Schneeflecken. Rand: Findlinge und Schneewehen',
    grass: ['#D8C27B', '#CEB46C', '#C4AA63'], snow: ['#F3F5F3', '#E4EBEE'], snowAmt: 0.40, path: ['#B39A68', '#A98F5E'], pathSnow: '#D0D7DA',
    rock: ['#C3C7C6', '#A0A7AA', '#7D868C'], twig: '#8C5A43', leaf: '#A3A77B', tuft: ['#E6D08C', '#B99B4D'], print: '#8F7A50',
    fog: '#E9EDEE', border: 'boulders', shade: '#2C3A44' },
  B: { label: 'B  Winterweiß: Schnee mit Grasinseln, blaue Schatten. Rand: Lärchen- und Fichtenwald',
    grass: ['#D2BC77', '#C7AE68', '#BEA35E'], snow: ['#F7F9FA', '#EAF0F4', '#DEE7EE'], snowAmt: 0.68, path: ['#C9D3DB', '#BCC8D2'], pathSnow: '#C9D3DB',
    rock: ['#B9C3CB', '#93A0AB', '#6F7C88'], twig: '#7E4E3C', leaf: '#97A27E', tuft: ['#E2CB85', '#B39545'], print: '#9FB0BE',
    fog: '#EEF3F6', border: 'forest', shade: '#3A5A7A' },
  C: { label: 'C  Graues Licht: gedämpft, kaum Kontrast, still. Rand: Nebelwand mit Umrissen',
    grass: ['#C7BB95', '#BDB18C', '#B4A884'], snow: ['#E8E9E5', '#DDDFDB'], snowAmt: 0.46, path: ['#A99D7E', '#A09476'], pathSnow: '#CDD0CC',
    rock: ['#B5B7B3', '#9A9D9A', '#7F8381'], twig: '#7A6253', leaf: '#9C9F86', tuft: ['#D6CBA3', '#A89A70'], print: '#8D8468',
    fog: '#DCDFDB', border: 'fog', shade: '#3B4248', veil: '#C9CCC8' },
  D: { label: 'D  Klarer Frost: kräftiges Ocker, Eisblau, türkis. Rand: Gletscherzunge mit Spalten',
    grass: ['#DDBE66', '#D2B05A', '#C8A552'], snow: ['#F8FCFE', '#E2F0F7'], snowAmt: 0.40, path: ['#B8975A', '#AE8D51'], pathSnow: '#CFE2EC',
    rock: ['#C9D2D6', '#9EADB5', '#768893'], twig: '#94503B', leaf: '#A7AE78', tuft: ['#EDD27E', '#BE9A3F'], print: '#957640',
    fog: '#E6F3F8', border: 'glacier', shade: '#24506A' },
};

// ---------- Bausteine (flach, eckig wie die Inseln) ----------
const shadowE = (rx, col, op = 0.15) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${f(rx * 0.36)}" fill="${col}" opacity="${op}"/>`;

function boulder(v, w, h, snowCap, r) {
  const j = () => (r() - 0.5) * 0.12;
  const P = [[-1, 0], [-0.95 + j(), -0.5 + j()], [-0.5 + j(), -0.92], [0.2 + j(), -1], [0.8 + j(), -0.66 + j()], [1, 0]].map(([x, y]) => [x * w, y * h]);
  const ridge = [0.05 * w, -0.35 * h];
  let s = shadowE(w * 1.1, v.shade, 0.16);
  s += poly(P, v.rock[1]);
  s += poly([P[0], P[1], P[2], P[3], ridge, [-0.2 * w, 0]], v.rock[0]);
  s += poly([ridge, P[3], P[4], P[5], [0.3 * w, 0]], v.rock[2]);
  if (snowCap) s += poly([[P[1][0] * 0.9, P[1][1] * 0.95], P[2], P[3], [P[4][0] * 0.95, P[4][1] * 0.98], [0.3 * w, -0.72 * h], [-0.2 * w, -0.66 * h]], v.snow[0]) +
    poly([[0.3 * w, -0.72 * h], P[3], [P[4][0] * 0.95, P[4][1] * 0.98]], v.snow[1] || v.snow[0]);
  return s;
}
function willow(v, s, r) {
  let o = shadowE(15 * s, v.shade, 0.12);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.33 + (r() - 0.5) * 0.2, L = (14 + r() * 8) * s;
    const x2 = Math.cos(a) * L, y2 = Math.sin(a) * L * 0.9;
    o += `<line x1="0" y1="0" x2="${f(x2)}" y2="${f(y2)}" stroke="${v.twig}" stroke-width="${f(1.6 * s)}" stroke-linecap="round"/>`;
    for (let k = 0; k < 2; k++) { const t = 0.55 + k * 0.35, lx = x2 * t, ly = y2 * t;
      o += poly([[lx - 3 * s, ly], [lx, ly - 2.4 * s], [lx + 3 * s, ly], [lx, ly + 2 * s]], k ? v.leaf : '#8E9468'); }
  }
  return o;
}
function tuft(v, s, r) {
  let o = '';
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 2.2 * s, h = (7 + r() * 7) * s, lean = (i - 2.5) * 1.2 * s;
    o += poly([[x - 1.3 * s, 0], [x + lean, -h], [x + 1.3 * s, 0]], i % 2 ? v.tuft[0] : v.tuft[1]); }
  return o;
}
function drift(v, w, h) {
  const P = [[-w, 0], [-0.6 * w, -0.6 * h], [-0.1 * w, -h], [0.5 * w, -0.85 * h], [w, 0]];
  return shadowE(w * 0.9, v.shade, 0.1) + poly(P, v.snow[1] || v.snow[0]) + poly([P[0], P[1], P[2], [0.1 * w, -0.4 * h], [-0.3 * w, 0]], v.snow[0]);
}
// großer Schneehaufen (Wollnashorn rennt sich darin fest, Kopf steckt drin): zwei Kuppen, Licht oben links, kantig wie die Wehe
function bigDrift(v, w, h, r) {
  const j = () => (r() - 0.5) * 0.08;
  const P = [[-w, 0], [-0.82 * w, -0.42 * h], [-0.5 * w, -(0.86 + j()) * h], [-0.12 * w, -h], [0.22 * w, -(0.8 + j()) * h],
    [0.48 * w, -(0.66 + j()) * h], [0.74 * w, -0.4 * h], [w, 0]];
  const lit = [P[0], P[1], P[2], P[3], [0.05 * w, -0.62 * h], [-0.2 * w, -0.3 * h], [-0.45 * w, 0]];
  const lump = [[0.42 * w, 0], [0.56 * w, -0.3 * h], [0.8 * w, -0.34 * h], [1.08 * w, 0]];
  return shadowE(w * 1.02, v.shade, 0.12) + poly(P, v.snow[1] || v.snow[0]) + poly(lit, v.snow[0])
    + poly([[-0.42 * w, -0.8 * h], [-0.14 * w, -0.94 * h], [0.02 * w, -0.86 * h], [-0.3 * w, -0.74 * h]], '#FFFFFF')
    + poly(lump, v.snow[1] || v.snow[0]) + poly([lump[0], lump[1], [0.68 * w, -0.32 * h], [0.6 * w, 0]], v.snow[0]);
}
function conifer(v, s, larch) {
  const trunk = larch ? '#7A5340' : '#5B4334', dark = larch ? '#B08A4A' : '#3F5C52', mid = larch ? '#C9A55A' : '#4E6E61';
  let o = shadowE(20 * s, v.shade, 0.16) + poly([[-2.5 * s, 0], [-1.6 * s, -70 * s], [1.6 * s, -70 * s], [2.5 * s, 0]], trunk) + '<!--crown-->';   // danach: Krone (wiegt sich)
  for (let i = 0; i < 4; i++) {
    const y = -14 * s - i * 15 * s, w = (22 - i * 4.5) * s, h = 26 * s;
    o += poly([[-w, y], [0, y - h], [w, y]], dark) + poly([[-w, y], [0, y - h], [0, y - 4 * s]], mid);
    o += poly([[-w * 0.55, y - h * 0.45], [0, y - h], [w * 0.4, y - h * 0.6], [0, y - h * 0.55]], v.snow[0]);
  }
  return o;
}
function serac(v, s, r) {
  const ice = ['#F4FBFE', '#BFE3F0', '#8CCBE0'], w = (10 + r() * 8) * s, h = (30 + r() * 30) * s;
  return poly([[-w, 0], [-w * 0.7, -h * 0.85], [w * 0.1, -h], [w, -h * 0.6], [w * 0.9, 0]], ice[1]) +
    poly([[-w, 0], [-w * 0.7, -h * 0.85], [w * 0.1, -h], [0, 0]], ice[0]) + poly([[w * 0.1, -h], [w, -h * 0.6], [w * 0.9, 0], [w * 0.35, 0]], ice[2]);
}
function sparkle(s) {
  return `<path d="M0 ${-4 * s} L0 ${4 * s} M${-4 * s} 0 L${4 * s} 0" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/>`;
}

// ---------- Szene ----------
const N = 34, EDGE = 25;           // begehbar bis Kachel 24, dann Randgürtel
function scene(id) {
  const v = V[id], r = rng(4711), nS = noise(91, 5.5), nA = noise(17, 2.2), nE = noise(55, 3);
  const edgeAt = (k) => EDGE + Math.round((nE(k, 3) - 0.5) * 2.4);          // Grenze wackelt etwas
  const inside = (tx, ty) => tx < edgeAt(ty) && ty < edgeAt(tx + 40);
  const depthOut = (tx, ty) => Math.max(tx - edgeAt(ty) + 1, ty - edgeAt(tx + 40) + 1, 0);   // 0 = begehbar, 1.. = Rand
  // Mammut-Trampelpfad: geschwungene Linie quer über die Steppe
  const pathPts = []; for (let t = 0; t <= 1; t += 0.01) pathPts.push([6 + t * 19 + Math.sin(t * 7) * 1.6, 12 + t * 8 + Math.cos(t * 5) * 2.2]);
  const dPath = (x, y) => Math.min(...pathPts.map(([a, b]) => Math.hypot(a - x, b - y)));
  const glacier = (tx, ty) => v.border === 'glacier' && depthOut(tx, ty) >= 2;

  let ground = '';
  const items = [];                // [tiefe, svg]
  for (let tx = 4; tx < N; tx++) for (let ty = 4; ty < N; ty++) {
    const out = depthOut(tx, ty), alt = nA(tx, ty) > 0.55 ? 1 : 0, onPath = out === 0 && dPath(tx + 0.5, ty + 0.5) < 1.0;
    let snowy = nS(tx, ty) < v.snowAmt || (out > 0 && nS(tx, ty) < v.snowAmt + 0.25);
    let col = onPath ? (snowy ? v.pathSnow : v.path[alt]) : snowy ? v.snow[Math.min(alt + (nA(tx * 2, ty) > 0.7 ? 1 : 0), v.snow.length - 1)] : v.grass[alt + (nA(ty, tx) > 0.75 ? 1 : 0)];
    const T = [g(tx, ty), g(tx + 1, ty), g(tx + 1, ty + 1), g(tx, ty + 1)];
    if (glacier(tx, ty)) {           // erhöhte Eisstufe: Kachel oben, Seitenwände wo der Nachbar nicht Gletscher ist
      const H = 40 + (depthOut(tx, ty) - 2) * 10, up = (p) => [p[0], p[1] - H];
      let s = '';
      if (!glacier(tx, ty + 1)) s += poly([up(T[3]), up(T[2]), T[2], T[3]], '#BFE3F0') + `<line x1="${f(T[3][0] + 10)}" y1="${f(T[3][1] - H + 8)}" x2="${f(T[3][0] + 16)}" y2="${f(T[3][1] - 4)}" stroke="#4FB3C9" stroke-width="2"/>`;
      if (!glacier(tx + 1, ty)) s += poly([up(T[1]), up(T[2]), T[2], T[1]], '#8CCBE0') + `<line x1="${f(T[2][0] + 12)}" y1="${f(T[2][1] - H + 4)}" x2="${f(T[2][0] + 8)}" y2="${f(T[2][1] - 6)}" stroke="#3E97AD" stroke-width="2"/>`;
      s += poly(T.map(up), (tx + ty) % 3 ? '#EEF8FC' : '#E2F2F9');
      items.push([tx + ty + 1.2, s]);
      ground += poly(T, v.snow[1]);
      continue;
    }
    ground += poly(T, col, ` stroke="${col}" stroke-width="0.6"`);
    // Harsch glitzert (nur Schnee in der Steppe, A und D)
    if (snowy && out === 0 && (id === 'A' || id === 'D') && r() < 0.35) { const [cx, cy] = g(tx + 0.3 + r() * 0.4, ty + 0.3 + r() * 0.4); ground += `<g transform="translate(${f(cx)} ${f(cy)})">${sparkle(0.6 + r() * 0.4)}</g>`; }
  }
  // Fußspuren der Mammuts auf dem Pfad (rund, paarweise)
  for (let i = 4; i < pathPts.length - 2; i += 5) {
    const [x, y] = pathPts[i], [x2, y2] = pathPts[i + 1], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, side = (i / 5) % 2 ? 0.28 : -0.28;
    const [cx, cy] = g(x + nx * side, y + ny * side);
    ground += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="5.5" ry="2.8" fill="${v.print}" opacity="0.55"/>`;
  }
  // Objekte: Vorrat an freien Kacheln
  const put = (tx, ty, svg, dz = 0.5) => { const [x, y] = g(tx, ty); items.push([tx + ty + dz, `<g transform="translate(${f(x)} ${f(y)})">${svg}</g>`]); };
  const free = (tx, ty) => depthOut(tx, ty) === 0 && dPath(tx, ty) > 1.4 && !(Math.abs(tx - 20.5) < 1.5 && Math.abs(ty - 20) < 1.5);
  // Findlingsgruppen (eine mit Felsspalt: zwei große Blöcke dicht beieinander)
  for (const [gx, gy, n] of [[13, 21, 3], [21, 12, 2], [17.5, 17, 2]]) for (let i = 0; i < n; i++) {
    const tx = gx + i * 1.15, ty = gy + (i % 2) * 0.5; if (!free(tx, ty)) continue;
    put(tx, ty, boulder(v, 20 + r() * 16, 22 + r() * 18, nS(tx, ty) < v.snowAmt + 0.2, r));
  }
  for (let k = 0, n = 0; k < 400 && n < 9; k++) { const tx = 8 + r() * 17, ty = 8 + r() * 17; if (!free(tx, ty)) continue; put(tx, ty, willow(v, 0.9 + r() * 0.5, r)); n++; }
  for (let k = 0, n = 0; k < 900 && n < 46; k++) { const tx = 6 + r() * 19, ty = 6 + r() * 19; if (!free(tx, ty)) continue;
    if (id === 'B' && nS(tx, ty) < v.snowAmt && r() < 0.6) continue; put(tx, ty, tuft(v, 0.8 + r() * 0.5, r)); n++; }
  for (let k = 0, n = 0; k < 300 && n < 6; k++) { const tx = 7 + r() * 18, ty = 7 + r() * 18; if (!free(tx, ty)) continue; put(tx, ty, boulder(v, 6 + r() * 4, 5 + r() * 4, false, r)); n++; }

  // Randgürtel: dicht, nicht begehbar
  for (let tx = 6; tx < N; tx++) for (let ty = 6; ty < N; ty++) {
    const out = depthOut(tx, ty); if (out < 1) continue;
    for (let k = 0; k < 2; k++) {
      const x = tx + r() * 0.9, y = ty + r() * 0.9;
      if (v.border === 'boulders') { if (r() < 0.55) put(x, y, boulder(v, 22 + r() * 22, 24 + r() * 26, r() < 0.7, r)); else put(x, y, drift(v, 26 + r() * 20, 12 + r() * 10)); }
      else if (v.border === 'forest') { if (r() < 0.8) put(x, y, conifer(v, 0.85 + r() * 0.5, r() < 0.3)); else put(x, y, drift(v, 24, 12)); }
      else if (v.border === 'fog') { if (r() < 0.5) put(x, y, boulder(v, 24 + r() * 20, 26 + r() * 24, r() < 0.5, r)); else if (r() < 0.6) put(x, y, conifer(v, 0.8 + r() * 0.4, true)); }
      else if (v.border === 'glacier') { if (out === 1) { if (r() < 0.6) put(x, y, boulder(v, 14 + r() * 14, 12 + r() * 12, true, r)); else put(x, y, drift(v, 22, 10)); }
        else if (r() < 0.45) put(x, y - 0.2, `<g transform="translate(0 ${-40 - (out - 2) * 10})">${serac(v, 0.9 + r() * 0.5, r)}</g>`, 1.4); }
    }
  }
  // Ivy
  put(20.5, 20, `<g transform="scale(0.95)">${girl.idle(0)}</g>`);
  items.sort((a, b) => a[0] - b[0]);

  // Nebel jenseits der Grenze: zwei Verläufe parallel zu den Kanten (tx = EDGE und ty = EDGE)
  const fogGrad = (gid, x1, y1, x2, y2, op) => `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">
<stop offset="0" stop-color="${v.fog}" stop-opacity="0"/><stop offset="1" stop-color="${v.fog}" stop-opacity="${op}"/></linearGradient>`;
  const start = v.border === 'fog' ? EDGE - 0.5 : EDGE + 1.5, reach = v.border === 'fog' ? 3 : 4.5;
  const [ax, ay] = g(start, 0), [bx, by] = g(0, start);
  const L = reach * 64 / Math.sqrt(5);                      // Abstand im Bild bis volle Dichte (senkrecht zur Kante, 28,6 px je Kachel)
  const defs = fogGrad(`fr${id}`, ax, ay, ax + L / Math.sqrt(5), ay + 2 * L / Math.sqrt(5), 1) +
    fogGrad(`fl${id}`, bx, by, bx - L / Math.sqrt(5), by + 2 * L / Math.sqrt(5), 1);
  const fog = `<rect x="-2000" y="-2000" width="4000" height="4000" fill="url(#fr${id})"/><rect x="-2000" y="-2000" width="4000" height="4000" fill="url(#fl${id})"/>`;
  const veil = v.veil ? `<rect x="-2000" y="-2000" width="4000" height="4000" fill="${v.veil}" opacity="0.12"/>` : '';
  return { defs, body: ground + items.map((i) => i[1]).join('') + fog + veil, label: v.label, bg: v.fog };
}

// ---------- Bogen: 2×2, jedes Feld ein Kartenausschnitt in Spielgröße-nah (Zoom 1.15) ----------
if (require.main === module) {
  const PW = 820, PH = 500, Z = 1.15, cx = g(19, 19);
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
  const out = path.join(__dirname, 'eis-steppe.svg');
  fs.writeFileSync(out, svg);
  // PNG
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: PW * 2, height: PH * 2 } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
module.exports = { scene, V };

// ---------- Spielbilder für die Mammutsteppe (Look C, plan.md 6d.8): Ursprung = Fußpunkt ----------
const SV = V.A;              // Boden und Objekte: klarer Grundlook A (Licht macht das Wetter, plan.md 6d.8)
const seeded = (i) => rng(1000 + i * 7919);
const ERR = [[34, 40], [26, 28], [44, 48]];                   // Findlinge: Breite (halb), Höhe
const STEPPE = {
  CELLS: { erratic: { CW: 110, CH: 80, FX: 55, FY: 66 }, pebble: { CW: 30, CH: 20, FX: 15, FY: 15 }, willow: { CW: 70, CH: 54, FX: 35, FY: 44 },
    steppetuft: { CW: 34, CH: 28, FX: 17, FY: 24 }, drift: { CW: 110, CH: 40, FX: 55, FY: 32 }, bigdrift: { CW: 180, CH: 72, FX: 86, FY: 62 }, larch: { CW: 70, CH: 124, FX: 35, FY: 114 } },
  erratic: (p, i) => boulder(SV, ERR[i][0], ERR[i][1], true, seeded(i)),
  pebble: (p, i) => boulder(SV, 8 + i * 2, 6 + i * 2, false, seeded(10 + i)),
  willow: (p, i) => willow(SV, [1, 1.3][i], seeded(20 + i)),
  steppetuft: (p, i) => tuft(SV, [0.85, 1.05, 1.2][i], seeded(30 + i)),
  drift: (p, i) => drift(SV, [30, 44][i], [13, 18][i]),
  bigdrift: (p, i) => bigDrift(SV, [66, 78][i], [46, 54][i], seeded(40 + i)),
  larch: (p, i) => conifer(SV, [0.9, 1.15][i], true),
  palette: SV,
};
module.exports.STEPPE = STEPPE;
