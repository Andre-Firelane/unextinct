// Kakadu (Australien, Störenfried, plan.md 6f; src/cockatoo.js): Entwürfe A–D als Standbilder. Seitlich, Kopf links,
// Fußpunkt (0,0) auf dem Ast. Aufrecht sitzender Papagei mit großem Kopf, kräftigem Hakenschnabel, kurzem, breitem Schwanz
// und einer Haube aus langen Federn, die er anlegt (crest 0) oder als Fächer aufstellt (crest 1, Warnung und Alarm).
// Gewählt: A (Andre, 23. Dezember 2026); Bewegungen unten (ANIMS), im Spiel src/cockatoo.js.
const f = (v) => +(+v).toFixed(2);
const INK = '#2C3A44';

// body/bodyL Gefieder, wing/wingD Flügel, under Unterseite von Flügel und Schwanz, face Gesicht, breast Brust,
// crest/crestL Haube, beak/beakD Schnabel, ring nackter Augenring, leg; R Kopfradius, eye Augenradius, round Körper,
// crestN Federn, crestL_ Federlänge, tailBand Band am Schwanz
const VARIANTS = {
  A: { label: 'A  Gelbhaubenkakadu, naturnah: weiß, gelbe Haube, dunkler Schnabel, blasser Augenring',
    body: '#F4F1EA', bodyL: '#FFFFFF', wing: '#E8E3D8', wingD: '#CFC8B8', under: '#F2DE8A', face: '#F8F6F0', breast: '#F4F1EA',
    crest: '#F2C230', crestL: '#F8DA6A', beak: '#3C3F46', beakD: '#26282E', ring: '#DCE6EE', leg: '#6E6A66',
    R: 6.4, eye: 1.2, round: 1, crestN: 5, crestL_: 1, tailBand: null },
  B: { label: 'B  knuffig: rund, großer Kopf, große Augen, kurze gelbe Haube, die immer ein wenig absteht',
    body: '#F6F3EC', bodyL: '#FFFFFF', wing: '#EAE5DA', wingD: '#D2CBBC', under: '#F4E296', face: '#FAF8F2', breast: '#F6F3EC',
    crest: '#F4C832', crestL: '#FADE72', beak: '#44474E', beakD: '#2C2E34', ring: '#E2ECF2', leg: '#76716C',
    R: 8, eye: 1.9, round: 1.15, crestN: 4, crestL_: 0.7, tailBand: null, crestMin: 0.3 },
  C: { label: 'C  Rosakakadu (Galah): rosa Gesicht und Brust, grauer Rücken, blassrosa Haube, heller Schnabel',
    body: '#9AA0A6', bodyL: '#B4BAC0', wing: '#8A9096', wingD: '#6E747A', under: '#B8BEC4', face: '#E58AA2', breast: '#E07C96',
    crest: '#F6D4DC', crestL: '#FFFFFF', cap: '#F2C6D0', beak: '#E9E2D6', beakD: '#C9C0B2', ring: '#E8A0A8', leg: '#7A7470',
    R: 6.2, eye: 1.2, round: 1, crestN: 4, crestL_: 0.7, tailBand: null },
  D: { label: 'D  Rabenkakadu: schwarz, rotes Band im Schwanz, kurze runde Haube, heller Schnabel',
    body: '#2E3036', bodyL: '#40434A', wing: '#26282D', wingD: '#18191D', under: '#2A2C31', face: '#34363C', breast: '#2E3036',
    crest: '#3A3C42', crestL: '#4A4D54', beak: '#B9B3A8', beakD: '#8E887E', ring: '#4A4D54', leg: '#5E5A56',
    R: 6.6, eye: 1.2, round: 1.05, crestN: 5, crestL_: 0.8, tailBand: '#D8432F' },
};
const VARIANT = { id: 'A' };   // gewählt: A Gelbhaubenkakadu (Andre, 23. Dezember 2026)
const V = () => VARIANTS[VARIANT.id];
const SIZE = 1.25;   // etwas größer als der Sittich (Kakadus sind kräftige Papageien)

// o: tilt (Grad, + = aufrecht), crest (0 angelegt .. 1 aufgestellt), beakOpen, blink, fly, wing (Grad), tail, puff, branch (Ast unter den Füßen)
function pose(o = {}) {
  const v = V();
  o = { tilt: 62, crest: 0, beakOpen: 0, wing: 0, tail: 0, puff: 0, head: 0, ...o };
  const rx = v.round * (1 + 0.06 * o.puff), ry = v.round * (1 + 0.14 * o.puff);
  const X = (x) => f(x * rx), Y = (y) => f(y * ry), R = v.R;
  const body = `M${X(-12)} 0 C${X(-12)} ${Y(-6)} ${X(-6)} ${Y(-8)} 0 ${Y(-7.5)} C${X(6)} ${Y(-7)} ${X(10)} ${Y(-3.5)} ${X(11)} 0 C${X(10)} ${Y(3.5)} ${X(4)} ${Y(6.5)} ${X(-2)} ${Y(6.5)} C${X(-8)} ${Y(6.5)} ${X(-12)} ${Y(4.5)} ${X(-12)} 0 Z`;
  const breast = `M${X(-12)} 0 C${X(-12)} ${Y(4.5)} ${X(-8)} ${Y(6.5)} ${X(-2)} ${Y(6.5)} C${X(2)} ${Y(6.5)} ${X(4)} ${Y(5)} ${X(5)} ${Y(3.6)} C${X(0)} ${Y(1.6)} ${X(-6)} ${Y(-1)} ${X(-11)} ${Y(-4)} C${X(-11.8)} ${Y(-2)} ${X(-12)} ${Y(-1)} ${X(-12)} 0 Z`;
  const wingPath = (col, colD) => `<path d="M${X(-7)} ${Y(-5)} C${X(-2)} ${Y(-8.6)} ${X(5)} ${Y(-8)} ${X(10)} ${Y(-4.4)} L${X(16)} ${Y(-1.2)} L${X(10)} ${Y(0.6)} C${X(3)} ${Y(1.8)} ${X(-4)} ${Y(0.8)} ${X(-7)} ${Y(-5)} Z" fill="${col}"/>
    <path d="M${X(2)} ${Y(-2)} L${X(13)} ${Y(-1)} M${X(0)} ${Y(-0.4)} L${X(9.6)} ${Y(0.6)}" stroke="${colD}" stroke-width="0.7" stroke-linecap="round"/>`;
  const sh = [X(-5), Y(-5)];
  const nearWing = `<g transform="rotate(${f(o.wing)} ${sh[0]} ${sh[1]})">${wingPath(v.wing, v.wingD)}</g>`;
  const farWing = o.fly ? `<g transform="translate(1.5 -1.5) rotate(${f(o.wing * 0.85 - 12)} ${sh[0]} ${sh[1]})">${wingPath(v.wingD, v.wingD)}
    <path d="M${X(-5)} ${Y(-2)} C${X(2)} ${Y(-3)} ${X(9)} ${Y(-2)} ${X(14)} ${Y(-0.6)} L${X(9)} ${Y(0.4)} C${X(2)} ${Y(1)} ${X(-3)} ${Y(0)} ${X(-5)} ${Y(-2)} Z" fill="${v.under}" opacity="0.8"/></g>` : '';
  // Schwanz: kurz und breit, gerade abgeschnitten
  const tl = 12;
  const tail = `<g transform="rotate(${f(o.tail)} ${X(8)} ${Y(-1)})">
    <path d="M${X(7)} ${Y(-3.4)} L${f(X(9) + tl)} ${Y(-2.6)} L${f(X(9) + tl)} ${Y(2.8)} L${X(7)} ${Y(2.4)} Z" fill="${v.body}"/>
    <path d="M${X(8)} ${Y(0.2)} L${f(X(9) + tl)} ${Y(0.6)} L${f(X(9) + tl)} ${Y(2.8)} L${X(8)} ${Y(2.4)} Z" fill="${v.under}" opacity="0.85"/>
    ${v.tailBand ? `<path d="M${f(X(9) + tl * 0.35)} ${Y(-2.9)} L${f(X(9) + tl * 0.7)} ${Y(-2.75)} L${f(X(9) + tl * 0.7)} ${Y(2.7)} L${f(X(9) + tl * 0.35)} ${Y(2.6)} Z" fill="${v.tailBand}"/>` : ''}</g>`;
  // Haube: Federn, hinten am Kopf angesetzt; angelegt zeigen sie nach hinten, aufgestellt fächern sie nach oben und vorn
  const up = Math.max(o.crest, v.crestMin || 0);
  let crest = '';
  for (let i = 0; i < v.crestN; i++) {
    const k = v.crestN > 1 ? i / (v.crestN - 1) : 0;
    const bx = R * (0.55 - 0.45 * k), by = -R * (0.55 + 0.35 * k);
    const aDown = (165 - 12 * k) * Math.PI / 180, aUp = (62 + 52 * k) * Math.PI / 180;   // Winkel: 0 = nach links (vorn), 90 = hoch
    const a = aDown + (aUp - aDown) * up, L = R * v.crestL_ * (1.1 + 0.6 * k) * (0.75 + 0.85 * up);   // aufgestellt deutlich länger (Fächer)
    const tx = bx - Math.cos(a) * L, ty = by - Math.sin(a) * L, wd = 1.3 + 1.3 * up, nx = Math.sin(a) * wd, ny = -Math.cos(a) * wd;   // aufgestellt breitere Federn (Fächer)
    const cx = (bx + tx) / 2 - Math.sin(a) * 1.6 * (1 - up), cy = (by + ty) / 2 + Math.cos(a) * 1.6 * (1 - up);
    crest += `<path d="M${f(bx - nx)} ${f(by - ny)} Q${f(cx)} ${f(cy)} ${f(tx)} ${f(ty)} Q${f(cx + nx * 0.4)} ${f(cy + ny * 0.4)} ${f(bx + nx)} ${f(by + ny)} Z" fill="${i % 2 ? v.crestL : v.crest}"/>`;
  }
  const ex = -R * 0.28, ey = -R * 0.12;
  const eye = o.blink
    ? `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(v.eye + 1)}" fill="${v.ring}"/><path d="M${f(ex - 1.5)} ${f(ey)} Q${f(ex)} ${f(ey + 1)} ${f(ex + 1.5)} ${f(ey)}" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linecap="round"/>`
    : `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(v.eye + 1)}" fill="${v.ring}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="${f(v.eye)}" fill="${INK}"/><circle cx="${f(ex - v.eye * 0.35)}" cy="${f(ey - v.eye * 0.4)}" r="${f(Math.max(0.35, v.eye * 0.32))}" fill="#F7EEDC"/>`;
  // kräftiger Hakenschnabel
  const beak = `<g transform="translate(${f(-R * 0.86)} ${f(R * 0.12)})">
    <g transform="rotate(${f(-o.beakOpen)} 0 1)"><path d="M0.4 1 C-1.2 1 -2.4 1.8 -2.4 3.2 C-1.2 3.6 0 3.2 0.8 2.2 Z" fill="${v.beakD}"/></g>
    <path d="M0.8 -2.4 C-2.2 -2.6 -4.2 -0.8 -4.2 1.8 C-4.2 3 -3.6 3.8 -2.8 4 C-3 2.8 -2.4 1.6 -0.8 1.4 L1 1.4 Z" fill="${v.beak}"/></g>`;
  const head = `<g transform="translate(${X(-11.6)} ${Y(-6.2)}) rotate(${f(o.head - o.tilt + 20)})">
    ${crest}
    <circle cx="0" cy="0" r="${f(R)}" fill="${v.face}"/>
    <path d="M${f(-R * 0.3)} ${f(-R * 0.95)} A${f(R)} ${f(R)} 0 0 1 ${f(R * 0.95)} ${f(R * 0.3)} C${f(R * 0.4)} ${f(-R * 0.1)} ${f(0)} ${f(-R * 0.5)} ${f(-R * 0.3)} ${f(-R * 0.95)} Z" fill="${v.cap || v.body}" opacity="${v.cap ? 0.9 : 0.55}"/>
    ${beak}${eye}</g>`;
  const hipY = -7;
  const leg = (x0) => `<path d="M${f(x0 - 1)} ${f(hipY + 2)} L${f(x0 + 1)} ${f(hipY + 2)} L${f(x0 + 0.8)} -0.6 L${f(x0 - 0.8)} -0.6 Z" fill="${v.leg}"/>
    <path d="M${f(x0)} -0.4 L${f(x0 - 2.6)} 0.4 M${f(x0)} -0.4 L${f(x0 + 2.4)} 0.4" stroke="${v.leg}" stroke-width="1.1" stroke-linecap="round"/>`;
  const branch = o.branch ? `<path d="M-22 1.2 C-8 -0.4 8 0.4 26 2.6 L26 4.6 C8 2.6 -8 2 -22 3.4 Z" fill="#B49A82"/><path d="M-6 0.8 L-12 -5" stroke="#B49A82" stroke-width="1.6" stroke-linecap="round"/>` : '';
  return `<g>${branch}
    ${o.fly ? '' : leg(2) + leg(-1.2)}
    <g transform="translate(0 ${f(hipY)}) rotate(${f(o.tilt)})">
      ${farWing}${tail}
      <path d="${body}" fill="${v.body}"/>
      <path d="${breast}" fill="${v.breast}"/>
      ${nearWing}
      ${head}
    </g></g>`;
}

const POSES = {
  sit: () => pose({ branch: true }),
  wary: () => pose({ branch: true, crest: 1, tilt: 70, head: 6, puff: 0.3 }),
  screech: () => pose({ fly: true, tilt: 25, crest: 1, beakOpen: 26, wing: -95, tail: 6, head: 18 }),
  fly: () => pose({ fly: true, tilt: 14, crest: 0.4, wing: -40, tail: 4 }),
  sleep: () => pose({ branch: true, blink: true, puff: 1, tilt: 52, head: -14 }),
};

// ---------- Bewegungen (Entwurf A, im Spiel SIZE-fach; kein Ast: sie sitzen in der Krone) ----------
const TAU = Math.PI * 2;
const bump = (p, a, b) => (p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a)));
const ramp = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const blinkAt = (p, ...at) => at.some((a) => p > a && p < a + 0.035);
const S_ = (o) => `<g transform="scale(${SIZE})">${pose(o)}</g>`;
// Sitzen (48): wippt leicht, schaut einmal hoch und einmal zur Seite, blinzelt, die Haube zuckt kurz
const sit = (p) => S_({ tilt: 62 + 1.5 * Math.sin(TAU * p * 2), head: 10 * bump(p, 0.18, 0.42) - 8 * bump(p, 0.6, 0.78), crest: 0.25 * bump(p, 0.86, 0.96),
  tail: 2 * Math.sin(TAU * p * 2), blink: blinkAt(p, 0.08, 0.52) });
// Spähen (12, einmal, letztes Bild bleibt): richtet sich auf, Haube als Fächer hoch, plustert sich ein wenig
const wary = (p) => { const u = ramp(p, 0, 0.7); return S_({ tilt: 62 + 8 * u, head: 6 * u, crest: u, puff: 0.3 * u }); };
// Kreischen im Auffliegen (24): Flügel schlagen, Schnabel auf und zu, Haube ganz oben
const screech = (p) => { const w = Math.sin(TAU * p * 2); return S_({ fly: true, tilt: 25 + 4 * w, crest: 1, beakOpen: 14 + 14 * Math.max(0, Math.sin(TAU * p * 3)), wing: -60 - 45 * w, tail: 6, head: 16 }); };
// Fliegen (12): ruhiger Flügelschlag, Haube halb angelegt
const fly = (p) => { const w = Math.sin(TAU * p); return S_({ fly: true, tilt: 14 + 3 * w, crest: 0.35, wing: -45 - 45 * w, tail: 4 + 2 * w }); };
// Schlafen (48): aufgeplustert, Kopf eingezogen, atmet
const sleep = (p) => S_({ blink: true, puff: 0.9 + 0.1 * Math.sin(TAU * p), tilt: 52, head: -14 });
const ANIMS = { sit, wary, screech, fly, sleep };
const N = { sit: 48, wary: 12, screech: 24, fly: 12, sleep: 48 };
const CELL = { CW: 96, CH: 104, FX: 44, FY: 74 };

module.exports = { VARIANTS, VARIANT, SIZE, pose, POSES, ...ANIMS, ANIMS, N, CELL, TRAVEL: 0 };
