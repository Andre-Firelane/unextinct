// Riesenhirsch A4: 4 Fellfarben neben Wollnashorn und Mammut. → deer-farbe.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const H = require('./deer.cjs'), R = require('./rhino.cjs'), M = require('./mammoth.cjs'), girl = require('./girl.cjs');
const C = {
  F1: ['F1 Rotbraun wie ein Rothirsch', { fur: '#B0582E', furD: '#86401F', furL: '#CC7448', belly: '#EBCDA8', collar: '#3E2216' }],
  F2: ['F2 Goldocker', { fur: '#C4954E', furD: '#9C7036', furL: '#DCB06A', belly: '#F0E2C2', collar: '#5A3C22' }],
  F3: ['F3 Graubraun', { fur: '#8E8172', furD: '#6E6356', furL: '#AA9E8E', belly: '#DCD3C4', collar: '#3A302A', skin: '#2E2824' }],
  F4: ['F4 Rotbraun mit grauem Hals und dunklen Beinen', { fur: '#A65A34', furD: '#7E4226', furL: '#C27650', belly: '#E6CCAA', collar: '#3A2418', legCol: '#4A3426', neckCol: '#9A8A7A' }],
};
const PW = 900, PH = 380;
const T = (x, y, t, s = 15) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="bold" fill="#2C3A44">${t}</text>`;
let body = '';
Object.entries(C).forEach(([id, [label, look]], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  H.setLook(look);
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 90}" width="${PW}" height="90" fill="#E9EEF0"/>
    <rect y="${PH - 90}" width="${PW}" height="90" fill="#CFC8A8"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>${T(16, 28, label)}
    <g transform="translate(90 ${PH - 30}) scale(1.15)">${girl.idle(0)}</g>
    <g transform="translate(270 ${PH - 30}) scale(1.6)">${H.pose({})}</g>
    <g transform="translate(560 ${PH - 30}) scale(1.4)">${R.pose({})}</g>
    <g transform="translate(780 ${PH - 30}) scale(1.05)">${M.pose({})}</g></g>`;
  H.setLook({});
});
const W = 2 * PW, Hh = 2 * PH, out = path.join(__dirname, 'deer-farbe.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
