import Phaser from 'phaser';
import { dryStage, applyDrought, drawDried } from '../drought.js';
import { Cockatoos } from '../cockatoo.js';
import { nextPet } from '../ui/logoPet.js';
import { viewZoom } from '../view.js';
import { radio, clearRadio, radioLook } from '../ui/radio.js';
import { ArmScan } from '../armScan.js';
import { setAction, setActionBar, removeAction } from '../ui/actionHint.js';
import { Skills } from '../ui/skills.js';
import { t, LANG } from '../text.js';
import { Roster } from '../ui/roster.js';
import { EdgeMarkers } from '../ui/edgeMarkers.js';
import { CompanionButton } from '../ui/companion.js';
import { Robo } from '../robo.js';
import { Dog } from '../robodog.js';
import { Sloth } from '../robosloth.js';
import { Magpie } from '../robomagpie.js';
import { Squirrel } from '../robosquirrel.js';
import { ElephantBird, ENDLING_TEST } from '../endling.js';
import { CaveBear } from '../caveBear.js';
import { foodKey, foodBubble, foodIcon } from '../food.js';
import { MAPS, TEST_MAP, TEST_ISLE, clearingConfig, pickIsle, biomeOf } from '../maps.js';
// wie stark sich die Kronen wiegen (1 = Eukalyptus): Nadelbäume steif, Affenbrotbaum mit kurzen Ästen wenig
const SWAY_AMP = { larch: 0.5, spruce: 0.45, baobab: 0.6, pandanus: 1.3, beech: 0.6, treefern: 1.2 };
import { exp, startClearing, finishClearing, runOver, startRun, variantOdds, gain, GAIN, gentleAllGain, jumpCost } from '../expedition.js';
import { addAnimals, AMBER_MAX, companion, dogFirstTime, bookFound, bookCall, bookTool, bookClue, BOOK_SPECIES, addFish, fishResult, isWinter, isAustralia } from '../collection.js';
import { Tank, hudRight } from '../ui/tank.js';
import { Finds, DIG_T } from '../finds.js';
import { Seeps, SEEP_DIG_T } from '../seeps.js';
import { Fishing, FISH, FISH_IDS } from '../fishing.js';
import { fishToast, removeFishToast } from '../ui/fishToast.js';
import { Clue, cluesNow, LOOK_T } from '../clue.js';
import { showRunDone } from '../ui/routePanel.js';
import { confirmBox } from '../ui/confirm.js';
import { AbortButton, askAbort } from '../ui/abort.js';
import { Rain, Snow, Fog, Night, pickWeather, RAIN_NOISE, FOG_SEE, NIGHT_SEE, SNOW_SMELL, SNOW_PRINT } from '../weather.js';
import { bonus, run } from '../supply.js';
import { toldMap, tellOnce } from '../told.js';
import { SupplyDrop } from '../supplyDrop.js';
import { LineNoise, LOUD } from '../lineNoise.js';
import { Herds } from '../herd.js';
import { Rhinos } from '../rhino.js';
import { Auks } from '../auk.js';
import { Deers } from '../deer.js';
import { Ducks } from '../duck.js';
import { DucksNeu } from '../duckNeu.js';
import { Pikas } from '../pika.js';
import { Roos } from '../kangaroo.js';
import { Crocs } from '../quinkana.js';
import { Monitors } from '../megalania.js';
import { Hornturtles } from '../meiolania.js';
import { Thylacines } from '../thylacine.js';
import { Echidnas } from '../echidna.js';
import { Parakeets } from '../parakeet.js';
import { Thunderbirds } from '../thunderbird.js';
import { ICONS } from '../ui/icons.js';
import { Lab, LAB, NEU, LAB_SNEAK, LAB_QUARREL, labGrass } from '../lab.js';
// Arten-Bonus Vertrauter: diese friedlichen Arten können gleich zu Ivy kommen (laufen am Boden, keine Herden-, Baum- oder Wassertiere)
const FAM_SP = new Set(['dodo', 'tortoise', 'rail', 'rhino', 'deer', 'pika', 'kangaroo', 'meiolania']);
import { Dingos } from '../dingo.js';
import { Teratorns } from '../teratorn.js';
import { Young, rollYoung, youngSheets } from '../young.js';
import { Smilodons } from '../smilodon.js';
import { Cargo, BIG } from '../cargo.js';
import { openSupply, BoniBar } from '../ui/supplyPanel.js';
import { stickDir } from '../ui/touch.js';
import { trackTextures, sheetRes, sliceSheet, fitRes } from '../texMem.js';
import { preloadSounds, loadBigSounds, sfx, step, Loop, callAt, ANIMAL_SOUND, CALL_DETUNE, voiceFx } from '../sound.js';
const PRINT_MAX = 160, PRINT_LIFE = 30;   // Fußstapfen im Schnee: so viele höchstens, so lange (Sekunden) bleiben sie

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
  LIFT_SPOTS = { tortoise: [at(-20, -11), at(12, -19), at(-44, 1)], dodo: [at(34, 13), at(28, -9), at(4, 14)], skink: [at(30, 10), at(36, -8), at(2, 16)],
    flyingfox: [at(-36, 6), at(-4, -21)], rail: [at(8, 2), at(-14, 12), at(-30, 2)], lemur: [at(-32, 0), at(-6, 4)], hippo: [at(-8, -4)],
    parrot: [at(20, -14), at(-22, -12), at(44, 2)], mammoth: [at(-6, -8), at(30, 8), at(-40, 8)], mammothCalf: [at(12, 16)],
    rhino: [at(22, -14), at(-30, 14)], deer: [at(20, -12), at(-28, 12)], smilodon: [at(18, -10), at(-26, 12)], duck: [at(14, -4), at(-20, 10)], pika: [at(-14, -6), at(24, 6)], teratorn: [at(-24, 8), at(30, -4)], kangaroo: [at(-10, 4), at(26, -6)], quinkana: [at(-6, 10)], megalania: [at(-10, 14)], thylacine: [at(16, 10), at(-24, -6)], echidna: [at(10, 14), at(-18, 6)], meiolania: [at(-8, 10), at(22, -8)],
    auk: [at(26, 8), at(2, 14), at(36, -6)] };   // Riesenalk fehlte: das Spiel blieb auf der Plattform hängen (11.12.2026)
  ANIMALS = typeof cfg.animals === 'function' ? cfg.animals(md.spots, md) : cfg.animals;
  const only = new URLSearchParams(location.search).get('only') || (LAB ? 'dodo,tortoise,rail,skink,lemur,hippo' : null);   // ?only=pika,duck: zum Testen nur diese Arten auf der Karte
  if (only) { const keep = only.split(','); ANIMALS = ANIMALS.filter((a) => keep.includes(a.sp)); }
}
const RAMP_T = 0.5;                     // so lange klappt die Rampe auf bzw. zu
// Figuren und Tiere kleiner als in den Stil-Tests gezeichnet; Raster, Insel und Aufzug bleiben gleich.
// Alles, was an einer Figur hängt (Antenne, Noten, Schrittlänge, Abstände), rechnet mit CS.
const CS = 0.8;
const BOOK_SEE = 420, BOOK_TRY = 320;   // Tierbuch: so nah gilt eine Art als gesehen bzw. ein Werkzeug als an ihr ausprobiert
const VARIANT_ODDS = { rare: 0.15, epic: 0.03 };   // Anteil seltener und epischer Tiere (plan.md 5.9)
const REC_TIME = 3.9;                   // Dauer des Aufnahme-Rituals
const REC_CALLS = [0.15, 1.45, 2.75];   // dann ruft das Tier
const TEAL = 0x2E7C74;
const SLIDE_ANGLES = [15, 30, 45, 60, 75];   // so weit abgedreht probiert sie, an einer Kante entlangzugleiten
// Große Tiere vor Ivy oder einem anderen Tier werden halb durchsichtig (Andre 11.12.2026: Mammuts verdeckten die Sicht)
const SEE_THRU = new Set(['mammoth', 'rhino', 'deer']);
const GRIM = new Set(['mammoth']);   // der Hirsch zittert (scheu, Andre)
const DEER_BELLOW_REC = 1.6;   // neues Fangsystem: röhrend nimmt man den Hirsch aus größerer Weite auf (Andre: 2 war zu viel)
const ACT_BUF = 0.4;   // so lange gilt ein Tastendruck noch, wenn das Tier gleich danach bereit wird
const LURE = { k: 1 };   // Lockente: Riech-Faktor dieser Lichtung (aus src/lab.js smellK)
const CHAIN_BASE = 20, chainT = () => (exp.boni && exp.boni.chainT) || CHAIN_BASE, CHAIN_MAX = 3;   // Schwung: so lange nach einem Fang zählt der nächste zur Kette; höchstens so viel je Fang
const BPOP_CD = 6, BPOP_T = 1.1;   // Bonus blitzt auf: höchstens alle 6 s je Bonus, so lange sichtbar
const BPOP_ICON = { camo: 'skink', soft: 'hippo', tasty: 'dodo', chase: 'rail', calm: 'deer', ambush: 'smilodon', prey: 'megalania', chainT: 'meiolania', headstrong: 'rhino', curl: 'echidna' };   // sonst Kapsel-Symbol (Scanner-Verstärker)   // aufgeregt: grimmige Braue und Schnauben statt großer Augen und Zittern (drawGrim)
const THRU_ALPHA = 0.4;     // so durchsichtig höchstens
// Schneehaufen, klein und groß: man läuft hindurch (Andre 11.12.2026: sie versperrten Wege, gerade beim Aufnehmen der
// Nashörner). Sie bleiben in this.blocks, dort findet das Nashorn seine großen Haufen (src/rhino.js).
const WALK_THROUGH = new Set(['drift', 'bigdrift']);
const SOFT_BLOCKS = new Set(['willow', 'vwillow', 'drift', 'tuft', 'steppetuft', 'tallgrass', 'bush', 'shrub', 'berry']);   // für große Tiere kein Hindernis
const MAX_FRUIT = 3;                    // so viele Früchte liegen höchstens gleichzeitig

// Werte je Art (in Zeichen-Einheiten, im Spiel mal CS). head: Kopf vorn/hinten (für Klangband und Ruf-Punkte),
// arcs/note/ring: wo Rufbögen, Noten und der Aufnahme-Ring sitzen; size: Länge in der Schlange
const SPECIES = {
  flyingfox: {
    near: 80, touch: 40, tapR: 30, tapH: 16, size: 50, follow: SPEED * 1.3,
    head: { front: [-16, -16], back: [0, -14] }, arcs: [36, -16], note: [-6, -48], ring: [-6, -48],
    arcsKey: 'fx-arcsBat', noteKey: 'fx-noteBat', ringKey: 'fx-progressBat', stream: 0xA8743E,
  },
  dodo: {
    near: 74, touch: 30, tapR: 30, tapH: 24, size: 54, follow: SPEED * 1.3,
    head: { front: [-10, -52], back: [11, -54] }, arcs: [30, -50], note: [4, -74], ring: [2, -74],
    arcsKey: 'fx-arcsBlue', noteKey: 'fx-noteBlue', ringKey: 'fx-progress', stream: 0x4C5D72,
  },
  tortoise: {
    near: 92, touch: 42, tapR: 36, tapH: 24, size: 67, follow: SPEED * 1.3, block: 20, maxCadence: 2.2,   // Figur 0,9 (tortoise.cjs SIZE)
    head: { front: [-49, -25], back: [34, -25] }, arcs: [54, -27], note: [-5, -63], ring: [-5, -63],
    arcsKey: 'fx-arcsTort', noteKey: 'fx-noteTort', ringKey: 'fx-progressTort', stream: 0x7A6448,
  },
  skink: {
    near: 80, touch: 46, tapR: 34, tapH: 10, size: 64, follow: SPEED * 1.3, maxCadence: 2.6,
    head: { front: [-26, -14], back: [26, -16] }, arcs: [44, -16], note: [-10, -44], ring: [-10, -44],
    arcsKey: 'fx-arcsSkink', noteKey: 'fx-noteSkink', ringKey: 'fx-progressSkink', stream: 0x8B6238,
  },
  rail: {
    near: 70, touch: 30, tapR: 26, tapH: 20, size: 46, follow: SPEED * 1.3, maxCadence: 3,   // sonst trippelt und nickt sie hektisch
    head: { front: [-18, -29], back: [18, -29] }, arcs: [44, -28], note: [0, -50], ring: [0, -50],
    arcsKey: 'fx-arcsRail', noteKey: 'fx-noteRail', ringKey: 'fx-progressRail', stream: 0xB5523B,
  },
  lemur: {
    near: 80, touch: 36, tapR: 26, tapH: 40, size: 46, follow: SPEED * 1.3,
    head: { front: [-9, -51], back: [9, -51] }, arcs: [32, -51], note: [0, -86], ring: [-2, -86],
    arcsKey: 'fx-arcsLemur', noteKey: 'fx-noteLemur', ringKey: 'fx-progressLemur', stream: 0xD98A2B,
  },
  parrot: {
    near: 76, touch: 32, tapR: 26, tapH: 26, size: 40, follow: SPEED * 1.3,
    head: { front: [-12, -36], back: [12, -36] }, arcs: [26, -36], note: [0, -64], ring: [0, -64],
    arcsKey: 'fx-arcsParrot', noteKey: 'fx-noteParrot', ringKey: 'fx-progressParrot', stream: 0x8E5BA6,
  },
  hippo: {
    near: 90, touch: 52, tapR: 46, tapH: 40, size: 96, follow: SPEED * 1.15, block: 30, maxCadence: 1.8,
    head: { front: [-50, -48], back: [22, -56] }, arcs: [64, -46], note: [-4, -84], ring: [-4, -84],
    arcsKey: 'fx-arcsHippo', noteKey: 'fx-noteHippo', ringKey: 'fx-progressHippo', stream: 0xB5707E,
  },
  // Mammut (Eiszeit, src/herd.js): groß, langsam, ein Hindernis wie die Schildkröte
  mammoth: {
    near: 150, touch: 96, tapR: 80, tapH: 90, size: 150, follow: SPEED * 1.1, block: 52, maxCadence: 1.5,
    head: { front: [-112, -118], back: [70, -130] }, arcs: [150, -120], note: [-40, -200], ring: [-40, -200],
    arcsKey: 'fx-arcsMammoth', noteKey: 'fx-noteMammoth', ringKey: 'fx-progressMammoth', stream: 0x3F86A8,
  },
  // Wollnashorn (Eiszeit, src/rhino.js): kleiner als das Mammut, auch ein Hindernis, solange es wild ist
  rhino: {
    near: 120, touch: 78, tapR: 64, tapH: 66, size: 120, follow: SPEED * 1.15, block: 40, maxCadence: 1.8,
    head: { front: [-96, -66], back: [40, -96] }, arcs: [96, -70], note: [-34, -148], ring: [-34, -148],
    arcsKey: 'fx-arcsRhino', noteKey: 'fx-noteRhino', ringKey: 'fx-progressRhino', stream: 0x7C7A3A,
  },
  // Riesenhirsch (Eiszeit, Tal und Wald, src/deer.js): groß, Fang nur während er röhrt
  deer: {
    near: 120, touch: 70, tapR: 56, tapH: 90, size: 110, follow: SPEED * 1.2, block: 24, maxCadence: 1.8,
    head: { front: [-56, -118], back: [30, -120] }, arcs: [84, -118], note: [-36, -212], ring: [-36, -212],
    arcsKey: 'fx-arcsDeer', noteKey: 'fx-noteDeer', ringKey: 'fx-progressDeer', stream: 0x4E7A3E,
  },
  // Säbelzahnkatze (Eiszeit, src/smilodon.js): Fang nur beim Lauern, von hinten
  smilodon: {
    near: 110, touch: 64, tapR: 52, tapH: 60, size: 100, follow: SPEED * 1.2, block: 24, maxCadence: 1.8,
    head: { front: [-64, -66], back: [30, -76] }, arcs: [70, -66], note: [-36, -118], ring: [-36, -118],
    arcsKey: 'fx-arcsCat', noteKey: 'fx-noteCat', ringKey: 'fx-progressCat', stream: 0x3E4A7A,
  },
  // Riesenalk (Eiszeit, Felsküste, src/auk.js): klein und rund, an Land scheu
  auk: {
    near: 74, touch: 30, tapR: 28, tapH: 26, size: 50, follow: SPEED * 1.3, maxCadence: 2.6,
    head: { front: [-12, -54], back: [12, -54] }, arcs: [30, -52], note: [0, -78], ring: [0, -78],
    arcsKey: 'fx-arcsAuk', noteKey: 'fx-noteAuk', ringKey: 'fx-progressAuk', stream: 0x2C6E6A,
  },
  // Labradorente (Eiszeit, Schmelzwassertal, src/duck.js): im Eisloch, Fang nur, wenn sie dort auftaucht, wo Ivy wartet
  duck: {
    near: 80, touch: 30, tapR: 28, tapH: 24, size: 46, follow: SPEED * 1.3, maxCadence: 2.8,
    head: { front: [-24, -36], back: [16, -36] }, arcs: [30, -34], note: [0, -62], ring: [0, -62],
    arcsKey: 'fx-arcsDuck', noteKey: 'fx-noteDuck', ringKey: 'fx-progressDuck', stream: 0x2F6FB0,
  },
  // Riesenpfeifhase (Eiszeit, Steppe, src/pika.js): Bau im Geröll, bereit, wenn der Heuhaufen voll ist
  pika: {
    near: 80, touch: 30, tapR: 28, tapH: 30, size: 50, follow: SPEED * 1.3, maxCadence: 2.6,
    head: { front: [-22, -40], back: [16, -40] }, arcs: [30, -38], note: [0, -66], ring: [0, -66],
    arcsKey: 'fx-arcsPika', noteKey: 'fx-notePika', ringKey: 'fx-progressPika', stream: 0xC07A3A,
  },
  // Teratorn (Eiszeit, src/teratorn.js): kreist hoch oben, landet am Futter; in der Schlange fliegt er tief hinter Ivy
  teratorn: {
    near: 100, touch: 56, tapR: 48, tapH: 56, size: 90, follow: SPEED * 1.3,
    head: { front: [-28, -50], back: [28, -50] }, arcs: [40, -50], note: [0, -84], ring: [0, -84],
    arcsKey: 'fx-arcsTer', noteKey: 'fx-noteTer', ringKey: 'fx-progressTer', stream: 0xA33C52,
  },
};
// Riesenkänguru (Australien, plan.md 6f): noch ohne eigenen Fang; ?roo lässt eins von Anfang an hinter Ivy herhüpfen
SPECIES.kangaroo = { near: 90, touch: 40, tapR: 36, tapH: 60, size: 92, follow: SPEED * 1.3, maxCadence: 2.2,
  head: { front: [-26, -104], back: [26, -104] }, arcs: [40, -100], note: [-10, -130], ring: [-10, -130],
  arcsKey: 'fx-arcsDuck', noteKey: 'fx-noteDuck', ringKey: 'fx-progressDuck', stream: 0xB8643E };
// Landkrokodil (Australien, src/quinkana.js): lang und flach; in der Schlange ein Raubtier
SPECIES.quinkana = { near: 110, touch: 60, tapR: 60, tapH: 34, size: 130, follow: SPEED * 1.15, maxCadence: 1.8,
  head: { front: [-70, -28], back: [70, -28] }, arcs: [-20, -40], note: [-50, -70], ring: [-50, -70],
  arcsKey: 'fx-arcsCat', noteKey: 'fx-noteCat', ringKey: 'fx-progressCat', stream: 0x56604A };
// Riesenwaran (Australien, src/megalania.js): noch länger als das Krokodil; in der Schlange ein Raubtier
SPECIES.megalania = { near: 120, touch: 64, tapR: 70, tapH: 38, size: 150, follow: SPEED * 1.1, maxCadence: 1.8,
  head: { front: [-90, -34], back: [90, -34] }, arcs: [-30, -50], note: [-64, -84], ring: [-64, -84],
  arcsKey: 'fx-arcsCat', noteKey: 'fx-noteCat', ringKey: 'fx-progressCat', stream: 0x4A4E4C };
// Hornschildkröte (Australien, src/meiolania.js): flach und breit, pendelt; Aufnehmen und Fangen dauern doppelt so lang
SPECIES.meiolania = { near: 100, touch: 54, tapR: 56, tapH: 40, size: 110, follow: SPEED * 0.95, maxCadence: 2,
  head: { front: [-52, -24], back: [52, -24] }, arcs: [-20, -40], note: [-40, -62], ring: [-40, -62],
  arcsKey: 'fx-arcsCat', noteKey: 'fx-noteCat', ringKey: 'fx-progressCat', stream: 0xB89A5C, slow: 0.5 };
// Beutelwolf (Australien, src/thylacine.js): etwas größer als der Dingo; folgt Ivy in Abstand, bis er an ihrer Hand schnuppert
SPECIES.thylacine = { near: 80, touch: 46, tapR: 48, tapH: 50, size: 100, follow: SPEED * 1.05, maxCadence: 2.2,
  head: { front: [-56, -48], back: [56, -48] }, arcs: [-24, -60], note: [-44, -84], ring: [-44, -84],
  arcsKey: 'fx-arcsCat', noteKey: 'fx-noteCat', ringKey: 'fx-progressCat', stream: 0xB59570 };
// Ameisenigel (Australien, src/echidna.js): kühlt sich im Wasserloch, schleckt an aufgemachten Termitenhügeln
SPECIES.echidna = { near: 80, touch: 44, tapR: 44, tapH: 44, size: 80, follow: SPEED * 1.0, maxCadence: 2.4,
  head: { front: [-40, -30], back: [40, -30] }, arcs: [-16, -50], note: [-30, -76], ring: [-30, -76],
  arcsKey: 'fx-arcsPika', noteKey: 'fx-notePika', ringKey: 'fx-progressPika', stream: 0x6E6A66 };
// Paradiessittich (Australien, src/parakeet.js): Schwarm auf einem Termitenhügel, folgt einer Körnerspur; fliegt hinter Ivy her
SPECIES.parakeet = { near: 70, touch: 30, tapR: 30, tapH: 30, size: 40, follow: SPEED * 1.3,
  head: { front: [-12, -22], back: [12, -22] }, arcs: [-4, -32], note: [-10, -44], ring: [-10, -44],
  arcsKey: 'fx-arcsParrot', noteKey: 'fx-noteParrot', ringKey: 'fx-progressParrot', stream: 0x3FB3A4 };
// Donnervogel (Australien, src/thunderbird.js): großer Laufvogel am Wasserloch, kommt zum Ruf einer Beute
SPECIES.thunderbird = { near: 100, touch: 54, tapR: 48, tapH: 90, size: 110, follow: SPEED * 1.1, maxCadence: 2,
  head: { front: [-34, -112], back: [34, -112] }, arcs: [-20, -120], note: [-30, -150], ring: [-30, -150],
  arcsKey: 'fx-arcsCat', noteKey: 'fx-noteCat', ringKey: 'fx-progressCat', stream: 0x8A745E };
const MOUND_DIG_T = 1.8;   // so lange gräbt Ivy ein Loch in einen Termitenhügel
const BAIT_PER_FISH = 3, BAIT_NEU = 2;   // ein häufiger Fisch gibt so viele Köder (altes System: das Krokodil braucht 2, einer Reserve gegen Dingos; neues System, Andre, 29. Dezember 2026: 1 reicht, 1 Reserve)
const BAIT_TEST = +new URLSearchParams(location.search).get('bait') || 0;   // ?bait=3: so viele Köderfische von Anfang an
const MAX_BAIT = 2;                     // so viele Köderfische liegen höchstens gleichzeitig
const ROO_TEST = new URLSearchParams(location.search).has('roo');
// Arten-Bonus Huckepack (Hornschildkröte in der Crew, Andre 19. Dezember 2026): sie läuft am Ende der Schlange mit, laute Tiere
// (nicht der Papagei, der ist in der Schlange nützlich) laufen nach dem Fang zu ihr nach hinten und hüpfen auf ihren Panzer;
// oben sind sie leiser (src/lineNoise.js). Die großen Tiere fahren ohnehin auf der Lastenplattform.
const RIDE_SHELL = 34;                                          // Panzer oben (Bildpunkte der Figur, Größe 1)
const RIDE_H = { dodo: 30, tortoise: 24, duck: 20, hippo: 30 };  // so hoch sitzt der nächste auf diesem
const RIDE_HOP = 0.45;                                          // Sprung auf den Panzer (s)
const POUCH_KID = 0.5;   // das Junge im Beutel: halb so groß wie seine Figur (wie in stil-tests/beutel-entwuerfe.cjs)
const ROO_ANIM = new URLSearchParams(location.search).get('roo');   // ?roo=alarm: das Test-Känguru zeigt im Stehen diese Bewegung
// Hüpfen in der Schlange: ROO_JUMP Weltpixel je Satz, ROO_RATE Sätze pro Sekunde (93 px/s, etwas schneller als Ivy, also mit
// Pausen dazwischen), in der Luft nur zwischen ROO_AIR (wie stil-tests/kangaroo.cjs AIR); ab ROO_START Abstand springt es los
const ROO_JUMP = 58, ROO_RATE = 1.6, ROO_AIR = [0.2, 0.9], ROO_START = 22, ROO_FAR = 140;
// Kalb der Mammut-Mutter: läuft mit, wird nie selbst gefangen (kommt mit der Mutter)
SPECIES.mammothCalf = { ...SPECIES.mammoth, near: 0, touch: 0, tapR: 0, tapH: 0, size: 72, follow: SPEED * 1.25, block: 0, maxCadence: 2.2,
  head: { front: [-52, -56], back: [30, -60] }, arcs: [70, -56], note: [-14, -100], ring: [-14, -100] };
// Zwergflusspferd: treibt in der Lagune (float), schwimmt zum Ufer, stapft immer denselben Weg zur Weide (hohes Gras),
// grast, stapft zurück, schwimmt in die Mitte. Kurzsichtig: es sieht nur Bewegung und nur nah (HIP_SEE). Steht Ivy still
// auf seinem Weg, stößt es gegen sie und schnuppert (sniff, bereit). Bewegt sie sich in seiner Nähe, erschrickt es, rennt zum
// Wasser und taucht platschend ab (Krach), HIP_UNDER Sekunden unter Wasser. Wo es durchs hohe Gras läuft, drückt es eine
// Schneise (FLAT_T Sekunden platt); auf seiner eigenen Runde trampelt es dabei hörbar (Krach alle HIP_TRAMPLE Sekunden),
// in der Schlange leise. Eine flüchtende Ralle bleibt an einer frischen Schneise verwirrt stehen (RAIL_CONF, bereit).
const HIP_FLOAT = [6, 11], HIP_SWIM = 24, HIP_WALK = 26, HIP_RUN = 100, HIP_GRAZE = 11, HIP_SEE = 88, HIP_BUMP = 50,
  HIP_LANE = 26, HIP_SNIFF = 8, HIP_UNDER = 10, HIP_TRAMPLE = 3, HIP_PASS = 5, HIP_INTRO = 230, FLAT_T = 20, RAIL_CONF = 7;
// Regen: lieber an Land (grast länger, treibt kürzer), erschreckt nur kurz unter Wasser, weil es wieder hinaus will
const HIP_FOG_SEE = 50;                // Nebel: sieht Bewegung noch später
const HIP_RAIN_GRAZE = 25, HIP_RAIN_FLOAT = [3, 5], HIP_RAIN_UNDER = 5;
// Riesenlemur: klammert hoch am Stamm seines Baums (up), dort ist er nicht zu holen, normale Schritte stören ihn nicht.
// Krach in Hörweite (Laub, Ralle, Flughund-Zank …) holt ihn herunter: klettert hinab (down) und tanzt zu dem niedrigen
// Platz (Stumpf, Stamm, junger Baum), der vom Krach weg liegt (dance). Dort sitzt er geduckt und wachsam (seat) und ist
// bereit; er hört jetzt aber auch Schritte: wer sich ohne Leise-Sohlen nähert (LEM_HEAR) oder weiteren Krach macht,
// schickt ihn zurück (back → climb → up). Nach LEM_SEAT Sekunden klettert er von selbst wieder hinauf.
// Wurde er zurückgescheucht, bleibt er nach dem Hinaufklettern LEM_SHY Sekunden oben, auch bei Krach (sonst pendelt er nur).
const LEM_RAIN_SEAT = 6;
const LEM_UP = 26, LEM_CLIMB = 26, LEM_DANCE = 64, LEM_SEAT = 10, LEM_SHY = 6, LEM_HEAR = 90, LEM_SEE = 180, LEM_CLIMB_STEP = 7;
// Breitschnabelpapagei: Schwarm aus PAR_N Vögeln in einem Ebenholzbaum (perch, oben, nicht zu holen). Spielt Ivy unter dem
// Baum (PAR_PLAY_R) einen gespeicherten Ruf einer anderen Art vor, flattert einer auf den Boden vor dem Baum (low), plappert den
// Ruf nach (Note in der Farbe der Art) und ist bereit; ohne Ruf: PAR_PATIENCE Sekunden still unter dem Baum stehen. Nach PAR_LOW
// Sekunden fliegt er wieder hinauf. Krach in Hörweite: der Schwarm kreischt (Alarm, selbst Krach mit PAR_ALARM_R) und fliegt eine
// Runde um den Baum; höchstens alle PAR_ALARM_CD Sekunden. Fängt man einen, fliegt der Rest in einen anderen Baum; nach dem
// PAR_CATCH-ten Fang fliegt der letzte davon. Gefangen ist er ein Lockvogel: steht Ivy PAR_LURE_STILL Sekunden still, plappert er
// den Ruf der zuletzt geretteten Art (nie den eigenen); Tiere dieser Art in PAR_LURE_R reagieren (Fragezeichen). Danach Pause PAR_LURE_CD.
const PAR_FOG_PLAY_R = 70;              // Nebel: sehen Ivy schlecht, zum Vorspielen näher an den Baum
const PAR_RAIN_PATIENCE = 10;           // Regen: kein Alarm, und einer kommt schon nach so vielen Sekunden Stillstehen herunter
const PAR_N = 3, PAR_CATCH = 2, PAR_PLAY_R = 120, PAR_PATIENCE = 20, PAR_PATIENCE_R = 130, PAR_LOW = 12, PAR_ALARM_R = 320, PAR_ALARM_CD = 15,
  PAR_FLY = 130, PAR_INTRO = 260, PAR_LURE_STILL = 3, PAR_LURE_CD = 20, PAR_LURE_R = 300, PAR_FOLLOW_H = 34, LURE_T = 8;
const PAR_LEAF_CHANCE = 0.5, PAR_LEAF_MIN = 0.12;   // Schwarmbaum mit Laub darunter: so oft bevorzugt, ab diesem Laubanteil ringsum
const FLOW_SPEED = 26;                // Fluss: Weltpixel je Sekunde bei Tempo 1 (Becken langsamer, Engstellen schneller)
const EBONY_H = [78, 70, 88];           // Stammhöhe der drei Ebenholzbäume (stil-tests/forest.cjs EBONY)
// Rotralle: sitzt geduckt in einem Fleck hohen Grases (Haube und Schnabel schauen heraus, ab und zu raschelt es).
// Kommt man nah, flitzt sie weg: zu einem Fleck oder im Zickzack über 2 Flecken, immer weiter weg von Ivy; jeder Sprint ist Krach (scheucht
// Schildkröte und Skink auf). Fangbar, wenn sie nach RAIL_PUFF Sprints außer Puste ist (hechelt eine Weile) oder keinen
// freien Fluchtweg hat: Ziele zu nah an Ivy, zu weit, über eine Stufe oder ein folgendes Tier steht im Weg (die
// Schlange als Sperrriegel, die Schildkröte als großer).
const DODO_FOG_CALL = [6, 11];          // Nebel: so oft ruft ein Dodo (die Note über dem Nebel verrät ihn)
const DODO_RAIN_SHELTER = 420;          // Regen: so weit sucht ein Dodo eine Palme oder einen großen Baum zum Unterstellen
const RAIL_RAIN_JUMP = 180;             // Regen: sie läuft nicht gern, jede Flucht nur eine Teilstrecke bis hierhin
const RAIL_FLEE = 92, RAIL_JUMP = 300, RAIL_MIN = 110, RAIL_LEGS = [1, 2], RAIL_RUN = 175, RAIL_PUFF = 2, RAIL_PANT = 8, RAIL_RECHECK = 0.4;
// Riesenskink: wohnt in einer Felsspalte, sonnt sich bei Sonne auf dem Felsen daneben
const SK_OUT = [1, 3.5];                // so viele Sekunden nach Sonnenbeginn kommt er heraus
const SK_WARM = 6;                      // so lange ist er wachsam, dann döst er
const SK_FLEE = 92;                     // so nah, und ein wachsamer Skink flitzt zurück ins Loch (ohne Leise-Sohlen)
const SK_CRAWL = 26;                    // Tempo beim Herauskriechen
// Regen: keine Sonne, er kommt trotzdem, nach einer Pause; erst schaut er SK_RAIN_PEEK s aus dem Loch, döst dann nur kurz
const SK_RAIN_PAUSE = [9, 16], SK_RAIN_PEEK = 2.2, SK_RAIN_DOZE = 8, SK_PEEK_HEAD = 14;
// Schleichen mit den Leise-Sohlen (Taste C oder Knopf, plan.md 5.4, Andre 23. Dezember 2026): ein Schalter ohne Dauer und
// Ladezeit. Der Preis ist das Tempo (SNEAK_K, der Sohlen-Boost macht es schneller); eigene Bilder (sneak, 16 je Zyklus).
const SNEAK_K = 0.6, SNEAK_CADENCE = 1.1;
// Rennen (Shift halten, auf Touch der Knopf als Schalter): nur um Wege abzukürzen. Ausdauer wie im Genre üblich: volle Ausdauer
// reicht STAMINA_T Sekunden, außer beim Rennen füllt sie sich in STAMINA_FILL Sekunden wieder; leer erst ab STAMINA_MIN wieder.
// Laut: alle RUN_NOISE_STEP Pixel ein Krach mit RUN_NOISE_R (scheue Tiere schrecken auf, niemand soll Tiere im Rennen einholen).
// Rennen beendet das Schleichen. Die Schlange läuft mit (Tempo der Folgenden mal RUN_K).
const RUN_K = 1.75, RUN_CADENCE = 2.5, RUN_NOISE_R = 150, RUN_NOISE_STEP = 34;
const STAMINA_T = 5, STAMINA_FILL = 8, STAMINA_MIN = 0.33;
// Boni aus der Versorgungskapsel (src/supply.js); ohne Bonus die normalen Werte
const sneakK = () => NEU ? LAB_SNEAK : bonus('soles')?.speed ?? SNEAK_K;   // Labor (src/lab.js): langsamer   // Leise-Sohlen-Boost: schneller schleichen
const maxFruit = () => bonus('food')?.fruit ?? MAX_FRUIT;
const smellK = () => (bonus('food')?.smell ?? 1) * LURE.k;   // so viel weiter duften die Früchte; Lockente (Ente): mal LURE.k          // so viel weiter duften die Früchte
const speedK = () => (bonus('swift') ?? 1) + (exp.boni?.wind || 0);   // Flinke Schuhe (Kapsel) plus Rückenwind (Teratorn-Bonus), zählen zusammen
const calmK = () => exp.boni?.calm || 1;                // Ruhepuls (Riesenhirsch-Bonus): Alarm-Ringe laufen so viel schneller ab
const ECHO_R = 300;                     // Echo: so weit lockt der Ruf eines geretteten Tiers weitere seiner Art an
// Versorgungskapsel: so lange nach dem Ankommen kommt die Ansage, dann fällt sie; landet so weit von Ivy
// ZUM TESTEN (Andre, 4. Dezember 2026): landet nahe vor der Plattform (Abstand zur Mitte des Tors), damit man sie findet
const DROP_AFTER = 2.5, DROP_FALL_AFTER = 1.5, DROP_DIST = [70, 140];
// Farben der Leise-Sohlen je Zustand (Faktor auf die grauen Schuhe; passen zu Symbol und Ladebalken, siehe icons.js)
const SOLE_TINT = { ready: 0x65B7FF, on: 0x65DF78, wait: 0xFF6F51 };   // sichtbar nur noch beim Schleichen (on)
const ROCK_TOP = 6;                     // Höhe der Felsoberseite
// Wetter „wechselhaft“: Sonne ist der Normalzustand, ab und zu ziehen Wolken auf
const CLOUDY = [22, 32], SUNNY = [38, 55], FIRST_CLOUD = 16, FADE_W = 2.2;
const SUN_BURST = 3.4;                  // so lange sind die Lichtstrahlen zu sehen, wenn die Sonne durchbricht
// Schildkröte
// Nacht (plan.md 6c „Tageszeit und Wetter“): je Art ein paar andere Werte, sonst NIGHT_SEE für alle
const T_NIGHT_SMELL = 0.55, T_NIGHT_PATIENCE = 25;   // Schildkröte schläft im Panzer: riecht nur nahes Futter, Geduldsweg länger
const DODO_WAKE = 95;                   // so nah, und ein schlafender Dodo wacht gähnend auf
const RAIL_NIGHT_FLEE = 70, RAIL_NIGHT_CALL = [7, 13];   // Ralle: sitzt länger still und ruft ab und zu aus dem Gras
const LEM_NIGHT_SEAT = 15;              // Lemur: unten müde, sitzt länger
const HIP_NIGHT_GRAZE = 20, HIP_NIGHT_FLOAT = [2, 4];   // Flusspferd: aktiv, länger an Land
const BAT_NIGHT_HOP = [14, 24];         // Flughunde: aktiv, das Paar wechselt immer wieder die Palme
const SHY = 72;                         // so nah, und sie zieht sich zurück …
const SHY_WALK = 46;                    // … auf dem Weg zum Futter erst bei diesem Abstand
const CALM = 2.4;                       // so lange Abstand, bis sie wieder herausschaut (mit Futter in der Nähe kürzer)
// Alarmbereitschaft der Inseltiere (wie Eiszeit und Australien, plan.md 6d.3): erst Alarm-Pose mit Ring (kostet nur Zeit),
// erst wer sich danach weiter nähert (bzw. weiter Krach macht), verscheucht das Tier
const ISL_GRACE = 0.7;                  // so lange nach dem Alarm darf sich Ivy noch bewegen
const T_WARN = 2.5;                     // Schildkröte: so lange stillstehen (oder weg sein), dann beruhigt sie sich
const HIP_WARN = 2.5;                   // Flusspferd: ebenso
const PAR_GUARD = 4;                    // Papagei-Wächter: so lange ohne neuen Krach, dann beruhigt er sich
const SMELL = 140;                      // so weit riecht sie Futter
const T_WALK = 16;                      // ihr Tempo zum Futter
const EAT = 7;                          // so lange frisst sie an einer Frucht
// Dodos sind gefräßig: Futter in der Nähe holen sich wilde Dodos (auch das für die Schildkröte). Folgende Dodos lassen
// Futter in Ruhe (sonst fräßen sie einem das Futter für die anderen Tiere weg)
const DODO_SMELL = 125, DODO_WALK = 40, DODO_EAT = 2.6;
// Neugierig: rennt eine Rotralle in Sichtweite los, watscheln wilde Dodos hinterher, bleiben vor dem Gras stehen und
// wundern sich (Fragezeichen), dann bleiben sie dort
const DODO_SEE = 230, DODO_STOP = 48, DODO_CURIOUS = 44, DODO_WONDER = 3.2;
// Makaken (Störenfriede, nicht zu fangen): sitzen in Palmen nahe einer Schildkröte und ziehen zwischen einer nahen und einer
// fernen Palme hin und her. Futter in der Nähe ihrer Palme klauen sie. Ablenken: eine Frucht woanders hinlegen (dann fressen
// sie erst diese, oben im Baum); oder abpassen, wann sie weiterziehen: vorher werden sie unruhig (Ansage). In der nahen
// Palme bleiben sie nur kurz, in der fernen lange: so wechseln sie oft, und das Zeitfenster zum Füttern ist großzügig
// Geröll (Vulkan): jeder Schritt darauf knirscht, außer die Leise-Sohlen wirken (grün). Tiere in Hörweite schrecken auf:
// ein wachsamer Skink flitzt ins Loch und bleibt eine Weile drin, ein dösender wird wachsam; die Schildkröte zieht sich
// zurück und bleibt länger im Panzer (Ring um ihr „!“ zeigt, wie lange). Frisst sie, stört es sie nicht.
const NOISE_R = 190, NOISE_STEP = 24, SK_SCARED = 12, T_SCARED = 8, ALERT_T = 1.6;
const M_RAIN_STEAL = 120;               // Regen: hocken unter Palmwedeln, klauen nur ganz nah
const M_SIT_NEAR = [8, 12], M_SIT_FAR = [25, 30], M_RESTLESS = 2.6, M_CLIMB = 1.3, M_RUN = 78, M_STEAL = 230, M_EAT = 6;
// Platz-Makak: an etwa jedem dritten Lemur (nur auf Karten mit Makaken) hockt ein Makak auf einem der niedrigen Plätze.
// Solange er dort ist (oder auf dem Rückweg), kommt der Lemur bei Krach nicht herunter: er klettert ein Stück hinab, sieht
// den Affen, schimpft („!“) und klettert zurück. Der Makak sitzt M_SEAT_STAY Sekunden, wird unruhig (Ansage) und zieht zu
// einem Platz weiter weg (M_AWAY_D); nach M_AWAY Sekunden kommt er wieder. Eine Frucht bis M_STEAL um seinen Platz lockt ihn
// sofort weg: er schnappt sie und frisst sie dort drüben (die Wartezeit beginnt danach).
const M_SEAT_CHANCE = 1 / 3, M_SEAT_STAY = [20, 30], M_AWAY = [35, 50], M_AWAY_D = [380, 520], M_SEAT_NEAR = 170;
const PATIENCE = 15;                    // so lange still in ihrer Nähe stehen (ohne Werkzeug), dann grast sie
// Schildkröte im Regen: zieht sich später zurück, der Geduldsweg ist kürzer, sie stapft ab und zu zu einer Pfütze
const T_RAIN_SHY = 0.7, T_RAIN_PATIENCE = 8, T_RAIN_PUDDLE = [18, 30];
const PATIENCE_R = 180;                 // „in ihrer Nähe“
const GRAZE = 9;
// Kleiner Flughund: hängt zu zweit kopfüber in einer Palme und schläft. Eine Frucht in Riechweite (BAT_SMELL um die Palme)
// weckt den ersten: er flattert herunter und frisst, jetzt ist er fangbar. Vom Schmatzen wacht bald der zweite auf, ein
// Futterneider: er fliegt los, um dem ersten die Frucht zu klauen. Früchte, die schon liegen, lassen ihn kalt; wirft man
// aber, während er fliegt, eine frische Frucht, schwenkt er um und frisst seine eigene. Kommt er beim ersten an, zanken
// beide (Krach, scheucht alles in der Nähe) und fliegen zurück. Fängt man einen, fliegt der andere davon (keine zweite
// Runde). Der erste ist erst fangbar, wenn der zweite abgelenkt ist (frisst seine eigene oder ist satt): ohne
// Ablenken kein Flughund, auch wenn der Ruf schon gespeichert ist. Beide eines Paares haben dieselbe Variante (Farbe, Form, Seltenheit), sonst verpasste man eine.
const BAT_MOVE = [180, 480];            // aufgeschreckt: so weit (mindestens, möglichst höchstens) zieht ein Paar um
const BAT_RAIN_SMELL = 110;             // Regen: eng in die Flügel gewickelt, nur nahes Futter weckt ihn; zieht bei Krach nicht um
const BAT_SMELL = 200, BAT_WAKE = 0.9, BAT_FLY = 120, BAT_EAT = 12, BAT_ENVY = 0.6, BAT_ENVY_T = 3.4, BAT_QUARREL = 1.8,
  BAT_SCARED = 8, BAT_FULL = 20, BAT_FRESH_R = 230, BAT_FOLLOW_H = 30;

const easeIn = (x) => Math.pow(x, 2.2);
const easeOut = (x) => 1 - Math.pow(1 - x, 2.2);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const FINDS_N = [0, 3];                 // Fundstellen je Lichtung (im Durchlauf; Andre: mehr Zufall, auch mal keine)
const FINDS_FORCE = new URLSearchParams(location.search).get('finds');   // ?finds=3: so viele (zum Testen)
const CLUE_TEST = new URLSearchParams(location.search).has('clue');      // ?clue: Hinweis auf den Endling auch auf der Testkarte (mit Tank)
const TANK_TEST = new URLSearchParams(location.search).has('tank');      // ?tank: Tank (Energie, Funken, Schwung) auch auf der Testkarte, ohne Hinweis

export class ClearingScene extends Phaser.Scene {
  constructor() { super('clearing'); }

  // Nur laden, was diese Karte braucht: Forscherin, Begleiter, Effekte, Kacheln, Pflanzen, die Arten auf der Karte und
  // nur die Varianten, die für diesen Durchlauf schon ausgewürfelt sind (rollVariant nimmt sie der Reihe nach).
  // Vorher waren es alle Bögen aller Arten und Varianten (über 500 SVGs).
  // data.card: Karte aus der Lichtungswahl (Durchlauf); ohne sie die Testkarte aus ?map= mit allen Arten (wie bisher)
  init(data) {
    this.card = (data && data.card) || null;
    this.mapId = this.card ? this.card.map : TEST_MAP || 'mauritius';
    this.cfg = this.card ? clearingConfig(this.card) : MAPS[this.mapId];
    // Makaken wieder da (Andre, 28. Dezember 2026): Störenfriede der Inseln (klauen Futter, Platz-Makak blockiert einen Lemur-Platz)
    if (LAB && !this.card) { const ql = new URLSearchParams(location.search).get('only'); this.cfg = { ...this.cfg, monkeys: 0, bats: !ql || ql.split(',').includes('flyingfox') ? 1 : 0, parrots: !ql || ql.split(',').includes('parrot') ? 1 : 0 }; }   // Labor (src/lab.js): ein Flughund-Paar   // Labor (src/lab.js): nur Dodo, Schildkröte und Ralle
    // Insel (Bild und Plätze): im Durchlauf eine passende des Typs, auf der Testkarte die aus ?map=
    const maps = this.registry.get('art').maps;
    // an der Reling schon ausgesucht (card.isle: die Insel, die man im Wolkenloch gesehen hat)
    this.isleId = this.card ? (this.card.isle && maps[this.card.isle] ? this.card.isle : pickIsle(maps, this.card, exp.isles)) : maps[TEST_ISLE] ? TEST_ISLE : this.mapId;
    if (this.card) exp.isles.push(this.isleId);
    // Hinweis auf den Endling (src/clue.js): der nächste der Reihe, wenn die Karte einen zeigt
    const clue = (this.card ? this.card.clue : CLUE_TEST) && !this.cfg.endling && exp.clues < cluesNow(biomeOf(this.mapId)).length;
    this.clueKind = clue ? cluesNow(biomeOf(this.mapId))[exp.clues] : null;
  }

  preload() {
    trackTextures(this);                   // Bilder beim Verlassen freigeben (src/texMem.js)
    const art = this.registry.get('art');
    const RES = this.registry.get('RES');
    const cfg = this.cfg, md = art.maps[this.isleId];
    setMap(cfg, md);
    this.ice = !!md.edge && md.biome !== 'australia';   // Eiszeit: Karte mit Rand statt Meer, aber nicht das Outback
    this.gk = this.ice ? 'girlw' : md.biome === 'australia' ? 'girls' : 'girl';   // Eiszeit: Winterkleidung (plan.md 6d.6), Australien: Strohhut (6f.2)
    preloadSounds(this);
    // wie viele Tiere je Art würfeln (Flughunde: ein Wurf je Paar, Papageien: jeder Vogel)
    const rolls = {};
    for (const a of ANIMALS) rolls[a.sp] = (rolls[a.sp] || 0) + 1;
    if (cfg.bats) rolls.flyingfox = cfg.bats;
    if (cfg.parrots) rolls.parrot = cfg.parrots * PAR_N;
    if (ROO_TEST) rolls.kangaroo = (rolls.kangaroo || 0) + 1;   // Test-Känguru würfelt seine Variante wie jedes Tier (?variant=E3 erzwingt)
    const kinds = new Set([this.gk, this.mapId !== 'tutorial' && companion() !== 'parrot' ? companion() : 'robo', 'fx', 'tile', 'prop', 'prof', ...Object.keys(rolls)]);
    if (cfg.monkeys) kinds.add('macaque');
    if (cfg.dingos) kinds.add('dingo');           // Dingos (src/dingo.js): Störenfriede im Outback
    if (cfg.cockatoos) kinds.add('cockatoo');     // Kakadus (src/cockatoo.js): Störenfriede am Billabong und im Regenwald
    if (rolls.smilodon) kinds.add('ptarmigan');   // Schneehühner: Beute der Säbelzahnkatze (src/smilodon.js)
    if (ENDLING_TEST || cfg.endling) kinds.add(cfg.endling === 'bear' ? 'bear' : 'elephantbird');
    if (cfg.endling === 'bear') { kinds.add('smilodon'); kinds.add('cavebat'); }   // Bärenhöhle: die Säbelzahnkatze jagt das Junge   // Höhlenbärin (src/caveBear.js)   // Endling (src/endling.js), ?endling: zum Ansehen auf jeder Lichtung
    this.variantQueue = null;
    const queue = {};
    for (const [sp, n] of Object.entries(rolls)) {
      queue[sp] = [];
      for (let k = 0; k < n; k++) {
        const id = this.rollVariant(sp);
        queue[sp].push(id);
        if (id) kinds.add(sp + id);
      }
    }
    // Lockruf III (Donnervogel): das angelockte Tier ist öfter selten
    if (this.card && exp.boni && exp.boni.callRare) for (const sp of Object.keys(this.card.lured || {})) {
      const all = art.variants[sp] || {}, ids = Object.keys(all).filter((id) => all[id].tier === 'rare'), k = (queue[sp] || []).findIndex((id) => !id);
      if (k >= 0 && ids.length && Math.random() < exp.boni.callRare) { queue[sp][k] = ids[Math.floor(Math.random() * ids.length)]; kinds.add(sp + queue[sp][k]); }
    }
    // Karte „seltenes Tier“: das erste Tier dieser Art bekommt garantiert eine Variante der Stufe (welche, ist Zufall)
    const c = this.card;
    if (c && c.reward === 'rare' && queue[c.sp] && queue[c.sp].length) {
      const all = art.variants[c.sp] || {}, ids = Object.keys(all).filter((id) => all[id].tier === c.tier);
      if (ids.length) {
        const id = ids[Math.floor(Math.random() * ids.length)];
        queue[c.sp][0] = id;
        kinds.add(c.sp + id);
      }
    }
    this.variantQueue = queue;
    // Huckepack: die Crew-Schildkröte (nicht auf der Übungsinsel und der Endling-Lichtung)
    this.hornRide = this.mapId !== 'tutorial' && !cfg.endling && exp.boni && exp.boni.horn != null ? exp.boni.horn : null;
    if (this.hornRide != null) { kinds.add('meiolania'); if (exp.boni.hornVariant) kinds.add('meiolania' + exp.boni.hornVariant); }
    // Arten-Bonus Beutel (Känguru, src/young.js): höchstens ein kleines Tier hat ein Junges dabei; nicht auf der Übungsinsel und der
    // Endling-Lichtung, und nicht mehr, wenn schon ein Junges im Beutel ist
    this.youngRoll = this.mapId !== 'tutorial' && !cfg.endling ? rollYoung(rolls, (exp.boni && exp.boni.young) || 0) : null;
    if (this.youngRoll) for (const k of youngSheets(this.youngRoll.sp, queue[this.youngRoll.sp], art.sheets)) kinds.add(k);
    if (exp.pouch) for (const k of youngSheets(exp.pouch.sp, [exp.pouch.variant], art.sheets)) kinds.add(k);   // das Junge im Beutel
    if ((this.youngRoll && this.youngRoll.mode === 'pouch') || exp.pouch) kinds.add('girlp');   // Beutel-Ebenen über Ivy
    for (const name of Object.keys(art.sheets)) {
      if (!kinds.has(name.split('-')[0]) || this.textures.exists(name)) continue;
      this.load.svg(name, `art/${name}.svg`, { scale: sheetRes(name, RES) });
    }
    const plugWalls = Object.values(md.plugs || {}).flatMap((p) => p.walls);
    for (const c of [...md.chunks, ...(md.fogChunks || []), ...(md.walls || []), ...plugWalls]) if (!this.textures.exists(c.key)) this.load.svg(c.key, `art/${c.key}.svg`, { scale: Math.min(RES, 2) });
    // Blase über verjagten Dingos zeigt den Riesenwaran (src/megalania.js draw)
    if ((cfg.dingos || (exp.boni && exp.boni.prey)) && !this.textures.exists('icon-megalania'))   // dazu die Beute der Witterung
      this.load.svg('icon-megalania', 'art/icon-megalania.svg', { scale: 2 });
    // Fische für die Blasen beim Angeln (nicht auf der Übungsinsel, der Endling-Lichtung und Karten ohne Wasser, wie src/fishing.js)
    if (this.mapId !== 'tutorial' && !cfg.endling && (!md.edge || md.pond || md.biome === 'australia')) for (const id of FISH_IDS) if (!this.textures.exists(`fish-${id}`)) this.load.svg(`fish-${id}`, `art/fish-${id}.svg`, { scale: RES });
    const ck = this.clueKind && `clue-${this.clueKind}`;
    if (ck && !this.textures.exists(ck)) this.load.svg(ck, `art/${ck}.svg`, { scale: RES });
    // Ladebalken (DOM, liegt schon seit dem Seitenaufruf da, siehe index.html)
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

  create() {
    this.prints = null;                                   // Fußstapfen der letzten Lichtung vergessen (Phaser behält das Szenen-Objekt)
    this.art = this.registry.get('art');
    this.RES = this.registry.get('RES');
    this.S = this.art.sheets;
    for (const [name, m] of Object.entries(this.S)) {
      if (!this.textures.exists(name)) continue;           // gehört nicht zu dieser Karte (siehe preload)
      sliceSheet(this.textures.get(name), m, this.RES);   // m.C: Spalten (große Tiere weniger, sonst zu breit für die Grafikkarte)
    }
    // Australien: Dürre-Stufe (src/drought.js) macht aus der gebackenen Karte eine trockenere Kopie (weniger Wasser, mehr Kruste)
    this.dry = dryStage(this.art.maps[this.isleId]);
    const dr = applyDrought(this.art.maps[this.isleId], this.dry);
    const isl = labGrass(dr.isl, ANIMALS);   // Labor: kaum hohes Gras (src/lab.js)
    this.isl = isl;
    radioLook.winter = this.ice;                       // Eiszeit: Noah funkt mit Bommelmütze
    radioLook.summer = isl.biome === 'australia';      // Australien: Ivy funkt mit Strohhut
    this.N = isl.N;
    this.land = isl.land;
    this.height = isl.height || null;           // 1 = Plateau (eine niedrige Stufe, isl.E Weltpixel)
    this.E = isl.E || 16;
    this.rampMap = new Map((isl.ramps || []).map((r) => [r.tx * this.N + r.ty, r.dir]));
    this.blocks = [];
    this.pileList = null;                 // Schneehaufen fürs Durchsichtigwerden (seeThrough), je Lichtung neu

    // Boden (in Stücken)
    for (const c of isl.chunks) this.add.image(c.x, c.y, c.key).setOrigin(0, 0).setScale(1 / Math.min(this.RES, 2)).setDepth(-1e5);
    drawDried(this, dr.dried, isl.dryPal);   // ausgetrocknetes Wasser
    // Karten ohne Meer (Eiszeit, plan.md 6d.8): Nebel hinter dem Randgürtel, über allen Figuren und Objekten
    // Nebelstücke haben 3 px Rand (tools/build-art.cjs); halb durchsichtig gäbe die Überlappung einen hellen Strich: rechts und
    // unten abschneiden, dann stoßen die Stücke genau aneinander
    this.fogImgs = (isl.fogChunks || []).map((c) => { const k = Math.min(this.RES, 2);
      return this.add.image(c.x, c.y, c.key).setOrigin(0, 0).setScale(1 / k).setCrop(0, 0, Math.round((c.w - 6) * k), Math.round((c.h - 6) * k)).setDepth(9.5e4); });
    // Höhle (maps/cave.cjs): Felswände in Streifen, jeder mit seiner Tiefe (hinten hoch, vorn ein niedriger Rand)
    for (const w of isl.walls || []) this.add.image(w.x, w.y, w.key).setOrigin(0, 0).setScale(1 / Math.min(this.RES, 2)).setDepth(w.d);
    // Geröllwände: je Durchlauf ist nur einer der drei Gänge offen (zufällig, ?cave=up|right|down zum Testen); die anderen
    // sperrt eine Wand weit hinten im Dunkeln, man sieht von der Gabelung aus nicht, welcher es ist
    if (isl.plugs) {
      const ids = Object.keys(isl.plugs), q = new URLSearchParams(location.search).get('cave');
      this.caveOpen = ids.includes(q) ? q : ids[Math.floor(Math.random() * ids.length)];
      this.land = isl.land.slice();
      for (const [id, pl] of Object.entries(isl.plugs)) {
        if (id === this.caveOpen) continue;
        for (const [tx, ty] of pl.tiles) this.land[tx * this.N + ty] = 0;
        for (const w of pl.walls) this.add.image(w.x, w.y, w.key).setOrigin(0, 0).setScale(1 / Math.min(this.RES, 2)).setDepth(w.d);
      }
      for (const b of isl.spots.cave.branches) b.ok = b.id === this.caveOpen;
      // Merkspiel: draußen an der Wand ein Bär mit Zeichen (zufällig je Durchlauf); nur der Stein am offenen Gang zeigt dasselbe
      const cs = isl.spots.cave, n = this.S['prop-paintstone'].N, key = Math.floor(Math.random() * n);
      const others = [...Array(n).keys()].filter((i) => i !== key).sort(() => Math.random() - 0.5);
      this.cavePaint = key;
      if (cs.paintWall) this.sprite('prop-paintwall', key, cs.paintWall.x, cs.paintWall.y).setDepth(cs.paintWall.d);
      for (const b of cs.branches) {
        if (!b.stone) continue;
        const img = this.sprite('prop-paintstone', b.ok ? key : others.pop(), b.stone.x, b.stone.y).setDepth(b.stone.y);
        this.blocks.push({ x: b.stone.x, y: b.stone.y - 2, r: 14, kind: 'paintstone', img });
      }
    }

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
    this.crowns = [];                   // Kronen, die sich im Wind wiegen (Eukalyptus)
    this.trees = [];                    // große Bäume (Krone wird durchsichtig, wenn jemand dahinter steht)
    this.grassAt = new Map();           // Kachel → Büschel hohen Grases
    this.grassImgs = [];
    this.termites = [];
    this.scrubs = [];                   // Salzbüsche (Australien): begehbar, Ivy versteckt sich darin (src/lab.js)
    for (const p of isl.props) {
      // keine Grasbüschel auf der Plattform oder der Rampe davor
      if (p.kind === 'tuft' && (this.inLift(p, 1.15) || Math.hypot(p.x - (GATE[0].x + GATE[1].x) / 2 + 13, (p.y - (GATE[0].y + GATE[1].y) / 2 - 6) * 2) < 40)) continue;
      const img = this.sprite(p.key, p.frame || 0, p.x, p.y);
      if (p.scale) img.setScale(p.scale / this.RES);
      if (p.flip) img.setFlipX(true);
      img.setDepth(p.y);
      if (p.kind === 'scrub' || p.kind === 'fern') {   // Farne im Regenwald verstecken Ivy auch
        img.rT = 0; img.ph = 0; img.sx0 = img.scaleX; img.sy0 = img.scaleY; this.scrubs.push({ p, img }); }
      if (p.kind === 'termite' && !p.high) this.termites.push({ p, img });   // Ameisenigel: Hügel lassen sich aufmachen (src/echidna.js)
      if (p.high) img.setY(p.y - this.E).setDepth(p.y + 34);    // auf dem Plateau
      if (p.kind === 'palm') { img.phase = Math.floor((p.phase || 0) * 24); this.palms.push(img); }
      if (p.kind === 'ebony' || p.kind === 'baobab' || p.kind === 'tamarind') { img.base = { x: p.x, y: p.y }; this.trees.push(img); }
      // Bäume mit eigener Krone (Eukalyptus, Ebenholz, Affenbrot, Tamarinde, Mangrove, Schraubenbaum, Lärche, Fichte): die Krone
      // liegt als eigenes Bild über dem Stamm und wiegt sich leicht im Wind (draw); sie wird wie die großen Bäume durchsichtig
      if (p.crown && p.kind !== 'palm' && this.S[`prop-${p.kind}c`]) {
        const c = this.sprite(`prop-${p.kind}c`, p.frame || 0, p.x + p.crown.x, img.y + p.crown.y).setDepth(img.depth + 0.5);
        if (p.scale) c.setScale(p.scale / this.RES);
        if (p.flip) c.setFlipX(true);
        c.base = { x: p.x, y: p.y }; c.ph = (p.x * 0.011 + p.y * 0.017) % (Math.PI * 2); c.amp = (0.8 + ((p.x * 7 + p.y * 3) % 5) * 0.12) * (SWAY_AMP[p.kind] || 1);
        this.trees.push(c);
        this.crowns.push(c);
      }
      if (p.block) this.blocks.push({ x: p.x + p.block.x, y: p.y + p.block.y, r: p.block.r, kind: p.kind, img });
      // hohes Gras: Büschel nach Kachel gemerkt (Rascheln, wenn jemand hindurchläuft; leichter Wind)
      if (p.kind === 'tallgrass') {
        img.rT = 0; img.ph = (p.x * 0.013 + p.y * 0.021) % (Math.PI * 2);
        const k = this.tileIdx(p.x, p.y);
        img.tk = k; img.fk = 1; img.sx0 = img.scaleX; img.sy0 = img.scaleY;
        if (!this.grassAt.has(k)) this.grassAt.set(k, []);
        this.grassAt.get(k).push(img);
        this.grassImgs.push(img);
      }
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
      img: this.sprite(`${this.gk}-idle`, 0, G_START.x, G_START.y).setScale(CS / this.RES), trail: [{ x: G_START.x, y: G_START.y }] };
    // Begleiter: Robo-Papagei sitzt auf ihrer Schulter, schon beim Hinunterfahren (src/robo.js); oder der Robo-Hund, wenn er
    // vor dem Aufbruch gewählt wurde (src/robodog.js, nicht auf der Übungsinsel)
    this.species = (sp) => SPECIES[sp];
    // auf der Endling-Lichtung kein Begleiter (Andre, 17. Dezember 2026): ein leerer Platzhalter mit derselben Schnittstelle
    const NO_ROBO = { kind: 'none', unlocked: false, always: false, charge: 0, state: 'none', update() {}, draw() {}, targets: () => [], caught() {}, use: () => false };
    this.robo = this.cfg.endling ? NO_ROBO : this.mapId !== 'tutorial' && companion() === 'dog' ? new Dog(this, CS, FPS) : this.mapId !== 'tutorial' && companion() === 'sloth' ? new Sloth(this, CS, FPS) : this.mapId !== 'tutorial' && companion() === 'magpie' ? new Magpie(this, CS, FPS) : this.mapId !== 'tutorial' && companion() === 'squirrel' ? new Squirrel(this, CS, FPS) : new Robo(this, CS, FPS);
    this.robo.tutorial = this.mapId === 'tutorial';
    this.endling = this.cfg.endling === 'bear' ? new CaveBear(this, CS, FPS, this.isl.spots.cave) : this.cfg.endling ? new ElephantBird(this, CS, FPS, this.isl.spots.endling) : ENDLING_TEST ? new ElephantBird(this, CS, FPS) : null;
    // Tiere
    this.animals = ANIMALS.map((a) => a.tree || a.rock ? a : { ...a, ...this.outOfShadow(a) }).map((a, i) => this.withVariant({
      i, sp: a.sp, S: SPECIES[a.sp], x: a.x, y: a.y, home: { x: a.x, y: a.y }, state: 'wild', back: false, mirror: !!a.mirror,
      walkAcc: 0, wander: null, nextWander: 2 + 2.5 * i, trail: [{ x: a.x, y: a.y }],
      mode: a.sp === 'skink' ? 'hidden' : a.sp === 'rail' ? 'hide' : a.sp === 'lemur' ? 'up' : a.sp === 'hippo' ? 'float' : 'rest', hideT: 0, calmT: 0, eatT: 0, fruit: null, patience: 0,
      sprints: 0, rustleT: 1 + i * 0.7,
      rock: a.rock || null, seen: a.sp === 'skink' ? 0 : 1, lift: a.sp === 'lemur' ? LEM_UP : 0,
      tree: a.tree || null, seats: a.seats || null, meadow: a.meadow || null, floatFor: 4,
      herd: a.herd, herdC: a.herdC || null, mother: !!a.mother,
      img: this.sprite(`${a.sp}-idle`, 0, a.x, a.y).setScale(CS / this.RES),
    }));
    // Arten-Bonus Vertrauter (Beutelwolf in der Crew): mit dieser Chance kommt ein friedliches Tier gleich zu Ivy und folgt wie ein
    // Beutelwolf (src/thylacine.js, eigene Instanz); vor den Arten-Modulen gewählt, damit die es auslassen
    { const ch = this.mapId !== 'tutorial' && !this.cfg.endling ? (exp.boni && exp.boni.fam) || 0 : 0;
      const pool = ch && Math.random() < ch ? this.animals.filter((a) => FAM_SP.has(a.sp) && a.state === 'wild' && !a.bonus) : [];
      this.famA = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      if (this.famA) this.famA.fam = true; }
    // Mammutherden (src/herd.js); die Mutter bekommt ihr Kalb (gleiche Variante, zählt nicht zu den nötigen Tieren)
    this.herds = new Herds(this, { CS, ALERT_T, FPS, smellK: () => smellK() * (this.isSnow ? SNOW_SMELL : 1), calmK, travelCalf: this.art.figs.mammoth ? this.art.figs.mammoth.TRAVEL_CALF : 20 });
    this.herds.addCalves((m) => {
      const c = this.withVariant({
        i: this.animals.length, sp: 'mammoth', S: SPECIES.mammothCalf, x: m.x + 50 * CS, y: m.y + 8 * CS, home: { x: m.x, y: m.y }, state: 'wild',
        back: false, mirror: m.mirror, walkAcc: 0, trail: [{ x: m.x, y: m.y }], mode: 'tag', hideT: 0, seen: 1, lift: 0,
        img: this.sprite('mammoth-calfIdle', 0, m.x, m.y).setScale(CS / this.RES),
      }, m.variant || null);
      this.animals.push(c);
      return c;
    });
    // Wollnashörner (src/rhino.js): nur der Ansturm
    this.rhinos = new Rhinos(this, { CS, ALERT_T, FPS, calmK, runTravel: this.art.figs.rhino ? this.art.figs.rhino.RUN_TRAVEL : 60 });
    this.rhinos.headstrong = this.card ? exp.boni.headstrong || 0 : 0;   // Dickschädel: zielt genauer auf Wehen
    // Riesenalke (src/auk.js): scheu an Land, Angeln lockt sie an
    this.auks = new Auks(this, { CS, FPS });
    // Riesenhirsche (src/deer.js): röhren = bewegen, still = stillstehen
    this.deers = new Deers(this, { CS, FPS, calmK, runTravel: this.art.figs.deer ? this.art.figs.deer.RUN_TRAVEL : 57 });
    // Säbelzahnkatzen (src/smilodon.js): dösen, jagen, lauern; von hinten anschleichen
    const sf = this.art.figs.smilodon || {};
    this.cats = new Smilodons(this, { CS, FPS, calmK, travel: sf.TRAVEL || 28, runTravel: sf.RUN_TRAVEL || 48, stalkTravel: 16, sulkTravel: 20 });
    // Labradorenten (src/duck.js): zugefrorener See mit Löchern und Schollen; ohne Enten bleibt der See offen
    this.ducks = NEU ? new DucksNeu(this, { CS, FPS, calmK }) : new Ducks(this, { CS, FPS, calmK });   // neu: offener Tümpel, Gründeln (src/duckNeu.js)
    // Riesenpfeifhasen (src/pika.js): Bau im Geröll, Heuhaufen
    this.pikas = new Pikas(this, { CS, FPS, calmK });
    // Riesenkängurus (src/kangaroo.js): warten durstig im Schatten, trinken an gegrabenen Sickerlöchern
    this.roos = new Roos(this, { FPS });
    // Landkrokodile (src/quinkana.js): lauern im Wasserloch, kommen für einen Fisch heraus
    this.crocs = new Crocs(this, { CS, FPS });
    // Riesenwarane (src/megalania.js): lauern an Land, jagen die Dingos, wenn Ivy sie mit Futter heranlockt
    this.monitors = new Monitors(this, { CS, FPS });
    // Hornschildkröten (src/meiolania.js): pendeln zwischen Wasser und Busch, Blick in Laufrichtung
    this.horns = new Hornturtles(this, { CS, FPS });
    // Beutelwölfe (src/thylacine.js): schauen aus dem Versteck, folgen Ivy in Abstand, fassen Vertrauen (nach den Waranen: deren Lauerplätze meiden)
    this.thylacines = new Thylacines(this, { CS, FPS });
    // Ameisenigel (src/echidna.js): kühlen sich im Wasserloch, schlecken an aufgemachten Termitenhügeln
    // Paradiessittiche (src/parakeet.js): zuerst, sie nehmen sich einen Hügel als Nest (den macht niemand auf)
    this.parakeets = new Parakeets(this, { CS, FPS }, this.termites);
    this.echidnas = new Echidnas(this, { CS, FPS }, this.termites);
    // Donnervögel (src/thunderbird.js): staksen am Ufer, kommen zum Ruf einer Beute (Sittich, Ameisenigel)
    this.thunderbirds = new Thunderbirds(this, { CS, FPS });
    // Labor (?lab, src/lab.js): Dodo, Schildkröte und Ralle mit Wachsamkeits-Rhythmus statt ihrer Hürde
    this.lab = new Lab(this, { CS, FPS, step: this.card ? exp.step : null, tasty: this.card ? exp.boni.tasty : null, camo: this.card ? exp.boni.camo : 0, soft: this.card ? exp.boni.soft : 1, freezeK: this.card ? exp.boni.freezeK || 1 : 1, fillK: this.card ? exp.boni.fillK || 1 : 1, hoard: this.card ? exp.boni.hoard : null, lure: this.card ? exp.boni.lure || 1 : 1 });
    LURE.k = this.lab.smellK;   // Lockente: auch Flughunde und Mammuts riechen Futter weiter   // step: Schwierigkeit je Lichtung (neues Fangsystem)
    this.familiar = this.famA ? new Thylacines(this, { CS, FPS, vRef: SPECIES.thylacine.follow }, this.famA) : null;
    // Dingos (src/dingo.js): streunendes Rudel, frisst Futter, trinkt an Löchern, jagt das Känguru weg
    const df = this.art.figs.dingo || {};
    this.dingos = new Dingos(this, this.cfg.dingos || 0, { CS, FPS, speed: SPEED, travel: df.TRAVEL || 24, runTravel: df.RUN_TRAVEL || 41 });
    // Kakadus (src/cockatoo.js): Schwärme in Uferbäumen, Alarmanlage (Billabong, Regenwald; je Lichtung nur eine Art Störenfriede)
    this.cockatoos = new Cockatoos(this, this.cfg.cockatoos || 0, { CS, FPS });
    // Teratorns (src/teratorn.js): kreisen, landen am Futter; kleine Tiere fürchten sie, Nashörner jagen sie fort
    this.teratorns = new Teratorns(this, { CS, FPS, calmK });
    this.young = this.youngRoll ? new Young(this, this.youngRoll, { CS, FPS }) : null;
    // Flecken hohen Grases: Kachelmitten je Fleck (für die Fluchtziele der Rotralle)
    this.patchTiles = new Map();
    if (isl.tall) for (let tx = 0; tx < this.N; tx++) for (let ty = 0; ty < this.N; ty++) {
      const id = isl.tall[tx * this.N + ty];
      if (!id) continue;
      if (!this.patchTiles.has(id)) this.patchTiles.set(id, []);
      this.patchTiles.get(id).push({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
    }
    // Rallen sitzen anfangs auf der Kachel ihres Flecks, die der Fleckmitte am nächsten ist
    for (const a of this.animals) {
      if (a.sp !== 'rail') continue;
      const tiles = this.patchTiles.get(this.tallAt(a.x, a.y)) || [...this.patchTiles.values()].flat();
      const p = tiles.reduce((b, q) => (dist(q, a) < dist(b, a) ? q : b), tiles[0]);
      if (p) { a.x = p.x; a.y = p.y; a.home = { ...p }; a.trail = [{ ...p }]; }
    }
    // Zwergflusspferd: Weg Lagunenmitte → Wasserrand → Ufer → Weide (gerade Linie von der Weide zur Mitte)
    for (const a of this.animals) if (a.sp === 'hippo' && a.meadow) a.route = this.hippoRoute(a.home, a.meadow);
    this.flat = new Map();              // platt getretenes hohes Gras: Kachel → bis wann
    this.followers = [];                // vorn = direkt hinter ihr
    if (ROO_TEST) {
      // Test: ein Riesenkänguru hüpft von Anfang an hinter Ivy her (zählt nicht zu den nötigen Tieren, wird nicht gerettet)
      const g0 = this.girl, x = g0.x + 60, y = g0.y + 10;
      const roo = { i: this.animals.length, sp: 'kangaroo', vk: 'kangaroo', S: SPECIES.kangaroo, x, y, home: { x, y }, state: 'follow', bonus: true, rooTest: true,
        back: false, mirror: false, walkAcc: 0, trail: [{ x, y }], mode: 'rest', hideT: 0, calmT: 0, seen: 1, lift: 0,
        img: this.sprite('kangaroo-idle', 0, x, y).setScale(CS / this.RES) };
      this.withVariant(roo);
      this.animals.push(roo); this.followers.push(roo);
    }
    this.hornT = null;
    if (this.hornRide != null) {
      const g0 = this.girl, x = g0.x + 70, y = g0.y + 14;
      const h = { i: this.animals.length, sp: 'meiolania', vk: 'meiolania', S: SPECIES.meiolania, x, y, home: { x, y }, state: 'follow', bonus: true, crew: true,
        back: false, mirror: false, walkAcc: 0, trail: [{ x, y }], mode: 'rest', hideT: 0, calmT: 0, seen: 1, lift: 0,
        img: this.sprite('meiolania-idle', 0, x, y).setScale(CS / this.RES) };
      this.withVariant(h, exp.boni.hornVariant && this.art.variants.meiolania[exp.boni.hornVariant] ? exp.boni.hornVariant : null);
      this.animals.push(h); this.followers.push(h);
      this.hornT = h;
    }
    // Ruf der Art schon aufgenommen? Gilt für den ganzen Durchlauf (nur die Übungsinsel für sich); was der Papagei
    // zuletzt gehört hat (lastCall), bleibt dagegen auf jeder Lichtung neu
    this.recorded = this.mapId === 'tutorial' ? {} : exp.recorded;
    this.recProgress = {};
    this.seq = null;                    // laufender Ablauf (aufnehmen, Note, fangen)
    this.phase = 'descend';             // descend → open (Rampe) → play → close (Rampe) → rise → done
    this.phaseT = 0;
    this.leftLift = false;
    this.scan = new ArmScan(this, CS);   // Arm-Scan bei neuen Arten (plan.md 8d.5, src/armScan.js)
    this.hintGiven = false;
    this.leaveAnyway = false;           // trotz fehlender Tiere hochfahren (Rückfrage mit Ja beantwortet)
    this.onLiftStill = 0;
    this.fruits = [];
    this.told = toldMap();              // welche Funksprüche schon kamen (Erklärungen: je Browser nur einmal, src/told.js)
    this.quiet = false;                 // Leise-Sohlen: schleicht gerade (Schalter)

    this.wid = pickWeather(this.mapId, LAB && !this.card ? 'changeable' : this.cfg.weather);   // Labor: wechselhaft (Skink)
    this.isNight = this.wid === 'night';  // Nacht: Aufbau (Platz-Makaken schlafen, ein Flughund-Paar mehr) und Verhalten
    this.isSnow = this.wid === 'snow';    // Schneefall (Eiszeit): leiser, Futter duftet weniger, je Art plan.md 6d.5
    this.setupLife();
    this.setupMonkeys();
    this.setupSeatMonkeys();
    this.setupBats();
    this.setupParrots();
    this.lab.late();   // Labor: Flughunde und Papageien übernehmen
    if (this.endling && this.endling.neu) this.lab.startEndling();   // Elefantenvogel im neuen System: Futterbeutel
    this.lastCall = null;               // zuletzt gehörter Ruf (Art): den plappern Papageien nach
    this.lureCd = 0;                    // Pause des Lockvogels
    this.lures = [];                    // Ringwellen der Lockrufe

    // Effekte: jedes Bild neu aus einem Vorrat von Bildern
    this.fxPool = [];
    // erst beim Zeichnen angelegt: beim Neustart der Szene (nächste Lichtung) sind die alten schon zerstört
    this.shoes = this.carry = this.noiseG = this.batShade = this.alertRing = this.scentG = this.preyTag = null;
    this.fxUsed = 0;
    this.links = this.add.graphics().setDepth(1e5);

    // Kamera
    const cam = this.cameras.main;
    cam.setBackgroundColor(isl.fog || isl.deep || '#3A968F');
    this.camFocus = null;
    this.camTarget = { x: this.girl.x, y: this.girl.y - 40 };   // (Test ?bear=find|echo: Ivy steht schon woanders)
    this.fitCamera();
    cam.centerOn(this.camTarget.x, this.camTarget.y);
    const onResize = () => this.fitCamera();
    this.scale.on('resize', onResize);

    // Angeln (src/fishing.js): Fischschatten am Ufer, Auswerfen als Kontext-Aktion an E (nicht auf der Übungsinsel und der Endling-Lichtung)
    // Watfährte (Landkrokodil-Bonus): Tiefwasser-Schatten, Ivy watet hinein (src/fishing.js deepPlaces)
    this.deep = exp.boni && exp.boni.deep ? { n: exp.boni.deep, fish: exp.boni.deepFish } : null;
    // Witterung (Arten-Bonus des Riesenwarans): seltene (II: auch epische) Tiere markiert, III mit Pfeil am Bildrand
    this.scent = (exp.boni && exp.boni.scent) || 0;
    this.prey = null; this.preyOff = false; this.preyMiss = null;   // Witterung im neuen System: Beute dieser Lichtung (pickPrey)
    // Einigeln (Arten-Bonus des Ameisenigels): so oft auf dieser Lichtung zählt Aufschrecken nicht
    this.curlLeft = this.mapId !== 'tutorial' ? (exp.boni && exp.boni.curl) || 0 : 0;
    this.fishing = this.mapId !== 'tutorial' && !this.cfg.endling && (!isl.edge || isl.pond || isl.biome === 'australia') ? new Fishing(this, CS) : null;   // ohne Wasser kein Angeln (Outback: Wasserloch, Fische sind dort auch Köder)
    // Fang (src/fishing.js): im Durchlauf gleich gespeichert (Fischbuch, Aquarium, Wissen), auf Testkarten nur die Meldung
    this.onFish = (f, quiet = false) => { const tier = FISH[f.id].tier, res = this.card ? addFish(f, tier) : fishResult(f, tier); if (!quiet) fishToast(f, res); this.auks.onFish(f);   // quiet: dem Riesenalk zugeworfen, keine Meldung
      // Fischzug (Riesenalk-Bonus): die ersten n Fische je Lichtung geben +1 Energie
      if (this.tank && (this.fishE || 0) < (exp.boni.fishEnergy || 0)) { this.fishE = (this.fishE || 0) + 1; this.addEnergy(this.girl, 1, 'fish'); }
      if (this.isl.biome === 'australia' && !quiet && tier === 'common') this.addBait(f.id, this.lab && this.lab.on ? BAIT_NEU : BAIT_PER_FISH); };   // wie beim Riesenalk: nur häufige Fische als Köder, seltene behält Ivy
    // Fähigkeiten (plan.md 5.4): kein Gürtel mehr, jede hat ihre Taste und ihren Knopf. Angel und Handschaufel sind
    // Kontext-Aktionen an E (am Wasser, an Hügeln); Köderfische liegen im Futterbeutel.
    this.tools = [...(this.cfg.tools || ['food', 'soles']), ...(this.fishing ? ['rod'] : [])];
    this.bait = BAIT_TEST; this.baitIds = Array(BAIT_TEST).fill('barramundi');   // Köderfische (Outback): jeder Fang gibt einen
    this.stamina = 1; this.tired = false; this.runOn = false; this.running = false;   // Rennen: Ausdauer 0..1, leer gelaufen, Schalter (Touch), rennt gerade
    this.skills = new Skills([...(this.tools.includes('food') ? ['food'] : []), 'run', ...(this.tools.includes('soles') ? ['sneak'] : [])], (id) => this.useSkill(id));
    // Knopf des Begleiters über dem Futter-Knopf (F)
    this.companion = new CompanionButton(() => this.useRobo(), ['dog', 'sloth', 'magpie', 'squirrel'].includes(this.robo.kind) ? this.robo.kind : 'robo');
    this.companion.show(false);
    // Wetter: Sonne ist normal; „wechselhaft“ = ab und zu Wolken (beginnt bewölkt, damit man den ersten Sonnenmoment sieht)
    // Regen (src/weather.js): bedeckt, Tropfen, Pfützen; Krach reicht nur halb so weit
    const wid = this.wid;
    // Nebel: um Ivy klar, weiter weg dicht; Tiere sehen Ivy später (FOG_SEE)
    this.weather = wid === 'changeable' ? { sun: false, t: 0, next: FIRST_CLOUD, k: 1 } : wid === 'rain' ? { sun: false, rain: true, k: 1 }
      : wid === 'fog' ? { sun: false, fog: true, k: 1 } : wid === 'night' ? { sun: false, night: true, k: 0 }
      : wid === 'snow' ? { sun: false, snow: true, k: 0.6 } : { sun: true, k: 0 };
    this.rain = wid === 'rain' ? new Rain(this) : null;
    this.snow = wid === 'snow' ? new Snow(this) : null;   // Flocken und heller Schleier
    this.fog = wid === 'fog' ? new Fog(this) : null;
    this.nightFx = wid === 'night' || isl.cave ? new Night(this) : null;   // dunkel, Lichtkreis um die Antenne, Glühwürmchen; in der Höhle immer (je nach Tiefe)
    // Höhle der Bärin: draußen Schneesturm, im Höhlenmund flaut er ab, drinnen ist es still
    this.storm = isl.cave ? new Snow(this, () => Math.max(0, Math.min(1, (isl.spots.cave.mouth.x - 60 - this.girl.x) / 220))) : null;
    this.cloudVeil = this.add.rectangle(0, 0, 10, 10, 0x55606A).setOrigin(0).setDepth(1.05e5).setAlpha(0);
    // Glut (Dürre-Stufe 2, src/drought.js): alles ausgeblichen wie in der Mittagshitze (heller, warmer Schleier, sanft pulsierend),
    // dazu öfter Staubteufel. Bei Dürre (Stufe 1) ein Hauch davon
    this.heatVeil = this.dry ? this.add.rectangle(0, 0, 10, 10, 0xFFF1D6).setOrigin(0).setDepth(1.04e5).setBlendMode(Phaser.BlendModes.SCREEN).setAlpha(0) : null;
    this.cloudShade = this.add.graphics().setDepth(-9e4);
    this.sunRays = this.add.graphics().setDepth(1.06e5).setBlendMode(Phaser.BlendModes.ADD);   // Durchbruch der Sonne
    this.heat = this.add.graphics();                                                             // Flimmern über Sonnenfelsen
    // HUD oben links: Tierarten dieser Karte mit „gerettet / vorhanden“
    this.totals = {};
    for (const a of this.animals) if (!a.extra && !a.rooTest && !a.crew) this.totals[a.sp] = (this.totals[a.sp] || 0) + 1;   // je Flughund-Paar einer
    this.roster = new Roster(this.totals);
    // Versorgungskapsel (testweise auf jeder Karte eine, gleich nach dem Ankommen) und die Boni darunter
    this.drop = new SupplyDrop(this);
    this.dropT = null;                  // Sekunden bis zur Ansage
    this.boniBar = new BoniBar(this.roster.el);
    // Tank der Arche oben rechts (nur im Durchlauf): Zeitenergie und die Kosten des nächsten Sprungs
    this.lineNoise = new LineNoise(this, { ALERT_T, CS, RAIN_NOISE });   // die Schlange macht Lärm (src/lineNoise.js)
    this.tank = this.card || CLUE_TEST || TANK_TEST ? new Tank(exp.energy, this.cfg.endling ? null : Math.max(0, jumpCost(exp.step + 2) - (isWinter() ? exp.boni.iceJump || 0 : isAustralia() ? exp.boni.ausJump || 0 : 0)), exp.amber, exp.clues) : null;   // + Bernstein im Rucksack, Spur   // exp.step + 1 ist diese Lichtung
    // Durchlauf abbrechen (src/ui/abort.js), jederzeit: Knopf unter dem Tank oder Esc
    this.abortBtn = this.card ? new AbortButton(() => this.askAbort()) : null;
    // Fundstellen mit Bernstein (nur im Durchlauf, dort zählt die Energie): 0–3 Erdhügel
    const nFinds = this.cfg.endling ? 0 : FINDS_FORCE !== null ? +FINDS_FORCE   // auf der Endling-Lichtung keine Fundstellen
      : FINDS_N[0] + Math.floor(Math.random() * (FINDS_N[1] - FINDS_N[0] + 1)) + exp.boni.mounds;   // + Dodo (Spürsinn)
    this.finds = this.card ? new Finds(this, this.placeFinds(nFinds)) : null;
    this.findNear = null;
    // Robo-Hund: eine versteckte Stelle je Lichtung, die nur er kennt (nicht auf der Endling-Lichtung)
    if (this.robo.kind === 'dog' && !this.cfg.endling) {
      if (!this.finds) this.finds = new Finds(this, []);
      const q = this.placeFinds(1, 150, this.finds.list)[0];
      if (q) this.robo.setSpot(this.finds.addHidden(q));
      if (dogFirstTime()) this.robo.firstTime();
    }
    this.dogNear = false;
    // Sickerlöcher (Australien): mit der Handschaufel nahe am Wasser graben, Wasser sickert hinein (src/seeps.js)
    const dz = this.isl.spots && this.isl.spots.dig;
    this.seeps = dz && dz.tiles.length && this.tools.includes('shovel') && !this.cfg.endling ? new Seeps(this, dz.tiles) : null;
    this.seepNear = null; this.seepState = null;
    // Hinweis auf den Endling: liegt offen, weiter weg vom Tor, nicht bei den Fundstellen; die Spur-Zeile erscheint gleich
    const cs = this.clueKind && (this.placeFinds(1, 260, this.finds ? this.finds.list : [])[0] || this.placeFinds(1)[0]);
    this.clue = cs ? new Clue(this, cs, this.clueKind, CS) : null;
    this.clueNear = false;
    if (this.clue && this.tank) { this.tank.clueRow = true; this.tank.render(); }
    // Hinweise am Bildschirmrand (heute: die Plattform, damit man sie am Ende nicht sucht)
    this.edgeMarkers = new EdgeMarkers();

    // Steuerung: Tasten (WASD/Pfeile, E/Leertaste, Q Futter, C Schleichen, Shift Rennen, F Begleiter) oder tippen/halten zum Hinlaufen
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE,Q,C,SHIFT,ESC,F');
    this.actionQueued = false;          // Aktionsknopf (Touch) gedrückt
    this.tapAnimal = null;              // angetipptes Tier: beim Ankommen gilt das wie die Aktionstaste
    this.target = null;
    this.blockedT = 0;
    this.input.on('pointerdown', (p) => this.pointTo(p));
    this.input.on('pointermove', (p) => { if (p.isDown) this.pointTo(p, true); });

    // Töne: Vogelgezwitscher (bei Regen leiser, dazu der Regen), Aufzug-Quietschen beim Fahren (src/sound.js)
    // Eiszeit: Wind statt Vogelgezwitscher, nachts Grillen; Fluss-Karte: dazu leise der Fluss (Wind, Nacht, Fluss aus dem Zoo-Spiel)
    this.amb = new Loop(this.ice ? 'amb_ice' : this.isNight ? 'amb_night' : 'amb_birds');
    this.riverLoop = this.mapId === 'river' ? new Loop('amb_river') : null;
    this.rainLoop = this.rain ? new Loop('amb_rain') : null;
    this.liftLoop = new Loop('lift');
    this.liftMoving = false;
    // Lastenplattform (src/cargo.js): große Tiere fahren einzeln hoch, statt in der Schlange zu folgen
    this.cargo = new Cargo(this, { CS });
    const windK = this.ice ? 0.45 : 1;                  // Eiszeit-Wind leiser, sonst übertönt er die Musik (Andre)
    loadBigSounds(this, () => { this.amb.to((this.rain ? 0.45 : 1) * windK, 2.5); if (this.rainLoop) this.rainLoop.to(1, 2.5); if (this.riverLoop) this.riverLoop.to(1, 2.5); });
    this.events.once('shutdown', () => {
      for (const l of [this.amb, this.rainLoop, this.liftLoop, this.riverLoop]) if (l) l.stop();
      this.scale.off('resize', onResize);
      removeAction();
      this.skills.destroy();
      this.companion.destroy();
      this.roster.destroy();
      this.boniBar.destroy();
      if (this.tank) this.tank.destroy();
      if (this.abortBtn) this.abortBtn.destroy();
      if (this.finds) this.finds.destroy();
      if (this.seeps) this.seeps.destroy();
      if (this.clue) this.clue.destroy();
      if (this.fishing) this.fishing.destroy();
      if (this.crocs) this.crocs.destroy();
      if (this.monitors) this.monitors.destroy();
      if (this.thylacines) this.thylacines.destroy();
      if (this.echidnas) this.echidnas.destroy();
      if (this.horns) this.horns.destroy();
      if (this.auks) this.auks.destroy();
      if (this.cargo) this.cargo.destroy();
      if (this.ducks) this.ducks.destroy();
      if (this.pikas) this.pikas.destroy();
      if (this.teratorns) this.teratorns.destroy();
      if (this.young) { this.young.destroy(); this.young = null; }
      if (this.pouchImgs) { for (const im of this.pouchImgs) im.destroy(); this.pouchImgs = null; }
      removeFishToast();
      this.edgeMarkers.destroy();
      for (const c of [...this.isl.chunks, ...(this.isl.fogChunks || [])]) this.textures.remove(c.key);
    });
    window.__state = this;
  }

  fitCamera() {
    const cam = this.cameras.main;
    cam.setZoom(viewZoom());
    const gb = this.art.maps[this.isleId].bounds;
    cam.setBounds(gb.x + 60, gb.y + 40, gb.w - 120, gb.h - 80);
  }

  // Seltene und epische Varianten (plan.md 5.9): erst die Stufe auswürfeln, dann die Variante innerhalb der Stufe.
  // ?variant=E1 erzwingt eine Variante (zum Testen), ?variant=none keine.
  rollVariant(sp) {
    // im Spiel: die in preload ausgewürfelten Varianten (nur deren Bilder sind geladen)
    const q = this.variantQueue && this.variantQueue[sp];
    if (q) return q.length ? q.shift() : null;
    const art = this.art || this.registry.get('art');
    const all = art.variants && art.variants[sp];
    if (!all) return null;
    const force = new URLSearchParams(location.search).get('variant');
    if (force) return all[force] ? force : null;
    const r = Math.random();
    const odds = this.card ? variantOdds(VARIANT_ODDS) : VARIANT_ODDS;   // im Durchlauf: je tiefer, desto häufiger
    const tier = r < odds.epic ? 'epic' : r < odds.epic + odds.rare ? 'rare' : null;
    const ids = Object.keys(all).filter((id) => all[id].tier === tier);
    return ids.length ? ids[Math.floor(Math.random() * ids.length)] : null;
  }
  // id: Variante vorgeben (beide Flughunde eines Paares bekommen dieselbe, sonst verpasste man eine)
  withVariant(a, id = this.rollVariant(a.sp)) {
    a.variant = id;
    const v = a.variant && this.art.variants[a.sp][a.variant];
    a.vk = v ? a.sp + a.variant : a.sp;
    a.size = v ? v.size : 1;
    if (a.size !== 1) a.img.setScale(a.img.scaleX * a.size);
    return a;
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
    const k = fitRes(img);                                  // große Tiere am Tablet kleiner geladen (texMem.js)
    img.flipOff = mirror ? (2 * m.FX - m.CW) * img.scaleX * this.RES * k : 0;
  }
  // Beutel (Arten-Bonus des Kängurus, src/young.js): zwei Ebenen über Ivy (Öffnung und Riemen, Beutel), dazwischen das Junge,
  // das oben herausschaut. Nur von vorn; von hinten sieht man ihn nicht.
  pouchAt(g, off) {
    const m = this.S[`girlp-back-${g.anim}`];
    if (!m || !m.belly) return null;
    const i = ((Math.floor(g.frame) % m.N) + m.N) % m.N, b = m.belly[i];
    return { x: g.x + (g.mirror ? -b[0] : b[0]) * CS, y: g.y + off(g) + b[1] * CS, roll: (g.mirror ? -1 : 1) * m.roll[i] };
  }
  // Ziel des Sprungs in den Beutel (Welt-Koordinaten, ohne Höhe des Aufzugs); von hinten: Ivys Mitte
  pouchTarget() {
    const g = this.girl, at = this.pouchAt(g, () => 0);
    return at || { x: g.x, y: g.y - 40 * CS };
  }
  drawPouch(g, off) {
    const P = exp.pouch, at = P && this.phase !== 'done' ? this.pouchAt(g, off) : null;
    if (!this.pouchImgs) {
      if (!at) return;
      this.pouchImgs = [0, 1, 2].map(() => this.add.image(0, 0, `girlp-back-idle`, 0).setScale(CS / this.RES));
    }
    const [back, kid, front] = this.pouchImgs;
    for (const im of this.pouchImgs) im.setVisible(!!at);
    if (!at) return;
    const d = this.depthOf(g);
    this.show(back, `girlp-back-${g.anim}`, g.frame, g.mirror);
    this.at(back, g.x, g.y + off(g)).setDepth(d + 0.002);
    const kk = `${P.base}-babyIdle`;
    if (this.S[kk]) {
      this.show(kid, kk, this.time_ * FPS, g.mirror);
      kid.setScale(CS / this.RES * POUCH_KID);
      this.at(kid, at.x, at.y).setAngle(at.roll).setDepth(d + 0.003);
    } else kid.setVisible(false);
    this.show(front, `girlp-front-${g.anim}`, g.frame, g.mirror);
    this.at(front, g.x, g.y + off(g)).setDepth(d + 0.004);
  }
  // Bild so setzen, dass sein Fußpunkt (auch gespiegelt) genau auf x/y liegt
  at(img, x, y) { return img.setPosition(x + (img.flipOff || 0), y); }
  // Aufgeregtes Tier (src/lab.js agitate): große, aufgerissene Augen über dem echten Auge (Lage je Bild aus art.json eyeM,
  // gesetzt von tools/build-art.cjs), Pupille zu Ivy, dazu leichtes Zittern. Bei geschlossenen Augen nichts.
  drawWideEyes(a, key, fr, mirror) {
    const on = a.lab && a.agT > 0 && a.state === 'wild' && a.img.visible && a.seen > 0.5 && !a.img.isCropped;
    if (GRIM.has(a.sp)) { this.drawGrim(a, key, fr, mirror, on); return; }   // große Tiere: grimmig statt zittrig
    const m = this.S[key], e = on && m && m.eyeM ? m.eyeM[((Math.floor(fr) % m.N) + m.N) % m.N] : null;
    if (!e) { if (a.eyeG) a.eyeG.clear(); return; }
    if (!a.eyeG) a.eyeG = this.add.graphics();
    const G = a.eyeG, u = a.img.scaleX * this.RES * (a.img.resK || 1);
    a.img.x += Math.sin(this.time_ * 55 + a.i * 1.7) * 0.7;   // zittert leicht
    const x = a.img.x - (a.img.flipOff || 0) + (mirror ? -e[0] : e[0]) * u, y = a.img.y + e[1] * u;
    const R = Math.max(e[2] * 1.75, 2.8) * u * (1 + 0.06 * Math.sin(this.time_ * 9 + a.i));
    const dx = this.girl.x - a.x, dy = (this.girl.y - a.y) * 2, l = Math.hypot(dx, dy) || 1;
    G.clear().setDepth(a.img.depth + 0.01).setAlpha(a.img.alpha);
    G.fillStyle(0xFFFFFF, 1).fillCircle(x, y, R);
    G.lineStyle(Math.max(0.8, 0.22 * R), 0x2C3A44, 0.9).strokeCircle(x, y, R);
    const px = x + dx / l * R * 0.35, py = y + dy / l * R * 0.2;
    G.fillStyle(0x2C3A44, 1).fillCircle(px, py, R * 0.36);
    G.fillStyle(0xFFFFFF, 0.9).fillCircle(px - R * 0.12, py - R * 0.14, R * 0.11);
  }

  // Große Tiere aufgeregt (Andre, 26. Dezember 2026, stil-tests/mammoth-grimmig.png Variante B): grimmige Braue (die alte
  // wird in Fellfarbe übermalt, eyeM[3]) und Schnauben: alle 1,3–1,9 s eine Dampfwolke aus der Rüsselspitze (noseM)
  drawGrim(a, key, fr, mirror, on) {
    if (!on) { if (a.eyeG) a.eyeG.clear(); a.puffs = null; return; }
    const m = this.S[key], i = m ? ((Math.floor(fr) % m.N) + m.N) % m.N : 0, e = m && m.eyeM ? m.eyeM[i] : null, n = m && m.noseM ? m.noseM[i] : null;
    if (!a.eyeG) a.eyeG = this.add.graphics();
    const G = a.eyeG.clear().setDepth(a.img.depth + 0.01).setAlpha(a.img.alpha), u = a.img.scaleX * this.RES * (a.img.resK || 1), sx = mirror ? -1 : 1;
    const bx = a.img.x - (a.img.flipOff || 0), by = a.img.y, P = (px, py) => ({ x: bx + sx * px * u, y: by + py * u });
    if (e) {
      const S = e[2] / 1.44, k = S * 0.72, [ex, ey] = e, q = S / 1.9;
      if (e[3]) {   // alte Braue (Bogen über dem Auge) in Fellfarbe übermalen
        const pts = [];
        for (let j = 0; j <= 10; j++) { const t = j / 10, x = (1 - t) * (1 - t) * (ex - 3 * S) + 2 * t * (1 - t) * ex + t * t * (ex + 3 * S), y = (1 - t) * (1 - t) * (ey - 3.2 * k) + 2 * t * (1 - t) * (ey - 4.6 * k) + t * t * (ey - 3 * k); pts.push(P(x, y)); }
        G.lineStyle(3.4 * q * u, Phaser.Display.Color.HexStringToColor(e[3]).color, 1).strokePoints(pts);
      }
      G.fillStyle(0x3A2217, 1).fillPoints([P(ex - 5.5 * q, ey - 3.6 * q), P(ex + 6 * q, ey - 8.2 * q), P(ex + 6.3 * q, ey - 6.4 * q), P(ex - 5 * q, ey - 2.2 * q)], true);
    }
    if (!n) return;
    const now = this.time_;
    a.puffs = (a.puffs || []).filter((t) => now - t < 0.9);
    if (!(a.puffNext > now - 3)) a.puffNext = now + 0.3;
    if (now >= a.puffNext) { a.puffs.push(now); a.puffNext = now + 1.3 + Math.random() * 0.6; }
    const B = [[-6, 3, 3.2, 0.95], [-12, 5, 4.4, 0.8], [-19, 6, 5.4, 0.55], [-4, -2, 2.4, 0.85], [-9, -5, 3.2, 0.6]];
    for (const t0 of a.puffs) {
      const p = (now - t0) / 0.9, grow = 0.35 + 0.65 * Math.sqrt(p), fade = 1 - p;
      for (const [dx, dy, r, al] of B) { const c = P(n[0] + dx * 1.7 * grow, n[1] + dy * 1.7 * grow); G.fillStyle(0xD3DFE7, al * fade).fillCircle(c.x, c.y, r * 1.7 * (0.6 + 0.6 * p) * u); }
      if (p < 0.4) {   // kurze Striche: das Schnauben
        G.lineStyle(1.2 * u, 0x2C3A44, 0.7 * (1 - p / 0.4));
        const a0 = P(n[0] - 3, n[1] - 7), a1 = P(n[0] - 8, n[1] - 10), b0 = P(n[0] - 1, n[1] - 9), b1 = P(n[0] - 3, n[1] - 14);
        G.lineBetween(a0.x, a0.y, a1.x, a1.y).lineBetween(b0.x, b0.y, b1.x, b1.y);
      }
    }
  }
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
  // Unten direkt hinter einer Stufe (im Bild knapp über der Plateaukante): dort verdeckt die Kante ein Tier, und ein
  // Klick dorthin zählt als Klick aufs Plateau. Wilde Tiere stehen und laufen dort nicht hin.
  behindHigh(x, y) {
    if (!this.height || this.elev(x, y)) return false;
    const a = (y - 16) / 16, b = x / 32, tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2), N = this.N;
    const hi = (i, j) => i >= 0 && j >= 0 && i < N && j < N && (this.height[i * N + j] === 1 || this.rampMap.has(i * N + j));
    return hi(tx + 1, ty) || hi(tx, ty + 1) || hi(tx + 1, ty + 1);
  }
  // Kante einer Stufe (oben oder unten, bis ~9 px davor): dort hängen wilde Tiere fest, und Ivys Wegsuche hält Abstand
  // davon, sie kommt also nicht heran. Rampen zählen nicht (dort ändert sich die Höhe gleitend).
  edgeZone(x, y) {
    if (!this.height) return false;
    const ramp = (px, py) => this.rampMap.has(this.tileIdx(px, py));
    if (ramp(x, y)) return false;
    const e = this.elev(x, y);
    for (const [dx, dy] of [[9, 0], [-9, 0], [0, 6], [0, -6], [7, 4], [-7, 4], [7, -4], [-7, -4]]) {
      if (!ramp(x + dx, y + dy) && Math.abs(this.elev(x + dx, y + dy) - e) > 5) return true;
    }
    return false;
  }
  // für wilde Tiere gesperrt: Kante einer Stufe oder unten direkt dahinter
  badSpot(x, y) { return this.edgeZone(x, y) || this.behindHigh(x, y); }
  // Steht ein wildes Tier doch an einer Kante (geschoben, gestartet), gleitet es langsam zur nächsten freien Stelle
  // auf seiner Höhe; sonst steckt es fest und ist weder von oben noch von unten zu erreichen
  unstick(a, dt) {
    if (!this.height || a.lift || !this.badSpot(a.x, a.y)) { a.unstick = null; return; }
    if (!a.unstick || dist(a, a.unstick) > 60) {
      const e = this.elev(a.x, a.y);
      a.unstick = null;
      for (let r = 6; r <= 60 && !a.unstick; r += 6) for (let k = 0; k < 16; k++) {
        const an = Math.PI * 2 * k / 16, q = { x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.5 };
        if (Math.abs(this.elev(q.x, q.y) - e) < 2 && this.walkable(q.x, q.y, 4) && !this.badSpot(q.x, q.y)) { a.unstick = q; break; }
      }
      if (!a.unstick) return;
    }
    const q = a.unstick, d = dist(a, q), v = Math.min(d, 30 * dt);
    if (d > 0.3) { a.x += (q.x - a.x) / d * v; a.y += (q.y - a.y) / d * v; }
  }
  // Startplatz eines wilden Tiers aus dem Streifen hinter einer Stufe herausrücken (nächste freie Stelle)
  outOfShadow(p) {
    if (!this.badSpot(p.x, p.y)) return p;
    for (let r = 12; r <= 120; r += 12) for (let k = 0; k < 16; k++) {
      const an = Math.PI * 2 * k / 16, q = { x: p.x + Math.cos(an) * r, y: p.y + Math.sin(an) * r * 0.5 };
      if (this.walkable(q.x, q.y, 7) && Math.abs(this.elev(q.x, q.y) - this.elev(p.x, p.y)) < 2 && !this.badSpot(q.x, q.y)) return q;
    }
    return p;
  }
  // Ende der Rampe unter p (oben oder unten, ein Stück darüber hinaus); null, wenn p auf keiner Rampe steht
  rampEnd(p, top) {
    const a = (p.y - 16) / 16, b = p.x / 32, fx = (a + b) / 2, fy = (a - b) / 2;
    const tx = Math.round(fx), ty = Math.round(fy), r = this.rampMap.get(tx * this.N + ty);
    if (!r) return null;
    const d = top ? -0.65 : 0.65;                       // Rampe steigt zu kleinerem fx bzw. fy hin an
    const ex = r === 'x' ? tx + d : fx, ey = r === 'y' ? ty + d : fy;
    return { x: 32 * (ex - ey), y: 16 * (ex + ey) + 16 };
  }
  // Lava (Lavasee im Krater): nicht begehbar
  onLava(x, y) {
    if (!this.isl.lava) return false;
    const a = (y - 16) / 16, b = x / 32, tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2);
    return tx >= 0 && ty >= 0 && tx < this.N && ty < this.N && this.isl.lava[tx * this.N + ty] === 1;
  }
  tileIdx(x, y) {
    const a = (y - 16) / 16, b = x / 32;
    return Math.round((a + b) / 2) * this.N + Math.round((a - b) / 2);
  }
  // hohes Gras (Nummer des Flecks, 0 = keins)
  tallAt(x, y) {
    if (!this.isl.tall) return 0;
    const a = (y - 16) / 16, b = x / 32, tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2);
    return tx >= 0 && ty >= 0 && tx < this.N && ty < this.N ? this.isl.tall[tx * this.N + ty] : 0;
  }
  // Büschel um x/y rascheln lassen (Halme zittern kurz)
  rustle(x, y, r = 34) {
    const [ba, bb] = [(y - 16) / 16, x / 32], tx = Math.round((ba + bb) / 2), ty = Math.round((ba - bb) / 2);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      for (const img of this.grassAt.get((tx + i) * this.N + ty + j) || []) {
        if (Math.hypot(img.x - x, (img.y - y) * 2) < r) img.rT = 0.7;
      }
    }
  }
  // Wind wiegt die Büschel im Bild leicht; wer durchs Gras läuft, lässt es rascheln
  updateGrass(dt) {
    if (!this.grassImgs.length) return;
    for (const m of [this.girl, ...this.animals]) {
      const moved = m.gx === undefined ? 0 : Math.hypot(m.x - m.gx, m.y - m.gy);
      m.gx = m.x; m.gy = m.y;
      if (moved > 0.3 && !m.lift && this.tallAt(m.x, m.y)) this.rustle(m.x, m.y);
      if (moved > 0.3 && m.sp === 'hippo' && !this.inWater(m) && this.tallAt(m.x, m.y)) this.flatten(m);
    }
    const v = this.cameras.main.worldView, t = this.time_, savanna = this.isl.tallColor === 'savanna';
    for (const img of this.grassImgs) {
      if (img.x < v.x - 40 || img.x > v.right + 40 || img.y < v.y - 10 || img.y > v.bottom + 70) continue;
      // platt getreten (Schneise): schnell flach, richtet sich langsam wieder auf
      const want = (this.flat.get(img.tk) || 0) > t ? 0.3 : 1;
      if (img.fk !== want) {
        img.fk = want < img.fk ? Math.max(want, img.fk - dt * 5) : Math.min(want, img.fk + dt * 0.6);
        img.setScale(img.sx0 * (1 + 0.25 * (1 - img.fk)), img.sy0 * img.fk);
      }
      // sehr hohes Gras (Madagaskar, anderthalbmal so hoch wie Ivy): Büschel vor ihr werden durchsichtig, sonst
      // verschwände sie darin (plan.md 4.8). Vor dem Elefantenvogel bleibt es dicht: von ihm sieht man nur Kopf und Hals.
      // Das Riesenei des Elefantenvogels (Phase 2) bekommt denselben durchsichtigen Streifen, sonst ist es im Gras unsichtbar.
      if (savanna) {
        const front = (p, w) => { const dx = img.x - p.x, dy = img.y - p.y; return dy > -4 && dy < 104 && Math.abs(dx) < w; };
        const egg = this.endling && this.endling.egg;
        const want = front(this.girl, 50) || (egg && front(egg, 40)) ? 0.28 : 1;
        if (img.alpha !== want) img.setAlpha(Math.abs(want - img.alpha) < 0.02 ? want : img.alpha + (want - img.alpha) * Math.min(1, dt * 8));
      }
      let a = 0.028 * Math.sin(t * 1.3 + img.ph);
      if (img.rT > 0) { img.rT = Math.max(0, img.rT - dt); a += 0.13 * Math.sin(t * 31 + img.ph) * (img.rT / 0.7); }
      img.setRotation(a);
    }
  }
  // ---------- Fußstapfen im Schnee (Eiszeit, isl.snow je Kachel) ----------
  onSnow(x, y) {
    if (!this.isl.snow) return false;
    const a = (y - 16) / 16, b = x / 32, tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2);
    return tx >= 0 && ty >= 0 && tx < this.N && ty < this.N && !this.elev(x, y) && this.isl.snow[tx * this.N + ty] === 1;
  }
  // je Schritt ein Abdruck, abwechselnd links und rechts der Laufrichtung; sie verblassen langsam (höchstens PRINT_MAX)
  // paw: Tatze der Höhlenbärin { k: Größe, white: 0..1 Restschnee in der Höhle (weiß), life: Sekunden }
  footprint(x, y, dir, n, paw = null) {
    // Richtung auf dem Boden (Bild-y doppelt, iso), quer dazu der Versatz für links und rechts
    let gx = dir.x, gy = dir.y * 2; const l = Math.hypot(gx, gy) || 1; gx /= l; gy /= l;
    const side = n % 2 ? 1 : -1;
    if (!this.prints) { this.prints = []; this.printG = this.add.graphics().setDepth(-9.55e4); }   // über dem Boden, unter allem anderen
    const w = paw ? 9 * paw.k : 5.2;
    this.prints.push({ x: x - gy * w * side, y: y + gx * w * side * 0.5 + 1, gx, gy, t: 0, paw });
    if (this.prints.length > PRINT_MAX) { const i = this.prints.findIndex((q) => !q.paw); this.prints.splice(i < 0 ? 0 : i, 1); }   // Tatzen der Bärin bleiben
  }
  drawPrints(dt) {
    if (!this.prints) return;
    const g = this.printG; g.clear();
    for (const p of this.prints) p.t += dt;
    const life = PRINT_LIFE * (this.snow ? SNOW_PRINT : 1);   // Schneefall: verweht schneller
    for (let i = this.prints.length - 1; i >= 0; i--) { const p = this.prints[i]; if (p.t > (p.paw ? p.paw.life : life)) this.prints.splice(i, 1); }
    for (const p of this.prints) {
      if (p.paw) { this.drawPaw(g, p); continue; }
      const a = 0.8 * Math.min(1, (life - p.t) / 6);          // die letzten 6 Sekunden blenden aus
      // Sohle: Oval auf dem Boden, in Laufrichtung länglich, dann flach gedrückt wie der Boden (iso)
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const w = (k / 10) * Math.PI * 2, al = Math.cos(w) * 7.5, ac = Math.sin(w) * 3.4;
        pts.push({ x: p.x + p.gx * al - p.gy * ac, y: p.y + (p.gy * al + p.gx * ac) * 0.62 });
      }
      g.fillStyle(0x9CAFBB, a).fillPoints(pts, true);
    }
  }

  // Tatze: Ballen und vier Zehen, flach auf dem Boden (iso); im Schnee grau-blau eingedrückt, in der Höhle weißer Restschnee
  drawPaw(g, p) {
    const P = p.paw, fade = Math.min(1, (P.life - p.t) / 8), k = P.k;
    const col = P.white ? 0xF4F7F8 : 0x9CAFBB, a = (P.white ? 0.9 * P.white : 0.85) * fade;
    if (a <= 0.01) return;
    const at = (al, ac) => ({ x: p.x + p.gx * al - p.gy * ac, y: p.y + (p.gy * al + p.gx * ac) * 0.55 });
    const pts = [];
    for (let i = 0; i < 10; i++) { const w = (i / 10) * Math.PI * 2; pts.push(at(Math.cos(w) * 5.5 * k, Math.sin(w) * 6.5 * k)); }
    g.fillStyle(col, a).fillPoints(pts, true);
    for (const ac of [-5.5, -1.9, 1.9, 5.5]) { const q = at((8.5 - Math.abs(ac) * 0.35) * k, ac * k); g.fillEllipse(q.x, q.y, 3.4 * k, 2.2 * k); }
  }

  onScree(x, y) {
    if (!this.isl.scree) return false;
    const a = (y - 16) / 16, b = x / 32, tx = Math.round((a + b) / 2), ty = Math.round((a - b) / 2);
    // 0 = nichts, 1 = Geröll, 2 = Laub
    return tx >= 0 && ty >= 0 && tx < this.N && ty < this.N && !this.elev(x, y) ? this.isl.scree[tx * this.N + ty] : 0;
  }
  // big: für große Tiere (Mammut): Zwergweiden, Schneewehen und Gras sind kein Hindernis, sie stapfen hindurch
  walkable(x, y, pad = 7, who = null, big = false) {
    if (who && who === this.girl && this.robo && this.robo.riding) return this.robo.hover(x, y, pad);   // auf dem Hover-Hörnchen: über Kanten und Wasser
    // Lava: mit etwas Abstand, sonst steht sie optisch mit den Füßen im Lavasee
    for (const [dx, dy] of [[0, 0], [-18, 0], [18, 0], [0, -9], [0, 9], [-12, -6], [12, 6], [-12, 6], [12, -6]]) if (this.onLava(x + dx, y + dy)) return false;
    // zugefrorener See (src/duck.js): Ivy und ihre Wegsuche laufen auf dem Eis, wilde Tiere nicht
    const ice = this.ducks && this.ducks.lake && (who === this.girl || this.icePath);
    const foot = (px, py) => this.onLand(px, py) || (ice && this.ducks.ice(px, py));
    if (!foot(x, y) || !foot(x - 10, y) || !foot(x + 10, y) || !foot(x, y - 5) || !foot(x, y + 5)) return false;
    for (const b of this.blocks) if (!WALK_THROUGH.has(b.kind) && !(big && SOFT_BLOCKS.has(b.kind)) && Math.hypot(x - b.x, (y - b.y) * 2) < b.r + pad) return false;
    // Stufe: kein Sprung in der Höhe (hinauf und hinunter nur über Rampen)
    if (who && Math.abs(this.elev(x, y) - this.elev(who.x, who.y)) > 6) return false;
    // wilde Tiere nicht hinter eine Stufe (verdeckt; wer schon dort steht, darf hinaus)
    if (who && who !== this.girl && who.state === 'wild' && this.height && this.badSpot(x, y) && !this.badSpot(who.x, who.y)) return false;
    // Reling der Plattform: hinein oder hinaus nur durchs Tor
    if (who === this.girl && this.inLift(who, 0.97) !== this.inLift({ x, y }, 0.97) && !this.atGate({ x, y }) && !this.atGate(who)) return false;
    // große Tiere (Schildkröte) sind ein Hindernis für Ivy, solange sie wild sind
    if (who === this.girl) {
      for (const a of this.animals) {
        if (!a.S.block || a.state !== 'wild') continue;
        const now = Math.hypot(a.x - who.x, (a.y - who.y) * 2), next = Math.hypot(a.x - x, (a.y - y) * 2);
        if (next < a.S.block * CS * 2 && next < now) return false;     // weg von ihr geht immer
      }
      if (this.endling && this.endling.blocks(who, x, y)) return false;
      if (this.ducks && this.ducks.blocks(who, x, y)) return false;   // lose Eisscholle
      if (this.cargo && this.cargo.blocks(who, x, y)) return false;   // Lastenplattform unten
    }
    return true;
  }
  liftCenter() { return LIFT; }
  inLift(p, f = 0.78) { return Math.abs(p.x - LIFT.x) / LIFT_W + Math.abs(p.y - LIFT.y) / LIFT_H < f; }
  // nah genug am Tor (Abstand zur Torlinie), um durch die Reling zu gehen
  atGate(p) {
    const [a, b] = GATE, vx = b.x - a.x, vy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(p.x - (a.x + vx * t), p.y - (a.y + vy * t)) < 9 && t > 0.08 && t < 0.92;
  }

  // Zeichenreihenfolge: nach Fußpunkt, aber vor/hinter dem Aufzug-Geländer richtig
  // Große Tiere (SEE_THRU) blenden halb aus, wenn hinter ihnen Ivy oder ein Tier einer anderen Art steht und von ihrem
  // Bild verdeckt wird (Rumpf, nicht das leere Bildfeld drumherum). Bounds vom letzten Bild genügen.
  seeThrough(g, dt) {
    const targets = [{ x: g.x, y: g.y, h: 30 }];
    for (const o of this.animals) if (o.state !== 'gone' && o.seen > 0.1 && !SEE_THRU.has(o.sp)) targets.push({ x: o.x, y: o.y - (o.lift || 0), h: 12, sp: o.sp });
    for (const a of this.animals) {
      if (!SEE_THRU.has(a.sp)) continue;
      let want = 0;
      if (a.state !== 'gone' && a.img.visible) {
        const b = a.img.getBounds(), ix = b.width * 0.18, top = b.y + b.height * 0.12, ay = a.y;
        for (const t of targets) {
          if (t.y >= ay - 2) continue;                       // steht davor oder gleichauf: nicht verdeckt
          const px = t.x, py = t.y - t.h;
          if (px > b.x + ix && px < b.right - ix && py > top && py < b.bottom - 4) { want = 1; break; }
        }
      }
      a.thru = a.thru || 0;
      a.thru += (want - a.thru) * Math.min(1, dt * (want ? 8 : 4));
      if (a.thru < 0.01) a.thru = 0;
    }
    // Schneehaufen (man läuft hindurch, WALK_THROUGH): steht Ivy dahinter oder darin, halb durchsichtig
    if (!this.pileList) this.pileList = this.blocks.filter((b) => WALK_THROUGH.has(b.kind) && b.img);
    for (const b of this.pileList) {
      const img = b.img;
      let want = 0;
      if (Math.abs(g.x - b.x) < 120 && g.y < b.y + 6 && g.y > b.y - 140) {
        const bd = img.getBounds(), py = g.y - 20;
        if (g.x > bd.x + 4 && g.x < bd.right - 4 && py > bd.y && py < bd.bottom) want = 1;
      }
      b.thru = (b.thru || 0) + (want - (b.thru || 0)) * Math.min(1, dt * (want ? 8 : 4));
      if (b.thru < 0.01) b.thru = 0;
      img.setAlpha(1 - (1 - THRU_ALPHA) * b.thru);
    }
  }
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
    if (p.wasTouch) return;            // Tablet: laufen nur mit dem Joystick, wie im Zoo (Andre, 8. Dezember 2026)
    let w = this.cameras.main.getWorldPoint(p.x, p.y);
    w = { x: w.x, y: w.y };
    const raw = w;
    if (this.height) {
      const up = { x: w.x, y: w.y + this.E };
      if (this.elev(up.x, up.y) > this.E * 0.5) w = up;            // auf ein Plateau (oder den oberen Teil einer Rampe) getippt
    }
    this.tapAnimal = null;
    if (!drag) {
      // auf ein Tier getippt: hinlaufen. Ist es bereit, gilt das Ankommen wie die Aktionstaste;
      // ist der Ruf schon aufgenommen, läuft sie bis zu ihm (das fängt es).
      // (gegen den Klickpunkt selbst und den aufs Plateau verschobenen: ein Tier unten an der Kante bleibt treffbar)
      const hits = (q, a) => Math.hypot(q.x - a.x, q.y - (a.y - this.elev(a.x, a.y) - a.S.tapH * CS)) < a.S.tapR + this.E;
      const a = this.animals.find((a) => a.state === 'wild' && (hits(w, a) || hits(raw, a)));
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
    if (this.robo.riding) { this.target = p; this.route = []; return; }   // Hover-Hörnchen: geradeaus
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
      this.icePath = true;
      let ok = this.walkable(q.x, q.y, 9);
      this.icePath = false;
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
    const st = stickDir();                 // Joystick am Tablet (src/ui/touch.js)
    if (st) { this.target = null; this.route = []; this.tapAnimal = null; return st; }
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
      if (a === this.girl && this.ducks) this.ducks.push(a, a.x + mx, a.y + my);   // in eine Eisscholle gelaufen: sie rutscht mit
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

  // ---------- Fähigkeiten (plan.md 5.4) ----------
  // Knopf oder Taste: Futter (Q), Schleichen (C), Rennen (Shift)
  useSkill(id) {
    if (this.phase !== 'play' || this.seq || this.robo.active) return;   // active: auf dem Hover-Hörnchen
    if (id === 'food') this.useFood();
    else if (id === 'sneak') this.stepQuiet();
    else if (id === 'run') this.toggleRun();
  }
  // Futterbeutel: Frucht hinlegen; in Riechweite eines wilden Landkrokodils mit Köderfischen im Beutel ein Fisch
  useFood() {
    if (!this.skills.has('food') || (this.fishing && this.fishing.busy())) return;
    this.skills.hint('food', false);
    if (this.lab && this.lab.on) { this.lab.foodDown(); return; }   // Labor: tippen legt hin, halten wirft, auch den Köderfisch (src/lab.js)
    if (this.baitHere()) this.dropBait(); else this.dropFruit();
    if (!this.told.foodHint && this.told.tortoise) { this.told.foodHint = true; radio(t('foodHint')); }
  }
  baitHere() { return this.bait > 0 && this.crocs && this.crocs.wants(this.girl); }

  // Schleichen an/aus (kein Zeitlimit, nur langsam); beendet ein eingeschaltetes Rennen
  isQuiet() { return this.quiet && !this.running && !this.robo.active; }
  solesState() { return this.isQuiet() ? 'on' : 'ready'; }
  stepQuiet() {
    if (!this.skills.has('sneak')) return;
    this.quiet = !this.quiet;
    if (!this.quiet) return;
    this.runOn = false;
    this.skills.hint('sneak', false);
    this.bookTried('soles');
  }
  // Rennen: solange Shift gehalten wird (Touch: Knopf schaltet es an, bis Ivy stehen bleibt) und Ausdauer da ist
  isRunning() { return this.running; }
  toggleRun() {
    if (this.tired && !this.runOn) { this.skills.nope('run'); return; }
    this.runOn = !this.runOn;
  }
  // Knöpfe: Zustand; am Renn-Knopf die Ausdauer (dunkle Fläche = was fehlt)
  updateSkills() {
    this.skills.set('sneak', { icon: this.isQuiet() ? 'solesOn' : 'soles', state: this.isQuiet() ? 'on' : 'ready' });
    this.skills.set('run', { icon: 'run', state: this.running ? 'on' : this.stamina < 1 ? 'wait' : 'ready', p: this.stamina });
    const bait = this.baitHere();
    this.skills.set('food', { icon: bait ? 'bait' : foodIcon(this.cfg), state: 'ready', count: bait ? this.bait : this.lab && this.lab.on ? this.lab.food : null });
    this.skills.show(this.phase === 'play');
  }
  // Tierbuch (plan.md 7b): Arten, die gerade gut zu sehen sind, gelten als entdeckt (halbe Sekunde Takt)
  bookLook(dt) {
    this.bookT = (this.bookT || 0) - dt;
    if (this.bookT > 0) return;
    this.bookT = 0.5;
    const v = this.cameras.main.worldView;
    for (const a of this.animals) {
      if (a.state !== 'wild' || !BOOK_SPECIES.includes(a.sp) || a.mode === 'hidden' || a.mode === 'hide') continue;
      if (v.contains(a.x, a.y) && dist(a, this.girl) < BOOK_SEE) bookFound(a.sp);
    }
  }
  // ein Werkzeug benutzt: bei allen wilden Arten in der Nähe gilt es als ausprobiert (das Buch zeigt dann, ob es wirkt)
  bookTried(tool) {
    for (const a of this.animals) if (a.state === 'wild' && BOOK_SPECIES.includes(a.sp) && dist(a, this.girl) < BOOK_TRY) bookTool(a.sp, tool);
  }
  // Rennen und Ausdauer (vor dem Laufen, je Bild): rennt nur, wer sich bewegt
  updateQuiet(dt) {
    const g = this.girl, play = this.phase === 'play' && !this.seq;
    const shift = this.keys.SHIFT.isDown;
    if (Phaser.Input.Keyboard.JustDown(this.keys.SHIFT) && this.tired) this.skills.nope('run');
    const moving = g.still < 0.1;   // im letzten Bild gelaufen (inputDir hier nicht doppelt fragen, es verbraucht Wegpunkte)
    // Touch-Schalter: nach dem Losrennen beendet Stehenbleiben es (vor dem Losrennen bleibt er an)
    if (!this.runOn) this.ranOff = false; else if (moving) this.ranOff = true;
    if (!play || this.tired || (this.runOn && this.ranOff && g.still > 0.3)) this.runOn = false;
    this.running = play && !this.robo.active && !this.tired && (shift || this.runOn) && moving;
    if (this.running) {
      this.quiet = false;
      this.stamina = Math.max(0, this.stamina - dt / STAMINA_T);
      if (this.stamina <= 0) this.tired = true;
    } else {
      this.stamina = Math.min(1, this.stamina + dt / STAMINA_FILL);
      if (this.tired && this.stamina >= STAMINA_MIN) this.tired = false;
    }
  }

  // Frucht vor die Füße legen (in Blickrichtung); höchstens MAX_FRUIT liegen, sonst verschwindet die älteste
  dropFruit() {
    const g = this.girl;
    const sx = g.back ? (g.mirror ? 1 : -1) : (g.mirror ? -1 : 1);
    let p = { x: g.x + sx * 14 * CS, y: g.y + (g.back ? -7 : 7) * CS };
    if (!this.onLand(p.x, p.y)) p = { x: g.x, y: g.y + 2 };
    if (this.fruits.filter((f) => !f.fish && !f.mag).length >= maxFruit()) {   // mag: von der Robo-Elster, zählt nicht
      const old = this.fruits.find((f) => !f.fish && !f.mag && !f.eater) || null;
      if (!old) return;
      this.removeFruit(old);
    }
    const img = this.sprite(foodKey(this.cfg), 0, p.x, p.y).setScale(CS / this.RES);
    this.fruits.push({ x: p.x, y: p.y, img, born: this.time_, eater: null, bites: 0 });
    this.bookTried('food');
  }
  removeFruit(f) { f.img.destroy(); this.fruits = this.fruits.filter((x) => x !== f); }
  // Köderfisch (Outback, Landkrokodil src/quinkana.js): liegt wie Futter vor Ivys Füßen; Dingos stehlen ihn auch
  addBait(id, n = 1) {
    this.bait += n; for (let i = 0; i < n; i++) this.baitIds.push(id);
    if (!this.told.baitFirst && this.crocs.list.some((a) => a.state === 'wild')) { this.told.baitFirst = true; this.time.delayedCall(1800, () => radio(t(this.lab && this.lab.on ? 'baitFirstNeu' : 'baitFirst'))); }
  }
  baitImg(id, x, y) { return this.add.image(x, y, `fish-${id}`).setScale(24 / (108 * this.RES)).setRotation(0.12); }
  // einen Köderfisch aus dem Beutel nehmen (seine Art) oder null; liegen schon MAX_BAIT, verschwindet der älteste freie
  takeBait() {
    if (this.bait <= 0) return null;
    const old = this.fruits.filter((f) => f.fish && !f.croc && !f.eater);
    if (this.fruits.filter((f) => f.fish).length >= MAX_BAIT) { if (!old.length) return null; this.removeFruit(old[0]); }
    this.bait--;
    return this.baitIds.pop() || 'barramundi';
  }
  dropBait() {
    if (this.bait <= 0) return;
    const g = this.girl;
    const sx = g.back ? (g.mirror ? 1 : -1) : (g.mirror ? -1 : 1);
    let p = { x: g.x + sx * 16 * CS, y: g.y + (g.back ? -7 : 7) * CS };
    if (!this.onLand(p.x, p.y)) p = { x: g.x, y: g.y + 2 };
    const id = this.takeBait();
    if (!id) return;
    this.fruits.push({ x: p.x, y: p.y, img: this.baitImg(id, p.x, p.y), born: this.time_, eater: null, bites: 0, fish: id });
    sfx('splash', { vol: 0.25, detune: 900 });
  }

  // ---------- Ablauf ----------
  update(time, deltaMs) {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.time_ = time / 1000;
    this.fxUsed = 0;
    this.links.clear();
    this.phaseT += dt;
    if (this.phase === 'play') this.bookLook(dt);

    if (this.phase === 'descend') {
      const p = Math.min(1, this.phaseT / 2.1);
      this.liftH = LIFT_TOP * (1 - easeOut(p));
      if (p >= 1) { this.phase = 'open'; this.phaseT = 0; this.liftH = 0; }
    } else if (this.phase === 'open') {
      this.ramp = Math.min(1, this.phaseT / RAMP_T);
      if (this.ramp >= 1) {
        this.phase = 'play';
        // Arm-Scan steht an: Ivy geht von selbst ein paar Schritte durchs Tor von der Plattform (dort startet der Scan)
        if (this.scan.holding) { const [a, b] = GATE; this.setTarget({ x: (a.x + b.x) / 2 - 20, y: (a.y + b.y) / 2 + 40 }); }
        // Versorgungskapsel gleich zu Beginn (Funk kommt nach der Begrüßung): im Durchlauf nur mit der Kapsel-Karte
        if ((!this.card || this.card.reward === 'drop') && !this.cfg.endling) this.dropT = DROP_AFTER;   // nicht auf der Endling-Lichtung
        // Endling-Lichtung: die Ankunftsszene (src/endling.js) funkt selbst, zu ihrer Zeit
        this.scan.beforeRadio(() => { if (!this.cfg.endling) radio(this.introText()); if (this.rain && tellOnce('rain')) radio(t('rain')); if (this.fog && tellOnce('fog')) radio(t('fog')); if (this.dry && tellOnce(`dry${this.dry}`)) radio(t(`dryFirst${this.dry}`)); if (this.snow && tellOnce('snow')) radio(t('snow')); if (this.isNight && tellOnce(this.ice ? 'nightIce' : 'night')) radio(t(this.ice ? 'nightIce' : 'night'));
          if (this.clue && !exp.toldClue) { exp.toldClue = true; radio(t(tellOnce('clueFirst') ? 'clueArriveFirst' : 'clueArrive')); }   // je Durchlauf nur einmal   // Hinweis auf den Endling: Scanner meldet ihn
          this.tellChirp(); });
        // Wetter-Boni der Crew beim Ankommen: Skink bei Sonne, Wetterfest bei Regen oder Nebel
        if (this.tank) {
          const b = exp.boni, sunny = this.wid === 'sun' || this.wid === 'changeable';
          if (sunny && b.sun) this.time.delayedCall(1200, () => this.addEnergy(this.girl, b.sun, 'sun'));
          if ((this.wid === 'rain' || this.wid === 'fog' || this.wid === 'snow') && b.weatherPlus) this.time.delayedCall(1200, () => this.addEnergy(this.girl, b.weatherPlus, 'weather'));
          // Wintervorrat (Pfeifhase): auf jeder (zweiten) Lichtung beim Ankommen Energie; exp.step + 1 ist diese Lichtung
          if (b.hayN && !this.cfg.endling && (exp.step + 1) % b.hayEvery === 0) this.time.delayedCall(1700, () => this.addEnergy(this.girl, b.hayN, 'hay'));
        }
      }
    } else if (this.phase === 'close') {
      this.ramp = Math.max(0, 1 - this.phaseT / RAMP_T);
      if (this.ramp <= 0) { this.phase = 'rise'; this.phaseT = 0; }
    } else if (this.phase === 'play' && this.scan.active) {
      this.scan.update(dt);             // Arm-Scan: Ivy steht, das Spiel wartet
    } else if (this.phase === 'play' && this.endling && this.endling.hold) {
      this.idleGirl(dt);                // Ankunftsszene des Endlings: Ivy steht still und schaut
    } else if (this.phase === 'play') {
      this.updateKeys();
      this.updateQuiet(dt);
      this.updateGirl(dt);
      this.scan.check(this.leftLift && !this.seq && !this.target);   // erst wenn sie ihre Schritte von der Plattform zu Ende gegangen ist   // Arm-Scan, sobald Ivy von der Plattform herunter ist; die Begrüßung im Funk wartet darauf
      this.updateSeq(dt);
      this.updateDrop(dt);
      this.checkLift(dt);
    } else if (this.phase === 'rise') {
      const p = Math.min(1, this.phaseT / 2.2);
      this.liftH = LIFT_TOP * easeIn(p);
      if (p >= 1 && this.phase === 'rise') {
        this.phase = 'done';
        // im Durchlauf geht es oben gleich weiter zur Wahl der nächsten Lichtung (nach der letzten: Schlusstafel)
        if (this.endlingCaught()) this.endlingHome();
        else if (this.card) this.nextRoute();
        else radio(t('aboard', this.rescued().length), () => this.showDone());
      }
    }
    if (this.phase !== 'play') this.idleGirl(dt);
    // Aufzug quietscht, solange er fährt
    const liftMoving = this.phase === 'descend' || this.phase === 'rise';
    if (liftMoving !== this.liftMoving) { this.liftMoving = liftMoving; this.liftLoop.to(liftMoving ? 1 : 0, liftMoving ? 0.3 : 0.6); }
    for (const l of [this.amb, this.rainLoop, this.liftLoop, this.riverLoop]) if (l) l.update(dt);
    this.updateSkills();
    this.updateWeather(dt);
    if (!this.scan.active) this.updateAnimals(dt);   // beim Arm-Scan warten die Tiere
    if (this.endling) this.endling.update(dt);
    this.robo.update(dt);
    this.drop.update(dt);
    this.drop.draw();
    if (this.finds) { this.finds.update(dt); this.finds.draw(); }
    if (this.seeps && this.seeps.update(dt) && !exp.toldSeepWater) { exp.toldSeepWater = true; radio(t('seepWater')); }
    if (this.clue) this.clue.update(dt);
    if (this.fishing) { const rod = this.fishing.busy() ? 'rod' : null; this.fishing.update(dt, rod); this.fishing.draw(rod, this.phase !== 'play'); }   // Angel nur in der Hand, solange sie angelt
    this.companion.show(this.phase === 'play' && this.robo.unlocked && !this.robo.always);   // Papagei Stufe 3: kein Knopf
    this.companion.set(this.robo.charge, this.robo.goal === 'round');
    this.updateGrass(dt);
    this.draw(dt);
    if (this.endling) this.endling.draw();
    this.drawLife(dt);
    this.drawPrints(dt);
    this.updateActionCard();
    this.updateEdgeMarkers();
  }

  // Randpfeil zur Plattform, solange man spielt; grün und pulsierend, sobald alle Tiere folgen
  updateEdgeMarkers() {
    if (this.phase !== 'play') { this.edgeMarkers.hideAll(); return; }
    const all = this.caughtN() >= this.needed();
    const targets = [...(this.cfg.endling ? [] : [{ id: 'lift', x: LIFT.x, y: LIFT.y, icon: 'lift', state: all ? 'ready' : 'calm' }]), ...this.robo.targets()];   // Endling: kein Pfeil zur Plattform (Andre)
    const drop = this.drop.target();
    if (drop) targets.push(drop);
    if (this.clue && this.clue.state === 'lying') targets.push({ id: 'clue', x: this.clue.x, y: this.clue.y - 20, img: `art/icon-clue-${this.clue.kind}.svg`, state: 'calm' });
    const avoid = [this.roster.el, ...this.skills.el.children, document.querySelector('.action.show')];   // Funk nicht: Pfeile dürfen darunter liegen
    this.edgeMarkers.update(this.cameras.main, targets, avoid);
  }

  // Spürnase des Robo-Hunds hat seine versteckte Stelle aufgedeckt (src/robodog.js): beim ersten Mal sagt Prof. Noah, was zu tun ist
  dogScanned() { if (this.robo.spot && this.robo.spot.state === 'full' && tellOnce('dogSpot')) radio(t('dogSpot')); }

  // Rundflug des Robo-Papageis bzw. Spürnase des Robo-Hunds (F oder Knopf); noch nicht geladen: Knopf wackelt
  useRobo() {
    if (this.phase !== 'play' || !this.robo.unlocked) return;
    if (!this.robo.use()) this.companion.nope();
  }

  updateKeys() {
    const K = Phaser.Input.Keyboard.JustDown, k = this.keys;
    if (K(k.Q)) this.useSkill('food');
    if (K(k.C)) this.useSkill('sneak');
    if (K(k.ESC)) this.askAbort();
    if (K(k.F)) this.useRobo();
  }

  // Aktionskarte unten rechts: was E jetzt tut. Bereites Tier in der Nähe → Ruf aufnehmen/abspielen (Rekorder, immer
  // dabei); sonst was hier geht (Graben, Angeln am Fischschatten …); sonst keine Karte. Futter, Schleichen, Rennen haben eigene Knöpfe.
  updateActionCard() {
    let st = null;
    if (this.phase === 'play' && !this.seq) {
      const a = this.readyNear;
      if (this.fishing && this.fishing.busy()) st = this.fishing.action();
      else if (a) st = { label: this.recorded[a.sp] ? 'actPlay' : 'actRecord', active: true, icon: 'recorder' };
      else if (this.endling && this.endling.canRecord()) st = { label: 'actRecord', active: true, icon: 'recorder' };   // Endling: Teil seines Rufs
      else if (this.endling && this.endling.canOffer()) st = { label: 'actOffer', active: true, icon: 'hand' };          // Endling bei Nacht
      else if (this.endling && this.endling.canTorch && this.endling.canTorch()) st = { label: 'actTorch', active: true, icon: 'torch' };   // Bärenhöhle: Fackel anzünden
      else if (this.parrotStage()) st = { label: 'actPlayFor', active: true, icon: 'recorder' };
      else if (this.parrotStage(true)) st = { label: 'actNeedCall', active: false, icon: 'recorder' };   // noch kein Ruf zum Vorspielen
      else if (this.thunderbirds.stage()) st = { label: 'actPlayFor', active: true, icon: 'recorder' };   // Donnervogel: Ruf einer Beute vorspielen
      else if (this.thunderbirds.stage(true)) st = { label: 'actNeedPrey', active: false, icon: 'recorder' };
      else if (this.clueNear) st = { label: 'actInspect', active: true, icon: 'lens' };
      else if (this.findNear) st = { label: 'actDig', active: true, icon: 'dig' };
      else if (this.moundNear) st = { label: 'actDigMound', active: true, icon: 'dig' };   // Termitenhügel aufgraben
      else if (this.seepNear) st = { label: this.seepState === 'far' ? 'actDigFar' : 'actDig', active: this.seepState === 'ok', icon: 'dig' };   // Handschaufel
      else if (this.dogNear) st = { label: 'actDogDig', active: true, icon: 'paw' };
      else if (this.fishing && this.fishing.near(this.girl)) st = this.fishing.action();   // Fischschatten in Wurfweite: Auswerfen
    }
    setAction(st, () => { this.actionQueued = true; });
    setActionBar(null);
  }

  updateGirl(dt) {
    const g = this.girl;
    if (this.robo.steer && this.robo.steer(dt)) return;   // Hover-Hörnchen
    const rec = this.seq && (this.seq.type === 'record' || this.seq.type === 'endRec' || this.seq.type === 'endOffer');
    const locked = this.seq && !rec;
    const wading = this.fishing && this.fishing.wading();   // Watfährte: im Wasser läuft Ivy nicht selbst, weggehen watet erst zurück
    const dir = locked || (this.lab && this.lab.aim) || this.robo.aim ? null : this.inputDir();   // Labor: beim Zielen steuern die Laufrichtungen den Zielkreis
    if (wading) { if (dir) this.fishing.cancel(); this.target = null; this.route = []; if (!this.seq) this.idleGirl(dt); return; }
    if (dir && rec) { if (this.seq.type === 'endRec') this.endling.recordStop(); if (this.seq.type === 'endOffer') this.endling.offerStop(); this.seq = null; }   // weggehen bricht das Aufnehmen ab
    let moved = 0;
    if (dir && this.fishing) this.fishing.cancel();   // weggehen holt die Schnur ein
    if (dir) {
      const eggK = this.endling ? this.endling.speedK() : 1;   // Riesenei schieben: langsamer
      const runK = this.isRunning() ? RUN_K : this.isQuiet() ? sneakK() : 1;
      moved = this.move(g, dir.x * SPEED * speedK() * eggK * runK * dt, dir.y * SPEED * speedK() * eggK * runK * dt);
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
      // auf Geröll knirscht jeder Schritt (der erste gleich), außer die Leise-Sohlen wirken
      const ground = this.snow ? 0 : this.onScree(g.x, g.y);   // Schneefall: Neuschnee deckt das Geröll zu, nichts knirscht
      if (ground && !this.isQuiet()) {
        this.groundKind = ground;
        g.crunch = (g.crunch ?? NOISE_STEP) + moved;
        if (g.crunch >= NOISE_STEP) {
          g.crunch = 0;
          const soft = ground === 3 && this.lab && this.lab.on ? this.lab.soft : 1;   // Weicher Tritt: die Kruste knackt leiser
          if (soft < 1) this.lab.softPop(NOISE_R, NOISE_R * soft);
          this.makeNoise(g.x, g.y, 'ground', NOISE_R * soft);
        }
      } else g.crunch = NOISE_STEP;
      // Rennen ist laut: in festen Abständen Krach (Kritzel an den Füßen), beim ersten Aufschrecken erklärt Prof. Noah es
      const running = this.isRunning() && !this.inLift(g);
      if (running) {
        g.runNoise = (g.runNoise ?? RUN_NOISE_STEP) + moved;
        if (g.runNoise >= RUN_NOISE_STEP) { g.runNoise = 0; this.makeNoise(g.x, g.y, 'run', RUN_NOISE_R); }
      } else g.runNoise = RUN_NOISE_STEP;
      g.back = dir.y < -0.05 ? true : dir.y > 0.05 ? false : g.back;
      if (Math.abs(dir.x) > 0.05) g.mirror = g.back ? dir.x > 0 : dir.x < 0;
      const sneaking = !running && this.isQuiet() && !this.inLift(g);
      g.anim = (running ? 'run' : sneaking ? 'sneak' : 'walk') + (g.back ? 'Back' : '');
      g.walkAcc += moved / (running ? SPEED * speedK() * RUN_K / (RUN_CADENCE * 12) : sneaking ? SPEED * speedK() * sneakK() / (SNEAK_CADENCE * 16) : SPEED / (CADENCE * 12));
      g.frame = g.walkAcc;
      // Schritt-Geräusch: zwei Schritte je Zyklus (12 Bilder); Aufzug-Boden aus Holz, Geröll und Laub wie Stein und deutlich
      // lauter als Gras (die Aufnahme ist leiser, und dort hören einen die Tiere), Leise-Sohlen leiser
      const sn = Math.floor(g.walkAcc / (sneaking ? 8 : 6));   // zwei Schritte je Zyklus (Schleichen: 16 Bilder)
      if (sn !== g.stepN) {
        g.stepN = sn;
        const lift = this.inLift(g);
        step(lift ? 'wood' : ground ? 'stone' : this.onSnow(g.x, g.y) ? 'snow' : 'grass', (this.isQuiet() ? 0.35 : running ? 1.5 : 1) * (ground && !lift ? 2.6 : 1));
        if (!lift && this.onSnow(g.x, g.y)) this.footprint(g.x, g.y, dir, sn);
      }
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
    if (this.fishing && this.fishing.pose(g, dt)) return;   // Angel-Bilder (Pose B)
    if (g.anim !== 'idle' && g.anim !== 'idleBack') { g.anim = g.back ? 'idleBack' : 'idle'; g.frame = 0; }
    g.frame += dt * FPS;
  }

  faceGirlTo(a) { const g = this.girl; g.back = false; g.mirror = a.x < g.x; }

  // Bereit zum Aufnehmen/Fangen: der Dodo immer, die Schildkröte nur, solange sie frisst oder grast
  isReady(a) {
    if (a.fam && this.familiar) return this.familiar.ready(a);
    if (a.lab) return this.lab.ready(a);
    if (a.state !== 'wild') return false;
    if (a.sp === 'tortoise') return (a.mode === 'eat' || a.mode === 'graze') && a.hideT < 0.05;
    if (a.sp === 'skink') return a.mode === 'doze' || (a.mode === 'alert' && (this.isQuiet() || a.lureT > 0));
    if (a.sp === 'rail') return a.mode === 'pant' || a.mode === 'cornered' || a.mode === 'confused' || (a.mode === 'hide' && a.lureT > 0);
    if (a.sp === 'parrot') return a.mode === 'low' && a.modeT > 0.3;
    if (a.sp === 'dodo' && (a.asleep || a.yawn)) return false;   // nachts: erst aufwachen
    if (a.sp === 'hippo') return a.mode === 'sniff';
    if (a.sp === 'mammoth') return this.herds.ready(a);
    if (a.sp === 'rhino') return this.rhinos.ready(a);
    if (a.sp === 'auk') return this.auks.ready(a);
    if (a.sp === 'deer') return this.deers.ready(a);
    if (a.sp === 'duck') return this.ducks.ready(a);
    if (a.sp === 'pika') return this.pikas.ready(a);
    if (a.sp === 'kangaroo') return this.roos.ready(a);
    if (a.sp === 'quinkana') return this.crocs.ready(a);
    if (a.sp === 'megalania') return this.monitors.ready(a);
    if (a.sp === 'meiolania') return this.horns.ready(a);
    if (a.sp === 'thylacine') return this.thylacines.ready(a);
    if (a.sp === 'echidna') return this.echidnas.ready(a);
    if (a.sp === 'parakeet') return this.parakeets.ready(a);
    if (a.sp === 'thunderbird') return this.thunderbirds.ready(a);
    if (a.sp === 'teratorn') return this.teratorns.ready(a);
    if (a.sp === 'smilodon') return this.cats.ready(a);
    if (a.sp === 'lemur') return a.mode === 'seat' && a.modeT > 0.3;
    if (a.sp === 'flyingfox') {
      // erst fangbar, wenn der andere ihm das Futter nicht mehr neidet (frisst seine eigene, ist satt oder fort)
      const p = a.pair;
      if (a.mode === 'sleep' && a.lureT > 0 && !a.leaves) return true;          // vom Lockvogel geweckt
      return a.mode === 'eat' && !a.leaves && (p.leaves || p.state !== 'wild' || p.mode === 'eat' || (p.mode === 'sleep' && p.scaredT > BAT_SCARED));
    }
    return true;
  }

  updateSeq(dt) {
    const g = this.girl;
    const K = Phaser.Input.Keyboard.JustDown;
    const action = K(this.keys.E) | K(this.keys.SPACE) | this.actionQueued;   // alle abfragen, sonst bleibt eine "gedrückt"
    this.actionQueued = false;
    // Angeln läuft: E holt ein (oder wartet); kein Aufnehmen und Fangen nebenher
    if (!this.seq && this.fishing && this.fishing.busy()) {
      if (action) this.fishing.press();
      this.readyNear = null; this.nearHint = null; this.findNear = null; this.seepNear = null; this.moundNear = null; this.clueNear = false; this.dogNear = false;
      return;
    }
    if (!this.seq && this.robo.handsFull) {   // Hover-Hörnchen springt auf oder schwebt über dem Wasser
      this.readyNear = null; this.nearHint = null; this.findNear = null; this.seepNear = null; this.moundNear = null; this.clueNear = false; this.dogNear = false;
      return;
    }
    if (!this.seq) {
      const ready = this.animals.filter((a) => this.isReady(a) && !(this.robo.refuses && this.robo.refuses(a)));
      const near = ready.filter((a) => dist(g, a) < this.recR(a)).sort((a, b) => dist(g, a) - dist(g, b))[0] || null;
      const touched = ready.find((a) => this.recorded[a.sp] && Math.hypot(g.x - a.x, (g.y - a.y) * 1.6) < a.S.touch * CS);
      const arrived = this.tapAnimal && !this.target && near === this.tapAnimal;
      let a = null;
      const stage = !near && this.parrotStage();
      const tbStage = !near && !stage && this.thunderbirds.stage();
      const clueHere = !near && !!this.clue && this.clue.near(g);
      this.clueNear = clueHere;
      const spot = !near && !clueHere && this.finds ? this.finds.near(g) : null;
      this.findNear = spot;
      // Handschaufel in der Hand: das Loch käme vor Ivy (schräg vorn unten), dort graben, wenn es nah genug am Wasser ist
      // Handschaufel an einem geschlossenen Termitenhügel (nur wenn Ameisenigel auf der Karte sind): ein kleines Loch hineingraben
      const mound = !near && !clueHere && !spot && this.echidnas && this.echidnas.list.length && this.tools.includes('shovel')
        ? this.echidnas.closedNear({ x: g.x + (g.mirror ? -20 : 20), y: g.y + 6 }) : null;
      this.moundNear = mound;
      const front = { x: g.x + (g.mirror ? -20 : 20), y: g.y + 9 };   // dort käme das Loch hin (schräg vorn unten)
      const seep = !near && !clueHere && !spot && !mound && this.seeps && this.seeps.where(front) !== 'far' ? front : null;
      this.seepState = seep ? this.seeps.where(seep) : null;
      this.seepNear = seep;
      if (this.seeps && !exp.toldSeep && this.phase === 'play' && this.seeps.inZone(g.x, g.y)) {   // zum ersten Mal nah am Wasser
        exp.toldSeep = true; radio(t('seepIntro'));
      }
      const dogHere = !near && !clueHere && !spot && !seep && this.robo.kind === 'dog' && this.robo.digNear(g);
      this.dogNear = dogHere;
      if (this.finds && !exp.toldFind && this.phase === 'play' && this.finds.closeTo(g, 110)) { exp.toldFind = true; radio(t('findIntro')); }
      if (touched) a = touched;                                   // Ruf schon aufgenommen: dagegenlaufen genügt
      else if (near && (action || arrived || this.time_ - (this.actBuf ?? -9) < ACT_BUF)) { a = near; this.actBuf = -9; }   // sonst bewusst: Aktionstaste oder antippen (kurz zu früh gedrückt zählt auch)
      else if (action && this.endling && this.endling.canRecord()) {   // Endling: einen Teil seines Rufs aufnehmen
        this.target = null; this.tapAnimal = null; this.route = [];
        this.seq = { type: 'endRec', t: 0 };
        return;
      }
      else if (action && this.endling && this.endling.canOffer()) {    // Endling bei Nacht: Hand hinhalten, er schnuppert
        this.target = null; this.tapAnimal = null; this.route = [];
        this.seq = { type: 'endOffer', t: 0 };
        return;
      }
      else if (action && this.endling && this.endling.canTorch && this.endling.canTorch()) {   // Bärenhöhle: an der alten Feuerstelle eine Fackel anzünden
        this.target = null; this.tapAnimal = null; this.route = [];
        this.endling.lightTorch();
        return;
      }
      else if (clueHere && action) {                              // Hinweis auf den Endling: mit der Lupe untersuchen
        this.target = null; this.tapAnimal = null; this.route = [];
        this.seq = { type: 'clue', t: 0 };
        this.clueNear = false;
        return;
      }
      else if (dogHere && action) { this.robo.dig(); this.dogNear = false; return; }   // versteckte Stelle: der Robo-Hund buddelt
      else if (spot && action) {                                  // Fundstelle: graben
        this.target = null; this.tapAnimal = null; this.route = [];
        this.seq = { type: 'dig', f: spot, t: 0 };
        this.findNear = null;
        return;
      }
      else if (mound && action) {                                 // Handschaufel: Termitenhügel aufgraben (Ameisenigel)
        this.target = null; this.tapAnimal = null; this.route = [];
        this.seq = { type: 'mound', f: mound, t: 0 };
        this.moundNear = null;
        return;
      }
      else if (seep && action) {                                  // Handschaufel: Sickerloch graben (sonst passiert nichts, der Knopf sagt warum)
        if (this.seepState !== 'ok' || !this.onLand(seep.x, seep.y)) return;
        this.target = null; this.tapAnimal = null; this.route = [];
        this.seq = { type: 'seep', f: seep, t: 0 };
        this.seepNear = null;
        return;
      }
      else if (stage && action) {                                 // unter dem Papageienbaum: gespeicherten Ruf vorspielen
        this.target = null; this.tapAnimal = null;
        this.seq = { type: 'perform', F: stage, sp: this.lastCall, t: 0 };
        voiceFx(this.lastCall, 'radio', { delay: 0.15 });          // Ivy spielt den Ruf aus dem Rekorder (knisternd)
        return;
      } else if (tbStage && action) {                             // Donnervogel: Ruf einer Beute vorspielen, er kommt hierher
        this.target = null; this.tapAnimal = null;
        const sp = this.thunderbirds.call();
        this.seq = { type: 'perform', TB: tbStage, at: { x: g.x, y: g.y }, sp, t: 0 };
        voiceFx(sp, 'radio', { delay: 0.15 });
        return;
      } else if (action && this.fishing && this.fishing.near(g) && !this.animals.some((o) => o.state === 'wild' && o.S && o.sp !== 'auk' && dist(g, o) < this.recR(o))) this.fishing.press();   // Fischschatten in Wurfweite: auswerfen (nie neben einem Tier: Aufnehmen hat Vorrang, Andre)
      if (action && !a && !near) this.actBuf = this.time_;   // gedrückt, aber noch nichts bereit: kurz merken
      this.readyNear = near;
      this.nearHint = near && !this.recorded[near.sp] && !a ? near : null;
      if (!a) return;
      this.tapAnimal = null;
      this.target = null;
      a.wander = null;
      const rp = this.recProgress[a.sp] || 0;
      if (a.mode === 'freeze' || (a.sp === 'rhino' && a.mode === 'stuck')) a.ambushed = true;   // in der Schreckstarre bzw. in der Wehe erwischt (Überraschungsangriff)
      if (a.sp === 'rhino' && a.mode === 'stuck') a.stuckCaught = true;   // Dickschädel
      if (a.lab && (bonus('scan') ?? 1) > 1 && dist(g, a) > a.S.near * CS * this.lab.rec) this.bonusPop('scan');   // Scanner-Verstärker: ohne ihn zu weit
      this.seq = this.recorded[a.sp] ? { type: 'catch', a, t: 0 }
        : { type: 'record', a, t: rp * REC_TIME, calls: REC_CALLS.filter((c) => c < rp * REC_TIME) };
      return;
    }
    this.readyNear = null;
    this.nearHint = null;
    this.findNear = null;
    this.seepNear = null;
    this.clueNear = false;
    this.dogNear = false;
    const s = this.seq, a = s.a;
    s.t += dt * ((s.type === 'record' || s.type === 'catch') && a && a.S.slow ? a.S.slow : 1);   // Hornschildkröte: doppelt so lang
    const k = s.t * FPS;                // in Bildern, wie in catch.py
    if (s.type === 'pick') {
      // Futterstelle pflücken (src/lab.js refillCheck): greifen, das Futter fliegt in Ivys Hand, dann ist der Beutel voll
      const r = s.r;
      this.faceGirlTo(r);
      if (k < 24) { g.anim = 'reach'; g.frame = k; } else { if (g.anim === 'reach') { g.anim = 'idle'; g.frame = 0; } g.frame += dt * FPS; }
      if (!s.from) s.from = r.imgs.map((img) => ({ x: img.x, y: img.y }));
      const q = Math.max(0, Math.min(1, (k - 8 - 0) / 12)), hx = g.x + (g.mirror ? -14 : 14) * CS, hy = g.y - 34 * CS;
      r.imgs.forEach((img, i) => {
        const f = Math.max(0, Math.min(1, q * 1.3 - i * 0.15)), p = s.from[i];
        img.setPosition(p.x + (hx - p.x) * f, p.y + (hy - p.y) * f - Math.sin(f * Math.PI) * 18 * CS).setScale(CS / this.RES * (1 - 0.6 * f)).setDepth(g.y + 1);
      });
      if (k >= 30) { this.seq = null; g.anim = 'idle'; g.frame = 0; this.lab.refillDone(r); }
      return;
    }
    if (s.type === 'clue') {
      // untersuchen: Ivy streckt die Hand mit der Lupe hin, ein türkiser Kreis wandert über den Fund; dann fliegt er in die Spur
      const c = this.clue;
      this.faceGirlTo(c);
      if (g.anim !== 'reach') { g.anim = 'reach'; g.frame = 0; }
      g.frame = Math.min(14, g.frame + dt * FPS);
      c.looking(Math.min(1, s.t / LOOK_T));
      if (s.t >= LOOK_T) {
        this.seq = null;
        g.anim = 'idle'; g.frame = 0;
        c.take();
        exp.clues++;
        bookClue(c.kind);
        const n = exp.clues, line = () => { if (tellOnce(`clueFound_${c.kind}`)) radio(t(`clueFound_${c.kind}`)); };   // jeder Hinweis-Funkspruch nur einmal
        sfx('success_1', { group: 'success' });
        if (this.tank) {
          const cam = this.cameras.main, wv = cam.worldView;
          this.tank.addClue((c.x - wv.x) * cam.zoom, (c.y - c.e - 40 - wv.y) * cam.zoom, c.kind);
        }
        line();
        if (n >= cluesNow(biomeOf(this.mapId)).length) radio(t(biomeOf(this.mapId) === 'iceage' ? 'clueAllBear' : 'clueAll'));
      }
      return;
    }
    if (s.type === 'dig') {
      // graben: Ivy hockt sich hin und sticht mit der Handschaufel (girl-dig, ein Stich je 24 Bilder), Erde fliegt;
      // dann steigt der Fund auf
      this.faceGirlTo(s.f);
      if (g.anim !== 'dig') { g.anim = 'dig'; g.frame = 0; g.digN = 0; }
      g.frame += dt * FPS;
      const dn = Math.floor((g.frame + 14) / 24);   // Schaufel ganz drin bei Bild 12 je 24
      if (dn !== g.digN) { g.digN = dn; sfx('dig', { detune: (Math.random() * 2 - 1) * 100 }); }
      this.finds.digging(s.f, dt);
      if (s.t >= DIG_T) {
        this.seq = null;
        g.anim = 'idle'; g.frame = 0;
        const f = s.f, found = this.finds.open(f, exp.boni);
        sfx('pop_2', { group: 'pop' });
        this.time.delayedCall(500, () => this.addAmber({ x: f.x, y: f.y - f.e + 10 }, found.n + exp.boni.amberPlus + (found.kind === 'amber' ? 0 : exp.boni.amberBigPlus), found.kind));   // + Bernsteinnase
        if (!exp.toldAmber) { exp.toldAmber = true; radio(t('findAmber')); }
        else if (found.kind === 'amberInsect') radio(t('findInsect'));
      }
      return;
    }
    if (s.type === 'mound') {
      // Termitenhügel: wie ein Sickerloch graben, kürzer; dann ist unten ein kleines Loch (src/echidna.js)
      this.faceGirlTo(s.f);
      if (g.anim !== 'dig') { g.anim = 'dig'; g.frame = 0; g.digN = 0; }
      g.frame += dt * FPS;
      const dn = Math.floor((g.frame + 14) / 24);
      if (dn !== g.digN) { g.digN = dn; sfx('dig', { detune: (Math.random() * 2 - 1) * 100 }); }
      this.echidnas.digging(s.f, dt);
      if (s.t >= MOUND_DIG_T) {
        this.seq = null;
        g.anim = 'idle'; g.frame = 0;
        this.echidnas.open(s.f, 'small', 'ivy');
        sfx('pop_2', { group: 'pop' });
      }
      return;
    }
    if (s.type === 'seep') {
      // Sickerloch: wie beim Erdhügel graben, nur etwas länger; dann sickert Wasser hinein (src/seeps.js)
      this.faceGirlTo(s.f);
      if (g.anim !== 'dig') { g.anim = 'dig'; g.frame = 0; g.digN = 0; }
      g.frame += dt * FPS;
      const dn = Math.floor((g.frame + 14) / 24);
      if (dn !== g.digN) { g.digN = dn; sfx('dig', { detune: (Math.random() * 2 - 1) * 100 }); }
      this.seeps.digging(s.f, dt);
      if (s.t >= SEEP_DIG_T) {
        this.seq = null;
        g.anim = 'idle'; g.frame = 0;
        this.seeps.open(s.f);
        this.time.delayedCall(700, () => sfx('splash_1', { vol: 0.35, detune: -300 }));   // leises Gluckern, das Wasser kommt
      }
      return;
    }
    if (s.type === 'endOffer') {
      this.faceGirlTo(this.endling);
      const oa = this.endling.offerAnim || 'reach';          // Höhlenbärin: eigene Pose (in die Hocke, Hand flach nach vorn)
      if (g.anim !== oa) { g.anim = oa; g.frame = 0; }
      if (oa === 'offer') { g.frame += dt * FPS; if (g.frame >= 48) g.frame = 16 + (g.frame - 16) % 32; }   // ab Bild 16: halten
      else g.frame = Math.min(14, g.frame + dt * FPS);       // Arm ausgestreckt halten
      if (this.endling.offerStep(dt)) { this.seq = null; g.anim = 'idle'; g.frame = 0; }
      return;
    }
    if (s.type === 'endRec') {
      this.faceGirlTo(this.endling);
      g.anim = 'record'; g.frame += dt * FPS;
      if (this.endling.recordStep(dt)) { this.seq = null; g.anim = 'idle'; g.frame = 0; }   // fertig oder Schrei vorbei
      return;
    }
    if (s.type === 'perform') {
      this.faceGirlTo(s.TB || s.F.tree);
      g.anim = 'record'; g.frame += dt * FPS;
      if (s.t >= 1.6) { this.seq = null; if (s.TB) this.thunderbirds.lure(s.TB, s.at, s.sp); else this.parrotDown(s.F, s.sp); }
      return;
    }
    if (s.type === 'record') {
      this.faceGirlTo(a);
      g.anim = 'record'; g.frame += dt * FPS;
      this.recProgress[a.sp] = Math.min(1, s.t / REC_TIME);
      for (const c of REC_CALLS) if (s.t >= c && !s.calls.includes(c)) { s.calls.push(c); a.callT = 0; if (a.sp === 'mammoth') this.herds.cry(a); else if (ANIMAL_SOUND[a.sp]) sfx(ANIMAL_SOUND[a.sp], { detune: CALL_DETUNE[a.sp] || 0 }); }
      if (s.t >= REC_TIME + 0.4) { this.recorded[a.sp] = true; bookCall(a.sp); this.heard(a.sp); this.seq = { type: 'note', a, t: 0 }; }
    } else if (s.type === 'note') {
      this.faceGirlTo(a);
      if (g.anim !== 'idle') { g.anim = 'idle'; g.frame = 0; }
      g.frame += dt * FPS;
      if (k >= 30) this.seq = { type: 'catch', a, t: 0 };
    } else if (s.type === 'catch') {
      this.faceGirlTo(a);
      if (!s.played) { s.played = true; voiceFx(a.sp, 'radio', { delay: 0.1 }); }   // Ivy spielt den Ruf aus dem Rekorder vor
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
    this.heard(a.sp);
    this.robo.caught(a.sp);
    if (a.sp === 'mammoth') this.herds.cry(a, true);
    else if (ANIMAL_SOUND[a.sp]) sfx(ANIMAL_SOUND[a.sp], { detune: CALL_DETUNE[a.sp] || 0 });
    this.time.delayedCall(350, () => sfx('success_2', { group: 'success' }));   // gerettet: erst der Ruf, dann der Erfolg
    if (a.sp === 'parrot') this.parrotCaught(a);
    if (a.sp === 'parakeet') this.parakeets.caught(a);
    if (a.sp === 'thunderbird') this.thunderbirds.caught(a);
    if (a.sp === 'flyingfox' && a.pair && a.pair.state === 'wild') {
      // der andere erschrickt und fliegt davon, weit weg von hier
      const p = a.pair, sx = p.x < g.x ? -1 : 1;
      this.batRelease(p);
      p.leaves = true; p.alertT = ALERT_T;
      this.batFlyTo(p, { x: p.x + sx * 460, y: p.y - 200, lift: p.lift + 200 }, 'gone', 3.6, 30);
    }
    a.hideT = 0; a.seen = 1; a.lift = 0;
    const calf = a.calfOf && a.calfOf.state === 'wild' ? a.calfOf : null;
    if (a.young && this.young) this.young.caught();   // Junges: hüpft in den Beutel (Känguru) oder läuft hinter der Mutter mit
    if (calf) { calf.joyT = 0; if (tellOnce('mammothCalf')) this.time.delayedCall(2600, () => radio(t('mammothCalf'))); }
    if (BIG.has(a.sp)) {
      // große Tiere: eigene Lastenplattform statt Schlange (plan.md 2), das Kalb fährt mit der Mutter
      this.cargo.start(a, calf);
      if (tellOnce('cargoFirst')) this.time.delayedCall(calf ? 5200 : 2600, () => radio(t('cargoFirst')));
    } else {
      a.state = 'follow';
      a.trail = [{ x: a.x, y: a.y }];
      this.followers.unshift(a);
      // Mammut-Mutter: ihr Kalb läuft gleich hinter ihr mit (Bonus)
      if (calf) { calf.state = 'follow'; calf.trail = [{ x: calf.x, y: calf.y }]; this.followers.splice(1, 0, calf); }
    }
    this.seq = null;
    this.echo(a);
    const done = {};
    for (const x of this.rescued()) if (!x.bonus) done[x.sp] = (done[x.sp] || 0) + 1;
    this.roster.set(done);
    g.still = 0;
    const playing = () => this.phase === 'play';
    // Lob beim ersten Tier einer Art; gibt es noch weitere, sagt Prof. Noah gleich dazu, dass jetzt Dagegenlaufen genügt
    const more = this.animals.some((x) => x.sp === a.sp && x.state === 'wild');
    const nSame = this.rescued().filter((x) => x.sp === a.sp).length;
    const first = { dodo: 'firstDodo', tortoise: 'firstTortoise', skink: 'firstSkink', flyingfox: 'firstFlyingfox', rail: 'firstRail', lemur: 'firstLemur', hippo: 'firstHippo', parrot: 'firstParrot', mammoth: 'firstMammoth', rhino: 'firstRhino', auk: 'firstAuk', deer: 'firstDeer', smilodon: 'firstSmilodon', duck: 'firstDuck', pika: 'firstPika', teratorn: 'firstTeratorn', kangaroo: 'firstKangaroo', quinkana: 'firstQuinkana', megalania: 'firstMegalania', meiolania: 'firstMeiolania', thylacine: 'firstThylacine', echidna: 'firstEchidna', parakeet: 'firstParakeet', thunderbird: 'firstThunderbird' }[a.sp];
    if (nSame === 1 && tellOnce(first + (more ? 'More' : ''))) radio(t(first + (more ? 'More' : '')));
    if (a.variant) {
      const v = this.art.variants[a.sp][a.variant];
      radio(t(v.tier === 'epic' ? 'epicCaught' : 'rareCaught', v.say[LANG]));
    }
    // Einigeln neu (Andre, 29. Dezember 2026): die ersten n aufgeschreckten Fänge je Lichtung zählen als sanft (nicht unbemerkt)
    if (NEU && a.spooked && this.curlLeft > 0) {
      this.curlLeft--; a.spooked = false; a.noticed = true; a.curled = true;   // curled: zählt nicht für „alle sanft“
      this.bonusPop('curl');
      if (tellOnce('curlNeu')) radio(t('curlNeu'));
    }
    if (this.caughtN() === this.needed()) radio(t('allCaught'), null, () => playing() && !this.inLift(this.girl));
    this.catchEnergy(a);
  }

  // Zeitenergie im Durchlauf (plan.md 3b.1): sanfter Fang (nie aufgeschreckt), seltenes oder episches Tier
  catchEnergy(a) {
    const prey = this.preyCaught(a);
    if (prey && !this.tank) this.bonusPop('prey');   // Testkarte ohne Tank: nur das Symbol
    if (!this.tank) return;
    let delay = 0;
    const b = exp.boni;
    // unbemerkt (neues Fangsystem, src/lab.js notice): das Tier hat Ivy nie gesehen oder gehört
    const unseen = NEU && !!a.lab && !a.spooked && !a.noticed;
    if (!a.spooked) {
      const add = unseen ? 2 : 1;   // Sanftmut: ein unbemerkter Fang zählt doppelt
      exp.gentleN += add;
      const extra = b.gentleEvery ? Math.floor(exp.gentleN / b.gentleEvery) - Math.floor((exp.gentleN - add) / b.gentleEvery) : 0;
      this.addEnergy(a, (unseen ? GAIN.unseen : GAIN.gentle) + extra, unseen ? 'unseen' : 'gentle');
      delay = 450;
      if (!exp.toldSpark) { exp.toldSpark = true; if (tellOnce('sparkFirst')) radio(t('sparkFirst')); }
      else if (unseen && !exp.toldUnseen) { exp.toldUnseen = true; if (tellOnce('unseenFirst')) radio(t('unseenFirst')); }
    }
    let k = delay ? 1 : 0;   // wie viele Funken schon da sind (jeder weitere etwas später und höher)
    const v = a.variant && this.art.variants[a.sp][a.variant];
    // sanft gefangen gibt mehr, Strahlend nur dann (plan.md 3b.16); aufgeschreckt: selten 0 (kein Funke), episch 1
    const radiant = (p) => p + (unseen && p ? 1 : 0);   // Strahlend: unbemerkt noch +1 (neues Fangsystem)
    const vn = v && (a.spooked ? GAIN[v.tier] : GAIN[v.tier + (unseen ? 'Unseen' : 'Gentle')] + radiant(v.tier === 'epic' ? b.epicPlus : b.rarePlus));
    if (vn) { this.addEnergy(a, vn, v.tier, k * 450, k * -38); k++; }
    // Dickschädel (Wollnashorn): nach dem Ansturm in der Wehe gefangen +n
    if (b.headstrong && a.stuckCaught) { this.addEnergy(a, b.headstrong, 'headstrong', k * 450, k * -38); k++; this.bonusPop('headstrong'); }
    // Überraschungsangriff (Säbelzahnkatze, Andre 27. Dezember 2026): in der Schreckstarre gefangen +n
    if (b.ambush && a.ambushed) { this.addEnergy(a, b.ambush, 'ambush', k * 450, k * -38); k++; this.bonusPop('ambush'); }
    // Witterung (Riesenwaran, Andre 29. Dezember 2026): die Beute als erstes gefangen +n
    if (prey) { this.addEnergy(a, b.prey, 'prey', k * 450, k * -38); k++; this.bonusPop('prey'); }
    // Trampelpfad (Mammut, Andre 26. Dezember 2026): je herdEvery gerettete Tiere dieser Lichtung +1, Junge zählen mit
    if (b.herdEvery) {
      const n = this.rescued().length, prev = this.herdCounted || 0, add = Math.floor(n / b.herdEvery) - Math.floor(prev / b.herdEvery);
      this.herdCounted = n;
      if (add > 0) { this.addEnergy(a, add, 'herd', k * 450, k * -38); k++; }
    }
    // Funkenfang (Kapsel-Bonus): jedes 3. / 2. gerettete Tier, seit man ihn hat
    const every = bonus('sparks');
    if (every && ++run.sparkN % every === 0) { this.addEnergy(a, 1, 'sparks', k * 450, k * -38); k++; }
    // Schwung (Andre, 26. Dezember 2026, Tempo-Stil): Fang innerhalb von CHAIN_T nach dem letzten verlängert die Kette;
    // je länger die Kette, desto mehr. Läuft die Zeit ab, endet sie ohne Strafe
    if (NEU) {
      this.chainN = this.chainN && this.time_ - this.chainAt <= chainT() ? this.chainN + 1 : 1;
      if (this.chainN > 1 && this.time_ - this.chainAt > CHAIN_BASE) this.bonusPop('chainT');   // nur dank Langem Atem noch in der Kette
      this.chainAt = this.time_;
      const cb = this.chainN < 2 ? 0 : Math.min(CHAIN_MAX, Math.floor(this.chainN / 2));   // wächst langsam mit der Kette: 2.–3. Tier +1, 4.–5. +2, ab 6. +3 (Andre: Grundwert klein, Boni bauen aus)
      if (cb) this.addEnergy(a, cb, 'chain', k * 450, k * -38);
      this.updateChain();
    }
  }
  // dy: zweiter Funke etwas höher, damit sie nicht übereinander liegen
  // Bernstein geht in den Rucksack, nicht in den Tank (plan.md 3b.1b): eingeworfen wird am Zeitkern der Arche
  // Rucksack voll (AMBER_MAX): der Rest geht gleich als Energie in den Tank
  addAmber(p, n, kind) {
    const bag = Math.max(0, Math.min(n, AMBER_MAX - exp.amber)), rest = n - bag;
    if (bag) exp.amber += bag;
    if (!this.tank) return;
    const cam = this.cameras.main, wv = cam.worldView;
    if (bag) this.tank.spark((p.x - wv.x) * cam.zoom, (p.y - 40 - wv.y) * cam.zoom, bag, kind);
    if (rest) this.addEnergy(p, rest, 'bagFull', bag ? 450 : 0, bag ? -38 : 0);
  }
  // Gezwitscher (Paradiessittich): welche Fähigkeiten auf dieser Lichtung auf höchster Stufe laufen (je Lichtung neu gewürfelt)
  tellChirp() {
    const ch = this.tank && exp.boni.chirp;
    if (!ch || !ch.n) return;
    const names = [...[...ch.species].map((sp) => t(`sb_${sp}${NEU && ['dodo', 'skink', 'hippo', 'mammoth', 'rail', 'deer', 'smilodon', 'rhino', 'pika', 'duck', 'megalania', 'meiolania', 'thunderbird', 'echidna'].includes(sp) ? 'Neu' : ''}`).replace(/:\s*$/, '')), ...[...ch.traits].map((k) => t(`tr_${k.split(':').pop()}`))];
    if (names.length) radio(t('chirpArrive', names.join(', ')));
  }

  addEnergy(p, n, kind, delay = 0, dy = 0) {
    gain(n);
    const cam = this.cameras.main, wv = cam.worldView;
    const x = (p.x - wv.x) * cam.zoom, y = (p.y - (p.lift || 0) - 40 - wv.y) * cam.zoom + dy;
    this.tank.spark(x, y, n, kind, delay);
  }

  // Echo (Bonus): der Ruf des geretteten Tiers lockt weitere seiner Art in der Nähe an (wie der Lockvogel, Ringwelle)
  echo(a) {
    const n = bonus('echo');
    if (!n) return;
    const near = this.animals.filter((x) => x !== a && x !== a.pair && x.sp === a.sp && x.state === 'wild' && !x.leaves && dist(x, a) < ECHO_R)
      .sort((p, q) => dist(p, a) - dist(q, a));
    let k = 0;
    for (const x of near) {
      if (k >= n) break;
      if (this.lureAnimal(x)) { k++; x.bubbleT = 3; x.bubbleKey = 'fx-bubbleWonder'; }
    }
    if (k) this.lures.push({ src: a, sp: a.sp, t: 0, color: a.S.stream, x: a.x, y: a.y });
  }

  // ---------- Versorgungskapsel ----------
  // Ansage kurz nach dem Ankommen, dann fällt sie; Ivy läuft dagegen → Wahl 1 aus 3 (das Spiel steht still)
  updateDrop(dt) {
    if (this.dropT !== null) {
      this.dropT -= dt;
      if (this.dropT <= 0) {
        this.dropT = null;
        radio(t('dropIncoming'));
        this.time.delayedCall(DROP_FALL_AFTER * 1000, () => this.startDrop());
      }
    }
    if (!this.seq && this.drop.touches(this.girl)) {
      this.target = null; this.route = []; this.tapAnimal = null;
      this.drop.open(() => {
        this.scene.pause();
        openSupply(this.tools, (id) => {
          this.scene.resume();
          this.input.keyboard.resetKeys();
          this.drop.state = 'empty';
          this.boniBar.pop(id);
          if (this.robo.state === 'sit') this.robo.once = { list: ['joy'], sp: null, i: 0 };
        });
      });
    }
  }
  // Landeplatz: freie Stelle an Land, etwas weg von Ivy (nicht auf der Plattform, nicht auf Lava, nicht auf einem Tier)
  startDrop() {
    if (this.drop.state !== 'idle' || this.phase !== 'play') return;
    const g = this.girl, gate = { x: (GATE[0].x + GATE[1].x) / 2, y: (GATE[0].y + GATE[1].y) / 2 };
    let spot = null, tries = 0;
    for (let i = 0; i < 300 && !spot && tries < 15; i++) {
      const d = DROP_DIST[0] + Math.random() * (DROP_DIST[1] - DROP_DIST[0]), w = Math.random() * Math.PI * 2;
      const p = { x: gate.x + Math.cos(w) * d, y: gate.y + Math.sin(w) * d * 0.6 };
      if (!this.walkable(p.x, p.y, 16) || this.inLift(p, 1.6)) continue;
      if (this.animals.some((a) => a.state === 'wild' && dist(a, p) < 50)) continue;
      // Ivy muss hinkommen (Wegsuche; über Rampen und Furten)
      tries++;
      const path = this.findPath({ x: g.x, y: g.y }, p);
      if (path && dist(path[path.length - 1], p) < 12) spot = p;
    }
    if (!spot) spot = { x: g.x, y: g.y + 40 };   // notfalls neben Ivy
    this.drop.start(spot);
  }

  // Fundstellen verteilen: freie Stellen an Land, weg von der Plattform, von Tieren und voneinander, nicht im hohen Gras,
  // und Ivy muss hinkommen (Wegsuche vom Tor aus, über Rampen)
  // minGate: so weit mindestens vom Tor, avoid: weitere Stellen, von denen Abstand bleibt (Hinweis: weg von den Fundstellen)
  placeFinds(n, minGate = 150, avoid = []) {
    const b = this.isl.bounds, gate = { x: (GATE[0].x + GATE[1].x) / 2, y: (GATE[0].y + GATE[1].y) / 2 };
    const out = [];
    for (let i = 0; i < 600 && out.length < n; i++) {
      const q = { x: b.x + Math.random() * b.w, y: b.y + Math.random() * b.h };
      if (!this.walkable(q.x, q.y, 18) || this.inLift(q, 2.2) || this.tallAt(q.x, q.y) || dist(q, gate) < minGate) continue;
      if (out.some((o) => dist(o, q) < 240) || avoid.some((o) => dist(o, q) < 120)) continue;
      if (this.animals.some((a) => dist(a, q) < 70) || (this.isl.spots && ANIMALS.some((a) => a.x !== undefined && dist(a, q) < 60))) continue;
      const path = this.findPath(gate, q);
      if (path && dist(path[path.length - 1], q) < 12) out.push(q);
    }
    return out;
  }

  // so viele Tiere müssen mit (vom Flughund-Paar fliegt einer davon)
  needed() { return this.animals.filter((a) => !a.leaves && !a.bonus).length; }
  caughtN() { return this.rescued().filter((a) => !a.bonus).length; }   // ohne Bonus-Tiere (Mammut-Kalb)
  // alle geretteten Tiere: Schlange und Lastenplattformen (unterwegs oder schon oben)
  // Plattform-Tiere zuerst: sie sind schon oben, die Arche zeigt nur die letzten (fresh) als gerade angekommen
  rescued() { const f = this.followers.filter((a) => !a.rooTest && !a.crew); return this.cargo ? [...this.cargo.all(), ...f] : f; }   // Test-Känguru (?roo) zählt nie

  liftSpot(a) {
    const k = a.calf ? 'mammothCalf' : a.sp;
    const same = this.followers.filter((x) => x.sp === a.sp && !!x.calf === !!a.calf);
    return (LIFT_SPOTS[k] || [])[same.indexOf(a)] || LIFT_SPOTS.dodo[0];   // Art ohne eigene Plätze: nicht abstürzen
  }

  checkLift(dt) {
    const g = this.girl;
    const on = this.inLift(g) && !this.seq && g.still > 0;
    if (!on) { this.onLiftStill = 0; if (!this.inLift(g)) this.hintGiven = false; return; }
    this.onLiftStill += dt;
    if (!this.leftLift) return;
    // Noch nicht alle gefangen: Rückfrage, ob sie trotzdem hochfahren will (einmal je Betreten der Plattform)
    // Endling-Lichtung: ohne den Endling an Bord ist auch noch nicht alles geschafft
    const endlingMissing = this.endling && this.endling.spots && !this.endling.aboard;
    if (endlingMissing && (this.endling.phase === 'done' || this.endling.given)) return;   // er bringt ihr gerade das Ei: nicht fragen
    if ((this.caughtN() < this.needed() || endlingMissing) && !this.leaveAnyway) {
      if (this.onLiftStill > 0.9 && !this.hintGiven) {
        this.hintGiven = true;
        this.target = null; this.route = [];
        this.scene.pause();
        const back = () => { this.scene.resume(); this.input.keyboard.resetKeys(); };
        confirmBox({ title: t('leaveTitle'), text: t('leaveText'), yes: t('leaveYes'), no: t('leaveNo') },
          () => { back(); this.leaveAnyway = true; }, back);
      }
      return;
    }
    const ready = this.followers.every((a) => dist(a, this.liftSpot(a)) < 3) && !this.cargo.busy() && (!this.endling || !this.endling.spots || !endlingMissing || this.leaveAnyway);
    if (ready && this.onLiftStill > 0.6) {
      this.phase = 'close'; this.phaseT = 0; this.target = null;
      if (this.tank && this.caughtN() >= this.needed()) {
        // komplett: nur noch Gründlich und Durchbruch (Wollnashorn, nur Eiszeit); komplett sanft: eigener Funke, wächst mit der Tiefe (plan.md 3b.16)
        const n = GAIN.complete + exp.boni.completePlus + (isWinter() ? exp.boni.iceComplete || 0 : 0);
        const soft = this.rescued().every((a) => !a.spooked && !a.curled);
        if (n) this.addEnergy(this.girl, n, 'complete');
        const ghost = NEU && this.rescued().every((a) => a.lab && !a.spooked && !a.noticed);   // alle unbemerkt
        if (soft) this.addEnergy(this.girl, gentleAllGain(exp.step + 1, ghost), ghost ? 'unseenAll' : 'gentleAll', n ? 450 : 0, n ? -38 : 0);
      }
    }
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

  // steer: ist der gerade Weg an einer Stufe versperrt, seitlich daran entlang (Schildkröte zum Futter, 10. Dezember 2026:
  // sie stand sonst an einer Plateau-Ecke und kam nie los). Sie bleibt dabei auf einer Seite, damit sie nicht hin und her zuckt.
  step(a, tgt, maxV, free = false, steer = false) {
    const dx = tgt.x - a.x, dy = tgt.y - a.y, l = Math.hypot(dx, dy);
    if (l <= 0.4) return 0;
    const v = Math.min(l, maxV);
    const face = (fx, fy) => { if (v > 0.05) { a.back = fy < -0.01 ? true : fy > 0.01 ? false : a.back; a.mirror = a.back ? fx < 0 : fx > 0; } };
    // free: fester Weg, den die Karte vorgibt (Skink zwischen Spalte und Sonnenfelsen), ohne die Prüfungen unten
    if (free) { a.x += dx / l * v; a.y += dy / l * v; face(dx / l, dy / l); return v; }
    // wilde Tiere springen keine Stufen (folgende Tiere laufen Ivys Spur nach, die geht über Rampen)
    // und gehen nicht an eine Kante oder unten dicht dahinter (wer dort steht, darf hinaus)
    const ok = (ux, uy) => {
      if (a.state !== 'wild') return true;
      const nx = a.x + ux * v, ny = a.y + uy * v;
      if (Math.abs(this.elev(nx, ny) - this.elev(a.x, a.y)) > 4) return false;
      return !(this.height && this.badSpot(nx, ny) && !this.badSpot(a.x, a.y));
    };
    let ux = dx / l, uy = dy / l;
    if (!ok(ux, uy)) {
      if (!steer) return 0;
      const base = Math.atan2(dy, dx), side = a.steerSide || 1;
      let found = false;
      for (const off of [0.5, 0.9, 1.3, 1.65]) {
        for (const s of [side, -side]) {
          const an = base + s * off, cx = Math.cos(an), cy = Math.sin(an);
          if (ok(cx, cy)) { ux = cx; uy = cy; a.steerSide = s; found = true; break; }
        }
        if (found) break;
      }
      if (!found) return 0;
    } else a.steerSide = null;
    a.x += ux * v; a.y += uy * v;
    face(ux, uy);
    return v;
  }
  // Laufbilder nach Strecke (Füße rutschen nicht); bei kurzen Beinen (Schildkröte) ist die Schrittfolge begrenzt,
  // dann gleiten die Füße etwas, statt hektisch zu strampeln
  walkFrames(a, v, dt) {
    let k = v / ((a.calf ? this.art.figs[a.sp].TRAVEL_CALF : this.art.figs[a.sp].TRAVEL) * CS / 12);
    if (a.S.maxCadence && dt) k = Math.min(k, a.S.maxCadence * 12 * dt);
    a.walkAcc += k;
  }
  // Riesenkänguru: hüpft in festen Sätzen (Bildfolge läuft nach Zeit) und kommt nur in der Luft voran, sonst rutschten die
  // Füße am Boden. Ein Satz wird immer zu Ende gesprungen; erst bei der Landung entscheidet es, ob es noch einen braucht.
  rooHop(a, tgt, dt) {
    const d = dist(a, tgt);
    if (!a.hopping) {
      a.moving = false;
      if (d < ROO_START) return;
      a.hopping = true; a.walkAcc = 0; a.hopLen = null;
    }
    const rate = ROO_RATE * (d > ROO_FAR ? 1.35 : 1);   // Sätze pro Sekunde, hinterher ein bisschen schneller
    const p0 = a.walkAcc / 12;
    a.walkAcc += 12 * rate * dt;
    const p1 = a.walkAcc / 12, ph = ((p0 + p1) / 2) % 1;
    const [u0, u1] = ROO_AIR;
    // Sprungweite beim Abstoßen festlegen: so weit wie nötig (kein Hängen in der Luft), höchstens ein ganzer Satz
    if (ph <= u0) a.hopLen = null;
    else if (ph < u1) {
      if (a.hopLen == null) a.hopLen = Math.min(ROO_JUMP * speedK() * rate / ROO_RATE, Math.max(d + 10, 20));
      this.step(a, tgt, a.hopLen * rate / (u1 - u0) * dt);
    }
    a.moving = true;
    if (Math.floor(p1) > Math.floor(p0) && dist(a, tgt) < ROO_START) { a.hopping = false; a.moving = false; a.walkAcc = 0; }
  }
  // ---------- Huckepack (Arten-Bonus der Hornschildkröte) ----------
  canRide(a) { return !!this.hornT && a !== this.hornT && a.state === 'follow' && LOUD.has(a.sp) && a.sp !== 'parrot'; }
  riders() { return this.followers.filter((a) => a.riding); }
  // Sitzplatz Nummer k auf dem Panzer: ein Turm, jeder etwas versetzt; lift = Höhe über dem Boden
  seat(k) {
    const t = this.hornT, R = this.riders(), sz = t.size || 1;
    let h = RIDE_SHELL * sz;
    for (let i = 0; i < k && i < R.length; i++) h += (RIDE_H[R[i].sp] || 24) * (R[i].size || 1);
    const face = t.mirror !== !!t.back ? 1 : -1;   // so schaut sie (rechts +1), wie es nach dem Zeichnen aussieht
    return { x: t.x - face * 4 * CS + (k ? (k % 2 ? 5 : -5) : 0) * CS, y: t.y + 0.01 * (k + 1), lift: (t.lift || 0) + h * CS };
  }
  rideStep(a, dt) {
    const t = this.hornT;
    if (a.riding) return;   // sitzt: seatRiders
    if (!a.rideHop) {
      const v = this.step(a, t, a.S.follow * speedK() * 1.3 * dt);
      a.moving = v > 7.5 * dt;
      if (v > 0) this.walkFrames(a, v, dt);
      if (dist(a, t) < 36 * CS) a.rideHop = { t: 0, x0: a.x, y0: a.y, l0: a.lift || 0 };
      return;
    }
    const h = a.rideHop, s = this.seat(this.riders().length);
    h.t += dt;
    const p = Math.min(1, h.t / RIDE_HOP), e = p * p * (3 - 2 * p);
    a.x = h.x0 + (s.x - h.x0) * e; a.y = h.y0 + (s.y - h.y0) * e;
    a.lift = h.l0 + (s.lift - h.l0) * e + Math.sin(Math.PI * p) * 24 * CS;
    a.moving = false;
    if (p >= 1) { a.riding = true; a.rideHop = null; sfx('pop_2', { group: 'pop', detune: -300 }); }
  }
  // die Reiter sitzen auf dem Panzer, schauen wie sie und wippen beim Laufen mit
  seatRiders() {
    const t = this.hornT;
    if (!t) return;
    this.riders().forEach((a, k) => {
      const s = this.seat(k);
      a.x = s.x; a.y = s.y; a.lift = s.lift + (t.moving ? Math.abs(Math.sin(t.walkAcc / 12 * Math.PI * 2)) * 1.2 * CS : 0);
      a.mirror = t.mirror; a.back = t.back; a.moving = false;
      const last = a.trail[a.trail.length - 1];
      if (!last || dist(a, last) > 0.5) { a.trail.push({ x: a.x, y: a.y }); if (a.trail.length > 600) a.trail.shift(); }
    });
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
      if (this.robo.carries && this.robo.carries(a)) { a.moving = false; return; }   // fährt auf dem Hover-Hörnchen mit
      if (this.canRide(a)) { this.rideStep(a, dt); return; }   // Huckepack: läuft zur Schildkröte, hüpft auf (ist kein Glied der Schlange)
      const gap = (leadSize + a.S.size) / 2 * CS;
      const tgt = onLift ? this.liftSpot(a) : this.trailPoint(lead, gap);
      if (a.sp === 'kangaroo') this.rooHop(a, tgt, dt);
      else {
        const v = this.step(a, tgt, a.S.follow * speedK() * (this.isRunning() ? RUN_K : 1) * dt);   // schleicht sie, holt die Schlange von selbst auf   // rennt Ivy, läuft die Schlange mit
        a.moving = v > 7.5 * dt;                  // mehr als 0.3 px pro Bild
        if (v > 0) this.walkFrames(a, v, dt);
      }
      const last = a.trail[a.trail.length - 1];
      if (dist(a, last) > 0.5) { a.trail.push({ x: a.x, y: a.y }); if (a.trail.length > 600) a.trail.shift(); }
      lead = a.trail; leadSize = a.S.size;
      if (a.sp === 'parakeet') this.parakeets.followLift(a, dt);
      if (a.sp === 'parrot') a.lift += (PAR_FOLLOW_H + 3 * Math.sin(this.time_ * 2.6 + a.i) - a.lift) * Math.min(1, dt * 3);
      if (a.sp === 'flyingfox') a.lift += (BAT_FOLLOW_H + 3 * Math.sin(this.time_ * 3 + a.i) - a.lift) * Math.min(1, dt * 3);   // fliegt über der Schlange
    });
    this.seatRiders();
    for (const a of this.animals) {
      if (a.bubbleT > 0) a.bubbleT -= dt;
      if (a.alertT > 0) a.alertT -= dt;
      // rotes „!“ nur, wenn das Tier wirklich aufgeschreckt wurde, also den sanften Fang verliert (a.spooked); Reaktionen ohne
      // Folgen (Lemur weigert sich, Skink wacht auf, Mammut-Kreis …) zeigen kein „!“ (Andre, 10. Dezember 2026)
      // Einigeln (Ameisenigel-Bonus): solange noch Male übrig sind, wird das Aufschrecken zurückgenommen (das Tier reagiert
      // trotzdem, kostet Zeit), statt des „!“ kommt die Stachelkugel (curlT)
      if (!NEU && a.spooked && !a.spookShown && a.state === 'wild' && this.curlLeft > 0) {   // neu: erst beim Fang (catchEnergy)
        this.curlLeft--; a.spooked = false; a.curlT = ALERT_T; a.markT = 0;
        sfx('pop_2', { group: 'pop', detune: -900 });
        if (tellOnce('curlFirst')) radio(t('curlFirst'));
      }
      if (a.spooked && !a.spookShown && a.state === 'wild') { a.spookShown = true; a.markT = ALERT_T; }
      if (a.curlT > 0) a.curlT -= dt;
      if (a.markT > 0) a.markT -= dt;
      if (a.scaredT > 0) a.scaredT -= dt * calmK();
      this.animalSound(a, dt);
      if (a.peckT > 0) a.peckT -= dt;
      if (a.lureT > 0) a.lureT -= dt;
      if (a.joyT !== undefined && a.joyT < 2) a.joyT += dt;    // Freude, Noten und Klangband laufen nach dem Fang weiter
      if (a.callT !== undefined) { a.callT += dt; if (a.callT * FPS >= 24) { a.callT = undefined; a.fogNote = false; a.yawn = false; } }
      if (a.state !== 'wild') continue;
      if (a.fam) continue;   // Vertrauter: src/thylacine.js (unten)
      if (a.lab) continue;   // Labor: src/lab.js (unten)
      if (a.sp !== 'lemur' && a.sp !== 'flyingfox' && a.sp !== 'parrot' && a.sp !== 'skink' && a.sp !== 'auk' && a.sp !== 'duck' && a.sp !== 'pika' && a.sp !== 'teratorn' && a.sp !== 'kangaroo' && a.sp !== 'quinkana' && a.sp !== 'megalania' && a.sp !== 'meiolania' && a.sp !== 'thylacine' && a.sp !== 'echidna' && a.sp !== 'parakeet' && a.sp !== 'thunderbird') this.unstick(a, dt);
      if (a.sp === 'tortoise') this.updateTortoise(a, dt);
      else if (a.sp === 'skink') this.updateSkink(a, dt);
      else if (a.sp === 'flyingfox') this.updateBat(a, dt);
      else if (a.sp === 'rail') this.updateRail(a, dt);
      else if (a.sp === 'lemur') this.updateLemur(a, dt);
      else if (a.sp === 'hippo') this.updateHippo(a, dt);
      else if (a.sp === 'parrot') this.updateParrot(a, dt);
      else if (a.sp === 'mammoth' || a.sp === 'rhino' || a.sp === 'auk' || a.sp === 'deer' || a.sp === 'smilodon' || a.sp === 'duck' || a.sp === 'pika' || a.sp === 'teratorn' || a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thylacine' || a.sp === 'echidna' || a.sp === 'parakeet' || a.sp === 'thunderbird') continue;   // Herde, Nashörner, Alke, Hirsche, Katzen eigens (unten)
      else this.updateDodo(a, dt);
    }
    this.herds.update(dt);
    this.rhinos.update(dt);
    this.auks.update(dt);
    this.deers.update(dt);
    this.cats.update(dt);
    this.ducks.update(dt);
    this.pikas.update(dt);
    this.roos.update(dt);
    this.crocs.update(dt);
    this.monitors.update(dt);
    this.horns.update(dt);
    this.thylacines.update(dt);
    this.echidnas.update(dt);
    this.parakeets.update(dt);
    this.thunderbirds.update(dt);
    this.lab.update(dt);
    if (this.familiar) this.familiar.update(dt);
    this.dingos.update(dt);
    this.cockatoos.update(dt);
    if (this.young) this.young.update(dt);
    this.teratorns.update(dt);
    this.cargo.update(dt);
    this.updateMonkeys(dt);
    this.updateFlocks(dt);
    this.updateLure(dt);
    this.lineNoise.update(dt);
  }

  // ---------- Krach ----------
  // Knirschen: sichtbarer Krach an den Füßen (Steinchen, Striche, Ring bis zur Hörweite), Tiere in Hörweite schrecken auf
  makeNoise(x, y, why = 'ground', r = NOISE_R) {
    if (this.weather.rain || this.weather.snow) r *= RAIN_NOISE;   // Regen übertönt den Krach, Schneefall dämpft ihn
    this.noises = [{ x, y, t: 0 }];   // immer nur die Kritzel des letzten Schritts
    if (this.cockatoos) this.cockatoos.noise(x, y, why);   // Krach nah an ihrem Baum: die Kakadus schlagen Alarm
    let scared = false;
    for (const a of this.animals) {
      if (a.state !== 'wild' || dist(a, { x, y }) > r) continue;
      const was = a.mode;
      if (this.scare(a, x, y, why)) {
        scared = true;
        if (!(a.sp === 'lemur' && was === 'up')) a.spooked = true;   // Lemur herunterholen ist seine Hürde, kein Erschrecken
      }
    }
    const noisy = this.groundKind === 2 ? 'noisyLeaves' : this.groundKind === 3 ? 'noisyCrust' : 'noisyGround';
    if (scared && why === 'ground' && !this.told[noisy] && this.phase === 'play') {
      this.told[noisy] = true;
      this.time.delayedCall(600, () => radio(t(noisy)));
    }
    if (scared && why === 'run' && this.phase === 'play' && tellOnce('runLoud')) this.time.delayedCall(600, () => radio(t('runLoud')));
  }
  // so weit sehen die Tiere Ivy (Faktor auf die Fluchtradien): Nebel und Nacht verkürzen
  seeK() { return this.fog ? FOG_SEE : this.isNight ? NIGHT_SEE : 1; }
  // Tier aufschrecken (Krach); true, wenn es reagiert hat
  scare(a, x, y, why = 'ground') {
    if (a.fam && this.familiar) return this.familiar.scare(a, x, y, why);
    if (a.lab) return this.lab.scare(a, x, y, why);
    if (a.sp === 'hippo') return false;
    if (a.sp === 'mammoth') return this.herds.scare(a, x, y, why);
    if (a.sp === 'rhino') return this.rhinos.scare(a, x, y, why);
    if (a.sp === 'auk') return this.auks.scare(a, x, y, why);
    if (a.sp === 'deer') return this.deers.scare(a, x, y, why);
    if (a.sp === 'duck') return this.ducks.scare(a, x, y, why);
    if (a.sp === 'pika') return this.pikas.scare(a, x, y, why);
    if (a.sp === 'kangaroo') return this.roos.scare(a, x, y, why);
    if (a.sp === 'quinkana') return this.crocs.scare(a, x, y, why);
    if (a.sp === 'megalania') return this.monitors.scare(a, x, y, why);
    if (a.sp === 'meiolania') return this.horns.scare(a, x, y, why);
    if (a.sp === 'thylacine') return this.thylacines.scare(a, x, y, why);
    if (a.sp === 'echidna') return this.echidnas.scare(a, x, y, why);
    if (a.sp === 'parakeet') return this.parakeets.scare(a, x, y, why);
    if (a.sp === 'thunderbird') return this.thunderbirds.scare(a, x, y, why);
    if (a.sp === 'teratorn') return this.teratorns.scare(a, x, y, why);
    if (a.sp === 'smilodon') return this.cats.scare(a, x, y, why);
    if (a.sp === 'parrot') return why !== 'parrot' && this.parrotScare(a);
    if (a.sp === 'lemur') {
      if (a.mode === 'up') {
        if (a.shyT > 0) return false;
        if (a.asleep) { a.asleep = false; a.alertT = ALERT_T; return true; }   // Nacht: erst der zweite Krach holt ihn herunter
        if (this.lemurBlocked(a, this.lemurSeat(a, { x, y }))) { a.mode = 'refuse'; a.modeT = 0; a.alertT = ALERT_T; return true; }
        this.lemurDown(a, { x, y }); return true;
      }
      if (a.mode === 'seat' || a.mode === 'dance') { this.lemurBack(a); return true; }
      return false;
    }
    if (a.sp === 'flyingfox') return !this.rain && !this.isNight && (a.mode === 'sleep' || a.mode === 'wake') && this.batMove(a);   // nachts fliegt er ohnehin
    if (a.sp === 'rail') {
      // Ralle: nur das Trampeln und Platschen des Flusspferds scheucht sie (Ivy verscheucht sie durch Nähe)
      if (a.mode !== 'hide' || (why !== 'hippo' && why !== 'splash' && why !== 'parrot')) return false;
      const to = this.railEscape(a, { x, y });
      if (to) { this.railSprint(a, to); return true; }
      return false;
    }
    if (a.sp === 'skink') {
      if (a.mode === 'doze') { a.mode = 'alert'; a.modeT = 0; a.woken = true; return false; }   // nur geweckt (wachsam): kostet nur Zeit, erst Wegflitzen erschreckt
      if (a.mode === 'alert' && a.woken && a.modeT <= ISL_GRACE) return false;   // gerade erst geweckt: Schonzeit
      if (a.mode === 'alert' || a.mode === 'out' || a.mode === 'peek') { a.mode = 'flee'; a.modeT = 0; a.scaredT = SK_SCARED; a.alertT = ALERT_T; return true; }
      return false;
    }
    if (a.sp === 'tortoise') {
      if (a.mode === 'eat' || a.mode === 'graze') return false;
      // Krach: erst alarmbereit (kostet nur Zeit); noch mal Krach im Alarm (nach der Schonzeit) oder schon im Panzer: hinein
      if (a.mode !== 'hidden' && !(a.mode === 'alarm' && a.warnT > ISL_GRACE)) { if (a.mode !== 'alarm') this.tortoiseWarn(a); return false; }
      this.tortoiseHide(a); a.scaredT = T_SCARED;
      return true;
    }
    return false;
  }
  // Knirschen sichtbar: kleine Zickzack-Kritzel links und rechts der Füße, die nur leicht pulsieren
  drawNoise(dt) {
    if (!this.noiseG) this.noiseG = this.add.graphics();
    const g = this.noiseG;
    g.clear();
    g.setDepth(this.depthOf(this.girl) + 0.03);
    const T = 0.55;
    this.noises = (this.noises || []).filter((n) => (n.t += dt) < T);
    for (const n of this.noises) {
      const k = n.t / T, pulse = 1 + 0.12 * Math.sin(n.t * Math.PI * 2 / 0.25);
      g.lineStyle(3, 0xFFF7EA, k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85);
      for (const f of [0.03, 0.16, 0.29, 0.71, 0.84, 0.97]) {
        const ang = -Math.PI * f, r1 = 20 * pulse, r2 = r1 + 11 * pulse;
        const cx = Math.cos(ang), cy = Math.sin(ang) * 0.75, px = -cy, py = cx;
        g.beginPath();
        for (let j = 0; j <= 3; j++) {
          const r = r1 + (r2 - r1) * j / 3, z = j % 2 ? 2.6 : -2.6;
          const X = n.x + cx * r + px * z, Y = n.y - 2 + cy * r + py * z;
          if (j === 0) g.moveTo(X, Y); else g.lineTo(X, Y);
        }
        g.strokePath();
      }
    }
  }

  // ---------- Flughunde ----------
  // je Paar eine Palme (nicht die der Makaken, gern in deren Nähe, weit weg vom Aufzug und von anderen Tieren)
  setupBats() {
    // nachts ein Paar mehr (im Durchlauf steht es schon auf der Karte, src/expedition.js)
    const n = (this.cfg.bats || 0) + (this.isNight && !this.card && this.cfg.bats ? 1 : 0);
    if (!n) return;
    const mTrees = this.monkeys.flatMap((m) => m.trees);
    const palms = this.isl.props.filter((p) => p.kind === 'palm' && p.crown && !p.high)
      .map((p) => ({ x: p.x, y: p.y, crown: p.crown }))
      .filter((p) => !mTrees.some((q) => q.x === p.x && q.y === p.y) && this.walkable(p.x, p.y + 20, 4) && dist(p, LIFT) > 260
        && !this.animals.some((a) => dist(a.home, p) < 130));
    this.batPalms = palms.slice();                 // Ausweichpalmen, wenn ein Paar aufgeschreckt wird
    const monkeyD = (p) => Math.min(1e9, ...mTrees.map((q) => dist(q, p)));
    palms.sort((a, b) => Math.abs(monkeyD(a) - 260) - Math.abs(monkeyD(b) - 260));
    // mit Rallen auf der Karte: lieber eine Palme in Hörweite einer Ralle (ihr Sprint-Krach lässt das Paar umziehen)
    const rails = this.animals.filter((a) => a.sp === 'rail');
    if (rails.length) {
      const railD = (p) => Math.min(...rails.map((r) => dist(r.home, p)));
      palms.sort((a, b) => Math.abs(railD(a) - 170) - Math.abs(railD(b) - 170));
    }
    const chosen = [];
    for (const p of palms) if (chosen.length < n && chosen.every((q) => dist(q, p) > 450)) chosen.push(p);
    for (const tr of chosen) {
      const vid = this.rollVariant('flyingfox');   // ein Paar, eine Variante
      const pair = [[-12, 0], [12, 3]].map(([dx, dy], k) => {
        const gx = tr.x + tr.crown.x + 2 + dx, gy = tr.y + 4 + k;           // Bodenpunkt unter dem Hängeplatz
        const hy = tr.y + 2 + tr.crown.y + 8 + dy;                           // Füße an den Palmwedeln
        const a = { i: this.animals.length, sp: 'flyingfox', S: SPECIES.flyingfox, x: gx, y: gy, home: { x: gx, y: gy },
          state: 'wild', back: false, mirror: k === 1, hangMirror: k === 1, walkAcc: 0, trail: [{ x: gx, y: gy }],
          mode: 'sleep', t: 0, hideT: 0, calmT: 0, eatT: 0, fruit: null, seen: 1, lift: gy - hy, hangLift: gy - hy, palm: tr,
          extra: k === 1, img: this.sprite('flyingfox-sleep', 0, gx, gy).setScale(CS / this.RES) };
        a.bubbleAt = () => {
          const hang = a.mode === 'sleep' || a.mode === 'wake';
          return { x: a.x + (a.mirror ? 6 : -12) * CS, y: a.y - a.lift + (hang ? 36 : -14) * CS };
        };
        this.animals.push(this.withVariant(a, vid));
        return a;
      });
      pair[0].pair = pair[1]; pair[1].pair = pair[0];
    }
  }
  batFood(a) {
    return this.fruits.filter((f) => !f.fish && !f.bat && !f.eater && !this.beingEaten(f) && dist(f, a.palm) < (this.rain ? BAT_RAIN_SMELL : BAT_SMELL) * smellK())
      .sort((p, q) => dist(p, a.palm) - dist(q, a.palm))[0] || null;
  }
  batSpot(a, f) { const s = a.x < f.x ? -1 : 1; return { x: f.x + s * 14 * CS, y: f.y - 1, lift: 0 }; }
  batRelease(a) { if (a.fruit && a.fruit.bat === a) a.fruit.bat = null; a.fruit = null; }
  batFlyTo(a, to, then, T, arc) {
    const from = { x: a.x, y: a.y, lift: a.lift };
    const d = Math.hypot(to.x - from.x, to.y - from.y - (to.lift - from.lift));
    a.flight = { from, to, t: 0, T: T || Math.max(0.8, d / BAT_FLY), arc: arc ?? Math.min(50, 10 + d * 0.15), then };
    a.mode = 'fly'; a.t = 0;
  }
  batHome(a) { this.batFlyTo(a, { x: a.home.x, y: a.home.y, lift: a.hangLift }, 'hang'); }
  // Krach (Ralle, Zank, Geröll): ein schlafendes Paar schreckt auf und zieht gemeinsam in eine andere Palme
  // (nicht weit, damit man es wiederfindet; nicht in die eines anderen Paares)
  batMove(a, calm = false) {
    const pair = [a, a.pair].filter((b) => b && b.state === 'wild' && !b.leaves);
    // nur, wenn beide (die noch da sind) in der Palme hängen: frisst einer gerade, bleibt das Paar, wo es ist
    if (!pair.length || !this.batPalms || pair.some((b) => b.mode !== 'sleep' && b.mode !== 'wake')) return false;
    const taken = this.animals.filter((b) => b.sp === 'flyingfox' && b.palm).map((b) => b.palm);
    const free = this.batPalms.filter((p) => !taken.includes(p) && dist(p, a.palm) > BAT_MOVE[0]);
    if (!free.length) return false;
    const near = free.filter((p) => dist(p, a.palm) < BAT_MOVE[1]);
    const tr = (near.length ? near : free).sort((p, q) => dist(p, a.palm) - dist(q, a.palm))[0];
    for (const b of pair) {
      const k = b.hangMirror ? 1 : 0, [dx, dy] = [[-12, 0], [12, 3]][k];
      const gx = tr.x + tr.crown.x + 2 + dx, gy = tr.y + 4 + k, hy = tr.y + 2 + tr.crown.y + 8 + dy;
      this.batRelease(b);
      b.palm = tr; b.home = { x: gx, y: gy }; b.hangLift = gy - hy; b.envyT = 0;
      if (!calm) { b.alertT = ALERT_T; b.scaredT = 4; }
      this.batFlyTo(b, { x: gx, y: gy, lift: b.hangLift }, 'hang', undefined, 60);
    }
    if (!calm && !this.told.batsMoved && this.phase === 'play') { this.told.batsMoved = true; this.time.delayedCall(700, () => radio(t('batsMoved'))); }
    return true;
  }
  updateBat(a, dt) {
    const p = a.pair, busy = this.seq && this.seq.a === a;
    const pEats = p.state === 'wild' && !p.leaves && p.mode === 'eat';
    a.t += dt;
    if (a.mode === 'sleep') {
      if (this.phase !== 'play' || a.scaredT > 0 || a.leaves) return;
      if (!this.told.bats && dist(this.girl, a.palm) < 230) { this.told.bats = true; radio(t('batIntro')); }
      if (this.isNight) {
        // Nacht: wach; eine zweite Frucht an einer anderen Stelle holt sich auch der andere, sonst gibt es gleich Zank
        const own = p.mode !== 'sleep' && this.batFood(a);
        if (own) { a.mode = 'wake'; a.t = 0; a.role = 'first'; a.fruit = own; own.bat = a; a.bubbleT = 1.4; return; }
        // das Paar zieht immer wieder in eine andere Palme (hängt nur kurz)
        if (!a.extra && p.mode === 'sleep' && dist(this.girl, a.palm) > 200 && (a.hopT = (a.hopT ?? this.rnd(BAT_NIGHT_HOP)) - dt) <= 0) {
          a.hopT = this.rnd(BAT_NIGHT_HOP);
          if (this.batMove(a, true)) return;
        }
      }
      if (pEats) {
        // vom Schmatzen wach: Futterneid (nachts sofort)
        a.envyT = (a.envyT || 0) + dt;
        if (a.envyT > (this.isNight ? 0 : BAT_ENVY)) { a.mode = 'wake'; a.t = 0; a.role = 'envy'; a.alertT = ALERT_T; a.envyT = 0; }
        return;
      }
      a.envyT = 0;
      if (p.state === 'wild' && !p.leaves && p.mode !== 'sleep') return;      // der andere ist schon unterwegs
      const f = this.batFood(a);
      if (f) { a.mode = 'wake'; a.t = 0; a.role = 'first'; a.fruit = f; f.bat = a; a.bubbleT = 1.4; }
    } else if (a.mode === 'wake') {
      if (a.role === 'first' && (!a.fruit || !this.fruits.includes(a.fruit))) { this.batRelease(a); a.mode = 'sleep'; return; }
      if (a.role === 'envy' && !pEats) { a.mode = 'sleep'; return; }
      if (a.t > (this.isNight ? 0.15 : BAT_WAKE)) {
        if (a.role === 'first') this.batFlyTo(a, this.batSpot(a, a.fruit), 'eat');
        else {
          a.launch = this.time_;
          this.batFlyTo(a, { x: p.x + (p.mirror ? -20 : 20) * CS, y: p.y - 1, lift: 0 }, 'quarrel', BAT_ENVY_T, 70);
        }
      }
    } else if (a.mode === 'fly') {
      const F = a.flight;
      F.t += dt;
      if (!a.leaves && F.then === 'eat' && (!a.fruit || !this.fruits.includes(a.fruit) || a.fruit.bat !== a)) { this.batRelease(a); this.batHome(a); return; }
      if (!a.leaves && F.then === 'quarrel') {
        // frisch geworfene Frucht in der Nähe: lieber die eigene
        const fresh = this.fruits.filter((f) => f.born > a.launch && !f.bat && !this.beingEaten(f) && dist(f, a) < BAT_FRESH_R)
          .sort((q, r) => dist(q, a) - dist(r, a))[0];
        if (fresh) { a.fruit = fresh; fresh.bat = a; a.bubbleT = 1.2; this.batFlyTo(a, this.batSpot(a, fresh), 'eat'); return; }
      }
      const k = Math.min(1, F.t / F.T), e = k * k * (3 - 2 * k);
      const nx = F.from.x + (F.to.x - F.from.x) * e, ny = F.from.y + (F.to.y - F.from.y) * e;
      const lift = F.from.lift + (F.to.lift - F.from.lift) * e + F.arc * Math.sin(Math.PI * k);
      const dx = nx - a.x, dyS = (ny - lift) - (a.y - a.lift);
      if (Math.abs(dx) > 0.05) a.mirror = dx > 0;
      if (Math.abs(dx) + Math.abs(dyS) > 0.05) a.back = dyS < -Math.abs(dx) * 0.8;
      a.x = nx; a.y = ny; a.lift = lift;
      if (k >= 1) this.batArrive(a);
    } else if (a.mode === 'eat') {
      const f = a.fruit;
      if (!f || !this.fruits.includes(f)) { a.fruit = null; this.batHome(a); return; }
      if (!busy) a.eatT += dt;
      f.bites = Math.min(3, Math.floor(a.eatT / BAT_EAT * 3.4));
      if (a.eatT >= BAT_EAT) { this.removeFruit(f); a.fruit = null; a.scaredT = BAT_FULL; this.batHome(a); }   // satt: schläft eine Weile
    } else if (a.mode === 'quarrel') {
      if (a.t > (NEU && this.lab ? this.lab.quarrelT() : BAT_QUARREL)) { this.batRelease(a); a.scaredT = BAT_SCARED; this.batHome(a); }
    }
  }
  batArrive(a) {
    const F = a.flight, p = a.pair;
    a.back = false;
    if (F.then === 'eat') { a.mode = 'eat'; a.eatT = 0; a.lift = 0; a.t = 0; a.mirror = a.fruit.x > a.x; }
    else if (F.then === 'quarrel') {
      if (p.state === 'wild' && !p.leaves && p.mode === 'eat') {
        // Zank: Gekreische scheucht alles in der Nähe auf, beide fliegen zurück
        for (const b of [a, p]) { b.mode = 'quarrel'; b.t = 0; b.alertT = ALERT_T; b.lift = 0; }
        a.mirror = p.x > a.x; p.mirror = a.x > p.x;
        this.makeNoise((a.x + p.x) / 2, (a.y + p.y) / 2, 'bats');
        if (!this.told.batQuarrel && this.phase === 'play') { this.told.batQuarrel = true; this.time.delayedCall(900, () => radio(t('batQuarrel'))); }
      } else this.batHome(a);
    } else if (F.then === 'hang') { a.mode = 'sleep'; a.t = 0; a.mirror = a.hangMirror; a.lift = a.hangLift; }
    else if (F.then === 'gone') { a.state = 'gone'; a.mode = 'gone'; a.img.setVisible(false); }
  }
  // Schatten unter fliegenden Flughunden
  drawBatShade() {
    if (!this.batShade) this.batShade = this.add.graphics().setDepth(-7e4);
    const g = this.batShade;
    g.clear();
    for (const a of this.animals) {
      if ((a.sp !== 'flyingfox' && a.sp !== 'parrot' && a.sp !== 'parakeet') || a.state === 'gone' || !(a.mode === 'fly' || a.mode === 'round' || a.state === 'follow') || a.lift < 3) continue;
      const k = Math.max(0.3, 1 - a.lift / 260);
      g.fillStyle(0x000000, 0.16 * k).fillEllipse(a.x, a.y, 24 * CS * k, 8 * CS * k);
    }
  }

  // ---------- Makaken ----------
  // Je Schildkröte (falls die Karte Makaken hat) ein Makak mit zwei Palmen: einer nahen (bis 210 vom Schildkrötenplatz) und
  // einer fernen (370–600 entfernt: von dort sieht er das Futter bei der Schildkröte nicht, M_STEAL)
  setupMonkeys() {
    this.monkeys = [];
    if (!this.cfg.monkeys) return;
    const palms = this.isl.props.filter((p) => p.kind === 'palm' && p.crown)
      .map((p) => ({ x: p.x, y: p.y - (p.high ? this.E : 0), crown: p.crown }));
    const used = new Set();
    // ohne Palme bei einer Schildkröte (z. B. im Wald, Palmen nur an der Küste): ersatzweise bei den Dodos (fressen auch Futter)
    const eaters = (sp) => this.animals.filter((a) => a.sp === sp);
    const hosts = eaters('tortoise').filter((tt) => palms.some((p) => dist(p, tt.home) < 210));
    for (const tt of hosts.length ? hosts : eaters('dodo').slice(0, 1)) {
      const byD = (q) => palms.filter((p) => !used.has(p)).map((p) => ({ p, d: dist(p, q) })).sort((a, b) => a.d - b.d);
      const near = byD(tt.home).find((e) => e.d < 210 && this.walkable(e.p.x, e.p.y + 14, 4));
      if (!near) continue;
      const far = byD(near.p).find((e) => { const d = dist(e.p, tt.home); return d > 370 && d < 600 && this.walkable(e.p.x, e.p.y + 14, 4); });
      if (!far) continue;
      used.add(near.p); used.add(far.p);
      const m = { trees: [near.p, far.p], at: 0, mode: 'tree', t: 0, sit: 0, x: near.p.x, y: near.p.y + 14,
        h: 1, frame: 0, walkAcc: 0, mirror: Math.random() < 0.5, fruit: null, goal: null, bubbleT: 0,
        img: this.sprite('macaque-sit', 0, near.p.x, near.p.y).setScale(CS / this.RES) };
      m.sit = this.monkeySit(m);
      m.bubbleAt = () => ({ x: m.drawX + (m.mirror ? 6 : -6) * CS, y: m.drawY - 34 * CS });
      this.monkeys.push(m);
    }
  }
  monkeySit(m) { const r = m.at === 0 ? M_SIT_NEAR : M_SIT_FAR; return r[0] + Math.random() * (r[1] - r[0]); }
  // Futter, das ein Makak von seiner Palme aus sieht (nicht schon in Arbeit bei einem anderen Tier)
  monkeyFood(m) {
    const tr = m.trees[m.at];
    return this.fruits.filter((f) => !f.fish && !f.monkey && !this.beingEaten(f) && dist(f, tr) < (this.rain ? M_RAIN_STEAL : M_STEAL) * (this.fog ? FOG_SEE : 1))
      .sort((p, q) => dist(p, tr) - dist(q, tr))[0] || null;
  }
  updateMonkeys(dt) {
    for (const m of this.monkeys) {
      if (m.lemur) { this.updateSeatMonkey(m, dt); continue; }
      if (this.isNight) continue;       // nachts schlafen sie in ihrer Palme und klauen nichts
      m.t += dt;
      if (m.bubbleT > 0) m.bubbleT -= dt;
      const tr = m.trees[m.at], base = { x: tr.x, y: tr.y + 14 };
      // oben im Baum: sitzen, unruhig werden, oder Futter entdecken
      if ((m.mode === 'tree' || m.mode === 'restless') && this.phase === 'play') {
        const f = this.monkeyFood(m);
        if (f) { m.goal = f; f.monkey = m; m.mode = 'down'; m.t = 0; m.bubbleT = 1.4; m.mirror = f.x > tr.x; continue; }
      }
      if (m.mode === 'tree') {
        if (m.t > m.sit) { m.mode = 'restless'; m.t = 0; m.mirror = m.trees[1 - m.at].x > tr.x; }
      } else if (m.mode === 'restless') {
        if (m.t > M_RESTLESS) { m.mode = 'down'; m.t = 0; m.goal = 'move'; }
      } else if (m.mode === 'down' || m.mode === 'up') {
        // am Stamm: h 1 = oben in der Krone, 0 = unten
        const k = Math.min(1, m.t / M_CLIMB);
        m.h = m.mode === 'down' ? 1 - k : k;
        m.frame += dt * FPS * 1.4;
        if (k >= 1) {
          m.t = 0;
          if (m.mode === 'up') { m.mode = m.fruit ? 'eat' : 'tree'; m.sit = m.fruit ? M_EAT : this.monkeySit(m); }
          else { m.mode = 'run'; m.x = base.x; m.y = base.y; }
        }
      } else if (m.mode === 'run') {
        // Ziel: Frucht holen, mit ihr zurück zur Palme, oder zur anderen Palme ziehen
        let tgt;
        if (m.goal === 'move') tgt = { x: m.trees[1 - m.at].x, y: m.trees[1 - m.at].y + 14 };
        else if (m.goal && m.goal !== 'home') {
          const f = m.goal;
          if (!this.fruits.includes(f) || this.beingEaten(f)) { if (f.monkey === m) f.monkey = null; m.goal = 'home'; continue; }
          tgt = f;
        } else tgt = base;
        const d = dist(m, tgt), v = Math.min(d, M_RUN * dt);
        if (d > 0.5) {
          m.x += (tgt.x - m.x) / d * v; m.y += (tgt.y - m.y) / d * v;
          if (Math.abs(tgt.x - m.x) > 1) m.mirror = tgt.x > m.x;
          m.walkAcc += v / (this.art.figs.macaque.TRAVEL * CS / 12);
        } else if (m.goal === 'move') { m.at = 1 - m.at; m.goal = null; m.mode = 'up'; m.t = 0; }
        else if (m.goal === 'home' || !m.goal) { m.goal = null; m.mode = 'up'; m.t = 0; }
        else {
          // Frucht schnappen: sie ist weg (eine Schildkröte auf dem Weg dorthin gibt auf)
          const f = m.goal;
          if (f.eater) { f.eater.fruit = null; f.eater = null; }
          if (f.dodo) { f.dodo.fruit = null; f.dodo = null; }
          if (f.bat) { f.bat.fruit = null; f.bat = null; }
          this.removeFruit(f);
          m.fruit = true; m.goal = 'home';
          this.fruitStolen('monkey');
        }
      } else if (m.mode === 'eat') {
        m.frame += dt * FPS;
        if (m.t > m.sit) { m.fruit = null; m.mode = 'tree'; m.t = 0; m.sit = this.monkeySit(m) * 0.6; }
      } else m.frame += dt * FPS;
    }
  }
  // ---------- Platz-Makak (blockiert einen Lemur) ----------
  setupSeatMonkeys() {
    if (!this.cfg.monkeys || this.isNight) return;   // nachts schlafen alle Makaken in den Palmen
    const force = new URLSearchParams(location.search).has('seatmonkey');     // zum Testen: an jedem Lemur
    for (const l of this.animals) {
      if (l.sp !== 'lemur' || !l.seats || !l.seats.length || !(force || Math.random() < M_SEAT_CHANCE)) continue;
      const seat = l.seats[Math.floor(Math.random() * l.seats.length)];
      const away = this.seatMonkeyAway(seat, l.tree);
      if (!away) continue;
      const m = { lemur: l, seat, away, trees: [], mode: 'seat', t: 0, sit: this.rnd(M_SEAT_STAY), x: seat.x, y: seat.y,
        walkAcc: 0, frame: 0, mirror: l.tree.x > seat.x, fruit: null, goal: null, bubbleT: 0,
        img: this.sprite('macaque-sit', 0, seat.x, seat.y).setScale(CS / this.RES) };
      m.bubbleAt = () => ({ x: m.drawX + (m.mirror ? 6 : -6) * CS, y: m.drawY - 34 * CS });
      l.seatMonkey = m;
      this.monkeys.push(m);
    }
  }
  rnd(r) { return r[0] + Math.random() * (r[1] - r[0]); }
  // Platz weiter weg, zu dem der Makak ausweicht: begehbar, gerader Weg frei, weg vom Lemurbaum
  seatMonkeyAway(seat, tree) {
    let best = null;
    for (let n = 0; n < 60; n++) {
      const ang = Math.random() * Math.PI * 2, d = this.rnd(M_AWAY_D);
      const p = { x: Math.round(seat.x + Math.cos(ang) * d), y: Math.round(seat.y + Math.sin(ang) * d * 0.5) };
      if (!this.walkable(p.x, p.y, 6) || this.inLift(p, 1.3)) continue;
      let ok = true;
      const k = Math.ceil(dist(seat, p) / 16);
      for (let i = 1; i < k && ok; i++) ok = this.walkable(seat.x + (p.x - seat.x) * i / k, seat.y + (p.y - seat.y) * i / k, 2);
      if (!ok) continue;
      const sc = dist(p, tree);
      if (!best || sc > best.sc) best = { ...p, sc };
    }
    return best && { x: best.x, y: best.y };
  }
  // hält der Makak den Lemur gerade unten fern? (auf dem Platz, unruhig dort oder schon auf dem Rückweg in der Nähe)
  // Mit seat nur, wenn der Makak genau diesen Platz besetzt; der andere Platz bleibt frei.
  lemurBlocked(l, seat = null) {
    const m = l.seatMonkey;
    if (!m || (seat && seat !== m.seat)) return false;
    return m.mode === 'seat' || m.mode === 'restless' || (m.mode === 'run' && m.goal === 'seat' && dist(m, m.seat) < M_SEAT_NEAR);
  }
  lemurUp(l) { return l.state !== 'wild' || l.mode === 'up' || l.mode === 'refuse'; }
  lemurRefused(l) {
    if (this.told.lemurBlocked || this.phase !== 'play') return;
    this.told.lemurBlocked = true;
    radio(t('lemurBlocked'), null, () => this.lemurBlocked(l));
  }
  updateSeatMonkey(m, dt) {
    m.t += dt;
    if (m.bubbleT > 0) m.bubbleT -= dt;
    const playing = this.phase === 'play';
    // auf dem Platz: Futter in der Nähe lockt ihn sofort weg
    if ((m.mode === 'seat' || m.mode === 'restless') && playing) {
      const f = this.fruits.filter((q) => !q.fish && !q.monkey && !this.beingEaten(q) && dist(q, m.seat) < (this.rain ? M_RAIN_STEAL : M_STEAL) * (this.fog ? FOG_SEE : 1))
        .sort((p, q) => dist(p, m.seat) - dist(q, m.seat))[0];
      if (f) { m.goal = f; f.monkey = m; m.mode = 'run'; m.t = 0; m.bubbleT = 1.4; return; }
    }
    if (m.mode === 'seat') {
      m.frame += dt * FPS;
      if (m.t > m.sit) { m.mode = 'restless'; m.t = 0; m.mirror = m.away.x > m.x; }
    } else if (m.mode === 'restless') {
      if (m.t > M_RESTLESS) { m.mode = 'run'; m.t = 0; m.goal = 'away'; }
    } else if (m.mode === 'run') {
      let tgt;
      // ist der Lemur gerade unten, kehrt er um und wartet weiter (sonst säßen beide auf einem Platz)
      if (m.goal === 'seat' && !this.lemurUp(m.lemur)) { m.goal = 'away'; return; }
      if (m.goal === 'away') tgt = m.away;
      else if (m.goal === 'seat') tgt = m.seat;
      else {
        const f = m.goal;
        if (!this.fruits.includes(f) || this.beingEaten(f)) { if (f.monkey === m) f.monkey = null; m.goal = 'away'; return; }
        tgt = f;
      }
      const d = dist(m, tgt), v = Math.min(d, M_RUN * dt);
      if (d > 0.5) {
        m.x += (tgt.x - m.x) / d * v; m.y += (tgt.y - m.y) / d * v;
        if (Math.abs(tgt.x - m.x) > 1) m.mirror = tgt.x > m.x;
        m.walkAcc += v / (this.art.figs.macaque.TRAVEL * CS / 12);
      } else if (m.goal === 'away') {
        m.goal = null; m.t = 0;
        if (m.fruit) { m.mode = 'eat'; m.sit = M_EAT; } else { m.mode = 'wait'; m.sit = this.rnd(M_AWAY); }
      } else if (m.goal === 'seat') {
        m.goal = null; m.mode = 'seat'; m.t = 0; m.sit = this.rnd(M_SEAT_STAY); m.mirror = m.lemur.tree.x > m.x;
      } else {
        // Frucht schnappen und damit zu seinem anderen Platz
        const f = m.goal;
        if (f.eater) { f.eater.fruit = null; f.eater = null; }
        if (f.dodo) { f.dodo.fruit = null; f.dodo = null; }
        if (f.bat) { f.bat.fruit = null; f.bat = null; }
        this.removeFruit(f);
        m.fruit = true; m.goal = 'away';
      }
    } else if (m.mode === 'eat') {
      m.frame += dt * FPS;
      if (m.t > m.sit) { m.fruit = null; m.mode = 'wait'; m.t = 0; m.sit = this.rnd(M_AWAY); }
    } else if (m.mode === 'wait') {
      m.frame += dt * FPS;
      if (m.t > m.sit && this.lemurUp(m.lemur)) { m.mode = 'run'; m.t = 0; m.goal = 'seat'; }
    }
  }
  drawSeatMonkey(m) {
    const fr = Math.floor(this.time_ * FPS), onSeat = m.mode === 'seat' || m.mode === 'restless';
    let key, frame;
    if (m.mode === 'run') { key = m.fruit ? 'macaque-runFruit' : 'macaque-run'; frame = m.walkAcc; }
    else if (m.mode === 'restless') { key = 'macaque-restless'; frame = fr; }
    else if (m.mode === 'eat') { key = 'macaque-eat'; frame = fr; }
    else { key = 'macaque-sit'; frame = fr + 13 * this.monkeys.indexOf(m); }
    const x = m.x, y = m.y - (onSeat ? m.seat.h : 0);
    m.drawX = x; m.drawY = y;
    this.show(m.img, key, frame, m.mirror);
    this.at(m.img, x, y).setDepth(this.depthOf(m) + (onSeat ? 0.6 : 0));
  }

  // „!“ über Tieren in dem Moment, in dem sie aufgeschreckt werden (sanfter Fang verloren, markT); bei der Schildkröte im Panzer
  // und den Mammuts im Kreis ein Ring, der abläuft (ohne „!“, wenn sie dabei nicht aufgeschreckt wurden)
  // Aufmerksamkeits-Ring (auch für die Höhlenbärin, src/caveBear.js): left 1 … 0 läuft ab, Augen schauen zu Ivy
  drawAlertRing(x, y, left, ax) {
    if (!this.alertRing) this.alertRing = this.add.graphics().setDepth(9.2e4);
    const g = this.alertRing, r = 15 * CS, look = Math.sign(this.girl.x - ax) * 1.4 * CS;
    g.fillStyle(0x2C3A44, 0.45).fillCircle(x, y, r);
    g.lineStyle(3, 0x2C3A44, 0.35).strokeCircle(x, y, r);
    g.lineStyle(3, 0xFFF7EA, 0.95).beginPath();
    g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2, false);
    g.strokePath();
    for (const dx of [-4.4, 4.4]) {
      g.fillStyle(0xFFF7EA, 1).fillEllipse(x + dx * CS, y, 6.6 * CS, 9 * CS);
      g.fillStyle(0x2C3A44, 1).fillCircle(x + dx * CS + look, y + 1 * CS, 2 * CS);
    }
  }
  // Witterung: über seltenen (blau) und epischen (lila) wilden Tieren eine pulsierende Raute; Stufe III zeigt mit einem Pfeil
  // am Bildrand zu denen, die gerade nicht zu sehen sind
  // Beute (neues System): das seltenste wilde Tier, sonst ein zufälliges; einmal je Lichtung, sobald Ivy unterwegs ist
  pickPrey() {
    const L = this.animals.filter((a) => a.state === 'wild' && !a.bonus && !a.crew && !a.fam && !a.rooTest);
    const rank = (a) => { const v = a.variant && this.art.variants[a.sp][a.variant]; return v ? (v.tier === 'epic' ? 2 : 1) : 0; };
    const top = Math.max(0, ...L.map(rank)), M = L.filter((a) => rank(a) === top);
    this.prey = M[Math.floor(Math.random() * M.length)] || null;
    if (this.prey && tellOnce('preyFirst')) this.time.delayedCall(2500, () => radio(t('preyFirst'), null, () => !!this.prey && !this.preyOff));
  }
  // Fang gezählt: war es die Beute, und als erstes? Ein anderes zuerst: die Fährte ist weg (keine Strafe). Mehrere auf
  // einmal (Paar, Schwarm) gelten als gleichzeitig
  preyCaught(a) {
    if (!this.prey || a.fam) return false;
    if (a === this.prey) { const ok = this.preyMiss == null || this.time_ - this.preyMiss < 1; this.prey = null; this.preyOff = true; return ok; }
    if (this.preyMiss == null) this.preyMiss = this.time_;
    this.preyOff = true;
    return false;
  }
  // Marke über der Beute: Waran-Blase mit goldenem Ring (blau/lila, wenn sie selten/episch ist); außerhalb des Bilds am Rand mit Pfeil
  drawPrey(G, v, cam) {
    if (this.phase === 'play' && !this.preyOff && (!this.prey || this.prey.state === 'gone')) this.pickPrey();
    const a = this.prey, on = a && !this.preyOff && a.state === 'wild' && this.phase === 'play' && !(this.seq && this.seq.a === a);
    if (!on) { if (this.preyTag) this.preyTag.setVisible(false); return; }
    if (!this.preyTag) { this.preyTag = this.add.image(0, 0, 'icon-megalania').setDepth(9.16e4); }
    const vr = a.variant && this.art.variants[a.sp][a.variant], col = vr ? (vr.tier === 'epic' ? 0x8E5BB5 : 0x4F8FD6) : 0xE8A93A;
    const h = -((a.S && (a.S.ring || a.S.note)) || [0, -80])[1] * CS * (a.size || 1);
    let x = a.x, y = a.y - h - 30 - this.elev(a.x, a.y) - (a.lift || 0) + Math.sin(this.time_ * 3) * 2, r = 15 + Math.sin(this.time_ * 4);
    if (!v.contains(x, y)) {
      const m = 46 / cam.zoom, dx = x - v.centerX, dy = y - v.centerY, k = Math.min((v.width / 2 - m) / Math.abs(dx || 1e-6), (v.height / 2 - m) / Math.abs(dy || 1e-6));
      const an = Math.atan2(dy, dx); x = v.centerX + dx * k; y = v.centerY + dy * k; r = 15 / cam.zoom;
      const pt = (al, d) => ({ x: x + Math.cos(an + al) * d, y: y + Math.sin(an + al) * d });
      G.fillStyle(col, 1).fillPoints([pt(0, r * 1.75), pt(0.55, r * 1.12), pt(-0.55, r * 1.12)], true);
    }
    G.fillStyle(0xFFF7EA, 0.96).fillCircle(x, y, r);
    G.lineStyle(r * 0.18, col, 1).strokeCircle(x, y, r);
    this.preyTag.setVisible(true).setPosition(x, y).setScale(r * 1.55 / this.preyTag.width);
  }
  drawScent() {
    if (!this.scent) return;
    if (!this.scentG) this.scentG = this.add.graphics().setDepth(9.15e4);
    const G = this.scentG, cam = this.cameras.main, v = cam.worldView, COL = { rare: 0x4F8FD6, epic: 0x8E5BB5 };
    G.clear();
    const pulse = 0.75 + 0.25 * Math.sin(this.time_ * 4);
    for (const a of this.animals) {
      if (a.state !== 'wild' || !a.variant || (a === this.prey && !this.preyOff)) continue;   // die Beute hat ihre eigene Marke
      const tier = this.art.variants[a.sp][a.variant].tier;
      if (tier === 'epic' && this.scent < 2) continue;
      const col = COL[tier] || COL.rare, h = -((a.S && (a.S.ring || a.S.note)) || [0, -80])[1] * CS * (a.size || 1);
      const x = a.x, y = a.y - h - 14 - this.elev(a.x, a.y) - (a.lift || 0) + Math.sin(this.time_ * 3) * 3;
      const r = 7 * pulse;
      G.fillStyle(0xFFFFFF, 0.9).fillPoints([{ x, y: y - r - 2 }, { x: x + r + 2, y }, { x, y: y + r + 2 }, { x: x - r - 2, y }], true);
      G.fillStyle(col, 1).fillPoints([{ x, y: y - r }, { x: x + r, y }, { x, y: y + r }, { x: x - r, y }], true);
      if (this.scent < 3 || v.contains(x, y)) continue;
      // Pfeil am Rand, in Richtung des Tiers (vom Bildmittelpunkt aus)
      const m = 34 / cam.zoom, cx = v.centerX, cy = v.centerY, dx = x - cx, dy = y - cy;
      const k = Math.min((v.width / 2 - m) / Math.abs(dx || 1e-6), (v.height / 2 - m) / Math.abs(dy || 1e-6));
      const px = cx + dx * k, py = cy + dy * k, ang = Math.atan2(dy, dx), s = 14 / cam.zoom;
      const pt = (al, d) => ({ x: px + Math.cos(ang + al) * d, y: py + Math.sin(ang + al) * d });
      G.fillStyle(0xFFFFFF, 0.95).fillCircle(px, py, s * 1.15);
      G.fillStyle(col, 1).fillPoints([pt(0, s * 0.95), pt(2.4, s * 0.8), pt(-2.4, s * 0.8)], true);
    }
    if (exp.boni && exp.boni.prey) this.drawPrey(G, v, cam);
  }
  // Schwung-Anzeige unter dem Tank: Kette und Restzeit bis zum nächsten Fang
  updateChain() {
    if (!this.tank || !this.chainN) { if (this.chainEl) this.chainEl.style.display = 'none'; return; }
    const left = 1 - (this.time_ - this.chainAt) / chainT();
    if (left <= 0) { this.chainN = 0; if (this.chainEl) this.chainEl.style.display = 'none'; return; }
    if (!this.chainEl) {
      this.chainEl = document.createElement('div');
      this.chainEl.className = 'chain';
      this.chainEl.innerHTML = `<span><small>${t('chainName')}</small><b></b></span><i><em></em></i>`;
      if (this.tank.el.isConnected) this.tank.el.after(this.chainEl); else hudRight().append(this.chainEl);   // direkt unter dem Tank
      this.events.once('shutdown', () => { this.chainEl.remove(); this.chainEl = null; });
    }
    this.chainEl.style.display = '';
    this.chainEl.querySelector('b').textContent = `×${this.chainN}`;
    this.chainEl.querySelector('em').style.width = `${left * 100}%`;
  }
  // so nah kann Ivy ein Tier aufnehmen (Aufnahmeweite je Art, Regler der Lichtung, Scanner-Verstärker; Hirsch röhrend weiter)
  recR(a) { return a.S.near * CS * (a.lab ? this.lab.rec * (bonus('scan') ?? 1) : 1) * (a.lab && a.sp === 'deer' && a.mode === 'bellow' ? DEER_BELLOW_REC : 1); }
  // Bonus blitzt auf (Andre, 26. Dezember 2026): hat ein Bonus gerade den Unterschied gemacht, ploppt über Ivy kurz ein
  // rundes Symbol auf (das Crew-Tier bzw. das Kapsel-Symbol), je Bonus höchstens alle BPOP_CD Sekunden
  bonusPop(key) {
    if (this.phase !== 'play') return;
    this.popCd = this.popCd || {};
    if (this.time_ - (this.popCd[key] ?? -99) < BPOP_CD) return;
    this.popCd[key] = this.time_;
    const el = document.createElement('div');
    el.className = 'bpop';
    el.innerHTML = BPOP_ICON[key] ? `<img src="art/icon-${BPOP_ICON[key]}.svg" alt="">` : ICONS.bonusScan;
    document.getElementById('ui').append(el);
    if (!this.pops) { this.pops = []; this.events.once('shutdown', () => { for (const p of this.pops) p.el.remove(); this.pops = []; }); }
    this.pops.push({ el, t0: this.time_ });
    this.placePops();
  }
  placePops() {
    if (!this.pops || !this.pops.length) return;
    this.pops = this.pops.filter((p) => { if (this.time_ - p.t0 < BPOP_T) return true; p.el.remove(); return false; });
    const cam = this.cameras.main, wv = cam.worldView, g = this.girl, n = this.pops.length;
    this.pops.forEach((p, i) => {
      p.el.style.left = `${(g.x - wv.x) * cam.zoom + (i - (n - 1) / 2) * 44}px`;
      p.el.style.top = `${(g.y - 96 * CS - this.elev(g.x, g.y) - wv.y) * cam.zoom}px`;
    });
  }
  // nachts schläft der Schwarm: „z“ über dem Baum; steht Ivy still darunter, füllt sich ein Ring (Geduld), voll kommt einer
  // herunter (Andre, 26. Dezember 2026: dass man nur warten muss, merkte man nicht)
  drawParrotNap() {
    if (!this.napG) this.napG = this.add.graphics().setDepth(9.2e4);
    const G = this.napG, g = this.girl;
    G.clear();
    if (!this.isNight || this.phase !== 'play') return;
    for (const F of this.flocks || []) {
      const top = this.wildParrots(F).filter((a) => a.mode === 'perch');
      if (!top.length || dist(g, F.tree) > PAR_PATIENCE_R * 1.6) continue;
      const x = top.reduce((s, a) => s + a.x, 0) / top.length, y = Math.min(...top.map((a) => a.y - (a.lift || 0))) - 92 * CS - this.elev(F.tree.x, F.tree.y);
      const k = Math.min(1, (F.patience || 0) / (this.rain ? PAR_RAIN_PATIENCE : PAR_PATIENCE)), r = 13 * CS, near = dist(g, F.tree) < PAR_PATIENCE_R;
      G.fillStyle(0x2C3A44, 0.5).fillCircle(x, y, r);
      if (k > 0) { G.lineStyle(3, 0xFFF7EA, 0.95).beginPath(); G.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2, false); G.strokePath(); }
      else G.lineStyle(2, 0xFFF7EA, near ? 0.5 : 0.25).strokeCircle(x, y, r);
      const z = (zx, zy, s) => G.lineStyle(1.8 * CS, 0xFFF7EA, 0.9).beginPath().moveTo(zx - 3 * s, zy - 3 * s).lineTo(zx + 3 * s, zy - 3 * s).lineTo(zx - 3 * s, zy + 3 * s).lineTo(zx + 3 * s, zy + 3 * s).strokePath();
      const b = (this.time_ * 0.6) % 1;
      z(x - 2.5 * CS, y + 2.5 * CS - b * 2 * CS, CS); z(x + 3.5 * CS, y - 3.5 * CS - b * 2 * CS, CS * 0.7);
    }
  }
  // Hirsch röhrt und Ivy ist nah genug zum Aufnehmen (doppelte Weite): feine Schallwellen aus dem Maul, schräg nach oben vorn
  // (Andre, 26. Dezember 2026: zeigt das Aufnahmefenster)
  drawBellowWaves(G, a) {
    if (a.state !== 'wild' || a.mode !== 'bellow' || (this.seq && this.seq.a === a)) return;
    const R = a.S.near * CS * this.lab.rec * (bonus('scan') ?? 1) * DEER_BELLOW_REC;
    if (dist(this.girl, a) > R) return;
    const sx = a.mirror ? 1 : -1, hx = a.x + sx * 74 * CS, hy = a.y - 118 * CS - this.elev(a.x, a.y);   // Maul beim Röhren (Kopf gehoben)
    const th = a.mirror ? -0.55 : Math.PI + 0.55, ph = (this.time_ * 1.4) % 1;
    for (let k = 0; k < 3; k++) {
      const q = (ph + k / 3) % 1, r = (10 + q * 46) * CS;
      G.lineStyle(2.2 * CS, this.lab.ink, 0.55 * (1 - q)).beginPath();
      G.arc(hx, hy, r, th - 0.6, th + 0.6, false);
      G.strokePath();
    }
  }
  drawAlerts() {
    if (!this.alertRing) this.alertRing = this.add.graphics().setDepth(9.2e4);
    const g = this.alertRing;
    g.clear();
    for (const a of this.animals) {
      if (a.state !== 'wild') continue;
      const shell = a.sp === 'tortoise' && a.mode === 'hidden';
      const ring = (a.sp === 'echidna' && a.mode === 'hidden') || (a.sp === 'parakeet' && a.mode === 'alarm') || (a.sp === 'thunderbird' && a.mode === 'alarm') || (a.sp === 'mammoth' && a.mode === 'circle') || ((a.sp === 'tortoise' || a.sp === 'hippo') && a.mode === 'alarm') || (a.sp === 'parrot' && a.mode === 'guard') || (a.sp === 'deer' && a.mode === 'alarm') || (a.sp === 'kangaroo' && a.mode === 'warn') || (a.sp === 'quinkana' && a.mode === 'hiss') || (a.sp === 'megalania' && a.mode === 'hiss') || ((a.sp === 'thylacine' || a.fam) && a.mode === 'gape') || (a.sp === 'meiolania' && a.mode === 'alarm') || (a.sp === 'smilodon' && a.mode === 'hiss') || (a.sp === 'duck' && a.mode === 'alarm') || (a.sp === 'teratorn' && (a.mode === 'alarm' || a.mode === 'spread')) || (a.sp === 'pika' && a.alarmLeft > 0 && (a.mode === 'in' || a.mode === 'whistle' || a.mode === 'flee' || a.mode === 'enter'));   // Mammuts im Kreis, Hirsch im Alarm: Ring zeigt, wie lange noch
      if (a.lab) {
        // Labor (src/lab.js): Auge (wachsam) mit Verdachts-Bogen; erschreckt das rote „!“
        if (a.sp === 'mammoth' && a.mode === 'circle') {   // Kreis: Ring mit Augen über der Leitkuh, wie lange noch
          if (a === this.herds.leader(a.herdRef)) { const mx = a.x + (a.mirror ? 60 : -60) * CS, my = a.y - 192 * CS - this.elev(a.x, a.y); if (a.markT > 0) this.fx('fx-alert', 0, mx, my, false, 1, 9.1e4); else this.drawAlertRing(mx, my, Math.max(0, a.alertLeft || 0), a.x); }
          continue;
        }
        const x = a.x + (a.sp === 'mammoth' ? (a.mirror ? 60 : -60) : a.sp === 'deer' ? (a.mirror ? 36 : -36) : a.sp === 'smilodon' ? (a.mirror ? 40 : -40) : a.sp === 'rhino' ? (a.mirror ? 40 : -40) : a.sp === 'auk' ? (a.mirror ? 10 : -10) : a.sp === 'teratorn' ? (a.mirror ? 20 : -20) : a.sp === 'echidna' ? (a.mirror ? 6 : -6) : a.sp === 'thunderbird' ? (a.mirror ? 26 : -26) : a.sp === 'meiolania' ? (a.mirror ? 40 : -40) : a.sp === 'megalania' ? (a.mirror ? 64 : -64) : a.sp === 'quinkana' ? (a.mirror ? 50 : -50) : a.sp === 'kangaroo' ? (a.mirror ? 14 : -14) : a.sp === 'pika' ? (a.mirror ? 8 : -8) : a.sp === 'duck' ? (a.mirror ? 10 : -10) : a.mirror ? 8 : -8) * CS, y = a.y + (a.sp === 'echidna' ? -56 : a.sp === 'thunderbird' ? (a.mode === 'freeze' || a.mode === 'stare' ? -168 : -150) : a.sp === 'meiolania' ? -68 : a.sp === 'megalania' ? (a.mode === 'freeze' || a.mode === 'flee' || a.mode === 'back' ? -90 : -64) : a.sp === 'quinkana' ? (a.mode === 'lurk' ? -46 : -76) : a.sp === 'kangaroo' ? (a.mode === 'stare' || a.mode === 'freeze' ? -168 : -150) : a.sp === 'duck' ? -46 - (a.lift || 0) : a.sp === 'mammoth' ? -192 : a.sp === 'deer' ? -214 : a.sp === 'smilodon' ? -122 : a.sp === 'rhino' ? -150 : a.sp === 'auk' ? -50 : a.sp === 'teratorn' ? -84 : a.sp === 'pika' ? -56 - (a.lift || 0) : a.sp === 'tortoise' ? -74 : a.sp === 'rail' ? -60 : a.sp === 'lemur' ? -92 : a.sp === 'hippo' ? -82 : a.sp === 'flyingfox' ? (a.mode === 'sleep' || a.mode === 'wake' ? -12 : -44) : a.sp === 'parrot' ? -66 : -66) * CS - this.elev(a.x, a.y) - (a.sp === 'lemur' || a.sp === 'flyingfox' || a.sp === 'parrot' ? a.lift || 0 : 0);
        if (a.markT > 0) {
          const pop = Math.min(1, (ALERT_T - a.markT) / 0.12);
          if (a.plopSpook) { this.lab.drawPlopSpook(g, x, y, pop); this.fx('fx-alert', 0, x + 12 * CS, y - 10 * CS - 3 * (1 - pop), false, pop, 9.25e4); }   // Frucht zu nah geworfen
          else this.fx('fx-alert', 0, x, y - 3 * (1 - pop), false, pop, 9.1e4);
        } else if (a.sp === 'echidna' && a.mode === 'hidden') this.drawAlertRing(x, y, Math.max(0, a.alarmLeft || 0), a.x);   // eingegraben: wie lange noch
        else this.lab.drawIcon(g, a, x, y);
        if (a.sp === 'deer') this.drawBellowWaves(g, a);
        this.lab.drawLeft(g, a, x, y);   // Restzeit-Balken (Andre, 26. Dezember 2026: Standard statt Kapsel-Bonus)
        continue;
      }
      if (!(a.markT > 0) && !(a.curlT > 0) && !shell && !ring) continue;
      const hanging = a.sp === 'flyingfox' && (a.mode === 'sleep' || a.mode === 'wake');
      const [nx, ny] = a.sp === 'echidna' ? [0, -52] : a.sp === 'parakeet' ? [-9, -44] : a.sp === 'thunderbird' ? [-30, -176] : a.sp === 'mammoth' ? [-60, -192] : a.sp === 'deer' ? [-36, -214] : a.sp === 'kangaroo' ? [-14, -168] : a.sp === 'quinkana' ? [-50, -70] : a.sp === 'megalania' ? [-64, -84] : a.sp === 'thylacine' ? [-44, -84] : a.sp === 'meiolania' ? [-40, -62] : a.sp === 'duck' ? [-10, -46] : a.sp === 'pika' ? [-8, -52] : a.sp === 'teratorn' ? [-20, -78] : a.sp === 'smilodon' ? [-40, -122] : a.sp === 'rhino' ? [-40, -150] : a.sp === 'hippo' ? [-12, -82] : a.sp === 'lemur' ? [-5, -88] : a.sp === 'tortoise' ? [-4, -58] : a.sp === 'parrot' && (a.mode === 'guard' || a.mode === 'perch') ? [-6, -66] : a.sp === 'flyingfox' ? (hanging ? [0, -12] : a.mode === 'fly' ? [-4, -34] : [-6, -44]) : [-8, -34];
      const x = a.x + (a.mirror ? -nx : nx) * CS, y = a.y + ny * CS - this.elev(a.x, a.y) - (a.lift || 0);
      const pop = a.markT > 0 ? Math.min(1, (ALERT_T - a.markT) / 0.12) : 1;
      if (a.markT > 0) this.fx('fx-alert', 0, x, y - 3 * (1 - pop), false, pop, 9.1e4);
      else if (a.curlT > 0) { const q = Math.min(1, (ALERT_T - a.curlT) / 0.12); this.fx('fx-curl', 0, x, y - 3 * (1 - q), false, q, 9.1e4); }
      if (shell || ring) {
        // wie lange noch? Schreckzeit nach Krach, sonst die Ruhe, die sie mit Abstand zu dir braucht
        const left = ring ? (a.sp === 'echidna' || a.sp === 'parakeet' || a.sp === 'thunderbird' || a.sp === 'tortoise' || a.sp === 'hippo' || a.sp === 'parrot' || a.sp === 'deer' || a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'thylacine' || a.fam || a.sp === 'meiolania' || a.sp === 'smilodon' || a.sp === 'duck' || a.sp === 'pika' || a.sp === 'teratorn' ? Math.max(0, a.alarmLeft) : a.alertLeft || 0) : a.scaredT > 0 ? a.scaredT / T_SCARED : 1 - Math.min(1, (a.calmT || 0) / (a.calmNeed || CALM));
        // Aufmerksamkeits-Ring für alle Tiere gleich (Andre, 11. Dezember 2026): zwei Augen im Ring, die zu Ivy schauen,
        // der helle Bogen läuft ab
        this.drawAlertRing(x, y, left, a.x);
      }
    }
  }
  drawMonkeys() {
    for (const m of this.monkeys) {
      if (m.lemur) { this.drawSeatMonkey(m); continue; }
      const tr = m.trees[m.at], fr = Math.floor(this.time_ * FPS);
      let key, frame, x, y, depth;
      if (m.mode === 'run') {
        key = m.fruit ? 'macaque-runFruit' : 'macaque-run'; frame = m.walkAcc;
        x = m.x; y = m.y; depth = this.depthOf(m);
      } else {
        // in der Krone oder am Stamm (der Stamm biegt sich zur Krone hin)
        const k = m.h;
        x = tr.x + tr.crown.x * Math.pow(k, 1.6) + 2; y = tr.y + 2 + (tr.crown.y + 6) * k;
        depth = tr.y + 0.5;
        if (m.mode === 'down' || m.mode === 'up') { key = m.fruit ? 'macaque-climbFruit' : 'macaque-climb'; frame = m.frame; }
        else if (m.mode === 'restless') { key = 'macaque-restless'; frame = fr; }
        else if (m.mode === 'eat') { key = 'macaque-eat'; frame = fr; }
        else { key = 'macaque-sit'; frame = this.isNight ? 0 : fr + 13 * this.monkeys.indexOf(m); }
      }
      m.drawX = x; m.drawY = y;
      this.show(m.img, key, frame, m.mirror);
      this.at(m.img, x, y).setDepth(depth);
    }
  }

  // wird die Frucht gerade gefressen (dann lässt jeder andere sie liegen)?
  beingEaten(f) { return (f.eater && f.eater.mode === 'eat') || (f.dodo && f.dodo.mode === 'eat') || (f.bat && (f.bat.mode === 'eat' || f.bat.mode === 'quarrel')); }
  // Futter wurde von einem Störenfried gefressen: beim ersten Mal je Art ein Satz von Prof. Noah
  fruitStolen(kind) {
    if (this.told['stolen_' + kind] || this.phase !== 'play') return;
    this.told['stolen_' + kind] = true;
    this.time.delayedCall(700, () => radio(t(kind === 'dodo' ? 'dodoAte' : kind === 'dingo' ? 'dingoAte' : 'monkeyStole')));
  }

  // Dodo: wandert um seinen Platz; riecht er Futter, läuft er hin (Futterblase) und pickt es auf
  dodoFood(d) {
    const de = this.elev(d.x, d.y);
    return this.fruits.filter((f) => !f.fish && !f.dodo && !this.beingEaten(f) && dist(f, d) < DODO_SMELL && Math.abs(this.elev(f.x, f.y) - de) < 4)
      .sort((p, q) => dist(p, d) - dist(q, d))[0] || null;
  }
  updateDodoFood(d, dt) {
    const f = d.fruit;
    const drop = () => { if (f && f.dodo === d) f.dodo = null; d.fruit = null; d.mode = 'rest'; d.stuckT = 0; };
    if (!f || !this.fruits.includes(f) || (f.eater && f.eater.mode === 'eat')) { drop(); return; }
    if (d.mode === 'goto') {
      if (!d.spot) d.spot = { x: f.x + (d.x < f.x ? -1 : 1) * 24 * CS, y: f.y - 1 };
      const v = this.step(d, d.spot, DODO_WALK * dt);
      if (v > 0) { d.moving = true; this.walkFrames(d, v, dt); d.stuckT = 0; }
      else if ((d.stuckT = (d.stuckT || 0) + dt) > 1 && dist(d, d.spot) > 0.5) drop();
      if (dist(d, d.spot) < 0.5) { d.mode = 'eat'; d.eatT = 0; d.back = false; d.mirror = f.x > d.x; d.moving = false; }
    } else {
      d.eatT += dt;
      f.bites = Math.min(3, Math.floor(d.eatT / DODO_EAT * 3.4));
      if (d.eatT >= DODO_EAT) {
        if (f.eater) { f.eater.fruit = null; f.eater = null; }
        if (f.bat) { f.bat.fruit = null; f.bat = null; }
        this.removeFruit(f);
        drop();
        this.fruitStolen('dodo');
      }
    }
  }

  // Tierrufe (Ton): beim Erschrecken (alertT springt hoch) und ab und zu aus der Wildnis, leiser je weiter weg;
  // der Dodo ruft mit eigener Animation (dodoCall), Schildkröte und Skink (Zischen) nur beim Erschrecken, Fangen und Aufnehmen,
  // der Teratorn krächzt nur am Boden (am Futter), in der Luft ist er still
  animalSound(a, dt) {
    const snd = ANIMAL_SOUND[a.sp];
    if (!snd || a.sp === 'mammoth') return;   // Mammuts: die Herde trompetet selbst (src/herd.js), nie mehrere zugleich
    if (a.alertT > (a.alertPrev ?? 0) + 0.5 && this.phase === 'play') callAt(this, snd, a, { vol: 1.1, detune: CALL_DETUNE[a.sp] || 0 });
    a.alertPrev = a.alertT;
    if (a.sp === 'dodo' || a.sp === 'tortoise' || a.sp === 'skink' || (a.sp === 'teratorn' && a.mode !== 'eat' && a.mode !== 'rest') || a.state !== 'wild' || this.phase !== 'play' || this.asleep(a)) return;
    if ((a.sndT = (a.sndT ?? 4 + Math.random() * 16) - dt) <= 0) { callAt(this, snd, a, { vol: 0.6, range: a.sp === 'flyingfox' || a.sp === 'rail' ? 700 : 520, detune: CALL_DETUNE[a.sp] || 0 }); a.sndT = 12 + Math.random() * 16; }
  }

  // schläft das Tier gerade? (nur nachts: Dodo, Schildkröte, Lemur oben, Papageien im Baum)
  asleep(a) {
    if (!this.isNight || a.state !== 'wild') return false;
    if (a.sp === 'parrot') return a.mode === 'perch';
    return !!a.asleep;
  }
  // Dodo-Ruf (Ton): ab und zu von selbst (alle 7–15 s, mit der Ruf-Animation callT), dazu beim Entdecken von Futter
  // und beim Staunen (nur der Ton). Eigene Zähler sndT/sndLast, callT gehört der Animation.
  dodoCall(d, dt, busy) {
    const call = (vol) => { callAt(this, 'dodo', d, { vol }); d.sndLast = this.time_; d.sndT = 7 + Math.random() * 8; };
    if (dt === undefined) { if (!(this.time_ - d.sndLast < 2.5)) call(1); return; }   // nicht gleich zweimal
    if (d.sndT === undefined) d.sndT = 2 + Math.random() * 10;
    if ((d.sndT -= dt) <= 0 && !busy && d.callT === undefined) { call(0.8); d.callT = 0; }
  }

  updateDodo(d, dt) {
    const g = this.girl;
    const busy = this.seq && this.seq.a === d;
    d.moving = false;
    // Nacht: schläft in Grüppchen unter Palmen und Bäumen; läuft Ivy heran, wacht er gähnend auf (1 s), dann wie immer
    if (this.isNight && d.asleep === undefined) {
      d.asleep = true;
      const sp = this.dodoShelter(d);
      if (sp) { d.x = sp.x; d.y = sp.y; d.home = { x: sp.x, y: sp.y }; d.shelter = d.home; d.trail = [{ x: sp.x, y: sp.y }]; }   // shelter: die anderen legen sich dazu
    }
    if (d.asleep) {
      if (this.phase === 'play' && dist(g, d) < DODO_WAKE) { d.asleep = false; d.callT = 0; d.yawn = true; d.nextWander = 1.5; this.faceTo(d, g, true); }
      return;
    }
    if (this.phase === 'play' && !d.yawn) this.dodoCall(d, dt, busy);
    if (!busy && (d.mode === 'goto' || d.mode === 'eat')) { this.updateDodoFood(d, dt); return; }
    if (!busy && this.phase === 'play') {
      const f = this.dodoFood(d);
      if (f) { d.mode = 'goto'; d.fruit = f; f.dodo = d; d.spot = null; d.wander = null; d.bubbleT = 1.6; d.bubbleKey = null; this.dodoCall(d); return; }
    }
    // neugierig: watschelt einer rennenden Ralle hinterher, bleibt vor dem Gras stehen und wundert sich
    if (!busy && (d.mode === 'curious' || d.mode === 'wonder')) { this.updateDodoCurious(d, dt); return; }
    if (!busy && d.mode === 'goose') { this.updateDodoGoose(d, dt); return; }
    // Regen: stellt sich mit anderen unter eine Palme (oder einen großen Baum), Grüppchen sind leicht zu finden
    if (this.rain && d.shelter === undefined) d.shelter = this.dodoShelter(d);
    const home = (this.rain && d.shelter) || d.home;
    // Wandern um den eigenen Platz, solange er nicht gerade aufgenommen/gerufen wird
    if (!busy && !d.wander) {
      d.nextWander -= dt;
      if (d.nextWander <= 0) {
        d.nextWander = 3 + Math.random() * 4;
        // auf dem Weg zum Unterstand gleich ganz hin, dort nur kleine Schritte
        if (home !== d.home && dist(d, home) > 40) {
          // von woanders (nach Gänsemarsch oder Neugier): nur auf freier gerader Linie, sonst einen neuen Unterstand suchen
          if (this.dodoLineClear(d, home)) d.wander = { x: home.x, y: home.y }; else d.shelter = this.dodoShelter(d);
          d.nextWander = 0.5;
        }
        else for (let n = 0; n < 8; n++) {
          const an = Math.random() * Math.PI * 2, r = home !== d.home ? 6 + Math.random() * 14 : this.fog ? 20 + Math.random() * 60 : 12 + Math.random() * 36;
          const p = { x: home.x + Math.cos(an) * r, y: home.y + Math.sin(an) * r * 0.6 };
          if (this.walkable(p.x, p.y, 4) && !this.badSpot(p.x, p.y) && dist(p, g) > 50) { d.wander = p; break; }
        }
      }
    }
    if (this.fog && !busy && d.callT === undefined && (d.fogCallT = (d.fogCallT ?? Math.random() * 6) - dt) <= 0) {
      d.fogCallT = DODO_FOG_CALL[0] + Math.random() * (DODO_FOG_CALL[1] - DODO_FOG_CALL[0]);
      d.callT = 0; d.fogNote = true;
      this.dodoCall(d);
    }
    if (busy) d.wander = null;
    if (d.wander) {
      const v = this.step(d, d.wander, 32 * dt);
      if (v > 0) { d.moving = true; this.walkFrames(d, v, dt); } else d.wander = null;
    } else if (busy || dist(g, d) < 150) this.faceTo(d, g, busy);    // neugierig: schaut zu ihr
  }

  // Unterstand im Regen: Platz neben dem Stamm einer Palme oder eines großen Baums, auf gleicher Höhe und auf gerader Linie
  // erreichbar. Lieber dort, wo schon andere Dodos stehen (Grüppchen). null = keiner in der Nähe, dann bleibt er, wo er ist.
  dodoLineClear(d, p) {
    const de = this.elev(d.x, d.y), n = Math.ceil(dist(d, p) / 14);
    for (let i = 1; i <= n; i++) {
      const x = d.x + (p.x - d.x) * i / n, y = d.y + (p.y - d.y) * i / n;
      if (!this.walkable(x, y, 4) || Math.abs(this.elev(x, y) - de) > 4) return false;
    }
    return true;
  }
  dodoShelter(d) {
    const de = this.elev(d.x, d.y);
    const roofs = [...this.palms.map((p) => ({ x: p.x, y: p.y })), ...this.trees.map((t) => t.base)];
    const clear = (p) => this.dodoLineClear(d, p);
    let best = null;
    for (const r of roofs) {
      const dd = dist(d, r);
      if (dd > DODO_RAIN_SHELTER || Math.abs(this.elev(r.x, r.y) - de) > 4) continue;
      const mates = this.animals.filter((o) => o !== d && o.sp === 'dodo' && o.shelter && dist(o.shelter, r) < 50).length;
      const sc = dd - 160 * mates;
      if (best && sc >= best.sc) continue;
      for (let k = 0; k < 8; k++) {
        const an = k / 8 * Math.PI * 2 + Math.random() * 0.4, rr = 24 + Math.random() * 10;
        const p = { x: r.x + Math.cos(an) * rr, y: r.y + 6 + Math.sin(an) * rr * 0.5 };
        if (this.walkable(p.x, p.y, 6) && !this.tallAt(p.x, p.y) && clear(p)) { best = { x: p.x, y: p.y, sc }; break; }
      }
    }
    return best;
  }

  // Rennt eine Ralle los, werden Dodos in Sichtweite neugierig: Ziel ist ein Platz kurz vor ihrem Landepunkt
  dodosCurious(rail, to) {
    if (this.isNight) return;           // nachts läuft kein Dodo der Ralle hinterher
    const spots = [];
    for (const d of this.animals) {
      if (d.sp !== 'dodo' || d.state !== 'wild' || (this.seq && this.seq.a === d)) continue;
      if (d.mode === 'goto' || d.mode === 'eat' || dist(d, rail) > DODO_SEE) continue;
      // vor dem Gras stehen bleiben: auf der Linie vom Dodo zum Landepunkt, etwas davor, seitlich versetzt und mit
      // Abstand zu den anderen Neugierigen (sonst stehen sie übereinander)
      const l = dist(d, to) || 1;
      let p = null;
      for (let n = 0; n < 12 && !p; n++) {
        const back = Math.min(l * 0.8, DODO_STOP + Math.random() * 24), side = (Math.random() - 0.5) * 90;
        const q = { x: to.x + (d.x - to.x) / l * back - (d.y - to.y) / l * side, y: to.y + (d.y - to.y) / l * back + (d.x - to.x) / l * side * 0.5 };
        if (spots.every((s) => Math.hypot(s.x - q.x, (s.y - q.y) * 2) > 46) || n === 11) p = q;
      }
      spots.push(p);
      d.mode = 'curious'; d.curTo = p; d.curRail = rail; d.wander = null; d.modeT = 0;
      d.curDelay = 0.2 + Math.random() * 0.5;                 // nicht alle gleichzeitig
    }
  }
  updateDodoCurious(d, dt) {
    d.modeT = (d.modeT || 0) + dt;
    if (d.mode === 'curious') {
      if (d.modeT < d.curDelay) { this.faceTo(d, d.curRail); return; }
      const v = this.step(d, d.curTo, DODO_CURIOUS * dt);
      if (v > 0) { d.moving = true; this.walkFrames(d, v, dt); }
      // angekommen (oder kommt nicht weiter, z. B. Stufe): staunen
      if (v === 0 || dist(d, d.curTo) < 1 || d.modeT > 8) {
        d.mode = 'wonder'; d.modeT = 0; d.bubbleT = 2.2; d.bubbleKey = 'fx-bubbleWonder';
        this.dodoCall(d);
      }
    } else {
      this.faceTo(d, d.curRail);
      if (d.modeT > DODO_WONDER) {
        // bleibt hier: neuer Platz, um den er wandert
        d.mode = 'rest'; d.home = { x: d.x, y: d.y }; d.nextWander = 2 + Math.random() * 3; d.bubbleKey = null;
      }
    }
  }

  // ---------- Wetter ----------
  // „wechselhaft“: Sonne und Wolken wechseln. Bei Wolken wird das Bild kühler und gedämpfter, Wolkenschatten ziehen über
  // den Boden. Beim ersten Sonnenmoment mit Skinken auf der Karte meldet sich Prof. Noah.
  updateWeather(dt) {
    const w = this.weather;
    if (w.next !== undefined) {
      w.t += dt;
      if (w.t >= w.next) {
        w.sun = !w.sun; w.t = 0;
        if (w.sun) w.burst = 0;            // Sonne bricht durch: Lichtstrahlen und warmer Schimmer (drawSun)
        const r = w.sun ? SUNNY : CLOUDY;
        w.next = r[0] + Math.random() * (r[1] - r[0]);
        if (w.sun && !this.told.sun && this.phase === 'play' && this.animals.some((a) => a.sp === 'skink' && a.state === 'wild')) {
          this.told.sun = true;
          radio(t('sunOut'));
        }
      }
    }
    w.k += Math.sign((w.sun ? 0 : 1) - w.k) * Math.min(Math.abs((w.sun ? 0 : 1) - w.k), dt / FADE_W);
    // Schleier über genau dem sichtbaren Ausschnitt (in Weltkoordinaten, so stimmt er bei jedem Zoom)
    const v = this.cameras.main.worldView;
    this.cloudVeil.setSize(v.width + 40, v.height + 40).setPosition(v.x - 20, v.y - 20).setAlpha(0.2 * w.k);
    if (this.heatVeil) this.heatVeil.setSize(v.width + 40, v.height + 40).setPosition(v.x - 20, v.y - 20)
      .setAlpha((this.dry >= 2 ? 0.2 : 0.08) * (this.isNight ? 0 : 1) * (1 + 0.12 * Math.sin(this.time_ * 0.9)));
    // Wolkenschatten: große, weiche Flecken, fest auf der Karte verteilt (einmal gezeichnet). Beim Wetterwechsel ziehen sie
    // mit dem Wind nach rechts: kommen von links herein, ziehen nach rechts ab (sonst stehen sie still)
    if (!this.cloudDrawn) this.drawCloudShade();
    this.cloudShade.setAlpha(w.k).setVisible(w.k > 0.01).setX((w.sun ? 1 : -1) * (1 - w.k) * 260);
    if (this.rain) this.rain.update(dt);
    if (this.storm) this.storm.update(dt);
    if (this.snow) { this.snow.update(dt); return; }   // Schneefall: kein Sonnenflimmern
    if (this.fog) { this.cloudVeil.setAlpha(0); this.cloudShade.setVisible(false); this.fog.update(dt); }   // Nebel ist hell, keine Wolkenschatten
    if (this.nightFx) { this.nightFx.update(dt); return; }   // nachts kein Sonnenflimmern
    this.drawSun(dt);
  }

  // Sonne: beim Durchbruch fallen warme Lichtstrahlen schräg von oben links (wie das Licht der Bilder) über die Karte, das
  // Bild wird kurz golden. Solange die Sonne scheint, flimmert warme Luft über den Sonnenfelsen der Skinke.
  drawSun(dt) {
    const w = this.weather, r = this.sunRays, h = this.heat, t = this.time_;
    r.clear(); h.clear();
    if (w.burst !== undefined && w.burst !== null) {
      w.burst += dt;
      const B = SUN_BURST, e = Math.min(1, w.burst / 0.7) * Math.min(1, (B - w.burst) / 1.8);
      if (w.burst >= B) w.burst = null;
      else if (e > 0) {
        const v = this.cameras.main.worldView, o = { x: v.x - v.width * 0.2, y: v.y - v.height * 0.45 };
        const L = Math.hypot(v.width, v.height) * 1.8;
        r.fillStyle(0xFFD36B, 0.1 * e).fillRect(v.x, v.y, v.width, v.height);
        // Strahlen: schmale Keile vom Sonnenpunkt nach rechts unten, jeder mit eigener Breite, sie wandern ganz leicht
        const RAYS = [[0.46, 0.035, 0.9], [0.58, 0.05, 1], [0.7, 0.03, 0.8], [0.8, 0.045, 0.95], [0.93, 0.03, 0.7], [1.05, 0.04, 0.85]];
        RAYS.forEach(([a0, wd, k], i) => {
          const a = a0 + 0.025 * Math.sin(t * 0.8 + i * 1.7), sp = wd * (0.85 + 0.15 * Math.sin(t * 1.3 + i));
          const p1 = { x: o.x + Math.cos(a - sp) * L, y: o.y + Math.sin(a - sp) * L }, p2 = { x: o.x + Math.cos(a + sp) * L, y: o.y + Math.sin(a + sp) * L };
          r.fillStyle(0xFFF1C4, 0.16 * k * e).fillTriangle(o.x, o.y, p1.x, p1.y, p2.x, p2.y);
        });
      }
    }
    // Hitzeflimmern über den Sonnenfelsen (nur bei Sonne, wird mit den Wolken schwächer)
    const sunK = 1 - w.k;
    if (sunK < 0.02) return;
    const rocks = new Set(this.animals.filter((a) => a.sp === 'skink' && a.rock).map((a) => a.rock));
    h.setDepth(1.04e5);
    for (const rk of rocks) {
      const top = rk.y - ROCK_TOP - this.elev(rk.x, rk.y);
      for (let j = 0; j < 3; j++) {
        const q = (t * 0.55 + j / 3) % 1, x0 = rk.x + (j - 1) * 10, y0 = top - 6 - q * 24;
        h.lineStyle(1.6, 0xFFF4D6, Math.sin(Math.PI * q) * 0.7 * sunK);
        h.beginPath();
        for (let s = 0; s <= 6; s++) {
          const yy = y0 - s * 2.2, xx = x0 + Math.sin(s * 1.1 + t * 5 + j * 2) * 2.2;
          if (s === 0) h.moveTo(xx, yy); else h.lineTo(xx, yy);
        }
        h.strokePath();
      }
    }
  }
  drawCloudShade() {
    this.cloudDrawn = true;
    const g = this.cloudShade, b = this.art.maps[this.isleId].bounds;
    // feste Verteilung (gleiches Bild bei jedem Besuch): etwa ein Fleck je 700 × 450 Weltpixel, leicht versetzt
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = b.y; y < b.y + b.h; y += 450) for (let x = b.x; x < b.x + b.w; x += 700) {
      const cx = x + rnd() * 700, cy = y + rnd() * 450, s = 0.8 + rnd() * 0.5;
      g.fillStyle(0x2C3A44, 0.1).fillEllipse(cx, cy, 320 * s, 150 * s).fillEllipse(cx + 110 * s, cy + 30 * s, 220 * s, 110 * s);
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
    // Spalte und Felsen setzt die Karte, der Weg dazwischen ist immer frei: ohne Kanten-Prüfung (sonst blieb er auf dem
    // Vulkan kurz vor dem Felsen stehen, für immer unterwegs und nicht fangbar; Andre, 9. Dezember 2026)
    const crawlTo = (p, v) => {
      const d = this.step(a, p, v * dt, true);
      if (d > 0) { a.moving = true; this.walkFrames(a, d, dt); }
      return dist(a, p) < 1;
    };
    const onRock = () => Math.max(0, 1 - dist(a, rock) / 18);
    if (a.mode === 'hidden') {
      a.seen = Math.max(0, a.seen - dt / 0.3);
      if (sun && !(a.scaredT > 0)) { a.waitOut = a.waitOut ?? SK_OUT[0] + Math.random() * (SK_OUT[1] - SK_OUT[0]); if (a.modeT > a.waitOut) { set('out'); a.waitOut = null; } }
      // Nebel: kommt heraus wie bei Sonne (bleibt aber wachsam, döst nicht)
      else if ((this.fog || this.isNight) && !(a.scaredT > 0)) { a.waitOut = a.waitOut ?? SK_OUT[0] + Math.random() * (SK_OUT[1] - SK_OUT[0]); if (a.modeT > a.waitOut) { set('out'); a.waitOut = null; } }
      // Regen: keine Sonne, er kommt nach einer Pause trotzdem; vorher schaut er aus dem Loch (Ankündigung)
      else if (this.rain && !(a.scaredT > 0)) { a.waitOut = a.waitOut ?? SK_RAIN_PAUSE[0] + Math.random() * (SK_RAIN_PAUSE[1] - SK_RAIN_PAUSE[0]); if (a.modeT > a.waitOut) { set('peek'); a.waitOut = null; this.faceTo(a, rock, true); } }
    } else if (a.mode === 'peek') {
      a.seen = Math.min(1, a.seen + dt / 0.4);
      if (a.modeT > SK_RAIN_PEEK) set('out');
    } else if (a.mode === 'out') {
      a.seen = Math.min(1, a.seen + dt / 0.4);
      if (crawlTo(rock, SK_CRAWL)) { set('alert'); a.back = false; a.mirror = Math.random() < 0.5; }
    } else if (a.mode === 'alert' || a.mode === 'doze') {
      if (!busy && a.mode === 'alert' && (a.modeT > SK_WARM || this.isNight) && !this.fog) { set('doze'); a.woken = false; }   // Nebel: zu kühl zum Dösen; nachts döst er gleich
      const fleeR = SK_FLEE * CS * this.seeK();
      // durch Krach geweckt: erst wer sich danach (nach der Schonzeit) in seiner Nähe bewegt, verscheucht ihn
      const woken = a.woken && (a.modeT <= ISL_GRACE || g.still >= 0.15);
      if (!busy && a.mode === 'alert' && !woken && !this.isQuiet() && !(a.lureT > 0) && dist(g, a) < fleeR) {
        set('flee'); a.alertT = ALERT_T; a.spooked = true; a.woken = false;
        if (!this.told.skinkFled) {
          this.told.skinkFled = true;
          radio(t('skinkFled'), null, () => !this.isQuiet());
          this.skills.hint('sneak', true);
        }
      } else if (!busy && !sun && !this.rain && !this.fog && !this.isNight && !(a.lureT > 0)) set('back');
      else if (!busy && this.rain && a.mode === 'doze' && a.modeT > SK_RAIN_DOZE && !(a.lureT > 0)) set('back');   // Regen: nur kurz
      else if (a.mode === 'alert' && dist(g, a) < 150) this.faceTo(a, g, true);
    } else if (a.mode === 'back' || a.mode === 'flee') {
      if (crawlTo(hole, a.mode === 'flee' ? SK_CRAWL * 3.2 : SK_CRAWL * 1.3)) set('hidden');
      if (dist(a, hole) < 10) a.seen = Math.max(0, a.seen - dt / 0.25);
    }
    a.lift = a.mode === 'hidden' ? 0 : ROCK_TOP * onRock();
    if (busy) { a.seen = 1; this.faceTo(a, g, true); }
  }

  // ---------- Rotralle ----------
  // hide (geduckt im Gras) · sprint (flitzt zu einem anderen Fleck) · pant (außer Puste, fangbar) · cornered (kein
  // Fluchtweg, fangbar, bis sich einer auftut oder Ivy weggeht)
  updateRail(a, dt) {
    const g = this.girl, busy = this.seq && this.seq.a === a;
    const dG = dist(g, a), fleeR = (this.isNight ? RAIL_NIGHT_FLEE : RAIL_FLEE * this.seeK()) * (this.isQuiet() ? 0.55 : 1);
    const playing = this.phase === 'play';
    a.moving = false;
    a.modeT = (a.modeT || 0) + dt;
    const set = (m) => { a.mode = m; a.modeT = 0; };
    if (a.mode === 'hide') {
      // ab und zu raschelt es um sie herum (so findet man sie)
      if ((a.rustleT -= dt) <= 0) { this.rustle(a.x, a.y, 30); a.rustleT = this.fog ? 5 + Math.random() * 4 : 2 + Math.random() * 3; }   // Nebel: seltener
      // Nacht: ruft ab und zu aus dem Gras (die Note über der Nacht zeigt, in welchem Fleck sie sitzt)
      if (this.isNight && playing && a.callT === undefined && (a.nightCallT = (a.nightCallT ?? 2 + Math.random() * 5) - dt) <= 0) {
        a.nightCallT = RAIL_NIGHT_CALL[0] + Math.random() * (RAIL_NIGHT_CALL[1] - RAIL_NIGHT_CALL[0]);
        a.callT = 0; a.fogNote = true;
        callAt(this, 'rail', a, { vol: 0.8, range: 700 });
      }
      if (playing && dG < fleeR && !(a.lureT > 0)) {
        const to = this.railEscape(a);
        if (to) this.railSprint(a, to);
        else { set('cornered'); a.alertT = ALERT_T; this.railTell(this.railByAnimals ? 'railCornered' : 'railTrapped'); }
      }
    } else if (a.mode === 'sprint') {
      const v = this.step(a, a.to, RAIL_RUN * dt);
      if (v > 0) { a.moving = true; a.walkAcc += v / (this.art.figs.rail.RUN_TRAVEL * CS / 12); }
      // frische Schneise (Flusspferd): traut sich nicht hinüber, bleibt verwirrt stehen und ist bereit
      if (this.isFlat(a.x, a.y) && this.tileIdx(a.x, a.y) !== a.sprintFrom) {
        set('confused'); a.confT = 0; a.home = { x: a.x, y: a.y }; a.bubbleT = 2.2; a.bubbleKey = 'fx-bubbleWonder';
        this.faceTo(a, g, true); this.railTell('railConfused');
        return;
      }
      // Zwischenziel erreicht: ohne anzuhalten weiter zum nächsten Fleck (rascheln im Vorbeilaufen)
      if (dist(a, a.to) < 1 && a.path && a.path.length) { this.rustle(a.x, a.y, 36); a.to = a.path.shift(); }
      else if (v === 0 || dist(a, a.to) < 1) {
        a.sprints++;
        a.home = { x: a.x, y: a.y };
        this.rustle(a.x, a.y, 36);
        if (a.sprints >= RAIL_PUFF) { set('pant'); a.pantT = 0; this.railTell('railTired'); }
        else set('hide');
        this.faceTo(a, g, true);
      }
    } else if (a.mode === 'pant') {
      if (!busy) a.pantT += dt;
      if (dG < 160) this.faceTo(a, g, true);
      if (a.pantT > RAIL_PANT) { set('hide'); a.sprints = 0; }
    } else if (a.mode === 'confused') {
      if (!busy) a.confT += dt;
      if (dG < 200) this.faceTo(a, g, true);
      if (a.confT > RAIL_CONF) { set('hide'); a.sprints = 0; }
    } else if (a.mode === 'cornered') {
      this.faceTo(a, g, true);
      if (busy) return;
      if (dG > fleeR * 1.8) { set('hide'); return; }
      if (a.modeT > RAIL_RECHECK) {
        a.modeT = 0;
        const to = this.railEscape(a);
        if (to) this.railSprint(a, to);
      }
    }
  }
  railSprint(a, path) {
    a.mode = 'sprint'; a.modeT = 0; a.path = path.slice(1); a.to = path[0]; a.sprintFrom = this.tileIdx(a.x, a.y);
    this.rustle(a.x, a.y, 40);
    this.makeNoise(a.x, a.y, 'rail');
    this.dodosCurious(a, path[path.length - 1]);
    if (!this.told.railFled) { this.told.railFled = true; this.time.delayedCall(500, () => radio(t('railFled'))); }
  }
  // Funkspruch einmal je Meldung, nur solange er noch stimmt
  railTell(key) {
    if (this.told[key] || this.phase !== 'play') return;
    this.told[key] = true;
    const mode = key === 'railTired' ? 'pant' : key === 'railConfused' ? 'confused' : 'cornered';
    radio(t(key), null, () => this.animals.some((r) => r.sp === 'rail' && r.mode === mode && r.state === 'wild'));
  }
  // Fluchtweg: 1–2 Teilstrecken im Zickzack über andere Flecken, jede endet weiter weg von Ivy. Liste der Ziele,
  // null = kein Fluchtweg (schon die erste Strecke ist versperrt)
  railEscape(a, threat = null) {
    this.railByAnimals = false;
    // Regen: lieber kurz (RAIL_RAIN_JUMP); ist so kein Fleck erreichbar, doch so weit wie sonst
    const first = this.railLeg(a, a, [this.tallAt(a.x, a.y)], null, threat)
      || (this.rain ? this.railLeg(a, a, [this.tallAt(a.x, a.y)], null, threat, RAIL_JUMP) : null);
    if (!first) return null;
    const path = [first], used = [this.tallAt(a.x, a.y), this.tallAt(first.x, first.y)];
    const legs = this.rain ? 1 : RAIL_LEGS[0] + Math.floor(Math.random() * (RAIL_LEGS[1] - RAIL_LEGS[0] + 1));   // Regen: nur eine kurze Strecke
    while (path.length < legs) {
      const from = path[path.length - 1], next = this.railLeg(a, from, used, path.length > 1 ? path[path.length - 2] : a, threat);
      if (!next) break;
      path.push(next); used.push(this.tallAt(next.x, next.y));
    }
    return path;
  }
  // eine Teilstrecke ab from: Kachel eines noch nicht besuchten Flecks in Reichweite, weiter weg von Ivy als from,
  // auf derselben Höhe, Weg frei von Ivy und folgenden Tieren; nicht zurück Richtung prev (Zickzack ja, Kehrtwende nein)
  railLeg(a, from, used, prev = null, threat = null, maxJump = this.rain ? RAIL_RAIN_JUMP : RAIL_JUMP) {
    const g = threat || this.girl, ae = this.elev(a.x, a.y), dG = dist(from, g);
    const blockers = [{ x: this.girl.x, y: this.girl.y, r: 26 }, ...this.followers.map((f) => ({ x: f.x, y: f.y, r: f.S.size * CS * 0.5 + 12, animal: true }))];
    const segD = (p, q, b) => {
      const dx = q.x - p.x, dy = q.y - p.y, l2 = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((b.x - p.x) * dx + (b.y - p.y) * dy) / l2));
      return Math.hypot(p.x + dx * k - b.x, (p.y + dy * k - b.y) * 1.6);
    };
    const cands = [];
    const back = prev && prev !== from ? { x: from.x - prev.x, y: from.y - prev.y } : null;
    for (const [id, tiles] of this.patchTiles) {
      if (used.includes(id)) continue;
      let best = null;
      for (const q of tiles) {
        const d = dist(q, from), dq = dist(q, g);
        if (d > maxJump || d < RAIL_MIN || dq < dG + 40 || dq < 130) continue;
        if (back && (q.x - from.x) * back.x + (q.y - from.y) * back.y < 0) continue;
        // lieber weit weg von Ivy, etwas Zufall, damit sie nicht immer dieselbe Strecke nimmt
        const sc = -0.4 * d - dq + Math.random() * 60;
        if (!best || sc < best.sc) best = { x: q.x, y: q.y, sc };
      }
      if (best) cands.push(best);
    }
    cands.sort((p, q) => p.sc - q.sc);
    for (const c of cands) {
      const hit = blockers.find((b) => segD(from, c, b) < b.r);
      if (hit) { if (hit.animal) this.railByAnimals = true; continue; }
      let ok = !this.badSpot(c.x, c.y);
      const n = Math.ceil(dist(from, c) / 14);
      for (let i = 1; i <= n && ok; i++) {
        const x = from.x + (c.x - from.x) * i / n, y = from.y + (c.y - from.y) * i / n;
        ok = this.walkable(x, y, 3) && Math.abs(this.elev(x, y) - ae) < 4;
      }
      if (ok) return { x: c.x, y: c.y };
    }
    return null;
  }

  // ---------- Zwergflusspferd ----------
  hippoRoute(c, m) {
    const landOK = (p) => this.onLand(p.x, p.y) && this.onLand(p.x - 12, p.y) && this.onLand(p.x + 12, p.y) && this.onLand(p.x, p.y - 6) && this.onLand(p.x, p.y + 6);
    const l = dist(m, c), ux = (c.x - m.x) / l, uy = (c.y - m.y) / l;
    let e = null, w = null;
    for (let d = 0; d < l; d += 3) {
      const p = { x: m.x + ux * d, y: m.y + uy * d };
      if (landOK(p)) { e = p; continue; }
      if (e && !this.onLand(p.x, p.y)) { w = { x: p.x + ux * 12, y: p.y + uy * 12 }; break; }
    }
    if (!e || !w) return null;
    return { c: { x: c.x, y: c.y }, w, e, m: { x: m.x, y: m.y } };
  }
  inWater(a) { return a.sp === 'hippo' && a.state === 'wild' && ['float', 'swimOut', 'swimIn', 'dive', 'under'].includes(a.mode); }
  isFlat(x, y) { return (this.flat.get(this.tileIdx(x, y)) || 0) > this.time_; }
  // hohes Gras unter einem Flusspferd platt drücken (die Kachel und die Nachbarn, die es mit dem breiten Körper streift)
  flatten(a) {
    const [ba, bb] = [(a.y - 16) / 16, a.x / 32], tx = Math.round((ba + bb) / 2), ty = Math.round((ba - bb) / 2);
    let fresh = false;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const x = tx + i, y = ty + j;
      if (x < 0 || y < 0 || x >= this.N || y >= this.N || !this.isl.tall[x * this.N + y]) continue;
      const c = { x: (x - y) * 32, y: (x + y) * 16 + 16 };
      if (Math.hypot(c.x - a.x, (c.y - a.y) * 2) > 44) continue;
      const k = x * this.N + y;
      if (!((this.flat.get(k) || 0) > this.time_)) fresh = true;
      this.flat.set(k, this.time_ + FLAT_T);
    }
    return fresh;
  }
  // float (treibt) · swimOut (zum Ufer) · toMeadow (stapft zur Weide) · graze · home (stapft zurück) · swimIn (zur Mitte)
  // sniff (stößt gegen Ivy, bereit) · startle (erschrickt) · flee (rennt zum Wasser) · dive (platscht hinein) · under
  updateHippo(a, dt) {
    const g = this.girl, busy = this.seq && this.seq.a === a, playing = this.phase === 'play', R = a.route;
    a.moving = false;
    a.modeT = (a.modeT || 0) + dt;
    if (a.passT > 0) a.passT -= dt;
    if (!R) return;
    const dG = dist(g, a);
    const set = (m) => { a.mode = m; a.modeT = 0; };
    const swimTo = (p) => { if (this.step(a, p, HIP_SWIM * dt) > 0) a.moving = true; return dist(a, p) < 1.5; };
    const follow = (v) => {
      if (!a.path || !a.path.length) return true;
      const st = this.step(a, a.path[0], v * dt);
      if (st > 0) { a.moving = true; this.walkFrames(a, st, dt); }
      if (dist(a, a.path[0]) < 1.5) a.path.shift();
      return !a.path.length;
    };
    const onLandMode = ['toMeadow', 'graze', 'home', 'sniff'].includes(a.mode);
    if (playing && !this.told.hippo && dG < HIP_INTRO && a.seen > 0.5) { this.told.hippo = true; radio(t('hippoIntro'), null, () => a.state === 'wild'); }
    const moving = g.still < 0.15;
    // sieht nur Bewegung, und nur nah: erst alarmbereit (Ohren hoch, schnaubt, Ring). Hat es sich an Ivys Abstand gewöhnt
    // (okD), schreckt erst ein Schritt näher heran
    const seeR = this.fog ? HIP_FOG_SEE : HIP_SEE * (this.isNight ? NIGHT_SEE : 1);
    if (dG > seeR * 1.6) a.okD = undefined;
    if (playing && !busy && onLandMode && moving && dG < seeR && !(a.okD !== undefined && dG >= a.okD - 6)) {
      a.resume = a.mode === 'sniff' ? (a.resume || 'home') : a.mode; a.resumeT = a.modeT; a.resumePath = a.path;
      set('alarm'); a.warnD = dG; a.alarmLeft = 1; a.bubbleT = 0; this.faceTo(a, g, true);
      if (!this.told.hippoAlarm) { this.told.hippoAlarm = true; radio(t('hippoAlarm'), null, () => a.mode === 'alarm' && a.state === 'wild'); }
      return;
    }
    // alarmbereit: kommt Ivy (nach der Schonzeit) weiter heran, erschrickt es und rennt zum Wasser (sanfter Fang weg);
    // bleibt sie stehen oder geht weg, läuft der Ring ab und es macht weiter, wo es war
    if (a.mode === 'alarm') {
      this.faceTo(a, g, true);
      if (a.modeT <= ISL_GRACE) a.warnD = Math.min(a.warnD, dG);
      else if (playing && !busy && moving && dG < a.warnD - 6) {
        set('startle'); a.alertT = ALERT_T; a.spooked = true; a.okD = undefined;
        if (!this.told.hippoFled) { this.told.hippoFled = true; this.time.delayedCall(900, () => radio(t('hippoFled'), null, () => a.state === 'wild')); }
        return;
      }
      if (!moving || dG > a.warnD) a.alarmLeft -= dt * calmK() / HIP_WARN * (dG > seeR * 1.4 ? 2 : 1);
      if (a.alarmLeft <= 0) { a.okD = dG; const T = a.resumeT || 0; set(a.resume || 'home'); a.modeT = T; a.path = a.resumePath; }
      if (busy) this.faceTo(a, g, true);
      return;
    }
    // läuft es auf Ivy zu, die still steht: stößt an und schnuppert
    if (playing && (a.mode === 'toMeadow' || a.mode === 'home') && !(a.passT > 0) && a.path && a.path.length && g.still > 0.3 && dG < HIP_BUMP) {
      const to = a.path[0], l = dist(a, to) || 1, ux = (to.x - a.x) / l, uy = (to.y - a.y) / l;
      const ahead = (g.x - a.x) * ux + (g.y - a.y) * uy, side = Math.abs(-(g.x - a.x) * uy + (g.y - a.y) * ux);
      if (ahead > 0 && side < HIP_LANE) {
        a.resume = a.mode; set('sniff'); a.sniffT = 0; this.faceTo(a, g, true);
        a.bubbleT = 2.2; a.bubbleKey = 'fx-bubbleWonder';
        if (!this.told.hippoSniff) { this.told.hippoSniff = true; radio(t('hippoSniff'), null, () => a.mode === 'sniff' && a.state === 'wild'); }
        return;
      }
    }
    if (a.mode === 'float') {
      a.seen = 1;
      if (a.modeT > a.floatFor && playing) set('swimOut');
    } else if (a.mode === 'swimOut') {
      if (swimTo(R.w)) {
        set('toMeadow'); a.path = [R.e, R.m]; a.trail = [{ x: a.x, y: a.y }]; a.trampleT = 1;
        this.dodosGoose(a);
      }
    } else if (a.mode === 'toMeadow' || a.mode === 'home') {
      const done = follow(HIP_WALK);
      // auf der eigenen Runde trampelt es hörbar durchs hohe Gras
      if (a.moving && this.tallAt(a.x, a.y) && (a.trampleT -= dt) <= 0) { a.trampleT = HIP_TRAMPLE; this.makeNoise(a.x, a.y, 'hippo'); }
      if (done) {
        if (a.mode === 'toMeadow') { set('graze'); }
        else set('swimIn');
      }
    } else if (a.mode === 'graze') {
      if (!busy && a.modeT > (this.rain ? HIP_RAIN_GRAZE : this.isNight ? HIP_NIGHT_GRAZE : HIP_GRAZE)) { set('home'); a.path = [R.e, R.w]; a.trampleT = 1; this.dodosGoose(a); }
    } else if (a.mode === 'sniff') {
      if (!busy) a.sniffT += dt;
      this.faceTo(a, g, true);
      if (a.sniffT > HIP_SNIFF) { set(a.resume || 'home'); a.passT = HIP_PASS; }
    } else if (a.mode === 'swimIn') {
      if (swimTo(R.c)) { set('float'); const F = this.rain ? HIP_RAIN_FLOAT : this.isNight ? HIP_NIGHT_FLOAT : HIP_FLOAT; a.floatFor = F[0] + Math.random() * (F[1] - F[0]); }
    } else if (a.mode === 'startle') {
      if (a.modeT > 0.5) { set('flee'); a.path = dist(a, R.e) < 40 ? [R.w] : [R.e, R.w]; }
    } else if (a.mode === 'flee') {
      if (follow(HIP_RUN)) { set('dive'); this.makeNoise(a.x, a.y, 'splash'); }
    } else if (a.mode === 'dive') {
      if (a.modeT > 0.8) { set('under'); a.seen = 0; }
    } else if (a.mode === 'under') {
      if (a.modeT > (this.rain ? HIP_RAIN_UNDER : HIP_UNDER) / calmK()) { a.x = R.c.x; a.y = R.c.y; a.seen = 1; set('float'); a.floatFor = (this.rain ? HIP_RAIN_FLOAT : HIP_FLOAT)[0]; }
    }
    // Spur an Land (für Dodos im Gänsemarsch)
    if (a.moving && !this.inWater(a)) { const last = a.trail[a.trail.length - 1]; if (dist(a, last) > 0.5) { a.trail.push({ x: a.x, y: a.y }); if (a.trail.length > 600) a.trail.shift(); } }
    if (busy) this.faceTo(a, g, true);
  }
  // Dodos in Sichtweite laufen dem Flusspferd im Gänsemarsch hinterher (wie Entenküken)
  dodosGoose(h) {
    let k = 0;
    for (const d of this.animals) {
      if (d.sp !== 'dodo' || d.state !== 'wild' || (this.seq && this.seq.a === d)) continue;
      if (d.mode !== 'rest' || d.asleep || dist(d, h) > DODO_SEE) continue;
      d.mode = 'goose'; d.goose = h; d.gooseK = k++; d.wander = null; d.modeT = 0;
    }
  }
  updateDodoGoose(d, dt) {
    const h = d.goose;
    d.modeT = (d.modeT || 0) + dt;
    if (h.state !== 'wild' || !['toMeadow', 'home', 'flee', 'sniff', 'alarm'].includes(h.mode)) {
      d.mode = 'wonder'; d.modeT = 0; d.curRail = h; d.bubbleT = 2.2; d.bubbleKey = 'fx-bubbleWonder';
      this.dodoCall(d);
      return;
    }
    const gap = (h.S.size + d.S.size) / 2 * CS + d.gooseK * d.S.size * CS * 0.95;
    const tgt = this.trailPoint(h.trail, gap);
    const v = this.step(d, tgt, (h.mode === 'flee' ? 90 : 40) * dt);
    if (v > 0) { d.moving = true; this.walkFrames(d, v, dt); } else this.faceTo(d, h);
  }

  // ---------- Breitschnabelpapagei ----------
  // Schwarm in einem Ebenholzbaum (nicht beim Aufzug, nicht bei einem Lemurbaum; gern so weit vom Lemur, dass Krach am Laub
  // dort den Schwarm erreicht), dazu zwei Ausweichbäume in der Nähe (dorthin zieht der Rest nach einem Fang)
  setupParrots() {
    this.flocks = [];
    const n = this.cfg.parrots || 0;
    if (!n) return;
    const lemurTrees = this.animals.filter((a) => a.sp === 'lemur').map((a) => a.tree);
    // Plätze aus der Karte (Vulkan: große abgestorbene Bäume, der erste ist der Schwarmbaum), sonst ein Ebenholzbaum
    const fixed = this.isl.spots && this.isl.spots.parrot;
    if (fixed && fixed.length >= 3) {
      const tr = fixed.map((p) => ({ x: p.x, y: p.y, kind: 'snag', scale: p.scale || 1, flip: !!p.flip }));
      this.addFlock(tr[0], tr.slice(1));
      return;
    }
    const all = this.isl.props.filter((p) => p.kind === 'ebony' && !p.high)
      .map((p) => ({ x: p.x, y: p.y, h: EBONY_H[p.frame || 0] || 78 })).filter((p) => this.parrotGround(p, 1));
    const lemD = (p) => (lemurTrees.length ? Math.min(...lemurTrees.map((q) => dist(q, p))) : 300);
    // Laub unter dem Baum: wer zum Stillstehen hinwill, muss leise auftreten (Leise-Sohlen). Meistens (PAR_LEAF_CHANCE)
    // kommen Bäume mit genug Laub ringsum zuerst dran, wenn es solche gibt
    const leafy = Math.random() < PAR_LEAF_CHANCE;
    const leafK = (p) => (p.leaf ??= this.leafAround(p, PAR_PATIENCE_R));
    // Abstände erst streng; findet sich so kein Baum (kleine Insel, mehrere Lemur-Bäume), schrittweise lockerer
    for (const [dLift, dLem, alt0, alt1, apart] of [[380, 230, 240, 480, 600], [300, 170, 200, 480, 450], [240, 120, 160, 520, 350]]) {
      if (this.flocks.length >= n) break;
      const trees = all.filter((p) => dist(p, LIFT) > dLift && lemurTrees.every((q) => dist(q, p) > dLem));
      trees.sort((a, b) => (leafy ? (leafK(b) >= PAR_LEAF_MIN) - (leafK(a) >= PAR_LEAF_MIN) : 0)
        || Math.abs(lemD(a) - 320) - Math.abs(lemD(b) - 320));
      for (const tr of trees) {
        if (this.flocks.length >= n) break;
        if (this.flocks.some((F) => dist(F.tree, tr) < apart)) continue;
        const alt = all.filter((q) => q !== tr && dist(q, tr) > alt0 && dist(q, tr) < alt1).slice(0, 2);
        if (alt.length < 2) continue;
        this.addFlock(tr, alt);
      }
    }
  }
  // Anteil Laub (knackt) im Umkreis r um einen Baum (in der Bodenebene, halb so hoch wie breit; Stamm selbst ausgenommen)
  leafAround(p, r) {
    let n = 0, on = 0;
    for (let dx = -r; dx <= r; dx += 16) for (let dy = -r / 2; dy <= r / 2; dy += 8) {
      const d = Math.hypot(dx, dy * 2);
      if (d > r || d < 30) continue;
      n++;
      if (this.onScree(p.x + dx, p.y + 12 + dy) === 2) on++;
    }
    return n ? on / n : 0;
  }
  addFlock(tr, alt) {
    const F = { tree: tr, trees: [tr, ...alt], members: [], alarmCd: 0, patience: 0, caught: 0 };
    for (let k = 0; k < PAR_N; k++) {
      const slot = this.parrotSlot(tr, k);
      const a = { i: this.animals.length, sp: 'parrot', S: SPECIES.parrot, x: slot.x, y: slot.y, home: { x: slot.x, y: slot.y },
        state: 'wild', back: false, mirror: k === 1, walkAcc: 0, trail: [{ x: slot.x, y: slot.y }], mode: 'perch', modeT: 0,
        hideT: 0, calmT: 0, eatT: 0, fruit: null, seen: 1, lift: slot.lift, flock: F, slot: k, extra: k === PAR_N - 1,
        img: this.sprite('parrot-idle', 0, slot.x, slot.y).setScale(CS / this.RES) };
      F.members.push(a);
      this.animals.push(this.withVariant(a));   // jeder Vogel des Schwarms würfelt für sich
    }
    this.flocks.push(F);
  }
  // Sitzplatz k in der Krone (vorn, etwas versetzt; Bodenpunkt knapp vor dem Stamm, damit sie vor der Krone gezeichnet werden).
  // Abgestorbener Baum (Vulkan): auf den Astspitzen (stil-tests/volcano.cjs snag), mit Größe und Spiegelung des Baums
  parrotSlot(tr, k) {
    if (tr.kind === 'snag') {
      const [bx, by] = [[-7, -44], [10, -45], [-9, -24], [2, -50]][k % 4], sx = tr.flip ? -1 : 1;
      return { x: tr.x + bx * sx * tr.scale, y: tr.y + 1 + k, lift: -by * tr.scale - 1 };
    }
    const P = [[-20, -4], [6, 10], [24, -2], [-4, 20]][k % 4];
    return { x: tr.x + P[0], y: tr.y + 1 + k, lift: tr.h + P[1] };
  }
  // Landeplatz am Boden rund um den Baum: begehbar, nicht direkt bei Ivy (sonst verdeckt sie ihn), möglichst auf ihrer Seite
  parrotGround(tr, side, avoid = null) {
    let best = null;
    for (let k = 0; k < 16; k++) {
      const ang = Math.PI * 2 * k / 16;
      for (const r of [40, 54]) {
        const q = { x: tr.x + Math.cos(ang) * r, y: tr.y + 12 + Math.sin(ang) * r * 0.5 };
        if (!this.walkable(q.x, q.y, 6) || this.behindHigh(q.x, q.y) || (avoid && dist(q, avoid) < 46)) continue;
        if (avoid && Math.abs(q.x - avoid.x) < 30 && q.y < avoid.y && q.y > avoid.y - 90) continue;   // hinter ihr: verdeckt
        const sc = (avoid ? dist(q, avoid) : 0) - side * (q.x - tr.x) * 0.3;
        if (!best || sc < best.sc) best = { x: q.x, y: q.y, sc };
      }
    }
    return best && { x: best.x, y: best.y };
  }
  wildParrots(F) { return F.members.filter((a) => a.state === 'wild' && !a.leaves); }
  // steht Ivy unter einem Schwarmbaum, an dem gerade keiner unten sitzt, und hat sie einen Ruf zum Vorspielen?
  // noCall: nur die Lage prüfen (für den Hinweis, dass erst ein Ruf einer anderen Art gebraucht wird)
  parrotStage(noCall = false) {
    if (!!this.lastCall === noCall || this.phase !== 'play' || this.isNight) return null;   // nachts schlafen sie: nur der Geduldsweg
    const g = this.girl;
    return this.flocks.find((F) => dist(g, F.tree) < (this.fog ? PAR_FOG_PLAY_R : PAR_PLAY_R) && this.wildParrots(F).some((a) => a.mode === 'perch')
      && !this.wildParrots(F).some((a) => a.mode === 'low' || (a.mode === 'fly' && a.flight.then === 'low'))) || null;
  }
  // zuletzt gehörter Ruf (nie der eigene: ein Papagei plappert keine Papageien nach)
  heard(sp) { if (sp !== 'parrot') this.lastCall = sp; }
  parrotFly(a, to, then, arc = 30) {
    const from = { x: a.x, y: a.y, lift: a.lift };
    const d = Math.hypot(to.x - from.x, to.y - from.y - (to.lift - from.lift));
    a.flight = { from, to, t: 0, T: Math.max(0.7, d / PAR_FLY), arc, then };
    a.mode = 'fly'; a.modeT = 0;
  }
  // einer kommt herunter (der Ivy am nächsten), plappert den Ruf sp nach (null = ohne Ruf, über Geduld)
  parrotDown(F, sp) {
    const g = this.girl;
    const a = this.wildParrots(F).filter((b) => b.mode === 'perch').sort((p, q) => dist(p, g) - dist(q, g))[0];
    if (!a) return;
    const spot = this.parrotGround(F.tree, g.x < F.tree.x ? -1 : 1, g);
    if (!spot) return;
    a.heard = sp;
    F.patience = 0;
    this.parrotFly(a, { x: spot.x, y: spot.y, lift: 0 }, 'low', 20);
  }
  parrotUp(a) {
    const s = this.parrotSlot(a.flock.tree, a.slot);
    this.parrotFly(a, { x: s.x, y: s.y, lift: s.lift }, 'perch', 24);
  }
  // Krach: der Schwarm kreischt und fliegt eine Runde (Alarm); wer unten saß, fliegt hinauf
  parrotScare(a) {
    if (this.rain || this.isNight) return false;   // Regen: sitzen still und nass; Nacht: schlafen. Kein Alarm
    const F = a.flock;
    if (a.mode === 'low') this.parrotUp(a);
    if (F.alarmCd > 0) return a.mode === 'fly';
    // Alarmbereitschaft: beim ersten Krach plustert sich ein Wächter auf und späht (Ring, kostet nur Zeit); erst Krach
    // nach der Schonzeit, solange er noch wacht, lässt den ganzen Schwarm kreischen
    const guard = F.guard && F.guard.mode === 'guard' && F.guard.state === 'wild' ? F.guard : null;
    if (!guard) {
      const g = this.girl, w = this.wildParrots(F).filter((b) => b.mode === 'perch').sort((p, q) => dist(p, g) - dist(q, g))[0];
      if (!w) return false;
      w.mode = 'guard'; w.modeT = 0; w.alarmLeft = 1; F.guard = w; F.patience = 0; this.faceTo(w, g, true);
      if (!this.told.parrotGuard && this.phase === 'play') { this.told.parrotGuard = true; radio(t('parrotGuard'), null, () => w.mode === 'guard' && w.state === 'wild'); }
      return false;
    }
    if (guard.modeT <= ISL_GRACE) return false;
    F.guard = null;
    const sitting = this.wildParrots(F).filter((b) => b.mode === 'perch' || b.mode === 'guard');
    if (!sitting.length) return false;
    F.alarmCd = PAR_ALARM_CD;
    F.patience = 0;
    for (const b of sitting) { b.mode = 'screech'; b.modeT = 0; b.alertT = ALERT_T; b.spooked = true; this.faceTo(b, this.girl, true); }
    // der Alarm ist selbst Krach: weit hörbar, alle scheuen Tiere ringsum werden wachsam (nicht die Papageien selbst)
    this.time.delayedCall(250, () => this.makeNoise(F.tree.x, F.tree.y + 10, 'parrot', PAR_ALARM_R));
    if (!this.told.parrotAlarm && this.phase === 'play') { this.told.parrotAlarm = true; this.time.delayedCall(900, () => radio(t('parrotAlarm'))); }
    return true;
  }
  // Fang: der Rest des Schwarms zieht in einen anderen Baum; nach dem PAR_CATCH-ten Fang fliegt der letzte davon
  parrotCaught(a) {
    const F = a.flock;
    F.caught++;
    const rest = this.wildParrots(F).filter((b) => b !== a);
    if (F.caught >= PAR_CATCH) {
      for (const b of rest) {
        b.leaves = true; b.alertT = ALERT_T;
        const sx = b.x < this.girl.x ? -1 : 1;
        this.parrotFly(b, { x: b.x + sx * 520, y: b.y - 260, lift: b.lift + 220 }, 'gone', 80);
      }
      return;
    }
    const next = F.trees.filter((q) => q !== F.tree).sort((p, q) => dist(q, this.girl) - dist(p, this.girl))[0];
    F.tree = next;
    F.patience = 0;
    for (const b of rest) { b.alertT = ALERT_T; this.parrotUp(b); }
  }
  updateFlocks(dt) {
    const g = this.girl, playing = this.phase === 'play';
    for (const F of this.flocks) {
      if (F.alarmCd > 0) F.alarmCd -= dt;
      const wild = this.wildParrots(F);
      if (!wild.length || !playing) continue;
      const dT = dist(g, F.tree);
      // ohne Ruf zum Vorspielen erst die Geduld-Erklärung; das Vorspielen erklärt er, sobald sie einen Ruf hat
      const pKey = this.lastCall && !this.isNight ? 'parrotIntro' : 'parrotIntroNoCall';
      if (!this.told.parrotIntro && !this.told[pKey] && dT < PAR_INTRO) {
        this.told[pKey] = true;
        radio(t(pKey), null, () => this.wildParrots(F).every((a) => a.mode !== 'low'));
      }
      // Geduld: still unter dem Baum stehen, dann kommt einer neugierig herunter
      const someLow = wild.some((a) => a.mode === 'low' || (a.mode === 'fly' && a.flight.then === 'low'));
      if (!someLow && !this.seq && g.still > 0.5 && dT < PAR_PATIENCE_R && wild.some((a) => a.mode === 'perch')) {
        F.patience += dt;
        if (F.patience > (this.rain ? PAR_RAIN_PATIENCE : PAR_PATIENCE)) this.parrotDown(F, null);   // Regen: plappern gern
      } else if (!someLow) F.patience = 0;
    }
  }
  updateParrot(a, dt) {
    const g = this.girl, busy = this.seq && this.seq.a === a, playing = this.phase === 'play';
    a.modeT = (a.modeT || 0) + dt;
    a.moving = false;
    if (a.mode === 'perch') {
      if (dist(g, a) < 260 && !this.isNight) this.faceTo(a, g, true);
    } else if (a.mode === 'guard') {
      // Wächter: späht zu Ivy, der Ring läuft ab, solange kein neuer Krach kommt
      this.faceTo(a, g, true);
      a.alarmLeft -= dt * calmK() / PAR_GUARD;
      if (a.alarmLeft <= 0) { a.mode = 'perch'; a.modeT = 0; if (a.flock.guard === a) a.flock.guard = null; }
    } else if (a.mode === 'screech') {
      if (a.modeT > 1) { a.mode = 'round'; a.modeT = 0; a.roundFrom = { x: a.x, y: a.y, lift: a.lift }; }
    } else if (a.mode === 'round') {
      // eine Runde um den Baum: Kreis, der am Sitzplatz beginnt und endet
      const T = 3.2, k = Math.min(1, a.modeT / T), th = Math.PI * 2 * k, R = 64 + 10 * a.slot, o = a.roundFrom;
      const nx = o.x - R + R * Math.cos(th), ny = o.y - R * 0.5 * Math.sin(th);
      const lift = o.lift + 30 * Math.sin(th / 2);
      if (Math.abs(nx - a.x) > 0.05) a.mirror = nx > a.x;
      a.back = ny < a.y - 0.05;
      a.x = nx; a.y = ny; a.lift = lift;
      if (k >= 1) { a.mode = 'perch'; a.modeT = 0; a.back = false; }
    } else if (a.mode === 'fly') {
      const F = a.flight;
      F.t += dt;
      const k = Math.min(1, F.t / F.T), e = k * k * (3 - 2 * k);
      const nx = F.from.x + (F.to.x - F.from.x) * e, ny = F.from.y + (F.to.y - F.from.y) * e;
      const lift = F.from.lift + (F.to.lift - F.from.lift) * e + F.arc * Math.sin(Math.PI * k);
      const dx = nx - a.x, dyS = (ny - lift) - (a.y - a.lift);
      if (Math.abs(dx) > 0.05) a.mirror = dx > 0;
      if (Math.abs(dx) + Math.abs(dyS) > 0.05) a.back = dyS < -Math.abs(dx) * 0.8;
      a.x = nx; a.y = ny; a.lift = lift;
      if (k >= 1) {
        a.back = false;
        if (F.then === 'low') {
          a.mode = 'low'; a.modeT = 0; a.lift = 0; this.faceTo(a, g, true);
          if (a.heard) voiceFx(a.heard, 'parrot', { delay: 0.1, at: { scene: this, p: a } });   // plappert den gehörten Ruf verzerrt nach
          if (!this.told.parrotDown && playing) { this.told.parrotDown = true; radio(t('parrotDown'), null, () => a.mode === 'low' && a.state === 'wild'); }
        } else if (F.then === 'gone') { a.state = 'gone'; a.mode = 'gone'; a.img.setVisible(false); }
        else { a.mode = 'perch'; a.modeT = 0; }
      }
    } else if (a.mode === 'low') {
      this.faceTo(a, g, true);
      if (!busy && a.modeT > PAR_LOW) this.parrotUp(a);
    }
  }
  // Lockvogel: ein gefangener Papagei plappert, wenn Ivy still steht, den zuletzt gehörten Ruf. Tiere dieser Art ringsum
  // reagieren (Fragezeichen); sichtbar als Note über dem Papagei und Ringwelle in der Farbe der Art bis zur Hörweite.
  updateLure(dt) {
    if (this.lureCd > 0) this.lureCd -= dt;
    this.lures = this.lures.filter((l) => (l.t += dt) < 1.6);
    const g = this.girl;
    const p = this.followers.find((a) => a.sp === 'parrot');
    if (!p || !this.lastCall || this.phase !== 'play' || this.seq || this.lureCd > 0 || g.still < PAR_LURE_STILL || this.inLift(g)) return;
    this.lureCd = PAR_LURE_CD;
    const sp = this.lastCall, S = SPECIES[sp];
    p.callT = 0;
    this.lures.push({ src: p, sp, t: 0, color: S.stream, x: g.x, y: g.y });
    let n = 0;
    for (const a of this.animals) {
      if (a.sp !== sp || a.state !== 'wild' || a.leaves || dist(a, g) > PAR_LURE_R) continue;
      if (this.lureAnimal(a)) { n++; a.bubbleT = 3; a.bubbleKey = 'fx-bubbleWonder'; }
    }
    if (!this.told.parrotLure) { this.told.parrotLure = true; this.time.delayedCall(600, () => radio(t('parrotLure'))); }
    return n;
  }
  // Reaktion einer Art auf ihren eigenen Ruf (Tabelle „Lockvogel“ in plan.md); true, wenn das Tier reagiert
  lureAnimal(a) {
    const g = this.girl;
    if (this.seq && this.seq.a === a) return false;
    if (a.lab) return false;
    const toward = (d) => { const l = dist(a, g) || 1, k = Math.min(1, d / l); return { x: g.x + (a.x - g.x) * k, y: g.y + (a.y - g.y) * k }; };
    if (a.sp === 'dodo') {
      if (a.mode === 'goto' || a.mode === 'eat') return false;
      a.mode = 'curious'; a.curTo = toward(46); a.curRail = g; a.wander = null; a.modeT = 0; a.curDelay = 0.3;
      return true;
    }
    if (a.sp === 'tortoise') {
      if (a.mode === 'eat' || a.mode === 'graze') return false;
      if (a.fruit) { a.fruit.eater = null; a.fruit = null; }
      a.mode = 'lured'; a.modeT = 0; a.scaredT = 0; a.lureTo = toward(70);
      return true;
    }
    if (a.sp === 'skink') {
      a.lureT = LURE_T; a.scaredT = 0;
      if (a.mode === 'hidden' || a.mode === 'back' || a.mode === 'flee') { a.mode = 'out'; a.modeT = 0; a.waitOut = null; }
      return true;
    }
    if (a.sp === 'flyingfox') {
      if (a.mode !== 'sleep') return false;
      a.lureT = LURE_T;
      return true;
    }
    if (a.sp === 'rail') {
      if (a.mode !== 'hide') return false;
      a.lureT = LURE_T;
      return true;
    }
    if (a.sp === 'lemur') {
      if (a.mode !== 'up') return false;
      const from = { x: 2 * a.tree.x - g.x, y: 2 * a.tree.y - g.y };   // zum Platz auf Ivys Seite
      if (this.lemurBlocked(a, this.lemurSeat(a, from))) { a.mode = 'refuse'; a.modeT = 0; a.alertT = ALERT_T; return true; }
      this.lemurDown(a, from);
      a.alertT = 0;
      return true;
    }
    if (a.sp === 'hippo') {
      if (a.mode !== 'float') return false;
      a.mode = 'swimOut'; a.modeT = 0;
      return true;
    }
    return false;
  }
  // Kreischen (Bögen in Papageienfarbe) und Lockrufe (Note über dem Papagei, Ringwelle bis zur Hörweite)
  drawParrotFx(off) {
    for (const a of this.animals) {
      if (a.sp !== 'parrot' || a.state !== 'wild') continue;
      const y = a.y + off(a) - a.lift, sgn = a.mirror ? 1 : -1, S = a.S;
      if (a.mode === 'screech') { const ci = a.modeT * FPS; if (ci >= 2 && ci < 14) this.fx(S.arcsKey, ci - 2, a.x + S.arcs[0] * CS * sgn, y + S.arcs[1] * CS, a.mirror); }
      // wilder Papagei unten: plappert den gehörten Ruf (Note in dessen Farbe)
      if (a.mode === 'low' && a.heard && a.modeT * FPS < 30) this.fx(SPECIES[a.heard].noteKey, Math.min(23, a.modeT * FPS), a.x + S.note[0] * CS, y + S.note[1] * CS);
    }
    // Ringwelle am Boden: in Stücken gezeichnet, jedes Stück nach seiner Höhe im Bild einsortiert wie der Boden darunter.
    // So läuft sie hinter allen, die davor stehen, und vor denen dahinter (wie früher die Wasserringe)
    if (!this.lureG) this.lureG = [];
    const SEG = 28;
    let used = 0;
    const seg = () => {
      let G = this.lureG[used++];
      if (!G) { G = this.add.graphics(); this.lureG.push(G); }
      G.clear().setVisible(true);
      return G;
    };
    for (const l of this.lures) {
      const a = l.src, y = a.y + off(a) - a.lift, S = a.S;
      if (l.t * FPS < 24) this.fx(SPECIES[l.sp].noteKey, l.t * FPS, a.x + S.note[0] * CS, y + S.note[1] * CS);
      // zwei Ringe kurz nacheinander, dezent
      for (const d of [0, 0.3]) {
        const k = Math.max(0, Math.min(1, (l.t - d) / 1.3));
        if (k <= 0 || k >= 1) continue;
        const r = PAR_LURE_R * (0.08 + 0.92 * (1 - Math.pow(1 - k, 2)));
        const al = 0.38 * (1 - k) * Math.min(1, k * 8);
        for (let i = 0; i < SEG; i++) {
          const a0 = Math.PI * 2 * i / SEG, a1 = Math.PI * 2 * (i + 1) / SEG;
          const p0 = { x: l.x + Math.cos(a0) * r, y: l.y + Math.sin(a0) * r * 0.5 }, p1 = { x: l.x + Math.cos(a1) * r, y: l.y + Math.sin(a1) * r * 0.5 };
          seg().setDepth(Math.min(p0.y, p1.y) - 12).lineStyle(2, l.color, al).lineBetween(p0.x, p0.y, p1.x, p1.y);
        }
      }
    }
    for (let i = used; i < this.lureG.length; i++) this.lureG[i].setVisible(false);
  }

  // ---------- Riesenlemur ----------
  // up (am Stamm) · down (klettert hinab) · dance (tanzt zum niedrigen Platz) · seat (sitzt geduckt, bereit) ·
  // back (tanzt zurück zum Baum) · climb (klettert hinauf)
  updateLemur(a, dt) {
    const g = this.girl, busy = this.seq && this.seq.a === a, playing = this.phase === 'play';
    const dG = dist(g, a);
    a.moving = false;
    a.modeT = (a.modeT || 0) + dt;
    const set = (m) => { a.mode = m; a.modeT = 0; };
    const trunk = { x: a.tree.x, y: a.tree.y + 2 };
    const danceTo = (p) => {
      const v = this.step(a, p, LEM_DANCE * dt);
      if (v > 0) { a.moving = true; this.walkFrames(a, v, dt); }
      return dist(a, p) < 1.5 || v === 0;
    };
    if (this.isNight && a.asleep === undefined) a.asleep = a.mode === 'up';   // Nacht: schläft hoch im Baum
    if (a.mode === 'up') {
      a.lift = LEM_UP;
      if (a.shyT > 0) a.shyT -= dt * calmK();
      if (playing && !this.told.lemur && dG < LEM_SEE) { this.told.lemur = true; radio(t('lemurIntro'), null, () => a.mode === 'up'); }
    } else if (a.mode === 'down') {
      a.lift = Math.max(0, a.lift - LEM_CLIMB * dt);
      a.walkAcc += LEM_CLIMB * dt / (LEM_CLIMB_STEP / 12);
      if (a.lift <= 0) set('dance');
    } else if (a.mode === 'dance') {
      // auf den Platz: im letzten Stück hüpft er hinauf
      const s = a.seat, d = dist(a, s);
      a.lift = s.h * Math.max(0, 1 - d / 26);
      if (danceTo(s)) {
        a.lift = s.h; set('seat'); a.seatT = 0; this.faceTo(a, g, true);
        if (!this.told.lemurDown && playing) { this.told.lemurDown = true; radio(t('lemurDown'), null, () => a.mode === 'seat'); }
      }
    } else if (a.mode === 'seat') {
      a.lift = a.seat.h;
      if (!busy) a.seatT += dt;
      if (dG < 200) this.faceTo(a, g, true);
      // hört Schritte: wer sich ohne Leise-Sohlen bewegt und nah ist, schickt ihn zurück
      const walking = g.still < 0.15;
      if (!busy && !this.isQuiet() && walking && dG < LEM_HEAR * CS * 1.25) {
        this.lemurBack(a);
        if (!this.told.lemurFled && playing) {
          this.told.lemurFled = true;
          radio(t('lemurFled'), null, () => !this.isQuiet());
          this.skills.hint('sneak', true);
        }
      } else if (!busy && a.seatT > (this.rain ? LEM_RAIN_SEAT : this.isNight ? LEM_NIGHT_SEAT : LEM_SEAT)) this.lemurBack(a, true);   // Regen: will zurück ins Trockene
    } else if (a.mode === 'back') {
      const s = a.seat, d = s ? dist(a, s) : 99;
      a.lift = s ? s.h * Math.max(0, 1 - d / 26) : 0;
      if (danceTo(trunk)) { a.lift = 0; set('climb'); a.back = false; a.mirror = a.home.mirror; }
    } else if (a.mode === 'refuse') {
      // ein Stück hinunter, Affe auf dem Platz entdeckt: schimpfen und wieder hinauf
      if (a.modeT < 0.5) { a.lift = Math.max(LEM_UP * 0.55, a.lift - LEM_CLIMB * dt); a.walkAcc += LEM_CLIMB * dt / (LEM_CLIMB_STEP / 12); }
      else if (a.modeT < 1.9) { if (a.modeT - dt < 0.5) { a.alertT = ALERT_T; this.lemurRefused(a); } }
      else set('climb');
    } else if (a.mode === 'climb') {
      a.lift = Math.min(LEM_UP, a.lift + LEM_CLIMB * 1.3 * dt);
      a.walkAcc += LEM_CLIMB * 1.3 * dt / (LEM_CLIMB_STEP / 12);
      if (a.lift >= LEM_UP) { set('up'); if (a.shy) { a.shy = false; a.shyT = LEM_SHY; } }
    }
    if (busy) this.faceTo(a, g, true);
  }
  // Krach bei (x, y): hinunter und zum niedrigen Platz, der am weitesten vom Krach weg liegt
  lemurSeat(a, from) { return a.seats.slice().sort((p, q) => dist(q, from) - dist(p, from))[0]; }
  lemurDown(a, from) {
    a.seat = this.lemurSeat(a, from);
    a.mode = 'down'; a.modeT = 0; a.alertT = ALERT_T; a.walkAcc = 0;
    a.home.mirror = a.mirror;
  }
  // zurück auf den Baum (aufgeschreckt mit „!“, oder in Ruhe, wenn er lange genug unten saß)
  lemurBack(a, calm = false) {
    if (!calm) { a.shy = true; a.spooked = true; }   // aufgescheucht: oben erst eine Weile Ruhe (LEM_SHY)
    if (a.mode === 'dance') { a.mode = 'back'; a.modeT = 0; a.alertT = ALERT_T; return; }
    a.mode = 'back'; a.modeT = 0;
    if (!calm) a.alertT = ALERT_T;
  }

  // Schildkröte: rest (ruht, schaut) · hidden (im Panzer) · goto (stapft zum Futter) · eat (frisst) · graze (grast)
  updateTortoise(a, dt) {
    const g = this.girl;
    const dG = dist(g, a);
    const busy = this.seq && this.seq.a === a;
    // nur Futter auf ihrer Höhe (vom Plateau kommt sie nur über eine Rampe hinunter, und dorthin führt keine gerade Linie)
    // steht sie auf einer Rampe, riecht sie Futter oben und unten und geht erst zum passenden Ende der Rampe
    const ae = this.elev(a.x, a.y), onRamp = ae > 2 && ae < this.E - 2;
    const level = (f) => Math.abs(this.elev(f.x, f.y) - ae) < 4 || (onRamp && this.elev(f.x, f.y) < 2 || onRamp && this.elev(f.x, f.y) > this.E - 2);
    // Futter, an das sie nicht herankam, lässt sie eine Weile liegen (sonst wählt sie es sofort wieder und steht fest)
    if (a.skipT > 0 && (a.skipT -= dt) <= 0) a.skipF = null;
    const smell = () => this.fruits.filter((f) => !f.fish && !f.eater && !f.bat && f !== a.skipF && dist(f, a) < SMELL * smellK() * (this.isNight ? T_NIGHT_SMELL : 1) && level(f))
      .sort((p, q) => dist(p, a) - dist(q, a))[0] || null;
    a.moving = false;
    // erst ganz herauskommen und kurz innehalten, dann losstapfen
    a.outT = a.hideT > 0.01 ? 0 : (a.outT || 0) + dt;
    const canWalk = a.outT > 0.5;
    if (!this.told.tortoise && this.phase === 'play' && dG < 150) {
      // Prof. Noah erklärt beim ersten Treffen den Futter-Knopf (es sei denn, es liegt schon Futter)
      this.told.tortoise = true;
      if (!this.fruits.some((f) => !f.fish)) { radio(t('tortoiseIntro'), null, () => !this.fruits.some((f) => !f.fish)); this.skills.hint('food', true); }
    }
    // Nacht: schläft im Panzer; nur nahes Futter weckt sie, oder sehr lange still bei ihr stehen (dann grast sie)
    if (this.isNight && a.asleep === undefined) { a.asleep = true; a.mode = 'hidden'; a.hideT = 1; }
    if (a.asleep && a.mode === 'hidden') {
      if (this.phase !== 'play') return;
      const f = smell();
      if (f) { a.asleep = false; a.mode = 'rest'; return; }
      if (g.still > 0.5 && dG < PATIENCE_R) a.patience += dt; else a.patience = 0;
      if (a.patience > T_NIGHT_PATIENCE) { a.asleep = false; a.mode = 'graze'; a.eatT = 0; a.patience = 0; }
      return;
    }
    // leise aufgetreten: scheue Tiere fliehen später; im Regen zieht sie sich auch erst später zurück
    const see = this.seeK();   // Nebel und Nacht: sieht Ivy später
    const shy = (this.isQuiet() ? SHY * 0.55 : SHY) * (this.rain ? T_RAIN_SHY : 1) * see;
    // zu nah: erst alarmbereit (Ring). Hat sie sich an Ivys Abstand gewöhnt (okD), schreckt erst ein Schritt näher heran
    if (dG > shy * 1.6) a.okD = undefined;
    const near = (r) => dG < r && !(a.okD !== undefined && dG >= a.okD - 6);
    if (a.mode === 'rest') {
      if (near(shy)) this.tortoiseWarn(a);
      else {
        const f = smell();
        if (f) { a.mode = 'goto'; a.fruit = f; f.eater = a; a.spot = null; }
        else {
          if (dG < 160) this.faceTo(a, g);
          // Geduld: lange still in ihrer Nähe stehen, dann grast sie von selbst (im Regen schneller)
          if (g.still > 0.5 && dG < PATIENCE_R) a.patience += dt; else a.patience = 0;
          if (a.patience > (this.rain ? T_RAIN_PATIENCE : PATIENCE)) { a.mode = 'graze'; a.eatT = 0; a.patience = 0; }
          // Regen: ab und zu stapft sie zu einer Pfütze (nur Bewegung, dabei nicht bereit)
          else if (this.rain && canWalk && a.patience === 0 && (a.puddleT = (a.puddleT ?? 3 + Math.random() * 5) - dt) <= 0) {
            a.puddleT = T_RAIN_PUDDLE[0] + Math.random() * (T_RAIN_PUDDLE[1] - T_RAIN_PUDDLE[0]);
            const p = this.rain.puddles.filter((q) => q !== a.puddle && this.rain.fill(q) > 0.5 && dist(q, a) < 320
              && Math.abs(this.elev(q.x, q.y) - ae) < 4).sort((p1, p2) => dist(p1, a) - dist(p2, a))[0];
            if (p) { a.mode = 'puddle'; a.puddle = p; a.spot = { x: p.x + (a.x < p.x ? -1 : 1) * 22 * p.size, y: p.y - 2 }; a.stuckT = 0; }
          }
        }
      }
    } else if (a.mode === 'alarm') {
      // alarmbereit: Hals lang, schaut Ivy an. Kommt sie (nach der Schonzeit) weiter heran: Panzer (sanfter Fang weg);
      // bleibt sie stehen oder geht weg, läuft der Ring ab und sie macht weiter, wo sie war
      this.faceTo(a, g, true);
      a.warnT += dt;
      const moving = g.still < 0.15;
      if (a.warnT <= ISL_GRACE) a.warnD = Math.min(a.warnD, dG);
      else if (this.phase === 'play' && !busy && moving && dG < a.warnD - 6) { this.tortoiseHide(a); }
      if (a.mode === 'alarm') {
        if (!moving || dG > a.warnD) a.alarmLeft -= dt * calmK() / T_WARN * (dG > shy * 1.4 ? 2 : 1);
        if (a.alarmLeft <= 0) {
          a.okD = dG;
          const f = a.fruit && this.fruits.includes(a.fruit) ? a.fruit : null;
          if (a.warnFrom === 'goto' && f) a.mode = 'goto';
          else { if (a.fruit) { a.fruit.eater = null; a.fruit = null; } a.mode = a.warnFrom === 'puddle' && a.puddle ? 'puddle' : 'rest'; }
        }
      }
    } else if (a.mode === 'puddle') {
      if (near(shy)) this.tortoiseWarn(a);
      else if (smell()) a.mode = 'rest';
      else {
        const v = this.step(a, a.spot, T_WALK * dt);
        if (v > 0) { a.moving = true; this.walkFrames(a, v, dt); a.stuckT = 0; }
        else if ((a.stuckT = (a.stuckT || 0) + dt) > 1) a.mode = 'rest';
        if (dist(a, a.spot) < 0.5) { a.mode = 'rest'; a.mirror = a.puddle.x > a.x; a.moving = false; }
      }
    } else if (a.mode === 'hidden') {
      a.calmT = dG > SHY + 12 ? a.calmT + dt * calmK() : 0;
      a.calmNeed = smell() ? CALM * 0.5 : CALM;
      if (a.calmT > a.calmNeed && !(a.scaredT > 0)) a.mode = 'rest';
    } else if (a.mode === 'goto') {
      const f = a.fruit;
      if (!f || !this.fruits.includes(f)) { a.fruit = null; a.mode = 'rest'; }
      else if (near((this.isQuiet() ? SHY_WALK * 0.55 : SHY_WALK) * see)) this.tortoiseWarn(a);
      else {
        // Platz neben der Frucht (der Kopf soll an der Frucht sein), einmal festgelegt: von links kommend steht sie links
        if (!a.spot) {
          const side = a.x < f.x ? -1 : 1, at = (k) => ({ x: f.x + k * 27 * CS, y: f.y - 2 });
          // liegt die Seite an einer Kante (dort darf sie nicht hin), die andere Seite der Frucht
          a.spot = this.height && this.badSpot(at(side).x, at(side).y) && !this.badSpot(at(-side).x, at(-side).y) ? at(-side) : at(side);
          a.bestD = dist(a, a.spot); a.progT = 0;
        }
        if (!canWalk) this.faceTo(a, f);
        else {
          const end = onRamp ? this.rampEnd(a, this.elev(f.x, f.y) > this.E / 2) : null;
          const v = this.step(a, end || a.spot, T_WALK * dt, false, true);   // an Kanten seitlich entlang
          if (v > 0) { a.moving = true; this.walkFrames(a, v, dt); a.stuckT = 0; }
          else a.stuckT = (a.stuckT || 0) + dt;
          // kommt sie dem Futter 4 s lang nicht näher (oder steht 1 s), gibt sie auf und lässt diese Frucht 20 s liegen
          const d = dist(a, a.spot);
          if (d < a.bestD - 1) { a.bestD = d; a.progT = 0; } else a.progT += dt;
          if (d > 0.5 && (a.stuckT > 1 || a.progT > 4)) {
            f.eater = null; a.fruit = null; a.mode = 'rest'; a.stuckT = 0; a.skipF = f; a.skipT = 20;
          }
          if (dist(a, a.spot) < 0.5) { a.mode = 'eat'; a.eatT = 0; a.back = false; a.mirror = f.x > a.x; a.moving = false; }
        }
      }
    } else if (a.mode === 'lured') {
      // vom Lockruf angelockt: stapft auf den Ruf zu (scheut dabei nicht) und grast dort (bereit)
      if (!canWalk) this.faceTo(a, a.lureTo);
      else {
        const v = this.step(a, a.lureTo, T_WALK * 1.4 * dt);
        if (v > 0) { a.moving = true; this.walkFrames(a, v, dt); }
        if (v === 0 || dist(a, a.lureTo) < 1 || a.modeT > 9) { a.mode = 'graze'; a.eatT = 0; a.back = false; this.faceTo(a, g, true); }
      }
      a.modeT = (a.modeT || 0) + dt;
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
  // Schildkröte alarmbereit: Hals lang, faucht, Ring läuft ab (kostet nur Zeit)
  tortoiseWarn(a) {
    a.warnFrom = a.mode; a.mode = 'alarm'; a.warnT = 0; a.warnD = dist(this.girl, a); a.alarmLeft = 1; a.moving = false; a.patience = 0;
    this.faceTo(a, this.girl, true);
    if (!this.told.tortoiseAlarm && this.phase === 'play') { this.told.tortoiseAlarm = true; radio(t('tortoiseAlarm'), null, () => a.mode === 'alarm' && a.state === 'wild'); }
  }
  // Schildkröte zieht sich in den Panzer zurück: erschreckt, sanfter Fang weg
  tortoiseHide(a) {
    if (a.fruit) { a.fruit.eater = null; a.fruit = null; }
    a.mode = 'hidden'; a.calmT = 0; a.patience = 0; a.alertT = ALERT_T; a.spooked = true; a.okD = undefined;
  }

  // ---------- Zeichnen ----------
  antenna() {
    const g = this.girl;
    if (g.anim.endsWith('Back')) return { x: g.x + (g.mirror ? -26.4 : 26.4) * CS, y: g.y - 91 * CS };
    return { x: g.x + (g.mirror ? 31.5 : -31.5) * CS, y: g.y - 93 * CS };
  }
  headOf(a, back) {
    const [hx, hy] = back ? a.S.head.back : a.S.head.front;
    const k = CS * (a.size || 1);
    return { x: a.x + (a.mirror ? -hx : hx) * k, y: a.y + hy * k };
  }

  // Bild eines Tiers; seltene und epische Varianten haben eigene Bögen (dodoE1-walk statt dodo-walk)
  animalFrame(a) {
    const r = this.animalFrameBase(a);
    if (a.vk !== a.sp && r[0].startsWith(a.sp + '-')) {
      const k = a.vk + r[0].slice(a.sp.length);
      if (this.S[k]) r[0] = k;
    }
    return r;
  }

  animalFrameBase(a) {
    const sp = a.sp;
    if (a.fam && a.state === 'wild' && this.familiar) return this.familiar.frame(a);
    if (a.lab && a.state === 'wild') { const fr = this.lab.frame(a); if (fr) return a.lookBack && !a.moving && this.S[fr[0] + 'Look'] ? [fr[0] + 'Look', fr[1]] : fr; }   // Kopf schaut zurück
    if (a.cargoEat) return [`${sp}-graze`, (this.time_ - (a.cargoEatAt ??= this.time_)) * FPS];   // frisst auf der Lastenplattform
    if (sp === 'mammoth') return this.herds.frame(a);
    if (sp === 'rhino') return this.rhinos.frame(a);
    if (sp === 'auk') return this.auks.frame(a);
    if (sp === 'deer') return this.deers.frame(a);
    if (sp === 'duck') return this.ducks.frame(a);
    if (sp === 'pika') return this.pikas.frame(a);
    if (sp === 'smilodon') return this.cats.frame(a);
    if (sp === 'teratorn') return this.teratorns.frame(a);
    if (sp === 'kangaroo' && a.rooTest && ROO_ANIM && !a.moving) return [`kangaroo-${ROO_ANIM}`, this.time_ * FPS];
    if (sp === 'kangaroo' && !a.rooTest && a.state === 'wild') return this.roos.frame(a);
    if (sp === 'quinkana' && a.state === 'wild') return this.crocs.frame(a);
    if (sp === 'megalania' && a.state === 'wild') return this.monitors.frame(a);
    if (sp === 'meiolania' && a.state === 'wild') return this.horns.frame(a);
    if (sp === 'thylacine' && a.state === 'wild') return this.thylacines.frame(a);
    if (sp === 'echidna' && a.state === 'wild') return this.echidnas.frame(a);
    if (sp === 'parakeet' && (a.state === 'wild' || a.state === 'follow')) return this.parakeets.frame(a);
    if (sp === 'thunderbird' && a.state === 'wild') return this.thunderbirds.frame(a);
    if (a.riding || a.rideHop) return [`${sp}-idle`, this.time_ * FPS + 9 * a.i];   // reitet auf der Hornschildkröte
    if (a.state === 'joy') return [`${sp}-joy`, Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return [`${sp}-call`, a.callT * FPS];
    // nachts Schlafende: stillstehendes Bild (noch keine eigenen Schlafbilder), dazu „z“ über dem Kopf (drawSleep)
    if (this.asleep(a) && sp !== 'tortoise') return [sp === 'lemur' ? 'lemur-cling' : `${sp}-idle`, 0];
    if (sp === 'flyingfox') {
      const fr = this.time_ * FPS + 13 * a.i;
      if (a.mode === 'fly' && a.state === 'wild') return [a.back ? 'flyingfox-flyBack' : 'flyingfox-fly', fr * 1.3];
      if (a.state === 'follow') {
        // hinterher: kurz flattern, dann lange gleiten (sonst ist das Geflatter in der Schlange zu unruhig)
        const c = (this.time_ + a.i * 0.7) % 2.6, back = a.back ? 'Back' : '';
        return c < 0.5 ? [`flyingfox-fly${back}`, c * FPS * 1.2] : [`flyingfox-glide${back}`, fr];
      }
      if (a.mode === 'sleep') return [a.lureT > 0 || this.isNight || a.agT > 0 ? 'flyingfox-sniff' : this.rain ? 'flyingfox-sleepRain' : 'flyingfox-sleep', fr];   // nachts wach
      if (a.mode === 'wake') return ['flyingfox-sniff', fr];
      if (a.mode === 'eat') return ['flyingfox-eat', fr];
      if (a.mode === 'quarrel') return ['flyingfox-quarrel', fr];
      return ['flyingfox-rest', fr];
    }
    if (sp === 'dodo' && a.peckT > 0) return ['dodo-eat', (0.6 - a.peckT) * FPS];
    if (sp === 'dodo' && a.state === 'wild' && a.mode === 'eat') return ['dodo-eat', this.time_ * FPS + 7 * a.i];
    if (sp === 'skink' && a.state === 'wild' && a.mode === 'doze') return ['skink-doze', this.time_ * FPS + 11 * a.i];
    if (sp === 'rail' && a.state === 'wild') {
      if (a.mode === 'sprint') return [a.back ? 'rail-runBack' : 'rail-run', a.walkAcc];
      if (a.mode === 'hide') return ['rail-hide', this.time_ * FPS + 37 * a.i];
      if (a.mode === 'pant') return ['rail-pant', this.time_ * FPS * 1.2];
    }
    if (sp === 'lemur') {
      if (a.state === 'wild') {
        if (a.mode === 'up') return ['lemur-cling', this.time_ * FPS + 19 * a.i];
        if (a.mode === 'down') return ['lemur-climb', 11 - (Math.floor(a.walkAcc) % 12)];   // rückwärts: hinunter
        if (a.mode === 'refuse') return a.modeT < 0.5 ? ['lemur-climb', 11 - (Math.floor(a.walkAcc) % 12)] : ['lemur-cling', this.time_ * FPS * 2];
        if (a.mode === 'climb') return ['lemur-climb', a.walkAcc];
        if (a.mode === 'seat') return ['lemur-wary', this.time_ * FPS + 7 * a.i];
      }
      if (a.moving) return [a.back ? 'lemur-walkBack' : 'lemur-walk', a.walkAcc];
    }
    if (sp === 'parrot') {
      const fr = this.time_ * FPS + 13 * a.i, back = a.back ? 'Back' : '';
      if (a.state === 'follow') return [`parrot-fly${back}`, fr * 0.8];
      if (a.mode === 'screech') return ['parrot-screech', Math.min(23, a.modeT * FPS)];
      if (a.mode === 'guard') return ['parrot-guard', fr];
      if (a.mode === 'fly' || a.mode === 'round') return [`parrot-fly${back}`, fr * 1.2];
      if (a.mode === 'low') return a.modeT < 1.6 && a.heard ? ['parrot-chatter', a.modeT * FPS] : ['parrot-idleGround', fr];
      return [a.back ? 'parrot-idleBack' : 'parrot-idle', fr];
    }
    if (sp === 'hippo' && a.state === 'wild') {
      const fr = this.time_ * FPS + 11 * a.i;
      if (a.mode === 'float' || a.mode === 'under') return ['hippo-float', fr];
      if (a.mode === 'swimOut' || a.mode === 'swimIn') return ['hippo-swim', fr];
      if (a.mode === 'dive') return ['hippo-dive', Math.min(11, a.modeT * 15)];
      if (a.mode === 'graze') return ['hippo-graze', fr];
      if (a.mode === 'sniff') return ['hippo-sniff', fr];
      if (a.mode === 'startle') return ['hippo-startle', Math.min(11, a.modeT * FPS)];
      if (a.mode === 'alarm') return ['hippo-alarm', fr];
      if (a.mode === 'flee') return [a.back ? 'hippo-runBack' : 'hippo-run', a.walkAcc];
    }
    if (sp === 'tortoise' && a.state === 'wild') {
      if (a.hideT > 0.01) return ['tortoise-hide', Math.round(a.hideT * 11)];
      if (a.mode === 'alarm') return ['tortoise-alarm', Math.min(23, (a.warnT || 0) * FPS)];
      if (a.mode === 'eat' || a.mode === 'graze') return ['tortoise-eat', this.time_ * FPS];
    }
    if (a.moving) return [`${sp}-${a.back ? 'walkBack' : 'walk'}`, a.walkAcc];
    return [`${sp}-${a.back ? 'idleBack' : 'idle'}`, this.time_ * FPS + 17 * a.i];
  }

  draw(dt) {
    const H = this.liftH;
    const g = this.girl;
    const lifted = this.phase === 'descend' || this.phase === 'rise' || this.phase === 'done';
    // sink: Watfährte, Ivy steht bis zu den Knien im Wasser (Bild tiefer, unten abgeschnitten; src/fishing.js sink)
    const sink = this.fishing ? this.fishing.sink() : 0;
    const off = (p) => (p === this.girl && this.robo.girlH != null ? -this.robo.girlH : (lifted && this.inLift(p, 1.05) ? H : 0) - this.elev(p.x, p.y) + (p === this.girl ? sink : 0));   // girlH: auf dem Hover-Hörnchen

    // Palmen im Wind
    const wf = Math.floor(this.time_ * 8) % 24;
    for (const p of this.palms) p.setFrame((wf + p.phase) % 24);
    // Kronen wiegen sich: langsames Schwingen um den Astansatz, dazu ab und zu eine Böe, die über die Karte zieht (nur sichtbare)
    if (this.crowns.length) {
      const cam = this.cameras.main.worldView, t = this.time_;
      for (const c of this.crowns) {
        if (c.x < cam.x - 120 || c.x > cam.right + 120 || c.y < cam.y - 60 || c.y > cam.bottom + 200) continue;
        const gust = Math.max(0, Math.sin(t * 0.35 - c.x * 0.0015)) ** 4;
        c.setAngle((Math.sin(t * 1.1 + c.ph) * 0.9 + Math.sin(t * 2.3 + c.ph * 1.7) * 0.3 + gust * 1.6) * c.amp);
      }
    }

    // Baumkronen vor Ivy oder einem Tier in ihrer Nähe werden durchsichtig (sonst verschwindet man im dichten Wald)
    if (this.trees.length) {
      const pts = [g, ...this.animals.filter((a) => a.state !== 'gone' && a.seen > 0.01 && dist(a, g) < 420)];
      for (const tr of this.trees) {
        const b = tr.base;
        if (Math.abs(b.x - g.x) > 700 || Math.abs(b.y - g.y) > 500) { if (tr.alpha !== 1) tr.setAlpha(1); continue; }
        const hid = pts.some((p) => p.y < b.y - 3 && p.y > b.y - 170 && Math.abs(p.x - b.x) < 56);
        tr.setAlpha(tr.alpha + ((hid ? 0.35 : 1) - tr.alpha) * Math.min(1, dt * 6));
      }
    }

    // Aufzug
    this.liftShadow.setAlpha(Math.max(0, 1 + H / 330));
    this.liftBack.setY(LIFT.y + H);
    this.liftFront.setY(LIFT.y + H);
    // Rampe: hochgeklappt gehört sie zur Reling (vorn), offen liegt sie flach auf dem Boden unter den Figuren
    this.liftRamp.setFrame(Math.round(this.ramp * 11)).setY(LIFT.y + H).setDepth(this.ramp > 0.6 ? -8e4 : LIFT.y + LIFT_H);

    // Früchte (springen beim Hinlegen kurz auf)
    for (const f of this.fruits) {
      const age = this.time_ - f.born;
      const hop = f.fallen && age < 0.42 ? -70 * (1 - (age / 0.42) ** 2) : f.fallen && age < 0.62 ? -6 * Math.sin(Math.PI * (age - 0.42) / 0.2) : !f.mag && age < 0.3 ? -8 * Math.sin(Math.PI * age / 0.3) : 0;   // Fallobst fällt aus der Palme (src/lab.js fallCheck)
      const fe = this.elev(f.x, f.y);
      if (!f.fish) f.img.setFrame(f.bites);
      f.img.setVisible(!(f.bat && (f.bat.mode === 'eat' || f.bat.mode === 'quarrel'))).setPosition(f.x, f.y - fe + hop).setDepth(fe > 0 ? f.y + 33 * fe / this.E : f.y - 1);
    }

    // Forscherin
    const girlKey = `${this.gk}-${g.anim}`;
    this.show(g.img, girlKey, g.frame, g.mirror);
    this.at(g.img, g.x, g.y + off(g)).setDepth(this.depthOf(g));
    if (sink > 0.5) { const m = this.S[girlKey], fr = g.img.frame, k = fr.height / m.CH; g.img.setCrop(0, 0, fr.width, Math.max(1, (m.FY - sink / CS) * k)); }
    else if (g.img.isCropped) g.img.setCrop();
    // Futterbeutel in der vorderen Hand, immer wenn es Futter gibt (Hand-Position je Bild aus dem Bau; null = Hand nicht frei)
    if (!this.carry) this.carry = this.add.image(0, 0, 'fx-carry-food', 0).setScale(CS / this.RES);
    const carryKey = 'fx-carry-food';
    const sh = this.S[girlKey], hand = this.skills.has('food') && !(this.endling && this.endling.torch) && sh.hands && sh.hands[((Math.floor(g.frame) % sh.N) + sh.N) % sh.N];
    this.carry.setVisible(!!hand && this.phase !== 'done');
    if (hand) {
      const m = this.S[carryKey];
      this.carry.setOrigin(m.FX / m.CW, m.FY / m.CH).setFlipX(g.mirror)
        .setPosition(g.x + (g.mirror ? -hand[0] : hand[0]) * CS, g.y + off(g) + hand[1] * CS).setDepth(this.depthOf(g) + 0.01);
    }

    // Leise-Sohlen: eigene Ebene über ihr, nur solange sie schleicht (grün)
    if (!this.shoes) this.shoes = this.add.image(0, 0, `${this.gk}-shoes-idle`, 0).setScale(CS / this.RES);
    const wearSoles = this.isQuiet() && this.phase !== 'done';
    this.shoes.setVisible(wearSoles);
    if (wearSoles) {
      this.show(this.shoes, `${this.gk}-shoes-${g.anim}`, g.frame, g.mirror);
      this.at(this.shoes, g.x, g.y + off(g)).setDepth(this.depthOf(g) + 0.005).setTint(SOLE_TINT[this.solesState()]);
    }

    // Ausdauer: kleiner Balken unter ihren Füßen, nur solange er nicht voll ist (grün, leer gelaufen rot bis STAMINA_MIN)
    if (!this.staminaG) this.staminaG = this.add.graphics();
    const sg = this.staminaG.clear();
    if (this.stamina < 1 && this.phase === 'play') {
      const w = 34, h = 5, x = g.x - w / 2, y = g.y + off(g) + 9;
      sg.setDepth(this.depthOf(g) + 0.02);
      sg.fillStyle(0x2C3A44, 0.45).fillRoundedRect(x - 1, y - 1, w + 2, h + 2, 3);
      sg.fillStyle(this.tired ? 0xD9573F : 0x4FAE5E, 1).fillRoundedRect(x, y, Math.max(2, w * this.stamina), h, 2);
    }

    this.drawPouch(g, off);
    this.scan.draw(off(g));             // kleine Holotafel über dem Handgelenk (Arm-Scan)

    // Robo-Papagei auf der Schulter oder in der Luft
    this.robo.draw(off(g), off);
    this.scan.hide();                   // Arm-Scan: in der Nahaufnahme ist Ivy selbst nicht zu sehen

    // Tiere
    this.cargo.draw();                  // Lastenplattformen (setzt auch die Höhe der Tiere darauf)
    this.seeThrough(g, dt);
    for (const a of this.animals) {
      // Tiere nur von vorn (Rückansichten sahen meist nicht gut aus): von hinten = Vorderbild, andersherum gespiegelt
      if (a.back) { a.back = false; a.mirror = !a.mirror; }
      const [key, fr] = this.animalFrame(a);
      a.key = key;
      // Flusspferd im Wasser: Schwimmbilder gibt es nur von vorn; nach hinten (back) gilt die Spiegelung der Rückansicht,
      // dann schwämme es rückwärts (Andre 10. Dezember 2026). Also wie von vorn spiegeln.
      const frontOnly = a.back && (key.endsWith('-swim') || key.endsWith('-float') || key.endsWith('-dive'));
      this.show(a.img, key, fr, frontOnly ? !a.mirror : a.mirror);
      // Skink im Regen schaut erst aus dem Loch: nur der Kopf ist zu sehen (Bild vorn = links, gespiegelt rechts)
      if (a.sp === 'skink' && a.mode === 'peek' && a.state === 'wild') {
        const m = this.S[key], w = (m.FX - SK_PEEK_HEAD) * this.RES;
        a.img.setCrop(0, 0, w, m.CH * this.RES);
      } else if (a.img.isCropped) a.img.setCrop();
      // Ralle im Gras (geduckt, hechelnd, eingekesselt): hinter dem Büschel ihrer Kachel, nur Haube und Schnabel schauen heraus
      const inGrass = a.sp === 'rail' && a.state === 'wild' && a.mode !== 'sprint' && this.tallAt(a.x, a.y) ? -6 : 0;
      this.at(a.img, a.x, a.y + off(a) - a.lift).setDepth(this.depthOf(a) + inGrass + (a.sp === 'teratorn' && a.lift > 40 ? 5e4 : a.lift ? 0.6 : 0)).setVisible(a.seen > 0.01 && a.state !== 'gone' && a.state !== 'aboard').setAlpha(Math.min(1, a.seen) * (1 - (1 - THRU_ALPHA) * (a.thru || 0)));
      // beim Rausschauen steckt der Körper im Loch: Bild nach hinten schieben, damit der Kopf genau im Loch sitzt
      if (a.img.isCropped && a.sp === 'skink') a.img.x += (a.mirror ? -1 : 1) * 22 * a.img.scaleX * this.RES;
      this.drawWideEyes(a, key, fr, frontOnly ? !a.mirror : a.mirror);
    }
    if (this.robo.dress) this.robo.dress();   // Schlange auf dem Hover-Hörnchen
    if (this.young) this.young.draw(off);
    this.drawMonkeys();
    this.dingos.draw();
    this.cockatoos.draw();
    this.monitors.draw();
    this.crocs.draw(off);
    this.drawBatShade();
    this.drawNoise(dt);
    this.lineNoise.draw(dt);
    this.drawAlerts();
    this.drawParrotNap();
    this.placePops();
    this.updateChain();
    this.drawScent();
    if (this.isNight) this.drawSleep(off);
    // Futterblase über dem Kopf: zeigt, warum ein Tier losläuft (Dodo, Makak)
    for (const a of [...this.animals, ...(this.monkeys || [])]) {
      if (!(a.bubbleT > 0)) continue;
      const h = a.bubbleAt ? a.bubbleAt() : this.headOf(a, a.back);
      const pop = Math.min(1, a.bubbleT / 0.3);
      this.fx(a.bubbleKey || foodBubble(this.cfg), 0, h.x + 3 * CS, h.y + (a.bubbleAt ? 0 : off(a) - (a.lift || 0)) - 8 * CS, false, pop);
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
        if (ci >= 3 && ci < 21 && !a0.yawn) this.fx(S.arcsKey, ci - 3, a.x + S.arcs[0] * CS * sgn, a.y + S.arcs[1] * CS, a.mirror);
        if (a0.fogNote && ci >= 2) this.fx(S.noteKey, ci - 2, a.x + S.note[0] * CS * sgn, a.y + S.note[1] * CS);   // Nebel: Ruf mit Note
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
      this.fx(S.ringKey, Math.floor((this.recProgress[a.sp] || 0) * 24), a.x + S.ring[0] * CS * (a.mirror ? 1 : -1), a.y + off(a) - (a.lift || 0) + S.ring[1] * CS,
        false, 0.55 + 0.45 * Math.sin(this.time_ * 5));
    }
    if (s && s.type === 'record' || (s && s.type === 'note' && s.t * FPS < 8)) {
      const a = s.a, S = a.S;
      const al = s.type === 'note' ? 1 - s.t * FPS / 8 : 1;
      this.fx(S.ringKey, Math.floor((this.recProgress[a.sp] || 0) * 24), a.x + S.ring[0] * CS * (a.mirror ? 1 : -1), a.y + off(a) - (a.lift || 0) + S.ring[1] * CS, false, al);
    }
    if (s && s.type === 'note' && s.t * FPS < 24) this.fx(s.a.S.noteKey, s.t * FPS, ant.x, ant.y - 14 * CS);
    // unter dem Papageienbaum vorspielen: Ringe aus der Antenne und die Note der Art, deren Ruf sie abspielt
    if (s && s.type === 'perform') {
      const k = s.t * FPS;
      this.fx('fx-rings', k % 24, ant.x, ant.y);
      if (s.sp && k < 24) this.fx(SPECIES[s.sp].noteKey, k, ant.x, ant.y - 14 * CS);
    }
    this.drawParrotFx(off);
    if (s && s.type === 'catch') {
      const k = s.t * FPS;
      if (k >= 3 && k < 27) this.fx('fx-rings', k - 3, ant.x, ant.y);
    }

    // dezente Kette am Boden: sie → 1. Tier → 2. Tier …
    const fade = this.phase === 'rise' ? Math.max(0, 1 - this.phaseT / 0.64) : this.phase === 'done' ? 0 : 1;
    if (fade > 0 && this.followers.length && !this.followers.some((a) => this.robo.carries && this.robo.carries(a))) {
      const chain = [g, ...this.followers];
      for (let i = 0; i + 1 < chain.length; i++) {
        const a = chain[i], b = chain[i + 1];
        this.chain({ x: a.x, y: a.y - 2 + off(a) }, { x: b.x, y: b.y - 2 + off(b) }, fade);
      }
    }

    for (let i = this.fxUsed; i < this.fxPool.length; i++) this.fxPool[i].setVisible(false);

    // Kamera folgt ihr (nicht während der Aufzug hochfährt)
    if (this.camFocus) {                 // kleine Szene (Höhlenbärin, src/caveBear.js): die Kamera zeigt etwas anderes, sanfter
      this.camTarget.x += (this.camFocus.x - this.camTarget.x) * Math.min(1, dt * 1.6);
      this.camTarget.y += (this.camFocus.y - this.camTarget.y) * Math.min(1, dt * 1.6);
    } else if (this.phase === 'play' || this.phase === 'descend' || this.phase === 'open') {
      this.camTarget.x += (g.x - this.camTarget.x) * Math.min(1, dt * 4);
      this.camTarget.y += (g.y - 40 * CS - this.camTarget.y) * Math.min(1, dt * 4);
    }
    this.cameras.main.centerOn(this.camTarget.x, this.camTarget.y);
    this.scan.camera(this.cameras.main);   // Arm-Scan: Zoom auf die kleine Tafel
  }

  // Nacht: kleine „z“ steigen über schlafenden Tieren auf (über der Dunkelheit, wie die Noten)
  drawSleep(off) {
    if (!this.zG) this.zG = this.add.graphics().setDepth(9e4);
    const G = this.zG, t = this.time_;
    G.clear();
    const sleepers = this.animals.filter((a) => this.asleep(a) && a.seen > 0.5).map((a) => {
      const S = a.S, sgn = a.mirror ? 1 : -1;
      return { x: a.x + S.note[0] * CS * sgn, y: a.y + off(a) - (a.lift || 0) + S.note[1] * CS + 10 * CS, i: a.i };
    });
    for (const m of this.monkeys || []) if (!m.lemur && m.drawX !== undefined) sleepers.push({ x: m.drawX, y: m.drawY - 30 * CS, i: 7 });
    for (const p of sleepers) {
      for (let j = 0; j < 2; j++) {
        const k = ((t * 0.45 + p.i * 0.37 + j * 0.5) % 1), sz = (3 + 2.5 * k) * CS, al = Math.sin(Math.PI * k) * 0.9;
        const x = p.x + 6 * CS * k + Math.sin(t * 2 + j) * 1.5, y = p.y - 16 * CS * k;
        G.lineStyle(1.6 * CS, 0xEAF2FF, al).beginPath();
        G.moveTo(x - sz, y - sz); G.lineTo(x + sz, y - sz); G.lineTo(x - sz, y + sz); G.lineTo(x + sz, y + sz); G.strokePath();
      }
    }
  }

  // ---------- Leben auf der Karte (nicht fangbar, nur Stimmung) ----------
  // Wellen an der Küste, Schmetterlinge an den Blumen, Mückenschwärme an Büschen, ab und zu ein Zug Seevögel
  setupLife() {
    const N = this.N, isL = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N && this.land[tx * N + ty] === 1;
    const iso = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
    // Küstenkanten: jede Landkachel-Seite zum Wasser, mit Richtung nach außen
    const SIDES = [[1, 0, [32, 0], [0, 16]], [0, 1, [-32, 0], [0, 16]], [-1, 0, [0, -16], [-32, 0]], [0, -1, [0, -16], [32, 0]]];
    this.coast = [];
    // Eiszeit: kein Meer; Wasser gibt es nur im Teich (isl.pond), Küste und Flachwasser nur dort
    const pond = this.isl.edge ? new Set((this.isl.pond || []).map(([a, b]) => a * 1000 + b)) : null;
    const wet = (tx, ty) => (pond ? pond.has(tx * 1000 + ty) : !isL(tx, ty));
    this.pondTiles = (this.isl.pond || []).map(([a, b]) => { const c = iso(a, b); return { x: c.x, y: c.y + 10 }; });
    for (let tx = 0; tx < N; tx++) for (let ty = 0; ty < N; ty++) {
      if (!isL(tx, ty)) continue;
      const c = iso(tx, ty);
      for (const [dx, dy, a, b] of SIDES) {
        if (!wet(tx + dx, ty + dy)) continue;
        const o = iso(tx + dx, ty + dy), ol = Math.hypot(o.x - c.x, o.y - c.y);
        this.coast.push({ x1: c.x + a[0], y1: c.y + a[1] + 10, x2: c.x + b[0], y2: c.y + b[1] + 10,
          ox: (o.x - c.x) / ol, oy: (o.y - c.y) / ol, ph: (c.x * 0.004 + c.y * 0.006) % 1 });
      }
    }
    // Flachwasser-Kacheln: Wasser mit Land daneben (auch schräg), als Rauten wie die Kacheln
    this.shallow = [];
    for (let tx = -3; tx < N + 3; tx++) for (let ty = -3; ty < N + 3; ty++) {
      if (!wet(tx, ty)) continue;
      let near = false;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (isL(tx + a, ty + b)) near = true;
      if (near) { const c = iso(tx, ty); this.shallow.push({ x: c.x, y: c.y + 10 }); }
    }
    // Fluss: Kacheln mit Strömung (Richtung, Weg ab der Quelle, Tempo); unter den Brücken auch Flachwasser
    this.flow = (this.isl.flow || []).map((q, i) => ({ ...q, y: q.y + 10, h: (i * 0.618) % 1 }));
    for (const q of this.flow) if (q.u) this.shallow.push({ x: q.x, y: q.y });
    this.waves = this.add.graphics().setDepth(-1.1e5);          // unter dem Boden: reicht nie aufs Land
    this.shallowCol = parseInt((this.isl.shallow || '#56B2A9').slice(1), 16);
    this.deepCol = parseInt((this.isl.deep || '#3A968F').slice(1), 16);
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
    this.nextDevil = 5; this.devils = [];   // Staubteufel (nur Australien)
  }

  drawLife(dt) {
    const t = this.time_, view = this.cameras.main.worldView, pad = 80;
    const inView = (x, y) => x > view.x - pad && x < view.right + pad && y > view.y - pad && y < view.bottom + pad;
    // Flachwasser: heller Saum am Ufer, dessen Rand zum dunklen Wasser sanft vor- und zurückgeht. Die Phase wandert
    // entlang der Küste, so laufen die Wellen am Ufer entlang. Gezeichnet unter dem Boden, also nie auf dem Land.
    // Jede Flachwasser-Raute wächst und schrumpft sanft (kantig wie die Kacheln); die Phase wandert die Küste entlang.
    const w = this.waves; w.clear();
    if (this.pondTiles.length) {                                // Teich auf Karten ohne Meer: tiefes Wasser selbst zeichnen
      w.fillStyle(this.deepCol, 1);
      for (const q of this.pondTiles) if (inView(q.x, q.y)) w.fillPoints([{ x: q.x, y: q.y - 17 }, { x: q.x + 34, y: q.y }, { x: q.x, y: q.y + 17 }, { x: q.x - 34, y: q.y }], true);
    }
    w.fillStyle(this.shallowCol, 1);
    for (const q of this.shallow) {
      if (!inView(q.x, q.y)) continue;
      const k = 1.12 + 0.1 * Math.sin(Math.PI * 2 * (t / 3.4) - q.x * 0.012 - q.y * 0.02);   // nie kleiner als die Kachel: keine Fugen
      w.fillPoints([{ x: q.x, y: q.y - 16 * k }, { x: q.x + 32 * k, y: q.y }, { x: q.x, y: q.y + 16 * k }, { x: q.x - 32 * k, y: q.y }], true);
    }
    // Fluss: helle Strömungsstreifen ziehen flussabwärts. Das Muster hängt am Weg ab der Quelle (s), so laufen die Streifen
    // von Kachel zu Kachel weiter; jeder blendet am Ende seiner Strecke aus und vorn wieder ein. Schmal = schneller.
    // Dazu ein dunklerer Schimmer quer zur Strömung (tiefere Rinnen). Alles unter dem Boden, also nie auf dem Ufer.
    if (this.flow.length) {
      const LAM = 46;
      for (const q of this.flow) {
        if (!inView(q.x, q.y)) continue;
        const v = FLOW_SPEED * Math.min(1.5, q.v), nx = -q.fy, ny = q.fx;
        for (let k = 0; k < 3; k++) {
          const side = ((q.h + k * 0.37) % 1 - 0.5) * 34;
          const ph = (((t * v - q.s) / LAM + k / 3 + q.h * 0.5) % 1 + 1) % 1;
          const d = (ph - 0.5) * LAM, len = 7 + 5 * Math.sin(Math.PI * ph);
          const cx = q.x + q.fx * d + nx * side, cy = q.y + q.fy * d + ny * side * 0.5;
          w.lineStyle(k === 2 ? 1.2 : 1.8, k === 2 ? this.deepCol : 0xD8F0E6, (k === 2 ? 0.35 : 0.55) * Math.sin(Math.PI * ph));
          w.beginPath(); w.moveTo(cx - q.fx * len, cy - q.fy * len);
          w.lineTo(cx + nx * 1.5, cy + ny * 0.8); w.lineTo(cx + q.fx * len, cy + q.fy * len); w.strokePath();
        }
      }
    }
    // Quelle: am Felsspalt sprudelt Schaum heraus und treibt auseinander, flussabwärts
    const sp = this.isl.spots && this.isl.spots.spring;
    if (sp && inView(sp.x, sp.y)) {
      const ux = sp.ox * 0.894, uy = 0.447;
      for (let k = 0; k < 9; k++) {
        const ph = (t / 1.4 + k / 9) % 1, side = Math.sin(k * 2.7) * 9 * (0.4 + ph);
        const d = 8 + ph * 34, x = sp.x + ux * d - uy * side * sp.ox, y = sp.y + 6 + uy * d + Math.abs(ux) * side * 0.5;
        w.fillStyle(0xEFF9F4, 0.75 * (1 - ph)).fillCircle(x, y, 1.6 + ph * 3.2);
      }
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
    // Staubteufel (Australien): ab und zu dreht sich irgendwo in Sichtweite ein Wirbel aus Staub, zieht langsam über die Ebene
    // und fällt wieder in sich zusammen. Nur Stimmung: Tiere und Ivy beachten ihn nicht.
    if (this.isl.biome === 'australia' && this.S['fx-dustdevil']) {
      this.nextDevil -= dt;
      if (this.nextDevil <= 0 && this.phase === 'play' && this.devils.length < 2) {
        this.nextDevil = (16 + Math.random() * 18) * [1, 0.75, 0.45][this.dry || 0];   // in der Glut öfter
        const gl = this.girl;
        for (let n = 0; n < 12; n++) {
          const a = Math.random() * Math.PI * 2, d = 240 + Math.random() * 260, x = gl.x + Math.cos(a) * d, y = gl.y + Math.sin(a) * d * 0.5;
          if (!this.onLand(x, y) || this.inLift({ x, y }, 1.4)) continue;
          const dir = Math.random() * Math.PI * 2, sp = 18 + Math.random() * 16, k = 0.8 + Math.random() * 0.5;
          const img = this.add.image(x, y, 'fx-dustdevil', 0).setOrigin(45 / 90, 140 / 150).setScale(CS * k / this.RES).setAlpha(0);
          this.devils.push({ x, y, vx: Math.cos(dir) * sp, vy: Math.sin(dir) * sp * 0.5, age: 0, life: 8 + Math.random() * 5, ph: Math.random() * 6, img });
          break;
        }
      }
      for (const d of this.devils) {
        d.age += dt;
        d.x += (d.vx + Math.sin(t * 0.9 + d.ph) * 10) * dt; d.y += (d.vy + Math.cos(t * 0.7 + d.ph) * 5) * dt;
        if (!this.onLand(d.x, d.y)) d.life = Math.min(d.life, d.age + 1.2);   // am Wasser oder am Rand verpufft er
        const a = Math.max(0, Math.min(1, d.age / 1.4, (d.life - d.age) / 1.8));
        d.img.setPosition(d.x, d.y).setDepth(d.y).setAlpha(0.9 * a).setScale(this.devilK(d, a)).setFrame(Math.floor(t * 14 + d.ph * 3) % 12);
      }
      this.devils = this.devils.filter((d) => { if (d.age < d.life) return true; d.img.destroy(); return false; });
    }
    // Seevögel: ab und zu zieht ein kleiner Schwarm hoch über die Insel, mit Schatten am Boden
    this.nextFlock -= dt;
    if (this.nextFlock <= 0 && this.phase === 'play' && !this.fog && !this.isNight && !this.isl.edge) {   // Seevögel nur am Meer   // im Nebel keine Möwen (sie flögen über dem Nebel)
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

  // Staubteufel: wächst beim Entstehen von unten auf, schrumpft beim Zerfallen etwas in die Breite
  devilK(d, a) { const k = d.k0 || (d.k0 = d.img.scaleY); return k * (0.55 + 0.45 * a); }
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

  // Begrüßung: auf der Testkarte die feste der Karte, im Durchlauf ihre erste Zeile und dann die Tiere dieser Lichtung
  introText() {
    const fixed = t(this.cfg.intro);
    if (!this.card) return fixed;
    // die Zeile zum Kartentyp („Ein Fluss, Ivy! …“) nur beim ersten Mal, danach nur noch, wer hier lebt (Andre, 9. Dezember 2026)
    const lines = t('introRun', fixed[0], this.totals);
    if (!tellOnce('map_' + this.cfg.intro)) lines.shift();
    if (this.card.reward === 'rare') lines.push(t('introRunRare', this.card.tier));
    return lines;
  }

  // Durchlauf abbrechen: Rückfrage (das Spiel steht still), dann sofort in die Zuflucht. Die Tiere dieser Lichtung bleiben hier.
  askAbort() {
    if (!this.card || this.asking || !this.scene.isActive()) return;
    this.asking = true;
    this.target = null; this.route = [];
    this.scene.pause();
    askAbort(true, () => {
      this.asking = false;
      clearRadio();
      this.scene.start('jump', { dir: 'home' });   // Heimfliegen: Zeitsprung zurück in die Gegenwart
    }, () => { this.asking = false; this.scene.resume(); this.input.keyboard.resetKeys(); });
  }

  endlingCaught() { return !!(this.endling && this.endling.spots && this.endling.given && this.endling.aboard); }
  // Er hat Ivy sein Ei gegeben (plan.md 4.8): Schnitt (abblenden), Ivy und das Ei stehen schon auf der Plattform, es geht hoch
  endlingCut() {
    if (this.phase !== 'play') return;
    const cam = this.cameras.main, g = this.girl, L = LIFT;
    this.phase = 'cut'; this.target = null; this.route = [];
    cam.fadeOut(700, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      g.x = L.x - 12; g.y = L.y + 4; g.back = false; g.mirror = true; g.trail = [];
      this.endling.eggToLift();
      this.camTarget.x = g.x; this.camTarget.y = g.y - 40 * CS;   // die Kamera springt mit zum Aufzug
      cam.fadeIn(800, 0, 0, 0);
      this.time.delayedCall(1400, () => { this.phase = 'close'; this.phaseT = 0; });
    });
  }
  // Elefantenvogel im neuen System: alle Federn Geduld verbraucht (plan.md 4.8). Abblenden, ohne Ei heim; die geretteten
  // Tiere des Durchlaufs bleiben
  endlingFail() {
    if (this.phase !== 'play') return;
    const cam = this.cameras.main;
    this.phase = 'cut'; this.target = null; this.route = [];
    cam.fadeOut(900, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      if (this.card) finishClearing(this.rescued().map((a) => ({ sp: a.sp, variant: a.variant || null,
        tier: a.variant ? this.art.variants[a.sp][a.variant].tier : null })));
      this.scene.pause(); clearRadio();
      this.scene.start('jump', { dir: 'home' });
    });
  }
  // Endling-Ei an Bord (Andre, 8. Dezember 2026): der Durchlauf ist zu Ende, nicht mehr an Deck, sondern direkt in die Zuflucht.
  // Das Ei kommt ins Nest seines Geheges (übrige Energie verfällt). Ohne Durchlauf (?map=madagascar) wird es auch gespeichert.
  endlingHome() {
    // Höhlenbärin: ihr Junges kommt gleich mit in die Bärenhöhle der Alk-Halle (addAnimals, kein Ei; plan.md 6d.7)
    const bear = this.cfg.endling === 'bear';
    const e = this.endling, bird = [{ sp: bear ? 'bear' : 'elephantbird', variant: null, tier: (!bear && e && e.eggTier) || null, look: (!bear && e && e.eggLook) || null }];
    if (this.card) finishClearing([...this.rescued().map((a) => ({ sp: a.sp, variant: a.variant || null,
      tier: a.variant ? this.art.variants[a.sp][a.variant].tier : null })), ...bird]);
    else addAnimals(bird);
    radio(t(bear ? 'caveHome' : 'endlingHome'), () => {
      this.scene.pause(); clearRadio();
      this.scene.start('jump', { dir: 'home' }); });
  }

  // Im Durchlauf: Lichtung abschließen und die nächste wählen (türkise Tafel), nach der letzten die Schlusstafel
  nextRoute() {
    finishClearing(this.rescued().map((a) => ({ sp: a.sp, variant: a.variant || null,
      tier: a.variant ? this.art.variants[a.sp][a.variant].tier : null })), this.fishing ? this.fishing.caught : []);
    this.scene.pause();
    clearRadio();
    // weiter geht es auf der Arche (src/scenes/ArkScene.js): der Aufzug kommt im Unterdeck an, die nächste Lichtung wählt
    // man an der Reling
    if (runOver()) showRunDone(() => this.scene.start('jump', { dir: 'home' }));   // Tank leer: zurück in die Zuflucht
    else this.scene.start('ark', { section: 'hold', arrive: true, fresh: this.followers.filter((a) => !a.crew).length });   // nur die Schlange kommt mit dem Aufzug, große Tiere sind schon an Bord (src/cargo.js)
  }

  showDone() {
    const ui = document.getElementById('ui');
    const el = document.createElement('div');
    el.className = 'done';
    el.innerHTML = `<div class="shadow"></div><div class="box"></div>
      <div class="in"><h1>${t('doneTitle')}</h1><p>${t('doneLine', this.totals)}</p><button>${t(this.card ? 'nextClearing' : 'again')}</button></div>`;
    const k = Math.min(1, (window.innerWidth - 40) / 460, (window.innerHeight - 40) / 270);
    el.style.transform = `translate(-50%, -50%) scale(${k})`;
    ui.append(el);
    el.querySelector('button').addEventListener('click', () => { el.remove(); if (this.card) this.nextRoute(); else this.scene.restart(); });
  }
}
