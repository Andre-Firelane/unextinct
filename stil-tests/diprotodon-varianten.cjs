// Diprotodon-Mutter (Endling Australiens): Entwürfe A–D als Standbilder, Figur in diprotodon.cjs.
// node diprotodon-varianten.cjs [A,C] → diprotodon-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const Th = require('./thunderbird.cjs');
const { VARIANTS, VARIANT, POSES } = require('./diprotodon.cjs');

const IVY = process.argv[2] === 'ivy';
const ids = IVY ? ['A'] : process.argv[2] ? process.argv[2].split(',') : Object.keys(VARIANTS);
const PW = 1100, PH = 640, BIG = 1.7, SM = 0.8, GY = PH - 120;
const Tx = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
let body = '';
ids.forEach((id, i) => {
  VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const cell = (cx, cy, label, fig) => `${Tx(cx - 80, cy - 150, label)}<g transform="translate(${cx} ${cy}) scale(${SM})">${fig}</g>`;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${Tx(50, 34, VARIANTS[id].label, 14)}
    ${IVY ? `${Tx(60, 80, 'Ivy flutscht kopfüber hinein, die Füße schauen heraus', 15)}<g transform="translate(220 330) scale(1.45)">${POSES.ivyFeet()}</g>
    ${Tx(600, 80, 'Ivy und das Junge schauen nach hinten (Rückspiegel)', 15)}<g transform="translate(780 330) scale(1.45)">${POSES.ivyPeek()}</g>
    ${Tx(420, 380, 'Ivy wirft einen Köder nach hinten', 15)}` : `<g transform="translate(250 345) scale(${BIG})">${POSES.stand()}</g>
    ${cell(640, 200, 'geht', POSES.walk())}
    ${cell(900, 200, 'brummt zufrieden', POSES.hum())}
    ${cell(640, 400, 'Junges schaut hinten aus dem Beutel', POSES.joey())}`}
    ${IVY ? '' : `<g transform="translate(560 ${PH - 26}) scale(0.8)">${girl.idle(0)}</g>`}
    <g transform="translate(700 ${PH - 26}) scale(${IVY ? 1.45 : 0.8})">${IVY ? POSES.ivyThrow() : POSES.stand()}</g>
    ${IVY ? '' : `<g transform="translate(850 ${PH - 26}) scale(0.8)">${K.POSES.stand()}</g>
    <g transform="translate(960 ${PH - 26}) scale(0.8)">${Th.POSES.stand()}</g>
    ${Tx(540, PH - 6, 'Spielgröße: Ivy, Diprotodon, Riesenkänguru, Donnervogel')}`}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, IVY ? 'diprotodon-ivy.svg' : process.argv[2] ? `diprotodon-varianten-${ids.join('-')}.svg` : 'diprotodon-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
