// Arm-Scan (plan.md 8d.5), zweiter Entwurf am Riesenkänguru:
//  arm-scan-pose.png      Ivy schaut auf den Unterarm, kleine Holotafel öffnet sich (4 Varianten A–D, groß und in Spielgröße)
//  arm-scan-kaenguru.png  Nahaufnahme mit neuem Aufbau: Kopf (Tier, Name, Seltenheit, Fakt), darunter der Film (3 Erklär-Schritte)
// node arm-scan-kaenguru.cjs (PNG mit Chrome, siehe shot() am Ende)
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { C, DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { f, ik, bone } = require('./rig.cjs');
const K = require('./kangaroo.cjs');
K.VARIANT.id = 'A';
girl.SUMMER.look = girl.SUMMER_LOOKS[girl.SUMMER_PICK];     // Australien: Strohhut, helles Hemd, Halstuch
const SHIRT = girl.SUMMER.look.shirt, SHIRT_D = girl.SUMMER.look.shirtD, SHIRT_ = SHIRT, SHIRT_D_ = SHIRT_D;

const FONT = `font-family="'Bahnschrift','Segoe UI',sans-serif"`;
const HOLO = { line: '#9FF3EE', fill: '#6FE0DA', deep: '#1E6E78', glow: '#C9FFFB' };
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${fill}" ${extra}/>`;
const holoDefs = `
  <filter id="holoTint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="
    0.10 0.20 0.04 0 0.30
    0.22 0.44 0.09 0 0.46
    0.22 0.44 0.09 0 0.48
    0 0 0 0.9 0"/></filter>
  <pattern id="scan" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="2" fill="${HOLO.glow}" opacity="0.22"/></pattern>
  <pattern id="scanS" width="3" height="2.2" patternUnits="userSpaceOnUse"><rect width="3" height="0.8" fill="${HOLO.glow}" opacity="0.3"/></pattern>`;
const holo = (svg) => `<g filter="url(#holoTint)">${svg}</g>`;

// ---------- Outback-Kulisse (Boden, Eukalyptus, Wasserloch, Sickerloch) ----------
const euca = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` +
  poly([[-6, 0], [6, 0], [4, -80], [14, -110], [8, -112], [0, -86], [-10, -118], [-15, -114], [-4, -80]], '#E6DCCB') +
  poly([[1, 0], [6, 0], [4, -80], [14, -110], [10, -111], [1, -84]], '#C9BCA6') +
  poly([[-70, -110], [-30, -150], [20, -158], [70, -130], [60, -100], [-40, -92]], '#7FA36A') +
  poly([[20, -158], [70, -130], [60, -100], [10, -104]], '#628A52') + '</g>';
const waterhole = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx + 10}" ry="${ry + 5}" fill="#B98258"/>` +
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#4A9AA0"/><ellipse cx="${x - rx * 0.2}" cy="${y - ry * 0.25}" rx="${rx * 0.5}" ry="${ry * 0.3}" fill="#6CB9BB"/>`;
const seep = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22 -2 L-14 -9 L16 -9 L24 0 L14 8 L-16 8 Z" fill="#8A5A36"/>` +
  `<ellipse cx="0" cy="0" rx="14" ry="5.5" fill="#4A9AA0"/><path d="M-30 4 L-24 -4 L-18 2 Z M24 -6 L32 -2 L26 3 Z" fill="#B98258"/></g>`;

// ================= 1) Pose: Ivy schaut auf ihren Unterarm =================
// Vorderer Arm angewinkelt (grip.near), Armgerät am Handgelenk, kleine Holotafel darüber.
// Der vordere Arm in girl.cjs trägt mit grip immer den türkisen Ärmel; hier wird der helle Hemdärmel darübergelegt.
const SH_N = [-12.8, -61.5], SH_F = [12.6, -61.5];
function device(hand, elbow, k = 1) {
  // Band ein Stück vom Handgelenk Richtung Ellbogen, quer zum Unterarm
  const dx = elbow[0] - hand[0], dy = elbow[1] - hand[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const c = [hand[0] + ux * 4, hand[1] + uy * 4], a = Math.atan2(uy, ux) * 180 / Math.PI;
  return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(a)})"><rect x="-2.4" y="-3" width="4.8" height="6" rx="0.8" fill="${C.ink}"/>` +
    `<rect x="-1.8" y="-3.4" width="3.6" height="3" rx="0.6" fill="${C.cream}"/><rect x="-1.8" y="-3.4" width="0.9" height="3" fill="${C.coral}"/>` +
    `<circle cx="0.4" cy="-2" r="0.9" fill="${C.lens}"/></g>`;
}
// kleine Holotafel in Spielgröße über dem Handgelenk; open 0 … 1 (wächst aus dem Gerät)
function miniHolo(hand, open, tilt = -8) {
  if (open <= 0) return '';
  const w = 22 * open, h = 14 * Math.min(1, open * 1.3), cx = hand[0] + 6 + w / 2, by = hand[1] + 1;
  return `<g transform="rotate(${tilt} ${f(hand[0])} ${f(hand[1])})">` +
    poly([[hand[0] + 1, hand[1] - 2], [hand[0] + 1, hand[1] + 1], [cx - w / 2, by], [cx - w / 2, by - h]], HOLO.fill, 'opacity="0.18"') +
    `<rect x="${f(cx - w / 2)}" y="${f(by - h)}" width="${f(w)}" height="${f(h)}" fill="${HOLO.deep}" opacity="0.5"/>` +
    `<rect x="${f(cx - w / 2)}" y="${f(by - h)}" width="${f(w)}" height="${f(h)}" fill="${HOLO.fill}" opacity="0.35"/>` +
    `<rect x="${f(cx - w / 2)}" y="${f(by - h)}" width="${f(w)}" height="${f(h)}" fill="url(#scanS)"/>` +
    (open > 0.8 ? `<rect x="${f(cx - w / 2 + 2)}" y="${f(by - h + 2)}" width="5" height="5" fill="${HOLO.glow}" opacity="0.8"/>` +
      `<rect x="${f(cx - w / 2 + 9)}" y="${f(by - h + 2.5)}" width="9" height="1.4" fill="${HOLO.glow}"/><rect x="${f(cx - w / 2 + 9)}" y="${f(by - h + 5)}" width="6" height="1" fill="${HOLO.glow}" opacity="0.6"/>` +
      `<rect x="${f(cx - w / 2 + 2)}" y="${f(by - h + 9)}" width="${f(w - 4)}" height="3" fill="${HOLO.glow}" opacity="0.35"/>` : '') +
    '</g>';
}
// Gewählt (Andre, 20. Dezember 2026): C
const POSE_VARIANTS = {
  A: { label: 'A  Arm vor dem Bauch, Kopf tief', o: { bob: 0.4, roll: 2, headRot: 16, look: 1.5 }, near: [3, -45], bend: 1, tilt: 0 },
  B: { label: 'B  Handgelenk auf Brusthöhe', o: { bob: 0, roll: 1, headRot: 12, look: 1.6 }, near: [5, -53], bend: 1, tilt: 0 },
  C: { label: 'C  Arm nach vorn, wie eine Uhr', o: { bob: 0, roll: -2, headRot: 10, look: 1.8 }, near: [16, -50], bend: 1, tilt: 0 },
  D: { label: 'D  wie B, andere Hand tippt', o: { bob: 0.3, roll: 2, headRot: 12, look: 1.6 }, near: [4, -52], bend: 1, far: [7, -56], tilt: 0 },
};
function ivyLooks(v, open = 1) {
  const V = POSE_VARIANTS[v], o = V.o;
  const opt = { near: girl.STILL ?? undefined, far: undefined, ...o };
  const idleBase = { bob: 0, roll: 0, near: require('./rig.cjs').STILL, far: require('./rig.cjs').STILL, armNear: 0, armFar: -0.1, tail: 3, ant: 0, headRot: 0, look: 0, blink: false, glow: 0.6 };
  const grip = { near: V.near, bendN: V.bend, ...(V.far ? { far: V.far, bendF: -1 } : {}) };
  let s = girl.pose({ ...idleBase, ...o, grip });
  const elbow = ik(SH_N, V.near, 10, 10.5, V.bend);
  const sl = [SH_N[0] + (elbow[0] - SH_N[0]) * 0.8, SH_N[1] + (elbow[1] - SH_N[1]) * 0.8];
  // heller Hemdärmel über den türkisen, Gerät, Tafel; gleiche Drehung wie der Oberkörper
  let top = bone([SH_N[0], SH_N[1] - 1], sl, 6, 5.6, SHIRT) + device(V.near, elbow);
  if (V.far) { const eF = ik(SH_F, V.far, 10, 10.5, -1); const slF = [SH_F[0] + (eF[0] - SH_F[0]) * 0.8, SH_F[1] + (eF[1] - SH_F[1]) * 0.8]; top = bone([SH_F[0], SH_F[1] - 1], slF, 6, 5.6, SHIRT_D).replace('', '') + top; }
  top += miniHolo(V.near, open, V.tilt);
  return s + `<g transform="translate(0 ${f(o.bob)}) rotate(${f(o.roll)} 0 -30)">${top}</g>`;
}

function poseSheet() {
  const W = 1280, H = 640;
  let b = `<rect width="${W}" height="${H}" fill="#EDE3D0"/>`;
  b += `<text x="30" y="40" ${FONT} font-size="24" font-weight="600" fill="${C.ink}">Ivy schaut auf den Unterarm, die Holotafel öffnet sich (Entwürfe A–D, Australien)</text>`;
  Object.keys(POSE_VARIANTS).forEach((v, i) => {
    const x = 30 + i * 310, w = 290;
    b += `<rect x="${x}" y="60" width="${w}" height="400" fill="#E4C9A0"/><rect x="${x}" y="370" width="${w}" height="90" fill="#D9A97A"/>`;
    b += `<g transform="translate(${x + w / 2 - 10} 420) scale(3.3)">${ivyLooks(v)}</g>`;
    b += `<text x="${x}" y="488" ${FONT} font-size="17" fill="${C.ink}">${POSE_VARIANTS[v].label}</text>`;
    // Spielgröße: Ablauf stehen → Arm hoch → Tafel halb → Tafel offen
    b += `<rect x="${x}" y="505" width="${w}" height="110" fill="#D9A97A"/>`;
    [0, 0.01, 0.5, 1].forEach((op, j) => {
      const g = j === 0 ? girl.idle(0) : ivyLooks(v, op === 0.01 ? 0 : op);
      b += `<g transform="translate(${x + 40 + j * 70} 600) scale(0.8)">${g}</g>`;
    });
  });
  b += `<text x="30" y="632" ${FONT} font-size="14" fill="${C.ink}" opacity="0.7">unten je in Spielgröße: steht nach der Plattform → hebt den Arm → Tafel öffnet sich → offen (dann Zoom in die Nahaufnahme)</text>`;
  return { W, H, body: b };
}

// ================= 2) Nahaufnahme mit neuem Aufbau =================
const SW = 1280, SH = 720;
// roo: true = Känguru am Baum, Text = eigene Figur(en) statt des Kängurus (andere Arten)
function background(dark = true, roo = true) {
  let s = `<rect width="${SW}" height="${SH}" fill="#E4C9A0"/>`;
  s += `<rect width="${SW}" height="150" fill="#F2D9A8"/>` + poly([[0, 150], [SW, 150], [SW, 190], [0, 210]], '#D9B184');
  s += `<rect y="200" width="${SW}" height="${SH - 200}" fill="#D9A97A"/>`;
  s += euca(110, 560, 1.4) + euca(1150, 470, 1.3) + waterhole(1130, 600, 110, 30);
  s += [[420, 300], [980, 470], [300, 560]].map(([x, y]) => poly([[x, y], [x + 12, y - 26], [x + 20, y - 8], [x + 30, y - 30], [x + 40, y]], '#B7A35A')).join('');
  if (roo === true) s += `<g transform="translate(1170 490) scale(1.5)">${K.browse(0.25)}</g>`;
  else if (roo) s += roo;
  if (dark) s += `<rect width="${SW}" height="${SH}" fill="${C.ink}" opacity="0.58"/>`;
  return s;
}
// shirt/shirtD: Ärmel (Australien helles Hemd, sonst Ivys türkiser Ärmel, Eiszeit Jacke)
// W: Winterkleidung (girl.WINTER_LOOKS): langer Mantelärmel bis zum Handgelenk mit Fellsaum, Fäustling statt Hand
function arm(SHIRT = SHIRT_, SHIRT_D = SHIRT_D_, W = null) {
  let s = '';
  if (W) {
    s += poly([[740, 556], [880, 548], [930, 570], [944, 640], [905, 670], [780, 666]], W.mitt);
    s += poly([[780, 642], [944, 626], [944, 640], [905, 670], [780, 666]], W.scarfD, 'opacity="0.7"');
    s += poly([[770, 618], [850, 606], [874, 626], [862, 650], [790, 654]], W.mitt) + poly([[790, 642], [862, 638], [862, 650], [790, 654]], W.scarfD, 'opacity="0.7"');
    s += poly([[-20, 600], [770, 550], [800, 662], [-20, 760]], W.coat) + poly([[-20, 712], [796, 642], [800, 662], [-20, 760]], W.coatD);
    s += poly([[742, 550], [784, 546], [814, 664], [772, 668]], W.trim);                                   // Fellsaum
  } else s += armBare(SHIRT, SHIRT_D);
  return s + device();
}
function armBare(SHIRT, SHIRT_D) {
  let s = '';
  s += poly([[-20, 640], [760, 560], [790, 650], [-20, 760]], C.skin) + poly([[-20, 715], [785, 628], [790, 650], [-20, 760]], C.skinD);
  s += poly([[-20, 600], [160, 586], [180, 735], [-20, 760]], SHIRT) + poly([[-20, 712], [175, 690], [180, 735], [-20, 760]], SHIRT_D);
  s += poly([[150, 588], [168, 586], [186, 734], [168, 736]], SHIRT_D);                                      // Saum
  s += poly([[750, 556], [880, 548], [930, 570], [940, 640], [905, 668], [790, 664]], C.skin);
  s += poly([[790, 640], [940, 625], [940, 640], [905, 668], [790, 664]], C.skinD);
  s += [0, 1, 2, 3].map((i) => poly([[880 + i * 4, 560 + i * 20], [935, 572 + i * 18], [938, 588 + i * 18], [884, 578 + i * 20]], C.skinD, 'opacity="0.55"')).join('');
  s += poly([[770, 620], [850, 610], [872, 628], [860, 648], [790, 652]], C.skin) + poly([[790, 642], [860, 636], [860, 648], [790, 652]], C.skinD);
  return s;
}
function device() {
  let s = '';
  s += poly([[520, 584], [700, 566], [714, 664], [532, 690]], C.ink) + poly([[524, 600], [700, 582], [702, 594], [526, 612]], '#3E4E5A');
  s += poly([[548, 560], [684, 546], [696, 612], [558, 628]], C.cream) + poly([[556, 610], [694, 596], [696, 612], [558, 628]], C.creamD);
  s += poly([[548, 560], [568, 558], [576, 624], [558, 628]], C.coral) + poly([[668, 548], [684, 546], [696, 612], [680, 614]], C.coral);
  s += `<ellipse cx="624" cy="575" rx="34" ry="13" fill="${C.ink}"/><ellipse cx="624" cy="573" rx="26" ry="9" fill="${C.lens}"/><ellipse cx="624" cy="572" rx="12" ry="4" fill="${HOLO.glow}"/>`;
  s += [0, 1, 2].map((i) => `<rect x="${592 + i * 22}" y="${598 - i * 2}" width="14" height="6" rx="2" fill="${i === 0 ? C.teal : C.creamD}"/>`).join('');
  return s;
}
const beam = (scr) => poly([[606, 570], [642, 570], [scr.x + scr.w - 40, scr.y + scr.h], [scr.x + 40, scr.y + scr.h]], HOLO.fill, 'opacity="0.13"') +
  poly([[616, 570], [632, 570], [scr.x + scr.w * 0.62, scr.y + scr.h], [scr.x + scr.w * 0.38, scr.y + scr.h]], HOLO.fill, 'opacity="0.12"');

const corners = (x, y, w, h, k) => [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]
  .map(([cx, cy, sx, sy]) => `<path d="M${cx} ${cy + sy * 24 * k} L${cx} ${cy} L${cx + sx * 24 * k} ${cy}" stroke="${HOLO.line}" stroke-width="${4 * k}" fill="none"/>`).join('');
const keyE = (x, y, k) => `<rect x="${x - 4 * k}" y="${y - 4 * k}" width="${52 * k}" height="${52 * k}" rx="${12 * k}" fill="${HOLO.glow}" opacity="0.35"/>` +
  `<rect x="${x}" y="${y}" width="${44 * k}" height="${44 * k}" rx="${9 * k}" fill="${C.cream}"/><rect x="${x}" y="${y + 37 * k}" width="${44 * k}" height="${7 * k}" rx="${3.5 * k}" fill="${C.creamD}"/>` +
  `<text x="${x + 22 * k}" y="${y + 31 * k}" text-anchor="middle" ${FONT} font-size="${26 * k}" font-weight="700" fill="${C.ink}">E</text>`;
const cross = (x, y, r, k) => `<path d="M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}" stroke="${C.coral}" stroke-width="${7 * k}" stroke-linecap="round"/>`;

// Film-Szenen (lokale Koordinaten 0..w, 0..h), alle Figuren in Holo
function filmStep(step, w, h, k) {
  const g = h * 0.86, s = 1.15 * k;        // Bodenlinie, Figurgröße
  let o = `<rect y="${g}" width="${w}" height="${2 * k}" fill="${HOLO.line}" opacity="0.5"/>`;
  if (step === 0) {
    // Verhalten: steht im Schatten unter dem Eukalyptus, zieht einen Zweig herunter
    o += holo(euca(w * 0.36, g, 1.25 * k) + `<g transform="translate(${w * 0.42} ${g}) scale(${s})">${K.browse(0.3)}</g>`);
    o += `<ellipse cx="${w * 0.4}" cy="${g}" rx="${110 * k}" ry="${12 * k}" fill="${HOLO.deep}" opacity="0.6"/>`;
    o += holo(waterhole(w * 0.8, g - 6 * k, 70 * k, 14 * k));
  } else if (step === 1) {
    // Hürde: ans Wasserloch geht es nie (Weg dorthin durchgestrichen)
    o += holo(`<g transform="translate(${w * 0.3} ${g}) scale(${s})">${K.idle(0.2)}</g>` + waterhole(w * 0.72, g - 6 * k, 80 * k, 16 * k));
    for (let i = 0; i < 4; i++) o += `<rect x="${w * 0.4 + i * 30 * k}" y="${g - 50 * k}" width="${16 * k}" height="${4 * k}" fill="${HOLO.line}" opacity="0.6"/>`;
    o += cross(w * 0.53, g - 48 * k, 20 * k, k);
  } else {
    // Fang (zwei Teile): Ivy gräbt abseits ein Loch und geht weg (klein links), das Känguru hüpft hin und trinkt, E blinkt
    o += holo(`<g transform="translate(${w * 0.14} ${g}) scale(${1.05 * k})">${girl.dig(0.4)}</g>` + seep(w * 0.25, g - 4 * k, 1.1 * k));
    o += `<path d="M${w * 0.33} ${g - 60 * k} L${w * 0.4} ${g - 60 * k} L${w * 0.4 - 8 * k} ${g - 68 * k} M${w * 0.4} ${g - 60 * k} L${w * 0.4 - 8 * k} ${g - 52 * k}" stroke="${HOLO.line}" stroke-width="${4 * k}" fill="none" stroke-linecap="round"/>`;
    o += holo(seep(w * 0.68, g - 4 * k, 1.1 * k) + `<g transform="translate(${w * 0.74} ${g}) scale(${s})">${K.drink(0.3)}</g>` +
      `<g transform="translate(${w * 0.95} ${g}) scale(${0.95 * k})">${girl.idle(0)}</g>`);
    o += `<path d="M${w * 0.84} ${g - 30 * k} L${w * 0.9} ${g - 30 * k}" stroke="${HOLO.line}" stroke-width="${3 * k}" stroke-dasharray="${5 * k} ${5 * k}"/>`;
    o += keyE(w * 0.8, h * 0.3, k);
  }
  return o;
}
// ganzer Holo-Bildschirm: Kopf (Tier + Fakt) und Filmbereich
const CAPTIONS = ['Steht im Schatten und frisst Laub.', 'Ans Wasserloch geht es nie.', 'Grab ein Loch und geh weg. Dann trinkt es.'];
function screen(x, y, w, h, step, k = 1, filmOnly = false, typed = 1) {
  const id = `c${Math.round(x)}_${Math.round(y)}`;
  let s = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${HOLO.deep}" opacity="0.55"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${HOLO.fill}" opacity="0.12"/>`;
  s += corners(x, y, w, h, k) + `<g clip-path="url(#${id})">`;
  let fy = y, fh = h;
  if (!filmOnly) {
    const hh = h * 0.34;
    // Kopf: Bildchen links, Name, Fakt, Grund (keine Seltenheit: der Scan erklärt die Art, nicht dieses Tier)
    s += `<rect x="${x + 16 * k}" y="${y + 16 * k}" width="${hh - 22 * k}" height="${hh - 22 * k}" fill="${HOLO.fill}" opacity="0.18"/>`;
    s += holo(`<g transform="translate(${x + 16 * k + (hh - 22 * k) / 2 + 6 * k} ${y + hh - 12 * k}) scale(${0.68 * k})">${K.idle(0)}</g>`);
    const tx = x + hh + 8 * k;
    s += `<text x="${tx}" y="${y + 48 * k}" ${FONT} font-size="${36 * k}" font-weight="600" fill="${HOLO.glow}">Riesenkänguru</text>`;
    s += `<text x="${tx}" y="${y + 82 * k}" ${FONT} font-size="${21 * k}" fill="${HOLO.glow}" opacity="0.9">Über 2 m groß und fraß Laub direkt von den Bäumen.</text>`;
    s += `<text x="${tx}" y="${y + 116 * k}" ${FONT} font-size="${21 * k}" fill="${HOLO.glow}" opacity="0.9"><tspan font-weight="600" fill="#FFFFFF">Ausgestorben:</tspan> Es wurde trockener, und Menschen jagten es.</text>`;
    s += `<rect x="${x + 16 * k}" y="${y + hh}" width="${w - 32 * k}" height="${2 * k}" fill="${HOLO.line}" opacity="0.6"/>`;
    fy = y + hh + 4 * k; fh = h - hh - 4 * k;
  }
  s += `<g transform="translate(${x} ${fy})">${filmStep(step, w, fh - 22 * k, k)}</g>`;
  // Untertitel im Film, Buchstabe für Buchstabe (wie die Funksprüche); typed = Anteil schon geschrieben
  const cap = CAPTIONS[step], n = Math.round(cap.length * (typed ?? 1));
  s += `<text x="${x + 24 * k}" y="${fy + 38 * k}" ${FONT} font-size="${24 * k}" font-weight="600" fill="#FFFFFF">${cap.slice(0, n)}` +
    (n < cap.length ? `<tspan fill="${HOLO.line}">▌</tspan>` : '') + `</text>`;
  for (let i = 0; i < 3; i++) s += `<rect x="${x + w / 2 - 34 * k + i * 26 * k}" y="${y + h - 18 * k}" width="${16 * k}" height="${6 * k}" rx="${3 * k}" fill="${HOLO.line}" opacity="${i === step ? 1 : 0.35}"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#scan)"/></g>`;
  s += `<rect x="${x}" y="${y + h * 0.63}" width="${w}" height="${5 * k}" fill="${HOLO.glow}" opacity="0.16"/>`;
  return s;
}
function closeup() {
  const STRIP = 330, H = SH + STRIP;
  const scr = { x: 250, y: 30, w: 780, h: 430 };
  let b = background() + beam(scr) + screen(scr.x, scr.y, scr.w, scr.h, 2, 1, false, 0.62) + arm();
  b += `<text x="${SW - 30}" y="${SH - 26}" text-anchor="end" ${FONT} font-size="20" fill="${C.cream}" opacity="0.7">Esc · Überspringen</text>`;
  b += `<rect y="${SH}" width="${SW}" height="${STRIP}" fill="#EDE3D0"/>`;
  b += `<text x="40" y="${SH + 34}" ${FONT} font-size="18" font-weight="600" fill="${C.ink}">Der Kopf bleibt stehen, nur der Filmbereich wechselt; der Satz oben im Film erscheint Buchstabe für Buchstabe:</text>`;
  const labels = ['1  Verhalten', '2  Hürde', '3  Fang (Taste E blinkt)'];
  for (let i = 0; i < 3; i++) {
    const px = 40 + i * 410, py = SH + 52, pw = 380, ph = 214;
    b += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#33444F"/>`;
    b += screen(px + 10, py + 10, pw - 20, ph - 20, i, (pw - 20) / scr.w * 1.25, true);
    b += `<text x="${px}" y="${py + ph + 30}" ${FONT} font-size="17" fill="${C.ink}">${labels[i]}</text>`;
  }
  return { W: SW, H, body: b };
}

// ---------- schreiben und fotografieren ----------
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
function out(name, { W, H, body }) {
  const file = path.join(__dirname, name);
  fs.writeFileSync(file + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}${holoDefs}</defs>${body}</svg>`);
  try { execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, `--screenshot=${file}.png`, 'file:///' + file.replace(/\\/g, '/') + '.svg'], { stdio: 'ignore' }); } catch (e) {}
  console.log(name, fs.existsSync(file + '.png') ? 'ok' : 'FEHLT');
}
if (require.main === module) {
  out('arm-scan-pose', poseSheet());
  out('arm-scan-kaenguru', closeup());
}
module.exports = { C, K, girl, f, ik, bone, poly, FONT, HOLO, holoDefs, holo, euca, waterhole, seep, device, miniHolo, SH_N, SHIRT, SHIRT_D,
  POSE_VARIANTS, background, arm, beam, corners, keyE, cross, CAPTIONS, SW, SH };
