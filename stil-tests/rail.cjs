// Rotralle (Mauritius, ausgestorben um 1693): flugunfähig, schnell, langbeinig, rostrot, langer abwärts gebogener
// Schnabel, haarartiges Gefieder, kleiner wippender Schwanz. Schräg von vorn, Blick nach links wie Dodo und Schildkröte.
// Fußpunkt (0,0). Bewusst anders als der Dodo: schlank, kleiner, waagerechter Körper, lange Beine.
// Noch im Entwurf: 4 Varianten (VARIANTS), ausgewählt über VARIANT.id; Animationen kommen nach der Auswahl.
const { TAU, f, ik, bone, bump, footCycle, STILL } = require('./rig.cjs');
const INK = '#2C3A44';

const VARIANTS = {
  A: { label: 'Naturnah: rostbraun, zottiges Gefieder, langer Sichelschnabel',
    body: '#B0583C', bodyL: '#CC7550', bodyD: '#8A4230', wing: '#7A3A2A', leg: '#9A6B52', legD: '#7E5642', beak: '#D8BE8E', beakD: '#B39468',
    beakLen: 21, curve: 0.85, headR: 6, eyeR: 1.5, thigh: 7, shin: 10, size: 1, shag: true, bars: false, throat: null, ring: false, crest: false },
  B: { label: 'Freundlich: großer Kopf und Augen, kürzerer Schnabel, rund',
    body: '#C2603F', bodyL: '#DE8059', bodyD: '#9A4A33', wing: '#8E4632', leg: '#C96B53', legD: '#A9563F', beak: '#E9D58E', beakD: '#C9A85E',
    beakLen: 16, curve: 0.7, headR: 7.6, eyeR: 2.4, thigh: 6.5, shin: 8.5, size: 1, shag: false, bars: false, throat: '#E9B48C', ring: true, crest: false, round: true },
  C: { label: 'Läufer: sehr schlank, hohe Beine, Schwanz steil, heller Hals',
    body: '#A94E36', bodyL: '#C8694A', bodyD: '#83392A', wing: '#6E3324', leg: '#B8846A', legD: '#94664F', beak: '#E3CB98', beakD: '#BFA070',
    beakLen: 23, curve: 0.95, headR: 5.6, eyeR: 1.5, thigh: 8.5, shin: 12.5, size: 1, shag: false, bars: false, throat: '#D99877', ring: false, crest: false, slim: true },
  D: { label: 'Gebändert: rostrot mit dunklen Querbändern, graue Beine, Haube',
    body: '#BB5A3A', bodyL: '#D77653', bodyD: '#93432D', wing: '#6B3627', leg: '#7E8A8F', legD: '#636E73', beak: '#D9C08C', beakD: '#AE9264',
    beakLen: 19, curve: 0.85, headR: 6.2, eyeR: 1.6, thigh: 7.5, shin: 10.5, size: 1, shag: false, bars: true, throat: '#E7C29A', ring: false, crest: true },
};
// E: B mit dem Schnabel von A (lang, Sichelform, Hornfarbe von A); Wunsch von Andre
VARIANTS.E = { ...VARIANTS.B, label: 'B mit dem Schnabel von A', beak: VARIANTS.A.beak, beakD: VARIANTS.A.beakD, beakLen: VARIANTS.A.beakLen, curve: VARIANTS.A.curve };
// F: E mit der Haube von D
VARIANTS.F = { ...VARIANTS.E, label: 'E mit der Haube von D', crest: true };
const VARIANT = { id: 'F' };                // gewählt am 3. Dezember 2026
const V = () => VARIANTS[VARIANT.id];

// Rallenfuß: drei lange Zehen nach vorn (links), eine kurze nach hinten
function foot(x, y, col, tilt = 0) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)})">
    <path d="M0 0 L-8 0.8 M0 0 L-6.5 2.6 M0 0 L-6 -1.4 M0 0 L3 0.6" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/></g>`;
}
function leg(c, hip, base, col, colT, v) {
  const ankle = [base[0] - c.u, base[1] - c.lift];
  const knee = ik(hip, ankle, v.thigh, v.shin, +1);
  return bone(hip, knee, 5, 3.2, colT) + bone(knee, ankle, 2.2, 1.8, col) + foot(ankle[0], ankle[1], col, c.tilt);
}

// Schnabel: lang, abwärts gebogen; Ursprung am Kopf (Schnabelwurzel), zeigt nach links
function beak(v, open = 0) {
  const L = v.beakLen, c = v.curve;
  const up = `M0 -2 C${f(-L * 0.4)} -3 ${f(-L * 0.8)} ${f(-1 + L * c * 0.2)} ${f(-L)} ${f(L * c * 0.5)}`;
  const top = `<path d="${up} C${f(-L * 0.78)} ${f(L * c * 0.2 + 0.8)} ${f(-L * 0.4)} 0.4 0 1.4 Z" fill="${v.beak}"/>`;
  const low = `<path d="M0 0.6 C${f(-L * 0.4)} 1.6 ${f(-L * 0.75)} ${f(L * c * 0.35 + 1)} ${f(-L * 0.96)} ${f(L * c * 0.5 + 0.4)} C${f(-L * 0.7)} ${f(L * c * 0.3 + 2.4)} ${f(-L * 0.35)} 3.2 0 2.6 Z" fill="${v.beakD}"/>`;
  return open ? `<g transform="rotate(${f(open)} 0 1)">${low}</g>${top}` : low + top;
}

// o: crouch, bob, lean (Körper nach vorn kippen), near/far (Fußzustand), neck [x,y] (Kopf relativ), headRot, tail, wing, blink, happy, beakOpen
function pose(o = {}) {
  const v = V();
  o = { bob: 0, lean: 0, near: STILL, far: STILL, neck: [0, 0], headRot: 0, tail: 0, wing: 0, ...o };
  const hipY = -(v.thigh + v.shin) * (0.86 - 0.42 * (o.crouch || 0));   // crouch 0..1: duckt sich (im Gras)
  const by = hipY + o.bob;
  const sl = v.slim ? 0.82 : v.round ? 1.12 : 1;
  // Körper: waagerechte Tropfenform, Brust vorn links, spitzes Ende hinten rechts
  const bw = 15 * sl, bh = 9 * (v.round ? 1.15 : v.slim ? 0.9 : 1);
  const bodyPath = `M${f(-bw)} ${f(by - 4)} C${f(-bw)} ${f(by - bh - 6)} ${f(bw * 0.2)} ${f(by - bh - 6)} ${f(bw * 0.8)} ${f(by - bh + 1)}
    L${f(bw + 5)} ${f(by - bh - 1)} L${f(bw + 2)} ${f(by - 2)} C${f(bw * 0.5)} ${f(by + bh * 0.55)} ${f(-bw * 0.6)} ${f(by + bh * 0.6)} ${f(-bw)} ${f(by - 4)} Z`;
  let shag = '';
  if (v.shag) {                                           // zottige Unterkante: kleine Zacken
    for (let i = 0; i < 6; i++) {
      const x = -bw * 0.75 + i * bw * 0.32, y = by + bh * 0.45 - Math.abs(i - 2.5) * 0.9;
      shag += `<path d="M${f(x - 2)} ${f(y - 1)} L${f(x)} ${f(y + 2.6)} L${f(x + 2)} ${f(y - 1)} Z" fill="${v.bodyD}"/>`;
    }
  }
  let bars = '';
  if (v.bars) for (let i = 0; i < 4; i++) {
    const x = -bw * 0.3 + i * bw * 0.36;
    bars += `<path d="M${f(x)} ${f(by - bh - 2)} L${f(x + 3)} ${f(by - bh - 2.6)} L${f(x - 1)} ${f(by + 4)} L${f(x - 3.6)} ${f(by + 4.4)} Z" fill="${v.bodyD}" opacity="0.8"/>`;
  }
  // Kopf: auf kurzem Hals vorn oben
  const hx = -bw - 1 + o.neck[0], hy = by - bh - 6 + o.neck[1] - (v.slim ? 2 : 0);
  const R = v.headR;
  const eye = o.back ? '' : o.happy
    ? `<path d="M${f(-R * 0.55)} ${f(-R * 0.25)} Q${f(-R * 0.25)} ${f(-R * 0.25 - 2.6)} ${f(R * 0.1)} ${f(-R * 0.25)}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`
    : o.blink
    ? `<path d="M${f(-R * 0.55)} ${f(-R * 0.3)} Q${f(-R * 0.25)} ${f(-R * 0.3 + 1.2)} ${f(R * 0.1)} ${f(-R * 0.3)}" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`
    : (v.ring ? `<circle cx="${f(-R * 0.25)}" cy="${f(-R * 0.3)}" r="${f(v.eyeR + 1)}" fill="#F7EEDC"/>` : '') +
      `<circle cx="${f(-R * 0.25)}" cy="${f(-R * 0.3)}" r="${f(v.eyeR)}" fill="${INK}"/><circle cx="${f(-R * 0.25 - v.eyeR * 0.35)}" cy="${f(-R * 0.3 - v.eyeR * 0.4)}" r="${f(v.eyeR * 0.38)}" fill="#F7EEDC"/>`;
  const crest = v.crest ? `<path d="M${f(R * 0.2)} ${f(-R * 0.9)} L${f(R * 1.6)} ${f(-R * 1.5)} L${f(R * 0.9)} ${f(-R * 0.4)} Z" fill="${v.bodyD}"/>` : '';
  const head = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.headRot)})">
      ${crest}
      <circle cx="0" cy="0" r="${f(R)}" fill="${v.body}"/>
      <path d="M${f(-R)} 0 A${f(R)} ${f(R)} 0 0 1 ${f(R * 0.2)} ${f(-R * 0.98)} C${f(-R * 0.5)} ${f(-R * 0.6)} ${f(-R * 0.8)} ${f(-R * 0.2)} ${f(-R * 0.7)} ${f(R * 0.4)} Z" fill="${v.bodyL}"/>
      ${v.throat && !o.back ? `<path d="M${f(-R * 0.9)} ${f(R * 0.3)} C${f(-R * 0.5)} ${f(R * 1.1)} ${f(R * 0.4)} ${f(R * 1.2)} ${f(R * 0.7)} ${f(R * 0.6)} C${f(R * 0.1)} ${f(R * 0.6)} ${f(-R * 0.4)} ${f(R * 0.5)} ${f(-R * 0.9)} ${f(R * 0.3)} Z" fill="${v.throat}"/>` : ''}
      <g transform="translate(${f(-R * 0.85)} ${f(R * 0.05)})">${beak(v, o.beakOpen || 0)}</g>
      ${eye}
    </g>`;
  const neck = `<path d="M${f(hx - R * 0.6)} ${f(hy + R * 0.2)} L${f(hx + R * 0.8)} ${f(hy)} L${f(-bw * 0.4)} ${f(by - 2)} L${f(-bw - 1)} ${f(by - 2)} Z" fill="${v.body}"/>` +
    (v.throat && !o.back ? `<path d="M${f(hx - R * 0.6)} ${f(hy + R * 0.3)} L${f(hx)} ${f(hy + R * 0.6)} L${f(-bw * 0.6)} ${f(by - 1)} L${f(-bw - 0.5)} ${f(by - 3)} Z" fill="${v.throat}"/>` : '');
  const tail = `<g transform="rotate(${f(o.tail)} ${f(bw + 2)} ${f(by - bh)})">
      <path d="M${f(bw - 1)} ${f(by - bh + 1)} L${f(bw + 7)} ${f(by - bh - (v.slim ? 9 : 6))} L${f(bw + 9)} ${f(by - bh - (v.slim ? 6 : 3))} L${f(bw + 4)} ${f(by - bh + 3)} Z" fill="${v.bodyD}"/></g>`;
  const wing = `<g transform="rotate(${f(o.wing)} ${f(-bw * 0.2)} ${f(by - bh + 1)})">
      <path d="M${f(-bw * 0.3)} ${f(by - bh + 1)} C${f(bw * 0.3)} ${f(by - bh - 1)} ${f(bw * 0.9)} ${f(by - bh + 3)} ${f(bw * 0.95)} ${f(by - 1)} L${f(bw * 0.55)} ${f(by + 0.4)} L${f(bw * 0.45)} ${f(by + 2.6)} L${f(bw * 0.15)} ${f(by + 1)} C${f(-bw * 0.15)} ${f(by - 1)} ${f(-bw * 0.35)} ${f(by - bh * 0.4)} ${f(-bw * 0.3)} ${f(by - bh + 1)} Z" fill="${v.wing}"/></g>`;
  const hipF = [bw * 0.25, by + 1], hipN = [-bw * 0.15, by + 2];
  return `<g transform="scale(${o.back ? -v.size : v.size} ${v.size})">
    <ellipse cx="0" cy="0" rx="13" ry="4.2" fill="${INK}" opacity="0.16"/>
    ${leg(o.far, hipF, [3.5, -1.2], v.legD, v.bodyD, v)}
    <g transform="rotate(${f(o.lean)} 0 ${f(by)})">
      ${tail}
      <path d="${bodyPath}" fill="${v.body}"/>
      <path d="M${f(-bw)} ${f(by - 4)} C${f(-bw)} ${f(by - bh - 6)} ${f(bw * 0.2)} ${f(by - bh - 6)} ${f(bw * 0.8)} ${f(by - bh + 1)} C${f(bw * 0.1)} ${f(by - bh - 2)} ${f(-bw * 0.6)} ${f(by - bh)} ${f(-bw * 0.75)} ${f(by - 2)} Z" fill="${v.bodyL}"/>
      <path d="M${f(-bw * 0.7)} ${f(by + bh * 0.25)} C${f(-bw * 0.1)} ${f(by + bh * 0.75)} ${f(bw * 0.6)} ${f(by + bh * 0.45)} ${f(bw + 2)} ${f(by - 2)} C${f(bw * 0.5)} ${f(by + bh * 0.55)} ${f(-bw * 0.6)} ${f(by + bh * 0.6)} ${f(-bw * 0.7)} ${f(by + bh * 0.25)} Z" fill="${v.bodyD}"/>
      ${bars}${shag}
      ${wing}
      ${neck}
      ${head}
    </g>
    ${leg(o.near, hipN, [-3, 0.6], v.leg, v.body, v)}
  </g>`;
}

// Standbilder für die Entwürfe
const stand = () => pose({ tail: -6, headRot: -16 });
const run = () => pose({
  lean: -14, bob: -1.5, neck: [-4, 4], headRot: -8, tail: 14, wing: -10,
  near: { u: 6, lift: 4, tilt: -30 }, far: { u: -6, lift: 0, tilt: 0 },
});
// späht aus dem Gras: Kopf hoch gereckt
const peek = () => pose({ crouch: 1, neck: [1, 2], headRot: -10, tail: -16 });

// ---------- Bewegungen (Variante F) ----------
// Fußzyklus: in der Standphase schiebt der Fuß nach hinten (rechts), im Schwung im Bogen nach vorn (links)
const cyc = (W) => { const c = footCycle(W); return (p) => { const r = c(p); return { ...r, u: -r.u }; }; };
const WALK = { A: 4, STANCE: 0.55, LIFT: 3.2, TILT: -24 };
const RUN = { A: 7.5, STANCE: 0.38, LIFT: 6, TILT: -40 };
const walkC = cyc(WALK), runC = cyc(RUN);
const TRAVEL = (2 * WALK.A) / WALK.STANCE;
const RUN_TRAVEL = (2 * RUN.A) / RUN.STANCE;

// Laufen (12): Kopf nickt einmal je Schrittpaar ruhig vor und zurück (wie bei Rallen), Schwanz wippt
const walkO = (p) => ({
  bob: -0.9 * Math.abs(Math.sin(TAU * p + 0.4)), near: walkC(p), far: walkC(p + 0.5),
  neck: [-1.8 * (0.5 + 0.5 * Math.sin(TAU * p)), 0.4 * Math.sin(TAU * p)], headRot: -12,
  tail: 6 * Math.sin(TAU * p + 1), wing: -2 * Math.abs(Math.sin(TAU * p)),
});
// Rennen (12): flach gestreckt, lange Sprünge, Flügelstummel abgespreizt, Hals lang nach vorn
const runO = (p) => ({
  lean: -16, bob: -2.4 * Math.abs(Math.sin(TAU * p)), near: runC(p), far: runC(p + 0.5),
  neck: [-5, 4], headRot: -6, tail: 16 + 6 * Math.sin(TAU * 2 * p), wing: -16 - 10 * Math.abs(Math.sin(TAU * p)),
});
// Ruhe (48): steht, wippt mit dem Schwanz (typisch Ralle), pickt einmal in den Boden, blinzelt
const idleO = (p) => {
  const pk = bump(p, 0.55, 0.75);
  return {
    bob: -0.4 * (0.5 + 0.5 * Math.sin(TAU * p)) + 1.2 * pk, lean: -18 * pk, neck: [-2 * pk, 6 * pk], headRot: -14 - 24 * pk,
    tail: -6 + 14 * (bump(p, 0.08, 0.16) + bump(p, 0.2, 0.28) + bump(p, 0.86, 0.94)), blink: p > 0.38 && p < 0.42,
  };
};
// Versteckt im hohen Gras (96, ca. 4 s): geduckt, nur Haube, Kopf und Schnabel schauen heraus; zwischendurch reckt sie
// sich kurz, späht und duckt sich wieder
const hideO = (p) => {
  const up = bump(p, 0.5, 0.78);
  const look = up * Math.sin(TAU * (p - 0.5) / 0.28 * 1.5);
  return {
    crouch: 1 - 0.7 * up, neck: [1 + 2 * look, 3 - 4 * up], headRot: -18 + 10 * up + 6 * look,
    tail: -18 + 10 * bump(p, 0.1, 0.18), blink: p > 0.25 && p < 0.28,
  };
};
// Außer Puste (48): steht, Schnabel offen, hechelt schnell (Körper hebt und senkt sich), Flügel hängen, Augen halb zu
const pantO = (p) => {
  const h = Math.sin(TAU * p * 8);
  return { bob: 0.7 * h, lean: -8, neck: [-1, 2 + 0.6 * h], headRot: -6 + 2 * h, beakOpen: 22 + 6 * h, wing: 10, tail: -14, blink: p > 0.6 && p < 0.7 };
};
// Rufen (24): Kopf hoch, Schnabel auf und vibrierend
const callO = (p) => {
  const e = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return { bob: -1 * e, neck: [1, -2 * e], headRot: -12 + 30 * e, beakOpen: 22 * e * (0.75 + 0.25 * Math.sin(TAU * p * 5)), tail: -6 + 12 * e, wing: -6 * e };
};
// Freude beim Fang (24): zwei Hüpfer, Flügel flattern, Augen zugekniffen
const joyO = (p) => {
  const h = p < 0.5 ? 7 * Math.sin(Math.PI * p / 0.5) : (p > 0.55 && p < 0.9 ? 3.5 * Math.sin(Math.PI * (p - 0.55) / 0.35) : 0);
  const air = { u: 0, lift: h * 0.5, tilt: -20 * h / 7 };
  return { bob: -h, near: air, far: air, headRot: -10 + 14 * Math.sin(Math.PI * p), beakOpen: 14 * bump(p, 0.1, 0.6),
    tail: 16 * Math.sin(TAU * p * 3), wing: -30 * Math.abs(Math.sin(TAU * p * 3)), happy: p > 0.05 && p < 0.95 };
};
const F = (fn) => (p) => { VARIANT.id = 'F'; return pose(fn(p)); };
const B = (fn) => (p) => { VARIANT.id = 'F'; return pose({ ...fn(p), back: true }); };

module.exports = {
  VARIANTS, VARIANT, pose, stand, run, peek, TRAVEL, RUN_TRAVEL,
  walk: F(walkO), walkBack: B(walkO), run: F(runO), runBack: B(runO), idle: F(idleO), idleBack: B(idleO),
  hide: F(hideO), pant: F(pantO), call: F(callO), joy: F(joyO),
  icon: () => { VARIANT.id = 'F'; return pose({ tail: -6, headRot: -16 }); },
  stand1: run,
  CELL: { CW: 104, CH: 70, FX: 52, FY: 60 },
};
