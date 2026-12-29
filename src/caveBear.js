// Höhlenbärin, Eiszeit-Endling (plan.md 6d.7, neues Konzept vom 16. Dezember 2026) auf ihrer Karte (?map=cave, maps/cave.cjs).
// Gleiche Schnittstelle wie der Elefantenvogel (src/endling.js), damit die Lichtung (ClearingScene) beide gleich behandelt.
// Die Bärin schläft die ganze Zeit in ihrer Mulde (man sieht sie erst in der Schlafkammer); gerettet wird ihr Junges.
// Ankunft (Bauschritt B): Ivy steht still. Das Junge tapst verloren durch den Sturm, fiept und rennt in die Höhle; dann
//   schleicht eine Säbelzahnkatze geduckt hinterher. Ist sie im Höhlenmund verschwunden, darf Ivy laufen.
// Phase 1 „das Junge finden“: kleine weiße Tatzen des Jungen (hören lange vor der Gabelung auf), Merkspiel an der Gabelung,
//   in den dunklen Gängen ab und zu zwei leuchtende Augen (nur Andeutung: die Katze ist schon da). Das Junge sitzt geduckt
//   in der Nebenkammer, die Katze lauert im Zugang davor und faucht, wenn Ivy nah kommt (droht nur, Andre). An der Abzweigung
//   hallt es: Das Junge fiept, aus der Tiefe antwortet das Brummen der schlafenden Mutter; Ivy nimmt es dort auf (Teil 1).
// Danach (Bauschritt C) Fackel, D Fledermäuse, E Schlafkammer. Die Teile für Phase 3 von vorher (Szene mit Kamera, Füttern,
// Folgen, Schnitt) ruhen unten bis Schritt E. ?bear=find: ohne Ankunft, ?bear=echo: Ivy schon an der Abzweigung.
// Bilder: stil-tests/bear.cjs (A2, Endling 1,3-fach), Bögen bear-*; Katze smilodon-*. Eigene Töne kommen später.

import { sfx } from './sound.js';
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { CaveBats } from './caveBats.js';
import { NEU } from './lab.js';

const BLOCK_R = 28;                  // Ivy kommt nicht durch die Bärin hindurch (Abstand am Boden)
const CAT_BLOCK = 34;                // … und nicht an der Katze vorbei
const REC_R = 170;                   // so nah an der hallenden Stelle muss Ivy beim Aufnehmen sein
const ECHO_NEAR = 420;               // so nah an der hallenden Stelle: das Junge fiept, die Mutter antwortet (Aufnahme-Fenster)
const EYES_OFF = 300;                // so nah an der hallenden Stelle keine Augen mehr (vorher fast überall in den Gängen zu nah: keine Augen)
const ECHO_EVERY = [5, 8], ECHO_FIRST = 1.2, ANSWER_T = 0.9;   // so oft; so lange nach dem Fiepen antwortet die Mutter
const CALL_LEN = 1.9, CALL_N = 2;    // ein Brummen; zweimal hintereinander = so lange ist das Fenster offen
const REC_T = 1.6;                   // so lange muss man insgesamt mitschneiden
const PARTS = 3;
const DEEP_EVERY = [10, 15];         // Brummen aus der Tiefe, solange Ivy noch sucht (nur Stimmung)
const ECHO = [[0, 1], [0.38, 0.5], [0.8, 0.25]];   // Hall: Verzögerung (s), Lautstärke
const PLUG_R = 95;                   // so nah an einer Geröllwand: Funk (einmal; an der Gabelung kein Tipp, Andre: darauf kommt man selbst)
const BLUE = 0x4F86B8, CREAM = 0xFFF6E2, INK = 0x2B2F36, EYE = 0xD8F25A;
const HEAD = [-92, -66];             // Maul der Bärin, Blick nach links (Zeichen-Einheiten)
// Ankunft
const LOST_V = 26, CUB_RUN = 72, CUB_IN = 190;    // tapst verloren; rennt los; drinnen (außer Sicht) schneller
// (Andre: nicht zu schnell, lieber kürzere Wege: beide kommen nah bei Ivy ins Bild statt von ganz links)
const CUB_FROM = [240, 100], CUB_STOP = [195, 68];    // Junges: Start und Halt (vom Aufzug aus, rechts unterhalb von Ivy, Andre: vorn starten)
const CAT_FROM = [245, 106];        // Katze: Start (vom Aufzug aus)
const CAT_AFTER = 4.5;               // so lange nachdem das Junge losgerannt ist, kommt die Katze
const CAT_V = 48, CAT_IN = 62;       // die Katze schleicht geduckt; nach Teil 1 kommt sie von ganz hinten aus den Gängen zur Kammer
const CAT_WAIT = 1.6;                // nach Teil 1 so lange Stille, dann schleicht sie los (Andre: kam zu schnell)
const LOOK_NEAR = 620;               // so nah: Ivy dreht sich zu dem, was gerade passiert
const ARRIVE_FREE = 1.2;             // so lange, nachdem die Katze im Höhlenmund verschwunden ist, dann darf Ivy laufen
// Phase 1
const EYES_EVERY = [5, 9], EYES_T = 1.9, EYES_D = [210, 320];   // Augen im Dunkeln: wie oft, wie lange, wie weit vor Ivy
const CAT_EYE = [-65, -41];         // Augen der Katze beim Lauern und Fauchen (vom Fußpunkt, Blick nach links)
const HISS_R = 175;                  // so nah an der lauernden Katze: sie dreht sich zu Ivy und faucht
const WHIMPER_EVERY = [3, 5.5], WHIMPER_HEAR = 650;
// Fackel (Bauschritt C)
const TORCH_OUT = 5, TORCH_ANG = 30, TORCH_TIP = 31;   // Fackel in der Hand: so weit nach außen, so schräg; Flamme so weit über dem Griff
const HEARTH_R = 85;                 // so nah an der Feuerstelle: E zündet eine Fackel an
const HEARTH_BLOCK = 24;             // durch die Feuerstelle läuft man nicht hindurch
const HEARTH_SEE = 230;              // so nah an der Feuerstelle (noch kalt, Fackel noch nicht da): Ivy entdeckt die Fackeln (Funk)
const CUB_ROOM_R = 150;              // so nah an der Mitte der Kammer: Ivy ist drin, das gerettete Junge kommt zu ihr
const SCARE_R = 250;                 // mit Fackel so nah an der Katze: sie faucht noch einmal und flieht
const FLEE_V = 230;
const FOLLOW_GAP = 62, FOLLOW_V = 125;
// Fledermäuse (Bauschritt D)
const BAT_SCARE_R = 360;             // so nah an der auffliegenden Gruppe erschrickt das Junge
const BAT_NEAR = 100;                // so nah an noch fliegenden Fledermäusen erschrickt das Junge ebenfalls
const SPOOK_V = 170;                 // so schnell rennt das erschrockene Junge zum Rastplatz zurück
                                     // (Andre: wer es holt, muss wieder unter ihnen durch; ohne Leise-Sohlen geht es nicht)
const CALM_T = 3;                    // nach dem Abholen so lange keine Angst vor Fledermäusen
const FETCH_R = 80;                  // so nah muss Ivy wieder heran, dann kommt es mit
const BATS_SEE = 300;                // so nah an einer hängenden Gruppe (mit dem Jungen): Ivy sieht sie (Funk, einmal)   // das gerettete Junge folgt Ivy so weit hinter ihr, so schnell
const PAW_WHITE = 300;               // so weit hinter dem Höhlenmund ist der Schnee von den Tatzen ganz abgetreten
// neues Fangsystem (Andre, 28. Dezember 2026): 3 Pfoten Vertrauen; Junges nach einem Schreck geduckt (COWER_T) oder mit Futter
// schneller (frisst, danach länger ruhig); die Katze pirscht dem Jungen nach und springt, wenn Ivy mit der Fackel nicht nah ist
const PAWS = 3, COWER_T = 6, FOOD_R = 80, CUB_EAT = 1.5;
const CAT_BACK = [22, 34], CAT_P2_V = 46, POUNCE_R = 95, POUNCE_T = 1.2;
// Katzengang (Andre, 29. Dezember 2026): Nach Teil 1 holt Ivy das Junge aus seiner Kammer am Ende eines langen Gangs; die Katze
// zieht in den Gang und läuft Streife zwischen ihren Lauerplätzen. Sieht sie das Junge (Sichtkegel, nicht in einer Nische),
// pirscht sie heran und springt. Mit Fisch lässt sie sich weglocken (frisst, grüner Balken). An der Feuerstelle am Gangende
// zündet Ivy die Fackel an, die Katze greift ein letztes Mal an, die Fackel vertreibt sie.
const PATROL = [0.22, 0.45, 0.68, 0.86];   // Lauerplätze im Gang (Anteil der Ganglänge vom Eingang)
const PATROL_V = 32, CHASE_V = 58, CHARGE_V = 80;   // Andre, 29. Dezember 2026: war zu schwer (vorher 42/78/95)   // Streife, Pirsch auf das gesehene Junge, Angriff nach der Fackel (× Nervosität)
const WATCH_T = [3.5, 5.5];          // so lange lauert sie an einem Platz (dreht dabei einmal den Kopf)
const CONE_R = 290, CONE_A = 0.6;   // vorher 330    // Sichtweite (Boden) und halber Öffnungswinkel; Tarnfarbe macht ihn schmaler
const SEE_T = 0.9;                   // so lange muss sie das Junge sehen, dann pirscht sie los
const NOOK_HIDE = 80;                // so nah an der Mitte einer Nische: versteckt
const LURE_SEE = 520, CAT_EAT = 6;   // Fisch so weit weg riecht sie; so lange frisst sie (× Vielfraß)
const SULK_T = 2.5;                  // nach einem Sprung so lange, dann wieder Streife
const ENTER_DELAY = 2.5;
// Hören (Andre, 29. Dezember 2026, zweiter Versuch: von Nische zu Nische laufen war zu leicht): Geht Ivy normal, hört die Katze
// es fast im ganzen Gang, spitzt kurz die Ohren und kommt zügig zur gehörten Stelle (Blick voraus). Man muss also meist schleichen.
// Weicher Tritt macht den Hörkreis kleiner.
const CAT_HEAR = 650, EAR_T = 0.5, SEEK_V = 52, SEEK_WATCH = [3, 4.5];
// sicherer Ort (Andre, 29. Dezember 2026): die Kammer des Jungen und das Gangstück davor; dort hört die Katze Ivy nicht und kommt
// nie hin. Vor jeder Drehung beim Lauern spitzt sie WARN_T lang die Ohren und der Kegel blinkt (nie plötzlich umdrehen)
const SPAWN_U = 0.32;                // hier taucht die Katze im Gang auf (Anteil der Länge vom Eingang)
const SAFE_BACK = 260, SAFE_IVY = 420, WARN_T = 1.0;             // nach dem Abholen so lange, dann kommt sie in den Gang
// ruhend bis Schritt E (alte Phase 3)
const OFFER_R = 190, OFFER_T = 2.2, HEAR_R = 330, STIR_T = 1.4, ALERT_T = 5, SLEEP_CALL = 2.0;
const SLEEP_SEE = 430;                // so nah an der Mulde (mit dem folgenden Jungen): es sieht seine Mutter und rennt zu ihr
const SNUG = [-105, 32];             // da kuschelt es sich an (von der Mulde aus)
const HUM_EVERY = [2.5, 4];          // so oft brummt sie im Schlaf (Teil 2)
const REC3_R = 250;                  // so nah an der Bärin kann Ivy Teil 2 und 3 aufnehmen
const DARK_CAT = 2.6, CAT_P3_V = 52; // so lange nach dem Erlöschen der Fackel kommt die Katze; so schnell schleicht sie
const WAKE_AFTER = 1.6;              // so lange lauert sie, dann weckt das Fiepen die Mutter
const ROAR_GAP = 1.3;                // Pause zwischen zwei Brüllern (bis Ivy es aufgenommen hat)
const EAT_T = 1.6, FOLLOW_T = 3.2, CUB_V = 120, NAP_V = 58, NAP_SLEEP = 4, HOP_V = 95;
const BEAR_TEST = new URLSearchParams(location.search).get('bear');
const rnd = (a, b) => a + Math.random() * (b - a);
const gdist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const s_cubSfx = (b) => b.s.time.delayedCall(150, () => sfx('pika', { vol: 0.7, detune: -100 }));
const lerp = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

export class CaveBear {
  constructor(scene, CS, FPS, spots) {
    this.s = scene; this.CS = CS; this.FPS = FPS;
    this.neu = NEU;   // neues Fangsystem: Futterbeutel und Wurf (lab.startEndling), damit man das Junge füttern kann
    this.spots = spots;
    const m = spots.mouth, sc = (k) => scene.sprite(k, 0, 0, 0).setScale(CS / scene.RES);
    // die Mutter: schläft in ihrer Mulde
    this.img = sc('bear-sleep');
    this.fxG = scene.add.graphics().setDepth(9.1e4);
    this.anim = 'sleep'; this.frame = 0; this.walkAcc = 0; this.stepN = 0; this.moving = false;
    this.x = spots.den.x; this.y = spots.den.y; this.mirror = false; this.back = false; this.asleep = true;
    this.task = { kind: 'sleep', t: 0 }; this.queue = [];
    this.phase = 'find'; this.mode = 'arrive';
    this.parts = 0; this.recT = 0; this.recording = false; this.doneT = null;
    this.calling = false; this.callIn = ECHO_FIRST; this.answerIn = null; this.deepIn = DEEP_EVERY[0];
    this.told = {};
    this.egg = null; this.given = false; this.aboard = false;
    this.p3 = null; this.alert = 0; this.jx = 0;
    // die hallende Stelle: Abzweigung zur Nebenkammer; die Katze lauert im Zugang, das Junge sitzt in der Kammer
    const cp = spots.cubPath;
    this.echoAt = lerp(spots.gangs[0], spots.gangs[1], 0.55);   // am Anfang der Gänge, ein Stück vor der Abzweigung zur Kammer
    this.lurkAt = lerp(cp[0], cp[cp.length - 1], 0.42);
    const open = spots.branches.find((b) => b.ok) || spots.branches[1];
    const A = spots.arrive, gs = spots.gangs;
    // Junges: kommt von links aus dem Sturm, bleibt verloren vor Ivy stehen, rennt dann durch den offenen Gang in seine Kammer
    const Lf = scene.isl.lift;
    this.cub = { x: Lf.x + CUB_FROM[0], y: Lf.y + CUB_FROM[1], img: sc('bear-cubWalk'), anim: 'cubWalk', frame: 0, walkAcc: 0, stepN: 0, back: false, mirror: true,
      path: [{ x: Lf.x + CUB_STOP[0], y: Lf.y + CUB_STOP[1] }], v: LOST_V, mode: 'lost', whimperIn: 2, task: 'idle', taskT: 0, home: false };
    this.cubRun = [spots.mouth, A[3], spots.rooms.entry, spots.fork, ...open.path, gs[0], gs[1], ...cp, spots.cubRoom];
    // Katze: erscheint, wenn das Junge im Höhlenmund ist, und schleicht ihm nach
    this.cat = { x: Lf.x + CAT_FROM[0], y: Lf.y + CAT_FROM[1], img: sc('smilodon-stalk').setVisible(false), anim: 'stalk', frame: 0, mirror: true, back: false,
      mode: 'hidden', path: null, t: 0 };
    this.hold = true; this.arriveT = 0; this.goneT = null;
    this.eyes = null; this.eyesIn = EYES_EVERY[0];
    // alte Feuerstelle in der Nische: Ivy zündet dort eine Fackel an (Bilder stil-tests/torch.cjs, Entwurf A)
    const H = spots.hearth;
    this.hearth = { x: H.x, y: H.y, img: sc('prop-hearth') };
    this.torch = false; this.torchK = 0; this.torchImg = sc('prop-torch').setVisible(false);
    this.bats = new CaveBats(scene, CS, FPS, spots);
    this.paws = PAWS; this.catBackIn = rnd(...CAT_BACK);
    this.pawHud();
    if (BEAR_TEST === 'find' || BEAR_TEST === 'echo' || BEAR_TEST === 'trap' || BEAR_TEST === 'saved' || BEAR_TEST === 'mom') {
      // ohne Ankunft: das Junge sitzt schon in der Kammer; trap: Teil 1 ist aufgenommen, die Katze lauert vor der Kammer
      this.startFind(true);
      if (BEAR_TEST === 'trap') {
        // Katzengang: Teil 1 ist aufgenommen, das Junge folgt Ivy in seiner Kammer, gleich kommt die Katze
        this.mode = 'sneak'; this.parts = 1; this.enterIn = ENTER_DELAY;
        this.told.echo = true;
        const c0 = this.cub, R0 = spots.cubRoom; c0.mode = 'follow'; c0.x = R0.x - 40; c0.y = R0.y + 10;
        scene.time.delayedCall(0, () => { scene.girl.x = R0.x; scene.girl.y = R0.y + 30; scene.girl.trail = [{ x: c0.x, y: c0.y }]; });
      }
      if (BEAR_TEST === 'saved' || BEAR_TEST === 'mom') {
        // Katze verjagt, Fackel brennt, das Junge folgt; Ivy vor der Halle mit den Fledermäusen
        this.mode = 'saved'; this.parts = 1; this.torch = true; this.torchK = 1; this.hearth.img.setTexture('prop-hearthlit', 0);
        this.told = { echo: true, fire: true, hearth: true, batsSeen: BEAR_TEST === 'mom', batsCub: BEAR_TEST === 'mom' };
        const gm = spots.gangs, mom = BEAR_TEST === 'mom', g3 = mom ? gm[gm.length - 2] : gm[1], g0 = mom ? gm[gm.length - 3] : gm[0]; const c0 = this.cub; c0.mode = 'follow'; c0.x = g3.x + (g0.x - g3.x) * 0.4; c0.y = g3.y + (g0.y - g3.y) * 0.4;
        scene.time.delayedCall(0, () => { scene.girl.trail = [{ x: c0.x, y: c0.y }, { x: g3.x, y: g3.y }]; });   // Spur ohne Sprung vom Startplatz
      }
      const at = BEAR_TEST === 'trap' ? { x: spots.cubRoom.x, y: spots.cubRoom.y + 30 } : BEAR_TEST === 'find' ? spots.rooms.entry : BEAR_TEST === 'saved' ? spots.gangs[1] : BEAR_TEST === 'mom' ? spots.gangs[spots.gangs.length - 2] : spots.start.gangs;
      const put = () => { scene.girl.x = at.x; scene.girl.y = at.y; };
      if (scene.girl) put(); else scene.time.delayedCall(0, put);
    }
  }

  // ---------- Schnittstelle für die Lichtung ----------
  blocks(from, x, y) {
    const hit = (o, r) => { const now = gdist(o, from), next = gdist(o, { x, y }); return next < r * this.CS * 2 && next < now; };
    return hit(this, BLOCK_R) || hit(this.hearth, HEARTH_BLOCK) || ((this.cat.mode === 'lurk' || this.cat.mode === 'hiss') && hit(this.cat, CAT_BLOCK));
  }
  // Fackel: an der alten Feuerstelle mit E anzünden (ClearingScene: Aktionskarte und Taste)
  canTorch() { return !this.torch && this.mode === 'sneak' && gdist(this.s.girl, this.hearth) < HEARTH_R * 2; }
  lightTorch() {
    this.torch = true;
    if (this.mode === 'sneak') this.catCharge();
    this.hearth.img.setTexture('prop-hearthlit', 0);
    sfx('pop_1', { vol: 0.6, detune: -600 });
    this.s.faceGirlTo(this.hearth);
  }
  // so hell macht die Fackel Ivys Lichtkreis (0 … 1, Nacht in src/weather.js); flackert dort
  torchLight() { return this.torchK; }
  speedK() { return 1; }
  following() { return !this.hold; }
  canRecord() {
    if (this.p3 === 'hum' || this.p3 === 'roar') return this.calling && gdist(this.s.girl, this) < REC3_R * 2;
    return this.mode === 'find' && this.calling && dist(this.s.girl, this.echoAt) < REC_R;
  }
  recordStep(dt) {
    if (!this.calling) { this.recording = false; return 'end'; }
    this.recording = true;
    this.recT += dt;
    if (this.recT < REC_T) return null;
    this.recording = false; this.recT = 0; this.parts++; this.doneT = 0; this.calling = false;
    sfx('ping');
    if (this.parts === 1) {
      // Teil 1: das Junge holen (Katzengang); es fiept in seiner Kammer und kommt, wenn Ivy hineingeht
      this.mode = 'fetch';
      this.cub.mode = 'scared'; this.cub.taskT = 0;
      radio(t('caveFetch'));
    } else if (this.parts === 2) {
      // Teil 2: die Fackel geht aus (ein erloschener Stab bleibt in der Hand), im Dunkeln kommt die Katze zurück
      this.p3 = 'dark'; this.p3T = 0; this.torch = false; this.torchOff = true; this.catNear = false;
      sfx('pop_1', { vol: 0.45, detune: -1400 });
      radio(t('caveTorchOut'));
    } else if (this.parts === 3) this.afterRoar();
    return 'done';
  }
  recordStop() { this.recording = false; }
  get offerAnim() { return 'offer'; }
  canOffer() {
    return this.p3 === 'wait' && !this.offering && this.alert <= 0 && !this.stirT && gdist(this.s.girl, this) < OFFER_R;
  }
  offerStep(dt = 1 / 60) {
    this.offering = true;
    this.offerT += dt;
    if (this.offerT < OFFER_T) return false;
    this.offering = false; this.offerT = 0;
    this.p3 = 'trust'; this.callIn = 0.3;
    return true;
  }
  offerStop() { this.offering = false; this.offerT = 0; }
  // Schnitt: das Junge steht mit Ivy auf der Plattform
  eggToLift() {
    const L = this.s.liftCenter(), c = this.cub;
    c.x = L.x + 26; c.y = L.y + 8; c.path = null; c.task = 'aboard'; c.mirror = false; c.back = false;
    this.aboard = true;
  }

  // ---------- Ablauf ----------
  update(dt) {
    const s = this.s, g = s.girl;
    if (this.mode === 'arrive') this.arrival(dt);
    if (this.doneT !== null) this.doneT += dt;
    if (this.mode !== 'arrive') this.updateFind(dt);
    this.updateCub(dt);
    this.updateCat(dt);
    if (this.phase === 'find' && this.mode === 'sneak' && !this.failed) this.catGang(dt);
    if (this.phase === 'find' && this.mode === 'saved' && !this.failed) this.catHunt(dt);
    if (this.phase === 'find' && this.cub.mode === 'follow' && gdist(this.cub, this.spots.den) < SLEEP_SEE * 2) this.startP3();
    if (this.phase === 'sleep') this.updateP3(dt);
    this.updateMom(dt);
    if (this.mode !== 'arrive') this.updateBats(dt);
    this.torchK += ((this.torch ? 1 : 0) - this.torchK) * Math.min(1, dt * 2.5);
    // Ivy schaut zu, solange sie still steht: erst dem Jungen, dann der Katze nach
    if (this.hold && this.mode === 'arrive') {
      const w = this.cat.mode === 'stalk' ? this.cat : this.cub;
      if (dist(g, w) < LOOK_NEAR) { g.back = false; g.mirror = w.x < g.x; }
    }
  }

  // die Mutter: liegt in der Mulde (Bewegungen für Phase 3 ruhen bis Schritt E)
  updateMom(dt) {
    const s = this.s, F = this.FPS;
    if (!this.task) {
      if (!this.queue.length) this.queue.push(this.asleep ? { kind: 'sleep' } : { kind: 'idle', T: 1 });
      this.task = this.queue.shift(); this.task.t = 0;
    }
    const T = this.task;
    T.t += dt;
    this.moving = false;
    const done = () => { this.task = null; };
    switch (T.kind) {
      case 'walk': {
        const to = T.path[0];
        const dx = to.x - this.x, dy = to.y - this.y, l = Math.hypot(dx, dy), v = Math.min(l, (T.v || 40) * dt);
        if (l < 1 || T.t > 40) { T.path.shift(); T.t = 0; if (!T.path.length) done(); break; }
        this.x += dx / l * v; this.y += dy / l * v;
        this.moving = true;
        this.back = dy < -0.15 * l ? true : dy > 0.15 * l ? false : this.back;
        this.mirror = this.back ? dx < 0 : dx > 0;
        this.walkAcc += v / ((s.art.figs.bear.TRAVEL || 60) * this.CS / 16);
        this.set(this.back ? 'walkBack' : 'walk', this.walkAcc);
        break;
      }
      case 'face': this.back = false; this.mirror = T.dir > 0; done(); break;
      case 'idle': this.set(this.back ? 'idleBack' : 'idle', s.time_ * F); if (T.t > T.T) done(); break;
      case 'sleep': this.back = false; this.set('sleep', T.t * F); break;   // Koloss in der Mulde, atmet langsam
      case 'stir': {
        this.set('sleep', T.t * F * 3.5);
        this.jx = Math.sin(T.t * 31) * 1.6 * (1 - T.t / STIR_T);
        if (T.t >= STIR_T) { this.jx = 0; this.stirT = 0; this.task = { kind: 'sleep', t: 0 }; }
        break;
      }
      case 'sleepHum': {
        if (T.t === dt) this.hum(0.8, -1100);
        this.set('sleepCall', Math.min(47, T.t / SLEEP_CALL * 48));
        if (T.t >= SLEEP_CALL) { if (this.recording) T.t = 0; else { this.calling = false; this.task = { kind: 'sleep', t: 0 }; } }
        break;
      }
      case 'anim': this.set(T.anim, Math.min(T.n - 1, T.t * F)); if (T.t * F >= T.n) { done(); if (T.then) T.then(); } break;
      case 'nap': this.back = false; this.set('sleep', T.t * F); if (T.t > T.T) done(); break;
      case 'roar': {
        // aufgerichtet brüllen; solange Ivy aufnimmt, hält sie das Brüllen (Bilder 22–34 im Kreis)
        let fr = T.t * F;
        if (!T.snd && fr >= 8) { T.snd = true; this.roarSfx(); this.calling = true; }
        if (this.recording && fr > 34) { T.t = 22 / F; fr = 22; if (Math.random() < 0.02) this.roarSfx(); }
        this.set('rear', Math.min(47, fr));
        if (fr >= 40 && !this.recording) this.calling = false;
        if (fr >= 48) { done(); if (this.p3 === 'roar') this.queue.push({ kind: 'idle', T: ROAR_GAP }, { kind: 'roar' }); }
        break;
      }
      case 'nudge': {
        this.set('nudge', Math.min(35, T.t * F));
        if (T.t > 0.55 && !T.woke) { T.woke = true; this.wakeCub(); }
        if (T.t * F >= 36) this.task = { kind: 'sleep', t: 0 };
        break;
      }
      default: this.set('sleep', s.time_ * F); done();
    }
    if (T.kind !== 'stir') this.jx = 0;
  }

  // ---------- Ankunft ----------
  arrival(dt) {
    const s = this.s, c = this.cub, k = this.cat, m = this.spots.mouth;
    if (s.phase !== 'play') return;
    this.arriveT += dt;
    // das Junge ist losgerannt: jetzt kommt die Katze
    if (k.mode === 'hidden' && c.mode === 'run' && (this.runT = (this.runT || 0) + dt) > CAT_AFTER) {   // ein paar Sekunden nach dem Jungen (Andre: nicht direkt dahinter)
      k.mode = 'stalk'; k.t = 0; k.img.setVisible(true);
      const A = this.spots.arrive;
      k.path = [{ x: m.x, y: m.y }, A[3], { x: m.x + 160, y: m.y - 6 }]; k.v = CAT_V;
    }
    if (k.mode === 'stalk' && !this.told.cat && k.t > 1.4) { this.told.cat = true; radio(t('caveCat')); }
    if (k.mode === 'stalk' && this.goneT === null && k.x > m.x - 20) this.goneT = 0;   // verschwindet im Dunkel des Höhlenmunds
    if (this.goneT !== null && (this.goneT += dt) > ARRIVE_FREE) this.startFind(false);
  }
  // Phase 1 beginnt: Ivy darf laufen, die Katze lauert schon vor der Kammer (außer Sicht dorthin gesprungen)
  startFind(test) {
    const c = this.cub, k = this.cat, L = this.lurkAt, R = this.spots.cubRoom;
    this.hold = false; this.mode = 'find';
    k.mode = 'away'; k.path = null; k.img.setVisible(false);   // irgendwo im Dunkeln (nur Augen); an der Kammer erst nach Teil 1
    if (test || c.mode !== 'cower') { c.x = R.x; c.y = R.y; c.path = null; c.mode = 'cower'; c.mirror = true; c.back = false; }
    if (!test) radio(t('caveArrive'));
  }

  // nach Teil 1: die Katze schleicht aus der Tiefe der Gänge heran und legt sich vor die Kammer des Jungen auf die Lauer
  catComes() {
    const k = this.cat, gs = this.spots.gangs;
    k.x = gs[7].x; k.y = gs[7].y; k.mode = 'wait'; k.t = 0; k.v = CAT_IN; k.lurkAfter = true;
    k.path = [gs[6], gs[5], gs[4], gs[3], gs[2], gs[1], this.lurkAt].map((p) => ({ x: p.x, y: p.y }));
  }

  // ---------- Phase 1 ----------
  updateFind(dt) {
    const s = this.s, g = s.girl, sp = this.spots;
    if (this.mode !== 'find' && this.mode !== 'fetch' && this.mode !== 'sneak' && this.mode !== 'saved') return;
    if (!this.told.plug) for (const b of sp.branches) if (!b.ok && dist(g, b.plug) < PLUG_R) { this.told.plug = true; radio(t('caveBlocked')); break; }
    const near = gdist(g, this.echoAt) < ECHO_NEAR;
    this.updateEyes(dt, gdist(g, this.echoAt) < EYES_OFF);
    if (!this.torch && !this.told.hearth && this.mode === 'sneak' && gdist(g, this.hearth) < HEARTH_SEE * 2) { this.told.hearth = true; radio(t('caveHearth')); }
    // das Junge folgt: die Katze kommt in den Gang
    if (this.mode === 'fetch' && this.cub.mode === 'follow') { this.mode = 'sneak'; this.enterIn = ENTER_DELAY; }
    if (this.mode !== 'find') return;
    // an der Abzweigung: das Junge fiept, aus der Tiefe antwortet die Mutter (Aufnahme-Fenster)
    if (near && !this.calling && this.answerIn === null && (this.callIn -= dt) <= 0) {
      this.callIn = rnd(...ECHO_EVERY);
      this.cubWhimper(1);
      this.answerIn = ANSWER_T;
    }
    if (this.answerIn !== null && (this.answerIn -= dt) <= 0) {
      this.answerIn = null; this.calling = true; this.callT = 0; this.callN = -1;
      if (!this.told.echo) { this.told.echo = true; radio(t('caveEcho')); }
    }
    if (this.calling) {
      this.callT += dt;
      const n = Math.floor(this.callT / CALL_LEN);
      if (n !== this.callN && (n < CALL_N || this.recording)) { this.callN = n; this.hum(near ? 0.85 : 0.45); }
      if (this.callT >= CALL_LEN * CALL_N && !this.recording && n >= CALL_N) this.calling = false;
    } else if (!near && g.x > sp.mouth.x + 250 && (this.deepIn -= dt) <= 0) {
      // noch weit weg: das Brummen der Schlafenden hallt aus der Tiefe (ohne Richtung, nur Stimmung)
      this.deepIn = rnd(...DEEP_EVERY); this.hum(0.4);
    }
  }

  // zwei leuchtende Augen im Dunkeln vor Ivy (die Katze ist schon da); in ihrer Nähe erlöschen sie sofort
  updateEyes(dt, near) {
    const s = this.s, g = s.girl, E = this.eyes;
    if (E) {
      E.t += dt;
      if (gdist(g, E) < 190 && E.t < E.T - 0.25) E.t = E.T - 0.25;
      if (E.t >= E.T) this.eyes = null;
      return;
    }
    if (near || this.mode !== 'find' || g.x < this.spots.mouth.x + 330) return;
    if ((this.eyesIn -= dt) > 0) return;
    this.eyesIn = rnd(...EYES_EVERY);
    for (let i = 0; i < 16; i++) {
      const a = rnd(-1.1, 1.1) + (Math.random() < 0.25 ? Math.PI : 0), d = rnd(...EYES_D);
      const p = { x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d / 2 };
      if (!s.walkable(p.x, p.y, 12)) continue;
      this.eyes = { x: p.x, y: p.y, t: 0, T: EYES_T, mirror: p.x < g.x };
      if (!this.told.eyes) { this.told.eyes = true; radio(t('caveEyes')); }
      return;
    }
  }

  // Brummen der Mutter mit Hall (vorerst ein tief gestimmtes Flusspferd, eigener Ton kommt später)
  hum(k, det0 = -850) {
    const det = det0 - Math.random() * 80;
    for (const [d, v] of ECHO) this.s.time.delayedCall(d * 1000, () => sfx('hippo_2', { vol: k * v, detune: det }));
  }

  // ---------- Junges ----------
  updateCub(dt) {
    const s = this.s, g = s.girl, c = this.cub, F = this.FPS;
    c.taskT += dt;
    if (c.task === 'sleep') { c.anim = 'cubSleep'; c.frame = c.taskT * F; return; }
    if (this.phase === 'sleep' && this.p3) { this.cubP3(dt); return; }
    if (c.mode === 'lost' || c.mode === 'run') { this.cubArrive(dt); return; }
    if (c.mode === 'scared') {
      // die Katze ist weg, aber es traut sich nicht heraus: geduckt, fiept; erst wenn Ivy die Kammer betritt, kommt es zu ihr
      if ((c.whimperIn -= dt) <= 0) { c.whimperIn = rnd(...WHIMPER_EVERY); this.cubWhimper(Math.max(0, 1 - dist(g, c) / WHIMPER_HEAR)); }
      c.anim = 'cubCower'; c.frame = s.time_ * F; c.back = false; if (Math.abs(g.x - c.x) > 25) c.mirror = g.x > c.x;
      if (gdist(g, this.spots.cubRoom) < CUB_ROOM_R * 2) {
        c.mode = 'relief'; c.taskT = 0;
        sfx('pika', { vol: 0.55, detune: -150 });
        radio(t('caveCubTrust'));
      }
      return;
    }
    if (c.mode === 'relief') {
      // richtet sich auf, freut sich kurz, dann folgt es Ivy
      c.anim = 'cubJoy'; c.frame = c.taskT * F; c.mirror = g.x > c.x; c.back = false;
      if (c.taskT > 1.6) { c.mode = 'follow'; c.taskT = 0; c.calmT = CALM_T * (c.fed ? 2 * (s.lab ? s.lab.eatK : 1) : 1); c.fed = false; }   // gefüttert: länger ruhig (Vielfraß)
      return;
    }
    if (c.mode === 'follow') { c.calmT = Math.max(0, (c.calmT || 0) - dt); this.cubFollow(dt); return; }
    if (c.mode === 'spooked') {
      // rennt erschrocken auf Ivys Spur zurück, dann duckt es sich und wartet, bis Ivy es holt
      if (c.path && c.path.length) {
        const to = c.path[0];
        const left = this.cubStep(dt, to, SPOOK_V);
        // kommt es nicht näher (Punkt liegt z. B. auf einem Felsen), gilt der Punkt als erreicht (Andre: blieb sonst ewig
        // „auf der Flucht“ und ließ sich nicht mehr abholen)
        if (left < c.spookBest - 0.5) { c.spookBest = left; c.spookT = 0; } else c.spookT = (c.spookT || 0) + dt;
        if (left < 4 || c.spookT > 0.4) { c.path.shift(); c.spookBest = 1e9; c.spookT = 0; c.route = null; }
        return;
      }
      c.mode = 'hide'; c.taskT = 0;
    }
    if (c.mode === 'hide') {
      if ((c.whimperIn -= dt) <= 0) { c.whimperIn = rnd(...WHIMPER_EVERY); this.cubWhimper(Math.max(0, 1 - dist(g, c) / WHIMPER_HEAR)); }
      // Futter in der Nähe: frisst es und traut sich danach gleich (neues System)
      const f = !c.fed && s.fruits.find((q) => !q.fish && !q.eater && gdist(q, c) < FOOD_R * 2);
      if (f) { f.eater = c; c.food = f; c.mode = 'eatHide'; c.taskT = 0; return; }
      c.anim = 'cubCower'; c.frame = s.time_ * F; c.back = false; if (Math.abs(g.x - c.x) > 25) c.mirror = g.x > c.x;
      c.cowerLeft = c.fed ? 0 : Math.max(0, COWER_T - c.taskT);   // Balken (drawFx)
      if (gdist(g, c) < FETCH_R * 2 && c.taskT > 1.2 && c.cowerLeft <= 0) { c.mode = 'relief'; c.taskT = 0.8; sfx('pika', { vol: 0.5, detune: -150 }); }
      if (!this.told.cubCower && c.taskT > 1.5) { this.told.cubCower = true; radio(t('caveCubCower')); }
      return;
    }
    if (c.mode === 'eatHide') {
      c.anim = 'cubJoy'; c.frame = c.taskT * F; c.mirror = c.food ? c.food.x > c.x : c.mirror;
      if (c.taskT > CUB_EAT * (s.lab ? s.lab.eatK : 1)) { if (c.food && s.fruits.includes(c.food)) s.removeFruit(c.food); c.food = null; c.fed = true; c.mode = 'hide'; c.taskT = 1.3; }
      return;
    }
    if (c.mode === 'cower') {
      // geduckt in der Kammer, zittert; fiept ab und zu (man hört es durch die Gänge)
      if ((c.whimperIn -= dt) <= 0) { c.whimperIn = rnd(...WHIMPER_EVERY); this.cubWhimper(Math.max(0, 1 - dist(g, c) / WHIMPER_HEAR)); }
      c.anim = 'cubCower'; c.frame = s.time_ * F; c.back = false;
      c.mirror = this.cat.x > c.x;   // schaut ängstlich zur Katze
    }
  }
  cubFollow(dt) {
    const s = this.s, g = s.girl, c = this.cub, F = this.FPS;
    // Ivy steht in einer Nische: das Junge hüpft sofort mit hinein, dicht neben sie (Andre: blieb sonst draußen und wurde erwischt)
    const nook = (this.spots.nooks || []).find((n) => gdist(g, n) < NOOK_HIDE);
    if (nook) {
      const dx = g.x - nook.x, side = Math.abs(dx) > 6 ? -Math.sign(dx) : 1, spot = { x: nook.x + side * 16, y: nook.y + 6 };
      if (Math.hypot(spot.x - c.x, spot.y - c.y) > 4) { c.walking = true; this.cubStep(dt, spot, FOLLOW_V * 1.6); return; }
      c.walking = false; c.anim = 'cubCower'; c.frame = s.time_ * F; c.back = false; c.mirror = g.x > c.x; return;
    }
    let tgt = g.trail.length > 1 ? s.trailPoint(g.trail, FOLLOW_GAP) : g;
    if (gdist(g, c) > 260 || gdist(tgt, g) > FOLLOW_GAP * 3) tgt = g;   // Spur reißt ab oder ist alt: direkt zu Ivy
    const dx = tgt.x - c.x, dy = tgt.y - c.y, l = Math.hypot(dx, dy);
    // mit Abstand zwischen Losgehen und Stehenbleiben (vorher zappelte es an der Grenze hin und her, Andre)
    if (c.walking) { if (l < 4 || gdist(g, c) < FOLLOW_GAP * 0.8) c.walking = false; }
    else if (l > 22 && gdist(g, c) > FOLLOW_GAP * 1.2) c.walking = true;
    if (c.walking) this.cubStep(dt, tgt, FOLLOW_V);
    else { c.anim = 'cubIdle'; c.frame = s.time_ * F; c.back = false; if (Math.abs(g.x - c.x) > 25) c.mirror = g.x > c.x; }
  }
  // ein Schritt des Jungen zum Ziel. Gerade Linie, solange frei; stößt es an eine Wand, sucht es einen Weg um sie herum
  // (Gitter-Suche, findRoute) und läuft den ab. Findet es keinen, bleibt es stehen (Andre: zappelte sonst an Kanten).
  // Gibt den Abstand zum Ziel zurück
  cubStep(dt, tgt, V) {
    const s = this.s, c = this.cub;
    let l = Math.hypot(tgt.x - c.x, tgt.y - c.y);
    if (l < 0.5) return l;
    if (c.route && (Math.hypot(c.routeTo.x - tgt.x, c.routeTo.y - tgt.y) > 40 || !c.route.length)) c.route = null;   // Ziel weitergewandert
    let to = tgt;
    if (c.route) { to = c.route[0]; if (Math.hypot(to.x - c.x, to.y - c.y) < 3) { c.route.shift(); to = c.route[0] || tgt; } }
    const dx = to.x - c.x, dy = to.y - c.y, d = Math.hypot(dx, dy);
    if (d < 0.5) return l;
    const v = Math.min(d, V * dt);
    const nx = c.x + dx / d * v, ny = c.y + dy / d * v;
    let moved = true;
    if (c.route || s.walkable(nx, ny, 6, c)) { c.x = nx; c.y = ny; }   // ein gefundener Weg ist schon geprüft (Gitter 10 px)
    else if (Math.abs(dx) > 2 && s.walkable(nx, c.y, 6, c)) c.x = nx;
    else if (Math.abs(dy) > 2 && s.walkable(c.x, ny, 6, c)) c.y = ny;
    else moved = false;
    if (!moved) {
      if (s.time_ > (c.routeAt || 0)) { c.route = this.findRoute(c, tgt); c.routeTo = { x: tgt.x, y: tgt.y }; if (!c.route) c.routeAt = s.time_ + 0.6; }
      if (!c.route) { c.anim = 'cubIdle'; c.frame = s.time_ * this.FPS; c.back = false; }   // kein Weg (noch): ruhig stehen
      return l;
    }
    c.back = dy < -0.15 * d ? true : dy > 0.15 * d ? false : c.back;
    if (Math.abs(dx) > 0.2 * d) c.mirror = c.back ? dx < 0 : dx > 0;
    c.walkAcc += v / ((s.art.figs.bear.TRAVEL_CUB || 30) * this.CS / 12);
    c.anim = c.back ? 'cubWalkBack' : 'cubWalk'; c.frame = c.walkAcc;
    return Math.hypot(tgt.x - c.x, tgt.y - c.y);
  }
  // Weg um Wände herum: Breitensuche auf einem 10-px-Gitter (Kasten um Start und Ziel), danach ausgedünnt
  findRoute(a, b) {
    const s = this.s, c = this.cub, St = 10, pad = 260;
    const x0 = Math.min(a.x, b.x) - pad, y0 = Math.min(a.y, b.y) - pad;
    const W = Math.ceil((Math.abs(a.x - b.x) + pad * 2) / St), H = Math.ceil((Math.abs(a.y - b.y) + pad * 2) / St);
    const idx = (i, j) => j * W + i, from = new Int32Array(W * H).fill(-1), ok = new Int8Array(W * H);   // ok: 0 offen, 1 frei, 2 Wand
    const free = (i, j) => { const k = idx(i, j); if (!ok[k]) ok[k] = s.walkable(x0 + i * St, y0 + j * St, 6, c) ? 1 : 2; return ok[k] === 1; };
    const si = Math.round((a.x - x0) / St), sj = Math.round((a.y - y0) / St), ti = Math.round((b.x - x0) / St), tj = Math.round((b.y - y0) / St);
    const q = [idx(si, sj)]; from[q[0]] = q[0];
    let end = -1, best = 1e9, bestK = -1;
    for (let h = 0; h < q.length && end < 0; h++) {
      const k = q[h], i = k % W, j = (k - i) / W;
      const dd = Math.hypot(i - ti, (j - tj) * 2); if (dd < best) { best = dd; bestK = k; }
      if (dd < 2) { end = k; break; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const nk = idx(ni, nj); if (from[nk] >= 0 || !free(ni, nj)) continue;
        if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue;   // nicht diagonal durch Ecken
        from[nk] = k; q.push(nk);
      }
    }
    if (end < 0) { if (best > 6 || bestK < 0) return null; end = bestK; }   // ganz hin geht nicht: so nah wie möglich
    const pts = [];
    for (let k = end; k !== from[k]; k = from[k]) pts.push({ x: x0 + (k % W) * St, y: y0 + Math.floor(k / W) * St });
    pts.reverse();
    if (pts.length < 1) return null;
    const out = []; for (let i = 0; i < pts.length; i += 3) out.push(pts[i]);   // jeder dritte Punkt reicht
    out.push(pts[pts.length - 1]);
    return out;
  }
  cubWhimper(k) { if (k > 0) sfx('pika', { vol: 0.25 + 0.75 * k, detune: -350 - Math.random() * 150 }); }

  // Ankunft: tapst verloren heran, fiept, schaut sich um, rennt dann in die Höhle (und durch den Gang in seine Kammer)
  cubArrive(dt) {
    const s = this.s, c = this.cub, F = this.FPS;
    if (c.path) { this.cubMove(dt, c.v); return; }
    if (c.mode === 'run') {   // angekommen: in der Kammer
      c.mode = 'cower'; c.mirror = true; c.whimperIn = 1; return;
    }
    // verloren vor Ivy: fiept, schaut sich um
    if (!c.lostT) { c.lostT = 0; this.cubWhimper(1); c.task = 'whimper'; c.taskT = 0; }
    c.lostT += dt;
    if (c.lostT > 1.3 && !this.told.lost) { this.told.lost = true; radio(t('caveCubLost')); }
    if (c.task === 'whimper' && c.taskT < 24 / F) { c.anim = 'cubWhimper'; c.frame = c.taskT * F; }
    else { c.task = 'idle'; c.anim = 'cubIdle'; c.frame = s.time_ * F; c.mirror = c.lostT % 2.4 < 1.2; }   // schaut hin und her
    if (c.lostT > 2.6 && c.lostT - dt <= 2.6) { this.cubWhimper(0.9); c.task = 'whimper'; c.taskT = 0; }
    if (c.lostT > 4.2) {
      // ein Geräusch hinter ihm: es rennt los, in die Höhle
      c.mode = 'run'; c.path = this.cubRun.map((p) => ({ x: p.x, y: p.y })); c.v = CUB_RUN;
      sfx('pika', { vol: 0.6, detune: -150 });
    }
  }
  // geht oder rennt den Weg ab; hinterlässt kleine Tatzen (draußen im Schnee, drinnen weißer Restschnee, der bald aufhört)
  cubMove(dt, v0) {
    const s = this.s, c = this.cub, to = c.path[0], m = this.spots.mouth;
    const v1 = c.mode === 'run' && c.x > m.x + 260 ? CUB_IN : v0;
    const dx = to.x - c.x, dy = to.y - c.y, l = Math.hypot(dx, dy), v = Math.min(l, v1 * dt);
    if (l < 1) { c.path.shift(); if (!c.path.length) c.path = null; return; }
    c.x += dx / l * v; c.y += dy / l * v;
    c.back = dy < -0.15 * l ? true : dy > 0.15 * l ? false : c.back;
    c.mirror = c.back ? dx < 0 : dx > 0;
    c.walkAcc += v / ((s.art.figs.bear.TRAVEL_CUB || 30) * this.CS / 12);
    c.anim = c.back ? 'cubWalkBack' : 'cubWalk'; c.frame = c.walkAcc;
    const n = Math.floor((c.walkAcc + 3) / 6);
    if (n !== c.stepN) {
      c.stepN = n;
      const snow = s.onSnow(c.x, c.y), white = snow ? 0 : Math.max(0, Math.min(1, 1 - (c.x - m.x - 40) / PAW_WHITE));
      if (snow || white > 0.05) s.footprint(c.x, c.y, { x: dx / l, y: dy / l }, n, { k: 0.62 * this.CS, white, life: snow ? 160 : 260 });
    }
  }

  // ---------- Katze ----------
  updateCat(dt) {
    const s = this.s, g = s.girl, k = this.cat, F = this.FPS;
    k.t += dt;
    if (k.mode === 'wait') { if (k.t > CAT_WAIT) { k.mode = 'stalk'; k.t = 0; k.img.setVisible(true); } return; }
    if (k.mode === 'flee') {
      // faucht noch einmal (fx), dreht ab und rennt tief in die Gänge, außer Sicht
      if (k.t < 0.55) { k.mirror = g.x > k.x; k.anim = 'hiss'; k.frame = Math.min(23, k.t * F * 1.6); return; }
      if (!k.path) { k.mode = 'away'; k.img.setVisible(false); return; }
      const to = k.path[0], dx = to.x - k.x, dy = to.y - k.y, l = Math.hypot(dx, dy), v = Math.min(l, FLEE_V * dt);
      if (l < 1) { k.path.shift(); if (!k.path.length) k.path = null; return; }
      k.x += dx / l * v; k.y += dy / l * v;
      k.mirror = dx > 0; k.anim = 'run';
      k.frame += v / ((s.art.figs.smilodon.RUN_TRAVEL || s.art.figs.smilodon.TRAVEL || 40) * this.CS / 8);
      return;
    }
    if (k.mode === 'stalk' && k.path) {
      const to = k.path[0], dx = to.x - k.x, dy = to.y - k.y, l = Math.hypot(dx, dy), v = Math.min(l, (k.v || CAT_V) * dt);
      if (l < 1) {
        k.path.shift();
        if (!k.path.length) { k.path = null; if (k.lurkAfter) { k.mode = 'lurk'; k.t = 0; k.mirror = false; } else k.img.setVisible(false); }
        return;
      }
      k.x += dx / l * v; k.y += dy / l * v;
      k.mirror = dx > 0; k.back = false;
      k.frame += v / ((s.art.figs.smilodon.TRAVEL || 40) * this.CS / 12) * 1.25;
      k.anim = 'stalk';
      return;
    }
    if (k.mode === 'lurk' && k.lurkAfter && !this.told.fire && !this.torch && k.t > 1.2) { this.told.fire = true; radio(t('caveFire')); }
    if ((k.mode === 'lurk' || k.mode === 'hiss') && this.torch && gdist(g, k) < SCARE_R) { this.catFlees(); return; }
    if ((k.mode === 'lurk' || k.mode === 'hiss') && k.backOff > 0) {   // Brüllen der Mutter: ein Stück zurück
      const v = Math.min(k.backOff, 70 * dt); k.backOff -= v; k.x += (k.x < this.cub.x ? -1 : 1) * v;
    }
    if (k.mode === 'lurk' || k.mode === 'hiss') {
      // lauert vor der Kammer; kommt Ivy nah, dreht sie sich zu ihr und faucht (droht nur)
      const near = gdist(g, k) < HISS_R;
      if (near && k.mode === 'lurk') {
        k.mode = 'hiss'; k.t = 0;
        sfx('rhino', { vol: 0.7, detune: 700 + Math.random() * 150 });
      }
      if (k.mode === 'hiss') {
        k.mirror = g.x > k.x;
        k.anim = 'hiss'; k.frame = Math.min(23, k.t * F);
        if (k.t > 24 / F + 0.6) {
          if (near) { k.t = 0; if (Math.random() < 0.5) sfx('rhino', { vol: 0.55, detune: 700 + Math.random() * 150 }); }
          else { k.mode = 'lurk'; k.t = 0; }
        }
        return;
      }
      k.mirror = this.cub.x > k.x; k.anim = 'lurk'; k.frame = s.time_ * F;
    }
  }

  // Ivy kommt mit der Fackel: die Katze flieht tief in die Gänge; das Junge ist gerettet und folgt Ivy
  catFlees() {
    const k = this.cat, gs = this.spots.gangs, c = this.cub;
    k.mode = 'flee'; k.t = 0;
    k.path = [this.spots.cubPath[0], gs[2], gs[3], gs[4], gs[5], gs[6], gs[7]].map((p) => ({ x: p.x, y: p.y }));
    sfx('rhino', { vol: 0.8, detune: 650 });
    radio(t('caveCatFled'));
    this.mode = 'saved';
    c.mode = 'scared'; c.taskT = 0;   // zittert noch in der Kammer, bis Ivy zu ihm hineingeht (Andre)
  }

  // ---------- Katzengang (neues System) ----------
  // Gang als Linie: Länge (Boden), Punkt an einer Stelle, nächste Stelle zu einem Punkt
  gangLine() {
    if (this.gl) return this.gl;
    const pts = [...this.spots.cubPath, this.spots.cubRoom], L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + gdist(pts[i - 1], pts[i]));
    return (this.gl = { pts, L, len: L[L.length - 1] });
  }
  gangAt(u) {
    const { pts, L } = this.gangLine();
    for (let i = 1; i < pts.length; i++) if (u <= L[i] || i === pts.length - 1) { const k = Math.max(0, Math.min(1, (u - L[i - 1]) / ((L[i] - L[i - 1]) || 1))); return lerp(pts[i - 1], pts[i], k); }
    return pts[0];
  }
  gangU(p) {
    const { pts, L } = this.gangLine();
    let best = 1e9, bu = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = (b.y - a.y) * 2, l2 = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * 2 * dy) / l2));
      const d = Math.hypot(p.x - a.x - dx * k, (p.y - a.y) * 2 - dy * k);
      if (d < best) { best = d; bu = L[i - 1] + k * (L[i] - L[i - 1]); }
    }
    return bu;
  }
  // geht im Gang entlang zur Stelle u (danach evtl. gerade zum Ziel); gibt true zurück, wenn angekommen.
  // Die Katze merkt sich ihre Stelle im Gang (k.u) statt sie jedes Mal neu zu suchen: im gewundenen Gang sprang die Richtung
  // sonst manchmal um (Andre: drehte sich plötzlich um). Über SAFE_U (Kammer des Jungen) geht sie nie hinaus.
  catAlong(dt, u, V, end = null) {
    const k = this.cat, s = this.s;
    u = Math.min(u, this.safeU());
    const walk = (ax, ay, bx, by, v) => {
      const dx = bx - ax, dy = by - ay;
      if (Math.abs(dx) > 0.05) k.mirror = dx > 0;
      k.back = false; k.face = Math.atan2(dy * 2, dx);
      k.frame += v / ((s.art.figs.smilodon.TRAVEL || 40) * this.CS / 12) * 1.25;
    };
    if (k.u == null) {   // neben dem Gang (Eingang, nach dem Fressen): erst gerade zurück auf den Gang
      const pu = Math.min(this.gangU(k), this.safeU()), p = this.gangAt(pu), dx = p.x - k.x, dy = p.y - k.y, l = Math.hypot(dx, dy);
      if (l < 3) k.u = pu;
      else { const v = Math.min(l, V * dt); k.x += dx / l * v; k.y += dy / l * v; walk(0, 0, dx, dy, v); return false; }
    }
    const du = u - k.u;
    if (Math.abs(du) > 4) {
      const sg = Math.sign(du), a0 = this.gangAt(k.u), a1 = this.gangAt(k.u + sg * 10), ls = Math.hypot(a1.x - a0.x, a1.y - a0.y) || 1;
      const step = Math.min(Math.abs(du), V * dt * 10 / ls);   // V in Bildschirm-Pixeln pro Sekunde wie vorher
      k.u += sg * step; k.lastDir = sg;
      const p = this.gangAt(k.u);
      walk(k.x, k.y, p.x, p.y, Math.hypot(p.x - k.x, p.y - k.y));
      k.x = p.x; k.y = p.y;
      return false;
    }
    if (!end) return true;
    k.u = null;   // verlässt den Gang zum Ziel (Fisch, Junges)
    const dx = end.x - k.x, dy = end.y - k.y, l = Math.hypot(dx, dy);
    if (l < 2) return true;
    const v = Math.min(l, V * dt); k.x += dx / l * v; k.y += dy / l * v; walk(0, 0, dx, dy, v);
    if (Math.abs(this.gangU(k) - u) > 30) k.u = this.gangU(k);   // Ziel ist weitergewandert: zurück auf den Gang
    return false;
  }
  // bis hierher geht die Katze höchstens (davor die Kammer des Jungen: sicherer Ort)
  safeU() { const GL = this.gangLine(); return GL.L[GL.L.length - 2] - SAFE_BACK; }
  ivySafe() { return gdist(this.s.girl, this.spots.cubRoom) < SAFE_IVY; }
  nerv() { return this.s.lab ? this.s.lab.nerv : 1; }
  cubHidden() {
    const c = this.cub;   // in einer Nische oder in seiner Kammer (dort hinein traut sich die Katze nicht)
    return this.gangU(c) > this.safeU() || gdist(c, this.spots.cubRoom) < 150 || (this.spots.nooks || []).some((n) => gdist(c, n) < NOOK_HIDE);
  }
  // sieht die Katze das Junge? Kegel, Sichtweite, freie Linie, keine Nische
  catSees() {
    const k = this.cat, c = this.cub, s = this.s;
    if (k.face == null || this.cubHidden()) return false;
    const dx = c.x - k.x, dy = (c.y - k.y) * 2, d = Math.hypot(dx, dy);
    if (d > CONE_R) return false;
    let da = Math.atan2(dy, dx) - k.face; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    if (Math.abs(da) > this.coneA()) return false;
    for (let t = 0.1; t < 1; t += 0.1) if (!s.walkable(k.x + (c.x - k.x) * t, k.y + (c.y - k.y) * t, 2)) return false;
    return true;
  }
  catHearR() { return CAT_HEAR * (this.s.lab ? this.s.lab.soft : 1); }
  coneA() { const cam = this.s.lab && this.s.lab.k && this.s.lab.k.camo ? 0.8 : 1; return CONE_A * cam; }
  // Fisch in der Nähe (geworfen): die Katze geht hin
  catLure() {
    const s = this.s, k = this.cat;
    return s.fruits.find((q) => !q.fish && (!q.eater || q.eater === k) && gdist(q, k) < LURE_SEE && s.walkable(q.x, q.y, 4));
  }
  catGang(dt) {
    const s = this.s, g = s.girl, k = this.cat, c = this.cub, F = this.FPS, nerv = this.nerv(), GL = this.gangLine();
    if (k.mode !== 'gang') {
      if ((this.enterIn -= dt) > 0) return;
      // taucht bei SPAWN_U im Gang aus dem Dunkeln auf und schleicht zum zweiten Lauerplatz (Andre: ganz von hinten schaffte man
      // es gehend bis in die zweite Nische; ganz vorn war es zu viel)
      const p0 = this.gangAt(GL.len * SPAWN_U);
      k.x = p0.x; k.y = p0.y; k.u = GL.len * SPAWN_U; k.mode = 'gang'; k.st = 'walk'; k.st_t = 0; k.t = 0; k.sus = 0; k.img.setVisible(true);
      k.tgtU = GL.len * PATROL[1]; k.spot = 1; k.pdir = 1; k.turned = false;
      if (!this.told.catGang) { this.told.catGang = true; radio(t('caveCatGang')); }
    }
    // Fackel nah: flieht
    if (this.torch && gdist(g, k) < SCARE_R) { this.catGangFlees(); return; }
    k.st_t = (k.st_t || 0) + dt;
    const set = (st) => { k.st = st; k.st_t = 0; };
    // weggelockt mit Fisch (nicht mitten im Sprung und nicht beim Angriff nach der Fackel)
    if (k.st !== 'pounce' && k.st !== 'eat' && k.st !== 'toFood' && k.st !== 'charge' && k.st !== 'sulk') {
      const f = this.catLure(); if (f) { f.eater = k; k.food = f; set('toFood'); k.sus = 0; if (!this.told.catFish) { this.told.catFish = true; radio(t('caveCatFish')); } }
    }
    if (k.st === 'toFood') {
      const f = k.food;
      if (!f || !s.fruits.includes(f)) { k.food = null; set('walk'); return; }
      k.anim = 'stalk';
      if (this.catAlong(dt, this.gangU(f), PATROL_V * 1.4 * nerv, f) || gdist(k, f) < 30) { set('eat'); k.eatT = CAT_EAT * (s.lab ? s.lab.eatK : 1); k.mirror = f.x > k.x; }
      return;
    }
    if (k.st === 'eat') {
      k.anim = 'lurk'; k.frame = s.time_ * F * 0.6; k.face = null;   // frisst: schaut nicht
      if (k.st_t > k.eatT) { if (k.food && s.fruits.includes(k.food)) s.removeFruit(k.food); k.food = null; set('walk'); }
      return;
    }
    if (k.st === 'sulk') { k.anim = 'lurk'; k.frame = s.time_ * F; if (k.st_t > SULK_T) set('walk'); return; }
    if (k.st === 'charge' || k.st === 'chase') {
      // auf das Junge zu (Angriff nach der Fackel: schneller und ohne Kegel)
      k.anim = 'stalk';
      const V = (k.st === 'charge' ? CHARGE_V : CHASE_V) * nerv;
      if (k.st === 'chase' && this.cubHidden()) { k.sus = 0; set('walk'); return; }   // versteckt (Nische, Kammer): verloren, wieder Streife
      if (gdist(k, c) < POUNCE_R * 2) { set('pounce'); sfx('rhino', { vol: 0.75, detune: 700 }); return; }
      this.catAlong(dt, this.gangU(c), V, c);
      return;
    }
    if (k.st === 'pounce') {
      k.anim = 'lurk'; k.frame = s.time_ * F; k.mirror = c.x > k.x; k.face = Math.atan2((c.y - k.y) * 2, c.x - k.x);
      if (this.cubHidden()) { k.sus = 0; set('sulk'); return; }   // gerade noch in Sicherheit: kein Sprung
      if (k.st_t > POUNCE_T) {
        sfx('rhino', { vol: 0.9, detune: 600 });
        if (c.mode === 'follow' || c.mode === 'hide' || c.mode === 'eatHide') this.cubToRoom();
        this.losePaw();
        k.sus = 0; set('sulk');
      }
      return;
    }
    // Schritte gehört: Ohren spitzen (lurkEar), dann zügig zur gehörten Stelle
    k.hears = (k.st === 'walk' || k.st === 'watch' || k.st === 'seek') && !s.isQuiet() && g.still < 0.15 && gdist(g, k) < this.catHearR() && !this.ivySafe();
    if (k.hears) {
      k.heard = { x: g.x, y: g.y };
      if (k.st !== 'seek') { set('seek'); k.turned = false; if (!this.told.catHear) { this.told.catHear = true; radio(t('caveCatHear')); } }
    }
    if (k.st === 'seek') {
      if (k.st_t < EAR_T) { k.anim = 'lurkEar'; k.frame = s.time_ * F; k.face = Math.atan2((k.heard.y - k.y) * 2, k.heard.x - k.x); k.mirror = k.heard.x > k.x; }
      else {
        k.anim = 'stalk';
        if (this.catAlong(dt, this.gangU(k.heard), SEEK_V * this.nerv())) {
          // angekommen: dort lauern und sich umschauen
          // nächster Lauerplatz in Blickrichtung, dann weiter hin und her
          let best = 0, bd = 1e9; PATROL.forEach((p, i) => { const d = Math.abs(p * GL.len - k.u); if (d < bd) { bd = d; best = i; } });
          k.lookDir = this.gangU(k.heard) >= (k.u ?? this.gangU(k)) ? 1 : -1;
          k.spot = best; k.pdir = k.lookDir;
          set('watch'); k.watchT = rnd(...SEEK_WATCH); k.turned = false; this.catLook(k.lookDir);
        }
      }
    }
    // Streife: zum Lauerplatz gehen, dort lauern und sich umschauen
    k.warn = false;
    if (k.st === 'walk') {
      k.anim = 'stalk';
      // kommt an: lauert mit Blick in Laufrichtung
      if (this.catAlong(dt, k.tgtU, PATROL_V * nerv)) { set('watch'); k.watchT = rnd(...WATCH_T); k.lookDir = k.lastDir || k.pdir || 1; k.pdir = k.lookDir; k.turned = false; this.catLook(k.lookDir); }
    } else if (k.st === 'watch') {
      // nächster Platz: der Reihe nach, an den Enden kehrt sie um
      if (k.pdir == null) k.pdir = 1;
      let next = k.spot + k.pdir;
      if (next < 0 || next >= PATROL.length) next = k.spot - k.pdir;
      const nextDir = Math.sign(PATROL[next] - PATROL[Math.max(0, k.spot)]) || k.pdir;
      const half = k.watchT * 0.5, lookNow = k.turned ? -k.lookDir : k.lookDir;
      // Blick zurück zur Hälfte (vorher 1 s Ohren spitzen); am Ende, falls sie in die andere Richtung weitergeht, noch einmal
      const warn1 = !k.turned && k.st_t > half - WARN_T, warn2 = nextDir !== lookNow && k.st_t > k.watchT - WARN_T;
      k.warn = warn1 || warn2;
      k.anim = k.warn ? 'lurkEar' : k.turned ? 'lurkLook' : 'lurk'; k.frame = s.time_ * F;
      if (k.st_t > half && !k.turned) { k.turned = true; this.catLook(-k.lookDir); }
      if (k.st_t > k.watchT) {
        k.turned = false; k.pdir = nextDir; k.spot = next; k.tgtU = GL.len * PATROL[next]; set('walk');
      }
    }
    // sieht sie das Junge: Verdacht füllt sich, dann pirscht sie
    if (this.catSees()) k.sus = Math.min(1, k.sus + dt / (SEE_T * (s.lab && s.lab.k && s.lab.k.fillK ? 1 / s.lab.k.fillK : 1)));
    else k.sus = Math.max(0, k.sus - dt * 0.5);
    if (k.sus >= 1) { set('chase'); k.sus = 0; if (!this.told.catSaw) { this.told.catSaw = true; radio(t('caveCatSaw')); } sfx('rhino', { vol: 0.5, detune: 800 }); }
  }
  // Blickrichtung beim Lauern: den Gang entlang (dir 1 = Richtung Kammer, -1 = Richtung Eingang)
  catLook(dir) {
    const k = this.cat, u = k.u ?? this.gangU(k), a = this.gangAt(u), b = this.gangAt(u + dir * 60);
    k.face = Math.atan2((b.y - a.y) * 2, b.x - a.x);
    if (k.anim !== 'lurkLook') k.mirror = b.x > a.x;
  }
  // das Junge rennt nach dem Sprung zurück in seine Kammer
  cubToRoom() {
    const c = this.cub, GL = this.gangLine(), u = this.gangU(c);
    const path = []; for (let i = 0; i < GL.pts.length; i++) if (GL.L[i] > u) path.push({ ...GL.pts[i] });
    c.mode = 'spooked'; c.path = path.length ? path : [{ ...this.spots.cubRoom }]; c.walking = false; c.taskT = 0; c.spookBest = 1e9; c.spookT = 0; c.route = null; c.fed = false;
    s_cubSfx(this);
  }
  // nach dem Anzünden: sie greift ein letztes Mal an
  catCharge() {
    const k = this.cat;
    if (k.mode !== 'gang') { k.mode = 'gang'; const gs = this.spots.gangs; k.x = gs[2].x; k.y = gs[2].y; k.img.setVisible(true); k.sus = 0; k.u = null; }
    if (k.food) { k.food.eater = null; k.food = null; }
    k.st = 'charge'; k.st_t = 0;
    radio(t('caveCatCharge'));
  }
  catGangFlees() {
    const k = this.cat, GL = this.gangLine(), c = this.cub;
    if (k.food) { k.food.eater = null; k.food = null; }
    // flieht an Ivy vorbei aus dem Gang hinaus in die Tiefe der Gänge
    const gs = this.spots.gangs;
    k.mode = 'flee'; k.t = 0; k.path = [GL.pts[0], gs[2], gs[3], gs[4], gs[5], gs[6], gs[7]].map((p) => ({ x: p.x, y: p.y }));
    sfx('rhino', { vol: 0.8, detune: 650 });
    radio(t('caveCatFled'));
    this.mode = 'saved'; this.catBackIn = rnd(...CAT_BACK);
    if (c.mode === 'hide' || c.mode === 'eatHide') { c.fed = true; }
  }

  // ---------- Katze in Phase 2 (neues System) ----------
  // Sie kommt von hinten aus den Gängen und pirscht dem folgenden Jungen nach. Ist Ivy mit der Fackel nah, flieht sie wieder;
  // erreicht sie das Junge, setzt sie zum Sprung an (POUNCE_T): eine Pfote weg, das Junge rennt zurück.
  catHunt(dt) {
    const s = this.s, g = s.girl, k = this.cat, c = this.cub, nerv = s.lab ? s.lab.nerv : 1;
    if (k.mode === 'away' && c.mode === 'follow' && (this.catBackIn -= dt * nerv) <= 0) {
      const gs = this.spots.gangs;
      let i = 0, b = 1e9; gs.forEach((p, j) => { const d = dist(p, c); if (d < b) { b = d; i = j; } });
      const from = gs[Math.max(0, i - 3)];
      k.x = from.x; k.y = from.y; k.mode = 'hunt'; k.t = 0; k.img.setVisible(true);
      if (!this.told.catHunt) { this.told.catHunt = true; radio(t('caveCatHunt')); }
    }
    if (k.mode === 'hunt') {
      if (this.torch && gdist(g, k) < SCARE_R) { this.catAway(); return; }
      if (gdist(k, c) < POUNCE_R * 2) { k.mode = 'pounceP2'; k.t = 0; sfx('rhino', { vol: 0.7, detune: 700 }); return; }
      const dx = c.x - k.x, dy = c.y - k.y, l = Math.hypot(dx, dy) || 1, v = CAT_P2_V * nerv * dt;
      k.x += dx / l * v; k.y += dy / l * v; k.mirror = dx > 0; k.back = false; k.anim = 'stalk';
      k.frame += v / ((s.art.figs.smilodon.TRAVEL || 40) * this.CS / 12) * 1.25;
    } else if (k.mode === 'pounceP2') {
      k.anim = 'lurk'; k.frame = s.time_ * this.FPS; k.mirror = c.x > k.x;
      if (this.torch && gdist(g, k) < SCARE_R) { this.catAway(); return; }   // gerade noch rechtzeitig dazwischen
      if (k.t > POUNCE_T) {
        sfx('rhino', { vol: 0.9, detune: 600 });
        if (c.mode === 'follow') { const G = this.bats.groups[0]; c.mode = 'spooked'; c.path = this.fleeBack(G); c.walking = false; c.taskT = 0; c.spookBest = 1e9; c.spookT = 0; c.route = null; c.fed = false; }
        this.losePaw();
        this.catAway();
      }
    }
  }
  catAway() {
    const k = this.cat, gs = this.spots.gangs;
    k.mode = 'flee'; k.t = 0; k.path = [gs[2], gs[1], gs[0]].map((p) => ({ x: p.x, y: p.y }));
    this.catBackIn = rnd(...CAT_BACK);
  }
  // Pfoten Vertrauen (wie die Federn beim Elefantenvogel)
  losePaw() {
    if (this.paws <= 0 || this.phase !== 'find') return;
    this.paws--; this.pawHud();
    if (this.paws <= 0) {
      // das Junge flieht tief in die Höhle zur Mutter: diesmal kein Junges
      this.failed = true;
      radio(t('caveCubGone'), () => this.s.endlingFail());
    } else radio(t(this.paws === PAWS - 1 ? 'cavePaw1' : 'cavePaw2'));
  }
  pawHud() {
    const ui = document.getElementById('ui');
    if (!ui) return;
    if (!this.hud) {
      this.hud = document.createElement('div');
      this.hud.style.cssText = 'position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:4px;padding:5px 10px;background:rgba(251,243,228,.92);border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.18);pointer-events:none;z-index:5';
      ui.append(this.hud);
      this.s.events.once('shutdown', () => { this.hud.remove(); });
    }
    this.hud.innerHTML = Array.from({ length: PAWS }, (_, i) => `<img src="art/icon-bearpaw.svg" alt="" style="width:28px;height:28px;${i < this.paws ? '' : 'opacity:.22;filter:grayscale(1)'}">`).join('');
  }

  // ---------- Fledermäuse (Phase 2) ----------
  updateBats(dt) {
    const g = this.s.girl, c = this.cub;
    this.bats.update(dt, (G) => this.batScare(G), this.cub, this.s.lab ? this.s.lab.nerv : 1);
    // fliegen sie noch (oder kommen gerade zurück), traut sich das Junge nicht darunter durch (Andre: wer es abholte und gleich
    // weiterlief, kam sonst einfach durch); erst wenn sie wieder hängen, mit Leise-Sohlen
    if (c.mode === 'follow' && c.calmT <= 0) {
      const G = this.bats.groups.find((G) => G.state !== 'hang' && gdist(c, G) < BAT_NEAR * 2);
      if (G) this.batScare(G);
    }
    if (!this.told.batsSeen && c.mode === 'follow' && this.bats.groups.some((G) => G.state === 'hang' && gdist(g, G) < BATS_SEE * 2)) {
      this.told.batsSeen = true; radio(t('caveBatsSeen'));
    }
  }
  // eine Gruppe fliegt auf: das folgende Junge erschrickt und rennt ein Stück zurück
  batScare(G) {
    const s = this.s, g = s.girl, c = this.cub;
    if (c.mode !== 'follow' || c.calmT > 0) return;   // gerade erst wieder abgeholt: kurz unempfindlich (sonst Dauerschreck)
    if (gdist(c, G) > BAT_SCARE_R * 2) return;
    c.mode = 'spooked'; c.path = this.fleeBack(G); c.walking = false; c.taskT = 0; c.spookBest = 1e9; c.spookT = 0; c.route = null; c.fed = false;
    s.time.delayedCall(150, () => sfx('pika', { vol: 0.7, detune: -100 }));
    this.losePaw();
    if (!this.told.batsCub) { this.told.batsCub = true; radio(t('caveBatsCub')); }
  }

  // Fluchtweg: über die Gangpunkte der Karte zurück bis zum Rastplatz der Gruppe (G.safe). Vorher lief es auf Ivys Spur
  // zurück; die streifte oft Wände, dann brach der Weg früh ab und es duckte sich unter den Fledermäusen (Andre)
  fleeBack(G) {
    const c = this.cub, gs = this.spots.gangs, sf = G.safe;
    const segD = (p, a, b) => {
      const dx = b.x - a.x, dy = (b.y - a.y) * 2, l = dx * dx + dy * dy;
      const k = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * 2 * dy) / l)) : 0;
      return Math.hypot(p.x - a.x - dx * k, (p.y - a.y) * 2 - dy * k);
    };
    let i = 0, best = 1e9;   // auf welchem Gangstück steht es (zwischen gangs[i] und gangs[i+1])
    for (let k = 0; k < gs.length - 1; k++) { const d = segD(c, gs[k], gs[k + 1]); if (d < best) { best = d; i = k; } }
    if (i < sf.seg || (i === sf.seg && c.x <= sf.x)) return [];   // schon hinter dem Rastplatz: duckt sich, wo es ist
    const path = [];
    for (let k = i; k > sf.seg; k--) path.push({ x: gs[k].x, y: gs[k].y });
    path.push({ x: sf.x, y: sf.y });
    return path;
  }

  // ---------- Phase 3: Schlafkammer (Bauschritt E, plan.md 6d.7) ----------
  // Das Junge sieht seine Mutter: rennt zu ihr, freut sich, kuschelt sich an. Sie brummt im Schlaf (Teil 2)
  startP3() {
    const c = this.cub;
    this.phase = 'sleep'; this.p3 = 'reunite'; this.p3T = 0;
    c.mode = 'p3'; c.route = null; c.walking = false; c.taskT = 0;
    const k = this.cat; if (k.mode === 'hunt' || k.mode === 'pounceP2') { k.mode = 'away'; k.path = null; k.img.setVisible(false); }   // Jagd aus Teil 2 endet hier
    sfx('pika', { vol: 0.6, detune: -150 });
  }
  snug() { const d = this.spots.den; return { x: d.x + SNUG[0], y: d.y + SNUG[1] }; }
  updateP3(dt) {
    const s = this.s, k = this.cat, c = this.cub, gs = this.spots.gangs;
    this.p3T += dt;
    if (this.p3 === 'hum' && !this.calling && (this.callIn -= dt) <= 0) {
      this.calling = true; this.callIn = rnd(...HUM_EVERY);
      this.task = { kind: 'sleepHum', t: 0 }; this.queue = [];
    }
    if (this.p3 === 'dark') {
      // die Fackel ist aus: nach einer Weile schleicht die Katze herein (im Dunkeln nur die Augen)
      if (k.mode === 'away' && this.p3T > DARK_CAT) {
        const to = lerp(this.snug(), gs[gs.length - 1], 0.5);
        k.x = gs[gs.length - 3].x; k.y = gs[gs.length - 3].y; k.mode = 'stalk'; k.t = 0; k.v = CAT_P3_V; k.lurkAfter = true; k.img.setVisible(true);
        k.path = [gs[gs.length - 2], gs[gs.length - 1], to].map((p) => ({ x: p.x, y: p.y }));
      }
      if ((k.mode === 'lurk' || k.mode === 'hiss') && !this.catNear) {
        this.catNear = true; this.wakeIn = WAKE_AFTER; c.whimperIn = 0;
        radio(t('caveCatBack'));
      }
      if (this.wakeIn != null && (this.wakeIn -= dt) <= 0) {
        // das Junge fiept laut: die Mutter wacht auf, steht auf und brüllt (so lange, bis Ivy es aufgenommen hat)
        this.wakeIn = null; this.p3 = 'roar'; this.asleep = false;
        this.task = null; this.queue = [{ kind: 'anim', anim: 'wake', n: 24 }, { kind: 'anim', anim: 'rise', n: 24 }, { kind: 'roar' }];
        if (s.nightFx) s.nightFx.softTo = 1;   // man soll sie sehen
      }
    }
  }
  // Brüllen: Flusspferd und Nashorn tief gestimmt (eigener Ton kommt später); die Katze weicht ein Stück zurück
  roarSfx() {
    sfx('hippo_2', { vol: 1, detune: -300 });
    this.s.time.delayedCall(140, () => sfx('rhino', { vol: 0.9, detune: -450 }));
    const k = this.cat;
    if (k.mode === 'lurk' || k.mode === 'hiss') { k.mode = 'hiss'; k.t = 0; k.backOff = (k.backOff || 0) + 45; }
  }
  // Teil 3 ist aufgenommen: die Katze flieht, die Bärin legt sich wieder hin und schiebt Ivy das Junge zu
  afterRoar() {
    const k = this.cat, gs = this.spots.gangs;
    this.p3 = 'calm';
    k.mode = 'flee'; k.t = 0; k.path = [gs[gs.length - 1], gs[gs.length - 2], gs[gs.length - 3]].map((p) => ({ x: p.x, y: p.y }));
    this.queue = [{ kind: 'idle', T: 0.8 }, { kind: 'anim', anim: 'lieDown', n: 24, then: () => { this.asleep = true; } }, { kind: 'nap', T: 1.4 }, { kind: 'nudge' }];
    radio(t('caveRoarDone'));
  }

  // Junges wacht auf (die Mutter schiebt es an) und tapst ein Stück auf Ivy zu
  wakeCub() {
    const c = this.cub, g = this.s.girl;
    const k = Math.min(1, 70 / (dist(c, g) || 1));
    c.path = [{ x: c.x + (g.x - c.x) * k, y: c.y + (g.y - c.y) * k }]; c.task = 'idle'; c.taskT = 0;
    this.p3 = 'feed'; this.torchOff = false;   // den erloschenen Stab legt sie weg (sonst hätte sie keine Hand fürs Futter)
    if (this.s.nightFx) this.s.nightFx.softTo = 0;
    sfx('pika', { vol: 0.5, detune: -300 });
    radio(t('caveGive'));
  }

  // das Junge in Phase 3
  cubP3(dt) {
    const s = this.s, g = s.girl, c = this.cub, F = this.FPS, P = this.p3;
    if (c.task === 'aboard') { c.anim = 'cubIdle'; c.frame = s.time_ * F; return; }
    if (P === 'reunite') {
      const to = this.snug();
      if (this.cubStep(dt, to, CUB_RUN * 1.4) < 6) { c.x = to.x; c.y = to.y; c.route = null; this.p3 = 'joy'; c.taskT = 0; }
      return;
    }
    if (P === 'joy') {
      c.anim = 'cubJoy'; c.frame = c.taskT * F; c.mirror = this.x > c.x; c.back = false;
      if (c.taskT > 1.7) { this.p3 = 'hum'; this.callIn = 1; c.taskT = 0; radio(t('caveMom')); }
      return;
    }
    if (P === 'hum' || (P === 'dark' && !this.catNear)) { c.anim = 'cubSleep'; c.frame = c.taskT * F; c.mirror = true; c.back = false; return; }
    if (P === 'dark' || P === 'roar') {
      // die Katze ist da: es duckt sich an die Mutter, zittert und fiept
      if ((c.whimperIn -= dt) <= 0) { c.whimperIn = rnd(1.4, 2.4); this.cubWhimper(1); }
      c.anim = 'cubCower'; c.frame = s.time_ * F; c.back = false; c.mirror = this.cat.x > c.x;
      return;
    }
    if (P === 'calm') { c.anim = 'cubIdle'; c.frame = s.time_ * F; c.mirror = true; c.back = false; return; }
    if (c.path) { this.cubWalk(dt); return; }
    if (P === 'feed') {
      const f = s.fruits.find((q) => !q.eater && gdist(q, c) < 160);
      if (f) { f.eater = c; c.food = f; c.path = [{ x: f.x + (f.x < c.x ? 14 : -14), y: f.y - 2 }]; this.p3 = 'eat'; c.taskT = 0; return; }
      if ((c.whimperIn -= dt) <= 0) { c.whimperIn = rnd(...WHIMPER_EVERY); sfx('pika', { vol: 0.4, detune: -350 - Math.random() * 150 }); c.task = 'whimper'; c.taskT = 0; }
      if (c.task === 'whimper' && c.taskT < 1) { c.anim = 'cubWhimper'; c.frame = c.taskT * F; }
      else { c.anim = 'cubIdle'; c.frame = s.time_ * F; }
      c.mirror = g.x > c.x; c.back = false;
      if (!this.told.feed && (this.feedT = (this.feedT || 0) + dt) > 5) { this.told.feed = true; radio(t('caveFeed')); }
      return;
    }
    if (P === 'eat') {
      c.anim = 'cubJoy'; c.frame = c.taskT * F; c.mirror = c.food.x > c.x;
      if (c.taskT > EAT_T) {
        s.removeFruit(c.food); c.food = null;
        this.p3 = 'follow'; c.taskT = 0; c.route = null; c.walking = false;
        g.trail = [{ x: c.x, y: c.y }, { x: g.x, y: g.y }];   // folgt ab hier (ohne Sprung vom alten Weg)
        sfx('pika', { vol: 0.55, detune: -150 });
        radio(t('caveFollow'));
      }
      return;
    }
    if (P === 'follow') {
      this.cubFollow(dt);
      if (c.taskT > FOLLOW_T && !this.given) { this.given = true; this.p3 = 'home'; s.endlingCut(); }
    }
  }

  cubWalk(dt) {
    const c = this.cub, to = c.path[0];
    const dx = to.x - c.x, dy = to.y - c.y, l = Math.hypot(dx, dy), v = Math.min(l, HOP_V * dt);
    if (l < 1) {
      c.path.shift();
      if (!c.path.length) {
        c.path = null; c.taskT = 0;
        if (this.p3 || this.phase === 'sleep') { c.task = 'idle'; return; }
        c.task = 'idle';
      }
      return;
    }
    c.x += dx / l * v; c.y += dy / l * v;
    c.back = dy < -0.15 * l ? true : dy > 0.15 * l ? false : c.back;
    c.mirror = c.back ? dx < 0 : dx > 0;
    c.anim = c.back ? 'cubWalkBack' : 'cubWalk'; c.frame += dt * this.FPS * 1.4;
  }


  set(anim, frame) { this.anim = anim; this.frame = frame; }
  groundY() { return this.y - this.s.elev(this.x, this.y); }
  head() { return { x: this.x + (this.mirror ? -HEAD[0] : HEAD[0]) * this.CS, y: this.groundY() + HEAD[1] * this.CS }; }
  // woher der Ruf kommt: Phase 1 die hallende Stelle an der Abzweigung, später das Maul der Bärin
  callFrom() {
    if (this.mode === 'find' || this.mode === 'trap') { const e = this.echoAt; return { x: e.x, y: e.y - this.s.elev(e.x, e.y) - 46 * this.CS }; }
    return this.head();
  }

  // Fackel in Ivys vorderer Hand (wie der Futterbeutel: Hand-Position je Bild aus dem Bau), leicht nach vorn geneigt
  drawTorch() {
    const s = this.s, g = s.girl, T = this.torchImg;
    const on = this.torch || this.torchOff;
    T.setVisible(on && s.phase !== 'done');
    if (!on) return;
    const sh = s.S[`${s.gk}-${g.anim}`], h = sh && sh.hands && sh.hands[((Math.floor(g.frame) % sh.N) + sh.N) % sh.N];
    if (h) this.hand = h;
    const hd = this.hand || [10, -40], ge = s.elev(g.x, g.y), dir = g.mirror ? -1 : 1, CS = this.CS;
    // vom Körper weg gehalten (sonst verschwindet die Flamme vor dem orangen Anorak)
    const sx = (hd[0] < 0 ? -1 : 1) * dir;   // nach außen: auf der Seite der Hand
    const x = g.x + hd[0] * dir * CS + TORCH_OUT * sx * CS, y = g.y - ge + hd[1] * CS, ang = TORCH_ANG * sx;
    if (this.torch) s.show(T, 'prop-torch', Math.floor(s.time_ * 12) % 12, false); else s.show(T, 'prop-torchoff', 0, false);
    T.setPosition(x, y).setAngle(ang).setDepth(s.depthOf(g) + (g.back ? -0.02 : 0.02));
    const r = ang * Math.PI / 180, up = TORCH_TIP * CS;   // Flammenspitze (für das Leuchten über der Dunkelheit)
    this.flameAt = { x: x + Math.sin(r) * up, y: y - Math.cos(r) * up };
  }

  // Hallringe an der Abzweigung, Strom zur Antenne beim Aufnehmen, Ring mit drei Teilen, Augen im Dunkeln
  drawFx() {
    const s = this.s, G = this.fxG, CS = this.CS;
    G.clear();
    const cb = this.cub, kc = this.cat;
    if (kc.mode === 'gang' && kc.img.visible) {
      const ky = kc.y - s.elev(kc.x, kc.y);
      if (kc.face != null && kc.st !== 'charge' && kc.st !== 'pounce') {
        // Sichtkegel am Boden (über der Dunkelheit, damit man ihn sieht); rötlicher, je mehr Verdacht
        // Strahlen bis zur ersten Höhlenwand: der Kegel endet an der Wand (Andre, 29. Dezember 2026)
        const A = this.coneA(), n = 22, pts = [{ x: kc.x, y: ky }], ST = 10;
        for (let i = 0; i <= n; i++) {
          const a = kc.face - A + 2 * A * i / n, ca = Math.cos(a), sa = Math.sin(a) / 2;
          let d = ST; while (d < CONE_R && s.walkable(kc.x + ca * (d + ST), kc.y + sa * (d + ST), 1)) d += ST;
          d = Math.min(d, CONE_R);
          const wx = kc.x + ca * d, wy = kc.y + sa * d;
          pts.push({ x: wx, y: wy - s.elev(wx, wy) });
        }
        const col = kc.sus > 0.05 ? 0xF2A65A : 0xFFF3C4;
        G.fillStyle(col, 0.1 + kc.sus * 0.12).fillPoints(pts, true);
        const blink = kc.warn ? 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(s.time_ * 14)) : 0;   // gleich dreht sie sich um
        G.lineStyle(kc.warn ? 2.2 : 1.4, kc.warn ? 0xF2A65A : col, 0.35 + kc.sus * 0.3 + blink).strokePoints(pts, true);
      }
      const w = 30 * CS, h = 4.5 * CS, bx = kc.x - w / 2, by = ky - 70 * CS;
      const bar = (k, col) => { G.fillStyle(0x2C3A44, 0.6).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS); G.fillStyle(col, 0.95).fillRoundedRect(bx, by, Math.max(h, w * k), h, 2 * CS); };
      if (kc.st === 'eat') { const left = Math.max(0, 1 - kc.st_t / kc.eatT); bar(left, left < 0.25 ? 0xE0902E : 0x4FAE5E); }   // frisst: so lange ist der Gang frei
      else if (kc.sus > 0.02) bar(kc.sus, 0xF2A65A);   // Verdacht
    }
    if (cb.mode === 'hide' && cb.cowerLeft > 0) {   // geduckt: grüner Balken, wie lange noch (mit Futter sofort vorbei)
      const w = 26 * CS, h = 4 * CS, bx = cb.x - w / 2, by = cb.y - s.elev(cb.x, cb.y) - 52 * CS, left = cb.cowerLeft / COWER_T;
      G.fillStyle(0x2C3A44, 0.6).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
    }
    const H = this.hearth, hy = H.y - s.elev(H.x, H.y);
    if (!this.torch) {   // letzte Glut: ein schwaches Glimmen, das man im Dunkeln von weitem sieht
      const a = 0.22 + 0.1 * Math.sin(s.time_ * 2.3) + 0.05 * Math.sin(s.time_ * 7.1);
      G.fillStyle(0xF7932E, a * 0.5).fillCircle(H.x, hy - 2, 9 * CS);
      G.fillStyle(0xFFB347, a).fillCircle(H.x - 2, hy - 1, 2.6 * CS);
    } else {
      const fl = 1 + 0.03 * Math.sin(s.time_ * 13) + 0.02 * Math.sin(s.time_ * 7.3 + 1);
      G.fillStyle(0xFFB347, 0.16 * fl).fillCircle(H.x, hy - 12 * CS, 30 * CS * fl);
    }
    if (this.torch && this.flameAt && this.torchImg.visible) {   // Fackelflamme: warmes Leuchten
      const fl = 1 + 0.035 * Math.sin(s.time_ * 14) + 0.02 * Math.sin(s.time_ * 8.3 + 2);
      G.fillStyle(0xFFB347, 0.22 * fl).fillCircle(this.flameAt.x, this.flameAt.y, 11 * CS * fl);
      G.fillStyle(0xFFD65A, 0.3).fillCircle(this.flameAt.x, this.flameAt.y + 2 * CS, 4 * CS * fl);
    }
    const K = this.catEyes;
    if (K) for (const o of [0, -5.2]) {
      const x = K.x + (K.dir || 1) * o * CS * (K.dir == null ? 0 : 1);
      G.fillStyle(EYE, 0.22 * K.a).fillCircle(x, K.y, 4.2 * CS);
      G.fillStyle(EYE, 0.95 * K.a).fillCircle(x, K.y, 1.7 * CS);
    }
    const E = this.eyes;
    if (E) {
      const a = Math.min(1, E.t / 0.3, (E.T - E.t) / 0.3) * (Math.abs(E.t - E.T * 0.55) < 0.07 ? 0.1 : 1);   // blinzelt einmal
      const y = E.y - s.elev(E.x, E.y) - 22 * CS, dx = (E.mirror ? -1 : 1) * 1.5;
      for (const o of [-4.4, 4.4]) {   // etwas größer als an der lauernden Katze: man soll sie aus der Ferne sehen
        G.fillStyle(EYE, 0.22 * a).fillCircle(E.x + o * CS + dx, y, 5.6 * CS);
        G.fillStyle(EYE, 0.95 * a).fillCircle(E.x + o * CS + dx, y, 2.3 * CS);
      }
    }
    const h = this.callFrom(), phase1 = this.mode === 'find' || this.mode === 'trap';
    if (phase1 && this.calling) {
      // das Brummen kommt hier an und hallt: flache Ringe, die sich ausbreiten
      const k = (this.callT % CALL_LEN) / CALL_LEN;
      for (let i = 0; i < 3; i++) {
        const q = k * 1.4 - i * 0.22;
        if (q <= 0 || q >= 1) continue;
        G.lineStyle(3 * CS * (1 - q * 0.5), BLUE, 0.75 * (1 - q));
        G.strokeEllipse(h.x, h.y + 30 * CS, (30 + 120 * q) * CS, (14 + 56 * q) * CS);
      }
    }
    if (!phase1 && (this.anim === 'call' || (this.anim === 'rear' && this.calling))) {
      const k = this.anim === 'rear' ? (this.s.time_ * 1.2) % 1 : this.frame / 24, dir = this.mirror ? 1 : -1;
      for (let i = 0; i < 3; i++) {
        const q = k * 1.4 - i * 0.22;
        if (q <= 0 || q >= 1) continue;
        const r = (14 + 60 * q) * CS, a0 = dir > 0 ? 0 : Math.PI;
        G.lineStyle(3.2 * CS * (1 - q * 0.5), BLUE, 0.85 * (1 - q));
        G.beginPath(); G.arc(h.x + dir * 8 * CS, h.y, r, a0 - 0.6, a0 + 0.6); G.strokePath();
      }
    }
    if (this.recording) {
      const a = h, b = s.antenna();
      b.y -= s.elev(s.girl.x, s.girl.y);
      const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 20, n = Math.max(5, Math.floor(dist(a, b) / 8)), ph = (s.time_ * 1.6) % 1;
      for (let i = 0; i < n; i++) {
        const tt = (i + ph) / n, x = (1 - tt) ** 2 * a.x + 2 * (1 - tt) * tt * mx + tt * tt * b.x, y = (1 - tt) ** 2 * a.y + 2 * (1 - tt) * tt * my + tt * tt * b.y;
        G.fillStyle(BLUE, 0.85 * Math.sin(Math.PI * tt) ** 0.5).fillCircle(x, y, 1.8 - 0.7 * tt);
      }
    }
    if (this.alert > 0 && this.p3 === 'wait') s.drawAlertRing(this.x, this.groundY() - 100 * CS, this.alert, this.x);
    const near = phase1 ? dist(s.girl, this.echoAt) < REC_R * 2.2 : dist(s.girl, this) < REC_R * 2.2;
    // Phase 1: der Ring bleibt stehen, sobald man das Brummen einmal gehört hat (Andre: nicht zwischendurch verschwinden)
    const stay = phase1 && this.mode === 'find' && this.told.echo;
    const show = stay || this.recording || (this.doneT !== null && this.doneT < 2.2) || ((this.p3 === 'hum' || this.p3 === 'roar') && this.calling && near);
    if (!show) return;
    const al = this.doneT !== null && !this.recording ? Math.min(1, (2.2 - this.doneT) / 0.6) : this.recording ? 1 : this.calling ? 0.55 + 0.45 * Math.sin(s.time_ * 5) : 0.6;
    const c = phase1 ? { x: h.x, y: h.y - 34 * CS } : { x: this.x, y: this.groundY() - (this.asleep ? 128 : 200) * CS }, R = 15 * CS, W = 5.5 * CS, gap = 0.16;
    G.fillStyle(CREAM, 0.92 * al).fillCircle(c.x, c.y, R + W * 0.9);
    for (let i = 0; i < PARTS; i++) {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / PARTS + gap / 2, a1 = a0 + 2 * Math.PI / PARTS - gap;
      G.lineStyle(W, INK, 0.16 * al); G.beginPath(); G.arc(c.x, c.y, R, a0, a1); G.strokePath();
      const f = i < this.parts ? 1 : i === this.parts ? Math.min(1, this.recT / REC_T) : 0;
      if (f > 0) { G.lineStyle(W, BLUE, al); G.beginPath(); G.arc(c.x, c.y, R, a0, a0 + (a1 - a0) * f); G.strokePath(); }
    }
  }

  draw() {
    const s = this.s, N = s.nightFx;
    const lit = N ? 1 - 0.6 * (N.soft || 0) : 1;   // in der kurzen Szene mit Kamera sieht man die Bären besser
    const tint = (o) => (N ? N.tintOf(N.darkAt(o) * lit) : 0xFFFFFF);
    const key = `bear-${this.anim}`;
    s.show(this.img, key, Math.floor(this.frame) % s.S[key].N, this.mirror);
    s.at(this.img, this.x + (this.jx || 0), this.groundY()).setDepth(s.depthOf(this));
    // brüllend soll man sie sehen, auch außerhalb von Ivys Lichtkreis (sonst nur eine schwarze Silhouette)
    this.img.setTint(N && this.p3 === 'roar' && !this.asleep ? N.tintOf(N.darkAt(this) * 0.35) : tint(this));
    const c = this.cub, ck = `bear-${c.anim}`;
    s.show(c.img, ck, Math.floor(c.frame) % s.S[ck].N, c.mirror);
    const lifted = s.phase === 'descend' || s.phase === 'rise' || s.phase === 'done';
    s.at(c.img, c.x, c.y - s.elev(c.x, c.y) + (lifted && s.inLift(c, 1.05) ? s.liftH : 0)).setDepth(s.depthOf(c));
    c.img.setTint(tint(c));
    if (this.mode === 'arrive') c.img.setAlpha(Math.min(1, (this.arriveT || 0) / 0.9));   // taucht aus dem Schneetreiben auf
    const H = this.hearth;
    s.show(H.img, this.torch ? 'prop-hearthlit' : 'prop-hearth', this.torch ? Math.floor(s.time_ * 12) % 12 : 0, false);
    s.at(H.img, H.x, H.y - s.elev(H.x, H.y)).setDepth(s.depthOf(H));
    H.img.setTint(this.torch ? 0xFFFFFF : tint(H));
    this.drawTorch();
    this.bats.draw();
    const k = this.cat;
    if (k.img.visible) {
      const kk = `smilodon-${k.anim}`;
      s.show(k.img, kk, Math.floor(k.frame) % s.S[kk].N, k.mirror);
      s.at(k.img, k.x, k.y - s.elev(k.x, k.y)).setDepth(s.depthOf(k));
      k.img.setTint(tint(k));
      k.img.setAlpha(this.mode === 'arrive' ? Math.min(1, k.t / 0.9) : 1);
      // im Dunkeln sieht man von der lauernden Katze nur die leuchtenden Augen
      const dk = N ? N.darkAt(k) : 0;
      // Lage des Auges je Bild aus art.json eyeM (Andre: saßen sonst beim Schleichen auf der Nase); ohne Marke die alte Stelle
      const m = s.S[kk], fi = Math.floor(k.frame) % m.N, e = m.eyeM ? m.eyeM[fi] : null, u = k.img.scaleX * s.RES * (k.img.resK || 1);
      const ex = e ? k.img.x - (k.img.flipOff || 0) + (k.mirror ? -e[0] : e[0]) * u : k.x + (k.mirror ? -1 : 1) * CAT_EYE[0] * this.CS;
      const ey = e ? k.img.y + e[1] * u : k.y - s.elev(k.x, k.y) + CAT_EYE[1] * this.CS;
      if (dk > 0.3 && (k.mode !== 'stalk' || this.phase === 'sleep')) this.catEyes = { x: ex, y: ey, dir: k.mirror ? 1 : -1, a: Math.min(1, (dk - 0.3) / 0.4) };
      else this.catEyes = null;
    } else this.catEyes = null;
    this.drawFx();
  }
}
