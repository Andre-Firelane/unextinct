// Dodo: Entwürfe für seltene und epische Varianten (Standbilder). Groß, dazu in Spielgröße neben einem normalen Dodo
// und der Forscherin. node dodo-varianten.cjs → dodo-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./dodo.cjs');

// gewählt (4. Dezember 2026): S1, S2, E1, E4 (in dodo.cjs); verworfen: S3 Rostschwanz, E2 Schopf-Dodo, E3 Riesen-Dodo (plan.md 5.9)
const TIER = { rare: 'selten', epic: 'episch' };
const VARIANTS = { N: { tier: 'häufig', label: 'Normal', look: {} } };
for (const [id, v] of Object.entries(D.RARE)) VARIANTS[id] = { ...v, tier: TIER[v.tier], label: v.name.de + (v.size ? `, ${String(v.size).replace('.', ',')}-mal so groß` : '') };
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const setLook = D.setLook;
const PW = 560, PH = 380, BIG = 2.9, COLS = 3;
const font = 'font-family="Trebuchet MS, Arial"';
const frame = (x0, y0, inner) => `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 80}" width="${PW}" height="80" fill="#7DB37E"/>
    ${inner}<rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
let body = '';
const ids = Object.keys(VARIANTS);
ids.forEach((id, i) => {
  const v = VARIANTS[id], s = v.size || 1;
  setLook(v.look);
  body += frame((i % COLS) * PW, Math.floor(i / COLS) * PH, `
    <rect x="14" y="14" width="${v.tier.length * 9 + 16}" height="24" rx="6" fill="${TIER_COL[v.tier]}"/>
    <text x="22" y="31" ${font} font-size="15" font-weight="bold" fill="#fff">${v.tier}</text>
    <text x="${v.tier.length * 9 + 40}" y="32" ${font} font-size="22" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="16" y="60" ${font} font-size="13" fill="#2C3A44">${v.label}</text>
    <g transform="translate(150 ${PH - 50}) scale(${BIG * s})">${D.idle(0)}</g>
    <g transform="translate(400 ${PH - 50}) scale(${BIG * s})">${D.idleBack(0)}</g>
    <text x="130" y="${PH - 10}" ${font} font-size="12" fill="#2C3A44">vorn</text><text x="390" y="${PH - 10}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
});
// letztes Feld: alle zusammen in Spielgröße, mit Helena
let row = '';
ids.forEach((id, i) => {
  setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1;
  row += `<g transform="translate(${70 + i * 82} ${PH - 40}) scale(${1.4 * s})">${i % 2 ? D.walkBack(0.25) : D.idle(0)}</g>
    <text x="${60 + i * 82}" y="${PH - 12}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (1,4-fach Spielgröße)</text>
  ${row}<g transform="translate(500 ${PH - 40}) scale(1.26)">${girl.idle(0)}</g>`);
setLook({});
const out = path.join(__dirname, 'dodo-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * 2}" width="${PW * COLS}" height="${PH * 2}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
