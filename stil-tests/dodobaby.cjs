// Dodo-Nachwuchs für die Aufzuchtstation (plan.md 7.0c): Baby (Flaumkugel, Entwurf A) und halbwüchsig (C gestreckt).
// Wie dodo.cjs: Blick nach links (schräg von vorn) und Rückansicht (nach oben rechts). Bewegungen je Stufe:
//   Baby:        babyIdle, babyWalk, babyJoy, babySleep, babyIdleBack, babyWalkBack
//   halbwüchsig: teenIdle, teenWalk, teenJoy, teenEat, teenIdleBack, teenWalkBack
// Farben: Flaum aus dodobaby-varianten.cjs; seltene Eltern sollen später ihre Farben vererben (setLook wie beim Dodo).
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL } = require('./rig.cjs');

const DOWN = { down: '#A3B2C2', downD: '#7D8FA3', downL: '#C4CFDA', wing: '#5F7187', face: '#E6DECD', beak: '#EBD999', hook: '#D29A5A', leg: '#E8B84E', legD: '#C89436', tail: C.cream, tailD: C.creamD };
const TEEN_C = { ...DOWN, down: '#8C9DB0', downD: '#6E8197', downL: '#A9B8C6', face: '#E0D7C4' };
const STAGE = {
  baby: { key: 'baby', rx: 16, ry: 15, cy: -16, head: [-6, -25], headR: 11, beak: [6, 5.5, 2], eye: 2.9, feet: 0.55, tuft: 1, blush: true,
    step: { A: 2, STANCE: 0.55, LIFT: 2.2, TILT: -18 }, colors: DOWN },
  teen: { key: 'teen', rx: 14.5, ry: 11.5, cy: -21, head: [-13, -37], headR: 8.6, beak: [14, 9, 4.8], eye: 2.4, feet: 0.75, tuft: 1, tail: true,
    step: { A: 3.2, STANCE: 0.55, LIFT: 2.8, TILT: -22 }, colors: TEEN_C },
};
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const col = (st) => ({ ...st.colors, ...((LOOK.colors || {})[st.key] || {}) });

// Seltene Eltern vererben ihre Farben (plan.md 7.0c): Varianten mit denselben Ids wie beim Dodo (dodo.cjs RARE),
// Flaum aus den Elternfarben abgeleitet: Baby deutlich heller (Babyflaum), halbwüchsig fast schon die Elternfarbe.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((x, i) => Math.round(x + (hex(b)[i] - x) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
const W_ = '#FFFFFF';
function inherit(pc) {
  const p = { ...C, tail: C.cream, tailD: C.creamD, ...pc };
  const crest = p.crest ? { crest: mix(p.crest, W_, 0.2), crestD: mix(p.crestD || p.dodoD, W_, 0.2) } : {};
  return {
    baby: { down: mix(p.dodo, W_, 0.3), downD: mix(p.dodo, p.dodoD, 0.35), downL: mix(p.dodoL, W_, 0.4), wing: p.dodoD, face: mix(p.face, W_, 0.2), tail: p.tail, tailD: p.tailD, spot: mix(p.spot || p.dodoL, W_, 0.3), ...crest },
    teen: { down: mix(p.dodo, W_, 0.1), downD: mix(p.dodo, p.dodoD, 0.5), downL: mix(p.dodoL, W_, 0.15), wing: p.dodoD, face: mix(p.face, W_, 0.1), tail: p.tail, tailD: p.tailD, spot: p.spot || p.dodoL, ...crest },
  };
}
const RARE = Object.fromEntries(Object.entries(require('./dodo.cjs').RARE).map(([id, v]) => [id, {
  tier: v.tier, size: v.size, name: v.name, say: v.say,
  look: { colors: inherit((v.look && v.look.colors) || {}), spots: v.look && v.look.spots, crest: v.look && v.look.crest, tail: v.look && v.look.tail } }]));

// Sprenkel (S2) an festen Stellen, relativ zum Rumpf
const SPOTS = [[-0.5, -0.35], [0.1, -0.55], [0.5, -0.15], [-0.2, 0.15], [0.35, 0.3], [-0.65, 0.1], [0.05, -0.1], [-0.35, -0.65], [0.65, -0.45]];
const spots = (st, c, cx) => LOOK.spots ? SPOTS.map(([x, y]) => `<ellipse cx="${f(cx + x * st.rx)}" cy="${f(st.cy + y * st.ry)}" rx="1.5" ry="1.2" fill="${c.spot}"/>`).join('') : '';
// kleiner Federschopf (Eltern mit Schopf, E1/E4); dir: +1 nach hinten rechts (vorn), -1 (Rückansicht)
function crestOf(st, c, dir) {
  if (!LOOK.crest) return '';
  const k = (LOOK.crest === 'big' ? 1.4 : 1) * (st.key === 'baby' ? 0.75 : 1), r = st.headR;
  const fe = (bx, dx, dy, w, fill) => { const tx = bx + dx * k * dir, ty = -r + 1 + dy * k;
    return `<path d="M${f(bx - w / 2)} ${f(-r + 2)} Q${f(bx - w + dx * k * dir * 0.5)} ${f(-r + dy * k * 0.6)} ${f(tx)} ${f(ty)} Q${f(bx + w * 0.6 + dx * k * dir * 0.5)} ${f(-r + dy * k * 0.5)} ${f(bx + w / 2)} ${f(-r + 2)} Z" fill="${fill}"/>`; };
  return fe(2 * dir, 7, -4, 4, c.crestD || c.downD) + fe(-1 * dir, 2, -8, 4.5, c.crestD || c.downD) + fe(0.5 * dir, 5, -7, 4.5, c.crest || c.downL);
}
const tailScale = () => (LOOK.tail === 'big' ? 1.35 : 1);

const DIR = [1, -0.5], DIR_B = [-1, 0.5];
const FOOT = 'M3 0.5 L1.5 -1.5 L-3.5 -1.8 L-8.5 -3 L-9 -1.8 L-4.5 -0.4 L-11 0.6 L-10.8 2 L-4.5 1.8 L-8.5 3.8 L-7.4 4.6 L-2.5 2.6 L2.2 2.4 Z';
const FOOT_B = 'M-2.5 0 L2 -0.8 L6.5 -3 L7.5 -1.8 L4 1.2 L-1 2.4 L-3.5 1.6 Z M-1 1.4 L-4.8 3.2 L-0.6 2.8 Z';

// weicher Flaumrand aus kleinen runden Bögen
const softRing = (cx, cy, rx, ry, n, r, fill) => { let s = '';
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; s += `<circle cx="${f(cx + Math.cos(a) * rx * 0.97)}" cy="${f(cy + Math.sin(a) * ry * 0.97)}" r="${f(r * (0.8 + 0.3 * Math.abs(Math.sin(i * 1.3))))}" fill="${fill}"/>`; }
  return s; };

function legs(st, c, o, back) {
  const legTop = st.cy + st.ry * 0.75 + o.drop;
  const d = back ? DIR_B : DIR, foot = back ? FOOT_B : FOOT;
  const leg = (x, fs, colr) => {
    const ax = x - 0.5 + d[0] * fs.u, ay = -1.5 + d[1] * fs.u - fs.lift;
    const top = Math.min(legTop, ay - 0.5);
    return `<path d="M${f(x)} ${f(top)} L${f(ax)} ${f(ay)}" stroke="${colr}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<g transform="translate(${f(ax)} ${f(ay + 0.9)}) rotate(${f(fs.tilt)}) scale(${st.feet})"><path d="${foot}" fill="${colr}"/></g>`;
  };
  return back ? leg(4.5, o.far, c.legD) + leg(-4, o.near, c.leg) : leg(5, o.far, c.legD) + leg(-3, o.near, c.leg);
}

// Schnabel: oben mit Haken, unten kurz; open = Grad (Piepsen)
function beak(st, c, open) {
  const r = st.headR, [bl, bh, hk] = st.beak, bx = -r * 0.72, by = -bh * 0.35, my = by + bh * 0.62;
  const up = `<path d="M${f(bx + 2)} ${f(by)} L${f(bx - bl + hk)} ${f(by + 0.5)} C${f(bx - bl - 1)} ${f(by + 1)} ${f(bx - bl - 1)} ${f(by + bh * 0.75)} ${f(bx - bl + hk * 0.6)} ${f(by + bh)} ` +
    `C${f(bx - bl + hk)} ${f(by + bh * 0.7)} ${f(bx - bl + hk + 1)} ${f(by + bh * 0.6)} ${f(bx - bl + hk + 2)} ${f(my)} L${f(bx + 2)} ${f(my)} Z" fill="${c.beak}"/>` +
    `<path d="M${f(bx - bl + hk + 0.5)} ${f(by + 0.4)} C${f(bx - bl - 1)} ${f(by + 1)} ${f(bx - bl - 1)} ${f(by + bh * 0.75)} ${f(bx - bl + hk * 0.6)} ${f(by + bh)} C${f(bx - bl + hk)} ${f(by + bh * 0.7)} ${f(bx - bl + hk + 1)} ${f(by + bh * 0.6)} ${f(bx - bl + hk + 2)} ${f(my)} Z" fill="${c.hook}"/>`;
  const low = `<path d="M${f(bx - bl + hk + 2)} ${f(my)} L${f(bx + 2)} ${f(my)} L${f(bx + 2)} ${f(by + bh)} Z" fill="${c.beak}"/>`;
  if (!open) return up + low + `<path d="M${f(bx + 1)} ${f(my)} L${f(bx - bl + hk + 2)} ${f(my)}" stroke="${C.ink}" stroke-width="0.6" opacity="0.6"/>`;
  const px = bx + 2, py = my;
  return `<path d="M${f(px)} ${f(py)} L${f(bx - bl + hk + 1)} ${f(py - open * 0.05)} L${f(bx - bl + hk + 2)} ${f(py + open * 0.12)} Z" fill="#7A3E36"/>` +
    `<g transform="rotate(${f(-open * 0.35)} ${f(px)} ${f(py)})">${low}</g><g transform="rotate(${f(open * 0.4)} ${f(px)} ${f(py)})">${up}</g>`;
}

function eye(st, o) {
  const r = st.headR, ex = -r * 0.32, ey = -r * 0.18, er = st.eye;
  if (o.eye === 'happy') return `<path d="M${f(ex - er)} ${f(ey + 0.6)} Q${f(ex)} ${f(ey - er * 1.1)} ${f(ex + er)} ${f(ey + 0.6)}" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`;
  if (o.eye === 'blink' || o.eye === 'sleep') return `<path d="M${f(ex - er)} ${f(ey)} Q${f(ex)} ${f(ey + er * 0.8)} ${f(ex + er)} ${f(ey)}" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  return `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${C.ink}"/><circle cx="${f(ex - er * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(er * 0.38)}" fill="#FFFFFF"/><circle cx="${f(ex + er * 0.35)}" cy="${f(ey + er * 0.35)}" r="${f(er * 0.16)}" fill="#FFFFFF"/>`;
}

// Flaumränder als gemeinsame Formen (DEFS), damit die Bögen klein bleiben: je Stufe Rumpf und Kopf, außen (dunkel) und innen
const ringD = (cx, cy, rx, ry, n, r) => { let d = '';
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * (0.8 + 0.3 * Math.abs(Math.sin(i * 1.3))), x = cx + Math.cos(a) * rx * 0.97, y = cy + Math.sin(a) * ry * 0.97;
    d += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(2 * rr)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-2 * rr)} 0`; }
  return d; };
const DEFS = Object.values(STAGE).map((v) => {
  const k = v.key, r = v.headR;
  return `<path id="db${k}BO" d="${ringD(0, v.cy, v.rx, v.ry, 20, 2.6)}"/><path id="db${k}BI" d="${ringD(0, v.cy - 0.6, v.rx * 0.98, v.ry * 0.98, 20, 2.3)}"/>` +
    `<path id="db${k}HO" d="${ringD(0, 0, r, r, 16, 2.2)}"/><path id="db${k}HI" d="${ringD(0, -0.5, r * 0.98, r * 0.98, 16, 2)}"/>`;
}).join('');
const ring = (st, part, x, fill) => `<use href="#db${st.key}${part}" x="${x}" fill="${fill}"/>`;

const tuft = (r, c, t) => t === 1 ? `<path d="M-1 ${f(-r + 0.5)} q-1 -5 3 -6 q-2 3 0 6 Z" fill="${c.downL}"/>` : '';

// Rumpf (Flaumball); squash staucht um die Unterkante
function bodyG(st, c, o, inner) {
  const v = st, base = v.cy + v.ry, sq = o.squash || 1;
  return `<g transform="translate(0 ${f(o.bob + o.drop)}) rotate(${f(o.roll)} 0 -4) translate(0 ${f(base)}) scale(${f(1 / Math.sqrt(sq))} ${f(sq)}) translate(0 ${f(-base)})">${inner}</g>`;
}

const DEF = { bob: 0, drop: 0, roll: 0, squash: 1, near: STILL, far: STILL, head: [0, 0], headRot: 0, wing: 0, tail: 0, eye: 'open', beakOpen: 0 };

// o: bob, drop (hinsetzen), roll, squash, near/far, head [dx,dy], headRot, wing, tail, eye (open|blink|happy|sleep), beakOpen
function pose(st, o) {
  o = { ...DEF, ...o };
  const v = st, c = col(st);
  let s = `<ellipse cx="1" cy="0" rx="${f(v.rx + 3 + o.bob * 0.3)}" ry="4" fill="${C.ink}" opacity="0.18"/>`;
  s += legs(st, c, o, false);
  let b = '';
  b += `<g transform="rotate(${f(o.tail)} ${v.rx - 2} ${v.cy}) translate(${v.rx - 2} ${v.cy}) scale(${tailScale()}) translate(${2 - v.rx} ${-v.cy})">`;
  if (v.tail) b += `<path d="M${v.rx - 2} ${v.cy - 2} C${v.rx + 4} ${v.cy - 10} ${v.rx + 9} ${v.cy - 10} ${v.rx + 10} ${v.cy - 7} C${v.rx + 5} ${v.cy - 6} ${v.rx + 2} ${v.cy - 3} ${v.rx} ${v.cy + 2} Z" fill="${c.tail}"/>`;
  else b += `<path d="M${v.rx - 2} ${v.cy - 1} q6 -6 9 -4 q-4 1 -6 6 Z" fill="${c.tail}"/>`;
  b += '</g>';
  b += ring(v, 'BO', 1, c.downD) + ring(v, 'BI', 1, c.down);
  b += `<ellipse cx="1" cy="${v.cy}" rx="${v.rx}" ry="${v.ry}" fill="${c.down}"/>`;
  b += `<ellipse cx="${f(1 + v.rx * 0.25)}" cy="${f(v.cy + v.ry * 0.45)}" rx="${f(v.rx * 0.75)}" ry="${f(v.ry * 0.45)}" fill="${c.downD}" opacity="0.45"/>`;
  b += `<ellipse cx="${f(1 - v.rx * 0.35)}" cy="${f(v.cy - v.ry * 0.1)}" rx="${f(v.rx * 0.45)}" ry="${f(v.ry * 0.55)}" fill="${c.downL}" opacity="0.7"/>`;
  b += spots(v, c, 1);
  const wx = v.rx * 0.15, wy = v.cy - 4;
  b += `<g transform="rotate(${f(o.wing)} ${f(wx + 1)} ${f(wy + 1)})"><path d="M${f(wx)} ${f(wy)} C${f(wx + 7)} ${f(wy - 1)} ${f(wx + 10)} ${f(wy + 5)} ${f(wx + 8)} ${f(wy + 10)} L${f(wx + 5)} ${f(wy + 8)} L${f(wx + 3)} ${f(wy + 10)} C${f(wx)} ${f(wy + 6)} ${f(wx - 1)} ${f(wy + 3)} ${f(wx)} ${f(wy)} Z" fill="${c.wing}"/></g>`;
  // Kopf, dreht um den Hals
  const [hx, hy] = v.head, r = v.headR;
  b += `<g transform="translate(${f(hx + o.head[0])} ${f(hy + o.head[1])}) rotate(${f(o.headRot)} 3 ${f(r * 0.8)})">`;
  b += ring(v, 'HO', 0, c.downD) + ring(v, 'HI', 0, c.down);
  b += `<circle cx="0" cy="0" r="${r}" fill="${c.down}"/>`;
  b += `<path d="M${f(-r * 0.2)} ${f(r * 0.95)} C${f(r * 0.6)} ${f(r * 0.9)} ${f(r * 0.95)} ${f(r * 0.4)} ${f(r * 0.95)} ${f(-r * 0.1)} C${f(r * 0.7)} ${f(r * 0.5)} ${f(r * 0.2)} ${f(r * 0.7)} ${f(-r * 0.2)} ${f(r * 0.95)} Z" fill="${c.downD}" opacity="0.5"/>`;
  b += LOOK.crest ? crestOf(v, c, 1) : tuft(r, c, v.tuft);
  b += `<ellipse cx="${f(-r * 0.42)}" cy="${f(-r * 0.12)}" rx="${f(r * 0.52)}" ry="${f(r * 0.45)}" fill="${c.face}"/>`;
  b += beak(st, c, o.beakOpen);
  b += eye(st, o);
  if (v.blush) { const ex = -r * 0.32, ey = -r * 0.18; b += `<ellipse cx="${f(ex + v.eye * 0.6)}" cy="${f(ey + v.eye * 1.9)}" rx="2.4" ry="1.4" fill="${C.coral}" opacity="0.45"/>`; }
  b += '</g>';
  return s + bodyG(st, c, o, b);
}

// Rückansicht: Kopf nach oben rechts weggedreht (hinter dem Rumpf), Schnabelspitze schaut rechts heraus,
// Schwanzbüschel unten links zum Betrachter, Stummelflügel auf der nahen linken Seite
function poseBack(st, o) {
  o = { ...DEF, ...o };
  const v = st, c = col(st);
  let s = `<ellipse cx="0" cy="0" rx="${f(v.rx + 3 + o.bob * 0.3)}" ry="4" fill="${C.ink}" opacity="0.18"/>`;
  s += legs(st, c, o, true);
  let b = '';
  b += ring(v, 'BO', -1, c.downD) + ring(v, 'BI', -1, c.down);
  b += `<ellipse cx="-1" cy="${v.cy}" rx="${v.rx}" ry="${v.ry}" fill="${c.down}"/>`;
  b += `<ellipse cx="${f(-1 + v.rx * 0.2)}" cy="${f(v.cy + v.ry * 0.45)}" rx="${f(v.rx * 0.8)}" ry="${f(v.ry * 0.45)}" fill="${c.downD}" opacity="0.5"/>`;
  b += `<ellipse cx="${f(-1 - v.rx * 0.3)}" cy="${f(v.cy - v.ry * 0.35)}" rx="${f(v.rx * 0.45)}" ry="${f(v.ry * 0.4)}" fill="${c.downL}" opacity="0.6"/>`;
  b += spots(v, c, -1);
  const hx = -v.head[0] * 0.85, hy = v.head[1] - 1, r = v.headR, [bl, bh] = v.beak;
  b += `<g transform="translate(${f(hx + o.head[0])} ${f(hy + o.head[1])}) rotate(${f(o.headRot)} -3 ${f(r * 0.8)})">`;
  // Schnabel nach rechts oben (hinter dem Kopf)
  b += `<path d="M${f(r * 0.3)} ${f(-r * 0.35)} L${f(r * 0.6 + bl * 0.32)} ${f(-r * 0.45)} C${f(r * 0.6 + bl * 0.4)} ${f(-r * 0.4)} ${f(r * 0.6 + bl * 0.4)} ${f(-r * 0.4 + bh * 0.6)} ${f(r * 0.5 + bl * 0.32)} ${f(-r * 0.3 + bh * 0.5)} L${f(r * 0.4)} ${f(-r * 0.1 + bh * 0.3)} Z" fill="${c.beak}"/>`;
  b += `<path d="M${f(r * 0.62 + bl * 0.32)} ${f(-r * 0.45)} C${f(r * 0.6 + bl * 0.4)} ${f(-r * 0.4)} ${f(r * 0.6 + bl * 0.4)} ${f(-r * 0.4 + bh * 0.6)} ${f(r * 0.5 + bl * 0.32)} ${f(-r * 0.3 + bh * 0.5)} Z" fill="${c.hook}"/>`;
  b += ring(v, 'HO', 0, c.downD) + ring(v, 'HI', 0, c.down);
  b += `<circle cx="0" cy="0" r="${r}" fill="${c.down}"/>`;
  b += `<ellipse cx="${f(r * 0.72)}" cy="${f(-r * 0.2)}" rx="${f(r * 0.2)}" ry="${f(r * 0.32)}" fill="${c.face}"/>`;
  b += `<ellipse cx="${f(-r * 0.3)}" cy="${f(-r * 0.35)}" rx="${f(r * 0.4)}" ry="${f(r * 0.45)}" fill="${c.downL}" opacity="0.6"/>`;
  b += LOOK.crest ? crestOf(v, c, -1) : `<path d="M1 ${f(-r + 0.5)} q1 -5 -3 -6 q2 3 0 6 Z" fill="${c.downL}"/>`;
  b += '</g>';
  // Stummelflügel links
  const wx = -v.rx * 0.55, wy = v.cy - 4;
  b += `<g transform="rotate(${f(-o.wing)} ${f(wx)} ${f(wy + 1)})"><path d="M${f(wx)} ${f(wy)} C${f(wx - 6)} ${f(wy)} ${f(wx - 8)} ${f(wy + 5)} ${f(wx - 7)} ${f(wy + 10)} L${f(wx - 4)} ${f(wy + 8)} L${f(wx - 2)} ${f(wy + 10)} C${f(wx)} ${f(wy + 6)} ${f(wx + 1)} ${f(wy + 3)} ${f(wx)} ${f(wy)} Z" fill="${c.wing}"/></g>`;
  // Schwanzbüschel unten links zum Betrachter
  const tx = -v.rx * 0.35, ty = v.cy + v.ry * 0.55;
  b += `<g transform="rotate(${f(o.tail)} ${f(tx)} ${f(ty)}) translate(${f(tx)} ${f(ty)}) scale(${tailScale()}) translate(${f(-tx)} ${f(-ty)})">`;
  b += v.tail
    ? `<path d="M${f(tx + 3)} ${f(ty - 2)} C${f(tx - 3)} ${f(ty - 2)} ${f(tx - 9)} ${f(ty + 2)} ${f(tx - 10)} ${f(ty + 6)} C${f(tx - 5)} ${f(ty + 4)} ${f(tx - 1)} ${f(ty + 4)} ${f(tx + 3)} ${f(ty + 3)} Z" fill="${c.tail}"/><path d="M${f(tx + 2)} ${f(ty)} C${f(tx - 2)} ${f(ty + 2)} ${f(tx - 5)} ${f(ty + 6)} ${f(tx - 4)} ${f(ty + 9)} C${f(tx - 1)} ${f(ty + 6)} ${f(tx + 2)} ${f(ty + 4)} ${f(tx + 4)} ${f(ty + 3)} Z" fill="${c.tailD}"/>`
    : `<path d="M${f(tx + 2)} ${f(ty - 1)} q-6 1 -8 6 q4 -1 8 -2 Z" fill="${c.tail}"/>`;
  b += '</g>';
  return s + bodyG(st, c, o, b);
}

const B = STAGE.baby, T = STAGE.teen;
const cyc = { baby: footCycle(B.step), teen: footCycle(T.step), babyB: footCycle({ ...B.step, TILT: 18 }), teenB: footCycle({ ...T.step, TILT: 22 }) };
const breathe = (p, k = 1) => 0.5 + 0.5 * Math.sin(TAU * p * k);

// ---- Baby ----
// Stehen (48): atmet sichtbar, blinzelt zweimal, legt den Kopf schief, piepst kurz, wackelt am Ende kurz (Gleichgewicht)
function babyIdle(p) {
  const wob = bump(p, 0.78, 0.96);
  return pose(B, {
    squash: 1 - 0.03 * breathe(p, 2), roll: 6 * wob * Math.sin(TAU * 2 * (p - 0.78) / 0.18),
    head: [0, 0.6 * breathe(p, 2)], headRot: -12 * bump(p, 0.28, 0.52),
    eye: (p > 0.12 && p < 0.16) || (p > 0.6 && p < 0.63) ? 'blink' : 'open',
    beakOpen: 22 * bump(p, 0.52, 0.6), wing: -8 * bump(p, 0.52, 0.6), tail: 6 * wob,
  });
}
// Laufen (12): kurze schnelle Schritte, watschelt stark, Flügelstummel wippen
function babyWalk(p) {
  return pose(B, {
    bob: -1.3 * Math.abs(Math.sin(TAU * p)), roll: 7 * Math.sin(TAU * p),
    near: cyc.baby(p), far: cyc.baby(p + 0.5),
    head: [-0.8 * Math.cos(2 * TAU * p), 0], wing: -10 * Math.abs(Math.sin(TAU * p + 0.6)), tail: 10 * Math.sin(TAU * p + 1),
  });
}
// Freuen (24): zwei kleine Hüpfer, Stummel flattern, Augen zugekniffen, piepst
function babyJoy(p) {
  const h = p < 0.45 ? 6 * Math.sin(Math.PI * p / 0.45) : (p > 0.5 && p < 0.85 ? 4 * Math.sin(Math.PI * (p - 0.5) / 0.35) : 0);
  const land = Math.max(bump(p, 0.42, 0.52), bump(p, 0.83, 0.95));
  const air = { u: 0, lift: h * 0.4, tilt: -18 * h / 6 };
  return pose(B, {
    bob: -h, squash: 1 - 0.12 * land + 0.06 * (h / 6), near: air, far: air,
    headRot: 8 * Math.sin(Math.PI * p), wing: -30 * Math.abs(Math.sin(TAU * p * 4)), tail: 14 * Math.sin(TAU * p * 3),
    eye: p > 0.04 && p < 0.96 ? 'happy' : 'open', beakOpen: 26 * bump(p, 0.08, 0.5),
  });
}
// Schlafen (48): sitzt (Beine eingezogen), Kopf sinkt nach vorn, Augen zu, atmet langsam tief, nickt einmal leicht nach
function babySleep(p) {
  const nod = bump(p, 0.55, 0.8);
  return pose(B, {
    drop: 3.2, squash: 0.97 - 0.05 * breathe(p), roll: -2,
    head: [1.5, 3 + 0.8 * breathe(p) + 1.2 * nod], headRot: -10 - 6 * nod, eye: 'sleep', wing: 2, tail: -4,
  });
}
function babyIdleBack(p) {
  const wob = bump(p, 0.78, 0.96);
  return poseBack(B, {
    squash: 1 - 0.03 * breathe(p, 2), roll: -6 * wob * Math.sin(TAU * 2 * (p - 0.78) / 0.18),
    head: [0, 0.6 * breathe(p, 2)], headRot: 10 * bump(p, 0.28, 0.52), wing: -8 * bump(p, 0.52, 0.6), tail: 8 * wob,
  });
}
function babyWalkBack(p) {
  return poseBack(B, {
    bob: -1.3 * Math.abs(Math.sin(TAU * p)), roll: -7 * Math.sin(TAU * p),
    near: cyc.babyB(p), far: cyc.babyB(p + 0.5),
    head: [0.8 * Math.cos(2 * TAU * p), 0], wing: -10 * Math.abs(Math.sin(TAU * p + 0.6)), tail: 10 * Math.sin(TAU * p + 1),
  });
}

// ---- halbwüchsig ----
// Stehen (48): atmet, legt den Kopf schief, nickt zweimal zum Boden, blinzelt, schüttelt am Ende den Flaum
function teenIdle(p) {
  const shake = bump(p, 0.86, 1);
  return pose(T, {
    bob: -0.5 * breathe(p), roll: 3 * shake * Math.sin(TAU * 3 * (p - 0.86) / 0.14),
    head: [-0.5 * bump(p, 0.62, 0.84), 2.2 * (bump(p, 0.64, 0.73) + bump(p, 0.74, 0.83))], headRot: -10 * bump(p, 0.3, 0.56),
    eye: p > 0.15 && p < 0.19 ? 'blink' : 'open', wing: -1.5 * breathe(p) - 12 * shake, tail: 2 * breathe(p) + 14 * shake * Math.sin(TAU * 3 * (p - 0.86) / 0.14),
  });
}
function teenWalk(p) {
  return pose(T, {
    bob: -1.2 * Math.abs(Math.sin(TAU * p + 0.4)), roll: 4 * Math.sin(TAU * p),
    near: cyc.teen(p), far: cyc.teen(p + 0.5),
    head: [-1.2 * Math.cos(2 * TAU * p), 0], wing: -7 * Math.abs(Math.sin(TAU * p + 0.6)), tail: 8 * Math.sin(TAU * p + 1.2),
  });
}
// Freuen (24): ein großer, ein kleiner Hüpfer, flattert, ruft (Stimme bricht noch: Schnabel zittert)
function teenJoy(p) {
  const h = p < 0.5 ? 7 * Math.sin(Math.PI * p / 0.5) : (p > 0.55 && p < 0.9 ? 3.5 * Math.sin(Math.PI * (p - 0.55) / 0.35) : 0);
  const air = { u: 0, lift: h * 0.5, tilt: -22 * h / 7 };
  return pose(T, {
    bob: -h, near: air, far: air, headRot: 10 * Math.sin(Math.PI * p),
    beakOpen: 20 * bump(p, 0.1, 0.6) * (0.8 + 0.2 * Math.sin(TAU * p * 6)),
    wing: -28 * Math.abs(Math.sin(TAU * p * 3)), tail: 16 * Math.sin(TAU * p * 3), eye: p > 0.05 && p < 0.95 ? 'happy' : 'open',
  });
}
// Fressen (24): pickt zweimal nach dem Futter vor sich
function teenEat(p) {
  const pk = Math.max(bump(p, 0.05, 0.4), bump(p, 0.5, 0.85));
  return pose(T, {
    bob: 0.6 * pk, roll: 4 * pk, head: [-2 * pk, 9 * pk], headRot: -34 * pk,
    beakOpen: 14 * bump(p, 0.12, 0.3) + 14 * bump(p, 0.57, 0.75), tail: 5 * Math.sin(TAU * p * 2), wing: -2,
  });
}
function teenIdleBack(p) {
  const shake = bump(p, 0.86, 1);
  return poseBack(T, {
    bob: -0.5 * breathe(p), roll: -3 * shake * Math.sin(TAU * 3 * (p - 0.86) / 0.14),
    head: [1 * (bump(p, 0.64, 0.73) + bump(p, 0.74, 0.83)), 2 * (bump(p, 0.64, 0.73) + bump(p, 0.74, 0.83))], headRot: 8 * bump(p, 0.3, 0.56),
    wing: -1.5 * breathe(p) - 10 * shake, tail: 2 * breathe(p) + 12 * shake * Math.sin(TAU * 3 * (p - 0.86) / 0.14),
  });
}
function teenWalkBack(p) {
  return poseBack(T, {
    bob: -1.2 * Math.abs(Math.sin(TAU * p + 0.4)), roll: -4 * Math.sin(TAU * p),
    near: cyc.teenB(p), far: cyc.teenB(p + 0.5),
    head: [1.2 * Math.cos(2 * TAU * p), -0.5 * Math.cos(2 * TAU * p)], wing: -7 * Math.abs(Math.sin(TAU * p + 0.6)), tail: 8 * Math.sin(TAU * p + 1.2),
  });
}

// ---- Ei (im Brutkasten) ----
// Ei (24): liegt still, wackelt in der Mitte zweimal hin und her (Pflege: wärmen, wenden, horchen; vor dem Schlüpfen)
function egg(p) {
  const w = bump(p, 0.3, 0.75), a = 14 * w * Math.sin(TAU * 2 * (p - 0.3) / 0.45);
  return `<ellipse cx="0" cy="0" rx="12" ry="3.6" fill="${C.ink}" opacity="0.16"/><g transform="rotate(${f(a)} 0 0)"><ellipse cx="0" cy="-12" rx="9" ry="12" fill="#F2E8D2"/>` +
    `<path d="M-9 -11 C-9 2 9 2 9 -11 C6 -5 -6 -5 -9 -11 Z" fill="#D8CCB2" opacity="0.8"/><circle cx="-3" cy="-16" r="1.6" fill="#C9BC9C"/><circle cx="4" cy="-9" r="1.4" fill="#C9BC9C"/><circle cx="2" cy="-19" r="1.1" fill="#C9BC9C"/>` +
    `<ellipse cx="-3.5" cy="-19" rx="2.6" ry="1.5" fill="#FFFFFF" opacity="0.7"/></g>`;
}

// Bilder je Bewegung (12 je Sekunde wie im Spiel)
const FRAMES = { egg: 24, babyIdle: 48, babyWalk: 12, babyJoy: 24, babySleep: 48, babyIdleBack: 48, babyWalkBack: 12,
  teenIdle: 48, teenWalk: 12, teenJoy: 24, teenEat: 24, teenIdleBack: 48, teenWalkBack: 12 };

module.exports = { STAGE, LOOK, RARE, DEFS, egg, setLook, ANIMS: FRAMES, TRAVEL: (2 * T.step.A) / T.step.STANCE, TRAVEL_CALF: (2 * B.step.A) / B.step.STANCE,   // Schrittweite halbwüchsig, Baby (build-art übernimmt nur diese Namen)
   pose, poseBack, FRAMES,
  babyIdle, babyWalk, babyJoy, babySleep, babyIdleBack, babyWalkBack,
  teenIdle, teenWalk, teenJoy, teenEat, teenIdleBack, teenWalkBack,
  CELL: { CW: 80, CH: 76, FX: 42, FY: 68 } };
