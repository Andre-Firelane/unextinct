// Zwergflusspferd: 4 Entwürfe (Standbilder): stehend, im Schritt, im Wasser (nur Ohren, Augen, Nase), Maul auf;
// dazu in Spielgröße neben der Forscherin. node hippo-varianten.cjs [A,C] → hippo-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const H = require('./hippo.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(H.VARIANTS);
const PW = 760, PH = 440, BIG = 2.1;
let body = '';
ids.forEach((id, i) => {
  H.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <rect x="560" y="${PH - 200}" width="200" height="200" fill="#4FA59D"/><rect x="560" y="${PH - 200}" width="200" height="6" fill="#A5D7CB"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${H.VARIANTS[id].label}</text>
    <g transform="translate(190 300) scale(${BIG})">${H.pose({})}</g>
    <g transform="translate(140 420) scale(0.9)">${H.pose({ step: 0.8, head: { rot: -4 } })}</g>
    <g transform="translate(440 300) scale(${BIG * 0.8})">${H.pose({ step: -0.8, head: { rot: -10, mouth: 1, eye: 'closed' } })}</g>
    <g transform="translate(660 ${PH - 150}) scale(2.3)">${H.water({})}</g>
    <g transform="translate(660 ${PH - 50}) scale(0.9)">${H.water({ sink: 3 })}</g>
    <g transform="translate(300 420) scale(0.9)">${girl.idle(0)}</g>
    <g transform="translate(380 420) scale(0.9)">${H.pose({})}</g>
    <text x="250" y="436" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße</text>
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `hippo-varianten-${ids.join('-')}.svg` : 'hippo-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
