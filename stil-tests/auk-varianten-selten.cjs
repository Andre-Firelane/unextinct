// Riesenalk (Gestalt B): Kandidaten für seltene (blau) und epische (lila) Varianten (plan.md 5.9). Andre wählt 2 + 2.
// node auk-varianten-selten.cjs → auk-varianten-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const A = require('./auk.cjs');

const CAND = [
  ['S1', 'rare', 'Schiefergrau: grauer Rücken statt schwarz', { back: '#5C6670', backL: '#76808A', bill: '#3E464E', foot: '#4A525A' }],
  ['S2', 'rare', 'Schokobraun: warmes Dunkelbraun', { back: '#4A3428', backL: '#644A3A', bill: '#3A2A22', foot: '#4A3A30' }],
  ['S3', 'rare', 'Goldschnabel: gelber Schnabel, dunkle Rillen, orange Füße', { bill: '#E8B83A', groove: '#8A6A1E', foot: '#E08A3A' }],
  ['S4', 'rare', 'Strubbelkopf: kleiner Schopf auf dem Kopf', { tuft: '#2A3038' }],
  ['S5', 'rare', 'Gesprenkelt: helle Tupfen auf dem Rücken', { spots: '#C9D2DA' }],
  ['E1', 'epic', 'Weißer Alk: ganz hell, rosa Schnabel und Füße, rote Augen', { back: '#E9E6DE', backL: '#D6D2C8', bellyD: '#E2DED4', bill: '#E8A8A0', groove: '#FFFFFF', patch: '#FFFFFF', foot: '#E8A8A0', eyeCol: '#C8402E' }],
  ['E2', 'epic', 'Polarlicht: dunkles Petrol mit violetten Flügeln', { back: '#1E4A50', backL: '#6A4FA0', bill: '#1A2E32', foot: '#2A3E42' }],
  ['E3', 'epic', 'Goldbrust: Brust goldgelb, roter Wangenfleck', { belly: '#F2D27A', bellyD: '#DDB65A', patch: '#FFF4D0', cheek: '#E07050' }],
  ['E4', 'epic', 'Eisalk: hellblau mit weißem Schopf', { back: '#7FB4D0', backL: '#A6D0E4', bill: '#3E6A80', groove: '#FFFFFF', foot: '#5E8AA0', tuft: '#FFFFFF' }],
  ['E5', 'epic', 'Sternenalk: nachtblau mit weißen Sternen-Tupfen, goldene Augen', { back: '#1C2550', backL: '#2C3870', bill: '#141A38', spots: '#FFFFFF', eyeCol: '#E8B83A', foot: '#2A3258' }],
];
const PW = 600, PH = 330;
const COL = { rare: '#4F8FD6', epic: '#9A6FD0' };
let body = '';
CAND.forEach(([id, tier, label, look], i) => {
  A.setLook({ ...look, foot: look.foot || A.VARIANTS.B.foot });
  const x0 = (i % 3) * PW, y0 = Math.floor(i / 3) * PH;
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#A9A59B"/>
    <rect width="${PW}" height="8" fill="${COL[tier]}"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="16" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="${COL[tier]}">${id}</text>
    <text x="60" y="36" font-family="Trebuchet MS, Arial" font-size="14" fill="#2C3A44">${label}</text>
    <g transform="translate(200 ${PH - 45}) scale(3.2)">${A.pose({})}</g>
    <g transform="translate(450 ${PH - 45}) scale(1.6)">${A.pose({ walk: 0.25, flap: 25 })}</g>
    <g transform="translate(540 ${PH - 45}) scale(0.8)">${A.pose({})}</g></g>`;
});
A.setLook({});
const W = 3 * PW, Hh = Math.ceil(CAND.length / 3) * PH;
const out = path.join(__dirname, 'auk-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
