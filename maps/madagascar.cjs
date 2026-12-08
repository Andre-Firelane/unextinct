// Endling-Lichtung Madagaskar: hier lebt der Elefantenvogel (plan.md 4.8). Von Hand angeordnet, eine einzige Insel
// (nicht zufällig wie die anderen Kartentypen): in der Mitte ein Meer aus sehr hohem Gras, Affenbrotbäume und
// Tamarinden (Fruchtbäume) am Rand, eine Nestmulde auf einer kleinen Anhöhe, eine Wasserstelle, keine Nebentiere.
// Roter Lateritboden (die „rote Insel“). Die Landform kommt aus dem Baukasten (maps/island.cjs) mit festem Startwert.
// spots.endling: Stationen für Phase 1 (Fruchtbaum, Wasserstelle, Fruchtbaum), Nest, Ei, Weg der Ankunft.
const { buildIsland, iso } = require('./island.cjs');
const { C } = require('../stil-tests/chars.cjs');

const PALMS = 4;
// 0/1 heller Sand am Ufer, 2/3 trockene Savanne, 4/5 roter Laterit, 6 Anhöhe
const TOPS = ['#ECD7AE', '#E5CFA3', '#CDAA68', '#C6A260', '#C98159', '#BE7651', '#C27A55'];
const SEEDS = [7031];

// feste Lage (Kacheln, N = 40, Mitte 19,5): Grasmeer in der Mitte, Anhöhe mit Nest im Südosten, Wasserstelle im Nordosten
const SEA = [20, 21, 7.6];
const HILL = [27, 26, 2.8];
const WATER = [24, 12, 2.3];     // Teich-Rauschen im Baukasten reicht nur bis etwa Kachel 20 in ty, daher im Nordosten

const make = (seed) => buildIsland({
  N: 40, seed, radius: 15.5, lobes: 0.45, rampReach: 6, rampWidths: [3, 3],
  palette: { tops: TOPS, cliffL: '#B98366', cliffR: '#9E6B53', foam: C.foam, surf: '#A5D7CB', shallow: C.shallow, deep: C.deep, tallTop: '#8E7A34', leafBase: '#8E6A45' },
  tallColor: 'savanna',
  grassy: ({ cd, nz }, tx, ty) => cd(tx, ty) >= 3 && nz.grass(tx, ty) > 0.55,
  color: ({ cd, nz, grassy, isHigh, ld }, tx, ty) => {
    const alt = nz.alt(tx * 1.7, ty * 1.3) > 0.62 ? 1 : 0;
    if (isHigh && isHigh(tx, ty)) return 6;
    if (cd(tx, ty) <= 2 || (ld && ld(tx, ty) <= 1)) return 0 + alt;            // Sand an Küste und Wasserstelle
    if (grassy(tx, ty)) return 2 + alt;                                         // Savanne
    return 4 + alt;                                                             // roter Boden
  },
  plateauCenters: () => [HILL],
  lagoon: () => WATER,
  // das Grasmeer und zwei kleinere Flecken an seinem Rand (zum Versteckspiel beim Folgen)
  tallGrass: () => [SEA, [9, 19, 3.2], [18, 31, 2.6]],
  populate: ({ rnd, randomLand, put, free, occupy, onLandXY, cd, isHigh, isTall, spots, lift, lagoon, plateaus, tileOf, ld }) => {
    const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
    const low = (tx, ty) => !isHigh(tx, ty) && !isTall(tx, ty) && (!ld || ld(tx, ty) >= 2);
    const at = (tx, ty, dx = 0, dy = 0) => { const p = iso(tx, ty); return { x: p.x + dx, y: p.y + dy }; };
    const near = (p, d) => { for (let n = 0; n < 200; n++) { const a = rnd() * Math.PI * 2, r = rnd() * d; const q = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.5 }; const [tx, ty] = tileOf(q.x, q.y); if (onLandXY(q.x, q.y) && low(tx, ty) && free(q.x, q.y, 46)) return q; } return null; };
    spots.endling = {};
    // Nest oben auf der Anhöhe (Mitte)
    const hill = plateaus[0];
    const hc = hill && hill.tiles.length ? hill.tiles.reduce((a, [tx, ty]) => { const p = iso(tx, ty); return { x: a.x + p.x / hill.tiles.length, y: a.y + p.y / hill.tiles.length }; }, { x: 0, y: 0 }) : at(...HILL);
    put('ebnest', hc); occupy(hc.x, hc.y, 40);
    spots.endling.nest = { x: Math.round(hc.x), y: Math.round(hc.y) };
    // Stationen (quer übers Grasmeer): 1 Tamarinde im Südwesten, 2 Wasserstelle im Nordosten, 3 Tamarinde im Osten; je ein Platz davor
    const tam = [];
    for (const [tx, ty] of [[12, 28], [31, 19]]) {
      const p = near(at(tx, ty), 50);
      if (!p) continue;
      put('tamarind', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 50); tam.push(p);
    }
    const stand = (p, dx, dy) => ({ x: Math.round(p.x + dx), y: Math.round(p.y + dy) });
    const bank = lagoon ? stand(lagoon, -40, 60) : at(20, 14);
    spots.endling.stations = [tam[0] && stand(tam[0], 56, 30), bank, tam[1] && stand(tam[1], -56, 30)].filter(Boolean);
    // Ei: unten am Hang im Gras (Phase 2). Ankunft: der Vogel kommt von links durch den westlichen Grasfleck (erst außerhalb
    // des Bilds, man hört nur die Schritte, dann kriecht sein langer Schatten nach rechts oben ins Bild und über Ivy), bleibt
    // gut 300 entfernt und biegt dann ins Grasmeer
    // Ei (Phase 2): westlich unter der Anhöhe im Gras; es ist die Rampe im Süden hinuntergerollt (lane: platte Spur dorthin).
    // Der Vogel wartet nervös unten am Hang (watch). Hinauf geht es nur über die Rampe im Süden (ramp: Fuß, oben).
    spots.endling.egg = at(22, 28);
    spots.endling.lane = [at(28.3, 30.3), at(25.5, 29.6), at(23.5, 28.8), at(22, 28)];
    spots.endling.watch = at(20.6, 26.4);
    spots.endling.ramp = [at(28.3, 30.4), at(28.3, 28.4)];
    // Ei, Spur und Rampe frei halten (sonst steht ein Affenbrotbaum davor und das Ei ist nicht zu sehen)
    for (const p of [spots.endling.egg, ...spots.endling.lane]) occupy(p.x, p.y, 70);
    // Wasserstelle (sein Platz bei Nacht, Phase 3): kein Baum davor, der stört die ganze Szene (Andre)
    if (bank) occupy(bank.x, bank.y, 200);   // Abstand zählt in y doppelt: 200 hält auch die Bäume schräg davor fern
    spots.endling.arrive = [stand(lift, -570, 114), stand(lift, -255, 122), stand(lift, -130, 202), stand(at(SEA[0], SEA[1]), 0, -40)];
    // Affenbrotbäume am Rand (Ring, nicht am Aufzug)
    for (let n = 0, k = 0; n < 4000 && k < 11; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && cd(tx, ty) <= 7 && low(tx, ty));
      if (p && dLift(p) > 160 && free(p.x, p.y, 70)) { put('baobab', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 60); k++; }
    }
    // Büsche und Felsen verstreut, Palmen nur am Strand
    for (let n = 0; n < 12; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty)), s = 0.7 + rnd() * 0.35;
      if (p && free(p.x, p.y, 26 * s)) { put('bush', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 26 * s); }
    }
    for (let n = 0; n < 8; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty)), s = 0.75 + rnd() * 0.4;
      if (p && free(p.x, p.y, 20 * s)) { put('rock', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20 * s); }
    }
    for (let n = 0; n < 10; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 2);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    for (let n = 0; n < 90; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && low(tx, ty));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
  },
});
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
module.exports.PALMS = PALMS;
