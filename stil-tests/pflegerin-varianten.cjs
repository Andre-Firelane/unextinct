// Tierpflegerin der Zuflucht: 4 Entwürfe (Standbilder), groß vorn mit Futtereimer und von hinten,
// dazu alle in Spielgröße neben Ivy. node pflegerin-varianten.cjs → pflegerin-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const W = require('./worker.cjs');

const KEEPERS = {
  A: { label: 'Rangerin: Overall oliv, Sonnenhut, Pferdeschwanz',
    look: { overall: true, coat: '#6E8B4E', coatD: '#5A7340', pants: '#6E8B4E', pantsD: '#5A7340', hair: '#6B4A32', hairD: '#553A26', hs: 'pony',
      skin: ['#E2B48E', '#C99A74'], hat: 'sun', hatC: '#D9B26A', hatD: '#B8914E', hatBand: '#E9876D', boots: '#4A3A30', bootsD: '#3A2C24' } },
  B: { label: 'Gummistiefel: grüner Overall, Schirmmütze, Stiefel gelb',
    look: { overall: true, coat: '#3F6E58', coatD: '#335B48', pants: '#3F6E58', pantsD: '#335B48', hair: '#B5532E', hairD: '#8F4022', hs: 'bun',
      skin: ['#F3CDB0', '#E0B492'], hat: 'cap', hatC: '#E9876D', hatD: '#C96E56', boots: '#E8B84E', bootsD: '#C89436' } },
  C: { label: 'Kopftuch: Overall erdbraun, Tuch koralle mit Punkten',
    look: { overall: true, coat: '#9C7350', coatD: '#835E40', pants: '#9C7350', pantsD: '#835E40', hair: '#1E2A32', hairD: '#141C22', hs: 'short',
      skin: ['#9E6A48', '#875A3C'], hat: 'scarf', hatC: '#D9674F', hatD: '#B8553F', boots: '#3B4F63', bootsD: '#2F4052' } },
  D: { label: 'Schürze: ältere Pflegerin, graue Haare, Brille, grüne Schürze',
    look: { overall: true, coat: '#4A6A82', coatD: '#3D586C', pants: '#4A6A82', pantsD: '#3D586C', hair: '#C9C2B4', hairD: '#A8A092', hs: 'bun',
      skin: ['#F0C8A8', '#DDAE8A'], specs: true, apron: ['#5E9B5A', '#4C8249'], boots: '#3A4650', bootsD: '#2C3A44' } },
};

const PW = 560, PH = 400, BIG = 2.2, COLS = 3;
const font = 'font-family="Trebuchet MS, Arial"';
const frame = (x0, y0, inner) => `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#D8CDB8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#B9A98C"/>
    ${inner}<rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
const fig = (id, anim, p) => W.anims[anim]({ ...KEEPERS[id].look, id: 'keeper' + id }, p);
let body = '';
const ids = Object.keys(KEEPERS);
ids.forEach((id, i) => {
  body += frame((i % COLS) * PW, Math.floor(i / COLS) * PH, `
    <text x="16" y="36" ${font} font-size="24" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="46" y="35" ${font} font-size="14" fill="#2C3A44">${KEEPERS[id].label}</text>
    <g transform="translate(160 ${PH - 40}) scale(${BIG})">${fig(id, 'bucketIdle', 0)}</g>
    <g transform="translate(400 ${PH - 40}) scale(${BIG})">${fig(id, 'idleBack', 0)}</g>
    <text x="140" y="${PH - 12}" ${font} font-size="12" fill="#2C3A44">vorn</text><text x="380" y="${PH - 12}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
});
let row = '';
ids.forEach((id, i) => {
  row += `<g transform="translate(${60 + i * 90} ${PH - 40}) scale(1.2)">${fig(id, i % 2 ? 'walkBack' : 'bucketIdle', 0.25)}</g>
    <text x="${54 + i * 90}" y="${PH - 12}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen mit Ivy</text>
  ${row}<g transform="translate(470 ${PH - 40}) scale(1.2)">${girl.idle(0)}</g><text x="456" y="${PH - 12}" ${font} font-size="13" fill="#2C3A44">Ivy</text>`);
const out = path.join(__dirname, 'pflegerin-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * 2}" width="${PW * COLS}" height="${PH * 2}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
