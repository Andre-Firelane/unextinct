// Ivys Angel-Pose (plan.md 5.7): 4 Entwürfe als Standbilder am Ufer, Blick nach rechts aufs Wasser, dazu in Spielgröße.
// Die Blasenangel (rod) hält sie mit beiden Händen (grip in girl.cjs), die Schnur geht von der Spitze zur Blasen-Pose.
// node angel-pose.cjs → angel-pose.svg (PNG mit svg2png)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { STILL } = require('./rig.cjs');

const base = { near: STILL, far: STILL, tail: 4, ant: 2, blink: false, glow: 0.6, armNear: 0, armFar: 0 };
// Hände sitzen auf der Angel: k = Abstand vom Griffende
const on = (r, k) => [r.butt[0] + Math.cos(r.a * Math.PI / 180) * k, r.butt[1] + Math.sin(r.a * Math.PI / 180) * k];
const hold = (o, kN, kF) => ({ ...o, grip: { ...o.grip, near: on(o.rod, kN), ...(kF ? { far: on(o.rod, kF) } : {}) } });
const VARIANTS = {
  A: { label: 'Klassisch: steht gerade, Angel mit beiden Händen vor dem Bauch, schräg nach oben',
    o: { ...base, bob: 0, roll: 2, headRot: 5, look: 1.4, grip: { near: [6, -42], far: [12.5, -46.5], bendN: 1, bendF: -1 },
      rod: { butt: [0, -37], a: -42, len: 62 }, rodFront: false } },
  
  B: { label: 'Lässig: eine Hand an der Angel, flach über dem Wasser, zurückgelehnt, andere Hand locker',
    o: { ...base, bob: -0.3, roll: -3, headRot: -2, look: 1.2, tail: 1, grip: { near: [5, -40.5], bendN: 1 }, armFar: -0.3,
      rod: { butt: [-1, -38], a: -20, len: 64 }, rodFront: false } },
  C: { label: 'Hocke: in den Knien am Ufer, Angel tief über dem Wasser, Ellbogen auf den Knien',
    o: { ...base, bob: 10, roll: 12, headRot: 7, look: 1.6, tail: 9, grip: { near: [8, -37], far: [14, -38.5], bendN: 1, bendF: -1 },
      rod: { butt: [2, -34], a: -16, len: 58 }, rodFront: false } },
  D: { label: 'Gespannt: vorgebeugt, beide Hände hoch an der Angel, Antenne leuchtet (wartet auf den Biss)',
    o: { ...base, bob: 1.5, roll: 7, headRot: 6, look: 1.6, tail: 8, ant: -4, glow: 1.4, grip: { near: [7, -52], far: [14, -55], bendN: 1, bendF: -1 },
      rod: { butt: [1, -48], a: -14, len: 62 }, rodFront: false } },
};

// Ufer: Sand links, Wasser rechts; Schnur von der Spitze zur Blase
const PW = 860, PH = 420, BIG = 3, GAME = 1;
const font = 'font-family="Trebuchet MS, Arial"';
const bobber = (x, y, r) => `<ellipse cx="${x}" cy="${y + r * 0.7}" rx="${r * 1.8}" ry="${r * 0.5}" fill="none" stroke="#E8FAFF" stroke-width="2" opacity="0.7"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#BFEFF2" fill-opacity="0.7" stroke="#3E9E9A" stroke-width="${r * 0.18}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.25}" fill="#fff"/>`;
const figure = (v, x, y, s, bob) => {
  const svg = girl.pose(v.o), tip = girl.ROD.tip;
  const tx = x + tip[0] * s, ty = y + tip[1] * s;
  const line = `<path d="M${tx} ${ty} Q${(tx + bob[0]) / 2} ${Math.max(ty, bob[1]) + 30 * s / 3} ${bob[0]} ${bob[1] - 6 * s / 3}" stroke="#F7EEDC" stroke-width="${Math.max(1, s * 0.45)}" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>${line}${bobber(bob[0], bob[1] - 3 * s / 3, 4 * s / 3 + 2)}`;
};
let body = '';
const K = { A: [3, 15], B: [3], C: [3, 14], D: [3, 14] };
for (const id in VARIANTS) VARIANTS[id].o = hold(VARIANTS[id].o, ...K[id]);
Object.entries(VARIANTS).forEach(([id, v], i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, gy = PH - 70;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/>
    <path d="M330 ${PH} L380 ${gy - 40} L${PW} ${gy - 70} L${PW} ${PH} Z" fill="#4F9FB8"/>
    <path d="M330 ${PH} L380 ${gy - 40} L${PW} ${gy - 70}" stroke="#D9C79E" stroke-width="8" fill="none"/>
    <text x="18" y="36" ${font} font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="34" ${font} font-size="14" fill="#2C3A44">${v.label}</text>
    ${figure(v, 170, gy, BIG, [560, gy - 10])}
    ${figure(v, 700, gy - 120, GAME, [760, gy - 92])}
    <text x="700" y="${gy - 100}" ${font} font-size="12" fill="#2C3A44" text-anchor="middle">Spielgröße</text>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
  </g>`;
});
const W = 2 * PW, H = 2 * PH;
fs.writeFileSync(path.join(__dirname, 'angel-pose.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log('angel-pose', W, H);
