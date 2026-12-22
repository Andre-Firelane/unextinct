// Riesenkänguru (Australien, Outback, plan.md 6f „Fang: Ivy gräbt eine Tränke“, Andre 17./18. Dezember 2026).
// - Es steht durstig im Schatten unter einem großen Eukalyptus (spots.shade der Karte) und hechelt. Ans volle Wasserloch
//   geht es nie (zu viel Gedränge, zu gefährlich).
// - Gräbt Ivy mit der Handschaufel ein Sickerloch (src/seeps.js) und ist es voll, riecht es das Wasser (SMELL) und hüpft
//   hin, aber nur, wenn dort Ruhe ist: Ivy nicht näher als IVY_R, kein anderes wildes Tier näher als CROWD_R, und kein
//   anderes Tier trinkt schon daran (ein Loch reicht für eins).
// - Wird es unterwegs unruhig (Ivy oder ein Tier kommt ans Loch), bleibt es stehen und wartet; nach WAIT_MAX gibt es auf
//   und hüpft zurück in den Schatten.
// - Am Loch trinkt es lange (DRINK): solange es trinkt, ist es bereit (aufnehmen, dann holen). Danach ist es satt und
//   hüpft zurück.
// - Kommt Ivy laut (ohne Leise-Sohlen) in Bewegung nah heran, im Schatten oder unterwegs, oder Krach beim Trinken: es
//   warnt erst (Drohgebärde), noch ein Krach oder weiter heran: es trommelt mit dem Fuß (Alarm), flieht in den Schatten (steht Ivy dort, ein Stück von ihr weg, und kommt zurück, wenn
//   sie geht) und ist erschreckt (sanfter Fang weg, rotes „!“ wie bei allen Tieren). Leise-Sohlen: erst ganz dicht.
//   Beim Trinken stört Nähe nicht, aber die Grabzone ist Trockenkruste (maps/outback.cjs) und knackt: ohne Leise-Sohlen
//   hört es Ivy kommen (Krach, scare).
import { radio } from './ui/radio.js';
import { t } from './text.js';

const SMELL = 750;             // so weit riecht es ein volles Loch
const IVY_R = 150;             // so nah darf Ivy dem Loch nicht sein, sonst traut es sich nicht hin
const CROWD_R = 170;           // so nah darf kein anderes wildes Tier am Loch sein
const CROC_R = 110;            // ein Landkrokodil an Land: so nah am Loch traut sich kein Känguru hin
const SPOOK_R = 120;           // kommt Ivy (ohne Leise-Sohlen, in Bewegung) so nah, erschrickt es (im Schatten und unterwegs)
const WARN_GRACE = 0.7;        // Drohgebärde: so lange darf sich Ivy noch bewegen, ohne dass es flieht
const WARN_T = 3;              // so lange muss Ivy stillstehen (oder weg sein), dann beruhigt es sich
const QUIET_R = 45;            // mit Leise-Sohlen erst so nah
const AWAY = 170;              // so weit hüpft es vor Ivy weg, wenn sie am Schattenplatz steht
const AWAY_T = 6;              // dort wartet es so lange (und bis Ivy vom Schatten weg ist), dann zurück
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const LOOK = [3, 5];           // im Schatten: so oft schaut es nach Wasser
const WAIT_MAX = 10;           // so lange wartet es unterwegs, dann gibt es auf
const DRINK = 40;              // so lange trinkt es
const SATED = 50;              // danach so lange satt im Schatten
const ALARM_T = 24 / 24;       // Alarm-Bewegung (24 Bilder)
const STAND = 34;              // Abstand Fuß–Loch beim Trinken (der Kopf reicht vorn hinunter)
const rnd = ([a, b]) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);

export class Roos {
  // k: { FPS }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'kangaroo' && !a.rooTest && !a.fam);
    for (const a of this.list) {
      a.home = { x: a.x, y: a.y };
      a.mode = 'shade'; a.modeT = 0; a.modeFor = rnd(LOOK); a.hole = null; a.sated = 0;
    }
  }

  ready(a) { return a.state === 'wild' && a.mode === 'drink' && a.modeT > 0.6; }

  // Ist an diesem Loch Ruhe? (für a; Ivy, andere wilde Tiere, schon besetzt)
  calm(h, a) {
    const s = this.s;
    if (h.user && h.user !== a) return false;
    if (iso(s.girl, h) < IVY_R) return false;
    if (s.dingos && s.dingos.near(h, CROWD_R)) return false;   // Dingos am Loch (src/dingo.js)
    // Landkrokodil (src/quinkana.js): im Wasser stört es nicht, an Land nur in CROC_R (Andre, 19. Dezember 2026: mit 170 blieben zu viele Löcher leer)
    const R = (o) => (o.sp !== 'quinkana' ? CROWD_R : ['lurk', 'swimOut', 'swimIn'].includes(o.mode) ? 0 : CROC_R);
    return !s.animals.some((o) => o !== a && o.state === 'wild' && !o.rooTest && o.seen !== 0 && iso(o, h) < R(o));
  }
  // Ein freies, ruhiges, volles Loch in Riechweite (das nächste)
  pick(a) {
    const s = this.s;
    if (!s.seeps) return null;
    // ein anderes durstiges Känguru im Schatten, das näher dran ist, hat Vortritt
    const closer = (h) => this.list.some((o) => o !== a && o.state === 'wild' && o.mode === 'shade' && o.sated <= 0 && dist(o, h) < dist(a, h));
    return s.seeps.full().filter((h) => !h.user && dist(a, h) < SMELL && this.calm(h, a) && !closer(h)).sort((p, q) => dist(a, p) - dist(a, q))[0] || null;
  }
  // Platz zum Trinken neben dem Loch: auf der Seite, von der es kommt, Kopf zum Loch
  spot(a, h) {
    const side = a.x <= h.x ? -1 : 1;
    return { x: h.x + side * STAND, y: h.y - 3 };
  }

  // Krach in der Nähe (Rufe, Schritte im Rissring, Pfiffe): unterwegs oder beim Trinken erschrickt es
  scare(a, x, y, why) {
    if (a.state !== 'wild' || why === 'kangaroo') return false;
    if (this.s.seq && this.s.seq.a === a) return false;
    // erst warnen (Andre, 19. Dezember 2026: der Krach auf der Kruste erschreckte sofort): Drohgebärde; Krach nach der
    // Gnadenfrist in der Drohgebärde: es flieht (dann erschreckt). Steht Ivy still, beruhigt es sich und macht weiter
    if (a.mode === 'warn') { if (a.modeT <= WARN_GRACE) return false; this.alarm(a); return true; }
    if (!['go', 'wait', 'drink'].includes(a.mode)) return false;
    if (a.mode === 'drink') a.drinkT = a.modeT;   // nach dem Beruhigen trinkt es weiter, wo es war
    this.warn(a);
    return false;
  }
  // Drohgebärde (Andre: erst warnen, nicht gleich erschrecken): richtet sich auf, trommelt, schaut Ivy an. Bleibt Ivy
  // stehen, beruhigt es sich und macht weiter; geht sie weiter auf es zu, flieht es (dann erschreckt).
  warn(a) {
    a.warnFrom = a.mode; a.mode = 'warn'; a.modeT = 0; a.warnD = iso(this.s.girl, a); a.moving = false; a.hopping = false; a.alarmLeft = 1;
    this.s.faceTo(a, this.s.girl, true);
    if (!this.s.told.rooWarn) { this.s.told.rooWarn = true; radio(t('rooWarn'), null, () => a.mode === 'warn' && a.state === 'wild'); }
  }
  alarm(a) {
    if (a.hole && a.hole.user === a) a.hole.user = null;
    a.hole = null;
    const wasWarn = a.mode === 'warn', from = wasWarn ? a.warnFrom : a.mode;
    a.fleeTo = this.away(a, from === 'away');
    a.mode = 'alarm'; a.modeT = wasWarn ? ALARM_T * 0.5 : 0; a.moving = false; a.hopping = false;
    a.spooked = true;
    this.s.faceTo(a, this.s.girl, true);
  }
  // Fluchtziel: der Schatten, außer Ivy steht dort; dann ein Stück von ihr weg (auf Land)
  away(a, again = false) {
    const s = this.s, g = s.girl;
    if (!again && iso(g, a.home) > SPOOK_R + 40) return null;
    const base = Math.atan2(a.y - g.y, a.x - g.x);
    for (const off of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4]) {
      const p = { x: a.x + Math.cos(base + off) * AWAY, y: a.y + Math.sin(base + off) * AWAY * 0.5 };
      if (s.walkable(p.x, p.y, 12, a, true) && !s.badSpot(p.x, p.y)) return p;
    }
    return null;
  }
  // Dingos jagen es vom Loch: flieht in den Schatten, zählt nicht als erschreckt (Grundregel Fairness, plan.md 6f)
  chased(a) {
    if (a.state !== 'wild' || (this.s.seq && this.s.seq.a === a)) return;
    if (a.hole && a.hole.user === a) a.hole.user = null;
    a.hole = null; a.fleeTo = null;
    a.mode = 'flee'; a.modeT = 0; a.hopping = false; a.sated = 15;
  }
  leave(a, mode = 'home') {
    if (a.hole && a.hole.user === a) a.hole.user = null;
    a.hole = null;
    a.mode = mode; a.modeT = 0; a.hopping = false;
  }

  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play';
    for (const a of this.list) {
      if (a.state !== 'wild') { if (a.hole && a.hole.user === a) a.hole.user = null; a.hole = null; continue; }
      a.modeT += dt;
      if (a.sated > 0) a.sated -= dt;
      const busy = s.seq && s.seq.a === a;
      if (playing && !s.told.roo && !(s.scan && s.scan.holding) && dist(g, a) < 420) { s.told.roo = true; radio(t('rooIntro'), null, () => a.state === 'wild'); }
      // Ivy kommt in Bewegung dicht heran: laut erschrickt es, mit Leise-Sohlen erst ganz dicht
      // (beim Trinken lässt es sie heran: dann ist es bereit, das Loch ist die Hürde)
      if (playing && !busy && g.still < MOVING && ['shade', 'go', 'wait', 'away'].includes(a.mode)) {
        const r = s.isQuiet() ? QUIET_R : SPOOK_R;
        if (iso(g, a) < r) { this.warn(a); continue; }
      }
      if (a.mode === 'shade') {
        a.moving = false;
        if (dist(a, a.home) > 4) { a.mode = 'home'; continue; }
        if (a.modeT > a.modeFor) {
          a.modeT = 0; a.modeFor = rnd(LOOK);
          const h = a.sated > 0 ? null : this.pick(a);
          if (h) { a.hole = h; h.user = a; a.mode = 'go'; a.waitT = 0; a.goal = this.spot(a, h); }
          else if (!s.told.rooWait && s.seeps && s.seeps.full().some((q) => !q.user && dist(a, q) < SMELL && iso(g, q) < IVY_R) && a.sated <= 0) {
            s.told.rooWait = true; radio(t('rooWaitIvy'), null, () => a.state === 'wild' && a.mode !== 'drink');   // Ivy steht am Loch
          }
        }
      } else if (a.mode === 'go') {
        if (!this.calm(a.hole, a)) { a.mode = 'wait'; a.waitT = 0; a.moving = false; a.hopping = false; s.faceTo(a, a.hole, true); continue; }
        s.rooHop(a, a.goal, dt);
        if (!a.hopping && dist(a, a.goal) < 26) { a.mode = 'drink'; a.modeT = 0; a.moving = false; s.faceTo(a, a.hole, true); a.mirror = a.hole.x > a.x; }
      } else if (a.mode === 'wait') {
        a.moving = false;
        a.waitT += dt;
        if (this.calm(a.hole, a)) { if (a.waitT > 1.2) { a.mode = 'go'; a.modeT = 0; } }
        else if (a.waitT > WAIT_MAX) this.leave(a);
      } else if (a.mode === 'drink') {
        a.moving = false;
        if (busy) continue;
        if (a.modeT > DRINK) { a.sated = SATED; this.leave(a); }
      } else if (a.mode === 'alarm') {
        a.moving = false;
        if (a.modeT > ALARM_T) { a.mode = 'flee'; a.modeT = 0; }
      } else if (a.mode === 'warn') {
        a.moving = false;
        s.faceTo(a, g, true);
        const moving = g.still < MOVING && !s.isQuiet(), d = iso(g, a);
        // fliehen nur, wenn Ivy näher kommt (weggehen beruhigt es, Andre); der nächste Abstand bisher ist die Grenze
        if (a.modeT <= WARN_GRACE) a.warnD = Math.min(a.warnD, d);
        if (playing && !busy && a.modeT > WARN_GRACE && moving && d < a.warnD - 6) { this.alarm(a); continue; }
        if (!moving || d > a.warnD) a.alarmLeft -= dt / WARN_T * (d > SPOOK_R * 1.3 ? 2 : 1);   // weg genug: schneller ruhig
        if (a.alarmLeft <= 0) {
          a.mode = a.warnFrom === 'drink' && a.hole ? 'drink' : a.warnFrom === 'go' || a.warnFrom === 'wait' || a.warnFrom === 'drink' ? (a.hole ? 'wait' : 'home') : a.warnFrom === 'away' ? 'away' : 'shade';
          a.modeT = a.mode === 'drink' ? a.drinkT || 0 : 0; a.waitT = 0;
        }
      } else if (a.mode === 'away') {
        a.moving = false;
        if (a.modeT > AWAY_T && iso(g, a.home) > SPOOK_R + 40) { a.mode = 'home'; a.modeT = 0; }
        else if (a.modeT > 0.5) s.faceTo(a, g, true);
      } else if (a.mode === 'flee' && a.fleeTo) {
        s.rooHop(a, a.fleeTo, dt * 1.5);
        if ((!a.hopping && dist(a, a.fleeTo) < 26) || a.modeT > 8) { a.fleeTo = null; a.mode = 'away'; a.modeT = 0; a.moving = false; a.hopping = false; }
      } else if (a.mode === 'home' || a.mode === 'flee') {
        s.rooHop(a, a.home, dt * (a.mode === 'flee' ? 1.5 : 1));
        if (!a.hopping && dist(a, a.home) < 26) { a.x = a.home.x; a.y = a.home.y; a.mode = 'shade'; a.modeT = 0; a.moving = false; }
      }
    }
  }

  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS;
    if (a.mode === 'drink') return ['kangaroo-drink', a.modeT * F];
    if (a.mode === 'alarm') return ['kangaroo-alarm', Math.min(23, a.modeT * F)];
    if (a.mode === 'warn') return ['kangaroo-alarm', Math.min(23, a.modeT * F)];   // aufgerichtet, trommelt einmal, bleibt so stehen
    if (a.moving) return [a.mode === 'flee' ? 'kangaroo-walk' : 'kangaroo-walk', a.walkAcc];
    if (a.mode === 'wait' || a.mode === 'away') return ['kangaroo-idle', this.s.time_ * F];
    // im Schatten: steht, ab und zu hebt es einen Eukalyptuszweig vom Boden auf und knabbert daran (5,2 s je 12 s,
    // BROWSE_T in stil-tests/kangaroo.cjs)
    const ph = (this.s.time_ + Math.abs(a.home.x) % 12) % 12;
    return ph < 5.2 ? ['kangaroo-browse', Math.min(129, ph * F)] : ['kangaroo-idle', this.s.time_ * F];
  }
}
