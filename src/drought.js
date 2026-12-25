// Dürre-Stufen in Australien (plan.md 6f.0): 0 Trocken, 1 Dürre, 2 Glut. Je tiefer die Lichtung im Durchlauf, desto trockener;
// die Karte an der Reling zeigt die Stufe (card.dry), so wird sie zur kleinen Wahl. Der Boden ist fertig gebacken: Was
// austrocknet, legt sich zur Laufzeit als rissiger Schlamm über das Wasser (auf Bodenhöhe, Land, knirscht wie die Kruste).
// Je Kartentyp anders:
//   outback     das Wasserloch schrumpft Ring um Ring
//   billabong   der Altarm zerfällt in Teile (Stufe 1: eine Lücke, Stufe 2: zwei)
//   savanna     die kleinsten Pfützen trocknen ganz aus (je Stufe eine, mindestens 2 bleiben), bei Glut schrumpfen die übrigen
//   gorge       das große Becken schrumpft, bei Glut ist das kleinste Becken weg
//   rainforest  keine Dürre
// ?dry=0/1/2 erzwingt eine Stufe (auch auf den Testkarten, die sonst Stufe 0 haben).
import { exp } from './expedition.js';

export const NO_DROUGHT = new Set(['rainforest']);

// Stufe einer Karte an der Reling: Lichtung 1 trocken, 2–3 Dürre, ab 4 Glut; manchmal (35 %) eine Stufe milder
export function rollDry(map, step) {
  if (NO_DROUGHT.has(map)) return null;
  const base = step < 1 ? 0 : step < 3 ? 1 : 2;
  return Math.max(0, base - (Math.random() < 0.35 ? 1 : 0));
}

// Stufe der laufenden Lichtung
export function dryStage(isl) {
  if (!isl || isl.biome !== 'australia' || NO_DROUGHT.has(isl.type)) return 0;
  const q = new URLSearchParams(location.search).get('dry');
  if (q !== null) return Math.max(0, Math.min(2, +q || 0));
  return exp.card && exp.card.dry != null ? exp.card.dry : 0;
}

const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const iso = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
const key = (tx, ty) => tx * 1000 + ty;
const MIN_KEEP = 6, KEEP_FRAC = 0.3;   // ein Ring trocknet nur, wenn danach noch so viel Wasser bleibt (Platz für Tiere im Wasser)

// Liefert die Karte so, wie sie bei dieser Stufe aussieht: eine Kopie mit neuem land, pond, scree und spots (die gebackenen
// Kartendaten bleiben unverändert) und dried: die ausgetrockneten Kacheln fürs Bild
export function applyDrought(isl, stage) {
  if (!stage || !isl.pond || !isl.pond.length) return { isl, dried: [] };
  const N = isl.N, wet = new Set(isl.pond.map(([a, b]) => key(a, b)));
  const isWet = (tx, ty) => wet.has(key(tx, ty));
  // zusammenhängende Wasserflächen
  const comps = [], seen = new Set();
  for (const [a, b] of isl.pond) {
    if (seen.has(key(a, b))) continue;
    const c = [], q = [[a, b]];
    seen.add(key(a, b));
    while (q.length) {
      const [x, y] = q.pop(); c.push([x, y]);
      for (const [dx, dy] of N4) { const k = key(x + dx, y + dy); if (wet.has(k) && !seen.has(k)) { seen.add(k); q.push([x + dx, y + dy]); } }
    }
    comps.push(c);
  }
  comps.sort((p, q) => p.length - q.length);   // kleinste zuerst
  const dry = new Set();
  const dropComp = (c) => { for (const [x, y] of c) dry.add(key(x, y)); };
  // Ring um Ring von außen (Tiefe = Abstand zum Ufer), solange genug Wasser bleibt
  const shrink = (c, rings) => {
    const depth = new Map(), q = [];
    for (const [x, y] of c) if (N8.some(([dx, dy]) => !isWet(x + dx, y + dy))) { depth.set(key(x, y), 1); q.push([x, y]); }
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i], d = depth.get(key(x, y));
      for (const [dx, dy] of N8) { const k = key(x + dx, y + dy); if (wet.has(k) && !depth.has(k)) { depth.set(k, d + 1); q.push([x + dx, y + dy]); } }
    }
    let left = c.length;
    for (let r = 1; r <= rings; r++) {
      const ring = c.filter(([x, y]) => depth.get(key(x, y)) === r);
      if (left - ring.length < Math.max(MIN_KEEP, c.length * KEEP_FRAC)) break;
      for (const [x, y] of ring) dry.add(key(x, y));
      left -= ring.length;
    }
  };
  const type = isl.type;
  if (type === 'savanna') {
    const gone = Math.min(stage, Math.max(0, comps.length - 2));
    comps.slice(0, gone).forEach(dropComp);
    if (stage >= 2) comps.slice(gone).forEach((c) => shrink(c, 1));
  } else if (type === 'gorge') {
    if (stage >= 2 && comps.length > 2) dropComp(comps[0]);
    shrink(comps[comps.length - 1], stage);
  } else if (type === 'billabong') {
    // Lücken quer durch den Bogen: Kacheln, die von zwei Abschnitten gleich weit weg sind (Mittelsenkrechte), 2 Kacheln breit
    const w = isl.spots.waters || [];
    const pairs = stage >= 2 ? [[1, 2], [0, 1]] : [[1, 2]];
    for (const [i, j] of pairs) {
      if (!w[i] || !w[j]) continue;
      const big = comps[comps.length - 1];
      const d = (t, p) => { const c = iso(t[0], t[1]); return Math.hypot(c.x - p.x, (c.y - p.y) * 2); };
      const cand = big.map((t) => ({ t, e: Math.abs(d(t, w[i]) - d(t, w[j])), s: d(t, w[i]) + d(t, w[j]) }))
        .filter((o) => o.e < 64).sort((p, q) => p.s - q.s);
      // nur die Kacheln am Bogen nahe der Verbindung (nicht den gegenüberliegenden Teil)
      const s0 = cand.length ? cand[0].s : 0;
      for (const o of cand) if (o.s < s0 + 140) dry.add(key(o.t[0], o.t[1]));
    }
  } else {
    for (const c of comps) shrink(c, stage);
  }
  if (!dry.size) return { isl, dried: [] };

  const pond = isl.pond.filter(([a, b]) => !dry.has(key(a, b)));
  const stillWet = new Set(pond.map(([a, b]) => key(a, b)));
  const land = isl.land.slice(), scree = isl.scree ? isl.scree.slice() : new Array(N * N).fill(0);
  const dried = [];
  for (const k of dry) {
    const tx = Math.floor(k / 1000), ty = k % 1000;
    if (tx < 0 || ty < 0 || tx >= N || ty >= N) continue;
    land[tx * N + ty] = 1;
    scree[tx * N + ty] = 3;   // Kruste: knirscht
    // Uferwände zum übrigen Wasser (nach vorn sichtbar: +x und +y)
    dried.push({ tx, ty, fx: stillWet.has(key(tx + 1, ty)), fy: stillWet.has(key(tx, ty + 1)) });
  }
  // Wasserplätze, die jetzt trocken liegen, fallen weg (Savanne, Schlucht); spots.water bleibt immer an echtem Wasser
  const wetAt = (p) => { const a = (p.y - 16) / 16, b = p.x / 32; return stillWet.has(key(Math.round((a + b) / 2), Math.round((a - b) / 2))); };
  const sp = { ...isl.spots };
  if (sp.waters) {
    const keepI = sp.waters.map((p, i) => (wetAt(p) ? i : -1)).filter((i) => i >= 0);
    if (keepI.length) {
      if (sp.pools) sp.pools = keepI.map((i) => sp.pools[i]);
      sp.waters = keepI.map((i) => isl.spots.waters[i]);
    }
  }
  if (sp.water && !wetAt(sp.water)) sp.water = (sp.waters && sp.waters.find(wetAt)) || sp.water;
  // Graben geht auch im ausgetrockneten Bett, aber nicht direkt am Wasser (wie sonst auch)
  if (sp.dig) {
    const extra = dried.filter(({ tx, ty }) => !N8.some(([dx, dy]) => stillWet.has(key(tx + dx, ty + dy)))).map(({ tx, ty }) => key(tx, ty));
    sp.dig = { ...sp.dig, tiles: [...sp.dig.tiles, ...extra] };
  }
  return { isl: { ...isl, land, pond, scree, spots: sp, dry: stage }, dried };
}

// Bild der ausgetrockneten Kacheln: rissiger Schlamm auf Bodenhöhe, zum übrigen Wasser eine Uferwand
export function drawDried(scene, dried, pal) {
  if (!dried.length) return null;
  const P = pal || { mud: '#86533A', dry: '#BE8F68', cliffL: '#6A3A26', cliffR: '#56301F' };
  const hex = (h) => parseInt(h.slice(1), 16);
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); let o = 0; for (const s of [16, 8, 0]) o |= Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k) << s; return o; };
  const top = [mix(P.mud, P.dry, 0.55), mix(P.mud, P.dry, 0.62)], crack = mix(P.mud, '#000000', 0.15), lip = mix(P.mud, P.dry, 0.35);
  const g = scene.add.graphics().setDepth(-1e5 + 1);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const d of dried) {
    const c = iso(d.tx, d.ty);
    if (d.fx) g.fillStyle(hex(P.cliffR), 1).fillPoints([{ x: c.x + 32, y: c.y }, { x: c.x, y: c.y + 16 }, { x: c.x, y: c.y + 26 }, { x: c.x + 32, y: c.y + 10 }], true);
    if (d.fy) g.fillStyle(hex(P.cliffL), 1).fillPoints([{ x: c.x, y: c.y + 16 }, { x: c.x - 32, y: c.y }, { x: c.x - 32, y: c.y + 10 }, { x: c.x, y: c.y + 26 }], true);
    // etwas größer als die Kachel: deckt die alten Uferwände der Nachbarn und die Fugen ab
    g.fillStyle(top[(d.tx + d.ty) & 1], 1).fillPoints([{ x: c.x, y: c.y - 16.6 }, { x: c.x + 33.2, y: c.y }, { x: c.x, y: c.y + 16.6 }, { x: c.x - 33.2, y: c.y }], true);
  }
  // Risse: ein Netz aus Schollen über alle trockenen Kacheln (je Kachel ein paar Kanten, die an den Ecken aneinanderstoßen)
  g.lineStyle(1.3, crack, 0.75);
  for (const d of dried) {
    const c = iso(d.tx, d.ty), j = () => (rnd() - 0.5) * 6;
    const m = { x: c.x + j(), y: c.y + j() * 0.5 };
    const pts = [[c.x, c.y - 16], [c.x + 32, c.y], [c.x, c.y + 16], [c.x - 32, c.y]].map(([x, y], i) => {
      const n = [[c.x + 16, c.y - 8], [c.x + 16, c.y + 8], [c.x - 16, c.y + 8], [c.x - 16, c.y - 8]][i];
      return { x: n[0] + j(), y: n[1] + j() * 0.5 };
    });
    g.beginPath();
    for (const p of pts) { g.moveTo(m.x, m.y); g.lineTo(p.x, p.y); }
    g.moveTo(pts[0].x, pts[0].y); g.lineTo(c.x + 2 + j(), c.y - 16);
    g.moveTo(pts[2].x, pts[2].y); g.lineTo(c.x - 2 + j(), c.y + 16);
    g.strokePath();
  }
  // heller Rand an den Schollen zum Wasser hin (die Kante ist aufgeworfen)
  g.lineStyle(1.5, lip, 0.9);
  for (const d of dried) {
    const c = iso(d.tx, d.ty);
    if (d.fx) g.lineBetween(c.x + 32, c.y, c.x, c.y + 16);
    if (d.fy) g.lineBetween(c.x, c.y + 16, c.x - 32, c.y);
  }
  return g;
}
