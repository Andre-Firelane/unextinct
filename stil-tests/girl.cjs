// Forscherin schräg von vorn (Blick nach rechts unten): eine Pose-Funktion, dazu Laufen und Ruhe.
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL, ik, squashKnee, bone } = require('./rig.cjs');
const { SUIT_LOOKS, suitTorso, suitCollar, suitHat, suitKnee, suitBoot, suitBack, suitCollarBack, suitVisorBack } = require('./ivy-anzug.cjs');   // Schutzanzug Kreidezeit

// Winterkleidung (Eiszeit, plan.md 6d.6): WINTER.look = ein Eintrag aus WINTER_LOOKS (Entwürfe A–D), null = normal.
// Nur die Ansicht von vorn trägt sie bisher (Entwürfe); Laufen und Rückansicht folgen, wenn ein Entwurf gewählt ist.
const WINTER = { look: null };
const WINTER_LOOKS = {
  A: { label: 'A  Parka + Strickmütze mit Bommel', coat: '#E8B84E', coatD: '#C89436', trim: '#C89436', len: -27, hat: 'beanie', hatC: '#E9876D', hatD: '#C96B53',
    scarf: '#3E9E9A', scarfD: '#2E7C74', mitt: '#3E9E9A', pants: '#3B4F63', pantsD: '#2F4052', boot: '#6B4A32', fur: '#F1E6D0' },
  B: { label: 'B  Parka mit Kapuze und Fellrand', coat: '#E8B84E', coatD: '#C89436', trim: '#F1E6D0', len: -25, hat: 'hood',
    scarf: '#3E9E9A', scarfD: '#2E7C74', mitt: '#E9876D', pants: '#3B4F63', pantsD: '#2F4052', boot: '#6B4A32', fur: '#F1E6D0' },
  B2: { label: 'B2  wie B, Polar-Orange, ohne Brille und Schal', coat: '#F2883A', coatD: '#D16C24', trim: '#F1E6D0', len: -25, hat: 'hood', noGoggles: true, noScarf: true,
    scarf: '#3E9E9A', scarfD: '#2E7C74', mitt: '#3E9E9A', pants: '#3B4F63', pantsD: '#2F4052', boot: '#6B4A32', fur: '#F1E6D0', strap: '#9E4A18', pocket: '#BE5F1E' },
  C: { label: 'C  kurze Daunenjacke, Ohrenschützer, Haare frei', coat: '#E8B84E', coatD: '#C89436', trim: '#C89436', len: -35, puffy: true, hat: 'muffs', hatC: '#E9876D', hatD: '#C96B53',
    scarf: '#3E9E9A', scarfD: '#2E7C74', mitt: '#3E9E9A', pants: '#3B4F63', pantsD: '#2F4052', boot: '#6B4A32', fur: '#F1E6D0' },
  D: { label: 'D  langer Anorak, Fliegermütze mit Ohrenklappen', coat: '#E8B84E', coatD: '#C89436', trim: '#E9876D', len: -22, hat: 'trapper', hatC: '#3E9E9A', hatD: '#2E7C74',
    scarf: '#E9876D', scarfD: '#C96B53', mitt: '#6B4A32', pants: '#3B4F63', pantsD: '#2F4052', boot: '#4A3A30', fur: '#F1E6D0' },
};

// Sonnenkleidung (Australien, plan.md 6f.2): SUMMER.look = ein Eintrag aus SUMMER_LOOKS (Entwürfe A–D), null = normal.
// Sonst wie immer (kurze Hose, Weste); dazu ein Hut, bei manchen ein Halstuch oder ein helles Hemd.
const SUMMER = { look: null };
const SUMMER_PICK = 'D';           // gewählt (Andre, 18. Dezember 2026): Strohhut, helles Hemd, türkises Halstuch
const SUMMER_LOOKS = {
  A: { label: 'A  Buschhut mit breiter Krempe, Brille am Hutband', hat: 'bush', hatC: '#9A6A42', hatD: '#7A5234', band: '#3E9E9A' },
  B: { label: 'B  Tropenhelm, Brille vorn am Helm', hat: 'pith', hatC: '#EADBB4', hatD: '#CDBB90', band: '#B8A57C' },
  C: { label: 'C  Schirmmütze mit Nackentuch, Halstuch', hat: 'legion', hatC: '#3E9E9A', hatD: '#2E7C74', flap: '#F1E6D0', neck: '#E9876D', neckD: '#C96B53' },
  D: { label: 'D  Strohhut, helles Hemd, Halstuch', hat: 'straw', hatC: '#E8CB7E', hatD: '#C9A85A', band: '#E9876D', shirt: '#F1E6D0', shirtD: '#D9CBB0', neck: '#3E9E9A', neckD: '#2E7C74' },
};
function summerNeck(S) {
  if (!S.neck) return '';
  return `<path d="M-7.5 -68 L8.5 -68 L9 -63 L-8 -63 Z" fill="${S.neck}"/><path d="M-4 -64 L4 -64 L0 -56 Z" fill="${S.neckD}"/>`;
}
function summerHat(S) {
  const gog = (dy) => goggles(dy);
  if (S.hat === 'bush') return `<ellipse cx="1.5" cy="-91" rx="23" ry="7.5" fill="${S.hatD}" transform="rotate(-3 1.5 -91)"/>` +
    `<ellipse cx="1.5" cy="-92" rx="22" ry="6.6" fill="${S.hatC}" transform="rotate(-3 1.5 -92)"/>` +
    `<path d="M-12.5 -93 C-13 -103 -6 -107 1.5 -107 C9 -107 16 -103 15.5 -94 Z" fill="${S.hatC}"/>` +
    `<path d="M-4 -106.5 L-1 -103 L3 -106.8 Z" fill="${S.hatD}"/><path d="M6 -106.5 C12 -104.5 15.8 -100 15.5 -94 L9 -94 Z" fill="${S.hatD}"/>` +
    `<path d="M-12.8 -96.5 L15.6 -97.5 L15.6 -94 L-12.8 -93 Z" fill="${S.band}"/>` + gog(7.5);
  if (S.hat === 'pith') return `<ellipse cx="1.5" cy="-90" rx="19" ry="6.2" fill="${S.hatD}" transform="rotate(-3 1.5 -90)"/>` +
    `<ellipse cx="1.5" cy="-91" rx="18" ry="5.4" fill="${S.hatC}" transform="rotate(-3 1.5 -91)"/>` +
    `<path d="M-14 -92 C-14.5 -104 -6 -110 1.5 -110 C9.5 -110 17 -104 16.5 -93 Z" fill="${S.hatC}"/>` +
    `<path d="M5 -109.5 C12 -107.5 17 -101 16.5 -93 L9 -93 Z" fill="${S.hatD}"/><circle cx="1.5" cy="-110" r="1.8" fill="${S.hatD}"/>` +
    `<path d="M-14 -95.5 L16.6 -96.5 L16.6 -93 L-14 -92 Z" fill="${S.band}"/>` + gog(6);
  if (S.hat === 'legion') return `<path d="M-15.5 -86 L-15 -66 C-12 -64 -8 -64.5 -6 -67 L-5.5 -86 Z" fill="${S.flap}"/><path d="M-15 -70 L-6.5 -70" stroke="#D9CBB0" stroke-width="1"/>` +
    `<path d="M-15.5 -86 C-16 -99 -8 -103.5 1 -103.5 C10 -103.5 17 -98 16.5 -88 Z" fill="${S.hatC}"/>` +
    `<path d="M6 -103 C12 -101.5 16.5 -96 16.5 -88 L9 -87 Z" fill="${S.hatD}"/>` +
    `<path d="M9 -89 C15 -91 22 -90.5 25 -87.5 C21 -85.5 14 -85.5 9 -86.5 Z" fill="${S.hatD}"/>` + gog(4);
  // Strohhut: sehr breite, flache Krempe, Flechtstreifen
  return `<ellipse cx="1.5" cy="-91" rx="26" ry="8.4" fill="${S.hatD}" transform="rotate(-3 1.5 -91)"/>` +
    `<ellipse cx="1.5" cy="-92" rx="25" ry="7.6" fill="${S.hatC}" transform="rotate(-3 1.5 -92)"/>` +
    `<path d="M-11 -93 L-10.5 -103 C-5 -105 7 -105.5 13.5 -103.5 L14 -94 Z" fill="${S.hatC}"/>` +
    `<path d="M6 -104.8 C10 -104.6 12.5 -104.2 13.5 -103.5 L14 -94 L8 -94 Z" fill="${S.hatD}"/>` +
    `<path d="M-11 -97.5 L14 -98.5 L14 -94.5 L-11 -93.5 Z" fill="${S.band}"/>` +
    [-18, -10, -2, 6, 14, 21].map((x) => `<path d="M${x} -89 L${x + 3} -93.5" stroke="${S.hatD}" stroke-width="0.8" opacity="0.6"/>`).join('');
}

// Längere Schritte (A) = ruhigere Schrittfolge bei gleichem Tempo; Hüfte sinkt nur wenig, damit die Knie nicht einknicken
const WALK = { A: 10.5, STANCE: 0.55, LIFT: 3.2, TILT: 16 };
const DIR = [-1, -0.3];
const cycle = footCycle(WALK);
const TRAVEL = (2 * WALK.A) / WALK.STANCE;

// Beinlänge = Abstand Hüfte–Fuß im Stand + wenig Spiel: im Stehen fast durchgedrückt, beim Laufen nur leicht gebeugt
const legLen = (hipY, base) => (Math.abs(base[1] - hipY) + 0.6) / 2;
function leg(c, hip, base, skin, sock, sole, L) {
  const ankle = [base[0] + DIR[0] * c.u, base[1] + DIR[1] * c.u - c.lift];
  const knee = ik(hip, ankle, L, L, +1);
  const S = WINTER.look && WINTER.look.suit;            // Anzughose: durchgehend bis zum Stiefel
  return bone(hip, knee, S ? 8.6 : 5.2, S ? 7 : 5, skin) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="${S ? 3.5 : 2.5}" fill="${skin}"/>` +
    bone(knee, ankle, S ? 7 : 5, S ? 5.8 : 4.6, skin) + suitKnee(WINTER.look, knee) +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)})">` +
    (WINTER.look && WINTER.look.suit ? suitBoot(WINTER.look, shoe(false, sole === C.cream)) + '</g>' : (WINTER.look ? `<rect x="-3.8" y="-7" width="7.6" height="7.5" fill="${WINTER.look.boot}"/><rect x="-4.4" y="-9" width="8.8" height="3" rx="1.2" fill="${WINTER.look.fur}"/>`
      : `<rect x="-3" y="-3" width="6" height="3.5" fill="${sock}"/>`) + shoe(false, sole === C.cream) + '</g>');
}

// Schuhe: Stiefel (normal) oder Leise-Sohlen (weiche Filzschuhe mit dicker Polstersohle; das Werkzeug soll man an ihr sehen).
// Die Leise-Sohlen zeigen ihren Zustand per Farbe (blau bereit, grün aktiv, rot lädt): sie liegen deshalb als eigene, im
// Spiel eingefärbte Ebene über der Figur (Bögen girl-shoes-*, siehe tools/build-art.cjs und shoeLayer unten).
// SHOES.kind: 'boot' (normal), 'tint' (Leise-Sohlen in Grautönen zum Einfärben), 'mask' (Schuhe weiß, für die Maske)
const SHOES = { kind: 'boot' };
const SHOE_TONES = {
  tint: { felt: ['#C8C8C8', '#A6A6A6'], cuff: ['#959595', '#7E7E7E'], pad: ['#FFFFFF', '#DCDCDC'] },
  mask: { felt: ['white', 'white'], cuff: ['white', 'white'], pad: ['white', 'white'] },
};
function shoe(back, near) {
  const m = back ? -1 : 1, x = (v) => f(v * m);
  const T = SHOE_TONES[SHOES.kind];
  if (!T) {
    const sole = near ? C.cream : C.creamD;
    return back
      ? `<path d="M-3.5 0 L3.5 0 L3.8 8 L-6 8 L-6 5 L-3.5 3 Z" fill="${C.boot}"/><path d="M-6 6.5 L3.8 6.5 L3.8 8 L-6 8 Z" fill="${sole}"/>`
      : `<path d="M-3.5 0 L3.5 0 L7.5 3.5 L7.5 8 L-3.5 8 Z" fill="${C.boot}"/><path d="M-3.5 6.5 L7.5 6.5 L7.5 8 L-3.5 8 Z" fill="${sole}"/>`;
  }
  const i = near ? 0 : 1, felt = T.felt[i], cuff = T.cuff[i], pad = T.pad[i];
  // runde, weiche Form: Kappe vorn gewölbt, Polstersohle ragt etwas über und ist dicker als der Stiefel (deckt ihn ganz ab)
  return `<path d="M${x(-3.9)} -0.5 L${x(3.2)} -0.5 C${x(6.5)} 0.8 ${x(8.4)} 3 ${x(8.4)} 6 L${x(-3.9)} 6 Z" fill="${felt}"/>` +
    `<path d="M${x(-4)} -1.2 L${x(3.4)} -1.2 L${x(3.4)} 1 L${x(-4)} 1 Z" fill="${cuff}"/>` +
    `<path d="M${x(-4.4)} 5.6 L${x(8.8)} 5.6 C${x(9.8)} 7.6 ${x(9)} 9.6 ${x(7)} 9.6 L${x(-3)} 9.6 C${x(-4.6)} 9.6 ${x(-5.2)} 7.6 ${x(-4.4)} 5.6 Z" fill="${pad}"/>` +
    `<path d="M${x(-1.5)} 7.6 L${x(0.5)} 7.6 M${x(2.5)} 7.6 L${x(4.5)} 7.6" stroke="${felt}" stroke-width="0.9" stroke-linecap="round"/>`;
}
// Schuh-Ebene eines Bildes: die Figur mit grauen Leise-Sohlen, maskiert auf die sichtbaren Schuhteile (die Maske ist dieselbe
// Figur, alles schwarz außer den weißen Schuhen; so verdeckt das nahe Bein weiterhin den hinteren Schuh). id: eindeutig je Bild
function shoeLayer(draw, id) {
  const was = SHOES.kind;
  SHOES.kind = 'mask';
  const mask = draw().replace(/#[0-9A-Fa-f]{3,8}(?=")/g, '#000');
  SHOES.kind = 'tint';
  const fig = draw();
  SHOES.kind = was;
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="400">${mask}</mask><g mask="url(#${id})">${fig}</g>`;
}

// Beutel (Arten-Bonus des Kängurus, plan.md „Arten-Bonus Beutel“, Aussehen D aus beutel-entwuerfe.cjs): Plüschbeutel vorn am Bauch.
// Er liegt als zwei eigene Ebenen über der Figur (Bögen girlp-back-* und girlp-front-*, tools/build-art.cjs), dazwischen zeichnet
// das Spiel das Junge. POUCH.part: null (kein Beutel), 'back' (Öffnung innen und Riemen) oder 'front' (der Beutel selbst);
// POUCH.mask: Beutel weiß für die Maske. POUCH.at: Fußpunkt des Jungen im zuletzt gezeichneten Bild, POUCH.roll: Neigung des Körpers.
const POUCH = { part: null, mask: false, at: null, roll: 0 };
const POUCH_C = { rim: '#8A5A36', strap: '#8A5A36', fur: '#D9A46A', edge: '#F1D9B0', shade: '#C08A52' };
function pouchSvg(o) {
  POUCH.at = bodyPt([1.2, -41.5], o); POUCH.roll = o.roll || 0;
  if (!POUCH.part) return '';
  const c = (k) => (POUCH.mask ? 'white' : POUCH_C[k]);
  if (POUCH.part === 'back') return `<path d="M-8.5 -63.5 L-6.5 -64 L-8.6 -46.6 L-10.2 -47 Z M5.5 -64.5 L7.5 -64.3 L11.4 -46.6 L9.8 -46.2 Z" fill="${c('strap')}"/>` +
    `<ellipse cx="1" cy="-48" rx="9.6" ry="3" fill="${c('rim')}"/>`;
  return `<path d="M-10 -48 Q1 -43.5 12 -48 Q13 -39 9 -34.5 Q2 -30.5 -5 -33.5 Q-11 -37 -10 -48 Z" fill="${c('fur')}"/>` +
    `<path d="M-10 -48 Q1 -43.5 12 -48 Q11.8 -46 11.2 -45 Q1 -41 -9.6 -45.2 Z" fill="${c('edge')}"/>` +
    `<path d="M6 -42 Q12 -42 11.5 -38 Q10 -33.5 5 -32.6 Q8 -37 6 -42 Z" fill="${c('shade')}"/>` +
    `<path d="M-6 -41 l1 1.4 M-2 -38 l1 1.4 M3 -40 l1 1.4 M-4 -35.5 l1 1.2" stroke="${c('shade')}" stroke-width="0.7" stroke-linecap="round"/>`;
}
// Ebene eines Bildes: die Figur mit diesem Teil des Beutels, maskiert auf die sichtbaren Beutelteile (wie shoeLayer)
function pouchLayer(draw, part, id) {
  POUCH.part = part; POUCH.mask = true;
  const mask = draw().replace(/#[0-9A-Fa-f]{3,8}(?=")/g, '#000');
  POUCH.mask = false;
  const fig = draw();
  POUCH.part = null;
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="400">${mask}</mask><g mask="url(#${id})">${fig}</g>`;
}

// Position der vorderen Hand im zuletzt gezeichneten Bild (für Werkzeuge in der Hand, siehe tools/build-art.cjs).
// null = die Hand ist nicht frei (beim Aufnehmen am Ohr).
const HAND = { near: null, shoulder: null };
// Punkt aus dem Körper-Teil (bob, roll um 0/-30) in Figur-Koordinaten
const bodyPt = (p, o) => {
  const a = (o.roll || 0) * Math.PI / 180, x = p[0], y = p[1] + 30;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) - 30 + o.bob];
};

// Arm als ein Teil, schwingt räumlich in Laufrichtung; fwd -1 hinten ... +1 vorn
const FWD = [0.62, 0.3];
function arm(fwd, shoulder, sleeveCol, skin) {
  const th = (24 * Math.PI / 180) * fwd, L = 19.5;
  const dx = Math.sin(th) * FWD[0], dy = Math.cos(th) + Math.sin(th) * FWD[1];
  const at = (k) => [shoulder[0] + dx * k, shoulder[1] + dy * k];
  const hand = at(L);
  arm.last = hand;
  const W = WINTER.look;
  return bone(at(4), hand, W && !W.suit ? 5.8 : 5, W && !W.suit ? 5.4 : 4.6, skin) +
    (W ? `<circle cx="${f(hand[0])}" cy="${f(hand[1] + 0.5)}" r="${W.suit ? 2.8 : 3.4}" fill="${W.mitt}"/>` : `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="2.5" fill="${skin}"/>`) +
    bone(at(-1), at(8.5), 6, 5.6, sleeveCol);
}

// Vorderer Arm zum Ohr (Lauschen beim Aufnehmen): Ellbogen nach außen, gewölbte Hand hinter dem Ohr.
// Wird nach dem Kopf gezeichnet, damit die Hand vor dem Kopfrand liegt; k = 0 (unten) … 1 (am Ohr)
function earArm(k, shoulder, sleeveCol, skin) {
  const W = WINTER.look, hand0 = W ? W.mitt : skin, hand1 = W ? W.mitt : C.skinD;
  if (W) { skin = W.coat; sleeveCol = W.pad || W.coat; }
  const down = [shoulder[0] - 1.5, shoulder[1] + 19];
  const up = [-15.8, -80.5];
  const hand = [down[0] + (up[0] - down[0]) * k, down[1] + (up[1] - down[1]) * k];
  const elbow = ik(shoulder, hand, 10, 10.5, -1);
  const sl = [shoulder[0] + (elbow[0] - shoulder[0]) * 0.8, shoulder[1] + (elbow[1] - shoulder[1]) * 0.8];
  return bone(shoulder, elbow, 5, 4.8, skin) + `<circle cx="${f(elbow[0])}" cy="${f(elbow[1])}" r="2.4" fill="${skin}"/>` +
    bone(elbow, hand, 4.8, 4.4, skin) + bone([shoulder[0], shoulder[1] - 1], sl, 6, 5.6, sleeveCol) +
    `<g transform="translate(${f(hand[0])} ${f(hand[1])}) rotate(${f(-20 * k)}) scale(1.3)">` +
    `<path d="M-1.5 -4.6 C2.8 -4.4 4.4 -1 4 2.6 C3 4.6 0.4 5 -1.5 4.4 C0.6 2.6 0.8 -2 -1.5 -4.6 Z" fill="${hand0}"/>` +
    `<path d="M-1.5 -4.6 C-3.2 -2 -3.2 2 -1.5 4.4 C0.6 2.6 0.8 -2 -1.5 -4.6 Z" fill="${hand1}"/></g>`;
}

// Handschaufel (Multi-Werkzeug von Prof. Noah) in der Hand: Griff in der Hand, Blatt zeigt bei a = 0 nach unten,
// negativ = nach vorn (rechts). dirt: Erdbrocken auf dem Blatt
function trowel(hand, a, dirt) {
  return `<g transform="translate(${f(hand[0])} ${f(hand[1])}) rotate(${f(a)}) scale(1.3)">` +
    `<rect x="-1.3" y="-5" width="2.6" height="7" fill="#A06A36"/><rect x="-1.5" y="1.4" width="3" height="1.8" fill="#7E8B95"/>` +
    `<path d="M-3.4 3 L3.4 3 L3 10.5 L0 14 L-3 10.5 Z" fill="#9AAAB4"/><path d="M-3.4 3 L0 3 L0 14 L-3 10.5 Z" fill="#C3CDD3"/>` +
    (dirt ? `<path d="M-3.2 6 L-1 4.2 L2 4.6 L3.6 6.8 L2.4 9.4 L-1.6 9.6 Z" fill="#94683D"/><path d="M-1 4.2 L2 4.6 L1 6.4 L-1.8 6.2 Z" fill="#B98A57"/>` : '') +
    '</g>';
}

// Arm, dessen Hand an einen festen Punkt greift (Angel): Ellbogen per IK, Faust. bend wie ik() (+1 Ellbogen rechts)
function armTo(shoulder, hand, sleeveCol, skin, bend = 1) {
  const W = WINTER.look;
  if (W) { const far = skin === C.skinD; skin = far ? W.coatD : W.coat; sleeveCol = (far ? W.padD : W.pad) || skin; }
  const elbow = ik(shoulder, hand, 10, 10.5, bend);
  const sl = [shoulder[0] + (elbow[0] - shoulder[0]) * 0.8, shoulder[1] + (elbow[1] - shoulder[1]) * 0.8];
  return bone(shoulder, elbow, 5, 4.8, skin) + `<circle cx="${f(elbow[0])}" cy="${f(elbow[1])}" r="2.4" fill="${skin}"/>` +
    bone(elbow, hand, 4.8, 4.4, skin) + bone([shoulder[0], shoulder[1] - 1], sl, 6, 5.6, sleeveCol) +
    `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="${W && !W.suit ? 3.4 : 2.9}" fill="${W ? W.mitt : skin}"/>`;
}
// Blasenangel (Werkzeug rod): Griff türkis, Rolle, Stock braun, vorn ein Blasenring. butt: Ende am Griff, a: Winkel in Grad
// (0 = nach rechts, negativ = nach oben), len: Länge, bend: Biegung der Spitze nach unten (Biss). ROD.tip: Spitze (Figur-Koordinaten)
const ROD = { tip: null };
function rod(r) {
  const a = r.a * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  const at = (k, b = 0) => [r.butt[0] + ux * k + nx * b, r.butt[1] + uy * k + ny * b];
  const bend = r.bend || 0, L = r.len;
  // Biegung nach unten: Spitze rutscht entlang der Normalen (nach unten, wenn die Angel nach rechts zeigt)
  const tip = at(L, bend * (ux >= 0 ? 1 : -1)), mid = at(L * 0.6, bend * 0.25 * (ux >= 0 ? 1 : -1));
  const g0 = at(0), g1 = at(11), reel = at(7, 2.6);
  rod.lastTip = tip;
  return `<path d="M${f(g1[0])} ${f(g1[1])} Q${f(mid[0])} ${f(mid[1])} ${f(tip[0])} ${f(tip[1])}" stroke="#6B4A2E" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    `<path d="M${f(g0[0])} ${f(g0[1])} L${f(g1[0])} ${f(g1[1])}" stroke="#3E9E9A" stroke-width="3.6" stroke-linecap="round"/>` +
    `<circle cx="${f(reel[0])}" cy="${f(reel[1])}" r="2.6" fill="${C.cream}"/><circle cx="${f(reel[0])}" cy="${f(reel[1])}" r="1.1" fill="#3E9E9A"/>` +
    `<circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="2" fill="none" stroke="${C.lens}" stroke-width="1.1"/>`;
}

// ---- Winterkleidung (Ansicht von vorn) ----
function winterTorso(W) {
  if (W.suit) return suitTorso(W);
  const L = W.len, hw = W.puffy ? 13.5 : 13;
  let s = W.puffy || L < -30 ? `<path d="M-9.5 -38 L9.5 -38 L10 -22 L1 -22 L0 -28 L-1 -22 L-10 -22 Z" fill="${W.pants}"/>` : '';
  s += `<path d="M-11.5 -64 L11.5 -64 L${hw} ${L} L${-hw} ${L} Z" fill="${W.coat}"/>`;
  s += `<path d="M3 -64 L11.5 -64 L${hw} ${L} L4 ${L} Z" fill="${W.coatD}"/>`;
  if (W.puffy) for (const y of [-56, -48, -41]) s += `<path d="M${-hw + 0.5} ${y} Q-4 ${y + 1.6} 3 ${y} M3 ${y} Q8 ${y + 1.4} ${hw - 0.5} ${y}" fill="none" stroke="${W.coatD}" stroke-width="1.3" opacity="0.8"/>`;
  else s += `<path d="M-10.5 -43 L-3.5 -43 L-3.5 -36 L-10.5 -36 Z" fill="${W.coatD}"/><path d="M5 -43 L11 -43 L11.3 -36 L5 -36 Z" fill="${W.pocket || '#B07F2A'}"/>`;
  s += `<path d="M-0.8 -61 L-0.5 ${L}" stroke="${W.coatD}" stroke-width="1.2"/>`;
  s += `<path d="M${-hw} ${L - 3} L${hw} ${L - 3} L${hw} ${L} L${-hw} ${L} Z" fill="${W.trim}"/>`;
  s += `<path d="M-9 -63.5 L-6 -63.8 L-5 -46 L-8 -46 Z" fill="${W.strap || C.coralD}"/>`;        // Rucksackriemen über der Jacke
  return s;
}
function winterScarf(W) {
  if (W.suit) return suitCollar(W);
  // ohne Schal: hoher Kragen der Jacke (Reißverschluss bis oben)
  if (W.noScarf) return `<path d="M-7.5 -68.5 L8.5 -68.5 L10 -61 L-9 -61 Z" fill="${W.coat}"/><path d="M3 -68.5 L8.5 -68.5 L10 -61 L3.5 -61 Z" fill="${W.coatD}"/>` +
    `<path d="M-0.8 -68 L-0.8 -61" stroke="${W.coatD}" stroke-width="1.2"/>`;
  return `<path d="M-7.5 -68 L8.5 -68 L9.5 -61 L-8.5 -61 Z" fill="${W.scarf}"/><path d="M-7.5 -66 L8.5 -66" stroke="${W.scarfD}" stroke-width="1" opacity="0.7"/>` +
    `<path d="M-5 -62 L0.5 -62 L-0.5 -48 L-5.5 -49 Z" fill="${W.scarfD}"/><path d="M-5.5 -49 L-5 -46.5 M-3.5 -48.8 L-3.3 -46.3 M-1.7 -48.5 L-1.6 -46" stroke="${W.scarfD}" stroke-width="1" stroke-linecap="round"/>`;
}
// Fliegerbrille, um dy nach oben verschoben (auf Mütze oder Kapuze)
const goggles = (dy = 0) => `<path d="M-14.5 ${-88 - dy} L15.5 ${-90 - dy}" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="4.5" cy="${-90.5 - dy}" r="4.2" fill="${C.ink}"/><circle cx="4.5" cy="${-90.5 - dy}" r="2.8" fill="${C.lens}"/>
      <ellipse cx="12" cy="${-90.5 - dy}" rx="3" ry="3.8" fill="${C.ink}"/><ellipse cx="12" cy="${-90.5 - dy}" rx="1.9" ry="2.6" fill="${C.lens}"/>
      <circle cx="3.6" cy="${-91.5 - dy}" r="0.9" fill="${C.cream}"/>`;
const hoodBack = (W) => `<ellipse cx="0.5" cy="-83" rx="19.5" ry="18" fill="${W.coatD}"/>`;
function winterHat(W) {
  if (W.suit) return suitHat(W, goggles);
  if (W.hat === 'beanie') return `<path d="M-15.5 -86 C-16 -98 -8 -103.5 1 -103.5 C10 -103.5 17 -98 16.5 -86 Z" fill="${W.hatC}"/>` +
    `<path d="M6 -103 C12 -101.5 16.5 -96 16.5 -86 L9 -86 Z" fill="${W.hatD}"/>` +
    `<path d="M-16.2 -89.5 L17 -89.5 L17 -84.5 L-16.2 -84.5 Z" fill="${W.hatD}"/>` +
    [-12, -7, -2, 3, 8, 13].map((x) => `<path d="M${x} -89 L${x} -85" stroke="${W.hatC}" stroke-width="1.1"/>`).join('') +
    `<circle cx="2" cy="-106" r="4.6" fill="${W.fur}"/>` + goggles(5);
  if (W.hat === 'hood') return `<path d="M-17 -76 C-19.5 -96 -7 -104 2.5 -103.5 C13.5 -103 22 -95 21 -76 L17.5 -79 C17 -93 9 -97 2 -97 C-6 -97 -12.5 -92 -12.5 -79 Z" fill="${W.coat}"/>` +
    `<path d="M-12.5 -76 C-13 -92 -6 -97.5 2 -97.5 C10 -97.5 17.5 -92 17.5 -76" fill="none" stroke="${W.fur}" stroke-width="4.6" stroke-linecap="round"/>` +
    `<path d="M-13.5 -84 L-11 -85 M-12 -91 L-9.5 -90.5 M-7 -95.5 L-5.5 -93.5 M0 -97.5 L0.5 -95 M8 -96 L7.5 -93.5 M14 -92 L12.5 -90 M18 -84 L15.5 -84" stroke="#D9CBB0" stroke-width="1"/>` + (W.noGoggles ? '' : goggles(10.5));
  if (W.hat === 'muffs') return `<path d="M-9 -80 C-13 -101 9 -107 15.5 -86" fill="none" stroke="${W.hatD}" stroke-width="2.6"/>` +
    `<ellipse cx="-9.5" cy="-78.5" rx="5" ry="5.8" fill="${W.hatC}"/><ellipse cx="-8.6" cy="-78.5" rx="3" ry="3.8" fill="${W.fur}"/>` + goggles(0);
  // Fliegermütze: Kuppel, Fellstreifen vorn, Ohrenklappe über dem Ohr
  return `<path d="M-15.5 -84 C-16 -98 -8 -103 1 -103 C10 -103 17 -98 16.5 -86 Z" fill="${W.hatC}"/>` +
    `<path d="M6 -102.5 C12 -101 16.5 -96 16.5 -86 L9 -86 Z" fill="${W.hatD}"/>` +
    `<path d="M-15.5 -90 L16.8 -90 L16.8 -85.5 L-15.5 -85.5 Z" fill="${W.fur}"/>` +
    `<path d="M-15.5 -87 L-5 -86 L-5.5 -73 C-6.5 -69.5 -12 -69.5 -13.5 -73 Z" fill="${W.hatC}"/><path d="M-13.5 -73 C-12 -69.5 -6.5 -69.5 -5.5 -73 L-5.6 -71 C-7 -68 -12 -68 -13.4 -71 Z" fill="${W.fur}"/>` +
    goggles(8);
}

// o: bob, roll, near/far (Fußzustand), armNear/armFar, tail, ant, headRot, look, blink, glow, ear (0..1: Hand am Ohr),
// tool: { a, dirt } Handschaufel in der hinteren (vorn liegenden) Hand,
// grip: { near, far, bendN, bendF } Hände an festen Punkten (Körper-Koordinaten), rod: Blasenangel (siehe rod())
function pose(o) {
  const lx = o.look || 0, W = WINTER.look;
  const eyes = o.blink
    ? `<path d="M3.4 -77.6 Q5 -76.4 6.6 -77.6 M9.5 -77.6 Q11 -76.4 12.5 -77.6" fill="none" stroke="${C.ink}" stroke-width="1.1" stroke-linecap="round"/>`
    : `<ellipse cx="${f(5 + lx)}" cy="-78" rx="1.6" ry="2.1" fill="${C.ink}"/>
    <ellipse cx="${f(11 + lx)}" cy="-78" rx="1.5" ry="2.1" fill="${C.ink}"/>
    <path d="M${f(6.4 + lx)} -79.6 L${f(7.6 + lx)} -80.8 M${f(12.3 + lx)} -79.6 L${f(13.5 + lx)} -80.8" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  const glow = o.glow || 0;
  HAND.shoulder = bodyPt([-12, -63.5], o);          // Sitzplatz des Robo-Papageis (linke Schulter, siehe robo-parrot.cjs)
  return `
  <ellipse cx="0" cy="0" rx="16" ry="5.1" fill="${C.ink}" opacity="0.16"/>
  <g transform="translate(0 ${f(o.bob)})">
    <g transform="rotate(${f(o.ant)} -15 -63)">
      <path d="M-15 -63 L-31 -92" stroke="${C.ink}" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="-31.5" cy="-93" r="${f(4.2 + 1.6 * glow)}" fill="${C.lens}" opacity="${f(0.25 * glow)}"/>
      <circle cx="-31.5" cy="-93" r="2.8" fill="${C.lens}"/>
      <circle cx="-32.3" cy="-93.8" r="0.9" fill="${C.cream}"/>
    </g>
    <path d="M-19 -63 L-8 -66 L-8 -36 L-18 -38 Z" fill="${C.coralD}"/>
    <path d="M-19 -63 L-8 -66 L-7 -62 L-17 -60 Z" fill="${C.coral}"/>
  </g>
  ${leg(o.far, [4.5, -31.5 + o.bob], [4.5, -9], W ? W.pantsD : C.skinD, C.creamD, C.creamD, legLen(-31.5, [4.5, -9]))}
  ${leg(o.near, [-4.5, -29 + o.bob], [-4.5, -7], W ? W.pants : C.skin, C.cream, C.cream, legLen(-29, [-4.5, -7]))}
  <g transform="translate(0 ${f(o.bob)}) rotate(${f(o.roll)} 0 -30)">
    ${o.grip && o.grip.far ? armTo([12.6, -61.5], o.grip.far, SUMMER.look && SUMMER.look.shirtD || C.tealD, C.skinD, o.grip.bendF ?? 1) : arm(o.armFar, [12.6, -61.5], W ? W.padD || W.coatD : SUMMER.look && SUMMER.look.shirtD || C.tealD, W ? W.coatD : C.skinD)}${o.tool ? trowel(arm.last, o.tool.a, o.tool.dirt) : ''}
    ${W ? winterTorso(W) : `<path d="M-9.5 -38 L9.5 -38 L10 -22 L1 -22 L0 -28 L-1 -22 L-10 -22 Z" fill="${C.shorts}"/>
    <path d="M-10.3 -25 L-0.8 -25 L-1 -21.5 L-10.5 -21.5 Z M0.8 -25 L10.2 -25 L10.4 -21.5 L1 -21.5 Z" fill="${C.shortsL}"/>
    <path d="M-10 -63 L10 -63 L11 -37 L-11 -37 Z" fill="${SUMMER.look && SUMMER.look.shirt || C.teal}"/>
    <path d="M-11 -63 L-2 -64 L-1 -36 L-11.5 -36 Z" fill="${C.ochre}"/>
    <path d="M3 -64 L11 -63 L11.5 -36 L2.5 -36 Z" fill="${C.ochreD}"/>
    <path d="M-9.5 -49 L-3 -49 L-3 -43 L-9.5 -43 Z" fill="${C.ochreD}"/>
    <path d="M4.5 -49 L10 -49 L10 -43 L4.5 -43 Z" fill="#B07F2A"/>
    <path d="M-9 -63.5 L-6 -63.8 L-5 -46 L-8 -46 Z" fill="${C.coralD}"/>`}
    ${pouchSvg(o)}${o.rod && !o.rodFront ? rod(o.rod) : ''}${o.ear ? '' : o.grip && o.grip.near ? armTo([-12.8, -61.5], o.grip.near, SUMMER.look && SUMMER.look.shirt || C.teal, C.skin, o.grip.bendN ?? 1) : arm(o.armNear, [-12.8, -61.5], W ? W.pad || W.coat : SUMMER.look && SUMMER.look.shirt || C.teal, W ? W.coat : C.skin)}${(HAND.near = o.ear || (o.grip && !o.handFree) ? null : bodyPt(o.grip && o.handFree ? o.grip.near : arm.last, o)) ? '' : ''}${o.rod && o.rodFront ? rod(o.rod) : ''}${(ROD.tip = o.rod ? bodyPt(rod.lastTip, o) : null) ? '' : ''}
    <rect x="-3" y="-69" width="6" height="7" fill="${C.skinD}"/>${W ? winterScarf(W) : SUMMER.look ? summerNeck(SUMMER.look) : ''}
    <g transform="rotate(${f(o.headRot)} 0 -67)">
      <g transform="rotate(${f(o.tail)} -11 -90)"${W && W.hat === 'hood' ? ' display="none"' : ''}>
        <path d="M-9 -93 C-17 -96 -25 -91 -26 -82 C-27 -74 -24 -66 -19 -58 C-18.5 -62 -17.5 -66 -17 -70 C-16 -78 -14 -85 -8 -88 Z" fill="${C.hair}"/>
        <path d="M-12 -88 C-16 -84 -18 -76 -19 -58 C-17 -64 -15.5 -72 -14 -78 C-13 -82 -11 -86 -8 -88 Z" fill="${C.hairD}"/>
      </g>${W && W.hat === 'hood' ? hoodBack(W) : ''}
      <circle cx="1" cy="-80" r="14" fill="${C.skin}"/>
      <path d="M-14 -78 L-15 -88 L-11 -94 L-4 -97 L4 -97 L11 -94 L15.5 -88 L16 -79 C12 -82 6 -85 0 -90 C-3 -87 -6 -85.5 -9 -85 L-10 -77 L-13 -74 Z" fill="${C.hair}"/>
      <path d="M-14 -79 L-15 -88 L-11 -94 L-9 -86 L-10 -77 L-13 -75 Z" fill="${C.hairD}"/>
      <ellipse cx="-9" cy="-78" rx="3" ry="4" fill="${C.skinD}"/>
      <path d="M-15.5 -92.5 L-12.8 -93.5 L-11.2 -88.3 L-13.9 -87.4 Z" fill="${C.coral}"/>
      ${W ? winterHat(W) : SUMMER.look ? summerHat(SUMMER.look) : `<path d="M-14.5 -88 L15.5 -90" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="4.5" cy="-90.5" r="4.2" fill="${C.ink}"/>
      <circle cx="4.5" cy="-90.5" r="2.8" fill="${C.lens}"/>
      <ellipse cx="12" cy="-90.5" rx="3" ry="3.8" fill="${C.ink}"/>
      <ellipse cx="12" cy="-90.5" rx="1.9" ry="2.6" fill="${C.lens}"/>
      <circle cx="3.6" cy="-91.5" r="0.9" fill="${C.cream}"/>`}
      ${eyes}
      <path d="M3 -82.5 L7 -83 M9.5 -83 L12.5 -82.5" stroke="${C.hairD}" stroke-width="1" stroke-linecap="round"/>
      <path d="M5.2 -71 Q7.6 -69 10 -71" fill="none" stroke="${C.ink}" stroke-width="1" stroke-linecap="round"/>
      <circle cx="2.5" cy="-73" r="2.2" fill="${C.coral}" opacity="0.45"/>
    </g>
    ${o.ear ? earArm(o.ear, [-12.8, -61.5], C.teal, C.skin) : ''}
  </g>`;
}

function walk(p) {
  const swing = Math.cos(TAU * p);
  return pose({
    bob: -0.1 - 1.5 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - 0.275))),   // hoch beim Durchschwingen, etwas tiefer beim weiten Schritt
    roll: 1.2 * Math.sin(TAU * p),
    near: cycle(p), far: cycle(p + 0.5),
    armNear: -swing, armFar: swing,
    tail: 7 + 2.5 * Math.sin(2 * TAU * p - 1.6) + 4 * Math.sin(TAU * p - 2.2),
    ant: 4 * Math.sin(2 * TAU * p - 1.0),
    headRot: 0, look: 0, blink: false, glow: 0,
  });
}

// Rennen (plan.md 5.4, Andre 23. Dezember 2026): kurze Standphase, dazwischen eine Flugphase (beide Füße in der Luft), Fuß
// schwingt hinten hoch zum Po und vorn weit vor, Oberkörper nach vorn geneigt, Arme angewinkelt und kräftig gegengleich,
// Pferdeschwanz und Antenne wippen stark. Fester Takt im Spiel (RUN_CADENCE in src/scenes/ClearingScene.js).
const RUN = { A: 12, STANCE: 0.36, LIFT: 9, TILT: 24, LEAN: 7 };
function runCycle(dir) {
  return (pp) => {
    pp = ((pp % 1) + 1) % 1;
    if (pp < RUN.STANCE) return { u: -RUN.A + (2 * RUN.A * pp) / RUN.STANCE, lift: 0, tilt: 0 };
    const t = (pp - RUN.STANCE) / (1 - RUN.STANCE);
    // Ferse geht früh hoch (nach hinten oben), dann schwingt der Fuß flacher nach vorn und setzt auf
    return { u: RUN.A - 2 * RUN.A * smoothRun(t), lift: RUN.LIFT * Math.sin(Math.PI * Math.pow(t, 0.7)), tilt: dir * RUN.TILT * Math.sin(Math.PI * Math.min(1, t * 1.3)) };
  };
}
const smoothRun = (t) => t * t * (3 - 2 * t);
const runF = runCycle(1), runB = runCycle(-0.6);
const RUN_TRAVEL = (2 * RUN.A) / RUN.STANCE;
// hoch in der Flugphase (zwischen den Standphasen), tief mitten im Stand
const runBob = (p) => -0.6 - 2.6 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - RUN.STANCE / 2 - 0.25)));
// angewinkelter Arm, der vor- und zurückschwingt (Körper-Koordinaten): s +1 = Hand vorn oben, -1 = Hand hinten
const runHand = (sh, s, back) => back
  ? [sh[0] - 7 * s + 1, sh[1] + 15 - 4 * Math.max(0, s)]
  : [sh[0] + 9 * s + 1, sh[1] + 15 - 5 * Math.max(0, s) + 2 * Math.max(0, -s)];
function run(p) {
  const swing = Math.cos(TAU * p);
  return pose({
    bob: runBob(p),
    roll: RUN.LEAN + 1.5 * Math.sin(TAU * p),
    near: runF(p), far: runF(p + 0.5),
    grip: { near: runHand([-12.8, -61.5], -swing, false), far: runHand([12.6, -61.5], swing, false), bendN: -1, bendF: -1 },
    handFree: true,
    tail: 14 + 6 * Math.sin(2 * TAU * p - 1.2) + 5 * Math.sin(TAU * p - 2.2),
    ant: -4 + 7 * Math.sin(2 * TAU * p - 0.6),
    headRot: -RUN.LEAN * 0.5, look: 1, blink: false, glow: 0.3,
  });
}
function runBack(p) {
  const swing = Math.cos(TAU * p);
  return poseBack({
    bob: runBob(p),
    roll: -RUN.LEAN * 0.6 - 1.5 * Math.sin(TAU * p),
    near: runB(p), far: runB(p + 0.5),
    armNear: -1.7 * swing, armFar: 1.7 * swing, armK: 0.78,
    tail: 3 * Math.sin(2 * TAU * p - 1.2) + 7 * Math.sin(TAU * p - 2.2),
    ant: -3 + 7 * Math.sin(2 * TAU * p - 0.6),
    headRot: 0, glow: 0.3,
  });
}

// Schleichen (plan.md 5.4, Andre 23. Dezember 2026): geduckt (Hüfte tief, Knie gebeugt), kurze vorsichtige Schritte, der Fuß
// wird hoch angehoben und mit der Spitze zuerst aufgesetzt, Oberkörper vorgebeugt, Hände vor der Brust, Kopf etwas eingezogen.
// Langsamer Takt im Spiel (SNEAK_CADENCE in src/scenes/ClearingScene.js).
const SNEAK = { A: 6.5, STANCE: 0.62, LIFT: 5.5, TILT: -10, CROUCH: 3.5, LEAN: 6 };   // weniger geduckt (Andre, 23. Dezember 2026)
function sneakCycle(tilt) {
  return (pp) => {
    pp = ((pp % 1) + 1) % 1;
    if (pp < SNEAK.STANCE) return { u: -SNEAK.A + (2 * SNEAK.A * pp) / SNEAK.STANCE, lift: 0, tilt: 0 };
    const t = (pp - SNEAK.STANCE) / (1 - SNEAK.STANCE);
    // Fuß hoch und langsam vor, kurz vor dem Aufsetzen zeigt die Spitze nach unten
    return { u: SNEAK.A - 2 * SNEAK.A * smoothRun(t), lift: SNEAK.LIFT * Math.sin(Math.PI * t), tilt: tilt * Math.sin(Math.PI * t) };
  };
}
const sneakF = sneakCycle(SNEAK.TILT), sneakB = sneakCycle(6);
const SNEAK_TRAVEL = (2 * SNEAK.A) / SNEAK.STANCE;
// tief geduckt, sinkt beim Aufsetzen jedes Fußes noch ein wenig
const sneakBob = (p) => SNEAK.CROUCH + 0.8 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - 0.1)));
function sneak(p) {
  const s = Math.sin(TAU * p);
  return pose({
    bob: sneakBob(p),
    roll: SNEAK.LEAN + 0.8 * s,
    near: sneakF(p), far: sneakF(p + 0.5),
    grip: { near: [-3 + 1.5 * s, -50 + 0.6 * Math.cos(TAU * p)], far: [16 - 1.5 * s, -51 - 0.6 * Math.cos(TAU * p)], bendN: -1, bendF: -1 },
    handFree: true,
    tail: 6 + 2 * Math.sin(2 * TAU * p - 1.6),
    ant: 3 + 2 * Math.sin(2 * TAU * p),
    headRot: -SNEAK.LEAN * 0.4, look: 1.4, blink: false, glow: 0.2,
  });
}
function sneakBack(p) {
  const s = Math.sin(TAU * p);
  return poseBack({
    bob: sneakBob(p),
    roll: -SNEAK.LEAN * 0.5 - 0.8 * s,
    near: sneakB(p), far: sneakB(p + 0.5),
    armNear: -0.9 + 0.25 * s, armFar: -0.9 - 0.25 * s, armK: 0.8,
    tail: 2 * Math.sin(2 * TAU * p - 1.6),
    ant: 2 + 2 * Math.sin(2 * TAU * p),
    headRot: 0, glow: 0.2,
  });
}

// Ruhe: atmen, Gewicht verlagern, Kopf neigen, blinzeln, kurz zur Seite schauen, Antenne leuchtet
function idle(p) {
  const breath = Math.sin(TAU * p);
  return pose({
    bob: -0.7 * (0.5 + 0.5 * breath),
    roll: 0.9 * Math.sin(TAU * p + 1),
    near: STILL, far: STILL,
    armNear: 0.12 * breath, armFar: -0.12 * breath,
    tail: 3 + 3 * Math.sin(TAU * p - 0.9),
    ant: 2.5 * Math.sin(2 * TAU * p - 0.5),
    headRot: 2 * Math.sin(TAU * p + 2) + 3 * bump(p, 0.5, 0.85),
    look: 1.1 * bump(p, 0.5, 0.85),
    blink: p >= 0.25 && p < 0.29,
    glow: 0.5 + 0.5 * Math.sin(2 * TAU * p),
  });
}

// Lauschen (Schleife): Kopf zum Tier geneigt, Blick hin, Antenne leuchtet kräftig
function listen(p) {
  const breath = Math.sin(TAU * p);
  return pose({
    bob: -0.6 * (0.5 + 0.5 * breath), roll: 0.6 * Math.sin(TAU * p + 1),
    near: STILL, far: STILL,
    armNear: 0.1 * breath, armFar: -0.1 * breath,
    tail: 3 + 2 * Math.sin(TAU * p - 0.9), ant: 2 * Math.sin(2 * TAU * p),
    headRot: 5 + 1.2 * Math.sin(TAU * p), look: 1.4, blink: p >= 0.6 && p < 0.64,
    glow: 1.1 + 0.5 * Math.sin(2 * TAU * p),
  });
}
// Arm-Scan (plan.md 8d.5, Pose C, Andre 20. Dezember 2026): Arm heben wie beim Uhr-Ablesen, Blick zur Hand, Armgerät am
// Handgelenk. 12 Bilder: p 0 = Arm unten … letztes Bild = oben (im Spiel vorwärts zum Heben, rückwärts zum Senken, das
// letzte Bild hält). Die kleine Holotafel zeichnet das Spiel (src/armScan.js, gleiche Formel scanHand()).
const SCAN = { rest: [-12.8, -42], aim: [16, -50], N: 12 };
const scanK = (p) => { const k = Math.min(1, p * SCAN.N / (SCAN.N - 1)); return k * k * (3 - 2 * k); };
const scanHand = (e) => [SCAN.rest[0] + (SCAN.aim[0] - SCAN.rest[0]) * e, SCAN.rest[1] + (SCAN.aim[1] - SCAN.rest[1]) * e];
function scanDevice(hand, elbow) {
  const dx = elbow[0] - hand[0], dy = elbow[1] - hand[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const c = [hand[0] + ux * 4, hand[1] + uy * 4], a = Math.atan2(uy, ux) * 180 / Math.PI;
  return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(a)})"><rect x="-2.4" y="-3" width="4.8" height="6" rx="0.8" fill="${C.ink}"/>` +
    `<rect x="-1.8" y="-3.4" width="3.6" height="3" rx="0.6" fill="${C.cream}"/><rect x="-1.8" y="-3.4" width="0.9" height="3" fill="${C.coral}"/>` +
    `<circle cx="0.4" cy="-2" r="0.9" fill="${C.lens}"/></g>`;
}
function scan(p) {
  const e = scanK(p), hand = scanHand(e), roll = -2 * e;
  const s = pose({
    bob: 0, roll, near: STILL, far: STILL, armNear: 0, armFar: -0.1, tail: 3, ant: 0,
    headRot: 10 * e, look: 1.8 * e, blink: false, glow: 0.6, grip: { near: hand, bendN: 1 },
  });
  HAND.near = null;                     // keine freie Hand (kein Futterbeutel in der erhobenen Hand)
  return s + `<g transform="rotate(${f(roll)} 0 -30)">${scanDevice(hand, ik([-12.8, -61.5], hand, 10, 10.5, 1))}</g>`;
}

// Ruf aufnehmen (Schleife, 48 Bilder): Hand hinters Ohr, zum Tier gebeugt, leicht in den Knien,
// Antenne zittert und leuchtet kräftig (empfängt), Pferdeschwanz wippt mit
function record(p) {
  const breath = Math.sin(TAU * p);
  return pose({
    bob: 1.6 + 0.5 * breath, roll: 4.5 + 0.8 * Math.sin(TAU * p * 2),
    near: STILL, far: STILL,
    armNear: 0, armFar: 0.35 + 0.1 * breath, ear: 1,
    tail: 9 + 3 * Math.sin(TAU * p * 2 - 0.9), ant: -6 + 2.2 * Math.sin(TAU * p * 8),
    headRot: 7 + 1.5 * Math.sin(TAU * p * 2), look: 1.6, blink: p >= 0.6 && p < 0.64,
    glow: 1.6 + 0.6 * Math.sin(TAU * p * 4),
  });
}
// Ruf abspielen (einmal, 24 Bilder): Hand zum Tier ausstrecken, Antenne strahlt
function reach(p) {
  const e = p < 0.3 ? Math.sin(Math.PI / 2 * p / 0.3) : p < 0.75 ? 1 : Math.cos(Math.PI / 2 * (p - 0.75) / 0.25);
  return pose({
    bob: -0.4 * e, roll: 1.5 * e, near: STILL, far: STILL,
    armNear: 0.4 * e, armFar: 2.6 * e,
    tail: 4 + 3 * e, ant: 6 * e * Math.sin(TAU * p * 3),
    headRot: 4 * e, look: 1.4, blink: false, glow: 0.6 + 1.2 * e,
  });
}

// Hand hinhalten (48 Bilder; Höhlenbärin, plan.md 6d.7): Bild 0–15 langsam in die Hocke, leicht vorgebeugt, der vordere Arm
// streckt sich flach nach vorn (Handfläche zum Tier); ab Bild 16 Schleife: still halten, ruhig atmen, die Hand zittert kaum
function offer(p) {
  const i = p * 48, e = i < 16 ? 0.5 - 0.5 * Math.cos(Math.PI * i / 16) : 1;
  const q = i < 16 ? 0 : (i - 16) / 32, breath = Math.sin(TAU * q);
  return pose({
    bob: 5.5 * e + 0.5 * breath * e, roll: 9 * e + 0.4 * breath * e, near: STILL, far: STILL,
    armNear: 0, armFar: 0.3 + 0.2 * e,
    grip: { near: [-11 + 36 * e, -40 - 12 * e + 0.4 * Math.sin(TAU * q * 3) * e], bendN: 1 },   // Arm hebt sich nach vorn, Hand auf Brusthöhe
    tail: 4 + 4 * e, ant: 1.5 * Math.sin(TAU * q * 2) * e,
    headRot: 5 * e, look: 1.4, blink: q >= 0.55 && q < 0.6, glow: 0.4 + 0.3 * e,
  });
}

// Graben (Schleife, 24 Bilder = ein Stich): in die Knie, weit nach vorn gebeugt, die Handschaufel in der vorderen Hand
// sticht hinein (p 0 … 0.5) und hebt die Erde heraus (p 0.5 … 1, Brocken auf dem Blatt). Die andere Hand stützt sich
// aufs Knie. Ohne freie Hand (HAND.near = null), damit der Futterbeutel im Spiel dabei verschwindet.
function dig(p) {
  const stab = 0.5 - 0.5 * Math.cos(TAU * p);            // 0 oben … 1 ganz drin (p = 0.5) … 0
  const lift = p > 0.5 ? Math.sin(Math.PI * (p - 0.5) / 0.5) : 0;   // Herausheben
  const roll = 24 + 4 * stab;
  const s = pose({
    bob: 9.5 + 1.5 * stab, roll,
    near: STILL, far: STILL,
    armNear: 0.9, armFar: 0.35 + 0.7 * stab - 0.9 * lift,
    tool: { a: -15 + 12 * stab - 65 * lift - roll, dirt: p > 0.55 && p < 0.97 },
    tail: 12 + 3 * Math.sin(TAU * p - 0.8), ant: 4 * Math.sin(TAU * p * 2),
    headRot: 9 + 2 * stab, look: 1.6, blink: false, glow: 0.4,
  });
  HAND.near = null;
  return s;
}

// ---- Rückansicht: Blick nach oben links (weg vom Betrachter) ----
const DIR_B = [1, 0.3];                // Fuß schiebt in der Standphase zum Betrachter (unten rechts)
const cycleB = footCycle({ ...WALK, TILT: -12 });
function legB(c, hip, base, skin, sock, sole, L) {
  const ankle = [base[0] + DIR_B[0] * c.u, base[1] + DIR_B[1] * c.u - c.lift];
  const knee = squashKnee(hip, ankle, ik(hip, ankle, L, L, -1));
  const S = WINTER.look && WINTER.look.suit;
  return bone(hip, knee, S ? 8.6 : 5.2, S ? 7 : 5, skin) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="${S ? 3.5 : 2.5}" fill="${skin}"/>` +
    bone(knee, ankle, S ? 7 : 5, S ? 5.8 : 4.6, skin) +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)})">` +
    (S ? suitBoot(WINTER.look, shoe(true, sole === C.cream)) + '</g>' : (WINTER.look ? `<rect x="-3.8" y="-7" width="7.6" height="7.5" fill="${WINTER.look.boot}"/><rect x="-4.4" y="-9" width="8.8" height="3" rx="1.2" fill="${WINTER.look.fur}"/>`
      : `<rect x="-3" y="-3" width="6" height="3.5" fill="${sock}"/>`) + shoe(true, sole === C.cream) + '</g>');
}
// Arm von hinten: "vorn" ist jetzt oben links
const FWD_B = [-0.62, -0.3];
function armB(fwd, shoulder, sleeveCol, skin, k = 1) {   // k: Länge (beim Rennen angewinkelt = kürzer)
  const th = (24 * Math.PI / 180) * fwd, L = 19.5 * k;
  const dx = Math.sin(th) * FWD_B[0], dy = Math.cos(th) + Math.sin(th) * FWD_B[1];
  const at = (k) => [shoulder[0] + dx * k, shoulder[1] + dy * k];
  const hand = at(L);
  armB.last = hand;
  const W = WINTER.look;
  return bone(at(4), hand, W && !W.suit ? 5.8 : 5, W && !W.suit ? 5.4 : 4.6, skin) +
    (W ? `<circle cx="${f(hand[0])}" cy="${f(hand[1] + 0.5)}" r="${W.suit ? 2.8 : 3.4}" fill="${W.mitt}"/>` : `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="2.5" fill="${skin}"/>`) +
    bone(at(-1), at(8.5), 6, 5.6, sleeveCol);
}
// Winter von hinten: Parka (Rucksack sitzt darüber), Saum, Hose unter kurzen Jacken
function winterBack(W) {
  if (W.suit) return suitBack(W);
  const L = W.len, hw = W.puffy ? 13.5 : 13;
  let s = W.puffy || L < -30 ? `<path d="M-9.5 -38 L9.5 -38 L10 -22 L1 -22 L0 -27 L-1 -22 L-10 -22 Z" fill="${W.pants}"/>` : '';
  s += `<path d="M-11.5 -64 L0 -64.5 L0 ${L} L${-hw} ${L} Z" fill="${W.coat}"/><path d="M0 -64.5 L11.5 -64 L${hw} ${L} L0 ${L} Z" fill="${W.coatD}"/>`;
  s += `<path d="M${-hw} ${L - 3} L${hw} ${L - 3} L${hw} ${L} L${-hw} ${L} Z" fill="${W.trim}"/>`;
  return s;
}
// Strohhut von hinten: Krempe ganz, Kopfteil darüber, Hutband; Halstuch als Band im Nacken
function summerHatBack(S) {
  return `<ellipse cx="1.5" cy="-89" rx="26" ry="8.4" fill="${S.hatD}" transform="rotate(3 1.5 -89)"/>` +
    `<ellipse cx="1.5" cy="-90" rx="25" ry="7.6" fill="${S.hatC}" transform="rotate(3 1.5 -90)"/>` +
    `<path d="M-11.5 -91 L-11 -101 C-5 -103.5 7 -103.5 13.5 -101.5 L14 -92 Z" fill="${S.hatC}"/>` +
    `<path d="M3 -103 C8 -103 12 -102.5 13.5 -101.5 L14 -92 L4 -92 Z" fill="${S.hatD}"/>` +
    `<path d="M-11.5 -95.5 L14 -96.5 L14 -92.5 L-11.5 -91.5 Z" fill="${S.band}"/>` +
    [-18, -10, -2, 6, 14, 21].map((x) => `<path d="M${x} -86.5 L${x - 3} -91" stroke="${S.hatD}" stroke-width="0.8" opacity="0.6"/>`).join('');
}
const summerNeckBack = (S) => S.neck ? `<path d="M-7.5 -68.5 L8.5 -68.5 L9 -63 L-8 -63 Z" fill="${S.neck}"/><path d="M1 -68.5 L8.5 -68.5 L9 -63 L1 -63 Z" fill="${S.neckD}"/>` : '';
// Kapuze von hinten: deckt den Hinterkopf, unten schaut der Pferdeschwanz heraus; am Rand links ein Streifen Fell
function hoodFromBack(W) {
  const shape = 'M-15.5 -78 C-17 -95 -6 -100.5 2 -100.5 C11 -100.5 19 -94 18 -78 C17.5 -71 13 -66.5 8 -65.5 L-6 -66 C-11 -67.5 -15 -72 -15.5 -78 Z';
  // Fellrand ragt rundherum etwas über die Kapuze hinaus (er rahmt vorn das Gesicht)
  return `<path d="${shape}" fill="${W.fur}" transform="translate(1.2 -83) scale(1.1 1.08) translate(-1.2 83)"/>` +
    `<path d="M-15.5 -78 C-17 -95 -6 -100.5 2 -100.5 C11 -100.5 19 -94 18 -78 C17.5 -71 13 -66.5 8 -65.5 L-6 -66 C-11 -67.5 -15 -72 -15.5 -78 Z" fill="${W.coat}"/>` +
    `<path d="M6 -100 C13 -98 18.5 -91 18 -78 C17.5 -71 13 -66.5 8 -65.5 L6 -66 C11 -72 12 -88 6 -100 Z" fill="${W.coatD}"/>` +
    `<path d="M2 -100 C1 -90 1.5 -78 3 -67" fill="none" stroke="${W.coatD}" stroke-width="1.1" opacity="0.8"/>` +
    `<path d="M-15.5 -78 C-17 -92 -10 -98 -6 -99.5" fill="none" stroke="${W.fur}" stroke-width="2.4" stroke-linecap="round"/>`;
}
// o: bob, roll, near/far, armNear/armFar, tail, ant, headRot, glow
function poseBack(o) {
  const glow = o.glow || 0, W = WINTER.look;
  HAND.shoulder = bodyPt([-12, -63.5], o);          // Sitzplatz des Robo-Papageis (linke Schulter)
  return `
  <ellipse cx="0" cy="0" rx="16" ry="5.1" fill="${C.ink}" opacity="0.16"/>
  ${legB(o.far, [4.5, -31.5 + o.bob], [4.5, -9], W ? W.pantsD : C.skinD, C.creamD, C.creamD, legLen(-31.5, [4.5, -9]))}
  ${legB(o.near, [-4.5, -29 + o.bob], [-4.5, -7], W ? W.pants : C.skin, C.cream, C.cream, legLen(-29, [-4.5, -7]))}
  <g transform="translate(0 ${f(o.bob)}) rotate(${f(o.roll)} 0 -30)">
    ${armB(o.armFar, [12.6, -61.5], W ? W.padD || W.coatD : SUMMER.look && SUMMER.look.shirtD || C.tealD, W ? W.coatD : C.skinD, o.armK)}${o.rod ? rod(o.rod) : ''}${(ROD.tip = o.rod ? bodyPt(rod.lastTip, o) : null) ? '' : ''}
    ${W ? winterBack(W) : `<path d="M-9.5 -38 L9.5 -38 L10 -22 L1 -22 L0 -27 L-1 -22 L-10 -22 Z" fill="${C.shorts}"/>
    <path d="M-10.3 -25 L-0.8 -25 L-1 -21.5 L-10.5 -21.5 Z M0.8 -25 L10.2 -25 L10.4 -21.5 L1 -21.5 Z" fill="${C.shortsL}"/>
    <path d="M-11 -63 L0 -64 L0 -36 L-11.5 -36 Z" fill="${C.ochre}"/>
    <path d="M0 -64 L11 -63 L11.5 -36 L0 -36 Z" fill="${C.ochreD}"/>`}
    <path d="M-9.5 -61 L9.5 -61 L10 -39 L-10 -39 Z" fill="${C.coral}"/>
    <path d="M2.5 -61 L9.5 -61 L10 -39 L2.5 -39 Z" fill="${C.coralD}"/>
    <path d="M-9.5 -61 L9.5 -61 L9 -53 L-9 -53 Z" fill="${C.coralD}"/>
    <path d="M-9.5 -61 L2.5 -61 L2.3 -54.5 L-9.1 -54.5 Z" fill="${C.coral}"/>
    <rect x="-1.6" y="-56" width="3.2" height="3" fill="${C.cream}"/>
    <path d="M-6.5 -48 L6.5 -48 L6.5 -42 L-6.5 -42 Z" fill="${C.coralD}"/>
    <g transform="rotate(${f(o.ant)} 8.5 -61)">
      <path d="M8.5 -61 L26 -90" stroke="${C.ink}" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="26.4" cy="-91" r="${f(4.2 + 1.6 * glow)}" fill="${C.lens}" opacity="${f(0.25 * glow)}"/>
      <circle cx="26.4" cy="-91" r="2.8" fill="${C.lens}"/>
      <circle cx="25.6" cy="-91.8" r="0.9" fill="${C.cream}"/>
    </g>
    ${o.grip ? armTo([-12.6, -61.5], o.grip.near, C.teal, C.skin, o.grip.bendN ?? -1) : armB(o.armNear, [-12.6, -61.5], W ? W.pad || W.coat : SUMMER.look && SUMMER.look.shirt || C.teal, W ? W.coat : C.skin, o.armK)}${(HAND.near = o.grip ? null : bodyPt(armB.last, o)) ? '' : ''}
    <rect x="-3" y="-69" width="6" height="7" fill="${C.skinD}"/>${W && W.suit ? suitCollarBack(W) : W ? `<path d="M-8.5 -69.5 L9.5 -69.5 L10.5 -61 L-9.5 -61 Z" fill="${W.coat}"/><path d="M1 -69.5 L9.5 -69.5 L10.5 -61 L1 -61 Z" fill="${W.coatD}"/>` : SUMMER.look ? summerNeckBack(SUMMER.look) : ''}
    <g transform="rotate(${f(o.headRot)} 0 -67)">
      <circle cx="1" cy="-80" r="14" fill="${C.skin}"/>
      <path d="M-12.16 -84.79 A14 14 0 1 1 8 -67.88 L3 -68 C-2 -69.5 -6 -72.5 -6.8 -78.5 C-7.3 -83 -9 -85.3 -12.16 -84.79 Z" fill="${C.hair}"/>
      <path d="M7 -92.6 A14 14 0 0 1 8 -67.88 L6 -68.5 C11 -73 12 -86 7 -92.6 Z" fill="${C.hairD}"/>
      <ellipse cx="-7.4" cy="-78" rx="2.9" ry="4" fill="${C.skin}"/>
      <ellipse cx="-7" cy="-77.8" rx="1.3" ry="2.2" fill="${C.skinD}"/>
      ${W && W.visor ? suitVisorBack(W) : (W && W.noGoggles) || SUMMER.look ? '' : `<path d="M-10.4 -88.2 Q2.5 -93 14.1 -84.6" fill="none" stroke="${C.ink}" stroke-width="2"/>
      <g transform="rotate(34 -10.6 -88.4)">
        <ellipse cx="-10.6" cy="-88.4" rx="1.5" ry="3.4" fill="${C.ink}"/>
        <ellipse cx="-11.1" cy="-88.4" rx="0.7" ry="2.3" fill="${C.lens}"/>
      </g>`}
      <g transform="rotate(${f(o.tail)} 5.5 -87)"${W && W.hat === 'hood' ? ' display="none"' : ''}>
        <path d="M2.2 -87.5 C-1.5 -80 -2.5 -70 -0.5 -61 C0.5 -57 2 -54 3.5 -51 C5 -55 7.5 -58 8.5 -60 C10.5 -70 10.2 -80 9 -87.5 Z" fill="${C.hair}"/>
        <path d="M6.2 -87.5 C7.6 -79 7.8 -68 6 -56.5 C7.5 -58 8 -59 8.5 -60 C10.5 -70 10.2 -80 9 -87.5 Z" fill="${C.hairD}"/>
      </g>
      <path d="M2.8 -90.5 L8.2 -90 L8 -86.4 L3 -86.8 Z" fill="${C.coral}"/>${W && W.hat === 'hood' ? hoodFromBack(W) : ''}${SUMMER.look ? summerHatBack(SUMMER.look) : ''}
    </g>
  </g>`;
}
function walkBack(p) {
  const swing = Math.cos(TAU * p);
  return poseBack({
    bob: -0.1 - 1.5 * (0.5 + 0.5 * Math.cos(2 * TAU * (p - 0.275))),   // hoch beim Durchschwingen, etwas tiefer beim weiten Schritt
    roll: -1.2 * Math.sin(TAU * p),
    near: cycleB(p), far: cycleB(p + 0.5),
    armNear: -swing, armFar: swing,
    tail: 2 * Math.sin(2 * TAU * p - 1.6) + 3.5 * Math.sin(TAU * p - 2.2),
    ant: 4 * Math.sin(2 * TAU * p - 1.0),
    headRot: 0, glow: 0,
  });
}
function idleBack(p) {
  const breath = Math.sin(TAU * p);
  return poseBack({
    bob: -0.7 * (0.5 + 0.5 * breath),
    roll: 0.9 * Math.sin(TAU * p + 1),
    near: STILL, far: STILL,
    armNear: 0.12 * breath, armFar: -0.12 * breath,
    tail: 3 * Math.sin(TAU * p - 0.9),
    ant: 2.5 * Math.sin(2 * TAU * p - 0.5),
    headRot: 2 * Math.sin(TAU * p + 2) - 3 * bump(p, 0.5, 0.85),
    glow: 0.5 + 0.5 * Math.sin(2 * TAU * p),
  });
}

// ---- Angeln mit der Blasenangel (plan.md 5.7), Pose B „Lässig“ (Andre, 9. Dezember 2026): eine Hand am Griff, Angel flach
// über dem Wasser, leicht zurückgelehnt, der andere Arm locker. Von vorn zeigt die Angel nach rechts, von hinten nach oben links
// (vom Betrachter weg, kürzer). ROD.tip je Bild: dort setzt das Spiel die Schnur an.
const onRod = (r, k) => [r.butt[0] + Math.cos(r.a * Math.PI / 180) * k, r.butt[1] + Math.sin(r.a * Math.PI / 180) * k];
const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
// r: Angel { butt, a, len, bend }, o: Körper; vorn oder hinten
function fishPose(back, r, o) {
  const grip = { near: onRod(r, 3), bendN: back ? -1 : 1 };
  return back ? poseBack({ near: STILL, far: STILL, armFar: -0.2, tail: 0, ant: 2, glow: 0.6, headRot: 0, ...o, rod: r, grip })
    : pose({ near: STILL, far: STILL, armFar: -0.3, tail: 1, ant: 2, blink: false, glow: 0.6, look: 1.2, headRot: -2, ...o, rod: r, grip });
}
const ROD_F = { butt: [-1, -38], a: -20, len: 64 }, ROD_B = { butt: [-5, -41], a: -148, len: 50 };
// Warten (Schleife, 48 Bilder): atmen, Angel wippt leicht, blinzeln
function fishWaitAt(back, p) {
  const br = Math.sin(TAU * p), R = back ? ROD_B : ROD_F;
  return fishPose(back, { ...R, a: R.a + (back ? -1 : 1) * 1.2 * br, bend: 0.8 + 0.6 * Math.sin(TAU * p * 2) },
    { bob: -0.3 - 0.6 * (0.5 + 0.5 * br), roll: (back ? 2 : -3) + 0.6 * Math.sin(TAU * p + 1), tail: 1 + 2.5 * Math.sin(TAU * p - 0.9),
      ant: 2 * Math.sin(2 * TAU * p), headRot: (back ? 1 : -2) + 1.5 * Math.sin(TAU * p + 2), blink: p >= 0.4 && p < 0.44, armFar: -0.3 + 0.1 * br });
}
// Auswerfen (einmal, 14 Bilder): Angel über die Schulter nach hinten, dann nach vorn schnellen, zurück in die Ruhe
function fishCastAt(back, p) {
  const R = back ? ROD_B : ROD_F, s = back ? -1 : 1;
  const up = ease(p / 0.45), fw = ease((p - 0.45) / 0.25), st = ease((p - 0.7) / 0.3);
  const a = R.a - s * 85 * up + s * 95 * fw - s * 10 * st;          // nach hinten oben, nach vorn über die Ruhe hinaus, zurück
  const lift = 9 * up - 9 * fw;
  return fishPose(back, { ...R, butt: [R.butt[0] - s * 2 * up + s * 2 * fw, R.butt[1] - lift], a, bend: 3 * fw * (1 - st) },
    { bob: -0.6 * up + 0.8 * fw * (1 - st), roll: (back ? 2 : -3) - s * 5 * up + s * 9 * fw * (1 - st), tail: 2 + 8 * fw * (1 - st), ant: -6 * up + 8 * fw * (1 - st),
      headRot: (back ? 1 : -2) - 3 * up + 4 * fw * (1 - st), look: 1.4, armFar: -0.3 - 0.4 * up + 0.6 * fw });
}
// Biss (Schleife, 12 Bilder): Spitze ruckt nach unten, Ivy beugt sich vor, Antenne leuchtet
function fishBiteAt(back, p) {
  const R = back ? ROD_B : ROD_F, s = back ? -1 : 1, j = Math.abs(Math.sin(TAU * p));
  return fishPose(back, { ...R, a: R.a + s * 3 * j, bend: 6 + 6 * j },
    { bob: 0.6 + 0.5 * j, roll: (back ? 2 : -3) + s * (4 + 1.5 * j), tail: 6 + 3 * Math.sin(TAU * p), ant: 5 * Math.sin(TAU * p * 2),
      headRot: (back ? 1 : -2) + 4, look: 1.7, glow: 1.6 + 0.4 * j, armFar: 0.1 });
}
// Einholen (einmal, 24 Bilder): Angel hochreißen, zurücklehnen, die Spitze federt aus
function fishReelAt(back, p) {
  const R = back ? ROD_B : ROD_F, s = back ? -1 : 1, e = ease(p / 0.55), out = ease((p - 0.55) / 0.45);
  return fishPose(back, { ...R, butt: [R.butt[0] - s * 2 * e, R.butt[1] - 6 * e], a: R.a - s * 45 * e, bend: 9 * (1 - e) + 2 * Math.sin(Math.PI * out) },
    { bob: -0.8 * e, roll: (back ? 2 : -3) - s * 6 * e, tail: 3 + 6 * e, ant: -5 * e + 4 * Math.sin(TAU * p * 2) * e,
      headRot: (back ? 1 : -2) - 4 * e, look: 1.4, glow: 0.6 + out, armFar: -0.3 + 0.5 * e });
}
const fishWait = (p) => fishWaitAt(false, p), fishWaitBack = (p) => fishWaitAt(true, p);
const fishCast = (p) => fishCastAt(false, p), fishCastBack = (p) => fishCastAt(true, p);
const fishBite = (p) => fishBiteAt(false, p), fishBiteBack = (p) => fishBiteAt(true, p);
const fishReel = (p) => fishReelAt(false, p), fishReelBack = (p) => fishReelAt(true, p);
// ---- Hoverboard (Hover-Hörnchen, plan.md 4.9): breit und tief in den Knien, Arme zum Ausgleichen, Zopf weht nach hinten.
// Schleife mit 24 Bildern; Ursprung zwischen den Füßen auf dem Brett
const RIDE_N = { u: 9.5, lift: 0, tilt: 0 }, RIDE_F = { u: -10.5, lift: 0, tilt: 0 };
const board = (p) => { const s = Math.sin(TAU * p), c = Math.cos(TAU * p);
  return pose({ bob: 5 + 0.7 * s, roll: 7 + 1.2 * c, near: RIDE_N, far: RIDE_F, grip: { near: [-28, -54 + 1.8 * s], far: [28, -58 - 1.8 * c], bendN: 1, bendF: -1 }, handFree: true,
    tail: 33 + 5 * Math.sin(TAU * p * 3), ant: -15 + 3 * Math.sin(TAU * p * 3 + 1), headRot: -5 - c, look: 0.9, blink: false, glow: 1 }); };
const boardBack = (p) => { const s = Math.sin(TAU * p), c = Math.cos(TAU * p);
  return poseBack({ bob: 5 + 0.7 * s, roll: -6 - 1.2 * c, near: RIDE_F, far: RIDE_N, armNear: 2.7 + 0.1 * s, armFar: -2.7 + 0.1 * c, armK: 1,
    tail: -24 + 5 * Math.sin(TAU * p * 3), ant: 12 + 3 * Math.sin(TAU * p * 3 + 1), headRot: 3 + c, glow: 1 }); };
const FISH_CELL = { CW: 150, CH: 150, FX: 75, FY: 135 };

const SUIT_PICK = 'D';             // gewählt (Andre, 29. Dezember 2026): Türkis mit Schutzplatten und Visier
const WINTER_PICK = 'B2';          // gewählt (Andre, 9. Dezember 2026): Polar-Orange mit Kapuze, ohne Brille und Schal
module.exports = { board, boardBack, scan, SCAN, scanK, scanHand, POUCH, pouchLayer, trowel, SUMMER, SUMMER_LOOKS, SUMMER_PICK, WINTER, WINTER_LOOKS, WINTER_PICK, SUIT_LOOKS, SUIT_PICK, SHOES, shoeLayer, HAND, ROD, pose, walk, idle, listen, record, reach, offer, dig, poseBack, walkBack, idleBack, run, runBack, sneak, sneakBack, TRAVEL, RUN_TRAVEL, SNEAK_TRAVEL, DIR, DIR_B,
  fishWait, fishWaitBack, fishCast, fishCastBack, fishBite, fishBiteBack, fishReel, fishReelBack,
  CELL: { CW: 90, CH: 120, FX: 50, FY: 110 }, CELLS: { dig: { CW: 110, CH: 120, FX: 50, FY: 110 },
    fishWait: FISH_CELL, fishWaitBack: FISH_CELL, fishCast: FISH_CELL, fishCastBack: FISH_CELL, fishBite: FISH_CELL, fishBiteBack: FISH_CELL, fishReel: FISH_CELL, fishReelBack: FISH_CELL } };
