// Ivys Schutzanzug (Kreidezeit, plan.md 6g.3), Teile für girl.cjs. Läuft dort über WINTER.look (lange Ärmel, Hose, Handschuhe),
// `suit: true` schaltet auf die Anzug-Teile um. Der leuchtende Kern (core) löst die Prallblase aus. Gewählt: D (Andre, 29. Dezember 2026).
const { C } = require('./chars.cjs');
const { f } = require('./rig.cjs');
const SUIT_LOOKS = {
  A: { label: 'A  Nachtblau mit Leuchtlinien, Kern auf der Brust', coat: '#33485E', coatD: '#26374A', pants: '#33485E', pantsD: '#26374A', side: '#E8B84E', sideD: '#C89436',
    pad: '#E8B84E', padD: '#C89436', belt: '#1E2B3A', mitt: '#1E2B3A', knee: '#E8B84E', boot: '#1E2B3A', fur: '#8FD3CC', lines: true, core: 'chest' },
  B: { label: 'B  Raumfahrer: hell, Halsring, Koralle', coat: '#F1E9DA', coatD: '#D3C8B4', pants: '#F1E9DA', pantsD: '#D3C8B4', side: '#5D7286', sideD: '#475A6C',
    pad: '#E9876D', padD: '#C96B53', belt: '#5D7286', mitt: '#E9876D', knee: '#5D7286', boot: '#475A6C', fur: '#E9876D', ring: true, core: 'chest' },
  C: { label: 'C  Ivys Ocker, dunkle Flanken, Kern am Gürtel', coat: '#E8B84E', coatD: '#C89436', pants: '#3B4F63', pantsD: '#2F4052', side: '#3B4F63', sideD: '#2F4052',
    pad: '#3E9E9A', padD: '#2E7C74', belt: '#2C3A44', mitt: '#2C3A44', knee: '#E8B84E', boot: '#2C3A44', fur: '#3E9E9A', chevron: true, core: 'belt' },
  D: { label: 'D  Türkis mit Schutzplatten und Visier, Kern auf der Brust', coat: '#3E9E9A', coatD: '#2E7C74', pants: '#2C4A55', pantsD: '#223A44', side: '#2C4A55', sideD: '#223A44',
    pad: '#F1E9DA', padD: '#D3C8B4', belt: '#E9876D', mitt: '#2C4A55', knee: '#F1E9DA', boot: '#223A44', fur: '#E9876D', plates: true, visor: true, core: 'chest' },
};
for (const k in SUIT_LOOKS) SUIT_LOOKS[k].suit = true;
const P = (d, c) => `<path d="${d}" fill="${c}"/>`;
const suitCore = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${f(r * 1.75)}" fill="${C.lens}" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${f(r * 1.3)}" fill="${C.ink}"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.lens}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.38)}" fill="#F3FFFC"/>`;
function suitTorso(W) {
  let s = P('M-9.6 -39 L9.6 -39 L9 -30.5 L0.2 -27 L-9 -28 Z', W.pants) + P('M3 -39 L9.6 -39 L9 -30.5 L0.2 -27 Z', W.pantsD);
  s += P('M-10 -64 L10 -64 L11 -37 L-11 -37 Z', W.coat) + P('M4 -64 L10 -64 L11 -37 L4.5 -37 Z', W.coatD);
  s += P('M-10.3 -57 L-6.8 -51 L-6.8 -43 L-11 -37 Z', W.side) + P('M10.3 -57 L7.6 -51 L7.6 -43 L11 -37 Z', W.sideD);
  if (W.plates) s += P('M-6 -62.5 L1.2 -62.5 L1.2 -47 L-3.5 -46 L-6 -50 Z', W.pad) + P('M2.4 -62.5 L8.4 -62.5 L8 -50 L5.6 -46 L2.4 -47 Z', W.padD);
  if (W.chevron) s += P('M-7 -59 L1.5 -52 L9.5 -59 L9.5 -54.5 L1.5 -47.5 L-7 -54.5 Z', W.pad) + P('M1.5 -52 L9.5 -59 L9.5 -54.5 L1.5 -47.5 Z', W.padD);
  if (W.lines) s += `<path d="M1.5 -50 L1.5 -40 M-2.5 -55 L-7 -60 M5.5 -55 L8.5 -60" fill="none" stroke="${C.lens}" stroke-width="1.2"/>`;
  s += P('M-11 -40 L11 -40 L11.2 -36 L-11.2 -36 Z', W.belt) + P('M-9 -63.5 L-6 -63.8 L-5 -46 L-8 -46 Z', C.coralD);   // Gürtel, Rucksackriemen
  return s + (W.core === 'belt' ? suitCore(1.5, -38, 2.9) : suitCore(1.8, -54.5, 3.2));
}
const suitCollar = (W) => W.ring ? P('M-8.5 -67.5 L9.5 -67.5 L10 -62.5 L-9 -62.5 Z', W.sideD) + P('M-8.5 -67.5 L9.5 -67.5 L9.6 -65.8 L-8.6 -65.8 Z', W.pad)
  : P('M-5.5 -68.5 L7 -68.5 L8.5 -62.5 L-7 -62.5 Z', W.side) + P('M2.5 -68.5 L7 -68.5 L8.5 -62.5 L3 -62.5 Z', W.sideD);
// Visier statt Fliegerbrille: durchgehendes Glas, hochgeschoben auf die Stirn
const suitHat = (W, goggles) => W.visor ? `<path d="M-14.5 -88 L15.5 -90" stroke="${C.ink}" stroke-width="2.4"/>` + P('M-1.5 -95.5 L14.5 -95 L16.5 -88 L13 -86 L0.5 -86 L-2.5 -89 Z', C.ink) +
  P('M0 -94 L13.4 -93.6 L15 -88.6 L12.4 -87.4 L1.2 -87.4 L-0.8 -89.6 Z', C.lens) + P('M2 -93 L6 -93 L3.5 -88.4 L1.6 -88.4 Z', '#D8F3EF') : goggles(0);
const suitKnee = (W, [x, y]) => W && W.suit ? `<path d="M${f(x - 2.6)} ${f(y - 3.4)} L${f(x + 3.4)} ${f(y - 3)} L${f(x + 3.6)} ${f(y + 2)} L${f(x + 1)} ${f(y + 3.8)} L${f(x - 2.4)} ${f(y + 2)} Z" fill="${W.knee}"/>` : '';
const suitBoot = (W, shoe) => `<rect x="-3.6" y="-6" width="7.2" height="6.5" fill="${W.boot}"/><rect x="-3.9" y="-7.4" width="7.8" height="1.9" fill="${W.fur}"/>` + shoe.split(C.boot).join(W.boot);
// Von hinten: Anzug unter dem Rucksack, Kragen, Band des Visiers mit dem Rand des Glases links
const suitBack = (W) => P('M-9.6 -39 L9.6 -39 L9 -30.5 L0.2 -27 L-9 -28 Z', W.pants) + P('M2 -39 L9.6 -39 L9 -30.5 L0.2 -27 Z', W.pantsD) +
  P('M-10.5 -64 L0 -64.5 L0 -37 L-11 -37 Z', W.coat) + P('M0 -64.5 L10.5 -64 L11 -37 L0 -37 Z', W.coatD) +
  P('M-11 -40 L11 -40 L11.2 -36 L-11.2 -36 Z', W.belt);
const suitCollarBack = (W) => P('M-7 -69 L8 -69 L9 -62 L-8 -62 Z', W.side) + P('M1 -69 L8 -69 L9 -62 L1 -62 Z', W.sideD);
const suitVisorBack = () => `<path d="M-10.4 -88.2 Q2.5 -93 14.1 -84.6" fill="none" stroke="${C.ink}" stroke-width="2.4"/>` +
  P('M-9.6 -93.4 L-13.4 -91.6 L-14.8 -86.4 L-11 -84.2 L-9.4 -87 Z', C.ink) + P('M-11.6 -91.2 L-13 -90.4 L-13.8 -87 L-11.8 -86 Z', C.lens);
module.exports = { suitBack, suitCollarBack, suitVisorBack, SUIT_LOOKS, suitTorso, suitCollar, suitHat, suitKnee, suitBoot };
