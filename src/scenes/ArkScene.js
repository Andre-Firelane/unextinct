// Die Arche zwischen den Lichtungen (plan.md 2, „An Bord zwischen den Lichtungen“): Unterdeck ('hold') und Deck ('deck')
// aus maps/ark.cjs, gebaut wie die Zuflucht und mit derselben Szene als Grundlage (Laufen, Wege, Türen, Schilder, Tiere).
//
// Ablauf: Nach einer Lichtung kommt der Aufzug durch die Luke im Unterdeck hoch, mit Ivy und den eben geretteten Tieren.
// Die seltensten ziehen in die Boxen (Flughunde an die Sitzstange), die übrigen gehen durch den Durchgang in den
// Nebenraum (nur angedeutet, man geht nicht hinein). Über die Treppe geht es aufs Deck: Dort laufen ein paar der übrigen
// Tiere herum, die Crew arbeitet, Prof. Noah steht am Steuer. An der Reling (E) öffnet sich oben ein Loch in den Wolken,
// unten liegen die Karten der nächsten Lichtung (src/ui/routePanel.js, Reling-Form); die ausgewählte Karte zeigt sich im
// Loch, „Hinfliegen“ bestätigt, die Kamera taucht hinein, dann beginnt die Lichtung. Kein Streicheln, Füttern, Spielen an Bord.
// Der Durchlauf ist nur im Speicher (src/expedition.js): Welche Tiere an Bord sind, sagt exp.saved.
import Phaser from 'phaser';
import { RefugeScene, D, CS, FPS, SPX, toW, toT, inPoly, rand } from './RefugeScene.js';
import { exp, nextCost, minCost, startClearing, throwAmber, runOver, refreshBoni, CLUE_MAX, biomeCostK, breathReady } from '../expedition.js';
import { pickIsle } from '../maps.js';
import { sfx } from '../sound.js';
import { coll, rById, crewHint, passenger, friendLevel, isWinter } from '../collection.js';
import { openRefuge } from '../ui/refugePanel.js';
import { Tank } from '../ui/tank.js';
import { openRoute } from '../ui/routePanel.js';
import { radio, clearRadio } from '../ui/radio.js';
import { setAction } from '../ui/actionHint.js';
import { tellOnce } from '../told.js';
import { t } from '../text.js';
import { lookOf } from '../looks.js';
import { sheetRes } from '../texMem.js';

const PAD = 0.14;
const RISE = 150;                          // so tief unter dem Boden beginnt der Aufzug
const DECK_MAX = 4;                        // so viele der übrigen Tiere laufen an Deck herum
const PER_BOX = 3;                         // so viele Tiere einer Art in einer Box (und Flughunde an der Stange)
export class ArkScene extends RefugeScene {
  constructor() { super('ark'); }
  secs() { return this.registry.get('art').ark; }

  // data.section: 'hold' oder 'deck'; data.arrive: der Aufzug kommt gerade hoch; data.fresh: so viele Tiere am Ende von
  // exp.saved sind eben dazugekommen
  init(data) {
    super.init(data);
    if (!data || !data.section) this.secId = 'deck';
    this.fresh = (this.arrive && data.fresh) || 0;
    this.first = !!(data && data.first);         // eben aus der Zuflucht gekommen (Zeitsprung), noch keine Lichtung
    this.rail = null;
    // Phaser behält die Szene als Objekt: alles aus dem letzten Besuch ist schon gelöscht, also neu anlegen lassen
    // (sonst beim zweiten Besuch Zugriff auf zerstörte Grafiken: Einfrieren an der Reling und im Unterdeck)
    this.plat = null; this.holeMask = null; this.holeMaskG = null; this.drift = null; this.core = null; this.crewMark = null; this.leaving = false;
  }

  // Tiere an Bord: im Unterdeck die seltensten in den Boxen (je Art eine Box, Flughunde an der Stange) und die eben
  // geretteten übrigen auf dem Weg in den Nebenraum; an Deck ein paar der übrigen.
  // Boxen (Andre, 8. Dezember 2026): sobald man Tiere hat, sind sie nie leer, nach absteigender Seltenheit (episch, selten,
  // normal): die Arten mit den seltensten Tieren bekommen eine Box, darin bis zu PER_BOX ihrer besten Tiere.
  holdPens(list) {
    const sec = this.secs().hold;
    const stalls = sec.pens.filter((q) => q.id.startsWith('stall')), perch = sec.pens.find((q) => q.id === 'perch');
    const rank = (a) => (a.tier === 'epic' ? 2 : a.tier === 'rare' ? 1 : 0);
    const sorted = list.map((a, i) => ({ a, i })).sort((p, q) => rank(q.a) - rank(p.a) || p.i - q.i).map((p) => p.a);
    const pens = new Map(), order = [], count = {};
    for (const a of sorted) {
      if (a.sp === 'flyingfox') {
        if ((count.ff = (count.ff || 0) + 1) <= PER_BOX) pens.set(a.id, perch);
        continue;
      }
      if (!order.includes(a.sp)) { if (order.length >= stalls.length) continue; order.push(a.sp); }
      if ((count[a.sp] = (count[a.sp] || 0) + 1) <= PER_BOX) pens.set(a.id, stalls[order.indexOf(a.sp)]);
    }
    return pens;
  }
  animalsHere() {
    const art = this.registry.get('art'), sec = this.secNow(), n = exp.saved.length;
    const list = exp.saved.map((a, i) => {
      const v = a.variant && art.variants[a.sp] && art.variants[a.sp][a.variant];
      return { id: 9000 + i, name: null, sp: a.sp, vk: v ? a.sp + a.variant : a.sp, size: v ? v.size || 1 : 1, tier: v ? a.tier : null, fresh: i >= n - this.fresh };
    });
    const held = this.holdPens(list);
    if (this.secId === 'hold') {
      const side = { id: 'side', sp: [], layer: 0, poly: [[3.0, 0.15], [5.2, 0.15], [5.2, 0.9], [3.0, 0.9]] };
      const out = [];
      for (const a of list) {
        if (held.has(a.id)) out.push({ ...a, pen: held.get(a.id) });
        else if (a.fresh) out.push({ ...a, pen: side, leave: true });
      }
      return out;
    }
    const deck = sec.pens.find((q) => q.room);
    const out = list.filter((a) => !held.has(a.id) && a.sp !== 'flyingfox').slice(-DECK_MAX).map((a) => ({ ...a, pen: deck }));
    // Passagier (Freundschaftsstufe 4, plan.md): der benannte Freund fährt mit und läuft Ivy an Deck hinterher
    const pa = passenger();
    if (pa && pa.sp !== 'flyingfox') {
      const v = pa.variant && art.variants[pa.sp] && art.variants[pa.sp][pa.variant];
      out.push({ id: pa.id, name: pa.name, lv: friendLevel(pa), sp: pa.sp, vk: v ? pa.sp + pa.variant : pa.sp, size: v ? v.size || 1 : 1, tier: pa.tier, pen: deck });
    }
    return out;
  }
  // Crew an Bord (die Forscher auf den Sitzen, ohne Prof. Noah)
  crew() { return coll.seats.filter((id) => id && id !== 'ez').map(rById).filter(Boolean); }
  looksHere() { return this.secId === 'deck' ? this.crew().map((r) => this.lk(lookOf(r))) : []; }
  winterHere() { return isWinter(); }   // Eis-Durchlauf: Ivy, Crew und Noah in Wintersachen

  preload() {
    super.preload();
    // eben gerettete Tiere fliegen oder laufen vom Aufzug weg
    const art = this.registry.get('art'), RES = this.registry.get('RES');
    for (const a of this.animalsHere()) if (a.fresh) for (const k of ['fly', 'flyBack', 'idleGround']) {
      const key = `${a.vk}-${k}`;
      if (art.sheets[key] && !this.textures.exists(key)) this.load.svg(key, `art/${key}.svg`, { scale: sheetRes(key, RES) });
    }
  }

  setupHud() { this.hud = new Tank(exp.energy, isWinter() ? minCost() : nextCost(), exp.amber, exp.clues); }   // Eiszeit: mit Trampelpfad   // + Spur, sobald ein Hinweis gefunden ist
  // überall auf der Arche brummen Schrauben und Maschinen (unten gedämpfter), an Deck dazu der Wind
  soundsHere() {
    const deck = this.secId === 'deck';
    return { ground: 'wood', amb: deck ? 'amb_wind' : null, ambVol: 1, hum: deck ? 0.65 : 0.5, humFade: false };
  }
  updateNeeds() { /* an Bord wünschen sich die Tiere nichts (Streicheln, Füttern, Spielen nur in der Zuflucht) */ }

  intro() {
    const ez = this.room.find((s) => s.npc);
    if (ez) this.sign(ez.x + ez.w / 2, ez.y - 4, t('npcEZ'), 'name');
    this.drawPlatform(4);
    this.setupCore();
    this.markCrew();
    if (this.secId === 'hold' && this.arrive) this.setupRise();
    else this.hello();
  }
  // Prof. Noah: beim ersten Mal die Arche; reicht der Tank nicht für den nächsten Sprung, der Hinweis auf den Zeitkern
  hello() {
    if (exp.energy < minCost() && !runOver()) this.time.delayedCall(500, () => radio(t('arkLow')));
    else if (this.first && biomeCostK() > 1 && tellOnce(`jumpcost_${coll.biome}`)) this.time.delayedCall(700, () => radio(t('travelMore')));   // plan.md 3b.17
    else if (this.first && tellOnce('arkStart')) this.time.delayedCall(700, () => radio(t('arkStart')));
    else if (tellOnce('arkHello')) this.time.delayedCall(500, () => radio(t('arkHello')));
    else if (this.secId === 'deck' && crewHint() && tellOnce('arkCrew')) this.time.delayedCall(500, () => radio(t('arkCrew')));
    else if (exp.amber > 0 && tellOnce('arkCore')) this.time.delayedCall(500, () => radio(t('arkCore')));
  }

  // ---------- Zeitkern (plan.md 3b.1b) ----------
  // Die zwei großen Ringe der Armillarsphäre taumeln um das Innere (Andre): jeder dreht sich um alle drei Achsen, mit
  // eigenen, sich langsam ändernden Geschwindigkeiten; die hintere Hälfte liegt hinter der Kugel, die vordere davor.
  // Bernstein einwerfen: E an der Sphäre, je Druck ein Stück, 1 Bernstein = 1 Energie; die Ringe drehen dann kurz schneller.
  setupCore() {
    const c = this.sec.core;
    if (!c) return;
    const w = toW(...c.at), s = this.room.find((o) => o.tag === 'core'), d = s ? s.depth : w.y;
    this.core = { x: w.x, y: w.y - c.z, r: c.r, t: Math.random() * 100, boost: 0,
      back: this.add.graphics().setDepth(d - 0.5), front: this.add.graphics().setDepth(d + 0.5),
      rings: [{ r: c.r, col: 0xC89436, w: [0.53, 0.31, 0.71], ph: [0, 1.3, 2.1] }, { r: c.r * 0.86, col: 0xF2C14E, w: [-0.41, 0.67, -0.29], ph: [2, 0.4, 1] }] };
  }
  updateCore(dt) {
    const C = this.core;
    if (!C) return;
    C.boost = Math.max(0, C.boost - dt * 0.7);
    C.t += dt * (1 + C.boost * 5);
    C.back.clear(); C.front.clear();
    const N = 44;
    for (const R of C.rings) {
      const a = R.w[0] * C.t * 1.6 + Math.sin(C.t * 0.37 + R.ph[0]) * 1.4, b = R.w[1] * C.t * 1.6 + Math.sin(C.t * 0.23 + R.ph[1]) * 1.4, c = R.w[2] * C.t * 1.6 + Math.sin(C.t * 0.31 + R.ph[2]) * 1.4;
      const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const u = (i / N) * Math.PI * 2;
        let x = Math.cos(u) * R.r, y = Math.sin(u) * R.r, z = 0;
        [y, z] = [y * ca - z * sa, y * sa + z * ca];      // um x
        [x, z] = [x * cb + z * sb, -x * sb + z * cb];     // um y
        [x, y] = [x * cc - y * sc, x * sc + y * cc];      // um z
        pts.push([C.x + x, C.y + y, z]);
      }
      for (let i = 0; i < N; i++) {
        const p = pts[i], q = pts[i + 1], g = p[2] + q[2] > 0 ? C.front : C.back;
        g.lineStyle(3.2, R.col, 1).lineBetween(p[0], p[1], q[0], q[1]);
      }
    }
  }
  update(time, deltaMs) {
    const dt = Math.min(0.05, deltaMs / 1000);
    super.update(time, deltaMs);
    this.updateCore(dt);
    this.updateClouds(dt);
  }
  // Die Wolkendecke treibt langsam unter dem Schiff hin und her (Andre); schaut man durchs Wolkenloch, läuft das sanft aus
  // (Loch, Insel und Wolkenrand stehen fest), danach geht es weiter
  updateClouds(dt) {
    const imgs = this.layerImgs && this.layerImgs.clouds;
    if (!imgs) return;
    if (!this.drift) this.drift = { t: Math.random() * 100, v: 1, base: imgs.map((o) => ({ x: o.x, y: o.y })) };
    const W = this.drift, want = this.rail && this.rail.k > 0 ? 0 : 1;
    W.v += (want - W.v) * Math.min(1, dt * 1.5);
    W.t += dt * W.v;
    const dx = Math.sin(W.t * 0.05) * 140 + Math.sin(W.t * 0.13) * 20, dy = Math.sin(W.t * 0.037 + 1) * 40;
    imgs.forEach((o, i) => o.setPosition(W.base[i].x + dx, W.base[i].y + dy));
  }
  // An Deck nur, was gerade etwas tut (Andre): Kartentisch nur mit Crew an Bord, Zeitkern nur mit Bernstein
  spotOff(sp) {
    if (sp.tag === 'crew') return !this.crew().length;
    if (sp.tag === 'core') return !(exp.amber > 0);
    return false;
  }
  throwIn() {
    if (!this.core || !throwAmber()) return;
    const g = this.girl, C = this.core, from = { x: g.x + (g.mirror ? 12 : -12), y: g.y - 40 };
    this.hud.amber = exp.amber; this.hud.render();
    const gem = this.add.graphics().setDepth(D.front);
    gem.fillStyle(0xE0962E, 1).fillEllipse(0, 0, 9, 11).fillStyle(0xF6CC7A, 1).fillEllipse(-1.5, -2, 3, 4);
    gem.setPosition(from.x, from.y);
    const o = { k: 0 };
    this.tweens.add({ targets: o, k: 1, duration: 480, ease: 'Sine.inOut',
      onUpdate: () => gem.setPosition(from.x + (C.x - from.x) * o.k, from.y + (C.y - from.y) * o.k - Math.sin(Math.PI * o.k) * 46),
      onComplete: () => {
        gem.destroy();
        C.boost = Math.min(3, C.boost + 1.2);
        const fl = this.add.graphics().setDepth(C.front.depth + 1).setPosition(C.x, C.y);
        fl.fillStyle(0xFFE7A0, 0.7).fillCircle(0, 0, 18);
        this.tweens.add({ targets: fl, scale: 2.6, alpha: 0, duration: 450, onComplete: () => fl.destroy() });
        sfx('pop_1', { group: 'pop', detune: 300 });
        this.hud.set(exp.energy, exp.amber);
      } });
  }

  // ---------- Welt ----------
  // Nur auf dem Boden des Raums (die Boxen und der Nebenraum sind für Ivy zu)
  walkable(x, y) {
    const { tx, ty } = toT(x, y);
    if (this.sec.doors.some(({ zone: z }) => tx >= z[0] && tx <= z[2] && ty >= z[1] && ty <= z[3])) return true;
    if (!this.inRoom(tx, ty)) return false;
    for (const f of this.blockers) if (this.inFoot(f, tx, ty, PAD)) return false;
    return true;
  }
  okFor(a, x, y) {
    if (!a.pen.room) return super.okFor(a, x, y);
    const { tx, ty } = toT(x, y);
    return inPoly(a.pen.poly, tx, ty) && this.walkable(x, y) && !this.sec.doors.some(({ zone: z }) => tx >= z[0] - 0.4 && tx <= z[2] + 0.4 && ty >= z[1] - 0.4 && ty <= z[3] + 0.4);
  }
  // Tiere an Deck und auf dem Weg vom Aufzug stehen zwischen den Dingen im Raum; in den Boxen hinter den Brettern
  animalDepth(a) {
    const { tx, ty } = toT(a.x, a.y);
    if (a.pen.room || (a.enter && !inPoly(a.pen.poly, tx, ty))) return this.roomDepth(a);
    return super.animalDepth(a);
  }

  // ---------- Crew an Deck ----------
  setupResearchers() {
    if (this.secId !== 'deck') return;
    // Crew an Deck: zwei hinter dem Kartentisch (verdecken ihn nicht), der dritte am Forschertisch am Heck
    const spots = [{ at: [7.15, 7.0], face: '+y' }, { at: [7.95, 7.05], face: '+y' }, { at: [1.6, 7.9], face: '-x' }];   // hinter dem Kartentisch, Blick darauf
    this.crew().slice(0, spots.length).forEach((r, i) => {
      const look = this.lk(lookOf(r)), sp = spots[i], p = toW(...sp.at), front = sp.face[0] === '+';   // von vorn: nur stehen (kein Notieren von vorn)
      const w = { look, researcher: r, x: p.x, y: p.y, i: -1, t: 0, route: [], anim: front ? 'idle' : 'idleBack', frame: Math.random() * 24, walkAcc: 0, back: !front, mirror: false,
        steps: [['do', front ? 'idle' : 'noteBack', 5 + Math.random() * 3, sp.face], ['do', front ? 'idle' : 'idleBack', 1.5 + Math.random() * 2, sp.face]],
        img: this.add.image(p.x, p.y, `w${look}-${front ? 'idle' : 'idleBack'}`, 0).setScale(CS / this.RES),
        nameTag: this.sign(p.x, p.y - 94, `Dr. ${r.name.split(' ').slice(-1)[0]}`, 'name') };
      this.nextStep(w);
      this.workers.push(w);
    });
  }

  // ---------- Aufzug ----------
  // Plattform in der Luke (Unterdeck), z: Höhe über dem Boden. Unter dem Boden schneidet die Maske sie ab.
  drawPlatform(z) {
    const H = this.sec.hatch;
    if (!H) return;
    const V = (tx, ty, h) => { const w = toW(tx, ty); return new Phaser.Math.Vector2(w.x, w.y - h); };
    if (!this.plat) {
      this.plat = this.add.graphics().setDepth(D.bg + 5);
      const m = this.make.graphics({ add: false });
      const big = 4000, a = V(H.x + H.w, H.y, 0), b = V(H.x + H.w, H.y + H.d, 0), c = V(H.x, H.y + H.d, 0);
      m.fillStyle(0xffffff).fillPoints([new Phaser.Math.Vector2(-big, -big), new Phaser.Math.Vector2(big, -big), new Phaser.Math.Vector2(big, a.y), a, b, c, new Phaser.Math.Vector2(-big, c.y)], true);
      this.holeMask = m.createGeometryMask();
      this.plat.setMask(this.holeMask);
    }
    const g = this.plat.clear(), { x, y, w, d } = H;
    const top = [V(x, y, z), V(x + w, y, z), V(x + w, y + d, z), V(x, y + d, z)];
    g.fillStyle(0xA47A50, 1).fillPoints([V(x, y + d, z - 6), V(x + w, y + d, z - 6), V(x + w, y + d, z), V(x, y + d, z)], true);
    g.fillStyle(0x8C6440, 1).fillPoints([V(x + w, y + d, z - 6), V(x + w, y, z - 6), V(x + w, y, z), V(x + w, y + d, z)], true);
    g.fillStyle(0xC9A06E, 1).fillPoints(top, true);
    g.lineStyle(2, 0x9C7A3A, 0.9).strokePoints([V(x + 0.2, y + 0.2, z), V(x + w - 0.2, y + 0.2, z), V(x + w - 0.2, y + d - 0.2, z), V(x + 0.2, y + d - 0.2, z)], true);
    // Geländer hinten und links, vorne offen zum Aussteigen; Seile hinauf zur Winde
    g.lineStyle(2.4, 0x6F4E31, 1).lineBetween(V(x, y, z + 26).x, V(x, y, z + 26).y, V(x + w, y, z + 26).x, V(x + w, y, z + 26).y)
      .lineBetween(V(x, y, z + 26).x, V(x, y, z + 26).y, V(x, y + d, z + 26).x, V(x, y + d, z + 26).y);
    for (let k = 0; k <= 3; k++) { const p = V(x + k * w / 3, y, z), q = V(x + k * w / 3, y, z + 26); g.lineStyle(1.6, 0x6F4E31, 1).lineBetween(p.x, p.y, q.x, q.y); }
    for (let k = 1; k <= 2; k++) { const p = V(x, y + k * d / 2, z), q = V(x, y + k * d / 2, z + 26); g.lineStyle(1.6, 0x6F4E31, 1).lineBetween(p.x, p.y, q.x, q.y); }
    for (const [cx, cy] of [[x + 0.15, y + 0.15], [x + w - 0.15, y + 0.15], [x + 0.15, y + d - 0.15], [x + w - 0.15, y + d - 0.15]]) {
      const p = V(cx, cy, z), q = V(cx, cy, 215); g.lineStyle(1.6, 0x5A4632, 1).lineBetween(p.x, p.y, q.x, q.y);
    }
  }
  // Ankunft: Ivy und die neuen Tiere stehen auf der Plattform, sie fährt hoch; dann steigen die Tiere aus
  setupRise() {
    const H = this.sec.hatch, g = this.girl, cx = H.x + H.w / 2, cy = H.y + H.d / 2;
    const fresh = this.animals.filter((a) => a.fresh);
    fresh.forEach((a, i) => {
      const an = (i / Math.max(1, fresh.length)) * Math.PI * 2 + 0.4, r = i % 2 ? 1.15 : 0.85;
      const p = toW(cx + Math.cos(an) * r * (H.w / 2.6), cy + Math.sin(an) * r * (H.d / 2.6));
      a.home = { x: a.x, y: a.y, mode: a.mode };
      a.x = p.x; a.y = p.y; a.enter = 'rise'; a.mode = 'idle'; a.anim = a.S.roost ? 'fly' : a.S.fly ? 'idleGround' : 'idle';   // Flughunde flattern a.back = false; a.mirror = p.x > g.x;
      a.img.setMask(this.holeMask);
    });
    g.img.setMask(this.holeMask);
    this.panelOpen = true;
    const o = { z: -RISE };
    const set = () => { this.drawPlatform(o.z + 4); g.lift = -o.z; for (const a of fresh) a.lift = -o.z; };
    set();
    this.tweens.add({ targets: o, z: 0, duration: 1700, ease: 'Sine.out', onUpdate: set,
      onComplete: () => {
        set(); g.lift = 0; g.img.clearMask();
        this.panelOpen = false;
        fresh.forEach((a, i) => { a.img.clearMask(); a.lift = 0; a.enter = 'wait'; a.delay = 0.3 + i * 0.45; a.path = this.enterPath(a); });
        this.hello();
      } });
  }
  // Weg vom Aufzug: vorne hinunter, dann in die Box (durch die Lücke in den Brettern), an die Stange oder in den Nebenraum
  enterPath(a) {
    const H = this.sec.hatch, { tx } = toT(a.x, a.y), out = toW(Math.min(H.x + H.w - 0.3, Math.max(H.x + 0.3, tx)), H.y + H.d + 0.7);
    if (a.leave) { const s = this.sec.side; return [out, toW(s[0], 1.4), toW(s[0], s[1])]; }
    if (a.home.mode === 'roost') return [out, toW(8.6, 2.0), { x: a.home.x, y: a.home.y }];
    const gap = a.pen.gap;
    return [out, toW(gap[0] + 0.6, gap[1]), toW(gap[0] - 0.5, gap[1]), { x: a.home.x, y: a.home.y }];
  }
  updateAnimal(a, dt) {
    if (!a.enter) return super.updateAnimal(a, dt);
    const fly = a.S.fly || a.S.roost;
    if (a.enter === 'rise' || a.enter === 'wait') {
      a.frame += dt * FPS;
      a.hop = (a.lift || 0) + (a.S.roost ? -30 : 0);
      if (a.enter === 'wait' && (a.delay -= dt) <= 0) a.enter = 'walk';
      return;
    }
    const goal = a.path[0];
    if (!goal) {
      if (a.leave) {   // durch den Durchgang in den Nebenraum
        a.enter = 'gone';
        this.tweens.add({ targets: a.img, alpha: 0, duration: 300, onComplete: () => { a.img.destroy(); this.animals = this.animals.filter((o) => o !== a); } });
        return;
      }
      a.enter = null; a.hop = 0;
      a.mode = a.home.mode; a.t = rand(1, 4); a.frame = 0;
      a.anim = a.mode === 'roost' ? 'sleep' : a.S.fly ? 'idleGround' : 'idle';
      return;
    }
    if (a.enter === 'gone') return;
    const dx = goal.x - a.x, dy = goal.y - a.y, l = Math.hypot(dx, dy), v = Math.min(l, (fly ? 60 : 40) * dt);
    if (l < 1) { a.path.shift(); return; }
    a.x += dx / l * v; a.y += dy / l * v;
    a.back = dy < -0.01 * l ? true : dy > 0.01 * l ? false : a.back;
    a.mirror = a.back ? dx < 0 : dx > 0;
    if (fly) { a.anim = a.back ? 'flyBack' : 'fly'; a.frame += dt * FPS; a.hop = a.S.roost ? -30 : -22; }
    else {
      a.anim = a.back ? 'walkBack' : 'walk'; a.hop = 0;
      const tr = (this.art.figs[a.sp] && this.art.figs[a.sp].TRAVEL) || 40;
      a.walkAcc += v / (tr * CS / 12); a.frame = a.walkAcc;
    }
  }

  // ---------- Reling: Wolkenloch und Wahl der nächsten Lichtung ----------
  useSpot(near) {
    if (near.tag === 'rail') this.openRail();
    else if (near.tag === 'core') this.throwIn();
    else if (near.tag === 'crew') this.openCrew();
  }
  // ---------- Kartentisch: Tiere unterwegs an die Crew geben (plan.md 2) ----------
  // Dieselbe Tafel wie am Holo-Globus, nur die Forscher an Bord und die Tiere dieses Durchlaufs. Danach gelten die neuen
  // Boni ab der nächsten Lichtung (refreshBoni; Tank und Würfel erst ab der nächsten Expedition).
  openCrew() {
    this.panelOpen = true; this.target = null;
    setAction(null); clearRadio();
    openRefuge(null, () => { this.panelOpen = false; refreshBoni(); this.markCrew(); }, 'ark');
  }
  // Ausrufezeichen über dem Kartentisch: ein neues Tier passt noch zu einem Forscher an Bord
  markCrew() {
    if (this.crewMark) { this.crewMark.destroy(); this.crewMark = null; }
    const sp = (this.sec.spots || []).find((q) => q.tag === 'crew');
    if (!sp || !crewHint()) return;
    const w = toW(...sp.at), y = w.y - sp.sign.z - 26;
    const g = this.add.text(w.x, y, '!', { fontFamily: 'Bahnschrift, Barlow, sans-serif', fontStyle: 'bold', fontSize: '14px', color: '#FFFFFF',
      backgroundColor: '#E07A5F', padding: { x: 6, y: 1 }, resolution: 4 }).setOrigin(0.5).setDepth(D.front + 11);
    this.tweens.add({ targets: g, y: y - 4, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.crewMark = g;
  }
  openRail() {
    this.panelOpen = true; this.target = null;
    setAction(null); clearRadio();
    if (exp.energy < minCost() && exp.amber <= 0 && breathReady()) this.time.delayedCall(400, () => radio(t('arkBreath')));   // Letzter Atem (plan.md 3b.12b)
    else if (exp.energy < minCost()) this.time.delayedCall(400, () => radio(t('arkLow')));   // jedes Mal: weiter nur mit Bernstein, sonst heim
    else if (exp.clues >= CLUE_MAX && !exp.toldEndCard) { exp.toldEndCard = true; this.time.delayedCall(400, () => radio(t(isWinter() ? 'arkEndlingBear' : 'arkEndling'))); }   // Endling-Karte liegt dabei
    const g = this.girl; g.back = true; g.mirror = false;
    const H = this.sec.hole, cam = this.cameras.main;
    // Kamera: Loch oben im Bild, unten Platz für die Karten
    cam.stopFollow();
    cam.pan(H.x - 60, H.y + (0.5 - 0.42) * cam.height / cam.zoom, 900, 'Sine.easeInOut');
    this.cloudHole(true);
    openRoute((card) => this.dive(card),
      () => this.scene.start('jump', { dir: 'home' }),   // Heimfliegen: Zeitsprung zurück in die Gegenwart
      () => { this.cloudHole(false); this.hideLand(); cam.startFollow(this.camPt, true, 0.12, 0.12); this.panelOpen = false; },
      (card) => this.showLand(card));
  }
  // Wolkenbuckel über dem Loch: zu (k = 0) liegen sie darüber, offen (k = 1) als Ring am Rand
  cloudHole(open) {
    const H = this.sec.hole;
    if (!this.rail) {
      const puffs = [];
      for (let i = 0; i < 40; i++) {   // zwei Ringe: der innere deckt die harte Kante des Lochs ab
        const an = (i / 20) * Math.PI * 2 + (i >= 20 ? 0.16 : 0) + rand(-0.08, 0.08), r0 = i < 10 ? rand(0, 0.45) : rand(0.4, 0.95), r1 = i < 20 ? rand(0.95, 1.05) : rand(1.12, 1.3);
        const g = this.add.graphics().setDepth(D.bg + 3);
        g.fillStyle(0xC9D6E2, 1).fillEllipse(0, 8, 156, 60);
        g.fillStyle(0xDCE6EE, 1).fillEllipse(-30, 0, 88, 48).fillStyle(0xE6EEF4, 1).fillEllipse(22, -4, 104, 56);
        g.fillStyle(0xFFFFFF, 1).fillEllipse(-26, -8, 72, 34).fillEllipse(22, -12, 80, 38).fillEllipse(-4, -16, 52, 24);
        const s = rand(0.42, 0.62);
        puffs.push({ g, a: { x: H.x + Math.cos(an) * r0 * H.rx, y: H.y + Math.sin(an) * r0 * H.ry, s },
          b: { x: H.x + Math.cos(an) * r1 * H.rx, y: H.y + Math.sin(an) * r1 * H.ry, s: s * 0.75 } });
      }
      this.rail = { puffs, k: 0, land: null };
      this.placePuffs();
    }
    this.tweens.killTweensOf(this.rail);
    this.tweens.add({ targets: this.rail, k: open ? 1 : 0, duration: open ? 1100 : 700, ease: 'Sine.inOut', onUpdate: () => this.placePuffs() });
  }
  // Zu (k = 0) sind die Buckel unsichtbar: sonst lägen sie still auf der treibenden Wolkendecke
  placePuffs() {
    const k = this.rail.k;
    for (const p of this.rail.puffs) {
      p.g.setPosition(p.a.x + (p.b.x - p.a.x) * k, p.a.y + (p.b.y - p.a.y) * k).setScale(p.a.s + (p.b.s - p.a.s) * k)
        .setAlpha(Math.min(1, k * 4));
    }
  }
  // Tafel zu: Insel und Meer im Loch ausblenden (blieben sie stehen, schimmerten sie durch die Wolken)
  hideLand() {
    const old = this.rail && this.rail.land;
    if (!old) return;
    this.rail.land = null; this.rail.want = null;
    this.tweens.add({ targets: old, alpha: 0, duration: 500, onComplete: () => old.forEach((o) => o.destroy()) });
  }
  // Die ausgewählte Lichtung von oben: das Vorschaubild genau der Insel, die man spielen wird (tools/make-views.cjs; die
  // Insel wird hier festgelegt, card.isle, ClearingScene nimmt dieselbe). Regen und Nebel als Schleier darüber.
  showLand(card) {
    const H = this.sec.hole, maps = this.registry.get('art').maps;
    if (!card.isle || !maps[card.isle]) card.isle = pickIsle(maps, card, exp.isles);
    const key = `view-${card.isle}`;
    this.rail.want = key;
    const put = () => {
      if (!this.rail || this.rail.want !== key || this.leaving) return;
      if (!this.holeMaskG) { const m = this.make.graphics({ add: false }); m.fillStyle(0xffffff).fillEllipse(H.x, H.y, H.rx * 2.1, H.ry * 2.1); this.holeMaskG = m.createGeometryMask(); }
      const sea = this.add.graphics().fillStyle(0x3A968F, 1).fillEllipse(H.x, H.y, H.rx * 2.1, H.ry * 2.1);
      const img = this.add.image(H.x, H.y + H.ry * 0.08, key), w = H.rx * 2.05;
      img.setDisplaySize(w, w * img.height / img.width);
      const veil = this.add.graphics(), v = { rain: [0x6E7F8A, 0.3], fog: [0xFFFFFF, 0.4], snow: [0xE8EEF4, 0.3], night: [0x0B1430, 0.55] }[card.weather];
      if (v) veil.fillStyle(v[0], v[1]).fillEllipse(H.x, H.y, H.rx * 2.1, H.ry * 2.1);
      if (card.dry) veil.fillStyle(0xFFE9C4, card.dry >= 2 ? 0.32 : 0.14).fillEllipse(H.x, H.y, H.rx * 2.1, H.ry * 2.1);   // Dürre/Glut: ausgeblichen
      const parts = [sea, img, veil];
      for (const o of parts) o.setDepth(D.bg + 2).setMask(this.holeMaskG).setAlpha(0);
      const old = this.rail.land;
      this.rail.land = parts;
      this.tweens.add({ targets: parts, alpha: 1, duration: this.rail.k < 0.5 ? 900 : 280 });   // beim Öffnen mit den Wolken
      if (old) this.tweens.add({ targets: old, alpha: 0, duration: 280, onComplete: () => old.forEach((o) => o.destroy()) });
    };
    if (this.textures.exists(key)) put();
    else { this.load.image(key, `art/${key}.png`); this.load.once(`filecomplete-image-${key}`, put); this.load.start(); }
  }
  // Bestätigt: Sprung bezahlen, die Kamera taucht ins Loch, weiß abblenden, Lichtung starten
  dive(card) {
    this.leaving = true;
    startClearing(card);
    this.hud.shown = exp.energy; this.hud.render();
    const H = this.sec.hole, cam = this.cameras.main;
    cam.removeBounds();
    cam.pan(H.x, H.y, 1300, 'Sine.easeIn');
    cam.zoomTo(cam.zoom * 3, 1300, 'Sine.easeIn');
    this.time.delayedCall(800, () => cam.fadeOut(500, 255, 255, 255));
    // von außen: Ivy wird auf der Plattform vom Rumpf hinuntergelassen (src/scenes/TransitScene.js), dann die Lichtung
    // nach echter Zeit, nicht nach Spielzeit: bei sehr wenigen Bildern pro Sekunde (Tablet) läuft Phaser in Zeitlupe, das
    // Abblenden käme dann kaum voran und es sähe aus, als hinge das Spiel an der Reling
    let gone = false;
    const go = () => { if (gone) return; gone = true; this.scene.start('transit', { mode: 'lower', isle: card.isle, next: ['clearing', { card }] }); };
    cam.once('camerafadeoutcomplete', go);
    const fallback = setTimeout(() => { if (this.scene.isActive()) go(); }, 2600);
    this.events.once('shutdown', () => clearTimeout(fallback));
  }
}
