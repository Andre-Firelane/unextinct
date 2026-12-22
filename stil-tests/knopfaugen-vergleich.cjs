// Beutelwolf: Mandelaugen (E) gegen Knopfaugen wie beim Känguru (F klein, G größer); Kopf groß bei Maul zu und halb auf,
// dazu ganze Figur und Spielgröße neben Ivy. node knopfaugen-vergleich.cjs → knopfaugen-vergleich.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const M = require('./thylacine.cjs'), K = require('./kangaroo.cjs');
const ids = ['E', 'F', 'G'], CW = 600, H = 560, W = CW * ids.length;
const T = (x, y, t, s = 14, w = 'normal') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" font-weight="${w}" fill="#2C3A44">${t}</text>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/><rect y="${H - 90}" width="${W}" height="90" fill="#D9A97A"/>`;
ids.forEach((id, i) => {
  M.VARIANT.id = id; const x0 = i * CW;
  body += `<rect x="${x0}" width="${CW}" height="${H}" fill="none" stroke="#2C3A44" stroke-width="2"/>` + T(x0 + 16, 34, id, 24, 'bold') + T(x0 + 50, 32, M.VARIANTS[id].label)
    + `<g transform="translate(${x0 + 200} 150) scale(3.6)">${M.head({})}</g>`
    + `<g transform="translate(${x0 + 470} 150) scale(3.6)">${M.head({ mouth: 0.6, eye: 'wide' })}</g>`
    + `<g transform="translate(${x0 + 300} 400) scale(2.2)">${M.idle(0)}</g>`
    + `<g transform="translate(${x0 + 120} ${H - 20}) scale(0.8)">${girl.idle(0)}</g>`
    + `<g transform="translate(${x0 + 260} ${H - 20}) scale(0.8)">${M.idle(0)}</g>`
    + `<g transform="translate(${x0 + 420} ${H - 20}) scale(0.8)">${K.idle(0)}</g>`;
});
M.VARIANT.id = 'E';
const out = path.join(__dirname, 'knopfaugen-vergleich.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
