// Beutelwolf-Junges (Aufzuchtstation, plan.md 7.0c): 4 Entwürfe als Standbilder. Wie saeugerjunge.cjs: die Eltern-Figur (Aussehen G)
// mit großem Kopf, großen Knopfaugen, kurzen Beinen, kurzem Rumpf und Schwanz, kleiner gezeichnet (Faktoren auf die Zahlen des Aussehens).
// Je Entwurf: groß stehend, sitzt/steht (idle), läuft, schläft, freut sich; unten in Spielgröße Baby, halbwüchsig, Mutter, Ivy.
// node thylacinebaby-entwuerfe.cjs → thylacinebaby-entwuerfe.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const T0 = require('./thylacine.cjs');

// mal: Faktoren auf die Zahlen von G; set: feste Werte; baby/teen: Zeichengröße
const G = T0.VARIANTS.G;
const DESIGNS = {
  A: { label: 'A: Kleiner Wolf, wie die Mutter, nur kindlich (Kopf groß, Beine kurz, 5 Streifen)', baby: 0.52, teen: 0.75,
    mal: { head: 1.4, button: 1.25, ears: 1.1, leg: 0.75, body: 0.78, stripes: 0.72 }, set: { tailK: 0.65, snout: 0.6 } },
  B: { label: 'B: Knuddel, rund, sehr großer Kopf, ganz kurze Schnauze, nur 4 breite Streifen', baby: 0.48, teen: 0.72,
    mal: { head: 1.6, button: 1.4, ears: 1.0, leg: 0.7, body: 0.72, stripes: 0.58, sw: 1.15 }, set: { tailK: 0.55, round: true, snout: 0.5, noBrow: true, earDx: -0.8 } },
  C: { label: 'C: Tapsig, lange Beine, große Ohren (wie ein Welpe im Wachsen)', baby: 0.52, teen: 0.75,
    mal: { head: 1.45, button: 1.3, ears: 1.3, leg: 0.95, body: 0.74, stripes: 0.72 }, set: { tailK: 0.6, snout: 0.62 } },
  D: { label: 'D: Weich und hell, blasse Streifen, heller Kopf (Fell noch wie Flaum)', baby: 0.5, teen: 0.74,
    mal: { head: 1.5, button: 1.35, ears: 1.2, leg: 0.78, body: 0.76, stripes: 0.72 },
    set: { tailK: 0.6, snout: 0.55, fur: G.furL, furD: G.fur, stripe: '#8E7254', mask: '#F2E6D2', belly: '#F6ECDC' } },
};
const look = (d, teen) => { const L = { ...d.set };
  for (const [k, x] of Object.entries(d.mal)) { const m = teen ? 1 + (x - 1) * 0.45 : x; L[k] = k === 'stripes' ? Math.round(G[k] * m) : G[k] * m; }
  if (teen && d.set.fur) { L.fur = G.fur; L.furD = G.furD; L.stripe = G.stripe; L.mask = G.mask; L.belly = G.belly; }   // halbwüchsig: Fell schon wie die Mutter
  if (teen) { L.tailK = 1 + (d.set.tailK - 1) * 0.45; L.snout = 1 + (d.set.snout - 1) * 0.45; }
  return L; };
const draw = (d, teen, svgFn) => { T0.setLook(look(d, teen)); const s = `<g transform="scale(${teen ? d.teen : d.baby})">${svgFn()}</g>`; T0.setLook({}); return s; };

const PW = 900, PH = 560, GY = PH - 110;
const T = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
let body = '';
Object.entries(DESIGNS).forEach(([id, d], i) => {
  T0.VARIANT.id = 'G';
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const B = (fn, teen = false) => draw(d, teen, fn);
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    ${T(50, 34, d.label, 14)}
    <g transform="translate(210 330) scale(4.2)">${B(() => T0.idle(0.1))}</g>
    ${T(470, 80, 'steht')}<g transform="translate(530 200) scale(2.6)">${B(() => T0.idle(0.5))}</g>
    ${T(700, 80, 'läuft')}<g transform="translate(760 200) scale(2.6)">${B(() => T0.walk(0.25))}</g>
    ${T(470, 236, 'schläft')}<g transform="translate(530 350) scale(2.6)">${B(() => T0.sleep(0.2))}</g>
    ${T(700, 236, 'freut sich')}<g transform="translate(760 350) scale(2.6)">${B(() => T0.joy(0.35))}</g>
    <g transform="translate(90 ${PH - 26}) scale(0.8)">${B(() => T0.idle(0.1))}</g>
    <g transform="translate(210 ${PH - 26}) scale(0.8)">${B(() => T0.idle(0.1), true)}</g>
    <g transform="translate(370 ${PH - 26}) scale(0.8)">${T0.idle(0.1)}</g>
    <g transform="translate(500 ${PH - 26}) scale(0.8)">${girl.idle(0.1)}</g>
    <g transform="translate(640 ${PH - 26}) scale(0.8)">${B(() => T0.walk(0.6))}</g>
    <g transform="translate(700 ${PH - 26}) scale(-0.8 0.8)">${girl.walk(0.25)}</g>
    <g transform="translate(830 ${PH - 26}) scale(0.8)">${B(() => T0.sleep(0.5))}</g>
    ${T(14, PH - 6, 'Spielgröße: Baby, halbwüchsig, Mutter, Ivy; Junges läuft mit, schläft')}
  </g>`;
});
const W = 2 * PW, Hh = 2 * PH;
const out = path.join(__dirname, 'thylacinebaby-entwuerfe.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const dd of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, dd, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
