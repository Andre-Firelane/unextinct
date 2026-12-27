// Baukasten für Inselkarten (alle Kartentypen des Bioms „Inseln im Indischen Ozean“).
// Gemeinsam: Landform mit Buchten (zusammenhängend; Seen nur als Lagune vom Kartentyp), Abstand zur Küste, Plateaus mit Rampen (eine niedrige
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

  // Meer an einer Seite (cfg.sea, Eiszeit-Felsküste): Kacheln, für die cfg.sea wahr ist, sind Meer, auch jenseits des Rasters.
  // Es reicht bis in den Nebel; dort gibt es keinen Randgürtel.
  const isSea = (tx, ty) => !!cfg.sea && cfg.sea({ N, nz }, tx, ty);
  if (cfg.sea) for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) if (isSea(tx, ty)) land[idx(tx, ty)] = 0;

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
  if (cfg.plateauMerge) {
    // zusammenhängende Plateaus (überlappende Kreise, z. B. Felsrücken der Schlucht) zählen als eines: eine Rampe reicht
    const comp = new Array(N * N).fill(0);
    let nc = 0;
    const keep = new Set();
    for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
      if (!isHigh(tx, ty) || comp[idx(tx, ty)]) continue;
      nc++; const q = [[tx, ty]]; comp[idx(tx, ty)] = nc;
      while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b; if (isHigh(u, v) && !comp[idx(u, v)]) { comp[idx(u, v)] = nc; q.push([u, v]); } } }
    }
    // Rampen in Gruppen (eine Gruppe endet mit side 1); je Rücken höchstens cfg.plateauMerge Rampen (sonst eine je Kreis)
    const groups = [];
    for (let i = 0, g = []; i < ramps.length; i++) { g.push(ramps[i]); if (ramps[i].side === 1) { groups.push(g); g = []; } }
    const per = new Map(), kept = [];
    for (const g of groups) {
      const r = g[0], [a, b] = r.dir === 'x' ? [r.tx - 1, r.ty] : [r.tx, r.ty - 1];
      if (!isHigh(a, b)) continue;
      const c = comp[idx(a, b)], n = per.get(c) || 0;
      if (n >= cfg.plateauMerge) continue;
      per.set(c, n + 1); keep.add(c); kept.push(...g);
    }
    ramps.length = 0; ramps.push(...kept);
    for (let i = 0; i < N * N; i++) if (height[i] === 1 && !keep.has(comp[i])) { height[i] = 0; lava[i] = 0; }
    for (const pl of plateaus) pl.tiles = pl.tiles.filter(([a, b]) => isHigh(a, b));
  } else for (const pl of plateaus) {
    const has = ramps.some((r) => pl.tiles.some(([a, b]) => (r.dir === 'x' ? a === r.tx - 1 && b === r.ty : a === r.tx && b === r.ty - 1)));
    if (!has) { for (const [a, b] of pl.tiles) { height[idx(a, b)] = 0; lava[idx(a, b)] = 0; } pl.tiles = []; }
  }
  Object.assign(ctx, { isHigh, isLava, plateaus });

  // ---- Lagune / Teich: Wasser im Land (vom Kartentyp: [cx, cy, r] oder nichts) ----
  // Eigener Zufall. Die Kacheln werden zu Wasser (kein Land mehr): Flachwasser, Uferwellen und Uferkanten zeichnen sich
  // damit von selbst, begehbar ist es nicht. Der Abstand zur Küste (cd) bleibt wie vorher, damit Farben und Plätze bleiben.
  const lagoonD = new Array(N * N).fill(99);
  let lagoon = null;
  if (cfg.lagoon) {
    let s3 = cfg.seed * 11 + 5;
    const r3 = () => ((s3 = (s3 * 16807) % 2147483647) / 2147483647);
    const nearHigh = (tx, ty) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (isHigh(tx + a, ty + b) || rampAt(tx + a, ty + b)) return true; return false; };
    const spot = cfg.lagoon({ ...ctx, rnd: r3, nearHigh });
    if (spot) {
      const [cx, cy, r, shape] = spot, tiles = [];
      const R = Math.ceil(r) + 2;
      for (let tx = cx - R; tx <= cx + R; tx++) for (let ty = cy - R; ty <= cy + R; ty++) {
        if (!isLand(tx, ty) || cd(tx, ty) < (cfg.lagoonMinCd ?? 3) || nearHigh(tx, ty)) continue;   // lagoonMinCd: Wasser darf näher an den Rand (Billabong)
        if (shape) { if (shape(tx, ty)) tiles.push([tx, ty]); continue; }   // eigene Form vom Kartentyp (z. B. Treppenkante)
        // Uferwelle aus dem Rauschen; ohne Meer (cfg.edge) gröber, sonst reicht das Rauschraster nicht über die ganze Karte
        const wob = cfg.edge ? nz.small(tx * 0.9, ty * 0.9) : nz.small(tx * 2.1, ty * 2.1);
        if (Math.hypot(tx - cx, (ty - cy) * 1.15) + (wob - 0.5) * 1.6 < r) tiles.push([tx, ty]);
      }
      for (const [tx, ty] of tiles) land[idx(tx, ty)] = 0;
      // einzelne Landkacheln, die fast ganz von Wasser umgeben sind, werden auch Wasser (keine Inselchen)
      for (const [tx, ty] of tiles) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = tx + a, y = ty + b;
        if (isLand(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([u, v]) => !isLand(x + u, y + v)).length >= 3) { land[idx(x, y)] = 0; tiles.push([x, y]); }
      }
      const q = tiles.map(([tx, ty]) => { lagoonD[idx(tx, ty)] = 0; return [tx, ty]; });
      while (q.length) {
        const [x, y] = q.shift();
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const nx = x + a, ny = y + b;
          if (nx < 0 || ny < 0 || nx >= N || ny >= N || lagoonD[idx(nx, ny)] <= lagoonD[idx(x, y)] + 1 || lagoonD[idx(x, y)] >= 8) continue;
          lagoonD[idx(nx, ny)] = lagoonD[idx(x, y)] + 1; q.push([nx, ny]);
        }
      }
      const m = tiles.reduce((acc, [tx, ty]) => { const p = iso(tx, ty); return { x: acc.x + p.x / tiles.length, y: acc.y + p.y / tiles.length }; }, { x: 0, y: 0 });
      lagoon = { cx, cy, r, tiles, x: Math.round(m.x), y: Math.round(m.y) };
    }
  }
  const ld = (tx, ty) => (tx < 0 || ty < 0 || tx >= N || ty >= N ? 99 : lagoonD[idx(tx, ty)]);
  // Karten ohne Meer (cfg.edge): der Teich ist das einzige Wasser (zum Angeln); seine Kacheln gehören nicht zum Randgürtel
  // Bach auf Karten ohne Meer (Schmelzwassertal): seine Kacheln sind auch Teich; tailW = sein Lauf in den Randgürtel hinein
  const tailW = new Set();
  const isPond = (tx, ty) => !!cfg.edge && ((ld(tx, ty) === 0 && !isLand(tx, ty)) || isSea(tx, ty) || (rd(tx, ty) === 0 && !isLand(tx, ty)) || tailW.has(tx * 1000 + ty));   // Teich, Bach oder Meer
  Object.assign(ctx, { ld, lagoon, isSea });

  // ---- Fluss: ein Band aus Wasser vom Kartentyp (Kacheln, Brücken, Becken). Wie die Lagune wird es zu Wasser (nicht
  // begehbar, Ufer und Flachwasser zeichnen sich von selbst). Die Kacheln unter den natürlichen Brücken sind begehbar
  // (Land), im Bild aber durchsichtig: darunter zeichnet das Spiel Wasser und Strömung, darüber liegen Stämme oder Felsplatten.
  // Eigener Zufall. Der Abstand zur Küste (cd) bleibt, wie er war: Strand und Palmen bleiben am Meer.
  const riverD = new Array(N * N).fill(99);
  const crossT = new Array(N * N).fill(0);
  let river = null;
  if (cfg.river) {
    let s4 = cfg.seed * 13 + 7;
    const r4 = () => ((s4 = (s4 * 16807) % 2147483647) / 2147483647);
    const nearHigh = (tx, ty) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (isHigh(tx + a, ty + b) || rampAt(tx + a, ty + b)) return true; return false; };
    const res = cfg.river({ ...ctx, rnd: r4, nearHigh, rampAt });
    if (res) {
      const tiles = res.tiles.filter(([tx, ty]) => isLand(tx, ty));
      for (const [tx, ty] of tiles) land[idx(tx, ty)] = 0;
      // einzelne Landkacheln, die fast ganz von Wasser umgeben sind, werden auch Wasser (keine Inselchen)
      for (const [tx, ty] of tiles.slice()) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = tx + a, y = ty + b;
        if (isLand(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([u, v]) => !isLand(x + u, y + v)).length >= 3) { land[idx(x, y)] = 0; tiles.push([x, y]); }
      }
      // Lauf jenseits des Landes (nur ohne Meer): Wasser im Randgürtel, der Bach kommt aus dem Nebel
      const tail = cfg.edge ? res.tiles.filter(([tx, ty]) => !isLand(tx, ty) && !(ld(tx, ty) === 0) && !tiles.some(([a, b]) => a === tx && b === ty)) : [];
      for (const [tx, ty] of tail) tailW.add(tx * 1000 + ty);
      const crossTiles = res.crossings.flatMap((c) => c.tiles);
      for (const [tx, ty] of crossTiles) { land[idx(tx, ty)] = 1; crossT[idx(tx, ty)] = 1; }
      const q = [...tiles, ...crossTiles].map(([tx, ty]) => { riverD[idx(tx, ty)] = 0; return [tx, ty]; });
      while (q.length) {
        const [x, y] = q.shift();
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const nx = x + a, ny = y + b;
          if (nx < 0 || ny < 0 || nx >= N || ny >= N || riverD[idx(nx, ny)] <= riverD[idx(x, y)] + 1 || riverD[idx(x, y)] >= 10) continue;
          riverD[idx(nx, ny)] = riverD[idx(x, y)] + 1; q.push([nx, ny]);
        }
      }
      const pc = iso(res.pool[0], res.pool[1]);
      river = { tiles, tail, source: res.source, crossings: res.crossings, crossTiles, path: res.path, widths: res.widths, pool: { tx: res.pool[0], ty: res.pool[1], x: pc.x, y: pc.y }, meadow: res.meadow };
    }
  }
  const rd = (tx, ty) => (tx < 0 || ty < 0 || tx >= N || ty >= N ? 99 : riverD[idx(tx, ty)]);   // Abstand zum Fluss in Kacheln (Brücke = 0)
  const isCrossing = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && crossT[idx(tx, ty)] === 1;
  Object.assign(ctx, { rd, river, isCrossing });

  // ---- Boden ----
  const P = cfg.palette;
  const pieces = [];
  const add = (svg, x0, y0, x1, y1) => pieces.push({ svg, box: [x0, y0, x1, y1] });
  const diamond = (x, y) => `${x},${y - 16} ${x + 32},${y} ${x},${y + 16} ${x - 32},${y}`;
  // Wasser ist im Bild durchsichtig (Flachwasser zeichnet das Spiel); Wellenstriche im offenen Wasser
  for (let i = 0; i < (cfg.edge ? 0 : 90); i++) {
    const tx = Math.floor(rnd() * (N + 10)) - 5, ty = Math.floor(rnd() * (N + 10)) - 5;
    let near = false;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (isLand(tx + a, ty + b)) near = true;
    if (near) continue;
    const { x, y } = iso(tx, ty);
    add(`<path d="M${x - 10} ${y + 8} q5 -4 10 0 t10 0" fill="none" stroke="${P.foam}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`, x - 12, y + 2, x + 12, y + 12);
  }
  const FS = 1.2;
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
    if (cfg.edge || !isLand(tx, ty) || cd(tx, ty) > 1) continue;
    const { x, y } = iso(tx, ty), wy = y + 10;
    add(`<polygon points="${x},${wy - 16 * FS} ${x + 32 * FS},${wy} ${x},${wy + 16 * FS} ${x - 32 * FS},${wy}" fill="${P.surf}"/>`, x - 39, wy - 20, x + 39, wy + 20);
  }
  // Farbe je Kachel: Index in P.tops (der Kartentyp entscheidet)
  const colOf = (tx, ty) => cfg.color(ctx, tx, ty);
  // Ohne Meer (cfg.edge, Eiszeit, plan.md 6d.8): Kacheln außerhalb des Landes sind Randgürtel (Boden, nicht begehbar, Deko
  // darauf), weiter draußen Nebel. od = Abstand zum Land in Kacheln (0 = Land); der Boden reicht EB Kacheln über das Raster.
  const EB = cfg.edge ? cfg.edge.reach || 8 : 0, EN = N + 2 * EB;
  const outD = new Array(EN * EN).fill(99);
  if (cfg.edge) {
    const q = [];
    for (let tx = -EB; tx < N + EB; tx++) for (let ty = -EB; ty < N + EB; ty++) if (isLand(tx, ty) || (isPond(tx, ty) && !isSea(tx, ty) && !tailW.has(tx * 1000 + ty))) { outD[(tx + EB) * EN + ty + EB] = 0; q.push([tx, ty]); }   // Meer zählt nicht: Nebel nach Abstand zum Land
    while (q.length) {
      const [x, y] = q.shift(), d = outD[(x + EB) * EN + y + EB];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const nx = x + a, ny = y + b;
        if (nx < -EB || ny < -EB || nx >= N + EB || ny >= N + EB || outD[(nx + EB) * EN + ny + EB] <= d + 1) continue;
        outD[(nx + EB) * EN + ny + EB] = d + 1; q.push([nx, ny]);
      }
    }
    for (let tx = -EB; tx < N + EB; tx++) for (let ty = -EB; ty < N + EB; ty++) {
      if (isLand(tx, ty) || isPond(tx, ty)) continue;     // Teich: Wasser zeichnet das Spiel
      const { x, y } = iso(tx, ty), col = P.tops[cfg.edge.color(ctx, tx, ty)];
      // Uferkante zum Bach im Randgürtel (wie an Land): das Wasser liegt 10 px tiefer, sonst bliebe ein heller Streifen frei
      let side = '';
      if (isPond(tx + 1, ty)) side += `<polygon points="${x + 32},${y} ${x},${y + 16} ${x},${y + 26} ${x + 32},${y + 10}" fill="${P.cliffR}"/>`;
      if (isPond(tx, ty + 1)) side += `<polygon points="${x - 32},${y} ${x},${y + 16} ${x},${y + 26} ${x - 32},${y + 10}" fill="${P.cliffL}"/>`;
      add(`${side}<polygon points="${diamond(x, y)}" fill="${col}" stroke="${col}" stroke-width="0.8" stroke-linejoin="round"/>`, x - 33, y - 17, x + 33, y + (side ? 27 : 17));
    }
  }
  const od = (tx, ty) => (tx < -EB || ty < -EB || tx >= N + EB || ty >= N + EB ? 99 : outD[(tx + EB) * EN + ty + EB]);
  ctx.od = od; ctx.isPond = isPond;
  for (let s = 0; s < 2 * N; s++) for (let tx = 0; tx < N; tx++) {
    const ty = s - tx;
    if (ty < 0 || ty >= N || !isLand(tx, ty)) continue;
    const { x, y } = iso(tx, ty);
    if (isCrossing(tx, ty)) continue;                    // unter der Brücke: Wasser (zeichnet das Spiel)
    let svg = '';
    const wet = (a, b) => (cfg.edge ? isPond(a, b) || isCrossing(a, b) : !isLand(a, b) || isCrossing(a, b));   // Uferkante auch zur Brücke/Furt hin (sonst heller Streifen hinter den Steinplatten)
    if (wet(tx + 1, ty)) svg += `<polygon points="${x + 32},${y} ${x},${y + 16} ${x},${y + 26} ${x + 32},${y + 10}" fill="${P.cliffR}"/>`;
    if (wet(tx, ty + 1)) svg += `<polygon points="${x - 32},${y} ${x},${y + 16} ${x},${y + 26} ${x - 32},${y + 10}" fill="${P.cliffL}"/>`;
    const col = P.tops[colOf(tx, ty)];
    svg += `<polygon points="${diamond(x, y)}" fill="${col}" stroke="${col}" stroke-width="0.8" stroke-linejoin="round"/>`;
    add(svg, x - 33, y - 17, x + 33, y + 27);
  }
  // Natürliche Brücken (über dem Wasser, unter allen Figuren): umgestürzte Stämme oder flache Felsplatten
  if (river) {
    let s5 = cfg.seed * 17 + 3;
    const r5 = () => ((s5 = (s5 * 16807) % 2147483647) / 2147483647);
    for (const c of river.crossings) {
      if (c.kind === 'log') { const { svg, box } = logBridge(c, P, r5); add(svg, ...box); }
      else for (const [tx, ty] of c.tiles) { const { svg, box } = stoneSlab(iso(tx, ty), P, r5); add(svg, ...box); }
    }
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

  // ---- Hohes Gras: Flecken aus Kacheln (vom Kartentyp: Mittelpunkte und Größen), nur unten, nicht an der Plattform ----
  // Eigener Zufall, damit Karten ohne hohes Gras (oder mit wenig) ihre bisherigen Plätze für Tiere und Objekte behalten.
  const tall = new Array(N * N).fill(0);
  const isTall = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && tall[idx(tx, ty)] > 0;
  const patches = [];
  if (cfg.tallGrass) {
    let s2 = cfg.seed * 7 + 13;
    const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
    const ng = (() => {                                      // eigenes Rauschen für die Fleckränder
      const G = N + 3, g = []; for (let i = 0; i < G * G; i++) g.push(r2());
      return (x, y) => { const i = Math.floor(x / 2.5) + 1, j = Math.floor(y / 2.5) + 1; return g[Math.max(0, Math.min(G * G - 1, j * G + i))]; };
    })();
    const ok = (tx, ty) => isLand(tx, ty) && !isHigh(tx, ty) && !rampAt(tx, ty) && cd(tx, ty) >= 2 && !isLava(tx, ty)
      && Math.hypot(iso(tx, ty).x - lift.x, iso(tx, ty).y - lift.y) > 230;
    for (const [cx, cy, r] of cfg.tallGrass({ ...ctx, rnd: r2, lift, isHigh, ok })) {
      const id = patches.length + 1, tiles = [];
      const R = Math.ceil(r) + 2;
      for (let tx = cx - R; tx <= cx + R; tx++) for (let ty = cy - R; ty <= cy + R; ty++) {
        if (!ok(tx, ty) || isTall(tx, ty)) continue;
        if (Math.hypot(tx - cx, ty - cy) + (ng(tx, ty) - 0.5) * 2.2 < r) { tall[idx(tx, ty)] = id; tiles.push([tx, ty]); }
      }
      if (tiles.length < 3) { for (const [a, b] of tiles) tall[idx(a, b)] = 0; continue; }
      const m = tiles.reduce((a, [tx, ty]) => { const p = iso(tx, ty); return { x: a.x + p.x / tiles.length, y: a.y + p.y / tiles.length }; }, { x: 0, y: 0 });
      patches.push({ id, x: Math.round(m.x), y: Math.round(m.y), tiles });
    }
    // Ids lückenlos (verworfene Flecken)
    patches.forEach((p, i) => { p.id = i + 1; for (const [a, b] of p.tiles) tall[idx(a, b)] = p.id; });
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
  // Eiszeit-Karten: Brückenköpfe der Steinfurten bleiben frei (Andre 11.12.2026: Findling, Busch und große Schneehaufen
  // standen vor den Furten). Je Ende drei Punkte vom Ufer weg; dort setzt put nichts, und free meldet sie als belegt.
  // Nur auf Eiszeit-Karten, damit die Inselkarten ihre Verteilung behalten.
  const FORD_R = 60;
  const fordKeep = [];
  if (cfg.edge && river) for (const c of river.crossings) for (const e of [c.a, c.b]) {
    const dx = e[0] - c.at[0], dy = e[1] - c.at[1], l = Math.hypot(dx, dy) || 1;
    for (const k of [0, 1.1, 2.2]) fordKeep.push(iso(e[0] + dx / l * k, e[1] + dy / l * k));
  }
  for (const q of fordKeep) occupy(q.x, q.y, FORD_R);
  const FORD_SMALL = new Set(['pebble', 'tuft', 'vtuft', 'steppetuft', 'cotton', 'flowers']);   // flach, darf näher heran
  const nearFord = (p, kind) => fordKeep.some((q) => Math.hypot(q.x - p.x, (q.y - p.y) * 2) < (FORD_SMALL.has(kind) ? FORD_R : FORD_R + 40));
  const put = (kind, p, extra = {}) => {
    const [tx, ty] = tileOf(p.x, p.y);
    if (nearFord(p, kind)) return;
    if ((kind === 'tuft' || kind === 'flowers') && isTall(tx, ty)) return;     // verschwänden im hohen Gras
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
  // Waldstück (Ebenholz-Hain) für Karten, die sonst kein Wald sind: ein Lemur-Baum mit zwei niedrigen Plätzen (Stumpf,
  // Stamm, junger Baum), ein paar Ebenholzbäume drumherum und ein Ring aus Laub (knackt). Gibt den Lemur-Platz zurück.
  const leafTiles = [];
  // Laub um einen Lemur-Baum: kein geschlossener Ring, sondern 3 Bögen (je etwa 50–80°) mit leisen Lücken dazwischen
  const leafRing = (p) => {
    const out = [], a0 = rnd() * Math.PI * 2;
    const arcs = [0, 1, 2].map((i) => ({ c: a0 + i * Math.PI * 2 / 3 + (rnd() - 0.5) * 0.6, w: 0.45 + rnd() * 0.25 }));
    const inArc = (ang) => arcs.some(({ c, w }) => Math.abs(Math.atan2(Math.sin(ang - c), Math.cos(ang - c))) < w);
    const [cx, cy] = tileOf(p.x, p.y);
    for (let tx = cx - 5; tx <= cx + 5; tx++) for (let ty = cy - 5; ty <= cy + 5; ty++) {
      const q = iso(tx, ty), dx = q.x - p.x, dy = (q.y - p.y) * 2, d = Math.hypot(dx, dy);
      if (d > 40 && d < 150 && inArc(Math.atan2(dy, dx)) && rnd() < 0.85) out.push([tx, ty]);
    }
    return out;
  };
  const grove = (pred, avoid = [], clear = 120, minLift = 420, minAvoid = 260) => {
    const { EBONY, SEAT } = require('../stil-tests/forest.cjs');
    const LOW = ['stump', 'log', 'sapling'];
    spots.lemur = spots.lemur || [];
    const flat = (q) => { const [tx, ty] = tileOf(q.x, q.y); return onLandXY(q.x, q.y) && !isHigh(tx, ty) && !isTall(tx, ty) && cd(tx, ty) >= 3 && rd(tx, ty) >= 1; };
    for (let n = 0; n < 3000; n++) {
      const p = randomLand(pred);
      if (!p || Math.hypot(p.x - lift.x, p.y - lift.y) < minLift || !free(p.x, p.y, clear) || avoid.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < minAvoid)) continue;
      const seats = [], a0 = rnd() * Math.PI * 2;
      for (let k = 0; k < 2; k++) for (let m = 0; m < 12; m++) {
        const a = a0 + k * Math.PI + (rnd() - 0.5) * 1.2, d = 110 + rnd() * 40;
        const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
        if (!flat(q) || !free(q.x, q.y, 34)) continue;
        seats.push({ ...q, kind: LOW[(spots.lemur.length + k) % 3] }); break;
      }
      if (seats.length < 2) continue;
      put('ebony', p, { frame: 0, flip: rnd() < 0.5 }); occupy(p.x, p.y, 40);
      for (const q of seats) { put(q.kind, q, { flip: q.kind === 'log' ? false : rnd() < 0.5 }); occupy(q.x, q.y, q.kind === 'log' ? 44 : 28); }
      // ein paar Ebenholzbäume drumherum (nicht zwischen Baum und Plätzen)
      for (let m = 0, k = 0; m < 40 && k < 5; m++) {
        const a = rnd() * Math.PI * 2, d = 70 + rnd() * 90;
        const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 };
        if (!flat(q) || !free(q.x, q.y, 30)) continue;
        put('ebony', q, { frame: Math.floor(rnd() * 3), flip: rnd() < 0.5 }); occupy(q.x, q.y, 30); k++;
      }
      leafTiles.push(...leafRing(p));
      const spot = { x: p.x, y: p.y, trunkY: EBONY[0].h, seats: seats.map((q) => ({ x: Math.round(q.x), y: Math.round(q.y), kind: q.kind, h: SEAT[q.kind] })) };
      spots.lemur.push(spot);
      return spot;
    }
    return null;
  };
  const api = { ...ctx, props, rnd, randomLand, put, free, occupy, onLandXY, tileOf, plateauSpot, spots, lift, rampAt, isTall, patches, grove, leafRing };
  cfg.populate(api);
  // Bodenzeichen des Kartentyps (Fußspuren, Glitzern): über den Kacheln, unter allem anderen
  if (cfg.decals) for (const d of cfg.decals(api)) add(d.svg, ...d.box);

  // Vorrat an Tierplätzen auffüllen (cfg.extraSpots = { dodo: 6, tortoise: 5 }): der Durchlauf wählt daraus zufällig aus.
  // Eigener Zufall und erst nach allem anderen, damit die Karte selbst gleich bleibt. Dodos kommen paarweise (Grüppchen):
  // ein neuer Platz neben dem letzten, wenn der noch allein ist, sonst weit weg von allen anderen Dodos.
  if (cfg.extraSpots) {
    let s6 = cfg.seed * 19 + 11;
    const r6 = () => ((s6 = (s6 * 16807) % 2147483647) / 2147483647);
    const all = () => Object.values(spots).filter(Array.isArray).flat();
    const far = (p, list, d) => list.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > d);
    for (const [sp, want] of Object.entries(cfg.extraSpots)) {
      spots[sp] = spots[sp] || [];
      const own = spots[sp];
      for (let n = 0; n < 8000 && own.length < want; n++) {
        const tx = 2 + Math.floor(r6() * (N - 4)), ty = 2 + Math.floor(r6() * (N - 4));
        if (!isLand(tx, ty) || isHigh(tx, ty) || isTall(tx, ty) || isLava(tx, ty) || cd(tx, ty) < 3 || rd(tx, ty) < 2) continue;
        const q = iso(tx, ty), p = { x: Math.round(q.x + (r6() - 0.5) * 20), y: Math.round(q.y + (r6() - 0.5) * 10) };
        if (!onLandXY(p.x, p.y) || Math.hypot(p.x - lift.x, p.y - lift.y) < 220 || !free(p.x, p.y, sp === 'tortoise' ? 70 : 50)) continue;
        if (!far(p, all().filter((o) => !own.includes(o)), 140)) continue;
        if (sp === 'dodo') {
          const last = own[own.length - 1];
          if (own.length % 2) { const d = Math.hypot(p.x - last.x, p.y - last.y); if (d < 80 || d > 200) continue; }
          else if (!far(p, own, 260)) continue;
        } else if (!far(p, own, 240)) continue;
        own.push(p); occupy(p.x, p.y, sp === 'tortoise' ? 80 : 60);
      }
    }
  }

  // Hohes Gras: dunklerer Grund unter jedem Fleck (aus der Ferne lesbar) und ein Büschel je Kachel (eigener Zufall)
  // Kein hohes Gras unter Tierplätzen und großen Objekten (Büsche, Palmen, Felsen): dort wieder frei
  for (const pt of patches) {
    pt.tiles = pt.tiles.filter(([tx, ty]) => {
      const q = iso(tx, ty);
      const hit = taken.some((t) => t.r >= 14 && Math.hypot(t.x - q.x, (t.y - q.y) * 2) < t.r + 14);
      if (hit) tall[idx(tx, ty)] = 0;
      return !hit;
    });
  }
  if (patches.length) {
    let s3 = cfg.seed * 3 + 5;
    const r3 = () => ((s3 = (s3 * 16807) % 2147483647) / 2147483647);
    for (const pt of patches) for (const [tx, ty] of pt.tiles) {
      const { x, y } = iso(tx, ty);
      add(`<polygon points="${diamond(x, y)}" fill="${P.tallTop}" stroke="${P.tallTop}" stroke-width="0.8" stroke-linejoin="round"/>`, x - 33, y - 17, x + 33, y + 17);
      props.push({ kind: 'tallgrass', x: Math.round(x + (r3() - 0.5) * 10), y: Math.round(y + (r3() - 0.5) * 4), frame: Math.floor(r3() * 4),
        flip: r3() < 0.5, patch: pt.id });
    }
  }

  // Geröll (laut beim Drüberlaufen, siehe Spiel): Kacheln, die der Kartentyp nach dem Verteilen der Tierplätze wählt.
  // Wird über den Boden gelegt: dunklerer Grund mit vielen kantigen Steinchen
  // Werte: 1 Geröll (Steinchen), 2 Laub (Blätter und Zweige); beides knackt im Spiel
  const scree = new Array(N * N).fill(0);
  const LEAF = { base: P.leafBase || P.scree || '#5E6A45', L: P.screeL || '#C8964F', M: P.screeM || '#A8733A', D: P.screeD || '#7A5432', twig: P.twig || '#5A3F2B' };
  const groundTiles = [...(cfg.scree ? cfg.scree(api).map((t) => t.length > 2 ? t : [...t, P.screeLeaves ? 2 : 1]) : []), ...leafTiles.map((t) => [...t, 2])];
  {
    for (const [tx, ty, kind] of groundTiles) {
      if (!isLand(tx, ty) || isHigh(tx, ty) || isLava(tx, ty) || rampAt(tx, ty) || isTall(tx, ty) || scree[idx(tx, ty)]) continue;
      scree[idx(tx, ty)] = kind;
      if (kind === 3) continue;   // 3 Trockenkruste (Outback): knackt, die Karte zeichnet sie selbst (Farbe, Risse)
      const { x, y } = iso(tx, ty);
      const base = kind === 2 ? LEAF.base : P.scree;
      let svg = `<polygon points="${diamond(x, y)}" fill="${base}" stroke="${base}" stroke-width="0.8" stroke-linejoin="round"/>`;
      // Laub: statt Steinchen viele kleine, schräge Blätter und ein paar Zweige
      if (kind === 2) {
        for (let i = 0; i < 22; i++) {
          const u = rnd() * 2 - 1, v = rnd() * 2 - 1;
          if (Math.abs(u) + Math.abs(v) > 0.9) continue;
          const px = x + u * 32, py = y + v * 16, r = 2.2 + rnd() * 1.8, a = rnd() * 180, col = [LEAF.L, LEAF.D, LEAF.M][Math.floor(rnd() * 3)];
          svg += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.45).toFixed(1)}" transform="rotate(${a.toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${col}"/>`;
        }
        if (rnd() < 0.6) {
          const px = x + (rnd() - 0.5) * 30, py = y + (rnd() - 0.5) * 12, l = 7 + rnd() * 5, a = (rnd() - 0.5) * 0.8;
          svg += `<path d="M${(px - l).toFixed(1)} ${(py - l * a).toFixed(1)} L${(px + l).toFixed(1)} ${(py + l * a).toFixed(1)} M${px.toFixed(1)} ${py.toFixed(1)} l3 -3" stroke="${LEAF.twig}" stroke-width="1.3" stroke-linecap="round"/>`;
        }
        add(svg, x - 33, y - 17, x + 33, y + 17);
        continue;
      }
      for (let i = 0; i < 14; i++) {
        const u = rnd() * 2 - 1, v = rnd() * 2 - 1;
        if (Math.abs(u) + Math.abs(v) > 0.86) continue;
        const px = x + u * 32, py = y + v * 16, r = 1.6 + rnd() * 2.4, col = rnd() < 0.55 ? P.screeL : P.screeD;
        const q = (a, b) => `${(px + a * r).toFixed(1)} ${(py + b * r).toFixed(1)}`;
        svg += `<path d="M${q(-1, 0)} L${q(-0.3, -0.8)} L${q(1, -0.3)} L${q(0.6, 0.5)} L${q(-0.4, 0.6)} Z" fill="${col}"/>`;
      }
      add(svg, x - 33, y - 17, x + 33, y + 17);
    }
  }

  // Strömung für das Spiel: je Flusskachel (auch unter den Brücken) Richtung (Weltpixel), Weg ab der Quelle und Tempo
  let flow = null;
  if (river) {
    const W = (tx, ty) => ({ x: (tx - ty) * TW / 2, y: (tx + ty) * TH / 2 });
    const arc = [0];
    for (let i = 1; i < river.path.length; i++) {
      const a = W(...river.path[i - 1]), b = W(...river.path[i]);
      arc.push(arc[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
    }
    flow = [...river.tiles.map((t) => [...t, 0]), ...river.tail.map((t) => [...t, 0]), ...river.crossTiles.map((t) => [...t, 1])].map(([tx, ty, u]) => {
      let bi = 0, bd = 1e9;
      river.path.forEach(([px, py], i) => { const d = (px - tx) ** 2 + (py - ty) ** 2; if (d < bd) { bd = d; bi = i; } });
      const L = river.path.length, a = river.path[Math.max(0, bi - 2)], b = river.path[Math.min(L - 1, bi + 2)];
      const d = W(b[0] - a[0], b[1] - a[1]), l = Math.hypot(d.x, d.y) || 1;
      const { x, y } = iso(tx, ty);
      return { x, y, fx: +(d.x / l).toFixed(3), fy: +(d.y / l).toFixed(3), s: Math.round(arc[bi]), v: +(1.6 / river.widths[bi]).toFixed(2), ...(u ? { u: 1 } : {}) };
    });
  }

  // Nebel jenseits des Randgürtels (ohne Meer): Rauten je Kachel, Dichte nach Abstand zum Land, weich gezeichnet.
  // Eigene Bildteile (im Spiel über allen Figuren); Farbe cfg.edge.fog
  const fog = [];
  if (cfg.edge) {
    const F = cfg.edge, a = (d) => Math.max(0, Math.min(1, (d - F.from) / F.span));
    const aSea = (d) => Math.max(0, Math.min(1, (d - (F.seaFrom ?? 6)) / (F.seaSpan ?? 4)));   // übers Meer sieht man weiter
    for (let tx = -EB - 4; tx < N + EB + 4; tx++) for (let ty = -EB - 4; ty < N + EB + 4; ty++) {   // über den Boden hinaus (Unschärfe am Rand)
      const k = isSea(tx, ty) ? aSea(od(tx, ty)) : a(od(tx, ty));
      if (k <= 0) continue;
      const { x, y } = iso(tx, ty);
      fog.push({ svg: `<polygon points="${x},${y - 18} ${x + 36},${y} ${x},${y + 18} ${x - 36},${y}" fill="${F.fog}" opacity="${k.toFixed(2)}"/>`, box: [x - 36, y - 18, x + 36, y + 18] });
    }
  }

  // Meereskacheln (Wasser zeichnet das Spiel), bis in den Nebel
  const seaTiles = [];
  if (cfg.sea) for (let tx = -EB; tx < N + EB; tx++) for (let ty = -EB; ty < N + EB; ty++) if (isSea(tx, ty) && !isLand(tx, ty)) seaTiles.push([tx, ty]);

  // Begrenzung des Bodens
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) if (isLand(tx, ty)) {
    const { x, y } = iso(tx, ty);
    minX = Math.min(minX, x - 32); maxX = Math.max(maxX, x + 32); minY = Math.min(minY, y - 16); maxY = Math.max(maxY, y + 26);
  }
  const bounds = { x: Math.floor(minX - 260), y: Math.floor(minY - 240), w: 0, h: 0 };
  bounds.w = Math.ceil(maxX + 260) - bounds.x; bounds.h = Math.ceil(maxY + 240) - bounds.y;

  // Schnee je Kachel (cfg.snowTops: Farbindizes, die Schnee sind): dort hinterlässt Ivy Fußstapfen (src/scenes/ClearingScene.js)
  const snow = cfg.snowTops ? land.map((v, i) => (v === 1 && cfg.snowTops.includes(colOf(Math.floor(i / N), i % N)) ? 1 : 0)) : null;
  return { snow, fog, fogColor: cfg.edge ? cfg.edge.fog : null, fogBlur: cfg.edge ? cfg.edge.blur || 12 : 0, lagoon: lagoon && { x: lagoon.x, y: lagoon.y, tiles: lagoon.tiles.length }, lake: cfg.edge && lagoon && (river || cfg.iceLake) ? lagoon.tiles.filter(([a, b]) => !isLand(a, b)) : null, pond: cfg.edge && (lagoon || cfg.sea || river) ? [...(lagoon ? lagoon.tiles.filter(([a, b]) => !isLand(a, b)) : []), ...seaTiles, ...(river ? [...river.tiles, ...river.tail] : [])] : null, sea: cfg.sea ? 1 : 0, flow, N, land, height, lava, scree, tall, patches: patches.map((p) => ({ id: p.id, x: p.x, y: p.y, n: p.tiles.length })), tallColor: cfg.tallColor || 'green', E, highTiles, rampTiles, pieces, props, lift, spots, bounds, palette: P,
    landCount: land.filter(Boolean).length, plateaus: plateaus.map((p) => p.tiles.length) };
}

// Brücke aus zwei umgestürzten Stämmen von Ufer zu Ufer (Enden c.a, c.b in Kachelkoordinaten), nebeneinander quer zur Strömung
function logBridge(c, P, rnd) {
  const A = iso(...c.a), B = iso(...c.b);
  const F = { x: (c.flow[0] - c.flow[1]) * 32, y: (c.flow[0] + c.flow[1]) * 16 };       // eine Kachel in Flussrichtung (Welt)
  const fl = Math.hypot(F.x, F.y) || 1;
  const off = 15 / fl;                                                                    // Abstand der beiden Stämme
  let ux = B.x - A.x, uy = B.y - A.y; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
  let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }                              // Quer zum Stamm, nach oben
  const f = (n) => n.toFixed(1), pt = (p) => `${f(p.x)},${f(p.y)}`;
  const BARK = { D: '#4E3B2C', M: '#6B5039', L: '#8A6A4A', cut: '#C9A77A', ring: '#A8865C', moss: '#6E8F4E' };
  const logs = [-1, 1].map((k) => ({ dx: F.x * off * k, dy: F.y * off * k + 10, r: 9 + rnd() * 1.5, k })).sort((a, b) => a.dy - b.dy);
  let svg = '', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const L of logs) {
    const a = { x: A.x + L.dx, y: A.y + L.dy - 4 }, b = { x: B.x + L.dx, y: B.y + L.dy - 4 }, r = L.r;
    const o = (p, s) => ({ x: p.x + nx * r * s, y: p.y + ny * r * s });
    svg += `<ellipse cx="${f((a.x + b.x) / 2)}" cy="${f((a.y + b.y) / 2 + 7)}" rx="${f(ul / 2 + 4)}" ry="5" transform="rotate(${f(Math.atan2(uy, ux) * 180 / Math.PI)} ${f((a.x + b.x) / 2)} ${f((a.y + b.y) / 2 + 7)})" fill="#1F3B3A" opacity="0.18"/>`;
    // Enden: nur das vordere (zum Betrachter, weiter unten im Bild) zeigt die helle Schnittfläche; hinten endet die Rinde rund
    const [back, front] = a.y < b.y ? [a, b] : [b, a];
    const cap = (p, fill, extra = '') => `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(r * 0.55)}" ry="${f(r)}" transform="rotate(${f(Math.atan2(ny, nx) * 180 / Math.PI + 90)} ${f(p.x)} ${f(p.y)})" fill="${fill}"${extra}/>`;
    svg += cap(back, BARK.D);
    svg += `<polygon points="${pt(o(a, 1))} ${pt(o(b, 1))} ${pt(o(b, -1))} ${pt(o(a, -1))}" fill="${BARK.M}"/>`;
    svg += `<polygon points="${pt(o(a, 1))} ${pt(o(b, 1))} ${pt(o(b, 0.25))} ${pt(o(a, 0.25))}" fill="${BARK.L}"/>`;
    svg += `<polygon points="${pt(o(a, -0.55))} ${pt(o(b, -0.55))} ${pt(o(b, -1))} ${pt(o(a, -1))}" fill="${BARK.D}"/>`;
    // Rindenrisse und Moos
    for (let i = 0; i < 5; i++) {
      const t = 0.12 + rnd() * 0.76, p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, l = 6 + rnd() * 8;
      svg += `<path d="M${pt(o(p, 0.1 + rnd() * 0.5))} l${f(ux * l)} ${f(uy * l)}" stroke="${BARK.D}" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>`;
    }
    const mt = 0.3 + rnd() * 0.4, mp = { x: a.x + (b.x - a.x) * mt, y: a.y + (b.y - a.y) * mt };
    svg += `<polygon points="${pt(o(mp, 1.05))} ${pt(o({ x: mp.x + ux * 22, y: mp.y + uy * 22 }, 1.05))} ${pt(o({ x: mp.x + ux * 16, y: mp.y + uy * 16 }, 0.4))} ${pt(o({ x: mp.x + ux * 4, y: mp.y + uy * 4 }, 0.5))}" fill="${BARK.moss}"/>`;
    // Aststummel
    const st = 0.35 + rnd() * 0.3, sp = o({ x: a.x + (b.x - a.x) * st, y: a.y + (b.y - a.y) * st }, 0.7);
    svg += `<path d="M${pt(sp)} l${f(-6 * L.k + ux * 3)} -9 l4 1 Z" fill="${BARK.D}"/>`;
    // Schnittflächen an beiden Enden
    svg += cap(front, BARK.cut, ` stroke="${BARK.ring}" stroke-width="1"`);
    for (const p of [a, b]) { x0 = Math.min(x0, p.x - 20); x1 = Math.max(x1, p.x + 20); y0 = Math.min(y0, p.y - 20); y1 = Math.max(y1, p.y + 20); }
  }
  return { svg, box: [x0, y0, x1, y1] };
}
// Flache Felsplatte auf einer Kachel unter der Brücke: kantig, oben hell, seitlich dunkel, knapp über dem Wasser
function stoneSlab(c, P, rnd) {
  const f = (n) => n.toFixed(1), k = 7, pts = [];
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + rnd() * 0.4, w = 0.8 + rnd() * 0.22;
    pts.push({ x: c.x + Math.cos(a) * 30 * w, y: c.y + 6 + Math.sin(a) * 15 * w });
  }
  const P2 = (dy) => pts.map((p) => `${f(p.x)},${f(p.y + dy)}`).join(' ');
  let svg = `<polygon points="${P2(5)}" fill="#1F3B3A" opacity="0.18"/>`;
  svg += `<polygon points="${P2(3)}" fill="#7E7A6C"/>`;
  svg += `<polygon points="${P2(0)}" fill="#B5AE9A"/>`;
  svg += `<polygon points="${pts.slice(3).concat(pts[0]).map((p) => `${f(p.x + (c.x - p.x) * 0.35)},${f(p.y + (c.y + 6 - p.y) * 0.35)}`).join(' ')}" fill="#CFC8B3"/>`;
  return { svg, box: [c.x - 36, c.y - 14, c.x + 36, c.y + 28] };
}

module.exports = { buildIsland, iso, E };
