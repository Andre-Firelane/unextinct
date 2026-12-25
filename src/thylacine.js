// Beutelwolf (Australien, Outback, plan.md 6f „Der stille Verfolger“, Andre 17. und 21. Dezember 2026).
// - Tagsüber ruht er in einem Versteck zwischen Felsen. Kommt Ivy in die Nähe, schaut er heraus und folgt ihr in Abstand.
// - Er bleibt stehen, wenn Ivy stehen bleibt. Läuft sie auf ihn zu, weicht er zurück; kommt sie zu nah, droht er mit weit
//   offenem Maul (Gähn-Drohung, Aufmerksamkeits-Ring). Bleibt sie dann stehen, beruhigt er sich; geht sie weiter auf ihn zu,
//   flieht er ins Versteck (erschreckt, sanfter Fang weg).
// - Bleibt Ivy eine Weile stehen, legt er sich in seinem Abstand hin. Dort bleibt er, bis ihm langweilig wird, dann trottet
//   er zurück ins Versteck. So bestimmt Ivy, wo er liegt.
// - Solange er folgt und Ivy unterwegs ist, wächst sein Vertrauen, der Abstand wird kleiner, bis er zu ihr kommt und an
//   ihrer Hand schnuppert: bereit.
// - Vertrauen kostet: Krach (Kruste, Rufe) und laute Tiere in Ivys Schlange (dann traut er sich nicht näher). Krokodil,
//   Riesenwaran auf der Jagd und Dingos meidet er: kommen sie ihm nah, verschwindet er ins Versteck (ohne Erschrecken).
// - Nachts ist er mutiger: kleinerer Abstand, Vertrauen wächst schneller, er kommt von weiter her.
// Arten-Bonus Vertrauter (Beutelwolf in der Crew, Andre 21. Dezember 2026): eine zweite Instanz steuert ein einzelnes anderes,
// friedliches Tier (fam). Es kommt gleich zu Beginn zu Ivy und verhält sich dann wie ein Beutelwolf; sein „Versteck“ ist der
// Platz, an dem es stand. Bilder: die passenden der Art (frame).
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { LOUD } from './lineNoise.js';

const HIDE_D = [260, 600];     // Verstecke: so weit von der Mitte des Wasserlochs (am Boden gemessen)
const HIDE_GAP = 280;          // Abstand der Verstecke untereinander und zu den Schattenplätzen der Kängurus
const NOTICE = 300;            // so nah muss Ivy ans Versteck, dann schaut er heraus (nachts NOTICE_NIGHT)
const NOTICE_NIGHT = 520;
const WATCH_T = 1.3;           // so lange schaut er aus dem Versteck, bevor er herauskommt
const COOL_T = 6;              // nach der Rückkehr ins Versteck so lange Ruhe
const LOSE = 720;              // ist Ivy so weit weg, gibt er auf und geht zurück
const GAP = [200, 70];         // Abstand ohne und mit vollem Vertrauen (nachts GAP_NIGHT)
const GAP_NIGHT = [150, 60];
const SLACK = 26;              // so viel weiter weg darf Ivy sein, bevor er nachläuft
const TRUST_T = 16;            // so viele Sekunden folgen bis zum vollen Vertrauen (nachts TRUST_NIGHT)
const TRUST_NIGHT = 10;
const NOISE_COST = 0.3;        // so viel Vertrauen kostet Krach
const LIE_T = 3.5;             // Ivy steht so lange still: er legt sich hin
const BORED_T = 22;            // so lange liegt er, dann trottet er zurück ins Versteck
const GAPE_K = 0.55;           // näher als so viel mal der Abstand (und Ivy kommt näher): Gähn-Drohung
const GAPE_GRACE = 0.7;        // Drohung: so lange darf sich Ivy noch bewegen
const GAPE_CALM = 2.5;         // so lange muss Ivy stillstehen, dann beruhigt er sich
const MOVING = 0.2;            // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const SNIFF_D = 40;            // so dicht kommt er zum Schnuppern
const SNIFF_LOSE = 150;        // geht Ivy beim Schnuppern so weit weg, folgt er wieder (fast volles Vertrauen)
const AVOID = { dingo: 170, quinkana: 190, megalania: 230 };   // so nah dürfen diese Tiere an ihn heran
const TURN_DX = 14;            // erst bei so viel seitlichem Abstand dreht er sich um
const TURN_DY = 18;            // erst bei so viel Abstand nach oben oder unten wechselt er zwischen Vorder- und Rückansicht
const SEP = 70;                // zwei Beutelwölfe halten so viel Abstand voneinander (am Boden gemessen)
const HOLD = 0.45;             // nachlaufen, stehen, zurückweichen: jeweils mindestens so lange (gegen Zittern)
const WALK = 62, CATCH_UP = 110, BACK = 70, RUN = 150;         // Weltpixel pro Sekunde
const LOUD_IN_LINE = new Set([...LOUD, 'quinkana', 'megalania']);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);

export class Thylacines {
  // k: { CS, FPS, vRef }; fam: das Tier des Arten-Bonus Vertrauter (sonst null: alle Beutelwölfe der Lichtung)
  constructor(scene, k, fam = null) {
    this.s = scene; this.k = k; this.fam = !!fam;
    this.list = fam ? [fam] : scene.animals.filter((a) => a.sp === 'thylacine');
    this.spots = !fam && this.list.length ? this.hideSpots(this.list.length + 1) : [];
    this.list.forEach((a, i) => {
      const p = fam ? { x: a.x, y: a.y, mirror: a.mirror } : this.spots[i] || { x: a.x, y: a.y };
      a.x = p.x; a.y = p.y; a.den = p; a.mirror = p.mirror;
      a.mode = fam ? 'follow' : 'hide'; a.modeT = 0; a.trust = 0; a.coolT = 0; a.runAcc = 0;
      a.vk = fam ? Math.min(1.2, Math.max(0.35, a.S.follow / (k.vRef || a.S.follow))) : 1;   // langsame Arten laufen langsamer
      a.shyK = i === 0 ? 1 : 1.35;   // zu zweit (selten): der zweite ist vorsichtiger
    });
  }

  // Verstecke: begehbares Land ein Stück vom Wasserloch, nicht an der Plattform, nicht an den Schattenplätzen der Kängurus
  hideSpots(n) {
    const s = this.s, w = s.isl.spots && s.isl.spots.water, shade = (s.isl.spots && s.isl.spots.shade) || [], out = [];
    const lurks = (s.monitors && s.monitors.spots) || [];
    if (!w) return out;
    for (let k = 0; k < 600 && out.length < n; k++) {
      const tx = Math.floor(Math.random() * s.N), ty = Math.floor(Math.random() * s.N), p = { x: (tx - ty) * 32, y: (tx + ty) * 16 + 16 };
      const d = iso(p, w);
      if (d < HIDE_D[0] || d > HIDE_D[1] || !s.walkable(p.x, p.y, 30) || s.inLift(p, 5)) continue;
      if ([...shade, ...lurks, ...out].some((q) => iso(q, p) < HIDE_GAP)) continue;
      p.mirror = Math.random() < 0.5;
      out.push(p);
    }
    for (const p of out) this.den(p);
    return out;
  }
  // Versteck: zwei rote Felsen links und rechts, Spinifex davor; nur Kopf und Rücken schauen heraus
  den(p) {
    const s = this.s, CS = this.k.CS, dir = p.mirror ? -1 : 1;
    p.imgs = [];
    for (const [key, dx, dy, k, fr] of [['prop-redrock', -58, -14, 1.1, 0], ['prop-redrock', 52, -12, 1.25, 1], ['prop-spinifex', -30, 12, 1.6, 0],
      ['prop-spinifex', 10, 14, 1.8, 1], ['prop-spinifex', 46, 10, 1.5, 2], ['prop-spinifex', -62, 4, 1.3, 2]]) {
      const x = p.x + dir * dx * CS, y = p.y + dy * CS;
      // im Regenwald (keine Outback-Pflanzen): bemooste Felsen und Farne statt roter Felsen und Spinifex
      const wet = s.isl.type === 'rainforest', kk = wet ? (key === 'prop-spinifex' ? 'prop-fern' : 'prop-mossrock') : key;
      const img = s.sprite(kk, fr, x, y);
      img.setScale(img.scaleX * k * (wet && key === 'prop-spinifex' ? 0.62 : 1)).setDepth(y + (dy > 0 ? 2 : -2)).setFlipX(dx < 0);
      p.imgs.push(img);
    }
  }

  // zu Ivy schauen, aber nur bei deutlichem seitlichem Abstand umdrehen (sonst zittert er, wenn sie über oder unter ihm steht)
  face(a, p) { if (Math.abs(p.x - a.x) > TURN_DX) this.s.faceTo(a, p, true); }
  ready(a) { return a.state === 'wild' && a.mode === 'sniff' && a.modeT > 0.6; }
  set(a, m) { a.mode = m; a.modeT = 0; }
  night() { return !!this.s.isNight; }
  // Abstand, den er gerade hält (kleiner mit Vertrauen; laute Schlange: weiter weg)
  gap(a) {
    const G = this.night() ? GAP_NIGHT : GAP, k = this.s.CSk;
    return (G[0] + (G[1] - G[0]) * a.trust) * a.shyK * (a.loud ? 1.3 : 1) * k;
  }
  // Funk: beim Vertrauten nur eigene, wenige Sprüche
  say(key, cond) {
    const s = this.s, k = this.fam ? { thyGape: 'famGape', thySniff: 'famSniff' }[key] : key;
    if (!k || s.told[k]) return;
    s.told[k] = true; radio(t(k), null, cond);
  }
  // Krach kostet Vertrauen (nicht den sanften Fang); er weicht kurz zurück
  scare(a) {
    if (a.state !== 'wild' || ['hide', 'back', 'flee'].includes(a.mode)) return false;
    if (this.s.seq && this.s.seq.a === a) return false;
    a.trust = Math.max(0, a.trust - NOISE_COST); a.shyT = 1.4;
    if (a.mode === 'sniff' || a.mode === 'come' || a.mode === 'lie') this.set(a, 'follow');
    this.say('thyNoise', () => a.state === 'wild');
    return false;
  }
  // zurück ins Versteck: trottend (langweilig, verloren) oder rennend (Raubtier, erschreckt)
  home(a, run) { this.set(a, run ? 'flee' : 'back'); }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', CS = this.k.CS;
    s.CSk = CS / 0.8;
    // laute Tiere in Ivys Schlange: dann traut er sich nicht näher
    const loudLine = s.animals.some((o) => o.state === 'follow' && LOUD_IN_LINE.has(o.sp) && !o.riding);
    for (const a of this.list) {
      if (a.state !== 'wild') continue;
      a.modeT += dt; a.moving = false; a.coolT = Math.max(0, a.coolT - dt); a.shyT = Math.max(0, (a.shyT || 0) - dt);
      const busy = s.seq && s.seq.a === a, d = iso(g, a), moving = g.still < MOVING;
      const walk = (p, v, run = false) => {
        const m = a.mirror, b = a.back, st = s.step(a, p, v * a.vk * s.CSk * dt, false, true);
        // fast waagerecht: nicht zwischen Vorder- und Rückansicht wechseln (Andre, 22. Dezember 2026: er zitterte beim
        // Hinterherlaufen hin und her, weil Ivy mal etwas höher, mal etwas tiefer stand); fast senkrecht: nicht umdrehen
        if (Math.abs(p.y - a.y) < TURN_DY && a.back !== b) { a.back = b; a.mirror = b ? p.x < a.x : p.x > a.x; }
        if (Math.abs(p.x - a.x) < TURN_DX) a.mirror = m;
        if (st > 0) { a.moving = true; if (run && !this.fam) a.runAcc += st / ((s.art.figs.thylacine.RUN_TRAVEL || 40) * CS / 12); else s.walkFrames(a, st, dt); }
        return iso(a, p) < 6;
      };
      // ein Stück weg von Ivy (auf der Linie Ivy → er), bis zum Abstand want
      const away = (want, v) => { const k = want / Math.max(1, d); walk({ x: g.x + (a.x - g.x) * k, y: g.y + (a.y - g.y) * k }, v); };
      if (busy) { this.face(a, g); continue; }
      if (!playing) { if (this.fam && !a.met) continue; if (['follow', 'lie', 'come', 'sniff', 'watch', 'gape'].includes(a.mode)) this.home(a, false); }
      // Raubtiere und Dingos meidet er: zurück ins Versteck, ohne Erschrecken
      if (playing && !['hide', 'back', 'flee'].includes(a.mode)) {
        const foe = [...((s.dingos && s.dingos.list) || []).map((o) => ({ o, r: AVOID.dingo })),
          ...s.animals.filter((o) => o.state === 'wild' && ((o.sp === 'quinkana' && s.crocs && s.crocs.onLand(o)) || (o.sp === 'megalania' && o.mode === 'hunt'))).map((o) => ({ o, r: AVOID[o.sp] }))]
          .find(({ o, r }) => iso(o, a) < r * s.CSk);
        if (foe) {
          a.trust = Math.max(0, a.trust - 0.25); this.home(a, true);
          this.say('thyFoe');
          continue;
        }
      }
      a.loud = loudLine;
      if (a.mode === 'hide') {
        a.x = a.den.x; a.y = a.den.y; a.mirror = a.den.mirror;
        if (playing && !a.coolT && d < (this.night() ? NOTICE_NIGHT : NOTICE) * s.CSk) {
          this.set(a, 'watch'); this.face(a, g);
          if (!this.fam) this.say('thyIntro', () => a.state === 'wild');
        }
      } else if (a.mode === 'watch') {
        this.face(a, g);
        if (d > (this.night() ? NOTICE_NIGHT : NOTICE) * s.CSk * 1.3) this.set(a, 'hide');
        else if (a.modeT > WATCH_T) {
          this.set(a, 'follow');
          this.say('thyFollow', () => a.state === 'wild');
        }
      } else if (a.mode === 'back' || a.mode === 'flee') {
        if (walk(a.den, a.mode === 'flee' ? RUN : WALK, a.mode === 'flee') || a.modeT > 20) {
          a.x = a.den.x; a.y = a.den.y; a.mirror = a.den.mirror; this.set(a, 'hide'); a.coolT = COOL_T;
        }
      } else if (a.mode === 'gape') {
        this.face(a, g);
        if (a.modeT <= GAPE_GRACE) a.gapeD = Math.min(a.gapeD, d);
        // geht Ivy weiter auf ihn zu: flieht ins Versteck (erschreckt); bleibt sie stehen oder geht weg: beruhigt sich
        if (a.modeT > GAPE_GRACE && moving && d < a.gapeD - 8) {
          a.spooked = true; a.trust = 0; this.home(a, true);
          this.say('thyFled');
          continue;
        }
        if (!moving || d > a.gapeD) a.alarmLeft -= dt / GAPE_CALM * (d > this.gap(a) ? 2 : 1);
        if (a.alarmLeft <= 0) this.set(a, 'follow');
      } else if (a.mode === 'come') {
        // volles Vertrauen: kommt zu Ivy, vor ihre Hand
        const p = { x: g.x + (g.mirror ? -SNIFF_D : SNIFF_D) * CS, y: g.y + 4 };
        if (walk(p, WALK * 0.8)) { this.set(a, 'sniff'); this.say('thySniff', () => a.state === 'wild'); }
        if (d > SNIFF_LOSE * s.CSk * 1.5) { a.trust = 0.9; this.set(a, 'follow'); }
      } else if (a.mode === 'sniff') {
        this.face(a, g);
        if (d > SNIFF_LOSE * s.CSk) { a.trust = 0.9; this.set(a, 'follow'); }
      } else if (a.mode === 'follow' || a.mode === 'lie') {
        const want = this.gap(a), sl = SLACK * s.CSk;
        if (d > LOSE * s.CSk && (!this.fam || a.met)) { this.home(a, false); continue; }
        if (this.fam && !a.met && d < want + sl * 2) { a.met = true; this.say('famIntro'); }
        // Ivys Annäherung geglättet (bei seitlichen Schritten schwankt der Abstand, sonst zuckte er hin und her)
        a.dv = (a.dv || 0) * 0.85 + (a.lastD === undefined ? 0 : (d - a.lastD) / Math.max(dt, 1e-3)) * 0.15;
        const approaching = moving && a.dv < -12;
        // Ivy kommt zu nah (und auf ihn zu): Gähn-Drohung
        if (approaching && d < want * GAPE_K) {
          this.set(a, 'gape'); a.gapeD = d; a.alarmLeft = 1; this.face(a, g);
          this.say('thyGape', () => a.mode === 'gape' && a.state === 'wild');
          a.lastD = d; continue;
        }
        const gain = () => { if (moving && !a.loud) a.trust = Math.min(1, a.trust + dt / (this.night() ? TRUST_NIGHT : TRUST_T)); };
        if (a.mode === 'lie') {
          this.face(a, g);
          if (a.modeT > BORED_T) {
            this.home(a, false);
            this.say('thyBored');
          } else if (d > want + sl * 3 || (approaching && d < want - sl)) { this.set(a, 'follow'); a.sub = 'stand'; a.subT = 0; }
        } else {
          // nachlaufen (bis auf want heran), stehen, zurückweichen (bis want + sl): Bänder mit Abstand und Mindestdauer
          a.subT = (a.subT || 0) - dt;
          if (a.subT <= 0) {
            const next = a.shyT > 0 || (approaching && d < want - sl) ? 'retreat'
              : d > want + sl || (a.sub === 'go' && d > want) ? 'go'
              : a.sub === 'retreat' && d < want + sl * 0.5 ? 'retreat' : 'stand';
            if (next !== a.sub) { a.sub = next; a.subT = HOLD; }
          }
          if (a.sub === 'retreat') away(want + sl, BACK);
          else if (a.sub === 'go') { walk(g, d > want * 2 ? CATCH_UP : WALK); gain(); }
          else {
            this.face(a, g); gain();
            if (!moving && g.still > LIE_T && a.modeT > LIE_T) {
              this.set(a, 'lie');
              this.say('thyLie');
            }
          }
          if (a.loud) this.say('thyLoud');
          // zur Hand kommt immer nur einer; der andere wartet, bis Ivy den ersten mitgenommen hat
          const other = this.list.some((o) => o !== a && o.state === 'wild' && (o.mode === 'come' || o.mode === 'sniff'));
          if (a.trust >= 1 && !a.loud && a.sub !== 'retreat' && !other) this.set(a, 'come');
        }
      }
      // zu zweit: nicht übereinander stehen; der hintere (zweite) weicht seitlich aus
      if (a.mode === 'follow') for (const o of this.list) {
        if (o === a || o.state !== 'wild' || o.i > a.i || !['follow', 'lie', 'come', 'sniff'].includes(o.mode)) continue;
        const dd = iso(o, a);
        if (dd < SEP * s.CSk) {
          const l = Math.max(1, Math.hypot(a.x - o.x, a.y - o.y)), m = a.mirror, ux = dd > 1 ? (a.x - o.x) / l : 1, uy = dd > 1 ? (a.y - o.y) / l : 0.5;
          const b = a.back, st = s.step(a, { x: a.x + ux * 30, y: a.y + uy * 30 }, WALK * 0.7 * s.CSk * dt, false, true);
          if (st > 0) { a.moving = true; s.walkFrames(a, st, dt); a.mirror = m; a.back = b; }
        }
      }
      a.lastD = d;
    }
  }

  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS, T = this.s.time_ * F + 13 * a.i;
    if (this.fam) {
      // Vertrauter: die passenden Bilder seiner Art (liegen = schlafen/dösen, Drohung = Alarm/Ruf, schnuppern = fressen)
      const sp = a.sp, has = (...n) => n.map((x) => `${sp}-${x}`).find((k) => this.s.S[k]);
      if (a.moving) return [(a.back && has('walkBack')) || `${sp}-walk`, a.walkAcc];
      if (a.mode === 'lie' || a.mode === 'hide') return [has('sleep', 'hide', 'idle'), T];
      if (a.mode === 'gape') return [has('alarm', 'alert', 'call', 'idle'), Math.min(23, a.modeT * F)];
      if (a.mode === 'sniff') return [has('eat', 'graze', 'browse', 'idle'), T];
      return [(a.back && has('idleBack')) || `${sp}-idle`, T];
    }
    if (a.mode === 'hide' || a.mode === 'watch' || a.mode === 'lie') return ['thylacine-lie', T];
    if (a.mode === 'flee') return ['thylacine-run', a.runAcc];
    if (a.mode === 'gape') return ['thylacine-gape', Math.min(23, a.modeT * F)];
    if (a.mode === 'sniff') return ['thylacine-sniff', T];
    if (a.moving) return ['thylacine-walk', a.walkAcc];
    return ['thylacine-idle', T];
  }
  destroy() { for (const p of this.spots) for (const img of p.imgs || []) img.destroy(); }
}
