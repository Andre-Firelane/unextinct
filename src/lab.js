// Labor (?lab, plan.md 5.10): Testlichtung für neue Fangwege, das normale Spiel bleibt unberührt.
// Schritt 1: Anschleichen. Dodo, Schildkröte und Ralle haben hier statt ihrer Hürde einen Wachsamkeits-Rhythmus:
// - Beschäftigt (fressen, geduckt im Gras): die Augen sehen nichts, nur die Ohren hören.
// - Wachsam (Kopf hoch): bewegt Ivy sich in Sichtweite, füllt sich der Verdacht (Ring mit Augen). Stillstehen leert ihn.
// - Kurz gesehen (Andre, 24. Dezember 2026: Schleichen war zu leicht): Sieht es Ivy sich bewegen, weicht es ein Stück zurück
//   (back) und bleibt dort. Jeder Fehler macht den Weg also länger.
// - Platzwechsel (Andre, 24. Dezember 2026): Jedes Tier zieht nach einer Weile (reloc) von selbst an einen neuen Platz
//   (relocD weit). Wer zu lange schleicht, fängt von vorn an. Kostet nichts, nur Zeit; nicht, wenn Ivy schon ganz nah ist.
// - Aus der Nähe (close, Andre 24. Dezember 2026: bei der Ralle konnte man daneben stehen bleiben und aufnehmen): Wer
//   wachsam ist, sieht Ivy so nah auch, wenn sie stillsteht (closeFill je Sekunde; Schleichen ×0,8). Aufnehmen geht nur,
//   solange der Verdacht unter „wary“ liegt: den Moment abpassen, in dem das Tier beschäftigt ist.
// - Blickrichtung (Andre, 24. Dezember 2026): Sehen nur im Sichtkegel nach vorn (cone = halber Winkel), dahinter nur
//   behind-mal so weit und ohne Nahbereich. Hören rundum; wer Ivy hört, dreht sich nach kurzem zu ihr. Beim Aufschauen
//   blickt das Tier sich um (dreht sich ab und zu). Sichtkegel am Boden (K schaltet, ?lab&cone=0 aus).
// - Futter (Schritt 2, Andre 24. Dezember 2026): Q tippen legt hin (leise, genau), Q halten zeigt einen Zielkreis, den man
//   mit den Laufrichtungen schiebt; loslassen wirft (Plopp: hören Tiere in der Nähe, zu nah erschrickt es). LAB_FOOD
//   Portionen je Lichtung. Fressarten (eat): Schildkröte frisst an Ort und Stelle (lange, vertieft, schaut zum Futter),
//   Dodo verschlingt (1 s, sucht gleich das nächste, schnappt auch anderen ihr Futter weg), Ralle holt es nur, wenn Ivy weit
//   weg ist, und schleppt es in hohes Gras (mit vollem Schnabel halbe Sinne), frisst dort geduckt.
// - Gelände (Schritt 3, Raster je Kachel, Andre 24. Dezember 2026): hohes Gras = wer drinsteht, wird nur auf GRASS_SEE der
//   Sichtweite gesehen; Felsen (und Stämme, Kalkfelsen der Karte) = unpassierbar, Sicht dahinter ganz weg; Gebüsch = begehbar,
//   am Rand wie hohes Gras, tiefer als THICKET_SEE und dahinter unsichtbar, raschelt beim Durchgehen (auch schleichend, leiser).
//   Die Büsche der Karte werden im Labor zu Gebüsch. Neue Stücke in Formen aus 2–4 Kacheln (SHAPES, gedreht) um jedes Tier
//   (?lab&cover=0 ohne). Der Sichtkegel wird Strahl für Strahl mit denselben Regeln gezeichnet. Lauter Boden wie im Spiel.
// - Hören: normale Schritte in Hörweite füllen ihn auch, beim Schleichen viel weniger. Hohes Gras deckt Ivy halb.
// - Verdacht voll = aufgeschreckt (sanfter Fang weg) mit einer eigenen Folge je Art, und andere Tiere in der Nähe werden
//   wachsam (Ansteckung; das kostet ihnen nichts, erst Ivys nächster Fehler).
// Profile je Art (P): Sinne, Rhythmus, wie schnell sich der Verdacht füllt und wieder legt, was beim Aufschrecken passiert.
import { foodKey } from './food.js';
import { callAt, ANIMAL_SOUND, sfx } from './sound.js';
import { t } from './text.js';
import { stickDir } from './ui/touch.js';
import { tellOnce, toldEver } from './told.js';
import { radio } from './ui/radio.js';

const Q = new URLSearchParams(location.search);
export const LAB = Q.has('lab');
// Neues Fangsystem ist Standard (Andre, 26. Dezember 2026: übernommen; vorher Weiche ?neu). ?alt spielt zum Vergleich das
// alte, bis Eiszeit und Australien umgebaut sind, dann fliegt es raus. ?lab ist nur noch die Testlichtung (eine Karte, je Art
// ein Tier, Anzeige oben links). Das neue Verhalten haben nur Arten mit Profil in P (LAB_SPECIES), die anderen wie bisher.
export const NEU = LAB || !Q.has('alt');

// Labor ohne viel hohes Gras (Andre, 24. Dezember 2026: wie fühlt sich Anschleichen ohne Deckung an?): nur ein kleiner
// Fleck (3×3 Kacheln) um jede Ralle bleibt, damit sie sich ducken kann. ?lab&grass: volle Graskarte wie vorher.
export function labGrass(isl, animals) {
  if (!LAB || !isl.tall) return isl;
  if (Q.has('grass')) return { ...isl, tall: Array.from(isl.tall) };   // Kopie: das Labor legt eigenes Gras dazu
  const N = isl.N, keep = new Uint8Array(N * N);
  const tile = (x, y) => { const a = (y - 16) / 16, b = x / 32; return [Math.round((a + b) / 2), Math.round((a - b) / 2)]; };
  const inside = (tx, ty) => tx >= 0 && ty >= 0 && tx < N && ty < N;
  for (const an of animals) {
    if (an.sp !== 'rail' && !(an.sp === 'hippo' && an.meadow)) continue;
    const [tx, ty] = an.sp === 'hippo' ? tile(an.meadow.x, an.meadow.y) : tile(an.x, an.y), k = an.sp === 'hippo' ? 4 : 1;   // Flusspferd: seine Weide bleibt
    for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) if (inside(tx + i, ty + j) && isl.tall[(tx + i) * N + ty + j]) keep[(tx + i) * N + ty + j] = 1;
  }
  const tall = Array.from(isl.tall, (v, i) => (keep[i] ? v : 0));
  const props = isl.props.filter((p) => { if (p.kind !== 'tallgrass') return true; const [tx, ty] = tile(p.x, p.y); return inside(tx, ty) && keep[tx * N + ty]; });
  return { ...isl, tall, props };
}

// see/hear: Reichweite (Kachel-Abstand, y doppelt wie beim Riesenhirsch); busy/watch: Dauer der Phasen; fill: Verdacht je
// Sekunde, wenn sie Ivy sieht (nah mehr), hearFill: wenn sie sie hört; drain: so schnell legt er sich; wary: ab hier schaut
// sie auf und bleibt wachsam; spread: so weit steckt ihr Aufschrecken andere an
const P = {
  // Dodo: schwache Sinne, schaut oft, aber kurz; neugierig: steht Ivy still, kommt er näher. Erschrickt kurz und flattert
  // ein Stück weg, beruhigt sich schnell. Steckt andere Dodos in der Nähe an.
  // Ruhig (Andre, 24. Dezember 2026: Anfangstiere langsamer, nervöse Tiere sind deutlich schwerer, das bleibt späteren Arten):
  // frisst länger, schaut seltener um, bummelt und zieht seltener um, weicht und flattert langsamer.
  dodo: { see: 190, hear: 110, busy: [5, 9], watch: [1.5, 2.5], look: [3, 5], stroll: 0.15, fill: 1.0, hearFill: 0.5, drain: 0.6, wary: 0.45, spread: 240, back: [30, 50], reloc: [45, 70], relocD: [140, 260], close: 55, closeFill: 0.3, sneakHear: 0, cone: 2.6, behind: 0.6, smell: 280, eat: 'gulp', eatT: 1.0, foodV: 2.2 },
  // Schildkröte: gute Augen, schlechte Ohren; frisst lange, schaut selten, aber lange. Flieht nie: zieht sich in den Panzer
  // zurück (kein Ortswechsel, nur Zeit). Steckt niemanden an.
  tortoise: { see: 250, hear: 80, busy: [6, 10], watch: [2.8, 4.2], fill: 0.75, hearFill: 0.4, drain: 0.22, wary: 0.4, spread: 0, back: [18, 30], reloc: [45, 70], relocD: [90, 160], close: 90, closeFill: 0.5, sneakHear: 0, cone: 1.0, behind: 0.2, smell: 220, eat: 'stay', eatT: 12, foodV: 1.6 },
  // Ralle: sehr gute Ohren, im Gras schlechte Augen; duckt sich im Gras und trippelt zwischendurch ein Stück. Aufgeschreckt
  // rennt sie in einen anderen Grasfleck und ist dort eine Weile kaum zu sehen. Ihr Warnruf steckt alle weit herum an.
  // Riesenskink (plan.md 5.10b): Wärme ist seine Nervosität. Bei Sonne kommt er aus der Spalte auf den Sonnenfelsen, kalt ist
  // er träge (döst lange, merkt langsam), je länger die Sonne scheint, desto flinker. Wolken: kriecht kalt und träge zurück
  // (halbe Sinne, ein Fenster). Erschreckt: in die Spalte, lange weg. Kein Futter, kein Umziehen, kein Zurückweichen.
  skink: { see: 220, hear: 150, busy: [6, 10], watch: [1.5, 2.5], look: [2, 4], fill: 0.9, hearFill: 0.6, drain: 0.4, wary: 0.4, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 80, closeFill: 0.6, sneakHear: 0, cone: 1.5, behind: 0.4, smell: 0 },
  // Riesenlemur (plan.md 5.10b): oben im Baum nicht zu holen. Krach in Hörweite (Rennen, Plopp eines Wurfs) holt ihn
  // herunter auf den niedrigen Platz, der vom Krach weg liegt. Dort sitzt er wachsam (gute Ohren, hört Schritte) und putzt sich
  // zwischendurch kurz; nach LEM_SEAT Sekunden klettert er in Ruhe wieder hinauf. Eine Frucht nah am Platz frisst er (lange,
  // vertieft) und bleibt so länger unten. Erschreckt: zurück in den Baum, eine Weile scheu (kommt auch bei Krach nicht).
  lemur: { see: 200, hear: 220, busy: [3.5, 5.5], watch: [2, 3], look: [1.5, 3], fill: 0.9, hearFill: 0.5, drain: 0.45, wary: 0.4, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 70, closeFill: 0.6, sneakHear: 0, cone: 1.6, behind: 0.45, smell: 80, eat: 'stay', eatT: 8, foodV: 1 },
  // Zwergflusspferd (plan.md 5.10b): kurzsichtig (sieht nur Bewegung, nur nah, nach vorn; im Stehen nie), Ohren mittel.
  // Feste Runde: treibt in der Lagune, schwimmt zum Ufer, stapft zur Weide, grast (Kopf unten / Kopf hoch im Wechsel),
  // stapft zurück. Bereit nur beim Grasen und beim Schnuppern. Hinterhalt: steht Ivy still auf seinem Weg, stößt es sie an
  // und schnuppert (bereit). Erschreckt: rennt ins Wasser, platscht (Krach für alle), lange unten. Kein Futter.
  hippo: { see: 110, hear: 150, busy: [3, 5], watch: [1.5, 2.5], look: [2, 3.5], fill: 1.2, hearFill: 0.6, drain: 0.4, wary: 0.4, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 0, closeFill: 0, sneakHear: 0, cone: 1.1, behind: 0.3, smell: 0 },
  // Kleiner Flughund (plan.md 5.10b): Paar in einer Palme, schläft tagsüber kopfüber (Augen zu). Im Schlaf zählt jedes
  // Geräusch: hört auch Schleichen, ganz nah (wie die Ralle). Futter, Zank, Neid und Umziehen wie im Spiel (updateBat).
  // Bereit: im Zank (kurz, LAB_QUARREL) und beim Fressen, wenn der andere abgelenkt ist (frisst seine eigene, satt oder
  // fort): mit der zweiten Frucht im richtigen Moment fressen beide lange (12 s), das ist der bessere Weg. Hängend nie. Beim Fressen schaut er (Kegel), hängend nur Ohren.
  // Erschreckt: hängend zieht das Paar in eine andere Palme, fressend fliegt er zurück und schläft eine Weile nicht ein.
  flyingfox: { see: 150, hear: 200, busy: [3, 5], watch: [1.5, 2.5], fill: 1.0, hearFill: 0.8, drain: 0.4, wary: 0.4, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 50, closeFill: 0.5, sneakHear: 0.22, cone: 1.4, behind: 0.4, smell: 0 },
  // Breitschnabelpapagei (plan.md 5.10b): Schwarm in einem Ebenholzbaum, die anderen dösen, **einer wacht**: sein Sichtkegel
  // wandert (schwenkt, hält kurz, schwenkt weiter), sieht weit. Alle 14–22 s Wachwechsel mit einer kurzen Lücke (Fenster).
  // Herunter holt man einen wie im Spiel (Ruf vorspielen oder 20 s still unter dem Baum). Bereit: unten (wie im Spiel).
  // Verdacht voll: der Schwarm kreischt (Krach für alle ringsum) und zieht in einen Ausweichbaum. Kein Futter.
  // Mammut (Herde, plan.md 6d.2 neu, Andre 26. Dezember 2026): Verhalten in src/herd.js. In der Herde ein gemeinsamer Ring;
  // nur die Leitkuh (Mutter mit Kalb) schaut (Kopf hoch beim Stehen), die anderen grasen und hören nur. Wer allein ist
  // (weggelockt, an der Tränke), hat eigene Sinne. busy/watch: ungenutzt (Rhythmus in herd.js)
  mammoth: { see: 330, hear: 180, busy: [6, 12], watch: [2, 4], fill: 0.9, hearFill: 0.6, drain: 0.3, wary: 0.5, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 120, closeFill: 0.6, cone: 0.8, behind: 0.3, smell: 0 },
  // Riesenhirsch (Andre, 26. Dezember 2026): Pirsch-Tier. Sehr gute Augen (weit, breit) und Ohren (hört Schleichen nah), sieht
  // auch beim Grasen. Röhrt er (src/deer.js), ist er blind und taub: das Fenster zum Näherkommen, und nur dann nimmt man ihn
  // aus doppelter Weite auf (DEER_BELLOW_REC in ClearingScene). Scheu: zittert, wenn aufgeregt. Futter lässt ihn kalt.
  deer: { see: 380, hear: 300, busy: [5, 10], watch: [2, 4], fill: 1.0, hearFill: 0.7, drain: 0.3, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 90, closeFill: 0.7, cone: 1.0, behind: 0.3, sneakHear: 0.25, sneakSeeK: 1.3, smell: 0 },   // Kegel schwenkt frei (src/deer.js look, wie der Papagei-Wächter); Schleichen allein reicht nicht
  // Säbelzahnkatze (Andre, 27. Dezember 2026): sehr wachsam unterwegs; lauernd nur ein schmaler Kegel zur Beute, ab und zu
  // schaut sie hoch. Kommt Ivy unbemerkt nah genug, dreht sie sich um und brüllt: nur dann aufnehmen (src/smilodon.js).
  smilodon: { see: 340, hear: 260, busy: [5, 10], watch: [2, 4], fill: 1.0, hearFill: 0.7, drain: 0.3, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 90, closeFill: 0.7, cone: 1.0, behind: 0.35, sneakHear: 0.2, sneakSeeK: 1.15, smell: 0 },
  // Wollnashorn (Andre, 27. Dezember 2026): kurzsichtig, gute Ohren (Schleichen hört es nicht). Aufnehmen nur, wenn es aufgeregt
  // ist (provoziert: Gras in der Nähe, Katze, Trompeten, sich kurz zeigen) und der Ring unter der Hälfte liegt, oder wenn es nach
  // dem Ansturm in einer Wehe steckt. Aufgeregt scharrt es mit bösem Blick und schaut sich um (src/rhino.js fume).
  rhino: { see: 170, hear: 260, busy: [5, 10], watch: [2, 4], fill: 1.0, hearFill: 0.7, drain: 0.3, wary: 0.5, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 70, closeFill: 0.7, cone: 0.9, behind: 0.3, smell: 0 },
  // Riesenalk (Andre, 27. Dezember 2026): Kolonie auf den Uferfelsen, Angst steckt an (spread). Augen mittel, Ohren gut.
  // Wege: Fisch zuwerfen (frisst, bereit), beim Putzen anschleichen, oder nach dem Schreck den Weg zum Wasser abschneiden.
  auk: { see: 230, hear: 220, busy: [4, 7], watch: [2, 4], fill: 1.0, hearFill: 0.7, drain: 0.3, wary: 0.45, spread: 260,
    back: null, reloc: null, relocD: [0, 0], close: 80, closeFill: 0.7, cone: 1.0, behind: 0.4, smell: 0 },
  // Teratorn (Andre, 27. Dezember 2026): am Boden wachsam (Sicht weit und breit), beim Fressen und Sonnenbad abgelenkt
  // (src/teratorn.js groundNeu). Erschreckt: Startlauf (FREEZE), dann hebt er ab.
  teratorn: { see: 300, hear: 220, busy: [2, 3], watch: [1, 1.5], fill: 1.0, hearFill: 0.7, drain: 0.3, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 80, closeFill: 0.7, cone: 1.2, behind: 0.35, smell: 0 },
  // Riesenpfeifhase (Andre, 28. Dezember 2026): klein und flink, weite Sicht, gute Ohren. Wege: Heuhaufen (sitzt zufrieden
  // obendrauf, Fenster), beim Knabbern anschleichen, oder nach dem Schreck den Bau versperren (src/pika.js). Erschreckt pfeift
  // er (Krach für alle ringsum).
  pika: { see: 220, hear: 200, busy: [1.6, 2.8], watch: [1, 2], fill: 1.0, hearFill: 0.7, drain: 0.3, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 70, closeFill: 0.7, cone: 1.2, behind: 0.4, sneakHear: 0.2, smell: 0 },
  // Labradorente (Andre, 28. Dezember 2026, src/duckNeu.js): auf offenem Tümpel; gründelnd blind und taub, aufnehmbar nur aus der
  // Deckung, wenn sie oben ist. Futter aufs Wasser lockt sie. Erschreckt fliegt sie laut auf.
  duck: { see: 240, hear: 220, busy: [2.5, 4], watch: [3, 6], fill: 1.0, hearFill: 0.7, drain: 0.3, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 70, closeFill: 0.7, cone: 1.1, behind: 0.4, smell: 0 },
  // Riesenkänguru (Andre, 29. Dezember 2026, src/kangaroo.js updateNeu): sehr gute Ohren, mittlere Augen. Kein Futter; sein
  // Futter ist das gegrabene Loch. Bereit: trinkt (Kopf unten), knabbert im Schatten, oder trommelt (Schreckstarre).
  kangaroo: { see: 230, hear: 320, busy: [5.2, 5.2], watch: [5, 8], look: [2.5, 4.5], fill: 1.0, hearFill: 0.7, drain: 0.35, wary: 0.45, spread: 260,
    back: null, reloc: null, relocD: [0, 0], close: 60, closeFill: 0.6, sneakHear: 0, cone: 1.1, behind: 0.35, smell: 0 },
  // Landkrokodil (Andre, 29. Dezember 2026, src/quinkana.js updateNeu): im Wasser schwenkt der Blick übers Ufer (hört dort
  // nichts, Ring voll = taucht ab); an Land mittlere Augen und Ohren. Bereit: frisst, döst, sonnt sich, oder faucht.
  quinkana: { see: 230, hear: 210, busy: [4, 4], watch: [2, 4], fill: 1.0, hearFill: 0.7, drain: 0.35, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 80, closeFill: 0.6, sneakHear: 0, cone: 0.9, behind: 0.25, smell: 0 },
  // Riesenwaran (Andre, 29. Dezember 2026, src/megalania.js updateNeu): sein Blick kreist langsam. Bereit: starrt den fressenden
  // Dingos auf (watch), hechelt nach der Jagd (tired, hört nur), zischt (freeze).
  megalania: { see: 240, hear: 190, busy: [4, 4], watch: [2, 4], fill: 1.0, hearFill: 0.7, drain: 0.35, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 95, closeFill: 0.6, sneakHear: 0, cone: 0.9, behind: 0.25, smell: 0 },
  // Hornschildkröte (Andre, 29. Dezember 2026, src/meiolania.js updateNeu): schaut in Laufrichtung, mit gesenktem Kopf halb so
  // weit, hinten kaum. Bereit: Kopf unten (trinkt, frisst), starrt ein Raubtier an, holt aus (freeze).
  meiolania: { see: 250, hear: 170, busy: [4, 4], watch: [2, 4], fill: 1.0, hearFill: 0.6, drain: 0.35, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 70, closeFill: 0.6, sneakHear: 0, cone: 0.95, behind: 0.15, smell: 0 },
  // Donnervogel (Andre, 29. Dezember 2026, src/thunderbird.js updateNeu): sehr wachsam, der Kopf dreht sich mit dem Blick; Kopf
  // unten zwei Drittel so weit. Bereit: hackt, trinkt, sucht die gerufene Beute, dröhnt (freeze).
  thunderbird: { see: 270, hear: 190, busy: [4, 4], watch: [2, 4], fill: 1.1, hearFill: 0.6, drain: 0.35, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 80, closeFill: 0.6, sneakHear: 0, cone: 0.85, behind: 0.15, smell: 0 },
  // Ameisenigel (Andre, 29. Dezember 2026, src/echidna.js updateNeu): kurzer Kegel, der beim Schnuppern weit schwenkt; hört
  // rundherum sehr gut. Bereit: schleckt Termiten, wühlt am Ufer, gräbt sich ein (freeze). Im Wasser und eingegraben: keine Sinne.
  echidna: { see: 220, hear: 230, busy: [4, 4], watch: [2, 4], fill: 1.1, hearFill: 0.75, drain: 0.35, wary: 0.45, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 65, closeFill: 0.6, sneakHear: 0, cone: 0.95, behind: 0.15, smell: 0 },
  parrot: { see: 260, hear: 220, busy: [3, 5], watch: [2, 3], fill: 1.0, hearFill: 0.6, drain: 0.4, wary: 0.4, spread: 0,
    back: null, reloc: null, relocD: [0, 0], close: 70, closeFill: 0.5, sneakHear: 0, cone: 0.6, behind: 0.15, smell: 0 },
  rail: { see: 150, hear: 300, busy: [3, 6], watch: [1, 2], fill: 1.1, hearFill: 0.7, drain: 0.5, wary: 0.35, spread: 400, back: [40, 70], reloc: [18, 30], relocD: [180, 400], close: 120, closeFill: 0.8, sneakHear: 0.12, cone: 1.9, behind: 0.5, smell: 320, eat: 'carry', eatT: 6, foodV: 3 },
};
export const LAB_SPECIES = Object.keys(P);
// Nervosität (Andre, 24. Dezember 2026: Schwierigkeitsregler für Arten und tiefere Lichtungen), zum Testen ?lab&nerv=1.3:
// frisst kürzer, dreht sich und zieht öfter um, Verdacht füllt sich schneller und legt sich langsamer. Reichweiten bleiben
// gleich (die gelernten Kegel sollen stimmen).
const NERV = Math.max(0.5, Math.min(2, +Q.get('nerv') || 1));
// Füll-Tempo des Verdachts-Rings (Andre, 25. Dezember 2026: zweiter Schwierigkeitsregler, nur die Reaktionszeit). Füllt sich
// der Ring schneller, bleibt weniger Zeit zum Stehenbleiben. Anfangs langsam (0,7); später tiefer mehr. Zum Testen ?lab&fill=1.2.
// Wirkt auf Sehen, Hören und Nahbereich, nicht aufs Abklingen und nicht auf Krach oder Plopp (die kommen auf einen Schlag).
const FILL = Math.max(0.3, Math.min(3, +Q.get('fill') || 0.7));
// Aufnahmereichweite (Andre, 25. Dezember 2026: dritter Schwierigkeitsregler): Faktor auf die Reichweite je Art (S.near).
// Weiter = man muss nicht so nah heran (leichter), kürzer = die letzten Schritte werden heikel. Test: ?lab&rec=0.7
export const LAB_REC = Math.max(0.4, Math.min(2.5, +Q.get('rec') || 1));
function nervous(L, k) {
  if (k === 1) return L;
  const div = ([a, b]) => [a / k, b / k];
  return { ...L, busy: div(L.busy), look: div(L.look || [1.2, 2.6]), reloc: L.reloc && div(L.reloc), fill: L.fill * k, hearFill: L.hearFill * k, closeFill: L.closeFill * k, drain: L.drain / k };
}
const filled = (L, f) => (f === 1 ? L : { ...L, fill: L.fill * f, hearFill: L.hearFill * f, closeFill: L.closeFill * f });
const MOVING = 0.15;      // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const SNEAK_SEE = 0.6;    // schleichend sieht man sie nur so weit (Skink-Bonus Tarnfarbe: weniger)
const SNEAK_HEAR = 0;     // Schleichen ist lautlos (Andre, 25. Dezember 2026); nur die Ralle (sneakHear) hört es ganz nah
const GRASS_SEE = 0.7;    // steht sie im hohen Gras: nur so weit (erst 0,5; Andre: auf der Graskarte zu leicht)
export const LAB_SNEAK = 0.42;   // Labor: so schnell schleicht Ivy (normal 0,6; Andre 24. Dezember 2026: zu leicht)
const NOISE_SUS = 0.6;    // Krach in der Nähe (Rennen, Geröll): so viel Verdacht auf einmal
const SPREAD_SUS = 0.75;  // angesteckt: so viel Verdacht (nie voll, aufschrecken kann nur Ivy)
const AFTER_SUS = 0.65;   // nach dem Aufschrecken: so misstrauisch geht es weiter
// Aufgeregt (Andre, 26. Dezember 2026): Hat ein Tier Ivy bemerkt (Ring über der Hälfte) oder ist es erschrocken, ist es eine
// Weile nervöser: kürzere Pausen, schaut sich öfter um, Ring füllt sich schneller und leert sich langsamer. Man sieht es an
// großen, aufgerissenen Augen (ClearingScene, Augenmarken aus build-art) und leichtem Zittern.
const AG_T = 22, AG_T_SPOOK = 32, AG_K = 1.5;
// Fallobst (Andre, 26. Dezember 2026: ohne Futter gab es keinen Weg zu den Flughunden): aus Palmen mit Flughunden fällt ab
// und zu eine reife Frucht, die sie sich holen wie eine geworfene. Nur wenn dort keine Frucht liegt und Platz ist.
const FALL_T = [30, 45], FALL_FIRST = [12, 20], FALL_R = [10, 45];   // Fallobst: so oft (die erste früher: Andre, man merkte es nicht)
const SHELL_T = 10;       // Schildkröte: so lange im Panzer (läuft nur, wenn Ivy weiter als SHELL_NEAR weg ist)
const SHELL_NEAR = 130;
const HIDE_T = 8;         // Ralle: so lange kaum zu sehen nach der Flucht
const CURIOUS_STILL = 1.0, CURIOUS_R = 280, CURIOUS_STOP = 70;   // Dodo: Ivy steht so lange still in dieser Nähe → er kommt
const V = { dodo: 16, tortoise: 7, rail: 26, lemur: 40 };                    // Bummeltempo
const FLEE_V = { dodo: 90, rail: 190 };
const BACK_V = { dodo: 45, tortoise: 16, rail: 95 };   // Ausweichen: so schnell
const BACK_CD = 1.2;
const TURN_T = 0.5;       // hört es Ivy hinter sich so lange, dreht es sich zu ihr
const LOOK = [1.2, 2.6];  // wachsam: so oft schaut es in die andere Richtung
const RELOC_NEAR = 110;
const SK_WARM_T = 25, SK_COOL_T = 12;   // Skink: so lange bis ganz warm (Sonne) bzw. wieder kalt
const SK_NERV = [0.55, 1.5];            // Nervosität kalt … warm
const SK_HIDE_T = [14, 20];
const SK_WARM_FIX = 0.5;   // feste Wärme (Dösen etwa 4,5–7 s, Wachphasen ×1,6)
const SK_DOZE_WARM = [3, 4.5], SK_DOZE_MIN = 2.5;   // Andre 27. Dezember 2026: war 1,2–2,2, kam man nicht heran; nie kürzer als SK_DOZE_MIN      // so kurz döst er ganz warm (kalt: Profil busy 6–10 s); wachsam warm bis 2,2× länger             // erschreckt: so lange bleibt er in der Spalte
const SK_CRAWL = 26, ROCK_TOP = 6;      // Kriechtempo; Höhe der Felsoberseite (wie im Spiel)
const LEM_UP = 26, LEM_CLIMB = 26, LEM_DANCE = 64, LEM_CLIMB_STEP = 7;   // wie im Spiel
const LEM_SEAT = 14;      // so lange sitzt er unten (Fressen zählt nicht mit); erst 10, Andre: Putzfenster zu kurz
const LEM_FRUIT = 130;
const SEAT_DROP = 38;     // so nah am Lemur-Platz landet Futter oben auf dem Platz    // Frucht so nah am Platz: er wählt diesen Platz und holt sie
const LEM_SHY = 15;       // erschreckt: so lange bleibt er oben, auch bei Krach
const HIP_FLOAT = [6, 11], HIP_SWIM = 24, HIP_WALK = 26, HIP_RUN = 100, HIP_BUMP = 50, HIP_LANE = 26;   // wie im Spiel
// Wetter (Andre, 25. Dezember 2026: jedes Wetter verschiebt einen Sinn, dazu etwas, das man sieht):
// Regen = Ohren schlechter (Hörkreise halb, kein Rascheln, kein Plopp, Futter duftet kürzer), dafür platschen Pfützen
//   (auch schleichend; sie wachsen mit der Zeit). Nebel = Augen schlechter (Kegel 60 %), Ohren besser (Gehen ×1,4); Kegel
//   und Symbole nur in Ivys Nähe (sie sieht auch weniger). Nacht = Schlaf-Regel: wer beschäftigt ist, schläft (Dodo,
//   Schildkröte, Ralle, Skink, Lemur), länger (×1,8), Augen zu, hört aber auch Schleichen ganz nah (SLEEP_HEAR, wie der
//   Flughund am Tag); Sicht 0,8. Je Art: Flughunde wach (wie im Spiel), Ralle ruft ab und zu (verrät ihren Platz), Papageien
//   ohne Wächter (nur der Geduldsweg), Flusspferd grast länger, Lemur sitzt länger unten.
const W_RAIN_HEAR = 0.5, W_RAIN_SMELL = 0.6, PUDDLE_STEP = 26, PUDDLE_R = [150, 230], PUDDLE_SUS = 0.35;
const W_FOG_SEE = 0.6, W_FOG_HEAR = 1.4, W_FOG_SHOW = 250;
const W_NIGHT_SEE = 0.8, W_NIGHT_BUSY = 1.8, SLEEP_HEAR = 45, RAIL_NIGHT_CALL = [7, 13], W_NIGHT_LONGER = 1.5;
const MAM_GOTO_CONE = 1.22;   // Mammut zum Futter: halber Kegel (140° statt 92°)
const DUCK_CALM = new Set(['swim', 'toShore', 'dabble', 'pause', 'toFood', 'walkFood', 'eat', 'walkBack']);   // Ente auf dem Tümpel: Sinne an (gründelnd blind und taub)
const ROO_CALM = new Set(['shade', 'browse', 'go', 'wait', 'drink', 'peek', 'stare', 'home', 'away']);   // Känguru: Sinne an (trinkend und knabbernd nur Ohren)
const CRUST_STEP = 34, CRUST_R = 110, CRUST_SUS = 0.3;   // Trockenkruste (Australien) knackt auch beim Schleichen: alle so viel Weg, so weit, so viel Verdacht
const CROC_CALM = new Set(['lurk', 'toFish', 'toSun', 'eat', 'doze', 'peek', 'bask', 'back', 'stare']), CROC_NAP = new Set(['eat', 'doze', 'bask']);   // Krokodil: Sinne an; fressend, dösend, sonnend nur Ohren
const MON_CALM = new Set(['lurk', 'watch', 'tired', 'back']);   // Riesenwaran: Sinne an; beim Jagen beachtet er Ivy nicht
const HORN_CALM = new Set(['walk', 'graze', 'drink', 'turn', 'toFood', 'eat', 'peek', 'look', 'stare']), HORN_DOWN = new Set(['graze', 'drink', 'eat']);   // Hornschildkröte
const TB_CALM = new Set(['peck', 'drink', 'shore', 'watch', 'back', 'lured', 'search', 'glance', 'stare', 'rest', 'away']), TB_DOWN = new Set(['peck', 'drink', 'search']);   // Donnervogel
const ECH_CALM = new Set(['toMound', 'sniff', 'lick', 'root', 'back', 'stare']), ECH_DOWN = new Set(['lick', 'root']);   // Ameisenigel
const PIKA_CALM = new Set(['look', 'forage', 'eat', 'fetch', 'carry', 'home', 'ready']);   // Pfeifhase draußen: Sinne an
const TER_CALM = new Set(['eat', 'look', 'rest', 'sun']);   // Teratorn am Boden: Sinne an
const AUK_CALM = new Set(['stand', 'preen', 'ready', 'gulp']);   // Alk an Land: Sinne an (beim Putzen und Schlucken nur Ohren)
const RHINO_CALM = new Set(['graze', 'stand', 'stroll', 'fume']);   // Nashorn: Sinne an
const RHINO_AG = 25, RHINO_PLOP = 220;   // so lange aufgeregt, wenn provoziert; Gras so nah ärgert es
const IVY_NOISE = new Set(['ground', 'run']);   // Krach, den Ivy selbst macht (Geröll, Rennen)
const CAT_CALM = new Set(['doze', 'roam', 'stalk', 'lurk', 'sulk']);   // Katze: Sinne an (dösend nur Ohren)
const CAT_LURK_CONE = 0.4;   // lauernd: schmaler Kegel zur Beute (schaut sie hoch: normal breit)
const DEER_CALM = new Set(['graze', 'stand', 'stroll', 'look']);   // Hirsch: Sinne an (röhrend blind und taub)
// Schreckstarre je Art (Sekunden, geteilt durch die Nervosität der Lichtung); 0: reagiert sofort (Panzer, Schwarm, Herde)
const REED_GAP = 120;   // Schilf am Ententümpel: alle so viel ein Fleck entlang des Ufers
const SNOW_MAPS = new Set(['glacier', 'steppe']);   // Karten mit Schneeboden (dunkle Kreise)
const FREEZE = { echidna: 1.2, thunderbird: 1.2, meiolania: 1.2, megalania: 1.1, quinkana: 1.1, kangaroo: 1.2, pika: 0.7, teratorn: 2.0, auk: 1.2, dodo: 1.4, rail: 0.65, skink: 0.85, lemur: 1.0, hippo: 1.3, deer: 0.85 };   // Andre: erst zu knapp, leicht erhöht
const GAZE_DEFAULT = 0.35, GAZE_MAX = 1.05;   // Blick: leicht nach unten; beim Umschauen bis so weit (rad) nach oben oder unten
const HEAD_LOOK = new Set(['dodo', 'rail', 'lemur']);   // schauen sich mit dem Kopf um (Bild …Look), drehen nicht den Körper
const MAM_CALM = new Set(['graze', 'stand', 'stroll', 'return', 'goto', 'eat', 'drinkGo', 'sip']);   // Mammut: Sinne an
const SLEEPERS = new Set(['dodo', 'tortoise', 'rail', 'skink', 'lemur']);
const HIP_GRAZE = 14;     // so lange grast es auf der Weide (Kopf unten und oben im Wechsel)
const HIP_SNIFF = 8, HIP_PASS = 5, HIP_UNDER = 12, HIP_TRAMPLE = 3;
const PAR_SHIFT = [14, 22], PAR_GAP = 1.5, PAR_TURN = 1.0, PAR_HOLD = [1.5, 3.5];   // Papagei-Wächter: Wachwechsel, Lücke, Schwenktempo (rad/s), Halten
export const LAB_QUARREL = 4.5;   // Zank: so lange auf der ersten Lichtung, tiefer kürzer (quarrelT; Andre 27. Dezember 2026: 2,5 war zu kurz)   // Flughund-Zank: so lange (Spiel 1,8 s); kurzes Fenster, beide fressen lassen (zweite Frucht) ist das lange
const REFILL_N = [1, 2], REFILL_R = 30, REFILL_FAR = [320, 160, 480];   // Futterstellen je Lichtung; Aufsammel-Abstand; weg von Ivy, Tieren, einander
const LAB_FOOD = 4;       // Portionen je Lichtung (erst 6, Andre 25. Dezember 2026: Grundfertigkeit, der Dodo-Bonus vergrößert den Beutel)
const HOLD_T = 0.22;      // Q so lange halten: Zielen statt Hinlegen
const THROW_R = 160, AIM_V = 330, THROW_T = 0.55;   // Wurfweite (Kachel-Abstand), Zielkreis-Tempo, Flugzeit
const AIM_DRAG = 80;      // Tablet: so viele Pixel vom Futter-Knopf weggezogen = volle Wurfweite
const MON_HUNT = 150;                               // wie HUNT_R in src/megalania.js
const PLOP_SUS = 0.45, PLOP_SCARE = 60;             // Plopp: so viel Verdacht bei allen, die ihn hören; so nah erschrickt es
const RAIL_SAFE = 140;   // erst 200, Andre: „reagiert gar nicht auf Futter“    // Ralle: holt Futter nur, wenn Ivy weiter weg ist (vom Futter und von ihr)
const COVER_KINDS = new Set(['willow', 'vwillow', 'berry', 'ogum']);   // ogum: Eukalyptusstamm   // Eiszeit-Büsche: verdecken die Sicht (Pirsch), bleiben fest (Geweih verfängt sich)
const SIGHT_MIN_R = 12;   // Hindernisse der Karte ab dieser Größe versperren die Sicht (Felsen, Stämme; nicht Palmen)
const THICKET_SEE = 34;   // so tief sieht ein Tier ins Gebüsch hinein (Kachel-Abstand), dahinter nichts
const RUSTLE_STEP = 34;   // im Gebüsch: alle so viel Weg raschelt es
const RUSTLE_R = [130, 260], RUSTLE_SUS = 0.3;     // Hörweite des Raschelns (schleichend, gehend), Verdacht je Rascheln
const TALL_TOP = 0xAE9449;                          // Farbe des Bodens unter hohem Gras (Hochgras-Karte)
// Formen der Geländestücke (Kacheln): 2er, 3er-Reihe, kleine Ecke, L aus 4, Quadrat, T
const SHAPES = [[[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]]];    // Platzwechsel: nicht, wenn Ivy schon so nah ist (kurz vor dem Ziel soll es nicht weglaufen)      // frühestens so lange nach dem letzten Ausweichen wieder
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const isoD = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);
const NAME = { parrot: 'Papagei', flyingfox: 'Flughund', dodo: 'Dodo', tortoise: 'Schildkröte', rail: 'Ralle', skink: 'Skink', lemur: 'Lemur', hippo: 'Flusspferd' };
const MODE = { perch: 'döst im Baum', low: 'unten (bereit)', screech: 'kreischt', round: 'fliegt', guard: 'späht', sleep: 'hängt und schläft', wake: 'wacht auf', fly: 'fliegt', quarrel: 'zankt (abgelenkt)', float: 'treibt in der Lagune', swimOut: 'schwimmt zum Ufer', swimIn: 'schwimmt zurück', toMeadow: 'stapft zur Weide', sniff: 'schnuppert an dir', dive: 'taucht ab', under: 'unter Wasser', fetch: 'holt die Frucht', up: 'oben im Baum', down: 'klettert herunter', dance: 'zum Platz', home: 'zurück zum Baum', climb: 'klettert hinauf', out: 'kriecht heraus', back: 'kriecht zurück (kalt)', toFood: 'geht zum Futter', eat: 'frisst', gulp: 'schlingt', carry: 'trägt Futter weg', reloc: 'zieht um', busy: 'beschäftigt', watch: 'wachsam', move: 'unterwegs', curious: 'neugierig', flee: 'flieht', sprint: 'flieht',
  shell: 'im Panzer', hidden: 'versteckt' };

export class Lab {
  // k: { CS, FPS }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    // Schwierigkeit je Lichtung im Durchlauf (k.step: 0 = erste): Nervosität +0,1, Ring-Tempo +0,1, Aufnahmereichweite −4 %
    // je Lichtung (gedeckelt); ?nerv / ?fill / ?rec geben fest vor
    const st = k.step;
    this.nerv = Q.has('nerv') || st == null ? NERV : Math.min(1.4, 1 + 0.06 * st);   // leiser Grundwert (war bis 1,6): Aufregung kommt je Tier dazu
    this.fillK = k.fillK || 1;   // Ruhepuls (Riesenhirsch): Wahrnehmungsring füllt sich langsamer
    this.fill = (Q.has('fill') || st == null ? FILL : Math.min(1.3, 0.7 + 0.1 * st)) * this.fillK;
    this.rec = Q.has('rec') || st == null ? LAB_REC : Math.max(0.75, 1 - 0.04 * st);
    // Fang-Boni der Crew: Dodo (Vielfraß: mehr Futter, frisst länger), Skink (Tarnfarbe: beim Schleichen später gesehen)
    this.smellK = k.lure || 1; this.bag = ((k.tasty && k.tasty.bag) || 0) + (k.hoard ? k.hoard.bag || 0 : 0); this.refillPlus = k.hoard ? k.hoard.spots || 0 : 0;   // Hamstervorrat (Pfeifhase)
    this.eatK = (k.tasty && k.tasty.eat) || 1; this.sneakSee = k.camo || SNEAK_SEE;
    this.soft = k.soft || 1;
    this.freezeK = k.freezeK || 1;   // Rotralle (Hetzjagd): Schreckstarre so viel länger   // Flusspferd (Weicher Tritt): Rascheln und Platschen tragen nicht so weit
    this.list = NEU && scene.mapId !== 'tutorial' ? scene.animals.filter((a) => P[a.sp] && !a.fam && !a.calf && !a.rooTest) : [];   // Übungsinsel: noch die alten Wege (wird später von Hand gemacht)
    for (const a of this.list) this.adopt(a);
    this.start();
  }
  adopt(a) {
    a.lab = a.labCalm = filled(nervous(P[a.sp], this.nerv), this.fill); a.labAg = nervous(a.labCalm, AG_K); a.agT = 0; a.sus = 0; a.spooks = 0; a.hideT = 0; a.seen = 1; a.relocT = a.lab.reloc ? rnd(a.lab.reloc) : 1e9; a.nk = 1;
    if (a.sp === 'flyingfox' || a.sp === 'parrot' || a.sp === 'mammoth' || a.sp === 'deer' || a.sp === 'smilodon' || a.sp === 'rhino' || a.sp === 'auk' || a.sp === 'teratorn' || a.sp === 'pika' || a.sp === 'duck' || a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thunderbird' || a.sp === 'echidna') { a.modeT = a.modeT || 0; return; }   // Zustände wie im Spiel (updateBat, updateParrot, herd.js)
    if (a.sp === 'hippo') { this.setMode(a, 'float', rnd(HIP_FLOAT)); return; }
    if (a.sp === 'lemur') { a.lift = LEM_UP; a.trunk = { x: a.x, y: a.y }; a.shyT = 0; a.walkAcc = 0; this.setMode(a, 'up'); return; }
    if (a.sp === 'skink') { a.seen = 0; a.warm = 0; a.lift = 0; a.hole = { ...a.home }; this.setMode(a, 'hidden', 1 + Math.random() * 3); return; }
    this.setMode(a, 'busy', rnd(a.lab.busy) * Math.random() + 0.5);
  }
  // Flughunde entstehen erst nach dem Labor (setupBats): hier nachträglich übernehmen
  late() {
    if (!NEU) return;
    for (const a of this.s.animals) if (P[a.sp] && !a.lab && !a.fam && !a.calf && !a.rooTest) { this.list.push(a); this.adopt(a); }
    this.start();
  }
  // Endling-Lichtung (src/endling.js, neues System): Futterbeutel und Wurf ohne Lab-Tiere, ohne Deckungen und Anzeige
  startEndling() {
    if (!NEU || this.on) return;
    this.on = true; this.food = LAB_FOOD + this.bag; this.flying = []; this.cone = Q.get('cone') !== '0';
    this.aimG = this.s.add.graphics().setDepth(-9.4e4);
    this.s.input.keyboard?.on('keydown-K', () => { this.cone = !this.cone; });
  }
  start() {
    const scene = this.s;
    if (this.list.length && !this.on) {
      if (LAB) this.hud();   // Anzeige oben links nur auf der Testlichtung
      this.on = true; this.food = LAB_FOOD + this.bag; this.flying = [];
      this.aimG = scene.add.graphics().setDepth(-9.4e4);
      this.addTerrain(Q.get('cover') !== '0');
      this.addRefills();
      if (scene.ducks && scene.ducks.water && scene.ducks.list.length) this.addReeds();   // Schilf am Ententümpel
      this.cone = Q.get('cone') !== '0';
      this.coneG = scene.add.graphics().setDepth(-9.5e4);   // über dem Boden (und den Fußspuren), unter allem anderen
      scene.input.keyboard?.on('keydown-K', () => { this.cone = !this.cone; });
    }
  }

  // ---------- Wetter ----------
  wx() { const s = this.s; return { rain: !!s.rain, fog: !!s.fog, night: !!s.isNight }; }
  seeW() { const w = this.wx(); return w.fog ? W_FOG_SEE : w.night ? W_NIGHT_SEE : 1; }
  asleep(a) { return this.wx().night && SLEEPERS.has(a.sp) && a.mode === 'busy'; }
  // so weit hört a Ivy gerade (ohne halbe Sinne)
  deaf(a) { return a.yawnT > 0 || (a.sp === 'rail' && a.mode === 'eat') || (a.sp === 'duck' && a.mode === 'dabble') || (a.sp === 'quinkana' && a.mode === 'lurk'); }   // yawnT: gähnt nach der Siesta (src/robosloth.js)   // Ralle beim Picken: hört nichts (Futter = der schnelle Weg)
  hearR(a, quiet) {
    if (this.deaf(a)) return 0;
    const L = a.lab, w = this.wx();
    let r = L.hear * (quiet ? L.sneakHear ?? SNEAK_HEAR : 1);
    if (quiet && this.asleep(a)) r = Math.max(r, SLEEP_HEAR);   // im Schlaf zählt jedes Geräusch
    return r * (w.rain ? W_RAIN_HEAR : w.fog && !quiet ? W_FOG_HEAR : 1);
  }
  // Nacht: einmal zu Beginn (das Wetter steht erst nach dem Labor fest)
  applyWeather() {
    if (!this.wx().night) return;
    for (const a of this.list) if (SLEEPERS.has(a.sp)) a.lab = { ...a.lab, busy: a.lab.busy.map((v) => v * W_NIGHT_BUSY) };
  }
  // Regen: durch Pfützen platscht es, auch schleichend
  puddleCheck(quiet) {
    const s = this.s, g = s.girl, last = this.lastP || { x: g.x, y: g.y };
    const step = Math.hypot(g.x - last.x, g.y - last.y);
    this.lastP = { x: g.x, y: g.y };
    if (!s.rain || s.robo.riding || !s.rain.inPuddle || !s.rain.inPuddle(g.x, g.y) || s.phase !== 'play') { this.splashAcc = 0; return; }
    if ((this.splashAcc = (this.splashAcc || 0) + step) < PUDDLE_STEP) return;
    this.splashAcc = 0;
    const r = PUDDLE_R[quiet ? 0 : 1] * this.soft;
    s.noises = [{ x: g.x, y: g.y, t: 0 }];
    this.softPop(PUDDLE_R[quiet ? 0 : 1], r);
    for (const a of this.list) {
      if (a.state !== 'wild' || !this.calm(a) || this.deaf(a) || isoD(a, g) > r) continue;
      a.sus = Math.min(1, a.sus + PUDDLE_SUS); a.heardT = 0.9; this.notice(a);
      if (a.sus >= 1) this.spook(a); else this.lookUp(a);
    }
  }

  // Weicher Tritt hat gerade geholfen: ein Tier hätte es ohne Bonus gehört (Flusspferd blitzt auf)
  softPop(r0, r) {
    if (this.soft >= 1) return;
    const g = this.s.girl;
    if (this.list.some((a) => a.state === 'wild' && this.calm(a) && !this.deaf(a) && isoD(a, g) > r && isoD(a, g) <= r0)) this.s.bonusPop('soft');
  }
  // Vielfraß: frisst länger (Dodo blitzt auf), nur in Ivys Nähe
  tastyPop(a) { if (this.eatK > 1 && isoD(a, this.s.girl) < 600) this.s.bonusPop('tasty'); }
  setMode(a, m, dur = 0) { a.mode = m; a.modeT = 0; a.modeFor = dur; a.moving = false; a.lookBack = false; }

  ready(a) {
    if (a.mode === 'freeze') return a.state === 'wild';   // Schreckstarre: kurz zu holen (aufgeschreckt)
    if (a.sp === 'parrot') return a.state === 'wild' && !a.leaves && a.mode === 'low' && a.modeT > 0.3;   // wie im Spiel
    if (a.sp === 'flyingfox') {
      if (a.state !== 'wild' || a.leaves || a.sus >= a.lab.wary) return false;
      const p = a.pair, off = !p || p.leaves || p.state !== 'wild' || p.mode === 'eat' || (p.mode === 'sleep' && p.scaredT > 8);
      return a.mode === 'quarrel' || (a.mode === 'eat' && off);   // hängend nicht (Andre: zu einfach)
    }
    if (a.sp === 'mammoth') return a.state === 'wild' && this.s.herds.ready(a) && a.sus < a.lab.wary;
    if (a.sp === 'smilodon') return a.state === 'wild' && a.mode === 'roar';
    if (a.sp === 'duck') return a.state === 'wild' && (a.mode === 'swim' || a.mode === 'toShore' || a.mode === 'pause' || a.mode === 'eat' || a.mode === 'toFood' || a.mode === 'walkFood') && a.sus < a.lab.wary && this.hiddenFrom(a);   // nur aus der Deckung (Andre)
    if (a.sp === 'echidna') return a.state === 'wild' && ECH_DOWN.has(a.mode) && a.sus < a.lab.wary;   // Schnauze unten (Eingraben: freeze)
    if (a.sp === 'thunderbird') return a.state === 'wild' && TB_DOWN.has(a.mode) && a.sus < a.lab.wary;   // Kopf unten (Dröhnen: freeze)
    if (a.sp === 'meiolania') return a.state === 'wild' && (HORN_DOWN.has(a.mode) || a.mode === 'stare') && a.sus < a.lab.wary;   // Kopf unten oder starrt ein Raubtier an (Ausholen: freeze)
    if (a.sp === 'megalania') return a.state === 'wild' && (a.mode === 'tired' || (a.mode === 'watch' && !!a.eating)) && a.sus < a.lab.wary;   // hechelt oder lauert den fressenden Dingos auf (Zischen: freeze)
    if (a.sp === 'quinkana') return a.state === 'wild' && CROC_NAP.has(a.mode) && a.sus < a.lab.wary;   // frisst, döst, sonnt sich (Fauchen: freeze)
    if (a.sp === 'kangaroo') return a.state === 'wild' && (a.mode === 'drink' || a.mode === 'browse') && a.sus < a.lab.wary;   // trinkt oder knabbert (Trommeln: freeze)
    if (a.sp === 'pika') return a.state === 'wild' && (a.mode === 'cornered' || ((a.mode === 'eat' || a.mode === 'ready') && a.sus < a.lab.wary));   // knabbert, sitzt auf dem Heuhaufen, oder Bau versperrt
    if (a.sp === 'teratorn') return a.state === 'wild' && (a.mode === 'eat' || a.mode === 'sun') && a.sus < a.lab.wary;   // frisst (Kopf unten) oder sonnt sich
    if (a.sp === 'auk') return a.state === 'wild' && (a.mode === 'cornered' || ((a.mode === 'gulp' || a.mode === 'preen') && a.sus < a.lab.wary));   // frisst den Fisch, putzt sich, oder Weg abgeschnitten   // gefressen, beim Putzen, oder Weg abgeschnitten
    if (a.sp === 'rhino') return a.state === 'wild' && (a.mode === 'stuck' || (a.agT > 0 && RHINO_CALM.has(a.mode) && a.sus < a.lab.wary));   // nur aufgeregt (provoziert)   // nur während sie Ivy anbrüllt
    if (a.sp === 'deer') return a.state === 'wild' && (a.mode === 'stuck' || ((a.mode === 'bellow' || DEER_CALM.has(a.mode)) && a.sus < a.lab.wary));
    if (a.sp === 'hippo' && a.mode !== 'busy' && a.mode !== 'watch' && a.mode !== 'sniff') return false;   // nur beim Grasen und Schnuppern
    return a.state === 'wild' && this.calm(a) && a.sus < a.lab.wary;
  }

  // Krach in der Nähe (Rennen, Geröll): ein Schub Verdacht, wer frisst, schaut auf. Gibt false zurück, damit Krach allein
  // nicht als Erschrecken zählt; voll wird der Verdacht in update, und dann hat Ivy es ausgelöst.
  scare(a, x, y, why) {
    if (a.sp === 'flyingfox' && why === 'bats') return false;   // der eigene Zank
    if (a.sp === 'parrot' && why === 'parrot') return false;    // der eigene Alarm
    if (a.sp === 'pika' && why === 'pika') return false;        // der eigene Pfiff
    if (a.sp === 'echidna' && why === 'echidna') return false;
    if (a.sp === 'thunderbird' && why === 'thunderbird') return false;   // Stampfen und Dröhnen, auch das der anderen
    if (a.sp === 'meiolania' && why === 'meiolania') return false;   // der eigene Keulenschlag
    if (a.sp === 'kangaroo' && why === 'kangaroo') return false;   // Trommeln (Ansteckung: spookAct)
    if (a.sp === 'duck' && why === 'duck') return false;        // das eigene Schnattern
    if (a.sp === 'rhino' && a.state === 'wild' && !IVY_NOISE.has(why)) { if (a.mode === 'stuck') { if (why === 'trumpet') this.s.rhinos.free(a); } else if (why !== 'rhino') this.agitate(a, RHINO_AG); return false; }   // fremder Krach provoziert nur
    if (a.sp === 'mammoth' && (why === 'trumpet' || why === 'trample')) return false;   // die eigene Herde
    if (a.state === 'wild' && a.sp === 'lemur' && a.mode === 'up') { if (!(a.shyT > 0)) this.lemurDown(a, { x, y }); return false; }   // Krach holt ihn herunter (kein Erschrecken)
    if (a.state !== 'wild' || !this.calm(a) || this.deaf(a)) return false;
    if ((a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thunderbird' || a.sp === 'echidna') && !IVY_NOISE.has(why)) { a.sus = Math.max(a.sus, Math.min(SPREAD_SUS, a.sus + NOISE_SUS)); this.lookUp(a); return false; }   // fremder Krach: schaut auf, aufschrecken kann nur Ivy
    a.sus = Math.min(1, a.sus + NOISE_SUS); a.heardT = 0.9; this.notice(a);
    if (a.sus >= 1) this.spook(a);
    else this.lookUp(a);
    return false;
  }

  calm(a) { if (a.sp === 'echidna') return ECH_CALM.has(a.mode); if (a.sp === 'thunderbird') return TB_CALM.has(a.mode); if (a.sp === 'meiolania') return HORN_CALM.has(a.mode); if (a.sp === 'megalania') return MON_CALM.has(a.mode); if (a.sp === 'quinkana') return CROC_CALM.has(a.mode); if (a.sp === 'kangaroo') return ROO_CALM.has(a.mode); if (a.sp === 'duck') return DUCK_CALM.has(a.mode); if (a.sp === 'pika') return PIKA_CALM.has(a.mode); if (a.sp === 'teratorn') return TER_CALM.has(a.mode); if (a.sp === 'auk') return AUK_CALM.has(a.mode); if (a.sp === 'rhino') return RHINO_CALM.has(a.mode); if (a.sp === 'smilodon') return CAT_CALM.has(a.mode); if (a.sp === 'mammoth') return MAM_CALM.has(a.mode); if (a.sp === 'deer') return DEER_CALM.has(a.mode) || a.mode === 'alarm'; if (a.sp === 'parrot') return !!a.flock && a.flock.lab && a.flock.lab.w === a && a.mode === 'perch'; if (a.sp === 'flyingfox') return !a.leaves && (a.mode === 'sleep' || a.mode === 'wake' || a.mode === 'eat'); return a.mode === 'busy' || a.mode === 'watch' || a.mode === 'move' || a.mode === 'curious' || a.mode === 'step' || a.mode === 'toFood' || a.mode === 'eat' || a.mode === 'gulp' || a.mode === 'carry' || a.mode === 'out' || a.mode === 'back' || a.mode === 'fetch' || a.mode === 'toMeadow' || a.mode === 'home' || a.mode === 'sniff'; }
  watching(a) { if (a.yawnT > 0) return false; if (a.sp === 'echidna') return ECH_CALM.has(a.mode); if (a.sp === 'thunderbird') return TB_CALM.has(a.mode); if (a.sp === 'meiolania') return HORN_CALM.has(a.mode); if (a.sp === 'megalania') return a.mode !== 'tired' && MON_CALM.has(a.mode); if (a.sp === 'quinkana') return CROC_CALM.has(a.mode) && !CROC_NAP.has(a.mode); if (a.sp === 'kangaroo') return a.mode !== 'drink' && a.mode !== 'browse' && ROO_CALM.has(a.mode); if (a.sp === 'duck') return a.mode !== 'dabble' && DUCK_CALM.has(a.mode); if (a.sp === 'pika') return a.mode !== 'eat' && a.mode !== 'ready' && PIKA_CALM.has(a.mode); if (a.sp === 'teratorn') return a.mode === 'look' || a.mode === 'rest'; if (a.sp === 'auk') return a.mode === 'stand' || a.mode === 'ready'; if (a.sp === 'rhino') return a.mode !== 'graze' && RHINO_CALM.has(a.mode); if (a.sp === 'smilodon') return a.mode !== 'doze'; if (a.sp === 'mammoth') return this.s.herds.watching(a); if (a.sp === 'deer') return DEER_CALM.has(a.mode) || a.mode === 'alarm'; if (a.sp === 'parrot') return this.calm(a); if (a.sp === 'flyingfox') return a.mode === 'eat' || a.mode === 'wake'; return a.mode === 'watch' || a.mode === 'move' || a.mode === 'curious' || a.mode === 'step' || a.mode === 'toFood' || a.mode === 'carry' || a.mode === 'out' || a.mode === 'back' || a.mode === 'fetch' || a.mode === 'toMeadow' || a.mode === 'home'; }

  lookUp(a) {
    a.lookBack = false;
    { const g = this.s.girl, dx = Math.abs(g.x - a.x) || 1; a.gaze = Math.max(-1.2, Math.min(1.2, Math.atan2((g.y - a.y) * 2, dx))); }   // Blick zu Ivy hoch oder runter
    if (a.sp === 'mammoth') { this.s.herds.alert(a); return; }
    if (a.sp === 'deer') { this.s.deers.alertNeu(a); return; }
    if (a.sp === 'smilodon') { if (a.mode !== 'lurk') this.s.faceTo(a, this.s.girl, true); return; }
    if (a.sp === 'rhino') { this.s.rhinos.fume(a); return; }
    if (a.sp === 'echidna') { this.s.echidnas.stare(a); return; }
    if (a.sp === 'thunderbird') { this.s.thunderbirds.stare(a); return; }
    if (a.sp === 'meiolania') { this.s.horns.suspect(a); return; }
    if (a.sp === 'megalania') { this.s.monitors.stare(a); return; }
    if (a.sp === 'quinkana') { this.s.crocs.stare(a); return; }
    if (a.sp === 'kangaroo') { this.s.roos.stare(a); return; }   // richtet sich auf
    if (a.sp === 'pika') { if (a.mode === 'eat') { a.mode = 'look'; a.modeT = 0; } this.s.faceTo(a, this.s.girl, true); return; }   // macht Männchen
    if (a.sp === 'teratorn') { if (a.mode === 'eat' || a.mode === 'sun' || a.mode === 'look') this.s.teratorns.lookUp(a, true); return; }
    if (a.sp === 'auk') { if (a.mode === 'preen') { a.mode = 'stand'; a.modeT = 0; a.modeFor = 3; } const g = this.s.girl; if (a.faceAng !== undefined) { a.aimAng = Math.atan2((g.y - a.y) * 2, g.x - a.x); a.lookT = 1.5; } else this.s.faceTo(a, g, true); return; }   // misstrauisch: wird aufgeregt, scharrt
    if (a.sp === 'flyingfox' || a.sp === 'parrot') return;   // hängt, frisst oder wacht: dreht sich nicht weg
    if (a.mode === 'busy' || a.mode === 'move') this.setMode(a, 'watch', a.lab.watch[1] + 1);
    else if (a.mode === 'watch') a.modeFor = Math.max(a.modeFor, a.modeT + 1);
    if (a.mode === 'step') return;
    this.s.faceTo(a, this.s.girl, true);
  }

  // Futterstellen (Andre, 26. Dezember 2026: der Beutel ist knapp, Mammuts brauchen eine Spur): 1–2 je Lichtung, darüber
  // laufen füllt den Beutel ganz auf, danach ist die Stelle weg. drei Stück vom Futter der Karte
  addRefills() {
    const s = this.s, g = s.girl, b = s.isl.bounds, CS = this.k.CS;
    const n = REFILL_N[0] + Math.floor(Math.random() * (REFILL_N[1] - REFILL_N[0] + 1)) + (this.refillPlus || 0);
    this.refills = [];
    for (let k = 0; k < 400 && this.refills.length < n; k++) {
      const p = { x: b.x + Math.random() * b.w, y: b.y + Math.random() * b.h };
      if (!s.onLand(p.x, p.y) || !s.walkable(p.x, p.y, 16) || s.inLift(p, 2) || (s.tallAt && s.tallAt(p.x, p.y))) continue;
      if (dist(p, g) < REFILL_FAR[0] || s.animals.some((a) => dist(a, p) < REFILL_FAR[1]) || this.refills.some((q) => dist(q, p) < REFILL_FAR[2])) continue;
      const imgs = [[-9, 0], [8, 2], [0, -6]].map(([dx, dy]) => s.sprite(foodKey(s.cfg), 0, p.x + dx * CS, p.y + dy * CS).setScale(CS / s.RES).setDepth(p.y + dy * 0.1));
      this.refills.push({ x: p.x, y: p.y, imgs });
    }
    this.refillG = s.add.graphics().setDepth(-9.45e4);
  }
  // Schilf am Ufer der Ententümpel (Andre, 28. Dezember 2026: sich direkt an der Uferkante verstecken): 4 Flecken, je bis zu
  // 2 Kacheln tief, begehbar wie Gebüsch (verdeckt, raschelt); Bild: die Büschel der Karte (Wollgras, Ufergras), größer
  addReeds() {
    const s = this.s, d = s.ducks, N = s.N;
    const tileXY = (x, y) => { const a = (y - 16) / 16, b = x / 32; return [Math.round((a + b) / 2), Math.round((a - b) / 2)]; };
    const center = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
    const water = d.tiles;
    const nearWater = (tx, ty, r) => water.some(([a, b]) => Math.abs(a - tx) <= r && Math.abs(b - ty) <= r);
    const tuft = s.isl.props.find((q) => ['cotton', 'shoregrass', 'vtuft', 'steppetuft', 'tuft'].includes(q.kind));
    const edge = d.edgeTiles().slice().sort(() => Math.random() - 0.5), anchors = [];
    for (const e of edge) if (anchors.every((q) => Math.hypot(q.x - e.x, (q.y - e.y) * 2) > REED_GAP)) anchors.push(e);   // rundum am Ufer (Andre: an seiner Kante war keins)
    for (const A of anchors) {
      const [ax, ay] = tileXY(A.x, A.y);
      for (let tx = ax - 3; tx <= ax + 3; tx++) for (let ty = ay - 3; ty <= ay + 3; ty++) {
        if (tx < 0 || ty < 0 || tx >= N || ty >= N || Math.hypot(tx - ax, ty - ay) > 2.2 || d.isLake(tx, ty) || !nearWater(tx, ty, 2)) continue;
        const p = center(tx, ty), t = tx * N + ty;
        if (!s.onLand(p.x, p.y) || !s.walkable(p.x, p.y, 12) || s.inLift(p, 1.5) || this.thicket.has(t) || this.rock.has(t)) continue;
        const imgs = [];
        if (tuft) for (const [dx, dy] of [[-10, -3], [9, -1], [0, 4], [-3, -7]]) {
          const img = s.sprite(tuft.key, Math.floor(Math.random() * 3), p.x + dx + (Math.random() - 0.5) * 6, p.y + dy).setScale(((tuft.scale || 1) * 1.5) / s.RES).setDepth(p.y + dy);
          if (Math.random() < 0.5) img.setFlipX(true);
          img.rT = 0; img.ph = 0; img.sx0 = img.scaleX; img.sy0 = img.scaleY;
          imgs.push(img);
        }
        this.thicket.add(t); this.bushAt.set(t, imgs);
      }
    }
  }
  refillCheck() {
    const s = this.s, g = s.girl, G = this.refillG;
    if (!this.refills || !G) return;
    G.clear();
    const max = LAB_FOOD + this.bag, pulse = 0.5 + 0.5 * Math.sin(s.time_ * 3);
    for (const r of this.refills) {
      if (r.picking) continue;
      G.lineStyle(2, this.ink, (0.35 + 0.35 * pulse) * this.inkA).strokeEllipse(r.x, r.y, 62 + 6 * pulse, 31 + 3 * pulse);   // weicher Ring: hier gibt es Futter
      if (r.picking || dist(g, r) > REFILL_R || this.food >= max || s.seq || s.robo.active) continue;   // active: auf dem Hover-Hörnchen nicht pflücken
      r.picking = true;
      s.seq = { type: 'pick', r, t: 0 };   // Pflücken (ClearingScene updateSeq): Ivy greift zu, das Futter fliegt in die Hand
    }
  }
  // eine Portion in den Beutel (gefangener häufiger Fisch); false, wenn er schon voll ist
  addFood(n) {
    const max = LAB_FOOD + this.bag;
    if (this.food >= max) return false;
    this.food = Math.min(max, this.food + n);
    if (tellOnce('fishFood')) radio(t('fishFood'));
    return true;
  }
  // nach dem Pflücken: Beutel voll, Stelle weg
  refillDone(r) {
    this.food = LAB_FOOD + this.bag;
    for (const img of r.imgs) img.destroy();
    this.refills = this.refills.filter((q) => q !== r);
    sfx('pop_2', { group: 'pop' });
    if (tellOnce('foodRefill')) radio(t('foodRefill'));
  }
  quarrelT() { return LAB_QUARREL / this.nerv; }
  // Schneeboden (Gletscherrand, Steppe, oder es schneit): Kegel, Hörkreis, Wurf- und Futterstellen-Ring dunkel statt hell
  // (Andre, 28. Dezember 2026: auf Schnee unsichtbar; nicht jede Eiszeit-Karte hat Schnee)
  snowy() { const s = this.s; return SNOW_MAPS.has(s.mapId) || !!s.isSnow; }
  get ink() { return this.snowy() ? 0x2C3A44 : 0xFFF7EA; }
  get inkA() { return this.snowy() ? 0.7 : 1; }
  get hearInk() { return this.snowy() ? [0x2A6E96, 0x2C3A44] : [0x8FC7E8, 0xDDEBF2]; }
  // Ivy für a verdeckt: im Gebüsch oder Schilf stehend, oder ein Fels, Busch oder Baum dazwischen
  hiddenFrom(a, R = 1e9) { const g = this.s.girl; return (this.thicket && this.thicket.has(this.tileOf(g.x, g.y))) || !this.visible(a, g, R); }
  // Futter darf auf das Wasser eines Ententümpels (Enten füttern, Andre)
  duckWater(p) { const d = this.s.ducks; return !!(d && d.waterAt && d.water && d.list.length && d.waterAt(p)); }
  // Einführung je Art (einmal überhaupt): sobald eins in Ivys Nähe auf dem Bild ist; höchstens eine alle 10 s
  intros(dt) {
    if ((this.introCd = (this.introCd || 0) - dt) > 0 || this.s.seq) return;
    const g = this.s.girl, v = this.s.cameras.main.worldView;
    for (const a of this.list) {
      if (a.state !== 'wild' || a.sp === 'flyingfox' || a.sp === 'parrot' || a.sp === 'mammoth' || a.sp === 'deer' || a.sp === 'smilodon' || a.sp === 'rhino' || a.sp === 'auk' || a.sp === 'teratorn' || a.sp === 'pika' || a.sp === 'duck' || a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thunderbird' || a.sp === 'echidna' || isoD(a, g) > 280 || !v.contains(a.x, a.y)) continue;
      if (toldEver(`neuIntro_${a.sp}`) || !tellOnce(`neuIntro_${a.sp}`)) continue;
      radio(t(`neuIntro_${a.sp}`)); this.introCd = 10; return;
    }
  }
  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    for (const F of s.flocks || []) this.flockWatch(F, dt, playing);
    this.foodInput(dt);
    if (playing) { this.fallCheck(dt); this.intros(dt); this.refillCheck(); }
    if (this.actT > 0) this.actT -= dt;
    const moving = (g.still < MOVING || this.actT > 0) && !s.inLift(g);   // Futter hinlegen oder werfen zählt als Bewegung
    const quiet = s.isQuiet();
    const steps = g.still < MOVING && !s.inLift(g) && !s.robo.riding;   // hören: nur Schritte; Werfen und Hinlegen ist leise (der Plopp zählt extra)
    if (!this.wxDone) { this.wxDone = true; this.applyWeather(); }
    if (!this.wx().rain) { this.rustleCheck(quiet); this.crustCheck(quiet); } else this.puddleCheck(quiet);   // Regen: kein Rascheln, dafür Pfützen
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      if (a.agT > 0 && (a.agT -= dt) <= 0) { a.agT = 0; a.lab = a.labCalm; }   // beruhigt sich wieder
      if (a.yawnT > 0) a.yawnT -= dt;
      const L = a.lab;
      if (a.sp !== 'parrot' && a.sp !== 'mammoth' && a.sp !== 'deer' && a.sp !== 'smilodon' && a.sp !== 'rhino' && a.sp !== 'auk' && a.sp !== 'teratorn' && a.sp !== 'pika' && a.sp !== 'duck' && a.sp !== 'kangaroo' && a.sp !== 'quinkana' && a.sp !== 'megalania' && a.sp !== 'meiolania' && a.sp !== 'thunderbird' && a.sp !== 'echidna') a.modeT += dt;   // Papagei, Mammut: zählen updateParrot und herd.js selbst
      if (s.seq && s.seq.a === a) { a.sus = Math.max(0, a.sus - L.drain * dt); a.moving = false; continue; }   // Aufnahme: stillhalten
      if (a.mode === 'freeze') { a.moving = false; a.seenNow = false; if (a.modeT >= a.modeFor) this.spookAct(a); continue; }   // Schreckstarre
      // Sinne
      if (playing && this.calm(a)) {
        const d = isoD(a, g);
        const seeR = L.see * this.seeW() * (quiet ? this.sneakSee * (L.sneakSeeK || 1) : 1);   // sneakSeeK: Schleichen hilft bei dieser Art weniger (Hirsch)   // Gras und Gebüsch: in visible(); Nebel, Nacht: kürzer
        const hearR = this.hearR(a, quiet);   // Ralle: hört Schleichen ganz nah; Schlafende auch; Regen halb, Nebel mehr
        const front = this.inCone(a, g), full = a.sp === 'echidna' ? (a.mode === 'lick' && a.deep ? 0.5 : ECH_DOWN.has(a.mode) ? 0.7 : 1) : a.mode === 'carry' || a.mode === 'back' || (a.sp === 'meiolania' && HORN_DOWN.has(a.mode)) || (a.sp === 'thunderbird' && (TB_DOWN.has(a.mode) || a.mode === 'lured')) ? (a.sp === 'meiolania' || a.sp === 'thunderbird' ? 0.65 : 0.5) : 1;   // Ralle mit vollem Schnabel, kalter Skink: halbe Sinne
        const R = seeR * full * (front ? 1 : L.behind);
        a.seeR = seeR * full; a.hiddenFrom = !this.visible(a, g, 1e9);     // für den Sichtkegel und die Anzeige
        const seen = moving && this.watching(a) && d < R && this.visible(a, g, R), heard = steps && d < hearR * full;
        if (!seen && quiet && moving && this.sneakSee < SNEAK_SEE && this.watching(a)) {   // Tarnfarbe hat gerade geholfen: Skink blitzt auf
          const R0 = L.see * this.seeW() * SNEAK_SEE * (L.sneakSeeK || 1) * full * (front ? 1 : L.behind);
          if (d < R0 && this.visible(a, g, R0)) s.bonusPop('camo');
        }
        const close = this.watching(a) && front && d < L.close * (quiet ? 0.8 : 1) && !a.hiddenFrom && !((a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thunderbird' || a.sp === 'echidna') && this.thicket.has(this.tileOf(g.x, g.y)));   // Känguru: still im Gebüsch bleibt Ivy auch ganz nah verborgen;   // so nah sieht es sie auch im Stehen (nur vorn)
        // hört es sie hinter sich: nach kurzem dreht es sich zu ihr um
        a.turnT = heard && !front ? (a.turnT || 0) + dt : 0;
        if (a.turnT > TURN_T) { a.lookBack = false; s.faceTo(a, g, true); a.turnT = 0; if (a.faceAng !== undefined) a.aimAng = Math.atan2((g.y - a.y) * 2, g.x - a.x); }
        const nk = a.nk || 1;   // Nervosität im Moment (Skink: Wärme)
        if (seen) a.sus += L.fill * nk * (0.5 + (1 - d / seeR)) * dt;
        if (heard) a.sus += L.hearFill * nk * dt;
        if (close && !seen) a.sus += L.closeFill * nk * dt;
        if (seen || heard || close) this.notice(a);
        if (this.fillK < 1 && (seen || heard || close) && a.sus >= this.fillK && a.sus < 1) s.bonusPop('calm');   // ohne Ruhepuls wäre der Ring jetzt voll
        a.heardT = heard ? 0.8 : Math.max(0, (a.heardT || 0) - dt);   // fürs Ohr-Symbol (klingt kurz nach, sonst flackert es)
        a.seesT = seen || close ? 0.6 : Math.max(0, (a.seesT || 0) - dt);   // fürs Sieht-dich-Auge
        if (!seen && !heard && !close) a.sus = Math.max(0, a.sus - L.drain * dt);
        if (a.sus >= 1) { this.spook(a); continue; }
        if (seen && !a.seenNow && !(a.backCd > 0) && a.mode !== 'step' && L.back) this.retreat(a);
        else if (a.sus > L.wary && (seen || heard)) this.lookUp(a);
        a.seenNow = seen;
      } else { a.seenNow = false; a.seesT = 0; a.heardT = 0; }
      if (a.backCd > 0) a.backCd -= dt;
      if (a.sp === 'mammoth' || a.sp === 'deer' || a.sp === 'smilodon' || a.sp === 'rhino' || a.sp === 'auk' || a.sp === 'teratorn' || a.sp === 'pika' || a.sp === 'duck' || a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thunderbird' || a.sp === 'echidna') continue;   // Verhalten: src/herd.js, src/deer.js, src/smilodon.js
      if (a.sp === 'flyingfox') { s.updateBat(a, dt); continue; }
      if (a.sp === 'parrot') {
        if (a.mode === 'screech' && a.labMove && a.modeT > 0.9) { a.labMove = false; s.parrotUp(a); continue; }   // in den Ausweichbaum
        const w = a.flock && a.flock.lab && a.flock.lab.w === a, keep = w && { m: a.mirror, b: a.back };
        s.updateParrot(a, dt);
        if (keep && a.mode === 'perch') { a.mirror = Math.cos(a.faceAng) > 0; a.back = Math.sin(a.faceAng) < 0; }   // schaut, wohin sein Kegel zeigt
        continue;
      }   // Futter, Neid, Zank, Flug wie im Spiel
      if (a.sp !== 'lemur' && this.foodStep(a, dt, playing)) continue;   // Lemur: eigene Frucht-Regel (lemur)
      if (a.sp === 'skink') { this.skink(a, dt, playing); continue; }
      if ((a.mode === 'busy' || a.mode === 'watch') && playing && (a.relocT -= dt) <= 0 && isoD(a, g) > RELOC_NEAR) { this.relocate(a); continue; }
      // wachsam und ruhig: schaut sich um (dreht sich ab und zu)
      if (a.mode === 'watch' && a.sus <= L.wary && (a.lookT = (a.lookT ?? rnd(L.look || LOOK)) - dt) <= 0) {
        if (HEAD_LOOK.has(a.sp)) a.lookBack = !a.lookBack;   // Vögel, Lemur: nur der Kopf dreht sich (Andre, 27. Dezember 2026)
        else { a.mirror = !a.mirror; a.back = false; }
        a.gaze = (Math.random() * 2 - 1) * GAZE_MAX;   // Blick etwas nach oben oder unten
        a.lookT = rnd(L.look || LOOK);
      }
      if (a.mode === 'step') { this.walkTo(a, dt, BACK_V[a.sp], () => { this.setMode(a, 'watch', rnd(L.watch) + 0.6); s.faceTo(a, g, true); }); continue; }
      this[a.sp](a, dt, playing);
    }
    if (s.herds) s.herds.syncNeu(this, dt);   // Mammutherde: ein gemeinsamer Ring
    this.drawCones();
    this.drawAim(dt);
    this.hudT = (this.hudT || 0) - dt;
    if (this.hudT <= 0) { this.hudT = 0.2; this.hudDraw(); }
  }

  // ---------- Dodo ----------
  dodo(a, dt, playing) {
    const s = this.s, g = s.girl, L = a.lab;
    if (a.mode === 'flee') return this.walkTo(a, dt, FLEE_V.dodo, () => { a.sus = AFTER_SUS; this.setMode(a, 'watch', rnd(L.watch) + 1.5); });
    if (a.mode === 'busy') { if (a.modeT > a.modeFor) this.setMode(a, 'watch', rnd(L.watch)); return; }
    if (a.mode === 'move') return this.walkTo(a, dt, V.dodo * (a.relocating ? 1.4 : 1), () => { a.relocating = false; this.setMode(a, 'busy', rnd(L.busy)); });
    if (a.mode === 'curious') {
      if (g.still < MOVING || isoD(a, g) < CURIOUS_STOP) return this.setMode(a, 'watch', rnd(L.watch) + 1);
      a.goal = { x: g.x, y: g.y };
      return this.walkTo(a, dt, V.dodo * 1.3, () => this.setMode(a, 'watch', rnd(L.watch) + 1));
    }
    // wachsam: neugierig, wenn Ivy ruhig in der Nähe steht; sonst wieder fressen oder ein Stück bummeln
    const d = isoD(a, g);
    if (playing && a.sus < 0.25 && g.still > CURIOUS_STILL && d < CURIOUS_R && d > CURIOUS_STOP * 1.4 && this.reach(a, g)) { this.setMode(a, 'curious'); return; }   // nur auf geradem Weg (sonst zappelte er an der Kante)
    if (a.modeT > a.modeFor && a.sus <= L.wary) {
      if (Math.random() < (L.stroll ?? 0.3)) { a.goal = this.spotNear(a.home, 70); this.setMode(a, 'move'); a.goal = a.goal || a.home; }
      else this.setMode(a, 'busy', rnd(L.busy));
    }
  }

  // ---------- Schildkröte ----------
  tortoise(a, dt) {
    const s = this.s, L = a.lab;
    if (a.mode === 'shell') {
      a.hideT = Math.min(1, a.hideT + dt / 0.35);
      if (isoD(a, s.girl) > SHELL_NEAR) a.shellT -= dt;
      if (a.shellT <= 0) { a.sus = AFTER_SUS; this.setMode(a, 'watch', rnd(L.watch)); }
      return;
    }
    if (a.hideT > 0) a.hideT = Math.max(0, a.hideT - dt / 0.6);
    if (a.mode === 'busy') { if (a.modeT > a.modeFor) this.setMode(a, 'watch', rnd(L.watch)); return; }
    if (a.mode === 'move') return this.walkTo(a, dt, V.tortoise * (a.relocating ? 1.4 : 1), () => { a.relocating = false; this.setMode(a, 'busy', rnd(L.busy)); });
    if (a.modeT > a.modeFor && a.sus <= L.wary) {
      if (Math.random() < 0.25) { a.goal = this.spotNear(a.home, 40); this.setMode(a, 'move'); a.goal = a.goal || a.home; }
      else this.setMode(a, 'busy', rnd(L.busy));
    }
  }

  // ---------- Ralle ----------
  rail(a, dt) {
    const L = a.lab;
    // nachts ruft sie ab und zu aus dem Gras (verrät ihren Platz)
    if (this.wx().night && this.s.phase === 'play' && (a.nightCallT = (a.nightCallT ?? rnd(RAIL_NIGHT_CALL)) - dt) <= 0) {
      a.nightCallT = rnd(RAIL_NIGHT_CALL);
      try { callAt(this.s, ANIMAL_SOUND.rail, a, { vol: 0.7, range: 800 }); } catch (e) { /* ohne Ton weiter */ }
      a.callShowT = 1.2;
    }
    if (a.callShowT > 0) a.callShowT -= dt;
    if (a.mode === 'sprint') return this.walkTo(a, dt, FLEE_V.rail, () => { a.home = { x: a.x, y: a.y }; this.setMode(a, 'hidden', HIDE_T); });
    if (a.mode === 'hidden') {
      a.seen = Math.max(0.18, a.seen - dt / 0.4);
      if (a.modeT > a.modeFor) { a.sus = AFTER_SUS; this.setMode(a, 'busy', rnd(L.busy)); }
      return;
    }
    a.seen = Math.min(1, a.seen + dt / 0.5);
    if (a.mode === 'busy') {
      if (a.modeT > a.modeFor) {
        // nach dem Ducken: aufschauen oder ein Stück durchs Gras trippeln (dabei schaut sie)
        const to = Math.random() < 0.5 ? this.grassNear(a, 40, 130) : null;
        if (to) { a.goal = to; this.setMode(a, 'move'); } else this.setMode(a, 'watch', rnd(L.watch));
      }
      return;
    }
    if (a.mode === 'move') return this.walkTo(a, dt, V.rail * (a.relocating ? 1.6 : 1), () => { a.relocating = false; this.setMode(a, 'watch', rnd(L.watch)); });
    if (a.modeT > a.modeFor && a.sus <= L.wary) this.setMode(a, 'busy', rnd(L.busy));
  }

  // ---------- Riesenskink ----------
  skink(a, dt, playing) {
    const s = this.s, g = s.girl, L = a.lab, sun = s.weather.sun && !s.rain && !s.isNight;
    const outOK = sun || s.wid !== 'changeable';   // Durchlauf ohne wechselhaftes Wetter (Regen, Nacht, Dauersonne): kommt trotzdem heraus, warm wird er nur in der Sonne
    const crawl = (p, v) => { const st = s.step(a, p, v * dt, true); if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } else a.moving = false; return dist(a, p) < 1.5; };
    // Körperwärme rausgenommen (Andre, 27. Dezember 2026: verstand man nicht): verhält sich immer wie halb aufgewärmt
    a.warm = SK_WARM_FIX;
    a.nk = 1;
    const nk = a.nk;
    if (a.mode === 'hidden') {
      a.seen = Math.max(0, a.seen - dt / 0.3); a.sus = Math.max(0, a.sus - dt * 0.2);
      if (outOK && a.modeT > (a.hideFor || a.modeFor)) { a.hideFor = 0; a.sus = Math.min(a.sus, 0.3); this.setMode(a, 'out'); }
    } else if (a.mode === 'out') {
      a.seen = Math.min(1, a.seen + dt / 0.4);
      if (crawl(a.rock, SK_CRAWL)) { a.back = false; a.mirror = Math.random() < 0.5; this.setMode(a, 'watch', rnd(L.watch)); }
    } else if (a.mode === 'back' || a.mode === 'flee') {
      if (crawl(a.hole, a.mode === 'flee' ? SK_CRAWL * 3.2 : SK_CRAWL * (0.6 + 0.6 * a.warm))) this.setMode(a, 'hidden', 2);   // kalt: langsam zurück
      if (dist(a, a.hole) < 10) a.seen = Math.max(0, a.seen - dt / 0.25);
      if (a.mode === 'flee') a.sus = 1;
    } else {
      // auf dem Felsen: dösen (Augen zu) und wachsam (Kopf hoch, züngelt, schaut sich um); warm kürzer dösen, öfter schauen
      if (!outOK && playing) { this.setMode(a, 'back'); a.lift = 0; return; }
      if (a.mode === 'busy' && a.modeT > a.modeFor) this.setMode(a, 'watch', rnd(L.watch) * (1 + 1.2 * a.warm));
      else if (a.mode === 'watch' && a.modeT > a.modeFor && a.sus <= L.wary) this.setMode(a, 'busy', Math.max(SK_DOZE_MIN, rnd(L.busy) * (1 - a.warm) + rnd(SK_DOZE_WARM) * a.warm));
      if (a.mode === 'watch' && a.sus <= L.wary && (a.lookT = (a.lookT ?? rnd(L.look)) - dt) <= 0) { a.mirror = !a.mirror; a.back = false; a.lookT = rnd(L.look) / nk; }
    }
    a.lift = a.mode === 'hidden' ? 0 : ROCK_TOP * Math.max(0, 1 - dist(a, a.rock) / 18);
  }

  // ---------- Breitschnabelpapagei ----------
  // ein Wächter je Schwarm: wechselt alle PAR_SHIFT Sekunden (dazwischen PAR_GAP ohne Wächter), sein Kegel schwenkt
  flockWatch(F, dt, playing) {
    const s = this.s, g = s.girl, L = (F.lab ??= { w: null, shiftT: rnd(PAR_SHIFT), gapT: 1 });
    const perched = s.wildParrots(F).filter((b) => b.mode === 'perch');
    let w = L.w;
    if (this.wx().night) { if (w) { w.faceAng = undefined; L.w = null; } return; }   // nachts schläft der ganze Schwarm (nur der Geduldsweg)
    if (w && (w.state !== 'wild' || w.mode !== 'perch')) { w.faceAng = undefined; w = L.w = null; L.gapT = PAR_GAP; }
    if (!w) {
      if ((L.gapT -= dt) > 0 || !perched.length) return;
      const pool = perched.length > 1 ? perched.filter((b) => b !== L.last) : perched;
      w = L.w = L.last = pool[Math.floor(Math.random() * pool.length)];
      w.faceAng = Math.random() * Math.PI * 2; w.aimAng = w.faceAng; w.holdT = rnd(PAR_HOLD); w.sus = 0; L.shiftT = rnd(PAR_SHIFT);
    }
    if (playing && (L.shiftT -= dt) <= 0) { w.faceAng = undefined; L.w = null; L.gapT = PAR_GAP; return; }   // Wachwechsel: kurze Lücke
    // Kegel schwenken: zu einem neuen Ziel drehen, dort kurz halten; misstrauisch: zu Ivy
    if (w.sus > w.lab.wary) w.aimAng = Math.atan2((g.y - w.y) * 2, g.x - w.x);
    else if ((w.holdT -= dt) <= 0) { w.aimAng = w.faceAng + (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 1.4); w.holdT = rnd(PAR_HOLD); }
    let d = w.aimAng - w.faceAng;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const turn = PAR_TURN * (w.sus > w.lab.wary ? 2.5 : 1) * dt;
    w.faceAng += Math.abs(d) < turn ? d : Math.sign(d) * turn;
  }
  // Alarm: alle kreischen (Krach für alle ringsum), dann zieht der Schwarm in den Ausweichbaum weit weg von Ivy
  parrotAlarm(F) {
    const s = this.s, g = s.girl, old = F.tree;
    const next = F.trees.filter((q) => q !== F.tree).sort((p, q) => dist(q, g) - dist(p, g))[0];
    if (next) F.tree = next;
    F.patience = 0; F.alarmCd = 15;
    if (F.lab) { if (F.lab.w) F.lab.w.faceAng = undefined; F.lab.w = null; F.lab.gapT = 3; }
    for (const b of s.wildParrots(F)) {
      b.sus = 0; b.noticed = true;
      if (b.mode === 'low' || b.mode === 'fly') { s.parrotUp(b); continue; }
      b.mode = 'screech'; b.modeT = 0; b.alertT = 1; b.spooked = true; b.labMove = true; s.faceTo(b, g, true);
    }
    s.time.delayedCall(250, () => s.makeNoise(old.x, old.y + 10, 'parrot', 320));
  }

  // ---------- Zwergflusspferd ----------
  // float · swimOut · toMeadow · busy/watch (grasen) · home · swimIn; sniff (Hinterhalt, bereit); flee · dive · under
  // (Namen der Wasser-Zustände wie im Spiel: inWater() und das Schwimmen hängen daran)
  hippo(a, dt, playing) {
    const s = this.s, g = s.girl, L = a.lab, R = a.route;
    if (!R) return;
    if (a.passT > 0) a.passT -= dt;
    const swimTo = (p) => { if (s.step(a, p, HIP_SWIM * dt) > 0) a.moving = true; else a.moving = false; return dist(a, p) < 1.5; };
    const follow = (v) => {
      if (!a.path || !a.path.length) return true;
      const st = s.step(a, a.path[0], v * dt);
      if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } else a.moving = false;
      if (dist(a, a.path[0]) < 1.5) a.path.shift();
      return !a.path.length;
    };
    const m = a.mode;
    if (m === 'float') { a.seen = 1; a.sus = Math.max(0, a.sus - L.drain * dt); if (a.modeT > a.modeFor && playing) this.setMode(a, 'swimOut'); return; }
    if (m === 'swimOut') { if (swimTo(R.w)) { a.path = [R.e, R.m]; a.trampleT = 1; this.setMode(a, 'toMeadow'); a.path = [R.e, R.m]; } return; }
    if (m === 'swimIn') { if (swimTo(R.c)) this.setMode(a, 'float', rnd(HIP_FLOAT)); return; }
    if (m === 'flee') { a.sus = 1; if (follow(HIP_RUN)) { this.setMode(a, 'dive'); s.makeNoise(a.x, a.y, 'splash'); } return; }   // Platschen: Krach für alle
    if (m === 'dive') { if (a.modeT > 0.8) { a.seen = 0; this.setMode(a, 'under'); } return; }
    if (m === 'under') { if (a.modeT > HIP_UNDER) { a.x = R.c.x; a.y = R.c.y; a.seen = 1; a.sus = AFTER_SUS; this.setMode(a, 'float', HIP_FLOAT[0]); } return; }
    if (m === 'sniff') {
      s.faceTo(a, g, true);
      if (a.modeT > HIP_SNIFF) { const back = a.resume || 'home'; a.path = a.resumePath; this.setMode(a, back); a.passT = HIP_PASS; }
      return;
    }
    if (m === 'toMeadow' || m === 'home') {
      // Hinterhalt: steht Ivy still auf seinem Weg, stößt es sie an und schnuppert
      if (playing && !(a.passT > 0) && a.path && a.path.length && g.still > 0.3 && dist(g, a) < HIP_BUMP) {
        const to = a.path[0], l = dist(a, to) || 1, ux = (to.x - a.x) / l, uy = (to.y - a.y) / l;
        const ahead = (g.x - a.x) * ux + (g.y - a.y) * uy, side = Math.abs(-(g.x - a.x) * uy + (g.y - a.y) * ux);
        if (ahead > 0 && side < HIP_LANE) { a.resume = m; a.resumePath = a.path; a.sus = 0; this.setMode(a, 'sniff'); s.faceTo(a, g, true); return; }
      }
      const done = follow(HIP_WALK);
      if (a.moving && s.tallAt(a.x, a.y) && (a.trampleT -= dt) <= 0) { a.trampleT = HIP_TRAMPLE; s.makeNoise(a.x, a.y, 'hippo'); }   // trampelt hörbar durchs Gras
      if (done) {
        if (m === 'toMeadow') { a.grazeT = 0; this.setMode(a, 'busy', rnd(L.busy)); }
        else this.setMode(a, 'swimIn');
      }
      return;
    }
    // grasen: Kopf unten (busy) und Kopf hoch (watch) im Wechsel; nach HIP_GRAZE zurück
    a.grazeT = (a.grazeT || 0) + dt;
    if (a.grazeT > HIP_GRAZE * (this.wx().night ? W_NIGHT_LONGER : 1) && a.sus <= L.wary && !(s.seq && s.seq.a === a)) { a.path = [R.e, R.w]; a.trampleT = 1; this.setMode(a, 'home'); return; }
    if (m === 'busy' && a.modeT > a.modeFor) this.setMode(a, 'watch', rnd(L.watch));
    else if (m === 'watch' && a.modeT > a.modeFor && a.sus <= L.wary) this.setMode(a, 'busy', rnd(L.busy));
  }

  // ---------- Riesenlemur ----------
  // up (am Stamm) · down · dance (zum Platz) · busy/watch/eat (unten am Platz) · home (zurück) / flee (erschreckt) · climb
  lemurDown(a, from) {
    const all = a.seats && a.seats.length ? a.seats : [{ x: a.trunk.x + 40, y: a.trunk.y + 20, h: 0 }];
    const seats = all.filter((q) => !(this.s.lemurBlocked && this.s.lemurBlocked(a, q)));   // ein Platz-Makak sitzt dort
    if (!seats.length) { a.alertT = 1.6; if (this.s.lemurRefused) this.s.lemurRefused(a); return; }   // alle besetzt: bleibt oben und schimpft
    const fr = LEM_FRUIT * this.smellK * (this.wx().rain ? W_RAIN_SMELL : 1);
    const fruitAt = (q) => this.s.fruits.some((f) => !f.fish && !f.eater && isoD(f, q) < fr);
    const withFruit = seats.filter(fruitAt);   // Platz mit Frucht zuerst (Andre: reagierte nicht aufs Futter), sonst weg vom Krach
    a.seat = (withFruit.length ? withFruit : seats).slice().sort((p, q) => dist(q, from) - dist(p, from))[0];
    a.walkAcc = 0; this.setMode(a, 'down');
    this.s.faceTo(a, a.seat, true);
  }
  lemur(a, dt) {
    const s = this.s, g = s.girl, L = a.lab;
    const go = (p, v) => { const st = s.step(a, p, v * dt); if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } else a.moving = false; return dist(a, p) < 1.5 || st === 0; };
    const seatLift = () => (a.seat ? a.seat.h * Math.max(0, 1 - dist(a, a.seat) / 26) : 0);
    if (a.mode === 'up') { a.lift = LEM_UP; if (a.shyT > 0) a.shyT -= dt; a.sus = Math.max(0, a.sus - L.drain * dt); return; }
    if (a.mode === 'down') {
      a.lift = Math.max(0, a.lift - LEM_CLIMB * dt); a.walkAcc += LEM_CLIMB * dt / (LEM_CLIMB_STEP / 12);
      if (a.lift <= 0) this.setMode(a, 'dance');
      return;
    }
    if (a.mode === 'dance') {
      a.lift = seatLift();
      if (go(a.seat, LEM_DANCE)) {
        a.lift = a.seat.h;
        if (a.hasFruit) { this.setMode(a, 'eat'); return; }
        a.seatT = 0; a.sus = Math.min(a.sus, 0.2); this.setMode(a, 'watch', rnd(L.watch)); s.faceTo(a, g, true);
      }
      return;
    }
    if (a.mode === 'home' || a.mode === 'flee') {
      a.lift = seatLift();
      if (a.mode === 'flee') a.sus = 1;
      if (go(a.trunk, LEM_DANCE * (a.mode === 'flee' ? 1.6 : 1))) { a.lift = 0; a.walkAcc = 0; this.setMode(a, 'climb'); }
      return;
    }
    if (a.mode === 'climb') {
      a.lift = Math.min(LEM_UP, a.lift + LEM_CLIMB * 1.3 * dt); a.walkAcc += LEM_CLIMB * 1.3 * dt / (LEM_CLIMB_STEP / 12);
      if (a.lift >= LEM_UP) { a.mirror = !a.mirror; this.setMode(a, 'up'); if (a.shy) { a.shy = false; a.shyT = LEM_SHY; a.sus = AFTER_SUS; } }
      return;
    }
    // Frucht: holen (wachsam unterwegs), mit ihr zurück auf den Platz, dort vertieft fressen
    if (a.mode === 'fetch') {
      a.lift = seatLift();
      const f = a.food;
      if (!f || !s.fruits.includes(f)) { a.food = null; this.setMode(a, 'dance'); return; }
      if (go(f, LEM_DANCE * 0.6)) { s.removeFruit(f); a.food = null; a.hasFruit = true; this.setMode(a, 'dance'); }
      return;
    }
    if (a.mode === 'eat') { a.lift = seatLift(); if (a.modeT > L.eatT * this.eatK) { a.hasFruit = false; this.setMode(a, 'watch', rnd(L.watch)); } return; }
    // unten am Platz: wachsam und putzen im Wechsel; nach LEM_SEAT Sekunden (ohne Fressen) wieder hinauf
    a.lift = seatLift();
    if (a.mode === 'busy' || a.mode === 'watch') {
      const f = s.fruits.find((q) => !q.fish && !q.eater && !q.labBy && isoD(q, a.seat) < LEM_FRUIT * this.smellK * (this.wx().rain ? W_RAIN_SMELL : 1));
      if (f) { a.food = f; f.labBy = a; this.setMode(a, 'fetch'); return; }
    }
    if (a.mode === 'busy' || a.mode === 'watch') a.seatT += dt;
    if (a.seatT > LEM_SEAT * (this.wx().night ? W_NIGHT_LONGER : 1) && a.sus <= L.wary) { this.setMode(a, 'home'); return; }
    if (a.mode === 'busy' && a.modeT > a.modeFor) this.setMode(a, 'watch', rnd(L.watch));
    else if (a.mode === 'watch' && a.modeT > a.modeFor && a.sus <= L.wary) this.setMode(a, 'busy', rnd(L.busy));
  }

  // kurz gesehen: ein Stück zurückweichen, weg von Ivy, und dort bleiben (neuer Platz)
  retreat(a) {
    const to = this.away(a, this.s.girl, a.lab.back);
    a.backCd = BACK_CD;
    if (!to) { this.lookUp(a); return; }
    a.goal = to; a.home = { ...to };
    this.setMode(a, 'step');
  }

  // von selbst umziehen: an einen neuen Platz (Ralle: in einen anderen Grasfleck), ohne Verdacht
  relocate(a) {
    const L = a.lab, s = this.s;
    a.relocT = rnd(L.reloc);
    let to = null;
    if (a.sp === 'rail') {
      const own = s.tallAt(a.x, a.y), all = [];
      for (const [id, tiles] of s.patchTiles) if (id !== own) for (const p of tiles) { const d = dist(p, a); if (d > L.relocD[0] && d < L.relocD[1] && this.reach(a, p)) all.push(p); }
      to = all.length ? all[Math.floor(Math.random() * all.length)] : null;
    }
    for (let k = 0; k < 30 && !to; k++) {
      const an = Math.random() * Math.PI * 2, r = rnd(L.relocD);
      const p = { x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.5 };
      if (this.reach(a, p)) to = p;
    }
    if (!to) return;
    a.goal = to; a.home = { ...to }; a.relocating = true;
    this.setMode(a, 'move');
  }

  // ---------- Aufschrecken ----------
  // Ivy wurde bemerkt (gesehen, gehört, zu nah, Rascheln, Platschen, Krach): kein unbemerkter Fang mehr (Andre, 26. Dezember 2026).
  // Das Plopp der Frucht zählt nicht. Papageien: bemerkt der Wächter Ivy, gilt das für den ganzen Schwarm.
  // aufgeregt: eine Weile das nervösere Profil
  agitate(a, T = AG_T) {
    if (!a.labAg) return;
    a.agT = Math.max(a.agT || 0, T); a.lab = a.labAg;
  }
  notice(a) {
    a.noticed = true;
    if (a.sus > a.lab.wary) this.agitate(a);
    if (a.flock) for (const b of this.s.wildParrots(a.flock)) b.noticed = true;
    if (a.sp === 'mammoth' && a.herdRef && !this.s.herds.lone(a)) for (const b of a.herdRef.members) if (!this.s.herds.lone(b)) b.noticed = true;
  }
  spook(a) {
    const s = this.s, g = s.girl, L = a.lab;
    if (a.sp === 'quinkana' && a.mode === 'lurk') { this.notice(a); s.crocs.dive(a); return; }   // im Wasser: taucht nur ab (bemerkt, nicht aufgeschreckt)
    this.notice(a); this.agitate(a, AG_T_SPOOK);
    a.spooked = true; a.spookShown = false; a.spooks++; a.sus = 1; a.plopSpook = false;
    this.dropFood(a);   // spookShown: die Lichtung zeigt das rote „!“ jedes Mal
    if (a.sp === 'mammoth') { s.herds.spookNeu(a); return; }   // Kreis (Herde) oder zurück zur Herde (allein)
    if (a.sp !== 'deer') try { callAt(s, ANIMAL_SOUND[a.sp], a, { vol: 0.8, detune: 250 }); } catch (e) { /* ohne Ton weiter */ }
    // Schreckstarre (Andre, 27. Dezember 2026, Tempo-Stil): erst kurz erstarren, dann fliehen; in der Starre bereit
    // (zählt als aufgeschreckt). Dauer je Art, kürzer auf tieferen Lichtungen (Nervosität)
    const fz = (FREEZE[a.sp] || 0) / this.nerv * this.freezeK;   // Hetzjagd (Rotralle): länger
    if (fz > 0.05) { this.setMode(a, 'freeze', fz); a.goal = null; if (this.freezeK > 1 && isoD(a, g) < 500) s.bonusPop('chase'); return; }
    this.spookAct(a);
  }
  // nach der Schreckstarre: die eigentliche Reaktion der Art
  spookAct(a) {
    const s = this.s, g = s.girl, L = a.lab;
    if (a.sp === 'smilodon') { s.cats.hissNeu(a); return; }
    if (a.sp === 'rhino') { s.rhinos.startScrape(a); return; }   // Ansage, dann Ansturm (src/rhino.js)   // faucht und rennt zu einem anderen Felsen
    if (a.sp === 'deer') { s.deers.flee(a); return; }   // trabt davon (Geweih kann sich in Weiden verfangen)
    // Ansteckung: andere Tiere in der Nähe schauen auf (nie bis zum Aufschrecken)
    if (L.spread) for (const o of this.list) {
      if (o === a || o.state !== 'wild' || !this.calm(o) || dist(o, a) > L.spread) continue;
      o.sus = Math.max(o.sus, SPREAD_SUS); this.lookUp(o); o.spreadT = 1.2;
    }
    if (a.sp === 'auk') { s.auks.flee(a, true); return; }
    if (a.sp === 'teratorn') { s.teratorns.takeoff(a, true); return; }
    if (a.sp === 'echidna') { s.echidnas.digNeu(a); return; }
    if (a.sp === 'thunderbird') { s.thunderbirds.fleeNeu(a); return; }
    if (a.sp === 'meiolania') { s.horns.slamNeu(a); return; }
    if (a.sp === 'megalania') { s.monitors.fleeNeu(a); return; }
    if (a.sp === 'quinkana') { s.crocs.fleeNeu(a); return; }
    if (a.sp === 'kangaroo') { s.roos.fleeNeu(a); return; }
    if (a.sp === 'pika') { s.pikas.whistleNeu(a); return; }
    if (a.sp === 'duck') { s.ducks.takeoff(a); return; }   // fliegt laut auf   // pfeift, flitzt zum Bau (Bau versperren: src/pika.js)   // nach dem Startlauf: hebt ab   // watschelt zum Wasser (Weg abschneiden: src/auk.js)
    if (a.sp === 'tortoise') { a.shellT = SHELL_T; this.setMode(a, 'shell'); return; }
    if (a.sp === 'parrot') { this.parrotAlarm(a.flock); return; }
    if (a.sp === 'flyingfox') { a.sus = AFTER_SUS; if (a.mode === 'eat') { s.batRelease(a); a.scaredT = 12; s.batHome(a); } else if (!s.batMove(a)) a.scaredT = 12; return; }
    if (a.sp === 'hippo') { const R = a.route; a.path = R ? (dist(a, R.e) < 40 ? [R.w] : [R.e, R.w]) : []; this.setMode(a, 'flee'); return; }
    if (a.sp === 'lemur') { a.shy = true; a.goal = null; a.hasFruit = false; if (a.food && a.food.labBy === a) a.food.labBy = null; a.food = null; this.setMode(a, 'flee'); return; }
    if (a.sp === 'skink') { this.setMode(a, 'flee'); a.hideFor = rnd(SK_HIDE_T); return; }
    if (a.sp === 'dodo') {
      a.goal = this.away(a, g, [140, 220]) || this.spotNear(a, 120);
      a.home = { ...a.goal }; this.setMode(a, 'flee'); return;
    }
    // Ralle: in einen anderen Grasfleck, weg von Ivy
    a.goal = this.otherPatch(a, g) || this.away(a, g, [250, 420]) || this.spotNear(a, 160);
    this.setMode(a, 'sprint'); a.sus = 1;
  }

  // Fallobst unter den Palmen der Flughunde
  fallCheck(dt) {
    const s = this.s, done = new Set();
    this.fallT ??= new Map();
    for (const a of this.list) {
      if (a.sp !== 'flyingfox' || a.state !== 'wild' || a.leaves || !a.palm || done.has(a.palm)) continue;
      const P = a.palm; done.add(P);
      let t = this.fallT.has(P) ? this.fallT.get(P) : rnd(FALL_FIRST);
      if ((t -= dt) > 0) { this.fallT.set(P, t); continue; }
      this.fallT.set(P, rnd(FALL_T));
      const fr = s.fruits.filter((f) => !f.fish);
      if (fr.length >= 3 || fr.some((f) => dist(f, P) < 200)) continue;
      let q = null;
      for (let k = 0; k < 12 && !q; k++) {
        const an = Math.random() * Math.PI * 2, r = rnd(FALL_R), c = { x: P.x + Math.cos(an) * r, y: P.y + Math.abs(Math.sin(an)) * r * 0.5 + 4 };
        if (s.onLand(c.x, c.y)) q = c;
      }
      if (!q) continue;
      const img = s.sprite('fx-fruit', 0, q.x, q.y).setScale(this.k.CS / s.RES).setDepth(q.y);   // Fallen zeigt ClearingScene (f.fallen)
      s.fruits.push({ x: q.x, y: q.y, img, born: s.time_, eater: null, bites: 0, fallen: true });
    }
  }

  // ---------- Futter ----------
  // Q gedrückt (Taste oder Knopf; am Tablet Knopf halten und in die Wurfrichtung ziehen): tippen legt hin, halten zielt (foodInput entscheidet beim Loslassen)
  foodDown() {
    this.fishQ = this.s.baitHere();   // Köderfisch fürs Landkrokodil statt Futter (hinlegen oder werfen)
    if (!this.fishQ && this.food <= 0) { this.s.skills.nope('food'); return; }
    this.qOn = true; this.qT = 0; this.aim = null;
  }
  foodInput(dt) {
    const s = this.s, g = s.girl, k = s.keys, hold = s.skills.hold;
    if (!this.qOn) return;
    if (s.skills.holdLost) { s.skills.holdLost = false; this.qOn = false; this.aim = null; return; }
    if (s.phase !== 'play' || s.seq) { this.qOn = false; this.aim = null; return; }
    if (k.Q.isDown || hold) {
      this.qT += dt;
      if (!this.aim && (this.qT > HOLD_T || (hold && hold.dragged))) {
        const sx = g.back ? (g.mirror ? 1 : -1) : (g.mirror ? -1 : 1);
        this.aim = { x: g.x + sx * 90, y: g.y + (g.back ? -45 : 45) };
      }
      if (this.aim) {
        const L = k.A.isDown || k.LEFT.isDown, R = k.D.isDown || k.RIGHT.isDown, U = k.W.isDown || k.UP.isDown, D = k.S.isDown || k.DOWN.isDown;
        const dx = (R ? 1 : 0) - (L ? 1 : 0), dy = (D ? 1 : 0) - (U ? 1 : 0), l = Math.hypot(dx, dy) || 1;
        const st = dx || dy ? null : stickDir();   // Tablet: der Joystick schiebt das Ziel wie die Laufrichtungen
        if (hold && hold.dragged) {
          // Tablet: vom Knopf wegziehen zielt direkt, AIM_DRAG Pixel = volle Wurfweite
          this.aim.x = g.x + hold.dx / AIM_DRAG * THROW_R; this.aim.y = g.y + hold.dy / AIM_DRAG * THROW_R / 2;
        } else if (st) { this.aim.x += st.x * AIM_V * dt; this.aim.y += st.y * AIM_V * 0.5 * dt; }
        else { this.aim.x += dx / l * AIM_V * dt; this.aim.y += dy / l * AIM_V * 0.5 * dt; }
        // höchstens Wurfweite (Kachel-Abstand)
        const vx = this.aim.x - g.x, vy = (this.aim.y - g.y) * 2, vl = Math.hypot(vx, vy);
        if (vl > THROW_R) { this.aim.x = g.x + vx / vl * THROW_R; this.aim.y = g.y + vy / vl * THROW_R / 2; }
        g.back = this.aim.y < g.y - 8; g.mirror = g.back ? this.aim.x > g.x : this.aim.x < g.x;   // schaut zum Ziel
      }
      return;
    }
    // losgelassen
    this.qOn = false;
    if (this.aim) { this.throwFood(this.aim); this.aim = null; } else this.placeFood();
  }
  placeFood() {
    const s = this.s;
    if (this.fishQ) { this.actT = 0.4; s.dropBait(); return; }
    if (this.food <= 0) return;
    this.food--; this.actT = 0.4;
    s.dropFruit();
    const f = s.fruits[s.fruits.length - 1];
    if (f) this.onSeat(f);
  }
  // Lemur (Andre, 25. Dezember 2026: andere Tiere schnappten ihm das Futter weg): landet Futter auf oder dicht an einem
  // seiner niedrigen Plätze, liegt es oben auf dem Platz; dort kommt nur er heran
  onSeat(f) {
    for (const a of this.list) {
      if (a.sp !== 'lemur' || a.state !== 'wild') continue;
      const seat = (a.seats || []).find((q) => isoD(q, f) < SEAT_DROP);
      if (!seat) continue;
      f.x = seat.x; f.y = seat.y + 0.5; f.seatOf = a;
      if (f.img) f.img.setPosition(seat.x, seat.y - (seat.h || 0)).setDepth(seat.y + 1);
      return;
    }
  }
  throwFood(to) {
    const s = this.s, g = s.girl;
    if (this.fishQ) {   // Köderfisch: nur an Land
      const id = s.onLand(to.x, to.y) ? s.takeBait() : null;
      if (!id) { s.skills.nope('food'); return; }
      this.actT = 0.6;
      this.flying.push({ from: { x: g.x, y: g.y - 30 }, to: { x: to.x, y: to.y }, t: 0, fish: id, img: s.baitImg(id, g.x, g.y - 30).setDepth(9e4) });
      return;
    }
    if (this.food <= 0 || !(s.onLand(to.x, to.y) || this.duckWater(to))) { s.skills.nope('food'); return; }
    this.food--; this.actT = 0.6;
    const img = s.sprite(foodKey(s.cfg), 0, g.x, g.y - 30).setScale(this.k.CS / s.RES).setDepth(9e4);
    this.flying.push({ from: { x: g.x, y: g.y - 30 }, to: { x: to.x, y: to.y }, t: 0, img });
    s.bookTried('food');
  }
  // Flug, Landung (Plopp) und Zielkreis
  drawAim(dt) {
    const s = this.s, G = this.aimG, CS = this.k.CS;
    if (!G) return;   // Lichtung ohne Lab-Tiere und ohne Endling-Beutel (z. B. Höhle mit ?alt)
    G.clear();
    for (const f of this.flying) {
      f.t += dt / THROW_T;
      const k = Math.min(1, f.t), h = Math.sin(k * Math.PI) * 70;
      f.img.setPosition(f.from.x + (f.to.x - f.from.x) * k, f.from.y + (f.to.y - f.from.y) * k - h).setAngle(k * 540);
      if (f.t >= 1) this.land(f);
    }
    this.flying = this.flying.filter((f) => f.t < 1);
    if (this.aim) {
      const a = this.aim, g = s.girl, ok = s.onLand(a.x, a.y) || this.duckWater(a), col = ok ? this.ink : 0xC0504D;
      // gestrichelter Bogen von Ivy zum Ziel, Kreis am Boden
      for (let i = 1; i < 12; i++) {
        const k = i / 12, x = g.x + (a.x - g.x) * k, y = g.y - 30 * (1 - k) + (a.y - g.y) * k - Math.sin(k * Math.PI) * 50;
        G.fillStyle(col, 0.8).fillCircle(x, y, 2.2);
      }
      // Riesenwaran in der Nähe: so nah jagt er die Dingos, weiter draußen lauert er ihnen nur auf
      for (const m of this.list) if (m.sp === 'megalania' && m.state === 'wild' && (m.mode === 'lurk' || m.mode === 'watch') && !this.fishQ && isoD(m, a) < 420) {
        const r = MON_HUNT * CS / 0.8; G.lineStyle(1.5, this.ink, 0.4).strokeEllipse(m.x, m.y, r * 2, r);
      }
      G.lineStyle(2, col, 0.9).strokeEllipse(a.x, a.y, 34 * CS, 17 * CS);
      G.lineStyle(1, col, 0.35).strokeEllipse(a.x, a.y, PLOP_SCARE * 2, PLOP_SCARE);   // so nah erschrickt ein Tier beim Plopp
    }
  }
  // von der Robo-Elster abgeworfen (src/robomagpie.js): kein Plopp; Gras neben dem Nashorn ärgert es trotzdem
  landQuiet(f) {
    this.onSeat(f);
    for (const a of this.list) if (a.sp === 'rhino' && a.state === 'wild' && this.calm(a) && isoD(a, f) < RHINO_PLOP) this.agitate(a, RHINO_AG);
  }
  land(f) {
    const s = this.s, p = f.to;
    f.img.setAngle(0).setPosition(p.x, p.y).setDepth(p.y);
    if (f.fish) f.img.setRotation(0.12);
    else if (s.fruits.filter((q) => !q.fish && !q.mag).length >= 3) { const old = s.fruits.find((q) => !q.fish && !q.mag && !q.eater && !q.labBy); if (old) s.removeFruit(old); }
    s.fruits.push({ x: p.x, y: p.y, img: f.img, born: s.time_, eater: null, bites: 0, ...(f.fish ? { fish: f.fish } : {}) });
    if (!f.fish) this.onSeat(s.fruits[s.fruits.length - 1]);
    // Plopp: wer ihn hört, wird misstrauisch und schaut hin; zu nah erschrickt es (Ivy hat geworfen). Im Regen hört ihn keiner
    if (this.wx().rain) return;
    const d0 = (a) => isoD(a, p);
    for (const a of this.list) {
      if (a.state === 'wild' && a.sp === 'lemur' && a.mode === 'up' && isoD(a, p) < a.lab.hear) { this.scare(a, p.x, p.y); continue; }
      if (a.state !== 'wild' || !this.calm(a) || this.deaf(a)) continue;
      if (a.sp === 'rhino' && d0(a) >= PLOP_SCARE && d0(a) < RHINO_PLOP) { this.agitate(a, RHINO_AG); a.plopSus = true; continue; }   // Gras in der Nähe ärgert es (provoziert, ohne Ivy zu bemerken)
      if (a.sp === 'flyingfox') continue;   // Flughunde oben in der Palme: fallende Früchte sind sie gewohnt (Andre: erschraken zu schnell)
      const d = isoD(a, p);
      if (a.sp === 'meiolania' && d >= PLOP_SCARE) continue;   // Hornschildkröte: das Plopp lockt sie nur
      if (d < PLOP_SCARE) { this.spook(a); a.plopSpook = true; continue; }   // zu nah geworfen: Frucht statt „!“
      if (d < a.lab.hear * 0.8) { a.sus = Math.min(0.95, a.sus + PLOP_SUS); a.heardT = 0.9; a.plopSus = true; this.lookUp(a); this.s.faceTo(a, p, true); }
    }
  }
  // Futter suchen und fressen; true, wenn das Tier gerade damit beschäftigt ist
  foodStep(a, dt, playing) {
    const s = this.s, g = s.girl, L = a.lab, f = a.food;
    if (a.wantT > 0) a.wantT -= dt;
    if (a.mode === 'toFood') {
      if (!f || !s.fruits.includes(f) || f.labBy !== a) { this.dropFood(a); this.setMode(a, 'watch', rnd(L.watch)); return true; }
      if (a.sp === 'rail' && isoD(g, a) < RAIL_SAFE * 0.7) { this.dropFood(a); this.setMode(a, 'watch', rnd(L.watch)); return true; }   // zu nah: lieber nicht
      if (a.foodPath && a.foodPath.length > 1) { a.goal = a.foodPath[0]; this.walkTo(a, dt, V[a.sp] * L.foodV, () => a.foodPath.shift()); return true; }   // Umweg
      a.goal = { x: f.x, y: f.y };
      this.walkTo(a, dt, V[a.sp] * L.foodV, () => { a.foodPath = null; this.atFood(a); });
      return true;
    }
    if (a.mode === 'carry') { this.walkTo(a, dt, V.rail * L.foodV, () => { a.home = { x: a.x, y: a.y }; this.setMode(a, 'eat', L.eatT * this.eatK); this.tastyPop(a); }); return true; }
    if (a.mode === 'eat' || a.mode === 'gulp') {
      if (a.modeT < a.modeFor) return true;
      if (f && s.fruits.includes(f)) s.removeFruit(f);
      a.food = null;
      if (a.sp === 'dodo' && this.seek(a)) return true;   // gierig: gleich das nächste
      this.setMode(a, a.sp === 'tortoise' ? 'busy' : 'watch', a.sp === 'tortoise' ? rnd(L.busy) : rnd(L.watch));
      return true;
    }
    if (!playing || (a.mode !== 'busy' && a.mode !== 'watch')) return false;
    if ((a.seekT = (a.seekT || 0) - dt) > 0) return false;
    a.seekT = 0.4;
    return this.seek(a);
  }
  seek(a) {
    const s = this.s, g = s.girl, L = a.lab;
    let best = null, bd = 1e9, wants = false, path = null;
    for (const f of s.fruits) {
      if (f.fish || f.eater || (f.seatOf && f.seatOf !== a)) continue;   // auf dem Lemur-Platz: nur für ihn
      const by = f.labBy && f.labBy !== a && f.labBy.state === 'wild' ? f.labBy : null;
      if (by && !(a.sp === 'dodo' && by.sp !== 'dodo' && by.mode === 'toFood' && isoD(a, f) < isoD(by, f))) continue;   // Dodo schnappt es weg
      const d = isoD(a, f);
      const sm = L.smell * this.smellK * (this.wx().rain ? W_RAIN_SMELL : 1);
      if (d > sm || d >= bd) continue;
      let p = null;
      if (!this.reach(a, f) && !(p = this.pathTo(a, f, sm))) continue;   // nicht geradeaus: Umweg über eine Rampe?
      if (a.sp === 'rail' && (isoD(g, f) < RAIL_SAFE || isoD(g, a) < RAIL_SAFE * 0.8)) { wants = true; continue; }   // riecht es, traut sich aber nicht
      best = f; bd = d; path = p;
    }
    a.wantT = !best && wants ? 0.6 : 0;   // Anzeige: will Futter, Ivy ist zu nah
    if (!best) return false;
    a.food = best; best.labBy = a; a.relocating = false; a.foodPath = path;
    this.setMode(a, 'toFood');
    return true;
  }
  atFood(a) {
    const s = this.s, f = a.food, L = a.lab;
    if (!f || !s.fruits.includes(f)) { a.food = null; this.setMode(a, 'watch', rnd(L.watch)); return; }
    if (L.eat === 'carry' && this.inGrass(f.x, f.y)) {
      // liegt es schon im hohen Gras: gleich dort fressen, dabei taub (Andre, 25. Dezember 2026: Futter war bei der Ralle schwach)
      f.eater = a; this.setMode(a, 'eat', L.eatT * this.eatK); this.tastyPop(a); return;
    }
    if (L.eat === 'carry') {
      // schnappen und ins hohe Gras tragen
      s.removeFruit(f); a.food = null;
      let to = null, bd = 1e9;
      for (const tiles of s.patchTiles.values()) for (const p of tiles) { const d = dist(p, a); if (d > 40 && d < bd && d < 600 && this.reach(a, p)) { bd = d; to = p; } }
      a.goal = to || this.away(a, s.girl, [150, 250]) || a.home;
      this.setMode(a, 'carry');
      return;
    }
    f.eater = a;
    this.setMode(a, L.eat === 'gulp' ? 'gulp' : 'eat', L.eatT * this.eatK);
    this.tastyPop(a);
  }
  dropFood(a) {
    const f = a.food;
    if (f) { if (f.labBy === a) f.labBy = null; if (f.eater === a) f.eater = null; }
    a.food = null; a.foodPath = null;
  }

  // ---------- Gelände ----------
  tileOf(x, y) { const a = (y - 16) / 16, b = x / 32; return Math.round((a + b) / 2) * this.s.N + Math.round((a - b) / 2); }
  inGrass(x, y) { return !!this.s.tallAt(x, y) || this.thicket.has(this.tileOf(x, y)); }
  // Sieht a den Punkt p (Sichtweite R)? Felsen versperren ganz; ins Gebüsch nur THICKET_SEE tief; steht p in Gras oder
  // Gebüsch, nur bis GRASS_SEE·R. Dieselben Regeln zeichnen den Sichtkegel (drawCones).
  visible(a, p, R) {
    const dx = p.x - a.x, dy = p.y - a.y, l = Math.hypot(dx, dy * 2);
    if (l < 1) return true;
    const n = Math.ceil(l / 8), own = this.tileOf(a.x, a.y);
    let deep = 0;
    for (let i = 1; i <= n; i++) {
      const k = i / n, t = this.tileOf(a.x + dx * k, a.y + dy * k);
      if (t === own || (a.sp === 'parrot' && l * k < 48)) continue;   // Papagei sitzt oben in der Krone: der eigene Stamm verdeckt nichts
      if (this.rock.has(t)) return false;
      if (this.thicket.has(t) && (deep += l / n) > THICKET_SEE) return false;
    }
    return l < R && !(l > R * GRASS_SEE && this.inGrass(p.x, p.y));
  }
  // Gebüsch raschelt: wer sich darin bewegt, macht alle RUSTLE_STEP etwas Lärm (schleichend leiser)
  rustleCheck(quiet) {
    const s = this.s, g = s.girl, last = this.lastG || { x: g.x, y: g.y };
    const step = Math.hypot(g.x - last.x, g.y - last.y);
    this.lastG = { x: g.x, y: g.y };
    if (!this.thicket || s.robo.riding || !this.thicket.has(this.tileOf(g.x, g.y)) || s.phase !== 'play') { this.rustleAcc = 0; return; }
    if ((this.rustleAcc = (this.rustleAcc || 0) + step) < RUSTLE_STEP) return;
    this.rustleAcc = 0;
    const r = RUSTLE_R[quiet ? 0 : 1] * this.soft;
    s.noises = [{ x: g.x, y: g.y, t: 0 }];   // Kritzel an den Füßen
    this.softPop(RUSTLE_R[quiet ? 0 : 1], r);
    for (const a of this.list) {
      if (a.state !== 'wild' || !this.calm(a) || this.deaf(a) || isoD(a, g) > r) continue;
      a.sus = Math.min(1, a.sus + RUSTLE_SUS); a.heardT = 0.9; this.notice(a);
      if (a.sus >= 1) this.spook(a); else this.lookUp(a);
    }
    for (const img of this.bushAt.get(this.tileOf(g.x, g.y)) || []) img.rT = 0.4;   // Busch wackelt
  }
  // Trockenkruste in Australien (Andre, 29. Dezember 2026): knackt auch beim Schleichen, nur nicht so weit (Gehen: makeNoise
  // in ClearingScene). Weicher Tritt dämpft beides
  crustCheck(quiet) {
    const s = this.s, g = s.girl, last = this.lastC || { x: g.x, y: g.y };
    const step = Math.hypot(g.x - last.x, g.y - last.y);
    this.lastC = { x: g.x, y: g.y };
    if (!quiet || s.robo.riding || s.phase !== 'play' || s.onScree(g.x, g.y) !== 3) { this.crustAcc = CRUST_STEP * 0.5; return; }
    if ((this.crustAcc = (this.crustAcc || 0) + step) < CRUST_STEP) return;
    this.crustAcc = 0;
    const r = CRUST_R * this.soft;
    s.noises = [{ x: g.x, y: g.y, t: 0 }];
    this.softPop(CRUST_R, r);
    if (tellOnce('crustNeu')) radio(t('crustNeu'));
    for (const a of this.list) {
      if (a.state !== 'wild' || !this.calm(a) || this.deaf(a) || isoD(a, g) > r) continue;
      a.sus = Math.min(1, a.sus + CRUST_SUS); a.heardT = 0.9; this.notice(a);
      if (a.sus >= 1) this.spook(a); else this.lookUp(a);
    }
  }
  // Gelände des Labors: Felsen und Stämme der Karte versperren die Sicht, ihre Büsche werden begehbares Gebüsch; dazu neue
  // Stücke in Formen aus 2–4 Kacheln um jedes Tier (Fels, Gebüsch, hohes Gras)
  addTerrain(extra) {
    const s = this.s, N = s.N;
    this.rock = new Set(); this.thicket = new Set(); this.bushAt = new Map();
    const keepBlocks = [];
    for (const b of s.blocks) {
      if (b.kind === 'bush') { const t = this.tileOf(b.x, b.y + 2); this.thicket.add(t); if (b.img) this.bushAt.set(t, [b.img]); continue; }
      if ((b.r >= SIGHT_MIN_R || COVER_KINDS.has(b.kind)) && b.kind !== 'drift' && b.kind !== 'bigdrift') this.rock.add(this.tileOf(b.x, b.y));   // Weiden und Sträucher verdecken auch
      keepBlocks.push(b);
    }
    s.blocks.length = 0; s.blocks.push(...keepBlocks);
    for (const { p, img } of s.scrubs || []) {   // Salzbüsche (Australien): begehbares Gebüsch
      if (p.kind === 'fern' && !s.onLand(p.x, p.y)) continue;   // Farne im Randgürtel
      const t = this.tileOf(p.x, p.y);
      this.thicket.add(t); this.bushAt.set(t, [...(this.bushAt.get(t) || []), img]);
    }
    if (!extra) return;
    const center = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
    const tileXY = (x, y) => { const a = (y - 16) / 16, b = x / 32; return [Math.round((a + b) / 2), Math.round((a - b) / 2)]; };
    const used = new Set([...this.rock, ...this.thicket]);
    const free = (tx, ty, e) => {
      if (tx < 1 || ty < 1 || tx >= N - 1 || ty >= N - 1) return false;
      const t = tx * N + ty, p = center(tx, ty);
      if (used.has(t) || s.tallAt(p.x, p.y) || !s.onLand(p.x, p.y) || !s.walkable(p.x, p.y, 16) || Math.abs(s.elev(p.x, p.y) - e) > 2 || s.inLift(p, 2)) return false;
      if (this.list.some((a) => dist(a, p) < 46 || (a.seats || []).some((q) => dist(q, p) < 46))) return false;
      return true;
    };
    const shape = () => {
      let sh = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      for (let r = Math.floor(Math.random() * 4); r > 0; r--) sh = sh.map(([x, y]) => [y, -x]);
      return Math.random() < 0.5 ? sh.map(([x, y]) => [-x, y]) : sh;
    };
    const place = (a, kind, r0, r1) => {
      const [ax, ay] = tileXY(a.x, a.y), e = s.elev(a.x, a.y);
      for (let k = 0; k < 40; k++) {
        const an = Math.random() * Math.PI * 2, d = r0 + Math.random() * (r1 - r0);
        const ox = Math.round(ax + Math.cos(an) * d), oy = Math.round(ay + Math.sin(an) * d), sh = shape();
        const tiles = sh.map(([x, y]) => [ox + x, oy + y]);
        if (!tiles.every(([tx, ty]) => free(tx, ty, e))) continue;
        for (const [tx, ty] of tiles) { used.add(tx * N + ty); this.addTile(kind, tx, ty, center(tx, ty)); }
        return true;
      }
      return false;
    };
    this.groundG = s.add.graphics().setDepth(-9.6e4);   // Bodenfarbe unter neuem Gras
    // Flusspferd: Weg zur Weide frei lassen
    for (const a of this.list.filter((o) => o.sp !== 'skink' && o.sp !== 'hippo' && o.sp !== 'mammoth' && o.sp !== 'deer' && o.sp !== 'smilodon' && o.sp !== 'rhino' && o.sp !== 'auk' && o.sp !== 'teratorn' && o.sp !== 'pika' && o.sp !== 'duck' && o.sp !== 'kangaroo' && o.sp !== 'quinkana' && o.sp !== 'megalania' && o.sp !== 'meiolania' && o.sp !== 'thunderbird' && o.sp !== 'echidna')) { place(a, 'rock', 2, 4); place(a, 'thicket', 2, 4); place(a, 'grass', 2.5, 5); }
  }
  addTile(kind, tx, ty, p) {
    const s = this.s, N = s.N, t = tx * N + ty;
    if (kind === 'rock') {
      // höher als die flachen Kalksteine der Karte: großer Stein, kleinerer obendrauf (sperrt sichtbar die Sicht)
      const fr = Math.floor(Math.random() * 3), flip = Math.random() < 0.5;
      const img = s.sprite('prop-limerock', fr, p.x, p.y).setScale((1.05 + Math.random() * 0.15) / s.RES, (1.35 + Math.random() * 0.2) / s.RES).setDepth(p.y).setFlipX(flip);
      s.sprite('prop-limerock', (fr + 1) % 3, p.x + (flip ? 5 : -5), p.y - 17).setScale(0.75 / s.RES, 1.0 / s.RES).setDepth(p.y + 0.1).setFlipX(!flip);
      s.blocks.push({ x: p.x, y: p.y - 2, r: 20, kind: 'limerock', img });
      this.rock.add(t);
    } else if (kind === 'thicket') {
      const imgs = [];
      for (const [dx, dy, sc] of [[-6, -3, 0.72], [7, 3, 0.66]]) {
        const img = s.sprite('prop-bush', 0, p.x + dx, p.y + dy).setScale(sc / s.RES).setDepth(p.y + dy);
        if (Math.random() < 0.5) img.setFlipX(true);
        img.rT = 0; img.ph = 0; img.sx0 = img.scaleX; img.sy0 = img.scaleY;
        imgs.push(img);
      }
      this.thicket.add(t); this.bushAt.set(t, imgs);
    } else {
      // hohes Gras: Bodenraute in Grasfarbe, ein Büschel, als neuer Fleck für die Rallen
      const tuft = s.isl.props.find((q) => q.kind === 'tallgrass');
      this.groundG.fillStyle(TALL_TOP, 1).fillPoints([{ x: p.x, y: p.y - 16 }, { x: p.x + 32, y: p.y }, { x: p.x, y: p.y + 16 }, { x: p.x - 32, y: p.y }], true);
      s.isl.tall[t] = 900 + this.list.length + tx;   // eigene Fleck-Nummer
      if (tuft) {
        const img = s.sprite(tuft.key, Math.floor(Math.random() * 4), p.x + (Math.random() - 0.5) * 10, p.y).setDepth(p.y);
        if (tuft.scale) img.setScale(tuft.scale / s.RES);
        if (Math.random() < 0.5) img.setFlipX(true);
        img.rT = 0; img.ph = (p.x * 0.013 + p.y * 0.021) % (Math.PI * 2); img.tk = t; img.fk = 1; img.sx0 = img.scaleX; img.sy0 = img.scaleY;
        if (!s.grassAt.has(t)) s.grassAt.set(t, []);
        s.grassAt.get(t).push(img); s.grassImgs.push(img);
      }
    }
  }

  // Blickrichtung im Kachelraum (y doppelt): gespiegelt = nach rechts, back = nach hinten oben
  facing(a) {
    if (a.catWatch && a.catWatch.until > this.s.time_) { const dx = a.catWatch.x - a.x, dy = (a.catWatch.y - a.y) * 2, l = Math.hypot(dx, dy) || 1; return { x: dx / l, y: dy / l }; }   // schaut zur Katze (Andre)
    if (a.sp === 'mammoth' && a.mode === 'goto') return { x: a.mirror ? 1 : -1, y: 0 };   // zum Futter: waagerecht in Laufrichtung
    if (a.faceAng !== undefined) return { x: Math.cos(a.faceAng), y: Math.sin(a.faceAng) };   // Papagei-Wächter: frei schwenkender Kegel
    // Blick (Andre, 27. Dezember 2026: nicht nur schräg nach unten): laufend in Laufrichtung, sonst waagerecht zur Bildseite,
    // je Umschauen etwas nach oben oder unten geneigt (a.gaze, + = nach unten); lookBack: Kopf schaut zurück
    const sx = (a.back ? (a.mirror ? -1 : 1) : (a.mirror ? 1 : -1)) * (a.lookBack ? -1 : 1);
    if (a.moving && a.goal) { const dx = a.goal.x - a.x, dy = (a.goal.y - a.y) * 2, l = Math.hypot(dx, dy); if (l > 4) return { x: dx / l, y: dy / l }; }
    if (a.back) return { x: sx / Math.SQRT2, y: -1 / Math.SQRT2 };
    const tl = a.gaze ?? GAZE_DEFAULT;
    return { x: sx * Math.cos(tl), y: Math.sin(tl) };
  }
  // halber Kegelwinkel; Mammut auf dem Weg zum Futter breit (Andre: ein Schritt nach oben reichte zum Ausweichen)
  coneOf(a) { return a.sp === 'mammoth' && a.mode === 'goto' ? MAM_GOTO_CONE : a.sp === 'smilodon' && a.mode === 'lurk' && !(a.glanceT > 0) ? CAT_LURK_CONE : a.lab.cone; }
  inCone(a, p) {
    const f = this.facing(a), vx = p.x - a.x, vy = (p.y - a.y) * 2, l = Math.hypot(vx, vy);
    return l < 1 || (f.x * vx + f.y * vy) / l >= Math.cos(this.coneOf(a));
  }
  // Sichtkegel am Boden, Strahl für Strahl mit den Regeln aus visible(): hinter Felsen und tief im Gebüsch Schatten, über Gras
  // und Gebüsch kürzer. Nur, solange das Tier schaut; orange, wenn es Ivy gerade sieht.
  drawCones() {
    const G = this.coneG;
    if (!G) return;
    G.clear();
    if (!this.cone) return;
    const s = this.s, v = s.cameras.main.worldView, RAYS = 30, STEP = 9;
    const quiet = s.isQuiet(), g = s.girl, recCone = !!(s.seq && s.seq.type === 'record' && s.seq.a && s.seq.a.sp === 'meiolania' && s.seq.a.lab);
    const hearOf = (a) => this.hearR(a, quiet) * (a.mode === 'carry' || a.mode === 'back' ? 0.5 : 1);
    const shown = (a) => !this.wx().fog || isoD(a, g) < W_FOG_SHOW;   // Nebel: nur in Ivys Nähe
    // nur das Tier, dessen Kreis (Sehen oder Hören) Ivy am nächsten ist (Andre, 25. Dezember 2026: viele Kreise nerven);
    // ?lab&cones=all zeigt alle. Abstand zum Rand, innen negativ; Sehen nach vorn bzw. hinten je nach Kegel
    let only = null;
    if (Q.get('cones') !== 'all') {
      let best = 1e9;
      for (const a of this.list) {
        if (a.state !== 'wild' || !this.calm(a) || (s.seq && s.seq.a === a && !recCone) || !shown(a)) continue;
        if (recCone) { if (s.seq.a !== a) continue; only = a; break; }   // Aufnahme bei der Hornschildkröte: ihr Kegel bleibt zu sehen, er kann sie abbrechen
        const d = isoD(a, g), hr = hearOf(a);
        let e = hr > 1 ? d - hr : 1e9;
        if (this.watching(a) && a.seeR) e = Math.min(e, d - a.seeR * (this.inCone(a, g) ? 1 : a.lab.behind));
        if (e < best) { best = e; only = a; }
      }
      if (!only) return;
    }
    for (const a of this.list) {
      if (only && a !== only) continue;
      if (a.state !== 'wild' || !this.calm(a) || (s.seq && s.seq.a === a && !recCone)) continue;
      if (a.x < v.x - 400 || a.x > v.right + 400 || a.y < v.y - 300 || a.y > v.bottom + 300) continue;
      // Hörkreis (Andre 25. Dezember 2026: man wusste nicht, ab wo es einen hört): gestrichelt, so weit hört es dich gerade
      // (schleichend oder gehend); blau, wenn es dich hört
      {
        const hr0 = hearOf(a);
        const hr = hr0, cy0 = a.y - s.elev(a.x, a.y), on = (a.heardT || 0) > 0, n = 40;
        if (hr > 1) {
        G.lineStyle(on ? 2 : 1.2, on ? this.hearInk[0] : this.hearInk[1], (on ? 0.75 : 0.4) * this.inkA);
        for (let i = 0; i < n; i += 2) {
          const t0 = i / n * Math.PI * 2, t1 = (i + 1) / n * Math.PI * 2;
          G.lineBetween(a.x + Math.cos(t0) * hr, cy0 + Math.sin(t0) * hr / 2, a.x + Math.cos(t1) * hr, cy0 + Math.sin(t1) * hr / 2);
        }
        }
      }
      if (!this.watching(a) || !a.seeR) continue;
      const f = this.facing(a), th = Math.atan2(f.y, f.x), half = this.coneOf(a), R = a.seeR;
      const cx = a.x, cy = a.y - s.elev(a.x, a.y), hot = (a.seesT || 0) > 0, own = this.tileOf(a.x, a.y);
      G.fillStyle(hot ? 0xE0902E : this.ink, hot ? 0.24 : 0.16 * (this.ink === 0xFFF7EA ? 1 : 0.75));
      const P = (t, r) => ({ x: cx + Math.cos(t) * r, y: cy + Math.sin(t) * r / 2 });
      // Strahlen auf einem festen Winkelraster (Andre: schwenkende Kegel flackerten), nur die Ränder werden angeschnitten
      const stepA = 2 * Math.PI / 96, i0 = Math.floor((th - half) / stepA), i1 = Math.ceil((th + half) / stepA);
      for (let i = i0; i < i1; i++) {
        const t0 = Math.max(th - half, i * stepA), t1 = Math.min(th + half, (i + 1) * stepA), tm = (i + 0.5) * stepA;
        if (t1 <= t0) continue;
        let deep = 0, from = -1;
        const close = (r) => { if (from >= 0) { G.fillPoints([P(t0, from), P(t1, from), P(t1, r), P(t0, r)], true); from = -1; } };
        let end = Math.min(R, Math.ceil(R / STEP) * STEP);
        for (let r = 0; r < R; r += STEP) {
          const q = P(tm, r + STEP / 2), tl = this.tileOf(q.x, q.y + (cy - a.y) * -1);   // Kachel am Boden (ohne Höhe)
          if (a.sp === 'parrot' && r < 48) { if (from < 0) from = r; continue; }
          if (tl !== own && this.rock.has(tl)) { end = r; break; }
          if (tl !== own && this.thicket.has(tl) && (deep += STEP) > THICKET_SEE) { end = r; break; }
          const ok = !(r + STEP / 2 > R * GRASS_SEE && (s.tallAt(q.x, q.y - (cy - a.y)) || this.thicket.has(tl)));
          if (ok && from < 0) from = r;
          if (!ok) close(r);
        }
        close(Math.min(R, end));
      }
      // dahinter: kleiner Kreis, so weit sieht es nach hinten
      if (a.lab.behind > 0.05) G.lineStyle(1, this.ink, 0.18).strokeEllipse(cx, cy, R * a.lab.behind * 2, R * a.lab.behind);
    }
  }

  // ---------- Wege ----------
  walkTo(a, dt, v, done) {
    const s = this.s;
    if (!a.goal) { done(); return; }
    const before = dist(a, a.goal);
    const st = s.step(a, a.goal, v * dt, false, false);   // ohne Ausweichlenken: das zappelte an Kanten hin und her
    if (st > 0.01) { a.moving = true; s.walkFrames(a, st, dt); } else a.moving = false;
    // kommt es nicht näher (Kante, Stufe), gibt es nach kurzer Zeit auf und bleibt, wo es ist
    a.stuckT = before - dist(a, a.goal) < v * dt * 0.3 ? (a.stuckT || 0) + dt : 0;
    if (st <= 0.01 || dist(a, a.goal) < 2 || a.stuckT > 0.4) { a.moving = false; a.goal = null; a.stuckT = 0; a.home = { x: a.x, y: a.y }; done(); }
    else if (a.mode === 'flee' || a.mode === 'sprint') a.sus = 1;   // auf der Flucht bleibt der Verdacht voll
  }
  // Weg zum Futter auf anderer Höhe (Rampe): höchstens doppelt so weit wie die Riechweite; ein Fehlschlag gilt 3 s
  pathTo(a, f, sm) {
    const s = this.s;
    if (!s.findPath || (a.noPath && a.noPath.f === f && a.noPath.t > s.time_)) return null;
    const p = s.findPath({ x: a.x, y: a.y }, { x: f.x, y: f.y });
    let l = 0, c = a;
    if (p) for (const q of p) { l += dist(c, q); c = q; }
    if (!p || l > sm * 2 || dist(c, f) > 24) { a.noPath = { f, t: s.time_ + 3 }; return null; }
    return p;
  }
  // Ziel p von a aus geradeaus erreichbar: begehbar, gleiche Höhe, nicht an eine Kante
  reach(a, p) {
    const s = this.s, l = dist(a, p), e = s.elev(a.x, a.y);
    for (let r = 0; r <= l; r += 12) {
      const k = l ? r / l : 0, x = a.x + (p.x - a.x) * k, y = a.y + (p.y - a.y) * k;
      if (!s.walkable(x, y, 8) || Math.abs(s.elev(x, y) - e) > 4 || (s.height && s.badSpot(x, y) && !s.badSpot(a.x, a.y))) return false;
    }
    return true;
  }
  spotNear(c, r) {
    const s = this.s;
    for (let k = 0; k < 14; k++) {
      const an = Math.random() * Math.PI * 2, rr = r * (0.3 + 0.7 * Math.random());
      const p = { x: c.x + Math.cos(an) * rr, y: c.y + Math.sin(an) * rr * 0.5 };
      if (this.reach(c, p)) return p;
    }
    return null;
  }
  away(a, from, [r0, r1]) {
    const s = this.s, base = Math.atan2(a.y - from.y, a.x - from.x);
    for (let k = 0; k < 24; k++) {
      const an = base + (Math.random() - 0.5) * (0.6 + k * 0.12), r = rnd([r0, r1]);
      const p = { x: a.x + Math.cos(an) * r, y: a.y + Math.sin(an) * r * 0.5 };
      if (this.reach(a, p)) return p;
    }
    return null;
  }
  grassNear(a, r0, r1) {
    const s = this.s, id = s.tallAt(a.x, a.y), tiles = (id && s.patchTiles.get(id)) || [];
    const ok = tiles.filter((p) => { const d = dist(p, a); return d > r0 && d < r1 && this.reach(a, p); });
    return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
  }
  otherPatch(a, g) {
    const s = this.s, own = s.tallAt(a.x, a.y), dg = dist(a, g);
    const all = [];
    for (const [id, tiles] of s.patchTiles) {
      if (id === own) continue;
      for (const p of tiles) {
        const d = dist(p, a);
        if (d > 200 && d < 700 && dist(p, g) > dg + 60 && this.reach(a, p)) all.push(p);
      }
    }
    return all.length ? all[Math.floor(Math.random() * all.length)] : null;
  }

  // ---------- Bild ----------
  frame(a) {
    if (a.sp === 'flyingfox' || a.sp === 'parrot' || a.sp === 'mammoth' || a.sp === 'deer' || a.sp === 'smilodon' || a.sp === 'rhino' || a.sp === 'auk' || a.sp === 'teratorn' || a.sp === 'pika' || a.sp === 'duck' || a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thunderbird' || a.sp === 'echidna') return null;   // Bilder wie im Spiel
    if (this.asleep(a) && a.sp !== 'rail' && a.sp !== 'skink') return a.sp === 'tortoise' ? ['tortoise-hide', 11] : [`${a.sp}-idle`, 0];   // Nacht: schläft (Ralle geduckt, Skink döst)
    const s = this.s, FPS = this.k.FPS, fr = s.time_ * FPS + 17 * a.i, sp = a.sp;
    const idle = [`${sp}-${a.back ? 'idleBack' : 'idle'}`, fr];
    const walk = [`${sp}-${a.back ? 'walkBack' : 'walk'}`, a.walkAcc];
    if (sp === 'dodo') {
      if (a.mode === 'busy' || a.mode === 'gulp') return ['dodo-eat', fr * (a.mode === 'gulp' ? 1.8 : 1)];
      return a.moving ? walk : idle;
    }
    if (sp === 'hippo') {
      const m = a.mode;
      if (m === 'float' || m === 'under') return ['hippo-float', fr];
      if (m === 'swimOut' || m === 'swimIn') return ['hippo-swim', fr];
      if (m === 'dive') return ['hippo-dive', Math.min(11, a.modeT * 15)];
      if (m === 'flee') return [a.back ? 'hippo-runBack' : 'hippo-run', a.walkAcc];
      if (m === 'sniff') return ['hippo-sniff', fr];
      if (a.moving) return walk;
      if (m === 'busy') return ['hippo-graze', fr];
      if (a.sus > a.lab.wary) return ['hippo-alarm', fr];
      return idle;
    }
    if (sp === 'lemur') {
      if (a.mode === 'up') return ['lemur-cling', fr];
      if (a.mode === 'down') return ['lemur-climb', 11 - (Math.floor(a.walkAcc) % 12)];
      if (a.mode === 'climb') return ['lemur-climb', a.walkAcc];
      if (a.moving) return walk;
      if (a.mode === 'watch') return ['lemur-wary', fr];
      if (a.mode === 'busy') return ['lemur-groom', fr];
      if (a.mode === 'eat') return ['lemur-eat', fr];
      return idle;
    }
    if (sp === 'skink') {
      if (a.mode === 'busy') return ['skink-doze', fr];
      return a.moving ? walk : idle;
    }
    if (sp === 'tortoise') {
      if (a.mode === 'shell' || a.hideT > 0.01) return ['tortoise-hide', Math.round(a.hideT * 11)];
      if (a.mode === 'busy' || a.mode === 'eat') return ['tortoise-eat', fr];
      if (a.mode === 'watch' && a.sus > a.lab.wary) return ['tortoise-alarm', Math.min(23, a.modeT * FPS)];
      return a.moving ? walk : idle;
    }
    if (a.mode === 'sprint') return [a.back ? 'rail-runBack' : 'rail-run', a.walkAcc];
    if (a.mode === 'carry') return [a.back ? 'rail-runBack' : 'rail-run', a.walkAcc];
    if (a.mode === 'eat') return ['rail-eat', fr];
    if (a.mode === 'busy' || a.mode === 'hidden') return ['rail-hide', fr];
    return a.moving ? walk : idle;
  }
  // Anzeige über dem Tier (Test, Andre 24. Dezember 2026), vier Stufen, von leise nach laut:
  // - wachsam (Kopf hoch, bemerkt Ivy aber nicht): kleines, blasses Auge ohne Scheibe, die Pupille schaut sich um
  // - hört dich: Ohr auf dunkler Scheibe, Schallwellen auf Ivys Seite
  // - sieht dich: großes Auge auf dunkler Scheibe, Pupille fest auf Ivy, orange Rand; hört es dich dazu, auch die Wellen
  // - beschäftigt und noch misstrauisch: blasses geschlossenes Auge
  // Der Bogen zeigt immer den Verdacht (im Panzer: wie lange noch). Gibt false zurück, wenn nichts zu zeigen ist.
  // Tierradar (Kapsel-Bonus): schmaler Balken unter dem Symbol, wie lange es noch frisst, sich putzt oder schläft
  drawLeft(G, a, x, y) {
    if (!a.lab || a.state !== 'wild' || a.leaves || a.sp === 'parrot') return;
    if (a.sp === 'flyingfox') {   // Flughund: Balken nur im Zank (wie lange noch)
      if (a.mode !== 'quarrel') return;
      const left = Math.max(0, 1 - (a.t || 0) / this.quarrelT()), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      return;
    }
    if (this.s.seq && this.s.seq.a === a) return;
    if (this.wx().fog && isoD(a, this.s.girl) > W_FOG_SHOW) return;
    if (a.sp === 'duck') {   // Ente: wie lange sie noch gründelt bzw. frisst
      if (a.mode !== 'dabble' && a.mode !== 'eat' && a.mode !== 'pause') return;
      const left = Math.max(0, 1 - a.modeT / (a.modeFor || 1)), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      return;
    }
    if (a.sp === 'kangaroo' || a.sp === 'quinkana' || a.sp === 'megalania' || a.sp === 'meiolania' || a.sp === 'thunderbird' || a.sp === 'echidna') {   // Riesenwaran: wie lange die Dingos noch fressen, Hecheln, Zischen; Känguru: Trinkschub, Zweig, Trommeln; Krokodil: Fressen, Dösen, Sonnen, Fauchen
      if (a.mode !== 'freeze' && !(a.sp === 'echidna' ? ECH_DOWN.has(a.mode) : a.sp === 'thunderbird' ? TB_DOWN.has(a.mode) : a.sp === 'meiolania' ? HORN_DOWN.has(a.mode) || a.mode === 'stare' : a.sp === 'megalania' ? a.mode === 'tired' || (a.mode === 'watch' && a.eating) : a.sp === 'quinkana' ? CROC_NAP.has(a.mode) : a.mode === 'drink' || a.mode === 'browse')) return;
      const left = Math.max(0, 1 - a.modeT / (a.modeFor || 1)), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      return;
    }
    if (a.sp === 'pika') {   // Pfeifhase: Knabbern, Heuhaufen, versperrter Bau
      if (a.mode !== 'eat' && a.mode !== 'ready' && a.mode !== 'cornered') return;
      const left = Math.max(0, 1 - a.modeT / (a.modeFor || 1)), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      return;
    }
    if (a.sp === 'teratorn') {   // Teratorn: Fressschub bzw. Sonnenbad
      if (a.mode !== 'eat' && a.mode !== 'sun') return;
      const left = Math.max(0, 1 - a.modeT / (a.modeFor || 1)), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      return;
    }
    if (a.sp === 'auk') {   // Alk: wie lange er noch am Fisch frisst bzw. sich putzt
      if (a.mode !== 'gulp' && a.mode !== 'preen') return;
      const left = Math.max(0, 1 - a.modeT / (a.mode === 'preen' ? a.modeFor || 3 : 3.5 * this.eatK)), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      return;
    }
    if (a.sp === 'rhino') {   // Nashorn: wie lange es noch aufgeregt ist (das Aufnahmefenster)
      if (!(a.agT > 0) || !RHINO_CALM.has(a.mode)) return;
      const left = Math.min(1, a.agT / RHINO_AG), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
      G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
      G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
      return;
    }
    const m = a.mode, cat = (a.sp === 'smilodon' && (m === 'lurk' || m === 'doze' || m === 'roar')) || (a.sp === 'deer' && m === 'bellow');   // Katze lauert, döst, brüllt; Hirsch röhrt: wie lange noch
    if (!cat && m !== 'busy' && m !== 'eat' && m !== 'gulp') return;
    if (a.sp === 'mammoth' && m !== 'eat') return;
    if ((a.sp === 'smilodon' || a.sp === 'deer') && !cat) return;
    const total = cat ? (m === 'lurk' ? a.lurkFor : a.modeFor) : a.sp === 'mammoth' ? this.s.herds.eatDur(a) : m === 'eat' && a.sp === 'lemur' ? a.lab.eatT * this.eatK : a.modeFor;
    if (!(total > 0)) return;
    const left = Math.max(0, 1 - (a.sp === 'mammoth' ? a.eatT || 0 : a.modeT) / total), CS = this.k.CS, w = 26 * CS, h = 4 * CS, bx = x - w / 2, by = y + 12 * CS;
    G.fillStyle(0x2C3A44, 0.55).fillRoundedRect(bx - CS, by - CS, w + 2 * CS, h + 2 * CS, 2.5 * CS);
    G.fillStyle(left < 0.25 ? 0xE0902E : 0x4FAE5E, 0.95).fillRoundedRect(bx, by, Math.max(h, w * left), h, 2 * CS);
  }
  // erschreckt, weil die Frucht zu nah eingeschlagen ist (Andre, 26. Dezember 2026): Frucht im dunklen Kreis mit vollem rotem Ring
  drawPlopSpook(G, x, y, pop) {
    const CS = this.k.CS, r = 12 * CS * pop;
    G.fillStyle(0x2C3A44, 0.6 * pop).fillCircle(x, y, r);
    G.lineStyle(2.5, 0xC0504D, 0.95 * pop).strokeCircle(x, y, r);
    G.fillStyle(0xD9543F, pop).fillCircle(x, y + 1 * CS * pop, 4.6 * CS * pop);
    G.fillStyle(0x5E9A45, pop).fillEllipse(x + 2.4 * CS * pop, y - 4 * CS * pop, 4.4 * CS * pop, 2.2 * CS * pop);
  }
  drawIcon(G, a, x, y) {
    if (!a.lab || a.state !== 'wild') return false;
    if (this.s.seq && this.s.seq.a === a) { a.eyeT = 0; return false; }   // beim Aufnehmen kein Symbol
    if (a.mode === 'flee' || a.mode === 'sprint' || a.mode === 'hidden' || a.mode === 'under' || a.mode === 'retreat' || a.mode === 'dive' || a.mode === 'fly' || a.leaves) return false;
    const s = this.s, CS = this.k.CS, open = this.watching(a);
    if (a.sp === 'mammoth' && !s.herds.showsIcon(a)) return false;   // Herde: nur die Leitkuh zeigt den gemeinsamen Ring
    if (this.wx().fog && isoD(a, s.girl) > W_FOG_SHOW) return false;   // Nebel: nur in Ivys Nähe
    if (a.callShowT > 0) {
      // Ralle ruft nachts: kleine Note (verrät ihren Platz)
      const k = Math.min(1, a.callShowT / 0.4);
      G.fillStyle(0xFFF7EA, 0.9 * k).fillCircle(x - 3 * CS, y + 4 * CS, 3.4 * CS);
      G.lineStyle(1.8 * CS, 0xFFF7EA, 0.9 * k).lineBetween(x + 0.2 * CS, y + 4 * CS, x + 0.2 * CS, y - 8 * CS).lineBetween(x + 0.2 * CS, y - 8 * CS, x + 5 * CS, y - 5 * CS);
      return true;
    }
    const sees = (a.seesT || 0) > 0, hears = (a.heardT || 0) > 0, loud = sees || hears;
    const fill = a.mode === 'shell' ? Math.max(0, a.shellT / SHELL_T) : Math.min(1, a.sus);
    if (a.wantT > 0 && !loud) {
      // will Futter, traut sich nicht: kleine Frucht in einer hellen Blase
      const r0 = 9 * CS, by = y - 2 * CS;
      G.fillStyle(0xFFF7EA, 0.92).fillCircle(x, by, r0);
      G.fillStyle(0xD9543F, 1).fillCircle(x, by + 1 * CS, 4.6 * CS);
      G.fillStyle(0x5E9A45, 1).fillEllipse(x + 2.4 * CS, by - 4 * CS, 4.4 * CS, 2.2 * CS);
      G.fillStyle(0xFFF7EA, 0.92).fillCircle(x - r0 * 0.7, by + r0 * 1.05, 2 * CS);
      return true;
    }
    if (!open && !loud && fill < 0.03) {
      a.eyeT = 0;
      if (!this.asleep(a)) return false;
      // schläft: zwei kleine „z“
      const z = (zx, zy, k) => G.lineStyle(1.6 * CS, 0xFFF7EA, 0.7).beginPath().moveTo(zx - 3 * k, zy - 3 * k).lineTo(zx + 3 * k, zy - 3 * k).lineTo(zx - 3 * k, zy + 3 * k).lineTo(zx + 3 * k, zy + 3 * k).strokePath();
      const b = (s.time_ * 0.8 + a.i * 0.3) % 1;
      z(x - 3 * CS, y + 2 * CS - b * 3 * CS, CS); z(x + 4 * CS, y - 6 * CS - b * 3 * CS, CS * 0.75);
      return true;
    }
    // nur die Frucht gehört, Ivy noch unbemerkt: kleine Frucht im Kreis, der Verdachtsbogen läuft drumherum (statt des Auges)
    if (!a.noticed && a.plopSus && fill > 0.03) {
      const r = 12 * CS, col = fill >= 0.99 ? 0xC0504D : fill > a.lab.wary ? 0xE0902E : 0xFFF7EA;
      G.fillStyle(0x2C3A44, 0.6).fillCircle(x, y, r);
      G.lineStyle(2.5, col, 0.9).beginPath();
      G.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + fill * Math.PI * 2, false);
      G.strokePath();
      G.fillStyle(0xD9543F, 1).fillCircle(x, y + 1 * CS, 4.6 * CS);
      G.fillStyle(0x5E9A45, 1).fillEllipse(x + 2.4 * CS, y - 4 * CS, 4.4 * CS, 2.2 * CS);
      a.eyeT = 0;
      return true;
    }
    // Aufploppen nur bei „bemerkt dich“
    a.eyeT = loud ? Math.min(1, (a.eyeT || 0) + 1 / 7) : 0;
    const pop = loud ? 0.75 + 0.25 * Math.min(1, a.eyeT * 1.4) + (a.eyeT < 1 ? 0.15 * Math.sin(a.eyeT * Math.PI) : 0) : 0.7;
    const r = 13 * CS * pop, hot = fill > a.lab.wary;
    const col = fill >= 0.99 ? 0xC0504D : hot ? 0xE0902E : 0xFFF7EA;
    const side = s.girl.x >= a.x ? 1 : -1;
    if (loud) {
      G.fillStyle(0x2C3A44, 0.72).fillCircle(x, y, r);
      if (sees) G.lineStyle(2 * CS, 0xE0902E, 0.9).strokeCircle(x, y, r);
    }
    if (fill > 0.03) {
      G.lineStyle(loud ? 3 : 2, col, loud ? 0.95 : 0.6).beginPath();
      G.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + fill * Math.PI * 2, false);
      G.strokePath();
    }
    const w = 8.5 * CS * pop, h = 5.2 * CS * pop;
    const almond = () => { const pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16 * Math.PI * 2; pts.push({ x: x + Math.cos(t) * w, y: y + Math.sin(t) * Math.abs(Math.sin(t)) * h * 1.15 }); } return pts; };
    if (sees) {
      // sieht dich: Pupille fest auf Ivy
      G.fillStyle(0xFFF7EA, 1).fillPoints(almond(), true);
      const dx = s.girl.x - a.x, dy = (s.girl.y - a.y) * 2, l = Math.hypot(dx, dy) || 1;
      const px = x + dx / l * w * 0.38, py = y + dy / l * h * 0.3;
      G.fillStyle(0x2C3A44, 1).fillCircle(px, py, h * 0.72);
      G.fillStyle(0xFFFFFF, 0.9).fillCircle(px - h * 0.25, py - h * 0.28, h * 0.22);
    } else if (hears) {
      // hört dich: ein gefülltes Ohr (Muschel oben rund, unten das Läppchen), innen eine dunkle Windung; zu Ivy gedreht
      const er = 5.6 * CS * pop, sx = -side, ex = x, ey = y - 1.6 * CS;
      const P = (u, v) => ({ x: ex + sx * u * er, y: ey + v * er });
      const out = [];
      for (let k = 0; k <= 14; k++) { const t = Math.PI * (0.95 + k / 14 * 1.15); out.push(P(Math.cos(t) * 0.9, Math.sin(t))); }   // Muschel oben (von links unten über oben nach rechts)
      out.push(P(0.78, 0.55), P(0.55, 1.05), P(0.22, 1.5), P(-0.12, 1.55), P(-0.32, 1.3), P(-0.3, 0.85), P(-0.62, 0.45));   // rechts hinunter zum Läppchen, zurück
      G.fillStyle(0xFFF7EA, 1).fillPoints(out, true);
      G.lineStyle(1.8 * CS, 0x2C3A44, 0.9).beginPath();
      for (let k = 0; k <= 10; k++) { const t = Math.PI * (1.05 + k / 10 * 0.95), q = P(Math.cos(t) * 0.45, Math.sin(t) * 0.5 + 0.05); if (k) G.lineTo(q.x, q.y); else G.moveTo(q.x, q.y); }
      { const q = P(0.3, 0.75); G.lineTo(q.x, q.y); }
      G.strokePath();
    } else if (open) {
      // nur wachsam: blasses Auge ohne Scheibe, die Pupille wandert hin und her (schaut sich um)
      G.fillStyle(0xFFF7EA, 0.55).fillPoints(almond(), true);
      G.lineStyle(1.4 * CS, 0x2C3A44, 0.35).strokePoints(almond(), true);
      const px = x + this.facing(a).x * Math.SQRT2 * w * 0.4;   // schaut in seine Blickrichtung
      G.fillStyle(0x2C3A44, 0.55).fillCircle(px, y, h * 0.6);
    } else {
      // beschäftigt, noch misstrauisch: blasses geschlossenes Auge
      G.lineStyle(2 * CS, 0xFFF7EA, 0.6).beginPath();
      G.arc(x, y - h * 0.9, w * 0.95, Math.PI * 0.2, Math.PI * 0.8, false);
      G.strokePath();
    }
    if (hears) {
      // Schallwellen auf Ivys Seite
      const ph = (s.time_ * 2.2) % 1;
      for (let k = 0; k < 2; k++) {
        const q = (ph + k * 0.5) % 1, rr = r + (3 + q * 9) * CS;
        G.lineStyle(2.4 * CS, 0xFFF7EA, 0.95 * (1 - q)).beginPath();
        G.arc(x, y, rr, side > 0 ? -0.55 : Math.PI - 0.55, side > 0 ? 0.55 : Math.PI + 0.55, false);
        G.strokePath();
      }
    }
    return true;
  }

  // ---------- Anzeige (nur im Labor) ----------
  hud() {
    const el = this.el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:10px;top:96px;z-index:50;background:rgba(255,250,238,.93);color:#3a3a2e;font:12px/1.45 system-ui,sans-serif;'
      + 'padding:8px 10px;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.18);pointer-events:none;min-width:230px';
    document.body.appendChild(el);
    this.s.events.once('shutdown', () => el.remove());
  }
  hudDraw() {
    if (!this.el) return;
    const s = this.s, bar = (v) => { const n = Math.round(Math.min(1, v) * 8); return '<span style="font-family:monospace;color:' + (v >= 1 ? '#c0504d' : v > 0.4 ? '#d08a2a' : '#4FAE5E') + '">' + '█'.repeat(n) + '░'.repeat(8 - n) + '</span>'; };
    const rows = this.list.map((a) => {
      const warm = a.sp === 'parrot' && a.flock && a.flock.lab && a.flock.lab.w === a ? ' · <b>Wächter</b>' : a.sp === 'skink' && a.state === 'wild' ? ` · warm ${Math.round(a.warm * 100)} %` : a.sp === 'lemur' && a.state === 'wild' ? (a.mode === 'up' && a.shyT > 0 ? ` · scheu noch ${Math.ceil(a.shyT)} s` : a.mode === 'up' ? ' · Krach holt ihn herunter' : a.seatT !== undefined && (a.mode === 'busy' || a.mode === 'watch') ? ` · unten noch ${Math.max(0, Math.ceil(LEM_SEAT - a.seatT))} s` : '') : '';
      const st = a.state !== 'wild' ? 'gefangen' : a.relocating ? MODE.reloc : (MODE[a.mode] || a.mode) + (a.wantT > 0 ? ' · <b style="color:#d08a2a">will Futter, du bist zu nah</b>' : '') + (this.calm(a) && a.relocT < 6 ? ` · zieht gleich um` : '');
      return `<div>${NAME[a.sp]} ${a.i + 1}: ${bar(a.state === 'wild' ? a.sus : 0)} ${st}${warm}${a.spooks ? ` · <b style="color:#c0504d">${a.spooks}× erschreckt</b>` : ''}</div>`;
    }).join('');
    const cover = this.list.some((a) => a.state === 'wild' && a.hiddenFrom && isoD(a, s.girl) < 400);
    const ivy = `${s.isQuiet() ? 'schleicht' : s.isRunning() ? 'rennt' : 'geht'}${s.tallAt(s.girl.x, s.girl.y) ? ' · im hohen Gras' : ''}${cover ? ' · hinter Deckung' : ''} · Futter ${this.food}`;
    this.el.innerHTML = `<b>Labor · Schritt 1: Anschleichen</b> <span style="color:#7a7a6a">(K: Sichtkegel)</span><div style="color:#7a7a6a">Ivy: ${ivy} · ${s.weather.sun ? 'Sonne' : 'Wolken'}</div>${rows}`;
  }
}
