// Die Schlange macht Lärm (plan.md 3b.13, Andre 7. Dezember 2026): Je tiefer der Durchlauf, desto weiter hören scheue Arten
// die lauten Tiere in Ivys Schlange. Ein scheues Tier erschrickt davon höchstens einmal (kein sanfter Fang mehr, „!“), danach
// hat es sich an die Schlange gewöhnt und lässt sich ganz normal fangen: Eine falsche Reihenfolge kostet 1 Energie, nie das Tier.
// Kein Zeitdruck: Die Schlange wird nicht leiser, wenn man wartet, aber sie scheucht auch nichts, solange man nicht hingeht.
// Die Leise-Sohlen dämpfen nur Ivys Schritte, nicht die Schlange (sonst wartete man nur, bis die Sohlen wieder bereit sind).
// Sichtbar: kleine Kritzel an den lauten Tieren in der Schlange (mehr Striche = weiter zu hören); kommt ein scheues Tier
// in die Nähe, werden sie warm und deutlicher, beim Erschrecken blitzen sie am Verursacher auf.
// Huckepack (Arten-Bonus der Hornschildkröte): wer auf ihr reitet (a.riding), ist nur scene.hornRide mal so weit zu hören
// (0 = still, zählt dann auch nicht mehr als lautes Tier).
import { exp } from './expedition.js';
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';

export const LOUD = new Set(['dodo', 'tortoise', 'hippo', 'parrot', 'mammoth', 'rhino', 'duck']);   // laut in der Schlange
export const SHY = new Set(['skink', 'flyingfox', 'rail', 'deer']);              // erschrecken vor der Schlange
const FORCE = +new URLSearchParams(location.search).get('loud') || 0;   // ?loud=5: als wäre es die 5. Lichtung (zum Testen)
const WARN = 1.6;        // so viel mal die Hörweite: ein scheues Tier ist nah, die Kritzel werden warm
const FLASH = 0.7;       // so lange blitzen die Kritzel am Verursacher auf
const CALM = 0xFFF7EA, HOT = 0xFFB066;

// Hörweite der Schlange (px): Lichtung 1–2 still, 3–4 nur ganz nah (beim Fangen läuft das laute Tier direkt hinter Ivy),
// ab der 5. weiter, mit jeder Lichtung und jedem weiteren lauten Tier ein Stück mehr
export function lineRange(depth, loudN) {
  if (!loudN || depth < 3) return 0;
  if (depth < 5) return 110;
  return Math.min(280, 150 + 15 * (depth - 5) + 25 * (loudN - 1));
}
// Striche je Seite: 1 nah, 2 weiter, 3 weit
const strokes = (r) => (r <= 0 ? 0 : r < 140 ? 1 : r < 200 ? 2 : 3);

export class LineNoise {
  // k: { ALERT_T, CS, RAIN_NOISE } aus der Szene
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.t = 0; this.r = 0; this.warn = false; this.loud = [];
  }
  depth() { return FORCE || (this.s.tank ? exp.step + 1 : 0); }

  update(dt) {
    const s = this.s;
    this.t += dt;
    const ride = s.hornRide ?? 1;
    this.loud = s.followers.filter((a) => LOUD.has(a.sp) && !(a.riding && ride === 0) && !(s.robo.carries && s.robo.carries(a)));   // auf dem Hover-Hörnchen still
    let r = lineRange(this.depth(), this.loud.length);
    if (s.weather && s.weather.rain) r *= this.k.RAIN_NOISE;   // Regen übertönt auch die Schlange
    this.r = r; this.warn = false;
    if (!r || s.phase !== 'play') return;
    for (const a of s.animals) {
      if (a.state !== 'wild' || !SHY.has(a.sp) || a.lineHeard) continue;
      let d = Infinity, who = null;
      for (const f of this.loud) {
        const k = Math.hypot(f.x - a.x, f.y - a.y) / (f.riding ? ride : 1);   // Reiter: nur ride mal so weit zu hören
        if (k < d) { d = k; who = f; }
      }
      if (d < r * WARN) this.warn = true;
      if (d > r) continue;
      a.lineHeard = true;                       // danach hat es sich an die Schlange gewöhnt
      if (a.spooked) continue;                  // war schon aufgeschreckt: kein sanfter Fang mehr zu verlieren
      a.spooked = true; a.alertT = this.k.ALERT_T;
      if (a.sp === 'skink' || a.sp === 'deer') s.scare(a, who.x, who.y, 'line');   // Hirsch: Alarm   // flieht einmal ins Loch (oder wird wachsam)
      who.lineFlash = FLASH;
      if (tellOnce('lineNoise')) s.time.delayedCall(700, () => radio(t('lineNoise')));
    }
  }

  draw(dt) {
    const s = this.s, CS = this.k.CS, ride = s.hornRide ?? 1;
    for (const f of s.followers) {
      const n = strokes(this.r * (f.riding ? ride : 1));
      if (f.lineFlash > 0) f.lineFlash -= dt;
      const g = f.lineG;
      if (g) g.clear();
      if (!n || !LOUD.has(f.sp) || s.phase !== 'play' || (s.robo.carries && s.robo.carries(f))) continue;
      if (!g) f.lineG = s.add.graphics();
      const G = f.lineG.setDepth(s.depthOf(f) + 0.03);
      // Takt: beim Laufen mit den Schritten, im Stehen langsamer (laut bleibt sie trotzdem)
      const period = f.moving ? 0.5 : 0.95;
      const ph = ((this.t + (f.i || 0) * 0.23) % period) / period;
      const fade = ph < 0.15 ? ph / 0.15 : 1 - (ph - 0.15) / 0.85;
      const flash = f.lineFlash > 0 ? f.lineFlash / FLASH : 0;
      const hot = this.warn || flash > 0;
      const alpha = Math.min(1, (hot ? 0.85 : 0.38) * fade + flash);
      G.lineStyle(hot ? 2.6 : 2, hot ? HOT : CALM, alpha);
      const x = f.x, y = f.y - s.elev(f.x, f.y) - (f.lift || 0) - 2;
      const r1 = f.S.size * 0.4 * CS, len = 7 + 2 * flash;
      // je Seite n kleine Zickzack-Striche, fächerförmig nach außen
      const fan = [[0.5], [0.38, 0.62], [0.28, 0.5, 0.72]][n - 1];
      for (const side of [-1, 1]) {
        for (const q of fan) {
          const ang = (side < 0 ? Math.PI + 0.3 : -0.3) + (q - 0.5) * 1.3 * -side;   // links und rechts, leicht nach oben
          const cx = Math.cos(ang), cy = Math.sin(ang) * 0.75, px = -cy, py = cx;
          G.beginPath();
          for (let j = 0; j <= 3; j++) {
            const rr = r1 + len * j / 3, z = j % 2 ? 2 : -2;
            const X = x + cx * rr + px * z, Y = y + cy * rr + py * z;
            if (j === 0) G.moveTo(X, Y); else G.lineTo(X, Y);
          }
          G.strokePath();
        }
      }
    }
  }
}
