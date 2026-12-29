// Mammutherde (plan.md 6d.2, 6d.3): drei Mammuts grasen beisammen, eine Mutter hat ihr Kalb dabei.
// - Läuft Ivy in die Herde (SEE), bilden sie den Kreis: Stoßzähne nach außen, das Kalb in der Mitte, eins trompetet
//   (Krach mit großer Reichweite). Solange ist keins zu holen; ein Ring über dem „!“ zeigt, wie lange noch. Er läuft nur ab,
//   wenn Ivy Abstand hält. Das kostet nur Zeit (Alarmbereitschaft, 6d.3).
// - Kommt Ivy einem Mammut im Kreis trotzdem zu nah (FLEE), zieht die Herde weiter, zu einem anderen Platz: kein sanfter Fang mehr.
// - Futterspur (Gras): Ein Mammut riecht Gras aus großem Abstand (SMELL), geht hin und rupft es mit dem Rüssel schon von
//   weitem (REACH), die Portionen dürfen also weit auseinanderliegen. Frisst es weit genug von den anderen (APART), ist es bereit.
//   Ohne weiteres Gras geht es zur Herde zurück.
// - Ist es die Mutter, läuft ihr Junges immer hinterher und kommt beim Fang mit (Bonus, zählt nicht zu den nötigen Tieren).
import { foodBubble } from './food.js';
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt, stepAt } from './sound.js';
import { NEU } from './lab.js';

// Neues Fangsystem (Andre, 26. Dezember 2026): Die Herde ist ein Wesen. Ein gemeinsamer Ring (syncNeu), nur die Leitkuh
// (Mutter mit Kalb) schaut: Kopf hoch beim Stehen und Bummeln (Kegel), beim Grasen nicht. Die anderen hören nur und spüren
// Ivy ganz nah (HERD_CLOSE). Halb voll: alle heben den Kopf. Voll: Kreis, die ganze Herde gilt als aufgeschreckt.
// Die Leitkuh geht nie dem Gras nach, sie bleibt mit dem Kalb als Letzte. Wer allein ist (weggelockt, an der Tränke),
// hat eigene Sinne und eigenen Ring (src/lab.js). Sinne, Ring und Kegel kommen aus src/lab.js (Profil P.mammoth).
// direkt aus der Herde: so schnell füllt sich der Herdenring während der Aufnahme, je nach Abstand zur Leitkuh
// (Andre, 26. Dezember 2026: neben ihr fast unmöglich, weiter weg machbar; weg von ihr kommt eins mit Futter); mal Ring-Tempo
// Abstand = Mittel aus (Mammut–Leitkuh) und (Ivy–Leitkuh); schleichend × sneakSee/0,6 (Tarnfarbe wirkt), Ivy für die Leitkuh
// verdeckt (Fels, Gebüsch) × 0,5 (Andre: Boni müssen helfen)
const HERD_REC_FILL = [0.38, 0.04], HERD_REC_D = [110, 280], HERD_REC_HIDDEN = 0.5, HERD_REC_WALK = 1.3;
const HERD_CLOSE = 70;        // so nah an einer grasenden Kuh: sie spürt Ivy trotzdem
const LEAD_GRAZE = 0.5, LEAD_STAND = 1.3;   // Leitkuh: grast kürzer, schaut länger (Faktoren auf GRAZE/STAND)
const isoD = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);

const HERD_R = 95;          // so weit um die Herdenmitte grasen sie
const SEE = 150;            // so nah an einem Mammut der Herde, und sie bilden den Kreis
const RING_R = 62;          // Radius des Kreises
const CIRCLE_T = 9;         // so lange stehen sie im Kreis (läuft nur ab, solange Ivy Abstand hält)
const CALM_GAP = 40;        // Abstand: weiter als SEE + so viel
const FLEE = 92;            // so nah an einem Mammut im Kreis: die Herde zieht weiter
const TRUMPET_R = 420;      // Hörweite des Trompetens
const SMELL = 210;          // so weit riecht ein Mammut Gras
const REACH = 100;          // so weit vor dem Fußpunkt greift der Rüssel ins Gras (Zeichen-Einheiten)
const EAT = 5;              // so lange frisst es an einem Büschel (Andre: 6 war zu lang, 3 und 4 im neuen System zu knapp)
const EAT_LAST = 7;         // das letzte Mammut der Herde frisst länger: Zeit zum Einsammeln
const APART = 240;          // so weit weg von den anderen frisst es allein: bereit
const PAD = 14;             // Abstand zu Findlingen, Wasser und Rand (der Körper ist breit)
const WALK = 18, FOOD_V = 34, CIRCLE_V = 42, FLEE_V = 58, CALF_V = 64;   // FOOD_V: zum Gras zügig (Andre: sonst dauert es zu lange)
const GRAZE = [6, 12], STAND = [2, 4], CALL = [18, 30], FOG_CALL = [6, 10];
// Stampfen und Beben: immer nur vom Mammut, das Ivy am nächsten ist und läuft (nie mehrere übereinander), zwei Tritte je
// Schrittfolge; das Beben ist ein ganz leichtes Wackeln der Kamera und beginnt erst, wenn das letzte vorbei ist
const THUD_R = 520;          // so weit hört man es
const SHAKE_R = 300;         // so weit spürt man es
const SHAKE = 0.00027;       // Stärke ganz nah (Anteil der Bildgröße; Andre: nur ganz subtil, erst 0.0016, dann 0.00053 zu stark)
const SHAKE_MS = 130;
const THUD_GAP = 0.28;       // höchstens so oft (Sekunden)
const TURN_MIN = 0.5;        // umdrehen nur, wenn es deutlich in die andere Richtung geht (Andre: große Tiere zappeln sonst)
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export class Herds {
  // k: { CS, ALERT_T, smellK, calmK, FPS, travelCalf }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = [];
    const byId = new Map();
    for (const a of scene.animals) {
      if (a.sp !== 'mammoth' || a.calf) continue;
      const id = a.herd || 0;
      if (!byId.has(id)) byId.set(id, { c: { ...(a.herdC || a) }, members: [], mode: 'calm', left: 0, callT: rnd([4, 10]) });
      const h = byId.get(id);
      h.members.push(a);
      a.herdRef = h; a.mode = 'graze'; a.modeT = 0; a.modeFor = rnd(GRAZE) * (0.4 + 0.6 * Math.random());
    }
    this.list = [...byId.values()];
  }

  // Kalb anlegen (Szene ruft das nach dem Anlegen der Tiere auf; make baut ein Tier wie die anderen)
  addCalves(make) {
    for (const h of this.list) {
      const m = h.members.find((a) => a.mother);
      if (!m) continue;
      const c = make(m);
      c.calf = true; c.mother = m; c.extra = true; c.bonus = true; c.herdRef = h; c.mode = 'tag';
      m.calfOf = c;
    }
  }

  inHerd(a) { return a.state === 'wild' && !a.calf && !this.lured(a); }
  // von der Futterspur weggelockt (und nicht mehr nah bei der Herde)
  lured(a) { return (a.mode === 'goto' || a.mode === 'eat' || a.mode === 'return') && this.apart(a); }
  // allein: kein anderes erwachsenes Mammut der Herde ist mehr wild (das Kalb zählt nicht). Das letzte muss man nicht
  // weglocken: Gras hinlegen, und solange es frisst, kann man es einsammeln (Andre, 10. Dezember 2026)
  alone(a) { return !a.herdRef.members.some((b) => b !== a && b.state === 'wild'); }
  apart(a) {
    if (this.alone(a)) return true;
    const others = a.herdRef.members.filter((b) => b !== a && b.state === 'wild' && !(b.mode === 'goto' || b.mode === 'eat' || b.mode === 'return'));
    if (!others.length) return dist(a, a.herdRef.c) > APART;
    return others.every((b) => dist(a, b) > APART);
  }
  ready(a) {
    if (a.calf) return false;
    if (a.mode === 'eat' && (NEU || a.herdRef.mode === 'calm') && this.apart(a)) return true;
    // schwerer Weg (Andre, 26. Dezember 2026): direkt aus der ruhigen Herde, solange es grast oder Gras frisst (Kopf unten);
    // nie die Leitkuh. Ein mit Futter ein Stück weggelocktes zählt genauso (Herdenring füllt sich je nach Abstand zur Leitkuh)
    // die Leitkuh erst, wenn sie allein übrig ist (dann auch ohne Futter beim Grasen; Andre: mit leerem Beutel war sie nicht zu holen)
    return NEU && a.herdRef.mode === 'calm' && !this.lone(a) && (a !== this.leader(a.herdRef) || this.alone(a)) && (a.mode === 'graze' || a.mode === 'eat') && !a.moving;
  }

  // ---------- neues Fangsystem ----------
  leader(h) { return h.members.find((b) => b.mother && b.state === 'wild') || h.members.find((b) => b.state === 'wild' && this.inHerd(b)) || null; }
  // allein unterwegs: weggelockt oder an der Tränke (eigene Sinne, eigener Ring)
  lone(a) { return !this.inHerd(a) || a.mode === 'drinkGo' || a.mode === 'sip'; }
  watching(a) {
    if (a.asleep || a.state !== 'wild') return false;
    if (this.lone(a)) return a.mode === 'stand' || a.mode === 'stroll' || a.mode === 'return' || a.mode === 'goto' || a.mode === 'drinkGo';
    if (a.mode === 'goto') return true;   // auf dem Weg zum Futter schaut es nach vorn (Andre: Futter vor die Füße legen war zu leicht)
    return a === this.leader(a.herdRef) && (a.mode === 'stand' || a.mode === 'stroll');
  }
  showsIcon(a) { return this.lone(a) || a === this.leader(a.herdRef); }
  eatDur(a) { return (this.alone(a) ? EAT_LAST : EAT) * (NEU && this.s.lab ? this.s.lab.eatK : 1); }   // Vielfraß (Dodo): frisst länger
  // misstrauisch (Lab lookUp): in der Herde heben alle den Kopf, die Leitkuh schaut zu Ivy; allein: schaut zu ihr (frisst weiter)
  alert(a) {
    const s = this.s, g = s.girl, h = a.herdRef;
    if (this.lone(a)) { if (a.mode !== 'eat' && a.mode !== 'goto') s.faceTo(a, g, true); return; }
    for (const b of h.members) {
      if (b.state !== 'wild' || this.lone(b) || b.mode !== 'graze') continue;
      b.mode = 'stand'; b.modeT = 0; b.modeFor = rnd(STAND) * 1.5;
    }
    const L = this.leader(h);
    if (L && (L.mode === 'stand' || L.mode === 'graze')) { s.faceTo(L, g, true); L.back = false; }
  }
  // Ring voll: in der Herde Kreis (alle aufgeschreckt); allein lässt es das Gras liegen und eilt zur Herde zurück
  spookNeu(a) {
    const s = this.s, h = a.herdRef;
    if (!this.lone(a) && h.mode === 'calm') {
      for (const b of h.members) if (b.state === 'wild' && !this.lone(b)) { b.spooked = true; b.spookShown = b === a ? b.spookShown : false; b.noticed = true; b.sus = 1; }
      h.sus = 1;
      this.circle(h, s.girl);
      return;
    }
    if (a.fruit) { a.fruit.eater = null; a.fruit = null; }
    a.mode = 'return'; a.modeT = 0; a.goal = null; a.stuckT = 0; a.alertT = this.k.ALERT_T; a.runBack = true;
  }
  // nach den Sinnen (Lab.update): ein Ring für alle in der Herde; Kuh ganz nah spürt Ivy auch ohne Augen
  syncNeu(L, dt) {
    const s = this.s, g = s.girl;
    for (const h of this.list) {
      const mem = h.members.filter((b) => b.state === 'wild' && b.lab && !this.lone(b) && L.calm(b) && !(s.seq && s.seq.a === b));
      if (!mem.length || h.mode !== 'calm') continue;
      const base = h.sus || 0, lead = this.leader(h);
      let gain = 0;
      for (const b of mem) gain = Math.max(gain, b.sus - base);   // so wach wie die Aufmerksamste (nicht die Summe: Krach träfe sonst alle dreifach)
      const near = s.phase === 'play' ? mem.find((b) => b !== lead && isoD(b, g) < HERD_CLOSE * (s.isQuiet() ? 0.8 : 1) && !b.hiddenFrom && !(b.yawnT > 0)) : null;
      if (near) { gain += near.lab.closeFill * dt; near.seesT = 0.6; L.notice(near); }
      const rec = s.seq && s.seq.a && s.seq.a.herdRef === h && !this.lone(s.seq.a) ? s.seq.a : null;   // Aufnahme mitten in der Herde: die anderen werden unruhig
      if (rec) {
        const d = lead && lead !== rec ? (dist(rec, lead) + dist(g, lead)) / 2 : HERD_REC_D[1], f = Math.max(0, Math.min(1, (d - HERD_REC_D[0]) / (HERD_REC_D[1] - HERD_REC_D[0])));
        const stealth = (s.isQuiet() ? L.sneakSee / 0.6 : HERD_REC_WALK) * (lead && !L.visible(lead, g, 1e9) ? HERD_REC_HIDDEN : 1);
        gain += (HERD_REC_FILL[0] + (HERD_REC_FILL[1] - HERD_REC_FILL[0]) * f) * stealth * (mem[0].lab.fill / 0.9) * dt;
        if (lead) lead.heardT = 0.6;
        if (s.isQuiet() && L.sneakSee < 0.6) s.bonusPop('camo');   // Tarnfarbe bremst den Herdenring: Skink blitzt auf
      }
      const v = gain > 0 ? Math.min(1, base + gain) : Math.min(...mem.map((b) => b.sus));
      h.sus = v;
      for (const b of mem) b.sus = v;
      if (lead && mem.includes(lead)) for (const b of mem) { lead.seesT = Math.max(lead.seesT || 0, b.seesT || 0); lead.heardT = Math.max(lead.heardT || 0, b.heardT || 0); }
      if (v >= 1) { if (rec) { rec.spooked = true; rec.spookShown = false; rec.noticed = true; } L.spook(near || lead || mem[0]); }   // auch das aufgenommene zählt dann als aufgeschreckt
      else if (gain > 0 && v > mem[0].lab.wary && !h.alerted) { h.alerted = true; this.alert(mem[0]); }
      if (v < mem[0].lab.wary * 0.6) h.alerted = false;
    }
  }

  seeR() {
    const s = this.s;
    let r = SEE * s.seeK();
    if (s.isQuiet()) r *= 0.6;
    if (s.isNight) r *= 0.8;    // nachts schlafen sie im Stehen und merken Ivy später (plan.md 6d.5)
    return r;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    for (const h of this.list) {
      const wild = h.members.filter((a) => a.state === 'wild');
      if (!wild.length && !(h.members.some((a) => a.calfOf && a.calfOf.state === 'wild'))) continue;
      // erstes Treffen: Noah erklärt die Herde (und den Futterbeutel)
      if (playing && !s.told.mammoth && wild.some((a) => dist(g, a) < 430)) {
        s.told.mammoth = true;
        radio(t('mammothIntro'), null, () => wild.some((a) => a.state === 'wild'));
        s.skills.hint('food', true);
      }
      const near = wild.filter((a) => this.inHerd(a));
      if (h.mode === 'calm') {
        // Ivy läuft in die Herde: Kreis
        const busy = s.seq && near.includes(s.seq.a);
        if (playing && !busy && !NEU && near.some((a) => dist(g, a) < this.seeR())) this.circle(h, g);   // neu: Ring (syncNeu)
        // ab und zu trompetet eins (bei Nebel öfter: so findet man sie); ohne Krach
        else if ((h.callT -= dt) <= 0 && near.length) {
          h.callT = rnd(s.fog ? FOG_CALL : CALL);
          const a = near[Math.floor(Math.random() * near.length)];
          if (a.callT === undefined && a.mode !== 'eat') { a.callT = 0; this.cry(a, false, 0.75); }
        }
      } else if (h.mode === 'circle') {
        const ring = h.members.filter((a) => a.state === 'wild' && a.mode === 'circle');
        // Flucht nur, wenn Ivy selbst herankommt (nicht, weil ein Mammut auf seinem Weg in den Kreis an ihr vorbeiläuft)
        if (playing && g.still < 0.2 && ring.some((a) => !a.moving && dist(g, a) < FLEE * s.seeK())) this.flee(h, g);
        else {
          const far = ring.every((a) => dist(g, a) > this.seeR() + CALM_GAP);
          if (far) h.left -= dt * this.k.calmK() / CIRCLE_T;
          for (const a of ring) a.alertLeft = Math.max(0, h.left);
          if (h.left <= 0 || !ring.length) this.relax(h);
        }
      } else if (h.mode === 'flee') {
        if (h.members.every((a) => a.state !== 'wild' || a.mode !== 'flee')) { h.mode = 'calm'; h.callT = rnd(CALL); }
      }
      for (const a of h.members) if (a.state === 'wild') { this.updateAdult(a, h, dt); a.asleep = s.isNight && h.mode === 'calm' && a.mode === 'stand'; }   // nachts: schläft im Stehen (z)
      for (const a of h.members) if (a.calfOf && a.calfOf.state === 'wild') this.updateCalf(a.calfOf, h, dt);
    }
    this.thuds(dt);
  }

  // Trompeten: lang (Alarm, Fang) oder kurz; nie zwei übereinander (callAt sperrt, bis der letzte vorbei ist)
  cry(a, long = false, vol = 1) {
    callAt(this.s, long ? 'mammoth_1' : 'mammoth_2', a, { range: long ? 900 : 700, vol, len: long ? 3400 : 1450 });
  }

  // dumpfe Schritte und leichtes Beben (nur das nächste laufende Mammut, wild oder in der Schlange; Kälber sind zu leicht)
  thuds(dt) {
    const s = this.s, g = s.girl;
    this.thudT = (this.thudT || 0) - dt;
    if (s.phase !== 'play' && s.phase !== 'open') return;
    let best = null, bd = THUD_R;
    for (const a of s.animals) {
      if (a.sp !== 'mammoth' || a.calf || !a.moving || (a.state !== 'wild' && a.state !== 'follow' && a.state !== 'cargo')) continue;
      const d = dist(a, g);
      if (d < bd) { bd = d; best = a; }
    }
    if (!best) { this.thudWho = null; return; }
    const foot = Math.floor(best.walkAcc / 6);   // zwei Tritte je 12 Laufbilder
    if (best !== this.thudWho) { this.thudWho = best; this.thudFoot = foot; return; }
    if (foot === this.thudFoot) return;
    this.thudFoot = foot;
    if (this.thudT > 0) return;
    this.thudT = THUD_GAP;
    stepAt(s, 'mammoth', best, 1, THUD_R);
    const k = 1 - bd / SHAKE_R, cam = s.cameras.main;
    if (k > 0 && !cam.shakeEffect.isRunning) cam.shake(SHAKE_MS, SHAKE * k * (best.state === 'follow' ? 0.6 : 1));
  }

  // Kreis bilden: Mitte der Herde, Plätze ringsum (der erste zeigt zu Ivy), Kalb in die Mitte, eins trompetet
  circle(h, from) {
    const s = this.s, k = this.k;
    const near = h.members.filter((a) => this.inHerd(a) && !(s.seq && s.seq.a === a));   // das gerade aufgenommene bleibt stehen
    if (!near.length) return;
    const cc = { x: near.reduce((v, a) => v + a.x, 0) / near.length, y: near.reduce((v, a) => v + a.y, 0) / near.length };
    h.mode = 'circle'; h.left = 1; h.cc = cc;
    const a0 = Math.atan2((from.y - cc.y) * 2, from.x - cc.x);
    const slots = near.map((_, i) => {
      const an = a0 + Math.PI * 2 * i / near.length;
      return { x: cc.x + Math.cos(an) * RING_R, y: cc.y + Math.sin(an) * RING_R * 0.5 };
    });
    // jedes Mammut zum nächsten freien Platz
    const free = slots.slice();
    for (const a of near.slice().sort((p, q) => dist(p, from) - dist(q, from))) {
      const i = free.reduce((b, q, j) => (dist(a, q) < dist(a, free[b]) ? j : b), 0);
      a.slot = free.splice(i, 1)[0];
      if (a.fruit) { a.fruit.eater = null; a.fruit = null; }
      a.mode = 'circle'; a.modeT = 0; a.alertT = k.ALERT_T; a.alertLeft = 1; a.bubbleT = 0;
    }
    const caller = near.reduce((b, a) => (dist(a, from) < dist(b, from) ? a : b), near[0]);
    caller.callT = 0;
    this.cry(caller, true, 1.1);
    s.makeNoise(cc.x, cc.y, 'trumpet', TRUMPET_R);
    if (s.phase === 'play' && tellOnce('mammothCircle')) s.time.delayedCall(700, () => radio(t('mammothCircle'), null, () => h.mode === 'circle'));
  }

  // Krach in Hörweite (Scene.makeNoise): die ruhige Herde bildet den Kreis; ein weggelocktes Mammut lässt das Gras
  // liegen und geht zur Herde zurück. Kostet nur Zeit, nie den sanften Fang (deshalb immer false).
  scare(a, x, y, why) {
    const h = a.herdRef;
    if (!h || a.calf || a.state !== 'wild' || why === 'trumpet' || h.mode !== 'calm') return false;
    if (this.inHerd(a)) this.circle(h, { x, y });
    else if (a.mode === 'goto' || a.mode === 'eat') {
      if (a.fruit) { a.fruit.eater = null; a.fruit = null; }
      a.mode = 'return'; a.modeT = 0; a.goal = null; a.stuckT = 0; a.alertT = this.k.ALERT_T;
    }
    return false;
  }

  // Schneefall: die Herde steht dicht beisammen (plan.md 6d.5)
  herdR() { return HERD_R * (this.s.isSnow ? 0.55 : 1); }

  relax(h) {
    h.mode = 'calm'; h.callT = rnd(CALL);
    if (NEU) { h.sus = 0.5; for (const a of h.members) if (a.state === 'wild') a.sus = 0.5; }   // danach noch misstrauisch
    for (const a of h.members) {
      if (a.state !== 'wild' || a.mode !== 'circle') continue;
      a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND) * (this.s.isNight ? 2.5 : 1); a.alertLeft = 0;
    }
  }

  // zu nah am Kreis: die ganze Herde zieht zu einem anderen Platz (weit weg von Ivy); kein sanfter Fang mehr
  flee(h, from) {
    const s = this.s;
    // ein anderer Platz der Karte, weit genug weg von Ivy; davon der, der der Mitte am nächsten liegt (nicht in den Randgürtel)
    const mid = { x: 0, y: s.N * 16 + 16 };
    const spots = (s.isl.spots.mammoth || []).filter((p) => dist(p, h.c) > 150 && this.ok(p.x, p.y, 20));
    const away = spots.filter((p) => dist(p, from) > 320);
    const to = away.length ? away.reduce((b, p) => (dist(p, mid) < dist(b, mid) ? p : b))
      : spots.length ? spots.reduce((b, p) => (dist(p, from) > dist(b, from) ? p : b)) : h.c;
    h.mode = 'flee'; h.c = { x: to.x, y: to.y };
    const ring = h.members.filter((a) => a.state === 'wild' && a.mode === 'circle');
    ring.forEach((a, i) => {
      const an = Math.PI * 2 * i / ring.length + 0.6;
      a.mode = 'flee'; a.modeT = 0; a.spooked = true; a.alertT = this.k.ALERT_T; a.alertLeft = 0;
      a.goal = this.spotNear(h.c, 45, an);
    });
    s.makeNoise(h.cc.x, h.cc.y, 'trample');
    if (tellOnce('mammothFled')) s.time.delayedCall(800, () => radio(t('mammothFled')));
  }

  // freier Platz in der Nähe von c (zuerst in Richtung an)
  spotNear(c, r, an = Math.random() * Math.PI * 2) {
    const s = this.s;
    for (let k = 0; k < 12; k++) {
      const a = an + k * 2.4, rr = r * (k < 6 ? 1 : 0.5);
      const p = { x: c.x + Math.cos(a) * rr, y: c.y + Math.sin(a) * rr * 0.5 };
      if (this.ok(p.x, p.y)) return p;
    }
    return { x: c.x, y: c.y };
  }

  // Gras in Riechweite (das nächste, das noch keiner frisst; dem Teratorn nehmen sie es weg, src/teratorn.js mammothCheck)
  // from: von wo aus (nach dem Fressen: von dem Büschel aus, das es gerade gefressen hat, der Rüssel war ja dort)
  smell(a, from = a) {
    const s = this.s;
    const r = SMELL * this.k.smellK();
    return s.fruits.filter((f) => (!f.eater || (f.eater.sp === 'teratorn' && f.eater.state === 'wild')) && dist(f, from) < r).sort((p, q) => dist(p, from) - dist(q, from))[0] || null;
  }

  // Boden für Mammuts: kein Wasser, keine Findlinge und Bäume, nicht in den Randgürtel; Weiden, Schneewehen und Gras gehen
  ok(x, y, pad = PAD) { return this.s.walkable(x, y, pad, null, true); }

  // zu to laufen, um Findlinge und Wasser herum (eigene Wegsuche). Gibt die Strecke zurück, -1 = kommt nicht hin
  walk(a, to, v, dt) {
    const s = this.s;
    if (dist(a, to) < 1) return 0;
    if (a.routeTo !== to) { a.routeTo = to; a.route = this.path(a, to); a.replans = 0; a.stuckT = 0; }
    if (!a.route) return -1;
    let next = a.route[0];
    while (next && dist(a, next) < 1.5 && a.route.length > 1) { a.route.shift(); next = a.route[0]; }
    const st = this.steady(a, () => s.step(a, next, v * dt));
    if (st > 0.01) { a.moving = true; s.walkFrames(a, st, dt); a.stuckT = 0; return st; }
    // steckt fest (anderes Tier, Stufe): neu planen, nach dem dritten Mal aufgeben
    if ((a.stuckT = (a.stuckT || 0) + dt) > 0.8) {
      a.stuckT = 0;
      if (++a.replans > 2) return -1;
      a.route = this.path(a, to);
      if (!a.route) return -1;
    }
    return 0;
  }

  // Ufer für den Rüssel (src/duck.js updateDrink): eine Rüssellänge seitlich vor einer Seekachel am Ufer, an Land und erreichbar
  pokeSpot(a, ice) {
    const R = REACH * this.k.CS;
    const near = ice.slice().sort((p, q) => dist(p, a) - dist(q, a)).slice(0, 8);
    for (const f of near) for (const sx of a.x < f.x ? [-1, 1] : [1, -1]) {
      const p = { x: f.x + sx * R, y: f.y - 3 };
      if (dist(p, a) < 900 && this.ok(p.x, p.y) && this.path(a, p)) return { spot: p, ice: f };
    }
    return null;
  }
  sendToPoke(a, spot, ice, done) {
    a.mode = 'drinkGo'; a.modeT = 0; a.goal = spot; a.pokeAt = ice; a.onPoke = done; a.stuckT = 0;
  }

  // Blickrichtung ruhig halten: Mammuts werden nur von vorn gezeichnet, links oder rechts; ein Wechsel ist ein harter Sprung.
  // Nach einem Schritt bleibt die alte Richtung, solange es nicht deutlich (TURN_MIN) in die andere Richtung geht.
  steady(a, move) {
    const x0 = a.x, face0 = a.back ? !a.mirror : a.mirror;
    const st = move();
    if (st > 0.01) {
      const ux = (a.x - x0) / st, face = a.back ? !a.mirror : a.mirror;
      a.back = false;
      a.mirror = face !== face0 && Math.abs(ux) < TURN_MIN ? face0 : face;
    }
    return st;
  }
  // Bummelziel in der Herde: möglichst vor dem Mammut (in Blickrichtung), damit es sich nicht umdreht
  strollGoal(a, h) {
    const face = (a.back ? !a.mirror : a.mirror) ? 1 : -1, r = this.herdR();
    for (let k = 0; k < 10; k++) {
      const an = (Math.random() - 0.5) * 1.1, d = 35 + Math.random() * 55;
      const p = { x: a.x + face * Math.cos(an) * d, y: a.y + Math.sin(an) * d * 0.5 };
      if (dist(p, h.c) < r && this.ok(p.x, p.y) && this.clear(a, p)) return p;
    }
    return this.spotNear(h.c, r * (0.3 + 0.7 * Math.random()));   // vorn kein Platz mehr (Rand der Herde): dann doch umdrehen
  }

  // Weg auf einem 16-px-Raster (A*), dann geglättet; null = nicht erreichbar
  clear(p, q) {
    const n = Math.ceil(dist(p, q) / 4);
    for (let i = 1; i <= n; i++) if (!this.ok(p.x + (q.x - p.x) * i / n, p.y + (q.y - p.y) * i / n)) return false;
    return true;
  }
  path(from, to) {
    const s = this.s;
    if (this.clear(from, to)) return [to];
    if (!this.grid) {
      const b = s.isl.bounds, sz = 16;
      this.grid = { x0: b.x, y0: b.y, s: sz, w: Math.ceil(b.w / sz), h: Math.ceil(b.h / sz) };
      this.grid.c = new Uint8Array(this.grid.w * this.grid.h);
    }
    const G = this.grid;
    const cell = (p) => [Math.floor((p.x - G.x0) / G.s), Math.floor((p.y - G.y0) / G.s)];
    const pos = (i, j) => ({ x: G.x0 + (i + 0.5) * G.s, y: G.y0 + (j + 0.5) * G.s });
    const pass = (i, j) => {
      if (i < 0 || j < 0 || i >= G.w || j >= G.h) return false;
      const k = j * G.w + i;
      if (!G.c[k]) { const q = pos(i, j); G.c[k] = this.ok(q.x, q.y) ? 1 : 2; }
      return G.c[k] === 1;
    };
    const [si, sj] = cell(from);
    let [ti, tj] = cell(to);
    if (!pass(ti, tj)) return null;
    const key = (i, j) => j * G.w + i;
    const open = [[0, si, sj]], gs = new Map([[key(si, sj), 0]]), came = new Map();
    const hh = (i, j) => { const dx = Math.abs(i - ti), dy = Math.abs(j - tj); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
    let found = false, steps = 0;
    while (open.length && steps++ < 20000) {
      let bi = 0;
      for (let n = 1; n < open.length; n++) if (open[n][0] < open[bi][0]) bi = n;
      const [, i, j] = open[bi];
      open[bi] = open[open.length - 1]; open.pop();
      if (i === ti && j === tj) { found = true; break; }
      const gc = gs.get(key(i, j));
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj;
        if (!pass(ni, nj) || (di && dj && (!pass(i + di, j) || !pass(i, j + dj)))) continue;
        const ng = gc + (di && dj ? 1.41 : 1), k = key(ni, nj);
        if (ng < (gs.has(k) ? gs.get(k) : 1e9)) { gs.set(k, ng); came.set(k, key(i, j)); open.push([ng + hh(ni, nj), ni, nj]); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let k = key(ti, tj); k !== key(si, sj); k = came.get(k)) cells.unshift(pos(k % G.w, Math.floor(k / G.w)));
    cells.push(to);
    // glätten: von jedem Punkt so weit wie möglich geradeaus
    const out = [];
    let cur = from, i = 0;
    while (i < cells.length) {
      let j = cells.length - 1;
      while (j > i && !this.clear(cur, cells[j])) j--;
      out.push(cells[j]); cur = cells[j]; i = j + 1;
    }
    return out;
  }

  // Platz zum Fressen: eine Rüssellänge neben dem Gras, links oder rechts (zuerst die Seite, von der es kommt), sonst schräg
  eatSpot(a, f) {
    const CS = this.k.CS, sx = a.x < f.x ? -1 : 1, R = REACH * CS;
    for (const [dx, dy] of [[sx, 0], [-sx, 0], [sx * 0.8, -0.35], [sx * 0.8, 0.35], [-sx * 0.8, -0.35], [-sx * 0.8, 0.35], [sx * 0.55, 0], [-sx * 0.55, 0]]) {
      const p = { x: f.x + dx * R, y: f.y - 3 + dy * R };
      if (this.ok(p.x, p.y) && this.path(a, p)) return p;
    }
    return null;
  }

  updateAdult(a, h, dt) {
    const s = this.s, g = s.girl, CS = this.k.CS, busy = s.seq && s.seq.a === a;
    a.moving = false;
    a.modeT = (a.modeT || 0) + dt;
    if (busy) { s.faceTo(a, g, true); if (a.mode === 'eat' || (NEU && a.mode === 'graze')) return; }   // grasend aufgenommen: bleibt beim Grasen
    // Gras riechen: aus der ruhigen Herde und auf der Spur von Büschel zu Büschel
    const lead = NEU && a === this.leader(h);
    if (h.mode === 'calm' && ['graze', 'stand', 'stroll', 'return'].includes(a.mode) && !(lead && !this.alone(a))) {   // Leitkuh: bleibt bei der Herde
      const f = this.smell(a);
      if (f) {
        a.mode = 'goto'; a.modeT = 0; a.fruit = f; f.eater = a; a.spot = null; a.stuckT = 0;
        a.bubbleT = 2; a.bubbleKey = foodBubble(s.cfg);
      }
    }
    if (a.mode === 'graze' || a.mode === 'stand') {
      if (a.modeT > a.modeFor * (lead ? (a.mode === 'graze' ? LEAD_GRAZE : LEAD_STAND) : 1)) {
        if (a.mode === 'graze') { a.mode = 'stand'; a.modeFor = rnd(STAND) * (this.s.isNight ? 2.5 : 1); if (lead) { if (Math.random() < 0.5) a.mirror = !a.mirror; a.gaze = (Math.random() * 2 - 1) * 1.05; } }   // Leitkuh schaut sich um, auch etwas nach oben oder unten
        else { a.mode = 'stroll'; a.goal = this.strollGoal(a, h); a.stuckT = 0; }
        a.modeT = 0;
      }
    } else if (a.mode === 'stroll') {
      if (this.walk(a, a.goal, WALK * 0.7, dt) < 0) a.goal = { x: a.x, y: a.y };
      if (dist(a, a.goal) < 1) { a.mode = 'graze'; a.modeT = 0; a.modeFor = rnd(GRAZE); }
    } else if (a.mode === 'goto') {
      const f = a.fruit;
      if (!f || !s.fruits.includes(f)) { a.fruit = null; a.mode = 'return'; a.modeT = 0; a.goal = null; a.stuckT = 0; return; }
      // Platz neben dem Gras: der Rüssel greift von weitem hinein
      if (!a.spot) a.spot = this.eatSpot(a, f) || { x: f.x, y: f.y - 3 };
      if (this.walk(a, a.spot, FOOD_V * (s.isSnow ? 1.35 : s.isNight ? 0.7 : 1), dt) < 0) {   // Schneefall: Gras knapp, eilt hin; nachts träge
        // kommt nicht hin: nah genug, dann frisst es von hier, sonst gibt es auf und geht zur Herde
        if (dist(a, f) < REACH * CS * 1.6) { a.mode = 'eat'; a.modeT = 0; a.eatT = 0; }
        else { f.eater = null; a.fruit = null; a.mode = 'return'; a.modeT = 0; a.goal = null; return; }
      }
      if (dist(a, a.spot) < 1) { a.mode = 'eat'; a.modeT = 0; a.eatT = 0; }
      if (a.mode === 'eat') { a.back = false; a.mirror = f.x > a.x; a.moving = false; this.tellEat(a); if (NEU && s.lab) s.lab.tastyPop(a); }
    } else if (a.mode === 'eat') {
      a.eatT += dt;
      const f = a.fruit;
      const T = this.eatDur(a);
      if (f) f.bites = Math.min(3, Math.floor(a.eatT / T * 3.4));
      if (a.eatT >= T) {
        const at = f ? { x: f.x, y: f.y } : a;
        if (f) { s.removeFruit(f); a.fruit = null; }
        const n = this.smell(a, at);
        if (n) { a.mode = 'goto'; a.fruit = n; n.eater = a; a.spot = null; a.stuckT = 0; }
        else { a.mode = 'return'; a.goal = this.spotNear(h.c, this.herdR() * 0.6); a.stuckT = 0; }
        a.modeT = 0;
      }
    } else if (a.mode === 'return') {
      if (!a.goal) a.goal = this.spotNear(h.c, this.herdR() * 0.6);
      if (this.walk(a, a.goal, a.runBack ? FLEE_V : WALK, dt) < 0) a.goal = { x: a.x, y: a.y };
      if (dist(a, a.goal) < 1) { a.runBack = false; a.mode = 'graze'; a.modeT = 0; a.modeFor = rnd(GRAZE); a.goal = null; }
    } else if (a.mode === 'drinkGo') {
      // allein zum See (die Herde bleibt, wo sie ist), an Land bleiben
      if (this.walk(a, a.goal, WALK * 1.4, dt) < 0) { a.mode = 'return'; a.modeT = 0; a.goal = null; return; }
      if (dist(a, a.goal) < 1) { a.mode = 'sip'; a.modeT = 0; a.back = false; a.mirror = a.pokeAt.x > a.x; }
    } else if (a.mode === 'sip') {
      // Rüssel ins Eis: nach einem Moment bricht es, dann noch kurz trinken und zurück zur Herde
      if (a.onPoke && a.modeT > 1.6) { const f = a.onPoke; a.onPoke = null; f(); }
      if (a.modeT > 4) { a.mode = 'return'; a.modeT = 0; a.goal = null; }
    } else if (a.mode === 'circle') {
      if (dist(a, a.slot) > 1) { if (this.walk(a, a.slot, CIRCLE_V * (s.isNight ? 0.6 : 1), dt) < 0) a.slot = { x: a.x, y: a.y }; }
      else { a.back = false; a.mirror = a.slot.x > h.cc.x; }   // Stoßzähne nach außen
    } else if (a.mode === 'flee') {
      if (this.walk(a, a.goal, FLEE_V, dt) < 0) a.goal = { x: a.x, y: a.y };
      if (dist(a, a.goal) < 1) { a.mode = 'stand'; a.modeT = 0; a.modeFor = rnd(STAND); a.stuckT = 0; }
    }
  }

  // erste Futterspur: Noah sagt, ob es weit genug weg ist
  tellEat(a) {
    const s = this.s;
    if (dist(s.girl, a) > 380) return;
    if (this.apart(a)) { if (tellOnce('mammothApart')) radio(t('mammothApart'), null, () => a.mode === 'eat' && a.state === 'wild'); }
    else if (tellOnce('mammothNear')) radio(t('mammothNear'), null, () => a.mode === 'eat' && a.state === 'wild');
  }

  // Kalb: bleibt dicht bei der Mutter (hinter ihr), im Kreis in der Mitte
  updateCalf(c, h, dt) {
    const s = this.s, m = c.mother, CS = this.k.CS;
    c.moving = false;
    let to;
    if (h.mode === 'circle' && m.mode === 'circle' && m.state === 'wild') to = h.cc;
    else {
      const side = m.mirror ? -1 : 1;   // hinter der Mutter (sie schaut nach links, wenn nicht gespiegelt)
      to = { x: m.x + side * 62 * CS, y: m.y + 10 * CS };
      if (!this.ok(to.x, to.y, 6)) to = { x: m.x - side * 62 * CS, y: m.y + 10 * CS };   // dort Wasser oder Fels: andere Seite
      if (!this.ok(to.x, to.y, 6)) to = { x: m.x, y: m.y + 18 * CS };
    }
    const d = dist(c, to);
    if (d > 3) {
      const v = Math.min(CALF_V, 12 + d * 0.9);
      const st = this.steady(c, () => s.step(c, to, v * dt, true));
      if (st > 0) { c.moving = true; c.walkAcc += st / (this.k.travelCalf * CS / 12); }
    } else { c.back = false; c.mirror = m.mirror; }
  }

  // Bild eines Mammuts (Mutter, Herde, Kalb); null = die allgemeinen Regeln der Szene
  frame(a) {
    const s = this.s, FPS = this.k.FPS, fr = s.time_ * FPS + 17 * a.i;
    if (a.calf) {
      if (a.state === 'joy' || (a.joyT !== undefined && a.joyT * FPS < 24)) return ['mammoth-calfJoy', Math.min(23, (a.joyT || 0) * FPS)];
      return [a.moving ? 'mammoth-calfWalk' : 'mammoth-calfIdle', a.moving ? a.walkAcc : fr];
    }
    if (a.state === 'joy') return ['mammoth-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return ['mammoth-trumpet', Math.min(23, a.callT * FPS)];
    if (a.state === 'wild') {
      if (a.mode === 'circle' && !a.moving) return ['mammoth-defend', fr];
      if (a.mode === 'eat') return ['mammoth-graze', a.eatT * FPS];
      if ((a.mode === 'graze' || a.mode === 'sip') && !a.moving) return ['mammoth-graze', fr];
    }
    if (a.moving) return ['mammoth-walk', a.walkAcc];
    return ['mammoth-idle', fr];
  }
}
