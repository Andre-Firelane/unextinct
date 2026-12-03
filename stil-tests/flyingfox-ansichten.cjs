// Kleiner Flughund A: Ansichten als Standbilder, groß und in Spielgröße neben der Forscherin.
// node flyingfox-ansichten.cjs → flyingfox-ansichten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const B = require('./flyingfox.cjs');
B.VARIANT.id = 'A';
const SIZE = 1.25;   // Spielgröße gegenüber der Zeichnung

const V = [
  ['Schläft', 'hängt kopfüber in der Palme, eingewickelt (unerreichbar)', 'hang', () => B.hang({ eye: 'closed' })],
  ['Riecht Futter', 'Flügel auf, hebt den Kopf, schnuppert', 'hang', () => B.hang({ eye: 'open', open: 1, sniff: 1 })],
  ['Fliegt, Flügel oben', 'flattert herunter / folgt über der Schlange', 'fly', () => B.fly({ k: 0.85 })],
  ['Fliegt, Flügel unten', 'zweites Bild des Flügelschlags', 'fly', () => B.fly({ k: -0.7 })],
  ['Frisst am Boden', 'Flügel angelegt, hält die Frucht mit dem Daumen (jetzt fangbar)', 'ground', () => B.ground({ chew: 0.5 })],
  ['Von hinten', 'fliegt weg (im Bild nach oben)', 'fly', () => B.flyBack({ k: 0.6 })],
];
const PW = 560, PH = 380, BIG = 4;
let body = '';
V.forEach(([id, label, kind, fn], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const big = kind === 'hang' ? `<path d="M200 96 Q270 88 340 98" stroke="#6E5A44" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(270 94) scale(${BIG})">${fn()}</g>`
    : kind === 'ground' ? `<g transform="translate(260 290) scale(${BIG})">${fn()}</g>`
    : `<g transform="translate(270 220) scale(${BIG * 0.8})">${fn()}</g>`;
  const gy = kind === 'hang' ? 268 : kind === 'ground' ? 350 : 300;
  const small = kind === 'hang' ? `<path d="M455 266 L500 266" stroke="#6E5A44" stroke-width="3"/>` : '';
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="18" y="62" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${label}</text>
    ${big}
    <g transform="translate(420 350)">${girl.idle(0)}</g>
    ${small}<g transform="translate(478 ${gy}) scale(${SIZE})">${fn()}</g>
    <text x="400" y="372" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße</text>
  </g>`;
});
const out = path.join(__dirname, 'flyingfox-ansichten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 3}" width="${PW * 2}" height="${PH * 3}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
