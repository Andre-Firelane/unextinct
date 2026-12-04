// Breitschnabelpapagei: 4 Entwürfe (Standbilder): sitzend auf dem Ast, plappernd mit Note, fliegend;
// dazu in Spielgröße auf einem tiefen Ast neben der Forscherin.
// node parrot-varianten.cjs [A,C] → parrot-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const P = require('./parrot.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(P.VARIANTS);
const PW = 620, PH = 440, BIG = 3.2;
const branch = (w) => `<path d="M${-w} 1 L${w} -1 L${w} 5 L${-w} 7 Z" fill="#6E4E36"/><path d="M${-w} 1 L${w} -1 L${w} 1.6 L${-w} 3.4 Z" fill="#8A6648"/>`;
// Note in Dodo-Farbe über dem plappernden Papagei (er macht den Dodo nach)
const note = `<g fill="#7D8FA3"><ellipse cx="0" cy="0" rx="4" ry="3" transform="rotate(-20)"/><path d="M3 -1 L4 -16 L10 -13 L10 -11 L5.4 -13 L4.8 0 Z"/></g>`;
let body = '';
ids.forEach((id, i) => {
  P.VARIANT.id = id;
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" font-family="Trebuchet MS, Arial" font-size="15" fill="#2C3A44">${P.VARIANTS[id].label}</text>
    <g transform="translate(95 250) scale(${BIG})">${branch(18)}${P.stand.perch()}</g>
    <g transform="translate(240 250) scale(${BIG})">${branch(18)}${P.stand.chatter()}<g transform="translate(-20 -50) scale(0.8)">${note}</g></g>
    <g transform="translate(390 200) scale(${BIG * 0.85})">${P.stand.fly()}</g>
    <g transform="translate(505 380) scale(0.9)"><g transform="translate(0 -46)">${branch(16)}${P.stand.perch()}</g>
      <path d="M12 -40 L16 0 L22 0 L19 -40 Z" fill="#6E4E36"/></g>
    <g transform="translate(570 405) scale(0.9)">${girl.idle(0)}</g>
    <text x="490" y="428" font-family="Trebuchet MS, Arial" font-size="12" fill="#2C3A44">Spielgröße</text>
  </g>`;
});
const W = Math.min(2, ids.length) * PW, H = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `parrot-varianten-${ids.join('-')}.svg` : 'parrot-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out, W, H);
