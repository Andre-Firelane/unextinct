// Töne: Geräusche aus tools/prepare-sounds.cjs (public/sounds/, Liste in sounds.json), abgespielt über Phasers
// Sound-Manager. Namen mit Endung _1, _2 … sind Abwandlungen desselben Geräuschs: sfx('step_grass') nimmt eine davon
// (nie zweimal dieselbe hintereinander). Kurze Töne lädt jede Szene in preload, die großen Dauerschleifen danach im
// Hintergrund (bis dahin bleibt es still). Lautstärken stehen hier an einer Stelle.

export const VOL = {
  step: 0.24, ui: 0.5, pop: 0.45, radio: 0.28, dodo: 0.55, lift: 0.35, ark: 0.5,
  tortoise: 0.5, rail: 0.85, bat: 0.85, ebird: 0.6, lemur: 0.2, parrot: 0.4, hippo: 0.55,
  dig: 0.45, ping: 0.35, warp: 0.45,
  amb_birds: 0.22, amb_rain: 0.32, amb_ark: 0.32, amb_wind: 0.26,
  music_treetops: 0.13,
};
// Grundverstimmung je Ton in Cent (Lemur: tiefer, Andre: zu hoch)
export const PITCH = { lemur: -400 };
// Ruf je Tierart (Skink hat keinen)
export const ANIMAL_SOUND = { dodo: 'dodo', tortoise: 'tortoise', rail: 'rail', flyingfox: 'bat', lemur: 'lemur', hippo: 'hippo', parrot: 'parrot', elephantbird: 'ebird' };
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
  // die Musik wird nicht entpackt, sondern gestreamt (startMusic): entpackt lag sie mit 75 MB im Speicher, das brachte mit den
  // Bildern der Abflug-Plattform das Tablet zum Einfrieren (9. Dezember 2026)
  big = { amb, music: amb };
  return big;
}
export function loadBigSounds(scene, done) {
  if (!game().sound.context) return;                  // ohne Web Audio keine großen Töne
  const gen = scene.sndGen = (scene.sndGen || 0) + 1;   // Szene inzwischen neu gestartet (Tür): alten Aufruf vergessen
  const L = loadAllBig();
  L.amb.then(() => { if (scene.sndGen === gen && (scene.sys.isActive() || scene.sys.isPaused())) done?.(); });
  L.music.then(startMusic);
}

// ein kurzes Geräusch; vol: Faktor auf die Grundlautstärke der Gruppe (VOL), detune in Cent
export function sfx(key, { vol = 1, detune = 0, group } = {}) {
  const n = pickName(key);
  if (!ready(n)) return;
  const base = VOL[group || key] ?? VOL[key.split('_')[0]] ?? 0.5;
  game().sound.play(n, { volume: base * vol, detune: detune + (PITCH[group || key] ?? PITCH[key.split('_')[0]] ?? 0) });
}

// Schritt: etwas Zufall in Lautstärke und Tonhöhe, damit es nicht maschinell klingt
export function step(ground, vol = 1) {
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
// und ein Ton, wenn eine Tafel aufgeht. Der Gürtel spielt seine Töne selbst (src/ui/belt.js).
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
    const el = e.target.closest('button, .companion');
    if (!el || el.disabled || el.closest('.belt')) return;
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
export function callAt(scene, key, p, { range = 520, vol = 1 } = {}) {
  const now = performance.now();
  if (now - (lastAt[key] || 0) < 300) return;   // ein ganzer Schwarm erschrickt: nicht alle auf einmal
  const v = scene.cameras.main.worldView;
  const dx = p.x - v.centerX, dy = p.y - v.centerY;
  const k = Math.max(0, 1 - Math.hypot(dx, dy * 1.4) / range);
  if (k < 0.05) return;
  const n = pickName(key);
  if (!ready(n)) return;
  lastAt[key] = now;
  game().sound.play(n, { volume: (VOL[key] ?? 0.5) * vol * k ** 1.5, pan: Math.max(-0.7, Math.min(0.7, dx / range)),
    detune: (PITCH[key] ?? 0) + (Math.random() * 2 - 1) * 80 });
}

// Hintergrundmusik (erster Test: „Tree Tops“): läuft über alle Szenen weiter, startet, sobald sie geladen ist, und
// blendet langsam ein. ?nomusic schaltet sie aus.
const MUSIC = 'music_treetops';
let music = null;
function startMusic() {
  const g = game(), ctx = g && g.sound.context;
  if (music || !ctx || !names.includes(MUSIC) || new URLSearchParams(location.search).has('nomusic')) return;
  // gestreamt über ein Audio-Element, aber durch Phasers Lautstärke und Stummschaltung (g.sound.destination)
  const el = new Audio(`sounds/${MUSIC}.mp3`);
  el.loop = true; el.preload = 'auto';
  const gain = ctx.createGain();
  gain.gain.value = 0;
  ctx.createMediaElementSource(el).connect(gain);
  gain.connect(g.sound.destination);
  const goal = VOL[MUSIC] ?? 0.5;
  music = { el, gain, v: 0 };
  const play = () => { const p = el.play(); if (p && p.catch) p.catch(() => {}); };
  play();
  // im Hintergrund (App gewechselt) anhalten, danach weiter
  document.addEventListener('visibilitychange', () => { if (document.hidden) el.pause(); else play(); });
  let last = performance.now();
  g.events.on('step', () => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (music.v < goal) { music.v = Math.min(goal, music.v + goal * dt / 6); gain.gain.value = music.v; }   // in 6 s einblenden
    if (el.paused && !document.hidden && ctx.state === 'running') play();   // erst nach der ersten Berührung erlaubt
  });
}
