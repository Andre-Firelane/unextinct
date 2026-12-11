// Riesenpfeifhase (Ochotona whartoni, Eiszeit: Steppe und Höhlenberg): rundlicher Pfeifhase ohne Schwanz, runde Ohren,
// kurze Beine. Wohnt im Geröll, trägt Heu in seinen Bau, pfeift als Warnruf (plan.md 6d, Fang „Heuhaufen“).
// Schräg von der Seite, Blick nach links wie Dodo, Alk und Ente. Fußpunkt (0,0). 4 Entwürfe (VARIANTS).
const f = (n) => (+n).toFixed(2);
const SIZE = 1.4;            // so groß wie ein Kaninchen: etwas größer als die Ente

const VARIANTS = {
  A: { label: 'Naturnah: graubraun, sandiger Bauch, kleine runde Ohren mit hellem Rand',
    body: '#8A7A66', bodyD: '#6E604F', bodyL: '#A08E77', belly: '#D2C2A2', head: '#8A7A66', cheek: null,
    ear: '#7A6B58', earIn: '#C9A78E', earRim: '#E6DCC6', nose: '#4A3A30', foot: '#C8B89A', eye: 1.3, sclera: false,
    w: 1, h: 1, head_: 1, ears: 1, n: 14 },
  B: { label: 'Freundlich: kugelrund, großer Kopf, große Augen und Ohren, warmes Sandbraun',
    body: '#B48A5C', bodyD: '#97714A', bodyL: '#C9A274', belly: '#F2E2C2', head: '#B48A5C', cheek: '#E8C9A0',
    ear: '#A07A50', earIn: '#E8A9A0', earRim: '#F6EAD2', nose: '#5A3A2E', foot: '#EAD6B2', eye: 2.1, sclera: true,
    w: 1.05, h: 1.12, head_: 1.3, ears: 1.3, n: 16 },
  C: { label: 'Winterfell: hellgrau-creme, dicker Pelz mit Wangenbüscheln, dunkle Ohrränder',
    body: '#C9C2B4', bodyD: '#ADA595', bodyL: '#DDD7CB', belly: '#F2EEE6', head: '#C9C2B4', cheek: '#ECE7DD',
    ear: '#B4AC9C', earIn: '#D8B8AA', earRim: '#5A524A', nose: '#4A4440', foot: '#E4DED2', eye: 1.7, sclera: true,
    w: 1.1, h: 1.08, head_: 1.12, ears: 1.05, n: 12, fluff: true },
  D: { label: 'Kantig: rostbraun, dunkler Rückenstreif, eckige Formen, große Ohren',
    body: '#A3643A', bodyD: '#7E4A2A', bodyL: '#BA7A4C', belly: '#E6C8A0', head: '#A3643A', cheek: '#D29A6A',
    ear: '#8C5432', earIn: '#E2A08A', earRim: '#4A2E1E', nose: '#3A2418', foot: '#D9B48A', eye: 1.7, sclera: true,
    w: 1.02, h: 1.05, head_: 1.15, ears: 1.25, n: 8, stripe: '#5E3A22' },
};
const VARIANT = { id: 'B' };                // gewählt am 11. Dezember 2026 (Andre)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

// eckiges Oval (n Ecken, leicht gedreht): der flache Stil
const blob = (cx, cy, rx, ry, n, rot = 0.3) => 'M' + Array.from({ length: n }, (_, i) => { const a = rot + i / n * Math.PI * 2; return `${f(cx + Math.cos(a) * rx)} ${f(cy + Math.sin(a) * ry)}`; }).join(' L') + ' Z';

// Kopf am Ursprung, Nase nach links. o.open (Pfiff), o.blink, o.happy, o.carry (Halme im Maul)
function head(v, o = {}) {
  const r = 7.2 * v.head_, e = 3.8 * v.ears;
  let s = '';
  // Ohren hinten oben, rund, mit Innenseite und Rand
  for (const [dx, dy, k, far] of [[r * 0.55, -r * 0.88, 1, true], [r * 0.12 + (o.ear || 0), -r * 0.98 + Math.abs(o.ear || 0) * 0.3, 1, false]]) {
    const cx = dx, cy = dy - e * 0.4;
    s += `<path d="${blob(cx, cy, e * k + 0.9, e * k * 1.05 + 0.9, v.n, 0.2)}" fill="${far ? v.bodyD : v.earRim}"/>`
      + `<path d="${blob(cx, cy, e * k, e * k * 1.05, v.n, 0.2)}" fill="${far ? v.bodyD : v.ear}"/>`
      + (far ? '' : `<path d="${blob(cx - 0.3, cy + 0.3, e * 0.58, e * 0.66, v.n, 0.2)}" fill="${v.earIn}"/>`);
  }
  s += `<path d="${blob(0, 0, r * 1.05, r * 0.92, v.n, 0.25)}" fill="${v.head}"/>`;
  if (v.cheek) s += `<path d="${blob(-r * 0.35, r * 0.38, r * 0.5, r * 0.36, v.n, 0.4)}" fill="${v.cheek}"/>`;
  // Wangenbüschel (Winterfell)
  if (v.fluff) s += `<path d="M${f(r * 0.1)} ${f(r * 0.55)} L${f(r * 0.5)} ${f(r * 1.05)} L${f(r * 0.6)} ${f(r * 0.6)} L${f(r * 0.95)} ${f(r * 0.85)} L${f(r * 0.85)} ${f(r * 0.35)} Z" fill="${v.cheek}"/>`;
  // Nase, Maul
  const nx = -r * 1.02, ny = r * 0.12;
  s += `<path d="M${f(nx - 0.6)} ${f(ny - 1.3)} L${f(nx + 1.8)} ${f(ny - 1.4)} L${f(nx + 0.6)} ${f(ny + 0.4)} Z" fill="${v.nose}"/>`;
  if (o.open) s += `<path d="${blob(nx + 1.6, ny + 2.4, 1.5 * o.open, 1.8 * o.open, 6, 0)}" fill="#5A2E2A"/>`;
  else s += `<path d="M${f(nx + 0.6)} ${f(ny + 0.4)} L${f(nx + 0.9)} ${f(ny + 2.2)} M${f(nx + 0.9)} ${f(ny + 2.2)} L${f(nx + 2.4)} ${f(ny + 2.6)}" stroke="${v.nose}" stroke-width="0.7" stroke-linecap="round" fill="none"/>`;
  // Schnurrhaare
  s += [[-1.2, -4], [0.4, -3.4], [1.8, -2.4]].map(([dy, ex]) => `<path d="M${f(nx + 1.8)} ${f(ny + 0.6)} L${f(nx + ex - 1.5)} ${f(ny + dy)}" stroke="#2C2420" stroke-width="0.4" opacity="0.55"/>`).join('');
  // Halme im Maul: hängen links und rechts herab
  const ck = o.carry === true ? 1 : o.carry || 0;
  if (ck > 0.05) s += [[-5, 7, '#9DB35A'], [-2, 9, '#C9C06A'], [2, 8, '#8AA04E'], [5, 6, '#B8B060']].map(([dx, dy, c]) => `<path d="M${f(nx + 1.4)} ${f(ny + 2)} L${f(nx + 1.4 + dx * ck)} ${f(ny + 2 + dy * ck)}" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`).join('');
  // Auge
  const ex = -r * 0.38, ey = -r * 0.18, er = v.eye;
  if (o.happy) s += `<path d="M${f(ex - er)} ${f(ey + 0.4)} Q${f(ex)} ${f(ey - er * 1.1)} ${f(ex + er)} ${f(ey + 0.4)}" stroke="#1A1D21" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  else if (o.blink) s += `<path d="M${f(ex - er)} ${f(ey)} l${f(er * 2)} 0" stroke="#1A1D21" stroke-width="1" stroke-linecap="round"/>`;
  else {
    if (v.sclera) s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 0.8)}" fill="#FFFFFF"/>`;
    s += `<circle cx="${f(ex - 0.3)}" cy="${f(ey)}" r="${f(er)}" fill="#1A1D21"/><circle cx="${f(ex - 0.8)}" cy="${f(ey - 0.6)}" r="${f(Math.max(0.45, er * 0.35))}" fill="#FFFFFF"/>`;
  }
  return s;
}

// o: up (aufgerichtet 0..1, Warnpfiff), hop (0..1), headRot, headDy, open, blink, happy, carry, noShadow, headOnly, lift
function pose(o = {}) {
  const v = V(), L = 15 * v.w, H = 10.5 * v.h, r = 7.2 * v.head_;
  if (o.headOnly) return `<g transform="scale(${SIZE})">${head(v, o)}</g>`;
  const up = o.up || 0, hop = o.hop !== undefined ? Math.sin(o.hop * Math.PI * 2) : 0;
  const cy = -H * 0.95;
  let s = '';
  if (!o.noShadow) s += `<ellipse cx="1" cy="0" rx="${f(L * 1.0 - up * 4)}" ry="2.6" fill="#2C3A44" opacity="0.16"/>`;
  // Körper (dreht sich beim Aufrichten um den Hinterfuß); ferne Pfote zuerst
  let b = `<path d="${blob(-L * 0.5 + 1.5, -1.3, 2.4, 1.4, 6)}" fill="${v.bodyD}"/>`;
  b += `<path d="${blob(0, cy, L, H, v.n + 2, 0.15)}" fill="${v.body}"/>`;
  // Rücken etwas heller oben, Rückenstreif
  b += `<path d="${blob(L * 0.05, cy - H * 0.45, L * 0.75, H * 0.42, v.n, 0.2)}" fill="${v.bodyL}" opacity="0.7"/>`;
  if (v.stripe) b += `<path d="M${f(-L * 0.55)} ${f(cy - H * 0.85)} L${f(L * 0.2)} ${f(cy - H * 1.02)} L${f(L * 0.85)} ${f(cy - H * 0.55)} L${f(L * 0.75)} ${f(cy - H * 0.4)} L${f(L * 0.15)} ${f(cy - H * 0.8)} L${f(-L * 0.5)} ${f(cy - H * 0.68)} Z" fill="${v.stripe}"/>`;
  // Flecken (seltene Varianten): eckige Tupfen auf Rücken und Flanke
  if (v.spots) b += [[-0.15, -0.55, 0.22], [0.35, -0.35, 0.26], [0.1, 0.05, 0.18], [0.6, 0.15, 0.16], [-0.35, -0.15, 0.14]].map(([x, y, k]) => `<path d="${blob(L * x, cy + H * y, L * k, H * k * 1.1, 6, x * 3)}" fill="${v.spots}"/>`).join('');
  // Bauch vorn unten
  b += `<path d="${blob(-L * 0.4, cy + H * 0.42, L * 0.52, H * 0.48, v.n, 0.1)}" fill="${v.belly}"/>`;
  // dicker Pelz: Zacken am Rücken
  if (v.fluff) b += `<path d="M${f(-L * 0.3)} ${f(cy - H * 0.95)} l2 -2.2 l1.6 2 l2 -2.4 l1.6 2.2 l2 -2.2 l1.4 2.2 l2 -1.8 l1.2 2.4 Z" fill="${v.body}"/>`;
  // Hinterbein (Keule) und Fuß
  b += `<path d="${blob(L * 0.45, -H * 0.55, L * 0.42, H * 0.55, v.n, 0.5)}" fill="${v.bodyD}" opacity="0.55"/>`;
  const fl = Math.max(0, hop) * 2.5;
  // Hinterfuß bleibt beim Aufrichten flach am Boden (nicht mitdrehen)
  const foot = `<path d="M${f(L * 0.62)} ${f(-1.8 - fl)} L${f(-L * 0.02 + up * L * 0.25)} ${f(-1.6 - fl)} L${f(-L * 0.08 + up * L * 0.25)} ${f(0.2 - fl)} L${f(L * 0.66)} ${f(0.2 - fl)} Z" fill="${v.foot}"/>`;
  if (!up) b += foot;
  // Vorderpfote
  const pl = Math.max(0, -hop) * 2.5;
  b += `<path d="M${f(-L * 0.62)} ${f(cy + H * 0.6)} L${f(-L * 0.5)} ${f(-0.2 - pl)} L${f(-L * 0.78)} ${f(-0.2 - pl)} L${f(-L * 0.78)} ${f(-1.6 - pl)} L${f(-L * 0.72)} ${f(cy + H * 0.6)} Z" fill="${v.foot}"/>`;
  // Kopf vorn oben, leicht ins Fell gedrückt (kein Hals)
  const hx = -L * 0.78, hy = cy - H * 0.55 + (o.headDy || 0);
  b += `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.headRot || 0)})">${head(v, o)}</g>`;
  if (o.tilt) b = `<g transform="rotate(${f(o.tilt)} 0 ${f(-H * 0.5)})">${b}</g>`;
  if (o.squash) b = `<g transform="scale(${f(1 + o.squash * 0.45)} ${f(1 - o.squash)})">${b}</g>`;
  s += up ? `<g transform="rotate(${f(up * 38)} ${f(L * 0.55)} -1)">${b}</g>${foot}` : b;
  if (o.lift || o.dx) s = `<g transform="translate(${f(o.dx || 0)} ${f(-(o.lift || 0))})">${s}</g>`;
  return `<g transform="scale(${SIZE})">${s}</g>`;
}

// Varianten im Spiel (plan.md 5.9, gewählt 11. Dezember 2026, Entwürfe in hase-varianten-selten.cjs)
const RARE = {
  S3: { tier: 'rare', name: { en: 'piebald pika', de: 'Scheckhase' }, say: { en: 'a piebald pika', de: 'einen Scheckhasen' },
    look: { spots: '#F6EAD2' } },
  S5: { tier: 'rare', name: { en: 'steppe pika', de: 'Steppenhase' }, say: { en: 'a steppe pika', de: 'einen Steppenhasen' },
    look: { body: '#D8C49A', bodyD: '#BCA67C', bodyL: '#E6D6B2', head: '#D8C49A', ear: '#C8B288', earRim: '#4A3E30', cheek: '#EEE2C8', belly: '#FAF4E6' } },
  E4: { tier: 'epic', name: { en: 'aurora pika', de: 'Polarlicht-Hase' }, say: { en: 'an aurora pika', de: 'einen Polarlicht-Hasen' },
    look: { body: '#2E6A70', bodyD: '#22545A', bodyL: '#3E8088', head: '#2E6A70', ear: '#6A4FA0', earIn: '#B8A0E8', earRim: '#9A7FD8', cheek: '#4E9098', belly: '#BFE6E4', foot: '#BFE6E4' } },
  E5: { tier: 'epic', name: { en: 'snowflake pika', de: 'Schneeflocke' }, say: { en: 'a snowflake pika', de: 'eine Schneeflocke' },
    look: { body: '#F2F0EC', bodyD: '#DAD6CE', bodyL: '#FFFFFF', head: '#F2F0EC', ear: '#E6E2DA', earRim: '#6A6660', cheek: '#FFFFFF', belly: '#FFFFFF', foot: '#FFFFFF', spots: '#8E8A84' } },
};

// alles unter dem Boden (y > 0) abschneiden: im Bau verschwinden, herausschauen
let clipN = 0;
const inGround = (svg) => { const id = `pikag${clipN++}`; return `<clipPath id="${id}"><rect x="-120" y="-160" width="240" height="160.5"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };

// ---------- Bewegungen (p 0..1, Schleife) ----------
// Nur von vorn wie Alk und Ente (kleine Tiere werden im Spiel nicht von hinten gezeichnet)
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const twitch = (p, at) => (Math.abs(p - at) < 0.03 ? 1.2 : 0);

// sitzen: atmen, Nase zuckt, Ohr zuckt, blinzeln
const idle = (p = 0) => pose({ squash: Math.sin(p * TAU * 2) * 0.015, headDy: Math.sin(p * TAU) * 0.4, ear: twitch(p, 0.3) - twitch(p, 0.33),
  headRot: twitch(p, 0.8) * 2, blink: p > 0.62 && p < 0.69 });
// hoppeln: ducken, Sprung nach vorn, landen
const hopPose = (p, o = {}) => { const air = bump(p, 0.12, 0.72), crouch = bump(p, 0, 0.16) + bump(p, 0.72, 1);
  return pose({ ...o, hop: p, lift: air * 6, tilt: -9 * air + 4 * bump(p, 0.5, 0.8), squash: crouch * 0.08 - air * 0.05, headDy: crouch * 0.8 }); };
const walk = (p) => hopPose(p);
// mit Heu im Maul hoppeln
const carry = (p) => hopPose(p, { carry: true });
// knabbern: Kopf runter, Halme werden kürzer
const eat = (p) => pose({ carry: 1 - (p * 3 % 1), headDy: 2 + Math.abs(Math.sin(p * TAU * 6)) * 0.8, headRot: -12, blink: p > 0.5 && p < 0.56 });
// in den Bau: Nase voran nach vorn unten, verschwindet im Boden
const enter = (p) => { const k = ramp(p, 0.1, 0.85);
  return inGround(pose({ noShadow: k > 0.2, dx: -14 * k, lift: -30 * k + bump(p, 0, 0.35) * 3, tilt: -38 * ramp(p, 0, 0.4), carry: false })); };
// aus dem Bau: Kopf zuerst, schaut sich um, klettert heraus
const emerge = (p) => { const up = ramp(p, 0, 0.3), out = ramp(p, 0.6, 0.95);
  return inGround(pose({ noShadow: out < 0.5, lift: -22 * (1 - up) - 10 * (1 - out) + 10 * (1 - up) * 0, dx: 8 * (1 - out), headRot: Math.sin(p * TAU * 2) * 14 * bump(p, 0.3, 0.65), up: 0.3 * (1 - out) })); };
// Warnpfiff: richtet sich auf, pfeift zweimal (Maul auf), bleibt kurz oben
const whistle = (p) => { const up = ramp(p, 0, 0.2) * (1 - ramp(p, 0.85, 1));
  const o = 1.3 * (bump(p, 0.25, 0.45) + bump(p, 0.55, 0.75));
  return pose({ up, open: o, headRot: -10 * up - 5 * o, ear: -o * 0.8, squash: -0.04 * o }); };
// wachsam: aufgerichtet, dreht den Kopf, Ohren hin und her
const alert = (p) => pose({ up: 0.85, headRot: Math.sin(p * TAU) * 10 - 4, ear: Math.sin(p * TAU * 2) * 0.8, blink: p > 0.48 && p < 0.52 });
// freuen (auf dem vollen Heuhaufen, beim Spielen): kleine Hüpfer, Augen zu
const joy = (p) => { const h = Math.abs(Math.sin(p * TAU * 2));
  return pose({ lift: h * 5, happy: true, squash: (1 - h) * 0.06, headRot: Math.sin(p * TAU * 2) * 6, ear: Math.sin(p * TAU * 2) }); };
// Ruf beim Aufnehmen: ein heller Pfiff, halb aufgerichtet
const call = (p) => { const o = 1.2 * bump(p, 0.2, 0.6); return pose({ up: 0.4 * bump(p, 0.05, 0.9), open: o, headRot: -8 * o, ear: -o * 0.6 }); };
// schlafen: rund zusammengerollt, Augen zu, atmet
const sleep = (p) => pose({ squash: 0.22 + Math.sin(p * TAU) * 0.025, blink: true, headDy: 4.5, headRot: -14, ear: 1.2 });

const CELL = { CW: 80, CH: 66, FX: 44, FY: 56 };
const CELLS = { whistle: { CW: 80, CH: 80, FX: 44, FY: 70 }, alert: { CW: 80, CH: 80, FX: 44, FY: 70 }, call: { CW: 80, CH: 80, FX: 44, FY: 70 },
  walk: { CW: 80, CH: 76, FX: 44, FY: 66 }, carry: { CW: 80, CH: 76, FX: 44, FY: 66 }, joy: { CW: 80, CH: 76, FX: 44, FY: 66 } };
const TRAVEL = 16;           // so weit kommt er mit einem Hoppel-Zyklus (12 Bilder)
const ANIMS = { idle, walk, carry, eat, enter, emerge, whistle, alert, joy, call, sleep };

module.exports = { VARIANTS, VARIANT, RARE, LOOK, setLook, pose, head, inGround, ...ANIMS, ANIMS, CELL, CELLS, TRAVEL };
