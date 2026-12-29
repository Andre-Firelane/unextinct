// Hornschildkröte Meiolania (Australien, Outback, plan.md 6f „Die Pendlerin“, Andre 17. und 19. Dezember 2026).
// - Sie pendelt auf einem kurzen Weg zwischen Wasser (trinkt) und einem Busch (frisst) und dreht am Ende um. Ihre
//   Laufrichtung ist ihre Blickrichtung (nur 2 Richtungen): wer hinterherläuft, wird beim Umdrehen gesehen.
// - Sieht sie Ivy (vor sich, in Bewegung, oder ganz nah), wird sie alarmbereit: Hörnchen nach vorn, scharrt (Ring).
//   Bleibt Ivy stehen oder geht weg, beruhigt sie sich (kostet nur Zeit). Kommt Ivy weiter näher, schlägt sie mit dem
//   Keulenschwanz auf den Boden: Krach, erschreckt alles in der Nähe (dann erschreckt, sanfter Fang weg). Sie flieht nie.
// - Schritte auf der Trockenkruste hört sie: sie dreht sich sofort zum Geräusch um.
// - Aufnehmen und Fangen dauern bei ihr doppelt so lange (ClearingScene SLOW_CATCH). Dreht sie sich dabei um und sieht Ivy,
//   bricht es ab; der Aufnahme-Fortschritt läuft dann langsam zurück (Andre, 19. Dezember 2026), nicht ganz weg.
// - Die klugen Wege: Kommt ein Raubtier (Krokodil an Land, Riesenwaran auf der Jagd, Dingos) nah, bleibt sie stehen und
//   starrt es mit den Hörnern an, sie dreht sich nicht mehr um; Futter am Ende ihres Wegs frisst sie mit dem Rücken zu Ivy.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';

// Neues Fangsystem (Andre, 29. Dezember 2026; Sinne aus src/lab.js P.meiolania): sie pendelt weiter und flieht nie.
// - Bereit nur mit gesenktem Kopf: trinkt oder frisst an jedem Ende (HEAD_T), dann dreht sie um und schaut den Weg zurück.
// - Futter (hinlegen oder werfen) bestimmt, wo sie steht und wohin sie schaut: 2 × BITE_T, dazwischen schaut sie sich um (LOOK_T).
// - Raubtier in der Nähe: starrt es an, höchstens STARE_T bereit, dann STARE_CD Pause.
// - Ring voll: holt mit der Keule aus (Schreckstarre, src/lab.js FREEZE), schlägt zu, passt GUARD_T auf Ivy auf.
// - Aufnehmen dauert doppelt so lang: solange läuft ihr Fenster nur mit SLOW_K weiter (früh angefangen reicht es genau). Sieht
//   sie Ivy dabei (nach dem Umdrehen oder Umschauen, ohne Deckung), bricht es ab; der Fortschritt läuft langsam zurück. Ist der Ruf aufgenommen, hält sie beim Fangen still.
const HEAD_T = 4, BITE_T = 3.5, LOOK_T = 1.2, STARE_T = 6, STARE_CD = 12, GUARD_T = 6, SLOW_K = 0.35, DECAY_NEU = 1 / 40;
// Blick schwenkt um die Körperrichtung (Andre: von unten lief man einfach hin): so weit zu jeder Seite, Kopf unten etwas weniger;
// der Kegel reicht noch 54° weiter, sicher ist nur hinter ihr
const SWAY = 1.92, SWAY_DOWN = 1.35, SWAY_V = 0.95;
const DOWN = new Set(['graze', 'drink', 'eat']);   // Kopf unten

const PATH = 130;              // Länge des Pendelwegs (Weltpixel, waagerecht)
const WALK = 22;               // Laufen
const END_T = [3, 5];          // so lange frisst bzw. trinkt sie an einem Ende
const TURN_T = 0.7;            // Umdrehen (stehen, dann umgedreht)
const SEE_R = 250;             // so weit sieht sie Ivy vor sich, wenn Ivy sich bewegt
const SEE_STILL_R = 95;        // steht Ivy still, sieht sie sie erst so nah
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const WARN_GRACE = 0.7;        // Alarm: so lange darf sich Ivy noch bewegen
const WARN_T = 3;              // so lange muss Ivy stillstehen (oder weg sein), dann beruhigt sie sich
const SLAM_R = 260;            // Krach des Keulenschlags
const SLAM_HIT = 14 / 24;      // bei diesem Bild trifft die Keule den Boden
const STARE_R = 240;           // so nah muss ein Raubtier kommen, dann starrt sie es an
const STARE_END = 1.5;         // so lange nach dem Raubtier starrt sie noch
const FOOD_T = 25;             // so lange frisst sie Futter
const HEAD = 58;               // Abstand Fuß–Maul beim Fressen
const DECAY = 1 / 14;          // Aufnahme-Fortschritt läuft so schnell zurück (je Sekunde, voller Ring = 1)
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);
const rnd = ([a, b]) => a + Math.random() * (b - a);

export class Hornturtles {
  // k: { CS, FPS }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'meiolania' && !a.fam);
    this.imgs = [];
    const paths = this.list.length ? this.paths(this.list.length) : [];
    this.list.forEach((a, i) => {
      const p = paths[i];
      if (p) { a.W = p.W; a.B = p.B; } else { a.W = { x: a.x, y: a.y }; a.B = { x: a.x + PATH, y: a.y }; }
      a.side = Math.sign(a.B.x - a.W.x) || 1;
      const start = Math.random();
      a.x = a.W.x + (a.B.x - a.W.x) * start; a.y = a.W.y + (a.B.y - a.W.y) * start;
      a.goal = Math.random() < 0.5 ? 'B' : 'W';
      this.set(a, 'walk'); a.back = false; a.mirror = this.end(a).x > a.x;
    });
  }

  // Pendelwege: am Ufer beginnen (W), waagerecht vom Wasser weg zu einem Busch (B); Busch-Bilder am Ende
  paths(n) {
    const s = this.s, w = s.isl.spots && s.isl.spots.water, out = [], CS = this.k.CS;
    if (!w) return out;
    const shade = (s.isl.spots && s.isl.spots.shade) || [];
    for (let k = 0; k < 400 && out.length < n; k++) {
      const an = Math.random() * Math.PI * 2, ux = Math.cos(an), uy = Math.sin(an) / 2;
      let W = null;
      for (let d = 40; d < 900; d += 8) { const x = w.x + ux * d, y = w.y + uy * d; if (s.onLand(x, y)) { W = { x: x + ux * 26, y: y + uy * 26 }; break; } }
      if (!W) continue;
      const side = W.x >= w.x ? 1 : -1, B = { x: W.x + side * PATH, y: W.y };
      let ok = true;
      for (let f = 0; f <= 1.0001 && ok; f += 0.1) { const x = W.x + (B.x - W.x) * f; ok = s.onLand(x, W.y) && s.walkable(x, W.y, 18); }
      if (!ok || !s.onLand(B.x + side * 40, B.y) || s.inLift(W, 5) || s.inLift(B, 5)) continue;
      if (out.some((p) => iso(p.W, W) < 260 || iso(p.B, B) < 200) || shade.some((q) => iso(q, B) < 160)) continue;
      out.push({ W, B });
    }
    // der Busch am Ende des Wegs (Spinifex), etwas hinter ihrem Maul
    for (const p of out) {
      const side = Math.sign(p.B.x - p.W.x) || 1;
      for (const [dx, dy, sc, fr] of [[48, -6, 2.2, 0], [62, 4, 1.8, 1], [40, 8, 1.6, 2]]) {
        const wet = s.isl.type === 'rainforest';   // im Regenwald ein Farn statt Spinifex
        const x = p.B.x + side * dx * CS, y = p.B.y + dy * CS, img = s.sprite(wet ? 'prop-fern' : 'prop-spinifex', fr, x, y);
        img.setScale(img.scaleX * sc * (wet ? 0.62 : 1)).setDepth(y).setFlipX(side < 0);
        this.imgs.push(img);
      }
      this.mound(p, side);
    }
    return out;
  }

  // Termitenhügel gleich hinter dem Busch am Ende ihres Wegs (Andre, 21. Dezember 2026): Körner darauf riecht sie sicher, sie
  // frisst sie mit dem Rücken zu Ivy und bricht den Hügel dabei weit auf (Partner-Weg des Ameisenigels, src/echidna.js).
  // Wie die Hügel der Karte: Bild, Kollision, in scene.termites (die Ameisenigel kommen erst danach dazu)
  mound(p, side) {
    const s = this.s, CS = this.k.CS, ref = (s.termites || [])[0];
    if (!s.termites || !s.textures.exists('prop-termite') || s.isl.type === 'rainforest') return;   // im Regenwald keine Termitenhügel
    const refBlock = ref && s.blocks.find((b) => b.img === ref.img);
    const r = refBlock ? refBlock.r : 14, scale = ref ? ref.p.scale : undefined;
    for (const dy of [-34, 30]) {
      const x = p.B.x + side * 34 * CS, y = p.B.y + dy * CS;
      if (!s.onLand(x, y + 20) || !s.walkable(x, y + 30, 10) || s.inLift({ x, y }, 5)) continue;
      const q = { kind: 'termite', x, y, frame: Math.random() < 0.5 ? 0 : 1, flip: side < 0, ...(scale ? { scale } : {}) };
      const img = s.sprite('prop-termite', q.frame, x, y);
      if (scale) img.setScale(scale / s.RES);
      img.setFlipX(q.flip).setDepth(y);
      s.termites.push({ p: q, img });
      s.blocks.push({ x, y: y - 2, r, kind: 'termite', img });
      p.mound = q;
      return;
    }
  }

  end(a) { return a.goal === 'B' ? a.B : a.W; }
  set(a, m) { a.mode = m; a.modeT = 0; }
  dir(a) { return a.mirror ? 1 : -1; }
  ready(a) { return a.state === 'wild' && ['walk', 'graze', 'drink', 'turn', 'eat', 'stare'].includes(a.mode); }
  busy(a) { const q = this.s.seq; return !!q && q.a === a; }

  // sieht sie Ivy? nur vor sich (Laufrichtung = Blickrichtung); bewegt sich Ivy, weit, sonst nur ganz nah
  sees(a) {
    const g = this.s.girl, CS = this.k.CS, d = iso(g, a);
    if ((g.x - a.x) * this.dir(a) < -8 * CS) return false;
    const moving = g.still < MOVING;
    return d < (moving ? SEE_R : SEE_STILL_R) * CS / 0.8;
  }
  // Alarm: Hörnchen zu Ivy, scharrt; bricht ein laufendes Aufnehmen oder Fangen ab
  warn(a) {
    const s = this.s;
    if (this.busy(a)) {
      s.seq = null; s.girl.anim = 'idle'; s.girl.frame = 0;
      if (!s.told.hornBreak) { s.told.hornBreak = true; radio(t('hornBreak'), null, () => a.state === 'wild'); }
    }
    a.warnFrom = a.mode; this.set(a, 'alarm'); a.warnD = iso(s.girl, a); a.moving = false; a.alarmLeft = 1;
    s.faceTo(a, s.girl, true);
    if (!s.told.hornWarn) { s.told.hornWarn = true; radio(t('hornWarn'), null, () => a.mode === 'alarm' && a.state === 'wild'); }
  }
  // Krach in der Nähe (Schritte auf der Kruste, Rufe): sie dreht sich zum Geräusch um; sieht sie dann Ivy, Alarm
  scare(a, x, y, why) {
    if (a.state !== 'wild' || why === 'meiolania') return false;
    if (!['walk', 'graze', 'drink', 'turn'].includes(a.mode)) return false;
    const was = a.mirror;
    a.mirror = x > a.x; a.back = false;
    if (a.mirror !== was) {
      this.set(a, 'heard');
      if (!this.s.told.hornHear) { this.s.told.hornHear = true; radio(t('hornHear'), null, () => a.state === 'wild'); }
    }
    return false;
  }
  // ein Raubtier in der Nähe: Krokodil an Land, Riesenwaran auf der Jagd, Dingos
  predator(a) {
    const s = this.s, CS = this.k.CS, R = STARE_R * CS / 0.8;
    const c = s.animals.find((o) => o.state === 'wild' && ((o.sp === 'quinkana' && s.crocs.onLand(o)) || (o.sp === 'megalania' && o.mode === 'hunt')) && iso(o, a) < R);
    if (c) return c;
    const D = s.dingos;
    return (D && D.list && D.list.find((d) => iso(d, a) < R)) || null;
  }
  // Futter in Riechweite ihres Wegs (kein Fisch, nicht schon von einem anderen Tier gefressen)
  food(a) {
    const s = this.s, CS = this.k.CS, FOOD_R = 200 * (a.lab ? s.lab.smellK || 1 : 1);   // Lockente: weiter
    return (s.fruits || []).filter((f) => !f.fish && !f.dingo && !f.eater && (iso(f, a.W) < FOOD_R * CS / 0.8 || iso(f, a.B) < FOOD_R * CS / 0.8 || iso(f, a) < FOOD_R * CS / 0.8))
      .sort((p, q) => iso(p, a) - iso(q, a))[0] || null;
  }

  // ---------- neues Fangsystem ----------
  // misstrauisch: bleibt stehen, Hörnchen zu Ivy, scharrt, bis sich der Ring gelegt hat
  suspect(a) {
    if (a.mode === 'look' || !['walk', 'graze', 'drink', 'turn', 'toFood', 'eat', 'peek', 'stare'].includes(a.mode)) return;
    a.lookFrom = a.mode; a.lookT = a.modeT; this.set(a, 'look'); a.moving = false; this.s.faceTo(a, this.s.girl, true); a.back = false;
  }
  // nach dem Ausholen (src/lab.js spookAct): schlägt zu, Krach; flieht nicht
  slamNeu(a) {
    const s = this.s;
    this.drop(a); this.set(a, 'slam'); a.moving = false; a.sus = 0.4;
    s.makeNoise(a.x, a.y, 'meiolania', SLAM_R * this.k.CS / 0.8);
    if (s.cameras && s.cameras.main) s.cameras.main.shake(180, 0.004);
    if (tellOnce('hornSlamNeu')) radio(t('hornSlamNeu'));
  }
  drop(a) { if (a.fruit && a.fruit.eater === a) a.fruit.eater = null; a.fruit = null; }
  gaze(a, dt) {
    const g = this.s.girl, to = (p) => Math.atan2((p.y - a.y) * 2, p.x - a.x);
    if (a.mode === 'look' || a.mode === 'guard') { a.faceAng = to(g); return; }
    if (a.mode === 'stare' && a.prey) { a.faceAng = to(a.prey); return; }
    if (a.mode === 'freeze' || a.mode === 'slam') { a.faceAng = undefined; return; }
    const R = DOWN.has(a.mode) ? SWAY_DOWN : SWAY;
    if (a.gz === undefined) { a.gz = 0; a.gzDir = Math.random() < 0.5 ? -1 : 1; }
    if (a.gz * a.gzDir > R) a.gzDir = -a.gzDir;
    a.gz += a.gzDir * SWAY_V * dt;
    a.faceAng = (a.mirror ? 0 : Math.PI) + a.gz;
  }
  // Aufnahme läuft: sieht sie Ivy jetzt? (Blick schwenkt weiter; ohne Deckung, Kopf unten kürzer)
  caughtLooking(a) {
    const s = this.s, L = s.lab, d = iso(s.girl, a);
    a.seeR = a.lab.see * L.seeW() * (DOWN.has(a.mode) ? 0.65 : 1) * (s.isQuiet() ? L.sneakSee : 1);   // wie der gezeichnete Kegel (src/lab.js)
    return d < a.seeR && L.inCone(a, s.girl) && !L.hiddenFrom(a);
  }
  updateNeu(a, dt, busy, playing, walk) {
    const s = this.s, g = s.girl, CS = this.k.CS, lab = s.lab, K = a.lab.busy[0] / 4;   // K: nervös = kürzere Fenster
    if (playing && iso(g, a) < 420 && tellOnce('hornIntroNeu')) radio(t('hornIntroNeu'), null, () => a.state === 'wild');
    if (a.stareCd > 0) a.stareCd -= dt;
    this.gaze(a, dt);
    if (a.mode === 'freeze') { if (busy) a.modeT -= dt; return; }
    if (busy && s.seq.type !== 'record') { a.modeT -= dt; return; }   // Ruf ist aufgenommen: beim Fangen hält sie still
    if (busy) {
      if (DOWN.has(a.mode) || a.mode === 'stare') a.modeT -= dt * (1 - SLOW_K);
      if (this.caughtLooking(a)) {
        s.seq = null; g.anim = 'idle'; g.frame = 0;
        a.sus = Math.max(a.sus, 0.7); lab.notice(a); this.suspect(a);
        if (tellOnce('hornBreakNeu')) radio(t('hornBreak'), null, () => a.state === 'wild');
        return;
      }
    }
    const calm = ['walk', 'graze', 'drink', 'turn'].includes(a.mode);
    if (playing && calm && !busy) {
      const p = !(a.stareCd > 0) && this.predator(a);
      if (p) { a.prey = p; this.set(a, 'stare'); a.modeFor = STARE_T * K; s.faceTo(a, p, true); a.back = false; if (tellOnce('hornStareNeu')) radio(t('hornStare'), null, () => a.mode === 'stare' && a.state === 'wild'); return; }
      const f = this.food(a);
      if (f) { a.fruit = f; f.eater = a; const side = f.x >= a.x ? 1 : -1; a.eatAt = { x: f.x - side * HEAD * CS, y: f.y }; this.set(a, 'toFood'); }
    }
    const m = a.mode;
    if (m === 'walk') {
      if (walk(this.end(a), WALK)) { this.set(a, a.goal === 'B' ? 'graze' : 'drink'); a.mirror = a.goal === 'B' ? a.side > 0 : a.side < 0; a.modeFor = HEAD_T * K; }
    } else if (m === 'graze' || m === 'drink') { if (a.modeT > a.modeFor) this.set(a, 'turn'); }
    else if (m === 'turn') {
      if (a.modeT > TURN_T * 0.5 && !a.turned) { a.turned = true; a.goal = a.goal === 'B' ? 'W' : 'B'; a.mirror = this.end(a).x > a.x; }
      if (a.modeT > TURN_T) { a.turned = false; this.set(a, 'walk'); }
    } else if (m === 'toFood') {
      if (!a.fruit || !s.fruits.includes(a.fruit) || a.fruit.dingo || a.modeT > 25) { this.drop(a); this.set(a, 'walk'); }
      else if (walk(a.eatAt, WALK * 1.5)) {
        this.set(a, 'eat'); a.modeFor = BITE_T * K * lab.eatK; a.bitesNeu = 0; a.mirror = a.fruit.x > a.x; lab.tastyPop(a);
        if (s.echidnas) s.echidnas.fed(a.fruit, 'meiolania');   // Körner auf einem Termitenhügel: sie wühlt ihn auf
        if (tellOnce('hornFoodNeu')) radio(t('hornFoodNeu'), null, () => a.mode === 'eat' && a.state === 'wild');
      }
    } else if (m === 'eat') {
      if (!a.fruit || !s.fruits.includes(a.fruit)) { a.fruit = null; this.set(a, 'walk'); }
      else if (a.modeT > a.modeFor) {
        if (++a.bitesNeu >= 2) { s.removeFruit(a.fruit); a.fruit = null; this.set(a, 'walk'); }
        else { a.mirror = !a.mirror; this.set(a, 'peek'); }   // schaut sich um: einmal nach hinten
      }
    } else if (m === 'peek') {
      if (a.modeT > LOOK_T) { if (a.fruit) a.mirror = a.fruit.x > a.x; else a.mirror = !a.mirror; this.set(a, 'eat'); }
    } else if (m === 'stare') {
      const p = this.predator(a);
      if (p) { a.prey = p; a.lostT = 0; s.faceTo(a, p, true); a.back = false; } else a.lostT = (a.lostT || 0) + dt;
      if (a.modeT > a.modeFor || a.lostT > STARE_END) { a.lostT = 0; a.stareCd = STARE_CD; this.set(a, 'walk'); }
    } else if (m === 'look') {
      s.faceTo(a, g, true); a.back = false;
      if (a.modeT > 1 && a.sus < a.lab.wary * 0.6) {
        const from = a.lookFrom, T = a.lookT;
        a.turned = false;
        if ((from === 'eat' || from === 'peek') && a.fruit && s.fruits.includes(a.fruit)) { a.mirror = a.fruit.x > a.x; this.set(a, 'eat'); a.modeT = from === 'eat' ? T : 0; }
        else if (from === 'toFood' && a.fruit) this.set(a, 'toFood');
        else { this.drop(a); this.set(a, 'walk'); }
      }
    } else if (m === 'slam') { if (a.modeT > 0.6) { this.set(a, 'guard'); a.guardLeft = GUARD_T; } }
    else if (m === 'guard') {
      s.faceTo(a, g, true); a.back = false;
      a.guardLeft -= dt * (iso(g, a) > 420 || lab.hiddenFrom(a) ? 2 : 1);
      if (a.guardLeft <= 0) { a.sus = 0.2; a.turned = false; this.set(a, 'walk'); }
    }
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', CS = this.k.CS;
    // Aufnahme-Fortschritt läuft langsam zurück, solange gerade niemand ihren Ruf aufnimmt
    const rec = s.seq && s.seq.type === 'record' && s.seq.a && s.seq.a.sp === 'meiolania';
    if (!rec && !s.recorded.meiolania && s.recProgress.meiolania > 0) s.recProgress.meiolania = Math.max(0, s.recProgress.meiolania - (this.list.some((a) => a.lab) ? DECAY_NEU : DECAY) * dt);
    for (const a of this.list) {
      if (a.state !== 'wild') { if (a.fruit && a.fruit.eater === a) a.fruit.eater = null; continue; }
      a.modeT += dt; a.moving = false;
      if (playing && !a.lab && !s.told.horn && iso(g, a) < 420) { s.told.horn = true; radio(t('hornIntro'), null, () => a.state === 'wild'); }
      const walk = (p, v) => {
        const st = s.step(a, p, v * dt, false, true);
        if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); }
        a.back = false; if (Math.abs(p.x - a.x) > 1) a.mirror = p.x > a.x;   // nur seitlich, Blick in Laufrichtung
        return Math.hypot(p.x - a.x, p.y - a.y) < 3;
      };
      if (a.lab) { this.updateNeu(a, dt, this.busy(a), playing, walk); continue; }
      const calm = ['walk', 'graze', 'drink', 'turn', 'heard'].includes(a.mode);
      // Raubtier: stehen bleiben und anstarren (nicht beim Fressen von Futter, nicht im Alarm)
      if (playing && calm) { const p = this.predator(a); if (p) { a.prey = p; this.set(a, 'stare'); if (!s.told.hornStare) { s.told.hornStare = true; radio(t('hornStare'), null, () => a.mode === 'stare' && a.state === 'wild'); } } }
      // Futter: hin und lange fressen, Rücken zu allem anderen
      if (playing && calm && a.mode !== 'stare') {
        const f = this.food(a);
        if (f) { a.fruit = f; f.eater = a; const side = f.x >= a.x ? 1 : -1; a.eatAt = { x: f.x - side * HEAD * CS, y: f.y }; this.set(a, 'toFood'); }
      }
      // Ivy gesehen (nicht beim Starren, nicht beim Futter)
      if (playing && calm && this.sees(a)) { this.warn(a); continue; }

      if (a.mode === 'walk') {
        if (walk(this.end(a), WALK)) { this.set(a, a.goal === 'B' ? 'graze' : 'drink'); a.mirror = a.goal === 'B' ? a.side > 0 : a.side < 0; a.endFor = rnd(END_T); }
      } else if (a.mode === 'graze' || a.mode === 'drink') {
        if (a.modeT > a.endFor) this.set(a, 'turn');
      } else if (a.mode === 'turn') {
        // erst still stehen, dann umgedreht: jetzt schaut sie zurück, den Weg entlang
        if (a.modeT > TURN_T * 0.5 && !a.turned) { a.turned = true; a.goal = a.goal === 'B' ? 'W' : 'B'; a.mirror = this.end(a).x > a.x; }
        if (a.modeT > TURN_T) { a.turned = false; this.set(a, 'walk'); }
      } else if (a.mode === 'heard') {
        // hat sich zum Geräusch umgedreht, schaut kurz, dreht dann wieder auf ihren Weg
        if (a.modeT > 1.6) { a.mirror = this.end(a).x > a.x; this.set(a, 'turn'); a.turned = true; a.modeT = TURN_T * 0.5; }
      } else if (a.mode === 'stare') {
        const p = this.predator(a);
        if (p) { a.prey = p; a.lostT = 0; s.faceTo(a, p, true); } else if ((a.lostT = (a.lostT || 0) + dt) > STARE_END) this.set(a, 'walk');
      } else if (a.mode === 'toFood') {
        if (!a.fruit || !s.fruits.includes(a.fruit) || a.fruit.dingo) { a.fruit = null; this.set(a, 'walk'); }
        else if (walk(a.eatAt, WALK)) { this.set(a, 'eat'); a.mirror = a.fruit.x > a.x; if (s.echidnas) s.echidnas.fed(a.fruit, 'meiolania'); /* Körner auf einem Termitenhügel: sie wühlt ihn mit den Hörnchen auf */ if (!s.told.hornFood) { s.told.hornFood = true; radio(t('hornFood'), null, () => a.mode === 'eat' && a.state === 'wild'); } }
      } else if (a.mode === 'eat') {
        if (!a.fruit || !s.fruits.includes(a.fruit)) { a.fruit = null; this.set(a, 'walk'); }
        else if (a.modeT > FOOD_T && !this.busy(a)) { s.removeFruit(a.fruit); a.fruit = null; this.set(a, 'walk'); }
      } else if (a.mode === 'alarm') {
        s.faceTo(a, g, true);
        const moving = g.still < MOVING, d = iso(g, a);
        if (a.modeT <= WARN_GRACE) a.warnD = Math.min(a.warnD, d);
        // Ivy kommt weiter näher: Keulenschlag (Krach, erschreckt); bleibt sie stehen oder geht weg: beruhigt sich
        if (playing && a.modeT > WARN_GRACE && moving && d < a.warnD - 6) { this.set(a, 'slam'); a.spooked = true; a.hit = false; continue; }
        if (!moving || d > a.warnD) a.alarmLeft -= dt / WARN_T * (d > SEE_R * 1.4 ? 2 : 1);
        if (a.alarmLeft <= 0) { a.mirror = this.end(a).x > a.x; this.set(a, 'walk'); }
      } else if (a.mode === 'slam') {
        if (!a.hit && a.modeT * this.k.FPS >= SLAM_HIT * 24) {
          a.hit = true; s.makeNoise(a.x, a.y, 'meiolania', SLAM_R * CS / 0.8);
          if (s.cameras && s.cameras.main) s.cameras.main.shake(180, 0.004);
          if (!s.told.hornSlam) { s.told.hornSlam = true; radio(t('hornSlam')); }
        }
        if (a.modeT > 1.0) { this.set(a, 'alarm'); a.warnD = iso(g, a); a.alarmLeft = 1; }
      }
    }
  }

  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS, T = this.s.time_ * F + 17 * a.i;
    if (a.moving) return ['meiolania-walk', a.walkAcc];
    if (a.mode === 'graze' || a.mode === 'eat') return ['meiolania-eat', T];
    if (a.mode === 'drink') return ['meiolania-drink', T];
    if (a.mode === 'freeze') return ['meiolania-slam', 13 * Math.min(1, a.modeT / (a.modeFor || 1))];   // holt aus, solange die Starre dauert
    if (a.lab && a.mode === 'slam') return ['meiolania-slam', Math.min(23, 14 + a.modeT * F)];
    if (a.mode === 'alarm' || a.mode === 'look' || a.mode === 'guard') return ['meiolania-alarm', T];
    if (a.mode === 'slam') return ['meiolania-slam', Math.min(23, a.modeT * F)];
    if (a.mode === 'stare') return ['meiolania-stare', T];
    return ['meiolania-idle', T];
  }
  destroy() { for (const img of this.imgs) img.destroy(); }
}
