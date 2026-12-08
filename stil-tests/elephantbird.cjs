// Elefantenvogel, der erste Endling (plan.md 4.8). Gewählt: Variante C „Helmvogel“ (7. Dezember 2026, Entwürfe in
// elephantbird-varianten.cjs): fast schwarzes Gefieder, blauer nackter Hals mit hellem Kragen, kleiner Helm, gelbes Auge.
// Seitlich gesehen, Blick nach links, Fußpunkt (0,0), gleiche Einheiten wie girl.cjs (etwa doppelt so groß wie Ivy).
// Eine Pose-Funktion für alles: Der Hals ist ein Band zwischen Rumpf und Kopf, der Kopf kann frei wandern
// (fressen, trinken, schnuppern an Ivy, Ei anstupsen), der Hals biegt sich mit. Von hinten: gespiegelt, Kopf ohne Gesicht.
// Das Riesenei (egg, eggRoll) gehört dazu.
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL, ik, bone, smooth } = require('./rig.cjs');

const V = {
  body: '#3A3634', bodyD: '#262321', bodyL: '#57504A', neck: '#5C8FB0', neckD: '#467795', neckL: '#78A6C3', collar: '#C9A46A',
  beak: '#3E3A36', beakL: '#5A544E', leg: '#7D7F80', legD: '#5F6162', casque: '#B89868', casqueD: '#9A7C50', eye: '#C9A24A',
  throat: '#6E9FC0', mouth: '#8C4A44',
  egg: '#EFE6D2', eggD: '#D8CCB2', eggL: '#FBF6EA', eggSpot: '#C9BC9C',
};
const SIZE = { v: 1 };
const EYE = { at: null };                                        // Auge im zuletzt gezeichneten Bild
const CX = 10, CY = -92, RX = 46, RY = 33, TILT = -8;          // Rumpf (Ellipse)
const HEAD = [-36, -164];                                       // Kopf in Ruhe
const NECK_W = [22, 10];
const WALK = { A: 13, STANCE: 0.56, LIFT: 9, TILT: -22 };
const cycle = footCycle(WALK);
const TRAVEL = (2 * WALK.A) / WALK.STANCE * SIZE.v;

// Hals als Band um eine Bezierkurve (dick unten, schmal oben). Hängt der Kopf tiefer als der Ansatz, wölbt sich der
// Hals erst nach oben und fällt dann zum Kopf hinab (wie beim Grasen).
function neckGeo(base, top) {
  const up = Math.max(-1, Math.min(1, (base[1] - top[1]) / 55));      // 1 Kopf oben, −1 Kopf tief unten
  const c1 = [base[0] - 6 - 4 * (1 - up), base[1] - 26 - 6 * (1 - up)];
  const c2 = up > 0 ? [top[0] + 8, top[1] + 30 * up] : [top[0] + 12 - 6 * up, top[1] - 26 * -up];
  const pts = [], L = [], R = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, u = 1 - t;
    const p = [0, 1].map(k => u * u * u * base[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * top[k]);
    const d = [0, 1].map(k => 3 * u * u * (c1[k] - base[k]) + 6 * u * t * (c2[k] - c1[k]) + 3 * t * t * (top[k] - c2[k]));
    const len = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / len, d[0] / len], w = (NECK_W[0] * u + NECK_W[1] * t) / 2;
    pts.push(p); L.push([p[0] + n[0] * w, p[1] + n[1] * w]); R.push([p[0] - n[0] * w, p[1] - n[1] * w]);
  }
  return { pts, L, R };
}
const polyD = (arr) => arr.map(q => `${f(q[0])} ${f(q[1])}`).join(' L');

// hängende Federfransen (Dreiecke) entlang einer Linie; sway schwingt die Spitzen
function strands(from, to, n, len, fill, seed, sway = 0) {
  let s = '';
  const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
  for (let i = 0; i < n; i++) {
    const a = at(i / n), b = at((i + 1) / n), m = at((i + 0.5) / n);
    const l = len * (0.7 + 0.3 * Math.abs(Math.sin(i * 2.3 + seed)));
    s += `<path d="M${f(a[0])} ${f(a[1])} L${f(m[0] + 2 + sway)} ${f(m[1] + l)} L${f(b[0])} ${f(b[1])} Z" fill="${fill}"/>`;
  }
  return s;
}

// Bein: Hüfte → Ferse (befiedert, Rumpffarbe) → Fußgelenk (nackt) → Fuß mit drei Zehen nach vorn
const FOOT = 'M4 -3 L-6 -3.5 L-20 -2 L-21 1 L-7 1.5 L-17 5 L-15 7.5 L-3 3.5 L4 3 Z M2 -2 L-3 -6 L-6 -5 L-1 0 Z';
function leg(c, hip, base, colLeg, colThigh, dir = 1) {
  const ankle = [base[0] + dir * c.u, base[1] - c.lift];
  const heel = ik(hip, ankle, 38, 36, +1);
  return bone(hip, heel, 26, 14, colThigh) +
    bone(heel, ankle, 12.5, 10, colLeg) + `<circle cx="${f(heel[0])}" cy="${f(heel[1])}" r="6.5" fill="${colLeg}"/>` +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)}) scale(1.1)"><path d="${FOOT}" fill="${colLeg}"/></g>`;
}

// Kopf am Punkt (0,0), Blick nach links. o: rot, beak (0..1 offen), eye ('open'|'half'|'closed'|'happy'), back
function head(o = {}) {
  const b = o.beak || 0;
  let s = '';
  // Helm
  s += `<path d="M-8 -6 C-7 -18 3 -20 6 -6 Z" fill="${V.casque}"/><path d="M1 -16 C4 -14 6 -10 6 -6 L2 -6 Z" fill="${V.casqueD}"/>`;
  if (o.back) {
    // von hinten: Hinterkopf, Schnabel nur als Spitze dahinter
    s = `<path d="M-22 -3 C-16 -5 -12 -4 -8 -2 L-9 2 C-13 2 -18 1 -22 -1 Z" fill="${V.beak}"/>` + s;
    s += `<ellipse cx="0" cy="0" rx="11" ry="9" fill="${V.neck}"/><path d="M2 -9 C9 -7 12 0 8 7 C11 0 9 -5 2 -9 Z" fill="${V.neckD}"/>`;
    return `<g transform="rotate(${f(o.rot || 0)})">${s}</g>`;
  }
  s += `<ellipse cx="0" cy="0" rx="11" ry="9" fill="${V.neck}"/><path d="M-8 -5 C-5 -9 2 -9 5 -7 C0 -7 -4 -6 -8 -5 Z" fill="${V.neckL}"/>`;
  // Schnabel: Oberschnabel fest, Unterschnabel klappt um das Gelenk
  const bx = -8, bL = 16, bc = 3;
  const upper = `<path d="M${bx} -4 C${bx - bL * 0.5} ${-4 - bc * 0.2} ${bx - bL + 2} ${-2 + bc * 0.3} ${bx - bL} ${2 + bc} C${bx - bL + 3} ${1 + bc * 0.6} ${bx - bL * 0.5} 1 ${bx + 1} 1.5 Z" fill="${V.beak}"/>`;
  const lower = `<path d="M${bx + 1} 1 C${bx - bL * 0.5} 1.2 ${bx - bL + 4} ${1.6 + bc * 0.6} ${bx - bL + 2} ${2.4 + bc} C${bx - bL * 0.5} ${3.4 + bc * 0.3} ${bx - 3} 4.5 ${bx + 1} 4 Z" fill="${V.beakL}"/>`;
  if (b > 0.04) s += `<path d="M${bx + 1} 1.5 L${bx - bL + 3} ${2 + bc} L${f(bx - bL * 0.8)} ${f(4 + 12 * b)} Z" fill="${V.mouth}"/>`;
  s += `<g transform="rotate(${f(-26 * b)} ${bx + 1} 2)">${lower}</g>` + upper;
  // Auge (klein: er sieht fast nichts)
  const ex = -3, ey = -2, e = o.eye || 'open';
  if (e === 'closed') s += `<path d="M${ex - 2.2} ${ey} Q${ex} ${ey + 1.6} ${ex + 2.2} ${ey}" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - 2.2} ${ey + 0.8} Q${ex} ${ey - 1.8} ${ex + 2.2} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
  else {
    s += `<circle cx="${ex}" cy="${ey}" r="2.4" fill="${V.eye}"/><circle cx="${ex - 0.3}" cy="${ey}" r="1.25" fill="${C.ink}"/>`;
    // böse: schräges Lid, vorn (zum Schnabel) tiefer, dazu ein dunkler Brauenstrich
    if (e === 'angry') s += `<path d="M${ex - 3} ${ey + 0.4} L${ex + 3} ${ey - 1.8} L${ex + 3} ${ey - 3.2} L${ex - 3} ${ey - 3.2} Z" fill="${V.neck}"/>` +
      `<path d="M${ex - 3.4} ${ey + 0.3} L${ex + 3.2} ${ey - 2.1}" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
    if (e === 'half') s += `<path d="M${ex - 2.7} ${ey} L${ex - 2.7} ${ey - 2.8} L${ex + 2.7} ${ey - 2.8} L${ex + 2.7} ${ey} Q${ex} ${ey + 0.8} ${ex - 2.7} ${ey} Z" fill="${V.neck}"/>`;
  }
  return `<g transform="rotate(${f(o.rot || 0)})">${s}</g>`;
}

// o: near/far (Fußzustand), bob (+ = tiefer), roll (Grad), sit (0..1 hinsetzen), head [dx, dy] (Verschiebung gegen die
// Ruhelage), hrot, beak, eye, throat (0..1 Kehle bläht sich beim Dröhnen), wing (Grad, − = abgespreizt), tail (Grad),
// sway (Fransen), back (von hinten), shadow
function pose(o = {}) {
  const sit = o.sit || 0, drop = 52 * smooth(sit) + (o.bob || 0);
  const cx = CX, cy = CY + drop;
  const near = o.near || STILL, far = o.far || STILL;
  const top = [HEAD[0] + (o.head ? o.head[0] : 0), HEAD[1] + (o.head ? o.head[1] : 0) + drop * 0.85];
  const rot = `rotate(${f(TILT + (o.roll || 0))} ${cx} ${cy})`;
  let s = o.shadow === false ? '' : `<ellipse cx="4" cy="0" rx="${f(50 + 6 * sit)}" ry="${f(14 + 2 * sit)}" fill="${C.ink}" opacity="0.18"/>`;
  // Beine (beim Sitzen knicken sie ein, die Fransen decken sie zu)
  // ab etwa drei Vierteln sitzt er: Beine liegen unter dem Bauch, nur die Zehen schauen vorn heraus
  const toes = (x, col) => `<g transform="translate(${x} -1) scale(1.1)"><path d="${FOOT}" fill="${col}"/></g>`;
  const legs = (which) => sit > 0.75 ? (which === 'far' ? toes(cx - 6, V.legD) : toes(cx - 22, V.leg)) : which === 'far'
    ? leg(far, [cx + 14, cy + 18], [cx + 12, -6], V.legD, V.bodyD, 1)
    : leg(near, [cx - 8, cy + 20], [cx - 12, -2], V.leg, V.body, 1);
  // Hals und Kopf
  const base = [cx - RX * 0.55, cy - RY * 0.45];
  const N = neckGeo(base, top);
  let neck = `<path d="M${polyD(N.L)} L${polyD([...N.R].reverse())} Z" fill="${V.neck}"/>`;
  neck += `<path d="M${polyD(N.R)} L${polyD([...N.pts].reverse())} Z" fill="${V.neckD}" opacity="0.55"/>`;
  // Kehle: bläht sich beim tiefen Dröhnen (vorn am Hals, unteres Drittel)
  if (o.throat > 0.02) {
    const i = 10, p = N.pts[i], q = N.L[i];
    const r = 3 + 6 * o.throat;
    neck += `<ellipse cx="${f(q[0] - 1)}" cy="${f(q[1] + 2)}" rx="${f(r * 0.85)}" ry="${f(r)}" fill="${V.throat}"/>` +
      `<ellipse cx="${f(q[0] - 2)}" cy="${f(q[1])}" rx="${f(r * 0.35)}" ry="${f(r * 0.45)}" fill="${V.neckL}" opacity="0.8"/>`;
    void p;
  }
  // heller Kragen am Halsansatz mit Federrand
  neck += `<path d="M${f(N.L[0][0])} ${f(N.L[0][1])} L${f(N.L[5][0])} ${f(N.L[5][1])} L${f(N.R[5][0])} ${f(N.R[5][1])} L${f(N.R[0][0])} ${f(N.R[0][1])} Z" fill="${V.collar}"/>` +
    strands(N.L[5], N.R[5], 4, 6, V.body, 4);
  const hd = `<g transform="translate(${f(top[0])} ${f(top[1])})">${head({ rot: o.hrot, beak: o.beak, eye: o.eye, back: o.back })}</g>`;
  // Auge im Bild (Fußpunkt-Koordinaten, für die Augen bei Nacht; tools/build-art.cjs sammelt es je Bild)
  { const r = (o.hrot || 0) * Math.PI / 180, ex = -3, ey = -2, k = o.back ? -SIZE.v : SIZE.v;
    EYE.at = [k * (top[0] + ex * Math.cos(r) - ey * Math.sin(r)), SIZE.v * (top[1] + ex * Math.sin(r) + ey * Math.cos(r))]; }
  // Rumpf
  const bodyE = `<ellipse cx="${cx}" cy="${f(cy)}" rx="${RX}" ry="${RY}" transform="${rot}"`;
  let body = `<g transform="rotate(${f(o.tail || 0)} ${cx + RX - 12} ${f(cy - 8)})"><path d="M${cx + RX - 12} ${f(cy - 18)} C${cx + RX + 14} ${f(cy - 22)} ${cx + RX + 22} ${f(cy)} ${cx + RX + 16} ${f(cy + 18)} C${cx + RX + 8} ${f(cy + 8)} ${cx + RX - 2} ${f(cy + 6)} ${cx + RX - 14} ${f(cy + 4)} Z" fill="${V.bodyD}"/></g>`;
  body += `${bodyE} fill="${V.body}"/>`;
  body += `<g transform="${rot}">
      <path d="M${cx - 60} ${f(cy + 6)} C${cx - 20} ${f(cy + 34)} ${cx + 30} ${f(cy + 26)} ${cx + 46} ${f(cy + 2)} C${cx + 44} ${f(cy + 18)} ${cx + 30} ${f(cy + 30)} ${cx} ${f(cy + 33)} C${cx - 26} ${f(cy + 33)} ${cx - 40} ${f(cy + 22)} ${cx - 44} ${f(cy + 10)} Z" fill="${V.bodyD}"/>
      <path d="M${cx - 40} ${f(cy - 18)} C${cx - 26} ${f(cy - 32)} ${cx} ${f(cy - 34)} ${cx + 22} ${f(cy - 30)} C${cx - 4} ${f(cy - 26)} ${cx - 24} ${f(cy - 16)} ${cx - 36} ${f(cy - 2)} C${cx - 40} ${f(cy - 8)} ${cx - 41} ${f(cy - 13)} ${cx - 40} ${f(cy - 18)} Z" fill="${V.bodyL}"/>
    </g>`;
  const sw = o.sway || 0;
  body += strands([cx - RX * 0.85, cy + RY * 0.45], [cx + RX * 0.9, cy + RY * 0.35], 10, 18, V.bodyD, 1, sw);
  const front = strands([cx - RX * 0.6, cy + RY * 0.62], [cx + RX * 0.5, cy + RY * 0.7], 8, 14, V.body, 2, sw * 1.3);
  // Stummelflügel
  const wing = `<g transform="rotate(${f(o.wing || 0)} ${cx + 8} ${f(cy - 16)})"><path d="M${cx + 8} ${f(cy - 16)} C${cx + 16} ${f(cy - 18)} ${cx + 21} ${f(cy - 10)} ${cx + 19} ${f(cy - 2)} L${cx + 15} ${f(cy - 5)} L${cx + 12} ${f(cy)} L${cx + 11} ${f(cy - 7)} C${cx + 9} ${f(cy - 10)} ${cx + 8} ${f(cy - 13)} ${cx + 8} ${f(cy - 16)} Z" fill="${V.bodyD}"/></g>`;

  if (o.back) {
    // von hinten (gespiegelt): Kopf und Hals liegen hinter dem Rumpf
    s += legs('far') + neck + hd + body + front + legs('near') + wing;
    return `<g transform="scale(${-SIZE.v} ${SIZE.v})">${s}</g>`;
  }
  s += legs('far') + body + legs('near') + front + wing + neck + hd;
  return `<g transform="scale(${SIZE.v})">${s}</g>`;
}

// ---------- Bewegungen ----------
const blink = (p, a) => p > a && p < a + 0.05;
// Stehen (48): atmet, schaut sich langsam um (sieht fast nichts, horcht), blinzelt, Schwanz zuckt
function idleO(p) {
  const br = Math.sin(TAU * p), look = Math.sin(TAU * p);
  return { bob: 0.8 * br, head: [2 * look, 1.2 * Math.sin(TAU * p * 2)], hrot: 6 * look, tail: 4 * bump(p, 0.6, 0.72),
    wing: -2 * (0.5 + 0.5 * br), sway: 0.6 * br, eye: blink(p, 0.3) ? 'closed' : 'open' };
}
// Laufen (12): schwere Schritte, der Hals pumpt vor und zurück, Fransen schwingen
function walkO(p) {
  return { near: cycle(p), far: cycle(p + 0.5), bob: 2.5 * Math.abs(Math.sin(TAU * p)), roll: 2 * Math.sin(TAU * p),
    head: [-3.5 * Math.cos(2 * TAU * p), 1.5 * Math.abs(Math.sin(TAU * p))], hrot: 2 * Math.sin(2 * TAU * p),
    tail: 5 * Math.sin(TAU * p), wing: -4 * Math.abs(Math.sin(TAU * p + 0.6)), sway: 3 * Math.sin(TAU * p + 1) };
}
const env = (p, a = 0.2, b = 0.7) => (p < a ? Math.sin(Math.PI / 2 * p / a) : p < b ? 1 : Math.cos(Math.PI / 2 * (p - b) / (1 - b)));
// Rufen (36): duckt sich, Kopf hoch, Kehle bläht sich, Schnabel nur wenig offen (tiefes Dröhnen, kein Schrei)
function callO(p) {
  const e = env(p, 0.22, 0.72), v = e * (0.85 + 0.15 * Math.sin(TAU * p * 6));
  return { bob: 3 * e, head: [6 * e, -8 * e], hrot: 24 * e, beak: 0.35 * v, throat: v, wing: -8 * e, tail: -6 * e,
    sway: 1.5 * Math.sin(TAU * p * 6) * e, eye: e > 0.5 ? 'closed' : 'open' };
}
// Fressen (48): Kopf zur Frucht am Boden, zweimal picken, hoch, schlucken (Kehle)
function eatO(p) {
  const dn = Math.max(bump(p, 0.04, 0.34), bump(p, 0.3, 0.62)), pk = bump(p, 0.12, 0.22) + bump(p, 0.4, 0.5);
  const sw = bump(p, 0.72, 0.92);
  return { bob: 2 * dn, roll: -6 * dn, head: [-38 * dn - 4 * pk, 132 * dn + 6 * pk], hrot: -40 * dn, beak: 0.3 * (bump(p, 0.1, 0.16) + bump(p, 0.38, 0.44)),
    throat: 0.45 * sw, tail: 6 * dn, sway: 1.2 * Math.sin(TAU * p * 2), eye: 'open' };
}
// Trinken (48): Schnabel ins Wasser, Kopf hoch zum Schlucken, zweimal
function drinkO(p) {
  const q = (p * 2) % 1, dn = bump(q, 0.02, 0.5), up = bump(q, 0.45, 0.98);
  return { bob: 2 * dn, roll: -6 * dn, head: [-42 * dn + 4 * up, 150 * dn - 6 * up], hrot: -46 * dn + 32 * up, beak: 0.12 * dn,
    throat: 0.5 * up * Math.max(0, Math.sin(TAU * q * 3)), tail: 4 * dn, eye: up > 0.3 ? 'closed' : 'open' };
}
// Nervös (24): tritt von einem Fuß auf den anderen, Kopf eingezogen, leises Dröhnen (Kehle pulsiert), Schwanz zuckt
function nervousO(p) {
  const a = bump(p, 0.02, 0.4), b = bump(p, 0.52, 0.9);
  return { near: { u: 0, lift: 6 * a, tilt: -14 * a }, far: { u: 0, lift: 6 * b, tilt: -14 * b }, bob: 1.5 * (a + b), roll: 3 * (a - b),
    head: [7, 10 + 2 * Math.sin(TAU * p * 2)], hrot: 8 * Math.sin(TAU * p * 2), throat: 0.35 * (0.5 + 0.5 * Math.sin(TAU * p * 4)), beak: 0.1,
    tail: 10 * Math.sin(TAU * p * 3), wing: -6 * Math.abs(Math.sin(TAU * p * 2)), sway: 2 * Math.sin(TAU * p * 2) };
}
// Böse schauen (48, Schleife): Ivy ist zu nah. Kopf gesenkt und nach vorn gestreckt, böses Auge, Stummelflügel
// abgespreizt, Federn gesträubt, Kehle bläht sich langsam (leises Grollen), Schwanz hoch, er tritt auf der Stelle
function glareO(p) {
  const w = Math.sin(TAU * p), w2 = Math.sin(TAU * p * 2);
  return { near: { u: 0, lift: 3 * Math.max(0, w), tilt: -8 * Math.max(0, w) }, bob: 2 + 0.8 * w2, roll: 4 + 1.5 * w,
    head: [-34 + 2 * w2, 22 + 2 * w], hrot: -20 + 3 * w2, eye: 'angry', beak: 0.12 + 0.06 * Math.max(0, w2),
    throat: 0.45 + 0.25 * (0.5 + 0.5 * w), wing: -16 - 4 * Math.abs(w2), tail: -14 + 3 * w, sway: 2.5 * Math.sin(TAU * p * 4) };
}
// Schnuppern (48): der riesige Kopf senkt sich auf Ivys Höhe und schnuppert (kleine schnelle Stupser), sie steht links vor ihm
function sniffO(p) {
  const dn = smooth(Math.min(1, p / 0.18)) * (p > 0.86 ? 1 - smooth((p - 0.86) / 0.14) * 0.5 : 1), sn = Math.max(0, Math.sin(TAU * p * 7)) * (p > 0.15 && p < 0.86 ? 1 : 0);
  return { bob: 1.5 * dn, roll: -4 * dn, head: [-40 * dn - 3 * sn, 82 * dn + 1.5 * sn], hrot: -22 * dn + 3 * sn, tail: 3 * Math.sin(TAU * p),
    eye: 'half', sway: 0.8 * Math.sin(TAU * p * 2) };
}
// Hinsetzen (12): knickt ein, Kopf neigt sich zum Ausgleich nach vorn; rückwärts abgespielt = aufstehen
function sitDownO(p) {
  const k = smooth(p);
  return { sit: k, head: [-10 * bump(p, 0, 1), 10 * bump(p, 0, 1)], hrot: -8 * bump(p, 0, 1), roll: -4 * bump(p, 0, 1), wing: -10 * bump(p, 0.2, 1), sway: 2 * k };
}
// Sitzen (auf dem Ei, 48): atmet, plustert sich, Kopf wiegt, döst kurz
function sitO(p) {
  const br = Math.sin(TAU * p), doze = bump(p, 0.45, 0.8);
  return { sit: 1, bob: 0.8 * br, head: [3 * Math.sin(TAU * p), 4 * doze], hrot: 8 * Math.sin(TAU * p) - 6 * doze, wing: -2 - 3 * (0.5 + 0.5 * br),
    eye: doze > 0.3 ? 'closed' : blink(p, 0.15) ? 'closed' : 'open', sway: 0.5 * br };
}
// Ei anstupsen (24): Kopf tief vor die Füße, zweimal schieben
function nudgeO(p) {
  const dn = bump(p, 0, 1) ** 0.6, pu = bump(p, 0.25, 0.45) + bump(p, 0.55, 0.75);
  return { bob: 2 * dn, roll: -7 * dn, head: [-30 * dn - 8 * pu, 142 * dn + 2 * pu], hrot: -55 * dn, tail: 5 * dn, eye: 'half', sway: Math.sin(TAU * p) };
}
// Freude beim Fang (36): zwei schwere Hüpfer, Stummelflügel schlagen, Kopf hoch, Dröhnen
function joyO(p) {
  const h = 7 * bump(p, 0.04, 0.4) + 5 * bump(p, 0.46, 0.8);
  const air = { u: 0, lift: h * 0.6, tilt: -18 * h / 7 };
  const e = env(p, 0.1, 0.85);
  return { near: air, far: air, bob: -h, head: [4 * e + 3 * Math.sin(TAU * p * 2), -6 * e], hrot: 18 * e, beak: 0.5 * e * (0.8 + 0.2 * Math.sin(TAU * p * 6)),
    throat: 0.8 * e, wing: -38 * Math.abs(Math.sin(TAU * p * 3)), tail: 14 * Math.sin(TAU * p * 3), sway: 4 * Math.sin(TAU * p * 3), eye: 'happy' };
}

// ---------- Riesenei ----------
// liegt auf der Seite, etwa 22 Einheiten lang (rund 30 cm). roll: 0..1 eine ganze Umdrehung (Sprenkel wandern mit)
const SPECK = [[-0.5, -0.2, 1.3], [0.1, -0.5, 1], [0.45, 0.1, 1.4], [-0.15, 0.35, 1.1], [0.7, -0.35, 0.9], [-0.75, 0.25, 1], [0.3, 0.55, 0.8]];
function egg(roll = 0, shadow = true) {
  const rx = 11, ry = 8.5, cy = -ry;
  let s = shadow ? `<ellipse cx="0" cy="0" rx="12" ry="3.6" fill="${C.ink}" opacity="0.18"/>` : '';
  s += `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="${V.egg}"/>`;
  s += `<clipPath id="egc${Math.round(roll * 1000)}"><ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#egc${Math.round(roll * 1000)})">`;
  for (const [u, v, r] of SPECK) {
    // Sprenkel liegen auf einem Zylinder um die Längsachse; beim Rollen wandern sie über die Vorderseite
    const a = v * Math.PI + roll * TAU, vis = Math.cos(a);
    if (vis < 0) continue;
    s += `<ellipse cx="${f(u * rx * 0.85)}" cy="${f(cy + Math.sin(a) * ry * 0.85)}" rx="${f(r)}" ry="${f(r * (0.4 + 0.6 * vis))}" fill="${V.eggSpot}"/>`;
  }
  s += `<path d="M${-rx} ${cy} C${-rx} ${cy + ry * 1.3} ${rx} ${cy + ry * 1.3} ${rx} ${cy} C${rx * 0.6} ${cy + ry * 0.8} ${-rx * 0.6} ${cy + ry * 0.8} ${-rx} ${cy} Z" fill="${V.eggD}" opacity="0.7"/>`;
  s += `<ellipse cx="-4" cy="${cy - 4}" rx="4" ry="2" fill="${V.eggL}" opacity="0.9"/></g>`;
  return s;
}

const F = (fn, back) => (p) => pose({ ...fn(p), back });
// Schatten in tiefer Sonne: dieselbe Figur ohne Bodenschatten, einfarbig, geschert und flach gedrückt (lang, zeigt nach
// rechts oben). 6 Bilder (jedes zweite Laufbild), halbe Größe: sonst wird der Bogen zu breit für eine Textur
const SHEAR = [-2.0, 0.9];
// mirror: Blick nach rechts (Figur gespiegelt, der Schatten zeigt trotzdem nach rechts oben)
function shadow(p, mirror = false) {
  const s0 = pose({ ...walkO(p), shadow: false }), s1 = mirror ? `<g transform="scale(-1 1)">${s0}</g>` : s0;
  const s = s1.replace(/fill="[^"]*"/g, 'fill="#1E2A30"').replace(/ opacity="[^"]*"/g, '');
  // halbe Größe (sonst wird der Bogen zu breit für eine Textur): im Spiel doppelt so groß gezeigt
  return `<g transform="scale(0.5) matrix(1 0 ${SHEAR[0]} ${SHEAR[1]} 0 0)">${s}</g>`;
}
const ANIMS = { sitCall: 36, glare: 48, idle: 48, idleBack: 48, walk: 12, walkBack: 12, call: 36, eat: 48, drink: 48, nervous: 24, sniff: 48, sitDown: 12, sit: 48, nudge: 24, joy: 36 };
module.exports = {
  V, SIZE, TRAVEL, ANIMS, pose, head, egg, shadow, EYE,
  sitCall: F((p) => ({ ...callO(p), sit: 1, near: undefined, far: undefined })), glare: F(glareO), idle: F(idleO), idleBack: F(idleO, true), walk: F(walkO), walkBack: F(walkO, true), call: F(callO), eat: F(eatO), drink: F(drinkO),
  nervous: F(nervousO), sniff: F(sniffO), sitDown: F(sitDownO), sit: F(sitO), nudge: F(nudgeO), joy: F(joyO),
  icon: () => pose({ shadow: false }),
  // Kopf in Ruhe (für Bildblasen und Augen bei Nacht), Fußpunkt-Koordinaten
  HEAD,
  CELL: { CW: 196, CH: 224, FX: 112, FY: 204 },   // gemessen über alle Bilder (tools/measure-svg.cjs), etwas Rand,
  EGG: { CW: 28, CH: 24, FX: 14, FY: 20 },
  SHADOW: { CW: 275, CH: 94, FX: 50, FY: 88 },          // halbe Größe, siehe shadow()
};
