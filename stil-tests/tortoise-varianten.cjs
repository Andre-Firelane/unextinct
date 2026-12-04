// gewählt (4. Dezember 2026): S1, S3, E3, E4 (als RARE in tortoise.cjs); verworfen: S2 Sandpanzer, E1 Sattelrücken,
// E2 Strahlen-Panzer (die Einstellungen bleiben hier zum Vergleich)
// Riesenschildkröte: Entwürfe für seltene und epische Varianten (Standbilder), vorn und hinten groß, dazu alle zusammen in
// Spielgröße neben Helena. node tortoise-varianten.cjs → tortoise-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./tortoise.cjs');

const DARK_SKIN = { skin: '#857E74', skinL: '#9B9488', skinD: '#6A645B', rim: '#4E473F' };
const VARIANTS = {
  N: { tier: 'häufig', label: 'Normal', look: {} },
  S1: { tier: 'selten', label: 'Dunkle Schildkröte: fast schwarzer Panzer (wie alte Aldabra-Riesen)',
    look: { tones: { lit: ['#5E5850', '#6E675E'], mid: ['#4B463F', '#58524A'], dark: ['#38342F', '#423D37'] }, seam: '#24211E',
      rim: ['#4A443D', '#3E3A34', '#332F2A'], hl: '#8E8678', skin: DARK_SKIN } },
  S2: { tier: 'selten', label: 'Sandpanzer: von der Sonne ausgebleicht, hell sandfarben',
    look: { tones: { lit: ['#D6C49A', '#E6D7B2'], mid: ['#C2AE84', '#D3C19A'], dark: ['#A49170', '#B3A07E'] }, seam: '#7D6C50',
      rim: ['#B09C78', '#A08C6A', '#8F7C5C'], hl: '#F2E6C8' } },
  S3: { tier: 'selten', label: 'Moos-Schildkröte: grüne Moospolster oben auf dem Panzer', look: { moss: true } },
  E1: { tier: 'episch', label: 'Sattelrücken: vorn hochgebogener Panzer, langer Hals (gab es wirklich auf Rodrigues)',
    look: { saddle: true, tones: { lit: ['#9C8A6C', '#B09D7C'], mid: ['#7F6E53', '#917F62'], dark: ['#625441', '#71614B'] } } },
  E2: { tier: 'episch', label: 'Strahlen-Panzer: dunkle Platten mit gelben Strahlen',
    look: { rays: '#E6C25A', tones: { lit: ['#4A4038', '#4A4038'], mid: ['#3C342D', '#3C342D'], dark: ['#2E2823', '#2E2823'] },
      seam: '#1E1A17', rim: ['#4A4038', '#3C342D', '#2E2823'], hl: '#8C7E6A' } },
  E3: { tier: 'episch', label: 'Uralte Riesin: 1,25-mal so groß, verwitterter Panzer mit Moos und Blümchen', size: 1.25,
    look: { moss: true, flowers: true, tones: { lit: ['#A9A08C', '#BAB29E'], mid: ['#8E8672', '#9F9783'], dark: ['#716A5A', '#7F7867'] },
      seam: '#575142', rim: ['#7E776A', '#6E685B', '#5F594E'], hl: '#D8D2C0', skin: DARK_SKIN } },
  E4: { tier: 'episch', label: 'Bernstein-Panzer: goldbraun leuchtende Platten',
    look: { tones: { lit: ['#D49A44', '#EBBC6C'], mid: ['#B77F32', '#CE9B4E'], dark: ['#8E5E24', '#A47232'] }, seam: '#5A3A18',
      rim: ['#A86E2A', '#935E22', '#7C4E1C'], hl: '#F6D58E' } },
};
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const PW = 560, PH = 300, BIG = 2.6, COLS = 3;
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
    <g transform="translate(150 ${PH - 40}) scale(${BIG * s})">${D.idle(0)}</g>
    <g transform="translate(410 ${PH - 40}) scale(${BIG * s})">${D.idleBack(0)}</g>
    <text x="130" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">vorn</text><text x="400" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
});
// letztes Feld: alle zusammen in Spielgröße (1,2-fach), mit Helena
let row = '';
ids.forEach((id, i) => {
  D.setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1, x = 52 + (i % 4) * 118, y = i < 4 ? PH - 120 : PH - 30;
  row += `<g transform="translate(${x} ${y}) scale(${1.2 * s})">${D.idle(0)}</g>
    <text x="${x - 8}" y="${y + 18}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (1,2-fach Spielgröße)</text>
  ${row}<g transform="translate(515 ${PH - 30}) scale(1.08)">${girl.idle(0)}</g>`);
D.setLook();
const rows = Math.ceil((ids.length + 1) / COLS);
const out = path.join(__dirname, 'tortoise-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * rows}" width="${PW * COLS}" height="${PH * rows}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
