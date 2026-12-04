// gewählt (4. Dezember 2026): S1, S2, E1, E2 als RARE in hippo.cjs; verworfen: S3, S4, E3, E4
// Zwergflusspferd: Entwürfe für seltene und epische Varianten (Standbilder): steht, im Wasser, von hinten, dazu alle
// zusammen in Spielgröße. Auch die seltenen haben eine andere Gestalt (Andre). node hippo-varianten-selten.cjs
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./hippo.cjs');

const SLATE = { body: '#5E6670', bodyD: '#4A515A', bodyL: '#76808A', belly: '#C99A92', cheek: '#D9A39A', snout: '#6A727C' };
const VARIANTS = {
  N: { tier: 'häufig', label: 'Normal', look: {} },
  S1: { tier: 'selten', label: 'Schiefer-Flusspferd: schiefergrau, Schnurrhaare, etwas länger', look: { ...SLATE, whiskers: true, len: 1.04 } },
  S2: { tier: 'selten', label: 'Schlamm-Flusspferd: braungrau, Schlammspritzer',
    look: { body: '#7C6A5C', bodyD: '#64544A', bodyL: '#93806F', belly: '#B8957E', cheek: '#C99C86', snout: '#86746A', mud: '#5A4636' } },
  S3: { tier: 'selten', label: 'Langohr-Flusspferd: große Ohren, Pinsel am Schwanz', look: { earK: 1.6, tailTuft: '#5E5056' } },
  S4: { tier: 'selten', label: 'Hauer-Flusspferd: kleine Hauer schauen aus dem Maul', look: { tusks: true } },
  E1: { tier: 'episch', label: 'Rosa Flusspferd: ganz rosa, roter Schweiß (Flusspferde schwitzen wirklich rot)',
    look: { body: '#D99A9A', bodyD: '#C08080', bodyL: '#EDB4B2', belly: '#F6D0C8', cheek: '#F08C8C', snout: '#E0A8A8', sweat: '#D8483A' } },
  E2: { tier: 'episch', label: 'Geschecktes Flusspferd: schiefergrau mit großen hellen Flecken', look: { ...SLATE, patches: '#F2E2DC' } },
  E3: { tier: 'episch', label: 'Riesen-Flusspferd: 1,3-mal so groß, dunkel, Hauer, Schnurrhaare', size: 1.3,
    look: { ...SLATE, body: '#4E5660', bodyD: '#3C434C', bodyL: '#646E78', tusks: true, whiskers: true } },
  E4: { tier: 'episch', label: 'Sand-Flusspferd: hell sandfarben, große Ohren, Pinselschwanz',
    look: { body: '#D6C2A4', bodyD: '#B8A486', bodyL: '#E8D8BE', belly: '#F2E0D0', cheek: '#F0B8A8', snout: '#DCCAAE', earK: 1.3, tailTuft: '#A89070' } },
};
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const PW = 560, PH = 260, BIG = 1.25, COLS = 3;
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
    <g transform="translate(115 ${PH - 40}) scale(${BIG})">${D.idle(0.1)}</g>
    <rect x="235" y="${PH - 110}" width="120" height="60" rx="10" fill="#5FAFB0"/><g transform="translate(295 ${PH - 75}) scale(${BIG})">${D.float(0.1)}</g>
    <g transform="translate(450 ${PH - 40}) scale(${BIG})">${D.idleBack(0.1)}</g>
    <text x="100" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">steht</text><text x="270" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">im Wasser</text><text x="435" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
});
// letztes Feld: alle zusammen in Spielgröße (1,2-fach), mit Helena
let row = '';
ids.forEach((id, i) => {
  D.setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1, x = 40 + (i % 5) * 92, y = i < 5 ? PH - 105 : PH - 30;
  row += `<g transform="translate(${x} ${y}) scale(${0.6 * s})">${D.idle(0)}</g>
    <text x="${x - 8}" y="${y + 18}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (0,6-fach, Größen im Verhältnis)</text>
  ${row}<g transform="translate(520 ${PH - 30}) scale(0.6)">${girl.idle(0)}</g>`);
D.setLook();
const rows = Math.ceil((ids.length + 1) / COLS);
const out = path.join(__dirname, 'hippo-varianten-selten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * rows}" width="${PW * COLS}" height="${PH * rows}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
