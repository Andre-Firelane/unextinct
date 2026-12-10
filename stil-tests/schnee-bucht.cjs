// Schneegehege, Runde 3 (Andre, 10. Dezember 2026): Kuppelrand aus Dreiecksscheiben (B) mit einer großen gläsernen Bucht
// (aus C), die in den Schnee ragt. In der Bucht stehen die Holo-Tafeln (Mammut, Wollnashorn, Platz für weitere Eiszeit-Arten).
// Auf der Inselseite davor dichtere Vegetation (oder später etwas anderes).
// Aufruf: node schnee-bucht.cjs → schnee-bucht.svg
const fs = require('fs');
const path = require('path');
const W = require('./schnee-wand.cjs');
const { P, poly, line, box, pane, world, pathAlong, bush, tuft, bench, inPoly, fig, C, MM, RH, palm, girl, shadow } = W;
const rnd = W.rnd;

// Bucht: von tx BX0 bis BX1, vom Kuppelrand nach hinten bis BY; Höhe BH, Dach aus Dreiecken
const BX0 = 2.5, BX1 = 12.5, BY = -6.5, BH = 150;
const cx = 2, cy = -26, R = 27, N = 40, H0 = 520;
const rimY = (tx) => cy + Math.sqrt(R * R - (tx - cx) ** 2);   // vorderer Kuppelrand bei tx

const fern = (s = 1) => `<g transform="scale(${s})">${shadow(12)}${[-60, -30, 0, 30, 60].map((a) => `<path d="M0 0 Q${Math.sin(a * Math.PI / 180) * 16} -14 ${Math.sin(a * Math.PI / 180) * 26} ${-22 + Math.abs(a) / 6}" stroke="#4E8F5E" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
const flowers = () => `${[[-6, -2, '#E9876D'], [2, -4, '#E8B84E'], [7, 0, '#E9876D']].map(([x, y, c]) => `<path d="M${x} 0 L${x} ${y - 6}" stroke="#4E8F5E" stroke-width="1.5"/><circle cx="${x}" cy="${y - 7}" r="2.6" fill="${c}"/>`).join('')}`;
// Holo-Tafel (vereinfacht wie in zuflucht-berg.cjs): Säule, Bildschirm parallel zur hinteren Wand, Tier darin
const holo = (svg, owned = true) => `${shadow(14)}<ellipse cx="0" cy="0" rx="13" ry="6.5" fill="${C.steel}"/><rect x="-4" y="-36" width="8" height="36" fill="${C.metal}"/>` +
  `<polygon points="-30,-38 30,-38 30,-104 -30,-104" fill="#7FE0D6" fill-opacity="${owned ? 0.32 : 0.14}" stroke="#4FBFB4" stroke-width="2"${owned ? '' : ' stroke-dasharray="5 4"'}/>` +
  (owned ? `<g transform="translate(0 -46)" opacity="0.85">${svg}</g>` : `<text x="0" y="-62" font-family="Segoe UI" font-size="26" fill="#4FBFB4" text-anchor="middle">?</text>`);

function draw() {
  W.setSeed(9);
  const ring = (k, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (i + k * 0.5) / n * Math.PI * 2; return [cx + Math.cos(a) * R * Math.cos(k * 0.22), cy + Math.sin(a) * R * Math.cos(k * 0.22)]; });
  const zOf = (k) => Math.sin(k * 0.22) * H0 * 1.4;
  const foot = ring(0, N).slice(0, N);
  const inBay = (tx, ty) => tx > BX0 - 1 && tx < BX1 + 1 && ty > BY - 1;
  const inside = (tx, ty) => inPoly(foot, tx, ty);
  const snowOk = (tx, ty) => inside(tx, ty) && !inBay(tx, ty);
  // Kuppel: vordere Scheiben, über der Bucht fehlen die unteren (dort setzt die Bucht an)
  let wall = '';
  const r0 = ring(0, N), r1 = ring(1, N), r2 = ring(2, N);
  const front = (p) => p[0] + p[1] > cx + cy + 8;
  const overBay = (p) => p[0] > BX0 - 0.2 && p[0] < BX1 + 0.2;
  for (let i = 0; i < N; i++) {
    const tris = [[[r0[i], 0], [r0[i + 1], 0], [r1[i], 1]], [[r0[i + 1], 0], [r1[i + 1], 1], [r1[i], 1]], [[r1[i], 1], [r1[i + 1], 1], [r2[i], 2]], [[r1[i + 1], 1], [r2[i + 1], 2], [r2[i], 2]]];
    tris.forEach((t, j) => {
      if (!t.every(([p]) => front(p))) return;
      if (j < 2 && t.some(([p]) => overBay(p))) return;
      const q = t.map(([p, k]) => P(p[0], p[1], zOf(k)));
      wall += poly(q, C.glassL, ` fill-opacity="${0.22 + (i % 3) * 0.05}"`);
      for (let m = 0; m < 3; m++) wall += line(q[m], q[(m + 1) % 3], C.metal, 2.4);
    });
  }
  for (let i = 0; i < N; i++) if (front(r0[i]) && front(r0[i + 1]) && !(overBay(r0[i]) && overBay(r0[i + 1])))
    wall += poly([P(...r0[i], 0), P(...r0[i + 1], 0), P(...r0[i + 1], 12), P(...r0[i], 12)], C.concrete) + poly([P(...r0[i], 12), P(...r0[i + 1], 12), P(...r0[i + 1], 30), P(...r0[i], 30)], '#FFFFFF', ' opacity="0.45"');

  // Bucht: Holzboden, Rückwand + Seitenwände aus Glas, Dach aus Dreiecksscheiben, Holo-Tafeln, Bank, Ivy
  const y0 = rimY(BX0), y1 = rimY(BX1);
  let bay = poly([P(BX0, BY), P(BX1, BY), P(BX1, y1), P(BX0, y0)], '#C9A97A');
  for (let u = BX0 + 0.5; u < BX1; u += 0.5) bay += line(P(u, BY), P(u, rimY(u)), '#B8976A', 1);
  bay += pane([BX0, BY], [BX1, BY], BH, { step: 1.25, bars: [70] }) + pane([BX0, BY], [BX0, y0], BH, { step: 1.3, bars: [70] });
  const I = W.items();
  I.put(4.6, BY + 0.9, holo(fig(MM.idle(0.2), 0.3)));
  I.put(7.5, BY + 0.9, holo(fig(RH.idle(0.4), 0.4)));
  I.put(10.4, BY + 0.9, holo('', false));
  I.put(7.4, -2.6, bench());
  I.put(6.0, -1.6, girl());
  I.put(11.6, -2.6, `${shadow(10)}<path d="M0 0 L0 -64" stroke="${C.steel}" stroke-width="3"/><path d="M-12 -64 L12 -64 L8 -76 L-8 -76 Z" fill="${C.metal}"/><path d="M-9 -64 L9 -64" stroke="#FFB36B" stroke-width="3"/>`);
  bay += I.svg();
  bay += pane([BX1, BY], [BX1, y1], BH, { step: 1.3, bars: [70] });
  // Dach: zwei Reihen Dreiecke von der Rückwand (BH) zum Kuppelrand (etwas höher, setzt an der Kuppel an)
  const nR = 8;
  for (let i = 0; i < nR; i++) {
    const u0 = BX0 + (BX1 - BX0) * i / nR, u1 = BX0 + (BX1 - BX0) * (i + 1) / nR, um = (u0 + u1) / 2;
    const a = P(u0, BY, BH), b = P(u1, BY, BH), c = P(um, (BY + rimY(um)) / 2, BH + 30), d = P(u0, rimY(u0), BH + 10), e = P(u1, rimY(u1), BH + 10);
    for (const t of [[a, b, c], [a, c, d], [b, e, c], [d, c, e]]) { wall = wall; bay += poly(t, C.glassL, ' fill-opacity="0.3"'); for (let m = 0; m < 3; m++) bay += line(t[m], t[(m + 1) % 3], C.metal, 2); }
  }
  bay += line(P(BX0, y0, BH + 10), P(BX1, y1, BH + 10), C.metalD, 4);

  const fr = {
    animals: [['m', 5, -13, false], ['c', 6.6, -12.4, false], ['m', 0.5, -15, true, 'graze'], ['m', 9.5, -15.5, true], ['r', 15.5, -4.5, true], ['r', -2.5, -4.5, false, 'graze']],
    put: (F) => {
      for (let i = 0; i < 70; i++) { const tx = -10 + rnd() * 34, ty = rimY(7) + 1.5 + rnd() * 14; if (ty < rimY(tx) + 1) continue; F.put(tx, ty, tuft()); }
      const veg = [[-4, 4.5, 'palm', 1], [-1, 8, 'palm', 0], [15, 3, 'palm', 1], [18, 7, 'palm', 0], [10, 9, 'palm', 1], [3, 10.5, 'palm', 0],
        [0.5, 3.2, 'bush', 1.1], [13, 3.2, 'bush', 1], [16, 5, 'bush', 1.2], [8.2, 7.6, 'bush', 1], [-3, 6.5, 'bush', 0.9], [5, 8.4, 'bush', 1.1], [12.5, 6.6, 'bush', 0.9],
        [2, 5.6, 'fern', 1], [11, 4.6, 'fern', 1.1], [14.4, 8.4, 'fern', 1], [-2, 9.5, 'fern', 0.9], [6.6, 9.8, 'fern', 1], [9.4, 3.6, 'flowers', 1], [-6, 3, 'bush', 1.2], [-7, 7, 'palm', 1], [20, 4, 'bush', 1], [21, 8, 'palm', 1], [-5, 1.6, 'fern', 1.1], [17.5, 1.4, 'fern', 1], [1, 12, 'bush', 1.2], [13, 11, 'fern', 1.1], [7, 12.5, 'palm', 1], [16, 10.5, 'bush', 1], [3.4, 3.8, 'flowers', 1], [17, 4.4, 'flowers', 1]];
      for (const [tx, ty, k, s] of veg) F.put(tx, ty, k === 'palm' ? palm(100 + s * 40, (rnd() - 0.5) * 24, 0) : k === 'bush' ? bush(s) : k === 'fern' ? fern(s) : flowers(), rnd() < 0.5);
    },
  };
  const back = pathAlong([-10, 2.6], [22, 1.0], 1.3) + pathAlong([7.5, 1.6], [7.5, rimY(7.5)], 2.4);
  return world(foot, snowOk, wall + bay, fr, (() => { const [x, y] = P(7, -2); return [x - 800, y - 470, 1600, 900]; })(), back);
}

const svg = draw();
fs.writeFileSync(path.join(__dirname, 'schnee-bucht.svg'), svg);
console.log('ok');
