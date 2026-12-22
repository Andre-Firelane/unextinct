// Donnervogel-Junge für die Aufzuchtstation (plan.md 7.0c; Andre, 22. Dezember 2026: Entwurf D aus thunderbirdbaby-entwuerfe.cjs,
// „Gesprenkelt“): sandfarben mit dunklen Tupfen, heller Hals, großer Kopf, kurzer Schnabel; gesprenkeltes Ei.
// Die Eltern-Figur (thunderbird.cjs) mit Küken-Maßen und -Farben über setLook, kleiner gezeichnet. Halbwüchsig: Maße und Farben
// halb zur Mutter, ohne Tupfen. Seltene Eltern: ihre Farben zu 60 % ins Küken, ganz in den Halbwüchsigen (wie vogeljunge.cjs).
// Nur Seitenansicht wie die Eltern: von hinten das gespiegelte Vorderbild. Namen wie in dodobaby.cjs (egg, baby*, teen*).
const { TAU, bump } = require('./rig.cjs');
const M = require('./thunderbird.cjs');
const { eggSvg } = require('./vogeljunge.cjs');
const mirror = (svg) => `<g transform="scale(-1 1)">${svg}</g>`;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('').toUpperCase();
const shift = (base, from, to, k) => '#' + hex(base).map((v, i) => Math.max(0, Math.min(255, Math.round(v + (hex(to)[i] - hex(from)[i]) * k))).toString(16).padStart(2, '0')).join('').toUpperCase();

const BABY = 0.42, TEEN = 0.7;
const EGG = { w: 11, h: 15, base: '#E2CDA4', dark: '#8A6A4A', spots: 12 };
const CHICK = {
  v: { w: 1.12, h: 1.15, neckW: [20, 14], hr: 13, bL: 11, bH: 10, hook: 1.5, eye: 3.2, legW: 7, shag: 7, speckle: true, headAt: [-24, -102] },
  c: { body: '#D8BC94', bodyD: '#B89C74', bodyL: '#E8D2AC', stripe: '#6E5440', neck: '#E6DCC8', neckD: '#CCC0AA', head: '#E6DCC8', beak: '#B8A890', beakD: '#968874' },
};
const A2 = M.VARIANTS[M.VARIANT.id];

let RID = null;
const rare = () => (RID ? M.RARE[RID].look : {});
// Küken: Maße und Tupfen fest; die Farbänderung der seltenen Eltern zu 60 %, ihre Merkmale (Kamm, Maske) kommen mit
const babyLook = () => {
  const R = rare(), c = { ...CHICK.c };
  for (const [k, x] of Object.entries(R.c || {})) {
    if (c[k] && A2.c[k] && A2.c[k] !== x) c[k] = shift(c[k], A2.c[k], x, 0.6);
    else if (!c[k] && k === 'eye') c[k] = x;
  }
  return { v: { ...(R.v || {}), ...CHICK.v }, c };
};
// halbwüchsig: Maße und Farben halb zwischen Küken und (seltener) Mutter, keine Tupfen
const teenLook = () => {
  const R = rare(), mom = { ...A2, ...(R.v || {}) }, momC = { ...A2.c, ...(R.c || {}) }, v = { ...(R.v || {}), speckle: false }, c = { ...(R.c || {}) };
  for (const [k, x] of Object.entries(CHICK.v)) {
    if (typeof x === 'number' && typeof mom[k] === 'number') v[k] = x + (mom[k] - x) * 0.5;
    else if (k === 'neckW') v[k] = x.map((n, i) => n + (mom.neckW[i] - n) * 0.5);
    else if (k === 'headAt') v[k] = [x[0] + (-28 - x[0]) * 0.5, x[1] + (-118 - x[1]) * 0.5];
  }
  for (const [k, x] of Object.entries(CHICK.c)) if (momC[k]) c[k] = mix(x, momC[k], 0.5);
  return { v, c };
};
const draw = (k, look, name, back = false) => (p) => {
  M.setLook(look());
  const svg = `<g transform="scale(${k})">${M[name](p)}</g>`;
  M.setLook({});
  return back ? mirror(svg) : svg;
};
const B = (n, back) => draw(BABY, babyLook, n, back), T = (n, back) => draw(TEEN, teenLook, n, back);
const egg = (p) => { const w = bump(p, 0.3, 0.75), a = 14 * w * Math.sin(TAU * 2 * (p - 0.3) / 0.45); return eggSvg(EGG, a); };

const FRAMES = { egg: 24, babyIdle: 48, babyWalk: 12, babyJoy: 24, babySleep: 48, babyIdleBack: 48, babyWalkBack: 12,
  teenIdle: 48, teenWalk: 12, teenJoy: 24, teenEat: 24, teenIdleBack: 48, teenWalkBack: 12 };
const RARE = Object.fromEntries(Object.entries(M.RARE).map(([id, v]) => [id, { tier: v.tier, size: v.size, name: v.name, say: v.say, look: { rare: id } }]));

module.exports = {
  SPECIES: 'thunderbird', ANIMS: FRAMES, FRAMES, RARE, LOOK: {}, setLook: (look) => { RID = look && look.rare ? look.rare : null; },
  TRAVEL: M.TRAVEL * TEEN, TRAVEL_CALF: M.TRAVEL * BABY, TEEN_SCALE: TEEN,
  egg, babyIdle: B('idle'), babyWalk: B('walk'), babyJoy: B('joy'), babySleep: B('sleep'), babyIdleBack: B('idle', true), babyWalkBack: B('walk', true),
  teenIdle: T('idle'), teenWalk: T('walk'), teenJoy: T('joy'), teenEat: T('peck'), teenIdleBack: T('idle', true), teenWalkBack: T('walk', true),
  CELL: { CW: 130, CH: 132, FX: 62, FY: 122 },   // halbwüchsig (0.7) ist das größte Bild: x -56 bis 63, y -118 bis 8
};
