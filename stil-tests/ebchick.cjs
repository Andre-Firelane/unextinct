// Küken des Elefantenvogels (plan.md 4.8): ab dem 2. Fang kommt das Riesenei mit, es schlüpft bei der nächsten Rückkehr,
// bis zu 4 Küken. Gewählt: Variante B „Streifenküken“ (8. Dezember 2026, Entwürfe in ebchick-varianten.cjs): sandfarbener
// Flaum mit dunklen Streifen, hellblauer Kopf und Hals. Seitlich, Blick nach links, Fußpunkt (0,0), Einheiten wie girl.cjs.
// Von hinten: gespiegelt, Kopf ohne Gesicht.
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL } = require('./rig.cjs');

const V = { down: '#C2A27A', downD: '#9C7E58', downL: '#D9BE98', stripe: '#5E4A36', neck: '#A9C3D2', neckD: '#8AA9BB',
  beak: '#5A5048', leg: '#A79C8E', legD: '#857B6E', eye: '#C9A24A' };
const RX = 16, RY = 13, CY = -26, HEAD = [-15, -46], HR = 8, NW = 6;
const WALK = { A: 6, STANCE: 0.55, LIFT: 5, TILT: -18 };
const cycle = footCycle(WALK);
const TRAVEL = (2 * WALK.A) / WALK.STANCE;

const fluffRing = (cx, cy, rx, ry, n, len, fill, seed = 1) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU, am = (a0 + a1) / 2;
    const l = len * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7 + seed)));
    const p = (a, r) => [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
    const [x0, y0] = p(a0, 0.9), [x1, y1] = p(a1, 0.9), [xm, ym] = p(am, 1 + l / rx), [qa, qb] = p(am - 0.08, 0.98 + l / rx);
    s += `<path d="M${f(x0)} ${f(y0)} Q${f(qa)} ${f(qb)} ${f(xm)} ${f(ym)} L${f(x1)} ${f(y1)} Z" fill="${fill}"/>`;
  }
  return s;
};
const FOOT = 'M4 -3 L-6 -3.5 L-20 -2 L-21 1 L-7 1.5 L-17 5 L-15 7.5 L-3 3.5 L4 3 Z';

// o: near/far (Fußzustand), bob (+ = tiefer), hop (+ = höher), head [dx, dy], hrot, beak (0..1), eye ('open'|'happy'|'closed'),
// wing (0..1 Flattern), back, shadow
function pose(o = {}) {
  const near = o.near || STILL, far = o.far || STILL;
  const up = -(o.hop || 0) + (o.bob || 0), cy = CY + up;
  let s = o.shadow === false ? '' : `<ellipse cx="2" cy="0" rx="${f(18 - (o.hop || 0) * 0.3)}" ry="4" fill="${C.ink}" opacity="0.18"/>`;
  let g = '';
  const legY = cy + RY * 0.6;
  const leg = (c, x, col) => {
    const ax = x + c.u, ay = -c.lift - (o.hop || 0);
    return `<path d="M${x} ${f(legY)} L${f(ax)} ${f(ay - 1)}" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<g transform="translate(${f(ax)} ${f(ay)}) rotate(${f(c.tilt)}) scale(0.5)"><path d="${FOOT}" fill="${col}"/></g>`;
  };
  g += leg(far, 6, V.legD) + leg(near, -2, V.leg);
  // Rumpf mit Flaum und Streifen
  g += fluffRing(2, cy, RX, RY, 36, 3, V.downD, 2);
  g += `<ellipse cx="2" cy="${f(cy)}" rx="${RX}" ry="${RY}" fill="${V.down}"/>`;
  g += `<ellipse cx="-1" cy="${f(cy - RY * 0.35)}" rx="${RX * 0.6}" ry="${RY * 0.45}" fill="${V.downL}" opacity="0.6"/>`;
  for (const k of [-0.4, 0, 0.4]) g += `<path d="M${f(2 + RX * k - 6)} ${f(cy - RY * 0.9)} Q${f(2 + RX * k)} ${f(cy)} ${f(2 + RX * k - 3)} ${f(cy + RY * 0.8)}" stroke="${V.stripe}" stroke-width="2.4" fill="none" opacity="0.8"/>`;
  // Stummelflügel (flattert bei Freude)
  const w = (o.wing || 0) * 34;
  g += `<g transform="rotate(${f(-w)} ${f(2 + RX * 0.1)} ${f(cy - 3)})"><path d="M${f(2 + RX * 0.1)} ${f(cy - 3)} q8 2 9 10 q-8 -1 -9 -10 Z" fill="${V.downD}"/></g>`;
  // Hals und Kopf
  const base = [2 - RX * 0.55, cy - RY * 0.55], hx = HEAD[0] + (o.head ? o.head[0] : 0), hy = HEAD[1] + up + (o.head ? o.head[1] : 0);
  g += `<path d="M${f(base[0] - NW)} ${f(base[1] + 2)} Q${f(hx - 4)} ${f((base[1] + hy) / 2)} ${f(hx - NW * 0.4)} ${f(hy)} L${f(hx + NW * 0.6)} ${f(hy)} Q${f(hx + 6)} ${f((base[1] + hy) / 2)} ${f(base[0] + NW)} ${f(base[1])} Z" fill="${V.neck}"/>`;
  g += fluffRing(base[0], base[1] + 1, NW + 2, 3, 8, 3, V.down, 3);
  let h = `<circle cx="0" cy="0" r="${HR}" fill="${V.neck}"/><path d="M${-HR * 0.7} ${HR * 0.5} C${-HR * 0.2} ${HR} ${HR * 0.6} ${HR} ${HR * 0.9} ${HR * 0.3}" fill="${V.neckD}" opacity="0.5"/>`;
  if (!o.back) {
    h += `<path d="M${-HR * 0.8} ${-HR * 0.4} C${-HR * 0.4} ${-HR} ${HR * 0.4} ${-HR} ${HR * 0.7} ${-HR * 0.6}" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.35"/>`;
    const b = o.beak || 0;
    h += `<path d="M${-HR + 1} -2 L${-HR - 7} 0.5 L${-HR + 1} 1 Z" fill="${V.beak}"/>`;
    h += `<g transform="rotate(${f(-22 * b)} ${-HR + 1} 1)"><path d="M${-HR + 1} 1 L${-HR - 6} 1.2 L${-HR + 1} 3 Z" fill="${V.beak}"/></g>`;
    h += `<circle cx="${-HR - 5.5}" cy="0" r="0.8" fill="#EFE6D2"/>`;
    const e = o.eye || 'open', ex = -HR * 0.3, ey = -1.5;
    if (e === 'happy') h += `<path d="M${ex - 2} ${ey + 0.8} Q${ex} ${ey - 1.8} ${ex + 2} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`;
    else if (e === 'closed') h += `<path d="M${ex - 2} ${ey} Q${ex} ${ey + 1.5} ${ex + 2} ${ey}" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
    else h += `<circle cx="${ex}" cy="${ey}" r="2" fill="${V.eye}"/><circle cx="${ex - 0.1}" cy="${ey}" r="1.1" fill="${C.ink}"/><circle cx="${ex - 0.5}" cy="${ey - 0.6}" r="0.45" fill="#FFFFFF"/>`;
  } else h = `<path d="M${-HR + 1} -2 L${-HR - 5} 0.5 L${-HR + 1} 2 Z" fill="${V.beak}"/>` + h;
  g += `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.hrot || 0)})">${h}</g>`;
  if (o.back) g = `<g transform="scale(-1 1)">${g}</g>`;
  return s + g;
}

// Bewegungen
const walkO = (p) => ({ near: cycle(p), far: cycle(p + 0.5), bob: Math.abs(Math.sin(p * TAU)) * 1.2, head: [-1 + Math.sin(p * TAU) * 1.5, 0] });
const idleO = (p) => ({ bob: Math.sin(p * TAU) * 0.6, head: [0, Math.sin(p * TAU) * 0.8], eye: bump(p, 0.62, 0.68) > 0.3 ? 'closed' : 'open' });
// picken: Kopf zweimal zum Boden
const eatO = (p) => { const k = Math.max(bump(p, 0.1, 0.4), bump(p, 0.55, 0.85)); return { head: [-4 * k, 40 * k], hrot: -30 * k, beak: k > 0.8 ? 0.4 : 0 }; };
// Freude: zwei Hüpfer, flattern, piepen
const joyO = (p) => { const hop = Math.max(bump(p, 0.05, 0.45), bump(p, 0.5, 0.9)) * 9; return { hop, wing: Math.abs(Math.sin(p * TAU * 4)) * (hop > 1 ? 1 : 0.3), eye: 'happy', beak: 0.6, head: [0, -2] }; };
const F = (fn) => (p) => pose(fn(p));
const B = (fn) => (p) => pose({ ...fn(p), back: true });

module.exports = {
  V, pose, TRAVEL,
  ANIMS: { idle: 48, idleBack: 48, walk: 12, walkBack: 12, eat: 24, joy: 24 },
  idle: F(idleO), idleBack: B(idleO), walk: F(walkO), walkBack: B(walkO), eat: F(eatO), joy: F(joyO),
  icon: () => pose({ shadow: false }),
  CELL: { CW: 70, CH: 76, FX: 38, FY: 66 },
};
