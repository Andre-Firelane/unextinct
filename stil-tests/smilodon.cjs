// Säbelzahnkatze (Smilodon, Eiszeit, plan.md 6d): kräftige Großkatze, Schulter höher als die Hüfte, starke Vorderbeine,
// Stummelschwanz, zwei lange Säbelzähne. Seitlich, Blick nach links (wie Mammut, Nashorn, Hirsch), Fußpunkt (0,0).
// Eine Pose-Funktion für alles; die vier Entwürfe sind nur Einstellungen (VARIANTS), siehe smilodon-varianten.cjs.
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Naturnah: sandbraun, schwache Tupfen, kräftige Vorderbeine, abfallender Rücken, lange Säbel, Stummelschwanz',
    fur: '#B98A55', furD: '#93683E', furL: '#D3A974', belly: '#EEDDC0', nose: '#4A3028', tooth: '#F4EEDC', toothD: '#D2C6AA', mark: '#7A5434',
    head: 1, eye: 1, saber: 1, leg: 1, body: 1, spots: true },
  B: { label: 'Freundlich: großer runder Kopf, große Augen, kürzere Säbel, weiche Formen, Backenflausch',
    fur: '#D9A05E', furD: '#B07A40', furL: '#EBC08A', belly: '#F7EAD2', nose: '#B4685A', tooth: '#FFFBF0', toothD: '#E2D8C2', mark: '#9A6634',
    head: 1.35, eye: 2, saber: 0.7, leg: 0.85, body: 0.95, round: true, cute: true, cheeks: true },
  C: { label: 'Kantig (wie Mammut und Nashorn): ockerbraun, dunkle Streifen auf dem Rücken, helle Wangen, sehr lange Säbel',
    fur: '#A87A48', furD: '#835C34', furL: '#C49A66', belly: '#E8D4B0', nose: '#3A2820', tooth: '#F4EEDC', toothD: '#D2C6AA', mark: '#4E3420',
    head: 1.15, eye: 1.3, saber: 1.2, leg: 0.95, body: 1, angular: true, stripes: true },
  D: { label: 'Winterfell: graubeiges dickes Fell, helle Halskrause, dunkle Ohrspitzen, weiße Säbel',
    fur: '#B5A68C', furD: '#8E7F66', furL: '#D0C4AC', belly: '#F2ECE0', nose: '#3E352C', tooth: '#FFFFFF', toothD: '#DCD8D0', mark: '#5E5040',
    head: 1.1, eye: 1.3, saber: 1.05, leg: 0.92, body: 1.05, ruff: true, earTip: true },
};
const Cv = VARIANTS.C;
Object.assign(VARIANTS, {
  C1: { ...Cv, label: 'C1: wie C, Kopf gesenkt, Buckel über den Schultern', hump: 6, neck0: -14 },
  C2: { ...Cv, label: 'C2: wie C, Kopf tiefer, hoher Buckel wie beim Wollnashorn, Rücken fällt stark ab', hump: 12, neck0: -24 },
  // Profil-Entwürfe (Andre, 17. Dezember 2026): lange Beine, tiefe Brust, schmale Taille, Kopf vorn auf Schulterhöhe, längerer Schwanz
  G1: { ...Cv, label: 'G1: schlank und kantig – lange Beine, tiefe Brust, schmale Taille, kräftiges Kinn, längerer Schwanz', lean: true, leg: 1.3, body: 0.95, neck0: -2, chin: true, longTail: true },
  G2: { ...Cv, label: 'G2: schlank und weich – runde Formen, Backenbart nach hinten, kräftiges Kinn, längerer Schwanz', lean: true, angular: false, smooth: true, leg: 1.3, body: 0.95, neck0: 0, head: 1.1, chin: true, cheeks: true, longTail: true,
    fur: '#B07E4A', furD: '#8A5F36', furL: '#CCA06C' },
});
// Kopf-Entwürfe auf G1 (Andre, 17. Dezember 2026: alter Kopf zu rund, lieber langgezogen)
Object.assign(VARIANTS, {
  H1: { ...VARIANTS.G1, label: 'H1: G1 mit langem Kopf – lange Schnauze, flache Stirn, niedriger Schädel', longHead: 8 },
  H2: { ...VARIANTS.G1, label: 'H2: G1 mit langem Kopf und Stirnwulst – noch länger, schmale Augen unter der Braue, Kinn kantiger', longHead: 11, brow: true },
  // nicht nach vorn, nach unten lang (Andre, 17. Dezember 2026): Gesicht fällt steil ab, Schnauze hängt tief, großes Kinn
  T1: { ...VARIANTS.G1, label: 'T1: G1, Gesicht nach unten lang – Stirn fällt steil ab, Schnauze tief, Unterkiefer flach, Kinn vorn', tallHead: 6, shortJaw: true },
  T2: { ...VARIANTS.G1, label: 'T2: wie T1, noch tiefer, mit Stirnwulst und schmalem Auge', tallHead: 9, brow: true },
});
const VARIANT = { id: 'T1' };   // gewählt (Andre, 17. Dezember 2026): schlank wie Diego, Gesicht nach unten lang, Stirn eingewölbt (vorher C2)
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 11. Dezember 2026 (Kandidaten waren S1–S4, E1–E4)
const RARE = {
  S1: { tier: 'rare', name: { en: 'rosette cat', de: 'Rosettenkatze' }, say: { en: 'a sabre-toothed cat with rosettes', de: 'eine Säbelzahnkatze mit Rosetten' },
    look: { stripes: false, rosettes: true } },
  S2: { tier: 'rare', name: { en: 'grey cat', de: 'Graukatze' }, say: { en: 'a grey sabre-toothed cat', de: 'eine graue Säbelzahnkatze' },
    look: { fur: '#8C8A84', furD: '#6C6A64', furL: '#AAA8A0', belly: '#E4E2DC', mark: '#2E2C2A', nose: '#2E2C2A' } },
  E1: { tier: 'epic', name: { en: 'white cat', de: 'weiße Säbelzahnkatze' }, say: { en: 'a white sabre-toothed cat', de: 'eine weiße Säbelzahnkatze' },
    look: { fur: '#F0ECE4', furD: '#D2CCC0', furL: '#FFFFFF', belly: '#FFFFFF', mark: '#A8A096', nose: '#C9958A', eyeCol: '#7FC4E8' } },
  E2: { tier: 'epic', name: { en: 'black cat', de: 'schwarze Säbelzahnkatze' }, say: { en: 'a black sabre-toothed cat', de: 'eine schwarze Säbelzahnkatze' },
    look: { fur: '#34302C', furD: '#24211E', furL: '#4A4540', belly: '#6A625A', mark: '#151311', nose: '#151311', eyeCol: '#F2C24A' } },
};
const SIZE = { v: 1.0 };
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
const D2R = Math.PI / 180;

// Kopf, Ursprung am Hinterkopf; Schnauze nach links. o: mouth (0..1, Maul weit auf = fauchen), eye ('open'|'closed'|'angry'|'happy'),
// ear (Grad, + = angelegt), earN: nur das nahe Ohr (lauscht nach hinten), back: von hinten (kein Gesicht)
function head(o = {}) {
  const v = V();
  let s = '';
  if (o.back) return headBack(v, o);
  const g = (o.mouth || 0) * 40;   // nicht zu weit (Andre)   // Öffnungswinkel des Unterkiefers
  const HX = -14, HY = 6;   // Kiefergelenk am Mundwinkel unter dem Auge (wie beim Beutelwolf), nicht hinten am Kopf
  const rot = (x, y) => { const a = -g * D2R, dx = x - HX, dy = y - HY; return [HX + dx * Math.cos(a) - dy * Math.sin(a), HY + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const sl = 5 + 15 * v.saber;     // Säbel-Länge unter dem Oberkiefer
  const sx = -(v.longHead || 0);   // langer Kopf: Schnauze, Nase und Säbel rücken nach vorn
  const sy = v.tallHead || 0;      // hohes Gesicht: Schnauze, Nase, Säbel und Kiefer rücken nach unten
  const fw = (t) => sx || sy ? `<g transform="translate(${sx} ${sy})">${t}</g>` : t;
  // Ohr (hinten oben)
  const ear = (far) => {
    const col = far ? v.furD : v.fur;
    const shape = v.round ? 'M-6 1 C-7 -8 3 -9 4 0 Z' : v.angular ? 'M-5 1 L-3 -8 L4 0 Z' : 'M-5 1 C-5 -4 -3 -8 -2 -8 C0 -6 3 -2 4 0 Z';
    let e = `<path d="${shape}" fill="${col}"/>`;
    if (!far) e += `<path d="M-3 0 L-2 -5 L2 0 Z" fill="#C98E7E" opacity="0.7"/>`;
    if (v.earTip) e += `<path d="M-4 -5 L-2.5 -8.5 L0 -6 Z" fill="${v.mark}"/>`;
    return `<g transform="translate(${far ? 3 : -1} ${v.round ? -15 : -13}) rotate(${f(far ? o.ear || 0 : o.earN ?? o.ear ?? 0)})">${e}</g>`;
  };
  s += ear(true);
  // ferner Säbel (etwas versetzt, dunkler)
  if (!v.broken) s += fw(`<path d="M-23 4 C-23.5 10 -22.5 ${f(4 + sl * 0.7)} -19.6 ${f(4 + sl)} C-20.4 ${f(4 + sl * 0.6)} -19.8 9 -18.6 4 Z" fill="${v.toothD}"/>`);
  // Mundhöhle, Unterkiefer
  if (sy) s += `<g transform="translate(0 ${sy})">`;
  if (g > 1) {   // kleiner dunkler Rachen nur am Mundwinkel, vorn bleibt die Lücke zwischen den Kiefern offen
    const [lx, ly] = rot(-20, 6.4);
    s += `<path d="M${HX} ${HY} L-20 5.6 Q${f((-20 + lx) / 2 + 2)} ${f((5.6 + ly) / 2)} ${f(lx)} ${f(ly)} Z" fill="#4A3030"/>`;
  }
  const X = -28 + sx;   // Kinnspitze
  s += `<g transform="rotate(${f(-g)} ${HX} ${HY})">${v.longHead
    ? `<path d="M${X} 6 L-4 5 L-3 10 L-14 ${v.brow ? 15 : 14} L${X + 4} ${v.brow ? 15.5 : 14.5} L${X - 0.5} 11 Z" fill="${v.fur}"/><path d="M${X} 11 L${X + 4} ${v.brow ? 15.5 : 14.5} L-14 ${v.brow ? 15 : 14} L-5 11 L-6 13 L-14 ${v.brow ? 17 : 16} L${X + 4} ${v.brow ? 17 : 16} Z" fill="${v.belly}"/>`
    : v.shortJaw
    ? `<path d="M-29 6 L-4 5 L-3 8 L-12 10 L-26.5 10.5 L-29.5 8.5 Z" fill="${v.fur}"/><path d="M-29.5 8.5 L-26.5 10.5 L-12 10 L-4.5 8 L-5.5 10 L-12 12 L-26.5 12.2 Z" fill="${v.belly}"/>`
    : v.chin
    ? (v.smooth ? `<path d="M-28 6 L-4 5 L-3 10 C-8 14 -18 16 -24 15 C-28 14 -29 10 -28 6 Z" fill="${v.fur}"/><path d="M-27 12 C-22 15.5 -12 15 -5 11 L-6 13 C-12 16.5 -22 17 -26 14 Z" fill="${v.belly}"/>`
      : `<path d="M-28 6 L-4 5 L-3 10 L-12 14.5 L-25 15 L-28.5 11 Z" fill="${v.fur}"/><path d="M-28 11 L-25 15 L-12 14.5 L-5 11 L-6 13 L-12 16.5 L-25 16.5 Z" fill="${v.belly}"/>`)
    : `<path d="M-27 6 L-4 5 L-3 9 C-10 12 -20 12 -25 10 Z" fill="${v.fur}"/><path d="M-25 10 C-20 12 -10 12 -3 9 L-4 11 C-12 13.5 -20 13 -25 10 Z" fill="${v.belly}"/>`}${g > 1 ? '<path d="M-24 6.4 C-20 5.4 -17 5.6 -14.5 6.4 L-14.5 7.6 C-17.5 7.6 -21 7.8 -23.6 7.6 C-24.6 7.2 -24.6 6.8 -24 6.4 Z" fill="#C97C78"/>' : ''}${g > 10 ? (sx ? fw : (t) => t)('<path d="M-25 6 L-24 3.5 L-23 6 Z M-21 6 L-20.2 4.2 L-19.4 6 Z" fill="#FFFFFF"/>') : ''}</g>`;
  if (g > 1) { const [ax, ay] = rot(-14, 11), [bx, by] = rot(-6, 11); s += `<path d="M${HX} ${HY} L-6 7 L2 6.4 L${f(Math.max(bx, -2))} ${f(by)} L${f(ax)} ${f(ay)} Z" fill="${v.fur}"/>`; }   // Wange hinter dem Mundwinkel
  if (sy) s += '</g>';
  // Schädel
  s += sy
    ? `<path d="M6 -4 L1 -13 L-13 -16 L-19 -14.5 L-23 -8 L-26.5 -3 L-32.5 ${-2 + sy} L-31 ${5 + sy} L-6 ${7 + sy} L4 4 Z" fill="${v.fur}"/>`
    : v.longHead
    ? (v.brow ? `<path d="M6 -4 L2 -12 L-10 -14 L-20 -12.5 L-24 -10 L${f(-30 + sx * 0.5)} -8 L${-35 + sx} -4 L${-37 + sx} 0 L${-36 + sx} 5 L-6 7 L4 4 Z" fill="${v.fur}"/>`
      : `<path d="M6 -4 L2 -12.5 L-12 -14.5 L-24 -11.5 L${-33 + sx} -5 L${-35 + sx} 0 L${-34 + sx} 5 L-6 7 L4 4 Z" fill="${v.fur}"/>`)
    : v.angular
    ? `<path d="M6 -4 L1 -13 L-13 -16 L-25 -11 L-31 -3 L-30 5 L-6 7 L4 4 Z" fill="${v.fur}"/>`
    : v.round
      ? `<path d="M7 -3 C7 -15 -6 -19 -16 -16 C-25 -13 -29 -6 -29 0 C-29 4 -27 6 -24 6 L-4 7 C4 7 7 3 7 -3 Z" fill="${v.fur}"/>`
      : `<path d="M6 -4 C6 -12 -2 -16 -12 -15 C-21 -14 -27 -9 -30 -3 C-32 1 -31 5 -28 6 L-6 7 C2 7 6 3 6 -4 Z" fill="${v.fur}"/>`;
  // Stirn hell, Schnauze hell
  s += `<path d="M-4 -13 C-10 -14 -18 -12 -22 -8 C-16 -10 -10 -10 -4 -9 Z" fill="${v.furL}" opacity="0.8"/>`;
  s += sy ? fw(`<path d="M-31 -2 L-24 -4 L-16 2 L-18 6 L-30 5 Z" fill="${v.belly}"/>`) : v.longHead ? `<path d="M${-31 + sx} -2 L${-24 + sx} -4 L-16 0 L-15 6 L${-30 + sx} 5 Z" fill="${v.belly}"/>`
    : v.angular ? `<path d="M-31 -2 L-24 -4 L-16 2 L-18 6 L-30 5 Z" fill="${v.belly}"/>` : `<ellipse cx="${v.round ? -23 : -25}" cy="3" rx="6.5" ry="3.8" fill="${v.belly}"/>`;
  if (v.angular && sy) s += `<path d="M-16 -1 L-8 -3 L-2 ${f(sy * 0.3)} L-6 ${f(1 + sy * 0.45)} L0 ${f(3 + sy * 0.7)} L-5 ${f(4 + sy * 0.8)} L-2 ${f(7 + sy)} L-13 ${5 + sy} Z" fill="${v.belly}" opacity="0.75"/>`;   // Backenbart nach hinten
  else if (v.angular) s += `<path d="M-14 -2 L-6 -4 L-4 ${4 + sy} L-12 ${6 + sy} Z" fill="${v.belly}" opacity="0.75"/>`;   // helle Wange
  // Nase, Schnurrhaarpunkte, Tränenlinie
  s += sx || sy ? fw(`<path d="M-31.5 -3.2 C-29.5 -4.6 -27.2 -4.2 -26.6 -3 C-27.4 -1.2 -29.6 -0.6 -31.2 -1.6 Z" fill="${v.nose}"/>`) : v.round ? `<path d="M-29.5 -2.4 C-27.5 -3.6 -25.4 -3.2 -24.8 -2.2 C-25.6 -0.6 -27.6 -0.2 -29.2 -1 Z" fill="${v.nose}"/>` : `<path d="M-31.5 -3.2 C-29.5 -4.6 -27.2 -4.2 -26.6 -3 C-27.4 -1.2 -29.6 -0.6 -31.2 -1.6 Z" fill="${v.nose}"/>`;
  for (const [x, y] of [[-27, 2], [-25, 3.2], [-23, 2]]) s += `<circle cx="${x + sx + (v.round ? 2 : 0)}" cy="${y + sy}" r="0.6" fill="${v.mark}"/>`;
  if (v.brow) s += `<path d="M-9 -11 L-23 -10 L-26 -7 L-12 -7.5 Z" fill="${v.furD}" opacity="0.55"/>`;
  if (!sy) s += `<path d="M${-19 + sx * 0.6} -3 C${-20 + sx * 0.6} -1 ${-21 + sx * 0.6} ${1 + sy * 0.6} ${-22 + sx * 0.6} ${3 + sy}" fill="none" stroke="${v.mark}" stroke-width="1" stroke-linecap="round" opacity="0.5"/>`;
  // Backenflausch / Halskrause am Kiefer
  if (v.cheeks || v.ruff) {
    let d = 'M-8 -4';
    for (let i = 0; i <= 6; i++) { const t = i / 6; d += ` L${f(-9 + 3 * t - (i % 2 ? 4 : 0))} ${f(-2 + 13 * t)}`; }
    s += `<path d="${d} L4 8 L4 -2 Z" fill="${v.ruff ? v.belly : v.furL}"/>`;
  }
  // Auge
  const ex = v.round ? -16 : -17, ey = v.brow ? -5.5 : -6, r = 1.5 * v.eye * (v.brow ? 0.85 : 1), e = o.eye || 'open';
  s += `<circle class="eyeM" cx="${ex}" cy="${ey}" r="0" data-r="${f(r)}"/>`;   // eyeM: Augenmarke (Leuchtaugen in der Bärenhöhle, tools/build-art.cjs)
  if (e === 'closed') s += `<path d="M${ex - r - 0.8} ${ey} Q${ex} ${ey + r + 0.5} ${ex + r + 0.8} ${ey}" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  else if (e === 'half') s += `<ellipse cx="${ex}" cy="${ey + 0.4}" rx="${f(r + 0.9)}" ry="${f((r + 0.4) * 0.55)}" fill="${v.eyeCol || '#E8C24A'}"/><circle cx="${ex - 0.3}" cy="${ey + 0.5}" r="${f(r * 0.55)}" fill="${C.ink}"/><path d="M${ex - r - 1.4} ${ey - 0.2} L${ex + r + 1.4} ${ey - 0.6}" stroke="${v.furD}" stroke-width="1.6" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${ex - r - 0.8} ${ey + 0.8} Q${ex} ${ey - r - 0.5} ${ex + r + 0.8} ${ey + 0.8}" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`;
  else {
    if (v.cute) s += `<circle cx="${ex}" cy="${ey}" r="${f(r + 1.1)}" fill="#FFFFFF"/>`;
    else s += `<ellipse cx="${ex}" cy="${ey}" rx="${f(r + 0.9)}" ry="${f(r + 0.4)}" fill="${v.eyeCol || '#E8C24A'}"/>`;   // gelbe Katzenaugen
    s += `<circle cx="${ex - 0.3}" cy="${ey}" r="${f(v.cute ? r : r * 0.75)}" fill="${C.ink}"/><circle cx="${f(ex - r * 0.5)}" cy="${f(ey - r * 0.4)}" r="${f(r * 0.32)}" fill="${C.cream}"/>`;
    // Braue: ruhig flach, wütend schräg nach unten zur Nase
    s += e === 'angry'
      ? `<path d="M${ex - r - 2.5} ${ey - r - 0.2} L${ex + r + 1.5} ${ey - r - 2.6}" stroke="${v.furD}" stroke-width="2" stroke-linecap="round"/>`
      : v.cute ? '' : `<path d="M${ex - r - 1.5} ${ey - r - 1.2} Q${ex} ${ey - r - 2.4} ${ex + r + 1.5} ${ey - r - 1.6}" fill="none" stroke="${v.furD}" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  // vorderer Säbel: lang, leicht nach hinten gebogen, Schattenkante
  if (v.scar) s += `<path d="M-13 -12 L-20 -1 M-15 -12.5 L-14 -10 M-17.5 -8 L-16 -6.5 M-19.5 -4.5 L-18 -3" stroke="${v.belly}" stroke-width="1.5" stroke-linecap="round"/>`;
  const sl2 = v.broken ? sl * 0.45 : sl, tx = -22.4 + 1.5 * v.saber * (v.broken ? 0.5 : 1), ty = 4 + sl2;
  if (!sx && !sy) s += v.broken
    ? `<path d="M-25.5 4 C-25.8 7 -25.6 ${f(ty - 1)} -25.2 ${f(ty + 0.6)} L-23.6 ${f(ty - 1)} L-22.4 ${f(ty + 0.4)} L-21 ${f(ty - 0.8)} C-21 8 -20.8 6 -20.5 4 Z" fill="${v.tooth}"/>`
    : `<path d="M-25.5 4 C-26 10 -25 ${f(4 + sl * 0.8)} ${f(tx)} ${f(ty)} C${f(tx - 0.6)} ${f(4 + sl * 0.55)} -22 9 -20.5 4 Z" fill="${v.tooth}"/>`;
  if (sx || sy) s += fw(`<path d="M-25.5 4 C-26 10 -25 ${f(4 + sl * 0.8)} ${f(tx)} ${f(ty)} C${f(tx - 0.6)} ${f(4 + sl * 0.55)} -22 9 -20.5 4 Z" fill="${v.tooth}"/><path d="M-21 5 C-21.6 9 -21.8 ${f(4 + sl * 0.6)} ${f(tx)} ${f(ty)}" fill="none" stroke="${v.toothD}" stroke-width="1"/>`);
  else if (!v.broken) s += `<path d="M-21 5 C-21.6 9 -21.8 ${f(4 + sl * 0.6)} ${f(tx)} ${f(ty)}" fill="none" stroke="${v.toothD}" stroke-width="1"/>`;
  s += ear(false);
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Kopf von hinten (läuft vom Betrachter weg): Hinterkopf, beide Ohren mit dunkler Rückseite
function headBack(v, o) {
  const ear = (x, a) => `<g transform="translate(${x} -13) rotate(${f(a)})"><path d="M-5 1 L-3 -8 L4 0 Z" fill="${v.furD}"/><path d="M-3.5 -1 L-2.5 -6 L2 -0.5 Z" fill="${v.mark}" opacity="0.5"/></g>`;
  let s = ear(-12, -(o.ear || 0) * 0.5);
  s += `<path d="M6 -4 L1 -13 L-13 -16 L-25 -11 L-28 -3 L-24 5 L-6 7 L4 4 Z" fill="${v.fur}"/><path d="M4 -3 L0 -11 L-10 -13 L-6 -2 Z" fill="${v.furD}" opacity="0.4"/>`;
  s += ear(-1, o.ear || 0);
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head)})">${s}</g>`;
}

// Bein: vorn kräftig und gerade, hinten mit Sprunggelenk; runde Pfote. bend 0..1 (geduckt)
function leg(v, x, top, len, w, col, back, dx = 0, lift = 0, bend = 0) {
  // geduckt knickt das Vorderbein am Ellbogen nach hinten (Andre 11.12.2026: knickte nach vorn, falsch herum)
  const kx = x + dx * 0.5 + (back ? 4 + 7 * bend : -1 + 6 * bend), ky = -len * 0.5 - lift * 0.6;
  const fx = x + dx, fy = -lift, tw = back ? w * 1.4 : w;
  let s = `<polygon points="${f(x - tw / 2)},${f(-top)} ${f(x + tw / 2)},${f(-top)} ${f(kx + w * 0.38)},${f(ky)} ${f(fx + w * 0.36)},${f(fy - 4)} ${f(fx - w * 0.36)},${f(fy - 4)} ${f(kx - w * 0.38)},${f(ky)}" fill="${col}"/>`;
  s += `<path d="M${f(fx - w * 0.55 - 2)} ${f(fy)} Q${f(fx - w * 0.55 - 2)} ${f(fy - 5.5)} ${f(fx)} ${f(fy - 5.5)} Q${f(fx + w * 0.45)} ${f(fy - 5.5)} ${f(fx + w * 0.45)} ${f(fy)} Z" fill="${col}"/>`;
  s += `<path d="M${f(fx - w * 0.3 - 1)} ${f(fy)} l0 -2 M${f(fx - 0.5)} ${f(fy)} l0 -2" stroke="${v.mark}" stroke-width="0.8" opacity="0.6"/>`;
  return s;
}

// geschlossener weicher Pfad durch Punkte (Catmull-Rom)
function smoothPath(pts, P) {
  const n = pts.length, q = (i) => pts[(i + n) % n];
  let d = `M${P(...q(0))}`;
  for (let i = 0; i < n; i++) {
    const p0 = q(i - 1), p1 = q(i), p2 = q(i + 1), p3 = q(i + 2);
    d += ` C${P(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${P(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${P(...p2)}`;
  }
  return d + ' Z';
}
const shape = (v, pts, P) => v.smooth ? smoothPath(pts, P) : `M${pts.map((p) => P(...p)).join(' L')} Z`;

// schlanker Rumpf (G1/G2): tiefe Brust, hochgezogene Taille, Keule hinten im Rumpf, Rücken fast gerade
function bodyLean(v, P, B) {
  const TOP = [[-22, 38], [-6, 35], [10, 32], [30, 33], [42, 27]];
  let r = `<path d="${shape(v, [[-42, 14], [-35, 27], [-22, 38], [-6, 35], [10, 32], [30, 33], [42, 27], [46, 16], [43, 5], [33, -1], [22, 6], [16, 10], [4, 6], [-10, -4], [-24, -9], [-37, -2]], P)}" fill="${v.fur}"/>`;
  // Keule und Schulter
  r += `<path d="${shape(v, [[24, 9], [33, 1], [41, 6], [42, 18], [35, 25], [27, 19]], P)}" fill="${v.furD}" opacity="0.3"/>`;
  r += `<path d="${shape(v, [[-30, 30], [-16, 31], [-13, 16], [-24, 8], [-32, 18]], P)}" fill="${v.furL}" opacity="0.55"/>`;
  // Brust und Bauch hell
  r += `<path d="${shape(v, [[-37, -2], [-24, -9], [-10, -4], [4, 6], [16, 10], [13, 13], [2, 10], [-10, 2], [-24, -3], [-33, 3]], P)}" fill="${v.belly}"/>`;
  r += `<path d="${shape(v, [[-42, 14], [-37, -2], [-30, 2], [-35, 15]], P)}" fill="${v.belly}"/>`;
  const backY = (x) => { for (let i = 1; i < TOP.length; i++) if (x <= TOP[i][0]) { const [a, ay] = TOP[i - 1], [b2, by] = TOP[i]; return ay + (by - ay) * (x - a) / (b2 - a); } return TOP[TOP.length - 1][1]; };
  if (v.stripes) for (const x of [-10, -2, 6, 14, 22, 30]) { const y = backY(x) + 0.5, sl = v.smooth ? 7 : 9;
    r += v.smooth ? `<path d="M${P(x - 2, y)} Q${P(x, y - sl * 0.5)} ${P(x - 1.5, y - sl)} Q${P(x + 1, y - sl * 0.5)} ${P(x + 2, y)} Z" fill="${v.mark}" opacity="0.7"/>`
      : `<path d="M${P(x - 2, y)} L${P(x + 2, y)} L${P(x - 1, y - sl)} Z" fill="${v.mark}" opacity="0.85"/>`; }
  if (v.rosettes) for (const [x, y] of [[-20, 26], [-6, 24], [8, 22], [22, 24], [32, 18], [-14, 14], [0, 15], [14, 18], [-26, 18]])
    r += `<path d="M${P(x - 2.6, y)} L${P(x, y + 2.4)} L${P(x + 2.6, y)} L${P(x, y - 2.4)} Z" fill="none" stroke="${v.mark}" stroke-width="1.4" opacity="0.75"/><path d="M${P(x - 0.8, y)} L${P(x, y + 0.8)} L${P(x + 0.8, y)} L${P(x, y - 0.8)} Z" fill="${v.furD}"/>`;
  for (const [x, y] of [[-18, 26], [0, 24], [20, 26], [-16, 12], [34, 12]]) r += `<path d="M${P(x, y)} l-1.5 5" stroke="${v.furD}" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>`;
  return r;
}

function body(v, P, B) {
  if (v.lean) return bodyLean(v, P, B);
  const hp = v.hump || 0;
  let r = v.angular
    ? `<path d="M${P(-34, 2)} L${P(-40, 18)} L${P(-32, 31 + hp * 0.3)} L${P(-18, 35 + hp)} L${P(-4, 34 + hp * 0.6)} L${P(20, 28)} L${P(38, 25 - hp * 0.2)} L${P(45, 14)} L${P(40, 0)} L${P(-16, -3)} Z" fill="${v.fur}"/>`
    : `<path d="M${P(-34, 4)} C${P(-42, 18)} ${P(-32, 35)} ${P(-16, 35)} C${P(0, 34)} ${P(22, 28)} ${P(36, 25)} C${P(46, 22)} ${P(46, 4)} ${P(38, 0)} C${P(18, -5)} ${P(-14, -5)} ${P(-34, 4)} Z" fill="${v.fur}"/>`;
  // Hinterbacke, Schulter
  r += `<path d="M${P(20, 22)} C${P(30, 26)} ${P(42, 22)} ${P(42, 10)} C${P(40, 2)} ${P(28, 0)} ${P(22, 4)} C${P(28, 8)} ${P(28, 16)} ${P(20, 22)} Z" fill="${v.furD}" opacity="0.35"/>`;
  r += `<path d="M${P(-26, 32)} C${P(-14, 34)} ${P(-4, 30)} ${P(2, 26)} C${P(-8, 28)} ${P(-18, 30)} ${P(-26, 32)} Z" fill="${v.furL}" opacity="0.9"/>`;
  // Bauch und Brust hell
  r += `<path d="M${P(-30, 2)} C${P(-10, -4)} ${P(18, -4)} ${P(34, 0)} C${P(18, 3)} ${P(-10, 3)} ${P(-30, 2)} Z" fill="${v.belly}"/>`;
  r += `<path d="M${P(-34, 4)} C${P(-40, 14)} ${P(-37, 22)} ${P(-31, 25)} C${P(-33, 16)} ${P(-30, 8)} ${P(-25, 2)} Z" fill="${v.belly}"/>`;
  if (v.ruff) { let d = `M${P(-30, 2)}`; for (let i = 0; i <= 12; i++) { const x = -30 + 62 * i / 12; d += ` L${P(x, i % 2 ? -4 : 1)}`; } r += `<path d="${d} L${P(32, 3)} Z" fill="${v.belly}"/>`; }
  const TOP = [[-18, 35 + hp], [-4, 34 + hp * 0.6], [20, 28], [38, 25 - hp * 0.2]];
  const backY = (x) => { for (let i = 1; i < TOP.length; i++) if (x <= TOP[i][0]) { const [a, ay] = TOP[i - 1], [b2, by] = TOP[i]; return ay + (by - ay) * (x - a) / (b2 - a); } return TOP[TOP.length - 1][1]; };
  if (v.spots) for (const [x, y, rr] of [[-20, 24, 1.6], [-10, 27, 1.8], [0, 25, 1.7], [10, 23, 1.8], [20, 21, 1.6], [28, 18, 1.4], [-14, 17, 1.4], [-4, 18, 1.5], [6, 16, 1.5], [16, 14, 1.4], [26, 11, 1.2], [-2, 10, 1.1], [12, 8, 1.1]])
    r += `<circle cx="${f(x * B)}" cy="${P(x, y).split(' ')[1]}" r="${f(rr)}" fill="${v.furD}" opacity="0.5"/>`;
  if (v.stripes) for (const x of [-10, -2, 6, 14, 22, 30]) { const y = backY(x) + 0.5, sl = 9 * (v.stripeL || 1), sw = 2 * (v.stripeL ? 1.3 : 1);
    r += `<path d="M${P(x - sw, y)} L${P(x + sw, y)} L${P(x - 1 - (v.stripeL ? 3 : 0), y - sl)} Z" fill="${v.mark}" opacity="0.85"/>`; }
  if (v.rosettes) for (const [x, y] of [[-20, 26], [-8, 30], [4, 27], [16, 24], [28, 20], [-14, 16], [-2, 18], [10, 15], [22, 12], [2, 8], [-24, 12]])
    r += `<path d="M${P(x - 2.6, y)} L${P(x, y + 2.4)} L${P(x + 2.6, y)} L${P(x, y - 2.4)} Z" fill="none" stroke="${v.mark}" stroke-width="1.4" opacity="0.75"/><path d="M${P(x - 0.8, y)} L${P(x, y + 0.8)} L${P(x + 0.8, y)} L${P(x, y - 0.8)} Z" fill="${v.furD}"/>`;
  if (v.frost) for (const x of [-14, -6, 2, 10, 18, 26, 34]) { const y = backY(x); r += `<path d="M${P(x - 3, y + 0.5)} L${P(x + 3, y + 0.5)} L${P(x, y - 2.5)} Z" fill="#FFFFFF" opacity="0.9"/>`; }
  // Fellstriche
  for (const [x, y] of [[-22, 28], [-6, 30], [12, 26], [-14, 12], [4, 12]]) r += `<path d="M${P(x, y)} l-1.5 5" stroke="${v.furD}" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>`;
  return r;
}

// Hals mit Kopf (Ursprung am Halsansatz vorn oben am Rumpf); in pose: neck (Grad, + = Kopf hoch), v.neck0 Grundhaltung
function neck(v, o) {
  let n = v.angular
    ? `<path d="M12 -2 L4 -14 L-12 -15 L-17 4 L-6 13 L12 8 Z" fill="${v.fur}"/>`
    : `<path d="M12 -2 C6 -12 -4 -16 -12 -14 L-17 4 C-10 12 2 14 12 8 Z" fill="${v.fur}"/>`;
  n += `<path d="M-17 4 C-12 10 -2 13 8 10 C0 8 -10 6 -16 -2 Z" fill="${v.belly}" opacity="0.9"/>`;
  if (v.ruff) { let d = 'M-18 -6'; for (let i = 0; i <= 8; i++) { const t = i / 8; d += ` L${f(-18 + 22 * t + (i % 2 ? -2 : 0))} ${f(-6 + 20 * t + (i % 2 ? 6 : 0))}`; } n += `<path d="${d} L8 6 L-6 -4 Z" fill="${v.belly}"/>`; }
  n += `<g transform="translate(-10 -10)${o.turn ? ' scale(-1 1)' : ''}">${head(o.head || {})}</g>`;   // turn: schaut zurück (Kopf gespiegelt)
  return n;
}

// Schwanz: Stummel, oder (longTail) hängt herab und biegt sich am Ende hoch; ta Grad, + = hoch
function tail(v, ta, x, y) {
  if (v.longTail) return `<g transform="translate(${f(x + 3)} ${f(y - 4)}) rotate(${f(-ta)})"><path d="M-2 0 C7 1 11 9 11 18 C11 24 14 27 19 26" fill="none" stroke="${v.fur}" stroke-width="5" stroke-linecap="round"/><path d="M15.5 26.6 C17 27 18 26.8 19 26" fill="none" stroke="${v.mark}" stroke-width="5" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(-ta)})"><path d="M-2 0 Q5 1 8 7" fill="none" stroke="${v.fur}" stroke-width="6" stroke-linecap="round"/><path d="M7 5 L8 7" stroke="${v.mark}" stroke-width="6" stroke-linecap="round"/></g>`;
}

// o: legs {nf, nb, ff, fb: [dx, lift]} oder step, bob, crouch (0..1), neck, lean, tail (Grad, + = hoch), head {…}, shadow, lie
function pose(o = {}) {
  const v = V();
  if (o.lie) return lie(o);
  const B = v.body, cr = o.crouch || 0, L = 26 * v.leg, b = (o.bob || 0) + 9 * cr * (v.lean ? 1.6 : 1);   // lange Beine ducken sich tiefer
  const st = o.step || 0, lift = (k) => Math.max(0, k) * 4;
  const lgs = o.legs || { nf: [5 * st, lift(-st)], fb: [5 * st, lift(-st)], ff: [-5 * st, lift(st)], nb: [-5 * st, lift(st)] };
  let s = o.shadow === false ? '' : `<ellipse cx="2" cy="0" rx="${f(46 * B)}" ry="8" fill="${C.ink}" opacity="0.16"/>`;
  const legAt = (k, x, w, col, back) => leg(v, x * B, L + 6 - b, L - b, w, col, back, lgs[k][0], lgs[k][1], cr);
  // alle Beine hinter dem Rumpf (oben verdeckt, keine Kante am Bauch)
  s += v.lean
    ? legAt('ff', -20, 12, v.furD, false) + legAt('fb', 38, 9, v.furD, true) + legAt('nf', -28, 14, v.fur, false) + legAt('nb', 32, 11, v.fur, true)
    : legAt('ff', -20, 13, v.furD, false) + legAt('fb', 30, 10, v.furD, true) + legAt('nf', -28, 15, v.fur, false) + legAt('nb', 24, 12, v.fur, true);
  const y0 = -L + b;
  const P = (x, y) => `${f(x * B)} ${f(y0 - y)}`;
  let r = body(v, P, B);
  r += tail(v, o.tail || 0, 42 * B, y0 - 20);
  const ng = `<g transform="translate(${f(-30 * B)} ${f(y0 - (v.lean ? 27 : 24) - (v.hump || 0) * 0.3)}) rotate(${f((o.neck || 0) + (v.neck0 || 0))})">${neck(v, { ...o, head: { ...(o.head || {}), back: o.back, rot: ((o.head || {}).rot || 0) - (v.neck0 || 0) * 0.4 } })}</g>`;
  r = o.back ? ng + r : r + ng;
  s += `<g transform="rotate(${f(o.lean || 0)} 0 ${f(y0 - 20)})">${r}</g>`;
  return `<g transform="scale(${f(o.back ? -SIZE.v : SIZE.v)} ${f(SIZE.v)})">${s}</g>`;
}

// Dösen (auf dem Findling): liegt flach, Vorderpfoten nach vorn gestreckt, Kopf darauf, Augen zu; o.breath 0..1
function lie(o = {}) {
  const v = V(), B = v.body, br = o.breath || 0;
  const y0 = -2, P = (x, y) => `${f(x * B)} ${f(y0 - y * (0.72 + 0.02 * br))}`;
  let s = o.shadow === false ? '' : `<ellipse cx="0" cy="0" rx="${f(54 * B)}" ry="7" fill="${C.ink}" opacity="0.16"/>`;
  const paw = (x0, x1, y, col) => `<path d="M${f(x0)} ${f(y - 7)} L${f(x1 + 3)} ${f(y - 7)} Q${f(x1 - 2)} ${f(y - 7)} ${f(x1 - 2)} ${f(y)} L${f(x0)} ${f(y)} Z" fill="${col}"/>`;
  s += paw(-26 * B, -52 * B, -2, v.furD);                       // ferne Vorderpfote
  let r = body(v, P, B);
  r += v.longTail ? tail(v, 40 + (o.tail || 0), 40 * B, y0 - 6) : tail(v, 60 - (o.tail || 0), 42 * B, y0 - 12);
  // eingezogenes Hinterbein: dicke Keule, Pfote vorn unter dem Bauch
  r += `<ellipse cx="${f(26 * B)}" cy="${f(y0 - 10)}" rx="15" ry="11" fill="${v.fur}"/><path d="M${f(14 * B)} ${f(y0 - 2)} C${f(22 * B)} ${f(y0 - 18)} ${f(38 * B)} ${f(y0 - 16)} ${f(40 * B)} ${f(y0 - 6)}" fill="none" stroke="${v.furD}" stroke-width="1.4" opacity="0.6"/>`;
  r += paw(16 * B, 2 * B, 0, v.fur);
  s += r;
  s += `<g transform="translate(${f(-28 * B)} ${f(y0 - 16 - (v.tallHead || 0) * 1.2 - br * 0.6)}) rotate(${f(-22 + (v.tallHead ? 8 : 0) + (o.lift || 0))})">${neck(v, { head: { eye: 'closed', rot: 8, ear: 10, ...(o.head || {}) } })}</g>`;
  s += paw(-22 * B, -48 * B, 0, v.fur);                          // nahe Vorderpfote vor dem Kinn
  return `<g transform="scale(${f(SIZE.v)})">${s}</g>`;
}

// ---------- Bewegungen (p = 0..1, Bilder je Bewegung in smilodon-animation.cjs N) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const gait = (p, A, Hh) => { const l2 = (q) => [A * Math.cos(TAU * p + q), Hh * Math.max(0, Math.sin(TAU * p + q))];
  return { nf: l2(0), fb: l2(0), ff: l2(Math.PI), nb: l2(Math.PI) }; };
const STAND = { nf: [0, 0], nb: [0, 0], ff: [0, 0], fb: [0, 0] };
const WALK_A = 7, STALK_A = 4, SULK_A = 5, RUN_A = 12;
// Stehen (48): atmet, Schwanz zuckt, ein Ohr zuckt, blinzelt, schaut kurz umher
function idleO(p) {
  const br = Math.sin(TAU * p), look = bump(p, 0.4, 0.7);
  return { legs: STAND, bob: 0.4 * br, neck: 1.5 * br + 4 * look, tail: 6 * Math.sin(TAU * p) + 18 * bump(p, 0.15, 0.25),
    head: { rot: -3 * look, earN: 25 * bump(p, 0.55, 0.6), eye: p > 0.82 && p < 0.86 ? 'closed' : 'open' } };
}
// Laufen (12): schwer, Kopf tief, Schultern rollen
function walkO(p) { return { legs: gait(p, WALK_A, 4), bob: Math.abs(Math.sin(TAU * p)), lean: 0.8 * Math.sin(TAU * p), neck: 1.5 * Math.sin(TAU * p * 2), tail: 6 * Math.sin(TAU * p) }; }
// Pirschen (12): tief geduckt, langsame Schritte, Kopf vorn, starrt
function stalkO(p) { return { legs: gait(p, STALK_A, 2.5), crouch: 1, neck: -14 + Math.sin(TAU * p * 2), tail: -10 + 4 * Math.sin(TAU * p), head: { rot: 10, ear: -10 } }; }
// Lauern (48): flach am Boden, Blick starr nach vorn, nur die Schwanzspitze zuckt; Hinterteil wippt einmal
function lurkO(p) {
  const fl = bump(p, 0.1, 0.45) * Math.sin(TAU * p * 8);
  return { legs: { ...STAND, nf: [-3, 0], ff: [-3, 0] }, crouch: 1.35, bob: 0.3 * Math.sin(TAU * p), lean: -1.2 * bump(p, 0.6, 0.8), neck: -16, tail: -14 + 14 * fl,
    head: { rot: 12, ear: -12, eye: 'open' } };
}
// Ohr nach hinten (12, einmal, letztes Bild bleibt): hört Ivy hinter sich
// Lauern, Kopf hoch über die Schulter zurück (48, Schleife; Andre 27. Dezember 2026, Entwurf B in smilodon-kopfdrehen.png)
function lurkLookO(p) { return { ...lurkO(p), neck: 4, turn: true, head: { rot: 0, ear: -6, eye: p > 0.5 && p < 0.54 ? 'closed' : 'open' } }; }
function lurkEarO(p) { return { ...lurkO(0), head: { rot: 12, ear: -12, earN: 70 * ramp(p, 0, 0.6), eye: 'open' } }; }
// Dösen (48): atmet langsam, Ohr zuckt, Schwanzspitze
function dozeO(p) { return { lie: true, breath: 0.5 + 0.5 * Math.sin(TAU * p), tail: 8 * bump(p, 0.2, 0.35), head: { ear: 10 + 25 * bump(p, 0.62, 0.68) } }; }
// Fauchen (24, einmal, letztes Bild bleibt): duckt sich zurück, Ohren an, Maul auf, bebt
function hissO(p) {
  const up = ramp(p, 0, 0.3), tr = p > 0.4 ? 0.6 * Math.sin(TAU * p * 6) : 0;
  return { legs: { ...STAND, nf: [-3 * up, 0], nb: [3 * up, 0] }, crouch: 0.35 * up, lean: 3 * up + tr * 0.3, neck: 6 * up, tail: -20 * up,
    head: { mouth: ramp(p, 0.15, 0.4), ear: 60 * up, eye: up > 0.3 ? 'angry' : 'open', rot: -8 * up } };
}
// Sprung auf die Beute (24, einmal): Hinterteil wippt, Sprung nach vorn, Landung
function pounceO(p) {
  const wind = 1 - ramp(p, 0.3, 0.4), jump = bump(p, 0.35, 0.75), land = ramp(p, 0.7, 0.85) * (1 - ramp(p, 0.9, 1));
  const w = p < 0.32 ? Math.sin(TAU * p * 6) : 0;
  return { legs: { nf: [-10 * jump, 16 * jump], ff: [-12 * jump, 18 * jump], nb: [10 * jump, 12 * jump + 1.5 * Math.max(0, w)], fb: [12 * jump, 10 * jump + 1.5 * Math.max(0, -w)] },
    crouch: 1.3 * wind + 0.6 * land, bob: -16 * jump, lean: -6 * jump + 4 * land, neck: -14 * wind + 6 * jump, tail: -14 * wind + 25 * jump,
    head: { rot: 10 * wind, mouth: 0.6 * jump, ear: -10 + 30 * jump } };
}
// Beleidigt wegtrotten (12): Kopf tief, Schwanz hängt, Augen halb zu, Ohren seitlich
function sulkO(p) { return { legs: gait(p, SULK_A, 3), bob: Math.abs(Math.sin(TAU * p)), neck: -12, tail: -35, head: { eye: 'half', ear: 25, rot: 4 } }; }
// Weglaufen (8): Galopp, Vorder- und Hinterbeine paarweise, Ohren zurück
function runO(p) {
  const l2 = (q, A, Hh) => [A * Math.cos(TAU * p + q), Hh * Math.max(0, Math.sin(TAU * p + q))];
  return { legs: { nf: l2(0, RUN_A, 8), ff: l2(0.5, RUN_A, 8), nb: l2(Math.PI, RUN_A, 7), fb: l2(Math.PI + 0.5, RUN_A, 7) },
    bob: -2 + 3 * Math.abs(Math.sin(TAU * p)), lean: -2 * Math.sin(TAU * p), neck: -4, tail: 15, head: { ear: 35 } };
}
// Freude beim Fang (24): kleine Hopser, Schwanz hoch, Augen fröhlich
function joyO(p) {
  const h = Math.abs(Math.sin(TAU * p * 2));
  return { legs: { nf: [-2, 5 * h], ff: [-2, 5 * h], nb: [2, 2 * h], fb: [2, 2 * h] }, bob: -4 * h, lean: 2 * h, neck: 6 * h, tail: 30 + 15 * Math.sin(TAU * p * 4),
    head: { rot: 4 * Math.sin(TAU * p * 2), ear: -10, eye: 'happy' } };
}
const Fn = (fn, extra = {}) => (p = 0) => pose({ ...fn(p), ...extra });
const ANIM = {
  idle: Fn(idleO), idleBack: Fn(idleO, { back: true }), walk: Fn(walkO), walkBack: Fn(walkO, { back: true }),
  stalk: Fn(stalkO), lurk: Fn(lurkO), lurkLook: Fn(lurkLookO), lurkEar: Fn(lurkEarO), doze: Fn(dozeO), hiss: Fn(hissO), pounce: Fn(pounceO),
  sulk: Fn(sulkO), sulkBack: Fn(sulkO, { back: true }), run: Fn(runO), runBack: Fn(runO, { back: true }), joy: Fn(joyO),
};
// Weg pro Zyklus (für die Bildrate): ein Fuß gleitet in der halben Runde 2·A zurück
const TRAVEL = 4 * WALK_A * SIZE.v, TRAVEL_STALK = 4 * STALK_A * SIZE.v, TRAVEL_SULK = 4 * SULK_A * SIZE.v, TRAVEL_RUN = 4 * RUN_A * SIZE.v;
// Standbilder für die Entwurfsblätter
const still = { stalk: () => ANIM.stalk(0.3), hiss: () => ANIM.hiss(1), doze: () => ANIM.doze(0), walk: () => ANIM.walk(0.25) };

module.exports = { VARIANTS, VARIANT, LOOK, SIZE, RARE, TRAVEL, TRAVEL_STALK, TRAVEL_SULK, TRAVEL_RUN, RUN_TRAVEL: TRAVEL_RUN, setLook, pose, head, lie, ...ANIM,
  stalk0: still.stalk, hiss0: still.hiss, doze0: still.doze, icon: () => pose({ shadow: false }), CELL: { CW: 200, CH: 150, FX: 110, FY: 125 },
  // gemessen über alle Bilder und Varianten (tools/measure-svg.cjs), ~3 Rand
  CELLS: {   // neu gemessen 17. Dezember 2026 (Aussehen T1, mit seltenen Varianten)
    idle: { CW: 156, CH: 112, FX: 82, FY: 101 }, idleBack: { CW: 150, CH: 111, FX: 74, FY: 100 },
    walk: { CW: 150, CH: 111, FX: 82, FY: 100 }, walkBack: { CW: 145, CH: 110, FX: 69, FY: 99 },
    stalk: { CW: 160, CH: 104, FX: 95, FY: 93 }, lurk: { CW: 163, CH: 102, FX: 98, FY: 91 }, lurkLook: { CW: 163, CH: 114, FX: 98, FY: 103 }, lurkEar: { CW: 162, CH: 101, FX: 98, FY: 90 },
    doze: { CW: 167, CH: 90, FX: 91, FY: 71 }, hiss: { CW: 152, CH: 114, FX: 86, FY: 103 }, pounce: { CW: 172, CH: 138, FX: 95, FY: 127 },
    sulk: { CW: 152, CH: 116, FX: 90, FY: 105 }, sulkBack: { CW: 144, CH: 115, FX: 62, FY: 104 },
    run: { CW: 158, CH: 115, FX: 85, FY: 104 }, runBack: { CW: 152, CH: 115, FX: 73, FY: 104 }, joy: { CW: 165, CH: 123, FX: 85, FY: 112 } } };
