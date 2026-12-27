// Die begehbare Zuflucht im Berg (plan.md 7.0): Abschnitte (Höhle, Werkstatt, Felsvorsprung, Beobachtungshöhle, Tal)
// aus maps/refuge.cjs, verbunden durch Türen. Läuft Ivy in eine Tür, wird abgeblendet und der nächste Abschnitt geladen.
// Die geretteten Tiere (src/collection.js) leben in den Gehegen ihrer Art. Am Holo-Globus (Höhle) und am Abflug (Landekreis auf dem Felsvorsprung) öffnet
// die Zuflucht-Tafel; „Aufbrechen“ startet die nächste Expedition.
//
// Tiefe (Zeichenreihenfolge): Hintergrund < Gehege (mit den Tieren; Ebene 0, Trennwand, Ebene 2) < Glaswände < Innenraum
// (nach Fußpunkt, Ivy dazwischen nach ihrer Lage zu den Grundflächen der Möbel) < vorne (Schnittkanten, Reling).
import { bakeTex, bakedImage } from '../bake.js';
import { nextPet } from '../ui/logoPet.js';
import Phaser from 'phaser';
import { viewZoom } from '../view.js';
import { radio, clearRadio, radioLook } from '../ui/radio.js';
import { lookOf as lookOfR, R_LOOKS } from '../looks.js';
import { setAction, removeAction } from '../ui/actionHint.js';
import { Skills } from '../ui/skills.js';
import { t } from '../text.js';
import { nurseryLevel, arrivals, byId, coll, ensureVariants, FIELD, study, beginStay, markFed, shownOf, penLevel, NEEDS, needOpen, fulfillNeed, shouldAskName, markAsked, nameAnimal, randomName, NAME_MAX, takeCareer, careerPending, stageOf, isRetired, rById, isEndling, readyEggs, firstHatch, hatchEgg, gainWissen, pendingNews, markNews, friendLevel, friendHearts, friendProgress, FRIEND_GREET, FRIEND_FOLLOW, FRIEND_ARK } from '../collection.js';
import { openNews } from '../ui/news.js';
import { ICONS } from '../ui/icons.js';
import { openRefuge, openArrivals, openSpecies } from '../ui/refugePanel.js';
import { openCareer } from '../ui/careerPanel.js';
import { openBiomes } from '../ui/biomePanel.js';
import { tellOnce } from '../told.js';
import { WissenHud } from '../ui/wissen.js';
import { preloadSounds, loadBigSounds, step, stepAt, Loop, callAt, ANIMAL_SOUND, CALL_DETUNE, sfx, voiceFx } from '../sound.js';
import { openWorkshop } from '../ui/qPanel.js';
import { stickDir } from '../ui/touch.js';
import { preloadFilm, setupFilm } from '../film.js';
import { trackTextures, sheetRes, sliceSheet, fitRes, HEAVY } from '../texMem.js';
import { Aquarium, tankShown } from '../aquarium.js';
import { openBook } from '../ui/book.js';
import { AukHall, hallCall } from '../aukHall.js';
import { NurseryRoom } from '../nurseryRoom.js';
import { exp } from '../expedition.js';
import { nurseryOpen, unlockNursery, nurseryReturn, NURSERY_PRICE, isEgg } from '../nursery.js';
import { confirmBox } from '../ui/confirm.js';

// Rennen (Shift oder Knopf, plan.md 5.4): in der Zuflucht ohne Dauer und Ladezeit, es hält, bis Ivy stehen bleibt
const RUN_K = 1.75, RUN_CADENCE = 2.5;
const FPS = 25, SPEED = 72, CADENCE = 1.9, CS = 0.8, WORKER_SPEED = 42, NAME_Y = 94;   // NAME_Y: Name über dem Kopf
const CALL_R = 230, CALL_N = 5;   // Füttern: wer so nah ist, kommt zu Hilde (Weltpunkte, y doppelt), höchstens so viele
const PERCH_PRE = { teratorn: ['fly', 'sleep'] };   // Sitzplätze: Flug und Schlafen gleich laden (klein)
const HEAVY_RES = 0.8;   // große Eiszeit-Tiere in der Zuflucht am Tablet (texMem.js)
const D = { clouds: -1.1e6, bg: -1e6, pen0: -5e5, penMid: -5e5 + 1.5e4, pen2: -5e5 + 2e4, glass: -3e5, front: 5e5 };
const SLIDE = [15, 30, 45, 60, 75];
const PAD = 0.14;                       // Abstand zu Möbeln (Kacheln)
// Tempo (Weltpixel/s) und besondere Ruhe-Animation je Art
const FRIEND_BAR_R = 180;   // so nah muss Ivy sein, damit der Freundschafts-Balken erscheint (Abstand mit doppeltem y)
const SPX = {
  dodo: { v: 22, extra: 'eat' }, tortoise: { v: 9, extra: 'eat' }, skink: { v: 12, extra: 'doze' }, rail: { v: 26 },
  lemur: { v: 22, extra: 'sun' }, hippo: { v: 15, extra: 'graze', swim: true }, parrot: { fly: true }, flyingfox: { roost: true },
  elephantbird: { v: 20, extra: 'eat' },   // Endling (plan.md 4.8), eigene Wiese im Tal
  ebchick: { v: 24, extra: 'eat' },        // seine Küken (ab dem 2. Fang)
  bearcub: { v: 20, extra: 'sleep' },      // Junges der Höhlenbärin, Bärenhöhle vorn links in der Alk-Halle (plan.md 6d.7)
  mammoth: { v: 14, extra: 'graze' },      // Eiszeit, im Schneegehege hinter der bereiften Tür (plan.md 6d.7b)
  rhino: { v: 16, extra: 'graze' },        // Wollnashorn, auch im Schneegehege
  deer: { v: 18, extra: 'graze' },         // Riesenhirsch, auch im Schneegehege
  smilodon: { v: 22, extra: 'doze', perch: true },   // Säbelzahnkatze, Raubtiergehege: springt auf den Fels
  teratorn: { v: 16, extra: 'eat', perch: true, flier: true },   // Teratorn, Raubtiergehege: läuft am Boden, fliegt auf Äste und Stangen
  auk: { v: 18, extra: 'call' },           // Riesenalk, in der Alk-Halle (src/aukHall.js)
  duck: { v: 16, extra: 'call' },          // Labradorente, auch in der Alk-Halle
  pika: { v: 20, extra: 'eat' },           // Riesenpfeifhase, ebenerdig rechts in der Alk-Halle (Geröll, Baue, Heuhaufen)
  // Riesenkänguru, Outback: hüpft in Sätzen (hop: Sätze/s, Weite, Luftphase wie stil-tests/kangaroo.cjs AIR), bewegt sich nur in der Luft;
  // im Gehege trinkt es statt Zweige herunterzuziehen (Andre 18. Dezember 2026)
  kangaroo: { v: 22, extra: 'drink', hop: { rate: 1.3, len: 44, air: [0.2, 0.9] } },
  quinkana: { v: 16, extra: 'bask', swim: true, calm: true },   // Landkrokodil, Billabong im Outback: treibt im Becken, sonnt sich an Land
  megalania: { v: 16, extra: 'pant', calm: true },   // Riesenwaran, Felsplateau ④ im Outback: sonnt sich hechelnd, lauert an der Kante
  meiolania: { v: 10, extra: 'eat', calm: true },    // Hornschildkröte, Termitenwiese ② im Outback: frisst, trinkt an der Tränke
  echidna: { v: 14, extra: 'lick' },                 // Ameisenigel, auch Termitenwiese ②: schleckt Termiten, schläft
  parakeet: { v: 16, extra: 'eat', perch: true, flier: true },   // Paradiessittich, im Kängurugehege ①: trippelt, pickt Körner, fliegt auf Termitenhügel und Fels (pen.perches)
  thunderbird: { v: 20, extra: 'peck' },              // Donnervogel, im Kängurugehege ①: stakst, hackt im Boden, trinkt am Wasserloch
  thylacine: { v: 20, extra: 'sniff' },              // Beutelwolf, Farnschlucht ⑤ im Outback: schnuppert, liegt im Farn, trinkt am Becken
  // calm: große Echsen hüpfen nicht vor Freude, wenn Hilde kommt (Andre, 19. Dezember 2026: der Waran wippte nur auf und ab)
};
const ANIMS = { dodo: ['eat', 'joy'], tortoise: ['eat', 'hide', 'joy'], skink: ['doze', 'joy'], lemur: ['sun', 'joy'], hippo: ['graze', 'float', 'swim', 'dive', 'joy'],
  parrot: ['idleGround', 'chatter', 'call', 'fly', 'flyBack', 'joy'], flyingfox: ['sleep'], rail: ['run', 'runBack', 'pant', 'joy'],
  elephantbird: ['eat', 'sniff', 'joy', 'sit'], ebchick: ['eat', 'joy'], bearcub: ['sleep', 'joy'], mammoth: ['graze', 'trumpet', 'joy'], rhino: ['graze', 'scrape', 'snort', 'joy'], deer: ['graze', 'bellow', 'joy'], smilodon: ['doze', 'lurk', 'pounce', 'joy'], teratorn: ['eat', 'call', 'spreadUp', 'alarm', 'joy'], auk: ['call', 'gulp', 'shake', 'joy', 'swim', 'dive'], duck: ['call', 'joy', 'swim', 'under'], pika: ['eat', 'joy', 'carry', 'call'], kangaroo: ['drink', 'sleep', 'joy'], quinkana: ['bask', 'float', 'swim', 'eat', 'sleep', 'joy'],
  megalania: ['pant', 'lurk', 'eat', 'sleep', 'joy'],
  meiolania: ['eat', 'drink', 'stare', 'sleep', 'joy'],
  thylacine: ['sniff', 'lie', 'drink', 'eat', 'sleep', 'joy'],
  echidna: ['lick', 'sleep', 'joy'],
  parakeet: ['eat', 'drink', 'call', 'fly', 'sleep', 'joy'],
  thunderbird: ['peck', 'drink', 'search', 'call', 'stomp', 'sleep', 'joy'],
};   // joy, hide, run …: Freude und Spielen

const toW = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 });
const toT = (x, y) => ({ tx: (x / 32 + y / 16) / 2, ty: (y / 16 - x / 32) / 2 });
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const inPoly = (pl, x, y) => {
  let c = false;
  for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) {
    const [xi, yi] = pl[i], [xj, yj] = pl[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const inEll = (h, x, y) => !!h && Math.hypot((x - h.e[0]) / h.e[2], (y - h.e[1]) / h.e[3]) < 1;
// flacher Bach (Billabong): Mittellinie [[x, y, halbe Breite], …], drin ist, wer näher als die (eingeblendete) Breite an ihr ist
const inWade = (W, x, y) => { const L = W && W.wade; if (!L) return false;
  for (let i = 0; i + 1 < L.length; i++) { const [ax, ay, aw] = L[i], [bx, by, bw] = L[i + 1], dx = bx - ax, dy = by - ay;
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(x - ax - dx * k, y - ay - dy * k) < aw + (bw - aw) * k) return true; }
  return false; };
const inRect = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
const rand = (a, b) => a + Math.random() * (b - a);
const owned = (sp) => coll.animals.some((a) => a.sp === sp);
// geschlüpft: Eier zählen nicht (Hilde füttert kein Ei, Andre 9. Dezember 2026)
const hatchedOwned = (sp) => coll.animals.some((a) => a.sp === sp && !a.egg);
// Eingestellte Forscher (plan.md 7.0): jeder lebt in dem Abschnitt mit Gehegen, in dem die meisten Tiere seines Fachgebiets
// sind (sonst abwechselnd); Prof. Noah steht am Kommandopult. Aussehen nach der id (eins von sechs, stil-tests/worker.cjs).
function researchersIn(art, secId) {
  const secs = Object.entries(art.refuge).filter(([, s]) => s.study && s.study.length).map(([id, s]) => ({ id, sps: new Set(s.study.map((q) => q.sp)) }));
  if (!secs.length) return [];
  const anyOwned = secs.filter((q) => [...q.sps].some(owned));
  return coll.team.filter((r) => r.id !== 'ez').filter((r, i) => {
    const score = (q) => coll.animals.filter((a) => q.sps.has(a.sp) && FIELD[a.sp] === r.field).length;
    const best = Math.max(...secs.map(score));
    const pool = best > 0 ? secs.filter((q) => score(q) === best) : anyOwned.length ? anyOwned : secs;
    return pool[i % pool.length].id === secId;
  });
}
const lookOf = (art, r) => (isRetired(r) ? `${lookOfR(r)}R` : lookOfR(r));   // src/looks.js: dasselbe Aussehen wie das Porträt; Ruhestand: Mantel und Hut
// Kittelfarbe je Stufe der Laufbahn (plan.md 3b.12b, Entwurf A4): eigene Ebene wcoat-<Bewegung>, eingefärbt
const COAT_TINT = [0, 0xE6E8E6, 0xAFC0CC, 0x3B4F63];
// Schlüpf-Event (plan.md 7.0): beim allerersten Ei holt ein Forscher Ivy vom Landeplatz zum Nest. lead: er ist unterwegs
// und wartet in jedem Abschnitt (Felsvorsprung, Tal) auf sie, bis sie am Nest ist
const HATCH = { lead: false };
// Neuigkeit aus der Aufzuchtstation nach der Rückkehr (plan.md 7.0c): Hilde sagt einen Satz, sobald Ivy in ihre Nähe kommt;
// war sie nach NEWS_WAIT ms nicht bei ihr, kommt der Satz als kleiner Zettel. Beim Betreten der Station erledigt.
const NEWS = { text: null, at: 0 };
const NEWS_WAIT = 90000;
const team = () => coll.team.filter((r) => r.id !== 'ez');
const guideR = () => team()[1] || team()[0] || null;   // nicht der, der die Tiere abholt (wenn es zwei gibt)
const rName = (r) => (r ? `Dr. ${r.name.split(' ').slice(-1)[0]}` : t('keeperName'));

export class RefugeScene extends Phaser.Scene {
  constructor(key = 'refuge') { super(key); }   // die Arche (src/scenes/ArkScene.js) baut auf dieser Szene auf
  // Abschnitte aus art.json (die Arche: art.ark)
  secs() { return this.registry.get('art').refuge; }
  // Aussehen der Leute in diesem Abschnitt (ihre Bögen werden geladen)
  looksHere(art, sec) {
    const out = [...(sec.workers || []).map((w) => w.look), ...researchersIn(art, this.secId).map((r) => lookOf(art, r)), ...(sec.study && sec.study.length ? ['keeper'] : [])];
    // Schlüpfen: alle Forscher am Nest, der Bote auf dem Felsvorsprung
    if (this.hatchHere()) out.push(...team().map((r) => lookOf(art, r)));
    if (this.hatchHere() || HATCH.lead || (this.secId === 'ledge' && this.arrive && firstHatch() && this.eggsReady().length)) out.push(guideR() ? lookOf(art, guideR()) : 'keeper');
    return [...new Set(out)];
  }

  // data.section: welcher Abschnitt; data.from: aus welchem Abschnitt man kommt (dann an dessen Tür);
  // data.arrive: gerade mit der Arche angekommen (Ivy steht auf der Ablegestelle)
  init(data) {
    this.secId = (data && data.section) || 'ledge';
    this.from = (data && data.from) || null;
    this.arrive = !!(data && data.arrive);
    this.phase = 'load';
    this.grid = null;                     // Phaser nutzt die Szene beim Abschnittswechsel weiter: Wegraster neu
    this.letterMark = null;
    this.panelOpen = false;
    this.guideW = null; this.nest = null; this.hatchCall = false; this.noahSaid = false;
    this.wanted = new Set();              // nachgeladene Bögen (wantSheet)
  }

  // Tiere dieses Abschnitts: je Gehege die geretteten Tiere seiner Arten (mit Variante, wenn es ihre Bilder gibt)
  animalsHere() {
    const art = this.registry.get('art'), sec = this.secNow(), out = [];
    // je Art nur die besten, so viele, wie das Gehege fasst (Ausbau bei Q, shownOf in collection.js)
    for (const pen of sec.pens) for (const sp of pen.sp) {
      shownOf(sp).forEach((a) => {
        const v = a.variant && art.variants[sp] && art.variants[sp][a.variant];
        out.push({ id: a.id, name: a.name, lv: friendLevel(a), raised: !!a.raised, sp, pen, vk: v ? sp + a.variant : sp, size: v ? v.size || 1 : 1 });
      });
    }
    return out;
  }

  preload() {
    trackTextures(this);                   // Bilder beim Verlassen freigeben (src/texMem.js)
    const art = this.registry.get('art'), RES = this.registry.get('RES');
    ensureVariants(art.variants);
    preloadSounds(this);
    const sec = this.secs()[this.secId];
    const sheets = new Set(['idle', 'idleBack', 'walk', 'walkBack', 'run', 'runBack', 'reach', 'record'].map((k) => `${this.gk}-${k}`));
    const looks = this.looksHere(art, sec);
    for (const lk of looks) for (const k of Object.keys(art.sheets)) if (k.startsWith(`w${lk}-`)) sheets.add(k);
    if (looks.some((lk) => R_LOOKS.includes(lk))) for (const k of Object.keys(art.sheets)) if (k.startsWith('wcoat-')) sheets.add(k);   // Kittel der Stufen
    if (this.eggsHere().length) { sheets.add('elephantbird-eggRoll'); for (const k of ['idle', 'idleBack', 'walk', 'walkBack', 'eat', 'joy']) sheets.add(`ebchick-${k}`); }
    // große Eiszeit-Tiere: nur Stehen, Laufen und ihre Gehege-Bewegung gleich; Freude, Spiel und Rufe erst, wenn ein Tier sie
    // braucht (wantSheet). Alle Varianten mit allen Bögen waren über 600 MB, das Schneegehege ruckelte am Tablet
    for (const a of this.animalsHere()) for (const k of ['idle', 'idleBack', 'walk', 'walkBack', ...(HEAVY.has(a.sp) ? [SPX[a.sp].extra, ...(PERCH_PRE[a.sp] || [])] : ANIMS[a.sp] || [])]) sheets.add(`${a.vk}-${k}`);
    // Ankunft auf dem Felsvorsprung: die neu geretteten Tiere (freuen sich, rennen los, plan.md 8d.1)
    if (this.arriveScene()) for (const a of this.arrivers()) for (const k of ['idle', 'idleBack', 'walk', 'walkBack', 'idleGround', 'fly', 'flyBack', 'joy']) sheets.add(`${a.vk}-${k}`);
    if (sec.nursery) for (const k of NurseryRoom.sheets()) sheets.add(k);   // Aufzuchtstation: die Jungen, die gerade dort sind
    for (const k of sheets) if (art.sheets[k] && !this.textures.exists(k)) this.load.svg(k, `art/${k}.svg`, { scale: sheetRes(k, RES, HEAVY_RES) });
    for (const L of sec.layers) for (const c of this.chunksOf(sec, L)) if (!this.textures.exists(c.key)) this.load.svg(c.key, `art/${c.key}.svg`, { scale: Math.min(RES, 2) });
    for (const s of sec.sprites) if (this.showSprite(s) && !this.textures.exists(s.key)) this.load.svg(s.key, `art/${s.key}.svg`, { scale: RES });
    if (sec.film) preloadFilm(this, art, RES);   // Film zur Bedrohung auf dem Riesenbildschirm (plan.md 8d.4)
    // Aquarium: Bilder der Fische im Becken
    if (sec.tank) for (const id of new Set(tankShown(coll.fish.tank).map((f) => f.id))) if (!this.textures.exists(`fish-${id}`)) this.load.svg(`fish-${id}`, `art/fish-${id}.svg`, { scale: RES });
    const bar = document.getElementById('loading');
    if (bar) {
      if (bar.classList.contains('gone')) nextPet();          // jeder neue Ladebildschirm: ein anderes Tier auf dem Logo
      bar.classList.remove('gone');
      const fill = bar.querySelector('.fill');
      const set = (v) => { fill.style.width = `${Math.round(10 + 90 * v)}%`; };
      set(0);
      this.load.on('progress', set);
      this.load.once('complete', () => { this.load.off('progress', set); set(1); bar.classList.add('gone'); });
      if (!this.load.list.size) bar.classList.add('gone');
    }
  }
  // Bildkacheln einer Ebene, die man sehen kann: in der Zuflucht nur die, die den Kamerabereich (sec.bounds, etwas Rand,
  // falls der Bildschirm breiter ist) berühren. Die Abflug-Plattform hat 28 Kacheln, sichtbar sind 4; alle zusammen waren
  // fast 190 MB und froren das Tablet ein (9. Dezember 2026). Die Arche bewegt ihre Wolken, dort bleiben alle.
  chunksOf(sec, L) {
    const b = sec.bounds;
    if (this.scene.key !== 'refuge' || !b) return L.chunks;
    const W = window.innerWidth, H = window.innerHeight;
    const ext = Math.max(W, H) / Math.min(viewZoom(), Math.min(H / 400, W / 360));   // auch nach dem Drehen
    const m = Math.max(0, (ext - Math.min(b.w, b.h)) / 2) + 32;
    return L.chunks.filter((c) => c.x < b.x + b.w + m && c.x + c.w > b.x - m && c.y < b.y + b.h + m && c.y + c.h > b.y - m);
  }
  // Abschnittsdaten mit den Gehegen in ihrer Ausbaustufe (polys: Umriss je Stufe)
  secNow() {
    const sec = this.secs()[this.secId];
    return { ...sec, pens: sec.pens.map((q) => (q.polys ? { ...q, poly: q.polys[Math.min(penLevel(q.id), q.polys.length - 1)] } : q)) };
  }
  // Holo-Tafeln: gerettete Art zeigt das Tier, sonst den Umriss mit „?“. Gehege: Pflanzen, die beim Ausbau weichen
  // (cond.below: nur unter dieser Stufe), Einrichtung, die dazukommt (cond.min: ab dieser Stufe)
  // Wintersachen (Eiszeit): in der Zuflucht nie, an Bord im Eis-Durchlauf (src/scenes/ArkScene.js)
  winterHere() { return false; }
  get gk() { return this.winterHere() ? 'girlw' : 'girl'; }   // Bildbögen von Ivy
  lk(look) { return this.winterHere() && /^r[A-F]$/.test(look) ? `${look}W` : look; }   // Forscher im Anorak (Bögen w<look>W-…)
  showSprite(s) {
    const c = s.cond;
    if (!c) return true;
    if (c.winter !== undefined) return c.winter === this.winterHere();
    if (c.nl !== undefined) return nurseryLevel() >= c.nl;     // Aufzuchtstation: Plätze und Auslauf mit dem Ausbau
    if (c.nlb !== undefined) return nurseryLevel() < c.nlb;
    if (c.pen) return c.below !== undefined ? penLevel(c.pen) < c.below : penLevel(c.pen) >= c.min;
    return c.owned === owned(c.sp);
  }

  create() {
    radioLook.winter = this.winterHere();                // Zuflucht: Noah ohne Wintersachen, an Bord im Eis mit
    this.art = this.registry.get('art');
    this.RES = this.registry.get('RES');
    this.S = this.art.sheets;
    const R = this.RES;
    for (const [name, m] of Object.entries(this.S)) {
      if (!this.textures.exists(name)) continue;
      sliceSheet(this.textures.get(name), m, R);   // m.C: Spalten (große Tiere weniger, sonst zu breit für die Grafikkarte)
    }
    const sec = this.sec = this.secNow();
    this.cameras.main.setBackgroundColor(sec.sky || '#24221F');

    // Ebenen und Bilder
    this.layerImgs = {};   // Bilder je Ebene (die Arche bewegt ihre Wolkendecke)
    for (const L of sec.layers) for (const c of this.chunksOf(sec, L)) (this.layerImgs[L.name] = this.layerImgs[L.name] || []).push(this.add.image(c.x, c.y, c.key).setOrigin(0, 0).setScale(1 / Math.min(R, 2)).setDepth(D[L.name] ?? D.bg));
    this.room = [];
    this.penFoot = [];
    this.roostDepth = D.pen0;
    this.filmDepth = null;
    for (const s of sec.sprites) {
      if (!this.showSprite(s)) continue;
      const d = s.kind === 'ground' ? D.bg + 1 : s.kind === 'pen' ? (s.layer === 2 ? D.pen2 : D.pen0) + s.depth : s.depth;   // ground: flach, kommt mit dem Ausbau
      const img = this.add.image(s.x, s.y, s.key).setOrigin(0, 0).setScale(1 / R).setDepth(d);
      if (s.tag === 'sway') (this.sway = this.sway || []).push({ img, s });   // Aquarium: Pflanzen schwingen (src/aquarium.js)
      if (s.kind === 'room') this.room.push(s);
      else if (s.foot) this.penFoot.push(this.footOf(s));
      if (s.tag === 'roost') this.roostDepth = d + 1;
      if (s.tag === 'film') this.filmDepth = d + 0.5;   // Film über dem Bildschirmrahmen, unter Pult und Prof. Noah
    }
    this.film = sec.film ? setupFilm(this, sec.film, this.filmDepth ?? 0) : null;
    this.blockers = this.room.filter((s) => s.foot).map((s) => this.footOf(s));
    this.setupGates();
    this.markLetters();
    // Schilder über offenen Durchgängen ohne Tür, Namen über den Leuten, die man ansprechen kann
    for (const d of sec.doors) if (d.label) { const w = toW(...d.label.at); this.sign(w.x, w.y - d.label.z, `${t('room_' + d.to)} ▸`); }
    // Leute zum Ansprechen (Q): Beschriftung mit Taste, nicht nur Name
    for (const n of sec.names || []) { const w = toW(...n.at); this.sign(w.x, w.y - n.z - 96, t(n.key), 'act'); }
    // alles, womit man etwas tun kann, ist beschriftet (Andre): Holo-Globus (planen), Abflug (Landekreis), Pinnwand.
    // Ausnahme Holo-Tafeln: davon stehen zu viele in einem Raum, die Schilder würden alles zudecken
    for (const s of this.room) if (s.tag === 'plan') this.sign(s.x + s.w / 2, s.y - 8, t('lblPlan'), 'act');
    for (const sp of sec.spots || []) if (sp.sign) { const w = toW(...sp.sign.at); sp.signObj = this.sign(w.x, w.y - sp.sign.z, t(sp.sign.key), 'act'); }
    this.chillFx = null;   // Kältemaschine der Alk-Halle (updateChiller)
    this.snowFx = null; this.snowFall = null;   // Schneekanonen und Schneefall (updateSnowGuns), je Abschnitt neu
    this.aquarium = sec.tank ? new Aquarium(this, sec.tank, coll.fish.tank, D.pen0, this.sway || []) : null;
    this.sway = null;
    for (const sp of sec.spots || []) if (sp.board) { const [at, u0, u1, , z1] = sp.board, w = toW(at, (u0 + u1) / 2); this.sign(w.x, w.y - z1 - 44, t('actPin'), 'act'); }

    // Ivy: an der Tür, durch die sie kommt; nach der Reise auf der Ablegestelle; sonst am Startpunkt
    const door = this.from && sec.doors.find((d) => d.to === this.from);
    const st = door ? door.spawn : this.arrive && sec.pad ? sec.pad : sec.start;
    const p = toW(...st);
    this.girl = { x: p.x, y: p.y, back: !!door && false, mirror: false, anim: 'idle', frame: 0, walkAcc: 0,
      img: this.add.image(p.x, p.y, `${this.gk}-idle`, 0).setScale(CS / R) };
    if (door) {
      const c = toW((door.zone[0] + door.zone[2]) / 2, (door.zone[1] + door.zone[3]) / 2);
      // away: mit dem Rücken zur Tür, Blick nach hinten (Arche-Deck: aus der Luke Richtung Reling, nicht gleich wieder hinunter)
      if (door.away) {
        const g = this.girl;
        g.back = p.y < c.y; g.mirror = g.back ? p.x < c.x : p.x > c.x;
        if (g.back) { g.anim = 'idleBack'; g.img.setTexture(`${this.gk}-idleBack`, 0); }
      }
      else this.girl.mirror = c.x > p.x;
    }
    this.armed = false;                 // Türen erst, wenn sie einmal aus allen Türflächen heraus ist
    this.leaving = false;

    this.setupAnimals();
    this.setupEggs();
    this.setupWorkers();
    this.nursery = sec.nursery ? new NurseryRoom(this) : null;   // Aufzuchtstation (plan.md 7.0c, src/nurseryRoom.js)
    this.setupResearchers();
    this.setupKeeper();
    this.setupHatch();
    this.setupHud();

    // Kamera folgt einem Punkt etwas über Ivy
    const cam = this.cameras.main;
    this.camPt = this.add.zone(p.x, p.y - 40, 1, 1);
    const fit = () => {
      cam.setZoom(viewZoom());
      const b = sec.bounds;
      cam.setBounds(b.x, b.y, b.w, b.h);
    };
    fit();
    cam.startFollow(this.camPt, true, 0.12, 0.12);
    cam.centerOn(p.x, p.y - 40);
    this.scale.on('resize', fit);
    cam.fadeIn(250, 0, 0, 0);

    // Steuerung wie auf den Lichtungen
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE,SHIFT');
    this.running = false; this.runOn = false;   // runOn: Schalter (Touch-Knopf); Shift rennt nur, solange man es hält (wie in der Wildnis)
    this.skills = new Skills(['run'], () => { if (!this.panelOpen) this.runOn = !this.runOn; });
    this.target = null; this.route = [];
    this.actionQueued = false;
    this.input.on('pointerdown', (q) => this.pointTo(q));
    this.input.on('pointermove', (q) => { if (q.isDown) this.pointTo(q); });
    this.panelOpen = false;

    // Töne: Schritte je nach Boden (Gänge im Berg hallen, Felsvorsprung Stein, Habitat außen Holzdeck); draußen Vögel (src/sound.js)
    const snd = this.soundsHere();
    this.ground = snd.ground;
    this.amb = snd.amb ? new Loop(snd.amb) : null;
    this.arkHum = snd.hum ? new Loop('amb_ark') : null;
    loadBigSounds(this, () => {
      if (this.amb) this.amb.to(snd.ambVol, 1.2);
      if (this.arkHum) { this.arkHum.to(snd.hum, 0.2); if (snd.humFade) this.time.delayedCall(1500, () => this.arkHum.to(0, 5)); }
    });
    this.events.once('shutdown', () => {
      if (this.amb) this.amb.stop();
      if (this.arkHum) this.arkHum.stop();
      this.scale.off('resize', fit);
      removeAction();
      this.skills.destroy();
      this.hud.destroy();
      // Bilder dieses Abschnitts wieder freigeben (Tablet-Speicher); Figuren-Bögen bleiben
      for (const L of sec.layers) for (const c of L.chunks) if (this.textures.exists(c.key)) this.textures.remove(c.key);
      for (const s of sec.sprites) if (this.textures.exists(s.key)) this.textures.remove(s.key);
    });
    window.__state = this;
    this.phase = 'play';
    this.intro();
  }
  // Wissen: Anzeige oben rechts; zurück von einer Expedition: jeder Forscher bringt mit, was er in der Abwesenheit studiert
  // hat, ein Zettel je Forscher fliegt nacheinander in die Anzeige
  setupHud() {
    const reports = this.arrive ? beginStay() : [];
    // Aufzuchtstation (plan.md 7.0c): bei der Rückkehr bekommt ein Tier Nachwuchs, wenn ein Platz frei ist
    if (this.arrive) {
      // Junge von den Lichtungen (src/young.js): das aus dem Beutel zuerst, dann das hinter der Mutter
      const wild = [exp.pouch && { ...exp.pouch, imprint: true }, exp.trail && { ...exp.trail }].filter(Boolean);
      exp.pouch = null; exp.trail = null;
      const { young, ready, remind, free } = nurseryReturn(wild);
      const egg = ready.find((y) => y.stage === 0 && isEgg(y)), born = ready.find((y) => y.stage === 0 && !isEgg(y)), grew = ready.find((y) => y.stage > 0);
      const sp = young && t(`name_${young.sp}`);
      NEWS.text = young && young.wild ? t('newsWild') : free ? t('newsFree') : egg ? t('newsHatch') : born ? t('newsAwake') : grew ? t('newsGrew', grew.name || t(`name_${grew.sp}`))
        : young ? t(isEgg(young) ? 'newsEgg' : 'newsYoung', sp) : remind ? t('newsWaiting') : null;
      NEWS.at = Date.now();
    }
    if (this.nursery) NEWS.text = null;
    const sum = reports.reduce((s, x) => s + x.n, 0);
    this.hud = this.wissen = new WissenHud(coll.wissen - sum);
    reports.forEach((x, i) => this.time.delayedCall(900 + i * 450, () =>
      this.wissen.spark(this.scale.width / 2 + (i - (reports.length - 1) / 2) * 60, this.scale.height * 0.4, x.n)));
  }
  // Töne: Schritte je nach Boden (Gänge im Berg hallen, Felsvorsprung Stein, Habitat außen Holzdeck); draußen Vögel (src/sound.js);
  // gerade mit der Arche gelandet: ihr Propeller-Brummen klingt langsam aus
  soundsHere() {
    // Schneegehege: Rauschen der Schneekanonen statt Vögel; Aquarium: leises Riff-Rauschen wie unter Wasser (Töne aus dem Zoo-Spiel)
    const birds = { valley: 0.8, ledge: 0.4 }[this.secId], cannon = this.secId === 'snow' ? 1 : 0, reef = this.sec?.tank ? 0.8 : 0;
    return { ground: { ledge: 'stone', valley: 'wood', snow: 'wood', predators: 'wood', outback: 'stone' }[this.secId] || 'hall', amb: birds ? 'amb_birds' : cannon ? 'amb_cannon' : reef ? 'amb_reef' : null, ambVol: birds || cannon || reef,
      hum: this.secId === 'ledge' ? 0.35 : 0, humFade: false };   // Schiffsbrummen: an Bord (ArkScene) und hier am Arche-Anleger
  }
  // was nach dem Betreten zuerst passiert
  intro() {
    this.time.delayedCall(900, () => this.greetFriends());
    // Eier sind so weit (beginStay): beim allerersten holt ein Forscher Ivy, wenn die Tafeln zu sind; später funkt Prof. Noah
    const ready = this.arrive ? readyEggs().length : 0;
    this.hatchCall = !!ready && firstHatch();
    if (ready && !this.hatchCall) this.time.delayedCall(1500, () => radio(t('ebReady', ready)));
    if (this.hatchCall && !this.arriveScene() && !coll.arrivals.length) this.time.delayedCall(900, () => this.callGuide());
    if (this.arriveScene()) this.setupArrival();
    else if (coll.arrivals.length) this.time.delayedCall(300, () => this.openArrivals());
    else if (careerPending()) this.time.delayedCall(400, () => this.tellLevelUps());
    else if (tellOnce('refugeHello')) this.time.delayedCall(400, () => radio(t('refugeHello')));
  }

  // ---------- Welt ----------
  walkable(x, y) {
    const { tx, ty } = toT(x, y), W = this.sec.walk;
    // Türen sind immer begehbar (sie liegen am Rand, oft knapp außerhalb der Bodenfläche)
    if (this.sec.doors.some(({ zone: z }) => tx >= z[0] && tx <= z[2] && ty >= z[1] && ty <= z[3])) return true;
    if (!this.inRoom(tx, ty)) {
      // Durchgang an einem Tor oder im Gehege (nicht ins Wasser, nicht in Felsen und Bäume)
      const link = this.linkAt(tx, ty), pen = this.penAt(tx, ty);
      if (!link && !pen) return false;
      if (pen && (inEll(pen.hole, tx, ty) || inEll(pen.water, tx, ty) || inWade(pen.water, tx, ty))) return false;
      if (pen && pen.hall && !link && !inRect(pen.hall.land, tx, ty)) return false;   // Alk-Halle: nur auf dem Sockel, nicht ins Becken (am Tor kein Spalt)
      for (const f of this.penFoot) if (this.inFoot(f, tx, ty, PAD)) return false;
      return true;
    }
    if ((W.holes || []).some((h) => inEll(h, tx, ty))) return false;
    for (const f of this.blockers) if (this.inFoot(f, tx, ty, PAD)) return false;
    return true;
  }
  // Grundfläche zum Sperren: Rechteck, bei runden Dingen der Kreis (round aus maps/refuge.cjs)
  footOf(s) { const f = s.foot.slice(); if (s.round) f.round = s.round; return f; }
  inFoot(f, tx, ty, pad = 0) {
    if (f.round) { const [cx, cy, r] = f.round; return Math.hypot(tx - cx, ty - cy) < r + pad; }
    return tx > f[0] - pad && tx < f[2] + pad && ty > f[1] - pad && ty < f[3] + pad;
  }
  inRoom(tx, ty) {
    const W = this.sec.walk;
    return (W.rects || []).some(([a, b, c, d]) => tx >= a && tx <= c && ty >= b && ty <= d) || (W.polys || []).some((pl) => inPoly(pl, tx, ty));
  }
  // Höhe über dem Boden (sec.heights, Alk-Halle): Treppe (ramp: von v0 mit z0 bis v1 mit z1 entlang ty) und Felssockel (z)
  heightAt(x, y) {
    const H = this.sec.heights;
    if (!H) return 0;
    const { tx, ty } = toT(x, y);
    for (const h of H) {
      const [a, b, c, d] = h.r;
      if (tx < a || tx > c || ty < b || ty > d) continue;
      if (h.ramp) { const [v0, z0, v1, z1] = h.ramp, k = Math.max(0, Math.min(1, (ty - v0) / (v1 - v0))); return z0 + (z1 - z0) * k; }
      return h.z;
    }
    return 0;
  }
  linkAt(tx, ty) { return (this.sec.gates || []).find((G) => { const [a, b, c, d] = G.link; return tx >= a && tx <= c && ty >= b && ty <= d; }); }
  // Liegen Gehege ineinander (Pfeifhasen in der Alk-Halle), gilt das ohne Becken
  penAt(tx, ty) { const hit = this.sec.pens.filter((q) => inPoly(q.poly, tx, ty)); return hit.find((q) => !q.hall) || hit[0]; }
  // Boden unter den Füßen für die Schritte: im Schneegehege Schnee, sonst der Boden des Abschnitts (Andre, 11. Dezember 2026)
  groundAt(p) { return this.secId === 'snow' && this.penOf(p) ? 'snow' : this.ground; }
  // Ist Ivy hinter der Scheibe (im Gehege oder im Durchgang jenseits des Tors)? Dann das Gehege, sonst null
  penOfGirl() { return this.penOf(this.girl); }
  penOf(p) {
    const { tx, ty } = toT(p.x, p.y);
    const G = this.linkAt(tx, ty);
    if (G && (G.plane === 'y' ? ty : tx) < G.at) return this.sec.pens.find((q) => q.id === G.pen);
    if (G || this.inRoom(tx, ty)) return null;
    return this.penAt(tx, ty) || null;
  }

  // Ivys Tiefe: nach Fußpunkt, aber vor jedem Möbel, dessen Grundfläche sie schon passiert hat, und hinter jedem, vor dem
  // sie noch steht (lange schräge Möbel liegen sonst falsch)
  girlDepth() {
    const g = this.girl;
    const pen = this.penOfGirl();
    if (pen && !pen.room) return (pen.layer === 2 ? D.pen2 : D.pen0) + g.y;   // im Gehege: hinter dem Glas, zwischen den Pflanzen (Bärenhöhle: im Raum)
    return this.roomDepth(g);
  }
  // Tiefe einer stehenden Figur im Raum: nach Fußpunkt, aber sicher vor Dingen, vor denen sie steht, und hinter denen dahinter
  roomDepth(g) {
    const { tx, ty } = toT(g.x, g.y);
    let lo = -Infinity, hi = Infinity;
    for (const s of this.room) {
      const f = s.foot;
      if (!f || g.x < s.x || g.x > s.x + s.w || g.y < s.y || g.y > s.y + s.h + 20) continue;
      const front = tx >= f[2] || ty >= f[3], behind = tx <= f[0] || ty <= f[1];
      if (front && !behind) lo = Math.max(lo, s.depth);
      else if (behind && !front) hi = Math.min(hi, s.depth);
    }
    let d = g.y;
    if (d <= lo) d = lo + 0.5;
    if (d >= hi) d = hi - 0.5;
    return d;
  }

  // ---------- Deko-Leute (plan.md 7.0) ----------
  // Jeder Arbeiter wiederholt seine Schritte aus den Abschnittsdaten: ['go', tx, ty, 'carry'?] mit Wegsuche hinlaufen,
  // ['do', Bewegung, Sekunden, Blick] arbeiten. Steht Ivy im Weg, wartet er kurz. Man kann sie nicht ansprechen.
  setupWorkers() {
    const R = this.RES;
    this.workers = (this.sec.workers || []).map((W) => {
      const p = toW(...W.at);
      const w = { ...W, x: p.x, y: p.y, i: -1, t: 0, route: [], anim: 'idle', frame: Math.random() * 24, walkAcc: 0, back: false, mirror: false,
        img: this.add.image(p.x, p.y, `w${W.look}-${Object.keys(this.S).find((k) => k.startsWith(`w${W.look}-`)).split('-')[1]}`, 0).setScale(CS / R) };
      this.nextStep(w);
      return w;
    });
  }
  // Forscher: wie die Deko-Leute, aber die Schritte plant planStudy immer neu (hingehen, studieren, kurz verweilen)
  setupResearchers() {
    const R = this.RES, spots = this.sec.study || [];
    if (!spots.length || this.hatchHere()) return;   // Schlüpfen: alle stehen am Nest (setupHatch)
    for (const r of researchersIn(this.art, this.secId)) {
      const look = lookOf(this.art, r), sp = spots[Math.floor(Math.random() * spots.length)], p = toW(...sp.at);
      const w = { look, researcher: r, steps: [['do', 'idleBack', 0.5 + Math.random() * 3, sp.face]], x: p.x, y: p.y, i: -1, t: 0, route: [],
        anim: 'idleBack', frame: Math.random() * 24, walkAcc: 0, back: true, mirror: false, img: this.add.image(p.x, p.y, `w${look}-idleBack`, 0).setScale(CS / R),
        nameTag: this.sign(p.x, p.y - NAME_Y, `Dr. ${r.name.split(' ').slice(-1)[0]}`, 'name') };
      this.nextStep(w);
      this.workers.push(w);
    }
  }
  // Nächster Platz: lieber eine gerettete Art, sonst irgendeiner; nicht wo schon jemand steht
  planStudy(w) {
    const spots = this.sec.study, taken = new Set(this.workers.filter((o) => o !== w && o.spot !== undefined).map((o) => o.spot));
    const free = spots.map((q, i) => i).filter((i) => !taken.has(i) && i !== w.spot);
    const tiers = [free.filter((i) => owned(spots[i].sp)), free];
    const pool = tiers.find((l) => l.length) || [0];
    const i = pool[Math.floor(Math.random() * pool.length)], q = spots[i];
    w.spot = i;
    const anim = ['noteBack', 'photoBack', 'binoBack'][Math.floor(Math.random() * 3)];
    return [['go', ...q.at], ['do', anim, 4.5 + Math.random() * 3, q.face, { study: q.sp }], ['do', 'idleBack', 1 + Math.random() * 2, q.face]];
  }
  // Fertig studiert: hat der Forscher noch Notizen übrig (collection.js NOTES), fliegt ein Zettel in die Wissen-Anzeige
  studied(w, sp) {
    const res = owned(sp) && study(sp, w.researcher);
    if (!res) return;
    const cam = this.cameras.main, wv = cam.worldView;
    this.wissen.spark((w.x - wv.x) * cam.zoom, (w.y - 110 - wv.y) * cam.zoom, res.n);
  }
  // Blick: +x vorn (rechts unten), +y vorn gespiegelt, -x von hinten (links oben), -y von hinten gespiegelt
  face(w, dir) { w.back = dir[0] === '-'; w.mirror = dir === '+y' || dir === '-y'; }
  nextStep(w) {
    const done = w.steps[w.i];
    if (done && done[0] === 'do' && done[4] && done[4].study) this.studied(w, done[4].study);
    if (done && done[0] === 'do' && done[4] && done[4].feed) this.fedDone(done[4].feed);
    if (done && done[0] === 'away') { const p = toW(...w.door.spawn); w.x = p.x; w.y = p.y; w.img.setVisible(true); w.nameTag.setVisible(true); }
    // neu planen nur, wo es Studierplätze gibt; die Crew an Deck der Arche wiederholt ihre festen Schritte (ohne sec.study
    // brach planStudy mit einem Fehler ab und das ganze Spiel stand, Andre 9. Dezember 2026)
    if ((w.keeper || (w.researcher && this.sec.study && this.sec.study.length)) && w.i + 1 >= w.steps.length) { w.steps = w.keeper ? this.planKeeper(w) : this.planStudy(w); w.i = -1; }
    w.i = (w.i + 1) % w.steps.length;
    const st = w.steps[w.i];
    if (w.keeper) w.spot = st[4] && st[4].spot !== undefined ? st[4].spot : w.spot;
    if (st[0] === 'away') { w.t = st[1]; w.spot = undefined; w.img.setVisible(false); w.nameTag.setVisible(false); return; }
    if (st[0] === 'go' && st[4] && st[4].feed) this.callAnimals(st[4].feed);
    if (st[0] === 'do') {
      w.anim = this.S[`w${w.look}-${st[1]}`] ? st[1] : (st[3][0] === '-' ? 'idleBack' : 'idle');
      if (!this.S[`w${w.look}-${w.anim}`]) w.anim = Object.keys(this.S).find((k) => k.startsWith(`w${w.look}-idle`)).split('-')[1];
      w.t = st[2]; w.frame = 0; this.face(w, st[3]);
    } else {
      const to = toW(st[1], st[2]);
      w.route = this.findPath(w, to) || [to];
      w.carry = st[3] === 'carry';
    }
  }
  updateWorker(w, dt) {
    const st = w.steps[w.i];
    if (st[0] === 'away') { if ((w.t -= dt) <= 0) this.nextStep(w); return; }
    if (st[0] === 'do') {
      const f0 = w.frame;
      if (st[1] === 'feedBack' && f0 === 0) this.keeperCall(w, st[4].feed);
      w.frame += dt * FPS;
      // Pflegerin wirft: einmal je Bogen, wenn die Hand oben ist
      if (st[1] === 'feedBack' && Math.floor(f0 / 24 - 0.45) < Math.floor(w.frame / 24 - 0.45)) this.throwFood(w, st[4].feed);
      if ((w.t -= dt) <= 0) this.nextStep(w);
      return;
    }
    const goal = w.route[0];
    if (!goal) { this.nextStep(w); return; }
    const dx = goal.x - w.x, dy = goal.y - w.y, d = Math.hypot(dx, dy);
    // Ivy im Weg: stehen bleiben (vorn oder hinten, je nach Richtung)
    const g = this.girl, ahead = Math.hypot(w.x + dx / (d || 1) * 22 - g.x, (w.y + dy / (d || 1) * 22 - g.y) * 2) < 26;
    const walkA = w.carry ? 'carry' : 'walk';
    if (ahead) {
      // kurz warten; bleibt Ivy stehen, seitlich an ihr vorbei (die Seite, die frei ist)
      if ((w.wait = (w.wait || 0) + dt) > 1.2) {
        w.wait = 0;
        const nx = -dy / (d || 1), ny = dx / (d || 1);
        for (const sgn of [1, -1]) {
          const q = { x: g.x + nx * 34 * sgn, y: g.y + ny * 34 * sgn };
          if (this.walkable(q.x, q.y) && this.clearLine(w, q)) { w.route.unshift(q); return; }
        }
      }
      w.anim = w.back ? (this.S[`w${w.look}-idleBack`] ? 'idleBack' : 'walkBack') : (this.S[`w${w.look}-idle`] ? 'idle' : 'walk');
      w.frame += dt * FPS; return;
    }
    w.wait = 0;
    const step = Math.min(d, WORKER_SPEED * dt);
    if (d > 0.01) {
      w.x += dx / d * step; w.y += dy / d * step;
      w.back = dy < -0.05 * d ? true : dy > 0.05 * d ? false : w.back;
      if (Math.abs(dx) > 0.05 * d) w.mirror = w.back ? dx > 0 : dx < 0;
      w.anim = w.back ? `${walkA}Back` : walkA;
      w.walkAcc += step / (this.art.figs.worker.TRAVEL * CS / 12);
      w.frame = w.walkAcc;
      const sn = Math.floor(w.walkAcc / 6);   // Schritte der Leute: leiser als Ivy, je weiter weg desto leiser
      if (sn !== w.stepN) { w.stepN = sn; stepAt(this, this.groundAt(w), w); }
    }
    if (d - step < 0.5) w.route.shift();
  }

  // ---------- Tierpflegerin (plan.md 7.0, Schritt 3) ----------
  // Geht durch beide Habitate: an jedem Gehege mit geretteten Tieren an die Glaswand, wirft Futter hinüber, dann weiter;
  // am Ende durch die Tür ins andere Habitat (solange ist sie hier nicht zu sehen). Die Tiere sehen sie kommen und laufen
  // ans Glas, hüpfen, warten; gefüttert fressen sie und sind glücklich (beim Studieren +1 Wissen)
  setupKeeper() {
    const spots = this.sec.study || [];
    if (!spots.length || !this.S['wkeeper-idle']) return;
    const door = this.sec.doors.find((d) => d.to === 'valley' || d.to === 'observe') || this.sec.doors[0];
    const k = { look: 'keeper', keeper: true, door, steps: [], i: -1, t: 0, route: [], anim: 'idle', frame: 0, walkAcc: 0, back: false, mirror: false,
      img: this.add.image(0, 0, 'wkeeper-idle', 0).setScale(CS / this.RES), nameTag: this.sign(0, 0, t('keeperName'), 'name') };
    // beim Betreten: mal schon mitten in der Runde, mal gerade im anderen Habitat
    const round = this.planKeeper(k), stops = round.map((q, i) => i).filter((i) => round[i][0] === 'go' && round[i][4]);
    let p = toW(...door.spawn);
    if (stops.length && Math.random() < 0.65) {
      const i = stops[Math.floor(Math.random() * stops.length)];
      k.steps = round.slice(i); p = toW(round[i][1], round[i][2]);
    } else k.steps = [['away', rand(4, 20)]];
    k.x = p.x; k.y = p.y;
    this.nextStep(k);
    this.workers.push(k);
  }
  // Runde: in jedes Gehege mit geretteten Tieren durchs Glastor hinein (Andre: nicht von außen werfen), mitten unter den
  // Tieren füttern, wieder hinaus; am Ende durch die Tür ins andere Habitat
  planKeeper(k) {
    const out = [];
    for (const pen of this.sec.pens.filter((q) => q.sp.some(hatchedOwned))) {
      const fp = this.feedPoint(pen.id);
      if (!fp) continue;
      out.push(['go', fp.tx, fp.ty, null, { feed: pen.id }], ['do', 'feedBack', 4.2, fp.face, { feed: pen.id }], ['do', 'idleBack', 1.4, fp.face]);
    }
    out.push(['go', ...k.door.spawn], ['away', rand(25, 45)]);
    return out;
  }
  // Futterstelle im Gehege: vom Tor ein paar Schritte hinein, wo Hilde stehen kann (nicht im Wasser)
  feedPoint(penId) {
    const pen = this.sec.pens.find((q) => q.id === penId), G = (this.sec.gates || []).find((q) => q.pen === penId);
    // Gehege ohne Tor (Outback: der Weg führt mitten hindurch): feste Futterstelle pen.feed [tx, ty, Blickrichtung]
    if (pen && !G && pen.feed) { const [tx, ty, face] = pen.feed, w = toW(tx, ty); return { tx, ty, x: w.x, y: w.y, pen, face }; }
    if (!pen || !G) return null;
    const u = (G.u0 + G.u1) / 2, at = (d) => (G.plane === 'y' ? [u, G.at - d] : [G.at - d, u]);
    // etwas weiter hinein (Andre 11.12.2026: am Tor gab es ein Knäuel): gut ein Drittel der Tiefe, höchstens 7 Felder
    let far = 2.4;
    for (let d = 2.4; d < 18 && inPoly(pen.poly, ...at(d)); d += 0.4) far = d;
    const want = Math.max(2.4, Math.min(far * 0.4, 7));
    for (let s = 0; s < 40; s++) {
      const d = want + (s % 2 ? -1 : 1) * Math.ceil(s / 2) * 0.3;
      if (d < 2.4 || d > far) continue;
      const [tx, ty] = at(d), w = toW(tx, ty);
      if (inPoly(pen.poly, tx, ty) && this.walkable(w.x, w.y)) return { tx, ty, x: w.x, y: w.y, pen, face: G.plane === 'y' ? '-y' : '-x' };
    }
    return null;
  }
  // Sobald Hilde losgeht, laufen (fliegen) die Tiere des Geheges zu ihrer Futterstelle und warten im Kreis darum
  callAnimals(penId) {
    const fp = this.feedPoint(penId);
    if (!fp) return;
    this.food = this.food || {};
    this.food[penId] = fp;
    // nur die Tiere in der Nähe kommen (Andre 11.12.2026: sonst rannte das ganze Schneegehege zum Tor), höchstens CALL_N,
    // dazu bis zu 2 benannte, die Hilde beim Namen ruft (keeperCall)
    const near = (a) => Math.hypot(a.x - fp.x, (a.y - fp.y) * 2);
    const can = this.animals.filter((a) => a.pen.id === penId && a.mode !== 'roost' && a.mode !== 'brood' && a.mode !== 'perch' && !(a.mode === 'fly' && a.perch)).sort((a, b) => near(a) - near(b));
    const come = new Set([...can.filter((a) => near(a) < CALL_R).slice(0, CALL_N), ...can.filter((a) => a.name).slice(0, 2)]);
    for (const a of come) {
      a.excited = true;
      if (a.toPerch) { a.toPerch = null; a.perch = null; }
      let goal = null;
      for (let k = 0; k < 40 && !goal; k++) {
        const an = Math.random() * Math.PI * 2, r = rand(30, 58 + k * 2), g = { x: fp.x + Math.cos(an) * r, y: fp.y + Math.sin(an) * r * 0.5 };
        if (this.okFor(a, g.x, g.y)) goal = g;
      }
      goal = goal || { x: fp.x + rand(-20, 20), y: fp.y - 12 };
      a.route = null;
      if (a.S.fly) {
        if (a.mode === 'fly') continue;
        a.mode = 'fly'; a.from = { x: a.x, y: a.y }; a.to = goal; a.ft = 0; a.fd = Math.max(0.8, dist(a, goal) / 110);
        a.back = goal.y < a.y; a.mirror = a.back ? goal.x < a.x : goal.x > a.x; a.frame = 0;
      } else {
        // Weg um Bäume und Büsche herum (im dichten Wald blieben sie sonst am ersten Stamm hängen)
        const path = !this.inWater(a) && this.findPath(a, goal);
        a.route = path && path.length ? path : [goal];
        a.mode = 'walk'; a.goal = a.route.shift();
      }
    }
  }
  // Hilde ruft benannte Tiere des Geheges beim Namen (höchstens 2), kleine Sprechblase über ihr
  keeperCall(w, penId) {
    const names = [...new Set(this.animals.filter((a) => a.name && a.excited && a.pen.id === penId).map((a) => a.name))].slice(0, 2);
    if (!names.length) return;
    const txt = this.add.text(0, 0, t('keeperCall', names.join(', ')), { fontFamily: 'Bahnschrift, Barlow, Segoe UI, sans-serif', fontSize: '10px', fontStyle: 'bold', color: '#2C3A44', resolution: 4 }).setOrigin(0.5);
    const bw = txt.width + 12, bh = txt.height + 6, g = this.add.graphics();
    g.fillStyle(0xFFF7EA, 0.96).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 5).fillTriangle(-4, bh / 2 - 1, 4, bh / 2 - 1, 6, bh / 2 + 5);
    const b = this.add.container(w.x, w.y - NAME_Y - 18, [g, txt]).setDepth(D.front + 11).setAlpha(0);
    this.tweens.add({ targets: b, alpha: 1, y: b.y - 4, duration: 180 });
    this.tweens.add({ targets: b, alpha: 0, delay: 2400, duration: 300, onComplete: () => b.destroy() });
  }
  // Futterstücke fliegen aus der Hand und landen rings um sie auf dem Boden, bleiben kurz liegen
  throwFood(w, penId) {
    const fp = this.food && this.food[penId];
    if (!fp) return;
    const hz = this.heightAt(w.x, w.y), hand = { x: w.x + (w.mirror ? 26 : -26) * CS, y: w.y - 96 * CS - hz }, base = fp.pen.room ? 0 : fp.pen.layer === 2 ? D.pen2 : D.pen0;
    for (let n = 0; n < 4; n++) {
      const an = Math.random() * Math.PI * 2, r = rand(16, 44);
      const col = [0xE9876D, 0xE8B84E, 0x5E9B5A, 0xE8B84E][n], to = { x: w.x + Math.cos(an) * r, y: w.y + Math.sin(an) * r * 0.5 - hz };
      const bit = this.add.rectangle(hand.x, hand.y, 4, 4, col).setDepth(D.front - 1).setAngle(45);
      const o = { k: 0 };
      this.tweens.add({ targets: o, k: 1, duration: 380 + n * 50, ease: 'Linear',
        onUpdate: () => { bit.setPosition(hand.x + (to.x - hand.x) * o.k, hand.y + (to.y - hand.y) * o.k - Math.sin(Math.PI * o.k) * 22); },
        onComplete: () => { bit.setDepth(base + to.y + hz - 2); this.tweens.add({ targets: bit, alpha: 0, delay: 5000, duration: 600, onComplete: () => bit.destroy() }); } });
    }
  }
  fedDone(penId) {
    const pen = this.sec.pens.find((q) => q.id === penId);
    if (pen) for (const sp of pen.sp) markFed(sp);
    if (this.food) delete this.food[penId];
    for (const a of this.animals) {
      if (a.pen.id !== penId || !a.excited) continue;
      a.excited = false; a.hop = 0;
      // danach verteilen sie sich gleich wieder (Andre 11.12.2026: Mammuts hingen lange aufeinander): kurz, gestaffelt warten,
      // dann jedes zu einem Platz weit weg von den anderen, etwas zügiger (spread, siehe updateAnimal)
      if (a.mode === 'idle') { a.t = rand(0.4, 2.2); a.frame = 0; a.spread = true; a.anim = a.S.fly ? 'idleGround' : a.S.extra && a.S.extra !== 'sun' ? a.S.extra : 'idle'; }
    }
  }

  // ---------- Tore ----------
  // Schleusentüren (Andre): an jedem Übergang und an jedem Gehege-Tor zwei Hälften, die zur Seite in die Wand fahren,
  // wenn Ivy nahe kommt. Über den Übergängen ein Schild mit dem Ziel (wie im Zoo-Spiel).
  setupGates() {
    const list = [...this.sec.doors.filter((d) => d.gate).map((d) => ({ ...d.gate, to: d.to, lock: d.lock })), ...(this.sec.gates || [])];
    this.gates = list.map((G) => {
      const pt = (u, z) => { const w = G.plane === 'y' ? toW(u, G.at) : toW(G.at, u); return { x: w.x, y: w.y - z - (G.z0 || 0) }; };   // z0: Tor oben auf dem Sockel (Alk-Halle)
      const dv = G.plane === 'y' ? { x: 32, y: 16 } : { x: -32, y: 16 };
      const depth = G.front ? D.front + 1 : G.pen ? D.glass + 1 : D.bg + 1;
      const um = (G.u0 + G.u1) / 2, glass = G.kind === 'glass', frost = G.kind === 'frost';
      const quad = (u0, u1, z0, z1) => [pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)];
      const half = (a, b) => {
        const g = this.add.graphics().setDepth(depth);
        if (frost) {   // bereifte Tür zum Schneegehege: milchig, unten Schnee, ein paar Eiskristalle
          g.fillStyle(0xe4f3fa, 0.85).fillPoints(quad(a, b, 0, G.h), true);
          g.fillStyle(0xffffff, 0.75).fillPoints(quad(a, b, 0, G.h * 0.14), true);
          g.lineStyle(1.6, 0xb9ddee, 1);
          for (const [u, z, r] of [[0.25, 0.7, 6], [0.7, 0.45, 8], [0.45, 0.25, 5]]) { const c = pt(a + (b - a) * u, G.h * z);
            g.lineBetween(c.x - r, c.y, c.x + r, c.y).lineBetween(c.x - r / 2, c.y - r * 0.85, c.x + r / 2, c.y + r * 0.85).lineBetween(c.x - r / 2, c.y + r * 0.85, c.x + r / 2, c.y - r * 0.85); }
          g.lineStyle(3, 0x4a5a64, 1).strokePoints(quad(a, b, 0, G.h), true);
        } else if (glass) {
          g.fillStyle(0x9fd8a8, 0.42).fillPoints(quad(a, b, 0, G.h), true);
          g.fillStyle(0xd9f2ec, 0.35).fillPoints(quad(a + (b - a) * 0.15, a + (b - a) * 0.3, G.h * 0.25, G.h * 0.85), true);
          g.lineStyle(3, 0x4a5a64, 1).strokePoints(quad(a, b, 0, G.h), true);
        } else {
          g.fillStyle(0x5d6f7a, 1).fillPoints(quad(a, b, 0, G.h), true);
          g.fillStyle(0x4a5a64, 1).fillPoints(quad(a + 0.12, b - 0.12, G.h * 0.08, G.h * 0.4), true).fillPoints(quad(a + 0.12, b - 0.12, G.h * 0.55, G.h * 0.92), true);
          g.fillStyle(0xe8b84e, 1).fillPoints(quad(a, b, G.h * 0.44, G.h * 0.5), true);
          g.lineStyle(2, 0x2c3a44, 1).strokePoints(quad(a, b, 0, G.h), true);
        }
        const seam = a < um ? b : a;   // Kante in der Mitte leuchtet
        g.lineStyle(2, 0x8fe3da, 0.9).lineBetween(pt(seam, 2).x, pt(seam, 2).y, pt(seam, G.h - 2).x, pt(seam, G.h - 2).y);
        return g;
      };
      const L = half(G.u0, um), R = half(um, G.u1);
      // Maske: die Hälften verschwinden in der Wand (nur in der Öffnung sichtbar)
      const m = this.make.graphics({ add: false });
      m.fillStyle(0xffffff).fillPoints(quad(G.u0, G.u1, -2, G.h + 1), true);
      const mask = m.createGeometryMask();
      L.setMask(mask); R.setMask(mask);
      if (G.frame) {   // Rahmen für Tore in Glaswänden (Übergänge haben ihren Rahmen im Bild)
        const f = this.add.graphics().setDepth(depth + 1);
        f.lineStyle(5, 0x6e7f8a, 1).strokePoints([pt(G.u0, 0), pt(G.u0, G.h + 4), pt(G.u1, G.h + 4), pt(G.u1, 0)], false);
        f.lineStyle(3, 0x8fe3da, 1).lineBetween(pt(G.u0, G.h + 9).x, pt(G.u0, G.h + 9).y, pt(G.u1, G.h + 9).x, pt(G.u1, G.h + 9).y);
      }
      if (G.to) { const top = pt(um, G.h + 60); this.sign(top.x, top.y, `${t('room_' + G.to)} ▸`); }   // über dem Symbolschild (stil-tests/zuflucht-berg.cjs doorSign)
      const c = G.plane === 'y' ? { tx: um, ty: G.at } : { tx: G.at, ty: um };
      // verschlossen (Aufzuchtstation vor dem Freischalten): Vorhängeschloss in der Mitte
      let lockG = null;
      if (G.lock && this.locked(G.lock)) {
        const p = pt(um, G.h * 0.5);
        lockG = this.add.graphics().setDepth(depth + 2);
        lockG.lineStyle(3, 0x2c3a44, 1).strokeCircle(p.x, p.y - 7, 5);
        lockG.fillStyle(0xe8b84e, 1).fillRoundedRect(p.x - 7, p.y - 5, 14, 12, 2).lineStyle(1.5, 0x2c3a44, 1).strokeRoundedRect(p.x - 7, p.y - 5, 14, 12, 2);
        lockG.fillStyle(0x2c3a44, 1).fillCircle(p.x, p.y, 1.8);
      }
      return { ...G, L, R, mask: m, dv, c, open: 0, w: (G.u1 - G.u0) / 2, lockG };
    });
  }
  // Die Pinnwand in der Höhle zeigt dasselbe wie die Tafel (Andre): oben der älteste offene Brief (3 Bewerber, Streifen in
  // ihrer Seltenheitsfarbe), darunter der nächste Brief oder 3 leere Karten mit Fragezeichen. Nie leer.
  markLetters() {
    if (this.letterMark) { this.letterMark.destroy(); this.letterMark = null; }
    const sp = (this.sec.spots || []).find((q) => q.board);
    if (!sp) return;
    const [at, u0] = sp.board;
    const pt = (u, z) => { const w = toW(at, u); return new Phaser.Math.Vector2(w.x, w.y - z); };
    const q = (a, b, z0, z1) => [pt(a, z0), pt(b, z0), pt(b, z1), pt(a, z1)];
    const TIER = { normal: 0x4fae5e, rare: 0x4f8fd6, epic: 0x8e5bb5 };
    const g = this.add.graphics(), parts = [g];
    const groups = coll.letters.slice(0, 2).map((L) => L.people.map((r) => r.tier));
    if (groups.length < 2) groups.push(null);
    groups.forEach((tiers, row) => {
      const [z0, z1] = row === 0 ? [96, 132] : [54, 90];
      for (let k = 0; k < 3; k++) {
        const a = u0 + 0.2 + k * 0.9, b = a + 0.7;
        if (tiers) {
          g.fillStyle(0xfff7ea, 1).fillPoints(q(a, b, z0, z1), true);
          g.fillStyle(TIER[tiers[k]] || TIER.normal, 1).fillPoints(q(a, b, z1 - 6, z1), true);
          const h = pt(a + 0.2, z0 + 18);
          g.fillStyle(0xd8a27c, 1).fillCircle(h.x, h.y, 4);
          g.fillStyle(0x9aa6ae, 1).fillPoints(q(a + 0.36, b - 0.08, z0 + 18, z0 + 21), true).fillPoints(q(a + 0.36, b - 0.16, z0 + 11, z0 + 14), true);
          const p = pt((a + b) / 2, z1 - 3);
          g.fillStyle(0xe9876d, 1).fillCircle(p.x, p.y, 2.4);
        } else {
          g.lineStyle(1.5, 0xfff7ea, 0.8).strokePoints(q(a, b, z0, z1), true);
          const c = pt((a + b) / 2, (z0 + z1) / 2);
          parts.push(this.add.text(c.x, c.y, '?', { fontFamily: 'Bahnschrift, Barlow, Segoe UI, sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#FFF7EA', resolution: 4 }).setOrigin(0.5).setAlpha(0.85));
        }
      }
    });
    this.letterMark = this.add.container(0, 0, parts).setDepth(D.bg + 2);
  }
  // Schild über einem Übergang (dunkel) oder Name über einer Person (hell)
  // Drei Arten von Beschriftung (Andre):
  //   'door': Übergang (dunkel, mit ▸), 'act': damit kann man etwas tun (hell, davor die Taste E; auf Touch ohne Taste),
  //   'name': nur ein Name über einer Figur (Forscher, später benannte Tiere): Schrift mit Rand, ohne Kasten, nicht antippbar
  spotOff() { return false; }
  // Notbremse (Tablet, 9. Dezember 2026): Ivy wartet (panelOpen), aber kein Fenster ist offen und nichts läuft mehr, weil
  // ein Ablauf mit einem Fehler abbrach. Nach 20 s ohne Fenster darf sie wieder laufen. Nur in der Zuflucht; die Arche
  // hat Abläufe ohne Fenster (Wolkenloch), die länger dauern dürfen.
  stuckGuard(dt) {
    if (this.scene.key !== 'refuge' || !this.panelOpen) { this.stuckT = 0; return; }
    const ui = document.getElementById('ui');
    const open = ui && ui.querySelector('.route, .news, .askname, .done, .biomes, .supply');
    const landing = this.arr && this.arr.figs.some((f) => f.state === 'down');
    if (open || landing) { this.stuckT = 0; return; }
    if ((this.stuckT = (this.stuckT || 0) + dt) > 20) { console.error('[stuck] Ivy freigegeben'); this.panelOpen = false; this.stuckT = 0; }
  }
  sign(x, y, text, kind = 'door') {
    const font = { fontFamily: 'Bahnschrift, Barlow, Segoe UI, sans-serif', fontStyle: 'bold', resolution: 4 };
    if (kind === 'name') {
      return this.add.text(x, y, text, { ...font, fontSize: '9px', color: '#FFF7EA', stroke: '#2C3A44', strokeThickness: 2 })
        .setOrigin(0.5).setAlpha(0.85).setDepth(D.front + 9);
    }
    if (kind === 'act') {
      const lbl = this.add.text(0, 0, text, { ...font, fontSize: '11px', color: '#2C3A44', backgroundColor: '#F7EEDCee', padding: { x: 6, y: 3 } }).setOrigin(0, 0.5);
      if (document.body.classList.contains('touch')) { lbl.setOrigin(0.5); return this.add.container(x, y, [lbl]).setDepth(D.front + 10); }
      const key = this.add.text(0, 0, 'E', { ...font, fontSize: '11px', color: '#F7EEDC', backgroundColor: '#2C3A44', padding: { x: 5, y: 3 } }).setOrigin(1, 0.5);
      const w = key.width + lbl.width;
      key.setX(key.width - w / 2); lbl.setX(key.width - w / 2);
      return this.add.container(x, y, [key, lbl]).setDepth(D.front + 10);
    }
    return this.add.text(x, y, text, { ...font, fontSize: '12px', color: '#F7EEDC', backgroundColor: '#2C3A44cc', padding: { x: 6, y: 3 } })
      .setOrigin(0.5).setDepth(D.front + 10);
  }
  updateGates(dt) {
    const { tx, ty } = toT(this.girl.x, this.girl.y);
    for (const G of this.gates) {
      // Ivy erst ganz nah (Andre: Türen dicht beieinander gingen auf, ohne dass man hindurch wollte); Helfer früher
      const dI = Math.hypot(tx - G.c.tx, ty - G.c.ty);
      const near = dI < 1.4 || (this.arr && this.arr.near(G.c))
        || this.workers.some((w) => w.img.visible && (() => { const q = toT(w.x, w.y); return Math.hypot(q.tx - G.c.tx, q.ty - G.c.ty) < 2.2; })());
      const goal = near && !(G.lock && this.locked(G.lock)) ? 1 : 0;
      if (G.open === goal) continue;
      if (G.open === 0 && goal === 1 && dI < 7) sfx('door');   // Ton beim Aufgehen, nicht beim Hindurchgehen
      G.open = goal > G.open ? Math.min(1, G.open + dt * 3.2) : Math.max(0, G.open - dt * 2.2);
      const k = G.open * G.open * (3 - 2 * G.open), du = G.w * 0.96 * k;
      G.L.setPosition(-G.dv.x * du, -G.dv.y * du);
      G.R.setPosition(G.dv.x * du, G.dv.y * du);
    }
  }

  // ---------- Steuerung ----------
  pointTo(q) {
    if (this.panelOpen || this.leaving || q.wasTouch) return;   // Tablet: laufen nur mit dem Joystick, wie im Zoo
    const w = this.cameras.main.getWorldPoint(q.x, q.y);
    this.setTarget({ x: w.x, y: w.y });
  }
  setTarget(p) {
    const path = this.findPath(this.girl, p);
    if (path && path.length) { this.target = path.shift(); this.route = path; } else { this.target = null; this.route = []; }
  }
  clearLine(a, b) {
    const n = Math.ceil(dist(a, b) / 3);
    for (let i = 1; i <= n; i++) if (!this.walkable(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
    return true;
  }
  findPath(from, to) {
    if (this.clearLine(from, to)) return [to];
    const b = this.sec.bounds, s = 12;
    const G = this.grid || (this.grid = { x0: b.x, y0: b.y, w: Math.ceil(b.w / s), h: Math.ceil(b.h / s), c: new Uint8Array(Math.ceil(b.w / s) * Math.ceil(b.h / s)) });
    const pos = (i, j) => ({ x: G.x0 + (i + 0.5) * s, y: G.y0 + (j + 0.5) * s });
    const cell = (p) => [Math.floor((p.x - G.x0) / s), Math.floor((p.y - G.y0) / s)];
    const pass = (i, j) => {
      if (i < 0 || j < 0 || i >= G.w || j >= G.h) return false;
      const k = j * G.w + i;
      if (!G.c[k]) { const q = pos(i, j); G.c[k] = this.walkable(q.x, q.y) ? 1 : 2; }
      return G.c[k] === 1;
    };
    const [si, sj] = cell(from);
    let [ti, tj] = cell(to);
    if (!pass(ti, tj)) {
      let best = null;
      for (let r = 1; r <= 8 && !best; r++) for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !pass(ti + di, tj + dj)) continue;
        if (!best || Math.hypot(di, dj) < best[2]) best = [ti + di, tj + dj, Math.hypot(di, dj)];
      }
      if (!best) return null;
      [ti, tj] = best; to = pos(ti, tj);
    }
    const key = (i, j) => j * G.w + i;
    const open = [[0, si, sj]], gs = new Map([[key(si, sj), 0]]), came = new Map();
    const h = (i, j) => Math.hypot(i - ti, j - tj);
    let found = false, steps = 0;
    while (open.length && steps++ < 20000) {
      let bi = 0;
      for (let n = 1; n < open.length; n++) if (open[n][0] < open[bi][0]) bi = n;
      const [, i, j] = open[bi];
      open[bi] = open[open.length - 1]; open.pop();
      if (i === ti && j === tj) { found = true; break; }
      const gc = gs.get(key(i, j));
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if ((!di && !dj) || !pass(i + di, j + dj)) continue;
        if (di && dj && (!pass(i + di, j) || !pass(i, j + dj))) continue;
        const ng = gc + (di && dj ? 1.41 : 1), k = key(i + di, j + dj);
        if (ng < (gs.has(k) ? gs.get(k) : 1e9)) { gs.set(k, ng); came.set(k, key(i, j)); open.push([ng + h(i + di, j + dj), i + di, j + dj]); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let k = key(ti, tj); k !== key(si, sj); k = came.get(k)) cells.unshift(pos(k % G.w, Math.floor(k / G.w)));
    if (!cells.length) return [to];
    cells[cells.length - 1] = to;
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
    const x = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    const y = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    if (x || y) { this.target = null; this.route = []; const l = Math.hypot(x, y); return { x: x / l, y: y / l }; }
    const st = stickDir();                 // Joystick am Tablet (src/ui/touch.js)
    if (st) { this.target = null; this.route = []; return st; }
    if (this.target) {
      const dx = this.target.x - this.girl.x, dy = this.target.y - this.girl.y, l = Math.hypot(dx, dy);
      if (l < 3) { this.target = this.route.length ? this.route.shift() : null; return this.target ? this.inputDir() : null; }
      return { x: dx / l, y: dy / l };
    }
    return null;
  }
  // Schritt mit Gleiten an Kanten (wie auf den Lichtungen)
  move(a, dx, dy) {
    const len = Math.hypot(dx, dy);
    if (!len) return 0;
    const ux = dx / len, uy = dy / len;
    // steht man schon in einem Hindernis (Ankunft, verschobenes Möbel), darf man frei heraus, statt festzustecken (Andre: Einfrieren)
    const stuck = !this.walkable(a.x, a.y);
    const tryMove = (mx, my) => { if (!stuck && !this.walkable(a.x + mx, a.y + my)) return 0; a.x += mx; a.y += my; return Math.hypot(mx, my); };
    let m = tryMove(dx, dy);
    if (m) return m;
    for (const deg of SLIDE) {
      const r = deg * Math.PI / 180, d = len * Math.cos(r);
      for (const sg of [1, -1]) {
        const c = Math.cos(r * sg), sn = Math.sin(r * sg);
        m = tryMove((ux * c - uy * sn) * d, (ux * sn + uy * c) * d);
        if (m) return m;
      }
    }
    return (dx && tryMove(dx, 0)) || (dy && tryMove(0, dy)) || 0;
  }

  // ---------- Tiere ----------
  // Eier des Elefantenvogels (ab dem 2. Fang), die noch nicht geschlüpft sind: liegen im Nest seines Geheges
  eggsHere() {
    const pen = (this.secNow().pens || []).find((q) => q.sp.includes('ebchick'));
    return pen ? coll.animals.filter((a) => a.sp === 'ebchick' && a.egg).map((a) => ({ ...a, pen })) : [];
  }
  setupEggs() {
    const eggs = this.eggsHere();
    this.eggImgs = [];
    if (!eggs.length) return;
    // im Nest auf dem Erdhügel (pen.nest: Mitte, Höhe), sonst in der Mitte des Geheges
    const pen = eggs[0].pen, xs = pen.poly.map((q) => q[0]), ys = pen.poly.map((q) => q[1]);
    const c = pen.nest ? toW(pen.nest[0], pen.nest[1]) : toW((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2);
    const H = pen.nest ? pen.nest[2] : 0, base = (pen.layer === 2 ? D.pen2 : D.pen0), m = this.S['elephantbird-eggRoll'];
    this.nest = { c, H, pen, tile: pen.nest ? [pen.nest[0], pen.nest[1]] : [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] };
    this.eggImgs = eggs.map((e, i) => {
      const x = c.x + (i - (eggs.length - 1) / 2) * 15, y = c.y + 12 + (i % 2) * 3;   // vor ihr (Tiefe), oben im Nest (Bild)
      const img = this.add.image(x, y - H, 'elephantbird-eggRoll', 0).setScale(1.5 * CS / this.RES).setOrigin(m.FX / m.CW, m.FY / m.CH).setDepth(base + y);
      return { id: e.id, ready: !!e.ready, img, x, y, depth: base + y };
    });
    // die Mutter sitzt darauf (Eier schauen vorn heraus); hop hebt sie auf den Hügel
    const mom = this.animals.find((a) => a.sp === 'elephantbird');
    if (mom) { mom.mode = 'brood'; mom.x = c.x + 6; mom.y = c.y + 8; mom.hop = -H - 8; mom.back = false; mom.mirror = false; mom.frame = Math.random() * 48; }
  }
  setupAnimals() {
    this.aukHall = new AukHall(this, D);
    this.animals = this.animalsHere().map((a, i) => {
      const pen = a.pen, S = SPX[a.sp] || { v: 18 };
      let p;
      if (S.roost && pen.roosts && pen.roosts.length) {
        const r = pen.roosts[i % pen.roosts.length], k = Math.floor(i / pen.roosts.length);
        p = { x: r[0] + k * 9, y: r[1] + k * 3 };
      } else p = this.randomIn(a, pen) || toW(...pen.poly[0]);
      const m = this.makeAnimal(a, p);
      if (pen.hall) this.aukHall.place(m);
      return m;
    });
    // Raubtiergehege (und Sittiche auf den Termitenhügeln): gut die Hälfte sitzt beim Betreten schon oben
    for (const a of this.animals) if (a.S.perch && Math.random() < 0.55) { const q = this.freePerch(a); if (q) this.sitOn(a, q, rand(4, 30)); }
  }
  // ---------- Sitzplätze (Raubtiergehege, pen.perches): Katzen auf dem Fels, Teratorne auf Ästen und Stangen ----------
  freePerch(a) {
    const L = (a.pen.perches || []).filter((q) => q.sp === a.sp && !this.animals.some((o) => o.perch === q));
    return L.length ? L[Math.floor(Math.random() * L.length)] : null;
  }
  sitOn(a, q, t) {
    a.perch = q; a.mode = 'perch'; a.x = q.x; a.y = q.y; a.z = q.z; a.t = t; a.hop = 0; a.frame = 0; a.back = false;
    const r = Math.random();
    a.anim = a.sp === 'smilodon' ? (r < 0.65 ? 'doze' : 'idle') : a.sp === 'parakeet' ? (r < 0.6 ? 'idle' : r < 0.85 ? 'call' : 'sleep') : r < 0.55 ? 'idle' : r < 0.85 ? 'sleep' : 'spreadUp';
  }
  // hinauf: der Teratorn fliegt hin, die Katze läuft zum Fuß des Felsens (q.base) und springt von dort
  goPerch(a, q) {
    a.perch = q;
    if (a.S.flier) { this.hopTo(a, q, 'fly'); return; }
    const b = { x: q.base[0], y: q.base[1] }, path = this.findPath(a, b);
    a.toPerch = q; a.route = path && path.length ? path : [b]; a.mode = 'walk'; a.goal = a.route.shift();
  }
  // herunter (Zeit um oder ein Wunsch: Ivy muss hinkommen, Andre 11.12.2026)
  leavePerch(a) {
    const q = a.perch, g = q.base ? { x: q.base[0], y: q.base[1] } : this.randomIn(a, a.pen) || { x: a.x, y: a.y + 40 };
    a.perch = null;
    this.hopTo(a, { x: g.x, y: g.y, z: 0 }, a.S.flier ? 'fly' : 'walk');
  }
  // Sprung oder Flug im Bogen (mode 'fly'); z: Höhe am Ziel
  hopTo(a, to, anim) {
    a.mode = 'fly'; a.from = { x: a.x, y: a.y, z: a.z || 0 }; a.to = { x: to.x, y: to.y, z: to.z || 0 }; a.ft = 0;
    a.fd = anim === 'fly' ? Math.max(0.9, dist(a, to) / 110) : 0.65; a.flyAnim = anim;
    a.mirror = to.x > a.x; a.back = false; a.frame = 0; a.route = null;
  }
  makeAnimal(a, p) {
    const S = SPX[a.sp] || { v: 18 };
    const img = this.add.image(p.x, p.y, `${a.vk}-idle`, 0).setScale(CS / this.RES * a.size);
    return { ...a, S, x: p.x, y: p.y, img, mode: S.roost ? 'roost' : 'idle', t: rand(0.5, 4), frame: Math.random() * 48, walkAcc: 0,
      back: Math.random() < 0.3, mirror: Math.random() < 0.5, anim: S.roost ? 'sleep' : S.fly ? 'idleGround' : 'idle', hop: 0,
      nameTag: this.friendTag(a.name, a.lv, a.raised) };
  }
  // Namensschild eines Tiers: Name und daneben die Freundschaftsstufe als kleine Herzen (wie im Zoo: „Pip ♥♥“);
  // ab Stufe 4 (darf mit auf die Arche) golden
  // raised: Ziehkind aus der Aufzuchtstation, kleines Ei vor dem Namen (plan.md 7.0c)
  friendTag(name, lv = 0, raised = false) {
    if (!name) return null;
    if (!lv && !raised) return this.sign(0, 0, name, 'name');
    const font = { fontFamily: 'Bahnschrift, Barlow, Segoe UI, sans-serif', fontStyle: 'bold', resolution: 4 };
    const gold = lv >= FRIEND_ARK;
    const nm = this.add.text(0, 0, name, { ...font, fontSize: '9px', color: gold ? '#2C3A44' : '#FFF7EA', ...(gold ? {} : { stroke: '#2C3A44', strokeThickness: 2 }) }).setOrigin(0, 0.5);
    const hr = this.add.text(0, 0, friendHearts(lv), { ...font, fontSize: '8px', color: gold ? '#C0493A' : '#E9876D', ...(gold ? {} : { stroke: '#2C3A44', strokeThickness: 2 }) }).setOrigin(0, 0.5);
    const gap = 2, ew = raised ? 8 : 0, w = ew + nm.width + gap + hr.width;
    nm.setX(-w / 2 + ew); hr.setX(-w / 2 + ew + nm.width + gap);
    const parts = [nm, hr];
    if (raised) parts.push(this.add.graphics().fillStyle(0x2C3A44, 1).fillEllipse(-w / 2 + 2.5, 0.5, 7, 9).fillStyle(0xF2E8D2, 1).fillEllipse(-w / 2 + 2.5, 0.5, 5, 7));
    if (gold) parts.unshift(this.add.graphics().fillStyle(0xF2C14E, 0.95).fillRoundedRect(-w / 2 - 4, -7, w + 8, 14, 4));
    return this.add.container(0, 0, parts).setDepth(D.front + 9).setAlpha(gold ? 1 : 0.85);
  }
  // Fortschritt zur nächsten Freundschaftsstufe: dünner Balken über dem Namensschild, nur wenn Ivy nah ist (wie im Zoo);
  // auf der höchsten Stufe keiner mehr
  friendBar(a, top) {
    const c = a.lv && coll.animals.find((x) => x.id === a.id), frac = c ? friendProgress(c) : null;
    const g = this.girl, near = frac !== null && a.nameTag && a.nameTag.visible && a.img.visible && Math.hypot(g.x - a.x, (g.y - a.y) * 2) < FRIEND_BAR_R;
    if (!near) { if (a.fBar) a.fBar.setVisible(false); return; }
    if (!a.fBar) a.fBar = this.add.graphics();
    const w = 30, x = Math.round(a.x - w / 2), y = Math.round(top - 12);
    a.fBar.clear().setVisible(true).setDepth(D.front + 9);
    a.fBar.fillStyle(0x2C3A44, 0.85).fillRoundedRect(x - 1, y - 1, w + 2, 4, 2);
    if (frac > 0) a.fBar.fillStyle(0xE9876D, 1).fillRoundedRect(x, y, Math.max(3, w * frac), 2, 1);
  }
  okFor(a, x, y) {
    const { tx, ty } = toT(x, y), pen = a.pen;
    if (!inPoly(pen.poly, tx, ty) || inEll(pen.hole, tx, ty)) return false;
    if (!SPX[a.sp].swim && inEll(pen.water, tx, ty)) return false;
    if (pen.hall && !inRect(pen.hall.land, tx, ty)) return false;   // Alk-Halle: zu Fuß nur auf dem Sockel (Wasser und Schollen: src/aukHall.js)
    for (const f of this.penFoot) if (this.inFoot(f, tx, ty)) return false;
    return true;
  }
  randomIn(a, pen) {
    const xs = pen.poly.map((q) => q[0]), ys = pen.poly.map((q) => q[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    // Flusspferd und Landkrokodil: halb so oft ins Wasser
    if (SPX[a.sp].swim && pen.water && Math.random() < 0.5) {
      const L = pen.water.wade;
      if (L && Math.random() < 0.6) {   // Billabong: irgendwo in den Bach (nur auf der Mittellinie, im Gehege)
        for (let n = 0; n < 8; n++) { const i = Math.floor(Math.random() * (L.length - 1)), k = Math.random(), x = L[i][0] + (L[i + 1][0] - L[i][0]) * k, y = L[i][1] + (L[i + 1][1] - L[i][1]) * k;
          if (inPoly(pen.poly, x, y)) return toW(x, y); }
      }
      const [cx, cy, rx, ry] = pen.water.e, r = Math.sqrt(Math.random()) * 0.75, an = Math.random() * 6.283;
      return toW(cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r);
    }
    // Lieblingsplätze vorne (Outback, Andre: auch mit wenigen Tieren sichtbar): meist dorthin, zuerst die freien
    if (pen.favs && Math.random() < 0.7) {
      const free = pen.favs.filter(([x, y]) => !(this.animals || []).some((o) => o !== a && o.goal && Math.hypot(toT(o.goal.x, o.goal.y).tx - x, toT(o.goal.x, o.goal.y).ty - y) < 1.2));
      const L = free.length ? free : pen.favs;
      for (let k = 0; k < 8; k++) {
        const [x, y] = L[Math.floor(Math.random() * L.length)], p = toW(x + rand(-0.6, 0.6), y + rand(-0.6, 0.6));
        if (inPoly(pen.poly, toT(p.x, p.y).tx, toT(p.x, p.y).ty) && this.okFor(a, p.x, p.y)) return p;
      }
    }
    for (let k = 0; k < 40; k++) {
      const p = toW(rand(x0, x1), rand(y0, y1));
      if (this.okFor(a, p.x, p.y)) return p;
    }
    return null;
  }
  inWater(a) { if (a.pen.hall) return a.hz !== 'land'; const { tx, ty } = toT(a.x, a.y); return inEll(a.pen.water, tx, ty) || inWade(a.pen.water, tx, ty); }   // wade: flacher Bach (Billabong), dort schwimmt es auch   // Alk-Halle: auch auf der Scholle (dort keine Wünsche)
  // Bogen nachladen, sobald ein Tier ihn braucht; bis dahin zeigt sheet() Stehen
  wantSheet(key) {
    if (!this.S[key] || this.textures.exists(key) || this.wanted.has(key)) return;
    this.wanted.add(key);
    this.load.once(`filecomplete-svg-${key}`, () => sliceSheet(this.textures.get(key), this.S[key], this.RES));
    this.load.svg(key, `art/${key}.svg`, { scale: sheetRes(key, this.RES, HEAVY_RES) });
    if (!this.load.isLoading()) this.load.start();
  }
  sheet(a, anim) {
    if (HEAVY.has(a.sp)) this.wantSheet(`${a.vk}-${anim}`);
    const has = (n) => this.S[`${a.vk}-${n}`] && this.textures.exists(`${a.vk}-${n}`);
    if (has(anim)) return `${a.vk}-${anim}`;
    const front = anim.replace(/Back$/, '');                  // ohne Rückansicht (Pfeifhase): dieselbe Bewegung von vorn
    if (front !== anim && has(front)) return `${a.vk}-${front}`;
    return `${a.vk}-${anim.endsWith('Back') && has('idleBack') ? 'idleBack' : 'idle'}`;
  }

  // Platz im Gehege möglichst weit weg von den anderen Tieren dort (nach dem Füttern)
  spreadSpot(a) {
    const others = this.animals.filter((o) => o !== a && o.pen.id === a.pen.id);
    let best = null, bd = -1;
    for (let k = 0; k < 10; k++) {
      const p = this.randomIn(a, a.pen);
      if (!p) continue;
      const d = Math.min(...others.map((o) => Math.hypot(o.x - p.x, (o.y - p.y) * 2)), 1e4);
      if (d > bd) { bd = d; best = p; }
    }
    return best;
  }
  updateAnimal(a, dt) {
    const S = a.S;
    if (a.script) { if (!a.holdFrame) a.frame += dt * FPS; return; }   // spielt gerade mit Ivy (playWith)
    if (a.pen.hall) { this.aukHall.update(a, dt); return; }             // Alk-Halle: Sockel, Schollen, Wasser, Tauchen
    if (a.mode === 'roost') { a.anim = 'sleep'; a.frame += dt * FPS; return; }
    if (a.mode === 'brood') { a.anim = 'sit'; a.frame += dt * FPS; return; }   // Elefantenvogel brütet auf seinen Eiern
    if (a.mode === 'perch') {   // oben auf Fels, Ast oder Stange; mit einem Wunsch kommt es herunter, damit Ivy hinkommt (Andre)
      a.frame += dt * FPS; a.t -= dt;
      if (a.t <= 0 || a.need) this.leavePerch(a);
      return;
    }
    if (a.mode === 'fly') {
      a.ft += dt / a.fd;
      const k = Math.min(1, a.ft);
      a.x = a.from.x + (a.to.x - a.from.x) * k; a.y = a.from.y + (a.to.y - a.from.y) * k;
      if (a.from.z !== undefined) a.z = a.from.z + (a.to.z - a.from.z) * k;   // Sitzplätze: Höhe
      a.hop = -Math.sin(Math.PI * k) * (a.flyAnim === 'walk' ? 26 : 70);
      a.anim = a.flyAnim || (a.back ? 'flyBack' : 'fly'); a.frame += dt * FPS;
      if (k >= 1) {
        a.hop = 0; a.flyAnim = null;
        if (a.perch && a.to.z > 0) { this.sitOn(a, a.perch, rand(12, 35)); return; }
        a.z = 0; a.mode = 'idle'; a.t = a.excited ? 999 : rand(3, 8); a.anim = a.S.fly ? 'idleGround' : 'idle';
      }
      return;
    }
    if (a.mode === 'idle') {
      a.t -= dt; a.frame += dt * FPS;
      // wartet aufgeregt am Glas auf das Futter: hüpft auf der Stelle
      if (a.excited && !this.inWater(a) && !a.S.hop && !a.S.calm) { a.hopT = (a.hopT || Math.random() * 3) + dt; a.hop = -Math.abs(Math.sin(a.hopT * 7)) * (a.S.fly ? 2 : 3); }
      if (a.t > 0) return;
      if (a.need && !a.excited) { a.t = 1.5; return; }   // wartet mit seinem Wunsch auf Ivy
      if (S.perch && !a.excited && !a.spread && Math.random() < 0.35) { const q = this.freePerch(a); if (q) { this.goPerch(a, q); return; } }
      const p = a.spread ? this.spreadSpot(a) : this.randomIn(a, a.pen);
      a.hurry = a.spread ? 1.5 : 1; a.spread = false;
      if (!p) { a.t = 2; return; }
      if (S.fly) {
        a.mode = 'fly'; a.from = { x: a.x, y: a.y }; a.to = p; a.ft = 0; a.fd = Math.max(0.8, dist(a, p) / 110);
        a.back = p.y < a.y; a.mirror = a.back ? p.x < a.x : p.x > a.x; a.frame = 0;
        return;
      }
      a.mode = 'walk'; a.goal = p;
      return;
    }
    // laufen (Flusspferd im Wasser: schwimmen)
    const dx = a.goal.x - a.x, dy = a.goal.y - a.y, l = Math.hypot(dx, dy);
    let v = Math.min(l, S.v * (a.hurry || 1) * dt);
    if (S.hop) {   // Känguru: Bild nach der Zeit, vorwärts nur in der Luft (sonst Zeitlupe)
      const H = S.hop, k = a.hurry || 1; a.walkAcc += 12 * H.rate * k * dt;
      const ph = (a.walkAcc / 12) % 1; v = ph > H.air[0] && ph < H.air[1] ? Math.min(l, H.len * H.rate * k / (H.air[1] - H.air[0]) * dt) : 0;
    }
    const nx = l ? a.x + dx / l * v : a.x, ny = l ? a.y + dy / l * v : a.y;
    if (l < 1 && a.route && a.route.length) { a.goal = a.route.shift(); return; }   // nächster Wegpunkt
    if (!this.okFor(a, nx, ny) && a.route && a.route.length && (a.skip = (a.skip || 0) + 1) < 40) {
      // Wegpunkt knapp an einer Pflanze: am Rand entlang zum nächsten
      a.goal = a.route.shift(); return;
    }
    if (l < 1 || (!this.okFor(a, nx, ny))) {
      a.route = null; a.skip = 0;
      if (a.toPerch) {   // am Fuß des Felsens: hinaufspringen (sonst Platz wieder frei)
        const q = a.toPerch; a.toPerch = null;
        if (!a.need && Math.hypot(a.x - q.base[0], a.y - q.base[1]) < 30) { this.hopTo(a, q, 'walk'); return; }
        a.perch = null;
      }
      a.mode = 'idle'; a.t = a.excited ? 999 : rand(3, 9); a.frame = 0; a.hurry = 1;
      if (a.excited) { const kp = this.workers.find((o) => o.keeper); a.back = false; a.anim = 'idle'; if (kp) a.mirror = kp.x > a.x; return; }
      const water = SPX[a.sp].swim && this.inWater(a);
      a.anim = water ? 'float' : S.extra && Math.random() < 0.4 ? S.extra : a.back ? 'idleBack' : 'idle';
      if (a.anim === 'sleep') a.t = rand(12, 25);   // Bärenjunges: rollt sich regelmäßig zu einem richtigen Nickerchen ein
      if (S.fly) a.anim = Math.random() < 0.3 ? 'chatter' : 'idleGround';
      return;
    }
    a.x = nx; a.y = ny;
    a.back = dy < -0.01 * l ? true : dy > 0.01 * l ? false : a.back;
    a.mirror = a.back ? dx < 0 : dx > 0;
    const water = SPX[a.sp].swim && this.inWater(a);
    a.anim = water ? 'swim' : a.back ? 'walkBack' : 'walk';
    const tr = (this.art.figs[a.sp] && this.art.figs[a.sp].TRAVEL) || 40;
    if (!S.hop) a.walkAcc += v / (tr * CS / 12);
    a.frame = water ? a.frame + dt * FPS : a.walkAcc;
  }

  // Bild eines Bogens zeigen; gespiegelt bleibt der Fußpunkt an seiner Stelle (wie auf den Lichtungen)
  show(img, key, frame, mirror) {
    const m = this.S[key];
    if (!m) return;
    if (img.texture.key !== key) img.setTexture(key);
    img.setFrame(((Math.floor(frame) % m.N) + m.N) % m.N);
    img.setOrigin(m.FX / m.CW, m.FY / m.CH);
    img.setFlipX(!!mirror);
    const k = fitRes(img);                                  // große Tiere am Tablet kleiner geladen (texMem.js)
    img.flipOff = mirror ? (2 * m.FX - m.CW) * img.scaleX * this.RES * k : 0;
  }

  // Kittel in der Farbe der Stufe (Laufbahn, plan.md 3b.12b): eigene Ebene über der Figur, gleiche Bewegung
  coatLayer(w, wy) {
    const st = w.researcher && R_LOOKS.includes(w.look) ? stageOf(w.researcher) : 0, key = `wcoat-${w.anim}`;
    if (!(st >= 1 && st <= 3) || !this.S[key] || !this.textures.exists(key)) { if (w.coat) w.coat.setVisible(false); return; }
    if (!w.coat || !w.coat.scene) w.coat = this.add.image(0, 0, key, 0).setScale(w.img.scaleX, w.img.scaleY);
    this.show(w.coat, key, w.frame, w.mirror);
    w.coat.setTint(COAT_TINT[st]).setPosition(w.x + (w.coat.flipOff || 0), w.y + wy).setDepth(w.img.depth + 0.0005)
      .setVisible(w.img.visible).setAlpha(w.img.alpha);
  }

  // ---------- Ablauf ----------
  update(time, deltaMs) {
    const dt = Math.min(0.05, deltaMs / 1000);
    const g = this.girl;
    if (this.amb) this.amb.update(dt);
    if (this.arkHum) this.arkHum.update(dt);
    let moved = 0;
    this.stuckGuard(dt);
    if (!this.panelOpen && !this.leaving) {
      const dir = this.inputDir();
      // Shift halten = rennen (wie in der Wildnis, Andre 26. Dezember 2026: der Umschalter verwirrte); der Knopf schaltet,
      // nach dem Losrennen beendet Stehenbleiben ihn
      if (!this.runOn) this.ranOff = false;
      else if (dir) this.ranOff = true;
      else if (this.ranOff) this.runOn = false;
      this.running = !!dir && (this.keys.SHIFT.isDown || this.runOn);
      const runK = this.running ? RUN_K : 1;
      if (dir) {
        moved = this.move(g, dir.x * SPEED * runK * dt, dir.y * SPEED * runK * dt);
        if (moved < 0.2 && this.target) { this.target = null; this.route = []; }
        if (moved > 0.05) {
          g.back = dir.y < -0.05 ? true : dir.y > 0.05 ? false : g.back;
          if (Math.abs(dir.x) > 0.05) g.mirror = g.back ? dir.x > 0 : dir.x < 0;
          g.anim = g.back ? (this.running ? 'runBack' : 'walkBack') : (this.running ? 'run' : 'walk');
          g.walkAcc += moved / (this.running ? SPEED * RUN_K / (RUN_CADENCE * 12) : SPEED / (CADENCE * 12));
          g.frame = g.walkAcc;
          const sn = Math.floor(g.walkAcc / 6);   // zwei Schritte je Zyklus
          if (sn !== g.stepN) { g.stepN = sn; step(this.groundAt(g)); }
        }
      }
      this.checkDoors();
      this.updateAction();
    } else { this.running = false; this.runOn = false; }
    this.skills.set('run', { icon: 'run', state: this.running ? 'on' : 'ready', p: 1 });
    this.skills.show(!this.panelOpen && !this.leaving);
    this.updateNeeds(dt);
    this.updateGates(dt);
    if (this.aquarium) this.aquarium.update(dt);
    if (this.nursery) this.nursery.update(dt, time);
    if (NEWS.text) this.tellNews();
    if (this.sec.snowGuns) this.updateSnowGuns(dt);
    if (this.sec.chiller) this.updateChiller(dt);
    if (moved <= 0.05) {
      if (g.hold) { g.frame = g.loop ? g.frame + dt * FPS : Math.min(g.frame + dt * FPS, (this.S[`${this.gk}-${g.anim}`] || { N: 1 }).N - 1); }
      else {
        if (g.anim !== 'idle' && g.anim !== 'idleBack') { g.anim = g.back ? 'idleBack' : 'idle'; g.frame = 0; }
        g.frame += dt * FPS;
      }
    }
    this.show(g.img, `${this.gk}-${g.anim}`, g.frame, g.mirror);
    const gz = this.heightAt(g.x, g.y);   // auf Treppe und Sockel der Alk-Halle höher
    g.img.setPosition(g.x + (g.img.flipOff || 0), g.y + (g.lift || 0) - gz).setDepth(this.girlDepth());
    // vor dem Riesenbildschirm schaut die Kamera sanft etwas hoch, damit man den ganzen Film sieht (plan.md 8d.4)
    let look = 0;
    if (this.sec.film) {
      const F = this.sec.film, q = toT(g.x, g.y), mx = (F.a[0] + F.b[0]) / 2;
      const d = Math.hypot(Math.max(0, Math.abs(q.tx - mx) - 2.5), q.ty - F.a[1] - 2.5);
      look = 90 * (1 - Math.min(1, Math.max(0, d - 1.5) / 3));
      // Noah freut sich über den Film: nur ein einziges Mal (Andre 11.12.2026: einmal reicht), Sprechblase, kein Funkspruch
      if (look > 60 && !this.noahSaid) {
        const nw = this.workers.find((o) => o.look === 'ez');
        if (nw) { this.noahSaid = true; if (tellOnce('noahFilm')) this.say(nw, t('noahFilm'), 5200, 'left'); }   // links neben ihm, nicht vor dem Film (Andre 11.12.2026)
      }
    }
    this.filmLook = (this.filmLook || 0) + (look - (this.filmLook || 0)) * Math.min(1, dt * 3);
    this.camPt.setPosition(g.x, g.y - 40 - gz * 0.5 - this.filmLook);

    for (const w of this.workers) {
      if (w.guide) this.updateGuide(w, dt); else this.updateWorker(w, dt);
      this.show(w.img, `w${w.look}-${w.anim}`, w.frame, w.mirror);
      const wp = this.penOf(w);   // wer im Gehege ist (Pflegerin, Forscher), steht hinter dem Glas
      const wy = (w.jy || 0) - this.heightAt(w.x, w.y);
      w.img.setPosition(w.x + (w.img.flipOff || 0), w.y + wy).setDepth(wp && !wp.room ? (wp.layer === 2 ? D.pen2 : D.pen0) + w.y : this.roomDepth(w));
      this.coatLayer(w, wy);
      if (w.nameTag) w.nameTag.setPosition(w.x, w.y - NAME_Y + wy);
      if (w.bub && w.bub.side === 'left') w.bub.setPosition(w.x - 22, w.y - 50 + wy);
      else if (w.bub) w.bub.setPosition(w.x, w.y - (w.nameTag ? NAME_Y + 10 : 84) + wy + (w.bub.bob ? Math.sin(time / 180) * 2 : 0));
    }
    this.checkHatch();
    if (this.arr) this.updateArrival(dt);
    if (this.film) this.film.update(dt);
    for (const a of this.animals) {
      if (a.follow) this.followIvy(a, dt); else if (!this.updateFriend(a, dt)) this.updateAnimal(a, dt);
      // Tiere im Gehege rufen ab und zu (alle 12–30 s, leiser je weiter weg; Schildkröte und Skink nicht, Zischen ist Abwehr)
      const snd = a.sp !== 'tortoise' && a.sp !== 'skink' && ANIMAL_SOUND[a.sp];
      if (snd && (a.sndT = (a.sndT ?? 3 + Math.random() * 15) - dt) <= 0) { callAt(this, snd, a, { vol: 0.6, detune: CALL_DETUNE[a.sp] || 0 }); a.sndT = (a.sp === 'elephantbird' || a.sp === 'mammoth' || a.sp === 'rhino' || a.sp === 'deer' || a.sp === 'teratorn' || a.sp === 'thunderbird' ? 40 : 12) + Math.random() * 18; }   // große Rufe seltener
      // Schwimmbilder (Flusspferd) gibt es nur von vorn: nach hinten wie von vorn spiegeln, sonst schwimmt es rückwärts
      // Ohne Rückansicht (Alk, Pfeifhase …) zeigt sheet() die Bewegung von vorn: dann ebenso umgekehrt spiegeln, sonst liefen sie
      // rückwärts (Andre, 11. Dezember 2026, auf der Arche)
      const key = this.sheet(a, a.anim);
      const frontOnly = a.back && (a.anim === 'swim' || a.anim === 'float' || a.anim === 'dive' || (a.anim.endsWith('Back') && !key.endsWith('Back')));
      this.show(a.img, key, a.frame, frontOnly ? !a.mirror : a.mirror);
      const base = this.animalDepth(a);
      const az = a.z || 0;   // Alk-Halle: Höhe über dem Steg (Sockel, Scholle, Wasser)
      a.img.setPosition(a.x + (a.img.flipOff || 0), a.y + a.hop - az).setDepth(base);
      if (a.pen.hall) a.img.setAngle(a.ang || 0);
      const top = a.y + a.hop - az - a.img.displayHeight * a.img.originY * 0.8 - 4;
      if (a.nameTag) a.nameTag.setPosition(a.x, top);
      this.friendBar(a, top);
      if (a.bub) a.bub.setPosition(a.x, top - (a.nameTag ? 22 : 12) + Math.sin(time / 300 + a.id) * 1.5);
    }
  }

  // ---------- Verschlossene Tür (Aufzuchtstation, plan.md 7.0c) ----------
  locked(kind) { return kind === 'nursery' && !nurseryOpen(); }
  lockedNear() {
    const { tx, ty } = toT(this.girl.x, this.girl.y);
    return this.sec.doors.find((d) => d.lock && this.locked(d.lock) && Math.hypot(tx - (d.zone[0] + d.zone[2]) / 2, ty - (d.zone[1] + d.zone[3]) / 2) < 1.6) || null;
  }
  // Freischalten (Andre, 12. Dezember 2026): Tafel mit Bild, die den Raum kurz erklärt, „Freischalten · 60“ und „Später“;
  // zu wenig Wissen: die Tafel kommt trotzdem, beim Freischalten nur ein Hinweis
  unlockDoor() {
    this.panelOpen = true; this.target = null; setAction(null);
    const done = () => { if (this.keys) for (const k of Object.values(this.keys)) k.reset && k.reset(); this.time.delayedCall(150, () => { this.panelOpen = false; }); };
    let first = null;
    confirmBox({ title: t('nurseryUnlockTitle'), text: t('nurseryUnlockText', NURSERY_PRICE), yes: `${t('nurseryUnlockYes')} · ${NURSERY_PRICE}`, no: t('nurseryUnlockNo'), img: 'art/card-nursery.svg' }, () => {
      if (coll.wissen < NURSERY_PRICE) this.noteToast(t('nurseryPoor', NURSERY_PRICE));
      else if ((first = unlockNursery()) !== false) {
        this.wissen.set(coll.wissen);
        for (const G of this.gates) if (G.lockG) { G.lockG.destroy(); G.lockG = null; }
        sfx('success_2', { group: 'success' });
        this.noteToast(first && first.sp ? t(isEgg(first) ? 'nurseryFirstEgg' : 'nurseryFirstYoung', t(`name_${first.sp}`)) : t('nurseryOpened'), first && first.sp ? t('nurseryOpened') : '');
      }
      done();
    }, done);
  }
  // Hildes Satz zur Station: sichtbar in der Nähe → Sprechblase; nach NEWS_WAIT ohne Treffen → Zettel
  tellNews() {
    if (this.panelOpen || this.phase !== 'play') return;
    const k = this.workers && this.workers.find((w) => w.keeper && w.img.visible);
    if (k && Math.hypot(k.x - this.girl.x, k.y - this.girl.y) < 260) { this.say(k, NEWS.text, 6000); NEWS.text = null; return; }
    if (Date.now() - NEWS.at > NEWS_WAIT) { this.noteToast(NEWS.text, t('keeperName')); NEWS.text = null; }
  }
  // kurzer Zettel oben in der Mitte (wie eine Erkenntnis)
  noteToast(text, small = '') {
    const el = document.createElement('div');
    el.className = 'insight';
    el.innerHTML = `${small ? `<small>${small}</small>` : ''}<b>${text}</b>`;
    document.getElementById('ui').append(el);
    setTimeout(() => el.classList.add('out'), 3400);
    setTimeout(() => el.remove(), 3900);
  }

  checkDoors() {
    const { tx, ty } = toT(this.girl.x, this.girl.y);
    const d = this.sec.doors.find((q) => !(q.lock && this.locked(q.lock)) && tx >= q.zone[0] - 0.05 && tx <= q.zone[2] + 0.05 && ty >= q.zone[1] - 0.05 && ty <= q.zone[3] + 0.05);
    if (!d) { this.armed = true; return; }
    if (!this.armed) return;
    this.leaving = true;
    this.target = null;
    removeAction();
    if (!d.label && !d.gate) sfx('door');     // Tür ohne Schleuse; Schleusentore klingen schon beim Aufgehen (updateGates)
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => { this.keepTextures = true; this.scene.restart({ section: d.to, from: this.secId }); });
  }

  // Aktion: am Holo-Globus planen (Höhle); Abflug und Pinnwand sind Stellen (sec.spots), der Abflug ist der Landekreis
  updateAction() {
    const g = this.girl, { tx, ty } = toT(g.x, g.y);
    let near = null;
    // Wunsch eines Tiers: Ivy steht im selben Gehege nah dabei
    const inPen = this.penOfGirl();
    if (inPen) {
      let best = 56;
      for (const a of this.animals) if (a.need && a.pen.id === inPen.id) { const d = Math.hypot(a.x - g.x, (a.y - g.y) * 1.6); if (d < best) { best = d; near = { tag: 'need', a, label: `act_${a.need}`, icon: a.need === 'pet' ? 'heart' : a.need === 'play' ? 'ball' : 'food' }; } }
    }
    if (!near && this.nursery) near = this.nursery.near();   // Junges in der Aufzuchtstation: pflegen
    if (!near && this.lockedNear()) near = { tag: 'unlock', label: 'actUnlock', icon: 'lock' };   // verschlossene Tür (Aufzuchtstation)
    const plan = this.room.find((o) => o.tag === 'plan');
    if (near) { /* Wunsch geht vor */ } else
    if (plan) { const f = plan.foot, cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2; if (Math.hypot(tx - cx, ty - cy) < 2.4) near = { tag: 'plan', label: 'actPlan', icon: 'scanner' }; }
    // Stellen ohne etwas zu tun (spotOff, z. B. Kartentisch ohne Crew): weder Schild noch Aktion
    for (const sp of this.sec.spots || []) {
      const off = this.spotOff(sp);
      if (sp.signObj && sp.signObj.visible === off) sp.signObj.setVisible(!off);
      if (!off && !near && Math.hypot(tx - sp.at[0], ty - sp.at[1]) < sp.r) near = sp;
    }
    // Holo-Tafel einer geretteten Art: Tiere ansehen, einzelne abgeben
    for (const h of this.room) {
      if (near || !h.tag || !h.tag.startsWith('holo-') || !h.cond || !h.cond.owned || !h.foot) continue;
      const cx = (h.foot[0] + h.foot[2]) / 2, cy = (h.foot[1] + h.foot[3]) / 2;
      if (Math.hypot(tx - cx, ty - cy) < 1.6) near = { tag: 'holo', sp: h.cond.sp, label: 'actHolo', icon: 'scanner' };
    }
    setAction(near ? { label: near.label, active: true, icon: near.icon } : null, () => { this.actionQueued = true; });
    const K = Phaser.Input.Keyboard.JustDown;
    const go = this.actionQueued || K(this.keys.E) || K(this.keys.SPACE);
    this.actionQueued = false;
    if (near && go) {
      if (near.tag === 'need') this.doNeed(near.a);
      else if (near.tag === 'young') this.nursery.open(near.o);
      else if (near.tag === 'unlock') this.unlockDoor();
      else if (near.tag === 'holo') this.openHolo(near.sp);
      else this.useSpot(near);
    }
  }
  // Stelle aus sec.spots benutzen (Q, Abflug, Pinnwand)
  useSpot(near) {
    if (near.tag === 'q') this.openQ();
    else if (near.tag === 'fishbook') openBook(3);
    else this.openPlan(near.tag === 'pin' ? 'board' : near.tag);
  }
  // Tiefe eines Tiers: in seinem Gehege (Ebene 0 oder 2), Flughunde am Ast
  // Gehege im Raum (room: Bärenhöhle vor dem Gang): zwischen den Scheiben und Ivy einsortiert
  animalDepth(a) { return a.mode === 'roost' ? this.roostDepth : a.pen.room ? this.roomDepth(a) : (a.pen.layer === 2 ? D.pen2 : D.pen0) + a.y; }
  // ---------- Bedürfnisse (plan.md 7.0) ----------
  // Ab und zu wünscht sich ein sichtbares Tier etwas: Blase über ihm (Herz = streicheln, Futterstücke = füttern), höchstens
  // eins je Gehege. Nicht schlafende Flughunde, nicht im Wasser, nicht während Hilde füttert. Nach einer Minute vergeht der
  // Wunsch ohne Folgen (das Tier darf später wieder).
  updateNeeds(dt) {
    for (const a of this.animals) if (a.need && (a.needT -= dt) <= 0) this.clearNeed(a);
    if (this.panelOpen || (this.needT = (this.needT ?? rand(2, 4)) - dt) > 0) return;
    this.needT = rand(6, 12);
    for (const pen of this.sec.pens) {
      if (this.animals.some((a) => a.need && a.pen.id === pen.id) || Math.random() < 0.35) continue;
      const list = this.animals.filter((a) => a.pen.id === pen.id && !a.S.roost && a.mode !== 'brood' && !a.excited && a.mode !== 'fly' && !this.inWater(a) && needOpen(a.id));
      if (!list.length) continue;
      // der benannte Freund wünscht sich öfter etwas (so wächst die Freundschaft, plan.md Freundschaftsstufen)
      const friend = list.find((x) => x.name);
      const a = friend && Math.random() < 0.6 ? friend : list[Math.floor(Math.random() * list.length)];
      // Spielen: Flusspferd nur mit Teich im Gehege
      const kinds = NEEDS.filter((k) => k !== 'play' || a.sp !== 'hippo' || a.pen.water);
      a.need = kinds[Math.floor(Math.random() * kinds.length)]; a.needT = 60;
      a.bub = this.needBubble(a.need);
    }
  }
  needBubble(kind) {
    const g = this.add.graphics();
    g.fillStyle(0xFFF7EA, 0.97).fillRoundedRect(-11, -10, 22, 18, 5).fillTriangle(-3, 7, 3, 7, 0, 12);
    g.lineStyle(1.5, 0x2C3A44, 0.9).strokeRoundedRect(-11, -10, 22, 18, 5);
    if (kind === 'pet') g.fillStyle(0xE9876D, 1).fillCircle(-2.6, -2.6, 3.2).fillCircle(2.6, -2.6, 3.2).fillTriangle(-5.7, -1.6, 5.7, -1.6, 0, 4.4);
    else if (kind === 'play') g.fillStyle(0x4A90C8, 1).fillCircle(0, -1, 5).fillStyle(0xFFF7EA, 1).fillRect(-5, -2, 10, 2).fillStyle(0xE8B84E, 1).fillCircle(0, -1, 1.6);
    else [[-5, 0, 0xE9876D], [0, -4, 0xE8B84E], [5, 0, 0x5E9B5A]].forEach(([x, y, c]) => g.fillStyle(c, 1).fillPoints([{ x, y: y - 3 }, { x: x + 3, y }, { x, y: y + 3 }, { x: x - 3, y }], true));
    const c = this.add.container(0, 0, [g]).setDepth(D.front + 10).setScale(0);
    this.tweens.add({ targets: c, scale: 1, duration: 260, ease: 'Back.out' });
    return c;
  }
  clearNeed(a) {
    a.need = null;
    if (a.bub) { const b = a.bub; a.bub = null; this.tweens.add({ targets: b, scale: 0, duration: 160, onComplete: () => b.destroy() }); }
  }
  // Ivy erfüllt den Wunsch: zum Tier drehen, greifen; das Tier freut sich (hüpft, Herzen oder es frisst)
  doNeed(a) {
    const g = this.girl, kind = a.need;
    this.panelOpen = true; this.target = null; setAction(null);
    g.back = false; g.mirror = a.x < g.x; g.anim = 'reach'; g.frame = 0; g.hold = true; g.loop = false;
    a.script = true; a.mode = 'idle'; a.t = 999; a.back = false; a.mirror = g.x > a.x; a.anim = 'idle'; a.hop = 0;
    if (a.z && !a.pen.hall) { a.z = 0; a.perch = null; a.toPerch = null; }   // war gerade auf dem Weg vom Sitzplatz herunter
    this.clearNeed(a);
    // Spielen: bricht das Spiel ab (Fehler) oder hängt es, geht es nach höchstens 15 s trotzdem weiter, sonst stünde Ivy für immer
    if (kind === 'play') {
      const guard = new Promise((r) => this.time.delayedCall(15000, r));
      Promise.race([this.playWith(a).catch((e) => console.error('[play]', a.sp, e)), guard]).then(() => { if (a.script) this.needDone(a, kind); });
      return;
    }
    const hand = this.handOf(g);
    if (kind === 'feed') {
      for (let n = 0; n < 3; n++) {
        const bit = this.add.rectangle(hand.x, hand.y, 4, 4, [0xE9876D, 0xE8B84E, 0x5E9B5A][n]).setAngle(45).setDepth(D.front - 1);
        const to = { x: a.x + rand(-6, 6), y: a.y - (a.z || 0) + rand(-3, 3) }, o = { k: 0 };
        this.tweens.add({ targets: o, k: 1, delay: 380 + n * 90, duration: 360, onUpdate: () => bit.setPosition(hand.x + (to.x - hand.x) * o.k, hand.y + (to.y - hand.y) * o.k - Math.sin(Math.PI * o.k) * 14),
          onComplete: () => this.tweens.add({ targets: bit, alpha: 0, delay: 500, duration: 300, onComplete: () => bit.destroy() }) });
      }
    }
    this.time.delayedCall(900, () => this.needDone(a, kind));
  }
  handOf(g) { return { x: g.x + (g.mirror ? 12.8 : -12.8) * CS, y: g.y - 42 * CS - this.heightAt(g.x, g.y) }; }
  // Wunsch erfüllt: Freude (eigene Bewegung, sonst zwei Hüpfer), Herzen, Wissen, beim ersten Mal die Erkenntnis, dann Namensfrage
  needDone(a, kind) {
    const g = this.girl, S = a.S;
    g.hold = false; g.loop = false; g.anim = 'idle'; g.frame = 0;
    a.script = false; a.holdFrame = false; a.mode = 'idle'; a.frame = 0; a.joyT = 3;
    const water = this.inWater(a);
    if (kind === 'feed' && S.extra && S.extra !== 'sun' && S.extra !== 'doze' && S.extra !== 'sleep') { a.anim = S.extra; a.t = rand(3, 5); }
    else if (!water && this.S[`${a.vk}-joy`]) { a.anim = 'joy'; a.t = 24 / FPS; }
    else {
      a.anim = water ? 'float' : 'idle'; a.t = rand(3, 5);
      const o = { k: 0 };
      if (!water) this.tweens.add({ targets: o, k: 2, duration: 640, onUpdate: () => { a.hop = -Math.abs(Math.sin(Math.PI * o.k)) * 8; }, onComplete: () => { a.hop = 0; } });
    }
    for (let n = 0; n < 3; n++) this.heart(a.x + rand(-10, 10), a.y - (a.z || 0) - a.img.displayHeight * a.img.originY * 0.7, n * 140);
    if (a.sp === 'dodo') callAt(this, 'dodo', a);
    const res = fulfillNeed(a.id, kind);
    if (res) {
      const cam = this.cameras.main, wv = cam.worldView;
      this.wissen.spark((a.x - wv.x) * cam.zoom, (a.y - (a.z || 0) - 70 - wv.y) * cam.zoom, res.n);
      if (res.first) this.insightToast(a.sp, kind);
      if (res.up) this.friendUp(a, res.up, res.first ? 1700 : 300);
    }
    this.time.delayedCall(res && res.first ? 1600 : 1000, () => {
      if (shouldAskName(a.sp) && this.animals.includes(a)) this.askName(a);
      else this.panelOpen = false;
    });
  }

  // ---------- Spielen: je Art ein kleines Spiel aus vorhandenen Bewegungen (plan.md 7.0) ----------
  wait(ms) { return new Promise((r) => this.time.delayedCall(ms, r)); }
  // eine Bewegung einmal ganz abspielen (rückwärts: von hinten nach vorn), bleibt auf dem letzten Bild stehen
  playOnce(a, anim, back = false) {
    const N = (this.S[`${a.vk}-${anim}`] || { N: 1 }).N;
    a.anim = anim; a.holdFrame = true; a.frame = back ? N - 1 : 0;
    return new Promise((r) => this.tweens.add({ targets: a, frame: back ? 0 : N - 1, duration: N / FPS * 1000, onComplete: r }));
  }
  loopAnim(a, anim, ms) { a.anim = anim; a.holdFrame = false; a.frame = 0; return this.wait(ms); }
  // Tier läuft zu p (Weltpunkt); Flusspferd schwimmt im Wasser; run als Name: diese Gangart (Donnervogel: 'stomp')
  walkTo(a, p, v = 40, run = false) {
    const from = { x: a.x, y: a.y }, d = dist(from, p);
    if (d < 1) return Promise.resolve();
    a.holdFrame = true;
    const F = this.art.figs[a.sp], tr = (F && (run === 'stomp' ? F.STOMP_TRAVEL : F.TRAVEL)) || 40, o = { k: 0 };
    let last = { x: a.x, y: a.y };
    return new Promise((r) => this.tweens.add({ targets: o, k: 1, duration: d / v * 1000, onUpdate: () => {
      a.x = from.x + (p.x - from.x) * o.k; a.y = from.y + (p.y - from.y) * o.k;
      const dx = p.x - from.x, dy = p.y - from.y;
      a.back = dy < -0.01 * d; a.mirror = a.back ? dx < 0 : dx > 0;
      const water = SPX[a.sp].swim && this.inWater(a);
      a.anim = water ? 'swim' : a.carry ? 'carry' : `${typeof run === 'string' ? run : run ? 'run' : 'walk'}${a.back ? 'Back' : ''}`;
      if (water) a.frame += 0.5; else { a.walkAcc += this.gait(a, dist(last, a), tr); a.frame = a.walkAcc; }
      last = { x: a.x, y: a.y };
    }, onComplete: r }));
  }
  // Bilder für ein Wegstück der Länge moved: nach der Strecke (TRAVEL); Tiere, die in Sätzen hüpfen (SPX.hop, Känguru), nach der
  // Zeit, mindestens im Satz-Takt (sonst Zeitlupe, Andre 18. Dezember 2026)
  gait(a, moved, tr = (this.art.figs[a.sp] && this.art.figs[a.sp].TRAVEL) || 40) {
    const byWay = moved / (tr * CS / 12), H = SPX[a.sp] && SPX[a.sp].hop;
    return H ? Math.max(byWay, 12 * H.rate * this.game.loop.delta / 1000) : byWay;
  }
  // ein freier Punkt im Gehege des Tiers, etwa r vom Mittelpunkt c entfernt
  spotNear(a, c, r0, r1, pref = null) {
    for (let k = 0; k < 30; k++) {
      const an = pref !== null && k < 12 ? pref + rand(-0.6, 0.6) : Math.random() * Math.PI * 2, r = rand(r0, r1);
      const p = { x: c.x + Math.cos(an) * r, y: c.y + Math.sin(an) * r * 0.5 };
      if (this.okFor(a, p.x, p.y)) return p;
    }
    return null;
  }
  // kleines Spielzeug, liegt im Gehege (Tiefe wie die Tiere)
  toy(kind, x, y) {
    const g = this.add.graphics();
    if (kind === 'ball') g.fillStyle(0xE9876D, 1).fillCircle(0, -4, 4.5).fillStyle(0xFFF7EA, 1).fillRect(-4.5, -5, 9, 1.8);
    else if (kind === 'snowball') g.fillStyle(0xC9D6DC, 1).fillCircle(0.8, -4.2, 5.2).fillStyle(0xFFFFFF, 1).fillCircle(0, -5, 5).fillStyle(0xE4EBEE, 1).fillCircle(1.6, -3.6, 2.4);
    else if (kind === 'fruit') g.fillStyle(0xE8B84E, 1).fillCircle(0, -3.5, 3.6).fillStyle(0x5E9B5A, 1).fillTriangle(0, -7, 3, -9, 1, -6);
    else if (kind === 'hay') g.fillStyle(0xC9A85A, 1).fillEllipse(0, -3, 13, 6).fillStyle(0xE2C57A, 1).fillEllipse(-1, -4.5, 8, 3.5).lineStyle(1.2, 0xB8954A, 1).lineBetween(-6, -4, -9, -7).lineBetween(5, -4, 8, -7);
    else if (kind === 'fish') g.fillStyle(0xB4BEBA, 1).fillEllipse(0, -4, 12, 5).fillTriangle(5, -4, 9, -7, 9, -1).fillStyle(0x6E7E78, 1).fillEllipse(0, -5.2, 10, 1.6).fillStyle(0x2A2E22, 1).fillCircle(-4, -4.4, 0.8);
    else if (kind === 'melon') g.fillStyle(0x4E8A3E, 1).fillCircle(0, -5, 5.6).fillStyle(0x8CC06A, 1).fillRect(-4.6, -6.4, 9.2, 1.4).fillRect(-3.6, -9.2, 7.2, 1.2).fillRect(-3.6, -3.4, 7.2, 1.2).fillStyle(0xFFFFFF, 0.35).fillCircle(-2, -7.4, 1.4);
    else if (kind === 'light') g.fillStyle(0xFFF2B8, 0.55).fillEllipse(0, 0, 18, 8).fillStyle(0xFFFFFF, 0.6).fillEllipse(0, 0, 8, 3.5);
    g.setPosition(x, y);
    return g;
  }
  toyDepth(t, a) { t.setDepth((a.pen.room ? 0 : a.pen.layer === 2 ? D.pen2 : D.pen0) + t.y + (t.light ? -8 : 1)); }
  // Notenzeichen steigen auf (Pfeifen mit dem Rekorder, Nachpfeifen des Papageis)
  notes(x, y, n, col = 0x2C3A44) {
    for (let k = 0; k < n; k++) {
      const g = this.add.graphics().fillStyle(col, 1).fillEllipse(0, 0, 5, 3.6).fillRect(1.6, -9, 1.4, 9).setPosition(x, y).setDepth(D.front + 9).setAlpha(0);
      this.tweens.add({ targets: g, alpha: { from: 1, to: 0 }, y: y - 30, x: x + rand(-12, 12), delay: k * 260, duration: 1200, onComplete: () => g.destroy() });
    }
  }
  async playWith(a) {
    const g = this.girl, hand = () => this.handOf(g);
    const sp = a.sp;
    if (sp === 'dodo') {
      // Frucht rollen, der Dodo watschelt hinterher und pickt sie auf
      const p = this.spotNear(a, a, 50, 80, Math.atan2(a.y - g.y, a.x - g.x)) || { x: a.x + 30, y: a.y };
      const f = this.toy('fruit', hand().x, hand().y); this.toyDepth(f, a);
      await new Promise((r) => this.tweens.add({ targets: f, x: p.x, y: p.y, duration: 900, ease: 'Quad.out', onUpdate: () => this.toyDepth(f, a), onComplete: r }));
      await this.walkTo(a, { x: p.x - (p.x > a.x ? 10 : -10), y: p.y }, 34);
      a.mirror = p.x > a.x; await this.loopAnim(a, 'eat', 1300);
      f.destroy();
    } else if (sp === 'rail') {
      // Fangen: ein Bogen um Ivy, zurück, hecheln
      const pts = [];
      for (let k = 0; k < 6; k++) { const an = Math.atan2(a.y - g.y, a.x - g.x) + k * 1.05, p = { x: g.x + Math.cos(an) * 70, y: g.y + Math.sin(an) * 35 }; if (this.okFor(a, p.x, p.y)) pts.push(p); }
      for (const p of pts) await this.walkTo(a, p, 120, true);
      await this.walkTo(a, this.spotNear(a, g, 28, 40) || a, 60, true);
      a.mirror = g.x > a.x; a.back = false; await this.loopAnim(a, 'pant', 1400);
    } else if (sp === 'tortoise') {
      // Verstecken: in den Panzer, Ivy klopft zweimal, sie schaut wieder heraus
      await this.playOnce(a, 'hide');
      await this.wait(500);
      for (let k = 0; k < 2; k++) { g.anim = 'reach'; g.frame = 0; this.knock(a); await this.wait(420); }
      await this.wait(400);
      await this.playOnce(a, 'hide', true);
    } else if (sp === 'skink') {
      // Lichtfleck vom Spiegel: der Skink schleicht hinterher und springt darauf
      g.anim = 'reach'; g.frame = 0;
      const l = this.toy('light', a.x + 26, a.y - 4); l.light = true; this.toyDepth(l, a);
      for (let k = 0; k < 3; k++) {
        const p = this.spotNear(a, a, 34, 54) || { x: a.x + 20, y: a.y };
        await new Promise((r) => this.tweens.add({ targets: l, x: p.x, y: p.y, duration: 500, ease: 'Sine.inOut', onUpdate: () => this.toyDepth(l, a), onComplete: r }));
        await this.walkTo(a, { x: p.x - (p.x > a.x ? 14 : -14), y: p.y }, 34);
        await this.wait(250);
      }
      const o = { k: 0 }, from = { x: a.x, y: a.y };
      await new Promise((r) => this.tweens.add({ targets: o, k: 1, duration: 360, onUpdate: () => { a.x = from.x + (l.x - from.x) * o.k; a.y = from.y + (l.y - from.y) * o.k; a.hop = -Math.sin(Math.PI * o.k) * 14; }, onComplete: r }));
      a.hop = 0; this.tweens.add({ targets: l, alpha: 0, duration: 300, onComplete: () => l.destroy() });
    } else if (sp === 'lemur') {
      // Sonnentanz: Ivy streckt die Arme, der Lemur macht es nach, dann hüpft er um sie herum
      g.anim = 'reach'; g.frame = 0;
      a.mirror = g.x > a.x; await this.loopAnim(a, 'sun', 1900);
      for (let k = 0; k < 3; k++) {
        const an = Math.atan2(a.y - g.y, a.x - g.x) + 1.4, p = { x: g.x + Math.cos(an) * 44, y: g.y + Math.sin(an) * 22 };
        if (!this.okFor(a, p.x, p.y)) break;
        const o = { k: 0 }, from = { x: a.x, y: a.y };
        a.mirror = p.x > a.x; a.anim = 'joy'; a.holdFrame = false;
        await new Promise((r) => this.tweens.add({ targets: o, k: 1, duration: 420, onUpdate: () => { a.x = from.x + (p.x - from.x) * o.k; a.y = from.y + (p.y - from.y) * o.k; a.hop = -Math.sin(Math.PI * o.k) * 10; }, onComplete: r }));
      }
      a.hop = 0;
    } else if (sp === 'hippo') {
      // Ball in den Teich, es taucht ab und kommt mit dem Ball auf dem Kopf wieder hoch
      const W = a.pen.water.e, c = toW(W[0], W[1]), an = Math.atan2(a.y - c.y, a.x - c.x);
      const wp = toW(W[0] + Math.cos(an) * W[2] * 0.45, W[1] + Math.sin(an) * W[3] * 0.45);
      const b = this.toy('ball', hand().x, hand().y); this.toyDepth(b, a);
      const from = hand(), o = { k: 0 };
      await new Promise((r) => this.tweens.add({ targets: o, k: 1, duration: 800, onUpdate: () => { b.setPosition(from.x + (wp.x - from.x) * o.k, from.y + (wp.y - from.y) * o.k - Math.sin(Math.PI * o.k) * 40); this.toyDepth(b, a); }, onComplete: r }));
      this.tweens.add({ targets: b, y: b.y + 1.5, yoyo: true, repeat: -1, duration: 500 });
      await this.walkTo(a, { x: wp.x + (wp.x > a.x ? -18 : 18), y: wp.y + 4 }, 30);
      await this.playOnce(a, 'dive');
      b.setVisible(false);
      await this.wait(700);
      a.x = wp.x; a.y = wp.y;
      await this.playOnce(a, 'dive', true);
      this.tweens.killTweensOf(b);
      b.setVisible(true);
      a.anim = 'float'; a.holdFrame = false;
      const top = () => ({ x: a.x, y: a.y - a.img.displayHeight * a.img.originY * 0.55 });
      const t0 = this.time.now;
      while (this.time.now - t0 < 1400) { const q = top(); b.setPosition(q.x, q.y).setDepth(a.img.depth + 1); await this.wait(30); }
      this.tweens.add({ targets: b, alpha: 0, duration: 300, onComplete: () => b.destroy() });
    } else if (sp === 'quinkana') {
      // Fisch zuwerfen: es dreht sich zu Ivy, schnappt ihn aus der Luft und freut sich
      a.back = false; a.mirror = g.x > a.x;
      const head = () => ({ x: a.x + (a.mirror ? 70 : -70) * CS, y: a.y - 20 * CS });
      const f = this.toy('fish', hand().x, hand().y); this.toyDepth(f, a);
      const from = hand(), o = { k: 0 };
      await new Promise((r) => this.tweens.add({ targets: o, k: 1, duration: 700, onUpdate: () => { const to = head(); f.setPosition(from.x + (to.x - from.x) * o.k, from.y + (to.y - from.y) * o.k - Math.sin(Math.PI * o.k) * 46); f.setDepth(a.img.depth + 1); }, onComplete: r }));
      f.destroy();
      await this.loopAnim(a, 'eat', 900);
      await this.loopAnim(a, 'joy', 1000);
    } else if (sp === 'meiolania') {
      // Melone: Ivy rollt sie hin, die Hornschildkröte senkt den Kopf und stupst sie mit den Hörnchen zurück, dann Freude
      a.back = false; a.mirror = g.x > a.x;
      const nose = () => ({ x: a.x + (a.mirror ? 46 : -46) * CS, y: a.y + 2 });
      const m = this.toy('melon', hand().x, hand().y); this.toyDepth(m, a);
      const roll = (to, ms) => new Promise((r) => this.tweens.add({ targets: m, x: to.x, y: to.y, angle: m.angle + (to.x > m.x ? 360 : -360), duration: ms, ease: 'Quad.out', onUpdate: () => this.toyDepth(m, a), onComplete: r }));
      await roll(nose(), 1100);
      await this.loopAnim(a, 'stare', 500);
      const back = { x: g.x + (g.x > a.x ? -14 : 14), y: g.y + 3 };
      roll(back, 1000);
      await this.loopAnim(a, 'stare', 700);
      await this.loopAnim(a, 'joy', 1000);
      this.tweens.add({ targets: m, alpha: 0, duration: 300, onComplete: () => m.destroy() });
    } else if (sp === 'ebchick' || sp === 'bearcub' || sp === 'megalania' || sp === 'thylacine' || sp === 'echidna' || sp === 'parakeet') {
      // Ball rollen: das Küken rennt hinterher, schubst ihn und freut sich
      const p = this.spotNear(a, a, 60, 90, Math.atan2(a.y - g.y, a.x - g.x)) || { x: a.x + 40, y: a.y };
      const b = this.toy('ball', hand().x, hand().y); this.toyDepth(b, a);
      await new Promise((r) => this.tweens.add({ targets: b, x: p.x, y: p.y, duration: 900, ease: 'Quad.out', onUpdate: () => this.toyDepth(b, a), onComplete: r }));
      await this.walkTo(a, { x: p.x - (p.x > a.x ? 8 : -8), y: p.y }, 70, true);
      a.mirror = p.x > a.x; await this.loopAnim(a, 'joy', 1000);
      this.tweens.add({ targets: b, alpha: 0, duration: 300, onComplete: () => b.destroy() });
    } else if (sp === 'thunderbird') {
      // Beuteruf-Suche (wie auf der Lichtung): Ivy spielt den Ruf eines Sittichs, er stampft zur Stelle, sucht den Boden ab, freut sich
      g.anim = 'record'; g.frame = 0; g.loop = true;
      voiceFx('parakeet', 'radio', { delay: 0.2 });
      this.notes(g.x + (g.mirror ? 8 : -8), g.y - 70 * CS, 3);
      await this.wait(1100);
      g.loop = false; g.anim = 'idle'; g.hold = true; g.frame = 0;
      const p = this.spotNear(a, g, 50, 110) || this.spotNear(a, a, 80, 130, Math.atan2(g.y - a.y, g.x - a.x)) || { x: a.x, y: a.y };
      await this.walkTo(a, p, 46, 'stomp');
      a.back = false; a.mirror = g.x > a.x;
      await this.loopAnim(a, 'search', 2400);
      callAt(this, ANIMAL_SOUND.thunderbird, a, { detune: CALL_DETUNE.thunderbird });
      await this.loopAnim(a, 'joy', 1000);
    } else if (sp === 'elephantbird') {
      // wie in der Nacht auf Madagaskar: Ivy hält die Hand hin, er kommt, senkt den Kopf und schnuppert, dann Freude
      g.anim = 'reach'; g.frame = 0; g.hold = true;
      const side = g.x < a.x ? 1 : -1, spot = { x: g.x + side * 62 * CS, y: g.y - 2 };
      if (this.okFor(a, spot.x, spot.y)) await this.walkTo(a, spot, 30);
      a.back = false; a.mirror = g.x > a.x;
      await this.loopAnim(a, 'sniff', 2600);
    } else if (sp === 'mammoth') {
      // Ivy ruft mit dem Rekorder, das Mammut dreht sich zu ihr, trompetet zurück und freut sich
      g.anim = 'record'; g.frame = 0; g.loop = true;
      voiceFx(sp, 'radio', { delay: 0.2 });   // der Ruf aus dem Rekorder, knisternd
      this.notes(g.x + (g.mirror ? 8 : -8), g.y - 70 * CS, 3);
      await this.wait(1200);
      g.loop = false; g.anim = 'idle'; g.hold = true; g.frame = 0;
      a.back = false; a.mirror = g.x > a.x;
      callAt(this, 'mammoth_2', a, { len: 1450 });
      await this.playOnce(a, 'trumpet');
      await this.loopAnim(a, 'joy', 1000);
    } else if (sp === 'deer') {
      // Ivy ruft mit dem Rekorder, der Hirsch hebt den Kopf, röhrt zurück und freut sich
      g.anim = 'record'; g.frame = 0; g.loop = true;
      voiceFx(sp, 'radio', { delay: 0.2 });   // der Ruf aus dem Rekorder, knisternd
      this.notes(g.x + (g.mirror ? 8 : -8), g.y - 70 * CS, 3);
      await this.wait(1200);
      g.loop = false; g.anim = 'idle'; g.hold = true; g.frame = 0;
      a.back = false; a.mirror = g.x > a.x;
      callAt(this, 'deer', a);
      await this.playOnce(a, 'bellow');
      await this.loopAnim(a, 'joy', 1000);
    } else if (sp === 'smilodon') {
      // Ivy rollt einen Schneeball weg: die Katze duckt sich, lauert, springt darauf und freut sich (wie auf der Lichtung)
      const p = this.spotNear(a, a, 80, 120, Math.atan2(a.y - g.y, a.x - g.x)) || { x: a.x + 70, y: a.y };
      const b = this.toy('snowball', hand().x, hand().y); this.toyDepth(b, a);
      await new Promise((r) => this.tweens.add({ targets: b, x: p.x, y: p.y, duration: 900, ease: 'Quad.out', onUpdate: () => this.toyDepth(b, a), onComplete: r }));
      a.back = false; a.mirror = p.x > a.x;
      await this.loopAnim(a, 'lurk', 1800);
      await this.walkTo(a, { x: p.x - (p.x > a.x ? 40 : -40) * CS, y: p.y }, 120, true);
      a.back = false; a.mirror = p.x > a.x;
      await this.playOnce(a, 'pounce');
      this.tweens.add({ targets: b, alpha: 0, duration: 300, onComplete: () => b.destroy() });
      await this.loopAnim(a, 'joy', 1000);
    } else if (sp === 'teratorn') {
      // Ivy ruft mit dem Rekorder: der Teratorn faucht zurück, breitet die Flügel aus und hüpft vor Freude
      g.anim = 'record'; g.frame = 0; g.loop = true;
      voiceFx(sp, 'radio', { delay: 0.2 });   // der Ruf aus dem Rekorder, knisternd
      this.notes(g.x + (g.mirror ? 8 : -8), g.y - 70 * CS, 3);
      await this.wait(1200);
      g.loop = false; g.anim = 'idle'; g.hold = true; g.frame = 0;
      a.back = false; a.mirror = g.x > a.x;
      callAt(this, 'tortoise', a, { detune: -400 });
      await this.playOnce(a, 'call');
      await this.playOnce(a, 'spreadUp');
      await this.loopAnim(a, 'joy', 1200);
    } else if (sp === 'rhino') {
      // Ivy rollt einen Schneeball weg: das Nashorn scharrt, stürmt im Trab hinterher, schnaubt und freut sich
      const p = this.spotNear(a, a, 70, 110, Math.atan2(a.y - g.y, a.x - g.x)) || { x: a.x + 60, y: a.y };
      const b = this.toy('snowball', hand().x, hand().y); this.toyDepth(b, a);
      await new Promise((r) => this.tweens.add({ targets: b, x: p.x, y: p.y, duration: 900, ease: 'Quad.out', onUpdate: () => this.toyDepth(b, a), onComplete: r }));
      a.back = false; a.mirror = p.x > a.x;
      await this.playOnce(a, 'scrape');
      await this.walkTo(a, { x: p.x - (p.x > a.x ? 30 : -30) * CS, y: p.y }, 80, true);
      a.back = false; a.mirror = p.x > a.x;
      callAt(this, 'rhino', a);
      await this.playOnce(a, 'snort');
      await this.loopAnim(a, 'joy', 1000);
      this.tweens.add({ targets: b, alpha: 0, duration: 300, onComplete: () => b.destroy() });
    } else if (sp === 'pika') {
      // Ivy legt ein Büschel Heu hin: der Pfeifhase hoppelt hin, knabbert, trägt es weg und freut sich mit einem leisen Pfiff
      const p = this.spotNear(a, a, 50, 80, Math.atan2(a.y - g.y, a.x - g.x)) || { x: a.x + 30, y: a.y };
      const h = this.toy('hay', hand().x, hand().y); this.toyDepth(h, a);
      await new Promise((r) => this.tweens.add({ targets: h, x: p.x, y: p.y, duration: 800, ease: 'Quad.out', onUpdate: () => this.toyDepth(h, a), onComplete: r }));
      await this.walkTo(a, { x: p.x - (p.x > a.x ? 12 : -12), y: p.y }, 40);
      a.back = false; a.mirror = p.x > a.x; await this.loopAnim(a, 'eat', 1200);
      h.destroy();
      const q = this.spotNear(a, a, 40, 70) || a;
      a.carry = true; await this.walkTo(a, q, 40); a.carry = false;
      a.back = false; a.mirror = g.x > a.x;
      callAt(this, 'pika', a, { vol: 0.5, detune: 200 });
      await this.loopAnim(a, 'joy', 1000);
    } else if (sp === 'auk' && a.pen.hall) {
      // Alk-Halle: Ivy wirft einen Fisch ins Becken, er taucht hinter dem Fenster danach (src/aukHall.js)
      g.anim = 'reach'; g.frame = 0;
      await this.aukHall.play(a, g, hand);
    } else if (sp === 'auk' || sp === 'duck') {
      // Ivy ruft mit dem Rekorder, der Riesenalk (die Ente) ruft zurück und freut sich (wackelt, Flügelchen)
      g.anim = 'record'; g.frame = 0; g.loop = true;
      voiceFx(sp, 'radio', { delay: 0.2 });   // der Ruf aus dem Rekorder, knisternd
      this.notes(g.x + (g.mirror ? 8 : -8), g.y - 70 * CS, 3);
      await this.wait(1100);
      g.loop = false; g.anim = 'idle'; g.hold = true; g.frame = 0;
      a.back = false; a.mirror = g.x > a.x;
      hallCall(this, a);
      await this.playOnce(a, 'call');
      await this.loopAnim(a, 'joy', 1000);
    } else if (sp === 'parrot') {
      // Ivy spielt mit dem Rekorder den Ruf einer anderen Art vor (knisternd), der Papagei plappert ihn verzerrt nach
      const others = [...new Set(this.animals.map((b) => b.sp).filter((q) => q !== 'parrot' && ANIMAL_SOUND[q]))];
      const echo = others.length ? others[Math.floor(Math.random() * others.length)] : 'dodo';
      g.anim = 'record'; g.frame = 0; g.loop = true;
      voiceFx(echo, 'radio', { delay: 0.2 });
      this.notes(g.x + (g.mirror ? 8 : -8), g.y - 70 * CS, 3);
      await this.wait(1300);
      g.loop = false; g.anim = 'idle'; g.hold = true; g.frame = 0;
      a.mirror = g.x > a.x;
      this.notes(a.x, a.y - 26, 3, 0x2E7C74);
      voiceFx(echo, 'parrot', { at: { scene: this, p: a } });
      await this.loopAnim(a, 'chatter', 1300);
      await this.loopAnim(a, 'call', 700);
    } else if (sp === 'kangaroo') {
      // Ivy winkt, das Känguru hüpft heran und freut sich (Vorschlag; Andre: im Gehege kein Zweig-Herunterziehen)
      g.anim = 'reach'; g.frame = 0;
      const p = { x: g.x + (a.x > g.x ? 30 : -30), y: g.y + 2 };
      if (this.okFor(a, p.x, p.y)) await this.walkTo(a, p, 40);
      a.mirror = g.x > a.x;
      g.anim = 'idle'; g.frame = 0;
      await this.loopAnim(a, 'joy', 1800);
    }
  }
  // Klopfen am Panzer: zwei kleine Striche
  knock(a) {
    const g = this.add.graphics().lineStyle(2, 0x2C3A44, 1);
    const x = a.x + (this.girl.x > a.x ? 12 : -12), y = a.y - 16;
    g.lineBetween(x - 4, y - 4, x - 8, y - 8).lineBetween(x + 4, y - 4, x + 8, y - 8).setDepth(D.front + 9);
    this.tweens.add({ targets: g, alpha: 0, delay: 200, duration: 250, onComplete: () => g.destroy() });
  }
  heart(x, y, delay) {
    const h = this.add.graphics().fillStyle(0xE9876D, 1).fillCircle(-2.2, -2.2, 2.7).fillCircle(2.2, -2.2, 2.7).fillTriangle(-4.8, -1.4, 4.8, -1.4, 0, 3.8);
    h.setPosition(x, y).setDepth(D.front + 9).setAlpha(0);
    this.tweens.add({ targets: h, alpha: { from: 1, to: 0 }, y: y - 26, x: x + rand(-6, 6), delay, duration: 1100, ease: 'Sine.out', onComplete: () => h.destroy() });
  }
  // neue Erkenntnis: Zettel oben in der Mitte, kurz
  insightToast(sp, kind) {
    sfx('success_1', { group: 'success' });
    const el = document.createElement('div');
    el.className = 'insight';
    el.innerHTML = `<small>${t('insightNew')}</small><b>${t(`ins_${sp}_${kind}`)}</b>`;
    document.getElementById('ui').append(el);
    setTimeout(() => el.classList.add('out'), 3400);
    setTimeout(() => el.remove(), 3900);
  }
  // ---------- Freundschaftsstufen (plan.md) ----------
  // Aufstieg: Herzen über dem Tier, neues Schild, Zettel oben wie bei einer Erkenntnis
  friendUp(a, lv, delay = 300) {
    this.time.delayedCall(delay, () => {
      sfx('success_2', { group: 'success' });
      for (let n = 0; n < 6; n++) this.heart(a.x + rand(-14, 14), a.y - a.img.displayHeight * a.img.originY * 0.8, n * 110);
      this.syncNames();
      const el = document.createElement('div');
      el.className = 'insight friend';
      el.innerHTML = `<small>${t('friendUp', a.name, lv)} <i class="hearts">${friendHearts(lv)}</i></small><b>${t(`friendLv${lv}`, a.name)}</b>`;
      document.getElementById('ui').append(el);
      setTimeout(() => el.classList.add('out'), 3800);
      setTimeout(() => el.remove(), 4300);
    });
  }
  // Stufe 2: Betritt Ivy den Abschnitt, läuft der Freund zu ihr (bis ans Glas), hüpft und ruft.
  greetFriends() {
    for (const a of this.animals) if (a.name && a.lv >= FRIEND_GREET && !a.S.roost && a.mode !== 'brood') { a.greet = 5; a.greetDone = false; }
  }
  // Stufe 3: Folgt Ivy, solange sie in seinem Gehege ist (auf der Arche: an Deck). true: hat sich selbst bewegt
  updateFriend(a, dt) {
    if (!a.name || a.script || a.need || a.excited || a.mode === 'roost' || a.mode === 'brood' || a.mode === 'fly' || a.mode === 'perch' || this.inWater(a)) return false;
    if (a.joyT > 0) { a.joyT -= dt; return false; }   // freut sich gerade (Wunsch erfüllt): erst ausfreuen lassen
    const g = this.girl, dx = g.x - a.x, dy = g.y - a.y, l = Math.hypot(dx, dy);
    const follow = a.lv >= FRIEND_FOLLOW && (a.pen.room || (this.penOfGirl() || {}).id === a.pen.id);
    const rest = a.S.fly ? 'idleGround' : 'idle';
    if (a.greet > 0) {
      a.greet -= dt;
      if (!a.greetDone && l > 34 && !this.panelOpen && (a.S.fly ? this.flyTo(a, l) : this.stepTo(a, dx, dy, l, dt, 1.4))) return true;
      if (!a.greetDone) this.cheer(a);
      a.greetDone = true;
      a.mode = 'idle'; a.anim = rest; a.back = false; a.mirror = dx < 0; a.frame += dt * FPS;
      if (a.greet <= 0) a.t = rand(1, 3);
      return true;
    }
    if (!follow) { if (a.wasFollow) { a.wasFollow = false; a.mode = 'idle'; a.t = rand(1, 3); } return false; }
    a.wasFollow = true;
    if (l > (a.S.fly ? 70 : 34) && !this.panelOpen && (a.S.fly ? this.flyTo(a, l) : this.stepTo(a, dx, dy, l, dt, 1.2))) return true;
    a.mode = 'idle'; a.back = false; a.mirror = dx < 0; a.anim = rest; a.frame += dt * FPS;
    return true;
  }
  // Vögel, die fliegen (Papagei): in einem Bogen neben Ivy (true: fliegt los; die Landung macht updateAnimal)
  flyTo(a, l) {
    const g = this.girl, k = Math.max(0, (l - 30) / l);
    const p = { x: a.x + (g.x - a.x) * k, y: a.y + (g.y - a.y) * k };
    for (let f = 1; f > 0.2; f -= 0.2) {
      const q = { x: a.x + (p.x - a.x) * f, y: a.y + (p.y - a.y) * f };
      if (dist(a, q) < 20 || !this.okFor(a, q.x, q.y)) continue;
      a.mode = 'fly'; a.from = { x: a.x, y: a.y }; a.to = q; a.ft = 0; a.fd = Math.max(0.6, dist(a, q) / 110);
      a.back = q.y < a.y; a.mirror = a.back ? q.x < a.x : q.x > a.x; a.frame = 0;
      return true;
    }
    return false;
  }
  // ein Schritt auf Ivy zu (false: geht nicht weiter, z. B. am Glas)
  stepTo(a, dx, dy, l, dt, k = 1) {
    const v = Math.min(l - 32, Math.max(52, a.S.v * 2.2) * k * dt), nx = a.x + dx / l * v, ny = a.y + dy / l * v;
    if (v <= 0 || !this.okFor(a, nx, ny)) return false;
    a.x = nx; a.y = ny; a.mode = 'walk'; a.goal = { x: nx, y: ny }; a.route = null;
    a.back = dy < -0.01 * l ? true : dy > 0.01 * l ? false : a.back;
    a.mirror = a.back ? dx < 0 : dx > 0;
    a.anim = a.carry ? 'carry' : a.back ? 'walkBack' : 'walk';
    a.walkAcc += this.gait(a, v); a.frame = a.walkAcc;
    return true;
  }
  // Alk-Halle: die Kältemaschine an der Rückwand pustet in Schüben kalten Nebel nach vorn unten (Schwaden werden größer
  // und verblassen); das Lämpchen blinkt grün, solange sie bläst, sonst leuchtet es ruhig blau
  updateChiller(dt) {
    const c = this.sec.chiller;
    if (!this.chillFx) {
      const w = toW(...c.at), lw = toW(c.lamp[0], c.lamp[1]);
      this.chillFx = { x: w.x, y: w.y - c.z, g: this.add.graphics().setDepth(D.pen0 + w.y + 1), lx: lw.x, ly: lw.y - c.lamp[2], p: [], t: Math.random() * 6, e: 0 };
    }
    const F = this.chillFx;
    F.t += dt;
    const blow = F.t % 6 < 4;   // 4 s blasen, 2 s Pause
    if (blow) for (F.e += dt * 5; F.e >= 1; F.e--) F.p.push({ x: F.x + rand(-6, 6), y: F.y + rand(-2, 3), vx: -28 + rand(-6, 6), vy: 22 + rand(-4, 6), life: 0, max: 3 + Math.random(), r0: 5 + Math.random() * 3 });
    F.g.clear();
    F.p = F.p.filter((q) => (q.life += dt) < q.max);
    for (const q of F.p) {
      const k = q.life / q.max;
      q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 0.25 * dt;
      F.g.fillStyle(0xFFFFFF, 0.32 * Math.min(1, q.life * 4) * (1 - k)).fillEllipse(q.x, q.y, (q.r0 + k * 30) * 2, (q.r0 + k * 30) * 0.9);
    }
    const on = blow ? Math.floor(F.t * 3) % 2 === 0 : true;
    F.g.fillStyle(blow ? 0x7CE08A : 0x6FB6D0, on ? 1 : 0.35).fillCircle(F.lx, F.ly, 2.2);
  }
  // Schneegehege: die Schneekanonen pusten Schnee steil nach oben, er rieselt langsam herab; dazu schneit es im ganzen
  // Schneebereich leicht (nur hinter der Glaswand, nicht im Erker; Tiefe wie das Gehege, also hinter dem Glas)
  updateSnowGuns(dt) {
    // Flocken sind fertige Bildchen aus einem Vorrat: als Graphics zerlegte Phaser jede in jedem Bild neu in Dreiecke, das
    // kostete am PC 8,8 von 9 ms je Bild und ruckelte am Tablet stark (27. Dezember 2026)
    const layer = (depth) => ({ box: this.add.container(0, 0).setDepth(depth), n: 0 });
    const begin = (L) => { L.n = 0; };
    const flake = (L, q, a) => {
      let im = L.box.list[L.n++];
      if (!im) { im = bakedImage(this, this.flakeTex); L.box.add(im); }
      im.setVisible(true).setPosition(q.x, q.y).setScale((q.r + 0.7) / 2.7 / this.flakeTex.k).setAlpha(Math.max(0, a));
    };
    const end = (L) => { for (let i = L.n; i < L.box.list.length; i++) L.box.list[i].setVisible(false); };
    if (!this.snowFx) {
      this.flakeTex = bakeTex(this, 'refuge-flake', [-3, -3, 6, 6], 6, (g) => g.fillStyle(0xB9CCD6, 1).fillCircle(0, 0, 2.7).fillStyle(0xFFFFFF, 1).fillCircle(0, 0, 2));
      this.snowFx = this.sec.snowGuns.map((q) => {
        const w = toW(...q.at), g = layer(D.pen0 + w.y + 6);
        return { x: w.x + q.tip[0], y: w.y + q.tip[1], dir: q.dir, g, p: [], ph: Math.random() * 4.5, t: 0, e: 0 };
      });
      const [[x0, y0], [x1, y1]] = this.sec.snowArea, sk = this.sec.snowSkip;
      this.snowFall = { g: layer(D.pen0 + 5e3), p: [], e: 0, pick: () => {
        for (let k = 0; k < 20; k++) { const tx = x0 + Math.random() * (x1 - x0), ty = y0 + Math.random() * (y1 - y0);
          if (tx > sk[0] && tx < sk[2] && ty > sk[1] && ty < sk[3]) continue; return toW(tx, ty); }
        return null; } };
    }
    for (const f of this.snowFx) {
      f.t += dt;
      if ((f.t + f.ph) % 4.5 < 3) for (f.e += dt * 26; f.e >= 1; f.e--) f.p.push({ x: f.x, y: f.y, vx: f.dir * (12 + Math.random() * 30), vy: -(120 + Math.random() * 60), life: 0, max: 3.2 + Math.random() * 1.4, r: 1.2 + Math.random() * 1.6, sw: Math.random() * 6 });
      begin(f.g);
      f.p = f.p.filter((q) => (q.life += dt) < q.max);
      for (const q of f.p) {
        q.vy = Math.min(q.vy + 90 * dt, 20); q.vx *= 1 - 0.5 * dt;
        q.x += (q.vx + (q.vy > 0 ? Math.sin(q.life * 3 + q.sw) * 8 : 0)) * dt; q.y += q.vy * dt;
        flake(f.g, q, Math.min(1, (q.max - q.life) / 0.6) * 0.95);
      }
      end(f.g);
    }
    // leichter Schneefall: Flocken fallen senkrecht auf einen Bodenpunkt und schmelzen dort
    const S = this.snowFall;
    for (S.e += dt * 9; S.e >= 1; S.e--) { const w = S.pick(); if (w) { const h = 120 + Math.random() * 260; S.p.push({ gx: w.x, gy: w.y, h, x: w.x, y: w.y - h, r: 1 + Math.random() * 1.3, sw: Math.random() * 6, v: 16 + Math.random() * 10, life: 0 }); } }
    begin(S.g);
    S.p = S.p.filter((q) => q.h > -0.5);
    for (const q of S.p) {
      q.life += dt; q.h -= q.v * dt;
      q.x = q.gx + Math.sin(q.life * 1.6 + q.sw) * 5; q.y = q.gy - Math.max(0, q.h);
      flake(S.g, q, Math.min(0.85, q.life * 2, q.h > 0 ? 1 : 0.85 + q.h));
    }
    end(S.g);
  }
  // Freude: zwei Hüpfer, Herzen, ruft
  cheer(a) {
    const o = { k: 0 };
    this.tweens.add({ targets: o, k: 2, duration: 640, onUpdate: () => { a.hop = -Math.abs(Math.sin(Math.PI * o.k)) * 8; }, onComplete: () => { a.hop = 0; } });
    for (let n = 0; n < 3; n++) this.heart(a.x + rand(-10, 10), a.y - (a.z || 0) - a.img.displayHeight * a.img.originY * 0.7, n * 140);
    const snd = ANIMAL_SOUND[a.sp];
    if (snd) callAt(this, snd, a, { detune: CALL_DETUNE[a.sp] || 0 });
  }
  // Nach dem Erfüllen: Namen geben? (nur, solange die Art keinen hat; „Später“ fragt in dieser Rückkehr nicht wieder)
  askName(a) {
    markAsked(a.sp);
    const el = document.createElement('div');
    el.className = 'askname';
    document.getElementById('ui').append(el);
    const place = () => {
      const cam = this.cameras.main, wv = cam.worldView;
      el.style.left = `${(a.x - wv.x) * cam.zoom}px`;
      el.style.top = `${(a.y - a.img.displayHeight * a.img.originY - 20 - wv.y) * cam.zoom}px`;
    };
    const ask = () => {
      el.innerHTML = `<p>${t('askName')}</p><div class="kg"><button class="yes">${t('askNameYes')}<kbd>E</kbd></button><button class="later">${t('askNameLater')}<kbd>Esc</kbd></button></div>`;
      el.querySelector('.yes').addEventListener('click', edit);
      el.querySelector('.later').addEventListener('click', close);
    };
    const edit = () => {
      mode = 'edit';
      el.innerHTML = `<div class="kg nmrow"><input class="nmin" maxlength="${NAME_MAX}" placeholder="${t('namePh')}" spellcheck="false"><button class="dice" title="${t('nameDice')}" aria-label="${t('nameDice')}">${ICONS.dice}</button><button class="nmok">${t('nameOk')}</button></div>`;
      const inp = el.querySelector('.nmin');
      inp.value = randomName(a.sp);                       // Vorschlag wie im Zoo, der Würfel holt einen neuen
      el.querySelector('.dice').addEventListener('click', () => { inp.value = randomName(a.sp, inp.value.trim()); inp.focus(); inp.select(); });
      // Tippen gehört dem Feld: nicht ans Spiel weitergeben (WASD, E)
      inp.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); save(); }
        if (e.code === 'Escape') { e.preventDefault(); close(); }
      });
      el.querySelector('.nmok').addEventListener('click', save);
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
    };
    const save = () => {
      const v = el.querySelector('.nmin').value;
      if (v.trim() && nameAnimal(a.id, v)) { this.syncNames(); for (let n = 0; n < 4; n++) this.heart(a.x + rand(-12, 12), a.y - a.img.displayHeight * a.img.originY * 0.8, n * 120); }
      close();
    };
    let mode = 'ask';
    const onKey = (e) => {
      if (e.target && e.target.classList && e.target.classList.contains('nmin')) return;   // das Feld regelt seine Tasten selbst
      e.stopPropagation();
      if (e.code === 'Escape') { e.preventDefault(); close(); return; }
      if (mode === 'ask' && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); edit(); }
    };
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', onKey, true);
      el.remove();
      if (this.keys) for (const k of Object.values(this.keys)) k.reset && k.reset();
      this.time.delayedCall(150, () => { this.panelOpen = false; });
    };
    window.addEventListener('keydown', onKey, true);
    ask(); place();
  }

  // ---------- Schlüpfen (plan.md 7.0, das erste Event) ----------
  // Beim allerersten Elefantenvogel-Ei: Nach der Landung kommt ein Forscher angerannt („Kommen Sie schnell, Ivy!“) und führt
  // sie ins Tal (er wartet, wenn sie zurückbleibt; sie läuft selbst). Am Nest stehen schon alle Forscher und schauen zu.
  // Kommt Ivy nah, wackelt das Ei, reißt, das Küken schlüpft; die Forscher fotografieren und jubeln, jeder bringt Wissen.
  // Das Küken sieht Ivy zuerst (Prägung): hüpft vom Hügel, läuft zu ihr, Name, dann folgt es ihr ein Stück.
  // Jedes weitere Ei schlüpft nur, wenn Ivy ans Nest kommt (ohne Forscher, ohne Wissen).
  eggsReady() { return coll.animals.filter((a) => a.egg && (a.ready || (this.arrive && coll.stayN + 1 >= a.laid + 2))); }
  hatchHere() { return this.secId === 'valley' && firstHatch() && this.eggsReady().length > 0; }
  // Blick zu einem Punkt (wie in updateWorker)
  faceTo(w, p) { const dx = p.x - w.x, dy = p.y - w.y; w.back = dy < 0; w.mirror = w.back ? dx > 0 : dx < 0; }
  person(look, r, p) {
    const w = { look, researcher: r || undefined, steps: [['do', 'idle', 999, '+x']], x: p.x, y: p.y, i: -1, t: 0, route: [], anim: 'idle', frame: Math.random() * 24,
      walkAcc: 0, back: false, mirror: false, jy: 0, img: this.add.image(p.x, p.y, `w${look}-idle`, 0).setScale(CS / this.RES), nameTag: this.sign(p.x, p.y - NAME_Y, rName(r), 'name') };
    this.nextStep(w);
    this.workers.push(w);
    return w;
  }
  // Plätze links und rechts vom Nest, etwas davor (dann schauen alle von hinten aufs Ei, das Foto-Bild passt), aber nie
  // vor dem Ei: wer davor stünde, verdeckt es (Bildabstand zur Mitte mindestens 44 px). Die Seite zum Tor bleibt für Ivy frei.
  nestSpots(n) {
    const [nx, ny] = this.nest.tile, c = this.nest.c, gate = (this.sec.gates || []).find((G) => G.pen === this.nest.pen.id);
    const gw = gate ? toW((gate.link[0] + gate.link[2]) / 2, (gate.link[1] + gate.link[3]) / 2) : null;
    const cand = [];
    for (let r = 1.6; r <= 4.2; r += 0.3) for (let k = 0; k < 24; k++) {
      const an = k / 24 * Math.PI * 2, tx = nx + Math.cos(an) * r, ty = ny + Math.sin(an) * r, p = toW(tx, ty);
      const dx = p.x - c.x, dy = p.y - c.y;
      if (Math.abs(dx) < 44 || dy < 4 || dy > 70) continue;
      if (!this.walkable(p.x, p.y) || (this.penAt(tx, ty) || {}).id !== this.nest.pen.id) continue;
      // die Seite zum Tor (Ivys Weg) nur, wenn auf der anderen kein Platz mehr ist
      cand.push({ tx, ty, ...p, score: Math.abs(dx) + dy * 0.6 + (gw && Math.sign(gw.x - c.x) === Math.sign(dx) ? 1000 : 0) });
    }
    cand.sort((u, v) => u.score - v.score);
    const out = [];
    for (const q of cand) {
      if (out.some((o) => Math.hypot(o.x - q.x, (o.y - q.y) * 2) < 34)) continue;
      out.push(q);
      if (out.length >= n) return out;
    }
    while (out.length < n) out.push(out[out.length - 1] || { ...toW(nx + 2.4, ny + 0.6), tx: nx + 2.4, ty: ny + 0.6 });
    return out;
  }
  setupHatch() {
    this.spect = []; this.hatching = false;
    if (this.hatchHere() && this.nest) {
      const g = guideR(), others = team().filter((r) => r !== g), spots = this.nestSpots(others.length + 1), egg = this.nest.c;
      others.forEach((r, i) => { const w = this.person(lookOf(this.art, r), r, spots[i]); w.anim = 'idleBack'; this.faceTo(w, egg); w.nameTag.setVisible(false); this.spect.push(w); });
      this.guideSpot = spots[others.length];
      // Weiterspielen mitten im Event: der Bote steht schon am Nest
      if (!HATCH.lead) { const w = this.person(g ? lookOf(this.art, g) : 'keeper', g, this.guideSpot); w.anim = 'idleBack'; this.faceTo(w, egg); w.nameTag.setVisible(false); this.spect.push(w); }
    }
    if (!HATCH.lead) return;
    if (this.secId === 'valley' && this.hatchHere()) {
      const door = this.from && this.sec.doors.find((d) => d.to === this.from);
      this.spawnGuide(toW(...(door ? door.spawn : this.sec.start)), 'lead', this.guideSpot);
    } else if (this.secId === 'ledge') {
      const d = this.sec.doors.find((q) => q.to === 'valley');
      this.spawnGuide(toW(d.spawn[0] + 0.8, d.spawn[1]), 'lead', toW((d.zone[0] + d.zone[2]) / 2, (d.zone[1] + d.zone[3]) / 2));
    } else if (!this.hatchHere() && this.secId === 'valley') HATCH.lead = false;
  }
  spawnGuide(p, mode, goal) {
    const r = guideR(), w = this.person(r ? lookOf(this.art, r) : 'keeper', r, p);
    w.guide = true; w.mode = mode; w.goal = goal; w.route = mode === 'lead' ? this.findPath(w, goal) || [goal] : [];
    this.guideW = w;
    if (mode === 'lead') this.say(w, '!', 0);
    return w;
  }
  // Landung, alle Tafeln zu: der Bote kommt aus der Tür zum Tal zu Ivy
  callGuide() {
    if (this.secId !== 'ledge' || HATCH.lead || this.guideW) return;
    HATCH.lead = true;
    const d = this.sec.doors.find((q) => q.to === 'valley'), g = this.girl;
    const w = this.spawnGuide(toW(...d.spawn), 'come', toW((d.zone[0] + d.zone[2]) / 2, (d.zone[1] + d.zone[3]) / 2));
    const near = { x: g.x + (w.x < g.x ? -34 : 34), y: g.y + 6 };
    w.route = this.findPath(w, near) || [near];
  }
  // Sprechblase über dem Kopf; '!' bleibt (ms 0), bis die nächste kommt
  // side 'left': Blase links neben der Figur, etwa auf Brusthöhe (Prof. Noah vor dem Film-Bildschirm)
  say(w, text, ms = 4200, side = null) {
    if (w.bub) w.bub.destroy();
    const big = text === '!';
    w.bub = this.add.text(w.x, w.y, text, { fontFamily: 'Bahnschrift, Barlow, Segoe UI, sans-serif', fontStyle: 'bold', resolution: 4,
      fontSize: big ? '15px' : '11px', color: '#2C3A44', backgroundColor: '#FFF7EA', padding: { x: big ? 7 : 7, y: big ? 2 : 4 },
      wordWrap: { width: 150 }, align: 'center' }).setOrigin(0.5, 1).setDepth(D.front + 12);
    w.bub.bob = big; w.bub.side = side;
    if (side === 'left') w.bub.setOrigin(1, 0.5);
    if (ms) { const b = w.bub; this.time.delayedCall(ms, () => { if (w.bub === b) { b.destroy(); w.bub = null; if (w.mode === 'lead') this.say(w, '!', 0); } }); }
  }
  // ein Schritt des Boten zu goal; true, wenn er da ist
  guideStep(w, goal, dt, v = 58) {
    const dx = goal.x - w.x, dy = goal.y - w.y, d = Math.hypot(dx, dy), st = Math.min(d, v * dt);
    if (d > 0.01) {
      w.x += dx / d * st; w.y += dy / d * st;
      w.back = dy < -0.05 * d ? true : dy > 0.05 * d ? false : w.back;
      if (Math.abs(dx) > 0.05 * d) w.mirror = w.back ? dx > 0 : dx < 0;
      w.anim = w.back ? 'walkBack' : 'walk';
      w.walkAcc += st / (this.art.figs.worker.TRAVEL * CS / 12); w.frame = w.walkAcc;
      const sn = Math.floor(w.walkAcc / 6);
      if (sn !== w.stepN) { w.stepN = sn; stepAt(this, this.groundAt(w), w); }
    }
    return d - st < 0.5;
  }
  guideIdle(w, dt) { w.anim = w.back ? 'idleBack' : 'idle'; w.frame += dt * FPS; }
  updateGuide(w, dt) {
    const g = this.girl;
    if (w.mode === 'gone') return;
    if (w.mode === 'watch') { w.frame += dt * FPS; return; }
    if (w.mode === 'come') {
      if (w.route.length) { if (this.guideStep(w, w.route[0], dt, 70)) w.route.shift(); return; }
      // bei Ivy: rufen, kurz warten, dann vorausgehen
      w.mode = 'call'; this.faceTo(w, g); this.say(w, t('hatchCall'), 3600);
      this.time.delayedCall(2600, () => { w.mode = 'lead'; w.route = this.findPath(w, w.goal) || [w.goal]; });
    }
    if (w.mode === 'call') { this.guideIdle(w, dt); return; }
    // vorausgehen; bleibt Ivy zurück, wartet er und schaut zu ihr
    const far = dist(w, g) > 170;
    if (!w.route.length) {
      if (this.secId === 'ledge') {
        if (dist(w, g) < 120) { w.mode = 'gone'; w.img.setVisible(false); w.nameTag.setVisible(false); if (w.bub) { w.bub.destroy(); w.bub = null; } }
        else { this.faceTo(w, g); this.guideIdle(w, dt); }
      } else {   // am Nest angekommen: schaut mit zu
        w.mode = 'watch'; w.anim = 'idleBack'; this.faceTo(w, this.nest.c); w.nameTag.setVisible(false); this.spect.push(w);
        if (w.bub) { w.bub.destroy(); w.bub = null; }
      }
      return;
    }
    if (far) { this.faceTo(w, g); this.guideIdle(w, dt); return; }
    if (this.guideStep(w, w.route[0], dt)) w.route.shift();
  }
  // Ivy nah am Nest: die Eier, die so weit sind, schlüpfen
  checkHatch() {
    if (this.hatching || this.panelOpen || this.leaving || !this.eggImgs || !this.eggImgs.some((e) => e.ready)) return;
    const pen = this.penOfGirl();
    if (!pen || pen.id !== this.nest.pen.id) return;
    const { tx, ty } = toT(this.girl.x, this.girl.y);
    if (Math.hypot(tx - this.nest.tile[0], ty - this.nest.tile[1]) < 3.3) this.hatch();
  }
  tw(cfg) { return new Promise((r) => this.tweens.add({ ...cfg, onComplete: r })); }
  async hatch() {
    this.hatching = true;
    HATCH.lead = false;
    const g = this.girl, first = firstHatch(), people = this.spect.slice();
    // Ivy war schneller als ihr Bote: er bleibt stehen und schaut von dort zu
    const gw = this.guideW;
    if (gw && gw.guide && gw.mode !== 'gone' && !people.includes(gw)) {
      gw.route = []; gw.mode = 'watch'; this.faceTo(gw, this.nest.c); people.push(gw);
      if (gw.bub) { gw.bub.destroy(); gw.bub = null; }
    }
    this.panelOpen = true; this.target = null; this.route = []; setAction(null); clearRadio();
    this.faceTo(g, this.nest.c); g.anim = g.back ? 'idleBack' : 'idle';
    // alle zücken Kamera und Notizblock
    people.forEach((w, i) => {
      const a = ['photoBack', 'noteBack', 'binoBack'][i % 3];
      w.anim = w.back && this.S[`w${w.look}-${a}`] ? a : w.back ? 'idleBack' : 'idle'; w.frame = Math.random() * 10;
    });
    const born = [];
    for (const e of this.eggImgs.filter((q) => q.ready)) {
      await this.wait(700);
      const img = e.img, cr = this.add.graphics().setDepth(e.depth + 1);
      const ch = img.displayHeight, cy = img.y - ch * img.originY + ch * 0.45;
      const crack = (pts) => { cr.lineStyle(1.6, 0x5A4632, 1).strokePoints(pts.map(([x, y]) => ({ x: e.x + x, y: cy + y })), false); };
      // dreimal wackeln, jedes Mal stärker; dazwischen Risse
      for (const [k, deg] of [[0, 6], [1, 10], [2, 15]]) {
        await this.tw({ targets: img, angle: { from: -deg, to: deg }, duration: 90 + k * 10, yoyo: true, repeat: 2 + k, ease: 'Sine.inOut' });
        img.angle = 0;
        if (k === 0) crack([[-5, -2], [-2, 1], [1, -2], [3, 1]]);
        if (k === 1) crack([[3, 1], [6, -2], [8, 1], [9, -1]]);
        if (k === 1) crack([[-5, -2], [-7, 1], [-9, -1]]);
        await this.wait(k === 2 ? 150 : 650);
      }
      // aufplatzen: Schalensplitter fliegen, das Küken ist da
      sfx('pop', { vol: 0.9 });
      cr.destroy(); img.destroy();
      for (let n = 0; n < 9; n++) {
        const sh = this.add.graphics().fillStyle(n % 3 ? 0xE9DDC0 : 0xD6C59E, 1).fillTriangle(-2.2, 1.5, 2.2, 1.5, rand(-1.5, 1.5), -2.5);
        sh.setPosition(e.x, cy).setDepth(e.depth + 2).setRotation(rand(0, 6));
        const vx = rand(-34, 34), up = rand(14, 30), down = this.nest.H + rand(4, 14), o = { k: 0 };
        this.tweens.add({ targets: o, k: 1, duration: 650, onUpdate: () => { sh.x = e.x + vx * o.k; sh.y = cy - up * Math.sin(Math.PI * o.k * 0.75) + down * o.k * o.k; sh.rotation += 0.15; } });
        this.tweens.add({ targets: sh, alpha: 0, delay: 1200, duration: 700, onComplete: () => sh.destroy() });
      }
      const half = this.add.graphics().fillStyle(0xF1E6CC, 1).slice(0, 0, 9, 0, Math.PI, false).fillPath().lineStyle(1.4, 0x5A4632, 1)
        .strokePoints([{ x: -9, y: 0 }, { x: -6, y: -3 }, { x: -3, y: 0 }, { x: 0, y: -3 }, { x: 3, y: 0 }, { x: 6, y: -3 }, { x: 9, y: 0 }], false);
      half.setPosition(e.x, e.y - this.nest.H - 2).setDepth(e.depth - 1);
      this.tweens.add({ targets: half, alpha: 0, delay: 9000, duration: 1500, onComplete: () => half.destroy() });
      const c = hatchEgg(e.id);
      e.ready = false;
      const a = this.makeAnimal({ id: c.id, name: c.name, sp: 'ebchick', pen: this.nest.pen, vk: 'ebchick', size: 1 }, { x: e.x, y: e.y });
      a.hop = -this.nest.H; a.script = true; a.back = false; a.mirror = g.x < e.x; a.anim = 'joy';
      const sc = a.img.scaleX;
      a.img.setScale(sc * 0.55);
      this.tweens.add({ targets: a.img, scaleX: sc, scaleY: sc, duration: 420, ease: 'Back.out' });
      this.animals.push(a);
      sfx('ebird', { vol: 0.35, detune: 1200 });
      for (let n = 0; n < 3; n++) this.heart(e.x + rand(-10, 10), e.y - this.nest.H - 30, 200 + n * 160);
      born.push(a);
      await this.playOnce(a, 'joy');
      a.holdFrame = false;
    }
    this.eggImgs = this.eggImgs.filter((q) => q.img.active);
    // Jubel: jeder Forscher hüpft und bringt Wissen (Fachgebiet Vögel doppelt)
    if (first && people.length) {
      let sum = 0;
      const cam = this.cameras.main, wv = cam.worldView;
      people.forEach((w, i) => {
        const n = w.researcher && w.researcher.field === FIELD.ebchick ? 4 : 2;
        sum += n;
        w.anim = w.back ? 'idleBack' : 'idle';
        this.tweens.add({ targets: w, jy: -8, duration: 150, yoyo: true, repeat: 2, delay: i * 90, ease: 'Sine.out' });
        this.time.delayedCall(500 + i * 260, () => this.wissen.spark((w.x - wv.x) * cam.zoom, (w.y - 110 - wv.y) * cam.zoom, n));
      });
      gainWissen(sum);
    }
    await this.wait(500);
    this.panelOpen = false;
    // Prägung: hüpft vom Hügel und läuft zu Ivy, das Erste, was es sieht
    for (const a of born) {
      const toward = Math.atan2(g.y - a.y, g.x - a.x), q = this.spotNear(a, { x: a.x, y: a.y }, 34, 48, toward) || { x: a.x + 30, y: a.y + 14 };
      const from = { x: a.x, y: a.y, h: a.hop }, o = { k: 0 };
      a.anim = 'idle'; a.mirror = q.x < a.x;
      await this.tw({ targets: o, k: 1, duration: 480, onUpdate: () => { a.x = from.x + (q.x - from.x) * o.k; a.y = from.y + (q.y - from.y) * o.k; a.hop = from.h * (1 - o.k) - Math.sin(Math.PI * o.k) * 14; } });
      a.hop = 0;
      a.follow = 9; a.followName = born.length === 1 || a === born[0];
    }
    // die Zuschauer gehen nach einer Weile wieder an ihre Arbeit
    this.time.delayedCall(3500, () => {
      for (const w of people) {
        if (!this.scene.isActive()) return;
        w.guide = false; w.mode = null; w.nameTag.setVisible(true);
        if (w.researcher && this.sec.study && this.sec.study.length) { w.steps = [['do', 'idle', 0.1, '+x']]; w.i = 0; this.nextStep(w); }
        else { const d = this.sec.doors.find((q) => q.to === 'ledge'); w.steps = [['go', ...d.spawn], ['away', 9999]]; w.i = -1; this.nextStep(w); }
      }
      this.spect = [];
    });
    this.hatching = false;
  }
  // Prägung: das Küken läuft Ivy ein Stück hinterher (nur im Gehege); beim ersten Ankommen fragt Ivy nach einem Namen
  followIvy(a, dt) {
    const g = this.girl;
    if ((this.penOfGirl() || {}).id !== a.pen.id) a.follow = 0.01;
    if (!this.panelOpen) a.follow = Math.max(0, a.follow - dt);
    if (!a.follow) { a.script = false; a.mode = 'idle'; a.t = 2; a.anim = 'idle'; a.frame = 0; return; }
    const dx = g.x - a.x, dy = g.y - a.y, l = Math.hypot(dx, dy);
    if (l > 30 && !this.panelOpen) {
      const v = Math.min(l - 28, 52 * dt), nx = a.x + dx / l * v, ny = a.y + dy / l * v;
      if (this.okFor(a, nx, ny)) {
        a.x = nx; a.y = ny;
        a.back = dy < -0.01 * l ? true : dy > 0.01 * l ? false : a.back;
        a.mirror = a.back ? dx < 0 : dx > 0;
        a.anim = a.back ? 'walkBack' : 'walk';
        a.walkAcc += this.gait(a, v); a.frame = a.walkAcc;
        return;
      }
    }
    a.back = false; a.mirror = dx < 0; a.anim = 'idle'; a.frame += dt * FPS;
    if (a.followName && l <= 34) {
      a.followName = false;
      for (let n = 0; n < 3; n++) this.heart(a.x + rand(-8, 8), a.y - 30, n * 150);
      if (shouldAskName(a.sp)) { this.panelOpen = true; this.target = null; setAction(null); this.askName(a); }
    }
  }

  // ---------- Ankunft (plan.md 7.0, Schritt 5; umgebaut nach plan.md 8d.1, 11. Dezember 2026) ----------
  // Zurück von einer Expedition: die Plattform der Arche senkt sich mit Ivy und den geretteten Tieren auf den Landekreis.
  // Dann die Tafel (behalten oder abgeben). Die abgegebenen fahren mit der Plattform wieder hinauf zur Arche, auf dem Weg
  // zur Partner-Zuflucht. Die behaltenen freuen sich kurz (Sprünge, Herzen) und rennen los zum Tal; dann das kurze Bild vom
  // weiten Tal (src/scenes/ValleyScene.js), in dem sie aus dem Tor ins Gras laufen. Kein Forscher holt sie mehr ab (Andre).
  arriveScene() { return this.arrive && this.secId === 'ledge' && this.arrivers().length > 0; }
  arrivers() {
    const art = this.registry.get('art');
    return arrivals().filter((a) => !a.egg).map((a) => {   // Eier kommen nicht mit herunter, sie liegen gleich im Nest
      const v = a.variant && art.variants[a.sp] && art.variants[a.sp][a.variant];
      return { id: a.id, sp: a.sp, vk: v ? a.sp + a.variant : a.sp, size: v ? v.size || 1 : 1 };
    });
  }
  setupArrival() {
    const pad = this.sec.pad, list = this.arrivers(), R = this.RES, g = this.girl;
    const DROP = 230;   // so hoch über dem Landekreis beginnt die Plattform
    // Tiere im Kreis um Ivy, innen und außen abwechselnd
    const figs = list.map((a, i) => {
      const ring = i % 2 ? 1.75 : 1.2, an = (i / Math.max(1, list.length)) * Math.PI * 2 + 0.6;
      const p = toW(pad[0] + Math.cos(an) * ring, pad[1] + Math.sin(an) * ring);
      const S = SPX[a.sp] || { v: 18 };
      return { ...a, S, x: p.x, y: p.y, hop: 0, lift: -DROP, hover: S.roost ? -30 : 0, mirror: p.x > g.x, back: false, frame: Math.random() * 24, walkAcc: 0,
        anim: S.roost ? 'fly' : S.fly ? 'idleGround' : 'idle', img: this.add.image(p.x, p.y - DROP, `${a.vk}-idle`, 0).setScale(CS / R * a.size), state: 'down' };
    });
    g.lift = -DROP;
    this.arr = { figs, near(c) { return figs.filter((f) => f.state === 'walk').some((f) => { const q = toT(f.x, f.y); return Math.hypot(q.tx - c.tx, q.ty - c.ty) < 2.4; }); } };
    this.panelOpen = true;   // Ivy steht, bis die Tafel zu ist
    // Plattform senkt sich
    const o = { k: 0 };
    this.tweens.add({ targets: o, k: 1, duration: 1500, ease: 'Sine.inOut', onUpdate: () => { const l = -DROP * (1 - o.k); g.lift = l; for (const f of figs) f.lift = l; },
      onComplete: () => {
        g.lift = 0;
        for (const f of figs) { f.lift = 0; f.state = 'wait'; }
        this.time.delayedCall(900, () => this.openArrivals());
      } });
  }
  // nach der Tafel: wer abgegeben wurde, fährt hinauf; wer bleibt, freut sich, rennt los, dann das Bild vom Tal. then: danach
  arrivalGo(then) {
    const A = this.arr, kept = A.figs.filter((f) => byId(f.id)), ups = A.figs.filter((f) => !byId(f.id));
    for (const f of ups) f.state = 'up';
    // abgegebene: zusammen nach oben, werden blasser
    if (ups.length) {
      const o = { k: 0 };
      this.tweens.add({ targets: o, k: 1, delay: 500, duration: 1600, ease: 'Sine.in', onUpdate: () => { for (const f of ups) { f.lift = -260 * o.k; f.img.setAlpha(1 - o.k * 0.9); } },
        onComplete: () => { for (const f of ups) { f.img.destroy(); f.state = 'gone'; } } });
    }
    if (!kept.length) { this.time.delayedCall(ups.length ? 1800 : 0, () => { this.arr = null; then(); }); return; }
    // Freude: alle springen gut eine Sekunde (mit Herzen), dann rennen sie hintereinander zur Tür ins Tal
    const out = [toW(1.4, 7.3), toW(-0.6, 7.3)];
    kept.forEach((f, k) => {
      f.state = 'joy'; f.jt = 1.1 + k * 0.12; f.frame = 0; f.route = [...out]; f.mirror = Math.random() < 0.5;
      for (let n = 0; n < 2; n++) this.heart(f.x + rand(-8, 8), f.y - f.img.displayHeight * 0.75, 150 + n * 350 + k * 90);
    });
    // nach dem Loslaufen: das Tal (die Zuflucht läuft darunter weiter, Ivy steht so lange)
    this.time.delayedCall(2300, () => {
      this.scene.launch('valley', { arrivals: kept.map(({ id, sp, vk, size }) => ({ id, sp, vk, size })), done: () => {
        for (const f of kept) if (f.state !== 'gone') { f.img.destroy(); f.state = 'gone'; }
        this.arr = null;
        then();
      } });
      this.scene.bringToTop('valley');
    });
  }
  updateArrival(dt) {
    const A = this.arr;
    for (const f of A.figs) {
      if (f.state === 'gone') continue;
      if (f.state === 'joy') {
        // Freudensprünge auf der Stelle (Freude-Bewegung, wenn die Art eine hat), dann los
        f.frame += dt * FPS;
        f.anim = this.S[`${f.vk}-joy`] && this.textures.exists(`${f.vk}-joy`) ? 'joy' : f.S.roost ? 'fly' : f.anim;
        f.hop = f.S.roost ? 0 : -Math.abs(Math.sin((1.2 - f.jt) * 9)) * 7;
        if ((f.jt -= dt) <= 0) { f.state = 'walk'; f.hop = 0; f.walkAcc = 0; }
      } else if (f.state === 'walk') {
        const goal = f.route[0];
        if (!goal) { f.state = 'gone'; const img = f.img; this.tweens.add({ targets: img, alpha: 0, duration: 250, onComplete: () => img.destroy() }); continue; }
        const dx = goal.x - f.x, dy = goal.y - f.y, l = Math.hypot(dx, dy), v = Math.min(l, 95 * dt);   // fröhlich rennen, alle gleich schnell
        if (l < 1) { f.route.shift(); continue; }
        f.x += dx / l * v; f.y += dy / l * v;
        f.back = dy < -0.01 * l ? true : dy > 0.01 * l ? false : f.back;
        f.mirror = f.back ? dx < 0 : dx > 0;
        if (f.S.fly || f.S.roost) { f.anim = f.back ? 'flyBack' : 'fly'; f.frame += dt * FPS * 1.4; f.hover = f.S.roost ? -30 : -22; }
        else {
          f.anim = f.back ? 'walkBack' : 'walk';
          f.walkAcc += this.gait(f, v); f.frame = f.walkAcc;
          f.hop = SPX[f.sp] && SPX[f.sp].hop ? 0 : -Math.abs(Math.sin(this.time.now / 70 + f.id)) * 4;   // hüpfend (das Känguru springt selbst)
        }
      } else {
        f.frame += dt * FPS;
        // warten: schauen sich um, hüpfen ab und zu (Freude über das neue Zuhause)
        if (f.state === 'wait' && !f.S.roost) {
          f.ht = (f.ht ?? Math.random() * 4) - dt;
          if (f.ht <= 0) { f.ht = 2.5 + Math.random() * 4; f.mirror = !f.mirror; }
          f.hop = f.ht > 2.2 ? -Math.abs(Math.sin((f.ht - 2.2) * 10)) * 4 : 0;
        }
      }
      const bob = f.S.roost ? Math.sin(this.time.now / 140 + f.id) * 3 : 0;
      const fk = this.sheet(f, f.anim);
      this.show(f.img, fk, f.frame, f.anim.endsWith('Back') && !fk.endsWith('Back') ? !f.mirror : f.mirror);   // ohne Rückansicht: von vorn, umgekehrt gespiegelt
      f.img.setPosition(f.x + (f.img.flipOff || 0), f.y + (f.lift || 0) + f.hop + (f.hover || 0) + bob).setDepth(f.y);
    }
  }

  // Q in der Werkstatt: Erfindungen mit Wissen bauen
  openQ() {
    this.panelOpen = true; this.target = null;
    setAction(null); clearRadio();
    openWorkshop(() => { this.panelOpen = false; this.wissen.set(coll.wissen); });
  }
  openHolo(sp) {
    this.panelOpen = true; this.target = null;
    setAction(null); clearRadio();
    openSpecies(sp, (letter, freed) => {
      this.panelOpen = false; this.markLetters(); this.syncNames();
      if (freed) { this.showFreed(freed, letter); return; }
      if (letter) this.openPlan('board', null, t('newMail'));   // neuer Brief durch die Abgabe: gleich die Pinnwand (Andre)
    });
  }
  // Ziehkind ins Tal entlassen (plan.md 7.0c): aus dem Gehege weg, dann das Bild vom weiten Tal, in dem es aus dem Tor läuft
  showFreed(a, letter) {
    const art = this.registry.get('art'), v = a.variant && art.variants[a.sp] && art.variants[a.sp][a.variant];
    for (const x of this.animals.filter((q) => q.id === a.id)) { x.img.destroy(); if (x.nameTag) x.nameTag.destroy(); if (x.fBar) x.fBar.destroy(); }
    this.animals = this.animals.filter((q) => q.id !== a.id);
    this.panelOpen = true;
    this.scene.launch('valley', { arrivals: [{ id: a.id, sp: a.sp, vk: v ? a.sp + a.variant : a.sp, size: v ? v.size || 1 : 1 }], done: () => {
      this.panelOpen = false;
      this.noteToast(t('freedToast', a.name || t(`name_${a.sp}`)));
      if (letter) this.openPlan('board', null, t('newMail'));
    } });
    this.scene.bringToTop('valley');
  }
  // Namen nach dem Benennen: Schilder über den Tieren neu
  syncNames() {
    for (const a of this.animals) {
      const c = coll.animals.find((x) => x.id === a.id), n = c && c.name, lv = friendLevel(c);
      if (n === a.name && lv === (a.lv || 0)) continue;
      if (a.nameTag) a.nameTag.destroy();
      if (a.fBar) { a.fBar.destroy(); a.fBar = null; }
      a.name = n; a.lv = lv; a.nameTag = this.friendTag(n, lv, c && c.raised);
      if (a.nameTag) a.nameTag.setPosition(a.x, a.y);
    }
  }
  // Zurück von einer Expedition: erst über die neuen Tiere entscheiden (behalten oder abgeben)
  openArrivals() {
    this.panelOpen = true; this.target = null;
    setAction(null);
    const endling = arrivals().some(isEndling);
    openArrivals((res) => {
      this.markLetters();
      const tell = () => {
        if (arrivals().some((a) => a.sp === 'bearcub') && tellOnce('bearArrived')) radio(t('bearArrived'));   // Junges der Höhlenbärin: der 3. Platz
        else if (endling && tellOnce('endlingArrived')) radio(t('endlingArrived'));   // erster Endling: +1 Forscherplatz
        this.tellLevelUps(() => { if (this.hatchCall) this.time.delayedCall(1800, () => this.callGuide()); });
      };
      // durch die Abgaben kam ein neuer Brief: gleich danach die Pinnwand, damit man ihn nicht vergisst (Andre);
      // Prof. Noahs Ansagen erst, wenn sie zu ist
      const go = () => {
        this.panelOpen = false;
        if (res && res.letter) this.openPlan('board', tell, t('newMail'));
        else tell();
      };
      // erst die Tiere ins Tal (Freude, Bild vom Tal), dann Pinnwand und Ansagen; so lange steht Ivy
      if (this.arr) this.arrivalGo(go); else go();
    });
  }
  // Laufbahn (plan.md 3b.12b): nach der Expedition die Tafel mit den Erfahrungsbalken der Crew, Aufstiegen, Eigenschaft
  // (Wahl), letzter Fahrt und Ruhestand. after: wenn sie zu ist (oder gar nicht aufging)
  tellLevelUps(after = null) {
    if (!careerPending() || this.panelOpen) { if (after) after(); return; }
    this.panelOpen = true; this.target = null;
    setAction(null);
    openCareer(takeCareer(), () => { this.panelOpen = false; if (after) after(); });
  }
  // mode: 'plan' (Holo-Globus, ohne Aufbruch), 'go' (Abflug draußen, mit Aufbruch), 'board' (Pinnwand)
  // after: nach dem Schließen (ohne Aufbruch); notice: kurze Meldung beim Öffnen
  openPlan(mode = 'plan', after = null, notice = '') {
    this.panelOpen = true;
    this.target = null;
    setAction(null);
    clearRadio();
    const depart = this.registry.get('depart');
    const back = () => { this.panelOpen = false; this.markLetters(); if (after) after(); };
    // der allererste Brief: erst die Zeitungsseite, dann die Pinnwand (plan.md 8c.1)
    const news = mode === 'board' && pendingNews();
    if (news) { openNews(news, () => { markNews(); this.openPlan(mode, after, notice); }); return; }
    // vor jedem Aufbruch die Biomwahl (plan.md 6a); Zurück dort schließt alles wie Zurück auf der Tafel
    openRefuge(() => openBiomes(() => { this.panelOpen = false; depart(); }, back), back, mode, notice);
  }
}

export { D, CS, FPS, SPX, ANIMS, NAME_Y, toW, toT, inPoly, rand, dist };
