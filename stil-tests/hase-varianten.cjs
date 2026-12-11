// Riesenpfeifhase: 4 Entwürfe (Standbilder): sitzend groß, trägt Heu, pfeift aufgerichtet, sitzt auf dem vollen Heuhaufen,
// schaut aus dem Bau im Geröll; dazu in Spielgröße neben Ivy (Winter), Riesenalk und Labradorente.
// node hase-varianten.cjs [A,C] → hase-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const A = require('./auk.cjs');
const E = require('./duck.cjs');
const H = require('./pika.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(H.VARIANTS);
const PW = 900, PH = 560, BIG = 2.6;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
// Heuhaufen: eckiger Hügel aus Halmen
const hay = (x, y, w, h) => {
  let s = `<path d="M${x - w} ${y} L${x - w * 0.7} ${y - h * 0.6} L${x - w * 0.2} ${y - h} L${x + w * 0.35} ${y - h * 0.9} L${x + w * 0.8} ${y - h * 0.45} L${x + w} ${y} Z" fill="#C9B46A"/>`
    + `<path d="M${x - w * 0.2} ${y - h} L${x + w * 0.35} ${y - h * 0.9} L${x + w * 0.8} ${y - h * 0.45} L${x + w} ${y} L${x + w * 0.2} ${y} Z" fill="#B09A52"/>`;
  for (let i = 0; i < 16; i++) { const u = (i * 0.61) % 1, a = x - w * 0.85 + u * w * 1.7, b = y - 2 - ((i * 0.37) % 1) * h * 0.8;
    s += `<path d="M${a} ${b} l${(i % 2 ? 1 : -1) * (4 + (i % 3) * 2)} ${-3 - (i % 4)}" stroke="${i % 3 ? '#E2D08A' : '#9DB35A'}" stroke-width="1.4" stroke-linecap="round"/>`; }
  return s;
};
// Geröll mit Bau: graue Brocken, dunkles Loch
const den = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M-70 0 L-62 -22 L-40 -34 L-18 -30 L-8 -44 L18 -46 L40 -30 L62 -26 L72 0 Z" fill="#8A8580"/>
  <path d="M-8 -44 L18 -46 L40 -30 L20 -26 L0 -30 Z" fill="#A8A39C"/><path d="M40 -30 L62 -26 L72 0 L46 0 Z" fill="#6E6A65"/>
  <path d="M-62 -22 L-40 -34 L-30 -24 L-52 -14 Z" fill="#A8A39C"/>
  <path d="M-20 0 L-16 -16 L0 -22 L16 -16 L20 0 Z" fill="#2E2A27"/></g>`;
const notes = (x, y) => `<path d="M${x} ${y} q8 -6 4 -14 M${x + 8} ${y + 4} q12 -8 6 -22 M${x + 16} ${y + 8} q16 -10 8 -30" stroke="#2F6FB0" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

let body = '';
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
ids.forEach((id, i) => {
  H.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4EBEE"/><rect y="${PH - 120}" width="${PW}" height="120" fill="#B8A878"/>
    <path d="M0 ${PH - 120} L${PW} ${PH - 120} L${PW} ${PH - 108} Q${PW * 0.6} ${PH - 100} ${PW * 0.35} ${PH - 112} Q${PW * 0.15} ${PH - 118} 0 ${PH - 110} Z" fill="#CBBC8A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, H.VARIANTS[id].label, 15)}
    <g transform="translate(220 ${PH - 150}) scale(${BIG})">${H.pose({})}</g>
    ${T(480, 72, 'trägt Heu')}
    <g transform="translate(560 190) scale(1.6)">${H.pose({ carry: true, headRot: 4 })}</g>
    ${T(700, 72, 'pfeift (Warnruf)')}
    <g transform="translate(780 190) scale(1.6)">${H.pose({ up: 1, open: 1.2, headRot: -10 })}</g>${notes(730, 112)}
    ${T(480, 250, 'Heuhaufen voll: bereit')}${hay(560, 380, 70, 40)}
    <g transform="translate(560 352) scale(1.6)">${H.pose({ happy: true, noShadow: true })}</g>
    ${T(700, 250, 'schaut aus dem Bau')}${den(790, 380, 1.4)}
    <g transform="translate(790 372) scale(1.6)">${H.pose({ headOnly: true })}</g>
    <path d="M780 381 L812 381 L815 386 L776 386 Z" fill="#8A8580"/>
    <g transform="translate(500 ${PH - 20}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(580 ${PH - 20}) scale(0.8)">${A.pose({})}</g>
    <g transform="translate(660 ${PH - 20}) scale(0.8)">${E.pose({})}</g>
    <g transform="translate(740 ${PH - 20}) scale(0.8)">${H.pose({})}</g>
    ${hay(830, PH - 20, 32, 16)}<g transform="translate(830 ${PH - 31}) scale(0.8)">${H.pose({ noShadow: true, happy: true })}</g>
    ${T(470, PH - 4, 'Spielgröße: Ivy, Riesenalk, Ente, Pfeifhase, Pfeifhase auf Heu')}
  </g>`;
});
girl.WINTER.look = null;
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `hase-varianten-${ids.join('-')}.svg` : 'hase-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
