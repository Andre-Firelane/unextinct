// Figuren für die Testszene. Fußpunkt = (0,0), Licht von oben links.
const C = {
  ochre: '#E8B84E', ochreD: '#C89436', ink: '#2C3A44', cream: '#F7EEDC', creamD: '#E3D6BC',
  coral: '#E9876D', coralD: '#C96B53', teal: '#3E9E9A', tealD: '#2E7C74',
  dodo: '#7D8FA3', dodoD: '#5F7187', dodoL: '#9AAABA', wing: '#4C5D72',
  beak: '#E9D58E', hook: '#C98A48', face: '#DCD3C0',
  skin: '#F0C29E', skinD: '#DDA77F', hair: '#6B4A32', hairD: '#553A26',
  shorts: '#3B4F63', shortsL: '#4E6378', boot: '#4A3A30', lens: '#8FD3CC',
};
const shadow = (rx, ry = rx * 0.32) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${C.ink}" opacity="0.16"/>`;

const DEFS = `
  <path id="dfBody" d="M-16 -26 C-17 -40 -4 -46 8 -44 C20 -42 26 -32 24 -22 C22 -12 12 -7 2 -7 C-8 -7 -15 -14 -16 -26 Z"/>
  <clipPath id="dfClip"><use href="#dfBody"/></clipPath>
  <clipPath id="dfBeak"><path d="M-6 -55 C-15 -57 -24 -55 -28 -51 C-31 -48 -30 -43 -27 -42 C-26 -44 -25 -45 -23 -45 C-17 -42 -11 -42 -6 -44 Z"/></clipPath>
  <path id="dbBody" d="M-21 -23 C-22 -36 -11 -45 2 -45 C16 -45 24 -35 22 -23 C21 -13 12 -7 0 -7 C-12 -7 -21 -13 -21 -23 Z"/>
  <clipPath id="dbClip"><use href="#dbBody"/></clipPath>
  <clipPath id="beakUp"><rect x="-40" y="-70" width="40" height="24.5"/></clipPath>
  <clipPath id="beakLow"><rect x="-40" y="-45.5" width="40" height="20"/></clipPath>`;

// Dodo schräg von vorn, Blick nach links
const dodoFront = () => `
  ${shadow(20)}
  <path d="M2 -14 L11 -14 L9.5 -4 L4.5 -4 Z" fill="${C.ochreD}"/>
  <path d="M5 -5 L-2 -3.5 L-2 -2 L6 -2.5 Z M6 -4 L2 -0.5 L3.6 0 L8.5 -3 Z M9 -5 L12 -3 L8.5 -2.5 Z" fill="${C.ochreD}"/>
  <path d="M-11 -13 L-1 -13 L-2.5 -2 L-8.5 -2 Z" fill="${C.ochre}"/>
  <path d="M-7 -3.5 L-16 -1.5 L-15.5 0 L-6 -0.5 Z M-6 -2.5 L-12 2.5 L-10 3 L-3.5 -0.5 Z M-4 -3 L0.5 -1 L-3.5 0 Z" fill="${C.ochre}"/>
  <path d="M16 -30 C22 -40 30 -42 32 -38 C26 -38 22 -34 20 -28 Z" fill="${C.cream}"/>
  <path d="M18 -25 C26 -32 34 -30 34 -26 C28 -27 24 -24 21 -21 Z" fill="${C.cream}"/>
  <use href="#dfBody" fill="${C.dodo}"/>
  <g clip-path="url(#dfClip)">
    <path d="M-20 -15 C-4 -6 14 -10 26 -26 L30 0 L-20 0 Z" fill="${C.dodoD}"/>
    <path d="M-20 -40 C-12 -34 -12 -20 -4 -7 L-24 -7 Z" fill="${C.dodoL}"/>
  </g>
  <path d="M6 -34 C14 -36 21 -31 22 -24 L19 -25 L18 -21 L15 -24 L13 -20 L11 -24 C9 -27 7 -30 6 -34 Z" fill="${C.wing}"/>
  <path d="M-18 -44 C-20 -54 -12 -60 -5 -58 C2 -56 3 -48 0 -42 C-2 -38 -1 -35 2 -32 L-12 -28 C-15 -33 -18 -38 -18 -44 Z" fill="${C.dodo}"/>
  <path d="M-18 -44 C-17 -38 -14 -33 -12 -28 L-9 -29 C-12 -34 -14 -39 -15 -45 Z" fill="${C.dodoL}"/>
  <ellipse cx="-10" cy="-50" rx="6.5" ry="5.5" fill="${C.face}"/>
  <g clip-path="url(#dfBeak)">
    <rect x="-34" y="-58" width="30" height="20" fill="${C.beak}"/>
    <path d="M-34 -58 L-24 -58 C-26 -52 -26 -47 -25 -38 L-34 -38 Z" fill="${C.hook}"/>
  </g>
  <path d="M-25 -45.5 C-20 -45 -14 -45 -8 -45.5" fill="none" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>
  <circle cx="-9" cy="-51" r="2.4" fill="${C.cream}"/>
  <circle cx="-8.6" cy="-50.8" r="1.5" fill="${C.ink}"/>`;

// Dodo von hinten, Blick nach oben rechts (weg vom Betrachter)
const dodoBack = () => `
  ${shadow(20)}
  <path d="M3 -12 L10 -12 L9 -2 L5 -2 Z" fill="${C.ochreD}"/>
  <path d="M5 -3 L2 -0.5 L5.5 -0.5 Z" fill="${C.ochreD}"/>
  <path d="M-9 -12 L-2 -12 L-3 0 L-7 0 Z" fill="${C.ochre}"/>
  <path d="M-7 -1 L-10.5 1.5 L-6.5 1.5 Z" fill="${C.ochre}"/>
  <path d="M14 -56 C19 -58 25 -56 27 -52 C28 -49 27 -47 25 -46 C24 -49 22 -50 19 -50 Z" fill="${C.beak}"/>
  <path d="M24 -55 C27 -54 28 -51 27.5 -48 C27 -46.5 26 -46 25 -46 C25.5 -49 25 -52 24 -55 Z" fill="${C.hook}"/>
  <path d="M3 -38 C1 -47 4 -57 11 -59 C18 -61 22 -55 21 -49 C20 -45 17 -42 16 -37 Z" fill="${C.dodo}"/>
  <path d="M18.5 -54 C21 -54 22 -51 21 -48 C20 -47.5 19 -48 18.5 -50 Z" fill="${C.face}"/>
  <path d="M4 -40 C2 -48 6 -56 11 -58 C7 -54 6 -47 8 -40 Z" fill="${C.dodoL}"/>
  <use href="#dbBody" fill="${C.dodo}"/>
  <g clip-path="url(#dbClip)">
    <path d="M-24 -14 C-6 -5 14 -10 26 -28 L30 0 L-24 0 Z" fill="${C.dodoD}"/>
    <path d="M-24 -40 C-16 -34 -16 -22 -10 -8 L-26 -8 Z" fill="${C.dodoL}"/>
  </g>
  <path d="M12 -36 C19 -36 23 -30 23 -22 L20 -24 L19 -20 L16 -23 L14 -19 L13 -24 C12 -28 11 -32 12 -36 Z" fill="${C.wing}"/>
  <path d="M-4 -27 C-10 -37 -19 -40 -22 -36 C-15 -36 -11 -32 -8 -25 Z" fill="${C.creamD}"/>
  <path d="M-1 -27 C1 -39 8 -44 12 -41 C6 -39 4 -34 3 -26 Z" fill="${C.creamD}"/>
  <path d="M-3 -26 C-8 -38 -4 -48 1 -48 C-2 -42 -1 -35 1 -26 Z" fill="${C.cream}"/>
`;

// Der Junge: Weste mit Taschen, Rucksack mit Antenne (Zeitgerät), Fliegerbrille im Haar
const boy = () => `
  ${shadow(16)}
  <path d="M-19 -63 L-8 -66 L-8 -36 L-18 -38 Z" fill="${C.coralD}"/>
  <path d="M-19 -63 L-8 -66 L-7 -62 L-17 -60 Z" fill="${C.coral}"/>
  <path d="M-15 -63 L-31 -92" stroke="${C.ink}" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="-31.5" cy="-93" r="2.8" fill="${C.lens}"/>
  <circle cx="-32.3" cy="-93.8" r="0.9" fill="${C.cream}"/>
  <rect x="-7" y="-25" width="5" height="18" fill="${C.skin}"/>
  <rect x="2" y="-25" width="5" height="17" fill="${C.skinD}"/>
  <rect x="-7.5" y="-10" width="6" height="3.5" fill="${C.cream}"/>
  <rect x="1.5" y="-11" width="6" height="3.5" fill="${C.creamD}"/>
  <path d="M-8 -7 L-1 -7 L3 -3.5 L3 1 L-8 1 Z" fill="${C.boot}"/>
  <path d="M-8 -0.5 L3 -0.5 L3 1 L-8 1 Z" fill="${C.cream}"/>
  <path d="M1 -8 L8 -8 L12 -4.5 L12 -1 L1 -1 Z" fill="${C.boot}"/>
  <path d="M1 -2.5 L12 -2.5 L12 -1 L1 -1 Z" fill="${C.creamD}"/>
  <path d="M-9.5 -38 L9.5 -38 L10 -22 L1 -22 L0 -28 L-1 -22 L-10 -22 Z" fill="${C.shorts}"/>
  <path d="M-10.3 -25 L-0.8 -25 L-1 -21.5 L-10.5 -21.5 Z M0.8 -25 L10.2 -25 L10.4 -21.5 L1 -21.5 Z" fill="${C.shortsL}"/>
  <path d="M-10 -63 L10 -63 L11 -37 L-11 -37 Z" fill="${C.teal}"/>
  <path d="M-11 -63 L-2 -64 L-1 -36 L-11.5 -36 Z" fill="${C.ochre}"/>
  <path d="M3 -64 L11 -63 L11.5 -36 L2.5 -36 Z" fill="${C.ochreD}"/>
  <path d="M-9.5 -49 L-3 -49 L-3 -43 L-9.5 -43 Z" fill="${C.ochreD}"/>
  <path d="M4.5 -49 L10 -49 L10 -43 L4.5 -43 Z" fill="#B07F2A"/>
  <path d="M-9 -63.5 L-6 -63.8 L-5 -46 L-8 -46 Z" fill="${C.coralD}"/>
  <path d="M-15.5 -62 L-10 -63.5 L-10 -54 L-15.5 -53 Z" fill="${C.teal}"/>
  <rect x="-16" y="-55" width="5" height="14" rx="2.5" fill="${C.skin}"/>
  <path d="M10 -63.5 L15.5 -61.5 L15.5 -52 L10 -53 Z" fill="${C.tealD}"/>
  <rect x="11" y="-54" width="5" height="13" rx="2.5" fill="${C.skinD}"/>
  <rect x="-3" y="-69" width="6" height="7" fill="${C.skinD}"/>
  <circle cx="1" cy="-80" r="14" fill="${C.skin}"/>
  <path d="M-14 -79 L-15 -88 L-11 -94 L-4 -97 L4 -97 L11 -94 L15.5 -88 L15.5 -83 L12 -85.5 L9 -82.5 L6 -86.5 L2 -83.5 L-1 -87 L-5 -83 L-8.5 -84 L-10 -77 L-13 -75 Z" fill="${C.hair}"/>
  <path d="M-14 -79 L-15 -88 L-11 -94 L-9 -86 L-10 -77 L-13 -75 Z" fill="${C.hairD}"/>
  <ellipse cx="-9" cy="-78" rx="3" ry="4" fill="${C.skinD}"/>
  <path d="M-14.5 -88 L15.5 -90" stroke="${C.ink}" stroke-width="2"/>
  <circle cx="4.5" cy="-90.5" r="4.2" fill="${C.ink}"/>
  <circle cx="4.5" cy="-90.5" r="2.8" fill="${C.lens}"/>
  <ellipse cx="12" cy="-90.5" rx="3" ry="3.8" fill="${C.ink}"/>
  <ellipse cx="12" cy="-90.5" rx="1.9" ry="2.6" fill="${C.lens}"/>
  <circle cx="3.6" cy="-91.5" r="0.9" fill="${C.cream}"/>
  <ellipse cx="5" cy="-78" rx="1.6" ry="2.1" fill="${C.ink}"/>
  <ellipse cx="11" cy="-78" rx="1.5" ry="2.1" fill="${C.ink}"/>
  <path d="M3 -82.5 L7 -83 M9.5 -83 L12.5 -82.5" stroke="${C.hairD}" stroke-width="1" stroke-linecap="round"/>
  <path d="M13 -76.5 L14.6 -74 L12.6 -73.6" fill="none" stroke="${C.skinD}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M5.2 -71 Q7.6 -69 10 -71" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>
  <circle cx="2.5" cy="-73" r="2.2" fill="${C.coral}" opacity="0.45"/>`;


// Die Forscherin: wie der Junge, aber mit zwei Flechtzöpfen (kantige Glieder) und Pony
// Flechtzopf: schräge Glieder, abwechselnd nach links/rechts geneigt, oben hell, unten dunkel, wird nach unten schmaler
const braid = (x, y, dx, n, col, colD, step = 3.8) => {
  let out = '';
  for (let i = 0; i < n; i++) {
    const cx = x + dx * i, cy = y + i * step, w = 4.6 * (1 - 0.07 * i), h = 3.1 * (1 - 0.05 * i);
    const rot = i % 2 ? 28 : -28;
    out += `<g transform="translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${rot})">` +
      `<path d="M${-w} 0 L0 ${-h} L${w} 0 Z" fill="${col}"/><path d="M${-w} 0 L${w} 0 L0 ${h} Z" fill="${colD}"/></g>`;
  }
  const ex = x + dx * n, ey = y + n * step - 1.5;
  out += `<path d="M${ex - 2.2} ${ey + 1} L${ex - 3.6} ${ey + 6.5} L${ex - 1} ${ey + 5} L${ex} ${ey + 7.5} L${ex + 1} ${ey + 5} L${ex + 3.6} ${ey + 6.5} L${ex + 2.2} ${ey + 1} Z" fill="${col}"/>`;
  out += `<rect x="${ex - 2.4}" y="${ey - 0.8}" width="4.8" height="2.4" rx="1" fill="${C.coral}"/>`;
  return out;
};
const girl = () => {
  let s = boy();
  // Zöpfe hinter dem Kopf: rechts (hinter dem Kinn), links (am Ohr, über dem Rucksackriemen)
  // glatter Pferdeschwanz: setzt oben am Hinterkopf an, schwingt nach hinten und fällt mit kleiner Spitze
  const tail = `<path d="M-9 -93 C-17 -96 -25 -91 -26 -82 C-27 -74 -24 -66 -19 -58 C-18.5 -62 -17.5 -66 -17 -70 C-16 -78 -14 -85 -8 -88 Z" fill="${C.hair}"/>
  <path d="M-12 -88 C-16 -84 -18 -76 -19 -58 C-17 -64 -15.5 -72 -14 -78 C-13 -82 -11 -86 -8 -88 Z" fill="${C.hairD}"/>`;
  const tie = `<path d="M-15.5 -92.5 L-12.8 -93.5 L-11.2 -88.3 L-13.9 -87.4 Z" fill="${C.coral}"/>`;
  const behind = '', side = '';
  s = s.replace('<circle cx="1" cy="-80" r="14"', tail + '\n  <circle cx="1" cy="-80" r="14"');
  // Haare: glatter Pony mit Seitenscheitel statt Strubbel
  const rep = (a, b) => { if (!s.includes(a)) throw new Error('fehlt: ' + a); s = s.replace(a, b); };
  s = s.replace(/<path d="M-14 -79 L-15 -88 L-11 -94 L-4 -97[^>]*>/,
    `<path d="M-14 -78 L-15 -88 L-11 -94 L-4 -97 L4 -97 L11 -94 L15.5 -88 L16 -79 C12 -82 6 -85 0 -90 C-3 -87 -6 -85.5 -9 -85 L-10 -77 L-13 -74 Z" fill="${C.hair}"/>`);
  const ear = `<ellipse cx="-9" cy="-78" rx="3" ry="4" fill="${C.skinD}"/>`;
  rep(ear, ear + tie);
  // keine Nase
  s = s.replace(/\n\s*<path d="M13 -76\.5[^>]*>/, '');
  // Wimpernstriche außen an den Augen
  rep('<path d="M3 -82.5 L7 -83 M9.5 -83 L12.5 -82.5"',
    `<path d="M6.4 -79.6 L7.6 -80.8 M12.3 -79.6 L13.5 -80.8" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>\n  <path d="M3 -82.5 L7 -83 M9.5 -83 L12.5 -82.5"`);
  return s;
};

module.exports = { girl, C, DEFS, shadow, dodoFront, dodoBack, boy };
