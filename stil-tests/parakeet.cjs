// Paradiessittich (Psephotus pulcherrimus, Australien, ausgestorben um 1927; plan.md 6f „Die Samenspur“): Entwürfe A–D
// als Standbilder. Seitlich, Kopf links, Fußpunkt (0,0) am Boden. Kleiner, schlanker Bodenpapagei mit langem Schwanz:
// rote Stirn, dunkle Kappe, türkises Gesicht und Brust, brauner Rücken, roter Schulterfleck und roter Bauch.
// Schwarm aus 3–4 Vögeln, wohnt in einem Termitenhügel mit Loch, pickt Grassamen am Boden.
// Noch im Entwurf: VARIANT.id wählt; Animationen kommen nach der Auswahl.
const f = (v) => +(+v).toFixed(2);
const INK = '#2C3A44';

// face Gesicht/Brust, cap Kappe, front Stirnfleck, back Rücken, wing/wingD Flügel, patch Schulterfleck, belly Bauch,
// rump Bürzel, tail/tailL Schwanz, beak, leg; R Kopfradius, eye Augenradius, ring Augenring, tail Schwanzlänge,
// round Körper dicker, crest kleine Haube auf der Kappe
const VARIANTS = {
  A: { label: 'A  naturnah: rote Stirn, schwarze Kappe, türkise Brust, brauner Rücken, roter Bauch, langer Schwanz',
    face: '#3FB3A4', faceL: '#6CCBBE', cap: '#2E2A28', front: '#D2463A', back: '#8A6A48', backL: '#A2805A', wing: '#7A5C3E', wingD: '#5E4630',
    patch: '#D2463A', belly: '#D2463A', rump: '#4A8FB8', tail: '#4E7A8E', tailL: '#7FA6B4', beak: '#B8B2A6', beakD: '#8E887E', leg: '#8C8580',
    R: 5.4, eye: 1.1, ring: null, tailL_: 1.5, round: 1, crest: 0 },
  B: { label: 'B  knuffig: rund, großer Kopf, große Augen mit hellem Ring, kurzer Schwanz, kräftige Farben',
    face: '#45C2B2', faceL: '#7AD6CA', cap: '#33302C', front: '#E0503E', back: '#94704A', backL: '#AE8A5E', wing: '#84623F', wingD: '#664A30',
    patch: '#E0503E', belly: '#E0503E', rump: '#4C98C4', tail: '#4E84A0', tailL: '#86B2C4', beak: '#C2BCB0', beakD: '#968E84', leg: '#8C8580',
    R: 7, eye: 1.9, ring: '#F7EEDC', tailL_: 1.0, round: 1.18, crest: 0 },
  C: { label: 'C  Wüstentarn: ockerbrauner Rücken mit Schuppen, blasstürkise Brust, Stirn und Bauch lachsrot',
    face: '#8CC4AE', faceL: '#B6DCCB', cap: '#6A4E36', front: '#E07A5E', back: '#B88A54', backL: '#D0A46C', wing: '#A27646', wingD: '#7E5A34',
    patch: '#E07A5E', belly: '#E8846A', rump: '#7AA8B8', tail: '#8A7454', tailL: '#C2A27A', beak: '#C8C0B0', beakD: '#9A9284', leg: '#9A8E84',
    R: 5.6, eye: 1.3, ring: '#F2DFA8', tailL_: 1.45, round: 1, crest: 0, scales: true },
  D: { label: 'D  Juwel: fast ganz türkis, große rote Schulter, kleine schwarze Haube, blauer Schwanz mit weißer Spitze',
    face: '#36B2A8', faceL: '#62CAC0', cap: '#232022', front: '#D83A36', back: '#2E8E8C', backL: '#45A8A4', wing: '#23767A', wingD: '#1A5C60',
    patch: '#D83A36', belly: '#D83A36', rump: '#3E7CC4', tail: '#3E66A8', tailL: '#F4F0E6', beak: '#B8B2A6', beakD: '#8E887E', leg: '#8C8580',
    R: 5.8, eye: 1.4, ring: null, tailL_: 1.6, round: 1.05, crest: 1, bigPatch: true, tipBand: true },
};
const VARIANT = { id: 'A' };   // gewählt: A naturnah (Andre, 21. Dezember 2026)
// Aussehen seltener Varianten (parakeet-varianten-selten.cjs): überschreibt Werte der gewählten Gestalt A
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 21. Dezember 2026 (parakeet-varianten-selten.png)
const RARE = {
  S1: { tier: 'rare', name: { en: 'golden-breasted parakeet', de: 'Goldbrust-Sittich' }, say: { en: 'a golden-breasted parakeet', de: 'ein Goldbrust-Sittich' },
    look: { face: '#E8C23A', faceL: '#F4D86A' } },
  S4: { tier: 'rare', name: { en: 'sand parakeet', de: 'Sandsittich' }, say: { en: 'a sand parakeet', de: 'ein Sandsittich' },
    look: { face: '#E6DCC0', faceL: '#F4ECD8', back: '#C4A47A', backL: '#D8BC94', wing: '#B08E64', wingD: '#8E6E48', cap: '#7A5E44' } },
  E3: { tier: 'epic', name: { en: 'night parakeet', de: 'Nachtsittich' }, say: { en: 'a night parakeet', de: 'ein Nachtsittich' },
    look: { face: '#2E4A78', faceL: '#4A6698', back: '#232A3A', backL: '#2E3648', wing: '#1E2434', wingD: '#141824', cap: '#141824', front: '#F2C230', patch: '#F2C230', belly: '#F2C230', rump: '#3E5A98', tail: '#2E3648', tailL: '#F2C230' } },
  E4: { tier: 'epic', name: { en: 'rainbow parakeet', de: 'Regenbogen-Sittich' }, say: { en: 'a rainbow parakeet', de: 'ein Regenbogen-Sittich' },
    look: { face: '#F2C230', faceL: '#F8DA6A', back: '#4CA85A', backL: '#6CC27A', wing: '#3E9A4E', wingD: '#2E7A3C', cap: '#7A3EB0', front: '#E8503A', belly: '#F0862E', patch: '#E8503A', rump: '#3EA8D8', tail: '#3E66C4', tailL: '#9ACCF0' } },
};
const SIZE = 1.2;   // etwa bis Ivys Wade (parakeet-groesse.png); 1,6 war im Spiel zu groß neben dem Termitenhügel

// o: tilt (Grad, + = Kopf hoch), head (Kopfwinkel in der Welt, 0 = waagerecht, + = Schnabel hoch), headX (Kopf nach vorn), bob, wing (Grad, - = hoch), fly,
//    tail (Grad, + = runter), beakOpen, blink, happy, slim (0..1 angelegtes Gefieder), puff (0..1 aufgeplustert), feet [[dx, lift], [dx, lift]], noShadow
function pose(o = {}) {
  const v = V();
  o = { tilt: 30, head: 0, headX: 0, puff: 0, bob: 0, wing: 0, tail: 0, beakOpen: 0, slim: 0, feet: [[0, 0], [0, 0]], ...o };
  const ry = v.round * (1 - 0.16 * o.slim + 0.14 * o.puff), rx = v.round * (1 - 0.06 * o.slim + 0.05 * o.puff);
  const X = (x) => f(x * rx), Y = (y) => f(y * ry);
  const R = v.R;
  // Körper waagerecht gezeichnet (Kopf bei -x), dann um die Hüfte gekippt
  const body = `M${X(-12)} 0 C${X(-12)} ${Y(-5)} ${X(-6)} ${Y(-7)} 0 ${Y(-6.5)} C${X(5)} ${Y(-6)} ${X(9)} ${Y(-3)} ${X(10)} 0 C${X(9)} ${Y(3)} ${X(4)} ${Y(5.5)} ${X(-2)} ${Y(5.5)} C${X(-8)} ${Y(5.5)} ${X(-12)} ${Y(4)} ${X(-12)} 0 Z`;
  const breast = `M${X(-12)} 0 C${X(-12)} ${Y(4)} ${X(-8)} ${Y(5.5)} ${X(-2)} ${Y(5.5)} C${X(1)} ${Y(5.5)} ${X(3)} ${Y(4.6)} ${X(4)} ${Y(3.4)} C${X(0)} ${Y(1.6)} ${X(-6)} ${Y(-1)} ${X(-11)} ${Y(-3.4)} C${X(-11.8)} ${Y(-2)} ${X(-12)} ${Y(-1)} ${X(-12)} 0 Z`;
  const belly = `M${X(-3)} ${Y(5.5)} C${X(1)} ${Y(5.6)} ${X(5)} ${Y(4.2)} ${X(7.4)} ${Y(1.8)} C${X(4)} ${Y(1.4)} ${X(0)} ${Y(2.6)} ${X(-3)} ${Y(5.5)} Z`;
  const rump = `<path d="M${X(5)} ${Y(-5.4)} C${X(8)} ${Y(-4.4)} ${X(9.6)} ${Y(-2)} ${X(10)} 0 L${X(7)} ${Y(-1.6)} Z" fill="${v.rump}"/>`;
  const scales = v.scales ? [[-2, -4.6], [1.6, -4.8], [5, -3.4], [-0.4, -2.6], [3.4, -1.6]].map(([a, b]) =>
    `<path d="M${X(a - 1.4)} ${Y(b)} Q${X(a)} ${Y(b + 1.4)} ${X(a + 1.4)} ${Y(b)}" fill="none" stroke="${v.wingD}" stroke-width="0.6"/>`).join('') : '';
  // Flügel liegt auf dem Rücken, Spitze hinten; beim Fliegen um die Schulter hochgedreht
  const wingPath = (col, colD, patch) => `<path d="M${X(-7)} ${Y(-4)} C${X(-3)} ${Y(-7.6)} ${X(4)} ${Y(-7.2)} ${X(9)} ${Y(-4)} L${X(17)} ${Y(-1.4)} L${X(10)} ${Y(0.2)} L${X(9)} ${Y(1.4)} C${X(2)} ${Y(1.6)} ${X(-4)} ${Y(0.4)} ${X(-7)} ${Y(-4)} Z" fill="${col}"/>
    <path d="M${X(3)} ${Y(-1.6)} L${X(13)} ${Y(-1)} M${X(1)} ${Y(-0.2)} L${X(9.6)} ${Y(0.6)}" stroke="${colD}" stroke-width="0.7" stroke-linecap="round"/>
    ${patch ? `<path d="M${X(-6.4)} ${Y(-4)} C${X(-4)} ${Y(-6.4)} ${X(v.bigPatch ? 3 : 0)} ${Y(-6)} ${X(v.bigPatch ? 4 : 1)} ${Y(-3.6)} C${X(0)} ${Y(-2)} ${X(-4)} ${Y(-2)} ${X(-6.4)} ${Y(-4)} Z" fill="${v.patch}"/>` : ''}`;
  const sh = [X(-5), Y(-4)];
  const nearWing = `<g transform="rotate(${f(o.wing)} ${sh[0]} ${sh[1]})">${wingPath(v.wing, v.wingD, true)}</g>`;
  const farWing = o.fly ? `<g transform="translate(1.5 -1.5) rotate(${f(o.wing * 0.85 - 12)} ${sh[0]} ${sh[1]})">${wingPath(v.wingD, v.wingD, false)}</g>` : '';
  // Schwanz: lang und schmal, läuft spitz zu
  const tl = v.tailL_ * 16;
  const tail = `<g transform="rotate(${f(o.tail)} ${X(7)} ${Y(-1)})">
    <path d="M${X(6)} ${Y(-2.6)} L${X(9)} ${Y(-2)} L${f(X(8) + tl)} ${Y(0.4)} L${f(X(7.6) + tl)} ${Y(1.6)} L${X(8)} ${Y(1.8)} Z" fill="${v.tail}"/>
    <path d="M${X(8)} ${Y(-0.4)} L${f(X(8) + tl)} ${Y(0.6)} L${f(X(7.6) + tl)} ${Y(1.6)} L${X(8)} ${Y(1.8)} Z" fill="${v.wingD}" opacity="0.45"/>
    ${v.tipBand ? `<path d="M${f(X(8) + tl * 0.8)} ${Y(-0.2)} L${f(X(8) + tl)} ${Y(0.4)} L${f(X(7.6) + tl)} ${Y(1.6)} L${f(X(7.8) + tl * 0.8)} ${Y(1.8)} Z" fill="${v.tailL}"/>`
      : `<path d="M${f(X(8) + tl * 0.88)} ${Y(0.3)} L${f(X(8) + tl)} ${Y(0.4)} L${f(X(7.6) + tl)} ${Y(1.6)} L${f(X(7.8) + tl * 0.88)} ${Y(1.7)} Z" fill="${v.tailL}"/>`}</g>`;
  // Kopf
  const ex = -R * 0.22, ey = -R * 0.18;
  const eye = o.happy
    ? `<path d="M${f(ex - 1.6)} ${f(ey + 0.3)} Q${f(ex)} ${f(ey - 1.8)} ${f(ex + 1.6)} ${f(ey + 0.3)}" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>`
    : o.blink
    ? `<path d="M${f(ex - 1.6)} ${f(ey)} Q${f(ex)} ${f(ey + 1)} ${f(ex + 1.6)} ${f(ey)}" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linecap="round"/>`
    : (v.ring ? `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(v.eye + 0.9)}" fill="${v.ring}"/>` : '') +
      `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(v.eye)}" fill="${INK}"/><circle cx="${f(ex - v.eye * 0.35)}" cy="${f(ey - v.eye * 0.4)}" r="${f(Math.max(0.35, v.eye * 0.32))}" fill="#F7EEDC"/>`;
  let crest = '';
  if (v.crest) for (let i = 0; i < 3; i++) {
    const bx = R * (0.05 + i * 0.28), by = -R * (0.92 - i * 0.12), a = (-150 + i * 16 - 20 * o.slim) * Math.PI / 180, L = 3.2 - i * 0.5;
    const tx = bx - Math.cos(a) * L, ty = by + Math.sin(a) * L, nx = 0.7, ny = 0.7;
    crest += `<path d="M${f(bx - nx)} ${f(by + 0.3)} L${f(tx)} ${f(ty)} L${f(bx + nx)} ${f(by + ny)} Z" fill="${v.cap}"/>`;
  }
  const bk = 1;
  const beak = `<g transform="translate(${f(-R * 0.92)} ${f(R * 0.05)}) scale(${bk})">
    <g transform="rotate(${f(-o.beakOpen)} 0 0.8)"><path d="M0.4 0.6 C-1 0.6 -2.2 1.2 -2.4 2.4 C-1.4 2.8 -0.2 2.6 0.6 1.8 Z" fill="${v.beakD}"/></g>
    <path d="M0.6 -1.8 C-1.8 -2 -3.4 -0.6 -3.4 1.4 C-3.4 2.4 -3 3 -2.4 3.2 C-2.6 2.2 -2 1.2 -0.6 1 L0.8 1 Z" fill="${v.beak}"/></g>`;
  const head = `<g transform="translate(${X(-11.4 + o.headX)} ${Y(-5.4)}) rotate(${f(o.head - o.tilt)})">
    ${crest}
    <circle cx="0" cy="0" r="${f(R)}" fill="${v.face}"/>
    <path d="M${f(-R)} ${f(R * 0.1)} A${f(R)} ${f(R)} 0 0 1 ${f(-R * 0.3)} ${f(-R * 0.95)} C${f(-R * 0.6)} ${f(-R * 0.4)} ${f(-R * 0.75)} ${f(0)} ${f(-R * 0.6)} ${f(R * 0.5)} Z" fill="${v.faceL}" opacity="0.6"/>
    <path d="M${f(-R * 0.5)} ${f(-R * 0.87)} A${f(R)} ${f(R)} 0 0 1 ${f(R * 0.98)} ${f(R * 0.2)} C${f(R * 0.5)} ${f(-R * 0.2)} ${f(0)} ${f(-R * 0.55)} ${f(-R * 0.5)} ${f(-R * 0.87)} Z" fill="${v.cap}"/>
    <path d="M${f(-R * 0.97)} ${f(-R * 0.25)} A${f(R)} ${f(R)} 0 0 1 ${f(-R * 0.5)} ${f(-R * 0.87)} C${f(-R * 0.45)} ${f(-R * 0.55)} ${f(-R * 0.6)} ${f(-R * 0.3)} ${f(-R * 0.97)} ${f(-R * 0.25)} Z" fill="${v.front}"/>
    ${beak}${eye}</g>`;
  // Beine: kurz, grau, Zehen flach am Boden (Fußpunkt 0,0); Hüfte über dem Boden
  const hipY = -7 + o.bob;
  const leg = (x0, col, [dx, lift]) => { const x = x0 + dx, y = -lift;
    return `<path d="M${f(x0 - 0.9)} ${f(hipY + 2)} L${f(x0 + 0.9)} ${f(hipY + 2)} L${f(x + 0.7)} ${f(y - 0.6)} L${f(x - 0.7)} ${f(y - 0.6)} Z" fill="${col}"/>
      <path d="M${f(x)} ${f(y - 0.5)} L${f(x - 3)} ${f(y)} M${f(x)} ${f(y - 0.5)} L${f(x + 2.4)} ${f(y)}" stroke="${col}" stroke-width="1" stroke-linecap="round"/>`; };
  return `<g>
    ${o.fly || o.noShadow ? '' : `<ellipse cx="2" cy="0" rx="10" ry="2.6" fill="${INK}" opacity="0.16"/>`}
    ${o.fly ? '' : leg(1.4, '#7A7470', o.feet[1]) + leg(-1.2, v.leg, o.feet[0])}
    <g transform="translate(0 ${f(hipY)}) rotate(${f(o.tilt)})">
      ${farWing}${tail}
      <path d="${body}" fill="${v.back}"/>
      <path d="${breast}" fill="${v.face}"/>
      <path d="${belly}" fill="${v.belly}"/>
      ${rump}${scales}
      ${nearWing}
      ${head}
    </g></g>`;
}

// Standbilder für die Entwürfe
const POSES = {
  stand: () => pose({}),
  peck: () => pose({ tilt: 4, head: -50, headX: -1, tail: -8 }),
  drink: () => pose({ tilt: -10, head: -60, headX: -1.5, tail: -14 }),
  freeze: () => pose({ tilt: 50, head: 8, slim: 1, tail: 4 }),
  whistle: () => pose({ fly: true, tilt: 14, head: 14, wing: -105, tail: 8, beakOpen: 22 }),
  fly: () => pose({ fly: true, tilt: 8, head: 2, wing: -70, tail: 4 }),
  joy: () => pose({ tilt: 34, head: 16, wing: -55, fly: true, happy: true, beakOpen: 16, tail: -10 }),
};

// ---------- Bewegungen (Entwurf A, im Spiel SIZE-fach) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const blink = (p, ...at) => at.some((a) => p > a && p < a + 0.035);
const S_ = (o) => `<g transform="scale(${SIZE})">${pose(o)}</g>`;
// kurze, schnelle Trippelschritte; ein Fuß steht, während der andere nach vorn schwingt
const STEP_A = 2.2;
const feet = (p) => { const a = TAU * p, ft = (q) => [-STEP_A * Math.cos(a + q), 1.6 * Math.max(0, Math.sin(a + q))]; return [ft(0), ft(Math.PI)]; };

// stehen (48): atmet, legt den Kopf schief (schaut mit einem Auge zum Boden), Schwanz wippt einmal, blinzelt
const idle = (p) => S_({ bob: 0.25 * Math.sin(TAU * p * 2), head: -18 * bump(p, 0.2, 0.5) + 6 * bump(p, 0.62, 0.76), tail: -6 * bump(p, 0.8, 0.9), blink: blink(p, 0.1, 0.66) });
// laufen (12): trippelt, Körper wippt, Kopf nickt
const walk = (p) => S_({ feet: feet(p), tilt: 24 + 3 * Math.sin(TAU * p * 2), bob: -0.5 * Math.abs(Math.sin(TAU * p)), head: -4 + 4 * Math.sin(TAU * p * 2), tail: -3 * Math.sin(TAU * p * 2) });
// Körner picken (24): Kopf zweimal zum Boden, knabbert (Schnabel auf und zu), Schwanz hebt sich dabei
const eat = (p) => { const d = Math.max(bump(p, 0.02, 0.42), bump(p, 0.5, 0.9));
  return S_({ tilt: 30 - 26 * d, head: -50 * d, headX: -1 * d, tail: -8 * d, beakOpen: 14 * d * Math.max(0, Math.sin(TAU * p * 8)), blink: blink(p, 0.45) }); };
// trinken (24): Kopf ins Wasser, nippt, hebt den Kopf zum Schlucken
const drink = (p) => { const d = Math.max(bump(p, 0, 0.55), 0);
  return S_({ tilt: 30 - 40 * d, head: -60 * d + 18 * bump(p, 0.62, 0.92), headX: -1.5 * d, tail: -14 * d, beakOpen: 10 * bump(p, 0.66, 0.86) }); };
// Alarm (24, erstarrt): schlank und aufrecht, Kopf hoch, nur der Schwanz zuckt
const alarm = (p) => S_({ tilt: 50, head: 8, slim: 1, tail: 4 + 6 * bump(p, 0.4, 0.5), blink: false });
// fliegen (12): schneller Flügelschlag, Schwanz gerade nach hinten, ohne Beine
const fly = (p) => { const w = Math.sin(TAU * p); return S_({ fly: true, tilt: 8, bob: 1.2 * w, head: 2 - 2 * w, wing: -60 - 60 * w, tail: 4 + 2 * w }); };
// Ruf/Pfiff (24): reckt sich, Schnabel auf, zwei kurze Pfiffe (Kopf ruckt)
const call = (p) => { const k = bump(p, 0.05, 0.95), q = Math.max(bump(p, 0.15, 0.4), bump(p, 0.55, 0.8));
  return S_({ tilt: 30 + 14 * k, head: 10 * k + 8 * q, beakOpen: 26 * q, bob: -0.6 * q, tail: 4 * q }); };
// Freude (24): zwei Hüpfer mit Flügelflattern, Augen lachen
const joy = (p) => { const h = 5 * bump(p, 0, 0.45) + 3.5 * bump(p, 0.5, 0.92);
  return S_({ bob: -h, feet: [[0, h], [0, h]], tilt: 34, head: 14, wing: -40 - 40 * Math.abs(Math.sin(TAU * p * 3)), fly: h > 0.5, happy: p > 0.03 && p < 0.97, beakOpen: 14 * bump(p, 0.05, 0.6), tail: -8 * Math.sin(TAU * p * 3) }); };
// schlafen (48): aufgeplustert, Kopf eingezogen, Augen zu, atmet
const sleep = (p) => S_({ puff: 1, tilt: 16, head: -12, headX: 2.2, bob: 1.4 + 0.25 * Math.sin(TAU * p), blink: true, tail: 6 });

const ANIMS = { idle, walk, eat, drink, alarm, fly, call, joy, sleep };
const N = { idle: 48, walk: 12, eat: 24, drink: 24, alarm: 24, fly: 12, call: 24, joy: 24, sleep: 48 };
const CELL = { CW: 84, CH: 90, FX: 30, FY: 55 };
const TRAVEL = 4 * STEP_A * SIZE;   // zwei Schritte je Zyklus

module.exports = { VARIANTS, VARIANT, RARE, LOOK, setLook, SIZE, pose, POSES, ...ANIMS, ANIMS, N, CELL, TRAVEL };
