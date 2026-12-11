// Riesenalk (Eiszeit, Nordatlantik, ausgestorben 1844): flugunfähiger, aufrecht stehender Meeresvogel, schwarz-weiß,
// großer tiefer Schnabel mit weißen Rillen, weißer Fleck vor dem Auge, kleine Stummelflügel, Füße weit hinten.
// Schräg von der Seite, Blick nach links wie Dodo und Ralle. Fußpunkt (0,0).
// 4 Entwürfe (VARIANTS), gewählt B. Zusätze für seltene Varianten (LOOK): tuft (Schopf, Farbe), spots (Tupfen auf dem Rücken),
// cheek (Wangenfleck), eyeCol (Iris), feet (Fußfarbe über foot).
const f = (n) => (+n).toFixed(2);

const VARIANTS = {
  A: { label: 'Naturnah: schlank, aufrecht, tiefschwarz, großer Rillenschnabel',
    back: '#22272E', backL: '#353C45', belly: '#F4F2EC', bellyD: '#DCD9D0', bill: '#1C2026', groove: '#E9E6DC', patch: '#F4F2EC', foot: '#2A2E33',
    h: 1, w: 1, head: 1, eye: 1.3, sclera: false, billLen: 1, billDeep: 1, grooves: 3, patchR: 1, throat: false, lean: 6 },
  B: { label: 'Freundlich: rundlich, großer Kopf und Augen, kurzer Schnabel',
    back: '#2A3038', backL: '#3E4651', belly: '#FAF8F2', bellyD: '#E3E0D6', bill: '#2A2F36', groove: '#F4F1E6', patch: '#FAF8F2', foot: '#3A3F45',
    h: 0.9, w: 1.22, head: 1.25, eye: 2.4, sclera: true, billLen: 0.75, billDeep: 0.9, grooves: 2, patchR: 0.85, throat: false, lean: 2 },
  C: { label: 'Stattlich: groß, langer Hals, Schnabel mit kräftigen weißen Bändern',
    back: '#1D2229', backL: '#2F3640', belly: '#F2F0EA', bellyD: '#D8D5CB', bill: '#16191E', groove: '#FFFFFF', patch: '#F2F0EA', foot: '#24282D',
    h: 1.18, w: 0.95, head: 0.95, eye: 1.3, sclera: false, billLen: 1.15, billDeep: 1.15, grooves: 4, patchR: 1.15, throat: false, lean: 8, neck: 1.25 },
  D: { label: 'Winterkleid: braunschwarzer Rücken, weiße Kehle, weißer Augenstrich',
    back: '#3A3430', backL: '#4E4741', belly: '#F6F3EC', bellyD: '#DEDAD0', bill: '#2B2622', groove: '#EDE6D6', patch: '#F6F3EC', foot: '#3A3531',
    h: 1, w: 1.05, head: 1.05, eye: 1.6, sclera: false, billLen: 1, billDeep: 1, grooves: 3, patchR: 0.7, throat: true, stripe: true, lean: 5 },
};
const VARIANT = { id: 'B' };                // gewählt am 10. Dezember 2026 (Andre: niedlich, Kontrast zu den Riesen)
// Varianten im Spiel (plan.md 5.9, gewählt 10. Dezember 2026, Entwürfe in auk-varianten-selten.cjs)
const RARE = {
  S2: { tier: 'rare', name: { en: 'chocolate auk', de: 'Schoko-Alk' }, say: { en: 'a chocolate auk', de: 'einen Schoko-Alk' },
    look: { back: '#4A3428', backL: '#644A3A', bill: '#3A2A22', foot: '#4A3A30' } },
  S5: { tier: 'rare', name: { en: 'speckled auk', de: 'Tupfen-Alk' }, say: { en: 'a speckled auk', de: 'einen Tupfen-Alk' },
    look: { spots: '#C9D2DA' } },
  E3: { tier: 'epic', name: { en: 'golden auk', de: 'Goldbrust-Alk' }, say: { en: 'a golden auk', de: 'einen Goldbrust-Alk' },
    look: { belly: '#F2D27A', bellyD: '#DDB65A', patch: '#FFF4D0', cheek: '#E07050' } },
  E4: { tier: 'epic', name: { en: 'ice auk', de: 'Eis-Alk' }, say: { en: 'an ice auk', de: 'einen Eis-Alk' },
    look: { back: '#7FB4D0', backL: '#A6D0E4', bill: '#3E6A80', groove: '#FFFFFF', foot: '#5E8AA0', tuft: '#FFFFFF' } },
};
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

// Schwimmfuß (nach links), lift: angehoben
const foot = (x, y, col, lift = 0) => `<path d="M${f(x + 3)} ${f(y - lift)} L${f(x - 9)} ${f(y - lift + 1)} L${f(x - 7)} ${f(y - lift - 2.6)} L${f(x + 1)} ${f(y - lift - 3)} Z" fill="${col}"/>`;

// Kopf am Ursprung (Hinterkopf rechts, Schnabel nach links)
function head(v, o = {}) {
  const r = 8.5 * v.head, L = 17 * v.billLen, D = 7.5 * v.billDeep, bx = -r * 0.8;
  let s = v.tuft ? [[-0.2, -1.5, -0.6], [0.25, -1.2, 0.1], [0.5, -0.9, 0.7]].map(([dx, dy, k]) => `<path d="M${f(r * (dx - 0.35))} ${f(-r * 0.7)} L${f(r * (dx + k * 0.3))} ${f(r * dy)} L${f(r * (dx + 0.35))} ${f(-r * 0.6)} Z" fill="${v.tuft}"/>`).join('') : '';
  s += `<circle cx="0" cy="0" r="${f(r)}" fill="${v.back}"/>`;
  if (v.cheek) s += `<ellipse cx="${f(r * 0.2)}" cy="${f(r * 0.45)}" rx="${f(r * 0.38)}" ry="${f(r * 0.26)}" fill="${v.cheek}"/>`;
  if (v.throat) s += `<path d="M${f(-r * 0.9)} ${f(r * 0.2)} C${f(-r * 0.6)} ${f(r * 1.1)} ${f(r * 0.4)} ${f(r * 1.1)} ${f(r * 0.7)} ${f(r * 0.6)} L${f(r * 0.2)} ${f(r * 0.1)} Z" fill="${v.belly}"/>`;
  // Schnabel: hoch, seitlich flach, First gebogen, Spitze leicht hakig; offen: Unterschnabel klappt
  const up = `M${f(bx)} ${f(-D * 0.55)} C${f(bx - L * 0.45)} ${f(-D * 0.95)} ${f(bx - L * 0.9)} ${f(-D * 0.5)} ${f(bx - L)} ${f(D * 0.15)} L${f(bx - L * 0.9)} ${f(D * 0.1)} L${f(bx - L * 0.7)} ${f(D * 0.05)} L${f(bx)} ${f(D * 0.15)} Z`;
  const low = `M${f(bx)} ${f(D * 0.15)} L${f(bx - L * 0.8)} ${f(D * 0.12)} C${f(bx - L * 0.55)} ${f(D * 0.55)} ${f(bx - L * 0.2)} ${f(D * 0.6)} ${f(bx + 1)} ${f(D * 0.5)} Z`;
  s += `<g transform="rotate(${f(o.open || 0)} ${f(bx)} ${f(D * 0.15)})"><path d="${low}" fill="${v.bill}"/></g><path d="${up}" fill="${v.bill}"/>`;
  for (let k = 0; k < v.grooves; k++) {                   // weiße Rillen quer über den Oberschnabel
    const x = bx - L * (0.35 + k * 0.14);
    s += `<path d="M${f(x)} ${f(-D * 0.62 + k * 0.6)} L${f(x - 1.4)} ${f(D * 0.08)}" stroke="${v.groove}" stroke-width="${f(1.1 + (v.billDeep - 1) * 2)}" stroke-linecap="round"/>`;
  }
  // weißer Fleck vor dem Auge (Sommerkleid) bzw. Augenstrich (Winterkleid)
  const ex = -r * 0.15, ey = -r * 0.2;
  if (v.stripe) s += `<path d="M${f(ex - 2)} ${f(ey - 1.2)} L${f(r * 0.9)} ${f(ey - 0.4)} L${f(r * 0.9)} ${f(ey + 1)} L${f(ex - 2)} ${f(ey + 1)} Z" fill="${v.patch}"/>`;
  s += `<ellipse cx="${f(ex - r * 0.32)} " cy="${f(ey - 0.6)}" rx="${f(2.6 * v.patchR)}" ry="${f(3.6 * v.patchR)}" fill="${v.patch}"/>`;
  const er = v.eye;
  if (o.blink) s += `<path d="M${f(ex + 1.2)} ${f(ey + 0.6)} l${f(er * 2.4)} 0" stroke="${v.belly}" stroke-width="1.1" stroke-linecap="round"/>`;
  else {
    if (v.sclera) s += `<circle cx="${f(ex + 1.8)}" cy="${f(ey + 0.4)}" r="${f(er + 1)}" fill="#FFFFFF"/>`;
    if (o.happy) s += `<path d="M${f(ex + 1.8 - er - 0.4)} ${f(ey + 1)} Q${f(ex + 1.8)} ${f(ey - er - 1)} ${f(ex + 1.8 + er + 0.4)} ${f(ey + 1)}" fill="none" stroke="#0E1114" stroke-width="1.4" stroke-linecap="round"/>`;
    else s += `<circle cx="${f(ex + 1.8)}" cy="${f(ey + 0.4)}" r="${f(er)}" fill="${v.eyeCol || '#0E1114'}"/>${v.eyeCol ? `<circle cx="${f(ex + 1.8)}" cy="${f(ey + 0.4)}" r="${f(er * 0.45)}" fill="#0E1114"/>` : ''}<circle cx="${f(ex + 1.2)}" cy="${f(ey - 0.3)}" r="${f(Math.max(0.6, er * 0.35))}" fill="#FFFFFF"/>`;
  }
  // Fisch quer im Schnabel (o.fish 0..1: Größe, beim Schlucken kleiner)
  if (o.fish) { const k = o.fish, fx = bx - L * 0.55, fy = D * 0.3;
    s += `<g transform="translate(${f(fx)} ${f(fy)}) rotate(80) scale(${f(k)})"><path d="M-9 0 C-6 -3.4 4 -3.6 7 0 C4 3.6 -6 3.4 -9 0 Z" fill="#9FB6C4"/><path d="M-9 0 L-14 -3.5 L-13 0 L-14 3.5 Z" fill="#7E97A6"/><path d="M-6 -1 C-2 -2.6 3 -2.4 6 -0.4" fill="none" stroke="#E8F1F5" stroke-width="1.1"/><circle cx="4.4" cy="-0.6" r="0.8" fill="#2C3A44"/></g>`; }
  if (o.bulge) s += `<ellipse cx="${f(r * 0.1)}" cy="${f(r * 0.95)}" rx="${f(r * 0.45 * o.bulge)}" ry="${f(r * 0.35 * o.bulge)}" fill="${v.belly}"/>`;
  return s;
}

// o: lean (Grad nach vorn), walk (0..1 Schritt), flap (Flügel ab, Grad), swim (liegt im Wasser), headDy, open, blink
function pose(o = {}) {
  const v = V(), H = 46 * v.h, W = 13 * v.w, nk = v.neck || 1;
  const lean = (o.lean ?? v.lean) + (o.walk !== undefined ? 6 : 0);
  const step = o.walk !== undefined ? Math.sin(o.walk * Math.PI * 2) : 0;
  let s = '';
  if (!o.swim) {
    if (!o.noShadow) s += `<ellipse cx="2" cy="0" rx="${f(W * 1.1)}" ry="3" fill="#2C3A44" opacity="0.16"/>`;
    s += foot(5, 0, v.foot, Math.max(0, step) * 4) + foot(-1, 0.6, v.foot, Math.max(0, -step) * 4);
  }
  // Rumpf: aufrechte Tropfenform um den Fuß, Brust links weiß
  const cy = -H * 0.5 - 2, rot = o.swim ? -72 : -lean, bob = o.swim ? 0 : Math.abs(step) * -1.2;
  const bodyT = o.swim ? `translate(14 ${f(4 + (o.bob || 0))}) rotate(${rot})` : `translate(0 ${f(bob)}) rotate(${f(rot)} 2 -4)`;
  const top = -H - 4, bot = -2;
  const outline = `M${f(W * 0.75)} ${f(bot)} C${f(W * 1.25)} ${f(bot - H * 0.3)} ${f(W * 1.05)} ${f(top + H * 0.2)} ${f(W * 0.35)} ${f(top)} L${f(-W * 0.45)} ${f(top + 2)}
    C${f(-W * 1.15)} ${f(top + H * 0.35)} ${f(-W * 1.15)} ${f(bot - H * 0.15)} ${f(-W * 0.4)} ${f(bot)} Z`;
  const belly = `M${f(-W * 0.38)} ${f(top + 4)} C${f(-W * 1.08)} ${f(top + H * 0.36)} ${f(-W * 1.08)} ${f(bot - H * 0.15)} ${f(-W * 0.36)} ${f(bot)}
    L${f(W * 0.45)} ${f(bot)} C${f(W * 0.1)} ${f(bot - H * 0.35)} ${f(-W * 0.1)} ${f(top + H * 0.35)} ${f(-W * 0.05)} ${f(top + 4)} Z`;
  const shade = `M${f(W * 0.45)} ${f(bot)} C${f(W * 0.15)} ${f(bot - H * 0.3)} ${f(W * 0.05)} ${f(bot - H * 0.5)} ${f(W * 0.05)} ${f(bot - H * 0.55)} L${f(W * 0.2)} ${f(bot - H * 0.55)} C${f(W * 0.3)} ${f(bot - H * 0.3)} ${f(W * 0.6)} ${f(bot - 4)} ${f(W * 0.75)} ${f(bot)} Z`;
  const flap = o.flap || 0;
  const wing = `<g transform="rotate(${f(-flap)} ${f(W * 0.35)} ${f(top + H * 0.22)})"><path d="M${f(W * 0.15)} ${f(top + H * 0.2)} C${f(W * 0.75)} ${f(top + H * 0.25)} ${f(W * 0.8)} ${f(top + H * 0.55)} ${f(W * 0.45)} ${f(top + H * 0.72)}
    C${f(W * 0.25)} ${f(top + H * 0.55)} ${f(W * 0.05)} ${f(top + H * 0.35)} ${f(W * 0.15)} ${f(top + H * 0.2)} Z" fill="${v.backL}"/></g>`;
  s += `<g transform="${bodyT}"><path d="${outline}" fill="${v.back}"/><path d="${belly}" fill="${v.belly}"/><path d="${shade}" fill="${v.bellyD}" opacity="0.7"/>${v.spots ? [[0.55, 0.25], [0.8, 0.38], [0.45, 0.5], [0.75, 0.62], [0.55, 0.75], [0.85, 0.85], [0.3, 0.3]].map(([a, b]) => `<circle cx="${f(W * a)}" cy="${f(top + H * b)}" r="${f(1.3 * v.w)}" fill="${v.spots}"/>`).join('') : ''}${wing}</g>`;
  // Hals und Kopf: auf der Oberkante des (gekippten) Rumpfes, etwas nach vorn; langer Hals (v.neck) hebt den Kopf
  const r = 8.5 * v.head, th = rot * Math.PI / 180, tx = -W * 0.05 - 2, ty = top + 4;
  const nx = 2 + tx * Math.cos(th) - ty * Math.sin(th), ny = -4 + tx * Math.sin(th) + ty * Math.cos(th) + bob;
  let hx = nx - r * 0.3, hy = ny - r * 0.25 - (nk - 1) * 16 + (o.headDy || 0);
  if (o.swim) { hx = -W * 0.8; hy = -W - 9 + (o.bob || 0) + (o.headDy || 0); }
  else if (nk > 1) s += `<path d="M${f(nx - r * 0.55)} ${f(ny + 3)} L${f(hx - r * 0.5)} ${f(hy)} L${f(hx + r * 0.6)} ${f(hy)} L${f(nx + r * 0.6)} ${f(ny + 3)} Z" fill="${v.back}"/>`
    + `<path d="M${f(nx - r * 0.55)} ${f(ny + 3)} L${f(hx - r * 0.5)} ${f(hy + r * 0.3)} L${f(hx - r * 0.1)} ${f(hy + r * 0.5)} L${f(nx - r * 0.1)} ${f(ny + 4)} Z" fill="${v.belly}"/>`;
  s += `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.headRot || 0)})">${head(v, o)}</g>`;
  // ganzer Vogel: anheben (lift), stauchen (squash < 1: breiter und flacher), kippen (tilt, um die Körpermitte)
  const sq = o.squash || 1;
  if (o.lift || o.tilt || sq !== 1 || o.dx) s = `<g transform="translate(${f(o.dx || 0)} ${f(-(o.lift || 0))}) rotate(${f(o.tilt || 0)} 0 -22) scale(${f(1 + (1 - sq) * 0.6)} ${f(sq)})">${s}</g>`;
  return s;
}

// ---------- Bewegungen (p 0..1, Schleife) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
// Wasserlinie bei y = 0: alles darunter abschneiden, Ring ums Tier
let clipN = 0;
const inWater = (svg, w = 26) => { const id = `aukw${clipN++}`;
  return `<clipPath id="${id}"><rect x="-80" y="-120" width="160" height="${120 + 1}"/></clipPath><g clip-path="url(#${id})">${svg}</g>` +
    `<ellipse cx="-4" cy="0.5" rx="${w}" ry="3.2" fill="none" stroke="#E8F4F8" stroke-width="1.6" opacity="0.85"/>`; };

const idle = (p = 0) => pose({ headDy: Math.sin(p * TAU) * 0.6, blink: p > 0.62 && p < 0.7, headRot: Math.sin(p * TAU) * 2 });
const walk = (p) => pose({ walk: p, tilt: Math.sin(p * TAU) * 7, flap: 18 + Math.sin(p * TAU * 2) * 10, headRot: Math.sin(p * TAU) * 4 });   // watscheln: von Fuß zu Fuß kippen
// ins Wasser hüpfen: ducken, Sprung nach vorn (links), kopfüber hinein
const hop = (p) => {
  const crouch = bump(p, 0, 0.32), air = ramp(p, 0.28, 0.75), dive = ramp(p, 0.5, 1);
  const body = pose({ squash: 1 - crouch * 0.18, lift: Math.sin(Math.PI * Math.min(1, air * 1.1)) * 18 - dive * 26, dx: -air * 34, tilt: -dive * 85, flap: 40 * air });
  return p > 0.62 ? inWater(body, 18 + dive * 10) : body;
};
const swim = (p) => inWater(pose({ swim: true, bob: Math.sin(p * TAU) * 1.2, headRot: Math.sin(p * TAU) * 4 }));
// aufgetaucht und bettelt (Blase zeigt das Spiel): Kopf hoch, Schnabel auf/zu, Flügelchen platschen
const beg = (p) => inWater(pose({ swim: true, bob: Math.sin(p * TAU * 2) * 1.5, headRot: 18, headDy: -3, open: 16 * bump(p, 0.1, 0.4) + 16 * bump(p, 0.55, 0.85), flap: 30 + 20 * Math.sin(p * TAU * 2) }), 30);
// schnappen und schlucken: Fisch im Schnabel, Kopf in den Nacken, Fisch wird kleiner, Beule im Hals, dann zufrieden
const gulp = (p) => pose({ fish: p < 0.6 ? 1 - ramp(p, 0.3, 0.6) * 0.9 : 0, headRot: 34 * bump(p, 0.15, 0.75), open: 10 * bump(p, 0.15, 0.6),
  bulge: bump(p, 0.55, 0.85), happy: p > 0.82, flap: 8 * bump(p, 0.8, 1) });
// freuen: kleine Hüpfer, Flügelchen schlagen, Augen zu
const joy = (p) => { const h = Math.abs(Math.sin(p * TAU * 2));
  return pose({ lift: h * 7, squash: 1 - (1 - h) * 0.1, flap: 30 + 35 * Math.sin(p * TAU * 4), happy: true, headRot: Math.sin(p * TAU * 2) * 6 }); };
// Kopfschütteln (enttäuscht: seltener Fisch geht nicht an ihn)
const shake = (p) => pose({ headRot: Math.sin(p * TAU * 3) * 24 * bump(p, 0, 1), tilt: Math.sin(p * TAU * 3) * 3, headDy: 1, flap: 6 });
// rufen (beim Aufnehmen): Kopf hoch, Schnabel weit auf
const call = (p) => pose({ headRot: 22 * bump(p, 0, 1), open: 26 * bump(p, 0.1, 0.9), flap: 20 * bump(p, 0.2, 0.8), headDy: -2 });
// tauchen (Alk-Halle, hinter dem Unterwasserfenster): ganz unter Wasser, waagerecht, Flügel rudern kräftig (wie ein Pinguin),
// leicht auf und ab. Fußpunkt (0,0) = Körpermitte, damit das Spiel ihn frei im Wasser bewegen kann
const dive = (p) => `<g transform="translate(4 ${f(-22 + Math.sin(p * TAU) * 1.5)}) rotate(${f(-84 + Math.sin(p * TAU) * 4)}) translate(0 24)">${pose({ noShadow: true, flap: 50 + 45 * Math.sin(p * TAU * 2), headRot: 80, walk: 0.25 })}</g>`;

const CELL = { CW: 100, CH: 96, FX: 56, FY: 84 };
const TRAVEL = 14;           // so weit kommt er mit einem Watschel-Zyklus (12 Bilder)
const CELLS = { hop: { CW: 140, CH: 110, FX: 90, FY: 96 } };

module.exports = { VARIANTS, VARIANT, RARE, LOOK, setLook, pose, head, idle, walk, hop, swim, beg, gulp, joy, shake, call, dive, CELL, CELLS, TRAVEL };
