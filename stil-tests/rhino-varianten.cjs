// Wollnashorn: 4 Entwürfe (Standbilder): stehend groß, Ansturm, Scharren (Ansage), festgerannt in der Schneewehe;
// dazu in Spielgröße neben Ivy (Winter), dem Zwergflusspferd und dem Mammut. node rhino-varianten.cjs [A,C] → rhino-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const H = require('./hippo.cjs');
const M = require('./mammoth.cjs');
const R = require('./rhino.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(R.VARIANTS);
const PW = 900, PH = 560, BIG = 1.5;
// Staubwölkchen (Schnee) und Schneewehe
const puff = (x, y, r, op = 0.9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" opacity="${op}"/>`;
const dust = (x, y) => puff(x, y - 6, 9) + puff(x + 12, y - 10, 12) + puff(x + 26, y - 5, 8, 0.75) + puff(x + 38, y - 12, 6, 0.6);
const drift = (x, y) => `<path d="M${x - 70} ${y} C${x - 60} ${y - 34} ${x - 20} ${y - 46} ${x + 10} ${y - 36} C${x + 30} ${y - 28} ${x + 40} ${y - 14} ${x + 46} ${y} Z" fill="#F3F5F3"/>` +
  `<path d="M${x - 70} ${y} C${x - 60} ${y - 34} ${x - 20} ${y - 46} ${x + 10} ${y - 36} C${x - 18} ${y - 38} ${x - 48} ${y - 26} ${x - 56} ${y} Z" fill="#FFFFFF"/>` +
  puff(x - 40, y - 52, 7) + puff(x - 24, y - 60, 5, 0.7) + puff(x + 4, y - 48, 6, 0.8);
const CHARGE = { legs: { nf: [-12, 5], ff: [-6, 2], nb: [10, 1], fb: [14, 6] }, lean: -4, bob: -2, tail: -30, head: { rot: -16, eye: 'angry', ear: -20 } };
const SCRAPE = { legs: { nf: [9, 7], ff: [0, 0], nb: [0, 0], fb: [0, 0] }, lean: -2, head: { rot: -14, eye: 'angry', ear: -10, snort: 0.5 } };
const STUCK = { legs: { nf: [0, 0], ff: [0, 0], nb: [3, 3], fb: [-3, 0] }, lean: -6, head: { rot: -8, eye: 'closed', snort: 0.9 }, tail: 25 };

let body = '';
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
ids.forEach((id, i) => {
  R.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 120}" width="${PW}" height="120" fill="#D8C27B"/>
    <path d="M0 ${PH - 120} L${PW} ${PH - 120} L${PW} ${PH - 100} Q${PW * 0.6} ${PH - 90} ${PW * 0.35} ${PH - 108} Q${PW * 0.15} ${PH - 116} 0 ${PH - 104} Z" fill="#F3F5F3"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${R.VARIANTS[id].label}</text>
    <g transform="translate(220 ${PH - 150}) scale(${BIG})">${R.pose({})}</g>
    <text x="470" y="72" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Ansturm</text>
    <g transform="translate(560 190)">${dust(70, 0)}<g transform="scale(0.85)">${R.pose(CHARGE)}</g></g>
    <text x="700" y="72" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Scharren</text>
    <g transform="translate(790 190)"><g transform="scale(0.85)">${R.pose(SCRAPE)}</g>${puff(-10, -4, 5)}${puff(2, -8, 4, 0.7)}</g>
    <text x="470" y="250" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">festgerannt in der Schneewehe</text>
    <g transform="translate(620 370)"><g transform="scale(0.85)">${R.pose(STUCK)}</g>${drift(-58, 2)}</g>
    <g transform="translate(470 ${PH - 20}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(540 ${PH - 20}) scale(0.8)">${H.pose({})}</g>
    <g transform="translate(660 ${PH - 20}) scale(0.8)">${R.pose({})}</g>
    <g transform="translate(810 ${PH - 20}) scale(0.8)">${M.pose({})}</g>
    <text x="450" y="${PH - 4}" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße: Ivy, Flusspferd, Wollnashorn, Mammut</text>
  </g>`;
});
girl.WINTER.look = null;
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `rhino-varianten-${ids.join('-')}.svg` : 'rhino-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
