// Kartentyp „Vulkan“ (Réunion, Piton de la Fournaise): schwarzer Sandstrand, Aschefelder, erkaltete Lavaströme
// (Basalt), Farnwiesen. In der Mitte der Vulkankegel (Plateau) mit Lavasee im Krater, dazu eine Terrasse.
// Lavabrocken, Farne, abgestorbene Bäume, dampfende Spalten (Fumarolen), wenige Palmen an der Küste.
// Klein (40×40 Kacheln, seit 4. Dezember 2026). Tierplätze als Vorrat: 5 Skinke auf der Asche, 5 Schildkröten, Papageienbäume.
const { buildIsland } = require('./island.cjs');

const PALMS = 4;
// Farben: 0/1 schwarzer Sand, 2/3 Asche, 4/5 Farn, 6 Basalt (erkaltete Lava), 7 Lava
const TOPS = ['#5E5955', '#57524E', '#9A9187', '#918880', '#6E9A72', '#66926B', '#4A4644', '#E9763F'];
const LAVA = 7;

// Startwerte: je einer eine Insel dieses Typs (tools/build-art.cjs baut alle, die Lichtung nimmt eine davon)
const SEEDS = [3579, 7585, 6474, 1357];

const make = (seed) => buildIsland({
  N: 40, seed, radius: 14.5, lobes: 0.9, rampReach: 7,
  extraSpots: { tortoise: 5 },
  palette: { tops: TOPS, lavaTop: LAVA, scree: '#6C655F', screeL: '#A69D93', screeD: '#3F3A37', cliffL: '#5E5752', cliffR: '#4A4441', foam: '#C8E3DC', surf: '#9CC9BF', shallow: '#4FA59D', deep: '#3A968F', tallTop: '#5C8C62' },
  grassy: ({ cd, nz, c0 }, tx, ty) => cd(tx, ty) >= 3 && Math.hypot(tx - c0, ty - c0) > 7 && nz.grass(tx, ty) > 0.62,
  color: ({ cd, nz, c0, grassy }, tx, ty) => {
    const alt = nz.alt(tx * 1.7, ty * 1.3) > 0.68 ? 1 : 0;
    if (cd(tx, ty) <= 2) return 0 + alt;                                       // schwarzer Sand
    // erkaltete Lavaströme: Bänder, die vom Kegel strahlenförmig nach außen laufen
    const a = Math.atan2(ty - c0, tx - c0), d = Math.hypot(tx - c0, ty - c0);
    const flow = Math.abs(Math.sin(a * 3 + nz.big(tx, ty) * 2.4));
    if (d > 5 && flow < 0.16 + 0.05 * Math.sin(d * 0.7)) return 6;
    if (grassy(tx, ty)) return 4 + alt;                                        // Farn
    return 2 + alt;                                                            // Asche
  },
  // Vulkankegel in der Mitte, dazu eine kleinere Terrasse
  plateauCenters: ({ N, rnd, cd, c0 }) => {
    const out = [[Math.round(c0), Math.round(c0), 5.2]];
    for (let n = 0; n < 3000 && out.length < 2; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) < 5 || Math.hypot(tx - c0, ty - c0) < 10) continue;
      out.push([tx, ty, 3.2]);
    }
    return out;
  },
  // ein paar kleine Flecken hohen Grases in den Farnwiesen (eigener Zufall: alle anderen Plätze bleiben)
  tallGrass: ({ N, rnd, ok, grassy }) => {
    const out = [];
    for (let n = 0; n < 3000 && out.length < 2; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || !grassy(tx, ty) || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 10)) continue;
      out.push([tx, ty, 1.7 + rnd() * 1]);
    }
    return out;
  },
  // Lavasee im Krater des Kegels
  lava: ({ c0 }, pl, tx, ty) => pl.r > 4.5 && Math.hypot(tx - pl.cx, ty - pl.cy) < 1.8,
  // Geröll: ein Bogen um jeden Sonnenfelsen und um die Schildkröte in der Farnwiese, jeweils auf der Seite zum Aufzug hin
  // (der direkte Weg knirscht, außen herum geht es leise), dazu ein paar Flecken in den Aschefeldern
  scree: ({ spots, lift, tileOf, iso, rnd, N, cd, grassy }) => {
    const out = [];
    const ring = (p, r0, r1, span) => {
      const [cx, cy] = tileOf(p.x, p.y), toLift = Math.atan2(lift.y - p.y, lift.x - p.x);
      for (let tx = cx - 6; tx <= cx + 6; tx++) for (let ty = cy - 6; ty <= cy + 6; ty++) {
        const q = iso(tx, ty), dx = q.x - p.x, dy = (q.y - p.y) * 2, d = Math.hypot(dx, dy);
        let da = Math.abs(Math.atan2(q.y - p.y, q.x - p.x) - toLift); if (da > Math.PI) da = 2 * Math.PI - da;
        if (d > r0 && d < r1 && da < span / 2 && rnd() < 0.9) out.push([tx, ty]);
      }
    };
    for (const s of spots.skink) ring({ x: (s.x + s.rx) / 2, y: (s.y + s.ry) / 2 }, 62, 150, 3.9);
    for (const t of spots.tortoise) ring(t, 75, 150, 2.6);
    for (let n = 0, k = 0; n < 400 && k < 3; n++) {
      const tx = 3 + Math.floor(rnd() * (N - 6)), ty = 3 + Math.floor(rnd() * (N - 6));
      const q = iso(tx, ty);
      if (cd(tx, ty) < 4 || grassy(tx, ty) || Math.hypot(q.x - lift.x, q.y - lift.y) < 200) continue;
      k++;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 1.6 + rnd()) out.push([tx + a, ty + b]);
    }
    return out;
  },
  populate: ({ rnd, randomLand, put, free, occupy, onLandXY, cd, grassy, plateauSpot, plateaus, spots, lift, c0, isHigh, isLava, tileOf }) => {
    spots.tortoise = []; spots.skink = [];
    const farFrom = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    const colAt = (p) => { const [tx, ty] = tileOf(p.x, p.y); return { tx, ty }; };
    // Schildkröten: eine auf der Terrasse, eine in einer Farnwiese
    if (plateaus[1]) { const p = plateauSpot(plateaus[1]); if (p) { spots.tortoise.push({ x: p.x, y: p.y }); occupy(p.x, p.y, 70); } }
    for (let n = 0; n < 2000 && spots.tortoise.length < 2; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) && !isHigh(tx, ty));
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 260 && farFrom(p, spots.tortoise, 280)) { spots.tortoise.push(p); occupy(p.x, p.y, 80); }
    }
    // Skink-Plätze (Vorrat bis 5): warme Felsen auf Asche, verteilt
    for (let n = 0; n < 3000 && spots.skink.length < 5; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && !isHigh(tx, ty) && !grassy(tx, ty));
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 220 && farFrom(p, spots.skink, 220) && farFrom(p, spots.tortoise, 140)) { spots.skink.push(p); occupy(p.x, p.y, 60); }
    }
    // je Skink: Felsspalte (Wohnloch) und daneben ein Sonnenfelsen
    spots.skink = spots.skink.map((p) => {
      const r = { x: p.x + 40, y: p.y + 12 };
      put('crevice', p, { flip: rnd() < 0.5 }); put('baskrock', r);
      occupy(r.x, r.y, 40);
      return { x: p.x, y: p.y, rx: r.x, ry: r.y };
    });
    // Fumarolen rund um den Kegel und auf ihm
    for (let n = 0; n < 300 && n >= 0; n++) {
      const p = randomLand((tx, ty) => Math.hypot(tx - c0, ty - c0) < 9 && !isLava(tx, ty) && !grassy(tx, ty));
      if (p && free(p.x, p.y, 30)) { put('vent', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); }
      if (n > 20) break;
    }
    // wenige Palmen an der Küste
    for (let n = 0; n < 12; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 3);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Lavabrocken: überall verstreut, gern in Gruppen
    for (let g = 0; g < 12; g++) {
      const c = randomLand((tx, ty) => cd(tx, ty) >= 2 && !isLava(tx, ty));
      if (!c) continue;
      const k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 80, y: c.y + (rnd() - 0.5) * 36 }, s = 0.8 + rnd() * 0.45;
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 22 * s)) { put('lavarock', p, { frame: Math.floor(rnd() * 3), scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 22 * s); }
      }
    }
    // Farne in den Farnwiesen
    for (let n = 0; n < 55; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty));
      if (p && free(p.x, p.y, 16)) { put('fern', p, { frame: rnd() < 0.3 ? 1 : 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 16); }
    }
    // abgestorbene Bäume auf der Asche
    for (let n = 0; n < 7; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && !grassy(tx, ty) && !isLava(tx, ty));
      if (p && free(p.x, p.y, 20)) { put('snag', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 20); }
    }
    // Steine am schwarzen Strand
    for (let n = 0; n < 10; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) === 1);
      if (!p) continue;
      const s = 0.7 + rnd() * 0.4;
      if (free(p.x, p.y, 20 * s)) { put('lavarock', p, { frame: 1, scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20 * s); }
    }
    // Grasbüschel in den Farnwiesen und vereinzelt auf der Asche
    for (let n = 0; n < 70; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) || (cd(tx, ty) >= 3 && rnd() < 0.1));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
    // Papageienschwarm (am Schluss, damit alle anderen Plätze bleiben): drei große abgestorbene Bäume auf der Asche. Der
    // Schwarmbaum steht 250–400 von einem Skink (der Alarm reicht bis dorthin), zwei Ausweichbäume 250–450 weiter
    spots.parrot = [];
    const ash = (tx, ty) => cd(tx, ty) >= 4 && !grassy(tx, ty) && !isHigh(tx, ty) && !isLava(tx, ty);   // nicht am Kartenrand
    const dSkink = (p) => Math.min(1e9, ...spots.skink.map((s) => Math.hypot(s.x - p.x, s.y - p.y)));
    const bigSnag = (p) => { const s = { x: p.x, y: p.y, scale: 1.8, flip: rnd() < 0.5 }; put('snag', s, { scale: s.scale, flip: s.flip }); occupy(p.x, p.y, 40); spots.parrot.push(s); };
    for (let n = 0; n < 4000 && !spots.parrot.length; n++) {
      const p = randomLand((tx, ty) => ash(tx, ty) && cd(tx, ty) >= 5);
      if (!p || Math.hypot(p.x - lift.x, p.y - lift.y) < 260 || dSkink(p) < 170 || dSkink(p) > 380 || !free(p.x, p.y, 50) || !farFrom(p, spots.tortoise, 160)) continue;
      const alts = [];
      for (let m = 0; m < 600 && alts.length < 2; m++) {
        const q = randomLand(ash);
        if (!q) continue;
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d < 220 || d > 420 || !free(q.x, q.y, 50) || !farFrom(q, alts, 180) || dSkink(q) < 140 || Math.hypot(q.x - lift.x, q.y - lift.y) < 220) continue;
        alts.push(q);
      }
      if (alts.length < 2) continue;
      for (const q of [p, ...alts]) bigSnag(q);
    }
  },
});
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
module.exports.PALMS = PALMS;
