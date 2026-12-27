// Kartentyp „Gletscherrand“ (Eiszeit, plan.md 6d.4, Look C „Weißes Schneefeld“, stil-tests/eis-gletscher.cjs): fast alles
// weiß mit bläulichen Schatten. An einer Seite (links oder rechts, nie im Norden: dort steht die Plattform) ist der Rand
// die Gletscherzunge: Eisblöcke, Kachel an Kachel und verschieden hoch, bilden eine eckige Wand mit Stufen. Davor ein
// Gürtel aus grauem Moränen-Geröll mit den Pfeifhasen-Bauen. Ein Schmelzwassersee zum Angeln vor dem Eis, Findlinge
// (Dösplätze der Säbelzahnkatze), große Schneewehen (Wollnashorn). An den übrigen Seiten Findlinge, Wehen und Nebel wie
// in der Steppe. Aus einem Eistor in der Wand kommt ein Schmelzwasserbach, fließt durch den See und auf der anderen Seite
// in den Nebel hinaus (Furten aus Steinplatten).
// Tiere: Wollnashorn, Säbelzahnkatze, Riesenpfeifhase (Teratorn später).
const { buildIsland, iso } = require('./island.cjs');

// 0–2 Schnee (weiß, bläulich), 3 dürres Gras, 4 Harsch, 5/6 Moräne, 7 Randgürtel Schnee, 8 Randgürtel Eis (unter der Wand)
const TOPS = ['#F3F6F7', '#E6EDF0', '#D7E2E8', '#D6D3B8', '#E9EEF0', '#A3A6A8', '#94979A', '#EDF2F5', '#DCEBF0'];
const FOG = '#EDF2F5';
const SEEDS = [5521, 6833, 7349, 8861];
const c0 = 19.5;
// Seite der Gletscherzunge in Kachelrichtungen (315 = rechts im Bild, 135 = links)
const SIDES = [315, 135];
const angDiff = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; };
const deg = (d) => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
const LAKE_R = 3.0;
const inLake = (cx, cy) => (tx, ty) => Math.hypot((tx - cx) * 0.9, (ty - cy) * 1.2) < LAKE_R;

function make(seed) {
  const gAng = SIDES[SEEDS.indexOf(seed) % 2 === 1 ? 1 : 0];
  const ang = (tx, ty) => Math.atan2(ty - c0, tx - c0) * 180 / Math.PI;
  const toIce = (tx, ty, w = 55) => angDiff(ang(tx, ty), gAng) < w;          // in Richtung Gletscher
  const [gx, gy] = [Math.cos(gAng * Math.PI / 180), Math.sin(gAng * Math.PI / 180)];
  // Bach: aus dem Eistor (Gletscherseite) in den See, dann zu einer anderen Seite hinaus (nie im Norden, 225: dort die Plattform)
  const outs = gAng === 315 ? [90, 135] : [0, 315];
  let plan = null;
  return buildIsland({
    N: 40, seed, radius: 15.5, lobes: 0.6, rampReach: 6,   // 15.5 statt 14.5: so groß wie die Inselkarten (im Mittel etwa 680 Kacheln; See und Bach brauchen Platz)
    palette: { tops: TOPS, cliffL: '#B9C7CE', cliffR: '#9FB0B9', foam: '#FFFFFF', surf: FOG, shallow: '#7FC3D2', deep: '#2F8AA0', tallTop: '#C9C4A2', leafBase: '#A3A6A8' },
    grassy: ({ nz }, tx, ty) => nz.grass(tx, ty) > 0.78,
    snowTops: [0, 1, 2, 4, 7, 8],
    color: ({ nz, cd }, tx, ty) => {
      // Moräne: am Rand zum Gletscher, nach innen ausgefranst
      if (toIce(tx, ty, 62) && cd(tx, ty) <= 2 + Math.round((nz.small(tx, ty) - 0.3) * 4)) return (tx * 7 + ty * 3) % 5 < 2 ? 6 : 5;
      const v = nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.74 ? 2 : v > 0.56 ? 1 : v < 0.2 ? 4 : 0;
    },
    plateauCenters: () => [],
    // Schmelzwassersee: vor dem Gletscher, nicht am Rand, nicht in der Kartenmitte (dort landet der Aufzug)
    lagoon: ({ N, rnd, cd, isLand }) => {
      const edgePt = (d) => { const [dx, dy] = deg(d); let t = 4; while (t < 30 && isLand(Math.round(c0 + dx * t), Math.round(c0 + dy * t))) t += 0.5; return [c0 + dx * (t + 5), c0 + dy * (t + 5)]; };
      const S = edgePt(gAng), E = edgePt(outs[Math.floor(rnd() * 2)]);
      for (let n = 0; n < 4000; n++) {
        const k = 4 + rnd() * 5, tx = Math.round(c0 + gx * k + (rnd() - 0.5) * 10), ty = Math.round(c0 + gy * k + (rnd() - 0.5) * 10);
        if (tx < 6 || ty < 6 || tx > N - 7 || ty > N - 7 || cd(tx, ty) < 5 || Math.hypot(tx - c0, ty - c0) < 7) continue;
        plan = { S, E, lake: [tx, ty] };
        return [tx, ty, LAKE_R + 1, inLake(tx, ty)];
      }
      return null;
    },
    // Bach wie im Schmelzwassertal (maps/valley.cjs): Quelle im Eistor → See → Mündung im Nebel, zwei Furten unterhalb des Sees
    river: ({ rnd, ld, isLand }) => {
      if (!plan) return null;
      const { S, E, lake } = plan;
      const path = [], wd = [];
      const walk = (from, to, w0, skipLake) => {
        let [x, y] = from;
        const ph = rnd() * 6;
        for (let i = 0; i < 300; i++) {
          const dg = Math.hypot(to[0] - x, to[1] - y);
          if (dg < 0.6) break;
          const inside = ld(Math.round(x), Math.round(y)) === 0;
          if (!(skipLake && inside)) { path.push([x, y]); wd.push(w0); }
          if (!skipLake && inside && dg < LAKE_R * 0.9) break;
          const a = Math.atan2(to[1] - y, to[0] - x) + Math.sin(i * 0.16 + ph) * 0.7 * Math.min(1, dg / 6);
          x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5;
        }
      };
      walk(S, lake, 0.9, false);
      const nIn = path.length;
      walk(lake, E, 1.1, true);
      const tiles = new Set();
      path.forEach(([px, py], i) => {
        const w = wd[i], R = Math.ceil(w) + 1;
        for (let tx = Math.round(px) - R; tx <= Math.round(px) + R; tx++) for (let ty = Math.round(py) - R; ty <= Math.round(py) + R; ty++) {
          if (ld(tx, ty) === 0) continue;
          if (Math.hypot(tx - px, ty - py) <= w) tiles.add(`${tx},${ty}`);
        }
      });
      const inRiver = (tx, ty) => tiles.has(`${tx},${ty}`);
      const crossings = [], L = path.length;
      const fordAt = [Math.floor(nIn * 0.55), nIn + Math.floor((L - nIn) * 0.35), nIn + Math.floor((L - nIn) * 0.75)];
      for (const fi0 of fordAt) {
        let done = false;
        for (const dd of [0, 2, -2, 4, -4, 6, -6, 8, -8]) {
          const fi = fi0 + dd;
          if (done || fi < 2 || fi > L - 3) continue;
          const [px, py] = path[fi], [ax, ay] = path[fi + 2], [bx, by] = path[fi - 2];
          const dl = Math.hypot(ax - bx, ay - by) || 1, ux = (ax - bx) / dl, uy = (ay - by) / dl;
          const cr = [];
          for (const key of tiles) {
            const [tx, ty] = key.split(',').map(Number);
            if (Math.abs((tx - px) * ux + (ty - py) * uy) <= 0.72 && Math.hypot(tx - px, ty - py) <= wd[fi] + 1.2) cr.push([tx, ty]);
          }
          const nx = -uy, ny = ux, end = (sg) => {
            let d = 0;
            while (d < 8 && inRiver(Math.round(px + nx * sg * (d + 0.5)), Math.round(py + ny * sg * (d + 0.5)))) d += 0.25;
            return [px + nx * sg * (d + 0.9), py + ny * sg * (d + 0.9)];
          };
          const a = end(-1), b = end(1);
          if (!cr.length || Math.hypot(px - lake[0], py - lake[1]) < LAKE_R + 3 || crossings.some((c) => Math.hypot(c.at[0] - px, c.at[1] - py) < 6)) continue;
          if (!isLand(Math.round(a[0]), Math.round(a[1])) || !isLand(Math.round(b[0]), Math.round(b[1]))) continue;
          crossings.push({ kind: 'stones', tiles: cr, a, b, flow: [ux, uy], at: [px, py] });
          done = true;
        }
      }
      for (const c of crossings) for (const [tx, ty] of c.tiles) tiles.delete(`${tx},${ty}`);
      plan.path = path;
      return { tiles: [...tiles].map((s) => s.split(',').map(Number)), source: null, crossings, path, widths: wd, pool: lake, meadow: null };
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14,
      color: (ctx, tx, ty) => (toIce(tx, ty) ? 8 : ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 70 ? 7 : 4),
    },
    extraSpots: {},
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, spots, lift, N, onLandXY, tileOf, isPond }) => {
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const openG = (tx, ty) => cd(tx, ty) >= 2;
      const at = (tx, ty) => iso(tx, ty);
      spots.catrock = [];
      // Gletscherwand: ein Eisblock je Kachel im Randgürtel auf der Gletscherseite, vorn niedriger, hinten höher (Stufen)
      // Eistor: dort, wo der Bach aus der Wand kommt (2 Kacheln tief im Randgürtel, vor dem dichten Nebel); davor bleibt die Wand offen
      const gate = plan && plan.path ? plan.path.find(([x, y]) => od(Math.round(x), Math.round(y)) <= 2) : null;
      const gT = gate && [Math.round(gate[0]), Math.round(gate[1])];
      if (gT) put('icegate', at(gT[0], gT[1]), { flip: gAng === 135 });
      const open = (tx, ty) => isPond(tx, ty) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => isPond(tx + a, ty + b));
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) {
        const d = od(tx, ty);
        if (d < 1 || d > 6 || !toIce(tx, ty)) continue;
        if (gT && tx === gT[0] && ty === gT[1]) continue;
        if (d < 3 && open(tx, ty)) continue;                        // vor dem Tor: Bach statt Eis
        if (gT && d < od(gT[0], gT[1]) && Math.hypot(tx - gT[0], ty - gT[1]) <= 2.3) continue;   // freie Sicht aufs Tor
        const h = ((((tx + 11) * 2654435761) ^ ((ty + 7) * 40503)) >>> 0) % 100;
        const frame = d <= 1 ? (h < 70 ? 0 : 1) : d <= 3 ? (h < 25 ? 3 : h < 70 ? 1 : 2) : 2;
        put('icewall', at(tx, ty), { frame });
      }
      // Findlingsgruppen: 4 Gruppen, der große Block ist ein Dösplatz der Säbelzahnkatze
      const groups = [];
      for (let n = 0; n < 4000 && groups.length < 4; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && openG(tx, ty));
        if (!p || dLift(p) < 300 || groups.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 280) || !free(p.x, p.y, 70)) continue;
        groups.push(p);
        put('erratic', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 42);
        spots.catrock.push({ x: Math.round(p.x), y: Math.round(p.y) });
        for (let m = 0, k = 0; m < 60 && k < 2; m++) {
          const a = rnd() * Math.PI * 2, d = 80 + rnd() * 40, q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
          if (!free(q.x, q.y, 30)) continue;
          put('erratic', q, { frame: 1, flip: rnd() < 0.5 }); occupy(q.x, q.y, 26); k++;
        }
      }
      // Wollnashorn-Plätze, jeder mit 2–3 großen Schneehaufen rundherum (wie in der Steppe: nur darin rennt es sich fest)
      spots.rhino = [];
      for (let n = 0; n < 3000 && spots.rhino.length < 4; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && openG(tx, ty));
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
      // kleine Schneewehen, Steinchen, dürre Grasbüschel (wenig)
      const drifts = [];
      for (let n = 0; n < 1500 && drifts.length < 12; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 3);
        if (!p || dLift(p) < 180 || !free(p.x, p.y, 40) || drifts.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 170)) continue;
        put('drift', p, { frame: drifts.length % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); drifts.push(p);
      }
      for (let n = 0, k = 0; n < 400 && k < 18; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 2);
        if (p && free(p.x, p.y, 10)) { put('pebble', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 8); k++; }
      }
      for (let n = 0; n < 60; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && !toIce(tx, ty, 62));
        if (p && free(p.x, p.y, 4)) put('steppetuft', p, { frame: n % 3, flip: rnd() < 0.5 });
      }
      // vereinzelte Deckung (Andre, 27. Dezember 2026: zum Anschleichen auf allen Karten): je etwa 130 auseinander
      { const cover = [];
        for (let m = 0; m < 6000 && cover.length < 14; m++) {
          const p = randomLand((tx, ty) => cd(tx, ty) >= 2);
          if (!p || dLift(p) < 160 || !free(p.x, p.y, 34) || cover.some((q) => Math.hypot(q.x - p.x, (q.y - p.y) * 2) < 130)) continue;
          put('erratic', p, { frame: 1, flip: rnd() < 0.5, scale: +(0.8 + rnd() * 0.3).toFixed(2) });
          occupy(p.x, p.y, 26); cover.push(p);
        } }
      // Randgürtel abseits des Gletschers: Findlinge und Schneewehen, keine Bäume (zu kalt)
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) {
        const d = od(tx, ty);
        if (d < 1 || d > 4 || toIce(tx, ty, 62)) continue;
        for (let k = 0; k < 2; k++) {
          if (rnd() > (d <= 2 ? 0.75 : 0.45)) continue;
          const c = at(tx, ty), p = { x: c.x + (rnd() - 0.5) * 40, y: c.y + (rnd() - 0.5) * 20 };
          const w = rnd();
          if (w < 0.5) put('erratic', p, { frame: rnd() < 0.5 ? 2 : 0, flip: rnd() < 0.5, scale: +(0.9 + rnd() * 0.5).toFixed(2) });
          else put('drift', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        }
      }
      // Pfeifhasen-Baue (src/pika.js) in der Moräne vor dem Eis: kleines Geröllfeld, in der Mitte der Bau (das Loch zeichnet
      // das Spiel). Hier wohnt er eigentlich: 4 Baue statt 3 wie in der Steppe.
      spots.pika = [];
      for (let n = 0; n < 6000 && spots.pika.length < 4; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && cd(tx, ty) <= (n < 3000 ? 6 : 9) && toIce(tx, ty, n < 3000 ? 75 : 95));
        if (!p || dLift(p) < 240 || !free(p.x, p.y, 60) || spots.pika.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 280)) continue;
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * Math.PI * 2 + rnd() * 0.5, d = 24 + rnd() * 16, q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
          if (Math.abs(q.x - p.x - 20) < 14 && Math.abs(q.y - p.y - 6) < 8) continue;   // Platz für den Heuhaufen
          if (free(q.x, q.y, 6)) put('pebble', q, { frame: k % 2, flip: rnd() < 0.5 });
        }
        occupy(p.x, p.y, 56);
        spots.pika.push({ x: Math.round(p.x), y: Math.round(p.y) });
      }
    },
    // Bodenzeichen: Geröll auf der Moräne, Eissaum und Schollen am See, bläuliche Glitzer auf dem Schnee
    decals: ({ rnd, isLand, lagoon, N, cd }) => {
      const out = [];
      const pp = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
      if (lagoon) {
        const pond = lagoon.tiles.filter(([a, b]) => !isLand(a, b));
        for (const [tx, ty] of pond) {
          const c = iso(tx, ty), cy = c.y + 10;
          const T = [c.x, cy - 16], R = [c.x + 32, cy], B = [c.x, cy + 16], L = [c.x - 32, cy];
          for (const [a, b, p1, p2] of [[1, 0, R, B], [-1, 0, L, T], [0, 1, B, L], [0, -1, T, R]]) {
            if (!isLand(tx + a, ty + b)) continue;
            const k1 = 0.3 + rnd() * 0.2, k2 = 0.3 + rnd() * 0.2, km = 0.42 + rnd() * 0.2;
            const toC = (p, k) => [p[0] + (c.x - p[0]) * k, p[1] + (cy - p[1]) * k];
            const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
            const pts = [p1, p2, toC(p2, k2), toC(m, km), toC(p1, k1)];
            out.push({ svg: `<polygon points="${pp(pts.map(([x, y]) => [x, y + 2]))}" fill="#B6E0EE"/><polygon points="${pp(pts)}" fill="#F4FBFD"/>`, box: [c.x - 34, cy - 18, c.x + 34, cy + 20] });
          }
        }
        const open = pond.filter(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([u, v]) => !isLand(a + u, b + v)));
        for (const [tx, ty] of open) {
          if (rnd() > 0.35) continue;
          const c = iso(tx, ty), x = c.x + (rnd() - 0.5) * 24, y = c.y + 10 + (rnd() - 0.5) * 10, w = 7 + rnd() * 7, h = w * 0.5;
          const pts = [[x - w, y], [x - w * 0.4, y - h], [x + w * 0.6, y - h * 0.8], [x + w, y + h * 0.1], [x + w * 0.3, y + h], [x - w * 0.6, y + h * 0.7]];
          out.push({ svg: `<polygon points="${pp(pts.map(([a, b]) => [a, b + 2]))}" fill="#86C3DA"/><polygon points="${pp(pts)}" fill="#F4FBFD"/>`, box: [x - w - 1, y - h - 1, x + w + 1, y + h + 3] });
        }
      }
      // Geröll: eckige Steinchen auf der Moräne (Kacheln 5/6 liegen am Rand zum Eis)
      const STONE = ['#5E666C', '#C2C6C8', '#80878C'];
      for (let n = 0; n < 9000; n++) {
        const tx = rnd() * N, ty = rnd() * N, rx = Math.round(tx), ry = Math.round(ty);
        if (!isLand(rx, ry) || !toIce(rx, ry, 62) || cd(rx, ry) > 3) continue;
        const p = iso(tx, ty), s = 1.6 + rnd() * 2.8, c = STONE[n % 3];
        const pts = [[p.x - s, p.y + s * 0.3], [p.x - s * 0.6, p.y - s * 0.5], [p.x + s * 0.5, p.y - s * 0.6], [p.x + s, p.y + s * 0.2], [p.x + s * 0.2, p.y + s * 0.6]];
        if (out.length > 4000) break;
        out.push({ svg: `<polygon points="${pp(pts)}" fill="${c}"/>`, box: [p.x - s - 1, p.y - s, p.x + s + 1, p.y + s] });
      }
      return out;
    },
  });
}
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
