// Zeitsprung (plan.md 2 und 7.0): nur beim Wechsel der Zeit, also beim Aufbruch aus der Zuflucht und bei der Heimfahrt,
// nicht zwischen den Lichtungen. Die Arche (von der Seite, public/art/ark-side.svg aus stil-tests/arche-varianten.cjs)
// fliegt in einen Wolkenwirbel, der Himmel wechselt die Farbe (der Palettenwechsel ist der Zeitsprung), sie bricht wieder
// heraus, unten links erscheinen Ort und Zeit Buchstabe für Buchstabe wie im Film.
//   dir 'out':  Gegenwart → Mauritius 1681 (Andre: vorerst immer Mauritius), weiter an Deck der Arche
//   dir 'home': Mauritius → „Die Zuflucht · Gegenwart“, weiter zur Ankunft in der Zuflucht
// Antippen oder eine Taste überspringt. data.next = [Szene, Daten].
import Phaser from 'phaser';
import { endRun } from '../expedition.js';
import { bakeTex, bakedImage, frontCloud } from '../bake.js';
import { t } from '../text.js';
import { isWinter } from '../collection.js';
import { sfx, preloadSounds, loadBigSounds, Loop } from '../sound.js';

// Andre: nach dem Sprung soll es aussehen, als käme man ganz woanders heraus, auch wenn man nur Himmel und Wolken sieht.
// Gegenwart: stahlgrau-kühl, graue Wolken, keine Sonne. Mauritius 1681: kräftiges Türkis über warmem Pfirsich, cremige
// Wolken mit warmen Schatten, eine tiefe Sonne.
const SKY = {
  now: { top: 0x8A9FB2, mid: 0xB3C1CD, bot: 0xD8DFE6, light: 0xF2F5F8, shade: 0xBCC8D3, sun: 0 },
  past: { top: 0x4FBDD3, mid: 0xBFE4DF, bot: 0xF8D7AA, light: 0xFFF8EA, shade: 0xEDC9A4, sun: 1 },
  // Eiszeit: klares, kaltes Hellblau über fast weißem Dunst, weiße Wolken mit blaugrauen Schatten, blasse Sonne
  ice: { top: 0x6FA8CC, mid: 0xC9DEEA, bot: 0xEEF3F6, light: 0xFFFFFF, shade: 0xC6D4DF, sun: 0.55 },
};
// Ziel in der Vergangenheit je Biom (vorerst Inseln oder Eiszeit)
export const pastSky = () => (isWinter() ? SKY.ice : SKY.past);
const TONES = [[0xFFFFFF, 0xD5E0E8], [0xE9E3F7, 0xC9BCE6], [0xC9BCE6, 0x9F8FD1], [0xA9E3DC, 0x6FBFB6], [0xFFE7A0, 0xF2C14E]];
const T_END = 7.8;                         // so lange dauert der Sprung (Sekunden), danach weiß abblenden
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, k) => {
  const c = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const [A, B] = [c(a), c(b)];
  return A.map((v, i) => Math.round(v + (B[i] - v) * k)).reduce((s, v) => (s << 8) | v, 0);
};

export class JumpScene extends Phaser.Scene {
  constructor() { super('jump'); }
  init(data) {
    this.dir = data.dir === 'home' ? 'home' : 'out';
    if (this.dir === 'home') endRun();   // Spur: Duftmarke merkt sich Hinweise für den nächsten Durchlauf (plan.md 3b.5)
    // heim: erst das Anlegen am Berg von außen (src/scenes/TransitScene.js), dann die Ankunft auf dem Felsvorsprung
    this.next = data.next || (this.dir === 'home' ? ['transit', { mode: 'dock', next: ['refuge', { section: 'ledge', arrive: true }] }] : ['ark', { section: 'deck', first: true }]);
    this.t = 0; this.done = false; this.warped = false;
  }
  preload() {
    preloadSounds(this);
    this.sideKey = isWinter() ? 'ark-sidew' : 'ark-side';   // Eiszeit: Ivy an der Reling im Anorak
    if (!this.textures.exists(this.sideKey)) this.load.svg(this.sideKey, `art/${this.sideKey}.svg`, { scale: 2 });
  }
  create() {
    const W = this.scale.width, H = this.scale.height;
    this.u = Math.min(W / 1600, H / 900);
    this.sky = this.add.graphics();
    // alles Feste einmal zu Bildern gebacken (src/bake.js), sonst ruckelt es auf dem Tablet; Maßstab dann durch .k teilen
    const u = this.u;
    this.sunTex = bakeTex(this, 'jump-sun', [-240, -240, 480, 480], u * 1.4, (g) => {
      for (let r = 240; r > 62; r -= 12) g.fillStyle(0xFFE6B0, 0.035).fillCircle(0, 0, r);   // weicher Schein
      g.fillStyle(0xFFF4D6, 0.95).fillCircle(0, 0, 58);
    });
    this.sun = bakedImage(this, this.sunTex).setDepth(1);
    // Wirbel: 4 Arme aus Wolkenbuckeln, außen weiß, innen lila und türkis, in der Mitte golden
    this.glowTex = bakeTex(this, 'jump-glow', [-420, -300, 840, 600], u, (g) => {
      for (const [r, col, a] of [[1, 0x8E7CC3, 0.18], [0.75, 0x8E7CC3, 0.22], [0.5, 0xF2C14E, 0.3], [0.3, 0xFFE7A0, 0.5], [0.15, 0xFFF4D0, 0.8]]) g.fillStyle(col, a).fillEllipse(0, 0, 840 * r, 600 * r);
    });
    this.glow = bakedImage(this, this.glowTex);
    const puffTex = TONES.map((tone, i) => bakeTex(this, `jump-puff${i}`, [-66, -24, 132, 58], u * 1.5,
      (g) => g.fillStyle(tone[1], 1).fillEllipse(0, 6, 128, 52).fillStyle(tone[0], 1).fillEllipse(-4, -2, 108, 40)));
    this.puffK = u * 1.5;
    this.puffs = [];
    for (let arm = 0; arm < 4; arm++) for (let k = 0; k < 24; k++) {
      const f = k / 24, s = 1.5 - f * 1.1;
      const g = bakedImage(this, puffTex[Math.min(4, Math.floor(f * 5))]);
      this.puffs.push({ g, arm, f, s });
    }
    this.puffs.sort((a, b) => b.s - a.s).forEach((p, i) => p.g.setDepth(10 + i * 0.01));
    this.glow.setDepth(9);
    this.streaks = this.add.graphics().setDepth(19);
    this.ark = this.add.image(0, 0, this.sideKey).setDepth(20);
    // vorbeiziehende Wolken vorn, für Tiefe
    this.front = [0, 1, 2].map((i) => {
      const g = frontCloud(this, u * 2.3, 0xFFFFFF, 0xFFFFFF).setDepth(30);   // Farben je Bild in draw (Wolken der Epoche)
      return { g, x: [0.08, 0.7, 0.4][i], y: [0.95, 0.9, 0.12][i], v: [0.035, 0.05, 0.02][i], s: [1.2, 1.4, 0.7][i] };
    });
    this.flash = this.add.rectangle(0, 0, W, H, 0xFFFFFF, 0).setOrigin(0).setDepth(40);
    // Ort und Zeit: klein der Ort, groß die Zeit (plan.md 7.0)
    const font = 'Bahnschrift, Barlow, Segoe UI, sans-serif';
    this.place = this.add.text(0, 0, '', { fontFamily: font, fontSize: `${Math.round(30 * this.u)}px`, color: '#2C3A44', resolution: 2 }).setDepth(41).setLetterSpacing(2);
    this.year = this.add.text(0, 0, '', { fontFamily: font, fontStyle: 'bold', fontSize: `${Math.round(64 * this.u)}px`, color: '#2C3A44', resolution: 2 }).setDepth(41).setLetterSpacing(4);
    this.words = this.dir === 'out' ? (isWinter() ? [t('jumpPlace_iceage'), t('jumpYear_iceage')] : [t('jumpPlace'), t('jumpYear')]) : [t('homePlace'), t('homeYear')];
    const skip = () => this.finish(true);
    this.skipCut = skip;
    document.body.classList.add('cut'); this.events.once('shutdown', () => document.body.classList.remove('cut'));   // Knöpfe unten links weg (verdeckten die Schrift, style.css)   // Tablet: Tippen in die Joystick-Hälfte (src/ui/touch.js)
    this.input.on('pointerdown', skip);
    this.input.keyboard.on('keydown', skip);
    this.scale.on('resize', this.layout, this);
    // Schiffsbrummen, solange die Arche zu sehen ist (verstummt im Portal, kommt beim Herausbrechen wieder)
    this.hum = new Loop('amb_ark');
    this.humK = -1;
    loadBigSounds(this);
    this.events.once('shutdown', () => { this.scale.off('resize', this.layout, this); this.hum.stop(); });
    this.cameras.main.fadeIn(350, 255, 255, 255);   // vorher (Ablegen am Berg) weiß abgeblendet
    this.layout();
    this.draw();
    window.__state = this; this.phase = 'play';   // für tools/screenshot.cjs (t setzen, um Zeitpunkte anzusehen)
  }
  layout() {
    const W = this.scale.width, H = this.scale.height;
    this.u = Math.min(W / 1600, H / 900);
    this.flash.setSize(W, H);
    const x = 80 * this.u, y = H - 70 * this.u;
    this.year.setPosition(x, y).setOrigin(0, 1);
    this.place.setPosition(x + 2 * this.u, y - 70 * this.u).setOrigin(0, 1);
  }
  update(time, deltaMs) {
    if (this.done) return;
    const dt = Math.min(0.12, deltaMs / 1000);   // auch bei wenigen Bildern pro Sekunde (Tablet) etwa in Echtzeit
    this.t += dt;
    this.draw();
    const GONE = 4.0, k = this.t > GONE - 0.25 && this.t < GONE + 0.7 ? 0 : 0.7;
    if (k !== this.humK) { this.humK = k; this.hum.to(k, k ? 1.2 : 0.25); }
    this.hum.update(dt);
    if (this.t >= T_END) this.finish(false);
  }
  draw() {
    const W = this.scale.width, H = this.scale.height, u = this.u, t = this.t;
    const cx = W * 0.5, cy = H * 0.46;
    // Ablauf (Andre): die Arche gleitet langsam auf den Strudel zu (bis SUCK), dann reißt er sie schnell hinein (bis GONE),
    // Blitz und Farbwechsel, sie bricht wieder heraus
    const SUCK = 3.4, GONE = 4.0;
    // Himmel: Farbwechsel mitten im Wirbel
    const k = seg(t, SUCK + 0.2, GONE + 0.6), [from, to] = this.dir === 'out' ? [SKY.now, pastSky()] : [pastSky(), SKY.now];
    const C = (key) => mix(from[key], to[key], k);
    const top = C('top'), mid = C('mid'), bot = C('bot');   // über eine helle Mitte, sonst wird Türkis zu Pfirsich grünlich
    this.sky.clear().fillGradientStyle(top, top, mid, mid, 1).fillRect(0, 0, W, H * 0.55).fillGradientStyle(mid, mid, bot, bot, 1).fillRect(0, H * 0.55 - 1, W, H * 0.45 + 1);
    this.sun.setPosition(W * 0.8, H * 0.2).setScale(u * 1.4 / this.sunTex.k).setAlpha(from.sun + (to.sun - from.sun) * k);
    const light = C('light'), shade = C('shade');
    for (const c of this.front) c.g.tint(light, shade);
    // Wirbel: öffnet sich, dreht ruhig, beim Hineinsaugen immer schneller, schließt sich hinter der Arche
    const open = seg(t, 0, 1.2) * (1 - seg(t, GONE + 0.8, GONE + 2.0)), rush = seg(t, SUCK - 0.8, GONE) ** 2;
    const spin = t * 0.5 + rush * 4.5 + Math.max(0, t - GONE) * 4.5 * (1 - seg(t, GONE, GONE + 2));
    const S = u * (0.4 + 0.6 * open);
    this.glow.setPosition(cx, cy).setScale(S / this.glowTex.k).setAlpha(open);
    for (const p of this.puffs) {
      const ang = p.arm * Math.PI / 2 + p.f * 4.2 + spin, r = 470 * (1 - p.f) + 40;
      p.g.setPosition(cx + Math.cos(ang) * r * S, cy + Math.sin(ang) * r * 0.66 * S).setRotation(ang + Math.PI / 2)
        .setScale(p.s * S / this.puffK).setAlpha(open);
    }
    // Arche: langsam von links heran (leichtes Schaukeln), dann beschleunigt hinein (Saugen, dreht sich mit dem Strudel),
    // bricht dann groß nach rechts heraus
    const a = this.ark, inK = seg(t, 0, SUCK), suck = Math.min(1, Math.max(0, (t - SUCK) / (GONE - SUCK))) ** 3, out = 1 - (1 - Math.min(1, Math.max(0, (t - GONE) / 1.1))) ** 3;
    this.streaks.clear();
    if (t < GONE) {
      const bob = Math.sin(t * 2.2) * 6 * u;
      const x = Phaser.Math.Linear(-0.2 * W, cx - 0.17 * W, inK), y = Phaser.Math.Linear(cy + 0.1 * H, cy + 0.03 * H, inK) + bob;
      a.setPosition(Phaser.Math.Linear(x, cx, suck), Phaser.Math.Linear(y, cy, suck))
        .setScale(u / 2 * Phaser.Math.Linear(1.3, 1.05, inK) * (1 - suck * 0.96))   // Bild in doppelter Auflösung geladen
        .setAngle(4 + Math.sin(t * 1.6) * 1.5 + suck * 110).setAlpha(1 - seg(t, GONE - 0.12, GONE));
    } else {
      const drift = seg(t, GONE + 1.1, T_END) * 0.05 * W;
      a.setPosition(Phaser.Math.Linear(cx, cx + 0.1 * W, out) + drift, Phaser.Math.Linear(cy, cy + 0.03 * H, out) + Math.sin(t * 2.2) * 5 * u * out)
        .setScale(u / 2 * Phaser.Math.Linear(0.08, 1.45, out)).setAngle(Phaser.Math.Linear(-20, 6, out)).setAlpha(seg(t, GONE, GONE + 0.12));
      // Fahrtstreifen hinter der Arche
      const sk = (1 - seg(t, GONE + 1.1, GONE + 2.3)) * out;
      if (sk > 0) for (const [dy, len] of [[-40, 320], [10, 420], [60, 300], [110, 260]]) {
        const x0 = a.x - 340 * a.scaleX, y0 = a.y + dy * 2 * a.scaleX;
        this.streaks.lineStyle(4 * u, 0xFFFFFF, 0.6 * sk).lineBetween(x0, y0, x0 - len * u * sk, y0 - len * 0.18 * u * sk);
      }
    }
    // Sci-Fi-Swoosh, wenn die Arche durchs Portal fliegt: der Ton schwillt 0,8 s an und ist beim Lichtblitz (GONE) am lautesten
    if (!this.warped && t > GONE - 0.85) { this.warped = true; sfx('warp', { vol: 1.5 }); }
    // Lichtblitz beim Durchgang
    this.flash.setFillStyle(0xFFFFFF, seg(t, GONE - 0.3, GONE) * (1 - seg(t, GONE, GONE + 0.6)) * 0.85 + seg(t, T_END - 0.4, T_END));
    for (const c of this.front) c.g.setPosition(((c.x + t * c.v) % 1.3 - 0.15) * W, c.y * H).setScale(c.s * u * 1.6 / c.g.k);
    // Ort und Zeit, Buchstabe für Buchstabe
    const [pl, yr] = this.words, n = Math.max(0, Math.floor((t - 5.2) / 0.07));
    this.place.setText(pl.slice(0, n));
    this.year.setText(yr.slice(0, Math.max(0, n - pl.length - 2)));
  }
  finish(skipped) {
    if (this.done) return;
    this.done = true;
    const go = () => this.scene.start(...this.next);
    if (!skipped) { go(); return; }
    this.tweens.add({ targets: this.flash, fillAlpha: 1, duration: 220, onComplete: go });
  }
}

export { SKY, mix };
