// Sammlung und Crew (plan.md 3b.3–3b.5, Schritt 3): Jedes gerettete Tier wird im Browser gespeichert, mit ausgewürfelten
// Nebeneigenschaften. Forscher studieren Tiere ihres Fachgebiets (Forschungspunkte: normal 1, selten 2, episch 3), und deren
// Boni gelten für die nächste Expedition, wenn der Forscher auf der Arche mitfährt (bis zu 3 Plätze). Prof. Noah ist Generalist
// mit anfangs 2 Punkten; Forscher steigen mit ihren Fahrten auf (plan.md 3b.12). Abgegebene Tiere kommen an die Pinnwand und bringen Ansehen; ist sie voll, kommt ein Brief mit 3 Bewerbern
// (Schritt 4, plan.md 3b.10). Arten-Boni zählen je Art nur einmal (der stärkste), Nebeneigenschaften zählen zusammen.
// Zahlen sind Schätzwerte (plan.md 3b.9, 3b.10).
//
// Testen: ?wipe vergisst die Sammlung, ?gift schenkt einmal 8 Tiere (normal, selten, episch gemischt), ?team einmal 4 Forscher.

import { LANG } from './text.js';
import { getItem, setItem, removeItem } from './store.js';

const KEY = 'unextinct.collection';
const STAGE = { normal: 0, rare: 1, epic: 2 };
export const POINTS = { normal: 1, rare: 2, epic: 3 };

// Arten-Boni, Werte je Stufe [normal, selten, episch]. Säugetiere helfen bei der Spur zum Endling (plan.md 3b.5).
// Neues Fangsystem (Standard, ?alt: altes; src/lab.js NEU, hier ohne Import wegen des Kreises collection → lab → sound → collection):
// Futter und Schleichen sind Grundfertigkeiten, Inseltiere bieten je einen Boost (Andre, 25. Dezember 2026)
export const NEU_CATCH = !new URLSearchParams(location.search).has('alt');   // neues Fangsystem (Standard, ?alt: altes; src/lab.js NEU)
export const SPECIES_BONUS = {
  tortoise: [2, 4, 6],                                            // Langlebiger Zeitkern: Tank größer (war 3/5/8, plan.md 3b.12)
  skink: [2, 4, 6],                                               // Sonnenspeicher: Sonne gibt beim Ankommen Energie (war 1/2/3, Andre 23. Dezember 2026: löst nur auf ~35 % der Lichtungen aus)
  dodo: [{ n: 1, big: 0 }, { n: 1, big: 15 }, { n: 2, big: 0 }],  // Spürsinn: mehr Erdhügel (big: großer Bernstein +15 Prozentpunkte)
  rail: [{ dice: 1 }, { dice: 2 }, { cards: 3 }],                 // Späherin: mehr Würfel, episch immer 3 Karten
  parrot: [0.03, 0.05, 0.08],                                     // Seltenheitsfänger: mehr seltene Tiere (war 5/8/12 %)
  flyingfox: [{ both: 0.2 }, { both: 0.35 }, { both: 0.35, start: 1 }],   // Nachtflug: so oft tragen alle Karten einen Hinweis; III startet mit 1
  lemur: [{ keep: 1 }, { keep: 3 }, { keep: 3, plus: 1 }],        // Duftmarke: so viele Hinweise bleiben ohne Endling für den nächsten Durchlauf
  hippo: [1, 2, 3],                                               // Flusspfad: jeder Sprung zu einer Fluss-Lichtung billiger (Andre, 9. Dezember 2026)
  mammoth: [1, 2, 3],                                             // Trampelpfad: jeder Sprung zu einer Eiszeit-Lichtung billiger (Andre, 10. Dezember 2026)
  rhino: [1, 2, 3],                                               // Durchbruch: Eiszeit-Lichtung komplett +n Energie (Andre, 10. Dezember 2026)
  deer: [1.5, 2, 3],                                              // Ruhepuls: Alarm-Ringe laufen so viel schneller ab (Andre, 11. Dezember 2026; war Kapsel-Bonus)
  auk: [1, 2, 3],                                                 // Fischzug: je Lichtung geben die ersten n Fische +1 Energie (Andre, 11. Dezember 2026)
  duck: [{ more: 0.35 }, { more: 0.35, max: 3 }, { more: 0.35, max: 3, four: 1 }],   // Zugvogel: Kapsel-Karten öfter, II höchstens 3 Kapseln, III Kapsel 1 aus 4 (Andre, 11. Dezember 2026)
  pika: [{ every: 2, n: 1 }, { every: 1, n: 1 }, { every: 1, n: 2 }],   // Wintervorrat: beim Ankommen auf jeder (zweiten) Lichtung +n Energie (Andre, 11. Dezember 2026)
  smilodon: [{ every: 2 }, { every: 1 }, { every: 1, keep: 1 }],  // Beuteblick: an jeder (zweiten) Reling eine Karte tauschen; III: neue Karte mindestens so selten (Andre, 11. Dezember 2026)
  quinkana: [{ n: 1 }, { n: 2 }, { n: 2, fish: 1 }],             // Watfährte: Tiefwasser-Schatten je Lichtung, III dazu Tiefenfische (src/fishing.js; Andre, 19. Dezember 2026)
  megalania: [1, 2, 3],                                          // Witterung: I seltene Tiere markiert, II auch epische, III dazu ein Pfeil am Bildrand (Andre, 19. Dezember 2026)
  meiolania: [0.5, 0.25, 0],                                     // Huckepack: läuft am Ende der Schlange mit, laute Tiere reiten auf ihr und sind so viel mal so weit zu hören (src/lineNoise.js; Andre, 19. Dezember 2026)
  kangaroo: [0.25, 0.4, 0.6],                                     // Beutel: so oft hat auf einer Lichtung ein kleines Tier ein Junges dabei (src/young.js; Andre, 18. Dezember 2026)
  echidna: [1, 2, 3],                                             // Einigeln: so oft je Lichtung kostet Aufschrecken nicht den sanften Fang, Stachelkugel statt rotem „!“ (Andre, 21. Dezember 2026)
  parakeet: [1, 2, 3],                                           // Gezwitscher: so viele zufällige Eigenschaften (Haupt- oder Nebenfähigkeit) der Crew-Tiere laufen auf höchster Stufe (chirp unten; Andre, 21. Dezember 2026)
  thunderbird: [1, 2, 3],                                        // Donnerlauf: jeder Sprung zu einer Australien-Lichtung kostet n weniger (Andre, 22. Dezember 2026)
  thylacine: [0.5, 0.75, 1],                                     // Vertrauter: so oft kommt auf einer Lichtung ein friedliches Tier gleich zu Ivy und folgt wie ein Beutelwolf (src/thylacine.js fam; Andre, 21. Dezember 2026)
  teratorn: [0.06, 0.1, 0.15],                                   // Rückenwind: Ivy läuft auf den Lichtungen so viel schneller, zählt zu Flinke Schuhe aus der Kapsel dazu (Andre, 11. Dezember 2026)
};// Neues Fangsystem: Dodo = Vielfraß (mehr Futter, und es wird länger gefressen; Andre: Menge allein ist lahm, mit einer zweiten Eigenschaft gut),
// Skink = Tarnfarbe (beim Schleichen sehen die Tiere nur so weit, sonst 0,6)
export const HORN_CHAIN = [25, 30, 40];   // Hornschildkröte, Langer Atem: so viele Sekunden hält der Schwung (sonst 20)
if (NEU_CATCH) { SPECIES_BONUS.dodo = [{ bag: 1, eat: 1.2 }, { bag: 2, eat: 1.35 }, { bag: 3, eat: 1.5 }]; SPECIES_BONUS.skink = [0.5, 0.42, 0.35]; SPECIES_BONUS.hippo = [0.6, 0.4, 0.2]; SPECIES_BONUS.mammoth = [3, 2, 1]; SPECIES_BONUS.rail = [1.3, 1.6, 2]; SPECIES_BONUS.deer = [0.85, 0.75, 0.65]; SPECIES_BONUS.smilodon = [1, 2, 3]; SPECIES_BONUS.rhino = [1, 2, 3]; SPECIES_BONUS.pika = [{ spots: 1, bag: 0 }, { spots: 2, bag: 0 }, { spots: 2, bag: 1 }]; SPECIES_BONUS.duck = [1.3, 1.6, 2]; SPECIES_BONUS.megalania = [2, 3, 4]; SPECIES_BONUS.thunderbird = [{ every: 2 }, { every: 1 }, { every: 1, rare: 0.25 }]; }   // Riesenwaran: Witterung neu (Beute je Lichtung, als erstes gefangen +n; Andre, 29. Dezember 2026)   // Ente: Lockente (Futter wird von weiter her gerochen; Zugvogel nur noch mit ?alt)   // Pfeifhase: Hamstervorrat (mehr Futterstellen, III dazu Beutel +1)   // Wollnashorn: Dickschädel (in der Wehe gefangen +n, zielt genauer auf Wehen)   // Säbelzahnkatze: Überraschungsangriff (in der Schreckstarre gefangen +n; Tempo-Stil)   // Riesenhirsch: Ruhepuls neu (Wahrnehmungsring füllt sich langsamer; Andre 27. Dezember 2026)   // Rotralle: Hetzjagd (Schreckstarre länger, Tempo-Stil; Andre 27. Dezember 2026)   // Mammut: Trampelpfad neu (je n gerettete Tiere einer Lichtung +1, Junge zählen mit)   // Flusspferd: Weicher Tritt (Rascheln, Platschen leiser)


// Nebeneigenschaften: Werte je Stufe [1, 2, 3] (plan.md 3b.12). Die Stufe wird je Tier ausgewürfelt (TRAIT_LV).
export const TRAITS = {
  amberNose: [{ all: 0, big: 1 }, { all: 1, big: 0 }, { all: 1, big: 1 }],   // jeder Bernstein +all, großer und mit Insekt noch +big (nur die beste zählt; gesenkt 23. Dezember 2026, Andre)
  insectLuck: [3, 6, 10],                             // Bernstein mit Insekt n-mal so oft (war 2/3/4, Andre 23. Dezember 2026)
  gentle: [3, 2, 1],                                  // jeder n-te sanfte Fang +1 (Stufen zählen zusammen, höchstens 3)
  thorough: [1, 2, 3],                                // Lichtung komplett +n
  radiant: [{ rare: 0, epic: 1 }, { rare: 1, epic: 1 }, { rare: 1, epic: 2 }],   // seltene / epische Tiere geben mehr (nur das stärkste zählt)
  weatherproof: [2, 3, 5],                            // Regen, Nebel oder Schnee gibt beim Ankommen +n (war 1/2/3, Andre 23. Dezember 2026)
};
// Chance je Stufe 1 / 2 / 3, nach Seltenheit des Tiers
const TRAIT_LV = { normal: [0.85, 0.15, 0], rare: [0.65, 0.30, 0.05], epic: [0.45, 0.40, 0.15] };

// Fachgebiete (plan.md 3b.4)
export const FIELD = { tortoise: 'reptiles', skink: 'reptiles', dodo: 'birds', rail: 'birds', parrot: 'birds',
  lemur: 'mammals', hippo: 'mammals', flyingfox: 'mammals', mammoth: 'mammals', rhino: 'mammals', deer: 'mammals', smilodon: 'mammals', pika: 'mammals', auk: 'birds', duck: 'birds', teratorn: 'birds', kangaroo: 'mammals', parakeet: 'birds', quinkana: 'reptiles', megalania: 'reptiles', meiolania: 'reptiles', elephantbird: 'birds', ebchick: 'birds', bear: 'mammals', bearcub: 'mammals' , thylacine: 'mammals', echidna: 'mammals', thunderbird: 'birds' };
export const FIELDS = ['reptiles', 'birds', 'mammals'];
// Forscher (plan.md 3b.10, 3b.12, Schätzwerte): Punkte am Anfang und höchstens, je Seltenheit; Prof. Noah ist Generalist
// (field null) mit 2, höchstens 5. Erfahrung = Lichtungen, auf denen er mitfuhr; an den Schwellen XP_STEPS +1 Punkt.
export const R_POINTS = { normal: 2, rare: 3, epic: 4 };
export const R_MAX = { normal: 4, rare: 5, epic: 6 };
const EZ_MAX = 5;
// Laufbahn (plan.md 3b.12b, Andre 23. Dezember 2026; Marken seit 3b.17 in Erfahrung): +1 Punkt bei 5 und 60, bei 25 eine
// Eigenschaft (Wahl 1 aus 2), nach 45 Lichtungen kündigt er die letzte Fahrt an, nach der nächsten Rückkehr geht er in den Ruhestand. Wer schon (nach der alten
// Schwelle 15) einen Punkt mehr hat, behält ihn.
// Biom-Stufen (plan.md 3b.17, Andre 26. Dezember 2026): Erfahrung je Lichtung = Stufe des Bioms (Inseln 1, Eiszeit 2, Australien 3),
// die Marken liegen höher (5 / 25 / 60). Der Ruhestand zählt weiter Lichtungen (r.runs, 45), nicht Erfahrung: wer nur auf den
// Inseln fährt, wird höchstens Profi, Koryphäe geht nur mit späteren Biomen.
export const XP_STEPS = [5, 60];
export const CAREER = [0, 5, 25, 60];      // Stufe 0–3: Neuling, Spürnase, Profi, Koryphäe (Erfahrung)
export const CAREER_TOP = CAREER[CAREER.length - 1];
export const PERK_AT = 25, FAREWELL_AT = 45;   // FAREWELL_AT: Lichtungen (r.runs)
export const BIOME_XP = { islands: 1, iceage: 2, australia: 3, cretaceous: 4 };
// Stufe 0–3 nach Erfahrung, 4 = im Ruhestand (Kittelfarbe, Porträt, Titel)
export const stageOf = (r) => (!r ? 0 : r.retired ? 4 : CAREER.filter((x) => (r.xp || 0) >= x).length - 1);
// nächste Marke der Laufbahn (Balken): null ab Koryphäe
export const careerNext = (r) => CAREER.slice(1).find((x) => x > (r.xp || 0)) ?? null;
export const careerPrev = (r) => CAREER.filter((x) => x <= (r.xp || 0)).pop() || 0;
// Eigenschaften der Forscher: eine für alle, eine je Fachgebiet; Wahl zwischen beiden
export const PERKS = ['light', 'breath', 'second', 'allround'];
const FIELD_PERK = { reptiles: 'breath', birds: 'second', mammals: 'allround' };
export const perkChoices = (r) => ['light', FIELD_PERK[r.field] || 'second'];
export const hasPerk = (r, k) => !!r && r.perk === k;
export function setPerk(rid, k) {
  const r = rById(rid);
  if (!r || r.perk || !perkChoices(r).includes(k)) return false;
  r.perk = k; delete r.perkPending;
  save();
  return true;
}
export const BREATH = 3;                   // Letzter Atem: so viel Energie darf für den Sprung fehlen
export const maxPoints = (r) => (r.id === 'ez' ? EZ_MAX : R_MAX[r.tier]);
// nächste Schwelle (null: schon am Höchstwert oder alle Schwellen erreicht)
export const nextXp = (r) => (r.points >= maxPoints(r) ? null : XP_STEPS.find((s) => s > (r.xp || 0)) ?? null);
export const ENDLINGS = ['elephantbird', 'bear'];
// Plätze auf der Arche: einer von Anfang an, jeder weitere nur durch einen Endling (sein erstes Ei). Q baut keine Plätze mehr
// (Andre, 9. Dezember 2026: Plätze sind mächtig, bei Q entwerteten sie die Endlinge; vorher baute Q den 2., davor den 2. und 3.)
export const SEATS = 1 + ENDLINGS.length;
// Endlinge (plan.md 4.8, Andre 8. Dezember 2026): der Letzte seiner Art bleibt draußen, man trifft ihn bei jeder Jagd wieder.
// Hat er Ivy vertraut, gibt er ihr sein Ei mit. Es kommt ins Nest seines Geheges in der Zuflucht und schlüpft bei der nächsten
// Rückkehr (laid = Besuch, in dem es ankam). Küken bleiben immer (nicht abgeben, keinem Forscher geben). Das erste Ei schaltet
// einen weiteren Forscherplatz frei.
// Höhlenbärin (plan.md 6d.7): kein Ei, ihr Junges kommt gleich mit (Bärenhöhle in der Alk-Halle)
const YOUNG = { elephantbird: 'ebchick', bear: 'bearcub' };
const PARENT = Object.fromEntries(Object.entries(YOUNG).map(([p, y]) => [y, p]));
export const isEndling = (a) => !!a && (ENDLINGS.includes(a.sp) || Object.values(YOUNG).includes(a.sp));
const hasYoung = (sp, c = coll) => c.animals.some((a) => a.sp === YOUNG[sp]);
const endlingSeats = (c) => ENDLINGS.filter((sp) => hasYoung(sp, c)).length;   // je Endling ein Platz (Elefantenvogel der 2., der Eiszeit-Endling später der 3.)

// Wissen (plan.md 7.0, umgebaut 8. Dezember 2026, Andre: Wissen soll sich langsam aufbauen): Die Forscher studieren die Tiere,
// während Ivy unterwegs ist. Bei der Rückkehr bringt jeder Forscher sein Ergebnis mit: höchstens STUDY_CAP Tiere, je Tier
// normal 1, selten 3, episch 6, im eigenen Fachgebiet doppelt; er nimmt die, die ihm am meisten bringen, jedes Tier zählt je
// Rückkehr nur einmal. Studiert werden die Tiere, die schon vor dieser Rückkehr in der Zuflucht waren (nicht die eben
// angekommenen). Ohne Forscher gibt es kein Studien-Wissen, und nichts wird übertragen. In der Zuflucht findet jeder Forscher
// sichtbar höchstens NOTES Notizen je Aufenthalt (+1, gefütterte Art +2), damit Warten nichts bringt.
export const STUDY = { normal: 1, rare: 3, epic: 6 };
export const STUDY_CAP = 6, NOTES = 2;
const studyGain = (a) => (a.egg ? 0 : STUDY[a.tier]);   // Eier bringen noch kein Wissen, Küken wie normale Tiere
// Erfindungen bei Q (Werkstatt), bezahlt mit Wissen. needs: erst nach dieser. tank: Zeitkern +n, seat: Platz auf der Arche
export const INVENTIONS = [
  { id: 'core1', price: 15, tank: 2 },
  { id: 'core2', price: 40, tank: 2, needs: 'core1' },   // direkt daneben (Andre)
  { id: 'dog', price: 40, companion: 'dog' },           // Robo-Hund (plan.md 4.9): danach wählt man vor dem Aufbruch
  { id: 'sloth', price: 40, companion: 'sloth' },       // Robo-Faultier „Siesta“ (src/robosloth.js), noch ohne Stufen
  { id: 'magpie', price: 40, companion: 'magpie' },     // Robo-Elster, wirft Futter ab (src/robomagpie.js), noch ohne Stufen
  { id: 'squirrel', price: 40, companion: 'squirrel' }, // Hover-Hörnchen, wird zum Hoverboard (src/robosquirrel.js), noch ohne Stufen
  // Stufen der Begleiter (plan.md 4.9, Andre 9. Dezember 2026): 1 schneller aufladen, 2 Pfeile länger, 3 teuer und stark:
  // Papagei zeigt alle Tiere immer (kein Knopf, kein Aufladen), Hund buddelt wie Ivy (normale Bernstein-Tabelle)
  { id: 'parrot1', price: 20, buddy: 'parrot' },
  { id: 'parrot2', price: 35, buddy: 'parrot', needs: 'parrot1' },
  { id: 'parrot3', price: 100, buddy: 'parrot', needs: 'parrot2' },
  { id: 'dog1', price: 20, buddy: 'dog', needs: 'dog' },
  { id: 'dog2', price: 35, buddy: 'dog', needs: 'dog1' },
  { id: 'dog3', price: 100, buddy: 'dog', needs: 'dog2' },
  // Aufzuchtstation ausbauen (plan.md 7.0c): mehr Plätze, Stufe 2 dazu ein größerer Auslauf; erst wenn sie offen ist
  { id: 'nursery1', price: 80, nursery: 1 },
  { id: 'nursery2', price: 120, nursery: 2, needs: 'nursery1' },
];
export const nurseryLevel = () => INVENTIONS.filter((v) => v.nursery && coll.built.includes(v.id)).length;
// Stufe eines Begleiters (0–3) und was Stufe 1 und 2 bringen (kleiner als der Boost aus der Versorgungskapsel)
export const buddyLevel = (kind) => INVENTIONS.filter((v) => v.buddy === kind && coll.built.includes(v.id)).length;
export const BUDDY = { charge: 22, round: 8 };
// Gehege der Zuflucht (Abschnittsdaten in stil-tests/zuflucht-berg.cjs): je Art zeigt ein Gehege nur die besten Tiere,
// erst 4, Q baut es zweimal aus (6, 8). Alle Tiere bleiben in der Sammlung. Im Tal wird das Gehege sichtbar größer
// (Dschungel weicht), in der Höhle kommt Einrichtung dazu.
export const PENS = { clearing: ['dodo', 'rail'], hippos: ['hippo'], snow: ['mammoth', 'rhino', 'deer'], predators: ['smilodon', 'teratorn'], auks: ['auk', 'duck'], pikas: ['pika'], forest: ['lemur', 'parrot'], bats: ['flyingfox'], skinks: ['skink'], tortoises: ['tortoise'], giants: ['elephantbird', 'ebchick'], bearcave: ['bear', 'bearcub'], outback: ['kangaroo', 'parakeet', 'thunderbird'], billabong: ['quinkana'], monitors: ['megalania'], termites: ['meiolania', 'echidna'], ferns: ['thylacine'] };
export const PEN_SHOW = [4, 6, 8];
// Gehege der großen Eiszeit-Tiere zeigen nur halb so viele (Andre 11.12.2026: das Schneegehege war zu voll), der Rest lebt im Tal
const BIG_SHOW = [2, 3, 4], BIG_PENS = new Set(['snow', 'predators', 'outback', 'billabong', 'monitors']);
export const penShow = (pen) => (BIG_PENS.has(pen) ? BIG_SHOW : PEN_SHOW);
const YOUNG_SHOW = 6;   // Küken im Endling-Gehege (kein Ausbau)
const PEN_PRICE = [8, 20];
for (const pen of Object.keys(PENS).filter((k) => !PENS[k].some((sp) => ENDLINGS.includes(sp)))) PEN_PRICE.forEach((price, i) => INVENTIONS.push({ id: `pen_${pen}_${i + 1}`, pen, lv: i + 1, price, ...(i ? { needs: `pen_${pen}_1` } : {}) }));
export const penOfSp = (sp) => Object.keys(PENS).find((k) => PENS[k].includes(sp));
export const penLevel = (pen) => INVENTIONS.filter((v) => v.pen === pen && coll.built.includes(v.id)).length;
export const showMax = (sp) => (Object.values(YOUNG).includes(sp) ? YOUNG_SHOW : penShow(penOfSp(sp))[penLevel(penOfSp(sp))] || penShow(penOfSp(sp))[0]);
// die Tiere einer Art, die man im Gehege sieht: Ziehkinder zuerst, dann benannt, dann episch, selten, mit Variante, dann die ältesten
// without: ids, die nicht zählen (bei der Rückkehr die, die man gerade abgeben will)
export function shownOf(sp, without = null) {
  const rank = (a) => (a.raised ? 16 : 0) + (a.name ? 8 : 0) +   // Ziehkinder (Aufzuchtstation, plan.md 7.0c) immer zuerst
     (a.tier === 'epic' ? 4 : a.tier === 'rare' ? 2 : 0) + (a.variant ? 1 : 0);
  return coll.animals.filter((a) => a.sp === sp && !a.egg && !(without && without.has(a.id))).sort((a, b) => rank(b) - rank(a) || a.id - b.id).slice(0, showMax(sp));
}

// Partner-Zufluchten: Ansehen je abgegebenem Tier, Schwellen der Pinnwand (danach je +15)
export const FAME = { normal: 1, rare: 4, epic: 10 };
const THRESH = [12, 18, 26, 36, 50];   // war 8/14/22/32/45: der erste Durchlauf brachte schon 2 Forscher (Andre, 7. Dezember 2026)
// Die erste Abgabe bringt sofort den ersten Brief (plan.md 8c.1): Schwelle 1, danach die normalen
const thresh = (n) => (n < THRESH.length ? THRESH[n] : THRESH[THRESH.length - 1] + 15 * (n - THRESH.length + 1));
export const threshold = (n = coll.letterN) => (n === 0 ? 1 : thresh(n - 1));
export const PLACES = ['mauritius', 'madagascar', 'newzealand', 'costarica', 'borneo', 'kenya', 'iceland', 'japan', 'peru', 'tasmania'];   // Namen: place_… in text.js
const FIRST = ['Amara', 'Lena', 'Kenji', 'Sofia', 'Tomás', 'Priya', 'Jonas', 'Mei', 'Felix', 'Nia', 'Oskar', 'Ines', 'Ravi', 'Hanna', 'Malik', 'Yuki', 'Elif', 'Leo', 'Ada', 'Bruno'];
// Startteam (plan.md 8c.1): 2 Forscher aus Noahs altem Team leben von Anfang an in der Zuflucht. Sie studieren die behaltenen
// Tiere (Wissen), fahren aber nie mit (home: nie auf einen Platz der Arche). Schwach: 1 und 2 Punkte, studieren je Rückkehr
// höchstens 2 × Punkte Tiere (statt STUDY_CAP), damit Bewerber ein Ziel bleiben.
const START_TEAM = [{ id: 'h1', name: 'Walter Brandt', field: 'birds', points: 1 }, { id: 'h2', name: 'Jonas Lindqvist', field: 'reptiles', points: 2 }];
const startTeam = () => START_TEAM.map((r) => ({ ...r, tier: 'normal', xp: 0, animals: [], home: true }));
export const isHome = (r) => !!r && !!r.home;
const studyCap = (r) => (r.home ? 2 * r.points : STUDY_CAP);
const LAST = ['Okafor', 'Brandt', 'Mori', 'Reyes', 'Vidal', 'Nair', 'Weber', 'Lindqvist', 'Hartmann', 'Mensah', 'Lund', 'Duarte', 'Kapoor', 'Berg', 'Haddad', 'Tanaka', 'Demir', 'Marchetti', 'Novak', 'Achebe'];

const params = new URLSearchParams(location.search);
function load() {
  try {
    if (params.has('wipe')) removeItem(KEY);
    const c = JSON.parse(getItem(KEY) || 'null');
    // alte Stände: ohne die Merker des neuen Spiels, damit migrate Startteam und ersten Brief nachträgt
    if (c && Array.isArray(c.animals)) { const f = fresh(); delete f.startTeam; delete f.firstLetter; return migrate({ ...f, ...c }); }
  } catch { /* ohne Speicher eben leer */ }
  return fresh();
}
// team: alle Forscher in der Zuflucht; seats: wer auf der Arche mitfährt (Forscher-ids);
// fame: Ansehen seit dem letzten Brief; letterN: wie viele Briefe schon kamen; letters: ungeöffnete Briefe (je 3 Bewerber);
// arrivals: neu gerettete Tiere, über die man bei der Rückkehr noch entscheidet (behalten oder abgeben)
function fresh() {
  return { animals: [], next: 1, seats: Array(SEATS).fill(null), fame: 0, letterN: 0, letters: [], firstEpic: false, rid: 1, arrivals: [],
    wissen: 0, wissenTotal: 0, biome: 'islands', notesUsed: {}, built: [], needLeft: [], insights: {}, levelUps: [], amber: 0, stayN: 0,
    team: startTeam(), startTeam: true, firstLetter: true, book: freshBook(), fish: freshFish() };
}
// alter Stand (Schritt 3): crew = Tiere bei Prof. Noah
function migrate(c) {
  delete c.crew;
  // Prof. Noah ist kein Forscher mehr (Andre, 7. Dezember 2026): er steuert die Arche, sitzt auf keinem Platz und trägt keine
  // Tiere; seine Tiere sind wieder frei, sein Platz leer. So ist der erste eingestellte Forscher ein echter Fortschritt.
  c.team = c.team.filter((r) => r.id !== 'ez');
  c.seats = c.seats.map((id) => (id === 'ez' ? null : id));
  c.levelUps = (c.levelUps || []).filter((u) => u.rid !== 'ez');
  while (c.seats.length < SEATS) c.seats.push(null);
  if (!Array.isArray(c.arrivals)) c.arrivals = [];
  if (typeof c.wissen !== 'number') c.wissen = 0;
  // gesammeltes Wissen (Biome freischalten, plan.md 6a): alter Stand = Kontostand + was schon bei Q ausgegeben wurde
  if (typeof c.wissenTotal !== 'number') c.wissenTotal = c.wissen + INVENTIONS.filter((v) => (c.built || []).includes(v.id)).reduce((s, v) => s + v.price, 0);
  if (typeof c.biome !== 'string') c.biome = 'islands';
  if (typeof c.stayN !== 'number') c.stayN = 0;   // Zahl der Rückkehren (Schlüpfen der Eier)
  if (typeof c.amber !== 'number') c.amber = 0;   // Bernstein-Vorrat (plan.md 3b.1b)
  if (!Array.isArray(c.built)) c.built = [];
  // Säbelzahnkatze und Teratorn zogen ins Raubtiergehege (11. Dezember 2026): es übernimmt die Ausbaustufe des Schneegeheges
  for (const n of [1, 2]) if (c.built.includes(`pen_snow_${n}`) && !c.built.includes(`pen_predators_${n}`)) c.built.push(`pen_predators_${n}`);
  // dritter Platz bei Q gestrichen (8. Dezember 2026): wer ihn gebaut hat, bekommt das Wissen zurück
  if (c.built.includes('seat3')) { c.built = c.built.filter((id) => id !== 'seat3'); c.wissen += 120; }
  // zweiter Platz bei Q gestrichen (9. Dezember 2026): ebenso das Wissen zurück
  if (c.built.includes('seat2')) { c.built = c.built.filter((id) => id !== 'seat2'); c.wissen += 45; }
  if (c.seats.length > SEATS) c.seats.slice(SEATS).forEach((id) => { const r = c.team.find((x) => x.id === id); if (r) r.animals = []; }), c.seats = c.seats.slice(0, SEATS);
  // Nebeneigenschaften mit Stufe (plan.md 3b.12): schwach → 1, stark → 3. Forscher behalten ihre Punkte, Erfahrung ab 0
  for (const a of c.animals) for (const tr of a.traits || []) if (!tr.lv) { tr.lv = tr.strong ? 3 : 1; delete tr.strong; }
  for (const r of c.team) if (typeof r.xp !== 'number') r.xp = 0;
  // Biom-Stufen (plan.md 3b.17): bisher war Erfahrung = Lichtungen. Lichtungen nach r.runs (Ruhestand), Erfahrung auf die neuen
  // Marken umgerechnet, damit niemand seinen Titel verliert (alt 5 / 15 / 30 → neu 5 / 25 / 60)
  for (const r of [...c.team, ...(c.alumni || [])]) if (typeof r.runs !== 'number') {
    const x = r.xp || 0;
    r.runs = x;
    r.xp = Math.round(x <= 5 ? x : x <= 15 ? 5 + (x - 5) * 2 : x <= 30 ? 25 + (x - 15) * 35 / 15 : 60 + (x - 30));
  }
  // Biome öffnen mit dem Endling des vorigen (plan.md 3b.17); was schon offen war (früher nach Wissen), bleibt offen
  if (!Array.isArray(c.opened)) c.opened = [['iceage', 40], ['australia', 150]].filter(([, n]) => c.wissenTotal >= n).map(([id]) => id);
  if (!Array.isArray(c.levelUps)) c.levelUps = [];
  if (!Array.isArray(c.needLeft)) c.needLeft = c.animals.map((a) => a.id);
  if (!c.insights || typeof c.insights !== 'object') c.insights = {};
  delete c.studyLeft;   // alter Vorrat zum Studieren (bis 8. Dezember 2026), jetzt Notizen je Forscher
  if (!c.notesUsed || typeof c.notesUsed !== 'object') c.notesUsed = {};
  // Plätze, die noch nicht gebaut sind, räumen (früher waren zum Testen alle drei offen)
  const open = 1 + endlingSeats(c);
  for (let i = open; i < c.seats.length; i++) { const r = c.team.find((x) => x.id === c.seats[i]); if (r) r.animals = []; c.seats[i] = null; }
  // Startteam (plan.md 8c.1) auch für alte Spielstände; es sitzt nie auf der Arche
  if (!c.startTeam) { c.team = [...startTeam().filter((r) => !c.team.some((x) => x.id === r.id)), ...c.team]; c.startTeam = true; }
  c.seats = c.seats.map((id) => (isHome(c.team.find((r) => r.id === id)) ? null : id));
  // erster Brief bei Ansehen 1 (plan.md 8c.1): wer schon Briefe hatte, behält seine Schwellen
  if (!c.firstLetter) { if (c.letterN > 0) c.letterN++; c.firstLetter = true; }
  if (!c.book) c.book = freshBook();   // Tierbuch (plan.md 7b), gefüllt von syncBook
  if (!c.fish) c.fish = freshFish();   // Angeln (plan.md 5.7)
  return c;
}
export const coll = load();

// Tierbuch (plan.md 7b): nur die Sammlung, keine einzelnen Tiere. found: Arten, denen Ivy begegnet ist; calls: je einmal
// aufgenommene Rufe (bleiben, auch wenn der Durchlauf sie vergisst); caught: gerettet je Art und Variante (N = normal,
// zählt weiter, auch wenn Tiere abgegeben werden); tools: an der Art ausprobierte Werkzeuge (auch die, die nicht wirken);
// clues: je gefundene Art von Hinweis; fresh: was seit dem letzten Aufschlagen neu ist (Punkt am Knopf, „Neu“ an der Karte)
export const BOOK_SPECIES = ['dodo', 'tortoise', 'skink', 'rail', 'parrot', 'flyingfox', 'lemur', 'hippo', 'mammoth', 'rhino', 'auk', 'deer', 'smilodon', 'duck', 'pika', 'teratorn', 'kangaroo', 'quinkana', 'megalania', 'meiolania', 'thylacine', 'echidna', 'parakeet', 'thunderbird'];
export const BOOK_TOOLS = ['food', 'soles'];
// Biom jeder Art (fürs Tierbuch; ohne Eintrag: Inseln)
export const SPECIES_BIOME = { mammoth: 'iceage', rhino: 'iceage', auk: 'iceage', deer: 'iceage', smilodon: 'iceage', duck: 'iceage', pika: 'iceage', teratorn: 'iceage', bear: 'iceage', bearcub: 'iceage', kangaroo: 'australia', quinkana: 'australia', megalania: 'australia', meiolania: 'australia' , thylacine: 'australia', echidna: 'australia', parakeet: 'australia', thunderbird: 'australia' };
// welches Werkzeug bei welcher Art wirkt (so, wie es in ClearingScene programmiert ist)
export const TOOL_WORKS = { dodo: ['food'], tortoise: ['food', 'soles'], skink: ['soles'], rail: ['soles'], parrot: [], flyingfox: ['food'], lemur: ['soles'], hippo: [], mammoth: ['food'], rhino: [], auk: [], deer: ['soles'], smilodon: ['soles'], duck: ['soles'], pika: ['food'], teratorn: ['food'], kangaroo: [], quinkana: ['soles'], megalania: ['food', 'soles'], meiolania: ['food', 'soles'] , thylacine: ['soles'], echidna: ['soles'], parakeet: ['food', 'soles'], thunderbird: ['soles'] };   // Känguru: Sickerloch graben (Schaufel, kein Tierbuch-Werkzeug)
function freshBook() { return { found: [], calls: [], caught: {}, tools: {}, clues: [], fresh: [] }; }
// Das Buch zählt mindestens die Tiere, die gerade da sind (alte Stände, Geschenke der Test-Schalter, Varianten, die
// ensureVariants nachträgt). Abgegebene fehlen bei alten Ständen. Wer eine Art hat, hat ihr begegnet und ihren Ruf aufgenommen.
function syncBook() {
  const b = coll.book, have = {};
  for (const a of coll.animals) {
    const sp = PARENT[a.sp] || a.sp, k = a.variant || 'N';
    (have[sp] || (have[sp] = {}))[k] = (have[sp][k] || 0) + 1;
  }
  let changed = false;
  for (const [sp, ks] of Object.entries(have)) {
    const c = b.caught[sp] || (b.caught[sp] = {});
    for (const [k, n] of Object.entries(ks)) if ((c[k] || 0) < n) { c[k] = n; changed = true; }
    for (const list of [b.found, b.calls]) if (!list.includes(sp)) { list.push(sp); changed = true; }
  }
  if (changed) save();
}
function bookCount(b, sp, variant) {
  const c = b.caught[sp] || (b.caught[sp] = {}), k = variant || 'N';
  const isNew = !c[k];
  c[k] = (c[k] || 0) + 1;
  for (const list of [b.found, b.calls]) if (!list.includes(sp)) list.push(sp);
  return isNew;
}
const fresh_ = (sp) => { if (!coll.book.fresh.includes(sp)) coll.book.fresh.push(sp); };
export function bookFound(sp) {
  if (coll.book.found.includes(sp)) return;
  coll.book.found.push(sp); fresh_(sp); save();
}
export function bookCall(sp) {
  if (coll.book.calls.includes(sp)) return;
  coll.book.calls.push(sp); fresh_(sp); save();
}
export function bookTool(sp, tool) {
  const list = coll.book.tools[sp] || (coll.book.tools[sp] = []);
  if (list.includes(tool)) return;
  list.push(tool); fresh_(sp); save();
}
export function bookClue(kind) {
  if (coll.book.clues.includes(kind)) return;
  coll.book.clues.push(kind); if (['feather', 'footprint', 'shell'].includes(kind)) fresh_('elephantbird'); save();   // Spur der Bärin: Tierbuch folgt mit ihrem Gehege
}
export function bookSeen() { if (coll.book.fresh.length) { coll.book.fresh = []; save(); } }
// Vollständigkeit einer Art: begegnet, Ruf, jede Variante einmal, jedes Werkzeug ausprobiert (die Zahl der Tiere zählt nicht)
export function bookProgress(sp, variantIds) {
  const b = coll.book, c = b.caught[sp] || {};
  const parts = [b.found.includes(sp), b.calls.includes(sp), ...['N', ...variantIds].map((k) => !!c[k]), ...BOOK_TOOLS.map((tl) => (b.tools[sp] || []).includes(tl))];
  return [parts.filter(Boolean).length, parts.length];
}
function save() { coll.savedAt = Date.now(); setItem(KEY, JSON.stringify(coll)); }
// Fische (plan.md 5.7, src/fishing.js): book = je Art Zahl der Fänge und größter Fisch (cm), auch freigelassene;
// tank = mitgenommene ausgestorbene Fische { id, cm } (Aquarium der Arche, später das große Aquarium der Zuflucht, ohne Grenze).
// Gespeichert gleich beim Fang (wie Bernstein: nichts geht verloren). Wissen (Andre, 9. Dezember 2026): erster Fang einer Art
// +1, dazu selten +2, sehr selten +4.
function freshFish() { return { book: {}, tank: [] }; }
export const FISH_WISSEN = { first: 1, common: 0, rare: 2, veryRare: 4 };
export const fishBest = (id) => (coll.fish.book[id] ? coll.fish.book[id].best : 0);
// Was ein Fang bringt, ohne zu speichern: { first, record, wissen }; tier aus src/fishing.js
export function fishResult(f, tier) {
  const b = coll.fish.book[f.id], first = !b;
  return { first, record: !first && f.cm > b.best, wissen: (first ? FISH_WISSEN.first : 0) + FISH_WISSEN[tier] };
}
export function addFish(f, tier) {
  const r = fishResult(f, tier);
  const b = coll.fish.book[f.id] || (coll.fish.book[f.id] = { n: 0, best: 0 });
  b.n++; b.best = Math.max(b.best, f.cm);
  if (f.kept) coll.fish.tank.push({ id: f.id, cm: f.cm });
  if (r.wissen) addWissen(r.wissen);
  save();
  return r;
}
export const saveNow = save;   // Knopf „Speichern“ im Spielmenü (src/ui/gameMenu.js)
// Hauptmenü: Sammlung neu laden (nach „Neues Spiel“ oder im Test-Spiel leer); coll bleibt dasselbe Objekt
export function reloadColl() { for (const k of Object.keys(coll)) delete coll[k]; Object.assign(coll, load()); syncBook(); }

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Nebeneigenschaften auswürfeln: normal 50 % eine, selten 2, episch 3; nie doppelt. Stufe 1–3 nach TRAIT_LV,
// ein episches Tier hat mindestens eine auf Stufe 2
function rollLv(tier) {
  const [p1, p2] = TRAIT_LV[tier], r = Math.random();
  return r < p1 ? 1 : r < p1 + p2 ? 2 : 3;
}
export function rollTraits(tier) {
  const n = tier === 'epic' ? 3 : tier === 'rare' ? 2 : Math.random() < 0.5 ? 1 : 0;
  const pool = Object.keys(TRAITS), out = [];
  for (let i = 0; i < n; i++) {
    const id = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    out.push({ id, lv: rollLv(tier) });
  }
  if (tier === 'epic' && !out.some((tr) => tr.lv >= 2)) pick(out).lv = 2;
  return out;
}
// Wie gut ein Tier ist (Vergleich „besser“ bei der Rückkehr): erst die Seltenheit, dann die Summe der Stufen
export const quality = (a) => STAGE[a.tier] * 100 + a.traits.reduce((s, tr) => s + tr.lv, 0);
// Ist dieses Tier besser als alle anderen derselben Art, die man schon hat (ohne die eben angekommenen)? Beim ersten Tier
// einer Art nicht (da gibt es nichts zu vergleichen).
export function isBest(a) {
  const others = coll.animals.filter((x) => x.sp === a.sp && x.id !== a.id && !coll.arrivals.includes(x.id));
  return others.length > 0 && others.every((x) => quality(a) > quality(x));
}
// Erfahrung: jede geschaffte Lichtung zählt für alle Forscher auf der Arche; an den Schwellen +1 Punkt.
// Aufstiege merkt sich die Sammlung (levelUps), Prof. Noah verkündet sie bei der Rückkehr.
// Laufbahn (plan.md 3b.12b): depth = die eben geschaffte Lichtung (tiefste je Forscher), gezählt werden auch die
// getragenen Tiere (Lieblingstier im Ruhestand); xpGain merkt sich den Zuwachs dieses Durchlaufs für die Tafel danach.
export function gainXp(depth = 0) {
  if (!coll.xpGain) coll.xpGain = {};
  for (const r of seated()) {
    const next = nextXp(r), was = stageOf(r), k = BIOME_XP[coll.biome] || 1;   // ältere Zeiten zählen mehr (plan.md 3b.17)
    r.xp = (r.xp || 0) + k;
    r.runs = (r.runs || 0) + 1;
    coll.xpGain[r.id] = (coll.xpGain[r.id] || 0) + k;
    r.deep = Math.max(r.deep || 0, depth);
    r.fav = r.fav || {};
    for (const a of r.animals.map(byId).filter(Boolean)) r.fav[a.sp] = (r.fav[a.sp] || 0) + 1;
    if (next !== null && r.xp >= next) { r.points = Math.min(maxPoints(r), r.points + 1); coll.levelUps.push({ rid: r.id, points: r.points }); }
    if (stageOf(r) > was) coll.levelUps.push({ rid: r.id, stage: stageOf(r) });
    if (r.xp >= PERK_AT && !r.perk && !r.perkPending) { r.perkPending = true; coll.levelUps.push({ rid: r.id, perk: true }); }
    if (r.runs >= FAREWELL_AT && r.farewell == null) { r.farewell = coll.stayN || 0; coll.levelUps.push({ rid: r.id, farewell: true }); }
  }
  save();
}
export function takeLevelUps() { const l = coll.levelUps; coll.levelUps = []; save(); return l; }
// Für die Tafel nach dem Durchlauf: Zuwachs je Forscher und die Ereignisse (Punkt, Stufe, Eigenschaft, Abschied, Ruhestand)
export function takeCareer() {
  const gains = coll.xpGain || {}, events = coll.levelUps;
  coll.xpGain = {}; coll.levelUps = [];
  save();
  return { gains, events };
}
export const careerPending = () => coll.levelUps.length > 0 || Object.keys(coll.xpGain || {}).length > 0 || coll.team.some((r) => r.perkPending);
// Ruhestand: wer seine letzte Fahrt angekündigt hat, geht bei der Rückkehr danach. Seine Tiere werden frei, sein Schüler
// steht im nächsten Brief (gleiches Fachgebiet, gleiche Seltenheit, +1 Punkt).
function retireDue() {
  for (const r of coll.team) {
    if (r.retired || r.farewell == null || (coll.stayN || 0) <= r.farewell) continue;
    retire(r);
    coll.levelUps.push({ rid: r.id, retired: true });
  }
  for (const m of moveOut()) coll.levelUps.push({ rid: m.id, moved: m.movedTo });
}
// Gegen Überbevölkerung (Andre, 23. Dezember 2026): höchstens TEAM_MAX aktive Forscher (ohne Startteam und Ruheständler);
// höchstens RETIRED_MAX Ruheständler wohnen in der Zuflucht, die ältesten ziehen als Berater an eine Partner-Zuflucht
// (coll.alumni: nur noch in der Ahnengalerie, ohne Figur, studieren nicht mehr)
export const TEAM_MAX = 6, RETIRED_MAX = 2;
export const isRetired = (r) => !!r && !!r.retired;
export const activeTeam = () => coll.team.filter((r) => !isHome(r) && !isRetired(r));
export const teamFull = () => activeTeam().length >= TEAM_MAX;
function retire(r) {
  r.retired = true;
  r.retiredAt = coll.stayN || 0;
  r.animals = [];
  delete r.perkPending;
  coll.seats = coll.seats.map((id) => (id === r.id ? null : id));
  const fav = Object.entries(r.fav || {}).sort((a, b) => b[1] - a[1])[0];
  r.favSp = fav ? fav[0] : null;
  (coll.students || (coll.students = [])).push({ field: r.field, tier: r.tier, of: r.name });
}
function moveOut() {
  const old = coll.team.filter(isRetired).sort((a, b) => (a.retiredAt || 0) - (b.retiredAt || 0)), out = [];
  while (old.length > RETIRED_MAX) {
    const r = old.shift();
    r.movedTo = randomPlace();
    coll.team = coll.team.filter((x) => x !== r);
    (coll.alumni || (coll.alumni = [])).push(r);
    out.push(r);
  }
  return out;
}
// Vorzeitig in den Ruhestand (Team voll, ein Bewerber soll kommen): auch er bringt seinen Schüler mit
export function retireNow(rid) {
  const r = rById(rid);
  if (!r || isHome(r) || isRetired(r)) return null;
  retire(r);
  const moved = moveOut();
  save();
  return { r, moved };
}
export const alumniById = (id) => (coll.alumni || []).find((r) => r.id === id);

// gerettete Tiere aufnehmen: [{ sp, variant, tier }] (tier null = normal)
export function addAnimals(list) {
  for (const a of list) {
    if (bookCount(coll.book, a.sp, a.variant)) fresh_(a.sp);
    if (ENDLINGS.includes(a.sp)) {   // er selbst bleibt draußen: sein Ei kommt
      coll.arrivals.push(coll.next);
      coll.animals.push({ id: coll.next++, sp: YOUNG[a.sp], variant: null, tier: a.tier || 'normal', look: a.look || null, traits: [], ...(a.sp === 'bear' ? {} : { egg: true, laid: coll.stayN }), at: Date.now() });
      continue;
    }
    const tier = a.tier || 'normal';
    coll.arrivals.push(coll.next);
    coll.animals.push({ id: coll.next++, sp: a.sp, variant: a.variant || null, tier, traits: rollTraits(tier), at: Date.now() });
    // Das erste epische Tier ist eine Weltsensation: ein Brief, darin sicher ein Forscher seines Fachgebiets (plan.md 3b.3)
    if (tier === 'epic' && !coll.firstEpic) {
      coll.firstEpic = true;
      // nur seltene oder epische Bewerber (mindestens 3 Punkte), damit das epische Tier gleich zu ihnen passt (plan.md 3b.3);
      // Farbe und Punkte stimmen so überein (Andre, 25. Dezember 2026: grüne mit 3 Rauten verwirrten)
      const people = applicants(FIELD[a.sp]);
      for (const p of people) if (p.tier === 'normal') Object.assign(p, { tier: 'rare', points: Math.max(p.points, R_POINTS.rare) });
      coll.letters.push({ why: 'epic', sp: a.sp, people });
    }
  }
  save();
}

if (params.has('gift') && !coll.animals.some((a) => a.gift)) {
  const sps = ['dodo', 'tortoise', 'skink', 'rail', 'parrot', 'lemur', 'hippo', 'flyingfox'];
  for (const tier of ['normal', 'normal', 'normal', 'rare', 'rare', 'rare', 'epic', 'epic']) {
    const id = coll.next++;
    coll.animals.push({ id, sp: pick(sps), variant: null, tier, traits: rollTraits(tier), at: Date.now(), gift: true });
  }
  save();
}
// ?arrivals: alle Tiere gelten als gerade angekommen (Rückkehr-Übersicht testen)
if (params.has('arrivals') && !coll.arrivals.length) { coll.arrivals = coll.animals.map((a) => a.id); save(); }
// ?fill: jedes Gehege mit Tieren füllen (je Art mindestens 3, eins davon selten) und mindestens 4 Forscher außer Prof. Noah
// (je Fachgebiet einer, dazu einer); bleibt im Spielstand, wie ein Geschenk
if (params.has('fill')) {
  for (const sp of ['dodo', 'tortoise', 'skink', 'rail', 'parrot', 'lemur', 'hippo', 'flyingfox', 'mammoth', 'rhino', 'auk', 'deer', 'smilodon', 'duck', 'pika', 'teratorn', 'kangaroo', 'quinkana', 'megalania', 'meiolania', 'thylacine', 'echidna', 'parakeet', 'thunderbird']) {
    for (let k = coll.animals.filter((a) => a.sp === sp).length; k < (+params.get('fill') || 3); k++) {
      const tier = k === 1 ? 'rare' : 'normal', id = coll.next++;
      coll.animals.push({ id, sp, variant: null, tier, traits: rollTraits(tier), at: Date.now(), gift: true });
    }
  }
  const need = ['reptiles', 'birds', 'mammals', null];
  for (const f of need) {
    const have = coll.team.filter((r) => r.id !== 'ez' && (f === null || r.field === f)).length;
    if (f === null ? have < 4 : !have) coll.team.push({ ...newResearcher(f || undefined), gift: true });
  }
  save();
}
// ?needs: alle Tiere dürfen wieder ein Bedürfnis haben, Erkenntnisse und Namensfrage zurückgesetzt
if (params.has('needs')) { coll.needLeft = coll.animals.map((a) => a.id); coll.insights = {}; save(); }
// ?pens=2: alle Gehege auf diese Stufe (zum Testen)
if (params.has('pens')) { const n = +params.get('pens') || 0; coll.built = coll.built.filter((id) => !id.startsWith('pen_')); for (const v of INVENTIONS) if (v.pen && v.lv <= n) coll.built.push(v.id); save(); }
// ?wissen=50: so viel Wissen (Erfindungen bei Q testen); ?study: die Forscher finden wieder Notizen
// ?names: je Art bekommt das erste Tier zum Testen einen Namen (Namensschild, Hilde ruft ihn)
if (params.has('names')) {
  const N = ['Pip', 'Moss', 'Kiki', 'Bo', 'Fern', 'Juno', 'Tilly', 'Rex'], seen = new Set();
  coll.animals.forEach((a) => { delete a.name; if (!seen.has(a.sp)) { seen.add(a.sp); a.name = N[(seen.size - 1) % N.length]; } });
  save();
}
// ?eb=3: so viele Elefantenvogel-Junge; das letzte ist noch ein Ei (Gehege im Tal testen)
if (params.has('eb') && !coll.animals.some((a) => a.sp === 'ebchick')) {
  const n = +params.get('eb') || 1;
  for (let i = 0; i < n; i++) coll.animals.push({ id: coll.next++, sp: 'ebchick', variant: null, tier: 'normal', traits: [], at: Date.now(), ...(i === n - 1 ? { egg: true, laid: coll.stayN } : {}) });
  save();
}
// ?cubs=2: so viele Junge der Höhlenbärin (Bärenhöhle in der Alk-Halle testen)
if (params.has('cubs') && !coll.animals.some((a) => a.sp === 'bearcub')) {
  for (let i = 0; i < (+params.get('cubs') || 1); i++) coll.animals.push({ id: coll.next++, sp: 'bearcub', variant: null, tier: 'normal', traits: [], at: Date.now() });
  save();
}
// ?hatch: alle Eier sind so weit und man kommt gerade mit der Arche an (Schlüpf-Event testen, src/main.js). Ohne Ei gibt es
// eins (das allererste Schlüpfen: ein Forscher holt Ivy); mit ?eb=2 ein weiteres (schlüpft, wenn Ivy zum Nest kommt)
if (params.has('hatch')) {
  if (!coll.animals.some((a) => a.egg)) coll.animals.push({ id: coll.next++, sp: 'ebchick', variant: null, tier: 'normal', traits: [], at: Date.now(), egg: true, laid: coll.stayN });
  for (const a of coll.animals) if (a.egg) a.ready = true;
  save();
}
// ?dog: Robo-Hund gebaut und als Begleiter gewählt (zum Testen)
if (params.has('dog')) { if (!coll.built.includes('dog')) coll.built.push('dog'); coll.companion = 'dog'; save(); }
// ?sloth: Robo-Faultier gebaut und als Begleiter gewählt
if (params.has('sloth')) { if (!coll.built.includes('sloth')) coll.built.push('sloth'); coll.companion = 'sloth'; save(); }
// ?magpie: Robo-Elster gebaut und als Begleiter gewählt
if (params.has('magpie')) { if (!coll.built.includes('magpie')) coll.built.push('magpie'); coll.companion = 'magpie'; save(); }
// ?squirrel: Hover-Hörnchen gebaut und als Begleiter gewählt
if (params.has('squirrel')) { if (!coll.built.includes('squirrel')) coll.built.push('squirrel'); coll.companion = 'squirrel'; save(); }
if (params.has('wissen')) { coll.wissen = +params.get('wissen') || 0; save(); }
// ?known=60: so viel gesammeltes Wissen (Biomwahl testen)
if (params.has('known')) { coll.wissenTotal = +params.get('known') || 0; save(); }
if (params.has('study')) { coll.notesUsed = {}; save(); }
// ?demo: vorbereiteter Spielstand (ersetzt den eigenen!): je Art 2–3 Tiere (ein seltener Dodo heißt Pip), 4 Forscher,
// etwas Wissen, und gerade zurück von einer Expedition mit 5 neuen Tieren (Ankunft auf dem Felsvorsprung)
if (params.has('demo')) {
  Object.assign(coll, fresh());
  const add = (sp, tier = 'normal', name) => {
    const id = coll.next++;
    coll.animals.push({ id, sp, variant: null, tier, traits: rollTraits(tier), at: Date.now(), ...(name ? { name } : {}) });
    return id;
  };
  add('dodo', 'rare', 'Pip'); add('dodo'); add('dodo');
  for (const sp of ['rail', 'tortoise', 'skink', 'lemur', 'hippo', 'parrot', 'flyingfox']) { add(sp); add(sp); }
  for (const f of ['reptiles', 'birds', 'mammals', undefined]) coll.team.push(newResearcher(f));
  coll.arrivals = [add('dodo'), add('rail', 'rare'), add('parrot'), add('tortoise', 'epic'), add('lemur')];
  coll.needLeft = coll.animals.map((a) => a.id);
  coll.wissen = 12;
  save();
}
if (params.has('team') && !coll.team.some((r) => r.gift)) {
  for (let i = 0; i < 4; i++) coll.team.push({ ...newResearcher(), gift: true });
  save();
}
syncBook();

// Seltene und epische Tiere ohne Variante (geschenkt mit ?gift) bekommen eine passende, damit man sie auch sieht
export function ensureVariants(variants) {
  let changed = false;
  for (const a of coll.animals) {
    if (a.tier === 'normal' || a.variant || !variants || !variants[a.sp]) continue;
    const ids = Object.keys(variants[a.sp]).filter((id) => variants[a.sp][id].tier === a.tier);
    if (ids.length) { a.variant = pick(ids); changed = true; }
  }
  if (changed) { save(); syncBook(); }
}

export const byId = (id) => coll.animals.find((a) => a.id === id);
export const rById = (id) => coll.team.find((r) => r.id === id);
export const seated = () => coll.seats.slice(0, openSeats()).map(rById).filter(Boolean);
export const built = (id) => coll.built.includes(id);
export const openSeats = () => 1 + endlingSeats(coll);
// Plätze, die man sieht: die offenen und der nächste gesperrte (den schaltet ein Endling frei)
export const seatSlots = () => Math.min(SEATS, openSeats() + 1);
// Begleiter (plan.md 4.9): der Papagei immer; den Hund baut Q. Gewählt wird vor dem Aufbruch (Holo-Globus, Abflug).
export const companions = () => ['parrot', ...['dog', 'sloth', 'magpie', 'squirrel'].filter(built)];
export const companion = () => (companions().includes(coll.companion) ? coll.companion : 'parrot');
export function setCompanion(id) { coll.companion = id; save(); }
// Der Hund war schon einmal auf einer Lichtung (seine erste Spürnase macht er von selbst)
export function dogFirstTime() { if (coll.dogUsed) return false; coll.dogUsed = true; save(); return true; }
export const coreBonus = () => INVENTIONS.filter((v) => v.tank && built(v.id)).reduce((s, v) => s + v.tank, 0);
// 'built', 'locked' (erst die vorige), 'poor' (zu wenig Wissen) oder 'ok'
export const inventionState = (v) => (built(v.id) ? 'built' : v.needs && !built(v.needs) ? 'locked' : coll.wissen < v.price ? 'poor' : 'ok');
export function build(id) {
  const v = INVENTIONS.find((x) => x.id === id);
  if (!v || inventionState(v) !== 'ok') return false;
  coll.wissen -= v.price;
  coll.built.push(id);
  save();
  return true;
}
// Wissen kommt dazu: Kontostand (für Q) und gesammeltes Wissen (schaltet Biome frei, wird nie ausgegeben)
function addWissen(n) { coll.wissen += n; coll.wissenTotal += n; }
// Biome (plan.md 6a): beim Aufbrechen wählt man immer eins (src/ui/biomePanel.js). need: so viel gesammeltes Wissen.
// built: schon spielbar; ein freigeschaltetes, noch nicht gebautes Biom zeigt „bald“. Schwellen geschätzt (Eiszeit nach etwa
// 4 Durchläufen), werden im Spiel eingestellt.
// Seit 26. Dezember 2026 (plan.md 3b.17, Andre: fühlt sich wie ein Meilenstein an): ein Biom öffnet sich mit dem Endling des
// vorigen (after: sein Junges lebt in der Zuflucht). Solange dieser Endling noch nicht spielbar ist (Höhlenbärin im neuen
// Fangsystem), gilt übergangsweise die Wissen-Schwelle need. Einmal offen, bleibt es offen (coll.opened).
export const BIOMES = [
  { id: 'islands', need: 0, built: true },
  { id: 'iceage', after: 'elephantbird', need: 40, built: true },   // spielbar seit 10. Dezember 2026 (Mammutsteppe)
  { id: 'australia', after: 'bear', need: 150, built: true },       // spielbar seit 23. Dezember 2026 (5 Kartentypen)
  { id: 'cretaceous', after: 'diprotodon', need: 400 },
];
// Endling spielbar? Elefantenvogel und Höhlenbärin (im neuen Fangsystem seit 29. Dezember 2026: Katzengang, Pfoten); Diprotodon-Mutter
// noch nicht gebaut. Damit öffnet sich Australien erst mit dem Bärenjungen in der Zuflucht (schon offen bleibt offen, coll.opened)
export const endlingPlayable = (sp) => sp === 'elephantbird' || sp === 'bear';
export const biomeOpen = (b) => !b.after || (coll.opened || []).includes(b.id) || hasYoung(b.after)
  || (!endlingPlayable(b.after) && coll.wissenTotal >= b.need);
// offene Biome merken (Biomwahl): ein Biom, das übergangsweise über Wissen offen ist, schließt sich nicht wieder
export function noteOpened() {
  const now = BIOMES.filter((b) => b.after && biomeOpen(b) && !coll.opened.includes(b.id)).map((b) => b.id);
  if (now.length) { coll.opened.push(...now); save(); }
}
export function setBiome(id) { coll.biome = id; save(); }
// Eiszeit: Ivy, Crew und Noah in Wintersachen, eigene Farben in den Zwischensequenzen (plan.md 6d.6)
export const isWinter = () => coll.biome === 'iceage';
export const isAustralia = () => coll.biome === 'australia';
// Zurück in der Zuflucht: Übriges aus dem letzten Besuch gutschreiben, dann bringt jedes Tier wieder einmal Wissen
// Von der Tierpflegerin gefütterte Arten (nur in diesem Besuch): glückliche Tiere bringen beim Studieren +1 Wissen
const fedSp = new Set();
// Bedürfnisse (plan.md 7.0): ab und zu wünscht sich ein Tier im Gehege etwas (Blase). Ivy erfüllt es mit E: +1 Wissen,
// beim ersten Mal je Art und Bedürfnis eine Erkenntnis (+3 mehr, auf der Holo-Tafel abgehakt). Jedes Tier höchstens
// einmal je Rückkehr (needLeft), ignorieren kostet nichts. Danach fragt Ivy, ob es einen Namen bekommt (askedName: je Art
// nur einmal je Rückkehr, und nur solange die Art noch keinen Namen hat).
export const NEEDS = ['pet', 'feed', 'play'];
export const NEED_GAIN = 1, INSIGHT_GAIN = 1;   // Erkenntnis war +3 (Andre, 8. Dezember 2026: Wissen langsamer)
const askedName = new Set();
export const needOpen = (id) => coll.needLeft.includes(id);
export const hasInsight = (sp, kind) => (coll.insights[sp] || []).includes(kind);
export function fulfillNeed(id, kind) {
  const a = byId(id);
  if (!a || !needOpen(id)) return null;
  coll.needLeft = coll.needLeft.filter((x) => x !== id);
  const first = !hasInsight(a.sp, kind);
  if (first) coll.insights[a.sp] = [...(coll.insights[a.sp] || []), kind];
  const n = NEED_GAIN + (first ? INSIGHT_GAIN : 0);
  addWissen(n);
  // Freundschaft (plan.md 7.0, Freundschaftsstufen): nur das benannte Tier wächst, 1 je erfülltem Wunsch
  let up = 0;
  if (a.name) { const before = friendLevel(a); a.bond = (a.bond || 0) + 1; if (friendLevel(a) > before) up = friendLevel(a); }
  save();
  return { n, first, up };
}
export const shouldAskName = (sp) => !namedOf(sp) && !askedName.has(sp);
export const markAsked = (sp) => askedName.add(sp);
export const markFed = (sp) => fedSp.add(sp);
// Schlüpfen (plan.md 7.0, erstes Event): Eier, die so weit sind, schlüpfen, wenn Ivy ans Nest kommt. Das allererste Küken
// mit dem ganzen Event (ein Forscher holt Ivy, alle schauen zu, Wissen), alle weiteren nur am Nest.
export const readyEggs = () => coll.animals.filter((a) => a.egg && a.ready);
export const firstHatch = () => !coll.animals.some((a) => a.sp === 'ebchick' && !a.egg);
export function hatchEgg(id) {
  const a = byId(id);
  if (!a || !a.egg) return null;
  delete a.egg; delete a.ready;
  save();
  return a;
}
// Wissen aus dem Schlüpfen: jeder Forscher, der zuschaut
export function gainWissen(n) { addWissen(n); save(); }
export const isFed = (sp) => fedSp.has(sp);
// Bernstein (plan.md 3b.1b): ein Vorrat, der immer mitreist (Rucksack = Vorrat), gleich gespeichert
// Höchstens so viel Bernstein im Rucksack (Andre, 9. Dezember 2026: sonst sammelt man über viele Durchläufe zu viel an).
// Mehr gefunden geht gleich in den Tank (ClearingScene.addAmber). Wer schon mehr hat, behält es, bis er es verbraucht.
export const AMBER_MAX = 20;
export function setAmber(n) { coll.amber = Math.max(0, n); save(); }
export function beginStay() {
  fedSp.clear();
  // Eier vom vorletzten Besuch sind jetzt so weit (die eben angekommenen erst bei der nächsten Rückkehr). Sie schlüpfen
  // aber erst, wenn Ivy am Nest steht (Schlüpf-Event, plan.md 7.0, RefugeScene.hatch)
  retireDue();                         // Laufbahn: wer seine letzte Fahrt hinter sich hat (plan.md 3b.12b)
  coll.stayN++;
  restAfterRun();
  coll.runN = (coll.runN || 0) + 1;   // Reisezähler (Gezwitscher: neue Auswahl je Reise)
  for (const a of coll.animals) if (a.egg && coll.stayN >= a.laid + 2) a.ready = true;
  const reports = studyAway();
  addWissen(reports.reduce((s, x) => s + x.n, 0));
  coll.notesUsed = {};
  coll.needLeft = coll.animals.map((a) => a.id);
  askedName.clear();
  save();
  return reports;
}
// Pause (Andre, 12. Dezember 2026, plan.md 3b.14): ein Tier fährt höchstens 2 Durchläufe hintereinander mit, dann
// ruht es 2 Durchläufe in der Zuflucht. So braucht man mehr gute Tiere als Plätze. Gezählt wird bei jeder Rückkehr:
// trips = Durchläufe am Stück, rest = wie viele es noch aussetzt. Wer einen Durchlauf aussetzt, fängt wieder bei 0 an.
export const TRIPS_MAX = 2, REST_RUNS = 2;
export const resting = (a) => (a && a.rest) || 0;
function restAfterRun() {
  const carried = new Set(seated().flatMap((r) => r.animals));
  for (const a of coll.animals) {
    if (carried.has(a.id)) {
      a.trips = (a.trips || 0) + 1;
      if (a.trips >= TRIPS_MAX) { a.trips = 0; a.rest = REST_RUNS; unassign(a.id); }
    } else {
      if (a.rest) a.rest--;
      if (!a.rest) delete a.rest;
      delete a.trips;
    }
  }
}
// Was die Forscher in der Abwesenheit studiert haben: [{ r, n }] je Forscher mit Ergebnis. Reihum wählt jeder das Tier,
// das ihm am meisten bringt (so verteilt sich das Fachgebiet), bis jeder STUDY_CAP hat oder nichts mehr übrig ist.
function studyAway() {
  const pool = coll.animals.filter((a) => !coll.arrivals.includes(a.id) && studyGain(a) > 0);
  const team = coll.team.map((r) => ({ r, n: 0, k: 0 }));
  const worth = (r, a) => studyGain(a) * (r.field && r.field === FIELD[a.sp] ? 2 : 1);
  for (let round = 0; round < STUDY_CAP; round++) {
    for (const x of team) {
      if (!pool.length) break;
      if (x.k >= studyCap(x.r)) continue;
      let best = 0;
      for (let i = 1; i < pool.length; i++) if (worth(x.r, pool[i]) > worth(x.r, pool[best])) best = i;
      x.n += worth(x.r, pool[best]); x.k++;
      pool.splice(best, 1);
    }
  }
  return team.filter((x) => x.n > 0);
}
// Notiz in der Zuflucht: ein Forscher hat eine gerettete Art beobachtet, höchstens NOTES je Aufenthalt. null: keine mehr
export const notesLeft = (r) => NOTES - (coll.notesUsed[r.id] || 0);
export function study(sp, r) {
  if (notesLeft(r) <= 0 || !coll.animals.some((a) => a.sp === sp && studyGain(a) > 0)) return null;
  coll.notesUsed[r.id] = (coll.notesUsed[r.id] || 0) + 1;
  const n = fedSp.has(sp) ? 2 : 1;
  addWissen(n);
  save();
  return { n };
}
// Punkte eines Tiers bei diesem Forscher: Leichtes Gepäck (Eigenschaft) macht epische seines Fachgebiets 1 billiger
export const costFor = (r, a) => (hasPerk(r, 'light') && a.tier === 'epic' && r.field === FIELD[a.sp] ? POINTS.epic - 1 : POINTS[a.tier]);
export const usedPoints = (r) => r.animals.map(byId).filter(Boolean).reduce((s, a) => s + costFor(r, a), 0);
export const ownerOf = (id) => coll.team.find((r) => r.animals.includes(id));
// Allrounder (Eigenschaft): ein Tier aus einem fremden Fachgebiet darf er tragen
export const fieldFits = (r, a) => !r.field || r.field === FIELD[a.sp]
  || (hasPerk(r, 'allround') && !r.animals.some((id) => { const x = byId(id); return id !== a.id && x && FIELD[x.sp] !== r.field; }));
// Passt das Tier zu diesem Forscher? 'ok', 'field' (falsches Fachgebiet) oder 'points'
export function fits(r, a) {
  if (isEndling(a)) return 'endling';
  if (isHome(r) || isRetired(r)) return 'home';
  if (resting(a)) return 'rest';
  if (!fieldFits(r, a)) return 'field';
  const mine = r.animals.includes(a.id) ? costFor(r, a) : 0;
  return usedPoints(r) - mine + costFor(r, a) <= r.points ? 'ok' : 'points';
}
// Tier einem Forscher geben (von einem anderen weg); false, wenn es nicht passt
export function assign(id, rid) {
  const a = byId(id), r = rById(rid);
  if (!a || !r || fits(r, a) !== 'ok') return false;
  unassign(id);
  r.animals.push(id);
  save();
  return true;
}
export function unassign(id) {
  for (const r of coll.team) r.animals = r.animals.filter((x) => x !== id);
  save();
}
// Forscher auf einen Platz der Arche (null: Platz leeren). Wer den Platz verlässt, gibt seine Tiere zurück.
export function seat(rid, i) {
  if (i >= openSeats() || isHome(rById(rid)) || isRetired(rById(rid))) return;
  const from = rid ? coll.seats.indexOf(rid) : -1;
  const old = coll.seats[i];
  if (from >= 0) coll.seats[from] = old;                 // Tausch zwischen zwei Plätzen
  else if (old) rById(old).animals = [];                  // der bisherige geht zurück ins Team
  coll.seats[i] = rid;
  save();
}
export function unseat(rid) {
  const i = coll.seats.indexOf(rid);
  if (i < 0) return;
  coll.seats[i] = null;
  rById(rid).animals = [];
  save();
}

// Rückkehr entschieden: die übrigen Ankömmlinge bleiben einfach in der Zuflucht
export function settleArrivals() { coll.arrivals = []; save(); }
export const arrivals = () => coll.arrivals.map(byId).filter(Boolean);
// Unterwegs am Kartentisch der Arche: die Tiere an Bord = alle dieses Durchlaufs (noch Ankömmlinge) und die, die die
// Forscher an Bord schon tragen. crewHint: ein neues Tier ohne Forscher passt noch zu einem an Bord (Ausrufezeichen).
export const boardAnimals = () => {
  const ids = new Set([...coll.arrivals, ...seated().flatMap((r) => r.animals)]);
  return coll.animals.filter((a) => ids.has(a.id));
};
export const crewHint = () => arrivals().some((a) => !ownerOf(a.id) && seated().some((r) => fits(r, a) === 'ok'));

// Tier an eine Partner-Zuflucht abgeben (place: wohin, sonst zufällig): Ansehen; reicht es, kommt ein Brief mit Bewerbern.
// Briefe bleiben an der Pinnwand hängen, bis man einen Bewerber nimmt (Andre: die Pinnwand zeigt die offenen Bewerbungen)
export const randomPlace = () => pick(PLACES);
// Benennen (Andre): kostenlos, aber nur ein Tier je Art trägt einen Namen; leer = Name weg
export const NAME_MAX = 12;
// Ziehkinder aus der Aufzuchtstation (raised) haben immer ihren eigenen Namen und zählen nicht mit (plan.md 7.0c)
export const namedOf = (sp) => coll.animals.find((a) => a.sp === sp && a.name && !a.raised);
// Namen für den Würfel (wie im Zoo): je Sprache eine Liste, dazu ein paar passende je Art. Nicht Ivy oder Noah.
const NAMES = {
  de: ['Lotta', 'Bruno', 'Fiete', 'Mia', 'Kalle', 'Smilla', 'Paul', 'Emmi', 'Juri', 'Lilli', 'Oskar', 'Frieda', 'Momo', 'Pünktchen', 'Krümel', 'Hugo',
    'Ella', 'Theo', 'Nala', 'Rudi', 'Polly', 'Socke', 'Kiki', 'Benni', 'Luna', 'Pepe', 'Tilda', 'Fips', 'Mats', 'Ida', 'Motte', 'Bommel', 'Zora', 'Fridolin'],
  en: ['Lottie', 'Bruno', 'Finn', 'Mia', 'Charlie', 'Daisy', 'Paul', 'Emmy', 'Jules', 'Lily', 'Oscar', 'Freddie', 'Momo', 'Dotty', 'Cookie', 'Hugo',
    'Ella', 'Theo', 'Nala', 'Rudy', 'Polly', 'Socks', 'Kiki', 'Benny', 'Luna', 'Pepe', 'Tilly', 'Pip', 'Max', 'Biscuit', 'Moth', 'Bobble', 'Zara', 'Pebble'],
};
const SPECIES_NAMES = {
  dodo: { de: ['Watschel', 'Dodo', 'Pummel'], en: ['Waddles', 'Dodo', 'Chubby'] },
  tortoise: { de: ['Methusalem', 'Panzer', 'Schnecke'], en: ['Shelly', 'Methuselah', 'Speedy'] },
  skink: { de: ['Bronze', 'Sonni', 'Flitz'], en: ['Bronze', 'Sunny', 'Zippy'] },
  flyingfox: { de: ['Mango', 'Flatter', 'Kopfüber'], en: ['Mango', 'Flutter', 'Batty'] },
  rail: { de: ['Flitzer', 'Rotkäppchen', 'Sprinti'], en: ['Dash', 'Rusty', 'Sprinty'] },
  lemur: { de: ['Kletter', 'Ringel', 'Mondauge'], en: ['Climber', 'Moony', 'Ringo'] },
  hippo: { de: ['Pummelchen', 'Blubb', 'Matsch'], en: ['Bubbles', 'Puddle', 'Squish'] },
  parrot: { de: ['Schnabel', 'Krakeel', 'Kiwi'], en: ['Beaky', 'Squawk', 'Kiwi'] },
  ebchick: { de: ['Streifi', 'Riesenbaby', 'Ei'], en: ['Stripes', 'Big Baby', 'Eggy'] },
  bearcub: { de: ['Brummel', 'Tapsi', 'Knuddel'], en: ['Bumble', 'Paws', 'Cuddles'] },
  mammoth: { de: ['Zottel', 'Rüssel', 'Wolle'], en: ['Shaggy', 'Trunky', 'Woolly'] },
  rhino: { de: ['Brummer', 'Hornig', 'Schnauber'], en: ['Grumble', 'Pointy', 'Snorty'] },
  auk: { de: ['Pinguin', 'Flosse', 'Kugel'], en: ['Pingu', 'Flipper', 'Pebble'] },
  deer: { de: ['Krone', 'Röhri', 'Schaufel'], en: ['Crown', 'Bellow', 'Antlers'] },
  smilodon: { de: ['Säbel', 'Fauchi', 'Streifen'], en: ['Sabre', 'Hissy', 'Stripes'] },
  duck: { de: ['Quaki', 'Schnatter', 'Tauchi'], en: ['Quacky', 'Splash', 'Dipper'] },
  pika: { de: ['Pfiffi', 'Heu', 'Knöpfchen'], en: ['Whistle', 'Hay', 'Button'] },
  teratorn: { de: ['Kondor', 'Segler', 'Glatze'], en: ['Condor', 'Glider', 'Baldy'] },
  kangaroo: { de: ['Hopser', 'Sprungfeder', 'Skippy'], en: ['Hopper', 'Springy', 'Boomer'] },
  meiolania: { de: ['Hörnchen', 'Panzerle', 'Keule'], en: ['Horny', 'Shelly', 'Clubby'] },
  thylacine: { de: ['Streifi', 'Schatten', 'Benjamin'], en: ['Stripes', 'Shadow', 'Benjamin'] },
  echidna: { de: ['Pieks', 'Schnorchel', 'Stupsi'], en: ['Prickles', 'Snorkel', 'Snoot'] },
  parakeet: { de: ['Trällerchen', 'Pieps', 'Türkis'], en: ['Tweety', 'Peeper', 'Teal'] },
  thunderbird: { de: ['Donner', 'Stampfi', 'Rumms'], en: ['Thunder', 'Stomper', 'Boom'] },
  quinkana: { de: ['Schnappi', 'Zahnlücke', 'Brummbart'], en: ['Snappy', 'Grinner', 'Chomper'] },
  megalania: { de: ['Zisch', 'Schleicher', 'Großmaul'], en: ['Hissy', 'Sneaky', 'Bigmouth'] },
};
// zufälliger Name, der in der Sammlung noch nicht vergeben ist (und nicht der gerade angezeigte)
export function randomName(sp, current = '') {
  const used = new Set(coll.animals.map((a) => a.name).filter(Boolean));
  const pool = [...(SPECIES_NAMES[sp]?.[LANG] || []), ...NAMES[LANG]].filter((n) => n !== current && n.length <= NAME_MAX);
  const free = pool.filter((n) => !used.has(n));
  const list = free.length ? free : pool;
  return list[Math.floor(Math.random() * list.length)];
}
export function nameAnimal(id, name) {
  const a = byId(id);
  if (!a) return false;
  const n = String(name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  const other = namedOf(a.sp);
  if (n && other && other !== a && !a.raised) return false;
  if (!n && a.raised) return false;   // ein Ziehkind behält immer einen Namen
  // Name weg = Freundschaft weg (Andre, Variante A): ein anderes Tier der Art fängt wieder bei Stufe 1 an
  if (n) a.name = n; else { delete a.name; delete a.bond; if (coll.passenger === a.id) coll.passenger = null; }
  save();
  return true;
}
// ---------- Freundschaftsstufen (plan.md, „Freundschaftsstufen des benannten Tiers“) ----------
// Nur das benannte Tier einer Art hat eine Stufe: 1 mit dem Namen, dann je erfülltem Wunsch (bond) bis 5.
// 2 begrüßt Ivy, 3 folgt ihr im Gehege, 4 darf als Passagier mit auf die Arche (goldenes Schild), 5 als Passagier ist seine
// stärkste Nebeneigenschaft eine Stufe stärker. Am Namen als kleine Herzen, wie im Zoo.
export const FRIEND_STEPS = [2, 5, 9, 14];        // so viele erfüllte Wünsche für Stufe 2, 3, 4, 5
export const FRIEND_MAX = 5, FRIEND_GREET = 2, FRIEND_FOLLOW = 3, FRIEND_ARK = 4, FRIEND_BOOST = 5;
export const friendLevel = (a) => (a && a.name ? 1 + FRIEND_STEPS.filter((s) => (a.bond || 0) >= s).length : 0);
export const friendHearts = (lv) => '♥'.repeat(lv);
// noch so viele Wünsche bis zur nächsten Stufe (null: höchste Stufe)
export const friendNext = (a) => { const s = FRIEND_STEPS[friendLevel(a) - 1]; return s === undefined ? null : s - (a.bond || 0); };
// Fortschritt bis zur nächsten Stufe, 0–1 (null: höchste Stufe oder kein Name), für den Balken am Namensschild (wie im Zoo)
export const friendProgress = (a) => {
  const lv = friendLevel(a), hi = FRIEND_STEPS[lv - 1];
  if (!lv || hi === undefined) return null;
  const lo = lv >= 2 ? FRIEND_STEPS[lv - 2] : 0;
  return Math.max(0, Math.min(1, ((a.bond || 0) - lo) / (hi - lo)));
};
export const friendsForArk = () => coll.animals.filter((a) => friendLevel(a) >= FRIEND_ARK);
export const passenger = () => { const a = byId(coll.passenger); return a && friendLevel(a) >= FRIEND_ARK ? a : null; };
export function setPassenger(id) { coll.passenger = id || null; save(); }
// Duftmarke (Lemur, plan.md 3b.5): Hinweise, die für den nächsten Durchlauf bleiben (ohne Lemur keine)
export function setWarmClues(n) { coll.warmClues = n; save(); }
export function takeWarmClues() { const n = coll.warmClues || 0; if (n) { coll.warmClues = 0; save(); } return n; }
// ?friend=4: alle benannten Tiere auf diese Freundschaftsstufe (zum Testen; mit ?names haben alle Arten eins)
if (params.has('friend')) {
  const lv = Math.max(1, Math.min(FRIEND_MAX, +params.get('friend') || FRIEND_MAX));
  for (const a of coll.animals) if (a.name) a.bond = lv > 1 ? FRIEND_STEPS[lv - 2] : 0;
  save();
}
// die Nebeneigenschaft, die als Passagier stärker wird: die stärkste, die noch nicht auf Stufe 3 ist
export function boostTrait(a) {
  if (!a || friendLevel(a) < FRIEND_BOOST) return null;
  const list = a.traits.filter((tr) => tr.lv < 3).sort((p, q) => q.lv - p.lv);
  return list[0] || null;
}
// Ziehkind ins große Tal entlassen (plan.md 7.0c, freiwillig über die Holo-Tafel): es lebt dann frei, verlässt die Sammlung,
// im Tierbuch zählt je Art „im Tal geboren“ (coll.bornFree). Kein Ansehen, kein Wissen.
export function releaseAnimal(id) {
  const a = byId(id);
  if (!a || !a.raised) return null;
  unassign(id);
  coll.animals = coll.animals.filter((x) => x.id !== id);
  coll.arrivals = coll.arrivals.filter((x) => x !== id);
  coll.bornFree = coll.bornFree || {};
  coll.bornFree[a.sp] = (coll.bornFree[a.sp] || 0) + 1;
  save();
  return a;
}
export function giveAway(id, place = randomPlace()) {
  const a = byId(id);
  if (!a || isEndling(a)) return null;   // der letzte seiner Art bleibt
  unassign(id);
  coll.animals = coll.animals.filter((x) => x.id !== id);
  coll.arrivals = coll.arrivals.filter((x) => x !== id);
  const letter = addFame(FAME[a.tier], a.sp, place, a);
  save();
  return { place, fame: FAME[a.tier], letter };
}
// Ansehen gutschreiben; reicht es, kommt ein Brief mit Bewerbern (saw: einer hat dieses Tier im Partner-Zoo gesehen)
function addFame(n, sp, place = randomPlace(), saw = null) {
  coll.fame += n;
  let letter = false;
  while (coll.fame >= threshold()) {
    coll.fame -= threshold();
    // der allererste Brief: dazu die Zeitungsseite „Lebender Dodo in Mauritius!“ (plan.md 8c.1, 3b.10)
    const news = coll.letterN === 0 ? { sp, variant: saw ? saw.variant : null, place } : null;
    coll.letterN++;
    coll.letters.push({ why: news ? 'first' : 'board', sp, place, people: applicants(null, saw), ...(news ? { news } : {}) });
    letter = true;
  }
  save();
  return letter;
}

// Zeitungsseite zum ersten Brief, die noch nicht gezeigt wurde (sonst null); markNews: gesehen
export const pendingNews = () => { const L = coll.letters.find((x) => x.news && !x.newsSeen); return L ? L.news : null; };
export function markNews() { for (const L of coll.letters) if (L.news) L.newsSeen = true; save(); }
// Rückkehr-Tafel (plan.md 8c.1): ab der 2. Rückkehr, solange noch nie etwas abgegeben wurde, einmalig „Doppelte abgeben“
// bei neuen normalen Tieren, von deren Art man schon eins hat. Liefert die ids (leer: kein Hinweis) und merkt sich das.
export function dupHint() {
  if (coll.dupHinted || coll.letterN > 0 || (coll.stayN || 0) < 2) return [];
  const ids = arrivals().filter((a) => a.tier === 'normal' && !isEndling(a) && coll.animals.some((x) => x.sp === a.sp && x.id !== a.id && !coll.arrivals.includes(x.id))).map((a) => a.id);
  if (ids.length) { coll.dupHinted = true; save(); }
  return ids;
}
// Bewerber: Seltenheit steigt mit der Zahl der Briefe (Schätzwerte); field: einer sicher aus diesem Fachgebiet;
// saw: einer hat dieses Tier im Partner-Zoo gesehen
// Fachgebiet eines zufälligen Bewerbers: so oft, wie es Arten dazu in den offenen Biomen gibt (Andre, 10. Dezember 2026:
// am Anfang Reptilien seltener; Inseln 2 Reptilien, 3 Vögel, 3 Säugetiere, die Eiszeit bringt mehr Säugetiere,
// Australien später mehr Reptilien). Endlinge zählen nicht.
function pickField() {
  let open;   // BIOMES steht weiter unten: Testschalter (?fill, ?demo) laufen schon beim Laden, dann gleich verteilt
  try { open = new Set(BIOMES.filter((b) => b.built && biomeOpen(b)).map((b) => b.id)); } catch { return pick(FIELDS); }
  const w = Object.fromEntries(FIELDS.map((f) => [f, 0]));
  for (const [sp, f] of Object.entries(FIELD)) if (!ENDLINGS.includes(sp) && !PARENT[sp] && open.has(SPECIES_BIOME[sp] || 'islands')) w[f]++;
  const sum = FIELDS.reduce((n, f) => n + w[f], 0);
  if (!sum) return pick(FIELDS);
  let r = Math.random() * sum;
  for (const f of FIELDS) if ((r -= w[f]) < 0) return f;
  return FIELDS[FIELDS.length - 1];
}
function newResearcher(field = pickField(), also = []) {
  const n = coll ? coll.letterN : 0;
  const r = Math.random();
  const tier = r < Math.min(0.05 + 0.04 * n, 0.3) ? 'epic' : r < Math.min(0.3 + 0.1 * n, 0.8) ? 'rare' : 'normal';
  // Nachname nicht doppelt (im Team und in offenen Briefen; sonst gab es zwei „Dr. Haddad“ auf der Pinnwand)
  const taken = new Set([...(coll ? [...coll.team, ...coll.letters.flatMap((L) => L.people)] : []), ...also].map((p) => p.name.split(' ').slice(-1)[0]));
  const last = pick(LAST.filter((n) => !taken.has(n)).concat(taken.size >= LAST.length ? LAST : []));
  return { id: `r${coll ? coll.rid++ : Date.now()}`, name: `${pick(FIRST)} ${last}`, field, tier, points: R_POINTS[tier], xp: 0, animals: [] };
}
function applicants(field, saw) {
  const people = [];
  for (let i = 0; i < 3; i++) people.push(newResearcher(i === 0 ? field || undefined : undefined, people));
  // einer hat sicher das Fachgebiet des abgegebenen Tiers (die Zeile „Hat dein Tier gesehen“ ist raus, sie verwirrte nur)
  if (saw) people[0].field = FIELD[saw.sp];
  // Schüler eines Ruheständlers (plan.md 3b.12b): steht sicher im nächsten Brief, schon als Spürnase (+1 Punkt)
  const st = coll && coll.students && coll.students.shift();
  if (st) {
    const s = people[saw ? 1 : 0];
    Object.assign(s, { field: st.field, tier: st.tier, points: Math.min(R_MAX[st.tier], R_POINTS[st.tier] + 1), xp: CAREER[1], runs: 0, of: st.of });
  }
  return people;
}
// Bewerber i aus Brief li annehmen (die anderen des Briefs gehen); kommt ins Team, auf einen freien Platz, wenn es einen gibt
// Team voll (TEAM_MAX): nur, wenn dafür jemand in den Ruhestand geht (out: seine id)
export function hire(li, i, out = null) {
  const letter = coll.letters[li];
  if (!letter || !letter.people[i]) return null;
  if (teamFull() && !(out && retireNow(out))) return null;
  coll.letters.splice(li, 1);
  const r = letter.people[i];
  delete r.saw;
  coll.team.push(r);
  const free = coll.seats.indexOf(null);
  if (free >= 0 && free < openSeats()) coll.seats[free] = r.id;
  save();
  return r;
}

// Wert eines Arten-Bonus auf der Stufe des Tiers (null: Art hat noch keinen)
export const speciesValue = (a) => (SPECIES_BONUS[a.sp] ? SPECIES_BONUS[a.sp][STAGE[a.tier]] : null);
export const traitValue = (tr) => TRAITS[tr.id][(tr.lv || 1) - 1];

// Gezwitscher (Paradiessittich, plan.md 6f): Die Sittiche trällern auf dem Deck, die Crew ist motivierter. 1 / 2 / 3 zufällige
// Eigenschaften der Tiere auf der Arche laufen auf der höchsten Stufe: der Arten-Bonus einer Art (wie episch) oder eine
// Nebeneigenschaft (Stufe 3). Nur was noch nicht ganz oben ist. Vor jeder Lichtung neu gewürfelt (Andre, 23. Dezember 2026):
// fester Zufall aus Reise (coll.runN), Lichtung (step = exp.step, 0 = erste) und Crew. ?chirp=1/2/3 zum Testen ohne Sittich.
export const chirpKey = (a, tr) => `${a ? a.id : 'p'}:${tr.id}`;
function chirp(crew, best, step) {
  const none = { n: 0, species: new Set(), traits: new Set() };
  const test = +params.get('chirp') || 0;
  const n = test ? SPECIES_BONUS.parakeet[Math.min(3, test) - 1] : best.parakeet !== undefined ? SPECIES_BONUS.parakeet[best.parakeet] : 0;
  if (!n) return none;
  const cand = [];
  for (const sp of Object.keys(best)) if (sp !== 'parakeet' && best[sp] < 2) cand.push(`s:${sp}`);
  for (const { a, traits } of crew) for (const tr of traits) if ((tr.lv || 1) < 3) cand.push(`t:${chirpKey(a, tr)}`);
  cand.sort();
  // fester Zufall aus Reise und Kandidaten (mulberry32)
  let h = ((coll.runN || 0) * 7919 + (step || 0) * 104729 + 17) >>> 0;
  for (const c of cand) for (let i = 0; i < c.length; i++) h = Math.imul(h ^ c.charCodeAt(i), 2654435761) >>> 0;
  const rnd = () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
  const pick = cand.slice(0, n);
  return { n, species: new Set(pick.filter((c) => c[0] === 's').map((c) => c.slice(2))), traits: new Set(pick.filter((c) => c[0] === 't').map((c) => c.slice(2))) };
}

// Alle Boni der Crew für eine Expedition; step: Lichtung im Durchlauf (0 = erste), nur fürs Gezwitscher
export function crewBoni(step = 0, none = false) {
  const b = { tank: 0, sun: 0, mounds: 0, bigAmber: 0, dice: 0, cards: 2, luck: 0,
    amberPlus: 0, amberBigPlus: 0, insectMul: 1, gentleK: 0, completePlus: 0, rarePlus: 0, epicPlus: 0, weatherPlus: 0,
    clueBoth: 0, clueStart: 0, tasty: null, camo: 0, soft: 1, freezeK: 1, fillK: 1, ambush: 0, prey: 0, chainT: 0, callEvery: 0, callRare: 0, headstrong: 0, hoard: null, lure: 1, warmKeep: 0, warmPlus: 0, riverJump: 0, iceJump: 0, herdEvery: 0, ausJump: 0, iceComplete: 0, fishEnergy: 0, calm: 1, swapEvery: 0, swapKeep: 0, dropMore: 0, dropMax: 0, dropFour: 0, hayEvery: 0, hayN: 0, wind: 0, young: 0, fam: 0, deep: 0, deepFish: 0, horn: null, hornVariant: null };
  if (none) return { ...b, chirp: { n: 0, species: new Set(), traits: new Set() }, breath: false, second: false };   // neues Fangsystem: ohne Boni
  const best = {};
  // Passagier auf Stufe 5: seine stärkste Nebeneigenschaft zählt eine Stufe stärker. Trägt ihn ein Forscher, wird sie dort
  // stärker; sonst bringt er nur diese eine mit (keinen Arten-Bonus)
  const crew = seated().flatMap((r) => r.animals.map(byId)).filter(Boolean).map((a) => ({ a, traits: a.traits }));
  const pa = passenger(), bt = boostTrait(pa);
  if (bt) {
    const up = (tr) => (tr === bt ? { ...tr, lv: tr.lv + 1 } : tr);
    const own = crew.find((x) => x.a === pa);
    if (own) own.traits = own.traits.map(up); else crew.push({ a: null, traits: [up(bt)] });
  }
  for (const { a } of crew) if (a && SPECIES_BONUS[a.sp] && (best[a.sp] === undefined || STAGE[a.tier] > best[a.sp])) best[a.sp] = STAGE[a.tier];
  // Gezwitscher (Paradiessittich): n zufällige Eigenschaften der Crew-Tiere auf höchster Stufe
  const ch = chirp(crew, best, step);
  b.chirp = ch;
  for (const sp of ch.species) best[sp] = 2;
  for (const x of crew) x.traits = x.traits.map((tr) => (ch.traits.has(chirpKey(x.a, tr)) ? { ...tr, lv: 3 } : tr));
  let noseLv = 0;                                     // Bernsteinnase: nur die beste Stufe zählt (wie Strahlend)
  // Eigenschaften der Forscher an Bord (plan.md 3b.12b): Letzter Atem, Zweite Chance
  b.breath = seated().some((r) => hasPerk(r, 'breath'));
  b.second = seated().some((r) => hasPerk(r, 'second'));
  for (const { traits } of crew) {
    for (const tr of traits) {
      const v = traitValue(tr);
      if (tr.id === 'amberNose') { if (tr.lv > noseLv) { noseLv = tr.lv; b.amberPlus = v.all; b.amberBigPlus = v.big; } }
      else if (tr.id === 'insectLuck') b.insectMul += v - 1;
      else if (tr.id === 'gentle') b.gentleK += tr.lv;
      else if (tr.id === 'thorough') b.completePlus += v;
      else if (tr.id === 'radiant') { b.rarePlus = Math.max(b.rarePlus, v.rare); b.epicPlus = Math.max(b.epicPlus, v.epic); }
      else if (tr.id === 'weatherproof') b.weatherPlus += v;
    }
  }
  for (const [sp, st] of Object.entries(best)) {
    const v = SPECIES_BONUS[sp][st];
    if (sp === 'tortoise') b.tank += v;
    else if (sp === 'skink') { if (NEU_CATCH) b.camo = v; else b.sun += v; }
    else if (sp === 'dodo') { if (NEU_CATCH) b.tasty = v; else { b.mounds += v.n; b.bigAmber += v.big; } }
    else if (sp === 'rail') { if (NEU_CATCH) b.freezeK = v; else { b.dice += v.dice || 0; if (v.cards) b.cards = v.cards; } }
    else if (sp === 'parrot') b.luck += v;
    else if (sp === 'flyingfox') { b.clueBoth = v.both; b.clueStart = v.start || 0; }
    else if (sp === 'lemur') { b.warmKeep = v.keep; b.warmPlus = v.plus || 0; }
    else if (sp === 'hippo') { if (NEU_CATCH) b.soft = v; else b.riverJump = v; }
    else if (sp === 'mammoth') { if (NEU_CATCH) b.herdEvery = v; else b.iceJump = v; }
    else if (sp === 'thunderbird') { if (NEU_CATCH) { b.callEvery = v.every; b.callRare = v.rare || 0; } else b.ausJump = v; }   // neu: Lockruf
    else if (sp === 'rhino') { if (NEU_CATCH) b.headstrong = v; else b.iceComplete = v; }
    else if (sp === 'auk') b.fishEnergy = v;
    else if (sp === 'deer') { if (NEU_CATCH) { b.fillK = v; b.calm = [1.5, 2, 3][st]; } else b.calm = v; }   // neu: Ring langsamer, Mammutkreis wie bisher schneller
    else if (sp === 'smilodon') { if (NEU_CATCH) b.ambush = v; else { b.swapEvery = v.every; b.swapKeep = v.keep || 0; } }
    else if (sp === 'pika') { if (NEU_CATCH) b.hoard = v; else { b.hayEvery = v.every; b.hayN = v.n; } }
    else if (sp === 'duck') { if (NEU_CATCH) b.lure = v; else { b.dropMore = v.more; b.dropMax = v.max || 0; b.dropFour = v.four || 0; } }
    else if (sp === 'teratorn') b.wind = v;
    else if (sp === 'kangaroo') b.young = v;
    else if (sp === 'thylacine') b.fam = v;
    else if (sp === 'echidna') b.curl = v;
    else if (sp === 'quinkana') { b.deep = v.n; b.deepFish = v.fish || 0; }
    else if (sp === 'megalania') { if (NEU_CATCH) { b.prey = v; b.scent = 2; } else b.scent = v; }   // neu: Beute, dazu seltene und epische markiert
    else if (sp === 'meiolania') {
      if (NEU_CATCH) b.chainT = HORN_CHAIN[st];   // Langer Atem: Schwung hält länger (Andre, 29. Dezember 2026)
      b.horn = v;   // die beste Hornschildkröte der Crew läuft mit (ihr Aussehen)
      const h = crew.map((x) => x.a).filter((a) => a && a.sp === 'meiolania').sort((p, q) => STAGE[q.tier] - STAGE[p.tier])[0];
      b.hornVariant = (h && h.variant) || null;
    }
  }
  // Sanftmut: Stufen zählen zusammen (zwei auf Stufe 1 = Stufe 2), höchstens 3 = jeder sanfte Fang
  b.gentleEvery = b.gentleK ? TRAITS.gentle[Math.min(3, b.gentleK) - 1] : 0;
  // ?swap=1/2/3: Beuteblick auf dieser Stufe, ohne Katze in der Crew (zum Testen)
  if (params.get('swap')) { const v = SPECIES_BONUS.smilodon[Math.min(3, +params.get('swap') || 1) - 1]; b.swapEvery = v.every; b.swapKeep = v.keep || 0; }
  // ?zug=1/2/3: Zugvogel auf dieser Stufe, ohne Ente in der Crew (zum Testen)
  if (params.get('zug')) { const v = SPECIES_BONUS.duck[Math.min(3, +params.get('zug') || 1) - 1]; b.dropMore = v.more; b.dropMax = v.max || 0; b.dropFour = v.four || 0; }
  // ?hay=1/2/3: Wintervorrat auf dieser Stufe, ohne Pfeifhase in der Crew (zum Testen)
  // ?wind=1/2/3: Rückenwind auf dieser Stufe, ohne Teratorn in der Crew (zum Testen)
  // ?young=1/2/3: Beutel auf dieser Stufe, ohne Känguru in der Crew; ?young=all: immer ein Junges (zum Testen)
  // ?fam=1/2/3: Vertrauter auf dieser Stufe, ohne Beutelwolf in der Crew; ?fam=all: auf jeder Lichtung (zum Testen)
  if (params.get('fam')) b.fam = params.get('fam') === 'all' ? 1 : SPECIES_BONUS.thylacine[Math.min(3, +params.get('fam') || 1) - 1];
  if (params.get('young')) b.young = params.get('young') === 'all' ? 1 : SPECIES_BONUS.kangaroo[Math.min(3, +params.get('young') || 1) - 1];
  // ?deep=1/2/3: Watfährte auf dieser Stufe, ohne Landkrokodil in der Crew (zum Testen)
  if (params.get('deep')) { const v = SPECIES_BONUS.quinkana[Math.min(3, +params.get('deep') || 1) - 1]; b.deep = v.n; b.deepFish = v.fish || 0; }
  // ?scent=1/2/3: Witterung auf dieser Stufe, ohne Riesenwaran in der Crew (zum Testen)
  if (params.get('scent')) { const v = SPECIES_BONUS.megalania[Math.min(3, +params.get('scent') || 1) - 1]; if (NEU_CATCH) { b.prey = v; b.scent = 2; } else b.scent = v; }
  // ?ride=1/2/3: Huckepack auf dieser Stufe, ohne Hornschildkröte in der Crew (zum Testen)
  // ?curl=1/2/3: Einigeln auf dieser Stufe, ohne Ameisenigel in der Crew (zum Testen)
  // ?donner=1/2/3: Donnerlauf auf dieser Stufe, ohne Donnervogel in der Crew (zum Testen)
  if (params.get('donner')) { const v = SPECIES_BONUS.thunderbird[Math.min(3, +params.get('donner') || 1) - 1]; if (NEU_CATCH) { b.callEvery = v.every; b.callRare = v.rare || 0; } else b.ausJump = v; }
  if (params.get('curl')) b.curl = SPECIES_BONUS.echidna[Math.min(3, +params.get('curl') || 1) - 1];
  if (params.get('ride')) { const k = Math.min(3, +params.get('ride') || 1) - 1; b.horn = SPECIES_BONUS.meiolania[k]; if (NEU_CATCH) b.chainT = HORN_CHAIN[k]; }
  if (params.get('wind')) b.wind = SPECIES_BONUS.teratorn[Math.min(3, +params.get('wind') || 1) - 1];
  if (params.get('hay')) { const v = SPECIES_BONUS.pika[Math.min(3, +params.get('hay') || 1) - 1]; b.hayEvery = v.every; b.hayN = v.n; }
  return b;
}
