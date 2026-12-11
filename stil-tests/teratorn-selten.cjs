// Teratorn: Kandidaten für seltene (blau) und epische (lila) Varianten, stehend und im Alarm, dazu der normale (A). → teratorn-selten.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const H = require('./teratorn.cjs');
const ids = Object.keys(H.RARE), CW = 600, CH = 340;
const T = (x, y, t, s = 13, c = '#2C3A44', b) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="${c}"${b ? ' font-weight="bold"' : ''}>${t}</text>`;
let body = '';
const cell = (i, title, col, look) => {
  const x0 = (i % 3) * CW, y0 = Math.floor(i / 3) * CH;
  H.setLook(look);
  const out = `<g transform="translate(${x0} ${y0})"><rect width="${CW}" height="${CH}" fill="#E4EBEE"/><rect y="${CH - 50}" width="${CW}" height="50" fill="#CFC8A8"/>
    <rect width="${CW}" height="${CH}" fill="none" stroke="#2C3A44" stroke-width="1.5"/>${T(14, 26, title, 15, col, true)}
    <g transform="translate(170 ${CH - 34}) scale(2.2)">${H.pose({})}</g>
    <g transform="translate(440 ${CH - 34}) scale(1.3)">${H.pose({ spread: 1, open: 22, eye: 'angry' })}</g></g>`;
  H.setLook({});
  return out;
};
body += cell(0, 'A normal', '#3E8E4E', {});
ids.forEach((id, i) => { const r = H.RARE[id]; body += cell(i + 1, `${id} ${r.name.de}`, r.tier === 'epic' ? '#7A3FB0' : '#2A6FC0', r.look); });
const n = ids.length + 1, W = 3 * CW, Hh = Math.ceil(n / 3) * CH, out = path.join(__dirname, 'teratorn-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
