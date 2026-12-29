// Angeln (plan.md 5.7), eine Nebensache: auf jeder Lichtung gibt es Fische. Mechanik wie im Zoo-Spiel: Schatten im Wasser,
// groß (ein Fisch) oder klein (Schwarm aus 2–3); der Schatten verrät nur die Größe. Art und Seltenheit werden erst beim
// Fang gewürfelt (Andre, 9. Dezember 2026), eine Meldung zeigt Name und Seltenheit (src/ui/fishToast.js). Keine Geschicklichkeit: Ivy wirft die Blasenangel (Werkzeug „rod“)
// zum nächsten Schatten aus, ein Fisch schwimmt zur Köderkapsel, die Pose zuckt, „!“, dann hat man BITE_T Sekunden;
// zu spät heißt nur: der Fisch ist weg. Beißt er, umhüllt ihn eine Wasserblase und Ivy holt sie ein.
// Häufige Fische (heutige Arten) werden vermessen (Größe, Rekord) und freigelassen. Seltene und sehr seltene (ausgestorbene)
// nimmt Ivy mit: ihre Blase schwebt hinter ihr her und fährt mit dem Aufzug nach oben (Aquarium der Arche, ohne Grenze,
// später das große Aquarium in der Zuflucht). Fische sind endlich: jede Lichtung hat SHADOWS Schatten, es kommt nichts nach.
// Kein Müll. Wissen: erster Fang einer Art +1, selten +2, sehr selten +4 (src/collection.js, fishResult).
// Fisch-Pool je Gewässer: Fluss (Kacheln mit Strömung, isl.flow) oder Meer/Lagune (alles andere Wasser).
// Schatten, Schnur und Blasen mit Flächen gezeichnet; den Fisch in der Blase zeigt ein Bild (fish-<id>, stil-tests/fische.cjs).
// Je Schatten nur ein Fang (Andre, 9. Dezember 2026), auch ein Schwarm; verpasst ist der Platz leer. Mitgenommene Fische
// steigen in ihrer Blase langsam zur Arche hinauf (keine Kette mehr über Ivys Kopf).
import { t as t2 } from './text.js';
import { sfx } from './sound.js';

export const REACH = 175;                // so weit wirft Ivy (Weltpixel, Abstand zum Schatten)
export const BITE_T = 2.8;               // so lange zuckt die Pose, bevor der Fisch weg ist
const CAST_T = 0.55;                     // Flug der Pose
const WAIT = [1.4, 3.6];                 // bis ein Fisch beißt (Sekunden)
const REEL_T = 1.0;                      // Blase kommt zu Ivy
const SHOW_T = 1.5;                      // Ivy hält die Blase hoch (vermessen)
const SHADOWS = [3, 5];                  // Schatten je Lichtung
// Köderzeit (Andre, 20. Dezember 2026): solange ein Landkrokodil wild auf der Lichtung ist, sind alle Fische häufig (also Köder,
// ein Fang gibt 2, ClearingScene BAIT_NEU, mit ?alt 3). Nur als Notlösung (Dingos haben alles geklaut): hat Ivy keinen Köder mehr, liegt
// keiner an Land und ist kein Schatten mehr im Wasser, kommt nach RESPAWN_T einer nach. Tiefwasser-Schatten (Watfährte) bleiben wie sie sind.
const RESPAWN_T = 20;
const BIG_SHARE = 0.45;                  // so viele Schatten sind groß (ein Fisch), die anderen Schwärme
const RARITY = { common: 82, rare: 15, veryRare: 3 };
// Watfährte (Landkrokodil): Tiefwasser-Schatten weit draußen, Ivy watet hinein; dort öfter seltene, ab Stufe III auch der Tiefenfisch
const DEEP_RARITY = { common: 50, rare: 38, veryRare: 12 }, DEEP_FISH = 0.3, DEEP_D = [3, 7], WADE_V = 55;   // Gewichte; fehlt eine Stufe im Pool (Schwärme haben kein „sehr selten“), eine Stufe tiefer

// Arten: pool (reef = Meer und Lagune, river = Fluss; Eiszeit: iceRiver = Süßwasser, iceSea = Meer der Felsküste), tier, big (großer Schatten, allein) oder Schwarm, cm (Größe),
// col/colD: Farbe des Umrisses in der Blase. Fische aus plan.md 5.7 (Spielspaß vor Genauigkeit).
export const TIERS = ['common', 'rare', 'veryRare'];
export const FISH = {
  parrotfish: { pool: 'reef', tier: 'common', big: true, cm: [25, 60], col: 0x4FB3A0, colD: 0x2E7C74 },
  surgeonfish: { pool: 'reef', tier: 'common', big: false, cm: [15, 35], col: 0x4F8FD6, colD: 0x2D5479 },
  damselfish: { pool: 'reef', tier: 'common', big: false, cm: [5, 12], col: 0xE8B84E, colD: 0xC89436 },
  coelacanth: { pool: 'reef', tier: 'rare', big: true, cm: [120, 190], col: 0x3F6E9A, colD: 0x2D5479, extinct: true },
  dapedium: { pool: 'reef', tier: 'rare', big: false, cm: [20, 40], col: 0x6A7FA8, colD: 0x46597E, extinct: true },   // Schuppenfisch der Jurazeit
  eel: { pool: 'river', tier: 'common', big: true, cm: [40, 110], col: 0x6E7A5A, colD: 0x4E5A3E, long: true },
  goby: { pool: 'river', tier: 'common', big: false, cm: [4, 10], col: 0xB9A27A, colD: 0x8E7A56 },
  lungfish: { pool: 'river', tier: 'rare', big: true, cm: [80, 140], col: 0x7A6A55, colD: 0x56493A, extinct: true },
  bothriolepis: { pool: 'river', tier: 'rare', big: false, cm: [20, 35], col: 0x9A8A62, colD: 0x6E6244, extinct: true },   // Panzerfisch
  // super selten (Andre, 9. Dezember 2026: 2 je Biom, je Meer und Fluss), nur aus großen Schatten
  helicoprion: { pool: 'reef', tier: 'veryRare', big: true, cm: [240, 340], col: 0x5E7F96, colD: 0x3F5E74, extinct: true },   // Kreissägenhai
  hyneria: { pool: 'river', tier: 'veryRare', big: true, cm: [200, 290], col: 0x6E7A4E, colD: 0x4E5A38, extinct: true },
  // Eiszeit (Andre, 11. Dezember 2026, stil-tests/fische.cjs eis): je Gewässer 2 häufig, 2 selten, 1 sehr selten
  arcticChar: { pool: 'iceRiver', tier: 'common', big: true, cm: [30, 70], col: 0x6E7E5A, colD: 0x4E5E40 },          // Seesaibling
  grayling: { pool: 'iceRiver', tier: 'common', big: false, cm: [20, 40], col: 0xA9B2B8, colD: 0x6E7A84 },           // Äsche
  sturgeon: { pool: 'iceRiver', tier: 'rare', big: true, cm: [120, 200], col: 0x7E7A6A, colD: 0x5E5A4E, extinct: true },   // Ur-Stör
  kilch: { pool: 'iceRiver', tier: 'rare', big: false, cm: [20, 30], col: 0xC9D4DA, colD: 0x7E98AE, extinct: true },        // Renke, seit ~1970 ausgestorben
  saberSalmon: { pool: 'iceRiver', tier: 'veryRare', big: true, cm: [200, 270], col: 0xB8584A, colD: 0x4E5A3E, extinct: true },   // Säbelzahnlachs
  cod: { pool: 'iceSea', tier: 'common', big: true, cm: [50, 120], col: 0x9A8E62, colD: 0x6E6544 },                  // Kabeljau
  herring: { pool: 'iceSea', tier: 'common', big: false, cm: [20, 35], col: 0xC9D6DC, colD: 0x3E7A86 },              // Hering
  chimaera: { pool: 'iceSea', tier: 'rare', big: true, cm: [80, 120], col: 0xA8A08E, colD: 0x7A6E5A, extinct: true },   // Seekatze (uralte Familie)
  icefish: { pool: 'iceSea', tier: 'rare', big: false, cm: [25, 45], col: 0xDCE6EA, colD: 0xB4C4CC, extinct: true },    // Eisfisch (Spielspaß vor Genauigkeit)
  // Australien, Wasserloch im Outback (Andre, 19. Dezember 2026): häufige Fische werden Köderfische fürs Landkrokodil
  barramundi: { pool: 'outback', tier: 'common', big: true, cm: [50, 110], col: 0xB4BEBA, colD: 0x6E7E78 },
  rainbowfish: { pool: 'outback', tier: 'common', big: false, cm: [6, 12], col: 0xE8884A, colD: 0x4F7FC6 },              // Regenbogenfisch
  saratoga: { pool: 'outback', tier: 'rare', big: true, cm: [60, 100], col: 0xB89A62, colD: 0x5E5236 },                  // Knochenzüngler
  gogonasus: { pool: 'outback', tier: 'rare', big: false, cm: [30, 45], col: 0xC9A04E, colD: 0x3A6E8E, extinct: true },  // kleiner Quastenflosser
  dunkleosteus: { pool: 'outback', tier: 'veryRare', big: true, cm: [250, 350], col: 0x5E6E7A, colD: 0x3F4E5A, extinct: true },   // Panzerfisch-Jungtier (Spielspaß vor Genauigkeit)
  megalodon: { pool: 'iceSea', tier: 'veryRare', big: true, cm: [250, 350], col: 0x7A8A8E, colD: 0x56656A, extinct: true },   // Megalodon-Jungtier
  // Tiefenfische (Arten-Bonus Watfährte des Landkrokodils, Stufe III; Andre, 19. Dezember 2026): je Gewässer einer, beißen nur in Tiefwasser-Schatten
  oarfish: { pool: 'reef', tier: 'veryRare', big: true, deep: true, cm: [300, 500], col: 0xD6DEE4, colD: 0xD84A4A },          // Riemenfisch
  arapaima: { pool: 'river', tier: 'veryRare', big: true, deep: true, cm: [200, 300], col: 0x7E8466, colD: 0xC24A3A },
  taimen: { pool: 'iceRiver', tier: 'veryRare', big: true, deep: true, cm: [130, 200], col: 0x9A8E72, colD: 0xC2603E },        // Riesenhuchen
  greenlandShark: { pool: 'iceSea', tier: 'veryRare', big: true, deep: true, cm: [300, 500], col: 0x6E6860, colD: 0x4E4A44 },  // Grönlandhai
  groper: { pool: 'outback', tier: 'veryRare', big: true, deep: true, cm: [180, 270], col: 0xC9A85A, colD: 0x3E3A30 },        // Riesenzackenbarsch
};
// Seltenheitsfarben wie überall: normal grün, selten blau, episch (sehr selten) lila
const TIER_COL = { common: 0x4FAE5E, rare: 0x4F8FD6, veryRare: 0x9A6FD0 };
export const TIER_HEX = { common: '#4FAE5E', rare: '#4F8FD6', veryRare: '#9A6FD0' };
export const keeps = (id) => FISH[id].tier !== 'common';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
function rollTier(T = RARITY) {
  let r = Math.random() * (T.common + T.rare + T.veryRare);
  for (const k of ['common', 'rare', 'veryRare']) if ((r -= T[k]) < 0) return k;
  return 'common';
}
// Beim Fang: erst die Seltenheit, dann eine Art des Pools in der Größe des Schattens; gibt es keine, eine Stufe tiefer
// deep: Tiefwasser-Schatten (bessere Seltenheit), deepFish: Watfährte III, dann beißt manchmal der Tiefenfisch des Gewässers
export function rollCatch(pool, big, deep = false, deepFish = false, common = false) {
  const df = deepFish && Object.keys(FISH).find((id) => FISH[id].deep && FISH[id].pool === pool);
  if (deep && df && Math.random() < DEEP_FISH) return df;
  const of = (tr) => Object.keys(FISH).filter((id) => FISH[id].pool === pool && FISH[id].tier === tr && FISH[id].big === big && !FISH[id].deep);
  let k = common ? 0 : TIERS.indexOf(rollTier(deep ? DEEP_RARITY : RARITY));
  while (k > 0 && !of(TIERS[k]).length) k--;
  const list = of(TIERS[k]);
  return list.length ? pick(list) : pick(Object.keys(FISH).filter((id) => FISH[id].pool === pool && FISH[id].tier === 'common' && !FISH[id].deep));
}
const sizeOf = (id) => Math.round(rnd(...FISH[id].cm));

export class Fishing {
  // scene: ClearingScene (onLand, walkable, inLift, girl, time_); CS: Figurengröße
  constructor(scene, CS) {
    this.s = scene;
    this.CS = CS;
    this.shadows = [];
    this.kept = [];                      // mitgenommene Blasen { id, cm, x, y }
    this.caught = [];                    // alle Fänge dieser Lichtung { id, cm, kept }
    this.state = null;                   // null | cast | wait | bite | reel | show | miss
    this.g = scene.add.graphics().setDepth(-9.5e4);       // Schatten (über dem Boden, unter allem anderen)
    this.fx = scene.add.graphics().setDepth(9.03e4);      // Schnur, Pose, Wasser der Blasen
    this.fxTop = scene.add.graphics().setDepth(9.032e4);  // Rand und Glanz der Blasen (über dem Fischbild)
    this.imgs = [];                                        // Fischbilder in den Blasen (Vorrat)
    this.tags = [];
    this.place();
  }

  // Schatten verteilen: Wasserkacheln knapp vor dem Ufer (keine Landkachel direkt daneben, sonst liegt der Schatten unter der
  // Uferkante; ein begehbares Landstück in 2–3 Kacheln), nicht an der Plattform,
  // mit Abstand zueinander
  place() {
    const s = this.s, N = s.N, land = s.land;
    const isl = s.isl, river = new Set((isl.flow || []).map((f) => `${f.x},${f.y}`));
    // Eiszeit-Karten: nur der Teich (Süßwasser wie der Fluss) bzw. das Meer der Felsküste (isl.sea)
    const pond = isl.edge ? new Set((isl.pond || []).map(([a, b]) => a * 1000 + b)) : null;   // auch Australien: nur echte Wasserkacheln (der Randgürtel ist kein Land, aber auch kein Wasser; in der Savanne lag dort ein Fisch)
    const at = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
    const holes = isl.biome === 'australia' && isl.spots ? (isl.spots.waters || (isl.spots.water ? [isl.spots.water] : null)) : null;   // Billabong: 3 Stellen im Altarm
    const cands = [], okW = new Set();   // okW: Wasserkacheln, auf denen Schatten liegen dürfen (für die Tiefwasser-Schatten)
    for (let tx = 1; tx < N - 1; tx++) for (let ty = 1; ty < N - 1; ty++) {   // Rand ausgelassen (Nachbarn immer gültig)
      if (land[tx * N + ty] === 1 || (pond && !pond.has(tx * 1000 + ty))) continue;
      if (s.ducks && s.ducks.isLake(tx, ty)) continue;
      if (holes && !holes.some((h) => Math.hypot(at(tx, ty).x - h.x, (at(tx, ty).y - h.y) * 2) <= 300)) continue;   // Outback: nur im Wasserloch (nicht im Dunst am Rand)   // zugefrorener See (src/duck.js): dort kein Fisch zu sehen
      const p = at(tx, ty);
      if (s.inLift(p, 2.2)) continue;
      okW.add(tx * N + ty);
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
      const inRiver = river.has(`${p.x},${p.y}`);   // der Fluss ist schmal: dort auch direkt am Ufer
      if (!inRiver && dirs.some(([dx, dy]) => land[(tx + dx) * N + ty + dy] === 1)) continue;
      let shore = null;
      for (let r = inRiver ? 1 : 2; r <= 3 && !shore; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]]) {
        const i = tx + dx, j = ty + dy;
        if (i < 0 || j < 0 || i >= N || j >= N || land[i * N + j] !== 1) continue;
        const q = at(i, j);
        if (s.walkable(q.x, q.y)) { shore = q; break; }
      }
      if (shore) cands.push({ ...p, shore, pool: isl.biome === 'australia' ? 'outback' : isl.edge ? (inRiver || !isl.sea ? 'iceRiver' : 'iceSea') : inRiver ? 'river' : 'reef' });
    }
    const n = SHADOWS[0] + Math.floor(Math.random() * (SHADOWS[1] - SHADOWS[0] + 1));
    // Tiefwasser-Schatten zuerst (im kleinen Wasserloch des Outbacks nahm sonst der normale Schatten die Mitte), die anderen mit Abstand dazu
    const deep = this.deepPlaces(okW, [], river);
    const chosen = [];
    for (let k = 0; k < 60 && chosen.length < n && cands.length; k++) {
      const c = cands.splice(Math.floor(Math.random() * cands.length), 1)[0];
      if (chosen.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 220) || deep.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 120)) continue;
      chosen.push(c);
    }
    // Riesenalke (src/auk.js): je Alk ein Schatten mehr in seiner Nähe (nicht direkt vor ihm, sonst verscheucht Ivy ihn beim Angeln), damit es für alle reicht (Fische sind endlich)
    for (const a of s.animals.filter((x) => x.sp === 'auk')) {
      const near = cands.filter((c) => { const d = Math.hypot(c.x - a.x, c.y - a.y); return d > 170 && d < 330; }).filter((c) => !chosen.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 120));
      if (near.length) { const c = near[Math.floor(Math.random() * near.length)]; chosen.push(c); cands.splice(cands.indexOf(c), 1); }
    }
    for (const c of chosen) {
      const big = Math.random() < BIG_SHARE, m = big ? 1 : 2 + Math.floor(Math.random() * 2);   // m: Fische im Bild; gefangen wird einer
      this.shadows.push({ home: { x: c.x, y: c.y }, x: c.x, y: c.y, pool: c.pool, big, n: 1,
        dir: Math.random() * Math.PI * 2, goal: null, t: 0, alpha: 0, gone: false,
        mates: big ? [] : Array.from({ length: m }, (_, i) => ({ a: (i / m) * Math.PI * 2, r: 9 + i * 3 })) });
    }
    for (const c of deep) this.shadows.push({ home: { x: c.x, y: c.y }, x: c.x, y: c.y, pool: c.pool, big: true, n: 1, deep: true, shore: c.shore, wadeTo: c.wade,
      dir: Math.random() * Math.PI * 2, goal: null, t: 0, alpha: 0, gone: false, mates: [] });
  }
  // Watfährte (Landkrokodil): Tiefwasser-Schatten möglichst weit draußen (DEEP_D Kacheln vom begehbaren Ufer). Kürzester Weg übers
  // Wasser vom Ufer (Suche in Kacheln): Ivy steht am Ufer, watet auf ihm hinein, bis noch gut 3 Kacheln zum Schatten fehlen
  deepPlaces(okW, chosen, river) {
    const s = this.s, n = (s.deep && s.deep.n) || 0;
    if (!n) return [];
    const N = s.N, land = s.land, isl = s.isl, at = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
    const D = new Map(), from = new Map(), q = [];
    for (let tx = 1; tx < N - 1; tx++) for (let ty = 1; ty < N - 1; ty++) {
      if (land[tx * N + ty] !== 1) continue;
      const p = at(tx, ty);
      if (!s.walkable(p.x, p.y) || s.inLift(p, 2.2)) continue;
      D.set(tx * N + ty, 0); from.set(tx * N + ty, -1); q.push(tx * N + ty);
    }
    for (let h = 0; h < q.length; h++) {
      const c = q[h], tx = Math.floor(c / N), ty = c % N;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = tx + dx, j = ty + dy, k = i * N + j;
        if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1 || D.has(k) || land[k] === 1) continue;
        D.set(k, D.get(c) + 1); from.set(k, c); q.push(k);
      }
    }
    const far = [...okW].filter((k) => D.get(k) >= DEEP_D[0]);
    if (!far.length) return [];
    const top = Math.min(DEEP_D[1], Math.max(...far.map((k) => D.get(k))));
    const pool = far.filter((k) => D.get(k) >= Math.min(top, 5) && D.get(k) <= DEEP_D[1]), out = [];
    for (let tries = 0; tries < 40 && out.length < n && pool.length; tries++) {
      const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], p = at(Math.floor(k / N), k % N);
      if ([...chosen, ...out].some((o) => Math.hypot(o.x - p.x, o.y - p.y) < 160)) continue;
      const chain = [k];
      while (from.get(chain[chain.length - 1]) >= 0) chain.push(from.get(chain[chain.length - 1]));
      const L = chain.length - 1, sk = chain[L], wk = chain[Math.max(1, L - Math.max(1, D.get(k) - 3))];   // Ufer (Land) und Watpunkt
      const sp = at(Math.floor(sk / N), sk % N), wp = at(Math.floor(wk / N), wk % N), inRiver = river.has(`${p.x},${p.y}`);
      out.push({ ...p, shore: sp, wade: wp, pool: isl.biome === 'australia' ? 'outback' : isl.edge ? (inRiver || !isl.sea ? 'iceRiver' : 'iceSea') : inRiver ? 'river' : 'reef' });
    }
    return out;
  }

  // nächster Schatten in Wurfweite (Ivy muss an Land stehen)
  near(g) {
    if (this.state || !this.s.onLand(g.x, g.y)) return null;
    let best = null, bd = REACH;
    for (const sh of this.shadows) {
      if (sh.gone || !sh.n) continue;
      if (sh.deep) { if (Math.hypot(sh.shore.x - g.x, (sh.shore.y - g.y) * 1.4) < 80) return sh; continue; }   // Tiefwasser: am Ufer davor, dann watet Ivy hinein
      const d = Math.hypot(sh.x - g.x, (sh.y - g.y) * 1.4);
      if (d < bd) { bd = d; best = sh; }
    }
    return best;
  }
  busy() { return !!this.state; }
  wading() { return !!this.wade; }
  // so tief steht Ivy beim Waten im Wasser (Weltpixel, bis zu den Knien)
  sink() { return this.wade ? this.wade.k * 20 * this.CS / 0.8 : 0; }
  // Aktionskarte: was E gerade tut
  action() {
    if (this.state === 'bite') return { label: 'actReel', active: true, icon: 'rod' };
    if (this.state === 'cast' || this.state === 'wait') return { label: 'actFishWait', active: false, icon: 'rod' };
    if (this.state) return null;
    return this.near(this.s.girl) ? { label: 'actCast', active: true, icon: 'rod' } : { label: 'actNoFish', active: false, icon: 'rod' };
  }

  // E gedrückt: auswerfen oder (wenn es zuckt) einholen
  press() {
    const g = this.s.girl;
    if (this.state === 'bite') { this.state = 'reel'; this.t = 0; sfx('splash_big', { vol: 0.7, detune: (Math.random() - 0.5) * 200 }); sfx('line_reel', { group: 'line' });   // Fisch hängt: großer Platscher, Rolle rattert
      this.bubbleFrom = { x: this.bob.x, y: this.bob.y }; return true; }
    if (this.state) return false;
    const sh = this.near(g);
    if (!sh) return false;
    if (sh.deep) { this.wade = { from: { x: g.x, y: g.y }, to: sh.wadeTo, k: 0 }; this.sh = sh; this.state = 'wadeIn'; this.t = 0; sfx('splash', { vol: 0.35, detune: -300 }); return true; }
    return this.castAt(sh);
  }
  castAt(sh) {
    const g = this.s.girl;
    // Pose landet ein Stück vor dem Schatten (auf Ivys Seite), im Wasser
    const d = Math.hypot(sh.x - g.x, sh.y - g.y) || 1;
    let bx = sh.x - (sh.x - g.x) / d * 16, by = sh.y - (sh.y - g.y) / d * 8;
    if (this.s.onLand(bx, by)) { bx = sh.x; by = sh.y; }
    this.sh = sh;
    this.bob = { x: bx, y: by, from: this.tip() };
    this.state = 'cast'; this.t = 0;
    sfx('line_cast', { group: 'line' });
    g.back = by < g.y - 4; g.mirror = g.back ? bx > g.x : bx < g.x;
    return true;
  }
  // Ivy bewegt sich: Schnur einholen (vor dem Biss verliert man nichts; beim Zucken ist der Fisch dann weg)
  cancel() {
    if (!this.state || this.state === 'reel' || this.state === 'show' || this.state === 'wadeOut') return;
    if (this.state === 'bite') this.lose();
    this.rest();
  }
  // Angeln vorbei: im Wasser watet Ivy erst zurück ans Ufer
  rest() {
    this.state = this.wade ? 'wadeOut' : null; this.t = 0; this.sh = null; this.bob = null; this.cur = null;
  }
  lose() {
    const sh = this.sh;
    sh.n--;
    if (sh.mates.length) sh.mates.pop();
    sh.flee = 1.2;                       // der Schatten huscht kurz weg
    this.tag(t2('fishGone'), this.bob.x, this.bob.y - 10, '#2C3A44');
  }

  // Spitze der Angel: in den Angel-Bildern (girl-fish*, Pose B) steht sie je Bild im Bogen (tips), sonst schräg aus der Hand
  tip() {
    const g = this.s.girl, CS = this.CS, side = g.back ? (g.mirror ? 1 : -1) : (g.mirror ? -1 : 1);
    const sh = this.s.S[`girl-${g.anim}`], tp = sh && sh.tips && sh.tips[((Math.floor(g.frame) % sh.N) + sh.N) % sh.N];
    const y = g.y + this.sink();   // beim Waten steht sie tiefer
    if (tp) return { x: g.x + (g.mirror ? -tp[0] : tp[0]) * CS, y: y + tp[1] * CS, sprite: true, side };
    return { x: g.x + side * 30 * CS, y: y - (g.back ? 70 : 66) * CS, hand: { x: g.x + side * 9 * CS, y: y - 38 * CS }, side };
  }

  // Ivys Bild beim Angeln (aus idleGirl, nur wenn sie steht): Auswerfen und Einholen einmal, Warten und Biss als Schleife,
  // beim Zeigen bleibt die Angel oben. false: kein Angeln, sie steht normal
  pose(g, dt) {
    const st = this.state;
    if (!st) return false;
    const B = g.back ? 'Back' : '', set = (a) => { if (g.anim !== a) { g.anim = a; g.frame = 0; } };
    if (st === 'wadeIn' || st === 'wadeOut') { set('walk' + B); g.frame = (this.wade.walk || 0) / 3.2; return true; }
    if (st === 'cast') { set('fishCast' + B); g.frame = Math.min(13, this.t * 25); }
    else if (st === 'reel') { set('fishReel' + B); g.frame = Math.min(23, this.t / REEL_T * 24); }
    else if (st === 'show') { set('fishReel' + B); g.frame = 23; }
    else if (st === 'bite') { set('fishBite' + B); g.frame += dt * 25; }
    else { set('fishWait' + B); g.frame += dt * 25; }
    return true;
  }

  update(dt, held) {
    const s = this.s;
    // Schatten ziehen langsam um ihren Platz, nur im Wasser; frisch eingeblendet
    // Notlösung in der Köderzeit: ohne Köder (bei Ivy und an Land) und ohne Schatten im Wasser kommt ein Fisch nach
    const stuck = this.baitTime() && !s.bait && !(s.fruits || []).some((f) => f.fish) && !this.shadows.some((o) => !o.gone && !o.deep);
    if (!stuck) this.refillT = RESPAWN_T; else this.refillT = (this.refillT ?? RESPAWN_T) - dt;
    const refill = stuck && this.refillT <= 0 ? this.shadows.find((o) => o.gone && !o.deep && o.alpha <= 0 && this.sh !== o) : null;
    for (const sh of this.shadows) {
      sh.alpha = Math.min(sh.gone ? 0 : 1, sh.alpha + dt * (sh.gone ? -1 : 0.8));
      if (sh === refill) {   // neuer Schatten an seinem alten Platz, blendet ein
        this.refillT = RESPAWN_T;
        const big = Math.random() < BIG_SHARE, m = big ? 1 : 2 + Math.floor(Math.random() * 2);
        Object.assign(sh, { x: sh.home.x, y: sh.home.y, big, n: 1, gone: false, flee: 0, goal: null,
          mates: big ? [] : Array.from({ length: m }, (_, i) => ({ a: (i / m) * Math.PI * 2, r: 9 + i * 3 })) });
      }
      if (sh.gone) continue;
      if (this.sh === sh && (this.state === 'wait' || this.state === 'bite')) {
        // zur Pose schwimmen und dort bleiben
        const vx = this.bob.x - sh.x, vy = this.bob.y - sh.y, d = Math.hypot(vx, vy);
        if (d > 3) { sh.x += vx / d * Math.min(d, 22 * dt); sh.y += vy / d * Math.min(d, 22 * dt); sh.dir = Math.atan2(vy, vx); }
        continue;
      }
      if (sh.flee > 0) {
        sh.flee -= dt;
        const vx = sh.x - s.girl.x, vy = sh.y - s.girl.y, d = Math.hypot(vx, vy) || 1;
        const nx = sh.x + vx / d * 60 * dt, ny = sh.y + vy / d * 30 * dt;
        if (!s.onLand(nx, ny) && Math.hypot(nx - sh.home.x, ny - sh.home.y) < 70) { sh.x = nx; sh.y = ny; sh.dir = Math.atan2(vy, vx); }
        if (!sh.n && sh.flee <= 0) sh.gone = true;
        continue;
      }
      if (!sh.n) { sh.gone = true; continue; }
      if (!sh.goal || Math.hypot(sh.goal.x - sh.x, sh.goal.y - sh.y) < 3) {
        for (let k = 0; k < 6; k++) {
          const a = Math.random() * Math.PI * 2, r = rnd(8, 34), q = { x: sh.home.x + Math.cos(a) * r, y: sh.home.y + Math.sin(a) * r * 0.5 };
          if (!s.onLand(q.x, q.y)) { sh.goal = q; break; }
        }
        if (!sh.goal) sh.goal = { ...sh.home };
      }
      const vx = sh.goal.x - sh.x, vy = sh.goal.y - sh.y, d = Math.hypot(vx, vy) || 1, v = sh.big ? 9 : 14;
      sh.x += vx / d * v * dt; sh.y += vy / d * v * dt;
      const want = Math.atan2(vy, vx);
      sh.dir += Math.atan2(Math.sin(want - sh.dir), Math.cos(want - sh.dir)) * Math.min(1, dt * 3);
      for (const m of sh.mates) m.a += dt * 1.6;
    }
    // Ablauf
    if (this.state) this.t += dt;
    // Platscher (Töne aus dem Zoo-Spiel): Pose fällt ins Wasser (klein, hell), Biss, Fisch entwischt
    if (this.state === 'cast' && this.t >= CAST_T) { this.state = 'wait'; this.t = 0; this.waitFor = rnd(...WAIT); sfx('splash', { vol: 0.45, detune: 500 }); }
    else if (this.state === 'wait' && this.t >= this.waitFor && Math.hypot(this.sh.x - this.bob.x, this.sh.y - this.bob.y) < 6) {
      this.state = 'bite'; this.t = 0; sfx('splash', { vol: 0.8 });
    } else if (this.state === 'bite' && this.t >= BITE_T) { this.lose(); this.state = 'miss'; this.t = 0; sfx('splash', { vol: 0.5, detune: 300 }); }
    else if (this.state === 'miss' && this.t >= 0.4) this.rest();
    else if (this.state === 'wadeIn' || this.state === 'wadeOut') this.wadeStep(dt);
    else if (this.state === 'reel' && this.t >= REEL_T) this.land();
    else if (this.state === 'show' && this.t >= SHOW_T) this.finish();
    // Nicht mehr in der Hand: Schnur ist weg
    if (held !== 'rod' && this.state && this.state !== 'reel' && this.state !== 'show') this.cancel();
    // mitgenommene Blasen steigen langsam zur Arche hinauf (schaukeln leicht), bis sie oben aus dem Bild sind
    const top = s.cameras.main.worldView.y;
    // Abheben: kurz schweben, dann immer schneller senkrecht hinauf (zur Arche über den Wolken), dabei kleiner
    for (const b of this.kept) {
      b.t += dt; b.ph = (b.ph || 0) + dt * 2;
      const go = Math.max(0, b.t - 0.45);
      b.v = go ? Math.min(900, 30 + 360 * go * go) : 0;
      b.y -= b.v * dt; b.x += (go ? 0 : Math.sin(b.t * 6) * 6 * dt);
      b.r = 11 * Math.max(0.45, 1 - go * 0.45);
      if (b.v > 80 && Math.random() < dt * 30) (this.sparks = this.sparks || []).push({ x: b.x + (Math.random() - 0.5) * b.r, y: b.y + b.r, t: 0 });
    }
    this.kept = this.kept.filter((b) => b.y > top - 60 && b.t < 8);
    if (this.sparks) { for (const p of this.sparks) { p.t += dt; p.y += 20 * dt; } this.sparks = this.sparks.filter((p) => p.t < 0.6); }
    for (const tg of this.tags) { tg.t += dt; tg.obj.setY(tg.y - tg.t * 14).setAlpha(tg.t > 1.4 ? Math.max(0, 1 - (tg.t - 1.4) / 0.4) : 1); }
    this.tags = this.tags.filter((tg) => { if (tg.t < 1.8) return true; tg.obj.destroy(); return false; });
  }

  // Köderzeit: ein Landkrokodil ist noch wild auf der Lichtung
  baitTime() { const c = this.s.crocs; return !!(c && c.list.some((a) => a.state === 'wild')); }
  // Blase ist bei Ivy: jetzt erst zeigt sich, welcher Fisch es ist (Art und Seltenheit), vermessen, Meldung
  land() {
    const sh = this.sh, id = rollCatch(sh.pool, sh.big, !!sh.deep, !!(this.s.deep && this.s.deep.fish), !sh.deep && this.baitTime());
    sh.n--;
    if (sh.mates.length) sh.mates.pop();
    if (!sh.n) sh.gone = true;
    this.cur = { id, cm: sizeOf(id), kept: keeps(id) };
    // ein Riesenalk bettelt (src/auk.js): häufigen Fisch gleich zuwerfen, ohne Fisch-Meldung (Andre: lenkt nur ab)
    const g = this.s.girl, auk = !this.cur.kept && this.s.auks && this.s.auks.begging();
    if (auk && this.s.auks.throwFish(this.cur, { x: g.x, y: g.y - 104 * this.CS })) {
      this.caught.push({ ...this.cur });
      if (this.s.onFish) this.s.onFish(this.cur, true);
      this.rest();
      return;
    }
    this.state = 'show'; this.t = 0;
    if (this.cur.kept) sfx('success_1', { group: 'success' });   // seltener Fisch, der zur Arche fliegt
    if (this.s.onFish) this.s.onFish(this.cur);
  }
  // häufig: Blase platzt am Ufer, der Fisch springt zurück; selten: Blase steigt zur Arche hinauf
  finish() {
    const c = this.cur, k = keeps(c.id), g = this.s.girl;
    this.caught.push({ ...c });
    if (k) this.kept.push({ ...c, x: g.x, y: g.y - 104 * this.CS, gx: g.x, gy: g.y, t: 0, ph: 0, v: 0, r: 11 });   // von dort, wo Ivy sie hochhielt
    else if (this.s.isl.biome !== 'australia' && this.s.lab && this.s.lab.on && this.s.lab.addFood(1)) sfx('pop_2');   // häufiger Fisch: in den Futterbeutel (Andre, 27. Dezember 2026; voll: zurück ins Wasser)
    else if (this.s.isl.biome === 'australia') sfx('pop_2');   // Outback: häufige Fische steckt Ivy als Köder ein (Futterbeutel, Landkrokodil)
    else { this.pops = { x: this.bob.x, y: this.bob.y, t: 0, id: c.id }; sfx('splash', { vol: 0.6, detune: 200 }); }   // springt zurück ins Wasser
    this.rest();
  }
  // Waten (Watfährte): Ivy geht vom Ufer ins Wasser (Ring an den Beinen wird tiefer) und wieder hinaus
  wadeStep(dt) {
    const g = this.s.girl, W = this.wade, out = this.state === 'wadeOut', to = out ? W.from : W.to;
    const vx = to.x - g.x, vy = to.y - g.y, d = Math.hypot(vx, vy), step = WADE_V * dt;
    if (d > 0.5) { g.back = vy < -0.5 ? true : vy > 0.5 ? false : g.back; g.mirror = g.back ? vx > 0 : vx < 0; }
    if (d <= step) { g.x = to.x; g.y = to.y; } else { g.x += vx / d * step; g.y += vy / d * step; }
    const all = Math.hypot(W.to.x - W.from.x, W.to.y - W.from.y) || 1;
    W.k = Math.max(0, Math.min(1, 1 - Math.hypot(W.to.x - g.x, W.to.y - g.y) / all));
    W.walk = (W.walk || 0) + step;
    if (d > step) return;
    if (out) { this.wade = null; this.state = null; return; }
    const sh = this.sh; this.state = null;
    if (!sh || sh.gone || !sh.n || !this.castAt(sh)) this.rest();
  }

  tag(text, x, y, color) {
    const obj = this.s.add.text(x, y, text, { fontFamily: 'Bahnschrift, Barlow, Segoe UI, sans-serif', fontSize: '11px', fontStyle: 'bold',
      color, backgroundColor: '#F7EEDCDD', padding: { x: 4, y: 2 }, resolution: 4 }).setOrigin(0.5).setDepth(9.08e4);
    this.tags.push({ obj, t: 0, y });
  }

  draw(held, hidden) {
    const g = this.g, f = this.fx, s = this.s, CS = this.CS;
    g.clear(); f.clear(); this.fxTop.clear();
    this.used = 0;
    const B = (x, y, r, id, ph, still) => this.bubble(x, y, r, id, ph, still);
    for (const sh of this.shadows) {
      if (sh.alpha <= 0.01) continue;
      const k = sh.alpha * 0.32;
      if (sh.deep) fishShape(g, sh.x, sh.y, sh.dir, 20, 0x081A26, sh.alpha * 0.5);   // Tiefwasser: größer und dunkler
      else if (sh.big) fishShape(g, sh.x, sh.y, sh.dir, 15, 0x123040, k);
      else for (const m of sh.mates) fishShape(g, sh.x + Math.cos(m.a) * m.r, sh.y + Math.sin(m.a) * m.r * 0.5, m.a + Math.PI / 2, 6, 0x123040, k);
    }
    if (hidden) { this.hideImgs(); return; }
    const girl = s.girl;
    // Waten: Ring auf der Wasserlinie um Ivy, hintere Hälfte hinter ihr, vordere davor (ihr Bild ist unter der Linie abgeschnitten)
    if (this.wade && this.wade.k > 0.02) {
      const k = this.wade.k, rx = (10 + 5 * k) * CS / 0.8, ry = rx * 0.38, y0 = girl.y, wob = Math.sin(this.s.time.now / 300) * 1.2;   // Ring auf der Wasserlinie (Ivy ist darunter abgeschnitten)
      g.lineStyle(1.2, 0xFFFFFF, 0.55 * k).beginPath();
      for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, x = girl.x - Math.cos(a) * (rx + wob), y = y0 - Math.sin(a) * (ry + wob * 0.4); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.strokePath();
      f.lineStyle(1.2, 0xFFFFFF, 0.6 * k).beginPath();
      for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, x = girl.x - Math.cos(a) * (rx + wob), y = y0 + Math.sin(a) * (ry + wob * 0.4); if (i) f.lineTo(x, y); else f.moveTo(x, y); }
      f.strokePath();
    }
    // Angel in der Hand (Werkzeuge sieht man immer an Ivy)
    if (held === 'rod') {
      const tp = this.tip();
      if (!tp.sprite) f.lineStyle(2, 0x6B4A2E, 1).lineBetween(tp.hand.x, tp.hand.y, tp.x, tp.y);
      if (!tp.sprite) f.lineStyle(1.2, 0x3E9E9A, 1).lineBetween(tp.hand.x + (tp.x - tp.hand.x) * 0.15, tp.hand.y + (tp.y - tp.hand.y) * 0.15, tp.hand.x + (tp.x - tp.hand.x) * 0.3, tp.hand.y + (tp.y - tp.hand.y) * 0.3);
      // Schnur und Pose (Köderkapsel)
      const b = this.bob;
      if (b && this.state !== 'reel' && this.state !== 'show') {
        const p = this.state === 'cast' ? Math.min(1, this.t / CAST_T) : 1;
        const bx = tp.x + (b.x - tp.x) * p, by = tp.y + (b.y - tp.y) * p - Math.sin(Math.PI * p) * 40;
        const jig = this.state === 'bite' ? Math.sin(this.t * 38) * 2.2 : this.state === 'wait' ? Math.sin(this.t * 3) * 0.6 : 0;
        f.lineStyle(0.8, 0xF7EEDC, 0.9);
        sag(f, tp.x, tp.y, bx, by + jig, p >= 1 ? 10 : 2);
        if (p >= 1) { f.lineStyle(1, 0xFFFFFF, 0.5); f.strokeEllipse(bx, by + 2, 12 + Math.sin(this.t * 4) * 2, 4); }
        f.fillStyle(0x3E9E9A, 1).fillCircle(bx, by - 2 + jig, 3.2);
        f.fillStyle(0xE9876D, 1).fillCircle(bx, by - 4.5 + jig, 1.6);
        if (this.state === 'bite') {
          const k = 0.5 + 0.5 * Math.sin(this.t * 10);
          f.fillStyle(0xE8B84E, 1).fillRoundedRect(bx - 5, by - 26, 10, 14, 3);
          f.fillStyle(0x2C3A44, 1).fillRect(bx - 1.2, by - 24, 2.4, 6.5).fillRect(bx - 1.2, by - 16.5, 2.4, 2.4);
          f.lineStyle(1.5, 0xE8B84E, 1 - k).strokeCircle(bx, by, 6 + 8 * k);
        }
      }
    }
    // eingeholte Blase: fliegt von der Pose zu Ivy, dann hält sie sie hoch
    if (this.state === 'reel' || this.state === 'show') {
      const hold = { x: girl.x, y: girl.y - 104 * CS };   // über dem Kopf hochgehalten
      const p = this.state === 'reel' ? easeInOut(Math.min(1, this.t / REEL_T)) : 1;
      const x = this.bubbleFrom.x + (hold.x - this.bubbleFrom.x) * p, y = this.bubbleFrom.y + (hold.y - this.bubbleFrom.y) * p - Math.sin(Math.PI * p) * 30;
      const id = this.state === 'reel' ? null : this.cur.id;   // beim Einholen noch ein dunkler Umriss
      B(x, y, 12, id, this.t, this.state !== 'reel');
      if (held === 'rod') { const tp = this.tip(); f.lineStyle(0.8, 0xF7EEDC, 0.9).lineBetween(tp.x, tp.y, x, y - 12); }
    }
    for (const b of this.kept) {
      const go = Math.max(0, b.t - 0.45), sk = Math.max(0, 1 - go * 1.2);
      if (sk > 0) g.fillStyle(0x123040, 0.18 * sk).fillEllipse(b.gx, b.gy, 22 * sk + 4, 7 * sk + 2);   // Schatten am Boden wird kleiner
      if (b.v > 60) { const L = Math.min(120, b.v * 0.16); f.fillStyle(0x8FF0E8, 0.35).fillRect(b.x - b.r * 0.35, b.y + b.r * 0.6, b.r * 0.7, L); f.fillStyle(0xFFFFFF, 0.5).fillRect(b.x - 1, b.y + b.r * 0.6, 2, L * 0.7); }   // Leuchtspur
      B(b.x, b.y + (go ? 0 : Math.sin(b.ph) * 2), b.r, b.id, b.ph, true);
    }
    for (const p of this.sparks || []) f.fillStyle(0xE8FAFF, 1 - p.t / 0.6).fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
    // freigelassen: Blase platzt, kleine Spritzer
    if (this.pops) {
      const p = this.pops; p.t += 1 / 60;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; f.fillStyle(0xFFFFFF, Math.max(0, 1 - p.t * 2)).fillCircle(p.x + Math.cos(a) * p.t * 30, p.y - 4 + Math.sin(a) * p.t * 15, 1.6); }
      f.lineStyle(1, 0xFFFFFF, Math.max(0, 0.8 - p.t)).strokeEllipse(p.x, p.y, 10 + p.t * 40, 4 + p.t * 14);
      if (p.t > 1) this.pops = null;
    }
    this.hideImgs();
  }
  hideImgs() { for (let i = this.used || 0; i < this.imgs.length; i++) this.imgs[i].setVisible(false); }

  // Wasserblase mit dem Fisch darin (Bild, Blick nach links), Rand in der Seltenheitsfarbe; id null: dunkler Umriss
  // (beim Einholen weiß man noch nicht, welcher es ist)
  bubble(x, y, r, id, ph, still) {
    const f = this.fx, top = this.fxTop;
    f.fillStyle(0x8FD3E8, 0.35).fillCircle(x, y, r);
    const fx = x + Math.sin(ph * 2) * 1.2;
    if (!id) fishShape(f, fx, y, Math.PI, r * 0.7, 0x1E3A4A, 0.85);
    else {
      let img = this.imgs[this.used];
      if (!img) { img = this.s.add.image(0, 0, `fish-${id}`).setDepth(9.031e4); this.imgs.push(img); }
      this.used++;
      if (img.texture.key !== `fish-${id}`) img.setTexture(`fish-${id}`);
      const w = r * (FISH[id].big ? 1.75 : 1.45), RES = this.s.RES || 1;
      img.setVisible(true).setPosition(fx, y).setScale(w / (108 * RES)).setRotation(still ? Math.sin(ph * 3) * 0.06 : 0);
    }
    top.lineStyle(1.4, id ? TIER_COL[FISH[id].tier] : 0xFFFFFF, 0.9).strokeCircle(x, y, r);
    top.fillStyle(0xFFFFFF, 0.75).fillEllipse(x - r * 0.45, y - r * 0.5, r * 0.45, r * 0.25);
  }

  destroy() { this.g.destroy(); this.fx.destroy(); this.fxTop.destroy(); for (const i of this.imgs) i.destroy(); for (const tg of this.tags) tg.obj.destroy(); }
}

const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
function sag(g, x0, y0, x1, y1, drop) {
  g.beginPath(); g.moveTo(x0, y0);
  for (let i = 1; i <= 10; i++) { const u = i / 10; g.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * drop); }
  g.strokePath();
}
// Fischumriss von oben/der Seite (Körper + Schwanz), Kopf in Richtung dir
function fishShape(g, x, y, dir, L, col, a) {
  const c = Math.cos(dir), s = Math.sin(dir) * 0.55;
  const P = (u, v) => ({ x: x + c * u - Math.sin(dir) * v * 0.5, y: y + s * u + Math.cos(dir) * v * 0.5 });
  g.fillStyle(col, a);
  g.fillPoints([P(L, 0), P(L * 0.5, -L * 0.36), P(-L * 0.4, -L * 0.26), P(-L * 0.7, 0), P(-L * 0.4, L * 0.26), P(L * 0.5, L * 0.36)], true);
  g.fillPoints([P(-L * 0.6, 0), P(-L * 1.05, -L * 0.34), P(-L * 0.95, 0), P(-L * 1.05, L * 0.34)], true);
}

// Bild eines Fischs für Meldung und Tierbuch (art/fish-<id>.svg aus stil-tests/fische.cjs); sil: dunkler Umriss (noch nicht gefangen)
export const fishSvg = (id, sil = false, w = 64) => `<img class="fishimg${sil ? ' sil' : ''}" src="art/fish-${id}.svg" alt="" style="width:${w}px;max-height:${Math.round(w * 0.6)}px;object-fit:contain">`;
export const FISH_IDS = Object.keys(FISH);
