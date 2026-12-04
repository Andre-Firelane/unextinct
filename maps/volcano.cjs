// Kartentyp „Vulkan“ (Réunion, Piton de la Fournaise): schwarzer Sandstrand, Aschefelder, erkaltete Lavaströme
// (Basalt), Farnwiesen. In der Mitte der Vulkankegel (Plateau) mit Lavasee im Krater, dazu eine Terrasse.
// Lavabrocken, Farne, abgestorbene Bäume, dampfende Spalten (Fumarolen), wenige Palmen an der Küste.
// Tiere: 2 Riesenschildkröten (Generalisten); Plätze für Riesenskinke auf Basalt (Spezialist bei Sonne, kommt als Nächstes).
const { buildIsland } = require('./island.cjs');

const PALMS = 4;
// Farben: 0/1 schwarzer Sand, 2/3 Asche, 4/5 Farn, 6 Basalt (erkaltete Lava), 7 Lava
const TOPS = ['#5E5955', '#57524E', '#9A9187', '#918880', '#6E9A72', '#66926B', '#4A4644', '#E9763F'];
const LAVA = 7;

module.exports = buildIsland({
  N: 60, seed: 2024, radius: 21.5, lobes: 0.9,
  palette: { tops: TOPS, lavaTop: LAVA, scree: '#6C655F', screeL: '#A69D93', screeD: '#3F3A37', cliffL: '#5E5752', cliffR: '#4A4441', foam: '#C8E3DC', surf: '#9CC9BF', shallow: '#4FA59D', deep: '#3A968F', tallTop: '#5C8C62' },
  grassy: ({ cd, nz, c0 }, tx, ty) => cd(tx, ty) >= 3 && Math.hypot(tx - c0, ty - c0) > 10 && nz.grass(tx, ty) > 0.62,
  color: ({ cd, nz, c0, grassy }, tx, ty) => {
    const alt = nz.alt(tx * 1.7, ty * 1.3) > 0.68 ? 1 : 0;
    if (cd(tx, ty) <= 2) return 0 + alt;                                       // schwarzer Sand
    // erkaltete Lavaströme: Bänder, die vom Kegel strahlenförmig nach außen laufen
    const a = Math.atan2(ty - c0, tx - c0), d = Math.hypot(tx - c0, ty - c0);
    const flow = Math.abs(Math.sin(a * 3 + nz.big(tx, ty) * 2.4));
    if (d > 7 && flow < 0.16 + 0.05 * Math.sin(d * 0.7)) return 6;
    if (grassy(tx, ty)) return 4 + alt;                                        // Farn
    return 2 + alt;                                                            // Asche
  },
  // Vulkankegel in der Mitte, dazu eine kleinere Terrasse
  plateauCenters: ({ N, rnd, cd, c0 }) => {
    const out = [[Math.round(c0), Math.round(c0), 7.6]];
    for (let n = 0; n < 3000 && out.length < 2; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) < 7 || Math.hypot(tx - c0, ty - c0) < 15) continue;
      out.push([tx, ty, 4.4]);
    }
    return out;
  },
  // ein paar kleine Flecken hohen Grases in den Farnwiesen (eigener Zufall: alle anderen Plätze bleiben)
  tallGrass: ({ N, rnd, ok, grassy }) => {
    const out = [];
    for (let n = 0; n < 3000 && out.length < 3; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || !grassy(tx, ty) || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 10)) continue;
      out.push([tx, ty, 1.7 + rnd() * 1]);
    }
    return out;
  },
  // Lavasee im Krater des Kegels
  lava: ({ c0 }, pl, tx, ty) => pl.r > 6 && Math.hypot(tx - pl.cx, ty - pl.cy) < 2.4,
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
    for (let n = 0, k = 0; n < 400 && k < 6; n++) {
      const tx = 3 + Math.floor(rnd() * (N - 6)), ty = 3 + Math.floor(rnd() * (N - 6));
      const q = iso(tx, ty);
      if (cd(tx, ty) < 4 || grassy(tx, ty) || Math.hypot(q.x - lift.x, q.y - lift.y) < 260) continue;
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
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 420 && farFrom(p, spots.tortoise, 500)) { spots.tortoise.push(p); occupy(p.x, p.y, 80); }
    }
    // Skink-Plätze (für den nächsten Schritt): warme Felsen auf Asche, weit verteilt
    for (let n = 0; n < 2000 && spots.skink.length < 3; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && !isHigh(tx, ty) && !grassy(tx, ty));
      if (p && Math.hypot(p.x - lift.x, p.y - lift.y) > 300 && farFrom(p, spots.skink, 380) && farFrom(p, spots.tortoise, 200)) { spots.skink.push(p); occupy(p.x, p.y, 60); }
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
      const p = randomLand((tx, ty) => Math.hypot(tx - c0, ty - c0) < 13 && !isLava(tx, ty) && !grassy(tx, ty));
      if (p && free(p.x, p.y, 30)) { put('vent', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); }
      if (n > 40) break;
    }
    // wenige Palmen an der Küste
    for (let n = 0; n < 22; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 3);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Lavabrocken: überall verstreut, gern in Gruppen
    for (let g = 0; g < 26; g++) {
      const c = randomLand((tx, ty) => cd(tx, ty) >= 2 && !isLava(tx, ty));
      if (!c) continue;
      const k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 80, y: c.y + (rnd() - 0.5) * 36 }, s = 0.8 + rnd() * 0.45;
        if (onLandXY(p.x, p.y) && free(p.x, p.y, 22 * s)) { put('lavarock', p, { frame: Math.floor(rnd() * 3), scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 22 * s); }
      }
    }
    // Farne in den Farnwiesen
    for (let n = 0; n < 120; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty));
      if (p && free(p.x, p.y, 16)) { put('fern', p, { frame: rnd() < 0.3 ? 1 : 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 16); }
    }
    // abgestorbene Bäume auf der Asche
    for (let n = 0; n < 16; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && !grassy(tx, ty) && !isLava(tx, ty));
      if (p && free(p.x, p.y, 20)) { put('snag', p, { flip: rnd() < 0.5 }); occupy(p.x, p.y, 20); }
    }
    // Steine am schwarzen Strand
    for (let n = 0; n < 24; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) === 1);
      if (!p) continue;
      const s = 0.7 + rnd() * 0.4;
      if (free(p.x, p.y, 20 * s)) { put('lavarock', p, { frame: 1, scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20 * s); }
    }
    // Grasbüschel in den Farnwiesen und vereinzelt auf der Asche
    for (let n = 0; n < 160; n++) {
      const p = randomLand((tx, ty) => grassy(tx, ty) || (cd(tx, ty) >= 3 && rnd() < 0.1));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
    // Papageienschwarm (am Schluss, damit alle anderen Plätze bleiben): drei große abgestorbene Bäume auf der Asche. Der
    // Schwarmbaum steht 250–400 von einem Skink (der Alarm reicht bis dorthin), zwei Ausweichbäume 250–450 weiter
    spots.parrot = [];
    const ash = (tx, ty) => cd(tx, ty) >= 5 && !grassy(tx, ty) && !isHigh(tx, ty) && !isLava(tx, ty);   // nicht am Kartenrand
    const dSkink = (p) => Math.min(1e9, ...spots.skink.map((s) => Math.hypot(s.x - p.x, s.y - p.y)));
    const bigSnag = (p) => { const s = { x: p.x, y: p.y, scale: 1.8, flip: rnd() < 0.5 }; put('snag', s, { scale: s.scale, flip: s.flip }); occupy(p.x, p.y, 40); spots.parrot.push(s); };
    for (let n = 0; n < 4000 && !spots.parrot.length; n++) {
      const p = randomLand((tx, ty) => ash(tx, ty) && cd(tx, ty) >= 7);
      if (!p || Math.hypot(p.x - lift.x, p.y - lift.y) < 380 || dSkink(p) < 250 || dSkink(p) > 400 || !free(p.x, p.y, 50) || !farFrom(p, spots.tortoise, 230)) continue;
      const alts = [];
      for (let m = 0; m < 600 && alts.length < 2; m++) {
        const q = randomLand(ash);
        if (!q) continue;
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d < 250 || d > 450 || !free(q.x, q.y, 50) || !farFrom(q, alts, 200) || dSkink(q) < 200 || Math.hypot(q.x - lift.x, q.y - lift.y) < 300) continue;
        alts.push(q);
      }
      if (alts.length < 2) continue;
      for (const q of [p, ...alts]) bigSnag(q);
    }
  },
});
module.exports.PALMS = PALMS;
