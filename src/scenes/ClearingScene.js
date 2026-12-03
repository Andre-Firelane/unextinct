import Phaser from 'phaser';
import { viewZoom } from '../view.js';
import { radio } from '../ui/radio.js';
import { setAction, removeAction } from '../ui/actionHint.js';
import { Belt } from '../ui/belt.js';
import { t } from '../text.js';
import { Roster } from '../ui/roster.js';
import { MAPS, MAP_ID } from '../maps.js';

// Lichtung auf Mauritius (Karte aus src/maps.js: kleine Übungsinsel oder große Insel). Aufzug fährt herunter. Ruf aufnehmen,
// Tiere rufen, sie folgen als Schlange, alle auf die Plattform, hochfahren. Ablauf wie in stil-tests/fang-szene.gif.
// Die Schildkröte ist scheu (zieht sich zurück, wenn man zu nah kommt): mit dem Futterbeutel aus dem Werkzeuggürtel
// eine Frucht hinlegen, sie kommt heraus und frisst, und solange sie frisst, lässt sie sich aufnehmen und fangen.
// Ohne Werkzeug geht es mit Geduld: lange still in ihrer Nähe stehen, dann grast sie von selbst.
// Welt-Einheiten = SVG-Einheiten der Grafiken (Raster 64x32), Kamera zeigt etwa 360 davon in der Höhe.

const FPS = 25;                         // Bildrate aller Animationen (wie in den Vorschau-GIFs)
const CADENCE = 1.9;                    // Schrittzyklen pro Sekunde beim Laufen. Fest statt an die Strecke gekoppelt: Bei den
                                        // kurzen Kinderbeinen gäbe das Trippelschritte; die Füße gleiten dafür ein wenig.
const SPEED = 72;                       // Laufen, Welt-Pixel pro Sekunde
// Plattform am Nordrand der Karte: die Seile gehen nach oben übers Wasser statt quer über die Spielfläche.
// LIFT (Mitte der Plattform-Oberseite), G_START, GATE, LIFT_SPOTS und ANIMALS hängen von der Karte ab (setMap).
const LIFT_W = 66, LIFT_H = 33, LIFT_TOP = -380;
let LIFT, G_START, GATE, LIFT_SPOTS, ANIMALS;
function setMap(cfg, md) {
  LIFT = cfg.lift || md.lift;
  G_START = { x: LIFT.x + 36, y: LIFT.y + 5 };       // ihr Platz auf der Plattform beim Ankommen
  // Tor in der Reling vorn links (zur Insel hin), wie in stil-tests/fx.cjs; nur dort kommt man auf die Plattform
  GATE = [{ x: LIFT.x - 66 + 66 * 0.3, y: LIFT.y + 33 * 0.3 }, { x: LIFT.x - 66 + 66 * 0.75, y: LIFT.y + 33 * 0.75 }];
  // Plätze auf der Plattform (relativ zur Mitte): Schildkröten hinten, Dodos vorn
  const at = (dx, dy) => ({ x: LIFT.x + dx, y: LIFT.y + dy });
  LIFT_SPOTS = { tortoise: [at(-20, -11), at(12, -19)], dodo: [at(34, 13), at(28, -9), at(4, 14)], skink: [at(30, 10), at(36, -8), at(2, 16)] };
  ANIMALS = typeof cfg.animals === 'function' ? cfg.animals(md.spots) : cfg.animals;
}
const RAMP_T = 0.5;                     // so lange klappt die Rampe auf bzw. zu
// Figuren und Tiere kleiner als in den Stil-Tests gezeichnet; Raster, Insel und Aufzug bleiben gleich.
// Alles, was an einer Figur hängt (Antenne, Noten, Schrittlänge, Abstände), rechnet mit CS.
const CS = 0.8;
const REC_TIME = 3.9;                   // Dauer des Aufnahme-Rituals
const REC_CALLS = [0.15, 1.45, 2.75];   // dann ruft das Tier
const TEAL = 0x2E7C74;
const SLIDE_ANGLES = [15, 30, 45, 60, 75];   // so weit abgedreht probiert sie, an einer Kante entlangzugleiten
const MAX_FRUIT = 3;                    // so viele Früchte liegen höchstens gleichzeitig

// Werte je Art (in Zeichen-Einheiten, im Spiel mal CS). head: Kopf vorn/hinten (für Klangband und Ruf-Punkte),
// arcs/note/ring: wo Rufbögen, Noten und der Aufnahme-Ring sitzen; size: Länge in der Schlange
const SPECIES = {
  dodo: {
    near: 74, touch: 30, tapR: 30, tapH: 24, size: 54, follow: SPEED * 1.3,
    head: { front: [-10, -52], back: [11, -54] }, arcs: [30, -50], note: [4, -74], ring: [2, -74],
    arcsKey: 'fx-arcsBlue', noteKey: 'fx-noteBlue', ringKey: 'fx-progress', stream: 0x4C5D72,
  },
  tortoise: {
    near: 92, touch: 46, tapR: 40, tapH: 26, size: 74, follow: SPEED * 1.3, block: 22, maxCadence: 2.2,
    head: { front: [-54, -28], back: [38, -28] }, arcs: [60, -30], note: [-6, -70], ring: [-6, -70],
    arcsKey: 'fx-arcsTort', noteKey: 'fx-noteTort', ringKey: 'fx-progressTort', stream: 0x7A6448,
  },
  skink: {
    near: 80, touch: 46, tapR: 34, tapH: 10, size: 64, follow: SPEED * 1.3, maxCadence: 2.6,
    head: { front: [-26, -14], back: [26, -16] }, arcs: [44, -16], note: [-10, -44], ring: [-10, -44],
    arcsKey: 'fx-arcsSkink', noteKey: 'fx-noteSkink', ringKey: 'fx-progressSkink', stream: 0x6B6A2E,
  },
};
// Riesenskink: wohnt in einer Felsspalte, sonnt sich bei Sonne auf dem Felsen daneben
const SK_OUT = [1, 3.5];                // so viele Sekunden nach Sonnenbeginn kommt er heraus
const SK_WARM = 6;                      // so lange ist er wachsam, dann döst er
const SK_FLEE = 92;                     // so nah, und ein wachsamer Skink flitzt zurück ins Loch (ohne Leise-Sohlen)
const SK_CRAWL = 26;                    // Tempo beim Herauskriechen
const ROCK_TOP = 6;                     // Höhe der Felsoberseite
// Wetter „wechselhaft“: Sonne ist der Normalzustand, ab und zu ziehen Wolken auf
const CLOUDY = [22, 32], SUNNY = [38, 55], FIRST_CLOUD = 16, FADE_W = 2.2;
// Schildkröte
const SHY = 72;                         // so nah, und sie zieht sich zurück …
const SHY_WALK = 46;                    // … auf dem Weg zum Futter erst bei diesem Abstand
const CALM = 2.4;                       // so lange Abstand, bis sie wieder herausschaut (mit Futter in der Nähe kürzer)
const SMELL = 140;                      // so weit riecht sie Futter
const T_WALK = 16;                      // ihr Tempo zum Futter
const EAT = 7;                          // so lange frisst sie an einer Frucht
const PATIENCE = 15;                    // so lange still in ihrer Nähe stehen (ohne Werkzeug), dann grast sie
const PATIENCE_R = 180;                 // „in ihrer Nähe“
const GRAZE = 9;

const easeIn = (x) => Math.pow(x, 2.2);
const easeOut = (x) => 1 - Math.pow(1 - x, 2.2);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export class ClearingScene extends Phaser.Scene {
  constructor() { super('clearing'); }

  preload() {
    const art = this.registry.get('art');
    const RES = this.registry.get('RES');
    for (const name of Object.keys(art.sheets)) if (!this.textures.exists(name)) this.load.svg(name, `art/${name}.svg`, { scale: RES });
    for (const c of art.maps[MAP_ID].chunks) if (!this.textures.exists(c.key)) this.load.svg(c.key, `art/${c.key}.svg`, { scale: Math.min(RES, 2) });
  }

  create() {
    this.art = this.registry.get('art');
    this.RES = this.registry.get('RES');
    this.S = this.art.sheets;
    for (const [name, m] of Object.entries(this.S)) {
      const tex = this.textures.get(name), R = this.RES;
      if (tex.has(0)) continue;
      for (let i = 0; i < m.N; i++) tex.add(i, 0, (i % 12) * m.CW * R, Math.floor(i / 12) * m.CH * R, m.CW * R, m.CH * R);
    }
    const isl = this.art.maps[MAP_ID];
    setMap(MAPS[MAP_ID], isl);
    this.isl = isl;
    this.N = isl.N;
    this.land = isl.land;
    this.height = isl.height || null;           // 1 = Plateau (eine niedrige Stufe, isl.E Weltpixel)
    this.E = isl.E || 16;
    this.rampMap = new Map((isl.ramps || []).map((r) => [r.tx * this.N + r.ty, r.dir]));
    this.blocks = [];

    // Boden (in Stücken)
    for (const c of isl.chunks) this.add.image(c.x, c.y, c.key).setOrigin(0, 0).setScale(1 / Math.min(this.RES, 2)).setDepth(-1e5);

    // Höhenstufe: Plateau-Kacheln vor den Figuren dahinter, Rampen flach unter den Figuren darauf.
    // Lavaseen glühen (ein- und ausgeblendetes Glühen darüber, siehe drawLife)
    this.lavaGlow = [];
    for (const q of isl.high || []) {
      this.sprite(isl.tileHigh, q.f, q.x, q.y).setDepth(q.y);
      if (q.lava) this.lavaGlow.push(this.sprite('tile-lava-glow', 0, q.x, q.y).setDepth(q.y + 0.5).setAlpha(0));
    }
    for (const q of isl.ramps || []) this.sprite(isl.tileRamp, q.f, q.x, q.y).setDepth(q.y - 16);

    // Objekte
    this.palms = [];
    for (const p of isl.props) {
      // keine Grasbüschel auf der Plattform oder der Rampe davor
      if (p.kind === 'tuft' && (this.inLift(p, 1.15) || Math.hypot(p.x - (GATE[0].x + GATE[1].x) / 2 + 13, (p.y - (GATE[0].y + GATE[1].y) / 2 - 6) * 2) < 40)) continue;
      const img = this.sprite(p.key, p.frame || 0, p.x, p.y);
      if (p.scale) img.setScale(p.scale / this.RES);
      if (p.flip) img.setFlipX(true);
      img.setDepth(p.y);
      if (p.high) img.setY(p.y - this.E).setDepth(p.y + 34);    // auf dem Plateau
      if (p.kind === 'palm') { img.phase = Math.floor((p.phase || 0) * 24); this.palms.push(img); }
      if (p.block) this.blocks.push({ x: p.x + p.block.x, y: p.y + p.block.y, r: p.block.r });
    }

    // Aufzug: Boden + hintere Seile (unter den Figuren), Geländer vorn (über den Figuren)
    this.liftH = LIFT_TOP;
    this.liftShadow = this.sprite('fx-liftShadow', 0, LIFT.x, LIFT.y).setDepth(-9e4);
    this.liftBack = this.sprite('fx-liftBack', 0, LIFT.x, LIFT.y).setDepth(LIFT.y - LIFT_H);
    this.liftFront = this.sprite('fx-liftFront', 0, LIFT.x, LIFT.y).setDepth(LIFT.y + LIFT_H);
    this.liftRamp = this.sprite('fx-liftRamp', 0, LIFT.x, LIFT.y);
    this.ramp = 0;                      // 0 hochgeklappt … 1 offen

    // Forscherin
    this.girl = { x: G_START.x, y: G_START.y, back: false, mirror: false, anim: 'idle', frame: 0, walkAcc: 0, still: 0,
      img: this.sprite('girl-idle', 0, G_START.x, G_START.y).setScale(CS / this.RES), trail: [{ x: G_START.x, y: G_START.y }] };
    // Tiere
    this.animals = ANIMALS.map((a, i) => ({
      i, sp: a.sp, S: SPECIES[a.sp], x: a.x, y: a.y, home: { x: a.x, y: a.y }, state: 'wild', back: false, mirror: !!a.mirror,
      walkAcc: 0, wander: null, nextWander: 2 + 2.5 * i, trail: [{ x: a.x, y: a.y }],
      mode: a.sp === 'skink' ? 'hidden' : 'rest', hideT: 0, calmT: 0, eatT: 0, fruit: null, patience: 0,
      rock: a.rock || null, seen: a.sp === 'skink' ? 0 : 1, lift: 0,
      img: this.sprite(`${a.sp}-idle`, 0, a.x, a.y).setScale(CS / this.RES),
    }));
    this.followers = [];                // vorn = direkt hinter ihr
    this.recorded = {};                 // Ruf der Art schon aufgenommen?
    this.recProgress = {};
    this.seq = null;                    // laufender Ablauf (aufnehmen, Note, fangen)
    this.phase = 'descend';             // descend → open (Rampe) → play → close (Rampe) → rise → done
    this.phaseT = 0;
    this.leftLift = false;
    this.hintGiven = false;
    this.onLiftStill = 0;
    this.fruits = [];
    this.told = {};                     // welche Funksprüche schon kamen

    this.setupLife();

    // Effekte: jedes Bild neu aus einem Vorrat von Bildern
    this.fxPool = [];
    this.fxUsed = 0;
    this.links = this.add.graphics().setDepth(1e5);

    // Kamera
    const cam = this.cameras.main;
    cam.setBackgroundColor(isl.deep || '#3A968F');
    this.camTarget = { x: G_START.x, y: G_START.y - 40 };
    this.fitCamera();
    cam.centerOn(this.camTarget.x, this.camTarget.y);
    const onResize = () => this.fitCamera();
    this.scale.on('resize', onResize);

    // Werkzeuggürtel
    this.belt = new Belt((held) => this.onTool(held), MAPS[MAP_ID].tools || ['food']);
    // Wetter: Sonne ist normal; „wechselhaft“ = ab und zu Wolken (beginnt bewölkt, damit man den ersten Sonnenmoment sieht)
    this.weather = MAPS[MAP_ID].weather === 'changeable' ? { sun: false, t: 0, next: FIRST_CLOUD, k: 1 } : { sun: true, k: 0 };
    this.cloudVeil = this.add.rectangle(0, 0, 10, 10, 0x55606A).setScrollFactor(0).setOrigin(0).setDepth(1.05e5).setAlpha(0);
    this.cloudShade = this.add.graphics().setDepth(-9e4);
    // HUD oben links: Tierarten dieser Karte mit „gerettet / vorhanden“
    this.totals = {};
    for (const a of this.animals) this.totals[a.sp] = (this.totals[a.sp] || 0) + 1;
    this.roster = new Roster(this.totals);

    // Steuerung: Tasten (WASD/Pfeile, E/Leertaste, Q, 1–5) oder tippen/halten zum Hinlaufen
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE,Q,ESC,ONE,TWO,THREE,FOUR,FIVE');
    this.actionQueued = false;          // Aktionsknopf (Touch) gedrückt
    this.tapAnimal = null;              // angetipptes Tier: beim Ankommen gilt das wie die Aktionstaste
    this.target = null;
    this.blockedT = 0;
    this.input.on('pointerdown', (p) => this.pointTo(p));
    this.input.on('pointermove', (p) => { if (p.isDown && !this.beltClosedByTap) this.pointTo(p, true); });
    this.input.on('pointerup', () => { this.beltClosedByTap = false; });

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      removeAction();
      this.belt.destroy();
      this.roster.destroy();
    });
    window.__state = this;
  }

  fitCamera() {
    const cam = this.cameras.main;
    cam.setZoom(viewZoom());
    const gb = this.art.maps[MAP_ID].bounds;
    cam.setBounds(gb.x + 60, gb.y + 40, gb.w - 120, gb.h - 80);
  }

  sprite(key, frame, x, y) {
    const m = this.S[key];
    return this.add.image(x, y, key, frame).setOrigin(m.FX / m.CW, m.FY / m.CH).setScale(1 / this.RES);
  }

  // Bild eines Bogens zeigen. Phaser spiegelt um die Mitte des Bildfelds, nicht um den Fußpunkt: liegt der Fußpunkt
  // nicht in der Mitte, rutscht die gespiegelte Figur zur Seite. flipOff gleicht das aus (siehe at()).
  show(img, key, frame, mirror) {
    const m = this.S[key];
    if (img.texture.key !== key) img.setTexture(key);
    img.setFrame(((Math.floor(frame) % m.N) + m.N) % m.N);
    img.setOrigin(m.FX / m.CW, m.FY / m.CH);
    img.setFlipX(!!mirror);
    img.flipOff = mirror ? (2 * m.FX - m.CW) * img.scaleX * this.RES : 0;
  }
  // Bild so setzen, dass sein Fußpunkt (auch gespiegelt) genau auf x/y liegt
  at(img, x, y) { return img.setPosition(x + (img.flipOff || 0), y); }

  fx(key, frame, x, y, mirror = false, alpha = 1, depth = 9e4) {
    let img = this.fxPool[this.fxUsed];
    if (!img) { img = this.add.image(0, 0, key, 0).setScale(CS / this.RES); this.fxPool.push(img); }
    this.fxUsed++;
    this.show(img, key, frame, mirror);
    this.at(img, x, y).setAlpha(alpha).setDepth(depth).setVisible(true);
  }

  // ---------- Welt ----------
  onLand(x, y) {
    const a = (y - 16) / 16, b = x / 32;
    const tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2);
    if (tx < 0 || ty < 0 || tx >= this.N || ty >= this.N) return false;
    return this.land[tx * this.N + ty] === 1;
  }
  // Höhe des Bodens an einer Stelle (0 unten, E auf dem Plateau, dazwischen auf Rampen)
  elev(x, y) {
    if (!this.height) return 0;
    const a = (y - 16) / 16, b = x / 32, fx = (a + b) / 2, fy = (a - b) / 2;
    const tx = Math.round(fx), ty = Math.round(fy);
    if (tx < 0 || ty < 0 || tx >= this.N || ty >= this.N) return 0;
    const i = tx * this.N + ty;
    if (this.height[i]) return this.E;
    const r = this.rampMap.get(i);
    if (r === 'x') return this.E * Math.max(0, Math.min(1, 0.5 - (fx - tx)));
    if (r === 'y') return this.E * Math.max(0, Math.min(1, 0.5 - (fy - ty)));
    return 0;
  }
  // Lava (Lavasee im Krater): nicht begehbar
  onLava(x, y) {
    if (!this.isl.lava) return false;
    const a = (y - 16) / 16, b = x / 32, tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2);
    return tx >= 0 && ty >= 0 && tx < this.N && ty < this.N && this.isl.lava[tx * this.N + ty] === 1;
  }
  walkable(x, y, pad = 7, who = null) {
    // Lava: mit etwas Abstand, sonst steht sie optisch mit den Füßen im Lavasee
    for (const [dx, dy] of [[0, 0], [-18, 0], [18, 0], [0, -9], [0, 9], [-12, -6], [12, 6], [-12, 6], [12, -6]]) if (this.onLava(x + dx, y + dy)) return false;
    if (!this.onLand(x, y) || !this.onLand(x - 10, y) || !this.onLand(x + 10, y) || !this.onLand(x, y - 5) || !this.onLand(x, y + 5)) return false;
    for (const b of this.blocks) if (Math.hypot(x - b.x, (y - b.y) * 2) < b.r + pad) return false;
    // Stufe: kein Sprung in der Höhe (hinauf und hinunter nur über Rampen)
    if (who && Math.abs(this.elev(x, y) - this.elev(who.x, who.y)) > 6) return false;
    // Reling der Plattform: hinein oder hinaus nur durchs Tor
    if (who === this.girl && this.inLift(who, 0.97) !== this.inLift({ x, y }, 0.97) && !this.atGate({ x, y }) && !this.atGate(who)) return false;
    // große Tiere (Schildkröte) sind ein Hindernis für Helena, solange sie wild sind
    if (who === this.girl) {
      for (const a of this.animals) {
        if (!a.S.block || a.state !== 'wild') continue;
        const now = Math.hypot(a.x - who.x, (a.y - who.y) * 2), next = Math.hypot(a.x - x, (a.y - y) * 2);
        if (next < a.S.block * CS * 2 && next < now) return false;     // weg von ihr geht immer
      }
    }
    return true;
  }
  inLift(p, f = 0.78) { return Math.abs(p.x - LIFT.x) / LIFT_W + Math.abs(p.y - LIFT.y) / LIFT_H < f; }
  // nah genug am Tor (Abstand zur Torlinie), um durch die Reling zu gehen
  atGate(p) {
    const [a, b] = GATE, vx = b.x - a.x, vy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(p.x - (a.x + vx * t), p.y - (a.y + vy * t)) < 9 && t > 0.08 && t < 0.92;
  }

  // Zeichenreihenfolge: nach Fußpunkt, aber vor/hinter dem Aufzug-Geländer richtig
  depthOf(p) {
    const e = this.elev(p.x, p.y);
    if (e > 0) return p.y + 34 * (e / this.E);       // auf Plateau oder Rampe: vor der eigenen Kachel
    const dx = Math.abs(p.x - LIFT.x), dy = p.y - LIFT.y;
    if (dx < LIFT_W + 16) {
      const edge = LIFT_H * Math.max(0, 1 - dx / LIFT_W);
      if (this.inLift(p, 1)) return Phaser.Math.Clamp(p.y, LIFT.y - LIFT_H + 0.5, LIFT.y + LIFT_H - 0.5);
      if (dy > -edge && dy > 0) return Math.max(p.y, LIFT.y + LIFT_H + 0.5);
      if (dy < edge && dy < 0) return Math.min(p.y, LIFT.y - LIFT_H - 0.5);
    }
    return p.y;
  }

  // ---------- Steuerung ----------
  pointTo(p, drag = false) {
    if (this.phase !== 'play') return;
    // offener Gürtel: Tippen ins Bild schließt ihn nur
    if (!drag && this.belt.isOpen) { this.belt.close(); this.beltClosedByTap = true; return; }
    let w = this.cameras.main.getWorldPoint(p.x, p.y);
    w = { x: w.x, y: w.y };
    if (this.height) {
      const up = { x: w.x, y: w.y + this.E };
      if (this.elev(up.x, up.y) > this.E * 0.5) w = up;            // auf ein Plateau (oder den oberen Teil einer Rampe) getippt
    }
    this.tapAnimal = null;
    if (!drag) {
      // auf ein Tier getippt: hinlaufen. Ist es bereit, gilt das Ankommen wie die Aktionstaste;
      // ist der Ruf schon aufgenommen, läuft sie bis zu ihm (das fängt es).
      const a = this.animals.find((a) => a.state === 'wild' && Math.hypot(w.x - a.x, w.y - (a.y - this.elev(a.x, a.y) + (w.y - w.y) - a.S.tapH * CS)) < a.S.tapR + this.E);
      if (a) {
        const g = this.girl, l = Math.max(1, dist(g, a));
        const stop = this.recorded[a.sp] && this.isReady(a) ? a.S.touch * 0.4 : a.S.near * 0.65;
        const k = Math.min(1, stop * CS / l);
        this.setTarget({ x: a.x + (g.x - a.x) * k, y: a.y + (g.y - a.y) * k });
        this.tapAnimal = a;
        return;
      }
    }
    this.setTarget({ x: w.x, y: w.y });
  }

  // Ziel setzen (Antippen): Weg suchen um Büsche, Palmen, Steine und die Reling herum (über die Rampe), dann als
  // Wegpunkte ablaufen. Ohne gefundenen Weg geht sie geradeaus, so weit es geht.
  setTarget(p, replan = false) {
    if (!replan) this.replans = 0;
    const path = this.findPath(this.girl, p);
    if (path && path.length) { this.target = path.shift(); this.route = path; }
    else { this.target = p; this.route = []; }
  }

  // ---------- Wegsuche ----------
  // Raster aus 16-px-Zellen über die ganze Karte; Zellen werden beim ersten Gebrauch geprüft und gemerkt
  gridCell(x, y) { const G = this.grid; return [Math.floor((x - G.x0) / G.s), Math.floor((y - G.y0) / G.s)]; }
  cellPos(i, j) { const G = this.grid; return { x: G.x0 + (i + 0.5) * G.s, y: G.y0 + (j + 0.5) * G.s }; }
  passable(i, j) {
    const G = this.grid;
    if (i < 0 || j < 0 || i >= G.w || j >= G.h) return false;
    const k = j * G.w + i;
    if (G.c[k] === 0) {
      const q = this.cellPos(i, j);
      let ok = this.walkable(q.x, q.y, 9);
      // Abstand zu Höhenkanten (Klippe, Seiten der Rampe): sonst führt der Weg über eine Ecke, an der man abrutscht
      if (ok && this.height) {
        const e = this.elev(q.x, q.y);
        for (const [dx, dy] of [[9, 0], [-9, 0], [0, 6], [0, -6], [7, 4], [-7, 4], [7, -4], [-7, -4]]) if (Math.abs(this.elev(q.x + dx, q.y + dy) - e) > 5) ok = false;
      }
      G.c[k] = ok ? 1 : 2;
    }
    return G.c[k] === 1;
  }
  // Schritt von a nach b erlaubt? (Reling nur am Tor)
  stepOK(a, b, maxRise = 9) {
    if (Math.abs(this.elev(a.x, a.y) - this.elev(b.x, b.y)) > maxRise) return false;
    return this.inLift(a, 0.97) === this.inLift(b, 0.97) || this.atGate(a) || this.atGate(b);
  }
  clearLine(a, b) {
    const n = Math.ceil(dist(a, b) / 2);                  // fein prüfen: so fein wie die Schritte beim Laufen
    const l = Math.max(1, dist(a, b)), px = -(b.y - a.y) / l * 6, py = (b.x - a.x) / l * 6;   // seitlich: Körperbreite
    let prev = a;
    for (let i = 1; i <= n; i++) {
      const q = { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n };
      if (!this.walkable(q.x, q.y, 8) || !this.stepOK(prev, q, 5)) return false;
      // nicht dicht an einer Klippenkante entlang (sonst rutscht sie beim Laufen hinunter oder bleibt hängen)
      if (this.height) {
        const e = this.elev(q.x, q.y);
        if (Math.abs(this.elev(q.x + px, q.y + py) - e) > 5 || Math.abs(this.elev(q.x - px, q.y - py) - e) > 5) return false;
      }
      prev = q;
    }
    return true;
  }
  findPath(from, to) {
    if (!this.grid) {
      const b = this.isl.bounds, sz = 16;
      this.grid = { x0: b.x, y0: b.y, s: sz, w: Math.ceil(b.w / sz), h: Math.ceil(b.h / sz) };
      this.grid.c = new Uint8Array(this.grid.w * this.grid.h);
    }
    if (this.clearLine(from, to)) return [to];
    const G = this.grid;
    const [si, sj] = this.gridCell(from.x, from.y);
    let [ti, tj] = this.gridCell(to.x, to.y);
    // Ziel nicht begehbar (z. B. mitten im Busch): nächste begehbare Zelle
    if (!this.passable(ti, tj)) {
      let best = null;
      for (let r = 1; r <= 6 && !best; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !this.passable(ti + di, tj + dj)) continue;
        if (!best || Math.hypot(di, dj) < best[2]) best = [ti + di, tj + dj, Math.hypot(di, dj)];
      }
      if (!best) return null;
      [ti, tj] = best;
      to = this.cellPos(ti, tj);
    }
    const key = (i, j) => j * G.w + i;
    const open = [[0, si, sj]], gScore = new Map([[key(si, sj), 0]]), came = new Map();
    const h = (i, j) => { const dx = Math.abs(i - ti), dy = Math.abs(j - tj); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
    let found = false, steps = 0;
    while (open.length && steps++ < 30000) {
      let bi = 0;
      for (let n = 1; n < open.length; n++) if (open[n][0] < open[bi][0]) bi = n;
      const [, i, j] = open[bi];
      open[bi] = open[open.length - 1]; open.pop();
      if (i === ti && j === tj) { found = true; break; }
      const gc = gScore.get(key(i, j)), here = this.cellPos(i, j);
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj;
        if (!this.passable(ni, nj)) continue;
        if (di && dj && (!this.passable(i + di, j) || !this.passable(i, j + dj))) continue;   // keine Ecken schneiden
        if (!this.stepOK(here, this.cellPos(ni, nj))) continue;
        const ng = gc + (di && dj ? 1.41 : 1), k = key(ni, nj);
        if (ng < (gScore.has(k) ? gScore.get(k) : 1e9)) { gScore.set(k, ng); came.set(k, key(i, j)); open.push([ng + h(ni, nj), ni, nj]); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let k = key(ti, tj); k !== key(si, sj); k = came.get(k)) cells.unshift(this.cellPos(k % G.w, Math.floor(k / G.w)));
    cells[cells.length - 1] = to;
    // glätten: von jedem Punkt so weit wie möglich geradeaus
    const out = [];
    let cur = from, idx = 0;
    while (idx < cells.length) {
      let far = idx;
      for (let n = cells.length - 1; n > idx; n--) if (this.clearLine(cur, cells[n])) { far = n; break; }
      out.push(cells[far]); cur = cells[far]; idx = far + 1;
    }
    return out;
  }

  inputDir() {
    const k = this.keys;
    let x = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    let y = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    if (x || y) { this.target = null; this.route = []; this.tapAnimal = null; const l = Math.hypot(x, y); return { x: x / l, y: y / l }; }
    if (this.target) {
      const dx = this.target.x - this.girl.x, dy = this.target.y - this.girl.y, l = Math.hypot(dx, dy);
      if (l < 3) {
        this.target = this.route && this.route.length ? this.route.shift() : null;
        return this.target ? this.inputDir() : null;
      }
      return { x: dx / l, y: dy / l };
    }
    return null;
  }

  // Einen Schritt gehen; gibt die zurückgelegte Strecke zurück. Im Iso-Spiel sind fast alle Kanten schräg (Inselrand,
  // runde Büsche, Steine): Ist der Weg versperrt, gleitet die Figur an der Kante entlang, indem sie leicht abgedrehte
  // Richtungen probiert (je schräger, desto langsamer), erst danach die Achsen einzeln. Wie Player.slide im Zoo.
  move(a, dx, dy) {
    const len = Math.hypot(dx, dy);
    if (!len) return 0;
    const ux = dx / len, uy = dy / len;
    const tryMove = (mx, my) => {
      if (!this.walkable(a.x + mx, a.y + my, 7, a)) return 0;
      a.x += mx; a.y += my;
      return Math.hypot(mx, my);
    };
    let m = tryMove(dx, dy);
    if (m) return m;
    for (const deg of SLIDE_ANGLES) {
      const r = deg * Math.PI / 180, d = len * Math.cos(r);
      for (const sg of [1, -1]) {
        const c = Math.cos(r * sg), sn = Math.sin(r * sg);
        m = tryMove((ux * c - uy * sn) * d, (ux * sn + uy * c) * d);
        if (m) return m;
      }
    }
    return (dx && tryMove(dx, 0)) || (dy && tryMove(0, dy)) || 0;
  }

  // ---------- Werkzeuge ----------
  onTool(held) {
    if (held === 'soles') this.belt.hint(false);
    if (held === 'food' && !this.told.foodHint && this.told.tortoise) {
      this.told.foodHint = true;
      this.belt.hint(false);
      radio(t('foodHint'));
    }
  }

  // Frucht vor die Füße legen (in Blickrichtung); höchstens MAX_FRUIT liegen, sonst verschwindet die älteste
  dropFruit() {
    const g = this.girl;
    const sx = g.back ? (g.mirror ? 1 : -1) : (g.mirror ? -1 : 1);
    let p = { x: g.x + sx * 14 * CS, y: g.y + (g.back ? -7 : 7) * CS };
    if (!this.onLand(p.x, p.y)) p = { x: g.x, y: g.y + 2 };
    if (this.fruits.length >= MAX_FRUIT) {
      const old = this.fruits.find((f) => !f.eater) || null;
      if (!old) return;
      this.removeFruit(old);
    }
    const img = this.sprite('fx-fruit', 0, p.x, p.y).setScale(CS / this.RES);
    this.fruits.push({ x: p.x, y: p.y, img, born: this.time_, eater: null, bites: 0 });
  }
  removeFruit(f) { f.img.destroy(); this.fruits = this.fruits.filter((x) => x !== f); }

  // ---------- Ablauf ----------
  update(time, deltaMs) {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.time_ = time / 1000;
    this.fxUsed = 0;
    this.links.clear();
    this.phaseT += dt;

    if (this.phase === 'descend') {
      const p = Math.min(1, this.phaseT / 2.1);
      this.liftH = LIFT_TOP * (1 - easeOut(p));
      if (p >= 1) { this.phase = 'open'; this.phaseT = 0; this.liftH = 0; }
    } else if (this.phase === 'open') {
      this.ramp = Math.min(1, this.phaseT / RAMP_T);
      if (this.ramp >= 1) { this.phase = 'play'; this.time.delayedCall(150, () => radio(t(MAPS[MAP_ID].intro))); }
    } else if (this.phase === 'close') {
      this.ramp = Math.max(0, 1 - this.phaseT / RAMP_T);
      if (this.ramp <= 0) { this.phase = 'rise'; this.phaseT = 0; }
    } else if (this.phase === 'play') {
      this.updateKeys();
      this.updateGirl(dt);
      this.updateSeq(dt);
      this.checkLift(dt);
    } else if (this.phase === 'rise') {
      const p = Math.min(1, this.phaseT / 2.2);
      this.liftH = LIFT_TOP * easeIn(p);
      if (p >= 1 && this.phase === 'rise') {
        this.phase = 'done';
        radio(t('aboard', this.animals.length), () => this.showDone());
      }
    }
    if (this.phase !== 'play') { this.idleGirl(dt); this.belt.close(); }
    this.belt.el.style.display = this.phase === 'play' ? '' : 'none';
    this.updateWeather(dt);
    this.updateAnimals(dt);
    this.draw(dt);
    this.drawLife(dt);
    this.updateActionCard();
  }

  updateKeys() {
    const K = Phaser.Input.Keyboard.JustDown, k = this.keys;
    if (K(k.Q)) this.belt.toggle();
    if (K(k.ESC)) this.belt.close();
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'].forEach((n, i) => { if (K(k[n])) this.belt.pickIndex(i); });
  }

  // Aktionskarte unten rechts: was E jetzt tut. Bereites Tier in der Nähe → Ruf aufnehmen/abspielen (Rekorder, immer
  // dabei); sonst das Werkzeug in der Hand (Futter hinlegen); ohne Werkzeug und ohne Tier: keine Karte.
  updateActionCard() {
    let st = null;
    if (this.phase === 'play' && !this.seq) {
      const a = this.readyNear;
      if (a) st = { label: this.recorded[a.sp] ? 'actPlay' : 'actRecord', active: true, icon: 'recorder' };
      else if (this.belt.held === 'food') st = { label: 'actFood', active: true, icon: 'food' };
    }
    setAction(st, () => { this.actionQueued = true; });
  }

  updateGirl(dt) {
    const g = this.girl;
    const locked = this.seq && this.seq.type !== 'record';
    const dir = locked ? null : this.inputDir();
    if (dir && this.seq && this.seq.type === 'record') this.seq = null;     // weggehen bricht das Aufnehmen ab
    let moved = 0;
    if (dir) {
      moved = this.move(g, dir.x * SPEED * dt, dir.y * SPEED * dt);
      if (moved < 0.2 && this.target) {
        this.blockedT += dt;
        if (this.blockedT > 0.25) {
          this.blockedT = 0;
          const goal = this.route && this.route.length ? this.route[this.route.length - 1] : this.target;
          if ((this.replans = (this.replans || 0) + 1) <= 2) this.setTarget(goal, true);
          else { this.target = null; this.route = []; }
        }
      } else this.blockedT = 0;
    }
    if (moved > 0.05) {
      g.back = dir.y < -0.05 ? true : dir.y > 0.05 ? false : g.back;
      if (Math.abs(dir.x) > 0.05) g.mirror = g.back ? dir.x > 0 : dir.x < 0;
      g.anim = g.back ? 'walkBack' : 'walk';
      g.walkAcc += moved / (SPEED / (CADENCE * 12));
      g.frame = g.walkAcc;
      g.still = 0;
      const last = g.trail[g.trail.length - 1];
      if (dist(g, last) > 0.5) { g.trail.push({ x: g.x, y: g.y }); if (g.trail.length > 600) g.trail.shift(); }
      if (!this.inLift(g)) this.leftLift = true;
    } else if (!this.seq) {
      g.still += dt;
      this.idleGirl(dt);
    }
  }

  idleGirl(dt) {
    const g = this.girl;
    if (g.anim !== 'idle' && g.anim !== 'idleBack') { g.anim = g.back ? 'idleBack' : 'idle'; g.frame = 0; }
    g.frame += dt * FPS;
  }

  faceGirlTo(a) { const g = this.girl; g.back = false; g.mirror = a.x < g.x; }

  // Bereit zum Aufnehmen/Fangen: der Dodo immer, die Schildkröte nur, solange sie frisst oder grast
  isReady(a) {
    if (a.state !== 'wild') return false;
    if (a.sp === 'tortoise') return (a.mode === 'eat' || a.mode === 'graze') && a.hideT < 0.05;
    if (a.sp === 'skink') return a.mode === 'doze' || (a.mode === 'alert' && this.belt.held === 'soles');
    return true;
  }

  updateSeq(dt) {
    const g = this.girl;
    const K = Phaser.Input.Keyboard.JustDown;
    const action = K(this.keys.E) | K(this.keys.SPACE) | this.actionQueued;   // alle abfragen, sonst bleibt eine "gedrückt"
    this.actionQueued = false;
    if (!this.seq) {
      const ready = this.animals.filter((a) => this.isReady(a));
      const near = ready.filter((a) => dist(g, a) < a.S.near * CS).sort((a, b) => dist(g, a) - dist(g, b))[0] || null;
      const touched = ready.find((a) => this.recorded[a.sp] && Math.hypot(g.x - a.x, (g.y - a.y) * 1.6) < a.S.touch * CS);
      const arrived = this.tapAnimal && !this.target && near === this.tapAnimal;
      let a = null;
      if (touched) a = touched;                                   // Ruf schon aufgenommen: dagegenlaufen genügt
      else if (near && (action || arrived)) a = near;             // sonst bewusst: Aktionstaste oder antippen
      else if (action && this.belt.held === 'food') this.dropFruit();
      this.readyNear = near;
      this.nearHint = near && !this.recorded[near.sp] && !a ? near : null;
      if (!a) return;
      this.tapAnimal = null;
      this.target = null;
      a.wander = null;
      const rp = this.recProgress[a.sp] || 0;
      this.seq = this.recorded[a.sp] ? { type: 'catch', a, t: 0 }
        : { type: 'record', a, t: rp * REC_TIME, calls: REC_CALLS.filter((c) => c < rp * REC_TIME) };
      return;
    }
    this.readyNear = null;
    this.nearHint = null;
    const s = this.seq, a = s.a;
    s.t += dt;
    const k = s.t * FPS;                // in Bildern, wie in catch.py
    if (s.type === 'record') {
      this.faceGirlTo(a);
      g.anim = 'record'; g.frame += dt * FPS;
      this.recProgress[a.sp] = Math.min(1, s.t / REC_TIME);
      for (const c of REC_CALLS) if (s.t >= c && !s.calls.includes(c)) { s.calls.push(c); a.callT = 0; }
      if (s.t >= REC_TIME + 0.4) { this.recorded[a.sp] = true; this.seq = { type: 'note', a, t: 0 }; }
    } else if (s.type === 'note') {
      this.faceGirlTo(a);
      if (g.anim !== 'idle') { g.anim = 'idle'; g.frame = 0; }
      g.frame += dt * FPS;
      if (k >= 30) this.seq = { type: 'catch', a, t: 0 };
    } else if (s.type === 'catch') {
      this.faceGirlTo(a);
      if (k < 24) { g.anim = 'reach'; g.frame = k; } else { if (g.anim === 'reach') { g.anim = 'idle'; g.frame = 0; } g.frame += dt * FPS; }
      if (k >= 14 && a.state === 'wild') {
        a.state = 'joy'; a.joyT = 0;
        if (a.fruit) { this.removeFruit(a.fruit); a.fruit = null; }
      }
      if (k >= 38) this.caught(a);
    }
  }

  caught(a) {
    const g = this.girl;
    a.state = 'follow';
    a.trail = [{ x: a.x, y: a.y }];
    a.hideT = 0; a.seen = 1; a.lift = 0;
    this.followers.unshift(a);
    this.seq = null;
    const done = {};
    for (const x of this.followers) done[x.sp] = (done[x.sp] || 0) + 1;
    this.roster.set(done);
    g.still = 0;
    const playing = () => this.phase === 'play';
    // Lob beim ersten Tier einer Art; gibt es noch weitere, sagt Prof. EZ gleich dazu, dass jetzt Dagegenlaufen genügt
    const more = this.animals.some((x) => x.sp === a.sp && x.state === 'wild');
    const nSame = this.followers.filter((x) => x.sp === a.sp).length;
    const first = { dodo: 'firstDodo', tortoise: 'firstTortoise', skink: 'firstSkink' }[a.sp];
    if (nSame === 1) radio(t(first + (more ? 'More' : '')));
    if (this.followers.length === this.animals.length) radio(t('allCaught'), null, () => playing() && !this.inLift(this.girl));
  }

  liftSpot(a) {
    const same = this.followers.filter((x) => x.sp === a.sp);
    return LIFT_SPOTS[a.sp][same.indexOf(a)] || LIFT_SPOTS.dodo[0];
  }

  checkLift(dt) {
    const g = this.girl;
    const on = this.inLift(g) && !this.seq && g.still > 0;
    if (!on) { this.onLiftStill = 0; if (!this.inLift(g)) this.hintGiven = false; return; }
    this.onLiftStill += dt;
    if (!this.leftLift) return;
    if (this.followers.length < this.animals.length) {
      if (this.onLiftStill > 0.9 && !this.hintGiven) {
        this.hintGiven = true;
        radio(t('oneMore'), null, () => this.phase === 'play' && this.followers.length < this.animals.length);
      }
      return;
    }
    const ready = this.followers.every((a) => dist(a, this.liftSpot(a)) < 3);
    if (ready && this.onLiftStill > 0.6) { this.phase = 'close'; this.phaseT = 0; this.target = null; }
  }

  // ---------- Tiere ----------
  trailPoint(trail, back) {
    let rest = back;
    for (let i = trail.length - 1; i > 0; i--) {
      const a = trail[i], b = trail[i - 1], seg = dist(a, b);
      if (seg >= rest) return seg ? { x: a.x + (b.x - a.x) * rest / seg, y: a.y + (b.y - a.y) * rest / seg } : a;
      rest -= seg;
    }
    return trail[0];
  }

  step(a, tgt, maxV) {
    const dx = tgt.x - a.x, dy = tgt.y - a.y, l = Math.hypot(dx, dy);
    if (l <= 0.4) return 0;
    const v = Math.min(l, maxV);
    // wilde Tiere springen keine Stufen (folgende Tiere laufen Helenas Spur nach, die geht über Rampen)
    if (a.state === 'wild' && Math.abs(this.elev(a.x + dx / l * v, a.y + dy / l * v) - this.elev(a.x, a.y)) > 4) return 0;
    a.x += dx / l * v; a.y += dy / l * v;
    if (v > 0.05) { a.back = dy < -0.01 * l ? true : dy > 0.01 * l ? false : a.back; a.mirror = a.back ? dx < 0 : dx > 0; }
    return v;
  }
  // Laufbilder nach Strecke (Füße rutschen nicht); bei kurzen Beinen (Schildkröte) ist die Schrittfolge begrenzt,
  // dann gleiten die Füße etwas, statt hektisch zu strampeln
  walkFrames(a, v, dt) {
    let k = v / (this.art.figs[a.sp].TRAVEL * CS / 12);
    if (a.S.maxCadence && dt) k = Math.min(k, a.S.maxCadence * 12 * dt);
    a.walkAcc += k;
  }
  faceTo(a, p, front = false) {
    const dx = p.x - a.x, dy = p.y - a.y;
    if (front) { a.back = false; a.mirror = dx > 0; } else { a.back = dy < -10; a.mirror = a.back ? dx < 0 : dx > 0; }
  }

  updateAnimals(dt) {
    const g = this.girl;
    const onLift = this.inLift(g) && g.still > 0.2;
    let lead = g.trail, leadSize = 54;
    this.followers.forEach((a) => {
      if (this.phase !== 'play' && this.phase !== 'descend') { a.moving = false; return; }
      const gap = (leadSize + a.S.size) / 2 * CS;
      const tgt = onLift ? this.liftSpot(a) : this.trailPoint(lead, gap);
      const v = this.step(a, tgt, a.S.follow * dt);
      a.moving = v > 7.5 * dt;                  // mehr als 0.3 px pro Bild
      if (v > 0) this.walkFrames(a, v, dt);
      const last = a.trail[a.trail.length - 1];
      if (dist(a, last) > 0.5) { a.trail.push({ x: a.x, y: a.y }); if (a.trail.length > 600) a.trail.shift(); }
      lead = a.trail; leadSize = a.S.size;
    });
    for (const a of this.animals) {
      if (a.joyT !== undefined && a.joyT < 2) a.joyT += dt;    // Freude, Noten und Klangband laufen nach dem Fang weiter
      if (a.callT !== undefined) { a.callT += dt; if (a.callT * FPS >= 24) a.callT = undefined; }
      if (a.state !== 'wild') continue;
      if (a.sp === 'tortoise') this.updateTortoise(a, dt);
      else if (a.sp === 'skink') this.updateSkink(a, dt);
      else this.updateDodo(a, dt);
    }
  }

  updateDodo(d, dt) {
    const g = this.girl;
    const busy = this.seq && this.seq.a === d;
    // Wandern um den eigenen Platz, solange er nicht gerade aufgenommen/gerufen wird
    if (!busy && !d.wander) {
      d.nextWander -= dt;
      if (d.nextWander <= 0) {
        d.nextWander = 3 + Math.random() * 4;
        for (let n = 0; n < 8; n++) {
          const an = Math.random() * Math.PI * 2, r = 12 + Math.random() * 36;
          const p = { x: d.home.x + Math.cos(an) * r, y: d.home.y + Math.sin(an) * r * 0.6 };
          if (this.walkable(p.x, p.y, 4) && dist(p, g) > 50) { d.wander = p; break; }
        }
      }
    }
    if (busy) d.wander = null;
    d.moving = false;
    if (d.wander) {
      const v = this.step(d, d.wander, 32 * dt);
      if (v > 0) { d.moving = true; this.walkFrames(d, v, dt); } else d.wander = null;
    } else if (busy || dist(g, d) < 150) this.faceTo(d, g, busy);    // neugierig: schaut zu ihr
  }

  // ---------- Wetter ----------
  // „wechselhaft“: Sonne und Wolken wechseln. Bei Wolken wird das Bild kühler und gedämpfter, Wolkenschatten ziehen über
  // den Boden. Beim ersten Sonnenmoment mit Skinken auf der Karte meldet sich Prof. EZ.
  updateWeather(dt) {
    const w = this.weather;
    if (w.next !== undefined) {
      w.t += dt;
      if (w.t >= w.next) {
        w.sun = !w.sun; w.t = 0;
        const r = w.sun ? SUNNY : CLOUDY;
        w.next = r[0] + Math.random() * (r[1] - r[0]);
        if (w.sun && !this.told.sun && this.phase === 'play' && this.animals.some((a) => a.sp === 'skink' && a.state === 'wild')) {
          this.told.sun = true;
          radio(t('sunOut'));
        }
      }
    }
    w.k += Math.sign((w.sun ? 0 : 1) - w.k) * Math.min(Math.abs((w.sun ? 0 : 1) - w.k), dt / FADE_W);
    const cam = this.cameras.main;
    this.cloudVeil.setSize(cam.width / cam.zoom + 20, cam.height / cam.zoom + 20).setPosition(-10, -10).setAlpha(0.2 * w.k);
    // Wolkenschatten: große, weiche Flecken wandern langsam über die Karte
    const g = this.cloudShade; g.clear();
    if (w.k > 0.01) {
      const v = cam.worldView, t = this.time_;
      for (let i = 0; i < 6; i++) {
        const x = v.x + ((i * 397 + t * 18) % (v.width + 600)) - 300, y = v.y + ((i * 211) % (v.height + 200)) - 100;
        g.fillStyle(0x2C3A44, 0.1 * w.k).fillEllipse(x, y, 320, 150).fillEllipse(x + 110, y + 30, 220, 110);
      }
    }
  }

  // ---------- Riesenskink ----------
  // hidden (in der Spalte) → out (kriecht auf den Felsen) → alert (wachsam, Kopf hoch) → doze (döst) → back (zurück)
  // Bei Wolken kriecht er zurück. Kommt man ihm wachsam zu nah (ohne Leise-Sohlen), flitzt er ins Loch (flee).
  updateSkink(a, dt) {
    const g = this.girl, sun = this.weather.sun, busy = this.seq && this.seq.a === a;
    const hole = a.home, rock = a.rock;
    a.moving = false;
    a.modeT = (a.modeT || 0) + dt;
    const set = (m) => { a.mode = m; a.modeT = 0; };
    const crawlTo = (p, v) => {
      const d = this.step(a, p, v * dt);
      if (d > 0) { a.moving = true; this.walkFrames(a, d, dt); }
      return dist(a, p) < 1;
    };
    const onRock = () => Math.max(0, 1 - dist(a, rock) / 18);
    if (a.mode === 'hidden') {
      a.seen = Math.max(0, a.seen - dt / 0.3);
      if (sun) { a.waitOut = a.waitOut ?? SK_OUT[0] + Math.random() * (SK_OUT[1] - SK_OUT[0]); if (a.modeT > a.waitOut) { set('out'); a.waitOut = null; } }
    } else if (a.mode === 'out') {
      a.seen = Math.min(1, a.seen + dt / 0.4);
      if (crawlTo(rock, SK_CRAWL)) { set('alert'); a.back = false; a.mirror = Math.random() < 0.5; }
    } else if (a.mode === 'alert' || a.mode === 'doze') {
      if (!busy && a.mode === 'alert' && a.modeT > SK_WARM) set('doze');
      const fleeR = SK_FLEE * CS;
      if (!busy && a.mode === 'alert' && this.belt.held !== 'soles' && dist(g, a) < fleeR) {
        set('flee');
        if (!this.told.skinkFled) {
          this.told.skinkFled = true;
          radio(t('skinkFled'), null, () => this.belt.held !== 'soles');
          if (this.belt.held !== 'soles') this.belt.hint(true);
        }
      } else if (!busy && !sun) set('back');
      else if (a.mode === 'alert' && dist(g, a) < 150) this.faceTo(a, g, true);
    } else if (a.mode === 'back' || a.mode === 'flee') {
      if (crawlTo(hole, a.mode === 'flee' ? SK_CRAWL * 3.2 : SK_CRAWL * 1.3)) set('hidden');
      if (dist(a, hole) < 10) a.seen = Math.max(0, a.seen - dt / 0.25);
    }
    a.lift = a.mode === 'hidden' ? 0 : ROCK_TOP * onRock();
    if (busy) { a.seen = 1; this.faceTo(a, g, true); }
  }

  // Schildkröte: rest (ruht, schaut) · hidden (im Panzer) · goto (stapft zum Futter) · eat (frisst) · graze (grast)
  updateTortoise(a, dt) {
    const g = this.girl;
    const dG = dist(g, a);
    const busy = this.seq && this.seq.a === a;
    // nur Futter auf ihrer Höhe (vom Plateau kommt sie nur über eine Rampe hinunter, und dorthin führt keine gerade Linie)
    const ae = this.elev(a.x, a.y);
    const smell = () => this.fruits.filter((f) => !f.eater && dist(f, a) < SMELL && Math.abs(this.elev(f.x, f.y) - ae) < 4)
      .sort((p, q) => dist(p, a) - dist(q, a))[0] || null;
    a.moving = false;
    // erst ganz herauskommen und kurz innehalten, dann losstapfen
    a.outT = a.hideT > 0.01 ? 0 : (a.outT || 0) + dt;
    const canWalk = a.outT > 0.5;
    if (!this.told.tortoise && this.phase === 'play' && dG < 150) {
      // Prof. EZ erklärt beim ersten Treffen den Gürtel (es sei denn, der Futterbeutel ist schon in der Hand)
      this.told.tortoise = true;
      if (this.belt.held !== 'food') { radio(t('tortoiseIntro'), null, () => this.belt.held !== 'food'); this.belt.hint(true); }
    }
    const hide = () => { a.mode = 'hidden'; a.calmT = 0; a.patience = 0; };
    const shy = this.belt.held === 'soles' ? SHY * 0.55 : SHY;              // Leise-Sohlen: scheue Tiere fliehen später
    if (a.mode === 'rest') {
      if (dG < shy) hide();
      else {
        const f = smell();
        if (f) { a.mode = 'goto'; a.fruit = f; f.eater = a; a.spot = null; }
        else {
          if (dG < 160) this.faceTo(a, g);
          // Geduld: lange still in ihrer Nähe stehen, dann grast sie von selbst
          if (g.still > 0.5 && dG < PATIENCE_R) a.patience += dt; else a.patience = 0;
          if (a.patience > PATIENCE) { a.mode = 'graze'; a.eatT = 0; a.patience = 0; }
        }
      }
    } else if (a.mode === 'hidden') {
      a.calmT = dG > SHY + 12 ? a.calmT + dt : 0;
      if (a.calmT > (smell() ? CALM * 0.5 : CALM)) a.mode = 'rest';
    } else if (a.mode === 'goto') {
      const f = a.fruit;
      if (!f || !this.fruits.includes(f)) { a.fruit = null; a.mode = 'rest'; }
      else if (dG < (this.belt.held === 'soles' ? SHY_WALK * 0.55 : SHY_WALK)) { f.eater = null; a.fruit = null; hide(); }
      else {
        // Platz neben der Frucht (der Kopf soll an der Frucht sein), einmal festgelegt: von links kommend steht sie links
        if (!a.spot) a.spot = { x: f.x + (a.x < f.x ? -1 : 1) * 30 * CS, y: f.y - 2 };
        if (!canWalk) this.faceTo(a, f);
        else {
          const v = this.step(a, a.spot, T_WALK * dt);
          if (v > 0) { a.moving = true; this.walkFrames(a, v, dt); a.stuckT = 0; }
          else if ((a.stuckT = (a.stuckT || 0) + dt) > 1 && dist(a, a.spot) > 0.5) {
            // kommt nicht hin (z. B. Stufe dazwischen): gibt auf
            f.eater = null; a.fruit = null; a.mode = 'rest'; a.stuckT = 0;
          }
          if (dist(a, a.spot) < 0.5) { a.mode = 'eat'; a.eatT = 0; a.back = false; a.mirror = f.x > a.x; a.moving = false; }
        }
      }
    } else if (a.mode === 'eat' || a.mode === 'graze') {
      if (!busy) a.eatT += dt;
      if (a.mode === 'eat' && a.fruit) a.fruit.bites = Math.min(3, Math.floor(a.eatT / EAT * 3.4));
      if (a.eatT >= (a.mode === 'eat' ? EAT : GRAZE)) {
        if (a.fruit) { this.removeFruit(a.fruit); a.fruit = null; }
        const f = smell();
        if (f) { a.mode = 'goto'; a.fruit = f; f.eater = a; a.spot = null; } else a.mode = 'rest';
      }
    }
    // Panzer: hinein schnell, heraus langsam
    const want = a.mode === 'hidden' ? 1 : 0;
    a.hideT += Math.sign(want - a.hideT) * Math.min(Math.abs(want - a.hideT), dt * (want ? 2.4 : 0.9));
    if (busy) this.faceTo(a, g, true);
  }

  // ---------- Zeichnen ----------
  antenna() {
    const g = this.girl;
    if (g.anim === 'walkBack' || g.anim === 'idleBack') return { x: g.x + (g.mirror ? -26.4 : 26.4) * CS, y: g.y - 91 * CS };
    return { x: g.x + (g.mirror ? 31.5 : -31.5) * CS, y: g.y - 93 * CS };
  }
  headOf(a, back) {
    const [hx, hy] = back ? a.S.head.back : a.S.head.front;
    return { x: a.x + (a.mirror ? -hx : hx) * CS, y: a.y + hy * CS };
  }

  animalFrame(a) {
    const sp = a.sp;
    if (a.state === 'joy') return [`${sp}-joy`, Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return [`${sp}-call`, a.callT * FPS];
    if (sp === 'skink' && a.state === 'wild' && a.mode === 'doze') return ['skink-doze', this.time_ * FPS + 11 * a.i];
    if (sp === 'tortoise' && a.state === 'wild') {
      if (a.hideT > 0.01) return ['tortoise-hide', Math.round(a.hideT * 11)];
      if (a.mode === 'eat' || a.mode === 'graze') return ['tortoise-eat', this.time_ * FPS];
    }
    if (a.moving) return [`${sp}-${a.back ? 'walkBack' : 'walk'}`, a.walkAcc];
    return [`${sp}-${a.back ? 'idleBack' : 'idle'}`, this.time_ * FPS + 17 * a.i];
  }

  draw(dt) {
    const H = this.liftH;
    const g = this.girl;
    const lifted = this.phase === 'descend' || this.phase === 'rise' || this.phase === 'done';
    const off = (p) => (lifted && this.inLift(p, 1.05) ? H : 0) - this.elev(p.x, p.y);

    // Palmen im Wind
    const wf = Math.floor(this.time_ * 8) % 24;
    for (const p of this.palms) p.setFrame((wf + p.phase) % 24);

    // Aufzug
    this.liftShadow.setAlpha(Math.max(0, 1 + H / 330));
    this.liftBack.setY(LIFT.y + H);
    this.liftFront.setY(LIFT.y + H);
    // Rampe: hochgeklappt gehört sie zur Reling (vorn), offen liegt sie flach auf dem Boden unter den Figuren
    this.liftRamp.setFrame(Math.round(this.ramp * 11)).setY(LIFT.y + H).setDepth(this.ramp > 0.6 ? -8e4 : LIFT.y + LIFT_H);

    // Früchte (springen beim Hinlegen kurz auf)
    for (const f of this.fruits) {
      const age = this.time_ - f.born;
      const hop = age < 0.3 ? -8 * Math.sin(Math.PI * age / 0.3) : 0;
      const fe = this.elev(f.x, f.y);
      f.img.setFrame(f.bites).setPosition(f.x, f.y - fe + hop).setDepth(fe > 0 ? f.y + 33 * fe / this.E : f.y - 1);
    }

    // Forscherin
    this.show(g.img, `girl-${g.anim}`, g.frame, g.mirror);
    this.at(g.img, g.x, g.y + off(g)).setDepth(this.depthOf(g));
    // Werkzeug in der vorderen Hand (Hand-Position je Bild aus dem Bau; null = Hand nicht frei)
    if (!this.carry) this.carry = this.add.image(0, 0, 'fx-carry-food', 0).setScale(CS / this.RES);
    const sh = this.S[`girl-${g.anim}`], hand = this.belt.held === 'food' && sh.hands && sh.hands[((Math.floor(g.frame) % sh.N) + sh.N) % sh.N];
    this.carry.setVisible(!!hand && this.phase !== 'done');
    if (hand) {
      const m = this.S['fx-carry-food'];
      this.carry.setOrigin(m.FX / m.CW, m.FY / m.CH).setFlipX(g.mirror)
        .setPosition(g.x + (g.mirror ? -hand[0] : hand[0]) * CS, g.y + off(g) + hand[1] * CS).setDepth(this.depthOf(g) + 0.01);
    }

    // Tiere
    for (const a of this.animals) {
      const [key, fr] = this.animalFrame(a);
      a.key = key;
      this.show(a.img, key, fr, a.mirror);
      this.at(a.img, a.x, a.y + off(a) - a.lift).setDepth(this.depthOf(a) + (a.lift ? 0.6 : 0)).setVisible(a.seen > 0.01).setAlpha(Math.min(1, a.seen));
    }

    // Effekte
    const ant = this.antenna();
    ant.y += off(g);
    const s = this.seq;
    for (const a0 of this.animals) {
      const a = { ...a0, y: a0.y + off(a0) - (a0.lift || 0) };
      const S = a.S, sgn = a.mirror ? 1 : -1;
      if (a.callT !== undefined) {
        const ci = a.callT * FPS;
        if (ci >= 3 && ci < 21) this.fx(S.arcsKey, ci - 3, a.x + S.arcs[0] * CS * sgn, a.y + S.arcs[1] * CS, a.mirror);
        // beim Aufnehmen: der Ruf fließt als Punkte in der Farbe der Art vom Kopf in die Antenne
        if (s && s.type === 'record' && s.a === a0 && ci >= 2 && ci < 24) {
          const st = Math.min(1, (ci - 2) / 4) * Math.min(1, (24 - ci) / 5);
          this.stream(this.headOf(a, false), ant, st, S.stream);
        }
      }
      if (a.joyT !== undefined) {
        const jk = a.joyT * FPS;
        if (jk >= 3 && jk < 19) this.fx('fx-arcsTeal', jk - 3, a.x + S.arcs[0] * CS * sgn, a.y + S.arcs[1] * CS, a.mirror);
        if (jk >= 6 && jk < 30) this.fx('fx-noteTeal', jk - 6, a.x + S.note[0] * CS * sgn, a.y + S.note[1] * CS);
        const t0 = jk - 12;                                  // Klangband Antenne → Kopf, wird gleich wieder schwach
        if (t0 >= 0 && t0 < 30) {
          const st = Math.min(1, t0 / 6) * (1 - Math.max(0, t0 - 10) / 20);
          this.band(ant, this.headOf(a, a.key && a.key.includes('Back')), st);
        }
      }
    }
    // Hinweis: nah genug zum Aufnehmen → leerer Aufnahme-Ring pulsiert über dem Tier
    if (!s && this.nearHint && this.phase === 'play') {
      const a = this.nearHint, S = a.S;
      this.fx(S.ringKey, Math.floor((this.recProgress[a.sp] || 0) * 24), a.x + S.ring[0] * CS * (a.mirror ? 1 : -1), a.y + off(a) + S.ring[1] * CS,
        false, 0.55 + 0.45 * Math.sin(this.time_ * 5));
    }
    if (s && s.type === 'record' || (s && s.type === 'note' && s.t * FPS < 8)) {
      const a = s.a, S = a.S;
      const al = s.type === 'note' ? 1 - s.t * FPS / 8 : 1;
      this.fx(S.ringKey, Math.floor((this.recProgress[a.sp] || 0) * 24), a.x + S.ring[0] * CS * (a.mirror ? 1 : -1), a.y + off(a) + S.ring[1] * CS, false, al);
    }
    if (s && s.type === 'note' && s.t * FPS < 24) this.fx(s.a.S.noteKey, s.t * FPS, ant.x, ant.y - 14 * CS);
    if (s && s.type === 'catch') {
      const k = s.t * FPS;
      if (k >= 3 && k < 27) this.fx('fx-rings', k - 3, ant.x, ant.y);
    }

    // dezente Kette am Boden: sie → 1. Tier → 2. Tier …
    const fade = this.phase === 'rise' ? Math.max(0, 1 - this.phaseT / 0.64) : this.phase === 'done' ? 0 : 1;
    if (fade > 0 && this.followers.length) {
      const chain = [g, ...this.followers];
      for (let i = 0; i + 1 < chain.length; i++) {
        const a = chain[i], b = chain[i + 1];
        this.chain({ x: a.x, y: a.y - 2 + off(a) }, { x: b.x, y: b.y - 2 + off(b) }, fade);
      }
    }

    for (let i = this.fxUsed; i < this.fxPool.length; i++) this.fxPool[i].setVisible(false);

    // Kamera folgt ihr (nicht während der Aufzug hochfährt)
    if (this.phase === 'play' || this.phase === 'descend' || this.phase === 'open') {
      this.camTarget.x += (g.x - this.camTarget.x) * Math.min(1, dt * 4);
      this.camTarget.y += (g.y - 40 * CS - this.camTarget.y) * Math.min(1, dt * 4);
    }
    this.cameras.main.centerOn(this.camTarget.x, this.camTarget.y);
  }

  // ---------- Leben auf der Karte (nicht fangbar, nur Stimmung) ----------
  // Wellen an der Küste, Schmetterlinge an den Blumen, Mückenschwärme an Büschen, ab und zu ein Zug Seevögel
  setupLife() {
    const N = this.N, isL = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && this.land[tx * N + ty] === 1;
    const iso = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
    // Küstenkanten: jede Landkachel-Seite zum Wasser, mit Richtung nach außen
    const SIDES = [[1, 0, [32, 0], [0, 16]], [0, 1, [-32, 0], [0, 16]], [-1, 0, [0, -16], [-32, 0]], [0, -1, [0, -16], [32, 0]]];
    this.coast = [];
    for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
      if (!isL(tx, ty)) continue;
      const c = iso(tx, ty);
      for (const [dx, dy, a, b] of SIDES) {
        if (isL(tx + dx, ty + dy)) continue;
        const o = iso(tx + dx, ty + dy), ol = Math.hypot(o.x - c.x, o.y - c.y);
        this.coast.push({ x1: c.x + a[0], y1: c.y + a[1] + 10, x2: c.x + b[0], y2: c.y + b[1] + 10,
          ox: (o.x - c.x) / ol, oy: (o.y - c.y) / ol, ph: (c.x * 0.004 + c.y * 0.006) % 1 });
      }
    }
    // Flachwasser-Kacheln: Wasser mit Land daneben (auch schräg), als Rauten wie die Kacheln
    this.shallow = [];
    for (let tx = -3; tx < N + 3; tx++) for (let ty = -3; ty < N + 3; ty++) {
      if (isL(tx, ty)) continue;
      let near = false;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (isL(tx + a, ty + b)) near = true;
      if (near) { const c = iso(tx, ty); this.shallow.push({ x: c.x, y: c.y + 10 }); }
    }
    this.waves = this.add.graphics().setDepth(-1.1e5);          // unter dem Boden: reicht nie aufs Land
    this.shallowCol = parseInt((this.isl.shallow || '#56B2A9').slice(1), 16);
    // Fumarolen: aus diesen Spalten steigt Dampf
    this.vents = this.isl.props.filter((p) => p.kind === 'vent').map((p, i) => ({ x: p.x, y: p.y, high: p.high, ph: i * 0.83 }));
    this.lifeG = this.add.graphics().setDepth(9.6e4);
    // Schmetterlinge an Blumen
    const fl = this.isl.props.filter((p) => p.kind === 'flowers');
    this.butterflies = [];
    for (let i = 0; i < Math.min(16, fl.length); i++) {
      const p = fl[Math.floor((i * 7.31) % fl.length)];
      const img = this.add.image(p.x, p.y, 'fx-butterfly', 0).setScale(CS / this.RES);
      this.butterflies.push({ c: { x: p.x, y: p.y }, v: i % 3, ph: i * 1.7, img });
    }
    // Mückenschwärme an einigen Büschen
    const bushes = this.isl.props.filter((p) => p.kind === 'bush');
    this.swarms = bushes.filter((_, i) => i % 4 === 1).slice(0, 12).map((b, i) => ({ x: b.x + 4, y: b.y, s: b.scale || 1, ph: i * 2.1 }));
    this.birds = [];
    this.nextFlock = 4;
  }

  drawLife(dt) {
    const t = this.time_, view = this.cameras.main.worldView, pad = 80;
    const inView = (x, y) => x > view.x - pad && x < view.right + pad && y > view.y - pad && y < view.bottom + pad;
    // Flachwasser: heller Saum am Ufer, dessen Rand zum dunklen Wasser sanft vor- und zurückgeht. Die Phase wandert
    // entlang der Küste, so laufen die Wellen am Ufer entlang. Gezeichnet unter dem Boden, also nie auf dem Land.
    // Jede Flachwasser-Raute wächst und schrumpft sanft (kantig wie die Kacheln); die Phase wandert die Küste entlang.
    const w = this.waves; w.clear();
    w.fillStyle(this.shallowCol, 1);
    for (const q of this.shallow) {
      if (!inView(q.x, q.y)) continue;
      const k = 1.12 + 0.1 * Math.sin(Math.PI * 2 * (t / 3.4) - q.x * 0.012 - q.y * 0.02);   // nie kleiner als die Kachel: keine Fugen
      w.fillPoints([{ x: q.x, y: q.y - 16 * k }, { x: q.x + 32 * k, y: q.y }, { x: q.x, y: q.y + 16 * k }, { x: q.x - 32 * k, y: q.y }], true);
    }
    this.lifeG.clear();
    // Lava: sanftes Glühen, jede Kachel etwas versetzt
    this.lavaGlow.forEach((img, i) => img.setAlpha(0.25 + 0.25 * Math.sin(t * 1.6 + i * 0.9)));
    // Dampf aus den Fumarolen: Wölkchen steigen auf, werden größer und verblassen
    for (const v of this.vents) {
      if (!inView(v.x, v.y)) continue;
      const base = v.y - (v.high ? this.E : 0);
      for (let k = 0; k < 4; k++) {
        const ph = (t / 2.6 + v.ph + k / 4) % 1;
        this.lifeG.fillStyle(0xF4F1EA, 0.32 * Math.sin(Math.PI * ph)).fillCircle(v.x + Math.sin(ph * 5 + v.ph) * 4 + ph * 6, base - 4 - ph * 38, 3 + ph * 7);
      }
    }
    // Schmetterlinge: gaukeln um ihre Blume, flattern
    for (const b of this.butterflies) {
      const x = b.c.x + Math.sin(t * 0.6 + b.ph) * 34 + Math.sin(t * 1.7 + b.ph) * 8;
      const y = b.c.y + Math.cos(t * 0.45 + b.ph) * 16;
      const h = 16 + 6 * Math.sin(t * 2.3 + b.ph) + this.elev(x, y);
      b.img.setVisible(inView(x, y)).setPosition(x, y - h).setFrame(b.v * 6 + Math.floor(t * 16 + b.ph * 3) % 6).setDepth(y + 20);
    }
    // Mückenschwärme: kleine Punkte tanzen über dem Busch
    const g = this.lifeG;
    for (const s of this.swarms) {
      if (!inView(s.x, s.y)) continue;
      const top = s.y - 44 * s.s - this.elev(s.x, s.y);
      for (let i = 0; i < 9; i++) {
        const a = t * (1.3 + i * 0.17) + s.ph + i * 2.4;
        g.fillStyle(0x2C3A44, 0.55).fillCircle(s.x + Math.sin(a) * 10 + Math.sin(a * 2.7) * 3, top + Math.cos(a * 1.3) * 6 - 8, 0.8);
      }
    }
    // Seevögel: ab und zu zieht ein kleiner Schwarm hoch über die Insel, mit Schatten am Boden
    this.nextFlock -= dt;
    if (this.nextFlock <= 0 && this.phase === 'play') {
      this.nextFlock = 14 + Math.random() * 12;
      const dir = Math.random() < 0.5 ? 1 : -1, y0 = view.y + view.height * (0.25 + Math.random() * 0.35), n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const img = this.add.image(0, 0, 'fx-bird', 0).setScale(CS / this.RES).setDepth(1.1e5).setFlipX(dir < 0);
        this.birds.push({ x: dir > 0 ? view.x - 60 - i * 26 : view.right + 60 + i * 26, y: y0 + (i % 2 ? 14 : -6) * Math.ceil(i / 2), dir, ph: i * 0.37, img });
      }
    }
    for (const b of this.birds) {
      b.x += b.dir * 85 * dt;
      b.img.setPosition(b.x, b.y + Math.sin(t * 1.5 + b.ph) * 3).setFrame(Math.floor(t * 10 + b.ph * 8) % 8);
      g.fillStyle(0x2C3A44, 0.12).fillEllipse(b.x + 12, b.y + 70, 14, 5);
    }
    this.birds = this.birds.filter((b) => {
      const gone = b.dir > 0 ? b.x > view.right + 120 : b.x < view.x - 120;
      if (gone) b.img.destroy();
      return !gone;
    });
  }

  dot(x, y, r, a) { this.links.fillStyle(TEAL, a).fillCircle(x, y, r); }

  band(a, b, strength) {
    if (strength <= 0) return;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + 12;
    const n = Math.max(3, Math.floor((dist(a, b) + 1) / 7));
    const ph = (this.time_ * FPS * 0.2) % 1;
    for (let i = 0; i < n; i++) {
      const t = (i + ph) / n;
      const x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
      const y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * my + t * t * b.y;
      this.dot(x, y, 1.2 * (0.75 + 0.5 * Math.sin(Math.PI * t)), 0.78 * strength);
    }
  }

  // Ruf fließt von a nach b: Punkte im flachen Bogen, wandern zum Ziel und werden dort kleiner
  stream(a, b, strength, color) {
    const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 14;
    const n = Math.max(4, Math.floor(dist(a, b) / 8));
    const ph = (this.time_ * 1.6) % 1;
    for (let i = 0; i < n; i++) {
      const t = (i + ph) / n;
      const x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
      const y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * my + t * t * b.y;
      this.links.fillStyle(color, 0.85 * strength * Math.sin(Math.PI * t) ** 0.5).fillCircle(x, y, 1.6 - 0.7 * t);
    }
  }

  chain(a, b, strength) {
    const ph = (this.time_ * FPS * 0.035) % 1;
    for (let i = 0; i < 3; i++) {
      const t = 0.2 + 0.6 * ((i / 3 + ph) % 1);
      const fe = Math.sin(Math.PI * (t - 0.2) / 0.6);
      this.dot(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 0.95, 0.47 * strength * fe);
    }
  }

  showDone() {
    const ui = document.getElementById('ui');
    const el = document.createElement('div');
    el.className = 'done';
    el.innerHTML = `<div class="shadow"></div><div class="box"></div>
      <div class="in"><h1>${t('doneTitle')}</h1><p>${t('doneLine', this.totals)}</p><button>${t('again')}</button></div>`;
    const k = Math.min(1, (window.innerWidth - 40) / 460, (window.innerHeight - 40) / 270);
    el.style.transform = `translate(-50%, -50%) scale(${k})`;
    ui.append(el);
    el.querySelector('button').addEventListener('click', () => { el.remove(); this.scene.restart(); });
  }
}
