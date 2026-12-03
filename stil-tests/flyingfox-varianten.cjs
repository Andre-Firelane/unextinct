// Kleiner Flughund: 4 Entwürfe (Standbilder): hängend (schlafend) und fliegend groß, dazu in Spielgröße in der Palme
// neben der Forscherin. node flyingfox-varianten.cjs → flyingfox-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const scene = require('./scene.cjs');
const B = require('./flyingfox.cjs');

const PW = 560, PH = 420, BIG = 3.3;
let body = '';
Object.keys(B.VARIANTS).forEach((id, i) => {
  B.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${B.VARIANTS[id].label}</text>
    <path d="M40 78 Q110 70 180 80" stroke="#6E5A44" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g transform="translate(110 76) scale(${BIG})">${B.hang({ eye: 'closed' })}</g>
    <g transform="translate(300 230) scale(${BIG * 0.85})">${B.fly({ k: 0.75 })}</g>
    <g transform="translate(400 395) scale(0.9)">${scene.palm(120, 16, 0)}<g transform="translate(22 -112) scale(1.25)">${B.hang({ eye: 'closed' })}</g></g>
    <g transform="translate(505 395) scale(0.9)">${girl.idle(0)}</g>
    <text x="410" y="414" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße</text>
  </g>`;
});
const out = path.join(__dirname, 'flyingfox-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
