// Hover-Hörnchen (Begleiter Tempo, plan.md 4.9, Entwurf C aus robo-squirrel-varianten.cjs, Schwanz größer und buschiger wie
// bei B, flattert im Fahrtwind): sitzt auf Ivys Schulter (idle, idleBack; Ursprung = Füße), verwandelt sich (morph, morphBack;
// springt ab, gleitet mit gespannter Flughaut, überschlägt sich, klappt zum Brett auf) und fährt (board, boardBack; Ursprung =
// Mitte der Oberseite, dort steht Ivy). Blick nach rechts unten, von hinten nach links oben.
const { K } = require('./robo-parrot.cjs');
const { TAU, f, bump } = require('./rig.cjs');

const NAVY = K.panel, NAVYD = '#2B3B4C', DARK = '#22303E', JET = '#6FD3F2', WHITE = '#EAFBFF';
const ease = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const at = (x, y, r, s, sc = '') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) ${sc}">${s}</g>`;
// Grundriss → Spiel-Schräge: x = vorn, y = quer; d = 1 fährt nach rechts unten, -1 (von hinten) nach links oben
const iso = (s, d = 1, kx = 1, ky = 1) => `<g transform="matrix(${f(0.89 * d * kx)} ${f(0.445 * d * kx)} ${f(-0.89 * d * ky)} ${f(0.445 * d * ky)} 0 0)">${s}</g>`;
const P = (x, y, d = 1) => [0.89 * (x - y) * d, 0.445 * (x + y) * d];

// ---------- Schwanz: Kurve aus 19 Punkten (ang(s) = Richtung in Grad, 0 = rechts, 90 = oben), schmal am Ansatz, voll in der
// Mitte, spitz am Ende, mit Fellzotteln am Rand und hellen Strähnen ----------
function bush(ang, L, W, flip = 1) {
  const N = 19, pts = [[0, 0]], dir = [];
  for (let i = 0; i < N; i++) { const a = ang(i / (N - 1)) * Math.PI / 180; dir.push([Math.cos(a), -Math.sin(a)]); if (i) { const q = pts[i - 1]; pts.push([q[0] + dir[i][0] * L / (N - 1), q[1] + dir[i][1] * L / (N - 1)]); } }
  const wid = (s) => W * (s < 0.5 ? 0.26 + 0.74 * ease(s / 0.5) : Math.pow(Math.cos(Math.PI / 2 * (s - 0.5) / 0.5), 0.75));
  const off = (i, k, t = 0) => { const w = wid(i / (N - 1)) * k; return [pts[i][0] - dir[i][1] * w + dir[i][0] * t, pts[i][1] + dir[i][0] * w + dir[i][1] * t]; };
  // Rand: Zotteln wie Flammen, jede läuft nach hinten in eine Spitze aus
  const edge = (sg, from = 0) => { let d = `L${off(from, sg).map(f).join(' ')}`; for (let i = from; i < N - 1; i += 3) { const n = Math.min(N - 1, i + 3), tip = off(n, sg * (n > 3 && n < N - 2 ? 1.2 : 1), n < N - 2 ? 2.6 : 0), c = off(Math.min(N - 1, i + 1), sg * 1.18), e = off(n, sg * 0.94); d += ` Q${c.map(f).join(' ')} ${tip.map(f).join(' ')} L${e.map(f).join(' ')}`; } return d; };
  const mid = (from, k) => { let d = ''; for (let i = N - 1; i >= from; i--) d += ` L${off(i, k).map(f).join(' ')}`; return d; };
  const back = (sg, from) => { const m = edge(sg, from).match(/[LQ][^LQ]+/g), P0 = []; let cur = null; for (const c of m) { const n = c.slice(1).trim().split(/\s+/).map(Number); if (c[0] === 'L') { P0.push({ a: cur, b: n }); cur = n; } else { P0.push({ a: cur, c: n.slice(0, 2), b: n.slice(2) }); cur = n.slice(2); } }
    let d = ''; for (const q of P0.reverse()) if (q.a) d += q.c ? ` Q${q.c.join(' ')} ${q.a.join(' ')}` : ` L${q.a.join(' ')}`; return d; };
  const full = (from, c) => { const st = off(from, 1); return `<path d="M${st.map(f).join(' ')} ${edge(1, from)} L${pts[N - 1].map(f).join(' ')} ${back(-1, from)} Z" fill="${c}" stroke="${c}" stroke-width="0.5" stroke-linejoin="round"/>`; };
  const half = (from, c) => { const sg = flip; return `<path d="M${off(from, sg).map(f).join(' ')} ${edge(sg, from)}${mid(from, sg * 0.25)} Z" fill="${c}"/>`; };
  const strand = (a, b, k, c, w) => { let d = `M${off(a, k).map(f).join(' ')}`; for (let i = a + 1; i <= b; i++) d += ` L${off(i, k).map(f).join(' ')}`; return line(d, c, w); };
  const cut = 12;
  return `${full(0, NAVY)}${half(0, NAVYD)}${full(cut, K.ochre)}${half(cut, K.ochreD)}${strand(4, 9, -0.45 * flip, '#5F7890', 1.5)}${strand(7, 11, -0.05 * flip, '#5F7890', 1.2)}${strand(13, 16, -0.3 * flip, '#F6D58A', 1.3)}${line(`M${off(2, 1).map(f).join(' ')} L${off(2, -1).map(f).join(' ')}`, K.metal, 2)}`;
}
const sitTail = (w) => bush((s) => 172 - 104 * ease(s / 0.5) + 95 * ease((s - 0.58) / 0.42) + w * (0.3 + s), 60, 9.8);
// im Fahrtwind: Welle läuft vom Ansatz zur Spitze, nach hinten immer stärker
const windTail = (p, d, k = 1) => { const base = d > 0 ? 146 : -14; return bush((s) => base + d * 8 * (1 - s) + k * (10 + 46 * s) * Math.sin(TAU * (p * 3 - s * 1.15)), 58, 9.4, d); };

// ---------- Kopf und Körper ----------
const ear = `<path d="M-2.4 1 L-1.6 -5.6 L2.4 -3.4 L2.6 1 Z" fill="${K.metalD}"/>`;
const head = (o = {}) => `${at(-3.2, -5.4, -14 - (o.ear || 0), ear)}${at(1.6, -6, 10 - (o.ear || 0), ear)}<ellipse rx="7" ry="6.4" fill="${K.metal}"/><ellipse cx="4.6" cy="2.4" rx="4" ry="3" fill="${K.cream}"/>
  <rect x="5.4" y="4.6" width="2.2" height="2.2" rx="0.4" fill="#fff"/><circle cx="8.3" cy="1" r="1.1" fill="${K.ink}"/><circle cx="0.4" cy="3" r="1.5" fill="${K.coral}" opacity="0.6"/>
  ${line('M-6.6 -2.6 L6 -3', K.ink, 1.8)}<circle cx="2" cy="-1.8" r="3.7" fill="${K.ochreD}"/><circle cx="2" cy="-1.8" r="2.7" fill="${K.lens}"/>${o.lid ? line('M0 -1.8 Q2 -0.4 4 -1.8', K.ink, 1) : `<circle cx="${f(2.4 + (o.look || 0))}" cy="-1.6" r="1.5" fill="${K.ink}"/><circle cx="1.2" cy="-2.8" r="0.7" fill="#fff"/>`}`;
const headBack = (o = {}) => `${at(-3, -5.4, -14 + (o.ear || 0), ear)}${at(3, -5.4, 14 + (o.ear || 0), ear, 'scale(-1 1)')}<ellipse rx="7" ry="6.4" fill="${K.metal}"/><path d="M-7 0 A7 6.4 0 0 0 7 0 Q0 4 -7 0 Z" fill="${K.metalD}" opacity="0.6"/>${line('M-6.8 -1.6 Q0 -3.6 6.8 -1.6', K.ink, 1.8)}<circle cx="0" cy="-2.6" r="1.2" fill="${K.ochreD}"/>`;
const turbine = (x, y, r = 4.4, g = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K.metal}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.68)}" fill="${K.ink}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.34)}" fill="${JET}" opacity="${f(g)}"/>`;
const sit = (o) => `${at(-6, -3, 0, sitTail(o.tail))}<g transform="translate(0 ${f(o.bob)})"><path d="M-9 -1 C-12 -10 -6 -18 1 -18 C7 -17 8 -8 5 -1 Z" fill="${NAVY}"/><path d="M-9 -1 C-12 -10 -8 -15 -5 -16.6 C-8 -9 -6 -4 -1 -1 Z" fill="${NAVYD}"/>
  ${turbine(-4.2, -6, 4.4, o.glow)}${line('M1.6 -12 L6.4 -9.4 L8.8 -11.4', K.metalD, 2.2)}${at(3.4, -22, o.head, head(o))}</g>${line('M-3 -0.8 L5 -0.8', K.metalD, 2.2)}`;
const sitBack = (o) => `${line('M-4 -0.8 L4 -0.8', K.metalD, 2.2)}<g transform="translate(0 ${f(o.bob)})"><path d="M-7.4 -1 C-10 -9 -6 -18 0 -18 C6 -18 10 -9 7.4 -1 Z" fill="${NAVY}"/>${turbine(-6.4, -5.6, 3.8, o.glow)}${turbine(6.4, -5.6, 3.8, o.glow)}${at(0, -22, -o.head * 0.4, headBack(o))}</g>${at(-4, -4, 0, bush((s) => 176 - 92 * ease(s / 0.45) + 88 * ease((s - 0.58) / 0.42) + o.tail * (0.3 + s), 50, 8.4))}`;
const idleO = (p) => ({ bob: 0.4 * Math.sin(TAU * p * 2), head: 9 * bump(p, 0.12, 0.4) - 8 * bump(p, 0.56, 0.78), ear: 12 * bump(p, 0.3, 0.36) + 12 * bump(p, 0.84, 0.9), look: bump(p, 0.12, 0.4) - bump(p, 0.56, 0.78),
  tail: 5 * Math.sin(TAU * p) + 14 * bump(p, 0.44, 0.52), lid: p > 0.66 && p < 0.71, glow: 0.6 + 0.4 * Math.sin(TAU * p) });

// ---------- Brett ----------
const DECK = 'M-30 -13 L-24 -7 L-24 7 L-30 13 L8 13 L36 4 L36 -4 L8 -13 Z';
const ART = `<path d="M-18 -9 L8 -9 L30 -2 L30 2 L8 9 L-18 9 L-12 0 Z" fill="${K.ochre}"/><path d="M-11 -5 L7 -5 L22 0 L7 5 L-11 5 L-7 0 Z" fill="${NAVY}"/>`;
const HALF = (s) => `M-30 ${13 * s} L-24 ${7 * s} L-24 0 L36 0 L36 ${4 * s} L8 ${13 * s} Z`;
const glowU = (d, k, p) => [[-14, 0], [16, 0]].map(([x, y]) => { const [a, b] = P(x, y, d), w = 1 + 0.08 * Math.sin(TAU * p * 3 + x); return `<ellipse cx="${f(a)}" cy="${f(b + 13)}" rx="${f(18 * w * k)}" ry="${f(7 * w * k)}" fill="${JET}" opacity="${f(0.3 * k)}"/><ellipse cx="${f(a)}" cy="${f(b + 9)}" rx="${f(12 * k)}" ry="${f(5 * k)}" fill="${JET}" opacity="${f(0.85 * k)}"/>`; }).join('');
const jets = (d, k, p) => [-8.5, 8.5].map((y, i) => { const [x, z] = P(-28, y, d), l = (13 + 3 * Math.sin(TAU * (p * 4 + i * 0.4))) * k, [x2, z2] = P(-28 - l, y, d);
  return `${k > 0.02 ? line(`M${f(x)} ${f(z + 3)} L${f(x2)} ${f(z2 + 3)}`, JET, 5.4 * k, 'opacity="0.5"') + line(`M${f(x)} ${f(z + 3)} L${f((x + x2) / 2)} ${f((z + z2) / 2 + 3)}`, WHITE, 2.8 * k) : ''}<circle cx="${f(x)}" cy="${f(z + 3)}" r="4.8" fill="${K.metal}"/><circle cx="${f(x)}" cy="${f(z + 3)}" r="3.2" fill="${d > 0 ? K.ink : JET}"/>`; }).join('');
const deck = (d) => `${[5, 2.5].map((z) => `<g transform="translate(0 ${z})">${iso(`<path d="${DECK}" fill="${DARK}"/>`, d)}</g>`).join('')}${iso(`<path d="${DECK}" fill="${NAVY}"/>${ART}`, d)}`;
const nose = (d, o) => { const [x, y] = P(34, 0, d); return d > 0 ? at(x + 1, y - 2, 6, head(o), 'scale(0.9)') : at(x - 1, y - 2, -6, headBack(o), 'scale(0.86)'); };
const tailAt = (d, x = -26) => P(x, 0, d);
function board(p, d, k = 1) {
  const [tx, ty] = tailAt(d), o = { ear: 10 + 6 * Math.sin(TAU * p * 4), look: 0.4 };
  const T = at(tx, ty + 1, 0, windTail(p, d));
  return `${glowU(d, k, p)}${d > 0 ? T + jets(d, k, p) + deck(d) + nose(d, o) : nose(d, o) + deck(d) + jets(d, k, p) + T}`;
}

// ---------- Verwandlung (24 Bilder): 0 Absprung, .2 gleitet, .5 Überschlag, .62 klappt auf, .85 rastet ein ----------
const SKIN = 'M17 -18 Q2 -11 -15 -17 L-17 0 L-15 17 Q2 11 17 18 L20 0 Z';
const sparks = (k) => (k <= 0 || k >= 1 ? '' : [...Array(9)].map((_, i) => { const a = i / 9 * TAU + 0.3, r0 = 18 + 34 * k, r1 = r0 + 9 * (1 - k); return line(`M${f(Math.cos(a) * r0)} ${f(Math.sin(a) * r0 * 0.6)} L${f(Math.cos(a) * r1)} ${f(Math.sin(a) * r1 * 0.6)}`, i % 2 ? JET : K.ochre, 2.4 * (1 - k)); }).join(''));
function morph(p, d) {
  const open = ease(seg(p, 0.08, 0.3)), flip = seg(p, 0.42, 0.68), unfold = ease(seg(p, 0.56, 0.82)), lock = seg(p, 0.78, 1);
  const [tx, ty] = tailAt(d, -20 - 6 * unfold), roll = Math.cos(TAU * ease(flip));          // ein ganzer Überschlag um die Längsachse
  const T = at(tx, ty, 0, windTail(p, d, 0.7)), hx = P(21 + 13 * unfold, 0, d);
  const o = { ear: 14 * open, look: 0.4 }, H = d > 0 ? at(hx[0], hx[1] - 4 + 2 * unfold, 6, head(o), `scale(${f(1 - 0.1 * unfold)})`) : at(hx[0], hx[1] - 4 + 2 * unfold, -6, headBack(o), `scale(${f(1 - 0.14 * unfold)})`);
  let mid;
  if (unfold <= 0) mid = iso(`<path d="${SKIN}" fill="${K.ochre}" stroke="${K.metalD}" stroke-width="1"/>${line('M10 -5 L18 -18 M10 5 L18 18 M-11 -5 L-16 -17 M-11 5 L-16 17', K.metalD, 3)}`, d, 0.7 + 0.3 * open, Math.max(0.12, open) * (Math.abs(roll) < 0.12 ? 0.12 : roll)) + iso(`<ellipse rx="19" ry="7.6" fill="${NAVY}"/>${roll < 0 ? line('M-13 0 L13 0', JET, 2.4) : `<path d="M-19 0 A19 7.6 0 0 0 19 0 Q0 4 -19 0 Z" fill="${NAVYD}"/>`}`, d);
  else {
    // zwei Platten schieben sich unter dem Körper nach außen, der Körper wird flach
    const k = 0.35 + 0.65 * unfold, L = 0.75 + 0.25 * unfold;
    const plates = (c, dy) => `<g transform="translate(0 ${dy})">${iso(`<path d="${HALF(1)}" fill="${c}"/><path d="${HALF(-1)}" fill="${c}"/>`, d, L, k)}</g>`;
    mid = `${plates(DARK, 5 * unfold)}${plates(NAVY, 0)}<g opacity="${f(unfold)}">${iso(ART, d, L, k)}</g>${unfold < 1 ? iso(`<ellipse rx="19" ry="${f(7.6 * (1 - 0.7 * unfold))}" fill="${NAVY}" opacity="${f(1 - unfold)}"/>${line('M-16 0 L20 0', WHITE, 3 * (1 - unfold))}`, d) : ''}`;
  }
  const J = unfold > 0.4 ? jets(d, lock, p) : '', bounce = -5 * Math.sin(Math.PI * seg(p, 0.62, 0.8)) + 2.4 * Math.sin(Math.PI * seg(p, 0.8, 0.94));
  const flash = bump(p, 0.52, 0.76), ring = seg(p, 0.8, 1);
  return `${ring > 0 && ring < 1 ? `<ellipse cx="0" cy="12" rx="${f(26 + 34 * ring)}" ry="${f(11 + 15 * ring)}" fill="none" stroke="${JET}" stroke-width="${f(4 * (1 - ring))}"/>` : ''}
    <g transform="translate(0 ${f(bounce)})">${glowU(d, lock, p)}${d > 0 ? T + J + mid + H : H + mid + J + T}</g>${flash > 0.02 ? `<ellipse rx="${f(34 * flash)}" ry="${f(20 * flash)}" fill="${WHITE}" opacity="${f(0.55 * flash)}"/>` : ''}${sparks(seg(p, 0.6, 0.95))}`;
}

module.exports = {
  idle: (p) => sit(idleO(p)), idleBack: (p) => sitBack(idleO(p)), morph: (p) => morph(p, 1), morphBack: (p) => morph(p, -1), board: (p) => board(p, 1), boardBack: (p) => board(p, -1),
  ANIMS: { idle: 48, idleBack: 48, morph: 24, morphBack: 24, board: 24, boardBack: 24 },
  CELL: { CW: 180, CH: 140, FX: 90, FY: 74 },
  CELLS: { idle: { CW: 90, CH: 84, FX: 62, FY: 74 }, idleBack: { CW: 90, CH: 84, FX: 58, FY: 74 } },
};
