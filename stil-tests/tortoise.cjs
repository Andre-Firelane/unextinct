// Mauritius-Riesenschildkröte (Cylindraspis), schräg von vorn mit Blick nach links (wie der Dodo), dazu Rückansicht.
// Kuppelpanzer aus kantigen Platten, Licht von oben links. Kopf und Beine liegen HINTER dem Panzer: beim Zurückziehen
// (hide) gleiten sie darunter und verschwinden, der Panzer sinkt auf den Boden.
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL } = require('./rig.cjs');

const T = {
  shell: '#8E7B5C', shellL: '#A8936F', shellD: '#6F5F46', rim: '#5E503B', plate: '#9C8865',
  skin: '#9C9282', skinL: '#B3A998', skinD: '#7E7566', claw: '#E3D6BC', mouth: '#5B3A30',
};
const WALK = { A: 4.2, STANCE: 0.62, LIFT: 2.4, TILT: 0 };
const DIR = [1, -0.5];                 // Fuß schiebt in der Standphase nach hinten (oben rechts), wie beim Dodo
const cycle = footCycle(WALK);
// Größe: 10 % kleiner als zuerst (Andre, 3. Dezember 2026: neben dem Zwergflusspferd, das größer sein soll)
const SIZE = 0.9;
const TRAVEL = (2 * WALK.A) / WALK.STANCE * SIZE;

// Stummelbein (Säule mit Krallen). top = Ansatz unter dem Panzer, base = Fußpunkt im Stand
function leg(c, top, base, col, colD, hide, dir = DIR) {
  const fx = base[0] + dir[0] * c.u + 4 * hide * Math.sign(-top[0] || 1) * 0.5;
  const fy = base[1] + dir[1] * c.u - c.lift - 9 * hide;
  const tx = top[0], ty = top[1] - 6 * hide;
  return `<path d="M${f(tx - 5)} ${f(ty)} L${f(tx + 5)} ${f(ty)} L${f(fx + 5.5)} ${f(fy - 1)} L${f(fx + 5)} ${f(fy + 1)} L${f(fx - 5.5)} ${f(fy + 1)} L${f(fx - 5.5)} ${f(fy - 1)} Z" fill="${col}"/>` +
    `<path d="M${f(tx + 1.5)} ${f(ty)} L${f(tx + 5)} ${f(ty)} L${f(fx + 5.5)} ${f(fy - 1)} L${f(fx + 5)} ${f(fy + 1)} L${f(fx + 2)} ${f(fy + 1)} Z" fill="${colD}"/>` +
    `<path d="M${f(fx - 5.5)} ${f(fy + 1)} L${f(fx - 4)} ${f(fy - 1.5)} L${f(fx - 2.5)} ${f(fy + 1)} Z M${f(fx - 1.5)} ${f(fy + 1)} L${f(fx)} ${f(fy - 1.5)} L${f(fx + 1.5)} ${f(fy + 1)} Z" fill="${T.claw}"/>`;
}

// Kopf mit Hals, Ursprung am Halsansatz unter dem Panzer. o.open: Maul (0..1), o.eye: 'open'|'blink'|'happy'
function head(o) {
  const op = o.open || 0, T = sk();
  const eye = o.eye === 'none' ? '' : o.eye === 'happy'
    ? `<path d="M-23.6 -10.6 Q-21.6 -13 -19.6 -10.6" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`
    : o.eye === 'blink'
    ? `<path d="M-23.4 -11 Q-21.6 -9.8 -19.8 -11" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>`
    : `<circle cx="-21.6" cy="-11.2" r="1.9" fill="${C.ink}"/><circle cx="-22.1" cy="-11.8" r="0.6" fill="${C.cream}"/><circle class="eyeM" cx="-21.6" cy="-11.2" r="0" data-r="1.9"/>`;   // eyeM: Augenmarke
  return `
    <path d="M4 -6 L-2 -9 L-12 -11 L-15 -5 L-6 -1 L4 2 Z" fill="${T.skin}"/>
    <path d="M-15 -5 L-6 -1 L4 2 L4 -1 L-8 -4 Z" fill="${T.skinD}"/>
    <path d="M-6 -8 L-3 -5 M-9 -9 L-7 -5" stroke="${T.skinD}" stroke-width="0.9" stroke-linecap="round"/>
    <g transform="rotate(${f(-14 * op)} -15 -7)">
      <path d="M-15 -7 L-27 -6.6 L-29.5 -4.8 L-26 -3 L-15 -3.2 Z" fill="${T.skinD}"/>
    </g>
    ${op > 0.05 ? `<path d="M-15 -7 L-28 -7.2 L-26 -5 Z" fill="${T.mouth}"/>` : ''}
    <path d="M-11 -12 L-17 -16.4 L-25 -15.6 L-29.6 -11.6 L-30 -7.4 L-27 -6.6 L-15 -7 L-10 -6 Z" fill="${T.skin}"/>
    <path d="M-17 -16.4 L-25 -15.6 L-29.6 -11.6 L-24 -12.6 L-16 -13.4 Z" fill="${T.skinL}"/>
    <path d="M-30 -7.4 L-27 -6.6 L-15 -7" fill="none" stroke="${T.mouth}" stroke-width="0.8" stroke-linecap="round"/>
    <circle cx="-28.2" cy="-10.4" r="0.6" fill="${C.ink}"/>
    ${eye}`;
}

// ---- Panzer: hohe Kuppel aus einzelnen Hornplatten ----
// Die Kuppel ist in Fugenfarbe gefüllt; darauf liegen die Platten etwas kleiner, sodass dunkle Fugen bleiben. Jede Platte
// hat einen helleren Kern (Wachstumsring). Licht von oben links: links oben hell, rechts im Schatten. Vorn ist der Rand
// über dem Hals leicht aufgebogen, unten läuft ein Rand aus kleinen Randplatten mit gezackter Kante.
const DOME = 'M-37 -10 L-38 -20 L-34 -33 L-25 -45 L-11 -53 L5 -55 L20 -51 L31 -42 L37 -29 L39 -16 L33 -8 L-30 -7 Z';
const RIM = 'M-37 -10 L-38 -20 L-33 -17.5 L-24 -14.5 L-10 -13.5 L6 -13.5 L20 -14.5 L31 -16.5 L39 -19 L39 -16 L33 -8 L-30 -7 Z';
// Aussehen (Varianten, siehe tortoise-varianten.cjs). Leer = normale Schildkröte.
// tones {lit, mid, dark: [Platte, Kern]}, seam (Fugen), rim [vorn, Mitte, hinten], hl (Glanz oben links), skin {skin, skinL, skinD};
// rays: Strahlen auf jeder Platte (Farbe); moss: Moosflecken; flowers: Blümchen im Moos; saddle: Sattelrücken (vorn hochgebogen,
// langer Hals)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const BASE = {
  tones: { lit: ['#AE9873', '#C2AC85'], mid: ['#917D5D', '#A48F6C'], dark: ['#71604A', '#806E55'] },
  seam: '#594B38', rim: ['#7C6A50', '#6B5B44', '#5E503B'], hl: '#D2BE97',
};
const look = () => ({ ...BASE, ...LOOK });
// Varianten im Spiel (plan.md 5.9, gewählt 4. Dezember 2026, Entwürfe in tortoise-varianten.cjs). Wie beim Dodo.
const DARK_SKIN = { skin: '#857E74', skinL: '#9B9488', skinD: '#6A645B', rim: '#4E473F' };
const RARE = {
  S1: { tier: 'rare', name: { en: 'dark tortoise', de: 'dunkle Schildkröte' }, say: { en: 'a dark tortoise', de: 'eine dunkle Schildkröte' },
    look: { tones: { lit: ['#5E5850', '#6E675E'], mid: ['#4B463F', '#58524A'], dark: ['#38342F', '#423D37'] }, seam: '#24211E',
      rim: ['#4A443D', '#3E3A34', '#332F2A'], hl: '#8E8678', skin: DARK_SKIN } },
  S3: { tier: 'rare', name: { en: 'mossy tortoise', de: 'Moos-Schildkröte' }, say: { en: 'a mossy tortoise', de: 'eine Moos-Schildkröte' },
    look: { moss: true } },
  E3: { tier: 'epic', size: 1.25, name: { en: 'ancient giant', de: 'uralte Riesin' }, say: { en: 'an ancient giant', de: 'eine uralte Riesin' },
    look: { moss: true, flowers: true, tones: { lit: ['#A9A08C', '#BAB29E'], mid: ['#8E8672', '#9F9783'], dark: ['#716A5A', '#7F7867'] },
      seam: '#575142', rim: ['#7E776A', '#6E685B', '#5F594E'], hl: '#D8D2C0', skin: DARK_SKIN } },
  E4: { tier: 'epic', name: { en: 'amber tortoise', de: 'Bernstein-Schildkröte' }, say: { en: 'an amber tortoise', de: 'eine Bernstein-Schildkröte' },
    look: { tones: { lit: ['#D49A44', '#EBBC6C'], mid: ['#B77F32', '#CE9B4E'], dark: ['#8E5E24', '#A47232'] }, seam: '#5A3A18',
      rim: ['#A86E2A', '#935E22', '#7C4E1C'], hl: '#F6D58E' } },
};
const sk = () => ({ ...T, ...(LOOK.skin || {}) });
const hexPts = (cx, cy, rx, ry, k) => {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    pts.push(`${f(cx + Math.cos(a) * rx * k)} ${f(cy + Math.sin(a) * ry * k)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
};
// Reihen von vorn (links) nach hinten (rechts): oben die Rückenplatten, darunter zwei Reihen Seitenplatten
const PLATES = [
  [-20, -43, 8.6, 6.4], [-5, -48.5, 8.8, 6.2], [11, -48.5, 8.8, 6.2], [25, -42, 8.4, 6.4],
  [-30, -31, 7.6, 7], [-15, -34.5, 8.4, 7.2], [1, -36.5, 8.6, 7.2], [17, -35.5, 8.4, 7.2], [31, -30, 7.6, 7],
  [-24, -22.5, 7.8, 5.4], [-8, -24.5, 8.2, 5.6], [8, -24.5, 8.2, 5.6], [23, -23, 7.8, 5.4], [36, -22, 5.6, 5],
];
const tone = (x, y) => (x > 16 ? 'dark' : x < -6 && y < -26 ? 'lit' : x < -18 ? 'lit' : 'mid');
function platesSvg(L) {
  let out = '';
  for (const [x, y, rx, ry] of PLATES) {
    const [base, core] = L.tones[tone(x, y)];
    out += `<path d="${hexPts(x, y, rx, ry, 0.9)}" fill="${base}"/>`;
    if (L.rays) {
      // Strahlen: vom Kern zu den Ecken der Platte (wie bei der Strahlenschildkröte)
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + i * Math.PI / 3;
        out += `<path d="M${f(x - 0.6)} ${f(y - 0.5)} L${f(x + Math.cos(a) * rx * 0.72)} ${f(y + Math.sin(a) * ry * 0.72)}" stroke="${L.rays}" stroke-width="1" stroke-linecap="round"/>`;
      }
      out += `<path d="${hexPts(x - 0.6, y - 0.5, rx, ry, 0.38)}" fill="${L.rays}"/>`;
    } else out += `<path d="${hexPts(x - 0.6, y - 0.5, rx, ry, 0.5)}" fill="${core}"/>`;
  }
  return out;
}
// Randplatten mit gezackter Unterkante (jede Platte unten leicht spitz)
const RX = [-37, -30, -23, -16, -9, -2, 5, 12, 19, 26, 33, 39];
function rimSvg(L) {
  let out = '';
  for (let i = 0; i + 1 < RX.length; i++) {
    const a = RX[i], b = RX[i + 1], m = (a + b) / 2;
    const yTop = (x) => (x < -33 ? -19 + (x + 37) * 0.4 : -15.5 + Math.abs(x - 0) * 0.04 + (x > 20 ? (x - 20) * 0.16 : 0));
    const yBot = (x) => -7.5 - (x > 30 ? (x - 30) * 0.15 : 0) - (x < -30 ? (-30 - x) * 0.35 : 0);
    const col = m > 16 ? L.rim[2] : m < -20 ? L.rim[0] : L.rim[1];
    out += `<path d="M${f(a + 0.5)} ${f(yTop(a) + 0.6)} L${f(b - 0.5)} ${f(yTop(b) + 0.6)} L${f(b - 0.6)} ${f(yBot(b) - 0.8)} L${f(m)} ${f(yBot(m) + 0.6)} L${f(a + 0.6)} ${f(yBot(a) - 0.8)} Z" fill="${col}"/>`;
  }
  return out;
}
// Moos oben auf dem Panzer (feste Flecken), optional mit Blümchen
const MOSS = [[-8, -51, 7, 2.6], [8, -52.5, 9, 2.6], [-20, -45.5, 5, 2.2], [22, -46, 6, 2.4], [2, -47, 4, 1.8]];
function mossSvg(L) {
  let out = '';
  for (const [x, y, rx, ry] of MOSS) out += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#6E8B3D"/><ellipse cx="${x - 1}" cy="${y - 0.8}" rx="${f(rx * 0.6)}" ry="${f(ry * 0.5)}" fill="#8DAA4F"/>`;
  if (L.flowers) for (const [x, y, c] of [[-6, -53.5, '#F2E6A0'], [10, -55, '#FFFFFF'], [21, -48, '#F2E6A0'], [-19, -47.5, '#FFFFFF']])
    out += `<path d="M${x} ${y + 2} L${x} ${y}" stroke="#5C7A32" stroke-width="0.7"/><circle cx="${x}" cy="${y}" r="1.3" fill="${c}"/><circle cx="${x}" cy="${y}" r="0.5" fill="#E8B84E"/>`;
  return out;
}
// Sattelrücken: vorn über dem Hals ist der Panzer hochgebogen (Bogen ausgeschnitten, dunkler Rand am Bogen).
// side: -1 vorn links (Vorderansicht), +1 rechts (Rückansicht, der Kopf schaut nach rechts weg)
const SADDLE = (side) => ({ cx: side * 35, cy: -6, rx: 15, ry: 17 });
function shell(bob, side = -1) {
  const L = look();
  const id = `tsDome${side > 0 ? 'B' : ''}`;
  let body = `<path d="${DOME}" fill="${L.seam}"/>
    <clipPath id="${id}"><path d="${DOME}"/></clipPath>
    <g clip-path="url(#${id})">${platesSvg(L)}</g>
    <path d="${RIM}" fill="${L.seam}"/>
    ${rimSvg(L)}
    <path d="M-38 -20 L-34 -33 L-25 -45 L-11 -53 L5 -55 L-8 -52 L-22 -44 L-31 -32 L-35.5 -20 Z" fill="${L.hl}" opacity="0.55"/>
    ${L.moss ? mossSvg(L) : ''}`;
  if (L.saddle) {
    const a = SADDLE(side), sid = `tsSad${side > 0 ? 'B' : ''}`;
    // alles außer dem Bogen behalten (evenodd), am Bogen ein dunkler Randstreifen
    body = `<clipPath id="${sid}"><path clip-rule="evenodd" d="M-60 -80 L60 -80 L60 10 L-60 10 Z M${a.cx - a.rx} ${a.cy} A${a.rx} ${a.ry} 0 1 0 ${a.cx + a.rx} ${a.cy} A${a.rx} ${a.ry} 0 1 0 ${a.cx - a.rx} ${a.cy} Z"/></clipPath>
      <g clip-path="url(#${sid})">${body}
        <g clip-path="url(#${id})"><ellipse cx="${a.cx}" cy="${a.cy}" rx="${a.rx + 1.6}" ry="${a.ry + 1.6}" fill="none" stroke="${L.rim[0]}" stroke-width="3.2"/></g>
      </g>`;
  }
  return `<g transform="translate(0 ${f(bob)})">${body}</g>`;
}

// o: bob, roll, near/far (Fußzustände vorn/hinten), head {x,y,rot}, open, eye, hide (0 draußen … 1 ganz drin)
function pose(o) {
  const h = o.hide || 0;
  const hd = o.head || { x: 0, y: 0, rot: 0 };
  const S = sk(), sad = LOOK.saddle ? 1 : 0;
  const hx = hd.x + 22 * h - 4 * sad, hy = hd.y + 3 * h - 8 * sad, hs = 1.2 * (1 - 0.25 * h);
  return `<g transform="scale(${SIZE})">
  <ellipse cx="0" cy="0" rx="${f(38 - 2 * h)}" ry="10" fill="${C.ink}" opacity="0.16"/>
  <g transform="rotate(${f(o.roll || 0)} 0 -10)">
    ${leg(o.farFront, [-12, -14 + o.bob], [-12, -4], S.skinD, S.rim, h)}
    ${leg(o.farBack, [24, -15 + o.bob], [24, -5], S.skinD, S.rim, h)}
    ${leg(o.nearBack, [14, -12 + o.bob], [14, 1], S.skin, S.skinD, h)}
    ${leg(o.nearFront, [-22, -11 + o.bob], [-22, 0], S.skin, S.skinD, h)}
    <g transform="translate(${f(-26 + hx)} ${f(-14 + hy + o.bob)}) rotate(${f(hd.rot)} 4 0) scale(${f(hs)})">${head({ open: o.open, eye: o.eye })}</g>
    ${shell(o.bob + 3 * h)}
  </g></g>`;
}

function legsWalk(p) { return { nearFront: cycle(p), farBack: cycle(p), farFront: cycle(p + 0.5), nearBack: cycle(p + 0.5) }; }
const still = () => ({ nearFront: STILL, farBack: STILL, farFront: STILL, nearBack: STILL });

// Laufen: gemächlich, Panzer schaukelt, Kopf nickt im Schritt
function walk(p) {
  return pose({
    bob: -0.7 * Math.abs(Math.sin(TAU * p)), roll: 1.6 * Math.sin(TAU * p),
    ...legsWalk(p), head: { x: -1.4 * Math.cos(2 * TAU * p), y: 0.4 * Math.sin(2 * TAU * p), rot: 0 },
  });
}
// Ruhe: atmet (Kopf leicht vor und zurück), schaut sich um, blinzelt
function idle(p) {
  const br = Math.sin(TAU * p);
  return pose({
    bob: -0.3 * (0.5 + 0.5 * br), roll: 0, ...still(),
    head: { x: -0.8 * br, y: 0, rot: -6 * bump(p, 0.35, 0.65) + 4 * bump(p, 0.7, 0.9) },
    eye: p >= 0.12 && p < 0.16 ? 'blink' : 'open',
  });
}
// Zurückziehen (12 Bilder, vorwärts = hinein, rückwärts abgespielt = heraus)
function hide(p) {
  const h = Math.min(1, p * 12 / 11);
  const e = h * h * (3 - 2 * h);
  return pose({ bob: 0, roll: 0, ...still(), head: { x: 0, y: 0, rot: 0 }, hide: e, eye: e > 0.3 ? 'blink' : 'open' });
}
// Fressen (Schleife, 24 Bilder): Kopf gesenkt, Maul auf und zu
function eat(p) {
  const chew = 0.5 + 0.5 * Math.sin(TAU * p * 3);
  return pose({
    bob: 0.4, roll: -1, ...still(),
    head: { x: -2, y: 5 + 0.8 * chew, rot: -16 + 3 * chew }, open: chew > 0.55 ? (chew - 0.55) / 0.45 : 0,
    eye: p >= 0.5 && p < 0.56 ? 'blink' : 'open',
  });
}
// Rufen (einmal, 24 Bilder): Hals gestreckt, Kopf hoch, Maul auf (ein tiefes Brummen)
function call(p) {
  const e = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return pose({
    bob: -1 * e, roll: 0, ...still(),
    head: { x: -4 * e, y: -4 * e, rot: 18 * e }, open: e * (0.75 + 0.25 * Math.sin(TAU * p * 4)),
  });
}
// Alarmbereit (einmal, 24 Bilder, das letzte Bild bleibt stehen): hört auf, Hals lang und Kopf hoch, faucht kurz, Panzer
// ein wenig nach hinten gekippt (bereit, sich zurückzuziehen)
function alarm(p) {
  const e = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : 1;
  const hiss = bump(p, 0.3, 0.62);
  return pose({
    bob: -0.8 * e, roll: 2.5 * e, ...still(),
    head: { x: -5 * e, y: -6 * e + 0.6 * hiss, rot: 12 * e - 4 * hiss }, open: 0.7 * hiss,
    eye: 'open',
  });
}
// Freude beim Fang (einmal, 24 Bilder): Kopf wippt zweimal hoch, Füße tippeln, Augen zugekniffen
function joy(p) {
  const nod = Math.abs(Math.sin(TAU * p * 2));
  const tap = (k) => ({ u: 0, lift: 2.5 * Math.max(0, Math.sin(TAU * p * 4 + k)), tilt: 0 });
  return pose({
    bob: -1.5 * nod, roll: 2 * Math.sin(TAU * p * 2), nearFront: tap(0), farBack: tap(0), farFront: tap(Math.PI), nearBack: tap(Math.PI),
    head: { x: -2 * nod, y: -3 * nod, rot: 14 * nod }, open: 0.5 * bump(p, 0.1, 0.6), eye: p > 0.05 && p < 0.95 ? 'happy' : 'open',
  });
}

// ---- Rückansicht: Blick nach oben rechts (weg vom Betrachter) ----
const DIR_B = [-1, 0.5];
function poseBack(o) {
  const hd = o.head || { x: 0, y: 0, rot: 0 }, S = sk(), sad = LOOK.saddle ? 1 : 0;
  return `<g transform="scale(${SIZE})">
  <ellipse cx="0" cy="0" rx="38" ry="10" fill="${C.ink}" opacity="0.16"/>
  <g transform="rotate(${f(o.roll || 0)} 0 -10)">
    <g transform="translate(${f(19 + hd.x + 4 * sad)} ${f(-27 + hd.y + o.bob - 6 * sad)}) rotate(${f(hd.rot - 16)}) scale(-0.88 0.88)">${head({ eye: 'none' })}</g>
    ${leg(o.farFront, [-14, -15 + o.bob], [-16, -6], S.skinD, S.rim, 0, DIR_B)}
    ${leg(o.farBack, [22, -15 + o.bob], [22, -6], S.skinD, S.rim, 0, DIR_B)}
    ${leg(o.nearBack, [-18, -11 + o.bob], [-18, 0], S.skin, S.skinD, 0, DIR_B)}
    ${leg(o.nearFront, [16, -11 + o.bob], [17, 1], S.skin, S.skinD, 0, DIR_B)}
    ${shell(o.bob, 1)}
    <path d="M-29 ${f(-9 + o.bob)} L-35 ${f(-4 + o.bob)} L-27 ${f(-6 + o.bob)} Z" fill="${S.skinD}"/>
  </g></g>`;
}
function walkBack(p) {
  const c = footCycle({ ...WALK, TILT: 0 });
  return poseBack({
    bob: -0.7 * Math.abs(Math.sin(TAU * p)), roll: -1.6 * Math.sin(TAU * p),
    nearFront: c(p), farBack: c(p), farFront: c(p + 0.5), nearBack: c(p + 0.5),
    head: { x: 1.2 * Math.cos(2 * TAU * p), y: -0.6 * Math.cos(2 * TAU * p), rot: 0 },
  });
}
function idleBack(p) {
  const br = Math.sin(TAU * p);
  return poseBack({ bob: -0.3 * (0.5 + 0.5 * br), roll: 0, ...still(), head: { x: 0.8 * br, y: -0.4 * br, rot: 5 * bump(p, 0.4, 0.7) } });
}

module.exports = { LOOK, RARE, setLook, SIZE, pose, walk, idle, hide, eat, call, alarm, joy, poseBack, walkBack, idleBack, TRAVEL, DIR, DIR_B, T,
  CELL: { CW: 130, CH: 72, FX: 70, FY: 62 } };
