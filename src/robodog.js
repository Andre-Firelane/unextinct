// Robo-Hund, der zweite Begleiter (plan.md 4.9, Entwurf C, Bilder stil-tests/robo-dog.cjs). Q baut ihn in der Werkstatt;
// vor dem Aufbruch wählt man Papagei oder Hund. Gleiche Schnittstelle wie der Papagei (src/robo.js), damit die Lichtung
// beide gleich behandelt.
// - Läuft frei um Ivy herum (Ausnahme zur Regel der Begleiter, Andre 8. Dezember 2026): sucht sich Plätze vor oder neben
//   ihr, nie bei den folgenden Tieren, schnüffelt, schaut, trabt hinterher, wenn sie weit weg ist; döst, wenn sie lange steht.
// - Spürnase (F / Knopf): schnüffelt, ein paar Sekunden zeigen Pfeile am Bildrand zu allen Fundstellen, die noch nicht
//   ausgegraben sind, und zu seiner versteckten Stelle (Pfote). Danach lädt er auf.
// - Versteckte Stelle: eine je Lichtung, die nur er kennt (unsichtbar, bis die Spürnase sie zeigt, dann Pfotenspuren).
//   Dort „Buddeln lassen“ (E): er trabt hin, buddelt, heraus kommt immer kleiner Bernstein (+1). Einmal je Lichtung.
// - Fängt nie ein Tier und erschreckt keins.

import { bonus } from './supply.js';
import { buddyLevel, BUDDY } from './collection.js';
import { exp } from './expedition.js';
import { sfx } from './sound.js';

const SCALE = 1.2;                  // Größe im Verhältnis zu Ivy (Zeichnung in Ivys Maßstab)
const WALK = 52, TROT = 150;        // Welt-Pixel je Sekunde (Ivy läuft 72)
const RING = [40, 85];              // so weit von Ivy sucht er sich Plätze
const FAR = 120;                    // weiter weg: er trabt
const LOST = 420;                   // so weit weg (hängengeblieben): er taucht neben ihr wieder auf
const OFF_T = 2.5;                  // so lange auf anderer Höhe als Ivy: er taucht neben ihr auf
const DOZE = 35;                    // Ivy steht so lange still: er legt sich hin
const SCAN_T = 5;                   // Spürnase: so lange zeigen die Pfeile
const CHARGE_T = 30;                // so lange lädt er nach der Spürnase
const DIG_T = 2.4;                  // so lange buddelt er
const DIG_NEAR = 40;                // so nah muss Ivy an der versteckten Stelle sein
const AUTO_AFTER = 6;               // erste Lichtung mit dem Hund: so lange nach dem Start schnüffelt er einmal von selbst

const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Boost aus der Versorgungskapsel gilt auch für ihn, dazu seine Stufen bei Q: es gilt jeweils das Bessere
const scanT = () => Math.max(bonus('robo')?.round ?? 0, buddyLevel('dog') >= 2 ? BUDDY.round : SCAN_T);
const chargeT = () => Math.min(bonus('robo')?.charge ?? Infinity, buddyLevel('dog') >= 1 ? BUDDY.charge : CHARGE_T);

export class Dog {
  constructor(scene, CS, FPS) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    this.kind = 'dog';
    this.img = scene.sprite('dog-idle', 0, 0, 0).setScale(CS * SCALE / scene.RES);
    const g = scene.girl;
    this.x = g.x - 22; this.y = g.y + 6;
    this.anim = 'idle'; this.frame = 0; this.mirror = false; this.back = false;
    this.mode = 'rest';               // rest | go | scan | toSpot | dig | joy
    this.target = null; this.restT = rnd(1, 3); this.rest = 'idle';
    this.stuckT = 0; this.offT = 0;
    this.charge = 1; this.scanT = 0;
    this.goal = null;                 // 'round' während der Spürnase (Knopf „beschäftigt“, wie beim Papagei)
    this.unlocked = true;
    this.state = 'dog';               // nie 'sit' (die Lichtung lässt nur den Papagei auf der Schulter jubeln)
    this.spot = null;                 // versteckte Stelle (Finds-Eintrag)
    this.auto = null;                 // Sekunden bis zur ersten Spürnase von selbst (erste Lichtung mit ihm)
    this.lastG = { x: g.x, y: g.y }; this.gv = { x: 0, y: 0 };
  }

  get busy() { return this.mode !== 'rest' && this.mode !== 'go'; }
  get scanning() { return this.mode === 'scan'; }

  // die Lichtung legt die versteckte Stelle an (null: keine)
  setSpot(f) { this.spot = f; }
  firstTime() { this.auto = AUTO_AFTER; }

  // F / Knopf: Spürnase
  use() {
    if (this.charge < 1 || this.mode === 'scan' || this.mode === 'dig' || this.mode === 'toSpot') return false;
    this.startScan();
    return true;
  }
  startScan() {
    this.charge = 0;
    this.mode = 'scan'; this.scanT = 0; this.goal = 'round';
    this.anim = 'sniff'; this.frame = 0;
    sfx('ping');
    if (this.s.finds) this.s.finds.flash();
    if (this.spot && this.spot.state === 'full') { this.s.finds.reveal(this.spot); this.s.dogScanned(); }
  }

  // Ivy steht an der aufgedeckten versteckten Stelle: „Buddeln lassen“
  digNear(g) {
    const f = this.spot;
    return !!f && f.state === 'full' && f.shown && !this.busy && Math.hypot(g.x - f.x, (g.y - f.y) * 1.6) < DIG_NEAR;
  }
  dig() {
    if (!this.spot || this.spot.state !== 'full') return false;
    this.mode = 'toSpot'; this.goal = null;
    this.target = { x: this.spot.x + 14, y: this.spot.y + 2 };
    return true;
  }

  caught() { if (!this.busy) { this.mode = 'joy'; this.anim = 'joy'; this.frame = 0; } }

  // Platz auf der Plattform (Andre: er muss mit hochfahren): möglichst weit weg von Ivy und den Plätzen der folgenden Tiere
  liftSpot() {
    const s = this.s, c = s.liftCenter(), g = s.girl;
    const taken = [g, ...s.followers.map((a) => s.liftSpot(a))];
    let best = null, bestD = -1;
    for (let dx = -48; dx <= 48; dx += 8) for (let dy = -20; dy <= 20; dy += 4) {
      const q = { x: c.x + dx, y: c.y + dy };
      if (!s.inLift(q, 0.7)) continue;
      const d = Math.min(...taken.map((o) => Math.hypot(o.x - q.x, (o.y - q.y) * 1.6)));
      if (d > bestD) { bestD = d; best = q; }
    }
    return best || { x: c.x - 20, y: c.y + 4 };
  }

  // Platz in der Nähe von Ivy: vor ihr, wenn sie läuft, sonst irgendwo im Ring; nicht bei den folgenden Tieren, nicht im
  // Aufzug (außer sie steht darin), gleiche Höhe wie sie, begehbar
  pickTarget() {
    const s = this.s, g = s.girl;
    if (s.inLift(g, 1)) return this.liftSpot();
    const sp = Math.hypot(this.gv.x, this.gv.y);
    for (let i = 0; i < 14; i++) {
      let q;
      if (sp > 20) {
        const ux = this.gv.x / sp, uy = this.gv.y / sp, side = rnd(-1, 1) * 34;
        const ahead = rnd(45, 80);
        q = { x: g.x + ux * ahead - uy * side, y: g.y + (uy * ahead + ux * side) * 0.6 };
      } else {
        const a = rnd(0, Math.PI * 2), r = rnd(RING[0], RING[1]);
        q = { x: g.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r * 0.55 };
      }
      if (!s.walkable(q.x, q.y, 10, g) || s.inLift(q, 1.3)) continue;
      if (s.followers.some((a) => dist(a, q) < 45)) continue;
      return q;
    }
    return null;
  }

  update(dt) {
    const s = this.s, g = s.girl, play = s.phase === 'play';
    // Ivys Laufrichtung (geglättet), für Plätze vor ihr
    const vx = (g.x - this.lastG.x) / Math.max(dt, 1e-3), vy = (g.y - this.lastG.y) / Math.max(dt, 1e-3);
    this.gv.x += (vx - this.gv.x) * Math.min(1, dt * 4); this.gv.y += (vy - this.gv.y) * Math.min(1, dt * 4);
    this.lastG = { x: g.x, y: g.y };
    if (this.mode !== 'scan' && this.charge < 1) this.charge = Math.min(1, this.charge + dt / chargeT());

    // außerhalb des Spiels (Hinunter- und Hinauffahren): steht neben ihr auf der Plattform
    if (!play) {
      // auf der Plattform stehen bleiben; wer noch nicht drauf ist, steht auf einem freien Platz darauf (fährt mit hoch)
      if (!s.inLift(this, 0.8)) { const q = this.liftSpot(); this.x = q.x; this.y = q.y; }
      this.mode = 'rest'; this.target = null; this.goal = null;
      this.setAnim(g.back ? 'idleBack' : 'idle'); this.mirror = g.x > this.x;
      this.frame += dt * this.FPS;
      return;
    }
    if (this.auto !== null && !s.seq) { this.auto -= dt; if (this.auto <= 0) { this.auto = null; if (this.charge >= 1) this.startScan(); } }
    if (dist(this, g) > LOST) { const q = this.pickTarget(); if (q) { this.x = q.x; this.y = q.y; } }
    // auf einer anderen Höhe als Ivy (er läuft nur geradeaus und findet keine Rampe; nach dem Buddeln auf einem Plateau
    // stand er oben fest, Andre 9. Dezember 2026): nach kurzer Zeit taucht er neben ihr wieder auf
    if (s.height && (this.mode === 'rest' || this.mode === 'go') && Math.abs(s.elev(this.x, this.y) - s.elev(g.x, g.y)) > 6) {
      if ((this.offT += dt) > OFF_T) {
        this.offT = 0;
        const q = this.pickTarget();
        if (q) {
          this.x = q.x; this.y = q.y; this.target = null; this.mode = 'rest'; this.rest = 'idle'; this.restT = rnd(1, 2);
          this.img.setAlpha(0); s.tweens.add({ targets: this.img, alpha: 1, duration: 300 });
        }
      }
    } else this.offT = 0;

    let moving = 0;
    if (this.mode === 'scan') {
      this.scanT += dt;
      this.setAnim('sniff');
      if (this.scanT > scanT()) { this.mode = 'rest'; this.goal = null; this.restT = rnd(0.5, 1.5); this.rest = 'idle'; }
    } else if (this.mode === 'dig') {
      this.digT += dt;
      this.setAnim('dig');
      this.mirror = this.spot.x > this.x;
      s.finds.digging(this.spot, dt);
      if (this.digT >= DIG_T) {
        const f = this.spot;
        sfx('pop_2', { group: 'pop' });
        if (buddyLevel('dog') >= 3) {   // Stufe 3 bei Q: wie Ivys Graben, auch großer Bernstein und mit Insekt
          const found = s.finds.open(f, exp.boni);
          s.time.delayedCall(500, () => s.addAmber({ x: f.x, y: f.y - f.e + 10 }, found.n + exp.boni.amberPlus + (found.kind === 'amber' ? 0 : exp.boni.amberBigPlus), found.kind));
        } else {
          s.finds.openSmall(f);
          s.time.delayedCall(500, () => s.addAmber({ x: f.x, y: f.y - f.e + 10 }, 1, 'amber'));
        }
        this.mode = 'joy'; this.anim = 'joy'; this.frame = 0;
      }
    } else if (this.mode === 'joy') {
      this.setAnim('joy');
      if (this.frame >= s.S['dog-joy'].N - 0.5) { this.mode = 'rest'; this.restT = rnd(1, 2); this.rest = 'idle'; }
    } else {
      // zum Platz (oder zur versteckten Stelle) laufen, dort verweilen
      if (this.mode === 'rest') {
        this.restT -= dt;
        const far = dist(this, g) > FAR, still = g.still > DOZE;
        if (s.inLift(g, 1) && !s.inLift(this, 0.8)) this.restT = 0;   // Ivy auf der Plattform: gleich mit drauf
        if (this.rest === 'doze' && !still) this.restT = 0;
        if (far || this.restT <= 0) {
          const q = this.pickTarget();
          if (q) { this.target = q; this.mode = 'go'; }
          else this.restT = 0.5;
        }
      }
      if ((this.mode === 'go' || this.mode === 'toSpot') && this.target) {
        const dx = this.target.x - this.x, dy = this.target.y - this.y, d = Math.hypot(dx, dy);
        const fast = this.mode === 'toSpot' || dist(this, g) > FAR * 0.8 || d > 90;
        const v = fast ? TROT : WALK;
        if (d < 4) {
          if (this.mode === 'toSpot') { this.mode = 'dig'; this.digT = 0; this.anim = 'dig'; this.frame = 0; }
          else this.arrive();
        } else {
          const step = Math.min(d, v * dt);
          moving = s.move(this, dx / d * step, dy / d * step);
          if (moving < step * 0.3) {
            this.stuckT += dt;
            if (this.stuckT > 0.6) { this.stuckT = 0; if (this.mode === 'toSpot') { this.x = this.target.x; this.y = this.target.y; } else this.arrive(); }
          } else this.stuckT = 0;
          this.mirror = dx > 0;
          this.back = dy < 0 && Math.abs(dy) > Math.abs(dx) * 0.25;
          this.setAnim(this.back ? 'walkBack' : fast ? 'trot' : 'walk');
          const travel = this.back || !fast ? s.art.figs.dog.TRAVEL : s.art.figs.dog.RUN_TRAVEL;
          this.frame += moving / (travel * this.CS * SCALE / 12);
        }
      }
      if (this.mode === 'rest') {
        if (g.still > DOZE) this.rest = 'doze';
        this.setAnim(this.rest);
        if (this.rest !== 'sniff') this.mirror = g.x > this.x;   // schaut zu Ivy
      }
    }
    if (!moving && this.mode !== 'go' && this.mode !== 'toSpot') this.frame += dt * this.FPS;
  }
  arrive() {
    this.mode = 'rest'; this.target = null; this.stuckT = 0;
    this.rest = Math.random() < 0.5 ? 'sniff' : 'idle';
    this.restT = this.rest === 'sniff' ? rnd(1.6, 3) : rnd(2, 4.5);
    // hängengeblieben direkt bei Ivy (verdeckt von ihren Beinen): gleich einen anderen Platz suchen
    if (dist(this, this.s.girl) < 30 && !this.s.inLift(this.s.girl, 1)) { this.rest = 'idle'; this.restT = 0.3; }
  }
  setAnim(a) {
    if (a === 'idle' && this.back) a = 'idleBack';
    if (a !== 'walkBack' && a !== 'idleBack') this.back = false;
    if (this.anim !== a) { this.anim = a; this.frame = 0; }
  }

  // off(p): Höhenversatz an einem Punkt (Plattform, Plateau), wie bei Ivy
  draw(offY, off) {
    const s = this.s;
    s.show(this.img, `dog-${this.anim}`, this.frame, this.mirror);
    s.at(this.img, this.x, this.y + (off ? off(this) : offY));
    this.img.setDepth(s.depthOf(this) + 0.01);
  }

  // Pfeile am Bildrand während der Spürnase: Fundstellen (Hügel) und die versteckte Stelle (Pfote)
  targets() {
    if (this.mode !== 'scan' || this.scanT < 0.6) return [];
    const out = [];
    for (const f of (this.s.finds ? this.s.finds.list : [])) {
      if (f.state !== 'full') continue;
      out.push({ id: `dog-${f.x | 0}-${f.y | 0}`, x: f.x, y: f.y - f.e - 10, icon: f.hidden ? 'paw' : 'dig', state: 'calm' });
    }
    return out;
  }

  destroy() { this.img.destroy(); }
}
