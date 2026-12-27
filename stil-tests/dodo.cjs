// Dodo schräg von vorn (Blick nach links): eine Pose-Funktion, dazu Laufen und Ruhe.
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL, ik, bone } = require('./rig.cjs');

const WALK = { A: 5.5, STANCE: 0.55, LIFT: 3.6, TILT: -28 };
const DIR = [1, -0.5];                 // Fuß schiebt in der Standphase nach hinten
const cycle = footCycle(WALK);

// Aussehen (Varianten, siehe dodo-varianten.cjs): Farben überschreiben C, dazu Formteile.
// colors: dodo, dodoD, dodoL, wing, beak, hook, face, ochre, ochreD, tail, tailD; crest: Federschopf auf dem Kopf;
// tail: 'big' (langer Federbusch) oder 'curl' (eingerollte Schmuckfedern); spots: helle Sprenkel; spot: deren Farbe
const LOOK = {};
// Varianten im Spiel (plan.md 5.9, gewählt 4. Dezember 2026). tier: rare | epic; size: Größenfaktor im Spiel;
// say: Name mit unbestimmtem Artikel für den Funk.
// Je Variante baut tools/build-art.cjs eigene Bögen (dodoS1-walk …), das Spiel würfelt sie beim Erscheinen aus.
const VARIANTS = {
  S1: { tier: 'rare', name: { en: 'brown dodo', de: 'brauner Dodo' }, say: { en: 'a brown dodo', de: 'ein brauner Dodo' },
    look: { colors: { dodo: '#8F7B67', dodoD: '#6F5D4C', dodoL: '#A99581', wing: '#5D4C3D', tail: '#DDB880', tailD: '#B9935E' } } },
  S2: { tier: 'rare', name: { en: 'speckled dodo', de: 'gesprenkelter Dodo' }, say: { en: 'a speckled dodo', de: 'ein gesprenkelter Dodo' },
    look: { spots: true, colors: { spot: '#DCE5EC' } } },
  E1: { tier: 'epic', name: { en: 'white dodo', de: 'weißer Dodo' }, say: { en: 'a white dodo', de: 'ein weißer Dodo' },
    look: { tail: 'big', crest: 'small', colors: { dodo: '#E6E2D8', dodoD: '#C8C1B3', dodoL: '#F6F3EC', wing: '#B9B2A4',
      tail: '#FFFFFF', tailD: '#E4DDCE', face: '#F3E7D3', crest: '#FFFFFF', crestD: '#DDD6C7' } } },
  E4: { tier: 'epic', size: 1.15, name: { en: 'king dodo', de: 'Königs-Dodo' }, say: { en: 'a king dodo', de: 'ein Königs-Dodo' },
    look: { tail: 'big', crest: 'big', colors: { dodo: '#3E4650', dodoD: '#2C333C', dodoL: '#56606B', wing: '#262C34',
      tail: '#FFFFFF', tailD: '#DDD8CE', crest: '#FFFFFF', crestD: '#D6D0C4', face: '#D4CBB8' } } },
};
// Aussehen setzen (leer = normaler Dodo)
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const col = () => ({ tail: C.cream, tailD: C.creamD, ...C, ...(LOOK.colors || {}) });
const TRAVEL = (2 * WALK.A) / WALK.STANCE;

const FOOT = 'M3 0.5 L1.5 -1.5 L-3.5 -1.8 L-8.5 -3 L-9 -1.8 L-4.5 -0.4 L-11 0.6 L-10.8 2 L-4.5 1.8 L-8.5 3.8 L-7.4 4.6 L-2.5 2.6 L2.2 2.4 Z';
function leg(c, hip, base, colLeg, colThigh) {
  const ankle = [base[0] + DIR[0] * c.u, base[1] + DIR[1] * c.u - c.lift];
  const knee = ik(hip, ankle, 6, 8.5, +1);
  return bone(hip, knee, 7.5, 5.5, colThigh) +
    `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="2.6" fill="${colLeg}"/>` +
    bone(knee, ankle, 5, 4, colLeg) +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)})"><path d="${FOOT}" fill="${colLeg}"/></g>`;
}

// Schnabel, optional geöffnet (Unterschnabel klappt um das Gelenk nach unten)
const BEAK_FILL_ = () => `<rect x="-34" y="-58" width="30" height="20" fill="${col().beak}"/><path d="M-34 -58 L-24 -58 C-26 -52 -26 -47 -25 -38 L-34 -38 Z" fill="${col().hook}"/>`;
function beak(open) {
  const BEAK_FILL = BEAK_FILL_();
  if (open < 0.5) return `<g clip-path="url(#dfBeak)">${BEAK_FILL}</g>
      <path d="M-25 -45.5 C-20 -45 -14 -45 -8 -45.5" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  const a = -open * Math.PI / 180, hx = -8, hy = -45.5;
  const tip = [hx - 17 * Math.cos(a), hy - 17 * Math.sin(a)];
  return `<path d="M${hx} ${hy} L-25 -45.5 L${f(tip[0])} ${f(tip[1])} Z" fill="#7A3E36"/>
      <g clip-path="url(#dfBeak)"><g clip-path="url(#beakUp)">${BEAK_FILL}</g></g>
      <g transform="rotate(${f(-open)} ${hx} ${hy})"><g clip-path="url(#dfBeak)"><g clip-path="url(#beakLow)">${BEAK_FILL}</g></g></g>`;
}

// Schwanzbüschel (vorn): normal zwei helle Federn; 'big' ein langer Busch aus vier Federn; 'curl' eingerollte Schmuckfedern
function tailFront(c) {
  if (LOOK.tail === 'big') return `
      <path d="M15 -32 C18 -46 28 -52 33 -49 C26 -46 22 -40 19 -30 Z" fill="${c.tailD}"/>
      <path d="M16 -30 C22 -42 34 -46 38 -41 C30 -40 24 -35 20 -28 Z" fill="${c.tail}"/>
      <path d="M18 -26 C27 -34 39 -33 40 -28 C32 -29 26 -26 21 -22 Z" fill="${c.tail}"/>
      <path d="M18 -23 C26 -26 35 -22 34 -18 C28 -21 24 -21 20 -19 Z" fill="${c.tailD}"/>`;
  if (LOOK.tail === 'curl') return `
      <path d="M16 -30 C20 -44 32 -50 37 -44 C40 -40 37 -35 33 -36 C34 -39 33 -42 30 -42 C25 -41 22 -35 20 -28 Z" fill="${c.tail}"/>
      <path d="M18 -25 C26 -34 38 -34 40 -28 C41 -24 38 -21 35 -23 C36 -26 34 -28 31 -28 C27 -27 24 -24 21 -21 Z" fill="${c.tailD}"/>
      <path d="M17 -28 C19 -38 25 -42 28 -40 C24 -38 21 -34 20 -27 Z" fill="${c.tail}"/>`;
  return `
      <path d="M16 -30 C22 -40 30 -42 32 -38 C26 -38 22 -34 20 -28 Z" fill="${c.tail}"/>
      <path d="M18 -25 C26 -32 34 -30 34 -26 C28 -27 24 -24 21 -21 Z" fill="${c.tail}"/>`;
}
// Federschopf hinten auf dem Kopf: drei weiche, nach hinten gebogene Federn ('small' oder 'big')
function crest(c) {
  const k = LOOK.crest === 'big' ? 1.5 : 1;
  const fe = (bx, by, dx, dy, w, fill) => {
    const len = Math.hypot(dx, dy), px = -dy / len, py = dx / len;
    const tx = bx + dx * k, ty = by + dy * k, mx = bx + dx * k * 0.55 + 2 * k, my = by + dy * k * 0.55;
    return `<path d="M${f(bx - px * w / 2)} ${f(by - py * w / 2)} Q${f(mx - px * w * 0.8)} ${f(my - py * w * 0.8)} ${f(tx)} ${f(ty)} Q${f(mx + px * w * 0.8)} ${f(my + py * w * 0.8)} ${f(bx + px * w / 2)} ${f(by + py * w / 2)} Z" fill="${fill}"/>`;
  };
  const L = c.crest || c.dodoL, Dk = c.crestD || c.dodoD;
  return fe(-1, -53, 9, -5, 4.5, Dk) + fe(-7, -56, 1, -9, 5, Dk) + fe(-4, -56, 5, -8, 5.5, L);
}
// helle Sprenkel auf Brust und Rücken (feste Stellen, springen also nicht beim Laufen)
const SPOTS = [[-10, -34, 1.6], [-6, -29, 1.3], [-12, -24, 1.4], [-3, -36, 1.2], [2, -31, 1.5], [8, -37, 1.3], [12, -31, 1.4],
  [5, -24, 1.2], [-7, -18, 1.3], [15, -24, 1.1], [0, -19, 1.2], [-14, -30, 1.1]];

// o: bob, roll, near/far (Fußzustand), head [x,y], headRot, tail, wing, blink, happy, beakOpen
function pose(o) {
  const c = col();
  const eye = o.happy
    ? `<path d="M-11.6 -50 Q-9 -53.4 -6.4 -50" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`
    : o.blink
    ? `<path d="M-11.4 -50.6 Q-9 -49.2 -6.6 -50.6" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`
    : `<circle cx="-9" cy="-51" r="2.4" fill="${C.cream}"/><circle cx="-8.6" cy="-50.8" r="1.5" fill="${C.ink}"/><circle class="eyeM" cx="-9" cy="-51" r="0" data-r="2.4"/>`;   // eyeM: Augenmarke für build-art
  return `
  <ellipse cx="0" cy="0" rx="${f(20 + o.bob)}" ry="6.4" fill="${C.ink}" opacity="0.16"/>
  ${leg(o.far, [6, -15.5 + o.bob], [6.5, -3.5], c.ochreD, c.dodoD)}
  ${leg(o.near, [-4, -15 + o.bob], [-4.5, -2.5], c.ochre, c.dodo)}
  <g transform="translate(0 ${f(o.bob)}) rotate(${f(o.roll)} 0 -8)">
    <g transform="rotate(${f(o.tail)} 17 -27)">${tailFront(c)}</g>
    <use href="#dfBody" fill="${c.dodo}"/>
    <g clip-path="url(#dfClip)">
      <path d="M-20 -15 C-4 -6 14 -10 26 -26 L30 0 L-20 0 Z" fill="${c.dodoD}"/>
      <path d="M-20 -40 C-12 -34 -12 -20 -4 -7 L-24 -7 Z" fill="${c.dodoL}"/>
      ${LOOK.spots ? SPOTS.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${f(r * 1.35)}" ry="${f(r * 1.1)}" fill="${c.spot}"/>`).join('') : ''}
    </g>
    <g transform="rotate(${f(o.wing)} 7 -33)">
      <path d="M6 -34 C14 -36 21 -31 22 -24 L19 -25 L18 -21 L15 -24 L13 -20 L11 -24 C9 -27 7 -30 6 -34 Z" fill="${c.wing}"/>
    </g>
    <g transform="translate(${f(o.head[0])} ${f(o.head[1])}) rotate(${f(o.headRot)} -4 -34)${o.turn ? ' translate(-8 0) scale(-1 1)' : ''}">
      ${LOOK.crest ? crest(c) : ''}
      <path d="M-18 -44 C-20 -54 -12 -60 -5 -58 C2 -56 3 -48 0 -42 C-2 -38 -1 -35 2 -32 L-12 -28 C-15 -33 -18 -38 -18 -44 Z" fill="${c.dodo}"/>
      <path d="M-18 -44 C-17 -38 -14 -33 -12 -28 L-9 -29 C-12 -34 -14 -39 -15 -45 Z" fill="${c.dodoL}"/>
      <ellipse cx="-10" cy="-50" rx="6.5" ry="5.5" fill="${c.face}"/>
      ${beak(o.beakOpen || 0)}
      ${eye}
    </g>
  </g>`;
}

function walk(p) {
  return pose({
    bob: -1.1 * Math.abs(Math.sin(TAU * p + 0.4)),
    roll: 3 * Math.sin(TAU * p),
    near: cycle(p), far: cycle(p + 0.5),
    head: [-1.3 * Math.cos(2 * TAU * p), 0], headRot: 0,
    tail: 7 * Math.sin(TAU * p + 1.2),
    wing: -6 * Math.abs(Math.sin(TAU * p + 0.6)),
    blink: false,
  });
}

// Ruhe: atmen, Kopf neugierig schief legen, zweimal zum Boden nicken, blinzeln, Büschel schütteln
function idle(p, turn = false) {   // turn: schaut zurück (Kopf gespiegelt, neues Fangsystem)
  const breath = Math.sin(TAU * p);
  const shake = bump(p, 0.88, 1.0);
  return pose({
    bob: -0.5 * (0.5 + 0.5 * breath),
    roll: 0,
    near: STILL, far: STILL,
    head: [-0.6 * bump(p, 0.62, 0.84), 2.4 * (bump(p, 0.64, 0.73) + bump(p, 0.74, 0.83))],
    headRot: -9 * bump(p, 0.3, 0.58),
    tail: 2 * breath + 12 * shake * Math.sin(TAU * 3 * (p - 0.88) / 0.12),
    wing: -1.5 * (0.5 + 0.5 * breath) - 7 * shake,
    blink: p >= 0.15 && p < 0.19, turn,
  });
}
const idleLook = (p) => idle(p, true);

// Rufen (einmal, 24 Bilder): Kopf hoch, Schnabel auf und vibrierend, Körper streckt sich
function call(p) {
  const env = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return pose({
    bob: -1.2 * env, roll: 0, near: STILL, far: STILL,
    head: [0, 0], headRot: 15 * env,
    beakOpen: 24 * env * (0.75 + 0.25 * Math.sin(TAU * p * 5)),
    tail: 8 * env, wing: -5 * env, blink: false,
  });
}
// Fang-Moment (einmal, 24 Bilder): großer und kleiner Freudensprung, Flügel flattern, Augen zugekniffen, Antwortruf
function joy(p) {
  const h = p < 0.5 ? 8 * Math.sin(Math.PI * p / 0.5) : (p > 0.55 && p < 0.9 ? 4 * Math.sin(Math.PI * (p - 0.55) / 0.35) : 0);
  const air = { u: 0, lift: h * 0.5, tilt: -24 * h / 8 };
  return pose({
    bob: -h, roll: 0, near: air, far: air,
    head: [0, 0], headRot: 10 * Math.sin(Math.PI * p),
    beakOpen: 18 * bump(p, 0.1, 0.6),
    tail: 16 * Math.sin(TAU * p * 3), wing: -26 * Math.abs(Math.sin(TAU * p * 3)),
    blink: false, happy: p > 0.05 && p < 0.95,
  });
}

// Fressen (Schleife, 24 Bilder): pickt zweimal schnell nach der Frucht vor ihm (Kopf runter, Schnabel kurz auf), Schwanz wippt
function eat(p) {
  const pk = Math.max(bump(p, 0.05, 0.4), bump(p, 0.5, 0.85));
  return pose({
    bob: 0.6 * pk, roll: 4 * pk, near: STILL, far: STILL,
    head: [-3 * pk, 11 * pk], headRot: -34 * pk,
    beakOpen: 12 * bump(p, 0.12, 0.3) + 12 * bump(p, 0.57, 0.75),
    tail: 5 * Math.sin(TAU * p * 2), wing: -2, blink: false,
  });
}

// ---- Rückansicht: schräg von hinten, Blick nach oben rechts (weg vom Betrachter) ----
// Körper von hinten (keine Bauchfläche), Fersen zum Betrachter, Kopf nach rechts oben weggedreht (nur Hinterkopf und
// Schnabel), Schwanzbüschel hinten unten links, Flügel auf der nahen linken Seite.
const DIR_B = [-1, 0.5];               // Fuß schiebt in der Standphase nach hinten = zum Betrachter (unten links)
const cycleB = footCycle({ ...WALK, TILT: 26 });
// Fuß von hinten: Ferse zum Betrachter, Zehen zeigen nach oben rechts (weg)
const FOOT_B = 'M-2.5 0 L2 -0.8 L6.5 -3 L7.5 -1.8 L4 1.2 L-1 2.4 L-3.5 1.6 Z M-1 1.4 L-4.8 3.2 L-0.6 2.8 Z';
function legB(c, hip, base, colLeg, colThigh) {
  const ankle = [base[0] + DIR_B[0] * c.u, base[1] + DIR_B[1] * c.u - c.lift];
  const knee = ik(hip, ankle, 6, 8.5, -1);
  return bone(hip, knee, 7.5, 5.5, colThigh) +
    `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="2.6" fill="${colLeg}"/>` +
    bone(knee, ankle, 5, 4, colLeg) +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)})"><path d="${FOOT_B}" fill="${colLeg}"/></g>`;
}
// Schwanzbüschel von hinten (unten links); 'big': länger, mit zwei Federn mehr
function tailBack(c) {
  const base = `
      <path d="M-4 -27 C-10 -37 -19 -40 -22 -36 C-15 -36 -11 -32 -8 -25 Z" fill="${c.tailD}"/>
      <path d="M-1 -27 C1 -39 8 -44 12 -41 C6 -39 4 -34 3 -26 Z" fill="${c.tailD}"/>
      <path d="M-3 -26 C-8 -38 -4 -48 1 -48 C-2 -42 -1 -35 1 -26 Z" fill="${c.tail}"/>`;
  if (LOOK.tail !== 'big') return base;
  return `<g transform="translate(-2 -26) scale(1.15) translate(2 26)">
      <path d="M-5 -26 C-12 -31 -19 -32 -21 -28 C-15 -29 -11 -27 -8 -24 Z" fill="${c.tailD}"/>
      <path d="M0 -27 C4 -35 10 -38 12 -35 C8 -34 5 -31 3 -25 Z" fill="${c.tail}"/>
      ${base}</g>`;
}
// Federschopf von hinten: oben auf dem Hinterkopf, nach hinten (links) gebogen
function crestBack(c) {
  const k = LOOK.crest === 'big' ? 1.5 : 1;
  const fe = (bx, by, dx, dy, w, fill) => {
    const len = Math.hypot(dx, dy), px = -dy / len, py = dx / len;
    const tx = bx + dx * k, ty = by + dy * k, mx = bx + dx * k * 0.55 - 2 * k, my = by + dy * k * 0.55;
    return `<path d="M${f(bx - px * w / 2)} ${f(by - py * w / 2)} Q${f(mx - px * w * 0.8)} ${f(my - py * w * 0.8)} ${f(tx)} ${f(ty)} Q${f(mx + px * w * 0.8)} ${f(my + py * w * 0.8)} ${f(bx + px * w / 2)} ${f(by + py * w / 2)} Z" fill="${fill}"/>`;
  };
  const L = c.crest || c.dodoL, Dk = c.crestD || c.dodoD;
  return fe(6, -54, -9, -5, 4.5, Dk) + fe(12, -58, -1, -9, 5, Dk) + fe(9, -57, -5, -8, 5.5, L);
}
const SPOTS_B = [[-14, -34, 1.6], [-8, -38, 1.3], [-2, -33, 1.5], [5, -39, 1.3], [10, -31, 1.4], [-10, -25, 1.4], [2, -24, 1.3],
  [15, -24, 1.2], [-17, -22, 1.2], [-4, -17, 1.2], [8, -18, 1.3], [17, -35, 1.1]];

// o: bob, roll, near/far, head [x,y], headRot, tail, wing
function poseBack(o) {
  const c = col();
  return `
  <ellipse cx="0" cy="0" rx="${f(20 + o.bob)}" ry="6.4" fill="${C.ink}" opacity="0.16"/>
  ${legB(o.far, [6, -15 + o.bob], [6.5, -4], c.ochreD, c.dodoD)}
  ${legB(o.near, [-5, -14 + o.bob], [-5.5, -2], c.ochre, c.dodo)}
  <g transform="translate(0 ${f(o.bob)}) rotate(${f(o.roll)} 0 -8)">
    <g transform="translate(${f(o.head[0] + 5)} ${f(o.head[1] + 1)}) rotate(${f(o.headRot + 8)} 9 -40)">
      ${LOOK.crest ? crestBack(c) : ''}
      <path d="M14 -56 C19 -58 25 -56 27 -52 C28 -49 27 -47 25 -46 C24 -49 22 -50 19 -50 Z" fill="${c.beak}"/>
      <path d="M24 -55 C27 -54 28 -51 27.5 -48 C27 -46.5 26 -46 25 -46 C25.5 -49 25 -52 24 -55 Z" fill="${c.hook}"/>
      <path d="M3 -38 C1 -47 4 -57 11 -59 C18 -61 22 -55 21 -49 C20 -45 17 -42 16 -37 Z" fill="${c.dodo}"/>
      <path d="M18.5 -54 C21 -54 22 -51 21 -48 C20 -47.5 19 -48 18.5 -50 Z" fill="${c.face}"/>
      <path d="M4 -40 C2 -48 6 -56 11 -58 C7 -54 6 -47 8 -40 Z" fill="${c.dodoL}"/>
    </g>
    <use href="#dbBody" fill="${c.dodo}"/>
    <g clip-path="url(#dbClip)">
      <path d="M-24 -14 C-6 -5 14 -10 26 -28 L30 0 L-24 0 Z" fill="${c.dodoD}"/>
      <path d="M-24 -40 C-16 -34 -16 -22 -10 -8 L-26 -8 Z" fill="${c.dodoL}"/>
      ${LOOK.spots ? SPOTS_B.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${f(r * 1.35)}" ry="${f(r * 1.1)}" fill="${c.spot}"/>`).join('') : ''}
    </g>
    <path d="M14 -40 C21 -36 23 -26 20 -14 C18 -20 16 -30 14 -40 Z" fill="${c.dodoD}"/>
    <g transform="rotate(${f(-o.wing)} -13 -35)">
      <path d="M-13 -36 C-20 -35 -23 -29 -22 -21 L-19.5 -23 L-18 -19 L-15.5 -22.5 L-13 -18.5 L-12.5 -24 C-12 -28 -12 -32 -13 -36 Z" fill="${c.wing}"/>
    </g>
    <g transform="translate(-7 5) rotate(${f(o.tail - 28)} -2 -26)">${tailBack(c)}</g>
  </g>`;
}
function walkBack(p) {
  return poseBack({
    bob: -1.1 * Math.abs(Math.sin(TAU * p + 0.4)),
    roll: -3 * Math.sin(TAU * p),
    near: cycleB(p), far: cycleB(p + 0.5),
    head: [1.2 * Math.cos(2 * TAU * p), -0.6 * Math.cos(2 * TAU * p)], headRot: 0,
    tail: 8 * Math.sin(TAU * p + 1.2),
    wing: 5 * Math.abs(Math.sin(TAU * p + 0.6)),
  });
}
function idleBack(p) {
  const breath = Math.sin(TAU * p);
  const shake = bump(p, 0.88, 1.0);
  return poseBack({
    bob: -0.5 * (0.5 + 0.5 * breath),
    roll: 0,
    near: STILL, far: STILL,
    head: [1.2 * (bump(p, 0.64, 0.73) + bump(p, 0.74, 0.83)), 2 * (bump(p, 0.64, 0.73) + bump(p, 0.74, 0.83))],
    headRot: 8 * bump(p, 0.3, 0.58),
    tail: 2 * breath + 12 * shake * Math.sin(TAU * 3 * (p - 0.88) / 0.12),
    wing: 1.5 * (0.5 + 0.5 * breath) + 6 * shake,
  });
}

module.exports = { LOOK, RARE: VARIANTS, setLook, pose, walk, idle, idleLook, call, joy, eat, poseBack, walkBack, idleBack, TRAVEL, DIR, DIR_B, CELL: { CW: 96, CH: 92, FX: 46, FY: 82 } };
