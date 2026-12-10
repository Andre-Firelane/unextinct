// Prof. Noah: Porträt fürs Funkfenster, Box 100x100, Blick schräg nach rechts.
// Halbglatze mit weißen Büscheln, großer Zwirbelbart, buschige Brauen, dicke runde Brille, Funk-Headset, Laborkittel.
const C = {
  ink: '#2C3A44', cream: '#F7EEDC', coat: '#FBF6EC', coatD: '#E3D9C6', teal: '#3E9E9A', tealD: '#2E7C74',
  coral: '#E9876D', coralD: '#C96B53', skin: '#EDBB98', skinD: '#D9A07C', nose: '#E39A80',
  hair: '#F4F1EA', hairD: '#D8D2C4', lens: '#D7F0EC', set: '#3B4F63', setL: '#4E6378', bg: '#BFE3D6',
};

// Winter (Eiszeit, plan.md 6d.6): oranger Polar-Anorak mit hohem Kragen (Fliege darauf) und altmodische, rot-creme
// geringelte Bommelmütze, das Headset sitzt über der Mütze. Bogen profw (tools/build-art.cjs)
const W = { coat: '#F2883A', coatD: '#D16C24', a: '#C9473A', b: '#F1E6D0', band: '#A8372C', pom: '#F1E6D0' };
function winterBody() {
  return `<path d="M6 100 C8 88 16 80 30 77 L70 77 C84 80 93 88 95 100 Z" fill="${W.coat}"/>
  <path d="M62 77 L70 77 C84 80 93 88 95 100 L74 100 Z" fill="${W.coatD}"/>
  <path d="M36 64 L66 64 L69 80 L33 80 Z" fill="${W.coat}"/><path d="M56 64 L66 64 L69 80 L57 80 Z" fill="${W.coatD}"/>
  <path d="M50.5 66 L50.5 100" stroke="${W.coatD}" stroke-width="1.6"/>
  <path d="M42 70 L50 73.5 L42 77 Z M58 70 L50 73.5 L58 77 Z" fill="${C.coral}"/><rect x="48" y="71.5" width="4" height="4" rx="1" fill="${C.coralD}"/>`;
}
function winterHat() {
  let s = `<path d="M24 31 C22 12 38 2 54 2 C68 2 80 12 80 31 Z" fill="${W.a}"/>`;
  for (const [y0, y1, x0, x1] of [[22, 16, 25.5, 79], [11, 6.5, 34, 72]]) s += `<path d="M${x0} ${y0} L${x1} ${y0} L${x1 - 2.5} ${y1} L${x0 + 2.5} ${y1} Z" fill="${W.b}"/>`;
  s += `<path d="M22 24 L82 24 L82 33 L22 33 Z" fill="${W.band}"/>`;
  s += [27, 34, 41, 48, 55, 62, 69, 76].map((x) => `<path d="M${x} 25 L${x} 32" stroke="${W.a}" stroke-width="1.6"/>`).join('');
  return s + `<circle cx="64" cy="1" r="8.5" fill="${W.pom}"/><circle cx="66.5" cy="-1" r="3" fill="#FFFFFF" opacity="0.6"/>`;
}

// o: tilt (Kopf neigen), must (Schnauzer hoch/runter), mustRot, brow (Brauen hoch), blink, winter
function portrait(o = {}) {
  const tilt = o.tilt || 0, must = o.must || 0, mustRot = o.mustRot || 0, brow = o.brow || 0;
  const eyes = o.blink
    ? `<path d="M50.5 45 Q54.6 47.4 58.7 45 M67 45 Q70.6 47.2 74.2 45" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>`
    : `<circle cx="54.6" cy="44.6" r="3.2" fill="${C.ink}"/>
  <circle cx="70.6" cy="44.6" r="2.9" fill="${C.ink}"/>
  <circle cx="55.7" cy="43.3" r="1.05" fill="#FFFFFF"/>
  <circle cx="71.6" cy="43.4" r="0.95" fill="#FFFFFF"/>`;
  const wi = !!o.winter;
  return `
  ${wi ? winterBody() : `<!-- Kittel, Weste, Fliege -->
  <path d="M6 100 C8 88 16 80 30 77 L70 77 C84 80 93 88 95 100 Z" fill="${C.coat}"/>
  <path d="M62 77 L70 77 C84 80 93 88 95 100 L74 100 Z" fill="${C.coatD}"/>
  <path d="M38 77 L50 92 L62 77 L60 100 L40 100 Z" fill="${C.teal}"/>
  <path d="M50 92 L62 77 L60 100 L50 100 Z" fill="${C.tealD}"/>
  <path d="M38 77 L50 86 L62 77 L58 75 L42 75 Z" fill="#FFFFFF"/>
  <path d="M42 79 L50 82.5 L42 86 Z M58 79 L50 82.5 L58 86 Z" fill="${C.coral}"/>
  <rect x="48" y="80.5" width="4" height="4" rx="1" fill="${C.coralD}"/>
  <!-- Hals -->
  <rect x="44" y="64" width="14" height="14" fill="${C.skinD}"/>`}
  <g transform="rotate(${tilt} 51 72)">
  <!-- Ohr links -->
  <ellipse cx="28" cy="52" rx="4.8" ry="7" fill="${C.skinD}"/>
  <!-- Kopf (groß) -->
  <circle cx="51" cy="46" r="23.5" fill="${C.skin}"/>
  <path d="M64 27 A23.5 23.5 0 0 1 66 64 C72 55 72 37 64 27 Z" fill="${C.skinD}" opacity="0.55"/>
  <path d="M36 32 Q45 27 54 28" fill="none" stroke="${C.skinD}" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
  <!-- weiße Haarbüschel über den Ohren -->
  <path d="M31 28 L23 31 L19 39 L22.5 40 L18 47 L23.5 47 L20 55 L26.5 53 L25.5 60 L31 53 L32 40 Z" fill="${C.hair}"/>
  <path d="M31 28 L28 37 L32 40 L31 53 L25.5 60 L26.5 53 L24 51 Z" fill="${C.hairD}" opacity="0.6"/>
  <path d="M71 31 L78 33 L76 39 L80 42 L75 45 L77 50 L71.5 48 Z" fill="${C.hair}"/>
  ${wi ? winterHat() : ''}<!-- Headset -->
  <path d="${wi ? 'M29 45 C24 -2 78 -6 77 37' : 'M29 45 C27 19 73 13 75 37'}" fill="none" stroke="${C.set}" stroke-width="3.4" stroke-linecap="round"/>
  <rect x="21" y="43" width="12" height="16" rx="4.5" fill="${C.set}"/>
  <rect x="22.6" y="45" width="4.2" height="12" rx="2" fill="${C.setL}"/>
  <path d="M28 58 C30 68 44 71 55 67.5" fill="none" stroke="${C.set}" stroke-width="2" stroke-linecap="round"/>
  <!-- buschige Brauen, hochgezogen -->
  <g transform="translate(0 ${-brow})">
  <path d="M43 34 L47.5 30 L53 31.6 L57 29.6 L59.5 33.5 L53 35 L47.5 34.8 Z" fill="${C.hair}"/>
  <path d="M64 32.5 L67 29.2 L71 30.8 L74.5 30.2 L74.5 34 L68 34.6 Z" fill="${C.hair}"/>
  </g>
  <!-- dicke runde Brille, riesige Augen -->
  <circle cx="53" cy="44" r="8.2" fill="${C.lens}" stroke="${C.ink}" stroke-width="2.5"/>
  <ellipse cx="69.5" cy="44" rx="6.6" ry="7.9" fill="${C.lens}" stroke="${C.ink}" stroke-width="2.5"/>
  <path d="M61.2 44 L62.9 44" stroke="${C.ink}" stroke-width="2"/>
  ${eyes}
  <!-- Nase -->
  <ellipse cx="67" cy="54" rx="5.4" ry="4.8" fill="${C.nose}"/>
  <!-- großer Zwirbelbart, beidseitig hochgezwirbelt; wippt beim Sprechen -->
  <g transform="translate(0 ${must}) rotate(${mustRot} 67 60)">
  <path d="M67 56 C60 55 52 56 46 59 C41 61 37 59 36 54.5 C33.5 62 40 69 48.5 67.5 C55.5 66 61.5 64.5 67 64.5 Z" fill="${C.hair}"/>
  <path d="M67 56 C74 55 81 56 85 54.5 C89 53 90.5 49 88.5 46 C93.5 52.5 90 62.5 81.5 65.5 C76 67 71 64.5 67 64.5 Z" fill="${C.hair}"/>
  <path d="M47 65.2 C54.5 63.4 61 62.6 67 62.8 C72 62.6 77 63.4 82 63.6 C77 65.6 71.5 64.8 67 64.6 C61 64.6 55 65.4 47 67 Z" fill="${C.hairD}" opacity="0.85"/>
  </g>
  <!-- Mikrofon -->
  <circle cx="56" cy="67" r="2.9" fill="${C.coral}"/>
  <!-- Wange -->
  <circle cx="44" cy="54.5" r="3.4" fill="${C.coral}" opacity="0.4"/>
  </g>`;
}
module.exports = { portrait, C };
