// Säbelzahnkatze: alle Bewegungen als laufende Vorschau im Browser (12 Bilder pro Sekunde wie im Spiel).
// node smilodon-animation.cjs → smilodon-animation.html (im Browser öffnen)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./smilodon.cjs');
const N = { idle: 48, idleBack: 48, walk: 12, walkBack: 12, stalk: 12, lurk: 48, lurkEar: 12, doze: 48, hiss: 24, pounce: 24, sulk: 12, sulkBack: 12, run: 8, runBack: 8, joy: 24 };
const S = 1.6;
let html = '';
const data = {};
for (const [k, n] of Object.entries(N)) {
  const c = (M.CELLS && M.CELLS[k]) || M.CELL;
  data[k] = Array.from({ length: n }, (_, i) => M[k](i / n));
  html += `<div class="box"><div class="lbl">${k} (${n})</div><svg width="${c.CW * S}" height="${c.CH * S}" viewBox="${-c.FX} ${-c.FY} ${c.CW} ${c.CH}"><defs>${DEFS}</defs><g id="${k}"></g></svg></div>`;
}
fs.writeFileSync(path.join(__dirname, 'smilodon-animation.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Säbelzahnkatze Bewegungen</title>
<style>body{background:#E4EBEE;font-family:Arial;display:flex;flex-wrap:wrap;gap:10px;padding:10px}.box{background:#F3F5F3;border:1px solid #bbb}.lbl{font-size:13px;padding:4px 6px;color:#2C3A44}</style></head>
<body>${html}<script>const D=${JSON.stringify(data)};let t=0;setInterval(()=>{t++;for(const k in D){document.getElementById(k).innerHTML=D[k][t%D[k].length];}},1000/12);</script></body></html>`);
console.log(path.join(__dirname, 'smilodon-animation.html'));
