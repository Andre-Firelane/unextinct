// Riesenpfeifhase (Gestalt B): Kandidaten für seltene (blau) und epische (lila) Varianten (plan.md 5.9). Andre wählt 2 + 2.
// node hase-varianten-selten.cjs → hase-varianten-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const H = require('./pika.cjs');

const CAND = [
  ['S1', 'rare', 'Schokohase: dunkles Schokobraun', { body: '#5A3C2C', bodyD: '#452E22', bodyL: '#6E4C3A', head: '#5A3C2C', ear: '#4A3226', cheek: '#7A5644', belly: '#C9A88A', foot: '#C9A88A' }],
  ['S2', 'rare', 'Silberhase: silbergrau, helle Ohrränder', { body: '#8C9096', bodyD: '#71757C', bodyL: '#A4A8AE', head: '#8C9096', ear: '#7A7E84', cheek: '#B8BCC0', belly: '#E6E8EA', foot: '#DADDE0' }],
  ['S3', 'rare', 'Scheckhase: weiße Flecken auf dem Fell', { spots: '#F6EAD2' }],
  ['S4', 'rare', 'Fuchshase: orangerot, weißer Bauch', { body: '#D2723A', bodyD: '#B05A2C', bodyL: '#E08A50', head: '#D2723A', ear: '#B86030', cheek: '#F0B080', belly: '#FFF6EA', foot: '#FFF0DC' }],
  ['S5', 'rare', 'Steppenhase: blasses Sand, dunkle Ohrränder', { body: '#D8C49A', bodyD: '#BCA67C', bodyL: '#E6D6B2', head: '#D8C49A', ear: '#C8B288', earRim: '#4A3E30', cheek: '#EEE2C8', belly: '#FAF4E6' }],
  ['E1', 'epic', 'Schneehase: ganz weiß, rosa Ohren und Nase', { body: '#F6F4F0', bodyD: '#E0DCD4', bodyL: '#FFFFFF', head: '#F6F4F0', ear: '#ECE8E0', earIn: '#F2A8B0', earRim: '#FFFFFF', cheek: '#FBE6EA', belly: '#FFFFFF', foot: '#FFFFFF', nose: '#E07A8A' }],
  ['E2', 'epic', 'Nachthase: schwarz, silberne Ohrränder', { body: '#2A2C32', bodyD: '#1C1E22', bodyL: '#3A3E46', head: '#2A2C32', ear: '#24262C', earIn: '#6A6E78', earRim: '#C8CCD4', cheek: '#44484F', belly: '#5A5E66', foot: '#8A8E96', nose: '#C8CCD4' }],
  ['E3', 'epic', 'Goldhase: goldenes Fell, cremefarbener Bauch', { body: '#E0A830', bodyD: '#BC8A22', bodyL: '#F2C452', head: '#E0A830', ear: '#C89428', cheek: '#F6D27A', belly: '#FFF2C8', foot: '#FFEAB0' }],
  ['E4', 'epic', 'Polarlicht: Petrol mit violetten Ohren', { body: '#2E6A70', bodyD: '#22545A', bodyL: '#3E8088', head: '#2E6A70', ear: '#6A4FA0', earIn: '#B8A0E8', earRim: '#9A7FD8', cheek: '#4E9098', belly: '#BFE6E4', foot: '#BFE6E4' }],
  ['E5', 'epic', 'Schneeflocke: weiß mit grauen Tupfen', { body: '#F2F0EC', bodyD: '#DAD6CE', bodyL: '#FFFFFF', head: '#F2F0EC', ear: '#E6E2DA', earRim: '#6A6660', cheek: '#FFFFFF', belly: '#FFFFFF', foot: '#FFFFFF', spots: '#8E8A84' }],
];
const PW = 600, PH = 330;
const COL = { rare: '#4F8FD6', epic: '#9A6FD0' };
let body = '';
CAND.forEach(([id, tier, label, look], i) => {
  H.setLook(look);
  const x0 = (i % 3) * PW, y0 = Math.floor(i / 3) * PH;
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#B8A878"/>
    <rect width="${PW}" height="8" fill="${COL[tier]}"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="16" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="${COL[tier]}">${id}</text>
    <text x="60" y="36" font-family="Trebuchet MS, Arial" font-size="14" fill="#2C3A44">${label}</text>
    <g transform="translate(200 ${PH - 45}) scale(2.4)">${H.pose({})}</g>
    <g transform="translate(430 ${PH - 45}) scale(1.4)">${H.pose({ up: 1, open: 1.2, headRot: -10 })}</g>
    <g transform="translate(540 ${PH - 45}) scale(0.8)">${H.pose({})}</g></g>`;
});
H.setLook({});
const W = 3 * PW, Hh = Math.ceil(CAND.length / 3) * PH;
const out = path.join(__dirname, 'hase-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
