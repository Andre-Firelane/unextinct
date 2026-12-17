// Fackel und Feuerstelle (Bärenhöhle): 4 Entwürfe als Standbilder. Je Entwurf: Fackel groß (aus / brennt), Feuerstelle kalt
// und brennend, Ivy mit Fackel in Spielgröße neben der Säbelzahnkatze, dazu im Dunkeln mit warmem Licht (gegen den
// bisherigen kühlen Lichtkreis der Antenne).
// node torch-varianten.cjs [A,C] → torch-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const S = require('./smilodon.cjs');
const Br = require('./bear.cjs');
const Tc = require('./torch.cjs');
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(Tc.VARIANTS);
const PW = 900, PH = 560;
const T = (x, y, t, s = 12, c = '#2C3A44') => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="${c}">${t}</text>`;
// Ivy mit Fackel: Pose idle, Fackel an der vorderen Hand (HAND.near), leicht nach vorn geneigt
const ivyTorch = (x, y, k, p) => {
  const g = girl.idle(0), h = girl.HAND.near || [8, -40];
  return `<g transform="translate(${x} ${y}) scale(${k})">${g}<g transform="translate(${h[0]} ${h[1] + 2}) rotate(14)">${Tc.torch({ p })}</g></g>`;
};

let body = '';
ids.forEach((id, i) => {
  Tc.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const lightW = `<radialGradient id="warm${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFC27A" stop-opacity="0.55"/><stop offset="0.5" stop-color="#F08A3A" stop-opacity="0.22"/><stop offset="1" stop-color="#0B0A0A" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="hole${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0.3" stop-color="#000"/><stop offset="1" stop-color="#FFF"/></radialGradient>`;
  body += `<g transform="translate(${x0} ${y0})">
    <defs>${lightW}<mask id="m${id}"><rect x="470" y="300" width="410" height="245" fill="#FFF"/><ellipse cx="610" cy="470" rx="190" ry="140" fill="url(#hole${id})"/></mask>
      <mask id="mc${id}"><rect x="470" y="300" width="410" height="245" fill="#FFF"/><ellipse cx="610" cy="470" rx="140" ry="105" fill="url(#hole${id})"/></mask></defs>
    <rect width="${PW}" height="${PH}" fill="#E4E6E8"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(30 + id.length * 18, 34, Tc.VARIANTS[id].label, 14)}
    <g transform="translate(70 250) scale(4) rotate(-6)">${Tc.torch({ lit: false })}</g>
    <g transform="translate(160 250) scale(4) rotate(6)">${Tc.torch({ p: 0.2 })}</g>
    ${T(60, 280, 'Fackel: aus / brennt (groß)')}
    <g transform="translate(330 200) scale(2.2)">${Tc.hearth({})}</g>
    <g transform="translate(330 380) scale(2.2)">${Tc.hearth({ lit: true, p: 0.4 })}</g>
    ${T(250, 270, 'Feuerstelle kalt (Glut, 2 Fackeln)')}${T(270, 450, 'Feuerstelle brennt')}
    <rect x="470" y="60" width="410" height="220" fill="#B9B2A6"/>
    <g transform="translate(540 230)">${Tc.hearth({ lit: false })}</g>
    ${ivyTorch(640, 250, 0.8, 0.6)}
    <g transform="translate(800 250) scale(0.8)">${S.hiss(0.5)}</g>
    ${T(480, 296, 'Spielgröße: Feuerstelle, Ivy mit Fackel, Katze faucht')}
    <rect x="470" y="300" width="410" height="245" fill="#7E766C"/>
    <g transform="translate(520 520)">${Tc.hearth({ lit: false })}</g>
    <g transform="translate(790 515) scale(0.8)">${Br.cubCower(0.2)}</g>
    ${ivyTorch(610, 525, 0.8, 0.1)}
    <rect x="470" y="300" width="205" height="245" fill="#0B0A0A" opacity="0.96" mask="url(#mc${id})"/>
    <rect x="675" y="300" width="205" height="245" fill="#0B0A0A" opacity="0.96" mask="url(#m${id})"/>
    <ellipse cx="620" cy="460" rx="190" ry="140" fill="url(#warm${id})" style="mix-blend-mode:screen"/>
    ${T(480, 316, 'links: bisheriger Lichtkreis (Antenne)', 11, '#E4E6E8')}${T(700, 316, 'rechts: warmes Fackellicht, größer', 11, '#FFD9A0')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `torch-varianten-${ids.join('-')}.svg` : 'torch-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
