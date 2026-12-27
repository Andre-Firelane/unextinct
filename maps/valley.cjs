// Kartentyp „Schmelzwassertal“ (Eiszeit, plan.md 6d.4 und 6d.8, Look B2): grüne Tundra mit Blümchen, Wollgras und ein paar
// Schneeflecken. Ein Bach kommt aus dem Nebel, fließt in Schwüngen in einen eckigen See (Treppenkante entlang der Kacheln,
// ein Kachelring Kies) und läuft auf der anderen Seite wieder hinaus in den Nebel. Kiesufer am Bach, Furten aus flachen
// Steinplatten (zwei unterhalb, eine oberhalb des Sees). Weidengebüsch am Wasser, Findlinge (Dösplätze der Säbelzahnkatze).
// Keine Insel: Rand wie in der Steppe (Gürtel aus Findlingen, Lärchen und Weiden, dahinter Nebel).
// Tiere: Mammutherde, Riesenhirsche (Plätze als Vorrat).
const { buildIsland, iso } = require('./island.cjs');

// 0–2 Tundra, 3/4 Schnee, 5/6 Kies, 7/8 Randgürtel (verschneit, Gras), 9 feuchter Grund am Bach
const TOPS = ['#9DA66E', '#929B64', '#A8B078', '#F1F4F4', '#E2E8EA', '#A9A69A', '#9D9A8E', '#E6ECE9', '#A9B086', '#8A955E'];
const FOG = '#E2EAE6';
const SEEDS = [2417, 6089, 8263, 4751];
const c0 = 19.5;
const deg = (d) => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)];
// Bach: von dieser Seite herein, zu jener hinaus (in Kachelrichtungen; 315 = Osten, 135 = Westen, 0/90 = unten rechts/links).
// Nie im Norden: dort steht die Plattform.
const PAIRS = [[315, 90], [315, 135], [135, 0], [135, 315], [0, 135], [90, 315]];
const LAKE_R = 3.5;
const inLake = (cx, cy) => (tx, ty) => Math.hypot((tx - cx) * 0.9, (ty - cy) * 1.2) < LAKE_R;

function make(seed) {
  let plan = null;
  return buildIsland({
    N: 40, seed, radius: 16, lobes: 0.6, rampReach: 6,   // 16: so groß wie die Inselkarten (See und Bach brauchen Platz)
    palette: { tops: TOPS, cliffL: '#8E9078', cliffR: '#7A7C66', foam: '#FFFFFF', surf: FOG, shallow: '#6FAABD', deep: '#3F7D93', tallTop: '#7E9470', leafBase: '#8A955E' },
    grassy: ({ nz }, tx, ty) => nz.grass(tx, ty) > 0.5,
    snowTops: [3, 4],
    color: ({ nz, ld, rd }, tx, ty) => {
      if (ld && ld(tx, ty) === 1) return (tx + ty) % 2 ? 6 : 5;              // Kachelring Kies um den See
      if (rd && rd(tx, ty) === 1) return (tx * 7 + ty * 3) % 5 < 2 ? 6 : 5;  // Kiesufer am Bach
      if (rd && rd(tx, ty) === 2) return 9;
      if (nz.grass(tx * 1.3, ty * 1.3) < 0.24) return nz.alt(tx * 2, ty) > 0.6 ? 4 : 3;
      const v = nz.alt(tx * 1.7, ty * 1.3);
      return v > 0.72 ? 2 : v > 0.5 ? 1 : 0;
    },
    plateauCenters: () => [],
    // See: zwischen Quelle und Mündung des Bachs, abseits der Kartenmitte (dort landet der Aufzug). Hier fällt auch der Lauf.
    lagoon: ({ rnd, isLand, cd }) => {
      const p0 = Math.floor(rnd() * PAIRS.length);
      for (let pi = 0; pi < PAIRS.length; pi++) {
      const [as, ae] = PAIRS[(p0 + pi) % PAIRS.length];
      // Punkt am Landrand in dieser Richtung, plus ein Stück in den Randgürtel hinein (der Bach kommt aus dem Nebel)
      const edgePt = (d) => { const [dx, dy] = deg(d); let t = 4; while (t < 30 && isLand(Math.round(c0 + dx * t), Math.round(c0 + dy * t))) t += 0.5; return [c0 + dx * (t + 5), c0 + dy * (t + 5)]; };
      const S = edgePt(as), E = edgePt(ae);
      const L = Math.hypot(E[0] - S[0], E[1] - S[1]), nx = -(E[1] - S[1]) / L, ny = (E[0] - S[0]) / L;
      for (let n = 0; n < 400; n++) {
        const k = 0.34 + rnd() * 0.12, off = (rnd() - 0.5) * 8;
        const cx = Math.round(S[0] + (E[0] - S[0]) * k + nx * off), cy = Math.round(S[1] + (E[1] - S[1]) * k + ny * off);
        if (cd(cx, cy) < 5 || Math.hypot(cx - c0, cy - c0) < 6 || cx + cy < 2 * c0 - 6) continue;
        plan = { S, E, lake: [cx, cy] };
        return [cx, cy, LAKE_R + 1, inLake(cx, cy)];
      }
      }
      return null;
    },
    // Bach: Quelle im Nebel → See → Mündung im Nebel, in Schwüngen. Oben schmal, unten etwas breiter. Drei Furten.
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
          if (!skipLake && inside && dg < LAKE_R * 0.9) break;       // im See angekommen
          let a = Math.atan2(to[1] - y, to[0] - x) + Math.sin(i * 0.16 + ph) * 0.8 * Math.min(1, dg / 6);
          x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5;
        }
      };
      walk(S, lake, 1.0, false);
      const nIn = path.length;
      walk(lake, E, 1.3, true);
      const tiles = new Set();
      path.forEach(([px, py], i) => {
        const w = wd[i], R = Math.ceil(w) + 1;
        for (let tx = Math.round(px) - R; tx <= Math.round(px) + R; tx++) for (let ty = Math.round(py) - R; ty <= Math.round(py) + R; ty++) {
          if (ld(tx, ty) === 0) continue;
          if (Math.hypot(tx - px, ty - py) <= w) tiles.add(`${tx},${ty}`);
        }
      });
      const inRiver = (tx, ty) => tiles.has(`${tx},${ty}`);
      // Furten: flache Steinplatten quer zum Bach, nur auf dem Land (nicht im Randgürtel, nicht am See)
      const crossings = [];
      const L = path.length;
      const fordAt = [Math.floor(nIn * 0.5), nIn + Math.floor((L - nIn) * 0.3), nIn + Math.floor((L - nIn) * 0.72)];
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
          // nur, wo beide Ufer Land sind und der See weit genug weg ist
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
      return { tiles: [...tiles].map((s) => s.split(',').map(Number)), source: null, crossings, path, widths: wd, pool: lake, meadow: null };
    },
    edge: {
      reach: 9, fog: FOG, from: 1.5, span: 3.5, blur: 14,
      color: (ctx, tx, ty) => ((((tx + 9) * 73856093) ^ ((ty + 9) * 19349663)) >>> 0) % 100 < 35 ? 7 : 8,
    },
    extraSpots: { mammoth: 5 },                  // Hirschplätze legt populate an (zuerst, weit verteilt)
    populate: ({ rnd, randomLand, put, free, occupy, cd, od, rd, ld, spots, lift, N, isPond, isLand }) => {
      const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
      const dry = (tx, ty) => cd(tx, ty) >= 2 && rd(tx, ty) >= 2 && ld(tx, ty) >= 2;
      const at = (tx, ty) => iso(tx, ty);
      spots.catrock = [];
      // Riesenhirsche: offene Plätze 3–6 Kacheln vom Wasser (dort stehen die Weiden), weit weg von der Plattform und voneinander
      spots.deer = [];
      for (let n = 0; n < 6000 && spots.deer.length < 6; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && dry(tx, ty) && Math.min(rd(tx, ty), ld(tx, ty)) >= 3 && Math.min(rd(tx, ty), ld(tx, ty)) <= 6);
        if (!p || dLift(p) < 330 || !free(p.x, p.y, 60) || spots.deer.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 260)) continue;
        spots.deer.push({ x: Math.round(p.x), y: Math.round(p.y) }); occupy(p.x, p.y, 70);
      }
      // Findlinge: 4 Gruppen; der große Block ist ein Dösplatz (Säbelzahnkatze, später)
      const groups = [];
      for (let n = 0; n < 4000 && groups.length < 4; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 4 && dry(tx, ty) && rd(tx, ty) >= 3 && ld(tx, ty) >= 3);
        if (!p || dLift(p) < 300 || groups.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 300) || !free(p.x, p.y, 70)) continue;
        groups.push(p);
        put('erratic', p, { frame: 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 42);
        spots.catrock.push({ x: Math.round(p.x), y: Math.round(p.y) });
        for (let m = 0, k = 0; m < 60 && k < 2; m++) {
          const a = rnd() * Math.PI * 2, d = 80 + rnd() * 40, q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
          if (!free(q.x, q.y, 30)) continue;
          put('erratic', q, { frame: 1, flip: rnd() < 0.5 }); occupy(q.x, q.y, 26); k++;
        }
      }
      // Weidengebüsch am Wasser, in kleinen Gruppen (Uferstreifen 2–3 Kacheln vom Bach oder See)
      for (let n = 0, k = 0; n < 1500 && k < 26; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && ((rd(tx, ty) >= 2 && rd(tx, ty) <= 3) || (ld(tx, ty) >= 2 && ld(tx, ty) <= 3)));
        if (!p || dLift(p) < 160 || !free(p.x, p.y, 30)) continue;
        put('vwillow', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 24); k++;
        for (let m = 0; m < 6; m++) {                        // ein, zwei kleine Weiden daneben
          const q = { x: p.x + (rnd() - 0.5) * 120, y: p.y + (rnd() - 0.5) * 60 };
          if (rnd() < 0.5 || !free(q.x, q.y, 24)) continue;
          const [tx, ty] = [Math.round(((q.y - 16) / 16 + q.x / 32) / 2), Math.round(((q.y - 16) / 16 - q.x / 32) / 2)];
          if (!isLand(tx, ty) || !dry(tx, ty)) continue;
          put('willow', q, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 }); occupy(q.x, q.y, 18); break;
        }
      }
      // vereinzelte Deckung auf der offenen Tundra (Andre, 27. Dezember 2026: zum Anpirschen an den Hirsch): kleine Findlinge
      // und einzelne Weiden, je etwa 130 auseinander
      const cover = [];
      for (let n = 0; n < 6000 && cover.length < 22; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && dry(tx, ty));
        if (!p || dLift(p) < 160 || !free(p.x, p.y, 34) || cover.some((q) => Math.hypot(q.x - p.x, (q.y - p.y) * 2) < 130)) continue;
        if (cover.length % 2) put('vwillow', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        else put('erratic', p, { frame: 1, flip: rnd() < 0.5, scale: +(0.8 + rnd() * 0.3).toFixed(2) });
        occupy(p.x, p.y, 26); cover.push(p);
      }
      // Wollgras in feuchten Senken nah am Wasser, Steinchen am Kies, Grasbüschel überall
      for (let n = 0, k = 0; n < 1500 && k < 80; n++) {
        const p = randomLand((tx, ty) => dry(tx, ty) && (rd(tx, ty) <= 4 || ld(tx, ty) <= 4));
        if (p && free(p.x, p.y, 6)) { put('cotton', p, { frame: k % 3, flip: rnd() < 0.5 }); k++; }
      }
      for (let n = 0, k = 0; n < 600 && k < 22; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && (rd(tx, ty) === 1 || ld(tx, ty) === 1));
        if (p && free(p.x, p.y, 10)) { put('pebble', p, { frame: k % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 8); k++; }
      }
      for (let n = 0; n < 150; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && dry(tx, ty));
        if (p && free(p.x, p.y, 4)) put('vtuft', p, { frame: n % 3, flip: rnd() < 0.5 });
      }
      // ein paar kleine Schneewehen (Reste des Winters)
      const drifts = [];
      for (let n = 0; n < 1500 && drifts.length < 5; n++) {
        const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && dry(tx, ty));
        if (!p || dLift(p) < 180 || !free(p.x, p.y, 40) || drifts.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 260)) continue;
        put('drift', p, { frame: drifts.length % 2, flip: rnd() < 0.5 }); occupy(p.x, p.y, 30); drifts.push(p);
      }
      // Randgürtel: Findlinge, Lärchen und Weiden; nicht auf dem Bach, der aus dem Nebel kommt
      for (let tx = -8; tx < N + 8; tx++) for (let ty = -8; ty < N + 8; ty++) {
        const d = od(tx, ty);
        if (d < 1 || d > 4 || isPond(tx, ty)) continue;
        let wet = false;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isPond(tx + a, ty + b)) wet = true;
        for (let k = 0; k < 2; k++) {
          if (rnd() > (d <= 2 ? 0.75 : 0.45)) continue;
          const c = at(tx, ty), p = { x: c.x + (rnd() - 0.5) * 40, y: c.y + (rnd() - 0.5) * 20 };
          const w = rnd();
          if (wet) { if (w < 0.6) put('vwillow', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 }); continue; }
          if (w < 0.4) put('erratic', p, { frame: rnd() < 0.5 ? 2 : 0, flip: rnd() < 0.5, scale: +(0.9 + rnd() * 0.5).toFixed(2) });
          else if (w < 0.7) put('larch', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
          else put('vwillow', p, { frame: Math.floor(rnd() * 2), flip: rnd() < 0.5 });
        }
      }
    },
    // Bodenzeichen: Blümchen auf der Tundra, Kiesel auf Kies (Bach und See)
    decals: ({ rnd, tileOf, isLand, rd, ld, N }) => {
      const out = [];
      for (let n = 0, k = 0; n < 4000 && k < 260; n++) {
        const tx = 2 + rnd() * (N - 4), ty = 2 + rnd() * (N - 4), rx = Math.round(tx), ry = Math.round(ty);
        if (!isLand(rx, ry) || rd(rx, ry) <= 1 || ld(rx, ry) <= 1) continue;
        const p = iso(tx, ty), col = ['#F4E36A', '#F2F2F2', '#C58AD0', '#F4E36A'][k % 4];
        out.push({ svg: `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="1.9" fill="${col}"/>`, box: [p.x - 2, p.y - 2, p.x + 2, p.y + 2] }); k++;
      }
      for (let n = 0; n < 6000; n++) {
        const tx = rnd() * N, ty = rnd() * N, rx = Math.round(tx), ry = Math.round(ty);
        if (!isLand(rx, ry) || (rd(rx, ry) !== 1 && ld(rx, ry) !== 1) || rnd() < 0.6) continue;
        const p = iso(tx, ty), w = 1.6 + rnd() * 1.8;
        out.push({ svg: `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${w.toFixed(1)}" ry="${(w * 0.6).toFixed(1)}" fill="${rnd() < 0.5 ? '#86847C' : '#CFCDC4'}"/>`, box: [p.x - 4, p.y - 3, p.x + 4, p.y + 3] });
      }
      return out;
    },
  });
}
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;
