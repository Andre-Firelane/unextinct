// Arbeiter der Zuflucht (Deko-Leute, plan.md 7.0): Erwachsene wie person() in zuflucht-berg.cjs (ohne Nase, ohne Ivys
// Ausrüstung), aber beweglich. Vorderansicht schaut nach rechts unten, Rückansicht nach links oben (wie Ivy); im Spiel
// gespiegelt für die anderen beiden Richtungen. Fußpunkt (0, 0), Maßstab 1 (im Spiel mal 0.8 wie Ivy).
// Bögen je Aussehen: w<Id>-<Anim> (tools/build-art.cjs), Abläufe in den Abschnitten (workers in zuflucht-berg.cjs).
const { TAU, f, smooth, bump, footCycle, STILL, ik, squashKnee, bone } = require('./rig.cjs');

const C = { ink: '#2C3A44', cream: '#F7EEDC', coral: '#E9876D', ochre: '#E8B84E', ochreD: '#C89436', teal: '#3E9E9A', tealD: '#2E7C74',
  metal: '#5D6F7A', metalL: '#7E909A', steel: '#3A4650', screen: '#7FE0D6', wood: '#8C6440' };

const WALK = { A: 8, STANCE: 0.55, LIFT: 3, TILT: 14 };
const DIR = [-1, -0.3], DIR_B = [1, 0.3];
const cycle = footCycle(WALK), cycleB = footCycle({ ...WALK, TILT: -10 });
const TRAVEL = (2 * WALK.A) / WALK.STANCE;
const LEG = 13.5, ARM = 26;

// Aussehen: Kittel (coat) oder Overall; vest: Warnweste der Arche-Crew; anims: welche Bögen gebaut werden
const LOOKS = {
  // Mechanikerin am Montagestand: holt Teile aus dem Regal, schraubt am Robo-Hund
  mechA: { overall: true, coat: '#3F7F86', coatD: '#336A70', pants: '#3F7F86', pantsD: '#336A70', hair: '#8C4A2A', hairD: '#6E3A20', hs: 'bun',
    skin: ['#F0C8A8', '#DDAE8A'], anims: { walk: 12, walkBack: 12, idle: 24, work: 24, reach: 24, carry: 12, carryBack: 12 } },
  // Mechaniker an den Werkbänken, schaut dem 3D-Drucker zu
  mechB: { overall: true, coat: '#B9774A', coatD: '#9C6239', pants: '#B9774A', pantsD: '#9C6239', hair: '#2C3A44', hairD: '#1E2A32', hs: 'short',
    skin: ['#B9805A', '#9E6A48'], specs: true, anims: { walk: 12, walkBack: 12, idle: 24, idleBack: 24, workBack: 24 } },
  // Technikerin im Kittel mit Tablet: Testkammer, Roboterarm, Baupläne
  tech: { hair: '#6B4A32', hairD: '#553A26', hs: 'bob', skin: ['#E2B48E', '#C99A74'],
    anims: { walk: 12, walkBack: 12, idleBack: 24, tablet: 48 } },
  // Arche-Crew am Anleger: prüft den Landekreis mit dem Tablet, tippt am Pult
  dock: { overall: true, vest: true, coat: '#3B4F63', coatD: '#2F4052', pants: '#3B4F63', pantsD: '#2F4052', hair: '#C9C2B4', hairD: '#A8A092', hs: 'short',
    skin: ['#D8A27C', '#C08862'], anims: { walk: 12, walkBack: 12, idleBack: 24, tablet: 48, workBack: 24 } },
  // Assistent von Prof. Noah in der Haupthalle: Klemmbrett immer in der Hand (clip), schreibt mit, schaut auf, prüft das Lager
  assist: { clip: true, hair: '#2C3A44', hairD: '#1E2A32', hs: 'short', skin: ['#B9805A', '#9E6A48'],
    anims: { idle: 48, idleBack: 24, carry: 12, carryBack: 12 } },
  // Prof. Noah am Kommandopult (wie in stil-tests/zuflucht-berg.cjs profEZ): zwirbelt nachdenklich den Schnauzer, schaut umher, nickt
  ez: { ez: true, hair: '#F4F1EA', hairD: '#D8D2C4', hs: 'none', skin: ['#EDBB98', '#D9A07C'], anims: { idle: 96 } },
  // Q-Typ am Werkstatteingang (qType): Overall, Brille, klopft mit dem Schraubenschlüssel in die Hand, schiebt die Brille hoch
  q: { overall: true, coat: '#5D6F7A', coatD: '#4A5A64', pants: '#5D6F7A', pantsD: '#4A5A64', hair: '#2C3A44', hairD: '#1E2A32', hs: 'short',
    skin: ['#E2B48E', '#C99A74'], specs: true, anims: { idle: 72 } },
  // Tierpflegerin (gewählt: Entwurf D, stil-tests/pflegerin-varianten.cjs): ältere Frau, grauer Dutt, Brille, blauer Overall,
  // grüne Schürze, Futtereimer immer in der Hand; füttert von hinten über die Glaswand (feedBack: greift in den Eimer, wirft)
  keeper: { overall: true, coat: '#4A6A82', coatD: '#3D586C', pants: '#4A6A82', pantsD: '#3D586C', hair: '#C9C2B4', hairD: '#A8A092', hs: 'bun',
    skin: ['#F0C8A8', '#DDAE8A'], specs: true, apron: ['#5E9B5A', '#4C8249'], boots: '#3A4650', bootsD: '#2C3A44', bucket: true,
    anims: { walk: 12, walkBack: 12, idle: 24, idleBack: 24, feedBack: 24 } },
};
// Eingestellte Forscher (plan.md 7.0, Wissen): Kittel, sechs Aussehen; jeder Forscher bekommt eins nach seiner id.
// Sie studieren die Tiere von hinten durchs Glas: Notizbuch, Kamera mit Blitz, Fernglas.
const STUDY = { walk: 12, walkBack: 12, idle: 24, idleBack: 24, noteBack: 24, photoBack: 24, binoBack: 24 };
const RLOOKS = {
  rA: { hair: '#2C3A44', hairD: '#1E2A32', hs: 'short', skin: ['#9E6A48', '#875A3C'] },
  rB: { hair: '#6B4A32', hairD: '#553A26', hs: 'bob', skin: ['#F0C8A8', '#DDAE8A'], specs: true },
  rC: { hair: '#B5532E', hairD: '#8F4022', hs: 'bun', skin: ['#F3CDB0', '#E0B492'] },
  rD: { hair: '#C9C2B4', hairD: '#A8A092', hs: 'short', skin: ['#D8A27C', '#C08862'], specs: true },
  rE: { hair: '#D9B45A', hairD: '#B8953F', hs: 'short', skin: ['#F0C8A8', '#DDAE8A'] },
  rF: { hair: '#1E2A32', hairD: '#141C22', hs: 'bob', skin: ['#B9805A', '#9E6A48'] },
};
for (const [k, v] of Object.entries(RLOOKS)) LOOKS[k] = { ...v, anims: STUDY };
// Laufbahn (plan.md 3b.12b): Ruheständler im langen grünen Mantel mit Sonnenhut, je Aussehen r<Id>R. Sie schauen den Tieren
// weiter zu, aber nur mit dem Fernglas (weniger Bögen)
const RETIRE = { coat: '#3F6E58', coatD: '#335B48', mantle: true, hat: 'sun', hatC: '#E3CF9C', hatD: '#C4AE76', hatBand: '#E9876D' };
const RSTUDY = { walk: 12, walkBack: 12, idle: 24, idleBack: 24, binoBack: 24 };
for (const [k, v] of Object.entries(RLOOKS)) LOOKS[`${k}R`] = { ...v, ...RETIRE, anims: RSTUDY };
// Kittel-Ebene (Stufen der Forscher): dieselben Bewegungen, Kittel magenta, alles andere fällt im Filter coatKey weg.
// Im Spiel über die Figur gelegt und in der Farbe der Stufe eingefärbt (Bögen wcoat-<Bewegung>, gilt für alle sechs Aussehen)
LOOKS.coatMask = { ...RLOOKS.rA, coat: '#FF00FF', coatD: '#E600E6', anims: STUDY };
const COAT_KEY = '<filter id="coatKey" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  4 -8 4 0 -3" result="k"/><feComposite in="k" in2="SourceAlpha" operator="in"/></filter>';
// Langer Mantel (Ruhestand): Schoß bis übers Knie
const mantleF = (c, d) => `<path d="M-14.5 -29 L14.5 -29 L16 -15 L-16 -15 Z" fill="${c}"/><path d="M3.5 -29 L14.5 -29 L16 -15 L4 -15 Z" fill="${d}"/><path d="M-0.4 -29 L-0.6 -15" stroke="${d}" stroke-width="1"/>`;
const mantleB = (c, d) => `<path d="M-14.5 -29 L14.5 -29 L16 -15 L-16 -15 Z" fill="${c}"/><path d="M3.5 -29 L14.5 -29 L16 -15 L4 -15 Z" fill="${d}"/><path d="M-0.7 -29 L-0.8 -15" stroke="${d}" stroke-width="1.2"/>`;

// Winterkleidung der Crew (Eiszeit, plan.md 6d.6, Andre 9. Dezember 2026): alle im orangen Polar-Anorak wie Ivy (B2),
// Kapuze mit Fellrand, türkise Fäustlinge, dunkle Hose, braune Stiefel mit Fellrand. Erkennbar bleiben sie an Gesicht,
// Hautfarbe, Brille und Haarsträhne unter der Kapuze; Prof. Noah an Schnauzer, Brille, Fliege und Headset.
// WINTER.on = true: draw() zieht allen den Anorak an (Schürze, Eimer, Werkzeug bleiben)
const WINTER = { on: false };
const POLAR = { coat: '#F2883A', coatD: '#D16C24', fur: '#F1E6D0', furD: '#D9CBB0', mitt: '#3E9E9A', pants: '#3B4F63', pantsD: '#2F4052', boots: '#6B4A32', bootsD: '#5A3E2A' };
// Prof. Noah ist die Ausnahme (Andre): keine Kapuze, sondern eine altmodische geringelte Bommelmütze
const winterOf = (L) => ({ ...L, parka: true, hood: !L.ez, overall: false, vest: false, hat: L.ez ? 'bobble' : 'hood', coat: POLAR.coat, coatD: POLAR.coatD, pants: POLAR.pants, pantsD: POLAR.pantsD,
  boots: POLAR.boots, bootsD: POLAR.bootsD });
// Kapuze (Kopfmitte vorn 1, -88; hinten -1, -88): wie bei Ivy, nur um 8 nach oben
const hoodBackF = () => `<ellipse cx="1.5" cy="-91" rx="19.5" ry="17.5" fill="${POLAR.coatD}"/>`;
const hoodFrontF = () => `<path d="M-16.5 -84 C-19 -104 -7 -112 2.5 -111.5 C14 -111 22.5 -103 21.5 -84 L18 -87 C17.5 -101 9.5 -105 2 -105 C-6 -105 -12 -100 -12 -87 Z" fill="${POLAR.coat}"/>` +
  `<path d="M-12 -84 C-12.5 -100 -6 -105.5 2 -105.5 C10 -105.5 18 -100 18 -84" fill="none" stroke="${POLAR.fur}" stroke-width="4.4" stroke-linecap="round"/>` +
  `<path d="M-13 -92 L-10.5 -93 M-11.5 -99 L-9 -98.5 M-6.5 -103.5 L-5 -101.5 M0 -105.5 L0.5 -103 M8 -104 L7.5 -101.5 M14.5 -100 L13 -98 M18.5 -92 L16 -92" stroke="${POLAR.furD}" stroke-width="1"/>`;
const hoodBackV = () => {
  const shape = 'M-17.5 -86 C-19 -103 -8 -108.5 0 -108.5 C9 -108.5 17 -102 16 -86 C15.5 -79 11 -74.5 6 -73.5 L-8 -74 C-13 -75.5 -17 -80 -17.5 -86 Z';
  return `<path d="${shape}" fill="${POLAR.fur}" transform="translate(-0.8 -91) scale(1.1 1.08) translate(0.8 91)"/><path d="${shape}" fill="${POLAR.coat}"/>` +
    `<path d="M4 -108 C11 -106 16.5 -99 16 -86 C15.5 -79 11 -74.5 6 -73.5 L4 -74 C9 -80 10 -96 4 -108 Z" fill="${POLAR.coatD}"/>`;
};
const parkaFront = (cl) => `<path d="M-6 -79 L8 -79 L9.5 -71 L-7.5 -71 Z" fill="${POLAR.coat}"/><path d="M3 -79 L8 -79 L9.5 -71 L3.5 -71 Z" fill="${POLAR.coatD}"/>` +
  `<path d="M-0.5 -78 L-0.4 ${cl}" stroke="${POLAR.coatD}" stroke-width="1.2"/><rect x="-11.5" y="-48" width="7" height="6" fill="${POLAR.coatD}"/><rect x="5" y="-48" width="7" height="6" fill="#BE5F1E"/>` +
  `<path d="M-14.8 ${cl - 3} L14.8 ${cl - 3} L14.5 ${cl} L-14.5 ${cl} Z" fill="${POLAR.fur}"/>`;

// ---- Bausteine ----
const shadow = () => `<ellipse cx="0" cy="0" rx="16" ry="5" fill="${C.ink}" opacity="0.16"/>`;
function shoe(col, back) {
  const m = back ? -1 : 1;
  return `<path d="M${-4 * m} 0 L${3.5 * m} 0 L${7.5 * m} 3.5 L${7.5 * m} 7.5 L${-4 * m} 7.5 Z" fill="${col}"/>`;
}
// Beinlänge = Abstand Hüfte–Fuß im Stand + wenig Spiel (sonst stehen sie mit gebeugten Knien da)
function leg(c, hip, base, col, shoeCol, back, boot) {
  const L = (Math.hypot(base[0] - hip[0], base[1] + 33) + 0.6) / 2;
  const d = back ? DIR_B : DIR;
  const ankle = [base[0] + d[0] * c.u, base[1] + d[1] * c.u - c.lift];
  const kn = ik(hip, ankle, L, L, back ? -1 : +1), knee = back ? squashKnee(hip, ankle, kn) : kn;
  const shaft = boot ? bone([knee[0] + (ankle[0] - knee[0]) * 0.4, knee[1] + (ankle[1] - knee[1]) * 0.4], ankle, 7.2, 7, boot) : '';
  const cuff = boot && WINTER.on ? (() => { const c = [knee[0] + (ankle[0] - knee[0]) * 0.4, knee[1] + (ankle[1] - knee[1]) * 0.4]; return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="5" ry="2" fill="${POLAR.fur}"/>`; })() : '';
  return bone(hip, knee, 6.4, 6, col) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="3" fill="${col}"/>` + bone(knee, ankle, 6, 5.6, col) + shaft + cuff +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)})">${shoe(shoeCol, back)}</g>`;
}
// Arm als ein Teil von der Schulter zur Hand: Ärmel, dann Hand
function armTo(sh, hand, col, skin) {
  const dx = hand[0] - sh[0], dy = hand[1] - sh[1], l = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, ARM / l), h = [sh[0] + dx * k, sh[1] + dy * k];
  const s = [sh[0] + (h[0] - sh[0]) * 0.8, sh[1] + (h[1] - sh[1]) * 0.8];
  armTo.last = h;
  if (WINTER.on) return bone(sh, h, 6.6, 6, col) + `<circle cx="${f(h[0])}" cy="${f(h[1] + 0.5)}" r="3.8" fill="${POLAR.mitt}"/>`;
  return bone(s, h, 5.4, 5, skin) + `<circle cx="${f(h[0])}" cy="${f(h[1])}" r="3" fill="${skin}"/>` + bone(sh, s, 6.6, 6, col);
}
// Schwingender Arm beim Laufen (räumlich in Laufrichtung wie bei Ivy); fwd -1 hinten … +1 vorn
// Von hinten wirkt das Vor- und Zurückschwingen vor allem als Auf und Ab (Arm verkürzt); mit viel Seitenanteil
// gingen beide Hände gleichzeitig nach außen (Hampelmann)
function swingHand(sh, fwd, back) {
  const th = (22 * Math.PI / 180) * fwd, F = back ? [-0.22, -0.55] : [0.62, 0.3];
  return [sh[0] + Math.sin(th) * F[0] * ARM, sh[1] + (Math.cos(th) + Math.sin(th) * F[1]) * ARM];
}
const crate = (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-11 -7 L11 -7 L11 8 L-11 8 Z" fill="${C.ochre}"/><path d="M-11 -7 L11 -7 L11 -3 L-11 -3 Z" fill="${C.ochreD}"/><path d="M-11 3 L11 3 L11 4.5 L-11 4.5 Z" fill="${C.ochreD}"/></g>`;
// Klemmbrett vor der Brust (Assistent), dazu der Stift in der schreibenden Hand
const clipSvg = (x, y, a = -10) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(1.3)"><rect x="-6.5" y="-8" width="13" height="16" fill="#8C6440"/><rect x="-5" y="-6.2" width="10" height="12.6" fill="${C.cream}"/><path d="M-3.2 -2.6 L3.2 -2.6 M-3.2 0.2 L3.2 0.2 M-3.2 3 L1 3" stroke="#7D8FA3" stroke-width="0.9"/><rect x="-2.6" y="-9.4" width="5.2" height="2.8" fill="${C.metalL}"/></g>`;
const pen = (h) => `<path d="M${f(h[0])} ${f(h[1])} L${f(h[0] + 3)} ${f(h[1] - 6)}" stroke="${C.ink}" stroke-width="1.6" stroke-linecap="round"/>`;
const tabletSvg = (x, y, lit) => `<g transform="translate(${f(x)} ${f(y)}) rotate(-14)"><rect x="-9" y="-6.5" width="18" height="12" rx="1.6" fill="${C.ink}"/><rect x="-7.4" y="-5" width="14.8" height="9" fill="${C.screen}" opacity="${f(0.75 + 0.25 * lit)}"/><path d="M-5 -2 L3 -2 M-5 0.6 L0 0.6" stroke="${C.ink}" stroke-width="1" opacity="0.5"/></g>`;
const driver = (h) => `<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(-35)"><rect x="-1.6" y="-1" width="3.2" height="7" fill="${C.coral}"/><rect x="-0.7" y="6" width="1.4" height="7" fill="${C.metalL}"/></g>`;

// ---- Vorderansicht ----
// o: bob, roll, near/far (Fußzyklus), hands: { near, far } (Zielpunkte) oder swing, extra: { before, after } Teile, blink, nod
function front(L, o) {
  const coat = L.coat || '#FBF6EC', coatD = L.coatD || '#E3D9C6', pants = L.pants || '#3B4F63', pantsD = L.pantsD || '#2F4052';
  const [sk, skD] = L.skin, hair = L.hair, hairD = L.hairD, hs = L.hs, ink = C.ink;
  const bob = o.bob || 0, P = (p) => [p[0], p[1] + bob];
  const shN = P([-14.5, -70]), shF = P([14.5, -70]);
  const hN = o.hands ? P(o.hands.near) : swingHand(shN, o.swing || 0, false);
  const hF = o.hands ? P(o.hands.far) : swingHand(shF, -(o.swing || 0), false);
  let s = shadow();
  s += leg(o.far || STILL, [3.5, -33 + bob], [4.5, -8], pantsD, L.bootsD || '#3A2C24', false, L.bootsD);
  s += leg(o.near || STILL, [-4.5, -33 + bob], [-4.5, -7], pants, L.boots || '#4A3A30', false, L.boots);
  s += `<g transform="translate(0 ${f(bob)}) rotate(${f(o.roll || 0)} 0 -33)">`;
  if (hs === 'bob' && !L.parka) s += `<path d="M-13 -94 L-15 -80 L-13 -72 L-5 -74 L-6 -90 Z" fill="${hairD}"/>`;
  if (hs === 'bun' && !L.hat) s += `<circle cx="-11" cy="-100" r="5.6" fill="${hairD}"/>`;
  if (hs === 'pony' && !L.parka) s += `<path d="M-12 -92 L-19 -88 L-21 -74 L-16 -70 L-13 -82 Z" fill="${hairD}"/>`;
  s += o.farBehind === false ? '' : armTo(shF.map((v, i) => i ? v - bob : v), hF.map((v, i) => i ? v - bob : v), coatD, skD);
  const cl = L.parka ? -26 : L.overall ? -34 : -28;
  s += `<path d="M-12 -73 L12 -73 L14.5 ${cl} L-14.5 ${cl} Z" fill="${coat}"/><path d="M3 -73 L12 -73 L14.5 ${cl} L3.5 ${cl} Z" fill="${coatD}"/>`;
  if (L.mantle) s += mantleF(coat, coatD);
  if (L.parka) s += parkaFront(cl);
  else if (!L.overall) s += `<path d="M-3.5 -73 L4.5 -73 L2.2 -54 L-1.4 -54 Z" fill="${C.teal}"/><path d="M0.4 -73 L4.5 -73 L2.2 -54 L0.6 -60 Z" fill="${C.tealD}"/>` +
    `<path d="M-3.5 -73 L-7 -72 L-1.4 -54 Z" fill="${coatD}"/><rect x="-11" y="-48" width="6" height="5" fill="${coatD}"/><rect x="-10" y="-64" width="4" height="1.6" fill="${C.teal}"/>`;
  else s += `<rect x="-6" y="-66" width="12" height="9" fill="${coatD}"/><path d="M-12 -46 L14 -46 L14 -43 L-12 -43 Z" fill="${coatD}"/>`;
  if (L.vest) s += `<path d="M-12 -73 L-4 -73 L-5 -46 L-13.4 -46 Z M4 -73 L12 -73 L13.6 -46 L4.6 -46 Z" fill="${C.ochre}"/><path d="M-13 -56 L-5 -56 L-5 -53 L-13.2 -53 Z M4.6 -56 L13.4 -56 L13.6 -53 L4.6 -53 Z" fill="${C.cream}"/>`;
  if (L.apron) s += `<path d="M-9 -66 L10 -66 L12.5 -30 L-11.5 -30 Z" fill="${L.apron[0]}"/><path d="M3 -66 L10 -66 L12.5 -30 L3.5 -30 Z" fill="${L.apron[1]}"/><rect x="-5" y="-50" width="9" height="7" fill="${L.apron[1]}"/>`;
  if (o.farFront) s += armTo(shF.map((v, i) => i ? v - bob : v), hF.map((v, i) => i ? v - bob : v), coatD, skD);
  s += (o.mid || '');
  // Hals, Kopf, Ohr, Frisur, Gesicht (leicht geneigt beim Nicken)
  s += `<g transform="rotate(${f(o.nod || 0)} 0 -76)">`;
  s += `${L.hood ? hoodBackF() : ''}<rect x="-3" y="-78" width="6" height="6" fill="${skD}"/><circle cx="1" cy="-88" r="13.5" fill="${sk}"/><ellipse cx="-8.5" cy="-87" rx="2.8" ry="3.8" fill="${skD}"/>`;
  if (hs === 'short') s += `<path d="M-13 -86 L-13.5 -95 L-8 -100.5 L1 -102.5 L9 -101 L14 -96 L14.5 -91 L10 -93.5 L4 -92.5 L-3 -94.5 L-6.5 -92 L-7 -85 L-11 -82 Z" fill="${hair}"/><path d="M-13 -86 L-13.5 -95 L-8 -100.5 L-8 -93 L-7 -85 L-11 -82 Z" fill="${hairD}"/>`;
  if (hs === 'bob' || hs === 'bun' || hs === 'pony') s += `<path d="M-13.5 -84 L-14 -95 L-8 -101 L1 -103 L9 -101.5 L14.5 -95.5 L15 -88 C11 -91 6 -93 1 -96 C-2 -93 -5 -92 -7 -91.5 L-7.5 -82 Z" fill="${hair}"/><path d="M-13.5 -84 L-14 -95 L-8 -101 L-8.5 -91 L-7.5 -82 Z" fill="${hairD}"/>`;
  if (L.ez) {
    // Prof. Noah: weiße Büschel über den Ohren, Glatze, Headset mit Mikrofon, Fliege, buschige Brauen (heben sich beim Nachdenken), runde Brille
    const by = -(o.brow || 0);
    s += `<path d="M-9 -97 L-15 -95 L-18 -89 L-15.5 -88.5 L-18.5 -83 L-14.5 -83.5 L-16 -78 L-11.5 -80 L-8 -86 Z" fill="${hair}"/><path d="M-9 -97 L-12 -90 L-8 -86 L-11.5 -80 L-14 -84 Z" fill="${hairD}"/>`;
    s += `<path d="M12.5 -97 L16.5 -95.5 L15.5 -92 L17.5 -90 L14.5 -88.5 Z" fill="${hair}"/>`;
    s += `<path d="M-9 -88 C-10 -104 13 -108 15 -96" fill="none" stroke="#3B4F63" stroke-width="2.2" stroke-linecap="round"/><rect x="-12.5" y="-91" width="6.5" height="9" rx="2.6" fill="#3B4F63"/>`;
    s += `<path d="M-8 -82 C-6 -77 0 -75.5 4 -76.5" fill="none" stroke="#3B4F63" stroke-width="1.3" stroke-linecap="round"/><circle cx="4.5" cy="-76.5" r="1.7" fill="${C.coral}"/>`;
    s += `<path d="M-1 -78 L3 -71 L7 -78 Z" fill="#FFFFFF"/><path d="M-1 -76 L3 -73.5 L-1 -71 Z M7 -76 L3 -73.5 L7 -71 Z" fill="${C.coral}"/>`;
    s += `<g transform="translate(0 ${f(by)})"><path d="M2.4 -95.6 L4.6 -97.6 L7.6 -96.6 L8 -94.6 L4.4 -94.4 Z M10.4 -95.8 L12.4 -97.4 L15 -96.4 L14.8 -94.6 L11 -94.4 Z" fill="${hair}"/></g>`;
    s += `<circle cx="5.4" cy="-88" r="4.4" fill="#D7F0EC" stroke="${ink}" stroke-width="1.6"/><ellipse cx="12.4" cy="-88" rx="3.4" ry="4.2" fill="#D7F0EC" stroke="${ink}" stroke-width="1.6"/><path d="M9.8 -88 L9.1 -88" stroke="${ink}" stroke-width="1.3"/>`;
  }
  const ey = o.look || 0, ex = o.lookX || 0;   // Blick nach unten (Tablet) und zur Seite
  if (o.blink) s += `<path d="M3.6 ${-87 + ey} L7.2 ${-87 + ey} M10.6 ${-87 + ey} L13.8 ${-87 + ey}" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`;
  else s += `<ellipse cx="${f(5.4 + ex)}" cy="${-87.6 + ey}" rx="1.5" ry="2" fill="${ink}"/><ellipse cx="${f(12.2 + ex)}" cy="${-87.6 + ey}" rx="1.4" ry="2" fill="${ink}"/>`;
  if (L.specs) s += `<g transform="translate(0 ${f(-(o.specsUp || 0))})"><rect x="1.6" y="-91" width="7.4" height="6" rx="2" fill="none" stroke="${ink}" stroke-width="1.2"/><rect x="9.8" y="-91" width="5.6" height="6" rx="2" fill="none" stroke="${ink}" stroke-width="1.2"/></g>`;
  s += (L.ez ? '' : `<path d="M3 -92.5 L7.4 -93 M10 -93 L13.2 -92.5" stroke="${hairD}" stroke-width="1.1" stroke-linecap="round"/>`) + `<circle cx="2.6" cy="-82.6" r="2.2" fill="${C.coral}" opacity="0.4"/>`;
  s += (L.mantle ? `<g transform="translate(1 -97) scale(1.3 1.25) translate(-1 97)">${hatFront(L)}</g>` : hatFront(L)) + (L.hood ? hoodFrontF() : '');
  if (L.ez && L.parka) s += `<path d="M-1 -78 L3 -71 L7 -78 Z" fill="#FFFFFF"/><path d="M-1 -76 L3 -73.5 L-1 -71 Z M7 -76 L3 -73.5 L7 -71 Z" fill="${C.coral}"/>` +   // Fliege über dem Kragen, Headset über der Kapuze
    `<path d="M-10 -90 C-13 -117 16 -120 16.5 -97" fill="none" stroke="#3B4F63" stroke-width="2.2" stroke-linecap="round"/><rect x="-13.5" y="-93" width="6.5" height="9" rx="2.6" fill="#3B4F63"/>` +
    `<path d="M-9 -84 C-6 -77 0 -75.5 4 -76.5" fill="none" stroke="#3B4F63" stroke-width="1.3" stroke-linecap="round"/><circle cx="4.5" cy="-76.5" r="1.7" fill="${C.coral}"/>`;
  if (L.ez) s += `<g transform="translate(8.6 -81) scale(1.12) rotate(${f(o.stache || 0)}) translate(-8.6 81)"><path d="M8.6 -83 C5.6 -83.6 2 -83 -0.4 -81.4 C-2.4 -80.4 -4 -81.4 -4.4 -83.4 C-5.6 -80 -2.6 -77 1 -77.6 C4 -78.2 6.6 -78.8 8.6 -78.8 Z" fill="${hair}"/>` +
    `<path d="M8.6 -83 C11.6 -83.6 14.6 -83 16.4 -83.8 C18.2 -84.4 18.8 -86.2 18 -87.6 C20.2 -84.8 18.6 -80.4 15 -79 C12.6 -78.4 10.4 -78.8 8.6 -78.8 Z" fill="${hair}"/>` +
    `<path d="M-0.4 -78.6 C3 -79.4 6 -79.8 8.6 -79.6 C11 -79.8 13.4 -79.4 15.6 -79.2 C13.4 -78.4 11 -78.6 8.6 -78.6 C6 -78.6 3.2 -78.2 -0.4 -77.6 Z" fill="${hairD}"/></g></g>`;
  else s += `<path d="M6 -81 Q8.6 -79 11.2 -81" fill="none" stroke="${ink}" stroke-width="1" stroke-linecap="round"/></g>`;
  s += armTo(shN.map((v, i) => i ? v - bob : v), hN.map((v, i) => i ? v - bob : v), coat, sk);
  const nearHand = armTo.last;
  s += (o.after ? o.after(nearHand) : '') + '</g>';
  return s;
}

// ---- Rückansicht (Blick nach links oben) ----
function backV(L, o) {
  const coat = L.coat || '#FBF6EC', coatD = L.coatD || '#E3D9C6', pants = L.pants || '#3B4F63', pantsD = L.pantsD || '#2F4052';
  const [sk, skD] = L.skin, hair = L.hair, hairD = L.hairD, hs = L.hs;
  const bob = o.bob || 0;
  const shN = [-14.5, -70], shF = [14.5, -70];
  const hN = o.hands ? o.hands.near : swingHand(shN, o.swing || 0, true);
  const hF = o.hands ? o.hands.far : swingHand(shF, -(o.swing || 0), true);
  let s = shadow();
  s += leg(o.far || STILL, [4.5, -33 + bob], [4.5, -8], pantsD, L.bootsD || '#3A2C24', true, L.bootsD);
  s += leg(o.near || STILL, [-4.5, -33 + bob], [-4.5, -7], pants, L.boots || '#4A3A30', true, L.boots);
  s += `<g transform="translate(0 ${f(bob)}) rotate(${f(o.roll || 0)} 0 -33)">`;
  s += (o.behind || '');
  // Arme vorn (nach links oben) liegen hinter dem Körper
  s += armTo(shF, hF, coatD, skD) + armTo(shN, hN, coat, sk);
  const cl = L.parka ? -26 : L.overall ? -34 : -28;
  s += `<path d="M-12 -73 L12 -73 L14.5 ${cl} L-14.5 ${cl} Z" fill="${coat}"/><path d="M3 -73 L12 -73 L14.5 ${cl} L3.5 ${cl} Z" fill="${coatD}"/>`;
  s += `<path d="M-0.6 -70 L0.6 -70 L0.8 ${cl} L-0.8 ${cl} Z" fill="${coatD}"/>`;
  if (L.mantle) s += mantleB(coat, coatD);
  if (L.parka) s += `<path d="M-14.8 ${cl - 3} L14.8 ${cl - 3} L14.5 ${cl} L-14.5 ${cl} Z" fill="${POLAR.fur}"/>`;
  if (L.overall) s += `<path d="M-12 -46 L14 -46 L14 -43 L-12 -43 Z" fill="${coatD}"/>`;
  if (L.vest) s += `<path d="M-12 -73 L12 -73 L13.6 -46 L-13.4 -46 Z" fill="${C.ochre}"/><path d="M-13 -58 L13.2 -58 L13.4 -54 L-13.2 -54 Z" fill="${C.cream}"/><path d="M1 -73 L12 -73 L13.6 -46 L1.5 -46 Z" fill="${C.ochreD}" opacity="0.5"/>`;
  // Schultern über den Armansätzen
  s += `<path d="M-12 -73 L-17.5 -70 L-16 -64 L-12 -66 Z" fill="${coat}"/><path d="M12 -73 L17.5 -70 L16 -64 L12 -66 Z" fill="${coatD}"/>`;
  s += `<rect x="-3" y="-78" width="6" height="6" fill="${skD}"/><circle cx="-1" cy="-88" r="13.5" fill="${sk}"/>`;
  s += `<ellipse cx="11.6" cy="-87" rx="2.6" ry="3.6" fill="${skD}"/><ellipse cx="-13.6" cy="-87" rx="2.2" ry="3.4" fill="${skD}"/>`;
  if (!L.parka && hs === 'short') s += `<path d="M-14.9 -86 A13.9 13.9 0 0 1 12.9 -90 L12.4 -84 L6 -81 L-6 -81 L-12.4 -82 Z" fill="${hair}"/><path d="M2.2 -101.5 A13.9 13.9 0 0 1 12.9 -90 L12.4 -84 L6 -81 Z" fill="${hairD}"/>`;
  if (!L.parka && (hs === 'bob' || hs === 'bun' || hs === 'pony')) s += `<path d="M-15.1 -86 A14.1 14.1 0 0 1 13.1 -90 L13.6 -74 L-15.6 -74 Z" fill="${hair}"/><path d="M3.2 -101.7 A14.1 14.1 0 0 1 13.1 -90 L13.6 -74 L6 -74 Z" fill="${hairD}"/>`;
  if (hs === 'bun' && !L.hat) s += `<circle cx="-1" cy="-103" r="6" fill="${hair}"/><circle cx="1" cy="-104" r="3.2" fill="${hairD}" opacity="0.6"/>`;
  if (hs === 'pony' && !L.parka) s += `<path d="M-2 -84 L4 -84 L5 -68 L1 -64 L-2 -70 Z" fill="${hair}"/><path d="M1.5 -84 L4 -84 L5 -68 L1 -64 Z" fill="${hairD}"/>`;
  // Prof. Noah von hinten im Winter: weiße Büschel schauen unter der Bommelmütze heraus
  if (L.ez && L.parka) s += `<path d="M-12 -94 L-17 -92 L-18.5 -86 L-16 -85.5 L-17.5 -80 L-13 -82 L-11 -88 Z M10 -94 L15 -92 L16.5 -86 L14 -85.5 L15.5 -80 L11 -82 L9 -88 Z" fill="${hair}"/>` +
    `<path d="M-12 -94 L-14 -88 L-11 -88 Z M10 -94 L12 -88 L9 -88 Z" fill="${hairD}"/>`;
  s += (L.mantle ? `<g transform="translate(-1 -97) scale(1.3 1.25) translate(1 97)">${hatBack(L)}</g>` : hatBack(L)) + (L.hood ? hoodBackV() : '');
  s += (o.after || '') + '</g>';
  return s;
}

// ---- Bewegungen ----
const breath = (p) => Math.sin(TAU * p);
const anims = {
  // Eimer (Tierpflegerin): vorn in der vorderen Hand, von hinten in der hinteren (rechts neben dem Körper)
  walk: (L, p) => { const sw = Math.cos(TAU * p) * (L.bucket ? 0.4 : 1);
    return front(L, { bob: -0.2 - 1.3 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - 0.275))), roll: 1 * Math.sin(TAU * p), near: cycle(p), far: cycle(p + 0.5), swing: -sw,
      after: L.bucket ? (h) => bucket(h) : undefined }); },
  walkBack: (L, p) => { const sw = Math.cos(TAU * p) * (L.bucket ? 0.4 : 1);
    return backV(L, { bob: -0.2 - 1.3 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - 0.275))), roll: -1 * Math.sin(TAU * p), near: cycleB(p), far: cycleB(p + 0.5), swing: -sw,
      behind: L.bucket ? bucket(swingHand([14.5, -70], sw, true)) : '' }); },
  idle: (L, p) => L.bucket ? anims.bucketIdle(L, p) : L.ez ? ezIdle(L, p) : L.id === 'q' ? qIdle(L, p) : L.clip ? clipIdle(L, p) : front(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.7 * Math.sin(TAU * p + 1), swing: 0.1 * breath(p), blink: p >= 0.5 && p < 0.56 }),
  idleBack: (L, p) => L.bucket ? backV(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.7 * Math.sin(TAU * p + 1),
      hands: { near: swingHand([-14.5, -70], 0.1 * breath(p), true), far: [17, -45] }, behind: bucket([17, -45]) }) : L.clip ? backV(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.5 * Math.sin(TAU * p + 1), hands: { near: [-12, -54], far: [4, -56] } }) : backV(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.7 * Math.sin(TAU * p + 1), swing: 0.1 * breath(p) }),
  // Schrauben am Montagestand (vorn): beide Hände vorn auf Arbeitshöhe, die vordere dreht den Schraubendreher
  work: (L, p) => { const a = TAU * p;
    return front(L, { bob: -0.5 * (0.5 + 0.5 * Math.sin(a)), roll: 2.5, nod: 6,
      hands: { near: [4 + 2.5 * Math.cos(2 * a), -46 + 2 * Math.sin(2 * a)], far: [20, -48 + 1.5 * Math.sin(a + 1)] }, farFront: true, farBehind: false,
      after: (h) => driver(h), look: 1.5, blink: p >= 0.7 && p < 0.75 }); },
  // An der Werkbank (von hinten): Hände vorn auf der Bank, abwechselnd
  workBack: (L, p) => { const a = TAU * p;
    return backV(L, { bob: -0.5 * (0.5 + 0.5 * Math.sin(a)), roll: -2,
      hands: { near: [-20 + 2 * Math.sin(2 * a), -50 - 2.5 * Math.max(0, Math.sin(2 * a))], far: [2 + 2 * Math.cos(2 * a + 1), -52 - 2 * Math.max(0, Math.cos(2 * a + 1))] } }); },
  // Ins Regal greifen (von hinten): Arme abwechselnd hoch, kurz auf die Zehen
  reach: (L, p) => { const a = TAU * p, up = 0.5 + 0.5 * Math.sin(a);
    return backV(L, { bob: -2 * up, hands: { near: [-24, -84 - 8 * up], far: [-4, -80 - 8 * (1 - up)] } }); },
  // Kiste tragen: Arme vorn, Kiste vor dem Bauch
  carry: (L, p) => {
    const b = -0.2 - 1.3 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - 0.275)));
    return front(L, { bob: b, roll: 0.6 * Math.sin(TAU * p), near: cycle(p), far: cycle(p + 0.5),
      ...(L.clip ? { hands: { near: [4, -51], far: [15, -52] }, mid: clipSvg(11, -55) } : { hands: { near: [-2, -50], far: [16, -50] }, mid: crate(7, -52) }),
      farFront: true, farBehind: false }); },
  carryBack: (L, p) => {
    const b = -0.2 - 1.3 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - 0.275)));
    return backV(L, { bob: b, roll: -0.6 * Math.sin(TAU * p), near: cycleB(p), far: cycleB(p + 0.5),
      ...(L.clip ? { hands: { near: [-12, -54], far: [4, -56] } } : { hands: { near: [-16, -54], far: [4, -54] }, behind: crate(-6, -56) }) }); },
  // Studieren von hinten (Blick durchs Glas ins Gehege): Notizbuch links neben dem Körper, die andere Hand schreibt
  noteBack: (L, p) => { const w = Math.sin(TAU * p * 6) * (1 - bump(p, 0.6, 0.85));
    return backV(L, { bob: -0.5 * (0.5 + 0.5 * breath(p)), roll: -1.5 + 1.5 * bump(p, 0.6, 0.85),
      hands: { near: [-20, -56], far: [-8 + 2 * w, -58 - 1.5 * Math.abs(w)] }, behind: notebook(-21, -58) }); },
  // Kamera vors Gesicht, kurz Blitz, wieder runter
  photoBack: (L, p) => { const up = smooth(Math.min(1, Math.max(0, (p - 0.1) / 0.15))) * (1 - smooth(Math.min(1, Math.max(0, (p - 0.75) / 0.15))));
    const fl = bump(p, 0.45, 0.55);
    return backV(L, { bob: -0.5 * (0.5 + 0.5 * breath(p)), roll: -1,
      hands: { near: [-14 - 6 * up, -50 - 32 * up], far: [4 - 6 * up, -50 - 32 * up] }, behind: camera(-20, -50 - 34 * up),
      after: fl > 0.05 ? flash(-28, -84, fl) : '' }); },
  // Fernglas: beide Hände am Gesicht, schwenkt langsam hin und her
  binoBack: (L, p) => { const sw = Math.sin(TAU * p);
    return backV(L, { bob: -0.4 * (0.5 + 0.5 * breath(p)), roll: 2 * sw,
      hands: { near: [-14 + 2 * sw, -84], far: [2 + 2 * sw, -85] }, behind: bino(-18 + 2 * sw, -88) }); },
  // Tablet: hält es vor der Brust, tippt, schaut hinein; ab und zu kurz auf
  tablet: (L, p) => { const tap = bump((p * 3) % 1, 0.1, 0.4), up = bump(p, 0.62, 0.9);
    return front(L, { bob: -0.5 * (0.5 + 0.5 * breath(p)), roll: 0.5 * Math.sin(TAU * p),
      hands: { near: [4, -54 - 3 * tap], far: [16, -50] }, farFront: true, farBehind: false,
      mid: tabletSvg(10, -53, tap), look: 2 * (1 - up), nod: 7 * (1 - up), blink: p >= 0.3 && p < 0.33 }); },
};

// Studien-Werkzeug (liegt hinter dem Körper, schaut links neben ihm heraus)
const notebook = (x, y) => `<g transform="translate(${f(x)} ${f(y)}) rotate(-12)"><rect x="-6" y="-8" width="12" height="15" fill="${C.coral}"/><rect x="-4.6" y="-6.6" width="9.6" height="12.4" fill="${C.cream}"/><path d="M-3 -3 L3 -3 M-3 0 L3 0 M-3 3 L1 3" stroke="#7D8FA3" stroke-width="0.9"/></g>`;
const camera = (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-7" y="-5" width="14" height="10" rx="1.5" fill="${C.ink}"/><circle cx="-6" cy="0" r="4" fill="${C.steel}"/><circle cx="-6" cy="0" r="2.2" fill="${C.screen}"/><rect x="2" y="-7" width="4" height="2.5" fill="${C.steel}"/></g>`;
const bino = (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-7" y="-6" width="6" height="11" rx="2" fill="${C.ink}"/><rect x="-7" y="1" width="6" height="11" rx="2" fill="${C.steel}"/><circle cx="-7" cy="-0.5" r="2.4" fill="${C.screen}"/><circle cx="-7" cy="6.5" r="2.4" fill="${C.screen}"/></g>`;
const flash = (x, y, k) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(0.6 + 0.6 * k)})" opacity="${f(k)}"><path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" fill="#FFFFFF"/><circle r="4" fill="#FFF7C8"/></g>`;

// Assistent mit Klemmbrett (Schleife, 48 Bilder): schreibt mit (Stift wackelt hin und her), schaut zwischendurch auf
function clipIdle(L, p) {
  const up = bump(p, 0.55, 0.85), w = (1 - up) * Math.sin(TAU * p * 6);
  return front(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.5 * Math.sin(TAU * p + 1),
    hands: { near: [7 + 2.2 * w, -57 + 1.2 * Math.abs(w) - 3 * up], far: [15, -52] }, farFront: true, farBehind: false,
    mid: clipSvg(12.5, -56), after: (h) => pen(h), look: 1.6 * (1 - up), nod: 6 * (1 - up), blink: p >= 0.7 && p < 0.74 });
}

// Prof. Noah (Schleife, 96 Bilder): Hand ans Kinn, Schnauzer zuckt (Brauen hoch, Blick zur Seite), Hand runter,
// Blick hin und her über die Bildschirme, zweimal nicken („hm, ja“)
function ezIdle(L, p) {
  const think = smooth(Math.min(1, Math.max(0, (p - 0.04) / 0.1))) * (1 - smooth(Math.min(1, Math.max(0, (p - 0.4) / 0.1))));
  const tw = Math.sin(TAU * p * 8) * think;
  const lookX = 1.3 * bump(p, 0.08, 0.4) - 1.4 * bump(p, 0.52, 0.66) + 1.2 * bump(p, 0.66, 0.78);
  const nod = 4 * (bump(p, 0.8, 0.86) + bump(p, 0.87, 0.93));
  const down = [-17, -46], chin = [-1 + 1.2 * tw, -73.5 + 0.6 * tw];
  return front(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.5 * Math.sin(TAU * p + 1),
    hands: { near: [down[0] + (chin[0] - down[0]) * think, down[1] + (chin[1] - down[1]) * think], far: [17.5, -46] },
    brow: 1.6 * think, stache: 4 * tw, lookX, look: -0.6 * think, nod, blink: (p >= 0.46 && p < 0.48) || (p >= 0.95 && p < 0.97) });
}
// Q (Schleife, 72 Bilder): klopft mit dem Schraubenschlüssel in die offene Hand, wirft ihn dann einmal hoch (eine Drehung)
// und fängt ihn wieder, die Augen folgen ihm
function qIdle(L, p) {
  const T0 = 0.6, T1 = 0.86, t = p > T0 && p < T1 ? (p - T0) / (T1 - T0) : 0, air = 4 * t * (1 - t);
  const tap = Math.max(0, Math.sin(TAU * p * 4)) * (p < T0 - 0.04 ? 1 : 0);
  const flick = bump(p, T0 - 0.05, T0 + 0.05) + bump(p, T1 - 0.05, T1 + 0.05);   // Hand schnellt beim Werfen/Fangen kurz hoch
  const hand = [-2 + 7 * tap + 3 * flick, -53 - 4 * tap - 5 * flick];
  return front(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.6 * Math.sin(TAU * p + 1),
    hands: { near: hand, far: [13, -50] }, farFront: true, farBehind: false,
    look: 1.2 - 3 * air, lookX: -0.6 * air + 0.8 * bump(p, 0.3, 0.5), nod: -4 * air, blink: p >= 0.92 && p < 0.95,
    after: (h) => wrench([h[0] - 18 * Math.sqrt(air), h[1] - 4 - 62 * air], 40 - 25 * tap + 360 * smooth(t), true) });
}
// mid: um die Mitte gedreht (fliegt beim Werfen um sich selbst), sonst am Griff gehalten
const wrench = (h, a, mid) => `<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(${f(a)})${mid ? ' translate(0 9)' : ''}"><rect x="-1.5" y="-14" width="3" height="17" fill="${C.metalL}"/><path d="M-4 -20 L4 -20 L4 -14 L1.5 -14 L1.5 -17 L-1.5 -17 L-1.5 -14 L-4 -14 Z" fill="${C.metalL}"/></g>`;

// Kopfbedeckung (Tierpflegerin): sun = Sonnenhut, cap = Schirmmütze, scarf = Kopftuch; Farben hatC/hatD
// altmodische Bommelmütze (Prof. Noah im Winter): Ringel rot/creme, Umschlag, großer Bommel, leicht schief
const BOBBLE = { a: '#C9473A', b: '#F1E6D0', band: '#A8372C', pom: '#F1E6D0' };
function bobble(back) {
  const m = back ? -1 : 1, x = (v) => f(v * m - (back ? 2 : 0));
  let s = `<path d="M${x(-14.5)} -95 C${x(-15)} -108 ${x(-6)} -114 ${x(3)} -114.5 C${x(11)} -114 ${x(16.5)} -108 ${x(16)} -95 Z" fill="${BOBBLE.a}"/>`;
  for (const [y0, y1, w] of [[-100.5, -104, 15.6], [-107, -110, 12.5]])
    s += `<path d="M${x(-w + 0.5)} ${y0} L${x(w + 1)} ${y0} L${x(w)} ${y1} L${x(-w + 1.5)} ${y1} Z" fill="${BOBBLE.b}"/>`;
  s += `<path d="M${x(-16)} -98 L${x(17)} -98 L${x(17)} -92.5 L${x(-16)} -92.5 Z" fill="${BOBBLE.band}"/>`;
  s += [-12, -7, -2, 3, 8, 13].map((v) => `<path d="M${x(v)} -97.5 L${x(v)} -93" stroke="${BOBBLE.a}" stroke-width="1.1"/>`).join('');
  return s + `<circle cx="${x(5)}" cy="-118" r="6.2" fill="${BOBBLE.pom}"/><circle cx="${x(6.5)}" cy="-119.5" r="2.4" fill="#FFFFFF" opacity="0.6"/>`;
}
function hatFront(L) {
  const c = L.hatC, d = L.hatD;
  if (L.hat === 'bobble') return bobble(false);
  if (L.hat === 'sun') return `<path d="M-12 -97 L-9.5 -108 L11.5 -108 L14 -97 Z" fill="${c}"/><path d="M4 -108 L11.5 -108 L14 -97 L5 -97 Z" fill="${d}"/><rect x="-11.4" y="-100.6" width="24.8" height="3.2" fill="${L.hatBand || d}"/>` +
    `<path d="M-23 -97.5 L26 -97.5 L21 -93 L-19 -93 Z" fill="${c}"/><path d="M-23 -97.5 L26 -97.5 L25 -96 L-22 -96 Z" fill="${d}"/>`;
  if (L.hat === 'cap') return `<path d="M-13.6 -91 C-14 -103 -4 -106 3 -105.6 C10 -105 14.6 -100 15 -93 Z" fill="${c}"/><path d="M-13.6 -91 C-14 -99 -11 -103 -6 -104.6 L-7 -91 Z" fill="${d}"/>` +
    `<path d="M9 -94.6 L25 -92.4 L23.6 -89.6 L9 -91.2 Z" fill="${d}"/><circle cx="1" cy="-105.4" r="1.6" fill="${d}"/>`;
  if (L.hat === 'scarf') return `<path d="M-14.4 -84 C-15.4 -100 -6 -105 2 -105 C10 -105 15.4 -100 15.4 -92 L9 -94 L-4 -95 L-8 -90 L-9 -82 Z" fill="${c}"/>` +
    `<path d="M-14.4 -84 C-15.4 -96 -11 -102 -6 -104 L-8 -90 L-9 -82 Z" fill="${d}"/><path d="M-13 -86 L-21 -80 L-19 -74 L-15 -79 L-17 -71 L-12 -78 Z" fill="${d}"/>` +
    `<circle cx="-1" cy="-99" r="1.4" fill="${L.hatDot || C.cream}"/><circle cx="6" cy="-101" r="1.4" fill="${L.hatDot || C.cream}"/><circle cx="10" cy="-97" r="1.4" fill="${L.hatDot || C.cream}"/>`;
  return '';
}
function hatBack(L) {
  const c = L.hatC, d = L.hatD;
  if (L.hat === 'bobble') return bobble(true);
  if (L.hat === 'sun') return `<path d="M-14 -97 L-11.5 -108 L9.5 -108 L12 -97 Z" fill="${c}"/><path d="M2 -108 L9.5 -108 L12 -97 L3 -97 Z" fill="${d}"/><rect x="-13.4" y="-100.6" width="24.8" height="3.2" fill="${L.hatBand || d}"/>` +
    `<path d="M-26 -97.5 L23 -97.5 L19 -93 L-21 -93 Z" fill="${c}"/><path d="M4 -97.5 L23 -97.5 L19 -93 L4 -93 Z" fill="${d}"/>`;
  if (L.hat === 'cap') return `<path d="M-15 -92 C-15 -103 -6 -106 0 -105.6 C7 -105 13 -101 13.4 -92 Z" fill="${c}"/><path d="M3 -105 C9 -104 13 -100 13.4 -92 L4 -92 Z" fill="${d}"/>` +
    `<path d="M-6 -93 L4 -93 L3.4 -90 L-5.4 -90 Z" fill="${d}"/><path d="M-21 -97 L-12 -100 L-12 -97.6 L-20 -95 Z" fill="${d}"/>`;
  if (L.hat === 'scarf') return `<path d="M-15.4 -84 C-16 -100 -7 -105 0 -105 C7 -105 13.6 -100 13.6 -84 Z" fill="${c}"/><path d="M3 -104.6 C9 -103 13.6 -98 13.6 -84 L5 -84 Z" fill="${d}"/>` +
    `<path d="M-15.4 -85 L13.6 -85 L-0.6 -75 Z" fill="${c}"/><path d="M3 -85 L13.6 -85 L-0.6 -75 Z" fill="${d}"/>` +
    `<circle cx="-7" cy="-97" r="1.4" fill="${L.hatDot || C.cream}"/><circle cx="0" cy="-100" r="1.4" fill="${L.hatDot || C.cream}"/><circle cx="-4" cy="-90" r="1.4" fill="${L.hatDot || C.cream}"/>`;
  return '';
}
// Futtereimer (Tierpflegerin): hängt an der Hand, oben Grünzeug und Obst
const bucket = (h) => `<g transform="translate(${f(h[0])} ${f(h[1])})"><path d="M-7.5 5 Q0 -5 7.5 5" fill="none" stroke="${C.steel}" stroke-width="1.4"/>` +
  `<path d="M-6 4 L-3 0 L0 3 L3 -0.5 L6 4 Z" fill="#5E9B5A"/><circle cx="-2" cy="2.6" r="2.4" fill="${C.coral}"/><circle cx="3.4" cy="2.4" r="2.2" fill="${C.ochre}"/>` +
  `<path d="M-8.5 4 L8.5 4 L7 18 L-7 18 Z" fill="${C.metalL}"/><path d="M2 4 L8.5 4 L7 18 L2 18 Z" fill="${C.metal}"/><rect x="-8.5" y="3" width="17" height="2.2" fill="${C.steel}"/></g>`;
// Füttern über die Glaswand (von hinten): in den Eimer greifen, ausholen, nach links oben werfen, zurück
anims.feedBack = (L, p) => {
  const rest = [-16, -46], dip = [10, -50], top = [-26, -96];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const h = p < 0.25 ? lerp(rest, dip, smooth(p / 0.25)) : p < 0.45 ? lerp(dip, top, smooth((p - 0.25) / 0.2)) : lerp(top, rest, smooth((p - 0.45) / 0.55));
  return backV(L, { bob: -0.8 * bump(p, 0.25, 0.55), roll: -3 * bump(p, 0.3, 0.6) + 1.5 * bump(p, 0, 0.25), hands: { near: h, far: [17, -45] }, behind: bucket([17, -45]) });
};
anims.bucketIdle = (L, p) => front(L, { bob: -0.6 * (0.5 + 0.5 * breath(p)), roll: 0.7 * Math.sin(TAU * p + 1),
  hands: { near: [-15, -44], far: [16, -46] }, after: (h) => bucket(h), blink: p >= 0.5 && p < 0.56 });

function draw(look, anim, p) { const L = { ...LOOKS[look], id: look }; return anims[anim](WINTER.on ? winterOf(L) : L, p); }

module.exports = { COAT_KEY, WINTER, POLAR, LOOKS, front, backV, bucket, anims, RLOOKS: Object.keys(RLOOKS), RETIRED: Object.keys(RLOOKS).map((k) => `${k}R`), draw, TRAVEL, CELL: { CW: 96, CH: 130, FX: 48, FY: 118 } };
