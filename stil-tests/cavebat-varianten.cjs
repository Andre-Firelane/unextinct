// Fledermäuse (Bärenhöhle, Phase 2): 4 Entwürfe als Standbilder. Je Entwurf groß: hängend, fliegend (Flügel oben/unten);
// dazu in Spielgröße eine Traube unter einer Felskante und ein auffliegender Schwarm neben Ivy und dem Bärenjungen,
// einmal hell und einmal im Dunkeln (wie im Spiel: nur Ivys Lichtkreis).
// node cavebat-varianten.cjs [A,C] → cavebat-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const Br = require('./bear.cjs');
const B = require('./cavebat.cjs');

girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(B.VARIANTS);
const PW = 900, PH = 560;
const T = (x, y, t, s = 12, c = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="${c}">${t}</text>`;
const rock = (x, y, w) => `<path d="M${x} ${y - 30} L${x + w} ${y - 34} L${x + w - 6} ${y} L${x + w * 0.55} ${y + 6} L${x + 8} ${y + 2} Z" fill="#5E5852"/><path d="M${x + 8} ${y + 2} L${x + w * 0.55} ${y + 6} L${x + w - 6} ${y} L${x + w - 10} ${y + 4} L${x + w * 0.5} ${y + 10} L${x + 14} ${y + 6} Z" fill="#46403C"/>`;
const cluster = (x, y, k, o = {}) => [[0, 0, -4], [11, 2, 3], [22, -1, -2], [6, 3, 6], [32, 2, 2]].map(([dx, dy, sw]) => `<g transform="translate(${x + dx * k} ${y + dy}) scale(${k})">${B.hang({ sway: sw, ...o })}</g>`).join('');
const swarm = (x, y, k, seed, o = {}) => {
  let s = seed, out = '';
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9; i++) out += `<g transform="translate(${x + (r() - 0.5) * 170} ${y + (r() - 0.5) * 80}) rotate(${(r() - 0.5) * 30}) scale(${k * (0.8 + r() * 0.35)})">${B.fly({ p: r(), ...o })}</g>`;
  return out;
};

let body = '';
ids.forEach((id, i) => {
  B.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4E6E8"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(30 + id.length * 18, 34, B.VARIANTS[id].label, 14)}
    ${rock(40, 100, 140)}
    <g transform="translate(110 108) scale(5)">${B.hang({})}</g>
    ${T(60, 330, 'hängt kopfüber (groß)')}
    <g transform="translate(330 170) scale(5)">${B.fly({ p: 0 })}</g>
    <g transform="translate(330 290) scale(5)">${B.fly({ p: 0.5 })}</g>
    ${T(270, 340, 'fliegt: Flügel oben / unten')}
    <rect x="470" y="60" width="410" height="280" fill="#B9B2A6"/>
    ${rock(500, 110, 170)}${cluster(530, 116, 1.3)}
    <g transform="translate(560 330) scale(0.8)">${girl.idle(0)}</g>
    <g transform="translate(640 330) scale(0.8)">${Br.cub({})}</g>
    ${swarm(780, 170, 1.3, 7 + i)}
    ${T(480, 356, 'Spielgröße, hell: Traube unter der Felskante, Schwarm fliegt auf')}
    <rect x="470" y="370" width="410" height="175" fill="#B9B2A6"/>
    ${rock(500, 410, 170)}${cluster(530, 416, 1.3)}
    <g transform="translate(600 535) scale(0.8)">${girl.idle(0)}</g>
    ${swarm(800, 450, 1.3, 31 + i)}
    <defs><radialGradient id="lamp${id}" cx="600" cy="480" r="120" gradientUnits="userSpaceOnUse"><stop offset="0.35" stop-color="#000"/><stop offset="1" stop-color="#FFF"/></radialGradient>
      <mask id="dark${id}"><rect x="470" y="370" width="410" height="175" fill="url(#lamp${id})"/></mask></defs>
    <rect x="470" y="370" width="410" height="175" fill="#0B0A0A" opacity="0.95" mask="url(#dark${id})"/>
    ${cluster(530, 416, 1.3, { eyesOnly: true })}${swarm(800, 450, 1.3, 31 + i, { eyesOnly: true })}
    ${T(30, 380, 'Im Dunkeln (rechts unten): außerhalb des Lichtkreises nur Umrisse,', 12)}
    ${T(30, 396, B.VARIANTS[id].glow ? 'die Augen leuchten und verraten sie.' : 'ohne Leuchtaugen sieht man sie dort kaum.', 12)}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `cavebat-varianten-${ids.join('-')}.svg` : 'cavebat-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
