// Höhlenbärin und Junges: alle Bewegungen als laufende Vorschau im Browser (12 Bilder pro Sekunde wie im Spiel).
// node bear-animation.cjs → bear-animation.html (im Browser öffnen)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./bear.cjs');
const N = { idle: 48, idleBack: 48, walk: 16, walkBack: 16, sniff: 24, call: 24, sleep: 48, sleepCall: 48, nudge: 36, wake: 24, rise: 24, rear: 48, lieDown: 24,
  cubIdle: 48, cubIdleBack: 48, cubWalk: 12, cubWalkBack: 12, cubWhimper: 24, cubCower: 24, cubJoy: 24, cubSleep: 48 };
const cellOf = (k) => M.CELLS[k] || M.CELL;
const S = process.argv[2] ? +process.argv[2] : 1.6;
let html = '';
const data = {};
for (const [k, n] of Object.entries(N)) {
  const c = cellOf(k), sc = k.startsWith('cub') ? S * 1.8 : S;
  data[k] = Array.from({ length: n }, (_, i) => M[k](i / n));
  html += `<div class="box"><div class="lbl">${k} (${n})</div><svg width="${c.CW * sc}" height="${c.CH * sc}" viewBox="${-c.FX} ${-c.FY} ${c.CW} ${c.CH}"><defs>${DEFS}</defs><g id="${k}"></g></svg></div>`;
}
const out = path.join(__dirname, 'bear-animation.html');
fs.writeFileSync(out, `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Höhlenbärin Bewegungen</title>
<style>body{background:#E4EBEE;font-family:Arial;display:flex;flex-wrap:wrap;gap:10px;padding:10px}.box{background:#F3F5F3;border:1px solid #bbb}.lbl{font-size:13px;padding:4px 6px;color:#2C3A44}</style></head>
<body>${html}<script>const D=${JSON.stringify(data)};let t=0;const draw=()=>{for(const k in D){document.getElementById(k).innerHTML=D[k][t%D[k].length];}};draw();if(!location.hash.includes('still'))setInterval(()=>{t++;draw();},1000/12);</script></body></html>`);
console.log(out);
