// Wollnashorn (Eiszeit, plan.md 6d, überarbeitet 10. Dezember 2026): kein Futter, der einzige Weg ist der Ansturm.
// - Grast und bummelt um seinen Platz. Gras aus dem Futterbeutel lässt es liegen.
// - Kommt Ivy näher als SCRAPE_R, dreht es sich zu ihr, senkt den Kopf und scharrt (Ansage, SCRAPE_T, etwa 2–3 s). Einmal
//   wütend, stürmt es danach immer los, in Richtung Ivy (Andre, 10. Dezember 2026): Das Scharren ist die Zeit, sich richtig
//   hinzustellen.
// - Der Ansturm geht geradeaus knapp an Ivy vorbei (nie umrennen), bis ein Stück hinter sie (RUN_PAST, höchstens RUN_MAX).
//   · in einen großen Schneehaufen (bigdrift, nur bei seinen Plätzen): Kopf steckt drin, STUCK_T Sekunden fest = bereit.
//     Kleine Wehen und Weiden halten es nicht auf (es rennt hindurch).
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
import { NEU } from './lab.js';

const SCRAPE_R = 270;       // so nah, und es wird wütend (scharrt, dann stürmt es immer los)
const SCRAPE_T = 2.8, SCRAPE_IRR = 2.0;   // so lange scharrt es (gereizt kürzer): Zeit zum Hinstellen
const RUN_PAST = 170;       // so weit rennt es hinter Ivy weiter
const RUN_MAX = 520;        // so weit rennt es höchstens
const RUN_V = 210;          // Tempo im Ansturm
const PASS = 30;            // so weit an Ivy vorbei zielt es (nie umrennen)
const LOOK = 64;            // so weit voraus prüft es auf harte Hindernisse (Bremsweg + Rand)
const BRAKE_T = 0.45;       // so lange bremst es
const SNORT_T = 1.7;        // danach schnaubt es so lange
const COOL_T = 3;         // danach so lange kein neues Scharren (Zeit zum Neu-Aufstellen)
const STUCK_T = 8;          // so lange steckt es in der Wehe fest
const SOFT_HIT = { bigdrift: 46 };   // so nah an der Mitte eines großen Schneehaufens steckt sein Kopf fest
const SOFT_BACK = -8;       // ein Stück vor der Fußlinie des Haufens: Das Nashorn steht immer davor, nur der Kopf (Schneeklumpen im Bild) steckt drin
const SOFT_DY = 7;          // so nah an der Fußlinie des Haufens (sonst stünde es davor oder dahinter)
const SOFT_PASS = 24;       // so weit daneben (Höhe) zählt ein Haufen beim Durchrennen noch als Treffer
const HEADX = 84;           // Kopf so weit seitlich vor der Mitte (Tiere werden immer von vorn gezeichnet)
const BEHIND = 150, BEHIND_ANG = 0.5;   // Schneehaufen so nah hinter Ivy (und in diesem Winkel): darauf zielt es
const HIT_ANIMAL = 46;      // so nah vor einem anderen Tier bremst es
const RUN_NOISE = 190;      // Krach am Ende des Ansturms
const ROAM_R = 80, WALK = 16;
const FUME_TURN = 1.8, FUME_HOLD = [0.8, 1.6];   // wütend: so schnell dreht es sich (rad/s), so lange hält es eine Richtung
const GRAZE = [5, 10], STAND = [2, 4];
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export class Rhinos {
  // k: { CS, ALERT_T, FPS, calmK, runTravel }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'rhino' && !a.fam);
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
    this.updateFlakes(dt);
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.moving = false;
      a.modeT += dt;
      if (a.coolT > 0) a.coolT -= dt * this.k.calmK();
      const busy = s.seq && s.seq.a === a;
      const d = dist(g, a), seeK = s.seeK();
      // erstes Treffen: Noah erklärt den Ansturm
      if (playing && !s.told.rhino && d < 430) { s.told.rhino = true; radio(t(NEU ? 'rhinoIntroNeu' : 'rhinoIntro'), null, () => a.state === 'wild'); }
      if (NEU && a.lab && (a.mode === 'graze' || a.mode === 'stand' || a.mode === 'stroll' || a.mode === 'fume')) {
        // neues Fangsystem: kein Ansturm aus der Nähe; aufgeregt (provoziert) scharrt es mit bösem Blick und schaut sich um
        if (a.agT > 0) {
          // wütend: dreht sich scharrend auf der Stelle zu immer neuen Richtungen, der Kegel kommt überall hin (Andre)
          if (a.mode !== 'fume') { a.mode = 'fume'; a.modeT = 0; a.goal = null; a.lookT = 0; a.faceAng = a.mirror ? 0 : Math.PI; a.aimAng = a.faceAng; }
          if ((a.lookT -= dt) <= 0) { a.lookT = FUME_HOLD[0] + Math.random() * (FUME_HOLD[1] - FUME_HOLD[0]); a.aimAng = a.faceAng + (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.8); }
          let dA = a.aimAng - a.faceAng; dA = Math.atan2(Math.sin(dA), Math.cos(dA));
          const turn = FUME_TURN * dt;
          a.faceAng += Math.abs(dA) <= turn ? dA : Math.sign(dA) * turn;
          a.mirror = Math.cos(a.faceAng) > 0; a.back = false;
        } else if (a.mode === 'fume') { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.faceAng = undefined; }
        else this.roam(a, dt);
        continue;
      }
      if (a.mode === 'graze' || a.mode === 'stand' || a.mode === 'stroll') {
        if (playing && !busy && a.coolT <= 0 && d < SCRAPE_R * seeK) { this.startScrape(a); continue; }
        this.roam(a, dt);
      } else if (a.mode === 'scrape') {
        // Ziel Teratorn: ist er schon in der Luft, beruhigt es sich wieder
        if (a.target && (a.target.state !== 'wild' || a.target.lift > 20)) { a.target = null; a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.coolT = COOL_T; continue; }
        const tg = a.target || g;
        s.faceTo(a, tg, true);
        if (!playing) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.target = null; continue; }
        if (a.modeT >= (a.irritated ? SCRAPE_IRR : SCRAPE_T) * (s.isNight ? 1.5 : s.fog ? 0.7 : 1) && !busy) this.charge(a, tg);   // nachts verschlafen: Ansage länger (6d.5)
      } else if (a.mode === 'charge') this.run(a, dt);
      else if (a.mode === 'brake') {
        const v = RUN_V * Math.max(0, 1 - a.modeT / BRAKE_T);
        const p = { x: a.x + a.dir.x * v * dt, y: a.y + a.dir.y * v * dt };
        if (v > 1 && s.walkable(p.x, p.y, 10, null, true)) { a.x = p.x; a.y = p.y; }
        if (a.modeT >= BRAKE_T) this.snort(a);
      } else if (a.mode === 'snort') {
        if (a.modeT > 0.5) s.faceTo(a, g, true);   // dreht sich nach Ivy um
        if (a.modeT >= SNORT_T) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.coolT = COOL_T; a.target = null; }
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

  // misstrauisch geworden (src/lab.js lookUp): wird aufgeregt, dreht sich zu Ivy
  fume(a) {
    if (a.state !== 'wild') return;
    const g = this.s.girl;
    if (a.faceAng !== undefined) { a.aimAng = Math.atan2((g.y - a.y) * 2, g.x - a.x); a.lookT = 1.2; }   // wütend: dreht sich zu Ivy
    else this.s.faceTo(a, g, true);
    if (a.lab && !(a.agT > 0) && this.s.lab) this.s.lab.agitate(a, 25);
  }
  // target: ein anderes Ziel als Ivy (der Teratorn, src/teratorn.js: Nashörner mögen ihn nicht)
  startScrape(a, target = null) {
    a.faceAng = undefined;
    a.mode = 'scrape'; a.modeT = 0; a.goal = null; a.target = target;
    this.s.faceTo(a, target || this.s.girl, true);
    callAt(this.s, 'rhino', a, { vol: 0.7 });
    if (!target && tellOnce('rhinoScrape')) radio(t('rhinoScrape'), null, () => a.mode === 'scrape');
  }

  // los: geradeaus knapp an Ivy vorbei und ein Stück hinter sie. Von den beiden Seiten nimmt es die, deren Bahn in einen
  // Schneehaufen führt (steht Ivy davor, soll es auch dort landen), sonst die mit mehr Platz.
  charge(a, g) {
    const s = this.s;
    const dx = g.x - a.x, dy = g.y - a.y, l = Math.hypot(dx, dy) || 1;
    a.runMax = Math.min(RUN_MAX, l + RUN_PAST * (s.isSnow ? 0.4 : 1));   // Schneefall: Tiefschnee bremst, kürzerer Ansturm (6d.5)
    const pile = this.pileBehind(a, g);
    if (pile) {
      // ein Schneehaufen direkt hinter Ivy: darauf, so dass der Kopf mitten drin landet
      const sg = pile.x >= a.x ? 1 : -1, tx = pile.x - sg * HEADX - a.x, ty = pile.y - SOFT_BACK - a.y, tl = Math.hypot(tx, ty) || 1;
      a.dir = { x: tx / tl, y: ty / tl }; a.runMax = Math.min(RUN_MAX, tl + 40);
      a.headSg = sg;   // schaut zum Haufen, auch wenn es fast gerade nach oben oder unten rennt
    } else {
      const nx = -dy / l, ny = dx / l;
      const opts = [1, -1].map((k) => {
        const tx = g.x + nx * PASS * k - a.x, ty = g.y + ny * PASS * k - a.y, tl = Math.hypot(tx, ty) || 1;
        const dir = { x: tx / tl, y: ty / tl };
        return { dir, ...this.ray(a, dir) };
      });
      a.headSg = null;
      a.dir = (opts.find((o) => o.kind === 'soft') || opts.sort((p, q) => q.r - p.r)[0]).dir;
    }
    a.mode = 'charge'; a.modeT = 0; a.ran = 0; a.walkAcc = 0;
    a.back = false; a.mirror = a.headSg ? a.headSg > 0 : a.dir.x > 0;   // Ansturm nur von vorn gezeichnet
    a.charges++;
    callAt(s, 'rhino', a, { vol: 1.1, detune: -100, gap: 0 });
  }
  // was kommt auf der Bahn zuerst und wie weit: 'soft' (Schneehaufen), 'hard' (Fels, Wasser, Rand) oder nichts (runMax)
  ray(a, dir) {
    for (let r = 8; r <= a.runMax; r += 8) {
      const p = { x: a.x + dir.x * r, y: a.y + dir.y * r };
      if (this.softAt(this.head(p, dir))) return { kind: 'soft', r };
      if (!this.s.walkable(p.x, p.y, 10, null, true)) return { kind: 'hard', r };
    }
    return { kind: null, r: a.runMax };
  }
  // Kopf bei p in Laufrichtung dir: seitlich vor dem Rumpf (gezeichnet wird immer von vorn, nach links oder rechts)
  head(p, dir, sg) { return { x: p.x + ((sg || (dir.x >= 0 ? 1 : -1)) * HEADX), y: p.y }; }
  // großer Schneehaufen hinter Ivy (von hier aus gesehen, nah bei ihr), oder null
  pileBehind(a, g) {
    const dG = Math.hypot(g.x - a.x, g.y - a.y), ang = Math.atan2(g.y - a.y, g.x - a.x);
    let best = null, bd = Infinity;
    for (const b of this.s.blocks) {
      if (!SOFT_HIT[b.kind]) continue;
      const dB = Math.hypot(b.x - a.x, b.y - a.y), dI = Math.hypot(b.x - g.x, (b.y - g.y) * 2);
      let da = Math.abs(Math.atan2(b.y - a.y, b.x - a.x) - ang); if (da > Math.PI) da = 2 * Math.PI - da;
      const hs = this.headstrong ? 1.6 : 1;   // Dickschädel: zielt genauer auf eine Wehe hinter Ivy
      if (dB > dG && dI < BEHIND * hs && da < BEHIND_ANG * hs && dB < RUN_MAX && dI < bd) { best = b; bd = dI; }
    }
    return best;
  }

  // großer Schneehaufen bei p (oder null)
  // Nur auf gleicher Höhe (SOFT_DY): Der Kopf geht seitlich hinein, sonst schaute er unter dem Haufen hervor (Andre).
  softAt(p, dy = SOFT_DY) {
    for (const b of this.s.blocks) {
      const r = SOFT_HIT[b.kind];
      if (r && Math.abs(p.x - b.x) < r && Math.abs(p.y - (b.y - SOFT_BACK)) < dy) return b;
    }
    return null;
  }
  // was kommt voraus zuerst: 'soft' (Schneehaufen), 'hard' (Fels, Wasser, Rand) oder nichts
  ahead(a) {
    const s = this.s;
    for (let r = 8; r <= LOOK; r += 8) {
      const p = { x: a.x + a.dir.x * r, y: a.y + a.dir.y * r };
      if (this.softAt(this.head(p, a.dir, a.headSg))) return 'soft';
      if (!s.walkable(p.x, p.y, 10, null, true)) return 'hard';
    }
    return null;
  }

  run(a, dt) {
    const s = this.s, CS = this.k.CS;
    const v = RUN_V * (this.s.isSnow ? 0.8 : 1) * dt, p = { x: a.x + a.dir.x * v, y: a.y + a.dir.y * v };
    // Kopf im Schneehaufen: festgerannt
    // Nie durch einen großen Haufen hindurch (Andre, 11. Dezember 2026: es rannte oft durch): streift der Kopf ihn auch nur
    // schräg (SOFT_PASS), bleibt es stecken und rückt auf die Fußlinie des Haufens (sonst schaute der Kopf darunter hervor)
    const soft = this.softAt(this.head(p, a.dir, a.headSg)) || this.softAt(this.head(p, a.dir, a.headSg), SOFT_PASS);
    if (soft) { a.x = p.x; a.y = soft.y - SOFT_BACK; return this.stick(a, soft); }
    // andere Tiere in der Bahn: bremst, sie stieben auseinander
    const hit = s.animals.find((b) => b !== a && b.state === 'wild' && this.inPath(a, b));
    if (hit) { this.scatter(a, hit); return this.brake(a); }
    if (this.ahead(a) === 'hard' || a.ran >= a.runMax) return this.brake(a);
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
    callAt(this.s, 'rhino', a, { vol: 0.8, detune: 50 });
  }
  stick(a, b) {
    a.mode = 'stuck'; a.modeT = 0; a.moving = false; a.stuckIn = b;
    a.back = false; a.mirror = a.headSg ? a.headSg > 0 : a.dir.x > 0;
    this.poof(a);
    this.s.makeNoise(a.x, a.y, 'rhino', RUN_NOISE);
    callAt(this.s, 'rhino', a, { vol: 0.9, gap: 0 });
    if (tellOnce('rhinoStuck')) radio(t('rhinoStuck'), null, () => a.mode === 'stuck' && a.state === 'wild');
  }
  // Aufprall: Schnee stiebt vom Kopf weg (Flocken fliegen hoch, fallen, verblassen)
  poof(a) {
    const s = this.s, sg = a.mirror ? 1 : -1, hx = a.x + sg * HEADX * 0.9, hy = a.y - 34;
    this.flakes = this.flakes || [];
    for (let i = 0; i < 18; i++) {
      const img = s.add.circle(hx + (Math.random() - 0.5) * 30, hy + (Math.random() - 0.5) * 20, 2 + Math.random() * 3.5, 0xFFFFFF).setStrokeStyle(1, 0xC9D6DE).setDepth(a.y + 60);
      this.flakes.push({ img, vx: (Math.random() - 0.5) * 120 + sg * 40, vy: -90 - Math.random() * 110, t: 0, life: 0.7 + Math.random() * 0.5 });
    }
  }
  updateFlakes(dt) {
    if (!this.flakes || !this.flakes.length) return;
    for (const f of this.flakes) {
      f.t += dt; f.vy += 320 * dt;
      f.img.x += f.vx * dt; f.img.y += f.vy * dt; f.img.setAlpha(Math.max(0, 1 - f.t / f.life));
      if (f.t >= f.life) f.img.destroy();
    }
    this.flakes = this.flakes.filter((f) => f.t < f.life);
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
    if (a.state === 'wild' && a.mode === 'stuck') return [a.back ? 'rhino-stuckBack' : 'rhino-stuck', fr];   // steckt fest, auch während der Aufnahme (Andre: wechselte mit dem Schnauben)
    if (a.callT !== undefined) return ['rhino-snort', Math.min(23, a.callT * FPS)];   // Ruf beim Aufnehmen: schnauben
    if (a.state === 'wild') {
      if (a.mode === 'scrape' || a.mode === 'fume') return ['rhino-scrape', fr];   // fume: aufgeregt, scharrt mit bösem Blick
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
