// Kartentyp „Tasmanischer Regenwald“ (Australien, plan.md 6f.3; erster Entwurf 23. Dezember 2026, Bilder
// stil-tests/regenwald.cjs): grün und feucht, **keine Dürre**. Ein Bach kommt aus dem Nebel, fließt in Schwüngen durch einen
// kleinen Tümpel und läuft auf der anderen Seite wieder hinaus (Aufbau wie das Schmelzwassertal, maps/valley.cjs), zwei
// Furten aus Steinplatten. Südbuchen und Baumfarne dicht, viele Bodenfarne (knapp ist hier die Sicht, nicht das Wasser;
// dass Farne Tiere verdecken, kommt später), bemooste Felsen und Stämme. Rand: Südbuchen, Baumfarne, Felsen im Nebel.
// Keine Trockenkruste, nichts zum Graben. Heimat vor allem des Beutelwolfs.
// Plätze: spots.water (Tümpel), spots.waters (Tümpel + 2 Stellen im Bach), spots.shade (unter großen Südbuchen),
// spots.dig.tiles (leer).
const { buildIsland, iso } = require('./island.cjs');
const { RAINFOREST } = require('../stil-tests/regenwald.cjs');
const R = RAINFOREST.palette;

// 0–2 Waldboden, 3/4 Moos, 5/6 Uferkies, 7 feuchter Grund am Bach, 8/9 Randgürtel
const TOPS = [R.land[0], R.land[1], R.land[2], R.moss[0], R.moss[2], R.bank[0], R.bank[1], '#4F6E3C', '#56743F', '#4C6A3A'];
const FOG = R.haze;
const SEEDS = [3863, 5303, 7451, 9619];   // 5939 war viel kleiner als die anderen
const c0 = 19.5;
const deg = (d) => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
// Bach: von dieser Seite herein, zu jener hinaus (Kachelrichtungen). Nie im Norden: dort landet die Plattform.
const PAIRS = [[315, 90], [315, 135], [135, 0], [135, 315], [0, 135], [90, 315]];
const POOL_R = 2.6;
const inPool = (cx, cy) => (tx, ty) => Math.hypot((tx - cx) * 0.9, (ty - cy) * 1.15) < POOL_R;

function make(seed) {
  let plan = null;
  return buildIsland({
    N: 40, seed, radius: 16, lobes: 0.5, rampReach: 6,
    palette: { tops: TOPS, cliffL: '#5E6A4C', cliffR: '#4C583E', foam: '#FFFFFF', surf: FOG, shallow: R.water[0], deep: R.deep, tallTop: R.frond[1], leafBase: R.moss[2] },
    grassy: () => false,
    color: ({ nz, ld, rd }, tx, ty) => {
      if ((ld && ld(tx, ty) === 1) || (rd && rd(tx, ty) === 1)) return (tx * 7 + ty * 3) % 5 < 2 ? 6 : 5;   // Kies am Ufer
      if (rd && rd(tx, ty) === 2) return 7;
      if (nz.grass(tx * 1.3, ty * 1.3) > 0.68) return nz.alt(tx * 2, ty) > 0.5 ? 3 : 4;                    // Moosflecken
      const v = nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.7 ? 2 : v > 0.48 ? 1 : 0;
    },
    plateauCenters: () => [],
    // Tümpel zwischen Quelle und Mündung des Bachs, abseits der Kartenmitte
    lagoon: ({ rnd, isLand, cd }) => {
      const p0 = Math.floor(rnd() * PAIRS.length);
      for (let pi = 0; pi < PAIRS.length; pi++) {
        const [as, ae] = PAIRS[(p0 + pi) % PAIRS.length];
        const edgePt = (d) => { const [dx, dy] = deg(d); let t = 4; while (t < 30 && isLand(Math.round(c0 + dx * t), Math.round(c0 + dy * t))) t += 0.5; return [c0 + dx * (t + 5), c0 + dy * (t + 5)]; };
        const S = edgePt(as), E = edgePt(ae);
        const L = Math.hypot(E[0] - S[0], E[1] - S[1]), nx = -(E[1] - S[1]) / L, ny = (E[0] - S[0]) / L;
        for (let n = 0; n < 400; n++) {
          const k = 0.38 + rnd() * 0.24, off = (rnd() - 0.5) * 6;
          const cx = Math.round(S[0] + (E[0] - S[0]) * k + nx * off), cy = Math.round(S[1] + (E[1] - S[1]) * k + ny * off);
          if (cd(cx, cy) < 5 || Math.hypot(cx - c0, cy - c0) < 5.5 || cx + cy < 2 * c0 - 6) continue;
          plan = { S, E, lake: [cx, cy] };
          return [cx, cy, POOL_R + 1, inPool(cx, cy)];
        }
      }
      return null;
    },
    // Bach: Quelle im Nebel → Tümpel → Mündung im Nebel, in Schwüngen, überall schmal. Zwei Furten.
    river: ({ rnd, ld, isLand }) => {
      if (!plan) return null;
      const { S, E, lake } = plan;
      const path = [], wd = [];
      const walk = (from, to, w0, skipLake) => {
        let [x, y] = from;
        const ph = rnd() * 6;
        for (let i = 0; i < 300; i++) {
          const dg = Math.hypot(to[0] - x, to[1] - y);
          if (dg < 0.6) break;
          const inside = ld(Math.round(x), Math.round(y)) === 0;
          if (!(skipLake && inside)) { path.push([x, y]); wd.push(w0); }
          if (!skipLake && inside && dg < POOL_R * 0.9) break;
          const a = Math.atan2(to[1] - y, to[0] - x) + Math.sin(i * 0.18 + ph) * 0.9 * Math.min(1, dg / 6);
          x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5;
        }
      };
      walk(S, lake, 0.95, false);
      const nIn = path.length;
      walk(lake, E, 1.05, true);
      const tiles = new Set();
      path.forEach(([px, py], i) => {
        const w = wd[i], Rr = Math.ceil(w) + 1;
        for (let tx = Math.round(px) - Rr; tx <= Math.round(px) + Rr; tx++) for (let ty = Math.round(py) - Rr; ty <= Math.round(py) + Rr; ty++) {
          if (ld(tx, ty) === 0) continue;
          if (Math.hypot(tx - px, ty - py) <= w) tiles.add(`${tx},${ty}`);
        }
      });
      const inRiver = (tx, ty) => tiles.has(`${tx},${ty}`);
      const crossings = [];
      const L = path.length;
      const fordAt = [Math.floor(nIn * 0.5), nIn + Math.floor((L - nIn) * 0.55)];
      for (const fi0 of fordAt) {
        let done = false;
        for (const dd of [0, 2, -2, 4, -4, 6, -6, 8, -8]) {
          const fi = fi0 + dd;
          if (done || fi < 2 || fi > L - 3) continue;
          const [px, py] = path[fi], [ax, ay] = path[fi + 2], [bx, by] = path[fi - 2];
          const dl = Math.hypot(ax - bx, ay - by) || 1, ux = (ax - bx) / dl, uy = (ay - by) / dl;
          const cr = [];
          for (const key of tiles) {
            const [tx, ty] = key.split(',').map(Number);
            if (Math.abs((tx - px) * ux + (ty - py) * uy) <= 0.72 && Math.hypot(tx - px, ty - py) <= wd[fi] + 1.2) cr.push([tx, ty]);
          }
          const nx = -uy, ny = ux, end = (sg) => {
            let d = 0;
            while (d < 8 && inRiver(Math.round(px + nx * sg * (d + 0.5)), Math.round(py + ny * sg * (d + 0.5)))) d += 0.25;
            return [px + nx * sg * (d + 0.9), py + ny * sg * (d + 0.9)];
          };
          const a = end(-1), b = end(1);
          if (!cr.length || Math.hypot(px - lake[0], py - lake[1]) < POOL_R + 3 || crossings.some((c) => Math.hypot(c.at[0] - px, c.at[1] - py) < 6)) continue;
          if (!isLand(Math.round(a[0]), Math.round(a[1])) || !isLand(Math.round(b[0]), Math.round(b[1]))) continue;
          crossings.push({ kind: 'stones', tiles: cr, a, b, flow: [ux, uy], at: [px, py] });
          done = true;
        }
      }
      for (const c of crossings) for (const [tx, ty] of c.tiles) tiles.delete(`${tx},${ty}`);
      plan.path = path;
      return { tiles: [...tiles].map((s) => s.split(',').map(Number)), source: null, crossings, path, widths: wd, pool: lake, meadow: null };
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 16,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 50 ? 8 : 9,
    },
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, rd, ld, spots, lift, N, isPond, lagoon }) => {
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const dry = (tx, ty) => cd(tx, ty) >= 2 && rd(tx, ty) >= 2 && ld(tx, ty) >= 2;
      const at = (tx, ty) => iso(tx, ty);
      if (lagoon) {
        spots.water = { x: lagoon.x, y: lagoon.y };
        // zwei Stellen im Bach (oberhalb, unterhalb des Tümpels), für Tiere, die am Wasser stehen
        const P = (plan && plan.path) || [], pick = (t) => { const q = P[Math.floor(P.length * t)]; if (!q) return null; const c = at(Math.round(q[0]), Math.round(q[1])); return { x: Math.round(c.x), y: Math.round(c.y) }; };
        spots.waters = [spots.water, pick(0.3), pick(0.75)].filter(Boolean);
      }
      spots.dig = { tiles: [] };
      // Schatten (Känguru, Waran, Beutelwolf suchen Schattenplätze): unter großen Südbuchen
      spots.shade = [];
      for (let m = 0; m < 4000 && spots.shade.length < 3; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && cd(tx, ty) >= 3 && Math.min(rd(tx, ty), ld(tx, ty)) >= 4);
        if (!p || dLift(p) < 260 || !free(p.x, p.y, 90) || spots.shade.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 360)) continue;
        put('beech', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 40);
        const s = { x: Math.round(p.x + 26), y: Math.round(p.y + 24) };
        occupy(s.x, s.y, 46);
        spots.shade.push({ ...s, tree: { x: Math.round(p.x), y: Math.round(p.y) } });
      }
      // Südbuchen in Gruppen, Baumfarne gern am Wasser
      for (let m = 0, k = 0; m < 4000 && k < 14; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && Math.min(rd(tx, ty), ld(tx, ty)) >= 3);
        if (!p || dLift(p) < 170 || !free(p.x, p.y, 74)) continue;
        put('beech', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 42); k++;
      }
      for (let m = 0, k = 0; m < 4000 && k < 14; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && (Math.min(rd(tx, ty), ld(tx, ty)) <= 4 || rnd() < 0.3));
        if (!p || dLift(p) < 150 || !free(p.x, p.y, 54)) continue;
        put('treefern', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); k++;
      }
      // bemooste Felsen und Stämme
      for (let m = 0, k = 0; m < 2000 && k < 7; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty));
        if (!p || dLift(p) < 160 || !free(p.x, p.y, 44)) continue;
        const fr = Math.floor(rnd() * 3); put('mossrock', p, { frame: fr, flip: rnd() < 0.5 }); occupy(p.x, p.y, [20, 28, 34][fr]); k++;
      }
      for (let m = 0, k = 0; m < 2000 && k < 5; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty));
        if (!p || dLift(p) < 140 || !free(p.x, p.y, 40)) continue;
        put('mosslog', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); k++;
      }
      // Bodenfarne: viele, in Gruppen (weich: große Tiere gehen hindurch)
      for (let m = 0, k = 0; m < 4000 && k < 60; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty));
        if (!p || dLift(p) < 110 || !free(p.x, p.y, 22)) continue;
        put('fern', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 12); k++;
      }
      // Binsen am Ufer
      for (let n = 0, k = 0; n < 1200 && k < 14; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && (rd(tx, ty) === 1 || ld(tx, ty) === 1));
        if (p && free(p.x, p.y, 16)) { put('reeds', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      // Randgürtel: Südbuchen, Baumfarne, Felsen; nicht auf dem Bach, der aus dem Nebel kommt
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) {
        const d = od(tx, ty);
        if (d < 1 || d > 4 || isPond(tx, ty)) continue;
        let wet = false;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isPond(tx + a, ty + b)) wet = true;
        if (rnd() > (d <= 2 ? 0.42 : 0.25)) continue;
        const c = at(tx, ty), p = { x: c.x + (rnd() - 0.5) * 40, y: c.y + (rnd() - 0.5) * 20 };
        if (!free(p.x, p.y, 30)) continue;
        const w = rnd();
        if (wet || w < 0.3) put('treefern', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else if (w < 0.7) put('beech', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else if (w < 0.85) put('mossrock', p, { frame: 1 + Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        else put('fern', p, { frame: 2, flip: rnd() < 0.5 });
        occupy(p.x, p.y, 26);
      }
    },
    // Bodenzeichen: Laub und kleine Pilze auf dem Waldboden, Kiesel am Ufer
    decals: ({ rnd, isLand, rd, ld, N }) => {
      const out = [];
      for (let n = 0, k = 0; n < 5000 && k < 320; n++) {
        const tx = 2 + rnd() * (N - 4), ty = 2 + rnd() * (N - 4), rx = Math.round(tx), ry = Math.round(ty);
        if (!isLand(rx, ry) || rd(rx, ry) <= 1 || ld(rx, ry) <= 1) continue;
        const p = iso(tx, ty);
        if (k % 9 === 0) out.push({ svg: `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="2.2" ry="1.3" fill="#E8D8B8"/><rect x="${(p.x - 0.6).toFixed(1)}" y="${p.y.toFixed(1)}" width="1.2" height="2" fill="#D8C8A8"/>`, box: [p.x - 3, p.y - 2, p.x + 3, p.y + 3] });
        else out.push({ svg: `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="2.4" ry="1.2" fill="${['#7A6A3E', '#4C6A38', '#8A7A48'][k % 3]}" opacity="0.8"/>`, box: [p.x - 3, p.y - 2, p.x + 3, p.y + 2] });
        k++;
      }
      for (let n = 0; n < 5000; n++) {
        const tx = rnd() * N, ty = rnd() * N, rx = Math.round(tx), ry = Math.round(ty);
        if (!isLand(rx, ry) || (rd(rx, ry) !== 1 && ld(rx, ry) !== 1) || rnd() < 0.6) continue;
        const p = iso(tx, ty), w = 1.6 + rnd() * 1.8;
        out.push({ svg: `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${w.toFixed(1)}" ry="${(w * 0.6).toFixed(1)}" fill="${rnd() < 0.5 ? '#6E6C60' : '#B4B2A6'}"/>`, box: [p.x - 4, p.y - 3, p.x + 4, p.y + 3] });
      }
      return out;
    },
  });
}
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
module.exports.biome = 'australia';
