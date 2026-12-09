// Robo-Hund (Begleiter, plan.md 4.9), Entwurf C „Bruder des Papageis“ (gewählt 8. Dezember 2026, robo-dog-varianten.cjs):
// creme mit Gürtel in Koralle, türkiser Kopf mit Drehknopf-Auge, Spitzohren, Schnauze mit Lüftungsschlitzen, Nase in
// Koralle, Solarpaneel auf dem Rücken, Antennenschwanz mit Lämpchen. Er läuft frei um Ivy herum und schnüffelt.
// Seitlich gesehen, Blick nach links, Fußpunkt (0,0); von hinten: läuft nach links oben.
// Bewegungen (ANIMS): stehen, laufen, traben, schnüffeln (Spürnase), buddeln, Freude, liegen/dösen; von hinten stehen und laufen.
const { K } = require('./robo-parrot.cjs');
const { TAU, f, bump, ik, bone, footCycle, squashKnee } = require('./rig.cjs');

const LEN = 16, BH = 11, LEG_H = 8, LEG_W = 2.3, NECK = [2.5, 4];
const HIP_Y = -(LEG_H + 1.5), L1 = (LEG_H + 1.8) / 2 + 0.1;
const FAR = [2.2, -0.6];                           // ferne Beine: etwas nach hinten und höher

const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const poly = (pts, fill) => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${fill}"/>`;
const rotAt = (pts, [cx, cy], deg) => pts.map(([x, y]) => add([cx, cy], rot([x - cx, y - cy], deg * Math.PI / 180)));

// Drehknopf-Auge wie beim Papagei; lid 0..1 schließt es von oben, happy = Bogen
function eye(cx, cy, r, o) {
  if (o.happy) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${K.cream}"/><path d="M${f(cx - 1.6)} ${f(cy + 0.7)} Q${cx} ${f(cy - 1.5)} ${f(cx + 1.6)} ${f(cy + 0.7)}" stroke="${K.ink}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  const a = (o.dial ?? -150) * Math.PI / 180;
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${K.cream}"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.72)}" fill="${K.ink}"/>` +
    `<path d="M${cx} ${cy} L${f(cx + r * 0.55 * Math.cos(a))} ${f(cy + r * 0.55 * Math.sin(a))}" stroke="${K.lens}" stroke-width="${f(r * 0.28)}" stroke-linecap="round"/>` +
    `<circle cx="${f(cx + r * 0.25)}" cy="${f(cy - r * 0.3)}" r="${f(r * 0.18)}" fill="#fff"/>`;
  const lid = Math.min(1, o.lid || 0);
  if (lid > 0.02) {
    const yc = cy - r + 2 * r * lid, hw = Math.sqrt(Math.max(0, r * r - (yc - cy) ** 2));
    s += `<path d="M${f(cx - hw)} ${f(yc)} A${r} ${r} 0 ${lid > 0.5 ? 1 : 0} 1 ${f(cx + hw)} ${f(yc)} Z" fill="${K.teal}"/>` +
      `<path d="M${f(cx - hw)} ${f(yc)} L${f(cx + hw)} ${f(yc)}" stroke="${K.tealD}" stroke-width="0.6"/>`;
  }
  return s;
}
// Kopf: Hals bei (0,0), Blick nach links
function head(o) {
  const ear = rotAt([[-4, -12], [-2.4, -17], [-0.6, -11.4]], [-2.3, -11.7], o.ear || 0);
  return `${poly(ear, K.teal)}${poly([ear[1], ear[2], add(ear[2], [-1, -0.2])], K.tealD)}
    <ellipse cx="-6" cy="-7" rx="6.2" ry="5.8" fill="${K.teal}"/><path d="M-6 -12.8 A6.2 5.8 0 0 1 0.2 -7 L-2 -7 Z" fill="${K.tealD}" opacity="0.6"/>
    <path d="M-12.6 -5 L-16 -4.4 C-17.2 -4.2 -17.2 -1.4 -16 -1.2 L-10 -0.6 Z" fill="${K.cream}"/>
    <path d="M-15.6 -3.4 L-12 -3.4 M-15.2 -2.2 L-11.6 -2.2" stroke="${K.creamD}" stroke-width="0.6"/>
    <circle cx="-16.8" cy="-4.2" r="${f(1.3 * (1 + 0.25 * (o.sniffPuff || 0)))}" fill="${K.coral}"/>
    ${eye(-7, -7.6, 2.6, o)}`;
}
// Antennenschwanz: Ansatz (0,0), Lämpchen glüht (lamp 0..1)
const tail = (lamp = 1) => `<path d="M0 0 L5 -9" stroke="${K.metalD}" stroke-width="1" stroke-linecap="round"/>` +
  `<circle cx="5.3" cy="-9.4" r="1.4" fill="${K.lens}" opacity="${f(0.55 + 0.45 * lamp)}"/><circle cx="5.3" cy="-9.4" r="2.4" fill="${K.lens}" opacity="${f(0.3 * lamp)}"/>`;
// Körper: Mitte (0,0), vorn = -x
const body = (L, h) => `<rect x="${f(-L / 2 - 2.5)}" y="${-h / 2}" width="${f(L + 5)}" height="${h}" rx="5" fill="${K.cream}"/>
  <rect x="${f(-L / 2 - 2.5)}" y="${h / 2 - 3}" width="${f(L + 5)}" height="3" rx="1.5" fill="${K.creamD}"/>
  <rect x="${f(-L / 2 - 1.5)}" y="${-h / 2 + 1}" width="5" height="${h - 4}" rx="2.5" fill="#FFFFFF" opacity="0.6"/>
  <rect x="-4.5" y="${-h / 2}" width="3.2" height="${h}" fill="${K.coral}"/><rect x="-4.5" y="${h / 2 - 3}" width="3.2" height="3" fill="${K.coralD}"/>
  <g transform="translate(3.5 ${-h / 2 - 0.6}) rotate(-6)"><rect x="0" y="-1.6" width="8" height="3.2" rx="0.5" fill="${K.panel}"/>
    ${[0, 1, 2].map((i) => `<rect x="${0.5 + i * 2.5}" y="-1.1" width="2" height="2.2" fill="${K.lens}"/>`).join('')}</g>`;

// ---------- Seitenansicht ----------
// o: FS Schulter vorn, RH Hüfte hinten (Welt); feet [vorn nah, vorn fern, hinten nah, hinten fern]; headRot, wag (Grad,
// negativ = Nase tiefer bzw. Schwanz höher); happy, lid, dial, ear, lamp, sniffPuff; under: SVG hinter dem Hund (Erde)
function side(o) {
  const L = Math.hypot(o.RH[0] - o.FS[0], o.RH[1] - o.FS[1]), ang = Math.atan2(o.RH[1] - o.FS[1], o.RH[0] - o.FS[0]);
  const hy = BH / 2 - 1.5, mid = [(o.FS[0] + o.RH[0]) / 2, (o.FS[1] + o.RH[1]) / 2];
  const C = add(mid, rot([0, -hy], ang)), W = (p) => add(C, rot(p, ang)), deg = ang * 180 / Math.PI;
  const leg = (H, F, bend, far) => {
    const col = far ? K.metalD : K.metal, k = ik(H, F, L1, L1, bend);
    return bone(H, k, LEG_W, LEG_W * 0.9, col) + `<circle cx="${f(k[0])}" cy="${f(k[1])}" r="${f(LEG_W * 0.55)}" fill="${far ? K.ink : K.metalD}" opacity="${far ? 0.5 : 0.8}"/>` +
      bone(k, F, LEG_W * 0.9, LEG_W * 0.8, col) + `<ellipse cx="${f(F[0] - 0.6)}" cy="${f(F[1] - 0.9)}" rx="${f(LEG_W * 0.95)}" ry="1.1" fill="${far ? K.creamD : K.cream}"/>`;
  };
  const neck = W([-L / 2 + NECK[0], -BH / 2 + NECK[1]]), tailAt = W([L / 2 + 1.5, -BH / 2 + 1.5]);
  const sh = o.shadow ?? 1;
  return `<ellipse cx="${f(mid[0])}" cy="0.4" rx="${f((L / 2 + 5) * (0.75 + 0.25 * sh))}" ry="1.6" fill="${K.ink}" opacity="${f(0.15 * sh)}"/>${o.under || ''}
    ${leg(add(o.FS, FAR), o.feet[1], +1, true)}${leg(add(o.RH, FAR), o.feet[3], -1, true)}
    <g transform="translate(${f(tailAt[0])} ${f(tailAt[1])}) rotate(${f(deg + (o.wag || 0))})">${tail(o.lamp ?? 1)}</g>
    <g transform="translate(${f(C[0])} ${f(C[1])}) rotate(${f(deg)})">${body(L, BH)}</g>
    ${leg(o.FS, o.feet[0], +1, false)}${leg(o.RH, o.feet[2], -1, false)}
    <g transform="translate(${f(neck[0])} ${f(neck[1])}) rotate(${f(deg + (o.headRot || 0))})">${head(o)}</g>`;
}
// Grundstellung: Schulter, Hüfte, Füße; dy hebt alles (negativ = höher)
const BASE = { FS: [-LEN / 2, HIP_Y], RH: [LEN / 2, HIP_Y],
  feet: [[-LEN / 2 - 0.5, 0], [-LEN / 2 + 2.7, -0.6], [LEN / 2 + 0.5, 0], [LEN / 2 + 3, -0.6]] };
const blink = (p, at, w = 0.04) => (p > at && p < at + w ? Math.sin(Math.PI * (p - at) / w) : 0);

// Stehen (48): atmet, schaut sich um (Kopf hoch, schief), Ohr zuckt, Antenne pendelt, blinzelt, Zeiger zuckt
const idleO = (p) => {
  const br = 0.25 * Math.sin(TAU * p * 2), look = bump(p, 0.12, 0.5), tilt = bump(p, 0.6, 0.85);
  return { ...BASE, FS: [BASE.FS[0], HIP_Y + br], RH: [BASE.RH[0], HIP_Y + br * 0.6],
    headRot: 6 * look - 8 * tilt + 1.5 * Math.sin(TAU * p * 2), ear: -14 * bump(p, 0.52, 0.58) - 10 * bump(p, 0.9, 0.95),
    wag: -6 * Math.sin(TAU * p), lid: blink(p, 0.08) + blink(p, 0.7), dial: -150 + 50 * bump(p, 0.3, 0.45), lamp: 0.6 + 0.4 * Math.sin(TAU * p * 2) };
};
// Laufen (12): Schritt (hinten nah, vorn nah, hinten fern, vorn fern), Körper wippt leicht, Antenne schwingt mit
const WALK = { A: 3, STANCE: 0.7, LIFT: 2, TILT: 0 }, walkFoot = footCycle(WALK);
const TRAVEL = (2 * WALK.A) / WALK.STANCE;
const gait = (p, cyc, ph, bob, headAmp, wagAmp) => {
  const ft = (i, k) => { const c = cyc(p + ph[k]); return [BASE.feet[i][0] + c.u, BASE.feet[i][1] - c.lift]; };
  return { ...BASE, FS: [BASE.FS[0], HIP_Y + bob], RH: [BASE.RH[0], HIP_Y + bob * 0.8],
    feet: [ft(0, 0), ft(1, 1), ft(2, 2), ft(3, 3)], headRot: headAmp * Math.sin(TAU * p * 2), wag: -6 + wagAmp * Math.sin(TAU * p * 2),
    dial: -150, lamp: 1 };
};
const walkO = (p) => gait(p, walkFoot, [0.75, 0.25, 0, 0.5], -0.35 * Math.cos(TAU * p * 2), 2, 8);
// Traben (12): diagonale Paare gleichzeitig (vorn nah + hinten fern, dann die anderen), federt deutlich, Ohren angelegt
const TROT = { A: 4.5, STANCE: 0.5, LIFT: 2.8, TILT: 0 }, trotFoot = footCycle(TROT);
const RUN_TRAVEL = (2 * TROT.A) / TROT.STANCE;
const trotO = (p) => ({ ...gait(p, trotFoot, [0, 0.5, 0.5, 0], -0.7 * Math.abs(Math.sin(TAU * p)), 3, 12), ear: 12 });
// Schnüffeln (24, Spürnase): Nase am Boden, Kopf tastet vor und zurück, Nase pustet, Zeiger kreist schnell, Lämpchen blinkt,
// eine Vorderpfote tippelt
const sniffO = (p) => {
  const s = Math.sin(TAU * p * 2), puff = Math.abs(Math.sin(TAU * p * 4));
  const step = bump(p, 0.55, 0.8);
  return { FS: [-LEN / 2 + 0.5 + 0.6 * s, HIP_Y * 0.68], RH: [LEN / 2, HIP_Y * 1.02],
    feet: [[-LEN / 2 - 1.5 - 1.2 * step, -1.4 * step], [-LEN / 2 + 1.2, -0.6], [LEN / 2 + 0.5, 0], [LEN / 2 + 3, -0.6]],
    headRot: -32 + 5 * s, wag: -20 + 10 * Math.sin(TAU * p * 3), ear: 8, sniffPuff: puff, dial: -150 + 720 * p, lamp: p % 0.25 < 0.12 ? 1 : 0.2 };
};
// Buddeln (24): Vorderteil tief, Hinterteil hoch, Vorderpfoten scharren abwechselnd nach hinten, Erde fliegt durch die Beine
// nach hinten hinaus. Das Loch zeichnet das Spiel (Fundstelle), hier nur die Brocken.
const DIG = { A: 2.6, STANCE: 0.45, LIFT: 2.2, TILT: 0 }, digFoot = footCycle(DIG);
const dirtBits = (p) => {
  let s = '';
  for (let k = 0; k < 6; k++) {
    const t = ((p * 2 + k / 6) % 1), x = -LEN / 2 + 1 + t * (LEN + 18), y = -1 - 12 * Math.sin(Math.PI * t) * (0.6 + 0.4 * (k % 3) / 2);
    const r = 0.7 + 0.25 * (k % 3), a = t * 6 + k;
    s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a * 57)})">${poly([[-r, 0], [0, -r * 1.1], [r * 1.2, 0.2], [0.2, r]], k % 2 ? '#B98A57' : '#94683D')}</g>`;
  }
  return s;
};
const digO = (p) => {
  const c0 = digFoot(p * 2), c1 = digFoot(p * 2 + 0.5), shake = 0.3 * Math.sin(TAU * p * 4);
  return { FS: [-LEN / 2 + 1, HIP_Y * 0.55 + shake], RH: [LEN / 2, HIP_Y * 1.1],
    feet: [[-LEN / 2 - 2.5 + c0.u, -c0.lift], [-LEN / 2 + 0.5 + c1.u, -0.6 - c1.lift], [LEN / 2 + 1, 0], [LEN / 2 + 3.5, -0.6]],
    headRot: -22 + 3 * Math.sin(TAU * p * 4), wag: -30 + 14 * Math.sin(TAU * p * 4), ear: 10, dial: -150 + 360 * p, lamp: 1, under: dirtBits(p) };
};
// Freude (24): hüpft auf der Stelle, Beine angezogen in der Luft, Augen zu Bögen, Schwanz wedelt schnell, Kopf hoch
const joyO = (p) => {
  const air = p > 0.15 && p < 0.75, h = air ? 5 * Math.sin(Math.PI * (p - 0.15) / 0.6) : 0;
  const crouch = bump(p, 0, 0.18) + bump(p, 0.72, 0.95);
  const lift = (i, k) => [BASE.feet[i][0] + k, BASE.feet[i][1] - h - (air ? 1.6 * Math.sin(Math.PI * (p - 0.15) / 0.6) : 0)];
  return { FS: [BASE.FS[0], HIP_Y - h + 1.2 * crouch], RH: [BASE.RH[0], HIP_Y - h + 1.2 * crouch],
    feet: [lift(0, -1), lift(1, -0.5), lift(2, 1), lift(3, 0.5)], shadow: 1 - h / 8,
    headRot: 12 * Math.sin(Math.PI * p), wag: -25 + 25 * Math.sin(TAU * p * 4), ear: -6 * Math.sin(Math.PI * p), happy: p > 0.08 && p < 0.92, lamp: 1 };
};
// Liegen und dösen (48): flach am Boden, Vorderbeine nach vorn, Hinterbeine untergeschlagen, Lid halb zu, atmet langsam,
// Lämpchen glimmt langsam, ab und zu zuckt ein Ohr
const dozeO = (p) => {
  const br = Math.sin(TAU * p);
  return { FS: [-LEN / 2 + 1, -4.6 + 0.2 * br], RH: [LEN / 2, -4.2 + 0.25 * br],
    feet: [[-LEN / 2 - 6.5, 0], [-LEN / 2 - 3.6, -0.6], [LEN / 2 - 4, 0], [LEN / 2 - 1.2, -0.6]],
    headRot: -8 + 2 * br, wag: 38, ear: 10 - 14 * bump(p, 0.6, 0.66), lid: 0.8 - 0.3 * bump(p, 0.35, 0.42), dial: 90, lamp: 0.25 + 0.25 * (0.5 + 0.5 * br) };
};

// ---------- Von hinten (läuft nach links oben) ----------
// Hinterteil vorn mit Antennenschwanz, Hinterbeine groß, Vorderbeine weiter weg (höher, kleiner), Kopf links oben dahinter
const DIR_B = [0.55, 0.4];
function back(o) {
  const b = o.bob || 0, hip = [[-3.6, -9.6 + b], [3.6, -9.6 + b]], shl = [[-6.2, -12.6 + b], [-1.4, -13.2 + b]];
  const legB = (H, F, near) => {
    const k = squashKnee(H, F, ik(H, F, L1, L1, -1), 0.3), col = near ? K.metal : K.metalD, w = near ? LEG_W : LEG_W * 0.8;
    return bone(H, k, w, w * 0.9, col) + bone(k, F, w * 0.9, w * 0.8, col) + `<ellipse cx="${f(F[0])}" cy="${f(F[1] - 0.8)}" rx="${f(w * 0.9)}" ry="1" fill="${near ? K.cream : K.creamD}"/>`;
  };
  const hx = -6.5, hy = -21 + b + (o.headDy || 0);
  const earL = rotAt([[hx - 4.4, hy - 3.4], [hx - 3.4, hy - 8.4], [hx - 1.4, hy - 4.2]], [hx - 3, hy - 4], o.ear || 0);
  const earR = rotAt([[hx + 0.6, hy - 4.4], [hx + 2.4, hy - 9], [hx + 3.8, hy - 3.6]], [hx + 2.2, hy - 4], -(o.ear || 0));
  return `<ellipse cx="-1.5" cy="0.2" rx="9" ry="2.2" fill="${K.ink}" opacity="0.15"/>
    ${legB(shl[0], o.feet[0], false)}${legB(shl[1], o.feet[1], false)}
    ${poly(earL, K.teal)}${poly(earR, K.tealD)}
    <ellipse cx="${hx}" cy="${hy}" rx="5.6" ry="5.2" fill="${K.teal}"/><ellipse cx="${hx + 1.6}" cy="${hy + 0.8}" rx="3.6" ry="4" fill="${K.tealD}" opacity="0.5"/>
    <g transform="rotate(-24 -2 ${-14 + b})"><rect x="-10.5" y="${-19.5 + b}" width="17" height="11" rx="5" fill="${K.cream}"/>
      <rect x="-10.5" y="${-11.5 + b}" width="17" height="3" rx="1.5" fill="${K.creamD}"/>
      <rect x="-6.6" y="${-19.5 + b}" width="3.2" height="11" fill="${K.coral}"/>
      <rect x="-1.5" y="${-21 + b}" width="7" height="2.8" rx="0.5" fill="${K.panel}"/>${[0, 1, 2].map((i) => `<rect x="${-1 + i * 2.2}" y="${-20.6 + b}" width="1.8" height="2" fill="${K.lens}"/>`).join('')}</g>
    <ellipse cx="1.4" cy="${-12 + b}" rx="6.4" ry="5.6" fill="${K.cream}"/><ellipse cx="2.4" cy="${-10.4 + b}" rx="4.8" ry="3.4" fill="${K.creamD}"/>
    <g transform="translate(1.6 ${-15.4 + b}) rotate(${f(-18 + (o.wag || 0))})">${tail(o.lamp ?? 1)}</g>
    ${legB(hip[0], o.feet[2], true)}${legB(hip[1], o.feet[3], true)}`;
}
const BASE_B = [[-6.8, -2.8], [-1.6, -3.4], [-3.8, 0], [3.8, 0]];
const idleBackO = (p) => {
  const br = 0.25 * Math.sin(TAU * p * 2);
  return { bob: br, feet: BASE_B, wag: 6 * Math.sin(TAU * p), ear: -10 * bump(p, 0.5, 0.58), headDy: -0.6 * bump(p, 0.15, 0.45), lamp: 0.6 + 0.4 * Math.sin(TAU * p * 2) };
};
const walkBackO = (p) => {
  const ft = (i, ph, k) => { const c = walkFoot(p + ph); return [BASE_B[i][0] + DIR_B[0] * c.u * k, BASE_B[i][1] + DIR_B[1] * c.u * k - c.lift]; };
  return { bob: -0.35 * Math.cos(TAU * p * 2), feet: [ft(0, 0.25, 0.6), ft(1, 0.75, 0.6), ft(2, 0.75, 1), ft(3, 0.25, 1)], wag: 8 * Math.sin(TAU * p * 2), lamp: 1 };
};

module.exports = {
  side, back, TRAVEL, RUN_TRAVEL, DIR: [-1, 0], DIR_B: [-DIR_B[0], -DIR_B[1]],
  idle: (p) => side(idleO(p)), walk: (p) => side(walkO(p)), trot: (p) => side(trotO(p)), sniff: (p) => side(sniffO(p)),
  dig: (p) => side(digO(p)), joy: (p) => side(joyO(p)), doze: (p) => side(dozeO(p)),
  idleBack: (p) => back(idleBackO(p)), walkBack: (p) => back(walkBackO(p)),
  ANIMS: { idle: 48, walk: 12, trot: 12, sniff: 24, dig: 24, joy: 24, doze: 48, idleBack: 48, walkBack: 12 },
  CELL: { CW: 64, CH: 48, FX: 30, FY: 44 },
};
