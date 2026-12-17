// Fledermaus (Bärenhöhle, Entwurf A): alle Bewegungen als laufende Vorschau (12 Bilder pro Sekunde wie im Spiel), dazu
// eine kleine Szene: Traube unter der Felskante, alle paar Sekunden schreckt der Schwarm auf und fliegt davon.
// node cavebat-animation.cjs → cavebat-animation.html (im Browser öffnen)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const B = require('./cavebat.cjs');
const N = { hangIdle: 48, wake: 12, flyLoop: 8 };
const C = B.CELL, S = 4;
const data = {};
let html = '';
for (const [k, n] of Object.entries(N)) {
  data[k] = Array.from({ length: n }, (_, i) => B[k](i / n));
  html += `<div class="box"><div class="lbl">${k} (${n})</div><svg width="${C.CW * S}" height="${C.CH * S}" viewBox="${-C.FX} ${-C.FY} ${C.CW} ${C.CH}"><defs>${DEFS}</defs><g id="${k}"></g></svg></div>`;
}
// Szene in Spielgröße (1,3-fach): 6 Fledermäuse hängen, schrecken nacheinander auf, fliegen nach rechts oben davon, kommen wieder
html += `<div class="box"><div class="lbl">Szene: Schwarm schreckt auf (Spielgröße ×2)</div><svg width="640" height="300" viewBox="0 0 320 150"><rect width="320" height="150" fill="#B9B2A6"/>
<path d="M40 22 L190 18 L184 44 L120 50 L48 46 Z" fill="#5E5852"/><path d="M48 46 L120 50 L184 44 L180 48 L118 55 L54 51 Z" fill="#46403C"/><g id="scene"></g></svg></div>`;
const out = path.join(__dirname, 'cavebat-animation.html');
fs.writeFileSync(out, `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fledermaus Bewegungen</title>
<style>body{background:#E4EBEE;font-family:Arial;display:flex;flex-wrap:wrap;gap:10px;padding:10px}.box{background:#F3F5F3;border:1px solid #bbb}.lbl{font-size:13px;padding:4px 6px;color:#2C3A44}</style></head>
<body>${html}<script>const D=${JSON.stringify(data)};let t=0;
const bats=[[70,50],[85,52],[100,49],[118,53],[135,50],[152,52]].map(([x,y],i)=>({x,y,i}));
const draw=()=>{for(const k in D){const el=document.getElementById(k);if(el)el.innerHTML=D[k][t%D[k].length];}
 const T=t%96;let s='';for(const b of bats){const st=T-24-b.i*2;let g;
  if(st<0||T>=84){g='<g transform="translate('+b.x+' '+b.y+') scale(1.3)">'+D.hangIdle[(t+b.i*7)%48]+'</g>';}
  else if(st<12){g='<g transform="translate('+b.x+' '+b.y+') scale(1.3)">'+D.wake[st]+'</g>';}
  else{const q=st-12,x=b.x+q*(2.6+b.i*0.7)+Math.sin(q*0.5+b.i)*7,y=b.y+18+q*((b.i%3)-1)*1.1+Math.cos(q*0.4+b.i*2)*6;g='<g transform="translate('+x+' '+y+') scale(1.3)">'+D.flyLoop[(t+b.i)%8]+'</g>';}
  s+=g;}document.getElementById('scene').innerHTML=s;};
draw();setInterval(()=>{t++;draw();},1000/12);</script></body></html>`);
console.log(out);
