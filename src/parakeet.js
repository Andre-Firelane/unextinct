// Paradiessittich (Australien, Outback, plan.md 6f „Die Samenspur“, Andre 17. und 21. Dezember 2026).
// - Ein Schwarm aus PK_N Vögeln wohnt auf einem Termitenhügel (Nest): sitzt oben, pickt ab und zu Grassamen daneben, fliegt
//   ab und zu gemeinsam zum Trinken an eine flache Uferstelle (nur wenn kein Raubtier dort ist).
// - Fang: Ivy streut mit dem Futterbeutel Körner als Spur. Liegt ein Korn nah genug am Nest (SEED_R), fliegt der Schwarm hin
//   und pickt; dann hüpft er die Spur entlang zum nächsten Korn (CHAIN_R). Am Ende der Spur fressen sie in Ruhe = bereit,
//   aber nur weit genug vom Nest (END_MIN); nah am Nest bleiben sie wachsam, fressen kurz und fliegen zurück.
// - Das Rätsel ist das Ende der Spur: weit weg von Raubtieren und Dingos (die klauen die Körner auch, src/dingo.js).
// - Alarm (kostet nur Zeit): Kommt Ivy in Bewegung nah heran oder knirscht es in der Nähe, erstarrt der Schwarm (Ring).
//   Steht sie still oder geht weg, machen sie weiter. Kommt sie dem erstarrten Schwarm noch näher (oder wieder Krach), fliegt
//   er pfeifend auf sein Nest (erschreckt, sanfter Fang weg). Der Pfiff warnt kleine Tiere: der Ameisenigel gräbt sich ein.
//   Beim Fressen am Ende der Spur achten sie nicht auf Ivy (sonst käme man zum Aufnehmen nie heran), nur Krach stört.
// - Raubtiere (Beutelwolf, Krokodil an Land, jagender Waran) oder Dingos nah an Korn oder Ufer: sie gehen nicht hin, wer schon
//   dort ist, fliegt still zurück (zählt nicht als erschreckt, Grundregel Fairness).
// - Nach PK_CATCH Fängen fliegt der Rest des Schwarms davon.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { sfx } from './sound.js';
import { exp } from './expedition.js';

const PK_N = 4;                // Vögel im Schwarm
const PK_CATCH = 2;            // so viele holt man, dann fliegt der Rest davon
const SEED_R = 240;            // so nah am Nest muss das erste Korn liegen
const CHAIN_R = 210;           // so nah am gerade gefressenen Korn liegt das nächste der Spur
const END_MIN = 320;           // Ende der Spur mindestens so weit vom Nest, sonst nur kurz fressen
const EAT_T = 2.6;             // so lange picken sie an einem Korn unterwegs
const FEAST_T = 16;            // am Ende der Spur (bereit)
const HOP = 34;                // Tempo am Boden (trippeln)
// Dürre (plan.md 6f): je tiefer die Lichtung im Durchlauf, desto weniger Gras und desto hungriger der Schwarm (Stufe 0–2):
// er bemerkt Körner von weiter weg, pickt an den Zwischenkörnern kürzer und trippelt schneller. ?dry=0/1/2 zum Testen
const DRY = () => { const q = new URLSearchParams(location.search).get('dry'); return Math.max(0, Math.min(2, q !== null ? +q || 0 : exp.step || 0)); };
const DRY_SEED = [1, 1.15, 1.3], DRY_EAT = [1, 0.7, 0.45], DRY_HOP = [1, 1.25, 1.5];
const FLY = 150;               // Tempo im Flug
const SEE_R = 170;             // so nah darf Ivy in Bewegung kommen, dann erstarrt der Schwarm
const QUIET_R = 90;            // mit Leise-Sohlen
const FLEE_R = 110;            // kommt sie dem erstarrten Schwarm in Bewegung so nah: weg
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const CALM_T = 2.4;            // so lange muss sie stillstehen (oder weit weg sein), dann geht es weiter
const ALARM_CD = 6;            // nach der Flucht so lange keine neue Spur
const DANGER_R = 230;          // Raubtier oder Dingo so nah an Korn oder Ufer: nicht hin bzw. zurück
const WARN_R = 320;            // der Pfiff erreicht kleine Tiere so weit
const DRINK_EVERY = [28, 46];  // so oft fliegen sie trinken
const DRINK_T = 5;
const FORAGE_EVERY = [5, 11];  // so oft pickt einer neben dem Nest
const FORAGE_T = 4;
const WAIT_K = 0.8;            // steht Ivy näher als so viel mal SEE_R am Korn, warten sie, bis sie weggeht
const FOLLOW_H = 24;           // fliegt so hoch hinter Ivy her
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);
const rnd = ([a, b]) => a + Math.random() * (b - a);
const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p));

export class Parakeets {
  // k: { CS, FPS }; mounds: [{ p, img }] die Termitenhügel der Karte (der Nesthügel wird markiert: p.nest, src/echidna.js lässt ihn aus)
  constructor(scene, k, mounds = []) {
    this.s = scene; this.k = k; this.dry = DRY();
    this.list = scene.animals.filter((a) => a.sp === 'parakeet');
    this.flocks = [];
    if (!this.list.length) return;
    const w = scene.isl.spots && scene.isl.spots.water;
    // Nest: ein Hügel an Land, nicht zu nah am Wasser (die Spur soll wohin führen), gern mittelweit
    const ok = mounds.filter(({ p }) => !p.nest && scene.onLand(p.x, p.y + 20) && scene.walkable(p.x, p.y + 30, 10));
    const wd = (p) => (w ? iso(p, w) : 400);
    ok.sort((a, b) => Math.abs(wd(a.p) - 520) - Math.abs(wd(b.p) - 520));
    const nest = ok[0];
    if (!nest) { for (const a of this.list) a.state = 'gone'; return; }
    nest.p.nest = true;
    const top = 54 * [0.9, 1.15][nest.p.frame || 0] * (nest.p.scale || 1);
    const F = { nest: { x: nest.p.x, y: nest.p.y, top, flip: !!nest.p.flip }, members: [], mode: 'home', seed: null, alarmCd: 0, caught: 0,
      drinkIn: rnd(DRINK_EVERY) * 0.5, forageIn: rnd(FORAGE_EVERY), shore: w ? this.shoreSpot(w, nest.p) : null };
    this.list.slice(0, PK_N).forEach((a, i) => {
      a.flock = F; a.slot = i;
      const sl = this.slot(F, i);
      a.x = sl.x; a.y = sl.y; a.lift = sl.lift; a.home = { x: sl.x, y: sl.y };
      a.mirror = i % 2 === 1; a.back = false; a.trail = [{ x: a.x, y: a.y }];
      this.set(a, 'perch');
      F.members.push(a);
    });
    for (const a of this.list.slice(PK_N)) a.state = 'gone';
    this.flocks.push(F);
  }

  // Sitzplatz i: Spitze, Schulter (der kleine Nebenhügel), zwei unten neben dem Hügel
  slot(F, i) {
    const n = F.nest, k = n.top / 54, sx = n.flip ? -1 : 1;
    const P = [[-1, 54, 1], [16, 22, 2], [-30, 0, 6], [34, 0, 8]][i % 4];
    return { x: n.x + P[0] * k * sx, y: n.y + P[2], lift: Math.max(0, P[1] * k - 2) };
  }
  // flache Uferstelle zum Trinken: am Ufer auf der Seite zum Nest
  shoreSpot(w, nest) {
    const s = this.s, base = Math.atan2((nest.y - w.y) * 2, nest.x - w.x);
    for (const dA of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) {
      const ux = Math.cos(base + dA), uy = Math.sin(base + dA) / 2;
      let d = 0;
      for (; d < 900 && !s.onLand(w.x + ux * d, w.y + uy * d); d += 6);
      if (d >= 900) continue;
      const p = { x: w.x + ux * (d + 10), y: w.y + uy * (d + 10) };
      if (s.walkable(p.x, p.y, 8)) return { x: p.x, y: p.y, water: { x: w.x + ux * (d - 20), y: w.y + uy * (d - 20) } };
    }
    return null;
  }

  set(a, m) { a.mode = m; a.modeT = 0; }
  wild(F) { return F.members.filter((a) => a.state === 'wild' && !a.leaves); }
  ready(a) { return a.state === 'wild' && a.mode === 'eat' && a.flock.feast && a.modeT > 0.4; }
  busy(a) { const q = this.s.seq; return !!q && q.a === a; }

  // Raubtier oder Dingos nah an einem Punkt?
  danger(p, R = DANGER_R * this.k.CS / 0.8) {
    const s = this.s;
    if (s.dingos && s.dingos.list && s.dingos.list.some((d) => iso(d, p) < R)) return true;
    if (s.thunderbirds && s.thunderbirds.list.some((o) => s.thunderbirds.scary(o) && iso(o, p) < R)) return true;   // Donnervogel jagt kleine Tiere
    return s.animals.some((o) => o.state === 'wild' && iso(o, p) < R && (o.sp === 'thylacine'
      || (o.sp === 'megalania' && o.mode === 'hunt') || (o.sp === 'quinkana' && s.crocs && s.crocs.onLand(o))));
  }
  seeds() { return (this.s.fruits || []).filter((f) => !f.fish && !f.dingo && !(f.eater && f.eater.sp !== 'parakeet')); }

  fly(a, to, then, arc = 26) {
    const from = { x: a.x, y: a.y, lift: a.lift || 0 };
    const d = Math.hypot(to.x - from.x, to.y - from.y - ((to.lift || 0) - from.lift));
    a.flight = { from, to, t: 0, T: Math.max(0.5, d / (FLY * this.k.CS / 0.8)), arc, then };
    if (Math.abs(to.x - from.x) > 4) a.mirror = to.x > from.x;
    this.set(a, 'fly');
  }
  // Landeplätze rund um ein Korn (vor und neben dem Korn, nicht übereinander)
  around(p, i) {
    const CS = this.k.CS / 0.8, P = [[-16, 4], [16, 3], [-4, 12], [24, 11]][i % 4];
    return { x: p.x + P[0] * CS, y: p.y + P[1] * CS, lift: 0 };
  }
  home(F, quiet = true) {
    F.mode = 'home'; F.seed = null; F.feast = false;
    for (const a of this.wild(F)) { const sl = this.slot(F, a.slot); this.fly(a, sl, 'perch', quiet ? 22 : 40); }
  }
  // Schwarm fliegt zu Korn f (Anfang der Spur) oder trippelt dorthin (weiter auf der Spur)
  goSeed(F, f, hop) {
    F.mode = 'trail'; F.seed = f; F.feast = false; f.eater = F.members[0];
    const nx = this.seeds().filter((q) => q !== f && iso(q, f) < CHAIN_R * this.k.CS / 0.8);
    F.end = !nx.length;
    this.wild(F).forEach((a, i) => { a.goal = this.around(f, i); if (hop) this.set(a, 'hop'); else this.fly(a, a.goal, 'eat', 30); });
  }

  // erstarren (Alarm, kostet nur Zeit)
  freeze(F) {
    const s = this.s;
    for (const a of this.wild(F)) {
      if (a.mode === 'fly') continue;
      if (this.busy(a)) { s.seq = null; s.girl.anim = 'idle'; s.girl.frame = 0; }
      if (a.mode !== 'alarm') a.was = a.mode;
      a.wasT = a.modeT; this.set(a, 'alarm'); a.alarmLeft = 1; s.faceTo(a, s.girl, true);
    }
    F.frozen = true;
    if (!s.told.pkFreeze && s.phase === 'play') { s.told.pkFreeze = true; radio(t('pkFreeze'), null, () => F.frozen); }
  }
  // pfeifend aufs Nest (erschreckt); der Pfiff warnt kleine Tiere
  flee(F) {
    const s = this.s, n = F.nest;
    F.frozen = false; F.alarmCd = ALARM_CD;
    if (F.seed) { F.seed.eater = null; }
    for (const a of this.wild(F)) { a.spooked = true; a.alertT = 1.2; }
    this.home(F, false);
    sfx('parrot', { detune: 900 });
    for (const e of s.animals) if (e.sp === 'echidna' && e.state === 'wild' && iso(e, n) < WARN_R * this.k.CS / 0.8 * 1.6 && s.echidnas) s.echidnas.scare(e, n.x, n.y, 'parakeet');
    if (!s.told.pkFlee && s.phase === 'play') { s.told.pkFlee = true; s.time.delayedCall(700, () => radio(t('pkFlee'))); }
  }
  // Krach in der Nähe: erstarren; schon erstarrt: weg (erschreckt). Fressen am Ende der Spur stört nur echter Krach, kein Schritt
  scare(a, x, y, why) {
    const F = a.flock;
    if (a.state !== 'wild' || !F || a.mode === 'fly') return false;
    if (why === 'parakeet') return false;
    if (F.frozen) { this.flee(F); return true; }
    this.freeze(F);
    return false;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', CS = this.k.CS / 0.8, F_ = this.k.FPS;
    for (const F of this.flocks) {
      const W = this.wild(F);
      if (F.alarmCd > 0) F.alarmCd -= dt;
      // fliegen (auch die, die davonfliegen)
      for (const a of F.members) {
        if (a.state !== 'wild' || a.mode !== 'fly') continue;
        a.modeT += dt;
        const L = a.flight, k = Math.min(1, (L.t += dt) / L.T), e = ease(k);
        a.x = L.from.x + (L.to.x - L.from.x) * e; a.y = L.from.y + (L.to.y - L.from.y) * e;
        a.lift = L.from.lift + ((L.to.lift || 0) - L.from.lift) * e + L.arc * Math.sin(Math.PI * k);
        if (k >= 1) {
          a.lift = L.to.lift || 0;
          if (L.then === 'gone') { a.state = 'gone'; continue; }
          this.set(a, L.then);
          // Blick zum Korn bzw. zum Wasser
          if (L.then === 'eat' && F.seed) a.mirror = F.seed.x > a.x;
          if (L.then === 'drink' && F.shore) a.mirror = F.shore.water.x > a.x;
        }
      }
      if (!W.length) continue;
      if (playing && !s.told.pkIntro && W.some((a) => iso(g, a) < 520)) { s.told.pkIntro = true; radio(t('pkIntro'), null, () => W.some((a) => a.state === 'wild')); }
      const moving = g.still < MOVING, dG = Math.min(...W.map((a) => iso(g, a)));
      const seeR = (s.isQuiet() ? QUIET_R : SEE_R) * CS * s.seeK();
      const busy = W.some((a) => this.busy(a));

      // Alarm: erstarrt; Ivy steht still oder ist weit weg → weiter; kommt sie noch näher → weg
      if (F.frozen) {
        if (playing && moving && dG < FLEE_R * CS) { this.flee(F); continue; }
        for (const a of W) {
          a.modeT += dt;
          if (!moving || dG > seeR * 1.4) a.alarmLeft -= dt / CALM_T * (dG > seeR * 2 ? 2 : 1);
        }
        if (W.every((a) => a.mode !== 'alarm' || a.alarmLeft <= 0)) {
          F.frozen = false;
          for (const a of W) if (a.mode === 'alarm') { this.set(a, a.was || 'perch'); a.modeT = a.wasT || 0; }
        }
        continue;
      }
      // Ivy kommt in Bewegung nah heran (nicht beim Fressen am Ende der Spur)
      if (playing && !busy && moving && !F.feast && dG < seeR && W.some((a) => a.mode !== 'fly')) { this.freeze(F); continue; }

      if (F.mode === 'home') {
        // Körner in Reichweite des Nests? Dann los (nicht kurz nach einer Flucht, nicht zu Raubtieren)
        const f = playing && F.alarmCd <= 0 && this.seeds().filter((q) => iso(q, F.nest) < SEED_R * DRY_SEED[this.dry] * CS && !this.danger(q))
          .sort((p, q) => iso(p, F.nest) - iso(q, F.nest))[0];
        // erst wenn Ivy vom Korn weg ist (Andre, 22. Dezember 2026: sie flogen sofort hin und erschraken, weil Ivy noch daneben stand)
        const wait = f && iso(g, f) < seeR * WAIT_K;
        F.waitT = wait ? (F.waitT || 0) + dt : 0;   // Hinweis erst, wenn sie eine Weile am Korn stehen bleibt
        if (F.waitT > 3 && !s.told.pkWait) { s.told.pkWait = true; radio(t('pkWait'), null, () => F.mode === 'home'); }
        if (f && !wait && W.every((a) => a.mode === 'perch' || a.mode === 'forage')) {
          this.goSeed(F, f, false);
          if (!s.told.pkSeed) { s.told.pkSeed = true; radio(t('pkSeed'), null, () => F.mode === 'trail'); }
          continue;
        }
        // trinken gehen (alle zusammen)
        if (playing && F.shore && (F.drinkIn -= dt) <= 0) {
          F.drinkIn = rnd(DRINK_EVERY);
          if (!this.danger(F.shore) && W.every((a) => a.mode === 'perch')) {
            F.mode = 'drink';
            W.forEach((a, i) => this.fly(a, this.around(F.shore, i), 'drink', 34));
            continue;
          }
        }
        // einer pickt neben dem Nest Grassamen
        if ((F.forageIn -= dt) <= 0) {
          F.forageIn = rnd(FORAGE_EVERY);
          const a = W.filter((b) => b.mode === 'perch')[Math.floor(Math.random() * 4)];
          if (a) { const sx = Math.random() < 0.5 ? -1 : 1; this.fly(a, { x: F.nest.x + sx * (30 + Math.random() * 20) * CS, y: F.nest.y + (6 + Math.random() * 10) * CS, lift: 0 }, 'forage', 14); }
        }
        for (const a of W) {
          if (a.mode === 'fly') continue;
          a.modeT += dt;
          if (a.mode === 'forage' && a.modeT > FORAGE_T) this.fly(a, this.slot(F, a.slot), 'perch', 14);
        }
      } else if (F.mode === 'drink') {
        if (this.danger(F.shore)) { this.home(F); continue; }
        for (const a of W) { if (a.mode !== 'fly') a.modeT += dt; }
        if (W.every((a) => a.mode === 'drink' && a.modeT > DRINK_T)) this.home(F);
      } else if (F.mode === 'trail') {
        const f = F.seed;
        // Korn weg (Dingo, anderes Tier) oder Raubtier dort: zurück aufs Nest (still)
        if (!f || !s.fruits.includes(f) || f.dingo || this.danger(f)) {
          if (f && f.eater && f.eater.sp === 'parakeet') f.eater = null;
          if (!busy) { this.home(F); continue; }
        }
        for (const a of W) {
          if (a.mode === 'fly') continue;
          a.modeT += dt;
          if (a.mode === 'hop') {
            const st = s.step(a, a.goal, HOP * DRY_HOP[this.dry] * CS * dt, false, true);
            a.moving = st > 0; if (st > 0) s.walkFrames(a, st, dt);
            if (dist(a, a.goal) < 3 || a.modeT > 12) { this.set(a, 'eat'); a.moving = false; a.mirror = f.x > a.x; }
          }
        }
        // alle am Korn: Ende der Spur weit genug vom Nest = in Ruhe fressen (bereit)
        if (W.every((a) => a.mode === 'eat') && !F.feast && F.end && iso(f, F.nest) > END_MIN * CS) {
          F.feast = true; F.feastT = 0;
          if (!s.told.pkFeast) { s.told.pkFeast = true; radio(t('pkFeast'), null, () => F.feast); }
        }
        const eatT = Math.min(...W.map((a) => (a.mode === 'eat' ? a.modeT : 0)));
        if (F.feast && W.every((a) => a.mode === 'eat')) {
          if (eatT > FEAST_T && !busy) { s.removeFruit(f); this.home(F); }
        } else if (W.every((a) => a.mode === 'eat') && eatT > EAT_T * DRY_EAT[this.dry]) {
          // Korn aufgefressen: weiter zum nächsten der Spur, sonst heim; steht Ivy noch am nächsten Korn, picken sie weiter und warten
          const nx = this.seeds().filter((q) => q !== f && iso(q, f) < CHAIN_R * CS && !this.danger(q)).sort((p, q) => iso(p, f) - iso(q, f))[0];
          if (nx && iso(g, nx) < seeR * WAIT_K) continue;
          s.removeFruit(f);
          if (nx) this.goSeed(F, nx, true);
          else {
            if (!F.end || iso(f, F.nest) <= END_MIN * CS) { if (!s.told.pkNear) { s.told.pkNear = true; radio(t('pkNear')); } }
            this.home(F);
          }
        }
      }
    }
  }

  // Fang: nach PK_CATCH Fängen fliegt der Rest davon, sonst zurück aufs Nest
  caught(a) {
    const F = a.flock;
    if (!F) return;
    F.caught++;
    F.frozen = false;
    const rest = this.wild(F).filter((b) => b !== a);
    if (F.caught >= PK_CATCH) {
      for (const b of rest) {
        b.leaves = true; b.alertT = 1.2;
        const sx = b.x < this.s.girl.x ? -1 : 1;
        this.fly(b, { x: b.x + sx * 520, y: b.y - 260, lift: (b.lift || 0) + 220 }, 'gone', 80);
      }
      if (F.seed && this.s.fruits.includes(F.seed)) F.seed.eater = null;
      F.mode = 'gone';
      return;
    }
    if (F.seed && this.s.fruits.includes(F.seed)) F.seed.eater = null;
    F.alarmCd = ALARM_CD;
    F.mode = 'home'; F.seed = null; F.feast = false;
    for (const b of rest) { b.alertT = 1.2; this.fly(b, this.slot(F, b.slot), 'perch', 40); }
  }
  followLift(a, dt) { a.lift += (FOLLOW_H + 3 * Math.sin(this.s.time_ * 3.2 + a.i) - (a.lift || 0)) * Math.min(1, dt * 3); }

  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS, T = this.s.time_ * F + 13 * a.i;
    if (a.state === 'follow') return ['parakeet-fly', T * 1.3];
    if (a.mode === 'fly') return ['parakeet-fly', T * 1.3];
    if (a.mode === 'alarm') return ['parakeet-alarm', T];
    if (a.mode === 'eat' || a.mode === 'forage') return ['parakeet-eat', T];
    if (a.mode === 'drink') return ['parakeet-drink', T];
    if (a.mode === 'hop' && a.moving) return ['parakeet-walk', a.walkAcc];
    if (a.mode === 'perch' && this.s.isNight) return ['parakeet-sleep', T];
    return ['parakeet-idle', T];
  }
}
