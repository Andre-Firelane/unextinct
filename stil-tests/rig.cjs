// Gemeinsame Bausteine für alle Figuren-Animationen.
const TAU = Math.PI * 2;
const f = (n) => n.toFixed(2);
const smooth = (t) => t * t * (3 - 2 * t);
// weicher Buckel zwischen a und b (0 außerhalb, 1 in der Mitte)
const bump = (p, a, b) => (p > a && p < b ? Math.sin(Math.PI * (p - a) / (b - a)) ** 2 : 0);

// Fußzyklus: Stand (Fuß fest, schiebt nach hinten), dann Schwung im Bogen nach vorn
function footCycle({ A, STANCE, LIFT, TILT }) {
  return (pp) => {
    pp = ((pp % 1) + 1) % 1;
    if (pp < STANCE) return { u: -A + (2 * A * pp) / STANCE, lift: 0, tilt: 0 };
    const t = (pp - STANCE) / (1 - STANCE);
    return { u: A - 2 * A * smooth(t), lift: LIFT * Math.sin(Math.PI * t), tilt: TILT * Math.sin(Math.PI * Math.min(1, t * 1.25)) };
  };
}
const STILL = { u: 0, lift: 0, tilt: 0 };

// Gelenk zwischen H und T bei festen Längen; bend +1 = Gelenk zeigt nach rechts, -1 nach links
function ik(H, T, L1, L2, bend) {
  const dx = T[0] - H[0], dy = T[1] - H[1];
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.01);
  const a = Math.atan2(dy, dx);
  const b = Math.acos(Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
  const j1 = [H[0] + L1 * Math.cos(a + b), H[1] + L1 * Math.sin(a + b)];
  const j2 = [H[0] + L1 * Math.cos(a - b), H[1] + L1 * Math.sin(a - b)];
  return bend > 0 ? (j1[0] > j2[0] ? j1 : j2) : (j1[0] < j2[0] ? j1 : j2);
}
// Knie von hinten gesehen: die Beugung zeigt vom Betrachter weg und wirkt verkürzt, daher seitlich zusammendrücken
function squashKnee(H, T, K, k = 0.4) {
  const mx = (H[0] + T[0]) / 2;
  return [mx + (K[0] - mx) * k, K[1]];
}
// Viereck zwischen zwei Punkten, Breite w1 -> w2
function bone(P, Q, w1, w2, col) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l, ny = dx / l;
  return `<path d="M${f(P[0] + nx * w1 / 2)} ${f(P[1] + ny * w1 / 2)} L${f(Q[0] + nx * w2 / 2)} ${f(Q[1] + ny * w2 / 2)} L${f(Q[0] - nx * w2 / 2)} ${f(Q[1] - ny * w2 / 2)} L${f(P[0] - nx * w1 / 2)} ${f(P[1] - ny * w1 / 2)} Z" fill="${col}"/>`;
}

module.exports = { TAU, f, smooth, bump, footCycle, STILL, ik, squashKnee, bone };
