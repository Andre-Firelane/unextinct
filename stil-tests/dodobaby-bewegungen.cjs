// Dodo-Nachwuchs: Kontaktbogen aller Bewegungen (6 Bilder je Bewegung, Zellränder wie im Spiel), doppelt groß.
// node dodobaby-bewegungen.cjs → dodobaby-bewegungen.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./dodobaby.cjs');
const c = M.CELL, n = 6, S = 2, LW = 150;
let b = '', y = 0;
Object.keys(M.FRAMES).forEach((k, r) => {
  b += `<text x="8" y="${y + 24}" font-family="Arial" font-size="15" fill="#2C3A44">${k}</text>`;
  for (let i = 0; i < n; i++) {
    const x = LW + i * c.CW * S;
    b += `<clipPath id="c${r}_${i}"><rect x="${x}" y="${y}" width="${c.CW * S}" height="${c.CH * S}"/></clipPath>`;
    b += `<g clip-path="url(#c${r}_${i})"><rect x="${x}" y="${y}" width="${c.CW * S}" height="${c.CH * S}" fill="#F6F1E6" stroke="#bbb"/>`;
    b += `<g transform="translate(${x + c.FX * S} ${y + c.FY * S}) scale(${S})">${M[k](i / n)}</g></g>`;
  }
  y += c.CH * S + 6;
});
const W = LW + n * c.CW * S, H = y;
const out = path.join(__dirname, 'dodobaby-bewegungen.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEFS}${M.DEFS}</defs><rect width="100%" height="100%" fill="#E8E2D4"/>${b}</svg>`);
console.log(out);
// PNG in voller Größe
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const br = await pw.chromium.launch(); const pg = await br.newPage({ viewport: { width: W, height: H } });
  await pg.goto('file:///' + out.split(path.sep).join('/')); await pg.screenshot({ path: out.replace('.svg', '.png') }); await br.close();
  console.log(out.replace('.svg', '.png'));
})();
