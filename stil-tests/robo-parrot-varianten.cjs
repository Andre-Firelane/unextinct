// Robo-Papagei: 4 Entwürfe (Standbilder): sitzend, plappernd, Rundflug, Freude; dazu in Spielgröße auf Helenas Rucksack.
// node robo-parrot-varianten.cjs → robo-parrot-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const R = require('./robo-parrot.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(R.VARIANTS).slice(0, 4);
const PW = 720, PH = 400, BIG = 3.4;
const font = 'font-family="Trebuchet MS, Arial"';
const branch = (w) => `<path d="M${-w} 1 L${w} -1 L${w} 5 L${-w} 7 Z" fill="#6E4E36"/><path d="M${-w} 1 L${w} -1 L${w} 1.6 L${-w} 3.4 Z" fill="#8A6648"/>`;
const note = `<g fill="#7D8FA3"><ellipse cx="0" cy="0" rx="4" ry="3" transform="rotate(-20)"/><path d="M3 -1 L4 -16 L10 -13 L10 -11 L5.4 -13 L4.8 0 Z"/></g>`;
// Helena mit dem Begleiter auf dem Rucksack (Rucksack-Oberkante bei x -13, y -65)
const onPack = (s = 0.62) => `${girl.idle(0)}<g transform="translate(-15 -64) scale(${s})">${R.stand.perch()}</g>`;
let body = '';
ids.forEach((id, i) => {
  R.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <text x="18" y="36" ${font} font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="${id.length > 1 ? 66 : 50}" y="34" ${font} font-size="15" fill="#2C3A44">${R.VARIANTS[id].label}</text>
    <g transform="translate(85 255) scale(${BIG})">${branch(16)}${R.stand.perch()}</g>
    <g transform="translate(215 255) scale(${BIG})">${branch(16)}${R.stand.chatter()}<g transform="translate(-24 -52) scale(0.8)">${note}</g></g>
    <g transform="translate(360 205) scale(${BIG * 0.9})">${R.stand.fly()}</g>
    <g transform="translate(480 300) scale(${BIG * 0.9})">${R.stand.happy()}</g>
    <text x="60" y="${PH - 44}" ${font} font-size="12" fill="#2C3A44">sitzt</text>
    <text x="185" y="${PH - 44}" ${font} font-size="12" fill="#2C3A44">plappert</text>
    <text x="320" y="${PH - 44}" ${font} font-size="12" fill="#2C3A44">Rundflug (Solar leer)</text>
    <text x="455" y="${PH - 44}" ${font} font-size="12" fill="#2C3A44">Freude</text>
    <g transform="translate(630 ${PH - 30}) scale(1.05)">${onPack()}</g>
    <text x="590" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">Spielgröße</text>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
  </g>`;
});
const W = 2 * PW, H = Math.ceil(ids.length / 2) * PH;
const nm = process.argv[2] ? `robo-parrot-varianten-${ids.join('-')}` : 'robo-parrot-varianten';
const out = path.join(__dirname, nm + '.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(nm, W, H);
