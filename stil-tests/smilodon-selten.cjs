// Säbelzahnkatze: Kandidaten für seltene (blau) und epische (lila) Varianten. → smilodon-selten.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const H = require('./smilodon.cjs');
const ids = Object.keys(H.RARE), CW = 450, CH = 330;
const T = (x, y, t, s = 13, c = '#2C3A44', b) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="${c}"${b ? ' font-weight="bold"' : ''}>${t}</text>`;
let body = '';
const cell = (i, title, col, look) => {
  const x0 = (i % 4) * CW, y0 = Math.floor(i / 4) * CH;
  H.setLook(look);
  const out = `<g transform="translate(${x0} ${y0})"><rect width="${CW}" height="${CH}" fill="#E4EBEE"/><rect y="${CH - 50}" width="${CW}" height="50" fill="#CFC8A8"/>
    <rect width="${CW}" height="${CH}" fill="none" stroke="#2C3A44" stroke-width="1.5"/>${T(14, 26, title, 15, col, true)}
    <g transform="translate(210 ${CH - 34}) scale(2)">${H.pose({})}</g></g>`;
  H.setLook({});
  return out;
};
ids.forEach((id, i) => { const r = H.RARE[id]; body += cell(i, `${id} ${r.name.de}`, r.tier === 'epic' ? '#7A3FB0' : '#2A6FC0', r.look); });
const W = 4 * CW, Hh = Math.ceil(ids.length / 4) * CH, out = path.join(__dirname, 'smilodon-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
