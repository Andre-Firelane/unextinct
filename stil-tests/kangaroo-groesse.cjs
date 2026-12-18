// Riesenkänguru: Größenvergleich für die Frage Schlange oder Lastenplattform. Ivy, daneben das Känguru
// (stehend und im Sprung) in drei Größen, dazu der Riesenhirsch (fährt mit der Plattform). node kangaroo-groesse.cjs → kangaroo-groesse.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const Hd = require('./deer.cjs');
const K = require('./kangaroo.cjs');
K.VARIANT.id = 'A';
const W = 1200, H = 330, GY = 270, G = 0.8;
const T = (x, y, t, s = 13) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/><rect y="${GY}" width="${W}" height="${H - GY}" fill="#D9A97A"/>`;
const groups = [[1.25, 'jetzt (1,25): gut 2 m, Plattform'], [1.0, '1,0: Kopf über Ivy'], [0.85, '0,85: etwa so groß wie Ivy']];
groups.forEach(([sz, label], i) => {
  const x = 40 + i * 330;
  K.SIZE.v = sz;
  body += `<g transform="translate(${x + 30} ${GY}) scale(${G})">${girl.idle(0)}</g>`;
  body += `<g transform="translate(${x + 120} ${GY}) scale(${G})">${K.POSES.stand()}</g>`;
  body += `<g transform="translate(${x + 230} ${GY}) scale(${G})">${K.POSES.hop()}</g>`;
  body += T(x, GY + 40, label);
});
body += `<g transform="translate(1090 ${GY}) scale(${G})">${Hd.pose({})}</g>` + T(1030, GY + 40, 'Riesenhirsch (Plattform)');
body += T(20, 30, 'Riesenkänguru A: welche Größe? Ivy, Känguru stehend, Känguru im Sprung (alles in Spielgröße)', 16);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, 'kangaroo-groesse.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
