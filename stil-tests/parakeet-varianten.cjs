// Paradiessittich: 4 Entwürfe (Standbilder): stehend groß, Kopf groß, pickt Körner, trinkt, erstarrt (Alarm), fliegt
// pfeifend auf, sitzt am Loch im Termitenhügel, Freude; dazu in Spielgröße ein Schwarm an der Körnerspur neben Ivy,
// Ameisenigel, Hornschildkröte, Beutelwolf und Känguru. Andre wählt.
// node parakeet-varianten.cjs [A,C] → parakeet-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const Hn = require('./meiolania.cjs');
const Th = require('./thylacine.cjs');
const E = require('./echidna.cjs');
const S = require('./parakeet.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(S.VARIANTS);
const PW = 960, PH = 640, BIG = 6, GY = PH - 110;
const Tx = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
// Termitenhügel mit Bruthöhle (Loch vorn), Fußpunkt Mitte unten
const mound = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-16 0 L-13 -18 L-9 -32 L-4 -40 L1 -37 L5 -42 L9 -30 L13 -14 L16 0 Z" fill="#C0784A"/>
  <path d="M-13 -18 L-9 -32 L-4 -40 L-5 -22 L-8 -8 L-10 0 L-16 0 Z" fill="#D08A58"/>
  <path d="M5 -42 L9 -30 L13 -14 L16 0 L10 0 L8 -18 Z" fill="#A86440"/>
  <ellipse cx="-1" cy="-20" rx="4" ry="3.4" fill="#4A2A1C"/><path d="M-5 -19 Q-1 -16 3 -19 L3 -17.6 Q-1 -15 -5 -17.6 Z" fill="#7A4428"/>
  <path d="M14 0 L21 -1 L23 0 Z" fill="#C0784A"/><path d="M-16 0 L-22 -1.5 L-20 0 Z" fill="#C0784A"/></g>`;
const seeds = (x, y, n, sp = 7) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x + i * sp + (i % 2) * 2}" cy="${y + ((i * 7) % 3) - 1}" rx="1.4" ry="0.9" fill="#F2D27A"/>`).join('');
let body = '';
ids.forEach((id, i) => {
  S.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, P = S.POSES;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${Tx(50, 34, S.VARIANTS[id].label, 14)}
    <g transform="translate(230 270) scale(${BIG})">${P.stand()}</g>
    ${Tx(40, 300, 'Kopf groß')}<g transform="translate(260 560) scale(10)"><clipPath id="hd${id}"><rect x="-22" y="-27" width="22" height="18"/></clipPath><g clip-path="url(#hd${id})">${S.pose({})}</g></g>
    ${Tx(560, 70, 'pickt Körner')}<g transform="translate(610 130) scale(2.6)">${seeds(-24, -0.5, 3, 5)}${P.peck()}</g>
    ${Tx(760, 70, 'trinkt am flachen Ufer')}<g transform="translate(820 130) scale(2.6)"><path d="M-36 0 L-14 0 L-12 3 L-38 3 Z" fill="#6FB7C4"/>${P.drink()}</g>
    ${Tx(560, 170, 'Alarm: erstarrt, dann fliegt er pfeifend auf')}<g transform="translate(610 265) scale(2.6)">${P.freeze()}</g><g transform="translate(780 250) scale(2.6)">${P.whistle()}
      <path d="M-26 -22 q-3 -3 -6 0 M-29 -26 q-4 -4 -9 0" fill="none" stroke="#2C3A44" stroke-width="0.8" stroke-linecap="round"/></g>
    ${Tx(560, 310, 'fliegt')}<g transform="translate(620 370) scale(2.6)">${P.fly()}</g>
    ${Tx(760, 310, 'zu Hause: Loch im Termitenhügel')}<g transform="translate(840 500) scale(2.2)">${mound(0, 0)}<g transform="translate(1 -40)">${S.pose({ noShadow: true })}</g></g>
    ${Tx(560, 420, 'Freude')}<g transform="translate(620 490) scale(2.6)">${P.joy()}</g>
    <g transform="translate(60 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(110 ${PH - 26}) scale(0.8)">${seeds(0, 0, 10, 9)}</g>
    <g transform="translate(150 ${PH - 26}) scale(${0.8 * S.SIZE})">${P.peck()}</g>
    <g transform="translate(178 ${PH - 30}) scale(${0.8 * S.SIZE})">${P.stand()}</g>
    <g transform="translate(200 ${PH - 24}) scale(${0.8 * S.SIZE})">${P.peck()}</g>
    <g transform="translate(250 ${PH - 22}) scale(0.8)">${mound(0, 0)}</g>
    <g transform="translate(330 ${PH - 24}) scale(${0.8 * E.SIZE})">${E.POSES.stand()}</g>
    <g transform="translate(470 ${PH - 24}) scale(${0.8 * Hn.SIZE})">${Hn.POSES.stand()}</g>
    <g transform="translate(660 ${PH - 24}) scale(0.8)">${Th.POSES.stand()}</g>
    <g transform="translate(870 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
    ${Tx(50, PH - 4, 'Spielgröße: Ivy, Sittich-Schwarm an der Körnerspur, Termitenhügel, Ameisenigel, Hornschildkröte, Beutelwolf, Riesenkänguru')}
  </g>`;
});
S.VARIANT.id = 'A';
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `parakeet-varianten-${ids.join('-')}.svg` : 'parakeet-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
