// gewählt (10. Dezember 2026): S2, S4, E1, E4b als RARE in mammoth.cjs (S1, S2, E1, E2); verworfen: S1, S3, E2, E3, E4, E4a, E4c
// Wollhaarmammut: Entwürfe für seltene und epische Varianten (Standbilder): steht, läuft, trompetet, dazu alle zusammen
// in Spielgröße. Auch die seltenen haben eine andere Gestalt (Andre). Grundlage ist die gewählte Gestalt G (mammoth.cjs).
// node mammoth-varianten-selten.cjs → mammoth-varianten-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const M = require('./mammoth.cjs');

const VARIANTS = {
  N: { tier: 'normal', label: 'Normal (G)', look: {} },
  S1: { tier: 'selten', label: 'Rotblondes Mammut: helles, rötlich-blondes Fell, cremefarbene Mähne',
    look: { fur: '#C08A54', furD: '#9C6A3C', furL: '#D8A46E', mane: '#EED7AE', skin: '#6E4A32' } },
  S2: { tier: 'selten', label: 'Schwarzes Mammut: fast schwarz, graue Mähne',
    look: { fur: '#3A302C', furD: '#2A2220', furL: '#524540', mane: '#8C8580', skin: '#2A201C' } },
  S3: { tier: 'selten', label: 'Zottel-Mammut: sehr langes Fell, Vorhang bis fast zum Boden', look: { hairLen: 2.6, fringe: 26 } },
  S4: { tier: 'selten', label: 'Alter Haudegen: ein Stoßzahn abgebrochen, ergraute Mähne', look: { broken: true, mane: '#B8ADA0' } },
  E1: { tier: 'episch', label: 'Weißes Mammut: cremeweißes Fell, rosige Haut, helle Stoßzähne',
    look: { fur: '#EFE8DC', furD: '#D2C8B8', furL: '#FBF7F0', mane: '#FFFFFF', skin: '#C9958A', tuskCol: '#FFF8EA', tuskD: '#E6DCC6' } },
  E2: { tier: 'episch', label: 'Riesen-Mammut: 1,25-mal so groß, dunkel, gewaltige Stoßzähne', size: 1.25,
    look: { fur: '#5E3A28', furD: '#47291C', furL: '#7A4E36', tusk: 1.35, curl: 1.7 } },
  E3: { tier: 'episch', label: 'Frost-Mammut: aschgraues Fell mit Raureif an den Spitzen',
    look: { fur: '#7C7672', furD: '#615B58', furL: '#9A948F', mane: '#E4E8EA', skin: '#4A4442', frost: '#EEF3F5' } },
  E4: { tier: 'episch', label: 'Fuchs-Mammut: leuchtend rotbraun, cremefarbene Mähne, stark gedrehte Stoßzähne',
    look: { fur: '#B4552C', furD: '#8E4020', furL: '#CC6E3E', mane: '#F0D9B4', skin: '#6A3420', curl: 2.2 } },
  E4a: { tier: 'episch', label: 'Fuchs-Mammut, langes Fell: Haardecke und Fellvorhang lang und zottig',
    look: { fur: '#B4552C', furD: '#8E4020', furL: '#CC6E3E', mane: '#F0D9B4', skin: '#6A3420', curl: 2.2, hairLen: 2.2, fringe: 20 } },
  E4b: { tier: 'episch', label: 'Fuchs-Mammut, helle Mähne: die Haardecke auf Kopf und Buckel ist cremeweiß',
    look: { fur: '#B4552C', furD: '#8E4020', furL: '#CC6E3E', mane: '#FFF6E6', hairCol: '#EED6AE', skin: '#6A3420', curl: 2.2 } },
  E4c: { tier: 'episch', label: 'Fuchs-Mammut, helle lange Mähne: cremeweiß, lang und zottig',
    look: { fur: '#B4552C', furD: '#8E4020', furL: '#CC6E3E', mane: '#FFF6E6', hairCol: '#EED6AE', skin: '#6A3420', curl: 2.2, hairLen: 2.2, fringe: 20 } },
};
const TIER_COL = { normal: '#4FAE5E', selten: '#4F8FD6', episch: '#9A6FD0' };   // wie überall im Spiel

const PW = 600, PH = 300, COLS = 3;
const font = 'font-family="Trebuchet MS, Arial"';
const frame = (x0, y0, inner) => `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 60}" width="${PW}" height="60" fill="#D8C27B"/>
    ${inner}<rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
let body = '';
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(VARIANTS);
ids.forEach((id, i) => {
  const v = VARIANTS[id], s = v.size || 1;
  M.setLook(v.look);
  body += frame((i % COLS) * PW, Math.floor(i / COLS) * PH, `
    <rect x="14" y="14" width="${v.tier.length * 9 + 16}" height="24" rx="6" fill="${TIER_COL[v.tier]}"/>
    <text x="22" y="31" ${font} font-size="15" font-weight="bold" fill="#fff">${v.tier}</text>
    <text x="${v.tier.length * 9 + 40}" y="32" ${font} font-size="22" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="16" y="60" ${font} font-size="13" fill="#2C3A44">${v.label}</text>
    <g transform="translate(180 ${PH - 30}) scale(${0.95 * s})">${M.pose({})}</g>
    <g transform="translate(345 ${PH - 30}) scale(${0.6 * s})">${M.pose({ step: 0.9 })}</g>
    <g transform="translate(500 ${PH - 30}) scale(${0.6 * s})">${M.pose({ head: { trunk: 1, mouth: 1, rot: -10, eye: 'closed' } })}</g>`);
});
// letztes Feld: alle zusammen in Spielgröße, mit Ivy
let row = '';
ids.forEach((id, i) => {
  M.setLook(VARIANTS[id].look);
  const s = VARIANTS[id].size || 1, x = 60 + (i % 5) * 112, y = i < 5 ? PH - 140 : PH - 25;
  row += `<g transform="translate(${x} ${y}) scale(${0.45 * s})">${M.pose({})}</g>
    <text x="${x - 8}" y="${y + 16}" ${font} font-size="13" fill="#2C3A44">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="#2C3A44">Alle zusammen (Größen im Verhältnis)</text>
  ${row}<g transform="translate(570 ${PH - 25}) scale(0.45)">${(girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK], girl.idle(0))}</g>`);
girl.WINTER.look = null;
M.setLook();
const rows = Math.ceil((ids.length + 1) / COLS), W = COLS * PW, H = rows * PH;
const out = path.join(__dirname, process.argv[2] ? `mammoth-varianten-selten-${ids.join('-')}.svg` : 'mammoth-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
