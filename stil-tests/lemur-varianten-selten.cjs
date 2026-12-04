// gewählt (4. Dezember 2026): S1, S2 (größere, dunkle Ohrpinsel), E1, E3 als RARE in lemur.cjs; verworfen: S3, S4, E2, E4
// Riesenlemur: Entwürfe für seltene und epische Varianten (Standbilder): sitzend, laufend, am Stamm und von hinten, dazu
// alle zusammen in Spielgröße. Auch die seltenen haben eine andere Gestalt (Andre). node lemur-varianten-selten.cjs
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./lemur.cjs');

const VARIANTS = {
  N: { tier: 'häufig', label: 'Normal', look: {} },
  S1: { tier: 'selten', label: 'Halskrausen-Lemur: weiße Halskrause, bräunliches Grau',
    look: { ruff: '#F2EEE6', fur: '#A8977F', furD: '#887862', furL: '#C2B29A', limbC: '#9A8A72', limbD: '#7A6C58', headC: '#9A8A72' } },
  S2: { tier: 'selten', label: 'Pinselohr-Lemur: Haarpinsel an den Ohren, rotbraun',
    look: { ear: 'tuft', fur: '#A0785A', furD: '#7E5C44', furL: '#BC9476', limbC: '#8E6A50', limbD: '#6E503C', headC: '#8E6A50' } },
  S3: { tier: 'selten', label: 'Buschschwanz-Lemur: langer, ungeringelter Buschschwanz mit dunkler Spitze',
    look: { tail: 1.5, ring: false, tailC: '#8C877F', tailD: '#3B3532', fur: '#8E8982', furD: '#6E6A64', furL: '#ABA69E', limbC: '#837E77', limbD: '#66625C', headC: '#837E77' } },
  S4: { tier: 'selten', label: 'Kappen-Lemur: dunkle Kappe, rostrote Arme und Beine',
    look: { cap: '#4E3A2E', limbC: '#B0704A', limbD: '#8E5838' } },
  E1: { tier: 'episch', label: 'Blauaugen-Lemur: fast schwarz, leuchtend blaue Augen, Ohrpinsel',
    look: { ear: 'tuft', ruff: null, fur: '#3A3634', furD: '#2A2624', furL: '#4E4A46', belly: '#5A5450', limbC: '#33302E', limbD: '#24211F',
      headC: '#33302E', face: '#3A3634', snout: '#2A2624', mask: null, iris: '#5AA8E0', tailC: '#3A3634', tailD: '#2A2624', ring: false } },
  E2: { tier: 'episch', label: 'Vari-Lemur: schwarz-weiß mit großer Halskrause, gelbe Augen',
    look: { fur: '#F1ECE2', furD: '#D6CFC2', furL: '#FBF8F1', belly: '#F6F2EA', limbC: '#2F2B2A', limbD: '#1F1C1B', headC: '#2F2B2A', face: '#2F2B2A',
      snout: '#2F2B2A', mask: null, iris: '#F2C94C', ruff: '#F1ECE2', ring: false, tailC: '#2F2B2A', tailD: '#1F1C1B' } },
  E3: { tier: 'episch', label: 'Gold-Lemur: goldgelb, orange Kappe, gold geringelter Schwanz',
    look: { cap: '#E8862E', fur: '#D9A04A', furD: '#B47E34', furL: '#ECBE6E', belly: '#F4DCA8', limbC: '#C88E3C', limbD: '#A0702A', headC: '#C88E3C',
      face: '#F4DCA8', snout: '#E8C890', mask: '#6A4A2A', tailC: '#F4DCA8', tailD: '#8A5A24' } },
  E4: { tier: 'episch', label: 'Riesen-Katta: 1,3-mal so groß, silberweiß, kräftig, weiße Halskrause', size: 1.3,
    look: { bulk: 1.1, ruff: '#FFFFFF', fur: '#D8D6D0', furD: '#B6B3AC', furL: '#EEECE6', limbC: '#C6C3BC', limbD: '#A4A19A', headC: '#C6C3BC' } },
};
VARIANTS.S2.look = D.RARE.S2.look;   // gewählte Fassung
const TIER_COL = { häufig: '#7D8FA3', selten: '#3E8ED0', episch: '#9B59C6' };

const PW = 560, PH = 330, BIG = 1.6, COLS = 3;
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
    <g transform="translate(80 ${PH - 40}) scale(${BIG})">${D.idle(0.1)}</g>
    <g transform="translate(215 ${PH - 40}) scale(${BIG})">${D.walk(0.3)}</g>
    <rect x="337" y="70" width="14" height="${PH - 120}" rx="4" fill="#6E5A44"/><g transform="translate(345 ${PH - 95}) scale(${BIG})">${D.cling(0.5)}</g>
    <g transform="translate(470 ${PH - 40}) scale(${BIG})">${D.idleBack(0.1)}</g>
    <text x="65" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">sitzt</text><text x="200" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">läuft</text><text x="310" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">am Stamm</text><text x="455" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">hinten</text>`);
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
const out = path.join(__dirname, 'lemur-varianten-selten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * COLS} ${PH * rows}" width="${PW * COLS}" height="${PH * rows}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
