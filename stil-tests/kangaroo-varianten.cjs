// Riesenkänguru: 4 Entwürfe (Standbilder): stehend groß, Alarm (aufgerichtet, Brust breit, trommelt), Sprung,
// trinkt an der gegrabenen Tränke, zieht einen Ast herunter; dazu in Spielgröße neben Ivy (gräbt) und Riesenhirsch.
// node kangaroo-varianten.cjs [A,C] → kangaroo-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const Hd = require('./deer.cjs');
const K = require('./kangaroo.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(K.VARIANTS);
const PW = 900, PH = 640, BIG = 2.1, GY = PH - 120;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
// gegrabene Tränke: Erdloch mit Wasser, Erdhaufen daneben
const hole = (w = 22) => `<ellipse cx="0" cy="0" rx="${w}" ry="${w * 0.36}" fill="#7A4A32"/><ellipse cx="0" cy="1" rx="${w * 0.75}" ry="${w * 0.24}" fill="#5E9A8C"/>` +
  `<ellipse cx="-${w * 0.2}" cy="0" rx="${w * 0.3}" ry="${w * 0.07}" fill="#FFFFFF" opacity="0.35"/><path d="M${w * 0.9} -2 Q${w * 1.3} -10 ${w * 1.7} -1 Z" fill="#B07A52"/>`;
// Eukalyptus-Ast, hängt von oben
const branch = `<path d="M60 -40 Q20 -30 -6 -4" stroke="#CFC6B6" stroke-width="3" fill="none" stroke-linecap="round"/>` +
  [[40, -34], [24, -26], [10, -16], [-2, -8], [30, -38], [16, -22]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y + 7}" rx="4" ry="10" transform="rotate(${i % 2 ? 20 : -15} ${x} ${y + 7})" fill="${i % 3 ? '#9DB2A0' : '#88A08E'}"/>`).join('');

let body = '';
ids.forEach((id, i) => {
  K.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <path d="M0 ${GY} L${PW} ${GY} L${PW} ${GY + 8} Q${PW * 0.6} ${GY + 14} ${PW * 0.35} ${GY + 4} Q${PW * 0.15} ${GY} 0 ${GY + 6} Z" fill="#E6BE90"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, K.VARIANTS[id].label, 14)}
    <g transform="translate(190 ${GY - 20}) scale(${BIG})">${K.POSES.stand()}</g>
    ${T(470, 70, 'Alarm: ganz aufgerichtet, trommelt')}
    <g transform="translate(540 260)">${K.POSES.alarm()}</g>
    ${T(700, 70, 'Sprung')}
    <g transform="translate(760 260)">${K.POSES.hop()}</g>
    ${T(470, 292, 'trinkt an der Tränke')}
    <g transform="translate(468 476)">${hole(20)}</g>
    <g transform="translate(560 470)">${K.POSES.drink()}</g>
    ${T(752, 292, "zieht Ast herunter")}
    <g transform="translate(770 470)">${K.POSES.reach()}</g>
    <g transform="translate(330 ${PH - 22}) scale(0.8)"><g transform="translate(-20 2)">${hole(16)}</g>${girl.dig(0.5)}</g>
    <g transform="translate(450 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(530 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
    <g transform="translate(660 ${PH - 22}) scale(0.8)">${Hd.pose({})}</g>
    <g transform="translate(800 ${PH - 22}) scale(0.8)">${K.POSES.alarm()}</g>
    ${T(330, PH - 4, 'Spielgröße: Ivy gräbt, Ivy, Riesenkänguru, Riesenhirsch, Känguru im Alarm')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `kangaroo-varianten-${ids.join('-')}.svg` : 'kangaroo-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
