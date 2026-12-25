import Phaser from 'phaser';
// Wetter je Lichtung. Später würfelt der Durchlauf das Wetter aus (Schild vor der Wahl, plan.md „Tageszeit und Wetter“);
// bis dahin gilt die Voreinstellung der Karte, zum Testen erzwingt ?weather=rain|fog|sun|changeable|night eins.
// Grundregel: Regen = Tiere hören schlechter, Nebel = Tiere sehen schlechter.
// Regen: Regenschleier, dunkleres Bild, Tropfen mit Spritzern, Ringe auf dem Wasser, Pfützen, die langsam entstehen.
// Spielwirkung für alle: Krach reicht nur halb so weit (RAIN_NOISE, in makeNoise).
// Nebel: um Ivy herum klar, weiter weg dichter Nebel (Tiere dort nur als graue Umrisse), Nebelbänke ziehen langsam.
// Hinweise (Noten, „!“, Ringe) liegen über dem Nebel. Spielwirkung: Tiere sehen Ivy später (FOG_SEE).

// welches Wetter auf welcher Karte vorkommen kann; die Nacht zählt als eigenes Wetter (plan.md 6c „Tageszeit und Wetter“)
export const WEATHERS = {
  tutorial: ['sun'],
  mauritius: ['sun', 'rain', 'night'],        // Strand
  forest: ['changeable', 'rain', 'fog', 'night'],
  volcano: ['changeable', 'fog', 'night'],    // kein Regen auf dem Vulkan
  grassland: ['sun', 'changeable', 'rain', 'night'],
  river: ['sun', 'rain', 'fog', 'night'],     // laut Plan Regen, Nebel, Nacht; Sonne als Voreinstellung zum Testen
  // Eiszeit (plan.md 6d.5): Nacht mit Polarlicht überall, Schneefall auf Steppe, Tal und Gletscherrand, Nebel in Tal und Küste (klarer Frost vorerst nicht)
  steppe: ['sun', 'snow', 'night'],
  coast: ['sun', 'fog', 'night'],
  valley: ['sun', 'snow', 'fog', 'night'],
  glacier: ['sun', 'snow', 'night'],
  taiga: ['sun', 'snow', 'fog', 'night'],
  // Australien (plan.md 6f.0): kein Wetter wie auf den Inseln, nur Nacht (etwa jede 4. Lichtung, nie die erste); im Regenwald Nebel
  outback: ['sun', 'night'], billabong: ['sun', 'night'], savanna: ['sun', 'night'], gorge: ['sun', 'night'],
  rainforest: ['sun', 'fog', 'night'],
};
export const SNOW_SMELL = 0.7;                // im Schneefall duftet Futter nur so weit (eingeschneit)
export const SNOW_PRINT = 0.35;               // im Schneefall bleiben Fußstapfen nur so lange (Anteil)
export const RAIN_NOISE = 0.5;                // so weit reicht Krach im Regen
export const FOG_SEE = 0.7;                   // so weit sehen Tiere im Nebel (Fluchtradien)
export const NIGHT_SEE = 0.8;                 // nachts bemerken die Tiere Ivy später (Fluchtradien)
export const NIGHT_CHANCE = 0.25;             // etwa jede vierte Lichtung ist Nacht (src/expedition.js)

export function pickWeather(mapId, def) {
  const q = new URLSearchParams(location.search).get('weather');
  const ok = WEATHERS[mapId] || ['sun'];
  if (q && ok.includes(q)) return q;
  if (q) console.warn(`Wetter „${q}“ gibt es auf ${mapId} nicht (${ok.join(', ')})`);
  return def || 'sun';
}

const DROPS_PER_PX = 1 / 1700;                // Tropfen je Quadratpixel des sichtbaren Ausschnitts
const FALL = 560;                             // Fallgeschwindigkeit (Welt-Pixel pro Sekunde)
const DRIFT = 0.22;                           // Wind von links: so weit nach rechts je Pixel Fall
const PUDDLE_GROW = 28;                       // so lange, bis die Pfützen voll sind
const PUDDLE_GRID = 230;                      // etwa eine Pfütze je Feld dieser Größe

export class Rain {
  constructor(scene) {
    this.s = scene;
    this.t = 0;
    // kühler, dunkler Schleier (zusätzlich zum Wolkenschleier)
    this.veil = scene.add.rectangle(0, 0, 10, 10, 0x22364A).setOrigin(0).setDepth(1.05e5 + 1).setAlpha(0.16);
    this.puddleG = scene.add.graphics().setDepth(-8.9e4);       // am Boden, unter allen Figuren
    this.ringG = scene.add.graphics().setDepth(-8.8e4);         // Ringe in Pfützen und auf dem Land-Spritzern
    this.waterG = scene.add.graphics().setDepth(-1.05e5);       // Ringe auf dem Meer (unter dem Boden, wie die Wellen)
    this.dropG = scene.add.graphics().setDepth(1.07e5);         // fallende Tropfen über allem
    this.drops = [];
    this.splashes = [];
    this.puddles = this.makePuddles();
  }

  // Pfützen: feste Plätze auf ebenem, begehbarem Boden (nicht im hohen Gras, nicht an der Plattform), gleich bei jedem Besuch
  makePuddles() {
    const s = this.s, b = s.isl.bounds;
    const out = [];
    if (!b) return out;
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = b.y; y < b.y + b.h; y += PUDDLE_GRID) for (let x = b.x; x < b.x + b.w; x += PUDDLE_GRID) {
      // bis zu 6 Versuche je Feld, bis eine Stelle passt
      let px, py, ok = false;
      const size = 0.7 + rnd() * 0.7, ph = rnd();
      for (let k = 0; k < 6 && !ok; k++) {
        px = x + rnd() * PUDDLE_GRID; py = y + rnd() * PUDDLE_GRID;
        ok = s.walkable(px, py, 10) && !s.elev(px, py) && !s.tallAt(px, py) && !s.inLift({ x: px, y: py }, 1.6)
          && s.walkable(px - 20 * size, py, 2) && s.walkable(px + 20 * size, py, 2)
          && !s.tallAt(px - 20 * size, py) && !s.tallAt(px + 20 * size, py) && !s.tallAt(px, py + 12);
      }
      if (!ok) continue;
      // Umriss: kantiges Vieleck, flach wie der Boden (Höhe halb so groß wie die Breite)
      const n = 7, pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ph, r = 22 * size * (0.75 + 0.35 * rnd());
        pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.5 });
      }
      out.push({ x: px, y: py, size, pts, ph: ph * 10, delay: rnd() * 0.5 });
    }
    return out;
  }

  // wie voll eine Pfütze gerade ist (0 … 1)
  fill(p) { return Math.max(0, Math.min(1, (this.t / PUDDLE_GROW - p.delay) / (1 - p.delay * 0.6))); }
  // nächste volle Pfütze (für Tiere, die zu Pfützen wandern)
  nearestPuddle(p, maxD = 1e9) {
    let best = null, bd = maxD;
    for (const q of this.puddles) {
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < bd && this.fill(q) > 0.6) { bd = d; best = q; }
    }
    return best;
  }
  inPuddle(x, y) {
    for (const q of this.puddles) {
      const k = this.fill(q);
      if (k > 0.2 && Math.hypot(x - q.x, (y - q.y) * 2) < 20 * q.size * k) return q;
    }
    return null;
  }

  update(dt) {
    const s = this.s, v = s.cameras.main.worldView;
    this.t += dt;
    this.veil.setSize(v.width + 40, v.height + 40).setPosition(v.x - 20, v.y - 20);
    this.drawPuddles(v);
    this.updateDrops(dt, v);
    this.drawSplashes(dt, v);
  }

  drawPuddles(v) {
    const g = this.puddleG;
    g.clear();
    for (const p of this.puddles) {
      if (p.x < v.x - 60 || p.x > v.right + 60 || p.y < v.y - 40 || p.y > v.bottom + 40) continue;
      const k = this.fill(p);
      if (k <= 0.02) continue;
      const pts = p.pts.map((q) => ({ x: p.x + q.x * k, y: p.y + q.y * k }));
      g.fillStyle(0x4A6B7C, 0.62).fillPoints(pts, true);
      // heller Himmelsschimmer oben links (Licht der Bilder kommt von oben links)
      const hi = p.pts.map((q) => ({ x: p.x + (q.x * 0.62 - 3 * p.size) * k, y: p.y + (q.y * 0.55 - 1.5 * p.size) * k }));
      g.fillStyle(0x9DB8C4, 0.28).fillPoints(hi.slice(3), true);
      // nasser Rand
      g.lineStyle(1.4, 0x22323A, 0.35).strokePoints(pts, true);
      // ab und zu fällt ein Tropfen hinein (Ring)
      if (k > 0.4 && Math.random() < 0.05) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 14 * p.size * k;
        this.splashes.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.5, t: 0, kind: 'ring', big: 0.7 });
      }
    }
  }

  updateDrops(dt, v) {
    const s = this.s, g = this.dropG;
    const want = Math.round(v.width * v.height * DROPS_PER_PX);
    // Tropfen gehören zum Ausschnitt: Bodenpunkt relativ zum Ausschnitt, fallen aus der Höhe h
    while (this.drops.length < want) this.drops.push(this.newDrop(true));
    if (this.drops.length > want) this.drops.length = want;
    g.clear();
    g.lineStyle(1.3, 0xDDEBF4, 0.55);
    for (const d of this.drops) {
      d.h -= FALL * dt * d.v;
      const gx = v.x + d.u * v.width, gy = v.y + d.w * (v.height + 60);
      if (d.h <= 0) {
        // Aufprall: auf dem Wasser ein Ring, in einer Pfütze ein Ring, an Land ein kleiner Spritzer
        if (Math.random() < 0.55) {
          const land = s.onLand(gx, gy);
          const kind = !land ? 'sea' : this.inPuddle(gx, gy) ? 'ring' : 'splash';
          this.splashes.push({ x: gx, y: gy - s.elev(gx, gy), t: 0, kind, big: 0.8 + Math.random() * 0.4 });
        }
        Object.assign(d, this.newDrop(false));
        continue;
      }
      // Wind von links: der Tropfen kommt von oben links und fällt nach unten rechts, der Strich zieht hinter ihm her
      const L = 13 * d.v, x = gx - d.h * DRIFT, y = gy - d.h;
      if (y < v.y - 30 || y > v.bottom + 20) continue;
      g.lineBetween(x - L * DRIFT, y - L, x, y);
    }
  }
  newDrop(anyH) {
    const v = 0.85 + Math.random() * 0.3;
    return { u: Math.random() * 1.1 - 0.1, w: Math.random(), h: anyH ? Math.random() * 420 : 260 + Math.random() * 200, v };
  }

  drawSplashes(dt, v) {
    const r = this.ringG, w = this.waterG;
    r.clear(); w.clear();
    this.splashes = this.splashes.filter((p) => (p.t += dt) < (p.kind === 'splash' ? 0.22 : 0.7));
    for (const p of this.splashes) {
      if (p.x < v.x - 20 || p.x > v.right + 20 || p.y < v.y - 20 || p.y > v.bottom + 20) continue;
      if (p.kind === 'splash') {
        // kleine Krone: zwei kurze Striche nach außen oben
        const k = p.t / 0.22, a = 1 - k, l = 2 + 3 * k;
        r.lineStyle(1.2, 0xE4EFF5, 0.6 * a);
        r.lineBetween(p.x - 1.5, p.y, p.x - 1.5 - l, p.y - l * 0.9);
        r.lineBetween(p.x + 1.5, p.y, p.x + 1.5 + l, p.y - l * 0.9);
      } else {
        // Ring, der wächst und verblasst (flach wie der Boden)
        const k = p.t / 0.7, rad = (2 + 9 * k) * p.big;
        const g = p.kind === 'sea' ? w : r;
        g.lineStyle(1.2, 0xD6E8F0, 0.55 * (1 - k)).strokeEllipse(p.x, p.y, rad * 2, rad);
      }
    }
  }

  destroy() {
    for (const o of [this.veil, this.puddleG, this.ringG, this.waterG, this.dropG]) o.destroy();
  }
}

// ---------- Schneefall (Eiszeit) ----------
// Flocken schweben langsam und schaukeln, dazu ein dünner heller Schleier. Spielwirkung: Krach reicht halb so weit (RAIN_NOISE),
// Geröll knirscht nicht mehr (Neuschnee), Futter duftet weniger weit (SNOW_SMELL), Fußstapfen verwehen schneller (SNOW_PRINT);
// je Art plan.md 6d.5.
const FLAKES_PER_PX = 1 / 1400;
const FLAKE_FALL = 62;                        // Fallgeschwindigkeit (Welt-Pixel pro Sekunde)
const FLAKE_DRIFT = 0.35;                     // leichter Wind von links

// storm: Schneesturm (Höhle der Bärin): mehr und schräger fliegende Flocken, dichterer Schleier; kOf() = Stärke 0…1
// (in der Höhle 0, draußen 1)
export class Snow {
  constructor(scene, storm = null) {
    this.s = scene;
    this.t = 0;
    this.kOf = storm;
    this.drift = storm ? 3.2 : 1;
    this.veil = scene.add.rectangle(0, 0, 10, 10, 0xDCE5EE).setOrigin(0).setDepth(1.05e5 + 1).setAlpha(0.2);
    this.flakeG = scene.add.graphics().setDepth(1.07e5);        // über allem
    this.flakes = [];
  }
  update(dt) {
    const v = this.s.cameras.main.worldView, g = this.flakeG;
    this.t += dt;
    this.veil.setSize(v.width + 40, v.height + 40).setPosition(v.x - 20, v.y - 20);
    const k = this.kOf ? this.kOf() : 1;
    if (this.kOf) this.veil.setAlpha(0.32 * k);
    const want = Math.round(v.width * v.height * FLAKES_PER_PX * (this.kOf ? 1.8 * k : 1));
    while (this.flakes.length < want) this.flakes.push(this.newFlake(true));
    if (this.flakes.length > want) this.flakes.length = want;
    g.clear();
    for (const f of this.flakes) {
      f.h -= FLAKE_FALL * dt * f.v;
      if (f.h <= 0) { Object.assign(f, this.newFlake(false)); continue; }
      // Flocken gehören zum Ausschnitt wie die Regentropfen: Bodenpunkt relativ zum Ausschnitt, fallen aus der Höhe h
      const gx = v.x + f.u * v.width, gy = v.y + f.w * (v.height + 60);
      const x = gx - f.h * FLAKE_DRIFT * this.drift + Math.sin(this.t * f.sw + f.ph) * 7 * f.r, y = gy - f.h;
      if (y < v.y - 10 || y > v.bottom + 10 || x < v.x - 10 || x > v.right + 10) continue;
      const a = Math.min(1, f.h / 30);          // kurz vor dem Boden ausblenden (liegt dann im Schnee)
      g.fillStyle(0xFFFFFF, 0.85 * a).fillCircle(x, y, f.r);
    }
  }
  newFlake(anyH) {
    const r = 1.2 + Math.random() * Math.random() * 2.4;   // meist klein, ein paar große
    return { u: Math.random() * 1.3 - 0.15, w: Math.random(), h: anyH ? Math.random() * 380 : 280 + Math.random() * 120,
      v: 0.6 + r * 0.25, r, sw: 0.8 + Math.random() * 1.2, ph: Math.random() * 6.3 };
  }
  destroy() { this.veil.destroy(); this.flakeG.destroy(); }
}

// ---------- Nebel ----------
const FOG_CLEAR = 95;                        // so weit um Ivy ist es fast klar …
const FOG_FULL = 245;                         // … ab hier ganz dicht
const FOG_MAX = 0.88;
const FOG_FLAT = 0.78;                        // Loch flacher als hoch (Schrägansicht)                         // Deckkraft des dichten Nebels (Tiere dahinter sind noch als Umrisse zu ahnen)
const FOG_COL = 0xCBD5D6, FOG_RGB = '203,213,214';
const BANK_GRID = 420;                        // etwa eine Nebelbank je Feld dieser Größe
const BANK_DRIFT = 9;                         // so schnell ziehen die Bänke nach rechts (Welt-Pixel pro Sekunde)

export class Fog {
  constructor(scene) {
    this.s = scene;
    this.t = 0;
    const tx = scene.textures;
    // Loch im Nebel: weicher Kreis, innen fast klar, außen dicht (einmal gezeichnet)
    if (!tx.exists('fog-hole')) {
      const N = 512, c = tx.createCanvas('fog-hole', N, N), x = c.getContext();
      const r0 = FOG_CLEAR / FOG_FULL * N / 2;
      const gr = x.createRadialGradient(N / 2, N / 2, r0 * 0.4, N / 2, N / 2, N / 2);
      gr.addColorStop(0, `rgba(${FOG_RGB},0.1)`);
      gr.addColorStop(r0 / (N / 2), `rgba(${FOG_RGB},0.18)`);
      gr.addColorStop(1, `rgba(${FOG_RGB},1)`);
      x.fillStyle = `rgba(${FOG_RGB},1)`; x.fillRect(0, 0, N, N);
      x.clearRect(0, 0, N, N); x.fillStyle = gr; x.fillRect(0, 0, N, N);
      c.refresh();
    }
    // Nebelbank: weicher, flacher Fleck
    if (!tx.exists('fog-bank')) {
      const N = 256, c = tx.createCanvas('fog-bank', N, N), x = c.getContext();
      const gr = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
      gr.addColorStop(0, 'rgba(240,244,244,0.9)'); gr.addColorStop(0.55, 'rgba(240,244,244,0.45)'); gr.addColorStop(1, 'rgba(240,244,244,0)');
      x.fillStyle = gr; x.fillRect(0, 0, N, N);
      c.refresh();
    }
    const D = 8.5e4;                            // über allen Figuren, unter Hinweisen (9e4) und Funk
    this.hole = scene.add.image(0, 0, 'fog-hole').setDepth(D + 1).setAlpha(FOG_MAX);
    this.rim = scene.add.graphics().setDepth(D + 1);                      // dichter Nebel außerhalb des Lochs
    this.bankImgs = [];
    const b = scene.isl.bounds;
    let seed = 23;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    this.banks = [];
    for (let y = b.y; y < b.y + b.h; y += BANK_GRID * 0.6) for (let x = b.x; x < b.x + b.w; x += BANK_GRID) {
      this.banks.push({ x: x + rnd() * BANK_GRID, y: y + rnd() * BANK_GRID * 0.6, s: 0.9 + rnd() * 0.9, a: 0.25 + rnd() * 0.25, ph: rnd() * 6 });
    }
    this.bounds = b;
    this.bankD = D;
  }

  update(dt) {
    const s = this.s, v = s.cameras.main.worldView, g = s.girl;
    this.t += dt;
    // Loch folgt Ivy (Mitte etwas über den Füßen)
    const cx = g.x, cy = g.y - 20, R = FOG_FULL, RY = FOG_FULL * FOG_FLAT;
    this.hole.setPosition(cx, cy).setDisplaySize(R * 2, RY * 2);
    const r = this.rim;
    r.clear().fillStyle(FOG_COL, FOG_MAX);
    const L = cx - R, T = cy - RY, Rr = cx + R, B = cy + RY, pad = 40;
    if (L > v.x - pad) r.fillRect(v.x - pad, v.y - pad, L - v.x + pad, v.height + pad * 2);
    if (Rr < v.right + pad) r.fillRect(Rr, v.y - pad, v.right + pad - Rr, v.height + pad * 2);
    const x0 = Math.max(L, v.x - pad), x1 = Math.min(Rr, v.right + pad);
    if (T > v.y - pad) r.fillRect(x0, v.y - pad, x1 - x0, T - v.y + pad);
    if (B < v.bottom + pad) r.fillRect(x0, B, x1 - x0, v.bottom + pad - B);
    // Nebelbänke ziehen langsam nach rechts (am Kartenrand wieder von links), nur die sichtbaren bekommen ein Bild
    const bd = this.bounds;
    let n = 0;
    for (const k of this.banks) {
      k.x += BANK_DRIFT * dt * (0.7 + 0.3 * k.s);
      if (k.x > bd.x + bd.w + 200) k.x = bd.x - 200;
      const w = 300 * k.s, h = 110 * k.s;
      if (k.x + w / 2 < v.x || k.x - w / 2 > v.right || k.y + h / 2 < v.y || k.y - h / 2 > v.bottom) continue;
      let img = this.bankImgs[n];
      if (!img) { img = s.add.image(0, 0, 'fog-bank').setDepth(this.bankD); this.bankImgs.push(img); }
      n++;
      img.setVisible(true).setPosition(k.x, k.y + 6 * Math.sin(this.t * 0.3 + k.ph)).setDisplaySize(w, h)
        .setAlpha(k.a * (0.8 + 0.2 * Math.sin(this.t * 0.4 + k.ph)));
    }
    for (let i = n; i < this.bankImgs.length; i++) this.bankImgs[i].setVisible(false);
  }

  destroy() {
    for (const o of [this.hole, this.rim, ...this.bankImgs]) o.destroy();
  }
}

// ---------- Nacht ----------
// Dunkelblaue Schicht über der Karte mit einem weichen Lichtkreis um Ivys Antenne (wie in der Endling-Nacht, keine Laterne).
// Tiere außerhalb des Lichtkreises sind nur dunkle Umrisse. Hinweise (Noten, Rufe, „!“, Blasen) liegen darüber und leuchten
// so. Dazu Glühwürmchen. Spielwirkung: Tiere bemerken Ivy später (NIGHT_SEE); je Art in ClearingScene.js (NIGHT_*).
const NIGHT_A = 0.72, NIGHT_COL = 0x0B1430, NIGHT_RGB = '11,20,48';   // Deckkraft und Farbe der Nacht
const CAVE_A = 0.95, CAVE_COL = 0x0B0A0A, CAVE_RGB = '11,10,10';          // Höhle: so dunkel ganz hinten, Farbe des Felsdunkels
const TORCH_K = 1.55;                         // Fackel: so viel größer wird der Lichtkreis
const NIGHT_LAMP = 150;                       // Lichtkreis um die Antenne
const NIGHT_LIT = [80, 190];                  // Tiere: ganz hell bis hier, ab hier ganz dunkler Umriss
const FLY_GRID = 260;                         // etwa ein Glühwürmchen je Feld dieser Größe

export class Night {
  constructor(scene) {
    this.s = scene;
    this.t = 0;
    const tx = scene.textures;
    // wie beim Nebel: ein Bild mit weichem Loch (innen klar, außen ganz dunkel), drumherum dunkle Flächen (kein Radieren)
    // Höhle: Dunkelheit nach Tiefe (spots.cave.light: [x, Deckkraft], draußen hell), Felsdunkel statt Nachtblau, keine Glühwürmchen
    this.cave = scene.isl.cave ? scene.isl.spots.cave.light : null;
    const hk = this.cave ? 'cave-hole' : 'night-hole', rgb = this.cave ? CAVE_RGB : NIGHT_RGB;
    if (!tx.exists(hk)) {
      const N = 256, c = tx.createCanvas(hk, N, N), x = c.getContext();
      const gr = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
      gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.45, `rgba(${rgb},0.15)`); gr.addColorStop(1, `rgba(${rgb},1)`);
      x.fillStyle = gr; x.fillRect(0, 0, N, N); c.refresh();
    }
    this.hole = scene.add.image(0, 0, hk).setDepth(8.5e4).setAlpha(NIGHT_A);
    this.rim = scene.add.graphics().setDepth(8.5e4);
    this.flyG = scene.add.graphics().setDepth(8.6e4).setBlendMode(Phaser.BlendModes.ADD);
    // Eiszeit (Karten ohne Meer): statt Glühwürmchen grünes Polarlicht, das in Bändern über den Schnee schimmert
    this.aurora = !!scene.isl.edge && scene.isl.biome !== 'australia' && !this.cave;   // Polarlicht nur in der Eiszeit
    this.alpha = this.cave ? this.cave[0][1] : NIGHT_A;
    if (this.aurora) {
      // Nebelrand mit abdunkeln (liegt über der Nacht)
      for (const f of scene.fogImgs || []) f.setTint(0x2A3346);
      if (!tx.exists('aurora')) {
        const W = 1024, H = 512, c = tx.createCanvas('aurora', W, H), x = c.getContext();
        x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.filter = 'blur(28px)';
        // zwei breite Bänder, weich verwischt (keine sichtbaren Stufen); waagerecht nahtlos (ganze Sinus-Perioden)
        [[0.3, '92,242,168', 0], [0.72, '79,216,200', 2.1]].forEach(([yk, rgb, ph]) => {
          for (const [w, a] of [[170, 0.16], [80, 0.14]]) {
            x.strokeStyle = `rgba(${rgb},${a})`; x.lineWidth = w; x.beginPath();
            for (let i = -4; i <= 68; i++) { const px = W * i / 64, py = H * yk + Math.sin(i / 64 * Math.PI * 2 * 2 + ph) * 46 + Math.sin(i / 64 * Math.PI * 2 + ph) * 30; if (i > -4) x.lineTo(px, py); else x.moveTo(px, py); }
            x.stroke();
          }
        });
        c.refresh();
      }
      this.au = scene.add.tileSprite(0, 0, 16, 16, 'aurora').setOrigin(0, 0).setDepth(8.6e4).setBlendMode(Phaser.BlendModes.ADD);
    }
    // Glühwürmchen: fest über die Insel verteilt, schweben langsam und blinken
    const b = scene.isl.bounds;
    let seed = 41;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    this.flies = [];
    for (let y = b.y; y < b.y + b.h; y += FLY_GRID) for (let x = b.x; x < b.x + b.w; x += FLY_GRID) {
      const p = { x: x + rnd() * FLY_GRID, y: y + rnd() * FLY_GRID };
      if (!this.aurora && !this.cave && scene.onLand(p.x, p.y)) this.flies.push({ ...p, ph: rnd() * 6.3, sp: 0.6 + rnd() * 0.8 });
    }
  }

  // Tiere: hell im Lichtkreis, sonst dunkler Umriss (Tönung zum Nachtblau)
  darkAt(o) {
    const g = this.s.girl, d = Math.hypot(o.x - g.x, o.y - g.y) / (this.lampK || 1);   // Fackel: größerer Lichtkreis
    return Math.max(0, Math.min(1, (d - NIGHT_LIT[0]) / (NIGHT_LIT[1] - NIGHT_LIT[0]))) * (this.cave ? this.alpha / CAVE_A : 1);
  }
  // Deckkraft der Höhlen-Dunkelheit an einer Stelle (zwischen den Stützpunkten linear)
  caveAlpha(x) {
    const L = this.cave;
    if (x <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++) if (x < L[i][0]) { const k = (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k; }
    return L[L.length - 1][1];
  }
  tintOf(dark) { const mix = (a, b) => Math.round(a + (b - a) * dark); return (mix(255, 0x10) << 16) | (mix(255, 0x16) << 8) | mix(255, 0x26); }

  update(dt) {
    const s = this.s, v = s.cameras.main.worldView, pad = 60;
    this.t += dt;
    // Lichtkreis um die Antenne (fährt mit dem Aufzug mit)
    const ant = s.antenna(), g = s.girl, lifted = s.phase === 'descend' || s.phase === 'rise' || s.phase === 'done';
    const ge = s.elev(g.x, g.y) - (lifted && s.inLift(g, 1.05) ? s.liftH : 0);
    // Fackel (Bärenhöhle, src/caveBear.js torchLight 0 … 1): Lichtkreis größer, warm, flackert leicht (Andre)
    const tl = s.endling && s.endling.torchLight ? s.endling.torchLight() : 0;
    const fl = tl ? 0.012 * Math.sin(this.t * 11) + 0.008 * Math.sin(this.t * 6.1 + 1) + 0.005 * Math.sin(this.t * 19.7 + 2) : 0;   // subtil (Andre)
    this.lampK = 1 + tl * (TORCH_K - 1 + fl * 2);
    const cx = ant.x, cy = ant.y - ge + 40, RX = NIGHT_LAMP * this.lampK, RY = RX * 0.78;
    if (tl > 0.01) {
      if (!this.warm) {
        const tx = s.textures;
        if (!tx.exists('torch-warm')) {
          const N = 256, c = tx.createCanvas('torch-warm', N, N), x = c.getContext(), gr = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
          gr.addColorStop(0, 'rgba(255,176,80,0.55)'); gr.addColorStop(0.5, 'rgba(255,140,50,0.22)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
          x.fillStyle = gr; x.fillRect(0, 0, N, N); c.refresh();
        }
        this.warm = s.add.image(0, 0, 'torch-warm').setDepth(8.5e4 + 1).setBlendMode(Phaser.BlendModes.ADD);
      }
      this.warm.setVisible(true).setPosition(cx, cy - 20).setDisplaySize(RX * 2.1, RY * 2.1).setAlpha(tl * (0.55 + fl * 2));
    } else if (this.warm) this.warm.setVisible(false);
    // soft (0 … 1): kurze Szene in der Höhle (src/caveBear.js) hellt die Dunkelheit sanft auf, damit man die Bären sieht
    this.soft = (this.soft || 0) + ((this.softTo || 0) - (this.soft || 0)) * Math.min(1, dt * 1.5);
    this.alpha = (this.cave ? this.caveAlpha(g.x) : NIGHT_A) * (1 - 0.15 * this.soft);
    this.hole.setPosition(cx, cy).setDisplaySize(RX * 2, RY * 2).setAlpha(this.alpha);
    const r = this.rim;
    r.clear().fillStyle(this.cave ? CAVE_COL : NIGHT_COL, this.alpha);
    const L = cx - RX, T = cy - RY, Rr = cx + RX, B = cy + RY;
    if (L > v.x - pad) r.fillRect(v.x - pad, v.y - pad, L - v.x + pad, v.height + pad * 2);
    if (Rr < v.right + pad) r.fillRect(Rr, v.y - pad, v.right + pad - Rr, v.height + pad * 2);
    const x0 = Math.max(L, v.x - pad), x1 = Math.min(Rr, v.right + pad);
    if (T > v.y - pad) r.fillRect(x0, v.y - pad, x1 - x0, T - v.y + pad);
    if (B < v.bottom + pad) r.fillRect(x0, B, x1 - x0, v.bottom + pad - B);
    // Tiere außerhalb des Lichtkreises als dunkle Umrisse (gefangene in der Schlange bleiben hell)
    for (const a of s.animals) if (a.img) a.img.setTint(a.state === 'wild' ? this.tintOf(this.darkAt(a)) : 0xFFFFFF);
    for (const m of s.monkeys || []) if (m.img) m.img.setTint(this.tintOf(this.darkAt({ x: m.drawX ?? m.x, y: m.drawY ?? m.y })));
    // Glühwürmchen
    const G = this.flyG;
    G.clear();
    // Polarlicht: ein vorgemaltes weiches Bild (Bänder in Wellen), das langsam wandert und pulsiert
    if (this.au) {
      this.au.setPosition(v.x, v.y).setSize(v.width, v.height);
      this.au.tilePositionX = this.t * 9; this.au.tilePositionY = Math.sin(this.t * 0.07) * 40;
      this.au.tileScaleX = this.au.tileScaleY = Math.max(1, v.width / 700);
      this.au.setAlpha(0.4 + 0.15 * Math.sin(this.t * 0.35));
    }
    for (const f of this.flies) {
      const x = f.x + Math.sin(this.t * 0.4 * f.sp + f.ph) * 26, y = f.y - 14 + Math.sin(this.t * 0.55 * f.sp + f.ph * 1.7) * 10;
      if (x < v.x - 10 || x > v.right + 10 || y < v.y - 10 || y > v.bottom + 10) continue;
      const blink = Math.max(0, Math.sin(this.t * 1.3 * f.sp + f.ph));
      if (blink < 0.05) continue;
      G.fillStyle(0xD8F27A, 0.25 * blink).fillCircle(x, y, 5);
      G.fillStyle(0xF4FFB0, 0.9 * blink).fillCircle(x, y, 1.6);
    }
  }

  destroy() {
    for (const o of [this.hole, this.rim, this.flyG, this.au, this.warm]) if (o) o.destroy();
  }
}
