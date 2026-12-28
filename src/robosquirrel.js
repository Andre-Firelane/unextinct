// Hover-Hörnchen, Begleiter für den Tempo-Stil (plan.md 4.9, Entwurf C mit buschigem Schwanz, Bilder stil-tests/robo-squirrel.cjs).
// Q baut es in der Werkstatt, gewählt wird es vor dem Aufbruch. Gleiche Schnittstelle wie der Papagei (src/robo.js).
// - Sitzt auf Ivys Schulter. F / Knopf: springt ab, überschlägt sich und klappt zum Hoverboard auf, Ivy springt auf.
// - RIDE_T Sekunden fährt sie schnell und lautlos, auch über Kanten, Wasser und Lava (Tiere sehen sie aber). Noch einmal F
//   steigt früher ab. Über Wasser gleitet das Brett am Ende immer von selbst ans Ufer. Abgestiegen wird nur dort, wo Ivy auch
//   zu Fuß hinkäme (reach), sonst säße sie fest.
// - Die Schlange springt mit auf: zu sehen ist nur das kleinste Tier, die anderen sind so lange ausgeblendet; große (BIG) nie.
//   Danach ploppen sie nacheinander hinter Ivy heraus.
// - Für den Schwung (Andre, 28. Dezember 2026): Fangen geht vom Brett aus, die Zeit steht so lange still und das Tier springt
//   mit auf. Einen Ruf aufnehmen geht einmal je Fahrt, die zweite Aufnahme beendet sie (Ivy steigt ab und nimmt zu Fuß auf).
// - Danach Cooldown.
import { bonus } from './supply.js';
import { boardFx, hoverHum } from './sound.js';

const CHARGE_T = 45, RIDE_T = 8;                  // Cooldown, Fahrzeit in Sekunden (geschätzt)
const RIDE_V = 165, TURN = 7;                      // Tempo (Rennen: 126), wie schnell das Brett die Richtung annimmt
const HOVER = 11;                                  // schwebt so hoch über dem Boden (Welt-Pixel)
const SEA = 3;                                     // so viele Kacheln weit aufs Wasser hinaus
const BIG = 70;                                    // Tiere ab dieser Größe (SPECIES size) fahren unsichtbar mit
const CATCH = new Set(['record', 'note', 'catch']);  // Abläufe, die auf dem Brett gehen
const HOP = 0.32, GAP_T = 0.09, SEAT_K = 36;       // Sprung aufs Brett, Abstand zwischen zwei Tieren, Platz des Mitfahrers
const JUMP = 16, MORPH_N = 24;                     // ab diesem Bild der Verwandlung springt Ivy auf
const HOME_T = 0.75;
// Boost aus der Versorgungskapsel: Anteil der Papagei-Ladezeit (30 s)
export const squirrelCharge = (v) => Math.round(CHARGE_T * v.charge / 30);
const chargeT = () => { const v = bonus('robo'); return v ? squirrelCharge(v) : CHARGE_T; };
const ease = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Squirrel {
  constructor(scene, CS, FPS) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    this.kind = 'squirrel'; this.unlocked = true; this.always = false; this.goal = null; this.charge = 1;
    this.state = 'perch';            // perch | morph (verwandelt sich) | ride | glide (von selbst ans Ufer) | home (zurück auf die Schulter)
    this.img = scene.sprite('squirrel-idle', 0, 0, 0).setScale(CS / scene.RES);
    this.fx = scene.add.graphics(); this.wind = scene.add.graphics();
    this.frame = 0; this.h = null; this.v = { x: 0, y: 0 }; this.t = 0; this.crew = []; this.marks = []; this.hum = null;
    scene.events.once('shutdown', () => { if (this.hum) this.hum(); this.hum = null; });
  }
  // fährt oder steigt gerade auf: Ivy läuft nicht selbst, kein Schleichen, Rennen, Futter
  get active() { return this.state === 'morph' || this.state === 'ride' || this.state === 'glide'; }
  get riding() { return this.state === 'ride' || this.state === 'glide'; }
  // Höhe, in der Ivy gezeichnet wird (null: steht normal am Boden); ClearingScene draw()
  get girlH() { return this.h; }
  carries(a) { return this.crew.some((c) => c.a === a); }
  // gerade nichts graben, angeln, untersuchen (springt auf, oder unter dem Brett ist kein fester Boden); ein Tier in Reichweite geht
  get handsFull() {
    const s = this.s, g = s.girl;
    if (!this.active || (this.state === 'ride' && this.canStand(g))) return false;
    return this.state !== 'ride' || !s.animals.some((a) => s.isReady(a) && dist(g, a) < s.recR(a) && !this.refuses(a));
  }
  // dieses Tier jetzt nicht: für die zweite Aufnahme muss sie absteigen, das geht nur über festem Boden
  refuses(a) { return this.active && (this.state !== 'ride' || (this.recs >= 1 && !this.s.recorded[a.sp] && !this.canStand(this.s.girl))); }
  caught() {}
  targets() { return []; }

  use() {
    const s = this.s, g = s.girl, lab = s.lab;
    if (this.state === 'ride') { this.t = 0; return true; }        // früher absteigen
    if (this.state !== 'perch' || this.charge < 1 || this.crew.length || s.seq || s.inLift(g, 1.15) || (lab && lab.aim) || (s.fishing && s.fishing.busy())) return false;
    this.state = 'morph'; this.frame = 0; this.goal = 'round'; this.charge = 0; this.landed = false;
    s.target = null; s.route = []; s.tapAnimal = null;
    this.from = this.shoulder(); this.v = { x: 0, y: 0 };
    boardFx(true);
    return true;
  }

  // ---------- Wo es fahren und halten darf ----------
  tile(x, y) { const a = (y - 16) / 16, b = x / 32; return [Math.round((a + b) / 2), Math.round((a - b) / 2)]; }
  // Land, dazu Wasser bis SEA Kacheln vom Land (auf Karten mit Bergrand nur die echten Wasserkacheln, isl.pond)
  makeTiles() {
    const s = this.s, N = s.N, isl = s.isl, pond = isl.edge ? new Set((isl.pond || []).map(([a, b]) => a * N + b)) : null, D = new Int8Array(N * N).fill(-1);
    let q = [];
    for (let i = 0; i < N * N; i++) if (s.land[i] === 1) { D[i] = 0; q.push(i); }
    for (let d = 1; d <= SEA; d++) {
      const nx = [];
      for (const i of q) { const x = Math.floor(i / N), y = i % N;
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = a * N + b; if (a < 1 || b < 1 || a >= N - 1 || b >= N - 1 || D[k] >= 0 || (pond && !pond.has(k))) continue; D[k] = d; nx.push(k); } }
      q = nx;
    }
    this.tiles = D;
  }
  // statt walkable() für Ivy, solange sie fährt (ClearingScene): Bäume, Felsen und große wilde Tiere halten auf, Kanten nicht
  hover(x, y, pad = 7) {
    const s = this.s, g = s.girl, [a, b] = this.tile(x, y);
    if (a < 0 || b < 0 || a >= s.N || b >= s.N || this.tiles[a * s.N + b] < 0) return false;
    if (s.inLift({ x, y }, 1.02) && !s.inLift(g, 1.02)) return false;
    const nearer = (p, r) => { const n = Math.hypot(x - p.x, (y - p.y) * 2); return n < r && n < Math.hypot(g.x - p.x, (g.y - p.y) * 2); };
    for (const o of s.blocks) if (o.kind !== 'drift' && o.kind !== 'bigdrift' && nearer(o, o.r + pad)) return false;
    for (const o of s.animals) if (o.S.block && o.state === 'wild' && nearer(o, o.S.block * this.CS * 2)) return false;
    return !(s.cargo && s.cargo.blocks(g, x, y));
  }
  // Zellen der Wegsuche, die Ivy zu Fuß erreicht; wächst nebenbei (n Zellen je Bild), sonst ruckelte das erste Mal
  grow(n) {
    const s = this.s, g = s.girl;
    if (!this.reach) {
      if (s.inLift(g, 1.1) || this.active) return;
      if (!s.grid) s.findPath(g, { x: g.x, y: g.y });
      const [i, j] = s.gridCell(g.x, g.y);
      for (let r = 0; r < 3 && !this.reach; r++) for (let a = -r; a <= r && !this.reach; a++) for (let b = -r; b <= r; b++) if (s.passable(i + a, j + b)) { this.reach = new Set([(j + b) * s.grid.w + i + a]); this.open = [[i + a, j + b]]; break; }
      if (!this.reach) return;
    }
    while (n-- > 0 && this.open.length) {
      const [i, j] = this.open.shift(), here = s.cellPos(i, j);
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        const k = b * s.grid.w + a;
        if (this.reach.has(k) || !s.passable(a, b) || !s.stepOK(here, s.cellPos(a, b))) continue;
        this.reach.add(k); this.open.push([a, b]);
      }
    }
  }
  canStand(p) {
    const s = this.s;
    if (!this.reach) return s.walkable(p.x, p.y, 7) && !s.inLift(p, 1.1);
    const [i, j] = s.gridCell(p.x, p.y);
    return this.reach.has(j * s.grid.w + i) && s.walkable(p.x, p.y, 7) && !s.inLift(p, 1.1);
  }
  // nächster Platz zum Absteigen, lieber vor ihr als hinter ihr
  shore() {
    const s = this.s, g = s.girl, l = Math.hypot(this.v.x, this.v.y) || 1, [i, j] = s.gridCell(g.x, g.y);
    let best = null;
    for (let r = 0; r <= 34; r++) {
      if (best && best.sc < (r - 1) * s.grid.s - 60) break;
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== r || !this.reach.has((j + b) * s.grid.w + i + a)) continue;
        const p = s.cellPos(i + a, j + b), d = dist(p, g);
        if (!this.canStand(p)) continue;
        const sc = d - 50 * ((p.x - g.x) * this.v.x + (p.y - g.y) * this.v.y) / ((d || 1) * l);
        if (!best || sc < best.sc) best = { ...p, sc };
      }
    }
    return best || { ...this.last };
  }

  // ---------- Steuern (ClearingScene updateGirl); true: Ivy gehört gerade dem Brett ----------
  steer(dt) {
    const s = this.s, g = s.girl;
    if (this.state === 'morph') { s.idleGirl(dt); g.still += dt; s.target = null; s.route = []; return true; }
    if (!this.riding) return false;
    if (s.seq) {
      const q = s.seq;
      if (!CATCH.has(q.type) || this.state !== 'ride' || (q.type === 'record' && this.recs >= 1)) { this.land(); return false; }
      if (q !== this.seq) { this.seq = q; this.held = true; if (q.type === 'note') this.recs++; }
      const d = s.inputDir(); this.v = { x: 0, y: 0 }; g.still += dt;
      // neu losfahren bricht die Aufnahme ab; wer die Richtung vom Heranfahren noch hält, nimmt trotzdem auf
      if (!d) this.held = false; else if (!this.held && q.type === 'record') s.seq = null;
      return true;
    }
    this.seq = null;
    const px = g.x, py = g.y;
    if (this.state === 'ride') {
      this.t -= dt;
      if (s.target && dist(s.target, g) < 12 && !(s.route && s.route.length)) s.target = null;   // hingetippt und angekommen
      const d = s.inputDir(), k = Math.min(1, dt * TURN);
      this.v.x += ((d ? d.x : 0) * RIDE_V - this.v.x) * k; this.v.y += ((d ? d.y : 0) * RIDE_V - this.v.y) * k;
      if (Math.hypot(this.v.x, this.v.y) > 6) {
        const m = s.move(g, this.v.x * dt, this.v.y * dt);
        if (m < 0.2 && s.target) { s.target = null; s.route = []; }   // hingetipptes Ziel hinter einem Baum
      }
      if (this.canStand(g)) this.last = { x: g.x, y: g.y };
      if (this.t <= 0) { if (this.canStand(g)) { this.land(); return true; } this.state = 'glide'; this.goalP = this.shore(); s.target = null; s.route = []; }
    } else {
      const T = this.goalP, d = dist(T, g), st = Math.min(d, RIDE_V * dt);
      if (d > 0.5) { this.v = { x: (T.x - g.x) / d * RIDE_V, y: (T.y - g.y) / d * RIDE_V }; g.x += (T.x - g.x) / d * st; g.y += (T.y - g.y) / d * st; }
      if (d - st < 1) { this.land(); return true; }
    }
    const mv = Math.hypot(g.x - px, g.y - py);
    if (mv > 0.05) {
      g.still = 0; s.leftLift = true;
      g.back = this.v.y < -14 ? true : this.v.y > 14 ? false : g.back;
      if (Math.abs(this.v.x) > 14) g.mirror = g.back ? this.v.x > 0 : this.v.x < 0;
      const m = this.marks[this.marks.length - 1];
      if (!m || dist(m, g) > 13) this.marks.push({ x: g.x, y: g.y, t: 0, wet: !s.onLand(g.x, g.y) });
    } else g.still += dt;
    g.anim = g.back ? 'boardBack' : 'board'; g.frame += dt * this.FPS;
    return true;
  }

  mount() {
    const s = this.s, g = s.girl;
    this.state = 'ride'; this.recs = 0; this.seq = null; this.t = RIDE_T; this.frame = 0; this.last = { x: g.x, y: g.y };
    g.anim = g.back ? 'boardBack' : 'board'; g.frame = 0;
    this.v = { x: 0, y: 0 };
    if (this.hum) this.hum(); this.hum = hoverHum();
  }
  // das kleinste Tier bekommt den sichtbaren Platz, große nie
  callCrew() {
    const s = this.s, F = s.followers.filter((a) => !a.rideHop);
    const small = F.filter((a) => a.S.size < BIG && !a.riding).sort((a, b) => a.S.size - b.S.size)[0];
    this.crew = F.map((a, i) => ({ a, t: -i * GAP_T, x: a.x, y: a.y, seat: a === small, out: false }));
  }
  // unterwegs gefangen: springt mit auf; ist es kleiner als der Mitfahrer, bekommt es dessen Platz
  join() {
    for (const a of this.s.followers) if (!a.rideHop && !this.carries(a)) {
      const top = this.crew.find((c) => c.seat);
      this.crew.push({ a, t: 0, x: a.x, y: a.y, seat: false, out: false, want: !a.riding && a.S.size < BIG && (!top || a.S.size < top.a.S.size) });
    }
  }
  land() {
    const s = this.s, g = s.girl;
    this.state = 'home'; this.frame = 0; this.homeT = 0; this.goalP = null;
    this.back0 = g.back; this.mir0 = g.mirror; this.from = { x: g.x, y: g.y, h: this.h };
    if (!s.seq) { g.anim = g.back ? 'idleBack' : 'idle'; g.frame = 0; }
    g.trail = [{ x: g.x, y: g.y }]; s.target = null; s.route = [];
    if (this.hum) { this.hum(); this.hum = null; }
    boardFx(false);
  }
  // Plätze hinter Ivy, auf festem Boden und gleicher Höhe
  spot(p, gap, dir) {
    const s = this.s;
    for (const k of [1, 0.7, 0.45]) for (const deg of [0, 25, -25, 50, -50, 80, -80, 115, -115, 150, -150, 180]) {
      const r = deg * Math.PI / 180 + dir, q = { x: p.x + Math.cos(r) * gap * k, y: p.y + Math.sin(r) * gap * k };
      if (Math.abs(s.elev(q.x, q.y) - s.elev(p.x, p.y)) < 3 && this.canStand(q) && !this.taken.some((o) => dist(o, q) < gap * 0.4)) return q;
    }
    return { x: p.x, y: p.y };
  }
  release() {
    const s = this.s, g = s.girl;
    let p = { x: g.x, y: g.y }, size = 54, n = 0, lead = g, dir = Math.atan2(-this.v.y || 0.3, -this.v.x || (g.mirror ? 1 : -1));
    this.taken = [p];
    for (const a of s.followers) {
      const c = this.crew.find((o) => o.a === a);
      if (!c) {                                                    // gerade zu Fuß gefangen: steht schon da, die anderen kommen dahinter
        if (a.riding || a.rideHop) continue;
        lead.trail = lead === g ? [{ x: a.x, y: a.y }, ...g.trail] : [{ x: a.x, y: a.y }, { ...p }];
        a.trail = [{ x: a.x, y: a.y }]; p = { x: a.x, y: a.y }; size = a.S.size; lead = a; this.taken.push(p);
        continue;
      }
      c.out = true; c.t = -n * GAP_T * 1.3;
      if (c.a.riding) continue;                                    // Huckepack: bleibt auf der Schildkröte
      const q = this.spot(p, (size + c.a.S.size) / 2 * this.CS, dir);
      if (dist(p, q) > 2) dir = Math.atan2(q.y - p.y, q.x - p.x);
      lead.trail = lead === g ? [q, ...g.trail] : [q, { ...p }];   // so weiß die Schlange, wer hinter wem läuft
      c.to = q; c.a.trail = [{ ...q }]; this.taken.push(q);
      p = q; size = c.a.S.size; lead = c.a; n++;
    }
  }

  shoulder() {
    const g = this.s.girl, m = this.s.S[`${this.s.gk}-${g.anim}`] || this.s.S['girl-idle'], i = ((Math.floor(g.frame) % m.N) + m.N) % m.N;
    const p = (m.shoulders && m.shoulders[i]) || [-12, -64];
    return { x: g.x + (g.mirror ? -p[0] : p[0]) * this.CS, y: g.y, h: -p[1] * this.CS + (this.h ?? this.s.elev(g.x, g.y)) };
  }
  update(dt) {
    const s = this.s, g = s.girl, ground = s.elev(g.x, g.y);
    this.undress();
    if (!this.tiles) this.makeTiles();
    if (s.phase === 'play') this.grow(this.active ? 1200 : 120);
    this.frame += dt * this.FPS;
    if (this.riding && s.phase !== 'play') this.land();
    if (this.state === 'perch') { if (this.charge < 1) this.charge = Math.min(1, this.charge + dt / chargeT()); }
    else if (this.state === 'morph') {
      if (this.frame >= JUMP) {
        const k = Math.min(1, (this.frame - JUMP) / (MORPH_N - JUMP));   // Ivy springt auf das Brett
        this.h = ground + HOVER * ease(k) + 26 * Math.sin(Math.PI * k);
        if (!this.crew.length && !this.landed) { this.landed = true; this.callCrew(); }
      }
      if (this.frame >= MORPH_N) this.mount();
    } else if (this.riding) { this.join(); this.h += (ground + HOVER + 1.6 * Math.sin(s.time_ * 6) - this.h) * Math.min(1, dt * 11); }
    else if (this.state === 'home') {
      this.homeT += dt / HOME_T;
      if (this.h !== null) { this.h += (ground - this.h) * Math.min(1, dt * 14); if (Math.abs(this.h - ground) < 0.6) this.h = null; }
      if (this.crew.length && !s.seq && !this.crew.some((c) => c.out)) this.release();   // nach einer Aufnahme erst, wenn sie fertig ist
      if (this.homeT >= 1) { this.state = 'perch'; this.goal = null; this.frame = 0; this.h = null; }
    }
    if (this.state === 'perch' && this.crew.length && !s.seq && !this.crew.some((c) => c.out)) this.release();
    for (const c of this.crew) {
      c.t += dt;
      if (c.want && c.t >= HOP) { c.want = false; for (const o of this.crew) o.seat = o === c; }
      if (!c.a.riding) { c.a.moving = false; if (c.out) { const k = ease(c.t / HOP), o = c.o || (c.o = { x: g.x, y: g.y }); c.a.x = o.x + (c.to.x - o.x) * k; c.a.y = o.y + (c.to.y - o.y) * k; } else if (c.t >= HOP) { c.a.x = g.x; c.a.y = g.y; } }
    }
    this.crew = this.crew.filter((c) => !(c.out && c.t >= HOP) && s.followers.includes(c.a));
    for (const m of this.marks) m.t += dt;
    this.marks = this.marks.filter((m) => m.t < 0.7);
  }

  draw(offY) {
    const s = this.s, g = s.girl, CS = this.CS, st = this.state, bk = g.anim.endsWith('Back'), dep = s.depthOf(g), gy = g.y - (this.h ?? s.elev(g.x, g.y));
    if (st === 'perch') {
      const p = this.shoulder();
      s.show(this.img.setScale(CS * 0.8 / s.RES).setAlpha(1), `squirrel-idle${bk ? 'Back' : ''}`, this.frame, g.mirror);
      s.at(this.img, p.x, g.y - p.h + (this.h ?? s.elev(g.x, g.y)) + offY);
      this.img.setDepth(dep + 0.02);
    } else if (this.riding) {
      s.show(this.img.setScale(CS / s.RES), `squirrel-board${bk ? 'Back' : ''}`, this.frame, g.mirror);
      s.at(this.img, g.x, gy); this.img.setDepth(dep - 0.03);
    } else {
      // Verwandlung: Bogen von der Schulter nach vorn und unter ihre Füße; zurück dasselbe rückwärts
      const hin = st === 'morph', k = hin ? Math.min(1, this.frame / JUMP) : 1 - Math.min(1, this.homeT), e = ease(k), sh = this.shoulder();
      const b = hin ? bk : this.back0, mir = hin ? g.mirror : this.mir0, face = (b ? -1 : 1) * (mir ? -1 : 1), arc = Math.sin(Math.PI * k);
      const x1 = hin ? g.x : this.from.x, y1 = hin ? g.y : this.from.y, h1 = hin ? s.elev(g.x, g.y) + HOVER * 0.6 : this.from.h;
      const x = sh.x + (x1 - sh.x) * e + face * 34 * arc, y = sh.y - sh.h + (y1 - h1 - sh.y + sh.h) * e - 40 * arc * (1 - 0.4 * k) + (b ? -10 : 10) * arc;
      s.show(this.img.setScale(CS * (0.75 + 0.25 * e) / s.RES), `squirrel-morph${b ? 'Back' : ''}`, hin ? Math.min(MORPH_N - 1, this.frame) : Math.round(k * (MORPH_N - 1)), mir);
      s.at(this.img, x, hin && this.h !== null ? y1 - h1 : y); this.img.setDepth(k > 0.75 ? dep - 0.03 : dep + 0.03);
    }
    // Leuchtspur am Boden, auf Wasser kleine Bugwellen
    const G = this.fx.clear().setDepth(dep - 0.6);
    for (const m of this.marks) {
      const k = m.t / 0.7, y = m.y - s.elev(m.x, m.y);
      if (m.wet) G.lineStyle(2 * (1 - k) + 0.5, 0xEAFBFF, 0.7 * (1 - k)).strokeEllipse(m.x, y, 26 + 46 * k, 11 + 20 * k);
      else G.fillStyle(0x6FD3F2, 0.3 * (1 - k)).fillEllipse(m.x, y, 34 * (1 - 0.5 * k), 13 * (1 - 0.5 * k));
    }
    // Fahrtwind und Restzeit (grüner Balken unter dem Brett, hellblau: Zeit steht)
    const W = this.wind.clear().setDepth(dep + 0.05), sp = Math.hypot(this.v.x, this.v.y);
    if (this.riding) {
      if (sp > 90) { const ux = this.v.x / sp, uy = this.v.y / sp;
        for (let i = 0; i < 5; i++) { const q = (s.time_ * 2.6 + i * 0.37) % 1, off = (i - 2) * 15, len = 16 + 10 * (i % 3), bx = g.x - uy * off + ux * (46 - 120 * q), by = gy - 26 + ux * off * 0.7 + uy * (46 - 120 * q);
          W.lineStyle(1.8, 0xFFFFFF, 0.6 * Math.sin(Math.PI * q)).lineBetween(bx, by, bx - ux * len, by - uy * len); } }
      const w = 40, x = g.x - w / 2, y = gy + 30, k = Math.max(0, this.t / RIDE_T);
      W.fillStyle(0x2C3A44, 0.45).fillRoundedRect(x - 1, y - 1, w + 2, 7, 3);
      if (k > 0.02) W.fillStyle(s.seq ? 0x6FD3F2 : 0x4FAE5E, 1).fillRoundedRect(x, y, Math.max(3, w * k), 5, 2);
    }
  }

  // Tiere der Schlange auf dem Brett (nach dem Zeichnen aller Tiere): springen auf, Mitfahrer hinten, die anderen unsichtbar
  dress() {
    const s = this.s, g = s.girl, CS = this.CS, dep = s.depthOf(g), right = g.back ? g.mirror : !g.mirror, sg = g.mirror ? -1 : 1;
    const gy = g.y - (this.h ?? s.elev(g.x, g.y)), seatX = g.x + (g.back ? 17 : -17) * sg * CS, seatY = gy + (g.back ? 9 : -7) * CS;
    for (const c of this.crew) {
      const { a } = c, im = a.img, k = Math.max(0, Math.min(1, c.t / HOP)), small = a.S.size < BIG, base = im.scaleX;
      if (a.riding) { im.setAlpha(c.out ? k : 1 - k); continue; }
      const K = Math.min(1, SEAT_K / a.S.size), sc = (q) => { im.setScale(base * q); c.base = base; };
      if (c.out) {                                                 // ploppt hinter Ivy heraus
        im.y -= 26 * Math.sin(Math.PI * k); im.setAlpha(c.t <= 0 && !c.seat ? 0 : Math.min(1, c.seat ? 1 : k * 2.5));
        if (c.t <= 0 && c.seat) { im.setPosition(g.x, g.y - s.elev(g.x, g.y)); sc(K); }
      } else if (k < 1) {                                          // springt aufs Brett (große blenden dabei aus)
        const e = ease(k), bx = c.x, by = c.y - s.elev(c.x, c.y);
        im.setPosition(bx + (seatX - bx) * e, by + (seatY - by) * e - 34 * Math.sin(Math.PI * k)).setAlpha(small ? 1 : 1 - k); sc(1 + (K - 1) * e);
      } else if (c.seat) {
        s.show(im, a.key, +im.frame.name || 0, right);
        sc(K); s.at(im, seatX, seatY - Math.min(16, a.lift || 0)); im.setDepth(dep + (g.back ? 0.03 : -0.02));
      } else im.setAlpha(0);
    }
  }
  // Größe wieder zurück, bevor die Tiere das nächste Mal gezeichnet werden
  undress() { for (const c of this.crew) if (c.base) { c.a.img.setScale(c.base); c.base = 0; } }
  destroy() { if (this.hum) this.hum(); this.img.destroy(); this.fx.destroy(); this.wind.destroy(); }
}
