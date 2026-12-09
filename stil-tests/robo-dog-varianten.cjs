// Robo-Hund (Begleiter, plan.md 4.9): 4 Entwürfe als Standbilder: steht, schnüffelt (Spürnase), buddelt, Freude;
// dazu in Spielgröße neben Ivy. Seitlich gesehen, Blick nach links, Fußpunkt (0,0), Farben wie der Robo-Papagei.
// node robo-dog-varianten.cjs → robo-dog-varianten.svg (PNG mit Chrome, siehe robo-parrot-anim.sh)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { K } = require('./robo-parrot.cjs');
const { f, ik, bone } = require('./rig.cjs');

const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const rivet = (x, y, r = 0.6) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${K.ink}" opacity="0.45"/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')} Z" fill="${fill}" ${extra}/>`;
const dialEye = (x, y, r, rim = K.cream) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rim}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.72)}" fill="${K.ink}"/>` +
  `<path d="M${x} ${y} L${f(x - r * 0.55)} ${f(y - r * 0.3)}" stroke="${K.lens}" stroke-width="${f(r * 0.28)}" stroke-linecap="round"/><circle cx="${f(x + r * 0.25)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.18)}" fill="#fff"/>`;
const lensEye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K.ink}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.7)}" fill="${K.lens}"/>` +
  `<circle cx="${x}" cy="${y}" r="${f(r * 0.32)}" fill="${K.panel}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.32)}" r="${f(r * 0.2)}" fill="#fff"/>`;
const happy = (x, y, r) => `<path d="M${f(x - r)} ${f(y + 0.3)} Q${x} ${f(y - r * 1.2)} ${f(x + r)} ${f(y + 0.3)}" stroke="${K.ink}" stroke-width="1" fill="none" stroke-linecap="round"/>`;

// ---------- Entwürfe ----------
// Körper: lokal, Mitte (0,0), vorn = -x. Kopf: Hals bei (0,0). Schwanz: Ansatz bei (0,0), zeigt nach hinten oben.
const VARIANTS = {
  A: {
    label: 'Blechdackel: lange Dose auf kurzen Beinen, großes Kamera-Auge, Knubbelnase, Schlappohr aus Blech',
    len: 23, bh: 9, legH: 4.5, legW: 2.6, legCol: K.metal, legD: K.metalD, paw: K.ochre, pawD: K.ochreD,
    body: (L, h) => {
      const x0 = -L / 2 - 2, w = L + 4;
      return `<rect x="${x0}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${K.teal}"/>
        <rect x="${x0 + 2}" y="${-h / 2 + 0.8}" width="${w - 4}" height="2" rx="1" fill="${K.tealL}"/>
        <rect x="${x0}" y="${h / 2 - 2.4}" width="${w}" height="2.4" rx="1.2" fill="${K.tealD}"/>
        <rect x="${-L / 4 - 0.8}" y="${-h / 2}" width="1.6" height="${h}" fill="${K.metal}"/><rect x="${L / 4 - 0.8}" y="${-h / 2}" width="1.6" height="${h}" fill="${K.metal}"/>
        ${rivet(-L / 4, -h / 2 + 2)}${rivet(-L / 4, h / 2 - 2)}${rivet(L / 4, -h / 2 + 2)}${rivet(L / 4, h / 2 - 2)}
        <rect x="-2" y="${-h / 2 + 3}" width="4" height="3" rx="0.6" fill="${K.ochre}"/>`;
    },
    head: (o) => `<rect x="-11" y="-11" width="11" height="10" rx="3.2" fill="${K.cream}"/><rect x="-11" y="-4" width="11" height="3" rx="1.5" fill="${K.creamD}"/>
      <rect x="-14" y="-6" width="4" height="2.6" fill="${K.metal}"/><circle cx="-15" cy="-4.8" r="2.4" fill="${K.coral}"/><circle cx="-15.6" cy="-5.6" r="0.7" fill="#F2A48E"/>
      ${o.happy ? happy(-6, -7, 2) : lensEye(-6, -7, 2.7)}
      <path d="M-3 -10 L0.5 -9 L1.5 -1 L-1.5 0 Z" fill="${K.ochre}"/><path d="M0.5 -9 L1.5 -1 L0 -0.6 Z" fill="${K.ochreD}"/>${rivet(-1.2, -8.4, 0.55)}`,
    tail: () => `<path d="M0 0 L6 -8" stroke="${K.metalD}" stroke-width="1" stroke-linecap="round"/><circle cx="6.3" cy="-8.4" r="1.6" fill="${K.ochre}"/>`,
  },
  B: {
    label: 'Schrott-Terrier: Flicken, zwei verschiedene Augen, eine Radarschüssel als Ohr, Sprungfeder als Schwanz',
    len: 17, bh: 10, legH: 8, legW: 2.2, neck: [0.5, 2.5], legCol: K.metal, legD: K.metalD, paw: K.panel, pawD: K.ink,
    body: (L, h) => `${poly([[-L / 2 - 2, -h / 2 + 1], [L / 2 - 1, -h / 2 - 1], [L / 2 + 2.5, -h / 2 + 3], [L / 2 + 2, h / 2], [-L / 2 - 1, h / 2 + 0.5], [-L / 2 - 3, 0]], K.ochre)}
      ${poly([[L / 2 - 1, -h / 2 - 1], [L / 2 + 2.5, -h / 2 + 3], [L / 2 + 2, h / 2], [L / 2 - 2, h / 2]], K.ochreD)}
      ${poly([[-L / 2 + 1, -h / 2 + 2], [-L / 2 + 2, h / 2 - 1], [-L / 2 - 1, h / 2], [-L / 2 - 2.6, 0]], '#F0CC74')}
      ${poly([[-3, -2.5], [3, -3.4], [3.6, 2], [-2.6, 2.8]], K.teal)}${rivet(-2.2, -1.8)}${rivet(2.6, -2.6)}${rivet(2.9, 1.4)}${rivet(-1.9, 2.1)}
      <path d="M${-L / 2 + 3} ${-h / 2 + 3} L${-L / 2 + 7} ${-h / 2 + 2.4}" stroke="${K.rust}" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
      <path d="M${L / 2 - 6} ${h / 2 - 2} L${L / 2 - 3} ${h / 2 - 2.6}" stroke="${K.rust}" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>`,
    head: (o) => `${poly([[-10, -11], [-1, -12], [1, -3], [-2, 0], [-10, -1]], K.ochre)}${poly([[-1, -12], [1, -3], [-2, 0], [-2.5, -11]], K.ochreD)}
      <rect x="-15" y="-6" width="6" height="5" fill="${K.metal}"/><path d="M-14 -4.6 L-10 -4.6 M-14 -2.8 L-10 -2.8" stroke="${K.metalD}" stroke-width="0.6"/>
      <rect x="-16.4" y="-6.6" width="2.8" height="2.6" fill="${K.coral}"/>
      ${o.happy ? happy(-7, -7.5, 1.8) + happy(-3.4, -7.8, 1.2) : lensEye(-7, -7.5, 2.4) + `<circle cx="-3.4" cy="-7.8" r="1.3" fill="${K.ink}"/><circle cx="-3.4" cy="-7.8" r="0.6" fill="${K.coral}"/>`}
      <path d="M-4 -11.8 L-4.6 -15" stroke="${K.metalD}" stroke-width="0.9"/><ellipse cx="-5" cy="-16.4" rx="3.6" ry="1.6" fill="${K.teal}" transform="rotate(-20 -5 -16.4)"/>
      <ellipse cx="-5" cy="-16" rx="2.4" ry="0.8" fill="${K.tealD}" transform="rotate(-20 -5 -16)"/><circle cx="-5" cy="-17.6" r="0.6" fill="${K.ochre}"/>
      ${poly([[-1.5, -11], [1.6, -14.5], [2.6, -13.6], [0.6, -9.8]], K.metal)}`,
    tail: () => `<path d="M0 0 L1.8 -1.4 L0.6 -2.6 L2.8 -3.8 L1.6 -5 L3.8 -6.2 L2.6 -7.4 L4.6 -8.6" stroke="${K.metalD}" stroke-width="0.9" fill="none" stroke-linejoin="round"/>
      <rect x="3.6" y="-10.6" width="2.4" height="2.4" fill="${K.coral}" transform="rotate(20 4.8 -9.4)"/>`,
  },
  C: {
    label: 'Bruder des Papageis: cremefarben mit Gürtel in Koralle, türkiser Kopf mit Drehknopf-Auge, Solarpaneel, Antennenschwanz',
    len: 16, bh: 11, legH: 8, legW: 2.3, neck: [2.5, 4], legCol: K.metal, legD: K.metalD, paw: K.cream, pawD: K.creamD,
    body: (L, h) => `<rect x="${-L / 2 - 2.5}" y="${-h / 2}" width="${L + 5}" height="${h}" rx="5" fill="${K.cream}"/>
      <rect x="${-L / 2 - 2.5}" y="${h / 2 - 3}" width="${L + 5}" height="3" rx="1.5" fill="${K.creamD}"/>
      <rect x="${-L / 2 - 1.5}" y="${-h / 2 + 1}" width="5" height="${h - 4}" rx="2.5" fill="#FFFFFF" opacity="0.6"/>
      <rect x="-4.5" y="${-h / 2}" width="3.2" height="${h}" fill="${K.coral}"/><rect x="-4.5" y="${h / 2 - 3}" width="3.2" height="3" fill="${K.coralD}"/>
      <g transform="translate(3.5 ${-h / 2 - 0.6}) rotate(-6)"><rect x="0" y="-1.6" width="8" height="3.2" rx="0.5" fill="${K.panel}"/>
        ${[0, 1, 2].map((i) => `<rect x="${0.5 + i * 2.5}" y="-1.1" width="2" height="2.2" fill="${K.lens}"/>`).join('')}</g>`,
    head: (o) => `<ellipse cx="-6" cy="-7" rx="6.2" ry="5.8" fill="${K.teal}"/><path d="M-6 -12.8 A6.2 5.8 0 0 1 0.2 -7 L-2 -7 Z" fill="${K.tealD}" opacity="0.6"/>
      <path d="M-12.6 -5 L-16 -4.4 C-17.2 -4.2 -17.2 -1.4 -16 -1.2 L-10 -0.6 Z" fill="${K.cream}"/><path d="M-15.6 -3.4 L-12 -3.4 M-15.2 -2.2 L-11.6 -2.2" stroke="${K.creamD}" stroke-width="0.6"/>
      <circle cx="-16.8" cy="-4.2" r="1.3" fill="${K.coral}"/>
      ${o.happy ? `<circle cx="-7" cy="-7.6" r="2.6" fill="${K.cream}"/>` + happy(-7, -7.2, 1.6) : dialEye(-7, -7.6, 2.6)}
      ${poly([[-4, -12], [-2.4, -17], [-0.6, -11.4]], K.teal)}${poly([[-2.4, -17], [-0.6, -11.4], [-1.6, -11.6]], K.tealD)}`,
    tail: () => `<path d="M0 0 L5 -9" stroke="${K.metalD}" stroke-width="1" stroke-linecap="round"/><circle cx="5.3" cy="-9.4" r="1.4" fill="${K.lens}"/><circle cx="5.3" cy="-9.4" r="2.4" fill="${K.lens}" opacity="0.3"/>`,
  },
  D: {
    label: 'Mini-Bagger: kantiger Kasten, lange Schnüffelröhre, Schaufelpfoten vorn, Ohrenschützer, Fähnchen am Schwanz',
    len: 18, bh: 11, legH: 6.5, legW: 3.4, legCol: K.coralD, legD: '#A85A45', paw: K.ochre, pawD: K.ochreD, shovel: true,
    body: (L, h) => `${poly([[-L / 2 - 1.5, -h / 2], [L / 2 + 1, -h / 2], [L / 2 + 2.5, -h / 2 + 2], [L / 2 + 2.5, h / 2], [-L / 2 - 2.5, h / 2], [-L / 2 - 2.5, -h / 2 + 1]], K.coral)}
      <rect x="${-L / 2 - 2.5}" y="${h / 2 - 3}" width="${L + 5}" height="3" fill="${K.coralD}"/>
      <rect x="-5" y="${-h / 2 + 2.5}" width="9" height="4.5" rx="0.8" fill="${K.ochre}"/><path d="M-4 ${-h / 2 + 4} L3 ${-h / 2 + 4} M-4 ${-h / 2 + 5.6} L3 ${-h / 2 + 5.6}" stroke="${K.ochreD}" stroke-width="0.6"/>
      <rect x="${L / 2 - 3}" y="${-h / 2 - 4}" width="2" height="4.4" fill="${K.metal}"/><rect x="${L / 2 - 3.6}" y="${-h / 2 - 4.8}" width="3.2" height="1.4" fill="${K.metalD}"/>
      ${rivet(-L / 2, -h / 2 + 1.6)}${rivet(L / 2, -h / 2 + 1.6)}`,
    head: (o) => `${poly([[-10, -11], [-1, -11], [0.5, -9], [0.5, -1], [-10, -1]], K.coral)}<rect x="-10" y="-3.6" width="10.5" height="2.6" fill="${K.coralD}"/>
      <rect x="-18" y="-5.2" width="8.5" height="2.6" fill="${K.metal}"/><rect x="-18" y="-5.2" width="8.5" height="0.9" fill="#C3CDD4"/>
      <rect x="-20" y="-6.4" width="2.6" height="5" rx="0.8" fill="${K.metalD}"/><rect x="-20.4" y="-5.4" width="1.2" height="3" fill="${K.ink}"/>
      <rect x="-9.2" y="-9.4" width="6" height="2.8" rx="1.2" fill="${K.ink}"/><rect x="-8.6" y="-8.9" width="${o.happy ? 4.8 : 3.2}" height="1.8" rx="0.8" fill="${K.lens}"/>
      <path d="M-5 -11 C-5 -14.6 0 -14.6 0 -11" stroke="${K.metalD}" stroke-width="1" fill="none"/><circle cx="-1.4" cy="-6" r="2.6" fill="${K.ochre}"/><circle cx="-1.4" cy="-6" r="1.4" fill="${K.ochreD}"/>`,
    tail: () => `<path d="M0 0 L3 -10" stroke="${K.metalD}" stroke-width="0.8" stroke-linecap="round"/>${poly([[3, -10], [7, -9], [3.4, -7.4]], K.teal)}`,
  },
};

// ---------- Pose ----------
// FS: Schulter vorn, RH: Hüfte hinten (Welt), Füße: [vorn nah, vorn fern, hinten nah, hinten fern], headRot/wag in Grad
// (negativ = Nase nach unten bzw. Schwanz höher), happy: Augen als Bögen
function dog(v, o) {
  const { bh } = v, hy = bh / 2 - 1.5;
  const L = Math.hypot(o.RH[0] - o.FS[0], o.RH[1] - o.FS[1]), ang = Math.atan2(o.RH[1] - o.FS[1], o.RH[0] - o.FS[0]);
  const mid = [(o.FS[0] + o.RH[0]) / 2, (o.FS[1] + o.RH[1]) / 2];
  const C = add(mid, rot([0, -hy], ang)), W = (p) => add(C, rot(p, ang));
  const deg = ang * 180 / Math.PI;
  const legLen = v.legH + 1.8, L1 = legLen / 2 + 0.3;
  const leg = (H, F, bend, far, front) => {
    const col = far ? v.legD : v.legCol, k = ik(H, F, L1, L1, bend);
    let s = bone(H, k, v.legW, v.legW * 0.9, col) + `<circle cx="${f(k[0])}" cy="${f(k[1])}" r="${f(v.legW * 0.55)}" fill="${far ? K.ink : K.metalD}" opacity="${far ? 0.5 : 0.8}"/>` + bone(k, F, v.legW * 0.9, v.legW * 0.8, col);
    if (v.shovel && front) s += poly([[F[0] - 3, F[1] - 1.2], [F[0] + 1.4, F[1] - 1.6], [F[0] + 1.6, F[1] + 0.2], [F[0] - 3.6, F[1] + 0.2]], far ? v.pawD : v.paw);
    else s += `<ellipse cx="${f(F[0] - 0.6)}" cy="${f(F[1] - 0.9)}" rx="${f(v.legW * 0.95)}" ry="1.1" fill="${far ? v.pawD : v.paw}"/>`;
    return s;
  };
  const off = [2.2, -0.6];
  const fsN = o.FS, rhN = o.RH, fsF = add(o.FS, off), rhF = add(o.RH, off);
  const [nx, ny] = v.neck || [-1, 1.5], neck = W([-L / 2 + nx, -bh / 2 + ny]), tailAt = W([L / 2 + 1.5, -bh / 2 + 1.5]);
  return `${o.shadow === false ? '' : `<ellipse cx="${f(mid[0])}" cy="0.4" rx="${f(L / 2 + 5)}" ry="1.6" fill="${K.ink}" opacity="0.15"/>`}
    ${leg(fsF, o.feet[1], +1, true, true)}${leg(rhF, o.feet[3], -1, true, false)}
    <g transform="translate(${f(tailAt[0])} ${f(tailAt[1])}) rotate(${f(deg + (o.wag || 0))})">${v.tail()}</g>
    <g transform="translate(${f(C[0])} ${f(C[1])}) rotate(${f(deg)})">${v.body(L, bh)}</g>
    ${leg(fsN, o.feet[0], +1, false, true)}${leg(rhN, o.feet[2], -1, false, false)}
    <g transform="translate(${f(neck[0])} ${f(neck[1])}) rotate(${f(deg + (o.headRot || 0))})">${v.head(o)}</g>`;
}
const hipY = (v) => -(v.legH + 1.5);
const POSES = {
  stand: (v) => ({ FS: [-v.len / 2, hipY(v)], RH: [v.len / 2, hipY(v)],
    feet: [[-v.len / 2 - 0.5, 0], [-v.len / 2 + 2, 0], [v.len / 2 + 0.5, 0], [v.len / 2 + 3, 0]] }),
  sniff: (v) => ({ FS: [-v.len / 2 + 0.5, hipY(v) * 0.68], RH: [v.len / 2, hipY(v) * 1.02], headRot: -32, wag: -18,
    feet: [[-v.len / 2 - 1.5, 0], [-v.len / 2 + 1, 0], [v.len / 2 + 0.5, 0], [v.len / 2 + 3, 0]] }),
  dig: (v) => ({ FS: [-v.len / 2 + 1, hipY(v) * 0.55], RH: [v.len / 2, hipY(v) * 1.12], headRot: -22, wag: -26,
    feet: [[-v.len / 2 - 3.5, -2.6], [-v.len / 2 + 1, 0], [v.len / 2 + 1, 0], [v.len / 2 + 3.5, 0]], dirt: true }),
  joy: (v) => ({ FS: [-v.len / 2, hipY(v) * 1.12], RH: [v.len / 2, hipY(v) * 0.96], headRot: 14, wag: -38, happy: true,
    feet: [[-v.len / 2 - 2.4, -3.4], [-v.len / 2 + 2, 0], [v.len / 2 + 0.5, 0], [v.len / 2 + 3, 0]], wagLines: true }),
};
// Erde beim Buddeln: Loch vorn, Brocken fliegen nach hinten zwischen den Beinen durch
const dirt = (v) => {
  const x = -v.len / 2 - 4;
  let s = `<ellipse cx="${x}" cy="0.2" rx="4.4" ry="1.4" fill="#5E4128"/><path d="M${x - 5} 0.4 Q${x - 4} -2 ${x - 2} -1.2 L${x - 1} 0.4 Z" fill="#94683D"/>`;
  [[v.len / 2 + 5, -6, 1.3], [v.len / 2 + 9, -10, 1], [v.len / 2 + 12, -5, 0.9], [v.len / 2 + 7, -13, 0.8], [v.len / 2 + 14, -11, 0.7]].forEach(([dx, dy, r], i) =>
    s += poly([[dx - r, dy], [dx, dy - r * 1.1], [dx + r * 1.2, dy + 0.2], [dx + 0.2, dy + r]], i % 2 ? '#B98A57' : '#94683D'));
  return s;
};
const wagLines = (v) => { const x = v.len / 2 + 6, y = hipY(v) - v.bh - 4;
  return `<path d="M${x} ${y} q2 -2 4 0 M${x + 1} ${y + 3} q2 -2 4 0" stroke="${K.ink}" stroke-width="0.7" fill="none" opacity="0.6"/>`; };
const draw = (v, name) => { const o = POSES[name](v); return (o.dirt ? dirt(v) : '') + dog(v, o) + (o.wagLines ? wagLines(v) : ''); };

// ---------- Bogen ----------
const ids = process.argv[2] ? process.argv[2].split(',') : ['A', 'B', 'C', 'D'];
const PW = 860, PH = 360, BIG = 3.2, GAME = 1.2;
const font = 'font-family="Trebuchet MS, Arial"';
let body = '';
ids.forEach((id, i) => {
  const v = VARIANTS[id], x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  const cols = [['stand', 'steht'], ['sniff', 'Spürnase'], ['dig', 'buddelt'], ['joy', 'Freude']];
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <text x="18" y="36" ${font} font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" ${font} font-size="14" fill="#2C3A44">${v.label}</text>
    ${cols.map(([p, lab], k) => `<g transform="translate(${105 + k * 160} ${PH - 70}) scale(${BIG})">${draw(v, p)}</g>
      <text x="${105 + k * 160}" y="${PH - 44}" ${font} font-size="12" fill="#2C3A44" text-anchor="middle">${lab}</text>`).join('')}
    <g transform="translate(800 ${PH - 70})">${girl.idle(0)}<g transform="translate(-46 0) scale(${GAME})">${draw(v, 'stand')}</g></g>
    <text x="770" y="${PH - 44}" ${font} font-size="12" fill="#2C3A44" text-anchor="middle">Spielgröße</text>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
  </g>`;
});
const W = 2 * PW, H = Math.ceil(ids.length / 2) * PH;
const nm = process.argv[2] ? `robo-dog-varianten-${ids.join('-')}` : 'robo-dog-varianten';
fs.writeFileSync(path.join(__dirname, nm + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(nm, W, H);
