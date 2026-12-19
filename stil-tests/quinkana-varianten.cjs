// Landkrokodil (Quinkana): 4 Entwürfe (Standbilder): stehend groß, laufen, im Wasser, sonnt sich satt mit offenem Maul;
// dazu in Spielgröße neben Ivy und dem Riesenkänguru. Andre wählt.
// node quinkana-varianten.cjs [A,C] → quinkana-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const Q = require('./quinkana.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(Q.VARIANTS);
const PW = 900, PH = 600, BIG = 2.6, GY = PH - 110;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
K.VARIANT.id = 'A';
let body = '';
ids.forEach((id, i) => {
  Q.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, P = Q.POSES;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, Q.VARIANTS[id].label, 14)}
    <g transform="translate(190 250) scale(${BIG})">${P.stand()}</g>
    ${T(560, 90, 'läuft (hoch aufgerichtet)')}<g transform="translate(700 175) scale(1.5)">${P.walk()}</g>
    ${T(560, 225, 'im Wasser: nur Augen und Rücken')}<g transform="translate(700 300) scale(1.5)">${P.water(id)}</g>
    ${T(560, 360, 'satt: sonnt sich mit offenem Maul (bereit)')}<g transform="translate(700 430) scale(1.5)">${P.bask()}</g>
    ${T(40, 330, 'Kopf groß')}<g transform="translate(260 430) scale(3.4)">${Q.pose({ gape: 0 })}</g>
    <g transform="translate(120 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(270 ${PH - 24}) scale(${0.8 * Q.SIZE})">${P.stand()}</g>
    <g transform="translate(430 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
    ${T(110, PH - 4, 'Spielgröße: Ivy, Landkrokodil, Riesenkänguru')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `quinkana-varianten-${ids.join('-')}.svg` : 'quinkana-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
