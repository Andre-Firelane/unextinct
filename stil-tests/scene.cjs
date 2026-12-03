// Erzeugt eine isometrische Testszene (Mauritius, Dodos) als SVG.
// Raster wie im Zoo: 64x32-Kacheln, Ansicht 640x360 Weltpixel (Zoom 2 -> 1280x720).
const fs = require('fs');
const path = require('path');

const TW = 64, TH = 32;
const iso = (tx, ty) => ({ x: (tx - ty) * TW / 2, y: (tx + ty) * TH / 2 + TH / 2 });

// kleiner fester Zufall
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const C = {
  sand: '#EAD5AA', sand2: '#E7D0A3', cliff: '#C9AC7A', cliff2: '#B89A68',
  grass: '#86B48E', grass2: '#81B08A', dark: '#2E7C74', mid: '#4E9A7E',
  deep: '#3A968F', shallow: '#56B2A9', foam: '#BFE3D6',
  coral: '#E9876D', ochre: '#E8B84E', ochreD: '#C89436', trunk: '#B97E43',
  ink: '#2C3A44', cream: '#F7EEDC',
  dodo: '#7D8FA3', dodoD: '#5F7187', dodoL: '#9AAABA', wing: '#4C5D72',
  beak: '#E9D58E', hook: '#C98A48', face: '#DCD3C0',
};

// ---- Karte ----
const N = 15;
const land = (tx, ty) => {
  if (tx < 0 || ty < 0 || tx >= N || ty >= N) return false;
  const dx = tx - 7, dy = ty - 7.4;
  const wob = Math.sin(tx * 1.7) * 0.5 + Math.cos(ty * 1.3) * 0.5;
  return Math.hypot(dx * 0.95, dy) < 5.4 + wob;
};
const grassy = (tx, ty) => Math.hypot(tx - 4.5, ty - 5) < 2.6 + Math.sin(tx * 2.1 + ty) * 0.5;

let tiles = '';
const diamond = (x, y) => `${x},${y - 16} ${x + 32},${y} ${x},${y + 16} ${x - 32},${y}`;
// Wasser: flach, Flachwasser neben Land
for (let s = -6; s < 2 * N + 6; s++) for (let tx = -6; tx <= N + 6; tx++) {
  const ty = s - tx; if (ty < -6 || ty > N + 6) continue;
  if (land(tx, ty)) continue;
  const near = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].some(([a,b]) => land(tx+a, ty+b));
  const { x, y } = iso(tx, ty);
  const wc = near ? C.shallow : C.deep;
  tiles += `<polygon points="${diamond(x, y + 10)}" fill="${wc}" stroke="${wc}" stroke-width="0.8" stroke-linejoin="round"/>`;
}
// Wellenstriche
let waves = '';
for (let i = 0; i < 26; i++) {
  const tx = Math.floor(rnd() * (N + 8)) - 4, ty = Math.floor(rnd() * (N + 8)) - 4;
  if (land(tx, ty) || land(tx+1,ty) || land(tx,ty+1) || land(tx-1,ty) || land(tx,ty-1)) continue;
  const { x, y } = iso(tx, ty);
  waves += `<path d="M${x - 10} ${y + 8} q5 -4 10 0 t10 0" fill="none" stroke="${C.foam}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`;
}
// Land mit Kanten zum Wasser
let landTiles = '';
for (let s = 0; s < 2 * N; s++) for (let tx = 0; tx < N; tx++) {
  const ty = s - tx; if (ty < 0 || ty >= N || !land(tx, ty)) continue;
  const { x, y } = iso(tx, ty);
  if (!land(tx + 1, ty)) landTiles += `<polygon points="${x + 32},${y} ${x},${y + 16} ${x},${y + 26} ${x + 32},${y + 10}" fill="${C.cliff2}"/>`;
  if (!land(tx, ty + 1)) landTiles += `<polygon points="${x - 32},${y} ${x},${y + 16} ${x},${y + 26} ${x - 32},${y + 10}" fill="${C.cliff}"/>`;
  const g = grassy(tx, ty);
  const alt = rnd() < 0.12;
  const col = g ? (alt ? C.grass2 : C.grass) : (alt ? C.sand2 : C.sand);
  landTiles += `<polygon points="${diamond(x, y)}" fill="${col}" stroke="${col}" stroke-width="0.8" stroke-linejoin="round"/>`;
}
// Schaumkante: Umriss der Insel auf Wasserhöhe (10 px tiefer), etwas vergrößert, UNTER Klippen und Land.
// So entsteht ein geschlossener Ring ohne Lücken an den Ecken, und nichts ragt aufs Land.
let foam = '';
const FS = 1.2;
for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
  if (!land(tx, ty)) continue;
  const { x, y } = iso(tx, ty), wy = y + 10;
  foam += `<polygon points="${x},${wy - 16 * FS} ${x + 32 * FS},${wy} ${x},${wy + 16 * FS} ${x - 32 * FS},${wy}" fill="#A5D7CB"/>`;
}

const { DEFS, shadow, dodoFront, dodoBack, girl } = require('./chars.cjs');

// Wind: WIND=0..1 ist die Phase im Windzyklus (nicht gesetzt = kein Wind). ph versetzt jede Palme.
// Im Spiel wird palm() mit eigenem wind-Wert aufgerufen (Bildstreifen pro Palme).
const WIND_ENV = process.env.WIND === undefined ? null : Number(process.env.WIND);
const FRONDS = [
  ['M0 0 C-20 -12 -46 -8 -60 10 C-38 2 -20 2 0 4 Z', null],
  ['M0 0 C-10 -26 -32 -34 -48 -32 C-28 -22 -14 -12 -2 4 Z', null],
  ['M0 0 C6 -26 24 -38 42 -38 C26 -24 14 -12 3 4 Z', null],
  ['M0 0 C22 -8 44 0 56 18 C36 8 20 4 2 4 Z', null],
  ['M0 0 C14 8 22 26 20 42 C12 26 6 14 -2 4 Z', 'mid'],
  ['M0 0 C-12 10 -18 26 -14 40 C-8 26 -4 14 2 4 Z', 'mid'],
];
const palm = (h = 150, lean0 = 18, ph = 0, WIND = WIND_ENV) => {
  const w = WIND === null ? null : (t) => Math.sin(Math.PI * 2 * (WIND + ph) - t);
  const lean = lean0 + (w ? 2.2 * w(0) : 0);           // Stamm biegt sich etwas mit
  const crown = w ? 2.5 * w(0.3) : 0;                   // Krone neigt sich
  const fr = FRONDS.map(([d, c], i) => {
    const a = w ? 5 * w(0.5 + i * 0.7) : 0;             // jeder Wedel schwingt leicht versetzt
    return `<path d="${d}" transform="rotate(${a.toFixed(2)})"${c ? ` fill="${C[c]}"` : ''}/>`;
  }).join('');
  return `
  <ellipse cx="${lean * 0.6}" cy="2" rx="40" ry="12" fill="${C.ink}" opacity="0.10"/>
  <path d="M-6 0 C-4 ${-h * 0.4} ${lean * 0.6 - 3} ${-h * 0.8} ${lean - 3} ${-h} L${lean + 3} ${-h} C${lean * 0.6 + 4} ${-h * 0.8} 4 ${-h * 0.4} 6 0 Z" fill="${C.trunk}"/>
  <path d="M-6 0 C-4 ${-h * 0.4} ${lean * 0.6 - 3} ${-h * 0.8} ${lean - 3} ${-h} L${lean} ${-h} C${lean * 0.6 - 1} ${-h * 0.8} -1 ${-h * 0.4} 0 0 Z" fill="#A06A36"/>
  <g transform="translate(${lean} ${-h}) rotate(${crown.toFixed(2)})" fill="${C.dark}">
    ${fr}
    <circle cx="-3" cy="5" r="4" fill="#8E5E32"/><circle cx="4" cy="6" r="4" fill="#8E5E32"/>
  </g>`;
};

const bush = (s = 1) => `<g transform="scale(${s})">
  ${shadow(26)}
  <circle cx="-14" cy="-12" r="13" fill="${C.dark}"/>
  <circle cx="13" cy="-11" r="14" fill="${C.dark}"/>
  <circle cx="0" cy="-22" r="17" fill="${C.dark}"/>
  <circle cx="-5" cy="-27" r="9" fill="${C.mid}"/>
  <circle cx="-17" cy="-16" r="6" fill="${C.mid}"/>
  <circle cx="9" cy="-18" r="3" fill="${C.coral}"/><circle cx="-2" cy="-12" r="3" fill="${C.coral}"/><circle cx="16" cy="-8" r="3" fill="${C.coral}"/>
</g>`;

const rock = (s = 1) => `<g transform="scale(${s})">
  ${shadow(18)}
  <path d="M-18 0 L-14 -14 L-2 -20 L12 -16 L18 -4 L14 2 L-14 2 Z" fill="#A99A80"/>
  <path d="M-14 -14 L-2 -20 L12 -16 L4 -10 L-8 -9 Z" fill="#C8BA9C"/>
</g>`;

const tuft = () => `<path d="M-6 0 L-4 -9 L-1 0 Z M-2 0 L1 -12 L3 0 Z M2 0 L7 -8 L6 0 Z" fill="${C.dark}"/>`;
const shell = () => `<path d="M-4 0 L0 -6 L4 0 Z" fill="${C.coral}"/><path d="M-2 0 L0 -5 L2 0" fill="none" stroke="${C.cream}" stroke-width="0.8"/>`;
const nest = () => `
  ${shadow(18)}
  <ellipse cx="0" cy="-4" rx="16" ry="7" fill="${C.trunk}"/>
  <ellipse cx="0" cy="-6" rx="11" ry="4" fill="#8E5E32"/>
  <ellipse cx="2" cy="-10" rx="5.5" ry="7" fill="${C.cream}"/>
  <path d="M-12 -6 L-4 -3 M5 -2 L13 -6 M-14 -2 L-6 -1" stroke="#A06A36" stroke-width="1.5" stroke-linecap="round"/>`;

// ---- Objekte platzieren ----
const objs = [];
// kind + args beschreiben das Objekt fürs Spiel (tools/build-art.cjs), svg ist die fertige Zeichnung.
const put = (x, y, svg, flip = false, kind = null, args = []) => objs.push({ x, y, svg, flip, kind, args });
put(-60, 150, palm(115, 20, 0), false, 'palm', [115, 20, 0]);
put(182, 206, palm(105, -14, 0.35), false, 'palm', [105, -14, 0.35]);   // stand vorher bei 200/185 im Wasser
put(-235, 215, palm(95, 12, 0.6), false, 'palm', [95, 12, 0.6]);
put(-195, 248, bush(1), false, 'bush', [1]);
put(235, 262, bush(0.85), false, 'bush', [0.85]);
put(-20, 132, bush(0.9), false, 'bush', [0.9]);
put(-160, 340, rock(1), false, 'rock', [1]);
put(262, 318, rock(0.8), false, 'rock', [0.8]);
put(140, 238, nest(), false, 'nest');
if (!process.env.NO_D1) put(-30, 255, dodoFront(), false, 'dodo');
put(75, 205, dodoBack(), false, 'dodo');
if (!process.env.NO_WALKER) put(105, 292, dodoFront(), true, 'dodo');
if (!process.env.NO_GIRL) put(-125, 288, girl(), false, 'girl');
for (let i = 0; i < 40; i++) {
  const tx = 1 + Math.floor(rnd() * (N - 2)), ty = 1 + Math.floor(rnd() * (N - 2));
  if (!land(tx, ty)) continue;
  const { x, y } = iso(tx, ty);
  const ox = (rnd() - 0.5) * 30, oy = (rnd() - 0.5) * 12;
  if (grassy(tx, ty)) put(x + ox, y + oy, tuft(), false, 'tuft');
  else rnd();   // früher Muscheln am Ufer (entfernt); der Zufallswert wird trotzdem gezogen, damit alles andere gleich bleibt
}
objs.sort((a, b) => a.y - b.y);
const objSvg = objs.map(o => `<g transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})${o.flip ? ' scale(-1 1)' : ''}">${o.svg}</g>`).join('\n');

// ---- Ansicht ----
const cx = 0, cy = 228, VW = 640, VH = 360;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx - VW / 2} ${cy - VH / 2} ${VW} ${VH}" width="1280" height="720">
<defs>${DEFS}</defs>
<rect x="${cx - VW}" y="${cy - VH}" width="${VW * 2}" height="${VH * 2}" fill="${C.deep}"/>
${tiles}
${waves}
${foam}
${landTiles}
${objSvg}
</svg>`;
if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, 'scene.svg'), svg);
  console.log('ok', objs.length);
}
// Für das Spiel: Boden (Wasser, Schaum, Land) und die Objekte einzeln
module.exports = { C, N, TW, TH, iso, land, grassy, diamond, objs, palm, bush, rock, tuft, shell, nest,
  ground: { tiles, waves, foam, landTiles } };
