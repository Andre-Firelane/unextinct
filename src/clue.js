// Hinweise auf den Endling (plan.md 4.8, Schritt 7): Auf manchen Lichtungen des Durchlaufs liegt ein Hinweis, immer in
// derselben Reihenfolge Feder, Fußabdruck, Eierschale (Bilder aus stil-tests/endling-hinweise.cjs). Die Lichtungskarte an der
// Reling zeigt ihn vorher. Suchen muss man ihn nicht: Beim Ankommen meldet ihn Prof. Noah, ein Pfeil am Rand zeigt hin, er
// liegt offen (ohne Robo-Hund gibt es keine vergrabenen). Ivy untersucht ihn mit E (Lupe), er fliegt in die Spur-Anzeige.

import { isWinter } from './collection.js';

// je Biom eine Spur: Inseln der Elefantenvogel, Eiszeit die Höhlenbärin (stil-tests/baer-hinweise.cjs)
export const CLUE_SETS = { islands: ['feather', 'footprint', 'shell'], iceage: ['claws', 'fur', 'painting'] };
export const CLUES = CLUE_SETS.islands;
export const cluesNow = (biome) => CLUE_SETS[(biome || (isWinter() ? 'iceage' : 'islands')) === 'iceage' ? 'iceage' : 'islands'];   // die Spur des gewählten Bioms (Lichtung: ihres Bioms)
export const CLUE_NEAR = 44;             // so nah, und man kann ihn untersuchen
export const LOOK_T = 1.8;               // Sekunden untersuchen
const TEAL = 0x3FC1B0, WHITE = 0xFFFFFF;

const p = (x, y) => ({ x, y });
function star(g, x, y, r, col, a) {
  if (r <= 0.2) return;
  g.fillStyle(col, a);
  g.fillPoints([p(x, y - r), p(x + r * 0.24, y - r * 0.24), p(x + r, y), p(x + r * 0.24, y + r * 0.24),
    p(x, y + r), p(x - r * 0.24, y + r * 0.24), p(x - r, y), p(x - r * 0.24, y - r * 0.24)], true);
}

export class Clue {
  // kind: feather | footprint | shell; spot { x, y }
  constructor(scene, spot, kind, CS) {
    const s = scene, b = s.art.clues[kind].box;
    this.s = s; this.kind = kind; this.x = spot.x; this.y = spot.y; this.state = 'lying';
    this.e = s.elev(spot.x, spot.y);
    this.img = s.add.image(spot.x, spot.y - this.e, `clue-${kind}`).setOrigin(-b[0] / b[2], -b[1] / b[3]).setScale(CS / s.RES)
      .setDepth(s.depthOf(spot) - (kind === 'footprint' ? 40 : 0));   // der Abdruck liegt im Boden: hinter allem, was darauf steht
    this.h = -b[1] * CS;                 // Höhe über dem Boden (für Glitzern und Lupe)
    this.g = s.add.graphics().setDepth(9.04e4);
    this.glintT = 0.6; this.glint = 0; this.look = 0;
  }
  near(g) { return this.state === 'lying' && Math.hypot(g.x - this.x, (g.y - this.y) * 1.6) < CLUE_NEAR; }

  update(dt) {
    if (this.state === 'lying') {
      this.glintT -= dt;
      if (this.glintT <= 0) { this.glint = 0.0001; this.glintT = 1.6 + Math.random() * 1.4; }
      if (this.glint > 0) { this.glint += dt / 0.8; if (this.glint >= 1) this.glint = 0; }
    } else if (this.state === 'taken') {
      this.look += dt;
      const k = Math.min(1, this.look / 0.5);
      this.img.setAlpha(1 - k).setY(this.y - this.e - 10 * k);
      if (k >= 1) { this.state = 'gone'; this.img.setVisible(false); }
    }
    this.draw();
  }

  // untersuchen läuft (t: 0…1): türkiser Scankreis wandert über den Fund
  looking(t) { this.scan = t; }
  take() { this.state = 'taken'; this.look = 0; this.scan = null; }

  draw() {
    const g = this.g, x = this.x, y = this.y - this.e;
    g.clear();
    if (this.state !== 'lying') return;
    // Glitzern in Türkis (Bernstein glitzert golden)
    if (this.glint > 0) {
      const k = Math.sin(Math.PI * this.glint), top = y - Math.min(this.h, 60) * 0.7;
      star(g, x - 14, top, 9 * k, TEAL, 0.95 * k); star(g, x - 14, top, 3 * k, WHITE, k);
      const k2 = Math.sin(Math.PI * Math.min(1, this.glint * 1.4));
      star(g, x + 16, y - 8, 6 * k2, TEAL, 0.9 * k2);
    }
    // Lupe beim Untersuchen: Ring wandert einmal über den Fund
    if (this.scan != null) {
      const t = this.scan, cx = x - 16 + 32 * t, cy = y - Math.min(this.h, 60) * 0.45 + Math.sin(t * Math.PI * 2) * 6;
      g.lineStyle(3, TEAL, 0.9).strokeCircle(cx, cy, 15);
      g.fillStyle(TEAL, 0.12).fillCircle(cx, cy, 15);
      g.lineStyle(4, TEAL, 0.9).lineBetween(cx + 10, cy + 10, cx + 19, cy + 19);
    }
  }

  destroy() { this.img.destroy(); this.g.destroy(); }
}
