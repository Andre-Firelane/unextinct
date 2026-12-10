// Wollhaarmammut: alle Bewegungen als laufende Vorschau im Browser (12 Bilder pro Sekunde wie im Spiel).
// node mammoth-animation.cjs → mammoth-animation.html (im Browser öffnen)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./mammoth.cjs');
const N = { idle: 48, idleBack: 48, walk: 12, walkBack: 12, graze: 48, trumpet: 24, defend: 24, startle: 12, joy: 24,
  calfIdle: 48, calfWalk: 12, calfWalkBack: 12, calfJoy: 24 };
const S = 1.2;
let html = '';
const data = {};
for (const [k, n] of Object.entries(N)) {
  const c = (M.CELLS && M.CELLS[k]) || M.CELL;
  data[k] = Array.from({ length: n }, (_, i) => M[k](i / n));
  html += `<div class="box"><div class="lbl">${k} (${n})</div><svg width="${c.CW * S}" height="${c.CH * S}" viewBox="${-c.FX} ${-c.FY} ${c.CW} ${c.CH}"><defs>${DEFS}</defs><g id="${k}"></g></svg></div>`;
}
fs.writeFileSync(path.join(__dirname, 'mammoth-animation.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Mammut Bewegungen</title>
<style>body{background:#E4EBEE;font-family:Arial;display:flex;flex-wrap:wrap;gap:10px;padding:10px}.box{background:#F3F5F3;border:1px solid #bbb}.lbl{font-size:13px;padding:4px 6px;color:#2C3A44}</style></head>
<body>${html}<script>const D=${JSON.stringify(data)};let t=0;setInterval(()=>{t++;for(const k in D){document.getElementById(k).innerHTML=D[k][t%D[k].length];}},1000/12);</script></body></html>`);
console.log(path.join(__dirname, 'mammoth-animation.html'));
