// Kleiner Flughund (Pteropus subniger, Mauritius und Réunion, ausgestorben um 1870).
// Hängt tagsüber kopfüber in einer Palmenkrone und schläft, in die Flügel gewickelt; riecht Früchte und flattert herunter.
// Seitlich gesehen, Blick nach links. Hängend: Ursprung (0,0) an den Füßen (am Zweig). Fliegend: Ursprung Körpermitte.
// Die vier Entwürfe sind nur Einstellungen (VARIANTS), VARIANT wählt den fürs Spiel (siehe flyingfox-varianten.cjs).
const { C } = require('./chars.cjs');
const { TAU, f, bone } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: dunkle Flügel, goldbrauner Kragen, Fuchsgesicht',
    wing: '#3F3430', wingL: '#5C4B43', wingD: '#2E2622', fur: '#5A4434', mantle: '#C48A4E', mantleL: '#DBA66C',
    face: '#7A5A44', faceL: '#94735A', skin: '#2A211D', head: 1, eye: 1.4, snout: 1, ear: 1, wingS: 1 },
  B: { label: 'Niedlich: großer Kopf, große Augen, runder, hellerer Pelz',
    wing: '#5A4650', wingL: '#76606A', wingD: '#43343C', fur: '#7A5C48', mantle: '#E2AE66', mantleL: '#F0C88A',
    face: '#9A7458', faceL: '#B48E70', skin: '#33282A', head: 1.3, eye: 2.2, snout: 0.75, ear: 0.9, wingS: 0.95 },
  C: { label: 'Schlank: lange Schnauze, große Ohren, graubraun, heller Kragen',
    wing: '#47403C', wingL: '#625853', wingD: '#35302C', fur: '#6A5E52', mantle: '#D8BC80', mantleL: '#E8D3A2',
    face: '#7E6C5C', faceL: '#9A8876', skin: '#2A2420', head: 0.95, eye: 1.3, snout: 1.35, ear: 1.45, wingS: 1.05 },
  D: { label: 'Kräftig: fast schwarz, leuchtend orangener Kragen, große Flügel',
    wing: '#2E2724', wingL: '#463B36', wingD: '#201B19', fur: '#3E3028', mantle: '#D9772F', mantleL: '#EE9A55',
    face: '#5A4232', faceL: '#745A46', skin: '#1E1816', head: 1.08, eye: 1.6, snout: 1.05, ear: 1.1, wingS: 1.15 },
};
const VARIANT = { id: 'A' }   // gewählt: A (3. Dezember 2026);
// Aussehen seltener Varianten (siehe flyingfox-varianten-selten.cjs): überschreibt Werte der gewählten Gestalt A
// (Farben, head, eye, snout, ear, wingS). Dazu Formteile: mane (buschige Mähne statt Kragen), tufts (helle Büschel an den
// Ohren, Farbe), crown (Kappe oben auf dem Kopf, Farbe)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
// Varianten im Spiel (plan.md 5.9, gewählt 4. Dezember 2026, Entwürfe in flyingfox-varianten-selten.cjs). Wie beim Dodo;
// beide eines Paares bekommen dieselbe (ClearingScene).
const RARE = {
  S2: { tier: 'rare', name: { en: 'long-eared flying fox', de: 'Langohr-Flughund' }, say: { en: 'a long-eared flying fox', de: 'ein Langohr-Flughund' },
    look: { ear: 1.7, snout: 1.25, fur: '#6A5E52', face: '#7E6C5C', faceL: '#9A8876', mantle: '#D8BC80', mantleL: '#E8D3A2' } },
  S4: { tier: 'rare', name: { en: 'red flying fox', de: 'Rotfuchs-Flughund' }, say: { en: 'a red flying fox', de: 'ein Rotfuchs-Flughund' },
    look: { ear: 1.3, wing: '#6E3A28', wingL: '#8E5240', wingD: '#52281C', fur: '#7A4028', mantle: '#D8783A', mantleL: '#EE9A55',
      face: '#9A5A3A', faceL: '#B4744E' } },
  E3: { tier: 'epic', name: { en: 'pale flying fox', de: 'heller Flughund' }, say: { en: 'a pale flying fox', de: 'ein heller Flughund' },
    look: { eye: 1.7, wing: '#C8B49A', wingL: '#DCCAB2', wingD: '#AE9A80', fur: '#E8DCC8', mantle: '#F4EADA', mantleL: '#FFFFFF',
      face: '#E2D2BA', faceL: '#F0E4D0', skin: '#B87A70' } },
  E4: { tier: 'epic', size: 1.3, name: { en: 'giant flying fox', de: 'Riesen-Flughund' }, say: { en: 'a giant flying fox', de: 'ein Riesen-Flughund' },
    look: { mane: true, wingS: 1.15, wing: '#2E2724', wingL: '#463B36', wingD: '#201B19', fur: '#3E3028', mantle: '#D9772F', mantleL: '#EE9A55',
      face: '#5A4232', faceL: '#745A46', skin: '#1E1816' } },
};

// Kopf, Ursprung am Hals, Blick nach links. o: eye ('open'|'closed'), mouth (0..1)
function head(o = {}) {
  const v = V(), s = v.snout, e = o.eye || 'open';
  let g = '';
  // Ohren (spitz, dunkel)
  const ear = (x, col) => `<path d="M${f(x - 2)} -9.5 L${f(x + 0.6)} ${f(-10 - 6 * v.ear)} L${f(x + 2.6)} -9 Z" fill="${col}"/>`;
  g += ear(3.2, v.wingD) + ear(0.8, v.wing);
  g += `<path d="M${f(-0.6)} -10.2 L${f(1.1)} ${f(-10.5 - 4 * v.ear)} L${f(2.2)} -9.8 Z" fill="${v.faceL}" opacity="0.55"/>`;
  g += `<ellipse cx="0.5" cy="-6" rx="6" ry="5.4" fill="${v.face}"/>`;                                     // Schädel
  if (v.crown) g += `<path d="M-3.6 -9.6 C-2 -12.4 4.4 -12.4 6.4 -7.6 C4.8 -9.2 1.6 -10 -0.6 -9.2 C-1.6 -9 -2.6 -9.2 -3.6 -9.6 Z" fill="${v.crown}"/>`;
  if (v.tufts) g += `<ellipse cx="4.6" cy="-8.4" rx="1.5" ry="1.9" fill="${v.tufts}"/><ellipse cx="2" cy="-9.6" rx="1.3" ry="1.6" fill="${v.tufts}"/>`;
  g += `<path d="M-4 -9 C${f(-8 * s)} -9.6 ${f(-11.5 * s)} -7.4 ${f(-12.4 * s)} -5.4 C${f(-12.8 * s)} -3.8 ${f(-10.6 * s)} -2.4 -4.5 -2.4 Z" fill="${v.face}"/>`; // Schnauze
  g += `<path d="M-4 -9 C${f(-8 * s)} -9.6 ${f(-11.5 * s)} -7.4 ${f(-12.4 * s)} -5.4 C${f(-9 * s)} -7 -6 -7.6 -3 -7.4 Z" fill="${v.faceL}"/>`;
  g += `<ellipse cx="${f(-12.1 * s)}" cy="-5.3" rx="1.1" ry="0.9" fill="${v.skin}"/>`;                    // Nase
  if ((o.mouth || 0) > 0.05) g += `<path d="M${f(-11.6 * s)} -3.6 L-6 -3 L${f(-9.5 * s)} ${f(-2 + 2 * o.mouth)} Z" fill="#6E3A34"/>`;
  else g += `<path d="M${f(-11.4 * s)} -3.6 Q${f(-8.5 * s)} -2.6 -5.5 -3.1" fill="none" stroke="${v.skin}" stroke-width="0.6" stroke-linecap="round"/>`;
  // Kragen (Mantel) um den Hals; Mähne: größer und zottig
  if (v.mane) g += `<path d="M-6.5 -3 L-8 0 L-5.5 0.8 L-6 3.6 L-2.6 3 L-1.6 5.6 L1.2 4 L3.4 6 L4.8 3.4 L7.6 4.4 L7.6 1.4 L10 0.2 L8 -2.4 L9.2 -5.2 L6 -5 C3 -2.4 -1.5 -2 -6.5 -3 Z" fill="${v.mantle}"/>`;
  g += `<path d="M-5 -2.5 C-5.5 1 -1 3.2 4 2.2 C7 1.6 7.5 -2 6 -4.5 C3 -2 -1 -1.6 -5 -2.5 Z" fill="${v.mantle}"/>`;
  g += `<path d="M-3 -1.2 L-1.6 1.2 M0.5 -1 L1.5 1.8 M3.5 -1.6 L4.4 1" stroke="${v.mantleL}" stroke-width="0.8" stroke-linecap="round"/>`;
  const ex = -4.2, ey = -7, r = v.eye;
  if (e === 'closed') g += `<path d="M${f(ex - r)} ${ey} Q${ex} ${f(ey + r * 0.8)} ${f(ex + r)} ${ey}" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else g += `<circle cx="${ex}" cy="${ey}" r="${r}" fill="${C.ink}"/><circle cx="${f(ex - r * 0.35)}" cy="${f(ey - r * 0.35)}" r="${f(r * 0.34)}" fill="${C.cream}"/><circle class="eyeM" cx="${ex}" cy="${ey}" r="0" data-r="${r}"/>`;   // eyeM: Augenmarke
  return `<g transform="scale(${v.head})">${g}</g>`;
}

// Hängend, in die Flügel gewickelt (Kopf unten, umgedreht). o: eye, sway (Grad), breath (0..1), open (0..1: Flügel
// auseinander, Bauch und Kragen zu sehen), sniff (0..1: Kopf hebt sich, Nase zuckt), wrap (0..1: Regen, eng gewickelt,
// ein Flügel liegt wie eine Kapuze über dem Kopf, nur Schnauze und Auge schauen heraus, Tropfen auf den Flügeln), drip (0..1)
function hang(o = {}) {
  const wr = o.wrap || 0;
  const v = V(), w = v.wingS * (1 - 0.2 * wr), b = o.breath || 0, L = 1 + 0.03 * b, op = o.open || 0;
  let g = '';
  for (const x of [-1.6, 1.8]) g += `<path d="M${x} 6 L${x} 1 Q${x} -0.8 ${f(x - 1.6)} -0.4" fill="none" stroke="${v.skin}" stroke-width="1.1" stroke-linecap="round"/>`;
  const W = (x) => f(x * w), Y = (y) => f(y * L);
  if (op > 0.01) {
    // Bauch zwischen den geöffneten Flügeln
    g += `<ellipse cx="0" cy="${Y(17)}" rx="6.4" ry="${Y(12)}" fill="${v.fur}"/>`;
    g += `<ellipse cx="0" cy="${Y(25)}" rx="6" ry="4.6" fill="${v.mantle}"/>`;
    const half = (side, col, colL) => {
      const sx = side;
      let h = `<path d="M${f(2.5 * -sx)} 4.5 C${W(8 * -sx)} 7 ${W(10 * -sx)} 14 ${W(9.4 * -sx)} ${Y(21)} C${W(8.4 * -sx)} ${Y(27)} ${f(3 * -sx)} ${Y(31)} ${f(1 * -sx)} ${Y(30)} C${W(3.5 * -sx)} ${Y(22)} ${W(3 * -sx)} 12 ${f(2.5 * -sx)} 4.5 Z" fill="${col}"/>`;
      h += `<path d="M${f(2 * -sx)} 6 C${W(6 * -sx)} 10 ${W(6.5 * -sx)} 18 ${W(5 * -sx)} ${Y(26)}" fill="none" stroke="${colL}" stroke-width="0.8" stroke-linecap="round"/>`;
      return `<g transform="translate(${f(-sx * 5 * op)} 0) rotate(${f(sx * 10 * op)} 0 5)">${h}</g>`;
    };
    g += half(-1, v.wingD, v.wing) + half(1, v.wing, v.wingL);
  } else {
    g += `<path d="M-2.5 4.5 C${W(-8)} 7 ${W(-10)} 14 ${W(-9.4)} ${Y(21)} C${W(-8.4)} ${Y(27)} -3 ${Y(31)} 0 ${Y(31)} C4 ${Y(31)} ${W(8.4)} ${Y(27)} ${W(9.2)} ${Y(20)} C${W(9.8)} 13 ${W(7)} 7 2.8 4.5 Z" fill="${v.wing}"/>`;
    g += `<path d="M2.8 4.5 C${W(7)} 7 ${W(9.8)} 13 ${W(9.2)} ${Y(20)} C${W(8.4)} ${Y(27)} 4 ${Y(31)} 0 ${Y(31)} C${W(3)} ${Y(24)} ${W(2.6)} 12 2.8 4.5 Z" fill="${v.wingD}"/>`;
    g += `<path d="M-1.5 6 C${W(-6)} 10 ${W(-6.5)} 18 ${W(-4)} ${Y(26)} M0 6 C${W(-2)} 12 ${W(-1.5)} 20 ${W(-0.5)} ${Y(28)}" fill="none" stroke="${v.wingL}" stroke-width="0.8" stroke-linecap="round"/>`;
    g += `<path d="M${W(-9)} ${Y(23)} q-1.6 0.6 -1.2 2.2" fill="none" stroke="${v.skin}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  // Kopf unten, umgedreht; beim Schnuppern hebt er ihn nach vorn
  const sn = o.sniff || 0;
  g += `<g transform="translate(${f(-1.5 * sn)} ${Y(29)}) rotate(${f(-35 * sn)}) scale(1 -1)">${head({ eye: o.eye || 'closed', mouth: o.mouth })}</g>`;
  if (wr > 0.01) {
    // Kapuze: der vordere Flügel ist um den Kopf geschlagen (Hinterkopf und Ohren verdeckt), die Daumenkralle hält ihn
    g += `<path d="M${W(8.6)} ${Y(19)} C${W(9.6)} ${Y(30)} ${f(8)} ${Y(42)} ${f(3)} ${Y(45)} C${f(0)} ${Y(46.5)} ${f(-2.6)} ${Y(44)} ${f(-2.4)} ${Y(40)} C${f(-2.2)} ${Y(35)} ${f(-1.4)} ${Y(31)} ${f(1)} ${Y(29)} C${W(3)} ${Y(26)} ${W(4)} ${Y(22)} ${W(3.4)} ${Y(18)} Z" fill="${v.wing}"/>`;
    g += `<path d="M${W(6.6)} ${Y(22)} C${W(7)} ${Y(32)} ${f(5.4)} ${Y(40)} ${f(1.6)} ${Y(43)}" fill="none" stroke="${v.wingL}" stroke-width="0.8" stroke-linecap="round"/>`;
    g += `<path d="M${f(-2.4)} ${Y(40)} q-1.7 0.3 -1.6 -1.6" fill="none" stroke="${v.skin}" stroke-width="0.9" stroke-linecap="round"/>`;
    // Tropfen auf den Flügeln (hell glänzend) und einer, der von der Flügelspitze fällt
    for (const [x, y] of [[-5.5, 12], [4.2, 9], [-2, 21], [6.2, 27]]) {
      g += `<ellipse cx="${W(x)}" cy="${Y(y)}" rx="0.9" ry="1.2" fill="#BFE0EE" opacity="${f(0.85 * wr)}"/>`;
    }
    const dp = o.drip ?? -1;
    if (dp >= 0) {
      const dy = dp < 0.5 ? 0 : (dp - 0.5) * 2, sz = dp < 0.5 ? dp * 2 : 1;
      g += `<ellipse cx="${W(-9.6)}" cy="${f(26 * L + 1.4 + 22 * dy * dy)}" rx="${f(0.8 * sz)}" ry="${f(1.2 * sz)}" fill="#BFE0EE" opacity="${f(wr * (1 - dy))}"/>`;
    }
  }
  return `<g transform="rotate(${f(o.sway || 0)})">${g}</g>`;
}

// ein Flügel, Schulter bei (0,0), zeigt nach oben; k: −1 (unten) … 1 (oben)
function wing(k, col, colL) {
  const v = V(), w = v.wingS * 1.1, sy = k;
  const P = (x, y) => `${f(x * w)} ${f(y * w * sy)}`;
  let g = `<path d="M${P(0, 0)} L${P(-3, -13)} L${P(4, -31)} Q${P(7, -25)} ${P(13.5, -25)} Q${P(13, -19)} ${P(19, -15)} Q${P(14, -9)} ${P(16, -3)} Q${P(13, 0)} ${P(11, 2)} Z" fill="${col}"/>`;
  for (const [x, y] of [[4, -31], [13.5, -25], [19, -15], [16, -3]]) g += `<path d="M${P(-3, -13)} L${P(x, y)}" stroke="${colL}" stroke-width="0.8" stroke-linecap="round"/>`;
  g += `<path d="M${P(0, 0)} L${P(-3, -13)}" stroke="${colL}" stroke-width="1.6" stroke-linecap="round"/>`;
  g += `<path d="M${P(-3, -13)} l-1.6 ${f(-1 * sy)}" stroke="${v.skin}" stroke-width="0.9" stroke-linecap="round"/>`;
  return g;
}

// Fliegend. o: k (Flügelstellung −1..1), eye, fruit
function fly(o = {}) {
  const v = V(), k = o.k ?? 0.8;
  let g = '';
  g += `<g transform="translate(7 -1) rotate(${f(k > 0 ? 38 : -34)})">${wing(0.8 * k, v.wingD, v.wing)}</g>`;   // hinterer Flügel, schlägt mit, etwas versetzt
  g += `<path d="M9 1.5 L15 4.5 M8 3 L14 6.5" stroke="${v.skin}" stroke-width="1.1" stroke-linecap="round"/>`;   // Beine
  g += `<ellipse cx="2" cy="1" rx="10" ry="4.6" fill="${v.fur}"/>`;
  g += `<ellipse cx="-4" cy="0" rx="6" ry="4.6" fill="${v.mantle}"/>`;
  g += `<g transform="translate(-8 3.5) rotate(8)">${head({ eye: o.eye || 'open', mouth: o.mouth })}</g>`;
  g += `<g transform="translate(-2 -1) rotate(12)">${wing(k, v.wing, v.wingL)}</g>`;                       // vorderer Flügel
  return g;
}

const FRUIT = '#E9876D', FRUIT_L = '#F2A285', LEAF = '#4E9A7E';
const fruit = (x, y, sc = 0.6) => `<g transform="translate(${f(x)} ${f(y)}) scale(${sc})">
  <path d="M-6 0 C-6 -4 -3 -6 0 -6 C4 -6 6.5 -3 6.5 0 C6.5 4 3.5 6 0 6 C-3.5 6 -6 4 -6 0 Z" fill="${FRUIT}"/>
  <path d="M-6 0 C-6 -4 -3 -6 0 -6 C-2 -4 -3 -1 -2.5 3 C-4.5 2.5 -6 1.5 -6 0 Z" fill="${FRUIT_L}"/>
  <path d="M0.6 -6 C3 -9 6 -8 7 -6 C4.5 -5.4 2.5 -5.4 0.6 -6 Z" fill="${LEAF}"/></g>`;

// Am Boden, Flügel angelegt (Ursprung Fußpunkt). o: chew (0..1), fruit (true), eye, head (Grad)
function ground(o = {}) {
  const v = V(), c = o.chew || 0;
  let g = `<ellipse cx="2" cy="0" rx="12" ry="2.6" fill="#000" opacity="0.14"/>`;
  g += `<path d="M10 -1 L13 0 M7 -1 L10 0.4" stroke="${v.skin}" stroke-width="1.1" stroke-linecap="round"/>`;          // Füße
  g += `<ellipse cx="5" cy="-6" rx="8" ry="5.5" fill="${v.fur}"/>`;                                                    // Körper
  if (o.wingUp != null) {
    // Zank: Flügel halb aufgerissen und flatternd
    g += `<g transform="translate(-1 -8) rotate(25) scale(0.62)">${wing(o.wingUp, v.wing, v.wingL)}</g>`;
  } else {
    // angelegter Flügel: Unterarm schräg nach oben, Membran als Paket
    g += `<path d="M-3 -5 L1 -14 C6 -15 13 -12 14 -6 C14 -2 9 0 3 -0.6 C0 -1 -2 -2.5 -3 -5 Z" fill="${v.wing}"/>`;
    g += `<path d="M1 -14 C4 -10 8 -6 13 -5 M1 -14 C3 -8 5 -4 8 -1.4" fill="none" stroke="${v.wingL}" stroke-width="0.8" stroke-linecap="round"/>`;
    g += `<path d="M-3 -5 L1 -14" stroke="${v.wingL}" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  g += `<ellipse cx="-2" cy="-8" rx="5.4" ry="4.8" fill="${v.mantle}"/>`;
  g += `<g transform="translate(-4 ${f(-9 + 0.5 * c)}) rotate(${f(o.head ?? 14)})">${head({ eye: o.eye || 'open', mouth: c })}</g>`;
  if (o.fruit !== false) g += fruit(-11, -4 + 0.4 * c, 0.55);
  g += `<path d="M-5 -6 Q-8 -4 -9.5 -3.5" fill="none" stroke="${v.wingL}" stroke-width="1.4" stroke-linecap="round"/>`;   // Daumen hält die Frucht
  return g;
}

// Von hinten (fliegt weg, nach oben im Bild): Rücken, beide Flügel ausgebreitet. Ursprung Körpermitte. k: −1..1
function flyBack(o = {}) {
  const v = V(), k = o.k ?? 0.6, w = v.wingS * 1.1;
  const side = (sx, col, colL) => {
    const P = (x, y) => `${f(sx * x * w)} ${f(y * w)}`, u = -12 * k;
    let h = `<path d="M${P(2, -3)} L${P(11, -6 + u * 0.45)} L${P(30, -4 + u)} Q${P(27, 1 + u * 0.7)} ${P(28, 5 + u * 0.6)} Q${P(22, 6 + u * 0.4)} ${P(19, 10 + u * 0.3)} Q${P(13, 8)} ${P(10, 11)} Q${P(5, 8)} ${P(2, 7)} Z" fill="${col}"/>`;
    for (const [x, y] of [[30, -4 + u], [28, 5 + u * 0.6], [19, 10 + u * 0.3]]) h += `<path d="M${P(11, -6 + u * 0.45)} L${P(x, y)}" stroke="${colL}" stroke-width="0.8"/>`;
    h += `<path d="M${P(2, -3)} L${P(11, -6 + u * 0.45)}" stroke="${colL}" stroke-width="1.6" stroke-linecap="round"/>`;
    return h;
  };
  // schräg von hinten, fliegt nach rechts oben (wie die anderen Rückenansichten): ferner Flügel rechts verkürzt und höher
  let g = `<g transform="translate(3 -3) scale(0.58 0.86)">${side(1, v.wingD, v.wing)}</g>`;
  g += `<g transform="rotate(28)">`;
  g += `<ellipse cx="0" cy="2" rx="4.6" ry="8" fill="${v.fur}"/>`;
  g += `<path d="M-1.5 9 L-2.5 13 M1.5 9 L2.5 13" stroke="${v.skin}" stroke-width="1.1" stroke-linecap="round"/>`;
  g += `<ellipse cx="0.4" cy="-4" rx="5" ry="3.6" fill="${v.mantle}"/>`;
  g += `</g>`;
  // Hinterkopf mit Ohren, leicht zur Seite gedreht: Schnauze schaut rechts heraus
  g += `<g transform="translate(3 -7) rotate(24)">`;
  g += `<path d="M2 -1 C5 -1.5 8 -0.5 8.6 1 C7.5 2 4 2 2 1.5 Z" fill="${v.face}"/><circle cx="8.4" cy="0.8" r="0.7" fill="${v.skin}"/>`;
  g += `<path d="M-3.6 -1 L-2.8 -7 L-0.8 -2 Z M3.2 -1.4 L2.8 -7 L0.6 -2.4 Z" fill="${v.wingD}"/>`;
  g += `<ellipse cx="0" cy="0" rx="4.4" ry="3.8" fill="${v.face}"/>`;
  g += `</g>`;
  g += `<g transform="translate(-1 1)">${side(-1, v.wing, v.wingL)}</g>`;
  return g;
}

// ---- Animationen (Spielgröße SIZE eingerechnet) ----
const SIZE = 1.25;
const sc = (svg) => `<g transform="scale(${SIZE})">${svg}</g>`;
const ANIM = {
  // schläft kopfüber: atmet, pendelt ganz leicht
  sleep: (p) => sc(hang({ eye: 'closed', breath: (1 - Math.cos(p * TAU)) / 2, sway: 2 * Math.sin(p * TAU) })),
  // Regen: eng in die Flügel gewickelt, Kapuze über dem Kopf, pendelt kaum, ein Tropfen fällt von der Flügelspitze
  sleepRain: (p) => sc(hang({ eye: 'closed', wrap: 1, drip: p, breath: 0.5 * (1 - Math.cos(p * TAU)) / 2, sway: 0.8 * Math.sin(p * TAU) })),
  // wach, Flügel auf, schnuppert (Kopf hebt und senkt sich, blinzelt)
  sniff: (p) => sc(hang({ eye: p > 0.9 ? 'closed' : 'open', open: 1, sniff: 0.7 + 0.3 * Math.sin(p * TAU * 2), sway: 3 * Math.sin(p * TAU) })),
  // Flügelschlag seitlich (Ursprung Körpermitte, Höhe setzt das Spiel)
  fly: (p) => sc(fly({ k: Math.cos(p * TAU) })),
  flyFruit: (p) => sc(fly({ k: Math.cos(p * TAU), mouth: 0 }) + fruit(-15, 6, 0.5)),
  flyBack: (p) => sc(flyBack({ k: Math.cos(p * TAU) })),
  // Gleiten: Flügel ruhig leicht angehoben, wiegt sich sanft (beim Hinterherfliegen die meiste Zeit)
  glide: (p) => sc(`<g transform="translate(0 ${f(1.5 * Math.sin(p * TAU))}) rotate(${f(2 * Math.sin(p * TAU))})">${fly({ k: 0.3 + 0.06 * Math.sin(p * TAU) })}</g>`),
  glideBack: (p) => sc(`<g transform="translate(0 ${f(1.5 * Math.sin(p * TAU))})">${flyBack({ k: 0.25 + 0.06 * Math.sin(p * TAU) })}</g>`),
  // frisst am Boden, kaut zweimal je Durchlauf
  eat: (p) => sc(ground({ chew: (1 - Math.cos(p * TAU * 2)) / 2 })),
  // Zank: kreischt mit offenem Maul, schlägt mit dem Flügel
  quarrel: (p) => sc(ground({ fruit: false, mouth: 1, chew: 0.6 + 0.4 * Math.sin(p * TAU * 3), head: -8 + 6 * Math.sin(p * TAU * 3), wingUp: 0.55 + 0.45 * Math.cos(p * TAU * 2) })),
  // ruft am Boden (Aufnehmen): Maul auf und zu, Kopf hoch
  call: (p) => sc(ground({ fruit: false, chew: Math.max(0, Math.sin(p * TAU * 3)), head: 2 - 6 * Math.max(0, Math.sin(p * TAU * 3)) })),
  // Freude nach dem Fang: Flügel flattern, Augen zu
  joy: (p) => sc(ground({ fruit: false, eye: 'closed', chew: 0.3, head: -6, wingUp: 0.6 + 0.4 * Math.cos(p * TAU * 3) })),
  // sitzt am Boden (auf der Plattform), blinzelt ab und zu
  rest: (p) => sc(ground({ fruit: false, eye: p > 0.92 ? 'closed' : 'open', head: 8 + 2 * Math.sin(p * TAU) })),
};
const CELLS = {
  sleep: { CW: 48, CH: 72, FX: 24, FY: 6 }, sleepRain: { CW: 48, CH: 72, FX: 24, FY: 6 }, sniff: { CW: 56, CH: 72, FX: 28, FY: 6 },
  fly: { CW: 110, CH: 130, FX: 50, FY: 66 }, flyFruit: { CW: 110, CH: 130, FX: 50, FY: 66 },
  flyBack: { CW: 120, CH: 96, FX: 60, FY: 48 }, glide: { CW: 110, CH: 130, FX: 50, FY: 66 }, glideBack: { CW: 120, CH: 96, FX: 60, FY: 48 },
  eat: { CW: 56, CH: 46, FX: 30, FY: 40 }, quarrel: { CW: 70, CH: 70, FX: 34, FY: 56 },
  call: { CW: 56, CH: 46, FX: 30, FY: 40 }, joy: { CW: 70, CH: 70, FX: 34, FY: 56 }, rest: { CW: 56, CH: 46, FX: 30, FY: 40 },
};
const TRAVEL = 20;
module.exports = { VARIANTS, VARIANT, LOOK, RARE, setLook, SIZE, TRAVEL, head, hang, fly, ground, flyBack, fruit, ...ANIM, CELLS, CELL: CELLS.eat,
  idle: ANIM.rest, icon: () => sc(hang({ breath: 0.3 })) };   // HUD-Bild: hängt kopfüber (Andre)
