// Rotralle: 4 Entwürfe (Standbilder) zum Auswählen. Je Feld: stehend und rennend groß, dazu in Spielgröße neben
// Forscherin und Dodo und versteckt im hohen Gras (so sieht man sie im Spiel meistens).
// node rail-varianten.cjs → rail-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const dodo = require('./dodo.cjs');
const R = require('./rail.cjs');
const G = require('./tallgrass.cjs');

const PW = 600, PH = 430, BIG = 4;
let body = '';
// Auswahl: node rail-varianten.cjs B,E → rail-varianten-B-E.svg; ohne Angabe alle
const IDS = process.argv[2] ? process.argv[2].split(',') : Object.keys(R.VARIANTS);
const ROWS = Math.ceil(IDS.length / 2), COLS = Math.min(2, IDS.length);
IDS.forEach((id, i) => {
  R.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 120}" width="${PW}" height="120" fill="#7DB37E"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="28" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${R.VARIANTS[id].label}</text>
    <g transform="translate(150 270) scale(${BIG})">${R.stand()}</g>
    <g transform="translate(400 270) scale(${BIG})">${R.stand1()}</g>
    <g transform="translate(60 392) scale(1.1)">${girl.idle(0)}</g>
    <g transform="translate(130 392) scale(1.1)">${dodo.idle(0)}</g>
    <g transform="translate(205 392) scale(1.1)">${R.stand()}</g>
    <g transform="translate(300 398) scale(1.1)">${G.clump('green', 1, 0)}<g transform="translate(4 -8)">${R.peek()}</g><g transform="translate(0 6)">${G.clump('green', 2, 0, 30)}</g></g>
    <g transform="translate(440 398) scale(1.1)">${G.clump('dry', 1, 0)}<g transform="translate(-6 -8)">${R.peek()}</g><g transform="translate(0 6)">${G.clump('dry', 2, 0, 30)}</g></g>
    <g transform="translate(530 398) scale(1.1)">${G.clump('dry', 3, 0.5)}</g>
    <text x="40" y="422" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße</text>
    <text x="270" y="422" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">im hohen Gras</text>
  </g>`;
});
const out = path.join(__dirname, process.argv[2] ? `rail-varianten-${IDS.join('-')}.svg` : 'rail-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * ROWS}" width="${PW * COLS}" height="${PH * ROWS}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
