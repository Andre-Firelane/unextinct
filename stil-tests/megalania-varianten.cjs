// Riesenwaran (Megalania): 4 Entwürfe (Standbilder): stehend groß, lauert im Gras (Zunge), jagt, erschöpft (bereit), Alarm;
// dazu in Spielgröße neben Ivy, dem Landkrokodil und dem Riesenkänguru. Andre wählt.
// node megalania-varianten.cjs [A,C] → megalania-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const Q = require('./quinkana.cjs');
const M = require('./megalania.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(M.VARIANTS);
const PW = 960, PH = 640, BIG = 2.2, GY = PH - 110;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
const grass = (x, y, n = 7) => Array.from({ length: n }, (_, i) => { const gx = x + i * 7 - n * 3.5, h = 16 + (i % 3) * 6; return `<path d="M${gx} ${y} L${gx - 3 + (i % 2) * 6} ${y - h} L${gx + 2} ${y}" fill="${i % 2 ? '#C9B25A' : '#B89E48'}"/>`; }).join('');
K.VARIANT.id = 'A';
let body = '';
ids.forEach((id, i) => {
  M.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, P = M.POSES;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, M.VARIANTS[id].label, 14)}
    <g transform="translate(250 330) scale(${BIG})">${P.stand()}</g>
    ${T(40, 400, 'Kopf groß')}<g transform="translate(330 500) scale(3.2)"><clipPath id="hd${id}"><rect x="-82" y="-42" width="62" height="40"/></clipPath><g clip-path="url(#hd${id})">${M.pose({ tongue: 0.7 })}</g></g>
    ${T(560, 70, 'lauert im Gras, züngelt')}<g transform="translate(760 175) scale(2)">${P.lurk()}</g><g transform="translate(760 178)">${grass(-90, 0, 8)}${grass(60, 0, 6)}</g>
    ${T(560, 195, 'jagt die Dingos')}<g transform="translate(760 290) scale(2)">${P.hunt()}</g>
    ${T(560, 315, 'erschöpft, hechelt (bereit)')}<g transform="translate(760 400) scale(2)">${P.tired()}</g>
    ${T(560, 420, 'Alarm: Kehle aufgebläht, zischt')}<g transform="translate(760 520) scale(2)">${P.alarm()}</g>
    <g transform="translate(80 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(250 ${PH - 24}) scale(${0.8 * M.SIZE})">${P.stand()}</g>
    <g transform="translate(560 ${PH - 24}) scale(${0.8 * Q.SIZE})">${Q.POSES.stand()}</g>
    <g transform="translate(760 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
    ${T(70, PH - 4, 'Spielgröße: Ivy, Riesenwaran, Landkrokodil, Riesenkänguru')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `megalania-varianten-${ids.join('-')}.svg` : 'megalania-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
