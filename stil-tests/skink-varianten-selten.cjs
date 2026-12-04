// gewählt (4. Dezember 2026): S1, S2, E2 (Kontrast verstärkt), E4 als RARE in skink.cjs; verworfen: S3, E1, E3
// Riesenskink: Entwürfe für seltene und epische Varianten (Standbilder), vorn und hinten groß, dazu alle zusammen in
// Spielgröße neben Helena. node skink-varianten-selten.cjs → skink-varianten-selten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./skink.cjs');

const VARIANTS = {
  N: { tier: 'häufig', label: 'Normal', look: {} },
  S1: { tier: 'selten', label: 'Oliv-Skink: olivgrünes Braun',
    look: { colors: { back: '#8A8A4E', backL: '#A3A262', flank: '#6A6B3A', dot: '#4E4F2A', speck: '#C9C58A', legN: '#7E7E46', legD: '#5F6034', toe: '#45462A' } } },
  S2: { tier: 'selten', label: 'Gebänderter Skink: dunkle Querbänder statt Tupfen', look: { bands: '#5E3F22', dots: false } },
  S3: { tier: 'selten', label: 'Dunkler Skink: fast schwarzbraun mit goldenen Sprenkeln',
    look: { colors: { back: '#4E4238', backL: '#62544A', flank: '#3C332C', belly: '#C9B89A', dot: '#2E2620', speck: '#E8C060', legN: '#4A3F35', legD: '#3A312A', toe: '#2A231E' } } },
  E1: { tier: 'episch', label: 'Blauzungen-Skink: silbergrau gebändert, blaue Zunge',
    look: { bands: '#4A4844', dots: false, colors: { back: '#9C9A92', backL: '#B6B4AC', flank: '#7C7A72', belly: '#E6E2D6', legN: '#8E8C84', legD: '#6E6C66', toe: '#4E4C48', tongue: '#3E6FC9', mouth: '#3A3634' } } },
  E2: { tier: 'episch', label: 'Rotkopf: leuchtend orangeroter Kopf (wie Männchen in der Paarungszeit)',
    look: { head: { back: '#D8642E', backL: '#E8844A', flank: '#B04E22', belly: '#F0C8A0', dot: '#8A3A16' } } },
  E3: { tier: 'episch', label: 'Riesen-Skink: 1,3-mal so groß, tief kupferrot', size: 1.3,
    look: { colors: { back: '#9A5A2E', backL: '#B8743E', flank: '#74421F', dot: '#4E2A12', speck: '#F0C878', legN: '#8A5028', legD: '#6A3C1C', toe: '#4A2A14' } } },
  E4: { tier: 'episch', label: 'Streifen-Skink: dunkel mit hellen Streifen und blauem Schwanz',
    look: { stripes: '#F0E0B0', dots: false, colors: { back: '#4A3A2C', backL: '#5C4A3A', flank: '#3A2E24', legN: '#4A3A2C', legD: '#3A2E24', toe: '#2A211A' },
      tail: { back: '#3F7FC8', backL: '#64A0E0', flank: '#2F62A0' } } },
};
VARIANTS.E2.look = D.RARE.E2.look;   // gewählte Fassung (Körper dunkler, Kopf leuchtender)
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const PW = 560, PH = 260, BIG = 3.2, COLS = 3;
const font = 'font-family="Trebuchet MS, Arial"';
const frame = (x0, y0, inner) => `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    ${inner}<rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
let body = '';
const ids = Object.keys(VARIANTS);
ids.forEach((id, i) => {
  const v = VARIANTS[id], s = v.size || 1;
  D.setLook(v.look);
  body += frame((i % COLS) * PW, Math.floor(i / COLS) * PH, `
    <rect x="14" y="14" width="${v.tier.length * 9 + 16}" height="24" rx="6" fill="${TIER_COL[v.tier]}"/>
    <text x="22" y="31" ${font} font-size="15" font-weight="bold" fill="#fff">${v.tier}</text>
    <text x="${v.tier.length * 9 + 40}" y="32" ${font} font-size="22" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="16" y="60" ${font} font-size="13" fill="#2C3A44">${v.label}</text>
    <g transform="translate(150 ${PH - 40}) scale(${BIG * Math.min(s, 1.1)})">${D.idle(0.42)}</g>
    <g transform="translate(410 ${PH - 40}) scale(${BIG * Math.min(s, 1.1)})">${D.idleBack(0)}</g>
    <text x="130" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">vorn</text><text x="400" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
});
// letztes Feld: alle zusammen in Spielgröße (1,2-fach), mit Helena
let row = '';
ids.forEach((id, i) => {
  D.setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1, x = 52 + (i % 4) * 118, y = i < 4 ? PH - 110 : PH - 30;
  row += `<g transform="translate(${x} ${y}) scale(${1.4 * s})">${D.idle(0)}</g>
    <text x="${x - 8}" y="${y + 18}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (1,4-fach Spielgröße)</text>
  ${row}<g transform="translate(515 ${PH - 30}) scale(1.08)">${girl.idle(0)}</g>`);
D.setLook();
const rows = Math.ceil((ids.length + 1) / COLS);
const out = path.join(__dirname, 'skink-varianten-selten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * rows}" width="${PW * COLS}" height="${PH * rows}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
