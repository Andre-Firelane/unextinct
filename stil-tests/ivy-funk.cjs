// Ivy: Porträt fürs Funkfenster (Box 100x100, Blick schräg nach rechts wie Prof. Noah), Entwürfe A–D, normal + Winter (B2).
// Kein Mund-Öffnen: beim Sprechen nur leicht nicken und blinzeln. node ivy-funk.cjs → ivy-funk.png
const fs = require('fs'), path = require('path');
const { C } = require('./chars.cjs');
const P = require('./prof.cjs').C;
const W = { coat: '#F2883A', coatD: '#D16C24', fur: '#F1E6D0', furD: '#D9CBB0', mitt: '#3E9E9A' };
// Australien (Look D, stil-tests/girl.cjs SUMMER_LOOKS.D): Strohhut, helles Hemd, türkises Halstuch, keine Brille
const SU = { hatC: '#E8CB7E', hatD: '#C9A85A', band: '#E9876D', shirt: '#F1E6D0', shirtD: '#D9CBB0', neck: '#3E9E9A', neckD: '#2E7C74' };
const SET = { set: '#3B4F63', setL: '#4E6378' };

const VARIANTS = {
  A: { label: 'A  wie im Spiel: Brille auf der Stirn, Zopf' },
  B: { label: 'B  wie A, mit Headset (passt zu Noah)', headset: true },
  C: { label: 'C  Hand am Ohr (wie beim Lauschen im Spiel)', hand: true },
  D: { label: 'D  größerer Kopf, große Augen, keck', big: true },
};

function body(wi, su) {
  if (su) return `<path d="M8 100 C10 88 18 81 32 79 L68 79 C82 81 91 88 93 100 Z" fill="${SU.shirt}"/>
    <path d="M8 100 C10 88 18 81 32 79 L40 79 L43 100 Z" fill="${C.ochre}"/>
    <path d="M60 79 L68 79 C82 81 91 88 93 100 L59 100 Z" fill="${C.ochreD}"/>
    <path d="M22 86 L32 86 L32 94 L22 94 Z" fill="${C.ochreD}"/>
    <rect x="44" y="64" width="12" height="15" fill="${C.skinD}"/>
    <path d="M38 76 L62 76 L63 82 L37 82 Z" fill="${SU.neck}"/>
    <path d="M44 81 L56 81 L50 94 Z" fill="${SU.neckD}"/>
    <path d="M14 98 L18 84 L22 83 L19 99 Z" fill="${C.coralD}"/>`;
  if (wi) return `<path d="M6 100 C8 88 17 80 31 78 L69 78 C83 80 92 88 94 100 Z" fill="${W.coat}"/>
    <path d="M62 78 L69 78 C83 80 92 88 94 100 L74 100 Z" fill="${W.coatD}"/>
    <path d="M50.5 82 L50.5 100" stroke="${W.coatD}" stroke-width="1.6"/>
    <path d="M30 80 C38 74 62 74 70 80 L66 86 C58 81 42 81 34 86 Z" fill="${W.fur}"/>`;
  return `<path d="M8 100 C10 88 18 81 32 79 L68 79 C82 81 91 88 93 100 Z" fill="${C.teal}"/>
    <path d="M8 100 C10 88 18 81 32 79 L40 79 L43 100 Z" fill="${C.ochre}"/>
    <path d="M60 79 L68 79 C82 81 91 88 93 100 L59 100 Z" fill="${C.ochreD}"/>
    <path d="M22 86 L32 86 L32 94 L22 94 Z" fill="${C.ochreD}"/>
    <path d="M40 79 L50 86 L60 79 L57 77 L43 77 Z" fill="${C.tealD}"/>
    <path d="M14 98 L18 84 L22 83 L19 99 Z" fill="${C.coralD}"/>
    <rect x="44" y="64" width="12" height="15" fill="${C.skinD}"/>`;
}

// o: v (Variante), winter, nod (Kopf neigen), blink
function portrait(o = {}) {
  const V = VARIANTS[o.v || 'A'], wi = !!o.winter, su = !wi && !!o.summer, big = !!V.big;
  const k = big ? 1.12 : 1;                      // größerer Kopf: um die Kopfmitte skaliert
  const ex = big ? 1.3 : 1;                      // größere Augen
  const eyes = o.blink
    ? `<path d="M51.5 48 Q54 50 56.5 48 M63.5 48 Q66 50 68.5 48" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>`
    : `<ellipse cx="54" cy="48" rx="${2.4 * ex}" ry="${3.2 * ex}" fill="${C.ink}"/>
       <ellipse cx="66" cy="48" rx="${2.2 * ex}" ry="${3.1 * ex}" fill="${C.ink}"/>
       <circle cx="${54.9 + 0.3 * ex}" cy="${46.8 - 0.4 * ex}" r="${0.9 * ex}" fill="#FFFFFF"/>
       <circle cx="${66.8 + 0.3 * ex}" cy="${46.8 - 0.4 * ex}" r="${0.8 * ex}" fill="#FFFFFF"/>
       <path d="M${56 + ex} ${45.5 - 1.4 * ex} L${57.6 + ex} ${44 - 1.4 * ex} M${67.8 + ex} ${45.5 - 1.4 * ex} L${69.4 + ex} ${44 - 1.4 * ex}" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  const brows = big
    ? `<path d="M49.5 39 Q53 36.2 57 37.4 M62 39.6 Q65.2 38.6 68.5 40" fill="none" stroke="${C.hairD}" stroke-width="1.7" stroke-linecap="round"/>`
    : `<path d="M50 41.2 Q53.2 39 56.6 40.2 M62 40.2 Q65 39 67.8 40.8" fill="none" stroke="${C.hairD}" stroke-width="1.5" stroke-linecap="round"/>`;
  const mouth = big
    ? `<path d="M55 60.5 Q60.5 64.6 66 60" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>`
    : `<path d="M56 61 Q60 63.6 64 61" fill="none" stroke="${C.ink}" stroke-width="1.4" stroke-linecap="round"/>`;
  const goggles = wi || su ? '' : `<path d="M29.5 36 L72 32.5" stroke="${C.ink}" stroke-width="2.4"/>
    <circle cx="54.5" cy="33" r="6" fill="${C.ink}"/><circle cx="54.5" cy="33" r="4.1" fill="${C.lens}"/>
    <ellipse cx="67.5" cy="32.5" rx="4.4" ry="5.5" fill="${C.ink}"/><ellipse cx="67.5" cy="32.5" rx="2.8" ry="3.8" fill="${C.lens}"/>
    <circle cx="53.2" cy="31.6" r="1.3" fill="${C.cream}"/>`;
  const headset = V.headset ? `<path d="${wi ? 'M29 47 C24 4 78 2 75 38' : 'M30 47 C27 18 72 13 73 38'}" fill="none" stroke="${SET.set}" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="23" y="44" width="11" height="14" rx="4" fill="${SET.set}"/><rect x="24.5" y="46" width="3.8" height="10" rx="1.8" fill="${SET.setL}"/>
    <path d="M29 57 C31 66 42 68.5 52 65.5" fill="none" stroke="${SET.set}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="53" cy="65" r="2.5" fill="${C.coral}"/>` : '';
  const hand = V.hand ? `<path d="M2 100 L10 100 C14 86 20 72 30 60 L24 55 C14 66 6 82 2 100 Z" fill="${wi ? W.coatD : su ? SU.shirtD : C.tealD}"/>
    <circle cx="29" cy="52" r="${wi ? 6.2 : 5.6}" fill="${wi ? W.mitt : C.skin}"/>
    ${wi ? '' : `<path d="M27 46.5 L30 44 M30.5 47 L33.2 44.8 M33 49.5 L35.5 48" stroke="${C.skinD}" stroke-width="1.2" stroke-linecap="round"/>`}` : '';

  let head = '';
  if (wi) {
    // Kapuze mit Fellrand, kein Zopf und keine Haare außerhalb der Kapuze, nur der Pony
    head += `<path d="M20 74 C14 40 28 14 51 14 C74 14 86 38 80 72 Z" fill="${W.coat}"/>
      <path d="M62 16 C76 22 84 40 80 72 L72 72 C76 46 70 26 62 16 Z" fill="${W.coatD}"/>`;
  } else {
    head += `<path d="M33 30 C20 30 13 42 15 56 C16 64 19 70 23 77 C23 68 25 60 27 54 C29 44 31 38 37 34 Z" fill="${C.hair}"/>
      <path d="M27 40 C21 48 21 60 23 77 C22 66 24 58 27 52 Z" fill="${C.hairD}"/>`;
  }
  head += `<circle cx="50" cy="47" r="21" fill="${C.skin}"/>
    <path d="M62 30 A21 21 0 0 1 63 64 C69 56 69 38 62 30 Z" fill="${C.skinD}" opacity="0.5"/>`;
  if (!wi) head += `<ellipse cx="31" cy="50" rx="3.8" ry="5.4" fill="${C.skinD}"/>`;
  head += wi
    ? `<path d="M31 44 L33 35 L41 30 L59 30 L67 35 L70.5 44 C65 40 58 37 51 32 C47 36 42 38 37 39 L36 46 Z" fill="${C.hair}"/>
       <path d="M30.5 66 C26 38 36 27 51 27 C66 27 76 38 73 64" fill="none" stroke="${W.fur}" stroke-width="7" stroke-linecap="round"/>
       <path d="M30 56 L33.5 55 M30.5 45 L34 45.5 M34 35 L37 37 M42 29 L43.5 32 M51 27 L51 30.5 M60 29 L58.8 32.3 M67.5 33.5 L65 36 M72.5 43 L69 43.5 M73 54 L69.5 53.5" stroke="${W.furD}" stroke-width="1.1"/>`
    : `<path d="M29 50 L28 37 L34 29 L44 25 L56 25 L66 29 L72 37 L72 46 C66 41 58 37 51 31 C47 36 42 38 37 39 L36 50 L32 54 Z" fill="${C.hair}"/>
       <path d="M29 50 L28 37 L34 29 L37 39 L36 50 L32 54 Z" fill="${C.hairD}"/>
       <path d="M29 31 L32.5 29.6 L34.4 34.8 L31 36 Z" fill="${C.coral}"/>`;
  head += goggles + brows + eyes +
    `<path d="M62.5 51.5 L64.8 55.5 L62 56.2" fill="none" stroke="${C.skinD}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    mouth + `<circle cx="46.5" cy="56" r="3.6" fill="${C.coral}" opacity="0.45"/>` + headset;
  // Strohhut: breite, flache Krempe schräg über der Stirn, flacher Kopf mit Band, Flechtstriche
  if (su) head += `<ellipse cx="51" cy="31.5" rx="35" ry="8.6" fill="${SU.hatD}" transform="rotate(-6 51 31.5)"/>
    <ellipse cx="51" cy="30.3" rx="34" ry="7.6" fill="${SU.hatC}" transform="rotate(-6 51 30.3)"/>
    <path d="M33 30 L34.5 15 C42 12 60 11 68 13.5 L69.5 26 Z" fill="${SU.hatC}"/>
    <path d="M60 12.2 C64 12.4 66.5 12.8 68 13.5 L69.5 26 L61 27.5 Z" fill="${SU.hatD}"/>
    <path d="M33.6 24.5 L69 20.5 L69.5 26 L33 30 Z" fill="${SU.band}"/>
    ${[20, 30, 40, 52, 64, 76].map((x) => `<path d="M${x} ${37 - (x - 50) * 0.1} L${x + 4} ${31.5 - (x - 50) * 0.1}" stroke="${SU.hatD}" stroke-width="1" opacity="0.6"/>`).join('')}`;

  const nod = (o.nod || 0) + (big ? -3 : 0);
  // ganzes Bild etwas größer, damit der Kopf den Rahmen so füllt wie bei Prof. Noah
  return `<g transform="translate(50 64) scale(1.16) translate(-50 -60)">` + body(wi, su) +
    `<g transform="rotate(${nod} 50 72) translate(50 47) scale(${k}) translate(-50 -47)">${head}</g>` + hand + '</g>';
}

function radioBox(v, winter, line1, line2) {
  return `<div class="radio${winter ? ' w' : ''}"><div class="shadow"></div><div class="box"></div>
    <div class="text"><div class="l1">${line1}</div><div class="l2">${line2 || ''}</div></div>
    <svg class="waves" viewBox="0 0 34 34"><circle cx="8" cy="26" r="3.2" fill="${P.tealD}"/>
      <path d="M8 16 A10 10 0 0 1 18 26" fill="none" stroke="${P.tealD}" stroke-width="3" stroke-linecap="round"/>
      <path d="M8 7 A19 19 0 0 1 27 26" fill="none" stroke="${P.tealD}" stroke-width="3" stroke-linecap="round" opacity=".55"/></svg>
    <div class="next"></div>
    <div class="face"><div class="s"></div><div class="f"><svg viewBox="0 0 100 100">${portrait({ v, winter })}</svg></div></div>
    <div class="tag ivy">Ivy</div></div>`;
}

module.exports = { portrait, VARIANTS };

if (require.main === module) {
  const LINES = {
    A: ['Prof. Noah, hier war was Großes unterwegs!', ''],
    B: ['Geschafft! Ein Riesenhirsch!', ''],
    C: ['Schau mal, Polarlicht!', ''],
    D: ['Er gibt mir sein Ei…', ''],
  };
  const big = (v, winter) => `<svg viewBox="0 0 100 100" width="190" height="190" style="background:${P.bg};display:block">${portrait({ v, winter })}</svg>`;
  const rows = Object.keys(VARIANTS).map((v) => `<div class="row">
      <div class="lab">${VARIANTS[v].label}</div>
      <div class="pp">${big(v, false)}${big(v, true)}</div>
      <div class="mock">${radioBox(v, false, ...LINES[v])}</div>
    </div>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body{margin:0;width:1600px;background:#EDE3CF;font-family:'Bahnschrift','Segoe UI',sans-serif;color:${C.ink}}
  h1{font-size:26px;margin:18px 28px 4px}
  .row{display:flex;align-items:center;gap:28px;padding:16px 28px;border-top:1px solid #D8CBB0}
  .lab{width:260px;font-size:20px;font-weight:700}
  .pp{display:flex;gap:12px}
  .mock{position:relative;width:700px;height:170px}
  .radio{position:absolute;left:50px;top:24px;width:620px;height:128px}
  .shadow{position:absolute;left:14px;top:12px;right:-10px;bottom:-12px;background:${P.tealD};transform:rotate(1.3deg)}
  .box{position:absolute;inset:0;background:#FBF3E4;transform:rotate(-1.1deg)}
  .face{position:absolute;left:-26px;top:-14px;width:124px;height:124px;transform:rotate(2.6deg)}
  .face .s{position:absolute;inset:0;background:${C.ink};transform:translate(7px,7px) rotate(-3deg)}
  .face .f{position:absolute;inset:0;background:${P.bg};overflow:hidden}
  .face svg{position:absolute;left:0;top:0;width:124px;height:124px}
  .tag{position:absolute;left:84px;top:-18px;background:${P.coral};color:#FFF7EA;font-weight:700;font-size:22px;letter-spacing:2px;padding:3px 12px 4px;transform:rotate(-4deg)}
  .tag.ivy{background:${P.tealD}}
  .text{position:absolute;left:122px;right:46px;top:30px;transform:rotate(-1.1deg)}
  .l1{font-size:25px;font-weight:700;line-height:1.15}
  .l2{font-size:20px;line-height:1.25;margin-top:6px;opacity:.85}
  .waves{position:absolute;right:16px;top:14px;width:34px;height:34px;transform:rotate(-1.1deg)}
  .next{position:absolute;right:22px;bottom:14px;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-top:12px solid ${P.coral};transform:rotate(-1.1deg)}
  </style></head><body><h1>Ivy im Funk: Entwürfe A–D (links normal, rechts Winter)</h1>${rows}</body></html>`;
  fs.writeFileSync(path.join(__dirname, 'ivy-funk.html'), html);
  let pw; try { pw = require('playwright'); } catch {
    const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.readdirSync(cache)) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } }
  }
  (async () => {
    const b = await pw.chromium.launch(), pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
    await pg.goto('file:///' + path.join(__dirname, 'ivy-funk.html').split(path.sep).join('/'));
    await pg.screenshot({ path: path.join(__dirname, 'ivy-funk.png'), fullPage: true });
    await b.close(); console.log('ivy-funk.png');
  })();
}
