// Breitschnabelpapagei (Mauritius, ausgestorben um 1680): großer Kopf, riesiger roter Schnabel, kleine Stirnhaube,
// grau-blaues Gefieder. Im Spiel ein Schwarm aus 3–4 Vögeln in einem Baum; plappert Rufe anderer Arten nach.
// Seitlich gesehen, Blick nach links (wie Dodo, Ralle, Lemur), Fußpunkt (0,0) = Oberkante des Asts.
// Noch im Entwurf: 4 Varianten (VARIANTS), ausgewählt über VARIANT.id; Animationen kommen nach der Auswahl.
const { f } = require('./rig.cjs');
const INK = '#2C3A44';

const VARIANTS = {
  A: { label: 'Naturnah: grau-blau, riesiger roter Schnabel, kleine Haube, langer Schwanz',
    body: '#7E93A8', bodyD: '#62778C', bodyL: '#9DB0C2', belly: '#9DB0C2', wing: '#566B82', wingD: '#46596E',
    head: '#7E93A8', headL: '#9DB0C2', beak: '#C9473A', beakD: '#9C3229', iris: '#E9D58E', ring: null, face: null,
    headR: 8, beakS: 1.15, eye: 1.7, crest: 0.8, tail: 1.25, round: 1, crestC: '#62778C' },
  B: { label: 'Knuffig: rund, großer Kopf, große Augen mit hellem Ring, kurzer Schwanz',
    body: '#8BA2B7', bodyD: '#6E859B', bodyL: '#AABDCD', belly: '#B7C7D4', wing: '#61788F', wingD: '#50657A',
    head: '#8BA2B7', headL: '#AABDCD', beak: '#D9553F', beakD: '#AE3E2E', iris: '#2C3A44', ring: '#F7EEDC', face: null,
    headR: 9.6, beakS: 1.0, eye: 2.6, crest: 0.6, tail: 0.85, round: 1.15, crestC: '#6E859B' },
  C: { label: 'Punk-Haube: schiefergrau, helles Gesicht, große Haube, stellt sie beim Plappern auf',
    body: '#6F8299', bodyD: '#556880', bodyL: '#8A9CB0', belly: '#8A9CB0', wing: '#4B5E74', wingD: '#3D4E62',
    head: '#6F8299', headL: '#8A9CB0', beak: '#B83A33', beakD: '#8C2A25', iris: '#F2C94C', ring: null, face: '#D7DEE3',
    headR: 8.6, beakS: 1.1, eye: 2.0, crest: 1.7, tail: 1.15, round: 1, crestC: '#556880' },
  D: { label: 'Zweifarbig: heller grauer Kopf, blaue Flügel, Schnabel sehr groß',
    body: '#7F95AB', bodyD: '#63798F', bodyL: '#A0B2C2', belly: '#B3BFC9', wing: '#456B94', wingD: '#36577A',
    head: '#A9B4BE', headL: '#C6CED5', beak: '#CF4A38', beakD: '#A3362A', iris: '#E9D58E', ring: '#E3D6BC', face: null,
    headR: 8.4, beakS: 1.35, eye: 1.9, crest: 0.9, tail: 1.1, round: 1.05, crestC: '#8B97A2' },
};
// E/F: C mit kurzer Haube (Wunsch von Andre): mehr, aber kürzere Federn, wie ein kurzer Bürstenschnitt
VARIANTS.E = { ...VARIANTS.C, label: 'C mit kurzer Haube (5 kurze Federn)', crest: 0.75, crestN: 5 };
VARIANTS.F = { ...VARIANTS.C, label: 'C mit mittlerer Haube (4 Federn)', crest: 1.05, crestN: 4 };
const VARIANT = { id: 'C' };                // gewählt am 4. Dezember 2026 (lange Haube, weil sie beim Plappern mitspielt)
// Aussehen seltener Varianten (siehe parrot-varianten-selten.cjs): überschreibt Werte der gewählten Gestalt C (Farben,
// crest, crestN, crestC, tail, beakS, headR, eye, ring, face, round). Dazu cheek: farbiger Wangenfleck
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
// Varianten im Spiel (plan.md 5.9, gewählt 4. Dezember 2026, Entwürfe in parrot-varianten-selten.cjs). Wie beim Dodo.
const RARE = {
  S2: { tier: 'rare', name: { en: 'long-tailed parrot', de: 'Langschwanz-Papagei' }, say: { en: 'a long-tailed parrot', de: 'ein Langschwanz-Papagei' },
    look: { tail: 1.75, body: '#7A8574', bodyD: '#5F6A5A', bodyL: '#95A08E', belly: '#95A08E', wing: '#56614F', wingD: '#465040', head: '#7A8574', headL: '#95A08E', crestC: '#5F6A5A' } },
  S4: { tier: 'rare', name: { en: 'brush-headed parrot', de: 'Bürstenkopf-Papagei' }, say: { en: 'a brush-headed parrot', de: 'ein Bürstenkopf-Papagei' },
    look: { crest: 0.75, crestN: 5, beakS: 1.35, head: '#A9B4BE', headL: '#C6CED5', crestC: '#8B97A2', face: null } },
  E2: { tier: 'epic', name: { en: 'green parrot', de: 'grüner Papagei' }, say: { en: 'a green parrot', de: 'ein grüner Papagei' },
    look: { body: '#5E9A5A', bodyD: '#4A7E46', bodyL: '#7AB474', belly: '#E8D25A', wing: '#3E6E3C', wingD: '#325A30', head: '#5E9A5A', headL: '#7AB474', crestC: '#C8463A', face: '#D8E8C8' } },
  E3: { tier: 'epic', name: { en: 'white-headed parrot', de: 'Weißkopf-Papagei' }, say: { en: 'a white-headed parrot', de: 'ein Weißkopf-Papagei' },
    look: { head: '#ECEEF0', headL: '#FFFFFF', face: null, crestC: '#ECEEF0', body: '#4E5A68', bodyD: '#3C4652', bodyL: '#66727F', belly: '#66727F', wing: '#36404C', wingD: '#2A323C' } },
};

// Riesiger Hakenschnabel; Ursprung = Schnabelwurzel oben am Kopf, zeigt nach links unten
function beak(v, open = 0) {
  const s = v.beakS;
  const up = `<path d="M2 -6 C-5 -8 -11 -4 -12 2 C-12.6 6 -11 9.4 -8.4 10 C-9 6.4 -7.4 3.6 -3.6 3 L2 3 Z" transform="scale(${s})" fill="${v.beak}"/>
    <path d="M-3 -5.6 C-8 -5 -11 -1.6 -11.6 2.6 C-10.6 -0.6 -7.8 -3 -3 -3.6 Z" transform="scale(${s})" fill="#F7EEDC" opacity="0.28"/>`;
  const low = `<g transform="rotate(${f(-open)} 1 3) scale(${s})"><path d="M1.6 2.6 C-2.6 2.4 -6.6 4 -7.4 7.6 C-4.6 9 -1.4 8.4 1.6 6 Z" fill="${v.beakD}"/></g>`;
  return low + up;
}

// o: lean, bob, headRot, beakOpen, crest (0..1 aufgestellt), wing (Grad, negativ = hoch), fly, tail, blink, happy, perch,
//    feet [[dx, lift] nah, [dx, lift] fern], back (Rückansicht: gespiegelt, ohne Auge und Gesicht)
function pose(o = {}) {
  const v = V();
  o = { lean: 0, bob: 0, headRot: 0, beakOpen: 0, crest: 0, wing: 0, tail: 0, perch: true, feet: [[0, 0], [0, 0]], ...o };
  const r = v.round, R = v.headR;
  const X = (x) => f(x * r);
  const by = o.bob;
  const body = `M${X(-2)} ${f(by - 30)} C${X(-10)} ${f(by - 28)} ${X(-11)} ${f(by - 14)} ${X(-5)} ${f(by - 5)} C${X(-2)} ${f(by - 1)} ${X(6)} ${f(by - 1)} ${X(9)} ${f(by - 6)}
    C${X(13)} ${f(by - 12)} ${X(12)} ${f(by - 25)} ${X(6)} ${f(by - 30)} C${X(3)} ${f(by - 32.5)} ${X(0)} ${f(by - 32)} ${X(-2)} ${f(by - 30)} Z`;
  const belly = `M${X(-3)} ${f(by - 27)} C${X(-9.6)} ${f(by - 24)} ${X(-10)} ${f(by - 13)} ${X(-5)} ${f(by - 5)} C${X(-2)} ${f(by - 2)} ${X(2)} ${f(by - 1.6)} ${X(4)} ${f(by - 2.6)} C${X(-1)} ${f(by - 9)} ${X(-3)} ${f(by - 18)} ${X(-3)} ${f(by - 27)} Z`;
  // Flügel: anliegend am Rücken, Spitze unten rechts; beim Flattern um die Schulter hochgedreht
  const wingPath = (col, colD) => `<path d="M${X(0)} ${f(by - 27)} C${X(8)} ${f(by - 30)} ${X(13)} ${f(by - 22)} ${X(12.6)} ${f(by - 13)} L${X(15)} ${f(by - 1)} L${X(10.6)} ${f(by - 4)} L${X(9.6)} ${f(by - 1.4)} L${X(6.6)} ${f(by - 6)} C${X(3)} ${f(by - 11)} ${X(0.6)} ${f(by - 19)} ${X(0)} ${f(by - 27)} Z" fill="${col}"/>
    <path d="M${X(7)} ${f(by - 15)} L${X(12.4)} ${f(by - 12.6)} M${X(6)} ${f(by - 10)} L${X(12.6)} ${f(by - 7)}" stroke="${colD}" stroke-width="1" stroke-linecap="round"/>`;
  const shoulder = [X(2), f(by - 25)];
  const nearWing = `<g transform="rotate(${f(o.wing)} ${shoulder[0]} ${shoulder[1]})">${wingPath(v.wing, v.wingD)}</g>`;
  const farWing = o.fly ? `<g transform="translate(${X(3)} -2) rotate(${f(o.wing * 0.85 - 10)} ${shoulder[0]} ${shoulder[1]})">${wingPath(v.wingD, v.wingD)}</g>` : '';
  const tl = v.tail;
  const tail = `<g transform="rotate(${f(o.tail)} ${X(6)} ${f(by - 6)})">
    <path d="M${X(3)} ${f(by - 7)} L${X(10)} ${f(by - 8)} L${X(10 + 7 * tl)} ${f(by + 12 * tl)} L${X(5 + 7 * tl)} ${f(by + 13 * tl)} Z" fill="${v.bodyD}"/>
    <path d="M${X(6)} ${f(by - 7.6)} L${X(10)} ${f(by - 8)} L${X(10 + 7 * tl)} ${f(by + 12 * tl)} L${X(8.4 + 7 * tl)} ${f(by + 12.4 * tl)} Z" fill="${v.wingD}"/></g>`;
  // Füße: zwei graue Greiffüße, Zehen um den Ast gekrümmt
  // Am Boden (perch false) liegen die Zehen flach, auf dem Ast greifen sie um ihn herum
  const foot = (x0, col, [dx, lift]) => { const x = x0 + dx, y = -lift;
    const toes = o.perch
      ? `M${f(x - 1.4)} ${f(y - 1.4)} C${f(x - 4)} ${f(y - 1.4)} ${f(x - 4.6)} ${f(y + 1)} ${f(x - 3.4)} ${f(y + 2.4)} M${f(x + 1)} ${f(y - 1.4)} C${f(x + 3.6)} ${f(y - 1.4)} ${f(x + 4)} ${f(y + 1)} ${f(x + 3)} ${f(y + 2.4)}`
      : `M${f(x)} ${f(y - 0.8)} L${f(x - 4.4)} ${f(y)} M${f(x)} ${f(y - 0.8)} L${f(x + 3.6)} ${f(y)}`;
    return `<path d="M${f(x0 - 1.6)} ${f(by - 5)} L${f(x0 + 1.6)} ${f(by - 5)} L${f(x + 1.4)} ${f(y - 1)} L${f(x - 1.4)} ${f(y - 1)} Z" fill="${col}"/>
    <path d="${toes}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`; };
  // Kopf
  const hx = -3, hy = by - 33;
  const eyeX = -R * 0.2, eyeY = -R * 0.22;
  const eye = o.back ? '' : o.happy
    ? `<path d="M${f(eyeX - 2.4)} ${f(eyeY + 0.4)} Q${f(eyeX)} ${f(eyeY - 2.6)} ${f(eyeX + 2.4)} ${f(eyeY + 0.4)}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`
    : o.blink
    ? `<path d="M${f(eyeX - 2.4)} ${f(eyeY)} Q${f(eyeX)} ${f(eyeY + 1.4)} ${f(eyeX + 2.4)} ${f(eyeY)}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`
    : (v.ring ? `<circle cx="${f(eyeX)}" cy="${f(eyeY)}" r="${f(v.eye + 1.3)}" fill="${v.ring}"/>` : '') +
      (v.iris !== INK ? `<circle cx="${f(eyeX)}" cy="${f(eyeY)}" r="${f(v.eye)}" fill="${v.iris}"/><circle cx="${f(eyeX - 0.2)}" cy="${f(eyeY)}" r="${f(v.eye * 0.55)}" fill="${INK}"/>`
        : `<circle cx="${f(eyeX)}" cy="${f(eyeY)}" r="${f(v.eye)}" fill="${INK}"/>`) +
      `<circle cx="${f(eyeX - v.eye * 0.4)}" cy="${f(eyeY - v.eye * 0.45)}" r="${f(Math.max(0.5, v.eye * 0.3))}" fill="#F7EEDC"/>` +
      `<circle class="eyeM" cx="${f(eyeX)}" cy="${f(eyeY)}" r="0" data-r="${f(v.eye)}"/>`;   // eyeM: Augenmarke
  // Haube: Federn an der Stirn, liegen nach hinten; aufgestellt zeigen sie nach oben
  const cs = v.crest;
  let crest = '';
  const n = v.crestN || 3, k = 2 / (n - 1);          // k: Abstand so, dass die Federn dieselbe Breite überdecken
  for (let i = 0; i < n; i++) {
    const j = i * k;
    const bx = -R * 0.35 + j * R * 0.28, bY = -R * 0.9 + j * 0.6;
    const ang = -60 + j * 14 - 50 * o.crest;           // Grad, 0 = nach rechts
    const L = (6 + 2 * (1 - j * 0.4)) * cs;
    const a = ang * Math.PI / 180;
    const tx = bx + Math.cos(a) * L, ty = bY + Math.sin(a) * L;
    const nx = -Math.sin(a) * 1.6 * cs, ny = Math.cos(a) * 1.6 * cs;
    crest += `<path d="M${f(bx - nx)} ${f(bY - ny)} L${f(tx)} ${f(ty)} L${f(bx + nx)} ${f(bY + ny)} Z" fill="${v.crestC}"/>`;
  }
  const head = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.headRot)})">
    ${crest}
    <circle cx="0" cy="0" r="${f(R)}" fill="${v.head}"/>
    <path d="M${f(-R)} ${f(-R * 0.1)} A${f(R)} ${f(R)} 0 0 1 ${f(R * 0.5)} ${f(-R * 0.87)} C${f(-R * 0.3)} ${f(-R * 0.6)} ${f(-R * 0.7)} ${f(-R * 0.2)} ${f(-R * 0.7)} ${f(R * 0.4)} Z" fill="${v.headL}"/>
    ${v.face && !o.back ? `<path d="M${f(-R * 0.95)} ${f(-R * 0.4)} C${f(-R * 0.6)} ${f(-R * 0.9)} ${f(R * 0.3)} ${f(-R * 0.6)} ${f(R * 0.25)} ${f(R * 0.1)} C${f(R * 0.1)} ${f(R * 0.6)} ${f(-R * 0.5)} ${f(R * 0.7)} ${f(-R * 0.9)} ${f(R * 0.4)} Z" fill="${v.face}"/>` : ''}
    ${v.cheek && !o.back ? `<ellipse cx="${f(R * 0.05)}" cy="${f(R * 0.35)}" rx="${f(R * 0.42)}" ry="${f(R * 0.32)}" fill="${v.cheek}"/>` : ''}
    <g transform="translate(${f(-R * 0.82)} ${f(-R * 0.22)})">${beak(v, o.beakOpen)}</g>
    ${eye}
  </g>`;
  return `<g transform="scale(${o.back ? -1 : 1} 1)">
    ${o.perch || o.fly ? "" : `<ellipse cx="0" cy="0" rx="11" ry="3.6" fill="${INK}" opacity="0.16"/>`}
    <g transform="rotate(${f(o.lean)} 0 ${f(by - 14)})">
    ${farWing}
    ${tail}
    <path d="${body}" fill="${v.body}"/>
    <path d="${belly}" fill="${v.belly}"/>
    <path d="M${X(9)} ${f(by - 6)} C${X(6)} ${f(by - 1.4)} ${X(-2)} ${f(by - 1)} ${X(-5)} ${f(by - 5)} C${X(-1)} ${f(by - 3)} ${X(5)} ${f(by - 3.6)} ${X(9)} ${f(by - 6)} Z" fill="${v.bodyD}"/>
    ${o.fly ? '' : foot(-3, '#7A7470', o.feet[1]) + foot(2.4, '#8C8580', o.feet[0])}
    ${nearWing}
    ${head}
  </g></g>`;
}

// Standbilder für die Entwürfe
const perch = () => pose({ headRot: -6, tail: -4 });
const chatter = () => pose({ headRot: -22, beakOpen: 26, crest: 1, bob: -1, wing: -8, tail: 6 });
const fly = () => pose({ fly: true, perch: false, lean: -28, wing: -120, tail: 26, headRot: 10 });


// ---------- Bewegungen (Variante C) ----------
const { TAU, bump } = require('./rig.cjs');
const blink = (p, at) => p > at && p < at + 0.03;
const ease = (p, a, b, c) => (p < a ? Math.sin(Math.PI / 2 * p / a) : p < b ? 1 : p < c ? Math.cos(Math.PI / 2 * (p - b) / (c - b)) : 0);

// Sitzen (48, auf dem Ast): atmet, legt den Kopf neugierig schief (typisch Papagei), Haube zuckt, Schwanz wippt einmal
const idleO = (p) => {
  const tilt = bump(p, 0.15, 0.55), br = Math.sin(TAU * p * 2);
  return { bob: 0.3 * br, headRot: -6 - 22 * tilt + 4 * bump(p, 0.65, 0.8), crest: 0.25 * bump(p, 0.3, 0.42) + 0.2 * bump(p, 0.7, 0.78),
    tail: -4 + 8 * bump(p, 0.82, 0.92), wing: -1.5 * br, blink: blink(p, 0.08) || blink(p, 0.6) };
};
// Plappern (24): reckt den Kopf, stellt die Haube auf, klappert schnell mit dem Schnabel, wippt mit dem Körper
const chatterO = (p) => {
  const e = ease(p, 0.15, 0.8, 1);
  return { bob: -1.2 * e - 0.8 * e * Math.abs(Math.sin(TAU * p * 4)), headRot: -6 - 18 * e + 6 * e * Math.sin(TAU * p * 4),
    beakOpen: 24 * e * (0.5 + 0.5 * Math.sin(TAU * p * 6)), crest: e, wing: -6 * e, tail: 8 * e * Math.sin(TAU * p * 4) };
};
// Kreischen (24, Alarm): Haube steil, Flügel halb auf, Schnabel weit auf, beugt sich vor
const screechO = (p) => {
  const e = ease(p, 0.12, 0.75, 1), sh = Math.sin(TAU * p * 8);
  return { lean: -12 * e, bob: -1 * e, headRot: -14 * e + 3 * e * sh, beakOpen: 34 * e, crest: 1.15 * e,
    wing: -40 * e - 10 * e * Math.abs(sh), fly: e > 0.3, tail: 14 * e };
};
// Wächter (24, Schleife, Alarmbereitschaft): Haube halb aufgestellt, Flügel leicht abgespreizt (plustert sich), beugt sich
// vor und späht, krächzt zweimal leise (Schnabel kurz auf), Schwanz zuckt
const guardO = (p) => {
  const k = Math.max(bump(p, 0.1, 0.24), bump(p, 0.55, 0.69));
  return { lean: -6, bob: -0.6 - 0.5 * k, headRot: -16 + 4 * Math.sin(TAU * p), beakOpen: 16 * k, crest: 0.7 + 0.2 * k,
    wing: -12 - 4 * k, tail: 6 + 6 * k, blink: blink(p, 0.4) };
};
// Fliegen (12): kräftiger Flügelschlag, Körper schräg, Schwanz gespreizt nach hinten
const flyO = (p) => {
  const w = Math.sin(TAU * p);
  return { fly: true, perch: false, lean: -30, bob: 2 * w, wing: -55 - 70 * w, tail: 28, headRot: 12 - 3 * w, crest: 0.15 };
};
// Laufen (12, am Boden): watschelt, Körper schaukelt, Füße abwechselnd, Kopf nickt
const WALK_A = 3.6;
const walkO = (p) => {
  const ph = TAU * p;
  const ft = (q) => [-WALK_A * Math.cos(ph + q), 2.2 * Math.max(0, Math.sin(ph + q))];
  return { perch: false, feet: [ft(0), ft(Math.PI)], lean: 5 * Math.sin(ph), bob: -0.8 * Math.abs(Math.sin(ph)),
    headRot: -6 + 4 * Math.sin(2 * ph), tail: -4 * Math.sin(ph), wing: -2 * Math.abs(Math.sin(ph)) };
};
// Freude beim Fang (24): zwei Hüpfer mit Flügelflattern, Haube hoch, Augen zugekniffen, Schnabel auf
const joyO = (p) => {
  const h = p < 0.5 ? 7 * Math.sin(Math.PI * p / 0.5) : (p > 0.55 && p < 0.92 ? 4 * Math.sin(Math.PI * (p - 0.55) / 0.37) : 0);
  return { perch: false, bob: -h, feet: [[0, h], [0, h]], fly: true, wing: -30 - 50 * Math.abs(Math.sin(TAU * p * 3)),
    crest: 1, beakOpen: 18 * bump(p, 0.05, 0.6), headRot: -10 + 10 * Math.sin(Math.PI * p), tail: 10 * Math.sin(TAU * p * 3), happy: p > 0.04 && p < 0.96 };
};
const C_ = (fn) => (p) => { VARIANT.id = 'C'; return pose(fn(p)); };
const B_ = (fn) => (p) => { VARIANT.id = 'C'; return pose({ ...fn(p), back: true }); };
const ground = (fn) => (p) => ({ ...fn(p), perch: false });
const TRAVEL = 2 * WALK_A * 2;          // Weg pro Schrittzyklus (zwei Schritte)

module.exports = { VARIANTS, VARIANT, LOOK, RARE, setLook, pose, TRAVEL,
  idle: C_(idleO), idleBack: B_(idleO), idleGround: C_(ground(idleO)), chatter: C_(chatterO), call: C_(chatterO), screech: C_(screechO), guard: C_(guardO),
  fly: C_(flyO), flyBack: B_(flyO), walk: C_(walkO), walkBack: B_(walkO), joy: C_(joyO),
  stand: { perch, chatter, fly },
  icon: () => { VARIANT.id = 'C'; return pose({ headRot: -6, tail: -4, crest: 0.4 }); },
  CELL: { CW: 70, CH: 96, FX: 32, FY: 68 } };
