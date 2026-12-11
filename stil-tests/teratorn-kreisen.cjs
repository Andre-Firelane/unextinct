// Teratorn kreist über der Mammutsteppe (seitlich, Oval, klappt an den Wendepunkten um, Schatten dreht sich mit). Laufende Vorschau.
// node teratorn-kreisen.cjs → teratorn-kreisen.html (im Browser öffnen)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const St = require('./eis-steppe.cjs');
const Tr = require('./teratorn.cjs');
const g = (x, y) => [(x - y) * 32, (x + y) * 16];
const K = 0.95 * Tr.SIZE.v, PW = 1100, PH = 640, Z = 1.15, cx = g(19, 19);
const food = `<ellipse cx="0" cy="2" rx="16" ry="4" fill="#2C3A44" opacity="0.14"/><path d="M-14 0 L12 -3" stroke="#F2ECDC" stroke-width="4" stroke-linecap="round"/><circle cx="-15" cy="-1" r="3" fill="#F2ECDC"/><circle cx="-14" cy="2" r="2.6" fill="#F2ECDC"/><circle cx="13" cy="-4" r="3" fill="#F2ECDC"/><path d="M-6 -1 Q0 -8 6 -3 L4 0 Z" fill="#B0504A"/>`;
const s = St.scene('A');
const [fx, fy] = g(17.3, 22.3);
const bg = s.body + `<g transform="translate(${fx} ${fy})">${food}</g><g transform="translate(${fx + 26} ${fy + 4}) scale(0.95)">${Tr.eat(0.15)}</g>`;
// Bilder: gleiten (24) und Flügelschlag (12), Blick nach links; Schatten-Umriss einmal (Draufsicht, Kopf nach oben)
const glide = Array.from({ length: 24 }, (_, i) => `<g transform="scale(0.95)">${Tr.glide(i / 24)}</g>`);
const flap = Array.from({ length: 12 }, (_, i) => `<g transform="scale(0.95)">${Tr.fly(i / 12)}</g>`);
const shadow = `<g transform="scale(${K})">${Tr.soar({ shadowOnly: true, shadowDy: 0 })}</g>`;
const [ox, oy] = g(19.5, 19.5);
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Teratorn kreist</title>
<style>body{margin:0;background:#26323B;font-family:Arial;color:#F7EEDC}p{margin:8px 12px}</style></head><body>
<p>Teratorn kreist (seitlich, klappt an den Wendepunkten um). 12 Bilder/s wie im Spiel.</p>
<svg width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}"><defs>${DEFS}${s.defs}</defs><rect width="${PW}" height="${PH}" fill="${s.bg}"/>
<g transform="translate(${PW / 2} ${PH / 2 - 10}) scale(${Z}) translate(${-cx[0]} ${-cx[1] - 30})">${bg}
<g id="sh"></g><g id="bird"></g></g></svg>
<script>
const G=${JSON.stringify(glide)},F=${JSON.stringify(flap)},SH=${JSON.stringify(shadow)};
const OX=${ox},OY=${oy},RX=230,RY=80,H=100,T=12*11;   // Oval in Bildpunkten (flach wie der Boden), Höhe, Runde = 11 s
const sh=document.getElementById('sh'),bird=document.getElementById('bird');let t=0;
setInterval(()=>{t++;const a=t/T*Math.PI*2,x=OX+RX*Math.cos(a),y=OY+RY*Math.sin(a);
  const vx=-RX*Math.sin(a),vy=RY*Math.cos(a)*2;            // Bodenrichtung (Iso entzerrt)
  const left=vx<0, ph=(t/T)%1, flapping=(ph>0.1&&ph<0.2)||(ph>0.6&&ph<0.7);
  const img=flapping?F[t%12]:G[t%24];
  const rot=Math.atan2(vy,vx)*180/Math.PI+90;
  sh.innerHTML='<g transform="translate('+x+' '+y+') scale(1 0.5) rotate('+rot+')">'+SH+'</g>';
  bird.innerHTML='<g transform="translate('+x+' '+(y-H)+') scale('+(left?1:-1)+' 1)">'+img+'</g>';
},1000/12);
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'teratorn-kreisen.html'), html);
console.log(path.join(__dirname, 'teratorn-kreisen.html'));
