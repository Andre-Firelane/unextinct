// Höhlenbärin (Eiszeit-Endling): 4 Entwürfe als Standbilder: steht groß mit Jungem, schläft in der Schlafkammer
// (Koloss-Pose, Junges eingerollt am Bauch), dazu Spielgröße neben Ivy, Säbelzahnkatze, Wollnashorn und Mammut.
// node bear-varianten.cjs [A,C] → bear-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const R = require('./rhino.cjs');
const M = require('./mammoth.cjs');
const S = require('./smilodon.cjs');
const Br = require('./bear.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(Br.VARIANTS);
const PW = 900, PH = 600, BIG = 2.0;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;

let body = '';
ids.forEach((id, i) => {
  Br.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4E6E8"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#B9B2A6"/>
    <path d="M530 ${PH - 300} L548 90 L884 80 L890 ${PH - 300} Z" fill="#A49C90"/>
    <path d="M548 90 L884 80 L874 100 L562 106 Z" fill="#8E867A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(30 + id.length * 18, 34, Br.VARIANTS[id].label, 14)}
    <g transform="translate(250 ${PH - 150}) scale(${BIG})">${Br.pose({})}</g>
    <g transform="translate(460 ${PH - 150}) scale(${BIG})">${Br.cub({})}</g>
    ${T(548, 74, 'Schlafkammer: Winterschlaf (Koloss-Pose), Junges davor')}
    <g transform="translate(715 ${PH - 312}) scale(1.75)">${Br.sleep({})}</g>
    <g transform="translate(790 ${PH - 302}) scale(1.75)">${Br.cubSleep({})}</g>
    <g transform="translate(330 ${PH - 16}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(410 ${PH - 16}) scale(0.8)">${S.pose({})}</g>
    <g transform="translate(525 ${PH - 16}) scale(0.8)">${R.pose({})}</g>
    <g transform="translate(655 ${PH - 16}) scale(0.8)">${Br.pose({})}</g>
    <g transform="translate(748 ${PH - 16}) scale(0.8)">${Br.cub({})}</g>
    <g transform="translate(840 ${PH - 16}) scale(0.5)">${M.pose({})}</g>
    ${T(300, PH - 2, 'Spielgröße: Ivy, Säbelzahnkatze, Wollnashorn, Bärin (Endling), Junges, Mammut (kleiner gezeigt)')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `bear-varianten-${ids.join('-')}.svg` : 'bear-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
