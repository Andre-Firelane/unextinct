// Robo-Papagei, der erste Begleiter (plan.md 4.9). Sitzt meist auf Ivys Schulter und schwirrt ab und zu kurz um sie
// herum; folgt nie frei hinterher und ist nie in der Schlange (mit vielen Tieren wäre das zu unruhig). Taste F / Knopf:
// Rundflug, er steigt hoch über Ivy und für ein paar Sekunden zeigen Pfeile am Bildrand, wo die Tiere sind.
// Danach lädt er sich über das Solarpaneel wieder auf. Er fängt nie ein Tier und erschreckt keins.
// Bilder: stil-tests/robo-parrot.cjs (Variante E4), Sitzplatz je Bild aus dem Bau (art.json: girl-*.shoulders).

import { bonus } from './supply.js';
import { buddyLevel, BUDDY } from './collection.js';
import { sfx, voiceFx } from './sound.js';

const SCALE = 0.62;                 // Größe im Verhältnis zu Ivy
const TRIP_EVERY = [15, 25];        // so lange sitzt er, dann ein Ausflug …
const TRIP_LEN = [4, 8];            // … von so vielen Sekunden
const BORED = 10;                   // steht Ivy so lange still, schwirrt er doppelt so oft (Langeweile)
const DOZE = 35;                    // … und so lange, dann döst er auf der Schulter
const ORBIT = { rx: 46, ry: 16, h: 58, speed: (Math.PI * 2) / 6 };     // Kreis um Ivy (Welt-Pixel), eine Runde in 6 s
const HOVER = 14;                   // so hoch über der Schulter beim Abheben und Landen
const ROUND = { h: 105, r: 70, T: 5 };                                   // Rundflug: Höhe, Kreis, Dauer der Pfeile
const CHARGE_T = 30;                // so lange lädt das Solarpaneel nach einem Rundflug
const DEMO_AFTER = 3.5;             // erste Vorführung: so lange nach dem ersten Fang fliegt er von selbst

const rnd = ([a, b]) => a + Math.random() * (b - a);
// Papagei-Boost aus der Versorgungskapsel: Pfeile länger, schneller geladen
// dazu die Stufen bei Q (src/collection.js): es gilt jeweils das Bessere
const roundT = () => Math.max(bonus('robo')?.round ?? 0, buddyLevel('parrot') >= 2 ? BUDDY.round : ROUND.T);
const chargeT = () => Math.min(bonus('robo')?.charge ?? Infinity, buddyLevel('parrot') >= 1 ? BUDDY.charge : CHARGE_T);

export class Robo {
  constructor(scene, CS, FPS) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    this.img = scene.sprite('robo-idle', 0, 0, 0).setScale(CS * SCALE / scene.RES);
    this.state = 'sit';              // sit → lift → fly (orbit | round | back) → land → sit
    this.goal = null;                // beim Fliegen: 'orbit', 'round' oder 'back'
    this.anim = 'idle'; this.frame = 0; this.once = null;   // once: einmal abspielen (joy, chatter), dann zurück
    this.pos = { x: 0, y: 0, h: 0 }; // Bodenpunkt + Höhe darüber
    this.vx = 0;
    this.mirror = false;
    this.sitT = 0; this.nextTrip = rnd(TRIP_EVERY); this.tripT = 0; this.tripLen = 0;
    this.angle = 0;
    this.charge = 1;                 // 1 = Rundflug bereit
    this.roundT = 0;
    this.demo = null;                // Sekunden bis zur Vorführung nach dem ersten Fang
    this.unlocked = true;            // Knopf von Anfang an (Andre, 4. Dezember 2026)
    this.used = false;               // schon einmal losgeschickt? Dann keine Vorführung mehr
    this.tutorial = false;           // nur im Tutorial führt er den Rundflug nach dem ersten Fang einmal von selbst vor
  }

  // Schulterpunkt im aktuellen Bild von Ivy (Welt-Pixel, ohne Höhenversatz der Plattform)
  shoulder() {
    const g = this.s.girl, m = this.s.S[`girl-${g.anim}`];
    const i = ((Math.floor(g.frame) % m.N) + m.N) % m.N;
    const p = (m.shoulders && m.shoulders[i]) || [-12, -64];
    return { x: g.x + (g.mirror ? -p[0] : p[0]) * this.CS, y: g.y + p[1] * this.CS };
  }

  get busy() { return this.state !== 'sit' || !!this.once; }
  get scanning() { return this.goal === 'round' && this.roundT > 0; }
  // Stufe 3 bei Q: Pfeile zu allen Tieren immer, ohne Knopf und Aufladen (nicht auf der Übungsinsel)
  get always() { return !this.tutorial && buddyLevel('parrot') >= 3; }

  // F / Knopf
  use() {
    if (this.always) return true;
    if (this.charge < 1 || this.goal === 'round') return false;
    this.charge = 0;
    this.used = true;
    this.startRound();
    return true;
  }
  startRound() {
    sfx('ping');                       // Pfeile erscheinen: Radar-Ping
    this.roundT = 0;
    this.once = null;
    if (this.state === 'sit' || this.state === 'land') this.takeOff('round');
    else this.goal = 'round';
  }

  // ein Tier wurde gefangen: Freude, dann plappert er den Ruf blechern nach
  caught(sp) {
    if (this.state === 'sit') this.once = { list: ['joy', 'chatter'], sp, i: 0 };
    if (this.tutorial && this.demo === null && !this.used) { this.demo = DEMO_AFTER; this.used = true; }
  }

  takeOff(goal) {
    this.state = 'lift'; this.goal = goal; this.anim = 'lift'; this.frame = 0;
  }

  update(dt) {
    const s = this.s, g = s.girl, play = s.phase === 'play';
    const n = s.followers.length;
    if (this.goal !== 'round' && this.charge < 1) this.charge = Math.min(1, this.charge + dt / chargeT());
    // Vorführung (nur Tutorial): nach dem ersten Fang fliegt er einmal von selbst, falls man ihn noch nie losgeschickt hat
    if (this.demo !== null && play && !s.seq) {
      this.demo -= dt;
      if (this.demo <= 0) { this.demo = null; if (this.charge >= 1) { this.charge = 0; this.startRound(); } }
    }
    // Ausflüge: nur beim Spielen, nicht während eines Ablaufs (aufnehmen, vorspielen, fangen)
    const calm = !play || s.seq;
    if (this.state === 'sit') {
      this.sitT += dt;
      const bored = g.still > BORED ? 0.5 : 1;
      const moving = g.anim === 'walk' || g.anim === 'walkBack';
      const tooBusy = moving && n >= 3;            // viele Tiere in der Schlange: beim Laufen bleibt er sitzen
      if (!calm && !this.once && !tooBusy && g.still < DOZE && this.sitT > this.nextTrip * bored * (1 + 0.35 * n)) {
        this.tripLen = rnd(TRIP_LEN) * Math.max(0.4, 1 - 0.15 * n);
        this.tripT = 0;
        this.angle = Math.PI;                      // startet links von ihr (über der Schulter)
        this.takeOff('orbit');
      }
    }
    if (this.goal === 'orbit' && (this.state === 'fly' || this.state === 'lift')) {
      this.tripT += dt;
      if (calm || this.tripT > this.tripLen) this.goal = 'back';
    }
    if (this.goal === 'round') {
      this.roundT += dt;
      if (this.roundT > roundT() + 1.2 || !play) this.goal = 'back';
    }

    // Bewegung
    const sh = this.shoulder();
    if (this.state === 'sit' || this.state === 'land' || this.state === 'lift') {
      let up = 0;
      if (this.state !== 'sit') {
        const N = s.S[`robo-lift`].N, p = Math.min(1, this.frame / N);
        const k = Math.max(0, (p - 0.45) / 0.55);
        up = HOVER * k * k * (3 - 2 * k);
      }
      this.pos = { x: sh.x, y: g.y, h: g.y - sh.y + up };
      this.vx = 0;
      this.mirror = !g.mirror;                     // schaut wie Ivy (das Bild schaut nach links), auch von hinten
    } else {
      // fliegen: weich zum Ziel, das sich mit Ivy mitbewegt
      let t;
      if (this.goal === 'orbit') {
        this.angle += ORBIT.speed * dt;
        t = { x: g.x + ORBIT.rx * Math.cos(this.angle), y: g.y + ORBIT.ry * Math.sin(this.angle), h: ORBIT.h + 3 * Math.sin(this.angle * 2) };
      } else if (this.goal === 'round') {
        const a = this.roundT * (Math.PI * 2) / 4;
        const rise = Math.min(1, this.roundT / 1.2);
        t = { x: g.x + ROUND.r * rise * Math.cos(a), y: g.y + ROUND.r * 0.35 * rise * Math.sin(a), h: (g.y - sh.y) + (ROUND.h - (g.y - sh.y)) * rise };
      } else {
        t = { x: sh.x, y: g.y, h: g.y - sh.y + HOVER };
      }
      const k = Math.min(1, dt * (this.goal === 'back' ? 6 : 4));
      const nx = this.pos.x + (t.x - this.pos.x) * k;
      this.vx = (nx - this.pos.x) / Math.max(dt, 1e-3);
      this.pos = { x: nx, y: this.pos.y + (t.y - this.pos.y) * k, h: this.pos.h + (t.h - this.pos.h) * k };
      if (Math.abs(this.vx) > 6) this.mirror = this.vx > 0;
      // zurück über der Schulter: landen
      if (this.goal === 'back' && Math.hypot(t.x - this.pos.x, t.y - this.pos.y, t.h - this.pos.h) < 3) {
        this.state = 'land'; this.anim = 'lift'; this.frame = s.S['robo-lift'].N - 1; this.goal = null;
      }
    }

    // Bilder
    const F = dt * this.FPS;
    if (this.state === 'lift') {
      this.frame += F;
      if (this.frame >= s.S['robo-lift'].N) { this.state = 'fly'; this.anim = 'hover'; this.frame = 0; }
    } else if (this.state === 'land') {
      this.frame -= F;
      if (this.frame <= 0) { this.state = 'sit'; this.sitT = 0; this.nextTrip = rnd(TRIP_EVERY); this.anim = 'idle'; this.frame = 0; }
    } else if (this.state === 'fly') {
      this.anim = this.scanning && this.roundT > 1 ? 'scan' : 'hover';
      this.frame += F;
    } else if (this.once) {
      const o = this.once, key = o.list[o.i];
      if (this.anim !== key) { this.anim = key; this.frame = 0; if (key === 'chatter' && o.sp) voiceFx(o.sp, 'robo'); }   // blechern nachplappern
      this.frame += F;
      if (this.frame >= s.S[`robo-${key}`].N) { o.i++; if (o.i >= o.list.length) { this.once = null; this.anim = 'idle'; this.frame = 0; } }
    } else {
      const want = g.still > DOZE && play ? 'doze' : g.back ? 'idleBack' : 'idle';
      if (this.anim !== want) { this.anim = want; this.frame = 0; }
      this.frame += F;
    }
  }

  // off: Höhenversatz wie bei Ivy (Plattform beim Hinunterfahren, Plateau)
  draw(offY) {
    const s = this.s, g = s.girl;
    const key = `robo-${this.anim}`;
    s.show(this.img, key, this.frame, this.mirror);
    s.at(this.img, this.pos.x, this.pos.y - this.pos.h + offY);
    const sitting = this.state !== 'fly';
    this.img.setDepth(sitting ? s.depthOf(g) + 0.02 : s.depthOf({ x: this.pos.x, y: this.pos.y }) + 0.6);
    // beim Plappern: Note der Art über dem Kopf (er spielt den Ruf nach)
    const o = this.once;
    if (o && o.list[o.i] === 'chatter' && o.sp && s.species(o.sp)) {
      const k = this.frame;
      if (k < 24) s.fx(s.species(o.sp).noteKey, k, this.pos.x, this.pos.y - this.pos.h + offY - 34 * this.CS * SCALE);
    }
  }

  // Ziele für die Pfeile am Bildrand während des Rundflugs: alle Tiere, die noch nicht folgen, mit ihrem Bild
  targets() {
    if (!this.always && (!this.scanning || this.roundT < 1 || this.roundT > roundT() + 1)) return [];
    const groups = new Set();      // Flughund-Paar (eine Palme) und Papageienschwarm: nur ein Pfeil je Gruppe
    return this.s.animals.filter((a) => a.state === 'wild' && !a.leaves)
      .filter((a) => { const g = a.palm || a.flock; return !g || (!groups.has(g) && groups.add(g)); })
      .map((a) => ({ id: `robo-${a.i}`, x: a.x, y: a.y - 20, img: `art/icon-${a.sp}.svg`, state: 'calm' }));
  }

  destroy() { this.img.destroy(); }
}
