// Riesenlemur (Madagaskar, ausgestorben vor rund 1000 Jahren). Im Spiel groß, kuschelig, langsam: sitzt hoch im Baum,
// Krach holt ihn herunter, am Boden läuft er auf allen vieren, den Ringelschwanz hoch (wie ein Katta).
// Seitlich gesehen, Blick nach links (wie Dodo, Schildkröte, Skink, Makak), Fußpunkt (0,0). Eine Pose-Funktion für alles;
// die vier Entwürfe sind nur Einstellungen (VARIANTS), VARIANT wählt den fürs Spiel (siehe lemur-varianten.cjs).
const { C } = require('./chars.cjs');
const { TAU, f, bump, ik, bone } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Sifaka-Riese: cremeweiß, dunkles Gesicht, rotbraune Kappe und Schenkel',
    fur: '#EDE3CF', furD: '#CFC2A8', furL: '#FAF4E6', belly: '#F7F0E0', limbC: '#A65A3C', limbD: '#86452D',
    headC: '#EDE3CF', face: '#3E3530', snout: '#3E3530', cap: '#8E4A33', iris: '#E7A93A', ear: 'hidden',
    tailC: '#E6DBC4', tailD: '#CFC2A8', ring: null, ruff: null, mask: null, snoutL: 4, head: 1, eye: 2.3, tail: 1.1, bulk: 1 },
  B: { label: 'Koala-Lemur (Megaladapis): graubraun, lange Schnauze, runde Ohren, kurzer Schwanz',
    fur: '#9C8F7C', furD: '#7D7160', furL: '#B5A994', belly: '#CFC4AE', limbC: '#8A7E6B', limbD: '#6E6352',
    headC: '#9C8F7C', face: '#B5A994', snout: '#7D7160', cap: null, iris: '#C98A3A', ear: 'round',
    tailC: '#8A7E6B', tailD: '#6E6352', ring: null, ruff: null, mask: null, snoutL: 9, head: 1.1, eye: 1.9, tail: 0.45, bulk: 1.15 },
  C: { label: 'Katta-Riese: grau, weißes Gesicht mit dunklen Augenflecken, geringelter Schwanz',
    fur: '#A7A29A', furD: '#86817A', furL: '#C3BEB5', belly: '#ECE6DA', limbC: '#9A958D', limbD: '#7C7770',
    headC: '#9A958D', face: '#F2EEE6', snout: '#F2EEE6', cap: null, iris: '#EE9A2E', ear: 'pointy',
    tailC: '#F2EEE6', tailD: '#2F2B28', ring: true, ruff: null, mask: '#3B3532', snoutL: 6, head: 1, eye: 2.3, tail: 1.2, bulk: 0.95 },
  D: { label: 'Vari-Riese: schwarz-weiß, dicke Halskrause, gelbe Augen',
    fur: '#F1ECE2', furD: '#D6CFC2', furL: '#FBF8F1', belly: '#F6F2EA', limbC: '#2F2B2A', limbD: '#1F1C1B',
    headC: '#2F2B2A', face: '#2F2B2A', snout: '#2F2B2A', cap: null, iris: '#F2C94C', ear: 'tuft',
    tailC: '#2F2B2A', tailD: '#1F1C1B', ring: null, ruff: '#F1ECE2', mask: null, snoutL: 5, head: 1.05, eye: 2.1, tail: 1.05, bulk: 1.05 },
};
const VARIANT = { id: 'C' };   // gewählt 3. Dezember 2026: Katta-Riese, ohne Mundlinie
const SIZE = 0.9;   // Riesenlemur: groß für einen Lemur, aber deutlich kleiner als die Forscherin
// Aussehen seltener Varianten (siehe lemur-varianten-selten.cjs): überschreibt Werte der gewählten Gestalt C
// (Farben, ear, ruff, cap, mask, ring, snoutL, head, eye, tail, bulk); dazu tuftK (Größe der Ohrpinsel), tuftC (ihre Farbe)
const LOOK = {};
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
const V = () => ({ ...VARIANTS[VARIANT.id], ...LOOK });
// Varianten im Spiel (plan.md 5.9, gewählt 4. Dezember 2026, Entwürfe in lemur-varianten-selten.cjs). Wie beim Dodo.
const RARE = {
  S1: { tier: 'rare', name: { en: 'collared lemur', de: 'Halskrausen-Lemur' }, say: { en: 'a collared lemur', de: 'ein Halskrausen-Lemur' },
    look: { ruff: '#F2EEE6', fur: '#A8977F', furD: '#887862', furL: '#C2B29A', limbC: '#9A8A72', limbD: '#7A6C58', headC: '#9A8A72' } },
  S2: { tier: 'rare', name: { en: 'tufted lemur', de: 'Pinselohr-Lemur' }, say: { en: 'a tufted lemur', de: 'ein Pinselohr-Lemur' },
    look: { ear: 'tuft', tuftK: 1.6, tuftC: '#5E4232', fur: '#A0785A', furD: '#7E5C44', furL: '#BC9476', limbC: '#8E6A50', limbD: '#6E503C', headC: '#8E6A50' } },
  E1: { tier: 'epic', name: { en: 'blue-eyed lemur', de: 'Blauaugen-Lemur' }, say: { en: 'a blue-eyed lemur', de: 'ein Blauaugen-Lemur' },
    look: { ear: 'tuft', ruff: null, fur: '#3A3634', furD: '#2A2624', furL: '#4E4A46', belly: '#5A5450', limbC: '#33302E', limbD: '#24211F',
      headC: '#33302E', face: '#3A3634', snout: '#2A2624', mask: null, iris: '#5AA8E0', tailC: '#3A3634', tailD: '#2A2624', ring: false } },
  E3: { tier: 'epic', name: { en: 'golden lemur', de: 'Gold-Lemur' }, say: { en: 'a golden lemur', de: 'ein Gold-Lemur' },
    look: { cap: '#E8862E', fur: '#D9A04A', furD: '#B47E34', furL: '#ECBE6E', belly: '#F4DCA8', limbC: '#C88E3C', limbD: '#A0702A', headC: '#C88E3C',
      face: '#F4DCA8', snout: '#E8C890', mask: '#6A4A2A', tailC: '#F4DCA8', tailD: '#8A5A24' } },
};

// Kopf, Ursprung am Hals; Blick nach links. o: rot, eye ('open'|'closed'|'happy'), mouth (0..1)
function head(o) {
  const v = V(), e = o.eye || 'open', m = o.mouth || 0, sl = v.snoutL;
  let s = '';
  if (v.ruff) {   // Halskrause: zackiger Kranz hinter dem Kopf
    let d = '';
    for (let i = 0; i <= 16; i++) {
      const a = -Math.PI * 0.95 + i * (Math.PI * 1.55) / 16, r = i % 2 ? 12.5 : 15.5;
      d += `${i ? 'L' : 'M'}${f(2 + Math.cos(a) * r)} ${f(-9 + Math.sin(a) * r)} `;
    }
    s += `<path d="${d}Z" fill="${v.ruff}"/>`;
  }
  if (v.ear === 'round') s += `<circle cx="4" cy="-18.5" r="3.6" fill="${v.furD}"/><circle cx="3.6" cy="-18.3" r="2" fill="${v.face}"/>`;
  if (v.ear === 'pointy') s += `<path d="M1.5 -16 L5 -23.5 L8 -15 Z" fill="${v.furD}"/><path d="M3 -16.5 L5 -21 L6.6 -16 Z" fill="${v.face}"/>`;
  if (v.ear === 'tuft') s += `<path transform="translate(4 -15) scale(${v.tuftK || 1}) translate(-4 15)" d="M0 -15 L2 -24 L4.5 -19.5 L6.5 -24.5 L8.5 -14 Z" fill="${v.tuftC || v.ruff || v.furL}"/>`;
  s += `<circle cx="0" cy="-11" r="9" fill="${v.headC}"/>`;                                           // Schädel
  // Rückansicht: nur Hinterkopf mit Ohren, vorn schaut ein Stück Schnauze heraus
  if (o.back) return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head * 1.3)})">${s.replace(`<circle cx="0" cy="-11" r="9" fill="${v.headC}"/>`, `<path d="M-6 -12 L-${f(7 + sl)} -9.6 L-${f(6 + sl)} -7 L-4 -5 Z" fill="${v.face}"/><circle cx="0" cy="-11" r="9" fill="${v.headC}"/>`)}<path d="M-3 -4 C0 -3 4 -4 6 -7" fill="none" stroke="${v.furD}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  if (v.cap) s += `<path d="M-7.5 -16 C-5 -21 4 -21.5 8 -15 C8.8 -13 8.8 -11 8 -9.5 C5 -13 -1 -15.5 -7.5 -16 Z" fill="${v.cap}"/>`;
  // Gesichtsfeld (Maske über Augen und Schnauze)
  s += `<path d="M-1 -18 C-5 -18 -8 -15.5 -9 -12 L-${f(7 + sl)} -9.6 C-${f(8.5 + sl)} -8.6 -${f(8 + sl)} -6.4 -${f(6 + sl)} -6 L-4 -3.2 C-1.5 -3 0.5 -5 0.5 -8 C0.5 -12 1 -16 -1 -18 Z" fill="${v.face}"/>`;
  s += `<path d="M-5 -14 L-${f(7 + sl)} -9.6 C-${f(8.5 + sl)} -8.6 -${f(8 + sl)} -6.4 -${f(6 + sl)} -6 L-3 -4.5 Z" fill="${v.snout}"/>`;   // Schnauze
  s += `<ellipse cx="-${f(7.6 + sl)}" cy="-8.4" rx="1.6" ry="1.3" fill="${C.ink}"/>`;                    // Nase
  if (m > 0.05) s += `<path d="M-${f(6.5 + sl)} -6.4 L-3.5 -5 L-${f(5 + sl)} ${f(-4.5 + 2 * m)} Z" fill="#7A3E36"/>`;
  // geschlossen: kein Mund (niedlicher, Andre 3. Dezember 2026)
  const ex = -4.2, ey = -12.2, r = v.eye;
  if (v.mask) s += `<ellipse cx="${f(ex + 0.3)}" cy="${f(ey + 0.3)}" rx="${f(r * 1.9)}" ry="${f(r * 1.6)}" transform="rotate(-20 ${ex} ${ey})" fill="${v.mask}"/>`;
  if (e === 'closed') s += `<path d="M${f(ex - r)} ${ey} Q${ex} ${f(ey + r * 0.8)} ${f(ex + r)} ${ey}" fill="none" stroke="${v.mask || v.face === C.ink ? '#F7EEDC' : C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else if (e === 'happy') s += `<path d="M${f(ex - r)} ${f(ey + 0.5)} Q${ex} ${f(ey - r)} ${f(ex + r)} ${f(ey + 0.5)}" fill="none" stroke="${v.mask ? '#F7EEDC' : C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  else s += `<circle cx="${ex}" cy="${ey}" r="${f(r)}" fill="${v.iris}"/><circle cx="${f(ex - 0.2)}" cy="${ey}" r="${f(r * 0.48)}" fill="${C.ink}"/>` +
    `<circle cx="${f(ex - r * 0.4)}" cy="${f(ey - r * 0.4)}" r="${f(r * 0.28)}" fill="${C.cream}"/>` + `<circle class="eyeM" cx="${ex}" cy="${ey}" r="0" data-r="${f(r)}"/>`;   // eyeM: Augenmarke
  return `<g transform="rotate(${f(o.rot || 0)}) scale(${f(v.head * 1.3)})">${s}</g>`;
}

// Buschiger Schwanz ab der Hüfte: Richtung a (Grad, 0 = nach rechts, 90 = nach unten), Krümmung curl (Grad je Glied)
function tail(H, a, curl) {
  const v = V(), n = 14, L = 44 * v.tail / n;
  let p = H, ang = a * Math.PI / 180, s = '', pts = [H];
  for (let i = 0; i < n; i++) {
    ang += curl * (i / n) * Math.PI / 180;
    p = [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L];
    pts.push(p);
  }
  pts.forEach((q, i) => {
    if (!i) return;
    const P = pts[i - 1], w = (v.tail < 0.6 ? 6.5 : 7.5) - 1.5 * i / n;
    const col = v.ring ? (Math.floor(i / 1.5) % 2 ? v.tailD : v.tailC) : (i > n - 3 ? v.tailD : v.tailC);
    s += bone(P, q, w, w, col) + `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(w / 2)}" fill="${col}"/>`;
  });
  return s;
}

// Glied mit Gelenk: von A zum Ziel T, Hand/Fuß als Oval
function limb(A, T, l1, l2, bend, col, w, foot = 1) {
  const v = V();
  const J = ik(A, T, l1, l2, bend);
  return bone(A, J, w, w * 0.78, col) + `<circle cx="${f(J[0])}" cy="${f(J[1])}" r="${f(w * 0.4)}" fill="${col}"/>` +
    bone(J, T, w * 0.78, w * 0.55, col) + `<ellipse cx="${f(T[0] - 1)}" cy="${f(T[1])}" rx="${f(w * 0.62 * foot)}" ry="${f(w * 0.38)}" fill="${v.limbD}"/>`;
}

// o: H (Hüfte), S (Schulter), bob, legN/legF/armN/armF (Ziele), kneeB/elbowB, tailA/tailCurl, head {rot, eye, mouth}, shadow
function pose(o) {
  const v = V(), b = o.bob || 0, k = v.bulk;
  const up = (p) => [p[0], p[1] - b];
  const H = up(o.H), S = up(o.S);
  const dx = S[0] - H[0], dy = S[1] - H[1], l = Math.hypot(dx, dy), q = o.quad ? -1 : 1, n = [q * dy / l, -q * dx / l];   // n zeigt nach vorn (auf allen vieren: nach oben)
  const neck = [S[0] + dx / l * 7, S[1] + dy / l * 7];
  let s = o.shadow === false ? '' : `<ellipse cx="0" cy="0" rx="${f(20 * k)}" ry="5" fill="${C.ink}" opacity="0.16"/>`;
  s += tail(H, o.tailA, o.tailCurl || 0);
  s += limb(S, o.armF, 13, 13, o.elbowB ?? 1, v.limbD, 4.8) + limb(H, o.legF, 15, 15, o.kneeB ?? -1, v.limbD, 6.5, 1.5);
  s += bone(H, S, 27 * k, 21 * k, v.fur) + `<circle cx="${f(H[0])}" cy="${f(H[1])}" r="${f(13.5 * k)}" fill="${v.fur}"/><circle cx="${f(S[0])}" cy="${f(S[1])}" r="${f(10.5 * k)}" fill="${v.fur}"/>`;
  const mH = [H[0] - n[0] * 6 * k, H[1] - n[1] * 6 * k], mS = [S[0] - n[0] * 5 * k, S[1] - n[1] * 5 * k];
  if (!o.back) s += bone(mH, mS, 14 * k, 10 * k, v.belly);                               // heller Bauch vorn
  else s += bone(H, S, 12 * k, 9 * k, v.furL);                                          // Rücken: helle Mitte
  const tH = [H[0] + n[0] * 9 * k, H[1] + n[1] * 9 * k], tS = [S[0] + n[0] * 7 * k, S[1] + n[1] * 7 * k];
  s += bone(tH, tS, 6, 5, v.furD);                                                      // Schatten auf dem Rücken
  s += `<circle cx="${f(H[0] + 1)}" cy="${f(H[1] - 1)}" r="${f(11 * k)}" fill="${v.limbC}"/>`;   // Schenkel
  s += limb(H, o.legN, 15, 15, o.kneeB ?? -1, v.limbC, 7, 1.5);
  const hd = o.head || {};
  s += `<g transform="translate(${f(neck[0])} ${f(neck[1])})${o.turn ? ' scale(-1 1)' : ''}">${head({ ...hd, back: o.back })}</g>`;   // turn: schaut zurück
  s += limb(S, o.armN, 13, 13, o.elbowB ?? 1, v.limbC, 5.8);
  return `<g transform="scale(${o.back ? -SIZE : SIZE} ${SIZE})">${s}</g>`;
}

// ---------- Haltungen ----------
// Sitzen (am Boden oder auf einem Stumpf): aufrecht, Knie hoch, Hände auf den Knien, Schwanz liegt hinten am Boden
function sitP(p = 0, ground = true) {
  const br = Math.sin(TAU * p);
  return {
    H: [8, -12], S: [5, -36 - 0.6 * br], legN: [-9, 0], legF: [-4, -1], kneeB: -1, elbowB: -1,
    armN: [-12, -20], armF: [-8, -21], tailA: 80, tailCurl: -14, head: { rot: 4 * bump(p, 0.2, 0.6) }, shadow: ground,
  };
}
// Am Stamm klammern (Stamm links vom Körper): senkrecht, Hände und Füße greifen den Stamm, Kopf über die Schulter
function clingP(p = 0) {
  return {
    H: [8, -14], S: [6, -40], armN: [-6, -48], armF: [-4, -44], legN: [-5, -8], legF: [-3, -4], kneeB: 1, elbowB: 1,
    tailA: 92, tailCurl: 1, head: { rot: -8 }, shadow: false,
  };
}
// Tanz (Sprung seitwärts auf den Hinterbeinen): Arme hoch und seitlich, Schwanz als Gegengewicht nach oben
function danceP(p = 0.3) {
  const h = Math.sin(Math.PI * p) * 10;
  return {
    bob: h, H: [2, -28], S: [-1, -54], legN: [-4, -2], legF: [5, -3], kneeB: -1, elbowB: 1,
    armN: [-18, -66], armF: [12, -68], tailA: 40, tailCurl: -16, head: { rot: -4, eye: 'open' }, shadow: true,
  };
}

// ---------- Bewegungen (Variante C) ----------
const blink = (p, a) => (p > a && p < a + 0.035 ? 'closed' : 'open');
// Sitzen (48): atmet, schaut sich langsam um, Schwanzspitze zuckt, blinzelt
function idleO(p) {
  const br = Math.sin(TAU * p), look = 10 * bump(p, 0.15, 0.45) - 8 * bump(p, 0.6, 0.85);
  return {
    H: [8, -12], S: [5, -36 - 0.8 * br], legN: [-9, 0], legF: [-4, -1], kneeB: -1, elbowB: -1,
    armN: [-12, -20 - 0.4 * br], armF: [-8, -21 - 0.4 * br], tailA: 80, tailCurl: -14 + 5 * Math.sin(TAU * p * 2),
    head: { rot: look, eye: blink(p, 0.52) },
  };
}
// Geduckt und wachsam (48, auf dem niedrigen Platz): tief zusammengekauert, Kopf ruckt nach links und rechts
function wary(p) {
  const st = (a, b, v0, v1) => (p < a ? v0 : p > b ? v1 : v0 + (v1 - v0) * (p - a) / (b - a));
  const look = p < 0.5 ? st(0.05, 0.12, -6, 14) : st(0.55, 0.62, 14, -10);
  const br = Math.sin(TAU * p * 2);
  return {
    H: [9, -11], S: [3, -31 - 0.5 * br], legN: [-8, 0], legF: [-3, -1], kneeB: -1, elbowB: -1,
    armN: [-13, -10], armF: [-9, -11], tailA: 70, tailCurl: -26, head: { rot: look, eye: blink(p, 0.8) },
  };
}
// Am Stamm (48): klammert senkrecht (Ursprung = Stammmitte in Fußhöhe, Stamm hinter dem Körper), dreht den Kopf zum Betrachter
function clingO(p) {
  const br = Math.sin(TAU * p), look = 12 * bump(p, 0.3, 0.7);
  return {
    H: [15, -14], S: [13, -40 + 0.6 * br], armN: [3, -49], armF: [5, -45], legN: [4, -8], legF: [6, -4], kneeB: 1, elbowB: 1,
    tailA: 94, tailCurl: 2 * Math.sin(TAU * p), head: { rot: -6 + look, eye: blink(p, 0.2) }, shadow: false,
  };
}
// Klettern (12): hangelt sich am Stamm hinauf (rückwärts abgespielt hinunter); Hände und Füße greifen abwechselnd
function climbO(p) {
  const k = Math.sin(TAU * p), b = 2 * Math.abs(Math.cos(TAU * p));
  return {
    bob: b, H: [15, -14], S: [13, -40], armN: [3, -51 - 4 * k], armF: [5, -46 + 4 * k], legN: [4, -8 + 4 * k], legF: [6, -5 - 4 * k],
    kneeB: 1, elbowB: 1, tailA: 96, tailCurl: 6 * k, head: { rot: 14 }, shadow: false,
  };
}
// Laufen (12, ein Schritt-Zyklus): auf allen vieren wie ein Katta, Kreuzgang (rechts vorn mit links hinten),
// Rücken waagerecht, der geringelte Schwanz steht im Bogen nach oben; Kopf leicht gehoben
function walkO(p) {
  const A = 8, ph = TAU * p;
  const foot = (x0, q) => [x0 + A * Math.cos(ph + q), -4 * Math.max(0, Math.sin(ph + q))];
  const bob = 1.2 * Math.abs(Math.sin(ph));
  return {
    bob, quad: true, H: [15, -27], S: [-11, -26], armN: foot(-13, 0), legF: foot(14, 0), armF: foot(-9, Math.PI), legN: foot(18, Math.PI),
    kneeB: -1, elbowB: 1, tailA: -62 + 4 * Math.sin(ph), tailCurl: -26 + 4 * Math.cos(ph),
    head: { rot: 14 + 2 * Math.sin(ph * 2) }, shadow: true,
  };
}
// Sonnenbad (48): sitzt aufrecht, Arme weit ausgebreitet, Gesicht zur Sonne, Augen zu, wiegt sich leicht
function sun(p) {
  const sw = Math.sin(TAU * p);
  return {
    H: [8, -12], S: [7 + sw, -37], legN: [-10, 0], legF: [-4, -1], kneeB: -1, elbowB: 1,
    armN: [-18, -56 + sw], armF: [16, -58 - sw], tailA: 85, tailCurl: -10, head: { rot: 18 + 2 * sw, eye: 'closed' },
  };
}
// Rufen (24): richtet sich auf, Kopf hoch, Maul offen
function callO(p) {
  const e = p < 0.25 ? Math.sin(Math.PI / 2 * p / 0.25) : p < 0.7 ? 1 : Math.cos(Math.PI / 2 * (p - 0.7) / 0.3);
  return {
    bob: 2 * e, H: [8, -12], S: [5, -37], legN: [-9, 0], legF: [-4, -1], kneeB: -1, elbowB: -1,
    armN: [-12, -21], armF: [-8, -22], tailA: 80 - 20 * e, tailCurl: -14 - 6 * e,
    head: { rot: 22 * e, mouth: e * (0.7 + 0.3 * Math.sin(TAU * p * 5)) },
  };
}
// Freude beim Fang (24): zwei Hüpfer mit hochgerissenen Armen, Augen zugekniffen
function joyO(p) {
  const h = p < 0.5 ? 12 * Math.sin(Math.PI * p / 0.5) : (p > 0.55 && p < 0.95 ? 7 * Math.sin(Math.PI * (p - 0.55) / 0.4) : 0);
  return {
    bob: h, H: [2, -28], S: [-1, -54], legN: [-4, -h + 3], legF: [5, -1 - h + 3], kneeB: -1, elbowB: 1,
    armN: [-12, -72 - h], armF: [8, -74 - h], tailA: 20 + 20 * Math.sin(TAU * p * 2), tailCurl: -20,
    head: { rot: 8 * Math.sin(TAU * p), eye: p > 0.04 && p < 0.96 ? 'happy' : 'open' }, shadow: true,
  };
}
// Putzen (48, Labor 25. Dezember 2026: eindeutig, auch klein zu erkennen): zieht den Ringelschwanz nach vorn, hält ihn mit
// beiden Händen und leckt ihn, Kopf tief, Augen zu; viermal je Runde, der Schwanz wippt mit
function groomO(p) {
  const lick = Math.sin(TAU * p * 4), br = Math.sin(TAU * p);
  return {
    H: [8, -12], S: [4, -34 - 0.5 * br], legN: [-9, 0], legF: [-4, -1], kneeB: -1, elbowB: -1,
    armN: [-15, -21 + 1.5 * lick], armF: [-11, -23 + 1.5 * lick], tailA: 168, tailCurl: 13 + 2 * lick,
    head: { rot: -30 + 7 * lick, eye: 'closed' },
  };
}
// Fressen (24): sitzt, beide Hände an der Schnauze, kaut (Kopf nickt klein), Augen halb zu
function eatO(p) {
  const ch = Math.sin(TAU * p * 3);
  return {
    H: [8, -12], S: [5, -36], legN: [-9, 0], legF: [-4, -1], kneeB: -1, elbowB: -1,
    armN: [-13, -40 + ch], armF: [-10, -41 + ch], tailA: 80, tailCurl: -14,
    head: { rot: -6 + 3 * ch, eye: p > 0.3 && p < 0.7 ? 'closed' : 'open', mouth: 0.25 + 0.25 * ch },
  };
}
const F = (fn) => (p) => { VARIANT.id = 'C'; return pose(fn(p)); };
const B = (fn) => (p) => { VARIANT.id = 'C'; return pose({ ...fn(p), back: true }); };
// Weg pro Schritt-Zyklus in Figur-Einheiten (für die Bildrate beim Laufen)
const TRAVEL = 34 * SIZE;
const ANIM = {
  idle: F(idleO), idleBack: B(idleO), wary: F(wary), waryLook: (p) => { VARIANT.id = 'C'; return pose({ ...wary(p), turn: true }); }, cling: F(clingO), climb: F(climbO),
  walk: F(walkO), walkBack: B(walkO), sun: F(sun), call: F(callO), joy: F(joyO), groom: F(groomO), eat: F(eatO),
};
// Zellen nach gemessenen Umrissen aller Bilder (Schwanz unten, Kopf beim Tanzen/Freuen oben) mit etwas Rand
const CELLS = { cling: { CW: 90, CH: 136, FX: 40, FY: 88 }, climb: { CW: 90, CH: 136, FX: 40, FY: 88 } };

module.exports = { VARIANTS, VARIANT, LOOK, RARE, setLook, SIZE, TRAVEL, head, pose, sitP, clingP, danceP, ...ANIM, CELLS,
  // HUD-Bild: sitzend, der geringelte Schwanz steht hoch (das Erkennungszeichen, darf nicht fehlen)
  icon: () => { VARIANT.id = 'C'; return pose({ ...idleO(0.05), tailA: -20, tailCurl: -14, head: { rot: 6 } }); },
  CELL: { CW: 116, CH: 148, FX: 58, FY: 110 } };
