// Riesenkänguru (Aussehen A): Kandidaten für seltene (blau) und epische (lila) Varianten (plan.md 5.9). Andre wählt 2 + 2.
// Je Kandidat: groß im Stand, im Sprung, und in Spielgröße neben dem normalen Känguru.
// node kangaroo-varianten-selten.cjs → kangaroo-varianten-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const K = require('./kangaroo.cjs');

// mit Argument „gewählt“: nur die gewählten Varianten aus RARE (kangaroo.cjs) → kangaroo-varianten-gewaehlt.png
const PICKED = process.argv[2] === 'gewählt' || process.argv[2] === 'gewaehlt';
const CAND0 = [
  ['S1', 'rare', 'Grau-Riese: blaugrau, dunkle Ohrspitzen, größere Ohren', { fur: '#8A8C8E', furD: '#6C6E72', furL: '#A2A4A6', belly: '#E4E0D8', ear: '#D8B8AC', earTip: '#3A3634', ears: 1.18 }],
  ['S2', 'rare', 'Bänder-Känguru: rotbraun mit dunklen Querbändern auf dem Rücken', { bands: '#5A2E1C' }],
  ['S3', 'rare', 'Schwarzschwanz: sandfarben, schwarze Schwanzspitze und Ohrspitzen, langer Schwanz', { fur: '#CDA26E', furD: '#AC8454', furL: '#DDB886', belly: '#F2E4CC', tailTip: '#2E2420', earTip: '#2E2420', tail: 1.15 }],
  ['S4', 'rare', 'Rotnacken: grau mit rostrotem Nacken und Schultern', { fur: '#8E8A84', furD: '#706C66', furL: '#A6A29C', belly: '#E6E0D6', neck: '#B85A34' }],
  ['S5', 'rare', 'Langohr: blasses Ocker, sehr große Ohren', { fur: '#D4A47A', furD: '#B4865E', furL: '#E2BA94', belly: '#F6EADA', ears: 1.4 }],
  ['E1', 'epic', 'Weißes Känguru: ganz weiß, rosa Ohren und Nase', { fur: '#F2EEE6', furD: '#D8D2C6', furL: '#FFFFFF', belly: '#FFFFFF', ear: '#F0A8A8', skin: '#D88A86', paw: '#E8DCD0' }],
  ['E2', 'epic', 'Schwarzes Känguru: fast schwarz, silbrige Brust, etwas größer', { fur: '#34302E', furD: '#24201E', furL: '#4A4542', belly: '#A8A29A', ear: '#8A6A60', skin: '#1A1614', paw: '#1A1614' }, 1.12],
  ['E3', 'epic', 'Gelbfuß: grau, orangegelbe Beine und Arme, geringelter Schwanz', { fur: '#9A9690', furD: '#7C7872', furL: '#B2AEA8', belly: '#F0EADE', limb: '#E0A23C', limbD: '#BE842A', tailRings: '#5A4A3A', ear: '#E8B070', earTip: '#E0A23C' }],
  ['E4', 'epic', 'Sternen-Känguru: dunkles Rotbraun mit hellen Tupfen', { fur: '#8A4428', furD: '#6C321C', furL: '#A45A3A', spots: '#F2E2C8', tailTip: '#F2E2C8' }],
  ['E5', 'epic', 'Riesenbock: kräftig, breite Brust, dunkel rotbraun, deutlich größer', { fur: '#9A4A2C', furD: '#7A3620', furL: '#B46040', chest: 1.15, arms: 1.12, body: 1.06 }, 1.22],
];
const CAND = PICKED ? Object.entries(K.RARE).map(([id, r]) => [id, r.tier, r.name.de, r.look, r.size || 1]) : CAND0;
const PW = 600, PH = 360;
const COL = { rare: '#4F8FD6', epic: '#9A6FD0' };
let body = '';
CAND.forEach(([id, tier, label, look, size = 1], i) => {
  const x0 = (i % 3) * PW, y0 = Math.floor(i / 3) * PH;
  K.setLook(); const normal = K.POSES.stand();
  K.setLook(look);
  const sz = (svg, k) => `<g transform="scale(${k})">${svg}</g>`;
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${PH - 60}" width="${PW}" height="60" fill="#D9A97A"/>
    <rect width="${PW}" height="8" fill="${COL[tier]}"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="16" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="${COL[tier]}">${id}</text>
    <text x="60" y="36" font-family="Trebuchet MS, Arial" font-size="13" fill="#2C3A44">${label}</text>
    <g transform="translate(150 ${PH - 36}) scale(1.75)">${sz(K.POSES.stand(), size)}</g>
    <g transform="translate(350 ${PH - 150}) scale(0.95)">${sz(K.walk(0.5), size)}</g>
    <g transform="translate(400 ${PH - 26}) scale(0.8)">${normal}</g>
    <g transform="translate(510 ${PH - 26}) scale(0.8)">${sz(K.POSES.stand(), size)}</g>
    <text x="370" y="${PH - 6}" font-family="Trebuchet MS, Arial" font-size="11" fill="#2C3A44">Spielgröße: normal, ${id}</text></g>`;
});
K.setLook();
const W = Math.min(3, CAND.length) * PW, Hh = Math.ceil(CAND.length / 3) * PH;
const out = path.join(__dirname, PICKED ? 'kangaroo-varianten-gewaehlt.svg' : 'kangaroo-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
