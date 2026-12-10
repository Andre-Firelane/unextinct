// Wollhaarmammut: 4 Entwürfe (Standbilder): stehend groß, im Schritt, trompetend, Mutter mit Jungem; dazu in Spielgröße
// neben Ivy (Winter) und dem Zwergflusspferd. node mammoth-varianten.cjs [A,C] → mammoth-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const H = require('./hippo.cjs');
const M = require('./mammoth.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(M.VARIANTS);
const PW = 900, PH = 520, BIG = 1.55;
let body = '';
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
ids.forEach((id, i) => {
  M.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 120}" width="${PW}" height="120" fill="#D8C27B"/>
    <path d="M0 ${PH - 120} L${PW} ${PH - 120} L${PW} ${PH - 100} Q${PW * 0.6} ${PH - 90} ${PW * 0.35} ${PH - 108} Q${PW * 0.15} ${PH - 116} 0 ${PH - 104} Z" fill="#F3F5F3"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${M.VARIANTS[id].label}</text>
    <g transform="translate(250 ${PH - 130}) scale(${BIG})">${M.pose({})}</g>
    <g transform="translate(520 ${PH - 150}) scale(0.85)">${M.pose({ step: 0.9, head: { rot: -3 } })}</g>
    <g transform="translate(520 ${PH - 290}) scale(0.85)">${M.pose({ head: { trunk: 1, mouth: 1, rot: -10, eye: 'closed' } })}</g>
    <g transform="translate(770 ${PH - 150}) scale(0.85)">${M.pose({})}</g>
    <g transform="translate(700 ${PH - 140}) scale(0.85)">${M.pose({ calf: true, head: { eye: 'happy' } })}</g>
    <g transform="translate(520 ${PH - 20}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(590 ${PH - 20}) scale(0.8)">${H.pose({})}</g>
    <g transform="translate(780 ${PH - 20}) scale(0.8)">${M.pose({})}</g>
    <text x="500" y="${PH - 4}" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße: Ivy, Flusspferd, Mammut</text>
  </g>`;
});
girl.WINTER.look = null;
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `mammoth-varianten-${ids.join('-')}.svg` : 'mammoth-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
