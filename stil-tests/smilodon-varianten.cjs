// Säbelzahnkatze: 4 Entwürfe (Standbilder): stehend groß, pirscht, faucht, döst auf dem Findling; dazu in Spielgröße neben
// Ivy, Dodo, Riesenhirsch, Wollnashorn und Mammut. node smilodon-varianten.cjs [A,C] → smilodon-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const Dd = require('./dodo.cjs');
const R = require('./rhino.cjs');
const M = require('./mammoth.cjs');
const Hd = require('./deer.cjs');
const S = require('./smilodon.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(S.VARIANTS);
const PW = 900, PH = 600, BIG = 2.4;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
// Findling (Dösfelsen), Oberkante bei y = -38
const rock = `<path d="M-64 0 L-60 -26 L-40 -40 L30 -42 L58 -28 L64 0 Z" fill="#7C7A74"/><path d="M-60 -26 L-40 -40 L30 -42 L58 -28 L20 -32 L-30 -30 Z" fill="#9A978F"/><path d="M64 0 L58 -28 L20 -32 L24 0 Z" fill="#6A6862"/><path d="M-40 -40 L30 -42 L22 -36 L-34 -35 Z" fill="#F3F5F3"/>`;

let body = '';
ids.forEach((id, i) => {
  S.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#CFC8A8"/>
    <path d="M0 ${PH - 110} L${PW} ${PH - 110} L${PW} ${PH - 98} Q${PW * 0.6} ${PH - 92} ${PW * 0.35} ${PH - 104} Q${PW * 0.15} ${PH - 108} 0 ${PH - 100} Z" fill="#F3F5F3"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, S.VARIANTS[id].label, 14)}
    <g transform="translate(250 ${PH - 150}) scale(${BIG})">${S.pose({})}</g>
    ${T(520, 70, 'pirscht')}
    <g transform="translate(600 190) scale(1.2)">${S.stalk0()}</g>
    ${T(730, 70, 'faucht')}
    <g transform="translate(800 190) scale(1.2)">${S.hiss0()}</g>
    ${T(520, 250, 'döst auf dem Findling')}
    <g transform="translate(650 400) scale(1.2)">${rock}<g transform="translate(0 -36)">${S.doze0()}</g></g>
    <g transform="translate(400 ${PH - 16}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(440 ${PH - 16}) scale(0.8)">${Dd.idle(0)}</g>
    <g transform="translate(520 ${PH - 16}) scale(0.8)">${S.pose({})}</g>
    <g transform="translate(630 ${PH - 16}) scale(0.8)">${Hd.pose({})}</g>
    <g transform="translate(750 ${PH - 16}) scale(0.8)">${R.pose({})}</g>
    <g transform="translate(860 ${PH - 16}) scale(0.5)">${M.pose({})}</g>
    ${T(360, PH - 2, 'Spielgröße: Ivy, Dodo, Säbelzahnkatze, Riesenhirsch, Wollnashorn, Mammut (kleiner gezeigt)')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `smilodon-varianten-${ids.join('-')}.svg` : 'smilodon-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
