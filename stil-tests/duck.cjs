// Labradorente (Eiszeit/Tal und Küste, ausgestorben um 1878): Meeresente Nordamerikas. Erpel schwarz-weiß: weißer Kopf mit
// schwarzem Scheitelstreif, schwarzer Halsring, schwarzer Körper, weiße Flügel; Schnabel dunkel mit orangem Ansatz,
// vorn weich verbreitert. Weibchen graubraun. Schräg von der Seite, Blick nach links wie Dodo und Alk. Fußpunkt (0,0).
// 4 Entwürfe (VARIANTS), gewählt D. Zusätze für seltene Varianten (LOOK): tuft (Schopf am Hinterkopf), spots (Tupfen auf dem Körper).
const f = (n) => (+n).toFixed(2);

const VARIANTS = {
  A: { label: 'Naturnah: Erpel schwarz-weiß, Scheitelstreif, Halsring, weiße Flügel',
    body: '#22262C', bodyL: '#343A42', belly: '#2C3138', head: '#F4F2EC', cap: '#1E2227', collar: '#1E2227', cheek: null,
    wing: '#F2F0EA', wingD: '#D6D3CA', tip: '#22262C', bill: '#2E3238', billBase: '#E08A3C', leg: '#5E6670',
    w: 1, h: 1, head_: 1, neck: 1, eye: 1.2, sclera: false, billLen: 1, billWide: 1 },
  B: { label: 'Freundlich: rundlich, großer Kopf und Augen, kurzer Schnabel',
    body: '#2E343C', bodyL: '#424A54', belly: '#3A414A', head: '#FAF8F2', cap: '#2A2F36', collar: '#2A2F36', cheek: null,
    wing: '#FAF8F2', wingD: '#E0DDD3', tip: '#2E343C', bill: '#3A3F46', billBase: '#EE9A48', leg: '#E8963E',
    w: 1.05, h: 1.2, head_: 1.35, neck: 0.7, eye: 2.1, sclera: true, billLen: 0.72, billWide: 1.15 },
  C: { label: 'Weibchen-Look: graubraun geschuppt, weißer Flügelspiegel',
    body: '#6E6458', bodyL: '#857A6C', belly: '#8A8072', head: '#9A9082', cap: '#5E554A', collar: null, cheek: '#B4AB9C',
    wing: '#6A6054', wingD: '#5A5248', tip: '#4E473E', spec: '#F4F2EC', scale: '#A39887', bill: '#3E3A36', billBase: '#C9894A', leg: '#6E6A64',
    w: 1, h: 1.05, head_: 1.1, neck: 0.9, eye: 1.6, sclera: false, billLen: 0.95, billWide: 1 },
  D: { label: 'Warm: cremeweißer Kopf, schieferbrauner Körper, oranger Schnabel',
    body: '#4A4440', bodyL: '#5E5752', belly: '#57504B', head: '#F6EEDC', cap: '#3A3430', collar: '#3A3430', cheek: '#EFD9B0',
    wing: '#F6F0E2', wingD: '#DDD4C0', tip: '#4A4440', bill: '#E8913A', billBase: '#2E2A27', billTip: '#3A3430', leg: '#E8913A',
    w: 1.08, h: 1.1, head_: 1.15, neck: 0.85, eye: 1.7, sclera: true, billLen: 0.9, billWide: 1.2 },
};
const VARIANT = { id: 'D' };                // gewählt am 11. Dezember 2026 (Andre)
// Varianten im Spiel (plan.md 5.9, gewählt 11. Dezember 2026, Entwürfe in ente-varianten-selten.cjs); die epischen mit dem Schopf von S4
const RARE = {
  S3: { tier: 'rare', name: { en: 'speckled duck', de: 'Tupfen-Ente' }, say: { en: 'a speckled duck', de: 'eine Tupfen-Ente' },
    look: { spots: '#EDE4D0' } },
  S5: { tier: 'rare', name: { en: 'rusthead duck', de: 'Rostkopf-Ente' }, say: { en: 'a rusthead duck', de: 'eine Rostkopf-Ente' },
    look: { head: '#C8703A', cheek: '#A85A2C' } },
  E1: { tier: 'epic', name: { en: 'white duck', de: 'Weiße Ente' }, say: { en: 'a white duck', de: 'eine weiße Ente' },
    look: { body: '#EEE8DC', bodyL: '#DDD6C8', belly: '#E4DDD0', head: '#FFFFFF', cheek: '#FBEDEE', cap: '#E8DCCC', collar: '#E8DCCC', wing: '#FFFFFF', wingD: '#E4DED2', tip: '#D8CFC0',
      bill: '#EBA0A0', billBase: '#D88888', billTip: '#C87878', leg: '#EBA0A0', tuft: '#D8CCBA' } },
  E4: { tier: 'epic', name: { en: 'star duck', de: 'Sternen-Ente' }, say: { en: 'a star duck', de: 'eine Sternen-Ente' },
    look: { body: '#1C2550', bodyL: '#2C3870', belly: '#232D5E', cap: '#10163A', collar: '#10163A', wing: '#C8D4F0', tip: '#1C2550', spots: '#FFFFFF', tuft: '#10163A' } },
};
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

// Kopf am Ursprung, Schnabel nach links. o.open, o.blink, o.happy
function head(v, o = {}) {
  const r = 7 * v.head_, Lb = 12 * v.billLen, Wb = 3.2 * v.billWide, bx = -r * 0.82, by = r * 0.12;
  let s = v.tuft ? `<path d="M${f(r * 0.1)} ${f(-r * 0.8)} L${f(r * 1.3)} ${f(-r * 0.9)} L${f(r * 0.9)} ${f(-r * 0.55)} L${f(r * 1.25)} ${f(-r * 0.4)} L${f(r * 0.6)} ${f(-r * 0.2)} Z" fill="${v.tuft}"/>` : '';
  s += `<circle cx="0" cy="0" r="${f(r)}" fill="${v.head}"/>`;
  if (v.cheek) s += `<ellipse cx="${f(-r * 0.15)}" cy="${f(r * 0.4)}" rx="${f(r * 0.5)}" ry="${f(r * 0.3)}" fill="${v.cheek}"/>`;
  // Scheitelstreif: vom Schnabelansatz über den Scheitel bis in den Nacken
  if (v.cap) s += `<path d="M${f(bx)} ${f(-r * 0.25)} C${f(-r * 0.5)} ${f(-r * 1.05)} ${f(r * 0.5)} ${f(-r * 1.1)} ${f(r * 0.95)} ${f(-r * 0.3)} L${f(r * 0.7)} ${f(-r * 0.1)} C${f(r * 0.3)} ${f(-r * 0.6)} ${f(-r * 0.3)} ${f(-r * 0.55)} ${f(bx + 1)} ${f(-r * 0.05)} Z" fill="${v.cap}"/>`;
  // Schnabel: flach, vorn breiter und weich gerundet (das Merkmal der Labradorente)
  const open = o.open || 0;
  const low = `M${f(bx + 1)} ${f(by + 0.5)} L${f(bx - Lb * 0.9)} ${f(by + 0.8)} Q${f(bx - Lb - 1)} ${f(by + Wb * 0.6)} ${f(bx - Lb * 0.85)} ${f(by + Wb * 0.85)} L${f(bx + 1)} ${f(by + Wb * 0.55)} Z`;
  const up = `M${f(bx + 1)} ${f(by - Wb * 0.7)} L${f(bx - Lb * 0.75)} ${f(by - Wb * 0.25)} Q${f(bx - Lb - 1.6)} ${f(by - Wb * 0.4)} ${f(bx - Lb - 0.6)} ${f(by + 0.8)} L${f(bx + 1)} ${f(by + 0.6)} Z`;
  s += `<g transform="rotate(${f(open)} ${f(bx + 1)} ${f(by + 0.6)})"><path d="${low}" fill="${v.bill}"/></g><path d="${up}" fill="${v.bill}"/>`;
  if (v.billTip) s += `<path d="M${f(bx - Lb * 0.78)} ${f(by - Wb * 0.3)} Q${f(bx - Lb - 1.6)} ${f(by - Wb * 0.4)} ${f(bx - Lb - 0.6)} ${f(by + 0.8)} L${f(bx - Lb * 0.78)} ${f(by + 0.7)} Z" fill="${v.billTip}"/>`;
  s += `<path d="M${f(bx + 1.5)} ${f(by - Wb * 0.75)} L${f(bx - 2.2)} ${f(by - Wb * 0.55)} L${f(bx - 2.2)} ${f(by + Wb * 0.5)} L${f(bx + 1.5)} ${f(by + Wb * 0.6)} Z" fill="${v.billBase}"/>`;
  const ex = -r * 0.22, ey = -r * 0.12, er = v.eye;
  if (o.blink) s += `<path d="M${f(ex - er)} ${f(ey)} l${f(er * 2)} 0" stroke="#1A1D21" stroke-width="1" stroke-linecap="round"/>`;
  else if (o.happy) s += `<path d="M${f(ex - er - 0.3)} ${f(ey + 0.6)} Q${f(ex)} ${f(ey - er - 1)} ${f(ex + er + 0.3)} ${f(ey + 0.6)}" fill="none" stroke="#1A1D21" stroke-width="1.2" stroke-linecap="round"/>`;
  else {
    if (v.sclera) s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 0.9)}" fill="#FFFFFF"/>`;
    s += `<circle cx="${f(ex - 0.3)}" cy="${f(ey)}" r="${f(er)}" fill="#1A1D21"/><circle cx="${f(ex - 0.8)}" cy="${f(ey - 0.6)}" r="${f(Math.max(0.5, er * 0.35))}" fill="#FFFFFF"/>`;
  }
  return s;
}

// o: swim (schwimmt, Wasserlinie y=0), fly (Flügel hoch 0..1), dive (kopfüber 0..1), walk (0..1), headRot, headDy, open, blink, happy, noShadow
function pose(o = {}) {
  const v = V(), L = 17 * v.w, Hh = 9.5 * v.h, legH = 7;
  const cy = o.swim ? -Hh * 0.45 : o.sit ? -Hh * 0.95 : -Hh - legH;
  const step = o.walk !== undefined ? Math.sin(o.walk * Math.PI * 2) : 0;
  let s = '';
  if (o.sit && !o.noShadow) s += `<ellipse cx="2" cy="0" rx="${f(L * 1.05)}" ry="2.8" fill="#2C3A44" opacity="0.16"/>`;
  if (!o.swim && (!o.fly || o.keepLegs) && !o.sit) {
    if (!o.noShadow) s += `<ellipse cx="2" cy="0" rx="${f(L * 0.9)}" ry="2.6" fill="#2C3A44" opacity="0.16"/>`;
    // Beine mit Schwimmfüßen
    for (const [x, ph] of [[4, 1], [-2, -1]]) {
      const lift = Math.max(0, step * ph) * 3;
      s += `<path d="M${f(x)} ${f(cy + Hh * 0.6)} L${f(x - 0.5)} ${f(-lift)}" stroke="${v.leg}" stroke-width="2" stroke-linecap="round"/>`
        + `<path d="M${f(x + 2)} ${f(-lift)} L${f(x - 6)} ${f(-lift + 0.6)} L${f(x - 5)} ${f(-lift - 2)} L${f(x)} ${f(-lift - 2.2)} Z" fill="${v.leg}"/>`;
    }
  }
  const top = cy - Hh, bot = cy + Hh;
  // Rumpf: vorn runde Brust, hinten spitzer, leicht hochgestellter Schwanz
  const outline = `M${f(-L)} ${f(cy - Hh * 0.1)} C${f(-L * 1.02)} ${f(top - Hh * 0.05)} ${f(-L * 0.2)} ${f(top - Hh * 0.1)} ${f(L * 0.55)} ${f(top + Hh * 0.25)}
    L${f(L * 1.2)} ${f(top + Hh * 0.05)} L${f(L * 1.0)} ${f(cy + Hh * 0.25)} C${f(L * 0.7)} ${f(bot + Hh * 0.05)} ${f(-L * 0.45)} ${f(bot + Hh * 0.1)} ${f(-L)} ${f(cy - Hh * 0.1)} Z`;
  const belly = `M${f(-L * 0.85)} ${f(cy + Hh * 0.35)} C${f(-L * 0.4)} ${f(bot + Hh * 0.1)} ${f(L * 0.6)} ${f(bot + Hh * 0.05)} ${f(L * 0.95)} ${f(cy + Hh * 0.3)}
    C${f(L * 0.4)} ${f(cy + Hh * 0.55)} ${f(-L * 0.4)} ${f(cy + Hh * 0.6)} ${f(-L * 0.85)} ${f(cy + Hh * 0.35)} Z`;
  let scales = '';
  if (v.scale) for (let i = 0; i < 9; i++) { const x = -L * 0.75 + (i % 5) * L * 0.38 + (i > 4 ? L * 0.19 : 0), y = cy + (i > 4 ? Hh * 0.45 : -Hh * 0.05);
    scales += `<path d="M${f(x - 2.5)} ${f(y)} Q${f(x)} ${f(y + 2.4)} ${f(x + 2.5)} ${f(y)}" fill="none" stroke="${v.scale}" stroke-width="0.9"/>`; }
  // Flügel: gefaltet auf der Seite (weiß beim Erpel), Handschwingen dunkel; fliegt: zwei Flügel hoch
  const fl = o.fly || 0;
  let wing = '';
  let farWing = '';
  if (fl > 0) {
    const sc = o.wing ?? 1;                 // Flügelschlag: 1 ganz oben, unter 0 unten
    // Flügel hoch über dem Rücken, Spitze nach hinten oben; ferner Flügel dunkler dahinter, dunkler Rand, damit Weiß auf hellem Grund sichtbar bleibt
    const wp = (sx, sc) => `M${f(-L * 0.25)} ${f(top + Hh * 0.5)} C${f(-L * 0.35 + sx)} ${f(top - Hh * 1.2 * sc)} ${f(L * 0.3 + sx)} ${f(top - Hh * 2.6 * sc)} ${f(L * 0.95 + sx)} ${f(top - Hh * 3.1 * sc)}
      L${f(L * 0.85 + sx)} ${f(top - Hh * 2.2 * sc)} L${f(L * 0.75 + sx)} ${f(top - Hh * 1.5 * sc)} C${f(L * 0.6)} ${f(top - Hh * 0.6)} ${f(L * 0.45)} ${f(top)} ${f(L * 0.4)} ${f(top + Hh * 0.6)} Z`;
    const tipP = (sx, sc) => `M${f(L * 0.62 + sx)} ${f(top - Hh * 2.55 * sc)} L${f(L * 0.95 + sx)} ${f(top - Hh * 3.1 * sc)} L${f(L * 0.85 + sx)} ${f(top - Hh * 2.2 * sc)} L${f(L * 0.7 + sx)} ${f(top - Hh * 1.9 * sc)} Z`;
    farWing = `<path d="${wp(6, sc * 0.85)}" fill="${v.wingD}" stroke="${v.tip}" stroke-width="0.8"/><path d="${tipP(6, sc * 0.85)}" fill="${v.tip}"/>`;
    wing = `<path d="${wp(0, sc)}" fill="${v.wing}" stroke="${v.tip}" stroke-width="0.8"/><path d="${tipP(0, sc)}" fill="${v.tip}"/>`
      + (v.spec ? `<path d="M${f(L * 0.05)} ${f(top - Hh * 0.6)} L${f(L * 0.4)} ${f(top - Hh * 1.2)} L${f(L * 0.5)} ${f(top - Hh * 0.8)} L${f(L * 0.15)} ${f(top - Hh * 0.2)} Z" fill="${v.spec}"/>` : '')
      + [0.25, 0.45, 0.6].map((k) => `<path d="M${f(L * (0.1 + k * 0.6))} ${f(top - Hh * (0.2 + k * 1.6) * sc)} l${f(L * 0.25)} ${f(-Hh * 0.5 * sc)}" stroke="${v.wingD}" stroke-width="0.9" stroke-linecap="round"/>`).join('');
    // Beine hängen nach hinten (beim Landen nach vorn gestreckt: o.legsFwd)
    if (o.legsFwd) farWing += [2, -3].map((x) => `<path d="M${f(x)} ${f(cy + Hh * 0.7)} L${f(x - 6)} ${f(cy + Hh * 1.5)}" stroke="${v.leg}" stroke-width="1.8" stroke-linecap="round"/><path d="M${f(x - 3)} ${f(cy + Hh * 1.5)} L${f(x - 11)} ${f(cy + Hh * 1.55)} L${f(x - 9)} ${f(cy + Hh * 1.25)} Z" fill="${v.leg}"/>`).join('');
    else if (!o.keepLegs) farWing += [2, -3].map((x) => `<path d="M${f(x + 4)} ${f(cy + Hh * 0.7)} L${f(x + 10)} ${f(cy + Hh * 1.3)}" stroke="${v.leg}" stroke-width="1.8" stroke-linecap="round"/><path d="M${f(x + 9)} ${f(cy + Hh * 1.1)} L${f(x + 14)} ${f(cy + Hh * 1.6)} L${f(x + 9)} ${f(cy + Hh * 1.7)} Z" fill="${v.leg}"/>`).join('');
  } else {
    wing = `<path d="M${f(-L * 0.45)} ${f(top + Hh * 0.45)} C${f(-L * 0.1)} ${f(top + Hh * 0.05)} ${f(L * 0.6)} ${f(top + Hh * 0.2)} ${f(L * 1.05)} ${f(top + Hh * 0.35)}
      C${f(L * 0.7)} ${f(cy + Hh * 0.35)} ${f(-L * 0.1)} ${f(cy + Hh * 0.45)} ${f(-L * 0.45)} ${f(top + Hh * 0.45)} Z" fill="${v.wing}"/>`
      + `<path d="M${f(-L * 0.25)} ${f(cy + Hh * 0.05)} C${f(L * 0.2)} ${f(cy + Hh * 0.35)} ${f(L * 0.6)} ${f(cy + Hh * 0.2)} ${f(L * 0.8)} ${f(cy - Hh * 0.05)}" fill="none" stroke="${v.wingD}" stroke-width="1.2"/>`
      + `<path d="M${f(L * 0.55)} ${f(top + Hh * 0.3)} L${f(L * 1.1)} ${f(top + Hh * 0.35)} L${f(L * 0.75)} ${f(cy + Hh * 0.1)} Z" fill="${v.tip}"/>`;
    if (v.spec) wing += `<path d="M${f(L * 0.05)} ${f(cy - Hh * 0.05)} L${f(L * 0.5)} ${f(cy - Hh * 0.1)} L${f(L * 0.48)} ${f(cy + Hh * 0.12)} L${f(L * 0.05)} ${f(cy + Hh * 0.2)} Z" fill="${v.spec}"/>`;
  }
  // Hals und Kopf vorn oben
  const r = 7 * v.head_, nk = v.neck;
  const nx = -L * 0.72, ny = top + Hh * 0.35;
  const hx = -L * 0.82 - (o.headDx || 0), hy = top - 4 - 6 * nk + (o.headDy || 0);
  const neck = o.tuck ? '' : `<path d="M${f(nx - r * 0.45)} ${f(ny + 3)} L${f(hx - r * 0.55)} ${f(hy + r * 0.2)} L${f(hx + r * 0.55)} ${f(hy + r * 0.2)} L${f(nx + r * 0.75)} ${f(ny + 2)} Z" fill="${v.head}"/>`
    + (v.collar ? `<path d="M${f(nx - r * 0.5)} ${f(ny + 2.5)} L${f(nx - r * 0.42 + (hx - nx) * 0.3)} ${f(ny - 2 + (hy - ny) * 0.25)} L${f(nx + r * 0.7 + (hx - nx) * 0.3)} ${f(ny - 2.6 + (hy - ny) * 0.25)} L${f(nx + r * 0.78)} ${f(ny + 1.5)} Z" fill="${v.collar}"/>` : '');
  const tilt = o.tilt || 0;
  s += `<g transform="rotate(${f(tilt)} 0 ${f(cy)})">${farWing}<path d="${outline}" fill="${v.body}"/><path d="${belly}" fill="${v.belly}" opacity="0.9"/>${scales}${v.spots ? [[-0.7, -0.3], [-0.45, 0.3], [-0.2, -0.45], [0.05, 0.45], [0.3, -0.1], [0.6, 0.35], [0.85, -0.2], [-0.85, 0.2]].map(([a, b]) => `<circle cx="${f(L * a)}" cy="${f(cy + Hh * b)}" r="${f(1.2 * v.w)}" fill="${v.spots}"/>`).join('') : ''}`
    + `<path d="M${f(-L * 0.2)} ${f(top + Hh * 0.15)} C${f(L * 0.2)} ${f(top + Hh * 0.05)} ${f(L * 0.5)} ${f(top + Hh * 0.2)} ${f(L * 0.55)} ${f(top + Hh * 0.25)}" fill="none" stroke="${v.bodyL}" stroke-width="1.4"/>`
    + (o.tuck ? `${wing}<g transform="translate(${f(-L * 0.25)} ${f(top + 1 + (o.headDy || 0))}) scale(-1 1) rotate(-8)">${head(v, o)}</g></g>`
      : `${neck}<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.headRot || 0)})">${head(v, o)}</g>${wing}</g>`);
  if (o.lift || o.dx) s = `<g transform="translate(${f(o.dx || 0)} ${f(-(o.lift || 0))})">${s}</g>`;
  return s;
}

// Wasserlinie bei y = 0: alles darunter abschneiden, Ring ums Tier (hintere Hälfte hinter, vordere vor dem Tier)
let clipN = 0;
const inWater = (svg, w = 24) => { const id = `duckw${clipN++}`;
  return `<path d="M${f(-w - 4)} 0.5 A${f(w)} 3 0 0 1 ${f(w - 4)} 0.5" fill="none" stroke="#E8F4F8" stroke-width="1.5" opacity="0.8"/>`
    + `<clipPath id="${id}"><rect x="-90" y="-140" width="180" height="140.5"/></clipPath><g clip-path="url(#${id})">${svg}</g>`
    + `<path d="M${f(-w - 4)} 0.5 A${f(w)} 3 0 0 0 ${f(w - 4)} 0.5" fill="none" stroke="#E8F4F8" stroke-width="1.5" opacity="0.85"/>`; };
// gründeln / abtauchen: kopfüber, nur Hinterteil und Schwanz schauen heraus
const diveDown = (p = 0) => { const v = V(), k = Math.sin(p * Math.PI * 2) * 2;
  const feet = [[-3, k], [3, -k]].map(([x, d]) => `<path d="M${f(x)} -14 L${f(x + 1 + d)} -21" stroke="${v.leg}" stroke-width="1.8" stroke-linecap="round"/><path d="M${f(x - 2 + d)} -24 L${f(x + 4 + d)} -23 L${f(x + 1 + d)} -19 Z" fill="${v.leg}"/>`).join('');
  return inWater(`<g transform="translate(6 14) rotate(-70)">${pose({ swim: true, headDy: 6 })}</g>${feet}`, 16); };

// ---------- Bewegungen (p 0..1, Schleife) ----------
// Nur von vorn wie der Alk (kleine Tiere werden im Spiel nicht von hinten gezeichnet)
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const drops = (p, n = 4, r = 12) => Array.from({ length: n }, (_, i) => { const side = i % 2 ? 1 : -1, k = 1 + Math.floor(i / 2) * 0.35, t = p;
  return `<circle cx="${f(side * (r + 4) * k * (0.8 + t * 0.6) - 4)}" cy="${f(-2 - Math.sin(Math.PI * Math.min(1, t * 1.2)) * 9 * k)}" r="1.2" fill="#BFE3EE" stroke="#7FB8CC" stroke-width="0.4" opacity="${f(1 - t * 0.8)}"/>`; }).join('');

const idle = (p = 0) => pose({ headDy: Math.sin(p * TAU) * 0.5, headRot: Math.sin(p * TAU) * 3, blink: p > 0.62 && p < 0.69 });
const walk = (p) => pose({ walk: p, tilt: Math.sin(p * TAU) * 6, headRot: Math.sin(p * TAU) * 4, headDy: -Math.abs(Math.sin(p * TAU)) });   // watscheln
const swim = (p) => inWater(pose({ swim: true, lift: Math.sin(p * TAU) * 0.7, headRot: Math.sin(p * TAU) * 3, blink: p > 0.7 && p < 0.76 }));
// abtauchen: Kopf vor, kopfüber hinein, verschwindet, Ring weitet sich, Blasen
const dive = (p) => { const tip = ramp(p, 0.15, 0.55), sink = ramp(p, 0.45, 0.85), v = V();
  const k = Math.sin(p * TAU * 3) * 2 * bump(p, 0.4, 0.8);
  const feet = sink > 0.05 && sink < 0.9 ? [[-3, k], [3, -k]].map(([x, d]) => `<path d="M${f(x)} ${f(-10 + sink * 18)} L${f(x + 1 + d)} ${f(-17 + sink * 18)}" stroke="${v.leg}" stroke-width="1.8" stroke-linecap="round"/>`).join('') : '';
  const bub = p > 0.8 ? [[-6, 0.8], [3, 0.9], [8, 0.85]].map(([x, t]) => `<circle cx="${x}" cy="${f(-2 - (p - t) * 20)}" r="1.4" fill="none" stroke="#E8F4F8" stroke-width="0.9" opacity="${f(p > t ? 1 : 0)}"/>`).join('') : '';
  return inWater(`<g transform="translate(${f(-6 * tip)} ${f(sink * 26)}) rotate(${f(-70 * tip)} -10 -4)">${pose({ swim: true, headDy: 4 * tip })}</g>${feet}`, 22 + 8 * ramp(p, 0.4, 1)) + bub; };
// auftauchen: schießt aus dem Wasser hoch, schüttelt den Kopf, Tropfen fliegen
const surface = (p) => { const up = ramp(p, 0, 0.3), shake = bump(p, 0.35, 0.8);
  return inWater(pose({ swim: true, lift: -22 * (1 - up) + 3 * bump(p, 0.22, 0.4), headRot: Math.sin(p * TAU * 4) * 22 * shake, blink: shake > 0.2 }), 22 + 6 * bump(p, 0.15, 0.6))
    + (p > 0.35 && p < 0.85 ? drops((p - 0.35) / 0.5) : ''); };
// fliegen (Schleife): Flügelschlag, schnattert dabei
const fly = (p) => pose({ fly: 1, wing: 0.55 + 0.45 * Math.cos(p * TAU), lift: 8 + Math.sin(p * TAU) * 2, open: 18 * bump(p % 0.5, 0.05, 0.3), headDy: -1 });
// auffliegen aus dem Wasser: Flügel hoch, läuft übers Wasser, hebt ab, Spritzer
const takeoff = (p) => { const up = ramp(p, 0.3, 1), w = 0.55 + 0.45 * Math.cos(p * TAU * 3);
  const body = pose({ fly: 1, wing: w, lift: up * 26 - 2, open: 20 * bump(p, 0.05, 0.3) + 20 * bump(p, 0.4, 0.6), headDy: -1, tilt: -8 * (1 - up) });
  return (p < 0.35 ? inWater(body, 26) : body) + (p > 0.15 && p < 0.7 ? drops((p - 0.15) / 0.55, 6, 16) : ''); };
// landen auf dem Wasser: Füße vor, Flügel hoch, rutscht ein Stück, Spritzer, faltet die Flügel
const land = (p) => { const down = ramp(p, 0, 0.45);
  if (p < 0.5) return pose({ fly: 1, wing: 0.8 + 0.2 * Math.sin(p * TAU * 2), legsFwd: true, lift: 26 * (1 - down), dx: 14 * (1 - down), tilt: 10 });
  return inWater(pose({ swim: true, lift: 2 * bump(p, 0.5, 0.75) }), 22 + 10 * bump(p, 0.5, 0.9)) + (p < 0.85 ? drops((p - 0.5) / 0.35, 5, 14) : ''); };
// schlafen am Ufer: sitzt, Kopf auf dem Rücken, atmet
const sleep = (p) => pose({ sit: true, tuck: true, blink: true, headDy: Math.sin(p * TAU) * 0.5, lift: Math.sin(p * TAU) * 0.4 });
// rufen (beim Aufnehmen): zweimal Quak, Kopf hoch
const call = (p) => pose({ headRot: 16 * (bump(p, 0.05, 0.45) + bump(p, 0.5, 0.9)), open: 26 * (bump(p, 0.08, 0.4) + bump(p, 0.53, 0.85)), headDy: -2 * bump(p, 0, 1) });
// freuen: kleine Hüpfer, Flügel kurz auf, Augen zu
const joy = (p) => { const h = Math.abs(Math.sin(p * TAU * 2));
  return pose({ lift: h * 6, happy: true, headRot: Math.sin(p * TAU * 2) * 6, fly: h > 0.5 ? 1 : 0, keepLegs: true, wing: 0.3 + h * 0.5 }); };

// unter Wasser rudern (Alk-Halle, hinter dem Unterwasserfenster): flach, Kopf leicht gesenkt, Schwimmfüße paddeln hinten
const under = (p) => { const v = V(), k = Math.sin(p * TAU * 2);
  const feet = [[0, k], [1, -k]].map(([i, d]) => { const x = 13 + i * 3, y = -3 + i;
    return `<path d="M${f(x - 6)} ${f(y - 2)} L${f(x + 2)} ${f(y + d * 2)}" stroke="${v.leg}" stroke-width="1.8" stroke-linecap="round"/>`
      + `<path d="M${f(x + 1)} ${f(y - 1.5 + d * 2)} L${f(x + 7)} ${f(y + d * 3)} L${f(x + 1.5)} ${f(y + 2.5 + d * 2)} Z" fill="${v.leg}"/>`; }).join('');
  return `<g transform="translate(0 ${f(Math.sin(p * TAU) * 1)})">${feet}${pose({ swim: true, noShadow: true, tilt: -6, headDy: 3, headDx: 2 })}</g>`; };

const CELL = { CW: 90, CH: 80, FX: 46, FY: 68 };
const CELLS = { fly: { CW: 100, CH: 110, FX: 46, FY: 98 }, takeoff: { CW: 100, CH: 120, FX: 46, FY: 104 }, land: { CW: 110, CH: 120, FX: 46, FY: 104 },
  dive: { CW: 90, CH: 80, FX: 46, FY: 60 }, surface: { CW: 90, CH: 80, FX: 46, FY: 60 }, swim: { CW: 90, CH: 70, FX: 46, FY: 52 }, under: { CW: 100, CH: 60, FX: 46, FY: 40 } };
const TRAVEL = 10;           // so weit kommt sie mit einem Watschel-Zyklus (12 Bilder)
const ANIMS = { idle, walk, swim, dive, surface, fly, takeoff, land, sleep, call, joy, under };

module.exports = { VARIANTS, VARIANT, RARE, LOOK, setLook, pose, head, inWater, diveDown, ...ANIMS, ANIMS, CELL, CELLS, TRAVEL };
