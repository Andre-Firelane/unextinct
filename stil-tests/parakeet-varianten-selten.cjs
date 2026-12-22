// Paradiessittich, seltene (blau) und epische (lila) Kandidaten auf Entwurf A naturnah (Andre, 21. Dezember 2026).
// Je Kandidat stehend und fliegend. node parakeet-varianten-selten.cjs → .svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./parakeet.cjs');

const CANDS = [
  ['S1', 'rare', 'Goldbrust: gelbes Gesicht und gelbe Brust', { face: '#E8C23A', faceL: '#F4D86A' }],
  ['S2', 'rare', 'Blaugesicht: tiefblaues Gesicht und Brust', { face: '#3E78C4', faceL: '#6A98D8' }],
  ['S3', 'rare', 'Rotkappe: rote Kappe statt schwarzer', { cap: '#C23A32', front: '#E8C23A' }],
  ['S4', 'rare', 'Sandsittich: blasser Rücken, cremefarbene Brust', { face: '#E6DCC0', faceL: '#F4ECD8', back: '#C4A47A', backL: '#D8BC94', wing: '#B08E64', wingD: '#8E6E48', cap: '#7A5E44' }],
  ['S5', 'rare', 'Langschwanz: sehr langer Schwanz mit weißer Spitze', { tailL_: 2.2, tipBand: true, tailL: '#F4F0E6' }],
  ['E1', 'epic', 'Lutino: gelb-weißes Gefieder, rote Flecken bleiben, rote Augen', { face: '#F6EAA0', faceL: '#FFF6C8', back: '#F2E6B8', backL: '#FFF4D4', wing: '#ECDCA0', wingD: '#D6C484', cap: '#F2E6B8', rump: '#F6EAA0', tail: '#ECDCA0', tailL: '#FFFFFF', ring: '#E87A8A' }],
  ['E2', 'epic', 'Opal: perlgrauer Rücken, lila schimmernde Flügel, türkise Brust', { back: '#A8AEB8', backL: '#C0C6CE', wing: '#9A7FD0', wingD: '#7A5EB0', cap: '#6E6680', tail: '#9A7FD0', rump: '#CFE8EC' }],
  ['E3', 'epic', 'Nachtsittich: tiefblau, goldene Schulter und goldener Bauch', { face: '#2E4A78', faceL: '#4A6698', back: '#232A3A', backL: '#2E3648', wing: '#1E2434', wingD: '#141824', cap: '#141824', front: '#F2C230', patch: '#F2C230', belly: '#F2C230', rump: '#3E5A98', tail: '#2E3648', tailL: '#F2C230' }],
  ['E4', 'epic', 'Regenbogen: grüner Rücken, gelbes Gesicht, orange Bauch, blauer Schwanz', { face: '#F2C230', faceL: '#F8DA6A', back: '#4CA85A', backL: '#6CC27A', wing: '#3E9A4E', wingD: '#2E7A3C', cap: '#7A3EB0', front: '#E8503A', belly: '#F0862E', patch: '#E8503A', rump: '#3EA8D8', tail: '#3E66C4', tailL: '#9ACCF0' }],
  ['E5', 'epic', 'Glutsittich: schwarz, glutrote Brust, Stirn und Schulter', { face: '#E8502E', faceL: '#F4864A', back: '#2A2220', backL: '#382E2A', wing: '#1E1816', wingD: '#141010', cap: '#141010', front: '#F6B030', patch: '#F06A3A', belly: '#F6B030', rump: '#F06A3A', tail: '#2A2220', tailL: '#F06A3A' }],
];
const CW = 380, CH = 300, COLS = 5, W = CW * COLS, H = CH * 2;
const T = (x, y, t, s = 13, w = 'normal', col = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="${w}" fill="${col}">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/>`;
CANDS.forEach(([id, tier, label, look], i) => {
  const x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH, col = tier === 'rare' ? '#4F8FD6' : '#9A6FD0';
  M.setLook(look);
  body += `<rect x="${x0 + 4}" y="${y0 + 4}" width="${CW - 8}" height="${CH - 8}" rx="10" fill="#FBF3E2" stroke="${col}" stroke-width="3"/>`
    + T(x0 + 16, y0 + 30, id, 20, 'bold', col) + T(x0 + 56, y0 + 29, label, 11)
    + `<g transform="translate(${x0 + 130} ${y0 + 220}) scale(5)">${M.POSES.stand()}</g>`
    + `<g transform="translate(${x0 + 290} ${y0 + 250}) scale(2.6)">${M.POSES.fly()}</g>`;
});
M.setLook();
const out = path.join(__dirname, 'parakeet-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
