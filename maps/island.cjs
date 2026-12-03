// Baukasten für Inselkarten (alle Kartentypen des Bioms „Inseln im Indischen Ozean“).
// Gemeinsam: Landform mit Buchten (zusammenhängend, ohne Seen), Abstand zur Küste, Plateaus mit Rampen (eine niedrige
// Stufe), Bodenteile für Bildstücke, Plattform am Nordrand, Platzvergabe für Objekte und Tiere.
// Je Kartentyp (cfg): Größe und Form, Farben je Kachel, Plateaus (und Lava), was wo steht (populate).
// Erzeugt mit festem Zufall: gleiche Einstellungen ergeben immer dieselbe Insel.
const TW = 64, TH = 32;
const iso = (tx, ty) => ({ x: (tx - ty) * TW / 2, y: (tx + ty) * TH / 2 + TH / 2 });
const E = 16;                                          // Höhe einer Stufe in Weltpixeln

function buildIsland(cfg) {
  const N = cfg.N;
  let seed = cfg.seed;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // glattes Rauschen: Zufallsgitter, weich verbunden
  function noise(cell) {
    const G = Math.ceil(N / cell) + 3, g = [];
    for (let i = 0; i < G * G; i++) g.push(rnd());
    const at = (i, j) => g[(j + 1) * G + (i + 1)];
    const sm = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = sm(fx - i), v = sm(fy - j);
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
    };
  }
  const nBig = noise(11), nSmall = noise(4), nGrass = noise(7), nAlt = noise(3), nLobe = noise(17);
  const nz = { big: nBig, small: nSmall, grass: nGrass, alt: nAlt, lobe: nLobe };

  // ---- Landform ----
  const c0 = (N - 1) / 2;
  let land = [];
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    const d = Math.hypot((tx - c0) * 1.0, (ty - c0) * 1.1) / cfg.radius;
    const v = d + (nLobe(tx, ty) - 0.5) * cfg.lobes + (nBig(tx, ty) - 0.5) * 0.6 + (nSmall(tx, ty) - 0.5) * 0.18;
    land.push(tx > 1 && ty > 1 && tx < N - 2 && ty < N - 2 && v < 1 ? 1 : 0);
  }
  const idx = (tx, ty) => tx * N + ty;
  const isLand = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && land[idx(tx, ty)] === 1;
  (function keepMain() {
    const keep = new Array(N * N).fill(0), st = [[Math.round(c0), Math.round(c0)]];
    while (st.length) {
      const [x, y] = st.pop();
      if (!isLand(x, y) || keep[idx(x, y)]) continue;
      keep[idx(x, y)] = 1;
      st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const sea = new Array(N * N).fill(0), q = [[0, 0]];
    while (q.length) {
      const [x, y] = q.pop();
      if (x < 0 || y < 0 || x >= N || y >= N || sea[idx(x, y)] || keep[idx(x, y)]) continue;
      sea[idx(x, y)] = 1;
      q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    land = keep.map((k, i) => (k || !sea[i] ? 1 : 0));
  })();
  for (let pass = 0; pass < 2; pass++) {
    const nb = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => isLand(x + a, y + b)).length;
    const next = land.slice();
    for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
      const k = nb(tx, ty);
      if (isLand(tx, ty) && k <= 1) next[idx(tx, ty)] = 0;
      if (!isLand(tx, ty) && k >= 3) next[idx(tx, ty)] = 1;
    }
    land = next;
  }

  // Abstand zum Wasser (in Kacheln)
  const coastDist = new Array(N * N).fill(99);
  {
    const q = [];
    for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) if (!isLand(tx, ty)) { coastDist[idx(tx, ty)] = 0; q.push([tx, ty]); }
    while (q.length) {
      const [x, y] = q.shift();
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + a, ny = y + b;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        if (coastDist[idx(nx, ny)] > coastDist[idx(x, y)] + 1) { coastDist[idx(nx, ny)] = coastDist[idx(x, y)] + 1; q.push([nx, ny]); }
      }
    }
  }
  const cd = (tx, ty) => (tx < 0 || ty < 0 || tx >= N || ty >= N ? 0 : coastDist[idx(tx, ty)]);
  const ctx = { N, rnd, nz, c0, isLand, cd, iso };
  const grassy = (tx, ty) => isLand(tx, ty) && cfg.grassy(ctx, tx, ty);
  ctx.grassy = grassy;

  // ---- Plateaus (eine Stufe) mit Rampen auf der sichtbaren Südseite ----
  const height = new Array(N * N).fill(0);
  const lava = new Array(N * N).fill(0);
  const isHigh = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && height[idx(tx, ty)] === 1;
  const isLava = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && lava[idx(tx, ty)] === 1;
  const ramps = [];
  const nPlat = noise(3);
  const plateaus = [];
  {
    // Mittelpunkte und Größen bestimmt der Kartentyp: [[cx, cy, r], …]
    for (const [cx, cy, r] of cfg.plateauCenters(ctx)) {
      const tiles = [];
      const R = Math.ceil(r) + 4;
      for (let tx = cx - R; tx <= cx + R; tx++) for (let ty = cy - R; ty <= cy + R; ty++) {
        if (!isLand(tx, ty) || cd(tx, ty) < 3) continue;
        if (Math.hypot(tx - cx, ty - cy) + (nPlat(tx, ty) - 0.5) * 3 < r) { height[idx(tx, ty)] = 1; tiles.push([tx, ty]); }
      }
      plateaus.push({ cx, cy, r, tiles });
    }
    for (let pass = 0; pass < 2; pass++) {
      const nb = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => isHigh(x + a, y + b)).length;
      const next = height.slice();
      for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
        const k = nb(tx, ty);
        if (isHigh(tx, ty) && k <= 1) next[idx(tx, ty)] = 0;
        if (!isHigh(tx, ty) && isLand(tx, ty) && cd(tx, ty) >= 3 && k >= 3) next[idx(tx, ty)] = 1;
      }
      for (let i = 0; i < height.length; i++) height[i] = next[i];
    }
    // Lava (nur auf Plateaus, nicht begehbar), vom Kartentyp bestimmt
    if (cfg.lava) for (const pl of plateaus) for (const [tx, ty] of pl.tiles) if (isHigh(tx, ty) && cfg.lava(ctx, pl, tx, ty)) lava[idx(tx, ty)] = 1;
    // Rampen: je Plateau bis zu zwei (eine je Richtung), Breiten wechseln ab; passt eine nicht, schmaler versuchen
    const okLow = (tx, ty) => isLand(tx, ty) && !isHigh(tx, ty);
    const RAMP_W = cfg.rampWidths || [3, 2, 4, 2];
    let rampNo = 0;
    for (const pl of plateaus) {
      const reach = cfg.rampReach || Math.ceil(pl.r) + 5;
      for (const dir of ['x', 'y']) {
        const want = RAMP_W[rampNo++ % RAMP_W.length];
        const at = (tx, ty, k) => (dir === 'x' ? [tx, ty + k] : [tx + k, ty]);
        const behind = (tx, ty) => (dir === 'x' ? isHigh(tx - 1, ty) && !isLava(tx - 1, ty) : isHigh(tx, ty - 1) && !isLava(tx, ty - 1));
        const front = (tx, ty) => (dir === 'x' ? okLow(tx + 1, ty) : okLow(tx, ty + 1));
        for (let wd = want; wd >= 1; wd--) {
          const runs = [];
          for (let tx = pl.cx - reach; tx <= pl.cx + reach; tx++) for (let ty = pl.cy - reach; ty <= pl.cy + reach; ty++) {
            let ok = true;
            for (let k = 0; k < wd && ok; k++) { const [x, y] = at(tx, ty, k); ok = okLow(x, y) && cd(x, y) >= 2 && behind(x, y) && front(x, y); }
            const [ax, ay] = at(tx, ty, -1), [bx2, by2] = at(tx, ty, wd);
            if (ok && okLow(ax, ay) && okLow(bx2, by2)) runs.push([tx, ty]);
          }
          if (!runs.length) continue;
          const [tx, ty] = runs[Math.floor(runs.length / 2)];
          for (let k = 0; k < wd; k++) { const [x, y] = at(tx, ty, k); ramps.push({ tx: x, ty: y, dir, side: k === wd - 1 ? 1 : 0 }); }
          break;
        }
      }
    }
  }
  const rampAt = (tx, ty) => ramps.find((r) => r.tx === tx && r.ty === ty) || null;
  for (const pl of plateaus) {
    const has = ramps.some((r) => pl.tiles.some(([a, b]) => (r.dir === 'x' ? a === r.tx - 1 && b === r.ty : a === r.tx && b === r.ty - 1)));
    if (!has) { for (const [a, b] of pl.tiles) { height[idx(a, b)] = 0; lava[idx(a, b)] = 0; } pl.tiles = []; }
  }
  Object.assign(ctx, { isHigh, isLava, plateaus });

  // ---- Boden ----
  const P = cfg.palette;
  const pieces = [];
  const add = (svg, x0, y0, x1, y1) => pieces.push({ svg, box: [x0, y0, x1, y1] });
  const diamond = (x, y) => `${x},${y - 16} ${x + 32},${y} ${x},${y + 16} ${x - 32},${y}`;
  // Wasser ist im Bild durchsichtig (Flachwasser zeichnet das Spiel); Wellenstriche im offenen Wasser
  for (let i = 0; i < 90; i++) {
    const tx = Math.floor(rnd() * (N + 10)) - 5, ty = Math.floor(rnd() * (N + 10)) - 5;
    let near = false;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (isLand(tx + a, ty + b)) near = true;
    if (near) continue;
    const { x, y } = iso(tx, ty);
    add(`<path d="M${x - 10} ${y + 8} q5 -4 10 0 t10 0" fill="none" stroke="${P.foam}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`, x - 12, y + 2, x + 12, y + 12);
  }
  const FS = 1.2;
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    if (!isLand(tx, ty) || cd(tx, ty) > 1) continue;
    const { x, y } = iso(tx, ty), wy = y + 10;
    add(`<polygon points="${x},${wy - 16 * FS} ${x + 32 * FS},${wy} ${x},${wy + 16 * FS} ${x - 32 * FS},${wy}" fill="${P.surf}"/>`, x - 39, wy - 20, x + 39, wy + 20);
  }
  // Farbe je Kachel: Index in P.tops (der Kartentyp entscheidet)
  const colOf = (tx, ty) => cfg.color(ctx, tx, ty);
  for (let s = 0; s < 2 * N; s++) for (let tx = 0; tx < N; tx++) {
    const ty = s - tx;
    if (ty < 0 || ty >= N || !isLand(tx, ty)) continue;
    const { x, y } = iso(tx, ty);
    let svg = '';
    if (!isLand(tx + 1, ty)) svg += `<polygon points="${x + 32},${y} ${x},${y + 16} ${x},${y + 26} ${x + 32},${y + 10}" fill="${P.cliffR}"/>`;
    if (!isLand(tx, ty + 1)) svg += `<polygon points="${x - 32},${y} ${x},${y + 16} ${x},${y + 26} ${x - 32},${y + 10}" fill="${P.cliffL}"/>`;
    const col = P.tops[colOf(tx, ty)];
    svg += `<polygon points="${diamond(x, y)}" fill="${col}" stroke="${col}" stroke-width="0.8" stroke-linejoin="round"/>`;
    add(svg, x - 33, y - 17, x + 33, y + 27);
  }
  // Plateau-Kacheln und Rampen (im Spiel als sortierte Bildteile)
  const highTiles = [], rampTiles = [];
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    const { x, y } = iso(tx, ty);
    if (isHigh(tx, ty)) highTiles.push({ tx, ty, x, y, col: isLava(tx, ty) ? P.lavaTop : colOf(tx, ty),
      right: !isHigh(tx + 1, ty) && !rampAt(tx + 1, ty) ? 1 : 0, left: !isHigh(tx, ty + 1) && !rampAt(tx, ty + 1) ? 1 : 0,
      bx: !isHigh(tx - 1, ty) ? 1 : 0, by: !isHigh(tx, ty - 1) ? 1 : 0 });
    const r = rampAt(tx, ty);
    if (r) rampTiles.push({ tx, ty, x, y, dir: r.dir, side: r.side, col: colOf(tx, ty) });
  }

  // ---- Plattform am Nordrand ----
  const onLandXY = (x, y) => { const a = (y - 16) / 16, b = x / 32; return isLand(Math.round((a + b) / 2), Math.round((a - b) / 2)); };
  const tileOf = (x, y) => { const a = (y - 16) / 16, b = x / 32; return [Math.round((a + b) / 2), Math.round((a - b) / 2)]; };
  const lowAt = (x, y) => { const [tx, ty] = tileOf(x, y); return isLand(tx, ty) && !isHigh(tx, ty) && !rampAt(tx, ty); };
  const fitsLift = (x, y) => {
    for (let u = -1; u <= 1; u += 0.25) for (let v = -1; v <= 1; v += 0.25) {
      if (Math.abs(u) + Math.abs(v) > 1.05) continue;
      if (!lowAt(x + u * 74, y + v * 40)) return false;
    }
    return lowAt(x - 60, y + 40) && lowAt(x - 45, y + 50);
  };
  let lift = null;
  {
    const cx = iso(c0, c0).x;
    for (let y = 0; y < 3000 && !lift; y += 4) {
      const xs = [];
      for (let x = -1800; x <= 1800; x += 4) if (Math.abs(x - cx) < 260 && fitsLift(x, y)) xs.push(x);
      if (xs.length) lift = { x: xs.sort((a, b) => Math.abs(a - cx) - Math.abs(b - cx))[0], y: y + 24 };
    }
    if (!fitsLift(lift.x, lift.y)) lift.y -= 24;
  }

  // ---- Objekte und Tierplätze (vom Kartentyp) ----
  const props = [], taken = [];
  const free = (x, y, r) => taken.every((t) => Math.hypot(t.x - x, (t.y - y) * 2) > t.r + r);
  const occupy = (x, y, r) => taken.push({ x, y, r });
  occupy(lift.x, lift.y, 120);
  occupy(lift.x - 50, lift.y + 45, 60);
  for (const r of rampTiles) {
    occupy(r.x, r.y, 46);
    const fwd = r.dir === 'x' ? iso(r.tx + 1, r.ty) : iso(r.tx, r.ty + 1);
    occupy(fwd.x, fwd.y, 40);
  }
  for (const t of highTiles) if (t.left || t.right || !isHigh(t.tx - 1, t.ty) || !isHigh(t.tx, t.ty - 1)) occupy(t.x, t.y, 26);
  for (const t of highTiles) if (isLava(t.tx, t.ty)) occupy(t.x, t.y, 40);
  const randomLand = (pred) => {
    for (let n = 0; n < 400; n++) {
      const tx = 2 + Math.floor(rnd() * (N - 4)), ty = 2 + Math.floor(rnd() * (N - 4));
      if (!isLand(tx, ty) || !pred(tx, ty)) continue;
      const { x, y } = iso(tx, ty);
      return { x: x + (rnd() - 0.5) * 30, y: y + (rnd() - 0.5) * 14, tx, ty };
    }
    return null;
  };
  const put = (kind, p, extra = {}) => {
    const [tx, ty] = tileOf(p.x, p.y);
    props.push({ kind, x: Math.round(p.x), y: Math.round(p.y), ...(isHigh(tx, ty) ? { high: 1 } : {}), ...extra });
  };
  const plateauSpot = (pl) => {
    const inner = pl.tiles.filter(([tx, ty]) => isHigh(tx, ty) && !isLava(tx, ty)
      && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].every(([a, b]) => isHigh(tx + a, ty + b) && !isLava(tx + a, ty + b)));
    if (!inner.length) return null;
    const [tx, ty] = inner[Math.floor(inner.length / 2)];
    return iso(tx, ty);
  };
  const spots = {};
  const api = { ...ctx, rnd, randomLand, put, free, occupy, onLandXY, tileOf, plateauSpot, spots, lift, rampAt };
  cfg.populate(api);

  // Begrenzung des Bodens
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) if (isLand(tx, ty)) {
    const { x, y } = iso(tx, ty);
    minX = Math.min(minX, x - 32); maxX = Math.max(maxX, x + 32); minY = Math.min(minY, y - 16); maxY = Math.max(maxY, y + 26);
  }
  const bounds = { x: Math.floor(minX - 260), y: Math.floor(minY - 240), w: 0, h: 0 };
  bounds.w = Math.ceil(maxX + 260) - bounds.x; bounds.h = Math.ceil(maxY + 240) - bounds.y;

  return { N, land, height, lava, E, highTiles, rampTiles, pieces, props, lift, spots, bounds, palette: P,
    landCount: land.filter(Boolean).length, plateaus: plateaus.map((p) => p.tiles.length) };
}

module.exports = { buildIsland, iso, E };
