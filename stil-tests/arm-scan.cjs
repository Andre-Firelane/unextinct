// Arm-Scan bei neuen Arten (plan.md 8d.5, Erweiterung 19. Dezember 2026): erster Entwurf.
// Oben die Szene im Querformat (Nahaufnahme Unterarm mit Armgerät, darüber der Holo-Bildschirm, Lichtung abgedunkelt),
// unten die drei Schritte des Holo-Bildschirms (Tier, Verhalten, Fang) am Beispiel Dodo.
// node arm-scan.cjs → arm-scan.svg, PNG mit Chrome (siehe Ende der Datei)
const fs = require('fs'), path = require('path');
const { C, DEFS, dodoFront } = require('./chars.cjs');
const girl = require('./girl.cjs');

const W = 1280, SH = 720, STRIP = 330, H = SH + STRIP;
const FONT = `font-family="'Bahnschrift','Segoe UI',sans-serif"`;
const HOLO = { line: '#9FF3EE', fill: '#6FE0DA', deep: '#1E6E78', glow: '#C9FFFB' };
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${x} ${y}`).join(' L')} Z" fill="${fill}" ${extra}/>`;

// ---------- Hintergrund: Lichtung auf der Insel, dahinter das Meer ----------
function clearing() {
  let s = `<rect width="${W}" height="${SH}" fill="#7CC4B5"/>`;                       // Himmel/Dunst
  s += `<rect y="70" width="${W}" height="120" fill="#3FA9A4"/>`;                      // Meer
  s += `<rect y="160" width="${W}" height="40" fill="#E8D7A8"/>`;                      // Strand
  s += `<rect y="190" width="${W}" height="${SH - 190}" fill="#8DBE6A"/>`;             // Wiese
  s += poly([[0, 190], [W, 190], [W, 260], [0, 300]], '#9DCB78');
  // Palmen und Büsche, kantig
  const palm = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` +
    poly([[-5, 0], [5, 0], [3, -120], [-3, -120]], '#9A6A42') + poly([[1, 0], [5, 0], [3, -120], [1, -120]], '#7A5234') +
    poly([[0, -120], [-70, -100], [-40, -128]], '#3E8E5A') + poly([[0, -120], [70, -104], [38, -130]], '#2F7448') +
    poly([[0, -120], [-30, -165], [8, -140]], '#4FA06A') + poly([[0, -120], [36, -160], [-4, -140]], '#3E8E5A') + '</g>';
  const bush = (x, y, w) => poly([[x, y], [x + w * 0.2, y - 40], [x + w * 0.55, y - 55], [x + w * 0.9, y - 30], [x + w, y]], '#5E9E4E') +
    poly([[x + w * 0.55, y - 55], [x + w * 0.9, y - 30], [x + w, y], [x + w * 0.6, y]], '#4C8640');
  s += palm(120, 330, 1.2) + palm(1140, 300, 1.1) + palm(1010, 250, 0.8) + bush(260, 360, 160) + bush(880, 350, 190) + bush(560, 260, 120);
  s += `<g transform="translate(980 470) scale(-1.4 1.4)">${dodoFront()}</g>`;           // der Dodo, der gleich gescannt wird
  // abdunkeln: das Spiel pausiert
  s += `<rect width="${W}" height="${SH}" fill="${C.ink}" opacity="0.58"/>`;
  return s;
}

// ---------- Unterarm mit Armgerät ----------
function arm() {
  let s = '';
  // Unterarm von links unten, leicht ansteigend; Licht von oben links → Oberkante hell, Unterseite dunkler
  s += poly([[-20, 640], [760, 560], [790, 650], [-20, 760]], C.skin);
  s += poly([[-20, 715], [785, 628], [790, 650], [-20, 760]], C.skinD);
  // Ärmel (Weste/Shirt) am Bildrand links
  s += poly([[-20, 610], [150, 592], [170, 735], [-20, 760]], C.teal) + poly([[-20, 712], [165, 690], [170, 735], [-20, 760]], C.tealD);
  // Hand, Faust nach rechts, Handrücken oben
  s += poly([[750, 556], [880, 548], [930, 570], [940, 640], [905, 668], [790, 664]], C.skin);
  s += poly([[790, 640], [940, 625], [940, 640], [905, 668], [790, 664]], C.skinD);
  // Fingerknöchel
  s += [0, 1, 2, 3].map((i) => poly([[880 + i * 4, 560 + i * 20], [935, 572 + i * 18], [938, 588 + i * 18], [884, 578 + i * 20]], C.skinD, 'opacity="0.55"')).join('');
  // Daumen vorn
  s += poly([[770, 620], [850, 610], [872, 628], [860, 648], [790, 652]], C.skin) + poly([[790, 642], [860, 636], [860, 648], [790, 652]], C.skinD);

  // Armgerät: Band (dunkel) und Gehäuse (creme, Koralle), Emitter in Türkis wie die Brillengläser
  s += poly([[520, 584], [700, 566], [714, 664], [532, 690]], C.ink);
  s += poly([[524, 600], [700, 582], [702, 594], [526, 612]], '#3E4E5A');
  s += poly([[548, 560], [684, 546], [696, 612], [558, 628]], C.cream);
  s += poly([[556, 610], [694, 596], [696, 612], [558, 628]], C.creamD);
  s += poly([[548, 560], [568, 558], [576, 624], [558, 628]], C.coral);           // Koralle-Streifen links
  s += poly([[668, 548], [684, 546], [696, 612], [680, 614]], C.coral);           // und rechts
  s += `<ellipse cx="624" cy="575" rx="34" ry="13" fill="${C.ink}"/>`;
  s += `<ellipse cx="624" cy="573" rx="26" ry="9" fill="${C.lens}"/>`;
  s += `<ellipse cx="624" cy="572" rx="12" ry="4" fill="${HOLO.glow}"/>`;
  s += [0, 1, 2].map((i) => `<rect x="${592 + i * 22}" y="${598 - i * 2}" width="14" height="6" rx="2" fill="${i === 0 ? C.teal : C.creamD}"/>`).join('');
  return s;
}

// ---------- Holo-Strahl vom Emitter zum Bildschirm ----------
function beam(scr) {
  return poly([[606, 570], [642, 570], [scr.x + scr.w - 40, scr.y + scr.h], [scr.x + 40, scr.y + scr.h]], HOLO.fill, 'opacity="0.13"') +
    poly([[616, 570], [632, 570], [scr.x + scr.w * 0.62, scr.y + scr.h], [scr.x + scr.w * 0.38, scr.y + scr.h]], HOLO.fill, 'opacity="0.12"');
}

// ---------- Holo-Bildschirm mit einem der drei Schritte ----------
// Holo-Figuren: Farben in Türkis-Weiß umrechnen (Filter #holoTint), darüber Streifen (Muster #scan)
const holoDefs = `
  <filter id="holoTint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="
    0.10 0.20 0.04 0 0.30
    0.22 0.44 0.09 0 0.46
    0.22 0.44 0.09 0 0.48
    0 0 0 0.9 0"/></filter>
  <pattern id="scan" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="2" fill="${HOLO.glow}" opacity="0.22"/></pattern>`;

function screen(x, y, w, h, step, k = 1) {
  const id = `clip${x}_${y}`;
  let s = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${HOLO.deep}" opacity="0.55"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${HOLO.fill}" opacity="0.12"/>`;
  // Eckwinkel statt Rahmen
  const c = 26 * k, t = 4 * k;
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]])
    s += `<path d="M${cx} ${cy + sy * c} L${cx} ${cy} L${cx + sx * c} ${cy}" stroke="${HOLO.line}" stroke-width="${t}" fill="none"/>`;
  // Schritt-Punkte unten
  for (let i = 0; i < 3; i++) s += `<rect x="${x + w / 2 - 34 * k + i * 26 * k}" y="${y + h - 22 * k}" width="${16 * k}" height="${6 * k}" rx="${3 * k}" fill="${HOLO.line}" opacity="${i === step ? 1 : 0.35}"/>`;
  s += `<g clip-path="url(#${id})">`;
  const cx = x + w / 2, base = y + h * 0.78;
  if (step === 0) {
    // Tier baut sich auf: große Figur, Name, Seltenheit (normal = grün)
    s += `<g filter="url(#holoTint)"><g transform="translate(${cx - 90 * k} ${base}) scale(${-3.3 * k} ${3.3 * k})">${dodoFront()}</g></g>`;
    s += `<ellipse cx="${cx - 90 * k}" cy="${base + 4 * k}" rx="${80 * k}" ry="${14 * k}" fill="none" stroke="${HOLO.line}" stroke-width="${2 * k}" opacity="0.7"/>`;
    s += `<text x="${cx + 60 * k}" y="${y + h * 0.42}" ${FONT} font-size="${52 * k}" font-weight="600" fill="${HOLO.glow}">Dodo</text>`;
    s += `<rect x="${cx + 62 * k}" y="${y + h * 0.48}" width="${110 * k}" height="${14 * k}" rx="${7 * k}" fill="#4FAE5E"/>`;
  } else if (step === 1) {
    // Verhalten: Futterblase über dem Dodo, Frucht daneben, Laufspur
    const fx = cx + 120 * k;
    s += `<g filter="url(#holoTint)"><g transform="translate(${cx - 90 * k} ${base}) scale(${-2.2 * k} ${2.2 * k})">${dodoFront()}</g>`;
    s += `<circle cx="${fx}" cy="${base - 16 * k}" r="${16 * k}" fill="${C.coral}"/><path d="M${fx} ${base - 32 * k} l${8 * k} ${-10 * k} l${4 * k} ${6 * k} Z" fill="#4FA06A"/></g>`;
    for (let i = 0; i < 3; i++) s += `<path d="M${cx - 10 * k + i * 32 * k} ${base - 20 * k} l${16 * k} ${0} l${-6 * k} ${-6 * k} M${cx + 6 * k + i * 32 * k} ${base - 20 * k} l${-6 * k} ${6 * k}" stroke="${HOLO.line}" stroke-width="${3 * k}" fill="none" stroke-linecap="round" opacity="${0.4 + i * 0.25}"/>`;
    const bx = cx - 130 * k, by = y + h * 0.14;
    s += `<rect x="${bx}" y="${by}" width="${70 * k}" height="${54 * k}" rx="${12 * k}" fill="${HOLO.glow}" opacity="0.85"/>`;
    s += poly([[bx + 20 * k, by + 52 * k], [bx + 40 * k, by + 52 * k], [bx + 30 * k, by + 66 * k]], HOLO.glow, 'opacity="0.85"');
    s += `<circle cx="${bx + 35 * k}" cy="${by + 30 * k}" r="${13 * k}" fill="${C.coral}"/><path d="M${bx + 35 * k} ${by + 17 * k} l${7 * k} ${-8 * k} l${3 * k} ${5 * k} Z" fill="#4FA06A"/>`;
  } else {
    // Fang: Holo-Ivy lauscht mit dem Rekorder, Ruf-Wellen vom Dodo, Taste E blinkt
    s += `<g filter="url(#holoTint)"><g transform="translate(${cx - 130 * k} ${base}) scale(${1.85 * k})">${girl.record(0.2)}</g>`;
    s += `<g transform="translate(${cx + 120 * k} ${base}) scale(${-1.9 * k} ${1.9 * k})">${dodoFront()}</g></g>`;
    for (let i = 0; i < 3; i++) {
      const r = (22 + i * 20) * k;
      s += `<path d="M${cx + 60 * k - r * 0.5} ${base - 96 * k - r * 0.85} A${r} ${r} 0 0 0 ${cx + 60 * k - r * 0.5} ${base - 96 * k + r * 0.85}" stroke="${HOLO.line}" stroke-width="${3.5 * k}" fill="none" stroke-linecap="round" opacity="${1 - i * 0.25}"/>`;
    }
    const ex = cx - 24 * k, ey = y + h * 0.12;
    s += `<rect x="${ex - 4 * k}" y="${ey - 4 * k}" width="${56 * k}" height="${56 * k}" rx="${12 * k}" fill="${HOLO.glow}" opacity="0.35"/>`;
    s += `<rect x="${ex}" y="${ey}" width="${48 * k}" height="${48 * k}" rx="${9 * k}" fill="${C.cream}"/><rect x="${ex}" y="${ey + 40 * k}" width="${48 * k}" height="${8 * k}" rx="${4 * k}" fill="${C.creamD}"/>`;
    s += `<text x="${ex + 24 * k}" y="${ey + 34 * k}" text-anchor="middle" ${FONT} font-size="${28 * k}" font-weight="700" fill="${C.ink}">E</text>`;
  }
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#scan)"/>`;
  s += `</g>`;
  // leichtes Flackern: ein heller Streifen quer
  s += `<rect x="${x}" y="${y + h * 0.63}" width="${w}" height="${5 * k}" fill="${HOLO.glow}" opacity="0.18"/>`;
  return s;
}

// ---------- zusammensetzen ----------
const scr = { x: 290, y: 50, w: 700, h: 400 };
let body = clearing() + beam(scr) + screen(scr.x, scr.y, scr.w, scr.h, 0) + arm();
// Überspringen-Hinweis
body += `<text x="${W - 30}" y="${SH - 26}" text-anchor="end" ${FONT} font-size="20" fill="${C.cream}" opacity="0.7">Esc · Überspringen</text>`;

// Leiste: die drei Schritte
body += `<rect y="${SH}" width="${W}" height="${STRIP}" fill="#EDE3D0"/>`;
const labels = ['1  Das Tier: Figur baut sich auf, Name, Seltenheit', '2  Verhalten: Futterblase, läuft zum Futter', '3  Fang: Holo-Ivy lauscht, Taste E blinkt'];
for (let i = 0; i < 3; i++) {
  const px = 40 + i * 410, py = SH + 30, pw = 380, ph = 217;
  body += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#33444F"/>`;
  body += screen(px + 10, py + 10, pw - 20, ph - 20, i, (pw - 20) / scr.w);
  body += `<text x="${px}" y="${py + ph + 34}" ${FONT} font-size="18" fill="${C.ink}">${labels[i]}</text>`;
}

const out = path.join(__dirname, 'arm-scan');
fs.writeFileSync(out + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}${holoDefs}</defs>${body}</svg>`);
console.log(`arm-scan ${W} ${H}`);
// PNG: "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --window-size=1280,1050 --screenshot=arm-scan.png file:///…/arm-scan.svg
