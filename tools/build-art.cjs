// Baut alle Grafiken fürs Spiel aus den Figuren-Skripten in stil-tests/ (Vektor aus Code, kein Bildgenerator).
// Schreibt public/art/*.svg (Bildbögen, 12 Spalten) und public/art/art.json (Zellen, Insel, Objekte).
// Phaser lädt die SVGs und rastert sie in passender Größe; die Bögen sind daher in jeder Auflösung scharf.
const fs = require('fs'), path = require('path');
const ST = path.join(__dirname, '..', 'stil-tests');
const OUT = path.join(__dirname, '..', 'public', 'art');
const { DEFS } = require(path.join(ST, 'chars.cjs'));
const scene = require(path.join(ST, 'scene.cjs'));
const fx = require(path.join(ST, 'fx.cjs'));
const { portrait, C: PC } = require(path.join(ST, 'prof.cjs'));
const big = require(path.join(__dirname, '..', 'maps', 'mauritius.cjs'));
const volcano = require(path.join(__dirname, '..', 'maps', 'volcano.cjs'));
const vol = require(path.join(ST, 'volcano.cjs'));
const terrain = require(path.join(__dirname, '..', 'maps', 'terrain.cjs'));
const amb = require(path.join(ST, 'ambient.cjs'));
const figs = { girl: require(path.join(ST, 'girl.cjs')), dodo: require(path.join(ST, 'dodo.cjs')), tortoise: require(path.join(ST, 'tortoise.cjs')), skink: require(path.join(ST, 'skink.cjs')) };

fs.mkdirSync(OUT, { recursive: true });
const COLS = 12;
const meta = { sheets: {}, figs: {}, maps: {} };

// Ein Bogen: N Bilder aus draw(p, i), Zelle CW x CH, Fußpunkt FX/FY
function sheet(name, N, cell, draw, defs = DEFS) {
  const { CW, CH, FX, FY } = cell;
  const rows = Math.ceil(N / COLS), cols = Math.min(N, COLS);
  let cells = '';
  for (let i = 0; i < N; i++) {
    const x = (i % COLS) * CW + FX, y = Math.floor(i / COLS) * CH + FY;
    cells += `<g transform="translate(${x} ${y})">${draw(i / N, i)}</g>`;
  }
  const W = CW * cols, H = CH * rows;
  fs.writeFileSync(path.join(OUT, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>${cells}</svg>`);
  meta.sheets[name] = { N, CW, CH, FX, FY };
}

// ---- Figuren ----
const ANIMS = {
  girl: { walk: 12, walkBack: 12, idle: 48, idleBack: 48, listen: 48, record: 48, reach: 24 },
  dodo: { walk: 12, walkBack: 12, idle: 48, idleBack: 48, call: 24, joy: 24 },
  tortoise: { walk: 12, walkBack: 12, idle: 48, idleBack: 48, hide: 12, eat: 24, call: 24, joy: 24 },
  skink: { walk: 12, walkBack: 12, idle: 48, idleBack: 48, doze: 48, call: 24, joy: 24 },
};
for (const [fig, anims] of Object.entries(ANIMS)) {
  const M = figs[fig];
  for (const [kind, N] of Object.entries(anims)) {
    const cell = (M.CELLS && M.CELLS[kind]) || M.CELL;
    const hands = [];
    sheet(`${fig}-${kind}`, N, cell, (p) => { const s = M[kind](p); if (M.HAND) hands.push(M.HAND.near && M.HAND.near.map((v) => +v.toFixed(1))); return s; });
    if (M.HAND) meta.sheets[`${fig}-${kind}`].hands = hands;
  }
  meta.figs[fig] = { TRAVEL: M.TRAVEL };
}

// ---- Effekte und Aufzug ----
const FX = { arcsBlue: 12, arcsTeal: 12, rings: 12, noteBlue: 24, noteTeal: 24, progress: 25, liftBack: 1, liftFront: 1, liftShadow: 1,
  arcsTort: 12, noteTort: 24, progressTort: 25, fruit: 4, liftRamp: 12, arcsSkink: 12, noteSkink: 24, progressSkink: 25 };
for (const [kind, N] of Object.entries(FX)) sheet(`fx-${kind}`, N, fx.CELLS[kind], (p) => fx[kind](N > 1 ? p : 0));

// ---- Insel: Boden als ein Bild ----
const landTiles = [];
let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
for (let tx = 0; tx < scene.N; tx++) for (let ty = 0; ty < scene.N; ty++) {
  const on = scene.land(tx, ty);
  landTiles.push(on ? 1 : 0);
  if (!on) continue;
  const { x, y } = scene.iso(tx, ty);
  minX = Math.min(minX, x - 32); maxX = Math.max(maxX, x + 32);
  minY = Math.min(minY, y - 16); maxY = Math.max(maxY, y + 26);
}
const GB = { x: Math.floor(minX - 220), y: Math.floor(minY - 200), w: 0, h: 0 };
GB.w = Math.ceil(maxX + 220) - GB.x; GB.h = Math.ceil(maxY + 200) - GB.y;
const g = scene.ground;
fs.writeFileSync(path.join(OUT, 'ground-tutorial-0.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${GB.x} ${GB.y} ${GB.w} ${GB.h}" width="${GB.w}" height="${GB.h}">` +
  `${g.waves}${g.foam}${g.landTiles}</svg>`);

// ---- Objekte der Insel ----
const PALM = { CW: 170, CH: 210, FX: 85, FY: 190 };
const props = [];
let palmNo = 0;
for (const o of scene.objs) {
  if (!o.kind || o.kind === 'dodo' || o.kind === 'girl') continue;
  if (o.kind === 'palm') {
    const [h, lean, ph] = o.args;
    const key = `palm${palmNo++}`;
    sheet(`prop-${key}`, 24, PALM, (p) => scene.palm(h, lean, ph, p));
    props.push({ kind: 'palm', key: `prop-${key}`, x: o.x, y: o.y, block: { x: 0, y: 0, r: 9 } });
  } else {
    const s = o.args[0] || 1;
    props.push({
      kind: o.kind, key: `prop-${o.kind}`, x: o.x, y: o.y, scale: s,
      block: o.kind === 'bush' ? { x: 0, y: -2, r: 24 * s } : o.kind === 'rock' ? { x: 0, y: -2, r: 17 * s } : o.kind === 'nest' ? { x: 0, y: -2, r: 15 } : null,
    });
  }
}
const PCELL = {
  bush: { CW: 76, CH: 56, FX: 38, FY: 48 }, rock: { CW: 44, CH: 30, FX: 22, FY: 24 },
  nest: { CW: 44, CH: 30, FX: 22, FY: 22 }, tuft: { CW: 18, CH: 16, FX: 9, FY: 14 },
};
for (const k of Object.keys(PCELL)) sheet(`prop-${k}`, 1, PCELL[k], () => scene[k]());

// ---- Prof. EZ: Porträt fürs Funkfenster (sprechen 24, ruhig 24, blinzeln 1) ----
const PROF = { CW: 100, CH: 100, FX: 0, FY: 0 };
const profFrame = (p, i) => {
  let o;
  if (i < 24) {                                   // sprechen: Schnauzer wippt pro Silbe, Brauen tanzen, Kopf nickt
    const k = i * 1.13;
    o = { must: i % 3 === 2 ? 0 : 1.2 + 1.1 * Math.abs(Math.sin(k * 1.7)), mustRot: 2.2 * Math.sin(k * 0.95),
      brow: 1.2 + 1.3 * Math.max(0, Math.sin(k * 0.6)), tilt: 2.2 * Math.sin(k * 0.33) };
  } else if (i < 48) {                            // ruhig: Kopf wiegt leicht
    o = { brow: 0.6, tilt: 1.2 * Math.sin(Math.PI * 2 * (i - 24) / 24) };
  } else o = { brow: 0.6, blink: true };
  return `<rect width="100" height="100" fill="${PC.bg}"/>${portrait(o)}`;
};
sheet('prof', 49, PROF, profFrame, '');

meta.maps.tutorial = { N: scene.N, land: landTiles, bounds: GB, chunks: [{ key: 'ground-tutorial-0', ...GB }], props };

// ---- Große Karten (je Kartentyp): Boden in Stücken (1024 Weltpixel, nur Stücke mit Inhalt), Gelände-Bögen nach der
// Palette des Kartentyps, Objekte. Palmen-Arten und Objekt-Bögen sind für alle Karten gemeinsam.
const PALM_V = [[120, 16], [105, -14], [95, 12], [130, -8]];
PALM_V.forEach(([h, lean], i) => sheet(`prop-palm${'ABCD'[i]}`, 24, PALM, (p) => scene.palm(h, lean, 0, p)));
sheet('prop-lavarock', 3, vol.CELLS.lavaRock, (p, i) => vol.lavaRock(p, i));
sheet('prop-fern', 2, vol.CELLS.fern, (p, i) => vol.fern(p, i));
sheet('prop-snag', 1, vol.CELLS.snag, () => vol.snag());
sheet('prop-vent', 1, vol.CELLS.vent, () => vol.vent());
sheet('prop-baskrock', 1, vol.CELLS.baskRock, () => vol.baskRock());
sheet('prop-crevice', 1, vol.CELLS.crevice, () => vol.crevice());
sheet('tile-lava-glow', 1, terrain.CELL, () => terrain.lavaGlow());
const BLOCK = {
  palm: () => ({ x: 0, y: 0, r: 9 }), bush: (s) => ({ x: 0, y: -2, r: 24 * s }), rock: (s) => ({ x: 0, y: -2, r: 17 * s }),
  nest: () => ({ x: 0, y: -2, r: 15 }), lavarock: (s) => ({ x: 0, y: -2, r: 19 * s }), snag: () => ({ x: 0, y: 0, r: 7 }),
  baskrock: () => ({ x: 0, y: -2, r: 14 }),
};
function addBigMap(id, M) {
  const B = M.bounds, CH = 1024, chunks = [], P = M.palette, T = P.tops.length;
  for (let y = B.y; y < B.y + B.h; y += CH) for (let x = B.x; x < B.x + B.w; x += CH) {
    const w = Math.min(CH, B.x + B.w - x), h = Math.min(CH, B.y + B.h - y);
    const inside = M.pieces.filter((q) => q.box[2] > x - 2 && q.box[0] < x + w + 2 && q.box[3] > y - 2 && q.box[1] < y + h + 2);
    if (!inside.length) continue;
    const key = `ground-${id}-${chunks.length}`;
    // 3 px Überlappung zu den Nachbarstücken, sonst bleibt beim Skalieren eine feine Naht sichtbar
    const O = 3, X = x - O, Y = y - O, Wd = w + 2 * O, Hd = h + 2 * O;
    fs.writeFileSync(path.join(OUT, `${key}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X} ${Y} ${Wd} ${Hd}" width="${Wd}" height="${Hd}">${inside.map((q) => q.svg).join('')}</svg>`);
    chunks.push({ key, x: X, y: Y, w: Wd, h: Hd });
  }
  // Höhenstufe: Plateau-Kachel = Bild col*16 + left*8 + right*4 + bx*2 + by; Rampe = dir*(2T) + col*2 + side
  const tileHigh = `tile-high-${id}`, tileRamp = `tile-ramp-${id}`;
  sheet(tileHigh, T * 16, terrain.CELL, (p, i) => terrain.highTile(P, i >> 4, (i >> 3) & 1, (i >> 2) & 1, (i >> 1) & 1, i & 1));
  sheet(tileRamp, 4 * T, terrain.CELL, (p, i) => terrain.ramp(P, Math.floor(i / (2 * T)) ? 'y' : 'x', Math.floor(i / 2) % T, i & 1));
  const high = M.highTiles.map((q) => ({ x: q.x, y: q.y, f: q.col * 16 + q.left * 8 + q.right * 4 + q.bx * 2 + q.by, ...(q.col === P.lavaTop ? { lava: 1 } : {}) }));
  const ramps = M.rampTiles.map((q) => ({ tx: q.tx, ty: q.ty, x: q.x, y: q.y, dir: q.dir, f: (q.dir === 'y' ? 2 * T : 0) + q.col * 2 + q.side }));
  const props = M.props.map((q) => ({
    kind: q.kind, key: q.kind === 'palm' ? `prop-palm${'ABCD'[q.variant]}` : `prop-${q.kind}`, x: q.x, y: q.y,
    ...(q.kind === 'flowers' ? { frame: q.variant } : q.frame !== undefined ? { frame: q.frame } : {}),
    scale: q.scale, flip: q.flip, phase: q.phase, block: BLOCK[q.kind] ? BLOCK[q.kind](q.scale || 1) : null, ...(q.high ? { high: 1 } : {}),
  }));
  meta.maps[id] = { N: M.N, land: M.land, height: M.height, lava: M.lava, E: M.E, high, ramps, tileHigh, tileRamp,
    shallow: P.shallow, deep: P.deep, bounds: B, chunks, props, lift: M.lift, spots: M.spots };
}
addBigMap('mauritius', big);
addBigMap('volcano', volcano);

// ---- Leben auf der Karte: Blumen (3 Arten), Schmetterlinge (3 Farben × 6 Bilder), Seevogel (8 Bilder) ----
sheet('prop-flowers', 3, amb.CELLS.flowers, (p, i) => amb.flowers(p, i));
sheet('fx-butterfly', 18, amb.CELLS.butterfly, (p, i) => amb.butterfly((i % 6) / 6, Math.floor(i / 6)));
sheet('fx-bird', 8, amb.CELLS.bird, (p) => amb.bird(p));
// Werkzeug in der Hand (Ursprung = Hand): Futterbeutel hängt an der Schnur
sheet('fx-carry-food', 1, { CW: 20, CH: 32, FX: 10, FY: 4 }, () => amb.carryFood());

// ---- Tierbilder fürs HUD (Ruhe-Pose, Bild 0) ----
for (const [sp, box] of Object.entries({ dodo: [-30, -66, 64, 70], tortoise: [-70, -60, 116, 64], skink: [-44, -34, 88, 56] })) {
  fs.writeFileSync(path.join(OUT, `icon-${sp}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${box[2]}" height="${box[3]}"><defs>${DEFS}</defs>${figs[sp].idle(0)}</svg>`);
}
fs.writeFileSync(path.join(OUT, 'art.json'), JSON.stringify(meta));
console.log('Grafiken gebaut:', Object.keys(meta.sheets).length, 'Bögen,', props.length, 'Objekte');
