// Futter für Eiszeit und Australien statt des Grasbüschels (Andre, 29. Dezember 2026: hebt sich kaum vom Boden ab, soll nach
// Futter aussehen): 4 Entwürfe auf echten Spielbildern. node futter-varianten.cjs → futter-varianten.png
const fs = require('fs'), path = require('path');
const fx = require('./fx.cjs');
const INK = '#2C3A44', LEAF = '#4E9A7E', LEAFD = '#2E7C74', LEAFL = '#8DBB6A';
const sh = (rx = 8) => `<ellipse rx="${rx}" ry="2.6" fill="${INK}" opacity="0.18"/>`;
const leaf = (x, y, r, l, c, w = 2.6) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 Q${-w} ${-l * 0.55} 0 ${-l} Q${w} ${-l * 0.55} 0 0 Z" fill="${c}"/>`;
// Rübe: rund, oben violett, unten hell, kräftige Blätter
const beet = `${sh(8)}${leaf(0, -11, -32, 9.5, LEAFD)}${leaf(0, -11, 30, 9.5, LEAF)}${leaf(0, -11, -2, 11.5, LEAFL)}
  <path d="M-7.4 -7 C-7.4 -11 -4 -12.6 0 -12.6 C4 -12.6 7.4 -11 7.4 -7 C7.4 -2.6 3.4 -0.4 0.6 0.8 C-3.4 -0.4 -7.4 -2.6 -7.4 -7 Z" fill="#F7EEDC"/>
  <path d="M-7.4 -7 C-7.4 -11 -4 -12.6 0 -12.6 C4 -12.6 7.4 -11 7.4 -7 Q4 -5 0 -6.2 Q-4 -7.4 -7.4 -7 Z" fill="#A8527E"/><path d="M-5.4 -8.6 Q-4.4 -11 -1.4 -11.4" stroke="#D07FA6" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
// Beeren: Zweig mit dicken Beeren und Blättern
const B = (x, y, c, r = 3.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - 1}" cy="${y - 1.1}" r="0.9" fill="#fff" opacity="0.7"/>`;
const berries = `${sh(9)}${leaf(-2, -8, -62, 10, LEAFD, 3)}${leaf(2, -8, 58, 10, LEAF, 3)}${leaf(0, -9, 4, 9, LEAFL, 3)}${B(-5, -3, '#7C3F86')}${B(5, -3, '#7C3F86')}${B(0, -2.6, '#A9529E')}${B(-2.6, -7.6, '#A9529E')}${B(2.8, -7.6, '#8E468F')}`;
// Möhren: Bund aus drei, rotes Band
const carrot = (r, c, d) => `<g transform="translate(0 -11) rotate(${r})"><path d="M-2.9 0 Q0 -2 2.9 0 L0.5 12 Q0 12.8 -0.5 12 Z" fill="${c}"/><path d="M-1.8 3 L0.4 3.4 M1.6 6 L-0.2 6.3" stroke="${d}" stroke-width="0.8" stroke-linecap="round"/></g>`;
const carrots = `${sh(8)}${leaf(0, -11, -30, 8, LEAFD)}${leaf(0, -11, 28, 8, LEAF)}${leaf(0, -11, 0, 10, LEAFL)}${carrot(30, '#E2703A', '#B9532A')}${carrot(-30, '#E2703A', '#B9532A')}${carrot(0, '#F08A45', '#C9622F')}`;
const V = [['jetzt', 'Grasbüschel', fx.grassFood(0)], ['A', 'Apfel wie auf den Inseln', fx.fruit(0)], ['B', 'Rübe', beet], ['C', 'Beerenzweig', berries], ['D', 'Möhrenbund', carrots]];
const T = path.join(__dirname, '../tools/shots/'), img = (n) => 'data:image/png;base64,' + fs.readFileSync(T + n).toString('base64');
// Hintergrund, Ausschnitt-Ecke (300×200) und Fußpunkt im Ausschnitt
const BG = [['food-steppe.png', 'Steppe'], ['food-steppe.png', 'Schnee'], ['food-outback.png', 'Outback']], CUT = JSON.parse(process.argv[2]), CS = +process.argv[3];
const RW = 1500, RH = 230, font = 'font-family="Trebuchet MS" fill="#2C3A44"';
let b = '', defs = '';
BG.forEach(([f], i) => { defs += `<image id="b${i}" href="${img(f)}" width="1280" height="720"/>`; });
V.forEach(([id, t, s], r) => {
  b += `<g transform="translate(0 ${r * RH})"><rect width="${RW}" height="${RH}" fill="#FBF3E4"/><text x="20" y="42" ${font} font-size="30" font-weight="bold">${id}</text><text x="20" y="70" ${font} font-size="17">${t}</text><g transform="translate(140 200) scale(5)">${s}</g>`;
  BG.forEach(([, n], i) => {
    const [x, y] = CUT[i], w = 400, k = 1.6;
    b += `<svg x="${270 + i * 410}" y="5" width="${w}" height="${RH - 10}"><g transform="scale(${k}) translate(${-x} ${-y})"><use href="#b${i}"/>${[[95, 72], [165, 92]].map(([a, c]) => `<g transform="translate(${x + a} ${y + c}) scale(${CS})">${s}</g>`).join('')}</g><text x="8" y="20" ${font} font-size="14">${n}</text></svg>`;
  });
  b += '</g>';
});
const H = V.length * RH, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${RW}" height="${H}"><defs>${defs}</defs>${b}</svg>`;
(async () => {
  let pw; try { pw = require('playwright'); } catch { const c = path.join(process.env.LOCALAPPDATA || '', 'npm-cache/_npx'); pw = require(fs.readdirSync(c).map((d) => path.join(c, d, 'node_modules/playwright')).find((d) => fs.existsSync(d))); }
  const { chromium } = pw, br = await chromium.launch(); const p = await br.newPage({ viewport: { width: RW, height: H } });
  await p.setContent(`<body style="margin:0">${svg}`); await p.screenshot({ path: path.join(__dirname, 'futter-varianten.png') }); await br.close();
})();
