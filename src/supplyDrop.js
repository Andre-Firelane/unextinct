// Versorgungskapsel (Supply Drop, plan.md 4.6): Prof. EZ wirft sie von der Arche ab. Sie schwebt an einem kleinen
// Fallschirm herunter und zieht eine Rauchfahne hinter sich her. Gelandet, steigt aus ihrem Leuchtfeuer farbiger Rauch,
// damit man sie findet (dazu der Hinweis am Bildschirmrand). Dagegenlaufen öffnet sie: der Deckel springt auf, und die Wahl
// 1 aus 3 erscheint (src/ui/supplyPanel.js). Gezeichnet mit Flächen, kantig wie der Rest (keine Bildbögen nötig).

const FALL_H = 520;             // Starthöhe über dem Boden (Welt-Pixel)
const FALL_T = 5.2;             // so lange schwebt sie herunter
const CHUTE_H = 50;             // Schirm über der Kapsel
const CHUTE_RX = 30, CHUTE_RY = 17;
const W = 13, D = 6.5, H = 22;  // Kapsel: halbe Breite, Schräge, Höhe
const TOUCH = 34;               // so nah, und sie geht auf
const COL = { cream: 0xFBF3E4, side: 0xE3D6BC, teal: 0x3E9E9A, tealDark: 0x2E7C74, coral: 0xE9876D, coralDark: 0xC96B53,
  ink: 0x2C3A44, gold: 0xE8B84E, rope: 0x7E8B95, inside: 0x55606A };

export class SupplyDrop {
  constructor(scene) {
    this.s = scene;
    this.state = 'idle';        // idle → fall → landed → opening → empty
    this.t = 0;
    this.p = null;              // Landepunkt
    this.puffs = [];
    this.emit = 0;
    this.shadow = scene.add.graphics().setDepth(-8.9e4);
    this.g = scene.add.graphics();
    this.smoke = scene.add.graphics().setDepth(9.05e4);
  }

  get waiting() { return this.state === 'fall' || this.state === 'landed'; }

  start(p) {
    this.p = p; this.state = 'fall'; this.t = 0;
  }

  // Hinweis am Bildschirmrand (solange sie noch zu ist)
  target() {
    if (!this.waiting) return null;
    const e = this.s.elev(this.p.x, this.p.y);
    return { id: 'drop', x: this.p.x, y: this.p.y - e - 14, icon: 'drop', state: 'ready' };
  }

  // Helena läuft dagegen: true = jetzt öffnen
  touches(g) {
    return this.state === 'landed' && this.t > 0.6 && Math.hypot(g.x - this.p.x, (g.y - this.p.y) * 1.6) < TOUCH;
  }

  open(then) {
    this.state = 'opening'; this.t = 0; this.then = then;
  }

  update(dt) {
    if (this.state === 'idle') return;
    this.t += dt;
    if (this.state === 'fall' && this.t >= FALL_T) {
      this.state = 'landed'; this.t = 0;
      // Staub beim Aufsetzen
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * 2 * i / 9;
        this.puffs.push({ x: this.p.x + Math.cos(a) * 10, y: this.p.y - this.e() + Math.sin(a) * 5, vx: Math.cos(a) * 34, vy: Math.sin(a) * 14 - 4,
          r0: 4, r1: 9, t: 0, life: 0.9, col: 0xD9CBB0, al: 0.7 });
      }
    }
    if (this.state === 'opening' && this.t >= 0.55 && this.then) { const f = this.then; this.then = null; f(); }
    // Rauch: beim Fallen weiß hinter der Kapsel, gelandet Signalrauch aus dem Leuchtfeuer (bis sie offen ist)
    this.emit -= dt;
    if (this.emit <= 0) {
      const c = this.capsulePos();
      if (this.state === 'fall') {
        this.emit = 0.07;
        this.puffs.push({ x: c.x + (Math.random() - 0.5) * 6, y: c.y - H * 0.4, vx: (Math.random() - 0.5) * 8, vy: 6, r0: 3.5, r1: 11,
          t: 0, life: 1.7, col: 0xF4EFE6, al: 0.75 });
      } else if (this.state === 'landed') {
        this.emit = 0.16;
        this.puffs.push({ x: c.x + (Math.random() - 0.5) * 3, y: c.y - H - 6, vx: 7 + Math.random() * 5, vy: -26 - Math.random() * 8, r0: 3, r1: 10,
          t: 0, life: 2.8, col: Math.random() < 0.5 ? 0xF2A285 : 0xE9876D, al: 0.6 });
      }
    }
    for (const q of this.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 0.6; }
    this.puffs = this.puffs.filter((q) => q.t < q.life);
  }

  e() { return this.s.elev(this.p.x, this.p.y); }

  // Bodenpunkt der Kapsel im Bild (mit Höhe beim Fallen und leichtem Pendeln)
  capsulePos() {
    const e = this.e();
    if (this.state !== 'fall') return { x: this.p.x, y: this.p.y - e, h: 0 };
    const k = Math.min(1, this.t / FALL_T);
    const h = FALL_H * (1 - k) * (1 - 0.25 * k);           // zum Schluss etwas langsamer
    const sway = Math.sin(this.t * 1.7) * 9 * (1 - k * 0.7);
    return { x: this.p.x + sway, y: this.p.y - e - h, h };
  }

  draw() {
    const { g, shadow, smoke, s } = this;
    g.clear(); shadow.clear(); smoke.clear();
    if (this.state === 'idle') return;
    const c = this.capsulePos(), e = this.e();
    const gy = this.p.y - e;

    // Schatten am Boden: wächst und wird dunkler, je näher sie kommt
    const near = this.state === 'fall' ? Math.min(1, this.t / FALL_T) : 1;
    shadow.setDepth(e > 0 ? this.p.y + 33 * e / s.E - 2 : this.p.y - 30);   // wie die Früchte (auch auf dem Plateau sichtbar)
    shadow.fillStyle(0x1C2A30, 0.12 + 0.16 * near).fillEllipse(this.p.x, gy + 2, (16 + 14 * near) * 1.2, (8 + 7 * near) * 1.2);

    // Rauch (Sechsecke, kantig)
    for (const q of this.puffs) {
      const k = q.t / q.life, r = q.r0 + (q.r1 - q.r0) * Math.sqrt(k);
      const al = q.al * (1 - k) * Math.min(1, q.t * 10);
      smoke.fillStyle(q.col, al);
      const pts = [];
      for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + q.r0; pts.push({ x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r * 0.85 }); }
      smoke.fillPoints(pts, true);
    }

    // in der Luft vor allem, gelandet nach Bodenhöhe einsortiert
    g.setDepth(this.state === 'fall' && c.h > 30 ? 9.4e4 : s.depthOf(this.p));
    const x = c.x, by = c.y;

    // Fallschirm: beim Fallen über der Kapsel, nach der Landung sackt er zur Seite und verblasst
    let chute = null;
    if (this.state === 'fall') chute = { x: this.p.x + (x - this.p.x) * 0.4, y: by - H - CHUTE_H, ry: CHUTE_RY, al: 1, lines: true };
    else if (this.state !== 'idle') {
      const k = Math.min(1, (this.state === 'landed' ? this.t : 9) / 1.1);
      if (k < 1) chute = { x: x + 26 * k, y: by - H - CHUTE_H * (1 - k) - 4 * k, ry: CHUTE_RY * (1 - 0.8 * k), al: 1 - k * k, lines: k < 0.6 };
    }
    if (chute) {
      const top = chute.y, segs = 6;
      if (chute.lines) {
        g.lineStyle(1.2, COL.rope, chute.al);
        for (const f of [-1, -0.36, 0.36, 1]) g.lineBetween(chute.x + f * CHUTE_RX, top + 2, x + f * W * 0.8, by - H - 2);
      }
      for (let i = 0; i < segs; i++) {
        const a0 = Math.PI * (1 - i / segs), a1 = Math.PI * (1 - (i + 1) / segs);
        const P = (a) => ({ x: chute.x + Math.cos(a) * CHUTE_RX, y: top - Math.sin(a) * chute.ry });
        const B = (a) => ({ x: chute.x + Math.cos(a) * CHUTE_RX * 0.98, y: top + 3 });
        g.fillStyle(i % 2 ? COL.cream : COL.coral, chute.al).fillPoints([P(a0), P(a1), B(a1), B(a0)], true);
      }
      g.fillStyle(COL.coralDark, chute.al * 0.5).fillRect(chute.x - CHUTE_RX, top + 1, CHUTE_RX * 2, 2);
    }

    // Kapsel: kantiger Kasten schräg von oben (links hell, rechts im Schatten), türkiser Gürtel, Leuchtfeuer oben
    const L = { x: x - W, y: by - D * 0.4 }, F = { x, y: by + D * 0.6 }, R = { x: x + W, y: by - D * 0.4 }, Bk = { x, y: by - D * 1.4 };
    const up = (p, h) => ({ x: p.x, y: p.y - h });
    g.fillStyle(COL.cream).fillPoints([L, F, up(F, H), up(L, H)], true);
    g.fillStyle(COL.side).fillPoints([F, R, up(R, H), up(F, H)], true);
    g.fillStyle(COL.teal).fillPoints([up(L, 8), up(F, 8), up(F, 13), up(L, 13)], true);
    g.fillStyle(COL.tealDark).fillPoints([up(F, 8), up(R, 8), up(R, 13), up(F, 13)], true);
    g.fillStyle(COL.ink, 0.25).fillPoints([L, F, R, { x: R.x, y: R.y + 1.5 }, { x: F.x, y: F.y + 1.5 }, { x: L.x, y: L.y + 1.5 }], true);
    const open = this.state === 'opening' || this.state === 'empty';
    const lidK = this.state === 'opening' ? Math.min(1, this.t / 0.3) : open ? 1 : 0;
    if (open) g.fillStyle(COL.inside).fillPoints([up(L, H), up(F, H), up(R, H), up(Bk, H)], true);
    // Deckel: springt im Bogen ab und landet flach neben der Kapsel
    const arc = Math.sin(Math.PI * lidK) * 22, dx = lidK * 30, dy = lidK * (H + 5) - arc;
    const lid = [up(L, H), up(F, H), up(R, H), up(Bk, H)].map((p) => ({ x: p.x + dx, y: p.y + dy }));
    g.fillStyle(lidK > 0 ? COL.side : 0xFFF7EA).fillPoints(lid, true);
    g.lineStyle(1.2, COL.tealDark, 0.6).strokePoints(lid, true);
    // Leuchtfeuer: blinkt, solange sie zu ist
    if (!open) {
      const on = Math.floor(this.s.time_ * 2.5) % 2 === 0;
      const tx = x, ty = by - H - 1;
      g.fillStyle(COL.ink).fillRect(tx - 3, ty - 4, 6, 4);
      g.fillStyle(on ? COL.gold : COL.coralDark).fillCircle(tx, ty - 6, 3);
      if (on) g.fillStyle(COL.gold, 0.25).fillCircle(tx, ty - 6, 7);
    }
  }

  destroy() { this.g.destroy(); this.shadow.destroy(); this.smoke.destroy(); }
}
