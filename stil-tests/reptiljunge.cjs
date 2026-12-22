// Junge der Reptilien für die Aufzuchtstation (plan.md 7.0c, Entwürfe in jungtiere-entwuerfe.cjs, Andre 12. Dezember 2026:
// „passen alle“): Riesenschildkröte (Schlüpfling wie die Eltern in klein, Ei kugelrund) und Riesenskink (Schlüpfling mit
// hellen Jugendstreifen, die beim Halbwüchsigen verblassen). Bewegungen der Eltern-Figur, kleiner gezeichnet; Namen wie in
// dodobaby.cjs (egg, baby*, teen*). Seltene Eltern geben ihr Aussehen ganz weiter (Reptilien haben kein Kükenkleid).
// module.exports = { tortoisebaby, skinkbaby, meiolaniababy, echidnababy } (für build-art).
const { TAU, bump } = require('./rig.cjs');
const { eggSvg } = require('./vogeljunge.cjs');

const SPECIES = {
  tortoise: { mod: './tortoise.cjs', baby: 0.32, teen: 0.6, egg: { w: 9, h: 9, base: '#F4F0E4', dark: '#CFC7B4', round: true },
    babySet: {}, teenSet: {},
    anim: { idle: 'idle', walk: 'walk', joy: 'joy', sleep: 'hide', eat: 'eat', idleBack: 'idleBack', walkBack: 'walkBack' }, sleepHold: true,
    CELL: { CW: 100, CH: 70, FX: 54, FY: 58 } },
  skink: { mod: './skink.cjs', baby: 0.45, teen: 0.7, egg: { w: 6.5, h: 9.5, base: '#EDE6D6', dark: '#BDB29A' },
    babySet: { stripes: '#F2DDB0' }, teenSet: { stripes: '#D9B988' },
    anim: { idle: 'idle', walk: 'walk', joy: 'joy', sleep: 'doze', eat: 'call', idleBack: 'idleBack', walkBack: 'walkBack' },
    CELL: { CW: 84, CH: 56, FX: 44, FY: 44 } },
  // Hornschildkröte (Andre, 19. Dezember 2026: Junge ja): Ei kugelrund (wie bei der Riesenschildkröte); Schlüpfling mit großem
  // Kopf, kurzem Panzer, nur Hornknubbeln und Mini-Keule, beim Halbwüchsigen wachsen Hörner und Keule. Nur Seitenansicht wie die
  // Eltern: von hinten dasselbe Bild (die Richtung macht das Spiegeln)
  meiolania: { mod: './meiolania.cjs', baby: 0.34, teen: 0.62, egg: { w: 8.5, h: 8.5, base: '#F2EBDA', dark: '#CDBF9F', round: true },
    babySet: { v: { hs: 2.05, hornK: 0.34, spikeK: 0.5, club: 0.5, TL: 9, SW: 19, SH: 19, L: 7 } },
    teenSet: { v: { hs: 1.6, hornK: 0.7, spikeK: 0.8, club: 0.72, TL: 12, SW: 24, SH: 18.5 } },
    anim: { idle: 'idle', walk: 'walk', joy: 'joy', sleep: 'sleep', eat: 'eat', idleBack: 'idle', walkBack: 'walk' },
    CELL: { CW: 104, CH: 50, FX: 54, FY: 42 } },
  // Ameisenigel (Andre, 21. Dezember 2026: „igel braucht auch tierkinder“): legt wie die Reptilien ein Ei (Kloakentier), kleines
  // ledriges Ei; das Baby (Puggle) ist fast kahl und rosig-grau mit großem Kopf und Stummelstacheln, beim Halbwüchsigen wachsen
  // Stacheln und Fell grau. Nur Seitenansicht wie die Eltern
  echidna: { mod: './echidna.cjs', baby: 0.42, teen: 0.68, egg: { w: 6.5, h: 7.8, base: '#F4EEE4', dark: '#D2C6B2' },
    babySet: { v: { sp: 2.4, rows: 2, dens: 0.75, hd: 1.6, eye: 1.9, snoutL: 6, h: 1.15 },
      c: { fur: '#A8908A', furD: '#8A7470', furL: '#C4AEA6', spine: '#EDE2DA', spineD: '#9A8680', snout: '#5A4A46', snoutL: '#7A6862', foot: '#7A6660' } },
    teenSet: { v: { sp: 5.6, rows: 3, dens: 1.1, hd: 1.32, eye: 1.6, snoutL: 7.5 } },
    anim: { idle: 'idle', walk: 'walk', joy: 'joy', sleep: 'sleep', eat: 'lick', idleBack: 'idle', walkBack: 'walk' },
    CELL: { CW: 84, CH: 64, FX: 42, FY: 54 } },
};

function make(sp) {
  const S = SPECIES[sp], M = require(S.mod);
  let RID = null;
  const rareLook = () => (RID ? M.RARE[RID].look : {});
  // Streifen der Jungen nur, wenn die seltenen Eltern keine eigenen Streifen haben
  // v und c (Hornschildkröte: Form und Farben) zusammenführen, damit die Jungen-Form auch bei seltenen Eltern bleibt
  const lookFor = (set) => { const r = rareLook(), o = { ...set, ...r };
    for (const k of ['v', 'c']) if (set[k] || r[k]) o[k] = { ...(set[k] || {}), ...(r[k] || {}) };
    return o; };
  const draw = (k, set, name, hold = false) => (p) => {
    M.setLook(lookFor(set));
    const svg = `<g transform="scale(${k})">${M[name](hold ? 1 : p)}</g>`;
    M.setLook({});
    return svg;
  };
  const A = S.anim, B = (n, hold) => draw(S.baby, S.babySet, n, hold), T = (n) => draw(S.teen, S.teenSet, n);
  const egg = (p) => { const w = bump(p, 0.3, 0.75); return eggSvg(S.egg, 12 * w * Math.sin(TAU * 2 * (p - 0.3) / 0.45)); };
  const FRAMES = { egg: 24, babyIdle: 48, babyWalk: 12, babyJoy: 24, babySleep: 48, babyIdleBack: 48, babyWalkBack: 12,
    teenIdle: 48, teenWalk: 12, teenJoy: 24, teenEat: 24, teenIdleBack: 48, teenWalkBack: 12 };
  const RARE = Object.fromEntries(Object.entries(M.RARE || {}).map(([id, v]) => [id, { tier: v.tier, size: v.size, name: v.name, say: v.say, look: { rare: id } }]));
  return {
    SPECIES: sp, ANIMS: FRAMES, FRAMES, RARE, LOOK: {}, setLook: (look) => { RID = look && look.rare ? look.rare : null; },
    TRAVEL: M.TRAVEL * S.teen, TRAVEL_CALF: M.TRAVEL * S.baby, TEEN_SCALE: S.teen,
    egg, babyIdle: B(A.idle), babyWalk: B(A.walk), babyJoy: B(A.joy), babySleep: B(A.sleep, S.sleepHold), babyIdleBack: B(A.idleBack), babyWalkBack: B(A.walkBack),
    teenIdle: T(A.idle), teenWalk: T(A.walk), teenJoy: T(A.joy), teenEat: T(A.eat), teenIdleBack: T(A.idleBack), teenWalkBack: T(A.walkBack),
    CELL: S.CELL,
  };
}

module.exports = { tortoisebaby: make('tortoise'), skinkbaby: make('skink'), meiolaniababy: make('meiolania'), echidnababy: make('echidna'), SPECIES };
