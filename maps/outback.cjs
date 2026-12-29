// Kartentyp „Outback“ (Australien, plan.md 6f.0, 6f.2, 6f.3; Look D Roter Sandstein): rote Erde, ein kleines Wasserloch
// (nicht immer in der Mitte) mit Treppenkante aus Kacheln, dunklem Schlammring und hellem Ring mit Trockenrissen (Dürre).
// Ein trockenes Bachbett führt eckig, Kachel für Kachel, vom Ufer weg; auf jeder zweiten Karte staut am Ende Geröll die
// Quelle (Wasserloch vergrößern, kommt später). Eukalypten (viele am Wasser), Grasbäume, ein Boab, Termitenhügel,
// flache Sandsteinbrocken, Spinifex, Totholz. Keine Insel: Randgürtel aus Felsen, Spinifex und Bäumen, dahinter roter Dunst.
// Plätze: spots.dig.tiles (Kacheln, auf denen Ivy mit der Handschaufel eine Tränke gräbt), spots.bed (Bachbett, nur mit Quelle), spots.shade (Schatten unter großen Eukalypten weit weg
// vom Wasser: dort wartet das Riesenkänguru durstig), spots.spring (Geröll, falls da), spots.water (Mitte des Wasserlochs).
const { buildIsland, iso } = require('./island.cjs');
const { OUTBACK } = require('../stil-tests/outback.cjs');
const coverOf = require('./cover.cjs');
const V = OUTBACK.palette;

// 0–2 rote Erde, 3/4 Schlamm, 5/6 Trockenrisse, 7/8 Bachbett, 9/10 Randgürtel
const TOPS = [V.land[0], V.land[1], V.land[2], V.mud[0], V.mud[1], V.dry[0], V.dry[1], V.bed[0], V.bed[1], '#B05436', '#B85C3C'];
const FOG = V.haze;
const DIG_MAX = 3;                                   // Grabzone und Trockenkruste: bis so viele Kacheln vom Wasser (Andre: nicht die ganze Karte; 19. Dezember 2026: 4 war zu viel)
const SEEDS = [4411, 6827, 8053, 9461];

function make(seed) {
  let s2 = seed * 29 + 11;
  const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  const spring = (SEEDS.includes(seed) ? SEEDS.indexOf(seed) : seed) % 3 === 0;   // etwa jede dritte Karte: Bachbett, an dessen Ende Geröll die Quelle staut (plan.md 6f.0)
  let bed = null;                                      // Kacheln des Bachbetts (Set tx*1000+ty), beim ersten Färben angelegt
  let bedPath = [], bedEnd = null;

  // Bachbett: vom Wasserloch weg, in Kachelschritten (eckig), 2 Kacheln breit, schlängelt sich etwas
  function makeBed(ctx) {
    bed = new Set();
    const L = ctx.lagoon;
    if (!L) return;
    const c0 = (ctx.N - 1) / 2;
    // mehrere Versuche in zufällige Richtungen, der längste gewinnt (die Insel ist nicht rund: nach außen oft wenig Platz);
    // nicht über die Kartenmitte (dort landet der Aufzug)
    const want = 12 + Math.floor(r2() * 4);
    let best = { path: [], tiles: [] };
    for (let tr = 0; tr < 24 && best.path.length < want; tr++) {
      let a = r2() * Math.PI * 2, x = L.cx, y = L.cy;
      const path = [], tiles = [];
      for (let i = 0; i < 40 && path.length < want; i++) {
        a += (r2() - 0.5) * 0.7;
        const dx = Math.cos(a), dy = Math.sin(a);
        // Schritt entlang der stärkeren Richtung (Kachelweise, eckig), manchmal quer
        if (Math.abs(dx) > Math.abs(dy) ? r2() < 0.75 : r2() < 0.25) x += Math.sign(dx); else y += Math.sign(dy);
        if (ctx.cd(x, y) < 3 || Math.hypot(x - c0, y - c0) < 3.5) break;
        if (ctx.ld(x, y) === 0) continue;                 // noch im Wasser
        if (path.some(([u, v]) => u === x && v === y)) continue;
        path.push([x, y]); tiles.push([x, y]);
        // zweite Kachel daneben (Breite 2), quer zur Richtung
        const side = Math.abs(dx) > Math.abs(dy) ? [0, 1] : [1, 0], sx = x + side[0], sy = y + side[1];
        if (ctx.cd(sx, sy) >= 3 && ctx.ld(sx, sy) !== 0) tiles.push([sx, sy]);
      }
      if (path.length > best.path.length) best = { path, tiles };
    }
    bedPath = best.path;
    for (const [x, y] of best.tiles) bed.add(x * 1000 + y);
    bedEnd = bedPath[bedPath.length - 1] || null;
  }
  const inBed = (tx, ty) => bed && bed.has(tx * 1000 + ty);

  return buildIsland({
    N: 40, seed, radius: 16, lobes: 0.6, rampReach: 6,   // 16: so groß wie die Inselkarten (Andre, 23. Dezember 2026: 14.5 war zu klein)
    palette: { tops: TOPS, cliffL: '#6A3A26', cliffR: '#56301F', foam: '#FFFFFF', surf: FOG, shallow: V.water[0], deep: V.deep, tallTop: V.spin[0], leafBase: V.spin[1] },
    grassy: () => false,
    color: (ctx, tx, ty) => {
      if (!bed) { if (spring) makeBed(ctx); else bed = new Set(); }
      const d = ctx.ld(tx, ty);
      if (d === 1) return 3 + ((tx + ty) & 1);
      if ((d === 2 || d === 3 || (d >= 4 && d <= DIG_MAX && ctx.cd(tx, ty) >= 2)) && !inBed(tx, ty)) return 5 + ((tx + ty) & 1);   // Trockenkruste = Grabzone
      if (inBed(tx, ty)) return 7 + ((tx * 3 + ty) % 2);
      const v = ctx.nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.66 ? 2 : v > 0.45 ? 1 : 0;
    },
    plateauCenters: () => [],
    // Wasserloch: klein, nicht immer in der Mitte (Plan 6f.3), nicht am Rand des Gürtels
    lagoon: ({ N, rnd, cd }) => {
      const c0 = (N - 1) / 2;
      for (let n = 0; n < 4000; n++) {
        const tx = 7 + Math.floor(rnd() * (N - 14)), ty = 7 + Math.floor(rnd() * (N - 14));
        if (cd(tx, ty) < 7) continue;
        if (Math.hypot(tx - c0, ty - c0) < 3 && rnd() < 0.7) continue;   // meist nicht genau in der Mitte
        // eckig, aus Kacheln (Treppenkante): Rechteck mit abgeschnittenen Ecken, quer oder längs
        const [a, b] = rnd() < 0.5 ? [4, 3] : [3, 4];   // 9 × 7 Kacheln (Andre, 19. Dezember 2026: 7 × 5 war zu klein; Platz fürs Landkrokodil und die Tiefwasser-Schatten)
        return [tx, ty, 3.6, (x, y) => { const u = Math.abs(x - tx), v = Math.abs(y - ty); return u <= a && v <= b && !(u === a && v === b) && !(u + v === a + b - 1 && rnd() < 0.35); }];
      }
      return null;
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 55 ? 9 : 10,
    },
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, ld, spots, lift, N, lagoon, tileOf }) => {
      const at = (tx, ty) => iso(tx, ty);
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const tile = (p) => tileOf(p.x, p.y);
      const nearBed = (tx, ty, m = 1) => { for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) if (inBed(tx + a, ty + b)) return true; return false; };
      const dry = (tx, ty) => ld(tx, ty) >= 4 && !nearBed(tx, ty);           // fester Boden, nicht am Wasser, nicht im Bett
      if (lagoon) spots.water = { x: lagoon.x, y: lagoon.y };
      // Grabzone (Handschaufel, src/seeps.js) = Trockenkruste: Land 2–DIG_MAX Kacheln vom Wasser (nicht der Schlamm direkt am Ufer); kein Feld, kein Tierplatz
      spots.dig = { tiles: [] };
      for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) { const d = ld(tx, ty); if (d >= 2 && d <= DIG_MAX && cd(tx, ty) >= 2) spots.dig.tiles.push(tx * 1000 + ty); }
      // Bachbett freihalten; Plätze zum Graben = Mitte der Bettkacheln (nicht direkt am Wasser)
      spots.bed = [];
      for (const [tx, ty] of bedPath) { const c = at(tx, ty); occupy(c.x, c.y, 26); if (ld(tx, ty) >= 3) spots.bed.push({ x: Math.round(c.x), y: Math.round(c.y) }); }
      // Geröll am Ende (gestaute Quelle)
      if (spring && bedEnd) {
        const c = at(bedEnd[0], bedEnd[1]), p = { x: c.x, y: c.y + 6 };
        put('rubble', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 56);
        spots.spring = { x: Math.round(p.x), y: Math.round(p.y) };
      }
      // Ufer: Binsen auf dem Schlammring
      for (let n = 0, k = 0; n < 800 && k < 12; n++) {
        const p = randomLand((tx, ty) => ld(tx, ty) === 1 && !inBed(tx, ty));
        if (p && free(p.x, p.y, 14)) { put('reeds', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      // Eukalypten: gut die Hälfte nah am Wasser (aber nicht auf dem Schlamm), der Rest verstreut
      const gums = [];
      const gum = (pred, n) => {
        for (let m = 0, k = 0; m < 3000 && k < n; m++) {
          const p = randomLand(pred);
          if (!p || dLift(p) < 150 || !free(p.x, p.y, 56)) continue;
          put('ogum', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 40); gums.push(p); k++;
        }
      };
      gum((tx, ty) => ld(tx, ty) >= 3 && ld(tx, ty) <= 6 && !nearBed(tx, ty) && cd(tx, ty) >= 2, 5);
      // Schattenplätze für das Känguru: große Eukalypten weit weg vom Wasser, davor Platz zum Stehen (Schatten liegt vorn)
      spots.shade = [];
      for (let m = 0; m < 4000 && spots.shade.length < 3; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && ld(tx, ty) >= 8 && cd(tx, ty) >= 3);
        if (!p || dLift(p) < 260 || !free(p.x, p.y, 90) || spots.shade.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 380)) continue;
        put('ogum', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 40); gums.push(p);
        const s = { x: Math.round(p.x + 24), y: Math.round(p.y + 22) };
        occupy(s.x, s.y, 46);
        spots.shade.push({ ...s, tree: { x: Math.round(p.x), y: Math.round(p.y) } });
      }
      gum((tx, ty) => dry(tx, ty) && cd(tx, ty) >= 2, 4);
      // Boab (Blickfang, 1–2), Grasbäume, Termitenhügel weit weg vom Wasser
      for (let m = 0, k = 0, n = 1 + (rnd() < 0.5 ? 1 : 0); m < 2000 && k < n; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && cd(tx, ty) >= 4);
        if (p && dLift(p) > 260 && free(p.x, p.y, 80)) { put('boab', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 50); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 7; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && cd(tx, ty) >= 2);
        if (p && dLift(p) > 140 && free(p.x, p.y, 34)) { put('grasstree', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 5; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && ld(tx, ty) >= 7 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 200 && free(p.x, p.y, 40)) { put('termite', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 26); k++; }
      }
      // flache Sandsteinbrocken, Totholz
      for (let m = 0, k = 0; m < 2000 && k < 6; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && cd(tx, ty) >= 2);
        if (p && dLift(p) > 160 && free(p.x, p.y, 44)) { const fr = Math.floor(rnd() * 3); put('redrock', p, { frame: fr, flip: rnd() < 0.5 }); occupy(p.x, p.y, [20, 28, 36][fr]); k++; }
      }
      for (let m = 0, k = 0; m < 1000 && k < 3; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 3 && !nearBed(tx, ty) && cd(tx, ty) >= 2);
        if (p && dLift(p) > 140 && free(p.x, p.y, 34)) { put('deadlog', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); k++; }
      }
      // Spinifex und Grasbüschel (flach)
      for (let m = 0, k = 0; m < 1500 && k < 34; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && cd(tx, ty) >= 1);
        if (p && dLift(p) > 110 && free(p.x, p.y, 18)) { put('spinifex', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      for (let m = 0, k = 0; m < 1000 && k < 14; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 2 && !inBed(tx, ty) && cd(tx, ty) >= 1);
        if (p && dLift(p) > 90 && free(p.x, p.y, 6)) { put('otuft', p, { frame: k % 3, flip: rnd() < 0.5 }); k++; }
      }
      // Randgürtel: felsig, nicht bewaldet (Andre, 18. Dezember 2026): Felswände und Felstürme dicht an dicht, davor niedrige
      // Felsstufen, dazwischen Spinifex und Sandsteinbrocken, nur ganz selten ein Eukalyptus oder Termitenhügel
      const belt = [];
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) { const d = od(tx, ty); if (d >= 1 && d <= 5) belt.push([tx, ty, d]); }
      for (let i = belt.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [belt[i], belt[k]] = [belt[k], belt[i]]; }
      const jit = (tx, ty) => { const c = at(tx, ty); return { x: c.x + (rnd() - 0.5) * 30, y: c.y + (rnd() - 0.5) * 14 }; };
      // große Felsen: zuerst Wände (innen), dann Türme, dann Stufen in die Lücken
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
        const p = jit(tx, ty), w = rnd();
        if (!free(p.x, p.y, 14)) continue;
        if (w < 0.6) put('spinifex', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else if (w < 0.9) put('redrock', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else if (w < 0.95) put('ogum', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else put('termite', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        occupy(p.x, p.y, 12);
      }
      // Termitenhügel nah am Wasser (Ameisenigel, plan.md 6f: Ivy gräbt selbst nur an Hügeln nah am Wasser): zuletzt gesetzt,
      // damit der Rest der Karte gleich bleibt; außerhalb der knirschenden Kruste
      for (let m = 0, k = 0; m < 2000 && k < 2; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 4 && ld(tx, ty) <= 5 && !nearBed(tx, ty) && cd(tx, ty) >= 2);
        if (p && dLift(p) > 200 && free(p.x, p.y, 44)) { put('termite', p, { frame: k % 2, flip: rnd() < 0.5, near: 1 }); occupy(p.x, p.y, 26); k++; }
      }
      // Deckung fürs neue Fangsystem (Andre, 29. Dezember 2026), ganz zuletzt gesetzt: rund um die Grabzone, gleich hinter
      // der Kruste, abwechselnd Salzbüsche (2 Kacheln, begehbar) und Sandsteine; dazu je 2 an jedem Schattenplatz und
      // einige verstreut. Auf Kachelmitten, damit Bild und Sichtschatten zusammenpassen
      const cover = coverOf({ rnd, randomLand, put, free, occupy, at, tile, dLift });   // maps/cover.cjs
      const edge = (tx, ty) => ld(tx, ty) === DIG_MAX + 1 && !nearBed(tx, ty, 0) && cd(tx, ty) >= 2;
      cover(edge, 9, 120, 120, 0);
      for (const s of spots.shade) cover((tx, ty) => { const c = at(tx, ty), d = Math.hypot(c.x - s.x, (c.y - s.y) * 2); return d > 90 && d < 230 && dry(tx, ty) && cd(tx, ty) >= 2; }, 2, 100, 140, 0);
      cover((tx, ty) => dry(tx, ty) && cd(tx, ty) >= 2, 8, 150, 160, 1);
    },
    // Trockenkruste (Grabzone, hell mit Rissen): knackt laut beim Drüberlaufen, ein trinkendes Känguru hört Ivy (Leise-Sohlen)
    scree: ({ spots }) => spots.dig.tiles.filter((k) => !inBed(Math.floor(k / 1000), k % 1000)).map((k) => [Math.floor(k / 1000), k % 1000, 3]),
    // Bodenzeichen: Trockenrisse auf dem hellen Ring, Kiesel im Bachbett
    decals: ({ rnd, ld, isLand }) => {
      const out = [];
      const f = (n) => n.toFixed(1);
      for (let tx = 0; tx < 40; tx++) for (let ty = 0; ty < 40; ty++) {
        if (!isLand(tx, ty)) continue;
        const d = ld(tx, ty), c = iso(tx, ty), x = c.x, y = c.y;
        if (d >= 2 && d <= DIG_MAX && !inBed(tx, ty) && (d <= 3 || rnd() < 0.75)) {
          const j = () => (rnd() - 0.5) * 4;
          out.push({ svg: `<path d="M${f(x - 16 + j())} ${f(y + j() * 0.5)} L${f(x - 5)} ${f(y - 3 + j())} L${f(x + 2)} ${f(y + 4)} L${f(x + 14 + j())} ${f(y + 1)} M${f(x - 5)} ${f(y - 3)} L${f(x - 2 + j())} ${f(y - 10)} M${f(x + 2)} ${f(y + 4)} L${f(x + j())} ${f(y + 11)}" fill="none" stroke="${V.crack}" stroke-width="1.2" opacity="0.8"/>`, box: [x - 20, y - 14, x + 20, y + 14] });
        }
        if (inBed(tx, ty)) for (let k = 0; k < 9; k++) {
          const u = rnd() - 0.5, v = rnd() - 0.5, px = x + (u - v) * 50, py = y + (u + v) * 25;
          out.push({ svg: `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(1.4 + rnd() * 1.6)}" ry="${f(0.9 + rnd() * 0.7)}" fill="${rnd() < 0.5 ? '#9C7A5A' : '#F2E0C2'}"/>`, box: [px - 4, py - 3, px + 4, py + 3] });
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
