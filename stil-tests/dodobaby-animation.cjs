// Dodo-Baby und halbwüchsiger Dodo: alle Bewegungen als laufende Vorschau im Browser (12 Bilder pro Sekunde wie im Spiel).
// Groß und daneben in Spielgröße mit dem erwachsenen Dodo.
// node dodobaby-animation.cjs → dodobaby-animation.html (im Browser öffnen)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const M = require('./dodobaby.cjs');
const DODO = require('./dodo.cjs');
const c = M.CELL, S = 2.4;
let html = '';
const data = {};
const NAMES = { egg: 'Ei: wackeln', babyIdle: 'Baby: stehen', babyWalk: 'Baby: laufen', babyJoy: 'Baby: freuen', babySleep: 'Baby: schlafen',
  babyIdleBack: 'Baby: stehen (hinten)', babyWalkBack: 'Baby: laufen (hinten)', teenIdle: 'halbwüchsig: stehen', teenWalk: 'halbwüchsig: laufen',
  teenJoy: 'halbwüchsig: freuen', teenEat: 'halbwüchsig: fressen', teenIdleBack: 'halbwüchsig: stehen (hinten)', teenWalkBack: 'halbwüchsig: laufen (hinten)' };
for (const [k, n] of Object.entries(M.FRAMES)) {
  data[k] = Array.from({ length: n }, (_, i) => M[k](i / n));
  html += `<div class="box"><div class="lbl">${NAMES[k]} (${n})</div><svg width="${c.CW * S}" height="${c.CH * S}" viewBox="${-c.FX} ${-c.FY} ${c.CW} ${c.CH}"><defs>${DEFS}${M.DEFS}</defs><g class="a" data-k="${k}"></g></svg>` +
    `<svg width="150" height="${c.CH * S}" viewBox="-70 -110 150 120"><defs>${DEFS}${M.DEFS}</defs><line x1="-70" y1="0.5" x2="80" y2="0.5" stroke="#CFC5B0"/><g transform="translate(-30 0)">${DODO.idle(0)}</g><g transform="translate(32 0)" class="a" data-k="${k}"></g></svg></div>`;
}
fs.writeFileSync(path.join(__dirname, 'dodobaby-animation.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Dodo-Nachwuchs Bewegungen</title>
<style>body{background:#E8E2D4;font-family:Arial;display:flex;flex-wrap:wrap;gap:10px;padding:10px}.box{background:#F6F1E6;border:1px solid #ccc;border-radius:8px}.lbl{font-size:14px;padding:6px 8px;color:#2C3A44}</style></head>
<body>${html}<script>const D=${JSON.stringify(data)};let t=0;const els=[...document.querySelectorAll('.a')];setInterval(()=>{t++;for(const e of els){const a=D[e.dataset.k];e.innerHTML=a[t%a.length];}},1000/12);</script></body></html>`);
console.log(path.join(__dirname, 'dodobaby-animation.html'));
