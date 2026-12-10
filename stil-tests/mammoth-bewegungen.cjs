// Wollhaarmammut: Kontaktbogen aller Bewegungen (6 Bilder je Bewegung, Zellränder sichtbar und abgeschnitten wie im Spiel).
// node mammoth-bewegungen.cjs → mammoth-bewegungen.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./mammoth.cjs');
const kinds = ['idle', 'idleBack', 'walk', 'walkBack', 'graze', 'trumpet', 'defend', 'startle', 'joy', 'calfIdle', 'calfWalk', 'calfWalkBack', 'calfJoy'];
const n = 6, S = 1, LW = 90;
let b = '', y = 0, maxW = 0;
kinds.forEach((k, r) => {
  const c = (M.CELLS && M.CELLS[k]) || M.CELL;
  b += `<text x="6" y="${y + 20}" font-family="Arial" font-size="14" fill="#2C3A44">${k}</text>`;
  for (let i = 0; i < n; i++) {
    const x = LW + i * c.CW * S;
    b += `<clipPath id="c${r}_${i}"><rect x="${x}" y="${y}" width="${c.CW * S}" height="${c.CH * S}"/></clipPath>`;
    b += `<g clip-path="url(#c${r}_${i})"><rect x="${x}" y="${y}" width="${c.CW * S}" height="${c.CH * S}" fill="#E4EBEE" stroke="#bbb"/>`;
    b += `<g transform="translate(${x + c.FX * S} ${y + c.FY * S}) scale(${S})">${M[k](i / n)}</g></g>`;
  }
  maxW = Math.max(maxW, LW + n * c.CW * S);
  y += c.CH * S + 6;
});
const W = Math.ceil(maxW), H = Math.ceil(y);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${DEFS}</defs><rect width="100%" height="100%" fill="#F4EBD3"/>${b}</svg>`;
const out = path.join(__dirname, 'mammoth-bewegungen.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const br = await pw.chromium.launch(); const pg = await br.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await br.close();
  console.log(out.replace('.svg', '.png'));
})();
