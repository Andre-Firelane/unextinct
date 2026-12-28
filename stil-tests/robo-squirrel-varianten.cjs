// Hover-Hörnchen (Robo-Gleithörnchen, Begleiter Tempo, plan.md 4.9): 4 Entwürfe als Standbilder: auf Ivys Schulter, sitzt,
// gleitet, klappt um, Hoverboard mit Ivy und dem kleinsten Tier der Schlange; dazu in Spielgröße. Blick nach rechts.
// node robo-squirrel-varianten.cjs → robo-squirrel-varianten.svg (PNG mit Chrome, siehe robo-parrot-anim.sh)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const pika = require('./pika.cjs');
const { K } = require('./robo-parrot.cjs');
const { f } = require('./rig.cjs');

const RED = '#C4643C', REDD = '#9C4A2A', REDL = '#DB8357';
const poly = (pts, c, x = '') => `<path d="M${pts.map((p) => p.map(f).join(' ')).join(' L')} Z" fill="${c}" stroke="${c}" stroke-width="0.8" stroke-linejoin="round" ${x}/>`;
const line = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const at = (x, y, r, s, sc = '') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) ${sc}">${s}</g>`;
// Grundriss → Spiel-Schräge: x = vorn (rechts unten), y = quer
const iso = (s) => `<g transform="matrix(0.89 0.445 -0.89 0.445 0 0)">${s}</g>`;
const P = (x, y) => [0.89 * (x - y), 0.445 * (x + y)];

const dial = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K.cream}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.74)}" fill="${K.ink}"/>${line(`M${x} ${y} L${f(x + r * 0.5)} ${f(y - r * 0.3)}`, K.lens, 0.8)}<circle cx="${f(x - r * 0.2)}" cy="${f(y - r * 0.35)}" r="0.6" fill="#fff"/>`;
const round = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K.ink}"/><circle cx="${f(x + 0.8)}" cy="${f(y - 0.9)}" r="0.9" fill="#fff"/><circle cx="${f(x - 0.6)}" cy="${f(y + 0.9)}" r="0.45" fill="${K.lens}"/>`;
// Kopf, Blick nach rechts: Ohr, Schnauze, Backe, Nase, Nagezähne
const head = (v) => `${at(-3.2, -5.4, -14, v.ear)}${at(1.6, -6, 10, v.ear)}<ellipse rx="7" ry="6.4" fill="${v.fur}"/><ellipse cx="4.6" cy="2.4" rx="4" ry="3" fill="${v.pale}"/>
  <rect x="5.4" y="4.6" width="2.2" height="2.2" rx="0.4" fill="#fff"/><circle cx="8.3" cy="1" r="1.1" fill="${v.nose}"/><circle cx="0.4" cy="3" r="1.5" fill="${K.coral}" opacity="0.6"/>${v.eye}${v.hat || ''}`;
// buschiger Schwanz, Ansatz (0,0), steigt nach oben und rollt sich nach hinten
const plume = (c, d, tip) => `<path d="M0 0 C-12 2 -17 -8 -13 -18 C-11 -24 -13 -28 -18 -29 C-10 -34 -1 -29 -1 -20 C-1 -13 -5 -9 1 -5 Z" fill="${c}"/><path d="M0 0 C-12 2 -17 -8 -13 -18 C-12 -9 -8 -4 1 -5 Z" fill="${d}"/><path d="M-18 -29 C-10 -34 -1 -29 -1 -20 C-5 -25 -10 -26 -13.6 -24.4 C-13.6 -27 -15 -28.6 -18 -29 Z" fill="${tip}"/>`;

const VARIANTS = {
  A: {
    label: 'Geschwister der anderen: türkiser Kopf, Creme, Koralle-Gürtel, Ringelschwanz. Brett: rundes Skateboard, Schwanz als Heckflosse',
    fur: K.teal, pale: K.cream, nose: K.coral, body: K.cream, bodyD: K.creamD, limb: K.metal, skin: K.coral, glow: K.lens,
    ear: `<path d="M-2.6 1 Q-2.6 -5 0 -5.6 Q2.6 -5 2.6 1 Z" fill="${K.tealD}"/><path d="M-1.2 1 Q-1.2 -3 0 -3.6 Q1.2 -3 1.2 1 Z" fill="${K.coral}"/>`, eye: dial(1.6, -1.2, 2.9),
    belt: `<path d="M-8 -11.4 L5.8 -9.6 L5.8 -6.6 L-8 -8.4 Z" fill="${K.coral}"/>`,
    tail: `${plume(K.teal, K.tealD, K.cream)}${line('M-13.4 -9 Q-8 -8 -5 -11 M-12.8 -16 Q-7 -15 -2 -17', K.cream, 2.4)}`,
    deck: 'M-30 -9 Q-34 0 -30 9 Q-28 12 -22 12 L22 12 Q34 11 34 0 Q34 -11 22 -12 L-22 -12 Q-28 -12 -30 -9 Z', top: K.cream, side: K.tealD,
    art: `<path d="M-32 -4 L32 -4 L34 0 L32 4 L-32 4 Z" fill="${K.coral}"/><rect x="-18" y="-11" width="4" height="22" fill="${K.teal}"/><rect x="16" y="-11" width="4" height="22" fill="${K.teal}"/>`,
    pods: [[-19, 0], [19, 0]], fin: 0.8,
  },
  B: {
    label: 'Echtes rotes Eichhörnchen: Pinselohren, heller Bauch, riesiger Schwanz. Brett: spitzes Surfbrett, Schwanz weht wie eine Flamme',
    fur: RED, pale: K.cream, nose: K.ink, body: RED, bodyD: REDD, limb: REDD, skin: REDL, glow: K.ochre, belly: K.cream,
    ear: `<path d="M-2.6 1 L-1 -5 L-1.6 -9 L0.4 -6.4 L1.6 -9.4 L1.6 -4.6 L2.6 1 Z" fill="${REDD}"/>`, eye: round(1.8, -1.2, 2.5),
    belt: `<circle cx="0.6" cy="-12.4" r="1.7" fill="${K.metal}"/><circle cx="0.6" cy="-12.4" r="0.9" fill="${K.lens}"/>`,
    tail: at(0, 0, 0, plume(RED, REDD, REDL), 'scale(1.18)'),
    deck: 'M-32 -5 Q-34 0 -32 5 Q-12 14 10 12 Q28 9 38 0 Q28 -9 10 -12 Q-12 -14 -32 -5 Z', top: RED, side: REDD,
    art: `<path d="M-28 -2 Q-4 -8 30 0 Q-4 8 -28 2 Z" fill="${K.cream}"/><path d="M-24 0 L24 0" stroke="${K.ochre}" stroke-width="1.6"/>`,
    pods: [[-17, 0], [16, 0]], fin: 0.95,
  },
  C: {
    label: 'Düsenflieger: Fliegerbrille, Turbinen an den Hüften. Brett: kantig wie ein Gleiter, zwei Düsen hinten mit Leuchtstrahl',
    fur: K.metal, pale: K.cream, nose: K.ink, body: K.panel, bodyD: '#2B3B4C', limb: K.metalD, skin: K.ochre, glow: '#6FD3F2', jets: true,
    ear: `<path d="M-2.4 1 L-1.6 -5.6 L2.4 -3.4 L2.6 1 Z" fill="${K.metalD}"/>`, eye: '',
    hat: `${line('M-6.6 -2.6 L6 -3', K.ink, 1.8)}<circle cx="2" cy="-1.8" r="3.7" fill="${K.ochreD}"/><circle cx="2" cy="-1.8" r="2.7" fill="${K.lens}"/><circle cx="2.4" cy="-1.6" r="1.5" fill="${K.ink}"/><circle cx="1.2" cy="-2.8" r="0.7" fill="#fff"/>`,
    belt: `<circle cx="-4.6" cy="-6" r="4.4" fill="${K.metal}"/><circle cx="-4.6" cy="-6" r="3" fill="${K.ink}"/><circle cx="-4.6" cy="-6" r="1.5" fill="#6FD3F2"/>`,
    tail: `${plume(K.panel, '#2B3B4C', K.ochre)}${line('M-12 -10 L-6 -9 M-12 -16 L-3 -16', K.metal, 1.4)}`,
    deck: 'M-30 -13 L-24 -7 L-24 7 L-30 13 L8 13 L36 4 L36 -4 L8 -13 Z', top: K.panel, side: '#22303E',
    art: `<path d="M-18 -9 L8 -9 L30 -2 L30 2 L8 9 L-18 9 L-12 0 Z" fill="${K.ochre}"/><path d="M-11 -5 L7 -5 L22 0 L7 5 L-11 5 L-7 0 Z" fill="${K.panel}"/>`,
    pods: [[8, 0]], fin: 0.75,
  },
  D: {
    label: 'Sonnensegler: Flughaut aus Solarzellen, Fächerschwanz. Brett: breit wie ein Rochen, die Zellen leuchten beim Fahren',
    fur: K.ochre, pale: K.cream, nose: K.coral, body: K.ochre, bodyD: K.ochreD, limb: K.ochreD, skin: K.panel, glow: K.lens, cells: true, belly: K.cream,
    ear: `<circle cx="0" cy="-2.4" r="3.4" fill="${K.ochreD}"/><circle cx="0.2" cy="-2.2" r="1.9" fill="${K.coral}"/>`, eye: round(1.8, -1.2, 2.7),
    belt: `<path d="M-9.4 -15 Q-3 -9 -6 -1.6 L-10 -3 Q-12 -9 -9.4 -15 Z" fill="${K.panel}"/>${line('M-10 -11.4 L-6.6 -10.6 M-10.6 -7.4 L-5.8 -7', K.lens, 1)}`,
    tail: [-62, -40, -18, 4].map((a, i) => at(-1, -1, a, `<path d="M-2 0 L-4.4 -23 Q0 -30 4.4 -23 L2 0 Z" fill="${i % 2 ? K.ochre : K.ochreD}"/><path d="M-2.6 -20 L-3.2 -24 Q0 -28 3.2 -24 L2.6 -20 Z" fill="${K.lens}"/>`)).join(''),
    deck: 'M-26 -8 Q-28 0 -26 8 Q-20 20 0 19 Q20 15 36 0 Q20 -15 0 -19 Q-20 -20 -26 -8 Z', top: K.panel, side: K.ochreD,
    art: `${[-18, -7, 4, 15].map((x, i) => [-12, -3.6, 4.8].map((y) => (i === 3 && y !== -3.6 ? '' : `<rect x="${x}" y="${y}" width="9.4" height="7" rx="1" fill="${K.lens}"/>`)).join('')).join('')}`,
    pods: [[-10, 0], [13, 0]], fin: 0.8,
  },
};

// sitzt, Füße bei (0,0)
const sit = (v) => `${at(-7, -3, 0, v.tail)}<path d="M-9 -1 C-12 -10 -6 -18 1 -18 C7 -17 8 -8 5 -1 Z" fill="${v.body}"/><path d="M-9 -1 C-12 -10 -8 -15 -5 -16.6 C-8 -9 -6 -4 -1 -1 Z" fill="${v.bodyD}"/>
  ${v.belly ? `<path d="M2 -16 C7 -15 7.4 -7 5 -1.4 L1 -1.4 C4 -7 4 -12 2 -16 Z" fill="${v.belly}"/>` : ''}${v.belt}<ellipse cx="-1.6" cy="-4" rx="4.6" ry="3.8" fill="${v.jets ? 'none' : v.bodyD}"/>
  ${line('M-3 -0.8 L5 -0.8', v.limb, 2.2)}${line('M1.6 -12 L6.4 -9.4 L8.8 -11.4', v.limb, 2.2)}${at(3.4, -22, 0, head(v))}`;

// gleitet: Flughaut zwischen den vier Pfoten
const skin = 'M17 -18 Q2 -11 -15 -17 L-17 0 L-15 17 Q2 11 17 18 L20 0 Z';
const cells = (c) => [-11, -2, 7].map((x) => [-13.5, 8].map((y) => `<rect x="${x}" y="${y}" width="7" height="4.6" fill="${c}"/>`).join('')).join('');
const flatTail = (v, s) => { const [x, y] = P(-20, 0); return at(x, y, -36, v.tail, `scale(${s})`); };
const glide = (v) => `${flatTail(v, 0.9)}${iso(`<path d="${skin}" fill="${v.skin}" stroke="${v.limb}" stroke-width="1"/>${v.cells ? cells(K.lens) : ''}${line('M10 -5 L18 -18 M10 5 L18 18 M-11 -5 L-16 -17 M-11 5 L-16 17', v.limb, 3)}<ellipse rx="19" ry="7.6" fill="${v.body}"/><path d="M-19 0 A19 7.6 0 0 0 19 0 Q0 4 -19 0 Z" fill="${v.bodyD}"/>`)}
  ${at(...P(21, 0).map((q, i) => q - i * 4), 8, head(v))}`;
// Brett: k = 0…1 Dicke und Leuchten; Kopf vorn als Bug (guckt über die Kante)
const pod = (v, [x, y]) => { const [a, b] = P(x, y); return `<ellipse cx="${f(a)}" cy="${f(b + 20)}" rx="19" ry="7.5" fill="${v.glow}" opacity="0.35"/><ellipse cx="${f(a)}" cy="${f(b + 15)}" rx="12" ry="5" fill="${v.glow}" opacity="0.9"/><ellipse cx="${f(a)}" cy="${f(b + 9)}" rx="10" ry="5" fill="${K.metalD}"/>`; };
const deck = (v) => `${iso(`<path d="${v.deck}" fill="${v.side}" transform="translate(5 5)"/>`)}${iso(`<path d="${v.deck}" fill="${v.side}" transform="translate(2.5 2.5)"/>`)}${iso(`<path d="${v.deck}" fill="${v.top}"/>${v.art}`)}`;
const jets = (v) => [-8, 8].map((y) => { const [x, z] = P(-30, y), [x2, z2] = P(-50, y); return `${line(`M${f(x)} ${f(z + 3)} L${f(x2)} ${f(z2 + 3)}`, v.glow, 5, 'opacity="0.45"')}${line(`M${f(x)} ${f(z + 3)} L${f((x + x2) / 2)} ${f((z + z2) / 2 + 3)}`, '#EAFBFF', 2.6)}<circle cx="${f(x)}" cy="${f(z + 3)}" r="4.6" fill="${K.metal}"/><circle cx="${f(x)}" cy="${f(z + 3)}" r="3" fill="${K.ink}"/>`; }).join('');
const nose = (v) => { const [x, y] = P(v.pods.length > 1 ? 33 : 34, 0); return at(x + 1, y - 1, 6, head(v), 'scale(0.86)'); };
const finOf = (v) => { const [x, y] = P(-29, 0); return at(x, y + 1, -34, v.tail, `scale(${v.fin})`); };
const board = (v) => `${v.pods.map((p) => pod(v, p)).join('')}${v.jets ? jets(v) : ''}${deck(v)}${finOf(v)}${nose(v)}`;
// halb umgeklappt: Flughaut wird zur Platte, Teile rasten ein
const flip = (v) => `${[[-34, -16], [-30, 14], [30, -20], [38, 2], [4, -30]].map(([x, y]) => line(`M${x} ${y} l${f(x * 0.16)} ${f(y * 0.16)}`, v.glow, 2.2)).join('')}
  ${flatTail(v, 0.75)}<g opacity="0.95">${iso(`<path d="${v.deck}" fill="${v.side}" transform="translate(3 3) scale(0.8 0.95)"/><path d="${v.deck}" fill="${v.skin}" transform="scale(0.8 0.95)"/>`)}</g>
  ${iso(`<g transform="translate(0 -9) scale(0.8 0.45)"><path d="${v.deck}" fill="${v.top}"/></g><g transform="translate(0 9) scale(0.8 0.45)"><path d="${v.deck}" fill="${v.top}"/></g><ellipse rx="16" ry="5" fill="${v.body}"/>${line('M-14 0 L14 0', v.glow, 2.4)}`)}${at(...P(23, 0).map((q, i) => q - i * 3), 4, head(v), 'scale(0.94)')}`;

const onIvy = (v) => `${girl.idle(0)}<g transform="translate(-14 -63) scale(0.8)">${sit(v)}</g>`;
const surfer = () => girl.pose({ bob: 5, roll: 7, near: { u: -9, lift: 0, tilt: 0 }, far: { u: 9, lift: 0, tilt: 0 }, grip: { near: [-29, -53], far: [28, -58], bendN: 1, bendF: -1 }, handFree: true, tail: 34, ant: -16, headRot: -5, look: 0.8, blink: false, glow: 1 });
const wind = (v) => [[-66, -58, 20], [-72, -36, 14], [-58, -78, 14]].map(([x, y, l]) => line(`M${x} ${y} l${l} ${l / 2}`, '#fff', 1.8, 'opacity="0.75"')).join('');
const ride = (v, w = true) => `<ellipse cx="2" cy="5" rx="38" ry="13" fill="${K.ink}" opacity="0.15"/>${w ? wind(v) : ''}<g transform="translate(0 -22)">${v.pods.map((p) => pod(v, p)).join('')}${v.jets ? jets(v) : ''}${deck(v)}${finOf(v)}
  <g transform="translate(-11 -3) scale(-0.5 0.5)">${pika.idle(0)}</g><g transform="translate(9 5)">${surfer()}</g>${nose(v)}</g>`;

// ---------- Bogen ----------
const PW = 1060, PH = 390, G = 315, font = 'font-family="Trebuchet MS, Arial"';
let body = '';
Object.entries(VARIANTS).forEach(([id, v], i) => {
  const cap = (x, t) => `<text x="${x}" y="${G + 48}" ${font} font-size="13" fill="#2C3A44" text-anchor="middle">${t}</text>`;
  body += `<g transform="translate(${(i % 2) * PW} ${Math.floor(i / 2) * PH})"><rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${G - 14}" width="${PW}" height="${PH - G + 14}" fill="#7DB37E"/>
    <text x="18" y="36" ${font} font-size="26" font-weight="bold" fill="#2C3A44">${id}</text><text x="50" y="34" ${font} font-size="14" fill="#2C3A44">${v.label}</text>
    <g transform="translate(100 ${G}) scale(2.3)">${onIvy(v)}</g>${cap(100, 'auf Ivys Schulter')}
    <g transform="translate(262 ${G}) scale(3.6)">${sit(v)}</g>${cap(262, 'sitzt')}
    <g transform="translate(425 ${G - 165}) scale(2.1)">${glide(v)}</g>${cap(425, '1. springt ab, gleitet')}
    <g transform="translate(602 ${G - 62}) scale(2.1)">${flip(v)}</g>${cap(600, '2. klappt um')}
    <g transform="translate(815 ${G}) scale(2.3)">${ride(v)}</g>${cap(815, '3. Hoverboard, kleinstes Tier fährt mit')}
    <g transform="translate(990 ${G})">${ride(v, false)}</g>${cap(990, 'Spielgröße')}
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
});
const W = 2 * PW, H = 2 * PH;
fs.writeFileSync(path.join(__dirname, 'robo-squirrel-varianten.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log('robo-squirrel-varianten', W, H);
