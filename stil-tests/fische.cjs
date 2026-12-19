// Alle Fische (plan.md 5.7) im Stil des Quastenflossers A: Seitenansicht, Blick nach links, kantige Flächen.
// Je Fisch ein Entwurf (Kopf bei x = 0, Schwanz bei x ≈ 100), unten ein Größenvergleich in Spielgröße neben Ivy.
// node stil-tests/fische.cjs → stil-tests/fische.svg. Für das Spiel baut tools/build-art.cjs daraus art/fish-<id>.svg (files()).
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const coel = require('./fisch-varianten.cjs');

const f = (n) => Number(n.toFixed(2));
const P = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${P(a)}" fill="${fill}" ${extra}/>`;
let uid = 0;
// Körper mit Flächen: Grundfarbe, dunkler Rücken, heller Bauch und Muster, alles im Umriss
function body(pts, base, back, belly, inner = '', backY = -0.25, bellyY = 0.3) {
  const id = `fb${uid++}`;
  const ys = pts.map((p) => p[1]), top = Math.min(...ys), bot = Math.max(...ys), H = bot - top;
  const yb = top + H * (0.5 + backY), yl = top + H * (0.5 + bellyY);
  const zig = (y, d) => [[-5, y], [20, y + d], [45, y - d], [70, y + d], [110, y - d]];
  return `<clipPath id="${id}"><polygon points="${P(pts)}"/></clipPath>${poly(pts, base)}<g clip-path="url(#${id})">
    ${poly([[-5, top - 5], [110, top - 5], ...zig(yb, H * 0.04).reverse()], back, 'opacity="0.75"')}
    ${poly([...zig(yl, H * 0.04), [110, bot + 5], [-5, bot + 5]], belly, 'opacity="0.8"')}${inner}</g>`;
}
const eye = (x, y, r, iris, ring = '#2C3A44') => `<circle cx="${x}" cy="${y}" r="${f(r + r * 0.28)}" fill="${ring}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/>
  <circle cx="${f(x - r * 0.12)}" cy="${y}" r="${f(r * 0.58)}" fill="${C.ink}"/><circle cx="${f(x - r * 0.38)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.24)}" fill="#FFFFFF"/>`;
const rays = (x0, y0, x1, y1, n, col, w = 0.6) => Array.from({ length: n }, (_, i) => {
  const u = (i + 0.5) / n; return `<line x1="${f(x0 + (x1 - x0) * u)}" y1="${f(y0)}" x2="${f(x0 + (x1 - x0) * u + 3)}" y2="${f(y1)}" stroke="${col}" stroke-width="${w}" opacity="0.6"/>`;
}).join('');
// Schuppen als Bögen (Raster, im Körper beschnitten)
const crescents = (x0, x1, y0, y1, s, col, op = 0.5) => {
  let o = '';
  for (let x = x0, i = 0; x < x1; x += s, i++) for (let y = y0 + (i % 2) * s * 0.45; y < y1; y += s * 0.9)
    o += `<path d="M${f(x)} ${f(y - s * 0.4)} Q${f(x + s * 0.55)} ${f(y)} ${f(x)} ${f(y + s * 0.4)}" fill="none" stroke="${col}" stroke-width="0.6" opacity="${op}"/>`;
  return o;
};

const FISH = {
  parrotfish: { name: 'Papageifisch', tier: 'Häufig', water: 'Meer und Lagune', cm: 40, note: 'Schnabel aus verwachsenen Zähnen, rosa Schuppenränder',
    draw() {
      const b = [[0, 3], [3, -6], [9, -16], [22, -23], [45, -25], [66, -20], [80, -11], [87, -6], [87, 6], [80, 10], [64, 17], [42, 21], [20, 19], [7, 13], [1, 8]];
      let s = poly([[16, -20], [22, -29], [72, -24], [84, -12], [70, -12]], '#E98AA8') + rays(22, -21, 76, -27, 9, '#B85C7E');
      s += poly([[19, -24], [72, -21], [72, -23], [21, -27]], '#3FB39B', 'opacity="0.6"');
      s += poly([[46, 18], [52, 25], [80, 15], [84, 9], [70, 12]], '#E98AA8');
      s += poly([[84, -6], [101, -20], [96, -10], [93, 0], [96, 10], [101, 20], [84, 6]], '#E98AA8');
      s += poly([[84, -5], [96, -14], [91, 0], [96, 14], [84, 5]], '#3FB39B');
      s += body(b, '#3FB39B', '#2E8F86', '#86D9BE', crescents(22, 84, -24, 20, 6, '#E98AA8', 0.65)
        + `<path d="M3 0 L14 -4 M4 5 L15 4" stroke="#E98AA8" stroke-width="1.6" stroke-linecap="round"/>`);
      s += poly([[22, 17], [28, 25], [32, 18]], '#E98AA8') + poly([[24, 4], [36, -1], [38, 8], [28, 10]], '#F3B6C9', 'opacity="0.9"');
      s += poly([[-1, 2], [4, -2], [6, 3], [4, 8], [0, 7]], '#CDEFE6') + '<path d="M0 4.5 L5.5 3.5" stroke="#7FBFB0" stroke-width="0.7"/>';
      return s + eye(13, -7, 2.8, '#F2C14E');
    } },
  surgeonfish: { name: 'Doktorfisch', tier: 'Häufig', water: 'Meer und Lagune', cm: 25, note: 'Puderblau, schwarzes Gesicht, gelbe Rückenflosse',
    draw() {
      const b = [[0, 0], [4, -8], [14, -18], [30, -25], [50, -26], [68, -20], [80, -10], [86, -4], [86, 4], [80, 10], [68, 20], [50, 26], [30, 25], [14, 18], [4, 8]];
      let s = poly([[24, -23], [30, -32], [72, -24], [84, -9], [66, -18]], '#F2D04E') + rays(28, -24, 76, -31, 10, '#C9A43A');
      s += poly([[30, 23], [36, 32], [70, 24], [84, 9], [66, 18]], '#F7F7F2');
      s += poly([[84, -4], [100, -17], [94, 0], [100, 17], [84, 4]], '#F7F7F2') + poly([[84, -4], [89, -8], [89, 8], [84, 4]], '#2C3A44');
      s += body(b, '#7EC3E8', '#5FA8D6', '#A9DAF2', poly([[-2, -30], [21, -30], [24, -6], [21, 30], [-2, 30]], '#2C3A44')
        + poly([[0, 2], [10, 6], [17, 19], [11, 21], [2, 8]], '#F7F7F2') + crescents(26, 84, -24, 24, 6, '#4F8FD6', 0.3));
      s += poly([[75, -1.5], [82, -2.5], [80, 1]], '#F2D04E') + poly([[26, 4], [38, -1], [39, 7]], '#F2D04E', 'opacity="0.75"');
      return s + eye(12, -6, 2.8, '#7EC3E8', '#F7F7F2');
    } },
  damselfish: { name: 'Riffbarsch', tier: 'Häufig', water: 'Meer und Lagune', cm: 10, note: 'Gelber Rücken, fünf schwarze Streifen (Sergeant-Major-Art)',
    draw() {
      const b = [[0, 1], [4, -7], [14, -16], [30, -21], [50, -21], [68, -15], [80, -7], [86, -4], [86, 4], [80, 8], [66, 15], [48, 20], [28, 19], [12, 14], [3, 7]];
      let s = poly([[20, -19], [26, -27], [70, -19], [82, -7], [66, -14]], '#D9C35E') + rays(24, -19, 74, -26, 10, '#8E7A3A');
      s += poly([[44, 18], [50, 25], [76, 15], [82, 7], [66, 12]], '#D9CFA0');
      s += poly([[84, -4], [100, -17], [92, 0], [100, 17], [84, 4]], '#D9CFA0');
      const bars = [22, 34, 46, 58, 70].map((x) => poly([[x, -30], [x + 6, -30], [x + 3, 30], [x - 3, 30]], '#2C3A44', 'opacity="0.85"')).join('');
      s += body(b, '#E8E2B8', '#E8C54E', '#F4F1E2', bars);
      s += poly([[24, 3], [34, -1], [35, 7]], '#E8E2B8', 'opacity="0.9"') + poly([[20, 14], [24, 21], [28, 15]], '#D9CFA0');
      return s + '<path d="M0 2 L4 2.5" stroke="#2C3A44" stroke-width="0.8"/>' + eye(11, -5, 3, '#E8B84E');
    } },
  dapedium: { name: 'Dapedium', tier: 'Selten', water: 'Meer und Lagune', cm: 30, note: 'Jurazeit: fast rund, glänzende Rautenschuppen',
    draw() {
      const b = [[0, 0], [5, -10], [16, -24], [34, -31], [54, -30], [72, -20], [82, -10], [87, -5], [87, 5], [82, 10], [72, 20], [54, 30], [34, 31], [16, 24], [5, 10]];
      let s = poly([[44, -28], [52, -36], [78, -22], [84, -11], [70, -18]], '#3A4C6E') + poly([[52, 28], [58, 34], [78, 20], [84, 11], [70, 18]], '#3A4C6E');
      s += poly([[84, -5], [100, -18], [95, 0], [100, 18], [84, 5]], '#3A4C6E') + poly([[86, -5], [97, -14], [93, -6]], '#5A7094');
      let sc = '';
      for (let x = 18, i = 0; x < 90; x += 6.5, i++) for (let y = -34 + (i % 2) * 3.25; y < 34; y += 6.5) {
        const sheen = Math.abs((x - 30) * 0.5 - (y + 10)) < 6;
        sc += poly([[x, y], [x + 3.25, y - 3.1], [x + 6.5, y], [x + 3.25, y + 3.1]], sheen ? '#C9A46A' : (i + Math.round(y)) % 3 ? '#5A7094' : '#46597E', `opacity="${sheen ? 0.55 : 0.7}" stroke="#2C3A54" stroke-width="0.5"`);
      }
      s += body(b, '#4E6488', '#3A4C6E', '#7F96B8', sc + poly([[-2, -30], [19, -30], [21, 0], [19, 30], [-2, 30]], '#5A7094')
        + '<path d="M19 -28 L21 0 L19 28 M9 -16 L12 -2 L8 12" fill="none" stroke="#3A4C6E" stroke-width="0.9"/>');
      s += poly([[22, 6], [33, 1], [34, 9]], '#3A4C6E');
      return s + '<path d="M0 1 L3 1.5" stroke="#2C3A44" stroke-width="0.8"/>' + eye(11, -6, 3.2, '#E8B84E', '#C9A46A');
    } },
  coelacanth: { name: 'Quastenflosser', tier: 'Selten', water: 'Meer und Lagune', cm: 150, note: 'Entwurf A (gewählt)' },
  eel: { name: 'Aal', tier: 'Häufig', water: 'Fluss', cm: 75, note: 'Lang und schmal, Flossensaum um den Schwanz, gelber Bauch',
    draw() {
      const b = [[0, 1], [2, -2], [8, -4.5], [20, -5.5], [60, -5.2], [85, -4], [96, -2], [100, 0], [96, 2], [85, 4], [60, 5.2], [20, 5.5], [8, 4.5], [2, 3]];
      let s = poly([[30, -5.4], [34, -8.5], [92, -7], [101.5, -1], [101.5, 1], [92, 7], [50, 8.5], [46, 5.2]], '#8E8E5E');
      s += body(b, '#7A7E56', '#5A5E3E', '#E0D08A', '', -0.2, 0.15);
      s += poly([[11, 0.5], [15, -2], [16, 2.5]], '#9A9A6A');
      return s + '<path d="M0 1.5 L6 2" stroke="#2C3A44" stroke-width="0.6"/>' + eye(4, -1.6, 1.2, '#E8B84E');
    } },
  goby: { name: 'Grundel', tier: 'Häufig', water: 'Fluss', cm: 7, note: 'Großer Kopf, Augen oben, sitzt am Grund',
    draw() {
      const b = [[0, 1], [2, -5], [8, -9], [20, -9], [50, -7], [78, -5], [86, -4], [86, 4], [78, 5], [50, 7], [20, 9], [6, 8], [1, 5]];
      let s = poly([[22, -8], [26, -17], [32, -15], [36, -8]], '#B39C72') + rays(23, -8, 33, -16, 4, '#7A6548', 0.8);
      s += poly([[44, -7], [48, -13], [70, -11], [74, -5]], '#B39C72') + poly([[48, 7], [52, 12], [70, 10], [74, 5]], '#B39C72');
      s += poly([[84, -4], [92, -9], [99, -6], [101, 0], [99, 6], [92, 9], [84, 4]], '#B39C72') + rays(87, -7, 98, 7, 5, '#7A6548');
      const blot = [25, 40, 55, 70].map((x, i) => poly([[x, -1], [x + 5, -4], [x + 9, 0], [x + 4, 3]], '#7A6548', 'opacity="0.85"')
        + `<circle cx="${x + 2}" cy="${-6 + i % 2}" r="1" fill="#7A6548"/>`).join('');
      s += body(b, '#C9B48A', '#9C8560', '#EFE4CC', blot, -0.3, 0.25);
      s += poly([[16, 8], [20, 13], [28, 13], [30, 8]], '#E3D6BC') + poly([[18, 2], [30, -3], [32, 6], [24, 9]], '#B39C72', 'opacity="0.9"');
      return s + '<path d="M0 2 L5 3" stroke="#2C3A44" stroke-width="0.7"/>' + eye(9, -8, 2.6, '#E8B84E', '#7A6548');
    } },
  lungfish: { name: 'Urzeit-Lungenfisch', tier: 'Selten', water: 'Fluss', cm: 110, note: 'Große Schuppen, Paddelflossen, Speerschwanz',
    draw() {
      const b = [[0, 2], [3, -4], [10, -8], [25, -11], [50, -11], [72, -8], [88, -4], [100, 0], [88, 4], [72, 8], [50, 11], [25, 11], [10, 9], [2, 5]];
      let s = poly([[55, -10.5], [60, -15], [90, -7], [103, 0], [90, 7], [60, 15], [58, 10.5]], '#6E6248') + rays(60, -14, 90, -7, 8, '#4E4535');
      const blot = [22, 38, 52, 66, 80].map((x, i) => poly([[x, -6 + i % 2 * 3], [x + 4, -8 + i % 2 * 3], [x + 7, -4 + i % 2 * 3], [x + 3, -2 + i % 2 * 3]], '#4E4535', 'opacity="0.7"')).join('');
      s += body(b, '#7C6E52', '#5E5340', '#C9B48A', crescents(14, 90, -11, 11, 5, '#4E4535', 0.5) + blot, -0.2, 0.25);
      const paddle = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${poly([[0, -1.6], [8, -1.8], [9, 1.8], [0, 1.6]], '#6E6248')}${poly([[8, -1.8], [15, -4], [18, 0], [15, 4], [8, 1.8]], '#A89A72')}</g>`;
      s += paddle(15, 5, 40) + paddle(48, 9, 45);
      return s + '<path d="M0 3 L7 4" stroke="#2C3A44" stroke-width="0.7"/>' + eye(6, -2, 1.5, '#C9A46A');
    } },
  bothriolepis: { name: 'Panzerfisch', tier: 'Selten', water: 'Fluss', cm: 28, note: 'Bothriolepis: Knochenpanzer, Arme, Augen oben',
    draw() {
      let s = poly([[86, -3], [102, -13], [98, -4], [94, 2], [86, 3]], '#6E7A5E') + poly([[88, 2], [95, 6], [92, 2]], '#6E7A5E');
      s += poly([[56, -7], [62, -13], [68, -6]], '#6E7A5E');
      s += body([[40, -9], [60, -7], [80, -4], [88, -3], [88, 3], [80, 4], [60, 6], [40, 9]], '#7E8A6E', '#66725A', '#A8B094');
      const armor = [[0, 2], [3, -7], [10, -13], [38, -14], [44, -9], [44, 9], [38, 12], [6, 11], [1, 7]];
      let pits = '';
      for (let x = 6; x < 42; x += 4) for (let y = -11; y < 11; y += 4) pits += `<circle cx="${x + (y % 8 ? 2 : 0)}" cy="${y}" r="0.5" fill="#6E6244" opacity="0.6"/>`;
      s += body(armor, '#A08E5E', '#86754A', '#C2B080', pits + '<path d="M16 -14 L16 12 M30 -14 L30 12 M3 0 L44 0 M16 -6 L30 6 M16 6 L30 -6" stroke="#6E6244" stroke-width="0.9" fill="none"/>');
      const arm = (dy, col) => poly([[14, 4 + dy], [30, 10 + dy], [30, 13 + dy], [13, 8 + dy]], col) + poly([[29, 10 + dy], [44, 16 + dy], [43, 19 + dy], [28, 13 + dy]], col)
        + `<circle cx="29.5" cy="${11.5 + dy}" r="1.3" fill="#6E6244"/>`;
      s = arm(-1.5, '#86754A') + s + arm(0, '#B09C68');
      return s + eye(13.5, -13, 1.6, '#E8B84E', '#6E6244') + eye(11, -12, 2.1, '#E8B84E', '#6E6244');
    } },
  // ---- super selten (Andre, 9. Dezember 2026: 2 je Biom), Inseln ----
  helicoprion: { name: 'Kreissägenhai', tier: 'Sehr selten', water: 'Meer und Lagune', cm: 300, note: 'Helicoprion: Zahnspirale im Unterkiefer, schiefergrau',
    draw() {
      let s = poly([[83, -4], [99, -24], [104, -22], [94, -1], [103, 13], [99, 15], [83, 4]], '#3F5E74');            // Schwanz, oben länger
      s += poly([[37, -14], [47, -29], [52, -28], [57, -12]], '#3F5E74') + poly([[70, -9], [74, -15], [77, -7]], '#3F5E74');   // Rückenflossen
      s += poly([[58, 10], [64, 16], [68, 8]], '#3F5E74');
      const b = [[0, 3], [2, -3], [8, -9], [20, -14], [40, -16], [60, -13], [75, -8], [85, -4], [85, 4], [75, 6], [60, 9], [40, 12], [22, 13], [10, 11], [3, 7]];
      s += body(b, '#5E7F96', '#3F5E74', '#D8E2E4', [16, 19, 22, 25].map((x) => `<path d="M${x} -6 L${x - 1} 4" stroke="#2E4658" stroke-width="0.8"/>`).join(''), -0.2, 0.28);
      s += poly([[22, 9], [33, 21], [37, 20], [32, 9]], '#4E6E84');                                                    // Brustflosse
      // Zahnspirale vorn unter dem Kinn: Zahnfleisch-Scheibe, Zähne nach außen, nach innen kleiner
      const cx = 9, cy = 9;
      let w = `<circle cx="${cx}" cy="${cy}" r="5.2" fill="#C98E7A"/>`;
      for (let i = 0; i < 16; i++) { const a = -Math.PI * 0.15 + i * 0.42, r = 5.2 - i * 0.22, t = 2.2 - i * 0.07;
        const p = (rr, da) => [cx + Math.cos(a + da) * rr, cy + Math.sin(a + da) * rr];
        w += poly([p(r - 0.6, -0.17), p(r + t, 0), p(r - 0.6, 0.17)], '#F2EBD9'); }
      w += `<path d="M${cx + 3} ${cy} A3 3 0 1 1 ${cx} ${cy - 3} A2 2 0 1 1 ${cx - 1.6} ${cy + 0.6}" fill="none" stroke="#A86E5C" stroke-width="0.7"/>`;
      return s + w + '<path d="M1 4 L12 5" stroke="#2C3A44" stroke-width="0.7"/>' + eye(8, -3, 1.4, '#E8B84E');
    } },
  hyneria: { name: 'Hyneria', tier: 'Sehr selten', water: 'Fluss', cm: 250, note: 'Riesiger Quastenflosser-Räuber: breiter Kopf, Fangzähne, olivgrün gefleckt',
    draw() {
      let s = poly([[84, -5], [97, -17], [104, 0], [97, 17], [84, 5]], '#4E5A38') + rays(88, -9, 97, 9, 5, '#3A4428');
      s += poly([[56, -13], [62, -21], [68, -11]], '#4E5A38') + poly([[72, -9], [78, -15], [82, -7]], '#4E5A38') + poly([[64, 11], [70, 17], [74, 9]], '#4E5A38');
      const b = [[0, 2], [2, -5], [8, -11], [22, -15], [45, -15], [68, -11], [85, -6], [88, -4], [88, 4], [85, 6], [68, 10], [45, 14], [22, 15], [8, 12], [2, 7]];
      const spots = [[30, -8], [40, -4], [50, -9], [58, -3], [66, -7], [36, 3], [74, -2], [46, 6]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${2.2 - i % 3 * 0.4}" ry="1.6" fill="#3A4428" opacity="0.7"/>`).join('');
      s += body(b, '#6E7A4E', '#4E5A38', '#D9CFA0', crescents(26, 86, -15, 15, 5, '#4E5A38', 0.4) + spots + '<path d="M2 -6 L14 -12 L22 -13 M20 -13 L22 4 L14 12" stroke="#4E5A38" stroke-width="0.9" fill="none"/>', -0.22, 0.28);
      // Lappenflossen wie beim Lungenfisch, kräftiger
      const lobe = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${poly([[0, -2.4], [9, -2.6], [10, 2.6], [0, 2.4]], '#5E6A40')}${poly([[9, -2.6], [16, -5], [20, 0], [16, 5], [9, 2.6]], '#8A9660')}</g>`;
      s += lobe(20, 10, 40) + lobe(52, 11, 45);
      // Maul mit Fangzähnen
      s += '<path d="M0 3 L16 5" stroke="#2C3A44" stroke-width="0.8"/>';
      for (const [x, h] of [[3, 3], [7, 2.2], [10.5, 2.6], [14, 1.8]]) s += poly([[x - 0.8, 3.3 + x * 0.12], [x + 0.8, 3.4 + x * 0.12], [x, 3.3 + x * 0.12 + h]], '#F2EBD9');
      for (const [x, h] of [[5, 2], [12, 1.6]]) s += poly([[x - 0.7, 4 + x * 0.12], [x + 0.7, 4 + x * 0.12], [x, 4 + x * 0.12 - h]], '#F2EBD9');
      return s + eye(9, -5, 1.7, '#E8B84E');
    } },
  // ---- Eiszeit (Vorschlag 11. Dezember 2026): Süßwasser und Meer ----
  arcticChar: { name: 'Seesaibling', biome: 'Eiszeit', tier: 'Häufig', water: 'Süßwasser', cm: 50, note: 'Olivgrüner Rücken, roter Bauch, weiße Flossensäume',
    draw() {
      let s = poly([[84, -4], [99, -16], [95, 0], [99, 16], [84, 4]], '#5E6E48') + rays(87, -12, 97, 12, 5, '#3E4A30');
      s += poly([[38, -15], [44, -24], [54, -22], [56, -14]], '#5E6E48') + rays(40, -15, 53, -22, 5, '#3E4A30') + poly([[70, -10], [73, -14], [76, -9]], '#5E6E48');
      const b = [[0, 2], [3, -5], [10, -11], [24, -15], [45, -16], [66, -12], [80, -6], [86, -4], [86, 4], [80, 6], [66, 10], [45, 14], [24, 13], [10, 10], [3, 6]];
      const fin = (pts) => poly(pts, '#E0683A') + `<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[1][0]}" y2="${pts[1][1]}" stroke="#FFFFFF" stroke-width="1.4"/>`;
      s += fin([[48, 12], [53, 20], [58, 12]]) + fin([[62, 10], [67, 18], [72, 9]]);
      const dots = [[22, -9], [30, -11], [38, -8], [46, -12], [54, -9], [62, -7], [70, -5], [28, -4], [44, -3], [58, -2], [74, -1], [36, 1], [52, 2], [66, 2]]
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.4}" fill="${i % 4 === 3 ? '#E0683A' : '#EFE4B8'}"/>`).join('');
      s += body(b, '#6E7E5A', '#4E5E40', '#E8743E', dots + '<path d="M16 -10 Q19 -1 16 9" stroke="#3E4A30" stroke-width="0.9" fill="none"/>', -0.25, 0.12);
      s += fin([[20, 6], [31, 15], [34, 13], [27, 6]]);
      return s + '<path d="M0 3 L8 4" stroke="#2C3A44" stroke-width="0.8"/>' + eye(9, -4, 1.9, '#E8B84E');
    } },
  grayling: { name: 'Äsche', biome: 'Eiszeit', tier: 'Häufig', water: 'Süßwasser', cm: 30, note: 'Silbergrau, riesige Rückenflosse wie eine Fahne',
    draw() {
      let s = poly([[84, -3], [100, -15], [94, 0], [100, 15], [84, 3]], '#7E7A90');
      s += poly([[24, -10], [28, -30], [40, -34], [56, -28], [62, -9]], '#6E6A8A') + rays(26, -11, 58, -31, 9, '#4E4A6A', 0.8);
      s += [[32, -26], [40, -28], [48, -25], [36, -19], [46, -18], [54, -20], [30, -16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#C25A6E" opacity="0.85"/>`).join('');
      s += poly([[56, -27], [62, -9], [58, -9], [54, -25]], '#2E8F86', 'opacity="0.5"') + poly([[70, -8], [73, -12], [76, -7]], '#7E7A90');
      s += poly([[44, 9], [48, 16], [53, 8]], '#B85C6E') + poly([[64, 7], [68, 13], [73, 5]], '#B85C6E');
      const b = [[0, 1], [3, -4], [10, -8], [24, -11], [45, -12], [66, -9], [80, -5], [86, -3], [86, 3], [80, 5], [66, 8], [45, 10], [24, 10], [10, 8], [3, 5]];
      const spots = [[18, -4], [23, -1], [27, -5], [21, 3], [30, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="#2C3A44"/>`).join('');
      const lines = [-5, -1, 3].map((y) => `<path d="M22 ${y} L84 ${y * 0.5}" stroke="#6E7A84" stroke-width="0.6" opacity="0.6"/>`).join('');
      s += body(b, '#A9B2B8', '#6E7A84', '#E8ECEA', lines + spots + crescents(20, 84, -12, 10, 4.5, '#6E7A84', 0.35));
      s += poly([[18, 5], [27, 11], [29, 8], [23, 5]], '#A88A98');
      return s + '<path d="M0 2 L4 2.5" stroke="#2C3A44" stroke-width="0.7"/>' + eye(7, -2.5, 1.9, '#E8B84E');
    } },
  sturgeon: { name: 'Ur-Stör', biome: 'Eiszeit', tier: 'Selten', water: 'Süßwasser', cm: 160, note: 'Reihen aus Knochenplatten, spitze Schnauze mit Barteln',
    draw() {
      let s = poly([[88, -4], [104, -17], [106, -15], [96, 1], [100, 6], [97, 7], [88, 3]], '#5E5A4E');
      s += poly([[70, -8], [76, -14], [80, -6]], '#5E5A4E') + poly([[70, 5], [75, 11], [78, 5]], '#5E5A4E') + poly([[52, 8], [57, 13], [60, 7]], '#6E6A5C');
      const b = [[0, -1], [6, -3], [16, -6], [30, -10], [50, -11], [70, -8], [84, -4], [90, -3], [90, 3], [84, 3], [70, 5], [50, 8], [30, 9], [16, 7], [6, 3]];
      s += body(b, '#7E7A6A', '#5E5A4E', '#E2DCCB', '<path d="M18 -7 Q22 0 18 7" stroke="#4E4A40" stroke-width="0.9" fill="none"/>', -0.2, 0.25);
      const dia = (x, y, r) => poly([[x - r, y], [x, y - r * 0.8], [x + r, y], [x, y + r * 0.8]], '#E2D9C2', 'stroke="#5E5A4E" stroke-width="0.5"');
      for (let x = 24; x < 72; x += 5) s += dia(x, -9.6 + Math.max(0, x - 50) * 0.08, 1.9);
      for (let x = 26; x < 86; x += 5) s += dia(x, -1.2 + (x - 26) * 0.01, 1.5);
      for (let x = 30; x < 66; x += 6) s += dia(x, 7.2 - Math.max(0, x - 50) * 0.08, 1.3);
      s += poly([[22, 6], [34, 14], [36, 11], [28, 6]], '#6E6A5C');
      for (const x of [5, 7, 9, 11]) s += `<line x1="${x}" y1="${2 + x * 0.12}" x2="${x - 0.5}" y2="${6 + x * 0.12}" stroke="#4E4A40" stroke-width="0.6"/>`;
      return s + eye(13, -3.5, 1.1, '#E8B84E', '#4E4A40');
    } },
  kilch: { name: 'Kilch', biome: 'Eiszeit', tier: 'Selten', water: 'Süßwasser', cm: 25, note: 'Kleine silberne Renke, seit etwa 1970 ausgestorben',
    draw() {
      let s = poly([[84, -3], [101, -18], [93, 0], [101, 18], [84, 3]], '#9AAAB8');
      s += poly([[34, -14], [40, -24], [46, -23], [50, -13]], '#9AAAB8') + poly([[68, -9], [71, -13], [74, -8]], '#9AAAB8');
      s += poly([[46, 12], [50, 18], [55, 11]], '#C9D4DA') + poly([[62, 9], [66, 14], [72, 7]], '#C9D4DA');
      const b = [[0, 0], [3, -6], [10, -11], [24, -14], [45, -14], [64, -10], [78, -5], [86, -3], [86, 3], [78, 5], [64, 9], [45, 12], [24, 12], [10, 9], [3, 5]];
      s += body(b, '#C9D4DA', '#7E98AE', '#F4F6F4', crescents(20, 84, -14, 12, 5, '#8EA2B4', 0.45) + poly([[20, -2], [84, -1], [84, 1], [20, 1.5]], '#FFFFFF', 'opacity="0.5"'));
      s += poly([[18, 4], [28, 10], [30, 7], [24, 4]], '#C9D4DA');
      return s + '<path d="M16 -9 Q19 0 16 8" stroke="#7E98AE" stroke-width="0.8" fill="none"/><path d="M0 1 L4 1.5" stroke="#2C3A44" stroke-width="0.7"/>' + eye(9, -3, 2.4, '#E2E6E8');
    } },
  cod: { name: 'Kabeljau', biome: 'Eiszeit', tier: 'Häufig', water: 'Meer', cm: 80, note: 'Gefleckt braungrün, drei Rückenflossen, Bartfaden am Kinn',
    draw() {
      let s = poly([[84, -4], [97, -14], [98, -5], [99, 5], [97, 14], [84, 4]], '#7A7050');
      s += poly([[28, -14], [32, -23], [42, -14]], '#7A7050') + poly([[46, -14], [50, -21], [60, -11]], '#7A7050') + poly([[63, -10], [67, -16], [76, -6]], '#7A7050');
      s += poly([[42, 13], [46, 19], [58, 10]], '#B8AE8A') + poly([[62, 9], [66, 14], [76, 6]], '#B8AE8A');
      const b = [[0, 2], [2, -5], [9, -11], [22, -15], [40, -15], [60, -11], [76, -6], [86, -4], [86, 4], [76, 6], [60, 9], [40, 13], [22, 14], [9, 11], [2, 7]];
      let dots = '';
      for (let x = 14; x < 84; x += 4.5) for (let y = -14; y < 4; y += 4) dots += `<circle cx="${f(x + (y % 8 ? 2 : 0))}" cy="${y}" r="0.8" fill="#4E4630" opacity="0.6"/>`;
      s += body(b, '#9A8E62', '#6E6544', '#EEE8D8', dots + '<path d="M14 -6 Q40 -9 86 0" stroke="#EEE8D8" stroke-width="1.1" fill="none"/>', -0.25, 0.3);
      s += poly([[20, 4], [30, 10], [31, 5]], '#8A8058');
      return s + '<path d="M0 3 L9 4" stroke="#2C3A44" stroke-width="0.8"/><path d="M5 9 L6 14" stroke="#6E6544" stroke-width="0.9"/><circle cx="6" cy="14.4" r="0.8" fill="#6E6544"/>' + eye(9, -6, 2.2, '#E8B84E');
    } },
  herring: { name: 'Hering', biome: 'Eiszeit', tier: 'Häufig', water: 'Meer', cm: 28, note: 'Blaugrüner Rücken, silberne Seiten, Schwarmfisch',
    draw() {
      let s = poly([[84, -3], [100, -16], [92, 0], [100, 16], [84, 3]], '#6E8A9A');
      s += poly([[40, -10], [44, -17], [52, -9]], '#5E8A96') + poly([[44, 9], [48, 13], [52, 8]], '#C9D6DC') + poly([[64, 6], [68, 10], [74, 4]], '#C9D6DC');
      const b = [[0, 0], [3, -4], [10, -8], [24, -10], [45, -10], [66, -8], [80, -4], [86, -3], [86, 3], [80, 4], [66, 6], [45, 9], [24, 9], [10, 7], [3, 4]];
      s += body(b, '#C9D6DC', '#3E7A86', '#F4F6F4', crescents(18, 84, -10, 9, 4, '#8EA6B0', 0.4) + poly([[16, -1], [84, -1], [84, 0.5], [16, 1]], '#FFFFFF', 'opacity="0.55"'), -0.1, 0.3);
      s += poly([[16, 3], [24, 7], [25, 4]], '#C9D6DC');
      return s + '<path d="M13 -6 Q16 0 13 6" stroke="#6E8A9A" stroke-width="0.7" fill="none"/><path d="M-0.5 0.5 L5 -1" stroke="#2C3A44" stroke-width="0.7"/>' + eye(8, -1.5, 2.3, '#E2E6E8');
    } },
  chimaera: { name: 'Seekatze', biome: 'Eiszeit', tier: 'Selten', water: 'Meer', cm: 100, note: 'Chimäre: riesige grüne Augen, Flossen wie Flügel, Rattenschwanz',
    draw() {
      let s = poly([[22, -16], [26, -32], [30, -31], [36, -14]], '#6E6250') + '<line x1="22.5" y1="-16" x2="26.5" y2="-33" stroke="#F2EBD9" stroke-width="1"/>';
      s += poly([[40, -12], [44, -17], [76, -6], [80, -3]], '#7A6E5A') + poly([[76, -2.5], [100, -1.6], [100, 2], [76, 4.5]], '#6E6250');
      s += poly([[40, 10], [44, 16], [48, 10]], '#8E8A7A');
      const b = [[0, 2], [1, -6], [6, -13], [16, -17], [30, -16], [46, -11], [62, -6], [78, -2.5], [100, -0.4], [100, 0.4], [78, 2.5], [62, 5], [46, 9], [30, 13], [16, 14], [6, 11], [1, 7]];
      const spots = [[24, -12], [32, -11], [40, -8], [48, -7], [56, -5], [28, -6], [38, -3], [64, -3], [50, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#F2EBD9" opacity="0.9"/>`).join('');
      s += body(b, '#A8A08E', '#7A6E5A', '#E8E2D6', spots + '<path d="M8 -1 Q14 3 20 0 T32 1 T46 0 T62 0 T80 0" stroke="#5E5444" stroke-width="0.7" fill="none"/>', -0.25, 0.3);
      s += poly([[16, 6], [38, 12], [50, 23], [30, 25], [15, 12]], '#8E8A7A', 'opacity="0.95"') + '<path d="M16 6 L38 12 L50 23" stroke="#5E5444" stroke-width="1" fill="none"/>';
      s += '<rect x="0" y="3.5" width="2.6" height="2" fill="#F2EBD9"/><path d="M0 5.5 L4 6" stroke="#2C3A44" stroke-width="0.7"/>';
      return s + eye(10, -6, 4.2, '#5FD08E', '#2E5E44');
    } },
  icefish: { name: 'Eisfisch', biome: 'Eiszeit', tier: 'Selten', water: 'Meer', cm: 35, note: 'Fast durchsichtig, Blut ohne Rot, flache Entenschnauze',
    draw() {
      let s = poly([[86, -3], [99, -11], [101, 0], [99, 11], [86, 3]], '#D2DCE0', 'opacity="0.8"') + rays(88, -8, 99, 8, 5, '#9AAAB4');
      s += poly([[30, -10.5], [34, -22], [42, -20], [44, -10]], '#2C3A44', 'opacity="0.85"') + poly([[48, -10], [52, -15], [80, -6], [82, -3.5]], '#8E9EA8', 'opacity="0.7"');
      s += poly([[52, 9], [56, 13], [80, 6], [82, 3.5]], '#C9D4DA', 'opacity="0.8"') + poly([[24, 8], [30, 18], [34, 16], [30, 8]], '#2C3A44', 'opacity="0.85"');
      const b = [[0, 1], [2, -2], [14, -4], [22, -8], [34, -11], [54, -10], [72, -6], [84, -3.5], [88, -3], [88, 3], [84, 3.5], [72, 6], [54, 9], [34, 10], [22, 8], [14, 4], [2, 3]];
      let ribs = '<path d="M20 -1 L88 -0.4" stroke="#AFC0C8" stroke-width="1.2"/>';
      for (let x = 24; x < 84; x += 3.5) ribs += `<line x1="${x}" y1="-5" x2="${x + 1.5}" y2="4" stroke="#BFCDD4" stroke-width="0.5"/>`;
      s += `<g opacity="0.85">${body(b, '#DCE6EA', '#B4C4CC', '#F4F8F8', ribs + '<ellipse cx="32" cy="3" rx="7" ry="3.5" fill="#E8EEF0"/>', -0.25, 0.3)}</g>`;
      s += poly([[30, 2], [42, 8], [46, 16], [36, 14], [30, 6]], '#E8EEF0', 'opacity="0.85"') + rays(32, 4, 44, 14, 5, '#AFC0C8');
      return s + '<path d="M0 1.5 L18 2.5" stroke="#5E6E78" stroke-width="0.7"/>' + eye(22, -5, 2.4, '#C9D2D6', '#5E6E78');
    } },
  // ---- super selten, Vorschläge für die anderen Biome (nur Entwürfe) ----
  megalodon: { name: 'Megalodon-Jungtier', biome: 'Eiszeit', tier: 'Sehr selten', water: 'Meer', cm: 280, note: 'Junger Riesenhai: gedrungen, breites Maul voller Dreieckszähne',
    draw() {
      let s = poly([[82, -5], [97, -25], [103, -23], [93, -1], [102, 16], [97, 18], [82, 5]], '#56656A');
      s += poly([[36, -17], [46, -33], [53, -32], [58, -15]], '#56656A') + poly([[71, -10], [75, -16], [78, -8]], '#56656A') + poly([[60, 11], [65, 17], [69, 9]], '#56656A');
      const b = [[0, 2], [2, -5], [9, -13], [22, -18], [42, -19], [62, -15], [76, -9], [85, -4], [85, 4], [76, 7], [62, 11], [42, 15], [22, 16], [8, 13], [2, 7]];
      s += body(b, '#7A8A8E', '#56656A', '#E8ECEA', [17, 20, 23, 26, 29].map((x) => `<path d="M${x} -8 L${x - 1} 5" stroke="#3E4A4E" stroke-width="0.9"/>`).join(''), -0.2, 0.25);
      s += poly([[24, 12], [36, 26], [41, 25], [35, 12]], '#66767A');
      // offenes Maul mit Zahnreihen
      s += poly([[0, 3], [14, 1], [17, 6], [3, 9]], '#7A3A3A');
      for (let i = 0; i < 5; i++) { const x = 2 + i * 3; s += poly([[x, 1.6 + i * -0.1], [x + 2, 1.5], [x + 1, 4]], '#F7F2E6') + poly([[x + 0.6, 8.6 - i * 0.6], [x + 2.4, 8.3 - i * 0.6], [x + 1.5, 6 - i * 0.6]], '#F7F2E6'); }
      return s + eye(9, -5, 1.4, '#2C3A44', '#2C3A44');
    } },
  saberSalmon: { name: 'Säbelzahnlachs', biome: 'Eiszeit', tier: 'Sehr selten', water: 'Fluss', cm: 200, note: 'Laichfarben rot und oliv, Hakenkiefer, zwei Säbelzähne vorn',
    draw() {
      let s = poly([[84, -4], [99, -16], [102, -13], [96, 0], [102, 13], [99, 16], [84, 4]], '#4E5A3E');
      s += poly([[40, -13], [47, -23], [55, -12]], '#4E5A3E') + poly([[70, -8], [73, -12], [76, -7]], '#4E5A3E') + poly([[60, 9], [66, 14], [69, 8]], '#4E5A3E');
      const b = [[0, 1], [3, -5], [10, -10], [24, -14], [45, -15], [66, -11], [80, -6], [86, -4], [86, 4], [80, 6], [66, 9], [45, 12], [24, 12], [10, 9], [3, 5]];
      const dots = [[30, -10], [38, -12], [48, -11], [58, -9], [68, -7], [76, -5], [44, -7], [62, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="#2E3424"/>`).join('');
      s += body(b, '#B8584A', '#4E5A3E', '#E8D9C2', dots + '<path d="M17 -9 Q20 -1 17 8" stroke="#8E3E34" stroke-width="1" fill="none"/>', -0.15, 0.3);
      s += poly([[20, 8], [29, 15], [32, 14], [27, 8]], '#8E3E34');
      // Hakenkiefer und Säbelzähne (zeigen schräg nach vorn unten)
      s += '<path d="M-1 1 Q3 -2 7 0 M0 4 L11 5" stroke="#2C3A44" stroke-width="0.8" fill="none"/>';
      s += poly([[1, 2], [3, 2.2], [-2.5, 8]], '#F2EBD9') + poly([[4, 2.4], [5.6, 2.6], [2, 8.4]], '#E2DBC8');
      return s + eye(9, -3, 1.5, '#E8B84E');
    } },
  // Australien, Wasserloch im Outback (Andre, 19. Dezember 2026: Angeln an, Fische sind auch Köder fürs Landkrokodil)
  barramundi: { name: 'Barramundi', biome: 'Australien', tier: 'Häufig', water: 'Wasserloch', cm: 80, note: 'Silbern, eingedellte Stirn, großes Maul, rot leuchtende Augen',
    draw() {
      let s = poly([[84, -5], [100, -19], [103, -16], [96, 0], [103, 16], [100, 19], [84, 5]], '#7E8A86') + rays(88, -14, 99, 0, 5, '#5E6A66');
      s += poly([[30, -15], [36, -27], [44, -27], [50, -15]], '#6E7A76') + rays(32, -16, 46, -26, 6, '#4E5A56', 0.8);
      s += poly([[52, -14], [58, -22], [70, -18], [74, -10]], '#7E8A86') + poly([[56, 11], [62, 18], [72, 14], [74, 8]], '#8E9A96');
      const b = [[0, -1], [5, -8], [12, -12], [22, -16], [46, -17], [66, -14], [80, -7], [86, -5], [86, 5], [80, 7], [66, 12], [46, 15], [24, 14], [10, 10], [2, 5]];
      s += body(b, '#B4BEBA', '#6E7E78', '#EEF0EA', crescents(20, 84, -17, 15, 5, '#7E8A86', 0.45) + '<path d="M18 -11 Q22 0 18 10" stroke="#8E9A96" stroke-width="1" fill="none"/>', -0.2, 0.3);
      s += poly([[24, 9], [30, 18], [34, 16], [30, 9]], '#9AA6A2') + poly([[36, 12], [40, 19], [45, 12]], '#9AA6A2');
      s += '<path d="M-1 -1 L13 3" stroke="#2C3A44" stroke-width="1"/>' + poly([[-1, -1], [1, 3], [5, 4], [2, 0.5]], '#D8DCD6');
      return s + `<circle cx="9" cy="-6" r="3.6" fill="#D85A3A" opacity="0.55"/>` + eye(9, -6, 2.4, '#E87A4A');
    } },
  rainbowfish: { name: 'Regenbogenfisch', biome: 'Australien', tier: 'Häufig', water: 'Wasserloch', cm: 10, note: 'Hoher Rücken, vorn blau, hinten orange, Flossen mit dunklem Saum',
    draw() {
      let s = poly([[82, -4], [98, -15], [95, 0], [98, 15], [82, 4]], '#E8784A') + rays(86, -10, 96, 0, 4, '#B8542E');
      s += poly([[34, -20], [40, -32], [56, -30], [72, -14], [56, -16]], '#E89A4A', 'stroke="#2C3A44" stroke-width="0.5"') + rays(38, -20, 66, -28, 7, '#B8542E');
      s += poly([[36, 20], [42, 30], [60, 28], [74, 12], [56, 16]], '#E89A4A', 'stroke="#2C3A44" stroke-width="0.5"');
      const b = [[0, 1], [4, -8], [14, -18], [32, -24], [52, -22], [70, -13], [84, -5], [84, 5], [70, 13], [52, 22], [32, 24], [14, 18], [4, 8]];
      const stripes = [-12, -6, 0, 6, 12].map((y) => `<path d="M24 ${y} L84 ${y * 0.5}" stroke="#F2C24E" stroke-width="1.1" opacity="0.6"/>`).join('');
      s += body(b, '#E8884A', '#4F7FC6', '#F6D8A8', poly([[-5, -30], [40, -30], [52, 0], [40, 30], [-5, 30]], '#5E9AD8', 'opacity="0.85"') + stripes, -0.2, 0.3);
      s += poly([[20, 6], [30, 14], [32, 8]], '#F2C24E', 'opacity="0.85"');
      return s + '<path d="M0 2 L6 2.5" stroke="#2C3A44" stroke-width="0.8"/>' + eye(10, -4, 3, '#E8E2C8');
    } },
  saratoga: { name: 'Saratoga', biome: 'Australien', tier: 'Selten', water: 'Wasserloch', cm: 90, note: 'Uralte Knochenzüngler: Maul nach oben, zwei Barteln, große Schuppen mit roten Flecken',
    draw() {
      let s = poly([[86, -4], [100, -13], [104, 0], [100, 13], [86, 4]], '#6E5A3E') + rays(90, -9, 101, 0, 5, '#4E402C');
      s += poly([[58, -9], [64, -17], [82, -9], [86, -5]], '#6E5A3E') + poly([[58, 9], [64, 16], [82, 9], [86, 5]], '#6E5A3E');
      const b = [[0, -4], [3, -8], [12, -10], [30, -11], [56, -10], [76, -7], [88, -4], [88, 4], [76, 7], [56, 10], [30, 11], [12, 10], [3, 6]];
      const red = [[26, -5], [36, -3], [46, -6], [56, -2], [66, -5], [31, 3], [51, 4], [71, 1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#C24A3A" opacity="0.8"/>`).join('');
      s += body(b, '#B89A62', '#5E5236', '#E8DCB8', crescents(18, 88, -11, 11, 7, '#4E402C', 0.6) + red, -0.22, 0.25);
      s += poly([[18, 7], [26, 15], [30, 13], [24, 7]], '#8E764E');
      // Maul schräg nach oben, Barteln am Kinn
      s += '<path d="M-1 -4 L12 1" stroke="#2C3A44" stroke-width="1"/><path d="M2 3 Q-4 7 -6 12 M3 3.5 Q-1 8 -2 13" stroke="#6E5A3E" stroke-width="0.9" fill="none" stroke-linecap="round"/>';
      return s + eye(9, -5, 2, '#E8C04E');
    } },
  dunkleosteus: { name: 'Dunkleosteus', biome: 'Australien', tier: 'Sehr selten', water: 'Meer', cm: 350, note: 'Riesen-Panzerfisch: Kopf aus Knochenplatten, Kiefer wie Klingen',
    draw() {
      let s = poly([[80, -4], [97, -22], [102, -20], [91, 0], [100, 15], [96, 17], [80, 4]], '#3F4E5A');
      s += poly([[46, -14], [54, -25], [60, -12]], '#3F4E5A') + poly([[60, 9], [66, 15], [70, 7]], '#3F4E5A');
      s += body([[30, -16], [50, -14], [70, -9], [82, -4], [82, 4], [70, 6], [50, 11], [30, 14]], '#5E6E7A', '#3F4E5A', '#C9D2D6');
      const plate = [[0, 4], [1, -6], [6, -14], [16, -19], [32, -19], [38, -12], [38, 13], [30, 17], [14, 18], [4, 12]];
      s += body(plate, '#8A7A60', '#6E604A', '#B8A888', '<path d="M14 -19 L18 -2 L14 18 M26 -19 L28 16 M4 -8 L18 -2 L38 -2 M18 -2 L30 8" stroke="#5E5240" stroke-width="1" fill="none"/>', -0.2, 0.3);
      // Klingenkiefer: Spitzen oben und unten
      s += poly([[-1, 3], [3, 1], [6, 3], [3, 4]], '#E8E0C8') + poly([[0, 6], [4, 9], [7, 6]], '#E8E0C8') + '<path d="M0 4.5 L16 5" stroke="#2C3A44" stroke-width="1"/>';
      s += poly([[22, 13], [34, 24], [38, 22], [32, 12]], '#6E604A');
      return s + `<circle cx="10" cy="-6" r="3.4" fill="#5E5240"/>` + eye(10, -6, 1.7, '#E8B84E', '#5E5240');
    } },
  gogonasus: { name: 'Gogonasus', biome: 'Australien', tier: 'Sehr selten', water: 'Fluss', cm: 40, note: 'Kleiner Quastenflosser aus dem Gogo-Riff: große Augen, goldene Rautenschuppen',
    draw() {
      let s = poly([[82, -5], [96, -15], [103, 0], [96, 15], [82, 5]], '#3A6E8E') + rays(86, -11, 100, 0, 5, '#2D5479');
      s += poly([[50, -14], [56, -22], [62, -12]], '#3A6E8E') + poly([[68, -10], [74, -17], [78, -8]], '#3A6E8E') + poly([[64, 9], [70, 15], [74, 8]], '#3A6E8E');
      const b = [[0, 2], [3, -6], [10, -12], [25, -16], [48, -16], [68, -11], [84, -5], [84, 5], [68, 10], [48, 14], [25, 15], [10, 11], [3, 7]];
      s += body(b, '#C9A04E', '#8E6E34', '#EDDDA8', crescents(20, 84, -16, 15, 6, '#8E6E34', 0.55), -0.2, 0.3);
      const lobe = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${poly([[0, -2], [8, -2.2], [9, 2.2], [0, 2]], '#A8843E')}${poly([[8, -2.2], [14, -4.4], [17, 0], [14, 4.4], [8, 2.2]], '#3A6E8E')}</g>`;
      s += lobe(18, 10, 40) + lobe(48, 12, 45);
      return s + '<path d="M0 3 L9 4" stroke="#2C3A44" stroke-width="0.7"/><circle cx="13" cy="-9" r="1" fill="#2C3A44"/>' + eye(8, -3, 3.2, '#4FBFB4', '#8E6E34');
    } },
  xiphactinus: { name: 'Xiphactinus', biome: 'Kreidezeit', tier: 'Sehr selten', water: 'Meer', cm: 450, note: 'Riesiger Raubfisch: Bulldoggen-Maul nach oben, Fangzähne, silberblau',
    draw() {
      let s = poly([[82, -3], [99, -24], [104, -22], [92, 0], [104, 22], [99, 24], [82, 3]], '#3A5E86');
      s += poly([[52, -12], [58, -21], [64, -10]], '#3A5E86') + poly([[40, 10], [48, 17], [52, 9]], '#3A5E86');
      const b = [[0, -3], [2, -9], [10, -13], [26, -14], [50, -13], [70, -9], [84, -3], [84, 3], [70, 7], [50, 11], [26, 13], [10, 12], [2, 6]];
      s += body(b, '#9FB8CC', '#3A5E86', '#EEF3F4', '<path d="M18 -11 Q22 0 18 11" stroke="#5E7E9E" stroke-width="1" fill="none"/>' + Array.from({ length: 12 }, (_, i) => `<line x1="${24 + i * 5}" y1="-1" x2="${26 + i * 5}" y2="-1" stroke="#D8E2EA" stroke-width="0.8"/>`).join(''), -0.22, 0.25);
      s += poly([[16, 8], [28, 19], [31, 17], [26, 8]], '#5E7E9E');
      // Unterkiefer ragt nach oben vor, Fangzähne
      s += '<path d="M-1 -2 L15 2" stroke="#2C3A44" stroke-width="1"/>' + poly([[-2, -3], [2, -4], [3, 0], [-1, 0]], '#6E8AA6');
      for (const [x, h] of [[1, 3.5], [5, 2.4], [9, 2.8], [13, 1.8]]) s += poly([[x - 0.8, -1.4 + x * 0.25], [x + 0.8, -1.2 + x * 0.25], [x, -1.4 + x * 0.25 - h]], '#F7F2E6');
      for (const [x, h] of [[3, 3], [8, 2.6]]) s += poly([[x - 0.8, -0.4 + x * 0.25], [x + 0.8, -0.2 + x * 0.25], [x, x * 0.25 + h]], '#F7F2E6');
      return s + eye(9, -7, 1.9, '#E8B84E');
    } },
  onchopristis: { name: 'Onchopristis', biome: 'Kreidezeit', tier: 'Sehr selten', water: 'Fluss', cm: 300, note: 'Riesen-Sägerochen: lange Säge mit Widerhaken-Zähnen, flacher Körper',
    draw() {
      let s = poly([[86, -2], [99, -14], [103, -12], [95, 0], [101, 7], [98, 9], [86, 2]], '#5E5440');
      s += poly([[52, -7], [58, -16], [63, -6]], '#5E5440') + poly([[70, -4], [75, -12], [79, -3]], '#5E5440');
      // Säge: lang und flach, Zähne als Widerhaken nach hinten
      let saw = poly([[0, -1.6], [32, -2.6], [32, 2.6], [0, 1.6]], '#8A7E62');
      for (let x = 2; x < 31; x += 4) saw += poly([[x, -1.7 - x * 0.03], [x + 2.4, -4.4 - x * 0.03], [x + 1.6, -1.8 - x * 0.03]], '#F2EBD9', 'stroke="#5E5440" stroke-width="0.35"') + poly([[x, 1.7 + x * 0.03], [x + 2.4, 4.4 + x * 0.03], [x + 1.6, 1.8 + x * 0.03]], '#F2EBD9', 'stroke="#5E5440" stroke-width="0.35"');
      const b = [[30, -2], [36, -6], [46, -9], [64, -8], [80, -4], [88, -2], [88, 2], [80, 4], [64, 7], [46, 9], [36, 6], [30, 3]];
      s += saw + body(b, '#8A7E62', '#5E5440', '#E2D9C0', '', -0.25, 0.25);
      s += poly([[42, 6], [54, 14], [60, 13], [52, 6]], '#6E6450') + poly([[60, 6], [66, 11], [70, 6]], '#6E6450');   // breite Brustflosse (Rochen)
      return s + eye(38, -4.5, 1.2, '#E8B84E', '#5E5440');
    } },
  // Tiefenfische (Arten-Bonus Watfährte des Landkrokodils, Andre 19. Dezember 2026): je Gewässer einer, nur aus Tiefwasser-Schatten
  oarfish: { name: 'Riemenfisch', biome: 'Inseln', tier: 'Tiefwasser', water: 'Meer', cm: 400, note: 'Silbernes Band, roter Kamm, lange rote Rückenflosse',
    draw() {
      const top = (x) => -5 + Math.sin(x / 16) * 1.2 - (x < 14 ? (14 - x) * 0.05 : 0), bot = (x) => 4.5 + Math.sin(x / 16) * 1.2;
      const xs = Array.from({ length: 21 }, (_, i) => i * 5), up = xs.map((x) => [x, top(x)]), dn = xs.map((x) => [x, bot(x) * (1 - x / 140)]).reverse();
      let s = poly([...xs.map((x) => [x, top(x) - 3.2]), ...xs.slice().reverse().map((x) => [x, top(x)])], '#D84A4A', 'opacity="0.9"') + rays(6, -8, 100, -5, 24, '#9A2E2E', 0.5);
      // Kamm am Kopf: lange rote Strahlen
      for (const [x, l] of [[6, 11], [9, 13], [12, 10], [15, 8]]) s += `<path d="M${x} ${f(top(x))} Q${x + 3} ${f(top(x) - l * 0.6)} ${x + 7} ${f(top(x) - l)}" stroke="#D84A4A" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
      const dots = Array.from({ length: 12 }, (_, i) => `<path d="M${18 + i * 6.5} -2 l1.5 3" stroke="#6E7E8A" stroke-width="0.7" opacity="0.6"/>`).join('');
      s += body([[0, 0], ...up, [102, 0], ...dn], '#D6DEE4', '#8E9EAA', '#F4F6F8', dots, -0.25, 0.3);
      s += `<path d="M16 3 l-4 7 M18 3.4 l-2 8" stroke="#D84A4A" stroke-width="1" stroke-linecap="round"/>`;
      return s + '<path d="M0 0.5 L4 1.2" stroke="#2C3A44" stroke-width="0.8"/>' + eye(6, -1.6, 1.9, '#E8E2C8');
    } },
  arapaima: { name: 'Arapaima', biome: 'Inseln', tier: 'Tiefwasser', water: 'Fluss', cm: 260, note: 'Flacher Kopf, vorn oliv, hinten rote Schuppen',
    draw() {
      let s = poly([[86, -5], [98, -11], [102, 0], [98, 11], [86, 5]], '#B8423A') + rays(89, -8, 100, 0, 5, '#7E2A26');
      s += poly([[58, -9], [64, -15], [84, -8], [86, -5]], '#8E3A30') + poly([[58, 9], [64, 15], [84, 8], [86, 5]], '#8E3A30');
      const b = [[0, -2], [4, -6], [14, -8], [32, -10], [56, -10], [76, -8], [88, -4], [88, 4], [76, 8], [56, 10], [32, 10], [14, 8], [4, 5]];
      const red = poly([[52, -14], [110, -14], [110, 14], [52, 14], [44, 0]], '#C24A3A', 'opacity="0.75"');
      s += body(b, '#7E8466', '#4E5440', '#D8D6BC', red + crescents(24, 88, -10, 10, 5, '#3E4434', 0.45), -0.2, 0.3);
      s += poly([[16, 5], [26, 12], [29, 10], [22, 5]], '#5E644A');
      s += '<path d="M0 -2 L7 -1" stroke="#2C3A44" stroke-width="0.9"/><path d="M14 -7 Q17 0 14 7" stroke="#4E5440" stroke-width="0.9" fill="none"/>';
      return s + eye(7, -4, 1.4, '#E8C04E');
    } },
  taimen: { name: 'Riesenhuchen', biome: 'Eiszeit', tier: 'Tiefwasser', water: 'Süßwasser', cm: 180, note: 'Größter Lachs: kupferrote Flossen, dunkle Kreuzchen',
    draw() {
      let s = poly([[84, -4], [99, -15], [102, -12], [96, 0], [102, 12], [99, 15], [84, 4]], '#B8543A') + rays(88, -10, 99, 0, 5, '#7E3426');
      s += poly([[38, -12], [44, -22], [54, -21], [58, -11]], '#9A5A42') + poly([[68, -8], [71, -13], [75, -7]], '#9A5A42');
      s += poly([[58, 9], [63, 15], [69, 8]], '#C2603E') + poly([[40, 11], [45, 18], [50, 11]], '#C2603E');
      const b = [[0, 0], [4, -7], [12, -11], [26, -14], [48, -14], [68, -10], [82, -5], [86, -4], [86, 4], [82, 5], [68, 9], [48, 13], [26, 13], [10, 10], [2, 5]];
      const xs = []; for (let x = 24; x < 82; x += 6) for (let y = -10; y < 2; y += 5) xs.push(`<path d="M${x + (y % 2)} ${y} l2 2 M${x + 2 + (y % 2)} ${y} l-2 2" stroke="#3E3A30" stroke-width="0.6" opacity="0.7"/>`);
      s += body(b, '#9A8E72', '#5E5A46', '#E8D8C2', xs.join('') + '<path d="M17 -9 Q21 0 17 9" stroke="#5E5A46" stroke-width="1" fill="none"/>', -0.2, 0.3);
      s += poly([[20, 7], [29, 14], [32, 12], [26, 7]], '#C2603E');
      s += '<path d="M0 0 L13 2.5" stroke="#2C3A44" stroke-width="1"/>';
      return s + eye(8, -4, 1.7, '#D8C08E');
    } },
  greenlandShark: { name: 'Grönlandhai', biome: 'Eiszeit', tier: 'Tiefwasser', water: 'Meer', cm: 400, note: 'Uralter, langsamer Hai: gedrungen, blasse Augen',
    draw() {
      let s = poly([[82, -4], [95, -14], [100, -12], [93, 0], [99, 8], [96, 10], [82, 4]], '#4E4A44');
      s += poly([[44, -13], [50, -19], [56, -12]], '#4E4A44') + poly([[64, -9], [68, -13], [72, -7]], '#4E4A44') + poly([[60, 9], [64, 13], [68, 8]], '#4E4A44');
      const b = [[0, 1], [2, -5], [10, -11], [24, -15], [44, -16], [64, -12], [78, -7], [85, -4], [85, 4], [78, 6], [64, 10], [44, 14], [24, 14], [9, 11], [2, 6]];
      const spots = [[22, -8], [30, -11], [38, -6], [48, -10], [56, -5], [64, -8], [34, 2], [52, 3], [70, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#3E3A34" opacity="0.5"/>`).join('');
      s += body(b, '#6E6860', '#4E4A44', '#B8B2A6', spots + [15, 17.5, 20, 22.5, 25].map((x) => `<path d="M${x} -6 L${x - 1} 4" stroke="#3E3A34" stroke-width="0.8"/>`).join(''), -0.15, 0.3);
      s += poly([[22, 11], [32, 20], [36, 19], [31, 11]], '#5E5852');
      s += '<path d="M1 4 Q7 7 13 5" stroke="#2C3A44" stroke-width="0.9" fill="none"/>';
      return s + eye(8, -3, 1.4, '#C9D6DC', '#5E6A6E');
    } },
  groper: { name: 'Riesenzackenbarsch', biome: 'Australien', tier: 'Tiefwasser', water: 'Wasserloch', cm: 230, note: 'Massig, dicke Lippen, gelb-schwarz gefleckt',
    draw() {
      let s = poly([[82, -6], [96, -15], [99, 0], [96, 15], [82, 6]], '#E8C04E') + rays(86, -10, 97, 0, 5, '#B8902E');
      s += poly([[26, -19], [32, -27], [60, -25], [74, -14], [60, -16]], '#E8C04E') + rays(30, -20, 66, -25, 9, '#B8902E');
      s += poly([[52, 17], [58, 24], [70, 18], [74, 11]], '#E8C04E') + poly([[30, 15], [34, 24], [40, 16]], '#E8C04E');
      const b = [[0, 2], [2, -7], [10, -16], [26, -21], [48, -22], [66, -17], [80, -8], [84, -6], [84, 6], [80, 8], [66, 17], [48, 20], [26, 19], [10, 14], [2, 9]];
      const blots = [[20, -12, 4], [34, -15, 5], [50, -14, 4.5], [64, -10, 4], [28, 2, 5], [44, -2, 5.5], [60, 2, 4.5], [74, -2, 3], [38, 12, 4], [56, 13, 3.5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="#3E3A30" opacity="0.75"/>`).join('');
      s += body(b, '#C9A85A', '#8E7A3E', '#E8D8A8', blots + '<path d="M18 -12 Q22 0 18 12" stroke="#6E5E2E" stroke-width="1" fill="none"/>', -0.25, 0.32);
      s += poly([[20, 6], [30, 14], [33, 11], [26, 6]], '#E8C04E');
      // dicke Lippen
      s += poly([[-2, 1], [6, -1], [12, 2], [6, 4]], '#B89A62') + poly([[-1, 4], [6, 4], [11, 6], [4, 8]], '#A88A52');
      return s + eye(11, -7, 1.8, '#E8C04E');
    } },
};
// Quastenflosser A aus fisch-varianten.cjs (Kopf dort bei -55): an die anderen angeglichen
FISH.coelacanth.draw = () => `<g transform="translate(55 0) scale(0.78)">${coel.fish(coel.VARIANTS.A)}</g>`;

// Länge im Spiel (px bei Ivy 0.8): wie im Aquarium, Quastenflosser ~ Ivys Größe, kleine nicht zu winzig
const gameLen = (cm) => 82 * Math.sqrt(cm / 150);

// halbe Höhe je Fisch (Ausschnitt fürs Spiel: x von -3 bis 105, y ±HALF)
const HALF = { barramundi: 30, rainbowfish: 34, saratoga: 20, parrotfish: 30, surgeonfish: 33, damselfish: 28, dapedium: 37, coelacanth: 30, eel: 10, goby: 18, lungfish: 22, bothriolepis: 20, helicoprion: 30, hyneria: 20, megalodon: 33, saberSalmon: 22, dunkleosteus: 30, gogonasus: 20, xiphactinus: 30, onchopristis: 20, oarfish: 22, arapaima: 18, taimen: 24, greenlandShark: 24, groper: 30,
  arcticChar: 26, grayling: 36, sturgeon: 20, kilch: 26, cod: 24, herring: 20, chimaera: 36, icefish: 24 };
function files() {
  return Object.keys(FISH).map((id) => [`fish-${id}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 ${-HALF[id]} 108 ${HALF[id] * 2}" width="108" height="${HALF[id] * 2}"><defs>${DEFS}</defs>${FISH[id].draw()}</svg>`]);
}
module.exports = { FISH, files };
if (require.main === module && process.argv[2] === 'super') {
  FISH.helicoprion.biome = 'Inseln'; FISH.hyneria.biome = 'Inseln';
  const ids = ['helicoprion', 'hyneria', 'megalodon', 'saberSalmon', 'dunkleosteus', 'gogonasus', 'xiphactinus', 'onchopristis'], CW = 620, CH = 240, W = CW * 2, SZ = 230;
  const T = (x, y, sz, t, w = 'normal', op = 1, anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Bahnschrift, sans-serif" font-size="${sz}" font-weight="${w}" fill="${C.ink}" opacity="${op}">${t}</text>`;
  let out = `<rect width="${W}" height="${CH * 4 + SZ}" fill="#E8E2D4"/>`;
  ids.forEach((id, i) => { const F = FISH[id], x0 = (i % 2) * CW, y0 = Math.floor(i / 2) * CH;
    out += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${CW - 12}" height="${CH - 12}" rx="10" fill="#F6F1E6"/>` + T(x0 + 20, y0 + 34, 20, F.name, 'bold');
    out += `<rect x="${x0 + CW - 140}" y="${y0 + 18}" width="116" height="24" rx="6" fill="#9A6FD0"/>` + `<text x="${x0 + CW - 82}" y="${y0 + 35}" text-anchor="middle" font-family="Bahnschrift, sans-serif" font-size="13" font-weight="bold" fill="#FFF">${F.biome}</text>`;
    out += T(x0 + 20, y0 + 54, 13, `${F.water} · ~${F.cm} cm`, 'normal', 0.75) + T(x0 + 20, y0 + CH - 18, 12.5, F.note, 'normal', 0.8);
    const k = id === 'gogonasus' ? 3.2 : 3.9;
    out += `<g transform="translate(${x0 + CW / 2 - 50 * k} ${y0 + 128}) scale(${k})">${F.draw()}</g>`; });
  const y0 = CH * 4;
  out += `<rect x="6" y="${y0 + 6}" width="${W - 12}" height="${SZ - 12}" rx="10" fill="#F6F1E6"/>` + T(20, y0 + 32, 15, 'Spielgröße (1,1× gezoomt), mit Quastenflosser und Ivy', 'bold');
  out += `<g transform="translate(20 ${y0 + 40}) scale(1.1)"><rect width="1010" height="150" rx="5" fill="#4E97B4"/>`;
  let x = 10; for (const id of [...ids, 'coelacanth']) { const L = gameLen(FISH[id].cm); out += `<g transform="translate(${f(x)} ${id === 'gogonasus' ? 90 : 55}) scale(${f(L / 100)})">${FISH[id].draw()}</g>`; x += L + 6; }
  out += `<g transform="translate(1050 150) scale(0.8)">${girl.idle(0)}</g></g>`;
  fs.writeFileSync(path.join(__dirname, 'fische-super.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${CH * 4 + SZ}" width="${W}" height="${CH * 4 + SZ}"><defs>${DEFS}</defs>${out}</svg>`);
} else if (require.main === module && process.argv[2] === 'aus') {
  // Australien, Wasserloch (19. Dezember 2026): 2 häufig, 2 selten, 1 sehr selten, groß und in Spielgröße mit Ivy
  const row = ['barramundi', 'rainbowfish', 'saratoga', 'gogonasus', 'dunkleosteus'], CW = 380, CH = 240, W = CW * 5, SZ = 250;
  const TC = { barramundi: '#4FAE5E', rainbowfish: '#4FAE5E', saratoga: '#4F8FD6', gogonasus: '#4F8FD6', dunkleosteus: '#9A6FD0' };
  const T = (x, y, sz, t, w = 'normal', op = 1) => `<text x="${x}" y="${y}" font-family="Bahnschrift, sans-serif" font-size="${sz}" font-weight="${w}" fill="${C.ink}" opacity="${op}">${t}</text>`;
  let out = `<rect width="${W}" height="${CH + SZ}" fill="#E8E2D4"/>`;
  row.forEach((id, i) => { const F = FISH[id], x0 = i * CW;
    out += `<rect x="${x0 + 6}" y="6" width="${CW - 12}" height="${CH - 12}" rx="10" fill="#F6F1E6"/>` + T(x0 + 20, 34, 19, F.name, 'bold');
    out += `<rect x="${x0 + CW - 40}" y="17" width="22" height="22" rx="6" fill="${TC[id]}"/>` + T(x0 + 20, CH - 18, 11.5, F.note, 'normal', 0.8);
    out += `<g transform="translate(${x0 + CW / 2 - 50 * 2.8} 128) scale(2.8)">${F.draw()}</g>`; });
  out += `<rect x="6" y="${CH + 6}" width="${W - 12}" height="${SZ - 12}" rx="10" fill="#F6F1E6"/>` + T(20, CH + 30, 15, 'Spielgröße (2× gezoomt), Wasserloch, mit Ivy', 'bold');
  const AW = 14 + row.reduce((a, id) => a + gameLen(FISH[id].cm) + 14, 0);
  out += `<g transform="translate(20 ${CH + 40}) scale(2)"><rect width="${f(AW)}" height="95" rx="5" fill="#8E9A6A"/>`;
  let x = 14; for (const id of row) { const L = gameLen(FISH[id].cm); out += `<g transform="translate(${f(x)} 48) scale(${f(L / 100)})">${FISH[id].draw()}</g>`; x += L + 14; }
  out += `<g transform="translate(${f(AW + 30)} 95) scale(0.8)">${girl.idle(0)}</g></g>`;
  const file = path.join(__dirname, 'fische-australien.svg');
  fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${CH + SZ}" width="${W}" height="${CH + SZ}"><defs>${DEFS}</defs>${out}</svg>`);
  console.log(file);
} else if (require.main === module && process.argv[2] === 'tief') {
  // Tiefenfische für die Watfährte (19. Dezember 2026): je Gewässer einer
  const row = ['oarfish', 'arapaima', 'taimen', 'greenlandShark', 'groper'], CW = 316, CH = 240, W = CW * 5, SZ = 250;
  const T = (x, y, sz, t, w = 'normal', op = 1) => `<text x="${x}" y="${y}" font-family="Bahnschrift, sans-serif" font-size="${sz}" font-weight="${w}" fill="${C.ink}" opacity="${op}">${t}</text>`;
  let out = `<rect width="${W}" height="${CH + SZ}" fill="#E8E2D4"/>`;
  row.forEach((id, i) => { const F = FISH[id], x0 = i * CW;
    out += `<rect x="${x0 + 6}" y="6" width="${CW - 12}" height="${CH - 12}" rx="10" fill="#F6F1E6"/>` + T(x0 + 20, 34, 19, F.name, 'bold') + T(x0 + 20, 54, 12, `${F.biome} · ${F.water} · ~${F.cm} cm`, 'normal', 0.75);
    out += `<rect x="${x0 + CW - 40}" y="17" width="22" height="22" rx="6" fill="#9A6FD0"/>` + T(x0 + 20, CH - 18, 10.5, F.note, 'normal', 0.8);
    out += `<g transform="translate(${x0 + CW / 2 - 50 * 2.5} 130) scale(2.5)">${F.draw()}</g>`; });
  out += `<rect x="6" y="${CH + 6}" width="${W - 12}" height="${SZ - 12}" rx="10" fill="#F6F1E6"/>` + T(20, CH + 30, 15, 'Spielgröße (2× gezoomt), mit Ivy', 'bold');
  const AW = 14 + row.reduce((a, id) => a + gameLen(FISH[id].cm) + 14, 0);
  out += `<g transform="translate(20 ${CH + 40}) scale(2)"><rect width="${f(AW)}" height="95" rx="5" fill="#2E5A72"/>`;
  let x = 14; for (const id of row) { const L = gameLen(FISH[id].cm); out += `<g transform="translate(${f(x)} 48) scale(${f(L / 100)})">${FISH[id].draw()}</g>`; x += L + 14; }
  out += `<g transform="translate(${f(AW + 30)} 95) scale(0.8)">${girl.idle(0)}</g></g>`;
  const file = path.join(__dirname, 'fische-tief.svg');
  fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${CH + SZ}" width="${W}" height="${CH + SZ}"><defs>${DEFS}</defs>${out}</svg>`);
  console.log(file);
} else if (require.main === module && process.argv[2] === 'eis') {
  // Eiszeit (Vorschlag 11. Dezember 2026): oben Süßwasser, unten Meer, je 2 häufig, 2 selten, 1 sehr selten
  const rows = [['arcticChar', 'grayling', 'sturgeon', 'kilch', 'saberSalmon'], ['cod', 'herring', 'chimaera', 'icefish', 'megalodon']];
  const CW = 380, CH = 240, W = CW * 5, SZ = 250, TC = { 'Häufig': '#4FAE5E', 'Selten': '#4F8FD6', 'Sehr selten': '#9A6FD0' };
  FISH.saberSalmon.water = 'Süßwasser';
  const T = (x, y, sz, t, w = 'normal', op = 1) => `<text x="${x}" y="${y}" font-family="Bahnschrift, sans-serif" font-size="${sz}" font-weight="${w}" fill="${C.ink}" opacity="${op}">${t}</text>`;
  let out = `<rect width="${W}" height="${CH * 2 + SZ * 2}" fill="#E8E2D4"/>`;
  rows.forEach((row, r) => row.forEach((id, i) => {
    const F = FISH[id], x0 = i * CW, y0 = r * CH;
    out += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${CW - 12}" height="${CH - 12}" rx="10" fill="#F6F1E6"/>` + T(x0 + 20, y0 + 34, 19, F.name, 'bold');
    out += `<rect x="${x0 + CW - 118}" y="${y0 + 17}" width="96" height="22" rx="6" fill="${TC[F.tier]}"/><text x="${x0 + CW - 70}" y="${y0 + 33}" text-anchor="middle" font-family="Bahnschrift, sans-serif" font-size="13" font-weight="bold" fill="#FFF">${F.tier}</text>`;
    out += T(x0 + 20, y0 + 54, 12, `${F.water} · ~${F.cm} cm · ${['sturgeon', 'saberSalmon', 'arcticChar', 'cod', 'chimaera', 'megalodon'].includes(id) ? 'großer Schatten' : 'Schwarm'}`, 'normal', 0.75);
    out += T(x0 + 20, y0 + CH - 18, 11.5, F.note, 'normal', 0.8);
    const k = id === 'sturgeon' || id === 'chimaera' ? 2.9 : id === 'grayling' ? 2.5 : 2.75;
    out += `<g transform="translate(${x0 + CW / 2 - 50 * k} ${y0 + (id === 'grayling' ? 140 : id === 'chimaera' || id === 'megalodon' ? 142 : 130)}) scale(${k})">${F.draw()}</g>`;
  }));
  rows.forEach((row, r) => {
    const y0 = CH * 2 + r * SZ;
    out += `<rect x="6" y="${y0 + 6}" width="${W - 12}" height="${SZ - 12}" rx="10" fill="#F6F1E6"/>` + T(20, y0 + 30, 15, `Spielgröße (2× gezoomt), ${r ? 'Meer' : 'Süßwasser'}, mit Ivy`, 'bold');
    const AW = 14 + row.reduce((a, id) => a + gameLen(FISH[id].cm) + 14, 0);
    out += `<g transform="translate(20 ${y0 + 40}) scale(2)"><rect width="${f(AW)}" height="95" rx="5" fill="${r ? '#3E7A96' : '#5E9AAA'}"/>`;
    let x = 14; for (const id of row) { const L = gameLen(FISH[id].cm); out += `<g transform="translate(${f(x)} 48) scale(${f(L / 100)})">${FISH[id].draw()}</g>`; x += L + 14; }
    out += `<g transform="translate(${f(AW + 30)} 95) scale(0.8)">${girl.idle(0)}</g></g>`;
  });
  const file = path.join(__dirname, 'fische-eis.svg');
  fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${CH * 2 + SZ * 2}" width="${W}" height="${CH * 2 + SZ * 2}"><defs>${DEFS}</defs>${out}</svg>`);
  console.log(file, W, CH * 2 + SZ * 2);
} else if (require.main === module) {
const order = ['parrotfish', 'surgeonfish', 'damselfish', 'coelacanth', 'dapedium', 'eel', 'goby', 'lungfish', 'bothriolepis'];
const CW = 380, CH = 250, W = CW * 3, AQ = 340;
let out = `<rect width="${W}" height="${CH * 3 + AQ}" fill="#E8E2D4"/>`;
order.forEach((id, i) => {
  const F = FISH[id], x0 = (i % 3) * CW, y0 = Math.floor(i / 3) * CH;
  const col = F.tier === 'Häufig' ? '#4FAE5E' : '#4F8FD6';
  out += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${CW - 12}" height="${CH - 12}" rx="10" fill="#F6F1E6"/>`;
  out += `<text x="${x0 + 20}" y="${y0 + 34}" font-family="Bahnschrift, sans-serif" font-size="20" font-weight="bold" fill="${C.ink}">${F.name}</text>`;
  out += `<rect x="${x0 + CW - 118}" y="${y0 + 17}" width="96" height="22" rx="6" fill="${col}"/><text x="${x0 + CW - 70}" y="${y0 + 33}" text-anchor="middle" font-family="Bahnschrift, sans-serif" font-size="13" font-weight="bold" fill="#FFF">${F.tier}</text>`;
  out += `<text x="${x0 + 20}" y="${y0 + 54}" font-family="Bahnschrift, sans-serif" font-size="12" fill="${C.ink}" opacity="0.75">${F.water} · ~${F.cm} cm</text>`;
  out += `<text x="${x0 + 20}" y="${y0 + CH - 20}" font-family="Bahnschrift, sans-serif" font-size="11.5" fill="${C.ink}" opacity="0.8">${F.note}</text>`;
  const k = id === 'eel' || id === 'lungfish' ? 3.1 : id === 'dapedium' || id === 'surgeonfish' ? 2.25 : 2.75;
  out += `<g transform="translate(${x0 + CW / 2 - 50 * k + 4} ${y0 + 138}) scale(${k})">${F.draw()}</g>`;
});
// Größenvergleich: alle in Spielgröße (doppelt gezoomt), Ivy daneben
const y0 = CH * 3;
out += `<rect x="6" y="${y0 + 6}" width="${W - 12}" height="${AQ - 12}" rx="10" fill="#F6F1E6"/>`;
out += `<text x="20" y="${y0 + 34}" font-family="Bahnschrift, sans-serif" font-size="18" font-weight="bold" fill="${C.ink}">Größenvergleich in Spielgröße (2× gezoomt), mit Ivy</text>`;
const AW = (W - 80) / 2 - 40;   // Aquarium; Ivy steht rechts davor
out += `<g transform="translate(40 ${y0 + 50}) scale(2)"><rect width="${AW}" height="135" rx="5" fill="#4E97B4"/>`;
out += `<polygon points="0,135 ${AW},135 ${AW},122 300,126 120,120 0,124" fill="#D9C79E"/><rect width="${AW}" height="135" rx="5" fill="none" stroke="#9FB4BC" stroke-width="3"/>`;
let x = 14;
for (const id of order) {
  const L = gameLen(FISH[id].cm), k = L / 100, y = id === 'goby' ? 114 : id === 'eel' ? 100 : 60;
  out += `<g transform="translate(${f(x)} ${y}) scale(${f(k)})">${FISH[id].draw()}</g>`;
  x += L + 8;
}
out += `<line x1="${AW}" y1="135" x2="${AW + 40}" y2="135" stroke="#CFC5B0" stroke-width="1.5"/><g transform="translate(${AW + 20} 135) scale(0.8)">${girl.idle(0)}</g></g>`;

const file = path.join(__dirname, 'fische.svg');
fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${CH * 3 + AQ}" width="${W}" height="${CH * 3 + AQ}"><defs>${DEFS}</defs>${out}</svg>`);
console.log(file);
}
