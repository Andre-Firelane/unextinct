// Riesenpfeifhase (Eiszeit, Steppe, plan.md 6d „Riesenpfeifhase: Fang Heuhaufen“, Andre 11. Dezember 2026).
// Er wohnt in einem Bau im Geröll (spots.pika der Karte) und trägt Halme hinein.
// - Draußen: knabbert in der Nähe des Baus, hoppelt mit Halmen im Maul zurück und verschwindet im Bau (Pause PAUSE).
// - Die Pause ist das Fenster: Ivy legt Gras (Futterbeutel) nah an den Bau (GRASS_R) und geht wieder ein Stück weg.
// - Kommt er heraus und Ivy steht näher als NEAR, pfeift er (Warnpfiff: Ring, Krach für alle in der Nähe, NOISE_R) und
//   verschwindet wieder im Bau, länger als sonst (der Ring läuft ab; Ruhepuls wirkt).
// - Draußen sieht er Ivy sich bewegen (SEE, mit Leise-Sohlen kleiner): ebenso Pfiff. Pfeift er wegen Ivy, ist er
//   erschreckt: sanfter Fang weg (spooked), rotes „!“ wie bei allen Tieren (Andre, 11. Dezember 2026).
// - Liegt Gras am Bau, holt er es und trägt es hinein: 2 Portionen (HAY), dann ist der Heuhaufen voll. Er sitzt zufrieden
//   obendrauf = bereit, bis Ivy ihn holt.
// - Mammuts fressen das Gras auch, wenn sie vorbeikommen.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt } from './sound.js';
import { NEU } from './lab.js';

// Neues Fangsystem (Andre, 28. Dezember 2026; Sinne aus src/lab.js P.pika): kein fester Pfiff aus der Nähe mehr, sein Ring
// entscheidet. Fenster: Knabbern (Kopf unten), zufrieden auf dem vollen Heuhaufen (READY_T, dann trägt er eine Portion hinein),
// oder nach dem Schreck den Bau versperren (CORNER_T). Erschreckt: kurze Starre, Pfiff (Krach), flitzt zum Bau.
const READY_T = [6, 8], CORNER_T = 4, DEN_BLOCK = 42;
const SMELL_NEU = 220;   // so weit riecht er Gras (um sich und um den Bau), auch beim Knabbern und Umschauen (Andre: holte liegendes Gras nicht)

const PAUSE = [5, 8];          // so lange bleibt er im Bau
const NEAR = 120;              // so nah darf Ivy beim Herauskommen nicht stehen
const SEE = 150;               // so weit sieht er Ivy sich bewegen, wenn er draußen ist
const QUIET_K = 0.7;           // mit Leise-Sohlen
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const GRASS_R = 85;            // so nah am Bau muss das Gras liegen
const HAY = 2;                 // so viele Portionen, dann ist der Haufen voll
const FORAGE = [55, 100];      // so weit hoppelt er zum Knabbern
const EAT = [1.6, 2.8];        // so lange knabbert er
const LOOK = 1.1;              // so lange schaut er sich nach dem Herauskommen um
const GRASS_WAIT = 1.2;        // liegt Gras am Bau, kommt er nach höchstens so vielen Sekunden heraus (Andre: dauerte zu lange)
const GRASS_K = 1.5;           // und hoppelt so viel schneller hin und zurück, Umschauen halb so lang
const HOP = 34, FLEE = 80;     // Tempo
const ALARM_T = 6;             // so lange bleibt er nach einem Pfiff im Bau (Ring)
const NOISE_R = 320;           // so weit reicht der Pfiff
const T_ENTER = 18, T_EMERGE = 24, T_WHISTLE = 24;   // Bilder der Bewegungen
const PILE = { x: 20, y: 6 };  // Heuhaufen neben dem Bau
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);     // Abstand auf dem Boden

export class Pikas {
  // k: { CS, FPS, calmK }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'pika' && !a.fam);
    if (!this.list.length) return;
    this.g = scene.add.graphics().setDepth(-9.7e4);
    this.piles = [];
    for (const a of this.list) {
      a.den = { x: a.x, y: a.y };
      a.pile = { x: a.x + PILE.x, y: a.y + PILE.y, n: 0 };
      a.pileImg = scene.add.graphics();
      a.hay = 0; a.whistles = 0; a.alarmLeft = 0; a.lift = 0;
      a.mode = 'in'; a.modeT = 0; a.modeFor = rnd(PAUSE) * Math.random(); a.seen = 0;
    }
    this.drawDens();
  }

  ready(a) { return a.state === 'wild' && a.mode === 'ready'; }
  seeR() { const s = this.s; return SEE * s.seeK() * (s.isQuiet() ? QUIET_K : 1); }
  // Krach in der Nähe: ist er draußen, pfeift er und verschwindet (kein Erschrecken über den eigenen Pfiff)
  scare(a, x, y, why) {
    if (a.state !== 'wild' || why === 'pika' || why === 'ground') return false;
    if (this.s.seq && this.s.seq.a === a) return false;
    if (!['look', 'forage', 'eat', 'home', 'fetch', 'carry'].includes(a.mode)) return false;
    this.whistle(a, false);
    return false;
  }

  update(dt) {
    if (!this.list.length) return;
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    for (const a of this.list) {
      if (a.state !== 'wild') { if (a.pileN !== a.hay) this.drawPile(a); continue; }
      a.moving = false;
      a.modeT += dt;
      const busy = s.seq && s.seq.a === a;
      const d = iso(g, a), moving = g.still < MOVING;
      if (playing && !s.told.pika && dist(g, a.den) < 420) { s.told.pika = true; radio(t(NEU ? 'pikaIntroNeu' : 'pikaIntro'), null, () => a.state === 'wild'); }
      const neu = NEU && a.lab;
      const out = ['look', 'forage', 'eat', 'home', 'fetch', 'carry'].includes(a.mode);
      if (!neu && out && playing && !busy && moving && d < this.seeR()) { this.whistle(a, true); continue; }
      if (a.mode === 'in') {
        a.seen = 0; a.x = a.den.x; a.y = a.den.y;
        if (a.alarmLeft > 0) { a.alarmLeft -= dt * this.k.calmK() / ALARM_T; a.modeT = 0; continue; }
        if (this.grassAt(a)) a.modeFor = Math.min(a.modeFor, GRASS_WAIT);   // riecht das Gras: kommt bald heraus
        if (a.modeT > a.modeFor) { a.mode = 'emerge'; a.modeT = 0; a.seen = 1; a.mirror = Math.random() < 0.5; }
      } else if (a.mode === 'emerge') {
        if (a.modeT * this.k.FPS >= T_EMERGE) {
          a.mode = 'look'; a.modeT = 0;
          if (!neu && playing && iso(g, a.den) < NEAR) { this.whistle(a, true); continue; }
        }
      } else if (a.mode === 'look') {
        if (a.modeT > LOOK * (this.grassAt(a) ? 0.5 : 1)) this.next(a);
      } else if (neu && a.mode === 'forage' && playing && !busy && this.grassNear(a)) {
        this.next(a);   // unterwegs zum Knabbern: riecht Gras und holt es
      } else if (a.mode === 'forage' || a.mode === 'fetch' || a.mode === 'home' || a.mode === 'carry' || a.mode === 'flee') {
        const v = (a.mode === 'flee' ? FLEE : HOP * (a.mode === 'fetch' || (a.mode === 'carry' && a.brought) ? GRASS_K : 1)) * dt;
        if (a.mode === 'fetch' && (!a.grass || !s.fruits.includes(a.grass))) { a.grass = null; a.mode = 'home'; a.goal = a.den; }
        if (neu && a.mode === 'flee' && playing && iso(g, a.den) < DEN_BLOCK && iso(g, a) < 160) { a.mode = 'cornered'; a.modeT = 0; a.modeFor = CORNER_T; a.moving = false; s.faceTo(a, g, true); if (tellOnce('pikaCornered')) radio(t('pikaCornered'), null, () => a.mode === 'cornered'); continue; }   // Bau versperrt
        const st = s.step(a, a.goal, v, false, true);
        if (st > 0.01) { a.moving = true; s.walkFrames(a, st, dt); }
        if (st <= 0.01 || dist(a, a.goal) < 2) this.arrive(a);
      } else if (a.mode === 'eat') {
        if (neu && playing && !busy && this.grassNear(a)) { this.next(a); continue; }   // riecht Gras: holt es gleich
        if (a.modeT > a.modeFor) { a.mode = 'carry'; a.modeT = 0; a.goal = a.den; a.walkAcc = 0; }
      } else if (a.mode === 'enter') {
        if (a.modeT * this.k.FPS >= T_ENTER) {
          a.mode = 'in'; a.modeT = 0; a.seen = 0; a.modeFor = rnd(PAUSE) * (this.s.isNight || this.s.isSnow ? 1.6 : 1);   // nachts und im Schneefall länger im Bau (6d.5)
          if (a.brought) {
            a.brought = false; a.hay++; this.drawPile(a);
            if (a.hay >= HAY) { a.mode = 'pop'; a.modeT = 0; a.modeFor = 1.2; }
          }
        }
      } else if (a.mode === 'pop') {
        // Haufen voll: kommt heraus und setzt sich obendrauf
        a.seen = 0;
        if (a.modeT > a.modeFor) this.sitOnPile(a);
      } else if (a.mode === 'cornered') {
        s.faceTo(a, g, true);
        if (busy) { a.modeT = Math.min(a.modeT, a.modeFor - 0.1); continue; }
        if (a.modeT > a.modeFor) { a.mode = 'flee'; a.modeT = 0; a.goal = a.den; }   // findet doch hinein (Ivy geht zur Seite oder er schlüpft vorbei)
      } else if (a.mode === 'ready') {
        a.x = a.pile.x; a.y = a.pile.y + 1; a.lift = 9;
        if (busy) { a.modeT = 0; continue; }
        if (neu && a.modeT > a.modeFor) { a.lift = 0; a.hay = HAY - 1; this.drawPile(a); a.mode = 'carry'; a.brought = false; a.goal = a.den; a.walkAcc = 0; a.modeT = 0; continue; }   // Fenster vorbei: trägt eine Portion hinein
        if (!(a.callT >= 0)) s.faceTo(a, g, true);
      } else if (a.mode === 'whistle') {
        if (a.modeT * this.k.FPS >= T_WHISTLE) { a.mode = 'flee'; a.modeT = 0; a.goal = a.den; a.walkAcc = 0; }
      }
    }
  }

  // Gras am Bau, das er holen darf (neu: weiter, um sich und um den Bau)
  grassOk(a, f) { return !f.fish && (!f.eater || f.eater === a) && (iso(f, a.den) < (NEU && a.lab ? SMELL_NEU * this.lureK() : GRASS_R) || (NEU && a.lab && iso(f, a) < SMELL_NEU * this.lureK())); }
  lureK() { return (this.s.lab && this.s.lab.smellK) || 1; }   // Lockente
  grassAt(a) { return this.s.fruits.some((f) => this.grassOk(a, f)); }
  grassNear(a) { return this.grassAt(a); }
  // nach dem Umschauen: Gras am Bau holen, sonst in der Nähe knabbern
  next(a) {
    const s = this.s;
    const grass = s.fruits.filter((f) => this.grassOk(a, f)).sort((p, q) => dist(p, a) - dist(q, a))[0];
    a.walkAcc = 0; a.modeT = 0;
    if (grass) { a.mode = 'fetch'; a.grass = grass; grass.eater = a; a.goal = { x: grass.x + (grass.x > a.x ? -6 : 6), y: grass.y }; return; }
    a.mode = 'forage'; a.goal = this.spotNear(a.den);
  }
  arrive(a) {
    const s = this.s;
    a.modeT = 0;
    if (a.mode === 'forage') { a.mode = 'eat'; a.modeFor = rnd(EAT); return; }
    if (a.mode === 'fetch') {
      if (a.grass && s.fruits.includes(a.grass)) { s.removeFruit(a.grass); a.brought = true; }
      a.grass = null; a.mode = 'carry'; a.goal = a.den; a.walkAcc = 0;
      if (a.brought && a.hay === 0 && tellOnce('pikaHay')) radio(t('pikaHay'), null, () => a.state === 'wild');
      return;
    }
    // am Bau: hinein
    a.x = a.den.x; a.y = a.den.y; a.mode = 'enter'; a.mirror = false;
  }
  // Warnpfiff: aufrichten, pfeifen, zurück in den Bau; byGirl: Ivy war zu nah (zählt für den sanften Fang)
  whistle(a, byGirl) {
    const s = this.s;
    if (a.grass) { if (a.grass.eater === a) a.grass.eater = null; a.grass = null; }
    a.brought = false;
    a.mode = 'whistle'; a.modeT = 0; a.alarmLeft = 1; a.lift = 0;
    s.faceTo(a, s.girl, true);
    callAt(s, 'pika', a, { vol: 1, range: 700 });
    s.makeNoise(a.x, a.y, 'pika', NOISE_R);
    if (byGirl) {
      a.whistles++;
      a.spooked = true;   // wegen Ivy gepfiffen = erschreckt: sanfter Fang weg, rotes „!“ (ClearingScene)
      if (tellOnce('pikaWhistle')) s.time.delayedCall(900, () => radio(t('pikaWhistle')));
    }
  }
  // neues System: nach der Schreckstarre (src/lab.js spookAct) pfeifen und zum Bau flitzen
  whistleNeu(a) { this.whistle(a, true); }
  sitOnPile(a) {
    const s = this.s;
    a.mode = 'ready'; a.modeT = 0; a.modeFor = rnd(READY_T); a.seen = 1; a.whistles = 0; a.alarmLeft = 0;
    a.x = a.pile.x; a.y = a.pile.y + 1; a.lift = 9; a.mirror = s.girl.x > a.x;
    callAt(s, 'pika', a, { vol: 0.5, detune: 200 });
    if (tellOnce('pikaReady')) radio(t('pikaReady'), null, () => a.mode === 'ready' && a.state === 'wild');
  }
  // Platz zum Knabbern: begehbar, nicht zu weit vom Bau
  spotNear(c) {
    const s = this.s;
    for (let k = 0; k < 30; k++) {
      const an = Math.random() * Math.PI * 2, r = rnd(FORAGE), p = { x: c.x + Math.cos(an) * r, y: c.y + Math.sin(an) * r * 0.5 };
      if (s.walkable(p.x, p.y, 8, null, true)) return p;
    }
    return { x: c.x - 30, y: c.y + 6 };
  }

  // ---------- Zeichnen ----------
  // Baue: dunkles Loch mit hellem Rand (die Steinchen rundherum kommen aus der Karte)
  drawDens() {
    const g = this.g;
    g.clear();
    for (const a of this.list) {
      const { x, y } = a.den;
      g.fillStyle(0x8A8580, 1).fillEllipse(x, y + 1, 30, 13);
      g.fillStyle(0x2E2A27, 1).fillPoints([{ x: x - 11, y: y + 2 }, { x: x - 8, y: y - 4 }, { x: x, y: y - 6 }, { x: x + 8, y: y - 4 }, { x: x + 11, y: y + 2 }, { x: x, y: y + 4 }], true);
      this.drawPile(a);
    }
  }
  // Heuhaufen neben dem Bau: wächst mit jeder Portion
  drawPile(a) {
    const g = a.pileImg, n = a.hay;
    a.pileN = n;
    g.clear();
    if (!n) return;
    const { x, y } = a.pile, w = 10 + n * 6, h = 5 + n * 4;
    g.setDepth(y - 2);
    g.fillStyle(0x2C3A44, 0.14).fillEllipse(x + 1, y + 1, w * 2.2, w * 0.7);
    g.fillStyle(0xC9B46A, 1).fillPoints([{ x: x - w, y }, { x: x - w * 0.7, y: y - h * 0.6 }, { x: x - w * 0.2, y: y - h }, { x: x + w * 0.35, y: y - h * 0.9 }, { x: x + w * 0.8, y: y - h * 0.45 }, { x: x + w, y }], true);
    g.fillStyle(0xB09A52, 1).fillPoints([{ x: x - w * 0.2, y: y - h }, { x: x + w * 0.35, y: y - h * 0.9 }, { x: x + w * 0.8, y: y - h * 0.45 }, { x: x + w, y }, { x: x + w * 0.2, y }], true);
    for (let i = 0; i < 4 + n * 3; i++) {
      const u = (i * 0.61) % 1, px = x - w * 0.85 + u * w * 1.7, py = y - 1 - ((i * 0.37) % 1) * h * 0.8;
      g.lineStyle(1.2, i % 3 ? 0xE2D08A : 0x9DB35A, 1).beginPath().moveTo(px, py).lineTo(px + (i % 2 ? 1 : -1) * (3 + (i % 3)), py - 2 - (i % 3)).strokePath();
    }
  }

  // Bild des Hasen (nur von vorn)
  frame(a) {
    const FPS = this.k.FPS, fr = this.s.time_ * FPS + 17 * a.i;
    if (a.state === 'joy') return ['pika-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return ['pika-call', Math.min(17, a.callT * FPS)];
    if (a.state === 'wild') {
      if (a.mode === 'emerge') return ['pika-emerge', Math.min(T_EMERGE - 1, a.modeT * FPS)];
      if (a.mode === 'enter') return ['pika-enter', Math.min(T_ENTER - 1, a.modeT * FPS)];
      if (a.mode === 'whistle') return ['pika-whistle', Math.min(T_WHISTLE - 1, a.modeT * FPS)];
      if (a.mode === 'look' || a.mode === 'cornered') return ['pika-alert', fr];
      if (a.mode === 'eat') return ['pika-eat', fr];
      if (a.mode === 'ready') return ['pika-joy', fr * 0.5];
      if (a.mode === 'carry' && (a.moving || a.brought)) return a.moving ? ['pika-carry', a.walkAcc] : ['pika-idle', fr];
      if (a.moving) return ['pika-walk', a.walkAcc];
      return ['pika-idle', fr];
    }
    if (a.moving) return ['pika-walk', a.walkAcc];
    return ['pika-idle', fr];
  }

  destroy() { if (this.g) this.g.destroy(); for (const a of this.list || []) if (a.pileImg) a.pileImg.destroy(); }
}
