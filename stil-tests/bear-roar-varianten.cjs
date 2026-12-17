// Höhlenbärin brüllt die Säbelzahnkatze fort (plan.md 6d.7, neues Konzept, Phase 3): 3 Entwürfe als Standbilder.
// R1 auf allen vieren, Kopf vorgestreckt · R2 aufgerichtet auf den Hinterbeinen · R3 nur halb aus der Schlafpose hoch.
// Je Entwurf groß und in Spielgröße: die Bärin vor ihrer Mulde, das Junge hinter ihr, die Katze faucht von links, Ivy daneben.
// node bear-roar-varianten.cjs → bear-roar-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const S = require('./smilodon.cjs');
const Br = require('./bear.cjs');
girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];

const ROAR = { mouth: 1.45, eye: 'open' };
const V = {
  R1: { label: 'Auf allen vieren: steht auf, Kopf tief vorgestreckt, Maul weit auf (wie ein Angriff)',
    big: () => Br.pose({ head: ROAR, neck: -10, drop: 6, lean: -4, bob: 2, legs: { nf: [-8, 0], ff: [-4, 0], nb: [4, 0], fb: [6, 0] } }) },
  R2: { label: 'Aufgerichtet auf den Hinterbeinen: riesig, Vorderpfoten mit Krallen in der Luft (am meisten Wirkung, mehr Aufwand)',
    big: () => Br.rearPose({ head: ROAR, a: 58, neck: -42, arms: 10 }) },
  R3: { label: 'Halb hoch aus der Schlafpose: liegt noch, reißt den Kopf hoch und brüllt (wenig Aufwand, weniger Wirkung)',
    big: () => Br.sleepPose({ lift: 20, tilt: 24, push: 4, head: ROAR }) },
};
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(V);
const PW = 900, PH = 520;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
let body = '';
ids.forEach((id, i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E4E6E8"/><rect y="${PH - 90}" width="${PW}" height="90" fill="#B9B2A6"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(30 + id.length * 18, 34, V[id].label, 14)}
    <g transform="translate(260 ${PH - 110}) scale(2.1)">${V[id].big()}</g>
    <ellipse cx="740" cy="${PH - 40}" rx="120" ry="26" fill="#9E968A"/>
    <g transform="translate(560 ${PH - 24}) scale(-0.8 0.8)">${S.hiss(0.5)}</g>
    <g transform="translate(720 ${PH - 30}) scale(0.8)">${V[id].big()}</g>
    <g transform="translate(830 ${PH - 34}) scale(0.8)">${Br.cubWhimper(0.3)}</g>
    <g transform="translate(470 ${PH - 10}) scale(0.8)">${girl.idle(0)}</g>
    ${T(470, PH - 96, 'Spielgröße: Ivy, Katze faucht, Bärin vor der Mulde, Junges dahinter')}
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `bear-roar-varianten-${ids.join('-')}.svg` : 'bear-roar-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
