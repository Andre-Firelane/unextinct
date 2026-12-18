// Vanessa Mc Daryn, Paläontologin (plan.md 7.0c, Fossilsuche): 4 Entwürfe A–D als Standbilder.
// Gewählt: A (Andre, 18. Dezember 2026).
// Gebaut wie die Leute der Zuflucht (worker.cjs). Je Feld groß von vorn (mit ihrem Werkzeug) und von hinten,
// dazu ein Feld mit allen in Spielgröße neben Ivy und Prof. Noah.
// node stil-tests/vanessa-varianten.cjs → stil-tests/vanessa-varianten.svg + .png (Playwright)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const W = require('./worker.cjs');

const ink = '#2C3A44';
// ---- Werkzeuge in der Hand (Ursprung = Hand) ----
const PROPS = {
  // Geologenhammer: Stiel schräg nach oben, Kopf mit Spitze
  hammer: () => `<g transform="rotate(-20)"><rect x="-1.6" y="-20" width="3.2" height="24" rx="1" fill="#8C6440"/>` +
    `<path d="M-9 -24 L7 -24 L12 -21.5 L7 -19 L-9 -19 Z" fill="#7E909A"/><path d="M-9 -21.5 L12 -21.5 L7 -19 L-9 -19 Z" fill="#5D6F7A"/></g>`,
  // Knochen (Oberschenkel), quer gehalten
  bone: () => `<g transform="rotate(-25)"><rect x="-13" y="-2.4" width="26" height="4.8" fill="#EADFC6"/>` +
    `<circle cx="-13" cy="-2.6" r="3.4" fill="#EADFC6"/><circle cx="-13" cy="2.6" r="3.4" fill="#EADFC6"/><circle cx="13" cy="-2.6" r="3.4" fill="#EADFC6"/><circle cx="13" cy="2.6" r="3.4" fill="#EADFC6"/>` +
    `<rect x="-13" y="0.6" width="26" height="1.8" fill="#CDBE9E"/><circle cx="13" cy="2.6" r="3.4" fill="#CDBE9E" opacity="0.6"/></g>`,
  // Pinsel und Lupe
  brush: () => `<g transform="rotate(-30)"><rect x="-1.3" y="-14" width="2.6" height="14" fill="#C96E56"/><rect x="-2" y="-17" width="4" height="3" fill="#7E909A"/>` +
    `<path d="M-2.4 -17 L-3 -23 L3 -23 L2.4 -17 Z" fill="#E8B84E"/></g>`,
  // Spitzhacke senkrecht, Kopf oben neben der Schulter
  pick: () => `<rect x="-1.7" y="-36" width="3.4" height="40" rx="1" fill="#8C6440"/>` +
    `<path d="M-15 -33 Q0 -41 15 -33 L15 -31 Q0 -37 -15 -31 Z" fill="#7E909A"/><rect x="-3" y="-38" width="6" height="6" fill="#5D6F7A"/>`,
};

// Feldweste mit Taschen (vorn über dem Hemd, hinten als Rücken)
const vestFront = (c, d) => `<path d="M-12 -73 L-4.5 -73 L-5.5 -40 L-13.8 -40 Z" fill="${c}"/><path d="M4 -73 L12 -73 L13.8 -40 L4.6 -40 Z" fill="${d}"/>` +
  `<rect x="-12" y="-62" width="6" height="6" fill="${d}"/><rect x="-12.6" y="-50" width="6.6" height="7" fill="${d}"/><rect x="6" y="-50" width="6.6" height="7" fill="${c}" opacity="0.5"/>`;
const vestBack = (c, d) => `<path d="M-12 -72 L12 -72 L13.8 -40 L-13.8 -40 Z" fill="${c}"/><path d="M1 -72 L12 -72 L13.8 -40 L1.5 -40 Z" fill="${d}" opacity="0.6"/>` +
  `<path d="M-9 -66 L9 -66" stroke="${d}" stroke-width="1.4"/>`;
// Halstuch (vorn als Dreieck unter dem Kinn)
const neckerchief = (c, d) => `<path d="M-6 -75 L8 -75 L1.5 -66 Z" fill="${c}"/><path d="M1.5 -75 L8 -75 L1.5 -66 Z" fill="${d}"/>`;

const LOOKS = {
  A: { label: 'Feldforscherin: Sonnenhut, rote Haare, Weste, Hammer',
    look: { coat: '#D8C090', coatD: '#BFA674', pants: '#6E7A52', pantsD: '#5A6542', hair: '#B5532E', hairD: '#8F4022', hs: 'pony',
      skin: ['#F3CDB0', '#E0B492'], hat: 'sun', hatC: '#E3CB92', hatD: '#C2A86C', hatBand: '#6B4A32', boots: '#6B4A32', bootsD: '#5A3E2A' },
    vest: ['#7A8A58', '#65734A'], prop: 'hammer' },
  B: { label: 'Grabungsleiterin: Schirmmütze, Jeans-Overall, Knochen',
    look: { overall: true, coat: '#4F7196', coatD: '#415D7C', pants: '#4F7196', pantsD: '#415D7C', hair: '#1E2A32', hairD: '#141C22', hs: 'bun',
      skin: ['#9E6A48', '#875A3C'], hat: 'cap', hatC: '#E8B84E', hatD: '#C89436', boots: '#8C6440', bootsD: '#6B4A32' },
    scarf: ['#E9876D', '#C96E56'], prop: 'bone' },
  C: { label: 'Professorin: graue Haare, Brille, Halstuch, Pinsel',
    look: { coat: '#C2704A', coatD: '#A45C3A', pants: '#B8A27A', pantsD: '#9C8862', hair: '#C9C2B4', hairD: '#A8A092', hs: 'bob',
      skin: ['#E2B48E', '#C99A74'], specs: true, boots: '#5A3E2A', bootsD: '#46301F' },
    vest: ['#D8C090', '#BFA674'], scarf: ['#3E9E9A', '#2E7C74'], prop: 'brush' },
  D: { label: 'Abenteurerin: Kopftuch, sandfarbener Overall, Spitzhacke',
    look: { overall: true, coat: '#CBB07E', coatD: '#AF9562', pants: '#CBB07E', pantsD: '#AF9562', hair: '#D9B45A', hairD: '#B8953F', hs: 'short',
      skin: ['#F0C8A8', '#DDAE8A'], hat: 'scarf', hatC: '#3E9E9A', hatD: '#2E7C74', hatDot: '#F7EEDC', boots: '#3B4F63', bootsD: '#2F4052' },
    prop: 'pick' },
};

// Vorn: Werkzeug in der nahen Hand vor der Brust (Spitzhacke seitlich aufgestützt), ferne Hand hängt
function front(id) {
  const V = LOOKS[id], L = { ...V.look, id: 'vanessa' + id };
  const near = V.prop === 'pick' ? [-20, -44] : [-3, -52];
  const mid = (V.vest ? vestFront(...V.vest) : '') + (V.scarf ? neckerchief(...V.scarf) : '');
  return W.front(L, { hands: { near, far: [17, -45] }, mid, after: (h) => `<g transform="translate(${h[0]} ${h[1]})">${PROPS[V.prop]()}</g>` });
}
function back(id) {
  const V = LOOKS[id], L = { ...V.look, id: 'vanessa' + id };
  return W.backV(L, { hands: { near: [-17, -45], far: [17, -45] }, after: V.vest ? vestBack(...V.vest) : '' });
}

const PW = 560, PH = 400, BIG = 2.2, COLS = 3;
const font = 'font-family="Trebuchet MS, Arial"';
const frame = (x0, y0, inner) => `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#D8CDB8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#B9A98C"/>
    ${inner}<rect width="${PW}" height="${PH}" fill="none" stroke="${ink}" stroke-width="2"/></g>`;
const ids = Object.keys(LOOKS);
let body = '';
ids.forEach((id, i) => {
  body += frame((i % COLS) * PW, Math.floor(i / COLS) * PH, `
    <text x="16" y="36" ${font} font-size="24" font-weight="bold" fill="${ink}">${id}</text>
    <text x="46" y="35" ${font} font-size="14" fill="${ink}">${LOOKS[id].label}</text>
    <g transform="translate(160 ${PH - 40}) scale(${BIG})">${front(id)}</g>
    <g transform="translate(400 ${PH - 40}) scale(${BIG})">${back(id)}</g>
    <text x="140" y="${PH - 12}" ${font} font-size="12" fill="${ink}">vorn</text><text x="380" y="${PH - 12}" ${font} font-size="12" fill="${ink}">hinten</text>`);
});
let row = '';
ids.forEach((id, i) => {
  row += `<g transform="translate(${50 + i * 82} ${PH - 40}) scale(1.2)">${front(id)}</g>
    <text x="${44 + i * 82}" y="${PH - 12}" ${font} font-size="13" fill="${ink}">${id}</text>`;
});
body += frame((ids.length % COLS) * PW, Math.floor(ids.length / COLS) * PH, `
  <text x="16" y="34" ${font} font-size="18" font-weight="bold" fill="${ink}">Spielgröße, mit Ivy und Prof. Noah</text>
  ${row}<g transform="translate(400 ${PH - 40}) scale(1.2)">${girl.idle(0)}</g><text x="388" y="${PH - 12}" ${font} font-size="13" fill="${ink}">Ivy</text>
  <g transform="translate(490 ${PH - 40}) scale(1.2)">${W.draw('ez', 'idle', 0)}</g><text x="470" y="${PH - 12}" ${font} font-size="13" fill="${ink}">Noah</text>`);
const SW = PW * COLS, SH = PH * Math.ceil((ids.length + 1) / COLS);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}"><defs>${DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, 'vanessa-varianten.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: SW, height: SH } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
