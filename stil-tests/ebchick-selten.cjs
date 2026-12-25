// Küken des Elefantenvogels (Streifenküken, ebchick.cjs): Kandidaten für seltene (blau) und epische (lila) Küken
// (plan.md 4.8, Umbau 25. Dezember 2026: je tiefer man den Endling holt, desto eher ein seltenes Ei). Nur natürliche Farben.
// node ebchick-selten.cjs → ebchick-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const K = require('./ebchick.cjs');

const BASE = { ...K.V };
const CAND = [
  ['S1', 'rare', 'Dunkelflaum mit Tupfen: schokobraun, dunkle Punkte', { pattern: 'spots', down: '#7A5A40', downD: '#5E4430', downL: '#94745A', stripe: '#3A2A1E' }],
  ['S2', 'rare', 'Hellflaum mit Sprenkeln: cremeweiß, feine Punkte', { pattern: 'speckle', down: '#E6D6B8', downD: '#CDBB98', downL: '#F2E6CE', stripe: '#A8906C' }],
  ['S3', 'rare', 'Rostküken mit Querbändern', { pattern: 'bands', down: '#B8764A', downD: '#965A34', downL: '#CC9068', stripe: '#5E3A22' }],
  ['S4', 'rare', 'Aschgrau: breite schwarze Streifen', { pattern: 'wide', down: '#A09C96', downD: '#7E7A74', downL: '#BAB6B0', stripe: '#33312E' }],
  ['S5', 'rare', 'Tiefblauer Kopf mit dunklem Sattel', { pattern: 'saddle', stripe: '#4A3A2A', neck: '#6E9CC0', neckD: '#4E7EA6' }],
  ['E1', 'epic', 'Weißes Küken: ohne Muster, rosa Hals, rote Augen', { pattern: 'none', down: '#F2EEE6', downD: '#DCD6CA', downL: '#FFFFFF', stripe: '#D8CFC0', neck: '#E8C6C2', neckD: '#D4A8A4', beak: '#C8A89A', leg: '#D8BFB4', legD: '#BFA498', eye: '#C8402E' }],
  ['E2', 'epic', 'Schwarzes Küken: blauschwarzer Hals, helle Tupfen', { pattern: 'spots', down: '#3A3430', downD: '#26221F', downL: '#4E4844', stripe: '#B8AC9A', neck: '#3E5068', neckD: '#2C3A4E', eye: '#E8B83A' }],
  ['E3', 'epic', 'Goldflaum mit braunem Sattel', { pattern: 'saddle', down: '#E2B85A', downD: '#C2963C', downL: '#F2D488', stripe: '#7A5422' }],
  ['E4', 'epic', 'Türkishals: dunkler Flaum, helle Sprenkel', { pattern: 'speckle', down: '#6E5A46', downD: '#544434', downL: '#86705A', stripe: '#D8C8A8', neck: '#4CB4B0', neckD: '#2E9490' }],
  ['E5', 'epic', 'Silberküken mit weißen Querbändern', { pattern: 'bands', down: '#B4BAC0', downD: '#949AA2', downL: '#CED4DA', stripe: '#F4F6F8', neck: '#C4D0DA', neckD: '#A4B2BE' }],
];
const PW = 600, PH = 330;
const COL = { rare: '#4F8FD6', epic: '#9A6FD0' };
const set = (look) => { Object.assign(K.V, BASE, look); };
let body = '';
CAND.forEach(([id, tier, label, look], i) => {
  set(look);
  const x0 = (i % 3) * PW, y0 = Math.floor(i / 3) * PH;
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#E9DCC4"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#B98A62"/>
    <rect width="${PW}" height="8" fill="${COL[tier]}"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="16" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="${COL[tier]}">${id}</text>
    <text x="60" y="36" font-family="Trebuchet MS, Arial" font-size="14" fill="#2C3A44">${label}</text>
    <g transform="translate(220 ${PH - 45}) scale(3.6)">${K.pose({})}</g>
    <g transform="translate(450 ${PH - 45}) scale(2)">${K.joy(0.25)}</g>
    <g transform="translate(550 ${PH - 45}) scale(1)">${K.pose({})}</g></g>`;
});
set({});
const W = 3 * PW, Hh = Math.ceil(CAND.length / 3) * PH;
const out = path.join(__dirname, 'ebchick-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
