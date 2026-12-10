// Wollnashorn: Kandidaten für seltene (blau) und epische (lila) Varianten (plan.md 5.9). Andre wählt 2 + 2.
// node rhino-varianten-selten.cjs → rhino-varianten-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const R = require('./rhino.cjs');

const CAND = [
  ['S1', 'rare', 'Silbergrau: graues Fell, silbrige Haardecke', { fur: '#8C8A86', furD: '#6E6C68', furL: '#A8A6A2', mane: '#E2E0DA', hairCol: '#5A5854', skin: '#3E3C3A' }],
  ['S2', 'rare', 'Raureif: helle Eisspitzen im Fell', { frost: '#F2FAFF', mane: '#F2FAFF' }],
  ['S3', 'rare', 'Dunkelbraun mit Stummelhorn (abgewetzt)', { fur: '#5E4232', furD: '#46302A', furL: '#7A5844', hairCol: '#3A2820', horn1: 0.55, bend: 0.3 }],
  ['S4', 'rare', 'Zottel: lange Haare, Pony verdeckt die Augen ganz', { pony: true, hairLen: 2, fringe: 16, hairCol: '#5E3E2A' }],
  ['S5', 'rare', 'Lockig: kurzes, krauses Fell mit Kringeln', { curls: '#7C5435', fringe: 5, fur: '#A87A50' }],
  ['E1', 'epic', 'Weißes Nashorn: cremeweiß, rosa Haut', { fur: '#EFE8DC', furD: '#D2C8B8', furL: '#FBF7F0', mane: '#FFFFFF', hairCol: '#DCD2C0', skin: '#C9958A', horn: '#FFF8EA', hornD: '#E6DCC6' }],
  ['E2', 'epic', 'Eishorn: Hörner hellblau wie Gletschereis', { horn: '#BFE6F5', hornD: '#8FCBE3', mane: '#D8EEF6' }],
  ['E3', 'epic', 'Rotfuchs: leuchtend rotbraun, cremeweiße Haardecke', { fur: '#B4552C', furD: '#8E4020', furL: '#CC6E3E', mane: '#FFF6E6', hairCol: '#EED6AE', skin: '#6A3420' }],
  ['E4', 'epic', 'Mähnen-Nashorn: hoher weißer Kamm vom Nacken über den Buckel', { crest: '#FFF6E6', mane: '#FFF6E6' }],
  ['E5', 'epic', 'Silber-Zottel: langes silberweißes Haar, Pony über den Augen', { pony: true, hairLen: 2.2, fringe: 18, fur: '#8C8A86', furD: '#6E6C68', furL: '#A8A6A2', mane: '#FFFFFF', hairCol: '#E8E6E0', skin: '#3E3C3A' }],
];
const PW = 600, PH = 330;
const COL = { rare: '#4F8FD6', epic: '#9A6FD0' };
let body = '';
CAND.forEach(([id, tier, label, look], i) => {
  R.setLook(look);
  const x0 = (i % 3) * PW, y0 = Math.floor(i / 3) * PH;
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#D8C27B"/>
    <rect width="${PW}" height="8" fill="${COL[tier]}"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="16" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="${COL[tier]}">${id}</text>
    <text x="60" y="36" font-family="Trebuchet MS, Arial" font-size="14" fill="#2C3A44">${label}</text>
    <g transform="translate(230 ${PH - 50}) scale(1.4)">${R.pose({})}</g>
    <g transform="translate(470 ${PH - 40}) scale(0.8)">${R.pose({ head: { rot: -14, eye: 'angry', ear: -10 } })}</g></g>`;
});
R.setLook({});
const W = 3 * PW, Hh = Math.ceil(CAND.length / 3) * PH, out = path.join(__dirname, 'rhino-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => { const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close(); console.log(out.replace('.svg', '.png')); })();
