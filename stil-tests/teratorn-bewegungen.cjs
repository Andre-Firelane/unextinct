// Teratorn: Kontaktbogen, je Bewegung 6 Bilder nebeneinander. → teratorn-bewegungen.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./teratorn.cjs');
const names = Object.keys(M.ANIMS), K = 6, S = 1.6, CW = 200, CH = 170;
let body = '';
names.forEach((k, r) => {
  const c = M.CELLS[k] || M.CELL;
  body += `<text x="6" y="${r * CH * S + 16}" font-family="Arial" font-size="14" fill="#2C3A44">${k}</text>`;
  for (let i = 0; i < K; i++) body += `<g transform="translate(${i * CW * S + CW * S / 2} ${r * CH * S + CH * S * 0.85}) scale(${S})">${M[k](i / K)}</g>`;
});
const W = K * CW * S, Hh = names.length * CH * S, out = path.join(__dirname, 'teratorn-bewegungen.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><rect width="${W}" height="${Hh}" fill="#E4EBEE"/><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
