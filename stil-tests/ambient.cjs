// Leben auf der Karte, im selben flachen Stil: Blumen (nicht fangbar, nur Deko), Schmetterlinge, Seevögel.
const { C } = require('./chars.cjs');
const { TAU, f } = require('./rig.cjs');

// ---- Blumen: kleiner Busch mit Blüten. v 0 = Trochetia (rote Glockenblüten, Nationalblume von Mauritius),
// 1 = weiß, 2 = gelb. Ursprung = Bodenpunkt.
const LEAF = '#4E9A7E', LEAF_D = '#2E7C74';
const PETALS = [['#D9573F', '#E9876D'], ['#F7EEDC', '#FFFFFF'], ['#E8B84E', '#F4D77E']];
function flowers(p, v) {
  const [col, colL] = PETALS[v];
  const leaves = [[-9, -4, -30], [8, -3, 25], [-2, -8, -5], [12, -7, 40], [-13, -9, -50]].map(([x, y, r]) =>
    `<path d="M0 0 C3 -3 3 -8 0 -11 C-3 -8 -3 -3 0 0 Z" transform="translate(${x} ${y}) rotate(${r})" fill="${r > 0 ? LEAF_D : LEAF}"/>`).join('');
  const bloom = (x, y, s) => v === 0
    // Glockenblüte, hängend
    ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 -2 L3 -2 L4 3 L1.5 2 L0 4 L-1.5 2 L-4 3 Z" fill="${col}"/><path d="M-3 -2 L0 -2 L0 3.5 L-1.5 2 L-4 3 Z" fill="${colL}"/><path d="M0 -2 L0 -5" stroke="${LEAF_D}" stroke-width="1"/></g>`
    // fünfblättrige Blüte mit Mitte
    : `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-2.6" rx="1.7" ry="2.6" transform="rotate(${a})" fill="${a < 150 ? colL : col}"/>`).join('')}<circle r="1.2" fill="${v === 1 ? '#E8B84E' : '#C96B53'}"/></g>`;
  const spots = [[-8, -12, 1], [4, -15, 1.1], [11, -10, 0.9], [-3, -7, 0.85], [-13, -6, 0.8], [7, -5, 0.8]];
  return `<ellipse cx="0" cy="0" rx="16" ry="4" fill="${C.ink}" opacity="0.12"/>${leaves}${spots.map(([x, y, s]) => bloom(x, y, s)).join('')}`;
}

// ---- Schmetterling (6 Bilder Flügelschlag), von oben schräg gesehen. v 0 koralle, 1 ocker, 2 türkis ----
const WINGS = [['#E9876D', '#C96B53'], ['#E8B84E', '#C89436'], ['#8FD3CC', '#3E9E9A']];
function butterfly(p, v) {
  const [c1, c2] = WINGS[v];
  const k = 0.25 + 0.75 * Math.abs(Math.cos(Math.PI * p));          // Flügel offen … fast zu
  return `<g transform="scale(${f(k)} 1)"><path d="M0 0 C-4 -6 -9 -6 -9 -2 C-9 1 -5 2 0 0 Z" fill="${c1}"/><path d="M0 0 C-3 3 -6 5 -7 3 C-7 1 -4 0 0 0 Z" fill="${c2}"/>
    <path d="M0 0 C4 -6 9 -6 9 -2 C9 1 5 2 0 0 Z" fill="${c1}"/><path d="M0 0 C3 3 6 5 7 3 C7 1 4 0 0 0 Z" fill="${c2}"/></g>
    <path d="M0 -3 L0 3" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`;
}

// ---- Seevogel im Flug (8 Bilder Flügelschlag), Möwe schräg von vorn unten, Blick nach rechts ----
// Kleiner Körper, lange schmale Flügel mit Knick am Handgelenk (Spannweite etwa 2,5 × Körper), dunkle Spitzen.
// Beim Aufschlag sieht man die graue Oberseite, beim Abschlag die helle Unterseite. Der nahe Flügel ist etwas länger.
function bird(p) {
  const w = Math.sin(TAU * p);                         // +1 Flügel oben … −1 unten
  const top = '#A9B4BC', under = '#EEF2F0', topFar = '#8E9AA3', underFar = '#D3DAD7';
  const wing = (s, k, col) => {
    const wy = -8 * w, ty = -15 * w + 2;               // Handgelenk und Spitze heben/senken sich
    const P = (x, y) => `${f(s * x * k)} ${f(y * k)}`;
    return `<path d="M${P(1, -2)} L${P(12, wy - 2.5)} L${P(25, ty)} L${P(14, wy + 1.5)} L${P(1, 2)} Z" fill="${col}"/>
      <path d="M${P(20, (wy + ty) / 2 - 1.2)} L${P(25, ty)} L${P(20.5, (wy + ty) / 2 + 1.6)} Z" fill="${C.ink}"/>`;
  };
  const up = w > 0;
  return `${wing(-1, 0.8, up ? topFar : underFar)}
    <path d="M-6 0 L-12 -2 L-11 2.5 Z" fill="#E3D6BC"/>
    <ellipse cx="-1" cy="0.5" rx="6.5" ry="3.2" fill="#FFFFFF"/>
    <ellipse cx="-1" cy="2.2" rx="5" ry="1.2" fill="#E3D6BC"/>
    <circle cx="5.5" cy="-1" r="2.8" fill="#FFFFFF"/>
    <circle cx="6.6" cy="-1.5" r="0.7" fill="${C.ink}"/>
    <path d="M8 -1.2 L11.5 -0.5 L8 0.6 Z" fill="#E8B84E"/>
    ${wing(1, 1, up ? top : under)}`;
}

// ---- Futterbeutel zum Tragen (Ursprung = Hand): die Hand hält die Schnur, darunter hängt das Säckchen ----
// Die Hand ist mitgezeichnet (liegt über der Schnur), sonst verdeckt der Beutel die Hand der Figur.
function carryFood() {
  const dy = 7;
  return `<path d="M0 0 L0 ${dy + 1}" stroke="#A06A36" stroke-width="1.3"/>
    <path d="M-6 ${20 + dy} C-8 ${14 + dy} -6 ${8 + dy} -3 ${6 + dy} L3 ${6 + dy} C6 ${8 + dy} 8 ${14 + dy} 6 ${20 + dy} Z" fill="#E8B84E"/>
    <path d="M1.5 ${6 + dy} L3 ${6 + dy} C6 ${8 + dy} 8 ${14 + dy} 6 ${20 + dy} L2 ${20 + dy} C4 ${14 + dy} 3.5 ${9 + dy} 1.5 ${6 + dy} Z" fill="#C89436"/>
    <path d="M-4 ${6 + dy} L4 ${6 + dy} L3 ${4 + dy} L-3 ${4 + dy} Z" fill="#C89436"/>
    <circle cx="0" cy="${3 + dy}" r="2.6" fill="#E9876D"/>
    <circle cx="0" cy="0.4" r="2.6" fill="${C.skin}"/>`;
}

const CELLS = {
  flowers: { CW: 40, CH: 26, FX: 20, FY: 20 },
  butterfly: { CW: 22, CH: 16, FX: 11, FY: 8 },
  bird: { CW: 64, CH: 44, FX: 32, FY: 22 },
};
module.exports = { flowers, butterfly, bird, carryFood, CELLS };
