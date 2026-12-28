// Robo-Faultier (Begleiter „Siesta“, plan.md 4.9): 4 Entwürfe als Standbilder: auf Ivys Rücken, hängt und döst,
// Siesta (gähnt, Ruhewellen), Freude; dazu in Spielgröße. Ursprung = Körpermitte, Farben wie der Robo-Papagei.
// node robo-sloth-varianten.cjs → robo-sloth-varianten.svg (PNG mit Chrome, siehe robo-parrot-anim.sh)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { K } = require('./robo-parrot.cjs');
const { f, ik, bone } = require('./rig.cjs');

const poly = (pts, fill) => `<path d="M${pts.map((p) => p.join(' ')).join(' L')} Z" fill="${fill}"/>`;
const rivet = (x, y) => `<circle cx="${x}" cy="${y}" r="0.6" fill="${K.ink}" opacity="0.45"/>`;
const arc = (x, y, r, up) => `<path d="M${f(x - r)} ${y} Q${x} ${f(y + (up ? -1.5 : 1.3) * r)} ${f(x + r)} ${y}" stroke="${K.ink}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;

// Augen: open = halb zu (verschlafen), shut = geschlossen, joy = Bögen nach oben
const dial = (x, y, st, lid) => st === 'shut' ? arc(x, y, 1.6, false) : st === 'joy' ? arc(x, y + 0.6, 1.6, true) :
  `<circle cx="${x}" cy="${y}" r="2" fill="${K.cream}"/><circle cx="${x}" cy="${f(y + 0.2)}" r="1.45" fill="${K.ink}"/><circle cx="${f(x + 0.5)}" cy="${f(y + 0.1)}" r="0.4" fill="#fff"/>
   <path d="M${x - 2.1} ${y - 0.2} A2.1 2.1 0 0 1 ${x + 2.1} ${y - 0.2} Z" fill="${lid}"/>`;
const mouth = (st, y) => st === 'yawn' ? `<ellipse cx="0" cy="${y + 0.9}" rx="1.9" ry="2.4" fill="${K.ink}"/><ellipse cx="0" cy="${y + 2.2}" rx="1.2" ry="0.9" fill="${K.coral}"/>` : arc(0, y, st === 'joy' ? 2.2 : 1.6, false);
const eyesOf = (st) => (st === 'yawn' ? 'shut' : st);
// Faultier-Gesicht: helle Maske, dunkle Augenstreifen nach außen unten, Nase
const face = (st, mask, patch, nose, lid) => `<ellipse cx="0" cy="0.6" rx="6.2" ry="5" fill="${mask}"/>
  <ellipse cx="-3.7" cy="0.5" rx="3.3" ry="2" fill="${patch}" transform="rotate(-24 -3.7 0.5)"/><ellipse cx="3.7" cy="0.5" rx="3.3" ry="2" fill="${patch}" transform="rotate(24 3.7 0.5)"/>
  ${eyesOf(st) === 'open' ? dial(-2.9, 0, 'open', lid) + dial(2.9, 0, 'open', lid) : `<g transform="translate(0 0)">${[-2.9, 2.9].map((x) => `<path d="M${x - 1.6} 0.2 Q${x} ${eyesOf(st) === 'joy' ? -2.4 : 2.2} ${x + 1.6} 0.2" stroke="${K.cream}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`).join('')}</g>`}
  <ellipse cx="0" cy="1.7" rx="1.3" ry="0.9" fill="${nose}"/>${mouth(st, 3.3)}`;
const panel = (y) => `<g transform="translate(0 ${y})"><rect x="-4.6" y="-1.5" width="9.2" height="3" rx="0.5" fill="${K.panel}"/>${[0, 1, 2].map((i) => `<rect x="${-4 + i * 2.8}" y="-1" width="2.4" height="2" fill="${K.lens}"/>`).join('')}</g>`;

const VARIANTS = {
  A: {
    label: 'Bruder von Papagei und Hund: creme mit Koralle-Gürtel, türkiser Kopf, helle Maske, Drehknopf-Augen',
    arm: K.metal, armD: K.metalD, cuff: K.teal, claw: K.cream,
    body: () => `<rect x="-7.5" y="-10" width="15" height="20" rx="7" fill="${K.cream}"/><path d="M-7.5 3 A7.5 7 0 0 0 7.5 3 L7.5 4 A7.5 6.5 0 0 1 -7.5 4 Z" fill="${K.creamD}"/>
      <rect x="-7.5" y="-1" width="15" height="3.2" fill="${K.coral}"/><rect x="3.5" y="-1" width="4" height="3.2" fill="${K.coralD}"/><rect x="-1.6" y="-1.5" width="3.2" height="4.2" rx="0.6" fill="${K.ochre}"/>`,
    head: (st) => `<ellipse cx="0" cy="0" rx="8.2" ry="7" fill="${K.teal}"/><path d="M2 -6.8 A8.2 7 0 0 1 6 4.8 Q7 -2 2 -6.8 Z" fill="${K.tealD}" opacity="0.6"/>
      <path d="M-1.5 -6.6 L-2 -9 M0.8 -6.8 L1.4 -9.4" stroke="${K.metalD}" stroke-width="0.9" stroke-linecap="round"/>${face(st, K.cream, K.tealD, K.coral, K.teal)}`,
  },
  B: {
    label: 'Schlafmütze: Zottelfell aus Blechstreifen, Zipfelmütze in Koralle mit Lämpchen als Bommel',
    arm: K.ochreD, armD: '#A87A2C', cuff: K.ochre, claw: K.metal,
    body: () => `<rect x="-7.5" y="-10" width="15" height="19" rx="6.5" fill="${K.ochreD}"/>
      ${[-6, -1, 4].map((y, r) => [-6, -2, 2].map((x) => poly([[x, y - 2], [x + 4, y - 2], [x + 3.6, y + 2.5], [x + 2, y + 4.4], [x + 0.4, y + 2.5]], (r + x / 2) % 2 ? K.ochre : '#DBA840')).join('')).join('')}
      <rect x="-3" y="-9.5" width="6" height="2" rx="1" fill="${K.metal}"/>`,
    head: (st) => `<ellipse cx="0" cy="0" rx="8.2" ry="6.8" fill="${K.ochre}"/>${poly([[-8, 1], [-10, 5], [-6.6, 4.4]], K.ochreD)}${poly([[8, 1], [10, 5], [6.6, 4.4]], K.ochreD)}
      ${face(st, K.cream, '#8A5A3A', K.ink, K.ochreD)}
      <path d="M-7.4 -3.4 Q-5 -12 3 -11.5 Q10 -11 12 -3 L9.8 -2.6 Q8.6 -7.4 6.6 -7 L7.4 -3.4 Q0 -6.4 -7.4 -3.4 Z" fill="${K.coral}"/><path d="M-7.8 -2.4 Q0 -5.6 7.8 -2.4 L7.5 -4.6 Q0 -7.6 -7.5 -4.6 Z" fill="${K.cream}"/>
      <circle cx="11" cy="-1.8" r="2.9" fill="${K.lens}" opacity="0.35"/><circle cx="11" cy="-1.8" r="1.7" fill="${K.lens}"/>`,
  },
  C: {
    label: 'Wecker-Faultier: Zifferblatt auf dem Bauch (zeigt das Aufladen), zwei Glocken als Ohren',
    arm: K.metal, armD: K.metalD, cuff: K.coral, claw: K.ochre,
    body: () => `<circle cx="0" cy="0" r="9.8" fill="${K.coral}"/><path d="M3 -9.3 A9.8 9.8 0 0 1 -3 9.3 Q8 7 3 -9.3 Z" fill="${K.coralD}" opacity="0.5"/><circle cx="0" cy="0.4" r="7.2" fill="${K.cream}"/>
      <path d="M0 0.4 L0 -5.8 A6.2 6.2 0 1 1 -6.2 0.4 Z" fill="${K.lens}" opacity="0.7"/>${[0, 90, 180, 270].map((a) => `<rect x="-0.4" y="-6.2" width="0.8" height="1.8" fill="${K.ink}" transform="translate(0 0.4) rotate(${a})"/>`).join('')}
      <path d="M0 0.4 L0 -4 M0 0.4 L-3.4 0.4" stroke="${K.ink}" stroke-width="1" stroke-linecap="round"/><circle cx="0" cy="0.4" r="0.9" fill="${K.coral}"/>`,
    head: (st) => `${[-1, 1].map((s) => `<g transform="translate(${s * 5.6} -5.8) rotate(${s * 32})"><rect x="-0.5" y="-0.6" width="1" height="2.4" fill="${K.metalD}"/><path d="M-3.4 0 A3.4 3.2 0 0 1 3.4 0 Z" fill="${K.ochre}"/><rect x="-3.4" y="-0.4" width="6.8" height="1" fill="${K.ochreD}"/></g>`).join('')}
      <rect x="-8" y="-6.4" width="16" height="12.8" rx="6" fill="${K.metal}"/><path d="M-6 -4.6 Q0 -7 6 -4.6" stroke="#C3CDD4" stroke-width="1.2" fill="none"/>${face(st, K.cream, K.panel, K.coral, K.metalD)}`,
  },
  D: {
    label: 'Moos-Faultier: türkiser Tonnenkörper, Pflänzchen wachsen auf Kopf und Schultern, Lautsprecher im Bauch fürs Gähnen',
    arm: K.teal, armD: K.tealD, cuff: K.metal, claw: K.ochre,
    body: () => `<path d="M-6 -10 L6 -10 Q9.4 0 7 10 L-7 10 Q-9.4 0 -6 -10 Z" fill="${K.teal}"/><path d="M3 -10 L6 -10 Q9.4 0 7 10 L3 10 Q6 0 3 -10 Z" fill="${K.tealD}"/>
      <circle cx="-0.6" cy="1.4" r="4.8" fill="${K.panel}"/>${[3.4, 2, 0.7].map((r, i) => `<circle cx="-0.6" cy="1.4" r="${r}" fill="${i % 2 ? K.panel : K.lens}"/>`).join('')}${rivet(-6, -6)}${rivet(-6.4, 7.6)}
      ${[[-6, -9], [-3.4, -10], [5, -9.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="#7FA650"/>`).join('')}`,
    head: (st) => `<ellipse cx="0" cy="0" rx="8.4" ry="6.8" fill="${K.tealL}"/>${face(st, K.cream, K.tealD, K.ink, K.teal)}
      ${[[-4.6, -5.4, 2.3], [-1.6, -6.8, 2.6], [2, -6.6, 2.4], [5, -5.2, 2]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#93B95E' : '#7FA650'}"/>`).join('')}
      <path d="M0 -8.6 Q0 -11 1 -12.6" stroke="#5F8440" stroke-width="0.8" fill="none"/><path d="M1 -12.4 Q4.6 -14.6 5 -11.6 Q2.6 -10.8 1 -12.4 Z" fill="#93B95E"/><path d="M0.9 -12.2 Q-2.8 -13.8 -2.8 -11 Q-0.8 -10.4 0.9 -12.2 Z" fill="#7FA650"/>`,
  },
};

// ---------- Pose ----------
// Hände/Füße: [x, y, Richtung der Krallen in Grad (0 = nach unten)], bend: Seite des Ellbogens
const claws = (v, [x, y, a = 0]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${a})">${[-1.5, 0, 1.5].map((d) => `<path d="M${d - 0.55} -0.4 L${d + 0.55} -0.4 Q${d + 1} 2.4 ${d - 0.5} 3.8 Q${d + 0.1} 1.8 ${d - 0.55} -0.4 Z" fill="${v.claw}" stroke="${K.metalD}" stroke-width="0.25"/>`).join('')}<circle r="2.2" fill="${v.cuff}"/></g>`;
const limb = (v, H, T, L, w, bend, far) => { const c = far ? v.armD : v.arm, k = ik(H, T, L, L, bend);
  return bone(H, k, w, w, c) + `<circle cx="${f(k[0])}" cy="${f(k[1])}" r="${f(w * 0.62)}" fill="${far ? K.ink : K.metalD}" opacity="0.75"/>` + bone(k, T, w, w * 0.85, c) + claws(v, T); };
function sloth(v, o) {
  const [hx, hy, hr = 0] = o.head;
  const arms = () => limb(v, [-6, -6], o.armL, 9, 3, -1) + limb(v, [6, -6], o.armR, 9, 3, 1);
  return `${o.sit ? `<ellipse cx="0" cy="13" rx="14" ry="2" fill="${K.ink}" opacity="0.15"/>` : ''}
    ${limb(v, [-4.5, 7], o.legL, 5, 3.2, -1, !o.sit)}${limb(v, [4.5, 7], o.legR, 5, 3.2, 1, !o.sit)}
    ${o.armsBack ? arms() : ''}<g transform="rotate(${o.tilt || 0})">${v.body()}</g>${o.armsBack ? '' : arms()}
    <g transform="translate(${hx} ${hy}) rotate(${hr}) scale(1.12)">${v.head(o.face)}</g>`;
}
const POSES = {
  hang: { head: [0, -12, 12], face: 'shut', armsBack: true, armL: [-9, -24, 180], armR: [9, -24, 180], legL: [-5, 15.5], legR: [5, 15.5] },
  siesta: { head: [0, -15, -6], face: 'yawn', sit: true, armL: [-19, -15, 120], armR: [19, -15, -120], legL: [-10, 11, 60], legR: [10, 11, -60] },
  joy: { head: [0, -15, 8], face: 'joy', sit: true, armL: [-13, -21, 160], armR: [13, -21, -160], legL: [-10, 11, 60], legR: [10, 11, -60] },
};
const waves = [18, 25, 32].map((r, i) => `<circle cx="0" cy="-6" r="${r}" fill="none" stroke="${K.lens}" stroke-width="1.6" opacity="${0.95 - i * 0.25}"/>`).join('');
const zz = `<g font-family="Trebuchet MS, Arial" font-weight="bold" fill="${K.ink}" opacity="0.6"><text x="12" y="-17" font-size="6">z</text><text x="16" y="-23" font-size="8">z</text></g>`;
const branch = `<rect x="-20" y="-29" width="40" height="3.6" rx="1.8" fill="#8A6140"/><rect x="-20" y="-26.8" width="40" height="1.4" rx="0.7" fill="#6E4B30"/>`;
// Auf Ivys Rücken: über dem Rucksack, ein Arm um ihre Schulter, Kopf neben dem Zopf
const onIvy = (v) => `${girl.idle(0)}<g transform="translate(-20 -50) scale(0.9)">
  ${limb(v, [3, 7], [13, 11, -70], 5.5, 3.2, 1, true)}<g transform="rotate(8)">${v.body()}</g>
  ${limb(v, [-1, 6], [11, 14, -60], 6.5, 3.2, -1)}
  <g transform="translate(-3 -14) rotate(-8) scale(1.12)">${v.head('open')}</g>${limb(v, [3, -5], [20, -7, -20], 9, 3, 1)}</g>`;

// ---------- Bogen ----------
const PW = 860, PH = 380, G = 310, font = 'font-family="Trebuchet MS, Arial"';
let body = '';
Object.entries(VARIANTS).forEach(([id, v], i) => {
  const cap = (x, t) => `<text x="${x}" y="${G + 26}" ${font} font-size="12" fill="#2C3A44" text-anchor="middle">${t}</text>`;
  body += `<g transform="translate(${(i % 2) * PW} ${Math.floor(i / 2) * PH})"><rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${G}" width="${PW}" height="${PH - G}" fill="#7DB37E"/>
    <text x="18" y="36" ${font} font-size="26" font-weight="bold" fill="#2C3A44">${id}</text><text x="50" y="34" ${font} font-size="14" fill="#2C3A44">${v.label}</text>
    <g transform="translate(130 ${G}) scale(2.4)">${onIvy(v)}</g>${cap(130, 'auf Ivys Rücken')}
    <g transform="translate(300 ${G - 95}) scale(3.2)">${branch}${sloth(v, POSES.hang)}${zz}</g>${cap(300, 'hängt und döst')}
    <g transform="translate(475 ${G - 41}) scale(3.2)">${waves}${sloth(v, POSES.siesta)}</g>${cap(475, 'Siesta')}
    <g transform="translate(655 ${G - 41}) scale(3.2)">${sloth(v, POSES.joy)}</g>${cap(655, 'Freude')}
    <g transform="translate(795 ${G})">${onIvy(v)}</g>${cap(795, 'Spielgröße')}
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
});
const W = 2 * PW, H = 2 * PH;
fs.writeFileSync(path.join(__dirname, 'robo-sloth-varianten.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log('robo-sloth-varianten', W, H);
