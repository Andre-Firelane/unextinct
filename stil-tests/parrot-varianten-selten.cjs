// gewählt (4. Dezember 2026): S2, S4, E2, E3 als RARE in parrot.cjs; verworfen: S1, S3, E1, E4
// Breitschnabelpapagei: Entwürfe für seltene und epische Varianten (Standbilder): auf dem Ast, plappernd (Haube hoch),
// fliegend und von hinten, dazu alle zusammen in Spielgröße. node parrot-varianten-selten.cjs
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./parrot.cjs');

const VARIANTS = {
  N: { tier: 'häufig', label: 'Normal', look: {} },
  S1: { tier: 'selten', label: 'Rothauben-Papagei: lange rote Haube', look: { crestC: '#C8463A', crest: 2.1 } },
  S2: { tier: 'selten', label: 'Langschwanz-Papagei: sehr langer Schwanz, olivgrau',
    look: { tail: 1.75, body: '#7A8574', bodyD: '#5F6A5A', bodyL: '#95A08E', belly: '#95A08E', wing: '#56614F', wingD: '#465040', head: '#7A8574', headL: '#95A08E', crestC: '#5F6A5A' } },
  S3: { tier: 'selten', label: 'Wangen-Papagei: orange Wangenfleck, heller Augenring', look: { cheek: '#E0703A', ring: '#F7EEDC' } },
  S4: { tier: 'selten', label: 'Bürstenkopf: kurze Bürstenhaube, noch größerer Schnabel, hellgrauer Kopf',
    look: { crest: 0.75, crestN: 5, beakS: 1.35, head: '#A9B4BE', headL: '#C6CED5', crestC: '#8B97A2', face: null } },
  E1: { tier: 'episch', label: 'Blauer Papagei: leuchtend blau, blaue Haube',
    look: { body: '#4F7FC0', bodyD: '#3B66A2', bodyL: '#6E9AD6', belly: '#8FB2E0', wing: '#2F5A96', wingD: '#244A7E', head: '#4F7FC0', headL: '#6E9AD6', crestC: '#3B66A2', face: '#C8DAF0' } },
  E2: { tier: 'episch', label: 'Grüner Papagei: grün mit gelbem Bauch und roter Haube',
    look: { body: '#5E9A5A', bodyD: '#4A7E46', bodyL: '#7AB474', belly: '#E8D25A', wing: '#3E6E3C', wingD: '#325A30', head: '#5E9A5A', headL: '#7AB474', crestC: '#C8463A', face: '#D8E8C8' } },
  E3: { tier: 'episch', label: 'Weißkopf-Papagei: weißer Kopf und weiße Haube, dunkler Körper',
    look: { head: '#ECEEF0', headL: '#FFFFFF', face: null, crestC: '#ECEEF0', body: '#4E5A68', bodyD: '#3C4652', bodyL: '#66727F', belly: '#66727F', wing: '#36404C', wingD: '#2A323C' } },
  E4: { tier: 'episch', label: 'Riesen-Papagei: 1,3-mal so groß, fast schwarz, gelber Augenring, riesiger Schnabel', size: 1.3,
    look: { beakS: 1.4, ring: '#F2C94C', face: null, body: '#3A4048', bodyD: '#2A2F36', bodyL: '#4E5660', belly: '#4E5660', wing: '#262B32', wingD: '#1C2026', head: '#3A4048', headL: '#4E5660', crestC: '#2A2F36' } },
};
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const PW = 560, PH = 260, BIG = 2.1, COLS = 3;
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
    <path d="M30 ${PH - 70} L250 ${PH - 70}" stroke="#6E5A44" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(90 ${PH - 73}) scale(${BIG})">${D.idle(0.05)}</g>
    <g transform="translate(200 ${PH - 73}) scale(${BIG})">${D.chatter(0.5)}</g>
    <g transform="translate(340 ${PH - 110}) scale(${BIG * 0.8})">${D.fly(0.75)}</g>
    <path d="M410 ${PH - 70} L540 ${PH - 70}" stroke="#6E5A44" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(475 ${PH - 73}) scale(${BIG})">${D.idleBack(0.05)}</g>
    <text x="75" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">sitzt</text><text x="180" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">plappert</text><text x="320" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">fliegt</text><text x="460" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
});
// letztes Feld: alle zusammen in Spielgröße (1,2-fach), mit Helena
let row = '';
ids.forEach((id, i) => {
  D.setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1, x = 40 + (i % 5) * 92, y = i < 5 ? PH - 105 : PH - 30;
  row += `<g transform="translate(${x} ${y}) scale(${1.1 * s})">${D.idleGround(0)}</g>
    <text x="${x - 8}" y="${y + 18}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (1,1-fach, Größen im Verhältnis)</text>
  ${row}<g transform="translate(520 ${PH - 30}) scale(1.1)">${girl.idle(0)}</g>`);
D.setLook();
const rows = Math.ceil((ids.length + 1) / COLS);
const out = path.join(__dirname, 'parrot-varianten-selten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * rows}" width="${PW * COLS}" height="${PH * rows}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
