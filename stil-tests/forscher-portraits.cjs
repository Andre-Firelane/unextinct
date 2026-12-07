// Porträts der eingestellten Forscher (Zuflucht-Tafel, Briefe), im Stil des Porträts von Prof. Noah (prof.cjs): Box 100x100,
// Blick schräg nach rechts, Laborkittel. Haare, Hautton und Brille wie die Figur in der Zuflucht (RLOOKS in worker.cjs),
// damit man den Forscher wiedererkennt. Ohne Hintergrund: die Tafel legt die Farbe des Fachgebiets darunter.
// node forscher-portraits.cjs → forscher-portraits.svg (alle sechs groß, zum Ansehen)
const fs = require('fs'), path = require('path');
const W = require('./worker.cjs');

const C = { ink: '#2C3A44', coat: '#FBF6EC', coatD: '#E3D9C6', shirt: '#3E9E9A', shirtD: '#2E7C74', coral: '#E9876D', lens: '#D7F0EC', pen: '#E8B84E' };
const IDS = W.RLOOKS;                     // rA … rF, dieselbe Reihenfolge wie im Spiel (src/looks.js)

function portrait(id) {
  const L = W.LOOKS[id], [skin, skinD] = L.skin, hair = L.hair, hairD = L.hairD, hs = L.hs;
  let s = '';
  // Kittel mit Revers, darunter ein türkises Hemd; Brusttasche mit Stift
  s += `<path d="M8 100 C10 88 18 80 32 77 L68 77 C82 80 90 88 92 100 Z" fill="${C.coat}"/>
  <path d="M60 77 L68 77 C82 80 90 88 92 100 L72 100 Z" fill="${C.coatD}"/>
  <path d="M41 77 L50 93 L59 77 Z" fill="${C.shirt}"/><path d="M50 93 L59 77 L55 77 L50 86 Z" fill="${C.shirtD}"/>
  <path d="M38 76 L50 93 M62 76 L50 93 L50 100" fill="none" stroke="${C.coatD}" stroke-width="1.6" stroke-linejoin="round"/>
  <rect x="67" y="86" width="12" height="9" fill="${C.coatD}"/><rect x="70" y="81" width="2.4" height="8" fill="${C.pen}"/><rect x="74" y="82.5" width="2.2" height="6.5" fill="${C.coral}"/>`;
  // Haare hinten: Bob bis zum Kinn, Dutt hinten oben
  if (hs === 'bob') s += `<path d="M30 40 C28 24 42 18 54 19 C68 20 75 30 73 44 L74 62 C70 66 66 66 63 63 L36 63 C32 66 28 65 27 61 Z" fill="${hairD}"/>`;
  if (hs === 'bun') s += `<circle cx="33" cy="25" r="8.5" fill="${hair}"/><circle cx="31" cy="23.5" r="4.5" fill="${hairD}" opacity="0.55"/>`;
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
  if (L.specs) {
    s += `<circle cx="55.5" cy="45" r="6.2" fill="${C.lens}" fill-opacity="0.35" stroke="${C.ink}" stroke-width="2"/>
    <ellipse cx="68.3" cy="45" rx="5" ry="6" fill="${C.lens}" fill-opacity="0.35" stroke="${C.ink}" stroke-width="2"/>
    <path d="M61.7 45 L63.3 45 M49.3 44 L36 46" stroke="${C.ink}" stroke-width="1.6"/>`;
  }
  s += `<path d="M63.5 47.5 L66.5 54 L62.5 54.8" fill="none" stroke="${skinD}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M55.5 59 Q60.5 62.6 66 59" fill="none" stroke="${C.ink}" stroke-width="1.7" stroke-linecap="round"/>
  <circle cx="48" cy="54" r="3.4" fill="${C.coral}" opacity="0.35"/>`;
  return s;
}

module.exports = { portrait, IDS };

if (require.main === module) {
  const BG = ['#CFE3B4', '#F4D9A6', '#EBC9B8'];
  const cells = IDS.map((id, i) => `<g transform="translate(${i * 110 + 10} 10)"><rect width="100" height="100" fill="${BG[i % 3]}"/>${portrait(id)}<text x="50" y="114" font-family="sans-serif" font-size="9" text-anchor="middle" fill="${C.ink}">${id}</text></g>`).join('');
  fs.writeFileSync(path.join(__dirname, 'forscher-portraits.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${IDS.length * 110 + 10} 128" width="${(IDS.length * 110 + 10) * 3}" height="${128 * 3}">${cells}</svg>`);
  console.log('forscher-portraits.svg');
}
