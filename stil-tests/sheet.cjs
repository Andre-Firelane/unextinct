// Großer Entwurfsbogen: Junge und Forscherin 5-fach, darunter in Spielgröße (Zoom 2) mit Dodo
const fs = require('fs'), path = require('path');
const { DEFS, dodoFront, boy, girl } = require('./chars.cjs');
let g = [[boy, 200], [girl, 560]]
  .map(([f, x]) => `<g transform="translate(${x} 560) scale(5)">${f()}</g>`).join('');
g += [[dodoFront, 820], [girl, 900], [boy, 960]]
  .map(([f, x]) => `<g transform="translate(${x} 700) scale(2)">${f()}</g>`).join('');
fs.writeFileSync(path.join(__dirname, 'sheet.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 740" width="1040" height="740"><defs>${DEFS}</defs><rect width="1040" height="740" fill="#EAD5AA"/>${g}</svg>`);
