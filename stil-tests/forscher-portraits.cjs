// Porträts der eingestellten Forscher (Zuflucht-Tafel, Briefe), im Stil des Porträts von Prof. Noah (prof.cjs): Box 100x100,
// Blick schräg nach rechts, Laborkittel. Haare, Hautton und Brille wie die Figur in der Zuflucht (RLOOKS in worker.cjs),
// damit man den Forscher wiedererkennt. Ohne Hintergrund: die Tafel legt die Farbe des Fachgebiets darunter.
// node forscher-portraits.cjs → forscher-portraits.svg (alle sechs groß, zum Ansehen)
const fs = require('fs'), path = require('path');
const W = require('./worker.cjs');

const C = { ink: '#2C3A44', coat: '#FBF6EC', coatD: '#E3D9C6', shirt: '#3E9E9A', shirtD: '#2E7C74', coral: '#E9876D', lens: '#D7F0EC', pen: '#E8B84E' };
const IDS = W.RLOOKS;                     // rA … rF, dieselbe Reihenfolge wie im Spiel (src/looks.js)

// Stufen der Laufbahn (plan.md 3b.12b, Entwurf A4): Kittelfarbe und Abzeichen; 4 = Ruhestand (grüner Mantel, Sonnenhut)
const STAGE_COAT = [['#FBF6EC', '#E3D9C6'], ['#E6E8E6', '#CED2D0'], ['#AFC0CC', '#98AAB7'], ['#3B4F63', '#2F4052'], ['#3F6E58', '#335B48']];
function portrait(id, stage = 0) {
  const L = W.LOOKS[id], [skin, skinD] = L.skin, hair = L.hair, hairD = L.hairD, hs = L.hs;
  const [coat, coatD] = STAGE_COAT[stage], retired = stage === 4, specs = L.specs || stage === 3;
  let s = '';
  // Kittel mit Revers, darunter ein türkises Hemd; Brusttasche (ab Stufe 1 mit Stiften), Namensschild (ab 2), Rosette (3)
  s += `<path d="M8 100 C10 88 18 80 32 77 L68 77 C82 80 90 88 92 100 Z" fill="${coat}"/>
  <path d="M60 77 L68 77 C82 80 90 88 92 100 L72 100 Z" fill="${coatD}"/>
  <path d="M41 77 L50 93 L59 77 Z" fill="${retired ? C.coral : C.shirt}"/><path d="M50 93 L59 77 L55 77 L50 86 Z" fill="${retired ? '#C96E56' : C.shirtD}"/>
  <path d="M38 76 L50 93 M62 76 L50 93 L50 100" fill="none" stroke="${coatD}" stroke-width="1.6" stroke-linejoin="round"/>
  <rect x="67" y="86" width="12" height="9" fill="${coatD}"/>`;
  if (stage >= 1 && !retired) s += `<rect x="70" y="81" width="2.4" height="8" fill="${C.pen}"/><rect x="74" y="82.5" width="2.2" height="6.5" fill="${C.coral}"/>`;
  if (stage >= 2 && !retired) s += `<rect x="22" y="85" width="14" height="7" rx="1.2" fill="#F7EEDC" stroke="${C.ink}" stroke-width="0.8"/><path d="M24.5 88.5 L33.5 88.5" stroke="${C.shirt}" stroke-width="1.6"/>`;
  if (stage === 3) s += `<path d="M27 92 L24.5 100 L28 98 L30 100.5 L31 92 Z" fill="${C.coral}"/><circle cx="29" cy="90" r="4.6" fill="${C.shirt}" stroke="#F7EEDC" stroke-width="1.2"/><circle cx="29" cy="90" r="1.8" fill="#F7EEDC"/>`;
  // Haare hinten: Bob bis zum Kinn, Dutt hinten oben (unter dem Hut nicht)
  if (hs === 'bob') s += `<path d="M30 40 C28 24 42 18 54 19 C68 20 75 30 73 44 L74 62 C70 66 66 66 63 63 L36 63 C32 66 28 65 27 61 Z" fill="${hairD}"/>`;
  if (hs === 'bun' && !retired) s += `<circle cx="33" cy="25" r="8.5" fill="${hair}"/><circle cx="31" cy="23.5" r="4.5" fill="${hairD}" opacity="0.55"/>`;
  // Hals, Ohr, Kopf
  s += `<rect x="44" y="62" width="13" height="16" fill="${skinD}"/>
  <ellipse cx="33.5" cy="49" rx="4.2" ry="6" fill="${skinD}"/>
  <ellipse cx="52" cy="46" rx="18.5" ry="20.5" fill="${skin}"/>
  <path d="M63 29 A18.5 20.5 0 0 1 64 63 C69 55 70 38 63 29 Z" fill="${skinD}" opacity="0.5"/>`;
  // Haare vorn
  if (hs === 'short') {
    s += `<path d="M33 46 C30 28 42 22 54 23 C66 24 72 31 71 40 C65 36 59 33 53 32 C49 35 43 37 37 38 L36 47 Z" fill="${hair}"/>
    <path d="M33 46 C30 28 42 22 46 23 C40 27 37 32 37 38 L36 47 Z" fill="${hairD}"/>`;
  } else {
    s += `<path d="M32 50 C29 28 42 21 54 22 C67 23 73 31 72 42 C66 37 60 32 55 30 C51 35 44 38 38 39 L37 52 Z" fill="${hair}"/>
    <path d="M32 50 C29 28 42 21 46 22 C40 27 37 33 38 39 L37 52 Z" fill="${hairD}"/>`;
  }
  // Brauen, Augen, Brille, Nase, Mund, Wange
  s += `<path d="M51 38.5 Q55.5 36.6 59.5 38.3 M64.5 38.3 Q68 36.8 71 38.6" fill="none" stroke="${hairD}" stroke-width="2" stroke-linecap="round"/>
  <circle cx="55.5" cy="45" r="2.6" fill="${C.ink}"/><circle cx="67.8" cy="45" r="2.4" fill="${C.ink}"/>
  <circle cx="56.4" cy="44" r="0.85" fill="#FFFFFF"/><circle cx="68.6" cy="44" r="0.8" fill="#FFFFFF"/>`;
  if (specs) {
    s += `<circle cx="55.5" cy="45" r="6.2" fill="${C.lens}" fill-opacity="0.35" stroke="${C.ink}" stroke-width="2"/>
    <ellipse cx="68.3" cy="45" rx="5" ry="6" fill="${C.lens}" fill-opacity="0.35" stroke="${C.ink}" stroke-width="2"/>
    <path d="M61.7 45 L63.3 45 M49.3 44 L36 46" stroke="${C.ink}" stroke-width="1.6"/>`;
  }
  s += `<path d="M63.5 47.5 L66.5 54 L62.5 54.8" fill="none" stroke="${skinD}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M55.5 59 Q60.5 62.6 66 59" fill="none" stroke="${C.ink}" stroke-width="1.7" stroke-linecap="round"/>
  <circle cx="48" cy="54" r="3.4" fill="${C.coral}" opacity="0.35"/>`;
  // Ruhestand: Sonnenhut mit Band
  if (retired) s += `<g transform="translate(53 30) scale(1.45 1.35) translate(-53 -23)"><path d="M37 26 C38 14 46 10 53 10 C61 10 68 14 69 26 Z" fill="#E3CF9C"/><path d="M57 10.5 C63 12 68 16 69 26 L58 26 Z" fill="#C4AE76"/>
    <rect x="37" y="21" width="32" height="5" fill="#E9876D"/><path d="M22 28 C30 23 76 23 85 28 C78 31 30 31 22 28 Z" fill="#E3CF9C"/><path d="M53 25.5 C66 25.5 80 26.5 85 28 C78 31 62 31 53 30.5 Z" fill="#C4AE76"/></g>`;
  return s;
}

module.exports = { portrait, IDS, STAGE_COAT };

if (require.main === module) {
  const BG = ['#CFE3B4', '#F4D9A6', '#EBC9B8'];
  let cells = '';
  for (let st = 0; st < 5; st++) cells += IDS.map((id, i) => `<g transform="translate(${i * 110 + 10} ${st * 118 + 10})"><rect width="100" height="100" fill="${BG[i % 3]}"/>${portrait(id, st)}<text x="50" y="112" font-family="sans-serif" font-size="9" text-anchor="middle" fill="${C.ink}">${id} · ${st}</text></g>`).join('');
  fs.writeFileSync(path.join(__dirname, 'forscher-portraits.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${IDS.length * 110 + 10} ${5 * 118 + 10}" width="${(IDS.length * 110 + 10) * 2}" height="${(5 * 118 + 10) * 2}">${cells}</svg>`);
  console.log('forscher-portraits.svg');
}
