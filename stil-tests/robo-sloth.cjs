// Robo-Faultier (Begleiter „Siesta“, plan.md 4.9, Entwurf A aus robo-sloth-varianten.cjs): hängt immer auf Ivys Rücken.
// Nur zwei Bewegungen, je von vorn und von hinten: idle (wippt) und pulse (Kopf zurück, gähnt, Schallwellen).
// Ursprung (0,0) = Schulterpunkt von Ivy (girl.HAND.shoulder), schaut wie Ivy (Bild von vorn: nach rechts).
const { K } = require('./robo-parrot.cjs');
const { TAU, f, bump, ik, bone } = require('./rig.cjs');

const S = 0.9;
const claws = ([x, y, a]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">${[-1.5, 0, 1.5].map((d) =>
  `<path d="M${d - 0.55} -0.4 L${d + 0.55} -0.4 Q${d + 1} 2.4 ${d - 0.5} 3.8 Q${d + 0.1} 1.8 ${d - 0.55} -0.4 Z" fill="${K.cream}" stroke="${K.metalD}" stroke-width="0.25"/>`).join('')}<circle r="2.2" fill="${K.teal}"/></g>`;
const limb = (H, T, L, bend, far) => { const c = far ? K.metalD : K.metal, k = ik(H, T, L, L, bend);
  return bone(H, k, 3, 3, c) + `<circle cx="${f(k[0])}" cy="${f(k[1])}" r="1.9" fill="${K.metalD}" opacity="0.75"/>` + bone(k, T, 3, 2.6, c) + claws(T); };

const belt = `<rect x="-7.5" y="-1" width="15" height="3.2" fill="${K.coral}"/><rect x="3.5" y="-1" width="4" height="3.2" fill="${K.coralD}"/>`;
const trunk = `<rect x="-7.5" y="-10" width="15" height="20" rx="7" fill="${K.cream}"/><path d="M-7.5 3 A7.5 7 0 0 0 7.5 3 L7.5 4 A7.5 6.5 0 0 1 -7.5 4 Z" fill="${K.creamD}"/>${belt}`;
const antennas = (glow) => `<path d="M-1.5 -6.6 L-2.4 -9.4 M0.8 -6.8 L1.6 -9.8" stroke="${K.metalD}" stroke-width="0.9" stroke-linecap="round"/>` +
  [[-2.4, -9.6], [1.6, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${f(1 + 1.6 * glow)}" fill="${K.lens}" opacity="${f(0.35 * glow)}"/><circle cx="${x}" cy="${y}" r="0.9" fill="${K.lens}"/>`).join('');
const skull = `<ellipse cx="0" cy="0" rx="8.2" ry="7" fill="${K.teal}"/><path d="M2 -6.8 A8.2 7 0 0 1 6 4.8 Q7 -2 2 -6.8 Z" fill="${K.tealD}" opacity="0.6"/>`;

// Gesicht: lid 0 (offen) … 1 (zu), yawn 0 … 1 (Maul weit auf)
function face(lid, yawn) {
  const eye = (x) => (lid > 0.9 ? `<path d="M${x - 1.6} 0.2 Q${x} 2.2 ${x + 1.6} 0.2" stroke="${K.cream}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${x}" cy="0" r="2" fill="${K.cream}"/><circle cx="${x}" cy="0.2" r="1.45" fill="${K.ink}"/><circle cx="${x + 0.5}" cy="0.1" r="0.4" fill="#fff"/>
       <path d="M${x - 2.1} ${f(-0.2 + 1.6 * (lid - 0.5))} A2.1 2.1 0 0 1 ${x + 2.1} ${f(-0.2 + 1.6 * (lid - 0.5))} Z" fill="${K.tealD}"/>`);
  return `<ellipse cx="0" cy="${f(0.6 + 0.5 * yawn)}" rx="6.2" ry="${f(5 + 0.7 * yawn)}" fill="${K.cream}"/>
    <ellipse cx="-3.7" cy="0.5" rx="3.3" ry="2" fill="${K.tealD}" transform="rotate(-24 -3.7 0.5)"/><ellipse cx="3.7" cy="0.5" rx="3.3" ry="2" fill="${K.tealD}" transform="rotate(24 3.7 0.5)"/>
    ${eye(-2.9)}${eye(2.9)}<ellipse cx="0" cy="${f(1.7 - 0.5 * yawn)}" rx="1.3" ry="0.9" fill="${K.coral}"/>
    ${yawn > 0.08 ? `<ellipse cx="0" cy="${f(3.4 + 0.6 * yawn)}" rx="${f(1 + 1.2 * yawn)}" ry="${f(0.4 + 2.1 * yawn)}" fill="${K.ink}"/><ellipse cx="0" cy="${f(3.6 + 1.7 * yawn)}" rx="${f(0.6 + 0.8 * yawn)}" ry="${f(0.9 * yawn)}" fill="${K.coral}"/>`
      : `<path d="M-1.6 3.3 Q0 5.4 1.6 3.3" stroke="${K.ink}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`}`;
}
// Schallwellen aus dem Kopf: drei Ringe nacheinander, werden größer und verblassen
const waves = (p, x, y) => [0, 0.16, 0.32].map((d) => { const q = (p - 0.16 - d) / 0.42;
  return q > 0 && q < 1 ? `<circle cx="${x}" cy="${f(y)}" r="${f(9 + 25 * q)}" fill="none" stroke="${K.lens}" stroke-width="${f(2.4 - 1.2 * q)}" opacity="${f(0.95 * (1 - q))}"/>` : ''; }).join('');

// o: sway (Grad um die Schulter), dy, head (Grad), headDy, lid, yawn, glow, wave (0..1 oder undefined)
// Er hängt an der Schulter und pendelt um sie, der Kopf wippt etwas nach
const front = (o) => `<g transform="translate(-8 ${f(13.5 + o.dy)}) scale(${S})">${o.wave === undefined ? '' : waves(o.wave, -3, -14)}
  <g transform="rotate(${f(o.sway)} 6 -14)">${limb([3, 7], [13, 11, -70], 5.5, 1, true)}<g transform="rotate(8)">${trunk}</g>${limb([-1, 6], [11, 14, -60], 6.5, -1)}
  <g transform="translate(-3 ${f(-14 + o.headDy)}) rotate(${f(-8 + o.head)}) scale(1.12)">${antennas(o.glow)}${skull}${face(o.lid, o.yawn)}</g></g>
  ${limb([3, -5], [20, -7, -20], 9, 1)}</g>`;
// von hinten: Mitte des Rucksacks, Arme über beide Schultern, Beine um die Hüfte, Solarpaneel auf dem Rücken
const back = (o) => `<g transform="translate(12 ${f(13.5 + o.dy)}) scale(${S})">${o.wave === undefined ? '' : waves(o.wave, 0, -13)}
  ${limb([-5, -6], [-12, -13, 150], 6, -1)}${limb([5, -6], [12, -13, -150], 6, 1, true)}
  <g transform="rotate(${f(o.sway)} 0 -13)">${limb([-4.5, 7], [-11, 9, 60], 5, -1)}${limb([4.5, 7], [11, 9, -60], 5, 1, true)}${trunk}
  <rect x="-4.6" y="-7" width="9.2" height="4" rx="0.5" fill="${K.panel}"/>${[0, 1, 2].map((i) => `<rect x="${f(-4 + i * 2.8)}" y="-6.5" width="2.4" height="3" fill="${K.lens}"/>`).join('')}
  <g transform="translate(0 ${f(-13 + o.headDy)}) rotate(${f(o.head)}) scale(1.12)">${antennas(o.glow)}${skull}</g></g></g>`;

const idleO = (p) => { const w = Math.sin(TAU * p), w2 = Math.sin(TAU * p - 0.9);
  return { sway: 3.2 * w, dy: 0.5 * Math.sin(TAU * p * 2), head: 5 * w2, headDy: 0.6 * Math.sin(TAU * p * 2 - 0.8), lid: 0.5 + 0.5 * Math.min(1, 1.6 * bump(p, 0.55, 0.78)), yawn: 0, glow: 0 }; };
const pulseO = (p) => { const y = Math.min(1, 1.5 * bump(p, 0.06, 0.84));
  return { sway: -3 * y, dy: -0.8 * y, head: -13 * y, headDy: -1.6 * y, lid: y > 0.12 ? 1 : 0.5, yawn: y, glow: y, wave: p }; };

module.exports = {
  front, back, idle: (p) => front(idleO(p)), idleBack: (p) => back(idleO(p)), pulse: (p) => front(pulseO(p)), pulseBack: (p) => back(pulseO(p)),
  ANIMS: { idle: 48, idleBack: 48, pulse: 36, pulseBack: 36 },
  CELL: { CW: 100, CH: 100, FX: 50, FY: 46 },
};
