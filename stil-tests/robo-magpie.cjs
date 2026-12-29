// Robo-Elster (Begleiter Futterabwurf, plan.md 4.9, Entwurf B1 aus robo-magpie-varianten.cjs): sitzt auf Ivys Schulter
// (idle, von hinten idleBack), fliegt Futter zum Ziel (fly; von hinten flyBack). Blick nach links. Fußpunkt (0,0) beim Sitzen,
// im Flug sind (0,0) die Krallen: dort zeichnet das Spiel die Frucht oder das Grasbüschel (src/robomagpie.js).
const { K } = require('./robo-parrot.cjs');
const { TAU, f, bump } = require('./rig.cjs');

const NIGHT = '#33486B', NIGHTD = '#263650', SHINE = '#4F8FD6';
const line = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x, y, r, s, sc = '') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) ${sc}">${s}</g>`;
const poly = (pts, c) => `<path d="M${pts.map((p) => p.join(' ')).join(' L')} Z" fill="${c}" stroke="${c}" stroke-width="0.6" stroke-linejoin="round"/>`;

const trunk = `<ellipse rx="10" ry="7.2" fill="${NIGHT}"/><path d="M-8 4.2 Q-2 -1 9 1 Q8 7.2 0 7.2 Q-5 7.2 -8 4.2 Z" fill="${K.cream}"/>${line('M-7 -3.4 Q-2 -6.4 4 -5.4', SHINE, 1)}
  <path d="M-5 -6.3 L-1.8 -7.1 L-1.4 7.1 L-4.8 6.4 Z" fill="${K.coral}"/><path d="M-5 3.4 L-1.6 3.8 L-1.4 7.1 L-4.8 6.4 Z" fill="${K.coralD}"/>`;
const eye = (lid) => `<circle cx="-1.6" cy="-1" r="2.8" fill="${K.cream}"/>${lid > 0.6 ? line('M-3.4 -0.8 Q-1.6 0.8 0.2 -0.8', K.ink, 0.9)
  : `<circle cx="-1.6" cy="-1" r="2" fill="${K.ink}"/>${line('M-1.6 -1 L-3.1 -1.8', K.lens, 0.8)}<circle cx="-0.9" cy="-1.9" r="0.5" fill="#fff"/>`}`;
const head = (lid) => `<circle r="5.8" fill="${NIGHT}"/>${line('M-2 -4.4 Q1.6 -5 3.6 -2', SHINE, 1)}<path d="M-4.6 -1.8 L-13 0.9 L-4.4 1.2 Z" fill="${K.coral}"/><path d="M-11 0.9 L-4.4 1.2 L-4.6 2.8 Z" fill="${K.coralD}"/>${eye(lid)}`;
// Stufenschwanz, fächert sich im Flug etwas auf
const tail = (fan = 0) => [NIGHTD, SHINE, K.teal, NIGHT].map((c, i) => `<rect x="0" y="${f(-2.6 + i * 1.9)}" width="${27 - i * 4}" height="2.2" rx="1.1" fill="${c}" transform="rotate(${f((i - 1.5) * fan)})"/>`).join('');
const wingF = `<path d="M-2 -3.4 Q9 -6 18 3.4 Q8 6 0 3.6 Z" fill="${SHINE}"/><path d="M-1.6 -3 Q4 -5 8 -2.6 Q6 2 0 2.6 Z" fill="${K.cream}"/>${line('M8 2 L15 3', NIGHT, 0.9)}`;
const spread = (far) => `${poly([[-5, 1], [-3, -13], [4, -25], [8, -24], [9, -20], [12, -19], [11.5, -14], [14, -12], [11, -6], [7, 1]], far ? NIGHTD : NIGHT)}${poly([[-1.6, -16], [4, -25], [8, -24], [9, -20], [12, -19], [11.5, -15]], far ? K.creamD : K.cream)}${line('M-4 0 L-2 -12.6 L4.4 -24', SHINE, 1.4)}`;
const legs = [-1.6, 2.4].map((x) => line(`M${x} -6 L${x} -0.8`, K.metal, 1.3) + line(`M${x - 2.6} 0 L${x} -0.8 L${x + 1.8} 0`, K.coral, 1.2)).join('');

const sit = (o) => `${legs}<g transform="translate(0 ${f(o.bob)})">${at(7, -9.6, 24 + o.tail, tail(o.fan))}${at(0, -12, 24, trunk)}${at(-1.6, -14, 30, wingF)}${at(-6.6, -21.6 + o.nod, o.head, head(o.lid))}</g>`;
// von hinten: Rücken, zwei gefaltete Flügel, langer Schwanz hängt herunter
const sitBack = (o) => `${legs}<g transform="translate(0 ${f(o.bob)})"><ellipse cy="-11" rx="7" ry="8.6" fill="${NIGHT}"/>
  <path d="M-6.4 -17 Q-10 -9 -3 -1 L-0.6 -4 Q-1 -13 -6.4 -17 Z" fill="${SHINE}"/><path d="M6.4 -17 Q10 -9 3 -1 L0.6 -4 Q1 -13 6.4 -17 Z" fill="${SHINE}"/>
  <path d="M-6.2 -16.6 Q-8 -12 -5.4 -9 Q-2.6 -11 -2.6 -14 Z M6.2 -16.6 Q8 -12 5.4 -9 Q2.6 -11 2.6 -14 Z" fill="${K.cream}"/>
  <g transform="translate(0 -4) rotate(${f(90 + o.tail)}) translate(0 -0.6)">${tail(o.fan)}</g>
  <g transform="translate(${f(-o.head * 0.08)} ${f(-21.4 + o.nod)})"><circle r="5.8" fill="${NIGHT}"/>${line('M-3.4 -3 Q0 -5.6 3.4 -3', SHINE, 1)}</g><path d="M-5.6 -16.8 Q0 -14.2 5.6 -16.8" stroke="${K.coral}" stroke-width="2.2" fill="none"/></g>`;
// Flug: Körpermitte 11 über den Krallen; w = Flügelschlag 1 (oben) … -1 (unten)
const carry = [-2.6, 3.4].map((x) => line(`M${x} -5 L${x + 0.6} -1.4`, K.metal, 1.3) + line(`M${x - 1.6} 0 L${x + 0.6} -1.4 L${x + 2.6} 0`, K.coral, 1.2)).join('');
const wing = (x, y, r, w, far) => at(x, y, r, spread(far), `scale(1 ${f(Math.abs(w) < 0.12 ? 0.12 : w)})`);
const fly = (o) => `<g transform="translate(0 ${f(o.bob)})">${wing(-1, -15, 14, o.w * 0.92, true)}${at(8.6, -12, o.tail, tail(3))}${carry}${at(0, -11, 0, trunk)}${at(-10.4, -16, o.head, head(0))}${wing(1.6, -14, 24, o.w, false)}</g>`;
const flyB = (o) => `<g transform="translate(0 ${f(o.bob)})">${carry}<g transform="translate(-4 -14) rotate(${f(24 * o.w)})">${at(0, 0, -78, spread(true), 'scale(-1 1)')}</g><g transform="translate(4 -14) scale(-1 1) rotate(${f(24 * o.w)})">${at(0, 0, -78, spread(false), 'scale(-1 1)')}</g>
  <circle cx="-3" cy="-20" r="5.4" fill="${NIGHT}"/>${at(0, -12, 0, `<ellipse rx="7" ry="6.6" fill="${NIGHT}"/>${line('M-4 -3.6 Q0 -5.6 4 -3.6', SHINE, 1)}<path d="M-6.4 -2 Q0 1 6.4 -2" stroke="${K.coral}" stroke-width="2.4" fill="none"/>`)}
  <g transform="translate(1 -8) rotate(${f(64 + o.tail)}) scale(0.8 1)">${tail(4)}</g></g>`;

// Sitzen (48): atmet, legt den Kopf schief, wippt zweimal kurz mit dem Schwanz (typisch Elster), blinzelt
const idleO = (p) => ({ bob: 0.3 * Math.sin(TAU * p * 2), nod: -0.5 * bump(p, 0.1, 0.4), head: -12 * bump(p, 0.12, 0.42) + 7 * bump(p, 0.56, 0.74),
  tail: -13 * bump(p, 0.44, 0.52) - 9 * bump(p, 0.54, 0.62), fan: 2 * bump(p, 0.42, 0.64), lid: p > 0.8 && p < 0.86 ? 1 : 0 });
const flyO = (p) => { const w = Math.cos(TAU * p); return { w: 0.2 + 0.8 * w, bob: 1.6 * Math.sin(TAU * p), tail: 3 * Math.sin(TAU * p), head: -2 * Math.sin(TAU * p) }; };

// Mini-Fallschirm am Futter (Andre, 29. Dezember 2026: damit man sieht, warum es leise landet). (0,0) = Fußpunkt der Frucht,
// die Leinen treffen sich über ihr. w = halbe Breite, h = Wölbung, y = Höhe des Rands
const dome = (w, h, y, c) => `<path d="M${f(-w)} ${f(y)} C${f(-w)} ${f(y - h * 1.35)} ${f(w)} ${f(y - h * 1.35)} ${f(w)} ${f(y)} Q0 ${f(y + 2.4)} ${f(-w)} ${f(y)} Z" fill="${c}"/>`;
const canopy = (w, h, y) => dome(w, h, y, K.coral) + dome(w * 0.62, h, y + 0.6, K.cream) + dome(w * 0.22, h, y + 0.9, K.coral) + line(`M${f(-w * 0.78)} ${f(y - h * 0.5)} Q${f(-w * 0.55)} ${f(y - h * 0.86)} ${f(-w * 0.2)} ${f(y - h * 0.95)}`, '#fff', 0.9);
const cords = (w, y) => [-1, -0.45, 0.45, 1].map((k) => line(`M0 -11 L${f(w * k)} ${f(y + (Math.abs(k) < 1 ? 1.4 : 0))}`, K.ink, 0.6)).join('');
const chuteAt = (w, h, y) => cords(w, y) + canopy(w, h, y);
// geht auf: schmales Bündel schießt hoch, bläht sich zu weit auf und federt zurück
const chuteOpen = (p) => { const o = 1 - (1 - p) ** 3 * Math.cos(p * 5); return chuteAt(2.5 + 13.5 * o, 9 + 4 * o + 4 * bump(p, 0, 0.7), -15 - 12 * Math.min(1, p * 2.2)); };
const chuteAir = (p) => { const b = Math.sin(TAU * p); return chuteAt(16 + 0.7 * b, 13 - 0.6 * b, -27); };
// sinkt hinter der Frucht zusammen
const chuteDrop = (p) => { const e = p * p * (3 - 2 * p), y = -27 + 26 * e, w = 16 + 3 * bump(p, 0.3, 1); return `<g transform="translate(${f(11 * e)} 0)">${p < 0.5 ? cords(w, y) : ''}<g transform="rotate(${f(14 * bump(p, 0, 0.9))} 0 ${f(y)})">${canopy(w, 13 - 9.5 * e, y)}</g></g>`; };

module.exports = {
  idle: (p) => sit(idleO(p)), idleBack: (p) => sitBack(idleO(p)), fly: (p) => fly(flyO(p)), flyBack: (p) => flyB(flyO(p)), chuteOpen, chuteAir, chuteDrop,
  ANIMS: { idle: 48, idleBack: 48, fly: 12, flyBack: 12, chuteOpen: 12, chuteAir: 24, chuteDrop: 16 },
  CELL: { CW: 80, CH: 84, FX: 32, FY: 50 },
};
