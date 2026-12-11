// Labradorente: 4 Entwürfe (Standbilder): stehend groß, schwimmend, abtauchend, auffliegend; dazu in Spielgröße neben Ivy (Winter),
// Riesenalk und Riesenhirsch. node ente-varianten.cjs [A,C] → ente-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const A = require('./auk.cjs');
const E = require('./duck.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(E.VARIANTS);
const PW = 900, PH = 560, BIG = 3.4;
// Eisfläche mit Loch: ovales dunkles Wasser im hellblauen Eis
const hole = (x, y, w) => `<ellipse cx="${x}" cy="${y + 8}" rx="${w + 14}" ry="22" fill="#DCEBF2"/><ellipse cx="${x}" cy="${y + 8}" rx="${w}" ry="15" fill="#3F7F99"/>` +
  `<path d="M${x - w * 0.5} ${y + 14} l${w * 0.3} 0 M${x + w * 0.15} ${y + 18} l${w * 0.3} 0" stroke="#9FD0E0" stroke-width="1.6" stroke-linecap="round"/>`;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;

let body = '';
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
ids.forEach((id, i) => {
  E.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 120}" width="${PW}" height="120" fill="#8E9A6A"/>
    <path d="M0 ${PH - 120} L${PW} ${PH - 120} L${PW} ${PH - 108} Q${PW * 0.6} ${PH - 100} ${PW * 0.35} ${PH - 112} Q${PW * 0.15} ${PH - 118} 0 ${PH - 110} Z" fill="#A8B47E"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, E.VARIANTS[id].label, 15)}
    <g transform="translate(210 ${PH - 150}) scale(${BIG})">${E.pose({})}</g>
    ${T(480, 72, 'schwimmt im Eisloch')}${hole(560, 176, 70)}
    <g transform="translate(560 182) scale(2)">${E.inWater(E.pose({ swim: true }), 22)}</g>
    ${T(700, 72, 'taucht ab')}${hole(780, 176, 55)}
    <g transform="translate(780 182) scale(2)">${E.diveDown()}</g>
    ${T(480, 250, 'fliegt schnatternd auf')}
    <g transform="translate(560 380) scale(2)">${E.pose({ fly: 1, open: 20, headDy: -2, lift: 10 })}</g>
    ${T(700, 250, 'freut sich')}
    <g transform="translate(790 380) scale(2)">${E.pose({ happy: true, headRot: 10, headDy: -2 })}</g>
    <g transform="translate(500 ${PH - 20}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(580 ${PH - 20}) scale(0.8)">${A.pose({})}</g>
    <g transform="translate(660 ${PH - 20}) scale(0.8)">${E.pose({})}</g>
    ${hole(770, PH - 30, 40)}<g transform="translate(770 ${PH - 22}) scale(0.8)">${E.inWater(E.pose({ swim: true }), 22)}</g>
    ${T(470, PH - 4, 'Spielgröße: Ivy, Riesenalk, Ente, Ente im Eisloch')}
  </g>`;
});
girl.WINTER.look = null;
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `ente-varianten-${ids.join('-')}.svg` : 'ente-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
