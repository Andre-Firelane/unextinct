// Zwergflusspferd (Madagaskar, ausgestorben vor rund 1000 Jahren). Das große Säugetier des Bioms: rund, schwer, kurzsichtig.
// Seitlich gesehen, Blick nach links (wie Dodo, Schildkröte, Lemur), Fußpunkt (0,0). Eine Pose-Funktion für alles;
// die vier Entwürfe sind nur Einstellungen (VARIANTS), VARIANT wählt den fürs Spiel (siehe hippo-varianten.cjs).
// Im Wasser schauen nur Ohren, Augen und Nasenlöcher heraus (water()).
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Schiefergrau: dunkel, rosa Wangen und Bauch (wie das echte Zwergflusspferd)',
    body: '#5E6670', bodyD: '#4A515A', bodyL: '#76808A', belly: '#C99A92', cheek: '#D9A39A', snout: '#6A727C', nail: '#E8DCC6',
    len: 1, high: 1, head: 1, leg: 1, mud: null },
  B: { label: 'Schlamm: braungrau, Schlammspritzer an Beinen und Bauch',
    body: '#7C6A5C', bodyD: '#64544A', bodyL: '#93806F', belly: '#B8957E', cheek: '#C99C86', snout: '#86746A', nail: '#E8DCC6',
    len: 1.05, high: 0.95, head: 0.95, leg: 1, mud: '#5A4636' },
  C: { label: 'Knuffig: rosagrau, sehr rund, großer Kopf, kurze Beine',
    body: '#9C8C92', bodyD: '#83747A', bodyL: '#B4A5AA', belly: '#E3B7B0', cheek: '#EBA9A3', snout: '#A89A9F', nail: '#F2E8D8',
    len: 0.92, high: 1.08, head: 1.15, leg: 0.8, mud: null },
  D: { label: 'Bläulich: lang und kantig, Augen und Nase hoch oben (für das Wasser gebaut)',
    body: '#5C6E7C', bodyD: '#475764', bodyL: '#738796', belly: '#A9B4B9', cheek: '#B98F8E', snout: '#66798A', nail: '#E3DCCB',
    len: 1.12, high: 0.92, head: 1, leg: 1.05, mud: null, angular: true },
};
const VARIANT = { id: 'C' };   // gewählt 3. Dezember 2026: knuffig, rosagrau
const SIZE = { v: 1 };   // Größe ×1 (Andre, 3. Dezember 2026; die Schildkröte ist dafür 10 % kleiner)
// Aussehen seltener Varianten (siehe hippo-varianten-selten.cjs): überschreibt Werte der gewählten Gestalt C (Farben, len,
// high, head, leg, mud, angular). Dazu Formteile: earK (Ohrgröße), tusks (Hauer), whiskers (Schnurrhaare), tailTuft (Pinsel am
// Schwanz, Farbe), patches (helle Flecken, Farbe), sweat (roter Schweiß in Tropfen, Farbe)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
// Varianten im Spiel (plan.md 5.9, gewählt 4. Dezember 2026, Entwürfe in hippo-varianten-selten.cjs). Wie beim Dodo.
const SLATE = { body: '#5E6670', bodyD: '#4A515A', bodyL: '#76808A', belly: '#C99A92', cheek: '#D9A39A', snout: '#6A727C' };
const RARE = {
  S1: { tier: 'rare', name: { en: 'slate hippo', de: 'Schiefer-Flusspferd' }, say: { en: 'a slate hippo', de: 'ein Schiefer-Flusspferd' },
    look: { ...SLATE, whiskers: true, len: 1.04 } },
  S2: { tier: 'rare', name: { en: 'muddy hippo', de: 'Schlamm-Flusspferd' }, say: { en: 'a muddy hippo', de: 'ein Schlamm-Flusspferd' },
    look: { body: '#7C6A5C', bodyD: '#64544A', bodyL: '#93806F', belly: '#B8957E', cheek: '#C99C86', snout: '#86746A', mud: '#5A4636' } },
  E1: { tier: 'epic', name: { en: 'pink hippo', de: 'rosa Flusspferd' }, say: { en: 'a pink hippo', de: 'ein rosa Flusspferd' },
    look: { body: '#D99A9A', bodyD: '#C08080', bodyL: '#EDB4B2', belly: '#F6D0C8', cheek: '#F08C8C', snout: '#E0A8A8', sweat: '#D8483A' } },
  E2: { tier: 'epic', name: { en: 'piebald hippo', de: 'geschecktes Flusspferd' }, say: { en: 'a piebald hippo', de: 'ein geschecktes Flusspferd' },
    look: { ...SLATE, patches: '#F2E2DC' } },
};

// Kopf, Ursprung am Hals (rechts hinten am Kopf); Blick nach links. o: rot, eye ('open'|'closed'), mouth (0..1)
function head(o = {}) {
  const v = V(), e = o.eye || 'sleepy', m = o.mouth || 0;   // kurzsichtig: schweres Lid als Normalzustand
  let s = '';
  // Ohren (klein, rund) und Augenhöcker oben, Nasenhöcker vorn oben: das, was im Wasser herausschaut
  const er = -18 + (o.ear || 0);   // Ohr: + nach hinten angelegt, − aufgestellt
  s += `<g transform="rotate(${f(er)} -5 -21)${v.earK ? ` translate(-5 -21) scale(${v.earK}) translate(5 21)` : ''}"><ellipse cx="-5" cy="-25" rx="3.2" ry="4.6" fill="${v.bodyD}"/><ellipse cx="-5" cy="-24.5" rx="1.6" ry="2.6" fill="${v.cheek}"/></g>`;
  // Schädel und breite Schnauze
  s += v.angular
    ? `<path d="M2 -6 L0 -20 L-8 -24 L-20 -23 L-34 -19 L-38 -12 L-37 -3 L-30 2 L-14 3 L-2 2 Z" fill="${v.body}"/>`
    : `<path d="M2 -6 C2 -16 -2 -23 -10 -24 C-18 -25 -26 -22 -32 -19 C-38 -16 -40 -9 -38 -3 C-36 2 -30 3 -22 3 C-14 3 -4 3 2 -6 Z" fill="${v.body}"/>`;
  s += `<path d="M-10 -24 C-18 -25 -26 -22 -32 -19 C-26 -19 -18 -20 -12 -19 C-6 -18 -3 -16 0 -14 C-1 -19 -4 -23 -10 -24 Z" fill="${v.bodyL}"/>`;
  // von hinten: nur Hinterkopf mit Ohren, kein Gesicht
  if (o.back) return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}<path d="M-4 -22 C-12 -18 -14 -8 -10 0" fill="none" stroke="${v.bodyD}" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/></g>`;
  s += `<ellipse cx="-27" cy="-6" rx="7" ry="4.6" fill="${v.cheek}" opacity="0.75"/>`;                                 // Wange
  s += `<path d="M-38 -5 C-34 -3 -26 -2 -18 -2" fill="none" stroke="${v.bodyD}" stroke-width="1.3" stroke-linecap="round"/>`;   // Maul
  if (m > 0.05) s += `<path d="M-38 -5 C-30 ${f(-1 + 7 * m)} -22 ${f(1 + 6 * m)} -16 -2 C-24 -2 -32 -3 -38 -5 Z" fill="#B5626A"/><path d="M-34 -4 L-33 ${f(-1 + 3 * m)} L-31 -3.6 Z" fill="${v.nail}"/>`;
  if (v.tusks) s += `<path d="M-35.5 -4.2 L-34.6 -9.6 L-33 -4 Z M-29.5 -3.4 L-28.8 -8 L-27.4 -3.2 Z" fill="${v.nail}"/>`;
  if (v.whiskers) s += `<path d="M-37 -10 l-3.4 -1 M-36.6 -8.4 l-3.6 0.2 M-36 -6.8 l-3.2 1.2 M-31 -10.6 l-1 -3 M-28.6 -10 l0 -3.2" fill="none" stroke="${v.bodyD}" stroke-width="0.7" stroke-linecap="round"/>`;
  // Nasenhöcker mit Nasenlöchern
  const fl = 1 + 0.6 * (o.flare || 0);   // Schnuppern: Nasenlöcher weiten sich
  s += `<ellipse cx="-33" cy="-18.5" rx="5.2" ry="3.6" fill="${v.snout}"/><ellipse cx="-35" cy="-19.5" rx="${f(1.3 * fl)}" ry="${f(0.9 * fl)}" fill="${C.ink}"/><ellipse cx="-31.5" cy="-19.8" rx="${f(1.1 * fl)}" ry="${f(0.8 * fl)}" fill="${C.ink}"/>`;
  // Augenhöcker
  const ex = -18, ey = v.angular ? -22 : -21;
  s += `<ellipse cx="${ex}" cy="${ey}" rx="5" ry="3.8" fill="${v.body}"/>`;
  // Augen: 'closed' zu, 'sleepy' schweres Lid bis über die Mitte (kurzsichtig, Standard), 'squint' nur ein Schlitz,
  // 'wide' weit auf (erschrocken), 'open' normal
  const lid = { sleepy: 0.55, squint: 0.8 }[e];
  if (e === 'closed') s += `<path d="M${ex - 2.6} ${ey + 0.3} Q${ex} ${ey + 2} ${ex + 2.6} ${ey + 0.3}" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - 2.6} ${ey + 0.8} Q${ex} ${ey - 2} ${ex + 2.6} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  if (e !== 'closed' && e !== 'happy') s += `<circle class="eyeM" cx="${ex}" cy="${ey}" r="0" data-r="2.4"/>`;   // eyeM: Augenmarke
  if (e === 'closed') {} else if (e === 'happy') {} else if (e === 'wide') s += `<circle cx="${ex}" cy="${ey}" r="2.7" fill="${C.cream}"/><circle cx="${ex - 0.3}" cy="${ey}" r="1.6" fill="${C.ink}"/><circle cx="${ex - 0.8}" cy="${ey - 0.6}" r="0.55" fill="${C.cream}"/>`;
  else {
    s += `<circle cx="${ex}" cy="${ey}" r="2.1" fill="${C.ink}"/><circle cx="${ex - 0.7}" cy="${ey - 0.7}" r="0.75" fill="${C.cream}"/>`;
    if (lid) {
      const ly = ey - 2.3 + 4.6 * lid;
      s += `<path d="M${ex - 2.8} ${f(ly)} L${ex - 2.8} ${ey - 2.8} L${ex + 2.8} ${ey - 2.8} L${ex + 2.8} ${f(ly)} Q${ex} ${f(ly + 0.9)} ${ex - 2.8} ${f(ly)} Z" fill="${v.body}"/>`;
      s += `<path d="M${ex - 2.6} ${f(ly)} Q${ex} ${f(ly + 0.9)} ${ex + 2.6} ${f(ly)}" fill="none" stroke="${v.bodyD}" stroke-width="0.8" stroke-linecap="round"/>`;
    }
  }
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Bein: Säule von der Hüfte (y=-top) bis zum Boden, unten breiter Fuß mit drei hellen Zehennägeln
function leg(x, top, w, col, lift = 0, nail) {
  const b = -lift;
  return `<path d="M${f(x - w / 2)} ${f(-top)} L${f(x + w / 2)} ${f(-top)} L${f(x + w / 2 + 0.8)} ${f(b - 2)} Q${f(x + w / 2 + 0.8)} ${f(b)} ${f(x + w / 2 - 1)} ${f(b)} L${f(x - w / 2 - 1)} ${f(b)} Q${f(x - w / 2 - 1.8)} ${f(b)} ${f(x - w / 2 - 1.6)} ${f(b - 2)} Z" fill="${col}"/>` +
    (nail ? [-0.32, 0, 0.32].map((k) => `<ellipse cx="${f(x - 1 + k * w * 0.9)}" cy="${f(b - 1)}" rx="1.4" ry="1" fill="${nail}"/>`).join('') : '');
}

// o: legs {nf, nb, ff, fb: [dx, lift]} (nah/fern, vorn/hinten) oder step (−1..1), bob, lean (Grad, + = Hinterteil hoch),
// head {rot, eye, mouth, ear, flare}, hx/hy (Kopf verschieben, + = nach unten), tail (Grad), shadow, back (von hinten)
function pose(o = {}) {
  const v = V(), L = v.len, Hh = v.high, b = o.bob || 0, st = o.step || 0, lg = 14 * v.leg;
  const lift = (k) => Math.max(0, k) * 3;
  const lgs = o.legs || { nf: [4 * st, lift(-st)], fb: [4 * st, lift(-st)], ff: [-4 * st, lift(st)], nb: [-4 * st, lift(st)] };
  let s = o.shadow === false ? '' : `<ellipse cx="0" cy="0" rx="${f(44 * L)}" ry="9" fill="${C.ink}" opacity="0.16"/>`;
  const top = lg + 4;   // Beine reichen bis in den Bauch
  const legAt = (k, x, w, col, nail) => leg(x + lgs[k][0], top + b, w, col, lgs[k][1], nail);
  // hintere (ferne) Beine, dunkler
  s += legAt('ff', -22 * L, 12, v.bodyD) + legAt('fb', 22 * L, 13, v.bodyD);
  // Rumpf: dickes Fass (lean dreht um die Mitte über den Beinen)
  const y0 = -lg - b, ht = 40 * Hh;
  const bx = (x) => f(x * L), by = (y) => f(y0 - y * ht / 40);
  let r = '';
  const hd = o.head || {};
  const headSvg = `<g transform="translate(${f(-26 * L + (o.hx || 0) + (o.back ? 12 : 0))} ${f(+by(18) + (o.hy || 0) - (o.back ? 4 : 0))})">${head({ ...hd, back: o.back })}</g>`;
  if (o.back) r += headSvg;   // von hinten: Kopf hinter dem Rumpf, nur Ohren und Scheitel schauen heraus
  r += v.angular
    ? `<path d="M${bx(-34)} ${by(14)} L${bx(-30)} ${by(34)} L${bx(-12)} ${by(42)} L${bx(18)} ${by(41)} L${bx(38)} ${by(32)} L${bx(42)} ${by(14)} L${bx(34)} ${by(1)} L${bx(-24)} ${by(0)} Z" fill="${v.body}"/>`
    : `<path d="M${bx(-34)} ${by(16)} C${bx(-34)} ${by(36)} ${bx(-16)} ${by(43)} ${bx(4)} ${by(43)} C${bx(28)} ${by(43)} ${bx(43)} ${by(34)} ${bx(43)} ${by(18)} C${bx(43)} ${by(5)} ${bx(32)} ${by(-1)} ${bx(6)} ${by(-1)} C${bx(-18)} ${by(-1)} ${bx(-34)} ${by(3)} ${bx(-34)} ${by(16)} Z" fill="${v.body}"/>`;
  // Rücken hell (Licht von oben links), Bauch rosa, Schatten hinten
  r += `<path d="M${bx(-30)} ${by(30)} C${bx(-20)} ${by(41)} ${bx(10)} ${by(44)} ${bx(30)} ${by(38)} C${bx(14)} ${by(39)} ${bx(-12)} ${by(37)} ${bx(-30)} ${by(30)} Z" fill="${v.bodyL}"/>`;
  r += `<path d="M${bx(-26)} ${by(6)} C${bx(-12)} ${by(0)} ${bx(16)} ${by(0)} ${bx(32)} ${by(6)} C${bx(18)} ${by(3)} ${bx(-10)} ${by(4)} ${bx(-26)} ${by(6)} Z" fill="${v.belly}"/>`;
  r += `<path d="M${bx(30)} ${by(36)} C${bx(42)} ${by(30)} ${bx(44)} ${by(14)} ${bx(38)} ${by(4)} C${bx(40)} ${by(16)} ${bx(38)} ${by(28)} ${bx(30)} ${by(36)} Z" fill="${v.bodyD}"/>`;
  // Schwänzchen (wedelt)
  const ta = (o.tail || 0) * Math.PI / 180, tx = +bx(42), ty = +by(30), ex = tx + 8 * Math.cos(-0.25 + ta), ey = ty + 8 * Math.sin(-0.25 + ta) + 6;
  r += `<path d="M${f(tx)} ${f(ty)} Q${f(tx + 7)} ${f(ty - 1)} ${f(ex)} ${f(ey)}" fill="none" stroke="${v.bodyD}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${f(ex)}" cy="${f(ey)}" r="${v.tailTuft ? 3.4 : 1.8}" fill="${v.tailTuft || v.bodyD}"/>` +
    (v.tailTuft ? `<path d="M${f(ex)} ${f(ey)} l1.5 4.5 M${f(ex)} ${f(ey)} l-1.6 4.2 M${f(ex)} ${f(ey)} l3.6 2.6" stroke="${v.tailTuft}" stroke-width="1.2" stroke-linecap="round"/>` : '');
  const blob = (x, y, rr) => `<path d="M${f(x - rr)} ${f(y)} q${f(rr * 0.3)} ${f(-rr * 0.9)} ${f(rr)} ${f(-rr * 0.7)} q${f(rr * 0.8)} ${f(-rr * 0.2)} ${f(rr)} ${f(rr * 0.6)} q${f(-rr * 0.2)} ${f(rr * 0.8)} ${f(-rr)} ${f(rr * 0.7)} q${f(-rr * 0.8)} ${f(-rr * 0.1)} ${f(-rr)} ${f(-rr * 0.6)} Z" fill="${v.mud}" opacity="0.75"/>`;
  const spot = (x, y, rx, ry, col) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${col}"/>`;
  if (v.patches) r += spot(+bx(-14), +by(28), 9, 6, v.patches) + spot(+bx(14), +by(20), 11, 8, v.patches) + spot(+bx(32), +by(30), 5, 4, v.patches) + spot(+bx(-2), +by(12), 5, 3.4, v.patches);
  if (v.sweat) for (const [x, y] of [[-20, 34], [-6, 38], [8, 39], [22, 36], [-12, 26], [14, 30], [30, 24]]) r += spot(+bx(x), +by(y), 1.3, 1.8, v.sweat) + spot(+bx(x) - 0.4, +by(y) - 0.6, 0.45, 0.6, '#FFFFFF');
  if (v.mud) r += blob(+bx(-18), +by(5), 4) + blob(+bx(-8), +by(9), 2.4) + blob(+bx(22), +by(6), 3.4) + blob(+bx(30), +by(14), 2);
  if (!o.back) r += headSvg;
  s += `<g transform="rotate(${f(o.lean || 0)} 0 ${f(y0 - 18)})">${r}</g>`;
  // vordere (nahe) Beine
  s += legAt('nf', -28 * L, 14, v.body, v.nail) + legAt('nb', 16 * L, 15, v.body, v.nail);
  if (v.mud) s += blob(-28 * L + lgs.nf[0], -4 - lgs.nf[1], 3.6) + blob(16 * L + lgs.nb[0], -5 - lgs.nb[1], 3.8);
  return `<g transform="scale(${o.back ? -SIZE.v : SIZE.v} ${SIZE.v})">${s}</g>`;
}

// Im Wasser: nur der obere Rand des Kopfes schaut heraus (Ohren, Augen, Nasenlöcher), Wasserlinie y=0, Ringe und Blasen.
// o: sink (wie tief, 0 = Augen ganz draußen), ring (0..1 Größe der Wellenringe), bubbles [[x, y, r]], splash (0..1),
// head {eye, ear, flare}, dx (Kopf seitlich)
let clipN = 0;
// Wasserring in zwei Hälften: die hintere liegt hinter dem Kopf, die vordere davor (sonst läuft die Welle über den Kopf)
function ringHalves(cx, cy, rx, ry, attr) {
  const L = `${f(cx - rx)} ${f(cy)}`, R = `${f(cx + rx)} ${f(cy)}`;
  return [`<path d="M${L} A${f(rx)} ${f(ry)} 0 0 1 ${R}" fill="none" ${attr}/>`, `<path d="M${L} A${f(rx)} ${f(ry)} 0 0 0 ${R}" fill="none" ${attr}/>`];
}
function water(o = {}) {
  const v = V(), sink = o.sink || 0, k = v.head, id = `hw${clipN++}`;
  const rg = o.ring ?? 0.5, back = [], front = [];
  const add = ([b, fr]) => { back.push(b); front.push(fr); };
  add(ringHalves(-4, 1, (34 + 14 * rg) * k, (5.5 + 2 * rg) * k, `stroke="#DDF2EC" stroke-width="0.7" opacity="${f(0.55 - 0.4 * rg)}"`));
  add(ringHalves(-4, 0.5, 28 * k, 4.2 * k, `stroke="#DDF2EC" stroke-width="1" opacity="0.8"`));
  let drops = '';
  if (o.splash) {   // Platscher beim Abtauchen: Tropfen fliegen hoch und fallen, ein großer Ring läuft aus
    const sp = o.splash;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (0.15 + 0.7 * i / 8), d = 14 + 22 * sp, h = Math.sin(Math.PI * sp) * (16 + (i % 3) * 7);
      drops += `<ellipse cx="${f(-4 + Math.cos(a) * d)}" cy="${f(-h)}" rx="${f(2.2 - sp)}" ry="${f(2.8 - sp)}" fill="#EAF7F3" opacity="${f(1 - sp * 0.8)}"/>`;
    }
    add(ringHalves(-4, 1, 20 + 40 * sp, 4 + 7 * sp, `stroke="#EAF7F3" stroke-width="${f(2.4 - 1.8 * sp)}" opacity="${f(1 - sp)}"`));
  }
  let s = `<clipPath id="${id}"><rect x="-80" y="-90" width="160" height="90"/></clipPath>` + back.join('');
  s += `<g clip-path="url(#${id})"><g transform="translate(${f(18 * k + (o.dx || 0))} ${f(12 * k + sink)})">${head({ ...(o.head || {}), rot: 0 })}</g></g>`;
  s += front.join('') + drops;
  for (const [x, y, r] of o.bubbles || []) s += `<circle cx="${f(x * k)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="#EAF7F3" stroke-width="0.8"/>`;
  return s;
}

// ---------- Bewegungen ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
// Kreuzgang: Fuß vorn/hinten (cos) und angehoben, wenn er nach vorn schwingt (sin > 0)
const gait = (p, A, H) => {
  const leg2 = (q) => [A * Math.cos(TAU * p + q), H * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: leg2(0), fb: leg2(0), ff: leg2(Math.PI), nb: leg2(Math.PI) };
};
const STAND = { nf: [0, 0], nb: [0, 0], ff: [0, 0], fb: [0, 0] };
// Stehen (48): atmet, wackelt mit den Ohren, blinzelt langsam (schweres Lid), Schwänzchen wedelt
function idleO(p) {
  const br = Math.sin(TAU * p);
  return {
    legs: STAND, bob: 0.6 * br, tail: 25 * Math.sin(TAU * p * 3) * bump(p, 0.55, 0.85),
    head: { rot: 2 * Math.sin(TAU * p), ear: -10 * bump(p, 0.2, 0.26) - 10 * bump(p, 0.3, 0.36), eye: p > 0.7 && p < 0.76 ? 'closed' : 'sleepy' },
  };
}
// Laufen (12): gemütlicher Kreuzgang, schwer, leicht wiegend
const WALK_A = 6;
function walkO(p) {
  return { legs: gait(p, WALK_A, 3), bob: 1 * Math.abs(Math.sin(TAU * p)), lean: 1.2 * Math.sin(TAU * p), tail: 10 * Math.sin(TAU * p),
    head: { rot: 2 * Math.sin(TAU * p * 2) } };
}
// Rennen (12): erschrocken zurück zum Wasser, große Schritte, Ohren angelegt, Augen weit
function runO(p) {
  return { legs: gait(p, 9, 6), bob: 3 * Math.abs(Math.sin(TAU * p)), lean: -3 * Math.cos(TAU * p), tail: 30,
    head: { rot: -6, ear: 30, eye: 'wide' } };
}
// Grasen (48): Kopf tief am Boden, kaut, hebt ihn kurz an
function grazeO(p) {
  const up = bump(p, 0.62, 0.9), chew = (1 - up) * Math.max(0, Math.sin(TAU * p * 6));
  return { legs: STAND, bob: 0.3 * Math.sin(TAU * p), lean: -5 * (1 - up), hx: -1, hy: 13 * (1 - up), tail: 12 * Math.sin(TAU * p * 2),
    head: { rot: -30 * (1 - up), mouth: 0.25 * chew, eye: up > 0.5 ? 'sleepy' : 'closed' } };
}
// Schnuppern (24): an der Forscherin, Kopf gereckt, Nasenlöcher weit, blinzelt einmal richtig auf
function sniffO(p) {
  const s = Math.max(0, Math.sin(TAU * p * 4));
  return { legs: STAND, bob: 0.4, hx: -3, hy: -1, lean: 2, tail: 8 * Math.sin(TAU * p),
    head: { rot: 8 + 3 * s, flare: s, ear: -8, eye: p > 0.55 && p < 0.75 ? 'open' : 'sleepy' } };
}
// Erschrecken (12): zuckt zusammen, kleiner Hüpfer rückwärts, Augen weit auf, Ohren hoch
function startleO(p) {
  const h = 6 * bump(p, 0.1, 0.6);
  return { legs: { nf: [3 * h / 6, h], ff: [3 * h / 6, h], nb: [0, 0], fb: [0, 0] }, bob: h * 0.5, lean: 6 * bump(p, 0.05, 0.8), tail: 40,
    head: { rot: 10 * bump(p, 0.05, 0.9), ear: -20, eye: 'wide', mouth: 0.4 * bump(p, 0.1, 0.5) } };
}
// Alarmbereit (24, Schleife): bleibt stocksteif stehen, Kopf hoch zu dir, Ohren aufgestellt und zuckend, schnaubt zweimal
// (Nasenlöcher weit), Augen offen statt schläfrig, Schwänzchen steif
function alarmO(p) {
  const snort = Math.max(bump(p, 0.08, 0.22), bump(p, 0.5, 0.64));
  return { legs: STAND, bob: -0.4 - 0.6 * snort, hx: -1, hy: -1.5, lean: 3 + snort, tail: 18,
    head: { rot: 7 + 2 * snort, ear: -22 + 10 * bump(p, 0.3, 0.38) + 10 * bump(p, 0.78, 0.86), flare: snort, eye: 'open' } };
}
// Rufen (24): Kopf hoch, Maul weit auf (tiefes Grunzen)
function callO(p) {
  const e = p < 0.2 ? Math.sin(Math.PI / 2 * p / 0.2) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return { legs: STAND, bob: e, lean: 3 * e, head: { rot: 16 * e, mouth: e * (0.8 + 0.2 * Math.sin(TAU * p * 4)), eye: e > 0.5 ? 'closed' : 'sleepy', ear: -6 * e } };
}
// Freude beim Fang (24): zwei kleine schwere Hüpfer, Augen zugekniffen, Schwänzchen wedelt
function joyO(p) {
  const h = 6 * bump(p, 0, 0.45) + 4 * bump(p, 0.5, 0.92);
  return { legs: { nf: [0, h * 0.6], ff: [0, h * 0.6], nb: [0, h * 0.4], fb: [0, h * 0.4] }, bob: h, lean: -2 * Math.sin(TAU * p * 2),
    tail: 35 * Math.sin(TAU * p * 4), head: { rot: 6 * Math.sin(TAU * p), eye: 'happy', ear: -12 * Math.sin(TAU * p * 2) } };
}
// Im Wasser treiben (48): wippt leicht, Ohren zucken, Blasen steigen, blinzelt
function floatO(p) {
  const q = (p * 2) % 1;
  return { sink: 0.8 * Math.sin(TAU * p), ring: (p * 2) % 1, bubbles: [[-34, -3 - 10 * q, 1.4 + 0.3 * q], [-30, -6 - 8 * ((q + 0.5) % 1), 1]],
    head: { ear: -14 * bump(p, 0.3, 0.36) + 14 * bump(p, 0.36, 0.42), eye: p > 0.8 && p < 0.86 ? 'closed' : 'sleepy' } };
}
// Schwimmen (24): Kopf gleitet, Bugwelle, die Ohren angelegt
function swimO(p) {
  return { sink: 1 + 0.6 * Math.sin(TAU * p * 2), ring: (p * 2) % 1, dx: 0.8 * Math.sin(TAU * p * 2),
    bubbles: [[-38, -2 - 6 * p, 1.2]], head: { ear: 12, eye: 'sleepy' } };
}
// Abtauchen (12): platscht hinein (nach dem Rennen), Kopf versinkt, Tropfen fliegen, Ringe laufen aus
function diveO(p) {
  return { sink: 30 * Math.min(1, p / 0.5), splash: Math.min(1, p / 0.9) || 0.01, ring: p, head: { eye: 'wide', ear: 30 } };
}

const F = (fn, back) => (p) => { VARIANT.id = 'C'; return pose({ ...fn(p), back }); };
const W = (fn) => (p) => { VARIANT.id = 'C'; return water(fn(p)); };
// Weg pro Schritt-Zyklus (für die Bildrate beim Laufen): ein Fuß gleitet in der halben Runde 2·A zurück
const TRAVEL = 4 * WALK_A * SIZE.v;
const ANIM = {
  idle: F(idleO), idleBack: F(idleO, true), walk: F(walkO), walkBack: F(walkO, true), run: F(runO), runBack: F(runO, true),
  graze: F(grazeO), sniff: F(sniffO), startle: F(startleO), alarm: F(alarmO), call: F(callO), joy: F(joyO),
  float: W(floatO), swim: W(swimO), dive: W(diveO),
};

module.exports = { VARIANTS, VARIANT, LOOK, RARE, setLook, SIZE, TRAVEL, head, pose, water, ...ANIM,
  icon: () => { VARIANT.id = 'C'; return pose({ shadow: false }); },
  // Zellen nach gemessenen Umrissen aller Bilder (Kopf beim Rufen und Erschrecken oben, Kopf beim Grasen vorn) mit etwas Rand
  CELLS: { float: { CW: 130, CH: 70, FX: 66, FY: 50 }, swim: { CW: 130, CH: 70, FX: 66, FY: 50 }, dive: { CW: 130, CH: 70, FX: 66, FY: 50 } },
  CELL: { CW: 172, CH: 98, FX: 87, FY: 88 } };
