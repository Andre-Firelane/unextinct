// Kartentyp „Hochgras & Kalkplateau“ (Rodrigues): weite, trockene Graslandschaft mit vielen Flecken hohen Grases
// (in Gruppen, damit eine Rotralle von Fleck zu Fleck flitzen kann), Kalkplateaus mit Rampen, Kalkfelsen, Höhlen,
// Schraubenbäume, wenige Palmen an der Küste. Heller Korallensand am Ufer.
// Tiere: 2 Riesenschildkröten, 2 Dodos (Generalisten); Plätze für 3 Rotrallen (Spezialist im hohen Gras, kommt als Nächstes).
const { buildIsland, iso } = require('./island.cjs');
const { C } = require('../stil-tests/chars.cjs');

const PALMS = 4;
// Farben: 0/1 Korallensand, 2/3 trockenes Gras, 4/5 grüne Senken, 6 nackter Kalk (Plateaus)
const TOPS = ['#EFE2C0', '#E8D9B4', '#CDBA72', '#C5B069', '#A7BE74', '#9DB46B', '#DCD4BE'];

module.exports = buildIsland({
  N: 60, seed: 1691, radius: 22, lobes: 0.8, rampReach: 9,
  palette: { tops: TOPS, cliffL: '#CFC5AC', cliffR: '#B2A78D', foam: C.foam, surf: '#A5D7CB', shallow: C.shallow, deep: C.deep, tallTop: '#AE9449', leafBase: '#9C8E55' },
  tallColor: 'dry',
  grassy: ({ cd, nz }, tx, ty) => cd(tx, ty) >= 3 && nz.grass(tx, ty) > 0.66,
  color: ({ cd, nz, grassy, isHigh }, tx, ty) => {
    const alt = nz.alt(tx * 1.7, ty * 1.3) > 0.68 ? 1 : 0;
    if (isHigh && isHigh(tx, ty)) return 6;                                     // Kalkplateau
    if (cd(tx, ty) <= 2) return 0 + alt;                                        // Sand
    if (grassy(tx, ty)) return 4 + alt;                                         // grüne Senke
    return 2 + alt;                                                             // trockenes Gras
  },
  // drei Kalkplateaus im Inneren
  plateauCenters: ({ N, rnd, cd }) => {
    const out = [];
    for (let n = 0; n < 4000 && out.length < 3; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) < 8 || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 15)) continue;
      out.push([tx, ty, 4 + rnd() * 1.8]);
    }
    return out;
  },
  // Hohes Gras: 5 Felder aus je 3–5 Flecken (5–7 Kacheln auseinander), dazu ein paar einzelne Flecken
  tallGrass: ({ N, rnd, ok }) => {
    const out = [];
    const far = (tx, ty, d) => out.every((c) => Math.hypot(c[0] - tx, c[1] - ty) > d);
    const fields = [];
    for (let n = 0; n < 4000 && fields.length < 5; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || fields.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 15)) continue;
      fields.push([tx, ty]);
    }
    for (const [fx, fy] of fields) {
      out.push([fx, fy, 3 + rnd() * 1.2]);
      const k = 2 + Math.floor(rnd() * 3);
      for (let i = 0, n = 0; i < k && n < 200; n++) {
        const a = rnd() * Math.PI * 2, d = 5.5 + rnd() * 2;
        const tx = Math.round(fx + Math.cos(a) * d), ty = Math.round(fy + Math.sin(a) * d);
        if (!ok(tx, ty) || !far(tx, ty, 5)) continue;
        out.push([tx, ty, 2.2 + rnd() * 1.4]); i++;
      }
    }
    for (let n = 0, k = 0; n < 2000 && k < 5; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || !far(tx, ty, 9)) continue;
      out.push([tx, ty, 2 + rnd()]); k++;
    }
    return out;
  },
  populate: ({ rnd, randomLand, put, free, occupy, onLandXY, cd, grassy, plateauSpot, plateaus, spots, lift, isHigh, isTall, patches, grove }) => {
    spots.tortoise = []; spots.dodo = []; spots.rail = [];
    const farFrom = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
    // Rotrallen: in großen Flecken weit weg vom Aufzug, jede in einem anderen Feld
    const big = patches.filter((p) => p.tiles.length >= 10 && dLift(p) > 380).sort((a, b) => b.tiles.length - a.tiles.length);
    for (const p of big) if (spots.rail.length < 3 && farFrom(p, spots.rail, 520)) spots.rail.push({ x: p.x, y: p.y, patch: p.id });
    // Schildkröte auf einem Plateau, eine in einer grünen Senke
    if (plateaus[0]) { const p = plateauSpot(plateaus[0]); if (p) { spots.tortoise.push({ x: p.x, y: p.y }); occupy(p.x, p.y, 70); } }
    for (let n = 0; n < 3000 && spots.tortoise.length < 2; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && !isHigh(tx, ty) && !isTall(tx, ty));
      if (p && dLift(p) > 420 && farFrom(p, spots.tortoise, 500) && farFrom(p, spots.rail, 200)) { spots.tortoise.push(p); occupy(p.x, p.y, 90); }
    }
    // zwei Dodos zusammen, nicht zu weit vom Aufzug (Einstieg)
    for (let n = 0; n < 3000 && spots.dodo.length < 2; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && !isHigh(tx, ty) && !isTall(tx, ty));
      if (!p || dLift(p) < 300 || dLift(p) > 700 || !farFrom(p, spots.tortoise, 260) || !farFrom(p, spots.rail, 200)) continue;
      if (spots.dodo.length === 1 && (Math.hypot(p.x - spots.dodo[0].x, p.y - spots.dodo[0].y) > 200 || !farFrom(p, spots.dodo, 90))) continue;
      spots.dodo.push(p); occupy(p.x, p.y, 70);
    }
    const low = (tx, ty) => !isHigh(tx, ty) && !isTall(tx, ty);
    // Höhlen: Kalkhügel mit Eingang, zwei Stück
    for (let n = 0, k = 0; n < 2000 && k < 2; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 5 && low(tx, ty));
      if (p && dLift(p) > 300 && free(p.x, p.y, 60) && onLandXY(p.x - 40, p.y) && onLandXY(p.x + 40, p.y)) { put('cave', p); occupy(p.x, p.y, 64); k++; }
    }
    // Schraubenbäume: einzeln und in kleinen Gruppen, gern am Rand des hohen Grases
    for (let n = 0; n < 50; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty));
      if (p && free(p.x, p.y, 28)) { put('pandanus', p, { frame: rnd() < 0.5 ? 1 : 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); }
    }
    // wenige Palmen an der Küste
    for (let n = 0; n < 26; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 3);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Kalkfelsen in Gruppen
    for (let g = 0; g < 24; g++) {
      const c = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty));
      if (!c) continue;
      const k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 80, y: c.y + (rnd() - 0.5) * 36 }, s = 0.75 + rnd() * 0.45;
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 22 * s)) { put('limerock', p, { frame: Math.floor(rnd() * 3), scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 22 * s); }
      }
    }
    // Kalkfelsen auf den Plateaus
    for (let n = 0; n < 40; n++) {
      const p = randomLand((tx, ty) => isHigh(tx, ty));
      if (p && free(p.x, p.y, 22)) { put('limerock', p, { frame: 1, scale: 0.8, flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); }
    }
    // Büsche in den grünen Senken
    for (let n = 0; n < 30; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) && low(tx, ty));
      const s = 0.7 + rnd() * 0.35;
      if (p && free(p.x, p.y, 26 * s)) { put('bush', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 26 * s); }
    }
    // Grasbüschel
    for (let n = 0; n < 220; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }    // ein kleines Waldstück (Ebenholz) mit einem Riesenlemur, in einer grünen Senke abseits der Rallen
    const open = (tx, ty) => { for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (isTall(tx + a, ty + b)) return false; return true; };
    grove((tx, ty) => cd(tx, ty) >= 5 && low(tx, ty) && open(tx, ty), [...spots.dodo, ...spots.tortoise, ...spots.rail], 70);
    // Riesenskinke: am Fuß der Kalkplateaus (warmer Kalk), je eine Spalte im Kalk mit Sonnenfelsen daneben
    spots.skink = [];
    const nearHigh = (tx, ty) => { for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (isHigh(tx + a, ty + b)) return true; return false; };
    const others = [...spots.dodo, ...spots.tortoise, ...spots.rail, ...(spots.lemur || [])];
    for (let n = 0; n < 4000 && spots.skink.length < 2; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && low(tx, ty) && nearHigh(tx, ty));
      if (!p || dLift(p) < 300 || !farFrom(p, spots.skink, 380) || !farFrom(p, others, 200)) continue;
      const r = { x: p.x + 40, y: p.y + 12 };
      if (!free(p.x, p.y, 30) || !free(r.x, r.y, 34) || !onLandXY(r.x, r.y)) continue;
      put('limecrevice', p, { flip: rnd() < 0.5 }); put('limebask', r);
      occupy(p.x, p.y, 40); occupy(r.x, r.y, 40);
      spots.skink.push({ x: p.x, y: p.y, rx: r.x, ry: r.y });
    }
  },
});
module.exports.PALMS = PALMS;
