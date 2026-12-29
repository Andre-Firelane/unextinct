// Spielbilder für die Outback-Karte (Australien, plan.md 6f.2/6f.3, Look D Roter Sandstein, ohne Abendlicht und lange
// Schatten: die Figuren werfen im Spiel kurze Schatten). Zeichnungen aus australien.cjs, Ursprung = Fußpunkt.
// Jede Bildnummer hat ihren eigenen festen Zufall (gleiche Bilder bei jedem Bau).
const A = require('./australien.cjs');
// Bäume kräftiger als im Entwurf (Andre, 18. Dezember 2026: neben dem satten roten Boden wirkten sie blass): Eukalyptus-Stamm
// lachsfarben statt fast weiß, Laub grüner, Boab warm graubraun statt grau
const V = { ...A.V.D, longShadow: false, trunk: ['#E6B48E', '#BF8460'], leaf: ['#7A9E72', '#62865C', '#93B887'], boab: ['#9A7560', '#78584A', '#B08A72'] };
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const sd = (i) => rng(4000 + i * 7919);
const f = (n) => Number((+n).toFixed(1));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');

// Großer Sandsteinblock in Iso-Ansicht: Grundriss eine Raute (halbe Breite a, halbe Tiefe a/2) um (cx, cy), Höhe h.
// Linke Wand hell, rechte Wand dunkel, flache Oberseite am hellsten; waagerechte Schichtfugen, ein paar senkrechte Risse,
// die Oberkante leicht unregelmäßig (abgebrochene Ecken).
const ROCK = { top: '#CC6D4B', left: '#B0533A', right: '#8C3D2A', seam: '#7A3222', crack: '#6A2A1C', lip: '#DA8460' };
function block(cx, cy, a, h, r, opt = {}) {
  const b = a / 2, j = (k) => (r() - 0.5) * k;
  const L = [cx - a, cy], F = [cx, cy + b], R = [cx + a, cy], B = [cx, cy - b];
  const hl = h * (0.9 + r() * 0.1), hf = h, hr = h * (0.9 + r() * 0.1), hb = h * (0.95 + r() * 0.05);
  const up = (p, k) => [p[0], p[1] - k];
  // Wände mit leicht ausgefranster Oberkante (Zwischenpunkte)
  const edge = (p, q, hp, hq, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - (hp + (hq - hp) * t) + (i && i < n ? j(h * 0.08) : 0)]; });
  const topL = edge(L, F, hl, hf, 4), topR = edge(F, R, hf, hr, 4);
  let s = '';
  s += `<polygon points="${pts([L, F, ...topL.slice().reverse()])}" fill="${ROCK.left}"/>`;
  s += `<polygon points="${pts([F, R, ...topR.slice().reverse()])}" fill="${ROCK.right}"/>`;
  s += `<polygon points="${pts([...topL, ...topR.slice(1), up(R, hr), up(B, hb), up(L, hl)])}" fill="${ROCK.top}"/>`;
  s += `<polyline points="${pts([up(L, hl), ...topL.slice(1, -1), up(F, hf)])}" fill="none" stroke="${ROCK.lip}" stroke-width="2" stroke-linejoin="round"/>`;
  // Schichtfugen (folgen der Wand), Risse
  const nS = Math.max(1, Math.round(h / 16));
  for (let k = 1; k <= nS; k++) {
    const y = h * k / (nS + 1) + j(3);
    s += `<path d="M${f(L[0] + 2)} ${f(L[1] - y)} L${f(F[0])} ${f(F[1] - y + j(2))} L${f(R[0] - 2)} ${f(R[1] - y + j(2))}" fill="none" stroke="${ROCK.seam}" stroke-width="1.3" opacity="0.55"/>`;
  }
  for (let k = 0; k < Math.round(a / 22); k++) {
    const t = 0.15 + r() * 0.7, side = r() < 0.5, p = side ? [L[0] + (F[0] - L[0]) * t, L[1] + (F[1] - L[1]) * t] : [F[0] + (R[0] - F[0]) * t, F[1] + (R[1] - F[1]) * t];
    const y0 = h * (0.25 + r() * 0.5);
    s += `<path d="M${f(p[0])} ${f(p[1])} L${f(p[0] + j(4))} ${f(p[1] - y0 * 0.5)} L${f(p[0] + j(6))} ${f(p[1] - y0)}" fill="none" stroke="${ROCK.crack}" stroke-width="1.2" opacity="0.6"/>`;
  }
  // Spinifex oben drauf
  if (opt.tuft) s += `<g transform="translate(${f(cx + j(a * 0.6))} ${f(cy - hb + 2 + j(b * 0.5))}) scale(0.7)">${A.spinifex(V, 0.9, r)}</g>`;
  return s;
}
// Felsgruppe: mehrere Blöcke, von hinten nach vorn gezeichnet; dazu Schatten und Geröll am Fuß
function crag(blocks, r, w) {
  let s = `<ellipse cx="0" cy="4" rx="${f(w * 1.1)}" ry="${f(w * 0.42)}" fill="#3A1A10" opacity="0.18"/>`;
  for (const q of blocks.slice().sort((u, v) => u[1] - v[1])) s += block(q[0], q[1], q[2], q[3], r, { tuft: q[4] });
  for (let i = 0; i < 6; i++) { const a = r() * Math.PI, d = w * (0.75 + r() * 0.3), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.45 + 2;
    s += `<g transform="translate(${f(x)} ${f(y)})">${A.rock(V, 4 + r() * 4, 4 + r() * 3, r)}</g>`; }
  return s;
}
// Felstürme (schmal, hoch, gestuft), Felswände (breit, mehrere Blöcke) und niedrige Felsstufen
const TOWERS = [
  [[0, 0, 30, 70, true], [-14, -10, 20, 98]],
  [[0, 0, 36, 54], [10, -6, 24, 84, true], [-22, 8, 16, 26]],
  [[0, 0, 26, 110, true], [20, 8, 18, 40]],
];
const WALLS = [
  [[-44, -6, 34, 64], [0, 0, 38, 78, true], [44, 4, 30, 52], [16, 20, 18, 24]],
  [[-36, 4, 36, 46, true], [10, -8, 40, 70], [50, 0, 26, 40]],
];
const LEDGES = [
  [[-30, 0, 40, 26, true], [26, 2, 36, 18]],
  [[0, 0, 46, 30], [-34, 12, 20, 14]],
];
// Salzbusch (Deckung, Andre 29. Dezember 2026): runder, dichter Busch, graugrün, etwa eine Kachel breit; Ivy kann hineingehen
// und sich verstecken (src/lab.js Gebüsch). Eckige Blattballen, unten dunkel, oben hell, ein paar rötliche Samenstände
const SCRUB = { dark: '#56714F', mid: '#6E8C62', light: '#8CA878', seed: '#C98A5E', stem: '#7A5A44' };
function scrub(k, r) {
  const blob = (x, y, w, h, col) => { const n = 8, P = []; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + r() * 0.3, q = 0.86 + r() * 0.2; P.push([x + Math.cos(a) * w * q, y + Math.sin(a) * h * q]); } return `<polygon points="${pts(P)}" fill="${col}"/>`; };
  let s = '<ellipse cx="0" cy="1" rx="31" ry="10" fill="#3A1A10" opacity="0.16"/>';
  for (const x of [-12, -3, 8, 15]) s += `<path d="M${x * 0.5} 0 L${x} -14" stroke="${SCRUB.stem}" stroke-width="2.4" stroke-linecap="round"/>`;
  for (const [x, y, w, h] of [[-17, -12, 14, 11], [17, -12, 14, 11], [0, -13, 17, 13], [-9, -25, 14, 11], [11, -24, 13, 11]]) s += blob(x, y, w, h, SCRUB.dark);
  for (const [x, y, w, h] of [[-19, -15, 11, 8], [15, -15, 11, 8], [-2, -17, 13, 9], [-10, -28, 11, 8], [10, -27, 10, 8]]) s += blob(x, y, w, h, SCRUB.mid);
  for (const [x, y, w, h] of [[-21, -18, 6, 4], [-13, -32, 6.5, 4], [7, -31, 6, 4], [-5, -21, 6, 4], [13, -19, 5.5, 3.6]]) s += blob(x, y, w, h, SCRUB.light);
  for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * 38, y = -14 - r() * 18; s += `<path d="M${f(x)} ${f(y)} l1.5 -6" stroke="${SCRUB.seed}" stroke-width="2" stroke-linecap="round"/>`; }
  return `<g transform="scale(${k})">${s}</g>`;
}
const GUM_K = [0.9, 1.0, 1.1];
const GUM_PIVOT = GUM_K.map((k, i) => { const lean = (sd(i)() - 0.5) * 10; return [Number((lean * 0.55 * k).toFixed(1)), Number((-50 * k).toFixed(1))]; });
// Staubteufel (Wirbel, plan.md 6f.2): durchsichtiger Staubtrichter, unten schmal, oben breit und verweht; Bänder und
// Staubkörnchen drehen sich (p = 0..1 eine Umdrehung), am Fuß eine flache Staubwolke. Ursprung = Fußpunkt.
function dustDevil(p) {
  const TAU = Math.PI * 2, H = 124, w = (y) => 5 + 20 * Math.pow(y / H, 1.3), lean = (y) => Math.sin(y / H * 2.2 + 0.6) * 7;
  let s = '';
  // Staubwolke am Boden
  for (let i = 0; i < 6; i++) { const a = TAU * (p + i / 6), x = Math.cos(a) * 16, y = Math.sin(a) * 4 - 3;
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(11 + (i % 3) * 3)}" ry="${f(5 + (i % 2) * 2)}" fill="#EDC49E" opacity="0.45"/>`; }
  // Trichter
  const L = [], R = [];
  for (let k = 0; k <= 12; k++) { const y = H * k / 12; L.push([lean(y) - w(y), -y]); R.push([lean(y) + w(y), -y]); }
  // nach oben weich ausblenden (Verlauf), unten dichter
  const id = `dd${Math.round(p * 1000)}`;
  s += `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${-H}"><stop offset="0" stop-color="#F2D2B0" stop-opacity="0.35"/><stop offset="0.3" stop-color="#F2D2B0" stop-opacity="0.6"/><stop offset="0.7" stop-color="#F6DCC0" stop-opacity="0.35"/><stop offset="1" stop-color="#F6DCC0" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${-H}"><stop offset="0" stop-color="#FFF4E4" stop-opacity="0.5"/><stop offset="0.6" stop-color="#FFF4E4" stop-opacity="0.3"/><stop offset="1" stop-color="#FFF4E4" stop-opacity="0"/></linearGradient></defs>`;
  s += `<polygon points="${pts([...L, ...R.reverse()])}" fill="url(#${id})"/>`;
  s += `<polygon points="${pts([...L.map(([x, y]) => [x * 0.45 + lean(-y) * 0.55, y])])} ${pts(R.map(([x, y]) => [x * 0.45 + lean(-y) * 0.55, y]))}" fill="url(#${id}b)"/>`;
  // Bänder (vordere Hälfte einer Ellipse), wandern nach oben
  for (let k = 0; k < 7; k++) {
    const y = ((k + p * 2) % 7) / 7 * H * 0.95 + 6, rx = w(y), ry = rx * 0.28, cx = lean(y), dark = k % 2;
    s += `<path d="M${f(cx - rx)} ${f(-y)} A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(-y)}" fill="none" stroke="${dark ? '#C98E66' : '#FFF0DC'}" stroke-width="${f(dark ? 2.2 : 3)}" opacity="${f(0.85 * Math.pow(1 - y / H, 0.8))}"/>`;
  }
  // Körnchen auf Kreisbahnen (vorn deutlich, hinten blass)
  for (let j = 0; j < 14; j++) {
    const y = 8 + (j * 37) % (H - 10), a = TAU * (p * (j % 2 ? 2 : 3) + j / 14), x = lean(y) + Math.cos(a) * w(y) * 1.05, yy = -y + Math.sin(a) * w(y) * 0.28;
    s += `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(j % 3 ? 1.1 : 1.6)}" fill="${j % 2 ? '#8A5236' : '#FFF0DC'}" opacity="${f((Math.sin(a) > 0 ? 0.85 : 0.3) * (1 - 0.6 * y / H))}"/>`;
  }
  return s;
}
const OUTBACK = {
  dustDevil,
  GUM_PIVOT,
  CELLS: {
    ogum: { CW: 140, CH: 160, FX: 70, FY: 150 }, ogumc: { CW: 140, CH: 110, FX: 70, FY: 98 }, grasstree: { CW: 80, CH: 140, FX: 40, FY: 130 }, boab: { CW: 120, CH: 150, FX: 60, FY: 140 },
    termite: { CW: 64, CH: 74, FX: 28, FY: 66 }, termiteopen: { CW: 76, CH: 74, FX: 36, FY: 66 }, redrock: { CW: 100, CH: 60, FX: 50, FY: 48 }, spinifex: { CW: 54, CH: 36, FX: 27, FY: 28 },
    scrub: { CW: 84, CH: 64, FX: 42, FY: 52 }, redstack: { CW: 100, CH: 84, FX: 50, FY: 70 },
    deadlog: { CW: 70, CH: 40, FX: 35, FY: 28 }, otuft: { CW: 34, CH: 28, FX: 17, FY: 24 }, reeds: { CW: 30, CH: 28, FX: 15, FY: 24 },
    rubble: { CW: 110, CH: 70, FX: 52, FY: 48 },
    tower: { CW: 130, CH: 170, FX: 65, FY: 140 }, rockwall: { CW: 200, CH: 140, FX: 100, FY: 108 }, ledge: { CW: 160, CH: 90, FX: 80, FY: 62 },
  },
  // Eukalyptus in zwei Teilen: Stamm (prop-ogum) und Krone (prop-ogumc, Ursprung = Drehpunkt GUM_PIVOT[i] über dem Fuß);
  // das Spiel wiegt die Krone leicht im Wind
  ogum: (p, i) => A.gum(V, GUM_K[i], sd(i), 'trunk'),
  ogumc: (p, i) => `<g transform="translate(${-GUM_PIVOT[i][0]} ${-GUM_PIVOT[i][1]})">${A.gum(V, GUM_K[i], sd(i), 'crown')}</g>`,
  grasstree: (p, i) => A.grasstree(V, [0.95, 1.1, 0.85][i], sd(10 + i), i !== 2),
  boab: () => A.boab(V, 1, sd(20)),
  termite: (p, i) => A.mound(V, [0.9, 1.15][i]),
  // aufgemacht (Ameisenigel): Bild 0/1 kleines Loch (Ivy gräbt), 2/3 weit aufgebrochen (großes Tier); Größe wie termite
  termiteopen: (p, i) => A.moundOpen(V, [0.9, 1.15][i % 2], i >= 2),
  redrock: (p, i) => { const r = sd(30 + i); return A.rock(V, [16, 24, 32][i], [12, 18, 24][i], r); },
  // Deckung: Salzbusch (begehbar) und gestapelter Sandstein (höher als redrock, sperrt sichtbar die Sicht)
  scrub: (p, i) => scrub([1, 1.08, 0.94][i], sd(90 + i)),
  redstack: (p, i) => { const r = sd(95 + i), m = i ? -1 : 1; return A.rock(V, 31, 23, r) + `<g transform="translate(${7 * m} 6)">${A.rock(V, 19, 14, r)}</g><g transform="translate(${-5 * m} -19)">${A.rock({ ...V }, 21, 16, r).replace(/^<ellipse[^>]*>/, '')}</g>`; },
  spinifex: (p, i) => A.spinifex(V, [0.8, 1.0, 1.2][i], sd(40 + i)),
  deadlog: (p, i) => A.deadLog(V, [0.85, 1.1][i]),
  otuft: (p, i) => A.tuft(V, [0.85, 1.05, 1.25][i]),
  reeds: (p, i) => A.reeds([0.9, 1.15][i]),
  rubble: () => `<g transform="scale(1.4)">${A.rubble(V, sd(50))}</g>`,
  tower: (p, i) => crag(TOWERS[i], sd(60 + i), 40),
  rockwall: (p, i) => crag(WALLS[i], sd(70 + i), 82),
  ledge: (p, i) => crag(LEDGES[i], sd(80 + i), 66),
  palette: V,
};
module.exports = { OUTBACK };

// Vorschau: node stil-tests/outback.cjs → outback-felsen.png (Felsteile für den Kartenrand, Ivy zum Größenvergleich)
if (require.main === module) {
  const fs = require('fs'), path = require('path');
  const { DEFS } = require('./chars.cjs'), girl = require('./girl.cjs');
  const W = 1100, H = 420, GY = 300;
  let body = `<rect width="${W}" height="${H}" fill="${V.land[0]}"/>`;
  const items = [['tower', 0, 90], ['tower', 1, 210], ['tower', 2, 320], ['rockwall', 0, 500], ['rockwall', 1, 720], ['ledge', 0, 900], ['ledge', 1, 1020]];
  for (const [k, i, x] of items) body += `<g transform="translate(${x} ${GY})">${OUTBACK[k](0, i)}</g>`;
  body += `<g transform="translate(600 ${GY + 70})">${girl.idle(0)}</g>`;
  body += `<g transform="translate(400 ${GY + 80})">${A.spinifex(V, 1, sd(1))}</g><g transform="translate(820 ${GY + 90})">${A.gum(V, 1, sd(2))}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`;
  const out = path.join(__dirname, 'outback-felsen.svg'); fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => { const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close(); console.log(out.replace('.svg', '.png')); })();
}
