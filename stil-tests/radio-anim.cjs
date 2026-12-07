// Funkfenster als Animation: hereinrutschen, Text tippt sich, Prof. Noah "spricht" (Schnauzer wippt, Brauen tanzen),
// danach blinzelt er. Schreibt radio-frames/f-XXX.html (je ein Bild).
const fs = require('fs'), path = require('path');
const { portrait, C } = require('./prof.cjs');

const L1 = 'Splendid, Ivy! You rescued a dodo!';
const L2 = 'Dodos are the friendliest birds that ever waddled.';
const N = 92;
const IN = 10, T1 = [12, 38], T2 = [40, 66];
const easeOutBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

function frame(k) {
  // Hereinrutschen mit Nachwippen
  const t = Math.min(1, k / IN);
  const y = -180 + (26 + 180) * easeOutBack(t);
  const wob = k < IN + 14 ? 2.4 * Math.sin(k * 0.9) * Math.max(0, 1 - k / (IN + 14)) : 0;
  // Tippen
  const n1 = Math.max(0, Math.min(L1.length, Math.round((k - T1[0]) / (T1[1] - T1[0]) * L1.length)));
  const n2 = Math.max(0, Math.min(L2.length, Math.round((k - T2[0]) / (T2[1] - T2[0]) * L2.length)));
  const typing = (k >= T1[0] && k < T1[1]) || (k >= T2[0] && k < T2[1]);
  const cur = k < T2[0] ? L1[Math.max(0, n1 - 1)] : L2[Math.max(0, n2 - 1)];
  const open = typing && /[a-z]/i.test(cur || '');
  // Sprechen: Schnauzer wippt pro Silbe, Brauen tanzen, Kopf nickt leicht
  const must = open ? 1.2 + 1.1 * Math.abs(Math.sin(k * 1.7)) : 0;
  const mustRot = typing ? 2.2 * Math.sin(k * 0.95) : 0;
  const brow = typing ? 1.2 + 1.3 * Math.max(0, Math.sin(k * 0.6)) : 0.6;
  const tilt = typing ? 2.2 * Math.sin(k * 0.33) : 1.2 * Math.sin(k * 0.12);
  const blink = k === 74 || k === 75;
  const waveOp = typing ? (Math.sin(k * 0.8) > 0 ? 1 : 0.35) : 0.55;
  const showNext = k > T2[1] + 2 && Math.floor(k / 6) % 2 === 0;
  const vis = (txt, n) => `${txt.slice(0, n)}<span style="visibility:hidden">${txt.slice(n)}</span>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#3A968F;font-family:'Bahnschrift','Segoe UI',sans-serif}
  .scene{position:absolute;inset:0;background:url('../scene.png') 0 0/1280px 720px}
  .radio{position:absolute;left:50%;top:${y.toFixed(1)}px;width:620px;height:128px;transform:translateX(-50%) rotate(${wob.toFixed(2)}deg)}
  .shadow{position:absolute;left:14px;top:12px;right:-10px;bottom:-12px;background:${C.tealD};transform:rotate(1.3deg)}
  .box{position:absolute;inset:0;background:#FBF3E4;transform:rotate(-1.1deg)}
  .face{position:absolute;left:-26px;top:-14px;width:124px;height:124px;transform:rotate(2.6deg)}
  .face .s{position:absolute;inset:0;background:${C.ink};transform:translate(7px,7px) rotate(-3deg)}
  .face .f{position:absolute;inset:0;background:${C.bg};overflow:hidden}
  .face svg{position:absolute;left:0;top:0;width:124px;height:124px}
  .tag .pf{font-size:17px;letter-spacing:1px;font-weight:600}
  .tag{position:absolute;left:84px;top:-18px;background:${C.coral};color:#FFF7EA;font-weight:700;font-size:22px;letter-spacing:2px;padding:3px 12px 4px;transform:rotate(-4deg)}
  .text{position:absolute;left:122px;right:46px;top:24px;color:${C.ink};transform:rotate(-1.1deg)}
  .l1{font-size:25px;font-weight:700;line-height:1.15}
  .l2{font-size:20px;line-height:1.25;margin-top:6px;opacity:.85}
  .waves{position:absolute;right:16px;top:14px;width:34px;height:34px;transform:rotate(-1.1deg)}
  .next{position:absolute;right:22px;bottom:14px;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-top:12px solid ${C.coral};transform:rotate(-1.1deg);opacity:${showNext ? 1 : 0.25}}
</style></head><body>
<div class="scene"></div>
<div class="radio">
  <div class="shadow"></div>
  <div class="box"></div>
  <div class="text"><div class="l1">${vis(L1, n1)}</div><div class="l2">${vis(L2, n2)}</div></div>
  <svg class="waves" viewBox="0 0 34 34">
    <circle cx="8" cy="26" r="3.2" fill="${C.tealD}"/>
    <path d="M8 16 A10 10 0 0 1 18 26" fill="none" stroke="${C.tealD}" stroke-width="3" stroke-linecap="round" opacity="${typing ? 1 : 0.7}"/>
    <path d="M8 7 A19 19 0 0 1 27 26" fill="none" stroke="${C.tealD}" stroke-width="3" stroke-linecap="round" opacity="${waveOp}"/>
  </svg>
  <div class="next"></div>
  <div class="face"><div class="s"></div><div class="f"><svg viewBox="0 0 100 100">${portrait({ must, mustRot, brow, tilt, blink })}</svg></div></div>
  <div class="tag"><span class="pf">Prof.</span> Noah</div>
</div>
</body></html>`;
}

const dir = path.join(__dirname, 'radio-frames');
fs.mkdirSync(dir, { recursive: true });
for (let k = 0; k < N; k++) fs.writeFileSync(path.join(dir, `f-${String(k).padStart(3, '0')}.html`), frame(k));
console.log('frames', N);
