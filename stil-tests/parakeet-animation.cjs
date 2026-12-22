// Paradiessittich: alle Bewegungen als laufende Vorschau im Browser (12 Bilder pro Sekunde wie im Spiel), daneben Ivy zum Größenvergleich.
// node parakeet-animation.cjs → parakeet-animation.html (im Browser öffnen)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./parakeet.cjs');
const girl = require('./girl.cjs');
const S = 2.6, c = M.CELL;
let html = `<div class="box"><div class="lbl">Ivy (Größe)</div><svg width="${70 * S}" height="${(c.CH + 60) * S}" viewBox="-35 ${-c.FY - 60} 70 ${c.CH + 60}"><defs>${DEFS}</defs>${girl.idle(0)}</svg></div>`;
const data = {};
for (const [k, n] of Object.entries(M.N)) {
  data[k] = Array.from({ length: n }, (_, i) => M[k](i / n));
  html += `<div class="box"><div class="lbl">${k} (${n})</div><svg width="${c.CW * S}" height="${c.CH * S}" viewBox="${-c.FX} ${-c.FY} ${c.CW} ${c.CH}"><g id="${k}"></g></svg></div>`;
}
fs.writeFileSync(path.join(__dirname, 'parakeet-animation.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Paradiessittich Bewegungen</title>
<style>body{background:#E9D9BE;font-family:Arial;display:flex;flex-wrap:wrap;gap:10px;padding:10px}.box{background:#F4E6CA;border:1px solid #bbb}.lbl{font-size:13px;padding:4px 6px;color:#2C3A44}</style></head>
<body>${html}<script>const D=${JSON.stringify(data)};let t=0;const tick=()=>{for(const k in D){document.getElementById(k).innerHTML=D[k][t%D[k].length];}t++;};tick();setInterval(tick,1000/12);</script></body></html>`);
console.log(path.join(__dirname, 'parakeet-animation.html'));
