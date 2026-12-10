// Winterkleidung der Crew und von Prof. Noah (Eiszeit, plan.md 6d.6): oranger Polar-Anorak wie Ivy (B2). Entwurf zum Abnehmen.
// Oben normal, darunter im Winter; je Figur von vorn und von hinten. node stil-tests/crew-winter.cjs → crew-winter.png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const W = require('./worker.cjs');
const girl = require('./girl.cjs');
const IDS = ['ez', 'rA', 'rB', 'rC', 'rD', 'rE', 'rF'];
const NAMES = { ez: 'Prof. Noah', rA: 'rA', rB: 'rB', rC: 'rC', rD: 'rD', rE: 'rE', rF: 'rF' };
const CW = 175, S = 1.25, Wd = CW * (IDS.length + 1) + 20, H = 600;
let body = `<rect width="${Wd}" height="${H}" fill="#F6F1E6"/><rect y="215" width="${Wd}" height="${H - 215}" fill="#E9EEEF"/>`;
const txt = (x, y, t, s = 14) => `<text x="${x}" y="${y}" font-family="Bahnschrift, sans-serif" font-size="${s}" fill="#2C3A44">${t}</text>`;
body += txt(14, 26, 'normal', 15) + txt(14, 240, 'Eiszeit: oranger Polar-Anorak wie Ivy', 15);
IDS.forEach((id, i) => {
  const x = 70 + i * CW, idle = W.LOOKS[id].anims.idle ? 'idle' : 'walk', back = W.LOOKS[id].anims.idleBack ? 'idleBack' : 'walkBack';
  body += `<g transform="translate(${x} 195) scale(${S})">${W.draw(id, idle, 0)}</g>` + txt(x - 20, 210, NAMES[id], 12);
  W.WINTER.on = true;
  body += `<g transform="translate(${x} 410) scale(${S})">${W.draw(id, idle, 0)}</g>`;
  body += `<g transform="translate(${x + 40} 575) scale(${S})">${W.draw(id, back, 0)}</g>`;
  W.WINTER.on = false;
});
// Ivy zum Vergleich
const ix = 70 + IDS.length * CW;
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
body += `<g transform="translate(${ix} 410) scale(${S * 0.95})">${girl.idle(0)}</g><g transform="translate(${ix + 40} 575) scale(${S * 0.95})">${girl.idleBack(0)}</g>` + txt(ix - 10, 600 - 8, 'Ivy', 12);
girl.WINTER.look = null;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${H}" width="${Wd}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, 'crew-winter.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: Wd, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
