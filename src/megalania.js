// Riesenwaran Megalania (Australien, Outback, plan.md 6f „Die Dingo-Jagd“, Andre 17. und 19. Dezember 2026).
// - Er lauert flach an einem Lauerplatz an Land (zwischen Wasserloch und Rand), fast unsichtbar; nur die Zunge züngelt.
// - Kommt ein Dingo nah an ihn heran (HUNT_R), bricht er hervor und jagt das Rudel über die Karte. Die Dingos entkommen
//   (niemand wird gefressen) und bleiben lange weg (src/dingo.js scatter). Ivy holt die Dingos mit Futter zu ihm.
// - Danach ist er erschöpft und hechelt mit offenem Maul: bereit. Kein Zeitfenster; nur Krach (Kruste, Rufe) weckt ihn,
//   dann kriecht er zurück auf seinen Lauerplatz (kostet nur Zeit).
// - Lauert er und kommt Ivy laut in Bewegung nah heran: er zischt (Warnung, Aufmerksamkeits-Ring). Bleibt sie stehen,
//   beruhigt er sich; geht sie weiter auf ihn zu, kriecht er zu einem anderen Lauerplatz (erschreckt, sanfter Fang weg).
// - Beim Jagen beachtet er Ivy nicht. In Ivys Schlange bleibt er ein Raubtier: Kängurus in der Nähe erschrecken.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { NEU } from './lab.js';
import { tellOnce } from './told.js';

// Neues Fangsystem (Andre, 29. Dezember 2026; Sinne aus src/lab.js P.megalania): wohin Ivy das Futter wirft, entscheidet.
// - Lauert: nicht aufnehmbar, sein Blick kreist langsam (TURN_V) rundherum.
// - Futter nah an ihm (HUNT_R): er jagt die Dingos, danach hechelt er TIRED_T (bereit, hört nur noch), kriecht zurück.
// - Futter weiter weg, aber in Sicht (WATCH_R): er lauert den fressenden Dingos auf, solange sie fressen = bereit; der Blick
//   kreist dabei weiter (Andre: nicht nur nach vorn, sonst zu leicht). Die Dingos bleiben da, beliebig oft.
// - Ring voll: zischt (Schreckstarre, bereit), dann schnell zu einem anderen Lauerplatz.
const WATCH_R = 340;
const TIRED_T = 8, TURN_V = 0.6, TURN_WARY = 2.2, FLEE_NEU = 110;

const HUNT_R = 150;            // so nah muss ein Dingo an den lauernden Waran kommen, dann jagt er (auch src/lab.js MON_HUNT)
const STRAY_R = 130;           // streifende Dingos (nicht angelockt) drehen so nah ab
const HUNT_T = 3.2;            // so lange jagt er hinterher
const RUN = 105;               // Jagd (Weltpixel pro Sekunde; die Dingos sind schneller und entkommen)
const WALK = 34;               // Laufen (zurück zum Lauerplatz)
const FLEE = 80;               // erschreckt: zu einem anderen Lauerplatz
const WARN_R = 130;            // so nah darf Ivy (laut, in Bewegung) an den lauernden Waran, dann zischt er
const QUIET_R = 50;            // mit Leise-Sohlen erst so nah
const WARN_GRACE = 0.7;        // Warnung: so lange darf sich Ivy noch bewegen
const WARN_T = 3;              // so lange muss Ivy stillstehen (oder weg sein), dann beruhigt er sich
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const LURK_D = [280, 640];     // Lauerplätze: so weit von der Mitte des Wasserlochs (am Boden gemessen)
const DRY_R = 150;             // und so weit kein Wasser drumherum
const LURK_GAP = 300;          // Abstand der Lauerplätze untereinander und zu den Schattenplätzen der Kängurus
const PRED_R = 115;            // in der Schlange: so nah erschrecken Kängurus
const LINE_CD = 6;             // dasselbe Känguru höchstens alle so viele Sekunden
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);

export class Monitors {
  // k: { CS, FPS }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'megalania');
    this.spots = this.list.length ? this.lurkSpots(this.list.length + 2) : [];
    this.list.forEach((a, i) => {
      const p = this.spots[i] || { x: a.x, y: a.y };
      a.x = p.x; a.y = p.y; a.lurk = p; a.mirror = p.mirror;
      a.mode = 'lurk'; a.modeT = 0;
    });
    // Zeichen über verjagten Dingos: Blase mit dem Waran (Andre, 19. Dezember 2026: sonst sieht man nicht, warum sie kein
    // Futter mehr nehmen); das Symbol lädt ClearingScene.preload auf Karten mit Dingos
    this.bubbles = [];
  }

  // Lauerplätze: begehbares Land ein Stück vom Wasserloch, nicht an der Plattform, nicht an den Schattenplätzen der Kängurus
  lurkSpots(n) {
    const s = this.s, w = s.isl.spots && s.isl.spots.water, shade = (s.isl.spots && s.isl.spots.shade) || [], out = [];
    if (!w) return out;
    for (let k = 0; k < 600 && out.length < n; k++) {
      const tx = Math.floor(Math.random() * s.N), ty = Math.floor(Math.random() * s.N), p = { x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 };
      const d = iso(p, w);
      if (d < LURK_D[0] || d > LURK_D[1] || !s.walkable(p.x, p.y, 24) || s.inLift(p, 5)) continue;
      // kein Wasser in der Nähe (das Wasserloch ist groß; er lauert im Busch, nicht am Ufer)
      if (Array.from({ length: 12 }, (_, i) => i * Math.PI / 6).some((r) => !s.onLand(p.x + Math.cos(r) * DRY_R, p.y + Math.sin(r) * DRY_R / 2))) continue;
      if ([...shade, ...out].some((q) => iso(q, p) < LURK_GAP)) continue;
      p.mirror = Math.random() < 0.5;
      out.push(p);
    }
    for (const p of out) this.hide(p);
    return out;
  }
  // Versteck am Lauerplatz: Spinifex-Büsche vor und hinter seinem Körper; Kopf und Schwanzspitze schauen heraus
  // (Kopf links, gespiegelt rechts; der Körper reicht etwa 90 nach vorn und 130 nach hinten)
  hide(p) {
    const s = this.s, CS = this.k.CS, dir = p.mirror ? -1 : 1;
    p.imgs = [];
    // neues System: er dreht sich im Busch um, darum Büsche in der Mitte, zu beiden Seiten gleich
    for (const [dx, dy, k, fr] of NEU ? [[-66, -10, 1.6, 0], [-24, -12, 1.9, 1], [22, -11, 1.9, 2], [64, -9, 1.6, 0], [-72, 7, 1.7, 1], [-36, 11, 2.1, 2], [2, 12, 2.3, 0], [40, 11, 2.1, 1], [74, 7, 1.7, 2]] : [[-35, -10, 1.7, 0], [10, -12, 1.9, 1], [55, -10, 1.8, 2], [100, -7, 1.4, 0], [-52, 6, 1.9, 1], [-18, 10, 2.2, 2], [22, 12, 2.3, 0], [62, 10, 2.1, 1], [102, 7, 1.6, 2]]) {
      const x = p.x + dir * dx * CS, y = p.y + dy * CS;
      const img = s.sprite('prop-spinifex', fr, x, y);
      img.setScale(img.scaleX * k).setDepth(y + (dy > 0 ? 2 : -2)).setFlipX((dx + dy) % 2 === 0);
      p.imgs.push(img);
    }
  }

  // ---------- neues Fangsystem ----------
  // misstrauisch: der Blick schwenkt schnell zu Ivy und bleibt kurz dort
  stare(a) {
    if (a.mode !== 'lurk' && a.mode !== 'watch') return;
    const g = this.s.girl;
    a.aimAng = Math.atan2((g.y - a.y) * 2, g.x - a.x); a.holdT = 1.2;
  }
  // nach dem Zischen (src/lab.js spookAct): schnell zu einem anderen Lauerplatz
  fleeNeu(a) { a.sus = 0.4; a.eating = false; a.prey = null; a.lurk = this.otherSpot(a); this.set(a, 'flee'); a.moving = false; }
  // Blick kreist langsam; bei Verdacht zu Ivy
  turn(a, dt) {
    if (a.faceAng === undefined) { a.faceAng = a.mirror ? 0 : Math.PI; a.turnDir = Math.random() < 0.5 ? -1 : 1; }
    if (a.holdT > 0) {
      const D = Math.atan2(Math.sin(a.aimAng - a.faceAng), Math.cos(a.aimAng - a.faceAng)), st = TURN_WARY * dt;
      if (Math.abs(D) > st) a.faceAng += Math.sign(D) * st; else { a.faceAng = a.aimAng; a.holdT -= dt; }
    } else a.faceAng += a.turnDir * TURN_V * dt;
    if (Math.abs(Math.cos(a.faceAng)) > 0.2) a.mirror = Math.cos(a.faceAng) > 0;
    a.back = false;
  }
  // Dingos beim Futter in Sicht eines lauernden Warans: sie fressen gleich dort und länger (src/dingo.js)
  watched(p) { return this.list.some((a) => a.lab && a.state === 'wild' && (a.mode === 'lurk' || a.mode === 'watch') && iso(a, p) < WATCH_R); }
  updateNeu(a, dt, busy, playing) {
    const s = this.s, g = s.girl, D = s.dingos, CS = this.k.CS;
    if (playing && dist(g, a) < 400 && tellOnce('monIntroNeu')) radio(t('monIntroNeu'), null, () => a.state === 'wild');
    if (busy) { a.modeT -= dt; return; }   // Aufnahme: bleibt liegen
    if (a.mode === 'freeze') return;       // zischt (Dauer: src/lab.js FREEZE)
    if (a.mode !== 'lurk' && a.mode !== 'watch') a.faceAng = undefined;
    const walk = (p, v) => { const st = s.step(a, p, v * dt, false, true); if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } return dist(a, p) < 4; };
    if (a.mode === 'lurk' || a.mode === 'watch') {
      this.turn(a, dt);
      if (!playing) return;
      const lured = D && !D.scaredT && ['food', 'carry', 'eat', 'chase'].includes(D.mode), L = D && D.leader();
      const near = D && D.list.filter((d) => iso(d, a) < (lured ? HUNT_R : STRAY_R) * CS / 0.8).sort((p, q) => dist(p, a) - dist(q, a))[0];
      if (near && lured) {
        a.eating = false; a.prey = near; this.set(a, 'hunt'); D.scatter(a);
        if (tellOnce('monHuntNeu')) radio(t('monHunt'));
        return;
      }
      if (near) D.detour(a);
      a.eating = !!(lured && D.mode === 'eat' && iso(L, a) < WATCH_R);
      if (a.eating) {
        if (a.mode !== 'watch') { this.set(a, 'watch'); if (tellOnce('monWatch')) radio(t('monWatch'), null, () => a.eating && a.state === 'wild'); }
        a.modeT = D.t; a.modeFor = D.eatFor;
      } else if (a.mode === 'watch') this.set(a, 'lurk');
    } else if (a.mode === 'hunt') {
      const p = a.prey || (D && D.leader());
      if (p) walk({ x: p.x, y: p.y }, RUN);
      if (a.modeT > HUNT_T) {
        a.prey = null; this.set(a, 'tired'); a.modeFor = TIRED_T * a.lab.busy[0] / 4; a.sus = 0;   // nervös: kürzer
        if (tellOnce('monTiredNeu')) radio(t('monTiredNeu'), null, () => a.mode === 'tired' && a.state === 'wild');
      }
    } else if (a.mode === 'tired') { if (a.modeT > a.modeFor) this.set(a, 'back'); }
    else if (a.mode === 'back' || a.mode === 'flee') {
      if (walk(a.lurk, a.mode === 'flee' ? FLEE_NEU : WALK * 1.4) || a.modeT > 20) { a.x = a.lurk.x; a.y = a.lurk.y; a.mirror = a.lurk.mirror; this.set(a, 'lurk'); }
    }
  }
  ready(a) { return a.state === 'wild' && a.mode === 'tired' && a.modeT > 0.8; }
  set(a, m) { a.mode = m; a.modeT = 0; }
  // Krach weckt ihn, wenn er erschöpft daliegt: zurück zum Lauerplatz (kostet nur Zeit, nicht den sanften Fang)
  scare(a) {
    if (a.state !== 'wild' || a.mode !== 'tired') return false;
    if (this.s.seq && this.s.seq.a === a) return false;
    this.set(a, 'back');
    if (!this.s.told.monWake) { this.s.told.monWake = true; radio(t('monWake'), null, () => a.state === 'wild'); }
    return false;
  }
  warn(a) {
    a.warnFrom = a.mode; this.set(a, 'hiss'); a.warnD = iso(this.s.girl, a); a.moving = false; a.alarmLeft = 1;
    this.s.faceTo(a, this.s.girl, true);
    if (!this.s.told.monHiss) { this.s.told.monHiss = true; radio(t('monHiss'), null, () => a.mode === 'hiss' && a.state === 'wild'); }
  }
  // ein anderer Lauerplatz (für die Flucht), möglichst weit von Ivy
  otherSpot(a) {
    const g = this.s.girl;
    return this.spots.filter((p) => p !== a.lurk && !this.list.some((o) => o !== a && o.lurk === p)).sort((p, q) => iso(q, g) - iso(p, g))[0] || a.lurk;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', CS = this.k.CS, D = s.dingos;
    // in der Schlange: Kängurus in der Nähe erschrecken
    if (playing) for (const c of this.list) if (c.state === 'follow') for (const o of s.animals) {
      if (o.state !== 'wild' || o.sp !== 'kangaroo' || o.rooTest || dist(o, c) > PRED_R || (o.crocT || 0) > s.time_) continue;
      o.crocT = s.time_ + LINE_CD;
      if (!['alarm', 'freeze', 'flee'].includes(o.mode)) { s.roos.alarm(o); if (!s.told.monLine) { s.told.monLine = true; s.time.delayedCall(700, () => radio(t('monLine'))); } }
    }
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.modeT += dt; a.moving = false;
      const busy = s.seq && s.seq.a === a;
      if (a.lab) { this.updateNeu(a, dt, busy, playing); continue; }
      if (playing && !s.told.mon && dist(g, a) < 360) { s.told.mon = true; radio(t('monIntro'), null, () => a.state === 'wild'); }
      const walk = (p, v) => { const st = s.step(a, p, v * dt, false, true); if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } return dist(a, p) < 4; };
      if (a.mode === 'lurk') {
        if (dist(a, a.lurk) > 4) walk(a.lurk, WALK); else a.mirror = a.lurk.mirror;
        if (!playing || busy) continue;
        // ein Dingo kommt heran: Jagd
        // nur angelockte (zum Futter unterwegs, mit Beute, beim Fressen); streifende wittern ihn und machen einen Bogen
        // (sonst fände das Rudel ihn von selbst und wäre schon verjagt, bevor Ivy es braucht)
        const lured = D && ['food', 'carry', 'eat', 'chase'].includes(D.mode);
        const near = D && D.list.filter((d) => iso(d, a) < (lured ? HUNT_R : STRAY_R) * CS / 0.8).sort((p, q) => dist(p, a) - dist(q, a))[0];
        if (near && !lured) { D.detour(a); continue; }
        if (near && !D.scaredT) {
          this.set(a, 'hunt'); a.prey = near; D.scatter(a);
          if (!s.told.monHunt) { s.told.monHunt = true; radio(t('monHunt')); }
          continue;
        }
        if (g.still < MOVING && iso(g, a) < (s.isQuiet() ? QUIET_R : WARN_R) * CS / 0.8) this.warn(a);
      } else if (a.mode === 'hunt') {
        const p = a.prey || (D && D.leader());
        if (p) walk({ x: p.x, y: p.y }, RUN);
        if (a.modeT > HUNT_T) {
          a.prey = null; this.set(a, 'tired');
          if (!s.told.monTired) { s.told.monTired = true; radio(t('monTired'), null, () => a.mode === 'tired' && a.state === 'wild'); }
        }
      } else if (a.mode === 'back' || a.mode === 'flee') {
        if (walk(a.lurk, a.mode === 'flee' ? FLEE : WALK) || a.modeT > 20) { a.x = a.lurk.x; a.y = a.lurk.y; a.mirror = a.lurk.mirror; this.set(a, 'lurk'); }
      } else if (a.mode === 'hiss') {
        s.faceTo(a, g, true);
        const moving = g.still < MOVING && !s.isQuiet(), d = iso(g, a);
        if (a.modeT <= WARN_GRACE) a.warnD = Math.min(a.warnD, d);
        // geht Ivy weiter auf ihn zu: kriecht zu einem anderen Lauerplatz (erschreckt); bleibt sie stehen oder geht weg: beruhigt sich
        if (playing && !busy && a.modeT > WARN_GRACE && moving && d < a.warnD - 6) { a.spooked = true; a.lurk = this.otherSpot(a); this.set(a, 'flee'); continue; }
        if (!moving || d > a.warnD) a.alarmLeft -= dt / WARN_T * (d > WARN_R * 1.4 ? 2 : 1);
        if (a.alarmLeft <= 0) this.set(a, 'lurk');
      }
    }
  }

  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS, T = this.s.time_ * F + 13 * a.i;
    if (a.mode === 'freeze') return ['megalania-hiss', Math.min(23, a.modeT * F * 1.6)];
    if ((a.mode === 'lurk' || a.mode === 'watch') && !a.moving) return ['megalania-lurk', T];
    if (a.mode === 'hunt' || (a.lab && a.mode === 'flee')) return ['megalania-run', a.walkAcc];
    if (a.mode === 'tired') return ['megalania-pant', T];
    if (a.mode === 'hiss') return ['megalania-hiss', Math.min(23, a.modeT * F)];
    if (a.moving) return ['megalania-walk', a.walkAcc];
    return ['megalania-idle', T];
  }
  // Blase über dem Leittier, solange das Rudel verjagt ist (blendet in den letzten Sekunden aus)
  draw() {
    const s = this.s, D = s.dingos;
    if (!D || !this.list.length) return;
    const on = D.scaredT > 0 && s.textures.exists('icon-megalania'), CS = this.k.CS;
    D.list.forEach((d, i) => {
      let b = this.bubbles[i];
      if (!on || i > 0) { if (b) b.setVisible(false); return; }   // eine Blase über dem Leittier (das Rudel läuft dicht zusammen)
      if (!b) {
        const g = s.add.graphics();
        g.fillStyle(0xFFF7EA, 0.96).fillRoundedRect(-24, -15, 48, 26, 8).fillTriangle(-4, 10, 4, 10, 0, 16);
        g.lineStyle(1.5, 0x8E5B3A, 0.5).strokeRoundedRect(-24, -15, 48, 26, 8);
        const ic = s.add.image(0, -2, 'icon-megalania');
        ic.setScale(40 / ic.width);
        b = this.bubbles[i] = s.add.container(0, 0, [g, ic]).setDepth(9.1e4);
      }
      const fade = Math.min(1, D.scaredT / 3), bob = Math.sin(s.time_ * 3 + i) * 1.5;
      b.setVisible(true).setAlpha(fade).setPosition(d.x, d.y - 62 * CS - s.elev(d.x, d.y) + bob);
    });
  }
  destroy() { for (const p of this.spots) for (const img of p.imgs || []) img.destroy(); for (const b of this.bubbles) b && b.destroy(); }
}
