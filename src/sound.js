// Töne: Geräusche aus tools/prepare-sounds.cjs (public/sounds/, Liste in sounds.json), abgespielt über Phasers
// Sound-Manager. Namen mit Endung _1, _2 … sind Abwandlungen desselben Geräuschs: sfx('step_grass') nimmt eine davon
// (nie zweimal dieselbe hintereinander). Kurze Töne lädt jede Szene in preload, die großen Dauerschleifen danach im
// Hintergrund (bis dahin bleibt es still). Lautstärken stehen hier an einer Stelle.

import { isWinter } from './collection.js';

export const VOL = {
  step: 0.24, ui: 0.5, pop: 0.45, radio: 0.28, dodo: 0.55, lift: 0.35, ark: 0.5,
  tortoise: 0.5, rail: 0.85, auk: 0.5, duck: 0.55, pika: 0.5, rhino: 0.55, deer: 0.5, splash: 0.45, line: 0.4, door: 0.4, success: 0.45, bat: 0.85, ebird: 0.6, lemur: 0.2, parrot: 0.4, hippo: 0.55, mammoth: 0.6, teratorn: 0.5, dingo: 0.3,
  dig: 0.45, ping: 0.35, warp: 0.45,
  amb_birds: 0.22, amb_rain: 0.32, amb_ark: 0.32, amb_wind: 0.26,
  amb_ice: 0.3, amb_night: 0.3, amb_river: 0.22, amb_reef: 0.3, amb_cannon: 0.18,
  music_treetops: 0.13, music_refuge: 0.17, music_iceage: 0.15,
};
// Grundverstimmung je Ton in Cent (Lemur: tiefer, Andre: zu hoch)
export const PITCH = { lemur: -400 };
// Ruf je Tierart (der Skink zischt wie die Schildkröte, nur höher: CALL_DETUNE)
export const ANIMAL_SOUND = { thunderbird: 'ebird', parakeet: 'parrot', dodo: 'dodo', tortoise: 'tortoise', skink: 'tortoise', rail: 'rail', flyingfox: 'bat', lemur: 'lemur', hippo: 'hippo', parrot: 'parrot', elephantbird: 'ebird', mammoth: 'mammoth', rhino: 'rhino', auk: 'auk', duck: 'duck', pika: 'pika', deer: 'deer', smilodon: 'rhino', teratorn: 'teratorn', kangaroo: 'deer', quinkana: 'hippo_2', megalania: 'hippo_2', thylacine: 'deer', echidna: 'pika', bear: 'hippo_2', bearcub: 'pika', meiolania: 'tortoise' };   // Katze: vorerst das Schnauben des Nashorns, höher
// Ruf höher oder tiefer (Cent) je Art, wenn sie den Ton einer anderen Art leiht
export const CALL_DETUNE = { thunderbird: -700, skink: 400, smilodon: 700, bear: -500, bearcub: -150, kangaroo: -600, quinkana: 200, megalania: 600, meiolania: -400, thylacine: 300, echidna: -700, parakeet: 900 };   // Ameisenigel: tiefes Schnaufen (Pfiff des Pfeifhasen, viel tiefer)   // Beutelwolf: heiseres Husten-Bellen (Ruf des Hirschs, höher)   // Riesenwaran: Zischen (Brummen des Flusspferds, deutlich höher)   // Landkrokodil: Brummen des Flusspferds, etwas höher   // Känguru: tiefes Grunzen (Ruf des Hirschs, tiefer)   // Höhlenbärin: Brummen des Flusspferds, tiefer; ihr Junges: hohes Fiepen
const BIG = /^(amb_|ark|lift|music_)/;     // erst nach dem Start nachladen

let names = [];
export async function loadSoundList() {
  try { names = await (await fetch('sounds/sounds.json')).json(); } catch { names = []; }
}

const game = () => window.__game;
const variants = {};
function pickName(key) {
  if (names.includes(key)) return key;
  const list = variants[key] || (variants[key] = names.filter((n) => n.startsWith(`${key}_`) && /^\d+$/.test(n.slice(key.length + 1))));
  if (!list.length) return null;
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && list[i] === list.last) i = (i + 1) % list.length;
  list.last = list[i];
  return list[i];
}
const ready = (n) => n && game()?.cache.audio.exists(n);

// in preload einer Szene: alle kurzen Töne
export function preloadSounds(scene) {
  for (const n of names) if (!BIG.test(n) && !scene.cache.audio.exists(n)) scene.load.audio(n, `sounds/${n}.mp3`);
}
// nach create: die großen Töne im Hintergrund, dann done()
// Einmal für das ganze Spiel und unabhängig von den Szenen (ein Szenenwechsel bricht nichts ab): eins nach dem anderen
// holen und entpacken, erst die Geräusche, danach die große Musikdatei, damit Vögel, Wind und Brummen nicht auf sie warten.
// (Über den Phaser-Lader blieb das Entpacken in Zuflucht und Arche hängen.)
let big = null;
function loadAllBig() {
  if (big) return big;
  const g = game();
  const one = async (n) => {
    if (g.cache.audio.exists(n)) return;
    const data = await (await fetch(`sounds/${n}.mp3`)).arrayBuffer();
    const buf = await new Promise((ok, fail) => g.sound.context.decodeAudioData(data, ok, fail));
    g.cache.audio.add(n, buf);
  };
  const seq = async (list) => { for (const n of list) await one(n).catch((e) => console.warn('Ton', n, e)); };
  const all = names.filter((n) => BIG.test(n));
  const amb = seq(all.filter((n) => !n.startsWith('music_')));
  // die Musik wird nicht entpackt, sondern gestreamt (setMusic): entpackt lag sie mit 75 MB im Speicher, das brachte mit den
  // Bildern der Abflug-Plattform das Tablet zum Einfrieren (9. Dezember 2026)
  big = { amb, music: amb };
  return big;
}
export function loadBigSounds(scene, done) {
  if (!game().sound.context) return;                  // ohne Web Audio keine großen Töne
  const gen = scene.sndGen = (scene.sndGen || 0) + 1;   // Szene inzwischen neu gestartet (Tür): alten Aufruf vergessen
  const L = loadAllBig();
  L.amb.then(() => { if (scene.sndGen === gen && (scene.sys.isActive() || scene.sys.isPaused())) done?.(); });
  const m = musicFor(scene);
  if (m) L.music.then(() => setMusic(m));
}

// ein kurzes Geräusch; vol: Faktor auf die Grundlautstärke der Gruppe (VOL), detune in Cent
export function sfx(key, { vol = 1, detune = 0, group } = {}) {
  const n = pickName(key);
  if (!ready(n)) return;
  const base = VOL[group || key] ?? VOL[key.split('_')[0]] ?? 0.5;
  game().sound.play(n, { volume: base * vol, detune: detune + (PITCH[group || key] ?? PITCH[key.split('_')[0]] ?? 0) });
}

// Schritt: etwas Zufall in Lautstärke und Tonhöhe, damit es nicht maschinell klingt
// Schritte je Boden etwas anders laut (Gänge im Berg: Andre fand sie zu laut)
const STEP_VOL = { hall: 0.55 };
export function step(ground, vol = 1) {
  vol *= STEP_VOL[ground] ?? 1;
  sfx(`step_${ground}`, { group: 'step', vol: vol * (0.8 + Math.random() * 0.4), detune: (Math.random() * 2 - 1) * 120 });
}

// Schritt einer anderen Figur (NPC): leiser als Ivy und leiser, je weiter weg von der Bildmitte
export function stepAt(scene, ground, p, vol = 0.45, range = 420) {
  const v = scene.cameras.main.worldView;
  const k = Math.max(0, 1 - Math.hypot(p.x - v.centerX, (p.y - v.centerY) * 1.4) / range);
  if (k > 0.05) step(ground, vol * k);
}

// Oberfläche: tap, open, pick, go, back
export const ui = (k) => sfx(`ui_${k}`, { group: 'ui' });

// Dauerschleife mit sanftem Ein- und Ausblenden. loop.to(v, sec) blendet auf v (0 = still, hält dann an).
export class Loop {
  constructor(key) { this.key = key; this.snd = null; this.v = 0; this.goal = 0; this.rate = 1; }
  to(v, sec = 1) {
    this.goal = v * (VOL[this.key] ?? 0.5);
    this.rate = Math.abs(this.goal - this.v) / Math.max(0.05, sec);
    if (this.goal > 0 && !this.snd && ready(this.key)) {
      this.snd = game().sound.add(this.key, { loop: true, volume: 0 });
      this.snd.play();
    }
  }
  update(dt) {
    if (!this.snd) { if (this.goal > 0 && ready(this.key)) this.to(this.goal / (VOL[this.key] ?? 0.5), 1); return; }
    const d = this.goal - this.v;
    this.v += Math.sign(d) * Math.min(Math.abs(d), this.rate * dt);
    this.snd.setVolume(this.v);
    if (this.v <= 0 && this.goal <= 0) { this.snd.stop(); this.snd.destroy(); this.snd = null; }
  }
  stop() { if (this.snd) { this.snd.stop(); this.snd.destroy(); this.snd = null; } this.v = this.goal = 0; }
}

// Klicks der Oberfläche an einer Stelle (statt in jeder Tafel): Knöpfe nach ihrer Art, Tasten nur bei offener Tafel,
// und ein Ton, wenn eine Tafel aufgeht.
const PANEL = '.route, .supply, .done';
function kindOf(el) {
  const c = el.classList;
  if (c.contains('back') || c.contains('no') || c.contains('cancel') || c.contains('leave')) return 'back';
  if (c.contains('go') || c.contains('yes') || c.contains('nmok')) return 'go';
  if (c.contains('rcard') || c.contains('card') || el.dataset.pick !== undefined) return 'pick';
  if (c.contains('reroll')) return 'open';
  return 'tap';
}
export function initUiSounds() {
  const root = document.getElementById('ui');
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('button, .companion, .skill');
    if (!el || el.disabled) return;
    ui(kindOf(el));
  }, true);
  window.addEventListener('keydown', (e) => {
    if (e.repeat || !root.querySelector(PANEL) || e.target.tagName === 'INPUT') return;
    const has = (sel) => root.querySelector(sel);
    if (e.code === 'Escape' && has('.back, .no')) ui('back');
    else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && has('.go:not([disabled]), .yes')) ui('go');
    else if (/^(Digit|Numpad)[123]$/.test(e.code) && has('.rcard, .supply .card, [data-pick]')) ui('pick');
    else if (e.code === 'KeyR' && has('.reroll:not([disabled])')) ui('open');
  }, true);
  new MutationObserver((list) => {
    for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches(PANEL)) { ui('open'); return; }
  }).observe(root, { childList: true });
}

// Ruf eines Tiers in der Welt: leiser, je weiter es von der Bildmitte weg ist, und etwas links/rechts (range: Welt-Pixel,
// ab da still)
const lastAt = {};
// gap: so viele ms nach dem letzten Ruf dieser Art still; len: so lange (ms) dauert dieser Ruf, bis dahin kommt kein anderer
// derselben Art (Mammut: lange Trompetenstöße mehrerer Tiere nie übereinander). Art = Name ohne _1, _2 …
const busyUntil = {};
// detune: in Cent dazu (Wollnashorn: das Flusspferd tiefer, solange es keinen eigenen Ton hat)
export function callAt(scene, key, p, { range = 520, vol = 1, gap = 300, len = 0, detune = 0 } = {}) {
  const now = performance.now(), grp = key.replace(/_\d+$/, '');
  if (now - (lastAt[grp] || 0) < gap || now < (busyUntil[grp] || 0)) return;   // ein ganzer Schwarm erschrickt: nicht alle auf einmal
  const v = scene.cameras.main.worldView;
  const dx = p.x - v.centerX, dy = p.y - v.centerY;
  const k = Math.max(0, 1 - Math.hypot(dx, dy * 1.4) / range);
  if (k < 0.05) return;
  const n = pickName(key);
  if (!ready(n)) return;
  lastAt[grp] = now; busyUntil[grp] = now + len;
  game().sound.play(n, { volume: (VOL[grp] ?? 0.5) * vol * k ** 1.5, pan: Math.max(-0.7, Math.min(0.7, dx / range)),
    detune: (PITCH[grp] ?? 0) + detune + (Math.random() * 2 - 1) * 80 });
}

// Hintergrundmusik: je Szene ein Stück (musicFor), läuft über Szenenwechsel weiter, solange es dasselbe bleibt; ein
// Wechsel blendet über (das alte aus, das neue ein, kommt es wieder, beginnt es von vorn). Zuflucht „Refuge“, Lichtungen
// und Arche „Tree Tops“, Eiszeit-Lichtungen und Arche im Eis-Durchlauf „Iceage“; Zeitsprung und Abflug behalten, was gerade läuft. ?nomusic schaltet sie aus.
const MUSIC_BY_SCENE = { refuge: 'music_refuge', clearing: 'music_treetops', ark: 'music_treetops' };
const musicFor = (scene) => {
  const key = scene.sys.settings.key;
  if ((scene.isl?.edge && scene.isl.biome !== 'australia') || (key === 'ark' && isWinter())) return 'music_iceage';   // Eiszeit-Karten (Rand statt Meer) und die Arche auf dem Eis-Durchlauf: „Iceage“
  return MUSIC_BY_SCENE[key] || null;
};
const tracks = {};          // Name → { el, gain, v }
let wantMusic = null, musicLoop = false, heard = false;   // heard: schon einmal ganz eingeblendet
const playEl = (el) => { const p = el.play(); if (p && p.catch) p.catch(() => {}); };
function setMusic(name) {
  const g = game(), ctx = g && g.sound.context;
  if (!name || !ctx || !names.includes(name) || new URLSearchParams(location.search).has('nomusic')) return;
  wantMusic = name;
  if (!tracks[name]) {
    // gestreamt über ein Audio-Element (entpackt lag Tree Tops mit 75 MB im Speicher), aber durch Phasers Lautstärke und
    // Stummschaltung (g.sound.destination)
    const el = new Audio(`sounds/${name}.mp3`);
    el.loop = true; el.preload = 'auto';
    const gain = ctx.createGain();
    gain.gain.value = 0;
    ctx.createMediaElementSource(el).connect(gain);
    gain.connect(g.sound.destination);
    tracks[name] = { el, gain, v: 0 };
  }
  if (!document.hidden) playEl(tracks[name].el);
  if (musicLoop) return;
  musicLoop = true;
  // im Hintergrund (App gewechselt) anhalten, danach weiter
  document.addEventListener('visibilitychange', () => {
    const t = tracks[wantMusic];
    for (const k in tracks) if (document.hidden) tracks[k].el.pause();
    if (!document.hidden && t) playEl(t.el);
  });
  let last = performance.now();
  g.events.on('step', () => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    const fading = Object.values(tracks).some((t) => t !== tracks[wantMusic] && t.v > 0);
    for (const k in tracks) {
      const t = tracks[k], goal = VOL[k] ?? 0.5;
      if (k === wantMusic) {
        // erst einblenden, wenn das alte Stück fast weg ist (6 s beim allerersten Mal, sonst 3 s)
        if (t.v < goal && !fading) { t.v = Math.min(goal, t.v + goal * dt / (heard ? 3 : 6)); t.gain.gain.value = t.v; }
        if (t.v >= goal) heard = true;
        if (t.el.paused && !document.hidden && ctx.state === 'running') playEl(t.el);   // erst nach der ersten Berührung erlaubt
      } else if (t.v > 0) {
        t.v = Math.max(0, t.v - goal * dt / 2.5); t.gain.gain.value = t.v;           // in 2,5 s ausblenden
        if (t.v === 0) { t.el.pause(); t.el.currentTime = 0; }
      } else if (!t.el.paused) { t.el.pause(); t.el.currentTime = 0; }
    }
  });
}

// ---------- Verzerrte Rufe (Andre 11.12.2026: keine Papageienstimmen zu finden) ----------
// Derselbe Tierruf, nur über Web Audio verbogen, ohne eigene Dateien:
//   'radio'  aus Ivys Rekorder: kleiner Lautsprecher (Band 380–3000 Hz), leicht übersteuert, dazu Knistern
//   'parrot' ein Papagei plappert nach: höher, grob gerastert (Bitcrush), erst ein Stück angestottert, dann ganz
//   'robo'   der Robo-Papagei: wie parrot, dazu Ringmodulation (blechern)
// at: { scene, p } = leiser mit Abstand zur Bildmitte (wie callAt); delay in Sekunden
const FX = {
  radio: { cents: 0, hp: 380, lp: 3000, vol: 0.75, crackle: 0.6 },
  parrot: { cents: 380, hp: 520, lp: 5200, vol: 0.85, crush: 10, stutter: 0.16, max: 1.8 },
  robo: { cents: 520, hp: 450, lp: 4200, vol: 0.8, crush: 7, stutter: 0.14, max: 1.6, ring: 85 },
};
const curves = {};
function curve(kind, n) {
  const id = kind + n;
  if (curves[id]) return curves[id];
  const c = new Float32Array(1024);
  for (let i = 0; i < c.length; i++) {
    const x = i / (c.length - 1) * 2 - 1;
    c[i] = kind === 'clip' ? Math.tanh(n * x) / Math.tanh(n) : Math.round(x * n) / n;   // weich übersteuert oder in n Stufen
  }
  return (curves[id] = c);
}
// Gähnen des Robo-Faultiers (Siesta): weicher Ton, der erst etwas steigt und dann lang abfällt (ohne eigene Datei)
export function yawnFx() {
  const g = game(), ctx = g?.sound?.context;
  if (!ctx || !g.sound.destination) return;
  const t0 = ctx.currentTime, o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), v = ctx.createGain();
  o.type = 'triangle'; lp.type = 'lowpass'; lp.frequency.value = 1100;
  o.frequency.setValueAtTime(300, t0); o.frequency.linearRampToValueAtTime(430, t0 + 0.3); o.frequency.exponentialRampToValueAtTime(140, t0 + 1.35);
  v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(0.22, t0 + 0.2); v.gain.linearRampToValueAtTime(0, t0 + 1.4);
  o.connect(lp); lp.connect(v); v.connect(g.sound.destination);
  o.start(t0); o.stop(t0 + 1.45);
}
// Mini-Fallschirm am Futter der Robo-Elster: ganz leises, dumpfes Stoffgeräusch beim Aufgehen (ohne eigene Datei)
export function chuteFx() {
  const g = game(), ctx = g?.sound?.context;
  if (!ctx || !g.sound.destination) return;
  const t0 = ctx.currentTime, n = Math.round(ctx.sampleRate * 0.22), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const o = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), v = ctx.createGain();
  o.buffer = buf; lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t0); lp.frequency.exponentialRampToValueAtTime(260, t0 + 0.2);
  v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(0.13, t0 + 0.03); v.gain.linearRampToValueAtTime(0, t0 + 0.21);
  o.connect(lp); lp.connect(v); v.connect(g.sound.destination); o.start(t0);
}
// Hover-Hörnchen: Zischen beim Verwandeln (up) und beim Absteigen, ohne eigene Dateien
export function boardFx(up) {
  const g = game(), ctx = g?.sound?.context;
  if (!ctx || !g.sound.destination) return;
  const t0 = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createGain(), T = up ? 0.95 : 0.5;
  o.type = 'triangle';
  o.frequency.setValueAtTime(up ? 170 : 520, t0); o.frequency.exponentialRampToValueAtTime(up ? 640 : 170, t0 + T);
  v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(0.12, t0 + T * 0.4); v.gain.linearRampToValueAtTime(0, t0 + T);
  o.connect(v); v.connect(g.sound.destination); o.start(t0); o.stop(t0 + T + 0.05);
}
// leises Summen während der Fahrt; gibt die Funktion zum Beenden zurück (spätestens nach 60 s von selbst aus)
export function hoverHum() {
  const g = game(), ctx = g?.sound?.context;
  if (!ctx || !g.sound.destination) return () => {};
  const t0 = ctx.currentTime, v = ctx.createGain(), os = [110, 166].map((hz) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz; o.connect(v); o.start(t0); o.stop(t0 + 60); return o; });
  v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(0.09, t0 + 0.25); v.connect(g.sound.destination);
  return () => { const t = ctx.currentTime; v.gain.cancelScheduledValues(t); v.gain.setValueAtTime(v.gain.value, t); v.gain.linearRampToValueAtTime(0, t + 0.25); for (const o of os) try { o.stop(t + 0.3); } catch { /* schon aus */ } };
}
let noise = null;
function crackleBuf(ctx) {
  if (noise) return noise;
  const len = ctx.sampleRate * 1.5, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.12 + (Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.9 : 0);   // Rauschen und Knackser
  return (noise = b);
}
export function voiceFx(sp, mode, { vol = 1, delay = 0, at = null } = {}) {
  const g = game(), ctx = g?.sound?.context, P = FX[mode], key = ANIMAL_SOUND[sp];
  if (!ctx || !P || !key || !g.sound.destination) return;
  let k = 1;
  if (at) {
    const v = at.scene.cameras.main.worldView, dx = at.p.x - v.centerX, dy = at.p.y - v.centerY;
    k = Math.max(0, 1 - Math.hypot(dx, dy * 1.4) / 520) ** 1.5;
    if (k < 0.03) return;
  }
  const n = pickName(key);
  if (!ready(n)) return;
  const buf = g.cache.audio.get(n);
  if (!(buf instanceof AudioBuffer)) return;
  const t0 = ctx.currentTime + delay;
  const rate = 2 ** (((PITCH[key] ?? 0) + (CALL_DETUNE[sp] || 0) + P.cents + (Math.random() * 2 - 1) * 60) / 1200);
  const len = Math.min(buf.duration / rate, P.max || 99);
  const out = ctx.createGain(), peak = (VOL[key] ?? 0.5) * vol * P.vol * k;
  out.gain.setValueAtTime(peak, t0);
  out.gain.setValueAtTime(peak, t0 + (P.stutter ? P.stutter + 0.06 : 0) + len - 0.12);
  out.gain.linearRampToValueAtTime(0, t0 + (P.stutter ? P.stutter + 0.06 : 0) + len);
  out.connect(g.sound.destination);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = P.hp;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = P.lp;
  const sh = ctx.createWaveShaper(); sh.curve = P.crush ? curve('crush', P.crush) : curve('clip', 3.5);
  hp.connect(sh); sh.connect(lp);
  let tail = lp;
  if (P.ring) {   // Ringmodulation: blechern
    const rm = ctx.createGain(); rm.gain.value = 0;
    const osc = ctx.createOscillator(); osc.type = 'square'; osc.frequency.value = P.ring;
    osc.connect(rm.gain); lp.connect(rm);
    const dry = ctx.createGain(); dry.gain.value = 0.45; lp.connect(dry); dry.connect(out);
    rm.connect(out);
    osc.start(t0); osc.stop(t0 + len + (P.stutter || 0) + 0.3);
    tail = null;
  }
  if (tail) tail.connect(out);
  const play = (when, offset, dur) => {
    const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
    s.connect(hp); s.start(when, offset, dur * rate);
  };
  if (P.stutter) { play(t0, 0, P.stutter); play(t0 + P.stutter + 0.06, 0, len); }   // „Do- Dodo!“
  else play(t0, 0, len);
  if (P.crackle) {
    const nz = ctx.createBufferSource(); nz.buffer = crackleBuf(ctx); nz.loop = true;
    const ng = ctx.createGain(); ng.gain.value = P.crackle;
    const nb = ctx.createBiquadFilter(); nb.type = 'bandpass'; nb.frequency.value = 1800; nb.Q.value = 0.7;
    nz.connect(nb); nb.connect(ng); ng.connect(out);
    nz.start(t0, Math.random()); nz.stop(t0 + len + 0.05);
  }
}
