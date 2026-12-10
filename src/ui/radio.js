// Funk mit Prof. Noah: Fenster rutscht von oben herein und wippt nach, Text tippt sich, Schnauzer wippt beim Sprechen.
// Das Spiel läuft weiter. Antippen beschleunigt (Text sofort ganz) bzw. schließt. Meldungen kommen nacheinander.
import { sfx } from '../sound.js';
const ui = document.getElementById('ui');
const FACE = 124, COLS = 12;
const queue = [];
let cur = null;
// Aussehen des Funkporträts: im Eis trägt Noah Anorak und Bommelmütze (setzt die Szene beim Betreten)
export const radioLook = { winter: false };

function build() {
  const el = document.createElement('div');
  el.className = radioLook.winter ? 'radio winter' : 'radio';
  el.innerHTML = `<div class="shadow"></div><div class="box"></div>
    <div class="text"><div class="l1"></div><div class="l2"></div></div>
    <svg class="waves" viewBox="0 0 34 34"><circle cx="8" cy="26" r="3.2" fill="#2E7C74"/>
      <path class="w1" d="M8 16 A10 10 0 0 1 18 26" fill="none" stroke="#2E7C74" stroke-width="3" stroke-linecap="round"/>
      <path class="w2" d="M8 7 A19 19 0 0 1 27 26" fill="none" stroke="#2E7C74" stroke-width="3" stroke-linecap="round"/></svg>
    <div class="next"></div>
    <div class="face"><div class="s"></div><div class="f"></div></div>
    <div class="tag"><span class="pf">Prof.</span> Noah</div>`;
  return el;
}
const fit = () => Math.min(1, (window.innerWidth - 36) / 650, window.innerHeight / 520);
const easeOutBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

function setText(div, txt, n) {
  div.innerHTML = '';
  div.append(txt.slice(0, n));
  const h = document.createElement('span'); h.className = 'hid'; h.textContent = txt.slice(n); div.append(h);
}

let curEl = null;
function show(lines, onDone) {
  sfx('radio');                                         // Funkrauschen beim Hereinrutschen
  const el = build();
  curEl = el;
  ui.append(el);
  // eine Zeile geht auch (L2 leer), mehr als zwei kommen in die zweite Zeile
  const L1 = lines[0] || '', L2 = lines.slice(1).join(' ');
  const l1 = el.querySelector('.l1'), l2 = el.querySelector('.l2'), face = el.querySelector('.f');
  const next = el.querySelector('.next'), w2 = el.querySelector('.w2');
  const CPS = 34;                                       // Zeichen pro Sekunde
  const tType = (L1.length + L2.length) / CPS;
  const HOLD = 3.4;
  const st = { t0: performance.now(), skip: 0, out: null };
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const t = (performance.now() - st.t0) / 1000 - 0.35 + st.skip;
    if (t < tType) st.skip += tType - t; else if (!st.out) st.out = performance.now();
  });
  const frame = (i) => { face.style.backgroundPosition = `${-(i % COLS) * FACE}px ${-Math.floor(i / COLS) * FACE}px`; };
  const tick = (now) => {
    const k = fit();
    const t = (now - st.t0) / 1000;
    const tin = Math.min(1, t / 0.4);
    let y = -180 + 206 * easeOutBack(tin);
    const wob = t < 0.95 ? 2.4 * Math.sin(t * 22) * Math.max(0, 1 - t / 0.95) : 0;
    const tt = t - 0.35 + st.skip;                       // Tippen beginnt nach dem Hereinrutschen
    const n = Math.max(0, Math.floor(tt * CPS));
    setText(l1, L1, Math.min(L1.length, n));
    setText(l2, L2, Math.max(0, Math.min(L2.length, n - L1.length)));
    const typing = tt > 0 && n < L1.length + L2.length;
    const c = n < L1.length ? L1[n - 1] : L2[n - L1.length - 1];
    if (typing && /[a-zäöüß]/i.test(c || '')) frame(Math.floor(now / 55) % 24);
    else frame(Math.floor(now / 2600) % 6 === 5 && Math.floor(now / 130) % 20 === 0 ? 48 : 24 + Math.floor(now / 80) % 24);
    w2.style.opacity = typing ? (Math.sin(now / 50) > 0 ? 1 : 0.35) : 0.55;
    next.style.opacity = !typing && tt > 0 && Math.floor(now / 240) % 2 === 0 ? 1 : 0.25;
    if (!st.out && tt > tType + HOLD) st.out = now;
    if (st.out) {
      const o = Math.min(1, (now - st.out) / 320);
      y = 26 - 220 * o * o;
      if (o >= 1) { el.remove(); if (curEl === el) onDone(); return; }
    }
    el.style.transform = `translateX(-50%) translateY(${(y - 26) * k}px) scale(${k}) rotate(${wob.toFixed(2)}deg)`;
    el.style.top = `${26 * k}px`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function pump() {
  while (queue.length && queue[0].valid && !queue[0].valid()) queue.shift();   // überholte Meldungen fallen weg
  if (cur || !queue.length) return;
  const m = queue.shift();
  cur = m;
  show(m.lines, () => { cur = null; m.done?.(); pump(); });
}

// Meldung anhängen; done() läuft, wenn das Fenster wieder weg ist. valid() wird geprüft, wenn sie an der Reihe ist.
export function radio(lines, done, valid) {
  // dieselbe Meldung nicht doppelt (läuft gerade oder wartet schon)
  const same = (m) => m && m.lines.join('|') === lines.join('|');
  if (same(cur) || queue.some(same)) return;
  queue.push({ lines, done, valid });
  pump();
}
export const radioBusy = () => !!cur || queue.length > 0;

// Lichtung zu Ende: laufende und wartende Meldungen weg (sie gehören zur alten Lichtung)
export function clearRadio() {
  queue.length = 0;
  if (curEl) curEl.remove();
  curEl = null; cur = null;
}
