// Vorschau: Ivy rennt (plan.md 5.4). Zeilen: Rennen von vorn / hinten in normal, Sommer, Winter, dazu Laufen zum Vergleich.
// node ivy-rennen.cjs  →  ivy-rennen.svg (Bild mit Chrome, GIF mit ivy-rennen-gif.py)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');

const N = 16, CW = 90, CH = 120, FX = 50, FY = 110, S = 2, PAD = 120;
const rows = [
  ['Rennen vorn', 'run', null], ['Rennen hinten', 'runBack', null],
  ['Sommer vorn', 'run', 'S'], ['Sommer hinten', 'runBack', 'S'],
  ['Winter vorn', 'run', 'W'], ['Winter hinten', 'runBack', 'W'],
  ['Schleichen vorn', 'sneak', null], ['Schleichen hinten', 'sneakBack', null],
  ['Winter schleicht', 'sneak', 'W'], ['Sommer schleicht', 'sneak', 'S'],
  ['Laufen vorn', 'walk', null], ['Laufen hinten', 'walkBack', null],
];
let body = '';
rows.forEach(([label, kind, look], r) => {
  girl.SUMMER.look = look === 'S' ? girl.SUMMER_LOOKS[girl.SUMMER_PICK] : null;
  girl.WINTER.look = look === 'W' ? girl.WINTER_LOOKS[girl.WINTER_PICK] : null;
  const y = r * CH * S;
  body += `<rect x="0" y="${y}" width="${PAD + N * CW * S}" height="${CH * S}" fill="${r % 2 ? '#E2CC98' : '#E9D6A8'}"/>`;
  body += `<text x="10" y="${y + CH * S / 2}" font-family="Trebuchet MS, Arial" font-size="16" font-weight="bold" fill="#2C3A44">${label}</text>`;
  for (let i = 0; i < N; i++) body += `<g transform="translate(${PAD + i * CW * S + FX * S} ${y + FY * S}) scale(${S})">${girl[kind](i / (kind.startsWith('sneak') ? 16 : 12))}</g>`;
});
girl.SUMMER.look = null; girl.WINTER.look = null;
const W = PAD + N * CW * S, H = rows.length * CH * S;
fs.writeFileSync(path.join(__dirname, 'ivy-rennen.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log('ivy-rennen', W, H);
