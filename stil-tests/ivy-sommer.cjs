// Ivys Sonnenkleidung (Australien, plan.md 6f.2): 4 Entwürfe A–D als Standbilder, Andre wählt.
// Je Feld: groß von vorn, daneben in Spielgröße (Ruhe und Laufen) auf der Mammutsteppe neben der normalen Ivy.
// node stil-tests/ivy-sommer.cjs → stil-tests/ivy-winter.svg + .png (Playwright)
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { OUTBACK } = require('./outback.cjs');

// node stil-tests/ivy-sommer.cjs B B2 → nur diese Entwürfe (Bild ivy-winter-B-B2.png)
const pick = process.argv.slice(2);
const PW = 640, PH = 470, ids = pick.length ? pick : Object.keys(girl.SUMMER_LOOKS);
const ROWS = Math.ceil(ids.length / 2);
let body = `<rect width="${PW * 2}" height="${PH * ROWS}" fill="#E8E2D4"/>`;
ids.forEach((id, i) => {
  const W = girl.SUMMER_LOOKS[id], x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/>`;
  body += `<text x="${x0 + 22}" y="${y0 + 36}" font-family="Bahnschrift, sans-serif" font-size="17" fill="${C.ink}">${W.label}</text>`;
  // Boden: Steppe mit Schnee (Spielgröße rechts)
  body += `<polygon points="${x0 + 300},${y0 + 400} ${x0 + 460},${y0 + 320} ${x0 + 620},${y0 + 400} ${x0 + 460},${y0 + 455}" fill="#B65638"/>`;
  body += `<polygon points="${x0 + 380},${y0 + 390} ${x0 + 470},${y0 + 350} ${x0 + 560},${y0 + 392} ${x0 + 470},${y0 + 430}" fill="#AC4E32"/>`;
  body += `<g transform="translate(${x0 + 560} ${y0 + 372})">${OUTBACK.redrock(0, 1)}</g>`;
  body += `<g transform="translate(${x0 + 350} ${y0 + 400})">${OUTBACK.spinifex(0, 1)}</g>`;
  girl.SUMMER.look = W;
  body += `<g transform="translate(${x0 + 160} ${y0 + 430}) scale(3.4)">${girl.idle(0)}</g>`;
  body += `<g transform="translate(${x0 + 440} ${y0 + 410})">${girl.idle(0)}</g>`;
  body += `<g transform="translate(${x0 + 510} ${y0 + 425})">${girl.walk(0.3)}</g>`;
  girl.SUMMER.look = null;
  body += `<g transform="translate(${x0 + 380} ${y0 + 420}) scale(1)">${girl.idle(0)}</g>`;
  body += `<text x="${x0 + 352}" y="${y0 + 452}" font-family="Bahnschrift, sans-serif" font-size="11" fill="#8C8270">normal</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * ROWS}" width="${PW * 2}" height="${PH * ROWS}"><defs>${DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, pick.length ? `ivy-sommer-${pick.join('-')}.svg` : 'ivy-sommer.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: PW * 2, height: PH * ROWS } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
