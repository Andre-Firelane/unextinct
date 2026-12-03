// Karten: welche Insel, wo die Plattform steht, welche Tiere wo leben. Die Inseln selbst entstehen beim Bau der Grafiken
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
    animals: (spots) => [
      ...spots.dodo.slice(0, 3).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),
      ...spots.tortoise.slice(0, 2).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
    ],
  },
};

// Vulkan (Réunion): zwei Riesenschildkröten (eine auf der Terrasse); der Riesenskink kommt als Nächstes
// Wetter „wechselhaft“: meist Sonne, ab und zu ziehen Wolken auf (beginnt bewölkt). Skinke sonnen sich nur bei Sonne.
MAPS.volcano = {
  intro: 'introVolcano',
  tools: ['food', 'soles'],
  weather: 'changeable',
  animals: (spots) => [
    ...spots.tortoise.slice(0, 2).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
    ...spots.skink.slice(0, 3).map((p, i) => ({ sp: 'skink', x: p.x, y: p.y, rock: { x: p.rx, y: p.ry }, mirror: i % 2 === 1 })),
  ],
};

const q = new URLSearchParams(location.search).get('map');
export const MAP_ID = MAPS[q] ? q : 'mauritius';
