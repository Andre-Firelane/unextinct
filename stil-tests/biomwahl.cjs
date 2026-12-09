// Entwurf Biomwahl (plan.md 6a): beim Aufbrechen wählt man immer das Biom.
// Jede Karte = Moodbild: eine markante Art groß in der Nahaufnahme vor einem typischen Landschaftsausschnitt.
// Bild 1 (biomwahl-start): Spielbeginn, nur die Inseln frei; gesperrte Biome im Nebel, Art als Umriss, Fortschritt in Wissen.
// Bild 2 (biomwahl-alle):  alle frei, um die Stimmungen nebeneinander zu prüfen.
// node stil-tests/biomwahl.cjs → stil-tests/biomwahl-start.svg, biomwahl-alle.svg (PNG mit Chrome, siehe render-all.sh)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const dodo = require('./dodo.cjs');

const f = (n) => Number(n.toFixed(1));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const UI = { ink: '#2C3A44', cream: '#FFF7EA', paper: '#FBF3E4', coral: '#E9876D', teal: '#2E7C74', tan: '#E3D6BC', green: '#4FAE5E', gold: '#E8B84E' };
const W = 330, H = 430;   // Bildfläche einer Karte

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Grasbüschel: spitze Halme
const tuft = (x, y, s, c1, c2) => {
  let o = '';
  for (let i = -3; i <= 3; i++) {
    const tx = x + i * 3 * s, h = (10 + (3 - Math.abs(i)) * 5) * s, lean = i * 2.2 * s;
    o += poly([[tx - 2 * s, y], [tx + lean, y - h], [tx + 2 * s, y]], i % 2 ? c1 : c2);
  }
  return o;
};

// ---------------- Inseln: Dodo am Strand, Palme, Vulkaninsel im türkisen Meer ----------------
function inseln() {
  let s = `<rect width="${W}" height="${H}" fill="#A7E0E6"/>`;
  s += `<rect y="150" width="${W}" height="70" fill="#C6ECEB"/>`;
  // Wolken
  s += poly([[30, 70], [52, 56], [80, 60], [96, 50], [126, 58], [140, 72]], '#FFF7EA');
  s += poly([[210, 40], [232, 30], [262, 34], [290, 28], [312, 42]], '#FFF7EA', ' opacity="0.85"');
  // Vulkaninsel am Horizont
  s += poly([[150, 214], [205, 168], [228, 150], [246, 150], [270, 172], [330, 206], [330, 214]], '#4E8F5E');
  s += poly([[237, 150], [246, 150], [270, 172], [330, 206], [330, 214], [262, 214]], '#3B7350');
  // Meer
  s += `<rect y="212" width="${W}" height="100" fill="#3FB3AC"/>`;
  s += `<rect y="212" width="${W}" height="22" fill="#5CC6BC"/>`;
  for (let i = 0; i < 9; i++) { const x = rnd() * W, y = 240 + rnd() * 50; s += `<rect x="${f(x)}" y="${f(y)}" width="${f(14 + rnd() * 26)}" height="2.5" fill="#8FDCD0"/>`; }
  // Strand mit Schaumkante
  s += poly([[0, 300], [60, 292], [140, 298], [230, 288], [330, 296], [330, H], [0, H]], '#FFFFFF');
  s += poly([[0, 306], [60, 298], [140, 304], [230, 294], [330, 302], [330, H], [0, H]], '#F2E2BE');
  s += poly([[0, 380], [120, 372], [330, 386], [330, H], [0, H]], '#E6D0A4');
  // Palme links, lehnt ins Bild
  const trunk = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; trunk.push([-10 + t * 70 + Math.sin(t * 2.4) * 16, 420 - t * 330]); }
  trunk.forEach(([x, y], i) => { if (i) { const [px, py] = trunk[i - 1]; s += poly([[px - 9 + i * 0.5, py], [x - 8 + i * 0.5, y], [x + 8 - i * 0.5, y], [px + 9 - i * 0.5, py]], i % 2 ? '#8C6440' : '#A27650'); } });
  const [cx, cy] = trunk[8];
  [[-150, 70], [-110, 90], [-60, 75], [-20, 85], [30, 70], [70, 60], [110, 50]].forEach(([ang, len], i) => {
    const a = (ang - 10) * Math.PI / 180, ex = cx + Math.cos(a) * len, ey = cy - Math.sin(a) * len * 0.6 + len * 0.35;
    const mx = (cx + ex) / 2, my = (cy + ey) / 2 - 18;
    s += poly([[cx, cy], [mx - 8, my - 6], [ex, ey], [mx + 6, my + 8]], i % 2 ? '#3B7350' : '#4E8F5E');
  });
  s += `<circle cx="${f(cx - 4)}" cy="${f(cy + 8)}" r="7" fill="#6F4E31"/><circle cx="${f(cx + 7)}" cy="${f(cy + 10)}" r="6" fill="#6F4E31"/>`;
  s += tuft(300, 330, 1.2, '#6AA873', '#4E8F5E') + tuft(40, 420, 1.4, '#6AA873', '#4E8F5E');
  // Dodo groß
  s += `<g transform="translate(200 402) scale(2.7)">${dodo.idle(0)}</g>`;
  return { bg: s, animal: '' };
}

// ---------------- Eiszeit: Mammut auf der Steppe, Gletscher dahinter, Schnee ----------------
function mammut() {
  const F = '#8A5A3C', FD = '#6B432C', FL = '#A87450', T = '#F1E6CC', TD = '#D8C8A6';
  let s = `<ellipse cx="10" cy="2" rx="120" ry="12" fill="#2C3A44" opacity="0.18"/>`;
  // hintere Beine
  s += poly([[50, -70], [78, -70], [76, 0], [52, 0]], FD) + poly([[-40, -70], [-12, -70], [-14, 0], [-38, 0]], FD);
  // Körper: hoher Buckel vorne, Rücken fällt nach hinten ab
  s += poly([[-70, -120], [-50, -170], [-10, -196], [40, -186], [90, -150], [112, -110], [110, -70], [-60, -62]], F);
  s += poly([[40, -186], [90, -150], [112, -110], [110, -70], [70, -66], [74, -130]], FD, ' opacity="0.5"');
  // Fell-Fransen am Bauch
  let fr = [[-64, -66]];
  for (let x = -60; x <= 108; x += 12) fr.push([x, -66], [x + 6, -46 - rnd() * 8]);
  fr.push([110, -66]); s += poly(fr, FD);
  // vordere Beine
  s += poly([[-58, -80], [-28, -80], [-30, 0], [-58, 0]], F) + poly([[28, -80], [58, -80], [58, 0], [32, 0]], F);
  s += poly([[-58, -8], [-30, -8], [-30, 0], [-58, 0]], FD) + poly([[32, -8], [58, -8], [58, 0], [32, 0]], FD);
  // Kopf: hohe Kuppel
  s += poly([[-60, -150], [-82, -212], [-108, -222], [-130, -200], [-134, -160], [-120, -118], [-80, -100]], F);
  s += poly([[-82, -212], [-108, -222], [-116, -214], [-92, -200]], FL);
  // Ohr
  s += poly([[-70, -170], [-48, -178], [-44, -140], [-64, -134]], FD);
  // Rüssel, rollt sich vorne ein
  s += poly([[-120, -150], [-134, -160], [-150, -110], [-154, -60], [-146, -34], [-128, -30], [-122, -44], [-134, -50], [-136, -80], [-124, -122]], F);
  s += poly([[-146, -34], [-128, -30], [-122, -44], [-134, -46]], FD);
  // Stoßzähne: weite Bögen nach vorn und oben
  const tusk = (ox, oy, k) => { const a = [], b = []; for (let i = 0; i <= 10; i++) { const t = i / 10, x = ox - Math.sin(t * 2.3) * 62 * k + t * 10, y = oy + Math.sin(t * 1.4) * 40 * k - t * t * 70 * k, w = 7 * (1 - t * 0.8); a.push([x - w, y]); b.unshift([x + w, y]); } return poly([...a, ...b], k < 1 ? TD : T); };
  s += tusk(-114, -118, 0.85) + tusk(-104, -112, 1);
  // Auge und Fellstriche
  s += `<circle cx="-112" cy="-168" r="4.5" fill="#2C3A44"/><circle cx="-110.5" cy="-169.5" r="1.4" fill="#FFF"/>`;
  for (let i = 0; i < 7; i++) { const x = -30 + i * 18, y = -170 + i * 6; s += poly([[x, y], [x + 4, y + 22], [x - 2, y + 20]], FL, ' opacity="0.7"'); }
  return s;
}
function eiszeit() {
  let s = `<rect width="${W}" height="${H}" fill="#D3E2EA"/>`;
  s += `<rect y="120" width="${W}" height="110" fill="#E4EEF2"/>`;
  // Berge und Gletscher
  s += poly([[0, 230], [40, 150], [70, 172], [120, 110], [170, 176], [200, 150], [250, 196], [330, 140], [330, 230]], '#A9C0CE');
  s += poly([[120, 110], [140, 136], [126, 132], [112, 146], [104, 134]], '#F4F8FA') + poly([[40, 150], [54, 166], [38, 162], [30, 170]], '#F4F8FA');
  s += poly([[200, 230], [250, 186], [330, 160], [330, 230]], '#EAF3F7') + poly([[250, 186], [270, 196], [262, 230], [240, 230]], '#BFD6E2') + poly([[300, 172], [318, 178], [316, 230], [296, 230]], '#BFD6E2');
  // Steppe
  s += poly([[0, 226], [330, 222], [330, H], [0, H]], '#D9C48A');
  s += poly([[0, 300], [140, 290], [330, 304], [330, H], [0, H]], '#CBB173');
  s += poly([[20, 250], [80, 244], [110, 252], [60, 258]], '#F4F8FA') + poly([[230, 262], [300, 256], [324, 266], [260, 272]], '#F4F8FA') + poly([[0, 410], [70, 398], [160, 412], [150, 430], [0, 430]], '#F4F8FA');
  s += tuft(290, 400, 1.3, '#B49A5C', '#E0CB8F') + tuft(28, 330, 1.1, '#B49A5C', '#E0CB8F') + tuft(312, 300, 0.9, '#B49A5C', '#E0CB8F');
  s += `<g transform="translate(190 402) scale(0.92)">${mammut()}</g>`;
  // Schneeflocken
  let snow = ''; for (let i = 0; i < 40; i++) snow += `<circle cx="${f(rnd() * W)}" cy="${f(rnd() * H)}" r="${f(1.2 + rnd() * 2.2)}" fill="#FFFFFF" opacity="${f(0.6 + rnd() * 0.4)}"/>`;
  // Spur: große runde Tritte, die über die Steppe nach hinten laufen
  let tr = poly([[60, 440], [130, 360], [230, 300], [300, 270], [330, 268], [330, 300], [250, 330], [170, 390], [140, 440]], '#F4F8FA', ' opacity="0.9"');
  [[110, 420, 1], [150, 392, 0.9], [176, 362, 0.8], [214, 340, 0.7], [236, 318, 0.6], [268, 302, 0.5], [290, 288, 0.45]].forEach(([x, y, k]) => { tr += `<ellipse cx="${x}" cy="${y}" rx="${f(15 * k)}" ry="${f(7 * k)}" fill="#BFD6E2"/>`; });
  return { bg: s, fx: snow, trace: tr, animalAt: [190, 402, 0.92], animal: mammut };
}

// ---------------- Australien: Beutelwolf, roter Felsberg, Eukalyptus ----------------
function beutelwolf() {
  const B = '#C99A62', BD = '#A97C48', BL = '#E2BC86', S = '#4E3626';
  let s = `<ellipse cx="0" cy="2" rx="120" ry="11" fill="#2C3A44" opacity="0.2"/>`;
  // Schwanz: steif, dick am Ansatz
  s += poly([[88, -76], [150, -46], [154, -38], [86, -60]], BD);
  // Beine hinten
  s += poly([[60, -64], [80, -66], [70, -24], [76, 0], [60, 0], [54, -30]], BD);
  s += poly([[-58, -64], [-42, -64], [-44, 0], [-58, 0]], BD);
  // Körper: lang und schlank
  s += poly([[-80, -100], [-40, -112], [40, -110], [84, -98], [92, -70], [70, -54], [-50, -56], [-78, -66]], B);
  s += poly([[-50, -56], [70, -54], [80, -62], [-60, -66]], BL);
  // Streifen auf Rücken und Hinterteil
  for (let i = 0; i < 8; i++) { const x = 4 + i * 11; s += poly([[x, -111 + i * 0.6], [x + 6, -111 + i * 0.6], [x + 2, -80 + (i > 5 ? 10 : 0)], [x - 2, -82 + (i > 5 ? 10 : 0)]], S); }
  // Beine vorne
  s += poly([[60, -70], [82, -72], [74, -26], [84, 0], [66, 0], [58, -30]], B);
  s += poly([[-74, -70], [-54, -70], [-56, 0], [-72, 0]], B);
  // Hals und Kopf: langer Fang, Maul leicht offen
  s += poly([[-70, -100], [-96, -134], [-112, -112], [-84, -72]], B);
  s += poly([[-96, -148], [-122, -152], [-140, -144], [-178, -128], [-186, -122], [-180, -116], [-136, -114], [-104, -110], [-90, -126]], B);
  s += poly([[-178, -114], [-136, -112], [-110, -108], [-122, -100], [-170, -104]], BD);
  s += poly([[-180, -116], [-136, -114], [-136, -111], [-176, -112]], '#B84E4E');
  s += poly([[-186, -122], [-190, -121], [-188, -116], [-182, -117]], S);
  // Ohren: rund und aufrecht
  s += poly([[-104, -148], [-100, -172], [-88, -172], [-88, -144]], BD) + poly([[-99, -166], [-92, -166], [-93, -150]], '#E9B79A');
  s += `<circle cx="-134" cy="-138" r="4" fill="${S}"/><circle cx="-133" cy="-139" r="1.3" fill="#FFF"/>`;
  return s;
}
function australien() {
  let s = `<rect width="${W}" height="${H}" fill="#F2C47E"/>`;
  s += `<rect y="140" width="${W}" height="90" fill="#F8D99E"/>`;
  s += `<circle cx="90" cy="88" r="30" fill="#FBE7BE"/>`;
  // Felsberg (flach, rund)
  s += poly([[110, 232], [130, 196], [170, 180], [260, 178], [300, 190], [326, 232]], '#C2573A');
  s += poly([[230, 179], [260, 178], [300, 190], [326, 232], [270, 232]], '#A84530');
  for (let i = 0; i < 5; i++) s += poly([[150 + i * 30, 186], [154 + i * 30, 186], [146 + i * 30, 230], [142 + i * 30, 230]], '#A84530', ' opacity="0.6"');
  // rote Erde
  s += poly([[0, 228], [330, 228], [330, H], [0, H]], '#C8683F');
  s += poly([[0, 280], [160, 270], [330, 286], [330, H], [0, H]], '#D47C4C');
  s += poly([[0, 380], [200, 368], [330, 384], [330, H], [0, H]], '#DE9058');
  // Eukalyptus rechts: helle Rinde, silbergrünes Laub
  s += poly([[268, 400], [282, 400], [286, 250], [300, 170], [292, 168], [278, 238], [262, 200], [256, 204], [272, 262]], '#E8E0D2');
  s += poly([[282, 400], [278, 400], [282, 262], [286, 250]], '#CFC4B2');
  [[250, 170, 40], [300, 140, 46], [330, 186, 36], [270, 120, 34], [220, 200, 26]].forEach(([x, y, r], i) => {
    const a = Array.from({ length: 7 }, (_, k) => { const t = (k / 7) * Math.PI * 2; return [x + Math.cos(t) * r * (0.8 + rnd() * 0.3), y + Math.sin(t) * r * 0.62 * (0.8 + rnd() * 0.3)]; });
    s += poly(a, i % 2 ? '#7E9A80' : '#9DB59A');
  });
  // Stachelgras
  s += tuft(40, 330, 1.4, '#A8A55E', '#8E9A55') + tuft(300, 412, 1.5, '#A8A55E', '#8E9A55') + tuft(120, 260, 0.8, '#A8A55E', '#8E9A55') + tuft(206, 300, 0.9, '#A8A55E', '#8E9A55');
  s += `<g transform="translate(178 402) scale(0.95)">${beutelwolf()}</g>`;
  // Spur: Pfotenabdrücke im roten Staub
  const paw = (x, y, k) => `<ellipse cx="${x}" cy="${y}" rx="${f(5 * k)}" ry="${f(3.4 * k)}" fill="#A9542F"/>` + [[-6, -5], [-2, -7.5], [2, -7.5], [6, -5]].map(([dx, dy]) => `<ellipse cx="${f(x + dx * k)}" cy="${f(y + dy * k)}" rx="${f(1.6 * k)}" ry="${f(1.2 * k)}" fill="#A9542F"/>`).join('');
  let tr = '';
  [[70, 420, 1.6], [104, 404, 1.5], [124, 380, 1.35], [156, 366, 1.25], [170, 344, 1.1], [198, 334, 1], [208, 316, 0.9], [232, 308, 0.8]].forEach(([x, y, k]) => { tr += paw(x, y, k); });
  return { bg: s, trace: tr, animalAt: [178, 402, 0.95], animal: beutelwolf };
}

// ---------------- Kreidezeit: Protoceratops, Vulkan, Farne ----------------
function proto() {
  const B = '#9BA65A', BD = '#7C8746', BL = '#BCC27A', FR = '#D98A5A', FRD = '#B86A42';
  let s = `<ellipse cx="0" cy="2" rx="110" ry="12" fill="#2C3A44" opacity="0.22"/>`;
  s += poly([[60, -70], [140, -40], [146, -30], [70, -46]], BD);
  s += poly([[40, -60], [66, -60], [66, 0], [42, 0]], BD) + poly([[-40, -60], [-18, -60], [-20, 0], [-40, 0]], BD);
  s += poly([[-60, -96], [-20, -124], [40, -122], [76, -96], [78, -60], [-50, -48], [-70, -64]], B);
  for (let i = 0; i < 5; i++) s += poly([[-10 + i * 16, -122], [0 + i * 16, -122], [-4 + i * 16, -98]], BD);
  s += poly([[-50, -48], [78, -60], [70, -52], [-46, -42]], BL);
  s += poly([[20, -64], [46, -64], [48, 0], [24, 0]], B) + poly([[-62, -62], [-38, -62], [-40, 0], [-62, 0]], B);
  // Nackenschild
  s += poly([[-70, -110], [-58, -168], [-30, -176], [-24, -150], [-40, -100]], FR) + poly([[-58, -168], [-30, -176], [-36, -164], [-56, -158]], FRD);
  // Kopf mit Schnabel
  s += poly([[-60, -140], [-100, -150], [-130, -138], [-146, -120], [-140, -100], [-110, -92], [-60, -88]], B);
  s += poly([[-130, -138], [-150, -132], [-152, -116], [-140, -108], [-146, -120]], '#5C5048');
  s += `<circle cx="-96" cy="-128" r="5" fill="#2C3A44"/><circle cx="-94.5" cy="-129.5" r="1.6" fill="#FFF"/>`;
  return s;
}
function kreidezeit() {
  let s = `<rect width="${W}" height="${H}" fill="#A88CB8"/>`;
  s += `<rect y="110" width="${W}" height="70" fill="#C89DB0"/><rect y="180" width="${W}" height="60" fill="#E4B3A0"/>`;
  // Flugsaurier
  [[60, 70, 1], [110, 50, 0.7], [270, 96, 0.8]].forEach(([x, y, k]) => { s += poly([[x - 26 * k, y - 4 * k], [x - 6 * k, y + 2 * k], [x, y - 2 * k], [x + 6 * k, y + 2 * k], [x + 26 * k, y - 4 * k], [x, y + 6 * k]], '#5B4A5E'); });
  // Vulkan mit Glut und Rauch
  s += poly([[150, 30], [190, 6], [240, 20], [262, 0], [300, 30], [280, 70], [220, 80], [170, 66]], '#8C7A93', ' opacity="0.8"');
  s += poly([[100, 240], [190, 100], [236, 100], [330, 236], [330, 240]], '#5B4A5E');
  s += poly([[214, 100], [236, 100], [330, 236], [270, 240]], '#4A3C4E');
  s += poly([[192, 100], [234, 100], [226, 112], [200, 112]], '#F08A4B') + poly([[204, 112], [214, 112], [206, 160], [200, 156]], '#E06A3A');
  // Boden
  s += poly([[0, 236], [330, 232], [330, H], [0, H]], '#3E6B4A');
  s += poly([[0, 300], [160, 290], [330, 300], [330, H], [0, H]], '#4A7A52');
  // Farne
  const fern = (x, y, k, c) => { let o = ''; for (let i = -3; i <= 3; i++) { const a = (-90 + i * 22) * Math.PI / 180, ex = x + Math.cos(a) * 70 * k, ey = y + Math.sin(a) * 70 * k; o += poly([[x - 3 * k, y], [ex - 6 * k, ey + 8 * k], [ex, ey], [ex + 6 * k, ey + 8 * k], [x + 3 * k, y]], i % 2 ? c : '#2F5A3C'); } return o; };
  s += fern(30, 270, 0.8, '#4F8A55') + fern(300, 300, 1.1, '#4F8A55') + fern(20, 430, 1.5, '#4F8A55');
  // Nest mit Eiern
  s += poly([[230, 412], [250, 398], [310, 398], [326, 412], [290, 420]], '#6E5A3E');
  s += `<ellipse cx="262" cy="398" rx="9" ry="12" fill="#EDE3CC"/><ellipse cx="282" cy="396" rx="9" ry="12" fill="#E3D8BE"/><ellipse cx="300" cy="400" rx="8" ry="11" fill="#EDE3CC"/>`;
  s += `<g transform="translate(170 402) scale(1.05)">${proto()}</g>`;
  // Spur: Dreizehen-Abdrücke im Matsch, führen zum Nest
  const toe = (x, y, k) => [[-7, -6], [0, -9], [7, -6]].map(([dx, dy]) => poly([[x, y], [x + dx * k - 2 * k, y + dy * k], [x + dx * k + 2 * k, y + dy * k]], '#2F5A3C')).join('') + `<ellipse cx="${x}" cy="${y}" rx="${f(4 * k)}" ry="${f(2.6 * k)}" fill="#2F5A3C"/>`;
  let tr = '';
  [[90, 424, 1.6], [128, 408, 1.5], [140, 384, 1.35], [176, 374, 1.25], [190, 352, 1.1], [222, 348, 1]].forEach(([x, y, k]) => { tr += toe(x, y, k); });
  return { bg: s, trace: tr, animalAt: [170, 402, 1.05], animal: proto };
}

const BIOMES = [
  { id: 'islands', name: 'Inseln', era: 'Mauritius · um 1680', make: inseln, need: 0 },
  { id: 'iceage', name: 'Eiszeit', era: 'Mammutsteppe · vor 15.000 Jahren', make: eiszeit, need: 500 },
  { id: 'australia', name: 'Australien', era: 'Outback · bis 1936', make: australien, need: 1500 },
  { id: 'cretaceous', name: 'Kreidezeit', era: 'Urwelt · vor 66 Mio. Jahren', make: kreidezeit, need: 4000 },
];

// Gesperrt: Landschaft klar, kein Tier, nur eine Spur
// Schloss im Stil der Oberfläche: kantig, harter türkiser Schatten, dicker Bügel, Schlüsselloch
function lock() {
  const shackle = (dx, dy, c) => {
    const a = [], b = [];
    for (let k = 0; k <= 12; k++) { const t = Math.PI * (k / 12); a.push([dx - Math.cos(t) * 22, dy - 4 - Math.sin(t) * 26]); b.unshift([dx - Math.cos(t) * 12, dy - 4 - Math.sin(t) * 16]); }
    return poly([[dx - 22, dy + 6], ...a, [dx + 22, dy + 6], [dx + 12, dy + 6], ...b, [dx - 12, dy + 6]], c);
  };
  let o = `<rect x="-29" y="4" width="68" height="54" fill="${UI.teal}"/>`;
  o += shackle(0, 0, '#7E909A') + poly([[12, -4], [22, -4], [22, 6], [12, 6]], '#5D6F7A');
  o += `<rect x="-34" y="-2" width="68" height="54" fill="${UI.ink}"/>`;
  o += poly([[-34, -2], [34, -2], [34, 6], [-34, 6]], '#3E4E5A');
  o += `<circle cx="0" cy="20" r="7.5" fill="${UI.cream}"/>` + poly([[-4, 22], [4, 22], [6, 38], [-6, 38]], UI.cream);
  return o;
}

// Bild einer Karte (W × H): frei mit Tier; gesperrt nur Landschaft mit Spur, das Schloss steht, wo sonst das Tier steht
function image(i, open) {
  seed = 11 + i * 97;
  const m = BIOMES[i].make();
  if (open) return m.bg + (m.fx || '');
  const bgOnly = m.bg.replace(/<g transform="translate\([^)]*\) scale\([^)]*\)">[\s\S]*<\/g>$/, '');
  return bgOnly + (m.trace || '') + (m.fx || '') +
    `<g transform="translate(165 268) scale(1.9)"><ellipse cx="3" cy="54" rx="48" ry="7" fill="#2C3A44" opacity="0.22"/><g transform="rotate(-5)">${lock()}</g></g>`;
}

function card(b, i, open, selected, know) {
  const x = 80 + i * 370, y = 150, rot = [-1.2, 0.9, -0.7, 1.1][i];
  const img = image(i, open);
  const LH = 112;
  const shadow = selected ? UI.coral : UI.teal;
  let s = `<g transform="translate(${x} ${y}) rotate(${rot} ${W / 2} ${(H + LH) / 2})">`;
  s += `<rect x="8" y="9" width="${W}" height="${H + LH}" fill="${shadow}"/>`;
  s += `<clipPath id="c${i}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#c${i})">${img}</g>`;
  s += `<rect y="${H}" width="${W}" height="${LH}" fill="${open ? UI.cream : UI.paper}"/>`;
  if (selected) s += `<rect x="-5" y="-5" width="${W + 10}" height="${H + LH + 10}" fill="none" stroke="${UI.coral}" stroke-width="6"/>`;
  const T = (tx, ty, size, txt, col = UI.ink, wt = 700) => `<text x="${tx}" y="${ty}" font-family="Bahnschrift, Barlow, sans-serif" font-size="${size}" font-weight="${wt}" fill="${col}">${txt}</text>`;
  s += T(18, H + 36, 30, b.name) + T(18, H + 58, 16, b.era, '#5D6F7A', 400);
  if (open) {
    if (selected) s += `<g transform="translate(${W - 128} ${H + 20}) rotate(3)"><rect width="112" height="28" fill="${UI.coral}"/>${T(12, 20, 15, 'ausgewählt', UI.cream)}</g>`;
  } else {
    const p = Math.min(1, know / b.need);
    s += `<rect x="18" y="${H + 90}" width="${W - 36}" height="12" fill="${UI.tan}"/><rect x="18" y="${H + 90}" width="${f((W - 36) * p)}" height="12" fill="${UI.teal}"/>`;
    s += T(18, H + 84, 13, `Wissen ${know} / ${b.need}`, UI.ink, 700);
  }
  return s + '</g>';
}

// Umrissfarbe je Biom: dunkler Ton aus der eigenen Landschaft
const SIL = ['#2C3A44', '#4C5E6C', '#6A3222', '#2E2838'];

function sheet(name, openAll) {
  const know = 340;
  let s = `<rect width="1600" height="900" fill="#26323B"/>`;
  for (let gx = 0; gx < 1600; gx += 40) s += `<rect x="${gx}" y="0" width="1" height="900" fill="#3FC1B0" opacity="0.05"/>`;
  for (let gy = 0; gy < 900; gy += 40) s += `<rect x="0" y="${gy}" width="1600" height="1" fill="#3FC1B0" opacity="0.05"/>`;
  s += `<g transform="translate(80 46) rotate(-1.5)"><rect x="6" y="6" width="380" height="64" fill="${UI.teal}"/><rect width="380" height="64" fill="${UI.cream}"/>
<text x="22" y="44" font-family="Bahnschrift, Barlow, sans-serif" font-size="34" font-weight="700" fill="${UI.ink}">Wohin geht die Reise?</text></g>`;
  s += `<text x="490" y="92" font-family="Bahnschrift, Barlow, sans-serif" font-size="18" fill="#C9D6DC">${openAll ? 'Alle Biome frei (Stimmungen im Vergleich)' : 'Neue Biome: mit gesammeltem Wissen'}</text>`;
  BIOMES.forEach((b, i) => { s += card(b, i, openAll || i === 0, i === 0, know); });
  // Aufbrechen
  s += `<g transform="translate(1290 744) rotate(-2)"><rect x="6" y="7" width="230" height="64" fill="#C96B53"/><rect width="230" height="64" fill="${UI.coral}"/>
<rect x="18" y="17" width="30" height="30" fill="${UI.ink}"/><text x="26" y="39" font-family="Bahnschrift, Barlow, sans-serif" font-size="20" font-weight="700" fill="${UI.cream}">E</text>
<text x="62" y="42" font-family="Bahnschrift, Barlow, sans-serif" font-size="28" font-weight="700" fill="${UI.cream}">Aufbrechen</text></g>`;
  const defs = `${DEFS}<filter id="blur"><feGaussianBlur stdDeviation="3.5"/></filter>
` + SIL.map((c, i) => `<filter id="sil${i}"><feFlood flood-color="${c}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`).join('');
  fs.writeFileSync(path.join(__dirname, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><defs>${defs}</defs>${s}</svg>`);
}

// fürs Spiel (tools/build-art.cjs): art/biome-<id>.svg und art/biome-<id>-locked.svg
const files = () => BIOMES.flatMap((b, i) => [[`biome-${b.id}`, image(i, true)], [`biome-${b.id}-locked`, image(i, false)]])
  .map(([name, body]) => [name, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`]);
module.exports = { files, IDS: BIOMES.map((b) => b.id) };
if (require.main === module) { sheet('biomwahl-start', false); sheet('biomwahl-alle', true); console.log('ok'); }
