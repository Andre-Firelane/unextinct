// Kartentyp „Eukalyptus-Savanne“ (Australien, plan.md 6f.3; Look B, nur Ocker): offenes Grasland mit vielen Eukalypten und
// mehreren kleinen, verstreuten Pfützen statt eines Wasserlochs. Jede Pfütze eckig aus Kacheln (Treppenkante), dunkler
// Schlammring, schmaler Ring mit Trockenrissen (Grabzone/Kruste wie im Outback). Viel niedriges Gras (Büschel, kein hohes
// Gras zum Verstecken), Spinifex, Termitenhügel; Rand aus Bäumen und Büscheln, nur wenige flache Felsen. Bilder wie im
// Outback (Look D gezeichnet), nur der Boden ist ockerfarben.
// Plätze: spots.waters (Mitte jeder Pfütze, die größte zuerst: bei Dürre trocknen die kleinen zuerst aus, plan.md 6f.0),
// spots.water = größte Pfütze, spots.pools (Kacheln je Pfütze, gleiche Reihenfolge), spots.dig.tiles, spots.shade.
const { buildIsland, iso } = require('./island.cjs');
const A = require('../stil-tests/australien.cjs');
const coverOf = require('./cover.cjs');
const B = A.V.B;

// 0–2 Ockerboden, 3/4 Schlamm, 5/6 Trockenrisse, 7/8 grasiger Ocker (um die Pfützen), 9/10 Randgürtel
const TOPS = [B.land[0], B.land[1], B.land[2], B.mud[0], B.mud[1], B.dry[0], B.dry[1], '#B98A48', '#B18342', '#B4823F', '#BC8A46'];
const FOG = B.haze;
const DIG_MAX = 2;                                   // Grabzone und Trockenkruste: 1 Kachel breit um jede Pfütze
const SEEDS = [3319, 6053, 7529, 9187];

function make(seed) {
  let pools = [];                                    // [{ tx, ty, a, b }] Mitte und Halbachsen (Kacheln), größte zuerst

  return buildIsland({
    N: 40, seed, radius: 16, lobes: 0.5, rampReach: 6,   // so groß wie die Inselkarten (Pfützen brauchen Platz)
    palette: { tops: TOPS, cliffL: '#7A5232', cliffR: '#664428', foam: '#FFFFFF', surf: FOG, shallow: B.water[0], deep: B.deep, tallTop: B.spin[0], leafBase: B.spin[1] },
    grassy: () => false,
    color: (ctx, tx, ty) => {
      const d = ctx.ld(tx, ty);
      if (d === 1) return 3 + ((tx + ty) & 1);
      if (d >= 2 && d <= DIG_MAX && ctx.cd(tx, ty) >= 2) return 5 + ((tx + ty) & 1);    // Trockenkruste = Grabzone
      if (d >= 3 && d <= 4) return 7 + ((tx * 3 + ty) % 2);                                // grasiger Ring
      const v = ctx.nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.66 ? 2 : v > 0.45 ? 1 : 0;
    },
    plateauCenters: () => [],
    // Pfützen: 4–5 Rechtecke mit abgeschnittenen Ecken, weit auseinander, nicht an der Plattform; als eine „Lagune“ mit
    // eigener Form (Vereinigung aller Pfützen), damit Ufer, Abstände (ld) und Wasserbild von selbst stimmen
    lagoon: ({ N, rnd, cd }) => {
      const c0 = (N - 1) / 2, want = 4 + (rnd() < 0.5 ? 1 : 0);
      const SIZES = [[3, 2], [2, 2], [2, 1], [1, 1], [2, 1]];   // Halbachsen: 7×5, 5×5, 5×3, 3×3, 5×3 Kacheln
      // erst mit viel Abstand; passen nicht alle (kleine Insel), Abstände schrittweise kleiner
      for (const gap of [8, 6.5, 5]) {
        pools = [];
        for (let n = 0; n < 6000 && pools.length < want; n++) {
          const [a0, b0] = SIZES[pools.length], [a, b] = rnd() < 0.5 ? [a0, b0] : [b0, a0];
          const tx = 5 + Math.floor(rnd() * (N - 10)), ty = 5 + Math.floor(rnd() * (N - 10));
          if (cd(tx, ty) < 3 + Math.max(a, b) + (gap > 7 ? 1 : 0)) continue;
          if (Math.hypot(tx - c0, ty - c0) < 4.5 + Math.max(a, b)) continue;              // Plattform in der Mitte bleibt frei
          if (pools.some((p) => Math.hypot(p.tx - tx, p.ty - ty) < gap + Math.max(a, b, p.a, p.b))) continue;
          pools.push({ tx, ty, a, b });
        }
        if (pools.length >= 4) break;
      }
      const inPool = (p, x, y) => { const u = Math.abs(x - p.tx), v = Math.abs(y - p.ty); return u <= p.a && v <= p.b && !(p.a + p.b >= 3 && u === p.a && v === p.b); };
      return [Math.round(c0), Math.round(c0), N / 2 + 1, (x, y) => pools.some((p) => inPool(p, x, y))];
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 55 ? 9 : 10,
    },
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, ld, spots, lift, N, lagoon, tileOf }) => {
      const at = (tx, ty) => iso(tx, ty);
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      if (lagoon) {
        const water = new Set(lagoon.tiles.map(([x, y]) => x * 1000 + y));
        spots.pools = pools.map((p) => { const t = []; for (let x = p.tx - p.a - 1; x <= p.tx + p.a + 1; x++) for (let y = p.ty - p.b - 1; y <= p.ty + p.b + 1; y++) if (water.has(x * 1000 + y)) t.push(x * 1000 + y); return t; })
          .filter((t) => t.length);
        spots.waters = pools.map((p) => { const c = at(p.tx, p.ty); return { x: Math.round(c.x), y: Math.round(c.y) }; });
        spots.water = spots.waters[0];
      }
      // Grabzone (Handschaufel, src/seeps.js) = Trockenkruste
      spots.dig = { tiles: [] };
      for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) { const d = ld(tx, ty); if (d >= 2 && d <= DIG_MAX && cd(tx, ty) >= 2) spots.dig.tiles.push(tx * 1000 + ty); }
      // Binsen am Schlammring (wenige: kleine Pfützen)
      for (let n = 0, k = 0; n < 1200 && k < 12; n++) {
        const p = randomLand((tx, ty) => ld(tx, ty) === 1);
        if (p && free(p.x, p.y, 16)) { put('reeds', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      // Schattenplätze für das Känguru zuerst (große Eukalypten weit weg vom Wasser)
      spots.shade = [];
      for (let m = 0; m < 4000 && spots.shade.length < 3; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 6 && cd(tx, ty) >= 3);
        if (!p || dLift(p) < 260 || !free(p.x, p.y, 90) || spots.shade.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 380)) continue;
        put('ogum', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 40);
        const s = { x: Math.round(p.x + 24), y: Math.round(p.y + 22) };
        occupy(s.x, s.y, 46);
        spots.shade.push({ ...s, tree: { x: Math.round(p.x), y: Math.round(p.y) } });
      }
      // viele Eukalypten, locker verstreut (Savanne: mehr Bäume als im Outback), ein paar an den Pfützen
      const gum = (pred, n, gap) => {
        for (let m = 0, k = 0; m < 4000 && k < n; m++) {
          const p = randomLand(pred);
          if (!p || dLift(p) < 150 || !free(p.x, p.y, gap)) continue;
          put('ogum', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 40); k++;
        }
      };
      gum((tx, ty) => ld(tx, ty) >= 3 && ld(tx, ty) <= 4 && cd(tx, ty) >= 2, 5, 70);
      gum((tx, ty) => ld(tx, ty) >= 4 && cd(tx, ty) >= 2, 12, 110);
      // ein Boab, Grasbäume, Termitenhügel (Sittich-Nester), Totholz, wenige flache Felsen
      for (let m = 0, k = 0; m < 2000 && k < 1; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 5 && cd(tx, ty) >= 4);
        if (p && dLift(p) > 260 && free(p.x, p.y, 80)) { put('boab', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 50); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 5; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 4 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 140 && free(p.x, p.y, 34)) { put('grasstree', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 6; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 6 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 200 && free(p.x, p.y, 40)) { put('termite', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 26); k++; }
      }
      for (let m = 0, k = 0; m < 1000 && k < 3; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 3 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 140 && free(p.x, p.y, 34)) { put('deadlog', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 3; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 4 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 160 && free(p.x, p.y, 44)) { const fr = Math.floor(rnd() * 2); put('redrock', p, { frame: fr, flip: rnd() < 0.5 }); occupy(p.x, p.y, [20, 28][fr]); k++; }
      }
      // Gras: viele Büschel überall (Savanne), Spinifex dazwischen
      for (let m = 0, k = 0; m < 3000 && k < 70; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 3 && cd(tx, ty) >= 1);
        if (p && dLift(p) > 90 && free(p.x, p.y, 8)) { put('otuft', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); k++; }
      }
      for (let m = 0, k = 0; m < 1500 && k < 18; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 4 && cd(tx, ty) >= 1);
        if (p && dLift(p) > 110 && free(p.x, p.y, 18)) { put('spinifex', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      // Randgürtel: Bäume und Gras statt Felswänden (offene Savanne), dazwischen einzelne Felsstufen und Termitenhügel
      const belt = [];
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) { const d = od(tx, ty); if (d >= 1 && d <= 5) belt.push([tx, ty, d]); }
      for (let i = belt.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [belt[i], belt[k]] = [belt[k], belt[i]]; }
      const jit = (tx, ty) => { const c = at(tx, ty); return { x: c.x + (rnd() - 0.5) * 30, y: c.y + (rnd() - 0.5) * 14 }; };
      for (const [kind, n, gap, dmin, dmax] of [['ogum', 3, 78, 1, 4], ['ledge', 2, 90, 2, 5], ['tower', 3, 120, 3, 5]]) {
        for (const [tx, ty, d] of belt) {
          if (d < dmin || d > dmax) continue;
          const p = jit(tx, ty);
          if (!free(p.x, p.y, gap)) continue;
          put(kind, p, { frame: Math.floor(rnd() * n), flip: rnd() < 0.5 }); occupy(p.x, p.y, gap * 0.8);
        }
      }
      for (const [tx, ty, d] of belt) {
        if (d > 3 || rnd() > 0.85) continue;
        const p = jit(tx, ty), w = rnd();
        if (!free(p.x, p.y, 14)) continue;
        if (w < 0.55) put('otuft', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else if (w < 0.85) put('spinifex', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else if (w < 0.95) put('grasstree', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else put('termite', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        occupy(p.x, p.y, 12);
      }
      // Termitenhügel nah am Wasser (Ameisenigel), außerhalb der Kruste
      for (let m = 0, k = 0; m < 2000 && k < 2; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 3 && ld(tx, ty) <= 4 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 200 && free(p.x, p.y, 44)) { put('termite', p, { frame: k % 2, flip: rnd() < 0.5, near: 1 }); occupy(p.x, p.y, 26); k++; }
      }
      // Deckung (Andre, 29. Dezember 2026), zuletzt gesetzt: an den Pfützen gleich hinter der Kruste und verstreut
      const cover = coverOf({ rnd, randomLand, put, free, occupy, at, tile: (p) => tileOf(p.x, p.y), dLift });
      cover((tx, ty) => ld(tx, ty) >= DIG_MAX + 1 && ld(tx, ty) <= DIG_MAX + 2 && cd(tx, ty) >= 2, 12, 150, 120, 0);
      cover((tx, ty) => ld(tx, ty) >= 5 && cd(tx, ty) >= 2, 8, 170, 160, 1);
    },
    // Trockenkruste: knackt laut (Leise-Sohlen)
    scree: ({ spots }) => spots.dig.tiles.map((k) => [Math.floor(k / 1000), k % 1000, 3]),
    // Bodenzeichen: Trockenrisse auf dem hellen Ring
    decals: ({ rnd, ld, isLand }) => {
      const out = [];
      const f = (n) => n.toFixed(1);
      for (let tx = 0; tx < 40; tx++) for (let ty = 0; ty < 40; ty++) {
        if (!isLand(tx, ty)) continue;
        const d = ld(tx, ty), c = iso(tx, ty), x = c.x, y = c.y;
        if (d === 2 && rnd() < 0.85) {
          const j = () => (rnd() - 0.5) * 4;
          out.push({ svg: `<path d="M${f(x - 16 + j())} ${f(y + j() * 0.5)} L${f(x - 5)} ${f(y - 3 + j())} L${f(x + 2)} ${f(y + 4)} L${f(x + 14 + j())} ${f(y + 1)} M${f(x - 5)} ${f(y - 3)} L${f(x - 2 + j())} ${f(y - 10)} M${f(x + 2)} ${f(y + 4)} L${f(x + j())} ${f(y + 11)}" fill="none" stroke="${B.crack}" stroke-width="1.2" opacity="0.8"/>`, box: [x - 20, y - 14, x + 20, y + 14] });
        }
      }
      return out;
    },
  });
}
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
module.exports.biome = 'australia';
