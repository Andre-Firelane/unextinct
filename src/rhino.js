// Wollnashorn (Eiszeit, plan.md 6d, überarbeitet 10. Dezember 2026): kein Futter, der einzige Weg ist der Ansturm.
// - Grast und bummelt um seinen Platz. Gras aus dem Futterbeutel lässt es liegen.
// - Kommt Ivy näher als SCRAPE_R, dreht es sich zu ihr, senkt den Kopf und scharrt (Ansage, SCRAPE_T). Geht sie wieder
//   weiter weg als CALM_R, beruhigt es sich. Ist sie am Ende des Scharrens näher als CHARGE_R, stürmt es los, sonst scharrt
//   es weiter: nie aus großer Entfernung.
// - Der Ansturm geht geradeaus knapp an Ivy vorbei (nie umrennen), höchstens RUN_MAX weit.
//   · in eine Schneewehe oder Zwergweide: steckt STUCK_T Sekunden fest (zappelt) = bereit
//   · ins Leere, vor einen Findling, eine Lärche, den Randgürtel oder das Wasser: bremst rechtzeitig, schnaubt, ist gereizt
//     (scharrt beim nächsten Mal kürzer) und nicht bereit. Nie ein Aufprall, nie ins Wasser.
//   · auf andere Tiere zu: bremst davor, sie stieben auseinander (kostet ihren sanften Fang); die Mammutherde bildet den Kreis
//     und trompetet. Das Trompeten macht ein festsitzendes Nashorn wieder frei (unruhig, nicht mehr bereit).
// - Sanfter Fang: nur wenn gleich der erste Ansturm in einer Wehe endet (sonst a.spooked, rotes „!“).
// - Wo der Ansturm endet, ist es laut (Krach, RUN_NOISE): eine Herde in der Nähe bildet den Kreis.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt, stepAt } from './sound.js';

const SCRAPE_R = 160;       // so nah, und es scharrt
const CHARGE_R = 110;       // so nah am Ende des Scharrens, und es stürmt los
const CALM_R = 200;         // so weit weg, und es hört auf zu scharren
const SCRAPE_T = 1.8, SCRAPE_IRR = 0.8;   // so lange scharrt es (gereizt kürzer)
const RUN_MAX = 250;        // so weit rennt es höchstens
const RUN_V = 210;          // Tempo im Ansturm
const PASS = 20;            // so weit an Ivy vorbei zielt es (nie umrennen)
const LOOK = 64;            // so weit voraus prüft es auf harte Hindernisse (Bremsweg + Rand)
const BRAKE_T = 0.45;       // so lange bremst es
const SNORT_T = 1.7;        // danach schnaubt es so lange
const COOL_T = 2.5;         // danach so lange kein neues Scharren (Zeit zum Neu-Aufstellen)
const STUCK_T = 8;          // so lange steckt es in der Wehe fest
const SOFT_HIT = { drift: 44, willow: 24 };   // so nah an der Mitte einer Wehe bzw. Weide bleibt es stecken
const HIT_ANIMAL = 46;      // so nah vor einem anderen Tier bremst es
const RUN_NOISE = 190;      // Krach am Ende des Ansturms
const ROAM_R = 80, WALK = 16;
const GRAZE = [5, 10], STAND = [2, 4];
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export class Rhinos {
  // k: { CS, ALERT_T, FPS, calmK, runTravel }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'rhino');
    for (const a of this.list) { a.mode = 'graze'; a.modeT = 0; a.modeFor = rnd(GRAZE) * Math.random(); a.irritated = false; a.charges = 0; a.coolT = 0; }
  }

  ready(a) { return a.state === 'wild' && a.mode === 'stuck'; }

  // Krach in Hörweite: nur das Trompeten der Mammuts stört es (frei aus der Wehe, sonst gereizt). Nie ein Verlust des sanften Fangs.
  scare(a, x, y, why) {
    if (why !== 'trumpet' || a.state !== 'wild') return false;
    if (a.mode === 'stuck') { this.free(a); if (tellOnce('rhinoHerd')) this.s.time.delayedCall(500, () => radio(t('rhinoHerd'))); }
    else if (a.mode === 'scrape' || a.mode === 'graze' || a.mode === 'stand' || a.mode === 'stroll') { a.irritated = true; this.snort(a); }
    return false;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.moving = false;
      a.modeT += dt;
      if (a.coolT > 0) a.coolT -= dt * this.k.calmK();
      const busy = s.seq && s.seq.a === a;
      const d = dist(g, a), seeK = s.seeK();
      // erstes Treffen: Noah erklärt den Ansturm
      if (playing && !s.told.rhino && d < 430) { s.told.rhino = true; radio(t('rhinoIntro'), null, () => a.state === 'wild'); }
      if (a.mode === 'graze' || a.mode === 'stand' || a.mode === 'stroll') {
        if (playing && !busy && a.coolT <= 0 && d < SCRAPE_R * seeK) { this.startScrape(a); continue; }
        this.roam(a, dt);
      } else if (a.mode === 'scrape') {
        s.faceTo(a, g, true);
        if (d > CALM_R * seeK || !playing) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); continue; }
        if (a.modeT >= (a.irritated ? SCRAPE_IRR : SCRAPE_T) && d < CHARGE_R * seeK && !busy) this.charge(a, g);
      } else if (a.mode === 'charge') this.run(a, dt);
      else if (a.mode === 'brake') {
        const v = RUN_V * Math.max(0, 1 - a.modeT / BRAKE_T);
        const p = { x: a.x + a.dir.x * v * dt, y: a.y + a.dir.y * v * dt };
        if (v > 1 && s.walkable(p.x, p.y, 10, null, true)) { a.x = p.x; a.y = p.y; }
        if (a.modeT >= BRAKE_T) this.snort(a);
      } else if (a.mode === 'snort') {
        if (a.modeT > 0.5) s.faceTo(a, g, true);   // dreht sich nach Ivy um
        if (a.modeT >= SNORT_T) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.coolT = COOL_T; }
      } else if (a.mode === 'stuck') {
        if (busy) a.modeT -= dt;                    // während der Aufnahme läuft die Zeit nicht ab
        if (a.modeT >= STUCK_T) this.free(a);
      }
    }
  }

  // bummeln: grasen, stehen, ein Stück um seinen Platz gehen
  roam(a, dt) {
    const s = this.s;
    if (a.mode === 'stroll') {
      const st = s.step(a, a.goal, WALK * dt, false, true);
      if (st > 0.01 && s.walkable(a.x, a.y, 10, null, true)) { a.moving = true; s.walkFrames(a, st, dt); }
      if (st <= 0.01 || dist(a, a.goal) < 1.5) { a.mode = 'graze'; a.modeT = 0; a.modeFor = rnd(GRAZE); }
    } else if (a.modeT > a.modeFor) {
      if (a.mode === 'graze') { a.mode = 'stand'; a.modeFor = rnd(STAND); }
      else { a.mode = 'stroll'; a.goal = this.spotNear(a.home, ROAM_R); }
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

  startScrape(a) {
    a.mode = 'scrape'; a.modeT = 0; a.goal = null;
    this.s.faceTo(a, this.s.girl, true);
    callAt(this.s, 'hippo', a, { vol: 0.7, detune: -500 });
    if (tellOnce('rhinoScrape')) radio(t('rhinoScrape'), null, () => a.mode === 'scrape');
  }

  // los: geradeaus knapp an Ivy vorbei. Von den beiden Seiten nimmt es die, deren Bahn in eine Wehe führt (steht Ivy vor
  // einer Wehe, soll es auch dort landen), sonst die mit mehr Platz.
  charge(a, g) {
    const s = this.s;
    const dx = g.x - a.x, dy = g.y - a.y, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    const opts = [1, -1].map((k) => {
      const tx = g.x + nx * PASS * k - a.x, ty = g.y + ny * PASS * k - a.y, tl = Math.hypot(tx, ty) || 1;
      const dir = { x: tx / tl, y: ty / tl };
      return { dir, ...this.ray(a, dir) };
    });
    const best = opts.find((o) => o.kind === 'soft') || opts.sort((p, q) => q.r - p.r)[0];
    a.dir = best.dir;
    a.mode = 'charge'; a.modeT = 0; a.ran = 0; a.walkAcc = 0;
    a.back = false; a.mirror = a.dir.x > 0;   // Ansturm nur von vorn gezeichnet
    a.charges++;
    callAt(s, 'hippo', a, { vol: 1.1, detune: -600, gap: 0 });
  }
  // was kommt auf der Bahn zuerst und wie weit: 'soft' (Wehe), 'hard' (Fels, Wasser, Rand) oder nichts (RUN_MAX)
  ray(a, dir) {
    for (let r = 8; r <= RUN_MAX; r += 8) {
      const p = { x: a.x + dir.x * r, y: a.y + dir.y * r };
      if (this.softAt(p)) return { kind: 'soft', r };
      if (!this.s.walkable(p.x, p.y, 10, null, true)) return { kind: 'hard', r };
    }
    return { kind: null, r: RUN_MAX };
  }

  // Wehe oder Weide bei p (oder null)
  softAt(p) {
    for (const b of this.s.blocks) {
      const r = SOFT_HIT[b.kind];
      if (r && Math.hypot(p.x - b.x, (p.y - b.y) * 2) < r) return b;
    }
    return null;
  }
  // was kommt voraus zuerst: 'soft' (Wehe), 'hard' (Fels, Wasser, Rand) oder nichts
  ahead(a) {
    const s = this.s;
    for (let r = 8; r <= LOOK; r += 8) {
      const p = { x: a.x + a.dir.x * r, y: a.y + a.dir.y * r };
      if (this.softAt(p)) return 'soft';
      if (!s.walkable(p.x, p.y, 10, null, true)) return 'hard';
    }
    return null;
  }

  run(a, dt) {
    const s = this.s, CS = this.k.CS;
    const v = RUN_V * dt, p = { x: a.x + a.dir.x * v, y: a.y + a.dir.y * v };
    // in die Wehe: festgerannt
    const soft = this.softAt(p);
    if (soft) { a.x = p.x; a.y = p.y; return this.stick(a, soft); }
    // andere Tiere in der Bahn: bremst, sie stieben auseinander
    const hit = s.animals.find((b) => b !== a && b.state === 'wild' && this.inPath(a, b));
    if (hit) { this.scatter(a, hit); return this.brake(a); }
    if (this.ahead(a) === 'hard' || a.ran >= RUN_MAX) return this.brake(a);
    a.x = p.x; a.y = p.y; a.ran += v; a.moving = true;
    a.walkAcc += v / (this.k.runTravel * CS / 8);
    if ((a.stepT = (a.stepT || 0) - dt) <= 0) { a.stepT = 0.2; stepAt(s, 'mammoth', a, 0.8, 520); }
  }
  inPath(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, along = dx * a.dir.x + dy * a.dir.y;
    if (along < 0 || along > LOOK) return false;
    const side = Math.abs(dx * a.dir.y - dy * a.dir.x);
    return side < HIT_ANIMAL * this.k.CS + (b.S.block || 10) * this.k.CS;
  }

  // andere Tiere stieben auseinander (sanfter Fang verloren); Mammuts bilden den Kreis
  scatter(a, b) {
    const s = this.s;
    if (b.calf) b = b.mother;
    b.spooked = true; b.alertT = this.k.ALERT_T;
    if (b.sp === 'mammoth' && b.herdRef) {
      if (b.herdRef.mode === 'calm') s.herds.circle(b.herdRef, a);
    } else if (b.sp === 'rhino') { b.irritated = true; if (b.mode !== 'stuck') this.snort(b); }
    if (tellOnce('rhinoHit')) s.time.delayedCall(700, () => radio(t('rhinoHit')));
  }

  brake(a) {
    a.mode = 'brake'; a.modeT = 0; a.moving = false;
    a.irritated = true;
    if (a.charges === 1) a.spooked = true;      // der erste Ansturm ging daneben: kein sanfter Fang mehr
    this.s.makeNoise(a.x, a.y, 'rhino', RUN_NOISE);
    if (tellOnce('rhinoMiss')) this.s.time.delayedCall(900, () => radio(t('rhinoMiss')));
  }
  snort(a) {
    a.mode = 'snort'; a.modeT = 0; a.moving = false; a.goal = null;
    callAt(this.s, 'hippo', a, { vol: 0.8, detune: -450 });
  }
  stick(a, b) {
    a.mode = 'stuck'; a.modeT = 0; a.moving = false; a.stuckIn = b;
    a.back = a.dir.y < 0 && Math.abs(a.dir.y) * 2 > Math.abs(a.dir.x);
    a.mirror = a.back ? a.dir.x < 0 : a.dir.x > 0;
    this.s.makeNoise(a.x, a.y, 'rhino', RUN_NOISE);
    callAt(this.s, 'hippo', a, { vol: 0.9, detune: -500, gap: 0 });
    if (tellOnce('rhinoStuck')) radio(t('rhinoStuck'), null, () => a.mode === 'stuck' && a.state === 'wild');
  }
  // kommt aus der Wehe frei: schnaubt, gereizt, nicht mehr bereit
  free(a) {
    a.irritated = true; a.stuckIn = null;
    a.x -= a.dir.x * 14; a.y -= a.dir.y * 14;   // ein Stück zurück aus der Wehe
    this.snort(a);
  }

  // Bild des Nashorns; Ansturm, Bremsen und Scharren nur von vorn
  frame(a) {
    const s = this.s, FPS = this.k.FPS, fr = s.time_ * FPS + 17 * a.i;
    if (a.state === 'joy') return ['rhino-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return ['rhino-snort', Math.min(23, a.callT * FPS)];   // Ruf beim Aufnehmen: schnauben
    if (a.state === 'wild') {
      if (a.mode === 'scrape') return ['rhino-scrape', fr];
      if (a.mode === 'charge') return ['rhino-charge', a.walkAcc];
      if (a.mode === 'brake') return ['rhino-brake', Math.min(11, a.modeT / BRAKE_T * 12)];
      if (a.mode === 'snort') return ['rhino-snort', a.modeT * FPS];
      if (a.mode === 'stuck') return [a.back ? 'rhino-stuckBack' : 'rhino-stuck', fr];
      if (a.mode === 'graze' && !a.moving) return ['rhino-graze', fr];
    }
    if (a.moving) return [a.back ? 'rhino-walkBack' : 'rhino-walk', a.walkAcc];
    return [a.back ? 'rhino-idleBack' : 'rhino-idle', fr];
  }
}
