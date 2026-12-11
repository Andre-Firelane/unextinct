// Teratorn: Wie wirkt er in der Luft über einer echten Eiszeit-Karte (Mammutsteppe, Look A)? 4 Darstellungen nebeneinander,
// unten am Futter jeweils ein gelandeter Teratorn und Ivy zum Vergleich. node teratorn-flugtest.cjs → teratorn-flugtest.png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const St = require('./eis-steppe.cjs');
const Tr = require('./teratorn.cjs');
const g = (x, y) => [(x - y) * 32, (x + y) * 16];
const K = 0.95 * Tr.SIZE.v;            // Spielgröße wie Ivy (0,95) mal Teratorn-Größe
const H = 95;                          // Flughöhe über dem Boden (px)
const food = `<ellipse cx="0" cy="2" rx="16" ry="4" fill="#2C3A44" opacity="0.14"/><path d="M-14 0 L12 -3" stroke="#F2ECDC" stroke-width="4" stroke-linecap="round"/><circle cx="-15" cy="-1" r="3" fill="#F2ECDC"/><circle cx="-14" cy="2" r="2.6" fill="#F2ECDC"/><circle cx="13" cy="-4" r="3" fill="#F2ECDC"/><path d="M-6 -1 Q0 -8 6 -3 L4 0 Z" fill="#B0504A"/>`;
// Schatten am Boden: Draufsicht-Umriss flach ins Iso-Raster gelegt
const shadowIso = (rot) => `<g transform="scale(${K} ${K * 0.5})">${Tr.soar({ rot, shadowOnly: true, shadowDy: 0 })}</g>`;
const PANELS = [
  ['A  Draufsicht: von oben, wie eine Karte (Kopf zeigt in Flugrichtung)', (rot) => `<g transform="scale(${K})">${Tr.soar({ rot, noShadow: true })}</g>`],
  ['B  Draufsicht ins Iso-Raster gekippt (flach gedrückt wie der Boden)', (rot) => `<g transform="scale(${K} ${K * 0.55})">${Tr.soar({ rot, noShadow: true })}</g>`],
  ['C  Seitlich gleitend, wie alle anderen Tiere (gespiegelt je Richtung)', () => `<g transform="scale(0.95) translate(0 30)">${Tr.glide(0.2)}</g>`],
  ['D  Seitlich mit Flügelschlag', () => `<g transform="scale(0.95) translate(0 30)">${Tr.fly(0.1)}</g>`],
];
const PW = 820, PH = 500, Z = 1.15, cx = g(19, 19);
const s = St.scene('A');
let defs = DEFS + s.defs, body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#26323B"/>`;
PANELS.forEach(([label, bird], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  defs += `<clipPath id="cpf${i}"><rect x="${x0 + 8}" y="${y0 + 8}" width="${PW - 16}" height="${PH - 16}" rx="8"/></clipPath>`;
  const [fx, fy] = g(17.3, 22.3), [bx, by] = g(16.5, 20.5), [b2x, b2y] = g(21.5, 17);
  const air = (x, y, rot, k) => `<g transform="translate(${x} ${y})">${shadowIso(rot)}</g><g transform="translate(${x} ${y - H * k})">${bird(rot)}</g>`;
  const scene = s.body
    + `<g transform="translate(${fx} ${fy})">${food}</g><g transform="translate(${fx + 26} ${fy + 4}) scale(${0.95})">${Tr.eat(0.15)}</g>`
    + air(bx, by, -60, 1) + air(b2x, b2y, 150, 0.75);
  body += `<g clip-path="url(#cpf${i})"><rect x="${x0}" y="${y0}" width="${PW}" height="${PH}" fill="${s.bg}"/>`
    + `<g transform="translate(${x0 + PW / 2} ${y0 + PH / 2 - 10}) scale(${Z}) translate(${-cx[0]} ${-cx[1] - 30})">${scene}</g></g>`
    + `<rect x="${x0 + 18}" y="${y0 + 18}" width="${label.length * 7.4 + 20}" height="30" rx="6" fill="#F7EEDC" opacity="0.94"/>`
    + `<text x="${x0 + 28}" y="${y0 + 39}" font-family="Bahnschrift, sans-serif" font-size="14" fill="${C.ink}">${label}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${defs}</defs>${body}</svg>`;
const out = path.join(__dirname, 'teratorn-flugtest.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: PW * 2, height: PH * 2 } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
