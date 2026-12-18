// Grundriss Outback-Bereich (grob, von oben): Schluchten, Brücken, Abzweigungen, alle Gehege mit Arten und Zugängen.
// node stil-tests/outback-plan.cjs → stil-tests/outback-plan.svg (+ svg-png.cjs für PNG)
const fs = require('fs'), path = require('path');
const W = 1600, H = 1000;
const C = { ground: '#EBD3A6', grass: '#C6CF8A', low: '#E2C894', canyon: '#C9925E', wall: '#A8573A', path: '#F7EEDB', bridge: '#8C6440', bridgeL: '#B9874F',
  water: '#6FB2A4', fern: '#8FB088', rock: '#D69A72', ink: '#3A2A22', door: '#4FAE5E', holo: '#57B3AE', gate: '#E2A82E', pred: '#E07A5F', endl: '#E6D07A' };
let s = `<rect width="${W}" height="${H}" fill="#F7EEDD"/>`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const text = (x, y, t, size = 18, fill = C.ink, anchor = 'middle', weight = 600) => `<text x="${x}" y="${y}" font-family="Bahnschrift, Barlow, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${t}</text>`;
const pl = (pts, w, col, extra = '') => `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const canyon = (pts) => pl(pts, 66, C.canyon) + pl(pts, 28, C.path);
const walk = (pts) => pl(pts, 28, C.path);
const bridge = (pts) => pl(pts, 30, C.bridge) + pl(pts, 16, C.bridgeL);
// Gehege-Fläche mit Titel, Arten, Zugang
const pen = (d, fill, x, y, title, species, how, border = '') => `<path d="${d}" fill="${fill}"${border ? ` stroke="${border}" stroke-width="4" stroke-dasharray="10 6"` : ''}/>` +
  text(x, y, title, 20) + species.map((t, i) => text(x, y + 26 + i * 22, t, 16, C.ink, 'middle', 400)).join('') + text(x, y + 30 + species.length * 22, how, 14, '#8A6A48', 'middle', 400);
const gate = (x, y, label) => `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="4" fill="${C.gate}" stroke="#FFF" stroke-width="2"/>` + (label ? text(x, y + 6, label, 14, '#FFFFFF', 'middle', 700) : '');

s += rect(90, 80, 1440, 850, C.ground, ' rx="20"');
// ① Grasland: Hochebene oben links + begehbarer Teil (Weg ohne Zaun)
s += pen('M150 110 L620 110 L620 360 L150 360 Z', C.grass, 385, 190, '① Grasland, Hochebene', ['Riesenkänguru, Genyornis', 'schauen in die Schlucht herab'], '');
s += pen('M660 110 L1010 110 L1010 360 L660 360 Z', C.grass, 835, 150, '① Grasland, begehbar', ['kein Zaun: Tiere queren den Weg'], 'Zugang: man ist schon drin');
s += `<path d="M620 110 L660 110 L660 360 L620 360 Z" fill="${C.grass}"/>`;   // Hochebene und begehbarer Teil hängen zusammen (Rampe)
s += text(640, 240, 'Rampe', 13, C.ink, 'middle', 400);
// ④ Megalania: Felsplateau über Schlucht B
s += pen('M1050 110 L1290 110 L1290 300 L1050 300 Z', C.rock, 1170, 170, '④ Felsplateau', ['Megalania (sonnt sich,', 'schaut herab)'], '', C.pred);
// ⑥ Endling: große Wiese mit Forscherplattform
s += pen('M1320 110 L1500 110 L1500 620 L1320 620 Z', C.endl, 1410, 260, '⑥ Endling', ['Diprotodon-Mutter', '+ Junges'], 'Plattform, Treppe hinab');
// ② Termitenwiese: niedrige Stufe am Eingang
s += pen('M150 500 L560 500 L560 900 L150 900 Z', C.low, 355, 640, '② Termitenwiese, Stufe', ['Riesenschnabeligel, Paradiessittich,', 'Meiolania (Augenhöhe)'], 'Zugang: Tor in der Stufe');
// ③ Billabong im abgesenkten Flussbett unter der Brücke
s += pen('M640 640 L1010 640 L1010 900 L640 900 Z', C.canyon + '99', 825, 820, '③ Billabong (tief)', ['Quinkana, man schaut hinab'], 'Zugang: Treppe von der Brücke', C.pred);
s += `<ellipse cx="830" cy="720" rx="130" ry="44" fill="${C.water}"/>`;
// ⑤ Farnschlucht (kühl, Tasmanien) mit Beobachtungshütte
s += pen('M1050 560 L1290 560 L1290 900 L1050 900 Z', C.fern, 1170, 600, '⑤ Farnschlucht (kühl)', ['Beutelwolf, scheu'], 'Zugang: Tor an der Hütte', C.pred);

// Wege
s += canyon([[90, 430], [600, 430], [680, 430]]);                          // Eingang → Platz (Schlucht A, ① oben)
s += canyon([[680, 430], [680, 400]]) + walk([[680, 400], [680, 250], [1010, 250]]);   // hoch in den begehbaren Teil
s += canyon([[1010, 330], [1300, 330]]) + walk([[1010, 250], [1010, 330]]);           // Schlucht B unter ④
s += walk([[1300, 330], [1300, 430]]);
s += pl([[1240, 400], [1300, 430]], 0, 'none');
s += bridge([[680, 470], [720, 600], [1010, 600]]);                         // Rampe hinauf, Brücke über ③
s += walk([[1010, 600], [1080, 600], [1080, 700]]) + walk([[1080, 700], [1170, 760], [1300, 760], [1300, 660]]);   // durch die Farnschlucht (Hütte)
s += bridge([[1300, 660], [1300, 430]]);                                    // Steg hoch zur Forscherplattform
// hohe Wände (nur auf der hinteren Seite der Schluchten)
s += pl([[90, 397], [647, 397]], 6, C.wall) + pl([[1010, 297], [1300, 297]], 6, C.wall);
// Felsbrücken, über die Tiere springen
s += rect(330, 395, 30, 70, C.bridge, ' rx="4"');
// Platz
s += `<circle cx="680" cy="440" r="48" fill="${C.path}" stroke="${C.canyon}" stroke-width="6"/><circle cx="680" cy="440" r="12" fill="#8FB088"/>`;
s += text(680, 512, 'Platz', 16);
// Forscherplattform (⑥) und Beobachtungshütte (⑤)
s += `<rect x="1260" y="400" width="80" height="60" rx="6" fill="${C.bridge}"/>` + text(1300, 436, 'Plattform', 13, '#FFF', 'middle', 700);
s += `<rect x="1130" y="740" width="80" height="40" rx="6" fill="#7A5A3A"/>` + text(1170, 766, 'Hütte', 13, '#FFF', 'middle', 700);
// Tür vom Tal
s += rect(76, 410, 22, 40, C.door, ' rx="4"') + text(112, 470, 'vom Tal', 14, C.ink, 'start', 400);
// Zugänge (Pflegertore)
s += gate(250, 397, 'A') + gate(1150, 297, 'A');      // Aufzug in der Felswand hinauf
s += gate(450, 466, '') + gate(800, 618, 'T') + gate(1090, 760, '') + gate(1340, 470, 'T');
// Beschriftung Wege
s += text(560, 486, 'Schlucht A', 14, C.ink, 'middle', 400) + text(1150, 375, 'Schlucht B', 14, C.ink, 'middle', 400) + text(870, 592, 'Brücke', 14, '#FFF', 'middle', 700) + text(345, 486, 'Felsbrücke', 13, C.ink, 'middle', 400);
// Legende
const leg = [[C.path, 'Weg'], [C.canyon, 'Schlucht'], [C.wall, 'hohe Felswand'], [C.bridgeL, 'Brücke, Steg'], [C.gate, 'Tor (A = Aufzug, T = Treppe)'], ['none', 'Raubtier (rot gestrichelt)']];
leg.forEach(([c, t], i) => { s += rect(110 + i * 230, 950, 22, 22, c, c === 'none' ? ` rx="4" stroke="${C.pred}" stroke-width="3" stroke-dasharray="5 3"` : ' rx="4"') + text(142 + i * 230, 967, t, 15, C.ink, 'start', 400); });
s += text(W / 2, 50, 'Outback: alle 8 Arten + Endling, Rundweg mit Abzweigungen (grober Grundriss, von oben)', 24);

fs.writeFileSync(path.join(__dirname, 'outback-plan.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1600" height="900">${s}</svg>`);
console.log('ok');
