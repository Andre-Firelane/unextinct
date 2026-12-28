// Robo-Faultier „Siesta“, Begleiter für den Schleich-Stil (plan.md 4.9, Entwurf A, Bilder stil-tests/robo-sloth.cjs). Q baut
// es in der Werkstatt, gewählt wird es vor dem Aufbruch. Gleiche Schnittstelle wie der Papagei (src/robo.js).
// - Hängt immer auf Ivys Rücken und wippt, verlässt ihn nie (Andre, 28. Dezember 2026).
// - F / Knopf: gähnt, eine Schallwelle läuft über die Lichtung. Jedes wilde Tier, das sie erreicht, ist wieder ruhig: Ring leer,
//   nicht mehr aufgeregt, Flucht und Alarm vorbei, „bemerkt“ und „aufgeschreckt“ zurückgesetzt (sanfter und unbemerkter Fang
//   gerettet). Es gähnt mit und achtet kurz nicht auf Ivy (YAWN_T), sonst wäre sie im selben Moment wieder bemerkt.
// - Danach Cooldown.
import { bonus } from './supply.js';
import { yawnFx } from './sound.js';

const CHARGE_T = 60;                // Cooldown in Sekunden (geschätzt)
const YAWN_T = 2;                   // so lange achten die Tiere danach nicht auf Ivy
const WAVE_V = 1100, WAVE_MIN = 900;   // Schallwelle am Boden: Tempo, mindestens so weit (Welt-Pixel)
const rnd = ([a, b]) => a + Math.random() * (b - a);
const isoD = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);
// Boost aus der Versorgungskapsel: Anteil der Papagei-Ladezeit (30 s)
export const slothCharge = (v) => Math.round(CHARGE_T * v.charge / 30);
const chargeT = () => { const v = bonus('robo'); return v ? slothCharge(v) : CHARGE_T; };

export class Sloth {
  constructor(scene, CS, FPS) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    this.kind = 'sloth'; this.state = 'sloth'; this.goal = null; this.unlocked = true; this.always = false;
    this.img = scene.sprite('sloth-idle', 0, 0, 0).setScale(CS / scene.RES);
    this.waveG = scene.add.graphics().setDepth(-9.3e4);   // über dem Boden, unter den Figuren
    this.frame = 0; this.pulsing = false; this.charge = 1; this.wave = null;
  }

  use() {
    if (this.charge < 1 || this.pulsing) return false;
    const s = this.s, g = s.girl;
    this.charge = 0; this.pulsing = true; this.frame = 0; this.goal = 'round';   // Knopf „beschäftigt“
    const wild = s.animals.filter((a) => a.state === 'wild' && !a.leaves);
    this.wave = { x: g.x, y: g.y, r: 0, max: Math.max(WAVE_MIN, ...wild.map((a) => isoD(a, g) + 200)), done: new Set() };
    yawnFx();
    return true;
  }
  caught() {}
  targets() { return []; }

  update(dt) {
    const s = this.s, W = this.wave;
    if (!this.pulsing && this.charge < 1) this.charge = Math.min(1, this.charge + dt / chargeT());
    this.frame += dt * this.FPS;
    if (this.pulsing && this.frame >= s.S['sloth-pulse'].N) { this.pulsing = false; this.goal = null; this.frame = 0; }
    if (W) {
      W.r += WAVE_V * dt;
      for (const a of s.animals) if (a.state === 'wild' && !a.leaves && !W.done.has(a) && isoD(a, W) < W.r) this.soothe(a, W.done);
      if (W.r > W.max + 300) this.wave = null;
    }
  }
  // eine Mammutherde beruhigt sich als Ganzes (gemeinsamer Ring), sonst steckte der Rest sie gleich wieder an
  soothe(a, done) {
    const s = this.s, h = a.herdRef;
    if (!h) { done.add(a); settle(s, a); return; }
    if (h.mode === 'circle') s.herds.relax(h);
    h.sus = 0; h.alerted = false;
    for (const b of h.members) { done.add(b); if (b.state === 'wild') settle(s, b); }
  }

  draw(offY) {
    const s = this.s, g = s.girl, m = s.S[`girl-${g.anim}`], i = ((Math.floor(g.frame) % m.N) + m.N) % m.N;
    const p = (m.shoulders && m.shoulders[i]) || [-12, -64];
    s.show(this.img, `sloth-${this.pulsing ? 'pulse' : 'idle'}${g.anim.endsWith('Back') ? 'Back' : ''}`, this.frame, g.mirror);
    s.at(this.img, g.x + (g.mirror ? -p[0] : p[0]) * this.CS, g.y + p[1] * this.CS + offY);
    this.img.setDepth(s.depthOf(g) + 0.02);
    const G = this.waveG.clear(), W = this.wave;
    if (W) for (let k = 0; k < 3; k++) {
      const r = W.r - k * 90, al = Math.min(1, 1.3 * (1 - r / (W.max + 200))) * (1 - k * 0.28);
      if (r > 20 && al > 0) G.lineStyle(9 - k * 2, 0x8FD3CC, al * 0.8).strokeEllipse(W.x, W.y, r * 2, r, 72);
    }
  }
  destroy() { this.img.destroy(); this.waveG.destroy(); }
}

// Ein Tier wieder ganz ruhig machen
function settle(s, a) {
  const L = s.lab, neu = !!(a.lab && L), was = a.mode;
  a.spooked = a.noticed = a.spookShown = a.plopSpook = a.plopSus = a.seenNow = false;
  a.alertT = a.markT = a.scaredT = a.heardT = a.seesT = a.turnT = a.spreadT = 0;
  if (a.alarmLeft > 0) a.alarmLeft = 0;
  if (!neu) return;                                  // altes Fangsystem (Australien, Ente): nur die Folgen des Schrecks
  a.sus = 0; a.spooks = 0; a.agT = 0; a.lab = a.labCalm; a.yawnT = YAWN_T;
  if (s.seq && s.seq.a === a) return;                // wird gerade aufgenommen: Haltung nicht ändern
  const to = (m, T) => { a.goal = null; L.setMode(a, m, T); };
  const rest = () => to('busy', rnd(a.lab.busy));
  const here = () => { a.home = { x: a.x, y: a.y }; };
  switch (a.sp) {
    case 'dodo': if (['freeze', 'flee', 'step', 'watch'].includes(was)) { here(); rest(); } break;
    case 'tortoise': if (['freeze', 'shell', 'step', 'watch'].includes(was)) rest(); break;
    case 'rail':
      if (was === 'sprint' && a.goal && !(s.tallAt && s.tallAt(a.x, a.y))) { a.home = { ...a.goal }; a.relocating = true; L.setMode(a, 'move'); }   // im Offenen: trippelt in Ruhe ins Gras
      else if (['freeze', 'sprint', 'hidden', 'step', 'watch'].includes(was)) { here(); rest(); }
      break;
    case 'skink':
      a.hideFor = 0;
      if (was === 'flee') L.setMode(a, 'out'); else if (was === 'freeze' || was === 'watch') rest();
      break;
    case 'lemur':
      a.shy = false; a.shyT = 0;
      if (was === 'flee') L.setMode(a, 'home'); else if (was === 'watch') rest(); else if (was === 'freeze') { if (a.seat && Math.hypot(a.x - a.seat.x, a.y - a.seat.y) < 6) rest(); else L.setMode(a, 'home'); }
      break;
    case 'hippo':
      if (was === 'flee') L.setMode(a, 'home'); else if (was === 'freeze' || was === 'watch') { a.grazeT = 0; rest(); }
      break;
    case 'mammoth': a.runBack = false; break;        // Kreis: soothe() über die Herde
    case 'deer': if (['freeze', 'flee', 'alarm', 'look'].includes(was)) { here(); a.fastTurn = false; to('stand', 3); a.quietT = 3; } break;
    case 'rhino':
      a.charges = 0; a.irritated = false;
      if (['freeze', 'scrape', 'charge', 'brake', 'snort'].includes(was)) { a.target = null; to('stand', 3); }
      break;
    case 'smilodon': if (['freeze', 'hiss', 'flee'].includes(was)) s.cats.sulk(a); break;   // trottet zu ihrem Felsen und döst
    case 'auk': if (['freeze', 'cornered'].includes(was) || (was === 'toEdge' && !a.lured)) { a.faceAng = undefined; to('stand', 2); } break;
    case 'teratorn': if (was === 'freeze') to('look', 1); break;
    case 'duck': if (was === 'freeze') to('swim', 3); break;   // schon in der Luft: kommt von selbst zurück
    case 'pika': if (['freeze', 'whistle', 'flee', 'cornered'].includes(was)) { a.lift = 0; to('look', 0); } break;
  }
  if (L.calm(a) && a.callT === undefined && a.sp !== 'mammoth') { a.callT = 0; a.yawn = true; }   // gähnt mit (Ruf-Bewegung ohne Ton)
}
