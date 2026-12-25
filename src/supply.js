// Supply Drops und Boni (plan.md 4.6). Prof. Noah wirft eine Versorgungskapsel ab, darin wählt man 1 aus 3 Boni.
// Boni halten bis zum Ende des Durchlaufs. Bekommt man einen, den man schon hat, wird er zu Stufe II.
// Ab der zweiten Kapsel ist eine Karte immer die Stufe II eines Bonus, den man schon hat.
// Neu würfeln: kostenlos, aber höchstens REROLLS-mal im ganzen Durchlauf (gemeinsam mit der Wahl an der Reling, später).
//
// ZUM TESTEN: Es gibt noch keinen Durchlauf aus mehreren Lichtungen. Bis dahin gilt die Seite als ein Durchlauf:
// „Nochmal spielen“ behält Boni und Würfel (so sieht man auch die Stufe II), Neuladen fängt von vorn an.
// Jede Karte bekommt testweise eine Kapsel (nach dem ersten geretteten Tier).
import { t } from './text.js';
import { companion, buddyLevel } from './collection.js';

export const REROLLS = 2;
export const MAX_LEVEL = 2;

// Werte je Stufe [I, II]. tool: nur, wenn das Werkzeug freigeschaltet ist. weight: wie oft die Karte kommt.
// Neues Fangsystem (?lab / ?neu, plan.md 5.10b): Echo, Futter- und Leise-Sohlen-Boost fallen weg (Futter und Schleichen
// verbessern die Tier-Boni, Leise-Sohlen werden ein Begleiter), dazu Scanner-Verstärker und Tierradar
const NEU = ['lab', 'neu'].some((k) => new URLSearchParams(location.search).has(k));
const OLD_ONLY = new Set(['echo', 'food', 'soles']), NEU_ONLY = new Set(['scan', 'radar']);
const ALL = {
  swift: { icon: 'bonusSwift', lv: [1.2, 1.35] },                                     // Laufgeschwindigkeit (Faktor)
  echo: { icon: 'bonusEcho', lv: [1, 2], weight: 0.6 },                                // so viele Tiere derselben Art lockt der Ruf an
  food: { icon: 'food', boost: true, tool: 'food', lv: [{ fruit: 5, smell: 1.35 }, { fruit: 7, smell: 1.6 }] },
  soles: { icon: 'soles', boost: true, tool: 'soles', lv: [{ speed: 0.75 }, { speed: 0.9 }] },   // Tempo beim Schleichen (vorläufig, Boosts werden überarbeitet)
  robo: { icon: 'robo', boost: true, lv: [{ round: 8, charge: 18 }, { round: 11, charge: 12 }] },    // Pfeile / Aufladen
  lure: { icon: 'bonusLure', lv: [1, 2] },                                             // Köder: so viele Tiere mehr auf jeder folgenden Lichtung
  sparks: { icon: 'bonusSparks', lv: [3, 2] },                                         // Funkenfang: jedes n-te gerettete Tier +1 Zeitenergie
  scan: { icon: 'bonusScan', lv: [1.2, 1.4] },                                          // Scanner-Verstärker: Aufnahmereichweite (Faktor)
  radar: { icon: 'bonusRadar', lv: [1], max: 1 },                                      // Tierradar: Balken, wie lange ein Tier noch frisst, sich putzt, schläft
};
export const BONI = Object.fromEntries(Object.entries(ALL).filter(([id]) => !(NEU ? OLD_ONLY : NEU_ONLY).has(id)));
const maxLv = (id) => BONI[id].max || MAX_LEVEL;

// ?boni=lure2,sparks1: mit diesen Boni (Stufe dahinter, sonst I) in jeden Durchlauf starten (zum Testen)
export const TEST_BONI = Object.fromEntries((new URLSearchParams(location.search).get('boni') || '').split(',')
  .map((x) => x.match(/^([a-z]+)(\d?)$/)).filter((m) => m && BONI[m[1]]).map((m) => [m[1], Math.min(maxLv(m[1]), +m[2] || 1)]));

// Stand des Durchlaufs (lebt, solange die Seite offen ist)
export const run = { boni: { ...TEST_BONI }, rerolls: REROLLS, drops: 0, sparkN: 0 };   // sparkN: Rettungen mit Funkenfang

export const level = (id) => run.boni[id] || 0;
// Wert des Bonus auf seiner Stufe, sonst null
export const bonus = (id) => (level(id) ? BONI[id].lv[level(id) - 1] : null);

export function take(id) {
  run.boni[id] = Math.min(maxLv(id), level(id) + 1);
}

// 3 Karten: { id, lv } (lv = Stufe, die man bekommt). tools: freigeschaltete Werkzeuge.
export function rollCards(tools, n = 3) {
  // Papagei auf Stufe 3 zeigt die Tiere ohnehin immer: sein Boost wäre wertlos
  const useless = (id) => id === 'robo' && companion() !== 'dog' && buddyLevel('parrot') >= 3;
  const ok = Object.keys(BONI).filter((id) => level(id) < maxLv(id) && !useless(id) && (!BONI[id].tool || tools.includes(BONI[id].tool)));
  const owned = ok.filter((id) => level(id) > 0);
  const fresh = ok.filter((id) => level(id) === 0);
  const pick = (list) => {
    const w = list.map((id) => BONI[id].weight ?? 1), sum = w.reduce((s, x) => s + x, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < list.length; i++) if ((r -= w[i]) < 0) return list.splice(i, 1)[0];
    return list.pop();
  };
  const cards = [];
  if (run.drops > 0 && owned.length) cards.push(pick(owned));          // garantierte Stufe II ab der zweiten Kapsel
  while (cards.length < n && fresh.length) cards.push(pick(fresh));
  while (cards.length < n && owned.length) cards.push(pick(owned));
  return cards.sort(() => Math.random() - 0.5).map((id) => ({ id, lv: level(id) + 1 }));
}

// Name und Text einer Karte (Stufe lv)
export function cardText(id, lv) {
  const v = BONI[id].lv[lv - 1];
  // Begleiter-Boost gilt für den, der mitkommt: mit dem Robo-Hund heißt er Hunde-Boost (Spürnase und Aufladen)
  const k = id === 'robo' && companion() === 'dog' ? 'dog' : id;
  return { name: t(`bonus_${k}`), text: t(`bonusText_${k}`, v, lv) };
}
