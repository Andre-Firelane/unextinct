// Riesenlemur: 4 Entwürfe (Standbilder): sitzend, am Stamm, tanzend; dazu in Spielgröße auf einem Stumpf neben der Forscherin.
// node lemur-varianten.cjs [A,C] → lemur-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const L = require('./lemur.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(L.VARIANTS);
const PW = 620, PH = 440, BIG = 2.4;
const trunk = (h) => `<path d="M-9 0 L-7 ${-h} L7 ${-h} L9 0 Z" fill="#6E4E36"/><path d="M-9 0 L-7 ${-h} L-2 ${-h} L-3 0 Z" fill="#5A3F2B"/>`;
const stump = `<ellipse cx="0" cy="0" rx="20" ry="6" fill="#2C3A44" opacity="0.16"/><path d="M-15 0 L-14 -16 L14 -16 L15 0 Z" fill="#6E4E36"/><path d="M-15 0 L-14 -16 L-6 -16 L-7 0 Z" fill="#5A3F2B"/><ellipse cx="0" cy="-16" rx="14" ry="4.5" fill="#C9A77A"/><ellipse cx="0" cy="-16" rx="8" ry="2.4" fill="none" stroke="#A8865C" stroke-width="1"/>`;
let body = '';
ids.forEach((id, i) => {
  L.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${L.VARIANTS[id].label}</text>
    <g transform="translate(100 380) scale(${BIG})">${L.pose(L.sitP(0))}</g>
    <g transform="translate(250 380) scale(${BIG})"><g transform="translate(-14 0)">${trunk(140)}</g><g transform="translate(0 -40)">${L.pose(L.clingP(0))}</g></g>
    <g transform="translate(390 380) scale(${BIG})">${L.pose(L.danceP(0.5))}</g>
    <g transform="translate(500 405) scale(0.9)">${stump}<g transform="translate(0 -16)">${L.pose(L.sitP(0, false))}</g></g>
    <g transform="translate(570 405) scale(0.9)">${girl.idle(0)}</g>
    <text x="505" y="428" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße</text>
  </g>`;
});
const W = Math.min(2, ids.length) * PW, H = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `lemur-varianten-${ids.join('-')}.svg` : 'lemur-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
