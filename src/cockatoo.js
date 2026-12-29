// Kakadus (Australien, plan.md 6f „Störenfriede“, Vorschlag 23. Dezember 2026, von Andre zum Bauen freigegeben): kleine
// Schwärme, nicht zu fangen, schlicht wie die Makaken auf den Inseln. Eine Alarmanlage, an der man vorbeischleichen muss.
// - Je Schwarm 3 Vögel in einem Baum nah am Wasser (Eukalyptus am Billabong, Südbuche im Regenwald).
// - Kommt Ivy in Bewegung näher (WARN_R), stellt einer die Haube auf und späht (Vorwarnung, kostet nur Zeit). Bleibt sie stehen
//   oder geht sie wieder, beruhigt er sich. Kommt sie trotzdem näher (ALARM_R) oder läuft sie zu lange in seiner Nähe herum
//   (GRACE), fliegt der Schwarm kreischend auf: lauter Krach für alle Tiere am Wasser (makeNoise, why 'cockatoo').
// - Krach in der Nähe (Kruste, Rennen, ein anderes Tier) löst den Alarm sofort aus.
// - Mit Leise-Sohlen und bei Nebel merken sie Ivy erst später. Nachts schlafen sie: kein Alarm.
// - Nach dem Alarm kreisen sie eine Weile und landen in einem anderen Baum am Wasser (weg von Ivy), dann Ruhe (COOLDOWN).
// Aussehen: Entwurf A Gelbhaubenkakadu (Andre, 23. Dezember 2026; stil-tests/kakadu-varianten.png), Bilder cockatoo-*
// (stil-tests/kakadu.cjs: sit, wary, screech, fly, sleep).
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { callAt } from './sound.js';

const PER_TREE = 3;
const BIRD_K = 0.8;            // im Baum etwas kleiner als auf dem Entwurfsblatt (wirkten neben der Krone zu groß)
const NEAR_WATER = 230;        // Bäume höchstens so weit vom Wasser (Weltpixel, iso)
const WARN_R = 230;            // Ivy in Bewegung so nah: einer späht (Vorwarnung)
const ALARM_R = 150;           // so nah: Alarm
const QUIET_K = 0.57;          // Leise-Sohlen: Abstände so viel kleiner
const FOG_K = 0.7;             // Nebel
const GRACE = 2.2;             // so lange darf Ivy im Warnkreis herumlaufen, dann Alarm
const CALM = 2.5;              // steht sie so lange still (oder ist weg), beruhigt sich der Späher
const NOISE_R = 260;           // Krach so nah am Baum: sofort Alarm
const ALARM_NOISE = 560;       // so weit reicht ihr Geschrei (Krach für alle Tiere)
const FLY_T = 5.5;             // so lange kreisen sie
const COOLDOWN = 18;           // danach so lange kein neuer Alarm
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const TURN = [5, 14];          // so lange sitzt einer, bis er sich einmal umdreht
const turnIn = () => TURN[0] + Math.random() * (TURN[1] - TURN[0]);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);

export class Cockatoos {
  constructor(scene, n, k) {
    this.s = scene; this.k = k; this.flocks = [];
    if (!n) return;
    const isl = scene.isl, kind = isl.type === 'rainforest' ? 'beech' : 'ogum';
    const water = (isl.pond || []).map(([a, b]) => ({ x: (a - b) * 32, y: (a + b) * 16 + 16 }));
    const wd = (p) => Math.min(...water.map((w) => iso(p, w)));
    const lift = isl.lift;
    this.trees = isl.props.filter((p) => p.kind === kind && p.crown && water.length && wd(p) < NEAR_WATER && (!lift || iso(p, lift) > 260)
      && scene.onLand(p.x, p.y + 4));   // nur Bäume auf dem Land, nicht im Felsrand jenseits des Wassers (dort kommt Ivy nicht hin)
    // weit auseinander: der Reihe nach den Baum, der von den schon gewählten am weitesten weg ist
    const pick = [];
    const pool = [...this.trees].sort(() => Math.random() - 0.5);
    while (pick.length < n && pool.length) {
      pool.sort((a, b) => Math.min(...pick.map((q) => iso(q, b)), 1e9) - Math.min(...pick.map((q) => iso(q, a)), 1e9));
      const tr = pool.shift();
      if (pick.length && Math.min(...pick.map((q) => iso(q, tr))) < 300) break;
      pick.push(tr);
    }
    for (const tr of pick) {
      const F = { tree: tr, mode: 'perch', t: 0, warnT: 0, calmT: 0, cd: 0, guard: 0, from: null, to: null, birds: [] };
      for (let i = 0; i < PER_TREE; i++) {
        const off = this.seat(tr, i);
        F.birds.push({ i, ph: Math.floor(Math.random() * 48), mirror: Math.random() < 0.5, off,
          img: scene.sprite('cockatoo-sit', 0, tr.x + off.x, tr.y + off.y).setScale(k.CS * BIRD_K / scene.RES) });
      }
      this.flocks.push(F);
    }
  }
  // Sitzplatz in der Krone (relativ zum Fuß des Baums), je Vogel ein anderer
  seat(tr, i) {
    const c = tr.crown, sc = tr.scale || 1;
    const spread = [[-0.5, 0.15], [0.35, -0.1], [0.05, 0.3], [-0.2, -0.3]][i % 4];
    return { x: c.x + spread[0] * 34 * sc, y: c.y + spread[1] * 18 * sc - 12 * sc };   // in der Krone, nicht darunter
  }
  // Krach irgendwo (ClearingScene.makeNoise): nah am Baum löst er den Alarm aus
  noise(x, y, why) {
    if (why === 'cockatoo') return;
    for (const F of this.flocks) if (F.mode !== 'fly' && iso(F.tree, { x, y }) < NOISE_R) this.alarm(F);
  }
  asleep() { return !!this.s.isNight; }
  alarm(F) {
    const s = this.s;
    if (this.asleep() || F.cd > 0 || F.mode === 'fly') return;
    F.mode = 'fly'; F.t = 0; F.cd = COOLDOWN + FLY_T;
    F.from = F.tree;
    // neuer Baum: frei, weit weg von Ivy, möglichst nicht der alte
    const g = s.girl, taken = new Set(this.flocks.map((q) => q.tree));
    const opts = this.trees.filter((tr) => !taken.has(tr) && iso(tr, g) > 380).sort((a, b) => iso(b, g) - iso(a, g));
    F.to = opts.length ? opts[Math.floor(Math.random() * Math.min(3, opts.length))] : F.tree;
    const p = { x: F.tree.x + F.tree.crown.x, y: F.tree.y + F.tree.crown.y };
    callAt(s, 'parrot', p, { range: 1100, gap: 0, detune: -350 });
    s.time.delayedCall(260, () => callAt(s, 'parrot', p, { range: 1100, gap: 0, detune: -150 }));
    s.time.delayedCall(200, () => s.makeNoise(F.tree.x, F.tree.y, 'cockatoo', ALARM_NOISE));
    if (s.phase === 'play' && !s.told.cockatooAlarm) { s.told.cockatooAlarm = true; s.time.delayedCall(900, () => radio(t('cockatooAlarm'))); }
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    if (!this.flocks.length) return;
    const k = (s.isQuiet && s.isQuiet() ? QUIET_K : 1) * (s.fog ? FOG_K : 1);
    const moving = g.still < MOVING;
    for (const F of this.flocks) {
      F.t += dt; if (F.cd > 0) F.cd -= dt;
      const d = iso(F.tree, g);
      if (playing && !s.told.cockatoo && d < 420 && !this.asleep()) { s.told.cockatoo = true; radio(t('cockatooIntro')); }
      if (F.mode === 'fly') {
        if (F.t > FLY_T) { F.tree = F.to || F.tree; F.mode = 'perch'; F.t = 0; F.warnT = 0; F.birds.forEach((b) => { b.off = this.seat(F.tree, b.i); }); }
        continue;
      }
      if (!playing || this.asleep() || F.cd > 0) { F.mode = 'perch'; continue; }
      if (moving && d < ALARM_R * k) { this.alarm(F); continue; }
      if (moving && d < WARN_R * k) {
        if (F.mode !== 'wary') { F.mode = 'wary'; F.t = 0; F.warnT = 0; F.guard = Math.floor(Math.random() * PER_TREE); }
        F.warnT += dt; F.calmT = 0;
        if (F.warnT > GRACE) this.alarm(F);
      } else if (F.mode === 'wary') {
        F.calmT += dt;
        if (F.calmT > CALM || d > WARN_R * k * 1.3) { F.mode = 'perch'; F.t = 0; }
      }
    }
  }

  // Bilder: Entwurf A (stil-tests/kakadu.cjs). Sitzend knapp über der Krone, im Flug über allem; der Späher schaut zu Ivy
  draw() {
    const s = this.s, now = s.time_ || 0, F_ = this.k.FPS, g0 = s.girl;
    for (const F of this.flocks) {
      if (F.mode === 'fly') {
        const u = Math.min(1, F.t / FLY_T), a = F.from, b = F.to || F.from;
        const cx0 = a.x + a.crown.x, cy0 = a.y + a.crown.y, cx1 = b.x + b.crown.x, cy1 = b.y + b.crown.y;
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const mx = cx0 + (cx1 - cx0) * e, my = cy0 + (cy1 - cy0) * e - Math.sin(Math.PI * u) * 120;
        F.birds.forEach((bd, i) => {
          const an = now * 2.2 + i * 2.1, r = 26 + i * 8;
          const x = mx + Math.cos(an) * r, y = my + Math.sin(an) * r * 0.5;
          const key = F.t < 1.4 ? 'cockatoo-screech' : 'cockatoo-fly';   // erst kreischend auf, dann ruhiger
          // schaut dorthin, wohin er wirklich fliegt (Kreisen und Strecke zusammen)
          if (bd.fx !== undefined && Math.abs(x - bd.fx) > 0.2) bd.mirror = x > bd.fx;
          bd.fx = x;
          s.show(bd.img, key, now * F_ + bd.ph, bd.mirror);
          s.at(bd.img, x, y).setDepth(9.4e4);
        });
        continue;
      }
      const sleep = this.asleep();
      F.birds.forEach((bd) => {
        bd.fx = undefined;
        const x = F.tree.x + bd.off.x, y = F.tree.y + bd.off.y;
        const guard = F.mode === 'wary' && bd.i === F.guard;
        // dreht sich ab und zu einmal um (nicht im Schlaf)
        if (bd.turnAt === undefined) bd.turnAt = now + turnIn();
        if (guard) { if (Math.abs(g0.x - x) > 12) bd.mirror = g0.x > x; bd.turnAt = now + turnIn(); }   // schaut zu Ivy; genau unter ihm kein Hin und Her
        else if (now >= bd.turnAt) { if (!sleep) bd.mirror = !bd.mirror; bd.turnAt = now + turnIn(); }
        let key = 'cockatoo-sit', fr = now * F_ + bd.ph;
        if (sleep) key = 'cockatoo-sleep';
        else if (guard) { key = 'cockatoo-wary'; fr = Math.min(11, F.t * F_); }      // Haube hoch, bleibt oben
        s.show(bd.img, key, fr, bd.mirror);
        s.at(bd.img, x, y).setDepth(F.tree.y + 0.6);                                // knapp über der Krone (Krone p.y + 0.5)
      });
    }
  }
}
