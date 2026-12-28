// Teratorn (Eiszeit, Steppe, Gletscherrand, Küste; plan.md 6d „Teratorn: Fang ‚Landet am Futter‘“, Andre 11. Dezember 2026).
// - Kreist hoch über der Lichtung (seitlich gezeichnet, flaches Oval, klappt an den Wendepunkten um; Schatten am Boden dreht
//   sich mit der Flugrichtung). Dort oben ist er nicht zu holen.
// - Liegt Futter (Futterbeutel, egal was darin ist) in seiner Nähe und Ivy steht weit genug weg (AWAY), kreist er tiefer über
//   dem Futter, gleitet hinunter und landet daneben, auf der Seite weg von Ivy (er schaut zum Futter).
// - Solange er frisst, ist er bereit. Von vorn gesehen (FRONT, bei Bewegung) breitet er die Flügel aus und faucht (Alarm, Ring
//   läuft ab, kostet nur Zeit). Von hinten sieht er sie nie. Kommt Ivy im Alarm weiter heran, fliegt er auf (sanfter Fang weg).
// - Kleine Tiere fürchten ihn (Andre): Pfeifhasen, Enten, Alke und Schneehühner in SMALL_R schrecken auf, wenn er tief fliegt
//   oder am Boden ist. Futter also nicht neben kleine Tiere legen.
// - Wollnashörner mögen ihn nicht (Andre): landet er in RHINO_R eines Nashorns, scharrt es und stürmt auf ihn los; er fliegt
//   auf (kostet nur Zeit). Der Ansturm macht wie immer Krach.
// - In Ivys Schlange fliegt er tief hinter ihr her (wie Papagei und Flughund).
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt } from './sound.js';
import { NEU } from './lab.js';

// Neues Fangsystem (Andre, 27. Dezember 2026; Sinne aus src/lab.js P.teratorn):
// - Futter: frisst in Schüben (BOUT, Kopf unten, abgelenkt = Fenster, Balken), dazwischen reckt er den Kopf und schaut sich um
//   (LOOKUP, Blick schwenkt frei, auch nach hinten). Vielfraß verlängert das Fressen.
// - Sonnenbad: ohne Futter landet er alle SUN_EVERY Sekunden neben einem Findling und breitet die Flügel aus (SUN_T, halb
//   geschlossene Augen = bereit, Balken).
// - Startlauf: erschreckt braucht er Anlauf (Schreckstarre in src/lab.js, FREEZE.teratorn): hüpft schwerfällig, dabei bereit
//   (aufgeschreckt, zählt für Überraschungsangriff), dann hebt er ab.
const BOUT = [2, 3], LOOKUP = [1, 1.5], SUN_EVERY = [50, 70], SUN_T = 8, RUNUP_V = 40;

const HIGH = 170;            // Flughöhe beim Kreisen (Weltpixel über dem Boden)
const LOW = 95;              // Höhe, wenn er über Futter kreist und wartet
const RX = 230, RY = 80;     // Kreisbahn (flaches Oval, wie der Boden)
const LAP = 11;              // Sekunden je Runde
const CENTER_V = 90;         // so schnell wandert der Mittelpunkt seiner Kreisbahn
const NOTICE = 700;          // so weit sieht er Futter (vom Boden unter ihm und von seinem Platz)
const AWAY = 170;            // so weit muss Ivy vom Futter weg sein (Abstand auf dem Boden), dann kommt er herunter
const WAIT = 1.5;            // so lange muss sie dort bleiben
const GLIDE_V = 120;         // Gleitflug zum Landeplatz
const SIDE = 26;             // so weit neben dem Futter landet er
const EAT = [12, 16];        // so lange frisst er (dann ist das Futter weg)
const REST = [2, 4];         // danach steht er noch kurz, dann fliegt er auf
const FRONT = 170;           // so weit sieht er Ivy vor sich (Bewegung)
const MOVING = 0.15;         // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const ALARM_T = 5;           // Alarm: so lange, wenn Ivy stillsteht
const GRACE = 0.8;           // im Alarm: so lange zählt eine Bewegung noch nicht
const FLEE_NEAR = 130;       // im Alarm: so nah heran und bewegt = er fliegt auf
const NOISE_R = 220;         // Krach so nah am Fressenden: Alarm
const SMALL_R = 240;         // so nah schrecken kleine Tiere vor ihm auf
const SMALL_LOW = 120;       // nur wenn er tiefer als so fliegt (oder am Boden ist)
const SMALL_CD = 8;          // je kleines Tier höchstens so oft
const RHINO_R = 300;         // so nah an einem Nashorn gelandet: es stürmt los
const RHINO_HIT = 190;       // stürmt es so nah heran, fliegt er auf
const MAMMOTH_R = 150;       // Mammuts nehmen ihm das Futter weg (herd.js smell): kommt das Mammut so nah, fliegt er auf
const FOLLOW_H = 60;         // Höhe in der Schlange (nur wenn er fliegt, FOLLOW_HOP aus)
const FOLLOW_HOP = true;     // Test 11. Dezember 2026 (Andre): in der Schlange hüpft er am Boden hinterher (halb offene Flügel, ab und zu ein längerer Sprung) statt zu fliegen
const LAND_H = 32;           // Höhe, ab der das Landebild übernimmt (im Bild eingebaut, mal CS)
const LAND_T = 24 / 25, TAKEOFF_T = 24 / 25, SPREAD_T = 12 / 25;   // Bilder / FPS
const TAKEOFF_H = 34;        // Höhe am Ende des Auffliegen-Bilds (mal CS)
const SMALL = new Set(['pika', 'duck', 'auk']);
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);     // Abstand auf dem Boden

export class Teratorns {
  // k: { CS, FPS, calmK }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'teratorn');
    for (const a of this.list) {
      a.home = a.circle || { x: a.x, y: a.y };
      a.ang = Math.random() * Math.PI * 2;
      a.cc = { x: a.home.x, y: a.home.y };      // Mittelpunkt der Kreisbahn (wandert)
      a.lift = HIGH; a.mode = 'soar'; a.modeT = 0; a.head = 0; a.waitT = 0; a.smallT = {};
      this.orbit(a, 0);
      a.shade = scene.sprite('teratorn-shadow', 0, a.x, a.y).setScale(k.CS / scene.RES).setAlpha(0.18).setDepth(-9.6e4);
    }
  }

  ready(a) { return a.state === 'wild' && a.mode === 'eat'; }
  onGround(a) { return ['land', 'eat', 'rest', 'spread', 'alarm'].includes(a.mode); }

  // Krach in der Nähe: am Boden Alarm (kostet nichts), in der Luft egal
  scare(a, x, y, why) {
    if (a.state !== 'wild' || why === 'teratorn' || dist(a, { x, y }) > NOISE_R) return false;
    if (this.s.seq && this.s.seq.a === a) return false;
    if (a.mode === 'eat' || a.mode === 'rest') this.alarm(a);
    return false;
  }

  update(dt) {
    if (!this.list.length) return;
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    for (const a of this.list) {
      if (a.state === 'follow') { this.follow(a, dt); this.drawShade(a); continue; }
      if (a.state !== 'wild') { a.shade.setVisible(false); continue; }
      a.moving = false;
      const busy = s.seq && s.seq.a === a;
      if (!busy) a.modeT += dt;
      if (playing && !s.told.teratorn && dist(g, a) < 600) { s.told.teratorn = true; radio(t(NEU ? 'terIntroNeu' : 'terIntro'), null, () => a.state === 'wild'); }
      const moving = g.still < MOVING, d = iso(g, a);
      if (NEU && a.lab && this.groundNeu(a, dt, busy, playing)) { if (playing) { this.scareSmall(a); this.rhinoCheck(a); } this.drawShade(a); continue; }
      switch (a.mode) {
        case 'soar': case 'circle': {
          // Futter in Sicht? Dann darüber kreisen (tiefer) und warten, bis Ivy weit genug weg ist
          let f = a.fruit && s.fruits.includes(a.fruit) && (!a.fruit.eater || a.fruit.eater === a) ? a.fruit : null;
          if (!f && playing) f = this.findFood(a);
          if (f !== a.fruit) { if (a.fruit && a.fruit.eater === a) a.fruit.eater = null; a.fruit = f; if (f) f.eater = a; }
          a.mode = f ? 'circle' : 'soar';
          const c = f ? f : a.home, h = f ? LOW : HIGH;
          this.moveCenter(a, c, dt);
          a.lift += (h - a.lift) * Math.min(1, dt * 0.6);
          this.orbit(a, dt);
          if (f && playing) {
            a.waitT = iso(g, f) > AWAY ? a.waitT + dt : 0;
            if (a.waitT > WAIT) this.glideIn(a);
          } else if (NEU && a.lab && playing && (a.sunIn = (a.sunIn ?? rnd(SUN_EVERY)) - dt) <= 0) { a.sunIn = rnd(SUN_EVERY); this.glideSun(a); }
          break;
        }
        case 'glide': {
          const f = a.fruit;
          if (!a.sunGlide && (!f || !s.fruits.includes(f) || f.eater !== a)) { this.rise(a); break; }   // ein Mammut war schneller
          const to = a.spot, L = dist(a, to), v = GLIDE_V * dt;
          if (L > 1) { const k2 = Math.min(1, v / L); this.moveTo(a, a.x + (to.x - a.x) * k2, a.y + (to.y - a.y) * k2); }
          a.lift = LAND_H * this.k.CS + (a.glideH - LAND_H * this.k.CS) * Math.min(1, dist(a, to) / a.glideL);
          if (L <= 1.5) { a.x = to.x; a.y = to.y; a.lift = 0; a.mode = 'land'; a.modeT = 0; if (f) a.mirror = f.x > a.x; }
          break;
        }
        case 'land':
          if (a.modeT >= LAND_T && a.sunGlide) { a.sunGlide = false; a.mode = 'sun'; a.modeT = 0; a.modeFor = SUN_T; break; }   // Sonnenbad
          if (a.modeT >= LAND_T && NEU && a.lab) { a.mode = 'eat'; a.modeT = 0; a.modeFor = rnd(BOUT); a.eatLeft = rnd(EAT) * (s.lab ? s.lab.eatK : 1); if (s.lab) s.lab.tastyPop(a); break; }
          if (a.modeT >= LAND_T) {
            a.mode = 'eat'; a.modeT = 0; a.modeFor = rnd(EAT);
            if (playing && tellOnce('terLand')) radio(t('terLand'), null, () => a.mode === 'eat' && a.state === 'wild');
          }
          break;
        case 'eat': case 'rest': {
          if (busy) { a.modeT = Math.min(a.modeT, (a.modeFor || 0) - 0.1); break; }
          const f = a.fruit;
          if (a.mode === 'eat' && (!f || !s.fruits.includes(f))) { a.mode = 'rest'; a.modeT = 0; a.modeFor = rnd(REST); break; }
          if (this.mammothCheck(a)) break;
          if (playing && this.sees(a, g, d, moving)) { this.alarm(a); break; }
          if (a.modeT > a.modeFor) {
            if (a.mode === 'eat') { if (f && s.fruits.includes(f)) s.removeFruit(f); a.fruit = null; a.mode = 'rest'; a.modeT = 0; a.modeFor = rnd(REST); }
            else this.takeoff(a, false);
          }
          break;
        }
        case 'spread': case 'alarm':
          if (!busy && this.mammothCheck(a)) break;
          s.faceTo(a, g, true);
          if (a.mode === 'spread' && a.modeT >= SPREAD_T) a.mode = 'alarm';
          if (playing && !busy && a.modeT > GRACE && moving && d < FLEE_NEAR) { this.takeoff(a, true); break; }
          if (!moving || d > FLEE_NEAR) a.alarmLeft -= dt * this.k.calmK() / ALARM_T;
          if (a.alarmLeft <= 0) {
            a.mode = a.fruit && s.fruits.includes(a.fruit) ? 'eat' : 'rest'; a.modeT = 0; a.modeFor = a.mode === 'eat' ? rnd(EAT) : rnd(REST);
            if (a.fruit) a.mirror = a.fruit.x > a.x;
          }
          break;
        case 'takeoff':
          if (a.modeT >= TAKEOFF_T) { a.lift = TAKEOFF_H * this.k.CS; this.rise(a); }
          break;
      }
      if (playing) { this.scareSmall(a); this.rhinoCheck(a); }
      this.drawShade(a);
    }
  }

  // ---------- neues Fangsystem: am Boden ----------
  groundNeu(a, dt, busy, playing) {
    const s = this.s, g = s.girl;
    if (!['eat', 'look', 'rest', 'sun', 'freeze'].includes(a.mode)) { a.faceAng = undefined; return false; }
    if (busy) { a.modeT = Math.min(a.modeT, (a.modeFor || 1) - 0.1); return true; }
    if (a.mode === 'freeze') {   // Startlauf: schwerfällig hüpfend weg von Ivy (das Abheben macht src/lab.js spookAct)
      a.faceAng = undefined;
      const dx = a.x - g.x, dy = a.y - g.y, l = Math.hypot(dx, dy) || 1, nx = a.x + dx / l * RUNUP_V * dt, ny = a.y + dy / l * RUNUP_V * dt;
      if (s.walkable(nx, ny, 8, null, true)) { a.x = nx; a.y = ny; a.mirror = dx > 0; a.moving = true; }
      return true;
    }
    if (this.mammothCheck(a)) return true;
    const f = a.fruit, food = f && s.fruits.includes(f);
    if (a.mode === 'eat') {
      a.faceAng = undefined;
      if (!food) { a.mode = 'rest'; a.modeT = 0; a.modeFor = rnd(REST); return true; }
      a.eatLeft -= dt;
      if (a.eatLeft <= 0) { s.removeFruit(f); a.fruit = null; a.mode = 'rest'; a.modeT = 0; a.modeFor = rnd(REST); return true; }
      if (a.modeT > a.modeFor) this.lookUp(a);
    } else if (a.mode === 'look') {
      // reckt den Kopf und schaut sich um (Blick schwenkt, auch nach hinten)
      let dA = a.aimAng - a.faceAng; dA = Math.atan2(Math.sin(dA), Math.cos(dA));
      a.faceAng += Math.abs(dA) <= 3 * dt ? dA : Math.sign(dA) * 3 * dt;   // nur der Kopf dreht sich, der Körper bleibt (Andre)
      if (a.modeT > a.modeFor && a.sus <= a.lab.wary) {
        if (food) { a.mode = 'eat'; a.modeT = 0; a.modeFor = rnd(BOUT); a.mirror = f.x > a.x; }
        else { a.mode = 'rest'; a.modeT = 0; a.modeFor = rnd(REST); }
      }
    } else if (a.mode === 'rest') {
      a.faceAng = undefined;
      if (a.modeT > a.modeFor) this.takeoff(a, false);
    } else if (a.mode === 'sun') {
      a.faceAng = undefined;
      if (a.modeT > a.modeFor) this.takeoff(a, false);
    }
    return true;
  }
  // zeigt der Blick mehr als 90° von der Körperrichtung weg?
  looksBack(a) {
    if (a.faceAng === undefined) return false;
    const body = a.mirror ? 0 : Math.PI, r = Math.atan2(Math.sin(a.faceAng - body), Math.cos(a.faceAng - body));
    return Math.abs(r) > Math.PI / 2;
  }
  // Kopf hoch, umschauen (aus dem Fressen; misstrauisch: zu Ivy)
  lookUp(a, toIvy = false) {
    const g = this.s.girl;
    a.mode = 'look'; a.modeT = 0; a.modeFor = rnd(LOOKUP);
    if (a.faceAng === undefined) a.faceAng = a.mirror ? 0 : Math.PI;
    a.aimAng = toIvy ? Math.atan2((g.y - a.y) * 2, g.x - a.x) : Math.random() * Math.PI * 2;
  }
  // Sonnenbad: neben einem Findling landen (weg von Ivy)
  glideSun(a) {
    const s = this.s, g = s.girl;
    const rocks = s.blocks.filter((b) => (b.kind === 'erratic' || b.kind === 'darkrock') && dist(b, g) > 300 && dist(b, a) < 900);
    for (const r of rocks.sort(() => Math.random() - 0.5)) {
      for (const sd of [1, -1]) {
        const p = { x: r.x + sd * (r.r + 26), y: r.y + 4 };
        if (!s.walkable(p.x, p.y, 10, null, true)) continue;
        a.spot = p; a.mode = 'glide'; a.modeT = 0; a.waitT = 0; a.sunGlide = true;
        a.glideH = a.lift; a.glideL = Math.max(1, dist(a, p));
        return;
      }
    }
  }
  // Futter in Sicht, das kein anderes Tier gerade nimmt (das nächste)
  findFood(a) {
    const s = this.s;
    const ok = s.fruits.filter((f) => !f.eater && (dist(f, a) < NOTICE || dist(f, a.home) < NOTICE) && s.walkable(f.x, f.y, 8, null, true));
    return ok.sort((p, q) => dist(p, a) - dist(q, a))[0] || null;
  }
  // Mittelpunkt der Kreisbahn ein Stück zum Ziel
  moveCenter(a, c, dt) {
    const L = dist(a.cc, c);
    if (L < 1) return;
    const k2 = Math.min(1, CENTER_V * dt / L);
    a.cc.x += (c.x - a.cc.x) * k2; a.cc.y += (c.y - a.cc.y) * k2;
  }
  // weiter auf der Kreisbahn
  orbit(a, dt) {
    a.ang += dt * Math.PI * 2 / LAP;
    this.moveTo(a, a.cc.x + RX * Math.cos(a.ang), a.cc.y + RY * Math.sin(a.ang));
  }
  // an einen Punkt (Boden unter ihm); Blickrichtung und Schatten-Richtung aus der Bewegung
  moveTo(a, x, y) {
    const dx = x - a.x, dy = y - a.y;
    if (Math.abs(dx) > 0.05) a.mirror = dx > 0;
    if (Math.hypot(dx, dy) > 0.05) a.head = Math.atan2(dy * 2, dx);    // Richtung auf dem Boden (Iso entzerrt)
    a.x = x; a.y = y; a.moving = true;
  }
  // Gleitflug zum Platz neben dem Futter, auf der Seite weg von Ivy
  glideIn(a) {
    const s = this.s, f = a.fruit, side = s.girl.x > f.x ? -1 : 1;
    let spot = null;
    for (const sd of [side, -side]) { const p = { x: f.x + sd * SIDE, y: f.y + 1 }; if (s.walkable(p.x, p.y, 8, null, true)) { spot = p; break; } }
    if (!spot) return;
    a.spot = spot; a.mode = 'glide'; a.modeT = 0; a.waitT = 0;
    a.glideH = a.lift; a.glideL = Math.max(1, dist(a, spot));
  }
  // zurück in die Höhe (Kreisbahn ab hier, Mittelpunkt wandert zu seinem Platz zurück)
  rise(a) {
    if (a.fruit && a.fruit.eater === a) a.fruit.eater = null;
    a.fruit = null; a.mode = 'soar'; a.modeT = 0; a.waitT = 0;
    a.ang = Math.atan2((a.y - a.home.y) / RY, (a.x - a.home.x) / RX);
    a.cc = { x: a.x - RX * Math.cos(a.ang), y: a.y - RY * Math.sin(a.ang) };
  }
  // sieht er Ivy? Nur bei Bewegung, von vorn und von der Seite. Von hinten (Kegel von 45° auf dem Boden hinter ihm) nie:
  // Anschleichen von hinten klappt bis zum Fang (Andre, 11. Dezember 2026; vorher merkte er sie ganz nah immer, NEAR).
  sees(a, g, d, moving) {
    if (!moving) return false;
    const fx = (g.x - a.x) * (a.mirror ? 1 : -1), fy = (g.y - a.y) * 2;   // fx > 0: vor ihm; fy auf dem Boden gemessen
    if (fx < 0 && -fx > Math.abs(fy)) return false;                       // hinter ihm
    return d < FRONT * this.s.seeK();
  }
  alarm(a) {
    if (a.mode === 'spread' || a.mode === 'alarm') return;
    a.mode = 'spread'; a.modeT = 0; a.alarmLeft = 1;
    this.s.faceTo(a, this.s.girl, true);
    callAt(this.s, 'teratorn_3', a, { vol: 1.1 });
    if (tellOnce('terAlarm')) radio(t('terAlarm'), null, () => (a.mode === 'alarm' || a.mode === 'spread') && a.state === 'wild');
  }
  // auffliegen; byGirl: Ivy war zu nah (sanfter Fang weg)
  takeoff(a, byGirl) {
    if (a.fruit && a.fruit.eater === a) a.fruit.eater = null;
    a.mode = 'takeoff'; a.modeT = 0;
    callAt(this.s, 'teratorn', a, { vol: 0.8 });
    if (byGirl) { a.spooked = true; if (tellOnce('terFled')) this.s.time.delayedCall(900, () => radio(t('terFled'))); }
  }

  // kleine Tiere schrecken auf, wenn er tief fliegt oder am Boden ist (je Tier alle SMALL_CD Sekunden)
  scareSmall(a) {
    const s = this.s;
    if (a.lift > SMALL_LOW && !this.onGround(a)) return;
    let hit = false;
    for (const o of s.animals) {
      if (o.state !== 'wild' || !SMALL.has(o.sp) || dist(o, a) > SMALL_R) continue;
      if ((a.smallT[o.i] || 0) > s.time_) continue;
      a.smallT[o.i] = s.time_ + SMALL_CD;
      s.scare(o, a.x, a.y, 'teratorn');
      hit = true;
    }
    const cats = s.cats;
    if (cats && cats.flocks) for (const F of cats.flocks) if (F.mode === 'peck' && dist(F, a) < SMALL_R) { cats.flushFlock(F, a); hit = true; }
    if (hit && tellOnce('terSmall')) s.time.delayedCall(700, () => radio(t('terSmall')));
  }
  // Mammut will sein Futter (herd.js nimmt es ihm ab, f.eater ist dann das Mammut): kommt es nah, fliegt er auf (kein sanfter Fang verloren)
  mammothCheck(a) {
    const f = a.fruit, m = f && f.eater;
    if (!m || m === a || m.sp !== 'mammoth' || dist(m, a) > MAMMOTH_R) return false;
    a.fruit = null;
    this.takeoff(a, false);
    if (this.s.phase === 'play' && tellOnce('terMammoth')) this.s.time.delayedCall(800, () => radio(t('terMammoth')));
    return true;
  }
  // Nashorn in der Nähe: scharrt und stürmt auf ihn los; kommt es nah, fliegt er auf
  rhinoCheck(a) {
    const s = this.s;
    if (!this.onGround(a) || !s.rhinos) return;
    for (const r of s.animals) {
      if (r.sp !== 'rhino' || r.state !== 'wild') continue;
      if (r.mode === 'charge' && r.target === a && dist(r, a) < RHINO_HIT) {
        this.takeoff(a, false);
        if (tellOnce('terRhino')) s.time.delayedCall(800, () => radio(t('terRhino')));
        return;
      }
      if (dist(r, a) < RHINO_R && ['graze', 'stand', 'stroll'].includes(r.mode) && !(r.coolT > 0) && a.mode !== 'land') s.rhinos.startScrape(r, a);
    }
  }

  // in der Schlange: fliegt tief hinter Ivy her (die Szene bewegt ihn wie alle), auf der Plattform landet er
  follow(a, dt) {
    const s = this.s, onLift = s.inLift(a) && !a.moving;
    const h = onLift || FOLLOW_HOP ? 0 : FOLLOW_H + 3 * Math.sin(s.time_ * 1.4 + a.i);
    a.lift += (h - a.lift) * Math.min(1, dt * 2.5);
  }
  // Schatten am Boden, wenn er in der Luft ist: 16 Richtungen, Bild 0 = Kopf nach „oben“
  drawShade(a) {
    const s = this.s, up = a.lift > 6 && a.state !== 'gone';
    a.shade.setVisible(up && a.seen > 0.01);
    if (!up) return;
    const deg = ((a.head * 180 / Math.PI + 90) % 360 + 360) % 360, fr = Math.round(deg / 22.5) % 16;
    s.show(a.shade, 'teratorn-shadow', fr, false);
    s.at(a.shade, a.x, a.y - s.elev(a.x, a.y)).setDepth(-9.6e4);
  }

  // Bild des Teratorns (nur von vorn; in der Luft gleiten, ab und zu Flügelschlag)
  frame(a) {
    const FPS = this.k.FPS, fr = this.s.time_ * FPS + 11 * a.i;
    const air = () => { const c = (this.s.time_ * 0.25 + a.i * 0.37) % 1; return c > 0.1 && c < 0.2 ? ['teratorn-fly', fr * 0.5] : ['teratorn-glide', fr * 0.5]; };
    if (a.state === 'joy') return ['teratorn-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return ['teratorn-call', Math.min(23, a.callT * FPS)];
    if (a.state === 'follow' && FOLLOW_HOP && a.lift < 8) return a.moving ? ['teratorn-hop', fr] : ['teratorn-idle', fr];
    if (a.state === 'follow') return a.lift > 8 ? (a.moving ? ['teratorn-fly', fr * 0.6] : ['teratorn-glide', fr * 0.5]) : ['teratorn-idle', fr];
    if (a.state === 'wild') {
      if (a.mode === 'land') return ['teratorn-land', Math.min(23, a.modeT / LAND_T * 24)];
      if (a.mode === 'takeoff') return ['teratorn-takeoff', Math.min(23, a.modeT / TAKEOFF_T * 24)];
      if (a.mode === 'spread') return ['teratorn-spreadUp', Math.min(11, a.modeT / SPREAD_T * 12)];
      if (a.mode === 'alarm') return ['teratorn-alarm', fr];
      if (a.mode === 'eat') return ['teratorn-eat', fr * 0.8];
      if (a.mode === 'sun') return ['teratorn-spreadUp', 11];   // Sonnenbad: Flügel ausgebreitet
      if (a.mode === 'look') return [this.looksBack(a) ? 'teratorn-idleLook' : 'teratorn-idle', fr];   // Blick nach hinten: Kopf über die Schulter
      if (a.mode === 'freeze') return ['teratorn-hop', fr * 1.4];   // Startlauf
      if (a.mode === 'rest') return ['teratorn-idle', fr];
      if (a.mode === 'glide') return ['teratorn-glide', fr * 0.5];
      return air();
    }
    return ['teratorn-idle', fr];
  }

  destroy() { for (const a of this.list || []) if (a.shade) a.shade.destroy(); }
}
