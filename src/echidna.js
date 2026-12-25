// Ameisenigel (Riesenschnabeligel, Megalibgwilia; Australien, Outback, plan.md 6f „Der Schnorchler“, Andre 17. und 21. Dezember 2026).
// - Er kühlt sich im Wasserloch ab, nur die Schnauzenspitze schaut heraus. Im Wasser ist er nicht zu holen.
// - Abgekühlt (COOL) watschelt er zu einem aufgemachten Termitenhügel und schleckt Termiten = bereit, danach zurück ins Wasser.
// - Wer macht den Hügel auf?
//   · Ivy gräbt selbst (Handschaufel, an einem geschlossenen Hügel): kleines Loch, wenig Duft. Er kommt nur, wenn der Hügel nah
//     am Wasser liegt (NEAR_R), zögerlich mit Pausen, und frisst kurz (LICK_SMALL).
//   · Ein großes Tier bricht ihn weit auf (Termiten wimmeln, der Duft reicht bis ins Wasser): Er kommt von überall, zielstrebig
//     und schnell, frisst lange und ganz vertieft (Schritte und kleiner Krach stören ihn dann nicht).
//     Hornschildkröte frisst Körner auf dem Hügel, Krokodil schnappt einen Fisch auf dem Hügel, Riesenwaran rennt bei der Jagd
//     hindurch. Dingos scharren nach Körnern auf dem Hügel und öffnen ihn nur halb (wie Ivys Loch).
//   · Von selbst bricht kein Tier einen Hügel auf, nur wenn Ivy es auslöst (Futter, Fisch, Futterspur).
// - Alarm (kostet nur Zeit): Läuft Ivy nah auf ihn zu, während er an Land unterwegs ist, oder knirscht es in der Nähe, gräbt er
//   sich senkrecht ein, nur ein Stachelfleck bleibt (Ring). Beim Schlecken sieht er Ivy nicht, nur Krach stört ihn. Steht Ivy still oder geht weg, kommt er wieder heraus und macht weiter. Kommt sie dem
//   Eingegrabenen ganz nah, watschelt er zurück ins Wasser (erschreckt, sanfter Fang weg).
// - Dingos in der Nähe: er gräbt sich ein und wartet (zählt nicht als erschreckt, Grundregel Fairness). Liegen Raubtiere
//   (Beutelwolf, jagender Waran, Krokodil an Land) oder Dingos am Hügel, geht er gar nicht erst hin.
import { radio } from './ui/radio.js';
import { t } from './text.js';

const COOL = [7, 11];          // so lange kühlt er sich im Wasser ab, bevor er losgeht (und nach jedem Ausflug)
const NEAR_R = 300;            // kleines Loch: nur Hügel höchstens so weit vom Ufer (Weg an Land)
const SWIM = 22;               // Schwimmen
const WALK_SMALL = 16;         // zögerlich zum kleinen Loch (mit Pausen)
const WALK_BIG = 30;           // zielstrebig zum weit offenen Hügel
const WALK_BACK = 22;          // zurück zum Wasser
const RUN = 40;                // erschreckt ins Wasser
const HESITATE = [1.2, 0.9];   // kleines Loch: so lange laufen, dann so lange stehen und schnuppern
const LICK_SMALL = 7;          // so lange schleckt er am kleinen Loch
const LICK_BIG = 22;           // und am weit offenen Hügel
const LICK_DRY = [1, 0.8, 0.6]; // je heißer die Dürre-Stufe (src/drought.js), desto kürzer die Ausflüge (plan.md 6f Ameisenigel)
const LICK_DX = 44;            // Abstand Hügel–Fuß beim Schlecken (Weltpixel, Figur mal CS)
const SEE_R = 130;             // so nah darf Ivy (in Bewegung) an Land kommen, dann gräbt er sich ein
const QUIET_R = 70;            // mit Leise-Sohlen erst so nah
const TOO_NEAR = 62;           // kommt Ivy dem Eingegrabenen so nah (in Bewegung): zurück ins Wasser, erschreckt
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const CALM_T = 3;              // so lange muss Ivy stillstehen (oder weg sein), dann kommt er wieder heraus
const DIG_T = 24 / 12;         // eingraben (Bilder des Bogens bei 12 je Sekunde)
const EMERGE_T = 1.2;          // wieder herauskommen
const DINGO_R = 220;           // Dingos so nah: eingraben bzw. nicht hingehen
const PRED_R = 240;            // Raubtiere so nah am Hügel: nicht hingehen
const MOUND_R = 58;            // Futter/Fisch so nah am Hügel = „auf dem Hügel“
const BREAK_R = 40;            // jagender Waran so nah am Hügel: bricht hindurch
const STUCK = 14;              // kommt er an Land so lange nicht an, gibt er auf
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);
const rnd = ([a, b]) => a + Math.random() * (b - a);

export class Echidnas {
  // k: { CS, FPS }; mounds: [{ p (Kartenobjekt), img }] die Termitenhügel der Karte
  constructor(scene, k, mounds = []) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'echidna' && !a.fam);
    // nur Hügel, an die man herankommt (nicht im Randgürtel)
    this.mounds = mounds.filter(({ p }) => !p.nest && scene.onLand(p.x, p.y + 20) && scene.walkable(p.x, p.y + 30, 10))
      .map(({ p, img }) => ({ x: p.x, y: p.y, frame: p.frame || 0, flip: !!p.flip, scale: p.scale, img, open: null, near: !!p.near }));
    this.puffs = [];
    this.dust = scene.add.graphics().setDepth(9.04e4);
    const w = scene.isl.spots && scene.isl.spots.water;
    const used = [];
    for (const a of this.list) {
      a.home = this.homeSpot(w, used) || { x: a.x, y: a.y };
      used.push(a.home);
      a.x = a.home.x; a.y = a.home.y;
      this.set(a, 'swim'); a.cool = rnd(COOL) * (0.4 + Math.random() * 0.6); a.mound = null; a.route = null; a.mirror = Math.random() < 0.5; a.back = false;
    }
  }

  // Platz im Wasser nah am Ufer (in eine zufällige Richtung, nicht zu nah an einem anderen Igel)
  homeSpot(w, used) {
    const s = this.s;
    if (!w) return null;
    for (let k = 0; k < 60; k++) {
      const an = Math.random() * Math.PI * 2, ux = Math.cos(an), uy = Math.sin(an) / 2;
      let d = 0;
      for (; d < 900 && !s.onLand(w.x + ux * d, w.y + uy * d); d += 6);
      if (d >= 900) continue;
      const k2 = Math.max(0, d - 34), p = { x: w.x + ux * k2, y: w.y + uy * k2 };
      if (s.onLand(p.x, p.y) || used.some((q) => iso(q, p) < 140)) continue;
      return p;
    }
    return { x: w.x, y: w.y };
  }

  set(a, m) { a.mode = m; a.modeT = 0; }
  ready(a) { return a.state === 'wild' && a.mode === 'lick' && a.modeT > 0.5; }
  busy(a) { const q = this.s.seq; return !!q && q.a === a; }
  onLand(a) { return ['climbOut', 'toMound', 'sniff', 'lick', 'back', 'flee', 'dig', 'hidden', 'emerge'].includes(a.mode); }
  inWater(a) { return a.state === 'wild' && ['swim', 'swimOut', 'swimIn'].includes(a.mode); }

  // ---------- Termitenhügel ----------
  // geschlossener Hügel in Ivys Nähe (für die Handschaufel)
  closedNear(p, r = 56) { return this.mounds.filter((m) => !m.open && iso(m, p) < r).sort((q, w) => iso(q, p) - iso(w, p))[0] || null; }
  // aufmachen: kind 'small' (Ivy, Dingos) oder 'big' (großes Tier); by: wer
  open(m, kind, by) {
    if (!m || m.open === 'big' || (m.open === 'small' && kind === 'small')) return;
    const s = this.s, first = !m.open;
    m.open = kind;
    if (m.img) m.img.setVisible(false);
    if (m.openImg) m.openImg.destroy();
    const img = s.sprite('prop-termiteopen', m.frame + (kind === 'big' ? 2 : 0), m.x, m.y);
    if (m.scale) img.setScale(m.scale / s.RES);
    img.setFlipX(m.flip).setDepth(m.y);
    m.openImg = img;
    for (let i = 0; i < (kind === 'big' ? 16 : 8); i++) {
      const w = Math.PI * 2 * i / 8 + Math.random() * 0.4, sp = kind === 'big' ? 60 : 34;
      this.puffs.push({ x: m.x, y: m.y - (kind === 'big' ? 30 : 8), vx: Math.cos(w) * sp, vy: Math.sin(w) * sp * 0.4 - 40, r: 1.6 + Math.random() * 1.6, t: 0, life: 0.6, col: Math.random() < 0.3 ? 0xF2E6CC : 0xB06A3C });
    }
    if (kind === 'big' && by !== 'ivy' && !s.told.echBig) { s.told.echBig = true; s.time.delayedCall(600, () => radio(t('echBig'))); }
    if (kind === 'small' && first && by === 'ivy' && this.list.some((a) => a.state === 'wild')) {
      const far = this.list.every((a) => this.landWay(a, m) > NEAR_R * this.k.CS / 0.8);
      if (far && !s.told.echFar) { s.told.echFar = true; s.time.delayedCall(500, () => radio(t('echFar'))); }
    }
  }
  // Futter oder Fisch wird gefressen (Hornschildkröte, Krokodil, Dingos): lag es auf einem Hügel, geht der auf
  fed(f, by) {
    if (!f) return;
    const m = this.mounds.filter((q) => iso(q, f) < MOUND_R * this.k.CS / 0.8).sort((q, w) => iso(q, f) - iso(w, f))[0];
    if (m) this.open(m, by === 'dingo' ? 'small' : 'big', by);
  }

  // Raubtier oder Dingos nah an einem Punkt?
  danger(p, R) {
    const s = this.s;
    const D = s.dingos;
    if (D && D.list && D.list.some((d) => iso(d, p) < R)) return 'dingo';
    if (s.thunderbirds && s.thunderbirds.list.some((o) => s.thunderbirds.scary(o) && iso(o, p) < PRED_R * this.k.CS / 0.8)) return 'pred';   // Donnervogel
    const pr = s.animals.some((o) => o.state === 'wild' && iso(o, p) < PRED_R * this.k.CS / 0.8 && (o.sp === 'thylacine'
      || (o.sp === 'megalania' && o.mode === 'hunt') || (o.sp === 'quinkana' && s.crocs && s.crocs.onLand(o))));
    return pr ? 'pred' : null;
  }
  // Platz zum Schlecken: vor dem Hügel, auf der Seite zum Wasser
  lickSpot(m, home) {
    const s = this.s, CS = this.k.CS, pref = Math.sign(home.x - m.x) || 1;
    for (const side of [pref, -pref]) {
      const p = { x: m.x + side * LICK_DX * CS / 0.8, y: m.y + 6 };
      if (s.onLand(p.x, p.y) && s.walkable(p.x, p.y, 8)) return p;
    }
    return null;
  }
  // Weg an Land vom Ufer bis zum Hügel (für diesen Igel); Infinity, wenn er nicht hinkommt
  landWay(a, m) {
    const L = this.lickSpot(m, a.home), R = L && this.s.hippoRoute(a.home, L);
    return R ? iso(R.e, L) : Infinity;
  }
  // welchen offenen Hügel nimmt er? weit offene von überall, kleine nur nah am Wasser; frei von Gefahr und anderen Igeln
  pick(a) {
    const CS = this.k.CS;
    const ok = this.mounds.filter((m) => m.open && !m.taken && (m.open === 'big' || this.landWay(a, m) < NEAR_R * CS / 0.8) && !this.danger(m, DINGO_R * CS / 0.8));
    ok.sort((p, q) => (p.open === 'big' ? 0 : 1) - (q.open === 'big' ? 0 : 1) || iso(p, a.home) - iso(q, a.home));
    for (const m of ok) {
      const L = this.lickSpot(m, a.home);
      const R = L && this.s.hippoRoute(a.home, L);
      if (R) return { m, L, R };
    }
    return null;
  }

  // eingraben (Alarm, kostet nur Zeit); why: 'ivy' oder 'dingo'
  hide(a, why) {
    const s = this.s;
    if (this.busy(a)) { s.seq = null; s.girl.anim = 'idle'; s.girl.frame = 0; }
    a.hideFrom = a.mode === 'dig' || a.mode === 'hidden' || a.mode === 'emerge' ? a.hideFrom : a.mode;
    a.hideFor = a.mode === 'lick' ? Math.max(2, a.lickFor - a.modeT) : a.lickFor;
    this.set(a, 'dig'); a.alarmLeft = 1; a.hideWhy = why; a.moving = false;
    if (why === 'dingo') { if (!s.told.echDingo) { s.told.echDingo = true; radio(t('echDingo'), null, () => a.state === 'wild'); } }
    else if (!s.told.echHide) { s.told.echHide = true; radio(t('echHide'), null, () => a.state === 'wild' && (a.mode === 'dig' || a.mode === 'hidden')); }
  }
  // zurück ins Wasser (fertig, aufgegeben oder erschreckt)
  goBack(a, run = false) {
    if (a.mound) { a.mound.taken = null; a.mound = null; }
    this.set(a, run ? 'flee' : 'back');
  }
  // Krach in der Nähe (Schritte auf der Kruste, Rufe, Keulenschlag): an Land gräbt er sich ein; ganz vertieft am weit offenen
  // Hügel stören ihn nur laute Tiere. Kostet nur Zeit (false: nicht erschreckt).
  scare(a, x, y, why) {
    if (a.state !== 'wild' || !['toMound', 'sniff', 'lick', 'back'].includes(a.mode)) return false;
    if (a.mode === 'lick' && a.deep && (why === 'ground' || why === 'echidna')) return false;
    this.hide(a, 'ivy');
    return false;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', CS = this.k.CS, F = this.k.FPS;
    // aufgebrochen von einem großen Tier: jagender Riesenwaran rennt durch einen Hügel
    for (const o of s.animals) {
      if (o.sp !== 'megalania' || o.state !== 'wild' || o.mode !== 'hunt') continue;
      for (const m of this.mounds) if (m.open !== 'big' && iso(m, o) < BREAK_R * CS / 0.8) this.open(m, 'big', 'megalania');
    }
    for (const a of this.list) {
      if (a.state !== 'wild') { if (a.mound) { a.mound.taken = null; a.mound = null; } continue; }
      a.modeT += dt; a.moving = false;
      const busy = this.busy(a), R = a.route;
      if (playing && !s.told.echIntro && iso(g, a) < 460) { s.told.echIntro = true; radio(t('echIntro'), null, () => a.state === 'wild'); }
      const walk = (p, v) => { const st = s.step(a, p, v * dt, false, true); if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); } return dist(a, p) < 3; };
      const glide = (p, v) => { const st = s.step(a, p, v * dt, true); if (st > 0) { a.moving = true; a.walkAcc += dt * F * 0.6; } return dist(a, p) < 1.5; };
      const moving = g.still < MOVING, d = iso(g, a);
      // unterwegs an Land: Ivy kommt in Bewegung nah heran → eingraben. Beim Schlecken achtet er nicht auf sie (sonst käme
      // man zum Aufnehmen nie nah genug heran), nur Krach stört ihn dann (scare), am weit offenen Hügel nicht einmal der
      if (playing && !busy && moving && ['toMound', 'sniff', 'back'].includes(a.mode)
        && d < (s.isQuiet() ? QUIET_R : SEE_R) * CS / 0.8) { this.hide(a, 'ivy'); continue; }
      // Dingos kommen: eingraben und warten
      if (playing && ['toMound', 'sniff', 'lick', 'back'].includes(a.mode) && this.danger(a, DINGO_R * CS / 0.8) === 'dingo') { this.hide(a, 'dingo'); continue; }

      if (a.mode === 'swim') {
        if (dist(a, a.home) > 2) glide(a.home, SWIM);
        a.cool -= dt;
        if (!playing || a.cool > 0) continue;
        const q = this.pick(a);
        if (!q) { a.cool = 1.5; continue; }
        a.mound = q.m; q.m.taken = a; a.goal = q.L; a.route = q.R; a.deep = q.m.open === 'big';
        a.lickFor = (a.deep ? LICK_BIG : LICK_SMALL) * LICK_DRY[this.s.dry || 0];
        this.set(a, 'swimOut');
      } else if (a.mode === 'swimOut') {
        if (glide(R.w, SWIM)) this.set(a, 'climbOut');
      } else if (a.mode === 'climbOut') {
        if (glide(R.e, WALK_SMALL)) { this.set(a, 'toMound'); a.hesT = 0; }
      } else if (a.mode === 'toMound') {
        if (!a.mound || !a.mound.open) { this.goBack(a); continue; }
        // weit offen gegangen, während er unterwegs war: jetzt zielstrebig
        if (a.mound.open === 'big' && !a.deep) { a.deep = true; a.lickFor = LICK_BIG * LICK_DRY[this.s.dry || 0]; }
        if (this.danger(a.mound, PRED_R * CS / 0.8) === 'pred') { this.goBack(a); continue; }
        if (!a.deep && (a.hesT += dt) > HESITATE[0]) { a.hesT = 0; this.set(a, 'sniff'); continue; }
        if (walk(a.goal, a.deep ? WALK_BIG : WALK_SMALL)) {
          this.set(a, 'lick'); a.mirror = a.mound.x > a.x; a.back = false;
          if (!s.told.echLick) { s.told.echLick = true; radio(t(a.deep ? 'echLickBig' : 'echLick'), null, () => a.mode === 'lick' && a.state === 'wild'); }
        } else if (a.modeT > STUCK) this.goBack(a);
      } else if (a.mode === 'sniff') {
        // zögert am kleinen Loch: stehen bleiben, Schnauze hoch, schnuppern
        if (a.modeT > HESITATE[1]) { this.set(a, 'toMound'); a.hesT = 0; }
      } else if (a.mode === 'lick') {
        if (a.modeT > a.lickFor && !busy) {
          if (!a.deep && !s.told.echSmall) { s.told.echSmall = true; radio(t('echSmall')); }
          this.goBack(a);
        }
      } else if (a.mode === 'back' || a.mode === 'flee') {
        if (!R) { this.set(a, 'swimIn'); continue; }
        if (walk(R.e, a.mode === 'flee' ? RUN : WALK_BACK) || a.modeT > STUCK) { a.x = R.e.x; a.y = R.e.y; this.set(a, 'climbIn'); }
      } else if (a.mode === 'climbIn') {
        if (glide(R.w, WALK_BACK)) this.set(a, 'swimIn');
      } else if (a.mode === 'swimIn') {
        if (glide(a.home, SWIM)) { this.set(a, 'swim'); a.cool = rnd(COOL); a.route = null; a.deep = false; }
      } else if (a.mode === 'dig') {
        if (a.modeT > DIG_T) this.set(a, 'hidden');
      } else if (a.mode === 'hidden') {
        // Ivy kommt dem Eingegrabenen ganz nah: zurück ins Wasser (erschreckt)
        if (playing && moving && d < TOO_NEAR * CS / 0.8) {
          a.spooked = true; this.set(a, 'emerge'); a.thenFlee = true;
          if (!s.told.echFlee) { s.told.echFlee = true; radio(t('echFlee')); }
          continue;
        }
        const dingo = this.danger(a, DINGO_R * CS / 0.8) === 'dingo';
        if (!dingo && (!moving || d > SEE_R * 1.4 * CS / 0.8)) a.alarmLeft -= dt / CALM_T * (d > SEE_R * 2 * CS / 0.8 ? 2 : 1);
        if (a.alarmLeft <= 0) { this.set(a, 'emerge'); a.thenFlee = false; }
      } else if (a.mode === 'emerge') {
        if (a.modeT > (a.thenFlee ? EMERGE_T * 0.5 : EMERGE_T)) {
          const from = a.hideFrom;
          if (a.thenFlee) this.goBack(a, true);
          else if ((from === 'lick' || from === 'toMound' || from === 'sniff') && a.mound && a.mound.open) {
            if (from === 'lick') { this.set(a, 'lick'); a.lickFor = a.hideFor; a.mirror = a.mound.x > a.x; } else this.set(a, 'toMound');
          } else this.goBack(a);
        }
      }
    }
    // Erde und Termiten fliegen beim Aufmachen
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    const dd = this.dust;
    dd.clear();
    for (const p of this.puffs) { dd.fillStyle(p.col, 1 - p.t / p.life); dd.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  }
  // Graben läuft (Ivy am Hügel): rote Erde fliegt
  digging(m, dt) {
    if (Math.random() < dt * 10) {
      const side = Math.random() < 0.5 ? -1 : 1;
      this.puffs.push({ x: m.x + side * 6, y: m.y - 6, vx: side * (20 + Math.random() * 30), vy: -50 - Math.random() * 40, r: 1.6 + Math.random() * 1.8, t: 0, life: 0.6, col: Math.random() < 0.3 ? 0xF2E6CC : 0x9C7A5A });
    }
  }

  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS, T = this.s.time_ * F + 13 * a.i;
    if (a.mode === 'swim' || a.mode === 'swimOut' || a.mode === 'swimIn') return ['echidna-swim', T];
    if (a.mode === 'lick') return ['echidna-lick', T];
    if (a.mode === 'dig') return ['echidna-dig', Math.min(23, a.modeT * F)];
    if (a.mode === 'hidden') return ['echidna-hidden', T];
    if (a.mode === 'emerge') return ['echidna-dig', Math.max(0, 23 - a.modeT / (a.thenFlee ? EMERGE_T * 0.5 : EMERGE_T) * 23)];
    if (a.mode === 'sniff') return ['echidna-idle', 18 + a.modeT * F];
    if (a.moving) return ['echidna-walk', a.walkAcc];
    return ['echidna-idle', T];
  }
  destroy() { this.dust.destroy(); for (const m of this.mounds) if (m.openImg) m.openImg.destroy(); }
}
