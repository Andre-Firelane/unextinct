// Landkrokodil (Aussehen D): Kandidaten für seltene (blau) und epische (lila) Varianten (plan.md 5.9). Andre wählt 2 + 2.
// Je Kandidat: groß im Stand, sonnend mit offenem Maul, und in Spielgröße neben dem normalen Landkrokodil.
// node quinkana-varianten-selten.cjs → quinkana-varianten-selten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const Q = require('./quinkana.cjs');

const CAND = [
  ['S1', 'rare', 'Sand-Krokodil: helles Ocker mit braunen Bändern', { c: { back: '#C2A06A', backL: '#D6B884', flank: '#A68450', belly: '#F0E2C0', scute: '#8A6A3C', legD: '#8A6A3C' }, bands: '#7A5530' }],
  ['S2', 'rare', 'Dunkel-Krokodil: fast schwarz-oliv, blassgelbe Bänder', { c: { back: '#3E4234', backL: '#4E5442', flank: '#2E3226', belly: '#CFCB9E', scute: '#2A2E22', legD: '#2A2E22' }, bands: '#C8C078' }],
  ['S3', 'rare', 'Rostrücken: graugrün, rostrote Rückenplatten und Kamm', { c: { scute: '#B85A34' } }],
  ['S4', 'rare', 'Tüpfel-Krokodil: oliv mit dunklen Tupfen statt Bändern', { c: { back: '#7E7E52', backL: '#969668', flank: '#62623E', scute: '#4E4E30', legD: '#4E4E30' }, bands: false, spots: '#3E3E24' }],
  ['S5', 'rare', 'Schiefer-Krokodil: blaugrau, heller Bauch', { c: { back: '#66727E', backL: '#7E8A96', flank: '#525C66', belly: '#DCDCD4', scute: '#444C56', legD: '#444C56' }, bands: '#4A545E' }],
  ['E1', 'epic', 'Albino: weiß, rosa Augen und rosa Schimmer', { c: { back: '#F0ECE4', backL: '#FFFFFF', flank: '#DED6CC', belly: '#FFFFFF', scute: '#E8C8C4', legD: '#D8CEC2', eye: '#E87A8A' }, bands: false }],
  ['E2', 'epic', 'Gold-Krokodil: goldgelb mit dunklen Bändern', { c: { back: '#D8A43A', backL: '#ECC060', flank: '#B4842A', belly: '#F6E6B4', scute: '#8A5E1C', legD: '#8A5E1C', eye: '#F6F0D0' }, bands: '#6A4416' }],
  ['E3', 'epic', 'Nacht-Krokodil: tiefblau, türkise Augen und helle Tupfen', { c: { back: '#2E3A5A', backL: '#3E4C70', flank: '#222C46', belly: '#A8B4CC', scute: '#1C2440', legD: '#1C2440', eye: '#6FE6E0' }, bands: false, spots: '#9ED8E8' }],
  ['E4', 'epic', 'Riesen-Krokodil: dunkel und massig, deutlich größer', { c: { back: '#4E5640', backL: '#5E6850', flank: '#3E4432', scute: '#30362A', legD: '#30362A' }, bands: '#2E3426' }, 1.25],
  ['E5', 'epic', 'Tiger-Krokodil: orange mit schwarzen Bändern', { c: { back: '#D07A34', backL: '#E4964E', flank: '#AE5E22', belly: '#F4DEC0', scute: '#4A2A14', legD: '#4A2A14' }, bands: '#2E1E14' }],
];
const PW = 600, PH = 330;
const COL = { rare: '#4F8FD6', epic: '#9A6FD0' };
let body = '';
CAND.forEach(([id, tier, label, look, size = 1], i) => {
  const x0 = (i % 3) * PW, y0 = Math.floor(i / 3) * PH;
  Q.setLook(); const normal = Q.POSES.stand();
  Q.setLook(look);
  const sz = (svg, k) => `<g transform="scale(${k})">${svg}</g>`;
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${PH - 60}" width="${PW}" height="60" fill="#D9A97A"/>
    <rect width="${PW}" height="8" fill="${COL[tier]}"/><rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="16" y="38" font-family="Trebuchet MS, Arial" font-size="24" font-weight="bold" fill="${COL[tier]}">${id}</text>
    <text x="60" y="36" font-family="Trebuchet MS, Arial" font-size="13" fill="#2C3A44">${label}</text>
    <g transform="translate(170 175) scale(2.2)">${sz(Q.POSES.stand(), size)}</g>
    <g transform="translate(470 120) scale(1.1)">${sz(Q.POSES.bask(), size)}</g>
    <g transform="translate(300 ${PH - 22}) scale(${0.8 * Q.SIZE})">${normal}</g>
    <g transform="translate(470 ${PH - 22}) scale(${0.8 * Q.SIZE})">${sz(Q.POSES.stand(), size)}</g>
    <text x="300" y="${PH - 4}" font-family="Trebuchet MS, Arial" font-size="11" fill="#2C3A44">Spielgröße: normal, ${id}</text></g>`;
});
Q.setLook();
const W = 3 * PW, Hh = Math.ceil(CAND.length / 3) * PH;
const out = path.join(__dirname, 'quinkana-varianten-selten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
