// Hornschildkröte (Meiolania): 4 Entwürfe (Standbilder): stehend groß, Kopf groß, pendelt, frisst am Busch, Alarm (scharrt),
// Schwanzschlag; dazu in Spielgröße neben Ivy, der Insel-Riesenschildkröte, dem Riesenwaran und dem Riesenkänguru. Andre wählt.
// node meiolania-varianten.cjs [A,C] → meiolania-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const M = require('./megalania.cjs');
const T = require('./tortoise.cjs');
const H = require('./meiolania.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(H.VARIANTS);
const PW = 960, PH = 640, BIG = 3.2, GY = PH - 110;
const Tx = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
const bush = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-14 0 L-16 -10 L-8 -18 L2 -16 L10 -20 L16 -10 L14 0 Z" fill="#6E8A4A"/><path d="M-8 -18 L2 -16 L-2 -8 L-12 -8 Z" fill="#86A25A"/></g>`;
K.VARIANT.id = 'A';
let body = '';
ids.forEach((id, i) => {
  H.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, P = H.POSES;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${Tx(50, 34, H.VARIANTS[id].label, 14)}
    <g transform="translate(260 300) scale(${BIG})">${P.stand()}</g>
    ${Tx(40, 360, 'Kopf groß')}<g transform="translate(330 560) scale(4)"><clipPath id="hd${id}"><rect x="-62" y="-50" width="38" height="44"/></clipPath><g clip-path="url(#hd${id})">${H.pose({})}</g></g>
    ${Tx(560, 70, 'pendelt (Laufrichtung = Blickrichtung)')}<g transform="translate(760 160) scale(2)">${P.walk()}</g>
    ${Tx(560, 185, 'frisst am Busch')}<g transform="translate(760 262) scale(2)">${bush(-92, 0)}${P.eat()}</g>
    ${Tx(560, 290, 'Alarm: Hörner nach vorn, scharrt')}<g transform="translate(760 370) scale(2)">${P.alarm()}</g>
    ${Tx(560, 395, 'Keulenschwanz schlägt auf (Krach)')}<g transform="translate(760 490) scale(2)">${P.slam()}</g>
    <g transform="translate(70 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(210 ${PH - 24}) scale(${0.8 * H.SIZE})">${P.stand()}</g>
    <g transform="translate(400 ${PH - 24}) scale(${0.8 * T.SIZE})">${T.idle(0)}</g>
    <g transform="translate(620 ${PH - 24}) scale(${0.8 * M.SIZE})">${M.POSES.stand()}</g>
    <g transform="translate(880 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
    ${Tx(50, PH - 4, 'Spielgröße: Ivy, Hornschildkröte, Insel-Riesenschildkröte, Riesenwaran, Riesenkänguru')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `meiolania-varianten-${ids.join('-')}.svg` : 'meiolania-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
