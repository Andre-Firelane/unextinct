// Dingo: 4 Entwürfe (Standbilder): stehend groß, Trab, schnüffelt am Boden, klaut Futter, Galopp (jagt), heult;
// dazu in Spielgröße neben Ivy, Riesenkänguru und einem zweiten Dingo (kleines Rudel).
// node dingo-varianten.cjs [A,C] → dingo-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const D = require('./dingo.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(D.VARIANTS);
const PW = 900, PH = 640, BIG = 2.4, GY = PH - 120;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
K.VARIANT.id = 'A';
let body = '';
ids.forEach((id, i) => {
  D.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const P = D.POSES;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, D.VARIANTS[id].label, 14)}
    <g transform="translate(220 ${GY - 150}) scale(${BIG})">${P.stand()}</g>
    ${T(470, 230, 'Trab (streunt)')}<g transform="translate(510 210) scale(1.6)">${P.trot()}</g>
    ${T(710, 230, 'schnüffelt')}<g transform="translate(750 210) scale(1.6)">${P.sniff()}</g>
    ${T(470, 400, 'klaut Futter')}<g transform="translate(510 380) scale(1.6)">${P.steal()}</g>
    ${T(710, 400, 'Galopp (jagt)')}<g transform="translate(750 380) scale(1.6)">${P.run()}</g>
    ${T(60, 420, 'heult')}<g transform="translate(110 ${GY - 6}) scale(1.6)">${P.howl()}</g>
    ${T(420, 420, 'Kopf groß')}<g transform="translate(560 485) scale(3.2)">${D.head({})}</g>
    <g transform="translate(330 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(450 ${PH - 22}) scale(0.8)">${P.stand()}</g>
    <g transform="translate(540 ${PH - 26}) scale(0.8)">${P.trot()}</g>
    <g transform="translate(680 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
    ${T(330, PH - 4, 'Spielgröße: Ivy, zwei Dingos, Riesenkänguru')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `dingo-varianten-${ids.join('-')}.svg` : 'dingo-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
