// Kartentyp „Ebenholzwald“ (Mauritius): dichter, dunkler Wald aus Ebenholzbäumen auf schattigem Waldboden, dazwischen
// sonnige Lichtungen (hell, Blumen, ein paar Flecken hohen Grases), ein felsiger Hügel (Plateau), Palmen nur an der Küste.
// Riesenlemur: je Lemur ein großer Ebenholzbaum und zwei niedrige Plätze in Sichtweite (Baumstumpf, umgestürzter Stamm,
// junger Baum); rundherum Laub, das beim Drüberlaufen knackt (wie das Geröll auf dem Vulkan).
// Klein (40×40 Kacheln, seit 4. Dezember 2026). Tierplätze als Vorrat: bis 3 Lemur-Bäume, 6 Dodos, 5 Schildkröten.
const { buildIsland } = require('./island.cjs');
const { C } = require('../stil-tests/chars.cjs');
const { EBONY, SEAT } = require('../stil-tests/forest.cjs');

const PALMS = 4;
// Farben: 0/1 Sand, 2/3 Waldboden (schattig), 4/5 Lichtung (sonnig), 6 Fels (Hügel)
const TOPS = ['#E6DAB2', '#DED1A8', '#4F7650', '#4A714C', '#8DB36A', '#84AA63', '#7C8A6E'];

// Startwerte: je einer eine Insel dieses Typs (tools/build-art.cjs baut alle, die Lichtung nimmt eine davon)
const SEEDS = [1802, 2913, 3317, 7753];

const make = (seed) => buildIsland({
  N: 40, seed, radius: 14.5, lobes: 0.7, rampReach: 7,
  extraSpots: { dodo: 6, tortoise: 5 },
  palette: { tops: TOPS, cliffL: '#8C8A78', cliffR: '#706E60', foam: C.foam, surf: '#A5D7CB', shallow: C.shallow, deep: C.deep,
    tallTop: '#6E9A52', scree: '#5E6A45', screeL: '#C8964F', screeM: '#A8733A', screeD: '#7A5432', twig: '#5A3F2B', screeLeaves: true },
  tallColor: 'green',
  // Lichtungen: hell und offen, mitten im Wald
  grassy: ({ cd, nz }, tx, ty) => cd(tx, ty) >= 4 && nz.grass(tx, ty) > 0.66,
  color: ({ cd, nz, grassy, isHigh }, tx, ty) => {
    const alt = nz.alt(tx * 1.7, ty * 1.3) > 0.68 ? 1 : 0;
    if (isHigh && isHigh(tx, ty)) return 6;
    if (cd(tx, ty) <= 2) return 0 + alt;
    if (grassy(tx, ty)) return 4 + alt;
    return 2 + alt;
  },
  // ein felsiger Hügel
  plateauCenters: ({ N, rnd, cd }) => {
    for (let n = 0; n < 4000; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) >= 6) return [[tx, ty, 3.3]];
    }
    return [];
  },
  // wenig hohes Gras, nur auf Lichtungen
  tallGrass: ({ N, rnd, ok, grassy }) => {
    const out = [];
    for (let n = 0; n < 3000 && out.length < 3; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || !grassy(tx, ty) || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 8)) continue;
      out.push([tx, ty, 1.8 + rnd() * 1.1]);
    }
    return out;
  },
  populate: ({ rnd, randomLand, put, free, occupy, onLandXY, cd, grassy, plateauSpot, plateaus, spots, lift, isHigh, isTall, tileOf, iso }) => {
    spots.dodo = []; spots.tortoise = []; spots.lemur = [];
    const farFrom = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
    const floor = (tx, ty) => cd(tx, ty) >= 4 && !grassy(tx, ty) && !isHigh(tx, ty) && !isTall(tx, ty);
    const flat = (p) => { const [tx, ty] = tileOf(p.x, p.y); return onLandXY(p.x, p.y) && !isHigh(tx, ty) && cd(tx, ty) >= 3; };
    // Riesenlemuren: großer Baum im Wald, zwei niedrige Plätze auf verschiedenen Seiten (3–5 Kacheln weg)
    const LOW = ['stump', 'log', 'sapling'];
    for (let n = 0; n < 4000 && spots.lemur.length < 3; n++) {
      const p = randomLand(floor);
      if (!p || dLift(p) < 250 || !farFrom(p, spots.lemur, 340) || !free(p.x, p.y, 90)) continue;
      const seats = [], a0 = rnd() * Math.PI * 2;
      for (let k = 0; k < 2; k++) {
        for (let m = 0; m < 12; m++) {
          const a = a0 + k * Math.PI + (rnd() - 0.5) * 1.4, d = 110 + rnd() * 50;
          const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
          if (!flat(q) || !free(q.x, q.y, 34)) continue;
          seats.push({ ...q, kind: LOW[(spots.lemur.length * 2 + k) % 3] });
          break;
        }
      }
      if (seats.length < 2) continue;
      put('ebony', p, { frame: 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 40);
      for (const s of seats) { put(s.kind, s, { flip: s.kind === 'log' ? false : rnd() < 0.5 }); occupy(s.x, s.y, s.kind === 'log' ? 44 : 28); }
      spots.lemur.push({ x: p.x, y: p.y, trunkY: EBONY[0].h, seats: seats.map((s) => ({ x: Math.round(s.x), y: Math.round(s.y), kind: s.kind, h: SEAT[s.kind] })) });
    }
    // Schildkröten (Vorrat bis 5): auf den Lichtungen oder am Waldrand, eine auf dem Hügel
    if (plateaus[0]) { const p = plateauSpot(plateaus[0]); if (p) { spots.tortoise.push({ x: p.x, y: p.y }); occupy(p.x, p.y, 70); } }
    for (let n = 0; n < 4000 && spots.tortoise.length < 5; n++) {
      const p = randomLand((tx, ty) => (grassy(tx, ty) || (n > 1500 && cd(tx, ty) >= 3)) && !isHigh(tx, ty) && !isTall(tx, ty));
      if (p && dLift(p) > 240 && farFrom(p, spots.lemur, 180) && farFrom(p, spots.tortoise, 240)) { spots.tortoise.push(p); occupy(p.x, p.y, 80); }
    }
    // Dodos (Vorrat 6): drei Grüppchen zu zweit, das erste nicht weit vom Aufzug
    for (let g = 0; g < 3; g++) {
      const group = [];
      for (let n = 0; n < 4000 && group.length < 2; n++) {
        const p = randomLand((tx, ty) => (grassy(tx, ty) || cd(tx, ty) >= 3) && !isHigh(tx, ty) && !isTall(tx, ty));
        if (!p || dLift(p) < 200 || (g === 0 && dLift(p) > 560) || !farFrom(p, spots.tortoise, 140) || !farFrom(p, spots.lemur, 160)) continue;
        if (!group.length && !farFrom(p, spots.dodo, 260)) continue;
        if (group.length && (Math.hypot(p.x - group[0].x, p.y - group[0].y) > 200 || !farFrom(p, group, 90))) continue;
        group.push(p); occupy(p.x, p.y, 60);
      }
      spots.dodo.push(...group);
    }
    // Ebenholzbäume: dichter Wald auf dem Waldboden (nicht auf Lichtungen)
    for (let n = 0; n < 190; n++) {
      const p = randomLand(floor);
      if (p && free(p.x, p.y, 30)) { put('ebony', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); }
    }
    // Palmen an der Küste (dort hängen Flughunde)
    for (let n = 0; n < 20; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 3);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // junge Bäume, Stümpfe und Stämme verstreut im Wald und am Rand der Lichtungen
    for (let n = 0; n < 26; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && !isHigh(tx, ty) && !isTall(tx, ty));
      const k = LOW[Math.floor(rnd() * 3)], r = k === 'log' ? 44 : 26;
      if (p && free(p.x, p.y, r)) { put(k, p, { flip: k === 'log' ? false : rnd() < 0.5 }); occupy(p.x, p.y, r); }
    }
    // Farne und Büsche im Wald
    for (let n = 0; n < 70; n++) {
      const p = randomLand(floor);
      if (p && free(p.x, p.y, 16)) { put('fern', p, { frame: rnd() < 0.4 ? 1 : 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 16); }
    }
    for (let n = 0; n < 14; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && !isHigh(tx, ty));
      const s = 0.7 + rnd() * 0.35;
      if (p && free(p.x, p.y, 26 * s)) { put('bush', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 26 * s); }
    }
    // Steine auf dem Hügel und am Ufer
    for (let n = 0; n < 14; n++) {
      const p = randomLand((tx, ty) => isHigh(tx, ty) || cd(tx, ty) === 1);
      const s = 0.7 + rnd() * 0.4;
      if (p && free(p.x, p.y, 20 * s)) { put('rock', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20 * s); }
    }
    // Blumen und Grasbüschel auf den Lichtungen
    for (let g = 0; g < 10; g++) {
      const c = randomLand((tx, ty) => grassy(tx, ty));
      if (!c) continue;
      const v = rnd() < 0.5 ? 0 : rnd() < 0.5 ? 1 : 2, k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 70, y: c.y + (rnd() - 0.5) * 30 };
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 14)) { put('flowers', p, { variant: v, flip: rnd() < 0.5 }); occupy(p.x, p.y, 14); }
      }
    }
    for (let n = 0; n < 100; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) || (cd(tx, ty) >= 2 && rnd() < 0.08));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
    // Makaken: eine Palme am Rand der Lichtung mit der Schildkröte und eine zweite 400–550 weiter (am Schluss, damit alles andere bleibt)
    const t0 = spots.tortoise[1] || spots.tortoise[0], ring = (c, d0, d1) => {
      for (let m = 0; m < 300; m++) {
        const a = rnd() * Math.PI * 2, d = d0 + rnd() * (d1 - d0), q = { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d * 0.5 };
        if (flat(q) && free(q.x, q.y, 34)) { put('palm', q, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(q.x, q.y, 34); return q; }
      }
      return null;
    };
    if (t0) { const near = ring(t0, 120, 190); if (near) ring(t0, 420, 540); }
  },
  // Laub: Bögen um jeden Lemur-Baum mit leisen Lücken (dort holt man ihn mit Krach herunter), dazu Flecken unter den Bäumen
  scree: ({ spots, lift, iso, rnd, N, cd, grassy, isHigh, leafRing }) => {
    const out = [];
    for (const l of spots.lemur) out.push(...leafRing(l));
    for (let n = 0, k = 0; n < 600 && k < 5; n++) {
      const tx = 3 + Math.floor(rnd() * (N - 6)), ty = 3 + Math.floor(rnd() * (N - 6));
      const q = iso(tx, ty);
      if (cd(tx, ty) < 4 || grassy(tx, ty) || isHigh(tx, ty) || Math.hypot(q.x - lift.x, q.y - lift.y) < 220) continue;
      k++;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 1.4 + rnd()) out.push([tx + a, ty + b]);
    }
    return out;
  },
});
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
module.exports.PALMS = PALMS;
