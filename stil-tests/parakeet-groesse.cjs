// Paradiessittich A: Größenvergleich in Spielgröße. Ivy, daneben ein Schwarm aus 3 Sittichen (pickend, stehend,
// auf dem Termitenhügel) in drei Größen, dazu Ameisenigel, Riesenpfeifhase und Papagei der Inseln als Maßstab.
// node parakeet-groesse.cjs → parakeet-groesse.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const S = require('./parakeet.cjs');
const E = require('./echidna.cjs');
const Pk = require('./pika.cjs');
const Pa = require('./parrot.cjs');
const W = 1320, H = 330, GY = 270, G = 0.8;
const T = (x, y, t, s = 13) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
const mound = `<path d="M-16 0 L-13 -18 L-9 -32 L-4 -40 L1 -37 L5 -42 L9 -30 L13 -14 L16 0 Z" fill="#C0784A"/>
  <path d="M-13 -18 L-9 -32 L-4 -40 L-5 -22 L-8 -8 L-10 0 L-16 0 Z" fill="#D08A58"/><ellipse cx="-1" cy="-20" rx="4" ry="3.4" fill="#4A2A1C"/>`;
let body = `<rect width="${W}" height="${H}" fill="#F4E6CA"/><rect y="${GY}" width="${W}" height="${H - GY}" fill="#D9A97A"/>`;
const groups = [[1.6, '1,6: gut sichtbar, etwa Ivys Knie'], [1.2, '1,2 (Entwurf): Wade'], [0.9, '0,9: fast echt (27 cm)']];
groups.forEach(([sz, label], i) => {
  const x = 30 + i * 300;
  body += `<g transform="translate(${x + 30} ${GY}) scale(${G})">${girl.idle(0)}</g>`;
  body += `<g transform="translate(${x + 95} ${GY}) scale(${G * sz})">${S.POSES.peck()}</g>`;
  body += `<g transform="translate(${x + 150} ${GY}) scale(${G * sz})">${S.POSES.stand()}</g>`;
  body += `<g transform="translate(${x + 225} ${GY}) scale(${G})">${mound}<g transform="translate(1 -40) scale(${sz})">${S.pose({ noShadow: true })}</g></g>`;
  body += T(x, GY + 40, label);
});
body += `<g transform="translate(985 ${GY}) scale(${G * E.SIZE})">${E.POSES.stand()}</g>` + T(945, GY + 40, 'Ameisenigel');
body += `<g transform="translate(1100 ${GY}) scale(${G})">${Pk.pose({})}</g>` + T(1065, GY + 40, 'Riesenpfeifhase');
body += `<g transform="translate(1240 ${GY - 40}) scale(0.9)"><path d="M-16 1 L16 -1 L16 5 L-16 7 Z" fill="#6E4E36"/>${Pa.idle(0)}</g><path d="M1250 ${GY - 36} L1254 ${GY} L1260 ${GY} L1257 ${GY - 36} Z" fill="#6E4E36"/>` + T(1200, GY + 40, 'Papagei (Inseln)');
body += T(20, 30, 'Paradiessittich A: welche Größe? Ivy, Sittich pickend, stehend, auf dem Termitenhügel (alles in Spielgröße)', 16);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, 'parakeet-groesse.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
