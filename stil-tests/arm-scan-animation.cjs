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

const SPECS = { kangaroo: ROO, quinkana: CROC };

// ---------------- eine Art bauen: Zeitplan, Bildschirm, Bilder ----------------
function build(sp) {
  const P = SPECS[sp];
  const EXT_B = 'Ausgestorben:';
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
  const armSvg = `<g transform="translate(0 ${ARM_DY})">${A.arm()}</g>`;
  return { sp, P, EXT_B, T, FPS, CPS, CAP: P.cap, frames, defs: DEFS + A.holoDefs, bg: P.bg(), screenSvg, armSvg, EM: [624, 572 + ARM_DY], SCR, W: SW, H: SH, N };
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
