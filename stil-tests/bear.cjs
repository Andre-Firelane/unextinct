// Höhlenbärin (Eiszeit-Endling, plan.md 6d.7): massiger Bär mit steiler Stirn (typisch Höhlenbär), Schulterbuckel,
// Stummelschwanz; dazu ihr Junges (Jährling). Seitlich, Blick nach links, Fußpunkt (0,0).
// Entwürfe A–D sind nur Einstellungen (VARIANTS), siehe bear-varianten.cjs; Bewegungen in bear-animation.cjs.
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: dunkelbraun, steile Stirn, Schulterbuckel, kleine Augen, helle Schnauze',
    fur: '#6E4A30', furD: '#523522', furL: '#8A6244', muzzle: '#A8835E', nose: '#231814', claw: '#E8DCC4', head: 1, eye: 1, body: 1, leg: 1, smooth: true },
  B: { label: 'Freundlich: großer runder Kopf, große Augen, runde Ohren, warmes Braun',
    fur: '#8A5A36', furD: '#6A4228', furL: '#A87650', muzzle: '#D9B48A', nose: '#3A2620', claw: '#F2E8D4', head: 1.25, eye: 1.7, body: 0.95, leg: 0.9, smooth: true, cute: true },
  C: { label: 'Kantig (wie Mammut, Nashorn, Säbelzahn): schokobraun, silbrige Haarspitzen auf dem Buckel (alt), helle Schnauze',
    fur: '#5E4030', furD: '#432C20', furL: '#7A5640', muzzle: '#B0906E', nose: '#1E1410', claw: '#E8DCC4', head: 1.1, eye: 1.3, body: 1, leg: 1, grizzle: '#C4BCB0' },
  D: { label: 'Zottelfell: lange rotbraune Fransen an Brust, Bauch und Beinen, Reif auf dem Rücken',
    fur: '#7A4C2E', furD: '#5A3620', furL: '#9A6A46', muzzle: '#B89270', nose: '#22160F', claw: '#EEE4D0', head: 1.05, eye: 1.2, body: 1.05, leg: 0.95, smooth: true, shaggy: true, frost: true },
};
Object.assign(VARIANTS, {
  A2: { ...VARIANTS.A, label: 'wie A, gedrungen wie ein großer Grizzly: kürzerer Rumpf, hoher Schulterbuckel, schlanke Beine, hoher Bauch', body: 0.84, hb: 1.08, hump: 8, leg: 1.0, legW: 0.8, tuck: 10 },
});
const VARIANT = { id: 'A2' };   // gewählt (Andre, 13. Dezember 2026): A, aber gedrungener mit hohen Schultern
const SIZE = { v: 1.3 };            // Endling: größer als ein normales Tier
const CUB = { head: 1.4, body: 0.8, hb: 0.8, leg: 1.05, tuck: 5, size: 0.45 };
const V = () => VARIANTS[VARIANT.id];

// Umriss: kantig als Vieleck, sonst weich (Catmull-Rom)
const shape = (pts, smooth) => {
  if (!smooth) return 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + ' Z';
  const n = pts.length; let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
};
const zig = (x0, x1, y, hang, n, col, op = 1) => {   // Fransen: Zickzack nach unten
  let d = `M${f(x0)} ${f(y - 3)}`;
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += ` L${f(x)} ${f(i % 2 ? y + hang : y)}`; }
  return `<path d="${d} L${f(x1)} ${f(y - 3)} Z" fill="${col}" opacity="${op}"/>`;
};

// Kopf, Ursprung am Halsansatz; Schnauze nach links. o: eye ('open'|'closed'|'half'), mouth 0..1, rot, cub, back
const D2R = Math.PI / 180;
function head(v, o = {}) {
  const sm = v.smooth, round = v.cute || o.cub;
  let s = '';
  const ear = (x, y, col) => round
    ? `<circle cx="${x}" cy="${y}" r="4.4" fill="${col}"/><circle cx="${x}" cy="${y + 0.5}" r="2.2" fill="${v.furD}" opacity="0.7"/>`
    : sm ? `<path d="M${x - 4} ${y + 2} C${x - 5} ${y - 5} ${x + 3} ${y - 6} ${x + 4} ${y + 1} Z" fill="${col}"/>`
      : `<path d="M${x - 4} ${y + 2} L${x - 2} ${y - 5} L${x + 3} ${y - 4} L${x + 4} ${y + 1} Z" fill="${col}"/>`;
  const sc = v.head * (o.cub ? CUB.head / v.head * 1.05 : 1);
  if (o.back) {   // Hinterkopf (läuft vom Betrachter weg): runder Kopf, beide Ohren, kein Gesicht
    s += ear(-16, -15, v.fur) + `<path d="${shape([[6, -6], [0, -16], [-10, -19], [-20, -15], [-26, -6], [-22, 6], [-10, 9], [2, 6]], sm)}" fill="${v.fur}"/>`;
    s += `<path d="${shape([[2, -6], [-2, -14], [-10, -16], [-6, -4]], sm)}" fill="${v.furD}" opacity="0.4"/>` + ear(0, -15, v.fur);
    return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(sc)})">${s}</g>`;
  }
  s += ear(-4, -16, v.furD);
  // Schädel mit steiler Stirn (Stufe zwischen Stirn und Schnauze), beim Jungen kürzere Schnauze
  const m = o.cub ? 0.7 : 1, mx = (x) => (x < -20 ? -20 + (x + 20) * m : x);
  const g = (o.mouth || 0) * 16, open = g > 1;   // nicht zu weit (Andre)
  const R = (x, y) => { const a = -g * D2R, dx = x + 14, dy = y - 5; return [-14 + dx * Math.cos(a) - dy * Math.sin(a), 5 + dx * Math.sin(a) + dy * Math.cos(a)]; };   // Gelenk unter dem Auge
  if (open) {   // Mundhöhle und Unterkiefer (dreht um das Kiefergelenk)
    // wie beim Beutelwolf: nur am Mundwinkel ein kleiner dunkler Rachen, vorn bleibt die Lücke offen; Zunge flach auf dem Unterkiefer
    const a = R(-21, 3.4);
    s += `<path d="M-14 5 L-21 3 Q${f((-21 + a[0]) / 2 + 2)} ${f((3 + a[1]) / 2)} ${f(a[0])} ${f(a[1])} Z" fill="#4A3030"/>`;
    s += `<g transform="rotate(${f(-g)} -14 5)"><path d="${shape([[mx(-31.5), 2.2], [mx(-26), 2.8], [-18, 3.6], [-14, 5.2], [-19, 6.6], [mx(-26), 6.2], [mx(-31), 4.6]]   /* kürzer als der Oberkiefer (Andre) */, sm)}" fill="${v.muzzle}"/>`
      + `<path d="M${f(mx(-29))} 2.8 C${f(mx(-25))} 2 -19 2.4 -15 3.8 L-15.4 4.8 C-19 4.6 ${f(mx(-25))} 4.4 ${f(mx(-28.6))} 4.2 C${f(mx(-29.6))} 3.8 ${f(mx(-29.6))} 3.2 ${f(mx(-29))} 2.8 Z" fill="#C97C78"/>`
      + (o.cub ? '' : `<path d="M${f(mx(-30))} 2.6 l1 -2 l1 2 Z" fill="#FFFFFF"/>`) + '</g>';
  }
  const skull = open
    ? [[4, -6], [-2, -16], [-10, -19], [-18, -15], [-22, -8], [mx(-33), -6], [mx(-38), -2], [mx(-37), 1.5], [mx(-28), 2.5], [-16, 4], [-10, 8], [2, 6]]
    : [[4, -6], [-2, -16], [-10, -19], [-18, -15], [-22, -8], [mx(-33), -6], [mx(-38), -2], [mx(-37), 3], [mx(-28), 6], [-12, 9], [2, 6]];
  s += `<path d="${shape(skull, sm)}" fill="${v.fur}"/>`;
  s += `<path d="${shape([[-6, -17], [-14, -17], [-20, -10], [-12, -12]], sm)}" fill="${v.furL}" opacity="0.7"/>`;
  if (v.grizzle && !o.cub) for (const [x, y] of [[-6, -15], [-10, -16.5], [-14, -14.5], [-3, -12]]) s += `<path d="M${x} ${y} l-0.6 3.5" stroke="${v.grizzle}" stroke-width="1" stroke-linecap="round"/>`;
  s += `<path d="${shape(open ? [[-21, -7], [mx(-33), -5.5], [mx(-38), -2], [mx(-37), 1.5], [mx(-28), 2.5], [-20, 2.5], [-17, -1]] : [[-21, -7], [mx(-33), -5.5], [mx(-38), -2], [mx(-37), 3], [mx(-28), 6], [-20, 4], [-17, -1]], sm)}" fill="${v.muzzle}"/>`;
  if (open && !o.cub) s += `<path d="M${f(mx(-35))} 1.4 l1 2.4 l1 -2.4 Z M${f(mx(-31))} 2 l0.8 1.8 l0.8 -1.8 Z" fill="#FFFFFF"/>`;
  const nx = mx(-38), sn = o.sniff || 0;
  s += `<path d="M${f(nx - 1 - sn)} ${f(-3.5 - sn * 0.5)} L${f(nx + 3)} -4.6 L${f(nx + 4.6)} -2 L${f(nx + 2.6)} 0.6 L${f(nx - 1 - sn)} 0 Z" fill="${v.nose}"/>`;
  if (!open) s += `<path d="M${f(nx + 2)} 2.6 Q${f(nx + 7)} 4.2 ${f(nx + 12)} 3" fill="none" stroke="${v.nose}" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>`;
  // Auge (klein und tief beim echten Bären, groß beim Jungen und in B)
  const ex = -18, ey = -9, r = 1.2 * v.eye * (o.cub ? 1.5 : 1), e = o.eye || 'open';
  if (e === 'closed') s += `<path d="M${f(ex - r - 1)} ${ey} Q${ex} ${f(ey + r + 0.8)} ${f(ex + r + 1)} ${ey}" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`;
  else if (e === 'half') s += `<circle cx="${f(ex - 0.3)}" cy="${f(ey + 0.4)}" r="${f(r * 0.8)}" fill="${C.ink}"/><path d="M${f(ex - r - 1.4)} ${f(ey - 0.4)} Q${ex} ${f(ey - r - 1.2)} ${f(ex + r + 1.4)} ${f(ey - 0.4)} Z" fill="${v.fur}"/><path d="M${f(ex - r - 1.4)} ${f(ey - 0.2)} L${f(ex + r + 1.4)} ${f(ey - 0.2)}" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  else if (o.fear) {   // ängstlich: großes Weiß, Pupille schaut nach oben, Braue hochgezogen schräg
    s += `<circle cx="${ex}" cy="${ey}" r="${f(r + 1.7)}" fill="#FFFFFF"/><circle cx="${f(ex - 0.4)}" cy="${f(ey - r * 0.55)}" r="${f(r * 0.78)}" fill="${C.ink}"/>`
      + `<circle cx="${f(ex - r * 0.6)}" cy="${f(ey - r * 0.85)}" r="${f(r * 0.26)}" fill="${C.cream}"/>`
      + `<path d="M${f(ex - r - 1.6)} ${f(ey - r - 4.2)} Q${f(ex)} ${f(ey - r - 4.4)} ${f(ex + r + 2)} ${f(ey - r - 1.4)}" fill="none" stroke="${v.furD}" stroke-width="1.3" stroke-linecap="round"/>`;   // innen (zur Schnauze) hochgezogen
  } else {
    if (round) s += `<circle cx="${ex}" cy="${ey}" r="${f(r + 0.9)}" fill="#FFFFFF"/>`;
    s += `<circle cx="${f(ex - 0.3)}" cy="${ey}" r="${f(round ? r : r * 0.85)}" fill="${C.ink}"/><circle cx="${f(ex - r * 0.45)}" cy="${f(ey - r * 0.4)}" r="${f(r * 0.32)}" fill="${C.cream}"/>`;
    if (!round) s += `<path d="M${f(ex - r - 1.6)} ${f(ey - r - 1)} L${f(ex + r + 1.4)} ${f(ey - r - 1.8)}" stroke="${v.furD}" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  if (v.shaggy) s += zig(-4, 8, 4, 5, 4, v.fur);       // Backenfransen
  s += ear(2, -15, v.fur);
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(sc)})">${s}</g>`;
}

// Stehen und Gehen. o: cub, legs {nf, ff, nb, fb: [dx, lift]}, bob (+ = tiefer), lean (Grad), neck (Grad, + = Kopf hoch),
// drop (Kopf tiefer, px), head {eye, mouth, sniff}, back (vom Betrachter weg), shadow
function pose(o = {}) {
  const v = V(), cub = !!o.cub, B = v.body * (cub ? CUB.body : 1), Hb = (cub ? CUB.hb : 1) * (v.hb || 1), L = 21 * v.leg * (cub ? CUB.leg : 1);
  const sm = v.smooth;
  const hu = (v.hump || 0) * (cub ? 0.4 : 1);   // Schulterbuckel: oben um x = -18 angehoben
  const tk = cub ? CUB.tuck : v.tuck || 0;
  const P = (x, y) => [x * B, -L - (y + (y <= 6 ? tk * Math.cos(Math.min(1, Math.abs(x - 2) / 52) * Math.PI / 2) : 0) + (y > 20 ? hu * Math.cos(Math.min(1, Math.abs(x + 14) / 44) * Math.PI / 2) ** 2 * (y - 20) / 23 : 0)) * Hb];
  const PP = (pts) => pts.map(([x, y]) => P(x, y));
  let s = '';
  const bob = o.bob || 0;
  const leg = (x, w0, col, dx, lift) => {
    const w = w0 * (cub ? 1 : v.legW || 1), X = x * B, fx = X + dx, fy = -lift, top = -L - 14 + bob;
    let d = `<path d="${shape([[X - w * 0.6, top], [X + w * 0.6, top], [X + w * 0.55 + dx * 0.4, -L * 0.55 + bob * 0.5 - lift * 0.5], [fx + w * 0.45, fy - 5], [fx - w * 0.5, fy - 5], [X - w * 0.6 + dx * 0.4, -L * 0.5 + bob * 0.5 - lift * 0.5]], v.smooth)}" fill="${col}"/>`;
    d += `<path d="M${f(fx - w * 0.5 - 3)} ${f(fy)} Q${f(fx - w * 0.5 - 3)} ${f(fy - 7)} ${f(fx)} ${f(fy - 7)} Q${f(fx + w * 0.5)} ${f(fy - 7)} ${f(fx + w * 0.5)} ${f(fy)} Z" fill="${col}"/>`;
    if (!cub) for (let i = 0; i < 3; i++) d += `<path d="M${f(fx - w * 0.5 - 2 + i * 2.4)} ${f(fy - 1.6)} l-1.8 1.6" stroke="${v.claw}" stroke-width="1.1" stroke-linecap="round"/>`;
    if (v.shaggy) d += zig(X - w / 2 - 1, X + w / 2 + 1, -L * 0.45, 4, 4, col);
    return d;
  };
  const lg = o.legs || STAND;
  // noHind / onlyHind: für das Aufrichten (rear) werden Hinterbeine und Oberkörper getrennt gezeichnet
  s += (o.onlyHind ? '' : leg(-22, 18, v.furD, ...lg.ff)) + (o.noHind ? '' : leg(26, 19, v.furD, ...lg.fb));
  s += (o.onlyHind ? '' : leg(-32, 20, v.fur, ...lg.nf)) + (o.noHind ? '' : leg(33, 21, v.fur, ...lg.nb));
  if (o.onlyHind) return `<g transform="scale(${f(SIZE.v)})"><ellipse cx="2" cy="0" rx="${f(40 * B)}" ry="8" fill="${C.ink}" opacity="0.16"/>${s}</g>`;
  // Rumpf: Brust, hoher Schulterbuckel, Rücken fällt zur Hüfte ab
  const body = [[-22, -5], [-40, 0], [-47, 18], [-40, 33], [-28, 41], [-12, 42], [4, 38], [30, 36], [47, 26], [45, 8], [24, -5]];
  let r = `<path d="${shape(PP(body), sm)}" fill="${v.fur}"/>`;
  r += `<path d="${shape(PP([[-36, 32], [-26, 40], [-10, 40], [2, 36], [-14, 31]]), sm)}" fill="${v.furL}" opacity="0.8"/>`;   // Buckel hell
  r += `<path d="${shape(PP([[-38, 3], [-22, -4.5], [0, -5.5], [24, -4.5], [43, 6], [26, 3], [0, 5], [-24, 3]]), sm)}" fill="${v.furD}" opacity="0.5"/>`;   // Bauch dunkler
  r += `<path d="${shape(PP([[22, 30], [40, 26], [46, 12], [36, 0], [24, 6], [20, 18]]), sm)}" fill="${v.furD}" opacity="0.3"/>`;   // Keule
  if (v.grizzle && !cub) for (const x of [-34, -27, -20, -13, -6, 1]) { const y = x < -20 ? 34 + (x + 38) * 0.5 : 43 - (x + 20) * 0.3; const [X, Y] = P(x, y);
    for (const k of [-2, 0, 2]) r += `<path d="M${f(X + k)} ${f(Y + 1)} l${f(-1 + k * 0.3)} 6" stroke="${v.grizzle}" stroke-width="1.2" stroke-linecap="round"/>`; }
  if (v.frost && !cub) for (const x of [-30, -20, -10, 0, 10, 20, 30]) { const y = x < -20 ? 38 : x < 2 ? 43 - (x + 20) * 0.27 : 37; const [X, Y] = P(x, y);
    r += `<path d="M${f(X - 3)} ${f(Y + 2)} L${f(X)} ${f(Y)} L${f(X + 3)} ${f(Y + 2)} Z" fill="#FFFFFF" opacity="0.85"/>`; }
  if (v.shaggy) { const [x0, y0] = P(-40, 2), [x1] = P(40, 2); r += zig(x0, x1, y0 - 2, 10, 16, v.furD); const [cx, cy] = P(-46, 14); r += zig(cx - 2, cx + 16, cy, 11, 6, v.furD); }
  for (const [x, y] of [[-26, 26], [-8, 28], [14, 24], [-30, 12], [6, 12]]) { const [X, Y] = P(x, y); r += `<path d="M${f(X)} ${f(Y)} l-1.5 5" stroke="${v.furD}" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>`; }
  const [tx, ty] = P(47, 26); r += `<circle cx="${f(tx + 1)}" cy="${f(ty)}" r="${cub ? 2.2 : 3.4}" fill="${v.furD}"/>`;
  // Hals und Kopf (Kopf tief wie beim Bären); von hinten liegt der Kopf hinter dem Rumpf
  const dr = (o.drop || 0) / Hb;   // Kopf absenken (zum Boden)
  const neckP = `<path d="${shape(PP([[-30, 40], [-44, 32 - dr * 0.6], [-52, 16 - dr], [-44, 6 - dr], [-34, 10]]), sm)}" fill="${v.fur}"/>`;
  const [hx, hy0] = P(-44 - dr * 0.15, 24), hy = hy0 + (o.drop || 0);
  const hd = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.neck || 0)})">${head(v, { cub, rot: cub ? -4 : 6, back: o.back, ...(o.head || {}) })}</g>`;
  r = o.back ? hd + r + neckP : r + neckP + hd;
  const [lx, ly] = P(30, 10);
  s += `<g transform="translate(0 ${f(bob)}) rotate(${f(o.lean || 0)} ${f(lx)} ${f(ly)})">${r}</g>`;
  const sc = SIZE.v * (cub ? CUB.size : 1), sh = o.shadow === false ? '' : `<ellipse cx="2" cy="0" rx="${f(52 * B)}" ry="8" fill="${C.ink}" opacity="0.16"/>`;
  return `<g transform="scale(${f(o.back ? -sc : sc)} ${f(sc)})">${sh}<g transform="translate(0 ${f(-(o.hop || 0))})">${s}</g></g>`;
}

// Aufgerichtet auf den Hinterbeinen (Entwurf Brüllen R2): Hinterbeine stehen, der Oberkörper kippt um die Hüfte nach oben.
// o: a (Grad, wie steil), neck (Kopf zurückdrehen), arms (Vorderpfoten anheben), head {mouth, eye}
function rear(o = {}) {
  const v = V(), B = v.body, L = 21 * v.leg, sc = SIZE.v, a = o.a ?? 58;
  const hip = [30 * B * sc, (-L - 12) * sc];
  const top = pose({ ...o, noHind: true, shadow: false, legs: { ...STAND, nf: [-6, o.arms ?? 8], ff: [6, (o.arms ?? 8) + 6] }, neck: (o.neck ?? -38) });
  const thigh = `<ellipse cx="${f(hip[0] - 4)}" cy="${f(hip[1] + 6)}" rx="${f(16 * sc)}" ry="${f(12 * sc)}" fill="${v.fur}"/>`;
  return pose({ onlyHind: true }) + thigh + `<g transform="rotate(${f(a)} ${f(hip[0])} ${f(hip[1])})">${top}</g>`;
}

// Winterschlaf: eingerollt auf der Seite, Kopf auf den Vorderpfoten. o: breath 0..1, lift (Kopf hoch, px), tilt (Grad),
// push (Kopf nach vorn, px), head {eye, mouth}, cub
function sleep(o = {}) {
  const v = V(), cub = !!o.cub, sm = v.smooth, br = o.breath || 0, B = v.body * (cub ? 0.9 : 1);
  const P = (x, y) => [x * B, -y * (1 + 0.035 * br) * (cub ? 0.95 : 1)];
  const PP = (pts) => pts.map(([x, y]) => P(x, y));
  let s = o.shadow === false ? '' : `<ellipse cx="4" cy="0" rx="${f(60 * B)}" ry="8" fill="${C.ink}" opacity="0.16"/>`;
  const mound = [[-40, 0], [-44, 14], [-34, 32], [-10, 44], [18, 44], [40, 34], [52, 18], [50, 0]];
  s += `<path d="${shape(PP(mound), sm)}" fill="${v.fur}"/>`;
  s += `<path d="${shape(PP([[-30, 30], [-10, 42], [18, 42], [8, 34], [-14, 32]]), sm)}" fill="${v.furL}" opacity="0.7"/>`;
  s += `<path d="${shape(PP([[-40, 0], [-40, 8], [0, 10], [50, 8], [50, 0]]), sm)}" fill="${v.furD}" opacity="0.45"/>`;
  // Hinterbein eingezogen
  s += `<path d="${shape(PP([[12, 4], [16, 26], [34, 30], [46, 18], [42, 4]]), sm)}" fill="${v.furD}" opacity="0.35"/>`;
  s += `<path d="${shape(PP([[18, 0], [20, 8], [40, 8], [44, 0]]), false)}" fill="${v.furD}"/>`;
  if (v.grizzle && !cub) for (const x of [-24, -14, -4, 6, 16]) { const [X, Y] = P(x, x < -10 ? 38 + (x + 24) * 0.4 : 43); for (const k of [-2, 0, 2]) s += `<path d="M${f(X + k)} ${f(Y + 1)} l${f(-1 + k * 0.3)} 6" stroke="${v.grizzle}" stroke-width="1.2" stroke-linecap="round"/>`; }
  if (v.frost && !cub) for (const x of [-26, -14, -2, 10, 22, 34]) { const [X, Y] = P(x, x < -10 ? 36 + (x + 26) * 0.5 : x > 22 ? 36 : 43.5); s += `<path d="M${f(X - 3)} ${f(Y + 2)} L${f(X)} ${f(Y)} L${f(X + 3)} ${f(Y + 2)} Z" fill="#FFFFFF" opacity="0.85"/>`; }
  if (v.shaggy) { const [x0] = P(-40, 0), [x1] = P(48, 0); s += zig(x0, x1, -4, 4, 16, v.fur); }
  // Kopf liegt vorn auf den Pfoten (hebt sich, schiebt nach vorn)
  s += `<g transform="translate(${f(-34 * B - (o.push || 0))} ${f(-14 - (o.lift || 0) - br * 0.4)}) rotate(${f(-4 + (o.tilt || 0))})">${head(v, { eye: 'closed', cub, ...(o.head || {}) })}</g>`;
  const paw = (x0, x1, y, col) => `<path d="M${f(x0)} ${f(y - 8)} L${f(x1 + 4)} ${f(y - 8)} Q${f(x1 - 2)} ${f(y - 8)} ${f(x1 - 2)} ${f(y)} L${f(x0)} ${f(y)} Z" fill="${col}"/>`
    + (cub ? '' : [0, 1, 2].map((i) => `<path d="M${f(x1 - 1 + i * 2.4)} ${f(y - 1.6)} l-1.8 1.6" stroke="${v.claw}" stroke-width="1.1" stroke-linecap="round"/>`).join(''));
  s += paw(-30 * B, -58 * B, 0, v.fur);
  const sc = SIZE.v * (cub ? CUB.size : 1);
  return `<g transform="scale(${f(sc)})">${s}</g>`;
}

// ---------- Bewegungen (p = 0..1; Bildzahl je Bewegung in bear-animation.cjs N) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const STAND = { nf: [0, 0], ff: [0, 0], nb: [0, 0], fb: [0, 0] };
// Passgang wie beim echten Bären: beide Beine einer Seite fast zusammen
const gait = (p, A, Hh) => { const l2 = (q) => [A * Math.cos(TAU * p + q), Hh * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), nb: l2(0.35), ff: l2(Math.PI), fb: l2(Math.PI + 0.35) }; };
const WALK_A = 6, CUB_A = 5;
// Bärin
// Stehen (48): atmet, hebt die Nase und wittert, blinzelt
function idleO(p) {
  const br = Math.sin(TAU * p), up = bump(p, 0.3, 0.7), sn = up * Math.max(0, Math.sin(TAU * p * 10));
  return { legs: STAND, bob: 0.5 * br, neck: 1.5 * br + 10 * up, head: { sniff: sn, eye: p > 0.85 && p < 0.89 ? 'closed' : 'open' } };
}
// Laufen (16): schwer, Kopf tief und pendelnd, Buckel rollt
function walkO(p) { return { legs: gait(p, WALK_A, 4), bob: 1.2 * Math.abs(Math.sin(TAU * p)), lean: 0.8 * Math.sin(TAU * p), neck: -4 + 2.5 * Math.sin(TAU * p * 2) }; }
// Schnuppern am Boden (24): Kopf ganz unten, Nase zuckt, Kopf schwenkt etwas
function sniffO(p) { return { legs: { ...STAND, nf: [-3, 0] }, bob: 1.5, lean: -2, drop: 26, neck: -22 + 3 * Math.sin(TAU * p), head: { sniff: Math.max(0, Math.sin(TAU * p * 6)) } }; }
// Brummen = ihr Ruf (24, einmal): hebt den Kopf, Maul auf, brummt mit bebender Brust
function callO(p) {
  const up = ramp(p, 0, 0.25) * (1 - ramp(p, 0.8, 1)), tr = p > 0.25 && p < 0.8 ? Math.sin(TAU * p * 10) : 0;
  return { legs: STAND, bob: -1 * up + 0.4 * tr, lean: -2 * up, neck: 14 * up, head: { mouth: 0.8 * up, eye: up > 0.5 ? 'half' : 'open' } };
}
// Winterschlaf (48): atmet langsam und tief
function sleepO(p) { return { breath: 0.5 + 0.5 * Math.sin(TAU * p) }; }
// Brummen im Halbschlaf = Teil 3 (48): Kopf hebt sich ein Stück, Augen halb, brummt, legt sich wieder ab
function sleepCallO(p) {
  const up = ramp(p, 0.05, 0.3) * (1 - ramp(p, 0.75, 0.95)), m = bump(p, 0.3, 0.7);
  return { breath: 0.5 + 0.5 * Math.sin(TAU * p), lift: 6 * up, tilt: 8 * up, head: { eye: up > 0.4 ? 'half' : 'closed', mouth: 0.45 * m * (0.7 + 0.3 * Math.sin(TAU * p * 8)) } };
}
// Junges zuschieben (36, einmal): Kopf hoch, Augen halb, schiebt die Schnauze zweimal nach vorn, legt sich wieder ab
function nudgeO(p) {
  const up = ramp(p, 0, 0.2) * (1 - ramp(p, 0.85, 1)), push = bump(p, 0.25, 0.5) + bump(p, 0.5, 0.75);
  return { breath: 0.5, lift: 4 * up, tilt: 4 * up - 6 * push, push: 10 * push, head: { eye: up > 0.4 ? 'half' : 'closed' } };
}
// Junges
// Stehen (48): unruhig, tritt von einem Bein aufs andere, schaut umher
function cubIdleO(p) {
  const sh = Math.sin(TAU * p * 2), look = bump(p, 0.45, 0.75);
  return { cub: true, legs: { ...STAND, nf: [0, Math.max(0, sh) * 2], ff: [0, Math.max(0, -sh) * 2] }, bob: 0.4 * Math.sin(TAU * p * 4), neck: 4 * look + 2 * sh,
    head: { eye: p > 0.2 && p < 0.24 ? 'closed' : 'open' } };
}
// Tapsen (12): kleine schnelle Schritte, wippt
function cubWalkO(p) { return { cub: true, legs: gait(p, CUB_A, 5), bob: -1.5 * Math.abs(Math.sin(TAU * p)), lean: 1.5 * Math.sin(TAU * p), neck: 3 * Math.sin(TAU * p * 2) }; }
// Fiepen (24): Kopf hoch, Maul klein auf, zittert
function cubWhimperO(p) {
  const up = bump(p, 0.05, 0.95), tr = Math.sin(TAU * p * 12);
  return { cub: true, legs: STAND, bob: 0.6 * tr * up, lean: -3 * up, neck: 22 * up, head: { mouth: 1.3 * up * (0.75 + 0.25 * tr), eye: 'open' } };
}
// Ängstlich geduckt (24, Schleife; neues Konzept: die Säbelzahnkatze lauert): ganz tief am Boden, Kopf eingezogen und
// gesenkt, große Augen schauen hoch, zittert am ganzen Körper; ab und zu ein kurzes Wimmern (Maul einen Spalt auf)
function cubCowerO(p) {
  const tr = Math.sin(TAU * p * 18), wh = bump(p, 0.55, 0.8);
  return { cub: true, legs: { nf: [-3, 0], ff: [-2, 0], nb: [3, 0], fb: [2, 0] }, bob: 10 + 0.7 * tr, lean: 6 + 0.8 * tr, neck: -20 + 5 * wh, drop: 11 - 3 * wh,
    head: { eye: 'open', fear: true, mouth: 0.6 * wh } };
}
// Freude (24): hüpft bei der Mutter
function cubJoyO(p) {
  const h = Math.abs(Math.sin(TAU * p * 2));
  return { cub: true, legs: { nf: [-3 * h, 3 * h], ff: [-3 * h, 3 * h], nb: [3 * h, 1 * h], fb: [3 * h, 1 * h] }, hop: 9 * h, lean: 4 * h, neck: 12 * h, head: { eye: 'open', mouth: 0.9 * h } };
}
// ---- Brüllen gegen die Säbelzahnkatze (neues Konzept, Entwurf R2 gewählt 16. Dezember 2026) ----
const CROUCH = 23;   // so tief liegt der Rumpf beim Aufstehen/Hinlegen (bob), Beine eingeknickt
// Aufwachen (24, einmal): aus dem Winterschlaf hebt sie den Kopf, die Augen gehen auf, sie lauscht (Ende: Kopf oben)
const wake = (p) => { const up = ramp(p, 0.05, 0.6); return sleep({ breath: 0.5, lift: 14 * up, tilt: 10 * up, head: { eye: p < 0.35 ? 'closed' : p < 0.55 ? 'half' : 'open' } }); };
// Aufstehen (24, einmal): kurz geduckt (Rumpf am Boden), dann drückt sie sich hoch, Kopf gesenkt nach vorn
const rise = (p) => { const k = ramp(p, 0.15, 0.85); return pose({ legs: STAND, bob: CROUCH * (1 - k), lean: -3 * (1 - k), neck: 8 * (1 - k) - 6 * bump(p, 0.5, 1), head: { eye: 'open' } }); };
// Aufrichten und Brüllen (48, einmal): steigt auf die Hinterbeine (0–0.25), brüllt mit zitterndem Kopf (0.25–0.75), lässt sich
// wieder auf alle viere fallen (0.75–0.95), steht
function rearO(p) {
  const up = ramp(p, 0, 0.25) * (1 - ramp(p, 0.75, 0.95)), roar = bump(p, 0.22, 0.78) > 0 ? Math.min(1, bump(p, 0.22, 0.78) * 1.6) : 0;
  const tr = p > 0.28 && p < 0.72 ? Math.sin(TAU * p * 14) : 0;
  return { a: 58 * up, neck: -42 * up + 2 * tr, arms: 10 * up + 1.5 * tr, head: { mouth: 1.45 * roar, eye: up > 0.2 ? 'open' : 'open' }, thud: p > 0.95 ? 0 : 0 };
}
const rearA = (p) => { const o = rearO(p); return o.a < 0.5 ? pose({ legs: STAND, head: o.head }) : rear(o); };
// Hinlegen (24, einmal): Kopf runter, Beine knicken ein, Rumpf sinkt; die letzten Bilder rollt sie sich ein (Ende = sleep)
const lieDown = (p) => {
  if (p < 0.75) { const k = ramp(p, 0, 0.7); return pose({ legs: STAND, bob: CROUCH * k, lean: -3 * k, neck: -6 * k + 8 * k, head: { eye: k > 0.6 ? 'half' : 'open' } }); }
  const k = ramp(p, 0.75, 1); return sleep({ breath: 0.5, lift: 10 * (1 - k), tilt: 6 * (1 - k), head: { eye: k > 0.5 ? 'closed' : 'half' } });
};

const Fp = (fn, extra = {}) => (p = 0) => pose({ ...fn(p), ...extra });
const Fs = (fn, extra = {}) => (p = 0) => sleep({ ...fn(p), ...extra });
const ANIM = {
  idle: Fp(idleO), idleBack: Fp(idleO, { back: true }), walk: Fp(walkO), walkBack: Fp(walkO, { back: true }), sniff: Fp(sniffO), call: Fp(callO),
  sleep: Fs(sleepO), sleepCall: Fs(sleepCallO), nudge: Fs(nudgeO),
  wake, rise, rear: rearA, lieDown,
  cubIdle: Fp(cubIdleO), cubIdleBack: Fp(cubIdleO, { back: true }), cubWalk: Fp(cubWalkO), cubWalkBack: Fp(cubWalkO, { back: true }),
  cubWhimper: Fp(cubWhimperO), cubCower: Fp(cubCowerO), cubJoy: Fp(cubJoyO), cubSleep: Fs(sleepO, { cub: true }),
};
const TRAVEL = 4 * WALK_A * SIZE.v, TRAVEL_CUB = 4 * CUB_A * SIZE.v * CUB.size;
// gemessen über alle Bilder (tools/measure-svg.cjs), 3 Rand
const CELL = { CW: 170, CH: 120, FX: 108, FY: 106 };
const CELLS = {
  idle: { CW: 168, CH: 118, FX: 106, FY: 104 }, idleBack: { CW: 150, CH: 115, FX: 63, FY: 101 },
  walk: { CW: 169, CH: 114, FX: 107, FY: 101 }, walkBack: { CW: 152, CH: 114, FX: 63, FY: 101 },
  sniff: { CW: 181, CH: 116, FX: 118, FY: 100 }, call: { CW: 170, CH: 123, FX: 108, FY: 110 },
  sleep: { CW: 167, CH: 78, FX: 93, FY: 65 }, sleepCall: { CW: 167, CH: 78, FX: 93, FY: 65 }, nudge: { CW: 180, CH: 77, FX: 106, FY: 63 },
  wake: { CW: 167, CH: 90, FX: 93, FY: 77 }, rise: { CW: 170, CH: 120, FX: 108, FY: 106 },
  rear: { CW: 175, CH: 205, FX: 108, FY: 191 }, lieDown: { CW: 182, CH: 120, FX: 108, FY: 106 },
    cubCower: { CW: 80, CH: 52, FX: 54, FY: 44 }, cubIdle: { CW: 77, CH: 58, FX: 52, FY: 50 }, cubIdleBack: { CW: 70, CH: 56, FX: 25, FY: 48 },
  cubWalk: { CW: 78, CH: 58, FX: 53, FY: 50 }, cubWalkBack: { CW: 71, CH: 57, FX: 26, FY: 49 },
  cubWhimper: { CW: 80, CH: 65, FX: 55, FY: 57 }, cubJoy: { CW: 79, CH: 70, FX: 53, FY: 62 }, cubSleep: { CW: 81, CH: 38, FX: 49, FY: 30 },
};

module.exports = { VARIANTS, VARIANT, SIZE, CUB, TRAVEL, TRAVEL_CUB, CELL, CELLS, icon: () => pose({ shadow: false }), pose, rearPose: rear, sleep, sleepPose: sleep, head, ...ANIM, cub: (o = {}) => pose({ ...o, cub: true }), cubSleep: ANIM.cubSleep };
