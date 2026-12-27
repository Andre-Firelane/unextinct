// Das weite Tal (plan.md 8d.1): kurzes Bild nach jeder Heimkehr, etwa 5 Sekunden, Antippen oder Taste überspringt.
// Die neu behaltenen Tiere laufen fröhlich aus dem Tor im Fels ins Tal (Herzen, Staub), dort leben schon die geretteten
// Tiere: genau die aus der Sammlung, je Art höchstens 3, auf ihren Plätzen (Tropen, Wiese, Bach, Schnee).
// Bild aus stil-tests/tal-panorama.cjs (Entwurf D, Andre 11. Dezember 2026), Plätze und Tore in art.valley.
// Eiszeit noch nicht frei: die Glaswand vor dem Schnee ist bereift, dahinter niemand.
// Alle Tiere im selben Maßstab wie im Spiel (Andre: kein Größenunterschied für den Neuankömmling).
// Läuft über der Zuflucht (scene.launch); data: { arrivals: [{ id, sp, vk, size }], done }.
import Phaser from 'phaser';
import { coll, SPECIES_BIOME, BIOMES, biomeOpen } from '../collection.js';
import { trackTextures, sheetRes, sliceSheet, fitRes } from '../texMem.js';
import { lateBar } from '../artPack.js';

const CS = 0.8, FPS = 25;
const TROPIC = new Set(['lemur', 'parrot', 'flyingfox', 'skink']), WATER = new Set(['hippo', 'quinkana']);
// im Bach: Landkrokodil treibt (float) und schwimmt (swim) statt zu stehen und zu laufen (nur die Bewohner; Neuankömmlinge laufen an Land)
const IN_WATER = { quinkana: { idle: 'float', walk: 'swim' } };
const FLY = new Set(['parrot', 'flyingfox', 'parakeet']);   // Paradiessittich: fliegt ins Tal und kreist über seinem Platz
const SPEED = { dodo: 22, tortoise: 9, skink: 12, rail: 26, lemur: 22, hippo: 15, elephantbird: 20, ebchick: 24, mammoth: 14, rhino: 16, auk: 18, duck: 16, deer: 18, smilodon: 22, teratorn: 16, kangaroo: 30, quinkana: 16, megalania: 18, thylacine: 24, meiolania: 10, echidna: 14, parakeet: 16, thunderbird: 20 };
// Känguru: hüpft in Sätzen (Sätze/s, Weite, Luftphase wie RefugeScene SPX.kangaroo.hop), bewegt sich nur in der Luft
const HOP = { kangaroo: { rate: 1.3, len: 44, air: [0.2, 0.9] } };
const PER_SPECIES = 3, MAX_RESIDENTS = 20;
const T_IN = 0.35, T_SHOW = 4.4, T_OUT = 0.4;   // Andre: 2 s länger stehen lassen (11. Dezember 2026)
const P = (tx, ty) => ({ x: (tx - ty) * 32, y: (tx + ty) * 16 });
const zoneOf = (sp) => (SPECIES_BIOME[sp] === 'iceage' ? 'snow' : TROPIC.has(sp) ? 'tropic' : WATER.has(sp) ? 'water' : 'meadow');
const iceOpen = () => biomeOpen(BIOMES.find((b) => b.id === 'iceage'));

export class ValleyScene extends Phaser.Scene {
  constructor() { super('valley'); }
  init(data) {
    this.onDone = data.done || null;
    this.newOnes = data.arrivals || [];   // alle behaltenen Tiere kommen aus dem Tor (Andre, 11. Dezember 2026; vorher höchstens 3)
    this.t = 0; this.leaving = false;
  }
  // Tiere der Sammlung (ohne die gerade ankommenden), je Art höchstens 3
  residents(art) {
    const fresh = new Set(this.newOnes.map((a) => a.id)), per = {}, list = [];
    for (const a of coll.animals) {
      if (a.egg || fresh.has(a.id) || list.length >= MAX_RESIDENTS) continue;
      if (zoneOf(a.sp) === 'snow' && !this.ice) continue;
      if ((per[a.sp] = (per[a.sp] || 0) + 1) > PER_SPECIES) continue;
      const v = a.variant && art.variants[a.sp] && art.variants[a.sp][a.variant];
      list.push({ id: a.id, sp: a.sp, vk: v ? a.sp + a.variant : a.sp, size: v ? v.size || 1 : 1 });
    }
    return list;
  }
  preload() {
    trackTextures(this);
    const art = this.registry.get('art'), RES = this.registry.get('RES');
    this.ice = iceOpen();
    this.list = this.residents(art);
    const W = this.scale.width, s = Phaser.Math.Clamp(W * Math.min(window.devicePixelRatio || 1, 1.5) / 1600, 0.8, 1.6);
    this.glassKey = this.ice ? 'valley-glass' : 'valley-frost';
    for (const k of ['valley', this.glassKey]) if (!this.textures.exists(k)) this.load.svg(k, `art/${k}.svg`, { scale: s });
    for (const a of [...this.list, ...this.newOnes]) for (const k of ['idle', 'walk', 'fly', ...Object.values(IN_WATER[a.sp] || {})]) {
      const key = `${a.vk}-${k}`;
      if (art.sheets[key] && !this.textures.exists(key)) this.load.svg(key, `art/${key}.svg`, { scale: sheetRes(key, RES) });
    }
    lateBar(this);
  }
  create() {
    const art = this.registry.get('art'), V = art.valley;
    this.S = art.sheets; this.RES = this.registry.get('RES'); this.art = art;
    // Bögen in Einzelbilder teilen (wie in der Zuflucht; m.C: Spalten)
    for (const a of [...this.list, ...this.newOnes]) for (const k of ['idle', 'walk', 'fly', ...Object.values(IN_WATER[a.sp] || {})]) {
      const name = `${a.vk}-${k}`, m = this.S[name], R = this.RES;
      if (!m || !this.textures.exists(name) || this.textures.get(name).has(0)) continue;
      sliceSheet(this.textures.get(name), m, R);
    }
    const [x0, y0, w, h] = V.vb, cam = this.cameras.main;
    this.add.image(x0, y0, 'valley').setOrigin(0).setDisplaySize(w, h).setDepth(0);
    this.add.image(x0, y0, this.glassKey).setOrigin(0).setDisplaySize(w, h).setDepth(1e5);
    const fit = () => { const W = this.scale.width, H = this.scale.height; cam.setZoom(Math.max(W / w, H / h)).centerOn(x0 + w / 2, y0 + h / 2); };
    fit(); this.scale.on('resize', fit); this.events.once('shutdown', () => this.scale.off('resize', fit));
    // Bewohner: je Art ein Platz ihrer Zone (reihum), die Tiere einer Art verteilt drumherum
    const next = {}, home = {};
    this.figs = this.list.map((a) => {
      const z = zoneOf(a.sp), spots = V.spots[z];
      // Landkrokodil: immer der Platz mitten im Bach (der letzte Bach-Platz; der erste liegt am Ufer, dort grast das Flusspferd)
      if (!home[a.sp]) { next[z] = (next[z] || 0); home[a.sp] = IN_WATER[a.sp] ? spots[spots.length - 1] : spots[next[z]++ % spots.length]; }
      const J = IN_WATER[a.sp] ? 0.3 : 1, [hx, hy] = home[a.sp], tx = hx + Phaser.Math.FloatBetween(-J, J), ty = hy + Phaser.Math.FloatBetween(-J, J);
      return this.fig(a, P(tx, ty), { home: P(hx, hy), snow: z === 'snow' });
    });
    // Neuankömmlinge: aus dem Tor ihrer Zone, hintereinander; davor verteilt in Reihen zu dritt (je Tor gezählt)
    const perGate = {};
    this.newOnes.forEach((a) => {
      const gid = zoneOf(a.sp) === 'snow' && this.ice ? 'snow' : 'meadow', g = V.gates[gid], i = perGate[gid] = (perGate[gid] ?? -1) + 1;
      const from = P(...g.from), to = P(g.to[0] + ((i % 3) - 1) * 1.1 + (Math.floor(i / 3) % 2) * 0.5, g.to[1] + Math.floor(i / 3) * 0.8);
      const f = this.fig(a, from, { snow: g === V.gates.snow, delay: 0.15 + i * Math.min(0.35, 2.4 / Math.max(1, this.newOnes.length)), from, to, hearts: [] });
      f.img.setAlpha(0);
      this.figs.push(f);
    });
    // Überblenden von der Zuflucht: die Kamera wird sichtbar; Antippen oder Taste: gleich wieder zurück
    cam.setAlpha(0);
    this.skipCut = () => this.leave();
    document.body.classList.add('cut'); this.events.once('shutdown', () => document.body.classList.remove('cut'));   // Knöpfe unten links weg (verdeckten die Schrift, style.css)   // Tablet: Tippen in die Joystick-Hälfte (src/ui/touch.js)
    this.input.on('pointerdown', () => this.leave());
    this.input.keyboard.on('keydown', () => this.leave());
  }
  fig(a, p, o) {
    const fly = FLY.has(a.sp);
    const img = this.add.image(p.x, p.y, this.sheet(a, fly ? 'fly' : 'idle'), 0).setScale(CS / this.RES * a.size);
    return { ...a, ...o, x: p.x, y: p.y, img, fly, frame: Math.random() * 24, walkAcc: 0, mirror: Math.random() < 0.5, hop: 0,
      phase: Math.random() * Math.PI * 2, wait: Math.random() * 1.5, goal: null };
  }
  sheet(a, anim) {
    const k = `${a.vk}-${anim}`;
    if (this.S[k] && this.textures.exists(k)) return k;
    for (const alt of ['idle', 'fly', 'walk']) if (this.S[`${a.vk}-${alt}`] && this.textures.exists(`${a.vk}-${alt}`)) return `${a.vk}-${alt}`;
    return '__MISSING';
  }
  show(f, anim) {
    const key = this.sheet(f, anim), m = this.S[key];
    if (!m) { f.img.setVisible(false); return; }
    if (f.img.texture.key !== key) f.img.setTexture(key);
    f.img.setFrame(((Math.floor(f.frame) % m.N) + m.N) % m.N).setOrigin(m.FX / m.CW, m.FY / m.CH).setFlipX(!!f.mirror);
    const off = f.mirror ? (2 * m.FX - m.CW) * f.img.scaleX * this.RES * fitRes(f.img) : 0;   // große Tiere am Tablet kleiner geladen (texMem.js)
    f.img.setPosition(f.x + off, f.y + f.hop - (f.fly ? 46 : 0)).setDepth((f.snow ? 1 : 2e5) + f.y);
  }
  // läuft zu (gx, gy); gibt true zurück, wenn angekommen
  step(f, gx, gy, v, dt) {
    const dx = gx - f.x, dy = gy - f.y, l = Math.hypot(dx, dy);
    if (l < 1) return true;
    const H = HOP[f.sp];
    let s = Math.min(l, v * dt);
    if (H) { f.walkAcc += 12 * H.rate * dt; const ph = (f.walkAcc / 12) % 1; s = ph > H.air[0] && ph < H.air[1] ? Math.min(l, H.len * H.rate / (H.air[1] - H.air[0]) * dt) : 0; }
    f.x += dx / l * s; f.y += dy / l * s;
    if (Math.abs(dx) > 0.5) f.mirror = dx > 0;
    const tr = (this.art.figs[f.sp] && this.art.figs[f.sp].TRAVEL) || 40;
    if (!H) f.walkAcc += s / (tr * CS / 12);
    f.frame = f.walkAcc;
    return false;
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true;
    const cam = this.cameras.main;
    this.tweens.add({ targets: cam, alpha: 0, duration: T_OUT * 1000, onComplete: () => { const d = this.onDone; this.scene.stop(); if (d) d(); } });
  }
  update(_, ms) {
    const dt = Math.min(ms / 1000, 0.05), cam = this.cameras.main;
    this.t += dt;
    if (!this.leaving) cam.setAlpha(Math.min(1, this.t / T_IN));
    if (this.t > T_IN + T_SHOW) this.leave();
    for (const f of this.figs) {
      if (f.from) {   // Neuankömmling: rennt hüpfend ins Tal, Herzen steigen auf
        if ((f.delay -= dt) > 0) continue;
        f.img.setAlpha(Math.min(1, f.img.alpha + dt * 6));
        const v = Math.max(40, Phaser.Math.Distance.Between(f.from.x, f.from.y, f.to.x, f.to.y) / 1.9);
        const there = this.step(f, f.to.x, f.to.y, v, dt);
        if (f.fly) f.frame += dt * FPS;
        f.hop = there || f.fly ? 0 : -Math.abs(Math.sin(this.t * 9 + f.phase)) * 5;
        if (there && !f.fly) f.frame += dt * FPS;
        this.show(f, f.fly ? 'fly' : there ? 'idle' : 'walk');
        f.ht = (f.ht ?? 0) - dt;
        if (f.ht <= 0 && f.hearts.length < 4) { f.ht = 0.45; this.heart(f); }
        continue;
      }
      if (f.fly) {   // Papagei, Flughund: Kreise über ihrem Platz
        f.phase += dt * 0.9;
        const nx = f.home.x + Math.cos(f.phase) * 46, ny = f.home.y + Math.sin(f.phase) * 18;
        f.mirror = nx > f.x; f.x = nx; f.y = ny; f.frame += dt * FPS;
        this.show(f, 'fly');
        continue;
      }
      // Bewohner: stehen, dann ein paar Schritte in der Nähe ihres Platzes
      if (!f.goal) {
        f.frame += dt * FPS;
        if ((f.wait -= dt) <= 0) { const k = IN_WATER[f.sp] ? 0.3 : 1; f.goal = { x: f.home.x + Phaser.Math.FloatBetween(-40, 40) * k, y: f.home.y + Phaser.Math.FloatBetween(-20, 20) * k }; }   // im Bach nur ein Stück (er ist schmal)
        this.show(f, IN_WATER[f.sp] ? IN_WATER[f.sp].idle : 'idle');
      } else {
        if (this.step(f, f.goal.x, f.goal.y, SPEED[f.sp] || 18, dt)) { f.goal = null; f.wait = Phaser.Math.FloatBetween(0.8, 2.5); }
        this.show(f, IN_WATER[f.sp] ? IN_WATER[f.sp].walk : 'walk');
      }
    }
  }
  heart(f) {
    const hx = f.x + Phaser.Math.Between(-10, 10), hy = f.y + f.hop - f.img.displayHeight * 0.8;
    const g = this.add.graphics({ x: hx, y: hy }).setDepth(3e5);
    g.fillStyle(0xE9876D, 1).fillCircle(-3, -2, 3.4).fillCircle(3, -2, 3.4).fillTriangle(-6.2, -0.8, 6.2, -0.8, 0, 6);
    f.hearts.push(g);
    this.tweens.add({ targets: g, y: hy - 34, alpha: 0, scale: 1.3, duration: 1100, ease: 'Sine.out', onComplete: () => g.destroy() });
  }
}
