// Donnervogel-Junge (Aufzuchtstation, plan.md 7.0c; Andre, 22. Dezember 2026: „Ja, Ei und Küken“): 4 Entwürfe als Standbilder.
// Wie thylacinebaby-entwuerfe.cjs: die Eltern-Figur (thunderbird.cjs, Aussehen A2) mit großem Kopf, Knopfaugen, kurzem Hals und
// kurzem Schnabel, kleiner gezeichnet (Laufvogel-Küken haben schon lange Beine). Halbwüchsig: halb Küken, halb Mutter.
// Je Entwurf: Ei, Küken groß, stakst, pickt, schläft, freut sich; unten in Spielgröße Ivy, Ei, Küken, halbwüchsig, Mutter.
// node thunderbirdbaby-entwuerfe.cjs → thunderbirdbaby-entwuerfe.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const T = require('./thunderbird.cjs');
const { eggSvg } = require('./vogeljunge.cjs');

const A2 = T.VARIANTS.A2;
const DESIGNS = {
  A: { label: 'A: Streifenküken, beige mit dunklen Längsstreifen (wie ein Emu-Küken), dunkelgrünes Ei', baby: 0.42, teen: 0.7,
    egg: { w: 11, h: 15, base: '#3E5E4A', dark: '#26402F' },
    v: { w: 1.1, h: 1.15, neckW: [20, 14], hr: 13, bL: 11, bH: 10, hook: 1.5, eye: 3.2, legW: 7, shag: 7, stripes: 5, headAt: [-24, -102] },
    c: { body: '#C8A878', bodyD: '#A88A5E', bodyL: '#DCC296', stripe: '#5A4636', neck: '#D8C4A0', neckD: '#BCA882', head: '#D8C4A0', beak: '#B8A890', beakD: '#968874' } },
  B: { label: 'B: Flaumball, rund und flauschig, graubraun, sehr großer Kopf, kurzer Hals, cremeweißes Ei', baby: 0.4, teen: 0.7,
    egg: { w: 11, h: 15, base: '#EFE6D2', dark: '#C9BC9C' },
    v: { w: 1.25, h: 1.32, neckW: [24, 16], hr: 14.5, bL: 9, bH: 9, hook: 1, eye: 3.7, legW: 7, shag: 9, headAt: [-20, -94] },
    c: { body: '#8A7A6A', bodyD: '#6E6052', bodyL: '#A89888', neck: '#A89888', neckD: '#8A7A6A', head: '#A89888', beak: '#C8B89A', beakD: '#A8987A' } },
  C: { label: 'C: Mini-Mutter, Farben wie A2, schon der große Schnabel (zu groß für den Kopf), heller Flaum', baby: 0.42, teen: 0.72,
    egg: { w: 11, h: 15, base: '#E8E0CC', dark: '#B8AC90', spots: 7 },
    v: { w: 1.05, h: 1.1, neckW: [18, 12], hr: 12, bL: 16, bH: 13, hook: 2.5, eye: 3, legW: 6.5, shag: 8, headAt: [-26, -106] },
    c: { body: '#8A745E', bodyD: '#6E5A48', bodyL: '#A58E76', neck: '#C4C0B6', neckD: '#A9A49A', head: '#C4C0B6' } },
  D: { label: 'D: Gesprenkelt, sandfarben mit dunklen Tupfen (Tarnung im Gras), heller Hals, gesprenkeltes Ei', baby: 0.42, teen: 0.7,
    egg: { w: 11, h: 15, base: '#E2CDA4', dark: '#8A6A4A', spots: 12 },
    v: { w: 1.12, h: 1.15, neckW: [20, 14], hr: 13, bL: 11, bH: 10, hook: 1.5, eye: 3.2, legW: 7, shag: 7, speckle: true, headAt: [-24, -102] },
    c: { body: '#D8BC94', bodyD: '#B89C74', bodyL: '#E8D2AC', stripe: '#6E5440', neck: '#E6DCC8', neckD: '#CCC0AA', head: '#E6DCC8', beak: '#B8A890', beakD: '#968874' } },
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('').toUpperCase();
// halbwüchsig: Maße halb zur Mutter, Farben halb zur Mutter, ohne Streifen/Tupfen
const teenLook = (d) => {
  const v = {}, c = {};
  for (const [k, x] of Object.entries(d.v)) {
    if (typeof x === 'number' && typeof A2[k] === 'number') v[k] = x + (A2[k] - x) * 0.5;
    else if (k === 'neckW') v[k] = x.map((n, i) => n + (A2.neckW[i] - n) * 0.5);
    else if (k === 'headAt') v[k] = [x[0] + (-28 - x[0]) * 0.5, x[1] + (-118 - x[1]) * 0.5];
  }
  for (const [k, x] of Object.entries(d.c)) if (A2.c[k]) c[k] = mix(x, A2.c[k], 0.5);
  return { v, c };
};
const draw = (look, s, fn) => { T.setLook(look); const svg = `<g transform="scale(${s})">${fn()}</g>`; T.setLook({}); return svg; };

const PW = 900, PH = 560, GY = PH - 110, GAME = 0.8;
const Tx = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
let body = '';
Object.entries(DESIGNS).forEach(([id, d], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, L = { v: d.v, c: d.c }, TL = teenLook(d), P = T.POSES;
  const big = 4.2 * d.baby, sm = 2.2 * d.baby;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${Tx(50, 34, d.label, 13)}
    <g transform="translate(90 ${GY - 30}) scale(3)">${eggSvg(d.egg)}</g>
    <g transform="translate(290 ${GY - 30}) scale(${big / d.baby})">${draw(L, d.baby, () => P.stand())}</g>
    ${Tx(470, 80, 'stakst')}<g transform="translate(520 205) scale(${sm / d.baby})">${draw(L, d.baby, () => T.walk(0.3))}</g>
    ${Tx(660, 80, 'pickt im Gras')}<g transform="translate(730 205) scale(${sm / d.baby})">${draw(L, d.baby, () => P.search())}</g>
    ${Tx(470, 250, 'schläft')}<g transform="translate(520 395) scale(${sm / d.baby})">${draw(L, d.baby, () => T.sleep(0))}</g>
    ${Tx(660, 250, 'freut sich')}<g transform="translate(730 395) scale(${sm / d.baby})">${draw(L, d.baby, () => T.joy(0.25))}</g>
    <g transform="translate(50 ${PH - 22}) scale(${GAME})">${girl.idle(0)}</g>
    <g transform="translate(130 ${PH - 22}) scale(${GAME})">${eggSvg(d.egg)}</g>
    <g transform="translate(210 ${PH - 22}) scale(${GAME})">${draw(L, d.baby, () => P.stand())}</g>
    <g transform="translate(330 ${PH - 22}) scale(${GAME})">${draw(TL, d.teen, () => P.stand())}</g>
    <g transform="translate(500 ${PH - 22}) scale(${GAME})">${P.stand()}</g>
    ${Tx(40, PH - 4, 'Spielgröße: Ivy, Ei, Küken, halbwüchsig, Mutter')}
  </g>`;
});
const W = 2 * PW, H = 2 * PH;
const out = path.join(__dirname, 'thunderbirdbaby-entwuerfe.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const dd of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, dd, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
