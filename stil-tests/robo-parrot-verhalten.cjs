// Robo-Papagei: Wo ist er, während Helena mit einer Schlange aus Tieren läuft? 3 Vorschläge als Skizze.
// Regel (Andre, 4. Dezember 2026): Er fliegt nicht einfach hinterher, sonst wird es mit mehreren Tieren zu unruhig.
// node robo-parrot-verhalten.cjs → robo-parrot-verhalten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS, dodoFront } = require('./chars.cjs');
const girl = require('./girl.cjs');
const R = require('./robo-parrot.cjs');
R.VARIANT.id = process.argv[2] || 'A';

const PW = 480, PH = 470;
const font = 'font-family="Trebuchet MS, Arial"';
const INK = '#2C3A44';
const dash = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5" opacity="0.55"/>`;
const arrowHead = (x, y, rot) => `<path d="M0 0 L-9 -5 L-9 5 Z" transform="translate(${x} ${y}) rotate(${rot})" fill="${INK}" opacity="0.55"/>`;
const robo = (x, y, s, kind = 'perch') => `<g transform="translate(${x} ${y}) scale(${s})">${R.stand[kind]()}</g>`;
const ghost = (inner) => `<g opacity="0.4">${inner}</g>`;
// Helena läuft nach unten rechts, drei Dodos in der Schlange dahinter (oben links)
const line = (pack) => {
  let s = '';
  [[95, 205], [150, 240], [205, 275]].forEach(([x, y]) => { s += `<g transform="translate(${x} ${y}) scale(-1.15 1.15)">${dodoFront()}</g>`; });
  s += `<g transform="translate(285 320) scale(1.35)">${girl.walk(0.3)}${pack ? `<g transform="translate(-15 -64) scale(0.62)">${R.stand.perch()}</g>` : ''}</g>`;
  return s;
};
const stump = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="16" ry="5" fill="${INK}" opacity="0.16"/>
  <path d="M-12 0 L-11 -18 L11 -18 L12 0 Z" fill="#6E4E36"/><ellipse cx="0" cy="-18" rx="11" ry="4" fill="#B08A62"/><ellipse cx="0" cy="-18" rx="6" ry="2" fill="#8A6648"/></g>`;
const lift = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-2" y="-130" width="4" height="110" fill="${INK}" opacity="0.5"/>
  <path d="M-30 -22 L30 -22 L34 -12 L-34 -12 Z" fill="#8A6648"/><path d="M-34 -12 L34 -12 L34 -6 L-34 -6 Z" fill="#6E4E36"/>
  <path d="M-30 -22 L-26 -48 M30 -22 L26 -48 M-26 -48 L26 -48" stroke="#6E4E36" stroke-width="3" fill="none"/></g>`;
const bubble = (x, y, inner) => `<g transform="translate(${x} ${y})"><rect x="-17" y="-34" width="34" height="28" rx="8" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/>
  <path d="M-5 -6.5 L0 2 L4 -6.5 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/><rect x="-5.5" y="-8.5" width="11" height="3" fill="#FFFFFF"/>${inner}</g>`;
const heart = `<path d="M0 -12 C-3 -17 -10 -16 -10 -11 C-10 -7 -4 -4 0 -1 C4 -4 10 -7 10 -11 C10 -16 3 -17 0 -12 Z" transform="translate(0 -9) scale(0.7)" fill="#E9876D"/>`;
const text = (lines, y0) => lines.map((l, i) => `<text x="18" y="${y0 + i * 19}" ${font} font-size="14" fill="${INK}"${i === 0 ? ' font-weight="bold"' : ''}>${l}</text>`).join('');

const panels = [
  { t: '1 Rucksack-Reiter (Empfehlung)', draw: () => line(true) +
      bubble(270, 175, heart) +
      ghost(robo(360, 95, 1.1, 'fly')) + dash('M300 205 C290 120 330 70 380 85 C440 100 430 160 395 175') + arrowHead(395, 175, 140),
    lines: ['1  Rucksack-Reiter  (Empfehlung)', '• Sitzt immer auf Helenas Rucksack, nie in der Schlange.', '• Reagiert dort: Kopf, Schnabel, Haube, kleine Bildblasen.', '• Taste F: steigt senkrecht auf, kreist kurz über ihr,', '  landet wieder auf dem Rucksack.', '• Steht Helena lange still, hüpft er neben sie und döst.'] },
  { t: '2 Sitzwarte', draw: () => line(false) +
      stump(400, 205) + robo(400, 187, 0.8) + ghost(stump(70, 380) + robo(70, 362, 0.8)) +
      dash('M85 345 C160 200 300 140 385 175') + arrowHead(385, 175, 20),
    lines: ['2  Sitzwarte', '• Sitzt auf einem Stumpf, Stein oder Ast in der Nähe.', '• Wechselt erst, wenn Helena weit weg ist: ein Sprung', '  zum nächsten Platz vor ihr, dann sitzt er wieder.', '• Er ist meist nicht bei ihr, Reaktionen sind kleiner.', '• Braucht Sitzplätze auf jeder Karte.'] },
  { t: '3 Bleibt am Aufzug', draw: () => line(false) +
      lift(410, 160) + robo(400, 138, 0.8) +
      ghost(robo(330, 225, 0.8, 'fly')) + dash('M395 110 C380 160 360 200 330 235') + arrowHead(330, 235, 125),
    lines: ['3  Bleibt am Aufzug', '• Wartet am Aufzug, bis man ihn ruft.', '• Taste F: fliegt zu Helena, macht den Rundflug,', '  fliegt zurück.', '• Nach einem Fang kommt er kurz zum Plappern.', '• Am ruhigsten, dafür ist er oft weit weg.'] },
];
let body = '';
panels.forEach((p, i) => {
  body += `<g transform="translate(${i * PW} 0)">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/>
    <g transform="translate(0 -20)">${p.draw()}</g>
    <rect y="${PH - 140}" width="${PW}" height="140" fill="#F7EEDC"/>
    ${text(p.lines, PH - 115)}
    <rect width="${PW}" height="${PH}" fill="none" stroke="${INK}" stroke-width="2"/></g>`;
});
const W = 3 * PW, H = PH;
fs.writeFileSync(path.join(__dirname, 'robo-parrot-verhalten.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log('robo-parrot-verhalten', W, H);
