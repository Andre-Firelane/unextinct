// Riesenhirsch Körper A, 4 Geweih-Entwürfe A1–A4: Kopf groß, stehend, grast, röhrt, Spielgröße. → deer-geweih.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const R = require('./rhino.cjs');
const H = require('./deer.cjs');
const ids = process.argv[2] ? process.argv[2].split(',') : ['A1', 'A2', 'A3', 'A4'], PW = 900, PH = 600;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
let body = '';
ids.forEach((id, i) => {
  H.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#CFC8A8"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    ${T(18, 34, H.VARIANTS[id].label, 14)}
    <g transform="translate(200 230) scale(4.2)">${H.head({})}</g>
    <g transform="translate(560 270) scale(1.25)">${H.pose({})}</g>
    ${T(730, 70, 'läuft')}<g transform="translate(790 250) scale(0.85)">${H.walk(0.25)}</g>
    ${T(730, 300, 'grast')}<g transform="translate(800 440) scale(0.85)">${H.graze()}</g>
    ${T(390, 330, 'röhrt')}<g transform="translate(470 470) scale(0.85)">${H.bellow()}</g>
    <g transform="translate(560 ${PH - 16}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(660 ${PH - 16}) scale(0.8)">${H.pose({})}</g>
    <g transform="translate(800 ${PH - 16}) scale(0.8)">${R.pose({})}</g>
    ${T(560, PH - 2, 'Spielgröße: Ivy, Riesenhirsch, Wollnashorn')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH, out = path.join(__dirname, process.argv[2] ? `deer-geweih-${ids.join('-')}.svg` : 'deer-geweih.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
