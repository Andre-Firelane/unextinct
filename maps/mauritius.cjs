// Kartentyp „Traumstrand“ (Mauritius, um 1680), klein (40×40 Kacheln, etwa 650 Landkacheln, wie alle Karten seit 4. Dezember 2026).
// Sandstrand und Wiesen, ein kleines Plateau, Palmen, Buschgruppen, Steine am Ufer, Nester, Blumen, Lagune mit Zwergflusspferd.
// Tierplätze als Vorrat (mehr als gebraucht), der Durchlauf wählt daraus.
// Die Insel selbst baut maps/island.cjs.
const path = require('path');
const { C } = require(path.join(__dirname, '..', 'stil-tests', 'scene.cjs'));
const { buildIsland } = require('./island.cjs');

const PALMS = 4;                                            // Palmen-Arten (eigene Bildbögen, je 24 Bilder Wind)

// Startwerte: je einer eine Insel dieses Typs (tools/build-art.cjs baut alle, die Lichtung nimmt eine davon)
const SEEDS = [4711, 5120, 1775, 5008];

const make = (seed) => buildIsland({
  N: 40, seed, radius: 14.5, lobes: 0.7, rampReach: 7,
  extraSpots: { dodo: 6, tortoise: 5 },
  palette: {
    tops: [C.sand, C.sand2, C.grass, C.grass2],             // 0/1 Sand, 2/3 Wiese
    cliffL: C.cliff, cliffR: C.cliff2, foam: C.foam, surf: '#A5D7CB', shallow: C.shallow, deep: C.deep, tallTop: '#6AA37A', leafBase: '#7E9257',
  },
  // vereinzelt hohes Gras in den Wiesen (eigener Zufall: Tier- und Objektplätze bleiben, wie sie waren)
  tallGrass: ({ N, rnd, ok, grassy, lagoon, ld }) => {
    const out = [];
    for (let n = 0; n < 3000 && out.length < 3; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || !grassy(tx, ty) || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 8)) continue;
      out.push([tx, ty, 1.8 + rnd() * 1.2]);
    }
    // Weide des Zwergflusspferds: ein Fleck hohes Gras 4–7 Kacheln neben der Lagune (am Schluss: die anderen bleiben)
    if (lagoon) {
      let best = null;
      for (let n = 0; n < 2000; n++) {
        const a = rnd() * Math.PI * 2, d = lagoon.r + 4 + rnd() * 3;
        const tx = Math.round(lagoon.cx + Math.cos(a) * d), ty = Math.round(lagoon.cy + Math.sin(a) * d);
        if (!ok(tx, ty) || ld(tx, ty) < 3 || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 7)) continue;
        if (!best || grassy(tx, ty)) { best = [tx, ty, 2.5]; if (grassy(tx, ty)) break; }
      }
      if (best) out.push(best);
    }
    return out;
  },
  // Lagune: ein Teich im Süden, in der Wiese, weg von den Plateaus (Wohnung des Zwergflusspferds)
  lagoon: ({ N, rnd, cd, nearHigh }) => {
    for (let n = 0; n < 4000; n++) {
      const tx = 6 + Math.floor(rnd() * (N - 12)), ty = 6 + Math.floor(rnd() * (N - 12));
      if (tx + ty < N + 2 || cd(tx, ty) < 5 || nearHigh(tx, ty)) continue;
      let ok = true;
      for (let a = -4; a <= 4 && ok; a++) for (let b = -4; b <= 4 && ok; b++) if (Math.hypot(a, b) < 3.6 && (cd(tx + a, ty + b) < 3 || nearHigh(tx + a, ty + b))) ok = false;
      if (ok) return [tx, ty, 2.4];
    }
    return null;
  },
  // Wiese im Inneren (Strand mindestens 2 Kacheln breit)
  grassy: ({ cd, nz }, tx, ty) => cd(tx, ty) >= 3 && nz.grass(tx, ty) + Math.min(cd(tx, ty), 8) * 0.03 > 0.6,
  // am Ufer der Lagune ein Sandsaum
  color: ({ grassy, nz, ld }, tx, ty) => (grassy(tx, ty) && !(ld && ld(tx, ty) <= 1) ? 2 : 0) + (nz.alt(tx * 1.7, ty * 1.3) > 0.68 ? 1 : 0),
  // ein kleines Plateau im Inneren
  plateauCenters: ({ N, rnd, cd }) => {
    const centers = [];
    for (let n = 0; n < 3000 && centers.length < 1; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) < 6) continue;
      centers.push([tx, ty]);
    }
    return centers.map(([cx, cy]) => [cx, cy, 3.1 + rnd() * 0.6]);
  },
  populate: ({ rnd, randomLand, put, free, occupy, onLandXY, cd, grassy, plateauSpot, plateaus, spots, lift, grove, patches, lagoon }) => {
    spots.dodo = []; spots.tortoise = [];
    const farFrom = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    // Plätze für Tiere zuerst, damit dort Platz bleibt: ein Dodo-Paar, ein einzelner Dodo, zwei Schildkröten
    for (let n = 0; n < 2000 && spots.dodo.length < 3; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3);
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 220 && farFrom(p, spots.dodo, spots.dodo.length === 1 ? 110 : 280)) {
        if (spots.dodo.length === 1 && Math.hypot(p.x - spots.dodo[0].x, p.y - spots.dodo[0].y) > 200) continue;
        spots.dodo.push(p); occupy(p.x, p.y, 70);
      }
    }
    for (let n = 0; n < 2000 && spots.tortoise.length < 2; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3);
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 260 && farFrom(p, spots.dodo, 160) && farFrom(p, spots.tortoise, 300)) {
        spots.tortoise.push(p); occupy(p.x, p.y, 90);
        const s = { x: p.x + 14, y: p.y - 26 };                // Schattenpalme hinter der Schildkröte
        put('palm', s, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(s.x, s.y, 30);
      }
    }
    // eine Schildkröte oben auf dem Plateau
    if (plateaus[0]) { const p = plateauSpot(plateaus[0]); if (p) { spots.tortoise.push({ x: p.x, y: p.y }); occupy(p.x, p.y, 70); } }

    // Palmen am Strand und am Wiesenrand
    for (let n = 0; n < 28; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 5);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Buschgruppen
    for (let g = 0; g < 10; g++) {
      const c = randomLand((tx, ty) => grassy(tx, ty) || cd(tx, ty) >= 3);
      if (!c) continue;
      const k = 2 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 90, y: c.y + (rnd() - 0.5) * 40 };
        const s = 0.75 + rnd() * 0.4;
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 26 * s)) { put('bush', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 26 * s); }
      }
    }
    // Steine am Ufer
    for (let n = 0; n < 14; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) === 1);
      if (!p) continue;
      const s = 0.7 + rnd() * 0.5;
      if (free(p.x, p.y, 20 * s)) { put('rock', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20 * s); }
    }
    // Dodo-Nester nahe den Dodos
    for (const d of spots.dodo.slice(0, 2)) {
      const p = { x: d.x + 70, y: d.y + 10 };
      if (onLandXY(p.x, p.y) && free(p.x, p.y, 16)) { put('nest', p); occupy(p.x, p.y, 16); }
    }
    // Blumen: meist Trochetia (rot), dazu weiße und gelbe
    for (let g = 0; g < 12; g++) {
      const c = randomLand((tx, ty) => grassy(tx, ty));
      if (!c) continue;
      const v = rnd() < 0.5 ? 0 : rnd() < 0.5 ? 1 : 2, k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 70, y: c.y + (rnd() - 0.5) * 30 };
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 14)) { put('flowers', p, { variant: v, flip: rnd() < 0.5 }); occupy(p.x, p.y, 14); }
      }
    }
    // Grasbüschel
    for (let n = 0; n < 150; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) || (cd(tx, ty) >= 2 && rnd() < 0.25));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
    // ein kleines Waldstück (Ebenholz) mit einem Riesenlemur, abseits der anderen Tiere
    grove((tx, ty) => cd(tx, ty) >= 4 && grassy(tx, ty), [...spots.dodo, ...spots.tortoise], 70, 260, 170);
    // Zwergflusspferd: wohnt in der Lagune, grast im nächsten Fleck hohen Grases
    spots.hippo = [];
    if (lagoon) {
      const meadow = patches.slice().sort((a, b) => Math.hypot(a.x - lagoon.x, a.y - lagoon.y) - Math.hypot(b.x - lagoon.x, b.y - lagoon.y))[0];
      spots.hippo.push({ x: lagoon.x, y: lagoon.y, meadow: meadow ? { x: meadow.x, y: meadow.y, patch: meadow.id } : null });
    }
    // Rotrallen in den kleinen Flecken hohen Grases (die größten zuerst, weit auseinander)
    spots.rail = [];
    const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
    const meadowId = spots.hippo[0] && spots.hippo[0].meadow && spots.hippo[0].meadow.patch;
    for (const p of patches.filter((q) => q.id !== meadowId && q.tiles.length >= 5 && dLift(q) > 220).sort((a, b) => b.tiles.length - a.tiles.length))
      if (spots.rail.length < 3 && spots.rail.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 260)) spots.rail.push({ x: p.x, y: p.y, patch: p.id });
  },
});
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
module.exports.PALMS = PALMS;
module.exports.deep = C.deep;
