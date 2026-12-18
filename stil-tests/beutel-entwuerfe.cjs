// Beutel (Arten-Bonus des Kängurus, plan.md): 4 Entwürfe A–D, Ivy trägt vorn am Bauch einen Beutel, ein Dodo-Junges schaut heraus.
// Je Feld: groß, daneben in Spielgröße (stehen, laufen) und von hinten. Andre wählt.
// node stil-tests/beutel-entwuerfe.cjs → beutel-entwuerfe.svg + .png (Playwright)
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const baby = require('./dodobaby.cjs');

const f = (v) => +v.toFixed(2);
// Junges: Fußpunkt (bx, by), Größe s; nur der obere Teil schaut über den Rand
const kid = (bx, by, s, p = 0.3) => `<g transform="translate(${bx} ${by}) scale(${s})">${baby.babyIdle(p)}</g>`;

// Jeder Entwurf: back = hinter dem Jungen (Öffnung innen), front = vor dem Jungen (Beutel), strap = Gurte (vor dem Jungen, unter dem Arm)
const LOOKS = {
  A: { label: 'A  Bauchtasche aus Leder: Halbmond, Nähte, Gurt um die Hüfte',
    back: `<ellipse cx="1" cy="-49" rx="9.5" ry="2.6" fill="#5E3A22"/>`,
    front: `<path d="M-9.5 -49.5 Q1 -47 11.5 -49.5 L12 -42 Q11 -33 1.5 -32.5 Q-8 -33 -9.5 -41 Z" fill="#B9773F"/>
      <path d="M-9.5 -49.5 Q1 -47 11.5 -49.5 L11.6 -47.6 Q1 -45 -9.4 -47.6 Z" fill="#9A5E2E"/>
      <path d="M-7.5 -45 Q-7 -35 1.5 -34.5 Q10 -35 10.2 -45" fill="none" stroke="#E7C48F" stroke-width="0.6" stroke-dasharray="1.2 1"/>
      <path d="M5 -44 L10.8 -44.5 L10.6 -36 Q8 -34 5.2 -34.6 Z" fill="#9A5E2E" opacity="0.5"/>`,
    strap: `<path d="M-11 -40 L-9.4 -40.5 M11.6 -40.5 L12.5 -40" stroke="#7A4A26" stroke-width="2"/>` },
  B: { label: 'B  Tragetuch: türkises Tuch schräg über die Schulter, Junges vorn im Knoten',
    back: `<ellipse cx="1.5" cy="-48.5" rx="9" ry="2.4" fill="#1F5E58"/>`,
    front: `<path d="M-10 -48.5 Q1.5 -45.5 12 -48.5 Q12.5 -38 6 -34 Q1 -32 -4 -34 Q-10.5 -37 -10 -48.5 Z" fill="#3E9E9A"/>
      <path d="M-8 -44 Q1 -40 10.5 -44 M-6 -39 Q2 -36 9 -39" fill="none" stroke="#2E7C74" stroke-width="0.9"/>
      <path d="M-10 -48.5 Q1.5 -45.5 12 -48.5" fill="none" stroke="#7CC7BF" stroke-width="1.4"/>`,
    strap: `<path d="M8 -64 L11.5 -62 L-6 -45 L-10 -46.5 Z" fill="#3E9E9A"/><path d="M8 -64 L11.5 -62 L-6 -45" fill="none" stroke="#2E7C74" stroke-width="0.7"/>
      <path d="M-11 -48 L-7 -50 L-6 -45 L-10 -44 Z" fill="#2E7C74"/>` },
  C: { label: 'C  Tragekapsel von Prof. Noah: helle Schale, Licht, 2 Gurte',
    back: `<ellipse cx="1" cy="-49" rx="9.2" ry="2.6" fill="#2C3A44"/>`,
    front: `<path d="M-9.5 -49 Q1 -46.5 11.5 -49 L11.5 -41 Q10.5 -32.5 1 -32.5 Q-8.5 -32.5 -9.5 -41 Z" fill="#F4EEDF"/>
      <path d="M4 -48 Q8 -47.6 11.5 -49 L11.5 -41 Q10.5 -32.5 4 -32.8 Z" fill="#DCD3BE"/>
      <path d="M-9.5 -49 Q1 -46.5 11.5 -49" fill="none" stroke="#3E9E9A" stroke-width="1.8"/>
      <path d="M-8.2 -38 Q1 -35.6 10.6 -38" fill="none" stroke="#3E9E9A" stroke-width="1"/>
      <circle cx="7.6" cy="-42.2" r="1.6" fill="#7FE0DA"/><circle cx="7.6" cy="-42.2" r="3" fill="#7FE0DA" opacity="0.3"/>`,
    strap: `<path d="M-8.5 -63.5 L-6 -63.8 L-7.6 -48.5 L-9.8 -48.5 Z M6 -64 L8.6 -63.8 L10.8 -48.8 L8.4 -48.2 Z" fill="#D6CEB8"/>` },
  D: { label: 'D  Plüschbeutel wie beim Känguru: Fell, heller Rand',
    back: `<ellipse cx="1" cy="-48" rx="9.6" ry="3" fill="#8A5A36"/>`,
    front: `<path d="M-10 -48 Q1 -43.5 12 -48 Q13 -39 9 -34.5 Q2 -30.5 -5 -33.5 Q-11 -37 -10 -48 Z" fill="#D9A46A"/>
      <path d="M-10 -48 Q1 -43.5 12 -48 Q11.8 -46 11.2 -45 Q1 -41 -9.6 -45.2 Z" fill="#F1D9B0"/>
      <path d="M6 -42 Q12 -42 11.5 -38 Q10 -33.5 5 -32.6 Q8 -37 6 -42 Z" fill="#C08A52"/>
      <path d="M-6 -41 l1 1.4 M-2 -38 l1 1.4 M3 -40 l1 1.4 M-4 -35.5 l1 1.2" stroke="#C08A52" stroke-width="0.7" stroke-linecap="round"/>`,
    strap: `<path d="M-8.5 -63.5 L-6.5 -64 L-8.6 -46.6 L-10.2 -47 Z M5.5 -64.5 L7.5 -64.3 L11.4 -46.6 L9.8 -46.2 Z" fill="#8A5A36"/>` },
};

// Beutel in Ivys Bild einsetzen: nach dem Oberkörper (Gurt des Rucksacks), vor dem vorderen Arm; dreht sich mit dem Körper
const STRAP = 'M-9 -63.5 L-6 -63.8 L-5 -46 L-8 -46 Z';
function withPouch(svg, L, p) {
  const i = svg.indexOf(STRAP); if (i < 0) throw new Error('Ivy: Oberkörper nicht gefunden');
  const j = svg.indexOf('/>', i) + 2;
  return svg.slice(0, j) + L.strap + L.back + kid(1.2, -41.5, 0.5, p) + L.front + svg.slice(j);
}
// von hinten: nur die Gurte sieht man (kein Beutel, das Junge ist vorn)
function backStraps(svg, L, id) {
  const s = { A: `<path d="M-11 -40 L11 -40" stroke="#7A4A26" stroke-width="2"/>`, B: `<path d="M-9 -63 L-5.5 -64 L11 -44 L8 -42.5 Z" fill="#3E9E9A"/>`,
    C: `<path d="M-7 -64 L-4.5 -64 L-4 -40 L-6.5 -40 Z M4.5 -64 L7 -64 L6.5 -40 L4 -40 Z" fill="#D6CEB8"/>`, D: '' }[id];
  return svg.replace(/<\/g>\s*$/, `${s}</g>`);
}

girl.SUMMER.look = girl.SUMMER_LOOKS[girl.SUMMER_PICK];
const PW = 640, PH = 460;
let body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#E8E2D4"/>`;
Object.entries(LOOKS).forEach(([id, L], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/>`;
  body += `<text x="${x0 + 22}" y="${y0 + 36}" font-family="Bahnschrift, sans-serif" font-size="16" fill="${C.ink}">${L.label}</text>`;
  body += `<polygon points="${x0 + 330},${y0 + 405} ${x0 + 470},${y0 + 340} ${x0 + 610},${y0 + 405} ${x0 + 470},${y0 + 445}" fill="#E3C79A"/>`;
  body += `<g transform="translate(${x0 + 170} ${y0 + 425}) scale(3.6)">${withPouch(girl.idle(0), L, 0.3)}</g>`;
  body += `<g transform="translate(${x0 + 385} ${y0 + 410})">${withPouch(girl.idle(0.2), L, 0.1)}</g>`;
  body += `<g transform="translate(${x0 + 445} ${y0 + 420})">${withPouch(girl.walk(0.3), L, 0.6)}</g>`;
  body += `<g transform="translate(${x0 + 575} ${y0 + 405})">${girl.idleBack(0)}</g>`;
  girl.SUMMER.look = null;   // auf Inseln und in der Eiszeit ohne Sonnenkleidung
  body += `<g transform="translate(${x0 + 510} ${y0 + 412})">${withPouch(girl.idle(0), L, 0.5)}</g>`;
  girl.SUMMER.look = girl.SUMMER_LOOKS[girl.SUMMER_PICK];
  body += `<text x="${x0 + 470}" y="${y0 + 290}" font-family="Bahnschrift, sans-serif" font-size="11" fill="#8C8270" text-anchor="middle">Spielgröße: stehen, laufen, ohne Sonnenkleidung, von hinten</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${DEFS}${baby.DEFS.join ? baby.DEFS.join('') : baby.DEFS}</defs>${body}</svg>`;
const out = path.join(__dirname, 'beutel-entwuerfe.svg');
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: PW * 2, height: PH * 2 } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
