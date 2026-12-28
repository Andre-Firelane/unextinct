// Kartentyp „Felsküste“ (Eiszeit, plan.md 6d.2, Riesenalk): dunkler Basalt mit Schneeflecken und orangen Flechten.
// Meer an der Südseite (unten im Bild), es geht weit draußen in Nebel über; die übrigen Ränder sind ein Gürtel aus dunklen
// Felsen und Schneewehen wie in der Steppe. An der Wasserkante stehen Basaltsäulen unterschiedlich hoch im Wasser
// (Andre, 10. Dezember 2026: „die leichten Höhenstufen an der Wasserkante“); der Boden zum Laufen bleibt eben.
// Tierplätze: spots.auk (Uferkacheln, dort sitzen die Alke), spots.bay (Bucht: Wasserpunkte vor den Alken, dort
// zusätzliche Fischschatten).
const { buildIsland, iso } = require('./island.cjs');

// 0–2 Basaltboden, 3/4 Schnee, 5 Kies am Ufer, 6/7 Randgürtel
const TOPS = ['#7A7E80', '#6E7274', '#868A8B', '#F1F4F4', '#E2E8EA', '#8F9190', '#E2E8EA', '#73777A'];
const FOG = '#DDE4E7';
const SEEDS = [4409, 6271, 8053, 9931];

function make(seed) {
  let s = seed * 13 + 5;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const ph = r() * 10, amp = 2.5 + r() * 2, base = 47 + Math.floor(r() * 3);
  // Küstenlinie: Meer, wo tx + ty über einer wackelnden Grenze liegt (eine Bucht, wo die Welle tief geht)
  const shore = (tx, ty) => base + Math.sin((tx - ty) * 0.16 + ph) * amp + Math.sin((tx - ty) * 0.37 + ph * 2) * 1.2;
  const sea = (ctx, tx, ty) => tx + ty > shore(tx, ty);

  return buildIsland({
    N: 40, seed, radius: 15.5, lobes: 0.5, rampReach: 6,
    palette: { tops: TOPS, cliffL: '#3E4247', cliffR: '#34383C', foam: '#EAF4F7', surf: FOG, shallow: '#2F5F70', deep: '#234A58', tallTop: '#A99A5E', leafBase: '#6E7274' },
    grassy: () => false,
    snowTops: [3, 4, 6],
    sea,
    color: ({ nz, cd }, tx, ty) => {
      if (cd(tx, ty) <= 1 && sea(null, tx + 1, ty + 1)) return 5;          // Kiessaum an der Wasserkante
      if (nz.grass(tx * 1.2, ty * 1.2) < 0.3) return nz.alt(tx * 2, ty) > 0.6 ? 4 : 3;
      const v = nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.72 ? 2 : v > 0.5 ? 1 : 0;
    },
    plateauCenters: () => [],
    // zugefrorener Tümpel landeinwärts (Andre, 27. Dezember 2026: Labradorenten auch an der Küste; Löcher und Schollen macht src/duck.js)
    iceLake: true,
    lagoon: ({ rnd, cd }) => {
      for (let n = 0; n < 600; n++) {
        const cx = Math.round(8 + rnd() * 24), cy = Math.round(8 + rnd() * 24);
        if (cd(cx, cy) < 6 || cx + cy > base - 9) continue;   // weg vom Meer und vom Rand
        return [cx, cy, 2.6 + rnd() * 1.6];   // unterschiedlich groß (Andre)
      }
      return null;
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14, seaFrom: 5, seaSpan: 5,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 50 ? 6 : 7,
    },
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, spots, lift, N, tileOf, ld }) => {
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const at = (tx, ty) => iso(tx, ty);
      const isSea = (tx, ty) => sea(null, tx, ty);
      const landT = (tx, ty) => cd(tx, ty) >= 1 && !isSea(tx, ty);
      // Alkplätze: Uferkacheln (Meer davor), weit weg vom Aufzug, mit Abstand zueinander; Bucht = Wasserpunkt davor
      spots.auk = []; spots.bay = [];
      const shoreLand = [];
      for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) if (landT(tx, ty) && cd(tx, ty) === 1 && (isSea(tx + 1, ty) || isSea(tx, ty + 1) || isSea(tx + 1, ty + 1))) shoreLand.push([tx, ty]);
      for (let n = 0; n < 2000 && spots.auk.length < 4; n++) {
        const [tx, ty] = shoreLand[Math.floor(rnd() * shoreLand.length)] || [];
        if (tx == null) break;
        const p = at(tx, ty);
        if (dLift(p) < 300 || !free(p.x, p.y, 40) || spots.auk.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 260)) continue;
        spots.auk.push({ x: Math.round(p.x), y: Math.round(p.y) }); occupy(p.x, p.y, 40);
        const w = at(tx + 2.5, ty + 2.5);
        spots.bay.push({ x: Math.round(w.x), y: Math.round(w.y) });
      }
      // Basaltsäulen: im Wasser direkt vor dem Ufer (Meerkacheln mit Land daneben), dichte Reihe
      const shoreSea = [];
      for (let tx = -2; tx < N + 2; tx++) for (let ty = -2; ty < N + 2; ty++) {
        if (!isSea(tx, ty) || od(tx, ty) > 1) continue;
        if (!(landT(tx - 1, ty) || landT(tx, ty - 1) || landT(tx - 1, ty - 1))) continue;
        shoreSea.push([tx, ty]);
      }
      for (const [tx, ty] of shoreSea) {
        const c = at(tx, ty);
        if (rnd() < 0.45 || spots.bay.some((q) => Math.hypot(q.x - c.x, q.y - c.y) < 130)) continue;   // vor den Alken frei (sie hüpfen dort ins Wasser)
        put('basalt', { x: c.x + (rnd() - 0.5) * 16, y: c.y + 2 + (rnd() - 0.5) * 6 }, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 });
      }
      // Eisschollen draußen auf dem Meer
      for (let n = 0, k = 0; n < 2000 && k < 14; n++) {
        const tx = -4 + rnd() * (N + 8), ty = -4 + rnd() * (N + 8);
        const T = [Math.floor(tx), Math.floor(ty)];
        if (!isSea(...T) || od(...T) < 2 || od(...T) > 7) continue;
        const c = at(tx, ty);
        put('floe', c, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); k++;
      }
      // innen: dunkle Felsen, Treibholz am Ufer, Strandgras, Schneewehen, Steinchen
      for (let n = 0, k = 0; n < 2000 && k < 14; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 3);
        if (!p || dLift(p) < 220 || !free(p.x, p.y, 60)) continue;
        const f = rnd() < 0.3 ? 2 : Math.floor(rnd() * 2);
        put('darkrock', p, { frame: f, flip: rnd() < 0.5 }); occupy(p.x, p.y, [26, 20, 36][f]); k++;
      }
      for (let n = 0, k = 0; n < 1500 && k < 8; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 2 && isSea(tx + 2, ty + 2));
        if (!p || dLift(p) < 160 || !free(p.x, p.y, 30)) continue;
        put('driftwood', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 18); k++;
      }
      const drifts = [];
      for (let n = 0; n < 1500 && drifts.length < 8; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 3);
        if (!p || dLift(p) < 180 || !free(p.x, p.y, 40) || drifts.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 170)) continue;
        put('drift', p, { frame: drifts.length % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); drifts.push(p);
      }
      for (let n = 0, k = 0; n < 400 && k < 14; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 2);
        if (p && free(p.x, p.y, 10)) { put('pebble', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 8); k++; }
      }
      for (let n = 0; n < 120; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 1);
        if (p && free(p.x, p.y, 4)) put('shoregrass', p, { frame: n % 3, flip: rnd() < 0.5 });
      }
      // Büsche am Ufer des Tümpels (Enten: aus der Deckung aufnehmen, Andre 28. Dezember 2026)
      if (ld) for (let m = 0, k = 0; m < 3000 && k < 5; m++) {
        const p = randomLand((tx, ty) => ld(tx, ty) === 1);
        if (!p || !free(p.x, p.y, 26)) continue;
        put('willow', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 22); k++;
      }
      // vereinzelte Deckung (Andre, 27. Dezember 2026: zum Anschleichen auf allen Karten): je etwa 130 auseinander
      { const cover = [];
        for (let m = 0; m < 6000 && cover.length < 14; m++) {
          const p = randomLand((tx, ty) => cd(tx, ty) >= 2);
          if (!p || dLift(p) < 160 || !free(p.x, p.y, 34) || cover.some((q) => Math.hypot(q.x - p.x, (q.y - p.y) * 2) < 130)) continue;
          put('darkrock', p, { frame: cover.length % 2, flip: rnd() < 0.5 });
          occupy(p.x, p.y, 26); cover.push(p);
        } }
      // Randgürtel (nur an Land, das Meer bleibt frei): dunkle Felsen und Schneewehen, nach außen lichter
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) {
        const d = od(tx, ty);
        if (d < 1 || d > 4 || isSea(tx, ty)) continue;
        for (let k = 0; k < 2; k++) {
          if (rnd() > (d <= 2 ? 0.75 : 0.45)) continue;
          const c = at(tx, ty), p = { x: c.x + (rnd() - 0.5) * 40, y: c.y + (rnd() - 0.5) * 20 };
          if (isSea(...tileOf(p.x, p.y))) continue;
          if (rnd() < 0.65) put('darkrock', p, { frame: rnd() < 0.5 ? 2 : 0, flip: rnd() < 0.5, scale: +(0.9 + rnd() * 0.5).toFixed(2) });
          else put('drift', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        }
      }
    },
    // Bodenzeichen: orange Flechten auf dem Basalt (nicht auf Schnee)
    decals: ({ rnd, isLand }) => {
      const out = [];
      for (let n = 0; n < 140; n++) {
        const tx = Math.floor(rnd() * 40), ty = Math.floor(rnd() * 40);
        if (!isLand(tx, ty) || sea(null, tx, ty)) continue;
        const c = iso(tx + rnd() - 0.5, ty + rnd() - 0.5), w = 3 + rnd() * 6;
        out.push({ svg: `<ellipse cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" rx="${w.toFixed(1)}" ry="${(w * 0.45).toFixed(1)}" fill="#D88A3A" opacity="0.4"/>`, box: [c.x - w, c.y - w, c.x + w, c.y + w] });
      }
      return out;
    },
  });
}
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
