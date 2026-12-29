// Kartentyp „Felsschlucht“ (Australien, plan.md 6f.3; Look D Roter Sandstein, Bilder wie im Outback): eine Schlucht, die
// auf dem Bildschirm von oben nach unten läuft (entlang tx = ty), links und rechts hohe Felsrücken (Plateaus, eine Stufe,
// mit Rampen zur Schlucht hin; ihre Klippen zeigen beide zur Schlucht). Auf dem Schluchtboden eine Kette aus Felsbecken,
// die zur Quelle hin kleiner werden; die Quelle (Geröll, spots.spring) liegt am hinteren Ende der Schlucht, die Plattform
// landet am Eingang (oben). Zwischen den Becken stehen Felstürme und Felsstufen quer: nur enge Durchgänge (Blickrichtung
// zählt, Hornschildkröte). Oben auf den Rücken Spinifex, Brocken und einzelne Türme.
// Plätze: spots.waters (Becken vom Eingang zur Quelle, das größte zuerst), spots.water = größtes, spots.pools,
// spots.spring, spots.dig.tiles, spots.shade.
const { buildIsland, iso } = require('./island.cjs');
const { OUTBACK } = require('../stil-tests/outback.cjs');
const coverOf = require('./cover.cjs');
const V = OUTBACK.palette;

// 0–2 rote Erde (Boden), 3/4 Schlamm, 5/6 Trockenrisse, 7/8 Felsrücken oben (heller Sandstein), 9/10 Randgürtel
const TOPS = [V.land[0], V.land[1], V.land[2], V.mud[0], V.mud[1], V.dry[0], V.dry[1], '#C86E4C', '#BE6646', '#B05436', '#B85C3C'];
const FOG = V.haze;
const DIG_MAX = 2;
const SEEDS = [2687, 5519, 7043, 8867];
const H = 6.4;                                       // halbe Breite des Schluchtbodens (Kacheln, quer zur Schlucht)
const RR = 2.7;                                      // Radius der Felsklötze (Andre, 23. Dezember 2026: weniger Plateau, Dingo blieb in Ecken hängen)

function make(seed) {
  let s2 = seed * 31 + 7;
  const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  const ph = r2() * 6.28, amp = 0.8 + r2() * 1.0;
  // Mittellinie der Schlucht: s = Weg entlang der Schlucht (Kacheln), Versatz quer dazu schwingt leicht
  const off = (s) => amp * Math.sin(s * 0.22 + ph);
  const along = (tx, ty, c0) => ((tx - c0) + (ty - c0)) / Math.SQRT2;
  const across = (tx, ty, c0) => ((tx - c0) - (ty - c0)) / Math.SQRT2 - off(along(tx, ty, c0));
  const tileAt = (s, q, c0) => { const pq = q + off(s); return [c0 + (s + pq) / Math.SQRT2, c0 + (s - pq) / Math.SQRT2]; };
  let pools = [], springAt = null;

  return buildIsland({
    N: 40, seed, radius: 16, lobes: 0.4, rampReach: 5, rampWidths: [2, 3, 2], plateauMerge: 3,   // je Felsrücken höchstens 3 Rampen
    palette: { tops: TOPS, cliffL: '#8A4630', cliffR: '#6E3624', foam: '#FFFFFF', surf: FOG, shallow: V.water[0], deep: V.deep, tallTop: V.spin[0], leafBase: V.spin[1] },
    grassy: () => false,
    color: (ctx, tx, ty) => {
      if (ctx.isHigh && ctx.isHigh(tx, ty)) return 7 + ((tx * 3 + ty) % 2);
      const d = ctx.ld(tx, ty);
      if (d === 1) return 3 + ((tx + ty) & 1);
      if (d >= 2 && d <= DIG_MAX && ctx.cd(tx, ty) >= 2) return 5 + ((tx + ty) & 1);
      const v = ctx.nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.66 ? 2 : v > 0.45 ? 1 : 0;
    },
    // Felsrücken links und rechts der Schlucht: weggelassen (Andre, 23. Dezember 2026: die vielen Plateaus waren ungünstig,
    // der Felsrand der Karte reicht). Alte Fassung zum Zurückholen: GORGE_RIDGES=1
    plateauCenters: ({ N }) => {
      if (!process.env.GORGE_RIDGES) return [];
      const c0 = (N - 1) / 2, out = [];
      for (let s = -15; s <= 15; s += 6.5) for (const side of [-1, 1]) {   // einzelne Klötze mit Lücken dazwischen (Durchgänge)
        const [tx, ty] = tileAt(s, side * (H + RR - 0.4), c0);
        out.push([Math.round(tx), Math.round(ty), RR + (r2() - 0.5) * 0.6]);
      }
      return out;
    },
    // Felsbecken auf dem Schluchtboden: 3–4, vom Eingang (oben) zur Quelle (unten) kleiner
    lagoon: ({ N, cd, isHigh }) => {
      const c0 = (N - 1) / 2;
      const near = (tx, ty, m) => { for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) if (isHigh(tx + a, ty + b)) return true; return false; };
      const SIZES = [[2, 2], [2, 1], [1, 1], [1, 1]];
      pools = [];
      let s = -8;
      for (const [a0, b0] of SIZES) {
        let placed = null;
        for (let k = 0; k < 14 && !placed; k++, s += 0.7) {
          const [fx, fy] = tileAt(s, 0, c0), tx = Math.round(fx), ty = Math.round(fy);
          const [a, b] = (k % 2) ? [b0, a0] : [a0, b0];
          if (cd(tx, ty) < 4 + Math.max(a, b)) continue;
          let ok = true;
          for (let x = tx - a; x <= tx + a && ok; x++) for (let y = ty - b; y <= ty + b && ok; y++) if (near(x, y, 2)) ok = false;
          if (ok) placed = { tx, ty, a, b, s };
        }
        if (placed) { pools.push(placed); s = placed.s + 4.2 + Math.max(placed.a, placed.b); } else s += 1;
      }
      // Quelle: hinter dem letzten Becken auf dem Schluchtboden
      for (let k = 0; k < 12 && !springAt; k++, s += 0.8) {
        const [fx, fy] = tileAt(s, 0, c0), tx = Math.round(fx), ty = Math.round(fy);
        if (cd(tx, ty) >= 3 && !near(tx, ty, 1)) springAt = [tx, ty];
      }
      // kein Platz mehr am Ende: das letzte (kleinste) Becken weicht der Quelle
      if (!springAt && pools.length > 2) { const p = pools.pop(); springAt = [p.tx, p.ty]; }
      const inPool = (p, x, y) => { const u = Math.abs(x - p.tx), v = Math.abs(y - p.ty); return u <= p.a && v <= p.b && !(p.a + p.b >= 3 && u === p.a && v === p.b); };
      return pools.length ? [Math.round(c0), Math.round(c0), N / 2 + 1, (x, y) => pools.some((p) => inPool(p, x, y))] : null;
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 55 ? 9 : 10,
    },
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, ld, spots, lift, N, lagoon, isHigh, rampAt, tileOf }) => {
      const c0 = (N - 1) / 2;
      const at = (tx, ty) => iso(tx, ty);
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const low = (tx, ty) => !isHigh(tx, ty) && !rampAt(tx, ty);
      if (lagoon) {
        const water = new Set(lagoon.tiles.map(([x, y]) => x * 1000 + y));
        spots.pools = pools.map((p) => { const t = []; for (let x = p.tx - p.a - 1; x <= p.tx + p.a + 1; x++) for (let y = p.ty - p.b - 1; y <= p.ty + p.b + 1; y++) if (water.has(x * 1000 + y)) t.push(x * 1000 + y); return t; });
        spots.waters = pools.map((p) => { const c = at(p.tx, p.ty); return { x: Math.round(c.x), y: Math.round(c.y) }; });
        spots.water = spots.waters[0];
      }
      // Quelle am Ende der Schlucht: Geröll staut sie (wie im Outback, plan.md 6f.0)
      if (springAt) {
        const c = at(springAt[0], springAt[1]), p = { x: c.x, y: c.y + 6 };
        put('rubble', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 56);
        spots.spring = { x: Math.round(p.x), y: Math.round(p.y) };
      }
      spots.dig = { tiles: [] };
      for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) { const d = ld(tx, ty); if (d >= 2 && d <= DIG_MAX && cd(tx, ty) >= 2 && low(tx, ty)) spots.dig.tiles.push(tx * 1000 + ty); }
      // Enge Durchgänge: zwischen je zwei Becken ein Felsturm oder eine Wand an einer Seite des Bodens (abwechselnd),
      // dazu ein Brocken an der anderen; die Lücke dazwischen ist schmal
      for (let i = 0; i + 1 < pools.length; i++) {
        const sm = (pools[i].s + pools[i + 1].s) / 2, side = i % 2 ? 1 : -1;
        const [ax, ay] = tileAt(sm, side * (H - 2.6), c0), A = at(ax, ay);
        if (free(A.x, A.y, 40) && dLift(A) > 150) { put(rnd() < 0.5 ? 'tower' : 'rockwall', A, { frame: Math.floor(rnd() * 2), flip: side > 0 }); occupy(A.x, A.y, 60); }
        const [bx, by] = tileAt(sm, -side * (H - 1.6), c0), Bp = at(bx, by);
        if (free(Bp.x, Bp.y, 30) && dLift(Bp) > 150) { put('ledge', Bp, { frame: Math.floor(rnd() * 2), flip: side < 0 }); occupy(Bp.x, Bp.y, 46); }
      }
      // Binsen an den Becken
      for (let n = 0, k = 0; n < 1200 && k < 10; n++) {
        const p = randomLand((tx, ty) => ld(tx, ty) === 1 && low(tx, ty));
        if (p && free(p.x, p.y, 16)) { put('reeds', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      // Schatten für das Känguru: Eukalypten auf dem Boden weit weg vom Wasser
      spots.shade = [];
      for (let m = 0; m < 4000 && spots.shade.length < 2; m++) {
        const p = randomLand((tx, ty) => low(tx, ty) && ld(tx, ty) >= 5 && cd(tx, ty) >= 3);
        if (!p || dLift(p) < 240 || !free(p.x, p.y, 90) || spots.shade.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 320)) continue;
        put('ogum', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 40);
        const s = { x: Math.round(p.x + 24), y: Math.round(p.y + 22) };
        occupy(s.x, s.y, 46);
        spots.shade.push({ ...s, tree: { x: Math.round(p.x), y: Math.round(p.y) } });
      }
      // ein paar Eukalypten an den Becken, Totholz, Brocken auf dem Boden
      for (let m = 0, k = 0; m < 3000 && k < 5; m++) {
        const p = randomLand((tx, ty) => low(tx, ty) && ld(tx, ty) >= 3 && ld(tx, ty) <= 5 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 150 && free(p.x, p.y, 70)) { put('ogum', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 40); k++; }
      }
      for (let m = 0, k = 0; m < 1000 && k < 2; m++) {
        const p = randomLand((tx, ty) => low(tx, ty) && ld(tx, ty) >= 2 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 140 && free(p.x, p.y, 34)) { put('deadlog', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 5; m++) {
        const p = randomLand((tx, ty) => low(tx, ty) && ld(tx, ty) >= 3 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 160 && free(p.x, p.y, 44)) { const fr = Math.floor(rnd() * 3); put('redrock', p, { frame: fr, flip: rnd() < 0.5 }); occupy(p.x, p.y, [20, 28, 36][fr]); k++; }
      }
      // oben auf den Rücken: Spinifex, Grasbäume, Brocken, Termitenhügel, einzelne Türme (nicht an der Kante)
      const inner = (tx, ty) => isHigh(tx, ty) && isHigh(tx + 1, ty) && isHigh(tx, ty + 1) && isHigh(tx - 1, ty) && isHigh(tx, ty - 1);
      for (let m = 0, k = 0; m < 2000 && k < 4; m++) {
        const p = randomLand(inner);
        if (p && free(p.x, p.y, 90)) { put('tower', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 60); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 4; m++) {
        const p = randomLand(inner);
        if (p && free(p.x, p.y, 34)) { put('grasstree', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 3; m++) {
        const p = randomLand(inner);
        if (p && free(p.x, p.y, 40)) { put('termite', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 26); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 30; m++) {
        const p = randomLand((tx, ty) => (inner(tx, ty) || (low(tx, ty) && ld(tx, ty) >= 3)) && cd(tx, ty) >= 1);
        if (p && dLift(p) > 110 && free(p.x, p.y, 18)) { put('spinifex', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      for (let m = 0, k = 0; m < 1000 && k < 12; m++) {
        const p = randomLand((tx, ty) => low(tx, ty) && ld(tx, ty) >= 2 && cd(tx, ty) >= 1);
        if (p && dLift(p) > 90 && free(p.x, p.y, 6)) { put('otuft', p, { frame: k % 3, flip: rnd() < 0.5 }); k++; }
      }
      // Randgürtel wie im Outback: Felswände, Türme, Stufen
      const belt = [];
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) { const d = od(tx, ty); if (d >= 1 && d <= 5) belt.push([tx, ty, d]); }
      for (let i = belt.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [belt[i], belt[k]] = [belt[k], belt[i]]; }
      const jit = (tx, ty) => { const c = at(tx, ty); return { x: c.x + (rnd() - 0.5) * 30, y: c.y + (rnd() - 0.5) * 14 }; };
      for (const [kind, n, gap, dmin, dmax] of [['rockwall', 2, 92, 1, 4], ['tower', 3, 52, 1, 5], ['ledge', 2, 60, 1, 3]]) {
        for (const [tx, ty, d] of belt) {
          if (d < dmin || d > dmax) continue;
          const p = jit(tx, ty);
          if (!free(p.x, p.y, gap)) continue;
          put(kind, p, { frame: Math.floor(rnd() * n), flip: rnd() < 0.5 }); occupy(p.x, p.y, gap * 0.8);
        }
      }
      for (const [tx, ty, d] of belt) {
        if (d > 3 || rnd() > 0.8) continue;
        const p = jit(tx, ty);
        if (!free(p.x, p.y, 14)) continue;
        put(rnd() < 0.6 ? 'spinifex' : 'redrock', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 12);
      }
      // Deckung (Andre, 29. Dezember 2026), zuletzt gesetzt: über den Schluchtboden verteilt, nicht auf der Kruste
      const cover = coverOf({ rnd, randomLand, put, free, occupy, at, tile: (p) => tileOf(p.x, p.y), dLift });
      cover((tx, ty) => low(tx, ty) && (ld(tx, ty) >= DIG_MAX + 1 || ld(tx, ty) < 0) && cd(tx, ty) >= 2, 16, 170, 130, 0);
    },
    scree: ({ spots }) => spots.dig.tiles.map((k) => [Math.floor(k / 1000), k % 1000, 3]),
    decals: ({ rnd, ld, isLand, isHigh }) => {
      const out = [];
      const f = (n) => n.toFixed(1);
      for (let tx = 0; tx < 40; tx++) for (let ty = 0; ty < 40; ty++) {
        if (!isLand(tx, ty) || isHigh(tx, ty)) continue;
        const d = ld(tx, ty), c = iso(tx, ty), x = c.x, y = c.y;
        if (d === 2 && rnd() < 0.85) {
          const j = () => (rnd() - 0.5) * 4;
          out.push({ svg: `<path d="M${f(x - 16 + j())} ${f(y + j() * 0.5)} L${f(x - 5)} ${f(y - 3 + j())} L${f(x + 2)} ${f(y + 4)} L${f(x + 14 + j())} ${f(y + 1)} M${f(x - 5)} ${f(y - 3)} L${f(x - 2 + j())} ${f(y - 10)} M${f(x + 2)} ${f(y + 4)} L${f(x + j())} ${f(y + 11)}" fill="none" stroke="${V.crack}" stroke-width="1.2" opacity="0.8"/>`, box: [x - 20, y - 14, x + 20, y + 14] });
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
