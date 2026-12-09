// Fundstellen (plan.md 7.2 und 3b.1): kleine Erdhügel auf der Lichtung, ab und zu glitzert es darin. Ivy gräbt mit der
// Aktionstaste (Kontext-Aktion wie der Rekorder, keine Geschicklichkeit, etwa 2 Sekunden). Erst dann sieht man den Fund.
// Heute gibt es nur Bernstein (gespeicherte Zeit): klein, groß oder selten mit Insekt. Er fliegt als Funke in den Tank.
// Später kommen Baumaterial, Samen und Fundstücke dazu (Seltenheitstabelle wie beim Angeln).
// Gezeichnet mit Flächen, kantig wie der Rest (keine Bildbögen nötig).

export const NEAR = 34;                  // so nah, und man kann graben
export const DIG_T = 1.9;                // Sekunden graben
const SPOT_K = 1.3;                      // Hügel und Loch so viel größer gezeichnet

// Was im Hügel steckt: Gewicht, Energie (Schätzwerte)
export const AMBER = [
  { kind: 'amber', w: 70, n: 1 },
  { kind: 'amberBig', w: 25, n: 2 },
  { kind: 'amberInsect', w: 5, n: 4 },
];
// mods (Crew-Boni): bigAmber = Prozentpunkte mehr für großen Bernstein (Dodo), insectMul = Insekt n-mal so oft (Glückspilz)
export function rollAmber(mods = {}) {
  const w = AMBER.map((a) => (a.kind === 'amberBig' ? a.w + (mods.bigAmber || 0) : a.kind === 'amberInsect' ? a.w * (mods.insectMul || 1) : a.w));
  let r = Math.random() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < AMBER.length; i++) if ((r -= w[i]) < 0) return AMBER[i];
  return AMBER[0];
}

const COL = { soil: 0xB98A57, soilDark: 0x94683D, hole: 0x5E4128, holeRim: 0x7A5634, pebble: 0x9AAAB4, pebbleDark: 0x7E8B95,
  glint: 0xFFF7EA, gold: 0xE8B84E, amber: 0xE8B84E, amberDark: 0xC89436, amberLight: 0xF7E2A6, bug: 0x2C3A44 };

export class Finds {
  // spots: [{ x, y }]
  constructor(scene, spots) {
    this.s = scene;
    this.list = spots.map((p) => {
      const e = scene.elev(p.x, p.y);
      const g = scene.add.graphics().setDepth(scene.depthOf(p) - 6);
      return { x: p.x, y: p.y, e, g, state: 'full', glintT: 1 + Math.random() * 3, glint: 0, reveal: null, t: 0 };
    });
    this.dust = scene.add.graphics().setDepth(9.04e4);
    this.puffs = [];
    this.gems = [];                      // aufsteigende Funde
    this.gemG = scene.add.graphics().setDepth(9.06e4);
    for (const f of this.list) this.drawSpot(f);
  }

  // Versteckte Stelle des Robo-Hunds (src/robodog.js): unsichtbar, kein Glitzern, Ivy gräbt dort nicht selbst. Die
  // Spürnase deckt sie auf (Pfotenspuren), dann buddelt der Hund dort.
  addHidden(p) {
    const e = this.s.elev(p.x, p.y);
    const f = { x: p.x, y: p.y, e, g: this.s.add.graphics().setDepth(this.s.depthOf(p) - 6), state: 'full', hidden: true, shown: false, glintT: 99, glint: 0, t: 0 };
    this.list.push(f);
    this.drawSpot(f);
    return f;
  }
  reveal(f) { f.shown = true; this.drawSpot(f); }
  // Spürnase: alle sichtbaren Hügel glitzern gleich auf
  flash() { for (const f of this.list) if (f.state === 'full' && !f.hidden) { f.glint = 0.0001; f.glintT = 2.5 + Math.random() * 2.5; } }
  // Der Hund hat ausgebuddelt: immer kleiner Bernstein (plan.md 4.9, Balance)
  openSmall(f) {
    f.state = 'dug';
    this.drawSpot(f);
    this.gems.push({ x: f.x, y: f.y - f.e, a: AMBER[0], t: 0 });
    for (let i = 0; i < 8; i++) {
      const w = Math.PI * 2 * i / 8;
      this.puffs.push({ x: f.x, y: f.y - f.e - 2, vx: Math.cos(w) * 30, vy: Math.sin(w) * 12 - 20, r: 2.4, t: 0, life: 0.5, col: COL.soil });
    }
  }

  // nächster ungegrabener Hügel in Reichweite
  near(g) {
    let best = null, bd = NEAR;
    for (const f of this.list) {
      if (f.state !== 'full' || f.hidden) continue;
      const d = Math.hypot(g.x - f.x, (g.y - f.y) * 1.6);
      if (d < bd) { bd = d; best = f; }
    }
    return best;
  }
  // irgendein Hügel in der Nähe (für die erste Erklärung)
  closeTo(g, r) { return this.list.some((f) => f.state === 'full' && !f.hidden && Math.hypot(g.x - f.x, g.y - f.y) < r); }

  // Graben läuft: Erdbrocken fliegen
  digging(f, dt) {
    f.t += dt;
    if (Math.random() < dt * 9) {
      const side = Math.random() < 0.5 ? -1 : 1;
      this.puffs.push({ x: f.x + side * 4, y: f.y - f.e - 4, vx: side * (20 + Math.random() * 30), vy: -50 - Math.random() * 40,
        r: 1.6 + Math.random() * 1.8, t: 0, life: 0.6, col: Math.random() < 0.3 ? COL.pebble : COL.soilDark });
    }
  }
  // fertig gegraben: Loch, der Fund steigt auf. Gibt den Fund zurück.
  open(f, mods) {
    f.state = 'dug';
    this.drawSpot(f);
    const a = rollAmber(mods);
    this.gems.push({ x: f.x, y: f.y - f.e, a, t: 0 });
    for (let i = 0; i < 8; i++) {
      const w = Math.PI * 2 * i / 8;
      this.puffs.push({ x: f.x, y: f.y - f.e - 2, vx: Math.cos(w) * 30, vy: Math.sin(w) * 12 - 20, r: 2.4, t: 0, life: 0.5, col: COL.soil });
    }
    return a;
  }

  update(dt) {
    for (const f of this.list) {
      if (f.state !== 'full') continue;
      if (f.hidden) { f.glint = 0; continue; }
      f.glintT -= dt;
      if (f.glintT <= 0) { f.glint = 0.0001; f.glintT = 2.5 + Math.random() * 2.5; }
      if (f.glint > 0) { f.glint += dt / 0.7; if (f.glint >= 1) f.glint = 0; }
    }
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    for (const m of this.gems) m.t += dt;
    this.gems = this.gems.filter((m) => m.t < 1.6);
  }

  draw() {
    const d = this.dust;
    d.clear();
    for (const p of this.puffs) { d.fillStyle(p.col, 1 - p.t / p.life); d.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    // Glitzern über den Hügeln (eigener Pinsel über dem Hügel, damit der Hügel selbst nicht neu gezeichnet werden muss)
    for (const f of this.list) {
      if (f.state !== 'full' || !(f.glint > 0)) continue;
      const k = Math.sin(Math.PI * f.glint), x = f.x + 4, y = f.y - f.e - 10;
      star(d, x, y, 7 * k, COL.glint, 0.95 * k);
      star(d, x, y, 3.2 * k, COL.gold, k);
    }
    const g = this.gemG;
    g.clear();
    for (const m of this.gems) {
      const up = Math.min(1, m.t / 0.45), rise = 30 * (1 - (1 - up) ** 3), fade = m.t > 1.2 ? 1 - (m.t - 1.2) / 0.4 : 1;
      const big = m.a.kind === 'amber' ? 1 : 1.35;
      gem(g, m.x, m.y - 8 - rise, 7 * big, fade, m.a.kind === 'amberInsect');
      if (m.t < 0.6) star(g, m.x + 8 * big, m.y - 14 - rise, 6 * Math.sin(Math.PI * m.t / 0.6), COL.glint, fade);
    }
  }

  drawSpot(f) {
    // lokal um (0, 0) gezeichnet und etwas größer (der Hügel ist der einzige Hinweis)
    const g = f.g, x = 0, y = 0;
    g.setPosition(f.x, f.y - f.e).setScale(SPOT_K);
    g.clear();
    if (f.hidden && f.state === 'full') {
      // versteckt: nichts; aufgedeckt: zwei Pfotenspuren (Ballen und vier Zehen), wo er buddeln will
      if (!f.shown) return;
      for (const [px, py] of [[-6, 1], [5, -3]]) {
        g.fillStyle(COL.holeRim, 0.85);
        g.fillEllipse(px, py + 1, 5, 3.6);
        for (const [tx, ty] of [[-2.6, -2.2], [-0.9, -3.2], [0.9, -3.2], [2.6, -2.2]]) g.fillEllipse(px + tx, py + ty, 1.6, 1.3);
      }
      return;
    }
    if (f.state === 'full') {
      // Erdhügel: helle Oberseite, dunkle rechte Seite, ein paar Kiesel
      g.fillStyle(COL.soil, 1);
      g.fillPoints([p(x - 17, y + 1), p(x - 11, y - 6), p(x - 2, y - 9), p(x + 8, y - 7), p(x + 4, y + 4), p(x - 12, y + 4)], true);
      g.fillStyle(COL.soilDark, 1);
      g.fillPoints([p(x + 8, y - 7), p(x + 16, y - 1), p(x + 13, y + 4), p(x + 4, y + 4)], true);
      g.fillStyle(COL.pebble, 1);
      g.fillPoints([p(x - 8, y - 3), p(x - 5, y - 5), p(x - 3, y - 3), p(x - 6, y - 1)], true);
      g.fillStyle(COL.pebbleDark, 1);
      g.fillPoints([p(x + 9, y + 2), p(x + 12, y + 0), p(x + 14, y + 3)], true);
    } else {
      // gegraben: Loch mit Erdrand, daneben der Aushub
      g.fillStyle(COL.holeRim, 1);
      g.fillPoints([p(x - 12, y), p(x - 4, y - 5), p(x + 8, y - 4), p(x + 13, y + 1), p(x + 4, y + 5), p(x - 8, y + 4)], true);
      g.fillStyle(COL.hole, 1);
      g.fillPoints([p(x - 8, y), p(x - 3, y - 3), p(x + 6, y - 2), p(x + 9, y + 1), p(x + 3, y + 3), p(x - 5, y + 3)], true);
      g.fillStyle(COL.soil, 1);
      g.fillPoints([p(x + 12, y + 4), p(x + 17, y), p(x + 23, y + 2), p(x + 21, y + 6)], true);
    }
  }

  destroy() {
    for (const f of this.list) f.g.destroy();
    this.dust.destroy();
    this.gemG.destroy();
  }
}

const p = (x, y) => ({ x, y });
function star(g, x, y, r, col, a) {
  if (r <= 0.2) return;
  g.fillStyle(col, a);
  g.fillPoints([p(x, y - r), p(x + r * 0.28, y - r * 0.28), p(x + r, y), p(x + r * 0.28, y + r * 0.28),
    p(x, y + r), p(x - r * 0.28, y + r * 0.28), p(x - r, y), p(x - r * 0.28, y - r * 0.28)], true);
}
// Bernstein: sechseckiger Kristall wie das Tank-Symbol; mit Insekt ein dunkler Fleck darin
function gem(g, x, y, r, a, bug) {
  const h = r * 0.9;
  g.fillStyle(COL.amber, a);
  g.fillPoints([p(x, y - r), p(x + h, y - r / 2), p(x + h, y + r / 2), p(x, y + r), p(x - h, y + r / 2), p(x - h, y - r / 2)], true);
  g.fillStyle(COL.amberDark, a);
  g.fillPoints([p(x, y - r), p(x + h, y - r / 2), p(x + h, y + r / 2), p(x, y + r)], true);
  g.fillStyle(COL.amberLight, a);
  g.fillPoints([p(x - h * 0.55, y - r * 0.35), p(x, y - r * 0.65), p(x, y - r * 0.15)], true);
  if (bug) {
    g.fillStyle(COL.bug, a * 0.85);
    g.fillEllipse(x + 1, y + r * 0.15, r * 0.5, r * 0.32);
    g.fillRect(x - r * 0.35, y + r * 0.1, r * 0.3, 1);
    g.fillRect(x + r * 0.35, y + r * 0.1, r * 0.3, 1);
  }
}
