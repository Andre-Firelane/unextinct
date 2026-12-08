// Karten: welche Insel, wo die Plattform steht, welche Tiere wo leben.
// ZUM TESTEN (Andre, 3. Dezember 2026): jede Art auf jeder Karte, auf der sie wohnen kann (Tabelle „Wer lebt wo“ in plan.md).
// Später würfelt ein Durchlauf Arten und Anzahl aus (wie die Expeditionen im Zoo-Spiel); die Karten sind nur Träger. Die Inseln selbst entstehen beim Bau der Grafiken
// (tools/build-art.cjs: Übungsinsel aus stil-tests/scene.cjs, große Insel aus maps/mauritius.cjs).
// Auswahl über die Adresse: ?map=tutorial (kleine Übungsinsel), sonst die große Insel.

export const MAPS = {
  // kleine Übungsinsel (später das Tutorial)
  tutorial: {
    lift: { x: 56, y: 166 },
    intro: 'intro',
    animals: [
      { sp: 'dodo', x: -120, y: 250, mirror: true },
      { sp: 'dodo', x: 130, y: 280 },
      { sp: 'tortoise', x: -40, y: 335, mirror: true },
    ],
  },
  // große Insel in Zoo-Größe: Plattform und Tierplätze kommen aus der erzeugten Karte
  mauritius: {
    intro: 'introBig',
    monkeys: true,                     // Makaken in den Palmen bei den Schildkröten (Störenfriede, klauen Futter)
    bats: 2,                           // Flughund-Paare in Palmen (je Paar ist einer zu fangen)
    animals: (spots) => [
      ...spots.dodo.slice(0, 3).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),
      ...spots.tortoise.slice(0, 2).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
      ...(spots.lemur || []).slice(0, 1).map((p) => ({ sp: 'lemur', x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats })),
      ...(spots.rail || []).slice(0, 2).map((p, i) => ({ sp: 'rail', x: p.x, y: p.y, patch: p.patch, mirror: i === 1 })),
      ...(spots.hippo || []).slice(0, 1).map((p) => ({ sp: 'hippo', x: p.x, y: p.y, meadow: p.meadow })),
    ],
  },
};

// Vulkan (Réunion): zwei Riesenschildkröten (eine auf der Terrasse); der Riesenskink kommt als Nächstes
// Wetter „wechselhaft“: meist Sonne, ab und zu ziehen Wolken auf (beginnt bewölkt). Skinke sonnen sich nur bei Sonne.
MAPS.volcano = {
  intro: 'introVolcano',
  bats: 1,                           // ein Flughund-Paar in den wenigen Küstenpalmen
  parrots: 1,                        // Papageienschwarm in großen abgestorbenen Bäumen auf der Asche (Plätze aus der Karte)
  weather: 'changeable',
  animals: (spots) => [
    ...spots.tortoise.slice(0, 2).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
    ...spots.skink.slice(0, 3).map((p, i) => ({ sp: 'skink', x: p.x, y: p.y, rock: { x: p.rx, y: p.ry }, mirror: i % 2 === 1 })),
  ],
};

// Hochgras & Kalkplateau (Rodrigues): weite Savanne mit vielen Flecken hohen Grases, Kalkplateaus, Höhlen.
// Zwei Schildkröten, zwei Dodos, zwei Rotrallen (Spezialist im hohen Gras, je in einem großen Fleck) und ein Flughund-Paar\n// in den Küstenpalmen (Generalist: überall, wo Palmen stehen; der Krach der Ralle lässt es umziehen).
MAPS.grassland = {
  intro: 'introGrassland',
  bats: 1,
  animals: (spots) => [
    ...spots.dodo.slice(0, 2).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),
    ...spots.tortoise.slice(0, 2).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
    ...spots.rail.slice(0, 2).map((p, i) => ({ sp: 'rail', x: p.x, y: p.y, patch: p.patch, mirror: i === 1 })),
    ...(spots.lemur || []).slice(0, 1).map((p) => ({ sp: 'lemur', x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats })),
    ...(spots.skink || []).slice(0, 3).map((p, i) => ({ sp: 'skink', x: p.x, y: p.y, rock: { x: p.rx, y: p.ry }, mirror: i % 2 === 1 })),
  ],
};

// Ebenholzwald (Mauritius): dichter Wald mit Lichtungen. Zwei Dodos, zwei Schildkröten (eine auf dem Hügel), Flughunde in
// den Küstenpalmen. Zwei Riesenlemuren, je in einem großen Baum mit zwei niedrigen Plätzen und Laub rundherum.
MAPS.forest = {
  intro: 'introForest',
  monkeys: true,                     // Makaken in Palmen bei den Schildkröten (falls welche nah genug stehen)
  bats: 1,
  parrots: 1,                        // Papageienschwarm (3 Vögel, 2 zu fangen) in einem Ebenholzbaum, dazu 2 Ausweichbäume
  animals: (spots) => [
    ...spots.dodo.slice(0, 2).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),
    ...spots.tortoise.slice(0, 2).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
    ...spots.lemur.slice(0, 2).map((p, i) => ({ sp: 'lemur', x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats, mirror: i === 1 })),
  ],
};

// Fluss & Mangrove (Mauritius): ein Fluss teilt die Insel, zwei Furten, Schilf am Ufer, Mangroven an der Mündung.
// Zwei Dodos, ein Zwergflusspferd im Becken (grast in seiner Schilfweide), zwei Rotrallen im Schilf, ein Lemur im
// Waldstück am Ufer, Papageien im Ebenholz-Saum, Flughunde in den Küstenpalmen, Makaken (Palme bei den Dodos).
MAPS.river = {
  intro: 'introRiver',
  monkeys: true,
  bats: 1,
  parrots: 1,
  animals: (spots) => [
    ...spots.dodo.slice(0, 2).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),
    ...(spots.hippo || []).slice(0, 1).map((p) => ({ sp: 'hippo', x: p.x, y: p.y, meadow: p.meadow })),
    ...(spots.rail || []).slice(0, 2).map((p, i) => ({ sp: 'rail', x: p.x, y: p.y, patch: p.patch, mirror: i === 1 })),
    ...(spots.lemur || []).slice(0, 1).map((p) => ({ sp: 'lemur', x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats })),
  ],
};

// Endling-Lichtung Madagaskar (plan.md 4.8): von Hand angeordnet, nur der Elefantenvogel (src/endling.js), keine Nebentiere.
// Zum Testen ?map=madagascar; im Durchlauf kommt sie später über die Endling-Karte an der Reling.
MAPS.madagascar = {
  intro: 'introMadagascar',
  endling: 'elephantbird',
  animals: () => [],
};

// ---------- Durchlauf (plan.md 4) ----------
// Welche Arten auf welcher Karte leben können und wie viele höchstens (so viele Plätze hat die Karte; Flughunde je Paar,
// Papageien: ein Schwarm, davon 2 zu fangen). Der Durchlauf würfelt daraus je Lichtung 2 Arten mit zusammen 4–6 Tieren.
export const HABITAT = {
  mauritius: { dodo: 3, tortoise: 3, rail: 3, lemur: 1, hippo: 1, flyingfox: 2 },
  forest: { dodo: 3, tortoise: 3, lemur: 3, flyingfox: 1, parrot: 2 },
  volcano: { tortoise: 3, skink: 3, flyingfox: 1, parrot: 2 },
  grassland: { dodo: 3, tortoise: 3, rail: 3, skink: 3, lemur: 1, flyingfox: 1 },
  river: { dodo: 3, rail: 3, hippo: 1, lemur: 1, parrot: 2, flyingfox: 1 },
};

// Tiere aus den Plätzen der Karte, je Art so viele wie in counts (Flughunde und Papageien kommen über bats/parrots)
const PLACE = {
  dodo: (p, i) => ({ x: p.x, y: p.y, mirror: i % 2 === 0 }),
  tortoise: (p, i) => ({ x: p.x, y: p.y, mirror: i === 0 }),
  skink: (p, i) => ({ x: p.x, y: p.y, rock: { x: p.rx, y: p.ry }, mirror: i % 2 === 1 }),
  rail: (p, i) => ({ x: p.x, y: p.y, patch: p.patch, mirror: i === 1 }),
  lemur: (p, i) => ({ x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats, mirror: i === 1 }),
  hippo: (p) => ({ x: p.x, y: p.y, meadow: p.meadow }),
};
// mix: im Durchlauf zufällig aus dem Vorrat der Karte wählen (sonst die ersten, wie auf den Testkarten).
// Die erste Art bekommt einen zufälligen Platz und die nächsten dazu (Dodos bleiben ein Grüppchen); jede weitere Art
// wohnt bevorzugt in der Nähe der schon gewählten Tiere, damit sich die Arten begegnen (Wechselwirkungen).
const NEAR = 420;
export function placeAnimals(spots, counts, mix = false) {
  const out = [];
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const [sp, n] of Object.entries(counts)) {
    if (!PLACE[sp]) continue;
    let list = (spots[sp] || []).slice();
    if (mix && list.length > n) {
      if (!out.length) {
        const start = list[Math.floor(Math.random() * list.length)];
        list.sort((a, b) => d(a, start) - d(b, start));
      } else {
        const near = (p) => Math.min(...out.map((q) => d(p, q)));
        const score = new Map(list.map((p) => [p, (near(p) < NEAR ? 0 : 1000) + Math.random() * 300 + near(p) * 0.3]));
        const first = list.reduce((b, p) => (score.get(p) < score.get(b) ? p : b), list[0]);
        list.sort((a, b) => d(a, first) - d(b, first));
      }
    }
    list.slice(0, n).forEach((p, i) => out.push({ sp, ...PLACE[sp](p, i) }));
  }
  return out;
}

// Einstellungen einer Lichtung im Durchlauf: Karte wie in MAPS, aber Tiere, Flughunde, Papageien und Wetter aus der Karte der Wahl
export function clearingConfig(card) {
  const base = MAPS[card.map];
  return {
    ...base,
    counts: card.counts,
    bats: card.counts.flyingfox || 0,
    parrots: card.counts.parrot ? 1 : 0,
    weather: card.weather,
    animals: (spots) => placeAnimals(spots, card.counts, true),
  };
}

// ?map=… spielt eine einzelne Lichtung mit allen Arten der Karte (zum Testen, wie bisher); ohne startet ein Durchlauf
// ?map=grassland-2 spielt eine bestimmte Insel des Typs (jeder Typ hat mehrere: grassland, grassland-2, …)
const q = new URLSearchParams(location.search).get('map') || '';
const qType = q.replace(/-\d+$/, '');
export const TEST_MAP = MAPS[qType] ? qType : null;
export const TEST_ISLE = TEST_MAP ? q : null;

// Insel für eine Lichtung: eine des Kartentyps, die genug Plätze für die Tiere der Karte hat; Inseln, die im Durchlauf
// schon dran waren, kommen erst wieder, wenn keine andere passt
export function pickIsle(maps, card, used = []) {
  const fits = (id) => Object.entries(card.counts).every(([sp, n]) => !PLACE[sp] || ((maps[id].spots || {})[sp] || []).length >= n);
  const all = Object.keys(maps).filter((id) => (maps[id].type || id) === card.map);
  const ok = all.filter(fits), fresh = ok.filter((id) => !used.includes(id));
  const list = fresh.length ? fresh : ok.length ? ok : all;
  return list[Math.floor(Math.random() * list.length)];
}
