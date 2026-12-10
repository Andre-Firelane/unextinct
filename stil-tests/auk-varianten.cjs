// Riesenalk: 4 Entwürfe (Standbilder): stehend groß, watschelnd, rufend, schwimmend; dazu in Spielgröße neben Ivy (Winter),
// Dodo und Wollnashorn. node auk-varianten.cjs [A,C] → auk-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./dodo.cjs');
const R = require('./rhino.cjs');
const A = require('./auk.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(A.VARIANTS);
const PW = 900, PH = 560, BIG = 3.2;
const water = (x, y, w) => `<path d="M${x - w} ${y} Q${x - w / 2} ${y - 3} ${x} ${y} T${x + w} ${y} L${x + w} ${y + 40} L${x - w} ${y + 40} Z" fill="#4F8FA8"/>` +
  `<path d="M${x - w * 0.7} ${y + 6} l${w * 0.3} 0 M${x + w * 0.2} ${y + 12} l${w * 0.35} 0" stroke="#BFE3EE" stroke-width="2" stroke-linecap="round"/>`;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;

let body = '';
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
ids.forEach((id, i) => {
  A.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 120}" width="${PW}" height="120" fill="#A9A59B"/>
    <path d="M0 ${PH - 120} L${PW} ${PH - 120} L${PW} ${PH - 106} Q${PW * 0.6} ${PH - 98} ${PW * 0.35} ${PH - 112} Q${PW * 0.15} ${PH - 118} 0 ${PH - 108} Z" fill="#F3F5F3"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, A.VARIANTS[id].label, 15)}
    <g transform="translate(200 ${PH - 140}) scale(${BIG})">${A.pose({})}</g>
    ${T(470, 72, 'watschelt')}
    <g transform="translate(540 230) scale(1.9)">${A.pose({ walk: 0.25, flap: 25 })}</g>
    ${T(700, 72, 'ruft')}
    <g transform="translate(780 230) scale(1.9)">${A.pose({ open: 22, headDy: -2, flap: 12 })}</g>
    ${T(470, 268, 'schwimmt')}
    <g transform="translate(640 384) scale(1.9)">${A.pose({ swim: true })}</g>${water(640, 362, 120)}
    <g transform="translate(470 ${PH - 20}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(545 ${PH - 20}) scale(0.8)">${D.idle(0)}</g>
    <g transform="translate(615 ${PH - 20}) scale(0.8)">${A.pose({})}</g>
    <g transform="translate(760 ${PH - 20}) scale(0.8)">${R.pose({})}</g>
    ${T(450, PH - 4, 'Spielgröße: Ivy, Dodo, Riesenalk, Wollnashorn')}
  </g>`;
});
girl.WINTER.look = null;
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `auk-varianten-${ids.join('-')}.svg` : 'auk-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
