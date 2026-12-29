// Kartentyp „Billabong“ (Australien, plan.md 6f.3; Look D Roter Sandstein wie das Outback, dieselben Bilder): ein langer,
// gebogener Altarm (U-Form) mit Treppenkante aus Kacheln, dunklem Schlammring mit vielen Binsen, schmalem Ring mit
// Trockenrissen (Grabzone/Kruste wie im Outback), Eukalypten dicht am Ufer, Totholz am Wasser. Viel Ufer: die Tiere
// verteilen sich. Seit 23. Dezember 2026 (Andre) liegt der Altarm als Band am Kartenrand (drei Viertel herum, Lücke oben am
// Aufzug), in der Mitte viel Land. Kein Bachbett und keine Quelle (genug Wasser).
// Plätze: spots.water (Scheitel des Bogens, im Wasser), spots.waters (3 Stellen im Wasser: Arm A, Scheitel, Arm B; z. B. für
// den Abschnitt, den das Krokodil bewacht), spots.dig.tiles, spots.shade (Schatten unter großen Eukalypten weit weg vom Wasser).
const { buildIsland, iso } = require('./island.cjs');
const { OUTBACK } = require('../stil-tests/outback.cjs');
const coverOf = require('./cover.cjs');
const V = OUTBACK.palette;

// 0–2 rote Erde, 3/4 Schlamm, 5/6 Trockenrisse, 7/8 Schwemmland (etwas dunkler, am Ufer), 9/10 Randgürtel
const TOPS = [V.land[0], V.land[1], V.land[2], V.mud[0], V.mud[1], V.dry[0], V.dry[1], '#A65A3C', '#9E5438', '#B05436', '#B85C3C'];
const FOG = V.haze;
const DIG_MAX = 2;                                   // Grabzone und Trockenkruste: nur 1 Kachel breit (viel Wasser, wenig Kruste; im Outback 2–3)
const SEEDS = [5233, 7177, 8641, 9923];

function make(seed) {
  let arc = null;                                    // gewählter Bogen: Mitte (Kacheln), Radius, Richtung des Scheitels, Spannweite

  return buildIsland({
    N: 40, seed, radius: 17, lobes: 0.45, rampReach: 6,   // 17: Wasser am Rand frisst Land, so bleibt die Mitte so groß wie auf den Inselkarten
    palette: { tops: TOPS, cliffL: '#6A3A26', cliffR: '#56301F', foam: '#FFFFFF', surf: FOG, shallow: V.water[0], deep: V.deep, tallTop: V.spin[0], leafBase: V.spin[1] },
    grassy: () => false,
    color: (ctx, tx, ty) => {
      const d = ctx.ld(tx, ty);
      if (d === 1) return 3 + ((tx + ty) & 1);
      if ((d === 2 || (d >= 3 && d <= DIG_MAX && ctx.cd(tx, ty) >= 2))) return 5 + ((tx + ty) & 1);   // Trockenkruste = Grabzone
      if (d >= 3 && d <= 5) return 7 + ((tx * 3 + ty) % 2);                                           // Schwemmland
      const v = ctx.nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.66 ? 2 : v > 0.45 ? 1 : 0;
    },
    plateauCenters: () => [],
    // Altarm am Kartenrand (Andre, 23. Dezember 2026: man soll nicht außen herum laufen können, in der Mitte mehr Platz, wie
    // eine Insel): ein Band aus Wasser direkt am Felsrand (Randabstand 1–3 Kacheln), rund drei Viertel herum; die Lücke liegt
    // oben, wo der Aufzug landet (je Karte etwas gedreht)
    lagoonMinCd: 1,
    lagoon: ({ N, rnd, cd, isLand }) => {
      const c0 = (N - 1) / 2;
      const gap = -0.75 * Math.PI + (rnd() - 0.5) * 0.9;          // oben auf dem Bildschirm = Richtung (-1, -1)
      const span = (255 + rnd() * 35) * Math.PI / 180;
      arc = { cx: c0, cy: c0, apex: gap + Math.PI, span, W: 3 };
      const inArc = (x, y) => {
        if (!isLand(x, y)) return false;
        const d = cd(x, y);
        if (d < 1 || d > arc.W) return false;
        let da = Math.atan2(y - c0, x - c0) - arc.apex; da = Math.atan2(Math.sin(da), Math.cos(da));
        return Math.abs(da) <= span / 2;
      };
      return [Math.round(c0), Math.round(c0), N / 2 + 1, inArc];
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 55 ? 9 : 10,
    },
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, ld, spots, lift, N, lagoon, tileOf }) => {
      const at = (tx, ty) => iso(tx, ty);
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const dry = (tx, ty) => ld(tx, ty) >= 4;
      // Stellen im Wasser: Scheitel und die beiden Arme (je die nächste Wasserkachel zum Punkt auf dem Bogen)
      if (lagoon && arc) {
        // Wasserkachel in dieser Richtung, möglichst mitten im Band (Randabstand 2)
        const near = (a) => {
          let b = null, bd = 1e9;
          for (const [tx, ty] of lagoon.tiles) {
            let da = Math.atan2(ty - arc.cy, tx - arc.cx) - a; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
            const d = da * 10 + Math.abs(cd(tx, ty) - 2);
            if (d < bd) { bd = d; b = [tx, ty]; }
          }
          const c = at(b[0], b[1]); return { x: Math.round(c.x), y: Math.round(c.y) };
        };
        spots.waters = [near(arc.apex - arc.span * 0.38), near(arc.apex), near(arc.apex + arc.span * 0.38)];
        spots.water = spots.waters[1];
      }
      // Grabzone (Handschaufel, src/seeps.js) = Trockenkruste: Land 2–DIG_MAX Kacheln vom Wasser
      spots.dig = { tiles: [] };
      for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) { const d = ld(tx, ty); if (d >= 2 && d <= DIG_MAX && cd(tx, ty) >= 2) spots.dig.tiles.push(tx * 1000 + ty); }
      // Ufer: viele Binsen auf dem Schlammring
      for (let n = 0, k = 0; n < 1600 && k < 26; n++) {
        const p = randomLand((tx, ty) => ld(tx, ty) === 1);
        if (p && free(p.x, p.y, 14)) { put('reeds', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      // Eukalypten: dicht am Ufer (Bäume säumen den Altarm), außen und auf der Halbinsel nur wenige
      const gum = (pred, n, gap = 56) => {
        for (let m = 0, k = 0; m < 3000 && k < n; m++) {
          const p = randomLand(pred);
          if (!p || dLift(p) < 150 || !free(p.x, p.y, gap)) continue;
          put('ogum', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 40); k++;
        }
      };
      gum((tx, ty) => ld(tx, ty) >= 4 && ld(tx, ty) <= 5 && cd(tx, ty) >= 2, 9, 70);
      // Schattenplätze für das Känguru: große Eukalypten weit weg vom Wasser, davor Platz zum Stehen
      spots.shade = [];
      for (let m = 0; m < 4000 && spots.shade.length < 3; m++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && ld(tx, ty) >= 6 && cd(tx, ty) >= 3);
        if (!p || dLift(p) < 260 || !free(p.x, p.y, 90) || spots.shade.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 380)) continue;
        put('ogum', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 40);
        const s = { x: Math.round(p.x + 24), y: Math.round(p.y + 22) };
        occupy(s.x, s.y, 46);
        spots.shade.push({ ...s, tree: { x: Math.round(p.x), y: Math.round(p.y) } });
      }
      gum((tx, ty) => ld(tx, ty) >= 6 && cd(tx, ty) >= 2, 3);
      // Totholz am Ufer (umgestürzte Stämme liegen am Wasser), dazu ein paar weiter draußen
      for (let m = 0, k = 0; m < 1500 && k < 4; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 2 && ld(tx, ty) <= 4 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 140 && free(p.x, p.y, 40)) { put('deadlog', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); k++; }
      }
      // Grasbäume, Termitenhügel, Sandsteinbrocken auf dem trockenen Land
      for (let m = 0, k = 0; m < 2000 && k < 5; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 5 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 140 && free(p.x, p.y, 34)) { put('grasstree', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 4; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 6 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 200 && free(p.x, p.y, 40)) { put('termite', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 26); k++; }
      }
      for (let m = 0, k = 0; m < 2000 && k < 4; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 5 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 160 && free(p.x, p.y, 44)) { const fr = Math.floor(rnd() * 3); put('redrock', p, { frame: fr, flip: rnd() < 0.5 }); occupy(p.x, p.y, [20, 28, 36][fr]); k++; }
      }
      // Gras: dichter auf dem Schwemmland am Ufer, Spinifex weiter draußen
      for (let m = 0, k = 0; m < 1500 && k < 30; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 4 && ld(tx, ty) <= 6 && cd(tx, ty) >= 1);
        if (p && dLift(p) > 90 && free(p.x, p.y, 8)) { put('otuft', p, { frame: k % 3, flip: rnd() < 0.5 }); k++; }
      }
      for (let m = 0, k = 0; m < 1500 && k < 22; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 6 && cd(tx, ty) >= 1);
        if (p && dLift(p) > 110 && free(p.x, p.y, 18)) { put('spinifex', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 10); k++; }
      }
      // Randgürtel: niedrigere Felsen als im Outback (Felsstufen und einzelne Türme), dazwischen öfter Eukalypten
      const belt = [];
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) { const d = od(tx, ty); if (d >= 1 && d <= 5) belt.push([tx, ty, d]); }
      for (let i = belt.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [belt[i], belt[k]] = [belt[k], belt[i]]; }
      const jit = (tx, ty) => { const c = at(tx, ty); return { x: c.x + (rnd() - 0.5) * 30, y: c.y + (rnd() - 0.5) * 14 }; };
      for (const [kind, n, gap, dmin, dmax] of [['ledge', 2, 60, 1, 4], ['tower', 3, 70, 2, 5], ['rockwall', 2, 110, 2, 5]]) {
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
        if (w < 0.5) put('spinifex', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else if (w < 0.75) put('redrock', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        else put('ogum', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
        occupy(p.x, p.y, 12);
      }
      // Termitenhügel nah am Wasser (Ameisenigel): außerhalb der knirschenden Kruste
      for (let m = 0, k = 0; m < 2000 && k < 2; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) >= 4 && ld(tx, ty) <= 5 && cd(tx, ty) >= 2);
        if (p && dLift(p) > 200 && free(p.x, p.y, 44)) { put('termite', p, { frame: k % 2, flip: rnd() < 0.5, near: 1 }); occupy(p.x, p.y, 26); k++; }
      }
      // Deckung (Andre, 29. Dezember 2026), zuletzt gesetzt: rund ums Ufer gleich hinter der Kruste (viel Ufer, darum mehr als
      // im Outback) und einige verstreut
      const cover = coverOf({ rnd, randomLand, put, free, occupy, at, tile: (p) => tileOf(p.x, p.y), dLift });
      cover((tx, ty) => ld(tx, ty) >= DIG_MAX + 1 && ld(tx, ty) <= DIG_MAX + 2 && cd(tx, ty) >= 2, 14, 130, 120, 0);
      cover((tx, ty) => ld(tx, ty) >= 6 && cd(tx, ty) >= 2, 8, 150, 160, 1);
    },
    // Trockenkruste: knackt laut beim Drüberlaufen (Leise-Sohlen), wie im Outback
    scree: ({ spots }) => spots.dig.tiles.map((k) => [Math.floor(k / 1000), k % 1000, 3]),
    // Bodenzeichen: Trockenrisse auf dem hellen Ring
    decals: ({ rnd, ld, isLand }) => {
      const out = [];
      const f = (n) => n.toFixed(1);
      for (let tx = 0; tx < 40; tx++) for (let ty = 0; ty < 40; ty++) {
        if (!isLand(tx, ty)) continue;
        const d = ld(tx, ty), c = iso(tx, ty), x = c.x, y = c.y;
        if (d >= 2 && d <= DIG_MAX && (d <= 2 || rnd() < 0.6)) {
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
