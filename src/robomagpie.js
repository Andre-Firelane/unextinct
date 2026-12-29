// Robo-Elster, Begleiter für den Futter-Stil (plan.md 4.9, Entwurf B1, Bilder stil-tests/robo-magpie.cjs). Q baut sie in der
// Werkstatt, gewählt wird sie vor dem Aufbruch. Gleiche Schnittstelle wie der Papagei (src/robo.js).
// - Sitzt auf Ivys Schulter. Kein eigener Vorrat, sondern Cooldown (Andre, 28. Dezember 2026).
// - F halten zielt (Laufrichtungen oder Joystick schieben die Kreise; am Knopf wegziehen zielt direkt), loslassen schickt sie
//   los wie einen kleinen Bomber: Sie holt hinter Ivy Schwung, zieht über das Ziel, wirft kurz nacheinander 2 Portionen ab,
//   zieht hoch und fliegt im Bogen zurück. Viel weiter als Ivys Wurf, auch auf Plateaus und ans andere Ufer, und ohne Plopp:
//   kein Tier wird davon misstrauisch oder erschrickt. Kurz über dem Boden geht an jeder Portion ein Mini-Fallschirm auf.
import { bonus } from './supply.js';
import { foodKey } from './food.js';
import { chuteFx } from './sound.js';
import { stickDir } from './ui/touch.js';

const SCALE = 0.82, CHARGE_T = 45;               // Cooldown in Sekunden (geschätzt)
const RANGE = 420, AIM_V = 520, AIM_DRAG = 80;   // Reichweite (Kachel-Abstand; Ivys Wurf 160), Zielkreis-Tempo, Ziehweg für die volle Weite
const HIGH = 105, FLY_V = 430;                    // Flughöhe über dem Boden, Tempo (Kachel-Abstand je Sekunde)
const GAP = 55;                                   // so weit liegen die 2 Portionen vor und hinter der Zielmitte
const FALL_T = 0.42, LEAD = 100;                  // so lange fällt eine Portion frei, so weit vor ihrem Platz lässt sie los (sie fliegt mit Schwung weiter)
const CHUTE_H = 50, CHUTE_T = 1.1, DROP_T = 0.7;  // Fallschirm: geht so hoch über dem Boden auf, so lange schwebt sie, so lange sinkt er danach zusammen
// Boost aus der Versorgungskapsel: Anteil der Papagei-Ladezeit (30 s)
export const magpieCharge = (v) => Math.round(CHARGE_T * v.charge / 30);
const chargeT = () => { const v = bonus('robo'); return v ? magpieCharge(v) : CHARGE_T; };
const smooth = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);   // Kurve durch die Wegpunkte

export class Magpie {
  constructor(scene, CS, FPS) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    this.kind = 'magpie'; this.unlocked = true; this.always = false; this.goal = null;
    this.state = 'perch';            // perch | out (Anflug und Abwurf) | back (nie 'sit', das ist der Papagei)
    this.img = scene.sprite('magpie-idle', 0, 0, 0).setScale(CS * SCALE / scene.RES);
    this.food = [0, 1].map(() => scene.sprite(this.foodKey, 0, 0, 0).setScale(CS / scene.RES).setVisible(false));   // in den Krallen
    this.aimG = scene.add.graphics().setDepth(8.7e4);   // über den Plateaus, sonst wären die Kreise dort verdeckt
    this.charge = 1; this.aim = null; this.run = null; this.falling = []; this.chutes = []; this.tilt = 0;
    this.pos = { x: 0, y: 0, h: 0 }; this.frame = 0; this.mirror = false; this.away = false;
  }
  get foodKey() { return foodKey(this.s.cfg); }
  caught() {}
  targets() { return []; }

  // F oder Knopf gedrückt: zielen
  use() {
    const s = this.s, g = s.girl, lab = s.lab;
    if (this.charge < 1 || this.state !== 'perch' || this.aim || s.seq || (lab && lab.aim)) return false;
    const sx = g.back ? (g.mirror ? 1 : -1) : (g.mirror ? -1 : 1);
    s.companion.holdLost = false;
    this.aim = { x: g.x + sx * 150, y: g.y + (g.back ? -75 : 75) };
    return true;
  }
  ok(p) { const s = this.s; return s.onLand(p.x, p.y) || !!(s.lab && s.lab.duckWater && s.lab.duckWater(p)); }
  aiming(dt) {
    const s = this.s, g = s.girl, k = s.keys, a = this.aim, hold = s.companion.hold;
    if (s.companion.holdLost || s.phase !== 'play' || s.seq) { s.companion.holdLost = false; this.aim = null; return; }
    if (k.F.isDown || hold) {
      const dx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0), dy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      const l = Math.hypot(dx, dy) || 1, st = dx || dy ? null : stickDir();
      if (hold && hold.dragged) { a.x = g.x + hold.dx / AIM_DRAG * RANGE; a.y = g.y + hold.dy / AIM_DRAG * RANGE / 2; }
      else { a.x += (st ? st.x : dx / l) * AIM_V * dt; a.y += (st ? st.y : dy / l) * AIM_V * 0.5 * dt; }
      const vx = a.x - g.x, vy = (a.y - g.y) * 2, vl = Math.hypot(vx, vy);
      if (vl > RANGE) { a.x = g.x + vx / vl * RANGE; a.y = g.y + vy / vl * RANGE / 2; }
      g.back = a.y < g.y - 8; g.mirror = g.back ? a.x > g.x : a.x < g.x;   // Ivy schaut zum Ziel
      return;
    }
    this.aim = null;
    if (!this.ok(a)) { s.companion.nope(); return; }
    this.start(a);
  }

  // die 2 Plätze: hintereinander in Flugrichtung; liegt einer im Wasser, rückt er zur Mitte
  spots(a) {
    const g = this.s.girl, vx = a.x - g.x, vy = (a.y - g.y) * 2, l = Math.hypot(vx, vy);
    const u = l > 1 ? { x: vx / l, y: vy / l / 2 } : { x: g.mirror === !!g.back ? 0.8 : -0.8, y: 0.3 };
    const at = (d) => ({ x: a.x + u.x * d, y: a.y + u.y * d });
    const pick = (sg) => { for (const d of [GAP, GAP * 0.7, GAP * 0.4]) { const p = at(sg * d); if (this.ok(p)) return p; } return at(0); };
    return { u, list: [pick(-1), pick(1)] };
  }
  // Flugweg: Schwung holen hinter Ivy, gerade über das Ziel, hochziehen und wenden; zurück geht es dann zur Schulter
  start(a) {
    const s = this.s, g = s.girl, { u, list } = this.spots(a), side = u.x > 0 ? -1 : 1;
    const n = { x: -u.y * 2 * side, y: u.x / 2 * side };   // quer zur Flugrichtung
    const low = s.elev(a.x, a.y) + HIGH, at = (o, d, q, h) => ({ x: o.x + u.x * d + n.x * q, y: o.y + u.y * d + n.y * q, h });
    const P = this.shoulder(), top = Math.max(low, P.h + 40);
    const way = [P, at(g, -70, 55, P.h + 45), at(g, -135, 20, top + 15), at(g, -90, -8, top + 22), at(g, 0, 0, top + 10),
      at(a, -GAP - LEAD, 0, low), at(a, GAP, 0, low), at(a, GAP + 110, 12, low + 35), at(a, GAP + 130, 75, low + 55), at(a, GAP + 40, 120, low + 45)];
    const pts = [];
    for (let i = 0; i < way.length - 1; i++) {
      const [p0, p1, p2, p3] = [way[Math.max(0, i - 1)], way[i], way[i + 1], way[Math.min(way.length - 1, i + 2)]];
      for (let k = 0; k < 12; k++) pts.push({ x: smooth(p0.x, p1.x, p2.x, p3.x, k / 12), y: smooth(p0.y, p1.y, p2.y, p3.y, k / 12), h: smooth(p0.h, p1.h, p2.h, p3.h, k / 12), leg: i });
    }
    pts.push({ ...way[way.length - 1], leg: way.length - 1 });
    // Länge des Wegs und die Stellen zum Loslassen (LEAD vor dem Platz, im geraden Stück)
    pts[0].d = 0;
    for (let i = 1; i < pts.length; i++) pts[i].d = pts[i - 1].d + Math.hypot(pts[i].x - pts[i - 1].x, (pts[i].y - pts[i - 1].y) * 2);
    const from = pts.find((p) => p.leg === 5).d;
    this.run = { a, pts, d: 0, i: 0, drops: list.map((to, k) => ({ to, d: from + k * GAP * 2 })) };
    this.charge = 0; this.state = 'out'; this.goal = 'round'; this.frame = 0;
  }

  shoulder() {
    const g = this.s.girl, m = this.s.S[`girl-${g.anim}`], i = ((Math.floor(g.frame) % m.N) + m.N) % m.N;
    const p = (m.shoulders && m.shoulders[i]) || [-12, -64];
    return { x: g.x + (g.mirror ? -p[0] : p[0]) * this.CS, y: g.y, h: -p[1] * this.CS + this.s.elev(g.x, g.y) };
  }
  update(dt) {
    const s = this.s, P = this.pos;
    if (this.aim) this.aiming(dt);
    this.frame += dt * this.FPS;
    if (this.state === 'perch' && this.charge < 1) this.charge = Math.min(1, this.charge + dt / chargeT());
    const x0 = P.x, y0 = P.y, h0 = P.h;
    if (this.state === 'out') {
      const R = this.run;
      R.d += FLY_V * Math.min(1, 0.45 + R.d / 200) * dt;   // stößt sich ab und wird schneller
      while (R.i < R.pts.length - 2 && R.pts[R.i + 1].d < R.d) R.i++;
      const p = R.pts[R.i], q = R.pts[R.i + 1], k = Math.min(1, (R.d - p.d) / (q.d - p.d || 1));
      P.x = p.x + (q.x - p.x) * k; P.y = p.y + (q.y - p.y) * k; P.h = p.h + (q.h - p.h) * k;
      while (R.drops.length && R.d >= R.drops[0].d) this.release(R.drops.shift().to);
      if (R.d >= R.pts[R.pts.length - 1].d || s.phase !== 'play') { this.run = null; this.state = 'back'; }
    } else if (this.state === 'back') {
      const T = this.shoulder(), d = Math.hypot(T.x - P.x, (T.y - P.y) * 2), st = Math.min(1, FLY_V * dt / (d || 1));
      P.x += (T.x - P.x) * st; P.y += (T.y - P.y) * st;
      const want = T.h + Math.min(HIGH - 20, d * 0.5);     // landet auf der Schulter
      P.h += Math.max(-240 * dt, Math.min(240 * dt, want - P.h));
      if ((d < 3 && Math.abs(want - P.h) < 6) || s.phase !== 'play') { this.state = 'perch'; this.goal = null; this.frame = 0; }
    }
    if (this.state !== 'perch' && dt > 0) {
      const vx = P.x - x0, vy = P.y - y0, up = P.h - h0;
      if (Math.abs(vx) > 0.3) this.mirror = vx > 0;
      this.away = vy < -0.4 * Math.abs(vx);
      const want = Math.max(-0.3, Math.min(0.3, up / (Math.hypot(vx, vy) + 0.5) * 0.5));   // Nase hoch beim Steigen
      this.tilt += (want - this.tilt) * Math.min(1, dt * 8);
    }
    if (this.state === 'perch') { const sh = this.shoulder(), g = s.girl; P.x = sh.x; P.y = sh.y; P.h = sh.h; this.mirror = !g.mirror; }
    for (const f of this.falling) {
      f.t += dt;
      if (f.t >= FALL_T && !f.chute) { f.chute = s.sprite('magpie-chuteOpen', 0, f.x, f.y).setScale(this.CS / s.RES); chuteFx(); }
      if (f.t >= FALL_T + CHUTE_T) this.land(f);
    }
    this.falling = this.falling.filter((f) => f.t < FALL_T + CHUTE_T);
    for (const c of this.chutes) { c.t += dt / DROP_T; if (c.t >= 1) c.img.destroy(); }
    this.chutes = this.chutes.filter((c) => c.t < 1);
  }
  // lässt eine Portion los: Sie fällt mit Schwung nach vorn auf ihren Platz
  release(to) {
    const s = this.s, P = this.pos;
    this.falling.push({ to, x: P.x, y: P.y, h: P.h, t: 0, img: s.sprite(this.foodKey, 0, P.x, P.y - P.h).setScale(this.CS / s.RES) });
  }
  // liegt wie hingelegtes Futter da (mag: zählt nicht zu Ivys Höchstzahl, sonst verschwände dafür eine ihrer Früchte)
  land(f) {
    const s = this.s, on = s.lab && s.lab.on;
    const fruit = { x: f.to.x, y: f.to.y, img: f.img.setRotation(0), born: s.time_, eater: null, bites: 0, mag: true };
    s.fruits.push(fruit);
    if (on) s.lab.landQuiet(fruit);
    s.bookTried('food');
    this.chutes.push({ x: fruit.x, y: fruit.y, t: 0, img: f.chute.setRotation(0) });
  }

  draw(offY) {
    this.offY = offY;
    const s = this.s, g = s.girl, P = this.pos, perch = this.state === 'perch';
    s.show(this.img, `magpie-${perch ? (g.anim.endsWith('Back') ? 'idleBack' : 'idle') : this.away ? 'flyBack' : 'fly'}`, this.frame, this.mirror);
    const y = perch ? this.shoulderY() : P.y - P.h;
    s.at(this.img, P.x, y);
    this.img.setRotation(perch || this.away ? 0 : this.mirror ? -this.tilt : this.tilt);
    this.img.setDepth(perch ? s.depthOf(g) + 0.02 : 8.9e4);
    const cargo = this.run ? this.run.drops.length : 0;
    this.food.forEach((img, i) => img.setVisible(i < cargo).setPosition(P.x + (cargo > 1 ? (i ? 5 : -5) * this.CS : 0), y + 9 * this.CS).setDepth(8.9e4 - 1));
    for (const f of this.falling) {
      // erst freier Fall mit Schwung nach vorn, dann bremst der Schirm: Futter pendelt darunter und setzt sanft auf
      const e = s.elev(f.to.x, f.to.y), a = Math.min(1, f.t / FALL_T), b = Math.max(0, Math.min(1, (f.t - FALL_T) / CHUTE_T));
      const k = 0.8 * a + 0.2 * (1 - (1 - b) ** 2), h = b > 0 ? CHUTE_H * (1 - b) ** 1.3 : CHUTE_H + (f.h - e - CHUTE_H) * (1 - a * a);
      const x = f.x + (f.to.x - f.x) * k, y = f.y + (f.to.y - f.y) * k - e - h;
      const sw = b > 0 ? 0.32 * Math.sin(b * 9) * (1 - b) : 0, L = 30 * this.CS;   // Pendeln um die Schirmmitte
      const px = x - Math.sin(sw) * L, py = y - (1 - Math.cos(sw)) * L;
      f.img.setPosition(px, py).setRotation(sw).setDepth(8.8e4);
      if (f.chute) {
        const T = f.t - FALL_T, open = T < 0.25;
        s.show(f.chute, open ? 'magpie-chuteOpen' : 'magpie-chuteAir', open ? T / 0.25 * 11.9 : T * this.FPS, false);
        f.chute.setPosition(px, py).setRotation(sw).setDepth(8.8e4 - 1);
      }
    }
    for (const c of this.chutes) {   // zusammengesunkener Schirm hinter der Frucht, verblasst am Ende
      const e = s.elev(c.x, c.y);
      s.show(c.img, 'magpie-chuteDrop', Math.min(15, c.t * 20), false);
      c.img.setPosition(c.x, c.y - e).setAlpha(Math.min(1, (1 - c.t) * 3)).setDepth((e > 0 ? c.y + 33 * e / s.E : c.y - 1) - 0.1);
    }
    // Ziel: gestrichelte Flugbahn, 2 Kreise am Boden (wo die Portionen landen), beim Flug ihr Schatten
    const G = this.aimG.clear(), a = this.aim;
    const ring = (p, c, al, w) => G.lineStyle(w, c, al).strokeEllipse(p.x, p.y - s.elev(p.x, p.y), 36 * this.CS, 18 * this.CS);
    if (a) {
      const col = this.ok(a) ? 0x2C3A44 : 0xC0504D, ey = a.y - s.elev(a.x, a.y), y0 = this.shoulderY();
      for (let i = 1; i < 18; i++) { const k = i / 18; G.fillStyle(col, 0.75).fillCircle(g.x + (a.x - g.x) * k, y0 + (ey - y0) * k - Math.sin(k * Math.PI) * 70, 2.2); }
      for (const p of this.spots(a).list) ring(p, col, 0.9, 2.5);
    } else if (this.run) for (const q of this.run.drops) ring(q.to, 0x2C3A44, 0.5, 2);
    if (!perch) G.fillStyle(0x2C3A44, 0.16).fillEllipse(P.x, P.y - s.elev(P.x, P.y), 30, 11);
  }
  // Höhe der Schulter im Bild (mit Plattform und Plateau, wie Ivy selbst gezeichnet wird)
  shoulderY() {
    const g = this.s.girl, m = this.s.S[`girl-${g.anim}`], i = ((Math.floor(g.frame) % m.N) + m.N) % m.N, p = (m.shoulders && m.shoulders[i]) || [-12, -64];
    return g.y + p[1] * this.CS + (this.offY || 0);
  }
  destroy() { this.img.destroy(); for (const f of this.food) f.destroy(); this.aimG.destroy(); for (const f of this.falling) { f.img.destroy(); if (f.chute) f.chute.destroy(); } for (const c of this.chutes) c.img.destroy(); }
}
