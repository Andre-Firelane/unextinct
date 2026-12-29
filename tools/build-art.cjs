// Baut alle Grafiken fürs Spiel aus den Figuren-Skripten in stil-tests/ (Vektor aus Code, kein Bildgenerator).
// Schreibt public/art/*.svg (Bildbögen, 12 Spalten) und public/art/art.json (Zellen, Insel, Objekte).
// Phaser lädt die SVGs und rastert sie in passender Größe; die Bögen sind daher in jeder Auflösung scharf.
const fs = require('fs'), path = require('path');
const ST = path.join(__dirname, '..', 'stil-tests');
const OUT = path.join(__dirname, '..', 'public', 'art');
const { DEFS } = require(path.join(ST, 'chars.cjs'));
const scene = require(path.join(ST, 'scene.cjs'));
const fx = require(path.join(ST, 'fx.cjs'));
const { portrait, C: PC } = require(path.join(ST, 'prof.cjs'));
const big = require(path.join(__dirname, '..', 'maps', 'mauritius.cjs'));
const volcano = require(path.join(__dirname, '..', 'maps', 'volcano.cjs'));
const grassland = require(path.join(__dirname, '..', 'maps', 'grassland.cjs'));
const grs = require(path.join(ST, 'grassland.cjs'));
const forest = require(path.join(__dirname, '..', 'maps', 'forest.cjs'));
const fst = require(path.join(ST, 'forest.cjs'));
const riverMap = require(path.join(__dirname, '..', 'maps', 'river.cjs'));
const madMap = require(path.join(__dirname, '..', 'maps', 'madagascar.cjs'));
const mad = require(path.join(ST, 'madagascar.cjs'));
const steppeMap = require(path.join(__dirname, '..', 'maps', 'steppe.cjs'));
const stp = require(path.join(ST, 'eis-steppe.cjs')).STEPPE;
const coastMap = require(path.join(__dirname, '..', 'maps', 'coast.cjs'));
const cst = require(path.join(ST, 'eis-kueste.cjs')).COAST;
const valleyMap = require(path.join(__dirname, '..', 'maps', 'valley.cjs'));
const vly = require(path.join(ST, 'eis-tal.cjs')).VALLEY;
const glacierMap = require(path.join(__dirname, '..', 'maps', 'glacier.cjs'));
const glc = require(path.join(ST, 'eis-gletscher.cjs')).GLACIER;
const taigaMap = require(path.join(__dirname, '..', 'maps', 'taiga.cjs'));
const caveMap = require(path.join(__dirname, '..', 'maps', 'cave.cjs'));   // Endling-Höhle der Bärin (plan.md 6d.7)
const tga = require(path.join(ST, 'eis-wald.cjs')).TAIGA;
const outbackMap = require(path.join(__dirname, '..', 'maps', 'outback.cjs'));
const billabongMap = require(path.join(__dirname, '..', 'maps', 'billabong.cjs'));
const savannaMap = require(path.join(__dirname, '..', 'maps', 'savanna.cjs'));
const gorgeMap = require(path.join(__dirname, '..', 'maps', 'gorge.cjs'));         // Australien, Felsschlucht (plan.md 6f.3)
const rainforestMap = require(path.join(__dirname, '..', 'maps', 'rainforest.cjs'));   // Australien, Tasmanischer Regenwald (plan.md 6f.3)
const rfw = require(path.join(ST, 'regenwald.cjs')).RAINFOREST;   // Australien, Eukalyptus-Savanne (plan.md 6f.3)   // Australien, Altarm (plan.md 6f.3)
const obk = require(path.join(ST, 'outback.cjs')).OUTBACK;
const riv = require(path.join(ST, 'river.cjs'));
const tallgrass = require(path.join(ST, 'tallgrass.cjs'));
const vol = require(path.join(ST, 'volcano.cjs'));
const terrain = require(path.join(__dirname, '..', 'maps', 'terrain.cjs'));
const amb = require(path.join(ST, 'ambient.cjs'));
const figs = { girl: require(path.join(ST, 'girl.cjs')), dodo: require(path.join(ST, 'dodo.cjs')), dodobaby: require(path.join(ST, 'dodobaby.cjs')), tortoise: require(path.join(ST, 'tortoise.cjs')), skink: require(path.join(ST, 'skink.cjs')), macaque: require(path.join(ST, 'macaque.cjs')),
  flyingfox: require(path.join(ST, 'flyingfox.cjs')), rail: require(path.join(ST, 'rail.cjs')), lemur: require(path.join(ST, 'lemur.cjs')), hippo: require(path.join(ST, 'hippo.cjs')),
  parrot: require(path.join(ST, 'parrot.cjs')), robo: require(path.join(ST, 'robo-parrot.cjs')), dog: require(path.join(ST, 'robo-dog.cjs')), sloth: require(path.join(ST, 'robo-sloth.cjs')), magpie: require(path.join(ST, 'robo-magpie.cjs')), squirrel: require(path.join(ST, 'robo-squirrel.cjs')),
  elephantbird: require(path.join(ST, 'elephantbird.cjs')), ebchick: require(path.join(ST, 'ebchick.cjs')),
  mammoth: require(path.join(ST, 'mammoth.cjs')), rhino: require(path.join(ST, 'rhino.cjs')), auk: require(path.join(ST, 'auk.cjs')),
  deer: require(path.join(ST, 'deer.cjs')), smilodon: require(path.join(ST, 'smilodon.cjs')), ptarmigan: require(path.join(ST, 'ptarmigan.cjs')),
  bear: require(path.join(ST, 'bear.cjs')), duck: require(path.join(ST, 'duck.cjs')), pika: require(path.join(ST, 'pika.cjs')), teratorn: require(path.join(ST, 'teratorn.cjs')),
  cavebat: require(path.join(ST, 'cavebat.cjs')), kangaroo: require(path.join(ST, 'kangaroo.cjs')), dingo: require(path.join(ST, 'dingo.cjs')),
  quinkana: require(path.join(ST, 'quinkana.cjs')), megalania: require(path.join(ST, 'megalania.cjs')), thylacine: require(path.join(ST, 'thylacine.cjs')),
  meiolania: require(path.join(ST, 'meiolania.cjs')), echidna: require(path.join(ST, 'echidna.cjs')),
  parakeet: require(path.join(ST, 'parakeet.cjs')), thunderbird: require(path.join(ST, 'thunderbird.cjs')), cockatoo: require(path.join(ST, 'kakadu.cjs')) };

fs.mkdirSync(OUT, { recursive: true });
const COLS = 12;
const EB_ARK = [540, 300, 226];   // Elefantenvogel auf der Arche: Fuß (x, y), Schnitt an der Reling (src/scenes/TransitScene.js)
const meta = { sheets: {}, figs: {}, maps: {}, variants: {} };

// Ein Bogen: N Bilder aus draw(p, i), Zelle CW x CH, Fußpunkt FX/FY
// Bäume, deren Krone sich im Wind wiegt: die Zeichnung enthält die Marke <!--crown-->; davor = Stamm (prop-<Art>), danach =
// Krone (prop-<Art>c, Ursprung = Drehpunkt). Drehpunkt je Bild [x, y] relativ zum Fuß; die Lichtung dreht die Krone leicht.
const CROWN = '<!--crown-->';
const SWAY = {
  ebony: (i) => [0, -[78, 70, 88][i]], baobab: (i) => [0, -[150, 118][i]], tamarind: () => [0, -64], mangrove: (i) => [0, -[46, 58][i]],
  pandanus: (i) => [[7, -6][i], -58], larch: (i) => [0, -10 * [0.9, 1.15][i]], spruce: (i) => [0, -14 * [0.85, 1.0, 1.15][i]],
  beech: (i) => [0, -[52.2, 58, 66.7][i]], treefern: (i) => [0, -[39.1, 46, 55.2][i]],   // Regenwald (stil-tests/regenwald.cjs PIVOT)
};
function sheet(name, N, cell, draw, defs = DEFS) {
  const sw = name.startsWith('prop-') && SWAY[name.slice(5)];
  if (sw) {
    const piv = Array.from({ length: N }, (_, i) => sw(i)), maxY = Math.max(...piv.map((q) => q[1]));
    sheetRaw(name, N, cell, (p, i) => draw(p, i).split(CROWN)[0], defs);
    sheetRaw(`${name}c`, N, { ...cell, FY: cell.FY + maxY }, (p, i) => `<g transform="translate(${-piv[i][0]} ${-piv[i][1]})">${draw(p, i).split(CROWN)[1] || ''}</g>`, defs);
    meta.sheets[name].pivots = piv;
    return;
  }
  sheetRaw(name, N, cell, draw, defs);
}
// Augenmarke (<circle class="eyeM" cx cy r="0" data-r>, gesetzt in den Tierzeichnungen): Lage relativ zum Fußpunkt und
// Größe, über alle verschachtelten transform-Angaben gerechnet; null, wenn das Auge zu ist oder fehlt (große Augen bei
// aufgeregten Tieren, src/lab.js)
const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
function parseTf(t) {
  let M = [1, 0, 0, 1, 0, 0];
  for (const m of (t || '').matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = m[2].trim().split(/[\s,]+/).map(Number);
    let T = [1, 0, 0, 1, 0, 0];
    if (m[1] === 'translate') T = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
    else if (m[1] === 'scale') T = [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0];
    else if (m[1] === 'rotate') {
      const r = (v[0] || 0) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), cx = v[1] || 0, cy = v[2] || 0;
      T = mul(mul([1, 0, 0, 1, cx, cy], [c, sn, -sn, c, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
    } else if (m[1] === 'matrix') T = v;
    else if (m[1] === 'skewX') T = [1, 0, Math.tan(v[0] * Math.PI / 180), 1, 0, 0];
    else if (m[1] === 'skewY') T = [1, Math.tan(v[0] * Math.PI / 180), 0, 1, 0, 0];
    M = mul(M, T);
  }
  return M;
}
function eyeOf(svg, cls = 'eyeM') {
  if (!svg.includes(cls)) return null;
  const stack = [[1, 0, 0, 1, 0, 0]];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g)) {
    if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
    const tf = /\stransform="([^"]*)"/.exec(m[3]);
    const M = tf ? mul(stack[stack.length - 1], parseTf(tf[1])) : stack[stack.length - 1];
    if (m[3].includes(`class="${cls}"`)) {
      const g = (k) => +((new RegExp('\\s' + k + '="([^"]*)"').exec(m[3]) || [])[1] || 0);
      const x = g('cx'), y = g('cy'), r = g('data-r'), c = (/\sdata-c="([^"]*)"/.exec(m[3]) || [])[1];   // data-c: Fellfarbe (Mammut: alte Braue übermalen)
      const sc = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2]));
      const out = [Math.round((M[0] * x + M[2] * y + M[4]) * 10) / 10, Math.round((M[1] * x + M[3] * y + M[5]) * 10) / 10, Math.round(r * sc * 100) / 100];
      return c ? [...out, c] : out;
    }
    if (!m[4]) stack.push(M);
  }
  return null;
}
function sheetRaw(name, N, cell, draw, defs = DEFS) {
  const { CW, CH, FX, FY } = cell, C = cell.C || COLS;   // C: weniger Spalten für große Tiere (Bogen sonst zu breit für die Grafikkarte)
  const rows = Math.ceil(N / C), cols = Math.min(N, C);
  let cells = '';
  const eyeM = [], noseM = [];   // noseM: Rüssel-/Nasenspitze (Schnauben der großen Tiere)
  for (let i = 0; i < N; i++) {
    const x = (i % C) * CW + FX, y = Math.floor(i / C) * CH + FY;
    const d = draw(i / N, i);
    eyeM.push(eyeOf(d)); noseM.push(eyeOf(d, 'noseM'));
    cells += `<g transform="translate(${x} ${y})">${d}</g>`;
  }
  const W = CW * cols, H = CH * rows;
  fs.writeFileSync(path.join(OUT, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>${cells}</svg>`);
  meta.sheets[name] = { N, CW, CH, FX, FY, ...(cell.C ? { C: cell.C } : {}), ...(eyeM.some(Boolean) ? { eyeM } : {}), ...(noseM.some(Boolean) ? { noseM } : {}) };
}

{ const VJ = require(path.join(ST, 'vogeljunge.cjs')); for (const k of ['aukbaby', 'duckbaby', 'railbaby', 'parrotbaby', 'parakeetbaby']) figs[k] = VJ[k];
  const RJ = require(path.join(ST, 'reptiljunge.cjs')); for (const k of ['tortoisebaby', 'skinkbaby', 'meiolaniababy', 'echidnababy']) figs[k] = RJ[k];
  const SJ = require(path.join(ST, 'saeugerjunge.cjs')); for (const k of ['lemurbaby', 'flyingfoxbaby', 'pikababy', 'thylacinebaby']) figs[k] = SJ[k];
  figs.thunderbirdbaby = require(path.join(ST, 'thunderbirdbaby.cjs')); }
// Junges der Höhlenbärin in der Zuflucht (Bärenhöhle in der Alk-Halle): dieselben Bilder wie in der Höhle (bear-cub*), als eigene Art
{ const Bm = figs.bear, K = { idle: 'cubIdle', idleBack: 'cubIdleBack', walk: 'cubWalk', walkBack: 'cubWalkBack', joy: 'cubJoy', sleep: 'cubSleep' };
  figs.bearcub = { CELL: Bm.CELLS.cubIdle, CELLS: {}, TRAVEL: Bm.TRAVEL_CUB, icon: () => Bm.cubIdle(0) };
  for (const [k, v] of Object.entries(K)) { figs.bearcub[k] = Bm[v]; figs.bearcub.CELLS[k] = Bm.CELLS[v]; } }
// ---- Figuren ----
const ANIMS = {
  girl: { walk: 12, walkBack: 12, run: 12, runBack: 12, sneak: 16, sneakBack: 16, idle: 48, idleBack: 48, listen: 48, record: 48, reach: 24, offer: 48, dig: 24, scan: 12,   // scan: Arm-Scan (plan.md 8d.5)
    fishCast: 14, fishCastBack: 14, fishWait: 48, fishWaitBack: 48, fishBite: 12, fishBiteBack: 12, fishReel: 24, fishReelBack: 24,   // Angeln (Pose B)
    board: 24, boardBack: 24 },   // auf dem Hover-Hörnchen (plan.md 4.9)
  dodo: { walk: 12, walkBack: 12, idle: 48, idleLook: 48, idleBack: 48, call: 24, joy: 24, eat: 24 },
  // Dodo-Nachwuchs in der Aufzuchtstation (plan.md 7.0c): baby* Flaumkugel, teen* halbwüchsig; seltene Eltern vererben ihre Farben
  dodobaby: figs.dodobaby.ANIMS,
  // Vogeljunge (stil-tests/vogeljunge.cjs): Riesenalk, Labradorente, Ralle, Papagei, Paradiessittich; Ei, Küken, halbwüchsig im Jugendkleid
  aukbaby: figs.aukbaby.ANIMS, duckbaby: figs.duckbaby.ANIMS, railbaby: figs.railbaby.ANIMS, parrotbaby: figs.parrotbaby.ANIMS, parakeetbaby: figs.parakeetbaby.ANIMS,
  // Reptilienjunge (stil-tests/reptiljunge.cjs): Schildkröte, Skink; Bewegungen der Eltern, kleiner
  tortoisebaby: figs.tortoisebaby.ANIMS, skinkbaby: figs.skinkbaby.ANIMS, meiolaniababy: figs.meiolaniababy.ANIMS, echidnababy: figs.echidnababy.ANIMS,
  // Säugerjunge (stil-tests/saeugerjunge.cjs): Katta, Flughund, Pfeifhase; kein Ei
  lemurbaby: figs.lemurbaby.ANIMS, flyingfoxbaby: figs.flyingfoxbaby.ANIMS, pikababy: figs.pikababy.ANIMS, thylacinebaby: figs.thylacinebaby.ANIMS, thunderbirdbaby: figs.thunderbirdbaby.ANIMS,
  tortoise: { walk: 12, walkBack: 12, idle: 48, idleBack: 48, hide: 12, eat: 24, call: 24, alarm: 24, joy: 24 },
  skink: { walk: 12, walkBack: 12, idle: 48, idleBack: 48, doze: 48, call: 24, joy: 24 },
  macaque: { sit: 48, restless: 24, run: 12, runFruit: 12, climb: 12, climbFruit: 12, eat: 24 },
  rail: { walk: 12, walkBack: 12, run: 12, runBack: 12, idle: 48, idleLook: 48, idleBack: 48, hide: 96, pant: 48, call: 24, joy: 24, eat: 48 },
  lemur: { idle: 48, idleBack: 48, wary: 48, waryLook: 48, cling: 48, climb: 12, walk: 12, walkBack: 12, sun: 48, call: 24, joy: 24, groom: 48, eat: 24 },
  hippo: { idle: 48, idleBack: 48, walk: 12, walkBack: 12, run: 12, runBack: 12, graze: 48, sniff: 24, startle: 12, alarm: 24, call: 24, joy: 24, float: 48, swim: 24, dive: 12 },
  parrot: { idle: 48, idleBack: 48, idleGround: 48, chatter: 24, call: 24, screech: 24, guard: 24, fly: 12, flyBack: 12, joy: 24 },
  bearcub: { idle: 48, idleBack: 48, walk: 12, walkBack: 12, joy: 24, sleep: 48 },   // Junges der Höhlenbärin (plan.md 6d.7)
  ebchick: figs.ebchick.ANIMS,             // Küken des Elefantenvogels (ab dem 2. Fang, Variante B Streifenküken)
  elephantbird: figs.elephantbird.ANIMS,   // erster Endling (plan.md 4.8), Variante C Helmvogel
  robo: figs.robo.ANIMS,                // Robo-Papagei (Begleiter, plan.md 4.9)
  dog: figs.dog.ANIMS,                  // Robo-Hund (Begleiter, plan.md 4.9, Entwurf C)
  squirrel: figs.squirrel.ANIMS,        // Hover-Hörnchen (Begleiter Hoverboard, plan.md 4.9, Entwurf C)
  magpie: figs.magpie.ANIMS,            // Robo-Elster (Begleiter Futterabwurf, plan.md 4.9, Entwurf B1)
  sloth: figs.sloth.ANIMS,              // Robo-Faultier (Begleiter „Siesta“, plan.md 4.9, Entwurf A)
  // Mammut (Eiszeit, plan.md 6d, Aussehen G) samt Kalb (calf*)
  mammoth: { idle: 48, idleBack: 48, walk: 12, walkBack: 12, graze: 48, trumpet: 24, defend: 24, startle: 12, joy: 24,
    calfIdle: 48, calfIdleBack: 48, calfWalk: 12, calfWalkBack: 12, calfJoy: 24 },
  // Wollnashorn (Eiszeit, plan.md 6d, Aussehen E): Ansturm nur von vorn
  rhino: { idle: 48, idleBack: 48, walk: 12, walkBack: 12, graze: 48, scrape: 24, charge: 8, brake: 12, snort: 24, stuck: 24, stuckBack: 24, joy: 24 },
  // Riesenalk (Eiszeit, plan.md 6d.2, Aussehen B): nur von vorn (Tiere werden im Spiel nicht von hinten gezeichnet)
  auk: { idle: 48, walk: 12, hop: 18, swim: 24, beg: 24, gulp: 24, joy: 24, shake: 18, call: 24, dive: 24 },
  // Riesenhirsch (Eiszeit, plan.md 6d, Körper A + Geweih A4 Krone, Fell graubraun): röhrt, scheu, hängt im Weidengebüsch fest
  deer: { idle: 48, idleLook: 48, idleBack: 48, walk: 12, walkBack: 12, trot: 8, trotBack: 8, graze: 48, bellow: 24, stuck: 24, joy: 24, alert: 24 },
  // Säbelzahnkatze (Eiszeit, plan.md 6d.2, Aussehen C2): Fang „Lauern“ (von hinten anschleichen)
  smilodon: { idle: 48, idleBack: 48, walk: 12, walkBack: 12, stalk: 12, lurk: 48, lurkLook: 48, lurkEar: 12, doze: 48, hiss: 24, pounce: 24, sulk: 12, sulkBack: 12, run: 8, runBack: 8, joy: 24 },
  // Höhlenbärin (Eiszeit-Endling, plan.md 6d.7, Aussehen A2) samt Junges (cub*); schläft als Koloss in fester Pose (sleep*, nudge)
  bear: { idle: 48, idleBack: 48, walk: 16, walkBack: 16, sniff: 24, call: 24, sleep: 48, sleepCall: 48, nudge: 36,
    wake: 24, rise: 24, rear: 48, lieDown: 24,
    cubIdle: 48, cubIdleBack: 48, cubWalk: 12, cubWalkBack: 12, cubWhimper: 24, cubJoy: 24, cubSleep: 48, cubCower: 24 },
  // Höhlenfledermaus (Bärenhöhle, neues Konzept, Entwurf A): hängt an der Decke, schreckt ohne Leise-Sohlen auf und fliegt
  cavebat: { hangIdle: 48, wake: 12, flyLoop: 8 },
  // Schneehuhn (Eiszeit, Deko-Beute der Säbelzahnkatze, kein eigener Fang)
  ptarmigan: { idle: 48, walk: 8, fly: 8 },
  // Labradorente (Eiszeit, plan.md 6d.2, Aussehen D): Fang „Eisschollen schieben“, nur von vorn wie der Alk
  duck: { idle: 48, walk: 12, swim: 24, dive: 24, surface: 24, fly: 8, takeoff: 18, land: 18, sleep: 48, call: 24, joy: 24, under: 24 },
  // Riesenpfeifhase (Eiszeit, plan.md 6d, Aussehen B): Fang „Heuhaufen“, nur von vorn wie Alk und Ente
  pika: { idle: 48, walk: 12, carry: 12, eat: 24, enter: 18, emerge: 24, whistle: 24, alert: 24, joy: 24, call: 18, sleep: 48 },
  // Teratorn (Eiszeit, plan.md 6d, Aussehen A): Fang „Landet am Futter“; nur von vorn, in der Luft seitlich (fly, glide ohne Höhe:
  // das Spiel hebt ihn mit a.lift), shadow = Schatten am Boden in 16 Flugrichtungen
  teratorn: { idle: 48, idleLook: 48, walk: 12, eat: 24, spreadUp: 12, alarm: 24, takeoff: 24, fly: 12, glide: 24, land: 24, sleep: 48, call: 24, joy: 24, hop: 24, shadow: 16 },
  // Riesenkänguru (Australien, plan.md 6f, Aussehen A, Größe 1,0): hüpfen (ein Satz je Zyklus, auf den Zehen), flüchten (run),
  // trinken an der Tränke, Alarm (trommelt), Laub fressen (browse, hebt einen Zweig vom Boden auf), sich wehren (im Wasser), nass und
  // erschöpft (tired), Ruf, schlafen; Test ?roo, ?roo=<Bewegung> zeigt sie im Stehen
  kangaroo: { idle: 48, walk: 12, joy: 24, drink: 48, alarm: 24, run: 12, browse: 130, defend: 24, tired: 48, call: 24, sleep: 48 },
  // Dingo (Australien, Störenfried, Aussehen F): streunt, schnüffelt, frisst Futter, trinkt, jagt das Känguru
  dingo: figs.dingo.N,
  // Landkrokodil Quinkana (Australien, plan.md 6f „Der Wächter am Wasser“, Aussehen D, Größe 1,5): liegt im Wasser (float, nur
  // Rücken und Augen), schwimmt, steigt aus und läuft zum Fisch (walk), frisst, sonnt sich mit offenem Maul (bask = satt, bereit),
  // faucht (hiss), schläft
  quinkana: figs.quinkana.N,
  megalania: figs.megalania.N,
  // Hornschildkröte Meiolania (Australien, plan.md 6f „Die Pendlerin“, Aussehen C, Größe 1,45): pendelt, frisst am Busch,
  // trinkt, Alarm (scharrt), Keulenschlag (Krach), starrt ein Raubtier an
  meiolania: figs.meiolania.N,
  // Beutelwolf (Australien, plan.md 6f „Der stille Verfolger“, Aussehen E: Farbe A, Gesicht D, Streifen B): folgt Ivy in Abstand
  // (walk), liegt abgelegt (lie), Gähn-Drohung (gape), schnuppert an Ivys Hand (sniff = bereit), flieht ins Versteck (run)
  thylacine: figs.thylacine.N,
  // Ameisenigel Megalibgwilia (Australien, plan.md 6f „Der Schnorchler“, Aussehen D Stachelkugel, Größe 2,0): schnorchelt im
  // Wasserloch (swim, nur die Schnauzenspitze), watschelt, schleckt Termiten (lick = bereit), gräbt sich ein (dig, rückwärts =
  // heraus), eingegraben (hidden), Alarm (Stacheln hoch)
  echidna: figs.echidna.N,
  // Paradiessittich (Australien, plan.md 6f „Die Samenspur“, Aussehen A naturnah, Größe 1,6): pickt Körner (eat = bereit),
  // trinkt, erstarrt bei Alarm, fliegt pfeifend auf seinen Termitenhügel, Ruf = zwei Pfiffe
  parakeet: figs.parakeet.N,
  // Donnervogel Genyornis (Australien, plan.md 6f „Der Ruf der Beute“, Aussehen A2, Größe 1,0): stakst leise (walk), stampft gelockt
  // laut (stomp, STOMP_TRAVEL), sucht den Boden ab (search = bereit), hackt im Uferschlamm (peck), trinkt, Alarm (plustert, Kehlsack,
  // Dröhnen), Ruf, rennt davon (run, RUN_TRAVEL), Freude, schläft sitzend
  thunderbird: figs.thunderbird.N,
  // Kakadu (Australien, Störenfried, plan.md 6f, Aussehen A Gelbhaubenkakadu): sitzt in der Krone, späht mit Haube (wary),
  // kreischt im Auffliegen (screech), fliegt, schläft; src/cockatoo.js
  cockatoo: figs.cockatoo.N,
  flyingfox: { sleep: 48, sleepRain: 48, sniff: 24, fly: 12, flyFruit: 12, flyBack: 12, glide: 48, glideBack: 48, eat: 24, quarrel: 12, call: 24, joy: 24, rest: 48 },
};
for (const [fig, anims] of Object.entries(ANIMS)) {
  const M = figs[fig];
  for (const [kind, N] of Object.entries(anims)) {
    const cell = (M.CELLS && M.CELLS[kind]) || M.CELL;
    const hands = [], shoulders = [];
    const r1 = (v) => v && v.map((x) => +x.toFixed(1));
    const eyes = [], tips = [];
    sheet(`${fig}-${kind}`, N, cell, (p) => { const s = M[kind](p); if (M.HAND) { hands.push(r1(M.HAND.near)); shoulders.push(r1(M.HAND.shoulder)); } if (M.EYE) eyes.push(r1(M.EYE.at)); if (M.ROD) tips.push(r1(M.ROD.tip)); return s; }, M.DEFS ? DEFS + M.DEFS : DEFS);
    if (tips.some((x) => x)) meta.sheets[`${fig}-${kind}`].tips = tips;   // Spitze der Blasenangel je Bild (Schnur)
    if (M.EYE) meta.sheets[`${fig}-${kind}`].eyes = eyes;   // Auge je Bild (Elefantenvogel: Augen bei Nacht)
    // Hand: Werkzeug in der Hand; Schulter: Sitzplatz des Robo-Papageis
    if (M.HAND) { meta.sheets[`${fig}-${kind}`].hands = hands; meta.sheets[`${fig}-${kind}`].shoulders = shoulders; }
  }
  meta.figs[fig] = { TRAVEL: M.TRAVEL, ...(M.RUN_TRAVEL ? { RUN_TRAVEL: M.RUN_TRAVEL } : {}), ...(M.STOMP_TRAVEL ? { STOMP_TRAVEL: M.STOMP_TRAVEL } : {}), ...(M.TRAVEL_CALF ? { TRAVEL_CALF: M.TRAVEL_CALF } : {}), ...(M.TRAVEL_CUB ? { TRAVEL_CUB: M.TRAVEL_CUB } : {}) };
  // seltene und epische Varianten (plan.md 5.9): eigene Bögen <Art><Id>-<Anim>, z. B. dodoE1-walk
  if (M.RARE) {
    meta.variants[fig] = {};
    for (const [id, v] of Object.entries(M.RARE)) {
      M.setLook(v.look);
      for (const [kind, N] of Object.entries(anims)) sheet(`${fig}${id}-${kind}`, N, (M.CELLS && M.CELLS[kind]) || M.CELL, (p) => M[kind](p), M.DEFS ? DEFS + M.DEFS : DEFS);
      meta.variants[fig][id] = { tier: v.tier, size: v.size || 1, name: v.name, say: v.say };
    }
    M.setLook();
  }
}
// Riesenei des Elefantenvogels: Bild 0 liegt still, 0–11 eine Umdrehung beim Rollen
sheet('elephantbird-eggRoll', 12, figs.elephantbird.EGG, (p) => figs.elephantbird.egg(p));
// langer Schatten in der tiefen Morgensonne (Ankunft, Phase 1): Laufbilder als einfarbige Fläche, schräg auf den Boden gelegt
sheet('elephantbird-shadow', 6, figs.elephantbird.SHADOW, (p) => figs.elephantbird.shadow(p));
sheet('elephantbird-shadowR', 6, figs.elephantbird.SHADOW, (p) => figs.elephantbird.shadow(p, true));
// Arbeiter der Zuflucht (Deko-Leute): Bögen w<Aussehen>-<Bewegung>, nur die Bewegungen, die das Aussehen braucht
{ const W = require(path.join(ST, 'worker.cjs'));
  for (const [id, L] of Object.entries(W.LOOKS)) if (id !== 'coatMask') for (const [kind, N] of Object.entries(L.anims)) sheet(`w${id}-${kind}`, N, W.CELL, (p) => W.draw(id, kind, p));
  // Kittel-Ebene für die Stufen der Forscher (plan.md 3b.12b): nur der Kittel, grau, im Spiel eingefärbt (Filter coatKey)
  for (const [kind, N] of Object.entries(W.LOOKS.coatMask.anims)) sheet(`wcoat-${kind}`, N, W.CELL, (p) => `<g filter="url(#coatKey)">${W.draw('coatMask', kind, p)}</g>`, DEFS + W.COAT_KEY);
  // Forscher an Deck der Arche im Eis-Durchlauf (plan.md 6d.6): dieselben Bewegungen im orangen Anorak, Bögen w<Aussehen>W-<Bewegung>
  W.WINTER.on = true;
  for (const id of W.RLOOKS) for (const [kind, N] of Object.entries(W.LOOKS[id].anims)) sheet(`w${id}W-${kind}`, N, W.CELL, (p) => W.draw(id, kind, p));
  W.WINTER.on = false;
  meta.figs.worker = { TRAVEL: W.TRAVEL }; }
// Leise-Sohlen als eigene Ebene über der Forscherin (grau, im Spiel nach Zustand eingefärbt: blau bereit, grün aktiv, rot lädt)
for (const [kind, N] of Object.entries(ANIMS.girl)) {
  const M = figs.girl, cell = (M.CELLS && M.CELLS[kind]) || M.CELL;
  sheet(`girl-shoes-${kind}`, N, cell, (p, i) => M.shoeLayer(() => M[kind](p), `sm-${kind}-${i}`));
}
// Beutel (Arten-Bonus des Kängurus, src/young.js): zwei Ebenen über der Forscherin, nur die Bilder von vorn (von hinten sieht man
// ihn nicht); belly = Fußpunkt des Jungen je Bild, roll = Neigung. Gelten für alle Kleidungen (gleiche Form).
for (const [kind, N] of Object.entries(ANIMS.girl)) {
  if (kind.endsWith('Back')) continue;
  const M = figs.girl, cell = (M.CELLS && M.CELLS[kind]) || M.CELL, belly = [], roll = [];
  sheet(`girlp-back-${kind}`, N, cell, (p, i) => { const s = M.pouchLayer(() => M[kind](p), 'back', `pb-${kind}-${i}`); belly.push(M.POUCH.at.map((x) => +x.toFixed(1))); roll.push(+M.POUCH.roll.toFixed(1)); return s; });
  sheet(`girlp-front-${kind}`, N, cell, (p, i) => M.pouchLayer(() => M[kind](p), 'front', `pf-${kind}-${i}`));
  Object.assign(meta.sheets[`girlp-back-${kind}`], { belly, roll });
}
// Ivy in Winterkleidung (Eiszeit, plan.md 6d.6, Entwurf B2): eigene Bögen girlw-* (gleiche Hände, Schultern, Angelspitzen
// wie girl-*, die Figur hat dieselbe Form), auf Eiszeit-Karten statt girl-* geladen
{
  const M = figs.girl;
  M.WINTER.look = M.WINTER_LOOKS[M.WINTER_PICK];
  for (const [kind, N] of Object.entries(ANIMS.girl)) {
    const cell = (M.CELLS && M.CELLS[kind]) || M.CELL;
    sheet(`girlw-${kind}`, N, cell, (p) => M[kind](p));
    sheet(`girlw-shoes-${kind}`, N, cell, (p, i) => M.shoeLayer(() => M[kind](p), `smw-${kind}-${i}`));
    for (const k of ['hands', 'shoulders', 'tips']) if (meta.sheets[`girl-${kind}`][k]) meta.sheets[`girlw-${kind}`][k] = meta.sheets[`girl-${kind}`][k];
  }
  M.WINTER.look = null;
}
// Ivy in Sonnenkleidung (Australien, plan.md 6f.2, Entwurf D Strohhut): Bögen girls-*, auf Australien-Karten statt girl-*
{
  const M = figs.girl;
  M.SUMMER.look = M.SUMMER_LOOKS[M.SUMMER_PICK];
  for (const [kind, N] of Object.entries(ANIMS.girl)) {
    const cell = (M.CELLS && M.CELLS[kind]) || M.CELL;
    sheet(`girls-${kind}`, N, cell, (p) => M[kind](p));
    sheet(`girls-shoes-${kind}`, N, cell, (p, i) => M.shoeLayer(() => M[kind](p), `sms-${kind}-${i}`));
    for (const k of ['hands', 'shoulders', 'tips']) if (meta.sheets[`girl-${kind}`][k]) meta.sheets[`girls-${kind}`][k] = meta.sheets[`girl-${kind}`][k];
  }
  M.SUMMER.look = null;
}

// ---- Effekte und Aufzug ----
const FX = { arcsBlue: 12, arcsTeal: 12, rings: 12, noteBlue: 24, noteTeal: 24, progress: 25, liftBack: 1, liftFront: 1, liftShadow: 1,
  arcsTort: 12, noteTort: 24, progressTort: 25, fruit: 4, liftRamp: 12, arcsSkink: 12, noteSkink: 24, progressSkink: 25, bubbleFood: 1, bubbleWonder: 1, alert: 1, curl: 1,
  arcsBat: 12, noteBat: 24, progressBat: 25, arcsRail: 12, noteRail: 24, progressRail: 25,
  arcsLemur: 12, noteLemur: 24, progressLemur: 25,
  arcsHippo: 12, noteHippo: 24, progressHippo: 25,
  arcsParrot: 12, noteParrot: 24, progressParrot: 25,
  arcsMammoth: 12, noteMammoth: 24, progressMammoth: 25, arcsRhino: 12, noteRhino: 24, progressRhino: 25, arcsAuk: 12, noteAuk: 24, progressAuk: 25, arcsDeer: 12, noteDeer: 24, progressDeer: 25, arcsCat: 12, noteCat: 24, progressCat: 25, arcsDuck: 12, noteDuck: 24, progressDuck: 25, arcsPika: 12, notePika: 24, progressPika: 25, arcsTer: 12, noteTer: 24, progressTer: 25, beetFood: 4, berryFood: 4, fishFood: 1, bubbleBeet: 1, bubbleBerry: 1, bubbleFish: 1,
  cargoBack: 1, cargoFront: 1, cargoShadow: 1, cargoFeed: 2 };
for (const [kind, N] of Object.entries(FX)) sheet(`fx-${kind}`, N, fx.CELLS[kind], (p) => fx[kind](N > 1 ? p : 0));

// ---- Insel: Boden als ein Bild ----
const landTiles = [];
let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
for (let tx = 0; tx < scene.N; tx++) for (let ty = 0; ty < scene.N; ty++) {
  const on = scene.land(tx, ty);
  landTiles.push(on ? 1 : 0);
  if (!on) continue;
  const { x, y } = scene.iso(tx, ty);
  minX = Math.min(minX, x - 32); maxX = Math.max(maxX, x + 32);
  minY = Math.min(minY, y - 16); maxY = Math.max(maxY, y + 26);
}
const GB = { x: Math.floor(minX - 220), y: Math.floor(minY - 200), w: 0, h: 0 };
GB.w = Math.ceil(maxX + 220) - GB.x; GB.h = Math.ceil(maxY + 200) - GB.y;
const g = scene.ground;
fs.writeFileSync(path.join(OUT, 'ground-tutorial-0.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${GB.x} ${GB.y} ${GB.w} ${GB.h}" width="${GB.w}" height="${GB.h}">` +
  `${g.waves}${g.foam}${g.landTiles}</svg>`);

// ---- Objekte der Insel ----
const PALM = { CW: 170, CH: 210, FX: 85, FY: 190 };
const props = [];
let palmNo = 0;
for (const o of scene.objs) {
  if (!o.kind || o.kind === 'dodo' || o.kind === 'girl') continue;
  if (o.kind === 'palm') {
    const [h, lean, ph] = o.args;
    const key = `palm${palmNo++}`;
    sheet(`prop-${key}`, 24, PALM, (p) => scene.palm(h, lean, ph, p));
    props.push({ kind: 'palm', key: `prop-${key}`, x: o.x, y: o.y, block: { x: 0, y: 0, r: 9 } });
  } else {
    const s = o.args[0] || 1;
    props.push({
      kind: o.kind, key: `prop-${o.kind}`, x: o.x, y: o.y, scale: s,
      block: o.kind === 'bush' ? { x: 0, y: -2, r: 24 * s } : o.kind === 'rock' ? { x: 0, y: -2, r: 17 * s } : o.kind === 'nest' ? { x: 0, y: -2, r: 15 } : null,
    });
  }
}
const PCELL = {
  bush: { CW: 76, CH: 56, FX: 38, FY: 48 }, rock: { CW: 44, CH: 30, FX: 22, FY: 24 },
  nest: { CW: 44, CH: 30, FX: 22, FY: 22 }, tuft: { CW: 18, CH: 16, FX: 9, FY: 14 },
};
for (const k of Object.keys(PCELL)) sheet(`prop-${k}`, 1, PCELL[k], () => scene[k]());

// ---- Prof. Noah: Porträt fürs Funkfenster (sprechen 24, ruhig 24, blinzeln 1) ----
const PROF = { CW: 100, CH: 100, FX: 0, FY: 0 };
const profFrame = (p, i) => {
  let o;
  if (i < 24) {                                   // sprechen: Schnauzer wippt pro Silbe, Brauen tanzen, Kopf nickt
    const k = i * 1.13;
    o = { must: i % 3 === 2 ? 0 : 1.2 + 1.1 * Math.abs(Math.sin(k * 1.7)), mustRot: 2.2 * Math.sin(k * 0.95),
      brow: 1.2 + 1.3 * Math.max(0, Math.sin(k * 0.6)), tilt: 2.2 * Math.sin(k * 0.33) };
  } else if (i < 48) {                            // ruhig: Kopf wiegt leicht
    o = { brow: 0.6, tilt: 1.2 * Math.sin(Math.PI * 2 * (i - 24) / 24) };
  } else o = { brow: 0.6, blink: true };
  return o;
};
sheet('prof', 49, PROF, (p, i) => `<rect width="100" height="100" fill="${PC.bg}"/>${portrait(profFrame(p, i))}`, '');
// Eiszeit: Anorak und Bommelmütze
sheet('profw', 49, PROF, (p, i) => `<rect width="100" height="100" fill="${PC.bg}"/>${portrait({ ...profFrame(p, i), winter: true })}`, '');
// Ivy im Funk (Entwurf C, Hand am Ohr; stil-tests/ivy-funk.cjs): gleiche Zellen wie Prof. Noah. Kein Mund-Öffnen,
// beim Sprechen nickt sie nur (0–23), ruhig wiegt der Kopf (24–47), 48 blinzeln
{ const IV = require(path.join(ST, 'ivy-funk.cjs'));
  const ivyFrame = (i) => i < 24 ? { nod: 2.2 * Math.sin(i * Math.PI / 6) } : i < 48 ? { nod: 1 * Math.sin(Math.PI * 2 * (i - 24) / 24) } : { blink: true };
  sheet('ivy', 49, PROF, (p, i) => `<rect width="100" height="100" fill="${PC.bg}"/>${IV.portrait({ v: 'C', ...ivyFrame(i) })}`, '');
  sheet('ivyw', 49, PROF, (p, i) => `<rect width="100" height="100" fill="${PC.bg}"/>${IV.portrait({ v: 'C', winter: true, ...ivyFrame(i) })}`, '');
  sheet('ivys', 49, PROF, (p, i) => `<rect width="100" height="100" fill="${PC.bg}"/>${IV.portrait({ v: 'C', summer: true, ...ivyFrame(i) })}`, ''); }   // Australien: Strohhut
// Porträts der eingestellten Forscher, eins je Aussehen (rA … rF, wie die Figuren in der Zuflucht)
{ const FP = require(path.join(ST, 'forscher-portraits.cjs'));
  // Zeilen: Stufe 0–3 der Laufbahn, 4 = Ruhestand (plan.md 3b.12b)
  sheet('rportraits', FP.IDS.length * 5, { ...PROF, C: FP.IDS.length }, (p, i) => FP.portrait(FP.IDS[i % FP.IDS.length], Math.floor(i / FP.IDS.length)), ''); }

meta.maps.tutorial = { N: scene.N, land: landTiles, bounds: GB, chunks: [{ key: 'ground-tutorial-0', ...GB }], props };

// ---- Große Karten (je Kartentyp): Boden in Stücken (1024 Weltpixel, nur Stücke mit Inhalt), Gelände-Bögen nach der
// Palette des Kartentyps, Objekte. Palmen-Arten und Objekt-Bögen sind für alle Karten gemeinsam.
const PALM_V = [[120, 16], [105, -14], [95, 12], [130, -8]];
PALM_V.forEach(([h, lean], i) => sheet(`prop-palm${'ABCD'[i]}`, 24, PALM, (p) => scene.palm(h, lean, 0, p)));
sheet('prop-lavarock', 3, vol.CELLS.lavaRock, (p, i) => vol.lavaRock(p, i));
sheet('prop-fern', 2, vol.CELLS.fern, (p, i) => vol.fern(p, i));
sheet('prop-snag', 1, vol.CELLS.snag, () => vol.snag());
sheet('prop-vent', 1, vol.CELLS.vent, () => vol.vent());
sheet('prop-baskrock', 1, vol.CELLS.baskRock, () => vol.baskRock());
sheet('prop-crevice', 1, vol.CELLS.crevice, () => vol.crevice());
sheet('tile-lava-glow', 1, terrain.CELL, () => terrain.lavaGlow());
// Hochgras-Karte (Rodrigues) und hohes Gras (Büschel in 4 Formen, grün und strohgelb)
sheet('prop-limerock', 3, grs.CELLS.limeRock, (p, i) => grs.limeRock(p, i));
sheet('prop-cave', 1, grs.CELLS.cave, () => grs.cave());
sheet('prop-pandanus', 2, grs.CELLS.pandanus, (p, i) => grs.pandanus(p, i));
sheet('prop-limebask', 1, grs.CELLS.limeBask, () => grs.limeBask());
sheet('prop-limecrevice', 1, grs.CELLS.limeCrevice, () => grs.limeCrevice());
// Ebenholzwald: Bäume, junge Bäume, Stümpfe, umgestürzte Stämme (die niedrigen Plätze des Lemurs)
sheet('prop-ebony', 3, fst.CELLS.ebony, (p, i) => fst.ebony(p, i));
for (const k of ['sapling', 'stump', 'log']) sheet(`prop-${k}`, 1, fst.CELLS[k], () => fst[k]());
// Fluss & Mangrove: Mangroven an der Mündung
sheet('prop-mangrove', 2, riv.CELLS.mangrove, (p, i) => riv.mangrove(p, i));
sheet('prop-spring', 1, riv.CELLS.spring, () => riv.spring());
for (const col of ['green', 'dry', 'reed']) sheet(`prop-tallgrass-${col}`, 4, tallgrass.CELL, (p, i) => tallgrass.clump(col, i));
// Endling-Lichtung Madagaskar: sehr hohes Savannengras, Affenbrotbäume, Tamarinden, Nestmulde, Fußabdruck des Elefantenvogels
sheet('prop-tallgrass-savanna', 4, mad.CELLS.highGrass, (p, i) => mad.highGrass(i));
sheet('prop-baobab', 2, mad.CELLS.baobab, (p, i) => mad.baobab(p, i));
sheet('prop-tamarind', 1, mad.CELLS.tamarind, () => mad.tamarind());
sheet('prop-ebnest', 1, mad.CELLS.nest, () => mad.nest());
sheet('elephantbird-print', 1, mad.CELLS.print, () => mad.print());
// Eiszeit, Mammutsteppe (plan.md 6d.8): Findlinge, Steinchen, Zwergweiden, Grasbüschel, Schneewehen, Lärchen
for (const [k, n] of [['erratic', 3], ['pebble', 2], ['willow', 2], ['steppetuft', 3], ['drift', 2], ['bigdrift', 2], ['larch', 2]]) sheet(`prop-${k}`, n, stp.CELLS[k], (p, i) => stp[k](p, i));
// Eiszeit, Felsküste (Look D Basalt): Basaltsäulen im Wasser, dunkle Felsen, Treibholz, Strandgras, Eisschollen
for (const [k, n] of [['basalt', 3], ['darkrock', 3], ['driftwood', 2], ['shoregrass', 3], ['floe', 3]]) sheet(`prop-${k}`, n, cst.CELLS[k], (p, i) => cst[k](p, i));
// Eiszeit, Schmelzwassertal (Look B2): Weidengebüsch, Wollgras, Grasbüschel
for (const [k, n] of [['vwillow', 2], ['cotton', 3], ['vtuft', 3]]) sheet(`prop-${k}`, n, vly.CELLS[k], (p, i) => vly[k](p, i));
// Eiszeit, Gletscherrand (Look C): Eisblöcke der Gletscherwand
sheet('prop-icewall', 4, glc.CELLS.icewall, (p, i) => glc.icewall(p, i));
sheet('prop-icegate', 1, glc.CELLS.icegate, () => glc.icegate());
// Eiszeit, Nadelwald (Look C Dunkle Taiga): Fichten, Beerensträucher, umgestürzte Stämme
for (const [k, n] of [['spruce', 3], ['berry', 2], ['tlog', 2]]) sheet(`prop-${k}`, n, tga.CELLS[k], (p, i) => tga[k](p, i));
// Endling-Höhle der Bärin (maps/cave.cjs, Look C2): Stalagmiten, Knochen, Schneewehen am Eingang
for (const [k, n] of [['stalagmite', 2], ['cavebone', 3], ['cavedrift', 1], ['paintstone', caveMap.PAINTS], ['paintwall', caveMap.PAINTS]]) sheet(`prop-${k}`, n, caveMap.CELLS[k], (p, i) => caveMap[k](p, i));
// Fackel und Feuerstelle der Höhlenmenschen (Bärenhöhle, Entwurf A Ast mit Fellwickel): Fackel brennt (12, Flackern) oder aus;
// Fußpunkt der Fackel = Griffende (in Ivys Hand), Feuerstelle = Mitte des Steinrings
{ const T = require(path.join(ST, 'torch.cjs'));
  const TC = { CW: 36, CH: 54, FX: 18, FY: 50 }, HC = { CW: 104, CH: 72, FX: 58, FY: 52 };
  sheet('prop-torch', 12, TC, (p) => T.torch({ p }));
  sheet('prop-torchoff', 1, TC, () => T.torch({ lit: false }));
  sheet('prop-hearth', 1, HC, () => T.hearth());
  sheet('prop-hearthlit', 12, HC, (p) => T.hearth({ lit: true, taken: true, p })); }
// Australien, Outback (Look D Roter Sandstein): Eukalyptus, Grasbaum, Boab, Termitenhügel, Sandstein, Spinifex, Totholz, Binsen, Geröll
for (const [k, n] of [['ogum', 3], ['ogumc', 3], ['grasstree', 3], ['boab', 1], ['termite', 2], ['termiteopen', 4], ['redrock', 3], ['redstack', 2], ['scrub', 3], ['spinifex', 3], ['deadlog', 2], ['otuft', 3], ['reeds', 2], ['rubble', 1], ['tower', 3], ['rockwall', 2], ['ledge', 2]]) sheet(`prop-${k}`, n, obk.CELLS[k], (p, i) => obk[k](p, i));
// Australien, Tasmanischer Regenwald (erster Entwurf): Südbuche, Baumfarn (Kronen wiegen), Bodenfarn, bemooster Fels und Stamm
for (const [k, n] of [['beech', 3], ['treefern', 3], ['fern', 3], ['mossrock', 3], ['mosslog', 2]]) sheet(`prop-${k}`, n, rfw.CELLS[k], (p, i) => rfw[k](p, i));
sheet('fx-dustdevil', 12, { CW: 90, CH: 150, FX: 45, FY: 140 }, (p) => obk.dustDevil(p));   // Staubteufel im Outback
const BLOCK = {
  ogum: () => ({ x: 0, y: 0, r: 8 }), grasstree: () => ({ x: 0, y: 0, r: 7 }), boab: () => ({ x: 0, y: -2, r: 24 }), termite: () => ({ x: 0, y: -2, r: 14 }),
  redstack: () => ({ x: 0, y: -2, r: 26 }),   // Salzbusch (scrub): kein Hindernis, Ivy geht hinein
  redrock: (s, q) => ({ x: 0, y: -2, r: [16, 22, 28][q.frame || 0] * s }), rubble: () => ({ x: 0, y: -4, r: 30 }), deadlog: () => ({ x: 0, y: -2, r: 16 }),
  palm: () => ({ x: 0, y: 0, r: 9 }), bush: (s) => ({ x: 0, y: -2, r: 24 * s }), rock: (s) => ({ x: 0, y: -2, r: 17 * s }),
  nest: () => ({ x: 0, y: -2, r: 15 }), lavarock: (s) => ({ x: 0, y: -2, r: 19 * s }), snag: () => ({ x: 0, y: 0, r: 7 }),
  baskrock: () => ({ x: 0, y: -2, r: 14 }), limebask: () => ({ x: 0, y: -2, r: 14 }),
  limerock: (s) => ({ x: 0, y: -2, r: 19 * s }), cave: () => ({ x: 0, y: -4, r: 44 }), pandanus: () => ({ x: 0, y: 0, r: 9 }),
  ebony: () => ({ x: 0, y: 0, r: 10 }), sapling: () => ({ x: 0, y: 0, r: 5 }), stump: () => ({ x: 0, y: -2, r: 15 }), log: () => ({ x: 0, y: -2, r: 18 }),
  mangrove: () => ({ x: 0, y: -2, r: 16 }), spring: () => ({ x: 0, y: -4, r: 22 }),
  baobab: () => ({ x: 0, y: -2, r: 24 }), tamarind: () => ({ x: 0, y: 0, r: 11 }),
  erratic: (s) => ({ x: 0, y: -2, r: 26 * s }), willow: () => ({ x: 0, y: -2, r: 10 }), larch: () => ({ x: 0, y: 0, r: 8 }), drift: () => ({ x: 0, y: -2, r: 22 }),
  bigdrift: () => ({ x: 0, y: -4, r: 50 }), vwillow: () => ({ x: 0, y: -2, r: 14 }),
  icegate: () => ({ x: 0, y: -4, r: 26 }),
  spruce: () => ({ x: 0, y: 0, r: 10 }), berry: () => ({ x: 0, y: -2, r: 15 }), tlog: () => ({ x: 0, y: -4, r: 26 }),
  darkrock: (s) => ({ x: 0, y: -2, r: 24 * s }), driftwood: () => ({ x: 0, y: -1, r: 16 }),
  stalagmite: (s, q) => ({ x: 0, y: -2, r: (q.frame ? 8 : 13) * s }),
  beech: () => ({ x: 0, y: 0, r: 10 }), treefern: () => ({ x: 0, y: 0, r: 8 }), mossrock: (s, q) => ({ x: 0, y: -2, r: [14, 20, 26][q.frame || 0] * s }), mosslog: () => ({ x: 0, y: -2, r: 17 }),
};
const BIOME = { outback: 'australia', billabong: 'australia', savanna: 'australia', gorge: 'australia', rainforest: 'australia' };   // Karten mit Rand, die keine Eiszeit sind (keine Winterkleidung, kein Eiswind)
function addBigMap(id, M, type = id) {
  const B = M.bounds, CH = 1024, chunks = [], P = M.palette, T = P.tops.length;
  for (let y = B.y; y < B.y + B.h; y += CH) for (let x = B.x; x < B.x + B.w; x += CH) {
    const w = Math.min(CH, B.x + B.w - x), h = Math.min(CH, B.y + B.h - y);
    const inside = M.pieces.filter((q) => q.box[2] > x - 2 && q.box[0] < x + w + 2 && q.box[3] > y - 2 && q.box[1] < y + h + 2);
    if (!inside.length) continue;
    const key = `ground-${id}-${chunks.length}`;
    // 3 px Überlappung zu den Nachbarstücken, sonst bleibt beim Skalieren eine feine Naht sichtbar
    const O = 3, X = x - O, Y = y - O, Wd = w + 2 * O, Hd = h + 2 * O;
    fs.writeFileSync(path.join(OUT, `${key}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X} ${Y} ${Wd} ${Hd}" width="${Wd}" height="${Hd}">${inside.map((q) => q.svg).join('')}</svg>`);
    chunks.push({ key, x: X, y: Y, w: Wd, h: Hd });
  }
  // Nebel (Karten ohne Meer): eigene Stücke, weich gezeichnet; dafür jedes Stück mit Rand gerendert, damit die Unschärfe
  // an den Stückgrenzen nicht ausfranst
  const fogChunks = [];
  if (M.fog && M.fog.length) for (let y = B.y; y < B.y + B.h; y += CH) for (let x = B.x; x < B.x + B.w; x += CH) {
    const w = Math.min(CH, B.x + B.w - x), h = Math.min(CH, B.y + B.h - y), M2 = 80;
    const inside = M.fog.filter((q) => q.box[2] > x - M2 && q.box[0] < x + w + M2 && q.box[3] > y - M2 && q.box[1] < y + h + M2);
    if (!inside.length) continue;
    const key = `fog-${id}-${fogChunks.length}`, O = 3, X = x - O, Y = y - O, Wd = w + 2 * O, Hd = h + 2 * O;
    fs.writeFileSync(path.join(OUT, `${key}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X} ${Y} ${Wd} ${Hd}" width="${Wd}" height="${Hd}"><defs><filter id="fb" filterUnits="userSpaceOnUse" x="${X - M2}" y="${Y - M2}" width="${Wd + 2 * M2}" height="${Hd + 2 * M2}"><feGaussianBlur stdDeviation="${M.fogBlur}"/></filter></defs><g filter="url(#fb)">${inside.map((q) => q.svg).join('')}</g></svg>`);
    fogChunks.push({ key, x: X, y: Y, w: Wd, h: Hd });
  }
  // Felswände (Höhle, maps/cave.cjs): Streifen je Diagonale als eigene Bilder, Tiefe aus der Karte
  const walls = (M.walls || []).map((q, k) => {
    const key = `wall-${id}-${k}`, [x0, y0, x1, y1] = q.box;
    fs.writeFileSync(path.join(OUT, `${key}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${x1 - x0}" height="${y1 - y0}">${q.svg}</svg>`);
    return { key, x: x0, y: y0, d: q.depth };
  });
  // Geröllwände der Höhle (je Gang eine, die Szene sperrt je Durchlauf alle bis auf einen Gang)
  const plugs = M.plugs ? Object.fromEntries(Object.entries(M.plugs).map(([pid, pl]) => [pid, { tiles: pl.tiles, walls: pl.walls.map((q, k) => {
    const key = `wall-${id}-plug-${pid}-${k}`, [x0, y0, x1, y1] = q.box;
    fs.writeFileSync(path.join(OUT, `${key}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${x1 - x0}" height="${y1 - y0}">${q.svg}</svg>`);
    return { key, x: x0, y: y0, d: q.depth };
  }) }])) : null;
  // Höhenstufe: Plateau-Kachel = Bild col*16 + left*8 + right*4 + bx*2 + by; Rampe = dir*(2T) + col*2 + side
  // Plateau- und Rampen-Kacheln hängen nur von den Farben ab: ein Bogen je Kartentyp, nicht je Insel
  const tileHigh = `tile-high-${type}`, tileRamp = `tile-ramp-${type}`;
  if (id === type) sheet(tileHigh, T * 16, terrain.CELL, (p, i) => terrain.highTile(P, i >> 4, (i >> 3) & 1, (i >> 2) & 1, (i >> 1) & 1, i & 1));
  if (id === type) sheet(tileRamp, 4 * T, terrain.CELL, (p, i) => terrain.ramp(P, Math.floor(i / (2 * T)) ? 'y' : 'x', Math.floor(i / 2) % T, i & 1));
  const high = M.highTiles.map((q) => ({ x: q.x, y: q.y, f: q.col * 16 + q.left * 8 + q.right * 4 + q.bx * 2 + q.by, ...(q.col === P.lavaTop ? { lava: 1 } : {}) }));
  const ramps = M.rampTiles.map((q) => ({ tx: q.tx, ty: q.ty, x: q.x, y: q.y, dir: q.dir, f: (q.dir === 'y' ? 2 * T : 0) + q.col * 2 + q.side }));
  const props = M.props.map((q) => ({
    kind: q.kind, key: q.kind === 'palm' ? `prop-palm${'ABCD'[q.variant]}` : q.kind === 'tallgrass' ? `prop-tallgrass-${M.tallColor}` : `prop-${q.kind}`, x: q.x, y: q.y,
    ...(q.patch ? { patch: q.patch } : {}),
    ...(q.kind === 'flowers' ? { frame: q.variant } : q.frame !== undefined ? { frame: q.frame } : {}),
    scale: q.scale, flip: q.flip, phase: q.phase, block: BLOCK[q.kind] ? BLOCK[q.kind](q.scale || 1, q) : null, ...(q.high ? { high: 1 } : {}), ...(q.near ? { near: 1 } : {}),   // Termitenhügel nah am Wasser (Ameisenigel)
    // Palmen: Kronenpunkt relativ zum Fuß (dort sitzen die Makaken; der Stamm biegt sich dorthin)
    ...(SWAY[q.kind] ? { crown: { x: (q.flip ? -1 : 1) * SWAY[q.kind](q.frame || 0)[0] * (q.scale || 1), y: SWAY[q.kind](q.frame || 0)[1] * (q.scale || 1) } } : {}),
    ...(q.kind === 'ogum' ? { crown: { x: (q.flip ? -1 : 1) * obk.GUM_PIVOT[q.frame || 0][0] * (q.scale || 1), y: obk.GUM_PIVOT[q.frame || 0][1] * (q.scale || 1) } } : {}),
    ...(q.kind === 'palm' ? { crown: { x: (q.flip ? -1 : 1) * PALM_V[q.variant][1] * (q.scale || 1), y: -PALM_V[q.variant][0] * (q.scale || 1) } } : {}),
  }));
  meta.maps[id] = { type, N: M.N, land: M.land, height: M.height, lava: M.lava, scree: M.scree, tall: M.tall, patches: M.patches, tallColor: M.tallColor, E: M.E, high, ramps, tileHigh, tileRamp,
    shallow: P.shallow, deep: P.deep, ...(P.screeLeaves ? { leaves: 1 } : {}), bounds: B, chunks, props, lift: M.lift, spots: M.spots, ...(M.flow ? { flow: M.flow } : {}), ...(M.pond ? { pond: M.pond } : {}), ...(M.lake ? { lake: M.lake, lagoon: { x: M.lagoon.x, y: M.lagoon.y } } : {}), ...(M.sea ? { sea: 1 } : {}), ...(M.snow ? { snow: M.snow } : {}),
    ...(fogChunks.length ? { edge: 'fog', fogChunks, fog: M.fogColor } : {}), ...(BIOME[type] ? { biome: BIOME[type] } : {}),
    ...(BIOME[type] === 'australia' ? { dryPal: { mud: P.tops[3], dry: P.tops[5], cliffL: P.cliffL, cliffR: P.cliffR } } : {}),   // Dürre: ausgetrocknetes Wasser (src/drought.js)
    ...(M.cave ? { cave: 1, edge: 'cave', walls, plugs } : {}) };   // Höhle: zählt wie die Eiszeit-Karten (Winterkleidung, Musik)
}
// je Kartentyp mehrere Inseln (eine je Startwert): grassland, grassland-2, … (die Lichtung nimmt eine davon)
for (const [type, mod] of [['mauritius', big], ['volcano', volcano], ['grassland', grassland], ['forest', forest], ['river', riverMap], ['madagascar', madMap], ['steppe', steppeMap], ['coast', coastMap], ['valley', valleyMap], ['glacier', glacierMap], ['taiga', taigaMap], ['cave', caveMap], ['outback', outbackMap], ['billabong', billabongMap], ['savanna', savannaMap], ['gorge', gorgeMap], ['rainforest', rainforestMap]]) {
  mod.SEEDS.forEach((seed, i) => addBigMap(i ? `${type}-${i + 1}` : type, i ? mod.make(seed) : mod, type));
}

// ---- Leben auf der Karte: Blumen (3 Arten), Schmetterlinge (3 Farben × 6 Bilder), Seevogel (8 Bilder) ----
sheet('prop-flowers', 3, amb.CELLS.flowers, (p, i) => amb.flowers(p, i));
sheet('fx-butterfly', 18, amb.CELLS.butterfly, (p, i) => amb.butterfly((i % 6) / 6, Math.floor(i / 6)));
sheet('fx-bird', 8, amb.CELLS.bird, (p) => amb.bird(p));
// Werkzeug in der Hand (Ursprung = Hand): Futterbeutel hängt an der Schnur
sheet('fx-carry-food', 1, { CW: 20, CH: 32, FX: 10, FY: 4 }, () => amb.carryFood());
// Handschaufel in der Hand (Australien): Griff in der Hand, Blatt hängt schräg nach vorn unten
sheet('fx-carry-shovel', 1, { CW: 30, CH: 34, FX: 12, FY: 6 }, () => figs.girl.trowel([0, 0], -25, false));

// ---- Tierbilder fürs HUD (Ruhe-Pose bzw. eigenes icon) ----
// Ausschnitt = genaue Umrisse der Figur (mit getBBox im Browser gemessen) plus 2 Rand; nichts wird abgeschnitten.
// Im HUD stehen alle Tiere gleich groß (Größenverhältnisse egal, siehe .roster img). Ändert sich eine Pose: neu messen.
// Varianten mit Schopf und langem Busch brauchen mehr Platz
const VARIANT_BOX = { echidna: [-47.9, -63.8, 94.5, 69], duck: [-37, -49, 64, 52], pika: [-36, -50, 66, 53], dodo: [-36, -74, 80, 83], tortoise: [-57, -54, 94, 63], mammoth: [-179.3, -167.8, 248.6, 169.9], kangaroo: [-47.8, -130.7, 135.2, 137.7] };
const ICON_BOX = { dodo: [-34, -58.6, 68, 65], tortoise: [-55.8, -49.7, 92.2, 58.7], skink: [-33, -20, 68, 25],
  flyingfox: [-16.5, -0.6, 28.1, 57.2], rail: [-47.3, -43.6, 73.4, 47.8], lemur: [-17.1, -68.1, 54.6, 72.6],
  hippo: [-68.5, -65.3, 116.7, 65.3], parrot: [-26, -58, 48, 74], elephantbird: [-60, -180, 133.9, 186.3], ebchick: [-30, -54, 50.9, 57.8],
  mammoth: [-170.7, -165.8, 238.1, 165.9], rhino: [-126.8, -126, 190.9, 126], auk: [-30, -64, 54, 68],
  deer: [-105, -185, 161, 186], smilodon: [-77.6, -95.9, 139.5, 95.9], duck: [-37, -47, 62, 50], pika: [-36, -50, 66, 53], teratorn: [-46.4, -57.2, 89.2, 58],
  bear: [-99.7, -97.3, 156.7, 97.3],   // Höhlenbärin: Endling-Karte der Eiszeit
  bearcub: [-47.8, -43.3, 69.5, 48.1],   // ihr Junges (Zuflucht, Tierbuch)
  kangaroo: [-47.3, -130.4, 123.3, 137.4],   // Riesenkänguru (Australien)
  quinkana: [-99.1, -48.6, 195.1, 56.9],   // Landkrokodil (Australien)
  megalania: [-115, -70.2, 282.2, 79.7],   // Riesenwaran (Australien)
  meiolania: [-72, -48, 142, 56],
  thylacine: [-72.2, -69.7, 138.4, 75.1],
  echidna: [-47.9, -60.3, 91.9, 65.5], parakeet: [-25.5, -34.5, 66.4, 51],
  thunderbird: [-54.7, -127.2, 128.6, 135.7] };   // Donnervogel (Australien)   // Ameisenigel (Australien)   // Beutelwolf (Australien)   // Hornschildkröte (Australien)   // Riesenwaran (Australien)   // Landkrokodil (Australien)
// Bild der Aufzuchtstation für die Tafel vor dem Freischalten (src/scenes/RefugeScene.js unlockDoor): warmes Licht, Stroh,
// Dodo-Ei, Baby und halbwüchsiges Junges nebeneinander
{ const DB = figs.dodobaby, g = (x, y, k, svg) => `<g transform="translate(${x} ${y}) scale(${k})">${svg}</g>`;
  fs.writeFileSync(path.join(OUT, 'card-nursery.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150" width="320" height="150"><defs>${DEFS}${DB.DEFS}</defs>`
    + `<rect width="320" height="150" rx="10" fill="#F4E3B4"/><circle cx="160" cy="40" r="120" fill="#FFF3D6" opacity="0.8"/>`
    + `<ellipse cx="160" cy="128" rx="150" ry="18" fill="#E2C98A"/><path d="M30 126 l8 -6 M60 130 l10 -5 M250 128 l9 -6 M280 131 l8 -4 M120 133 l9 -4 M200 134 l10 -5" stroke="#C9A65E" stroke-width="2" stroke-linecap="round"/>`
    + g(70, 128, 2.2, DB.egg(0)) + g(150, 130, 2.2, DB.babyIdle(0)) + g(245, 132, 1.9, DB.teenIdle(0)) + `</svg>`); }
// Ei des Elefantenvogels (Rückkehr-Tafel, solange es noch nicht geschlüpft ist)
fs.writeFileSync(path.join(OUT, 'icon-ebegg.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -19 28 24.6" width="28" height="24.6"><defs>${DEFS}</defs>${figs.elephantbird.egg(0, false)}</svg>`);
for (const [sp, [x, y, w, h]] of Object.entries(ICON_BOX)) {
  const box = [x - 2, y - 2, w + 4, h + 4].map((v) => +v.toFixed(1));
  const icon = (name, b = box) => fs.writeFileSync(path.join(OUT, `icon-${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}" width="${b[2]}" height="${b[3]}"><defs>${DEFS}</defs>${(figs[sp].icon || figs[sp].idle)(0)}</svg>`);
  icon(sp);
  const M = figs[sp];
  if (M.RARE) { for (const [id, v] of Object.entries(M.RARE)) { M.setLook(v.look); icon(sp + id, VARIANT_BOX[sp] || box); } M.setLook(); }
}
// ---- Zuflucht im Berg (maps/refuge.cjs): Ebenen in Stücken, Einzelbilder mit gemessenen Umrissen ----
// Umrisse misst der Browser (tools/measure-svg.cjs); gemerkt in tools/refuge-boxes.json nach Prüfsumme, gemessen wird
// nur, was neu ist (sonst dauert jeder Start ein paar Sekunden länger).
{
  const crypto = require('crypto');
  const { execFileSync } = require('child_process');
  const refuge = require(path.join(__dirname, '..', 'maps', 'refuge.cjs')).build();
  const ark = require(path.join(__dirname, '..', 'maps', 'ark.cjs')).build();   // die Arche: dieselbe Art Abschnitte
  const BOXF = path.join(__dirname, 'refuge-boxes.json');
  const old = fs.existsSync(BOXF) ? JSON.parse(fs.readFileSync(BOXF, 'utf8')) : {};
  const boxes = {}, todo = [];
  const hash = (svg) => crypto.createHash('sha1').update(svg).digest('hex').slice(0, 16);
  for (const sec of [...Object.values(refuge), ...Object.values(ark)]) for (const it of [...sec.layers, ...sec.sprites]) {
    it.h = hash(it.svg);
    if (old[it.h]) boxes[it.h] = old[it.h]; else if (!todo.some((q) => q.id === it.h)) todo.push({ id: it.h, svg: it.svg });
  }
  if (todo.length) {
    const tin = path.join(__dirname, 'measure-in.json'), tout = path.join(__dirname, 'measure-out.json');
    fs.writeFileSync(tin, JSON.stringify({ defs: DEFS, items: todo }));
    execFileSync(process.execPath, [path.join(__dirname, 'measure-svg.cjs'), tin, tout], { stdio: 'inherit' });
    Object.assign(boxes, JSON.parse(fs.readFileSync(tout, 'utf8')));
    fs.unlinkSync(tin); fs.unlinkSync(tout);
    console.log('Zuflucht: neu gemessen', todo.length);
  }
  fs.writeFileSync(BOXF, JSON.stringify(boxes));
  const PAD = 3;
  const padded = (b) => [Math.floor(b[0] - PAD), Math.floor(b[1] - PAD), Math.ceil(b[2] + 2 * PAD), Math.ceil(b[3] + 2 * PAD)];
  const file = (key, [x, y, w, h], svg) => fs.writeFileSync(path.join(OUT, `${key}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}"><defs>${DEFS}</defs>${svg}</svg>`);
  for (const [group, pre, secs] of [['refuge', 'rf', refuge], ['ark', 'ak', ark]]) {
  meta[group] = {};
  for (const [id, sec] of Object.entries(secs)) {
    // Ebenen: in Stücken zu höchstens 1024 Weltpixeln (Tablet-Speicher), 3 px Überlappung gegen Nähte
    const layers = sec.layers.map((L) => {
      const [bx, by, bw, bh] = padded(boxes[L.h]), CH = 1024, chunks = [];
      for (let y = by; y < by + bh; y += CH) for (let x = bx; x < bx + bw; x += CH) {
        const w = Math.min(CH, bx + bw - x), h = Math.min(CH, by + bh - y), O = 3;
        const key = `${pre}-${id}-${L.name}-${chunks.length}`, r = [x - O, y - O, w + 2 * O, h + 2 * O];
        file(key, r, L.svg);
        chunks.push({ key, x: r[0], y: r[1], w: r[2], h: r[3] });
      }
      return { name: L.name, chunks };
    });
    const sprites = sec.sprites.map((s, i) => {
      const key = `${pre}-${id}-s${i}`, b = padded(boxes[s.h]);
      file(key, b, s.svg);
      const { svg, h, ...rest } = s;
      return { key, x: b[0], y: b[1], w: b[2], h: b[3], ...rest };
    });
    const all = [...layers.flatMap((L) => L.chunks), ...sprites];
    const bounds = sec.bounds || (() => { const L = layers[0].chunks; const x0 = Math.min(...L.map((c) => c.x)), y0 = Math.min(...L.map((c) => c.y));
      return { x: x0, y: y0, w: Math.max(...L.map((c) => c.x + c.w)) - x0, h: Math.max(...L.map((c) => c.y + c.h)) - y0 }; })();
    const { layers: _l, sprites: _s, bounds: _b, ...data } = sec;
    meta[group][id] = { ...data, layers, sprites, bounds, n: all.length };
  }
  }
}
// Hinweise auf den Endling (plan.md 4.8, stil-tests/endling-hinweise.cjs): Bild auf der Lichtung (Fußpunkt aus dem Ausschnitt)
// und das kleine Bild für Spur-Anzeige und Lichtungskarte
{
  meta.clues = {};
  for (const H of [require(path.join(ST, 'endling-hinweise.cjs')), require(path.join(ST, 'baer-hinweise.cjs'))]) for (const c of H.CLUES) {   // Elefantenvogel, Höhlenbärin
    const b = H.BOX[c.k];
    fs.writeFileSync(path.join(OUT, `clue-${c.k}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}" width="${b[2]}" height="${b[3]}"><defs>${DEFS}</defs>${c.draw()}</svg>`);
    fs.writeFileSync(path.join(OUT, `icon-clue-${c.k}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">${H.ICONS[c.k]}</svg>`);
    meta.clues[c.k] = { box: b };
  }
}
// Bärentatze für die Vertrauens-Anzeige in der Bärenhöhle (3 Pfoten, src/caveBear.js pawHud): breiter Ballen, fünf Zehen
// im Bogen, kurze Krallen (Andre, 29. Dezember 2026: vorher Vogelfüße)
{
  const P = '#7E4E3A', toes = [[-7.6, -4.2, -28], [-4.1, -7.6, -12], [0, -8.8, 0], [4.1, -7.6, 12], [7.6, -4.2, 28]];
  let t = '';
  for (const [x, y, r] of toes) t += `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-0.7 -2.4 L0 -4.6 L0.7 -2.4 Z" fill="#4A2E22"/><ellipse cx="0" cy="0" rx="1.9" ry="2.5" fill="${P}"/></g>`;
  const pad = `<path d="M-7 2.2 C-7.4 -2.2 -3.6 -3.6 0 -3.6 C3.6 -3.6 7.4 -2.2 7 2.2 C6.6 6.4 3.4 7.6 0 6.4 C-3.4 7.6 -6.6 6.4 -7 2.2 Z" fill="${P}"/>`;
  fs.writeFileSync(path.join(OUT, 'icon-bearpaw.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><g transform="translate(12 13.4) scale(1.18)">${pad}${t}</g></svg>`);
}
// Fische (plan.md 5.7, stil-tests/fische.cjs): Seitenansicht, Blick nach links, für Blase, Fangmeldung und Fischbuch
for (const [name, svg] of require(path.join(ST, 'fische.cjs')).files()) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
// Biomwahl vor jedem Aufbruch (plan.md 6a, src/ui/biomePanel.js): Moodbild je Biom, frei (mit Tier) und gesperrt (Schloss)
for (const [name, svg] of require(path.join(ST, 'biomwahl.cjs')).files()) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
// Das weite Tal der Zuflucht (plan.md 8d.1, stil-tests/tal-panorama.cjs Entwurf D): kurzes Bild nach jeder Heimkehr
// (src/scenes/ValleyScene.js); Hintergrund, Glaswand klar und bereift, Plätze der Tiere und Tore in meta.valley
{ const V = require(path.join(ST, 'tal-panorama.cjs')).files();
  for (const [name, svg] of V.files) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
  meta.valley = V.meta; }
// Film zur Bedrohung auf dem Riesenbildschirm in der Höhle (plan.md 8d.4, stil-tests/film-inseln.cjs, src/film.js): feste Teile
{ const F = require(path.join(ST, 'film-inseln.cjs')).files();
  for (const [name, svg] of F.files) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
  meta.film = F.meta; }
// Ankunft nach dem Zeitsprung (src/scenes/JumpScene.js, stil-tests/ankunft.cjs): Nahaufnahme des Bioms mit Tier, Riss und Arche dahinter
{ const A = require(path.join(ST, 'ankunft.cjs')).files();
  for (const [name, svg] of A.files) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
  meta.arrive = A.meta; }
fs.writeFileSync(path.join(OUT, 'art.json'), JSON.stringify(meta));
// Inseln von oben für das Wolkenloch an der Reling (nur neu, wenn sich eine Insel geändert hat)
// Die Arche von der Seite für den Zeitsprung (src/scenes/JumpScene.js): die entschiedene Holz-Arche (stil-tests/arche-varianten.cjs)
{
  const AV = require(path.join(ST, 'arche-varianten.cjs'));
  fs.writeFileSync(path.join(OUT, 'ark-side.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 25 570 330" width="570" height="330"><defs>${DEFS}${AV.SKY}</defs>${AV.archeA({ balloonRings: true, armillary: true, dial: true })}</svg>`);
  // Für die Übergänge (src/scenes/TransitScene.js): Rumpf ohne Aufzug und ohne Ivy (gleicher Ausschnitt wie ark-side),
  // die Plattform einzeln (Mitte der Plattform = Mitte des Bilds) und dieselbe mit Ivy darauf
  const A = { balloonRings: true, armillary: true, dial: true, noLift: true, noIvy: true };
  fs.writeFileSync(path.join(OUT, 'ark-hull.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 25 570 330" width="570" height="330"><defs>${DEFS}${AV.SKY}</defs>${AV.archeA(A)}</svg>`);
  // Plattform: x 320–410, Boden bei y 338 (deck + 86); Bild 140 × 140 um (365, 338)
  fs.writeFileSync(path.join(OUT, 'ark-lift.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="295 268 140 140" width="140" height="140"><defs>${DEFS}</defs>${AV.liftDeck(320, 338, 90)}</svg>`);
  // Endling an Bord (Andre): beim Anlegen schaut der Elefantenvogel aus dem Laderaum, Kopf und Hals ragen am Bug über die
  // Reling. Gleicher Ausschnitt wie ark-hull, unten an der Oberkante der Reling abgeschnitten (EB_ARK: Fuß, Schnitt)
  { const [x, y, cut] = EB_ARK;
    fs.writeFileSync(path.join(OUT, 'ark-ebird.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 25 570 330" width="570" height="330"><defs>${DEFS}<clipPath id="ebcut"><rect x="40" y="25" width="570" height="${cut - 25}"/></clipPath></defs>` +
      `<g clip-path="url(#ebcut)"><g transform="translate(${x} ${y}) scale(-0.8 0.8)">${figs.elephantbird.pose({ shadow: false, head: [-14, -24], hrot: -20 })}</g></g></svg>`); }
  fs.writeFileSync(path.join(OUT, 'ark-lift-ivy.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="295 268 140 140" width="140" height="140"><defs>${DEFS}</defs>${AV.liftDeck(320, 338, 90)}${AV.ivy(372, 330)}</svg>`);
  // dieselben in Wintersachen (Eiszeit)
  figs.girl.WINTER.look = figs.girl.WINTER_LOOKS[figs.girl.WINTER_PICK];
  fs.writeFileSync(path.join(OUT, 'ark-sidew.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 25 570 330" width="570" height="330"><defs>${DEFS}${AV.SKY}</defs>${AV.archeA({ balloonRings: true, armillary: true, dial: true })}</svg>`);
  fs.writeFileSync(path.join(OUT, 'ark-lift-ivyw.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="295 268 140 140" width="140" height="140"><defs>${DEFS}</defs>${AV.liftDeck(320, 338, 90)}${AV.ivy(372, 330)}</svg>`);
  figs.girl.WINTER.look = null;
}
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'make-views.cjs')], { stdio: 'inherit' });
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'build-scan.cjs')], { stdio: 'inherit' });   // Arm-Scan (plan.md 8d.5)
console.log('Grafiken gebaut:', Object.keys(meta.sheets).length, 'Bögen,', props.length, 'Objekte');
