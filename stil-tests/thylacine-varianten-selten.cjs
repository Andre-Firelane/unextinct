// Beutelwolf, seltene (blau) und epische (lila) Kandidaten auf Entwurf E (Farbe A, Gesicht D, Streifen B).
// Je Kandidat stehend und mit Gähn-Drohung. node thylacine-varianten-selten.cjs → .svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./thylacine.cjs');

const CANDS = [
  ['S1', 'rare', 'Rotfuchs: warmes Rotbraun, dunkle Streifen', { fur: '#B8774A', furD: '#955C36', furL: '#CC9064', belly: '#F0DCC0', mask: '#F0DCC0', stripe: '#4A2A1C' }],
  ['S2', 'rare', 'Silber: hellgrau, schwarze Streifen', { fur: '#A8A49C', furD: '#87837C', furL: '#BEBAB2', belly: '#ECE8E0', mask: '#EEEAE2', stripe: '#2A2826' }],
  ['S3', 'rare', 'Tiger: viele schmale Streifen bis zur Schulter', { stripes: 16, sw: 1.8, stripeFrom: -18, stripe: '#4A3426' }],
  ['S4', 'rare', 'Breitstreif: wenige sehr breite Streifen', { stripes: 5, sw: 5.2, stripe: '#54392A' }],
  ['S5', 'rare', 'Dunkelrücken: dunkler Sattel, helle Flanken', { fur: '#C2A27C', saddle: '#6A5240', stripe: '#3A2A20' }],
  ['E1', 'epic', 'Albino: weiß, cremefarbene Streifen, rosa Augen', { fur: '#EEE8DE', furD: '#D6CEC2', furL: '#FAF6F0', belly: '#FFFFFF', mask: '#FFFFFF', stripe: '#D8C4A8', eyeCol: '#E87A8A', nose: '#D88A8A' }],
  ['E2', 'epic', 'Schwarz: fast schwarz, silberne Streifen', { fur: '#34302E', furD: '#24201E', furL: '#4A4542', belly: '#6A6460', mask: '#8A847E', stripe: '#C8C4BC', eyeCol: '#F0C860' }],
  ['E3', 'epic', 'Gold: golden, dunkelbraune Streifen', { fur: '#D2A440', furD: '#AC8228', furL: '#E6C060', belly: '#F6E4A8', mask: '#F8EAB8', stripe: '#4A3416', eyeCol: '#4A3416' }],
  ['E4', 'epic', 'Mondschein: blaugrau, leuchtend helle Streifen', { fur: '#5E6A7A', furD: '#4A5462', furL: '#76849A', belly: '#BCC6D4', mask: '#C8D2E0', stripe: '#E4EEFA', eyeCol: '#9AD8F0' }],
  ['E5', 'epic', 'Glut: dunkel, glutrote Streifen', { fur: '#2E2624', furD: '#201A18', furL: '#423634', belly: '#5A3A30', mask: '#6A463A', stripe: '#F06A3A', eyeCol: '#F0A040' }],
];
const CW = 380, CH = 300, COLS = 5, W = CW * COLS, H = CH * 2;
const T = (x, y, t, s = 13, w = 'normal', col = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="${w}" fill="${col}">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/>`;
CANDS.forEach(([id, tier, label, look], i) => {
  const x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH, col = tier === 'rare' ? '#4F8FD6' : '#9A6FD0';
  M.setLook(look);
  body += `<rect x="${x0 + 4}" y="${y0 + 4}" width="${CW - 8}" height="${CH - 8}" rx="10" fill="#FBF3E2" stroke="${col}" stroke-width="3"/>`
    + T(x0 + 16, y0 + 30, id, 20, 'bold', col) + T(x0 + 56, y0 + 29, label, 12)
    + `<g transform="translate(${x0 + 190} ${y0 + 172}) scale(1.85)">${M.POSES.stand()}</g>`
    + `<g transform="translate(${x0 + 190} ${y0 + 280}) scale(1.3)">${M.POSES.gape()}</g>`;
});
M.setLook();
const out = path.join(__dirname, 'thylacine-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
