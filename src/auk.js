// Riesenalk (Eiszeit, Felsküste, plan.md „Riesenalk: Fang“, Andre 10. Dezember 2026: Angeln lockt ihn an, Wurf wie die
// Robbe im Zoo-Spiel).
// - Sitzt an Land auf seinem Uferplatz. Kommt Ivy zu nah (SHY_R) oder macht Krach, watschelt er zur Wasserkante und hüpft
//   hinein (kostet den sanften Fang). Im Wasser schwimmt er flink herum und ist nicht zu holen; ist Ivy weit weg, kommt er
//   nach einer Weile wieder an Land.
// - Angelt Ivy in seiner Nähe (LURE_R), kommt er (der nächste) ins Wasser vor ihr und bettelt (Fisch-Blase über dem Kopf).
// - Ein häufiger Fisch wird nicht freigelassen: Ivy wirft ihn ihm gleich nach dem Einholen zu, von selbst und ohne Fisch-Meldung
//   (Andre: lenkt nur ab). Hoher Bogen, dreht sich, landet am Ufer vor ihm. Ein seltener Fisch geht wie immer ins Aquarium; der Alk schüttelt enttäuscht den Kopf.
// - Dann watschelt er heraus, schluckt den Fisch, freut sich und bleibt an Land stehen = bereit.
// - Futter aus dem Beutel ist ihm egal (er frisst nur frisch gefangenen Fisch).
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt } from './sound.js';
import { NEU } from './lab.js';

// Neues Fangsystem (Andre, 27. Dezember 2026; Sinne aus src/lab.js P.auk): an Land wechselt er zwischen Umschauen (stand) und
// Putzen (preen, abgelenkt: anschleichen). Erschreckt: kurze Starre, dann watschelt er langsam zum Wasser; steht Ivy dazwischen,
// sitzt er in der Falle (cornered = bereit, aufgeschreckt). Fisch zuwerfen wie bisher.
const PREEN = [2, 3.5], LOOKAROUND = [3.5, 6], WADDLE_V = 36, CORNER_T = 5, BLOCK_W = 46;
const LOOK_TURN = 2.2, LOOK_HOLD = [1.0, 2.0], LAND_P = 0.6;   // Umschauen: Drehtempo, Halten, so oft landeinwärts
const AUK_SAFE = 150, AUK_SAFE_LATE = 100, AUK_WAIT_MAX = 5, AUK_EAT = 3.5;   // Fisch: kommt nur heraus, wenn Ivy so weit vom Fisch weg ist; frisst so lange (mal Vielfraß) = das Fenster (Andre: war zu leicht)

const SHY_R = 115;          // so nah, und er hüpft ins Wasser
const LURE_R = 400;         // angelt Ivy so nah, kommt er betteln
const BEG_SIDE = 60;        // bettelt so weit seitlich neben der Pose (nicht auf ihr)
const SWIM_V = 115, WALK_V = 26;
const BACK_T = 12, BACK_R = 320;   // nach so vielen Sekunden im Wasser kommt er zurück an Land, wenn Ivy so weit weg ist
const FLY = 0.6, ARC = 70;  // Wurf: Flugzeit, Höhe des Bogens
const GULP_T = 1.0, JOY_T = 1.4, SHAKE_T = 0.8;
const BEGGY = new Set(['toEdge', 'hop', 'swim', 'toBeg', 'beg']);   // auf dem Weg zum Betteln oder bettelnd
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export class Auks {
  // k: { CS, FPS }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'auk');
    this.fish = [];             // geworfene Fische { id, x, y, from, to, t, img, auk }
    // Wasser = Meer- und Teichkacheln der Karte (der Randgürtel im Nebel ist auch kein Land, aber kein Wasser)
    this.pond = new Set((scene.isl.pond || []).map(([u, v]) => u * 1000 + v));
    for (const a of this.list) {
      a.mode = 'stand'; a.modeT = Math.random() * 3; a.home = { x: a.x, y: a.y };
      a.water = this.waterNear(a);
      a.back = false;
    }
  }

  ready(a) { return a.state === 'wild' && a.mode === 'ready'; }

  // Krach: an Land hüpft er ins Wasser (sanfter Fang verloren)
  scare(a) {
    if (a.state !== 'wild' || a.mode !== 'stand') return false;
    this.flee(a, true);
    return true;
  }

  // bettelt gerade einer in Wurfweite oder ist auf dem Weg dorthin? (dann wird ein häufiger Fisch hochgehalten statt freigelassen)
  begging() { return this.list.find((a) => a.state === 'wild' && a.lured && BEGGY.has(a.mode) && dist(a, this.s.girl) < LURE_R) || null; }

  // Fang an der Angel: seltener Fisch, und einer bettelt: Kopfschütteln
  onFish(c) {
    if (!c.kept) return;
    const a = this.begging();
    if (!a) return;
    a.shakeT = SHAKE_T;
    if (tellOnce('aukShake')) this.s.time.delayedCall(1600, () => radio(t('aukShake')));
  }

  // E beim Hochhalten: der Fisch fliegt im Bogen ans Ufer vor dem bettelnden Alk
  throwFish(c, from) {
    const a = this.begging();
    if (!a) return false;
    const to = this.landing(a.mode === 'toBeg' && a.begAt ? a.begAt : a);
    const img = this.s.add.image(from.x, from.y, `fish-${c.id}`).setDepth(9.05e4);
    img.setScale(24 / (108 * (this.s.RES || 1)));
    this.fish.push({ id: c.id, from: { ...from }, to, t: 0, img, auk: a, landed: false });
    a.mode = 'wait'; a.modeT = 0; a.fishTo = to; a.lured = false;
    return true;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    const fishing = s.fishing && s.fishing.busy();
    this.updateFish(dt);
    // nur der nächste kommt betteln
    let lured = null;
    if (playing && fishing && !this.list.some((a) => a.state === 'wild' && (a.lured || a.mode === 'wait' || a.mode === 'out' || a.mode === 'gulp' || a.mode === 'joy'))) {
      let bd = LURE_R;
      for (const a of this.list) if (a.state === 'wild' && (a.mode === 'stand' || a.mode === 'preen' || a.mode === 'swim') && dist(a, g) < bd) { bd = dist(a, g); lured = a; }
    }
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.moving = false; a.back = false;
      a.modeT += dt;
      if (a.mode !== 'stand') a.faceAng = undefined;
      if (a.shakeT > 0) a.shakeT -= dt;
      const d = dist(g, a);
      if (playing && !s.told.auk && d < 430) { s.told.auk = true; radio(t(NEU ? 'aukIntroNeu' : 'aukIntro'), null, () => a.state === 'wild'); }
      a.asleep = s.isNight && a.mode === 'stand' && a !== lured;   // nachts dösen sie an Land (z), Angeln weckt sie
      if (NEU && a.lab && a.mode === 'preen') {
        if (a === lured) { a.lured = true; this.flee(a, false); continue; }
        if (a.modeT > (a.modeFor || 5)) { a.mode = 'stand'; a.modeT = 0; a.modeFor = LOOKAROUND[0] + Math.random() * (LOOKAROUND[1] - LOOKAROUND[0]); }
      } else if (NEU && a.lab && a.mode === 'cornered') {
        s.faceTo(a, g, true);
        if (a.modeT > CORNER_T) { a.water = this.waterNear(a); a.mode = 'toEdge'; a.modeT = 0; }   // findet doch einen Weg
      } else if (a.mode === 'stand') {
        if (a === lured) { a.lured = true; this.flee(a, false); continue; }
        if (NEU && a.lab) {   // umschauen, dann putzen
          if (a.modeT > (a.modeFor || 3)) { a.faceAng = undefined; a.mode = 'preen'; a.modeT = 0; a.modeFor = PREEN[0] + Math.random() * (PREEN[1] - PREEN[0]); continue; }
          // Blick schwenkt frei (Andre: schauten nur zum Wasser, von hinten kam man leicht heran); öfter landeinwärts
          if (a.faceAng === undefined) { a.faceAng = a.mirror ? 0 : Math.PI; a.aimAng = a.faceAng; }
          if (a.lookT === undefined || (a.lookT -= dt) <= 0) {
            a.lookT = LOOK_HOLD[0] + Math.random() * (LOOK_HOLD[1] - LOOK_HOLD[0]);
            const sea = Math.atan2((a.water.in.y - a.y) * 2, a.water.in.x - a.x);
            a.aimAng = Math.random() < LAND_P ? sea + Math.PI + (Math.random() - 0.5) * 2.2 : sea + (Math.random() - 0.5) * 2.6;
          }
          let dA = a.aimAng - a.faceAng; dA = Math.atan2(Math.sin(dA), Math.cos(dA));
          a.faceAng += Math.abs(dA) <= LOOK_TURN * dt ? dA : Math.sign(dA) * LOOK_TURN * dt;
          a.mirror = Math.cos(a.faceAng) > 0;
          continue;
        }
        if (playing && d < SHY_R * s.seeK() * (s.isNight ? 0.75 : 1)) { this.flee(a, true); continue; }
        if (a.modeT > 4) { a.modeT = 0; a.mirror = Math.random() < 0.5; }
      } else if (a.mode === 'toEdge') {
        // erschreckt (neues System): langsam watscheln; steht Ivy zwischen ihm und dem Wasser, sitzt er in der Falle
        if (NEU && a.lab && a.spooked && !a.lured && playing && this.blocked(a)) { a.mode = 'cornered'; a.modeT = 0; a.moving = false; s.faceTo(a, g, true); callAt(s, 'auk', a, { vol: 0.7, detune: 300 }); if (tellOnce('aukCornered')) radio(t('aukCornered'), null, () => a.mode === 'cornered'); continue; }
        if (this.walk(a, a.water.edge, NEU && a.lab && a.spooked ? WADDLE_V : WALK_V * 2.2, dt)) { a.mode = 'hop'; a.modeT = 0; s.faceTo(a, a.water.in, true); }
      } else if (a.mode === 'hop') {
        if (a.modeT * this.k.FPS >= 18) { a.x = a.water.in.x; a.y = a.water.in.y; a.mode = 'swim'; a.modeT = 0; a.goal = null; }
      } else if (a.mode === 'swim') {
        if (a === lured || a.lured) {
          if (fishing) { a.lured = true; this.toBeg(a); continue; }
          a.lured = false;
        }
        this.paddle(a, dt);
        if (a.modeT > BACK_T && d > BACK_R) { a.mode = 'toShore'; a.modeT = 0; }
      } else if (a.mode === 'toShore') {
        if (this.swimTo(a, a.water.in, dt)) { a.mode = 'climb'; a.modeT = 0; }
      } else if (a.mode === 'climb') {
        if (this.walk(a, a.home, WALK_V * 2, dt)) { a.mode = 'stand'; a.modeT = 0; }
      } else if (a.mode === 'toBeg') {
        if (!fishing) { a.mode = 'swim'; a.modeT = 0; a.lured = false; continue; }
        if (this.swimTo(a, a.begAt, dt)) { a.mode = 'beg'; a.modeT = 0; callAt(s, 'auk', a, { vol: 0.6 }); if (tellOnce('aukBeg')) radio(t('aukBeg')); }
      } else if (a.mode === 'beg') {
        s.faceTo(a, g, true); a.bubbleT = 0.6; a.bubbleKey = 'fx-bubbleFish';
        if (!fishing && a.modeT > 6) { a.mode = 'swim'; a.modeT = 0; a.lured = false; }   // Ivy angelt nicht mehr: schwimmt wieder herum
        else if (fishing) a.modeT = 0;
      } else if (a.mode === 'out') {
        // aus dem Wasser zum Fisch (im Wasser schwimmend, an Land watschelnd), knapp davor stehen bleiben
        const f = a.fishTo, stop = { x: f.x + (a.x < f.x ? -18 : 18), y: f.y };
        const onL = s.onLand(a.x, a.y);
        if (onL ? this.walk(a, stop, WALK_V * 1.6, dt) : this.swimTo(a, stop, dt, true)) { a.mode = 'gulp'; a.modeT = 0; s.faceTo(a, f, true); this.eat(a); }
      } else if (a.mode === 'hesitate') {
        // Fisch liegt am Ufer, Ivy ist zu nah: bleibt im Wasser und schaut sehnsüchtig, bis sie zurückgeht
        a.bubbleT = 0.6; a.bubbleKey = 'fx-bubbleFish';
        if (dist(g, a.fishTo) >= (a.modeT > AUK_WAIT_MAX ? AUK_SAFE_LATE : AUK_SAFE)) { a.mode = 'out'; a.modeT = 0; }   // wartet er länger, genügt weniger Abstand
        else if (tellOnce('aukShy')) radio(t('aukShy'), null, () => a.mode === 'hesitate' && a.state === 'wild');
      } else if (a.mode === 'gulp') {
        const eatT = NEU && a.lab ? AUK_EAT * (s.lab ? s.lab.eatK : 1) : GULP_T;
        if (NEU && a.lab && a.modeT < 0.1 && s.lab) s.lab.tastyPop(a);
        if (a.modeT >= eatT) { a.mode = 'joy'; a.modeT = 0; callAt(s, 'auk', a, { vol: 0.7, detune: 100 }); }
      } else if (a.mode === 'joy') {
        if (a.modeT >= JOY_T && NEU && a.lab) { a.mode = 'stand'; a.modeT = 0; a.modeFor = 3; }   // neu: danach wieder ein wachsamer Alk
        else if (a.modeT >= JOY_T) { a.mode = 'ready'; a.modeT = 0; if (tellOnce('aukReady')) radio(t('aukReady'), null, () => a.mode === 'ready' && a.state === 'wild'); }
      }
    }
  }

  // steht Ivy auf seinem Weg zum Wasser (vor ihm, nah an der Linie zur Kante)?
  blocked(a) {
    const g = this.s.girl, e = a.water.edge, dx = e.x - a.x, dy = e.y - a.y, l2 = dx * dx + dy * dy || 1;
    const u = ((g.x - a.x) * dx + (g.y - a.y) * dy) / l2;
    if (u < 0 || u > 1.15) return false;
    return Math.hypot(a.x + dx * u - g.x, (a.y + dy * u - g.y) * 2) < BLOCK_W && dist(a, g) < 150;
  }
  // ins Wasser: zur Kante watscheln, hüpfen. scared: von Ivy verscheucht (sanfter Fang verloren)
  flee(a, scared) {
    if (scared) {
      a.spooked = true; a.alertT = 0.8;
      if (tellOnce('aukFlee')) this.s.time.delayedCall(900, () => radio(t('aukFlee')));
    }
    a.water = this.waterNear(a);
    a.mode = 'toEdge'; a.modeT = 0;
  }
  toBeg(a) {
    a.begAt = this.begSpot(a);
    a.mode = 'toBeg'; a.modeT = 0;
  }

  // Schritt an Land (fester Weg, die Uferkante ist knapp)
  walk(a, p, v, dt) {
    const st = this.s.step(a, p, v * dt, true);
    a.back = false;
    if (st > 0.01) { a.moving = true; this.s.walkFrames(a, st, dt); }
    return dist(a, p) < 2;
  }
  // Schritt im Wasser (nie aufs Land, außer land: beim Herauskommen)
  swimTo(a, p, dt, land = false) {
    const d = dist(a, p);
    if (d < 3) return true;
    const v = Math.min(d, SWIM_V * dt), nx = a.x + (p.x - a.x) / d * v, ny = a.y + (p.y - a.y) / d * v;
    if (!land && !this.water(nx, ny)) return true;
    a.x = nx; a.y = ny; a.mirror = p.x > a.x; a.moving = true;
    return false;
  }
  // im Wasser herumschwimmen, um seinen Wasserplatz
  paddle(a, dt) {
    if (!a.goal || this.swimTo(a, a.goal, dt * 0.6)) {
      for (let k = 0; k < 10; k++) {
        const an = Math.random() * Math.PI * 2, r = 30 + Math.random() * 90;
        const q = { x: a.water.in.x + Math.cos(an) * r, y: a.water.in.y + Math.sin(an) * r * 0.5 };
        if (this.wet(q)) { a.goal = q; return; }
      }
      a.goal = { ...a.water.in };
    }
  }
  water(x, y) { const u = (y - 16) / 16, v = x / 32; return this.pond.has(Math.round((u + v) / 2) * 1000 + Math.round((u - v) / 2)); }
  wet(p) { return this.water(p.x, p.y) && this.water(p.x - 16, p.y) && this.water(p.x + 16, p.y) && this.water(p.x, p.y - 8); }

  // nächste Wasserstelle: edge = letzter Landpunkt, in = ein Stück im Wasser dahinter
  waterNear(a) {
    let best = null;
    for (let an = 0; an < Math.PI * 2; an += Math.PI / 16) {
      const dx = Math.cos(an), dy = Math.sin(an) * 0.5;
      for (let r = 8; r < 260; r += 6) {
        const p = { x: a.x + dx * r, y: a.y + dy * r };
        if (this.s.onLand(p.x, p.y)) continue;
        if (!this.water(p.x, p.y)) break;      // Randgürtel: dort geht es nicht ins Wasser
        if (!best || r < best.r) best = { r, edge: { x: a.x + dx * (r - 10), y: a.y + dy * (r - 10) }, in: { x: a.x + dx * (r + 34), y: a.y + dy * (r + 34) } };
        break;
      }
    }
    return best || { r: 0, edge: { x: a.x, y: a.y }, in: { x: a.x, y: a.y + 40 } };
  }
  // Bettelplatz: im Wasser vor Ivy, seitlich neben der Pose
  begSpot(a) {
    const s = this.s, g = s.girl, f = s.fishing, b = (f && f.bob) || f.sh || { x: g.x, y: g.y + 80 };
    const dx = b.x - g.x, dy = b.y - g.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const side = (a.x - g.x) * nx + (a.y - g.y) * ny > 0 ? 1 : -1;
    for (const k of [1, -1]) {
      for (let r = l * 0.6; r < l + 120; r += 8) {
        const p = { x: g.x + dx / l * r + nx * BEG_SIDE * side * k, y: g.y + dy / l * r + ny * BEG_SIDE * side * k };
        if (this.wet(p)) return p;
      }
    }
    return { x: b.x + 30, y: b.y };
  }
  // Landepunkt des Fischs: sicher an Land (Andre: landete manchmal im Wasser). Vom Alk (oder seinem Bettelplatz) Richtung Ivy
  // der erste Punkt, um den herum überall Land ist (auch unter der Uferkante, die im Bild tiefer hängt), dann noch ein Stück weiter
  landing(a) {   // a: Alk oder sein Bettelplatz
    const s = this.s, g = s.girl, dx = g.x - a.x, dy = g.y - a.y, l = Math.hypot(dx, dy) || 1;
    const solid = (p) => s.walkable(p.x, p.y, 4) && s.onLand(p.x, p.y + 20) && s.onLand(p.x - 26, p.y + 8) && s.onLand(p.x + 26, p.y + 8) && s.onLand(p.x, p.y - 12);
    for (let r = 0; r < l - 24; r += 4) {
      const p = { x: a.x + dx / l * r, y: a.y + dy / l * r }, q = { x: a.x + dx / l * (r + 14), y: a.y + dy / l * (r + 14) };
      if (solid(p) && solid(q)) return q;
    }
    const near = { x: g.x - dx / l * 26, y: g.y - dy / l * 26 };   // sonst knapp vor Ivy, notfalls zu ihren Füßen
    return solid(near) ? near : { x: g.x, y: g.y + 2 };
  }

  // geworfene Fische: hoher Bogen, dreht sich; gelandet zappelt er etwas, bis der Alk ihn schluckt
  updateFish(dt) {
    for (const f of this.fish) {
      f.t += dt;
      if (!f.landed) {
        const p = Math.min(1, f.t / FLY);
        f.img.setPosition(f.from.x + (f.to.x - f.from.x) * p, f.from.y + (f.to.y - f.from.y) * p - Math.sin(Math.PI * p) * ARC);
        f.img.setRotation(p * Math.PI * 3);
        f.img.setDepth(9.05e4);
        if (p >= 1) {
          f.landed = true; f.img.setRotation(0).setDepth(f.to.y - 2);
          const a = f.auk;
          if (a.state === 'wild' && a.mode === 'wait') { a.mode = NEU && a.lab ? 'hesitate' : 'out'; a.modeT = 0; }   // neu: erst, wenn Ivy Abstand hält
        }
      } else f.img.setRotation(Math.sin(f.t * 14) * 0.25 * Math.max(0, 1 - (f.t - FLY) / 1.5));
    }
  }
  eat(a) {
    const f = this.fish.find((q) => q.auk === a);
    if (f) { f.img.destroy(); this.fish = this.fish.filter((q) => q !== f); }
  }

  // Bild des Alks (nur von vorn)
  frame(a) {
    const s = this.s, FPS = this.k.FPS, fr = s.time_ * FPS + 17 * a.i;
    if (a.state === 'joy') return ['auk-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return ['auk-call', Math.min(23, a.callT * FPS)];
    if (a.state === 'wild') {
      if (a.shakeT > 0) return ['auk-shake', (SHAKE_T - a.shakeT) / SHAKE_T * 18];
      if (a.mode === 'hop') return ['auk-hop', Math.min(17, a.modeT * FPS)];
      if (a.mode === 'swim' || a.mode === 'toBeg' || a.mode === 'toShore' || a.mode === 'wait' || (a.mode === 'out' && !s.onLand(a.x, a.y))) return ['auk-swim', fr];
      if (a.mode === 'beg') return ['auk-beg', fr];
      if (a.mode === 'gulp') return ['auk-gulp', NEU && a.lab ? (a.modeT * FPS) % 24 : Math.min(23, a.modeT / GULP_T * 24)];
      if (a.mode === 'hesitate') return ['auk-swim', fr];
      if (a.mode === 'joy') return ['auk-joy', fr];
      if (a.mode === 'preen') return ['auk-shake', (s.time_ * FPS * 0.6 + 7 * a.i) % 18];   // putzt sich (vorerst das Schüttel-Bild)
      if (a.mode === 'cornered') return ['auk-beg', fr];   // in der Falle: flattert aufgeregt
    }
    if (a.moving) return ['auk-walk', a.walkAcc];
    return ['auk-idle', fr];
  }

  destroy() { for (const f of this.fish) f.img.destroy(); this.fish = []; }
}
