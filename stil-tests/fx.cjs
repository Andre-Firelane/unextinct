// Effekte und Aufzug für die Fang-Szene, im selben flachen Stil.
const { C } = require('./chars.cjs');
const { TAU, f } = require('./rig.cjs');

const SOUND_BLUE = '#4C5D72';   // Ruf des Dodos (seine Farbe)
const SOUND_TEAL = '#2E7C74';   // Ruf-Rekorder (ihre Farbe)
const LIGHT_TEAL = '#8FD3CC';

// Schallbögen, die nach links wandern (Quelle bei 0,0): drei Bögen, versetzt
function arcsOf(col) {
  return (p) => {
    let s = '';
    for (let i = 0; i < 3; i++) {
      const t = (p + i / 3) % 1;
      const x = -6 - 34 * t, r = 5 + 7 * t, op = Math.min(1, 3 * (1 - t)) * Math.min(1, t * 6);
      s += `<path d="M${f(x + r * 0.45)} ${f(-r)} Q${f(x - r * 0.55)} 0 ${f(x + r * 0.45)} ${f(r)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" opacity="${f(op)}"/>`;
    }
    return s;
  };
}
// Wellen aus der Antenne: flache Ringe, die sich ausbreiten
function rings(p) {
  let s = '';
  for (let i = 0; i < 2; i++) {
    const t = (p + i / 2) % 1, r = 3 + 20 * t, op = (1 - t) * Math.min(1, t * 5);
    s += `<ellipse cx="0" cy="0" rx="${f(r)}" ry="${f(r * 0.62)}" fill="none" stroke="${SOUND_TEAL}" stroke-width="2" opacity="${f(op)}"/>`;
  }
  return s;
}
// Note in Sprechblase: springt auf, schwebt, verblasst (einmal)
function noteOf(col, double) {
  return (p) => {
    const pop = p < 0.2 ? 1.25 * Math.sin(Math.PI / 2 * p / 0.2) : p < 0.3 ? 1.25 - 0.25 * (p - 0.2) / 0.1 : 1;
    const y = -10 * p, op = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1;
    const glyph = double
      ? `<path d="M-3.6 3 L-3.6 -5 L3.6 -6.6 L3.6 1.6" fill="none" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-3.6 -5 L3.6 -6.6 L3.6 -4.6 L-3.6 -3 Z" fill="${col}"/><ellipse cx="-5" cy="3.2" rx="2.1" ry="1.6" fill="${col}"/><ellipse cx="2.2" cy="1.8" rx="2.1" ry="1.6" fill="${col}"/>`
      : `<path d="M1.2 2.6 L1.2 -6 Q4 -5 4.4 -2.4" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="-0.6" cy="2.8" rx="2.3" ry="1.8" fill="${col}"/>`;
    return `<g transform="translate(0 ${f(y)}) scale(${f(pop)})" opacity="${f(op)}">
      <path d="M-3 9 L0 13.5 L3 9 Z" fill="${C.cream}"/>
      <circle cx="0" cy="0" r="10.5" fill="${C.cream}"/>${glyph}</g>`;
  };
}
// Fortschrittsring beim Aufnehmen (0..1 über die Bilder)
function progressOf(col) { return (p) => progressRing(p, col); }
function progress(p) { return progressRing(p, SOUND_BLUE); }
function progressRing(p, dotCol) {
  const r = 7, a0 = -Math.PI / 2, a1 = a0 + TAU * Math.min(p, 0.999);
  const large = p > 0.5 ? 1 : 0;
  const x1 = r * Math.cos(a1), y1 = r * Math.sin(a1);
  const arc = p > 0.01 ? `<path d="M0 ${-r} A${r} ${r} 0 ${large} 1 ${f(x1)} ${f(y1)}" fill="none" stroke="${SOUND_TEAL}" stroke-width="3" stroke-linecap="round"/>` : '';
  return `<circle cx="0" cy="0" r="${r}" fill="none" stroke="${C.cream}" stroke-width="3.6" opacity="0.95"/>${arc}
    <circle cx="0" cy="0" r="2.2" fill="${dotCol}"/>`;
}

// ---- Aufzug: Holzplattform an vier Seilen. Ursprung = Mitte der Plattform-Oberseite ----
const W = 66, H = 33, T = 6, RAIL = 13, ROPE_TOP = -420;
const WOOD = '#C99256', WOOD_L = '#DDAA6C', WOOD_D = '#A06A36', WOOD_DD = '#8A5A2E', ROPE = '#E3D6BC';
const pt = { b: [0, -H], r: [W, 0], f: [0, H], l: [-W, 0] };
const rope = (c) => `<path d="M${c[0]} ${c[1] - RAIL} L${f(c[0] * 0.55)} ${ROPE_TOP}" stroke="${ROPE}" stroke-width="1.6"/>`;
const post = (c, col = WOOD_D) => `<rect x="${f(c[0] - 1.6)}" y="${f(c[1] - RAIL - 1)}" width="3.2" height="${RAIL + 1}" fill="${col}"/>`;
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Reling: zwei Holme (oben, halbe Höhe) entlang einer Punktfolge
const rails = (...pts) => {
  const d = (h) => 'M' + pts.map((q) => `${f(q[0])} ${f(q[1] - h)}`).join(' L');
  return `<path d="${d(RAIL)}" fill="none" stroke="${WOOD_D}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${d(RAIL * 0.5)}" fill="none" stroke="${WOOD_D}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`;
};
// Tor mit Rampe vorn links (zur Insel hin): Lücke in der Reling zwischen GATE[0] und GATE[1]
const GATE = [lerp2(pt.l, pt.f, 0.3), lerp2(pt.l, pt.f, 0.75)];
const OUT = [-26, 13];                 // nach außen (vorn links), so weit reicht die Rampe auf den Boden
function liftBack() {
  let planks = '';
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const a = lerp2(pt.l, pt.b, t), b = lerp2(pt.f, pt.r, t);
    planks += `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}" stroke="${WOOD_D}" stroke-width="0.9" opacity="0.55"/>`;
  }
  const mid = (a, b) => lerp2(a, b, 0.5);
  return `
  ${rope(pt.b)}${rope(pt.l)}${rope(pt.r)}
  <path d="M${pt.r[0]} 0 L0 ${H} L0 ${H + T} L${pt.r[0]} ${T} Z" fill="${WOOD_DD}"/>
  <path d="M${pt.l[0]} 0 L0 ${H} L0 ${H + T} L${pt.l[0]} ${T} Z" fill="${WOOD_D}"/>
  <path d="M0 ${-H} L${W} 0 L0 ${H} L${-W} 0 Z" fill="${WOOD}"/>
  <path d="M0 ${-H} L${W} 0 L${W * 0.86} 0.9 L0 ${-H + 1.6} L${-W * 0.86} 0.9 L${-W} 0 Z" fill="${WOOD_L}"/>
  ${planks}
  ${post(pt.l)}${post(mid(pt.l, pt.b))}${post(pt.b, WOOD_DD)}${post(mid(pt.b, pt.r), WOOD_DD)}${post(pt.r, WOOD_DD)}
  ${rails(pt.l, pt.b, pt.r)}`;
}
function liftFront() {
  const mid = lerp2(pt.f, pt.r, 0.5);
  return `
  ${rope(pt.f)}
  ${post(GATE[0])}${post(GATE[1])}${post(pt.f)}${post(mid, WOOD_DD)}
  ${rails(pt.l, GATE[0])}${rails(GATE[1], pt.f, pt.r)}`;
}
// Rampe: p = 0 hochgeklappt (Tor zu) … 1 auf dem Boden (Tor offen). Scharnier an der Plattformkante.
function liftRamp(p) {
  const k = Math.min(1, p * 12 / 11);
  const a = k * Math.PI / 2;
  const tip = [OUT[0] * Math.sin(a), -RAIL * Math.cos(a) + (OUT[1] + T) * Math.sin(a)];
  const [g1, g2] = GATE;
  const q1 = [g1[0] + tip[0], g1[1] + tip[1]], q2 = [g2[0] + tip[0], g2[1] + tip[1]];
  let lines = '';
  for (let i = 1; i < 4; i++) {
    const t = i / 4, u = lerp2(g1, q1, t), v = lerp2(g2, q2, t);
    lines += `<path d="M${f(u[0])} ${f(u[1])} L${f(v[0])} ${f(v[1])}" stroke="${WOOD_D}" stroke-width="0.9" opacity="0.6"/>`;
  }
  const face = k < 0.5 ? WOOD_D : WOOD;            // hochgeklappt sieht man die Unterseite
  return `<path d="M${f(g1[0])} ${f(g1[1])} L${f(g2[0])} ${f(g2[1])} L${f(q2[0])} ${f(q2[1])} L${f(q1[0])} ${f(q1[1])} Z" fill="${face}"/>
    <path d="M${f(g2[0])} ${f(g2[1])} L${f(q2[0])} ${f(q2[1])} L${f(q2[0])} ${f(q2[1] + 2)} L${f(g2[0])} ${f(g2[1] + 2)} Z" fill="${WOOD_DD}"/>
    ${lines}`;
}
function liftShadow() {
  return `<path d="M0 ${-H} L${W} 0 L0 ${H} L${-W} 0 Z" fill="${C.ink}" opacity="0.18"/>`;
}

// Frucht am Boden (Ursprung = Bodenpunkt): 0 ganz, 1 und 2 angefressen, 3 nur noch der Stiel mit Blatt
const FRUIT = '#E9876D', FRUIT_L = '#F2A285', FRUIT_D = '#C96B53', LEAF = '#4E9A7E';
function fruit(p) {
  const k = Math.round(p * 4);
  const sh = `<ellipse cx="0" cy="0" rx="${7 - k}" ry="2.4" fill="${C.ink}" opacity="0.16"/>`;
  if (k >= 3) return sh + `<path d="M-1 -1 L1 -1 L0.6 -4 Z" fill="${C.ink}" opacity="0.5"/><path d="M0.5 -3 C3 -5 5 -4 6 -2 C4 -2 2 -2 0.5 -3 Z" fill="${LEAF}"/>`;
  const bite = k === 0 ? '' : k === 1
    ? `<path d="M2 -12 C6 -11 7 -7 6 -4 C3 -6 1 -9 2 -12 Z" fill="#F7EEDC"/>`
    : `<path d="M-2 -12 C6 -12 8 -6 5 -2 C1 -4 -3 -8 -2 -12 Z" fill="#F7EEDC"/>`;
  return sh + `<path d="M-6 -6 C-6 -10 -3 -12 0 -12 C4 -12 6.5 -9 6.5 -6 C6.5 -2 3.5 0 0 0 C-3.5 0 -6 -2 -6 -6 Z" fill="${FRUIT}"/>
    <path d="M-6 -6 C-6 -10 -3 -12 0 -12 C-2 -10 -3 -7 -2.5 -3 C-4.5 -3.5 -6 -4.5 -6 -6 Z" fill="${FRUIT_L}"/>
    <path d="M6.5 -6 C6.5 -2 3.5 0 0 0 C3 -2 4.5 -4 4.5 -8 C5.8 -7.8 6.5 -7 6.5 -6 Z" fill="${FRUIT_D}"/>
    ${bite}
    <path d="M0 -12 L0.8 -15" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M0.6 -14 C3 -17 6 -16 7 -14 C4.5 -13.4 2.5 -13.4 0.6 -14 Z" fill="${LEAF}"/>`;
}

// Grasbüschel am Boden (Futter in der Steppe, plan.md 6d.1; Ursprung = Bodenpunkt): 0 ganz, 1 und 2 abgerupft, 3 nur noch Stoppeln
const STRAW = '#D9C27A', STRAW_L = '#EAD898', STRAW_D = '#B49A52', STRAW_G = '#9DAE5E', BAND = '#B5523B';
function grass(p) {
  const k = Math.round(p * 4), sh = `<ellipse cx="0" cy="0" rx="${8 - k}" ry="2.6" fill="${C.ink}" opacity="0.16"/>`;
  const hs = [1, 0.7, 0.42, 0.16][Math.min(3, k)];
  const blade = (x, lean, h, col) => `<path d="M${x - 1.3} 0 L${x + 1.3} 0 L${x + lean} ${-h} Z" fill="${col}"/>`;
  let b = '';
  [[-4.5, -5, 12, STRAW_D], [-2.5, -2.5, 15, STRAW], [0, 0.5, 17, STRAW_L], [2.5, 3, 15, STRAW], [4.5, 5.5, 12, STRAW_G], [-1, -1, 13, STRAW_G], [1.5, 2, 13, STRAW_D]]
    .forEach(([x, l, h, c]) => { b += blade(x, l * hs, h * hs, c); });
  return sh + b + (k < 3 ? `<path d="M-3.6 ${-4.5} L3.8 ${-4.5} L3.4 ${-2.6} L-3.2 ${-2.6} Z" fill="${BAND}"/>` : '');
}
// Farbe jeder Art für Rufbögen, Note „Ruf gespeichert“ und den Punkt im Aufnahme-Ring
const SOUND_TORT = '#7A6448';
const SOUND_SKINK = '#8B6238';
const SOUND_BAT = '#A8743E';
const SOUND_RAIL = '#B5523B';
const SOUND_LEMUR = '#D98A2B';
const SOUND_HIPPO = '#B5707E';
const SOUND_RHINO = '#7C7A3A';     // Wollnashorn (Oliv: Lila und Brauntöne sind schon vergeben)
const SOUND_AUK = '#2C6E6A';      // Riesenalk (dunkles Meergrün)
const SOUND_DEER = '#4E7A3E';     // Riesenhirsch (Waldgrün)
const SOUND_CAT = '#3E4A7A';      // Säbelzahnkatze (Indigo)
const SOUND_DUCK = '#2F6FB0';     // Labradorente (Saphirblau)
const SOUND_PIKA = '#C07A3A';     // Riesenpfeifhase (Heubraun)
const SOUND_TER = '#A33C52';      // Teratorn (Beerenrot)
const SOUND_MAMMOTH = '#3F86A8';   // Mammut (Eisblau: Brauntöne sind schon vergeben)
const SOUND_PARROT = '#8E5BA6';   // Breitschnabelpapagei (lila: grau-blau und rot sind schon vergeben)
const fx = {
  arcsBlue: arcsOf(SOUND_BLUE), arcsTeal: arcsOf(SOUND_TEAL), rings,
  noteBlue: noteOf(SOUND_BLUE, false), noteTeal: noteOf(SOUND_TEAL, true),
  progress, liftBack, liftFront, liftShadow, liftRamp, fruit,
  arcsTort: arcsOf(SOUND_TORT), noteTort: noteOf(SOUND_TORT, false), progressTort: progressOf(SOUND_TORT),
  arcsSkink: arcsOf(SOUND_SKINK), noteSkink: noteOf(SOUND_SKINK, false), progressSkink: progressOf(SOUND_SKINK),
  arcsBat: arcsOf(SOUND_BAT), noteBat: noteOf(SOUND_BAT, false), progressBat: progressOf(SOUND_BAT),
  arcsRail: arcsOf(SOUND_RAIL), noteRail: noteOf(SOUND_RAIL, false), progressRail: progressOf(SOUND_RAIL),
  arcsLemur: arcsOf(SOUND_LEMUR), noteLemur: noteOf(SOUND_LEMUR, false), progressLemur: progressOf(SOUND_LEMUR),
  arcsHippo: arcsOf(SOUND_HIPPO), noteHippo: noteOf(SOUND_HIPPO, false), progressHippo: progressOf(SOUND_HIPPO),
  arcsParrot: arcsOf(SOUND_PARROT), noteParrot: noteOf(SOUND_PARROT, false), progressParrot: progressOf(SOUND_PARROT),
  arcsMammoth: arcsOf(SOUND_MAMMOTH), noteMammoth: noteOf(SOUND_MAMMOTH, false), progressMammoth: progressOf(SOUND_MAMMOTH),
  arcsRhino: arcsOf(SOUND_RHINO), noteRhino: noteOf(SOUND_RHINO, false), progressRhino: progressOf(SOUND_RHINO),
  arcsAuk: arcsOf(SOUND_AUK), noteAuk: noteOf(SOUND_AUK, false), progressAuk: progressOf(SOUND_AUK),
  arcsDeer: arcsOf(SOUND_DEER), noteDeer: noteOf(SOUND_DEER, false), progressDeer: progressOf(SOUND_DEER),
  arcsCat: arcsOf(SOUND_CAT), noteCat: noteOf(SOUND_CAT, false), progressCat: progressOf(SOUND_CAT),
  arcsDuck: arcsOf(SOUND_DUCK), noteDuck: noteOf(SOUND_DUCK, false), progressDuck: progressOf(SOUND_DUCK),
  arcsPika: arcsOf(SOUND_PIKA), notePika: noteOf(SOUND_PIKA, false), progressPika: progressOf(SOUND_PIKA),
  arcsTer: arcsOf(SOUND_TER), noteTer: noteOf(SOUND_TER, false), progressTer: progressOf(SOUND_TER),
};
// Futterblase über einem Tier, das Futter entdeckt hat (Dodo, Makak): helle Sprechblase mit Frucht, Spitze unten links
function bubbleFood() {
  return `<path d="M3 -8 L-1 -1 L9 -8 Z" fill="#2E7C74" opacity="0.55" transform="translate(2 2)"/>
    <path d="M2 -9 L16 -31 L30 -30 L33 -14 L22 -8 L9 -8 Z" fill="#2E7C74" opacity="0.55" transform="translate(2 2)"/>
    <path d="M3 -9 L0 0 L10 -8 Z" fill="#FBF3E4"/>
    <path d="M2 -10 L4 -27 L16 -32 L30 -30 L33 -15 L22 -8 L9 -8 Z" fill="#FBF3E4"/>
    <g transform="translate(18 -13) scale(0.95)">${fruit(0).replace(/<ellipse[^>]*\/>/, '')}</g>`;
}
fx.bubbleFood = bubbleFood;
fx.grassFood = grass;   // nicht mehr im Spiel (Andre, 29. Dezember 2026: hob sich kaum vom Boden ab), nur noch für futter-varianten.cjs
// Rübe (Eiszeit) und Beerenzweig (Australien), Entwürfe B und C aus futter-varianten.cjs; je 4 Stufen wie die Frucht: ganz,
// angebissen, halb, Rest. Ursprung = Bodenpunkt
const lf = (x, y, r, l, c, w = 2.6) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 Q${-w} ${-l * 0.55} 0 ${-l} Q${w} ${-l * 0.55} 0 0 Z" fill="${c}"/>`;
const GR = '#4E9A7E', GRD = '#2E7C74', GRL = '#8DBB6A';
const shade = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="2.6" fill="${C.ink}" opacity="0.18"/>`;
function beet(p) {
  const k = Math.round(p * 4);
  if (k >= 3) return shade(5) + lf(-1, -1.5, -66, 8, GRD) + lf(1, -1.5, 58, 8, GR) + `<path d="M-3 -1.4 Q0 -4.4 3 -1.4 Q0 0.4 -3 -1.4 Z" fill="#A8527E"/>`;
  const bite = k === 0 ? '' : k === 1 ? '<path d="M7.8 -10 C4.4 -9.4 3.4 -6.6 4.6 -3.4 L6.4 -3 L8.2 -6 Z" fill="#E3C9D6"/>' : '<path d="M8 -11.6 C2.4 -12 -0.6 -8 1.2 -3.8 Q1.6 -1.4 1.4 0.4 L7 -3 Z" fill="#E3C9D6"/>';
  return `${shade(8 - k)}${lf(0, -11, -32, 9.5, GRD)}${k < 2 ? lf(0, -11, 30, 9.5, GR) : ''}${lf(0, -11, -2, 11.5, GRL)}
    <path d="M-7.4 -7 C-7.4 -11 -4 -12.6 0 -12.6 C4 -12.6 7.4 -11 7.4 -7 C7.4 -2.6 3.4 -0.4 0.6 0.8 C-3.4 -0.4 -7.4 -2.6 -7.4 -7 Z" fill="#F7EEDC"/>
    <path d="M-7.4 -7 C-7.4 -11 -4 -12.6 0 -12.6 C4 -12.6 7.4 -11 7.4 -7 Q4 -5 0 -6.2 Q-4 -7.4 -7.4 -7 Z" fill="#A8527E"/><path d="M-5.4 -8.6 Q-4.4 -11 -1.4 -11.4" stroke="#D07FA6" stroke-width="1.3" fill="none" stroke-linecap="round"/>${bite}`;
}
function berries(p) {
  const k = Math.round(p * 4), ball = ([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.3" fill="${c}"/><circle cx="${x - 1}" cy="${y - 1.1}" r="0.9" fill="#fff" opacity="0.7"/>`;
  const all = [[-5, -3, '#7C3F86'], [5, -3, '#7C3F86'], [0, -2.6, '#A9529E'], [-2.6, -7.6, '#A9529E'], [2.8, -7.6, '#8E468F']];
  const show = [[0, 1, 2, 3, 4], [0, 2, 3, 1], [0, 2], []][Math.min(3, k)], y = [0, 0, 3, 6][Math.min(3, k)];
  return shade(9 - k) + lf(-2, -8 + y, -62, 10, GRD, 3) + lf(2, -8 + y, 58, 10, GR, 3) + (k < 3 ? lf(0, -9 + y, 4, 9, GRL, 3) : '') + show.map((i) => ball(all[i])).join('');
}
fx.beetFood = beet; fx.berryFood = berries;
const inBubble = (s) => bubbleFood().replace(/<g transform="translate\(18 -13\) scale\(0.95\)">[\s\S]*<\/g>$/, `<g transform="translate(18 -12) scale(0.84)">${s.replace(/<ellipse[^>]*\/>/, '')}</g>`);
fx.bubbleBeet = () => inBubble(beet(0)).replace("#F7EEDC", "#E0CDA8"); fx.bubbleBerry = () => inBubble(berries(0));
// Trockenfisch am Boden (Futter in der Bärenhöhle: lockt die Katze, das Junge frisst ihn auch; Ursprung = Bodenpunkt)
fx.fishFood = () => `<ellipse cx="0" cy="0" rx="9" ry="2.4" fill="${C.ink}" opacity="0.16"/>
    <g transform="translate(0 -3.2) rotate(-8)">
    <path d="M-7 0 C-4 -3.6 4 -3.8 7 0 C4 3.6 -4 3.4 -7 0 Z" fill="#B98A5A"/>
    <path d="M-6 -0.6 L-11 -4 L-10 0 L-11 4 Z" fill="#9A6E44"/>
    <path d="M-4 -1.2 C-1 -2.8 2.5 -2.6 5 -0.6" fill="none" stroke="#DDBB8A" stroke-width="1"/>
    <path d="M-2 1.6 L-1.2 -1 M0.6 1.8 L1.4 -1.2 M3 1.4 L3.6 -0.8" stroke="#8A5F3A" stroke-width="0.7" opacity="0.7"/>
    <circle cx="4.6" cy="-0.6" r="0.8" fill="#2C3A44"/></g>`;
// Futterblase mit Gras (Steppe)
// Riesenalk bettelt um Fisch (src/auk.js)
fx.bubbleFish = () => bubbleFood().replace(/<g transform="translate\(18 -13\) scale\(0.95\)">[\s\S]*<\/g>$/, `<g transform="translate(19 -13) rotate(-12)"><path d="M-9 0 C-6 -4 4 -4.2 7 0 C4 4.2 -6 4 -9 0 Z" fill="#7FA7BC"/><path d="M-8 0 L-13 -4 L-12 0 L-13 4 Z" fill="#5E8AA0"/><path d="M-5 -1.2 C-1 -3 3 -2.8 6 -0.5" fill="none" stroke="#E8F1F5" stroke-width="1.1"/><circle cx="4" cy="-0.8" r="0.9" fill="#2C3A44"/></g>`);
fx.bubbleGrass = () => bubbleFood().replace(/<g transform="translate\(18 -13\) scale\(0.95\)">[\s\S]*<\/g>$/, `<g transform="translate(18 -12) scale(0.95)">${grass(0).replace(/<ellipse[^>]*\/>/, '')}</g>`);
// Staunblase (Dodo wundert sich über die Ralle): dieselbe Blase mit einem kantigen Fragezeichen
function bubbleWonder() {
  return `<path d="M3 -8 L-1 -1 L9 -8 Z" fill="#2E7C74" opacity="0.55" transform="translate(2 2)"/>
    <path d="M2 -9 L16 -31 L30 -30 L33 -14 L22 -8 L9 -8 Z" fill="#2E7C74" opacity="0.55" transform="translate(2 2)"/>
    <path d="M3 -9 L0 0 L10 -8 Z" fill="#FBF3E4"/>
    <path d="M2 -10 L4 -27 L16 -32 L30 -30 L33 -15 L22 -8 L9 -8 Z" fill="#FBF3E4"/>
    <path d="M13 -24 L16 -28 L22 -28 L25 -25 L24.5 -21 L20.5 -18.5 L20 -16 L16.6 -16 L16.8 -19.8 L20.8 -22.4 L21 -24.4 L17.4 -24.6 L16 -22.6 Z" fill="#4C5D72"/>
    <path d="M16.6 -14.4 L20 -14.4 L19.6 -11.2 L16.4 -11.2 Z" fill="#4C5D72"/>`;
}
fx.bubbleWonder = bubbleWonder;
// „!“ über einem aufgeschreckten Tier: rote Plakette mit weißem Ausrufezeichen (Mitte = Ursprung)
function alert() {
  return `<path d="M-8.5 -6 L-3 -10.5 L6 -9.5 L10 -2 L7.5 7 L-1 10.5 L-8.5 6.5 L-10.5 -1 Z" fill="#9E3A28" transform="translate(1.2 1.6)"/>
    <path d="M-8.5 -6 L-3 -10.5 L6 -9.5 L10 -2 L7.5 7 L-1 10.5 L-8.5 6.5 L-10.5 -1 Z" fill="#D9573F"/>
    <path d="M-8.5 -6 L-3 -10.5 L6 -9.5 L2 -6.5 L-5 -4 Z" fill="#E9876D"/>
    <path d="M-1.6 -6.8 L2.2 -6.8 L1.2 2.2 L-0.8 2.2 Z" fill="#FFF7EA"/><circle cx="0.2" cy="5.4" r="1.8" fill="#FFF7EA"/>`;
}
fx.alert = alert;
// Einigeln (Ameisenigel-Bonus, Andre 21. Dezember 2026): statt des roten „!“ dieselbe Plakette in Igel-Grau mit einer kleinen
// Stachelkugel (der eingerollte Igel): das Aufschrecken zählt nicht
function curl() {
  const P = 'M-8.5 -6 L-3 -10.5 L6 -9.5 L10 -2 L7.5 7 L-1 10.5 L-8.5 6.5 L-10.5 -1 Z';
  let s = `<path d="${P}" fill="#3E3A36" transform="translate(1.2 1.6)"/><path d="${P}" fill="#6E6A66"/>
    <path d="M-8.5 -6 L-3 -10.5 L6 -9.5 L2 -6.5 L-5 -4 Z" fill="#8A8580"/>`;
  const n = 11, cx = 0.2, cy = 0.6;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i / n * TAU + 0.15, b = 0.42;
    const p = (ang, r) => `${f(cx + Math.cos(ang) * r)} ${f(cy + Math.sin(ang) * r)}`;
    s += `<path d="M${p(a - b, 3.6)} L${p(a, 7.4)} L${p(a + b, 3.6)} Z" fill="#FFF7EA"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="4.1" fill="#2E2A28"/><circle cx="${f(cx - 1.4)}" cy="${f(cy - 1.2)}" r="1.1" fill="#4E4A46"/>`;
  return s;
}
fx.curl = curl;

// ---- Lastenplattform für große Tiere (plan.md 2, 11. Dezember 2026): achteckig, an vier Seilen, Geländer nur hinten,
// vorn offen (das Tier steigt von selbst auf), türkiser Rand wie die Geräte des Professors. Ursprung = Mitte der Oberseite.
const CR = 92, CRY = 46, CT = 7, CRAIL = 15;
const CARGO_RIM = '#2E7C74', CARGO_RIM_L = '#4FA398';
const oct = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [CR * Math.cos(a), CRY * Math.sin(a)]; });
// oct (y > 0 = vorn): 0 rechts, 1 vorn rechts, 2 vorn links, 3 links, 4 hinten links, 5/6 hinten, 7 hinten rechts
const cRope = (c) => `<path d="M${f(c[0])} ${f(c[1] - CRAIL)} L${f(c[0] * 0.4)} ${ROPE_TOP}" stroke="${ROPE}" stroke-width="1.8"/>`;
const cPost = (c, col = WOOD_D) => `<rect x="${f(c[0] - 1.8)}" y="${f(c[1] - CRAIL - 1)}" width="3.6" height="${CRAIL + 1}" fill="${col}"/>`;
const cRails = (...pts) => {
  const d = (h) => 'M' + pts.map((q) => `${f(q[0])} ${f(q[1] - h)}`).join(' L');
  return `<path d="${d(CRAIL)}" fill="none" stroke="${WOOD_D}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${d(CRAIL * 0.5)}" fill="none" stroke="${WOOD_D}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`;
};
const polyD = (pts) => 'M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L') + ' Z';
function cargoBack() {
  // Seitenflächen (Dicke) der vorderen Kanten, Rand in Türkis
  let sides = '';
  for (let i = 7; i < 12; i++) {
    const a = oct[i % 8], b = oct[(i + 1) % 8];
    if (a[1] < -1 && b[1] < -1) continue;
    const col = (a[0] + b[0]) > 0 ? WOOD_DD : WOOD_D;
    sides += `<path d="${polyD([a, b, [b[0], b[1] + CT], [a[0], a[1] + CT]])}" fill="${col}"/>`;
    sides += `<path d="${polyD([a, b, [b[0], b[1] + 2.4], [a[0], a[1] + 2.4]])}" fill="${CARGO_RIM}"/>`;
  }
  let planks = '';
  for (let i = -3; i <= 3; i++) {
    const x = i * CR / 4, h = CRY * Math.sqrt(Math.max(0, 1 - (x / CR) ** 2)) * 0.94;
    planks += `<path d="M${f(x)} ${f(-h)} L${f(x)} ${f(h)}" stroke="${WOOD_D}" stroke-width="0.9" opacity="0.5"/>`;
  }
  const inner = oct.map((q) => [q[0] * 0.9, q[1] * 0.9]);
  return `
  ${cRope(oct[5])}${cRope(oct[6])}
  ${sides}
  <path d="${polyD(oct)}" fill="${CARGO_RIM_L}"/>
  <path d="${polyD(inner)}" fill="${WOOD}"/>
  <path d="${polyD([inner[3], inner[4], inner[5], inner[6], inner[7], [inner[7][0] * 0.9, inner[7][1] * 0.6], [inner[3][0] * 0.9, inner[3][1] * 0.6]])}" fill="${WOOD_L}" opacity="0.7"/>
  ${planks}
  ${cPost(oct[3])}${cPost(oct[4])}${cPost(oct[5], WOOD_DD)}${cPost(oct[6], WOOD_DD)}${cPost(oct[7], WOOD_DD)}${cPost(oct[0], WOOD_DD)}
  ${cRails(oct[3], oct[4], oct[5], oct[6], oct[7], oct[0])}`;
}
// vorn: nur die zwei vorderen Seile mit ihren Pfosten, die Vorderseite bleibt offen
function cargoFront() {
  return `
  ${cRope(oct[1])}${cRope(oct[2])}
  ${cPost(oct[1], WOOD_DD)}${cPost(oct[2])}`;
}
function cargoShadow() {
  return `<path d="${polyD(oct)}" fill="${C.ink}" opacity="0.18"/>`;
}
// Futter auf der Plattform (Ursprung = Bodenpunkt): Bild 0 Rübenhaufen (Mammut, Nashorn), Bild 1 Weidenzweige (Hirsch)
function cargoFeed(p) {
  const sh = `<ellipse cx="0" cy="0" rx="17" ry="5" fill="${C.ink}" opacity="0.16"/>`;
  if (p < 0.5) {
    const one = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.05)">${beet(0).replace(/<ellipse[^>]*\/>/, '')}</g>`;
    return sh + one(1, -9, 6) + one(-9, -1, -14) + one(10, -1, 12) + one(0, 1, -3);
  }
  const TW = '#7A5A3A', TW_L = '#9A7650', LF = '#6E9A4E', LF_L = '#8DB866';
  const twig = (x0, x1, y1, col) => `<path d="M${x0} 0 L${x1} ${y1}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`;
  const leaf = (x, y, a, col) => `<path d="M0 0 L4 -2 L8 0 L4 2 Z" fill="${col}" transform="translate(${x} ${y}) rotate(${a})"/>`;
  return sh + twig(-8, -16, -18, TW) + twig(-2, -6, -26, TW_L) + twig(4, 10, -24, TW) + twig(9, 18, -14, TW_L) + twig(-4, 2, -20, TW) +
    leaf(-16, -18, -150, LF) + leaf(-13, -11, 160, LF_L) + leaf(-6, -26, -110, LF_L) + leaf(-4, -18, -40, LF) + leaf(10, -24, -60, LF) +
    leaf(7, -16, 20, LF_L) + leaf(18, -14, -20, LF) + leaf(14, -8, 30, LF_L) + leaf(2, -20, -80, LF);
}
Object.assign(fx, { cargoBack, cargoFront, cargoShadow, cargoFeed });

const CELLS = {
  arcsBlue: { CW: 60, CH: 40, FX: 52, FY: 20 }, arcsTeal: { CW: 60, CH: 40, FX: 52, FY: 20 },
  rings: { CW: 56, CH: 36, FX: 28, FY: 18 },
  noteBlue: { CW: 34, CH: 50, FX: 17, FY: 32 }, noteTeal: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progress: { CW: 24, CH: 24, FX: 12, FY: 12 }, progressTort: { CW: 24, CH: 24, FX: 12, FY: 12 },
  arcsTort: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteTort: { CW: 34, CH: 50, FX: 17, FY: 32 },
  fruit: { CW: 20, CH: 20, FX: 10, FY: 17 }, bubbleFood: { CW: 40, CH: 38, FX: 4, FY: 35 }, bubbleWonder: { CW: 40, CH: 38, FX: 4, FY: 35 }, alert: { CW: 26, CH: 26, FX: 13, FY: 13 }, curl: { CW: 26, CH: 26, FX: 13, FY: 13 },
  progressSkink: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsSkink: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteSkink: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressBat: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsBat: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteBat: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressRail: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsRail: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteRail: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressLemur: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsLemur: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteLemur: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressHippo: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsHippo: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteHippo: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressParrot: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsParrot: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteParrot: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressMammoth: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsMammoth: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteMammoth: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressRhino: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsRhino: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteRhino: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressAuk: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsAuk: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteAuk: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressDeer: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsDeer: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteDeer: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressCat: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsCat: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteCat: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressDuck: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsDuck: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteDuck: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressPika: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsPika: { CW: 60, CH: 40, FX: 52, FY: 20 }, notePika: { CW: 34, CH: 50, FX: 17, FY: 32 },
  progressTer: { CW: 24, CH: 24, FX: 12, FY: 12 }, arcsTer: { CW: 60, CH: 40, FX: 52, FY: 20 }, noteTer: { CW: 34, CH: 50, FX: 17, FY: 32 },
  beetFood: { CW: 24, CH: 28, FX: 12, FY: 24 }, berryFood: { CW: 26, CH: 24, FX: 13, FY: 20 }, bubbleBeet: { CW: 40, CH: 38, FX: 4, FY: 35 }, bubbleBerry: { CW: 40, CH: 38, FX: 4, FY: 35 }, fishFood: { CW: 26, CH: 14, FX: 13, FY: 10 }, bubbleFish: { CW: 40, CH: 38, FX: 4, FY: 35 },
  liftBack: { CW: 150, CH: 480, FX: 75, FY: 445 }, liftFront: { CW: 150, CH: 480, FX: 75, FY: 445 },
  liftShadow: { CW: 150, CH: 72, FX: 75, FY: 36 }, liftRamp: { CW: 160, CH: 110, FX: 85, FY: 50 },
  cargoBack: { CW: 210, CH: 500, FX: 105, FY: 440 }, cargoFront: { CW: 210, CH: 500, FX: 105, FY: 440 },   // unten Platz für Kante + Dicke (sonst abgeschnitten)
  cargoShadow: { CW: 210, CH: 104, FX: 105, FY: 52 }, cargoFeed: { CW: 50, CH: 40, FX: 25, FY: 34 },
};
module.exports = { ...fx, CELLS, CELL: CELLS.rings };
