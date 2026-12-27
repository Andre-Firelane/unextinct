// Säbelzahnkatze (Eiszeit, plan.md 6d.2, Andre 11. Dezember 2026): Fang „Lauern“.
// - Döst auf einem Findling (catrock), schläft aber leicht: Kommt Ivy nah (DOZE_WAKE), faucht sie (Alarm).
// - Danach geht sie auf die Jagd: Beute sind Schneehühner (Deko-Trupp, gehört zur Katze), ein Mammut-Kalb oder ein
//   Riesenhirsch. Sie pirscht bis LURK_D an die Beute heran und **lauert** (geduckt, Blick starr zur Beute). Dann sieht sie nur
//   nach vorn: Von hinten kommt Ivy heran, nah genug = bereit.
// - Ihre Ohren hören nach hinten: Ohne Leise-Sohlen und nicht in einer Mammut-Spur hört sie Ivy unter HEAR. Ein Ohr dreht sich
//   (Warnung). Bewegt Ivy sich weiter, dreht sie sich um und faucht.
// - Fauchen (Alarm): Ring läuft ab, kostet nur Zeit; die Beute in der Nähe schreckt mit auf (Andre). Kommt Ivy im Alarm
//   weiter heran, flieht die Katze (sanfter Fang weg).
// - Lauert sie zu lange (LURK_T), springt sie: Beute stiebt auseinander, die Katze trottet beleidigt zu einem anderen Felsen.
// - Raubtier (6d.3): Läuft sie in der Nähe von Hirsch oder Mammuts herum, schrecken die auf (beim Lauern nicht, sie ist versteckt).
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt, stepAt } from './sound.js';
import { NEU } from './lab.js';

// Neues Fangsystem (Andre, 27. Dezember 2026; Sinne, Ring, Kegel aus src/lab.js P.smilodon):
// - Streift über die Karte, pirscht sich an Beute (Schneehühner, Mammut-Kalb, Hirsch) und lauert. Lauernd ein schmaler Kegel
//   zur Beute; ab und zu schaut sie hoch (GLANCE, auf tieferen Lichtungen öfter): das Fenster zum Anschleichen.
// - Kommt Ivy unbemerkt (Ring unter der Hälfte) bis in Aufnahmeweite, dreht sie sich um und brüllt (ROAR_T): nur dann aufnehmen.
//   Lässt Ivy das Brüllen verstreichen, faucht sie und rennt zu einem anderen Felsen (aufgeschreckt).
// - Ring voll: faucht und rennt zu einem anderen Felsen.
// - Störenfried: unterwegs werden Tiere in ihrer Nähe aufgeregt, schauen zu ihr (nicht zu Ivy) und ziehen manchmal um.
// - In Ivys Schlange: Tiere in der Nähe sehen das Raubtier, ihr Ring füllt sich (die Katze besser zuletzt holen).
// - Schneehühner sind die versteckten Fallen der Eiszeit: blass im Schnee, erst nah zu sehen; tritt Ivy hinein, flattern
//   sie laut auf (Krach für alle ringsum).
const ROAR_T = 2.4, ROAR_K = 0.9;        // so lange brüllt sie; so nah (Anteil der Aufnahmeweite) dreht sie sich um
const GLANCE_T = 3;   // lauernd: in der Mitte schaut sie einmal so lange über die Schulter nach hinten (Andre), sonst nach vorn
const DISTURB_R = 260, RELOC_P = 0.3;   // unterwegs: so nah werden Tiere aufgeregt; so oft ziehen sie dabei um
const LINE_SUS = 0.45;                  // in der Schlange: so viel Verdacht je Sekunde bei Tieren in der Nähe
const FLOCK_HIDE = 170, FLOCK_ALPHA = 0.35, FLOCK_NOISE = 300;   // Schneehühner: erst so nah deutlich; Krach beim Auffliegen

const ROCK_H = 40;          // so hoch liegt sie auf dem Findling (Weltpixel)
const DOZE = [5, 10];       // so lange döst sie am Anfang (Andre 11.12.2026: nicht so viel schlafen, vorher 9–15)
const REST = [3, 6];        // nach der Rückkehr auf den Felsen nur kurz, dann jagt sie wieder
const SNOW_DOZE = 1.2;      // Schneefall: döst etwas länger (vorher 1,6)
const DOZE_WAKE = 95;       // so nah darf Ivy an die Dösende (Abstand mit doppeltem y)
const HUNT_R = 1300;        // so weit sucht sie Beute (vorher 950: der aufgescheuchte Trupp landete oft weiter weg)
const LURK_D = 190;         // so weit vor der Beute legt sie sich auf die Lauer
const LURK_T = [14, 20];    // so lange lauert sie, dann springt sie
const SEE_FRONT = 280;      // beim Lauern: so weit sieht sie nach vorn (Bewegung)
const SEE_NEAR = 110;       // so nah vor ihr: sie sieht Ivy, auch wenn sie stillsteht
const SEE_WALK = 200;       // unterwegs: so weit sieht sie Ivy (Bewegung, wohin sie schaut)
const HEAR = 120;           // beim Lauern: so nah hört sie Ivys Schritte von hinten
const EAR_GRACE = 0.5;      // Ohr dreht sich: so lange darf Ivy noch zum Stehen kommen
const EAR_CALM = 1.6;       // steht Ivy so lange still, lauert sie weiter
const MOVING = 0.15;        // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const ALARM_T = 5;          // Fauchen: so lange, wenn Ivy stillsteht oder Abstand hält
const GRACE = 0.8;          // im Alarm: so lange zählt eine Bewegung noch nicht
const FLEE_NEAR = 170;      // im Alarm: so nah heran und bewegt = sie flieht
const PREY_SCARE = 320;     // Fauchen und Sprung schrecken Beute so weit auf
const PRED_R = 220;         // unterwegs: so nah an Hirsch und Mammuts schrecken die auf
const TRAIL_R = 26;         // so nah an einer Mammut-Spur ist der Schnee festgetreten und still
const WALK = 34, STALK_V = 30, SULK_V = 28, RUN_V = 130;
const POUNCE_T = 2, POUNCE_D = 110;
const SMELL_CD = 20;        // unterwegs: so oft wittert sie dasselbe Tier höchstens
const LINE_CD = 6;          // in der Schlange: so oft schreckt sie dasselbe Tier höchstens auf
const NOISE_R = 320;        // Krach so nah stört Jagd und Dösen
const FLOCK_N = [3, 4];     // Schneehühner je Trupp
const BIRD_FLEE = 60;       // so nah an Ivy hüpfen sie auf und fliegen ein Stück
const CALM_NEU = new Set(['doze', 'roam', 'stalk', 'lurk', 'sulk']);
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const dist2 = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);   // Abstand mit doppeltem y (wie die Sichtweite des Hirschs)

export class Smilodons {
  // k: { CS, FPS, calmK, travel }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'smilodon');
    const spots = (scene.isl && scene.isl.spots) || {};
    this.rocks = (spots.catrock || []).map((p) => ({ x: p.x, y: p.y }));
    this.trails = (spots.paths && spots.paths.lines) || [];
    this.flocks = [];
    for (const a of this.list) {
      a.rockAt = a.rockAt || this.nearestRock(a);
      if (a.rockAt) { a.x = a.rockAt.x - 4; a.y = a.rockAt.y + 3; a.lift = ROCK_H; }
      a.mode = 'doze'; a.modeT = 0; a.modeFor = rnd(DOZE) * (0.4 + 0.6 * Math.random()) * (this.s.isNight ? 0.4 : this.s.isSnow ? SNOW_DOZE : 1);   // nachts wach: döst kaum, pirscht (6d.5)
    }
  }

  // ---------- Findlinge ----------
  nearestRock(p, not = null) {
    let best = null;
    for (const r of this.rocks) if (r !== not && (!best || dist(p, r) < dist(p, best))) best = r;
    return best;
  }
  // ein anderer Felsen, bevorzugt weg von Ivy und von der anderen Katze
  otherRock(a, awayFrom = null) {
    let free = this.rocks.filter((r) => r !== a.rockAt && !this.list.some((o) => o !== a && o.rockAt === r));
    const clear = free.filter((r) => this.clearRun(a, this.rockFoot(r)));   // nicht übers Eis oder durch Felsen
    if (clear.length) free = clear;
    if (!free.length) return a.rockAt;
    const score = (r) => (awayFrom ? dist(r, awayFrom) : 0) - dist(a, r) * 0.3 + Math.random() * 120;
    return free.reduce((b, r) => (score(r) > score(b) ? r : b), free[0]);
  }
  // Platz am Fuß des Felsens (zum Hinauf- und Herunterspringen)
  rockFoot(r) { return { x: r.x - 4, y: r.y + 3 }; }

  // ---------- Schneehühner (Deko-Beute) ----------
  addFlock(a) {
    const s = this.s;
    let c = null;
    for (let k = 0; k < 40 && !c; k++) {
      const an = Math.random() * Math.PI * 2, r = 300 + Math.random() * 260;
      const p = { x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.5 };
      if (s.walkable(p.x, p.y, 20) && dist(p, s.girl) > 260 && (!a.rockAt || this.clearRun(this.rockFoot(a.rockAt), p))) c = p;
    }
    if (!c) return;
    const n = Math.round(rnd(FLOCK_N)), birds = [];
    for (let i = 0; i < n; i++) {
      const b = { dx: (Math.random() - 0.5) * 50, dy: (Math.random() - 0.5) * 22, ph: Math.random(), mirror: Math.random() < 0.5, lift: 0, x: 0, y: 0 };
      b.img = s.sprite('ptarmigan-idle', 0, c.x, c.y).setScale(this.k.CS / s.RES);
      birds.push(b);
    }
    this.flocks.push({ x: c.x, y: c.y, birds, mode: 'peck', t: 0 });
  }
  // Trupp zur Katze holen: fliegt zu einem Platz 300–550 von ihr entfernt; gibt es keinen Trupp, kommt ein neuer
  recallFlock(a) {
    const s = this.s;
    let F = this.flocks.filter((q) => q.mode === 'peck').sort((p, q) => dist(p, a) - dist(q, a))[0];
    if (!F) { const n = this.flocks.length; this.addFlock(a); return this.flocks.length > n; }
    for (let k = 0; k < 40; k++) {
      const an = Math.random() * Math.PI * 2, r = 300 + Math.random() * 250;
      const p = { x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.5 };
      if (!s.walkable(p.x, p.y, 20) || dist(p, s.girl) < 260) continue;
      F.mode = 'fly'; F.t = 0; F.from = { x: F.x, y: F.y }; F.goal = p; F.dur = Math.max(1.6, dist(F, p) / 220);
      return true;
    }
    return false;
  }
  flushFlock(F, from) {
    if (F.mode === 'fly') return;
    const s = this.s, away = Math.atan2(F.y - from.y, F.x - from.x);
    let goal = null;
    for (let k = 0; k < 30 && !goal; k++) {
      const an = away + (Math.random() - 0.5) * 1.6, r = 380 + Math.random() * 300;
      const p = { x: F.x + Math.cos(an) * r, y: F.y + Math.sin(an) * r * 0.5 };
      if (s.walkable(p.x, p.y, 20) && this.list.some((c) => c.state === 'wild' && c.rockAt && dist(p, c.rockAt) < HUNT_R * 0.7 && this.clearRun(this.rockFoot(c.rockAt), p))) goal = p;
    }
    for (let k = 0; k < 30 && !goal; k++) {
      const an = away + (Math.random() - 0.5) * 2, r = 300 + Math.random() * 300, p = { x: F.x + Math.cos(an) * r, y: F.y + Math.sin(an) * r * 0.5 };
      if (s.walkable(p.x, p.y, 20)) goal = p;
    }
    if (!goal) goal = { x: F.x, y: F.y };
    F.mode = 'fly'; F.t = 0; F.from = { x: F.x, y: F.y }; F.goal = goal; F.dur = Math.max(1.6, dist(F, goal) / 220);
  }
  updateFlocks(dt) {
    const s = this.s, g = s.girl;
    for (const F of this.flocks) {
      F.t += dt;
      if (F.mode === 'fly') {
        const p = Math.min(1, F.t / F.dur);
        F.x = F.from.x + (F.goal.x - F.from.x) * p; F.y = F.from.y + (F.goal.y - F.from.y) * p;
        for (const b of F.birds) { b.lift = 70 * Math.sin(Math.PI * p) + 10 * Math.min(1, p * 6) * (1 - p); b.mirror = F.goal.x > F.from.x; }
        if (p >= 1) { F.mode = 'peck'; F.t = 0; for (const b of F.birds) b.lift = 0; }
      } else if (dist2(F, g) < BIRD_FLEE * 2 && s.phase === 'play') {
        this.flushFlock(F, g);
        if (NEU) s.makeNoise(F.x, F.y, 'birds', FLOCK_NOISE);   // hineingetappt: lautes Flattern weckt alle ringsum
      }
      const hide = NEU && F.mode === 'peck' ? Math.min(1, FLOCK_ALPHA + (1 - FLOCK_ALPHA) * Math.max(0, 1 - (dist2(F, g) - 60) / FLOCK_HIDE)) : 1;   // im Schnee kaum zu sehen
      for (const b of F.birds) {
        b.x = F.x + b.dx; b.y = F.y + b.dy;
        const key = F.mode === 'fly' ? 'ptarmigan-fly' : 'ptarmigan-idle';
        s.show(b.img, key, (s.time_ * this.k.FPS * (F.mode === 'fly' ? 1.6 : 1)) + b.ph * 48, b.mirror);
        s.at(b.img, b.x, b.y - s.elev(b.x, b.y) - b.lift).setDepth(s.depthOf(b) + (b.lift ? 0.6 : 0)).setAlpha(hide);
      }
    }
  }

  // ---------- Regeln ----------
  ready(a) { return a.state === 'wild' && (a.mode === 'lurk' || a.mode === 'ear'); }

  // Krach in der Nähe: Jagd abgebrochen, Dösende wacht auf und schaut sich um (kostet nichts)
  scare(a, x, y) {
    if (a.state !== 'wild' || dist(a, { x, y }) > NOISE_R) return false;
    if (a.mode === 'lurk' || a.mode === 'ear' || a.mode === 'stalk') { this.sulk(a); return false; }
    if (a.mode === 'doze') { a.modeT = a.modeFor; }
    return false;
  }

  // Ivy in einer Mammut-Spur (festgetrampelt, still; plan.md 6d.3)?
  onTrail(p) {
    for (const L of this.trails) for (let i = 1; i < L.length; i++) {
      const A = L[i - 1], B = L[i], dx = B.x - A.x, dy = B.y - A.y, l2 = dx * dx + dy * dy || 1;
      const u = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.y - A.y) * dy) / l2));
      if (Math.hypot(p.x - A.x - dx * u, p.y - A.y - dy * u) < TRAIL_R) return true;
    }
    return false;
  }

  // Beute in Reichweite: Schneehühner am Boden, Mammut-Kalb, Riesenhirsch (wild, ruhig)
  findPrey(a) {
    const s = this.s, list = [];
    for (const F of this.flocks) if (F.mode === 'peck') list.push({ kind: 'flock', ref: F, x: F.x, y: F.y });
    for (const o of s.animals) {
      if (o.state !== 'wild') continue;
      if ((o.sp === 'mammoth' && o.calf) || (o.sp === 'deer' && ['graze', 'stand', 'stroll'].includes(o.mode))) list.push({ kind: o.sp, ref: o, x: o.x, y: o.y });
    }
    // die nächste Beute, zu der es einen Lauerplatz mit freier Bahn gibt
    const ok = list.filter((p) => dist(a, p) < HUNT_R).sort((p, q) => dist(a, p) - dist(a, q));
    const keep = a.prey;
    for (const p of ok) { a.prey = p; if (this.lurkSpot(a)) { a.prey = keep; return p; } }
    a.prey = keep;
    return null;
  }
  preyGone(a) {
    const p = a.prey;
    if (!p) return true;
    if (p.kind === 'flock') return p.ref.mode !== 'peck';
    return p.ref.state !== 'wild' || (p.ref.sp === 'deer' && (p.ref.mode === 'flee' || p.ref.mode === 'alarm'));
  }
  preyPos(a) { return a.prey.kind === 'flock' ? { x: a.prey.ref.x, y: a.prey.ref.y } : { x: a.prey.ref.x, y: a.prey.ref.y }; }

  // Beute in der Nähe aufschrecken: Schneehühner fliegen, Mammuts bilden den Kreis, Hirsch alarmiert
  scarePrey(a, r = PREY_SCARE) {
    const s = this.s;
    for (const F of this.flocks) if (dist(F, a) < r) this.flushFlock(F, a);
    for (const o of s.animals) if (o.state === 'wild' && o !== a && (o.sp === 'mammoth' || o.sp === 'deer') && dist(o, a) < r) s.scare(o, a.x, a.y, 'cat');
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    // Schneehühner erst im ersten Bild anlegen (vorher kennt die Szene die Hindernisse noch nicht)
    if (!this.flocked) { this.flocked = true; for (const a of this.list) this.addFlock(a); }
    this.updateFlocks(dt);
    // in Ivys Schlange bleibt sie ein Raubtier (6d.3): Hirsch und Mammuts in der Nähe laufen sofort davon (je Tier alle LINE_CD s)
    if (NEU && playing) this.lineNeu(dt);
    if (!NEU && playing) for (const c of this.list) if (c.state === 'follow') for (const o of s.animals) {
      if (o.state !== 'wild' || !(o.sp === 'deer' || (o.sp === 'mammoth' && !o.calf)) || dist(o, c) > PRED_R * (this.s.fog ? 0.7 : 1)) continue;   // Nebel: Beute merkt sie später
      if ((o.catT || 0) > s.time_) continue;
      o.catT = s.time_ + LINE_CD;
      // sie laufen sofort davon (kein sanfter Fang mehr), solange die Katze dabei ist
      if (o.sp === 'deer') { if (o.mode !== 'flee') s.deers.flee(o); }
      else if (o.herdRef && o.herdRef.mode !== 'flee') s.herds.flee(o.herdRef, c);
      if (tellOnce('smiLine')) s.time.delayedCall(700, () => radio(t('smiLine')));
    }
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.moving = false;
      const busy = s.seq && s.seq.a === a;
      if (!busy) a.modeT += dt;
      const d = dist2(g, a), moving = g.still < MOVING;
      if (playing && !s.told.smilodon && dist(g, a) < 520) { s.told.smilodon = true; radio(t(NEU ? 'smiIntroNeu' : 'smiIntro'), null, () => a.state === 'wild'); }
      if (NEU && a.lab) { this.updateNeu(a, dt, busy, playing); continue; }
      // vom Felsen herunter (springen), sobald sie losgeht
      if (a.lift && !['doze', 'hiss'].includes(a.mode)) a.lift = Math.max(0, a.lift - dt * 160);
      switch (a.mode) {
        case 'doze':
          if (playing && !busy && d < DOZE_WAKE) { this.hiss(a); break; }
          if (a.modeT > a.modeFor && playing) this.hunt(a);
          break;
        case 'stalk': {
          if (this.preyGone(a)) { this.sulk(a); break; }
          if (playing && !busy && this.sees(a, g, SEE_WALK, moving)) { this.hiss(a); break; }
          if (!a.goal || (a.goalT = (a.goalT || 0) - dt) <= 0) { a.goal = this.lurkSpot(a); a.goalT = 1.5; }
          if (!a.goal || this.walk(a, a.goal, STALK_V, dt) || a.modeT > 25) this.lurk(a);
          break;
        }
        case 'lurk': case 'ear': {
          if (this.preyGone(a)) { this.sulk(a); break; }
          s.faceTo(a, this.preyPos(a), true);
          if (busy) break;
          const front = Math.sign(g.x - a.x) === (a.mirror ? 1 : -1);
          if (playing && front && (d < SEE_NEAR || (moving && d < SEE_FRONT))) { this.hiss(a); break; }
          const heard = playing && !front && moving && d < HEAR && !s.isQuiet() && !this.onTrail(g);
          if (a.mode === 'lurk') {
            if (heard) { a.mode = 'ear'; a.earT = 0; a.calmT = 0; if (tellOnce('smiEar')) radio(t('smiEar'), null, () => a.mode === 'ear'); }
            else if (a.modeT > a.lurkFor) this.pounce(a);
          } else {
            a.earT += dt;
            if (heard && a.earT > EAR_GRACE) { this.hiss(a); break; }
            a.calmT = moving ? 0 : a.calmT + dt;
            if (a.calmT > EAR_CALM) a.mode = 'lurk';
          }
          if (a.mode === 'lurk' && tellOnce('smiLurk') && dist(g, a) < 700) radio(t('smiLurk'), null, () => a.mode === 'lurk' && a.state === 'wild');
          break;
        }
        case 'pounce': {
          const p = Math.min(1, a.modeT / POUNCE_T), jump = p > 0.35 && p < 0.75;
          if (jump) { const dir = a.mirror ? 1 : -1, nx = a.x + dir * POUNCE_D / (POUNCE_T * 0.4) * dt; if (s.walkable(nx, a.y, 6, null, true)) a.x = nx; }   // nicht ins Wasser springen
          if (!a.pounced && p > 0.5) { a.pounced = true; this.scarePrey(a, PREY_SCARE); }
          if (p >= 1) this.sulk(a);
          break;
        }
        case 'hiss':
          s.faceTo(a, g, true);
          if (playing && !busy && a.modeT > GRACE && moving && d < FLEE_NEAR) { this.flee(a); break; }
          if (!moving || d > FLEE_NEAR) a.alarmLeft -= dt * this.k.calmK() / ALARM_T;
          if (a.alarmLeft <= 0) this.sulk(a);
          break;
        case 'sulk': case 'flee': case 'roam': {
          const foot = this.rockFoot(a.rockAt);
          if (this.walk(a, foot, a.mode === 'flee' ? RUN_V : a.mode === 'sulk' ? SULK_V : WALK, dt)) {
            if (a.stuck && dist(a, foot) > 12) {   // kommt nicht hin: anderer Felsen, sonst döst sie, wo sie ist
              const r2 = this.otherRock(a); a.routeTo = null;
              if (r2 !== a.rockAt) { a.rockAt = r2; break; }
              a.mode = 'doze'; a.modeT = 0; a.modeFor = rnd(REST); a.lift = 0; a.back = false; break;
            }
            a.x = foot.x; a.y = foot.y; a.mode = 'doze'; a.modeT = 0; a.modeFor = rnd(REST) * (this.s.isNight ? 0.4 : this.s.isSnow ? SNOW_DOZE : 1);   // Schneefall: döst etwas länger
            a.lift = ROCK_H; a.back = false;
          }
          break;
        }
      }
      // unterwegs (nicht beim Lauern): Hirsch und Mammuts in der Nähe wittern sie
      // je Tier höchstens alle SMELL_CD s: sonst hielt eine Katze, die nach dem Abbruch in der Nähe herumlief, den Hirsch
      // dauerhaft im Alarm, und weil alarmierte Beute nicht zählt, kam sie selbst nie zum Lauern (Andre, 11. Dezember 2026, nachts)
      if (playing && a.moving && a.mode !== 'stalk') for (const o of s.animals)
        if (o.state === 'wild' && (o.sp === 'deer' || (o.sp === 'mammoth' && !o.calf)) && dist(o, a) < PRED_R * (s.fog ? 0.7 : 1) && (o.smellT || 0) < s.time_) {
          o.smellT = s.time_ + SMELL_CD;
          s.scare(o, a.x, a.y, 'cat');
        }
      if (a.moving && (a.stepT = (a.stepT || 0) - dt) <= 0) { a.stepT = 0.4; if (a.mode === 'flee') stepAt(s, 'mammoth', a, 0.2, 1200); }
    }
  }

  // ---------- neues Fangsystem ----------
  updateNeu(a, dt, busy, playing) {
    const s = this.s, g = s.girl;
    if (a.lift && !['doze', 'hiss'].includes(a.mode)) a.lift = Math.max(0, a.lift - dt * 160);
    if (busy) { if (a.mode === 'roar') a.modeT = Math.min(a.modeT, ROAR_T * 0.5); return; }   // Aufnahme: brüllt weiter
    if (a.mode !== 'lurk') { a.faceAng = undefined; a.glanceT = 0; }
    // unbemerkt nah genug: umdrehen und brüllen
    if (playing && CALM_NEU.has(a.mode) && a.sus < a.lab.wary && dist(g, a) < s.recR(a) * ROAR_K) { this.roar(a); return; }
    switch (a.mode) {
      case 'doze': if (a.modeT > a.modeFor && playing) this.hunt(a); break;
      case 'stalk':
        if (this.preyGone(a)) { this.sulk(a); break; }
        if (!a.goal || (a.goalT = (a.goalT || 0) - dt) <= 0) { a.goal = this.lurkSpot(a); a.goalT = 1.5; }
        if (!a.goal || this.walk(a, a.goal, STALK_V, dt) || a.modeT > 25) this.lurk(a);
        break;
      case 'lurk': {
        if (this.preyGone(a)) { this.sulk(a); break; }
        const pp = this.preyPos(a);
        s.faceTo(a, pp, true);
        // in der Mitte des Lauerns: einmal über die Schulter nach hinten schauen (GLANCE_T), sonst starr zur Beute
        const g0 = (a.lurkFor - GLANCE_T) / 2, toPrey = Math.atan2((pp.y - a.y) * 2, pp.x - a.x);
        a.glanceT = a.modeT >= g0 && a.modeT < g0 + GLANCE_T ? g0 + GLANCE_T - a.modeT : 0;
        if (a.glanceT > 0 && a.glanceAng === undefined) a.glanceAng = toPrey + Math.PI + (Math.random() - 0.5) * 0.8;   // nach hinten, etwas zur Seite
        if (!(a.glanceT > 0)) a.glanceAng = undefined;
        a.faceAng = a.glanceT > 0 ? a.glanceAng : toPrey;
        if (a.modeT > a.lurkFor) this.pounce(a);
        break;
      }
      case 'pounce': {
        const p = Math.min(1, a.modeT / POUNCE_T), jump = p > 0.35 && p < 0.75;
        if (jump) { const dir = a.mirror ? 1 : -1, nx = a.x + dir * POUNCE_D / (POUNCE_T * 0.4) * dt; if (s.walkable(nx, a.y, 6, null, true)) a.x = nx; }
        if (!a.pounced && p > 0.5) { a.pounced = true; this.scarePrey(a, PREY_SCARE); }
        if (p >= 1) this.sulk(a);
        break;
      }
      case 'roar':
        s.faceTo(a, g, true);
        if (a.modeT > ROAR_T) { a.spooked = true; a.spookShown = false; a.noticed = true; this.hissNeu(a); }   // verpasst: faucht und geht
        break;
      case 'hiss':
        s.faceTo(a, g, true);
        if (a.modeT > 0.8) this.flee(a);
        break;
      case 'sulk': case 'flee': case 'roam': {
        const foot = a.rockAt && this.rockFoot(a.rockAt);
        // kommt sie nicht hin (Hindernis, kein Weg) oder dauert es zu lange: döst, wo sie ist (Andre: lief nach dem Schreck endlos)
        const giveUp = () => { a.mode = 'doze'; a.modeT = 0; a.modeFor = rnd(REST); a.lift = 0; a.back = false; a.moving = false; a.routeTo = null; a.tries = 0; };
        if (!foot || a.modeT > 18) { giveUp(); break; }
        if (this.walk(a, foot, a.mode === 'flee' ? RUN_V : a.mode === 'sulk' ? SULK_V : WALK, dt)) {
          if (a.stuck && dist(a, foot) > 12) {
            const r2 = this.otherRock(a); a.routeTo = null;
            if (r2 !== a.rockAt && (a.tries = (a.tries || 0) + 1) <= 2) { a.rockAt = r2; break; }
            giveUp(); break;
          }
          a.x = foot.x; a.y = foot.y; a.mode = 'doze'; a.modeT = 0; a.modeFor = rnd(REST) * (s.isNight ? 0.4 : s.isSnow ? SNOW_DOZE : 1);
          a.lift = ROCK_H; a.back = false; a.tries = 0;
        }
        break;
      }
    }
    if (playing) this.disturb(a);
    if (a.moving && (a.stepT = (a.stepT || 0) - dt) <= 0) { a.stepT = 0.4; if (a.mode === 'flee') stepAt(s, 'mammoth', a, 0.2, 1200); }
  }
  roar(a) {
    a.mode = 'roar'; a.modeT = 0; a.modeFor = ROAR_T; a.moving = false; a.goal = null; a.back = false; a.faceAng = undefined;
    this.s.faceTo(a, this.s.girl, true);
    callAt(this.s, 'rhino', a, { vol: 0.9, detune: 400 });   // eigener Brüll-Ton fehlt noch
    if (tellOnce('smiRoar')) radio(t('smiRoar'), null, () => a.mode === 'roar' && a.state === 'wild');
  }
  // Ring voll (src/lab.js spookAct) oder Brüllen verpasst: faucht kurz, dann rennt sie zu einem anderen Felsen
  hissNeu(a) {
    a.mode = 'hiss'; a.modeT = 0; a.moving = false; a.back = false; a.prey = null; a.faceAng = undefined;
    this.s.faceTo(a, this.s.girl, true);
    callAt(this.s, 'rhino', a, { vol: 0.6, detune: 700 });
    this.scarePrey(a);
  }
  // Störenfried: unterwegs (nicht lauernd, nicht dösend) werden Tiere ringsum aufgeregt, schauen zu ihr, ziehen manchmal um
  disturb(a) {
    const s = this.s, L = s.lab;
    if (!L || !(a.moving || a.mode === 'pounce' || a.mode === 'hiss')) return;
    for (const o of L.list) {
      if (o === a || o.sp === 'smilodon' || o.state !== 'wild' || dist(o, a) > DISTURB_R * (s.fog ? 0.7 : 1)) continue;
      L.agitate(o);
      o.catWatch = { x: a.x, y: a.y, until: s.time_ + 3 };
      if ((o.catRelT || 0) < s.time_) {
        o.catRelT = s.time_ + SMELL_CD;
        if (Math.random() < RELOC_P && L.calm(o) && !['mammoth', 'deer', 'parrot', 'flyingfox', 'tortoise'].includes(o.sp) && o.lab.reloc) L.relocate(o);
      }
    }
  }
  // in Ivys Schlange: Tiere in der Nähe sehen das Raubtier (Ring füllt sich, aufgeregt, schauen zur Katze)
  lineNeu(dt) {
    const s = this.s, L = s.lab;
    if (!L) return;
    for (const c of this.list) {
      if (c.state !== 'follow') continue;
      for (const o of L.list) {
        if (o.sp === 'smilodon' || o.state !== 'wild' || !L.calm(o) || dist(o, c) > PRED_R * (s.fog ? 0.7 : 1)) continue;
        L.agitate(o); L.notice(o);
        o.catWatch = { x: c.x, y: c.y, until: s.time_ + 1 };
        o.sus = Math.min(1, o.sus + LINE_SUS * o.lab.fill * dt);
        if (o.sus >= 1) L.spook(o);
        if (tellOnce('smiLine')) s.time.delayedCall(700, () => radio(t('smiLine')));
      }
    }
  }

  // Lauerplatz: LURK_D vor der Beute, auf ihrer Seite, auf begehbarem Boden und mit freier Bahn dorthin (nie aufs Eis)
  lurkSpot(a) {
    const s = this.s, pp = this.preyPos(a), side = Math.sign(a.x - pp.x) || 1;
    let best = null, bd = Infinity;
    for (const off of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]) {
      const an = (side > 0 ? 0 : Math.PI) + off, L = LURK_D * (this.s.fog ? 0.7 : 1), q = { x: pp.x + Math.cos(an) * L, y: pp.y + Math.sin(an) * L * 0.5 };   // Nebel: pirscht näher heran
      if (!s.walkable(q.x, q.y, 14, null, true)) continue;   // freie Bahn nicht nötig: sie hat eine Wegsuche (walk)
      const k = dist(a, q);
      if (k < bd) { bd = k; best = q; }
    }
    return best;
  }
  clearRun(a, p) {
    const s = this.s, l = dist(a, p);
    for (let r = 44; r < l - 30; r += 14) {   // Anfang und Ende auslassen: dort liegt ihr eigener Felsen
      const q = { x: a.x + (p.x - a.x) / l * r, y: a.y + (p.y - a.y) / l * r };
      if (!s.walkable(q.x, q.y, 10, null, true)) return false;
    }
    return true;
  }
  // sieht sie Ivy? (unterwegs: nur in Blickrichtung und wenn Ivy sich bewegt, ganz nah immer)
  sees(a, g, r, moving) {
    const d = dist2(g, a), front = Math.sign(g.x - a.x) === (a.mirror ? 1 : -1);
    return d < SEE_NEAR * 0.8 || (front && moving && d < r * this.s.seeK());
  }
  // ein Stück zum Ziel; true, wenn angekommen
  // Weg um Wasser und Felsen herum (Wegsuche der Herde, src/herd.js); nie einen Schritt aufs Wasser (Andre 11.12.2026: lief
  // übers Wasser). a.stuck: kam nicht weiter (dann ist sie nicht angekommen)
  walk(a, goal, v, dt) {
    const s = this.s;
    if (!a.routeTo || Math.hypot(a.routeTo.x - goal.x, a.routeTo.y - goal.y) > 2) { a.routeTo = { x: goal.x, y: goal.y }; a.route = s.herds.path(a, goal) || [goal]; }
    let next = a.route[0];
    while (next && dist(a, next) < 3 && a.route.length > 1) { a.route.shift(); next = a.route[0]; }
    const ox = a.x, oy = a.y, wasOk = s.walkable(ox, oy, 6, null, true);
    let st = s.step(a, next || goal, v * dt, false, true);
    if (st > 0.01 && wasOk && !s.walkable(a.x, a.y, 6, null, true)) { a.x = ox; a.y = oy; st = 0; }
    a.stuck = st <= 0.01 && dist(a, goal) >= 4;
    if (st > 0.01) {
      a.moving = true;
      a.walkAcc += st / (((a.mode === 'flee' ? this.k.runTravel : a.mode === 'stalk' ? this.k.stalkTravel : a.mode === 'sulk' ? this.k.sulkTravel : this.k.travel)) * this.k.CS / (a.mode === 'flee' ? 8 : 12));
    }
    return dist(a, goal) < 4 || st <= 0.01;
  }

  hunt(a) {
    const prey = this.findPrey(a);
    a.back = false;
    if (!prey) {
      // keine Beute in Reichweite: der Trupp Schneehühner kommt in ihre Nähe (fehlt er, ein neuer), sie döst kurz und jagt
      // dann (Andre 11.12.2026: pendelte sonst nur zwischen Felsen und lauerte nie)
      if (this.recallFlock(a)) { a.mode = 'doze'; a.modeT = 0; a.modeFor = rnd(REST); return; }
      a.rockAt = this.otherRock(a); a.mode = 'roam'; a.modeT = 0; return;
    }
    a.prey = prey;
    const q = this.lurkSpot(a);
    if (!q) { a.prey = null; a.rockAt = this.otherRock(a); a.mode = 'roam'; a.modeT = 0; return; }
    a.goal = q; a.goalT = 1.5; a.mode = 'stalk'; a.modeT = 0;
  }
  lurk(a) {
    a.mode = 'lurk'; a.modeT = 0; a.lurkFor = rnd(LURK_T); a.moving = false; a.back = false; a.pounced = false;
    this.s.faceTo(a, this.preyPos(a), true);
  }
  pounce(a) {
    a.mode = 'pounce'; a.modeT = 0; a.pounced = false; a.back = false;
    if (tellOnce('smiPounce') && dist(this.s.girl, a) < 700) this.s.time.delayedCall(900, () => radio(t('smiPounce')));
  }
  hiss(a) {
    a.mode = 'hiss'; a.modeT = 0; a.alarmLeft = 1; a.moving = false; a.back = false; a.prey = null;
    this.s.faceTo(a, this.s.girl, true);
    callAt(this.s, 'rhino', a, { vol: 0.6, detune: 700 });   // eigener Fauch-Ton fehlt noch
    this.scarePrey(a);
    if (tellOnce('smiHiss')) radio(t('smiHiss'), null, () => a.mode === 'hiss' && a.state === 'wild');
  }
  sulk(a) {
    a.mode = 'sulk'; a.modeT = 0; a.prey = null; a.rockAt = this.otherRock(a, this.s.girl);
  }
  flee(a) {
    a.spooked = true; a.mode = 'flee'; a.modeT = 0; a.prey = null; a.rockAt = this.otherRock(a, this.s.girl);
    if (tellOnce('smiFled')) this.s.time.delayedCall(900, () => radio(t('smiFled')));
  }

  // Bild der Katze
  frame(a) {
    if (a.state === 'wild' && a.mode === 'roar') return ['smilodon-hiss', Math.min(23, a.modeT * this.k.FPS * 0.6)];   // brüllt Ivy an
    if (a.state === 'wild' && a.mode === 'lurk' && a.glanceT > 0) return GLANCE_T - a.glanceT < 0.25 ? ['smilodon-lurkEar', Math.min(11, (GLANCE_T - a.glanceT) * this.k.FPS * 2)] : ['smilodon-lurkLook', this.s.time_ * this.k.FPS];   // Ohr zuckt, dann Kopf hoch über die Schulter
    const s = this.s, FPS = this.k.FPS, fr = s.time_ * FPS + 13 * a.i;
    if (a.state === 'joy') return ['smilodon-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return ['smilodon-hiss', Math.min(23, a.callT * FPS)];   // Ruf beim Aufnehmen: faucht
    if (a.state === 'wild') {
      if (a.mode === 'doze') return ['smilodon-doze', fr];
      if (a.mode === 'lurk') return ['smilodon-lurk', fr];
      if (a.mode === 'ear') return ['smilodon-lurkEar', Math.min(11, a.earT * FPS)];
      if (a.mode === 'hiss') return ['smilodon-hiss', Math.min(23, a.modeT * FPS)];
      if (a.mode === 'pounce') return ['smilodon-pounce', Math.min(23, a.modeT / POUNCE_T * 24)];
      if (a.mode === 'stalk') return a.moving ? ['smilodon-stalk', a.walkAcc] : ['smilodon-lurk', fr];
      if (a.mode === 'flee') return [a.back ? 'smilodon-runBack' : 'smilodon-run', a.walkAcc];
      if (a.mode === 'sulk' && a.moving) return [a.back ? 'smilodon-sulkBack' : 'smilodon-sulk', a.walkAcc];
    }
    if (a.moving) return [a.back ? 'smilodon-walkBack' : 'smilodon-walk', a.walkAcc];
    return [a.back ? 'smilodon-idleBack' : 'smilodon-idle', fr];
  }
}
