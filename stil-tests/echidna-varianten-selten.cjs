// Ameisenigel, seltene (blau) und epische (lila) Kandidaten auf Entwurf D Stachelkugel (Andre, 21. Dezember 2026).
// Je Kandidat stehend und mit aufgestellten Stacheln (Alarm). node echidna-varianten-selten.cjs → .svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./echidna.cjs');

const CANDS = [
  ['S1', 'rare', 'Goldstachel: braunes Fell, goldgelbe Stacheln', { c: { fur: '#6E4A2E', furD: '#54381F', furL: '#8A5E3C', spine: '#F2C860', spineD: '#5A3A1A', snout: '#3A2A20', snoutL: '#5A4434', foot: '#4A3424' } }],
  ['S2', 'rare', 'Rotfell: rostrotes Fell, sandfarbene Stacheln', { c: { fur: '#94543A', furD: '#73402A', furL: '#AE6B4A', spine: '#EED8A8', spineD: '#5A3020', snout: '#4A3028', snoutL: '#6E4A3A', foot: '#5A3426' } }],
  ['S3', 'rare', 'Ringelstachel: Stacheln mit dunklem Ring', { v: { bands: true } }],
  ['S4', 'rare', 'Schwarzstachel: dunkle Stacheln, helle Spitzen, hellgraues Fell', { c: { fur: '#9A948C', furD: '#7E7870', furL: '#B2ACA4', spine: '#2E2A28', spineD: '#F4F0E6' } }],
  ['S5', 'rare', 'Wuschel: dichtes langes Fell, kürzere Stacheln', { v: { sp: 6, dens: 1.1, fluff: true }, c: { fur: '#A08868', furD: '#826C50', furL: '#BCA484', spine: '#F6EEDC', spineD: '#6E5A44' } }],
  ['E1', 'epic', 'Albino: weißes Fell und Stacheln, rosa Schnauze, rote Augen', { c: { fur: '#F2ECE4', furD: '#DCD2C6', furL: '#FFFFFF', spine: '#FFFFFF', spineD: '#E8C8C8', snout: '#E8A8A8', snoutL: '#F4C8C8', foot: '#F0D2C8', claw: '#FFFFFF', eye: '#E87A8A' } }],
  ['E2', 'epic', 'Opal: perlgraues Fell, türkis-lila schimmernde Stacheln', { c: { fur: '#A8AEB4', furD: '#8A9096', furL: '#C0C6CC', spine: '#CFE8EC', spineD: '#9A6FD0', snout: '#6E7480', snoutL: '#8A909C', foot: '#7E8490', eye: '#9A6FD0' } }],
  ['E3', 'epic', 'Nachtigel: tiefblaues Fell, Stacheln mit goldenen Spitzen', { c: { fur: '#2E3648', furD: '#232A3A', furL: '#3E4860', spine: '#3A4458', spineD: '#F2C230', snout: '#1A2030', snoutL: '#2E3648', foot: '#232A3A', eye: '#F2C230' } }],
  ['E4', 'epic', 'Riesenigel: 1,2-mal so groß, sehr lange Stacheln', { size: 1.2, v: { sp: 10, dens: 1.5 }, c: { fur: '#4E4A46', furD: '#3A3734', furL: '#66615C' } }],
  ['E5', 'epic', 'Glutigel: schwarzes Fell, glutrote Stachelspitzen', { c: { fur: '#2A2220', furD: '#1E1816', furL: '#382E2A', spine: '#3A2E2A', spineD: '#F06A3A', snout: '#1E1816', snoutL: '#382E2A', foot: '#241C1A', eye: '#F0A040' } }],
];
const CW = 380, CH = 300, COLS = 5, W = CW * COLS, H = CH * 2;
const T = (x, y, t, s = 13, w = 'normal', col = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="${w}" fill="${col}">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/>`;
CANDS.forEach(([id, tier, label, look], i) => {
  const x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH, col = tier === 'rare' ? '#4F8FD6' : '#9A6FD0', sz = look.size || 1;
  M.setLook(look);
  body += `<rect x="${x0 + 4}" y="${y0 + 4}" width="${CW - 8}" height="${CH - 8}" rx="10" fill="#FBF3E2" stroke="${col}" stroke-width="3"/>`
    + T(x0 + 16, y0 + 30, id, 20, 'bold', col) + T(x0 + 56, y0 + 29, label, 11)
    + `<g transform="translate(${x0 + 120} ${y0 + 200}) scale(${3.6 * sz})">${M.POSES.stand()}</g>`
    + `<g transform="translate(${x0 + 300} ${y0 + 270}) scale(${2.2 * sz})">${M.POSES.alarm()}</g>`;
});
M.setLook();
const out = path.join(__dirname, 'echidna-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
