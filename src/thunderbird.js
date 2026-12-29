// Donnervogel Genyornis (Australien, Outback, plan.md 6f „Der Ruf der Beute“, Andre 17. und 22. Dezember 2026).
// - Am Wasserloch: stakst am Ufer entlang und hackt im Schlamm nach Fröschen und Käfern; ständig in Bewegung, wachsam.
//   Solange er am Ufer ist, kommen kleine Tiere (Sittiche, Ameisenigel) nicht ans Wasser (sie halten ihn für ein Raubtier).
// - Lockruf: Ivy spielt mit dem Rekorder den Ruf eines kleinen Tiers, das sie im Durchlauf schon aufgenommen hat
//   (Paradiessittich, Ameisenigel). Er stampft zur Stelle, von der der Ruf kam, und sucht dort den Boden ab: solange er
//   sucht, ist er bereit. Wo Ivy ruft, bestimmt also, wohin er läuft (und das Ufer wird frei).
// - Der Haken: Gelockt stampft er laut (Krach) und schreckt auf, woran er vorbeiläuft. Das geht auf Ivys Konto.
//   Von selbst läuft er leise und schreckt niemanden auf.
// - Echte Beute geht vor (nur während er einem Ruf folgt): Kommt er an einem echten Sittich oder Ameisenigel vorbei, jagt er
//   lieber den. Der flieht (auf Ivys Konto), er sucht dann dort.
// - Ohne gespeicherten Ruf: Der Sittich-Schwarm ruft ab und zu von selbst; dann geht er leise unter den Nesthügel und sucht
//   dort (dauert länger, geht aber). Kein Weg über bloßes Warten (Andre, 22. Dezember 2026): Er kommt nur auf Lichtungen mit
//   Sittichen oder Ameisenigeln vor (deren Ruf holt Ivy sich dort), oder wenn sie schon einen solchen Ruf hat.
// - Alarm: Kommt Ivy in Bewegung nah heran (nicht wenn er gelockt ist oder sucht), streckt er den Hals, plustert sich und
//   dröhnt tief (Krach mit großer Reichweite, einmal). Bleibt sie stehen, beruhigt er sich; kommt sie näher, rennt er davon
//   (erschreckt) und kommt nach einer Weile leise ans Ufer zurück.
import { radio } from './ui/radio.js';
import { t } from './text.js';
import { sfx } from './sound.js';
import { tellOnce } from './told.js';

// Neues Fangsystem (Andre, 29. Dezember 2026; Sinne aus src/lab.js P.thunderbird): der Beuteruf ist sein Futter.
// - Am Ufer: hackt (PECK_NEU, Kopf unten = bereit), hebt den Kopf und schaut sich nach beiden Seiten um (WATCH_T), stakst weiter.
// - Ruf: stampft zur Rufstelle, sucht dort 3 × SEARCH_NEU (bereit), dazwischen schaut er sich um (GLANCE_T).
// - Der Kopf dreht sich sichtbar mit dem Blick (Bogen turn, 24 Bilder rundherum). Kopf unten: schwenkt weniger weit.
// - Misstrauisch: bleibt stehen, dreht den Kopf zu Ivy. Ring voll: dröhnt (Schreckstarre, FREEZE), rennt weg; Ivy kann ihn
//   gleich wieder rufen.
const PECK_NEU = 3, WATCH_T = 3.4, SEARCH_NEU = 3.5, BOUTS = 3, GLANCE_T = 1.8, TURN_MAX = 2.6, SWAY_DOWN = 1.35, SWAY_V = 0.95;
const DOWN = new Set(['peck', 'drink', 'search']), CALLABLE = ['peck', 'shore', 'drink', 'watch', 'back', 'rest', 'away'];

const WALK = 22;               // staksen (leise)
const STOMP = 40;              // gelockt (laut)
const RUN = 95;                // flieht
const PECK_T = [2.5, 4.5];     // so lange hackt er an einer Uferstelle
const SHORE_N = 4;             // Uferstellen, zwischen denen er hin und her stakst
const LURE_R = 430;            // so nah muss Ivy sein, damit er ihren Ruf hört
const STOP = 64;               // er hält so weit vor der Rufstelle (sucht dort)
const SEARCH_T = 14;           // so lange sucht er (bereit)
const STOMP_EVERY = 0.55;      // gelockt: so oft ein Krach beim Auftreten
const STOMP_R = 150;           // Reichweite des Stampf-Krachs
const PREY_R = 110;            // gelockt: an so nahen Sittichen oder Ameisenigeln jagt er lieber die echte Beute
const SEE_R = 220;             // so nah darf Ivy in Bewegung kommen, dann Alarm
const QUIET_R = 120;           // mit Leise-Sohlen
const FLEE_R = 130;            // kommt sie im Alarm in Bewegung so nah: rennt davon
const MOVING = 0.15;           // Ivy gilt als in Bewegung, wenn sie kürzer als so lange stillsteht
const CALM_T = 2.6;            // so lange muss sie stillstehen (oder weit weg sein), dann beruhigt er sich
const BOOM_R = 340;            // Reichweite des Dröhnens
const AWAY = 520;              // so weit rennt er davon
const AWAY_T = 14;             // so lange bleibt er dort, dann leise zurück ans Ufer
const SELF_EVERY = [45, 70];   // so oft ruft der Sittich-Schwarm von selbst
const ADJ = { parakeet: true, echidna: true };   // diese Rufe locken ihn (kleine Beutetiere)
const iso = (a, b) => Math.hypot(b.x - a.x, (b.y - a.y) * 2);
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const rnd = ([a, b]) => a + Math.random() * (b - a);

export class Thunderbirds {
  // k: { CS, FPS }
  constructor(scene, k) {
    this.s = scene; this.k = k;
    this.list = scene.animals.filter((a) => a.sp === 'thunderbird' && !a.fam);
    this.selfIn = rnd(SELF_EVERY);
    const w = scene.isl.spots && scene.isl.spots.water;
    this.list.forEach((a, i) => {
      a.shore = w ? this.shoreSpots(w, i) : [];
      if (!a.shore.length) a.shore = [{ x: a.x, y: a.y, water: { x: a.x - 40, y: a.y } }];
      a.si = 0;
      const p = a.shore[0]; a.x = p.x; a.y = p.y; a.home = { x: p.x, y: p.y };
      this.set(a, 'peck'); a.peckFor = rnd(PECK_T); a.mirror = p.water.x > a.x; a.back = false;
    });
  }

  // Uferstellen rund ums Wasserloch (je Vogel ein eigener Bogen); dazu der Punkt im Wasser, zu dem er hackt
  // Einmal rund ums Wasser alle Uferstellen suchen und davon SHORE_N nebeneinander nehmen (am Billabong liegt in vielen
  // Richtungen kein Ufer: vorher stand er dort oft mitten im Wasser). Größte Lücke = Anfang, damit niemand darüber hinweg pendelt.
  shoreSpots(w, n) {
    const s = this.s, all = [], M = 20, off = Math.random() * 0.3;
    for (let k = 0; k < M; k++) {
      const an = off + k * Math.PI * 2 / M, ux = Math.cos(an), uy = Math.sin(an) / 2;
      let d = 0;
      for (; d < 900 && !s.onLand(w.x + ux * d, w.y + uy * d); d += 6);
      if (d >= 900) continue;
      const p = { x: w.x + ux * (d + 26), y: w.y + uy * (d + 26) };
      if (!s.walkable(p.x, p.y, 14) || s.inLift(p, 5)) continue;
      p.water = { x: w.x + ux * (d - 24), y: w.y + uy * (d - 24) }; p.k = k;
      all.push(p);
    }
    const L = all.length;
    if (L <= SHORE_N) return all;
    let gap = 1, from = 0;
    all.forEach((p, i) => { const g = (p.k - all[(i + L - 1) % L].k + M) % M; if (g > gap) { gap = g; from = i; } });
    const ring = gap <= 3, half = Math.floor(L / 2);
    if (ring) { this.shoreAt = this.shoreAt ?? Math.floor(Math.random() * L); from = this.shoreAt + n * half; }
    else from += n % 2 ? L - SHORE_N : 0;
    return Array.from({ length: SHORE_N }, (_, i) => all[(from + i) % L]);
  }

  set(a, m) { a.mode = m; a.modeT = 0; }
  ready(a) { return a.state === 'wild' && a.mode === 'search' && a.modeT > 0.4; }
  busy(a) { const q = this.s.seq; return !!q && q.a === a; }
  wild() { return this.list.filter((a) => a.state === 'wild' && !a.leaves); }
  // am Ufer (für die kleinen Tiere: dort ist er ein Raubtier)
  atShore(a) { return a.state === 'wild' && ['peck', 'shore', 'drink', 'alarm', 'watch', 'stare'].includes(a.mode); }
  // gilt für Sittiche und Ameisenigel als Gefahr (am Ufer, gelockt, auf der Jagd)
  scary(a) { return a.state === 'wild' && a.mode !== 'away' && a.mode !== 'run'; }

  callable(a) { return (a.lab ? CALLABLE : ['peck', 'shore', 'drink', 'back', 'rest']).includes(a.mode); }
  // gespeicherter Ruf, der ihn lockt (der zuletzt gehörte, sonst irgendeiner)
  call() {
    const s = this.s, r = s.recorded || {};
    if (s.lastCall && ADJ[s.lastCall] && r[s.lastCall]) return s.lastCall;
    return Object.keys(ADJ).find((sp) => r[sp]) || null;
  }
  // Ivy könnte hier einen Ruf vorspielen: der nächste Donnervogel in Hörweite, der gerade nicht gelockt ist, nicht sucht und
  // nicht flieht. noCall: dasselbe, aber ohne gespeicherten Ruf (für die graue Karte)
  stage(noCall = false) {
    const s = this.s, g = s.girl;
    if (s.phase !== 'play' || !!this.call() === noCall) return null;
    const C = this.k.CS / 0.8;
    return this.wild().filter((a) => this.callable(a) && iso(g, a) < LURE_R * C * (a.lab ? s.lab.smellK || 1 : 1))   // Lockente: hört ihn weiter
      .sort((p, q) => iso(g, p) - iso(g, q))[0] || null;
  }
  // der Ruf kam von at: stampfend hin (laut), dort suchen
  lure(a, at, sp) {
    const s = this.s, C = this.k.CS / 0.8;
    if (!a || a.state !== 'wild' || !this.callable(a)) return;
    const d = dist(a, at) || 1, k = Math.max(0, (d - STOP * C) / d);
    a.lureTo = { x: a.x + (at.x - a.x) * k, y: a.y + (at.y - a.y) * k }; a.lureSp = sp; a.loud = true; a.stompT = 0;
    this.set(a, 'lured');
    if (!s.told.tbLured) { s.told.tbLured = true; radio(t('tbLured'), null, () => a.mode === 'lured'); }
  }
  // von selbst (der Sittich-Schwarm ruft): leise hin und suchen
  goQuiet(a, to) {
    a.lureTo = to; a.lureSp = null; a.loud = false;
    this.set(a, 'lured');
  }

  // Alarm: Hals hoch, plustert sich, dröhnt einmal tief (Krach weit)
  alarm(a) {
    const s = this.s, C = this.k.CS / 0.8;
    if (this.busy(a)) { s.seq = null; s.girl.anim = 'idle'; s.girl.frame = 0; }
    a.was = a.mode; this.set(a, 'alarm'); a.alarmLeft = 1; a.moving = false;
    s.faceTo(a, s.girl, true);
    if (!a.boomed) {
      a.boomed = true;   // einmal je Begegnung; neu nach dem Beruhigen
      s.time.delayedCall(350, () => { if (a.state === 'wild' && a.mode === 'alarm') { s.makeNoise(a.x, a.y, 'thunderbird', BOOM_R * C); sfx('ebird', { detune: -900 }); } });
    }
    if (!s.told.tbAlarm && s.phase === 'play') { s.told.tbAlarm = true; radio(t('tbAlarm'), null, () => a.mode === 'alarm' && a.state === 'wild'); }
  }
  // rennt davon (erschreckt), weg von p
  flee(a, p) {
    const s = this.s, C = this.k.CS / 0.8;
    if (this.busy(a)) { s.seq = null; s.girl.anim = 'idle'; s.girl.frame = 0; }
    a.spooked = true; a.alertT = 1.2;
    // Ziel weg von p, zu dem der Weg frei ist (nicht übers Wasser: am Billabong liegt das andere Ufer oft genau gegenüber);
    // erst weit, dann näher; findet sich so keins, irgendein Platz an Land (walk läuft dann ums Wasser herum)
    let best = null;
    const cand = (k, f) => { const an = Math.atan2(a.y - p.y, a.x - p.x) + (k % 2 ? 1 : -1) * Math.floor((k + 1) / 2) * 0.35;
      return { x: a.x + Math.cos(an) * AWAY * C * f, y: a.y + Math.sin(an) * AWAY * C * f / 2 }; };
    const fine = (q) => s.onLand(q.x, q.y) && s.walkable(q.x, q.y, 16) && !s.inLift(q, 5);
    for (const f of [1, 0.65, 0.4]) { for (let k = 0; k < 16 && !best; k++) { const q = cand(k, f); if (fine(q) && s.clearLine(a, q)) best = q; } if (best) break; }
    for (let k = 0; k < 16 && !best; k++) { const q = cand(k, 1); if (fine(q)) best = q; }
    a.awayTo = best || { x: a.home.x, y: a.home.y };
    this.set(a, 'run');
    if (!s.told.tbRun && s.phase === 'play') { s.told.tbRun = true; s.time.delayedCall(600, () => radio(t('tbRun'))); }
  }
  // ---------- neues Fangsystem ----------
  stare(a) {
    if (!['peck', 'drink', 'shore', 'watch', 'back', 'lured', 'search', 'glance', 'rest', 'away'].includes(a.mode)) return;
    a.stareFrom = a.mode; a.stareT = a.modeT; this.set(a, 'stare'); a.moving = false;
  }
  fleeNeu(a) { a.sus = 0.4; a.boomNeu = false; this.flee(a, this.s.girl); a.alertT = 0; }
  gaze(a, dt) {
    const g = this.s.girl;
    if (a.mode === 'freeze' || a.mode === 'run') { a.faceAng = undefined; a.gz = 0; return; }
    const body = a.mirror ? 0 : Math.PI, wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
    a.gz = a.gz || 0; a.gzDir = a.gzDir || (Math.random() < 0.5 ? -1 : 1);
    const to = (t, v) => { const D = t - a.gz, st = v * dt; a.gz = Math.abs(D) > st ? a.gz + Math.sign(D) * st : t; };
    if (a.mode === 'stare') to(wrap(Math.atan2((g.y - a.y) * 2, g.x - a.x) - body), 6);   // Kopf schnell zu Ivy
    else if (a.mode === 'watch') to(a.gzDir * TURN_MAX * Math.sin(Math.PI * 2 * Math.min(1, a.modeT / WATCH_T)), 7);          // beide Seiten
    else if (a.mode === 'glance') to(a.gzDir * TURN_MAX * Math.sin(Math.PI * Math.min(1, a.modeT / GLANCE_T)), 7);           // eine Seite und zurück
    else if (DOWN.has(a.mode)) { if (a.gz * a.gzDir > SWAY_DOWN) a.gzDir = -a.gzDir; a.gz += a.gzDir * SWAY_V * dt; }
    else to(0, 4);   // läuft: schaut nach vorn
    a.faceAng = body + a.gz;
  }
  updateNeu(a, dt, busy, playing) {
    const s = this.s, g = s.girl, lab = s.lab, C = this.k.CS / 0.8, K = a.lab.busy[0] / 4, figs = s.art.figs.thunderbird || {};   // K: nervös = kürzere Fenster
    if (playing && iso(g, a) < 520 * C && tellOnce('tbIntroNeu')) radio(t('tbIntroNeu'), null, () => a.state === 'wild');
    if (busy) { a.modeT -= dt; return; }   // Aufnahme: bleibt so
    if (a.mode === 'freeze') {              // dröhnt (Dauer: src/lab.js FREEZE)
      a.faceAng = undefined;
      if (!a.boomNeu) { a.boomNeu = true; s.makeNoise(a.x, a.y, 'thunderbird', BOOM_R * C); sfx('ebird', { detune: -900 }); }
      return;
    }
    this.gaze(a, dt);
    const m = a.mode, next = () => {
      a.si = (a.si + (a.dir || 1) + a.shore.length) % a.shore.length;
      if (a.si === 0 || a.si === a.shore.length - 1) a.dir = -(a.dir || 1);
      this.set(a, 'shore');
    };
    if (m === 'peck' || m === 'drink') {
      a.mirror = a.shore[a.si].water.x > a.x;
      a.modeFor = a.modeFor || PECK_NEU * K;
      if (a.modeT > a.modeFor) { this.set(a, 'watch'); a.gzDir = Math.random() < 0.5 ? -1 : 1; }
    } else if (m === 'watch') { if (a.modeT > WATCH_T) next(); }
    else if (m === 'shore' || m === 'back') {
      const r = this.walk(a, a.shore[a.si], WALK, dt);
      if (r.at || (r.st === 0 && a.modeT > 1) || a.modeT > 40) { this.set(a, Math.random() < 0.25 ? 'drink' : 'peck'); a.modeFor = PECK_NEU * K; }
    } else if (m === 'lured') {
      const r = this.walk(a, a.lureTo, a.loud ? STOMP : WALK, dt, a.loud ? figs.STOMP_TRAVEL : 0);
      if (a.loud && r.st > 0 && (a.stompT += dt) > STOMP_EVERY) { a.stompT = 0; s.makeNoise(a.x, a.y, 'thunderbird', STOMP_R * C); }
      // stampft über einen Termitenhügel: tritt ihn weit auf (Ameisenigel)
      if (a.loud && s.echidnas) for (const M of s.echidnas.mounds) if (M.open !== 'big' && iso(M, a) < 62 * C) s.echidnas.open(M, 'big', 'thunderbird');
      if (a.loud && !a.chased) this.chasePrey(a, C);
      if (r.at || (r.st === 0 && a.modeT > 0.6) || a.modeT > 16) {
        this.set(a, 'search'); a.modeFor = SEARCH_NEU * K * lab.eatK; a.bouts = BOUTS; a.chased = false; a.moving = false; lab.tastyPop(a);
        if (playing && tellOnce('tbSearchNeu')) radio(t('tbSearchNeu'), null, () => (a.mode === 'search' || a.mode === 'glance') && a.state === 'wild');
      }
    } else if (m === 'search') {
      if (a.modeT > a.modeFor) { if (--a.bouts <= 0) this.set(a, 'back'); else { a.gzDir = -a.gzDir; this.set(a, 'glance'); } }
    } else if (m === 'glance') { if (a.modeT > GLANCE_T) { this.set(a, 'search'); a.modeFor = SEARCH_NEU * K * lab.eatK; } }
    else if (m === 'stare') {
      if (a.modeT > 1 && a.sus < a.lab.wary * 0.6) {
        const from = a.stareFrom, T = a.stareT;
        if (from === 'search') { this.set(a, 'search'); a.modeT = T; }
        else if (from === 'glance') { this.set(a, 'search'); a.modeFor = SEARCH_NEU * K * lab.eatK; }
        else if (from === 'lured' || from === 'back' || from === 'away') this.set(a, from);
        else this.set(a, 'shore');
      }
    } else if (m === 'run') {
      const r = this.walk(a, a.awayTo, RUN, dt, figs.RUN_TRAVEL);
      if (r.at || (r.st === 0 && a.modeT > 0.5) || a.modeT > 10) { this.set(a, 'away'); if (playing && this.call() && tellOnce('tbAgain')) radio(t('tbAgain'), null, () => a.mode === 'away' && a.state === 'wild'); }
    } else if (a.modeT > AWAY_T) this.set(a, 'back');   // away
  }
  // echte Beute am Weg (nur gelockt): lieber die (flieht), dann dort suchen
  chasePrey(a, C) {
    const s = this.s, p = this.prey(a);
    if (!p) return;
    a.chased = true; a.lureTo = { x: p.x + (a.x < p.x ? -1 : 1) * 30 * C, y: p.y };
    if (p.sp === 'parakeet' && s.parakeets) s.parakeets.flee(p.flock);
    else if (p.sp === 'echidna' && s.echidnas) s.echidnas.scare(p, a.x, a.y, 'thunderbird');
    if (!p.lab) p.spooked = true;   // neues System: aufschrecken kann nur Ivy
    if (!s.told.tbPrey) { s.told.tbPrey = true; radio(t('tbPrey')); }
  }

  // Krach in der Nähe: am Ufer Alarm, im Alarm davon; gelockt oder beim Suchen kümmert ihn nur Lärm ganz nah nicht
  scare(a, x, y, why) {
    if (a.state !== 'wild' || why === 'thunderbird') return false;
    if (a.mode === 'run' || a.mode === 'away' || a.mode === 'lured' || a.mode === 'search') return false;
    if (a.mode === 'alarm') { this.flee(a, { x, y }); return true; }
    this.alarm(a);
    return false;
  }

  // gehen: v Tempo, travel Schrittlänge des Bilds (Füße rutschen nicht)
  // Geht die gerade Linie übers Wasser (Billabong), läuft er einen Umweg wie Ivy (ClearingScene.findPath); neu gesucht wird
  // nur, wenn sich das Ziel ändert (höchstens alle 0,5 s)
  walk(a, p, v, dt, travel) {
    const s = this.s;
    a.routeT = (a.routeT || 0) - dt;
    if (!a.routeTo || (Math.hypot(p.x - a.routeTo.x, p.y - a.routeTo.y) > 12 && a.routeT <= 0)) {
      a.routeTo = { x: p.x, y: p.y }; a.routeT = 0.5;
      a.route = s.clearLine(a, p) ? null : s.findPath(a, p);
    }
    let q = p;
    if (a.route && a.route.length) {
      if (a.route.length > 1 && Math.hypot(a.route[0].x - a.x, a.route[0].y - a.y) < 6) a.route.shift();
      q = a.route.length > 1 ? a.route[0] : p;
    }
    const st = s.step(a, q, v * (this.k.CS / 0.8) * dt, false, true);
    a.moving = st > 0;
    if (st > 0) {
      if (travel) a.walkAcc += st / (travel * this.k.CS / 12);
      else s.walkFrames(a, st, dt);
    }
    a.back = false; if (Math.abs(q.x - a.x) > 1) a.mirror = q.x > a.x;   // schaut in Laufrichtung (auch auf dem Umweg)
    return { st, at: Math.hypot(p.x - a.x, p.y - a.y) < 4 };
  }
  // ein echtes Beutetier nah am Weg (nur gelockt): Sittich am Boden oder Ameisenigel draußen
  prey(a) {
    const s = this.s, R = PREY_R * this.k.CS / 0.8;
    return s.animals.find((o) => o.state === 'wild' && !o.leaves && iso(o, a) < R
      && ((o.sp === 'parakeet' && o.mode !== 'fly' && (o.lift || 0) < 4) || (o.sp === 'echidna' && o.mode !== 'hidden' && o.mode !== 'dig' && o.mode !== 'swim'))) || null;
  }
  // der Sittich-Schwarm ruft von selbst: Nest des Schwarms (zu Hause), sonst null
  flockHome() {
    const P = this.s.parakeets;
    const F = P && P.flocks && P.flocks.find((q) => q.mode === 'home' && P.wild(q).length);
    return F ? F.nest : null;
  }
  update(dt) {
    const s = this.s, g = s.girl, playing = s.phase === 'play', C = this.k.CS / 0.8, figs = s.art.figs.thunderbird || {};
    const W = this.wild();
    if (!W.length) return;
    if (playing && !W[0].lab && !s.told.tbIntro && W.some((a) => iso(g, a) < 520 * C)) { s.told.tbIntro = true; radio(t('tbIntro'), null, () => W.some((a) => a.state === 'wild')); }
    if (playing && !s.told.tbNoCall && this.stage(true) && iso(g, this.stage(true)) < 330 * C) { s.told.tbNoCall = true; radio(t('tbNoCall')); }
    // von selbst: der Schwarm ruft (Pfiff am Nest), ein Vogel am Ufer geht leise hin (ohne Sittiche: nichts)
    if (playing && (this.selfIn -= dt) <= 0) {
      this.selfIn = rnd(SELF_EVERY);
      const free = W.filter((a) => a.mode === 'peck' || a.mode === 'shore' || a.mode === 'watch');
      const a = free[Math.floor(Math.random() * free.length)];
      const nest = this.flockHome();
      if (a && nest) {
        sfx('parrot', { detune: 900 });
        this.goQuiet(a, { x: nest.x + (a.x < nest.x ? -1 : 1) * 46 * C, y: nest.y + 14 * C });
        if (!s.told.tbSelf && iso(g, a) < 700 * C) { s.told.tbSelf = true; radio(t('tbSelf'), null, () => a.mode === 'lured' || a.mode === 'search'); }
      }
    }
    const moving = g.still < MOVING, seeR = (s.isQuiet() ? QUIET_R : SEE_R) * C * s.seeK();
    for (const a of W) {
      a.modeT += dt; a.moving = false;
      if (a.lab) { this.updateNeu(a, dt, this.busy(a), playing); continue; }
      const d = iso(g, a), calm = ['peck', 'shore', 'drink', 'back', 'rest'].includes(a.mode);
      // Ivy kommt in Bewegung nah heran
      if (playing && calm && moving && d < seeR && !this.busy(a)) { this.alarm(a); continue; }

      if (a.mode === 'peck') {
        // hackt im Schlamm, dann zur nächsten Uferstelle
        a.mirror = a.shore[a.si].water.x > a.x;
        if (a.modeT > a.peckFor) {
          a.si = (a.si + (a.dir || 1) + a.shore.length) % a.shore.length;
          if (a.si === 0 || a.si === a.shore.length - 1) a.dir = -(a.dir || 1);
          this.set(a, Math.random() < 0.2 ? 'drink' : 'shore');
        }
      } else if (a.mode === 'drink') {
        a.mirror = a.shore[a.si].water.x > a.x;
        if (a.modeT > 2.4) this.set(a, 'shore');
      } else if (a.mode === 'shore') {
        if (this.walk(a, a.shore[a.si], WALK, dt).at) { this.set(a, 'peck'); a.peckFor = rnd(PECK_T); }
      } else if (a.mode === 'lured') {
        // gelockt: laut stampfend (Krach beim Auftreten); von selbst: leise
        const r = this.walk(a, a.lureTo, a.loud ? STOMP : WALK, dt, a.loud ? figs.STOMP_TRAVEL : 0);
        if (a.loud && r.st > 0 && (a.stompT += dt) > STOMP_EVERY) {
          a.stompT = 0; s.makeNoise(a.x, a.y, 'thunderbird', STOMP_R * C);
          if (!s.told.tbStomp && playing) { s.told.tbStomp = true; radio(t('tbStomp'), null, () => a.mode === 'lured'); }
        }
        // echte Beute am Weg: lieber die (flieht, auf Ivys Konto), dann dort suchen
        if (a.loud && !a.chased) this.chasePrey(a, C);
        if (r.at || (r.st === 0 && a.modeT > 0.6) || a.modeT > 16) {
          this.set(a, 'search'); a.chased = false; a.moving = false;
          if (a.loud && !s.told.tbSearch && playing) { s.told.tbSearch = true; radio(t('tbSearch'), null, () => a.mode === 'search'); }
        }
      } else if (a.mode === 'search') {
        // sucht den Boden ab (bereit); danach leise zurück ans Ufer
        if (a.modeT > SEARCH_T && !this.busy(a)) { this.set(a, 'back'); a.boomed = false; }
      } else if (a.mode === 'back') {
        if (this.walk(a, a.shore[a.si], WALK, dt).at) { this.set(a, 'peck'); a.peckFor = rnd(PECK_T); }
      } else if (a.mode === 'alarm') {
        s.faceTo(a, g, true);
        if (playing && a.modeT > 0.5 && moving && d < FLEE_R * C) { this.flee(a, g); continue; }
        if (!moving || d > seeR * 1.4) a.alarmLeft -= dt / CALM_T * (d > seeR * 2 ? 2 : 1);
        if (a.alarmLeft <= 0) { this.set(a, a.was === 'back' ? 'back' : 'shore'); a.boomed = false; }
      } else if (a.mode === 'run') {
        const r = this.walk(a, a.awayTo, RUN, dt, figs.RUN_TRAVEL);
        if (r.at || (r.st === 0 && a.modeT > 0.5) || a.modeT > 10) this.set(a, 'away');
      } else if (a.mode === 'away') {
        // bleibt eine Weile weg, dann leise zurück
        if (a.modeT > AWAY_T) { this.set(a, 'back'); a.boomed = false; }
      }
    }
  }

  caught(a) { a.lureTo = null; }

  // Kopfdrehung: Bild nach dem Blick (0 = nach vorn, 6 = zum Betrachter, 12 = nach hinten, 18 = weg)
  turnFrame(a) { const r = (a.mirror ? 1 : -1) * (a.gz || 0) / (Math.PI * 2) * 24; return ((Math.round(r) % 24) + 24) % 24; }
  // Bild: [Bogen, Bildnummer]
  frame(a) {
    const F = this.k.FPS, T = this.s.time_ * F + 19 * a.i;
    if (a.mode === 'run' && a.moving) return ['thunderbird-run', a.walkAcc];
    if (a.mode === 'lured' && a.moving) return [a.loud ? 'thunderbird-stomp' : 'thunderbird-walk', a.walkAcc];
    if (a.moving) return ['thunderbird-walk', a.walkAcc];
    if (a.mode === 'freeze') { const q = a.modeT * F; return ['thunderbird-alarm', q < 6 ? q : 6 + ((q - 6) % 18)]; }
    if (a.lab && ['watch', 'glance', 'stare', 'away', 'shore', 'back', 'lured'].includes(a.mode) && !(a.mode === 'away' && this.s.isNight)) return ['thunderbird-turn', this.turnFrame(a)];
    if (a.mode === 'peck') return ['thunderbird-peck', T];
    if (a.mode === 'drink') return ['thunderbird-drink', T];
    if (a.mode === 'search') return ['thunderbird-search', T];
    if (a.mode === 'alarm') return ['thunderbird-alarm', Math.min(23, a.modeT * F) < 6 ? a.modeT * F : 6 + ((a.modeT * F - 6) % 18)];
    if (a.mode === 'away' && this.s.isNight) return ['thunderbird-sleep', T];
    return ['thunderbird-idle', T];
  }
}
