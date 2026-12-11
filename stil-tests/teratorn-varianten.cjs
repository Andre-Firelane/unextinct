// Teratorn: 4 Entwürfe (Standbilder): stehend groß, Alarm (Flügel breit, faucht), kreist von oben, landet am Futter;
// dazu in Spielgröße neben Ivy (Winter), Säbelzahnkatze, Riesenhirsch. node teratorn-varianten.cjs [A,C] → teratorn-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const S = require('./smilodon.cjs');
const Hd = require('./deer.cjs');
const Tr = require('./teratorn.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(Tr.VARIANTS);
const PW = 900, PH = 600, BIG = 2.6;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
// Futter: ein Knochen mit Fleischrest im Schnee
const food = `<ellipse cx="0" cy="2" rx="16" ry="4" fill="#2C3A44" opacity="0.14"/><path d="M-14 0 L12 -3" stroke="#F2ECDC" stroke-width="4" stroke-linecap="round"/><circle cx="-15" cy="-1" r="3" fill="#F2ECDC"/><circle cx="-14" cy="2" r="2.6" fill="#F2ECDC"/><circle cx="13" cy="-4" r="3" fill="#F2ECDC"/><path d="M-6 -1 Q0 -8 6 -3 L4 0 Z" fill="#B0504A"/>`;

let body = '';
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
ids.forEach((id, i) => {
  Tr.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#CFC8A8"/>
    <path d="M0 ${PH - 110} L${PW} ${PH - 110} L${PW} ${PH - 98} Q${PW * 0.6} ${PH - 92} ${PW * 0.35} ${PH - 104} Q${PW * 0.15} ${PH - 108} 0 ${PH - 100} Z" fill="#F3F5F3"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, Tr.VARIANTS[id].label, 14)}
    <g transform="translate(220 ${PH - 150}) scale(${BIG})">${Tr.pose({})}</g>
    ${T(470, 70, 'Alarm: Flügel breit, faucht')}
    <g transform="translate(580 230) scale(1.0)">${Tr.pose({ spread: 1, open: 22, eye: 'angry' })}</g>
    ${T(720, 70, 'kreist (von oben)')}
    <g transform="translate(790 150) scale(0.9)">${Tr.soar({ rot: -25, shadowDy: 70 })}</g>
    ${T(470, 280, 'landet am Futter')}
    <g transform="translate(610 440) scale(1.0)">${Tr.pose({ spread: 0.85, legsFwd: true, lift: 18, tilt: -10, headDy: 3 })}</g>
    <g transform="translate(560 440) scale(1.3)">${food}</g>
    ${T(720, 280, 'frisst / freut sich')}
    <g transform="translate(800 440) scale(1.0)">${Tr.pose({ eye: 'happy', headDy: 2 })}</g>
    <g transform="translate(400 ${PH - 16}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(470 ${PH - 16}) scale(0.8)">${Tr.pose({})}</g>
    <g transform="translate(570 ${PH - 16}) scale(0.8)">${S.pose({})}</g>
    <g transform="translate(680 ${PH - 16}) scale(0.8)">${Hd.pose({})}</g>
    <g transform="translate(830 ${PH - 16}) scale(0.8)">${Tr.pose({ spread: 1, open: 22, eye: 'angry' })}</g>
    ${T(360, PH - 2, 'Spielgröße: Ivy, Teratorn, Säbelzahnkatze, Riesenhirsch, Teratorn im Alarm')}
  </g>`;
});
girl.WINTER.look = null;
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `teratorn-varianten-${ids.join('-')}.svg` : 'teratorn-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
