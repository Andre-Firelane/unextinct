// Ameisenigel (Riesenschnabeligel, Megalibgwilia, Australien, plan.md 6f „Der Schnorchler“): Entwürfe A–D als Standbilder.
// Seitlich, Kopf links, Fußpunkt (0,0) unter dem Bauch. Gedrungener Körper mit Stacheln über dem Rücken, Fell darunter,
// lange röhrenförmige Schnauze (Schnorchel), kurze Grabbeine; alle Füße zeigen nach vorn (Andre).
// Posen: stehen, watscheln, Termiten schlecken (Schnauze tief, lange Zunge), schnorcheln (im Wasser, nur die Schnauze
// schaut heraus), eingraben (Alarm: nur ein Stachelfleck bleibt), Freude.
const { C } = require('./chars.cjs');

const f = (v) => +(+v).toFixed(2);
const poly = (pts, col, extra = '') => `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${col}"${extra}/>`;
const blob = (cx, cy, rx, ry, n, rot = 0.3) => 'M' + Array.from({ length: n }, (_, i) => { const a = rot + i / n * Math.PI * 2; return `${f(cx + Math.cos(a) * rx)} ${f(cy + Math.sin(a) * ry)}`; }).join(' L') + ' Z';
const seg = (a, b, wa, wb, c, extra = '') => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c, extra);
};
let CLIP = 0;   // eindeutige clipPath-Namen (mehrere Bilder in einem Bogen)
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

// c: fur/furD/furL Fell, spine/spineD Stachel (Grund/Spitze), snout/snoutL Schnauze, foot/claw, eye
// w/h Körpermaße, sp Stachellänge, rows Stachelreihen, dens Dichte, snoutL Schnauzenlänge, curve Schnauze nach unten,
// hd Kopfgröße, eye Augenradius, btn Knopfauge mit Glanz, bands Stacheln mit Ring in der Mitte, fluff Fellbüschel
const VARIANTS = {
  A: { label: 'A  naturnah: dunkelbraunes Fell, cremegelbe Stacheln mit dunklen Spitzen, lange gerade Schnauze',
    c: { fur: '#4E3E30', furD: '#3A2E24', furL: '#66523F', spine: '#E6D6A8', spineD: '#3A3028', snout: '#3A3330', snoutL: '#58504A', foot: '#3E342C', claw: '#D8CCB0', eye: '#1A1D21' },
    w: 1, h: 1, sp: 6, rows: 3, dens: 1, snoutL: 15, curve: 1.5, hd: 1, eye: 0.9, btn: false },
  B: { label: 'B  freundlich: rund, großer Kopf, Knopfaugen, kürzere Schnauze, warmes Braun, weiche Stacheln',
    c: { fur: '#8A5E3C', furD: '#6E4A2E', furL: '#A8784E', spine: '#F2E4C0', spineD: '#7A5A3A', snout: '#4A3A32', snoutL: '#6A564A', foot: '#5E4430', claw: '#F2E6CC', eye: '#1A1D21' },
    w: 0.95, h: 1.12, sp: 5, rows: 3, dens: 0.85, snoutL: 11, curve: 1, hd: 1.35, eye: 1.7, btn: true },
  C: { label: 'C  Outback-rot: rostrotes Fell, sandfarbene Stacheln mit Ring, lange, nach unten gebogene Schnauze',
    c: { fur: '#94543A', furD: '#73402A', furL: '#AE6B4A', spine: '#EED8A8', spineD: '#5A3020', snout: '#4A3028', snoutL: '#6E4A3A', foot: '#5A3426', claw: '#F0E4C8', eye: '#1A1D21' },
    w: 1.05, h: 0.95, sp: 6.5, rows: 3, dens: 1.1, snoutL: 18, curve: 4.5, hd: 1.05, eye: 1.1, btn: true, bands: true },
  D: { label: 'D  Stachelkugel: fast kugelrund, dichte lange Stacheln, graues Fell, kurze Stupsschnauze',
    c: { fur: '#5E5A56', furD: '#46423F', furL: '#7A7570', spine: '#F4F0E6', spineD: '#2E2A28', snout: '#2E2A28', snoutL: '#4E4A46', foot: '#3E3A36', claw: '#E8E2D4', eye: '#1A1D21' },
    w: 0.88, h: 1.25, sp: 8, rows: 4, dens: 1.35, snoutL: 9, curve: 0.5, hd: 1.15, eye: 1.4, btn: true, fluff: true },
};
const VARIANT = { id: 'D' };   // gewählt: D Stachelkugel (Andre, 21. Dezember 2026)
const LOOK = {};
// Holo-Film (stil-tests/arm-scan-animation.cjs): useSpines(true) sammelt die Stachel-Sätze, spineDefs() gibt sie für <defs>
const SPINE_SETS = new Map();
let SPINES = null;
const useSpines = (on) => { SPINES = on ? SPINE_SETS : null; };
const spineDefs = () => [...SPINE_SETS.values()].map((e) => e.svg).join('');
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 21. Dezember 2026 (echidna-varianten-selten.png)
const RARE = {
  S1: { tier: 'rare', name: { en: 'golden-spined echidna', de: 'Goldstachel' }, say: { en: 'a golden-spined echidna', de: 'ein Goldstachel' },
    look: { c: { fur: '#6E4A2E', furD: '#54381F', furL: '#8A5E3C', spine: '#F2C860', spineD: '#5A3A1A', snout: '#3A2A20', snoutL: '#5A4434', foot: '#4A3424' } } },
  S2: { tier: 'rare', name: { en: 'red echidna', de: 'Rotfell-Igel' }, say: { en: 'a red echidna', de: 'ein Rotfell-Igel' },
    look: { c: { fur: '#94543A', furD: '#73402A', furL: '#AE6B4A', spine: '#EED8A8', spineD: '#5A3020', snout: '#4A3028', snoutL: '#6E4A3A', foot: '#5A3426' } } },
  E3: { tier: 'epic', name: { en: 'night echidna', de: 'Nachtigel' }, say: { en: 'a night echidna', de: 'ein Nachtigel' },
    look: { c: { fur: '#2E3648', furD: '#232A3A', furL: '#3E4860', spine: '#3A4458', spineD: '#F2C230', snout: '#1A2030', snoutL: '#2E3648', foot: '#232A3A', eye: '#F2C230' } } },
  E4: { tier: 'epic', size: 1.2, name: { en: 'giant echidna', de: 'Riesenigel' }, say: { en: 'a giant echidna', de: 'ein Riesenigel' },
    look: { v: { sp: 10, dens: 1.5 }, c: { fur: '#4E4A46', furD: '#3A3734', furL: '#66615C' } } },
};
const SIZE = 2.0;   // Entwurf: Rücken etwa auf Ivys Kniehöhe (größer als ein heutiger Ameisenigel)

// o: legs { nf, nb, ff, fb } Fuß-Versatz u und Hub lift; headRot (Grad, + = Schnauze hoch), headDown (0..1), tongue (Länge),
// eye ('open'|'closed'|'happy'), bob, sink (0..1 eingegraben), swim (im Wasser, Oberfläche bei y = 0), puff (Stacheln
// aufgestellt 0..1), noShadow
function pose(o = {}) {
  const V = { ...VARIANTS[VARIANT.id], ...(LOOK.v || {}) }, K = { ...V.c, ...(LOOK.c || {}) };
  const L = 15 * V.w, H = 9 * V.h, leg = 4, bob = o.bob || 0;
  const cx = 2, cy = -leg - H * 0.78 + bob;
  const legs = o.legs || {};
  let s = '';

  // kurzes Grabbein, Krallen nach vorn (Andre, 22. Dezember 2026: die nach hinten gedrehten Hinterfüße, echt so, sahen
  // im Spiel falsch herum aus; jetzt zeigen alle Füße nach vorn)
  const limb = (x, near, back, c) => {
    const st = c || {}, u = st.u || 0, lift = st.lift || 0, col = near ? K.foot : K.furD, w = near ? 2.6 : 2.2;
    const ty = cy + H * 0.45, fx = x + u, fy = -lift;
    let r = poly([[x - w, ty], [x + w, ty], [fx + w * 0.9, fy - 1.2], [fx - w * 0.9, fy - 1.2]], col);
    const dir = -1;   // Krallenrichtung (vorn)
    r += poly([[fx - w, fy - 1.6], [fx + w, fy - 1.6], [fx + w, fy], [fx - w - 2, fy]], col);
    r += [0, 1, 2].map((k) => { const bx = fx + dir * (w + 0.6) - dir * k * 1.5, by = fy - 0.3 - k * 0.15;
      return poly([[bx, by - 0.7], [bx + dir * 2.4, by + 0.1], [bx, by + 0.4]], K.claw); }).join('');
    return r;
  };

  // Stacheln über dem Rücken: Reihen von außen (Umriss) nach innen, jede nach hinten geneigt; um die Körpermitte gezeichnet.
  // Holo-Film (SPINES an): jeder Stachel-Satz nur einmal in <defs>, das Bild verweist darauf (spart fast alle Daten)
  const spines = () => {
    const puff = SPINES ? Math.round((o.puff || 0) * 20) / 20 : o.puff || 0;
    if (SPINES) {
      const key = JSON.stringify([V.sp, V.rows, V.dens, V.bands, L, H, K.spine, K.spineD, puff, !!o.swim]);
      if (!SPINES.has(key)) SPINES.set(key, { id: `eS${SPINES.size}`, svg: '' });
      const e = SPINES.get(key);
      if (!e.svg) e.svg = `<g id="${e.id}">${spineSet(0, 0, puff)}</g>`;
      return `<use href="#${e.id}" transform="translate(${f(cx)} ${f(cy)})"/>`;
    }
    return spineSet(cx, cy, puff);
  };
  const spineSet = (cx, cy, puff) => {
    let r = '';
    for (let row = 0; row < V.rows; row++) {
      const k = 1 - row * 0.2, rx = L * k * 0.98, ry = H * k * 0.98, n = Math.round((14 - row * 2) * V.dens);
      const t0 = Math.PI + 0.3 + row * 0.1, t1 = 2 * Math.PI - 0.12;
      for (let i = 0; i < n; i++) {
        const j = rnd(i * 7 + row * 31), t = t0 + (t1 - t0) * (i + 0.5 * j) / n;
        const bx = cx + Math.cos(t) * rx, by = cy + Math.sin(t) * ry;
        // Normale der Ellipse, nach hinten gedreht (angelegt), aufgestellt weniger
        let nx = Math.cos(t) / rx, ny = Math.sin(t) / ry; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
        const tilt = (0.75 - puff * 0.55) + (j - 0.5) * 0.2, ca = Math.cos(tilt), sa = Math.sin(tilt);
        const dx = nx * ca - ny * sa, dy = nx * sa + ny * ca;
        const len = V.sp * (0.8 + 0.35 * j) * (1 - row * 0.12) * (1 + puff * 0.25) * (o.swim ? 0.45 : 1), bw = 1.5 * (V.sp / 6) ** 0.5;
        const px = -dy, py = dx, tip = [bx + dx * len, by + dy * len];
        const a = [bx + px * bw, by + py * bw], b2 = [bx - px * bw, by - py * bw];
        r += poly([a, tip, b2], K.spineD);
        const m = 0.62; r += poly([a, [bx + dx * len * m + px * bw * (1 - m), by + dy * len * m + py * bw * (1 - m)], [bx + dx * len * m - px * bw * (1 - m), by + dy * len * m - py * bw * (1 - m)], b2], K.spine);
        if (V.bands) { const q = 0.32; r += poly([[bx + dx * len * q + px * bw * 0.72, by + dy * len * q + py * bw * 0.72], [bx + dx * len * (q + 0.12) + px * bw * 0.65, by + dy * len * (q + 0.12) + py * bw * 0.65], [bx + dx * len * (q + 0.12) - px * bw * 0.65, by + dy * len * (q + 0.12) - py * bw * 0.65], [bx + dx * len * q - px * bw * 0.72, by + dy * len * q - py * bw * 0.72]], K.spineD, ' opacity="0.75"'); }
      }
    }
    return r;
  };

  // Kopf mit Schnauze (Ursprung am Halsansatz, rotiert)
  const head = () => {
    const hs = V.hd, r = 5 * hs;
    const hx = cx - L * 0.88, hy = cy + H * 0.08;
    let h = '';
    h += `<path d="${blob(hx, hy, r * 1.05, r * 0.9, 12, 0.2)}" fill="${K.fur}"/>`;
    h += `<path d="${blob(hx - r * 0.15, hy + r * 0.35, r * 0.75, r * 0.45, 10, 0.1)}" fill="${K.furL}" opacity="0.6"/>`;
    if (V.fluff) h += poly([[hx + r * 0.4, hy - r * 0.8], [hx + r * 0.9, hy - r * 1.25], [hx + r * 1.0, hy - r * 0.6]], K.fur);
    // Schnauze: sich verjüngende Röhre, leicht nach unten gebogen
    const s0 = [hx - r * 0.75, hy + r * 0.2], sl = V.snoutL, cv = V.curve;
    const s1 = [s0[0] - sl * 0.55, s0[1] + cv * 0.3], s2 = [s0[0] - sl, s0[1] + cv];
    h += seg(s0, s1, 2.7 * Math.min(1.2, hs), 1.9, K.snout) + seg(s1, s2, 1.9, 1.2, K.snout);
    h += seg([s0[0], s0[1] - 1.2], [s1[0], s1[1] - 0.9], 0.9, 0.6, K.snoutL, ' opacity="0.8"');
    h += `<ellipse cx="${f(s2[0] + 0.3)}" cy="${f(s2[1])}" rx="1.3" ry="1.2" fill="${K.snout}"/>`;
    h += `<ellipse cx="${f(s2[0] + 0.2)}" cy="${f(s2[1] - 0.4)}" rx="0.45" ry="0.3" fill="#000" opacity="0.5"/>`;
    // Zunge: lang, dünn, rosa, aus der Schnauzenspitze
    if (o.tongue) {
      const tl = o.tongue, ang = Math.atan2(s2[1] - s1[1], s2[0] - s1[0]);
      const pts = []; for (let i = 0; i <= 8; i++) { const d = tl * i / 8; pts.push([s2[0] + Math.cos(ang) * d - Math.sin(ang) * Math.sin(i * 1.4) * 0.7, s2[1] + Math.sin(ang) * d + Math.cos(ang) * Math.sin(i * 1.4) * 0.7]); }
      h += `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')}" stroke="#E07A8A" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
      // Termiten an der Zungenspitze
      const e = pts[pts.length - 1];
      h += [[0.6, -0.4], [-0.5, 0.6], [1.2, 0.5]].map(([dx, dy]) => `<ellipse cx="${f(e[0] + dx)}" cy="${f(e[1] + dy)}" rx="0.55" ry="0.35" fill="#F2E6CC"/>`).join('');
    }
    // Auge
    const ex = hx - r * 0.35, ey = hy - r * 0.2, er = V.eye;
    if (o.eye === 'closed') h += `<path d="M${f(ex - er)} ${f(ey)} l${f(er * 2)} 0" stroke="${C.ink}" stroke-width="0.8" stroke-linecap="round"/>`;
    else if (o.eye === 'happy') h += `<path d="M${f(ex - er)} ${f(ey + 0.4)} Q${f(ex)} ${f(ey - er * 1.1)} ${f(ex + er)} ${f(ey + 0.4)}" stroke="${C.ink}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
    else {
      h += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${K.eye}"/>`;
      if (V.btn) h += `<circle cx="${f(ex - er * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(Math.max(0.35, er * 0.33))}" fill="#fff"/>`;
    }
    // Ohrschlitz
    h += `<path d="M${f(hx + r * 0.45)} ${f(hy - r * 0.45)} q0.8 0.8 0 1.8" stroke="${K.furD}" stroke-width="0.6" fill="none"/>`;
    const hr = (o.headRot || 0) - (o.headDown || 0) * 26;
    return `<g transform="rotate(${f(hr)} ${f(hx + r * 0.7)} ${f(hy)})">${h}</g>`;
  };

  let b = '';
  if (!o.swim) { b += limb(cx - L * 0.5, false, false, legs.ff) + limb(cx + L * 0.5, false, true, legs.fb); }
  // Körper: Fell, Bauch dunkler
  b += `<path d="${blob(cx, cy, L, H, 16, 0.1)}" fill="${K.fur}"/>`;
  b += `<path d="${blob(cx - L * 0.1, cy + H * 0.5, L * 0.78, H * 0.42, 12, 0.2)}" fill="${K.furD}" opacity="0.6"/>`;
  if (V.fluff) b += [[-0.6, 0.55], [-0.2, 0.75], [0.3, 0.7], [0.7, 0.45]].map(([x, y]) => poly([[cx + L * x - 1.5, cy + H * y], [cx + L * x, cy + H * y + 2.6], [cx + L * x + 1.5, cy + H * y]], K.fur)).join('');
  // Stummelschwanz hinten
  b += poly([[cx + L * 0.95, cy - H * 0.1], [cx + L * 1.12, cy + H * 0.05], [cx + L * 0.95, cy + H * 0.25]], K.furD);
  b += spines();
  b += head();
  if (!o.swim) b += limb(cx - L * 0.6, true, false, legs.nf) + limb(cx + L * 0.42, true, true, legs.nb);

  if (o.swim) {
    // im Wasser: schräg mit der Schnauze nach oben, nur die Schnauzenspitze über der Oberfläche
    const W = L * 2.4, r5 = 5 * V.hd, tip = [cx - L * 0.88 - r5 * 0.75 - V.snoutL, cy + H * 0.08 + r5 * 0.2 + V.curve], A = 48;
    const body = `<g transform="translate(${f(-tip[0] - L)} ${f(-tip[1] - 2.2 + (o.wy || 0))}) rotate(${A} ${f(tip[0])} ${f(tip[1])})">${b}</g>`;
    if (o.game) {
      // im Spiel liegt das echte Wasserloch darunter: unter der Oberfläche nur ein dunkler, durchscheinender Umriss,
      // darüber die Schnauzenspitze; dazu die Ringe
      const id = `ecw${++CLIP}`;
      s += `<clipPath id="${id}a"><rect x="-80" y="-80" width="160" height="80"/></clipPath><clipPath id="${id}b"><rect x="-80" y="0" width="160" height="120"/></clipPath>`;
      s += `<g clip-path="url(#${id}b)" opacity="0.3">${body}</g><g clip-path="url(#${id}a)">${body}</g>`;
      const rp = o.rip || 0; s += [0, 0.5].map((k) => { const q = (rp + k) % 1, rw = 2 + q * 6; return `<ellipse cx="${f(-L)}" cy="0.2" rx="${f(rw)}" ry="${f(rw * 0.28)}" fill="none" stroke="#E6F6F6" stroke-width="0.6" opacity="${f(0.9 * (1 - q))}"/>`; }).join('');
      return s;
    }
    s += body;
    const D = H * 3.2; s += poly([[-W, 0], [W, 0], [W - 4, D * 0.6], [W - 12, D], [-W + 12, D], [-W + 4, D * 0.6]], '#5FA6B0', ' opacity="0.88"');
    s += `<path d="M${f(-W)} 0 L${f(W)} 0" stroke="#BFE4E4" stroke-width="0.8"/>`;
    const tx = -L;
    const rp = o.rip || 0; s += [0, 0.5].map((k) => { const q = (rp + k) % 1, rw = 2 + q * 6; return `<ellipse cx="${f(tx)}" cy="0.2" rx="${f(rw)}" ry="${f(rw * 0.28)}" fill="none" stroke="#E6F6F6" stroke-width="0.6" opacity="${f(0.9 * (1 - q))}"/>`; }).join('');
    return s;
  }
  if (!o.noShadow) s += `<ellipse cx="${f(cx)}" cy="0" rx="${f(L * 1.15)}" ry="2.6" fill="${C.ink}" opacity="0.16"/>`;
  if (o.sink) {
    // senkrecht eingegraben: Körper sinkt, nur was über dem Boden ist, bleibt sichtbar; Erdwall drum herum
    const d = o.sink * (H * 2 + leg - 3);
    const id = `ek${++CLIP}`;
    s += `<clipPath id="${id}"><rect x="-60" y="-60" width="120" height="60"/></clipPath>`;
    s += `<g clip-path="url(#${id})"><g transform="translate(0 ${f(d)})">${b}</g></g>`;
    const mw = L * (0.9 + o.sink * 0.5);
    s += poly([[cx - mw - 4, 0.5], [cx - mw, -1.8 * o.sink], [cx - mw * 0.5, -0.6], [cx + mw * 0.5, -0.6], [cx + mw, -2 * o.sink], [cx + mw + 4, 0.5]], '#B07A52');
    s += [[-0.8, -1.6], [0.9, -1.4], [-1.1, -0.4]].map(([x, y]) => `<circle cx="${f(cx + mw * x)}" cy="${f(y * o.sink)}" r="1" fill="#8E5E3C"/>`).join('');
    return s;
  }
  return s + b;
}

const POSES = {
  stand: () => pose({}),
  walk: () => pose({ legs: { nf: { u: -3 }, fb: { u: -3 }, ff: { u: 3, lift: 1.6 }, nb: { u: 3, lift: 1.6 } }, bob: -0.4, headRot: 3 }),
  lick: () => pose({ headDown: 1, tongue: 14, legs: { nf: { u: -2 } } }),
  swim: () => pose({ swim: true }),
  sink: (k = 0.8) => pose({ sink: k, puff: 1 }),
  alarm: () => pose({ puff: 1, headDown: 0.6, bob: 1.2, eye: 'open' }),
  joy: () => pose({ headRot: 14, eye: 'happy', bob: -1, legs: { nf: { lift: 1.6 } } }),
};

// ---------- Bewegungen (Entwurf D, im Spiel SIZE-fach) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const S = (svg) => `<g transform="scale(${SIZE})">${svg}</g>`;
const blink = (p, ...at) => (at.some((a) => p > a && p < a + 0.035) ? 'closed' : 'open');
const tilt = (deg, svg) => `<g transform="rotate(${f(deg)} 0 -6)">${svg}</g>`;
// Kreuzgang mit kurzen Schritten; Watscheln = der Körper kippt bei jedem Schritt leicht
const STEP_A = 2.6, STEP_H = 1.5;
const foot = (q) => ({ u: STEP_A * Math.cos(q), lift: STEP_H * Math.max(0, Math.sin(q)) });
const gaitLegs = (p) => { const a = TAU * p; return { nf: foot(a), fb: foot(a), ff: foot(a + Math.PI), nb: foot(a + Math.PI) }; };

// stehen (48): atmet, Schnauze schnuppert zweimal, blinzelt
const idle = (p) => S(pose({ bob: 0.3 * Math.sin(TAU * p * 2), headRot: 4 * bump(p, 0.3, 0.42) - 2 * bump(p, 0.42, 0.5) + 4 * bump(p, 0.6, 0.72), eye: blink(p, 0.15, 0.85) }));
// watscheln (12): kurze Schritte, kippt hin und her, Schnauze pendelt
const walk = (p) => S(tilt(2.2 * Math.sin(TAU * p * 2), pose({ legs: gaitLegs(p), bob: -0.5 * Math.abs(Math.sin(TAU * p)), headRot: 2 + 2 * Math.sin(TAU * p) })));
// Termiten schlecken (24): Schnauze tief, Zunge schnellt zweimal heraus
const lick = (p) => S(pose({ headDown: 1, legs: { nf: { u: -2 } }, tongue: 14 * Math.max(bump(p, 0.05, 0.45), bump(p, 0.55, 0.95)), eye: blink(p, 0.5) }));
// schnorcheln (48): liegt schräg im Wasser, wippt sanft, Ringe um die Schnauzenspitze
const swim = (p) => S(pose({ swim: true, game: true, wy: 0.4 * Math.sin(TAU * p), rip: p * 2 % 1 }));
// eingraben (24, einmal): stellt die Stacheln auf, sinkt senkrecht in den Boden, Erdwall wächst; rückwärts = wieder heraus
const dig = (p) => { const k = Math.min(1, Math.max(0, (p - 0.15) / 0.8)); return S(k > 0.02 ? pose({ sink: 0.82 * k, puff: 1 }) : pose({ puff: p / 0.15, bob: 1 })); };
// eingegraben (48): nur der Stachelfleck, zittert ab und zu
const hidden = (p) => S(`<g transform="translate(${f(0.35 * Math.sin(TAU * p * 12) * bump(p, 0.4, 0.6))} 0)">${pose({ sink: 0.82, puff: 1 })}</g>`);
// Alarm (24, alarmbereit): Stacheln hoch, Kopf eingezogen, zittert
const alarm = (p) => S(`<g transform="translate(${f(0.3 * Math.sin(TAU * p * 6))} 0)">${pose({ puff: 0.85 + 0.15 * Math.sin(TAU * p * 2), headDown: 0.6, bob: 1.2, eye: blink(p, 0.6) })}</g>`);
// Freude (24): zwei kleine Hüpfer, Schnauze hoch, Augen lachen
const joy = (p) => { const h = bump(p, 0, 0.45) + bump(p, 0.5, 0.95); return S(`<g transform="translate(0 ${f(-2.2 * h)})">${pose({ headRot: 10 + 6 * h, eye: 'happy', puff: 0.3 * h, legs: { nf: { lift: 1 * h }, ff: { lift: 1 * h } } })}</g>`); };
// Ruf (24): Schnauze hoch, schnaubt (Körper bebt)
const call = (p) => S(pose({ headRot: 22 * bump(p, 0, 1), bob: 0.35 * Math.sin(TAU * p * 10) * bump(p, 0.2, 0.85), puff: 0.4 * bump(p, 0.2, 0.85) }));
// schlafen (48): Kopf unter dem Körper, liegt flach, Stacheln angelegt
const sleep = (p) => S(pose({ headDown: 0.7, bob: 2.4 + 0.3 * Math.sin(TAU * p), eye: 'closed' }));

const ANIMS = { idle, walk, lick, swim, dig, hidden, alarm, joy, call, sleep };
const N = { idle: 48, walk: 12, lick: 24, swim: 48, dig: 24, hidden: 48, alarm: 24, joy: 24, call: 24, sleep: 48 };
const CELL = { CW: 150, CH: 170, FX: 76, FY: 92 };
const TRAVEL = 2 * STEP_A * SIZE;   // ein Kreuzgang-Zyklus

module.exports = { VARIANTS, VARIANT, RARE, LOOK, setLook, useSpines, spineDefs, SIZE, pose, POSES, ...ANIMS, ANIMS, N, CELL, TRAVEL };
