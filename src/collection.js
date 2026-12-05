// Sammlung und Crew (plan.md 3b.3–3b.5, Schritt 3): Jedes gerettete Tier wird im Browser gespeichert, mit ausgewürfelten
// Nebeneigenschaften. Forscher studieren Tiere ihres Fachgebiets (Forschungspunkte: normal 1, selten 2, episch 3), und deren
// Boni gelten für die nächste Expedition. Heute gibt es nur Prof. EZ (Generalist, vorerst 3 Punkte, damit auch ein episches
// Tier passt; Andre, 5. Dezember 2026). Arten-Boni zählen je Art nur einmal (der stärkste), Nebeneigenschaften zählen zusammen.
// Zahlen sind Schätzwerte (plan.md 3b.9).
//
// Testen: ?wipe vergisst die Sammlung, ?gift schenkt einmal 8 Tiere (normal, selten, episch gemischt).

const KEY = 'unextinct.collection';
const STAGE = { normal: 0, rare: 1, epic: 2 };
export const POINTS = { normal: 1, rare: 2, epic: 3 };

// Arten-Boni, Werte je Stufe [normal, selten, episch]. Säugetiere bekommen ihre später (Nacht, Furt, Laderaum).
export const SPECIES_BONUS = {
  tortoise: [3, 5, 8],                                            // Langlebiger Zeitkern: Tank größer
  skink: [2, 3, 5],                                               // Sonnenspeicher: Sonne gibt beim Ankommen Energie
  dodo: [{ n: 1, big: 0 }, { n: 1, big: 15 }, { n: 2, big: 0 }],  // Spürsinn: mehr Erdhügel (big: großer Bernstein +15 Prozentpunkte)
  rail: [{ dice: 1 }, { dice: 2 }, { cards: 3 }],                 // Späherin: mehr Würfel, episch immer 3 Karten
  parrot: [0.05, 0.08, 0.12],                                     // Seltenheitsfänger: mehr seltene Tiere
};

// Nebeneigenschaften: [schwach, stark] (stark nur bei epischen Tieren, eine von drei)
export const TRAITS = {
  amberNose: [1, 2],                                  // jeder Bernstein +n
  insectLuck: [2, 3],                                 // Bernstein mit Insekt n-mal so oft
  gentle: [2, 1],                                     // jeder n-te sanfte Fang +1
  thorough: [1, 3],                                   // Lichtung komplett +n
  radiant: [{ rare: 1, epic: 2 }, { rare: 2, epic: 4 }],   // seltene / epische Tiere geben mehr
  weatherproof: [1, 2],                               // Regen oder Nebel gibt beim Ankommen +n
};

// Forscher: heute nur Prof. EZ (alle Fachgebiete)
export const RESEARCHERS = [{ id: 'ez', points: 3, fields: null }];

const params = new URLSearchParams(location.search);
function load() {
  try {
    if (params.has('wipe')) localStorage.removeItem(KEY);
    const c = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (c && Array.isArray(c.animals)) return { crew: [], next: 1, ...c };
  } catch { /* ohne Speicher eben leer */ }
  return { animals: [], crew: [], next: 1 };
}
export const coll = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(coll)); } catch { /* egal */ } }

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Nebeneigenschaften auswürfeln: normal 50 % eine schwache, selten 2 schwache, episch 3 (eine davon stark); nie doppelt
export function rollTraits(tier) {
  const n = tier === 'epic' ? 3 : tier === 'rare' ? 2 : Math.random() < 0.5 ? 1 : 0;
  const pool = Object.keys(TRAITS), out = [];
  for (let i = 0; i < n; i++) {
    const id = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    out.push({ id, strong: tier === 'epic' && i === 0 });
  }
  return out;
}

// gerettete Tiere aufnehmen: [{ sp, variant, tier }] (tier null = normal)
export function addAnimals(list) {
  for (const a of list) {
    const tier = a.tier || 'normal';
    coll.animals.push({ id: coll.next++, sp: a.sp, variant: a.variant || null, tier, traits: rollTraits(tier), at: Date.now() });
  }
  save();
}

if (params.has('gift') && !coll.animals.some((a) => a.gift)) {
  const sps = ['dodo', 'tortoise', 'skink', 'rail', 'parrot', 'lemur', 'hippo', 'flyingfox'];
  for (const tier of ['normal', 'normal', 'normal', 'rare', 'rare', 'rare', 'epic', 'epic']) {
    coll.animals.push({ id: coll.next++, sp: pick(sps), variant: null, tier, traits: rollTraits(tier), at: Date.now(), gift: true });
  }
  save();
}

export const byId = (id) => coll.animals.find((a) => a.id === id);
export const crewAnimals = () => coll.crew.map(byId).filter(Boolean);
export const usedPoints = () => crewAnimals().reduce((s, a) => s + POINTS[a.tier], 0);
export const maxPoints = () => RESEARCHERS[0].points;

// Tier zu Prof. EZ oder wieder weg; false, wenn die Punkte nicht reichen
export function toggleCrew(id) {
  const i = coll.crew.indexOf(id);
  if (i >= 0) coll.crew.splice(i, 1);
  else {
    const a = byId(id);
    if (!a || usedPoints() + POINTS[a.tier] > maxPoints()) return false;
    coll.crew.push(id);
  }
  save();
  return true;
}

// Wert eines Arten-Bonus auf der Stufe des Tiers (null: Art hat noch keinen)
export const speciesValue = (a) => (SPECIES_BONUS[a.sp] ? SPECIES_BONUS[a.sp][STAGE[a.tier]] : null);
export const traitValue = (tr) => TRAITS[tr.id][tr.strong ? 1 : 0];

// Alle Boni der Crew für eine Expedition
export function crewBoni() {
  const b = { tank: 0, sun: 0, mounds: 0, bigAmber: 0, dice: 0, cards: 2, luck: 0,
    amberPlus: 0, insectMul: 1, gentleK: 0, completePlus: 0, rarePlus: 0, epicPlus: 0, weatherPlus: 0 };
  const best = {};
  for (const a of crewAnimals()) {
    if (SPECIES_BONUS[a.sp] && (best[a.sp] === undefined || STAGE[a.tier] > best[a.sp])) best[a.sp] = STAGE[a.tier];
    for (const tr of a.traits) {
      const v = traitValue(tr);
      if (tr.id === 'amberNose') b.amberPlus += v;
      else if (tr.id === 'insectLuck') b.insectMul += v - 1;
      else if (tr.id === 'gentle') b.gentleK += tr.strong ? 2 : 1;
      else if (tr.id === 'thorough') b.completePlus += v;
      else if (tr.id === 'radiant') { b.rarePlus += v.rare; b.epicPlus += v.epic; }
      else if (tr.id === 'weatherproof') b.weatherPlus += v;
    }
  }
  for (const [sp, st] of Object.entries(best)) {
    const v = SPECIES_BONUS[sp][st];
    if (sp === 'tortoise') b.tank += v;
    else if (sp === 'skink') b.sun += v;
    else if (sp === 'dodo') { b.mounds += v.n; b.bigAmber += v.big; }
    else if (sp === 'rail') { b.dice += v.dice || 0; if (v.cards) b.cards = v.cards; }
    else if (sp === 'parrot') b.luck += v;
  }
  // Sanftmut: eine schwache = jeder zweite sanfte Fang +1, stark oder zwei schwache = jeder
  b.gentleEvery = b.gentleK >= 2 ? 1 : b.gentleK === 1 ? 2 : 0;
  return b;
}
