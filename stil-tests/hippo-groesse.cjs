// Zwergflusspferd C: Größenvergleich in Spielgröße (Forscherin, Schildkröte, Flusspferd) und Augen zur Auswahl.
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs'), T = require('./tortoise.cjs'), H = require('./hippo.cjs');
const S = 1.6;   // alles 1,6-fach, damit man es gut sieht (Verhältnisse wie im Spiel)
const lab = (x, y, t) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44" text-anchor="middle">${t}</text>`;
let b = '';
const items = [
  ['Forscherin', 80, () => girl.idle(0)],
  ['Schildkröte jetzt', 230, () => T.idle(0)],
  ['Schildkröte −10 %', 390, () => `<g transform="scale(0.9)">${T.idle(0)}</g>`],
];
for (const [t, x, fn] of items) b += `<g transform="translate(${x} 250) scale(${S})">${fn()}</g>` + lab(x, 290, t);
[[1.0, 560], [1.2, 760], [1.35, 980]].forEach(([k, x]) => { H.SIZE.v = k; b += `<g transform="translate(${x} 250) scale(${S})">${H.pose({ head: { eye: 'sleepy' } })}</g>` + lab(x, 290, `Flusspferd ×${k}`); });
H.SIZE.v = 1;
[['open', 'offen (bisher)'], ['sleepy', 'schweres Lid'], ['squint', 'nur ein Schlitz'], ['wide', 'erschrocken (Gegenstück)']].forEach(([e, t], i) => {
  const x = 210 + i * 290;
  b += `<g transform="translate(${x} 450) scale(3.2)">${H.head({ eye: e })}</g>` + lab(x - 55, 515, t);
});
const W = 1180, Hh = 530;
const out = path.join(__dirname, 'hippo-groesse.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}"><defs>${DEFS}</defs><rect width="100%" height="100%" fill="#E9D6A8"/><rect y="250" width="${W}" height="60" fill="#7DB37E" opacity="0.5"/>${b}</svg>`);
