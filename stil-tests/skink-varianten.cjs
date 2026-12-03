// Riesenskink: 4 Entwürfe nebeneinander (noch ohne Animation), zum Auswählen.
// node skink-varianten.cjs → skink-varianten.svg; dann mit Chrome als PNG (siehe unten im Skript)
// Alle stehen ruhig, Blick nach links (wie Dodo und Schildkröte), Fußpunkt (0,0) in der Mitte unter dem Bauch.
const fs = require('fs'), path = require('path');
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');
const girl = require('./girl.cjs');

const poly = (pts, col, extra = '') => `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${col}"${extra}/>`;
const range = (a, b, st) => { const r = []; for (let x = a; x <= b + 1e-9; x += st) r.push(x); return r; };
// Umriss aus Oberkante top(x) und Unterkante bot(x) (Seitenansicht)
const side = (xs, top, bot) => [...xs.map((x) => [x, top(x)]), ...xs.slice().reverse().map((x) => [x, bot(x)])];
const lerp = (pts) => (x) => {             // stückweise linear durch [x, y]-Punkte
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
const shadow = (rx, ry, cx = 0) => `<ellipse cx="${cx}" cy="0" rx="${rx}" ry="${ry}" fill="${C.ink}" opacity="0.18"/>`;

// Echsenbein seitlich: Oberarm vom Ansatz schräg nach unten zum Ellbogen/Knie, Unterarm zum Fuß, drei gespreizte Zehen.
// Vorderbein: Ellbogen zeigt nach hinten, Zehen nach vorn (links). Hinterbein: Knie nach vorn, lange Zehen nach hinten.
function leg(hip, foot, col, colD, toe, w = 3.6, hind = false) {
  const [fx, fy] = foot, d = hind ? -1 : 1;
  const knee = [hip[0] + d * 3.2 * (w / 3.6), hip[1] + (fy - hip[1]) * 0.45];
  const seg = (a, b, wa, wb, c) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    return poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c);
  };
  const k = w / 3.6, t = hind ? 1 : -1;            // Zehenrichtung: vorn = links, hinten = rechts
  const toes = [[t * 5.2, -0.2], [t * 4.4, -1.6], [t * 3.4, 1]].map(([tx, ty]) =>
    `<path d="M${f(fx)} ${f(fy)} L${f(fx + tx * k)} ${f(fy + ty * k)}" stroke="${toe}" stroke-width="${f(1.1 * k)}" stroke-linecap="round"/>`).join('');
  return seg(hip, knee, w * 0.62, w * 0.48, col) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="${f(w * 0.48)}" fill="${col}"/>` +
    seg(knee, foot, w * 0.45, w * 0.36, colD) + toes + `<circle cx="${f(fx)}" cy="${f(fy)}" r="${f(w * 0.42)}" fill="${colD}"/>`;
}
const eye = (x, y, r, glint = true) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${C.ink}"/>` +
  (glint ? `<circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.35)}" fill="${C.cream}"/>` : '');

// ---------- A: naturnah, flach und lang (Seitenansicht leicht von oben) ----------
// olivbraun, heller Rückenstreifen, dunkle Querbänder, cremefarbene Kehle; schwerer Körper, kurze Beine, langer dicker Schwanz
function variantA() {
  const K = { back: '#867849', backL: '#A3956A', flank: '#665A36', belly: '#CDBE8E', band: '#4F4528', legN: '#776A41', legD: '#5A4F30', toe: '#4A4128', mouth: '#4A3B2A' };
  const xs = range(-36, 48, 1);
  const top = lerp([[-36, -5.5], [-33, -8.5], [-27, -11.5], [-21, -11.5], [-16, -12.5], [-4, -14], [8, -13.5], [16, -11], [26, -7], [38, -4], [48, -2]]);
  const bot = lerp([[-36, -4], [-32, -2.8], [-24, -2.6], [-18, -3.2], [-6, -2.6], [8, -2.6], [16, -2.4], [30, -1.6], [48, -1.4]]);
  const mid = (x) => top(x) + (bot(x) - top(x)) * 0.42;
  let s = shadow(42, 5.5, 4);
  s += leg([-12, -6], [-14, -0.5], K.legD, K.legD, K.toe, 3) + leg([16, -6], [19, -1], K.legD, K.legD, K.toe, 3, true);
  s += poly(side(xs, top, bot), K.flank);
  s += poly(side(range(-33, 44, 1), (x) => mid(x) + 0.6, bot), K.belly);
  s += poly(side(range(-36, 48, 1), top, mid), K.back);
  s += poly(side(range(-24, 30, 1), top, (x) => top(x) + (mid(x) - top(x)) * 0.45), K.backL);
  for (const bx of [-10, -2, 6, 14, 22, 30]) {
    const w = 2.6;
    s += poly([[bx, top(bx)], [bx + w, top(bx + w)], [bx + w - 1, mid(bx + w - 1)], [bx - 1, mid(bx - 1)]], K.band);
  }
  s += `<path d="M-35.5 -4.8 L-28 -5.2 L-24 -6.2" fill="none" stroke="${K.mouth}" stroke-width="0.8" stroke-linecap="round"/>`;
  s += `<path d="M-23 -8 L-21 -4.5" stroke="${K.band}" stroke-width="0.8" stroke-linecap="round"/>`;   // Ohröffnung
  s += eye(-29, -8.6, 1.5);
  s += leg([-14, -5], [-17, 0.5], K.legN, K.legD, K.toe) + leg([14, -5], [17, 0.5], K.legN, K.legD, K.toe, 3.6, true);
  return s;
}

// ---------- B: kompakt und freundlich (wie der Dodo: großer Kopf, große Augen, kurzer Schwanz) ----------
// warmes Bronze, helle Sprenkel, Kehle creme; liegt weniger lang, sitzt mit Vorderbeinen gestreckt (Kopf gehoben)
function variantB() {
  const K = { back: '#B08452', backL: '#CBA06A', flank: '#8B6238', belly: '#EAD7AE', dot: '#6E4C2B', speck: '#E3C08A', legN: '#9E7446', legD: '#7A5532', toe: '#5C3F24', mouth: '#5C3A28' };
  const xs = range(-32, 34, 1);
  const top = lerp([[-32, -11], [-30, -15], [-25, -19.5], [-18, -20], [-13, -17], [-6, -15.5], [6, -14], [14, -10.5], [22, -6.5], [34, -2.6]]);
  const bot = lerp([[-32, -9.5], [-28, -7.2], [-20, -6.8], [-14, -6], [-6, -3.4], [6, -2.8], [16, -2], [34, -1.4]]);
  const mid = (x) => top(x) + (bot(x) - top(x)) * 0.48;
  let s = shadow(34, 5, 1);
  s += leg([-12, -8], [-15, -0.5], K.legD, K.legD, K.toe, 3.4) + leg([13, -6], [17, -1], K.legD, K.legD, K.toe, 3.2, true);
  s += poly(side(xs, top, bot), K.flank);
  s += poly(side(range(-30, 30, 1), (x) => mid(x) + 0.8, bot), K.belly);
  s += poly(side(xs, top, mid), K.back);
  s += poly(side(range(-28, 24, 1), top, (x) => top(x) + (mid(x) - top(x)) * 0.4), K.backL);
  for (const [x, dy, r] of [[-6, 3, 1.3], [1, 2.2, 1.5], [8, 3.2, 1.2], [14, 2, 1.1], [20, 1.8, 0.9], [-2, 5.5, 0.9], [5, 6, 1], [12, 5, 0.8]])
    s += `<circle cx="${x}" cy="${f(top(x) + dy)}" r="${r}" fill="${K.dot}"/><circle cx="${x - 0.4}" cy="${f(top(x) + dy - 0.4)}" r="${f(r * 0.4)}" fill="${K.speck}"/>`;
  s += `<path d="M-31.6 -10.2 Q-27 -9 -22.5 -11" fill="none" stroke="${K.mouth}" stroke-width="0.9" stroke-linecap="round"/>`;
  s += `<path d="M-29 -11 Q-26 -9.6 -24 -10.6" fill="none" stroke="${K.speck}" stroke-width="0.7" stroke-linecap="round"/>`;   // Lächeln
  s += eye(-24.5, -15.2, 2.4);
  s += `<circle cx="-30.2" cy="-12.8" r="0.55" fill="${C.ink}"/>`;
  s += leg([-15, -8], [-18, 0.5], K.legN, K.legD, K.toe, 3.6) + leg([12, -5], [15, 0.5], K.legN, K.legD, K.toe, 3.4, true);
  return s;
}

// ---------- C: schlank und glänzend, heller Seitenstreifen, Schwanz biegt sich nach vorn zum Betrachter ----------
// dunkles Schokobraun, cremefarbener Streifen vom Auge bis in den Schwanz, glänzende Lichtkante auf dem Rücken
function variantC() {
  const K = { back: '#6A4E36', backL: '#8C6A4B', flank: '#4D372A', stripe: '#E6D3A0', belly: '#B9A27C', legN: '#5E4532', legD: '#45321F', toe: '#35271B', mouth: '#2F2219', shine: '#B89470' };
  const xs = range(-34, 26, 1);
  const top = lerp([[-34, -5], [-31, -8.4], [-25, -10.6], [-19, -10], [-12, -11.8], [0, -12.6], [12, -11.4], [20, -8.6], [26, -6.6]]);
  const bot = lerp([[-34, -3.8], [-30, -2.6], [-22, -2.8], [-12, -2.6], [4, -2.4], [16, -2.2], [26, -2]]);
  const at = (x, r) => top(x) + (bot(x) - top(x)) * r;
  let s = shadow(30, 5, -2) + `<ellipse cx="34" cy="3.5" rx="14" ry="3.6" fill="${C.ink}" opacity="0.18"/>`;
  s += leg([-11, -6], [-13, -0.5], K.legD, K.legD, K.toe, 3) + leg([14, -6], [18, -1], K.legD, K.legD, K.toe, 3, true);
  // Schwanz: dicker Ansatz, biegt nach rechts unten (nach vorn) und läuft spitz aus; liegt vor dem Körper-Ende
  const tail = [[23, -4.4, 2.5], [30, -3.2, 2.2], [36, -1.4, 1.8], [40.5, 1, 1.4], [43, 3.6, 1], [43, 6.2, 0.55], [41, 7.4, 0.1]];
  const tl = tail.map(([x, y, w], i) => { const n = tail[Math.min(i + 1, tail.length - 1)], p = tail[Math.max(i - 1, 0)]; const dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy); return [x - dy / l * w, y + dx / l * w, x + dy / l * w, y - dx / l * w]; });
  s += poly([...tl.map((q) => [q[0], q[1]]), ...tl.slice().reverse().map((q) => [q[2], q[3]])], K.flank);
  s += poly([...tl.map((q, i) => [q[2], q[3]]), ...tl.slice().reverse().map((q, i) => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2])], K.back);
  s += poly(side(xs, top, bot), K.flank);
  s += poly(side(range(-31, 25, 1), (x) => at(x, 0.72), bot), K.belly);
  s += poly(side(xs, top, (x) => at(x, 0.5)), K.back);
  s += poly(side(range(-30, 24, 1), (x) => at(x, 0.42), (x) => at(x, 0.6)), K.stripe);
  s += poly(side(range(-20, 18, 1), top, (x) => at(x, 0.16)), K.backL);
  s += `<path d="M-8 ${f(at(-8, 0.08))} L6 ${f(at(6, 0.08))}" stroke="${K.shine}" stroke-width="1" stroke-linecap="round"/>`;
  s += `<path d="M-33.6 -4.4 L-26 -4.6 L-22.5 -5.6" fill="none" stroke="${K.mouth}" stroke-width="0.8" stroke-linecap="round"/>`;
  s += eye(-27.5, -7.8, 1.5);
  s += leg([-13, -5], [-16, 0.5], K.legN, K.legD, K.toe) + leg([12, -5], [15, 0.5], K.legN, K.legD, K.toe, 3.6, true);
  return s;
}

// ---------- D: kantig facettiert (Schuppen als große Platten wie der Schildkrötenpanzer) ----------
// dunkles Graubraun mit kupfernem Glanz (passt zum schwarzen Vulkansand), Kehle hell; Licht von oben links
function variantD() {
  const K = { seam: '#3E3127', lit: '#9C7552', mid: '#7A5B40', dark: '#5C4532', belly: '#D9C7A0', bellyD: '#B9A57F', legN: '#6E5139', legD: '#4E3A29', toe: '#3A2B1F', head: '#87664A', headL: '#A7825E' };
  const xs = range(-34, 46, 1);
  const top = lerp([[-34, -5], [-30, -9.5], [-22, -12], [-16, -12], [-8, -14.5], [6, -14.5], [14, -12], [24, -7.5], [36, -4], [46, -2]]);
  const bot = lerp([[-34, -3.6], [-26, -2.6], [-16, -3.4], [-6, -2.4], [10, -2.4], [24, -1.8], [46, -1.4]]);
  let s = shadow(40, 5.5, 5);
  s += leg([-10, -6], [-12, -0.5], K.legD, K.legD, K.toe, 3.1) + leg([17, -6], [20, -1], K.legD, K.legD, K.toe, 3.1, true);
  s += poly(side(xs, top, bot), K.seam);
  // Bauch
  s += poly(side(range(-30, 40, 1), (x) => bot(x) - (top(x) - bot(x)) * -0.25 - 0.2 + (top(x) - bot(x)) * 0.0, bot), K.bellyD);
  // Plattenreihen: obere (Rücken, hell/mittel) und untere (Flanke, dunkel), versetzt, Fugen bleiben sichtbar
  const rows = [[0, 0.42, ['lit', 'mid']], [0.42, 0.78, ['mid', 'dark']]];
  for (const [r0, r1, tones] of rows) {
    const step = r0 === 0 ? 7 : 6.5, start = r0 === 0 ? -16 : -12.5;
    for (let x = start, k = 0; x < 42; x += step, k++) {
      const y = (xx, r) => top(xx) + (bot(xx) - top(xx)) * r;
      const a = x + 0.6, b = Math.min(44, x + step - 0.6), m = (a + b) / 2;
      const col = K[tones[k % 2]];
      s += poly([[a, y(a, r0) + 0.6], [m, y(m, r0) + 0.2], [b, y(b, r0) + 0.6], [b + 0.8, y(b, (r0 + r1) / 2)], [b, y(b, r1) - 0.5], [a, y(a, r1) - 0.5], [a - 0.8, y(a, (r0 + r1) / 2)]], col);
    }
  }
  // Kopf als Keil aus zwei Flächen
  s += poly([[-34, -5], [-30, -9.5], [-22, -12], [-16, -12], [-16, -4], [-26, -2.8], [-33, -3.6]], K.head);
  s += poly([[-30, -9.5], [-22, -12], [-16, -12], [-18, -9], [-27, -8]], K.headL);
  s += poly([[-33, -3.6], [-26, -2.8], [-16, -4], [-16, -2.8], [-26, -1.8], [-32, -2.6]], K.belly);
  s += `<path d="M-33.6 -4.2 L-25 -4.4" stroke="${K.seam}" stroke-width="0.8" stroke-linecap="round"/>`;
  s += eye(-25.5, -8.2, 1.6);
  s += leg([-12, -5], [-15, 0.5], K.legN, K.legD, K.toe) + leg([15, -5], [18, 0.5], K.legN, K.legD, K.toe, 3.6, true);
  return s;
}

// ---------- Bogen ----------
const V = [
  ['A', 'Naturnah: flach und lang, olivbraun mit Querbändern', variantA],
  ['B', 'Freundlich: großer Kopf und Augen, Bronze mit Sprenkeln', variantB],
  ['C', 'Schlank: dunkelbraun, heller Seitenstreifen, Schwanz gebogen', variantC],
  ['D', 'Kantig: Schuppen als Platten, dunkel mit Kupferglanz', variantD],
];
const PW = 560, PH = 400, BIG = 4.6, GAME = 1.1;
const girlFig = girl.idle(0);
let body = '';
V.forEach(([id, label, fn], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#5E5955"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#57524E"/>
    <rect x="0" y="0" width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="38" font-family="Trebuchet MS, Arial" font-size="30" font-weight="bold" fill="#F7EEDC">${id}</text>
    <text x="52" y="36" font-family="Trebuchet MS, Arial" font-size="17" fill="#F7EEDC">${label}</text>
    <g transform="translate(270 235) scale(${BIG})">${fn()}</g>
    <g transform="translate(400 368) scale(${GAME})">${girlFig}</g>
    <g transform="translate(470 368) scale(${GAME})">${fn()}</g>
    <text x="388" y="392" font-family="Trebuchet MS, Arial" font-size="12" fill="#D8D0C4">Spielgröße</text>
  </g>`;
});
const W = PW * 2, Hh = PH * 2;
const { DEFS } = require('./chars.cjs');
const out = path.join(__dirname, 'skink-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out, W, Hh);
