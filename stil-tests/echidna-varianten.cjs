// Ameisenigel (Riesenschnabeligel, Megalibgwilia): 4 Entwürfe (Standbilder): stehend groß, Kopf groß, watschelt,
// schleckt Termiten am aufgebrochenen Hügel, schnorchelt im Wasserloch, gräbt sich ein (Alarm), Freude; dazu in Spielgröße
// neben Ivy, Pfeifhase, Hornschildkröte, Beutelwolf und Känguru. Andre wählt.
// node echidna-varianten.cjs [A,C] → echidna-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const Hn = require('./meiolania.cjs');
const Th = require('./thylacine.cjs');
const Pk = require('./pika.cjs');
const E = require('./echidna.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(E.VARIANTS);
const PW = 960, PH = 640, BIG = 4.6, GY = PH - 110;
const Tx = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
// aufgebrochener Termitenhügel (Spitze abgebrochen, Termiten wimmeln am Bruch)
const mound = (x, y) => `<g transform="translate(${x} ${y})">
  <path d="M-11 0 L-9 -14 L-6 -22 L-2 -24 L1 -20 L4 -23 L7 -16 L10 -6 L12 0 Z" fill="#C0784A"/>
  <path d="M-9 -14 L-6 -22 L-2 -24 L-3 -12 L-6 -4 L-8 0 L-11 0 Z" fill="#D08A58"/>
  <path d="M-6 -22 L-2 -24 L1 -20 L4 -23 L2 -18 L-3 -18 Z" fill="#7A4428"/>
  ${[[-3, -20], [0, -19], [2, -21], [-1, -17], [3, -18]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="0.7" ry="0.45" fill="#F2E6CC"/>`).join('')}
  <path d="M10 0 L16 -1 L18 0 Z" fill="#C0784A"/><path d="M-11 0 L-17 -1.5 L-15 0 Z" fill="#C0784A"/></g>`;
let body = '';
ids.forEach((id, i) => {
  E.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, P = E.POSES;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${Tx(50, 34, E.VARIANTS[id].label, 14)}
    <g transform="translate(300 290) scale(${BIG})">${P.stand()}</g>
    ${Tx(40, 340, 'Kopf groß')}<g transform="translate(300 520) scale(5.5)"><clipPath id="hd${id}"><rect x="-40" y="-26" width="34" height="22"/></clipPath><g clip-path="url(#hd${id})">${E.pose({})}</g></g>
    ${Tx(560, 70, 'watschelt')}<g transform="translate(720 140) scale(2.4)">${P.walk()}</g>
    ${Tx(560, 165, 'schleckt Termiten am aufgebrochenen Hügel')}<g transform="translate(780 238) scale(2.4)">${mound(-46, 0)}${P.lick()}</g>
    ${Tx(560, 262, 'kühlt sich im Wasserloch, nur die Schnauze schaut heraus')}<g transform="translate(760 285) scale(2.4)">${P.swim()}</g>
    ${Tx(560, 370, 'Alarm: gräbt sich senkrecht ein, nur ein Stachelfleck bleibt')}<g transform="translate(640 440) scale(2.4)">${P.alarm()}</g><g transform="translate(820 440) scale(2.4)">${P.sink(0.82)}</g>
    ${Tx(560, 468, 'Freude')}<g transform="translate(720 520) scale(2.4)">${P.joy()}</g>
    <g transform="translate(60 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(185 ${PH - 24}) scale(${0.8 * E.SIZE})">${P.stand()}</g>
    <g transform="translate(300 ${PH - 24}) scale(0.8)">${Pk.pose({})}</g>
    <g transform="translate(450 ${PH - 24}) scale(${0.8 * Hn.SIZE})">${Hn.POSES.stand()}</g>
    <g transform="translate(650 ${PH - 24}) scale(0.8)">${Th.POSES.stand()}</g>
    <g transform="translate(870 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
    ${Tx(50, PH - 4, 'Spielgröße: Ivy, Ameisenigel, Riesenpfeifhase, Hornschildkröte, Beutelwolf, Riesenkänguru')}
  </g>`;
});
E.VARIANT.id = 'D';
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `echidna-varianten-${ids.join('-')}.svg` : 'echidna-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
