// Hinweise auf die Höhlenbärin (plan.md 6d.7): Kratzspuren am Felsblock, Büschel Bärenhaar, bemalter Stein mit Bär
// (erzählt ohne Dialog, dass hier Menschen waren). Immer in dieser Reihenfolge, gleiche Schnittstelle wie
// stil-tests/endling-hinweise.cjs (Elefantenvogel): CLUES, ICONS, BOX.
// node stil-tests/baer-hinweise.cjs → stil-tests/baer-hinweise.svg + .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');

const f = (n) => Number((+n).toFixed(2));
const TEAL = '#3FC1B0';
const FUR = '#7A4C2E', FUR_D = '#5A3620', FUR_L = '#9A6A46';
const ROCK = '#7E858B', ROCK_L = '#9AA0A5', ROCK_D = '#636A70', SNOW = '#F1F4F4', SNOW_D = '#DCE3E6';
const OCHRE = '#A9442E', OCHRE_L = '#C4583C';
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${fill}"${extra}/>`;

// Schnee-Bodenstück (flache Raute) unter einem Hinweis, nur im Entwurfsbild
const ground = (w) => `<path d="M${-w} 0 L0 ${w / 2} L${w} 0 L0 ${-w / 2} Z" fill="${SNOW}"/><path d="M${-w} 0 L0 ${w / 2} L0 ${w / 2 + 6} L${-w} 6 Z" fill="${SNOW_D}"/><path d="M${w} 0 L0 ${w / 2} L0 ${w / 2 + 6} L${w} 6 Z" fill="#C9D3D8"/>`;
const star = (x, y, r) => `<path d="M${x} ${y - r} L${f(x + r * 0.22)} ${f(y - r * 0.22)} L${x + r} ${y} L${f(x + r * 0.22)} ${f(y + r * 0.22)} L${x} ${y + r} L${f(x - r * 0.22)} ${f(y + r * 0.22)} L${x - r} ${y} L${f(x - r * 0.22)} ${f(y - r * 0.22)} Z" fill="${TEAL}"/>`;
const glint = (pts) => pts.map(([x, y, r]) => star(x, y, r) + `<circle cx="${x}" cy="${y}" r="${r * 0.25}" fill="#FFFFFF"/>`).join('');

// 1 Kratzspuren: kantiger Felsblock mit Schneekappe, vier tiefe Krallenfurchen schräg über die Vorderseite, Haare darin
function claws() {
  let s = `<ellipse cx="0" cy="1" rx="34" ry="8" fill="${C.ink}" opacity="0.16"/>`;
  const P = [[-30, 0], [-32, -22], [-20, -46], [4, -52], [26, -40], [32, -14], [28, 0]];
  s += poly(P, ROCK);
  s += poly([[4, -52], [26, -40], [32, -14], [28, 0], [8, 0], [10, -30]], ROCK_D);                 // Schattenseite rechts
  s += poly([[-32, -22], [-20, -46], [4, -52], [10, -30], [-12, -26]], ROCK_L);                     // Licht oben links
  s += poly([[-21, -45], [3, -52], [25, -40], [14, -38], [0, -43], [-12, -40]], SNOW);              // Schneekappe
  s += poly([[-12, -40], [0, -43], [14, -38], [6, -36]], SNOW_D);
  // vier Furchen: dunkle Rinne mit heller Unterkante, oben breiter (die Kralle setzt an), unten dünn auslaufend
  for (let i = 0; i < 4; i++) {
    const x0 = -20 + i * 8.5, y0 = -36 + i * 1.5, x1 = x0 + 12, y1 = y0 + 30;
    s += `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="#3C4248" stroke-width="${3.4 - i * 0.2}" stroke-linecap="round"/>`;
    s += `<path d="M${x0 + 1.4} ${y0 + 1} L${x1 + 1} ${y1}" stroke="#B9BEC2" stroke-width="1" stroke-linecap="round" opacity="0.9"/>`;
  }
  // ein paar Bärenhaare, die an der Rinne hängen geblieben sind
  s += `<path d="M-10 -20 q-4 3 -6 9 M-9 -19 q-1 4 -4 8 M6 -14 q3 4 3 10" stroke="${FUR}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="-30" cy="1" rx="5" ry="1.8" fill="${SNOW}"/><ellipse cx="26" cy="1.5" rx="6" ry="2" fill="${SNOW}"/>`;   // Schnee am Fuß
  return s;
}

// 2 Haarbüschel: dunkelbraune, zottige Strähnen hängen an einem kahlen Zweig, der aus dem Schnee ragt; etwas Reif
function fur() {
  let s = `<ellipse cx="2" cy="1" rx="22" ry="5" fill="${C.ink}" opacity="0.14"/>`;
  // Zweig: aus dem Schnee, schräg, zwei Seitenäste
  s += `<path d="M-6 2 L-2 -18 L6 -36 M-2 -18 L-14 -30 M3 -30 L12 -40" stroke="#5E4434" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M-2 -18 L-14 -30" stroke="#5E4434" stroke-width="1.8" stroke-linecap="round"/>`;
  // Büschel: Haufen aus Strähnen um die Astgabel, unten zottig ausfransend
  const tuft = (cx, cy, w, h, col) => {
    let d = `M${cx - w} ${cy}`;
    for (let i = 0; i <= 6; i++) { const x = cx - w + (2 * w) * i / 6; d += ` L${f(x + (i % 2 ? 1.5 : -1))} ${f(cy + (i % 2 ? h : h * 0.55))}`; }
    d += ` L${cx + w} ${cy} Q${cx} ${cy - h * 0.7} ${cx - w} ${cy} Z`;
    return `<path d="${d}" fill="${col}"/>`;
  };
  s += tuft(-4, -22, 11, 15, FUR_D) + tuft(0, -26, 10, 14, FUR) + tuft(3, -24, 6, 11, FUR_L);
  s += `<path d="M-8 -21 l-3 9 M-3 -20 l-1 11 M2 -21 l2 10 M6 -22 l3 8" stroke="${FUR_D}" stroke-width="1.1" stroke-linecap="round"/>`;
  s += `<path d="M-6 -27 q3 -3 8 -1" stroke="#DDE6EA" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.8"/>`;   // Reif
  s += `<ellipse cx="-6" cy="2" rx="9" ry="2.6" fill="${SNOW}"/>`;   // Schnee um den Zweig
  return s;
}

// 3 bemalter Stein: flache Steinplatte, schräg angelehnt, mit rotem Bären und einer Hand (Ocker), Kanten bestoßen
function painting() {
  let s = `<ellipse cx="2" cy="1" rx="30" ry="7" fill="${C.ink}" opacity="0.16"/>`;
  s += poly([[-26, 0], [-28, -38], [-16, -52], [18, -54], [28, -34], [26, 0]], '#8E8478');            // Platte
  s += poly([[18, -54], [28, -34], [26, 0], [32, -2], [34, -32], [24, -52]], '#6F665C');               // Kante rechts
  s += poly([[-28, -38], [-16, -52], [18, -54], [24, -52], [12, -50], [-14, -48]], '#A79D90');          // Oberkante
  s += poly([[-14, -47], [8, -49], [-2, -45]], SNOW);                                                  // etwas Schnee oben
  // Bär im Profil (Blick nach links), einfache Strichfigur wie an der Höhlenwand
  s += `<path d="M-19 -20 L-15 -25 C-12 -28 -8 -29 -5 -30 C-2 -36 4 -38 9 -35 C14 -33 17 -29 17 -23 L17 -11 L13 -11 L13 -17 L2 -17 L1 -11 L-3 -11 L-3 -17 C-8 -17 -12 -18 -14 -19 Z" fill="${OCHRE}"/>`;
  s += `<circle cx="-7" cy="-30.5" r="2.3" fill="${OCHRE}"/><circle cx="-14" cy="-24.5" r="0.9" fill="#8E8478"/><path d="M-3 -11 l-1.5 1.2 M17 -11 l-1.5 1.2" stroke="${OCHRE}" stroke-width="1"/>`;
  // Handabdruck rechts oben
  s += `<g transform="translate(16 -42) rotate(12) scale(0.8)"><ellipse cx="0" cy="2" rx="4" ry="4.4" fill="${OCHRE_L}"/>`
    + [[-4, -2, -20], [-1.6, -4, -6], [1.2, -4, 6], [3.6, -2.4, 18], [5, 2, 55]].map(([x, y, a]) => `<rect x="${x - 0.9}" y="${y - 5}" width="1.8" height="5" rx="0.9" fill="${OCHRE_L}" transform="rotate(${a} ${x} ${y})"/>`).join('') + '</g>';
  s += `<path d="M-22 -6 l6 -2 M14 -6 l7 1" stroke="#6F665C" stroke-width="1.2" stroke-linecap="round"/>`;   // Risse
  s += `<ellipse cx="-22" cy="1" rx="6" ry="2" fill="${SNOW}"/><ellipse cx="24" cy="1.5" rx="7" ry="2.2" fill="${SNOW}"/>`;
  return s;
}

// kleines Bild (Spur-Anzeige, Lichtungskarte): 24 × 24
const ICONS = {
  claws: `<path d="M4 20 L3 11 L8 5 L16 4 L21 9 L21 20 Z" fill="${ROCK}"/>`
    + [0, 1, 2, 3].map((i) => `<path d="M${6.5 + i * 3.2} ${8 + i * 0.4} L${10 + i * 3.2} ${17}" stroke="#3C4248" stroke-width="1.5" stroke-linecap="round"/>`).join(''),
  fur: `<path d="M12 22 L13 13 L16 6" stroke="#5E4434" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M6 12 Q12 5 18 11 L17 18 L15 14 L13 19 L11 14 L9 18 L7 14 Z" fill="${FUR}"/><path d="M9 11 Q12 8 15 10" stroke="${FUR_L}" stroke-width="1.2" fill="none"/>`,
  painting: `<path d="M3 21 L3 6 L7 3 L19 3 L21 8 L21 21 Z" fill="#8E8478"/>`
    + `<path d="M5 14 C5 10 8 8 11 8 C14 7 17 9 18 12 L18 17 L16 17 L16 14 L11 14 L11 17 L9 17 L9 14 C7 14 6 14 5 13 Z" fill="${OCHRE}"/>`,
};
const icon = (k, x, y, s, on = true) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="12" cy="12" r="12" fill="${on ? '#FBF6EA' : '#E3DCCB'}" stroke="${on ? TEAL : '#CFC5B0'}" stroke-width="1.6"/>${on ? ICONS[k] : ''}</g>`;

const CLUES = [
  { k: 'claws', draw: () => `<g transform="scale(1.4)">${claws()}</g>`, big: 2.6, title: '1 Kratzspuren', text: 'vier tiefe Furchen im Fels, Haare darin', radio: '„Claw marks… in solid rock!“', glint: [[-40, -60, 5], [44, -30, 4]] },
  { k: 'fur', draw: () => `<g transform="scale(1.4)">${fur()}</g>`, big: 3, title: '2 Haarbüschel', text: 'dunkelbraun, zottig, am Zweig hängen geblieben', radio: '„Fur! Thick and brown.“', glint: [[-24, -50, 5], [26, -30, 4]] },
  { k: 'painting', draw: () => `<g transform="scale(1.4)">${painting()}</g>`, big: 2.6, title: '3 Bemalter Stein', text: 'roter Bär und eine Hand: hier waren Menschen', radio: '„Someone painted a bear here!“', glint: [[-40, -64, 5], [46, -40, 4]] },
];

// fürs Spiel (tools/build-art.cjs): Ausschnitt je Hinweis (Fußpunkt = 0,0), mit getBBox gemessen plus Rand
const BOX = { claws: [-51, -75, 101, 90], fur: [-30, -58, 66, 69], painting: [-41, -78, 91, 91] };
module.exports = { CLUES, ICONS, BOX, TEAL, parts: { claws, fur, painting } };

if (require.main === module) {
  const PW = 460, PH = 470;
  const W = PW * 3;
  const T = (x, y, size, txt, bold = false, col = C.ink) => `<text x="${x}" y="${y}" font-family="Bahnschrift, sans-serif" font-size="${size}" ${bold ? 'font-weight="bold"' : ''} fill="${col}">${txt}</text>`;
  let body = `<rect width="${W}" height="${PH}" fill="#E8E2D4"/>`;
  CLUES.forEach((c, i) => {
    const x0 = i * PW;
    body += `<rect x="${x0 + 6}" y="6" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/>`;
    body += T(x0 + 20, 36, 22, c.title, true) + T(x0 + 20, 58, 14, c.text) + T(x0 + 20, 78, 13, 'Funk: ' + c.radio, false, '#6B6258');
    body += `<g transform="translate(${x0 + 150} 300) scale(${c.big})">${ground(46)}${c.draw()}${glint(c.glint)}</g>`;
    const gx = x0 + 330, gy = 420;
    body += `<line x1="${gx - 70}" y1="${gy + 1}" x2="${x0 + PW - 20}" y2="${gy + 1}" stroke="#CFC5B0" stroke-width="2"/>`;
    body += `<g transform="translate(${gx} ${gy}) scale(0.8)">${c.draw()}</g>`;
    girl.WINTER.look = girl.WINTER_LOOKS[girl.WINTER_PICK];
    body += `<g transform="translate(${gx + 60} ${gy}) scale(0.8)">${girl.idle(0)}</g>`;
    girl.WINTER.look = null;
    body += icon(c.k, x0 + 32, 380, 2.2);
    body += T(x0 + 26, 450, 12, 'Anzeige / Lichtungskarte', false, '#6B6258');
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${PH}" width="${W}" height="${PH}"><defs>${DEFS}</defs>${body}</svg>`;
  const out = path.join(__dirname, 'baer-hinweise.svg');
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: PH } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
}
