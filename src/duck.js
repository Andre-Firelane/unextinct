// Labradorente (Eiszeit, Schmelzwassertal, plan.md 6d.2 „Labradorente: Fang Eisschollen schieben“, Andre 11. Dezember 2026).
// Der See ist zugefroren (Ivy läuft darauf), im Eis sind einige Löcher (HOLES). Lose Eisschollen liegen auf dem Eis.
// - Die Ente schwimmt in einem Loch. Ab und zu taucht sie ab (UNDER Sekunden unter dem Eis: Zeit zum Laufen) und an einem
//   offenen Loch wieder auf, nie an einem, bei dem Ivy steht, solange es ein anderes gibt.
// - Sieht sie Ivy (SEE, mit Leise-Sohlen kleiner) sich bewegen, taucht sie gleich ab und anderswo auf: kostet nichts.
// - Schollen schiebt Ivy, indem sie hineinläuft (wie das Ei des Elefantenvogels). Rutscht eine auf ein Loch, ist es zu.
//   Das letzte offene Loch lässt sich nicht verschließen.
// - Ist nur noch ein Loch offen, kann sie nicht mehr ausweichen: Sieht sie Ivy dann sich bewegen, geht sie in Alarm (Ring,
//   läuft ab, solange Ivy stillsteht; kostet nur Zeit, 6d.3). Bewegt Ivy sich im Alarm weiter auf sie zu, fliegt sie laut
//   schnatternd auf (Krach: Hirsch und Mammuts schrecken auf), der sanfte Fang ist weg; nach einer Weile landet sie wieder.
// - Erst ab NEED_PLUGS zugeschobenen Löchern (Andre 11. Dezember 2026) meidet sie Ivys Loch nicht mehr und lässt sich
//   fangen: Taucht sie dann an dem Loch auf, an dem Ivy wartet (READY_R), sitzt sie in der Falle = bereit. Vorher kommt
//   sie nie neben Ivy hoch.
// - Mammuts an der Tränke: ab und zu zieht die Herde zum Trinken an den See und tritt am Ufer ein Loch auf (eine Scholle
//   rutscht weg, oder es bricht ein neues). Reihenfolge-Frage: die Ente vorher holen oder erst die Mammuts.
// - Futter ist ihr egal.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt, sfx } from './sound.js';

const HOLES = 4;              // Löcher im Eis
const HOLE_R = 22;            // Lochradius (waagerecht; senkrecht halb so viel)
const FLOE_R = 27;            // Schollenradius (größer als ein Loch: sie deckt es ganz zu)
const SNAP = 16;              // so nah an einer Lochmitte rutscht die Scholle hinein
const GIRL_R = 9;             // so dick ist Ivy beim Schieben
const SEE = 170;              // so weit sieht die Ente Ivy sich bewegen
const QUIET_K = 0.7;          // mit Leise-Sohlen
const AVOID = 150;            // an einem Loch so nah bei Ivy taucht sie nicht auf, solange es ein anderes gibt
const READY_R = 105;          // taucht sie so nah bei Ivy auf: bereit
const NEED_PLUGS = 2;          // so viele Löcher müssen zu sein, bevor sie sich fangen lässt
const READY_T = 14;           // so lange bleibt sie bereit
const MOVING = 0.15;          // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const SWIM = [5, 8];          // so lange schwimmt sie, bis sie wieder abtaucht
const UNDER = [2.4, 3.6];     // so lange bleibt sie unter dem Eis
const ALARM_T = 4.5, GRACE = 0.8;
const AWAY = [14, 20];        // so lange ist sie nach dem Auffliegen fort
const NOISE_R = 400;          // so weit reicht ihr Schnattern beim Auffliegen
const DRINK_FIRST = [45, 70], DRINK = [70, 100];   // so oft ziehen die Mammuts zur Tränke
const DRINK_R = 90;           // so nah an der Tränke tritt ein Mammut das Eis auf
const NAP = [12, 18], NAP_GAP = [8, 14];   // Nacht: so lange schläft sie auf dem Eis am Lochrand, so lange schwimmt sie dazwischen
const FREEZE_FIRST = [12, 18], FREEZE = [22, 32];   // Schneefall: so oft friert ein offenes Loch von selbst zu (6d.5)
const NAP_SEE = 0.5;         // schlafend merkt sie Ivy nur so nah (Anteil von SEE)
const T_DIVE = 24, T_SURF = 24, T_TAKE = 18, T_LAND = 18;   // Bilder der Bewegungen
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);     // Abstand auf dem Boden (Rauten sind halb so hoch)
const at = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
const tileOf = (x, y) => { const a = (y - 16) / 16, b = x / 32; return [Math.round((a + b) / 2), Math.round((a - b) / 2)]; };

export class Ducks {
  // k: { CS, FPS, calmK }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'duck');
    this.lake = null;
    const tiles = scene.isl.lake;
    if (!tiles || !tiles.length || (!this.list.length && !TEST_ICE)) return;   // nur mit Enten (oder ?ice): sonst bleibt der See offen
    this.lake = new Set(tiles.map(([a, b]) => a * 1000 + b));
    this.tiles = tiles;
    this.holes = []; this.floes = [];
    this.makeHoles();
    this.makeFloes();
    this.iceG = scene.add.graphics().setDepth(-9.8e4);
    this.dirty = true;
    this.drinkT = rnd(DRINK_FIRST); this.drink = null;
    for (const a of this.list) {
      const h = this.holes[a.i % this.holes.length];
      a.hole = h; a.x = h.x; a.y = h.y + 4; a.home = { x: a.x, y: a.y }; a.trail = [{ x: a.x, y: a.y }];
      a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM) * (0.4 + 0.6 * Math.random()); a.seen = 1; a.lift = 0;
    }
  }

  // ---------- See ----------
  isLake(tx, ty) { return !!this.lake && this.lake.has(tx * 1000 + ty); }
  lakeAt(x, y) { const [tx, ty] = tileOf(x, y); return this.isLake(tx, ty); }
  openHoles() { return this.holes.filter((h) => !h.plug); }
  // genug Löcher zu: sie meidet Ivy nicht mehr und lässt sich fangen
  cornered() { return this.holes.filter((h) => h.plug).length >= NEED_PLUGS; }
  holeAt(x, y, pad = 0) { return this.holes.find((h) => !h.plug && iso(h, { x, y }) < HOLE_R + pad) || null; }
  // Ivy steht hier auf dem Eis (nicht in einem offenen Loch)
  ice(x, y) { return !!this.lake && this.lakeAt(x, y) && !this.holeAt(x, y, 4); }

  makeHoles() {
    const inner = this.tiles.filter(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => this.isLake(a + dx, b + dy)));
    const pool = (inner.length >= HOLES ? inner : this.tiles).map(([a, b]) => at(a, b)).sort(() => Math.random() - 0.5);
    for (const gap of [120, 95, 70, 0]) {
      for (const p of pool) if (this.holes.length < HOLES && this.holes.every((h) => iso(h, p) >= gap)) this.holes.push({ x: p.x, y: p.y, plug: null });
      if (this.holes.length >= HOLES) break;
    }
  }
  makeFloes() {
    // je Loch bis auf eins eine Scholle, ein Stück daneben auf dem Eis
    const n = Math.max(1, this.holes.length - 1);
    for (const h of this.holes.slice().sort(() => Math.random() - 0.5)) {
      if (this.floes.length >= n) break;
      for (let k = 0; k < 40; k++) {
        const an = Math.random() * Math.PI * 2, r = 64 + Math.random() * 50;
        const p = { x: h.x + Math.cos(an) * r, y: h.y + Math.sin(an) * r * 0.5 };
        if (this.floeOK(p, null) && this.holes.every((q) => iso(q, p) > FLOE_R + HOLE_R + 10)) { this.floes.push({ x: p.x, y: p.y, plug: null, shape: this.shape() }); break; }
      }
    }
  }
  shape() { return Array.from({ length: 7 }, (_, i) => 0.82 + Math.random() * 0.22 + (i % 2 ? 0.04 : 0)); }
  // Platz für eine Scholle: ganz auf dem See, nicht auf einer anderen, nicht halb über einem Loch, das sie nicht schließen darf
  floeOK(p, self) {
    for (const [dx, dy] of [[0, 0], [FLOE_R * 0.8, 0], [-FLOE_R * 0.8, 0], [0, FLOE_R * 0.4], [0, -FLOE_R * 0.4]]) if (!this.lakeAt(p.x + dx, p.y + dy)) return false;
    if (this.floes.some((f) => f !== self && iso(f, p) < FLOE_R * 1.85)) return false;
    const open = this.openHoles();
    for (const h of open) if (open.length === 1 && iso(h, p) < FLOE_R + HOLE_R - 4) return false;   // das letzte Loch bleibt offen
    if (this.s.inLift && this.s.inLift(p, 1.3)) return false;
    return true;
  }

  // Ivy läuft in eine lose Scholle: die Scholle rutscht mit (move ruft das vor walkable). Gibt nichts zurück: steckt die
  // Scholle fest, bleibt sie liegen, und walkable hält Ivy auf.
  push(g, nx, ny) {
    if (!this.lake) return;
    const mx = nx - g.x, my = ny - g.y;
    for (const f of this.floes) {
      if (f.plug || iso(f, { x: nx, y: ny }) >= FLOE_R + GIRL_R) continue;
      if (iso(f, { x: nx, y: ny }) > iso(f, g)) continue;                       // weg von ihr: nichts schieben
      const p = { x: f.x + mx, y: f.y + my };
      if (!this.floeOK(p, f)) continue;
      f.x = p.x; f.y = p.y; this.dirty = true;
      f.scrapeT = (f.scrapeT || 0) - 1;
      const h = this.openHoles().find((q) => iso(q, f) < SNAP);
      if (h && this.openHoles().length > 1) this.plug(f, h);
    }
  }
  // Scholle ist ein Hindernis für Ivy (außer sie geht von ihr weg)
  blocks(g, x, y) {
    if (!this.lake) return false;
    for (const f of this.floes) {
      if (f.plug) continue;
      const now = iso(f, g), next = iso(f, { x, y });
      if (next < FLOE_R + GIRL_R - 2 && next < now) return true;
    }
    return false;
  }
  plug(f, h) {
    const s = this.s;
    f.x = h.x; f.y = h.y; f.plug = h; h.plug = f; this.dirty = true;
    sfx('splash', { vol: 0.5, detune: -300 });
    // schwimmt die Ente gerade in diesem Loch: sie taucht ab und sucht sich ein anderes
    for (const a of this.list) if (a.state === 'wild' && a.hole === h && (a.mode === 'swim' || a.mode === 'alarm' || a.mode === 'ready' || a.mode === 'surface')) this.dive(a);
    const open = this.openHoles().length;
    if (s.phase === 'play') {
      if (open === 1 && tellOnce('duckLast')) radio(t('duckLast'));
      else if (this.cornered() && tellOnce('duckTwo')) radio(t('duckTwo'));
      else if (tellOnce('duckPlug')) radio(t('duckPlug'));
    }
  }
  // Schneefall: ab und zu friert ein offenes Loch zu, in dem gerade keine Ente ist (das letzte bleibt offen).
  // Das zugefrorene Loch zählt wie ein zugeschobenes; ein Mammut an der Tränke tritt es wieder auf.
  updateFreeze(dt) {
    this.freezeT = (this.freezeT ?? rnd(FREEZE_FIRST)) - dt;
    if (this.freezeT > 0) return;
    this.freezeT = rnd(FREEZE);
    const open = this.openHoles();
    if (open.length <= 1) return;
    const used = new Set(this.list.filter((a) => a.state === 'wild').flatMap((a) => (a.mode === 'under' ? [a.target] : [a.hole, a.target])));   // nicht unter einer Ente und nicht dort, wo sie gleich auftaucht
    const g = this.s.girl;
    const h = open.filter((q) => !used.has(q)).sort((a, b) => dist(b, g) - dist(a, g))[0];   // lieber eins weit weg von Ivy
    if (!h) return;
    h.plug = { frozen: true, x: h.x, y: h.y }; this.dirty = true;
    if (dist(h, g) < 500) sfx('splash', { vol: 0.25, detune: 900 });
    if (tellOnce('duckFreeze')) radio(t('duckFreeze'));
    else if (this.cornered() && tellOnce('duckTwo')) radio(t('duckTwo'));
  }
  // Mammut an der Tränke: Scholle rutscht aus dem Loch, sonst bricht ein neues Loch nahe am Ufer auf
  breakNear(p) {
    const plugged = this.holes.filter((h) => h.plug).sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (plugged && dist(plugged, p) < 200 && plugged.plug.frozen) { plugged.plug = null; this.dirty = true; return true; }   // zugefroren: tritt das Eis auf
    if (plugged && dist(plugged, p) < 200) {
      const f = plugged.plug;
      plugged.plug = null; f.plug = null;
      const an = Math.atan2(plugged.y - p.y, plugged.x - p.x);
      for (let r = FLOE_R + HOLE_R + 6; r < 140; r += 8) {
        for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) {
          const q = { x: plugged.x + Math.cos(an + da) * r, y: plugged.y + Math.sin(an + da) * r * 0.5 };
          if (iso(q, plugged) >= FLOE_R + HOLE_R && this.floeOK(q, f)) { f.x = q.x; f.y = q.y; this.dirty = true; return true; }
        }
      }
      plugged.plug = f; f.plug = plugged;               // kein Platz: bleibt zu
    }
    const cand = this.tiles.map(([a, b]) => at(a, b)).filter((q) => this.holes.every((h) => iso(h, q) > 90) && this.floes.every((f) => iso(f, q) > FLOE_R + HOLE_R))
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (cand && dist(cand, p) < 220) { this.holes.push({ x: cand.x, y: cand.y, plug: null }); this.dirty = true; return true; }
    return false;
  }

  // ---------- Ente ----------
  ready(a) { return a.state === 'wild' && a.mode === 'ready'; }
  seeR() { const s = this.s; return SEE * s.seeK() * (s.isQuiet() ? QUIET_K : 1); }
  // Krach: sichtbar auf dem Wasser fliegt sie auf; Ivys Schritte (ground) zählen wie Bewegung (abtauchen oder Alarm)
  scare(a, x, y, why) {
    if (a.state === 'wild' && a.mode === 'nap' && why !== 'duck') { a.asleep = false; this.dive(a); return true; }   // Krach weckt sie: ab unters Eis
    if (a.state !== 'wild' || why === 'duck' || !['swim', 'alarm', 'ready', 'surface'].includes(a.mode)) return false;
    if (this.s.seq && this.s.seq.a === a) return false;
    if (why === 'ground') { this.spot(a); return false; }
    this.takeoff(a);
    return true;
  }
  // Ivy bewegt sich in Sicht: abtauchen, wenn es woanders hingeht, sonst Alarm
  spot(a) {
    if (this.others(a).length) this.dive(a);
    else if (a.mode !== 'alarm') this.alarm(a);
  }
  others(a) { return this.openHoles().filter((h) => h !== a.hole); }

  update(dt) {
    if (!this.lake) return;
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    if (s.isSnow && playing) this.updateFreeze(dt);
    if (this.dirty) this.drawIce();
    this.updateDrink(dt);
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.moving = false;
      a.modeT += dt;
      const busy = s.seq && s.seq.a === a;
      const d = dist(g, a), moving = g.still < MOVING;
      if (playing && !s.told.duck && d < 420) { s.told.duck = true; radio(t('duckIntro'), null, () => a.state === 'wild'); }
      if (a.mode === 'swim') {
        this.paddle(a, dt);
        if (playing && !busy && moving && d < this.seeR()) { this.spot(a); continue; }
        if (a.modeT > a.modeFor) {
          // Nacht (plan.md 6d.5): statt abzutauchen klettert sie ab und zu aufs Eis und schläft am Lochrand. Zeit zum Schollen-Schieben
          if (s.isNight && !a.hole.plug && (a.napGap = (a.napGap ?? 0) - a.modeT) <= 0) {
            a.mode = 'nap'; a.modeT = 0; a.modeFor = rnd(NAP); a.asleep = true; a.napGap = rnd(NAP_GAP);
            a.x = a.hole.x + HOLE_R * 0.9; a.y = a.hole.y - 3; a.mirror = false;
          } else this.dive(a);
        }
      } else if (a.mode === 'nap') {
        const wake = playing && !busy && moving && d < this.seeR() * NAP_SEE;
        if (wake || a.modeT > a.modeFor || a.hole.plug) {
          a.asleep = false;
          if (wake || a.hole.plug) this.dive(a);   // aufgeschreckt (oder Loch zu): ab unters Eis, taucht woanders auf
          else { a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); }
        }
      } else if (a.mode === 'dive') {
        if (a.modeT * this.k.FPS >= T_DIVE) { a.mode = 'under'; a.modeT = 0; a.seen = 0; a.modeFor = rnd(UNDER); a.target = this.pickHole(a); }
      } else if (a.mode === 'under') {
        if (a.modeT > a.modeFor) {
          if (!a.target || a.target.plug) a.target = this.pickHole(a);
          this.surface(a, a.target);
        }
      } else if (a.mode === 'surface') {
        if (a.modeT * this.k.FPS >= T_SURF) {
          if (a.trapped) {
            a.mode = 'ready'; a.modeT = 0; a.trapped = false;
            callAt(s, 'duck', a, { vol: 0.6 });
            if (tellOnce('duckReady')) radio(t('duckReady'), null, () => a.mode === 'ready' && a.state === 'wild');
          } else { a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); }
        }
      } else if (a.mode === 'ready') {
        this.paddle(a, dt);
        if (busy) { a.modeT = 0; continue; }
        a.farT = dist(g, a.hole) > READY_R * 1.8 ? (a.farT || 0) + dt : 0;
        if (a.modeT > READY_T || a.farT > 2) { a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); }
      } else if (a.mode === 'alarm') {
        if (Math.abs(g.x - a.x) > 14) a.mirror = g.x > a.x;   // nur drehen, wenn Ivy klar links oder rechts ist (sonst flackert sie)
        if (playing && !busy && a.modeT > GRACE && moving && d < this.seeR() * 0.8) { this.takeoff(a, true); continue; }
        if (this.others(a).length) { this.dive(a); continue; }          // ein Loch ging wieder auf (Mammuts)
        if (!moving || d > this.seeR()) a.alarmLeft -= dt * this.k.calmK() / ALARM_T;
        if (a.alarmLeft <= 0) { a.mode = 'swim'; a.modeT = 0; a.modeFor = 1.2 + Math.random(); }   // taucht bald ab: das Fenster
      } else if (a.mode === 'takeoff') {
        if (a.modeT * this.k.FPS >= T_TAKE) { a.mode = 'fly'; a.modeT = 0; a.flyDir = g.x > a.x ? -1 : 1; }
      } else if (a.mode === 'fly') {
        a.lift += 150 * dt; a.x += a.flyDir * 110 * dt; a.mirror = a.flyDir > 0;
        if (a.modeT > 2.2) { a.mode = 'away'; a.modeT = 0; a.seen = 0; a.modeFor = rnd(AWAY); }
      } else if (a.mode === 'away') {
        if (a.modeT > a.modeFor) {
          const h = this.pickHole(a, 300);
          a.hole = h; a.x = h.x; a.y = h.y + 4; a.lift = 0; a.seen = 1; a.mirror = Math.random() < 0.5;
          a.mode = 'land'; a.modeT = 0;
          callAt(s, 'duck', a, { vol: 0.5, detune: 150 });
        }
      } else if (a.mode === 'land') {
        if (a.modeT * this.k.FPS >= T_LAND) { a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); }
      }
    }
  }

  // im Loch hin und her paddeln (bleibt im Wasser)
  paddle(a, dt) {
    const h = a.hole, ph = this.s.time_ * 0.5 + a.i * 1.7;
    a.x = h.x + Math.sin(ph) * 5; a.y = h.y + 4 + Math.sin(ph * 1.3) * 1.5;
    a.mirror = Math.cos(ph) > 0;                       // schaut in Schwimmrichtung (wendet alle paar Sekunden)
  }
  dive(a) {
    a.mode = 'dive'; a.modeT = 0; a.alarmLeft = 0;
    if (Math.random() < 0.6) sfx('splash', { vol: 0.25, detune: 400 });
  }
  // nächstes Loch: offen, nicht bei Ivy (solange es eins gibt); avoid: so weit weg von Ivy wie möglich (nach dem Auffliegen)
  // Vor NEED_PLUGS zugeschobenen Löchern kommt sie nie bei Ivy hoch (READY_R), danach ist jedes offene Loch möglich.
  pickHole(a, avoid = AVOID) {
    const g = this.s.girl, open = this.openHoles();
    if (!open.length) return a.hole;
    if (avoid === AVOID && this.cornered()) return open[Math.floor(Math.random() * open.length)];
    const away = open.filter((h) => dist(h, g) > Math.max(avoid, this.cornered() ? 0 : READY_R + 20));
    const list = away.length ? away : open;
    return list[Math.floor(Math.random() * list.length)];
  }
  surface(a, h) {
    const g = this.s.girl;
    if (!this.cornered() && dist(g, h) < READY_R) {          // Ivy wartet dort, aber es sind zu viele Löcher offen
      const other = this.openHoles().filter((q) => dist(q, g) >= READY_R);
      if (other.length) h = other[Math.floor(Math.random() * other.length)];
      if (this.s.phase === 'play' && tellOnce('duckOpen')) radio(t('duckOpen'));
    }
    a.hole = h; a.x = h.x; a.y = h.y + 4; a.seen = 1; a.mirror = Math.random() < 0.5;
    a.mode = 'surface'; a.modeT = 0;
    a.trapped = this.s.phase === 'play' && this.cornered() && dist(g, h) < READY_R;   // Ivy wartet genau hier
  }
  alarm(a) {
    a.mode = 'alarm'; a.modeT = 0; a.alarmLeft = 1;
    this.s.faceTo(a, this.s.girl, true);
    callAt(this.s, 'duck', a, { vol: 0.35, detune: 300 });
    if (tellOnce('duckAlarm')) radio(t('duckAlarm'), null, () => a.mode === 'alarm' && a.state === 'wild');
  }
  // auffliegen: laut schnatternd, Krach für die anderen; scared: von Ivy (sonst von Krach) aufgescheucht
  takeoff(a, scared = false) {
    const s = this.s;
    a.mode = 'takeoff'; a.modeT = 0; a.spooked = true; a.alarmLeft = 0;
    callAt(s, 'duck_1', a, { vol: 1, range: 800 });
    s.makeNoise(a.x, a.y, 'duck', NOISE_R);
    if (scared && tellOnce('duckFled')) s.time.delayedCall(1200, () => radio(t('duckFled')));
  }

  // ---------- Mammuts an der Tränke ----------
  updateDrink(dt) {
    const s = this.s, herds = s.herds && s.herds.list;
    if (!herds || !herds.length || s.phase !== 'play') return;
    if (this.drink) {
      const { h, p } = this.drink;
      if (h.mode !== 'calm') { this.drink = null; this.drinkT = rnd(DRINK); return; }
      if (h.members.some((m) => m.state === 'wild' && !m.calf && dist(m, p) < DRINK_R)) {
        this.drink = null; this.drinkT = rnd(DRINK);
        if (this.breakNear(p)) {
          sfx('splash', { vol: 0.6, detune: -600 });
          if (dist(s.girl, p) < 700 && tellOnce('duckDrink')) radio(t('duckDrink'));
        }
      } else if ((this.drink.t -= dt) <= 0) { this.drink = null; this.drinkT = rnd(DRINK); }
      return;
    }
    if ((this.drinkT -= dt) > 0) return;
    const h = herds.find((q) => q.mode === 'calm' && q.members.some((m) => m.state === 'wild' && !m.calf));
    if (!h) { this.drinkT = 10; return; }
    const p = this.shore(h.c);
    if (!p) { this.drinkT = rnd(DRINK); return; }
    h.c = { x: p.x, y: p.y };                      // die Herde grast jetzt dort (src/herd.js: um h.c)
    this.drink = { h, p, t: 40 };
  }
  // Uferplatz am See (begehbar für Mammuts), der Herde am nächsten
  shore(from) {
    const s = this.s;
    let best = null;
    for (const [a, b] of this.tiles) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (this.isLake(a + dx, b + dy)) continue;
      const q = at(a + dx * 2, b + dy * 2);
      if (!s.walkable(q.x, q.y, 14, null, true)) continue;
      if (!best || dist(q, from) < dist(best, from)) best = q;
    }
    return best;
  }

  // ---------- Zeichnen ----------
  drawIce() {
    this.dirty = false;
    const g = this.iceG;
    g.clear();
    // Eisfläche: Rauten der Seekacheln, hell, mit ein paar Rissen
    for (const [a, b] of this.tiles) {
      const c = at(a, b);
      g.fillStyle(0xDCEBF2, 1).fillPoints([{ x: c.x, y: c.y - 16.5 }, { x: c.x + 32.5, y: c.y }, { x: c.x, y: c.y + 16.5 }, { x: c.x - 32.5, y: c.y }], true);
    }
    for (const [a, b] of this.tiles) {
      const c = at(a, b), h = ((a * 73856093) ^ (b * 19349663)) >>> 0;
      if (h % 3) continue;
      const k = (h % 7) - 3;
      g.lineStyle(1.2, 0xB7D0DC, 0.9).beginPath().moveTo(c.x - 14, c.y - 2 + k).lineTo(c.x - 3, c.y + 1).lineTo(c.x + 6, c.y - 3 - k * 0.5).lineTo(c.x + 15, c.y + 1).strokePath();
      g.lineStyle(1.4, 0xF6FBFD, 0.9).beginPath().moveTo(c.x - 10 + k, c.y + 6).lineTo(c.x + 4, c.y + 8).strokePath();
    }
    // offene Löcher: dunkles Wasser mit hellem Rand; zugeschobene: die Scholle liegt flach darin
    for (const h of this.holes) {
      if (h.plug) continue;
      g.fillStyle(0xF6FBFD, 1).fillEllipse(h.x, h.y + 1, (HOLE_R + 4) * 2, (HOLE_R + 4));
      g.fillStyle(0x3F7F99, 1).fillEllipse(h.x, h.y + 1, HOLE_R * 2, HOLE_R);
      g.fillStyle(0x2E6A82, 1).fillEllipse(h.x + 2, h.y + 3, HOLE_R * 1.3, HOLE_R * 0.55);
    }
    for (const f of this.floes) if (f.plug) this.floeShape(g, f, 1.5);
    // zugefrorene Löcher (Schneefall): frisches, helles Eis mit etwas Schnee darauf, etwas dunklerer Rand
    for (const h of this.holes) {
      if (!h.plug || !h.plug.frozen) continue;
      g.fillStyle(0xC4DCE6, 1).fillEllipse(h.x, h.y + 1, (HOLE_R + 2) * 2, HOLE_R + 2);
      g.fillStyle(0xE3EFF4, 1).fillEllipse(h.x - 1, h.y, HOLE_R * 1.8, HOLE_R * 0.85);
      g.fillStyle(0xFAFDFE, 1).fillEllipse(h.x - 5, h.y - 1, HOLE_R * 0.9, HOLE_R * 0.4);
      g.lineStyle(1, 0xB2CCD8, 1).beginPath().moveTo(h.x - 9, h.y + 2).lineTo(h.x - 1, h.y - 1).lineTo(h.x + 8, h.y + 3).strokePath();
    }
    // lose Schollen: eigene Bilder, nach Tiefe sortiert
    for (const f of this.floes) {
      if (f.plug) { if (f.img) { f.img.destroy(); f.img = null; } continue; }
      if (!f.img) f.img = this.s.add.graphics();
      f.img.clear();
      this.floeShape(f.img, f, 5, true);
      f.img.setDepth(f.y - 4);
    }
  }
  // Scholle: unregelmäßiges Sechseck in Bodenperspektive, Kante darunter (th: Dicke). local: in eigenem Bild (um 0,0)
  floeShape(g, f, th, local = false) {
    const ox = local ? 0 : f.x, oy = local ? 0 : f.y;
    if (local) g.setPosition(f.x, f.y);
    const pts = f.shape.map((k, i) => { const an = i / f.shape.length * Math.PI * 2 + 0.3; return { x: ox + Math.cos(an) * FLOE_R * k, y: oy + Math.sin(an) * FLOE_R * 0.5 * k }; });
    g.fillStyle(0x2C3A44, 0.14).fillEllipse(ox + 2, oy + th + 2, FLOE_R * 2.1, FLOE_R * 1.05);
    g.fillStyle(0xA9C8D6, 1).fillPoints(pts.map((p) => ({ x: p.x, y: p.y + th })), true);
    for (let i = 0; i < pts.length; i++) {                     // Seitenwand
      const p = pts[i], q = pts[(i + 1) % pts.length];
      if (p.y + q.y < oy * 2) continue;
      g.fillStyle(0xBBD6E2, 1).fillPoints([p, q, { x: q.x, y: q.y + th }, { x: p.x, y: p.y + th }], true);
    }
    g.fillStyle(0xF2F8FA, 1).fillPoints(pts, true);
    g.lineStyle(1.2, 0xFFFFFF, 1).beginPath().moveTo(pts[3].x, pts[3].y).lineTo(pts[4].x, pts[4].y).lineTo(pts[5].x, pts[5].y).strokePath();
    g.lineStyle(1, 0xC9DEE7, 1).beginPath().moveTo(ox - FLOE_R * 0.4, oy + 1).lineTo(ox + FLOE_R * 0.1, oy - 2).lineTo(ox + FLOE_R * 0.45, oy + 2).strokePath();
  }

  // Bild der Ente (nur von vorn)
  frame(a) {
    const FPS = this.k.FPS, fr = this.s.time_ * FPS + 17 * a.i;
    if (a.state === 'joy') return ['duck-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return [a.state === 'wild' ? 'duck-swim' : 'duck-call', Math.min(23, a.callT * FPS)];
    if (a.state === 'wild') {
      if (a.mode === 'dive') return ['duck-dive', Math.min(T_DIVE - 1, a.modeT * FPS)];
      if (a.mode === 'surface') return ['duck-surface', Math.min(T_SURF - 1, a.modeT * FPS)];
      if (a.mode === 'takeoff') return ['duck-takeoff', Math.min(T_TAKE - 1, a.modeT * FPS)];
      if (a.mode === 'fly') return ['duck-fly', fr];
      if (a.mode === 'land') return ['duck-land', Math.min(T_LAND - 1, a.modeT * FPS)];
      if (a.mode === 'nap') return ['duck-sleep', fr];
      return ['duck-swim', fr];
    }
    if (a.moving) return ['duck-walk', a.walkAcc];
    return ['duck-idle', fr];
  }

  destroy() { for (const f of this.floes || []) if (f.img) f.img.destroy(); }
}
// ?ice: Eis, Löcher und Schollen auch ohne Ente (zum Ausprobieren des Schiebens)
const TEST_ICE = new URLSearchParams(location.search).has('ice');
