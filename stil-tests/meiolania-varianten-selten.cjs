// Hornschildkröte, seltene (blau) und epische (lila) Kandidaten auf Entwurf C (Andre, 19. Dezember 2026).
// Je Kandidat stehend und im Alarm. node meiolania-varianten-selten.cjs → .svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./meiolania.cjs');

const DARK = { skin: '#7E7A6C', skinL: '#948F80', skinD: '#625E52' };
const CANDS = [
  ['S1', 'rare', 'Dunkle Hornschildkröte: fast schwarzbrauner Panzer', { c: { shell: '#5A4A36', shellL: '#6C5A42', shellD: '#44382A', core: '#7A6648', seam: '#2E2418', rim: '#4E4030', ...DARK } }],
  ['S2', 'rare', 'Rotpanzer: rostrot wie Sandstein, ockerne Kerne', { c: { shell: '#94533A', shellL: '#AE6B4A', shellD: '#73402A', core: '#D49A5A', seam: '#5A3020', rim: '#7E4630' } }],
  ['S3', 'rare', 'Langhorn: oliv, lange ausladende Hörner', { v: { horn: 'long' }, c: { shell: '#7A6A48', shellL: '#8E7D58', shellD: '#5E5136', core: '#96855E', seam: '#4A3F2A', rim: '#665838' } }],
  ['S4', 'rare', 'Strahlen-Panzer: dunkel mit hellen Ringen', { c: { shell: '#4E4236', shellL: '#5E5042', shellD: '#3C322A', core: '#E8CE7A', seam: '#2A221A', rim: '#463A2E' } }],
  ['S5', 'rare', 'Höcker-Schildkröte: grau, Höcker auf den Platten', { v: { knobs: true, rings: false }, c: { shell: '#8A8676', shellL: '#9E9A88', shellD: '#6E6A5C', core: '#A8A490', seam: '#4E4A40', rim: '#7A7668' } }],
  ['E1', 'epic', 'Albino: cremeweiß, rosa Haut, rote Augen', { c: { shell: '#EEE6D6', shellL: '#FAF4E8', shellD: '#D8CCB6', core: '#FFFFFF', seam: '#C8B8A0', rim: '#E2D6C0', skin: '#F0D2C8', skinL: '#FAE2DA', skinD: '#DCB4A8', horn: '#FFFFFF', hornD: '#E8DCCC', eye: '#E87A8A', claw: '#FFFFFF' } }],
  ['E2', 'epic', 'Opal: perlweiß, türkis und lila schimmernde Kerne', { c: { shell: '#CFDCE0', shellL: '#E6F0F2', shellD: '#AEBEC6', core: '#7FC8C8', seam: '#8E9EAA', rim: '#BCCAD0', skin: '#A8AEB4', skinL: '#C0C6CC', skinD: '#8A9096', horn: '#E8DEF6', hornD: '#C2B0E0', eye: '#9A6FD0' } }],
  ['E3', 'epic', 'Nacht-Panzer: tiefblau-schwarz, goldene Sternkerne', { c: { shell: '#232A3A', shellL: '#2E3648', shellD: '#1A2030', core: '#F2C230', seam: '#10141E', rim: '#1E2432', skin: '#55596A', skinL: '#686C7E', skinD: '#3E4252', eye: '#F2C230' } }],
  ['E4', 'epic', 'Uralt-Riesin: 1,2-mal so groß, Höcker, dicke Hörner, große Keule', { size: 1.2, v: { horn: 'swept', knobs: true, club: 1.3 }, c: { shell: '#7E7A68', shellL: '#928E7A', shellD: '#646050', core: '#A49E86', seam: '#46423A', rim: '#6E6A5A', ...DARK } }],
  ['E5', 'epic', 'Glut-Panzer: schwarz, glutrote Kerne und Keule', { c: { shell: '#2A2220', shellL: '#382E2A', shellD: '#1E1816', core: '#F06A3A', seam: '#120E0C', rim: '#241C1A', skin: '#5A4E48', skinL: '#6E605A', skinD: '#443A36', horn: '#F09A5A', hornD: '#C2502E', eye: '#F0A040' } }],
];
const CW = 380, CH = 300, COLS = 5, W = CW * COLS, H = CH * 2;
const T = (x, y, t, s = 13, w = 'normal', col = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="${w}" fill="${col}">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/>`;
CANDS.forEach(([id, tier, label, look], i) => {
  const x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH, col = tier === 'rare' ? '#4F8FD6' : '#9A6FD0', sz = look.size || 1;
  M.setLook(look);
  body += `<rect x="${x0 + 4}" y="${y0 + 4}" width="${CW - 8}" height="${CH - 8}" rx="10" fill="#FBF3E2" stroke="${col}" stroke-width="3"/>`
    + T(x0 + 16, y0 + 30, id, 20, 'bold', col) + T(x0 + 56, y0 + 29, label, 11)
    + `<g transform="translate(${x0 + 195} ${y0 + 160}) scale(${2.6 * sz})">${M.POSES.stand()}</g>`
    + `<g transform="translate(${x0 + 195} ${y0 + 272}) scale(${1.6 * sz})">${M.POSES.alarm()}</g>`;
});
M.setLook();
const out = path.join(__dirname, 'meiolania-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
