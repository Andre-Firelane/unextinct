// Arm-Scan bei neuen Arten (plan.md 8d.5): die Nahaufnahme je Art als laufende Vorschau im Browser und als Daten fürs Spiel.
// Nur die Nahaufnahme (Ivy schaut im Spiel selbst auf den Arm, keine eigene Szene): Bildschirm wächst aus dem Gerät → Kopf und drei Filme
// (Satz Buchstabe für Buchstabe) → Bildschirm zieht sich zurück. Figuren mit 12 Bildern pro Sekunde wie im Spiel,
// Zoom, Tippen und Aufgehen der Tafel laufen flüssig im Browser.
// Je Art in SPECS: Kopf-Bildchen, Hintergrund, drei Filme (Verhalten, Hürde, Fang) mit Dauer und Satzteilen.
// node arm-scan-animation.cjs [art] → arm-scan-animation.html (Känguru) bzw. arm-scan-animation-<art>.html
// (im Browser öffnen; Leertaste = Pause; beliebige Taste oder Klick schließt wie im Spiel)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const A = require('./arm-scan-kaenguru.cjs');
const { C, K, girl, f, poly, FONT, HOLO, holo, euca, waterhole, seep, SW, SH } = A;
const Q = require('./quinkana.cjs');

const FPS = 12;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const CPS = 26;     // Buchstaben pro Sekunde

// ---------------- Film (Holo-Bildschirm) ----------------
const SCR = { x: 250, y: 18, w: 780, h: 540 }, ARM_DY = 78;          // Arm weiter unten, damit der Bildschirm höher sein kann
const HH = 150, FY = SCR.y + HH + 4, FH = SCR.h - HH - 4 - 22;        // Filmbereich
// oben im Film nur der Satz (bis zwei Zeilen); Figuren bleiben darunter
const fw = SCR.w, gnd = FH - 26, S = 1.15;
const ground = `<rect y="${gnd}" width="${fw}" height="2" fill="${HOLO.line}" opacity="0.5"/>`;
const at = (x, y, k, svg) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">${svg}</g>`;
// Ivy läuft von a nach b (Blick in Laufrichtung)
const ivyWalk = (a, b, p, t) => at(lerp(a, b, ease(p)), gnd, b < a ? '-1.05 1.05' : 1.05, girl.walk((t / 0.75) % 1));
// Ruf-Wellen vom Tier (x0) zu Ivy, solange sie aufnimmt
function waves(t, x0, y) {
  let s = '';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.9 + i / 3) % 1, r = 14 + 46 * ph, cx = x0 - 70 * ph;
    s += `<path d="M${f(cx - r * 0.35)} ${f(y - r * 0.8)} A${f(r)} ${f(r)} 0 0 0 ${f(cx - r * 0.35)} ${f(y + r * 0.8)}" stroke="${HOLO.line}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="${f(1 - ph)}"/>`;
  }
  return s;
}
// Taste E blinkt über Ivy
function keyE(t, x, y) {
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 3), k = 1 + 0.08 * pulse;
  return `<g transform="translate(${f(x + 22)} ${f(y + 22)}) scale(${f(k)}) translate(-22 -22)">` +
    `<rect x="-4" y="-4" width="52" height="52" rx="12" fill="${HOLO.glow}" opacity="${f(0.2 + 0.4 * pulse)}"/>` +
    `<rect width="44" height="44" rx="9" fill="${C.cream}"/><rect y="37" width="44" height="7" rx="3.5" fill="${C.creamD}"/>` +
    `<text x="22" y="31" text-anchor="middle" ${FONT} font-size="26" font-weight="700" fill="${C.ink}">E</text></g>`;
}
// rotes Kreuz mit kurzem Nachfedern, davor gestrichelter Weg (Hürde)
function blocked(t, x0, cx, y, t0 = 0.5) {
  let s = '';
  for (let i = 0; i < 4; i++) { const a = ramp(t, t0 + i * 0.25, t0 + 0.2 + i * 0.25); if (a > 0) s += `<rect x="${f(x0 + i * 30)}" y="${f(y - 2)}" width="16" height="4" fill="${HOLO.line}" opacity="${f(0.6 * a)}"/>`; }
  const tx = t0 + 1.2, x = ramp(t, tx, tx + 0.25);
  if (x > 0) { const r = 20 * (x < 1 ? 1.3 * x : 1 + 0.15 * Math.max(0, 1 - (t - tx - 0.25) * 4));
    s += `<path d="M${f(cx - r)} ${f(y - r)} L${f(cx + r)} ${f(y + r)} M${f(cx + r)} ${f(y - r)} L${f(cx - r)} ${f(y + r)}" stroke="${C.coral}" stroke-width="7" stroke-linecap="round"/>`; }
  return s;
}

// ================= Riesenkänguru =================
const ROO = (() => {
  function film1(t) {      // steht im Schatten unter dem Eukalyptus, frisst Laub
    return ground + holo(euca(fw * 0.36, gnd, 1.25) + `<g transform="translate(${fw * 0.42} ${gnd}) scale(${S})">${K.browse((t / 3) % 1)}</g>`) +
      `<ellipse cx="${fw * 0.4}" cy="${gnd}" rx="110" ry="12" fill="${HOLO.deep}" opacity="0.6"/>` + holo(waterhole(fw * 0.8, gnd - 6, 70, 14));
  }
  function film2(t) {      // ans Wasserloch geht es nie: Weg dorthin, dann das Kreuz
    return ground + holo(`<g transform="translate(${fw * 0.3} ${gnd}) scale(${S})">${K.idle((t / 2.5) % 1)}</g>` + waterhole(fw * 0.72, gnd - 6, 80, 16)) +
      blocked(t, fw * 0.4, fw * 0.53, gnd - 48);
  }
  const HOLE = fw * 0.45;                    // Sickerloch
  const REC_IN = 5.6, REC_AT = 7.0, REC_X = HOLE - 150;   // Ivy kommt zum Aufnehmen
  function film3(t) {
    let s = ground, ivy = '', hole = '', roo = '';
    // Ivy kommt von links, gräbt, geht wieder nach links weg
    const DIG_X = HOLE - 40;
    if (t < 1.0) ivy = ivyWalk(-40, DIG_X, t / 1.0, t);
    else if (t < 2.6) ivy = at(DIG_X, gnd, 1.05, girl.dig(((t - 1.0) / 0.8) % 1));
    else if (t < 3.8) ivy = ivyWalk(DIG_X, -50, (t - 2.6) / 1.2, t - 2.6);
    // es trinkt (bereit): Ivy kommt zurück, bleibt etwas entfernt stehen und nimmt den Ruf auf
    else if (t >= REC_IN && t < REC_AT) ivy = ivyWalk(-50, REC_X, (t - REC_IN) / (REC_AT - REC_IN), t - REC_IN);
    else if (t >= REC_AT) ivy = at(REC_X, gnd, 1.05, girl.record(((t - REC_AT) / 4) % 1));
    const hk = ramp(t, 1.3, 2.6);
    if (hk > 0) hole = seep(HOLE, gnd - 4, 1.1 * (0.3 + 0.7 * hk));
    // Känguru hüpft von rechts heran, dann trinkt es
    const STAND = HOLE + 62, START = fw + 60, HOPS = 3, HT = 0.42, t0 = 3.9;
    if (t >= t0) {
      const h = (t - t0) / HT;
      if (h < HOPS) {
        const i = Math.floor(h), p = h - i, air = ramp(p, K.AIR[0], K.AIR[1]);
        roo = at(START - (START - STAND) * (i + air) / HOPS, gnd, S, K.walk(p));
      } else roo = at(STAND, gnd, S, K.drink(((t - t0 - HOPS * HT) / 2.2) % 1));
    }
    s += holo(hole + roo + ivy);
    if (t >= REC_AT + 0.2) s += waves(t - REC_AT, HOLE + 10, gnd - 70);
    if (t >= REC_AT) s += keyE(t - REC_AT, REC_X - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Riesenkänguru', fact: 'Über 2 m groß und fraß Laub direkt von den Bäumen.', why: 'Es wurde trockener, und Menschen jagten es.',
    icon: (x, y) => at(x + 6, y, 0.68, K.idle(0)),
    bg: () => A.background(true, true),
    films: [[3.5, film1], [3, film2], [10.2, film3]],
    // Sätze: je Film Teile mit Beginn (Sekunden im Film); sie hängen sich aneinander, '\n' beginnt die zweite Zeile
    cap: [
      [['Steht im Schatten und frisst Laub.', 0.2]],
      [['Ans Wasserloch geht es nie.', 0.2]],
      [['Grab ein Loch und geh weg.', 0.2], [' Dann trinkt es.', 3.9], [' Nimm seinen Ruf auf.', 7.0]],
    ],
  };
})();

// ================= Landkrokodil (Quinkana) =================
// Verhalten: lauert im Wasserloch. Hürde: im Wasser kommt Ivy nicht heran. Fang: Fisch ans Ufer legen und weggehen, es kriecht
// heraus und frisst; nach 2 Fischen ist es satt und sonnt sich mit offenem Maul (bereit), Ivy nimmt den Ruf auf.
const CROC = (() => {
  const QS = 1.3;                                         // Krokodil (im Bogen schon 1,5-fach) neben Ivy
  const PX = fw * 0.78, PRX = 150, PRY = 22;               // Wasserloch rechts
  // dunkles Wasser, damit Augen und Rücken des lauernden Krokodils (helles Holo) sich abheben
  const pond = `<ellipse cx="${f(PX)}" cy="${f(gnd - 4)}" rx="${PRX + 10}" ry="${PRY + 5}" fill="${HOLO.line}" opacity="0.45"/>` +
    `<ellipse cx="${f(PX)}" cy="${f(gnd - 4)}" rx="${PRX}" ry="${PRY}" fill="#10404A" opacity="0.9"/>`;
  const FLOAT_X = PX;
  // Köderfisch am Boden (Kopf nach links, zum Krokodil hin zeigt der Schwanz)
  const fish = (x, y, k = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><path d="M12 0 L22 -7 L21 0 L22 7 Z" fill="#AEBBBF"/>` +
    `<ellipse cx="0" cy="0" rx="14" ry="5.5" fill="#C9D3D6"/><path d="M-6 -5 L2 -9 L6 -4 Z" fill="#AEBBBF"/><circle cx="-9" cy="-1.2" r="1.4" fill="#2C3A44"/></g>`;
  function film1(t) {      // lauert im Wasserloch, nur Augen und Rücken schauen heraus
    return ground + holo(euca(fw * 0.16, gnd, 1.2)) + pond + holo(at(FLOAT_X, gnd - 4, QS, Q.float((t / 4) % 1)));
  }
  function film2(t) {      // im Wasser kommt Ivy nicht heran: Weg dorthin, dann das Kreuz
    return ground + pond + holo(at(fw * 0.2, gnd, 1.05, girl.idle((t / 4) % 1)) + at(FLOAT_X, gnd - 4, QS, Q.float((t / 4) % 1))) +
      blocked(t, fw * 0.29, fw * 0.5, gnd - 50);
  }
  const BAIT = 170, PUT_X = BAIT - 46;                     // Fisch am Ufer, Ivy hockt links davon
  const EAT_X = BAIT + 126;                                 // Krokodil so, dass die Schnauze am Fisch ist
  const SWIM = [3.2, 4.1], WALK = [4.1, 4.9], EAT = [4.9, 6.1], BASK = 6.3;
  const REC_IN = 7.2, REC_AT = 8.6, REC_X = 66;
  function film3(t) {
    let ivy = '', croc = '', bait = '', full = '';
    // Ivy legt den Fisch ans Ufer (hockt sich hin) und geht weg
    if (t < 1.0) ivy = ivyWalk(-40, PUT_X, t / 1.0, t);
    else if (t < 2.0) { const q = t < 1.4 ? ramp(t, 1.0, 1.4) : t < 1.6 ? 1 : 1 - ramp(t, 1.6, 2.0); ivy = at(PUT_X, gnd, 1.05, girl.offer(0.33 * ease(q))); }
    else if (t < 3.2) ivy = ivyWalk(PUT_X, -50, (t - 2.0) / 1.2, t - 2.0);
    // satt: Ivy kommt zurück und nimmt den Ruf auf
    else if (t >= REC_IN && t < REC_AT) ivy = ivyWalk(-50, REC_X, (t - REC_IN) / (REC_AT - REC_IN), t - REC_IN);
    else if (t >= REC_AT) ivy = at(REC_X, gnd, 1.05, girl.record(((t - REC_AT) / 4) % 1));
    // Fisch: liegt ab dem Hinlegen, weg, wenn es zuschnappt
    if (t >= 1.4 && t < EAT[0] + 0.3) bait = fish(BAIT, gnd - 4);
    // Krokodil: lauert, schwimmt ans Ufer, kriecht heraus zum Fisch, frisst, sonnt sich satt mit offenem Maul
    if (t < SWIM[0]) croc = at(FLOAT_X, gnd - 4, QS, Q.float((t / 4) % 1));
    else if (t < SWIM[1]) croc = at(lerp(FLOAT_X, 525, ramp(t, SWIM[0], SWIM[1])), gnd - 4, QS, Q.swim(((t - SWIM[0]) / 0.8) % 1));
    else if (t < WALK[1]) croc = at(lerp(525, EAT_X, ramp(t, WALK[0], WALK[1])), gnd, QS, Q.walk(((t - WALK[0]) / 0.8) % 1));
    else if (t < EAT[1]) croc = at(EAT_X, gnd, QS, Q.eat(ramp(t, EAT[0], EAT[1])));
    else if (t < BASK) croc = at(EAT_X, gnd, QS, Q.idle(0));
    else croc = at(EAT_X, gnd, QS, Q.bask(((t - BASK) / 4) % 1));
    // „2 Fische“: zwei kleine Fische über ihm, nacheinander
    if (t >= BASK) for (let i = 0; i < 2; i++) { const a = ramp(t, BASK + 0.1 + i * 0.35, BASK + 0.35 + i * 0.35);
      if (a > 0) full += `<g opacity="${f(a)}">${fish(EAT_X - 50 + i * 44, gnd - 100 + 6 * (1 - a), 1.1)}</g>`; }
    let s = ground + pond + holo(bait + croc + ivy + full);
    if (t >= REC_AT + 0.2) s += waves(t - REC_AT, EAT_X - 100, gnd - 40);
    if (t >= REC_AT) s += keyE(t - REC_AT, REC_X - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Landkrokodil', fact: 'Lief auf langen Beinen und jagte an Land.', why: 'Seine großen Beutetiere verschwanden.',
    icon: (x, y) => at(x + 2, y - 30, 0.6, Q.idle(0)),
    bg: () => A.background(true, waterhole(700, 630, 240, 40) + at(720, 630, 1.6, Q.float(0.2))),
    films: [[3.5, film1], [3.5, film2], [13, film3]],
    cap: [
      [['Es lauert im Wasserloch.', 0.2]],
      [['Im Wasser kommst du nicht heran.', 0.2]],
      [['Leg einen Fisch hin und geh weg.', 0.2], [' Es frisst ihn.', EAT[0]], ['\nNach 2 Fischen sonnt es sich.', BASK], [' Nimm seinen Ruf auf.', REC_AT]],
    ],
  };
})();

// Spinifex-Busch (Lauerplatz, Futterplatz); Mitte unten (x, y)
const bush = (x, y, k = 1) => at(x, y, k, [[-60, 0], [-34, 0], [-8, 0], [18, 0], [44, 0]].map(([bx], i) =>
  poly([[bx - 18, 0], [bx - 30, -40 - 8 * (i % 2)], [bx - 8, -14], [bx - 2, -58 + 6 * (i % 3)], [bx + 6, -16], [bx + 22, -44 - 6 * (i % 2)], [bx + 18, 0]], i % 2 ? '#B7A35A' : '#A89448')).join(''));
const FX = require('./fx.cjs');
const fruit = (x, y, k = 2.2) => at(x, y, k, FX.fruit(0));
// Laufphase aus dem Weg (Füße rutschen nicht): Weg in px, Zyklus-Weg der Figur, Maßstab
const gait = (dist, travel, k) => ((Math.abs(dist) / (travel * k)) % 1 + 1) % 1;

// ================= Riesenwaran (Megalania) =================
// Verhalten: lauert im Busch an Land. Hürde: direkt hin → zischt (und flieht). Fang: Futterspur von den Dingos zu ihm, er jagt sie,
// danach liegt er erschöpft hechelnd da (bereit), Ivy nimmt den Ruf auf.
const MEGA = (() => {
  const M = require('./megalania.cjs'), DG = require('./dingo.cjs');
  const MS = 0.8, LURK_X = 610, DS = 1.1;
  const lurk = (t) => at(LURK_X, gnd, MS, M.lurk((t / 3) % 1));
  function film1(t) {      // lauert im Busch, nur die Zunge verrät ihn
    return ground + holo(lurk(t) + bush(LURK_X - 60, gnd + 2, 1.2) + euca(fw * 0.2, gnd, 1.1));
  }
  function film2(t) {      // direkt hin: er zischt
    const m = t < 0.9 ? lurk(t) : at(LURK_X, gnd, MS, M.hiss(Math.min(1, (t - 0.9) / 1.2)));
    return ground + holo(at(fw * 0.22, gnd, 1.05, girl.idle((t / 4) % 1)) + m + bush(LURK_X - 60, gnd + 2, 1.2)) + blocked(t, fw * 0.32, fw * 0.5, gnd - 50);
  }
  const TRAIL = [210, 300, 390];
  const DIN = 3.8, EATS = [[4.6, 5.2], [5.6, 6.1], [6.5, 7.0]], BURST = 7.0, CHASE = [7.0, 8.2], STOP_X = 380;
  const REC_IN = 9.0, REC_AT = 10.2, REC_X = 110;
  // vorderer Dingo: Position und Bewegung zur Zeit t (läuft nach rechts = gespiegelt)
  function dingo(t, lag) {
    const tt = t - lag;
    if (tt < DIN) return '';
    if (tt >= BURST + 0.05) {        // flieht nach links
      const x = lerp(TRAIL[2] - 10 - lag * 300, -120, ramp(tt, BURST + 0.05, BURST + 1.0));
      return x < -100 ? '' : at(x, gnd, DS, DG.run(((tt - BURST) / 0.35) % 1));
    }
    // Wegpunkte: rein bis zum ersten Futter, dann von Futter zu Futter
    let from = -60, to = TRAIL[0], a = DIN, b = EATS[0][0];
    for (let i = 0; i < 3; i++) {
      if (tt >= EATS[i][0] && tt < EATS[i][1]) return at(TRAIL[i] - 22 - lag * 300, gnd, `-${DS} ${DS}`, lag ? DG.sniff(((tt - EATS[i][0]) / 1) % 1) : DG.eat(((tt - EATS[i][0]) / 0.6) % 1));
      if (tt >= EATS[i][1]) { from = TRAIL[i]; to = TRAIL[Math.min(2, i + 1)]; a = EATS[i][1]; b = EATS[Math.min(2, i + 1)][0]; }
    }
    const x = lerp(from, to, ramp(tt, a, b)) - 22 - lag * 300;
    return at(x, gnd, `-${DS} ${DS}`, DG.trot(gait(x, DG.TRAVEL, DS)));
  }
  function film3(t) {
    let ivy = '', food = '', m = '';
    // Ivy legt die Spur (Futter fällt, wo sie vorbeikommt) und geht wieder
    if (t < 2.4) ivy = ivyWalk(-40, 430, t / 2.4, t);
    else if (t < 3.6) ivy = ivyWalk(430, -50, (t - 2.4) / 1.2, t - 2.4);
    else if (t >= REC_IN && t < REC_AT) ivy = ivyWalk(-50, REC_X, (t - REC_IN) / (REC_AT - REC_IN), t - REC_IN);
    else if (t >= REC_AT) ivy = at(REC_X, gnd, 1.05, girl.record(((t - REC_AT) / 4) % 1));
    const ivx = lerp(-40, 430, ease(clamp(t / 2.4)));
    TRAIL.forEach((x, i) => { if ((t < 2.4 ? ivx >= x : true) && t < EATS[i][1]) food += fruit(x, gnd); });
    // Waran: lauert, bricht hervor, jagt nach links, bleibt erschöpft liegen und hechelt
    if (t < BURST) m = lurk(t);
    else if (t < CHASE[1]) { const x = lerp(LURK_X, STOP_X, ease(ramp(t, CHASE[0], CHASE[1]))); m = at(x, gnd, MS, M.run(gait(x - LURK_X, M.TRAVEL * 1.6, MS))); }
    else m = at(STOP_X, gnd, MS, M.pant(((t - CHASE[1]) / 1.5) % 1));
    let s = ground + holo(food + dingo(t, 0.35) + dingo(t, 0) + m + (t < BURST ? bush(LURK_X - 60, gnd + 2, 1.2) : bush(LURK_X - 60, gnd + 2, 1.2)) + ivy);
    if (t >= REC_AT + 0.2) s += waves(t - REC_AT, STOP_X - 110, gnd - 40);
    if (t >= REC_AT) s += keyE(t - REC_AT, REC_X - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Riesenwaran', fact: 'Länger als ein Auto, der größte Waran aller Zeiten.', why: 'Seine großen Beutetiere verschwanden.',
    icon: (x, y) => at(x + 4, y - 34, 0.42, M.idle(0)),
    bg: () => A.background(true, at(1060, 560, 1.4, M.lurk(0.3)) + bush(1010, 564, 1.8)),
    films: [[3.5, film1], [3.5, film2], [14.5, film3]],
    cap: [
      [['Er lauert im Busch an Land.', 0.2]],
      [['Gehst du direkt hin, zischt er.', 0.2]],
      [['Leg Futter von den Dingos zu ihm.', 0.2], [' Er jagt sie.', BURST], ['\nDann ist er erschöpft.', CHASE[1]], [' Nimm seinen Ruf auf.', REC_AT]],
    ],
  };
})();

// ================= Hornschildkröte (Meiolania) =================
// Verhalten: pendelt zwischen Wasser und Busch, dreht am Ende um. Hürde: läuft sie auf Ivy zu, sieht sie sie (scharrt).
// Fang: still stehen, solange sie herschaut; dreht sie den Rücken zu, hinterher und den Ruf aufnehmen.
const HORN = (() => {
  const M = require('./meiolania.cjs');
  const HS = 1.2;
  const step = (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b)); return at(x, gnd, x1 > x0 ? `-${HS} ${HS}` : HS, M.walk(gait(x - x0, M.TRAVEL, HS))); };
  // Pendeln: trinkt links (Blick nach links), läuft nach rechts, frisst am Busch (Blick nach rechts), läuft zurück
  const A0 = 250, A1 = 520, P = [0.9, 2.6, 3.5, 5.2];   // Zeiten: Ende trinken, an am Busch, Ende fressen, zurück
  function film1(t) {
    let h;
    if (t < P[0]) h = at(A0, gnd, HS, M.drink((t / 1.2) % 1));
    else if (t < P[1]) h = step(A0, A1, t, P[0], P[1]);
    else if (t < P[2]) h = at(A1, gnd, `-${HS} ${HS}`, M.eat(((t - P[1]) / 1.2) % 1));
    else h = step(A1, A0, t, P[2], P[3]);
    return ground + holo(waterhole(110, gnd - 4, 80, 14) + bush(A1 + 120, gnd + 2, 1.1) + h);
  }
  function film2(t) {      // läuft auf Ivy zu und sieht sie: scharrt
    const h = t < 1.0 ? step(200, 330, t, 0, 1.0) : at(330, gnd, `-${HS} ${HS}`, M.alarm(((t - 1.0) / 1.2) % 1));
    return ground + holo(at(fw * 0.8, gnd, '-1.05 1.05', girl.idle((t / 4) % 1)) + h) + blocked(t, 420, 520, gnd - 50);
  }
  const TURN = 2.2, AWAY = [2.2, 8.0], IVY_GO = [2.6, 4.6], IVY_X0 = 70, IVY_X1 = 250, REC_AT = 4.8, H0 = 340, H1 = 600;
  function film3(t) {
    let h, ivy;
    // schaut zu Ivy (starrt), dreht sich um und läuft langsam weg zum Busch
    if (t < TURN) h = at(H0, gnd, HS, M.stare((t / 2) % 1));
    else if (t < AWAY[1]) h = step(H0, H1, t, AWAY[0], AWAY[1]);
    else h = at(H1, gnd, `-${HS} ${HS}`, M.eat(((t - AWAY[1]) / 1.2) % 1));
    // Ivy steht still, geht hinterher, bleibt stehen und nimmt auf
    if (t < IVY_GO[0]) ivy = at(IVY_X0, gnd, 1.05, girl.idle((t / 4) % 1));
    else if (t < IVY_GO[1]) ivy = ivyWalk(IVY_X0, IVY_X1, (t - IVY_GO[0]) / (IVY_GO[1] - IVY_GO[0]), t - IVY_GO[0]);
    else if (t < REC_AT) ivy = at(IVY_X1, gnd, 1.05, girl.idle(0));
    else ivy = at(IVY_X1, gnd, 1.05, girl.record(((t - REC_AT) / 4) % 1));
    const hx = t < TURN ? H0 : lerp(H0, H1, ramp(t, AWAY[0], AWAY[1]));
    let s = ground + holo(bush(H1 + 100, gnd + 2, 1.1) + h + ivy);
    if (t >= REC_AT + 0.2) s += waves(t - REC_AT, hx - 30, gnd - 50);
    if (t >= REC_AT) s += keyE(t - REC_AT, IVY_X1 - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Hornschildkröte', fact: 'Hatte Hörner und einen Schwanz mit Stacheln.', why: 'Menschen kamen auf ihre Inseln und jagten sie.',
    icon: (x, y) => at(x + 2, y - 26, 0.72, M.idle(0)),
    bg: () => A.background(true, at(1040, 600, 1.9, M.eat(0.3)) + bush(1150, 604, 1.6)),
    films: [[5.2, film1], [3.5, film2], [11, film3]],
    cap: [
      [['Sie pendelt zwischen Wasser und Busch.', 0.2]],
      [['Läuft sie auf dich zu, sieht sie dich.', 0.2]],
      [['Steh still, wenn sie dich ansieht.', 0.2], [' Dann geh hinterher.', TURN + 0.3], ['\nNimm ihren Ruf auf.', REC_AT]],
    ],
  };
})();

// ================= Beutelwolf =================
// Verhalten: ruht versteckt zwischen roten Felsen, schaut heraus. Hürde: läuft Ivy auf ihn zu, reißt er das Maul auf.
// Fang: ruhig weitergehen, er folgt in Abstand; bleibt sie stehen, legt er sich hin; zuletzt schnuppert er an ihrer Hand, Ruf aufnehmen.
const THY = (() => {
  const T = require('./thylacine.cjs');
  const TS = 1.1;
  const redRock = (x, y, k = 1, m = 1) => at(x, y, `${m * k} ${k}`, poly([[-62, 0], [-54, -40], [-18, -62], [26, -58], [58, -30], [64, 0]], '#B0603C') +
    poly([[-18, -62], [26, -58], [58, -30], [14, -34]], '#C9784E') + `<path d="M-30 0 L-22 -18 L-12 0 Z" fill="#6E3420"/>`);
  const spin = (x, y, k = 1) => at(x, y, k, [-24, -8, 8, 24].map((bx, i) => `<path d="M${bx - 8} 0 L${bx - 16} -${34 + 6 * (i % 2)} L${bx} -10 L${bx + 14} -${30 + 8 * (i % 3)} L${bx + 8} 0 Z" fill="${i % 2 ? '#C9B26A' : '#A8944E'}"/>`).join(''));
  const den = (x) => redRock(x - 110, gnd, 1.0) + redRock(x + 120, gnd, 1.15, -1);
  const denFront = (x) => spin(x - 6, gnd + 4, 0.8) + spin(x + 50, gnd + 6, 0.9);
  const walkT = (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b)); return at(x, gnd, x1 > x0 ? `-${TS} ${TS}` : TS, T.walk(gait(x - x0, T.TRAVEL, TS))); };
  const DEN_X = 470;
  function film1(t) {      // schläft im Versteck, hebt den Kopf und schaut heraus
    const w = t < 1.8 ? T.sleep((t / 4) % 1) : T.lie(((t - 1.8) / 4) % 1);
    return ground + holo(den(DEN_X) + at(DEN_X, gnd - 4, TS, w) + denFront(DEN_X) + euca(fw * 0.15, gnd, 1.0));
  }
  function film2(t) {      // Ivy läuft auf ihn zu: er droht mit weit offenem Maul
    const ivy = t < 1.0 ? ivyWalk(110, 300, t / 1.0, t) : at(300, gnd, 1.05, girl.idle((t / 4) % 1));
    const w = t < 0.8 ? at(560, gnd, TS, T.idle((t / 4) % 1)) : at(560, gnd, TS, T.gape(((t - 0.8) / 2) % 1));
    return ground + holo(ivy + w) + blocked(t, 360, 450, gnd - 50);
  }
  // Ivy geht nach links, er folgt von rechts in Abstand; Ivy bleibt stehen, er legt sich; dann näher, zuletzt schnuppert er
  const W1 = [0.3, 4.3], STOP = 4.3, W2 = [5.8, 9.0], COME = [9.0, 9.8], SNIFF = 9.8, REC_AT = 10.6;
  const IV = [620, 380, 150], TH = [fw + 110, 610, 380, 300];
  function film3(t) {
    let ivy, w;
    if (t < W1[0]) ivy = at(IV[0], gnd, '-1.05 1.05', girl.idle(0));
    else if (t < W1[1]) ivy = ivyWalk(IV[0], IV[1], (t - W1[0]) / (W1[1] - W1[0]), t);
    else if (t < W2[0]) ivy = at(IV[1], gnd, '-1.05 1.05', girl.idle(((t - STOP) / 4) % 1));
    else if (t < W2[1]) ivy = ivyWalk(IV[1], IV[2], (t - W2[0]) / (W2[1] - W2[0]), t);
    else if (t < REC_AT) ivy = at(IV[2], gnd, 1.05, girl.idle(((t - W2[1]) / 4) % 1));
    else ivy = at(IV[2], gnd, 1.05, girl.record(((t - REC_AT) / 4) % 1));
    if (t < STOP) w = walkT(TH[0], TH[1], t, W1[0] + 0.4, STOP);
    else if (t < W2[0] + 0.3) w = at(TH[1], gnd, TS, T.lie(((t - STOP) / 4) % 1));
    else if (t < COME[0]) w = walkT(TH[1], TH[2], t, W2[0] + 0.3, COME[0]);
    else if (t < SNIFF) w = walkT(TH[2], TH[3], t, COME[0], SNIFF);
    else w = at(TH[3], gnd, TS, T.sniff(((t - SNIFF) / 4) % 1));
    let s = ground + holo(w + ivy);
    if (t >= REC_AT + 0.2) s += waves(t - REC_AT, TH[3] - 40, gnd - 40);
    if (t >= REC_AT) s += keyE(t - REC_AT, IV[2] - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Beutelwolf', fact: 'Ein Raubtier mit Beutel und Streifen.', why: 'Menschen jagten ihn. Der letzte starb 1936.',
    icon: (x, y) => at(x + 4, y - 14, 0.62, T.idle(0)),
    bg: () => A.background(true, redRock(1000, 600, 1.6) + at(1090, 596, 1.8, T.lie(0.3)) + redRock(1190, 604, 1.7, -1) + spin(1080, 612, 1.8)),
    films: [[4.2, film1], [3.5, film2], [14, film3]],
    cap: [
      [['Er ruht versteckt zwischen Felsen.', 0.2]],
      [['Läufst du auf ihn zu, droht er.', 0.2]],
      [['Geh ruhig weiter, er folgt dir.', 0.2], [' Bleibst du stehen, legt er sich.', STOP], ['\nKommt er an deine Hand,', SNIFF], [' nimm seinen Ruf auf.', REC_AT]],
    ],
  };
})();

// =====================================================================================================================
// Inseln (Etappe ②): Ivy in ihrer normalen Kleidung (look 'island'), Kulisse Strand mit Palmen
// =====================================================================================================================
const palm = (x, y, k = 1, lean = 1) => at(x, y, k,
  `<path d="M-5 0 Q${6 * lean} -60 ${18 * lean} -120 L${24 * lean} -118 Q${12 * lean} -60 5 0 Z" fill="#B08A5E"/>` +
  [[-70, -10], [-40, 20], [0, 30], [40, 18], [70, -6], [10, -40]].map(([dx, dy]) => { const cx = 21 * lean, cy = -122;
    return `<path d="M${cx} ${cy} Q${cx + dx * 0.5} ${cy + dy * 0.5 - 22} ${cx + dx} ${cy + dy} Q${cx + dx * 0.55} ${cy + dy * 0.5 - 8} ${cx} ${cy} Z" fill="${dx < 0 ? '#5E9A52' : '#4E8746'}"/>`; }).join(''));
// Laubbaum (Ebenholz, Schwarmbaum): Stamm, ein Ast nach links (Sitzplatz in Höhe -br), runde Krone
const tree = (x, y, k = 1, br = 150) => at(x, y, k,
  poly([[-9, 0], [9, 0], [6, -190], [-6, -190]], '#7A5A40') + poly([[-4, -br], [-70, -br - 14], [-70, -br - 6], [-4, -br + 10]], '#7A5A40') +
  poly([[-90, -170], [-50, -240], [30, -262], [96, -220], [88, -170], [10, -150]], '#5E8F55') + poly([[30, -262], [96, -220], [88, -170], [36, -176]], '#4E7E48'));
const grass = (x, y, k = 1) => at(x, y, k, [[-40, 0], [-20, 0], [0, 0], [20, 0], [40, 0]].map(([bx], i) =>
  poly([[bx - 14, 0], [bx - 22, -54 - 8 * (i % 2)], [bx - 4, -18], [bx, -70 + 6 * (i % 3)], [bx + 6, -18], [bx + 20, -58], [bx + 14, 0]], i % 2 ? '#7FAE5A' : '#6A9A4C')).join(''));
const rock = (x, y, k = 1) => at(x, y, k, poly([[-80, 0], [-66, -34], [-20, -46], [40, -42], [78, -20], [84, 0]], '#8C8478') +
  poly([[-20, -46], [40, -42], [78, -20], [30, -26]], '#A39A8C') + `<path d="M-48 0 L-40 -14 L-30 0 Z" fill="#3E3A34"/>`);   // Felsspalte links unten
const sun = (x, y, op = 1) => `<g opacity="${f(op)}"><circle cx="${f(x)}" cy="${f(y)}" r="22" fill="#FFE59A"/>` +
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return `<path d="M${f(x + 30 * Math.cos(a))} ${f(y + 30 * Math.sin(a))} L${f(x + 42 * Math.cos(a))} ${f(y + 42 * Math.sin(a))}" stroke="#FFE59A" stroke-width="5" stroke-linecap="round"/>`; }).join('') + '</g>';
const leaves = (x, w) => { let s = ''; for (let i = 0; i < w / 22; i++) s += `<ellipse cx="${f(x + i * 22 + (i % 2) * 6)}" cy="${f(gnd - 2 + (i % 3))}" rx="8" ry="3" transform="rotate(${(i * 37) % 60 - 30} ${f(x + i * 22)} ${gnd})" fill="#B07A44"/>`; return s; };
const crack = (x, t) => [0, 1].map((i) => { const ph = (t * 2 + i / 2) % 1; return `<path d="M${f(x - 14 - 16 * ph)} ${f(gnd - 6 - 10 * ph)} l-8 -6 M${f(x + 14 + 16 * ph)} ${f(gnd - 6 - 10 * ph)} l8 -6" stroke="${HOLO.glow}" stroke-width="3" stroke-linecap="round" opacity="${f(1 - ph)}"/>`; }).join('');
// Noten (Ruf abspielen / nachplappern)
const notes = (t, x, y, dir = 1) => [0, 1, 2].map((i) => { const ph = (t * 0.8 + i / 3) % 1;
  return `<g transform="translate(${f(x + dir * 50 * ph)} ${f(y - 30 * ph)})" opacity="${f(1 - ph)}"><ellipse cx="0" cy="0" rx="6" ry="4.5" fill="${HOLO.glow}"/><rect x="4.5" y="-20" width="2.4" height="20" fill="${HOLO.glow}"/></g>`; }).join('');
const lagoon = (x, rx) => `<ellipse cx="${f(x)}" cy="${f(gnd - 4)}" rx="${rx + 10}" ry="27" fill="${HOLO.line}" opacity="0.45"/><ellipse cx="${f(x)}" cy="${f(gnd - 4)}" rx="${rx}" ry="22" fill="#10404A" opacity="0.9"/>`;
function islandBg(extra = '') {
  let s = `<rect width="${SW}" height="${SH}" fill="#CDE8E4"/><rect y="140" width="${SW}" height="70" fill="#6CB9BB"/><rect y="150" width="${SW}" height="6" fill="#8ECFCD"/>`;
  s += poly([[0, 205], [SW, 195], [SW, SH], [0, SH]], '#EAD8AE') + poly([[0, 330], [SW, 300], [SW, SH], [0, SH]], '#9CC27A');
  s += palm(120, 560, 1.6, 1) + palm(1180, 470, 1.4, -1) + grass(330, 600, 1.2) + grass(980, 560, 1);
  s += extra + `<rect width="${SW}" height="${SH}" fill="${C.ink}" opacity="0.58"/>`;
  return s;
}
// Tier läuft von x0 nach x1 (Kopf links: nach rechts gespiegelt), Laufphase aus dem Weg
const mover = (M, anim, k, travel) => (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b));
  return at(x, gnd, x1 > x0 ? `-${k} ${k}` : k, M[anim](gait(x - x0, travel, k))); };
// Ivy kommt (von links) zum Aufnehmen und nimmt auf; Wellen vom Tier (wx) zu ihr, E darüber
function recordAt(t, x, tin, tat, wx, wy, from = -50) {
  let s = '';
  if (t >= tin && t < tat) s = holo(ivyWalk(from, x, (t - tin) / (tat - tin), t - tin));
  else if (t >= tat) s = holo(at(x, gnd, 1.05, girl.record(((t - tat) / 4) % 1)));
  if (t >= tat + 0.2) s += waves(t - tat, wx, wy);
  if (t >= tat) s += keyE(t - tat, x - 22, gnd - 175);
  return s;
}

// ---------- Dodo: keine Hürde (Lerntier) ----------
const DODO = (() => {
  const M = require('./dodo.cjs'), K_ = 1.3, mv = mover(M, 'walk', K_, M.TRAVEL);
  function film1(t) {      // wandert neugierig umher, pickt
    let d;
    if (t < 1.4) d = mv(520, 380, t, 0, 1.4);
    else if (t < 2.6) d = at(380, gnd, K_, M.eat(((t - 1.4) / 1.2) % 1));
    else d = mv(380, 470, t, 2.6, 3.6);
    return ground + holo(palm(fw * 0.85, gnd, 1.2, -1) + grass(150, gnd + 2, 1) + d);
  }
  function film2(t) {      // keine Angst: Ivy geht hin, er bleibt und schaut neugierig
    const ivy = t < 1.6 ? ivyWalk(60, 300, t / 1.6, t) : at(300, gnd, 1.05, girl.idle(0));
    return ground + holo(ivy + at(440, gnd, K_, t < 1.6 ? M.idle((t / 4) % 1) : M.joy(((t - 1.6) / 1) % 1)));
  }
  function film3(t) {
    return ground + holo(at(430, gnd, K_, M.idle((t / 4) % 1))) + recordAt(t, 300, 0.3, 1.8, 400, gnd - 50);
  }
  return {
    name: 'Dodo', look: 'island', fact: 'Ein großer Vogel, der nicht fliegen konnte.', why: 'Menschen jagten ihn, Tiere fraßen die Eier.',
    icon: (x, y) => at(x + 6, y, 1.1, M.idle(0)),
    bg: () => islandBg(at(1000, 600, 2.6, M.idle(0.3))),
    films: [[3.6, film1], [3.2, film2], [7, film3]],
    cap: [
      [['Er ist neugierig und wandert umher.', 0.2]],
      [['Er hat keine Angst vor dir.', 0.2]],
      [['Geh einfach hin.', 0.2], [' Nimm seinen Ruf auf.', 1.8]],
    ],
  };
})();

// ---------- Riesenschildkröte: zu nah → zieht sich zurück; Futter → frisst = bereit ----------
const TORT = (() => {
  const M = require('./tortoise.cjs'), K_ = 1.1, mv = mover(M, 'walk', K_, M.TRAVEL);
  function film1(t) {      // grast langsam
    const d = t < 2 ? mv(560, 440, t, 0, 2) : at(440, gnd, K_, M.eat(((t - 2) / 1.6) % 1));
    return ground + holo(grass(250, gnd + 2, 1) + d + palm(fw * 0.88, gnd, 1.1, -1));
  }
  function film2(t) {      // Ivy kommt zu nah: Kopf rein
    const ivy = t < 1.2 ? ivyWalk(80, 300, t / 1.2, t) : at(300, gnd, 1.05, girl.idle(0));
    const d = t < 1.2 ? at(470, gnd, K_, M.idle((t / 4) % 1)) : at(470, gnd, K_, M.hide(Math.min(1, (t - 1.2) / 0.5)));
    return ground + holo(ivy + d) + blocked(t, 330, 380, gnd - 60, 0.9);
  }
  const PUT = 330, EAT = [3.3, 9], REC = [5.0, 6.2];
  function film3(t) {      // Futter hinlegen, ein Stück zurück; sie kommt und frisst; dann aufnehmen
    let ivy = '', food = '';
    if (t < 1.0) ivy = ivyWalk(-40, PUT - 46, t / 1.0, t);
    else if (t < 2.0) { const q = t < 1.4 ? ramp(t, 1.0, 1.4) : t < 1.6 ? 1 : 1 - ramp(t, 1.6, 2.0); ivy = at(PUT - 46, gnd, 1.05, girl.offer(0.33 * ease(q))); }
    else if (t < 3.0) ivy = ivyWalk(PUT - 46, 150, (t - 2.0) / 1.0, t - 2.0);
    else if (t < REC[0]) ivy = at(150, gnd, 1.05, girl.idle(0));
    if (t >= 1.4) food = fruit(PUT, gnd, 2.4 * (t > EAT[0] + 3 ? 0.6 : 1));
    const d = t < EAT[0] ? mv(600, PUT + 64, t, 0.5, EAT[0]) : at(PUT + 64, gnd, K_, M.eat(((t - EAT[0]) / 1.6) % 1));
    return ground + holo(food + d + ivy) + recordAt(t, 200, REC[0], REC[1], PUT + 20, gnd - 40, 150);
  }
  return {
    name: 'Riesenschildkröte', look: 'island', fact: 'Wurde über 100 Jahre alt.', why: 'Seefahrer nahmen sie als Proviant mit.',
    icon: (x, y) => at(x + 4, y - 14, 0.85, M.idle(0)),
    bg: () => islandBg(at(1010, 610, 2.2, M.eat(0.3))),
    films: [[3.6, film1], [3.2, film2], [10, film3]],
    cap: [
      [['Sie grast ganz langsam.', 0.2]],
      [['Kommst du zu nah, zieht sie den Kopf ein.', 0.2]],
      [['Leg ihr Futter hin und tritt zurück.', 0.2], [' Sie frisst.', EAT[0]], ['\nJetzt nimm ihren Ruf auf.', REC[1]]],
    ],
  };
})();

// ---------- Riesenskink: bei Sonne auf dem Felsen, wachsam → flitzt ins Loch; döst = bereit ----------
const SKINK = (() => {
  const M = require('./skink.cjs'), K_ = 1.7, RX = 470, mv = mover(M, 'walk', K_, M.TRAVEL);
  const onRock = (svg) => at(RX + 10, gnd - 40, K_, svg);
  function film1(t) {      // Sonne kommt, er kriecht aus der Spalte auf den Felsen
    const sOp = ramp(t, 0.2, 0.8);
    let sk = '';
    if (t >= 1.0 && t < 2.0) { const x = lerp(RX - 40, RX + 10, ramp(t, 1.0, 2.0)); sk = at(x, lerp(gnd - 6, gnd - 40, ramp(t, 1.0, 2.0)), `-${K_} ${K_}`, M.walk(gait(x, M.TRAVEL, K_))); }
    else if (t >= 2.0) sk = onRock(M.idle(((t - 2) / 4) % 1));
    return ground + sun(640, 70, sOp) + holo(rock(RX, gnd, 1.1) + sk);
  }
  function film2(t) {      // Ivy kommt zu schnell: er flitzt ins Loch
    const ivy = t < 1.2 ? ivyWalk(60, 300, t / 1.2, t) : at(300, gnd, 1.05, girl.idle(0));
    let sk = '';
    if (t < 1.2) sk = onRock(M.idle((t / 4) % 1));
    else if (t < 1.6) { const k = ramp(t, 1.2, 1.6); sk = at(lerp(RX + 10, RX - 40, k), lerp(gnd - 40, gnd - 6, k), K_, M.walk((t * 4) % 1)); }
    return ground + sun(640, 70) + holo(rock(RX, gnd, 1.1) + sk + ivy) + blocked(t, 330, 395, gnd - 110, 1.0);
  }
  const DOZE = 2.6;
  function film3(t) {      // warten, bis er döst (Augen zu), dann hin und aufnehmen
    const sk = onRock(t < DOZE ? M.idle((t / 4) % 1) : M.doze(((t - DOZE) / 4) % 1));
    let zz = '';
    if (t >= DOZE) for (let i = 0; i < 2; i++) { const ph = ((t - DOZE) * 0.6 + i / 2) % 1;
      zz += `<text x="${f(RX + 50 + 20 * ph)}" y="${f(gnd - 90 - 40 * ph)}" ${FONT} font-size="26" font-weight="700" fill="${HOLO.glow}" opacity="${f(1 - ph)}">z</text>`; }
    const ivy = t < 3.6 ? holo(at(90, gnd, 1.05, girl.idle((t / 4) % 1))) : '';
    return ground + sun(640, 70) + holo(rock(RX, gnd, 1.1) + sk) + zz + ivy + recordAt(t, 300, 3.6, 4.8, RX - 30, gnd - 70, 90);
  }
  return {
    name: 'Riesenskink', look: 'island', fact: 'Eine Echse, so lang wie dein Arm.', why: 'Ratten und Katzen kamen mit den Schiffen.',
    icon: (x, y) => at(x + 2, y - 24, 1.25, M.idle(0)),
    bg: () => islandBg(rock(1040, 600, 2.2) + at(1060, 520, 3.2, M.doze(0.3)) + sun(1120, 70)),
    films: [[3.6, film1], [3.2, film2], [9, film3]],
    cap: [
      [['Bei Sonne liegt er auf seinem Felsen.', 0.2]],
      [['Kommst du zu schnell, flitzt er ins Loch.', 0.2]],
      [['Warte, bis er döst.', 0.2], ['\nDann geh hin und nimm seinen Ruf auf.', 3.6]],
    ],
  };
})();

// ---------- Rotralle: flitzt von Grasfleck zu Grasfleck; jagen bis außer Puste ----------
const RAIL = (() => {
  const M = require('./rail.cjs'), K_ = 1.3, run = mover(M, 'run', K_, M.RUN_TRAVEL || M.TRAVEL);
  const G = [170, 460, 700];
  function film1(t) {      // läuft von Fleck zu Fleck, versteckt sich
    let r = '';
    if (t < 0.8) r = at(G[0] + 40, gnd, `-${K_} ${K_}`, M.idle(0));
    else if (t < 1.6) r = run(G[0] + 40, G[1] - 40, t, 0.8, 1.6);
    else if (t < 2.4) r = at(G[1] - 40, gnd, `-${K_} ${K_}`, M.hide(((t - 1.6) / 2) % 1));
    else r = run(G[1] - 40, G[2] - 40, t, 2.4, 3.2);
    return ground + holo(r + grass(G[0], gnd + 2, 1.1) + grass(G[1], gnd + 2, 1.1) + grass(G[2], gnd + 2, 1.1));
  }
  function film2(t) {      // Ivy kommt näher: sie rennt weiter
    const ivy = t < 1.2 ? ivyWalk(40, 280, t / 1.2, t) : at(280, gnd, 1.05, girl.idle(0));
    const r = t < 1.2 ? at(G[1] - 40, gnd, K_, M.idle((t / 4) % 1)) : run(G[1] - 40, fw + 60, t, 1.2, 2.0);
    return ground + holo(r + grass(G[1], gnd + 2, 1.1) + ivy) + blocked(t, 330, 470, gnd - 60, 1.0);
  }
  // Ivy jagt sie: Fleck → Fleck, dann bleibt sie außer Puste im Freien stehen
  const PANT = 4.6, PX = 650;
  function film3(t) {
    let r = '', ivy = '';
    if (t < 1.0) r = at(G[0] + 40, gnd, `-${K_} ${K_}`, M.idle(0));
    else if (t < 1.8) r = run(G[0] + 40, G[1] - 40, t, 1.0, 1.8);
    else if (t < 3.2) r = at(G[1] - 40, gnd, `-${K_} ${K_}`, M.hide(((t - 1.8) / 2) % 1));
    else if (t < 4.2) r = run(G[1] - 40, PX, t, 3.2, 4.2);
    else r = at(PX, gnd, K_, M.pant(((t - 4.2) / 2) % 1));
    if (t < 3.6) ivy = ivyWalk(-60, 360, t / 3.6, t);
    else if (t < PANT) ivy = at(360, gnd, 1.05, girl.idle(0));   // danach kommt sie zum Aufnehmen näher (recordAt)
    let puff = '';
    if (t >= 4.2) for (let i = 0; i < 3; i++) { const ph = ((t - 4.2) * 0.9 + i / 3) % 1; puff += `<circle cx="${f(PX - 40 - 20 * ph)}" cy="${f(gnd - 50 - 20 * ph)}" r="${f(5 + 6 * ph)}" fill="${HOLO.glow}" opacity="${f(0.7 * (1 - ph))}"/>`; }
    return ground + holo(r + grass(G[0], gnd + 2, 1.1) + grass(G[1], gnd + 2, 1.1) + ivy) + puff + recordAt(t, 520, PANT, PANT + 1.2, PX - 50, gnd - 40, 360);
  }
  return {
    name: 'Rotralle', look: 'island', fact: 'Ein flinker Vogel, der nicht fliegen konnte.', why: 'Menschen, Katzen und Ratten jagten sie.',
    icon: (x, y) => at(x + 6, y - 14, 1.3, M.idle(0)),
    bg: () => islandBg(grass(1000, 600, 2) + at(930, 610, 2.4, M.run(0.3))),
    films: [[3.2, film1], [3.0, film2], [10, film3]],
    cap: [
      [['Sie flitzt von Grasfleck zu Grasfleck.', 0.2]],
      [['Kommst du nah, rennt sie weiter.', 0.2]],
      [['Jag sie von Fleck zu Fleck.', 0.2], ['\nIst sie außer Puste, nimm ihren Ruf auf.', 4.4]],
    ],
  };
})();

// ---------- Riesenlemur: oben im Baum; Krach holt ihn herunter, dann leise anschleichen ----------
const LEMUR = (() => {
  const M = require('./lemur.cjs'), K_ = 1.2, TX = 560, TOP = 150;
  const up = (t) => at(TX, gnd - TOP, K_, M.cling((t / 4) % 1));
  const treeL = tree(TX, gnd, 1.15, 120);
  function film1(t) { return ground + holo(treeL + up(t)); }
  function film2(t) {      // da oben kommt Ivy nicht heran
    const ivy = t < 1.2 ? ivyWalk(60, 420, t / 1.2, t) : at(420, gnd, 1.05, girl.idle(0));
    return ground + holo(treeL + up(t) + ivy) + blocked(t, 450, 520, gnd - 140, 1.0);
  }
  const NOISE = [0.2, 2.0], DOWN = [2.0, 3.6], SNEAK = [4.0, 6.2], REC = 6.4, RX = 400;
  function film3(t) {      // Ivy stapft übers Laub (Krach), er klettert herunter; Ivy schleicht leise heran und nimmt auf
    let l, ivy = '';
    if (t < DOWN[0]) l = up(t);
    else if (t < DOWN[1]) l = at(TX, lerp(gnd - TOP, gnd, ramp(t, DOWN[0], DOWN[1])), K_, M.climb(1 - ((t - DOWN[0]) / 0.5) % 1));
    else l = at(TX - 30, gnd, K_, M.wary(((t - DOWN[1]) / 4) % 1));
    if (t < NOISE[1]) ivy = ivyWalk(-40, 160, (t - NOISE[0]) / (NOISE[1] - NOISE[0]), t);
    else if (t < SNEAK[0]) ivy = at(160, gnd, 1.05, girl.idle(0));
    else if (t < SNEAK[1]) { const x = lerp(160, RX, ramp(t, SNEAK[0], SNEAK[1])); ivy = at(x, gnd, 1.05, girl.walk(((t - SNEAK[0]) / 1.3) % 1)); }
    let s = ground + holo(leaves(40, 200) + treeL + l + (t < REC ? ivy : ''));
    if (t > NOISE[0] && t < NOISE[1]) s += crack(lerp(-40, 160, ramp(t, NOISE[0], NOISE[1])), t);
    // leise: kleine Punkte statt Krach
    if (t >= SNEAK[0] && t < SNEAK[1]) s += `<text x="${f(lerp(160, RX, ramp(t, SNEAK[0], SNEAK[1])) + 30)}" y="${gnd - 8}" ${FONT} font-size="22" fill="${HOLO.glow}" opacity="0.8">…</text>`;
    return s + recordAt(t, RX, REC, REC + 0.01, TX - 60, gnd - 60, RX);
  }
  return {
    name: 'Riesenlemur', look: 'island', fact: 'So groß wie ein Gorilla-Kind, kletterte langsam.', why: 'Sein Wald verschwand, Menschen jagten ihn.',
    icon: (x, y) => at(x + 6, y - 2, 0.95, M.idle(0)),
    bg: () => islandBg(tree(1060, 640, 2, 120) + at(1060, 400, 2.4, M.cling(0.3))),
    films: [[3.2, film1], [3.0, film2], [11, film3]],
    cap: [
      [['Er sitzt oben am Stamm.', 0.2]],
      [['Da oben kommst du nicht heran.', 0.2]],
      [['Krach scheucht ihn herunter.', 0.2], [' Dann schleich dich leise an.', SNEAK[0]], ['\nNimm seinen Ruf auf.', REC]],
    ],
  };
})();

// ---------- Zwergflusspferd: Runde Wasser–Weide; sieht nur Bewegung; Hinterhalt ----------
const HIPPO = (() => {
  const M = require('./hippo.cjs'), K_ = 1.0, mv = mover(M, 'walk', K_, M.TRAVEL), runM = mover(M, 'run', K_, M.TRAVEL * 1.6);
  const WX = 650, pond = lagoon(WX, 130);
  function film1(t) {      // steigt aus dem Wasser, läuft zur Weide, grast
    let h;
    if (t < 0.8) h = at(WX, gnd - 4, K_, M.float((t / 2) % 1));
    else if (t < 2.8) h = mv(WX - 120, 260, t, 0.8, 2.8);
    else h = at(260, gnd, K_, M.graze(((t - 2.8) / 2) % 1));
    return ground + pond + holo(grass(150, gnd + 2, 1.1) + h);
  }
  function film2(t) {      // Ivy bewegt sich: es erschrickt und rennt ins Wasser
    const ivy = ivyWalk(40, 220, Math.min(1, t / 1.6), t);
    let h;
    if (t < 0.9) h = at(400, gnd, K_, M.idle((t / 4) % 1));
    else if (t < 1.3) h = at(400, gnd, K_, M.startle(ramp(t, 0.9, 1.3)));
    else if (t < 2.2) h = runM(400, WX, t, 1.3, 2.2);
    else h = at(WX, gnd - 4, K_, M.dive(Math.min(1, (t - 2.2) / 1)));
    return ground + pond + holo(h + ivy) + blocked(t, 260, 300, gnd - 60, 1.0);
  }
  const SNIFF = 4.4, REC = 5.4, IX = 260;
  function film3(t) {      // Ivy steht still auf seinem Weg; es stapft heran, stupst sie an, schnuppert
    const h = t < SNIFF ? mv(WX - 120, IX + 70, t, 0.6, SNIFF) : at(IX + 70, gnd, K_, M.sniff(((t - SNIFF) / 2) % 1));
    let q = '';
    if (t >= SNIFF) q = `<text x="${IX + 40}" y="${gnd - 90}" ${FONT} font-size="34" font-weight="700" fill="${HOLO.glow}">?</text>`;
    return ground + pond + holo(h + (t < REC ? at(IX, gnd, 1.05, girl.idle((t / 4) % 1)) : '')) + q + recordAt(t, IX, REC, REC + 0.01, IX + 20, gnd - 50, IX);
  }
  return {
    name: 'Zwergflusspferd', look: 'island', fact: 'Ein Flusspferd, nur so groß wie ein Schwein.', why: 'Menschen jagten es, Flüsse trockneten aus.',
    icon: (x, y) => at(x + 4, y - 8, 0.9, M.idle(0)),
    bg: () => islandBg(`<ellipse cx="1000" cy="640" rx="260" ry="50" fill="#4A9AA0"/>` + at(960, 630, 2.2, M.graze(0.3))),
    films: [[3.8, film1], [3.2, film2], [10, film3]],
    cap: [
      [['Wasser, Weide, Wasser: immer dieselbe Runde.', 0.2]],
      [['Bewegst du dich, rennt es ins Wasser.', 0.2]],
      [['Stell dich still auf seinen Weg.', 0.2], [' Es schnuppert an dir.', SNIFF], ['\nNimm seinen Ruf auf.', REC]],
    ],
  };
})();

// ---------- Breitschnabelpapagei: Schwarm oben im Baum; fremden Ruf vorspielen → einer kommt herunter ----------
const PARROT = (() => {
  const M = require('./parrot.cjs'), K_ = 1.3, TX = 520;
  const treeP = tree(TX, gnd, 1.15, 160);
  const flock = (t, without = -1) => [[TX - 60, gnd - 186], [TX + 40, gnd - 250], [TX - 10, gnd - 268]].map(([x, y], i) =>
    i === without ? '' : at(x, y, K_, (i ? M.idle : M.chatter)(((t + i * 0.7) / (i ? 4 : 2)) % 1))).join('');
  function film1(t) { return ground + holo(treeP + flock(t)) + notes(t, TX - 70, gnd - 230, -1); }
  function film2(t) {      // zu ihnen hinauf kommt Ivy nicht
    const ivy = t < 1.2 ? ivyWalk(60, 360, t / 1.2, t) : at(360, gnd, 1.05, girl.idle(0));
    return ground + holo(treeP + flock(t) + ivy) + blocked(t, 390, 430, gnd - 150, 1.0);
  }
  const PLAY = [1.4, 3.4], FLY = [3.0, 4.2], LAND = [TX - 120, gnd], REC = 6.6, IX = 260;
  function film3(t) {      // Ivy spielt einen fremden Ruf vor, einer flattert herunter und plappert nach
    let ivy, p = '';
    if (t < PLAY[0]) ivy = ivyWalk(-40, IX, t / PLAY[0], t);
    else if (t < PLAY[1]) ivy = at(IX, gnd, 1.05, girl.reach(((t - PLAY[0]) / 2) % 1));
    else ivy = at(IX, gnd, 1.05, girl.idle(0));
    if (t >= FLY[0] && t < FLY[1]) { const k = ease(ramp(t, FLY[0], FLY[1])); p = at(lerp(TX - 60, LAND[0], k), lerp(gnd - 186, LAND[1], k), K_, M.fly((t * 3) % 1)); }
    else if (t >= FLY[1]) p = at(LAND[0], LAND[1], K_, M.idleGround(((t - FLY[1]) / 2) % 1));
    let s = ground + holo(treeP + flock(t, t >= FLY[0] ? 0 : -1) + p + (t < REC ? ivy : ''));
    if (t >= PLAY[0] && t < PLAY[1]) s += notes(t, IX + 20, gnd - 90, 1);
    if (t >= FLY[1] + 0.4 && t < REC) s += notes(t, LAND[0] - 10, gnd - 70, -1);
    return s + recordAt(t, IX, REC, REC + 0.01, LAND[0] - 20, gnd - 40, IX);
  }
  return {
    name: 'Breitschnabelpapagei', look: 'island', fact: 'Ein Papagei mit riesigem rotem Schnabel.', why: 'Sein Wald verschwand, Menschen jagten ihn.',
    icon: (x, y) => at(x + 2, y - 4, 1.25, M.idle(0)),
    bg: () => islandBg(tree(1060, 660, 2.1, 160) + at(990, 300, 2.4, M.idle(0.3)) + at(1120, 200, 2.4, M.chatter(0.5))),
    films: [[3.2, film1], [3.0, film2], [11, film3]],
    cap: [
      [['Ein Schwarm sitzt oben im Baum.', 0.2]],
      [['Zu ihnen hinauf kommst du nicht.', 0.2]],
      [['Spiel ihnen einen fremden Ruf vor.', 0.2], [' Einer kommt und plappert nach.', FLY[1]], ['\nNimm seinen Ruf auf.', REC]],
    ],
  };
})();

// ---------- Kleiner Flughund: zu zweit in der Palme; eine Frucht → Futterneid; jedem eine eigene Frucht ----------
const BATS = (() => {
  const M = require('./flyingfox.cjs'), K_ = 1.6, PX = 560, HANG = gnd - 186;
  const palmB = palm(PX, gnd, 1.5, 1);
  const hang = (t, i) => at(PX + 30 + (i ? 34 : -6), HANG + (i ? 8 : 0), K_, M.sleep(((t + i) / 3) % 1));
  // fliegt von der Palme zu (x) herunter und frisst dort
  function flyEat(t, i, t0, x) {
    const sx = PX + 30 + (i ? 34 : -6), dur = 1.0;
    if (t < t0) return hang(t, i);
    if (t < t0 + dur) { const k = ease((t - t0) / dur); return at(lerp(sx, x, k), lerp(HANG, gnd, k) - 40 * Math.sin(Math.PI * k), K_, M.fly(((t - t0) * 3) % 1)); }
    return at(x, gnd, K_, M.eat(((t - t0 - dur) / 1.5) % 1));
  }
  function film1(t) { return ground + holo(palmB + hang(t, 0) + hang(t, 1)); }
  function film2(t) {      // eine Frucht für zwei: sie streiten
    let s = ground + holo(palmB + (t < 0.6 ? hang(t, 0) + hang(t, 1) : '') + (t < 2.4 ? fruit(300, gnd) : ''));
    if (t >= 0.6 && t < 1.4) { const k = ease((t - 0.6) / 0.8); s += holo([0, 1].map((i) => at(lerp(PX + 30 + (i ? 34 : -6), 300 + (i ? 40 : -40), k), lerp(HANG, gnd, k) - 30 * Math.sin(Math.PI * k), i ? K_ : `-${K_} ${K_}`, M.fly(((t + i * 0.3) * 3) % 1))).join('')); }
    else if (t >= 1.4) s += holo(at(260, gnd, `-${K_} ${K_}`, M.quarrel((t * 2) % 1)) + at(340, gnd, K_, M.quarrel((t * 2 + 0.5) % 1)));
    return s + blocked(t, 380, 300, gnd - 80, 0.6);
  }
  const T1 = 1.2, T2 = 3.0, REC = 6.0, IX = 120;
  function film3(t) {      // Ivy wirft eine Frucht hin, einer kommt; fliegt der zweite los, wirft sie ihm eine eigene
    let ivy;
    if (t < 0.8) ivy = ivyWalk(-40, IX, t / 0.8, t);
    else if (t < 1.8) ivy = at(IX, gnd, 1.05, girl.reach(ramp(t, 0.8, 1.8)));
    else if (t >= 2.6 && t < 3.6) ivy = at(IX, gnd, 1.05, girl.reach(ramp(t, 2.6, 3.6)));
    else ivy = at(IX, gnd, 1.05, t < REC ? girl.idle(0) : girl.record(((t - REC) / 4) % 1));
    const f1 = t >= T1 && t < T1 + 4.5 ? fruit(300, gnd) : '', f2 = t >= T2 && t < T2 + 4.5 ? fruit(430, gnd) : '';
    let s = ground + holo(palmB + f1 + f2 + flyEat(t, 0, T1 + 0.2, 330) + flyEat(t, 1, T2 - 0.2, 460) + ivy);
    if (t >= REC + 0.2) s += waves(t - REC, 300, gnd - 40);
    if (t >= REC) s += keyE(t - REC, IX - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Kleiner Flughund', look: 'island', fact: 'Eine Fledermaus, die Früchte fraß.', why: 'Stürme und Menschen nahmen ihm den Wald.',
    icon: (x, y) => at(x + 4, y - 16, 1.9, M.rest(0)),
    bg: () => islandBg(palm(1040, 640, 2.4, 1) + at(1090, 330, 2.6, M.sleep(0.3)) + at(1150, 340, 2.6, M.sleep(0.7))),
    films: [[3.0, film1], [3.2, film2], [10, film3]],
    cap: [
      [['Zwei schlafen kopfüber in der Palme.', 0.2]],
      [['Eine Frucht für zwei: Sie streiten.', 0.2]],
      [['Wirf eine Frucht hin.', 0.2], ['\nFliegt der zweite los, wirf ihm eine eigene.', T2 - 0.4], ['\nNimm ihren Ruf auf.', REC]],
    ],
  };
})();

// =====================================================================================================================
// Eiszeit (Etappe ③): Ivy im Wintermantel (look 'winter'), Kulisse Schneesteppe
// =====================================================================================================================
// großer Schneehaufen, Mitte unten
const drift = (x, k = 1) => at(x, gnd + 2, k, `<path d="M-90 0 Q-74 -52 -10 -60 Q52 -64 92 0 Z" fill="#EEF6F8"/><path d="M-10 -60 Q52 -64 92 0 L44 0 Q42 -42 -10 -60 Z" fill="#CFE2EA"/>`);
const pine = (x, y, k = 1) => at(x, y, k, poly([[-6, 0], [6, 0], [6, -34], [-6, -34]], '#6B5040') +
  [0, 1, 2].map((i) => poly([[-50 + i * 11, -26 - i * 46], [0, -96 - i * 46], [50 - i * 11, -26 - i * 46]], i % 2 ? '#3E6E5A' : '#4A7E66') +
    poly([[-12 + i * 2, -78 - i * 46], [0, -96 - i * 46], [12 - i * 2, -78 - i * 46]], '#EEF6F8')).join(''));
// Grasbüschel (Spur, Heu), Mitte unten
const tuft = (x, k = 0.45) => grass(x, gnd + 2, k);
// Fleischbrocken (Teratorn)
const meat = (x) => at(x, gnd, 1.6, `<ellipse cx="0" cy="-7" rx="14" ry="8" fill="#B5574A"/><ellipse cx="-4" cy="-9" rx="6" ry="3" fill="#D98A7A"/><rect x="9" y="-10" width="10" height="4" rx="2" fill="#F1E6D0"/>`);
// Fisch (fliegt, in der Sprechblase)
const fishSvg = (x, y, k = 1, rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${k})"><ellipse cx="0" cy="0" rx="14" ry="6" fill="#8FB8C8"/><path d="M12 0 L22 -7 L22 7 Z" fill="#6E98AA"/><circle cx="-8" cy="-1.5" r="1.6" fill="${C.ink}"/></g>`;
const fishBubble = (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="0" cy="0" rx="30" ry="22" fill="${HOLO.glow}" opacity="0.9"/><path d="M-8 18 L-14 32 L4 20 Z" fill="${HOLO.glow}" opacity="0.9"/>${fishSvg(0, 0, 1.1)}</g>`;
// Ruf-Wellen, wenn Ivy rechts vom Tier steht (gespiegelt)
const wavesR = (t, x0, y) => `<g transform="translate(${f(2 * x0)} 0) scale(-1 1)">${waves(t, x0, y)}</g>`;
// Ivy kommt von rechts und nimmt mit Blick nach links auf
function recordR(t, x, tin, tat, wx, wy, from = fw + 50) {
  let s = '';
  if (t >= tin && t < tat) s = holo(ivyWalk(from, x, (t - tin) / (tat - tin), t - tin));
  else if (t >= tat) s = holo(at(x, gnd, '-1.05 1.05', girl.record(((t - tat) / 4) % 1)));
  if (t >= tat + 0.2) s += wavesR(t - tat, wx, wy);
  if (t >= tat) s += keyE(t - tat, x - 22, gnd - 175);
  return s;
}
const zz = (t, x, y) => { let s = ''; for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i / 2) % 1;
  s += `<text x="${f(x + 20 * ph)}" y="${f(y - 40 * ph)}" ${FONT} font-size="26" font-weight="700" fill="${HOLO.glow}" opacity="${f(1 - ph)}">z</text>`; } return s; };
function iceBg(extra = '') {
  let s = `<rect width="${SW}" height="${SH}" fill="#DCEAF0"/>`;
  s += poly([[0, 240], [150, 130], [300, 220], [470, 100], [650, 210], [830, 120], [1010, 220], [1160, 140], [SW, 200], [SW, 270], [0, 270]], '#B9CCD8');
  s += poly([[410, 140], [470, 100], [530, 140], [500, 132], [470, 146], [440, 134]], '#F2F7F9') + poly([[790, 150], [830, 120], [870, 150], [830, 160]], '#F2F7F9');
  s += `<rect y="260" width="${SW}" height="${SH - 260}" fill="#EEF4F6"/>` + poly([[0, 380], [SW, 340], [SW, SH], [0, SH]], '#E2ECF0');
  s += pine(110, 560, 1.6) + pine(1190, 470, 1.3) + pine(260, 420, 0.9);
  s += extra + `<rect width="${SW}" height="${SH}" fill="${C.ink}" opacity="0.58"/>`;
  return s;
}

// ---------- Mammut: Herde rückt zusammen; Grasspur lockt eins weg ----------
const MAMMOTH = (() => {
  const M = require('./mammoth.cjs'), K_ = 0.8, mv = mover(M, 'walk', K_, M.TRAVEL);
  const A1 = 600, A2 = 740, CALF = 680;
  const herd = (t, defend, first = true) => (first ? '' : '') +
    at(A2, gnd, K_, defend ? M.defend(((t + 0.4) / 1.2) % 1) : M.graze(((t + 1) / 3) % 1)) +
    at(CALF, gnd, K_, defend ? M.calfIdle(0) : M.calfIdle((t / 4) % 1));
  function film1(t) { return ground + holo(herd(t, false) + at(A1, gnd, K_, t < 2 ? M.graze((t / 3) % 1) : M.idle(((t - 2) / 4) % 1)) + pine(120, gnd, 0.9)); }
  function film2(t) {      // Ivy kommt zu nah: Stoßzähne nach außen, das Junge in der Mitte
    const ivy = t < 1.3 ? ivyWalk(40, 330, t / 1.3, t) : at(330, gnd, 1.05, girl.idle(0));
    const d = t >= 1.3;
    return ground + holo(ivy + herd(t, d) + at(A1, gnd, K_, d ? M.defend((t / 1.2) % 1) : M.graze((t / 3) % 1))) + blocked(t, 370, 450, gnd - 60, 1.1);
  }
  const TRAIL = [260, 360, 460], GO = [[4.0, 4.8], [5.8, 6.6], [7.6, 8.4]], REC = [8.8, 10.0], IX = 80;
  function film3(t) {      // Ivy legt Gras vom Rand der Herde weg; eins folgt der Spur und frisst weit weg von den anderen
    let ivy = '', food = '', m;
    if (t < 2.2) ivy = ivyWalk(-40, 480, t / 2.2, t);
    else if (t < 3.4) ivy = ivyWalk(480, -50, (t - 2.2) / 1.2, t - 2.2);
    const ivx = lerp(-40, 480, ease(clamp(t / 2.2)));
    // Wann ist welches Büschel aufgefressen? (rechts zuerst)
    TRAIL.forEach((x, i) => { const gone = [99, GO[2][0], GO[1][0]][i]; if ((t < 2.2 ? ivx >= x : true) && t < gone) food += tuft(x); });
    const xs = [A1, TRAIL[2] + 60, TRAIL[1] + 60, TRAIL[0] + 60];
    m = at(A1, gnd, K_, M.graze((t / 3) % 1));
    for (let i = 0; i < 3; i++) {
      if (t >= GO[i][0] && t < GO[i][1]) m = mv(xs[i], xs[i + 1], t, GO[i][0], GO[i][1]);
      else if (t >= GO[i][1]) m = at(xs[i + 1], gnd, K_, M.graze(((t - GO[i][1]) / 3) % 1));
    }
    return ground + holo(food + herd(t, false) + m + ivy) + recordAt(t, IX, REC[0], REC[1], TRAIL[0] - 30, gnd - 60);
  }
  return {
    name: 'Wollhaarmammut', look: 'winter', fact: 'Ein Elefant mit Fell und riesigen Stoßzähnen.', why: 'Das Klima wurde wärmer, Menschen jagten es.',
    icon: (x, y) => at(x + 24, y - 6, 0.5, M.idle(0)),
    bg: () => iceBg(at(1000, 640, 1.7, M.graze(0.3)) + at(1170, 600, 1.4, M.calfIdle(0.2))),
    films: [[3.6, film1], [3.4, film2], [12.5, film3]],
    cap: [
      [['Mammuts leben in einer Herde.', 0.2]],
      [['Kommst du zu nah, rücken sie zusammen.', 0.2]],
      [['Leg eine Grasspur weg von der Herde.', 0.2], [' Eins folgt ihr.', GO[0][0]], ['\nFrisst es weit weg, nimm seinen Ruf auf.', REC[1]]],
    ],
  };
})();

// ---------- Wollnashorn: stürmt auf Ivy zu; steckt im Schneehaufen hinter ihr fest ----------
const RHINO = (() => {
  const M = require('./rhino.cjs'), K_ = 0.85;
  const RX = 600, run = (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b)); return at(x, gnd, K_, M.charge(gait(x - x0, M.TRAVEL_RUN, K_))); };
  function film1(t) {      // grast, schnaubt
    const r = t < 2.2 ? at(RX - 80, gnd, K_, M.graze((t / 3) % 1)) : at(RX - 80, gnd, K_, M.snort(((t - 2.2) / 1.2) % 1));
    return ground + holo(r + drift(170, 0.9) + pine(70, gnd, 0.8));
  }
  function film2(t) {      // Ivy kommt näher: es scharrt und stürmt auf sie zu
    const ivy = t < 1.0 ? ivyWalk(40, 220, t / 1.0, t) : at(220, gnd, 1.05, girl.idle(0));
    let r;
    if (t < 1.0) r = at(RX, gnd, K_, M.idle((t / 4) % 1));
    else if (t < 1.8) r = at(RX, gnd, K_, M.scrape(((t - 1.0) / 0.8) % 1));
    else if (t < 2.5) r = run(RX, 470, t, 1.8, 2.5);
    else r = at(470, gnd, K_, M.brake(Math.min(1, (t - 2.5) / 0.6)));
    return ground + holo(ivy + r) + blocked(t, 260, 320, gnd - 60, 1.0);
  }
  const DX = 130, IX = 250, SCRAPE = [1.6, 2.6], HIT = 3.4, STUCK_X = DX + 70, REC = [4.0, 5.2], RIX = 470;
  function film3(t) {      // Ivy steht vor dem Schneehaufen; es stürmt an ihr vorbei hinein und steckt fest
    let ivy, r;
    if (t < 1.4) ivy = ivyWalk(-40, IX, t / 1.4, t);
    else if (t < REC[0]) ivy = at(IX, gnd, 1.05, girl.idle(0));
    else ivy = '';
    if (t < SCRAPE[0]) r = at(RX + 60, gnd, K_, M.idle((t / 4) % 1));
    else if (t < SCRAPE[1]) r = at(RX + 60, gnd, K_, M.scrape(((t - SCRAPE[0]) / 0.8) % 1));
    else if (t < HIT) r = run(RX + 60, STUCK_X, t, SCRAPE[1], HIT);
    else r = at(STUCK_X, gnd, K_, M.stuck(((t - HIT) / 1.5) % 1));
    // Ivy hinten (etwas höher), das Nashorn rennt vorn an ihr vorbei
    return ground + holo((t < HIT ? drift(DX, 0.9) : '') + ivy + r) + recordR(t, RIX, REC[0], REC[1], STUCK_X + 80, gnd - 60, IX);
  }
  return {
    name: 'Wollnashorn', look: 'winter', fact: 'Ein Nashorn mit dickem Fell und langem Horn.', why: 'Es wurde wärmer, die Steppe verschwand.',
    icon: (x, y) => at(x + 18, y - 18, 0.58, M.idle(0)),
    bg: () => iceBg(at(1000, 640, 1.8, M.graze(0.3)) + `<g transform="translate(1180 640) scale(2)"><path d="M-90 0 Q-74 -52 -10 -60 Q52 -64 92 0 Z" fill="#EEF6F8"/></g>`),
    films: [[3.4, film1], [3.4, film2], [10, film3]],
    cap: [
      [['Futter ist ihm egal.', 0.2]],
      [['Kommst du näher, stürmt es auf dich zu.', 0.2]],
      [['Stell dich vor einen großen Schneehaufen.', 0.2], [' Es steckt fest.', HIT], ['\nNimm seinen Ruf auf.', REC[1]]],
    ],
  };
})();

// ---------- Riesenhirsch: nur bewegen, während er röhrt ----------
const DEER = (() => {
  const M = require('./deer.cjs'), K_ = 0.85, DX = 580;
  const trot = (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b)); return at(x, gnd, x1 > x0 ? `-${K_} ${K_}` : K_, M.trot(gait(x - x0, M.TRAVEL_RUN, K_))); };
  const loud = (t, x) => notes(t, x - 70, gnd - 150, -1);
  function film1(t) {      // grast, dann röhrt er
    const b = t >= 1.6;
    const d = b ? at(DX, gnd, K_, M.bellow(((t - 1.6) / 2.4) % 1)) : at(DX, gnd, K_, M.graze((t / 3) % 1));
    return ground + holo(d + pine(150, gnd, 0.9)) + (b ? loud(t, DX) : '');
  }
  function film2(t) {      // Ivy läuft, während er still ist: er sieht sie und trabt davon
    const ivy = t < 1.2 ? ivyWalk(40, 260, t / 1.2, t) : at(260, gnd, 1.05, girl.idle(0));
    let d;
    if (t < 0.8) d = at(DX - 60, gnd, K_, M.graze((t / 3) % 1));
    else if (t < 1.8) d = at(DX - 60, gnd, K_, M.alert(((t - 0.8) / 1) % 1));
    else d = trot(DX - 60, fw + 140, t, 1.8, 3.0);
    return ground + holo(ivy + d) + blocked(t, 300, 380, gnd - 60, 0.9);
  }
  const B1 = [0.3, 3.0], B2 = 5.0, REC = [6.6, 6.61], IX = 360;
  function film3(t) {      // röhrt: Ivy geht; still: Ivy bleibt stehen; röhrt wieder: hin und aufnehmen
    const bell = (t >= B1[0] && t < B1[1]) || t >= B2;
    const d = bell ? at(DX, gnd, K_, M.bellow((((t >= B2 ? t - B2 : t - B1[0])) / 2.4) % 1)) : at(DX, gnd, K_, t < B1[0] ? M.graze(0) : M.idle(((t - B1[1]) / 4) % 1));
    let ivy;
    if (t < B1[0]) ivy = at(40, gnd, 1.05, girl.idle(0));
    else if (t < B1[1]) ivy = ivyWalk(40, 200, (t - B1[0]) / (B1[1] - B1[0]), t);
    else if (t < B2) ivy = at(200, gnd, 1.05, girl.idle(0));
    else if (t < REC[0]) ivy = ivyWalk(200, IX, (t - B2) / (REC[0] - B2), t - B2);
    return ground + holo(d + (t < REC[0] ? ivy : '')) + (bell ? loud(t, DX) : '') + recordAt(t, IX, REC[0], REC[1], DX - 120, gnd - 80, IX);
  }
  return {
    name: 'Riesenhirsch', look: 'winter', fact: 'Sein Geweih war so breit wie ein Auto.', why: 'Es wurde wärmer, sein Futter wurde knapp.',
    icon: (x, y) => at(x + 6, y - 4, 0.56, M.idle(0)),
    bg: () => iceBg(at(1020, 640, 1.8, M.bellow(0.4))),
    films: [[4.0, film1], [3.2, film2], [10, film3]],
    cap: [
      [['Ab und zu röhrt er laut.', 0.2]],
      [['Bewegst du dich, wenn er still ist, läuft er weg.', 0.2]],
      [['Geh nur, während er röhrt.', 0.2], ['\nIst er still, bleib stehen.', B1[1]], [' Nimm seinen Ruf auf.', REC[1]]],
    ],
  };
})();

// ---------- Säbelzahnkatze: döst auf dem Felsen; lauert sie, von hinten anschleichen ----------
const SMILODON = (() => {
  const M = require('./smilodon.cjs'), K_ = 1.0, RX = 560;
  const onRock = (svg) => at(RX + 10, gnd - 42, K_, svg);
  function film1(t) { return ground + holo(rock(RX, gnd, 1.1) + onRock(M.doze((t / 3) % 1))) + zz(t, RX + 40, gnd - 110); }
  function film2(t) {      // Ivy kommt nah: sie faucht
    const ivy = t < 1.2 ? ivyWalk(60, 320, t / 1.2, t) : at(320, gnd, 1.05, girl.idle(0));
    const c = t < 1.2 ? onRock(M.doze((t / 3) % 1)) : onRock(M.hiss(Math.min(1, (t - 1.2) / 0.8)));
    return ground + holo(rock(RX, gnd, 1.1) + c + ivy) + (t < 1.2 ? zz(t, RX + 40, gnd - 110) : '') + blocked(t, 350, 420, gnd - 120, 1.1);
  }
  const WAKE = 1.4, DOWN = [1.8, 3.6], LX = 260, IN = [4.0, 7.0], IX = 450;
  function film3(t) {      // sie wacht auf, schleicht vom Felsen und lauert nach vorn; Ivy schleicht von hinten heran
    let c;
    if (t < WAKE) c = onRock(M.doze((t / 3) % 1));
    else if (t < DOWN[0]) c = onRock(M.idle(((t - WAKE) / 4) % 1));
    else if (t < DOWN[1]) { const k = ramp(t, DOWN[0], DOWN[1]), x = lerp(RX + 10, LX, k); c = at(x, lerp(gnd - 42, gnd, Math.min(1, k * 3)), K_, M.stalk(gait(x, M.TRAVEL_STALK, K_))); }
    else c = at(LX, gnd, K_, M.lurk(((t - DOWN[1]) / 3) % 1));
    let ivy = '', dots = '';
    if (t >= IN[0] && t < IN[1]) { const x = lerp(fw + 50, IX, ramp(t, IN[0], IN[1])); ivy = at(x, gnd, '-1.05 1.05', girl.walk(((t - IN[0]) / 1.3) % 1));
      dots = `<text x="${f(x - 50)}" y="${gnd - 8}" ${FONT} font-size="22" fill="${HOLO.glow}" opacity="0.8">…</text>`; }
    return ground + holo(rock(RX, gnd, 1.1) + c + ivy) + (t < WAKE ? zz(t, RX + 40, gnd - 110) : '') + dots + recordR(t, IX, IN[1], IN[1] + 0.01, LX + 110, gnd - 50, IX);
  }
  return {
    name: 'Säbelzahnkatze', look: 'winter', fact: 'Ihre Eckzähne waren so lang wie ein Messer.', why: 'Ihre großen Beutetiere verschwanden.',
    icon: (x, y) => at(x + 4, y - 14, 0.72, M.idle(0)),
    bg: () => iceBg(rock(1040, 620, 2.2) + at(1060, 540, 1.9, M.doze(0.3))),
    films: [[3.4, film1], [3.2, film2], [11, film3]],
    cap: [
      [['Sie döst auf ihrem Felsen.', 0.2]],
      [['Kommst du nah, faucht sie.', 0.2]],
      [['Warte, bis sie jagt und lauert.', 0.2], ['\nDann schleich dich von hinten an.', DOWN[1]], [' Nimm ihren Ruf auf.', IN[1]]],
    ],
  };
})();

// ---------- Riesenalk: an Land scheu; angeln, er bettelt; Fisch zuwerfen ----------
const AUK = (() => {
  const M = require('./auk.cjs'), K_ = 1.7, WX = 400;
  const sea = `<rect x="${WX}" y="${gnd - 2}" width="${fw - WX}" height="30" fill="#10404A" opacity="0.9"/><rect x="${WX}" y="${gnd - 4}" width="${fw - WX}" height="3" fill="${HOLO.line}" opacity="0.6"/>`;
  const shore = `<rect y="${gnd}" width="${WX}" height="2" fill="${HOLO.line}" opacity="0.5"/>`;
  const hop = (x0, x1, t, a, b) => { const k = ramp(t, a, b); return at(lerp(x0, x1, k), gnd - 50 * Math.sin(Math.PI * k), `-${K_} ${K_}`, M.hop(k)); };
  const swimR = (x0, x1, t, a, b) => at(lerp(x0, x1, ramp(t, a, b)), gnd, `${x1 > x0 ? '-' : ''}${K_} ${K_}`, M.swim((t / 1.2) % 1));
  function film1(t) {      // steht am Ufer, hüpft ins Wasser und schwimmt
    let a;
    if (t < 1.2) a = at(300, gnd, K_, M.idle((t / 4) % 1));
    else if (t < 1.8) a = mover(M, 'walk', K_, M.TRAVEL)(300, 360, t, 1.2, 1.8);
    else if (t < 2.4) a = hop(360, 480, t, 1.8, 2.4);
    else a = swimR(480, 600, t, 2.4, 3.8);
    return shore + sea + holo(a + pine(80, gnd, 0.8));
  }
  function film2(t) {      // Ivy kommt: er hüpft schnell ins Wasser
    const ivy = t < 1.2 ? ivyWalk(20, 180, t / 1.2, t) : at(180, gnd, 1.05, girl.idle(0));
    let a;
    if (t < 1.2) a = at(340, gnd, K_, M.idle((t / 4) % 1));
    else if (t < 1.7) a = hop(340, 500, t, 1.2, 1.7);
    else a = swimR(500, 620, t, 1.7, 3.2);
    return shore + sea + holo(a + ivy) + blocked(t, 220, 280, gnd - 60, 1.0);
  }
  const IX = 250, CAST = [1.0, 2.0], BEG = 3.4, BITE = [4.0, 4.6], REEL = [4.6, 5.4], THROW = [5.6, 6.4], OUT = [6.6, 7.3], GULP = [7.3, 8.3], REC = 8.6, LAND = 350;
  function film3(t) {
    let ivy;
    if (t < CAST[0]) ivy = ivyWalk(-40, IX, t / CAST[0], t);
    else if (t < CAST[1]) ivy = at(IX, gnd, 1.05, girl.fishCast(ramp(t, CAST[0], CAST[1])));
    else if (t < BITE[0]) ivy = at(IX, gnd, 1.05, girl.fishWait(((t - CAST[1]) / 2) % 1));
    else if (t < BITE[1]) ivy = at(IX, gnd, 1.05, girl.fishBite(((t - BITE[0]) / 0.6) % 1));
    else if (t < REEL[1]) ivy = at(IX, gnd, 1.05, girl.fishReel(((t - REEL[0]) / 0.8) % 1));
    else if (t < THROW[1]) ivy = at(IX, gnd, 1.05, girl.reach(ramp(t, THROW[0], THROW[1])));
    else if (t < REC) ivy = at(IX, gnd, 1.05, girl.idle(0));
    else ivy = at(IX, gnd, 1.05, girl.record(((t - REC) / 4) % 1));
    let a, extra = '';
    if (t < BEG) a = swimR(fw + 40, 560, t, 1.6, BEG);
    else if (t < OUT[0]) a = at(560, gnd, K_, M.beg(((t - BEG) / 1.2) % 1));
    else if (t < OUT[1]) { const k = ramp(t, OUT[0], OUT[1]); a = at(lerp(560, LAND + 50, k), gnd - 50 * Math.sin(Math.PI * k), K_, M.hop(k)); }
    else if (t < GULP[1]) a = at(LAND + 50, gnd, K_, M.gulp(ramp(t, GULP[0], GULP[1])));
    else a = at(LAND + 50, gnd, K_, M.joy(((t - GULP[1]) / 1.2) % 1));
    if (t >= BEG && t < THROW[0]) extra += fishBubble(560, gnd - 120);
    if (t >= THROW[0] + 0.3 && t < OUT[1]) { const k = ramp(t, THROW[0] + 0.3, THROW[1] + 0.1); extra += holo(fishSvg(lerp(IX + 40, LAND + 30, k), gnd - 80 + 70 * k - 60 * Math.sin(Math.PI * k), 1.3, 200 * k)); }
    let s = shore + sea + holo(a + ivy) + extra;
    if (t >= REC + 0.2) s += waves(t - REC, LAND + 10, gnd - 50);
    if (t >= REC) s += keyE(t - REC, IX - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Riesenalk', look: 'winter', fact: 'Ein Meeresvogel, der nicht fliegen konnte.', why: 'Menschen jagten ihn und nahmen seine Eier.',
    icon: (x, y) => at(x + 4, y - 2, 1.7, M.idle(0)),
    bg: () => iceBg(`<rect x="860" y="560" width="420" height="160" fill="#4A8A9A"/>` + at(820, 600, 3, M.idle(0.3)) + at(1000, 610, 3, M.swim(0.5))),
    films: [[3.8, film1], [3.2, film2], [11, film3]],
    cap: [
      [['An Land ist er scheu.', 0.2]],
      [['Kommst du nah, hüpft er ins Wasser.', 0.2]],
      [['Angle in seiner Nähe.', 0.2], [' Er bettelt um Fisch.', BEG], ['\nWirf ihm einen zu.', THROW[0]], [' Nimm seinen Ruf auf.', REC]],
    ],
  };
})();

// ---------- Labradorente: taucht unter dem Eis zum nächsten Loch; Schollen auf die Löcher, am letzten warten ----------
const DUCK = (() => {
  const M = require('./duck.cjs'), K_ = 1.9;
  const ice = `<rect y="${gnd}" width="${fw}" height="26" fill="#10404A" opacity="0.75"/><rect y="${gnd - 2}" width="${fw}" height="6" fill="#DDEEF4" opacity="0.9"/>`;
  const hole = (x) => `<ellipse cx="${f(x)}" cy="${gnd + 1}" rx="44" ry="7" fill="#0A2E36"/>`;
  const floe = (x) => at(x, gnd + 2, 1, poly([[-52, 0], [-46, -14], [44, -14], [52, 0]], '#EEF6F8') + poly([[-46, -14], [44, -14], [40, -10], [-42, -10]], '#FFFFFF'));
  const under = (x0, x1, t, a, b) => at(lerp(x0, x1, ramp(t, a, b)), gnd + 18, `${x1 > x0 ? '-' : ''}${K_ * 0.6} ${K_ * 0.6}`, M.under((t / 0.8) % 1));
  const H = [200, 420, 640];
  function film1(t) {      // taucht ab und kommt am nächsten Loch wieder hoch
    let d;
    if (t < 1.0) d = at(H[0], gnd, K_, M.swim((t / 1.5) % 1));
    else if (t < 1.6) d = at(H[0], gnd, K_, M.dive(ramp(t, 1.0, 1.6)));
    else if (t < 3.0) d = under(H[0], H[2], t, 1.6, 3.0);
    else d = at(H[2], gnd, K_, M.surface(Math.min(1, (t - 3.0) / 1.0)));
    return ice + H.map(hole).join('') + holo(d);
  }
  function film2(t) {      // Ivy geht hin: sie taucht weg und woanders auf
    const ivy = t < 1.2 ? ivyWalk(40, 300, t / 1.2, t) : at(300, gnd, 1.05, girl.idle(0));
    let d;
    if (t < 1.2) d = at(H[1], gnd, K_, M.swim((t / 1.5) % 1));
    else if (t < 1.8) d = at(H[1], gnd, K_, M.dive(ramp(t, 1.2, 1.8)));
    else if (t < 2.6) d = under(H[1], H[2], t, 1.8, 2.6);
    else d = at(H[2], gnd, K_, M.surface(Math.min(1, (t - 2.6) / 0.8)));
    return ice + H.map(hole).join('') + holo(ivy + d) + blocked(t, 340, 420, gnd - 60, 1.0);
  }
  const G = [240, 580], F0 = 420, PUSH = [1.6, 2.6], BACK = [2.8, 4.4], UP = 5.2, REC = 6.2, IX = 140;
  function film3(t) {      // Scholle aufs rechte Loch schieben, am letzten offenen warten: sie taucht neben Ivy auf
    let ivy;
    if (t < PUSH[0]) ivy = ivyWalk(-40, F0 - 90, t / PUSH[0], t);
    else if (t < PUSH[1]) ivy = at(lerp(F0 - 90, G[1] - 90, ramp(t, PUSH[0], PUSH[1])), gnd, 1.05, girl.walk(((t - PUSH[0]) / 0.75) % 1));
    else if (t < BACK[0]) ivy = at(G[1] - 90, gnd, 1.05, girl.idle(0));
    else if (t < BACK[1]) ivy = ivyWalk(G[1] - 90, IX, (t - BACK[0]) / (BACK[1] - BACK[0]), t - BACK[0]);
    else if (t < REC) ivy = at(IX, gnd, '-1.05 1.05', girl.idle(0));
    else ivy = at(IX, gnd, 1.05, girl.record(((t - REC) / 4) % 1));
    const fx = lerp(F0, G[1], ramp(t, PUSH[0], PUSH[1]));
    let d = '';
    if (t < 0.8) d = at(G[1], gnd, K_, M.swim((t / 1.5) % 1));
    else if (t < 1.4) d = at(G[1], gnd, K_, M.dive(ramp(t, 0.8, 1.4)));
    else if (t < UP) d = under(G[1], G[0], t, 2.0, UP);
    else d = at(G[0], gnd, K_, t < UP + 1 ? M.surface(t - UP) : M.swim(((t - UP - 1) / 1.5) % 1));
    let s = ice + G.map(hole).join('') + holo(d + floe(fx) + ivy);
    if (t >= REC + 0.2) s += waves(t - REC, G[0] - 10, gnd - 40);
    if (t >= REC) s += keyE(t - REC, IX - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Labradorente', look: 'winter', fact: 'Eine schwarz-weiße Meeresente.', why: 'Ihr Futter am Meer wurde knapp.',
    icon: (x, y) => at(x + 14, y - 20, 2.0, M.idle(0)),
    bg: () => iceBg(`<ellipse cx="1040" cy="620" rx="250" ry="40" fill="#C8DFE8"/><ellipse cx="1000" cy="622" rx="70" ry="12" fill="#2E5A66"/>` + at(1000, 622, 3.2, M.swim(0.3))),
    films: [[4.0, film1], [3.4, film2], [10, film3]],
    cap: [
      [['Sie taucht unter dem Eis zum nächsten Loch.', 0.2]],
      [['Kommst du hin, taucht sie woanders auf.', 0.2]],
      [['Schieb Eisschollen auf die Löcher.', 0.2], ['\nIst nur eins offen, warte dort.', BACK[0]], [' Nimm ihren Ruf auf.', REC]],
    ],
  };
})();

// ---------- Riesenpfeifhase: trägt Gras in den Bau; Gras daneben legen und zurück ----------
const PIKA = (() => {
  const M = require('./pika.cjs'), K_ = 1.8, BX = 520, RX = BX + 44;
  const den = rock(RX, gnd, 1.1);
  const HX = BX + 170, hayH = (k) => 18 + 22 * k;
  const hay = (k) => `<path d="M${f(HX - 30 - 30 * k)} ${gnd + 1} Q${f(HX)} ${f(gnd - 2 * hayH(k))} ${f(HX + 30 + 30 * k)} ${gnd + 1} Z" fill="#C9B46A"/>` + at(HX, gnd + 2 - hayH(k) * 0.8, 0.3 + 0.2 * k, grass(0, 0, 1));
  const hopR = (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b)); return at(x, gnd, x1 > x0 ? `-${K_} ${K_}` : K_, M.carry(gait(x - x0, M.TRAVEL, K_))); };
  function film1(t) {      // trägt Gras in seinen Bau
    let p;
    if (t < 1.6) p = hopR(260, BX, t, 0, 1.6);
    else if (t < 2.6) p = at(BX, gnd, K_, M.enter(ramp(t, 1.6, 2.6)));
    else if (t < 3.0) p = '';
    else p = at(BX, gnd, K_, M.emerge(ramp(t, 3.0, 4.0)));
    return ground + holo(den + p + tuft(160, 0.6));
  }
  function film2(t) {      // Ivy zu nah: er pfeift und verschwindet
    const ivy = t < 1.2 ? ivyWalk(60, 370, t / 1.2, t) : at(370, gnd, 1.05, girl.idle(0));
    let p;
    if (t < 1.2) p = at(BX, gnd, K_, M.idle((t / 4) % 1));
    else if (t < 2.0) p = at(BX, gnd, K_, M.whistle(ramp(t, 1.2, 2.0)));
    else p = at(BX, gnd, K_, M.enter(ramp(t, 2.0, 2.8)));
    return ground + holo(den + p + ivy) + (t >= 1.2 && t < 2.0 ? notes(t, BX - 40, gnd - 80, -1) : '') + blocked(t, 400, 455, gnd - 120, 1.1);
  }
  const PUT = BX - 80, LAY = [1.6, 2.4], AWAY = [2.6, 3.6], OUT = [4.2, 5.0], GRAB = [5.0, 5.6], IN = [5.6, 6.4], TOP = 7.2, REC = [8.0, 9.2], IX = 300;
  function film3(t) {      // er ist im Bau; Ivy legt Gras daneben und geht zurück; er holt es, das Heu ist voll, er sitzt obendrauf
    let ivy = '';
    if (t < LAY[0]) ivy = ivyWalk(-40, PUT - 60, t / LAY[0], t);
    else if (t < LAY[1]) { const q = t < 1.9 ? ramp(t, 1.6, 1.9) : t < 2.1 ? 1 : 1 - ramp(t, 2.1, 2.4); ivy = at(PUT - 60, gnd, 1.05, girl.offer(0.33 * ease(q))); }
    else if (t < AWAY[1]) ivy = ivyWalk(PUT - 60, 140, (t - AWAY[0]) / (AWAY[1] - AWAY[0]), t - AWAY[0]);
    else if (t < REC[0]) ivy = at(140, gnd, 1.05, girl.idle(0));
    const food = t >= 1.9 && t < GRAB[1] ? tuft(PUT, 0.5) : '';
    let p = '';
    if (t >= OUT[0] && t < OUT[1]) p = at(BX, gnd, K_, M.emerge(ramp(t, OUT[0], OUT[1])));
    else if (t >= OUT[1] && t < GRAB[1]) p = at(lerp(BX, PUT + 30, ramp(t, OUT[1], OUT[1] + 0.3)), gnd, K_, M.carry((t * 3) % 1));
    else if (t >= GRAB[1] && t < IN[0] + 0.3) p = hopR(PUT + 30, BX, t, GRAB[1], IN[0] + 0.3);
    else if (t >= IN[0] + 0.3 && t < IN[1]) p = at(BX, gnd, K_, M.enter(ramp(t, IN[0] + 0.3, IN[1])));
    else if (t >= TOP) p = at(HX, gnd + 2 - hayH(1), K_, M.eat(((t - TOP) / 2) % 1));
    const hk = t < IN[1] ? 0.4 : 1;
    return ground + holo(den + hay(hk) + food + p + ivy) + recordAt(t, IX, REC[0], REC[1], HX - 60, gnd - 70, 140);
  }
  return {
    name: 'Riesenpfeifhase', look: 'winter', fact: 'Ein Hase ohne lange Ohren, der pfeift.', why: 'Es wurde ihm zu warm und zu trocken.',
    icon: (x, y) => at(x + 12, y - 18, 1.8, M.idle(0)),
    bg: () => iceBg(rock(1040, 630, 2.2) + at(1100, 560, 3.2, M.whistle(0.5))),
    films: [[4.0, film1], [3.2, film2], [11, film3]],
    cap: [
      [['Er trägt Gras in seinen Bau.', 0.2]],
      [['Kommst du zu nah, pfeift er.', 0.2]],
      [['Ist er im Bau, leg Gras daneben.', 0.2], [' Geh zurück.', AWAY[0]], ['\nZweimal, dann sitzt er auf seinem Heu.', TOP], [' Nimm seinen Ruf auf.', REC[1]]],
    ],
  };
})();

// ---------- Teratorn: kreist hoch oben; Futter hinlegen und weg, er landet; von hinten aufnehmen ----------
const TERATORN = (() => {
  const M = require('./teratorn.cjs'), K_ = 1.3, SKY = gnd - 230;
  const glideL = (x0, x1, t, a, b, y0 = SKY, y1 = SKY) => { const k = ramp(t, a, b); return at(lerp(x0, x1, k), lerp(y0, y1, k) + 8 * Math.sin(t * 2), K_ * 0.8, M.glide((t / 2) % 1)); };
  function film1(t) { return ground + holo(glideL(fw + 120, -120, t, 0, 4.0) + pine(200, gnd, 0.9) + pine(600, gnd, 0.7)); }
  function film2(t) {      // da oben kommt Ivy nicht heran
    const ivy = t < 1.2 ? ivyWalk(60, 340, t / 1.2, t) : at(340, gnd, 1.05, girl.idle(0));
    return ground + holo(glideL(fw + 60, 120, t, 0, 3.2) + ivy) + blocked(t, 370, 440, gnd - 170, 1.0);
  }
  const FOOD = 260, PUT = [1.6, 2.4], AWAY = [2.6, 3.6], IR = 660, LAND = [4.2, 5.4], EAT = 5.4, SNEAK = [6.0, 7.6], IX = 440;
  function film3(t) {      // Ivy (von rechts) legt Futter hin und geht zurück; er landet mit dem Rücken zu ihr; sie nimmt von hinten auf
    let ivy = '';
    if (t < PUT[0]) ivy = ivyWalk(fw + 40, FOOD + 70, t / PUT[0], t);
    else if (t < PUT[1]) { const q = t < 1.9 ? ramp(t, 1.6, 1.9) : t < 2.1 ? 1 : 1 - ramp(t, 2.1, 2.4); ivy = at(FOOD + 70, gnd, '-1.05 1.05', girl.offer(0.33 * ease(q))); }
    else if (t < AWAY[1]) ivy = ivyWalk(FOOD + 70, IR, (t - AWAY[0]) / (AWAY[1] - AWAY[0]), t - AWAY[0]);
    else if (t < SNEAK[0]) ivy = at(IR, gnd, '-1.05 1.05', girl.idle(0));
    const food = t >= 1.9 ? meat(FOOD) : '';
    let b;
    if (t < LAND[0]) b = glideL(fw + 140, FOOD + 160, t, 1.0, LAND[0], SKY - 30, SKY + 40);
    else if (t < LAND[1]) { const k = ramp(t, LAND[0], LAND[1]); b = at(lerp(FOOD + 160, FOOD + 60, k), lerp(SKY + 40, gnd, k), K_, M.land(k)); }
    else b = at(FOOD + 60, gnd, K_, M.eat(((t - EAT) / 1.6) % 1));
    return ground + holo(food + b + ivy) + recordR(t, IX, SNEAK[0], SNEAK[1], FOOD + 120, gnd - 60, IR);
  }
  return {
    name: 'Teratorn', look: 'winter', fact: 'Ein Riesengeier, größer als jeder Vogel heute.', why: 'Seine großen Futtertiere starben aus.',
    icon: (x, y) => at(x + 4, y - 8, 1.25, M.idle(0)),
    bg: () => iceBg(at(980, 200, 1.8, M.glide(0.3)) + at(1120, 640, 2.2, M.eat(0.3))),
    films: [[4.0, film1], [3.2, film2], [11, film3]],
    cap: [
      [['Er kreist hoch oben.', 0.2]],
      [['Da oben kommst du nicht an ihn heran.', 0.2]],
      [['Leg Futter hin und geh weg.', 0.2], [' Er landet.', LAND[0]], ['\nKomm von hinten und nimm seinen Ruf auf.', SNEAK[0]]],
    ],
  };
})();

// ================= Ameisenigel (Megalibgwilia) =================
// Verhalten: kühlt sich im Wasserloch ab (nur Schnauze und Rücken schauen heraus), geht dann zu einem offenen Termitenhügel
// und leckt. Hürde: kommt Ivy zu nah, gräbt er sich ein. Fang: Ivy gräbt ein Loch in einen Hügel und geht weg, er kommt
// zögerlich, leckt (bereit), Ivy nimmt den Ruf auf.
const ECH = (() => {
  const E = require('./echidna.cjs'), AU = require('./australien.cjs'), AV = { ...AU.V.D, longShadow: false };
  // Stacheln (der größte Teil jedes Bilds) nur einmal in <defs>, die Bilder verweisen darauf (Andre, 21. Dezember 2026)
  const sp = (fn) => (...a) => { E.useSpines(true); const v = fn(...a); E.useSpines(false); return v; };
  const ES = 1.1, R = `-${ES} ${ES}`;                       // die Figur schaut nach links; R = nach rechts
  const MK = 1.7;                                           // Termitenhügel neben Ivy
  const hill = (x, open = 0) => at(x, gnd, MK, open ? AU.moundOpen(AV, 1, open > 1) : AU.mound(AV, 1));
  const PRX = 130, PRY = 30;
  const pondAt = (px, rx = PRX, ry = PRY) => `<ellipse cx="${f(px)}" cy="${f(gnd - 4)}" rx="${rx + 10}" ry="${ry + 5}" fill="${HOLO.line}" opacity="0.45"/>` +
    `<ellipse cx="${f(px)}" cy="${f(gnd - 4)}" rx="${rx}" ry="${ry}" fill="#10404A" opacity="0.9"/>`;
  const walkE = (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b)); return at(x, gnd, x1 > x0 ? R : ES, E.walk(gait(x - x0, E.TRAVEL, ES))); };
  const LICK_D = 66;
  // schwimmt: nur was über dem Wasser ist (Schnauze, Rücken, Ringe), der Rest liegt unter der dunklen Wasserfläche
  // schwimmt: über dem Wasser Schnauze, Rücken und Ringe, darunter der Körper blass, nur innerhalb der Wasserfläche (px: Teich)
  const swimE = (x, k, t, px) => { const sw = E.swim(t);
    return `<clipPath id="ecw${Math.round(px)}"><ellipse cx="${f(px)}" cy="${f(gnd - 4)}" rx="${PRX}" ry="${PRY}"/></clipPath>` +
      `<g clip-path="url(#ecw${Math.round(px)})">${at(x, gnd - 4, k, sw + `<g opacity="0.5">${sw}</g>`)}</g>`; };
  // Film 1: schwimmt links im Wasserloch, steigt heraus, geht nach rechts zum offenen Hügel und leckt
  const P1 = 170, M1 = 590, OUT = 1.6, AT1 = 3.6;
  function film1(t) {
    let e;
    if (t < OUT) e = swimE(P1, R, (t / 4) % 1, P1);
    else if (t < AT1) e = walkE(P1 + 110, M1 - LICK_D, t, OUT, AT1);
    else e = at(M1 - LICK_D, gnd, R, E.lick(((t - AT1) / 2) % 1));
    return ground + pondAt(P1) + holo(hill(M1, 1) + e + euca(fw * 0.9, gnd, 1.0));
  }
  // Film 2: geht zum Hügel, Ivy läuft auf ihn zu: er gräbt sich ein (nur ein Stachelfleck bleibt)
  const DIG = 0.9;
  function film2(t) {
    const ivy = t < 1.0 ? ivyWalk(90, 260, t / 1.0, t) : at(260, gnd, 1.05, girl.idle((t / 4) % 1));
    const x = 520;
    let e;
    if (t < DIG) e = at(lerp(560, x, t / DIG), gnd, ES, E.walk(gait(40 * t / DIG, E.TRAVEL, ES)));
    else if (t < DIG + 2) e = at(x, gnd, ES, E.dig(Math.min(1, (t - DIG) / 2)));
    else e = at(x, gnd, ES, E.hidden(((t - DIG - 2) / 4) % 1));
    return ground + holo(ivy + e + hill(680, 0)) + blocked(t, 320, 410, gnd - 50);
  }
  // Film 3: Ivy gräbt ein Loch in den Hügel und geht weg; er steigt aus dem Wasser, kommt zögerlich (bleibt einmal stehen und
  // schnuppert), leckt; Ivy kommt zurück und nimmt den Ruf auf
  const HILL = 340, DIG_X = HILL - 80, OPEN_AT = 2.2;
  const PX = fw * 0.8, SWIM_END = 4.0, W1 = [4.0, 5.4], SNIFF = [5.4, 6.4], W2 = [6.4, 7.4], LICK = 7.4;
  const REC_IN = 8.2, REC_AT = 9.6, REC_X = 110, STOP_X = lerp(PX - 110, HILL + LICK_D, 0.55);
  function film3(t) {
    let ivy = '', e;
    if (t < 1.0) ivy = ivyWalk(-40, DIG_X, t / 1.0, t);
    else if (t < 2.6) ivy = at(DIG_X, gnd, 1.05, girl.dig(((t - 1.0) / 0.8) % 1));
    else if (t < 3.8) ivy = ivyWalk(DIG_X, -50, (t - 2.6) / 1.2, t - 2.6);
    else if (t >= REC_IN && t < REC_AT) ivy = ivyWalk(-50, REC_X, (t - REC_IN) / (REC_AT - REC_IN), t - REC_IN);
    else if (t >= REC_AT) ivy = at(REC_X, gnd, 1.05, girl.record(((t - REC_AT) / 4) % 1));
    if (t < SWIM_END) e = swimE(PX, ES, (t / 4) % 1, PX);
    else if (t < W1[1]) e = walkE(PX - 110, STOP_X, t, W1[0], W1[1]);
    else if (t < SNIFF[1]) e = at(STOP_X, gnd, ES, E.idle(((t - SNIFF[0]) / 2) % 1));
    else if (t < W2[1]) e = walkE(STOP_X, HILL + LICK_D, t, W2[0], W2[1]);
    else e = at(HILL + LICK_D, gnd, ES, E.lick(((t - LICK) / 2) % 1));
    let s = ground + pondAt(PX) + holo(hill(HILL, t >= OPEN_AT ? 1 : 0) + ivy + e);
    if (t >= REC_AT + 0.2) s += waves(t - REC_AT, HILL + LICK_D - 40, gnd - 40);
    if (t >= REC_AT) s += keyE(t - REC_AT, REC_X - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Ameisenigel', fact: 'Ein Igel mit langer Zunge, so groß wie ein Hund.', why: 'Es wurde heißer und trockener.',
    icon: (x, y) => at(x + 6, y - 16, 1.15, E.idle(0)),
    bg: () => A.background(true, at(1120, 604, 1.7, E.swim(0.3)) + at(990, 612, 2.2, AU.moundOpen(AV, 1, true))),
    films: [[5.2, sp(film1)], [4.2, sp(film2)], [14, sp(film3)]],
    defs: () => E.spineDefs(),
    cap: [
      [['Er kühlt sich im Wasser ab.', 0.2], [' Dann leckt er Termiten.', OUT + 0.3]],
      [['Kommst du zu nah, gräbt er sich ein.', 0.2]],
      [['Grab ein Loch in einen Termitenhügel.', 0.2], [' Geh weg.', 2.6], ['\nLeckt er, nimm seinen Ruf auf.', LICK + 0.4]],
    ],
  };
})();

// ================= Paradiessittich =================
// Verhalten: ein Schwarm wohnt auf einem Termitenhügel, einer pickt daneben Grassamen. Hürde: kommt Ivy nah, erstarren sie,
// dann fliegen sie pfeifend auf den Hügel. Fang: Körnerspur weg vom Hügel streuen, weggehen; der Schwarm folgt der Spur von
// Korn zu Korn, am Ende fressen sie in Ruhe: Ruf aufnehmen.
const PK = (() => {
  const M = require('./parakeet.cjs'), AU = require('./australien.cjs'), AV = { ...AU.V.D, longShadow: false };
  const PS = 1.5, R = `-${PS} ${PS}`, MK = 1.7;           // Figur schaut nach links; R = nach rechts
  const hill = (x) => at(x, gnd, MK, AU.mound(AV, 1));
  const seed = (x) => at(x, gnd, 2.2, FX.grassFood(0));
  // Sitzplätze am Hügel bei x: Spitze, Nebenhügel, Boden daneben
  const slots = (x) => [[x - MK, gnd - 54 * MK + 3], [x + 16 * MK, gnd - 22 * MK + 2], [x + 46, gnd]];
  const bird = (x, y, fn, p, k = PS) => at(x, y, k, fn(p));
  // Flug von a nach b (Bogen nach oben)
  const flyTo = (a, b, k, t, arc = 40) => { const e = ease(k); return at(lerp(a[0], b[0], e), lerp(a[1], b[1], e) - arc * Math.sin(Math.PI * k), b[0] > a[0] ? R : PS, M.fly((t * 2.4) % 1)); };
  // Pfiff: kleine Bögen über dem Vogel
  const whistle = (x, y, t) => [0, 1].map((i) => { const q = (t * 1.6 + i / 2) % 1, r = 6 + 14 * q;
    return `<path d="M${f(x - r)} ${f(y - r * 0.6)} Q${f(x)} ${f(y - r * 1.3)} ${f(x + r)} ${f(y - r * 0.6)}" stroke="${HOLO.glow}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${f(1 - q)}"/>`; }).join('');

  // Film 1: drei sitzen am Hügel, einer pickt daneben Grassamen
  const MX1 = 470;
  function film1(t) {
    const S = slots(MX1);
    const b = bird(S[0][0], S[0][1], M.idle, (t / 4) % 1) + bird(S[1][0], S[1][1], M.idle, (t / 4 + 0.4) % 1, R)
      + bird(S[2][0], S[2][1], M.call, Math.min(1, ((t - 0.5) % 4) / 2))
      + seed(MX1 - 150) + bird(MX1 - 120, gnd, M.eat, (t / 2) % 1);
    return ground + holo(hill(MX1) + b + euca(fw * 0.12, gnd, 1.0));
  }
  // Film 2: zwei picken am Boden; Ivy kommt nah: sie erstarren, dann fliegen sie pfeifend auf den Hügel
  const MX2 = 640, B2 = [[470, gnd], [520, gnd]], FRZ = 1.0, UP = [1.9, 2.6];
  function film2(t) {
    const ivy = t < FRZ ? ivyWalk(60, 300, t / FRZ, t) : at(300, gnd, 1.05, girl.idle((t / 4) % 1));
    const S = slots(MX2);
    let b = '';
    B2.forEach(([x, y], i) => {
      if (t < FRZ) b += bird(x, y, M.eat, (t / 2 + i * 0.3) % 1);
      else if (t < UP[0]) b += bird(x, y, M.alarm, ((t - FRZ) / 2) % 1);
      else if (t < UP[1]) b += flyTo([x, y], S[i], ramp(t, UP[0], UP[1]), t);
      else b += bird(S[i][0], S[i][1], M.alarm, ((t - UP[1]) / 2) % 1, i ? R : PS);
    });
    let s = ground + holo(hill(MX2) + b + ivy) + blocked(t, 340, 400, gnd - 50, 0.4);
    if (t >= UP[0] && t < UP[1] + 0.8) s += whistle(lerp(B2[0][0], S[0][0], ramp(t, UP[0], UP[1])), lerp(B2[0][1], S[0][1], ramp(t, UP[0], UP[1])) - 50, t);
    return s;
  }
  // Film 3: Ivy streut auf dem Rückweg eine Spur weg vom Hügel und geht; der Schwarm fliegt zum ersten Korn, trippelt von
  // Korn zu Korn, frisst am Ende in Ruhe; Ivy kommt zurück und nimmt auf
  const MX3 = 660, TRAIL = [530, 400, 270], OUT = [0, 2.2], BACK = [2.2, 3.8];
  const FLY = [4.2, 5.0], EAT = [[5.0, 5.9], [7.0, 7.8], [9.0, 99]], HOPS = [[5.9, 7.0], [7.8, 9.0]];
  const REC_IN = 9.8, REC_AT = 11.0, REC_X = 110, OFF = [0, 30, 58];
  function film3(t) {
    let ivy = '', food = '', b = '';
    if (t < OUT[1]) ivy = ivyWalk(-40, 560, t / OUT[1], t);
    else if (t < BACK[1]) ivy = ivyWalk(560, -50, (t - BACK[0]) / (BACK[1] - BACK[0]), t - BACK[0]);
    else if (t >= REC_IN && t < REC_AT) ivy = ivyWalk(-50, REC_X, (t - REC_IN) / (REC_AT - REC_IN), t - REC_IN);
    else if (t >= REC_AT) ivy = at(REC_X, gnd, 1.05, girl.record(((t - REC_AT) / 4) % 1));
    // Körner fallen, wo Ivy auf dem Rückweg vorbeikommt; aufgefressen verschwinden sie
    const ivx = lerp(560, -50, ease(ramp(t, BACK[0], BACK[1])));
    TRAIL.forEach((x, i) => { if (t >= BACK[0] && ivx <= x && t < EAT[i][1]) food += seed(x); });
    const S = slots(MX3);
    OFF.forEach((o, i) => {
      if (t < FLY[0]) b += bird(S[i][0], S[i][1], M.idle, (t / 4 + i * 0.3) % 1, i === 1 ? R : PS);
      else if (t < FLY[1]) b += flyTo(S[i], [TRAIL[0] + 26 + o, gnd], ramp(t, FLY[0], FLY[1]), t, 30);
      else {
        let x = TRAIL[0] + 26 + o, fn = M.eat, ph = ((t + i * 0.3) / 2) % 1;
        for (let k = 0; k < 2; k++) {
          const [a, c] = HOPS[k];
          if (t >= a && t < c) { x = lerp(TRAIL[k] + 26 + o, TRAIL[k + 1] + 26 + o, ramp(t, a, c)); fn = M.walk; ph = gait(x, M.TRAVEL, PS); }
          else if (t >= c) x = TRAIL[k + 1] + 26 + o;
        }
        b += bird(x, gnd, fn, ph);
      }
    });
    let s = ground + holo(hill(MX3) + food + b + ivy);
    if (t >= REC_AT + 0.2) s += waves(t - REC_AT, TRAIL[2] + 10, gnd - 40);
    if (t >= REC_AT) s += keyE(t - REC_AT, REC_X - 22, gnd - 175);
    return s;
  }
  return {
    name: 'Paradiessittich', fact: 'Ein bunter Sittich, der in Termitenhügeln brütete.', why: 'Dürren ließen sein Gras vertrocknen.',
    icon: (x, y) => at(x - 6, y - 8, 1.6, M.idle(0)),
    bg: () => A.background(true, at(1060, 604, 2.6, AU.mound(AV, 1)) + at(1058, 604 - 54 * 2.6 + 4, 2.4, M.idle(0.3)) + at(980, 612, 2.4, M.eat(0.4))),
    films: [[5.0, film1], [4.0, film2], [14, film3]],
    cap: [
      [['Ein Schwarm wohnt auf einem Termitenhügel.', 0.2], [' Sie picken Grassamen.', 1.8]],
      [['Kommst du nah, erstarren sie.', 0.2], [' Dann fliegen sie weg.', UP[0]]],
      [['Streu eine Körnerspur weg vom Hügel.', 0.2], [' Geh weg.', BACK[0] + 0.3], ['\nFressen sie am Ende, nimm ihren Ruf auf.', EAT[2][0] + 0.3]],
    ],
  };
})();

// ================= Donnervogel =================
// Verhalten: stakst am Wasserloch, hackt im Schlamm; ein Sittich traut sich nicht ans Wasser. Hürde: kommt Ivy nah, dröhnt er
// und rennt davon. Fang: Ivy spielt den Ruf einer Beute vor, er stampft herbei und sucht den Boden ab: Ruf aufnehmen.
const TB = (() => {
  const M = require('./thunderbird.cjs'), PKM = require('./parakeet.cjs'), AU = require('./australien.cjs'), AV = { ...AU.V.D, longShadow: false };
  const TS = 1.15, R = `-${TS} ${TS}`;                     // die Figur schaut nach links; R = nach rechts
  const PRX = 120, PRY = 28;
  const pondAt = (px) => `<ellipse cx="${f(px)}" cy="${f(gnd - 4)}" rx="${PRX + 10}" ry="${PRY + 5}" fill="${HOLO.line}" opacity="0.45"/>` +
    `<ellipse cx="${f(px)}" cy="${f(gnd - 4)}" rx="${PRX}" ry="${PRY}" fill="#10404A" opacity="0.9"/>`;
  const move = (anim, travel) => (x0, x1, t, a, b) => { const x = lerp(x0, x1, ramp(t, a, b));
    return at(x, gnd, x1 > x0 ? R : TS, M[anim](gait(x - x0, travel, TS))); };
  const walkT = move('walk', M.TRAVEL), stompT = move('stomp', M.STOMP_TRAVEL), runT = move('run', M.RUN_TRAVEL);
  // Dröhnen: tiefe Bögen vor dem Schnabel
  const boom = (x, y, t) => [0, 1, 2].map((i) => { const q = (t * 1.2 + i / 3) % 1, r = 14 + 40 * q;
    return `<path d="M${f(x - r * 0.4)} ${f(y - r)} A${f(r)} ${f(r)} 0 0 0 ${f(x - r * 0.4)} ${f(y + r)}" stroke="${HOLO.glow}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${f(1 - q)}"/>`; }).join('');
  // Staub beim Stampfen
  const dust = (x, t) => [0, 1].map((i) => { const q = (t * 2 + i / 2) % 1;
    return `<circle cx="${f(x - 10 + 26 * i)}" cy="${f(gnd - 4 - 10 * q)}" r="${f(5 + 6 * q)}" fill="${HOLO.line}" opacity="${f(0.6 * (1 - q))}"/>`; }).join('');

  // Film 1: stakst am Ufer, hackt im Schlamm; ein Sittich wartet weiter weg und kommt nicht ans Wasser
  const P1 = 190;
  function film1(t) {
    const b = t < 1.6 ? walkT(470, 360, t, 0, 1.6) : at(360, gnd, TS, M.peck(((t - 1.6) / 2) % 1));
    const pk = at(640, gnd, 1.5, PKM.idle((t / 4) % 1));
    return ground + pondAt(P1) + holo(b + pk + euca(fw * 0.92, gnd, 1.0)) + blocked(t, 520, 470, gnd - 40, 2.2);
  }
  // Film 2: Ivy läuft auf ihn zu: er reckt den Hals und dröhnt; läuft sie weiter, rennt er davon
  const ALARM = 1.1, RUN = 2.6;
  function film2(t) {
    const ivy = t < ALARM ? ivyWalk(40, 250, t / ALARM, t) : t < RUN - 0.3 ? at(250, gnd, 1.05, girl.idle(0)) : ivyWalk(250, 330, Math.min(1, (t - RUN + 0.3) / 0.6), t);
    let b;
    if (t < ALARM) b = at(500, gnd, TS, M.peck((t / 2) % 1));
    else if (t < RUN) b = at(500, gnd, R, M.alarm(Math.min(0.99, (t - ALARM) / 1.2)));
    else b = runT(500, 860, t, RUN, RUN + 1.2);
    let s = ground + holo(ivy + b);
    if (t >= ALARM + 0.3 && t < RUN) s += boom(450, gnd - 150, t);
    return s;
  }
  // Film 3: Ivy bleibt weit weg stehen und spielt den Ruf eines Sittichs; er stampft laut zu ihr und sucht den Boden ab;
  // Ivy nimmt seinen Ruf auf
  const IX = 170, BX = 640, PLAY = [1.0, 2.6], STOMP = [2.6, 5.6], SX = IX + 140, REC = 7.2;
  function film3(t) {
    let ivy, b;
    if (t < PLAY[0]) ivy = ivyWalk(-40, IX, t / PLAY[0], t);
    else if (t < PLAY[1]) ivy = at(IX, gnd, 1.05, girl.reach(((t - PLAY[0]) / 2) % 1));
    else ivy = at(IX, gnd, 1.05, girl.idle(0));
    if (t < STOMP[0]) b = at(BX, gnd, TS, M.peck((t / 2) % 1));
    else if (t < STOMP[1]) b = stompT(BX, SX, t, STOMP[0], STOMP[1]);
    else b = at(SX, gnd, TS, M.search(((t - STOMP[1]) / 4) % 1));
    let s = ground + pondAt(fw - 60) + holo(b + (t < REC ? ivy : ''));
    if (t >= PLAY[0] && t < PLAY[1]) s += notes(t, IX + 20, gnd - 90, 1);
    if (t >= STOMP[0] && t < STOMP[1]) s += dust(lerp(BX, SX, ramp(t, STOMP[0], STOMP[1])), t);
    return s + recordAt(t, IX, REC, REC + 0.01, SX - 40, gnd - 40, IX);
  }
  return {
    name: 'Donnervogel', fact: 'Ein riesiger Laufvogel mit gewaltigem Schnabel.', why: 'Er verschwand, als die ersten Menschen kamen.',
    icon: (x, y) => at(x - 4, y - 4, 0.78, M.idle(0)),
    bg: () => A.background(true, at(1130, 612, 1.7, M.idle(0.3)) + at(1010, 618, 1.7, AU.mound(AV, 1))),
    films: [[5.0, film1], [4.4, film2], [11, film3]],
    cap: [
      [['Er jagt am Wasser nach Fröschen.', 0.2], [' Kleine Tiere bleiben weg.', 2.2]],
      [['Kommst du nah, dröhnt er.', 0.2], [' Dann rennt er weg.', RUN]],
      [['Spiel ihm den Ruf einer Beute vor.', 0.2], [' Er stampft herbei.', STOMP[0]], ['\nSucht er, nimm seinen Ruf auf.', STOMP[1] + 0.3]],
    ],
  };
})();

const SPECS = { kangaroo: ROO, quinkana: CROC, megalania: MEGA, meiolania: HORN, thylacine: THY, echidna: ECH, parakeet: PK, thunderbird: TB,
  dodo: DODO, tortoise: TORT, skink: SKINK, rail: RAIL, lemur: LEMUR, hippo: HIPPO, parrot: PARROT, flyingfox: BATS,
  mammoth: MAMMOTH, rhino: RHINO, deer: DEER, smilodon: SMILODON, auk: AUK, duck: DUCK, pika: PIKA, teratorn: TERATORN };
// Ivys Kleidung je Art (Figuren in den Filmen und der Ärmel in der Nahaufnahme): Australien Sommer, Inseln normal, Eiszeit Wintermantel
const SUMMER_LOOK = girl.SUMMER.look, WINTER_LOOK = girl.WINTER_LOOKS[girl.WINTER_PICK];
const LOOKS = { summer: { summer: SUMMER_LOOK, winter: null, sleeve: [A.SHIRT, A.SHIRT_D] }, island: { summer: null, winter: null, sleeve: [C.teal, C.tealD] },
  winter: { summer: null, winter: WINTER_LOOK, sleeve: [WINTER_LOOK.coat, WINTER_LOOK.coatD, WINTER_LOOK] } };

// ---------------- eine Art bauen: Zeitplan, Bildschirm, Bilder ----------------
function build(sp) {
  const P = SPECS[sp];
  const L = LOOKS[P.look || 'summer'];
  girl.SUMMER.look = L.summer; girl.WINTER.look = L.winter;          // Ivys Kleidung in den Filmen dieser Art
  const EXT_B = 'Ausgestorben:';
  // Arten mit eigenen <defs> (Ameisenigel: Stachel-Sätze) geben sie nach den Bildern dazu
  // erst der Kopf (Name, dann Fakt und Grund Buchstabe für Buchstabe), danach nacheinander die drei Filme
  // (im Spiel richtet sich der Zeitplan des Kopfs nach den Texten der Sprache, src/armScan.js)
  const H0 = 0.8, FACT0 = H0 + 0.4, EXT0 = FACT0 + P.fact.length / CPS + 0.4, FILM0 = EXT0 + (EXT_B + ' ' + P.why).length / CPS + 1.0;
  const [d1, d2, d3] = P.films.map(([d]) => d);
  const T = {
    grow: [0.3, 0.7],                    // Bildschirm wächst aus dem Gerät (davor im Spiel: Ivy schaut auf den Arm, kleine Tafel, Zoom)
    head: [H0, FACT0, EXT0],             // Name erscheint, Fakt tippt, Grund tippt
    s1: [FILM0, FILM0 + d1],             // Film 1: Verhalten
    s2: [FILM0 + d1, FILM0 + d1 + d2],   // Film 2: Hürde
    s3: [FILM0 + d1 + d2, FILM0 + d1 + d2 + d3],   // Film 3: Fang
    // danach laufen die drei Filme in Dauerschleife, bis man eine beliebige Taste drückt oder tippt
    end: FILM0 + d1 + d2 + d3,
  };
  const N = Math.ceil(T.end * FPS);
  const header = (() => {
    const x = SCR.x, y = SCR.y, hh = HH, tx = x + hh + 8;
    return `<rect x="${x + 16}" y="${y + 16}" width="${hh - 22}" height="${hh - 22}" fill="${HOLO.fill}" opacity="0.18"/>` +
      holo(P.icon(x + 16 + (hh - 22) / 2, y + hh - 12)) +
      `<text id="hName" x="${tx}" y="${y + 48}" ${FONT} font-size="36" font-weight="600" fill="${HOLO.glow}">${P.name}</text>` +
      `<text id="hFact" x="${tx}" y="${y + 86}" ${FONT} font-size="21" fill="${HOLO.glow}" opacity="0.95"></text>` +
      `<text id="hExt" x="${tx}" y="${y + 120}" ${FONT} font-size="21" fill="${HOLO.glow}" opacity="0.95"></text>` +
      `<rect x="${x + 16}" y="${y + hh}" width="${SCR.w - 32}" height="2" fill="${HOLO.line}" opacity="0.6"/>`;
  })();
  const id = 'scrClip';
  const screenSvg = `<clipPath id="${id}"><rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}"/></clipPath>` + (() => { const ey = 570 + ARM_DY;
      return poly([[606, ey], [642, ey], [SCR.x + SCR.w - 40, SCR.y + SCR.h], [SCR.x + 40, SCR.y + SCR.h]], HOLO.fill, 'opacity="0.13"') +
        poly([[616, ey], [632, ey], [SCR.x + SCR.w * 0.62, SCR.y + SCR.h], [SCR.x + SCR.w * 0.38, SCR.y + SCR.h]], HOLO.fill, 'opacity="0.12"'); })() +
    `<rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" fill="${HOLO.deep}" opacity="0.55"/><rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" fill="${HOLO.fill}" opacity="0.12"/>` +
    A.corners(SCR.x, SCR.y, SCR.w, SCR.h, 1) +
    `<g clip-path="url(#${id})"><g id="hdr">${header}</g><g id="film" transform="translate(${SCR.x} ${FY})"></g>` +
    `<text id="cap" x="${SCR.x + 24}" y="${FY + 38}" ${FONT} font-size="24" font-weight="600" fill="#FFFFFF"></text>` +
    `<g id="dots">${[0, 1, 2].map((i) => `<rect x="${SCR.x + SCR.w / 2 - 34 + i * 26}" y="${SCR.y + SCR.h - 18}" width="16" height="6" rx="3" fill="${HOLO.line}"/>`).join('')}</g>` +
    `<rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" fill="url(#scan)"/>` +
    `<rect id="flick" x="${SCR.x}" y="${SCR.y + SCR.h * 0.63}" width="${SCR.w}" height="5" fill="${HOLO.glow}" opacity="0.16"/></g>`;
  // Bilder vorberechnen (12 je Sekunde)
  const frames = { film: [] };
  const [[, f1], [, f2], [, f3]] = P.films;
  for (let i = 0; i < N; i++) {
    const t = i / FPS;
    let fl = '';
    if (t >= T.s1[0] && t < T.s2[0]) fl = f1(t - T.s1[0]);
    else if (t >= T.s2[0] && t < T.s3[0]) fl = f2(t - T.s2[0]);
    else if (t >= T.s3[0]) fl = f3(t - T.s3[0]);
    frames.film.push(fl);
  }
  const armSvg = `<g transform="translate(0 ${ARM_DY})">${A.arm(...L.sleeve)}</g>`;
  const bg = P.bg();
  return { sp, P, EXT_B, T, FPS, CPS, CAP: P.cap, frames, defs: DEFS + A.holoDefs + (P.defs ? P.defs() : ''), bg, screenSvg, armSvg, EM: [624, 572 + ARM_DY], SCR, W: SW, H: SH, N };
}
// fürs Spiel (tools/build-scan.cjs → public/art/scan-<art>.json, src/armScan.js)
module.exports = { SPECS, build, CAP_DY: 30 };

if (require.main === module) {
const sp = process.argv[2] || 'kangaroo';
if (!SPECS[sp]) { console.log('Arten:', Object.keys(SPECS).join(', ')); process.exit(1); }
const B = build(sp), { T, frames } = B;
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Arm-Scan ${B.P.name}</title>
<style>body{margin:0;background:#1d262d;font-family:Bahnschrift,'Segoe UI',sans-serif;color:#EDE3D0}
#wrap{max-width:1280px;margin:0 auto}svg{width:100%;height:auto;display:block}
#bar{display:flex;gap:16px;align-items:center;padding:8px 4px;font-size:14px}button{font:inherit;padding:4px 12px;border:0;border-radius:6px;background:#4FAE5E;color:#fff;cursor:pointer}
#tl{flex:1}</style></head><body><div id="wrap">
<svg viewBox="0 0 ${SW} ${SH}"><defs>${B.defs}</defs>
<g id="close">${B.bg}<g id="scr">${B.screenSvg}</g>${B.armSvg}
<text x="${SW - 30}" y="${SH - 26}" text-anchor="end" ${FONT} font-size="20" fill="${C.cream}" opacity="0.7">Weiter mit beliebiger Taste</text></g>
</svg>
<div id="bar"><button id="pp">Pause</button><input id="tl" type="range" min="0" max="${T.end}" step="0.01" value="0"><span id="tt"></span></div>
<div style="font-size:13px;opacity:.7;padding:0 4px 10px">Die drei Filme laufen in Dauerschleife. Beliebige Taste oder Klick ins Bild schließt (wie im Spiel), danach beginnt die Vorschau von vorn.</div>
</div><script>
const FACT=${JSON.stringify(B.P.fact)}, EXT_B=${JSON.stringify(B.EXT_B)}, EXT=${JSON.stringify(' ' + B.P.why)};
const F=${JSON.stringify(frames)}, T=${JSON.stringify(T)}, CAP=${JSON.stringify(B.CAP)}, FPS=${FPS}, CPS=${CPS};
const EM=${JSON.stringify(B.EM)}, W=${SW}, H=${SH}, CX=${SCR.x + 24};
const $=(i)=>document.getElementById(i);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ramp=(t,a,b)=>clamp((t-a)/(b-a)), ease=(t)=>t*t*(3-2*t);
let t=0, last=performance.now(), playing=true, lastF=-1, closing=null;
const L=T.s3[1]-T.s1[0];
function capAt(step,lt){let s='',typing=false;for(const [txt,st] of CAP[step]){const n=Math.floor((lt-st)*CPS);if(n<=0)break;s+=txt.slice(0,n);if(n<txt.length){typing=true;break;}}return [s,typing];}
const esc=(s)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
// Filmzeit: nach dem dritten Film wieder von Film 1 (der Kopf bleibt stehen)
const filmTime=(x)=>x<T.s1[0]?x:T.s1[0]+((x-T.s1[0])%L);
function draw(){
  const te=closing?closing.te:filmTime(t);
  const g=closing?1-ease(ramp(t,closing.t0,closing.t0+0.4)):ease(ramp(t,T.grow[0],T.grow[1]));
  if(closing&&t>closing.t0+1.4){closing=null;t=0;}     // Vorschau: danach von vorn
  $('scr').setAttribute('transform','translate('+EM[0]+' '+EM[1]+') scale('+Math.max(0.001,g)+') translate('+(-EM[0])+' '+(-EM[1])+')');
  $('scr').setAttribute('opacity',Math.min(1,g*1.5));
  $('hdr').setAttribute('opacity',ramp(t,T.head[0],T.head[0]+0.3));
  const cur='<tspan fill="#9FF3EE">▌</tspan>';
  const nf=Math.max(0,Math.floor((t-T.head[1])*CPS)), ne=Math.max(0,Math.floor((t-T.head[2])*CPS)), all=EXT_B+EXT;
  $('hFact').innerHTML=esc(FACT.slice(0,nf))+(nf>0&&nf<FACT.length?cur:'');
  const eb=all.slice(0,ne);
  $('hExt').innerHTML=(eb?'<tspan font-weight="600" fill="#FFFFFF">'+esc(eb.slice(0,EXT_B.length))+'</tspan>'+esc(eb.slice(EXT_B.length)):'')+(ne>0&&ne<all.length?cur:'');
  const fi=Math.min(F.film.length-1,Math.floor(te*FPS));
  if(fi!==lastF){$('film').innerHTML=F.film[fi];lastF=fi;}
  const step=te<T.s2[0]?0:te<T.s3[0]?1:2, st=[T.s1,T.s2,T.s3][step][0];
  const [c,typing]=te<T.s1[0]?['',false]:capAt(step,te-st);
  const ls=c.split('\\n'), tail=(typing||((t*2)%1<0.5&&c))?cur:'';
  $('cap').innerHTML=ls.map((l,i)=>'<tspan x="'+CX+'"'+(i?' dy="${module.exports.CAP_DY}"':'')+'>'+esc(l)+(i===ls.length-1?tail:'')+'</tspan>').join('');
  [...$('dots').children].forEach((d,i)=>d.setAttribute('opacity',te>=T.s1[0]&&i===step?1:0.35));
  $('flick').setAttribute('y',${SCR.y}+((t*0.35)%1)*${SCR.h});
  $('tl').value=Math.min(t,T.end);$('tt').textContent=t.toFixed(1)+' s'+(t>=T.end&&!closing?' (Schleife)':'');
}
function loop(now){const dt=(now-last)/1000;last=now;if(playing)t+=dt;draw();requestAnimationFrame(loop);}
const q=new URLSearchParams(location.search);if(q.has('t')){t=+q.get('t');playing=false;}
requestAnimationFrame(loop);
$('pp').onclick=(e)=>{e.stopPropagation();playing=!playing;$('pp').textContent=playing?'Pause':'Weiter';};
$('tl').oninput=(e)=>{t=+e.target.value;closing=null;};
// beliebige Taste oder Tippen schließt (wie im Spiel)
const close=()=>{if(!closing&&t>T.grow[1])closing={t0:t,te:filmTime(t)};};
addEventListener('keydown',(e)=>{if(e.target.id==='tl')return;e.preventDefault();close();});
document.querySelector('svg').addEventListener('pointerdown',close);
</script></body></html>`;
const out = path.join(__dirname, sp === 'kangaroo' ? 'arm-scan-animation.html' : `arm-scan-animation-${sp}.html`);
fs.writeFileSync(out, html);
console.log(out, (html.length / 1e6).toFixed(1) + ' MB', B.N + ' Bilder');
}
