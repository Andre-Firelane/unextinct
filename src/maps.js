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
// Labor (?lab, src/lab.js): Dodos, Schildkröten und Rallen zufällig aus dem Vorrat statt der ersten Plätze (die liegen paarweise dicht)
const LAB_Q = new URLSearchParams(location.search).has('lab');
const labPick = (spots) => (sp, n) => randomPick(spots[sp] || [], n);
MAPS.grassland = {
  intro: 'introGrassland',
  bats: 1,
  animals: (spots) => { const pick = LAB_Q ? labPick(spots) : (sp, k) => (spots[sp] || []).slice(0, k), n = (k) => (LAB_Q ? 1 : k); return [   // Labor: je Art ein Tier (Andre)
    ...pick('dodo', n(2)).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),
    ...pick('tortoise', n(2)).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
    ...pick('rail', n(2)).map((p, i) => ({ sp: 'rail', x: p.x, y: p.y, patch: p.patch, mirror: i === 1 })),
    ...(spots.lemur || []).slice(0, 1).map((p) => ({ sp: 'lemur', x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats })),
    ...pick('skink', n(3)).map((p, i) => ({ sp: 'skink', x: p.x, y: p.y, rock: { x: p.rx, y: p.ry }, mirror: i % 2 === 1 })),
  ]; },
};

// Ebenholzwald (Mauritius): dichter Wald mit Lichtungen. Zwei Dodos, zwei Schildkröten (eine auf dem Hügel), Flughunde in
// den Küstenpalmen. Zwei Riesenlemuren, je in einem großen Baum mit zwei niedrigen Plätzen und Laub rundherum.
MAPS.forest = {
  intro: 'introForest',
  monkeys: true,                     // Makaken in Palmen bei den Schildkröten (falls welche nah genug stehen)
  bats: 1,
  parrots: 1,                        // Papageienschwarm (3 Vögel, 2 zu fangen) in einem Ebenholzbaum, dazu 2 Ausweichbäume
  animals: (spots) => [
    ...spots.dodo.slice(0, LAB_Q ? 1 : 2).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),   // Labor: je Art ein Tier
    ...spots.tortoise.slice(0, LAB_Q ? 1 : 2).map((p, i) => ({ sp: 'tortoise', x: p.x, y: p.y, mirror: i === 0 })),
    ...spots.lemur.slice(0, LAB_Q ? 1 : 2).map((p, i) => ({ sp: 'lemur', x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats, mirror: i === 1 })),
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
  animals: (spots) => [   // Labor: je Art ein Tier
    ...spots.dodo.slice(0, LAB_Q ? 1 : 2).map((p, i) => ({ sp: 'dodo', x: p.x, y: p.y, mirror: i % 2 === 0 })),
    ...(spots.hippo || []).slice(0, 1).map((p) => ({ sp: 'hippo', x: p.x, y: p.y, meadow: p.meadow })),
    ...(spots.rail || []).slice(0, LAB_Q ? 1 : 2).map((p, i) => ({ sp: 'rail', x: p.x, y: p.y, patch: p.patch, mirror: i === 1 })),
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

// Endling-Höhle der Höhlenbärin (plan.md 6d.7, maps/cave.cjs): Bergflanke im Schneesturm, drei Räume (Eingang, Gänge,
// Schlafkammer), dunkel bis auf Ivys Lichtkreis. Zum Testen ?map=cave; Bärin und Phasen folgen (Bauschritte 3–5).
MAPS.cave = {
  intro: 'introCave',
  endling: 'bear',
  food: 'fish',    // Trockenfisch: lockt die Katze im Katzengang, das Junge frisst ihn auch (Phase 3)
  tools: ['food', 'soles'],
  animals: () => [],
};

// Eiszeit, Mammutsteppe (plan.md 6d.4, 6d.8): erste Karte ohne Meer (Randgürtel und Nebel). Eine Mammutherde und zwei
// Wollnashörner (src/rhino.js), zum Testen ?map=steppe; Plätze für Felsspalten und Dösfelsen liegen schon in der Karte.
// Australien, erste Karte: Outback (plan.md 6f.2/6f.3). Noch Testkarte (?map=outback): Wasserloch, trockenes Bachbett,
// Schattenplätze (spots.shade) fürs Riesenkänguru; Graben, Känguru und Dingos folgen.
MAPS.outback = {
  intro: 'introOutback',
  food: 'berry',
  tools: ['food', 'soles', 'shovel'],      // Handschaufel: Sickerloch nahe am Wasser graben (src/seeps.js)
  dingos: 2,                               // Störenfriede: ein kleines Rudel (src/dingo.js)
  // Riesenkängurus warten im Schatten großer Eukalypten (spots.shade, src/kangaroo.js)
  // Landkrokodil lauert im Wasserloch (spots.water, src/quinkana.js); Fische aus dem Wasserloch sind sein Köder
  // ZUM TESTEN immer nur 2 Arten gleichzeitig (Andre, 19. Dezember 2026): gerade Känguru (neues Fangsystem) + Paradiessittich (vorher Paradiessittich + Donnervogel, Paradiessittich + Ameisenigel, Ameisenigel + Hornschildkröte, Känguru +
  // Beutelwolf, davor Känguru + Krokodil, Hornschildkröte + Krokodil)
  animals: (spots) => [
    ...(spots.shade || []).slice(0, 2).map((p, i) => ({ sp: 'kangaroo', x: p.x, y: p.y, mirror: i % 2 === 1 })),
    // Ameisenigel kühlen sich im Wasserloch (Platz sucht src/echidna.js), schlecken an aufgemachten Termitenhügeln
    // ...(spots.water ? [0, 1].map(() => ({ sp: 'echidna', x: spots.water.x, y: spots.water.y })) : []),
    // Paradiessittiche: ein Schwarm aus 4 auf einem Termitenhügel (Nest sucht src/parakeet.js); folgt einer Körnerspur
    ...(spots.water ? [0, 1, 2, 3].map(() => ({ sp: 'parakeet', x: spots.water.x, y: spots.water.y })) : []),
    // ...(spots.water ? [{ sp: 'quinkana', x: spots.water.x, y: spots.water.y }] : []),
    // Beutelwolf ruht in einem Versteck zwischen Felsen im Busch (Platz sucht src/thylacine.js), folgt Ivy in Abstand
    // zum Testen zu zweit (Andre, 21. Dezember 2026): der zweite ist vorsichtiger, beide folgen
    // ...(spots.water ? [0, 1].map(() => ({ sp: 'thylacine', x: spots.water.x, y: spots.water.y })) : []),
    // Riesenwaran lauert an Land (Lauerplatz sucht src/megalania.js); jagt die Dingos, wenn Ivy sie mit Futter heranlockt
    // ...(spots.water ? [{ sp: 'megalania', x: spots.water.x, y: spots.water.y }] : []),
    // Hornschildkröten pendeln zwischen Ufer und Busch (Weg sucht src/meiolania.js)
    // Partner des Ameisenigels: Körner auf einem Hügel an ihrem Weg, sie wühlt ihn auf
    // ...(spots.water ? [{ sp: 'meiolania', x: spots.water.x, y: spots.water.y }] : [])
    // Ameisenigel dazu: hört den Warnpfiff der Sittiche (gräbt sich ein)
    // ...(spots.water ? [0, 1].map(() => ({ sp: 'echidna', x: spots.water.x, y: spots.water.y })) : []),
    // Donnervögel staksen am Ufer (Uferstellen sucht src/thunderbird.js), kommen zum Ruf einer Beute (Sittich-Ruf)
    // ...(spots.water ? [0, 1].map(() => ({ sp: 'thunderbird', x: spots.water.x, y: spots.water.y })) : []),
  ],
};

// Australien, Billabong (plan.md 6f.3): langer, gebogener Altarm (U-Form), viel Ufer. Noch Testkarte (?map=billabong).
// spots.waters = 3 Stellen im Wasser (Arm, Scheitel, Arm): das Krokodil bewacht nur einen Abschnitt (den ersten Arm).
// Störenfriede: Kakadus (src/cockatoo.js, 3 Schwärme in Uferbäumen). ZUM TESTEN: Landkrokodil + Donnervogel + Ameisenigel.
MAPS.billabong = {
  intro: 'introBillabong',
  cockatoos: 3,
  food: 'berry',
  tools: ['food', 'soles', 'shovel'],
  animals: (spots) => {
    const w = spots.waters || (spots.water ? [spots.water, spots.water, spots.water] : []);
    return w.length ? [
      { sp: 'quinkana', x: w[0].x, y: w[0].y },
      ...[0, 1].map(() => ({ sp: 'thunderbird', x: w[1].x, y: w[1].y })),
      ...[0, 1].map(() => ({ sp: 'echidna', x: w[1].x, y: w[1].y })),   // ihr Ruf lockt den Donnervogel
    ] : [];
  },
};

// Australien, Eukalyptus-Savanne (plan.md 6f.3, Look B Ocker): mehrere kleine Pfützen statt eines Wasserlochs
// (spots.waters, die größte zuerst; spots.water = die größte), viele Bäume und Gras. Noch Testkarte (?map=savanna).
// ZUM TESTEN: Riesenkängurus im Schatten + Paradiessittiche, dazu Dingos.
MAPS.savanna = {
  intro: 'introSavanna',
  food: 'berry',
  tools: ['food', 'soles', 'shovel'],
  dingos: 2,
  animals: (spots) => [
    ...(spots.shade || []).slice(0, 2).map((p, i) => ({ sp: 'kangaroo', x: p.x, y: p.y, mirror: i % 2 === 1 })),
    ...(spots.water ? [0, 1, 2, 3].map(() => ({ sp: 'parakeet', x: spots.water.x, y: spots.water.y })) : []),
  ],
};

// Australien, Felsschlucht (plan.md 6f.3, Look D): Schlucht zwischen zwei Felsrücken, Kette aus Felsbecken (spots.waters,
// das größte am Eingang), Quelle am Ende (spots.spring), enge Durchgänge. Noch Testkarte (?map=gorge).
// ZUM TESTEN: Hornschildkröte (Blickrichtung) + Riesenwaran, dazu Dingos (mit dem Waran immer Dingos).
MAPS.gorge = {
  intro: 'introGorge',
  food: 'berry',
  tools: ['food', 'soles', 'shovel'],
  dingos: 2,
  animals: (spots) => (spots.water ? [{ sp: 'meiolania', x: spots.water.x, y: spots.water.y }, { sp: 'megalania', x: spots.water.x, y: spots.water.y }] : []),
};

// Australien, Tasmanischer Regenwald (plan.md 6f.3, erster Entwurf): Bach mit Tümpel, keine Dürre, nichts zum Graben;
// Südbuchen, Baumfarne, Bodenfarne. Noch Testkarte (?map=rainforest). ZUM TESTEN: 2 Beutelwölfe + Hornschildkröte.
MAPS.rainforest = {
  intro: 'introRainforest',
  cockatoos: 2,                      // Störenfriede: Kakadus in den Südbuchen am Bach
  food: 'berry',
  tools: ['food', 'soles'],
  animals: (spots) => (spots.water ? [
    ...[0, 1].map(() => ({ sp: 'thylacine', x: spots.water.x, y: spots.water.y })),
    { sp: 'meiolania', x: spots.water.x, y: spots.water.y },
  ] : []),
};

MAPS.steppe = {
  intro: 'introSteppe',
  food: 'beet',                     // Futterbeutel mit Rüben (src/food.js)
  tools: ['food', 'soles'],
  herd: true,                        // Tiere als Herde (src/herd.js), im Durchlauf so viele, wie die Karte zeigt
  animals: (spots, md) => { const h = herdOf(spots, md); const o = [...h, ...rhinosOf(spots, md, 2, h[0]), ...pikasOf(spots, md, 2, h[0])]; return [...o, ...catsOf(spots, md, 1, o), ...teratornsOf(md, 1)]; },
};

// Eiszeit, Felsküste (plan.md 6d.2, Look D Basalt): Meer an einer Seite, Basaltsäulen an der Wasserkante. Riesenalke auf
// den Uferplätzen (spots.auk), zum Testen ?map=coast.
MAPS.coast = {
  intro: 'introCoast',
  food: 'beet',
  tools: ['food', 'soles'],
  animals: (spots, md) => [...(spots.auk || []).slice(0, 3).map((p, i) => ({ sp: 'auk', x: p.x, y: p.y, mirror: i % 2 === 1 })), ...teratornsOf(md, 1), ...ducksOf(md, 2)],
};

// Eiszeit, Schmelzwassertal (plan.md 6d.8, Look B2): Bach aus dem Nebel durch einen eckigen See, Furten aus Steinplatten.
// Eine Mammutherde, Riesenhirsche (src/deer.js) und Labradorenten auf dem zugefrorenen See (src/duck.js), zum Testen ?map=valley.
MAPS.valley = {
  intro: 'introValley',
  food: 'beet',
  tools: ['food', 'soles'],
  herd: true,
  animals: (spots, md) => { const h = herdOf(spots, md); const o = [...h, ...deerOf(spots, md, 2, h[0]), ...ducksOf(md, 2)]; return [...o, ...catsOf(spots, md, 1, o)]; },
};

// Eiszeit, Gletscherrand (plan.md 6d.4, Look C): Gletscherwand an einer Seite, Moräne mit Pfeifhasen-Bauen, Schmelzwassersee.
// Wollnashörner, Säbelzahnkatze und Riesenpfeifhasen (keine Herde), zum Testen ?map=glacier.
MAPS.glacier = {
  intro: 'introGlacier',
  food: 'beet',
  tools: ['food', 'soles'],
  animals: (spots, md) => { const o = [...rhinosOf(spots, md, 2, null), ...pikasOf(spots, md, 2, null)]; return [...o, ...catsOf(spots, md, 1, o), ...teratornsOf(md, 1)]; },
};

// Teratorn (src/teratorn.js): kreist hoch über der Lichtung. Mittelpunkt seiner Kreisbahn nahe der Kartenmitte, weit weg von
// der Plattform; x, y ist der Boden unter ihm (die Szene hebt ihn mit a.lift in die Luft)
const TER_LIFT = 320;
function teratornsOf(md, n) {
  if (!n) return [];
  const lift = (md && md.lift) || { x: 0, y: 0 }, N = (md && md.N) || 40, mid = { x: 0, y: N * 16 + 16 };
  const out = [];
  for (let i = 0; i < n; i++) {
    let c = null;
    for (let k = 0; k < 40 && !c; k++) {
      const an = Math.random() * Math.PI * 2, r = 80 + Math.random() * 220, p = { x: mid.x + Math.cos(an) * r, y: mid.y + Math.sin(an) * r * 0.5 };
      if (Math.hypot(p.x - lift.x, p.y - lift.y) > TER_LIFT && out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 260)) c = p;
    }
    if (!c) c = { x: mid.x + (i ? 200 : -200), y: mid.y };
    out.push({ sp: 'teratorn', x: Math.round(c.x), y: Math.round(c.y), circle: { x: Math.round(c.x), y: Math.round(c.y) }, mirror: i % 2 === 1 });
  }
  return out;
}

// Riesenpfeifhasen (src/pika.js): je einer an einem Bau (spots.pika), möglichst weit weg von der Herde (die frisst das Gras)
function pikasOf(spots, md, n, herd) {
  const list = (spots.pika || []).slice(), d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const hc = herd && (herd.herdC || herd);
  if (hc) list.sort((p, q) => d(q, hc) - d(p, hc)); else list.sort(() => Math.random() - 0.5);
  return list.slice(0, n).map((p, i) => ({ sp: 'pika', x: p.x, y: p.y, mirror: i % 2 === 1 }));
}

// Labradorenten: auf dem See (die Löcher legt src/duck.js an, hier nur ein Platz in der Seemitte)
// Eiszeit, Nadelwald (plan.md 6d.4, Look C): Fichtenwäldchen, Beeren, Waldweiher (zugefroren, Enten). Riesenhirsche,
// Säbelzahnkatze und Labradorenten (keine Herde), zum Testen ?map=taiga.
MAPS.taiga = {
  intro: 'introTaiga',
  food: 'beet',
  tools: ['food', 'soles'],
  animals: (spots, md) => { const o = [...deerOf(spots, md, 2, null), ...ducksOf(md, 2), ...pikasOf(spots, md, 2, null)]; return [...o, ...catsOf(spots, md, 1, o)]; },
};

function ducksOf(md, n) {
  const c = (md && md.lagoon) || null;
  if (!c || !md.lake) return [];
  return Array.from({ length: n }, (_, i) => ({ sp: 'duck', x: c.x, y: c.y, mirror: i % 2 === 1 }));
}

// Riesenhirsche: einzeln, weit weg von Plattform und Herde und voneinander (jeder hat sein eigenes Röhren)
const DEER_LIFT = 260, DEER_HERD = 260;
function deerOf(spots, md, n, herd) {
  const list = (spots.deer || []).slice(), lift = (md && md.lift) || { x: 0, y: 0 };
  const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const ok = list.filter((p) => d(p, lift) >= DEER_LIFT && (!herd || d(p, herd.herdC || herd) >= DEER_HERD));
  const pool = (ok.length >= n ? ok : list).sort(() => Math.random() - 0.5), out = [];
  // so weit auseinander wie möglich (Andre, 27. Dezember 2026: zwei Hirsche nah beieinander waren kaum zu holen): der erste
  // zufällig, jeder weitere der Platz, der am weitesten von den schon gewählten liegt
  if (pool.length) out.push(pool[0]);
  while (out.length < n && out.length < pool.length) {
    const far = pool.filter((p) => !out.includes(p)).reduce((b, p) => (Math.min(...out.map((q) => d(p, q))) > Math.min(...out.map((q) => d(b, q))) ? p : b));
    out.push(far);
  }
  return out.map((p, i) => ({ sp: 'deer', x: p.x, y: p.y, mirror: i % 2 === 1 }));
}

// Säbelzahnkatzen (src/smilodon.js): Findlinge (spots.catrock) weit weg von Plattform und allen anderen Tieren (Herde, Nashörner, Hirsche, andere Katzen),
// damit die großen Tiere nicht gleich ineinanderlaufen; unter den Findlingen mit genug Abstand zufällig, sonst der entfernteste
const CAT_LIFT = 300, CAT_FAR = 380;
function catsOf(spots, md, n, others = []) {
  const list = (spots.catrock || []).slice(), lift = (md && md.lift) || { x: 0, y: 0 };
  const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const near = others.map((o) => o.herdC || o);
  const out = [];
  for (let i = 0; i < n && list.length; i++) {
    const gap = (p) => Math.min(d(p, lift) * CAT_FAR / CAT_LIFT, ...near.map((o) => d(p, o)), Infinity);
    const ok = list.filter((p) => gap(p) >= CAT_FAR);
    const p = ok.length ? ok[Math.floor(Math.random() * ok.length)] : list.reduce((b, q) => (gap(q) > gap(b) ? q : b));
    list.splice(list.indexOf(p), 1); near.push(p);
    out.push({ sp: 'smilodon', x: p.x - 4, y: p.y + 3, rockAt: { x: p.x, y: p.y }, mirror: i % 2 === 1 });
  }
  return out;
}

// Mammutherde (src/herd.js): drei Mammuts um den Platz der Karte, der der Mitte am nächsten liegt (am Rand verschwänden sie
// im Randgürtel), mindestens HERD_LIFT weg von der Plattform; das erste ist die Mutter (ihr Kalb legt die Szene selbst an)
const HERD_LIFT = 250;
function herdOf(spots, md, n = 3) {
  const list = spots.mammoth || [];
  if (!list.length) return [];
  const lift = (md && md.lift) || { x: 0, y: 0 }, N = (md && md.N) || 40, mid = { x: 0, y: N * 16 + 16 };
  const far = list.filter((p) => Math.hypot(p.x - lift.x, p.y - lift.y) >= HERD_LIFT);
  const c = (far.length ? far : list).reduce((b, p) => (Math.hypot(p.x - mid.x, p.y - mid.y) < Math.hypot(b.x - mid.x, b.y - mid.y) ? p : b));
  const off = [[-40, -10], [46, -14], [4, 26]];
  return off.slice(0, n).map(([dx, dy], i) => ({ sp: 'mammoth', x: c.x + dx, y: c.y + dy, herd: 0, herdC: { x: c.x, y: c.y }, mother: i === 0, mirror: i === 1 }));
}

// Wollnashörner: Plätze der Karte, weit genug weg von Plattform und Herde (sonst stürmt es gleich in die Herde), zufällig
const RHINO_LIFT = 220, RHINO_HERD = 300;
function rhinosOf(spots, md, n, herd) {
  const list = (spots.rhino || []).slice(), lift = (md && md.lift) || { x: 0, y: 0 };
  const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const ok = list.filter((p) => d(p, lift) >= RHINO_LIFT && (!herd || d(p, herd.herdC || herd) >= RHINO_HERD));
  const pool = (ok.length >= n ? ok : list).sort(() => Math.random() - 0.5);
  return pool.slice(0, n).map((p, i) => ({ sp: 'rhino', x: p.x, y: p.y, mirror: i % 2 === 1 }));
}

// ---------- Durchlauf (plan.md 4) ----------
// Welche Arten auf welcher Karte leben können und wie viele höchstens (so viele Plätze hat die Karte; Flughunde je Paar,
// Papageien: ein Schwarm, davon 2 zu fangen). Der Durchlauf würfelt daraus je Lichtung 2 Arten mit zusammen 4–6 Tieren.
export const HABITAT = {
  mauritius: { dodo: 3, tortoise: 3, rail: 3, lemur: 1, hippo: 1, flyingfox: 2 },
  forest: { dodo: 3, tortoise: 3, lemur: 3, flyingfox: 1, parrot: 2 },
  volcano: { tortoise: 3, skink: 3, flyingfox: 1, parrot: 2 },
  grassland: { dodo: 3, tortoise: 3, rail: 3, skink: 3, lemur: 1, flyingfox: 1 },
  river: { dodo: 3, rail: 3, hippo: 1, lemur: 1, parrot: 2, flyingfox: 1 },
  steppe: { mammoth: 3, rhino: 2, smilodon: 2, pika: 2, teratorn: 2 },  // Eiszeit: eine Herde (2–3 Mammuts), Wollnashörner, Säbelzahnkatzen, 1–2 Riesenpfeifhasen
  coast: { auk: 3, teratorn: 2, duck: 2 },                              // Eiszeit, Felsküste: 2–3 Riesenalke; Labradorenten auf dem zugefrorenen Tümpel (Andre, 27. Dezember 2026)
  valley: { mammoth: 3, deer: 2, smilodon: 2, duck: 2 },
  taiga: { deer: 2, smilodon: 2, duck: 2, pika: 2 },   // Pfeifhasen im Wald (Andre, 27. Dezember 2026)                // Eiszeit, Nadelwald: Riesenhirsche, Säbelzahnkatzen, Labradorenten auf dem Waldweiher
  // Australien (Vorschlag 23. Dezember 2026, plan.md 6f.4 „Wer lebt wo“): je Art 2–4 Kartentypen; Waran nur, wo Dingos sind;
  // Krokodil am Wasserloch und im Altarm; Beutelwolf vor allem im Regenwald; Sittiche brauchen Termitenhügel (nicht im Regenwald),
  // Kängurus Schatten und Grabzone (nicht im Regenwald). Sittich-Zahl = Größe des Schwarms. Auch hier 4–6 Tiere je Lichtung:
  // Krokodil und Waran kommen einzeln, darum dürfen ihre Partner bis zu 3 sein
  outback: { kangaroo: 3, quinkana: 1, thunderbird: 2, echidna: 3, megalania: 1, parakeet: 4 },
  billabong: { quinkana: 1, thunderbird: 2, echidna: 3, meiolania: 3 },
  savanna: { kangaroo: 3, parakeet: 4, meiolania: 3, echidna: 3 },
  gorge: { meiolania: 3, megalania: 1, kangaroo: 3, thylacine: 1 },
  rainforest: { thylacine: 2, meiolania: 3 },
  glacier: { rhino: 2, smilodon: 2, pika: 3, teratorn: 2 }, // Eiszeit, Gletscherrand: Wollnashörner, Säbelzahnkatzen, 1–3 Riesenpfeifhasen, 1–2 Teratorns   // Eiszeit, Schmelzwassertal: Herde, 1–2 Riesenhirsche, Säbelzahnkatzen, 1–2 Labradorenten
};
// Biom jedes Kartentyps (plan.md 6a): der Durchlauf bietet nur Karten des gewählten Bioms an
export const MAP_BIOME = { cave: 'iceage', steppe: 'iceage', coast: 'iceage', valley: 'iceage', glacier: 'iceage', taiga: 'iceage', outback: 'australia', billabong: 'australia', savanna: 'australia', gorge: 'australia', rainforest: 'australia' };
export const biomeOf = (map) => MAP_BIOME[map] || 'islands';

// Tiere aus den Plätzen der Karte, je Art so viele wie in counts (Flughunde und Papageien kommen über bats/parrots)
const PLACE = {
  dodo: (p, i) => ({ x: p.x, y: p.y, mirror: i % 2 === 0 }),
  tortoise: (p, i) => ({ x: p.x, y: p.y, mirror: i === 0 }),
  skink: (p, i) => ({ x: p.x, y: p.y, rock: { x: p.rx, y: p.ry }, mirror: i % 2 === 1 }),
  rail: (p, i) => ({ x: p.x, y: p.y, patch: p.patch, mirror: i === 1 }),
  lemur: (p, i) => ({ x: p.x, y: p.y + 2, tree: { x: p.x, y: p.y }, seats: p.seats, mirror: i === 1 }),
  hippo: (p) => ({ x: p.x, y: p.y, meadow: p.meadow }),
  rhino: (p, i) => ({ x: p.x, y: p.y, mirror: i % 2 === 1 }),
  auk: (p, i) => ({ x: p.x, y: p.y, mirror: i % 2 === 1 }),
  deer: (p, i) => ({ x: p.x, y: p.y, mirror: i % 2 === 1 }),
};
// mix: im Durchlauf zufällig aus dem Vorrat der Karte wählen (sonst die ersten, wie auf den Testkarten).
// Die erste Art bekommt einen zufälligen Platz und die nächsten dazu (Dodos bleiben ein Grüppchen); jede weitere Art
// wohnt bevorzugt in der Nähe der schon gewählten Tiere, damit sich die Arten begegnen (Wechselwirkungen).
// Plätze zufällig aus dem Vorrat (Andre, 24. Dezember 2026: keine Abstandsregeln, weder „nah beieinander“ noch „weit
// auseinander“, einfach Zufall)
export function randomPick(list, n) {
  const left = list.slice(), got = [];
  while (got.length < n && left.length) got.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
  return got;
}
export function placeAnimals(spots, counts, mix = false) {
  const out = [];
  for (const [sp, n] of Object.entries(counts)) {
    if (!PLACE[sp]) continue;
    const list = spots[sp] || [];
    (mix && list.length > n ? randomPick(list, n) : list.slice(0, n)).forEach((p, i) => out.push({ sp, ...PLACE[sp](p, i) }));
  }
  return out;
}

// Australien: die meisten Arten suchen sich ihren Platz selbst vom Wasser aus (src/<art>.js), darum alle an spots.water;
// Kängurus warten im Schatten (spots.shade, höchstens so viele wie Schattenplätze), das Krokodil lauert im ersten Abschnitt
// des Wassers (spots.waters[0]: ein Arm des Billabongs, das größte Becken)
export function ausAnimals(spots, counts) {
  const w = spots.water, out = [];
  if (!w) return out;
  for (const [sp, n] of Object.entries(counts)) {
    if (sp === 'kangaroo') {   // je eins in einen Schattenplatz; gibt es weniger Plätze als Kängurus, legt sich das nächste daneben
      const sh = spots.shade && spots.shade.length ? spots.shade : [w];
      for (let i = 0; i < n; i++) { const p = sh[i % sh.length], o = Math.floor(i / sh.length) * 46; out.push({ sp, x: p.x + o, y: p.y + o * 0.5, mirror: i % 2 === 1 }); }
      continue;
    }
    const at = sp === 'quinkana' && spots.waters ? spots.waters[0] : w;
    for (let i = 0; i < n; i++) out.push({ sp, x: at.x, y: at.y });
  }
  return out;
}

// Einstellungen einer Lichtung im Durchlauf: Karte wie in MAPS, aber Tiere, Flughunde, Papageien und Wetter aus der Karte der Wahl
export function clearingConfig(card) {
  const base = MAPS[card.map];
  if (biomeOf(card.map) === 'australia') return {
    ...base, counts: card.counts, bats: 0, parrots: 0, weather: card.weather,
    dingos: base.dingos || (card.counts.megalania ? 2 : 0),   // mit dem Waran immer Dingos (plan.md 6f)
    cockatoos: base.cockatoos || 0,                          // Billabong und Regenwald: Kakadus statt Dingos
    animals: (spots) => ausAnimals(spots, card.counts),
  };
  return {
    ...base,
    counts: card.counts,
    bats: card.counts.flyingfox || 0,
    parrots: card.counts.parrot ? 1 : 0,
    weather: card.weather,
    animals: base.herd ? (spots, md) => {
      const h = card.counts.mammoth ? herdOf(spots, md, card.counts.mammoth) : [];
      const o = [...h, ...rhinosOf(spots, md, card.counts.rhino || 0, h[0]), ...deerOf(spots, md, card.counts.deer || 0, h[0]), ...ducksOf(md, card.counts.duck || 0), ...pikasOf(spots, md, card.counts.pika || 0, h[0])];
      return [...o, ...catsOf(spots, md, card.counts.smilodon || 0, o), ...teratornsOf(md, card.counts.teratorn || 0)];
    } : (spots, md) => {
      // ohne Herde: Arten mit festen Plätzen aus placeAnimals, die übrigen Eiszeit-Arten eigens (Enten auf dem See, Pfeifhasen
      // an ihren Bauen, Katzen auf Findlingen; fehlten vorher im Durchlauf auf Gletscherrand und Nadelwald), dazu Teratorns
      const o = [...placeAnimals(spots, card.counts, true), ...ducksOf(md, card.counts.duck || 0), ...pikasOf(spots, md, card.counts.pika || 0, null)];
      return [...o, ...catsOf(spots, md, card.counts.smilodon || 0, o), ...teratornsOf(md, card.counts.teratorn || 0)];
    },
  };
}

// ?map=… spielt eine einzelne Lichtung mit allen Arten der Karte (zum Testen, wie bisher); ohne startet ein Durchlauf
// ?map=grassland-2 spielt eine bestimmte Insel des Typs (jeder Typ hat mehrere: grassland, grassland-2, …)
const q = new URLSearchParams(location.search).get('map') || (new URLSearchParams(location.search).has('lab') ? 'grassland' : '');   // ?lab: Labor auf dem Hochgras (src/lab.js)
const qType = q.replace(/-\d+$/, '');
export const TEST_MAP = MAPS[qType] ? qType : null;
export const TEST_ISLE = TEST_MAP ? q : null;

// Insel für eine Lichtung: eine des Kartentyps, die genug Plätze für die Tiere der Karte hat; Inseln, die im Durchlauf
// schon dran waren, kommen erst wieder, wenn keine andere passt
export function pickIsle(maps, card, used = []) {
  const fits = (id) => Object.entries(card.counts).every(([sp, n]) => (sp === 'kangaroo' ? ((maps[id].spots || {}).shade || []).length >= n   // Kängurus: lieber je eins ein Schattenplatz (sonst liegen zwei nebeneinander)
    : !PLACE[sp] || ((maps[id].spots || {})[sp] || []).length >= n));
  const all = Object.keys(maps).filter((id) => (maps[id].type || id) === card.map);
  const ok = all.filter(fits), fresh = ok.filter((id) => !used.includes(id));
  const list = fresh.length ? fresh : ok.length ? ok : all;
  return list[Math.floor(Math.random() * list.length)];
}
