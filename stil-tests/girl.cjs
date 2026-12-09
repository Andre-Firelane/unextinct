// Forscherin schräg von vorn (Blick nach rechts unten): eine Pose-Funktion, dazu Laufen und Ruhe.
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL, ik, squashKnee, bone } = require('./rig.cjs');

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
  return bone(hip, knee, 5.2, 5, skin) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="2.5" fill="${skin}"/>` +
    bone(knee, ankle, 5, 4.6, skin) +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)})">` +
    `<rect x="-3" y="-3" width="6" height="3.5" fill="${sock}"/>` + shoe(false, sole === C.cream) + '</g>';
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
  return bone(at(4), hand, 5, 4.6, skin) +
    `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="2.5" fill="${skin}"/>` +
    bone(at(-1), at(8.5), 6, 5.6, sleeveCol);
}

// Vorderer Arm zum Ohr (Lauschen beim Aufnehmen): Ellbogen nach außen, gewölbte Hand hinter dem Ohr.
// Wird nach dem Kopf gezeichnet, damit die Hand vor dem Kopfrand liegt; k = 0 (unten) … 1 (am Ohr)
function earArm(k, shoulder, sleeveCol, skin) {
  const down = [shoulder[0] - 1.5, shoulder[1] + 19];
  const up = [-15.8, -80.5];
  const hand = [down[0] + (up[0] - down[0]) * k, down[1] + (up[1] - down[1]) * k];
  const elbow = ik(shoulder, hand, 10, 10.5, -1);
  const sl = [shoulder[0] + (elbow[0] - shoulder[0]) * 0.8, shoulder[1] + (elbow[1] - shoulder[1]) * 0.8];
  return bone(shoulder, elbow, 5, 4.8, skin) + `<circle cx="${f(elbow[0])}" cy="${f(elbow[1])}" r="2.4" fill="${skin}"/>` +
    bone(elbow, hand, 4.8, 4.4, skin) + bone([shoulder[0], shoulder[1] - 1], sl, 6, 5.6, sleeveCol) +
    `<g transform="translate(${f(hand[0])} ${f(hand[1])}) rotate(${f(-20 * k)}) scale(1.3)">` +
    `<path d="M-1.5 -4.6 C2.8 -4.4 4.4 -1 4 2.6 C3 4.6 0.4 5 -1.5 4.4 C0.6 2.6 0.8 -2 -1.5 -4.6 Z" fill="${skin}"/>` +
    `<path d="M-1.5 -4.6 C-3.2 -2 -3.2 2 -1.5 4.4 C0.6 2.6 0.8 -2 -1.5 -4.6 Z" fill="${C.skinD}"/></g>`;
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
  const elbow = ik(shoulder, hand, 10, 10.5, bend);
  const sl = [shoulder[0] + (elbow[0] - shoulder[0]) * 0.8, shoulder[1] + (elbow[1] - shoulder[1]) * 0.8];
  return bone(shoulder, elbow, 5, 4.8, skin) + `<circle cx="${f(elbow[0])}" cy="${f(elbow[1])}" r="2.4" fill="${skin}"/>` +
    bone(elbow, hand, 4.8, 4.4, skin) + bone([shoulder[0], shoulder[1] - 1], sl, 6, 5.6, sleeveCol) +
    `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="2.9" fill="${skin}"/>`;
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

// o: bob, roll, near/far (Fußzustand), armNear/armFar, tail, ant, headRot, look, blink, glow, ear (0..1: Hand am Ohr),
// tool: { a, dirt } Handschaufel in der hinteren (vorn liegenden) Hand,
// grip: { near, far, bendN, bendF } Hände an festen Punkten (Körper-Koordinaten), rod: Blasenangel (siehe rod())
function pose(o) {
  const lx = o.look || 0;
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
  ${leg(o.far, [4.5, -31.5 + o.bob], [4.5, -9], C.skinD, C.creamD, C.creamD, legLen(-31.5, [4.5, -9]))}
  ${leg(o.near, [-4.5, -29 + o.bob], [-4.5, -7], C.skin, C.cream, C.cream, legLen(-29, [-4.5, -7]))}
  <g transform="translate(0 ${f(o.bob)}) rotate(${f(o.roll)} 0 -30)">
    ${o.grip && o.grip.far ? armTo([12.6, -61.5], o.grip.far, C.tealD, C.skinD, o.grip.bendF ?? 1) : arm(o.armFar, [12.6, -61.5], C.tealD, C.skinD)}${o.tool ? trowel(arm.last, o.tool.a, o.tool.dirt) : ''}
    <path d="M-9.5 -38 L9.5 -38 L10 -22 L1 -22 L0 -28 L-1 -22 L-10 -22 Z" fill="${C.shorts}"/>
    <path d="M-10.3 -25 L-0.8 -25 L-1 -21.5 L-10.5 -21.5 Z M0.8 -25 L10.2 -25 L10.4 -21.5 L1 -21.5 Z" fill="${C.shortsL}"/>
    <path d="M-10 -63 L10 -63 L11 -37 L-11 -37 Z" fill="${C.teal}"/>
    <path d="M-11 -63 L-2 -64 L-1 -36 L-11.5 -36 Z" fill="${C.ochre}"/>
    <path d="M3 -64 L11 -63 L11.5 -36 L2.5 -36 Z" fill="${C.ochreD}"/>
    <path d="M-9.5 -49 L-3 -49 L-3 -43 L-9.5 -43 Z" fill="${C.ochreD}"/>
    <path d="M4.5 -49 L10 -49 L10 -43 L4.5 -43 Z" fill="#B07F2A"/>
    <path d="M-9 -63.5 L-6 -63.8 L-5 -46 L-8 -46 Z" fill="${C.coralD}"/>
    ${o.rod && !o.rodFront ? rod(o.rod) : ''}${o.ear ? '' : o.grip && o.grip.near ? armTo([-12.8, -61.5], o.grip.near, C.teal, C.skin, o.grip.bendN ?? 1) : arm(o.armNear, [-12.8, -61.5], C.teal, C.skin)}${(HAND.near = o.ear || o.grip ? null : bodyPt(arm.last, o)) ? '' : ''}${o.rod && o.rodFront ? rod(o.rod) : ''}${(ROD.tip = o.rod ? bodyPt(rod.lastTip, o) : null) ? '' : ''}
    <rect x="-3" y="-69" width="6" height="7" fill="${C.skinD}"/>
    <g transform="rotate(${f(o.headRot)} 0 -67)">
      <g transform="rotate(${f(o.tail)} -11 -90)">
        <path d="M-9 -93 C-17 -96 -25 -91 -26 -82 C-27 -74 -24 -66 -19 -58 C-18.5 -62 -17.5 -66 -17 -70 C-16 -78 -14 -85 -8 -88 Z" fill="${C.hair}"/>
        <path d="M-12 -88 C-16 -84 -18 -76 -19 -58 C-17 -64 -15.5 -72 -14 -78 C-13 -82 -11 -86 -8 -88 Z" fill="${C.hairD}"/>
      </g>
      <circle cx="1" cy="-80" r="14" fill="${C.skin}"/>
      <path d="M-14 -78 L-15 -88 L-11 -94 L-4 -97 L4 -97 L11 -94 L15.5 -88 L16 -79 C12 -82 6 -85 0 -90 C-3 -87 -6 -85.5 -9 -85 L-10 -77 L-13 -74 Z" fill="${C.hair}"/>
      <path d="M-14 -79 L-15 -88 L-11 -94 L-9 -86 L-10 -77 L-13 -75 Z" fill="${C.hairD}"/>
      <ellipse cx="-9" cy="-78" rx="3" ry="4" fill="${C.skinD}"/>
      <path d="M-15.5 -92.5 L-12.8 -93.5 L-11.2 -88.3 L-13.9 -87.4 Z" fill="${C.coral}"/>
      <path d="M-14.5 -88 L15.5 -90" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="4.5" cy="-90.5" r="4.2" fill="${C.ink}"/>
      <circle cx="4.5" cy="-90.5" r="2.8" fill="${C.lens}"/>
      <ellipse cx="12" cy="-90.5" rx="3" ry="3.8" fill="${C.ink}"/>
      <ellipse cx="12" cy="-90.5" rx="1.9" ry="2.6" fill="${C.lens}"/>
      <circle cx="3.6" cy="-91.5" r="0.9" fill="${C.cream}"/>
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
  return bone(hip, knee, 5.2, 5, skin) + `<circle cx="${f(knee[0])}" cy="${f(knee[1])}" r="2.5" fill="${skin}"/>` +
    bone(knee, ankle, 5, 4.6, skin) +
    `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(c.tilt)})">` +
    `<rect x="-3" y="-3" width="6" height="3.5" fill="${sock}"/>` + shoe(true, sole === C.cream) + '</g>';
}
// Arm von hinten: "vorn" ist jetzt oben links
const FWD_B = [-0.62, -0.3];
function armB(fwd, shoulder, sleeveCol, skin) {
  const th = (24 * Math.PI / 180) * fwd, L = 19.5;
  const dx = Math.sin(th) * FWD_B[0], dy = Math.cos(th) + Math.sin(th) * FWD_B[1];
  const at = (k) => [shoulder[0] + dx * k, shoulder[1] + dy * k];
  const hand = at(L);
  armB.last = hand;
  return bone(at(4), hand, 5, 4.6, skin) +
    `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="2.5" fill="${skin}"/>` +
    bone(at(-1), at(8.5), 6, 5.6, sleeveCol);
}
// o: bob, roll, near/far, armNear/armFar, tail, ant, headRot, glow
function poseBack(o) {
  const glow = o.glow || 0;
  HAND.shoulder = bodyPt([-12, -63.5], o);          // Sitzplatz des Robo-Papageis (linke Schulter)
  return `
  <ellipse cx="0" cy="0" rx="16" ry="5.1" fill="${C.ink}" opacity="0.16"/>
  ${legB(o.far, [4.5, -31.5 + o.bob], [4.5, -9], C.skinD, C.creamD, C.creamD, legLen(-31.5, [4.5, -9]))}
  ${legB(o.near, [-4.5, -29 + o.bob], [-4.5, -7], C.skin, C.cream, C.cream, legLen(-29, [-4.5, -7]))}
  <g transform="translate(0 ${f(o.bob)}) rotate(${f(o.roll)} 0 -30)">
    ${armB(o.armFar, [12.6, -61.5], C.tealD, C.skinD)}${o.rod ? rod(o.rod) : ''}${(ROD.tip = o.rod ? bodyPt(rod.lastTip, o) : null) ? '' : ''}
    <path d="M-9.5 -38 L9.5 -38 L10 -22 L1 -22 L0 -27 L-1 -22 L-10 -22 Z" fill="${C.shorts}"/>
    <path d="M-10.3 -25 L-0.8 -25 L-1 -21.5 L-10.5 -21.5 Z M0.8 -25 L10.2 -25 L10.4 -21.5 L1 -21.5 Z" fill="${C.shortsL}"/>
    <path d="M-11 -63 L0 -64 L0 -36 L-11.5 -36 Z" fill="${C.ochre}"/>
    <path d="M0 -64 L11 -63 L11.5 -36 L0 -36 Z" fill="${C.ochreD}"/>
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
    ${o.grip ? armTo([-12.6, -61.5], o.grip.near, C.teal, C.skin, o.grip.bendN ?? -1) : armB(o.armNear, [-12.6, -61.5], C.teal, C.skin)}${(HAND.near = o.grip ? null : bodyPt(armB.last, o)) ? '' : ''}
    <rect x="-3" y="-69" width="6" height="7" fill="${C.skinD}"/>
    <g transform="rotate(${f(o.headRot)} 0 -67)">
      <circle cx="1" cy="-80" r="14" fill="${C.skin}"/>
      <path d="M-12.16 -84.79 A14 14 0 1 1 8 -67.88 L3 -68 C-2 -69.5 -6 -72.5 -6.8 -78.5 C-7.3 -83 -9 -85.3 -12.16 -84.79 Z" fill="${C.hair}"/>
      <path d="M7 -92.6 A14 14 0 0 1 8 -67.88 L6 -68.5 C11 -73 12 -86 7 -92.6 Z" fill="${C.hairD}"/>
      <ellipse cx="-7.4" cy="-78" rx="2.9" ry="4" fill="${C.skin}"/>
      <ellipse cx="-7" cy="-77.8" rx="1.3" ry="2.2" fill="${C.skinD}"/>
      <path d="M-10.4 -88.2 Q2.5 -93 14.1 -84.6" fill="none" stroke="${C.ink}" stroke-width="2"/>
      <g transform="rotate(34 -10.6 -88.4)">
        <ellipse cx="-10.6" cy="-88.4" rx="1.5" ry="3.4" fill="${C.ink}"/>
        <ellipse cx="-11.1" cy="-88.4" rx="0.7" ry="2.3" fill="${C.lens}"/>
      </g>
      <g transform="rotate(${f(o.tail)} 5.5 -87)">
        <path d="M2.2 -87.5 C-1.5 -80 -2.5 -70 -0.5 -61 C0.5 -57 2 -54 3.5 -51 C5 -55 7.5 -58 8.5 -60 C10.5 -70 10.2 -80 9 -87.5 Z" fill="${C.hair}"/>
        <path d="M6.2 -87.5 C7.6 -79 7.8 -68 6 -56.5 C7.5 -58 8 -59 8.5 -60 C10.5 -70 10.2 -80 9 -87.5 Z" fill="${C.hairD}"/>
      </g>
      <path d="M2.8 -90.5 L8.2 -90 L8 -86.4 L3 -86.8 Z" fill="${C.coral}"/>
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
const FISH_CELL = { CW: 150, CH: 150, FX: 75, FY: 135 };

module.exports = { SHOES, shoeLayer, HAND, ROD, pose, walk, idle, listen, record, reach, dig, poseBack, walkBack, idleBack, TRAVEL, DIR, DIR_B,
  fishWait, fishWaitBack, fishCast, fishCastBack, fishBite, fishBiteBack, fishReel, fishReelBack,
  CELL: { CW: 90, CH: 120, FX: 50, FY: 110 }, CELLS: { dig: { CW: 110, CH: 120, FX: 50, FY: 110 },
    fishWait: FISH_CELL, fishWaitBack: FISH_CELL, fishCast: FISH_CELL, fishCastBack: FISH_CELL, fishBite: FISH_CELL, fishBiteBack: FISH_CELL, fishReel: FISH_CELL, fishReelBack: FISH_CELL } };
