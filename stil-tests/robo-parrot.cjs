// Robo-Papagei (Begleiter, plan.md 4.9): aus Schrott gebauter kleiner Roboter-Vogel aus der Gegenwart.
// Seitlich gesehen, Blick nach links, Fußpunkt (0,0). Darf bunt sein, aber nur in den Farben der Oberfläche.
// Noch im Entwurf: 4 Varianten (VARIANTS), ausgewählt über VARIANT.id.
const { f } = require('./rig.cjs');
const K = {
  ink: '#2C3A44', cream: '#F7EEDC', creamD: '#E3D6BC', teal: '#3E9E9A', tealD: '#2E7C74', tealL: '#5DB7B2',
  coral: '#E9876D', coralD: '#C96B53', ochre: '#E8B84E', ochreD: '#C89436', metal: '#A3AFB8', metalD: '#7E8B95',
  panel: '#3B4F63', lens: '#8FD3CC', rust: '#B5714A',
};

const VARIANTS = {
  A: { label: 'Blechdose: runder Dosenkörper, ein großes Kamera-Auge, Federn aus Sprungfedern',
    body: 'can', head: 'dome', eye: 'lens', crest: 'springs', wing: 'plate', tail: 'strips', fly: 'flap',
    col: K.teal, colD: K.tealD, colL: K.tealL, beak: K.coral, beakD: K.coralD, wingC: K.ochre, wingD: K.ochreD },
  B: { label: 'Schrottvogel: Flicken, zwei verschiedene Augen, lockere Schraube, Gabel als Schwanz',
    body: 'scrap', head: 'dome', eye: 'odd', crest: 'bolts', wing: 'odd', tail: 'fork', fly: 'flap',
    col: K.ochre, colD: K.ochreD, colL: '#F0CC74', beak: K.coral, beakD: K.coralD, wingC: K.teal, wingD: K.tealD },
  C: { label: 'Mini-Heli: Ei-Körper, Sichtfenster, Propeller statt Haube, schwebt ruhig statt zu flattern',
    body: 'egg', head: 'visor', eye: 'visor', crest: 'prop', wing: 'stub', tail: 'rotor', fly: 'hover',
    col: K.cream, colD: K.creamD, colL: '#FFFFFF', beak: K.coral, beakD: K.coralD, wingC: K.teal, wingD: K.tealD },
  D: { label: 'Kofferradio: kantiger Kasten mit Lautsprecher am Bauch (plappert Rufe nach), Drehknopf-Auge',
    body: 'box', head: 'box', eye: 'dial', crest: 'antenna', wing: 'plate', tail: 'strips', fly: 'flap',
    col: K.coral, colD: K.coralD, colL: '#F2A48E', beak: K.ochre, beakD: K.ochreD, wingC: K.cream, wingD: K.creamD },
};
// E: C (Mini-Heli) mit dem Drehknopf-Auge von D, winzige Flügel, Solarpaneel auf dem Körper (Wunsch von Andre, 4. Dezember 2026)
const E = { ...VARIANTS.C, head: 'dome', eye: 'dial' };
VARIANTS.E1 = { ...E, label: 'Paneel flach auf dem Rücken, Stummelflügel darunter', solar: 'back', wing: 'tiny', wingAt: [1, -14] };
VARIANTS.E2 = { ...E, label: 'Paneel vorn auf der Brust (wie ein Display), Stummelflügel hinten oben', solar: 'chest', wing: 'tiny', wingAt: [3, -21] };
VARIANTS.E3 = { ...E, label: 'Paneel als gebogener Streifen über den ganzen Rücken, Flügel als Flosse am Gürtel', solar: 'wide', wing: 'fin', wingAt: [1, -16] };
VARIANTS.E4 = { ...E, label: 'wie E1, aber zweifarbig: Kopf türkis, Gürtel koralle', solar: 'back', wing: 'tiny', wingAt: [1.5, -18.5],
  headCol: [K.teal, K.tealD, K.tealL], beltCol: K.coral };
// E5: E2 mit den Augen von E4 (Andre, 4. Dezember 2026). Auf dem cremefarbenen Kopf verschwindet der helle Augenring,
// darum bekommt er einen türkisen Rand; so wirkt das Auge wie bei E4 auf dem türkisen Kopf.
VARIANTS.E5 = { ...VARIANTS.E2, label: 'E2 mit den Augen von E4 (heller Ring mit türkisem Rand)', eyeRim: K.teal };
const VARIANT = { id: 'E4' };               // gewählt am 4. Dezember 2026 (nach E5 doch E4)
const V = () => VARIANTS[VARIANT.id];

// Solarpaneel auf dem Rücken: lädt sich nach dem Rundflug auf (charge 0..1 = helle Zellen)
const solar = (x, y, charge = 1) => {
  let cells = '';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
    cells += `<rect x="${f(x + 0.6 + i * 2.6)}" y="${f(y + 0.6 + j * 3)}" width="2.1" height="2.5" fill="${(i + j * 3) / 6 < charge ? K.lens : '#4E6378'}"/>`;
  return `<g transform="rotate(-24 ${x} ${y})"><rect x="${x}" y="${y}" width="8.6" height="6.8" rx="0.6" fill="${K.panel}"/>${cells}</g>`;
};
// Solarpaneel auf dem Körper (v.solar): back, chest, wide
function bodySolar(v, by, charge) {
  const cell = (pts, i, n) => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${i / n < charge ? K.lens : '#4E6378'}"/>`;
  if (v.solar === 'wide') {
    const P = (a, r) => [10 * r * Math.cos(a * Math.PI / 180), by - 16 + 12 * r * Math.sin(a * Math.PI / 180)];
    let out = `<path d="M${[P(-98, 0.56), P(-12, 0.56), P(-12, 0.97), P(-98, 0.97)].map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${K.panel}"/>`;
    for (let k = 0; k < 4; k++) { const a0 = -95 + k * 20.5, a1 = a0 + 18;
      out += cell([P(a0, 0.62), P(a1, 0.62), P(a1, 0.92), P(a0, 0.92)], k, 4); }
    return out;
  }
  const [cx, cy, rot] = v.solar === 'chest' ? [-5.2, by - 21.5, -22] : [4.2, by - 22.5, 30];
  let out = `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${rot})"><rect x="-3.8" y="-3" width="7.6" height="6" rx="0.6" fill="${K.panel}"/>`;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
    out += `<rect x="${f(-3.3 + i * 2.4)}" y="${f(-2.5 + j * 2.8)}" width="2" height="2.4" fill="${(i + j * 3) / 6 < charge ? K.lens : '#4E6378'}"/>`;
  return out + '</g>';
}
const rivet = (x, y, r = 0.7) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${K.ink}" opacity="0.45"/>`;

function bodyShape(v, by) {
  if (v.body === 'can') return `
    <rect x="-9" y="${f(by - 28)}" width="18" height="23" rx="5" fill="${v.col}"/>
    <path d="M-9 ${f(by - 23)} L-9 ${f(by - 10)} C-9 ${f(by - 7)} -7 ${f(by - 5)} -4 ${f(by - 5)} L-4 ${f(by - 28)} C-7 ${f(by - 28)} -9 ${f(by - 26)} -9 ${f(by - 23)} Z" fill="${v.colL}"/>
    <path d="M4 ${f(by - 28)} L4 ${f(by - 5)} C7 ${f(by - 5)} 9 ${f(by - 7)} 9 ${f(by - 10)} L9 ${f(by - 23)} C9 ${f(by - 26)} 7 ${f(by - 28)} 4 ${f(by - 28)} Z" fill="${v.colD}"/>
    <rect x="-9" y="${f(by - 21)}" width="18" height="1.6" fill="${K.metal}"/><rect x="-9" y="${f(by - 12)}" width="18" height="1.6" fill="${K.metal}"/>
    ${rivet(-6, by - 20.2)}${rivet(-1, by - 20.2)}${rivet(-6, by - 11.2)}${rivet(-1, by - 11.2)}`;
  if (v.body === 'scrap') return `
    <path d="M-8 ${f(by - 27)} L5 ${f(by - 29)} L10 ${f(by - 22)} L9 ${f(by - 8)} L3 ${f(by - 4)} L-6 ${f(by - 5)} L-10 ${f(by - 13)} Z" fill="${v.col}"/>
    <path d="M-8 ${f(by - 27)} L-3 ${f(by - 27.6)} L-4 ${f(by - 5)} L-6 ${f(by - 5)} L-10 ${f(by - 13)} Z" fill="${v.colL}"/>
    <path d="M5 ${f(by - 29)} L10 ${f(by - 22)} L9 ${f(by - 8)} L3 ${f(by - 4)} L4 ${f(by - 16)} Z" fill="${v.colD}"/>
    <path d="M-7 ${f(by - 18)} L0 ${f(by - 19)} L0.6 ${f(by - 11)} L-6.4 ${f(by - 10)} Z" fill="${K.teal}"/>
    ${rivet(-6, by - 17.4, 0.6)}${rivet(-0.8, by - 18, 0.6)}${rivet(-0.4, by - 12, 0.6)}${rivet(-5.6, by - 11.2, 0.6)}
    <path d="M-5 ${f(by - 24)} L-1 ${f(by - 23.4)}" stroke="${K.rust}" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`;
  if (v.body === 'egg') return `
    <ellipse cx="0" cy="${f(by - 16)}" rx="10" ry="12" fill="${v.col}"/>
    <path d="M-10 ${f(by - 16)} A10 12 0 0 1 -2 ${f(by - 27.8)} C-6 ${f(by - 23)} -7 ${f(by - 15)} -4 ${f(by - 4.4)} A10 12 0 0 1 -10 ${f(by - 16)} Z" fill="${v.colL}"/>
    <path d="M10 ${f(by - 16)} A10 12 0 0 1 0 ${f(by - 4)} C4 ${f(by - 9)} 5 ${f(by - 20)} 3 ${f(by - 27.6)} A10 12 0 0 1 10 ${f(by - 16)} Z" fill="${v.colD}"/>
    <path d="M-10 ${f(by - 15)} C-4 ${f(by - 13)} 4 ${f(by - 13)} 10 ${f(by - 15)}" stroke="${v.beltCol || K.teal}" stroke-width="1.6" fill="none"/>`;
  // box (Kofferradio)
  return `
    <rect x="-10" y="${f(by - 27)}" width="20" height="22" rx="2" fill="${v.col}"/>
    <rect x="-10" y="${f(by - 27)}" width="5" height="22" rx="1.5" fill="${v.colL}"/>
    <rect x="5" y="${f(by - 27)}" width="5" height="22" rx="1.5" fill="${v.colD}"/>
    <circle cx="-2.5" cy="${f(by - 14)}" r="5.6" fill="${K.cream}"/>
    <circle cx="-2.5" cy="${f(by - 14)}" r="4.4" fill="${K.panel}"/>
    <g fill="${K.lens}" opacity="0.8">${[[-4.4, -1.8], [-2.5, -1.8], [-0.6, -1.8], [-4.4, 0], [-2.5, 0], [-0.6, 0], [-4.4, 1.8], [-2.5, 1.8], [-0.6, 1.8]]
      .map(([x, y]) => `<circle cx="${f(x)}" cy="${f(by - 14 + y)}" r="0.6"/>`).join('')}</g>
    <rect x="-9" y="${f(by - 26)}" width="14" height="2.4" rx="1" fill="${K.cream}"/>
    <rect x="-1" y="${f(by - 26)}" width="1" height="2.4" fill="${K.coralD}"/>
    <path d="M-6 ${f(by - 27)} L-4 ${f(by - 31)} L4 ${f(by - 31)} L6 ${f(by - 27)}" fill="none" stroke="${K.ink}" stroke-width="1.2"/>`;
}

function crest(v, o, R) {
  const up = o.crestUp || 0;
  if (v.crest === 'springs') {
    let s = '';
    [[-0.5, -55], [0.6, -35], [1.6, -15]].forEach(([dx, a0], i) => {
      const a = (a0 - 70 * (1 - up) * (i === 0 ? 0.5 : 1)) * Math.PI / 180, L = 9 - i;
      const bx = dx * R * 0.4, bY = -R * 0.9;
      let d = `M${f(bx)} ${f(bY)}`;
      for (let k = 1; k <= 6; k++) {
        const t = k / 6, side = (k % 2 ? 1 : -1) * 1.3;
        d += ` L${f(bx + Math.cos(a) * L * t - Math.sin(a) * side)} ${f(bY + Math.sin(a) * L * t + Math.cos(a) * side)}`;
      }
      const tx = bx + Math.cos(a) * L, ty = bY + Math.sin(a) * L;
      s += `<path d="${d}" fill="none" stroke="${K.metalD}" stroke-width="0.9" stroke-linejoin="round"/><circle cx="${f(tx)}" cy="${f(ty)}" r="1.5" fill="${i === 0 ? K.coral : K.ochre}"/>`;
    });
    return s;
  }
  if (v.crest === 'bolts') {
    let s = '';
    [[-0.4, -100], [0.4, -75], [1.2, -50]].forEach(([dx, a0], i) => {
      const a = (a0 + 40 * (1 - up)) * Math.PI / 180, L = 6 - i * 0.8;
      const bx = dx * R * 0.5, bY = -R * 0.85, tx = bx + Math.cos(a) * L, ty = bY + Math.sin(a) * L;
      s += `<path d="M${f(bx)} ${f(bY)} L${f(tx)} ${f(ty)}" stroke="${K.metalD}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M${f(tx - 1.6)} ${f(ty - 0.8)} L${f(tx + 1.6)} ${f(ty + 0.8)}" stroke="${K.metal}" stroke-width="2.4" stroke-linecap="round"/>`;
    });
    return s;
  }
  if (v.crest === 'prop') {
    // spin: 0 = Blätter stehen (Winkel propA), 1 = verwischt; dazwischen verwischt mit blassen Blättern
    const spin = o.spin == null ? (o.propA == null ? 0.35 : 0) : o.spin;
    const y = -R - 5.4;
    const blades = (op) => {
      if (o.propA == null) return `<path d="M0 ${f(y)} L-11 ${f(y - 1.2)} L-11 ${f(y + 0.8)} Z M0 ${f(y)} L8 ${f(y + 1.2)} L8 ${f(y - 0.8)} Z" fill="${K.coral}" opacity="${op}"/>`;
      const c = Math.cos(o.propA * Math.PI / 180), L = 10.5 * c, t = 1 + 0.6 * Math.abs(Math.sin(o.propA * Math.PI / 180));
      return `<path d="M0 ${f(y)} L${f(-L)} ${f(y - t)} L${f(-L)} ${f(y + t * 0.7)} Z M0 ${f(y)} L${f(L)} ${f(y + t)} L${f(L)} ${f(y - t * 0.7)} Z" fill="${c > 0 ? K.coral : K.coralD}" opacity="${op}"/>`;
    };
    const blur = `<ellipse cx="0" cy="${f(y)}" rx="12" ry="1.8" fill="${K.metal}" opacity="${f(0.55 * spin)}"/><ellipse cx="0" cy="${f(y)}" rx="6.5" ry="1.1" fill="${K.metal}" opacity="${f(0.6 * spin)}"/>`;
    return `<rect x="-0.7" y="${f(-R - 5)}" width="1.4" height="5" fill="${K.metalD}"/>
      ${spin > 0 ? blur : ''}${spin < 1 ? blades(spin > 0 ? 0.35 : 1) : ''}
      <circle cx="0" cy="${f(y)}" r="1.4" fill="${K.ink}"/>`;
  }
  // antenna (Radio): Teleskop-Antenne mit Kugel, steht beim Plappern steiler
  const a = (-100 + 35 * (1 - up)) * Math.PI / 180, L = 13;
  const bx = R * 0.2, bY = -R * 0.95, tx = bx + Math.cos(a) * L, ty = bY + Math.sin(a) * L;
  return `<path d="M${f(bx)} ${f(bY)} L${f(bx + Math.cos(a) * L * 0.5)} ${f(bY + Math.sin(a) * L * 0.5)}" stroke="${K.metalD}" stroke-width="1.6"/>
    <path d="M${f(bx + Math.cos(a) * L * 0.5)} ${f(bY + Math.sin(a) * L * 0.5)} L${f(tx)} ${f(ty)}" stroke="${K.metal}" stroke-width="1"/>
    <circle cx="${f(tx)}" cy="${f(ty)}" r="1.8" fill="${K.ochre}"/>`;
}

function eye(v, o, R) {
  const ex = -R * 0.3, ey = -R * 0.15;
  if (o.happy && v.eye !== 'visor') return `<path d="M${f(ex - 2.6)} ${f(ey + 0.6)} Q${f(ex)} ${f(ey - 2.8)} ${f(ex + 2.6)} ${f(ey + 0.6)}" fill="none" stroke="${K.ink}" stroke-width="1.4" stroke-linecap="round"/>`;
  if (v.eye === 'lens') return `<circle cx="${f(ex)}" cy="${f(ey)}" r="4" fill="${K.ink}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="2.9" fill="${K.lens}"/>
    <circle cx="${f(ex - 0.4)}" cy="${f(ey)}" r="1.5" fill="${K.ink}"/><circle cx="${f(ex - 1.3)}" cy="${f(ey - 1.2)}" r="0.8" fill="${K.cream}"/>`;
  if (v.eye === 'odd') return `<circle cx="${f(ex)}" cy="${f(ey)}" r="3.4" fill="${K.ink}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="2.4" fill="${K.lens}"/>
    <circle cx="${f(ex - 0.3)}" cy="${f(ey)}" r="1.2" fill="${K.ink}"/><circle cx="${f(ex - 1)}" cy="${f(ey - 0.9)}" r="0.6" fill="${K.cream}"/>
    <circle cx="${f(ex + 4.6)}" cy="${f(ey - 3.4)}" r="1.4" fill="${K.coral}"/><circle cx="${f(ex + 4.3)}" cy="${f(ey - 3.7)}" r="0.45" fill="${K.cream}"/>`;
  if (v.eye === 'dial') {
    const da = ((o.dial == null ? -135 : o.dial) * Math.PI) / 180, lid = Math.min(1, o.lid || 0), r = 3.6;
    let s = `${v.eyeRim ? `<circle cx="${f(ex)}" cy="${f(ey)}" r="4.6" fill="${v.eyeRim}"/>` : ''}<circle cx="${f(ex)}" cy="${f(ey)}" r="${r}" fill="${K.cream}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="2.4" fill="${K.ink}"/>
    <path d="M${f(ex)} ${f(ey)} L${f(ex + Math.cos(da) * 2.3)} ${f(ey + Math.sin(da) * 2.3)}" stroke="${K.ochre}" stroke-width="1" stroke-linecap="round"/><circle cx="${f(ex - 1)}" cy="${f(ey - 1)}" r="0.6" fill="${K.cream}"/>`;
    if (lid > 0.02) {                       // Blechlid schiebt sich von oben über das Auge
      const yc = ey - r + 2 * r * lid, hw = Math.sqrt(Math.max(0, r * r - (yc - ey) ** 2));
      s += `<path d="M${f(ex - hw)} ${f(yc)} A${r} ${r} 0 ${lid > 0.5 ? 1 : 0} 1 ${f(ex + hw)} ${f(yc)} Z" fill="${o.lidCol || K.tealD}"/>
        <path d="M${f(ex - hw)} ${f(yc)} L${f(ex + hw)} ${f(yc)}" stroke="${K.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
    }
    return s;
  }
  // visor: Sichtfenster mit zwei Leucht-Augen
  return `<path d="M${f(-R * 0.95)} ${f(-R * 0.45)} L${f(R * 0.3)} ${f(-R * 0.45)} L${f(R * 0.3)} ${f(R * 0.25)} L${f(-R * 0.85)} ${f(R * 0.25)} Z" fill="${K.panel}"/>
    ${o.happy ? `<path d="M${f(-R * 0.75)} ${f(-R * 0.02)} Q${f(-R * 0.6)} ${f(-R * 0.32)} ${f(-R * 0.45)} ${f(-R * 0.02)} M${f(-R * 0.25)} ${f(-R * 0.02)} Q${f(-R * 0.1)} ${f(-R * 0.32)} ${f(R * 0.05)} ${f(-R * 0.02)}" fill="none" stroke="${K.lens}" stroke-width="1.3" stroke-linecap="round"/>`
      : `<rect x="${f(-R * 0.72)}" y="${f(-R * 0.28)}" width="2.4" height="3.2" rx="1" fill="${K.lens}"/><rect x="${f(-R * 0.22)}" y="${f(-R * 0.28)}" width="2.4" height="3.2" rx="1" fill="${K.lens}"/>`}`;
}

function head(v, o) {
  if (v.headCol) v = { ...v, col: v.headCol[0], colD: v.headCol[1], colL: v.headCol[2] };
  const R = 7.6, open = o.beakOpen || 0;
  const shape = v.head === 'box'
    ? `<rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R - 1}" rx="2" fill="${v.col}"/><rect x="${-R}" y="${-R}" width="${2 * R}" height="3.4" rx="1.5" fill="${v.colL}"/><rect x="${R - 3.4}" y="${-R}" width="3.4" height="${2 * R - 1}" rx="1.5" fill="${v.colD}"/>`
    : `<circle cx="0" cy="0" r="${R}" fill="${v.col}"/>
       <path d="M${-R} 0 A${R} ${R} 0 0 1 ${f(R * 0.4)} ${f(-R * 0.92)} C${f(-R * 0.4)} ${f(-R * 0.6)} ${f(-R * 0.75)} ${f(-R * 0.2)} ${f(-R * 0.7)} ${f(R * 0.5)} Z" fill="${v.colL}"/>
       <path d="M${R} 0 A${R} ${R} 0 0 1 ${f(-R * 0.2)} ${f(R * 0.97)} C${f(R * 0.4)} ${f(R * 0.5)} ${f(R * 0.6)} 0 ${f(R * 0.5)} ${f(-R * 0.86)} A${R} ${R} 0 0 1 ${R} 0 Z" fill="${v.colD}"/>`;
  // Hakenschnabel aus zwei Blechteilen mit Scharnier-Stift
  const beak = `<g transform="translate(${f(-R * 0.8)} ${f(R * 0.05)})">
    <g transform="rotate(${f(-open)} 1 2)"><path d="M1.5 2 L-7 3.6 L-5.6 8.4 L1.5 5.6 Z" fill="${v.beakD}"/></g>
    <path d="M1.5 -4 C-4 -4.5 -8 -1.6 -8.6 2.4 C-8.8 4.4 -8 6.2 -6.6 6.8 C-6.8 4.4 -6 2.6 -3 2 L1.5 2 Z" fill="${v.beak}"/>
    <circle cx="0.4" cy="2" r="1" fill="${K.metalD}"/></g>`;
  const bolt = v.eye === 'odd' ? `<g transform="rotate(${f(o.screw || 0)} 4 3)"><rect x="3.4" y="1.4" width="5" height="1.6" fill="${K.metal}"/><rect x="7.6" y="0.4" width="1.6" height="3.6" fill="${K.metalD}"/></g>` : '';
  return `${crest(v, o, R)}${shape}${bolt}${beak}${o.back ? '' : eye(v, o, R)}`;
}

function wing(v, o, by, near) {
  const sh = v.wingAt ? [v.wingAt[0], by + v.wingAt[1]] : [3, by - 24], col = near ? v.wingC : v.wingD, colD = v.wingD;
  let w;
  if (v.wing === 'tiny') w = `<path d="M${sh[0] - 1} ${f(sh[1] - 1)} L${sh[0] + 6} ${f(sh[1] + 1)} L${sh[0] + 4.6} ${f(sh[1] + 4)} L${sh[0]} ${f(sh[1] + 2.6)} Z" fill="${col}"/>`;
  else if (v.wing === 'fin') w = `<path d="M${sh[0]} ${f(sh[1] - 1)} L${sh[0] + 8} ${f(sh[1] - 3)} L${sh[0] + 6.6} ${f(sh[1] + 1.6)} L${sh[0]} ${f(sh[1] + 2)} Z" fill="${col}"/>`;
  else if (v.wing === 'stub') w = `<path d="M${sh[0] - 1} ${f(sh[1])} L${sh[0] + 9} ${f(sh[1] + 3)} L${sh[0] + 8} ${f(sh[1] + 7)} L${sh[0]} ${f(sh[1] + 5)} Z" fill="${col}"/>`;
  else {
    w = `<path d="M${sh[0] - 2} ${f(sh[1])} L${sh[0] + 7} ${f(sh[1] - 1)} L${sh[0] + 12} ${f(sh[1] + 16)} L${sh[0] + 9} ${f(sh[1] + 15)} L${sh[0] + 8} ${f(sh[1] + 18)} L${sh[0] + 5} ${f(sh[1] + 14)} L${sh[0] + 3} ${f(sh[1] + 16)} L${sh[0] - 1} ${f(sh[1] + 8)} Z" fill="${col}"/>
      <path d="M${sh[0] + 2} ${f(sh[1] + 4)} L${sh[0] + 9} ${f(sh[1] + 9)}" stroke="${colD}" stroke-width="1"/>${rivet(sh[0] + 1, sh[1] + 1.6, 0.6)}`;
    if (v.wing === 'odd' && near) w += `<path d="M${sh[0] + 5} ${f(sh[1] + 6)} L${sh[0] + 10} ${f(sh[1] + 8)} L${sh[0] + 10.6} ${f(sh[1] + 12)} L${sh[0] + 6} ${f(sh[1] + 11)} Z" fill="${K.coral}"/>`;
  }
  return `<g transform="rotate(${f((o.wing || 0) * (near ? 1 : 0.85) + (near ? 0 : -8))} ${sh[0]} ${f(sh[1])})">${w}</g>`;
}

function tail(v, o, by) {
  const r = o.tail || 0;
  let t;
  if (v.tail === 'fork') t = `<path d="M5 ${f(by - 7)} L13 ${f(by + 2)}" stroke="${K.metal}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M12 ${f(by + 1)} L17 ${f(by + 6)} M13 ${f(by)} L19 ${f(by + 4)} M11 ${f(by + 2)} L15 ${f(by + 8)}" stroke="${K.metalD}" stroke-width="1.2" stroke-linecap="round"/>`;
  else if (v.tail === 'rotor') t = `<path d="M6 ${f(by - 9)} L14 ${f(by - 6)}" stroke="${K.metalD}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="15" cy="${f(by - 6)}" r="${o.spin > 0.5 ? 3.4 : 3}" fill="${o.spin > 0.5 ? K.metal : 'none'}" opacity="${o.spin > 0.5 ? 0.5 : 1}" stroke="${K.coral}" stroke-width="${o.spin > 0.5 ? 0 : 1.2}"/>
    <circle cx="15" cy="${f(by - 6)}" r="0.9" fill="${K.ink}"/>`;
  else t = `<path d="M4 ${f(by - 8)} L9 ${f(by - 9)} L16 ${f(by + 6)} L12 ${f(by + 7)} Z" fill="${v.wingD}"/>
    <path d="M6 ${f(by - 8)} L9 ${f(by - 9)} L19 ${f(by + 2)} L16.6 ${f(by + 4)} Z" fill="${v.colD}"/>`;
  return `<g transform="rotate(${f(r)} 6 ${f(by - 7)})">${t}</g>`;
}

const legs = (o) => {
  const ft = (x, col) => o.fly ? `<path d="M${x} -6 L${x + 1.5} -1 M${x + 1.5} -1 L${x - 1} 0.5 M${x + 1.5} -1 L${x + 3.4} 0.2" stroke="${col}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`
    : `<path d="M${x} -6 L${x} -1" stroke="${col}" stroke-width="1.3"/><path d="M${x - 3} 0.4 C${x - 2} -1.4 ${x + 2} -1.4 ${x + 3} 0.4" stroke="${col}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  return ft(3, K.metalD) + ft(-2, K.ink);
};

// o: bob, lean, headRot, beakOpen, crestUp, wing, tail, fly, spin, happy, charge (Solarpaneel 0..1), screw
function pose(o = {}) {
  const v = V();
  const by = o.bob || 0;
  const hov = o.fly && v.fly === 'hover';
  const small = v.wing === 'tiny' || v.wing === 'fin';
  const w = hov ? { ...o, wing: small ? -12 : -20 } : small ? { ...o, wing: (o.wing || 0) * 0.4 } : o;
  const charge = o.charge == null ? 1 : o.charge;
  return `<g transform="scale(${o.back ? -1 : 1} 1)"><g transform="rotate(${f(o.lean || 0)} 0 ${f(by - 14)})">
    ${wing(v, w, by, false)}
    ${tail(v, o, by)}
    ${o.fly ? `<g transform="translate(0 ${f(by)})">${legs(o)}</g>` : legs(o)}
    ${bodyShape(v, by)}
    ${v.solar ? bodySolar(v, by, charge) : solar(4, by - 31, charge)}
    ${wing(v, w, by, true)}
    <g transform="translate(-3 ${f(by - 34)}) rotate(${f(o.headRot || 0)})">${head(v, o)}</g>
  </g></g>`;
}

const stand = {
  perch: () => pose({ headRot: -6, tail: -4 }),
  chatter: () => pose({ headRot: -18, beakOpen: 28, crestUp: 1, bob: -1, wing: -10, tail: 8 }),
  fly: () => pose({ fly: true, lean: -14, wing: -110, tail: 18, headRot: 8, spin: 1, crestUp: 0.6, charge: 0.15 }),
  happy: () => pose({ happy: true, crestUp: 1, bob: -3, wing: -40, beakOpen: 14, tail: 10, screw: 30 }),
};

module.exports = { VARIANTS, VARIANT, pose, stand, K };


// ---------- Bewegungen (Variante E4, gewählt am 4. Dezember 2026) ----------
// Sitzt meist auf Helenas Schulter (girl.HAND.shoulder), schwirrt ab und zu kurz um sie herum (plan.md 4.9).
// Alle Abläufe sind Schleifen, außer lift (Abheben; rückwärts abgespielt = Landen).
const { TAU, bump } = require('./rig.cjs');
const ease = (p, a, b, c) => (p < a ? Math.sin(Math.PI / 2 * p / a) : p < b ? 1 : p < c ? Math.cos(Math.PI / 2 * (p - b) / (c - b)) : 0);
const blinkLid = (p, at) => (p > at && p < at + 0.05 ? Math.sin(Math.PI * (p - at) / 0.05) : 0);

// Sitzen (48): atmet, legt den Kopf schief, Propeller dreht sich langsam wie ein Windrad, Zeiger im Auge zuckt
const idleO = (p) => {
  const tilt = bump(p, 0.15, 0.55), br = Math.sin(TAU * p * 2);
  return { bob: 0.3 * br, headRot: -6 - 18 * tilt + 4 * bump(p, 0.65, 0.8), propA: 360 * p, tail: -2 + 6 * bump(p, 0.8, 0.92),
    wing: -8 * bump(p, 0.6, 0.7), dial: -135 + 60 * bump(p, 0.3, 0.5), lid: blinkLid(p, 0.05) + blinkLid(p, 0.72) };
};
// Schweben (24): Propeller verwischt, Körper wippt sanft auf und ab, Flügelchen zittern, Beine hängen
const hoverO = (p) => {
  const w = Math.sin(TAU * p);
  return { fly: true, spin: 1, bob: -1.4 * w, lean: -4 + 2 * Math.sin(TAU * p + 1), wing: -12 + 8 * Math.sin(TAU * p * 4),
    tail: 6 + 3 * w, headRot: 4 + 2 * Math.sin(TAU * p + 2), dial: -135 };
};
// Abheben (24, einmal): duckt sich, Propeller läuft an (Blätter werden schneller, dann verwischt), stößt sich ab
const liftO = (p) => {
  const crouch = bump(p, 0, 0.45), up = p > 0.45 ? (p - 0.45) / 0.55 : 0;
  const turns = 0.5 * p * p * 6;                     // beschleunigt
  return { fly: p > 0.45, spin: Math.min(1, Math.max(0, (p - 0.25) / 0.3)), propA: 360 * turns, bob: 1.2 * crouch - 3 * Math.sin(Math.PI / 2 * up),
    lean: -6 * up, wing: -14 * crouch - 10 * up, tail: 8 * up, headRot: -6 + 10 * up, dial: -135 };
};
// Plappern (24, auf der Schulter): Schnabel klappert schnell, Kopf wippt, Zeiger kreist (spielt einen Ruf ab)
const chatterO = (p) => {
  const e = ease(p, 0.12, 0.82, 1);
  return { bob: -0.8 * e * Math.abs(Math.sin(TAU * p * 4)), headRot: -6 - 14 * e + 5 * e * Math.sin(TAU * p * 4),
    beakOpen: 26 * e * (0.5 + 0.5 * Math.sin(TAU * p * 6)), propA: 40 * Math.sin(TAU * p * 2) * e, wing: -10 * e * Math.abs(Math.sin(TAU * p * 4)),
    tail: 6 * e * Math.sin(TAU * p * 4), dial: -135 + 720 * p * e };
};
// Freude (24): hüpft mit kurzem Propeller-Schub hoch, Augen zu Bögen, Flügelchen flattern
const joyO = (p) => {
  const h = 6 * Math.sin(Math.PI * Math.min(1, p / 0.7));
  const air = p < 0.7;
  return { fly: air, spin: air ? Math.min(1, p * 6) : 0, propA: air ? 0 : 200 * (p - 0.7) / 0.3 + 30, bob: -h, happy: p > 0.04 && p < 0.96,
    beakOpen: 16 * bump(p, 0.05, 0.6), wing: -10 - 20 * Math.abs(Math.sin(TAU * p * 3)), tail: 10 * Math.sin(TAU * p * 3), headRot: -10 + 8 * Math.sin(Math.PI * p) };
};
// Dösen (48): Lid halb zu, Kopf sinkt, Propeller steht, atmet langsam, ab und zu zuckt das Lid
const dozeO = (p) => {
  const br = Math.sin(TAU * p);
  return { bob: 0.5 + 0.5 * br, headRot: 12 + 3 * br, propA: 70, lid: 0.85 - 0.25 * bump(p, 0.6, 0.68), wing: 0, tail: -4, dial: 90, beakOpen: 2 + 2 * br };
};
// Umschauen beim Rundflug (24): schwebt, neigt den Kopf nach unten, Zeiger dreht schnell (sucht Tiere)
const scanO = (p) => ({ ...hoverO(p), headRot: 14 + 10 * Math.sin(TAU * p), dial: -135 + 1080 * p, lean: -8 });

const E4 = (fn, extra = {}) => (p) => { VARIANT.id = 'E4'; return pose({ ...fn(p), ...extra }); };
module.exports.idle = E4(idleO);
module.exports.idleBack = E4(idleO, { back: true });
module.exports.hover = E4(hoverO);
module.exports.hoverBack = E4(hoverO, { back: true });
module.exports.lift = E4(liftO);
module.exports.chatter = E4(chatterO);
module.exports.call = E4(chatterO);
module.exports.joy = E4(joyO);
module.exports.doze = E4(dozeO);
module.exports.scan = E4(scanO);
module.exports.ANIMS = { idle: 48, idleBack: 48, hover: 24, hoverBack: 24, lift: 24, chatter: 24, joy: 24, doze: 48, scan: 24 };
module.exports.CELL = { CW: 60, CH: 80, FX: 28, FY: 64 };
