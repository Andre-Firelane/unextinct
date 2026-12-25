// Kakadu (Störenfried in Australien): Entwürfe A–D als Standbilder, Figur in kakadu.cjs.
// node kakadu-varianten.cjs [A,C] → kakadu-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const Pk = require('./parakeet.cjs');
const { VARIANTS, VARIANT, POSES, SIZE } = require('./kakadu.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(VARIANTS);
const PW = 960, PH = 560, BIG = 4.2, SM = 2.1, GY = PH - 100;
const Tx = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
let body = '';
ids.forEach((id, i) => {
  VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const cell = (cx, cy, label, fig) => `${Tx(cx - 60, cy - 90, label)}<g transform="translate(${cx} ${cy}) scale(${SM})">${fig}</g>`;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${Tx(50, 34, VARIANTS[id].label, 14)}
    <g transform="translate(190 340) scale(${BIG})">${POSES.sit()}</g>
    ${cell(480, 200, 'Haube auf: späht (Warnung)', POSES.wary())}
    ${cell(680, 200, 'kreischt, fliegt auf (Alarm)', POSES.screech())}
    ${cell(860, 200, 'fliegt', POSES.fly())}
    ${cell(480, 380, 'schläft (nachts)', POSES.sleep())}
    <g transform="translate(640 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(730 ${PH - 22}) scale(${0.8 * SIZE})">${POSES.sit()}</g>
    <g transform="translate(800 ${PH - 22}) scale(${0.8 * Pk.SIZE})">${Pk.POSES.stand()}</g>
    ${Tx(600, PH - 4, 'Spielgröße: Ivy, Kakadu, Paradiessittich')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `kakadu-varianten-${ids.join('-')}.svg` : 'kakadu-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
