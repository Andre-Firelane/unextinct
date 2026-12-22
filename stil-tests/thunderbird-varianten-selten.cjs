// Donnervogel, seltene (blau) und epische (lila) Kandidaten auf Aussehen A2 (Andre, 22. Dezember 2026).
// Je Kandidat stehend und im Alarm. node thunderbird-varianten-selten.cjs → .svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./thunderbird.cjs');

const CANDS = [
  ['S1', 'rare', 'Weißhals: cremeweißer Hals und Kopf, dunkler Rumpf', { c: { neck: '#EFE8D8', neckD: '#D4CCBA', head: '#EFE8D8', body: '#4E4036', bodyD: '#3A3028', bodyL: '#66564A' } }],
  ['S2', 'rare', 'Goldschnabel: orangegoldener Schnabel und Beine', { c: { beak: '#F2B030', beakD: '#C8801E', leg: '#D89A3A', legD: '#B07A2A' } }],
  ['S3', 'rare', 'Rotkehle: roter Kehlsack, immer sichtbar', { v: { sacAlways: 0.45 }, c: { sac: '#D8504A' } }],
  ['S4', 'rare', 'Sandvogel: blasses Sandgefieder, heller Schnabel', { c: { body: '#C4A47A', bodyD: '#A8885E', bodyL: '#D8BC94', neck: '#D8D0C0', neckD: '#BDB4A2', head: '#D8D0C0', beak: '#EDE2C8', beakD: '#C2B494' } }],
  ['S5', 'rare', 'Zottelvogel: lange Fransen bis zum Knie, Halskrause', { v: { shag: 22, ruff: true } }],
  ['E1', 'epic', 'Gewittervogel: schiefergrau, weißer Streifen, Schopf, gelber Schnabel', { v: { crest: true }, c: { body: '#3E4654', bodyD: '#2C3340', bodyL: '#56607A', neck: '#4E5868', neckD: '#3A4250', head: '#4E5868', stripe: '#F2EEE4', beak: '#F2C230', beakD: '#C8901E', leg: '#5E6066', legD: '#46484E' } }],
  ['E2', 'epic', 'Geistervogel: schneeweiß, rosa Schnabel und Beine, rote Augen', { c: { body: '#F2EEE6', bodyD: '#D8D2C6', bodyL: '#FFFFFF', neck: '#FAF8F2', neckD: '#E0DACE', head: '#FAF8F2', beak: '#F0B8B0', beakD: '#D8948C', leg: '#E8B0A8', legD: '#C89088', eye: '#C23A32' } }],
  ['E3', 'epic', 'Nachtvogel: blauschwarz, goldener Schnabel und goldene Augen', { c: { body: '#232A3A', bodyD: '#171C28', bodyL: '#2E3648', neck: '#2E3648', neckD: '#232A3A', head: '#2E3648', beak: '#F2C230', beakD: '#C8901E', leg: '#3A4252', legD: '#2A303C', eye: '#F2C230' } }],
  ['E4', 'epic', 'Donnerriese: größer, gewaltiger Schnabel (wie Dromornis)', { size: 1.25, v: { bL: 27, bH: 20, hook: 5, hr: 9.5, neckW: [21, 12] } }],
  ['E5', 'epic', 'Feuervogel: rostrot, oranger Hals, schwarze Gesichtsmaske', { v: { mask: true }, c: { body: '#A0563A', bodyD: '#7E402A', bodyL: '#BC6E4A', neck: '#E0863A', neckD: '#B86A2A', head: '#2E2624', beak: '#EDE2C8', beakD: '#C2B494', eye: '#1A1D21' } }],
];
const CW = 380, CH = 300, COLS = 5, W = CW * COLS, H = CH * 2;
const T = (x, y, t, s = 13, w = 'normal', col = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="${w}" fill="${col}">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/>`;
CANDS.forEach(([id, tier, label, look], i) => {
  const sz = look.size || 1;
  const x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH, col = tier === 'rare' ? '#4F8FD6' : '#9A6FD0';
  M.setLook(look);
  body += `<rect x="${x0 + 4}" y="${y0 + 4}" width="${CW - 8}" height="${CH - 8}" rx="10" fill="#FBF3E2" stroke="${col}" stroke-width="3"/>`
    + T(x0 + 16, y0 + 30, id, 20, 'bold', col) + T(x0 + 56, y0 + 29, label, 11)
    + `<g transform="translate(${x0 + 120} ${y0 + 270}) scale(${1.45 * sz})">${M.POSES.stand()}</g>`
    + `<g transform="translate(${x0 + 290} ${y0 + 270}) scale(${1.0 * sz})">${M.POSES.alarm()}</g>`;
});
M.setLook();
const out = path.join(__dirname, 'thunderbird-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
