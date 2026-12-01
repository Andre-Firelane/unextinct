// Rendert eine Animation als Bildbogen (Raster mit 12 Spalten) und schreibt die Metadaten.
// node render.cjs <figur> <ablauf> <bilder> <maßstab>   z.B. node render.cjs girl idle 48 4
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const [fig, kind, nStr, sStr] = process.argv.slice(2);
const M = require(`./${fig}.cjs`);
const N = Number(nStr), S = Number(sStr), COLS = 12;
const { CW, CH, FX, FY } = (M.CELLS && M.CELLS[kind]) || M.CELL;
const rows = Math.ceil(N / COLS);
let cells = '';
for (let i = 0; i < N; i++) {
  const x = (i % COLS) * CW + FX, y = Math.floor(i / COLS) * CH + FY;
  cells += `<g transform="translate(${x} ${y})">${M[kind](i / N)}</g>`;
}
const name = `${fig}-${kind}-${S}`;
fs.writeFileSync(path.join(__dirname, `${name}.svg`),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW * COLS} ${CH * rows}" width="${CW * COLS * S}" height="${CH * rows * S}"><defs>${DEFS}</defs>${cells}</svg>`);
fs.writeFileSync(path.join(__dirname, `${fig}-${kind}-meta.json`),
  JSON.stringify({ N, COLS, CW, CH, FX, FY, TRAVEL: M.TRAVEL, DIR: M.DIR }));
console.log(name, CW * COLS * S, CH * rows * S);
