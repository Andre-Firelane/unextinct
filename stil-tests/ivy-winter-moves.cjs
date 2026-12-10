// Ivy in Winterkleidung (gewählt B2, plan.md 6d.6): alle Bewegungen als Standbilder zum Prüfen.
// node stil-tests/ivy-winter-moves.cjs → stil-tests/ivy-winter-bewegungen.png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
const rows = [
  ['Laufen', (p) => girl.walk(p), 6], ['Laufen hinten', (p) => girl.walkBack(p), 6],
  ['Ruhe / Ruhe hinten / Lauschen / Aufnehmen / Greifen / Graben', null, 0],
];
const S = 1.6, CW = 110, H = 190;
let body = `<rect width="1400" height="${H * 3 + 40}" fill="#F6F1E6"/>`;
const put = (x, y, svg, label) => { body += `<g transform="translate(${x} ${y}) scale(${S})">${svg}</g>`; if (label) body += `<text x="${x - 40}" y="${y + 28}" font-family="Bahnschrift, sans-serif" font-size="12" fill="${C.ink}">${label}</text>`; };
for (let r = 0; r < 2; r++) {
  const [name, fn, n] = rows[r];
  body += `<text x="20" y="${r * H + 34}" font-family="Bahnschrift, sans-serif" font-size="15" fill="${C.ink}">${name}</text>`;
  for (let i = 0; i < n; i++) put(90 + i * CW, r * H + 175, fn(i / n));
}
body += `<text x="20" y="${2 * H + 34}" font-family="Bahnschrift, sans-serif" font-size="15" fill="${C.ink}">${rows[2][0]}</text>`;
const more = [['idle', 0], ['idleBack', 0], ['listen', 0.5], ['record', 0.5], ['reach', 0.5], ['dig', 0.4], ['fishWait', 0.2], ['fishWaitBack', 0.2]];
more.forEach(([k, p], i) => put(90 + i * 150, 2 * H + 175, girl[k](p), k));
const W = 1400, HH = H * 3 + 40;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HH}" width="${W}" height="${HH}"><defs>${DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, 'ivy-winter-bewegungen.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: HH } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
