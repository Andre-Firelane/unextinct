// Kartentyp „Hochgras & Kalkplateau“ (Rodrigues): weite, trockene Graslandschaft mit vielen Flecken hohen Grases
// (in Gruppen, damit eine Rotralle von Fleck zu Fleck flitzen kann), kleine Kalkplateaus mit Rampen (oben je ein Riesenskink), Kalkfelsen, Höhlen,
// Schraubenbäume, wenige Palmen an der Küste. Heller Korallensand am Ufer.
// KLEIN (Probe vom 4. Dezember 2026): etwa halb so viel Fläche wie vorher (40 statt 60 Kacheln), damit man weniger läuft und die
// Tiere näher beieinander leben (Wechselwirkungen). Statt fester Tierplätze legt die Karte einen Vorrat an möglichen Plätzen an
// (mehr als je gebraucht); der Durchlauf wählt daraus zufällig aus (placeAnimals in src/maps.js), damit die Tiere nicht
// immer an denselben Stellen stehen.
const { buildIsland, iso } = require('./island.cjs');
const { C } = require('../stil-tests/chars.cjs');

const PALMS = 4;
// Farben: 0/1 Korallensand, 2/3 trockenes Gras, 4/5 grüne Senken, 6 nackter Kalk (Plateaus)
const TOPS = ['#EFE2C0', '#E8D9B4', '#CDBA72', '#C5B069', '#A7BE74', '#9DB46B', '#DCD4BE'];

// Startwerte: je einer eine Insel dieses Typs (tools/build-art.cjs baut alle, die Lichtung nimmt eine davon)
const SEEDS = [1691, 2785, 9452, 1563];

const make = (seed) => buildIsland({
  N: 40, seed, radius: 14.5, lobes: 0.7, rampReach: 7,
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
  // drei kleine Kalkplateaus im Inneren, auf jedem wohnt oben ein Riesenskink (warmer Kalk)
  plateauCenters: ({ N, rnd, cd }) => {
    const out = [];
    for (let n = 0; n < 4000 && out.length < 3; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) < 5 || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 9)) continue;
      out.push([tx, ty, 2.9 + rnd() * 0.6]);
    }
    return out;
  },
  // Hohes Gras: 3 Felder aus je 3–4 Flecken (5–7 Kacheln auseinander), dazu ein paar einzelne Flecken
  tallGrass: ({ N, rnd, ok }) => {
    const out = [];
    const far = (tx, ty, d) => out.every((c) => Math.hypot(c[0] - tx, c[1] - ty) > d);
    const fields = [];
    for (let n = 0; n < 4000 && fields.length < 3; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || fields.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 12)) continue;
      fields.push([tx, ty]);
    }
    for (const [fx, fy] of fields) {
      out.push([fx, fy, 3 + rnd() * 1.2]);
      const k = 2 + Math.floor(rnd() * 2);
      for (let i = 0, n = 0; i < k && n < 200; n++) {
        const a = rnd() * Math.PI * 2, d = 5.5 + rnd() * 2;
        const tx = Math.round(fx + Math.cos(a) * d), ty = Math.round(fy + Math.sin(a) * d);
        if (!ok(tx, ty) || !far(tx, ty, 5)) continue;
        out.push([tx, ty, 2.2 + rnd() * 1.4]); i++;
      }
    }
    for (let n = 0, k = 0; n < 2000 && k < 3; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || !far(tx, ty, 8)) continue;
      out.push([tx, ty, 2 + rnd()]); k++;
    }
    return out;
  },
  populate: ({ rnd, randomLand, put, free, occupy, onLandXY, cd, grassy, plateaus, spots, lift, isHigh, isTall, patches, grove, tileOf }) => {
    spots.tortoise = []; spots.dodo = []; spots.rail = [];
    const farFrom = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
    const flat = (tx, ty) => cd(tx, ty) >= 3 && !isHigh(tx, ty) && !isTall(tx, ty);
    // Rotrallen: in Flecken ab 6 Kacheln, nicht direkt am Aufzug, auseinander (Vorrat bis 5)
    const big = patches.filter((p) => p.tiles.length >= 6 && dLift(p) > 250).sort((a, b) => b.tiles.length - a.tiles.length);
    for (const p of big) if (spots.rail.length < 5 && farFrom(p, spots.rail, 260)) spots.rail.push({ x: p.x, y: p.y, patch: p.id });
    // ein kleines Waldstück (Ebenholz) mit einem Riesenlemur, in einer grünen Senke abseits der Rallen
    const open = (tx, ty) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (isTall(tx + a, ty + b)) return false; return true; };
    grove((tx, ty) => cd(tx, ty) >= 3 && !isHigh(tx, ty) && open(tx, ty), [...spots.rail], 60, 240, 150);
    // Riesenskinke oben auf den Plateaus (Vorrat: einer je Plateau): Spalte im Kalk, Sonnenfelsen daneben, beide nicht am Rand
    spots.skink = [];
    const inner = (tx, ty) => isHigh(tx, ty) && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => isHigh(tx + a, ty + b));
    for (const pl of plateaus) {
      const cands = pl.tiles.filter(([tx, ty]) => inner(tx, ty)).sort(() => rnd() - 0.5);
      let done = false;
      for (const [tx, ty] of cands) {
        const p = iso(tx, ty);
        for (const [ox, oy] of [[40, 12], [-40, 12], [40, -12], [-40, -12]]) {
          const r = { x: p.x + ox, y: p.y + oy }, [rx, ry] = tileOf(r.x, r.y);
          if (!inner(rx, ry) || !free(p.x, p.y, 26) || !free(r.x, r.y, 26)) continue;
          put('limecrevice', p, { flip: ox < 0 }); put('limebask', r);
          occupy(p.x, p.y, 34); occupy(r.x, r.y, 34);
          spots.skink.push({ x: p.x, y: p.y, rx: r.x, ry: r.y });
          done = true; break;
        }
        if (done) break;
      }
    }
    // Schildkröten: in den Senken (Vorrat bis 5), nicht auf den Plateaus
    for (let n = 0; n < 3000 && spots.tortoise.length < 5; n++) {
      const p = randomLand(flat);
      if (p && dLift(p) > 280 && farFrom(p, spots.tortoise, 260) && farFrom(p, spots.rail, 150)) { spots.tortoise.push(p); occupy(p.x, p.y, 80); }
    }
    // Dodos: 3 Grüppchen zu je 2 Plätzen (Vorrat 6); das erste nah am Aufzug (Einstieg)
    for (let g = 0; g < 3; g++) {
      const group = [];
      for (let n = 0; n < 3000 && group.length < 2; n++) {
        const p = randomLand(flat);
        if (!p || dLift(p) < 200 || (g === 0 && dLift(p) > 560) || !farFrom(p, spots.tortoise, 130) || !farFrom(p, spots.rail, 120)) continue;
        if (!group.length && !farFrom(p, spots.dodo, 240)) continue;
        if (group.length && (Math.hypot(p.x - group[0].x, p.y - group[0].y) > 200 || !farFrom(p, group, 90))) continue;
        group.push(p); occupy(p.x, p.y, 60);
      }
      spots.dodo.push(...group);
    }
    const low = (tx, ty) => !isHigh(tx, ty) && !isTall(tx, ty);
    // Höhle: Kalkhügel mit Eingang
    for (let n = 0, k = 0; n < 2000 && k < 1; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 5 && low(tx, ty));
      if (p && dLift(p) > 300 && free(p.x, p.y, 60) && onLandXY(p.x - 40, p.y) && onLandXY(p.x + 40, p.y)) { put('cave', p); occupy(p.x, p.y, 64); k++; }
    }
    // Schraubenbäume: einzeln und in kleinen Gruppen, gern am Rand des hohen Grases
    for (let n = 0; n < 24; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty));
      if (p && free(p.x, p.y, 28)) { put('pandanus', p, { frame: rnd() < 0.5 ? 1 : 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); }
    }
    // wenige Palmen an der Küste
    for (let n = 0; n < 16; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 3);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Kalkfelsen in Gruppen
    for (let g = 0; g < 11; g++) {
      const c = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty));
      if (!c) continue;
      const k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 80, y: c.y + (rnd() - 0.5) * 36 }, s = 0.75 + rnd() * 0.45;
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 22 * s)) { put('limerock', p, { frame: Math.floor(rnd() * 3), scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 22 * s); }
      }
    }
    // Kalkfelsen auf den Plateaus
    for (let n = 0; n < 8; n++) {
      const p = randomLand((tx, ty) => isHigh(tx, ty));
      if (p && free(p.x, p.y, 22)) { put('limerock', p, { frame: 1, scale: 0.8, flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); }
    }
    // Büsche in den grünen Senken
    for (let n = 0; n < 14; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) && low(tx, ty));
      const s = 0.7 + rnd() * 0.35;
      if (p && free(p.x, p.y, 26 * s)) { put('bush', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 26 * s); }
    }
    // Grasbüschel
    for (let n = 0; n < 100; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
  },
});
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
module.exports.PALMS = PALMS;
