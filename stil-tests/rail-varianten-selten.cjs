// gewählt (4. Dezember 2026): S1, S4, E2, E4 als RARE in rail.cjs; verworfen: S2, S3, E1, E3 (und die ersten, nur
// gefärbten seltenen: Andre fand sie zu ähnlich zur normalen Ralle)
// Rotralle: Entwürfe für seltene und epische Varianten (Standbilder): stehend, rennend, im Gras versteckt und von hinten,
// dazu alle zusammen in Spielgröße neben Helena. node rail-varianten-selten.cjs → rail-varianten-selten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./rail.cjs');

const RED_LEGS = { leg: '#D2553E', legD: '#B04030' };
const VARIANTS = {
  N: { tier: 'häufig', label: 'Normal', look: {} },
  // selten mit anderer Gestalt (Andre: nur Farbe ist zu wenig)
  S1: { tier: 'selten', label: 'Kastanien-Ralle: dunkles Kastanienrot, lange zurückgekämmte Haube',
    look: { body: '#8E3A26', bodyL: '#A84E36', bodyD: '#6E2C1E', wing: '#5E2618', throat: '#C88A68', crestType: 'long' } },
  S2: { tier: 'selten', label: 'Fächer-Ralle: schiefergraues Gesicht, gespreizter Fächerschwanz', look: { throat: '#9AA6AE', tailType: 'fan' } },
  S3: { tier: 'selten', label: 'Strubbel-Ralle: Strubbelhaube, zottiges Gefieder, Querbänder, graue Beine',
    look: { bars: true, shag: true, crestType: 'tuft', leg: '#7E8A8F', legD: '#636E73' } },
  S4: { tier: 'selten', label: 'Halsband-Ralle: helles Halsband, lange Schwanzfeder', look: { collar: '#F4EEE0', tailType: 'long' } },
  E1: { tier: 'episch', label: 'Zimt-Ralle: hell zimtfarben, fast cremefarbener Hals',
    look: { body: '#D9A070', bodyL: '#EBBA8C', bodyD: '#B67E52', wing: '#A86E44', throat: '#F4DCC0' } },
  E2: { tier: 'episch', label: 'Perl-Ralle: dunkelbraun mit weißen Tupfen',
    look: { body: '#5A3A2A', bodyL: '#704A36', bodyD: '#432A1E', wing: '#3A2418', spots: '#F4EEE0', throat: '#C88A68' } },
  E3: { tier: 'episch', label: 'Rothauben-Ralle: leuchtend rote Haube und rote Beine', look: { crestCol: '#E0402A', ...RED_LEGS } },
  E4: { tier: 'episch', label: 'Schwarze Ralle: fast schwarz, rote Augen und Beine, gelbgrüner Schnabel',
    look: { body: '#2E2E34', bodyL: '#45454C', bodyD: '#202026', wing: '#1A1A20', throat: null, ring: false, eyeCol: '#D8402A',
      beak: '#C8C860', beakD: '#A8A848', ...RED_LEGS } },
};
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const PW = 560, PH = 240, BIG = 2.3, COLS = 3;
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
    <g transform="translate(95 ${PH - 40}) scale(${BIG})">${D.idle(0)}</g>
    <g transform="translate(235 ${PH - 40}) scale(${BIG})">${D.run(0.3)}</g>
    <g transform="translate(370 ${PH - 40}) scale(${BIG})">${D.hide(0.1)}</g>
    <g transform="translate(480 ${PH - 40}) scale(${BIG})">${D.idleBack(0)}</g>
    <text x="95" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">steht</text><text x="250" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">rennt</text><text x="380" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">im Gras</text><text x="485" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
});
// letztes Feld: alle zusammen in Spielgröße (1,2-fach), mit Helena
let row = '';
ids.forEach((id, i) => {
  D.setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1, x = 40 + (i % 5) * 92, y = i < 5 ? PH - 105 : PH - 30;
  row += `<g transform="translate(${x} ${y}) scale(${1.2 * s})">${D.idle(0)}</g>
    <text x="${x - 8}" y="${y + 18}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (1,2-fach Spielgröße)</text>
  ${row}<g transform="translate(515 ${PH - 30}) scale(1.08)">${girl.idle(0)}</g>`);
D.setLook();
const rows = Math.ceil((ids.length + 1) / COLS);
const out = path.join(__dirname, 'rail-varianten-selten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * rows}" width="${PW * COLS}" height="${PH * rows}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
