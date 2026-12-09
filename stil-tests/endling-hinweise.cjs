// Hinweise auf den Elefantenvogel (plan.md 4.8, Schritt 7): Feder, Fußabdruck, Eierschale, immer in dieser Reihenfolge.
// Je Feld: groß auf einem Stück Boden, daneben in Spielgröße mit Ivy, unten das kleine Bild für Anzeige und Lichtungskarte.
// Unten die Anzeige mit 3 Feldern (2 gefunden).
// node stil-tests/endling-hinweise.cjs → stil-tests/endling-hinweise.svg
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const EB = require('./elephantbird.cjs');

const f = (n) => Number(n.toFixed(2));
const V = EB.V;
const SOIL = '#C98E6E', SOIL_D = '#AE7358', SOIL_L = '#DBA586', TEAL = '#3FC1B0';

// Bodenstück (flache Raute) unter einem Hinweis
const ground = (w) => `<path d="M${-w} 0 L0 ${w / 2} L${w} 0 L0 ${-w / 2} Z" fill="${SOIL}"/><path d="M${-w} 0 L0 ${w / 2} L0 ${w / 2 + 6} L${-w} 6 Z" fill="${SOIL_D}"/><path d="M${w} 0 L0 ${w / 2} L0 ${w / 2 + 6} L${w} 6 Z" fill="#9C664E"/>`;

// türkiser Schimmer: kleine Sterne
const star = (x, y, r, a = 1) => `<path d="M${x} ${y - r} L${f(x + r * 0.22)} ${f(y - r * 0.22)} L${x + r} ${y} L${f(x + r * 0.22)} ${f(y + r * 0.22)} L${x} ${y + r} L${f(x - r * 0.22)} ${f(y + r * 0.22)} L${x - r} ${y} L${f(x - r * 0.22)} ${f(y - r * 0.22)} Z" fill="${TEAL}" opacity="${a}"/>`;
const glint = (pts) => pts.map(([x, y, r]) => star(x, y, r) + `<circle cx="${x}" cy="${y}" r="${r * 0.25}" fill="#FFFFFF"/>`).join('');

// 1 Feder: lange, weiche Laufvogel-Feder (hängt locker, Fasern lose), schwarz mit blauem Schimmer, steckt schräg im Boden
function feather() {
  let s = `<ellipse cx="10" cy="1" rx="24" ry="5" fill="${C.ink}" opacity="0.16"/>`;
  // Kiel als sanfte Kurve, oben überhängend
  const P = (t) => [Math.sin(t * 1.9) * 26 * t, -t * 60 + t * t * 8];
  const N = 22, left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = P(t), w = Math.sin(Math.PI * Math.min(1, t * 1.15)) * 11 + 1.5;
    const [x2, y2] = P(Math.min(1, t + 0.02)), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    left.push([x + nx * w, y + ny * w + w * 0.25]); right.push([x - nx * w, y - ny * w + w * 0.25]);
  }
  const poly = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join(' ');
  // Fahne
  s += `<path d="${poly([...left.slice(2), ...right.slice(2).reverse()])} Z" fill="${V.body}"/>`;
  // lose Fasern am Rand (nach unten hängend)
  for (let i = 3; i <= N; i += 1) {
    const [lx, ly] = left[i], [rx, ry] = right[i], d = 5 + (i % 3) * 2;
    s += `<path d="M${f(lx)} ${f(ly)} q${f(-d * 0.6)} ${f(d * 0.4)} ${f(-d * 0.7)} ${f(d)}" stroke="${i % 2 ? V.bodyD : V.body}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${f(rx)} ${f(ry)} q${f(d * 0.5)} ${f(d * 0.5)} ${f(d * 0.5)} ${f(d * 1.1)}" stroke="${i % 2 ? V.body : V.bodyD}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  }
  // Schatten und blauer Schimmer innen
  s += `<path d="${poly(right.slice(4, N - 2).map(([x, y], i) => { const [cx, cy] = P((i + 4) / N); return [(x + cx) / 2, (y + cy) / 2]; }))}" stroke="${V.bodyD}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  s += `<path d="${poly(left.slice(5, N - 3).map(([x, y], i) => { const [cx, cy] = P((i + 5) / N); return [(x * 0.55 + cx * 0.45), (y * 0.55 + cy * 0.45)]; }))}" stroke="${V.neck}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  s += `<path d="${poly(left.slice(8, N - 6).map(([x, y], i) => { const [cx, cy] = P((i + 8) / N); return [(x * 0.35 + cx * 0.65), (y * 0.35 + cy * 0.65)]; }))}" stroke="${V.neckL}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  // Kiel
  s += `<path d="M0 3 ${poly([...Array(N + 1)].map((_, i) => P(i / N))).replace('M', 'L')}" stroke="#D8CCB2" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  // Erde um die Einstichstelle
  s += `<ellipse cx="0" cy="2" rx="6" ry="2.2" fill="${SOIL_D}"/>`;
  return s;
}

// 2 Fußabdruck: drei dicke Zehen mit Ballen, tief eingedrückt (flach gelegt), Wasser darin, aufgeworfener Erdrand
function footprint() {
  const toes = [[-128, 30], [-90, 40], [-52, 30]];
  const shape = (w, col, k = 1, op = 1) => {
    let s = '';
    for (const [a, len] of toes) {
      const r = (a * Math.PI) / 180, x = f(Math.cos(r) * len * k), y = f(Math.sin(r) * len * k);
      s += `<path d="M0 0 L${x} ${y}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
    }
    return s + `<ellipse cx="0" cy="3" rx="${f(w * 0.95)}" ry="${f(w * 0.8)}" fill="${col}" opacity="${op}"/>`;
  };
  let s = '<g transform="scale(1.25 0.62) rotate(-18)">';
  s += shape(22, SOIL_L);                 // Rand
  s += shape(15, '#7E4E3A');              // Mulde
  s += `<g transform="translate(1 3)">${shape(10, '#5F8DAB', 0.92, 0.95)}</g>`;   // Wasser
  s += `<path d="M-4 -28 L-2 -36" stroke="#A9CBDD" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 0 L2 -3" stroke="#A9CBDD" stroke-width="2.4" stroke-linecap="round"/>`;
  s += '</g>';
  s += `<ellipse cx="26" cy="8" rx="3" ry="1.6" fill="${SOIL_D}"/><ellipse cx="-28" cy="-8" rx="2.4" ry="1.3" fill="${SOIL_D}"/>`;
  return s;
}

// 3 Eierschale: aufgebrochene untere Hälfte des Rieseneis (Zickzack-Rand, man sieht hinein), der Deckel liegt daneben, Splitter
function shell() {
  const spots = (pts) => pts.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 0.75)}" fill="${V.eggSpot}"/>`).join('');
  let s = `<ellipse cx="4" cy="3" rx="38" ry="8" fill="${C.ink}" opacity="0.18"/>`;
  // Deckel (Spitze des Eis), liegt gekippt rechts hinten
  s += '<g transform="translate(24 -2) rotate(68)">';
  s += `<path d="M-13 0 C-13 -12 -7 -22 0 -22 C7 -22 13 -12 13 0 L9 -4 L5 1 L1 -4 L-3 1 L-7 -4 Z" fill="${V.egg}"/>`;
  s += `<path d="M4 -20 C9 -16 12 -9 13 0 L9 -4 L7 -2 C7 -9 6 -15 4 -20 Z" fill="${V.eggD}"/>`;
  s += spots([[-5, -12, 1.4], [4, -8, 1.2], [-2, -18, 1]]);
  s += '</g>';
  // untere Hälfte, steht aufrecht
  const zig = 'M-20 -20 L-15 -27 L-10 -21 L-5 -29 L0 -22 L5 -30 L10 -22 L15 -28 L20 -20';
  s += `<path d="${zig} C22 -8 16 2 0 2 C-16 2 -22 -8 -20 -20 Z" fill="${V.egg}"/>`;
  s += `<path d="M8 -21 C14 -14 16 -6 12 -1 C16 -3 21 -9 20 -20 Z" fill="${V.eggD}"/>`;           // Schattenseite
  s += `<path d="M-14 -16 C-15 -10 -12 -5 -8 -3" stroke="${V.eggL}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; // Glanz
  // Öffnung: man sieht hinein (dunkle Innenseite hinter dem Zickzack)
  s += `<path d="M-20 -20 C-14 -25 14 -25 20 -20 L15 -28 L10 -22 L5 -30 L0 -22 L-5 -29 L-10 -21 L-15 -27 Z" fill="#A8996F"/>`;
  s += `<path d="M-17 -21 C-10 -24 10 -24 17 -21 C10 -19 -10 -19 -17 -21 Z" fill="#8C7E58"/>`;
  s += `<path d="${zig}" stroke="${V.eggL}" stroke-width="1.2" fill="none" stroke-linejoin="round"/>`;
  s += spots([[-10, -10, 1.6], [3, -6, 1.8], [11, -13, 1.3], [-4, -16, 1.1], [-14, -4, 1.2]]);
  // Splitter
  s += `<path d="M-30 4 L-25 1 L-23 5 Z" fill="${V.egg}"/><path d="M-36 -2 L-33 -4 L-32 -1 Z" fill="${V.eggD}"/><path d="M36 6 L41 4 L40 8 Z" fill="${V.egg}"/>`;
  return s;
}

// kleines Bild (Anzeige, Lichtungskarte): 24 × 24, einfarbige Umrisse
const ICONS = {
  feather: `<g transform="rotate(30 12 12)"><path d="M12 2 C17 7 17 15 12 21 C7 15 7 7 12 2 Z" fill="${V.body}"/><path d="M12 3 L12 23" stroke="#D8CCB2" stroke-width="1.2"/><path d="M12 9 L9 11 M12 13 L15 15 M12 16 L9 18" stroke="${V.neckL}" stroke-width="1" /></g>`,
  footprint: `<g transform="translate(12 18)"><path d="M0 0 L-8 -9 L-6 -10.5 L1 -2 Z M0 0 L-1 -14 L1 -14 L1.4 0 Z M0 0 L8 -9 L6 -10.5 L-1 -2 Z" fill="#7E4E3A" stroke="#7E4E3A" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="0" cy="1" rx="3.6" ry="3" fill="#7E4E3A"/></g>`,
  shell: `<path d="M5 11 L8 7 L10.5 10 L13 6 L15.5 10 L18 7 L19.5 11 C20 17 16.5 21 12 21 C7.5 21 4 17 5 11 Z" fill="${V.egg}" stroke="#A8996F" stroke-width="1.2" stroke-linejoin="round"/><path d="M5.5 11 C9 9.5 15 9.5 19 11" stroke="#A8996F" stroke-width="1" fill="none"/><circle cx="9.5" cy="16" r="1" fill="#A8996F"/><circle cx="14.5" cy="17.5" r="1.1" fill="#A8996F"/>`,
};
const icon = (k, x, y, s, on = true) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="12" cy="12" r="12" fill="${on ? '#FBF6EA' : '#E3DCCB'}" stroke="${on ? TEAL : '#CFC5B0'}" stroke-width="1.6"/>${on ? ICONS[k] : ''}</g>`;

const CLUES = [
  { k: 'feather', draw: () => `<g transform="scale(1.45)">${feather()}</g>`, big: 2.3, title: '1 Feder', text: 'schwarz mit blauem Schimmer, so lang wie Ivy', radio: '„A feather… as long as you are!“', glint: [[-14, -86, 5], [40, -44, 4]] },
  { k: 'footprint', draw: footprint, big: 3.2, title: '2 Fußabdruck', text: 'drei Zehen, tief eingedrückt, Wasser darin', radio: '„Look at the size of that footprint!“', glint: [[-30, -18, 5], [24, 2, 4]] },
  { k: 'shell', gr: 62, draw: () => `<g transform="scale(1.4)">${shell()}</g>`, big: 2.4, title: '3 Eierschale', text: 'groß wie ein Schild, gesprenkelt wie sein Ei', radio: '„Eggshell! It must have an egg somewhere.“', glint: [[-36, -42, 5], [44, -34, 4]] },
];

// fürs Spiel (tools/build-art.cjs): Bild je Hinweis mit Ausschnitt (Fußpunkt = 0,0) und das kleine Bild
const BOX = { feather: [-22, -82, 76, 94], footprint: [-46, -38, 94, 56], shell: [-52, -52, 118, 70] };
module.exports = { CLUES, ICONS, BOX, TEAL };

if (require.main === module) {
const PW = 560, PH = 470, H2 = 150;
const W = PW * 3, HT = PH + H2;
const T = (x, y, size, txt, bold = false, col = C.ink) => `<text x="${x}" y="${y}" font-family="Bahnschrift, sans-serif" font-size="${size}" ${bold ? 'font-weight="bold"' : ''} fill="${col}">${txt}</text>`;
let body = `<rect width="${W}" height="${HT}" fill="#E8E2D4"/>`;
CLUES.forEach((c, i) => {
  const x0 = i * PW;
  body += `<rect x="${x0 + 6}" y="6" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/>`;
  body += T(x0 + 20, 36, 22, c.title, true) + T(x0 + 20, 58, 14, c.text) + T(x0 + 20, 78, 13, 'Funk: ' + c.radio, false, '#6B6258');
  // groß auf Boden, mit Schimmer
  body += `<g transform="translate(${x0 + 170} 300) scale(${c.big})">${ground(c.gr || 46)}${c.draw()}${glint(c.glint)}</g>`;
  // Spielgröße mit Ivy und (zum Größenvergleich) dem Vogel
  const g = 0.8, gx = x0 + 400, gy = 420;
  body += `<line x1="${gx - 80}" y1="${gy + 1}" x2="${x0 + PW - 20}" y2="${gy + 1}" stroke="#CFC5B0" stroke-width="2"/>`;
  body += `<g transform="translate(${gx} ${gy}) scale(${g})">${c.draw()}${glint(c.glint)}</g>`;
  body += `<g transform="translate(${gx + 62} ${gy}) scale(${g})">${girl.idle(0)}</g>`;
  body += T(gx - 70, gy + 30, 12, 'Spielgröße neben Ivy', false, '#6B6258');
  // kleines Bild
  body += icon(c.k, x0 + 32, 380, 2.2);
  body += T(x0 + 26, 450, 12, 'Anzeige / Lichtungskarte', false, '#6B6258');
});
// Anzeige: 3 Felder, 2 gefunden
const y2 = PH;
body += `<rect x="6" y="${y2}" width="${W - 12}" height="${H2 - 6}" rx="10" fill="#F6F1E6"/>`;
body += T(20, y2 + 30, 18, 'Anzeige im Spiel (2 von 3 gefunden)', true);
const hx = 30, hy = y2 + 50;
body += `<g transform="translate(${hx} ${hy})"><rect width="196" height="76" rx="9" fill="#FBF6EA" stroke="#E0D6C2" stroke-width="1.5"/>`;
body += T(12, 20, 13, 'Spur', true);
body += icon('feather', 12, 28, 1.6) + icon('footprint', 72, 28, 1.6) + icon('shell', 132, 28, 1.6, false);
body += '</g>';
body += T(250, y2 + 80, 14, 'Nach 3 Hinweisen liegt an der Reling die Endling-Karte.', false, '#6B6258');
body += T(250, y2 + 102, 14, 'Auf einer Lichtungskarte zeigt das kleine Bild des nächsten Hinweises, dass er dort liegt.', false, '#6B6258');

const out = path.join(__dirname, 'endling-hinweise.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HT}" width="${W}" height="${HT}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out, W, HT);
}
