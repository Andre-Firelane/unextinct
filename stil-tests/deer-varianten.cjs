// Riesenhirsch: 4 Entwürfe (Standbilder): stehend groß, läuft, grast, röhrt; dazu in Spielgröße neben Ivy, Dodo,
// Wollnashorn und Mammut. node deer-varianten.cjs [A,C] → deer-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const Dd = require('./dodo.cjs');
const R = require('./rhino.cjs');
const M = require('./mammoth.cjs');
const H = require('./deer.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(H.VARIANTS);
const PW = 900, PH = 600, BIG = 2.2;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;

let body = '';
ids.forEach((id, i) => {
  H.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#CFC8A8"/>
    <path d="M0 ${PH - 110} L${PW} ${PH - 110} L${PW} ${PH - 98} Q${PW * 0.6} ${PH - 92} ${PW * 0.35} ${PH - 104} Q${PW * 0.15} ${PH - 108} 0 ${PH - 100} Z" fill="#F3F5F3"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, H.VARIANTS[id].label, 14)}
    <g transform="translate(250 ${PH - 130}) scale(${BIG})">${H.pose({})}</g>
    ${T(520, 70, 'läuft')}
    <g transform="translate(570 250) scale(0.95)">${H.walk(0.25)}</g>
    ${T(730, 70, 'röhrt')}
    <g transform="translate(790 250) scale(0.95)">${H.bellow()}</g>
    ${T(520, 290, 'grast')}
    <g transform="translate(600 420) scale(0.95)">${H.graze()}</g>
    <g transform="translate(400 ${PH - 16}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(440 ${PH - 16}) scale(0.8)">${Dd.idle(0)}</g>
    <g transform="translate(540 ${PH - 16}) scale(0.8)">${H.pose({})}</g>
    <g transform="translate(680 ${PH - 16}) scale(0.8)">${R.pose({})}</g>
    <g transform="translate(830 ${PH - 16}) scale(0.55)">${M.pose({})}</g>
    ${T(380, PH - 2, 'Spielgröße: Ivy, Dodo, Riesenhirsch, Wollnashorn, Mammut (kleiner gezeigt)')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `deer-varianten-${ids.join('-')}.svg` : 'deer-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
