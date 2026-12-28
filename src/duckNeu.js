// Labradorente im neuen Fangsystem (Andre, 28. Dezember 2026; Sinne und Ring aus src/lab.js P.duck). Ersetzt Eis, Löcher und
// Schollen (src/duck.js gilt nur noch mit ?alt):
// - Lebt auf einem offenen Tümpel, schwimmt umher und schaut sich um.
// - Gründelt ab und zu (DABBLE): Kopf unter Wasser, Schwanz hoch, blind und taub. Nicht aufnehmbar, aber die Zeit, sich am Ufer
//   hinter einen Busch zu stellen.
// - Aufnehmen nur aus der Deckung: Ente oben (schwimmt oder frisst), Ivy für sie verdeckt (Fels, Busch), Ring unter der Hälfte.
// - Futter auf das Wasser werfen: sie schwimmt hin und frisst (EAT, mal Vielfraß) und schaut dabei umher. So lockt man sie vor
//   den eigenen Busch.
// - Erschreckt: fliegt laut schnatternd auf (Krach für alle ringsum) und landet nach AWAY Sekunden wieder auf dem Tümpel.
// - Mammut an der Tränke: ab und zu geht eins allein ans Ufer und trinkt (src/herd.js sendToPoke), ohne Eis.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { tellOnce } from './told.js';
import { callAt } from './sound.js';

const SWIM_V = 30, FOOD_V = 46;            // Paddeltempo, zum Futter
const SWIM = [3, 6];                         // so lange schwimmt sie zwischen zwei Gründel-Phasen
const DABBLE = [2.5, 4], DIP = 0.45, PAUSE = [2, 2.5];   // PAUSE: nach dem Auftauchen hält sie so lange inne (das Aufnahmefenster)        // so lange gründelt sie; so lange dauert Abtauchen bzw. Hochkommen
const FOOD_SEE = 400, SHORE_FOOD = 110, WALK_V = 24, LAND_SEE = 300;   // an Land sieht sie Ivy ohne Deckung sofort (rundum, so weit)   // Futter auch an Land bis so weit vom Ufer: sie steigt aus und watschelt hin (Andre: an Land locken)   // Futter so weit; auch an Land, wenn so nah am Wasser (sie schwimmt bis an die Kante)                        // so weit bemerkt sie Futter auf dem Wasser
const EAT = 5;                               // so lange frisst sie (mal Vielfraß)
const AWAY = [14, 20], FLY_V = 150;          // so lange ist sie nach dem Auffliegen fort
const NOISE_R = 400;                         // so weit reicht ihr Schnattern beim Auffliegen
const DRINK_FIRST = [45, 70], DRINK = [70, 100];
const T_TAKE = 18, T_LAND = 18;
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const at = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 });
const tileOf = (x, y) => { const a = (y - 16) / 16, b = x / 32; return [Math.round((a + b) / 2), Math.round((a - b) / 2)]; };

export class DucksNeu {
  // k: { CS, FPS, calmK }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'duck');
    this.lake = null;                         // kein Eis: Ivy läuft nicht auf dem Wasser (ClearingScene fragt lake)
    const tiles = scene.isl.lake;
    this.water = tiles && tiles.length ? new Set(tiles.map(([a, b]) => a * 1000 + b)) : null;
    this.tiles = tiles || [];
    this.drinkT = rnd(DRINK_FIRST);
    if (!this.water) return;
    // Wasserkacheln mit Wasser ringsum: dort schwimmen sie (nicht am Rand)
    this.inner = this.tiles.filter(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => this.isLake(a + dx, b + dy))).map(([a, b]) => at(a, b));
    if (!this.inner.length) this.inner = this.tiles.map(([a, b]) => at(a, b));
    for (const a of this.list) {
      const p = this.inner[Math.floor(Math.random() * this.inner.length)];
      a.x = p.x; a.y = p.y + 4; a.home = { x: a.x, y: a.y }; a.trail = [{ x: a.x, y: a.y }];
      a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM) * (0.3 + 0.7 * Math.random()); a.seen = 1; a.lift = 0;
    }
  }

  // ---------- Wasser ----------
  isLake(tx, ty) { return !!this.water && this.water.has(tx * 1000 + ty); }
  lakeAt(x, y) { const [tx, ty] = tileOf(x, y); return this.isLake(tx, ty); }
  waterAt(p) { return this.lakeAt(p.x, p.y); }
  ice() { return false; }
  blocks() { return false; }
  push() {}
  // Gründelplatz: am Ufer (Wasserkachel mit Land daneben), ein Stück zur Tümpelmitte hin
  shoreSpot(a) {
    const e = this.edgeTiles(), c = this.inner.reduce((m, p) => ({ x: m.x + p.x / this.inner.length, y: m.y + p.y / this.inner.length }), { x: 0, y: 0 });
    const near = e.slice().sort((p, q) => dist(p, a) - dist(q, a)).slice(0, 6), p = near[Math.floor(Math.random() * near.length)] || c;
    const dx = c.x - p.x, dy = c.y - p.y, l = Math.hypot(dx, dy) || 1;
    return { x: p.x + dx / l * 10, y: p.y + 4 + dy / l * 5 };
  }
  // irgendwo auf dem Wasser, nicht zu nah am Ufer
  swimSpot() { const p = this.inner[Math.floor(Math.random() * this.inner.length)]; return { x: p.x + (Math.random() - 0.5) * 24, y: p.y + 4 + (Math.random() - 0.5) * 10 }; }

  ready(a) { return a.state === 'wild' && this.s.lab ? this.s.lab.ready(a) : false; }
  scare() { return false; }   // Krach: src/lab.js scare (Ring)

  update(dt) {
    const s = this.s, playing = s.phase === 'play';
    this.updateDrink(dt);
    if (!this.water) return;
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.moving = false;
      const busy = s.seq && s.seq.a === a;
      if (!busy) a.modeT += dt;
      if (playing && !s.told.duck && dist(s.girl, a) < 460) { s.told.duck = true; radio(t('duckIntroNeu'), null, () => a.state === 'wild'); }
      if (busy) continue;
      // an Land ganz wachsam (Andre): steht Ivy ohne Deckung in Sichtweite, sieht sie sie sofort und fliegt auf
      if (playing && a.onLand && s.lab && (a.mode === 'walkFood' || a.mode === 'eat' || a.mode === 'walkBack') && dist(a, s.girl) < LAND_SEE && !s.lab.hiddenFrom(a)) { s.lab.notice(a); s.lab.spook(a); continue; }
      // Futter geht vor (Andre): beim Schwimmen, auf dem Weg zum Ufer und in der Pause nach dem Auftauchen
      if (playing && (a.mode === 'swim' || a.mode === 'toShore' || a.mode === 'pause')) {
        const f = this.foodNear(a);
        if (f) { a.food = f; f.eater = a; a.foodAt = this.foodSpot(f); a.mode = 'toFood'; a.modeT = 0; continue; }
      }
      if (a.mode === 'swim') {
        if (!a.goal || dist(a, a.goal) < 3) a.goal = this.swimSpot();
        this.paddle(a, a.goal, SWIM_V, dt);
        if (a.modeT > a.modeFor && playing) { a.mode = 'toShore'; a.modeT = 0; a.goal = this.shoreSpot(a); }   // gründelt am Ufer (Andre)
      } else if (a.mode === 'toShore') {
        if (this.paddle(a, a.goal, SWIM_V, dt) || a.modeT > 8) { a.mode = 'dabble'; a.modeT = 0; a.modeFor = rnd(DABBLE); }
      } else if (a.mode === 'dabble') {
        if (a.modeT > a.modeFor) { a.mode = 'pause'; a.modeT = 0; a.modeFor = rnd(PAUSE); }   // taucht auf und hält kurz inne (Andre)
      } else if (a.mode === 'pause') {
        if (a.modeT > a.modeFor) { a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); a.goal = null; }
      } else if (a.mode === 'toFood') {
        const f = a.food;
        if (!f || !s.fruits.includes(f)) { a.food = null; a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); continue; }
        if (this.paddle(a, a.foodAt || { x: f.x + (a.x < f.x ? -12 : 12), y: f.y }, FOOD_V, dt) || a.modeT > 10) {
          if (!this.waterAt(f) && dist(a, f) > 20) { a.mode = 'walkFood'; a.modeT = 0; a.shore = { x: a.x, y: a.y }; continue; }   // Futter an Land: aussteigen
          a.mode = 'eat'; a.modeT = 0; a.modeFor = EAT * (s.lab ? s.lab.eatK : 1); a.mirror = f.x > a.x; if (s.lab) s.lab.tastyPop(a); }
      } else if (a.mode === 'walkFood') {
        // an Land zum Futter watscheln
        const f = a.food;
        if (!f || !s.fruits.includes(f)) { a.food = null; a.mode = 'walkBack'; a.modeT = 0; continue; }
        if (this.walk(a, { x: f.x + (a.x < f.x ? -10 : 10), y: f.y }, dt) || a.modeT > 8) { a.mode = 'eat'; a.modeT = 0; a.modeFor = EAT * (s.lab ? s.lab.eatK : 1); a.mirror = f.x > a.x; a.onLand = true; if (s.lab) s.lab.tastyPop(a); }
      } else if (a.mode === 'walkBack') {
        // zurück ins Wasser
        if (this.walk(a, a.shore || this.swimSpot(), dt) || a.modeT > 8) { const p = a.shore || this.swimSpot(); a.x = p.x; a.y = p.y; a.onLand = false; a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); a.goal = null; }
      } else if (a.mode === 'eat') {
        if (a.modeT > a.modeFor) { if (a.food && s.fruits.includes(a.food)) s.removeFruit(a.food); a.food = null; if (a.onLand) { a.mode = 'walkBack'; a.modeT = 0; continue; } a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); }
      } else if (a.mode === 'takeoff') {
        if (a.modeT * this.k.FPS >= T_TAKE) { a.mode = 'fly'; a.modeT = 0; a.lift = 40; }
      } else if (a.mode === 'fly') {
        // fliegt davon, ist eine Weile fort, landet dann wieder auf dem Tümpel
        a.x += (a.flyDir || 1) * FLY_V * dt; a.lift = Math.min(160, a.lift + 120 * dt); a.seen = Math.max(0, a.seen - dt / 0.8);
        if (a.modeT > a.awayT) { const p = this.swimSpot(); a.x = p.x; a.y = p.y; a.lift = 0; a.seen = 1; a.mode = 'land'; a.modeT = 0; }
      } else if (a.mode === 'land') {
        if (a.modeT * this.k.FPS >= T_LAND) { a.mode = 'swim'; a.modeT = 0; a.modeFor = rnd(SWIM); a.goal = null; }
      }
    }
  }
  // Futter auf dem Wasser oder knapp am Ufer in Riechweite (auch schon länger liegendes)
  foodNear(a) {
    return this.s.fruits.filter((f) => !f.fish && (!f.eater || f.eater === a) && dist(f, a) < FOOD_SEE * ((this.s.lab && this.s.lab.smellK) || 1) && (this.waterAt(f) || this.shoreDist(f) < SHORE_FOOD)).sort((p, q) => dist(p, a) - dist(q, a))[0] || null;
  }
  shoreDist(p) { let b = 1e9; for (const e of this.edgeTiles()) b = Math.min(b, dist(e, p)); return b; }
  // wohin sie zum Fressen paddelt: auf dem Wasser neben das Futter, an Land bis an die Kante davor
  foodSpot(f) {
    if (this.waterAt(f)) return { x: f.x - 12, y: f.y };
    const e = this.edgeTiles().slice().sort((p, q) => dist(p, f) - dist(q, f))[0];
    return e ? { x: e.x + (f.x - e.x) * 0.3, y: e.y + 4 + (f.y - e.y) * 0.3 } : { x: f.x, y: f.y };
  }
  // an Land watscheln; true, wenn angekommen
  walk(a, p, dt) {
    a.onLand = true;
    const st = this.s.step(a, p, WALK_V * dt, true);
    if (st > 0.01) { a.moving = true; this.s.walkFrames(a, st, dt); }
    return dist(a, p) < 3 || st <= 0.01;
  }
  // ein Stück paddeln (nur auf dem Wasser); true, wenn angekommen
  paddle(a, p, v, dt) {
    const d = dist(a, p);
    if (d < 2) return true;
    const k = Math.min(1, v * dt / d), nx = a.x + (p.x - a.x) * k, ny = a.y + (p.y - a.y) * k;
    if (!this.lakeAt(nx, ny)) { a.goal = null; return true; }
    a.x = nx; a.y = ny; a.moving = true; a.mirror = p.x > a.x;
    return false;
  }
  // erschreckt (src/lab.js spookAct): fliegt laut auf, Krach für alle ringsum
  takeoff(a) {
    const s = this.s;
    a.onLand = false;
    if (a.food && a.food.eater === a) a.food.eater = null;
    a.food = null; a.mode = 'takeoff'; a.modeT = 0; a.awayT = rnd(AWAY); a.flyDir = s.girl.x > a.x ? -1 : 1;
    callAt(s, 'duck', a, { vol: 1, range: 900 });
    s.makeNoise(a.x, a.y, 'duck', NOISE_R);
    if (tellOnce('duckFled')) s.time.delayedCall(900, () => radio(t('duckFled')));
  }

  // Mammut an der Tränke (ohne Eis): geht allein ans Ufer und trinkt
  updateDrink(dt) {
    const s = this.s, herds = s.herds;
    if (!herds || !herds.list.length || s.phase !== 'play' || !this.water) return;
    if (herds.list.some((h) => h.members.some((m) => m.mode === 'drinkGo' || m.mode === 'sip'))) return;
    if ((this.drinkT -= dt) > 0) return;
    this.drinkT = rnd(DRINK);
    const cands = herds.list.filter((h) => h.mode === 'calm').flatMap((h) => h.members)
      .filter((m) => m.state === 'wild' && !m.calf && ['graze', 'stand', 'stroll'].includes(m.mode));
    let best = null;
    for (const m of cands) {
      const q = herds.pokeSpot(m, this.edgeTiles());
      if (q && (!best || dist(m, q.spot) < dist(best.m, best.q.spot))) best = { m, q };
    }
    if (best) herds.sendToPoke(best.m, best.q.spot, best.q.ice, () => {});
  }
  edgeTiles() {
    if (!this.edge) this.edge = this.tiles.filter(([a, b]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !this.isLake(a + dx, b + dy))).map(([a, b]) => at(a, b));
    return this.edge;
  }

  // Bild: Gründeln aus dem Abtauch-Bild (Bild 12 = Kopf unter Wasser, Schwanz hoch)
  frame(a) {
    const FPS = this.k.FPS, fr = this.s.time_ * FPS + 17 * a.i;
    if (a.state === 'joy') return ['duck-joy', Math.min(23, a.joyT * FPS)];
    if (a.callT !== undefined) return [a.state === 'wild' ? 'duck-swim' : 'duck-call', Math.min(23, a.callT * FPS)];
    if (a.state === 'wild') {
      if (a.mode === 'dabble') {
        const t0 = a.modeT, up = a.modeFor - t0;
        const f = t0 < DIP ? t0 / DIP * 12 : up < DIP ? up / DIP * 12 : 12 + (Math.sin(this.s.time_ * 7 + a.i) > 0.6 ? 1 : 0);
        return ['duck-dive', Math.max(0, Math.min(13, f))];
      }
      if (a.mode === 'takeoff') return ['duck-takeoff', Math.min(T_TAKE - 1, a.modeT * FPS)];
      if (a.mode === 'fly') return ['duck-fly', fr];
      if (a.mode === 'land') return ['duck-land', Math.min(T_LAND - 1, a.modeT * FPS)];
      if (a.onLand) return a.moving ? ['duck-walk', a.walkAcc] : ['duck-idle', fr];   // an Land: watschelt, frisst
      return ['duck-swim', fr];
    }
    if (a.moving) return ['duck-walk', a.walkAcc];
    return ['duck-idle', fr];
  }

  destroy() {}
}
