// Beutelwolf: 4 Entwürfe (Standbilder): stehend groß, folgt in Abstand, liegt (abgelegt), Gähn-Drohung, weicht zurück,
// schaut aus der Felsspalte, Kopf groß; dazu in Spielgröße: Ivy läuft, er folgt in Abstand; Ivy hält die Hand hin, er
// schnuppert; Dingo zum Größenvergleich.
// node thylacine-varianten.cjs [A,C] → thylacine-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const D = require('./dingo.cjs');
const T0 = require('./thylacine.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(T0.VARIANTS);
const PW = 900, PH = 680, BIG = 2.4, GY = PH - 130;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
// Felsspalte: dunkler Spalt, Kopf schaut heraus, vorderer Felsrand verdeckt den Hals
const crevice = (headSvg) => `<path d="M-60 0 L-50 -52 L-14 -70 L30 -58 L56 -20 L60 0 Z" fill="#B0603C"/>
  <path d="M-18 0 L-10 -40 L10 -46 L20 -8 L18 0 Z" fill="#3A2420"/>
  <g transform="translate(16 -22)">${headSvg}</g>
  <path d="M10 0 L20 -26 L34 -34 L56 -20 L60 0 Z" fill="#C8744A"/><path d="M-60 0 L-50 -52 L-30 -60 L-26 -20 L-20 0 Z" fill="#9A5232"/>`;
let body = '';
ids.forEach((id, i) => {
  T0.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const P = T0.POSES;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, T0.VARIANTS[id].label, 14)}
    <g transform="translate(230 ${GY - 175}) scale(${BIG})">${P.stand()}</g>
    ${T(500, 185, 'folgt in Abstand')}<g transform="translate(560 160) scale(1.5)">${P.follow()}</g>
    ${T(720, 185, 'liegt (abgelegt)')}<g transform="translate(780 160) scale(1.5)">${P.lie()}</g>
    ${T(500, 330, 'Gähn-Drohung')}<g transform="translate(560 300) scale(1.5)">${P.gape()}</g>
    ${T(720, 330, 'weicht zurück')}<g transform="translate(780 300) scale(1.5)">${P.shy()}</g>
    ${T(500, 475, 'schaut aus der Felsspalte')}<g transform="translate(570 455) scale(1.2)">${crevice(`<g transform="scale(0.9)">${T0.head({ ear: -4 })}</g>`)}</g>
    ${T(720, 475, 'Kopf groß, Gähnen')}<g transform="translate(830 400) scale(2.2)">${T0.head({ mouth: 1, rot: -10, ear: 22, eye: 'wide' })}</g>
    <g transform="translate(225 ${PH - 26}) scale(0.8)">${girl.walk(0.25)}</g>
    <g transform="translate(80 ${PH - 26}) scale(-0.8 0.8)">${P.follow()}</g>
    ${T(14, PH - 6, 'folgt Ivy (4–5 Felder)')}
    <g transform="translate(345 ${PH - 26}) scale(0.8)">${girl.offer(0.5)}</g>
    <g transform="translate(425 ${PH - 26}) scale(0.8)">${P.sniff()}</g>
    ${T(300, PH - 6, 'schnuppert an Ivys Hand = bereit')}
    <g transform="translate(560 ${PH - 26}) scale(0.8)">${P.stand()}</g>
    <g transform="translate(680 ${PH - 26}) scale(0.8)">${D.POSES.stand()}</g>
    <g transform="translate(820 ${PH - 26}) scale(0.8)">${P.lie()}</g>
    ${T(560, PH - 6, 'Spielgröße: Beutelwolf, Dingo, liegend')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `thylacine-varianten-${ids.join('-')}.svg` : 'thylacine-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
