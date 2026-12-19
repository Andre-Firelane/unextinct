// Hornschildkröte (Meiolania, Australien, plan.md 6f „Die Pendlerin“): Entwürfe A–D als Standbilder.
// Seitlich wie Waran und Landkrokodil: Kopf links, Fußpunkt (0,0) unter dem Bauch. Anders als die Riesenschildkröte der
// Inseln: flacher, breiter Panzer, Hörner wie ein Rind hinten am Schädel, Keulenschwanz mit Stachelringen. Den Kopf kann
// sie NICHT einziehen (die Hörner passen nicht in den Panzer): Hals und Kopf bleiben immer draußen.
// Posen: stehen, laufen (pendeln), fressen (Kopf tief am Busch), Alarm (Kopf tief, Hörner nach vorn, scharrt),
// Schwanzschlag (Keule hoch, gleich schlägt sie auf = Krach).
const { C } = require('./chars.cjs');

const f = (v) => +(+v).toFixed(2);
const poly = (pts, col, extra = '') => `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${col}"${extra}/>`;
const lerp = (pts) => (x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  return pts[pts.length - 1][1];
};
const seg = (a, b, wa, wb, c) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c);
};

// c: Farben (shell/shellL/shellD Panzer, core Plattenkern, seam Fugen, rim Randplatten, skin/skinL/skinD Haut, horn/hornD, eye)
// SH: Panzerhöhe, SW: halbe Panzerlänge, hornK/spikeK: Hörner/Schwanzstacheln kleiner (Junge), L: Beinhöhe, hs: Kopfgröße, horn: Hornform ('cow' seitlich-hoch, 'long' weit
// ausladend, 'stub' kurz, 'swept' dick nach hinten), TL: Schwanzlänge, club: Keulengröße, knobs: Höcker auf den Platten,
// bigEye: runde freundliche Augen, rings: Wachstumsringe auf den Platten
const VARIANTS = {
  A: { label: 'A  naturnah: olivbraun, flacher Panzer, helle Rinderhörner, zwei Stachelringe am Schwanz',
    c: { shell: '#7A6A48', shellL: '#8E7D58', shellD: '#5E5136', core: '#96855E', seam: '#4A3F2A', rim: '#665838',
      skin: '#8C8676', skinL: '#A39D8C', skinD: '#6E695C', horn: '#E4D8BC', hornD: '#BFB290', eye: '#2C3A44', claw: '#E3D6BC' },
    SH: 17, SW: 30, L: 8, hs: 1.0, horn: 'cow', TL: 20, club: 1.0, rings: false },
  B: { label: 'B  Outback-rot: rostroter Panzer wie Sandstein, ockerfarbene Kerne, weit ausladende Hörner',
    c: { shell: '#94533A', shellL: '#AE6B4A', shellD: '#73402A', core: '#D49A5A', seam: '#5A3020', rim: '#7E4630',
      skin: '#B6A28A', skinL: '#CAB89E', skinD: '#927F68', horn: '#F0E4C8', hornD: '#C9B896', eye: '#2C3A44', claw: '#F0E4C8' },
    SH: 16, SW: 31, L: 8.5, hs: 1.0, horn: 'long', TL: 22, club: 1.0, rings: true },
  C: { label: 'C  freundlich: großer Kopf, runde Augen, kurze Hörnchen, sandgelber Panzer mit Ringen',
    c: { shell: '#B89A5C', shellL: '#CCB070', shellD: '#987D46', core: '#DCC488', seam: '#74603A', rim: '#A2884E',
      skin: '#9EA08A', skinL: '#B4B69E', skinD: '#80826E', horn: '#F2EAD2', hornD: '#CFC4A4', eye: '#2C3A44', claw: '#F2EAD2' },
    SH: 18, SW: 27, L: 8, hs: 1.3, horn: 'stub', TL: 15, club: 0.85, rings: true, bigEye: true },
  D: { label: 'D  Panzer-Koloss: schiefergrau, Höcker auf jeder Platte, dicke Hörner nach hinten, große Stachelkeule',
    c: { shell: '#5C605C', shellL: '#707470', shellD: '#464A47', core: '#7E827C', seam: '#323532', rim: '#4E524E',
      skin: '#8A7E70', skinL: '#A09484', skinD: '#6C6256', horn: '#D8CCB0', hornD: '#AEA088', eye: '#E0A040', claw: '#D8CCB0' },
    SH: 19, SW: 32, L: 8, hs: 1.1, horn: 'swept', TL: 21, club: 1.3, knobs: true },
};
const VARIANT = { id: 'C' };   // gewählt: C freundlich (Andre, 19. Dezember 2026)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 19. Dezember 2026 (meiolania-varianten-selten.png)
const RARE = {
  S2: { tier: 'rare', name: { en: 'red-shelled horned turtle', de: 'Rotpanzer' }, say: { en: 'a red-shelled horned turtle', de: 'ein Rotpanzer' },
    look: { c: { shell: '#94533A', shellL: '#AE6B4A', shellD: '#73402A', core: '#D49A5A', seam: '#5A3020', rim: '#7E4630' } } },
  S5: { tier: 'rare', name: { en: 'knobbly horned turtle', de: 'Höcker-Schildkröte' }, say: { en: 'a knobbly horned turtle', de: 'eine Höcker-Schildkröte' },
    look: { v: { knobs: true, rings: false }, c: { shell: '#8A8676', shellL: '#9E9A88', shellD: '#6E6A5C', core: '#A8A490', seam: '#4E4A40', rim: '#7A7668' } } },
  E2: { tier: 'epic', name: { en: 'opal horned turtle', de: 'Opal-Hornschildkröte' }, say: { en: 'an opal horned turtle', de: 'eine Opal-Hornschildkröte' },
    look: { c: { shell: '#CFDCE0', shellL: '#E6F0F2', shellD: '#AEBEC6', core: '#7FC8C8', seam: '#8E9EAA', rim: '#BCCAD0', skin: '#A8AEB4', skinL: '#C0C6CC', skinD: '#8A9096', horn: '#E8DEF6', hornD: '#C2B0E0', eye: '#9A6FD0' } } },
  E5: { tier: 'epic', name: { en: 'ember horned turtle', de: 'Glut-Hornschildkröte' }, say: { en: 'an ember horned turtle', de: 'eine Glut-Hornschildkröte' },
    look: { c: { shell: '#2A2220', shellL: '#382E2A', shellD: '#1E1816', core: '#F06A3A', seam: '#120E0C', rim: '#241C1A', skin: '#5A4E48', skinL: '#6E605A', skinD: '#443A36', horn: '#F09A5A', hornD: '#C2502E', eye: '#F0A040' } } },
};
const SIZE = 1.45;   // etwas kleiner als der Entwurf 1,6 (Andre, 19. Dezember 2026): Panzer knapp unter Ivys Hüfte

// Horn (nah oder fern), Ansatz an der Schädeloberseite hinten. Rinderhorn: erst seitlich/nach hinten, dann hoch und nach vorn.
function horn(V, K, bx, by, hs, far) {
  const s = hs * (V.hornK || 1) * (far ? 0.88 : 1), col = far ? K.hornD : K.horn, dk = K.hornD;
  const shapes = {
    cow: [[0, 0], [3, -3], [4.2, -7.5], [2.6, -11.5], [-0.6, -13.2]],
    long: [[0, 0], [4.5, -2.4], [7.5, -6.5], [7.4, -11], [4.6, -14.2], [1.8, -15]],
    stub: [[0, 0], [2.2, -2.4], [2.6, -5], [1.2, -6.8]],
    swept: [[0, 0], [5, -1.4], [9, -3.8], [11.2, -7.6], [10.6, -10.4]],
  }[V.horn];
  const w0 = { cow: 2.4, long: 2.4, stub: 2.2, swept: 3.4 }[V.horn];
  const pts = shapes.map(([x, y]) => [bx + x * s * (far ? 0.82 : 1) + (far ? 1.2 : 0), by + y * s]);
  // Umriss: links und rechts der Mittellinie, Breite nimmt zur Spitze ab
  const L2 = [], R2 = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)];
    const dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, w = w0 * s * (1 - i / (pts.length - 1)) ** 0.9 + 0.15;
    L2.push([p[0] - dy / l * w, p[1] + dx / l * w]); R2.push([p[0] + dy / l * w, p[1] - dx / l * w]);
  });
  let o = poly([...L2, ...R2.reverse()], col);
  if (!far) o += poly([...L2.slice(0, 3), ...pts.slice(0, 3).reverse()], dk, ' opacity="0.55"');
  return o;
}

// o: legs { nf, nb, ff, fb } Fuß-Versatz u und Hub lift; headRot (Grad, + = Kopf hoch), headDown (0..1 Kopf tief),
// neck (Hals länger, 0..1), gape (Maul auf), eye ('open'|'closed'|'angry'), tail (Keule hoch, Grad), bob, low (liegt)
function pose(o = {}) {
  const V = { ...VARIANTS[VARIANT.id], ...(LOOK.v || {}) }, K = { ...V.c, ...(LOOK.c || {}) };
  const low = o.low || 0, L = V.L * (1 - low * 0.8), bob = o.bob || 0;
  const sb = -L - 2 + bob, SH = V.SH, SW = V.SW;   // Panzerunterkante, Höhe, halbe Länge
  const xF = -SW, xR = SW + 2;
  // flache, eckige Kuppel: vorn etwas steiler, hinten lang auslaufend
  const TOPP = [[xF, sb - 3], [xF + 4, sb - SH * 0.62], [xF + 12, sb - SH * 0.93], [-4, sb - SH], [10, sb - SH * 0.98], [22, sb - SH * 0.8], [xR - 3, sb - SH * 0.42], [xR, sb - 2.4]];
  const top = lerp(TOPP);
  const rimY = (x) => sb + 0.5 + (x < xF + 3 ? -1.5 : 0);
  const band = (x) => Math.max(rimY(x) - 4.2, top(x) + 1);           // Oberkante der Randplatten
  const mid = (x) => top(x) + (band(x) - top(x)) * 0.48;             // Fuge zwischen Rücken- und Seitenplatten
  const legs = o.legs || {};
  let s = `<ellipse cx="${f(-4)}" cy="0" rx="${f(SW + 14)}" ry="5" fill="${C.ink}" opacity="0.16"/>`;

  // Säulenbein mit Schuppen und Krallen
  const leg = (x, near, c) => {
    const st = c || {}, u = st.u || 0, lift = st.lift || 0, col = near ? K.skin : K.skinD, w = near ? 4.6 : 4;
    const tx = x, ty = sb - 1, fx = x + u, fy = -lift + (near ? 0.6 : -0.8), my = (ty + fy) / 2, mx = (tx + fx) / 2;
    // Elefantenbein: oben breit, in der Mitte etwas schmaler, unten runder Fußballen
    let r = poly([[tx - w, ty], [tx + w, ty], [mx + w * 0.82, my], [fx + w * 0.95, fy - 1.6], [fx + w * 0.7, fy], [fx - w * 0.95, fy], [fx - w * 1.05, fy - 1.6], [mx - w * 0.82, my]], col);
    if (near) r += poly([[tx + w * 0.35, ty], [tx + w, ty], [mx + w * 0.82, my], [fx + w * 0.95, fy - 1.6], [fx + w * 0.7, fy], [fx + w * 0.3, fy]], K.skinD, ' opacity="0.55"');
    if (near) for (const [k, dx] of [[0.25, -1.4], [0.25, 1.6], [0.55, 0]]) { const yy = ty + (fy - ty) * k, xx = tx + (fx - tx) * k + dx; r += poly([[xx - 1.2, yy], [xx, yy - 0.9], [xx + 1.2, yy], [xx, yy + 0.9]], K.skinL, ' opacity="0.7"'); }
    r += [-1, 0, 1].map((k) => { const cx = fx - 0.6 + k * 2.6; return poly([[cx - 1, fy - 0.2], [cx - 2.2, fy + 0.5], [cx + 0.8, fy + 0.4], [cx + 0.6, fy - 0.6]], K.claw); }).join('');
    return r;
  };
  s += leg(xF + 8, false, legs.ff) + leg(xR - 10, false, legs.fb);

  // Schwanz mit Stachelringen und Keule (Gelenk hinten unter dem Panzer)
  const ta = (o.tail || 0) * Math.PI / 180, tx0 = xR - 4, ty0 = sb - 2;
  const tp = (k) => { const d = V.TL * k; return [tx0 + Math.cos(-ta) * d, ty0 + Math.sin(-ta) * d + 2.5 * k * k * Math.cos(ta)]; };
  const tEnd = tp(1);
  s += seg([tx0, ty0], tEnd, 3.4, 1.6, K.skinD) + seg([tx0, ty0 - 1], tp(0.7), 2.2, 1.2, K.skin);
  for (const k of [0.38, 0.62, 0.84]) {
    const p = tp(k), n = 3;
    for (let i = 0; i < n; i++) { const a = -ta - Math.PI / 2 + (i - 1) * 0.9; s += poly([[p[0] - 1.1, p[1]], [p[0] + 1.1, p[1]], [p[0] + Math.cos(a) * 3.2 * (V.knobs ? 1.25 : 1) * (V.spikeK || 1), p[1] + Math.sin(a) * 3.2 * (V.knobs ? 1.25 : 1) * (V.spikeK || 1)]], K.horn); }
    s += `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="1.6" ry="${f(2.4 - k)}" fill="${K.hornD}"/>`;
  }
  const cr = 3.2 * V.club;
  s += `<g transform="translate(${f(tEnd[0])} ${f(tEnd[1])}) rotate(${f(-(o.tail || 0))})">` +
    poly([[-1, -cr * 0.8], [cr * 0.9, -cr], [cr * 1.7, -cr * 0.3], [cr * 1.6, cr * 0.5], [cr * 0.7, cr * 0.9], [-1, cr * 0.6]], K.hornD) +
    poly([[-1, -cr * 0.8], [cr * 0.9, -cr], [cr * 1.5, -cr * 0.5], [cr * 0.5, -cr * 0.2]], K.horn) +
    [[cr * 0.6, -cr * 0.95, -0.4], [cr * 1.3, -cr * 0.7, 0.3], [cr * 1.7, 0, 1.3]].map(([x, y, a]) => poly([[x - 1, y + 0.3], [x + 1, y], [x + Math.cos(a - 1.4) * 3.2 * (V.spikeK || 1), y + Math.sin(a - 1.4) * 3.2 * (V.spikeK || 1)]], K.horn)).join('') +
    `</g>`;

  // Panzer: Fugenfarbe als Grund, darauf Platten mit Kern
  const xs = []; for (let x = xF; x <= xR + 1e-9; x += 1) xs.push(x);
  s += poly([...xs.map((x) => [x, top(x) - 0.4]), [xR, rimY(xR)], ...xs.slice().reverse().map((x) => [x, rimY(x)])], K.seam);
  // Randplatten unten (gezackt)
  const RX = []; for (let x = xF + 1; x < xR - 1; x += (xR - xF) / 9) RX.push(x);
  const rimStep = (xR - xF - 2) / 9;
  RX.forEach((x, i) => {
    const a = x + 0.5, b = x + rimStep - 0.5;
    s += poly([[a, band(a) + 0.5], [b, band(b) + 0.5], [b, rimY(b) - 0.2], [(a + b) / 2, rimY((a + b) / 2) + 1.2], [a, rimY(a) - 0.2]], i % 2 ? K.rim : K.shellD);
  });
  // Seitenplatten (Reihe unten) und Rückenplatten (oben)
  const plate = (a, b, up, dn, colP, i) => {
    const pts = [[a + 0.6, up(a + 0.6) + 0.6], [(a + b) / 2, up((a + b) / 2) + 0.5], [b - 0.6, up(b - 0.6) + 0.6], [b - 0.6, dn(b - 0.6) - 0.6], [a + 0.6, dn(a + 0.6) - 0.6]];
    let r = poly(pts, colP);
    const cx = (a + b) / 2, cy = (up(cx) + dn(cx)) / 2, rx = (b - a) * 0.24, ry = (dn(cx) - up(cx)) * 0.24;
    r += poly([[cx - rx, cy - ry * 0.4], [cx - rx * 0.3, cy - ry], [cx + rx, cy - ry * 0.6], [cx + rx * 0.7, cy + ry], [cx - rx * 0.6, cy + ry * 0.8]], K.core, ' opacity="0.8"');
    if (V.rings) { const k = 0.3, xa = a + (b - a) * k * 0.6, xb = b - (b - a) * k * 0.6; r += `<path d="M${f(xa)} ${f(up(xa) + 1.6)} L${f(xb)} ${f(up(xb) + 1.6)} L${f(xb)} ${f(dn(xb) - 1.6)} L${f(xa)} ${f(dn(xa) - 1.6)} Z" fill="none" stroke="${K.shellD}" stroke-width="0.5" opacity="0.7"/>`; }
    if (V.knobs) r += poly([[cx - 2, up(cx) + 1.6], [cx, up(cx) - 1.8], [cx + 2, up(cx) + 1.6]], K.shellL);
    return r;
  };
  const LB = [xF, xF + 11, xF + 22, xF + 34, xF + 46, xR];             // Seitenplatten-Grenzen
  for (let i = 0; i < LB.length - 1; i++) s += plate(LB[i], LB[i + 1], mid, band, i < 2 ? K.shellL : i > 3 ? K.shellD : K.shell, i);
  const TB = [xF + 3, xF + 15, xF + 28, xF + 41, xR - 2];              // Rückenplatten-Grenzen
  for (let i = 0; i < TB.length - 1; i++) s += plate(TB[i], TB[i + 1], (x) => top(x) + 0.2, mid, i < 1 ? K.shellL : i > 2 ? K.shell : K.shellL, i);
  // Glanz oben links
  s += poly([[xF + 6, top(xF + 6) + 1.2], [xF + 15, top(xF + 15) + 0.9], [xF + 13, top(xF + 13) + 2.6], [xF + 6, top(xF + 6) + 3]], '#FFFFFF', ' opacity="0.16"');

  // Hals und Kopf: Hals kommt vorn unter dem Panzerrand heraus; Kopf breit, kurze Schnauze mit Hornschnabel
  const hd = o.headDown || 0, hs = V.hs, nk = 1 + (o.neck || 0) * 0.5;
  const n0 = [xF + 4, sb - 4], hx = xF - 6.5 * nk, hy = sb - 6 + hd * 9 + bob * 0.3;
  s += seg(n0, [hx + 2, hy + 1], 6, 4.6 * hs, K.skin) + seg([n0[0], n0[1] + 2.5], [hx + 2, hy + 3.4 * hs], 2.4, 2 * hs, K.skinL);
  for (const k of [0.3, 0.55, 0.8]) { const x = n0[0] + (hx + 2 - n0[0]) * k, y = n0[1] + (hy + 1 - n0[1]) * k; s += `<path d="M${f(x)} ${f(y - 3.6)} l-0.9 3.2 l0.9 3.2" fill="none" stroke="${K.skinD}" stroke-width="0.6" opacity="0.8"/>`; }
  const hr = (o.headRot || 0) - hd * 14;
  const P = (pts) => pts.map(([x, y]) => [hx + x * hs, hy + y * hs]);
  const gape = o.gape || 0;
  let h = '';
  // ferne Horn zuerst (hinter dem Kopf)
  h += horn(V, K, hx + 1.6 * hs, hy - 5.6 * hs, hs, true);
  // Unterkiefer
  h += `<g transform="rotate(${f(-gape)} ${f(hx + 1 * hs)} ${f(hy + 1.6 * hs)})">${poly(P([[2, 1.4], [-8.6, 1.6], [-10.6, 2.6], [-8, 4.6], [0, 5.2], [3, 3.6]]), K.skinD)}${poly(P([[-8.6, 1.6], [-10.6, 2.6], [-9.2, 3.4], [-7.6, 2.4]]), K.hornD)}</g>`;
  if (gape) h += poly(P([[1, 1.4], [-8.4, 1.2], [-8, 3], [1, 3.4]]), '#B85A50');
  // Schädel: breit, kantig, kurze Schnauze, Hornplatten auf dem Kopf
  h += poly(P([[4, 2], [4, -3.6], [1.6, -6.6], [-4, -7.2], [-8.4, -5.6], [-11.2, -2.6], [-11.6, 0.6], [-9.6, 1.6], [-2, 2.2]]), K.skin);
  h += poly(P([[1.6, -6.6], [-4, -7.2], [-8.4, -5.6], [-6, -4.6], [-1, -5.2]]), K.skinL);
  h += poly(P([[-11.2, -2.6], [-11.6, 0.6], [-9.6, 1.6], [-8.6, -0.4], [-9.2, -2.8]]), K.hornD);   // Hornschnabel
  h += [[-2.6, -5.6], [0.6, -5]].map(([x, y]) => poly(P([[x - 1.4, y], [x, y - 1], [x + 1.4, y], [x, y + 0.9]]), K.skinD, ' opacity="0.5"')).join('');
  if (!gape) h += `<path d="M${f(hx - 9.6 * hs)} ${f(hy + 1.4 * hs)} L${f(hx + 2 * hs)} ${f(hy + 1.8 * hs)}" stroke="${C.ink}" stroke-width="0.6" opacity="0.45"/>`;
  h += `<ellipse cx="${f(hx - 10.2 * hs)}" cy="${f(hy - 1.6 * hs)}" rx="0.6" ry="0.45" fill="${C.ink}" opacity="0.6"/>`;
  const ex = hx - 5.2 * hs, ey = hy - 3 * hs, er = V.bigEye ? 1.9 : 1.25;
  h += o.eye === 'closed'
    ? `<path d="M${f(ex - er)} ${f(ey)} Q${f(ex)} ${f(ey + er * 0.8)} ${f(ex + er)} ${f(ey)}" fill="none" stroke="${C.ink}" stroke-width="0.8"/>`
    : `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${K.eye === C.ink ? C.ink : K.eye}"/>` +
      (K.eye !== C.ink ? `<circle cx="${f(ex - 0.3)}" cy="${f(ey)}" r="${f(er * 0.55)}" fill="${C.ink}"/>` : '') +
      `<circle cx="${f(ex - er * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(V.bigEye ? 0.6 : 0.38)}" fill="#fff"/>` +
      // böse gucken (Andre, 19. Dezember 2026: beim Sich-Stellen gut erkennbar): Lid schräg über dem Auge, vorn tief,
      // darüber eine dicke dunkle Braue, die zur Schnauze hin abfällt
      (o.eye === 'angry' ? (() => {
        // Neigung gegen die Kopfdrehung ausgleichen, damit die Braue auch mit gesenktem Kopf schräg bleibt
        const A = (32 + Math.max(0, -hr)) * Math.PI / 180, L = er + 1.4, cx = ex, cy = ey - er * 0.55;
        const fr = [cx - Math.cos(A) * L, cy + Math.sin(A) * L], bk = [cx + Math.cos(A) * L, cy - Math.sin(A) * L];
        return poly([[fr[0], fr[1] + 0.2], [bk[0], bk[1] + 0.2], [bk[0], Math.min(bk[1], ey - er - 1.6)], [fr[0], Math.min(bk[1], ey - er - 1.6)]], K.skin) +
          `<path d="M${f(fr[0])} ${f(fr[1])} L${f(bk[0])} ${f(bk[1])}" stroke="${C.ink}" stroke-width="${f(er * 0.75)}" stroke-linecap="round"/>`;
      })() : '');
  // nahes Horn
  h += horn(V, K, hx + 1 * hs, hy - 5.8 * hs, hs, false);
  s += `<g transform="rotate(${f(-hr)} ${f(n0[0] - 6)} ${f(n0[1])})">${h}</g>`;

  s += leg(xF + 6, true, legs.nf) + leg(xR - 12, true, legs.nb);
  // Staub beim Scharren
  if (o.dust) s += [[-2, -2, 2.2], [-6, -4, 1.6], [2, -3.4, 1.4], [-9, -1.6, 1.2]].map(([x, y, r]) => `<circle cx="${f(xF + 6 + x + (legs.nf?.u || 0))}" cy="${y}" r="${r}" fill="#D9B48A" opacity="0.75"/>`).join('');
  return s;
}

const POSES = {
  stand: () => pose({}),
  walk: () => pose({ legs: { nf: { u: -4 }, fb: { u: -4 }, ff: { u: 4, lift: 2 }, nb: { u: 4, lift: 2 } }, bob: -0.4 }),
  eat: () => pose({ headDown: 1, neck: 0.4, gape: 10 }),
  alarm: () => pose({ headDown: 0.8, headRot: -10, eye: 'angry', legs: { nf: { u: -5, lift: 1.5 } }, dust: true, tail: 12 }),
  slam: () => pose({ tail: 48, headRot: 6, eye: 'angry', bob: -0.6 }),
  stare: () => pose({ headDown: 0.7, headRot: -8, eye: 'angry', tail: 6 }),
};

// ---------- Bewegungen (Entwurf C, im Spiel SIZE-fach) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const S = (svg) => `<g transform="scale(${SIZE})">${svg}</g>`;
const blink = (p, ...at) => (at.some((a) => p > a && p < a + 0.035) ? 'closed' : 'open');
// Kreuzgang: nah vorn + fern hinten zusammen, dann die anderen beiden; kurze, schwere Schritte
const STEP_A = 3.2, STEP_H = 1.8;
const foot = (q, k = 1) => ({ u: STEP_A * k * Math.cos(q), lift: STEP_H * k * Math.max(0, Math.sin(q)) });
const gaitLegs = (p, k = 1) => { const a = TAU * p; return { nf: foot(a, k), fb: foot(a, k), ff: foot(a + Math.PI, k), nb: foot(a + Math.PI, k) }; };

// stehen (48): atmet, Kopf nickt einmal, blinzelt
const idle = (p) => S(pose({ bob: 0.25 * Math.sin(TAU * p * 2), headRot: 3 * bump(p, 0.45, 0.75), eye: blink(p, 0.2, 0.8) }));
// laufen (12): schwerer Kreuzgang, Panzer schaukelt, Kopf pendelt mit
const walk = (p) => S(pose({ legs: gaitLegs(p), bob: -0.5 * Math.abs(Math.sin(TAU * p)), headRot: 2 * Math.sin(TAU * p), tail: 3 * Math.sin(TAU * p) }));
// fressen (24): Kopf tief am Busch, rupft und kaut
const eat = (p) => S(pose({ headDown: 0.9 + 0.1 * Math.sin(TAU * p), neck: 0.4, gape: 10 * bump(p, 0, 0.35) + 5 * bump(p, 0.55, 0.8), headRot: 4 * bump(p, 0.3, 0.6), eye: blink(p, 0.9) }));
// trinken (48): Kopf ganz unten am Wasser, schluckt; schaut zwischendurch kurz auf
const drink = (p) => { const up = bump(p, 0.55, 0.8); return S(pose({ headDown: 1 - up, neck: 0.5 * (1 - up), gape: 4 * (1 - up) * Math.max(0, Math.sin(TAU * p * 4)), eye: blink(p, 0.15) })); };
// Alarm (24, alarmbereit): Kopf tief, Hörnchen nach vorn, scharrt mit dem nahen Vorderfuß, Staub
const alarm = (p) => { const sc = Math.sin(TAU * p * 2); return S(pose({ headDown: 0.8, headRot: -10, eye: 'angry', tail: 10, legs: { nf: { u: -4 + 5 * sc, lift: 1.4 * Math.max(0, -Math.cos(TAU * p * 2)) } }, dust: sc > 0.3 })); };
// Keulenschlag (24): Keule hoch, schlägt auf den Boden (Krach bei Bild 14), bebt nach
const slam = (p) => { const up = p < 0.5 ? Math.sin(Math.PI * p) : 0, hit = p >= 0.55 ? Math.max(0, 1 - (p - 0.55) * 4) : 0;
  return S(pose({ tail: p < 0.5 ? 55 * up : p < 0.58 ? 55 * (1 - (p - 0.5) / 0.08) : -6 * hit, headRot: 6 * up, eye: 'angry', headDown: 0.4, bob: -0.8 * hit * Math.sin(TAU * p * 6) })); };
// starren (48): steht still, Kopf tief, Hörnchen zum Raubtier, rührt sich nicht; nur Atmen
const stare = (p) => S(pose({ headDown: 0.7, headRot: -8, eye: 'angry', tail: 6, bob: 0.2 * Math.sin(TAU * p) }));
// freuen (24): wippt zweimal mit dem Vorderteil, Kopf hoch, Schwanz wedelt
const joy = (p) => S(pose({ bob: -1.2 * (bump(p, 0, 0.45) + bump(p, 0.5, 0.95)), headRot: 10 * bump(p, 0, 1), tail: 10 * Math.sin(TAU * p * 2), eye: 'open',
  legs: { nf: { lift: 1.4 * bump(p, 0.05, 0.4) }, ff: { lift: 1.4 * bump(p, 0.55, 0.9) } } }));
// Ruf (24): Kopf hoch, Maul auf, brummt
const call = (p) => S(pose({ headRot: 16 * bump(p, 0, 1), gape: 14 * bump(p, 0.2, 0.8), bob: 0.3 * Math.sin(TAU * p * 8) * bump(p, 0.2, 0.8) }));
// schlafen (48): liegt flach, Kopf liegt draußen am Boden (einziehen geht nicht), Augen zu
const sleep = (p) => S(pose({ low: 1, headDown: 0.6, eye: 'closed', bob: 0.3 * Math.sin(TAU * p) }));

const ANIMS = { idle, walk, eat, drink, alarm, slam, stare, joy, call, sleep };
const N = { idle: 48, walk: 12, eat: 24, drink: 48, alarm: 24, slam: 24, stare: 48, joy: 24, call: 24, sleep: 48 };
const CELL = { CW: 156, CH: 64, FX: 80, FY: 54 };
const TRAVEL = 2 * STEP_A * SIZE;   // ein Kreuzgang-Zyklus

module.exports = { VARIANTS, VARIANT, RARE, LOOK, setLook, SIZE, pose, POSES, ...ANIMS, ANIMS, N, CELL, TRAVEL };
