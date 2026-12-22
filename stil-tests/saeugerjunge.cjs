// Junge der kleinen Säuger für die Aufzuchtstation (plan.md 7.0c, Entwürfe in jungtiere-entwuerfe.cjs, Andre 12. Dezember 2026:
// „passen alle“): Katta-Riese, Flughund, Pfeifhase. Kein Ei: das Junge liegt gleich in der Babybox. Eltern-Figur mit großem
// Kopf, großen Augen und kurzer Schnauze (Proportionen über setLook), kleiner gezeichnet; Namen wie in dodobaby.cjs (baby*, teen*).
// Flughund am Boden: Sitzhaltung der Eltern (ground), Laufen = Krabbeln mit kleinen Hüpfern. Flughund und Pfeifhase haben keine
// Rückansicht: dort das gespiegelte Vorderbild. Seltene Eltern geben ihr Aussehen ganz weiter.
// module.exports = { lemurbaby, flyingfoxbaby, pikababy } (für build-art).
const { TAU, f, bump } = require('./rig.cjs');
const mirror = (svg) => `<g transform="scale(-1 1)">${svg}</g>`;

const FF = require('./flyingfox.cjs');
const ffG = (o) => `<g transform="scale(${FF.SIZE})">${FF.ground({ fruit: false, ...o })}</g>`;
// Flughund am Boden (die Eltern-Figur kennt nur Sitzen, Fressen, Rufen und Freuen)
const FF_EXTRA = {
  gIdle: (p) => ffG({ eye: (p > 0.3 && p < 0.34) || p > 0.92 ? 'closed' : 'open', head: 8 + 2 * Math.sin(p * TAU) }),
  gSleep: (p) => `<g transform="translate(0 ${f(0.4 * Math.sin(p * TAU))})">${ffG({ eye: 'closed', head: 16 + 1.5 * Math.sin(p * TAU) })}</g>`,
  gWalk: (p) => { const h = 2.2 * Math.abs(Math.sin(p * TAU)); return `<g transform="translate(0 ${f(-h)}) rotate(${f(-4 * Math.sin(p * TAU))})">${ffG({ head: 6 + 3 * Math.cos(p * TAU * 2) })}</g>`; },
};

const SPECIES = {
  lemur: { mod: './lemur.cjs', baby: 0.45, teen: 0.7,
    babyMal: { head: 1.45, eye: 1.25, bulk: 0.85, tail: 0.65, snoutL: 0.6 }, teenMal: { head: 1.2, eye: 1.1, bulk: 0.92, tail: 0.85, snoutL: 0.8 },
    anim: { idle: 'idle', walk: 'walk', joy: 'joy', sleep: 'sun', eat: 'call', idleBack: 'idleBack', walkBack: 'walkBack' },
    CELL: { CW: 90, CH: 110, FX: 46, FY: 84 } },
  flyingfox: { mod: './flyingfox.cjs', baby: 0.55, teen: 0.75,
    babyMal: { head: 1.5, eye: 1.6, snout: 0.6, wingS: 0.8 }, teenMal: { head: 1.2, eye: 1.25, snout: 0.85 },
    anim: { idle: 'gIdle', walk: 'gWalk', joy: 'joy', sleep: 'gSleep', eat: 'eat', idleBack: null, walkBack: null },
    CELL: { CW: 80, CH: 64, FX: 40, FY: 54 } },
  pika: { mod: './pika.cjs', baby: 0.55, teen: 0.78,
    babyMal: { head_: 1.3, eye: 1.25, ears: 1.15 }, teenMal: { head_: 1.12, eye: 1.1 },
    anim: { idle: 'idle', walk: 'walk', joy: 'joy', sleep: 'sleep', eat: 'eat', idleBack: null, walkBack: null },
    CELL: { CW: 80, CH: 70, FX: 42, FY: 58 } },
  // Beutelwolf (Andre, 21. Dezember 2026: Entwurf B aus thylacinebaby-entwuerfe.cjs, ohne Braue, Ohr etwas weiter vorn):
  // rund, sehr großer Kopf, ganz kurze Schnauze, 4 breite Streifen; babySet/teenSet: feste Werte statt Faktoren
  thylacine: { mod: './thylacine.cjs', baby: 0.48, teen: 0.72,
    babyMal: { head: 1.6, button: 1.4, leg: 0.7, body: 0.72, stripes: 0.58, sw: 1.15 }, babySet: { tailK: 0.55, round: true, snout: 0.5, noBrow: true, earDx: -0.8 },
    teenMal: { head: 1.27, button: 1.18, leg: 0.865, body: 0.874, stripes: 0.81, sw: 1.07 }, teenSet: { tailK: 0.8, snout: 0.775, noBrow: true, earDx: -0.4 },
    anim: { idle: 'idle', walk: 'walk', joy: 'joy', sleep: 'sleep', eat: 'eat', idleBack: null, walkBack: null },
    CELL: { CW: 110, CH: 74, FX: 62, FY: 66 } },   // gemessen (tools/measure-svg.cjs): x -57 bis 43, y -61 bis 4
};

function make(sp) {
  const S = SPECIES[sp], M = require(S.mod), fn = (n) => (sp === 'flyingfox' && FF_EXTRA[n]) || M[n];
  let RID = null;
  const lookFor = (mal, set) => {
    const v = { ...M.VARIANTS[M.VARIANT.id], ...(RID ? M.RARE[RID].look : {}) }, L = { ...(RID ? M.RARE[RID].look : {}) };
    for (const [k, x] of Object.entries(mal)) if (typeof v[k] === 'number') L[k] = v[k] * x;
    return { ...L, ...(set || {}) };
  };
  const draw = (k, mal, name, back, set) => (p) => {
    M.setLook(lookFor(mal, set));
    const svg = `<g transform="scale(${k})">${fn(name)(p)}</g>`;
    M.setLook({});
    return back ? mirror(svg) : svg;
  };
  const A = S.anim;
  const B = (n, back = false) => draw(S.baby, S.babyMal, n, back, S.babySet), T = (n, back = false) => draw(S.teen, S.teenMal, n, back, S.teenSet);
  const FRAMES = { babyIdle: 48, babyWalk: 12, babyJoy: 24, babySleep: 48, babyIdleBack: 48, babyWalkBack: 12,
    teenIdle: 48, teenWalk: 12, teenJoy: 24, teenEat: 24, teenIdleBack: 48, teenWalkBack: 12 };
  const RARE = Object.fromEntries(Object.entries(M.RARE || {}).map(([id, v]) => [id, { tier: v.tier, size: v.size, name: v.name, say: v.say, look: { rare: id } }]));
  const back = (mk, n) => (A[n] ? mk(A[n]) : mk(A[n.replace('Back', '')], true));
  return {
    SPECIES: sp, ANIMS: FRAMES, FRAMES, RARE, LOOK: {}, setLook: (look) => { RID = look && look.rare ? look.rare : null; },
    TRAVEL: (M.TRAVEL || 16) * S.teen, TRAVEL_CALF: (M.TRAVEL || 16) * S.baby, TEEN_SCALE: S.teen,
    babyIdle: B(A.idle), babyWalk: B(A.walk), babyJoy: B(A.joy), babySleep: B(A.sleep), babyIdleBack: back(B, 'idleBack'), babyWalkBack: back(B, 'walkBack'),
    teenIdle: T(A.idle), teenWalk: T(A.walk), teenJoy: T(A.joy), teenEat: T(A.eat), teenIdleBack: back(T, 'idleBack'), teenWalkBack: back(T, 'walkBack'),
    CELL: S.CELL,
  };
}

module.exports = { lemurbaby: make('lemur'), flyingfoxbaby: make('flyingfox'), pikababy: make('pika'), thylacinebaby: make('thylacine'), SPECIES, FF_EXTRA };
