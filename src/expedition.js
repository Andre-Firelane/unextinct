// Durchlauf (Expedition, plan.md 4): 4 Lichtungen hintereinander. Vor jeder wählt man aus 2 Karten (türkise Tafel,
// src/ui/routePanel.js). Jede Karte zeigt Kartentyp, Wetter, beide Arten mit Anzahl und eine Belohnung:
//   animals – Wunsch-Art: von einer Art garantiert die volle Zahl (z. B. 3 Riesenlemuren)
//   rare    – ein garantiert seltenes oder episches Tier einer Art (welche Variante, sieht man erst auf der Lichtung)
//   drop    – Versorgungskapsel (1 aus 3 Boni), höchstens MAX_DROPS je Durchlauf
// Jede Lichtung hat 2 Arten mit zusammen 4–6 Tieren (Andre, 4. Dezember 2026). Noch ohne Endling, Luftschiff und Laderaum.
// Neu würfeln teilt sich die Würfel mit der Kapsel (run.rerolls aus src/supply.js). Der Durchlauf lebt, solange die Seite offen ist.
import { HABITAT } from './maps.js';
import { WEATHERS } from './weather.js';
import { run, REROLLS } from './supply.js';

export const CLEARINGS = 4;
export const MAX_DROPS = 2;
const EPIC_CHANCE = 0.2;                 // Karte „seltenes Tier“: so oft ist es sogar ein episches
const TOTAL = [4, 6];                    // Tiere je Lichtung

export const exp = {
  step: 0,                               // Lichtung 0 … CLEARINGS-1
  played: [],                            // gespielte Karten (Kartentypen nicht zu oft hintereinander)
  saved: [],                             // gerettete Tiere { sp, variant, tier }
  dropCards: 0,                          // gewählte Kapsel-Karten
  card: null,                            // gewählte Karte der laufenden Lichtung
  isles: [],                             // schon gespielte Inseln (grassland-2 …), damit sie nicht gleich wiederkommen
};

export function resetRun() {
  Object.assign(exp, { step: 0, played: [], saved: [], dropCards: 0, card: null, isles: [] });
  Object.assign(run, { boni: {}, rerolls: REROLLS, drops: 0 });
}

// ?maps=grassland,river: nur diese Kartentypen anbieten (zum Testen)
const ONLY = (new URLSearchParams(location.search).get('maps') || '').split(',').filter((m) => HABITAT[m]);
const MAP_IDS = ONLY.length ? ONLY : Object.keys(HABITAT);

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// mögliche Anzahlen einer Art (Papageien: ein Schwarm, 2 zu fangen)
const amounts = (sp, cap) => (sp === 'parrot' ? [2] : Array.from({ length: cap }, (_, i) => i + 1));

// 2 Arten mit zusammen 4–6 Tieren. fix = { sp, n }: diese Art mit genau n Tieren
function rollCounts(map, fix) {
  const H = HABITAT[map], sps = Object.keys(H);
  const pairs = [];
  for (const a of sps) for (const b of sps) {
    if (a >= b) continue;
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

function makeCard(reward, avoidMaps) {
  for (let tries = 0; tries < 40; tries++) {
    const fresh = MAP_IDS.filter((m) => !avoidMaps.includes(m));
    const map = pick(fresh.length && Math.random() < 0.85 ? fresh : MAP_IDS);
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
      tier = Math.random() < EPIC_CHANCE ? 'epic' : 'rare';
    } else counts = rollCounts(map);
    if (!counts) continue;
    // Sonne und wechselhaft sind dasselbe Wetter, nur die Skinke brauchen die Wolken (sie kommen heraus, wenn die Sonne
    // durchbricht; bei Dauersonne wären sie immer draußen). Mit Skinken also wechselhaft, ohne sie einfach Sonne.
    const fair = counts.skink ? 'changeable' : 'sun';
    const weather = [...new Set((WEATHERS[map] || ['sun']).map((w) => (w === 'sun' || w === 'changeable' ? fair : w)))];
    return { map, weather: pick(weather), counts, reward, sp, tier };
  }
  return null;
}

// 2 Karten mit verschiedener Belohnung, möglichst auf verschiedenen Kartentypen (und nicht der eben gespielte)
export function rollCards() {
  const rewards = shuffle(['animals', 'rare', ...(exp.dropCards < MAX_DROPS ? ['drop'] : [])]).slice(0, 2);
  const last = exp.played.length ? [exp.played[exp.played.length - 1].map] : [];
  const cards = [];
  for (const r of rewards) {
    const c = makeCard(r, [...last, ...cards.map((x) => x.map)]);
    if (c) cards.push(c);
  }
  return cards;
}

export function startClearing(card) {
  exp.card = card;
  if (card.reward === 'drop') exp.dropCards++;
}

// Lichtung geschafft: Tiere merken, weiter zur nächsten
export function finishClearing(animals) {
  exp.saved.push(...animals);
  exp.played.push(exp.card);
  exp.step++;
}

export const runOver = () => exp.step >= CLEARINGS;
