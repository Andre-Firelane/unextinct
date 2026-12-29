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
import { tellOnce } from './told.js';
import { sfx } from './sound.js';

// Neues Fangsystem (Andre, 29. Dezember 2026; Sinne aus src/lab.js P.quinkana):
// - Im Wasser nie aufnehmbar; der Blick schwenkt übers Ufer, hören kann es dort nichts. Ring voll: taucht ab (UNDER), kostet
//   nur Zeit.
// - Fisch (hinlegen oder werfen; Ivy darf versteckt daneben bleiben): frisst, hebt den Kopf, döst, hebt den Kopf, döst,
//   kriecht zurück. Beim Fressen und Dösen bereit (Balken), jeder Fisch ist ein neuer Versuch.
// - Schleichen: alle SUN_GAP Sekunden sonnt es sich von selbst SUN_T an Land (Augen zu, bereit), am liebsten nahe einer Deckung.
// - Tempo: Ring an Land voll = faucht (Schreckstarre, bereit), rennt ins Wasser, Platschen = Krach.
const SUN_FIRST = [14, 22], SUN_GAP = [35, 45], SUN_T = 8.5;
const EAT_NEU = 3, NAPS = 2, NAP_T = 3.4, PEEK_T = 1.3;       // nach dem Fressen: so oft und so lange döst es, dazwischen schaut es auf
const UNDER = [13, 17], SPLASH_R = 300;
const SWAY_V = 0.7, SWAY_HOLD = [1.5, 3];      // Blick im Wasser: Schwenktempo (rad/s), Halten
const LAND_STARE = new Set(['toFish', 'toSun', 'eat', 'doze', 'peek', 'bask', 'back']);
const rnd = ([a, b]) => a + Math.random() * (b - a);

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
      a.mode = 'lurk'; a.modeT = 0; a.fed = 0; a.fish = null; a.route = null; a.cool = 2; a.sunIn = rnd(SUN_FIRST);
    }
    this.ring = scene.add.graphics().setDepth(9.2e4);
  }

  ready(a) { return a.state === 'wild' && a.mode === 'bask' && a.modeT > 0.6; }
  // Futter-Knopf legt hier einen Köderfisch statt Futter: ein hungriges wildes Krokodil röche ihn von Ivys Platz aus
  wants(g) {
    if (this.list.some((a) => a.lab)) return this.list.some((a) => a.state === 'wild' && dist(g, a.home) < this.smell(a));
    return this.list.some((a) => a.state === 'wild' && a.fed < FULL && a.mode !== 'bask' && dist(g, a.home) < SMELL);
  }
  smell(a) { return a.lab ? SMELL * (this.s.lab.smellK || 1) : SMELL; }   // Lockente: weiter
  onLand(a) { return a.state === 'wild' && ['climbOut', 'toFish', 'eat', 'doze', 'back', 'bask', 'hiss', 'retreat', 'toSun', 'peek', 'stare', 'freeze'].includes(a.mode); }
  set(a, m) { a.mode = m; a.modeT = 0; }

  // ein Fisch an Land in Riechweite, an dem Ivy nicht steht (der nächste)
  pick(a) {
    const s = this.s;
    return s.fruits.filter((f) => f.fish && !f.croc && !f.dingo && dist(f, a.home) < this.smell(a) && s.hippoRoute(a.home, f)).sort((p, q) => dist(a, p) - dist(a, q))[0] || null;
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
  // ---------- neues Fangsystem ----------
  // Ring im Wasser voll: taucht ab (kein Aufschrecken)
  dive(a) {
    this.dropFish(a); a.route = null; a.sus = 0; a.moving = false;
    this.set(a, 'under'); a.modeFor = rnd(UNDER);
    sfx('splash_1', { vol: 0.4, detune: -400 });
    if (tellOnce('crocDive')) radio(t('crocDive'), null, () => a.state === 'wild');
  }
  // nach dem Fauchen (src/lab.js spookAct): rennt ins Wasser
  fleeNeu(a) { a.sus = 0.4; a.diveAfter = true; this.goBack(a, true); a.goal = a.route ? a.route.e : null; }
  // misstrauisch: an Land hebt es den Kopf und schaut Ivy an, bis sich der Ring gelegt hat; im Wasser schwenkt der Blick zu ihr
  stare(a) {
    const g = this.s.girl;
    if (a.mode === 'lurk') { a.aimAng = Math.atan2((g.y - a.y) * 2, g.x - a.x); a.holdT = 1.2; return; }
    if (a.mode !== 'stare' && !LAND_STARE.has(a.mode)) return;
    this.s.faceTo(a, g, true);
    if (a.mode === 'stare') return;
    a.stareFrom = a.mode; a.stareT = a.modeT; this.set(a, 'stare'); a.moving = false;
  }
  nap(a) { this.set(a, 'doze'); a.modeFor = NAP_T * this.s.lab.eatK * this.calmK(a); }
  calmK(a) { return a.lab.busy[0] / 4; }   // nervös: kürzere Fenster
  // ganz aus dem Wasser kriechen, dann erst weiter (wie beim Fisch)
  outRoute(a, m) {
    const s = this.s, R = s.hippoRoute(a.home, m);
    if (!R) return null;
    const l = dist(R.e, R.m) || 1, k = Math.min(46, l * 0.6), p = { x: R.e.x + (R.m.x - R.e.x) / l * k, y: R.e.y + (R.m.y - R.e.y) / l * k };
    if (s.onLand(p.x, p.y)) R.e = p;
    return R;
  }
  // Sonnenplatz am Ufer: nicht bei Ivy (außer sie ist versteckt), genug Platz für den langen Körper, am liebsten mit Deckung
  // in Schleichweite
  sunSpot(a) {
    const s = this.s, g = s.girl, L = s.lab, CS = this.k.CS, out = [];
    for (let i = 0; i < 32; i++) {
      const w = (i + Math.random()) / 32 * Math.PI * 2, u = { x: Math.cos(w), y: Math.sin(w) * 0.5 };
      let d = 20;
      while (d < 420 && !s.onLand(a.home.x + u.x * d, a.home.y + u.y * d)) d += 8;
      if (d >= 420) continue;
      const m = { x: a.home.x + u.x * (d + 85), y: a.home.y + u.y * (d + 85) };
      if (![-60, 0, 60].every((q) => s.walkable(m.x + q * CS, m.y, 10, a, true)) || (iso(g, m) < 170 && !L.hiddenFrom(m))) continue;
      const R = this.outRoute(a, m);
      if (!R || !s.walkable(R.e.x, R.e.y, 10, a, true)) continue;
      let near = 0;
      for (let q = 0; q < 24; q++) { const v = q / 12 * Math.PI * 2, r = q < 12 ? 110 : 170, tl = L.tileOf(m.x + Math.cos(v) * r, m.y + Math.sin(v) * r / 2); if (L.thicket.has(tl)) near = 1; else if (L.rock.has(tl)) near = Math.max(near, 0.7); }
      out.push({ m, R, v: near + Math.random() * 0.6 });
    }
    return out.sort((p, q) => q.v - p.v)[0] || null;
  }
  sway(a, dt) {
    if (a.faceAng === undefined) { a.faceAng = a.mirror ? 0 : Math.PI; a.aimAng = a.faceAng; a.holdT = 1; }
    const D = Math.atan2(Math.sin(a.aimAng - a.faceAng), Math.cos(a.aimAng - a.faceAng)), st = SWAY_V * dt * (a.sus > a.lab.wary ? 2.5 : 1);
    if (Math.abs(D) > st) a.faceAng += Math.sign(D) * st;
    else { a.faceAng = a.aimAng; if ((a.holdT -= dt) <= 0) { a.holdT = rnd(SWAY_HOLD); a.aimAng = a.faceAng + (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 1.3); } }
    if (Math.abs(Math.cos(a.faceAng)) > 0.2) a.mirror = Math.cos(a.faceAng) > 0;   // nicht flackern, wenn es fast senkrecht schaut
    a.back = false;
  }
  updateNeu(a, dt, busy, playing) {
    const s = this.s, g = s.girl, lab = s.lab, F = this.k.FPS, R = a.route;
    if (playing && dist(g, a) < 400 && tellOnce('crocIntroNeu')) radio(t('crocIntroNeu'), null, () => a.state === 'wild');
    if (busy) { a.modeT -= dt; return; }   // Aufnahme: bleibt liegen
    if (a.mode === 'freeze') return;       // faucht (Dauer: src/lab.js FREEZE)
    if (a.mode !== 'lurk') a.faceAng = undefined;
    if (a.fish && (!s.fruits.includes(a.fish) || a.fish.dingo) && ['swimOut', 'climbOut', 'toFish'].includes(a.mode)) { a.fish = null; this.goBack(a); }
    const walk = (p, v) => { a.goal = p; const st = s.step(a, p, v * dt, false, true); if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } return dist(a, p) < 3; };
    const glide = (p, v) => { const st = s.step(a, p, v * dt, true); if (st > 0) { a.moving = true; a.walkAcc += dt * F; } return dist(a, p) < 1.5; };
    const m = a.mode;
    if (m === 'lurk') {
      this.sway(a, dt);
      a.cool -= dt;
      if (playing) a.sunIn -= dt;
      if (!playing || a.cool > 0 || a.modeT < 1 || a.sus > a.lab.wary) return;
      const f = this.pick(a);
      if (f) {
        if (iso(g, f) < IVY_R && !lab.hiddenFrom(f)) { if (!s.told.crocWaitNeu) { s.told.crocWaitNeu = true; radio(t('crocWaitNeu'), null, () => a.mode === 'lurk' && a.state === 'wild'); } }
        else if ((a.route = this.outRoute(a, f))) { a.fish = f; f.croc = a; a.goal = this.spot(f, a.route.e); a.sun = null; this.set(a, 'swimOut'); return; }
      }
      if (a.sunIn <= 0) {
        const q = this.sunSpot(a);
        a.sunIn = q ? rnd(SUN_GAP) : 5;
        if (q) { a.route = q.R; a.sun = q.m; this.set(a, 'swimOut'); }
      }
    } else if (m === 'swimOut') { if (glide(R.w, SWIM * 1.4)) this.set(a, 'climbOut'); }
    else if (m === 'climbOut') { if (glide(R.e, WALK * 0.7)) { this.set(a, a.fish ? 'toFish' : 'toSun'); if (a.fish) a.fishAt = this.spot(a.fish, R.e); } }
    else if (m === 'toFish') {
      if (walk(a.fishAt, WALK)) {
        this.set(a, 'eat'); a.modeFor = EAT_NEU * lab.eatK * this.calmK(a); a.naps = NAPS; a.fish.eater = a; a.mirror = a.fish.x > a.x; a.back = false; lab.tastyPop(a);
        if (tellOnce('crocEatNeu')) radio(t('crocEatNeu'), null, () => a.state === 'wild');
      } else if (a.modeT > STUCK) this.goBack(a);
    } else if (m === 'toSun') {
      if (walk(a.sun, WALK) || a.modeT > STUCK) { this.set(a, 'bask'); a.modeFor = SUN_T * this.calmK(a); a.moving = false; if (tellOnce('crocSun')) radio(t('crocSun'), null, () => a.mode === 'bask' && a.state === 'wild'); }
    } else if (m === 'eat' || m === 'doze' || m === 'bask') {
      if (a.fish && a.modeT > 1.1) { if (s.echidnas) s.echidnas.fed(a.fish, 'croc'); if (s.fruits.includes(a.fish)) s.removeFruit(a.fish); a.fish = null; }
      if (a.modeT <= a.modeFor) return;
      if (m === 'bask' || (m === 'doze' && --a.naps <= 0)) { this.goBack(a); return; }
      this.set(a, 'peek'); a.modeFor = PEEK_T; a.gaze = (Math.random() * 2 - 1) * 1.05;
    } else if (m === 'peek') { if (a.modeT > a.modeFor) this.nap(a); }
    else if (m === 'stare') {
      if (a.modeT > 1 && a.sus < a.lab.wary * 0.6) {
        const from = a.stareFrom, T = a.stareT;
        a.gaze = undefined;
        if (from === 'toFish' && !(a.fish && s.fruits.includes(a.fish))) this.goBack(a);
        else { this.set(a, from); a.modeT = from === 'toFish' || from === 'toSun' || from === 'back' ? 0 : T; if (from === 'eat' && a.fish) a.mirror = a.fish.x > a.x; }
      }
    } else if (m === 'back' || m === 'retreat') {
      if (walk(R.e, m === 'retreat' ? RUN : WALK) || a.modeT > STUCK) { a.x = R.e.x; a.y = R.e.y; this.set(a, 'climbIn'); }
    } else if (m === 'climbIn') {
      if (glide(R.w, a.diveAfter ? RUN : WALK * 0.7)) {
        if (a.diveAfter) { a.diveAfter = false; s.makeNoise(a.x, a.y, 'croc', SPLASH_R); sfx('splash_1', { vol: 0.6 }); this.set(a, 'under'); a.modeFor = rnd(UNDER); a.route = null; a.sus = 0; }
        else this.set(a, 'swimIn');
      }
    } else if (m === 'under') {
      a.seen = Math.max(0, a.seen - dt / 0.35);
      if (a.modeT > a.modeFor) { a.x = a.home.x; a.y = a.home.y; this.set(a, 'swimIn'); }
    } else if (m === 'swimIn') {
      a.seen = Math.min(1, a.seen + dt / 0.5);
      if (glide(a.home, SWIM) && a.seen >= 1) { this.set(a, 'lurk'); a.cool = 3; a.route = null; }
    }
  }
  scare() { return false; }   // Krach stört es nicht (im Wasser hört es nichts, an Land zählt nur, ob Ivy näher kommt)

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', CS = this.k.CS;
    // in der Schlange: Kängurus in der Nähe erschrecken
    if (playing) for (const c of this.list) if (c.state === 'follow') for (const o of s.animals) {
      if (o.state !== 'wild' || o.sp !== 'kangaroo' || o.rooTest || dist(o, c) > PRED_R || (o.crocT || 0) > s.time_) continue;
      o.crocT = s.time_ + LINE_CD;
      if (!['alarm', 'freeze', 'flee'].includes(o.mode)) { s.roos.alarm(o); if (!s.told.crocLine) { s.told.crocLine = true; s.time.delayedCall(700, () => radio(t('crocLine'))); } }
    }
    for (const a of this.list) {
      if (a.state !== 'wild') { this.dropFish(a); continue; }
      a.modeT += dt; a.moving = false;
      const busy = s.seq && s.seq.a === a;
      if (a.lab) { this.updateNeu(a, dt, busy, playing); continue; }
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
    if (a.mode === 'freeze') return ['quinkana-hiss', 4 + 16 * Math.min(1, a.modeT / (a.modeFor || 1))];   // Maul offen, solange die Starre dauert
    if (a.mode === 'under') return ['quinkana-float', T];
    if (a.lab && (a.mode === 'climbOut' || a.mode === 'climbIn')) return ['quinkana-walk', a.walkAcc];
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
      if (a.state !== 'wild' || a.mode !== 'doze' || a.lab) continue;   // neues System: Balken (src/lab.js drawLeft)
      const left = Math.max(0, 1 - a.modeT / a.dozeFor), x = a.x + (a.mirror ? 20 : -20) * CS, y = a.y + off(a) - 62 * CS, r = 9;
      g.fillStyle(0x2C3A44, 0.35).fillCircle(x, y, r + 2.5);
      g.lineStyle(3, 0xF7EEDC, 0.95).beginPath().arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2, false).strokePath();
      g.fillStyle(0xF7EEDC, 1).fillCircle(x, y, 2);
    }
  }
  destroy() { this.ring.destroy(); }
}
