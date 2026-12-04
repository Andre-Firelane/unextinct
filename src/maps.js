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

const q = new URLSearchParams(location.search).get('map');
export const MAP_ID = MAPS[q] ? q : 'mauritius';
