// Kartentyp „Traumstrand“ (Mauritius, um 1680) in Zoo-Größe: 58×58 Kacheln, rund 1300 Landkacheln.
// Sandstrand und Wiesen, zwei Plateaus, Palmen, Buschgruppen, Steine am Ufer, Nester, Blumen. 3 Dodos, 2 Schildkröten.
// Die Insel selbst baut maps/island.cjs.
const path = require('path');
const { C } = require(path.join(__dirname, '..', 'stil-tests', 'scene.cjs'));
const { buildIsland } = require('./island.cjs');

const PALMS = 4;                                            // Palmen-Arten (eigene Bildbögen, je 24 Bilder Wind)

module.exports = buildIsland({
  N: 58, seed: 4711, radius: 21.5, lobes: 0.7, rampReach: 9,
  palette: {
    tops: [C.sand, C.sand2, C.grass, C.grass2],             // 0/1 Sand, 2/3 Wiese
    cliffL: C.cliff, cliffR: C.cliff2, foam: C.foam, surf: '#A5D7CB', shallow: C.shallow, deep: C.deep,
  },
  // Wiese im Inneren (Strand mindestens 2 Kacheln breit)
  grassy: ({ cd, nz }, tx, ty) => cd(tx, ty) >= 3 && nz.grass(tx, ty) + Math.min(cd(tx, ty), 8) * 0.03 > 0.6,
  color: ({ grassy, nz }, tx, ty) => (grassy(tx, ty) ? 2 : 0) + (nz.alt(tx * 1.7, ty * 1.3) > 0.68 ? 1 : 0),
  // zwei Plateaus im Inneren
  plateauCenters: ({ N, rnd, cd }) => {
    const centers = [];
    for (let n = 0; n < 3000 && centers.length < 2; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) < 8) continue;
      if (centers.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 14)) continue;
      centers.push([tx, ty]);
    }
    return centers.map(([cx, cy]) => [cx, cy, 4.2 + rnd() * 1.4]);
  },
  populate: ({ rnd, randomLand, put, free, occupy, onLandXY, cd, grassy, plateauSpot, plateaus, spots, lift }) => {
    spots.dodo = []; spots.tortoise = [];
    const farFrom = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    // Plätze für Tiere zuerst, damit dort Platz bleibt: ein Dodo-Paar, ein einzelner Dodo, zwei Schildkröten
    for (let n = 0; n < 2000 && spots.dodo.length < 3; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3);
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 330 && farFrom(p, spots.dodo, spots.dodo.length === 1 ? 110 : 420)) {
        if (spots.dodo.length === 1 && Math.hypot(p.x - spots.dodo[0].x, p.y - spots.dodo[0].y) > 200) continue;
        spots.dodo.push(p); occupy(p.x, p.y, 70);
      }
    }
    for (let n = 0; n < 2000 && spots.tortoise.length < 2; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3);
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 420 && farFrom(p, spots.dodo, 260) && farFrom(p, spots.tortoise, 520)) {
        spots.tortoise.push(p); occupy(p.x, p.y, 90);
        const s = { x: p.x + 14, y: p.y - 26 };                // Schattenpalme hinter der Schildkröte
        put('palm', s, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(s.x, s.y, 30);
      }
    }
    // je ein Tier auf einem Plateau: die zweite Schildkröte auf dem ersten, der einzelne Dodo auf dem zweiten
    if (plateaus[0]) { const p = plateauSpot(plateaus[0]); if (p) spots.tortoise[1] = { x: p.x, y: p.y }; }
    if (plateaus[1]) { const p = plateauSpot(plateaus[1]); if (p) spots.dodo[2] = { x: p.x, y: p.y }; }
    for (const p of [spots.tortoise[1], spots.dodo[2]]) if (p) occupy(p.x, p.y, 70);

    // Palmen am Strand und am Wiesenrand
    for (let n = 0; n < 60; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 5);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Buschgruppen
    for (let g = 0; g < 22; g++) {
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
    for (let n = 0; n < 30; n++) {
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
    for (let g = 0; g < 26; g++) {
      const c = randomLand((tx, ty) => grassy(tx, ty));
      if (!c) continue;
      const v = rnd() < 0.5 ? 0 : rnd() < 0.5 ? 1 : 2, k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 70, y: c.y + (rnd() - 0.5) * 30 };
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 14)) { put('flowers', p, { variant: v, flip: rnd() < 0.5 }); occupy(p.x, p.y, 14); }
      }
    }
    // Grasbüschel
    for (let n = 0; n < 340; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) || (cd(tx, ty) >= 2 && rnd() < 0.25));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
  },
});
module.exports.PALMS = PALMS;
module.exports.deep = C.deep;
