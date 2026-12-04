// gewählt (4. Dezember 2026): S2, S4, E3, E4 als RARE in flyingfox.cjs; verworfen: S1, S3, E1, E2
// Kleiner Flughund: Entwürfe für seltene und epische Varianten (Standbilder): schlafend (kopfüber), wach mit offenen
// Flügeln, fliegend und fressend am Boden, dazu alle zusammen in Spielgröße. Seltene haben auch eine andere Gestalt
// (Andre, bei der Ralle: nur Farbe ist zu wenig). node flyingfox-varianten-selten.cjs → flyingfox-varianten-selten.svg
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./flyingfox.cjs');

const VARIANTS = {
  N: { tier: 'häufig', label: 'Normal', look: {} },
  S1: { tier: 'selten', label: 'Mähnen-Flughund: buschige goldene Mähne', look: { mane: true, mantle: '#E0A850', mantleL: '#F0C070' } },
  S2: { tier: 'selten', label: 'Langohr-Flughund: große Ohren, lange Schnauze, graubraun',
    look: { ear: 1.7, snout: 1.25, fur: '#6A5E52', face: '#7E6C5C', faceL: '#9A8876', mantle: '#D8BC80', mantleL: '#E8D3A2' } },
  S3: { tier: 'selten', label: 'Weißohr-Flughund: helle Büschel an den Ohren, dunkles Gesicht',
    look: { tufts: '#F4EEE0', face: '#4E3A2C', faceL: '#64503E', wing: '#2E2724', wingL: '#463B36', wingD: '#201B19' } },
  S4: { tier: 'selten', label: 'Rotfuchs-Flughund: rotbraun, größere Ohren',
    look: { ear: 1.3, wing: '#6E3A28', wingL: '#8E5240', wingD: '#52281C', fur: '#7A4028', mantle: '#D8783A', mantleL: '#EE9A55',
      face: '#9A5A3A', faceL: '#B4744E' } },
  E1: { tier: 'episch', label: 'Goldkappen-Flughund: goldene Kappe und Mähne, große Flügel',
    look: { crown: '#F0C048', mane: true, mantle: '#E8B048', mantleL: '#F8D078', wingS: 1.15 } },
  E2: { tier: 'episch', label: 'Silber-Flughund: silbergraue Flügel, weißer Kragen, weiße Ohrbüschel',
    look: { ear: 1.2, tufts: '#FFFFFF', wing: '#6E6E74', wingL: '#8E8E94', wingD: '#56565C', fur: '#5E5E64', mantle: '#E8E6E0', mantleL: '#FFFFFF',
      face: '#4A4A50', faceL: '#62626A' } },
  E3: { tier: 'episch', label: 'Heller Flughund: cremefarbene Flügel, rosa Haut, große Augen',
    look: { eye: 1.7, wing: '#C8B49A', wingL: '#DCCAB2', wingD: '#AE9A80', fur: '#E8DCC8', mantle: '#F4EADA', mantleL: '#FFFFFF',
      face: '#E2D2BA', faceL: '#F0E4D0', skin: '#B87A70' } },
  E4: { tier: 'episch', label: 'Riesen-Flughund: 1,3-mal so groß, fast schwarz, orange Mähne', size: 1.3,
    look: { mane: true, wingS: 1.15, wing: '#2E2724', wingL: '#463B36', wingD: '#201B19', fur: '#3E3028', mantle: '#D9772F', mantleL: '#EE9A55',
      face: '#5A4232', faceL: '#745A46', skin: '#1E1816' } },
};
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const PW = 560, PH = 260, BIG = 2.4, COLS = 3;
const font = 'font-family="Trebuchet MS, Arial"';
const frame = (x0, y0, inner) => `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 50}" width="${PW}" height="50" fill="#7DB37E"/>
    ${inner}<rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
const branch = (x, y) => `<path d="M${x - 40} ${y + 2} Q${x} ${y - 4} ${x + 40} ${y + 3}" stroke="#6E5A44" stroke-width="5" fill="none" stroke-linecap="round"/>`;
let body = '';
const ids = Object.keys(VARIANTS);
ids.forEach((id, i) => {
  const v = VARIANTS[id];
  D.setLook(v.look);
  body += frame((i % COLS) * PW, Math.floor(i / COLS) * PH, `
    <rect x="14" y="14" width="${v.tier.length * 9 + 16}" height="24" rx="6" fill="${TIER_COL[v.tier]}"/>
    <text x="22" y="31" ${font} font-size="15" font-weight="bold" fill="#fff">${v.tier}</text>
    <text x="${v.tier.length * 9 + 40}" y="32" ${font} font-size="22" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="16" y="60" ${font} font-size="13" fill="#2C3A44">${v.label}</text>
    ${branch(80, 78)}<g transform="translate(80 78) scale(${BIG})">${D.sleep(0)}</g>
    ${branch(195, 78)}<g transform="translate(195 78) scale(${BIG})">${D.sniff(0.25)}</g>
    <g transform="translate(330 140) scale(${BIG * 0.75})">${D.fly(0)}</g>
    <g transform="translate(475 ${PH - 30}) scale(${BIG})">${D.eat(0.3)}</g>
    <text x="60" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">schläft</text><text x="185" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">wach</text>
    <text x="320" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">fliegt</text><text x="460" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">frisst</text>`);
});
// letztes Feld: alle zusammen in Spielgröße (1,2-fach), am Boden fressend, mit Helena
let row = '';
ids.forEach((id, i) => {
  D.setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1, x = 40 + (i % 5) * 88, y = i < 5 ? PH - 110 : PH - 30;
  row += `<g transform="translate(${x} ${y}) scale(${1.2 * s})">${D.eat(0.3)}</g>
    <text x="${x - 8}" y="${y + 16}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (1,2-fach Spielgröße)</text>
  ${row}<g transform="translate(515 ${PH - 30}) scale(1.08)">${girl.idle(0)}</g>`);
D.setLook();
const rows = Math.ceil((ids.length + 1) / COLS);
const out = path.join(__dirname, 'flyingfox-varianten-selten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * rows}" width="${PW * COLS}" height="${PH * rows}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
