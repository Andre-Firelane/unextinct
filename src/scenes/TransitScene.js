// Übergänge von außen (Andre, 8. Dezember 2026): damit klar wird, wie Zuflucht, Arche und Insel zusammenhängen.
//   'undock': am Berg (Gegenwart): die Plattform holt Ivy vom Arche-Anleger hoch, die Arche legt ab und fliegt in die
//             Ferne → Zeitsprung
//   'dock':   zurück: die Arche kommt aus der Ferne, hält am Felsvorsprung, die Plattform senkt sich → Ankunft in der Zuflucht
//             (dort senkt sie sich in der Nähe weiter)
//   'lower':  über der Insel (Mauritius): Ivy wird auf der Plattform vom Rumpf aus durch die Wolken hinuntergelassen, unten
//             liegt die gewählte Insel (dasselbe Vorschaubild wie im Wolkenloch) → Lichtung (dort kommt der Aufzug herunter)
// Bilder: public/art/ark-hull.svg (Rumpf ohne Aufzug und ohne Ivy) und ark-lift-ivy.svg (Plattform mit Ivy), aus
// tools/build-art.cjs. Alles liegt in einem gedachten Bild von 1600 × 900 (Container root, Maßstab u); breitere Bildschirme
// sehen links und rechts mehr. Antippen oder eine Taste überspringt. data.next = [Szene, Daten].
import Phaser from 'phaser';
import { SKY, mix, pastSky } from './JumpScene.js';
import { isWinter } from '../collection.js';
import { lateBar } from '../artPack.js';
import { preloadSounds, loadBigSounds, Loop } from '../sound.js';
import { bakeLayer, frontCloud, cloudShade, cloudLight } from '../bake.js';

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t, a, b) => ease((t - a) / (b - a));
const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
// Maße der Arche in Bildeinheiten (wie in stil-tests/arche-varianten.cjs, Mitte des Bilds = 0,0)
const LIFT_X = 40, LIFT_Y = 148;           // Plattform eingeholt (Mitte des Bodens)
const ROPE_Y = 120;                        // Unterkante des Rumpfs, dort hängen die Seile
const ROPES = [-39, -27, 27, 39];          // Seile, gemessen von der Mitte der Plattform
const DECK = 14;                           // Seile enden so weit über dem Plattformboden (am Geländer)
// Berg (Gegenwart, Farben wie stil-tests/zuflucht-berg.cjs)
const ROCK = { face: 0x9F998F, dark: 0x8B857B, line: 0x7E786E, top: 0xC9C4BA, side: 0xA39D92, under: 0x7A746A };
const LEDGE_Y = 560, LEDGE_X0 = 300, LEDGE_X1 = 880, PAD_X = 720;   // kürzer (Andre, 8. Dezember 2026)
const L_DOCK = 130;                        // so weit hängt die Plattform unter dem Rumpf, wenn sie auf dem Vorsprung steht
// Elefantenvogel an Bord: Drehpunkt im Bild (Anteil) und Abstand von der Mitte des Rumpfs (Bild 40 25 570 330, Mitte 325 190)
const EB_PIVOT = [540, 226], EB = [(EB_PIVOT[0] - 40) / 570, (EB_PIVOT[1] - 25) / 330], EB_OFF = [EB_PIVOT[0] - 325, EB_PIVOT[1] - 190];
const TILT = 4;   // Grad, so weit neigt sich die Arche mit einem Endling an Bord nach vorn
const T_END = { undock: 6.6, dock: 5.9, lower: 6.6 };

export class TransitScene extends Phaser.Scene {
  constructor() { super('transit'); }
  init(data) {
    this.mode = ['undock', 'dock', 'lower'].includes(data.mode) ? data.mode : 'undock';
    this.next = data.next;
    this.isle = data.isle || null;
    this.endling = data.endling || null;
    // Eiszeit: Ivy auf der Plattform im Anorak (auch am Berg: sie ist schon für die Reise angezogen), kalte Farben, unten die Karte im Nebel
    this.winter = isWinter();
    this.liftKey = this.winter ? 'ark-lift-ivyw' : 'ark-lift-ivy';   // Endling an Bord: schaut beim Anlegen aus dem Schiff (nur der Elefantenvogel hat ein Bild)
    this.t = 0; this.done = false;
    this.rail = null; this.cloudFront = null;   // Phaser behält das Szenen-Objekt: Reste vom letzten Mal vergessen
  }
  preload() {
    preloadSounds(this);
    if (this.endling === 'elephantbird' && !this.textures.exists('ark-ebird')) this.load.svg('ark-ebird', 'art/ark-ebird.svg', { scale: 2 });
    for (const k of ['ark-hull', this.liftKey]) if (!this.textures.exists(k)) this.load.svg(k, `art/${k}.svg`, { scale: 2 });
    if (this.isle && !this.textures.exists(`view-${this.isle}`)) this.load.image(`view-${this.isle}`, `art/view-${this.isle}.png`);   // sonst schon im Wolkenloch geladen
    lateBar(this);
  }
  create() {
    const past = this.mode === 'lower';
    this.pal = past ? pastSky() : SKY.now;
    this.camY = 0;
    this.u = Math.min(this.scale.width / 1600, this.scale.height / 900);   // schon hier: die festen Teile werden passend gebacken
    this.root = this.add.container(0, 0);
    this.sky = this.add.graphics();
    this.root.add(this.sky);
    if (past) this.buildIsland(); else this.buildMountain();
    // Arche, Seile, Plattform (beim Berg steht das Geländer des Vorsprungs davor)
    this.ark = this.add.image(0, 0, 'ark-hull');
    this.ropes = this.add.graphics();
    this.lift = this.add.image(0, 0, this.liftKey);
    this.root.add([this.ark, this.ropes, this.lift]);
    // Kopf und Hals ragen am Bug über die Reling (Bild im Ausschnitt des Rumpfs, Drehpunkt am Schnitt, EB_ARK in tools/build-art.cjs)
    this.bird = this.endling === 'elephantbird' ? this.add.image(0, 0, 'ark-ebird').setOrigin(EB[0], EB[1]) : null;
    if (this.bird) this.root.addAt(this.bird, this.root.getIndex(this.ark) + 1);
    if (this.rail) this.root.add(this.rail);
    if (this.cloudFront) this.root.add(this.cloudFront);
    // vorbeiziehende Wolken vorn, im Bildschirm (wie im Zeitsprung)
    this.front = [0, 1, 2].map((i) => {
      const g = frontCloud(this, this.u * 2.3, this.pal.light, this.pal.shade);
      return { g, x: [0.05, 0.72, 0.42][i], y: [0.97, 0.93, 0.1][i], v: [0.03, 0.045, 0.018][i], s: [1.2, 1.4, 0.7][i] };
    });
    this.flash = this.add.rectangle(0, 0, 10, 10, 0xFFFFFF, 0).setOrigin(0);
    const skip = () => this.finish(true);
    this.skipCut = skip;
    document.body.classList.add('cut'); this.events.once('shutdown', () => document.body.classList.remove('cut'));   // Knöpfe unten links weg (verdeckten die Schrift, style.css)   // Tablet: Tippen in die Joystick-Hälfte (src/ui/touch.js)
    this.input.on('pointerdown', skip);
    this.input.keyboard.on('keydown', skip);
    this.scale.on('resize', this.layout, this);
    // Töne: Schiffsbrummen, Wind, das Quietschen der Winde, solange die Plattform fährt
    this.hum = new Loop('amb_ark'); this.wind = new Loop('amb_wind'); this.winch = new Loop('lift');
    this.hum.to(0.7, 1); this.wind.to(0.6, 1.5);
    this.winchOn = false;
    loadBigSounds(this);
    this.events.once('shutdown', () => { this.scale.off('resize', this.layout, this); for (const l of [this.hum, this.wind, this.winch]) l.stop(); });
    this.cameras.main.fadeIn(350, 255, 255, 255);
    this.layout();
    this.draw();
    window.__state = this; this.phase = 'play';   // für tools/screenshot.cjs (t setzen, um Zeitpunkte anzusehen)
  }
  layout() {
    const W = this.scale.width, H = this.scale.height;
    this.u = Math.min(W / 1600, H / 900);
    this.flash.setSize(W, H);
  }
  // Wolkenbuckel (wie im Zeitsprung): Schatten unten, hell oben, flacher Boden
  cloud(g, light, shade) { return cloudLight(cloudShade(g, shade), light); }
  // sichtbarer Ausschnitt in Bildeinheiten (1600 × 900 in der Mitte, breitere Bildschirme mehr), von y0 bis y1 (Kamera fährt mit)
  view(y0, y1) {
    const hw = this.scale.width / this.u / 2 + 20;
    return [800 - hw, y0, hw * 2, y1 - y0];
  }

  // ---------- Der Berg mit dem Felsvorsprung (von der Seite) ----------
  buildMountain() {
    const far = this.add.graphics(), valley = this.add.graphics(), rock = this.add.graphics();
    // ferne Berge rechts, bläulich im Dunst
    far.fillStyle(0xA9B5BF, 1).fillPoints(this.P([[700, 760], [980, 470], [1150, 560], [1380, 400], [1640, 540], [1900, 430], [2600, 620], [2600, 800], [700, 800]]), true);
    far.fillStyle(0x97A5B0, 1).fillPoints(this.P([[1180, 760], [1420, 560], [1560, 640], [1760, 520], [2050, 680], [2600, 640], [2600, 800], [1180, 800]]), true);
    // Tal mit Habitaten: Urwald, ein Glaskorridor, eine Glaskuppel, der Bach vom Wasserfall
    valley.fillStyle(0x3E7A44, 1).fillRect(-1000, 790, 3600, 900);
    for (let x = -1000, i = 0; x < 2600; x += 46, i++) {
      const r = 40 + ((i * 37) % 23), y = 800 - ((i * 53) % 30);
      valley.fillStyle([0x4F8F4A, 0x6BAA55, 0x5C9A4C][i % 3], 1).fillPoints(this.P(Array.from({ length: 7 }, (_, k) => [x + Math.cos(k / 7 * Math.PI * 2) * r, y + Math.sin(k / 7 * Math.PI * 2) * r * 0.7])), true);
    }
    valley.fillStyle(0xBFE3E0, 0.8).fillRect(980, 812, 380, 22).lineStyle(2, 0x8FB8B6, 1).strokeRect(980, 812, 380, 22);
    for (let x = 980; x <= 1360; x += 38) valley.lineStyle(2, 0x8FB8B6, 1).lineBetween(x, 812, x, 834);
    valley.fillStyle(0xCFEAE8, 0.75).fillEllipse(1560, 830, 220, 150).lineStyle(2, 0x8FB8B6, 1).strokeEllipse(1560, 830, 220, 150);
    for (const [x, h] of [[620, 120], [880, 100], [1460, 130], [1720, 110], [-200, 110]]) {   // Palmen
      valley.fillStyle(0xB87A3E, 1).fillPoints(this.P([[x - 4, 820], [x + 4, 820], [x + 14, 820 - h], [x + 8, 820 - h]]), true);
      for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55; valley.fillStyle(k % 2 ? 0x3D8A6E : 0x2F7A60, 1).fillEllipse(x + 11 + Math.cos(a) * 30, 820 - h + Math.sin(a) * 16 + 6, 62, 16); }
    }
    // Fels: eine große Wand links, die Kante kantig nach rechts
    const edge = [[-1000, -600], [330, -600], [380, -250], [350, 60], [420, 330], [430, LEDGE_Y], [470, 700], [440, 830], [-1000, 830]];
    rock.fillStyle(ROCK.face, 1).fillPoints(this.P(edge), true);
    rock.fillStyle(ROCK.dark, 1).fillPoints(this.P([[330, -600], [380, -250], [350, 60], [420, 330], [430, LEDGE_Y], [470, 700], [440, 830], [360, 830], [300, 400], [250, -600]]), true);
    // Schichten, leicht schräg, mit hängenden Ranken
    for (let y = -560; y < 830; y += 62) {
      rock.lineStyle(2, ROCK.line, 0.8).lineBetween(-1000, y + 120, 330, y);
      for (let k = 0; k < 4; k++) {
        const x = -900 + ((y * 7 + k * 331) % 1200 + 1200) % 1200, yy = y + 120 * (330 - x) / 1330;
        if (((y + k * 13) & 3) === 0) continue;
        for (let d = 0; d < 5; d++) rock.fillStyle(0x6A9A4A, 1).fillCircle(x + (d % 2) * 2, yy + 4 + d * 7, 2.6);
      }
    }
    // Wasserfall aus der Wand ins Tal
    rock.fillStyle(0x5FC2B8, 1).fillRect(-120, -600, 26, 1400).fillStyle(0x9EDDD6, 1).fillRect(-114, -600, 6, 1400);
    rock.fillStyle(0xCFEFEB, 1).fillEllipse(-107, 805, 120, 26);
    // Fenster und die Tür auf den Vorsprung: die Station im Berg
    for (const [x, y] of [[120, 300], [180, 300], [240, 300], [150, 410], [210, 410]]) rock.fillStyle(0x2E3A44, 1).fillRect(x, y, 40, 26).fillStyle(0xA9DCDC, 1).fillRect(x + 3, y + 3, 34, 20);
    rock.fillStyle(0x2E3A44, 1).fillPoints(this.P([[300, LEDGE_Y], [300, 452], [318, 436], [392, 436], [392, LEDGE_Y]]), true);
    rock.fillStyle(0x6FA3A6, 1).fillRect(308, 450, 38, LEDGE_Y - 452).fillRect(348, 450, 38, LEDGE_Y - 452);
    rock.fillStyle(0xF2C14E, 1).fillRect(306, 442, 80, 4);
    // Vorsprung: Oberseite als schmaler heller Streifen, kantige Unterseite
    const y0 = LEDGE_Y;
    rock.fillStyle(ROCK.side, 1).fillPoints(this.P([[LEDGE_X0, y0], [LEDGE_X1, y0], [LEDGE_X1 - 20, y0 + 40], [780, y0 + 90], [600, y0 + 120], [470, y0 + 150], [430, y0 + 60]]), true);
    rock.fillStyle(ROCK.under, 1).fillPoints(this.P([[LEDGE_X1 - 20, y0 + 40], [780, y0 + 90], [600, y0 + 120], [470, y0 + 150], [520, y0 + 100], [660, y0 + 70]]), true);
    rock.lineStyle(2, ROCK.line, 0.8).lineBetween(LEDGE_X0 + 40, y0 + 34, LEDGE_X1 - 30, y0 + 30);
    rock.fillStyle(ROCK.top, 1).fillPoints(this.P([[LEDGE_X0, y0 - 14], [LEDGE_X1 - 14, y0 - 14], [LEDGE_X1, y0], [LEDGE_X0, y0]]), true);
    // Landekreis (flach von der Seite) und ein paar Farne
    rock.fillStyle(0xD8D4CC, 1).fillEllipse(PAD_X, y0 - 6, 220, 14).fillStyle(0xF4F1EA, 1).fillEllipse(PAD_X, y0 - 8, 206, 11);
    rock.lineStyle(3, 0xE07A5F, 1).strokeEllipse(PAD_X, y0 - 8, 84, 5);
    for (const x of [450, 840]) for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.45; rock.lineStyle(4, 0x5C9A4C, 1).lineBetween(x, y0 - 10, x + Math.cos(a) * 34, y0 - 10 + Math.sin(a) * 26); }
    // alles Feste in ein Bild (src/bake.js), sonst ruckelt es auf dem Tablet
    const hh = this.scale.height / this.u / 2 + 20;
    this.root.add(bakeLayer(this, [far, valley, rock], this.view(450 - hh, 450 + hh), this.u));
    // Glasgeländer an der Vorderkante: vor der Plattform
    const rail = this.add.graphics();
    this.rail = rail;
    this.rail.fillStyle(0xBFE3E0, 0.45).fillRect(LEDGE_X0 + 110, y0 - 34, LEDGE_X1 - LEDGE_X0 - 124, 30);
    this.rail.lineStyle(3, 0x8FB8B6, 1).lineBetween(LEDGE_X0 + 110, y0 - 34, LEDGE_X1 - 14, y0 - 34);
    for (let x = LEDGE_X0 + 110; x <= LEDGE_X1 - 14; x += 60) this.rail.lineStyle(3, 0x8FB8B6, 1).lineBetween(x, y0 - 34, x, y0 - 4);
    this.rail = bakeLayer(this, [rail], [LEDGE_X0 + 100, y0 - 40, LEDGE_X1 - LEDGE_X0 - 100, 40], this.u);
  }

  // ---------- Über der Insel: Wolkenmeer, darunter Meer und die gewählte Insel ----------
  buildIsland() {
    const g = this.add.graphics(), P = this.pal, back = [g];
    // Eiszeit: kein Meer, unten Nebel im Ton der Karte (das Kartenbild hat ihn als Hintergrund)
    const [sea1, sea2] = this.winter ? [0xE1E8EC, 0xE9EDEE] : [0x9FD8D0, 0x3A968F];
    // unter den Wolken: dunstig, dann Meer
    // (das Inselbild hat genau dieses Meer als Hintergrund, 0x3A968F: ab seiner Oberkante muss es schon so sein)
    g.fillGradientStyle(P.bot, P.bot, sea1, sea1, 1).fillRect(-1000, 860, 3600, 120);
    g.fillGradientStyle(sea1, sea1, sea2, sea2, 1).fillRect(-1000, 979, 3600, 200);
    g.fillStyle(sea2, 1).fillRect(-1000, 1178, 3600, 1400);
    if (!this.winter) for (let i = 0; i < 40; i++) g.fillStyle(0xFFFFFF, 0.18).fillRect(-900 + ((i * 397) % 3400), 1250 + ((i * 131) % 700), 30 + (i % 3) * 16, 3);   // Glitzern
    const key = this.isle && `view-${this.isle}`;
    if (key && this.textures.exists(key)) {
      const img = this.add.image(800, 1560, key), w = 1000;
      img.setDisplaySize(w, w * img.height / img.width);
      back.push(img);
    } else g.fillStyle(0xE9D3A0, 1).fillEllipse(800, 1560, 760, 300).fillStyle(0x5C9A4C, 1).fillEllipse(800, 1545, 660, 250);
    // Wolkenmeer: oben Buckel, unten eine gewellte Unterseite im Schatten. Die hintere Schicht liegt hinter der
    // Plattform, die vordere davor (die Plattform taucht hindurch, die vordere kommt in create nach der Plattform dazu).
    const layer = (y0, thick, light, shade, seed) => {
      const c = this.add.container(0, 0), body = this.add.graphics();
      for (let x = -1200, i = 0; x < 2800; x += 52, i++) body.fillStyle(shade, 1).fillCircle(x, y0 + thick, 26 + ((i * seed) % 4) * 4);
      body.fillStyle(light, 1).fillRect(-1300, y0 - 16, 4200, thick + 4);
      for (let x = -1200, i = 0; x < 2800; x += 52, i++) body.fillStyle(light, 1).fillCircle(x + 26, y0 + thick - 6, 22 + ((i * seed) % 3) * 4);
      c.add(body);
      for (let x = -1200, i = 0; x < 2800; x += 150, i++) c.add(this.cloud(this.add.graphics(), light, shade).setPosition(x + ((i * seed) % 60), y0 + 4).setScale(1.2 + ((i * seed) % 5) * 0.1));
      return c;
    };
    back.push(layer(790, 50, mix(P.light, P.shade, 0.35), P.shade, 3));
    // fest: in zwei Bilder backen (src/bake.js), hinten bis ganz unten (die Kamera fährt bis etwa 1000 hinunter), vorn das Wolkenband
    const hh = this.scale.height / this.u / 2 + 20;
    this.root.add(bakeLayer(this, back, this.view(660, 1460 + hh), this.u));
    this.cloudFront = bakeLayer(this, [layer(880, 70, P.light, P.shade, 5)], this.view(760, 1000), this.u);
  }
  P(a) { return a.map(([x, y]) => new Phaser.Math.Vector2(x, y)); }

  update(time, deltaMs) {
    if (this.done) return;
    const dt = Math.min(0.12, deltaMs / 1000);   // auch bei wenigen Bildern pro Sekunde (Tablet) etwa in Echtzeit
    this.t += dt;
    this.draw();
    for (const l of [this.hum, this.wind, this.winch]) l.update(dt);
    if (this.t >= T_END[this.mode]) this.finish(false);
  }

  // Ablauf je Art: Lage der Arche (x, y, Maßstab s, Blickrichtung dir) und wie weit die Plattform hängt (L)
  pose(t) {
    const bob = Math.sin(t * 2.2) * 5;
    if (this.mode === 'undock') {
      // Plattform mit Ivy fährt hoch, kurz warten, dann steigt die Arche, dreht weg und wird klein in der Ferne
      const L = L_DOCK * (1 - seg(t, 0.5, 2.4)), go = lin(t, 2.8, T_END.undock), k = go * go;
      return { x: PAD_X - LIFT_X + k * 700, y: LEDGE_Y - 6 - LIFT_Y - L_DOCK - seg(t, 2.6, 3.4) * 30 - k * 150 + bob * Math.min(1, t), s: 1 - k * 0.82, dir: 1, L, winch: t > 0.5 && t < 2.4 };
    }
    if (this.mode === 'dock') {
      // aus der Ferne rechts heran (Bug voran, also nach links), langsamer werden, halten, Plattform senkt sich
      const k = 1 - (1 - lin(t, 0, 3.4)) ** 2.2, L = L_DOCK * 0.6 * seg(t, 3.7, T_END.dock);
      return { x: PAD_X + LIFT_X + (1 - k) * 760, y: LEDGE_Y - 6 - LIFT_Y - L_DOCK - (1 - k) * 170 + bob, s: 0.2 + k * 0.8, dir: -1, L, winch: t > 3.7 };
    }
    // lower: die Arche schwebt, die Plattform löst sich und sinkt durch die Wolken, die Kamera folgt
    const L = 1080 * lin(t, 0.8, T_END.lower) ** 1.5;
    return { x: 800, y: 230 + bob, s: 1, dir: 1, L, winch: t > 0.8 };
  }

  draw() {
    const W = this.scale.width, H = this.scale.height, u = this.u, t = this.t;
    const p = this.pose(t), s = p.s;
    // Endling an Bord (Andre): so schwer, dass die Arche vorn etwas tiefer hängt (Bug nach unten); Punkte am Rumpf drehen mit,
    // Seile und Plattform hängen weiter senkrecht
    const tilt = this.endling ? p.dir * TILT * Math.PI / 180 : 0, ct = Math.cos(tilt), st = Math.sin(tilt);
    const rot = (x, y) => ({ x: p.x + (x - p.x) * ct - (y - p.y) * st, y: p.y + (x - p.x) * st + (y - p.y) * ct });
    const top = rot(p.x + p.dir * LIFT_X * s, p.y + ROPE_Y * s);
    const lx = top.x, ly = top.y + (LIFT_Y + p.L - ROPE_Y) * s;
    // Kamera (nur beim Herablassen): folgt der Plattform nach unten
    if (this.mode === 'lower') this.camY = Math.max(0, ly - 470);
    this.root.setScale(u).setPosition(W / 2 - 800 * u, H / 2 - 450 * u - this.camY * u);
    // Himmel (in Weltkoordinaten, damit er beim Hinunterfahren mitgeht)
    const S = this.pal;
    this.sky.clear().fillGradientStyle(S.top, S.top, S.mid, S.mid, 1).fillRect(-1000, -800, 3600, 1300)
      .fillGradientStyle(S.mid, S.mid, S.bot, S.bot, 1).fillRect(-1000, 499, 3600, 400);
    this.ark.setPosition(p.x, p.y).setScale(s / 2).setFlipX(p.dir < 0).setRotation(tilt);
    if (this.bird) {
      // wippt mit dem Schiff, schaut sich ab und zu um (kurzes Kopfnicken)
      const nod = Math.max(0, Math.sin(t * 1.3 - 1)) ** 6 * 7;
      const b = rot(p.x + p.dir * EB_OFF[0] * s, p.y + EB_OFF[1] * s);
      this.bird.setPosition(b.x, b.y).setScale(s / 2).setFlipX(p.dir < 0)
        .setOrigin(p.dir < 0 ? 1 - EB[0] : EB[0], EB[1]).setAngle(p.dir * (TILT + Math.sin(t * 1.8) * 2.5 + nod));
    }
    this.lift.setPosition(lx, ly).setScale(s / 2).setFlipX(p.dir < 0);
    const r = this.ropes.clear();
    for (const o of ROPES) { const q = rot(p.x + p.dir * LIFT_X * s + o * s, p.y + ROPE_Y * s); r.lineStyle(Math.max(1, 1.4 * s), 0x5A4632, 1).lineBetween(q.x, q.y, lx + o * s, ly - DECK * s); }
    if (p.winch !== this.winchOn) { this.winchOn = p.winch; this.winch.to(p.winch ? 1 : 0, p.winch ? 0.3 : 0.6); }
    for (const c of this.front) c.g.setPosition(((c.x + t * c.v) % 1.3 - 0.15) * W, c.y * H).setScale(c.s * u * 1.6 / c.g.k);
    const end = T_END[this.mode];
    this.flash.setFillStyle(0xFFFFFF, seg(t, end - 0.5, end));
  }

  finish(skipped) {
    if (this.done) return;
    this.done = true;
    const go = () => this.scene.start(...this.next);
    if (!skipped) { go(); return; }
    this.tweens.add({ targets: this.flash, fillAlpha: 1, duration: 220, onComplete: go });
  }
}
