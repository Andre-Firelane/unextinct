// Eiszeit-Endling: die Höhle der letzten Höhlenbärin (plan.md 6d.7). Von Hand angelegt wie Madagaskar, aber nicht aus dem
// Insel-Baukasten: Boden nur in Räumen und Gängen, ringsum Fels als Blöcke (Look C2 aus stil-tests/hoehle.cjs).
// Von links nach rechts: Bergflanke im Schneesturm (Aufzug) → Höhlenmund mit riesigen Kratzspuren → Raum 1 „Eingang“
// (Dämmerlicht; drei gewundene Gänge nach rechts, alle führen bis zu den Gängen, aber in jedem Durchlauf sperren zwei
// Geröllwände zwei davon: plugs, die Szene wählt den offenen Gang zufällig, ?cave=up|right|down zum Testen)
// → Raum 2 „Gänge“ (gewunden, Nebenkammer des Jungen, eine Nische mit Knochen) → Raum 3 „Schlafkammer“ (Mulde der Bärin,
// Malerei an der Rückwand).
// Felswände: hinten hoch (Boden davor), vorn nur ein niedriger Rand (Boden dahinter); als Bildstreifen je Diagonale
// (walls: eigene SVGs mit Tiefe, tools/build-art.cjs), Deko an den Wänden ist mit eingezeichnet.
// spots.cave: Plätze und Wege für die Phasen (src/endling-Bär folgt in Schritt 3–5), light: Dunkelheit nach x.
const { V, PICK } = require('../stil-tests/hoehle.cjs');

const v = V[PICK];
const N = 68, TW = 64, TH = 32, YC = N * 16 + 16;     // Kartenmitte in y (Kachelmitte von N/2, N/2)
const H = 76, HF = 16;                                // Wandhöhe hinten, vorn
const SNOW = ['#F2F5F6', '#E3EAEE'], DAY = '#FFF8E6', HAZE = '#C9D3DA';
const f = (n) => Number((+n).toFixed(1));
const iso = (tx, ty) => ({ x: (tx - ty) * TW / 2, y: (tx + ty) * TH / 2 + TH / 2 });
const P = (x, dy) => ({ x, y: YC + dy });            // Plätze: x und Abstand zur Mittellinie
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function noise(seed, cell) {
  const r = rng(seed), G = 90, grid = []; for (let i = 0; i < G * G; i++) grid.push(r());
  const sm = (t) => t * t * (3 - 2 * t), at = (i, j) => grid[(((j + 4) % G) + G) % G * G + (((i + 4) % G) + G) % G];
  return (x, y) => { const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = sm(fx - i), w = sm(fy - j);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w; };
}

// ---- Grundriss (Bildschirm-Pixel; Abstand am Boden: y zählt doppelt) ----
const OUT_X = -1050;                                   // links davon: draußen (Felsen mit Schnee obendrauf)
const ROOMS = {
  out: [P(-1250, 30), 290],
  entry: [P(-560, 0), 300],
  // Kammer des Jungen am Ende des langen Katzengangs (Andre, 29. Dezember 2026: längerer zweiter Teil mit der Katze, bevor
  // man zur Fackel kommt); die Feuerstelle liegt in einer Nische gleich am Anfang des Gangs
  cub: [P(250, -775), 120],
  niche: [P(330, -190), 70],
  // Halle mitten in den Gängen (Andre: Phase 2 war zu einfach, nur ein enger Gang): Felssäule in der Mitte, das Junge
  // weicht um sie herum aus; man muss es von der richtigen Seite zum Ausgang Richtung Schlafkammer treiben
  hall: [P(540, 40), 175],
  sleep: [P(1460, 0), 330],          // 400 weiter rechts als zuerst: dazwischen ein Gang mit dem zweiten Fledermaus-Schwarm (Andre)
};
const PATHS = {
  mouth: [[P(-1060, 24), P(-900, 8), P(-760, 0)], 82],
  // drei Gänge von der Gabelung zum Anfang der Gänge (je Durchlauf ist nur einer offen, siehe PLUGS)
  right: [[P(-300, 10), P(-200, 50), P(-110, 0), P(-30, 30), P(60, -10)], 52],
  up: [[P(-330, -110), P(-250, -220), P(-120, -240), P(-20, -170), P(50, -60), P(40, -10)], 52],
  down: [[P(-330, 110), P(-250, 220), P(-120, 240), P(-20, 170), P(50, 50), P(40, -10)], 52],
  gangs: [[P(40, -10), P(200, -90), P(360, -40), P(440, -20), P(540, -62), P(640, -20), P(710, 30), P(800, 10), P(900, -25), P(1000, 5), P(1100, -15), P(1200, 0)], 56],
  toCub: [[P(200, -90), P(170, -190), P(60, -260), P(-40, -360), P(20, -460), P(160, -500), P(300, -560), P(330, -660), P(270, -745)], 50],
  toNiche: [[P(185, -140), P(310, -185)], 44],
};
// Verstecke im Katzengang: kleine Nischen seitlich (Segment von toCub, Seite ±1); wer darin steht, sieht die Katze nicht
const NOOK_OFF = 100, NOOK_R = 55;
const NOOKS = [[2, 1], [4, -1], [6, 1]].map(([i, side]) => {
  const [a, b] = [PATHS.toCub[0][i - 1], PATHS.toCub[0][i]], dx = b.x - a.x, dy = (b.y - a.y) * 2, l = Math.hypot(dx, dy);
  return { x: (a.x + b.x) / 2 - dy / l * NOOK_OFF * side, y: (a.y + b.y) / 2 + dx / l * NOOK_OFF * side / 2 };
});
NOOKS.forEach((p, i) => { ROOMS['nook' + i] = [p, NOOK_R]; });
const PILLAR = [P(540, 72), 96];                        // Felssäule in der Halle (nie Boden); reicht bis an die Südwand, nur der
                                                        // Durchgang im Norden bleibt (Andre: ein Fledermaus-Schwarm darüber genügt)
// Geröllwände: je Gang eine Stelle weit hinten im Dunkeln (Mitte und Richtung des Gangs dort)
const PLUGS = { up: [P(-120, -240), P(-20, -170)], right: [P(-110, 0), P(-30, 30)], down: [P(-120, 240), P(-20, 170)] };
const PINCH = 0.62, PINCH_R = 90;       // so schmal wird der Gang an der Geröllwand, über diesen Abstand
const gd = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * 2);
function segD(p, a, b) {
  const dx = b.x - a.x, dy = (b.y - a.y) * 2, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * 2 * dy) / l)) : 0;
  return Math.hypot(p.x - a.x - dx * t, (p.y - a.y) * 2 - dy * t);
}
const nW = noise(77, 2.6), nA = noise(13, 2.2), nR = noise(5, 3.4);
function floorXY(x, y) {
  const n = (nW(x / 64 + 40, y / 32 + 40) - 0.5) * 0.36;
  if (gd(x, y, PILLAR[0].x, PILLAR[0].y) < PILLAR[1]) return false;
  for (const [c, r] of Object.values(ROOMS)) if (gd(x, y, c.x, c.y) < r * (1 + n)) return true;
  for (const [k, [pts, w]] of Object.entries(PATHS)) {
    // Engstelle an der Geröllwand (Andre: 1–2 gut platzierte Brocken statt vieler): der Gang wird dort schmal
    const pc = PLUGS[k] && { x: (PLUGS[k][0].x + PLUGS[k][1].x) / 2, y: (PLUGS[k][0].y + PLUGS[k][1].y) / 2 };
    const pinch = pc ? Math.max(PINCH, Math.min(1, gd(x, y, pc.x, pc.y) / PINCH_R)) : 1;
    for (let i = 1; i < pts.length; i++) if (segD({ x, y }, pts[i - 1], pts[i]) < w * pinch * (1 + n * 0.8 * pinch)) return true;
  }
  return false;
}

function build() {
  const land = new Array(N * N).fill(0);
  const at = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && land[tx * N + ty] === 1;
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) { const p = iso(tx, ty); if (floorXY(p.x, p.y)) land[tx * N + ty] = 1; }
  // Rand der Karte: nie Boden (dort stünde sonst keine Wand)
  for (let k = 0; k < N; k++) for (const [a, b] of [[k, 0], [k, 1], [0, k], [1, k], [k, N - 1], [k, N - 2], [N - 1, k], [N - 2, k]]) land[a * N + b] = 0;
  const outside = (tx, ty) => iso(tx, ty).x < OUT_X;
  const snowy = (tx, ty) => { const p = iso(tx, ty); return p.x < -960 + (nA(tx, ty) - 0.5) * 120; };
  const snow = land.map((l, i) => (l && snowy(Math.floor(i / N), i % N) ? 1 : 0));
  const r = rng(4242);
  const pieces = [], props = [], walls = [];
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  const grow = (x0, y0, x1, y1) => { minX = Math.min(minX, x0); minY = Math.min(minY, y0); maxX = Math.max(maxX, x1); maxY = Math.max(maxY, y1); };
  const poly = (a, fill, extra = '') => `<polygon points="${a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${fill}"${extra}/>`;
  const piece = (svg, x0, y0, x1, y1) => { pieces.push({ svg, box: [x0, y0, x1, y1] }); };
  const corner = (tx, ty) => [(tx - ty) * 32, (tx + ty) * 16];   // obere Ecke der Kachel

  // ---- Boden ----
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    if (!at(tx, ty)) continue;
    const T = [corner(tx, ty), corner(tx + 1, ty), corner(tx + 1, ty + 1), corner(tx, ty + 1)], k = nA(tx, ty);
    const col = snow[tx * N + ty] ? SNOW[k > 0.5 ? 1 : 0] : v.floor[k < 0.4 ? 0 : k < 0.7 ? 1 : 2];
    const [x, y] = T[0];
    piece(poly(T, col, ` stroke="${col}" stroke-width="0.6"`), x - 33, y - 1, x + 33, y + 33);
    grow(x - 32, y, x + 32, y + 32);
  }
  const floorAtXY = (x, y) => { const a = (y - 16) / 16, b = x / 32; return at(Math.round((a + b) / 2), Math.round((a - b) / 2)); };
  const randFloor = (ok = () => true) => { for (let n = 0; n < 400; n++) { const tx = 2 + r() * (N - 4), ty = 2 + r() * (N - 4); const p = { x: (tx - ty) * 32, y: (tx + ty) * 16 };
    if (at(Math.floor(tx), Math.floor(ty)) && floorAtXY(p.x, p.y) && ok(p)) return p; } return null; };
  const isSnow = (p) => { const a = (p.y - 16) / 16, b = p.x / 32, tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2); return !!snow[tx * N + ty]; };
  // Kiesel, Pfützen, Moos am Eingang, Tageslicht
  for (let k = 0; k < 420; k++) { const p = randFloor((q) => !isSnow(q)); if (!p) continue;
    piece(`<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(1.5 + r() * 2.5)}" ry="${f(1 + r() * 1.2)}" fill="${k % 2 ? v.dripD : v.strata}" opacity="0.8"/>`, p.x - 5, p.y - 3, p.x + 5, p.y + 3); }
  for (const [q, s] of [[P(-640, 60), 1], [P(-470, -40), 0.7], [P(150, -60), 0.8], [P(560, 55), 0.6], [P(1300, 60), 0.9], [P(1600, 70), 0.6], [P(-560, 250), 0.6]]) {
    if (!floorAtXY(q.x, q.y)) continue;
    const { x, y } = q;
    piece(`<path d="M${f(x - 26 * s)} ${f(y)} L${f(x - 6 * s)} ${f(y - 9 * s)} L${f(x + 22 * s)} ${f(y - 4 * s)} L${f(x + 14 * s)} ${f(y + 8 * s)} Z" fill="${v.puddle}" opacity="0.9"/>`
      + `<path d="M${f(x - 10 * s)} ${f(y - 3 * s)} l${f(14 * s)} ${f(-2 * s)}" stroke="#FFFFFF" stroke-width="1.4" opacity="0.6"/>`, x - 27 * s, y - 10 * s, x + 23 * s, y + 9 * s); }
  for (let k = 0; k < 70; k++) { const p = randFloor((q) => q.x > -980 && q.x < -560 && !isSnow(q)); if (!p) continue;
    const rx = 4 + r() * 7, ry = 2 + r() * 3; piece(`<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${v.moss}" opacity="0.85"/>`, p.x - rx, p.y - ry, p.x + rx, p.y + ry); }
  { const c = P(-820, 4); for (const [rx, ry, o] of [[300, 130, 0.16], [210, 95, 0.2]]) piece(`<ellipse cx="${c.x}" cy="${c.y}" rx="${rx}" ry="${ry}" fill="${DAY}" opacity="${o}"/>`, c.x - rx, c.y - ry, c.x + rx, c.y + ry); }
  // Schlafmulde der Bärin mit ausgescharrtem Rand
  for (const p of NOOKS) piece(`<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="46" ry="21" fill="${v.dripD}" opacity="0.5"/>`, p.x - 46, p.y - 21, p.x + 46, p.y + 21);
  const den = P(1520, -30);
  piece(`<ellipse cx="${den.x}" cy="${den.y}" rx="120" ry="52" fill="${v.dripD}" opacity="0.55"/><ellipse cx="${den.x}" cy="${den.y + 2}" rx="102" ry="42" fill="${v.floor[0]}" opacity="0.9"/>`
    + `<ellipse cx="${den.x - 4}" cy="${den.y + 3}" rx="84" ry="33" fill="${v.dripD}" opacity="0.35"/>`, den.x - 120, den.y - 52, den.x + 120, den.y + 52);
  // Tatzen der Bärin: nicht ins Bild gemalt, sie entstehen erst, wenn sie läuft (src/caveBear.js, ClearingScene.footprint)

  // ---- Felswände ----
  const frontRock = (tx, ty) => { for (let k = 1; k <= 14; k++) if (at(tx - k, ty - k) || at(tx - k, ty - k + 1) || at(tx - k + 1, ty - k)) return true; return false; };
  const NEAR = [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [0, 2], [2, 2]];
  const blocks = [];
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    if (at(tx, ty)) continue;
    if (!NEAR.some(([a, b]) => at(tx + a, ty + b))) continue;
    const low = frontRock(tx, ty);
    const h = low ? HF + (nA(tx * 2, ty) - 0.5) * 8 : H + (nA(tx, ty * 2) - 0.5) * 22;
    const [x, y] = corner(tx, ty);
    blocks.push({ tx, ty, low, h, out: outside(tx, ty), A: [x, y], B: [x + 32, y + 16], C: [x, y + 32], D: [x - 32, y + 16], sw: at(tx, ty + 1), se: at(tx + 1, ty), deco: '' });
  }
  const up = (p, h) => [p[0], p[1] - h];
  // Dinge an den Wänden (x 0..32 entlang der Fläche, y nach oben vom Boden)
  const onFace = (b, side, x, y, svg) => { const [ox, oy] = side === 'sw' ? b.D : b.C, sl = side === 'sw' ? 0.5 : -0.5;
    return `<g transform="matrix(1 ${sl} 0 1 ${f(ox)} ${f(oy)})"><g transform="translate(${f(x)} ${f(-y)})">${svg}</g></g>`; };
  const tall = blocks.filter((b) => !b.low && b.h > 30);
  const Pt = v.paint, P2 = v.paint2;
  const bearPaint = `<path d="M-12 0 C-12 -6 -6 -9 0 -9 C4 -12 9 -11 11 -8 L14 -8 L13 -5 L10 -4 L10 0 L7 0 L7 -3 L-6 -3 L-6 0 L-9 0 Z" fill="${Pt}"/>`;
  const mammothPaint = `<path d="M-13 0 L-13 -8 C-13 -14 -4 -16 2 -13 C6 -15 11 -13 12 -9 C14 -6 14 -1 16 1 L13 1 C12 -2 11 -4 10 -5 L9 0 L6 0 L6 -4 L-6 -4 L-6 0 L-9 0 L-9 -3 Z" fill="${Pt}"/><path d="M11 -6 C14 -4 14 0 11 1" fill="none" stroke="${P2}" stroke-width="1.2"/>`;
  const hand = (c) => `<path d="M-3 0 L-3 -5 L-4.5 -10 L-3.2 -10.4 L-1.8 -6 L-1.4 -12 L0 -12 L0.4 -6.4 L1.4 -12 L2.8 -11.6 L2.2 -6 L3.6 -10.6 L4.8 -10 L3.6 -4 L3 0 Z" fill="${c}" opacity="0.85"/>`;
  const deerPaint = `<path d="M-10 0 L-9 -6 L4 -7 L8 -11 L10 -10 L7 -5 L6 0 L4 0 L4 -4 L-6 -4 L-7 0 Z" fill="${Pt}"/><path d="M8 -11 L6 -16 M8 -11 L11 -15 M7 -14 L4 -16" stroke="${Pt}" stroke-width="1"/>`;
  // Kratzspuren einer Tatze: 3–4 Furchen, ungleich lang und versetzt, leicht gebogen, an den Enden spitz, mit hellem Rand
  // (frisch aufgerissener Fels); jede Gruppe anders (Zufall der Karte)
  const scratch = (s = 1, c = v.top) => {
    const n = r() < 0.6 ? 4 : 3, tilt = (r() - 0.5) * 0.5;
    let g = '';
    for (let k = 0; k < n; k++) {
      const x = (k - (n - 1) / 2) * (4.2 + r() * 1.6) + (r() - 0.5) * 1.2, top = -9 - r() * 5 + Math.abs(k - (n - 1) / 2) * 2, len = 14 + r() * 8 - Math.abs(k - (n - 1) / 2) * 3;
      const x0 = x + tilt * top, y0 = top, x1 = x + tilt * (top + len) + (r() - 0.5) * 2.5, y1 = top + len, mx = (x0 + x1) / 2 + (r() - 0.5) * 2.4, my = (y0 + y1) / 2, w = 0.9 + r() * 0.7;
      g += `<path d="M${f(x0)} ${f(y0)} Q${f(mx + w)} ${f(my)} ${f(x1)} ${f(y1)} Q${f(mx - w)} ${f(my)} ${f(x0)} ${f(y0)} Z" fill="${c}" opacity="0.85"/>`
        + `<path d="M${f(x0 + 0.9)} ${f(y0 + 2)} Q${f(mx + w + 0.9)} ${f(my)} ${f(x1 + 0.6)} ${f(y1 - 2)}" fill="none" stroke="${v.drip}" stroke-width="0.6" stroke-linecap="round" opacity="0.6"/>`;
    }
    return `<g transform="scale(${s})">${g}</g>`;
  };
  // Malerei an der Rückwand der Schlafkammer (Flächen mit Boden davor, über der Mitte der Kammer)
  const sc = ROOMS.sleep[0];
  const back = tall.filter((b) => b.sw && Math.abs(b.A[0] - sc.x) < 260 && b.A[1] < sc.y).sort((a, b) => a.A[0] - b.A[0]);
  const painted = new Set();
  // Merkspiel (Andre): Vorlage an der Felswand draußen neben dem Höhlenmund (Bild setzt die Szene je Durchlauf, prop-paintwall)
  const tmpl = tall.filter((b) => b.sw && b.out && b.A[0] > -1200).sort((a, b) => b.A[0] - a.A[0])[0];
  if (tmpl) painted.add(tmpl);
  if (back.length >= 5) {
    const m = Math.floor(back.length / 2), pick = [back[m - 2], back[m - 1], back[m], back[m + 1], back[Math.max(0, m - 4)]];
    pick[0].deco += onFace(pick[0], 'sw', 16, 40, `<g transform="scale(1.1)">${mammothPaint}</g>`);
    pick[1].deco += onFace(pick[1], 'sw', 16, 42, `<g transform="scale(1.15)">${bearPaint}</g>`);
    pick[2].deco += onFace(pick[2], 'sw', 10, 34, hand(Pt)) + onFace(pick[2], 'sw', 22, 40, hand(P2));
    pick[3].deco += onFace(pick[3], 'sw', 16, 36, deerPaint);
    pick[4].deco += onFace(pick[4], 'sw', 14, 38, hand(Pt));
    for (const b of pick) painted.add(b);
  }
  // Kratzspuren: riesig am Höhlenmund, kleiner an der Wand bei der Mulde
  for (const b of tall.filter((q) => q.sw && q.A[0] > -1040 && q.A[0] < -840)) { b.deco += onFace(b, 'sw', 14, 36, scratch(1.9, '#1C1A18')); painted.add(b); }
  for (const b of tall.filter((q) => q.sw && !painted.has(q) && q.A[0] > den.x + 40 && q.A[0] < den.x + 200).slice(0, 2)) { b.deco += onFace(b, 'sw', 14, 30, scratch()); painted.add(b); }
  // Tropfsteine oben an den Kanten, Wurzeln (C2)
  for (const b of tall) {
    if (painted.has(b)) continue;
    const k = r();
    if (k < 0.4 && b.sw) { let s = ''; for (const x of [7, 17, 25]) { const l = 4 + r() * 9; s += `<path d="M${x - 3} 0 L${x + 3} 0 L${x} ${f(l)} Z" fill="${v.drip}"/>`; } b.deco += onFace(b, 'sw', 0, b.h, s); }
    else if (k > 0.5 && b.sw) { let s = ''; for (const x of [4, 14, 24]) { if (r() < 0.35) continue; const l = 18 + r() * 26, bb = (r() - 0.5) * 8;
      s += `<path d="M${x} 0 C${f(x + bb)} ${f(l * 0.4)} ${f(x - bb)} ${f(l * 0.7)} ${f(x + bb * 0.5)} ${f(l)}" fill="none" stroke="${v.roots}" stroke-width="2.4" stroke-linecap="round"/><path d="M${f(x + bb * 0.6)} ${f(l * 0.5)} l5 7" stroke="${v.roots}" stroke-width="1.3" stroke-linecap="round"/>`; }
      b.deco += onFace(b, 'sw', 0, b.h, s); }
  }
  for (const b of blocks) {
    const { A, B, C: Cc, D, h } = b;
    let s = poly([D, Cc, up(Cc, h), up(D, h)], v.side) + poly([Cc, B, up(B, h), up(Cc, h)], v.sideD);
    s += poly([D, [(D[0] + Cc[0]) / 2, (D[1] + Cc[1]) / 2 - h * 0.45], up(D, h)], v.sideD, ' opacity="0.45"') + poly([B, [(B[0] + Cc[0]) / 2, (B[1] + Cc[1]) / 2 - h * 0.6], up(B, h)], v.top, ' opacity="0.25"');
    s += poly([up(A, h), up(B, h), up(Cc, h), up(D, h)], v.top, ` stroke="${v.top}" stroke-width="0.8"`);
    // draußen: Schnee auf den Felsen, an den Kanten etwas herunter
    if (b.out) s += poly([up(A, h), up(B, h), up(Cc, h), up(D, h)], SNOW[1], ` stroke="${SNOW[1]}" stroke-width="0.8"`)
      + poly([up(D, h), up(Cc, h), [Cc[0], Cc[1] - h + 6 + r() * 4], [D[0], D[1] - h + 4 + r() * 5]], SNOW[0]) + poly([up(Cc, h), up(B, h), [B[0], B[1] - h + 3 + r() * 4], [Cc[0], Cc[1] - h + 5]], SNOW[1]);
    b.svg = s + b.deco;
    grow(A[0] - 32, A[1] - h, A[0] + 32, A[1] + 32);
  }
  // Streifen: Blöcke einer Diagonale (gleiche Tiefe) nebeneinander, hoch und niedrig getrennt, höchstens 10 je Bild
  const byRow = new Map();
  for (const b of blocks) { const key = `${b.tx + b.ty}|${b.low ? 1 : 0}`; if (!byRow.has(key)) byRow.set(key, []); byRow.get(key).push(b); }
  for (const list of byRow.values()) {
    list.sort((a, b) => a.tx - b.tx);
    let run = [];
    const flush = () => {
      if (!run.length) return;
      const w = run[0].tx + run[0].ty, hm = Math.max(...run.map((q) => q.h)), x0 = Math.min(...run.map((q) => q.A[0])) - 34, x1 = Math.max(...run.map((q) => q.A[0])) + 34;
      const y0 = w * 16 - hm - 4, y1 = w * 16 + 34;
      walls.push({ svg: run.map((q) => q.svg).join(''), box: [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)], depth: w * 16 + 16 + (run[0].low ? 4 : -6) });
      run = [];
    };
    for (const b of list) { if (run.length && (b.tx !== run[run.length - 1].tx + 1 || run.length >= 10)) flush(); run.push(b); }
    flush();
  }

  // ---- Geröllwände (plugs): Kacheln quer über den Gang, eigene Bilder; die Szene sperrt zwei davon ----
  const plugs = {};
  for (const [id, [a, b2]] of Object.entries(PLUGS)) {
    const c = { x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2 }, dx = b2.x - a.x, dy = (b2.y - a.y) * 2, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    const tiles = [];
    for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
      if (!at(tx, ty)) continue;
      const p = iso(tx, ty), qx = p.x - c.x, qy = (p.y - c.y) * 2, along = qx * ux + qy * uy, across = -qx * uy + qy * ux;
      // nur Kacheln, die zu diesem Gang gehören (am Ende laufen die Gänge zusammen)
      const dTo = (k) => Math.min(...PATHS[k][0].slice(1).map((q, i) => segD(p, PATHS[k][0][i], q)));
      if (Math.abs(along) < 22 && Math.abs(across) < 110 && Object.keys(PLUGS).every((k) => k === id || dTo(id) <= dTo(k))) tiles.push([tx, ty]);
    }
    const rows = new Map();
    for (const [tx, ty] of tiles) {
      // unauffällig (Andre): sieht aus wie gewöhnlicher Fels der Wand (gleiche Farben, dunkle Oberseite), nur ein, zwei
      // dunkle Steinchen davor
      const h = 26 + r() * 10, [x, y] = corner(tx, ty), A = [x, y], B = [x + 32, y + 16], Cc = [x, y + 32], D = [x - 32, y + 16];
      let s = poly([D, Cc, up(Cc, h), up(D, h)], v.side) + poly([Cc, B, up(B, h), up(Cc, h)], v.sideD)
        + poly([D, [(D[0] + Cc[0]) / 2, (D[1] + Cc[1]) / 2 - h * 0.45], up(D, h)], v.sideD, ' opacity="0.45"')
        + poly([up(A, h), up(B, h), up(Cc, h), up(D, h)], v.top, ` stroke="${v.top}" stroke-width="0.8"`);
      if (r() < 0.6) { const bx = x + (r() - 0.5) * 30, by = y + 28 + r() * 4, s2 = 3 + r() * 2.5;
        s += poly([[bx - s2, by], [bx - s2 * 0.3, by - s2], [bx + s2, by - s2 * 0.4], [bx + s2 * 0.8, by + 1]], v.sideD); }
      const w = tx + ty;
      if (!rows.has(w)) rows.set(w, { svg: '', x0: 1e9, x1: -1e9, hm: 0 });
      const R = rows.get(w); R.svg += s; R.x0 = Math.min(R.x0, x - 46); R.x1 = Math.max(R.x1, x + 46); R.hm = Math.max(R.hm, h + 12);
    }
    plugs[id] = { tiles, walls: [...rows.entries()].map(([w, R]) => ({ svg: R.svg, box: [Math.floor(R.x0), Math.floor(w * 16 - R.hm - 6), Math.ceil(R.x1), Math.ceil(w * 16 + 46)], depth: w * 16 + 20 })) };
  }

  // ---- Objekte: Stalagmiten, Knochen, Schneewehen ----
  const used = [];
  const free = (p, d) => used.every((q) => gd(p.x, p.y, q.x, q.y) > d + q.d);
  const clearOf = (p, d) => floorAtXY(p.x - d, p.y) && floorAtXY(p.x + d, p.y) && floorAtXY(p.x, p.y - d / 2) && floorAtXY(p.x, p.y + d / 2);
  const put = (kind, p, extra = {}) => { props.push({ kind, x: Math.round(p.x), y: Math.round(p.y), ...extra }); used.push({ x: p.x, y: p.y, d: extra.d || 20 }); };
  // Wege der Phasen frei halten (Mittellinien der Gänge, Plätze in den Räumen)
  const keep = [];
  for (const [pts] of Object.values(PATHS)) for (let i = 1; i < pts.length; i++) for (let t = 0; t <= 1; t += 0.1) keep.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t });
  const onWay = (p, d) => keep.some((q) => gd(p.x, p.y, q.x, q.y) < d);
  // Merkspiel: Steine am Gangeingang, ein Stück in den Gang hinein und an seine obere Wand gerückt (der Weg bleibt frei)
  const stoneAt = (id) => {
    const [a, b2] = PATHS[id][0], dx = b2.x - a.x, dy = (b2.y - a.y) * 2, l = Math.hypot(dx, dy);
    let nx = -dy / l, ny = dx / l; if (ny > 0) { nx = -nx; ny = -ny; }   // senkrecht zum Gang (Boden), nach oben
    for (const off of [30, 24, 18, 10]) { const p = { x: a.x + dx * 0.35 + nx * off, y: a.y + (dy * 0.35 + ny * off) / 2 }; if (clearOf(p, 12)) return { x: Math.round(p.x), y: Math.round(p.y) }; }
    return { x: Math.round(a.x + dx * 0.35), y: Math.round(a.y + dy * 0.35 / 2) };
  };
  const stones = Object.fromEntries(['up', 'right', 'down'].map((id) => [id, stoneAt(id)]));
  for (const q of Object.values(stones)) used.push({ x: q.x, y: q.y, d: 24 });
  used.push({ x: den.x, y: den.y, d: 150 });
  used.push({ x: ROOMS.niche[0].x, y: ROOMS.niche[0].y, d: 60 });   // alte Feuerstelle (src/caveBear.js zeichnet sie)
  for (const [c] of [ROOMS.out]) used.push({ x: c.x - 40, y: c.y - 50, d: 150 });   // Aufzug
  for (const [p, s] of [[P(-700, -70), 1], [P(-430, 90), 0.8], [P(-620, 120), 0.6], [P(250, -70), 0.7], [P(1280, -110), 1], [P(1650, 90), 0.8], [P(1340, 120), 0.65], [P(1700, -60), 0.9], [P(-300, -250), 0.6], [P(-450, 280), 0.6]]) {
    if (!clearOf(p, 20) || !free(p, 16)) continue;
    put('stalagmite', p, { frame: s > 0.75 ? 0 : 1, flip: r() < 0.5, d: 18 * s });
  }
  for (let n = 0; n < 6; n++) { const p = randFloor((q) => q.x > -850 && clearOf(q, 14) && free(q, 16) && !onWay(q, 50)); if (p) put('stalagmite', p, { frame: 1, scale: +(0.7 + r() * 0.3).toFixed(2), flip: r() < 0.5, d: 14 }); }
  // Knochen: alte Bärenknochen bei der Mulde und in der Nische (um die Feuerstelle), einzelne in den Gängen
  for (const [p, fr] of [[P(1380, 70), 0], [P(1410, 80), 1], [P(1630, 30), 2], [P(300, -165), 1], [P(370, -205), 2], [P(-480, -60), 1], [P(600, 30), 2]]) {
    if (!floorAtXY(p.x, p.y)) continue;
    put('cavebone', p, { frame: fr, flip: r() < 0.5, d: 6 });
  }
  // Schneewehen draußen und im Höhlenmund
  for (const [p, s] of [[P(-1080, -40), 1.1], [P(-1010, 70), 0.9], [P(-1420, 110), 1.2], [P(-1180, 190), 0.8], [P(-1440, -120), 0.9]]) if (floorAtXY(p.x, p.y)) put('cavedrift', p, { scale: s, flip: r() < 0.5, d: 10 });

  // ---- Aufzug und Plätze ----
  const lift = P(-1300, -20);
  const pathOf = (k) => PATHS[k][0].map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }));
  const R = (k) => ({ x: Math.round(ROOMS[k][0].x), y: Math.round(ROOMS[k][0].y) });
  const spots = {
    cave: {
      mouth: P(-900, 8),
      rooms: { entry: R('entry'), gangs: P(360, -40), hall: R('hall'), sleep: R('sleep') },
      pillar: { x: Math.round(PILLAR[0].x), y: Math.round(PILLAR[0].y), r: PILLAR[1] },
      // Gabelung in Raum 1: drei Gänge nach rechts; ok = der richtige (das Brummen hallt aus ihm)
      fork: P(-360, 0),
      // ok: der offene Gang (setzt die Szene je Durchlauf, hier nur die Vorgabe); plug: Mitte seiner Geröllwand
      // Merkspiel: Malerei draußen (Fußpunkt = linke untere Ecke der Wandfläche, Tiefe des Wandstreifens) und je Gang ein
      // bemalter Stein am Eingang (stone); nur der Stein am offenen Gang zeigt dasselbe Zeichen wie die Vorlage
      paintWall: tmpl ? { x: tmpl.D[0], y: tmpl.D[1], d: (tmpl.tx + tmpl.ty) * 16 + 16 - 6 + 1 } : null,
      branches: ['up', 'right', 'down'].map((id) => ({ id, path: pathOf(id), ok: id === 'right', stone: stones[id], plug: { x: (PLUGS[id][0].x + PLUGS[id][1].x) / 2, y: (PLUGS[id][0].y + PLUGS[id][1].y) / 2 } })),
      gangs: pathOf('gangs'),
      cubRoom: R('cub'), cubPath: pathOf('toCub'),
      niche: R('niche'),
      nooks: NOOKS.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })),
      // alte Feuerstelle der Höhlenmenschen in der Nische mit den Knochen: dort zündet Ivy die Fackel an (Bauschritt C)
      hearth: R('niche'),
      den,
      // so kommt die Bärin an: von links aus dem Sturm (außerhalb des Bilds), über die Flanke in den Höhlenmund, durch Raum 1 in den richtigen Gang
      // (danach durch den offenen Gang: branches[…].path)
      arrive: [P(-1480, 120), P(-1250, 110), P(-1000, 24), P(-760, 0), P(-560, 0), P(-360, 0)],
      // Ivy nach dem Schnitt (Abblenden) am Anfang der Räume 2 und 3
      start: { gangs: P(60, -10), sleep: P(1190, 0) },
      // Dunkelheit nach x: draußen hell, im Eingang Dämmerlicht, ab den Gängen dunkel
      light: [[-1000, 0], [-860, 0.45], [-650, 0.74], [-440, 0.88], [-300, 0.95]],
    },
  };
  const round = (o) => (Array.isArray(o) ? o.map(round) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, q]) => [k, typeof q === 'number' ? Math.round(q) : round(q)])) : o);
  const bounds = { x: Math.floor(minX - 260), y: Math.floor(minY - 240), w: 0, h: 0 };
  bounds.w = Math.ceil(maxX + 260) - bounds.x; bounds.h = Math.ceil(maxY + 240) - bounds.y;
  return {
    N, land, plugs, height: null, lava: null, scree: null, tall: null, patches: [], tallColor: 'green', E: 16, highTiles: [], rampTiles: [], pieces, props, walls,
    lift: { x: Math.round(lift.x), y: Math.round(lift.y) }, spots: round(spots), bounds, snow, cave: 1,
    palette: { tops: v.floor, cliffL: v.side, cliffR: v.sideD, shallow: v.dark, deep: v.dark },
  };
}

// ---- Objekte der Höhle (Bögen in tools/build-art.cjs) ----
const CELLS = {
  stalagmite: { CW: 40, CH: 56, FX: 20, FY: 48 },
  cavebone: { CW: 36, CH: 20, FX: 18, FY: 12 },
  cavedrift: { CW: 76, CH: 24, FX: 38, FY: 20 },
  paintstone: { CW: 64, CH: 76, FX: 30, FY: 70 },
  paintwall: { CW: 64, CH: 80, FX: 6, FY: 64 },
};
function stalagmite(p, i) {
  const s = i ? 0.65 : 1;
  return `<ellipse cx="0" cy="0" rx="${f(10 * s)}" ry="${f(4 * s)}" fill="${v.dripD}" opacity="0.6"/><path d="M${f(-9 * s)} 0 L${f(-4 * s)} ${f(-22 * s)} L${f(2 * s)} ${f(-30 * s)} L${f(9 * s)} 0 Z" fill="${v.drip}"/><path d="M${f(2 * s)} ${f(-30 * s)} L${f(9 * s)} 0 L${f(1 * s)} 0 Z" fill="${v.dripD}"/>`
    + (i ? '' : `<path d="M${f(10 * s)} 0 L${f(13 * s)} ${f(-12 * s)} L${f(17 * s)} 0 Z" fill="${v.drip}"/><path d="M${f(13 * s)} ${f(-12 * s)} L${f(17 * s)} 0 L${f(13 * s)} 0 Z" fill="${v.dripD}"/>`);
}
function cavebone(p, i) {
  if (i === 0) return `<path d="M-10 0 C-10 -7 -4 -10 2 -9 C7 -8 10 -5 10 -1 L6 1 L-6 1 Z" fill="#E9E1CE"/><circle cx="-2" cy="-4" r="1.8" fill="#4A4038"/><path d="M-10 0 L-13 1 L-12 3 L-6 2 Z" fill="#DCD2BC"/>`;
  const a = i === 1 ? -20 : 25;
  return `<g transform="rotate(${a})"><rect x="-9" y="-1.4" width="18" height="2.8" rx="1.4" fill="#E9E1CE"/>${[[-9, -1.4], [-9, 1.4], [9, -1.4], [9, 1.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#E9E1CE"/>`).join('')}</g>`;
}
// Merkspiel-Malerei: immer derselbe Bär, darüber ein Zeichen (0 drei Punkte, 1 zwei Punkte, 2 Ring, 3 Zickzack;
// keine Striche, die sähen aus wie die Kratzspuren am Höhlenmund)
const PAINTS = 4;
function paintArt(i) {
  const c = v.paint;
  // Bär von der Seite: Buckel, Kopf mit Ohr nach rechts, vier Beine
  const bear = `<path d="M-15 0 L-14 -7 C-14 -11 -10 -13 -5 -13 C-1 -15 4 -14 7 -11 L9 -13 L11 -11 C13 -11 15 -9 17 -7 L16 -5 L12 -5 L11 0 L8 0 L8 -4 L0 -5 L-1 0 L-4 0 L-5 -4 L-9 -4 L-10 0 Z" fill="${c}"/>`;
  const Y = -21;
  const sign = i === 0 ? [-6, 0, 6].map((x) => `<circle cx="${x}" cy="${Y}" r="2.2" fill="${c}"/>`).join('')
    : i === 1 ? [-3.5, 3.5].map((x) => `<circle cx="${x}" cy="${Y}" r="2.2" fill="${c}"/>`).join('')
    : i === 2 ? `<circle cx="0" cy="${Y}" r="3.8" fill="none" stroke="${c}" stroke-width="1.9"/>`
    : `<path d="M-8 ${Y + 1.5} L-4 ${Y - 2.5} L0 ${Y + 1.5} L4 ${Y - 2.5} L8 ${Y + 1.5}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return bear + sign;
}
// bemalter Stein (Platte, Malerei vorn), Fußpunkt unten in der Mitte
function paintstone(p, i) {
  return `<ellipse cx="0" cy="0" rx="26" ry="7" fill="${v.dripD}" opacity="0.55"/>`
    + `<path d="M-23 0 L-25 -36 L-15 -60 L12 -64 L22 -46 L21 0 Z" fill="${v.side}"/><path d="M21 0 L22 -46 L28 -41 L28 -2 Z" fill="${v.sideD}"/>`
    + `<path d="M-25 -36 L-15 -60 L-7 -58 L-16 -32 Z" fill="${v.sideD}" opacity="0.35"/><path d="M-15 -60 L12 -64 L22 -46 L28 -41 L16 -62 Z" fill="${v.top}" opacity="0.5"/>`
    + `<g transform="translate(-2 -12) scale(1.35)">${paintArt(i)}</g>`;
}
// dasselbe Bild an der Felswand draußen (schräg auf der Wandfläche, Fußpunkt = linke untere Ecke der Fläche)
function paintwall(p, i) { return `<g transform="matrix(1 0.5 0 1 0 0)"><g transform="translate(16 -24) scale(1.5)">${paintArt(i)}</g></g>`; }

function cavedrift() {
  return `<path d="M-34 0 C-22 -13 12 -15 34 0 Z" fill="${SNOW[0]}"/><path d="M-4 -11 C11 -11 25 -5 34 0 L11 0 Z" fill="${SNOW[1]}"/>`;
}

module.exports = build();
module.exports.make = build;
module.exports.SEEDS = [1];
module.exports.CELLS = CELLS;
module.exports.stalagmite = stalagmite;
module.exports.cavebone = cavebone;
module.exports.cavedrift = cavedrift;
module.exports.paintstone = paintstone;
module.exports.paintwall = paintwall;
module.exports.PAINTS = PAINTS;
