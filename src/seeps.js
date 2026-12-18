// Sickerlöcher (Australien, plan.md 6f, Fang des Riesenkängurus): Mit der Handschaufel in der Hand gräbt Ivy per
// Aktionstaste ein Loch (wie bei den Erdhügeln, keine Geschicklichkeit), dann sickert langsam Wasser hinein. Volle Löcher
// sind Tränken: das Känguru riecht das Wasser und kommt trinken (später; Dingos riechen es auch).
// Graben geht überall in der Nähe des Wasserlochs (spots.dig.tiles der Karte: 2–8 Kacheln vom Ufer), nicht direkt neben
// einem anderen Loch. Wo genau, ist das Rätsel: weg vom Gedränge, von Raubtieren und Dingos.
// Gezeichnet mit Flächen wie die Erdhügel (keine Bildbögen).

export const SEEP_DIG_T = 2.4;           // Sekunden graben (etwas länger als ein Erdhügel: es geht tief)
const FILL_T = 3.5;                      // so lange sickert das Wasser nach dem Graben
const GAP = 70;                          // Abstand zwischen zwei Löchern
const K = 1.6;                           // gezeichnet so viel größer (die Tränke soll man von weitem sehen)

const COL = { wet: 0x8A4E34, rim: 0x9C6444, hole: 0x4A2A1C, water: 0x4E8C88, waterL: 0x7FB8B0, glint: 0xE6F4F0,
  soil: 0xC2906A, soilD: 0x9C7A5A, pebble: 0xF2E0C2 };

export class Seeps {
  constructor(scene, tiles) {
    this.s = scene;
    this.zone = new Set(tiles || []);
    this.holes = [];                     // { x, y, e, g, fill 0..1, t }
    this.puffs = [];
    this.dust = scene.add.graphics().setDepth(9.04e4);
  }

  // Kachel unter einem Punkt in der Grabzone?
  inZone(x, y) { const a = (y - 16) / 16, b = x / 32; return this.zone.has(Math.round((a + b) / 2) * 1000 + Math.round((a - b) / 2)); }
  // hier graben? 'ok', 'far' (zu weit vom Wasser) oder 'hole' (zu nah an einem anderen Loch)
  where(p) {
    if (!this.inZone(p.x, p.y)) return 'far';
    if (this.holes.some((h) => Math.hypot(h.x - p.x, h.y - p.y) < GAP)) return 'hole';
    return 'ok';
  }

  // Graben läuft: rote Erde und Kiesel fliegen
  digging(p, dt) {
    if (Math.random() < dt * 10) {
      const side = Math.random() < 0.5 ? -1 : 1, e = this.s.elev(p.x, p.y);
      this.puffs.push({ x: p.x + side * 4, y: p.y - e - 4, vx: side * (20 + Math.random() * 30), vy: -50 - Math.random() * 40,
        r: 1.6 + Math.random() * 1.8, t: 0, life: 0.6, col: Math.random() < 0.3 ? COL.pebble : COL.soilD });
    }
  }
  // fertig gegraben: Loch entsteht, das Wasser beginnt zu sickern
  open(p) {
    const e = this.s.elev(p.x, p.y);
    const h = { x: p.x, y: p.y, e, g: this.s.add.graphics().setDepth(this.s.depthOf(p) - 6), fill: 0, t: 0, flip: Math.random() < 0.5 };
    this.holes.push(h);
    for (let i = 0; i < 8; i++) {
      const w = Math.PI * 2 * i / 8;
      this.puffs.push({ x: p.x, y: p.y - e - 2, vx: Math.cos(w) * 30, vy: Math.sin(w) * 12 - 20, r: 2.4, t: 0, life: 0.5, col: COL.soil });
    }
    this.drawHole(h);
    return h;
  }
  // volle Löcher (Tränken)
  full() { return this.holes.filter((h) => h.fill >= 1); }

  // gibt true zurück, wenn in diesem Schritt ein Loch voll geworden ist
  update(dt) {
    let filled = false;
    for (const h of this.holes) {
      h.t += dt;
      if (h.fill < 1) {
        const was = h.fill;
        h.fill = Math.min(1, Math.max(0, (h.t - 0.6) / FILL_T));
        if (h.fill !== was) this.drawHole(h);
        if (h.fill >= 1 && was < 1) filled = true;
      } else if (Math.floor(h.t * 6) !== Math.floor((h.t - dt) * 6)) this.drawHole(h);   // leises Glitzern auf dem Wasser
    }
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    const d = this.dust;
    d.clear();
    for (const p of this.puffs) { d.fillStyle(p.col, 1 - p.t / p.life); d.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    return filled;
  }

  drawHole(h) {
    const g = h.g, m = h.flip ? -1 : 1, q = (x, y) => ({ x: x * m, y });
    g.setPosition(h.x, h.y - h.e).setScale(K);
    g.clear();
    // nasser Fleck rundherum (wächst mit dem Wasser)
    g.fillStyle(COL.wet, 0.35 + 0.35 * h.fill);
    g.fillEllipse(0, 1, 30 + 8 * h.fill, 13 + 3 * h.fill);
    // Rand und Loch, kantig
    g.fillStyle(COL.rim, 1);
    g.fillPoints([q(-13, 0), q(-5, -6), q(8, -5), q(14, 1), q(5, 6), q(-8, 5)], true);
    g.fillStyle(COL.hole, 1);
    g.fillPoints([q(-9, 0), q(-3, -4), q(6, -3), q(10, 1), q(3, 4), q(-5, 3.5)], true);
    // Wasser steigt von unten (kleiner werdender Rand)
    if (h.fill > 0) {
      const k = 0.45 + 0.55 * h.fill;
      g.fillStyle(COL.water, 0.6 + 0.4 * h.fill);
      g.fillPoints([q(-9 * k, 0.5), q(-3 * k, -3.5 * k + 0.5), q(6 * k, -2.5 * k + 0.5), q(10 * k, 1), q(3 * k, 3.5 * k + 0.5), q(-5 * k, 3 * k + 0.5)], true);
      g.fillStyle(COL.waterL, 0.7 * h.fill);
      g.fillPoints([q(-6 * k, -0.5), q(-2 * k, -2.6 * k), q(3 * k, -2 * k), q(-1 * k, -0.2)], true);
      if (h.fill >= 1 && Math.sin(h.t * 2.1 + h.x) > 0.6) { g.fillStyle(COL.glint, 0.9); g.fillRect(m * 3, -1.5, 2.4, 1.2); }
    }
    // Aushub daneben (Haufen roter Erde mit Kieseln)
    g.fillStyle(COL.soil, 1);
    g.fillPoints([q(12, 5), q(16, -1), q(22, -2), q(27, 3), q(22, 7)], true);
    g.fillStyle(COL.soilD, 1);
    g.fillPoints([q(22, -2), q(27, 3), q(22, 7), q(21, 2)], true);
    g.fillStyle(COL.pebble, 1);
    g.fillRect(m * 17 - 1, 1, 2.2, 1.6);
    g.fillRect(m * 23 - 1, 4, 1.8, 1.4);
  }

  destroy() {
    for (const h of this.holes) h.g.destroy();
    this.dust.destroy();
  }
}
