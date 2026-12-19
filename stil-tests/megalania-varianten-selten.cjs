// Riesenwaran, seltene (blau) und epische (lila) Kandidaten auf Entwurf D (Andre, 19. Dezember 2026: Muster von A und B
// eignen sich für seltene). Je Kandidat stehend und im Alarm. node megalania-varianten-selten.cjs → .svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./megalania.cjs');

const CANDS = [
  ['S1', 'rare', 'Tupfen-Waran (Muster A)', { pat: 'spots', c: { back: '#5E5548', backL: '#72685A', flank: '#4A4238', belly: '#C9BC94', pat: '#D8C070', legD: '#3E372E', throat: '#D8C88E', tongue: '#5A7FB8' } }],
  ['S2', 'rare', 'Felsen-Waran (Muster B)', { pat: 'rosettes', c: { back: '#8A4E32', backL: '#A2623F', flank: '#6E3C24', belly: '#E6CDA0', pat: '#EAD3A6', legD: '#55301C', throat: '#E8D4AA', tongue: '#D8607A' } }],
  ['S3', 'rare', 'Sand-Waran: hell, braune Bänder', { pat: 'bands', c: { back: '#C9AE7E', backL: '#DCC294', flank: '#A88E60', belly: '#F2E4C4', pat: '#7A5A36', legD: '#7A5A36', throat: '#F0E0BC' } }],
  ['S4', 'rare', 'Gitter-Waran: fast schwarz, helle Ringe', { pat: 'rosettes', c: { back: '#2E2C28', backL: '#3E3A34', flank: '#22201C', belly: '#B8AE92', pat: '#E8DCB0', legD: '#1C1A16', throat: '#C8BC98' } }],
  ['S5', 'rare', 'Gelbkehl-Waran: grau, leuchtend gelbe Kehle', { c: { throat: '#F2C230', eye: '#F2C230', tongue: '#F2C230' } }],
  ['E1', 'epic', 'Albino-Waran', { pat: 'mottle', c: { back: '#EEE8DE', backL: '#FFFFFF', flank: '#DCD2C4', belly: '#FFFFFF', pat: '#E6C8C2', legD: '#D4C8B8', eye: '#E87A8A', throat: '#F4E4E0', tongue: '#E87A8A' } }],
  ['E2', 'epic', 'Gold-Waran: golden, schwarze Tupfen', { pat: 'spots', c: { back: '#C89A2E', backL: '#E0B848', flank: '#A67C20', belly: '#F4DC90', pat: '#2C2416', legD: '#6E5214', eye: '#2C2416', throat: '#F4DC90', tongue: '#2C2416' } }],
  ['E3', 'epic', 'Glut-Waran: schwarz, glutrote Ringe', { pat: 'rosettes', c: { back: '#26201E', backL: '#342C28', flank: '#1C1614', belly: '#5A3A30', pat: '#F06A3A', legD: '#140E0C', eye: '#F0A040', throat: '#C2502E', tongue: '#F06A3A' } }],
  ['E4', 'epic', 'Opal-Waran: perlweiß, türkis-lila Flecken', { pat: 'mottle', c: { back: '#DCE4E6', backL: '#F0F6F6', flank: '#BCCAD0', belly: '#F4F8F8', pat: '#7FC8C8', legD: '#8E9EAA', eye: '#9A6FD0', throat: '#C8B4E8', tongue: '#9A6FD0' } }],
  ['E5', 'epic', 'Schatten-Waran: tiefschwarz, blaue Zunge, goldene Augen', { pat: 'mottle', c: { back: '#1E2024', backL: '#2A2C32', flank: '#16181C', belly: '#3A3E46', pat: '#2E323A', legD: '#101216', eye: '#F2C230', throat: '#2A2E36', tongue: '#4F8FD6' } }],
];
const CW = 380, CH = 300, COLS = 5, W = CW * COLS, H = CH * 2;
const T = (x, y, t, s = 13, w = 'normal', col = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="${w}" fill="${col}">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/>`;
CANDS.forEach(([id, tier, label, look], i) => {
  const x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH, col = tier === 'rare' ? '#4F8FD6' : '#9A6FD0';
  M.setLook(look);
  body += `<rect x="${x0 + 4}" y="${y0 + 4}" width="${CW - 8}" height="${CH - 8}" rx="10" fill="#FBF3E2" stroke="${col}" stroke-width="3"/>`
    + T(x0 + 16, y0 + 30, id, 20, 'bold', col) + T(x0 + 56, y0 + 29, label, 12)
    + `<g transform="translate(${x0 + 200} ${y0 + 150}) scale(1.75)">${M.POSES.stand()}</g>`
    + `<g transform="translate(${x0 + 200} ${y0 + 270}) scale(1.3)">${M.POSES.alarm()}</g>`;
});
M.setLook();
const out = path.join(__dirname, 'megalania-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
