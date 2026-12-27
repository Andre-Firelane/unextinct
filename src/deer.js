// Riesenhirsch (Eiszeit, plan.md 6d.2, Andre 11. Dezember 2026): Fang „Ruf antworten“, wie der Polarwolf im Zoo-Spiel
// („Ochs am Berg“), aber ein einzelnes Tier.
// - Grast und bummelt um seinen Platz. Ab und zu röhrt er (Kopf hoch, Augen zu, Dampfwolke, BELLOW_T Sekunden): Dann sieht
//   er nichts, Ivy darf sich bewegen. Wer während des Röhrens nah genug bei ihm ist (S.near), kann ihn aufnehmen (bereit).
// - Hört er auf, schaut er sich um (LOOK_T, noch harmlos: Zeit zum Stehenbleiben). Danach gilt: Bewegt Ivy sich in seiner
//   Sichtweite (SEE, mit Leise-Sohlen kleiner, Nebel und Nacht auch), ist er alarmiert: Kopf hoch, Geweih aufgestellt, stampft;
//   ein Ring über ihm läuft ab (ALARM_T, nur solange Ivy stillsteht). Das kostet nur Zeit (Alarmbereitschaft, 6d.3).
// - Bewegt sie sich im Alarm weiter (nach GRACE), trabt er davon zu einem neuen Platz weg von ihr: sanfter Fang verloren.
//   Führt sein Weg durch Weidengebüsch, verfängt sich sein Geweih (STUCK_T Sekunden fest = bereit, aber nicht mehr sanft).
// - Krach in der Nähe (Mammuts trompeten, Nashorn stürmt) alarmiert ihn auch.
// - Futter lässt ihn kalt.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt, stepAt } from './sound.js';
import { NEU } from './lab.js';

const SEE = 250;            // so weit sieht er Ivy, wenn er nicht röhrt (Kachel-Abstand, y doppelt, wie der Wolf im Zoo; Andre: 330 zu weit, 220 etwas zu nah)
const QUIET_K = 0.55;       // mit Leise-Sohlen nur so weit
const BELLOW_T = 3.2;       // so lange röhrt er (Zeit zum Herankommen)
const LOOK_T = 0.6;         // danach dreht er sich um: so lange darf Ivy noch zum Stehen kommen
const QUIET = [4, 7];       // so lange ist er still zwischen zwei Röhrern
const QUIET_FIRST = [2, 3]; // das erste Mal kürzer
const MOVING = 0.15;        // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const ALARM_T = 5;          // so lange dauert der Alarm, wenn Ivy stillsteht
const GRACE = 0.8;          // im Alarm: so lange nach dem Aufschrecken zählt eine Bewegung noch nicht
const FLEE_D = [320, 440];  // so weit trabt er weg
const TROT_V = 120, WALK = 18;
const STUCK_T = 6;          // so lange hängt er im Weidengebüsch fest
const BUSH_R = 34;          // so nah an einer Weide verfängt sich das Geweih
const HEADX = 52;           // Geweih so weit seitlich vor der Mitte (gezeichnet wird von vorn)
const LOOK_TURN = 1.1, LOOK_HOLD = [1.4, 3.0], LOOK_BACK_HOLD = [2.0, 3.5], HEAD_MAX = 2.7, LOOK_BACK_P = 0.4;   // gezielt nach vorn (±0,9) oder bewusst zurück (2,1–2,7), dort länger   // neues System: Kopf schwenkt (rad/s), hält; höchstens so weit (rad) zur Seite der Körperrichtung
const NOISE_R = 380;        // Krach so nah: Alarm
const ROAM_R = 70;
const GRAZE = [5, 10], STAND = [2, 4];
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export class Deers {
  // k: { CS, FPS, calmK, travel, runTravel }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'deer' && !a.fam);
    for (const a of this.list) {
      a.mode = 'graze'; a.modeT = 0; a.modeFor = rnd(GRAZE) * Math.random();
      a.quietT = rnd(QUIET_FIRST) + Math.random() * 2;    // bis zum nächsten Röhren
      a.home = { x: a.x, y: a.y };
    }
  }

  ready(a) { return a.state === 'wild' && (a.mode === 'bellow' || a.mode === 'stuck'); }
  calm(a) { return a.mode === 'graze' || a.mode === 'stand' || a.mode === 'stroll'; }

  seeR() {
    const s = this.s;
    return SEE * s.seeK() * (s.isQuiet() ? QUIET_K : 1) * (s.isSnow ? 0.7 : 1);   // Schneefall: sieht im Treiben schlecht (6d.5)
  }

  // Krach in der Nähe: Alarm (kostet nur Zeit); im Alarm trabt er davon
  scare(a, x, y) {
    if (a.state !== 'wild' || dist(a, { x, y }) > NOISE_R) return false;
    if (this.calm(a) || a.mode === 'look') { this.alarm(a); return true; }
    if (a.mode === 'bellow' && !(this.s.seq && this.s.seq.a === a)) { this.alarm(a); return true; }
    return false;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.moving = false;
      a.modeT += dt;
      const busy = s.seq && s.seq.a === a;
      const d = Math.hypot(g.x - a.x, (g.y - a.y) * 2), see = this.seeR(), moving = g.still < MOVING;
      // erstes Treffen: Noah erklärt das Röhren
      if (playing && !s.told.deer && dist(g, a) < 460) { s.told.deer = true; radio(t(NEU ? 'deerIntroNeu' : 'deerIntro'), null, () => a.state === 'wild'); }
      if (NEU && a.lab) { this.updateNeu(a, dt, busy, playing); continue; }   // neues Fangsystem: Sinne und Ring aus src/lab.js
      if (this.calm(a)) {
        // still: er sieht Ivy, wenn sie sich bewegt
        if (playing && !busy && moving && d < see) { this.alarm(a); continue; }
        if ((a.quietT -= dt) <= 0 && playing) { this.bellow(a); continue; }
        this.roam(a, dt);
      } else if (a.mode === 'bellow') {
        if (busy) { a.modeT = Math.min(a.modeT, BELLOW_T * 0.6); continue; }   // während der Aufnahme röhrt er weiter
        if (a.modeT >= BELLOW_T) { a.mode = 'look'; a.modeT = 0; s.faceTo(a, g, true); }
      } else if (a.mode === 'look') {
        if (a.modeT >= LOOK_T) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.quietT = rnd(QUIET); }
      } else if (a.mode === 'alarm') {
        s.faceTo(a, g, true);
        if (playing && !busy && a.modeT > GRACE && moving && d < see * 1.15) { this.flee(a); continue; }
        if (!moving || d > see * 1.15) a.alarmLeft -= dt * this.k.calmK() / ALARM_T;
        if (a.alarmLeft <= 0) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.quietT = rnd(QUIET_FIRST); }
      } else if (a.mode === 'flee') this.trot(a, dt);
      else if (a.mode === 'stuck') {
        if (busy) a.modeT -= dt;                    // während der Aufnahme läuft die Zeit nicht ab
        if (a.modeT >= STUCK_T) { a.ignore = a.stuckIn; a.stuckIn = null; a.mode = 'flee'; a.modeT = 0; }
      }
    }
  }

  // neues Fangsystem (Andre, 26. Dezember 2026): sieht und hört weit (src/lab.js P.deer), röhrt ab und zu (blind und taub,
  // das Fenster). Misstrauisch (Ring über der Hälfte): steht still und starrt Ivy an, bis es sich legt. Ring voll: trabt davon.
  updateNeu(a, dt, busy, playing) {
    const s = this.s, g = s.girl;
    if (a.mode === 'graze' || a.mode === 'stand' || a.mode === 'stroll') {
      if ((a.quietT -= dt) <= 0 && playing && !busy) { this.bellow(a); return; }
      if (!busy) this.roam(a, dt);
    } else if (a.mode === 'bellow') {
      if (busy) { a.modeT = Math.min(a.modeT, BELLOW_T * 0.6); return; }   // während der Aufnahme röhrt er weiter
      if (a.modeT >= BELLOW_T) { a.mode = 'look'; a.modeT = 0; a.aimAng = Math.atan2((g.y - a.y) * 2, g.x - a.x); a.fastTurn = true; }
    } else if (a.mode === 'look') {
      if (a.modeT >= LOOK_T) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.quietT = rnd(QUIET); }
    } else if (a.mode === 'alarm') {
      a.aimAng = Math.atan2((g.y - a.y) * 2, g.x - a.x);
      if (a.modeT > 1 && a.sus < a.lab.wary * 0.6) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.quietT = rnd(QUIET_FIRST); }
    } else if (a.mode === 'flee') this.trot(a, dt);
    else if (a.mode === 'stuck') {
      if (busy) a.modeT -= dt;
      if (a.modeT >= STUCK_T) { a.ignore = a.stuckIn; a.stuckIn = null; a.mode = 'flee'; a.modeT = 0; }
    }
    if (!busy) this.look(a, dt);
  }
  // Kopf und Sichtkegel (Andre, 27. Dezember 2026: wie der Papagei-Wächter, aber nur der Kopf dreht sich, der Körper bleibt):
  // schwenkt ruhig zu einem Ziel bis HEAD_MAX zur Seite der Körperrichtung, hält, schwenkt weiter; misstrauisch, im Alarm und
  // nach dem Röhren schnell zu Ivy (steht sie außerhalb des Kopfbereichs, dreht er einmal den Körper); beim Bummeln nach vorn.
  look(a, dt) {
    const s = this.s, g = s.girl;
    if (a.mode === 'flee' || a.mode === 'stuck') { a.faceAng = undefined; return; }
    const body = a.mirror ? 0 : Math.PI, rel = (x) => Math.atan2(Math.sin(x - body), Math.cos(x - body));
    if (a.faceAng === undefined) { a.faceAng = body; a.aimAng = body; a.holdT = rnd(LOOK_HOLD); }
    if (a.mode === 'bellow') return;   // Kopf hoch, blind
    const wary = a.lab && a.sus > a.lab.wary, toIvy = Math.atan2((g.y - a.y) * 2, g.x - a.x);
    if (a.mode === 'stroll' && a.goal) { a.aimAng = a.faceAng = Math.atan2((a.goal.y - a.y) * 2, a.goal.x - a.x); return; }   // läuft: schaut sofort in Laufrichtung (Andre: Kegel zeigte beim Gehen nach hinten)
    else if (wary || a.mode === 'alarm' || a.fastTurn) {
      if (Math.abs(rel(toIvy)) > HEAD_MAX && !a.moving) { a.mirror = g.x > a.x; a.back = false; a.faceAng = a.mirror ? 0 : Math.PI; }   // Ivy hinter ihm: Körper drehen
      a.aimAng = toIvy;
    } else if ((a.holdT -= dt) <= 0) {
      const back = Math.random() < LOOK_BACK_P, side = Math.random() < 0.5 ? -1 : 1;
      a.aimAng = body + (back ? side * rnd([2.1, HEAD_MAX]) : (Math.random() * 2 - 1) * 0.9);
      a.holdT = rnd(back ? LOOK_BACK_HOLD : LOOK_HOLD) + 1;   // + Drehzeit
    }
    const b2 = a.mirror ? 0 : Math.PI, r = Math.atan2(Math.sin(a.aimAng - b2), Math.cos(a.aimAng - b2));
    a.aimAng = b2 + Math.max(-HEAD_MAX, Math.min(HEAD_MAX, r));   // Kopf nur so weit zur Seite
    let d = a.aimAng - a.faceAng;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const turn = LOOK_TURN * (wary || a.fastTurn || a.mode === 'alarm' ? 3 : 1) * dt;
    if (Math.abs(d) <= turn) { a.faceAng = a.aimAng; a.fastTurn = false; } else a.faceAng += Math.sign(d) * turn;
  }
  // misstrauisch (Lab lookUp): Kopf hoch, ein Tritt, starrt Ivy an
  alertNeu(a) {
    if (a.state !== 'wild' || !(a.mode === 'graze' || a.mode === 'stand' || a.mode === 'stroll' || a.mode === 'look')) return;
    a.mode = 'alarm'; a.modeT = 0; a.moving = false; a.goal = null;
    a.aimAng = Math.atan2((this.s.girl.y - a.y) * 2, this.s.girl.x - a.x);
  }
  // bummeln: grasen, stehen, ein Stück um seinen Platz gehen
  roam(a, dt) {
    const s = this.s;
    if (a.mode === 'stroll') {
      const st = s.step(a, a.goal, WALK * dt, false, true);
      if (st > 0.01) { a.moving = true; s.walkFrames(a, st, dt); }
      if (st <= 0.01 || dist(a, a.goal) < 1.5) { a.mode = 'graze'; a.modeT = 0; a.modeFor = rnd(GRAZE) * (s.isNight ? 1.6 : 1); }
    } else if (a.modeT > a.modeFor) {
      if (a.mode === 'graze') { a.mode = 'stand'; a.modeFor = rnd(STAND); }
      else { a.mode = 'stroll'; a.goal = this.spotNear(a.home, ROAM_R * (s.isNight ? 3 : 1)); }   // nachts zieht er zum Grasen ins Offene (6d.5)
      a.modeT = 0;
    }
  }
  spotNear(c, r) {
    const s = this.s;
    for (let k = 0; k < 12; k++) {
      const an = Math.random() * Math.PI * 2, rr = r * (0.3 + 0.7 * Math.random());
      const p = { x: c.x + Math.cos(an) * rr, y: c.y + Math.sin(an) * rr * 0.5 };
      if (s.walkable(p.x, p.y, 14, null, true)) return p;
    }
    return { x: c.x, y: c.y };
  }

  bellow(a) {
    a.mode = 'bellow'; a.modeT = 0; a.modeFor = BELLOW_T; a.moving = false; a.goal = null; a.back = false;   // modeFor: Rest-Balken
    callAt(this.s, 'deer', a, { range: 700, vol: 0.9 });
    if (this.s.phase === 'play' && dist(this.s.girl, a) < 600 && tellOnce('deerBellow')) radio(t('deerBellow'), null, () => a.state === 'wild');
  }

  alarm(a) {
    a.mode = 'alarm'; a.modeT = 0; a.moving = false; a.goal = null; a.back = false; a.alarmLeft = 1;
    this.s.faceTo(a, this.s.girl, true);
    if (tellOnce('deerAlarm')) radio(t('deerAlarm'), null, () => a.mode === 'alarm' && a.state === 'wild');
  }

  // davon: zu einem Platz weg von Ivy (sanfter Fang verloren)
  flee(a) {
    const s = this.s, g = s.girl;
    a.spooked = true;
    const away = Math.atan2(a.y - g.y, a.x - g.x);
    let best = null;
    for (let k = 0; k < 24 && !best; k++) {
      const an = away + (Math.random() - 0.5) * (0.6 + k * 0.1), r = rnd(FLEE_D);
      const p = { x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.5 };
      if (s.walkable(p.x, p.y, 20, null, true) && this.clearRun(a, p)) best = p;
    }
    a.goal = best || this.spotNear(a, 160);
    a.mode = 'flee'; a.modeT = 0; a.walkAcc = 0; a.ignore = null;
    callAt(s, 'deer', a, { vol: 0.5, detune: 200 });
    if (tellOnce('deerFled')) s.time.delayedCall(900, () => radio(t('deerFled')));
  }
  // freie Bahn bis p (Weiden zählen nicht: darin verfängt er sich)
  clearRun(a, p) {
    const s = this.s, l = dist(a, p);
    for (let r = 20; r < l; r += 16) {
      const q = { x: a.x + (p.x - a.x) / l * r, y: a.y + (p.y - a.y) / l * r };
      if (!s.walkable(q.x, q.y, 14, null, true)) return false;
    }
    return true;
  }
  trot(a, dt) {
    const s = this.s, CS = this.k.CS;
    const d = dist(a, a.goal);
    if (d < 4) { a.home = { x: a.x, y: a.y }; a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.quietT = rnd(QUIET); return; }
    const v = Math.min(d, TROT_V * dt), dir = { x: (a.goal.x - a.x) / d, y: (a.goal.y - a.y) / d };
    a.x += dir.x * v; a.y += dir.y * v; a.moving = true;
    a.back = dir.y < -0.35; a.mirror = dir.x > 0;
    a.walkAcc += v / (this.k.runTravel * CS / 8);
    if ((a.stepT = (a.stepT || 0) - dt) <= 0) { a.stepT = 0.28; stepAt(s, 'mammoth', a, 0.35, 900); }
    // Geweih im Weidengebüsch?
    const bush = this.bushAt(a, dir);
    if (bush && bush !== a.ignore) this.stick(a, bush);
  }
  bushAt(a, dir) {
    const hx = a.x + (dir.x >= 0 ? 1 : -1) * HEADX * this.k.CS, hy = a.y;
    for (const b of this.s.blocks) {
      if (b.kind !== 'vwillow' && b.kind !== 'willow' && b.kind !== 'berry') continue;   // Nadelwald: Beerensträucher
      if (Math.hypot(b.x - hx, (b.y - hy) * 2) < BUSH_R) return b;
    }
    return null;
  }
  stick(a, b) {
    a.mode = 'stuck'; a.modeT = 0; a.moving = false; a.stuckIn = b; a.back = false;
    a.mirror = b.x > a.x;
    callAt(this.s, 'deer', a, { vol: 0.6, detune: 300 });
    if (tellOnce('deerStuck')) radio(t('deerStuck'), null, () => a.mode === 'stuck' && a.state === 'wild');
  }

  // neues System: zeigt der Blick (Kegel) mehr als 90° von der Körperrichtung weg, schaut er zurück
  looksBack(a) {
    if (a.faceAng === undefined || a.mode === 'bellow' || a.mode === 'flee' || a.mode === 'stuck') return false;
    const body = a.mirror ? 0 : Math.PI, r = Math.atan2(Math.sin(a.faceAng - body), Math.cos(a.faceAng - body));
    return Math.abs(r) > Math.PI / 2;
  }
  // Bild des Hirschs
  frame(a) {
    const s = this.s, FPS = this.k.FPS, fr = s.time_ * FPS + 17 * a.i;
    if (a.state === 'joy') return ['deer-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return ['deer-bellow', Math.min(23, a.callT * FPS)];   // Ruf beim Aufnehmen: röhren
    if (a.state === 'wild') {
      if (a.mode === 'bellow') {
        // langsam abgespielt: hoch (0–6), röhren (6–19, schleift solange), runter (19–23)
        const p = a.modeT / BELLOW_T, f = p < 0.15 ? p / 0.15 * 6 : p > 0.85 ? 19 + (p - 0.85) / 0.15 * 4 : 6 + ((p - 0.15) / 0.7 * 26) % 13;
        return ['deer-bellow', Math.min(23, f)];
      }
      if (a.mode === 'alarm') return ['deer-alert', Math.min(23, a.modeT * FPS * 0.6)];   // einmal: Kopf hoch, ein Tritt, dann still
      if (a.mode === 'flee') return [a.back ? 'deer-trotBack' : 'deer-trot', a.walkAcc];
      if (a.mode === 'stuck') return ['deer-stuck', fr];
      if (a.mode === 'graze' && !a.moving && !this.looksBack(a)) return ['deer-graze', fr];
      if (!a.moving && !a.back && this.looksBack(a)) return ['deer-idleLook', fr];   // Blick nach hinten: Kopf gespiegelt
    }
    if (a.moving) return [a.back ? 'deer-walkBack' : 'deer-walk', a.walkAcc];
    return [a.back ? 'deer-idleBack' : 'deer-idle', fr];
  }
}
