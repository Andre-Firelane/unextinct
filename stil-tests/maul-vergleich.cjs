// Offenes Maul im Vergleich (21. Dezember 2026): Gelenk am Mundwinkel, Zunge auf dem Unterkiefer, kleiner Rachen nur hinten.
// Köpfe von Beutelwolf, Dingo, Säbelzahnkatze, Höhlenbär (und Junges) bei verschieden weit offenem Maul.
// node maul-vergleich.cjs → maul-vergleich.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const B = require('./bear.cjs'), bearHead = { head: (o) => B.head(B.VARIANTS[B.VARIANT.id], o) };
const rows = [
  ['Beutelwolf', require('./thylacine.cjs'), [0, 0.5, 1], {}],
  ['Dingo', require('./dingo.cjs'), [0, 0.25, 0.55, 1], {}],
  ['Säbelzahnkatze', require('./smilodon.cjs'), [0, 0.6, 1], {}],
  ['Höhlenbär', bearHead, [0, 0.8, 1.45], {}],
  ['Bärenjunges', bearHead, [0, 0.9, 1.3], { cub: true }],
];
const W = 1100, RH = 210;
let body = '';
rows.forEach(([name, M, ms, extra], r) => {
  body += `<text x="20" y="${r * RH + 40}" font-family="Trebuchet MS, Arial" font-size="20" font-weight="bold" fill="#2C3A44">${name}</text>`;
  ms.forEach((m, i) => {
    body += `<text x="${240 + i * 220}" y="${r * RH + 40}" font-family="Trebuchet MS, Arial" font-size="13" fill="#2C3A44">mouth ${m}</text>`;
    body += `<g transform="translate(${370 + i * 220} ${r * RH + 110}) scale(4)">${M.head({ ...extra, mouth: m })}</g>`;
  });
});
const H = rows.length * RH;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs><rect width="${W}" height="${H}" fill="#F4E6CA"/>${body}</svg>`;
const out = path.join(__dirname, 'maul-vergleich.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
