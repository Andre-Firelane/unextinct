// Kartentyp „Fluss & Mangrove“ (Mauritius): Ein Fluss läuft vom Plateau in Schlingen zum Meer und teilt die Insel.
// Hinüber kommt man über zwei natürliche Brücken (umgestürzte Stämme, flache Felsplatten) oder oben um die Quelle herum. Am Ufer Schilf (hohes Gras, Versteck der
// Ralle), an der Mündung Mangroven, ein breites Becken (Wohnung des Zwergflusspferds) mit Trampelpfad zu seiner Schilfweide,
// Schlammsuhlen, ein Saum aus Ebenholzbäumen am Ufer (Papageien, Lemur). Das Kanu kommt erst später.
// Klein (42×42 Kacheln, seit 4. Dezember 2026; etwas größer als die anderen, der Fluss braucht Platz). Tierplätze als Vorrat.
const { buildIsland, iso } = require('./island.cjs');
const { C } = require('../stil-tests/chars.cjs');

const PALMS = 4;
// Farben: 0/1 Sand, 2/3 Wiese, 4 Uferboden (dunkler, feucht), 5 Schlamm (Suhle), 6 Trampelpfad, 7 Fels (Plateau)
const TOPS = ['#E6D6AC', '#DFCFA4', '#7FB283', '#79AC7E', '#6C9A6E', '#8A7356', '#B9A783', '#8F9A7E'];

// Startwerte: je einer eine Insel dieses Typs (tools/build-art.cjs baut alle, die Lichtung nimmt eine davon)
const SEEDS = [3318, 7853, 4321, 6666];

const make = (seed) => buildIsland({
  N: 42, seed, radius: 15.5, lobes: 0.6, rampReach: 7,
  rampWidths: [2, 2],                // schmale Rampen: auf dem kleinen Plateau bleibt Wand für die Quelle
  extraSpots: { dodo: 6 },
  palette: { tops: TOPS, cliffL: '#A79070', cliffR: '#8C7759', foam: C.foam, surf: '#A5D7CB', shallow: C.shallow, deep: C.deep,
    tallTop: '#4F7D62', leafBase: '#6F8A57', screeLeaves: true },
  tallColor: 'reed',
  grassy: ({ cd }, tx, ty) => cd(tx, ty) >= 3,
  color: ({ cd, nz, isHigh, rd, river }, tx, ty) => {
    const alt = nz.alt(tx * 1.7, ty * 1.3) > 0.68 ? 1 : 0;
    if (isHigh && isHigh(tx, ty)) return 7;
    if (cd(tx, ty) <= 2) return 0 + alt;
    if (river && onPath(river, tx, ty)) return 6;
    if (river && inWallow(river, tx, ty)) return 5;
    if (rd && rd(tx, ty) === 1) return 4;
    return 2 + alt;
  },
  // ein Plateau im Norden der Insel: dort entspringt der Fluss
  plateauCenters: ({ N, rnd, cd, c0 }) => {
    for (let n = 0; n < 6000; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (cd(tx, ty) >= 5 && tx + ty < 2 * c0 - 8 && Math.abs(tx - ty) > 4) return [[tx, ty, 3.4]];
    }
    return [];
  },
  // Fluss: entspringt einem Felsspalt am Fuß des Plateaus (an einer sichtbaren Wand, +x oder +y) und läuft in Schlingen
  // zum Meer im Süden. Becken nach gut einem Drittel, zwei natürliche Brücken.
  river: ({ N, rnd, cd, isLand, isHigh, nearHigh, rampAt, plateaus, c0 }) => {
    const pl = plateaus.find((p) => p.tiles.length);
    if (!pl) return null;
    // Ziel: Küste im Süden (großes tx + ty), auf der anderen Seite der Mitte als das Plateau
    // Mündung: Küstenkachel im Süden auf der anderen Seite, möglichst weit weg vom Plateau
    let goal = null, best = -1;
    for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
      // Ziel ist eine Meerkachel direkt an der Küste: der Lauf endet, sobald er Wasser erreicht
      if (cd(tx, ty) !== 0 || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => cd(tx + a, ty + b) === 1) || tx + ty < 2 * c0 + 5) continue;
      if (Math.sign(tx - ty) === Math.sign(pl.cx - pl.cy) && Math.abs(tx - ty) > 4) continue;
      const d = Math.hypot(tx - pl.cx, ty - pl.cy);
      if (d > best) { best = d; goal = [tx, ty]; }
    }
    if (!goal) return null;
    // Quelle: eine Plateau-Kachel mit sichtbarer Wand (Nachbar bei +x oder +y ist unten), weit weg von Rampen,
    // möglichst in Richtung Mündung. Der Fluss beginnt direkt vor der Wand und läuft erst ein Stück gerade weg.
    const gx = goal[0] - pl.cx, gy = goal[1] - pl.cy, gl = Math.hypot(gx, gy);
    const nearRamp = (tx, ty) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (rampAt(tx + a, ty + b)) return true; return false; };
    const besideRamp = (tx, ty) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (rampAt(tx + a, ty + b)) return true; return false; };
    let src = null, sBest = -1e9;
    for (const [hx, hy] of pl.tiles) for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const lx = hx + dx, ly = hy + dy;
      if (!isHigh(hx, hy) || isHigh(lx, ly) || !isLand(lx, ly) || cd(lx, ly) < 2 || besideRamp(lx, ly)) continue;
      // die Wand soll breit genug sein: die Nachbarn entlang der Wand sind auch Plateau
      const along = dx ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]];
      if (!along.some(([a, b]) => isHigh(hx + a, hy + b) && !isHigh(lx + a, ly + b))) continue;
      const sc = ((lx - pl.cx) * gx + (ly - pl.cy) * gy) / gl;
      if (sc > sBest) { sBest = sc; src = { hx, hy, tx: lx, ty: ly, dir: dx ? 'x' : 'y' }; }
    }
    if (!src) return null;
    let x = src.tx, y = src.ty;
    const out = src.dir === 'x' ? [1, 0] : [0, 1];
    const path = [];
    const ph = rnd() * 6;
    for (let i = 0; i < 400; i++) {
      path.push([x, y]);
      if (!isLand(Math.round(x), Math.round(y))) break;          // im Meer angekommen
      const toGoal = Math.atan2(goal[1] - y, goal[0] - x);
      const dg = Math.hypot(goal[0] - x, goal[1] - y);
      let a = toGoal + Math.sin(i * 0.11 + ph) * 0.85 * Math.min(1, dg / 8);   // Schlingen (zur Mündung hin gerader)
      if (i < 6) a = Math.atan2(out[1], out[0]);                                 // erst gerade weg von der Wand
      else if (i < 14) { const k = (i - 6) / 8, o = Math.atan2(out[1], out[0]); a = o + Math.atan2(Math.sin(a - o), Math.cos(a - o)) * k; }
      x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5;
    }
    const L = path.length;
    const poolAt = Math.floor(L * 0.38), bridgeAt = [Math.floor(L * 0.2), Math.floor(L * 0.66)];
    const width = (i) => {
      const k = i / L;
      let w = 1.15 + k * 0.5;                                        // wird zur Mündung hin breiter
      if (i < 10) w = 0.75 + 0.4 * (i / 10);                          // an der Quelle schmal (so breit wie der Spalt)
      const dp = Math.abs(i - poolAt);
      if (dp < 11) w = Math.max(w, 1.15 + 1.5 * Math.cos((dp / 11) * Math.PI / 2));   // Becken
      return w;
    };
    const tiles = new Set();
    path.forEach(([px, py], i) => {
      const w = width(i), R = Math.ceil(w) + 1;
      for (let tx = Math.round(px) - R; tx <= Math.round(px) + R; tx++) for (let ty = Math.round(py) - R; ty <= Math.round(py) + R; ty++) {
        if (isHigh(tx, ty) || rampAt(tx, ty) || nearRamp(tx, ty)) continue;
        if (Math.hypot(tx - px, ty - py) <= w) tiles.add(`${tx},${ty}`);
      }
    });
    // Natürliche Brücken: oben zwei umgestürzte Stämme, unten flache Felsplatten. Begehbar ist ein Streifen quer zum
    // Fluss, gut eine Kachel breit (in Flussrichtung), von Ufer zu Ufer; a/b = Enden auf dem Ufer (Kachelkoordinaten)
    const crossings = [];
    const inRiver = (tx, ty) => tiles.has(`${tx},${ty}`);
    [['log', bridgeAt[0]], ['stones', bridgeAt[1]]].forEach(([kind, fi]) => {
      const [px, py] = path[fi], [ax, ay] = path[Math.min(L - 1, fi + 2)], [bx, by] = path[Math.max(0, fi - 2)];
      const dl = Math.hypot(ax - bx, ay - by) || 1, ux = (ax - bx) / dl, uy = (ay - by) / dl;
      const cr = [];
      for (const key of tiles) {
        const [tx, ty] = key.split(',').map(Number);
        if (Math.abs((tx - px) * ux + (ty - py) * uy) <= 0.72 && Math.hypot(tx - px, ty - py) <= width(fi) + 1.2) cr.push([tx, ty]);
      }
      // Enden: quer zum Fluss hinaus, bis kein Wasser mehr kommt, dann ein Stück aufs Ufer
      const nx = -uy, ny = ux, end = (sg) => {
        let d = 0;
        while (d < 8 && inRiver(Math.round(px + nx * sg * (d + 0.5)), Math.round(py + ny * sg * (d + 0.5)))) d += 0.25;
        return [px + nx * sg * (d + 0.9), py + ny * sg * (d + 0.9)];
      };
      crossings.push({ kind, tiles: cr, a: end(-1), b: end(1), flow: [ux, uy] });
    });
    for (const c of crossings) for (const [tx, ty] of c.tiles) tiles.delete(`${tx},${ty}`);
    const toXY = (s) => s.split(',').map(Number);
    const pool = path[poolAt].map(Math.round);
    // Weide des Flusspferds: Uferstück 5–7 Kacheln vom Becken weg, quer zur Flussrichtung
    const [ax, ay] = path[Math.min(L - 1, poolAt + 4)], [bx, by] = path[Math.max(0, poolAt - 4)];
    const dl = Math.hypot(ax - bx, ay - by) || 1, nx = -(ay - by) / dl, ny = (ax - bx) / dl;
    let meadow = null;
    for (const d of [6, 6.5, 7, 5.5, 5, 7.5, 8]) for (const side of [1, -1]) for (const tilt of [0, 0.35, -0.35]) {
      if (meadow) break;
      const ex = nx * Math.cos(tilt) - ny * Math.sin(tilt), ey = nx * Math.sin(tilt) + ny * Math.cos(tilt);
      const tx = Math.round(pool[0] + ex * d * side), ty = Math.round(pool[1] + ey * d * side);
      if (isLand(tx, ty) && !isHigh(tx, ty) && !nearHigh(tx, ty) && cd(tx, ty) >= 3 && ![...tiles].some((k) => { const [a, b] = k.split(',').map(Number); return Math.hypot(a - tx, b - ty) < 3.5; })) meadow = [tx, ty];
    }
    return { tiles: [...tiles].map(toXY), source: src, crossings, path, widths: path.map((_, i) => width(i)), pool, meadow };
  },
  // Schilf: die Weide des Flusspferds und Flecken am Ufer (ein Stück vom Wasser weg, damit das Ufer begehbar bleibt)
  tallGrass: ({ N, rnd, ok, rd, river }) => {
    const out = [];
    if (river && river.meadow) out.push([river.meadow[0], river.meadow[1], 2.4]);
    for (let n = 0; n < 4000 && out.length < 5; n++) {
      const tx = 4 + Math.floor(rnd() * (N - 8)), ty = 4 + Math.floor(rnd() * (N - 8));
      if (!ok(tx, ty) || rd(tx, ty) < 2 || rd(tx, ty) > 4 || out.some((c) => Math.hypot(c[0] - tx, c[1] - ty) < 7)) continue;
      if (river && onPath(river, tx, ty, 2)) continue;
      out.push([tx, ty, 1.9 + rnd() * 0.9]);
    }
    return out;
  },
  populate: ({ props, rnd, randomLand, put, free, occupy, onLandXY, cd, rd, isHigh, isTall, isCrossing, tileOf, plateaus, spots, lift, grove, patches, river }) => {
    spots.dodo = []; spots.tortoise = []; spots.rail = []; spots.hippo = [];
    const farFrom = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    const dLift = (p) => Math.hypot(p.x - lift.x, p.y - lift.y);
    const flat = (p) => { const [tx, ty] = tileOf(p.x, p.y); return onLandXY(p.x, p.y) && !isHigh(tx, ty) && !isCrossing(tx, ty) && cd(tx, ty) >= 3 && rd(tx, ty) >= 1; };
    const dry = (tx, ty) => !isCrossing(tx, ty) && rd(tx, ty) >= 2 && !isHigh(tx, ty) && !isTall(tx, ty);
    // Quelle: Felsspalt in der Plateauwand (Mitte der Wandunterkante), zuerst, damit dort nichts anderes steht
    if (river && river.source) {
      const S = river.source, H = iso(S.hx, S.hy), sg = S.dir === 'x' ? 1 : -1;
      const p = { x: H.x + 16 * sg, y: H.y + 8 };
      props.push({ kind: 'spring', x: p.x, y: p.y, scale: 1.35, flip: S.dir === 'y' });
      occupy(p.x, p.y, 40);
      const W = iso(S.tx, S.ty);
      spots.spring = { x: p.x, y: p.y, ox: Math.sign(W.x - H.x), oy: Math.sign(W.y - H.y) };
    }
    // Zwergflusspferd: wohnt im Becken, grast in seiner Schilfweide (der erste Fleck); Trampelpfad freihalten
    if (river) {
      const m = river.meadow && patches.find((p) => p.tiles.some(([a, b]) => a === river.meadow[0] && b === river.meadow[1]));
      spots.hippo.push({ x: river.pool.x, y: river.pool.y, meadow: m ? { x: m.x, y: m.y, patch: m.id } : null });
      for (const [tx, ty] of pathTiles(river)) { const q = iso(tx, ty); occupy(q.x, q.y, 13); }   // unter 14: das Schilf der Weide bleibt
    }
    // Rotrallen im Schilf (die größten Flecken, nicht die Weide, weit auseinander)
    const hippoPatch = spots.hippo[0] && spots.hippo[0].meadow && spots.hippo[0].meadow.patch;
    for (const p of patches.filter((q) => q.id !== hippoPatch && q.tiles.length >= 5 && dLift(q) > 220).sort((a, b) => b.tiles.length - a.tiles.length))
      if (spots.rail.length < 3 && spots.rail.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 260)) spots.rail.push({ x: p.x, y: p.y, patch: p.id });
    // zwei Dodos zusammen auf der Wiese, nicht zu weit vom Aufzug
    for (let n = 0; n < 4000 && spots.dodo.length < 2; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && dry(tx, ty));
      if (!p || dLift(p) < 200 || dLift(p) > 560 || !free(p.x, p.y, 70) || !farFrom(p, spots.rail, 150)) continue;
      if (spots.dodo.length === 1 && (Math.hypot(p.x - spots.dodo[0].x, p.y - spots.dodo[0].y) > 200 || !farFrom(p, spots.dodo, 90))) continue;
      spots.dodo.push(p); occupy(p.x, p.y, 70);
    }
    // Waldstück mit Lemur am Ufer, abseits der anderen Tiere
    grove((tx, ty) => cd(tx, ty) >= 4 && dry(tx, ty) && rd(tx, ty) <= 6, [...spots.dodo, ...spots.rail, ...spots.hippo], 80, 260, 170);
    // Mangroven an der Mündung (Küste nah am Fluss)
    for (let n = 0; n < 400; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) <= 2 && rd(tx, ty) <= 4 && !isCrossing(tx, ty));
      if (p && free(p.x, p.y, 34) && onLandXY(p.x, p.y)) { put('mangrove', p, { frame: rnd() < 0.5 ? 0 : 1, flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Ebenholzbäume als Saum am Ufer (Papageien, Schatten), ein paar im Inneren
    for (let n = 0; n < 65; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 3 && dry(tx, ty) && rd(tx, ty) >= 3 && (rd(tx, ty) <= 6 || rnd() < 0.1));
      if (p && flat(p) && free(p.x, p.y, 44)) { put('ebony', p, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Palmen an der Küste (Flughunde) und eine bei den Dodos (Makaken)
    for (let n = 0; n < 24; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 1 && cd(tx, ty) <= 4 && rd(tx, ty) >= 3);
      if (p && free(p.x, p.y, 30) && onLandXY(p.x, p.y)) { put('palm', p, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(p.x, p.y, 34); }
    }
    // Büsche, Farne und Steine am Ufer
    for (let g = 0; g < 8; g++) {
      const c = randomLand((tx, ty) => cd(tx, ty) >= 3 && dry(tx, ty));
      if (!c) continue;
      for (let i = 0, k = 2 + Math.floor(rnd() * 2); i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 90, y: c.y + (rnd() - 0.5) * 40 }, s = 0.75 + rnd() * 0.4;
        if (flat(p) && free(p.x, p.y, 26 * s)) { put('bush', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 26 * s); }
      }
    }
    for (let n = 0; n < 32; n++) {
      const p = randomLand((tx, ty) => rd(tx, ty) >= 1 && rd(tx, ty) <= 3 && !isCrossing(tx, ty) && !isTall(tx, ty));
      if (p && flat(p) && free(p.x, p.y, 16)) { put('fern', p, { frame: rnd() < 0.4 ? 1 : 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 16); }
    }
    for (let n = 0; n < 14; n++) {
      const p = randomLand((tx, ty) => (rd(tx, ty) === 1 || isHigh(tx, ty) || cd(tx, ty) === 1) && !isCrossing(tx, ty));
      const s = 0.6 + rnd() * 0.4;
      if (p && free(p.x, p.y, 20 * s)) { put('rock', p, { scale: +s.toFixed(2), flip: rnd() < 0.5 }); occupy(p.x, p.y, 20 * s); }
    }
    // Blumen und Grasbüschel auf der Wiese
    for (let g = 0; g < 8; g++) {
      const c = randomLand((tx, ty) => cd(tx, ty) >= 3 && dry(tx, ty));
      if (!c) continue;
      const v = rnd() < 0.5 ? 0 : rnd() < 0.5 ? 1 : 2, k = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < k; i++) {
        const p = { x: c.x + (rnd() - 0.5) * 70, y: c.y + (rnd() - 0.5) * 30 };
        if (flat(p) && free(p.x, p.y, 14)) { put('flowers', p, { variant: v, flip: rnd() < 0.5 }); occupy(p.x, p.y, 14); }
      }
    }
    for (let n = 0; n < 130; n++) {
      const p = randomLand((tx, ty) => cd(tx, ty) >= 2 && !isCrossing(tx, ty));
      if (p && free(p.x, p.y, 4)) put('tuft', p);
    }
    // Makaken: eine Palme nah bei den Dodos und eine zweite 400–550 weiter (am Schluss, damit alles andere bleibt)
    const d0 = spots.dodo[0], ring = (c, a0, a1) => {
      for (let m = 0; m < 300; m++) {
        const a = rnd() * Math.PI * 2, d = a0 + rnd() * (a1 - a0), q = { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d * 0.5 };
        if (flat(q) && free(q.x, q.y, 34)) { put('palm', q, { variant: Math.floor(rnd() * PALMS), phase: rnd(), flip: rnd() < 0.5 }); occupy(q.x, q.y, 34); return q; }
      }
      return null;
    };
    if (d0) { const near = ring(d0, 120, 190); if (near) ring(d0, 420, 540); }
    void plateaus;
  },
  // Laub (mit leisen Lücken) unter ein paar Ebenholzbäumen am Ufer, weg vom Aufzug und vom Lemur: dort kann der
  // Papageienschwarm sitzen, und wer zum Stillstehen hinwill, braucht die Leise-Sohlen
  scree: ({ props, spots, lift, rnd, leafRing }) => {
    const out = [], picked = [], d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    for (const p of props.filter((q) => q.kind === 'ebony')) {
      if (picked.length >= 3 || d(p, lift) < 320 || (spots.lemur || []).some((l) => d(l, p) < 260) || picked.some((q) => d(q, p) < 260)) continue;
      if (rnd() < 0.5) continue;
      picked.push(p);
      out.push(...leafRing(p));
    }
    return out;
  },
});
module.exports = make(SEEDS[0]);
module.exports.make = make;
module.exports.SEEDS = SEEDS;

// Trampelpfad vom Becken zur Weide: Kacheln auf der Linie, nur an Land (und nicht in der Weide selbst)
function pathTiles(river) {
  if (!river.meadow || river._path) return river._path || [];
  const out = [], [ax, ay] = [river.pool.tx, river.pool.ty], [bx, by] = river.meadow;
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
  for (let i = 0; i <= n; i++) {
    const tx = Math.round(ax + (bx - ax) * i / n), ty = Math.round(ay + (by - ay) * i / n);
    if (!out.some(([a, b]) => a === tx && b === ty)) out.push([tx, ty]);
  }
  river._path = out;
  return out;
}
function onPath(river, tx, ty, near = 0) {
  return pathTiles(river).some(([a, b]) => Math.abs(a - tx) + Math.abs(b - ty) <= near);
}
// Schlammsuhlen: zwei kleine Flecken am Ufer neben dem Becken (fest aus dem Flusslauf bestimmt)
function inWallow(river, tx, ty) {
  if (!river._wallow) {
    const P = river.path, L = P.length, out = [];
    for (const k of [0.3, 0.5]) {
      const i = Math.floor(L * k), [ax, ay] = P[Math.min(L - 1, i + 3)], [bx, by] = P[Math.max(0, i - 3)];
      const dl = Math.hypot(ax - bx, ay - by) || 1, side = k < 0.4 ? -1 : 1;
      out.push([P[i][0] - (ay - by) / dl * 3.6 * side, P[i][1] + (ax - bx) / dl * 3.6 * side]);
    }
    river._wallow = out;
  }
  return river._wallow.some(([x, y]) => Math.hypot(tx - x, ty - y) < 1.6);
}
module.exports.PALMS = PALMS;
