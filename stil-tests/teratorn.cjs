// Teratorn (Eiszeit, plan.md 6d): riesiger Geier, über 3 m Spannweite. Kahler Kopf, kräftiger Hakenschnabel, Halskrause,
// lange Flügel mit gespreizten Handschwingen („Finger“). Seitlich, Blick nach links (wie Ente, Alk, Hirsch), Fußpunkt (0,0).
// Eine Pose-Funktion; die vier Entwürfe sind nur Einstellungen (VARIANTS), siehe teratorn-varianten.cjs.
const f = (n) => (+n).toFixed(2);
const INK = '#2C3A44';

const VARIANTS = {
  A: { label: 'Naturnah wie ein Kondor: schwarzbraun, weiße Flügelbinde, weiße Krause, kahler graurosa Kopf',
    body: '#2E2A28', bodyD: '#1E1B1A', bodyL: '#45403C', band: '#E8E4DA', ruff: '#F2EFE8', skin: '#C9958A', skinD: '#A06E66',
    beak: '#E6D9B8', beakTip: '#4A4038', cere: '#B07E74', leg: '#8A8480', eyeCol: '#7A3A2A',
    hs: 1, eye: 1, beakL: 1, w: 1, h: 1, comb: true },
  B: { label: 'Freundlich: rundlich, großer Kopf und Augen, flauschige Krause, kurzer Schnabel',
    body: '#5A4636', bodyD: '#46362A', bodyL: '#735C48', band: '#C8B28E', ruff: '#F4EAD6', skin: '#EBB5A0', skinD: '#D49884',
    beak: '#F0DCA8', beakTip: '#8A6A48', cere: '#E0A08C', leg: '#C9A48A', eyeCol: '#2C3A44',
    hs: 1.45, eye: 2.1, beakL: 0.7, w: 0.95, h: 1.15, round: true, sclera: true },
  C: { label: 'Kantig (wie Mammut, Nashorn, Säbelzahn): dunkelgrau, hoher Buckel, Kopf tief vorgestreckt, roter Kopf',
    body: '#3E3C3A', bodyD: '#2A2928', bodyL: '#55524E', band: '#9C968C', ruff: '#D8D2C6', skin: '#D0684E', skinD: '#A84E3A',
    beak: '#E2D2A4', beakTip: '#3A342E', cere: '#B85440', leg: '#7E7872', eyeCol: '#E8C24A',
    hs: 1.1, eye: 1.3, beakL: 1.15, w: 1.05, h: 1, angular: true, hump: 7, headLow: 7 },
  D: { label: 'Auffällig: dunkelbraun mit rostroten Schultern, cremefarbene Krause, blassblauer Kopf mit rotem Hautlappen',
    body: '#3A2E28', bodyD: '#2A211C', bodyL: '#4E4038', band: '#B8643A', ruff: '#F0E4CC', skin: '#9EC4D0', skinD: '#7AA2B0',
    beak: '#F2C060', beakTip: '#5A4030', cere: '#D9573E', leg: '#9A8C80', eyeCol: '#F2F0E8',
    hs: 1.15, eye: 1.4, beakL: 1, w: 1, h: 1.05, wattle: '#D9573E', shoulder: '#B8643A' },
};
const VARIANT = { id: 'A' };   // gewählt (Andre, 11. Dezember 2026); C und D sind für die seltenen/epischen Varianten vorgemerkt
const SIZE = { v: 1.3 };     // größer als echt: soll neben Ivy ein Riese sein (Spaß vor Genauigkeit)
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 11. Dezember 2026 (teratorn-selten.cjs); S1 = Entwurf C, S2 = Entwurf D
const pick = (k, extra = {}) => { const { label, ...rest } = VARIANTS[k]; return { comb: false, ...rest, ...extra }; };
const RARE = {
  S1: { tier: 'rare', name: { en: 'crag teratorn', de: 'Felsgeier' }, say: { en: 'a crag teratorn', de: 'einen Felsgeier' }, look: pick('C') },
  S2: { tier: 'rare', name: { en: 'rust teratorn', de: 'Rostgeier' }, say: { en: 'a rust teratorn', de: 'einen Rostgeier' }, look: pick('D') },
  E1: { tier: 'epic', name: { en: 'snow teratorn', de: 'Schneegeier' }, say: { en: 'a snow teratorn', de: 'einen Schneegeier' },
    look: { body: '#ECE8E0', bodyD: '#B8AFA2', bodyL: '#FFFFFF', band: '#B8C4CC', ruff: '#FFFFFF', skin: '#F0B8B8', skinD: '#D89A9A',
      beak: '#F4ECD8', beakTip: '#A89880', cere: '#E8A8A8', leg: '#C8BCB4', eyeCol: '#7FC4E8' } },
  E2: { tier: 'epic', name: { en: 'gold-crowned teratorn', de: 'Goldkopfgeier' }, say: { en: 'a gold-crowned teratorn', de: 'einen Goldkopfgeier' },
    look: { body: '#1C1A1A', bodyD: '#100F0F', bodyL: '#2C2928', band: '#D8A838', ruff: '#F2D27A', skin: '#E8B040', skinD: '#C08828',
      beak: '#3A3230', beakTip: '#1A1616', cere: '#D89A30', leg: '#5A5450', eyeCol: '#E04A2A', comb: true } },
};
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });

// Kopf, Ursprung in der Kopfmitte, Schnabel nach links. o.open (Grad), o.eye ('open'|'angry'|'closed'|'happy')
function head(v, o = {}) {
  const r = 5 * v.hs, Lb = 7.5 * v.beakL, bx = -r * 0.8;
  let s = '';
  // Schädel kahl
  s += v.angular
    ? `<path d="M${f(r * 0.9)} ${f(r * 0.5)} L${f(r * 0.8)} ${f(-r * 0.6)} L${f(-r * 0.1)} ${f(-r * 1.0)} L${f(-r * 0.9)} ${f(-r * 0.55)} L${f(-r * 0.95)} ${f(r * 0.5)} L${f(0)} ${f(r * 0.85)} Z" fill="${v.skin}"/>`
    : `<ellipse cx="0" cy="0" rx="${f(r * 1.05)}" ry="${f(r * 0.88)}" fill="${v.skin}"/>`;
  // Hautfalten am Hinterkopf
  s += `<path d="M${f(r * 0.35)} ${f(-r * 0.5)} q${f(r * 0.25)} ${f(r * 0.4)} 0 ${f(r * 0.8)} M${f(r * 0.65)} ${f(-r * 0.3)} q${f(r * 0.2)} ${f(r * 0.35)} 0 ${f(r * 0.65)}" fill="none" stroke="${v.skinD}" stroke-width="0.8" stroke-linecap="round"/>`;
  if (v.comb) s += `<path d="M${f(bx + 1)} ${f(-r * 0.45)} L${f(-r * 0.5)} ${f(-r * 1.15)} L${f(-r * 0.15)} ${f(-r * 0.85)} L${f(r * 0.1)} ${f(-r * 1.1)} L${f(r * 0.3)} ${f(-r * 0.7)} Z" fill="${v.skinD}"/>`;
  // Unterschnabel (klappt auf)
  const open = o.open || 0;
  s += `<g transform="rotate(${f(-open)} ${f(bx + 1)} ${f(r * 0.25)})"><path d="M${f(bx + 1)} ${f(r * 0.1)} L${f(bx - Lb * 0.8)} ${f(r * 0.35)} L${f(bx - Lb * 0.6)} ${f(r * 0.6)} L${f(bx + 1)} ${f(r * 0.5)} Z" fill="${v.beak}"/></g>`;
  if (open > 4) s += `<path d="M${f(bx + 1)} ${f(r * 0.15)} L${f(bx - Lb * 0.6)} ${f(r * 0.25)} L${f(bx - Lb * 0.5)} ${f(r * 0.45)} Z" fill="#7A2E2E"/>`;
  // Oberschnabel mit Haken
  const tx = bx - Lb;
  s += `<path d="M${f(bx + 1.5)} ${f(-r * 0.55)} L${f(tx + 2.5)} ${f(-r * 0.35)} Q${f(tx - 1.2)} ${f(-r * 0.3)} ${f(tx - 0.6)} ${f(r * 0.55)} L${f(tx + 1.4)} ${f(r * 0.2)} L${f(bx + 1.5)} ${f(r * 0.2)} Z" fill="${v.beak}"/>`
    + `<path d="M${f(tx + 2.4)} ${f(-r * 0.36)} Q${f(tx - 1.2)} ${f(-r * 0.3)} ${f(tx - 0.6)} ${f(r * 0.55)} L${f(tx + 1.4)} ${f(r * 0.2)} Z" fill="${v.beakTip}"/>`;
  // Wachshaut am Schnabelansatz, Nasenloch
  s += `<path d="M${f(bx + 2)} ${f(-r * 0.6)} L${f(bx - 1.8)} ${f(-r * 0.48)} L${f(bx - 1.8)} ${f(r * 0.22)} L${f(bx + 2)} ${f(r * 0.3)} Z" fill="${v.cere}"/>`
    + `<ellipse cx="${f(bx - 0.4)}" cy="${f(-r * 0.15)}" rx="0.9" ry="0.5" fill="${INK}" opacity="0.6"/>`;
  if (v.wattle) s += `<path d="M${f(bx + 1)} ${f(r * 0.4)} C${f(bx - 1)} ${f(r * 1.2)} ${f(bx + 2)} ${f(r * 1.6)} ${f(bx + 3.5)} ${f(r * 1.0)} L${f(bx + 3)} ${f(r * 0.4)} Z" fill="${v.wattle}"/>`;
  // Auge
  const ex = -r * 0.12, ey = -r * 0.22, er = v.eye, e = o.eye || 'open';
  if (e === 'closed') s += `<path d="M${f(ex - er - 0.6)} ${f(ey)} Q${f(ex)} ${f(ey + er + 0.6)} ${f(ex + er + 0.6)} ${f(ey)}" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${f(ex - er - 0.6)} ${f(ey + 0.6)} Q${f(ex)} ${f(ey - er - 0.8)} ${f(ex + er + 0.6)} ${f(ey + 0.6)}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`;
  else {
    if (v.sclera) s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 0.9)}" fill="#FFFFFF"/>`;
    else s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 0.6)}" fill="${v.eyeCol}"/>`;
    s += `<circle cx="${f(ex - 0.25)}" cy="${f(ey)}" r="${f(v.sclera ? er : er * 0.6)}" fill="#1A1D21"/><circle cx="${f(ex - er * 0.4)}" cy="${f(ey - er * 0.4)}" r="${f(Math.max(0.4, er * 0.3))}" fill="#FFFFFF"/>`;
    // Braue: Geier schauen ernst; wütend steiler
    s += e === 'angry'
      ? `<path d="M${f(ex - er - 2)} ${f(ey - er - 0.2)} L${f(ex + er + 1.2)} ${f(ey - er - 2.4)}" stroke="${v.skinD}" stroke-width="1.6" stroke-linecap="round"/>`
      : v.sclera ? '' : `<path d="M${f(ex - er - 1.4)} ${f(ey - er - 0.6)} L${f(ex + er + 1.2)} ${f(ey - er - 1.4)}" stroke="${v.skinD}" stroke-width="1.2" stroke-linecap="round"/>`;
  }
  return s;
}

// Ein Flügel, Wurzel bei (0,0), zeigt nach rechts, Vorderkante oben. S = Spannweite des einen Flügels.
// Fünf gespreizte Handschwingen („Finger“) an der Spitze, helle Binde über den Armschwingen.
// o.bend (Grad): Handgelenk abknicken, die Hand mit den Fingern hängt nach unten (beim Hüpfen am Boden)
function wing(v, S, o = {}) {
  const col = o.far ? v.bodyD : v.body, J = S * 0.45;
  let fingers = '';
  // Finger: Ansatz entlang der Spitze, Richtung fächert von leicht oben nach leicht unten
  for (let i = 0; i < 5; i++) {
    const bx = S * 0.72, by = -6 + i * 3.6, a = (-14 + i * 9) * Math.PI / 180, len = S * (0.3 - i * 0.025), w = 1.5;
    const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len, px = -Math.sin(a) * w, py = Math.cos(a) * w;
    fingers += `<path d="M${f(bx - px)} ${f(by - py)} L${f(tx - px * 0.5)} ${f(ty - py * 0.5)} L${f(tx + Math.cos(a) * 1.5)} ${f(ty + Math.sin(a) * 1.5)} L${f(tx + px * 0.5)} ${f(ty + py * 0.5)} L${f(bx + px)} ${f(by + py)} Z" fill="${v.bodyD}"/>`;
  }
  const band = (d) => `<path d="${d}" fill="${v.band}"${o.far ? ' opacity="0.55"' : ''}/>`;
  if (!o.bend) {
    let s = `<path d="M0 -3 L${f(S * 0.45)} -9 L${f(S * 0.72)} -7 L${f(S * 0.74)} 9 L${f(S * 0.55)} 11 L${f(S * 0.42)} 13 L${f(S * 0.28)} 11 L${f(S * 0.15)} 12 L0 8 Z" fill="${col}"/>` + fingers;
    // Binde (Armdecken) und Schulterfleck
    s += band(`M${f(S * 0.06)} 1 L${f(S * 0.62)} -2 L${f(S * 0.66)} 5 L${f(S * 0.4)} 8.5 L${f(S * 0.08)} 6 Z`);
    if (!o.far) {
      s += `<path d="M${f(S * 0.1)} 7.5 L${f(S * 0.15)} 11 M${f(S * 0.25)} 8 L${f(S * 0.28)} 10.5 M${f(S * 0.4)} 8.5 L${f(S * 0.42)} 12" stroke="${v.bodyD}" stroke-width="1" stroke-linecap="round"/>`;
      if (v.shoulder) s += `<path d="M0 -3 L${f(S * 0.3)} -7 L${f(S * 0.32)} 0 L0 2 Z" fill="${v.shoulder}"/>`;
    }
    return s;
  }
  // abgeknickt: Arm bis zum Handgelenk J, Hand darum gedreht
  const hand = `<path d="M${f(J - 2)} -9 L${f(S * 0.72)} -7 L${f(S * 0.74)} 9 L${f(S * 0.55)} 11 L${f(J - 2)} 12.6 Z" fill="${col}"/>` + fingers
    + band(`M${f(J - 1)} -1 L${f(S * 0.62)} -2 L${f(S * 0.66)} 5 L${f(J - 1)} 7.9 Z`);
  let s = `<g transform="rotate(${f(o.bend)} ${f(J)} 2)">${hand}</g>`;
  s += `<path d="M0 -3 L${f(J)} -9 L${f(J + 1)} 4 L${f(J)} 12.6 L${f(S * 0.42)} 13 L${f(S * 0.28)} 11 L${f(S * 0.15)} 12 L0 8 Z" fill="${col}"/>`;
  s += band(`M${f(S * 0.06)} 1 L${f(J)} -1.1 L${f(J)} 7.8 L${f(S * 0.4)} 8.5 L${f(S * 0.08)} 6 Z`);
  if (!o.far) {
    s += `<path d="M${f(S * 0.1)} 7.5 L${f(S * 0.15)} 11 M${f(S * 0.25)} 8 L${f(S * 0.28)} 10.5 M${f(S * 0.4)} 8.5 L${f(S * 0.42)} 12" stroke="${v.bodyD}" stroke-width="1" stroke-linecap="round"/>`;
    if (v.shoulder) s += `<path d="M0 -3 L${f(S * 0.3)} -7 L${f(S * 0.32)} 0 L0 2 Z" fill="${v.shoulder}"/>`;
  }
  return s;
}

// o: spread (0..1 Flügel ausgebreitet, Alarm), open (Schnabel), eye, headDx, headDy, lift, legsFwd (landen), tilt, noShadow
function pose(o = {}) {
  const v = V(), L = 19 * v.w, Hh = 11 * v.h, legH = 9;
  const cy = -legH - Hh * 0.9;
  const top = cy - Hh, bot = cy + Hh;
  const hump = v.hump || 0;
  const sp = o.spread || 0;
  let s = '';
  if (!o.noShadow && !o.lift && !o.fly) s += `<ellipse cx="3" cy="0" rx="${f(L * 1.1 + sp * 30)}" ry="${f(3 + sp)}" fill="${INK}" opacity="0.16"/>`;
  // ferner Flügel (ausgebreitet, nach rechts oben)
  const shX = -L * 0.2, shY = top + 4;
  if (sp > 0) s += `<g transform="translate(${f(shX + 6)} ${f(shY - 1)}) rotate(${f(-(o.wingA ?? 18 + 14 * sp) + 4)}) scale(${f(0.4 + 0.6 * sp)} 1)">${wing(v, 58, { far: true, bend: o.bend })}</g>`;
  // Beine: kräftig, graue Läufe, dicke Zehen mit Krallen; beim Landen nach vorn
  for (const [x, far] of [[5, true], [-2, false]]) {
    const col = far ? v.bodyD : v.leg;
    const step = o.walk !== undefined ? Math.sin((o.walk + (far ? 0.5 : 0)) * Math.PI * 2) : 0, lift = Math.max(0, step) * 3, dx = -step * 3;
    if (o.fly) {          // im Flug: Beine nach hinten angelegt
      s += `<path d="M${f(x + 2)} ${f(cy + Hh * 0.6)} L${f(x + 12)} ${f(cy + Hh * 0.9)}" stroke="${far ? '#6A6460' : v.leg}" stroke-width="2.8" stroke-linecap="round"/>`
        + `<path d="M${f(x + 12)} ${f(cy + Hh * 0.9)} l4 -1 m-4 1 l4 2" stroke="${far ? '#6A6460' : v.leg}" stroke-width="1.6" stroke-linecap="round"/>`;
    } else if (o.legsFwd) {
      s += `<path d="M${f(x)} ${f(cy + Hh * 0.5)} L${f(x - 8)} ${f(cy + Hh * 0.5 + 9)}" stroke="${v.leg}" stroke-width="3" stroke-linecap="round"/>`
        + `<path d="M${f(x - 7)} ${f(cy + Hh * 0.5 + 8)} l-6 1 m6 -1 l-5 4 m5 -4 l-1 5" stroke="${v.leg}" stroke-width="1.6" stroke-linecap="round"/>`;
    } else {
      s += `<path d="M${f(x)} ${f(cy + Hh * 0.6)} L${f(x - 1 + dx)} ${f(-1 - lift)}" stroke="${far ? '#6A6460' : v.leg}" stroke-width="3.2" stroke-linecap="round"/>`
        + `<path d="M${f(x - 1 + dx)} ${f(-1 - lift)} l-6 1 m6 -1 l-2 1.2 m2 -1.2 l4 1" stroke="${far ? '#6A6460' : v.leg}" stroke-width="1.8" stroke-linecap="round"/>`
        + `<path d="M${f(x - 7.2 + dx)} ${f(-lift)} l-1.2 0.6 M${f(x + 3 + dx)} ${f(-lift)} l1 0.6" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`;
      // Hosen: Federn über dem Lauf
      s += `<path d="M${f(x - 4)} ${f(cy + Hh * 0.4)} L${f(x + 4)} ${f(cy + Hh * 0.4)} L${f(x + 2.5)} ${f(cy + Hh * 1.0 + 3)} L${f(x)} ${f(cy + Hh * 1.0 + 1)} L${f(x - 2.5)} ${f(cy + Hh * 1.0 + 3)} Z" fill="${col}"/>`;
    }
  }
  // Rumpf: vorn hoch (aufrecht wie ein Geier), Schwanz hinten unten
  const outline = v.angular
    ? `M${f(-L * 0.9)} ${f(cy - 2)} L${f(-L * 0.55)} ${f(top - 1)} L${f(-L * 0.1)} ${f(top - 3 - hump)} L${f(L * 0.55)} ${f(top + 3)} L${f(L * 1.45)} ${f(cy + Hh * 0.55)} L${f(L * 1.3)} ${f(cy + Hh * 0.85)} L${f(L * 0.5)} ${f(bot)} L${f(-L * 0.4)} ${f(bot - 2)} Z`
    : v.round
      ? `M${f(-L * 0.9)} ${f(cy - 2)} C${f(-L * 1.0)} ${f(top - 4)} ${f(L * 0.3)} ${f(top - 6)} ${f(L * 0.8)} ${f(top + 4)} L${f(L * 1.3)} ${f(cy + Hh * 0.6)} L${f(L * 1.15)} ${f(cy + Hh * 0.85)} C${f(L * 0.8)} ${f(bot + 4)} ${f(-L * 0.6)} ${f(bot + 4)} ${f(-L * 0.9)} ${f(cy - 2)} Z`
      : `M${f(-L * 0.9)} ${f(cy - 2)} C${f(-L * 0.95)} ${f(top - 2)} ${f(-L * 0.1)} ${f(top - 5)} ${f(L * 0.6)} ${f(top + 3)} L${f(L * 1.45)} ${f(cy + Hh * 0.55)} L${f(L * 1.3)} ${f(cy + Hh * 0.85)} C${f(L * 0.7)} ${f(bot + 2)} ${f(-L * 0.6)} ${f(bot + 2)} ${f(-L * 0.9)} ${f(cy - 2)} Z`;
  let body = `<path d="${outline}" fill="${v.body}"/>`;
  // Brust etwas heller
  body += `<path d="M${f(-L * 0.85)} ${f(cy)} C${f(-L * 0.8)} ${f(bot)} ${f(-L * 0.1)} ${f(bot + 1)} ${f(L * 0.2)} ${f(bot - 1)} C${f(-L * 0.2)} ${f(cy + 3)} ${f(-L * 0.5)} ${f(cy - 3)} ${f(-L * 0.85)} ${f(cy)} Z" fill="${v.bodyL}"/>`;
  // gefalteter Flügel auf der Seite (nur wenn nicht ausgebreitet): Binde, Handschwingen hinten über den Schwanz
  if (sp < 0.15) {
    const wTop = top + (v.angular ? 0 : 1) - hump * 0.6;
    body += v.angular
      ? `<path d="M${f(-L * 0.55)} ${f(top + 3)} L${f(-L * 0.1)} ${f(wTop - 1)} L${f(L * 0.6)} ${f(top + 4)} L${f(L * 1.65)} ${f(cy + Hh * 0.35)} L${f(L * 1.1)} ${f(cy + Hh * 0.6)} L${f(-L * 0.2)} ${f(cy + Hh * 0.6)} Z" fill="${v.bodyD}"/>`
      : `<path d="M${f(-L * 0.55)} ${f(top + 3)} C${f(-L * 0.2)} ${f(wTop - 2)} ${f(L * 0.5)} ${f(top + 1)} ${f(L * 1.65)} ${f(cy + Hh * 0.35)} L${f(L * 1.1)} ${f(cy + Hh * 0.6)} C${f(L * 0.5)} ${f(cy + Hh * 0.8)} ${f(-L * 0.2)} ${f(cy + Hh * 0.7)} ${f(-L * 0.55)} ${f(top + 3)} Z" fill="${v.bodyD}"/>`;
    body += `<path d="M${f(-L * 0.35)} ${f(cy - Hh * 0.1)} L${f(L * 0.75)} ${f(cy - Hh * 0.05)} L${f(L * 0.95)} ${f(cy + Hh * 0.3)} L${f(-L * 0.15)} ${f(cy + Hh * 0.35)} Z" fill="${v.band}"/>`;
    for (let i = 0; i < 4; i++) body += `<path d="M${f(L * (0.85 + i * 0.12))} ${f(cy + Hh * (0.05 + i * 0.07))} L${f(L * (1.25 + i * 0.12))} ${f(cy + Hh * (0.25 + i * 0.08))}" stroke="${v.body}" stroke-width="0.9" stroke-linecap="round"/>`;
    if (v.shoulder) body += `<path d="M${f(-L * 0.5)} ${f(top + 3)} L${f(-L * 0.1)} ${f(wTop)} L${f(L * 0.35)} ${f(top + 3)} L${f(-L * 0.25)} ${f(cy - Hh * 0.15)} Z" fill="${v.shoulder}"/>`;
  }
  // Hals kahl, Krause am Ansatz, Kopf vorn oben (beim Alarm weiter vor und tiefer)
  const r = 5 * v.hs;
  const nx = -L * 0.75, ny = top + 3;
  const hx = -L * 0.95 - 3 - (o.headDx || 0) - sp * 6, hy = top - 8 + (v.headLow || 0) + (o.headDy || 0) + sp * 4 - (v.round ? 2 : 0);
  const neck = `<path d="M${f(nx - 3)} ${f(ny)} L${f(hx - r * 0.3)} ${f(hy + r * 0.4)} L${f(hx + r * 0.6)} ${f(hy + r * 0.3)} L${f(nx + 4)} ${f(ny + 1)} Z" fill="${v.skin}"/>`;
  let ruff = '';
  { // gezackter Federkragen
    const rx = 8 * (v.round ? 1.25 : 1), ry = 5.5 * (v.round ? 1.2 : 1), n = 12;
    let d = '';
    for (let i = 0; i <= n; i++) { const a = Math.PI * 2 * i / n, k = i % 2 ? 1 : (v.round ? 0.86 : 0.72);
      d += `${i ? 'L' : 'M'}${f(nx + 1 + Math.cos(a) * rx * k)} ${f(ny + Math.sin(a) * ry * k)} `; }
    ruff = v.round ? `<ellipse cx="${f(nx + 1)}" cy="${f(ny)}" rx="${f(rx * 0.95)}" ry="${f(ry * 0.95)}" fill="${v.ruff}"/>` : `<path d="${d}Z" fill="${v.ruff}"/>`;
  }
  // ausgebreiteter naher Flügel (nach links oben, vor dem Körper)
  const nearW = sp > 0 ? `<g transform="translate(${f(shX)} ${f(shY)}) rotate(${f(o.wingA ?? 18 + 14 * sp)}) scale(${f(-(0.4 + 0.6 * sp))} 1)">${wing(v, 62, { bend: o.bend })}</g>` : '';
  s += `<g transform="rotate(${f(o.tilt || 0)} 0 ${f(cy)})">${body}${nearW}${neck}${ruff}<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(o.headRot || 0)})${o.turn ? ' scale(-1 1)' : ''}">${head(v, o)}</g></g>`;
  s = `<g transform="scale(${SIZE.v})">${s}</g>`;
  if (o.lift) s = (o.fly || o.noShadow ? "" : `<ellipse cx="3" cy="${f(o.lift)}" rx="${f(L * 1.1)}" ry="3" fill="${INK}" opacity="0.12"/>`) + `<g transform="translate(0 ${f(-o.lift)})">${s}</g>`;
  return s;
}

// kreist über der Karte: von oben gesehen, Kopf nach oben, Flügel waagrecht, Schatten am Boden (o.shadowDy)
function soar(o = {}) {
  const v = V(), S = 58, sd = o.shadowDy ?? 60;
  const shape = (fill, far) => `<g transform="translate(-5 0) scale(${f(o.flex ?? 1)} 1)">${wing({ ...v, band: far ? fill : v.band, body: fill, bodyD: fill, shoulder: far ? null : v.shoulder }, S, { far })}</g>`;
  const fig = (shadow) => {
    const col = shadow ? INK : v.body;
    let s = `<g transform="translate(0 -2)">${shadow ? shape(col, true) : shape(col)}</g><g transform="translate(0 -2) scale(-1 1)">${shadow ? shape(col, true) : shape(col)}</g>`;
    // Rumpf, Schwanzfächer, Krause, Kopf
    s += `<path d="M-6 6 L-10 26 L0 30 L10 26 L6 6 Z" fill="${shadow ? col : v.bodyD}"/>`;
    s += `<ellipse cx="0" cy="2" rx="7.5" ry="14" fill="${col}"/>`;
    if (!shadow) s += `<ellipse cx="0" cy="-10" rx="6.5" ry="4" fill="${v.ruff}"/><ellipse cx="0" cy="-15" rx="3.2" ry="4.2" fill="${v.skin}"/><path d="M-1.6 -19 L0 -24 L1.6 -19 Z" fill="${v.beak}"/>`;
    else s += `<ellipse cx="0" cy="-14" rx="4" ry="6" fill="${col}"/>`;
    return s;
  };
  const sh = `<g transform="translate(0 ${sd}) rotate(${o.rot || 0})" opacity="0.18">${fig(true)}</g>`, me = `<g transform="rotate(${o.rot || 0})">${fig(false)}</g>`;
  return o.shadowOnly ? sh : o.noShadow ? me : sh + me;
}


// ---------- Bewegungen (p 0..1, Schleife) ----------
// Seitlich nur Blick nach links (im Spiel gespiegelt), keine Rückansicht; in der Luft auch seitlich (Andre, 11. Dezember 2026)
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (1 - Math.cos(Math.PI * (p - a) / (b - a))) / 2);
const blinkAt = (p, a) => p > a && p < a + 0.05;

// stehen: Kopf dreht sich langsam, schaut, zwinkert
const idle = (p = 0) => pose({ headRot: Math.sin(p * TAU) * 6, headDy: Math.sin(p * TAU * 2) * 0.6, eye: blinkAt(p, 0.6) ? 'closed' : 'open' });
// schaut zurück: nur der Kopf dreht sich über die Schulter (Andre, 28. Dezember 2026)
const idleLook = (p = 0) => pose({ headRot: Math.sin(p * TAU) * 4, headDy: Math.sin(p * TAU * 2) * 0.6, turn: true, eye: blinkAt(p, 0.6) ? 'closed' : 'open' });
// laufen: schwerfälliges Wackeln, Flügel bleiben angelegt
const walk = (p) => pose({ walk: p, tilt: Math.sin(p * TAU) * 4, headDy: -Math.abs(Math.sin(p * TAU)) * 1.5, headDx: Math.sin(p * TAU) * 1.5 });
// fressen: Kopf runter zum Futter, zweimal zupfen, reißen (Ruck nach oben), schlucken
const eat = (p) => { const down = bump(p, 0.05, 0.3) + bump(p, 0.3, 0.55), tear = bump(p, 0.55, 0.7), sw = bump(p, 0.75, 0.95);
  return pose({ tilt: -12 * (down + tear * 0.6), headDy: 16 * down + 10 * tear - 3 * sw, headDx: 6 * down + 4 * tear, headRot: -25 * down + 15 * tear, open: 14 * tear, eye: blinkAt(p, 0.85) ? 'closed' : 'open' }); };
// Alarm: Flügel schnell aus, Schnabel auf, faucht, Flügel zittern, Kopf vor (Schleife: bleibt offen)
const alarm = (p) => pose({ spread: 1, wingA: 30 + Math.sin(p * TAU * 3) * 4, open: 18 + 6 * Math.sin(p * TAU * 2), eye: 'angry', headDx: 2 + Math.sin(p * TAU) * 1.5, headDy: 2 });
// Flügel ausbreiten (Übergang in den Alarm): einmal
const spreadUp = (p) => { const k = ramp(p, 0, 0.6);
  return pose({ spread: Math.max(0.16, k), wingA: 10 + 22 * k, open: 22 * ramp(p, 0.4, 0.8), eye: p > 0.3 ? 'angry' : 'open', headDx: 2 * k, headDy: 2 * k }); };
// auffliegen: zwei schwere Hüpfer mit Flügelschlag, dann hebt er ab
const takeoff = (p) => { const k = ramp(p, 0, 0.2), w = Math.cos(p * TAU * 3);
  const hop = Math.abs(Math.sin(p * TAU * 1.5)) * 4 * (1 - ramp(p, 0.5, 0.6)), up = ramp(p, 0.55, 1) * 34;
  return pose({ spread: Math.max(0.16, k), wingA: 15 + 35 * w, lift: hop + up, tilt: -6 - 10 * ramp(p, 0.4, 1), fly: p > 0.6, dx: 0 }); };
// fliegen (seitlich): langsamer, kräftiger Flügelschlag. Ohne Höhe: im Spiel hebt a.lift ihn an (Fußpunkt bleibt am Boden darunter)
const fly = (p) => pose({ spread: 1, fly: true, wingA: 10 + 38 * Math.cos(p * TAU), lift: 0.01 + Math.sin(p * TAU) * 2, tilt: -16 });
// gleiten (seitlich, Sinkflug zum Futter): Flügel waagrecht, nur Finger zittern
const glide = (p) => pose({ spread: 1, fly: true, wingA: -2 + Math.sin(p * TAU * 2) * 2, lift: 0.01 + Math.sin(p * TAU) * 1, tilt: -18 });
// landen: Beine vor, Flügel bremsen hoch, setzt auf, schüttelt, legt Flügel an
const land = (p) => { const down = ramp(p, 0, 0.45), fold = ramp(p, 0.55, 0.95);
  if (p < 0.5) return pose({ spread: 1, legsFwd: true, wingA: 35 + 15 * Math.sin(p * TAU * 2), lift: 32 * (1 - down), tilt: 8 - 8 * down });
  return pose({ spread: Math.max(0.16, 1 - fold), wingA: 35 - 25 * fold, lift: 2 * bump(p, 0.5, 0.62), headRot: Math.sin(p * TAU * 3) * 6 * bump(p, 0.6, 0.9) }); };
// kreisen (von oben, Schleife): leichte Schräglage, Flügel biegen sich etwas, dreht dabei eine Runde (rot setzt das Spiel)
const soarLoop = (p) => soar({ flex: 1 - 0.06 * (1 + Math.sin(p * TAU * 2)) / 2, shadowDy: 70 });
// Flügelschlag von oben (zum Steigen und beim Folgen in der Schlange)
const flapTop = (p) => soar({ flex: 0.7 + 0.3 * Math.cos(p * TAU), shadowDy: 40 });
// schlafen (Nacht): Kopf tief in die Krause gezogen, Augen zu, atmet
const sleep = (p) => pose({ headDy: 9, headDx: -5, headRot: -10, eye: 'closed', tilt: -3 + Math.sin(p * TAU) * 1, lift: 0 });
// rufen (beim Aufnehmen): Hals vor, tiefes Fauchen und Grunzen, Schnabel zweimal auf
const call = (p) => pose({ headDx: 4 * bump(p, 0, 1), headDy: 3 * bump(p, 0, 1), open: 22 * (bump(p, 0.08, 0.42) + bump(p, 0.52, 0.88)), tilt: -5 * bump(p, 0, 1), eye: 'open' });
// freuen: hüpft, Flügel halb offen, Augen zu
const joy = (p) => { const h = Math.abs(Math.sin(p * TAU * 2));
  return pose({ lift: h * 7, spread: 0.6, wingA: 20 + h * 20, eye: 'happy', headRot: Math.sin(p * TAU * 2) * 8 }); };

// hinterherhüpfen (in Ivys Schlange, Test 11. Dezember 2026): vier schwere Schritte mit halb offenen Flügeln, dann ein
// längerer Sprung (ducken, Flügel einmal sanft hoch, Beine vor zum Aufsetzen, einfedern)
const hop = (p) => {
  if (p < 0.6) { const q = p / 0.6, sw = Math.sin(q * TAU * 2);
    return pose({ walk: q * 2, spread: 0.4, wingA: 18 + sw * 3, bend: 40 + sw * 4, tilt: sw * 3 - 2, headDy: -Math.abs(sw) * 1.2, headDx: sw * 1.2 }); }
  const q = (p - 0.6) / 0.4, air = ramp(q, 0.15, 0.2) * (1 - ramp(q, 0.8, 0.85)), up = Math.sin(Math.PI * Math.min(1, Math.max(0, (q - 0.15) / 0.7)));
  const crouch = bump(q, 0, 0.18) + bump(q, 0.82, 1), h = 16 * up * SIZE.v;
  // Schatten bleibt am Boden (pose mit lift legt ihn falsch), der Vogel hebt sich darüber
  const sh = `<ellipse cx="4" cy="0" rx="${f(30 - h * 0.4)}" ry="${f(3.5 - h * 0.05)}" fill="${INK}" opacity="${f(0.16 - h * 0.003)}"/>`;
  return sh + `<g transform="translate(0 ${f(-h)})">${pose({ noShadow: true, spread: 0.4 + 0.35 * air, wingA: 16 + 22 * bump(q, 0.1, 0.75), bend: 40 * (1 - 0.8 * bump(q, 0.1, 0.75)), legsFwd: q > 0.55 && q < 0.88,
    tilt: -4 - 6 * crouch + 6 * up, headDy: 3 * crouch, headDx: 2 * crouch })}</g>`; };

// Schatten am Boden, wenn er fliegt: Draufsicht-Umriss, einfarbig, flach ins Iso-Raster gelegt (y halb).
// 16 Bilder = 16 Flugrichtungen: Bild i zeigt den Kopf bei i * 22,5° im Uhrzeigersinn von „oben“ (−y auf dem Boden).
const shadow = (p) => `<g transform="scale(${SIZE.v} ${SIZE.v * 0.5})"><g opacity="1" fill="${INK}">${soar({ rot: p * 360, shadowOnly: true, shadowDy: 0 }).replace('opacity="0.18"', '')}</g></g>`;
// Bild fürs HUD, die Holo-Tafel und das Tierbuch: stehend
const icon = () => pose({ noShadow: true });

// Zellen gemessen (getBBox über alle Bilder, normale und seltene Varianten, +2 Rand), 11. Dezember 2026
const CELLS = {
  idle: { CW: 94, CH: 68, FX: 49, FY: 62 }, idleLook: { CW: 100, CH: 68, FX: 49, FY: 62 },
  walk: { CW: 99, CH: 71, FX: 52, FY: 65 },
  eat: { CW: 110, CH: 70, FX: 62, FY: 63 },
  spreadUp: { CW: 171, CH: 102, FX: 88, FY: 94 },
  alarm: { CW: 174, CH: 104, FX: 90, FY: 96 },
  takeoff: { CW: 186, CH: 162, FX: 101, FY: 142 },
  fly: { CW: 188, CH: 162, FX: 103, FY: 116 },
  glide: { CW: 181, CH: 86, FX: 96, FY: 66 },
  land: { CW: 177, CH: 184, FX: 92, FY: 147 },
  sleep: { CW: 91, CH: 63, FX: 45, FY: 57 },
  call: { CW: 102, CH: 66, FX: 56, FY: 60 },
  joy: { CW: 140, CH: 108, FX: 73, FY: 96 },
  hop: { CW: 172, CH: 138, FX: 90, FY: 115 },
  shadow: { CW: 168, CH: 86, FX: 84, FY: 43 } };
const CELL = CELLS.idle;
const TRAVEL = 8;
const ANIMS = { idle, idleLook, walk, eat, alarm, spreadUp, takeoff, fly, glide, land, soarLoop, flapTop, sleep, call, joy, hop, shadow };

module.exports = { ...ANIMS, ANIMS, icon, CELL, CELLS, TRAVEL, VARIANTS, VARIANT, SIZE, RARE, LOOK, setLook, pose, head, soar };
