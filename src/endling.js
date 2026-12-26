// Elefantenvogel, der erste Endling (plan.md 4.8).
// Auf seiner eigenen Karte (?map=madagascar, maps/madagascar.cjs): Ankunft (er zieht beim Hinunterfahren am Aufzug vorbei,
// sein langer Morgenschatten streicht über Ivy, jeder Schritt dröhnt, dann verschwindet er im Grasmeer), danach zieht er
// zwischen seinen Stationen hin und her (Fruchtbaum, Wasserstelle, Fruchtbaum). Wo er geht, liegt das Gras flach (Schneise)
// und bleiben Fußabdrücke. Die Phasen (folgen, Ei, Nacht) kommen in den nächsten Schritten.
// Auf jeder anderen Lichtung mit ?endling: Vorführ-Runde aller Bewegungen (Schritt 1).
// Bilder: stil-tests/elephantbird.cjs (Variante C Helmvogel), Bögen elephantbird-*.

import { sfx } from './sound.js';
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { NEU } from './lab.js';
import { bonus } from './supply.js';

export const ENDLING_TEST = new URLSearchParams(location.search).has('endling');

const SPEED = 34;                    // Welt-Pixel pro Sekunde beim Umherziehen (gemächlich, aber große Schritte)
// Ankunft wie im Kino: erst nur Erschütterungen (er ist noch außerhalb des Bilds), dann streicht sein Schatten über Ivy,
// dann sieht man ihn. Ivy steht so lange still (hold), das Spiel nimmt sich ein paar Sekunden.
const ARRIVE_WAIT = 1.8;             // Stille nach dem Aufsetzen, dann die ersten fernen Schritte
const ARRIVE_SPEED = 27;             // langsam und schwer
const ARRIVE_FREE = 2.5;             // so lange nach dem Vorbeigehen, dann darf man wieder laufen
const LOOK_NEAR = 420;               // so nah, dann dreht Ivy sich zu ihm
const SHOW = ['walk', 'idle', 'call', 'walk', 'eat', 'walk', 'drink', 'nervous', 'egg', 'walk', 'joy'];
const SNIFF_NEAR = 95, SNIFF_STILL = 0.8, SNIFF_AWAY = 125;
const LANE_T = 90;                   // so lange bleibt seine Schneise im Gras platt (Sekunden)
const PRINT_T = 120, PRINTS = 70;    // Fußabdrücke: so lange sichtbar, so viele höchstens
const THUD_R = 1100, SHAKE_R = 480, SHAKE = 0.0006;   // Schritte hört man so weit, die Kamera wackelt (kaum) so nah
const SHADOW_A = 0.28;
const BLOCK_R = 24;                  // Ivy kommt nicht durch ihn hindurch
// Phase 1, Folgen (Andres Idee): er zieht zwischen seinen Stationen umher. Kommt Ivy näher als ANGRY_R, bleibt er stehen
// und schaut sie böse an, bis sie zurückgeht (so lange zieht er nicht weiter und ruft nicht). Ab und zu, nicht
// vorhersehbar, stößt er einen Schrei aus: nur dann darf sie an ihn herantreten (näher als REC_R) und aufnehmen.
// Der Fortschritt bleibt; reicht ein Schrei nicht, macht man beim nächsten weiter.
const ANGRY_R = 180, CALM_R = 220, CALM_T = 0.6, ANGRY_GRACE = 0.9;
const REC_R = 165;                   // knapp innerhalb von ANGRY_R: nur ein kleiner Schritt heran
const CALL_EVERY = [7, 15], CALL_FIRST = 5;   // Sekunden bis zum nächsten Schrei (zufällig)
const CALL_LEN = 2.4, CALL_N = 2;    // ein Schrei (ebird_1/2 dauern 2,3–2,4 s); er schreit zweimal hintereinander, so lange ist das Fenster offen
const REC_T = 1.6;                   // so lange muss man insgesamt mitschneiden
const PARTS = 3;                     // sein Ruf hat drei Teile (eine je Phase), der Ring hat drei Abschnitte
const BLUE = 0x4F86B8, CREAM = 0xFFF6E2, INK = 0x2B2F36, TEAL = 0x3CC8B4;
const CALL_HEAR = 1400;              // so weit hört man seinen Ruf
// Phase 2, das Ei (Nachmittag): Ivy schiebt das Riesenei, indem sie dagegenläuft (dabei langsamer). Bleibt sie stehen,
// bleibt es liegen; Kanten, Bäume und Steine halten es auf, hinauf geht es nur über die Rampe. Nah am Nest rutscht es
// von selbst hinein (Trichter). Dann kommt er, stupst es an, setzt sich darauf und ruft: der zweite Teil.
const EGG_K = 1.5;                   // auf seiner Karte ist das Riesenei größer gezeichnet (sonst wirkt es wie ein Stein)
const EGG_R = 24;                    // Berührung Ivy ↔ Ei (Abstand wie beim Vogel: y doppelt gezählt)
const PUSH_SLOW = 0.55;              // so schnell ist Ivy, während sie schiebt
const NEST_PULL = 38, NEST_SLIDE = 26;   // so nah am Nest rutscht es von selbst hinein (Welt-Pixel pro Sekunde)
const BROOD_EVERY = [3, 5];          // beim Brüten ruft er oft, dann darf man auch näher heran (er wird nicht böse)
// Tageszeit (Andre): Phase 1 hell, Phase 2 leichte Abendstimmung (blendet langsam ein), Phase 3 Nacht (kommt mit Schritt 5)
// Phase 3, Nacht (Andre: nur mit Leise-Sohlen, aufnehmen mit E wie immer): dunkel bis auf den Lichtkreis um Ivys Antenne
// und Mondlicht auf der Wasserstelle; von ihm sieht man die Augen weit oben. Er hört jeden Schritt (ohne Sohlen weicht er
// ein Stück aus), mit Leise-Sohlen kommt Ivy nah heran; steht sie still, findet er sie am Geruch, schnuppert, riecht sein
// Ei an ihren Händen und ruft den letzten Teil.
const NIGHT = 0.9, NIGHT_COL = 0x0B1430, NIGHT_FADE = 8;   // Deckkraft, Farbe, Sekunden bis ganz dunkel
const DUSK_WAIT = 4;                 // nach dem 2. Teil: so lange brütet er noch, dann wird es Nacht und er geht zur Wasserstelle
const LAMP_R = 125;                  // Lichtkreis um die Antenne (sonst ist alles dunkel, auch die Wasserstelle: Andre)
const HEAR_R = 300;                  // so weit hört er Ivys Schritte (ohne Leise-Sohlen)
const SMELL_R = 150;                 // so nah: Aktionskarte „Hand hinhalten“ (E), dann kommt er und schnuppert
const ALERT_T = 3;                   // so lange steht das „!“ über ihm, wenn er sie gehört hat (während er ausweicht)
const BACK_OFF = 95, RETURN_T = 7;   // so weit weicht er aus, nach so vielen Sekunden geht er zurück ans Wasser
const SNIFF_T = 3;                   // so lange schnuppert er an ihr
const TRUST_EVERY = [2.5, 4];        // danach ruft er immer wieder
const EVENING = 0.17, EVENING_FADE = 0.002;
// Fang: er stupst Ivy das Ei zu; nach dem Funk ein Schnitt, Ivy und das Ei stehen schon auf der Plattform (ClearingScene.endlingCut)
const EGG_ON_LIFT = { x: 18, y: -5 };   // Platz des Eis auf der Plattform (von der Mitte aus)
// Neues Fangsystem (Standard, plan.md 4.8 Umbau 25. Dezember 2026): Verdachtsring, Sehkegel, Hörkreis wie die Lab-Tiere,
// Regler und Boni der Lichtung (src/lab.js), 3 Federn Geduld. Ist sein Ring voll, erschrickt er (eine Feder weg);
// sind alle weg, verschwindet er im Grasmeer und es geht ohne Ei heim.
const N_SEE = 340, N_CONE = 0.85, N_GRASS = 0.5;   // Sicht (Bogenmaß halber Kegel); steht Ivy im hohen Gras, nur halb so weit
const N_HEAR = 260, N_RUN = 1.6;                  // Gehen hört er so weit, Rennen weiter, Schleichen gar nicht (tagsüber)
const N_EGG_HEAR = 240;                           // das rollende Ei hört er auch, wenn Ivy schleicht
const N_NIGHT_SNEAK = 70, N_NIGHT_HEAR = 320;     // nachts: Schleichen bis 70, Gehen bis 320
const N_EGG_SENSE = 0.6;                          // Teil 2 (Ei rollen): sieht und hört Ivys Schritte nur so weit (Ablenken soll leicht sein)
const N_NIGHT_GRACE = 6;                          // bei Einbruch der Nacht: so lange Schonzeit, Ring leer
const N_CLOSE = 110;                              // so nah merkt er es immer (außer beim Fressen und Schreien)
const N_FILL = { see: 0.6, hear: 0.45, close: 0.9 }, N_DRAIN = 0.2;   // je Sekunde (mal Ring-Tempo bzw. geteilt durch Nervosität)
const N_GRACE = 4;                                // nach dem Erschrecken so lange keine neue Feder
const FEATHERS = 3;
const N_TURN = 0.45;                              // an einer Station dreht er sich mit dieser Chance (mal Nervosität) um
const N_SMELL = 380, N_EAT = 7;                   // Früchte riecht er so weit, frisst so lange (mal Vielfraß)
const rnd = (a, b) => a + Math.random() * (b - a);
const isoD = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class ElephantBird {
  constructor(scene, CS, FPS, spots = null) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    this.spots = spots;              // Karte des Endlings: Stationen, Nest, Ei, Weg der Ankunft
    const start = spots ? spots.arrive[0] : this.findSpot(scene.girl, 200, 330) || { x: scene.girl.x - 200, y: scene.girl.y + 60 };
    this.x = start.x; this.y = start.y; this.home = { ...start };
    this.back = false; this.mirror = true;
    this.img = scene.sprite('elephantbird-idle', 0, this.x, this.y).setScale(CS / scene.RES);
    this.shadow = spots ? scene.sprite('elephantbird-shadow', 0, this.x, this.y).setScale(2 * CS / scene.RES).setAlpha(SHADOW_A).setDepth(-4e4) : null;
    this.prints = [];
    this.egg = null;
    if (!spots) {
      const e = this.findSpot(start, 90, 150) || { x: start.x + 100, y: start.y };
      this.egg = { x: e.x, y: e.y, roll: 0, img: scene.sprite('elephantbird-eggRoll', 0, e.x, e.y).setScale(CS / scene.RES) };
    }
    this.anim = 'idle'; this.frame = 0; this.walkAcc = 0; this.stepN = 0; this.moving = false;
    this.task = null; this.queue = []; this.step = 0;
    this.sniffing = false;
    this.station = 0;
    this.parts = 0;                  // aufgenommene Teile seines Rufs
    this.recT = 0;                   // Fortschritt des laufenden Teils (geht nie verloren)
    this.recording = false; this.doneT = null; this.toldClose = false; this.toldCall = false;
    this.calling = false; this.callIn = CALL_FIRST;
    this.angry = false; this.calmT = 0; this.graceT = 0; this.growlT = 0;
    this.fxG = scene.add.graphics().setDepth(9.1e4);
    this.ghost = spots ? scene.sprite('elephantbird-idle', 0, this.x, this.y).setScale(CS / scene.RES).setTintFill(TEAL).setAlpha(0).setDepth(8.9e4) : null;
    this.hold = false;
    // Phase: follow (1), egg (2: Ei schieben), home (er geht zum Nest), brood (brütet, ruft den 2. Teil), rest (Platzhalter bis Phase 3)
    this.phase = 'follow';
    this.eggFree = false; this.pushT = -1; this.toldPush = false; this.toldBrood = false;
    this.light = spots ? scene.add.rectangle(0, 0, 10, 10, 0xE8743A).setOrigin(0, 0).setAlpha(0).setDepth(9.05e4) : null;
    this.lightA = 0;
    this.nightA = 0; this.night = null; this.duskT = 0; this.backT = 0; this.toldHeard = false; this.toldStill = false;
    this.gx = 0; this.gy = 0; this.alertT = 0; this.offering = false;
    this.neu = NEU && !!spots;
    this.sus = 0; this.feathers = FEATHERS; this.susGrace = 0; this.seesT = 0; this.heardT = 0; this.gone = false; this.fruit = null;
    if (this.neu) { this.coneG = scene.add.graphics().setDepth(-9.5e4); this.featherHud(); }
    if (spots) {
      this.hold = true; this.arriveT = 0; this.passT = null; this.said = false;
      this.queue.push({ kind: 'walk', path: spots.arrive.slice(1), v: ARRIVE_SPEED, arrive: true });
    }
  }

  // freier Platz im Ring um p, mit freiem Weg dorthin
  findSpot(p, r0, r1) {
    const s = this.s;
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * Math.PI * 2, r = rnd(r0, r1);
      const q = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.6 };
      if (s.walkable(q.x, q.y, 24) && !s.inLift(q, 1.3) && s.clearLine(p, q)) return q;
    }
    return null;
  }

  // Ivy kommt nicht durch ihn hindurch (wie bei der Schildkröte: weg von ihm geht immer)
  blocks(from, x, y) {
    const now = Math.hypot(this.x - from.x, (this.y - from.y) * 2), next = Math.hypot(this.x - x, (this.y - y) * 2);
    if (next < BLOCK_R * this.CS * 2 && next < now) return true;
    return this.spots ? this.pushEgg(from, x, y) : false;
  }

  // Ivy läuft gegen das Ei: es rollt vor ihr her (trifft sie es schräg, rollt es schräg weg). Geht es dort nicht weiter
  // (Kante, Baum, Stein, Vogel), hält es Ivy auf. Liegt es im Nest, ist es nur noch ein Hindernis.
  pushEgg(from, x, y) {
    const e = this.egg;
    if (!e) return false;
    const now = Math.hypot(e.x - from.x, (e.y - from.y) * 2), next = Math.hypot(e.x - x, (e.y - y) * 2);
    if (next >= EGG_R || next > now) return false;
    if (!this.eggFree) return true;
    const vx = e.x - x, vy = (e.y - y) * 2, l = Math.hypot(vx, vy) || 1;
    const nx = x + vx / l * EGG_R, ny = y + vy / l * EGG_R / 2;
    const s = this.s;
    if (!s.walkable(nx, ny, 6, e) || s.inLift({ x: nx, y: ny }, 1.1) || Math.hypot(this.x - nx, (this.y - ny) * 2) < BLOCK_R * this.CS * 2) return true;
    const m = Math.hypot(nx - e.x, ny - e.y);
    e.x = nx; e.y = ny; e.roll += m / (43 * EGG_K * this.CS);
    this.pushT = s.time_;
    this.flatten(e, LANE_T);
    if (!this.toldPush) { this.toldPush = true; radio(t('endlingEggPush')); }
    return false;
  }
  // Ivy ist langsamer, solange sie schiebt
  speedK() { return this.spots && this.s.time_ - this.pushT < 0.15 ? PUSH_SLOW : 1; }
  // hohes Gras um p platt drücken (Kacheln im Umkreis r)
  flatten(p, T, r = 30) {
    const s = this.s;
    if (!s.isl.tall) return;
    const ba = (p.y - 16) / 16, bb = p.x / 32, tx = Math.round((ba + bb) / 2), ty = Math.round((ba - bb) / 2);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const x = tx + i, y = ty + j;
      if (x < 0 || y < 0 || x >= s.N || y >= s.N || !s.isl.tall[x * s.N + y]) continue;
      const c = { x: (x - y) * 32, y: (x + y) * 16 + 16 };
      if (Math.hypot(c.x - p.x, (c.y - p.y) * 2) <= r + 22) s.flat.set(x * s.N + y, Math.max(s.flat.get(x * s.N + y) || 0, s.time_ + T));
    }
  }

  // ---------- Ablauf ----------
  next() {
    if (this.spots) return this.nextRoam();
    const k = SHOW[this.step++ % SHOW.length];
    if (k === 'walk') {
      const q = this.findSpot(this, 60, 200);
      const t = q && dist(q, this.home) < 300 ? q : this.findSpot(this.home, 20, 160);
      this.queue.push(t ? { kind: 'walk', path: [t] } : { kind: 'idle', T: 2 });
    } else if (k === 'idle') this.queue.push({ kind: 'idle', T: rnd(2.5, 4) });
    else if (k === 'egg') {
      // vor das Ei stellen, anstupsen (es rollt ein Stück), daraufsetzen, brüten, aufstehen
      const side = this.x < this.egg.x ? -1 : 1, d = 75 * this.CS;
      this.queue.push({ kind: 'walk', path: [{ x: this.egg.x + side * d, y: this.egg.y }] }, { kind: 'face', dir: -side },
        { kind: 'nudge' }, { kind: 'walk', path: ['egg'] }, { kind: 'sitDown' }, { kind: 'sit', T: 6 }, { kind: 'standUp' }, { kind: 'idle', T: 1.5 });
    } else this.queue.push({ kind: k });
  }

  // auf seiner Karte, Phase 1: von Station zu Station (über die Mitte des Grasmeers), dort fressen oder trinken.
  // Nach dem ersten Teil: Platzhalter bis Phase 2, er geht nervös zur Anhöhe mit dem Nest.
  nextRoam() {
    const sp = this.spots;
    if (this.phase === 'gone') { this.queue.push({ kind: 'idle', T: 5 }); return; }
    if (this.phase === 'egg') {
      // wartet nervös unten am Hang und schaut zum Ei
      const to = sp.watch;
      if (dist(this, to) > 30) {
        const mid = sp.arrive[sp.arrive.length - 1];
        this.queue.push({ kind: 'walk', path: dist(this, mid) < 60 ? [to] : [mid, to] });
        return;
      }
      const dir = this.egg && this.egg.x > this.x ? 1 : -1;
      this.queue.push({ kind: 'face', dir }, { kind: 'idle', T: rnd(1.5, 3) }, { kind: 'nervous' });
      if (Math.random() < 0.4) this.queue.push({ kind: 'rumble' });
      return;
    }
    if (this.phase === 'home') {
      // über die Rampe hinauf, neben das Ei, anstupsen, daraufsetzen
      const e = this.egg, side = this.x < e.x ? -1 : 1, d = 75 * this.CS;
      this.queue.push({ kind: 'walk', path: [...sp.ramp, { x: e.x + side * d, y: e.y }] }, { kind: 'face', dir: -side },
        { kind: 'nudge' }, { kind: 'walk', path: ['egg'] }, { kind: 'sitDown' }, { kind: 'brood' });
      this.phase = 'homing';
      return;
    }
    if (this.phase === 'homing' || this.phase === 'brood' || this.phase === 'rest') { this.queue.push({ kind: 'sit', T: 2 }); return; }
    if (this.phase === 'dusk') {
      // aufstehen, über die Rampe hinunter und durchs Grasmeer zur Wasserstelle
      const mid = sp.arrive[sp.arrive.length - 1];
      this.queue.push({ kind: 'standUp' }, { kind: 'walk', path: [sp.ramp[1], sp.ramp[0], sp.watch, mid, sp.stations[1]] }, { kind: 'face', dir: -1 }, { kind: 'arrive' });
      this.phase = 'leaving';
      return;
    }
    if (this.phase === 'given') {
      // bleibt bei seinem Nest und schaut zu, wie Ivy das Ei wegrollt
      this.queue.push({ kind: 'idle', T: rnd(2, 4) }, ...(Math.random() < 0.3 ? [{ kind: 'nervous' }] : []));
      return;
    }
    if (this.phase === 'night' || this.phase === 'trust' || this.phase === 'done') {
      // am Wasser: trinken, lauschen; nach dem Ausweichen geht er zurück
      const to = sp.stations[1];
      if (dist(this, to) > 30 && this.phase === 'night') { this.queue.push({ kind: 'walk', path: [to] }, { kind: 'face', dir: -1 }); return; }
      this.queue.push({ kind: 'idle', T: rnd(2, 3.5) }, ...(this.phase === 'night' ? [{ kind: 'drink' }] : []));
      return;
    }
    const st = sp.stations, i = this.station % st.length, to = st[i], water = i === 1;
    if (dist(this, to) > 30) {
      const mid = sp.arrive[sp.arrive.length - 1];
      const path = dist(this, mid) < 60 || dist(to, mid) > dist(this, to) ? [to] : [mid, to];
      this.queue.push({ kind: 'walk', path }, { kind: 'face', dir: i === 2 ? 1 : -1 });
      return;
    }
    this.station++;
    // neues System: zwischen Fressen und Trinken schaut er sich um, manchmal dreht er sich dafür um (Nervosität)
    const turn = () => (this.neu && Math.random() < N_TURN * this.nerv() ? [{ kind: 'turn' }] : []);
    this.queue.push({ kind: water ? 'drink' : 'eat' }, ...turn(), { kind: 'idle', T: rnd(1.5, 3) }, { kind: water ? 'drink' : 'eat' }, ...turn(), { kind: 'idle', T: rnd(1, 2.5) });
  }

  // Phase 1 läuft (nach der Ankunft, solange der erste Teil fehlt)
  following() { return !!this.spots && !this.hold && this.phase === 'follow'; }
  // Aktionskarte „Ruf aufnehmen“: nur während er schreit und Ivy nah genug ist (beim Brüten auch etwas weiter weg)
  canRecord() {
    if (!this.calling) return false;
    const d = dist(this.s.girl, this);
    const R = REC_R * this.recK();
    return (this.following() && d < R) || ((this.phase === 'brood' || this.phase === 'trust') && d < R * 1.4);
  }
  // Ivy nimmt auf (jedes Bild, solange das Ritual läuft): 'done', wenn der Teil fertig ist, 'end', wenn er aufhört zu schreien
  recordStep(dt) {
    if (!this.calling) { this.recording = false; return 'end'; }
    this.recording = true;
    this.recT += dt;
    if (this.recT < REC_T) return null;
    this.recording = false; this.recT = 0; this.parts++; this.doneT = 0;
    this.calling = false;
    this.task = null;
    sfx('ping');
    if (this.parts === 1) {
      this.queue = [{ kind: 'idle', T: 2.5 }, { kind: 'nervous' }];
      radio(t('endlingPart1'));
      this.startEgg();
    } else if (this.parts === 2) {
      this.queue = [];
      this.phase = 'rest'; this.duskT = 0;
      radio(t('endlingPart2'));
    } else {
      // Fang (Andre, 8. Dezember 2026): er bleibt draußen, der Letzte seiner Art. Freude, dann geht er zurück zu seinem Nest
      // und stupst Ivy das Ei zu; sie rollt es zum Aufzug, in der Zuflucht schlüpft es
      const sp = this.spots, mid = sp.arrive[sp.arrive.length - 1], n = sp.nest;
      this.queue = [{ kind: 'joy' }, { kind: 'walk', v: SPEED * 2, path: [mid, sp.watch, sp.ramp[0], sp.ramp[1], { x: n.x + 70 * this.CS, y: n.y - 6 }] },
        { kind: 'face', dir: -1 }, { kind: 'giveEgg' }];
      this.phase = 'done';
      radio(t('endlingPart3'));
      if (this.neu) this.rollEgg();
    }
    return 'done';
  }
  recordStop() { this.recording = false; }       // weggegangen: der Fortschritt bleibt

  // Phase 1: Schrei auslösen, böse werden, wieder ruhig werden
  updateFollow(dt) {
    const g = this.s.girl, d = dist(g, this);
    if (this.calling) return;
    if (!this.neu) {
    if (this.graceT > 0) this.graceT -= dt;
    if (!this.angry && d < ANGRY_R && this.graceT <= 0) {
      this.angry = true; this.calmT = 0; this.growlT = 0.3;
      this.queue = []; this.task = { kind: 'glare', t: 0 };
      if (!this.toldClose) { this.toldClose = true; radio(t('endlingTooClose')); }
    }
    if (this.angry) {
      this.back = false; this.mirror = g.x > this.x;            // er schaut sie die ganze Zeit an
      if ((this.growlT -= dt) <= 0) { this.growlT = 2.6; this.growl(); }
      this.calmT = d > CALM_R ? this.calmT + dt : 0;
      if (this.calmT > CALM_T) { this.angry = false; this.task = null; this.callIn = Math.max(this.callIn, 2.5); }
      return;
    }
    }
    if (this.task && this.task.kind === 'glare') return;   // neues System: nach dem Erschrecken erst ausschauen lassen
    if ((this.callIn -= dt) <= 0) {
      // jetzt schreit er, wo er gerade ist (bleibt dafür stehen, läuft danach weiter)
      this.calling = true; this.callIn = rnd(...CALL_EVERY);
      if (this.task && this.task.kind === 'walk') this.queue.unshift(this.task);
      this.task = { kind: 'scream', t: 0, n: -1 };
      this.back = false;
      if (!this.toldCall && d < 900) { this.toldCall = true; radio(t('endlingCall')); }
    }
  }

  // Phase 2 beginnt: das Ei liegt unten am Hang im Gras, eine platte Spur führt von der Rampe hin
  startEgg() {
    const s = this.s, sp = this.spots, e = sp.egg;
    this.phase = 'egg';
    this.egg = { x: e.x, y: e.y, roll: 0, img: s.sprite('elephantbird-eggRoll', 0, e.x, e.y).setScale(EGG_K * this.CS / s.RES) };
    this.eggFree = true;
    const L = sp.lane;
    for (let i = 0; i + 1 < L.length; i++) {
      const n = Math.ceil(dist(L[i], L[i + 1]) / 20);
      for (let k = 0; k <= n; k++) this.flatten({ x: L[i].x + (L[i + 1].x - L[i].x) * k / n, y: L[i].y + (L[i + 1].y - L[i].y) * k / n }, 1e6, 8);
    }
    this.flatten(e, 1e6, 40);
  }
  // Phase 2: das Ei rutscht nah am Nest von selbst hinein; dann kommt er
  updateEgg(dt) {
    const e = this.egg, n = this.spots.nest, s = this.s;
    if (!e || !this.eggFree || this.given) return;   // sein Geschenk rutscht nicht wieder ins Nest
    const d = Math.hypot(n.x - e.x, (n.y - e.y) * 2);
    if (d > NEST_PULL || s.elev(e.x, e.y) < s.E - 1) return;
    const target = { x: n.x, y: n.y + 2 }, l = dist(e, target), v = Math.min(l, NEST_SLIDE * dt);
    if (l > 0.5) { e.x += (target.x - e.x) / l * v; e.y += (target.y - e.y) / l * v; e.roll += v / (43 * EGG_K * this.CS); return; }
    this.eggFree = false;
    this.phase = 'home'; this.queue = []; this.task = null;
    sfx('pop_2', { group: 'pop' });
    radio(t('endlingEggHome'));
  }
  // beim Brüten: ruft immer wieder (er wird dabei nicht böse)
  updateBrood(dt) {
    if (this.phase !== 'brood' || this.calling || !this.task || this.task.kind !== 'brood') return;
    if ((this.callIn -= dt) > 0) return;
    this.calling = true; this.callIn = rnd(...BROOD_EVERY);
    this.task = { kind: 'scream', t: 0, n: -1, sit: true };
    if (!this.toldBrood) { this.toldBrood = true; radio(t('endlingBrood')); }
  }

  // Phase 3: es wird Nacht, er hört Ivys Schritte, findet sie am Geruch, ruft den letzten Teil
  updateNight(dt) {
    const s = this.s, g = s.girl, d = dist(g, this);
    const moved = Math.hypot(g.x - this.gx, g.y - this.gy) > 0.3;
    this.gx = g.x; this.gy = g.y;
    if (this.phase === 'rest' && (this.duskT += dt) > DUSK_WAIT) { this.phase = 'dusk'; this.queue = []; this.task = null; }
    if (this.phase !== 'night') {
      if (this.phase === 'trust') this.updateTrust(dt);
      return;
    }
    const T = this.task, busy = (T && (T.kind === 'smell' || T.sniffWalk)) || this.queue.some((q) => q.kind === 'smell');
    // ohne Leise-Sohlen: er hört sie, hebt den Kopf, dröhnt und weicht ein Stück aus (bleibt aber sichtbar)
    if (!this.neu && moved && !s.isQuiet() && d < HEAR_R && !(T && T.kind === 'walk' && T.away)) {
      this.dodge();
      if (!this.toldHeard) { this.toldHeard = true; radio(t('endlingHeard')); }
      return;
    }
    if (busy) return;
    // leise nah heran: jetzt die Hand hinhalten (Aktionskarte)
    if (this.canOffer() && !this.toldStill) { this.toldStill = true; radio(t('endlingStill')); }
  }
  // nachts gehört: er hebt den Kopf, dröhnt und weicht ein Stück aus (bleibt aber sichtbar)
  dodge() {
    const s = this.s, g = s.girl, d = dist(g, this);
    {
      const ux = (this.x - g.x) / (d || 1), uy = (this.y - g.y) / (d || 1);
      let to = null;
      for (const r of [BACK_OFF, BACK_OFF * 0.6]) for (const a of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) {
        if (to) break;
        const c = Math.cos(a), sn = Math.sin(a), q = { x: this.x + (ux * c - uy * sn) * r, y: this.y + (ux * sn + uy * c) * r * 0.6 };
        if (s.walkable(q.x, q.y, 8) && Math.abs(s.elev(q.x, q.y) - s.elev(this.x, this.y)) < 2) to = q;
      }
      this.queue = [...(to ? [{ kind: 'walk', path: [to], away: true }] : []), { kind: 'face', dir: g.x > this.x ? 1 : -1 }, { kind: 'idle', T: RETURN_T }];
      this.task = { kind: 'rumble', t: 0 };
      this.alertT = ALERT_T;
    }
  }

  // ---------- neues Fangsystem (Sinne, Federn, Futter) ----------
  nerv() { return this.s.lab ? this.s.lab.nerv : 1; }
  recK() { return this.neu && this.s.lab ? this.s.lab.rec * (bonus('scan') ?? 1) : 1; }
  // Blickrichtung (wie die Lab-Tiere): beim Laufen in Laufrichtung
  facing() {
    const fx = this.back ? (this.mirror ? -1 : 1) : (this.mirror ? 1 : -1), fy = this.back ? -1 : 1;
    return { x: fx / Math.SQRT2, y: fy / Math.SQRT2 };
  }
  inCone(p) {
    const f = this.facing(), vx = p.x - this.x, vy = (p.y - this.y) * 2, l = Math.hypot(vx, vy);
    return l < 1 || (f.x * vx + f.y * vy) / l >= Math.cos(N_CONE);
  }
  // schaut er gerade? (fressen, trinken, schreien, brüten: nein)
  looking() {
    const T = this.task;
    if (!T || this.calling || this.phase === 'night') return false;
    if (T.toFruit) return false;   // auf dem Weg zur Frucht hat er nur Augen für sie
    return T.kind === 'idle' || T.kind === 'walk' || T.kind === 'nervous' || T.kind === 'rumble' || T.kind === 'glare' || T.kind === 'face' || T.kind === 'turn';
  }
  sensing() { return this.neu && !this.hold && !this.gone && (this.phase === 'follow' || this.phase === 'egg' || this.phase === 'night'); }
  seeR() {
    const s = this.s, L = s.lab, g = s.girl;
    let R = N_SEE * (L ? L.seeW() : 1) * (s.isQuiet() ? (L ? L.sneakSee : 0.6) : 1);
    if (s.tallAt(g.x, g.y)) R *= N_GRASS;
    if (this.phase === 'egg') R *= N_EGG_SENSE;
    return R;
  }
  hearR(moving) {
    const s = this.s, L = s.lab, w = L ? L.wx() : {}, pushing = s.time_ - this.pushT < 0.3;
    let H = this.phase === 'night' ? (s.isQuiet() ? N_NIGHT_SNEAK : N_NIGHT_HEAR) : s.isQuiet() ? 0 : N_HEAR * (s.isRunning() ? N_RUN : 1);
    if (!moving) H = 0;
    if (this.phase === 'egg') H *= N_EGG_SENSE;   // nur Schritte; das rollende Ei (unten) bleibt so laut
    if (pushing) H = Math.max(H, N_EGG_HEAR);
    H *= w.rain ? 0.5 : w.fog ? 1.4 : 1;
    if (this.task && this.task.kind === 'feast') H *= 0.4;
    return H;
  }
  updateSenses(dt) {
    const s = this.s, g = s.girl, L = s.lab;
    this.seesT = Math.max(0, this.seesT - dt); this.heardT = Math.max(0, this.heardT - dt);
    const drain = () => { this.sus = Math.max(0, this.sus - N_DRAIN / this.nerv() * dt); };
    if (!this.sensing() || !L) { drain(); return; }
    if (this.susGrace > 0) { this.susGrace -= dt; drain(); return; }
    const d = isoD(g, this), moving = g.still < 0.15, eating = this.task && this.task.kind === 'feast';
    let add = 0;
    if (this.looking() && d < this.seeR() && this.inCone(g)) { add += N_FILL.see * (moving ? 1 : 0.5); this.seesT = 0.3; }
    if (d < this.hearR(moving)) { add += N_FILL.hear; this.heardT = 0.3; }
    if (d < N_CLOSE && !eating && !this.calling && this.phase !== 'night') add += N_FILL.close;
    if (add > 0) this.sus = Math.min(1, this.sus + add * L.fill * dt);
    else drain();
    if (this.sus >= 1) this.startle();
  }
  // Ring voll: er erschrickt, eine Feder Geduld ist weg
  startle() {
    const s = this.s;
    this.sus = 0.35; this.susGrace = N_GRACE; this.feathers--; this.alertT = ALERT_T;
    this.growl();
    this.calling = false; this.recording = false; this.offering = false;
    this.dropFruit();
    this.featherHud();
    if (this.feathers <= 0) { this.leave(); return; }
    radio(t(this.feathers === FEATHERS - 1 ? 'endlingFeather1' : 'endlingFeather2'));
    if (this.phase === 'night') { this.dodge(); return; }
    // tagsüber: er starrt sie an, dann zieht er weiter (in Phase 1 zur nächsten Station)
    this.queue = []; this.task = { kind: 'glare', t: 0, T: 2.2 };
    this.back = false; this.mirror = s.girl.x > this.x;
  }
  // alle Federn weg: er verschwindet im Grasmeer, es geht ohne Ei heim
  leave() {
    const s = this.s, g = s.girl, sp = this.spots;
    this.gone = true; this.phase = 'gone'; this.queue = [];
    const far = [...sp.stations, sp.arrive[sp.arrive.length - 1]].sort((a, b) => dist(b, g) - dist(a, g))[0];
    this.task = { kind: 'walk', path: [far], v: SPEED * 2.2, t: 0 };
    radio(t('endlingGone'), () => s.endlingFail());
  }
  dropFruit() {
    if (this.fruit) { this.fruit.eater = null; this.fruit = null; }
    if (this.task && this.task.kind === 'feast') this.task = null;
    this.queue = this.queue.filter((q) => q.kind !== 'feast' && !q.toFruit);
    if (this.task && this.task.toFruit) this.task = null;
  }
  // Futter (Phase 1 und 2): er riecht eine Frucht, geht hin und frisst; dabei sieht er nichts und hört schlecht
  seekFruit() {
    const s = this.s, L = s.lab;
    if (this.fruit && !(this.task && (this.task.kind === 'feast' || this.task.toFruit)) && !this.queue.some((q) => q.kind === 'feast')) { this.fruit.eater = null; this.fruit = null; }
    if (!this.neu || !L || this.fruit || this.calling || this.gone || this.hold) return;
    if (this.phase !== 'follow' && this.phase !== 'egg') return;
    if (this.task && (this.task.kind === 'glare' || this.task.kind === 'scream' || this.task.kind === 'nudge')) return;
    const R = N_SMELL * (L.wx().rain ? 0.6 : 1);
    const f = (s.fruits || []).filter((q) => !q.fish && !q.eater && dist(q, this) < R).sort((a, b) => dist(a, this) - dist(b, this))[0];
    if (!f) return;
    f.eater = this; this.fruit = f;
    const side = this.x < f.x ? -1 : 1, H = (s.art.figs.elephantbird.HEAD || [-36, -164])[0];
    let spot = { x: f.x - side * H * this.CS, y: f.y - 1 };
    if (!s.walkable(spot.x, spot.y, 10)) spot = { x: f.x, y: f.y };
    this.queue = [{ kind: 'walk', path: [spot], toFruit: true }, { kind: 'face', dir: -side }, { kind: 'feast' }];
    this.task = null;
    if (!this.toldFruit) { this.toldFruit = true; radio(t('endlingFruit')); }
  }
  // Seltenheit des Eis (plan.md 4.8): je tiefer die Lichtung, desto eher selten (blau) oder episch (lila).
  // Küken gewählt (Andre, 25. Dezember 2026, stil-tests/ebchick-selten.cjs): selten S1 Dunkelflaum mit Tupfen / S2 Hellflaum
  // mit Sprenkeln, episch E2 Schwarzes Küken / E3 Goldflaum mit Sattel. Test: ?eggtier=rare|epic
  rollEgg() {
    const q = new URLSearchParams(location.search).get('eggtier');
    const st = (this.s.lab && this.s.lab.k.step) || 0, pE = Math.min(0.2, 0.03 * st), pR = Math.min(0.45, 0.08 * st), r = Math.random();
    this.eggTier = q === 'rare' || q === 'epic' ? q : r < pE ? 'epic' : r < pE + pR ? 'rare' : null;
    this.eggLook = this.eggTier === 'epic' ? (Math.random() < 0.5 ? 'black' : 'gold') : this.eggTier === 'rare' ? (Math.random() < 0.5 ? 'dark' : 'light') : null;
  }
  // Federn oben in der Mitte (DOM, wie die Spur im Tank)
  featherHud() {
    const ui = document.getElementById('ui');
    if (!ui) return;
    if (!this.hud) {
      this.hud = document.createElement('div');
      this.hud.className = 'eb-feathers';
      this.hud.style.cssText = 'position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:4px;padding:5px 10px;background:rgba(251,243,228,.92);border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.18);pointer-events:none;z-index:5';
      ui.append(this.hud);
      this.s.events.once('shutdown', () => { this.hud.remove(); });
    }
    this.hud.innerHTML = Array.from({ length: FEATHERS }, (_, i) => `<img src="art/icon-clue-feather.svg" alt="" style="width:28px;height:28px;${i < this.feathers ? '' : 'opacity:.22;filter:grayscale(1)'}">`).join('');
  }
  // Sichtkegel und Hörkreis am Boden (wie die Lab-Tiere; K schaltet aus)
  drawCone() {
    const G = this.coneG, s = this.s, g = s.girl, L = s.lab;
    G.clear();
    if (!this.sensing() || (L && L.cone === false) || isoD(g, this) > 900) return;
    const cy = this.y - s.elev(this.x, this.y), moving = g.still < 0.15;
    const H = this.hearR(true);
    if (H > 1) {
      const on = this.heardT > 0, n = 48;
      G.lineStyle(on ? 2 : 1.2, on ? 0x8FC7E8 : 0xDDEBF2, on ? 0.75 : 0.4);
      for (let i = 0; i < n; i += 2) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
        G.lineBetween(this.x + Math.cos(a0) * H, cy + Math.sin(a0) * H / 2, this.x + Math.cos(a1) * H, cy + Math.sin(a1) * H / 2);
      }
    }
    if (!this.looking()) return;
    const f = this.facing(), th = Math.atan2(f.y, f.x), R = this.seeR(), hot = this.seesT > 0, N = 24;
    const pts = [{ x: this.x, y: cy }];
    for (let i = 0; i <= N; i++) { const a = th - N_CONE + 2 * N_CONE * i / N; pts.push({ x: this.x + Math.cos(a) * R, y: cy + Math.sin(a) * R / 2 }); }
    G.fillStyle(hot ? 0xE0902E : 0xFFF7EA, hot ? 0.24 : 0.16).fillPoints(pts, true);
    void moving;
  }
  // Aktionskarte „Hand hinhalten“: nachts nah bei ihm, er weicht gerade nicht aus
  canOffer() {
    if (this.phase !== 'night' || this.offering) return false;
    const T = this.task;
    return dist(this.s.girl, this) < SMELL_R && !(T && (T.away || T.kind === 'rumble')) && !this.queue.some((q) => q.away);
  }
  // Ivy hält die Hand hin (jedes Bild, solange sie stillsteht): er kommt, senkt den Kopf und schnuppert; true, wenn er sie erkannt hat
  offerStep() {
    const s = this.s, g = s.girl;
    if (!this.offering) {
      this.offering = true;
      const side = g.x < this.x ? 1 : -1;
      const spot = { x: g.x + side * 62 * this.CS, y: g.y - 2 };
      this.queue = [{ kind: 'face', dir: -side }, { kind: 'smell' }];
      this.task = s.walkable(spot.x, spot.y, 10) && dist(spot, this) > 6 ? { kind: 'walk', path: [spot], sniffWalk: true, t: 0 } : null;
    }
    return this.phase === 'trust';
  }
  // weggegangen, bevor er sie erkannt hat: er geht zurück ans Wasser, später noch einmal versuchen
  offerStop() {
    if (!this.offering) return;
    this.offering = false;
    if (this.phase === 'night') { this.task = null; this.queue = []; }
  }
  // nach dem Schnuppern: er kennt sie und ruft immer wieder (aufnehmen mit E)
  updateTrust(dt) {
    if (this.calling) return;
    if ((this.callIn -= dt) > 0) return;
    this.calling = true; this.callIn = rnd(...TRUST_EVERY);
    this.back = false; this.mirror = this.s.girl.x > this.x;
    this.task = { kind: 'scream', t: 0, n: -1 };
  }

  // leises, tiefes Grummeln (sein eigener Ruf, tiefer und leise): nervös beim Ei, beim Schnuppern
  grumble(vol) { sfx('ebird', { vol, detune: -500 - Math.random() * 100 }); }
  // Warnlaut, wenn Ivy zu nah ist (Phase 1) oder er sie nachts hört: tiefes Grollen, überall derselbe (Andre)
  growl() { sfx('hippo_2', { vol: 0.45, detune: -1300 - Math.random() * 100 }); }

  // sein Ruf: einer der beiden Schreie (Sounds/Elefant Bird.mp3), leiser je weiter weg
  callSound(near = false) {
    const d = dist(this.s.girl, this), k = near ? 1 : Math.max(0, 1 - d / CALL_HEAR);
    if (k > 0) sfx('ebird', { vol: 0.25 + 0.95 * k * k, detune: (Math.random() * 2 - 1) * 60 });
  }
  head() {
    const H = this.s.art.figs.elephantbird.HEAD || [-36, -164];
    return { x: this.x + (this.mirror ? -H[0] : H[0]) * this.CS, y: this.groundY() + H[1] * this.CS };
  }

  start(task) {
    this.task = task; task.t = 0;
    if (task.kind === 'walk') task.path = task.path.map((p) => (p === 'egg' ? { x: this.egg.x + (this.mirror ? -1 : 1) * 4, y: this.egg.y - 1 } : p));
  }

  update(dt) {
    const s = this.s, g = s.girl;
    // Ankunft: erst wenn der Aufzug unten ist und nach einer kurzen Stille geht er los
    if (this.hold && (s.phase !== 'play' || (this.arriveT += dt) < ARRIVE_WAIT)) { this.updatePrints(); return; }
    if (this.hold) this.arrival(dt);
    if (this.following()) this.updateFollow(dt);
    if (this.spots && !this.hold) { this.updateEgg(dt); this.updateBrood(dt); this.updateNight(dt); }
    if (this.neu) { this.seekFruit(); this.updateSenses(dt); }
    if (this.doneT !== null) this.doneT += dt;
    if (this.alertT > 0) this.alertT = Math.max(0, this.alertT - dt);
    // Schnuppern: Ivy steht still dicht bei ihm (nicht auf seiner Karte: dort kommt das mit Phase 3)
    const busyEgg = this.task && ['nudge', 'sitDown', 'sit', 'standUp'].includes(this.task.kind);
    if (!this.spots && !this.sniffing && !busyEgg && g.still > SNIFF_STILL && dist(g, this) < SNIFF_NEAR) {
      this.sniffing = true; this.queue = [];
      const side = g.x < this.x ? 1 : -1;                // er steht rechts von ihr → Blick nach links
      const spot = { x: g.x + side * 62 * this.CS, y: g.y - 2 };
      this.task = null;
      this.queue.push(...(s.walkable(spot.x, spot.y, 10) ? [{ kind: 'walk', path: [spot] }] : []), { kind: 'face', dir: -side }, { kind: 'sniff' });
    }
    if (this.sniffing && (g.still === 0 && dist(g, this) > SNIFF_AWAY)) { this.sniffing = false; this.task = null; this.queue = []; }

    if (!this.task) { if (!this.queue.length) this.next(); this.start(this.queue.shift()); }
    const T = this.task, F = this.FPS;
    T.t += dt;
    this.moving = false;
    const done = () => { this.task = null; };
    switch (T.kind) {
      case 'walk': {
        const to = T.path[0];
        const dx = to.x - this.x, dy = to.y - this.y, l = Math.hypot(dx, dy), v = Math.min(l, (T.v || SPEED) * dt);
        if (l < 1 || T.t > 30) {
          T.path.shift(); T.t = 0;
          if (T.arrive) { T.v = SPEED; if (this.passT === null) this.passT = 0; }   // vorbei: ab jetzt gemächlich ins Gras
          if (!T.path.length) done();
          break;
        }
        this.x += dx / l * v; this.y += dy / l * v;
        this.moving = true;
        this.back = dy < -0.15 * l ? true : dy > 0.15 * l ? false : this.back;
        this.mirror = this.back ? dx < 0 : dx > 0;
        this.walkAcc += v / (s.art.figs.elephantbird.TRAVEL * this.CS / 12);
        this.set(this.back ? 'walkBack' : 'walk', this.walkAcc);
        this.footfall(dx / l, dy / l);
        if (this.spots) this.trample(dx / l, dy / l);
        break;
      }
      case 'glare': this.set('glare', T.t * F); if (T.T && T.t > T.T) done(); break;   // bis Ivy zurückgeht (updateFollow); neues System: kurz
      case 'turn': this.back = false; this.mirror = !this.mirror; this.set('idle', 0); done(); break;   // dreht sich um (schaut in die andere Richtung)
      case 'feast': {                                            // frisst eine Frucht von Ivy (neues System)
        const N = s.S['elephantbird-eat'].N, dur = N_EAT * (s.lab ? s.lab.eatK : 1);
        T.dur = dur; this.back = false;
        this.set('eat', (T.t * F) % N);
        if (!this.fruit || T.t > dur) {
          if (this.fruit) { if (s.fruits.includes(this.fruit)) s.removeFruit(this.fruit); this.fruit = null; }
          this.grumble(0.25); done();
        }
        break;
      }
      case 'scream': {                                           // ein Schrei = das Aufnahme-Fenster
        if (this.recording) this.mirror = g.x > this.x;          // beim Aufnehmen dreht er sich zu ihr
        const n = Math.floor(T.t / CALL_LEN);
        // nimmt Ivy schon auf, schreit er weiter, bis sie fertig ist (Andre: wer angefangen hat, schafft es auch)
        if (n !== T.n && (n < CALL_N || this.recording)) { T.n = n; this.callSound(this.recording); }
        this.set(T.sit ? 'sitCall' : 'call', Math.min(35, (T.t % CALL_LEN) / CALL_LEN * 36));
        if (T.t >= CALL_LEN * CALL_N && !this.recording) {
          this.calling = false; this.graceT = ANGRY_GRACE; done();
          if (T.sit && this.phase === 'brood') this.task = { kind: 'brood', t: 0 };
        }
        break;
      }
      case 'rumble': {                                           // leises nervöses Dröhnen (Kehle), Phase 2
        if (T.t === dt) { if (this.phase === 'night') this.growl(); else this.grumble(0.3 * Math.max(0.25, 1 - dist(g, this) / THUD_R)); }
        this.back = false; this.set('nervous', T.t * F); if (T.t * F >= 24) done(); break;
      }
      case 'smell': {                                            // schnuppert an Ivy (Kopf auf ihrer Höhe)
        this.set('sniff', T.t * F < 48 ? T.t * F : 18 + ((T.t * F - 18) % 30));
        if (T.t > SNIFF_T) {
          done(); this.phase = 'trust'; this.callIn = 1.2; this.offering = false;
          this.grumble(0.4);
          radio(t('endlingSmell'));
        }
        break;
      }
      case 'arrive':                                             // an der Wasserstelle angekommen: jetzt ist Nacht
        if (this.phase === 'leaving') { this.phase = 'night'; this.sus = 0; this.susGrace = N_NIGHT_GRACE; radio(t('endlingNight')); }
        done(); break;
      case 'giveEgg': {                                          // stupst das Ei aus dem Nest zur Rampe hin, dann gehört es Ivy
        this.set('nudge', T.t * F);
        const e = this.egg, to = this.spots.ramp[1];
        if (!T.from && T.t * F > 10) T.from = { x: e.x, y: e.y };
        if (T.from) {
          const k = Math.min(1, (T.t * F - 10) / 30), want = { x: T.from.x + (to.x - T.from.x) * 0.55 * k, y: T.from.y + (to.y - T.from.y) * 0.55 * k };
          e.roll += dist(e, want) / (43 * EGG_K * this.CS); e.x = want.x; e.y = want.y;
          this.flatten(e, LANE_T);
        }
        if (T.t * F > 44) {
          done(); this.phase = 'given'; this.given = true;
          if (this.eggTier) { radio(t('endlingGive')); radio(t(this.eggTier === 'epic' ? 'endlingEggEpic' : 'endlingEggRare'), () => this.s.endlingCut()); }
          else radio(t('endlingGive'), () => this.s.endlingCut());
        }
        break;
      }
      case 'brood':                                              // sitzt auf dem Ei (bleibt, ruft ab und zu, siehe updateBrood)
        if (this.phase === 'homing') { this.phase = 'brood'; this.callIn = 1.2; }
        this.set('sit', T.t * F); break;
      case 'face': this.back = false; this.mirror = T.dir > 0; done(); break;
      case 'idle': this.set(this.back ? 'idleBack' : 'idle', s.time_ * F); if (T.t > T.T) done(); break;
      case 'nervous': this.back = false; this.set('nervous', T.t * F); if (T.t * F >= 48) done(); break;
      case 'sniff': this.set('sniff', T.t * F); if (T.t * F >= 48) T.t = 18 / F; break;   // nach dem Senken schnuppert er weiter
      case 'sitDown': this.set('sitDown', Math.min(11, T.t * F * 0.6)); if (T.t * F * 0.6 >= 12) done(); break;
      case 'standUp': this.set('sitDown', Math.max(0, 11 - T.t * F * 0.6)); if (T.t * F * 0.6 >= 12) done(); break;
      case 'sit': this.set('sit', T.t * F); if (T.t > T.T) done(); break;
      case 'nudge': {
        this.set('nudge', T.t * F);
        // bei jedem Stoß rollt das Ei ein Stück weiter (zwei Stöße)
        const pushes = Math.min(2, Math.floor(T.t * F / 12 + 0.6));
        const want = pushes * 9 * this.CS, dir = this.mirror ? 1 : -1;
        T.moved = T.moved || 0;
        if (T.moved < want && !this.spots) {             // im Nest bleibt das Ei, wo es ist
          const v = Math.min(want - T.moved, 30 * dt);
          const nx = this.egg.x + dir * v;
          if (s.walkable(nx, this.egg.y, 4)) { this.egg.x = nx; this.egg.roll += v / (43 * this.CS); }
          T.moved += v;
        }
        if (T.t * F >= 48) done();
        break;
      }
      default: {                                          // einmal abspielen: call, eat, drink, joy
        const N = s.S[`elephantbird-${T.kind}`].N;
        this.back = false;
        this.set(T.kind, T.t * F);
        if (T.t * F >= N) done();
      }
    }
    this.updatePrints();
  }

  set(anim, frame) { this.anim = anim; this.frame = frame; }

  // Ankunftsszene: sie dreht sich zu ihm, wenn er nah ist; nach dem Vorbeigehen ist sie wieder frei (der Funk „nicht bewegen“
  // kommt gleich mit dem ersten Schritt, siehe footfall)
  arrival(dt) {
    const s = this.s, g = s.girl, d = dist(g, this);
    if (d < LOOK_NEAR) { g.back = false; g.mirror = this.x < g.x; }
    if (this.passT !== null && (this.passT += dt) > ARRIVE_FREE) {
      this.hold = false;
      radio(t('introMadagascar'));
    }
  }

  // Fuß setzt auf (zweimal je Schrittfolge): dumpfer Schlag, Kamera wackelt in der Nähe, Fußabdruck auf seiner Karte
  footfall(ux, uy) {
    const n = Math.floor((this.walkAcc + 3) / 6);
    if (n === this.stepN) return;
    this.stepN = n;
    const s = this.s, d = dist(s.girl, this);
    // Ankunft: gleich beim ersten fernen Schritt funkt Prof. Noah leise (da kann Ivy sich wirklich nicht bewegen)
    if (this.hold && !this.said) { this.said = true; radio(t('endlingDontMove')); }
    const k = Math.max(0, 1 - d / THUD_R);
    if (k > 0) sfx('step_stone', { group: 'step', vol: 0.4 + 2.8 * k * k, detune: -1500 - Math.random() * 200 });
    if (d < SHAKE_R && s.phase !== 'done') s.cameras.main.shake(140, SHAKE * (1 - d / SHAKE_R));
    // das Gras im Bild zittert bei jedem Schritt ein wenig (je näher, desto mehr)
    if (k > 0.25) { const v = s.cameras.main.worldView; for (const img of s.grassImgs) if (v.contains(img.x, img.y)) img.rT = Math.max(img.rT, 0.25 * k); }
    if (!this.spots) return;
    // abwechselnd links und rechts der Laufrichtung, Zehen zeigen nach vorn
    const side = n % 2 ? 1 : -1, off = 7 * this.CS;
    const p = { x: this.x - uy * off * side, y: this.y + ux * off * side * 0.5 };
    let pr = this.prints.length >= PRINTS ? this.prints.shift() : null;
    if (!pr) pr = { img: s.sprite('elephantbird-print', 0, p.x, p.y).setScale(this.CS / s.RES).setDepth(-5e4) };
    pr.x = p.x; pr.y = p.y; pr.born = s.time_;
    pr.img.setPosition(p.x, p.y - s.elev(p.x, p.y)).setRotation(Math.atan2(uy * 0.5, ux) + Math.PI).setAlpha(1).setVisible(true);
    this.prints.push(pr);
  }
  updatePrints() {
    const t = this.s.time_;
    for (const pr of this.prints) {
      const age = t - pr.born;
      pr.img.setAlpha(Math.max(0, Math.min(1, (PRINT_T - age) / 20)));
    }
  }
  // Schneise: das hohe Gras, durch das er gegangen ist, liegt lange platt (Weg zum Folgen). Nur hinter ihm: vor und neben
  // ihm bleibt es hoch, sonst sähe man mehr als Kopf und Hals.
  trample(ux, uy) {
    const s = this.s;
    if (!s.isl.tall) return;
    const [ba, bb] = [(this.y - 16) / 16, this.x / 32], tx = Math.round((ba + bb) / 2), ty = Math.round((ba - bb) / 2);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const x = tx + i, y = ty + j;
      if (x < 0 || y < 0 || x >= s.N || y >= s.N || !s.isl.tall[x * s.N + y]) continue;
      const c = { x: (x - y) * 32, y: (x + y) * 16 + 16 };
      if (Math.hypot(c.x - this.x, (c.y - this.y) * 2) > 44) continue;
      if ((c.x - this.x) * ux + (c.y - this.y) * uy > -14) continue;       // noch nicht hinter ihm
      s.flat.set(x * s.N + y, Math.max(s.flat.get(x * s.N + y) || 0, s.time_ + LANE_T));
    }
  }

  // Rufbögen, Strom zur Antenne beim Aufnehmen, Aufnahme-Ring mit drei Abschnitten, Scanner-Umriss im hohen Gras
  drawFx() {
    const s = this.s, G = this.fxG, CS = this.CS;
    G.clear();
    if (!this.spots) return;
    // „!“ über dem Kopf, wenn er sich gestört fühlt (nachts: er hat Ivy gehört), wie bei den anderen Tieren
    if (this.alertT > 0) {
      const e = this.eyeAt() || this.head(), pop = Math.min(1, (ALERT_T - this.alertT) / 0.12);
      s.fx('fx-alert', 0, e.x, e.y - 22 * CS - 3 * (1 - pop), false, pop * Math.min(1, this.alertT / 0.25), 9.15e4);
    }
    const h = this.head(), dir = this.mirror ? 1 : -1;
    if (this.neu) this.drawSus(G);
    // nachts: weicher Kreis um ihn, so weit reicht „Hand hinhalten“ (Andre: man lief bis an ihn heran); drin wird er grün
    if (this.neu && this.phase === 'night' && !this.offering) {
      const inside = this.canOffer(), R = SMELL_R, a = inside ? 0.75 : 0.35, y0 = this.groundY();
      G.lineStyle(2.5, inside ? 0x4FAE5E : 0xFFF7EA, a);
      for (let i = 0; i < 24; i += 2) { G.beginPath(); G.arc(this.x, y0, R, i / 24 * Math.PI * 2, (i + 1) / 24 * Math.PI * 2, false); G.strokePath(); }
    }
    if (this.anim === 'call') {
      const k = this.frame / 36;                       // Bögen breiten sich vom Schnabel aus
      for (let i = 0; i < 3; i++) {
        const q = k * 1.4 - i * 0.22;
        if (q <= 0 || q >= 1) continue;
        const r = (14 + 60 * q) * CS, a0 = dir > 0 ? 0 : Math.PI;
        G.lineStyle(3.2 * CS * (1 - q * 0.5), BLUE, 0.85 * (1 - q));
        G.beginPath(); G.arc(h.x + dir * 10 * CS, h.y, r, a0 - 0.6, a0 + 0.6); G.strokePath();
      }
      if (this.recording && this.frame > 3 && this.frame < 30) {
        const a = { x: h.x + dir * 10 * CS, y: h.y }, b = s.antenna(), st = Math.min(1, (this.frame - 3) / 4) * Math.min(1, (30 - this.frame) / 5);
        b.y -= s.elev(s.girl.x, s.girl.y);
        const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 20, n = Math.max(5, Math.floor(dist(a, b) / 8)), ph = (s.time_ * 1.6) % 1;
        for (let i = 0; i < n; i++) {
          const t = (i + ph) / n, x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * mx + t * t * b.x, y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * my + t * t * b.y;
          G.fillStyle(BLUE, 0.85 * st * Math.sin(Math.PI * t) ** 0.5).fillCircle(x, y, 1.8 - 0.7 * t);
        }
      }
    }
    // Ring über dem Rücken: pulsiert leer, wenn man aufnehmen kann; beim Aufnehmen füllt sich der aktuelle Abschnitt
    const show = this.recording || (this.doneT !== null && this.doneT < 2.2) || ((this.following() || this.phase === 'brood' || this.phase === 'trust') && this.calling && dist(s.girl, this) < REC_R * 2.2);
    if (show) {
      const al = this.doneT !== null && !this.recording ? Math.min(1, (2.2 - this.doneT) / 0.6) : this.recording ? 1 : 0.55 + 0.45 * Math.sin(s.time_ * 5);
      // über seinem Rücken, nicht über dem Kopf: der ist bei so einem großen Vogel oft schon aus dem Bild
      const c = { x: this.x + dir * 6 * CS, y: this.groundY() - 142 * CS }, R = 15 * CS, W = 5.5 * CS, gap = 0.16;
      G.fillStyle(CREAM, 0.92 * al).fillCircle(c.x, c.y, R + W * 0.9);
      for (let i = 0; i < PARTS; i++) {
        const a0 = -Math.PI / 2 + i * 2 * Math.PI / PARTS + gap / 2, a1 = a0 + 2 * Math.PI / PARTS - gap;
        G.lineStyle(W, INK, 0.16 * al); G.beginPath(); G.arc(c.x, c.y, R, a0, a1); G.strokePath();
        const f = i < this.parts ? 1 : i === this.parts ? Math.min(1, this.recT / REC_T) : 0;
        if (f > 0) { G.lineStyle(W, BLUE, al); G.beginPath(); G.arc(c.x, c.y, R, a0, a0 + (a1 - a0) * f); G.strokePath(); }
      }
    }
  }

  // Verdacht über dem Rücken (wie das Auge der Lab-Tiere: Bogen füllt sich, orange ab der Hälfte, rot kurz vor voll);
  // Balken, wie lange er noch frisst (Standard)
  drawSus(G) {
    const s = this.s, CS = this.CS, dir = this.mirror ? 1 : -1;
    const c = { x: this.x + dir * 6 * CS, y: this.groundY() - 142 * CS - (this.calling || this.recording ? 44 * CS : 0) };
    const T = this.task;
    if (T && T.kind === 'feast' && T.dur) {
      const left = Math.max(0, 1 - T.t / T.dur), w = 30 * CS, h = 4.5 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(c.x - w / 2 - CS, c.y + 16 * CS - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(c.x - w / 2, c.y + 16 * CS, Math.max(h, w * left), h, 2 * CS);
    }
    const loud = this.seesT > 0 || this.heardT > 0;
    if (!this.sensing() || (this.sus < 0.03 && !loud)) return;
    const r = 12 * CS, k = Math.min(1, this.sus), col = k >= 0.99 ? 0xC0504D : k > 0.5 ? 0xE0902E : 0xFFF7EA;
    G.fillStyle(loud ? 0x2C3A44 : 0xFFF7EA, loud ? 0.72 : 0.85).fillCircle(c.x, c.y, r);
    G.fillStyle(loud ? 0xFFF7EA : 0x2C3A44, 0.9).fillEllipse(c.x, c.y, r * 1.1, r * 0.62);
    G.fillStyle(loud ? 0x2C3A44 : 0xFFF7EA, 1).fillCircle(c.x + (s.girl.x > this.x ? 1 : -1) * r * 0.18, c.y, r * 0.24);
    if (k > 0) { G.lineStyle(3 * CS, col, 1); G.beginPath(); G.arc(c.x, c.y, r + 2.5 * CS, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); G.strokePath(); }
  }

  // Nacht: dunkle Schicht über allem, mit weichen Löchern (Antenne, Mond auf dem Wasser); die Augen leuchten darüber
  drawNight() {
    if (this.nightA <= 0) return;
    const s = this.s, v = s.cameras.main.worldView, pad = 60;
    if (!s.textures.exists('eb-light')) {
      const N = 256, c = s.textures.createCanvas('eb-light', N, N), x = c.getContext();
      const gr = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, N, N); c.refresh();
    }
    const W = Math.ceil(v.width + pad * 2), H = Math.ceil(v.height + pad * 2);
    if (!this.night || this.night.width < W || this.night.height < H) {
      if (this.night) this.night.destroy();
      this.night = s.add.renderTexture(0, 0, W + 200, H + 200).setOrigin(0, 0).setDepth(9.06e4);
      this.stamp = s.make.image({ key: 'eb-light', add: false });
    }
    const R = this.night, x0 = v.x - pad, y0 = v.y - pad;
    R.setPosition(x0, y0);
    R.clear();
    R.fill(NIGHT_COL, this.nightA);
    const hole = (x, y, r, a) => { this.stamp.setDisplaySize(r * 2, r * 1.56).setAlpha(a); R.erase(this.stamp, x - x0, y - y0); };
    const ant = s.antenna(), lifted = s.phase === 'descend' || s.phase === 'rise' || s.phase === 'done';
    const ge = s.elev(s.girl.x, s.girl.y) - (lifted && s.inLift(s.girl, 1.05) ? s.liftH : 0);   // fährt mit dem Aufzug mit
    hole(ant.x, ant.y - ge + 40, LAMP_R, 1);
    // nachts ist er nur ein dunkler Umriss (auch im Mondlicht), erst nah an Ivys Lichtkreis sieht man ihn richtig
    // je nach Abstand zu Ivy (das Ei eigens: es liegt nicht immer bei ihm, zuletzt bei Ivy auf dem Aufzug)
    const darkAt = (o) => { const lit = Math.max(0, Math.min(1, 1 - (dist(o, s.girl) - 70) / 110)); return (this.nightA / NIGHT) * (1 - lit); };
    const tintOf = (dark) => { const mix = (a, b) => Math.round(a + (b - a) * dark); return (mix(255, 0x10) << 16) | (mix(255, 0x16) << 8) | mix(255, 0x26); };
    const dark = darkAt(this);
    this.img.setTint(tintOf(dark));
    if (this.egg) this.egg.img.setTint(tintOf(darkAt(this.egg)));
    if (this.shadow) this.shadow.setAlpha(SHADOW_A * (1 - 0.6 * dark));
    // die Augen: zwei gelbe Punkte genau am Kopf (Lage je Bild aus art.json, eyes), ohne Leuchten (Andre); im Lichtkreis
    // sieht man ihn ohnehin, dort blenden sie aus
    const e = this.eyeAt(), dir = this.mirror ? 1 : -1, G = this.fxG;
    if (e && dark > 0.05) for (const o of [0, 2.6]) G.fillStyle(0xF2C744, dark).fillCircle(e.x - dir * o * this.CS, e.y, 1.5 * this.CS);
  }

  // Schnitt zum Aufzug: das Ei liegt schon auf der Plattform
  eggToLift() {
    const L = this.s.liftCenter(), e = this.egg;
    if (!e) return;
    e.x = L.x + EGG_ON_LIFT.x; e.y = L.y + EGG_ON_LIFT.y; e.roll = 0;
    this.aboard = true;
  }

  // Fußpunkt im Bild: Höhe des Bodens, auf der Plattform fährt er mit dem Aufzug mit
  groundY() {
    const s = this.s, lifted = s.phase === 'descend' || s.phase === 'rise' || s.phase === 'done';
    return this.y - s.elev(this.x, this.y) + (lifted && s.inLift(this, 1.05) ? s.liftH : 0);
  }

  // Auge im aktuellen Bild (Welt-Koordinaten)
  eyeAt() {
    const sh = this.s.S[`elephantbird-${this.anim}`], ey = sh && sh.eyes;
    if (!ey) return null;
    const p = ey[Math.floor(this.frame) % ey.length];
    return { x: this.x + (this.mirror ? -p[0] : p[0]) * this.CS, y: this.groundY() + p[1] * this.CS };
  }

  // steht er im hohen Gras (nicht in seiner Schneise)?
  inGrass() {
    const s = this.s;
    if (!s.isl.tall) return false;
    const ba = (this.y - 16) / 16, bb = this.x / 32, tx = Math.round((ba + bb) / 2), ty = Math.round((ba - bb) / 2);
    let n = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const x = tx + i, y = ty + j;
      if (x >= 0 && y >= 0 && x < s.N && y < s.N && s.isl.tall[x * s.N + y]) n++;
    }
    return n >= 4;
  }

  draw() {
    const s = this.s;
    s.show(this.img, `elephantbird-${this.anim}`, Math.floor(this.frame), this.mirror);
    s.at(this.img, this.x, this.groundY()).setDepth(s.depthOf(this));
    if (this.shadow) {
      // die Morgensonne steht immer gleich: Schatten nach rechts oben, beim Blick nach rechts das gespiegelte Bild
      s.show(this.shadow, this.mirror ? 'elephantbird-shadowR' : 'elephantbird-shadow', this.moving ? Math.floor(this.walkAcc / 2) : 0, false);
      s.at(this.shadow, this.x, this.groundY());
    }
    if (this.ghost) {
      // Spurenscanner: im hohen Gras sieht man ihn als türkisen Umriss durch das Gras
      const on = (s.tools || []).includes('scanner') && this.inGrass() && dist(s.girl, this) < 900;
      this.ghostA = Math.max(0, Math.min(0.42, (this.ghostA || 0) + (on ? 1 : -1) * 0.02));
      s.show(this.ghost, `elephantbird-${this.anim}`, Math.floor(this.frame), this.mirror);
      s.at(this.ghost, this.x, this.groundY()).setAlpha(this.ghostA * (0.8 + 0.2 * Math.sin(s.time_ * 3)));
    }
    this.drawFx();
    if (this.coneG) this.drawCone();
    if (this.light) {
      // Abendstimmung ab Phase 2: das Licht wird langsam wärmer
      const nightPh = ['dusk', 'leaving', 'night', 'trust', 'done'].includes(this.phase);
      this.lightA += ((this.phase === 'follow' ? 0 : nightPh ? EVENING * (1 - this.nightA / NIGHT) : EVENING) - this.lightA) * EVENING_FADE * (nightPh ? 4 : 1);
      if (nightPh) this.nightA = Math.min(NIGHT, this.nightA + NIGHT / NIGHT_FADE / 60);
      const v = s.cameras.main.worldView;
      this.light.setPosition(v.x - 20, v.y - 20).setSize(v.width + 40, v.height + 40).setAlpha(this.lightA);
      this.drawNight();
    }
    const e = this.egg;
    if (!e) return;
    s.show(e.img, 'elephantbird-eggRoll', Math.floor((((e.roll % 1) + 1) % 1) * 12), false);
    const onEgg = this.task && (['sitDown', 'sit', 'standUp', 'brood'].includes(this.task.kind) || this.task.sit);
    const lifted = s.phase === 'descend' || s.phase === 'rise' || s.phase === 'done';
    s.at(e.img, e.x, e.y - s.elev(e.x, e.y) + (lifted && s.inLift(e, 1.05) ? s.liftH : 0)).setDepth(s.depthOf(e) - (onEgg ? 2 : 0));
  }
}
