// Labradorente (Gestalt D): Kandidaten für seltene (blau) und epische (lila) Varianten (plan.md 5.9). Andre wählt 2 + 2.
// node ente-varianten-selten.cjs → ente-varianten-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const E = require('./duck.cjs');

const CAND = [
  ['S1', 'rare', 'Schoko-Ente: dunkles Schokobraun', { body: '#3A2A22', bodyL: '#523C30', belly: '#45332A', cap: '#2A1E18', collar: '#2A1E18', tip: '#3A2A22' }],
  ['S2', 'rare', 'Silber-Ente: silbergrauer Körper', { body: '#7C848C', bodyL: '#959DA4', belly: '#8A9199', cap: '#4E555C', collar: '#4E555C', tip: '#5E666E' }],
  ['S3', 'rare', 'Tupfen-Ente: helle Tupfen auf dem Körper', { spots: '#EDE4D0' }],
  ['S4', 'rare', 'Schopf-Ente: kleiner Schopf am Hinterkopf', { tuft: '#3A3430' }],
  ['S5', 'rare', 'Rostkopf: rostroter Kopf, dunkle Wangen', { head: '#C8703A', cheek: '#A85A2C', wing: '#F6F0E2' }],
  ['E1', 'epic', 'Weiße Ente: ganz hell, rosa Schnabel und Füße', { body: '#EEE8DC', bodyL: '#DDD6C8', belly: '#E4DDD0', head: '#FFFFFF', cheek: '#FBEDEE', cap: '#E8DCCC', collar: '#E8DCCC', wing: '#FFFFFF', wingD: '#E4DED2', tip: '#D8CFC0', bill: '#EBA0A0', billBase: '#D88888', billTip: '#C87878', leg: '#EBA0A0' }],
  ['E2', 'epic', 'Polarlicht: Petrol mit violetten Flügeln', { body: '#1E4A50', bodyL: '#2E6068', belly: '#245860', cap: '#142E32', collar: '#142E32', wing: '#8A6FC8', wingD: '#6A4FA0', tip: '#3E2A70' }],
  ['E3', 'epic', 'Goldente: goldener Kopf, bronzener Körper', { head: '#F2CC5A', cheek: '#E8B23A', cap: '#8A5A1E', collar: '#8A5A1E', body: '#6A4A2A', bodyL: '#8A6438', belly: '#7A5632', wing: '#FBEBC0', tip: '#6A4A2A' }],
  ['E4', 'epic', 'Sternen-Ente: nachtblau, weiße Sternen-Tupfen', { body: '#1C2550', bodyL: '#2C3870', belly: '#232D5E', cap: '#10163A', collar: '#10163A', wing: '#C8D4F0', tip: '#1C2550', spots: '#FFFFFF' }],
  ['E5', 'epic', 'Pracht-Ente: grüner Kopf, kastanienbraune Brust', { head: '#2E7A5A', cheek: '#3E9A70', cap: '#1A4A36', collar: '#F6F0E2', belly: '#8A3E26', body: '#3A3430', wing: '#F6F0E2' }],
];
const PW = 600, PH = 330;
const COL = { rare: '#4F8FD6', epic: '#9A6FD0' };
const hole = (x, y, w) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w + 10}" ry="14" fill="#DCEBF2"/><ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="10" fill="#3F7F99"/>`;
let body = '';
CAND.forEach(([id, tier, label, look], i) => {
  E.setLook(look);
  const x0 = (i % 3) * PW, y0 = Math.floor(i / 3) * PH;
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#8E9A6A"/>
    <rect width="${PW}" height="8" fill="${COL[tier]}"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="16" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="${COL[tier]}">${id}</text>
    <text x="60" y="36" font-family="Trebuchet MS, Arial" font-size="14" fill="#2C3A44">${label}</text>
    <g transform="translate(200 ${PH - 45}) scale(3.2)">${E.pose({})}</g>
    ${hole(430, PH - 50, 50)}<g transform="translate(430 ${PH - 46}) scale(1.6)">${E.inWater(E.pose({ swim: true }), 22)}</g>
    <g transform="translate(540 ${PH - 45}) scale(0.8)">${E.pose({})}</g></g>`;
});
E.setLook({});
const W = 3 * PW, Hh = Math.ceil(CAND.length / 3) * PH;
const out = path.join(__dirname, 'ente-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
