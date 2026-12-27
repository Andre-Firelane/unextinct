// Kartentyp „Mammutsteppe“ (Eiszeit, plan.md 6d.4 und 6d.8): weite steppengelbe Ebene mit Schneeflecken, Findlingsgruppen
// (eine mit Felsspalt), Zwergweiden, trockene Grasbüschel und zwei Mammut-Trampelpfade (festgetreten, später leise).
// Keine Insel: Der Rand ist ein Gürtel aus Findlingen, Schneewehen und Lärchen (nicht begehbar), dahinter Nebel (Rand C).
// Boden und Objekte im klaren Grundlook A; das Licht macht später das Wetter (plan.md 6d.5).
// Tierplätze als Vorrat (noch keine Eiszeit-Arten im Spiel): mammoth, rhino (offen), crevice (Felsspalt, Löwen-Junges),
// catrock (Findling zum Dösen, Säbelzahnkatze), paths.lines (Pfade in Weltkoordinaten).
// Ein Schmelzwassersee zum Angeln (Andre, 9. Dezember 2026: jede Eiszeit-Karte braucht etwas Wasser): kaltes Blau,
// am Ufer ein Saum aus Eis, ein paar Schollen treiben darauf.
const { buildIsland, iso } = require('./island.cjs');

// 0–2 Steppengras, 3/4 Schnee, 5 Pfad, 6 Pfad im Schnee, 7/8 Randgürtel (verschneit, Gras)
const TOPS = ['#D8C27B', '#CEB46C', '#C4AA63', '#F3F5F3', '#E4EBEE', '#B39A68', '#D0D7DA', '#E9EEEF', '#D3C48E'];
const FOG = '#E9EDEE';
const SEEDS = [3301, 5813, 7741, 9127];

function make(seed) {
  // Mammut-Pfade: zwei geschwungene Linien quer über die Ebene (eigener Zufall, vor dem Bau der Insel bekannt)
  let s = seed * 31 + 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c0 = 19.5, trails = [];
  for (let k = 0; k < 2; k++) {
    const a = r() * Math.PI + k * Math.PI / 2, b = a + Math.PI + (r() - 0.5) * 0.9, R = 12.5, amp = 1.2 + r() * 1.2, fr = 4 + r() * 3, ph = r() * 6;
    const A = [c0 + Math.cos(a) * R, c0 + Math.sin(a) * R], B = [c0 + Math.cos(b) * R, c0 + Math.sin(b) * R];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L, pts = [];
    for (let t = 0; t <= 1.0001; t += 0.02) { const w = Math.sin(t * fr + ph) * amp * Math.sin(Math.PI * t); pts.push([A[0] + (B[0] - A[0]) * t + nx * w, A[1] + (B[1] - A[1]) * t + ny * w]); }
    trails.push(pts);
  }
  const dTrail = (x, y) => Math.min(...trails.flat().map(([a, b]) => Math.hypot(a - x, b - y)));
  const onTrail = (tx, ty) => dTrail(tx, ty) < 0.85;

  return buildIsland({
    N: 40, seed, radius: 14.5, lobes: 0.6, rampReach: 6,
    palette: { tops: TOPS, cliffL: '#A99A79', cliffR: '#8E8064', foam: '#FFFFFF', surf: FOG, shallow: '#9CCBCD', deep: '#5E98A6', tallTop: '#B99B4D', leafBase: '#B39A68' },
    grassy: ({ nz }, tx, ty) => nz.grass(tx, ty) > 0.6,
    snowTops: [3, 4, 6],                                   // Schnee und Pfad im Schnee: Fußstapfen
    color: ({ nz, cd }, tx, ty) => {
      const snow = nz.grass(tx * 1.3, ty * 1.3) < 0.36 || (cd(tx, ty) <= 1 && nz.small(tx, ty) < 0.5);
      if (onTrail(tx, ty)) return snow ? 6 : 5;
      if (snow) return nz.alt(tx * 2, ty) > 0.6 ? 4 : 3;
      const v = nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.72 ? 2 : v > 0.5 ? 1 : 0;
    },
    plateauCenters: () => [],
    // Schmelzwassersee: abseits der Pfade und der Kartenmitte (dort landet der Aufzug), nicht am Rand
    lagoon: ({ N, rnd, cd }) => {
      for (let n = 0; n < 4000; n++) {
        const tx = 6 + Math.floor(rnd() * (N - 12)), ty = 6 + Math.floor(rnd() * (N - 12));
        if (cd(tx, ty) < 6 || Math.hypot(tx - c0, ty - c0) < 7 || dTrail(tx, ty) < 5) continue;
        return [tx, ty, 3.3];
      }
      return null;
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 60 ? 7 : 8,
    },
    extraSpots: { mammoth: 5 },                  // Nashornplätze legt populate an (mit Schneehaufen)
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, spots, lift, N, onLandXY, tileOf }) => {
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const open = (tx, ty) => cd(tx, ty) >= 2 && !onTrail(tx, ty);
      const at = (tx, ty) => iso(tx, ty);
      spots.paths = { lines: trails.map((pts) => pts.filter((_, i) => i % 5 === 0).map(([a, b]) => { const p = at(a, b); return { x: Math.round(p.x), y: Math.round(p.y) }; })) };   // kein Feld: zählt nicht als Tierplatz
      spots.crevice = []; spots.catrock = [];
      // Findlingsgruppen: 6 Gruppen; in jeder zweiten zwei große Blöcke dicht beieinander mit Spalt (Platz dazwischen)
      const groups = [];
      for (let n = 0; n < 4000 && groups.length < 6; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && open(tx, ty));
        if (!p || dLift(p) < 300 || groups.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 260) || !free(p.x, p.y, 70)) continue;
        groups.push(p);
        const crev = groups.length % 2 === 1;
        if (crev) {
          put('erratic', { x: p.x - 30, y: p.y - 4 }, { frame: 2 }); put('erratic', { x: p.x + 34, y: p.y + 4 }, { frame: 0, flip: true });
          occupy(p.x - 30, p.y - 4, 40); occupy(p.x + 34, p.y + 4, 36);
          spots.crevice.push({ x: Math.round(p.x + 2), y: Math.round(p.y + 6) });
        } else {
          put('erratic', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 42);
          spots.catrock.push({ x: Math.round(p.x), y: Math.round(p.y) });
        }
        for (let m = 0, k = 0; m < 60 && k < 2; m++) {
          const a = rnd() * Math.PI * 2, d = 80 + rnd() * 40, q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
          if (!free(q.x, q.y, 30)) continue;
          put('erratic', q, { frame: 1, flip: rnd() < 0.5 }); occupy(q.x, q.y, 26); k++;
        }
      }
      // Zwergweiden, Steinchen, Grasbüschel
      for (let n = 0, k = 0; n < 600 && k < 16; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && open(tx, ty));
        if (p && dLift(p) > 160 && free(p.x, p.y, 26)) { put('willow', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 20); k++; }
      }
      // Wollnashorn-Plätze, jeder mit 2–3 großen Schneehaufen rundherum (Andre, 10. Dezember 2026: nur darin rennt es sich
      // fest; kleine Wehen und Weiden halten es nicht auf)
      spots.rhino = [];
      for (let n = 0; n < 3000 && spots.rhino.length < 4; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && open(tx, ty));
        if (!p || dLift(p) < 260 || !free(p.x, p.y, 60) || spots.rhino.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 320)) continue;
        const piles = [], a0 = rnd() * Math.PI * 2;
        for (let m = 0; m < 120 && piles.length < 3; m++) {
          const a = a0 + piles.length * 2.1 + (rnd() - 0.5) * 0.8, d = 150 + rnd() * 70;
          const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
          if (!onLandXY(q.x, q.y) || cd(...tileOf(q.x, q.y)) < 3 || dLift(q) < 200 || !free(q.x, q.y, 56) || piles.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 130)) continue;
          piles.push(q);
        }
        if (piles.length < 2) continue;
        for (const q of piles) { put('bigdrift', q, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 }); occupy(q.x, q.y, 52); }
        spots.rhino.push({ x: Math.round(p.x), y: Math.round(p.y) }); occupy(p.x, p.y, 60);
      }
      // ein paar kleine Schneewehen auch innen, mit Abstand zueinander (nur Schmuck)
      const drifts = [];
      for (let n = 0; n < 1500 && drifts.length < 10; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && open(tx, ty));
        if (!p || dLift(p) < 180 || !free(p.x, p.y, 40) || drifts.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 170)) continue;
        put('drift', p, { frame: drifts.length % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); drifts.push(p);
      }
      for (let n = 0, k = 0; n < 400 && k < 18; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 2);
        if (p && free(p.x, p.y, 10)) { put('pebble', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 8); k++; }
      }
      for (let n = 0; n < 160; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && !onTrail(tx, ty));
        if (p && free(p.x, p.y, 4)) put('steppetuft', p, { frame: n % 3, flip: rnd() < 0.5 });
      }
      // vereinzelte Deckung (Andre, 27. Dezember 2026: zum Anschleichen auf allen Karten): je etwa 130 auseinander
      { const cover = [];
        for (let m = 0; m < 6000 && cover.length < 20; m++) {
          const p = randomLand((tx, ty) => cd(tx, ty) >= 2);
          if (!p || dLift(p) < 160 || !free(p.x, p.y, 34) || cover.some((q) => Math.hypot(q.x - p.x, (q.y - p.y) * 2) < 130)) continue;
          if (cover.length % 2) put('willow', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 }); else put('erratic', p, { frame: 1, flip: rnd() < 0.5, scale: +(0.8 + rnd() * 0.3).toFixed(2) });
          occupy(p.x, p.y, 26); cover.push(p);
        } }
      // Randgürtel: dicht, nach außen lichter (der Nebel schluckt ihn); Findlinge und Schneewehen, dazwischen Lärchen
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) {
        const d = od(tx, ty);
        if (d < 1 || d > 4) continue;                  // weiter draußen ist schon fast alles Nebel
        for (let k = 0; k < 2; k++) {
          if (rnd() > (d <= 2 ? 0.75 : 0.45)) continue;
          const c = at(tx, ty), p = { x: c.x + (rnd() - 0.5) * 40, y: c.y + (rnd() - 0.5) * 20 };
          const w = rnd();
          if (w < 0.5) put('erratic', p, { frame: rnd() < 0.5 ? 2 : 0, flip: rnd() < 0.5, scale: +(0.9 + rnd() * 0.5).toFixed(2) });
          else if (w < 0.75) put('drift', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
          else put('larch', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        }
      }
      // Pfeifhasen-Baue (src/pika.js, Andre 11. Dezember 2026): kleine Geröllfelder aus Steinchen, in der Mitte der Bau
      // (das Loch zeichnet das Spiel). Zuletzt angelegt, damit sich der Rest der Karte nicht verschiebt.
      spots.pika = [];
      for (let n = 0; n < 3000 && spots.pika.length < 3; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && open(tx, ty));
        if (!p || dLift(p) < 240 || !free(p.x, p.y, 64) || spots.pika.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 320)) continue;
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * Math.PI * 2 + rnd() * 0.5, d = 24 + rnd() * 16, q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
          if (Math.abs(q.x - p.x - 20) < 14 && Math.abs(q.y - p.y - 6) < 8) continue;   // Platz für den Heuhaufen
          if (free(q.x, q.y, 6)) put('pebble', q, { frame: k % 2, flip: rnd() < 0.5 });
        }
        occupy(p.x, p.y, 56);
        spots.pika.push({ x: Math.round(p.x), y: Math.round(p.y) });
      }
    },
    // Bodenzeichen: runde Mammut-Fußspuren paarweise auf den Pfaden, Glitzern auf dem Harsch (Schnee)
    decals: ({ rnd, tileOf, isLand, lagoon }) => {
      const out = [];
      // See: Eissaum am Ufer (halbe Kachel zum Land hin), Schollen im offenen Wasser
      if (lagoon) {
        const pond = lagoon.tiles.filter(([a, b]) => !isLand(a, b));
        const ice = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        for (const [tx, ty] of pond) {
          const c = iso(tx, ty), cy = c.y + 10;
          const T = [c.x, cy - 16], R = [c.x + 32, cy], B = [c.x, cy + 16], L = [c.x - 32, cy];
          for (const [a, b, p1, p2] of [[1, 0, R, B], [-1, 0, L, T], [0, 1, B, L], [0, -1, T, R]]) {
            if (!isLand(tx + a, ty + b)) continue;
            // Streifen entlang der Kante zum Land, nach innen unregelmäßig (Ecken zur Mitte hin gezogen)
            const k1 = 0.3 + rnd() * 0.2, k2 = 0.3 + rnd() * 0.2, km = 0.42 + rnd() * 0.2;
            const toC = (p, k) => [p[0] + (c.x - p[0]) * k, p[1] + (cy - p[1]) * k];
            const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
            const pts = [p1, p2, toC(p2, k2), toC(m, km), toC(p1, k1)];
            out.push({ svg: `<polygon points="${ice(pts.map(([x, y]) => [x, y + 2]))}" fill="#BFDCE0"/><polygon points="${ice(pts)}" fill="#F2F7F7"/>`, box: [c.x - 34, cy - 18, c.x + 34, cy + 20] });
          }
        }
        const open = pond.filter(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([u, v]) => !isLand(a + u, b + v)));
        for (const [tx, ty] of open) {
          if (rnd() > 0.3) continue;
          const c = iso(tx, ty), x = c.x + (rnd() - 0.5) * 24, y = c.y + 10 + (rnd() - 0.5) * 10, w = 7 + rnd() * 7, h = w * 0.5;
          const pts = [[x - w, y], [x - w * 0.4, y - h], [x + w * 0.6, y - h * 0.8], [x + w, y + h * 0.1], [x + w * 0.3, y + h], [x - w * 0.6, y + h * 0.7]];
          out.push({ svg: `<polygon points="${ice(pts.map(([a, b]) => [a, b + 2]))}" fill="#7FB3BC"/><polygon points="${ice(pts)}" fill="#EEF5F6"/>`, box: [x - w - 1, y - h - 1, x + w + 1, y + h + 3] });
        }
      }
      for (const pts of trails) for (let i = 2; i < pts.length - 2; i += 2) {
        const [x, y] = pts[i], [x2, y2] = pts[i + 1], dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy) || 1, side = (i / 2) % 2 ? 0.25 : -0.25;
        const p = iso(x - dy / L * side, y + dx / L * side);
        const [tx, ty] = tileOf(p.x, p.y);
        if (!isLand(tx, ty)) continue;
        out.push({ svg: `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="5.5" ry="2.8" fill="#8F7A50" opacity="0.5"/>`, box: [p.x - 6, p.y - 3, p.x + 6, p.y + 3] });
      }
      return out;
    },
  });
}
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
