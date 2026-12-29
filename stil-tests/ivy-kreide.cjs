// Ivys Schutzanzug für die Kreidezeit (plan.md 6g.3): 4 Entwürfe A–D als Standbilder, Andre wählt.
// Je Feld: groß, in der Prallblase, und in Spielgröße (Stehen, Laufen) neben der normalen Ivy.
// node stil-tests/ivy-kreide.cjs → ivy-kreide.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const PW = 640, PH = 470, ids = Object.keys(girl.SUIT_LOOKS);
const fern = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${[-70, -42, -14, 14, 42, 70].map((a, i) => `<path d="M0 0 C-5 -12 -4 -24 0 -32 C4 -24 5 -12 0 0 Z" fill="${i % 2 ? '#3E7432' : '#4E8A3E'}" transform="rotate(${a})"/>`).join('')}</g>`;
function bubble(x, y) {
  const o = { bob: 0, roll: 4, near: { u: -5, lift: 3, tilt: 0 }, far: { u: 5, lift: 5, tilt: 0 }, armNear: -2.6, armFar: 2.8, tail: 22, ant: -8, headRot: 6, look: 1, glow: 1 };
  return `<ellipse cx="${x}" cy="${y + 104}" rx="84" ry="20" fill="#1E2A18" opacity="0.3"/><circle cx="${x}" cy="${y}" r="102" fill="${C.lens}" opacity="0.2"/>` +
    `<g transform="translate(${x} ${y}) rotate(-24) scale(1.45) translate(3 50)">${girl.pose(o).replace(/<ellipse cx="0" cy="0" rx="16"[^>]*>/, '')}</g>` +
    `<circle cx="${x}" cy="${y}" r="102" fill="${C.lens}" opacity="0.14"/><circle cx="${x}" cy="${y}" r="101" fill="none" stroke="#D8F3EF" stroke-width="3" opacity="0.85"/>` +
    [[-32, 62], [28, 98]].map(([a, b]) => { const p = (g, r) => [x + Math.cos(g * Math.PI / 180) * r, y + Math.sin(g * Math.PI / 180) * r], q = [p(a + 180, 88), p(a + 205, 88), p(a + 205, 78), p(a + 180, 81)]; void b; return `<polygon points="${q.map((v) => v.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="#FFFFFF" opacity="0.75"/>`; }).join('');
}
let body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#E8E2D4"/>`;
ids.forEach((id, i) => {
  const W = girl.SUIT_LOOKS[id], x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/><text x="${x0 + 22}" y="${y0 + 36}" font-family="Bahnschrift, sans-serif" font-size="17" fill="${C.ink}">${W.label}</text>`;
  body += `<polygon points="${x0 + 270},${y0 + 372} ${x0 + 445},${y0 + 285} ${x0 + 622},${y0 + 372} ${x0 + 445},${y0 + 457}" fill="#47693A"/><polygon points="${x0 + 350},${y0 + 372} ${x0 + 445},${y0 + 325} ${x0 + 545},${y0 + 372} ${x0 + 445},${y0 + 419}" fill="#40602F"/>`;
  body += fern(x0 + 585, y0 + 378, 1.1) + fern(x0 + 308, y0 + 378, 0.9);
  girl.WINTER.look = W;
  body += `<g transform="translate(${x0 + 150} ${y0 + 430}) scale(3.4)">${girl.idle(0)}</g>` + bubble(x0 + 445, y0 + 160);
  body += `<g transform="translate(${x0 + 445} ${y0 + 408})">${girl.idle(0)}</g><g transform="translate(${x0 + 520} ${y0 + 405})">${girl.walk(0.3)}</g>`;
  girl.WINTER.look = null;
  body += `<g transform="translate(${x0 + 370} ${y0 + 405})">${girl.idle(0)}</g><text x="${x0 + 350}" y="${y0 + 450}" font-family="Bahnschrift, sans-serif" font-size="11" fill="#8C8270">normal</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, 'ivy-kreide.svg'); fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const c = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx'); for (const d of fs.readdirSync(c)) { const p = path.join(c, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => { const b = await pw.chromium.launch(), pg = await b.newPage({ viewport: { width: PW * 2, height: PH * 2 } }); await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close(); })();
