// Riesenskink B: Ansichten als Standbilder (vorn, hinten, wachsam, dösend), groß und in Spielgröße neben der Forscherin.
// node skink-ansichten.cjs → skink-ansichten.svg (PNG mit Chrome, siehe Aufruf in skink-varianten.cjs)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { pose } = require('./skink.cjs');

const V = [
  ['Vorn', 'Blick nach links unten', () => pose({}), girl.idle(0)],
  ['Hinten', 'Blick nach rechts oben: Rücken, kein Gesicht', () => pose({}, true), girl.idleBack(0)],
  ['Wachsam', 'Vorderkörper hoch, züngelt (flieht, wenn man nah kommt)', () => pose({ rise: 1, head: 6, tongue: 0.8, tail: 2 }), girl.idle(0)],
  ['Dösen', 'flach am Boden, Beine zur Seite, Augen zu (jetzt fangbar)', () => pose({ low: 1, head: -3, eye: 'closed' }), girl.idle(0)],
];
const PW = 560, PH = 400, BIG = 4.6, GAME = 1.1;
let body = '';
V.forEach(([id, label, fn, g], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#5E5955"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#57524E"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="38" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#F7EEDC">${id}</text>
    <text x="18" y="62" font-family="Trebuchet MS, Arial" font-size="16" fill="#D8D0C4">${label}</text>
    <g transform="translate(275 245) scale(${BIG})">${fn()}</g>
    <g transform="translate(400 368) scale(${GAME})">${g}</g>
    <g transform="translate(475 368) scale(${GAME})">${fn()}</g>
    <text x="388" y="392" font-family="Trebuchet MS, Arial" font-size="12" fill="#D8D0C4">Spielgröße</text>
  </g>`;
});
const out = path.join(__dirname, 'skink-ansichten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
