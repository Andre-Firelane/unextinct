// Landkrokodil Quinkana (Australien, Outback, plan.md 6f „Der Wächter am Wasser“, Andre 17. und 19. Dezember 2026).
// - Es lauert im Wasserloch (float, nur Rücken und Augen schauen heraus).
// - Köder: Ivy legt einen Fisch an Land (Futter-Knopf in Riechweite, wants(); jeder Fang im Outback gibt einen). Riecht es ihn (SMELL) und steht
//   Ivy nicht zu nah daran (IVY_R), schwimmt es zum Ufer, kriecht hinaus und läuft hin (Quinkana war ein Landjäger).
// - Es frisst (EAT), döst danach an Land (DOZE, ein Ring zeigt die Zeit) und kriecht zurück ins Wasser. Kein Scheitern:
//   dann eben noch ein Fisch. Nach FULL Fischen ist es satt und sonnt sich mit offenem Maul am Ufer: bereit.
// - Kommt Ivy laut (ohne Leise-Sohlen) in Bewegung nah heran, solange es an Land ist: es faucht (Warnung, Aufmerksamkeits-Ring).
//   Bleibt sie stehen, beruhigt es sich; geht sie weiter auf es zu, flieht es ins Wasser (erschreckt, sanfter Fang weg).
// - Dingos klauen den Fisch, solange es ihn noch nicht frisst (src/dingo.js); dann schwimmt es einfach zurück.
// - In Ivys Schlange bleibt es ein Raubtier: Kängurus in der Nähe erschrecken (wie die Säbelzahnkatze, src/smilodon.js).
import { radio } from './ui/radio.js';
import { t } from './text.js';

const SMELL = 620;             // so weit riecht es einen Fisch an Land (vom Lauerplatz aus)
const IVY_R = 130;             // so nah darf Ivy dem Fisch nicht sein, sonst bleibt es im Wasser
const SWIM = 30;               // Schwimmen (Weltpixel pro Sekunde)
const WALK = 40;               // Laufen an Land
const RUN = 90;                // Flucht ins Wasser
const EAT = 3.5;               // so lange frisst es
const DOZE = 16;               // danach döst es so lange an Land, dann kriecht es zurück
const FULL = 2;                // nach so vielen Fischen ist es satt (sonnt sich, bereit)
const HEAD = 86;               // Abstand Fuß–Schnauze beim Fressen (Figur mal CS)
const HISS_R = 100;            // so nah darf Ivy (laut, in Bewegung) an Land kommen, dann faucht es
const QUIET_R = 40;            // mit Leise-Sohlen erst so nah
const WARN_GRACE = 0.7;        // Warnung: so lange darf sich Ivy noch bewegen
const WARN_T = 3;              // so lange muss Ivy stillstehen (oder weg sein), dann beruhigt es sich
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const STUCK = 9;               // kommt es an Land so lange nicht an, gibt es auf und kriecht zurück
const PRED_R = 115;            // in der Schlange: so nah erschrecken Kängurus (Andre, 19. Dezember 2026: 190 war zu weit)
const LINE_CD = 6;             // dasselbe Tier höchstens alle so viele Sekunden
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);

export class Crocs {
  // k: { CS, FPS }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'quinkana');
    for (const a of this.list) {
      a.home = { x: a.x, y: a.y };
      a.mode = 'lurk'; a.modeT = 0; a.fed = 0; a.fish = null; a.route = null; a.cool = 2;
    }
    this.ring = scene.add.graphics().setDepth(9.2e4);
  }

  ready(a) { return a.state === 'wild' && a.mode === 'bask' && a.modeT > 0.6; }
  // Futter-Knopf legt hier einen Köderfisch statt Futter: ein hungriges wildes Krokodil röche ihn von Ivys Platz aus
  wants(g) { return this.list.some((a) => a.state === 'wild' && a.fed < FULL && a.mode !== 'bask' && dist(g, a.home) < SMELL); }
  onLand(a) { return a.state === 'wild' && ['climbOut', 'toFish', 'eat', 'doze', 'back', 'bask', 'hiss', 'retreat'].includes(a.mode); }
  set(a, m) { a.mode = m; a.modeT = 0; }

  // ein Fisch an Land in Riechweite, an dem Ivy nicht steht (der nächste)
  pick(a) {
    const s = this.s;
    return s.fruits.filter((f) => f.fish && !f.croc && !f.dingo && dist(f, a.home) < SMELL && s.hippoRoute(a.home, f)).sort((p, q) => dist(a, p) - dist(a, q))[0] || null;
  }
  // Platz zum Fressen: Schnauze am Fisch, Körper zum Wasser hin
  // (erst die Seite, von der es kommt; liegt dort der Schwanz über dem Wasser, die andere)
  spot(f, from) {
    const s = this.s, CS = this.k.CS, pref = from.x >= f.x ? 1 : -1;
    const fits = (p, side) => [0, 40, 80].every((d) => s.onLand(p.x + side * d * CS, p.y)) && s.onLand(p.x, p.y - 8) && s.onLand(p.x, p.y + 8);
    for (const k of [1, 0.8]) for (const side of [pref, -pref]) {
      const p = { x: f.x + side * HEAD * CS * k, y: f.y };
      if (fits(p, side)) return p;
    }
    for (const k of [1, 0.75, 0.5]) { const p = { x: f.x + pref * HEAD * CS * k, y: f.y }; if (s.onLand(p.x, p.y)) return p; }
    return { x: f.x, y: f.y };
  }
  dropFish(a) { if (a.fish) { a.fish.croc = null; a.fish = null; } }
  // zurück ins Wasser (nach dem Dösen, ohne Fisch oder erschreckt): zum Ufer, dann hinein
  goBack(a, run = false) {
    this.dropFish(a);
    if (!a.route) { this.set(a, 'swimIn'); return; }
    this.set(a, run ? 'retreat' : 'back');
  }
  // Warnung: faucht Ivy an, Kopf zu ihr
  warn(a) {
    a.warnFrom = a.mode; this.set(a, 'hiss'); a.warnD = iso(this.s.girl, a); a.moving = false; a.alarmLeft = 1;
    this.s.faceTo(a, this.s.girl, true);
    if (!this.s.told.crocHiss) { this.s.told.crocHiss = true; radio(t('crocHiss'), null, () => a.mode === 'hiss' && a.state === 'wild'); }
  }
  scare() { return false; }   // Krach stört es nicht (im Wasser hört es nichts, an Land zählt nur, ob Ivy näher kommt)

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', CS = this.k.CS;
    // in der Schlange: Kängurus in der Nähe erschrecken
    if (playing) for (const c of this.list) if (c.state === 'follow') for (const o of s.animals) {
      if (o.state !== 'wild' || o.sp !== 'kangaroo' || o.rooTest || dist(o, c) > PRED_R || (o.crocT || 0) > s.time_) continue;
      o.crocT = s.time_ + LINE_CD;
      if (!['alarm', 'flee'].includes(o.mode)) { s.roos.alarm(o); if (!s.told.crocLine) { s.told.crocLine = true; s.time.delayedCall(700, () => radio(t('crocLine'))); } }
    }
    for (const a of this.list) {
      if (a.state !== 'wild') { this.dropFish(a); continue; }
      a.modeT += dt; a.moving = false;
      const busy = s.seq && s.seq.a === a;
      if (playing && !s.told.croc && dist(g, a) < 400) { s.told.croc = true; radio(t('crocIntro'), null, () => a.state === 'wild'); }
      // Fisch weg (Dingos), solange es noch hingeht: zurück
      if (a.fish && (!s.fruits.includes(a.fish) || a.fish.dingo) && ['swimOut', 'climbOut', 'toFish'].includes(a.mode)) { a.fish = null; this.goBack(a); }
      // an Land: Ivy kommt laut und in Bewegung nah heran
      if (playing && !busy && g.still < MOVING && ['toFish', 'eat', 'doze', 'back'].includes(a.mode)) {
        if (iso(g, a) < (s.isQuiet() ? QUIET_R : HISS_R) * CS / 0.8) { this.warn(a); continue; }
      }
      const R = a.route, F = this.k.FPS;
      const walk = (p, v) => { const st = s.step(a, p, v * dt, false, true); if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } return dist(a, p) < 3; };
      const glide = (p, v) => { const st = s.step(a, p, v * dt, true); if (st > 0) { a.moving = true; a.walkAcc += dt * F; } return dist(a, p) < 1.5; };
      if (a.mode === 'lurk') {
        a.cool -= dt;
        if (dist(a, a.home) > 2) glide(a.home, SWIM);
        if (!playing || a.cool > 0 || a.modeT < 1) continue;
        const f = this.pick(a);
        if (!f) continue;
        if (iso(g, f) < IVY_R) {   // Ivy steht am Fisch
          if (!s.told.crocWait) { s.told.crocWait = true; radio(t('crocWait'), null, () => a.mode === 'lurk' && a.state === 'wild'); }
          continue;
        }
        a.fish = f; f.croc = a; a.route = s.hippoRoute(a.home, f); a.goal = this.spot(f, a.route.e);
        // ganz aus dem Wasser kriechen (der lange Körper soll nicht über der Kante hängen), dann erst zum Fisch
        { const R = a.route, l = dist(R.e, R.m) || 1, k = Math.min(46, l * 0.6), p = { x: R.e.x + (R.m.x - R.e.x) / l * k, y: R.e.y + (R.m.y - R.e.y) / l * k };
          if (s.onLand(p.x, p.y)) R.e = p; }
        this.set(a, 'swimOut');
      } else if (a.mode === 'swimOut') {
        if (glide(R.w, SWIM)) this.set(a, 'climbOut');
      } else if (a.mode === 'climbOut') {
        if (glide(R.e, WALK * 0.7)) this.set(a, 'toFish');
      } else if (a.mode === 'toFish') {
        if (walk(a.goal, WALK)) { this.set(a, 'eat'); a.fish.eater = a; a.mirror = a.fish.x > a.x; a.back = false; }
        else if (a.modeT > STUCK) this.goBack(a);
      } else if (a.mode === 'eat') {
        if (a.fish && a.modeT > 1.1) { if (s.echidnas) s.echidnas.fed(a.fish, 'croc');   // Fisch auf einem Termitenhügel: es kriecht schwer darüber und drückt ihn ein
          if (s.fruits.includes(a.fish)) s.removeFruit(a.fish); a.fish = null; a.gulp = true; }   // geschnappt
        if (a.modeT > EAT && !busy) {
          if (a.fish && s.fruits.includes(a.fish)) s.removeFruit(a.fish);
          a.fish = null; a.gulp = false; a.fed++;
          if (a.fed >= FULL) {
            this.set(a, 'bask');
            if (!s.told.crocBask) { s.told.crocBask = true; radio(t('crocBask'), null, () => a.mode === 'bask' && a.state === 'wild'); }
          } else {
            this.set(a, 'doze'); a.dozeFor = DOZE;
            if (!s.told.crocDoze) { s.told.crocDoze = true; radio(t('crocDoze'), null, () => a.mode === 'doze' && a.state === 'wild'); }
          }
        }
      } else if (a.mode === 'doze') {
        if (a.modeT > a.dozeFor && !busy) this.goBack(a);
      } else if (a.mode === 'back' || a.mode === 'retreat') {
        if (walk(R.e, a.mode === 'retreat' ? RUN : WALK) || a.modeT > STUCK) { a.x = R.e.x; a.y = R.e.y; this.set(a, 'climbIn'); }
      } else if (a.mode === 'climbIn') {
        if (glide(R.w, WALK * 0.7)) this.set(a, 'swimIn');
      } else if (a.mode === 'swimIn') {
        if (glide(a.home, SWIM)) { this.set(a, 'lurk'); a.cool = 3; a.route = null; }
      } else if (a.mode === 'hiss') {
        s.faceTo(a, g, true);
        const moving = g.still < MOVING && !s.isQuiet(), d = iso(g, a);
        if (a.modeT <= WARN_GRACE) a.warnD = Math.min(a.warnD, d);
        // geht Ivy weiter auf es zu: flieht ins Wasser (erschreckt); bleibt sie stehen oder geht weg: beruhigt sich
        if (playing && !busy && a.modeT > WARN_GRACE && moving && d < a.warnD - 6) { a.spooked = true; this.goBack(a, true); continue; }
        if (!moving || d > a.warnD) a.alarmLeft -= dt / WARN_T * (d > HISS_R * 1.4 ? 2 : 1);
        if (a.alarmLeft <= 0) {
          const from = a.warnFrom;
          if (from === 'toFish' && a.fish && s.fruits.includes(a.fish)) this.set(a, 'toFish');
          else if (from === 'eat' && (a.gulp || (a.fish && s.fruits.includes(a.fish)))) { this.set(a, 'eat'); a.modeT = a.gulp ? 1.2 : 0; }
          else if (from === 'doze') { this.set(a, 'doze'); a.dozeFor = Math.max(4, a.dozeFor * 0.5); }
          else this.goBack(a);
        }
      }
    }
  }

  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS, T = this.s.time_ * F + 11 * a.i;
    if (a.mode === 'lurk') return ['quinkana-float', T];
    if (a.mode === 'swimOut' || a.mode === 'swimIn') return ['quinkana-swim', a.walkAcc];
    if (a.mode === 'eat') return ['quinkana-eat', a.modeT * F];
    if (a.mode === 'doze') return ['quinkana-sleep', T];
    if (a.mode === 'bask') return ['quinkana-bask', T];
    if (a.mode === 'hiss') return ['quinkana-hiss', Math.min(23, a.modeT * F)];
    if (a.moving) return ['quinkana-walk', a.walkAcc];
    return ['quinkana-idle', T];
  }

  // Ring über dem dösenden Krokodil: wie lange es noch an Land bleibt
  draw(off) {
    const g = this.ring, CS = this.k.CS;
    g.clear();
    for (const a of this.list) {
      if (a.state !== 'wild' || a.mode !== 'doze') continue;
      const left = Math.max(0, 1 - a.modeT / a.dozeFor), x = a.x + (a.mirror ? 20 : -20) * CS, y = a.y + off(a) - 62 * CS, r = 9;
      g.fillStyle(0x2C3A44, 0.35).fillCircle(x, y, r + 2.5);
      g.lineStyle(3, 0xF7EEDC, 0.95).beginPath().arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2, false).strokePath();
      g.fillStyle(0xF7EEDC, 1).fillCircle(x, y, 2);
    }
  }
  destroy() { this.ring.destroy(); }
}
