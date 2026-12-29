// Dingos (Australien, plan.md 6f „Störenfriede“, Aussehen F, stil-tests/dingo.cjs): ein kleines Rudel, nicht zu fangen.
// - Streunt über die Karte: trabt zu einem Ziel, bleibt dort stehen, schnüffelt, zieht weiter. Die Tiere halten sich
//   nahe beieinander (das erste führt, die anderen folgen versetzt).
// - Riecht Futter (Ivys Beutel, FOOD_R), nimmt es auf, trägt es ein kurzes Stück weg (von Ivy weg) und frisst es dort:
//   so lockt Ivy das Rudel woanders hin.
// - Riecht volle gegrabene Löcher (WATER_R) und trinkt daran. Solange Dingos an einem Loch sind, traut sich kein Känguru hin
//   (src/kangaroo.js calm). Trinkt dort gerade ein Känguru, jagen sie es weg (es flieht in den Schatten, zählt nicht als
//   erschreckt: Grundregel Fairness).
// - Ivy kommt näher (ALERT_R): alle merken auf (Kopf hoch, Ohren steil, schauen zu ihr) und warten ab. Geht sie wieder,
//   machen sie weiter; kommt sie zu nah (IVY_R), zieht das Rudel ein Stück weiter. Ivy erschreckt sie nicht und kann sie nicht fangen.
// - Rasten sie, heult das Rudel ab und zu (nachts öfter), einer nach dem anderen: so hört man, wo es gerade ist (Andre, 23. Dezember 2026).
// - Jagt sie der Riesenwaran (src/megalania.js scatter), fliehen sie weit weg und bleiben eine Weile (AWAY_T) fern:
//   kein Futter, kein Wasser, Streifziele weit weg von ihm.
import { foodKey } from './food.js';
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { callAt } from './sound.js';

const FOOD_R = 240;            // so weit riechen sie Futter (Andre, 19. Dezember 2026: 420 war zu weit, sie kamen von überall angerannt)
const WATER_R = 320;           // so weit riechen sie ein volles Loch (war 560)
const IVY_R = 85;              // so nah lassen sie Ivy heran, dann ziehen sie weiter
const ALERT_R = 160;           // ab hier merken sie auf und schauen zu ihr (Vorwarnung), weiter weg machen sie weiter
const ALERT_OFF = 185;         // so weit muss Ivy wieder weg sein, damit sie weitermachen
const HOWL_EVERY = [32, 55];   // so oft heult das rastende Rudel (Sekunden)
const HOWL_NIGHT = [14, 24];   // nachts
const HOWL_T = 48 / 12;        // eine Heul-Bewegung (48 Bilder bei 12 je Sekunde, einmal)
const HOWL_LAG = 0.7;          // jeder weitere setzt so viel später ein
const HOWL_RANGE = 1300;       // so weit hört man es (Lautstärke nimmt mit dem Abstand ab)
const ROAM = [260, 520];       // so weit liegt das nächste Streifziel
const PAUSE = [3, 7];          // so lange bleiben sie an einem Ziel
const DRINK = 5;               // so lange trinken sie
const EAT_NEU = 7;             // in Sicht des lauernden Riesenwarans (neues Fangsystem): Ivys Zeit zum Anschleichen (× Vielfraß)
const AWAY_NEU = 40;           // neues Fangsystem: vom Waran verjagt, kommen sie schon so bald wieder
const EAT = 3;                 // so lange frisst einer am Futter
const CARRY = [90, 150];       // so weit trägt er es weg (weg von Ivy), dann frisst er dort
const HOLE_CD = 45;            // danach lassen sie dieses Loch so lange in Ruhe
const CHASE_T = 2.6;
const AWAY_T = 75;             // vom Riesenwaran verjagt: so lange bleiben sie weg (kein Futter, kein Wasser)
const AWAY_R = 520;            // so weit weg vom Waran streifen sie dann           // so lange jagen sie das Känguru hinterher
const SNIFF_EVERY = [3, 7];    // unterwegs: so lange trabt ein Dingo, dann bleibt er kurz stehen und schnüffelt
const SNIFF_STOP = [1.4, 2.8]; // so lange schnüffelt er dann
const JUMP_T = 0.35, JUMP_H = 16;   // Sprung über Felskanten: Dauer (s) und Höhe (px)
const SPEED_K = { roam: 0.5, food: 1.5, carry: 0.9, water: 0.55, chase: 1.9, flee: 2.2 };   // zum Futter flitzen sie (stehlen, Andre)   // Tempo je Absicht (mal Ivys Tempo); langsam, man soll reagieren können
const OFFS = [[0, 0], [-34, 16], [30, 20], [-10, 34]];   // Platz im Rudel relativ zum Ziel
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const nose = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);   // Riechweite auf dem Boden (y doppelt: iso)

export class Dingos {
  // k: { CS, FPS, speed, travel, runTravel }
  constructor(scene, n, k) {
    this.s = scene; this.k = k;
    this.list = [];
    this.scaredT = 0; this.avoid = null;
    this.mode = 'pause'; this.t = 0; this.for = rnd(PAUSE); this.goal = null; this.hole = null; this.food = null; this.prey = null;
    this.howlIn = rnd([12, 24]);   // das erste Mal schon bald
    if (!n) return;
    const start = this.spot(null, 500) || { x: scene.girl.x + 400, y: scene.girl.y };
    this.goal = start;
    for (let i = 0; i < n; i++) {
      const p = { x: start.x + OFFS[i % OFFS.length][0], y: start.y + OFFS[i % OFFS.length][1] };
      // jeder Dingo mit eigenem Takt (Andre: die zwei bewegten sich synchron): Schrittphase, Tempo, Bildversatz, Schnüffelpausen
      const d = { i, x: p.x, y: p.y, state: 'wild', back: false, mirror: Math.random() < 0.5, walkAcc: Math.random() * 12, act: 'idle', actT: rnd([0, 4]),
        pace: rnd([0.9, 1.1]), ph: Math.floor(Math.random() * 48), sniffIn: rnd(SNIFF_EVERY), stopT: 0,
        img: scene.sprite('dingo-idle', 0, p.x, p.y).setScale(k.CS / scene.RES) };
      this.list.push(d);
    }
  }

  // ein freier Platz auf Land, weit genug weg von Ivy (und optional vom Punkt from)
  spot(from, minIvy = 200) {
    const s = this.s, g = s.girl;
    for (let n = 0; n < 200; n++) {
      const tx = Math.floor(Math.random() * s.N), ty = Math.floor(Math.random() * s.N);
      const p = { x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 };
      if (!s.walkable(p.x, p.y, 14) || s.inLift(p, 1.4)) continue;
      if (Math.hypot(p.x - g.x, (p.y - g.y) * 2) < minIvy) continue;
      if (from) { const d = dist(from, p); if (d < ROAM[0] || d > ROAM[1]) continue; }
      return p;
    }
    return null;
  }
  // ist ein Dingo in der Nähe dieses Punkts? (für das Känguru)
  near(p, r) { return this.list.some((d) => Math.hypot(d.x - p.x, (d.y - p.y) * 2) < r); }
  leader() { return this.list[0]; }

  // vom Riesenwaran gejagt: alles fallen lassen und weit weg rennen
  scatter(from) {
    if (this.food) { this.food.dingo = false; this.food = null; }
    if (this.meal) { this.meal.destroy(); this.meal = null; }
    this.prey = null;
    if (this.hole) { this.hole.dingoCd = HOLE_CD; this.hole = null; }
    this.scaredT = from.lab ? AWAY_NEU : AWAY_T; this.avoid = { x: from.x, y: from.y };
    const p = this.awaySpot();
    this.setMode('flee', p || { x: this.leader().x + (this.leader().x > from.x ? 400 : -400), y: this.leader().y });
  }
  // streifend dem lauernden Waran zu nah: wittern ihn und ziehen in eine andere Richtung (keine Jagd, nicht verjagt)
  detour(from) {
    if (!['roam', 'pause'].includes(this.mode) || this.detourAt > this.s.time_ - 3) return;
    this.detourAt = this.s.time_;
    let best = null;
    for (let k = 0; k < 8; k++) { const p = this.spot(null, 150); if (p && (!best || dist(p, from) > dist(best, from))) best = p; }
    if (best) this.setMode('roam', best);
  }
  // ein Platz weit weg vom Waran (der weiteste von ein paar zufälligen)
  awaySpot() {
    let best = null;
    for (let k = 0; k < 12; k++) { const p = this.spot(null, 150); if (p && (!best || dist(p, this.avoid) > dist(best, this.avoid))) best = p; }
    return best;
  }
  setMode(m, goal = null) { this.mode = m; this.t = 0; if (goal) this.goal = goal; }

  update(dt) {
    const s = this.s, g = s.girl, L = this.leader();
    if (!L) return;
    this.t += dt;
    const playing = s.phase === 'play';
    if (playing && !s.told.dingo && this.list.some((d) => dist(g, d) < 380)) { s.told.dingo = true; radio(t('dingoIntro')); }
    if (s.seeps) for (const h of s.seeps.holes || []) if (h.dingoCd > 0) h.dingoCd -= dt;
    if (this.scaredT > 0) { this.scaredT = Math.max(0, this.scaredT - dt); if (!this.scaredT) this.avoid = null; }
    const away = this.scaredT > 0;
    // Futter schlägt alles (außer Fressen und Jagen; nicht, solange sie der Waran verjagt hat)
    if (!away && !['eat', 'carry', 'chase', 'flee'].includes(this.mode)) {
      const f = (s.fruits || []).filter((q) => !q.monkey && !q.dingo && !(q.eater && q.eater.mode === 'eat') && !(q.dingoCd > s.time_) && nose(q, L) < FOOD_R * (s.monitors && s.monitors.list.some((a) => a.lab) ? s.lab.smellK || 1 : 1)).sort((a, b) => dist(a, L) - dist(b, L))[0];
      if (f) { this.food = f; f.dingo = true; this.setMode('food', { x: f.x, y: f.y }); }
    }
    // Wasser: ein volles Loch in Riechweite (nicht gerade erst besucht)
    if (!away && ['roam', 'pause'].includes(this.mode) && s.seeps) {
      const h = s.seeps.full().filter((q) => !(q.dingoCd > 0) && nose(q, L) < WATER_R).sort((a, b) => dist(a, L) - dist(b, L))[0];
      if (h) { this.hole = h; this.setMode('water', { x: h.x + (L.x < h.x ? -26 : 26), y: h.y + 4 }); }
    }
    // Ivy kommt näher: erst aufmerken (Vorwarnung), zu nah: weiterziehen
    const ivyD = Math.min(...this.list.map((d) => Math.hypot(d.x - g.x, (d.y - g.y) * 2)));
    if (['pause', 'drink', 'howl', 'alert'].includes(this.mode) && ivyD < IVY_R) {
      this.leaveHole();
      const p = this.spot(L, 260);
      if (p) this.setMode('roam', p); else this.setMode('pause');
    } else if (['pause', 'drink', 'howl'].includes(this.mode) && ivyD < ALERT_R && playing) {
      this.before = this.mode === 'drink' ? 'drink' : 'pause';
      this.setMode('alert');
    }
    // Heulen: nur rastend, nicht verjagt
    if (this.mode === 'pause' && !away && playing) {
      this.howlIn -= dt;
      if (this.howlIn <= 0) { this.howlIn = rnd(s.isNight ? HOWL_NIGHT : HOWL_EVERY); this.setMode('howl'); this.howled = []; }
    }
    if (this.mode === 'alert') {
      if (ivyD > ALERT_OFF) { const m = this.before || 'pause'; this.setMode(m); this.for = rnd([1, 3]); }
    } else if (this.mode === 'howl') {
      // einer nach dem anderen, je mit eigenem Ton (der zweite etwas höher)
      this.list.forEach((d, i) => {
        if (this.howled[i] || this.t < i * HOWL_LAG) return;
        this.howled[i] = true;
        callAt(s, 'dingo', d, { range: HOWL_RANGE, gap: 0, detune: i * 150, vol: i ? 0.8 : 1 });
      });
      if (this.t > HOWL_T + (this.list.length - 1) * HOWL_LAG) { this.setMode('pause'); this.for = rnd([2, 4]); }
      if (this.t > 0.5 && playing && !s.told.dingoHowl && ivyD > 380) { s.told.dingoHowl = true; radio(t('dingoHowl')); }
    } else if (this.mode === 'flee') {
      if (this.arrived() || this.t > 9) { this.setMode('pause'); this.for = rnd(PAUSE); }
    } else if (this.mode === 'pause') {
      if (this.t > this.for) {
        let p = this.spot(L);
        if (p && away && dist(p, this.avoid) < AWAY_R) p = this.awaySpot();   // verjagt: nur weit weg vom Waran streifen
        if (p) this.setMode('roam', p); else this.t = 0;
      }
    } else if (this.mode === 'roam') {
      if (this.arrived() || this.leader().stuckAt) { this.setMode('pause'); this.for = rnd(PAUSE); }
    } else if (this.mode === 'food') {
      const f = this.food;
      if (!f || !s.fruits.includes(f)) { this.food = null; this.setMode('pause'); this.for = rnd([1, 3]); }
      else if (this.t > 14) { f.dingo = false; f.dingoCd = s.time_ + 20; this.food = null; this.setMode('pause'); this.for = rnd([1, 3]); }   // kommt nicht hin: aufgeben
      else if (dist(L, f) < 16) {
        // aufnehmen (weg vom Boden) und ein Stück wegtragen
        if (s.echidnas && !f.fish) s.echidnas.fed(f, 'dingo');   // Körner auf einem Termitenhügel: sie scharren danach und öffnen ihn halb
        s.removeFruit(f); s.fruitStolen('dingo');
        this.food = null;
        // in Sicht des Warans (neues System): gleich hier fressen, damit Ivy den Platz bestimmt
        this.watchedEat = !!(s.monitors && s.monitors.watched(L));
        this.setMode('carry', this.watchedEat ? { x: L.x, y: L.y } : this.carrySpot(L) || { x: L.x, y: L.y });
      }
    } else if (this.mode === 'carry') {
      if (this.arrived() || this.leader().stuckAt || this.t > 6) {
        // hinlegen und fressen: das Futter liegt vor der Schnauze
        if (L.back) { L.back = false; L.mirror = !L.mirror; }   // bleibt in der Richtung, in der man ihn beim Tragen sah
        const sx = L.mirror ? 1 : -1, k = this.k.CS;
        const key = foodKey(s.cfg);
        this.meal = s.sprite(key, 0, L.x + sx * 25 * k, L.y + 2).setScale(k / s.RES).setDepth(s.depthOf(L) - 0.1);
        this.eatFor = this.watchedEat ? EAT_NEU * (s.lab.eatK || 1) : EAT; this.watchedEat = false;
        this.setMode('eat');
      }
    } else if (this.mode === 'eat') {
      if (this.t > (this.eatFor || EAT)) {
        if (this.meal) { this.meal.destroy(); this.meal = null; }
        this.setMode('pause'); this.for = rnd(PAUSE);
      }
    } else if (this.mode === 'water') {
      const h = this.hole;
      if (!h || !s.seeps.full().includes(h)) { this.hole = null; this.setMode('pause'); }
      else {
        // trinkt dort ein Känguru: jagen
        const roo = s.roos && s.roos.list.find((a) => a.hole === h && ['drink', 'peek', 'stare', 'go', 'wait'].includes(a.mode));
        if (roo && dist(L, h) < 170) { this.prey = roo; s.roos.chased(roo); this.setMode('chase'); if (!s.told.dingoChase && playing) { s.told.dingoChase = true; radio(t('dingoChase')); } }
        else if (this.arrived()) { this.setMode('drink'); }
        else if (this.t > 16) this.leaveHole();   // kommt nicht hin
      }
    } else if (this.mode === 'drink') {
      if (this.t > DRINK) this.leaveHole();
    } else if (this.mode === 'chase') {
      if (this.prey) this.goal = { x: this.prey.x, y: this.prey.y };
      if (this.t > CHASE_T) { this.prey = null; this.setMode(this.hole ? 'water' : 'pause', this.hole ? { x: this.hole.x + 26, y: this.hole.y + 4 } : null); this.for = rnd(PAUSE); }
    }
    // jeder Dingo zu seinem Platz im Rudel
    const run = this.mode === 'chase' || this.mode === 'food' || this.mode === 'flee';   // Galopp: jagen und zum Futter flitzen
    const speed = (SPEED_K[this.mode] || SPEED_K.roam) * this.k.speed;
    this.list.forEach((d, i) => {
      d.actT += dt;
      const o = OFFS[i % OFFS.length], at = ['eat', 'drink'].includes(this.mode) && i === 0;
      const tgt = this.goal ? (i === 0 || run ? this.goal : { x: this.goal.x + o[0] * d.pace, y: this.goal.y + o[1] * d.pace }) : d;
      // unterwegs (nicht beim Jagen) bleibt jeder ab und zu stehen und schnüffelt; wer hinterherhängt, holt etwas schneller auf
      if (d.stopT > 0) d.stopT -= dt;
      const far = dist(d, tgt);
      let v = 0;
      const hold = this.mode === 'howl' || this.mode === 'alert';
      if (hold) { if (this.mode === 'alert') s.faceTo(d, g, true); }
      else if (this.mode === 'eat' && i === 0) v = 0;   // wer frisst, steht still (lief sonst weiter zum Ziel und wechselte zwischen Traben und Fressen)
      else if (this.stuck(d, tgt, run)) v = 0;
      else if (!(d.stopT > 0) || run) {
        const k = d.pace * (i > 0 && far > 70 && !run ? 1.3 : 1);
        v = this.move(d, tgt, speed * k * dt);
        if (!run) this.checkStuck(d, tgt, v, far);
        if (v > 0 && !run && this.mode !== 'food' && !(this.mode === 'carry' && i === 0)) {
          d.sniffIn -= dt;
          if (d.sniffIn <= 0 && far > 40) { d.sniffIn = rnd(SNIFF_EVERY); d.stopT = rnd(SNIFF_STOP); d.act = 'sniff'; d.actT = 0; v = 0; }
        }
      }
      d.moving = v > 3 * dt;
      if (d.moving) { d.walkAcc += v / ((run ? this.k.runTravel : this.k.travel) * this.k.CS / 12); d.run = run; }
      else if (at && this.food) s.faceTo(d, this.food, true);
      else if (at && this.hole) s.faceTo(d, this.hole, true);
      if (!d.moving && d.wasMoving && !(d.stopT > 0)) { d.act = Math.random() < 0.5 ? 'sniff' : 'idle'; d.actT = 0; }
      if (!d.moving && d.actT > (d.act === 'sniff' ? 2 : 4 + i)) { d.act = d.act === 'sniff' ? 'idle' : Math.random() < 0.4 ? 'sniff' : 'idle'; d.actT = 0; }
      d.wasMoving = d.moving;
    });
  }
  // Platz nicht erreichbar (liegt in einem Hindernis oder im Wasser): dort stehen bleiben, bis das Ziel sich ändert.
  // Sonst zappelten die anderen auf der Stelle, solange einer frisst.
  stuck(d, tgt, run) {
    if (d.stuckAt && (run || dist(d.stuckAt, tgt) > 12)) { d.stuckAt = null; d.trip = null; }
    return !!d.stuckAt;
  }
  // Zweimal kurz nacheinander umgekehrt oder auf 24 px Weg kaum vom Fleck gekommen = er kommt nicht hin
  checkStuck(d, tgt, v, far) {
    if (!d.trip) d.trip = { x: d.x, y: d.y, way: 0, rev: 0, lx: d.x, ly: d.y, dx: 0, dy: 0 };
    const T = d.trip, dx = d.x - T.lx, dy = d.y - T.ly;
    if (dx * T.dx + dy * T.dy < 0) T.rev++;
    T.lx = d.x; T.ly = d.y; T.dx = dx; T.dy = dy;
    T.way += v;
    if (v === 0 ? far > 2 : T.rev > 1 || (T.way > 24 && dist(T, d) < T.way * 0.35)) { d.stuckAt = { x: tgt.x, y: tgt.y }; d.trip = null; }
    else if (T.way > 24) d.trip = null;
  }
  // ein Schritt Richtung Ziel, nur über begehbares Land (kein Wasser, keine Hindernisse); sonst seitlich ausweichen
  // Ist die gerade Linie versperrt (Felsecke in der Schlucht, Wasser), läuft er einen Umweg wie Ivy (ClearingScene.findPath);
  // neu gesucht wird nur, wenn sich das Ziel ändert (höchstens alle 0,5 s). Sonst zappelte er in Ecken hin und her.
  move(d, goal, maxV) {
    const s = this.s, now = s.time_ || 0;
    if (!d.routeTo || (Math.hypot(goal.x - d.routeTo.x, goal.y - d.routeTo.y) > 12 && now - (d.routeAt || 0) > 0.5)) {
      d.routeTo = { x: goal.x, y: goal.y }; d.routeAt = now;
      d.route = s.clearLine(d, goal) ? null : s.findPath(d, goal);
    }
    let tgt = goal;
    if (d.route && d.route.length) {
      if (d.route.length > 1 && Math.hypot(d.route[0].x - d.x, d.route[0].y - d.y) < 8) d.route.shift();
      tgt = d.route.length > 1 ? d.route[0] : goal;
    }
    const dx = tgt.x - d.x, dy = tgt.y - d.y, l = Math.hypot(dx, dy);
    if (l < 0.5) return 0;
    const v = Math.min(l, maxV), base = Math.atan2(dy, dx);
    for (const off of [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.8, -1.8]) {
      const an = base + off * (d.side || 1), nx = d.x + Math.cos(an) * v, ny = d.y + Math.sin(an) * v;
      // Stufen und Felskanten sind kein Hindernis: Dingos springen hinauf und hinunter (Andre, 23. Dezember 2026; sie blieben
      // in Felsecken der Schlucht hängen); Wasser und Hindernisse bleiben eins
      if (!s.walkable(nx, ny, 3) && s.walkable(d.x, d.y, 3)) continue;
      if (s.height && Math.abs(s.elev(nx, ny) - s.elev(d.x, d.y)) > 6) d.jumpT = JUMP_T;
      if (off) d.side = Math.sign(off) * (d.side || 1); else d.side = d.side || 1;
      const fx = Math.cos(an), fy = Math.sin(an);
      d.back = fy < -0.2 ? true : fy > 0.2 ? false : d.back;
      d.mirror = d.back ? fx < 0 : fx > 0;
      d.x = nx; d.y = ny;
      return v;
    }
    return 0;
  }
  // ein Platz ein kurzes Stück weg, möglichst von Ivy weg
  carrySpot(L) {
    const s = this.s, g = s.girl, base = Math.atan2(L.y - g.y, L.x - g.x), r = rnd(CARRY);
    for (const off of [0, 0.6, -0.6, 1.2, -1.2, 2, -2, Math.PI]) {
      const p = { x: L.x + Math.cos(base + off) * r, y: L.y + Math.sin(base + off) * r * 0.6 };
      if (s.walkable(p.x, p.y, 8)) return p;
    }
    return null;
  }
  arrived() { return dist(this.leader(), this.goal) < 14; }
  leaveHole() {
    if (this.hole) this.hole.dingoCd = HOLE_CD;
    this.hole = null;
    this.setMode('pause'); this.for = rnd([1, 2]);
  }

  draw() {
    const s = this.s, F = this.k.FPS, now = s.time_;
    this.list.forEach((d, i) => {
      let key, fr;
      if (d.moving && i === 0 && this.mode === 'carry') { key = 'dingo-carry'; fr = d.walkAcc; }   // Futter im Maul (nur von vorn)
      else if (d.moving) { key = d.run ? 'dingo-run' : 'dingo-trot'; if (d.back) key += 'Back'; fr = d.walkAcc; }
      else if (i === 0 && this.mode === 'eat') { key = 'dingo-eat'; fr = now * F; }
      else if (this.mode === 'howl' && this.t >= i * HOWL_LAG) { key = 'dingo-howl'; fr = Math.min(47, (this.t - i * HOWL_LAG) * F); }   // einmal, einer nach dem anderen
      else if (this.mode === 'alert') { key = 'dingo-alert'; fr = Math.min(11, this.t * F * 1.5); }   // Kopf hoch, bleibt so
      else if (this.mode === 'drink') { key = 'dingo-drink'; fr = now * F + d.ph; }
      else if (d.act === 'sniff') { key = 'dingo-sniff'; fr = now * F * d.pace + d.ph; }
      else { key = d.back ? 'dingo-idleBack' : 'dingo-idle'; fr = now * F * d.pace + d.ph; }
      const frontOnly = !key.endsWith('Back') && d.back;   // Bewegungen ohne Rückansicht: von vorn zeigen
      s.show(d.img, key, fr, frontOnly ? !d.mirror : d.mirror);
      // Sprung über eine Kante: kurzer Bogen nach oben
      const hop = d.jumpT > 0 ? Math.sin(Math.PI * (1 - d.jumpT / JUMP_T)) * JUMP_H : 0;
      if (d.jumpT > 0) d.jumpT -= s.game.loop.delta / 1000;
      s.at(d.img, d.x, d.y - hop).setDepth(s.depthOf(d));
    });
  }
}
