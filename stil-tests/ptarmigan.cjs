// Schneehuhn (Eiszeit, Deko-Beute der Säbelzahnkatze, plan.md 6d.2): kleiner, runder weißer Vogel im Winterkleid, schwarzer
// Schwanzsaum, roter Kamm über dem Auge. Kein eigener Fang. Seitlich, Blick nach links, Fußpunkt (0,0).
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');

const K = { body: '#FBFBF8', shade: '#DCE2E4', tail: '#2C3A44', beak: '#3A3530', comb: '#D9483B', leg: '#EEF0EC' };
// o: peck (0..1 Kopf unten), bob, wing (−1..1 Flügelschlag, null = angelegt), lift (Höhe über dem Boden), step
function pose(o = {}) {
  const lift = o.lift || 0, b = (o.bob || 0) - lift, pk = o.peck || 0, st = o.step || 0;
  let s = `<ellipse cx="0" cy="0" rx="${f(10 - Math.min(6, lift * 0.15))}" ry="3" fill="${C.ink}" opacity="${f(0.16 * Math.max(0.3, 1 - lift / 60))}"/>`;
  // Beine (gefiedert) nur am Boden
  if (lift < 2) for (const [x, d] of [[-2, st], [3, -st]]) s += `<path d="M${f(x)} ${f(-4 + b)} L${f(x + d * 2)} 0" stroke="${K.leg}" stroke-width="2.6" stroke-linecap="round"/>`;
  const y = -9 + b;
  // Schwanz, ferner Flügel
  s += `<path d="M8 ${f(y - 2)} L14 ${f(y - 5)} L14 ${f(y - 1)} L9 ${f(y + 2)} Z" fill="${K.tail}"/>`;
  if (o.wing !== undefined && o.wing !== null) s += `<path d="M1 ${f(y - 3)} L${f(6)} ${f(y - 3 - 11 * o.wing)} L${f(11)} ${f(y - 2 - 9 * o.wing)} Z" fill="${K.shade}"/>`;
  // Körper
  s += `<ellipse cx="1" cy="${f(y)}" rx="9.5" ry="6.8" fill="${K.body}"/><path d="M-6 ${f(y + 3)} Q1 ${f(y + 8)} 9 ${f(y + 2)} Q2 ${f(y + 5)} -6 ${f(y + 3)} Z" fill="${K.shade}"/>`;
  // Kopf (pickt: nach vorn unten)
  const hx = -7 - 3 * pk, hy = y - 5 + 9 * pk;
  s += `<path d="M-3 ${f(y - 3)} L${f(hx + 2)} ${f(hy - 2)} L${f(hx + 3)} ${f(hy + 4)} L-2 ${f(y + 2)} Z" fill="${K.body}"/>`;
  s += `<circle cx="${f(hx)}" cy="${f(hy)}" r="4.4" fill="${K.body}"/>`;
  s += `<path d="M${f(hx - 4)} ${f(hy - 0.5)} L${f(hx - 6.8)} ${f(hy + 0.8)} L${f(hx - 3.8)} ${f(hy + 1.8)} Z" fill="${K.beak}"/>`;
  s += `<circle cx="${f(hx - 1.2)}" cy="${f(hy - 0.6)}" r="1" fill="${C.ink}"/><path d="M${f(hx - 2.6)} ${f(hy - 2.4)} Q${f(hx - 1.2)} ${f(hy - 3.8)} ${f(hx + 0.4)} ${f(hy - 2.4)}" stroke="${K.comb}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  // naher Flügel
  if (o.wing !== undefined && o.wing !== null) s += `<path d="M-1 ${f(y - 2)} L${f(4)} ${f(y - 2 - 13 * o.wing)} L${f(10)} ${f(y - 1 - 10 * o.wing)} L6 ${f(y + 1)} Z" fill="${K.body}" stroke="${K.shade}" stroke-width="0.8"/>`;
  else s += `<path d="M-1 ${f(y - 1)} Q5 ${f(y - 4)} 9 ${f(y)} Q4 ${f(y + 2)} -1 ${f(y - 1)} Z" fill="${K.shade}" opacity="0.7"/>`;
  return s;
}
const TAU = Math.PI * 2;
// Picken (48): zweimal picken, dazwischen umschauen
const idle = (p = 0) => pose({ peck: Math.max(0, Math.sin(TAU * p * 2)) ** 3 * (p < 0.7 ? 1 : 0), bob: 0.3 * Math.sin(TAU * p) });
// Trippeln (8)
const walk = (p = 0) => pose({ step: Math.sin(TAU * p), bob: -Math.abs(Math.sin(TAU * p)) });
// Auffliegen und Fliegen (8): Flügel schlagen, Höhe gibt das Spiel vor (Bild in der Luft)
const fly = (p = 0) => pose({ wing: Math.sin(TAU * p), lift: 14 });
module.exports = { pose, idle, walk, fly, icon: () => pose({}), TRAVEL: 10, CELL: { CW: 40, CH: 48, FX: 20, FY: 40 },
  CELLS: { idle: { CW: 37, CH: 28, FX: 20, FY: 22 }, walk: { CW: 34, CH: 29, FX: 17, FY: 23 }, fly: { CW: 34, CH: 47, FX: 17, FY: 41 } } };
