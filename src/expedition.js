// Durchlauf (Expedition, plan.md 4 und 3b): Lichtungen hintereinander, so viele, wie die Zeitenergie reicht. Vor jeder wählt man aus 2 Karten (türkise Tafel,
// src/ui/routePanel.js). Jede Karte zeigt Kartentyp, Wetter, beide Arten mit Anzahl und eine Belohnung:
//   animals – Wunsch-Art: von einer Art garantiert die volle Zahl (z. B. 3 Riesenlemuren)
//   rare    – ein garantiert seltenes oder episches Tier einer Art (welche Variante, sieht man erst auf der Lichtung)
//   drop    – Versorgungskapsel (1 aus 3 Boni), höchstens MAX_DROPS je Durchlauf
// Jede Lichtung hat 2 Arten mit zusammen 4–6 Tieren (Andre, 4. Dezember 2026). Noch ohne Endling, Luftschiff und Laderaum.
// Die Tiefe ist der Rekord: Er wird im Browser gespeichert (localStorage), sonst noch nichts.
// Neu würfeln teilt sich die Würfel mit der Kapsel (run.rerolls aus src/supply.js). Der Durchlauf lebt, solange die Seite offen ist.
import { HABITAT, biomeOf } from './maps.js';
import { NEU } from './lab.js';
import { rollDry } from './drought.js';
import { WEATHERS, NIGHT_CHANCE } from './weather.js';
import { run, REROLLS, bonus, TEST_BONI } from './supply.js';
import { getItem, setItem } from './store.js';
import { crewBoni, addAnimals, coreBonus, gainXp, BREATH, coll, setAmber, setWarmClues, takeWarmClues, isWinter, isAustralia } from './collection.js';

export const MAX_DROPS = 2;
// Zugvogel (Labradorente, II): höchstens 3 Kapseln
const maxDrops = () => exp.boni.dropMax || MAX_DROPS;
// Spur zum Endling (plan.md 4.8): ab der 2. Lichtung hat bei jeder Wahl genau eine Karte einen Hinweis, bis alle 3 gefunden
// sind. ?clue legt schon auf die erste Wahl einen, ?clues=2 startet mit 2 gefundenen (zum Testen).
export const CLUE_MAX = 3;
const CLUE_FROM = new URLSearchParams(location.search).has('clue') ? 0 : 1;
const CLUES_START = Math.min(CLUE_MAX, +new URLSearchParams(location.search).get('clues') || 0);

// Zeitenergie (plan.md 3b.1, Schätzwerte, werden im Spiel ausprobiert): Der Run startet mit START_ENERGY im Tank. Der Sprung
// zur n-ten Lichtung kostet jumpCost(n). Reicht der Tank nicht mehr, ist der Run vorbei. Auf der Lichtung gibt es Nachschub (GAIN):
// sanfter Fang (Tier vorher nie aufgeschreckt), Lichtung komplett, seltenes oder episches Tier. Nichts kostet Energie.
// ?energy=20 setzt den Starttank (zum Testen).
const START_ENERGY = Math.max(1, +new URLSearchParams(location.search).get('energy') || 8);
// Bis Lichtung 4 wie bisher (Ziel: etwa 4 Lichtungen zum Einstieg, Andre), danach immer steiler: 3, 5, 8, 10, 14, 18, 23, 29, 35, 41 …
// (10. Dezember 2026, Andre: mit frühen Boni lief man sonst endlos tief und hatte fast 40 im Tank; gute Läufe enden so bei 7–9)
const baseCost = (n) => {
  if (n <= 4) return Math.round(n * 2.5);
  const k = n - 4;
  return 10 + 4 * k + Math.floor(k * (k - 1) / 4);
};
// neues Fangsystem: unbemerkte Fänge geben mehr Energie, dafür kostet jeder Sprung etwa 20 % mehr (Andre, 26. Dezember 2026)
// Biom-Stufen (plan.md 3b.17, Andre 26. Dezember 2026): größerer Zeitsprung = mehr Zeitenergie. Jeder Sprung kostet im Biom
// das BIOME_COST-fache (ersetzt den festen Abzug bei der Anreise, TRAVEL). Schätzwerte, mit starker Insel-Crew einstellen.
export const BIOME_COST = { islands: 1, iceage: 1.4, australia: 1.8, cretaceous: 2.2 };
export const biomeCostK = () => BIOME_COST[coll.biome] || 1;
export const jumpCost = (n) => Math.round(baseCost(n) * (NEU ? 1.2 : 1) * biomeCostK());
// Umgeschichtet zum sanften Fang (plan.md 3b.16, Andre 15. Dezember 2026): Lichtung komplett gibt selbst nichts mehr (nur Gründlich
// und Durchbruch), dafür „komplett sanft“ (gentleAll, wächst mit der Tiefe); seltene und epische Tiere geben sanft gefangen mehr
export const GAIN = NEU
  // drei Stufen (Andre, 26. Dezember 2026): unbemerkt (nie gesehen oder gehört) > sanft (bemerkt, nie erschreckt) > aufgeschreckt
  ? { gentle: 1, unseen: 2, complete: 0, rare: 0, epic: 1, rareGentle: 0, rareUnseen: 1, epicGentle: 1, epicUnseen: 2 }
  : { gentle: 1, complete: 0, rare: 0, epic: 1, rareGentle: 1, epicGentle: 2 };
// Lichtung komplett und alle sanft: +1 auf Lichtung 1–3, +2 auf 4–6, +3 ab 7 (n = Nummer der Lichtung)
// neues Fangsystem: alle sanft +1/+1/+2, alle unbemerkt +2/+3/+4
export const gentleAllGain = (n, unseen = false) => (!NEU ? (n >= 7 ? 3 : n >= 4 ? 2 : 1) : unseen ? (n >= 7 ? 4 : n >= 4 ? 3 : 2) : (n >= 7 ? 2 : 1));
const DEPTH_ODDS = 0.08;                 // je Lichtung tiefer: so viel mehr Chance auf seltene und epische Tiere (Faktor; war 0.12, plan.md 3b.12)
const RECORD_KEY = 'unextinct.record';
const loadRecord = () => +getItem(RECORD_KEY) || 0;
export const reloadRecord = () => { exp.record = loadRecord(); };
const EPIC_CHANCE = 0.2;                 // Karte „seltenes Tier“: so oft ist es sogar ein episches
const TOTAL = [4, 6];                    // Tiere je Lichtung

export const exp = {
  step: 0,                               // Zahl der geschafften Lichtungen (die laufende ist step + 1)
  played: [],                            // gespielte Karten (Kartentypen nicht zu oft hintereinander)
  saved: [],                             // gerettete Tiere { sp, variant, tier }
  dropCards: 0,                          // gewählte Kapsel-Karten
  card: null,                            // gewählte Karte der laufenden Lichtung
  isles: [],                             // schon gespielte Inseln (grassland-2 …), damit sie nicht gleich wiederkommen
  energy: START_ENERGY,                  // Zeitenergie im Tank
  record: loadRecord(),                  // tiefste erreichte Lichtung (bleibt gespeichert)
  newRecord: false,
  recorded: {},                          // aufgenommene Rufe (Art → true): gelten für den ganzen Durchlauf
  toldSpark: false,                      // Prof. Noah hat den ersten Funken erklärt
  toldFind: false,                       // … die erste Fundstelle
  toldAmber: false,                      // … den ersten Bernstein
  boni: crewBoni(),                      // Boni der Crew (src/collection.js); Gezwitscher wird je Lichtung neu gewürfelt (refreshBoni)
  gentleN: 0,                            // sanfte Fänge in diesem Durchlauf (für Sanftmut)
  offer: null,                           // Karten an der Reling { step, cards }: bleiben, wenn man die Tafel schließt
  clues: CLUES_START,                    // gefundene Hinweise auf den Endling (plan.md 4.8, src/clue.js), 0–3
  toldEndCard: false,                    // Prof. Noah hat die Endling-Karte an der Reling angesagt
  fish: [],                              // Fänge dieses Durchlaufs { id, cm, kept } (src/fishing.js)
  pouch: null,                           // Junges in Ivys Beutel { sp, variant, base } (Arten-Bonus Beutel, src/young.js)
  trail: null,                           // Junges, das hinter seiner Mutter mitkommt (ab der Aufzuchtstation, src/young.js)
};
// Bernstein im Rucksack (plan.md 3b.1b) ist der Vorrat der Zuflucht: der ganze Vorrat reist immer mit (Andre, 7. Dezember 2026),
// am Zeitkern der Arche wirft man ein, was man braucht. Gespeichert wird sofort (nichts geht verloren, wenn die Seite zugeht).
Object.defineProperty(exp, 'amber', { get: () => coll.amber, set: (v) => setAmber(v), enumerable: true });

export function resetRun() {
  Object.assign(exp, { step: 0, played: [], saved: [], dropCards: 0, card: null, isles: [], energy: START_ENERGY, newRecord: false, recorded: {}, gentleN: 0, offer: null, swapStep: -1, clues: CLUES_START, toldEndCard: false, toldClue: false, fish: [], ended: false, pouch: null, trail: null,
    breathUsed: false, left: null, secondUsed: false, secondStep: -1, secondCard: null });
  Object.assign(run, { boni: { ...TEST_BONI }, rerolls: REROLLS, drops: 0, sparkN: 0 });
}

// Neuer Durchlauf mit den Boni der Crew: Tank (Schildkröte), Würfel (Ralle)
// neues Fangsystem: alle Crew-Boni wirken (Andre, 25. Dezember 2026); Dodo, Skink und Flusspferd haben dort ihre Fang-Boni (collection.js)
// neues Fangsystem (plan.md 4.8): der Elefantenvogel ist umgebaut, die Höhlenbärin (Eiszeit) noch nicht: dort keine Spur
const noEndling = () => false;   // Höhlenbärin im neuen Fangsystem umgebaut (29. Dezember 2026): Spur und Endling-Karte auch in der Eiszeit
export function startRun() {
  resetRun();
  exp.boni = crewBoni();
  // Spur (plan.md 3b.5): Duftmarke vom letzten Durchlauf, Nachtflug III startet mit einem Hinweis
  exp.clues = Math.min(CLUE_MAX, exp.clues + takeWarmClues() + exp.boni.clueStart);
  exp.energy = Math.max(1, START_ENERGY + exp.boni.tank + coreBonus() - travelCost());   // Zeitkern aus Qs Werkstatt, minus Anreise
  run.rerolls = REROLLS + exp.boni.dice;
  run.maxRerolls = run.rerolls;
}
// Anreise (Andre, 12. Dezember 2026, plan.md 3b.15): die Reise in ein späteres Biom verbraucht mehr, man startet mit weniger
// im Tank. Beim ersten Mal in einem Biom erklärt es Prof. Noah (ArkScene.hello, travel_<biom>). Nach Freischalt-Reihenfolge.
// Seit 26. Dezember 2026 (plan.md 3b.17) überall 0: ersetzt durch BIOME_COST (Faktor auf jeden Sprung)
export const TRAVEL = { islands: 0, iceage: 0, australia: 0, cretaceous: 0 };
export const travelCost = () => TRAVEL[coll.biome] || 0;
export const tankSize = (b = crewBoni()) => START_ENERGY + b.tank + coreBonus();   // + Zeitkern aus Qs Werkstatt

// ?maps=grassland,river: nur diese Kartentypen anbieten (zum Testen)
const ONLY = (new URLSearchParams(location.search).get('maps') || '').split(',').filter((m) => HABITAT[m]);
// nur Kartentypen des gewählten Bioms (Inseln oder Eiszeit, plan.md 6a)
const mapIds = () => { const all = ONLY.length ? ONLY : Object.keys(HABITAT), own = all.filter((m) => biomeOf(m) === coll.biome);
  return own.length ? own : all.filter((m) => biomeOf(m) === 'islands'); };

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// mögliche Anzahlen einer Art (Papageien: ein Schwarm, 2 zu fangen; Mammuts: eine Herde aus mindestens 2)
const amounts = (sp, cap) => (sp === 'parrot' ? [2] : sp === 'parakeet' ? [3, 4] : Array.from({ length: cap }, (_, i) => i + 1).filter((n) => sp !== 'mammoth' || n >= 2));   // Sittiche: ein Schwarm aus 3–4

// 2 Arten mit zusammen 4–6 Tieren. fix = { sp, n }: diese Art mit genau n Tieren
// Arten, die einen Partner auf derselben Lichtung brauchen: Der Donnervogel lässt sich nur mit dem Ruf eines kleinen Tiers
// locken (Sittich oder Ameisenigel, plan.md 6f Donnervogel), ohne eines davon gäbe es keinen Weg zu ihm. Hat Ivy im Durchlauf
// schon einen dieser Rufe aufgenommen (exp.recorded gilt für den ganzen Durchlauf), kommt er auch allein
const NEEDS = { thunderbird: ['parakeet', 'echidna'] };
const needs = (a, b) => !NEEDS[a] || NEEDS[a].includes(b) || NEEDS[a].some((sp) => exp.recorded && exp.recorded[sp]);
const pairOk = (a, b) => needs(a, b) && needs(b, a);

function rollCounts(map, fix) {
  const H = HABITAT[map], sps = Object.keys(H);
  // Karte mit nur einer Art (Mammutsteppe: eine Herde): 2 bis alle Tiere, Wunsch-Art = die ganze Herde
  if (sps.length === 1) {
    const sp = sps[0], n = fix ? fix.n : pick(Array.from({ length: H[sp] - 1 }, (_, i) => i + 2));
    return fix && fix.sp !== sp ? null : { [sp]: n };
  }
  const pairs = [];
  for (const a of sps) for (const b of sps) {
    if (a >= b || !pairOk(a, b)) continue;
    const combos = [];
    for (const na of amounts(a, H[a])) for (const nb of amounts(b, H[b])) {
      if (na + nb < TOTAL[0] || na + nb > TOTAL[1]) continue;
      if (fix && !((a === fix.sp && na === fix.n) || (b === fix.sp && nb === fix.n))) continue;
      combos.push({ [a]: na, [b]: nb });
    }
    if (combos.length) pairs.push(combos);
  }
  return pairs.length ? pick(pick(pairs)) : null;
}

function makeCard(reward, avoidMaps, only = null) {
  for (let tries = 0; tries < 40; tries++) {
    const ids = mapIds(), fresh = ids.filter((m) => !avoidMaps.includes(m));
    const map = only || pick(fresh.length && Math.random() < 0.85 ? fresh : ids);
    const H = HABITAT[map];
    let counts, sp = null, tier = null;
    if (reward === 'animals') {
      const opts = Object.keys(H).filter((s) => H[s] >= 2);
      if (!opts.length) continue;
      sp = pick(opts);
      counts = rollCounts(map, { sp, n: H[sp] });
    } else if (reward === 'rare') {
      counts = rollCounts(map);
      if (!counts) continue;
      const opts = Object.keys(counts).filter((s) => s !== 'parrot');   // beim Schwarm fliegt einer davon
      if (!opts.length) continue;
      sp = pick(opts);
      tier = exp.step >= 2 && Math.random() < EPIC_CHANCE ? 'epic' : 'rare';   // episch erst ab der 3. Lichtung
    } else counts = rollCounts(map);
    if (!counts) continue;
    // Sonne und wechselhaft sind dasselbe Wetter, nur die Skinke brauchen die Wolken (sie kommen heraus, wenn die Sonne
    // durchbricht; bei Dauersonne wären sie immer draußen). Mit Skinken also wechselhaft, ohne sie einfach Sonne.
    const fair = counts.skink ? 'changeable' : 'sun';
    const all = WEATHERS[map] || ['sun'];
    const weather = [...new Set(all.filter((w) => w !== 'night').map((w) => (w === 'sun' || w === 'changeable' ? fair : w)))];
    // Nacht: etwa jede vierte Lichtung, nicht auf der ersten (plan.md 6c); nachts ist ein Flughund-Paar mehr unterwegs
    const night = all.includes('night') && exp.step > 0 && Math.random() < NIGHT_CHANCE;
    if (night && counts.flyingfox) counts = { ...counts, flyingfox: counts.flyingfox + 1 };
    return { map, weather: night ? 'night' : pick(weather), counts, reward, sp, tier, ...(biomeOf(map) === 'australia' ? { dry: rollDry(map, exp.step) } : {}) };   // Dürre-Stufe (src/drought.js)
  }
  return null;
}

// 2 Karten mit verschiedener Belohnung, möglichst auf verschiedenen Kartentypen (und nicht der eben gespielte)
// Ralle (episch): 3 Karten; gibt es keine Kapsel mehr, ist die dritte noch einmal eine Wunsch-Art
export function rollCards() {
  const n = exp.boni.cards;
  // Karte „seltenes Tier“ erst ab der 2. Lichtung (die erste ist Wunsch-Art oder Kapsel)
  const rewards = shuffle(['animals', ...(exp.step >= 1 ? ['rare'] : []), ...(exp.dropCards < maxDrops() ? ['drop'] : [])]).slice(0, n);
  while (rewards.length < n) rewards.push('animals');
  // Zugvogel (Labradorente): liegt keine Kapsel dabei, wird manchmal eine Karte zur Kapsel
  if (exp.boni.dropMore && exp.dropCards < maxDrops() && !rewards.includes('drop') && Math.random() < exp.boni.dropMore) rewards[Math.floor(Math.random() * n)] = 'drop';
  const last = exp.played.length ? [exp.played[exp.played.length - 1].map] : [];
  const cards = [];
  for (const r of rewards) {
    const c = makeCard(r, [...last, ...cards.map((x) => x.map)]);
    if (c) cards.push(c);
  }
  cards.forEach(addLure);
  // Flusspfad (Flusspferd): reicht die Energie nur noch für einen Fluss-Sprung, liegt sicher eine Fluss-Karte dabei
  if (exp.boni.riverJump && !isWinter() && cards.length && !cards.some((c) => c.map === RIVER) && exp.energy + exp.amber < nextCost() && exp.energy + exp.amber >= riverCost()) {
    const c = makeCard(cards[0].reward, [], RIVER);
    if (c) { addLure(c); cards[0] = c; }
  }
  // eine Karte mit Hinweis, nie alle: der Spur folgen kostet die andere Belohnung. Inseln: Spur des Elefantenvogels,
  // Eiszeit: Spur der Höhlenbärin (plan.md 6d.7, src/clue.js)
  if (!noEndling() && exp.step >= CLUE_FROM && exp.clues < CLUE_MAX && cards.length) {
    // Nachtflug (Flughund): manchmal tragen alle Karten einen Hinweis
    if (exp.boni.clueBoth && Math.random() < exp.boni.clueBoth) cards.forEach((c) => { c.clue = true; });
    else cards[Math.floor(Math.random() * cards.length)].clue = true;
  }
  // alle Hinweise gefunden: die Endling-Karte liegt ab jetzt bei jeder Wahl dabei (plan.md 4.8, Schritt 8)
  if (!noEndling() && exp.clues >= CLUE_MAX) cards.push(endlingCard());
  return cards;
}

// Beuteblick (Säbelzahnkatze, plan.md 6d.2): an jeder (Stufe I: jeder zweiten) Reling eine Karte gegen eine neue tauschen,
// kostenlos, die anderen bleiben. Neu würfeln setzt das nicht zurück. Stufe III: die neue Karte hat dieselbe Belohnung
// (episch bleibt episch). Ein Hinweis auf der alten Karte geht mit auf die neue; die Endling-Karte lässt sich nicht tauschen.
export const swapHere = () => !!exp.boni.swapEvery && exp.step % exp.boni.swapEvery === 0;
export const swapUsed = () => exp.swapStep === exp.step;
export function swapCard(cards, i) {
  const old = cards[i];
  if (!old || old.reward === 'endling' || !swapHere() || swapUsed()) return false;
  const others = cards.filter((c, k) => k !== i);
  const pool = ['animals', ...(exp.step >= 1 ? ['rare'] : []), ...(exp.dropCards < maxDrops() && !others.some((c) => c.reward === 'drop') ? ['drop'] : [])];
  const reward = exp.boni.swapKeep ? old.reward : pick(pool);
  const last = exp.played.length ? [exp.played[exp.played.length - 1].map] : [];
  const c = makeCard(reward, [...last, old.map, ...others.map((x) => x.map)]);
  if (!c) return false;
  if (exp.boni.swapKeep && old.tier === 'epic' && c.reward === 'rare') c.tier = 'epic';
  addLure(c);
  if (old.clue) c.clue = true;
  cards[i] = c;
  exp.swapStep = exp.step;
  return true;
}

// Köder (Kapsel-Bonus, plan.md 4.6): auf jeder folgenden Lichtung 1 / 2 Tiere mehr, verteilt auf Arten mit Platz auf der Karte
// (HABITAT), nie Papageien. c.lured = { Art: wie viele mehr } zeigt es auf der Karte an der Reling.
function addLure(c) {
  let n = bonus('lure') || 0;
  // Lockruf (Donnervogel, Andre 29. Dezember 2026): jede zweite bzw. jede Lichtung ein Tier mehr
  const ev = exp.boni && exp.boni.callEvery;
  let call = ev && (exp.step + 1) % ev === 0 ? 1 : 0;
  n += call;
  if (!n || !c.counts) return;
  const H = HABITAT[c.map] || {};
  c.counts = { ...c.counts };
  c.lured = {};
  while (n > 0) {
    const room = Object.keys(c.counts).filter((sp) => sp !== 'parrot' && c.counts[sp] < (H[sp] || 0));
    // Lockruf: sind die Arten der Karte schon vollzählig, kommt ein Tier einer dritten Art des Gebiets (die zu allen passt)
    if (!room.length && call) {
      const has = Object.keys(c.counts);
      room.push(...Object.keys(H).filter((sp) => !has.includes(sp) && sp !== 'parrot' && !(sp === 'skink' && c.weather !== 'changeable')
        && amounts(sp, H[sp]).includes(1) && has.every((o) => pairOk(sp, o))));
      call = 0;
    }
    if (!room.length) break;
    const sp = pick(room);
    c.counts[sp] = (c.counts[sp] || 0) + 1;
    c.lured[sp] = (c.lured[sp] || 0) + 1;
    n--;
  }
}

// Endling-Karte: Inseln die Madagaskar-Lichtung mit dem Elefantenvogel, Eiszeit die Bärenhöhle (MAPS.cave). Kostet wie ein normaler Sprung, ist immer
// die letzte Lichtung: danach geht es heim, übrige Energie verfällt.
export function endlingCard() {
  if (isWinter()) return { map: 'cave', isle: 'cave', weather: 'sun', counts: {}, reward: 'endling', sp: 'bear', tier: null };   // Höhlenbärin (plan.md 6d.7)
  return { map: 'madagascar', isle: 'madagascar', weather: 'sun', counts: {}, reward: 'endling', sp: 'elephantbird', tier: null };
}

// Kosten des nächsten Sprungs (zur Lichtung exp.step + 1)
export const nextCost = () => jumpCost(exp.step + 1);
// Flusspfad (Flusspferd, plan.md 3b.5): jeder Sprung zu einer Fluss-Lichtung kostet 1 / 2 / 3 weniger
export const RIVER = 'river';
export const riverCost = () => Math.max(0, nextCost() - (exp.boni.riverJump || 0));
// Trampelpfad (Mammut, plan.md 6d.7b): jeder Sprung zu einer Eiszeit-Lichtung kostet 1 / 2 / 3 weniger
export const iceCost = () => Math.max(0, nextCost() - (exp.boni.iceJump || 0));
// Donnerlauf (Donnervogel, plan.md 6f): jeder Sprung zu einer Australien-Lichtung kostet 1 / 2 / 3 weniger
export const ausCost = () => Math.max(0, nextCost() - (exp.boni.ausJump || 0));
export const costOf = (card) => (card && card.map === RIVER ? riverCost() : card && biomeOf(card.map) === 'iceage' ? iceCost() : card && biomeOf(card.map) === 'australia' ? ausCost() : nextCost());
// der billigste mögliche nächste Sprung (mit Flusspfad kommt dann sicher eine Fluss-Karte, rollCards; in der Eiszeit ist jede
// Karte eine Eiszeit-Karte)
export const minCost = () => (isWinter() ? iceCost() : isAustralia() ? ausCost() : exp.boni.riverJump ? riverCost() : nextCost());
// Durchlauf vorbei (Heimfliegen, Tank leer, Abbruch): ohne Endling bleiben mit der Duftmarke (Lemur) Hinweise für den
// nächsten Durchlauf, ohne Lemur keine (Andre, 9. Dezember 2026). Mit Endling fängt die Spur neu an.
export function endRun() {
  if (exp.ended || (!exp.card && !exp.played.length)) return;   // schon gezählt, oder gar kein Durchlauf
  const caught = exp.played.some((c) => c.reward === 'endling');
  const b = exp.boni, n = caught || !exp.clues ? 0 : Math.min(CLUE_MAX, Math.min(exp.clues, b.warmKeep || 0) + (b.warmKeep ? b.warmPlus || 0 : 0));
  setWarmClues(n);
  exp.ended = true;
}
export const gain = (n) => { exp.energy += n; };

// Seltene und epische Tiere werden mit jeder Lichtung häufiger. Am Anfang deutlich weniger (Andre, 7. Dezember 2026: im ersten
// Durchlauf 1 episches und 6–7 seltene, zu viele): RAMP gilt für die Lichtungen 1–5 (Anteil von base, also von 15 % / 3 %),
// danach wie bisher DEPTH_ODDS je Lichtung. Epische erst ab der 3. Lichtung.
const RAMP = { rare: [0.25, 0.45, 0.65, 0.85, 1], epic: [0, 0, 0.35, 0.7, 1] };
export const variantOdds = (base) => {
  const i = Math.min(exp.step, 4), k = 1 + DEPTH_ODDS * Math.max(0, exp.step - 4), luck = exp.boni.luck;   // Papagei: mehr Seltenes (zu 4/5 selten, 1/5 episch)
  return { rare: base.rare * RAMP.rare[i] * k + luck * 0.8, epic: base.epic * RAMP.epic[i] * k + luck * 0.2 };
};

// Letzter Atem (Eigenschaft eines Reptilienforschers, plan.md 3b.12b): einmal je Durchlauf springt die Arche, auch wenn bis
// zu BREATH Energie fehlen (erst, wenn kein Bernstein mehr im Rucksack ist); danach ist der Tank leer
export const breathReady = () => !!exp.boni.breath && !exp.breathUsed;
export const breathFor = (card) => exp.energy < costOf(card) && breathReady() && exp.amber <= 0 && costOf(card) - exp.energy <= BREATH;
export const canJump = (card) => exp.energy >= costOf(card) || breathFor(card);
// Zweite Chance (Eigenschaft eines Vogelkundlers): einmal je Durchlauf liegt die nicht gewählte Karte der letzten Wahl noch einmal da
export const secondReady = () => !!exp.boni.second && !exp.secondUsed && !!exp.left;
const RANK = { endling: -1, animals: 0, drop: 1, rare: 2 };
export function leaveCards(cards, chosen) {
  const rest = cards.filter((c) => c !== chosen && c.reward !== 'endling');
  rest.sort((a, b) => (RANK[b.reward] + (b.tier === 'epic' ? 1 : 0)) - (RANK[a.reward] + (a.tier === 'epic' ? 1 : 0)));
  exp.left = rest[0] ? { ...rest[0], clue: false, isle: null } : null;
}
export function useSecond(cards) {
  if (!secondReady()) return false;
  exp.secondCard = { ...exp.left, second: true };
  exp.secondUsed = true; exp.secondStep = exp.step;
  cards.push(exp.secondCard);
  return true;
}
export function startClearing(card) {
  if (breathFor(card)) { exp.breathUsed = true; exp.energy = 0; exp.card = card; if (card.reward === 'drop') exp.dropCards++; return; }
  exp.energy -= costOf(card);
  exp.card = card;
  if (card.reward === 'drop') exp.dropCards++;
}

// Lichtung geschafft: Tiere merken, weiter zur nächsten
// fish: Fänge der Lichtung (src/fishing.js; gespeichert sind sie schon beim Fang)
export function finishClearing(animals, fish = []) {
  exp.saved.push(...animals);
  exp.fish.push(...fish);
  addAnimals(animals);                   // gleich speichern: auch wenn der Durchlauf abbricht, sind sie gerettet
  gainXp(exp.step + 1);                  // Forscher auf der Arche sammeln Erfahrung (plan.md 3b.12, Laufbahn 3b.12b)
  exp.played.push(exp.card);
  exp.step++;
  refreshBoni();                         // Gezwitscher (Sittich): vor jeder Lichtung neu würfeln
  if (exp.step > exp.record) {
    exp.record = exp.step;
    exp.newRecord = true;
    setItem(RECORD_KEY, String(exp.step));
  }
}

// Unterwegs am Kartentisch umgesteckt (Andre, 7. Dezember 2026): die Boni gelten ab der nächsten Lichtung. Tank (Schildkröte)
// und Würfel (Ralle) wirken nur beim Aufbruch, die bleiben bis zur nächsten Expedition, wie sie waren (sonst: rein, kassieren,
// raus, wieder rein). Die Karten an der Reling sind schon gewürfelt (exp.offer); mehr Karten oder Glück zählen ab der nächsten Wahl.
export function refreshBoni() {
  const { tank, dice } = exp.boni;
  exp.boni = { ...crewBoni(exp.step), tank, dice };
}

// Vorbei, wenn der Tank den nächsten Sprung nicht mehr schafft, auch nicht mit dem Bernstein im Rucksack
export const runOver = () => exp.energy + exp.amber + (breathReady() ? BREATH : 0) < minCost();
// Bernstein aus dem Rucksack in den Zeitkern: 1 Bernstein = 1 Energie
export function throwAmber() { if (exp.amber <= 0) return false; exp.amber--; exp.energy++; return true; }
