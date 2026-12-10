// Stil-Test: die Arche von innen und an der Reling.
// Bild 1 (arche-unterdeck):  Bauch der Arche, Holz wie ein Schiff; die Tiere in Boxen, in der Mitte die Luke, durch die der Aufzug hochkommt.
// Bild 2 (arche-reling):     Deck mit Reling, dahinter eine geschlossene Wolkendecke; Wahl der nächsten Lichtung (2 Karten).
// Bild 3 (arche-wolkenloch): dieselbe Reling, die Wolken brechen auf, unten liegt die gewählte Lichtung (echte Karte, herausgezoomt).
// Bild 4 (arche-zeitsprung): die Arche bricht aus einem Wolkenwirbel hervor (Zeitsprung geglückt).
// Aufruf: node arche-innen.cjs  (Bild 3 braucht arche-blick-forest.png, ein Bildschirmfoto der Waldkarte)
// Fürs Spiel (maps/refuge.cjs, Schlüssel ak-…): sections() gibt Unterdeck ('hold') und Deck ('deck') als begehbare Abschnitte
// zurück, aus denselben Zeichnungen. Figuren (Ivy, Tiere, Forscher) nur im Vorschaubild, im Spiel leben sie.
const fs = require('fs'), path = require('path');
const { DEFS, shadow } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { person, profEZ } = require('./zuflucht-berg.cjs');
const ARK = require('./arche-varianten.cjs');
const WORKER = require('./worker.cjs');
const FIG = { dodo: require('./dodo.cjs'), tortoise: require('./tortoise.cjs'), hippo: require('./hippo.cjs'), lemur: require('./lemur.cjs'),
  skink: require('./skink.cjs'), rail: require('./rail.cjs'), flyingfox: require('./flyingfox.cjs'), parrot: require('./parrot.cjs') };

const P = (tx, ty, z = 0) => [(tx - ty) * 32, (tx + ty) * 16 - z];
const f = (n) => n.toFixed(1);
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const line = (a, b, col, w = 1, extra = '') => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="${w}"${extra}/>`;
const box = (x0, y0, w, d, z0, h, top, left, right) =>
  poly([P(x0, y0 + d, z0), P(x0 + w, y0 + d, z0), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], left) +
  poly([P(x0 + w, y0 + d, z0), P(x0 + w, y0, z0), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h)], right) +
  (top ? poly([P(x0, y0, z0 + h), P(x0 + w, y0, z0 + h), P(x0 + w, y0 + d, z0 + h), P(x0, y0 + d, z0 + h)], top) : '');
let seed = 5;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const C = { ...ARK.C, straw: '#E3C677', strawD: '#C9A955', lamp: '#FFD99A', sea: '#3B968F' };
const W = { a: '#9A6E46', b: '#8C6440', c: '#A47A50', rib: '#6F4E31', ribL: '#7E5A39', cut: '#3E2B1C', floorA: '#B88A5C', floorB: '#AB7E52', floorL: '#C49668' };

// Szene: nach Fußpunkt sortiert. meta fürs Spiel (wie in zuflucht-berg.cjs): foot (Kachel-Rechteck [x0,y0,x1,y1] oder
// { c, r }: dort kann Ivy nicht hin), decal (flach, kommt ins Hintergrundbild), skip (nur im Vorschaubild), npc, tag,
// cond (nur unter dieser Bedingung im Spiel, z. B. { winter: true }), alt (nicht im Vorschaubild: zweite Fassung desselben Dings)
const SKIP = { skip: true };
const scene = () => { const objs = []; return {
  put: (tx, ty, svg, flip = false, s = 1, meta = {}) => { const [x, y] = P(tx, ty); objs.push({ y, svg: `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})">${svg}</g>`, foot: { c: [tx, ty], r: 0.3 }, ...meta }); },
  abs: (tx, ty, svg, meta = {}) => { const [, y] = P(tx, ty); objs.push({ y, svg, foot: null, ...meta }); },
  svg: () => objs.filter((o) => !o.alt).sort((a, b) => a.y - b.y).map((o) => o.svg).join('\n'),
  items: () => objs.filter((o) => !o.skip).map((o) => ({ svg: o.svg, y: o.y, foot: o.foot || null, decal: !!o.decal, npc: !!o.npc, cond: o.cond || null, tag: o.tag || null })) }; };
const finish = (name, VB, bg, body, title, defs = '') => {
  const [x, y, w, h] = VB;
  const label = `<g transform="translate(${x + 18} ${y + 18})"><rect width="${title.length * 8.4 + 30}" height="28" fill="${C.cream}"/><text x="12" y="20" font-family="Bahnschrift, Barlow, sans-serif" font-size="16" fill="${C.ink}">${title}</text></g>`;
  fs.writeFileSync(path.join(__dirname, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${x} ${y} ${w} ${h}" width="1600" height="900"><defs>${DEFS}${ARK.SKY}${defs}</defs>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>${body}${label}</svg>`);
  console.log(name);
};
const lantern = (x, y, len = 30) => `<line x1="${x}" y1="${y - len}" x2="${x}" y2="${y - 10}" stroke="${C.ink}" stroke-width="1.2"/>` +
  `<circle cx="${x}" cy="${y}" r="26" fill="${C.lamp}" opacity="0.18"/><path d="M${x - 6} ${y - 10} L${x + 6} ${y - 10} L${x + 7} ${y + 8} L${x - 7} ${y + 8} Z" fill="${C.ochreD}"/>` +
  `<rect x="${x - 4.5}" y="${y - 7}" width="9" height="13" fill="${C.lamp}"/><path d="M${x - 7} ${y - 10} L${x} ${y - 15} L${x + 7} ${y - 10} Z" fill="${C.steel}"/>`;
const fig = (M, kind = 'idle', t = 0) => M[kind](t);
// seltene/epische Variante zeichnen (plan.md 5.9: im Unterdeck sitzen nur die seltensten Tiere)
const rare = (M, id, kind = 'idle', t = 0) => { M.setLook(M.RARE[id].look); const o = M[kind](t); M.setLook({}); return o; };
const icon = (M) => (M.icon || M.idle)(0);

// =====================================================================
// Bild 1: Unterdeck
// =====================================================================
const unterdeck = (draw = true) => {
  seed = 5;
  const X = 15, Y = 10, WH = 175;
  const atL = (u, z) => P(0, u, z), atR = (u, z) => P(u, 0, z);
  let back = '';
  // Wände: waagerechte Planken, Spanten (Rippen) als Balken davor
  const planks = (at, u1) => { let o = ''; for (let z = 0, k = 0; z < WH; z += 15, k++) o += poly([at(0, z), at(u1, z), at(u1, Math.min(WH, z + 15)), at(0, Math.min(WH, z + 15))], [W.a, W.b, W.c][k % 3]) + line(at(0, z), at(u1, z), W.rib, 1);
    return o; };
  back += planks(atL, Y) + planks(atR, X);
  back += poly([atR(0, 0), atR(X, 0), atR(X, WH), atR(0, WH)], '#000', ' opacity="0.10"');
  // Bullaugen in der rechten Wand: Himmel und Wolke
  for (const u of [7.2, 9.6, 11.6]) {
    const ring = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2; return atR(u + 0.62 * Math.cos(t), 105 + 20 * Math.sin(t)); });
    const glass = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2; return atR(u + 0.48 * Math.cos(t), 105 + 15.5 * Math.sin(t)); });
    back += poly(ring, C.ochreD) + poly(glass, '#9FD3DF');
    const [cx, cy] = atR(u + 0.1, 99); back += `<ellipse cx="${cx}" cy="${cy}" rx="9" ry="4" fill="#FFFFFF" opacity="0.9"/>`;
    // Lichtfleck auf dem Boden
    back += poly([P(u - 0.6, 0.2), P(u + 0.6, 0.2), P(u + 1.3, 2.6), P(u + 0.1, 2.6)], C.cream, ' opacity="0.10"');
  }
  // Bullaugen links (eins), hinter den Boxen
  // Durchgang zum Nebenraum (rechte Wand, links hinten): dort wohnen die übrigen Tiere; man sieht nur ein Stück hinein
  { const u0 = 3.0, u1 = 5.2, zt = 96;
    const op = [atR(u0, 0), atR(u1, 0), atR(u1, zt), atR((u0 + u1) / 2, zt + 18), atR(u0, zt)];
    back += `<clipPath id="nebenraum"><polygon points="${pts(op)}"/></clipPath><g clip-path="url(#nebenraum)">`;
    back += `<rect x="-400" y="-400" width="800" height="800" fill="#4A3423"/>`;
    for (let z = 0, k = 0; z < 200; z += 15, k++) back += poly([P(-2, -5, z), P(8, -5, z), P(8, -5, z + 15), P(-2, -5, z + 15)], k % 2 ? '#5E4330' : '#664A35');
    back += poly([P(-2, 0), P(8, 0), P(8, -5), P(-2, -5)], '#7A5A3C');
    back += poly([P(1.2, -0.6), P(4.6, -0.6), P(4.6, -4.4), P(1.2, -4.4)], '#B39A55');
    { const [x, y] = P(2.8, -3.0, 70); back += `<circle cx="${x}" cy="${y}" r="60" fill="${C.lamp}" opacity="0.18"/>` + lantern(x, y); }
    const inner = [[2.2, -3.6, FIG.tortoise.idle(0), false, 0.8], [3.5, -2.8, FIG.dodo.idle(0), true, 0.85], [2.0, -1.9, FIG.dodo.eat(0.5), false, 0.85], [3.3, -1.2, FIG.rail.idle(0.3), true, 0.85]];
    for (const [x, y, svg, fl, sc] of inner) { const [px, py] = P(x, y); back += `<g transform="translate(${px} ${py}) scale(${fl ? -sc : sc} ${sc})">${svg}</g>`; }
    back += `<rect x="-400" y="-400" width="800" height="800" fill="#1E140C" opacity="0.32"/></g>`;
    // Türrahmen aus Balken (kein Schild: man geht nicht hinein, der Durchgang zeigt nur, wo die übrigen Tiere sind)
    back += box(u0 - 0.3, -0.05, 0.3, 0.35, 0, zt + 8, W.ribL, W.ribL, W.rib) + box(u1, -0.05, 0.3, 0.35, 0, zt + 8, W.ribL, W.ribL, W.rib);
    back += poly([atR(u0 - 0.3, zt), atR(u1 + 0.3, zt), atR(u1 + 0.3, zt + 10), atR((u0 + u1) / 2, zt + 28), atR(u0 - 0.3, zt + 10)], W.rib);
  }
  // Boden: Dielen längs
  back += poly([P(0, 0), P(X, 0), P(X, Y), P(0, Y)], W.floorA);
  for (let y = 0; y < Y; y += 0.5) back += poly([P(0, y), P(X, y), P(X, y + 0.5), P(0, y + 0.5)], (y * 2) % 2 ? W.floorB : W.floorA) + line(P(0, y), P(X, y), '#8E6640', 0.8, ' opacity="0.5"');
  for (let i = 0; i < 40; i++) { const x = rnd() * X, y = Math.floor(rnd() * Y * 2) / 2; back += line(P(x, y), P(x, y + 0.5), '#8E6640', 0.8, ' opacity="0.5"'); }
  // Spanten an beiden Wänden, oben Deckenbalken (abgeschnitten)
  for (let u = 1.6; u < Y; u += 2.6) back += box(-0.05, u, 0.3, 0.35, 0, WH, W.ribL, W.rib, W.ribL);
  for (let u = 1.4; u < X; u += 2.6) if (u < 2.6 || u > 5.6) back += box(u, -0.05, 0.35, 0.3, 0, WH, W.ribL, W.ribL, W.rib);
  // goldene Leitung vom Zeitkern oben (an der Decke entlang, hinten rechts nach unten zur Luke)
  back += line(atR(13.2, WH), atR(13.2, 156), C.ochreD, 5) + line(atR(13.2, 156), atR(5.8, 156), C.ochreD, 5) + line(atR(13.2, 156), atR(5.8, 156), C.gold, 2, ' opacity="0.9"');
  const S = scene(), PN = scene();   // PN: Bretterwände vor den Boxen (im Spiel vor den Tieren darin)
  // Luke mit Aufzug: Rahmen, Plattform gerade oben angekommen
  const hx = 7.2, hy = 4.6, hw = 3.4, hd = 2.8;
  back += poly([P(hx - 0.25, hy - 0.25), P(hx + hw + 0.25, hy - 0.25), P(hx + hw + 0.25, hy + hd + 0.25), P(hx - 0.25, hy + hd + 0.25)], W.rib);
  back += poly([P(hx, hy), P(hx + hw, hy), P(hx + hw, hy + hd), P(hx, hy + hd)], '#2E2016');
  S.abs(hx + hw, hy + hd, box(hx, hy, hw, hd, -2, 6, '#C9A06E', '#A47A50', '#8C6440') +
    poly([P(hx + 0.2, hy + 0.2, 4), P(hx + hw - 0.2, hy + 0.2, 4), P(hx + hw - 0.2, hy + hd - 0.2, 4), P(hx + 0.2, hy + hd - 0.2, 4)], 'none', ` stroke="${C.ochreD}" stroke-width="2" stroke-dasharray="6 5"`), SKIP);   // im Spiel: Plattform beweglich (src/scenes/ArkScene.js)
  // Seile zur Winde an der Decke
  for (const [x, y] of [[hx + 0.15, hy + 0.15], [hx + hw - 0.15, hy + 0.15], [hx + 0.15, hy + hd - 0.15], [hx + hw - 0.15, hy + hd - 0.15]]) S.abs(hx + hw + 0.01, hy + hd + 0.01, line(P(x, y, 4), P(x, y, WH + 40), '#5A4632', 1.6), SKIP);
  // Geländer der Plattform (hinten und links), vorne offen zum Aussteigen
  S.abs(hx + hw, hy, line(P(hx, hy, 26), P(hx + hw, hy, 26), W.rib, 2.4) + [0, 1, 2, 3].map((k) => line(P(hx + k * hw / 3, hy, 4), P(hx + k * hw / 3, hy, 26), W.rib, 1.6)).join(''), SKIP);
  S.abs(hx, hy + hd, line(P(hx, hy, 26), P(hx, hy + hd, 26), W.rib, 2.4) + [0, 1, 2].map((k) => line(P(hx, hy + k * hd / 2, 4), P(hx, hy + k * hd / 2, 26), W.rib, 1.6)).join(''), SKIP);
  // Neue Tiere steigen aus: Schildkröte noch auf der Plattform, Dodo schon unten, Lemur hinterher
  S.put(hx + 1.6, hy + 1.2, `<g transform="translate(0 -6)">${fig(FIG.tortoise)}</g>`, false, 1, SKIP);
  S.put(hx + 2.8, hy + 2.2, `<g transform="translate(0 -6)">${fig(FIG.lemur)}</g>`, false, 1, SKIP);
  S.put(hx + hw + 0.9, hy + hd + 0.6, fig(FIG.dodo, 'walk', 0.3), false, 1, SKIP);
  // Forscherin mit Klemmbrett und Ivy begrüßen sie
  S.put(hx + hw + 1.2, hy + hd + 1.8, person({ hair: '#8A5A3B', hairD: '#6E4630', skin: ['#C98E68', '#B07A56'] }), true, 0.8, SKIP);
  S.put(hx + 1.4, hy + hd + 1.6, girl.idleBack(0), false, 0.95, SKIP);
  // Boxen an der linken Wand: Stroh, niedrige Bretterwände, Tiere
  const stalls = [[0.6, 3.0], [3.4, 6.2], [6.6, 9.6]];
  for (const [a, b] of stalls) back += poly([P(0, a), P(2.6, a), P(2.6, b), P(0, b)], C.straw) +
    Array.from({ length: 14 }, () => { const x = rnd() * 2.4, y = a + rnd() * (b - a); const [px, py] = P(x, y); return `<path d="M${f(px - 6)} ${f(py)} L${f(px + 6)} ${f(py - 2)}" stroke="${C.strawD}" stroke-width="1.4"/>`; }).join('');
  const plank = (x0, y0, x1, y1, h = 22) => poly([P(x0, y0), P(x1, y1), P(x1, y1, h), P(x0, y0, h)], W.c) + poly([P(x0, y0, h - 5), P(x1, y1, h - 5), P(x1, y1, h), P(x0, y0, h)], W.floorL) + line(P(x0, y0, 10), P(x1, y1, 10), W.rib, 1);
  // in kurzen Stücken, jedes nach seinem vorderen Ende sortiert (lange Bretter lägen sonst vor oder hinter ganzen Tieren)
  const plankSeg = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.45));
    for (let k = 0; k < n; k++) { const a = [x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n], b = [x0 + (x1 - x0) * (k + 1) / n, y0 + (y1 - y0) * (k + 1) / n];
      PN.abs(b[0], b[1] + 0.01, plank(a[0], a[1], b[0], b[1])); } };
  for (const y of [0.6, 3.2, 6.4, 9.6]) plankSeg(0, y, 2.7, y);
  for (const [a, b] of stalls) { plankSeg(2.7, a, 2.7, a + 0.9); plankSeg(2.7, b - 0.7, 2.7, b); }
  S.put(1.0, 1.6, rare(FIG.dodo, 'E1'), false, 1, SKIP); S.put(1.9, 2.4, rare(FIG.dodo, 'S2', 'eat', 0.3), true, 1, SKIP);
  S.put(1.4, 5.0, rare(FIG.hippo, 'S1'), false, 0.62, SKIP);
  S.put(1.0, 7.6, rare(FIG.rail, 'S1'), false, 1, SKIP); S.put(2.0, 8.6, rare(FIG.rail, 'E2', 'idle', 0.5), true, 1, SKIP);
  // Rechte Wand: Sitzstange mit Papageien, darunter hängen Flughunde; Kletterpfosten für Lemuren; warmer Stein für den Skink
  const perch = (u0, u1, z) => box(u0, 0.5, u1 - u0, 0.22, z, 5, W.floorL, W.c, W.rib) + line(atR(u0 + 0.1, z), P(u0 + 0.1, 0.5, z), W.rib, 2) + line(atR(u1 - 0.1, z), P(u1 - 0.1, 0.5, z), W.rib, 2);
  back += perch(6.4, 10.6, 118);
  if (draw) { const [x, y] = P(7.0, 0.6, 123); back += `<g transform="translate(${x} ${y}) scale(0.8)">${rare(FIG.parrot, 'S2')}</g>`; }
  if (draw) { const [x, y] = P(8.0, 0.6, 123); back += `<g transform="translate(${x} ${y}) scale(-0.8 0.8)">${rare(FIG.parrot, 'E2', 'idle', 0.4)}</g>`; }
  if (draw) { const [x, y] = P(9.0, 0.6, 118); back += `<g transform="translate(${x} ${y}) scale(0.8)">${FIG.flyingfox.hang(0)}</g>`; }
  if (draw) { const [x, y] = P(9.9, 0.6, 118); back += `<g transform="translate(${x} ${y}) scale(0.8)">${FIG.flyingfox.hang(0.5)}</g>`; }
  // Kletterpfosten mit Plattform (Lemur sitzt oben)
  S.abs(12.0, 2.0, box(11.6, 1.6, 0.3, 0.3, 0, 70, W.floorL, W.c, W.rib) + box(11.1, 1.1, 1.3, 1.3, 70, 6, W.floorL, W.c, W.rib), { foot: [11.5, 1.5, 12.0, 2.0] });
  S.abs(12.01, 2.01, (() => { const [x, y] = P(11.75, 1.75, 76); return `<g transform="translate(${x} ${y}) scale(0.9)">${rare(FIG.lemur, 'S1', 'sun')}</g>`; })(), SKIP);
  // (warmer Stein mit Wärmelampe vor der Treppe entfernt, Andre 7. Dezember 2026: stand im Weg)
  // Treppe nach oben aufs Deck (hinten rechts), Licht fällt herein
  // Lichtschein bleibt hinten im Bild; die Stufen sind ein Möbel mit Grundfläche: Ivy kann hinten an der Wand links neben
  // die Treppe laufen und steht dann dahinter (Andre 10. Dezember 2026: wurde vor der Treppe gezeichnet)
  S.abs(14.8, 2.4, poly([P(12.6, 0, WH), P(14.8, 0, WH), P(14.8, 2.4, 0), P(12.6, 2.4, 0)], C.cream, ' opacity="0.13"'), { decal: true });
  S.abs(14.6, 2.4, (() => { let o = '';
    for (let k = 0; k < 9; k++) { const y = 2.4 - k * 0.26, z = k * 19; o += box(13.0, y - 0.26, 1.6, 0.26, z, 19, W.floorL, W.c, W.rib); } return o; })(), { foot: [13.0, 0.06, 14.6, 2.4] });
  // Futtersäcke, Wassertrog, Kisten
  S.abs(5.2, 9.4, box(3.6, 8.6, 1.6, 0.8, 0, 14, '#7BC4D6', W.c, W.rib) + poly([P(3.75, 8.75, 14), P(5.05, 8.75, 14), P(5.05, 9.25, 14), P(3.75, 9.25, 14)], '#5FB0C4'), { foot: [3.6, 8.6, 5.2, 9.4] });
  for (const [x, y] of [[13.2, 8.4], [13.9, 7.6]]) S.put(x, y, `${shadow(16)}<path d="M-12 0 L-14 -22 L-6 -28 L8 -28 L14 -22 L12 0 Z" fill="#D8C79F"/><path d="M2 -28 L8 -28 L14 -22 L12 0 L2 0 Z" fill="#BFAE88"/><rect x="-8" y="-18" width="12" height="7" fill="${C.coral}" opacity="0.7"/>`, false, 1, { foot: { c: [x, y], r: 0.4 } });
  S.abs(13.6, 6.4, box(12.4, 5.2, 1.2, 1.2, 0, 34, '#C9A06E', W.c, W.rib) + box(12.6, 5.4, 0.9, 0.9, 34, 26, '#C9A06E', W.c, W.rib), { foot: [12.4, 5.2, 13.6, 6.4] });
  // Laternen an den Deckenbalken
  let lamps = ''; for (const [u, v] of [[4, 5], [9, 3], [5.5, 8.5], [12, 7]]) { const [x, y] = P(u, v, 140); lamps += lantern(x, y); }
  // Vorderkante: Schnitt durch Boden und Wände
  const front = poly([P(0, Y), P(X, Y), P(X, Y, -34), P(0, Y, -34)], W.cut) + poly([P(X, Y), P(X, 0), P(X, 0, -34), P(X, Y, -34)], '#4E3826') +
    poly([P(0, Y, 0), P(-0.7, Y, 0), P(-0.7, Y, WH), P(0, Y, WH)], W.cut) + poly([P(X, 0, 0), P(X, -0.7, 0), P(X, -0.7, WH), P(X, 0, WH)], W.cut) +
    poly([P(-0.7, -0.7, WH), P(X, -0.7, WH), P(X, 0, WH), P(0, 0, WH), P(0, Y, WH), P(-0.7, Y, WH)], W.cut);
  const c = P(X / 2, Y / 2);
  if (draw) finish('arche-unterdeck', [c[0] - 600, c[1] - 360, 1200, 675], '#2A1D13', back + S.svg() + PN.svg() + lamps + front, 'Arche: Unterdeck mit den Tieren, in der Mitte die Luke für den Aufzug');
  // Spieldaten: Ivy läuft rechts der Boxen; die Treppe hinten rechts führt aufs Deck. Boxen und Sitzstange sind „Gehege“
  // ohne feste Art (welche Tiere wohin, entscheidet src/scenes/ArkScene.js). Der Durchgang zum Nebenraum ist nur Andeutung.
  const stall = (id, a, b) => ({ id, sp: [], poly: [[0.25, a + 0.25], [2.45, a + 0.25], [2.45, b - 0.25], [0.25, b - 0.25]], gap: [2.7, (a + b) / 2] });
  return { id: 'hold', sky: '#2A1D13', bg: back, room: S.items(), pen: PN.items(), front: lamps + front,
    walk: { polys: [[[2.95, 0.4], [12.55, 0.4], [12.55, 2.55], [14.6, 2.55], [14.6, 9.7], [2.95, 9.7]]], holes: [] },
    doors: [{ id: 'deck', to: 'deck', zone: [13.0, 2.25, 14.6, 2.75], spawn: [14.3, 4.6], label: { at: [13.8, 1.2], z: 186 } }],
    pens: [stall('stall1', 0.6, 3.0), stall('stall2', 3.4, 6.2), stall('stall3', 6.6, 9.6),
      { id: 'perch', sp: [], poly: [[6.4, 0.25], [10.6, 0.25], [10.6, 1.0], [6.4, 1.0]], roosts: [7.2, 8.1, 9.0, 9.9].map((u) => P(u, 0.6, 117)) }],
    side: [4.1, 0.1],   // Durchgang zum Nebenraum: dorthin gehen die übrigen Tiere
    hatch: { x: hx, y: hy, w: hw, d: hd },
    start: [hx + hw / 2, hy + hd / 2], pad: [hx + hw / 2, hy + hd / 2], bounds: { x: c[0] - 520, y: c[1] - 420, w: 1040, h: 700 } };
};

// =====================================================================
// Bild 2 + 3: Reling über der Wolkendecke
// =====================================================================
// Wolkendecke von oben: Buckel aus flachen Ellipsen; hole = { x, y, rx, ry } lässt ein Loch
const cloudDeck = (VB, hole, ps = 1) => {
  seed = 31;
  const [vx, vy, vw, vh] = VB; let o = '', base = '';
  const items = [];
  const gy = 46 * ps, gx = 120 * ps;
  for (let y = vy - 40 * ps; y < vy + vh + 60 * ps; y += gy) for (let x = vx - 80 * ps + (Math.round((y - vy) / gy) % 2) * 60 * ps; x < vx + vw + 80 * ps; x += gx) {
    const jx = x + (rnd() - 0.5) * 50 * ps, jy = y + (rnd() - 0.5) * 20 * ps; let s = (0.8 + rnd() * 0.5) * ps;
    if (hole) { const d = Math.hypot((jx - hole.x) / hole.rx, (jy - hole.y) / hole.ry);
      if (d < 1) continue; if (d < 1.4) s *= 0.55 + (d - 1) * 1.1; }
    items.push([jx, jy, s]);
  }
  for (const [x, y, s] of items.sort((a, b) => a[1] - b[1])) {
    o += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><ellipse cx="0" cy="8" rx="78" ry="30" fill="#C9D6E2"/><ellipse cx="-30" cy="0" rx="44" ry="24" fill="#DCE6EE"/><ellipse cx="22" cy="-4" rx="52" ry="28" fill="#E6EEF4"/>` +
      `<ellipse cx="-26" cy="-8" rx="36" ry="17" fill="#FFFFFF"/><ellipse cx="22" cy="-12" rx="40" ry="19" fill="#FFFFFF"/><ellipse cx="-4" cy="-16" rx="26" ry="12" fill="#FFFFFF"/></g>`;
  }
  base = `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#D6E1EA"${hole ? ' mask="url(#hole)"' : ''}/>`;
  const defs = hole ? `<mask id="hole"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#fff"/><ellipse cx="${hole.x}" cy="${hole.y}" rx="${hole.rx * 1.05}" ry="${hole.ry * 1.05}" fill="#000"/></mask>` : '';
  return { svg: base + o, defs };
};
// Zeitkern fürs Spiel: nur das Innere (Schein, zwei kleine Ringe, Kugel, Sockel); die zwei großen Ringe zeichnet das Spiel
// und lässt sie taumeln (src/scenes/ArkScene.js, Andre 7. Dezember 2026)
const armInner = (r) => `<ellipse cx="0" cy="0" rx="${r * 2.2}" ry="${r * 2.2}" fill="url(#core)" opacity="0.7"/>` +
  [[0, 0.3, C.gold], [90, 0.3, C.ochreD]].map(([rot, sq, col]) => `<ellipse cx="0" cy="0" rx="${f(r * 0.62)}" ry="${f(r * 0.62 * sq)}" transform="rotate(${rot})" fill="none" stroke="${col}" stroke-width="3"/>`).join('') +
  ARK.core(0, 0, r * 0.32) + `<rect x="-3" y="${r}" width="6" height="14" fill="${C.woodDD}"/><rect x="-14" y="${r + 10}" width="28" height="6" fill="${C.woodD}"/>`;
const reling = (open, draw = true) => {
  // Das ganze Deck der Arche als Schiff (Heck links oben, Bug rechts unten), ringsum Wolken; Blick nach oben rechts
  // nah wie im Spiel: 800 × 450 Weltpixel auf 1600 × 900
  const Z = 2, VB = [-130, 20, 800, 450];
  const BND = { x: -620, y: -300, w: 1560, h: 900 };   // Heck 4 Felder länger (Andre: mehr Platz an Deck)   // im Spiel: so weit darf die Kamera (die Wolken füllen alles)
  let body = '', defs = '';
  const hole = { x: 530, y: 100, rx: 170, ry: 88 };
  if (open && draw) {
    // Die gewählte Lichtung tief unten: echte Karte, herausgezoomt (Bildschirmfoto aus dem Spiel), leicht verschleiert
    body += `<rect x="${VB[0]}" y="${VB[1]}" width="${VB[2]}" height="${VB[3]}" fill="${C.sea}"/>`;
    const k = 0.46; body += `<image href="arche-blick-forest.png" x="${hole.x - 730 * k}" y="${hole.y - 600 * k}" width="${1600 * k}" height="${900 * k}"/>`;
    body += `<rect x="${VB[0]}" y="${VB[1]}" width="${VB[2]}" height="${VB[3]}" fill="#EAF3F4" opacity="0.14"/>`;
    for (const [dx, w] of [[-70, 28], [-10, 44], [60, 24]]) body += poly([[hole.x + dx - 80, VB[1]], [hole.x + dx - 80 + w, VB[1]], [hole.x + dx + w * 1.6, hole.y + 50], [hole.x + dx, hole.y + 50]], '#FFF6DA', ' opacity="0.16"');
  }
  const cd = cloudDeck(draw ? VB : [BND.x - 200, BND.y - 160, BND.w + 400, BND.h + 320], open ? hole : null, 0.45);   // im Spiel mit Rand: die Wolken treiben
  if (draw) { body += cd.svg; defs += cd.defs; }

  // ---- Schiff ----
  const OUT = [[-4, 1.5], [-2.8, 0], [15, 0], [20, 4.5], [15, 9], [-2.8, 9], [-4, 7.5]];
  const H = 120, mid = 4.5;
  const keel = ([x, y]) => [x + (x < -2 ? 1.6 : x > 14 ? -2.2 : 0), mid + (y - mid) * 0.8];
  let d = '';
  // Schatten des Schiffs auf den Wolken
  // Rumpf: sichtbare Außenseiten (Heck links, Seite vorn links, Bug vorn rechts), Planken, Bullaugen
  const face = (a, b, col) => { const ka = keel(a), kb = keel(b); let o = poly([P(...a, 0), P(...b, 0), P(...kb, -H), P(...ka, -H)], col);
    for (const t of [0.22, 0.44, 0.66, 0.85]) { const pa = [a[0] + (ka[0] - a[0]) * t, a[1] + (ka[1] - a[1]) * t], pb = [b[0] + (kb[0] - b[0]) * t, b[1] + (kb[1] - b[1]) * t]; o += line(P(...pa, -H * t), P(...pb, -H * t), W.cut, 1.1, ' opacity="0.5"'); }
    return o; };
  d += face([-4, 1.5], [-4, 7.5], W.rib) + face([-4, 7.5], [-2.8, 9], W.rib) + face([-2.8, 9], [15, 9], W.b) + face([15, 9], [20, 4.5], W.c);
  for (let x = -1.4; x < 14.5; x += 1.6) { const [px, py] = P(x, 8.75, -34); d += `<ellipse cx="${px}" cy="${py}" rx="7" ry="7.5" fill="${W.cut}"/><ellipse cx="${px}" cy="${py}" rx="4.6" ry="5" fill="${x > 2 && x < 3 ? C.goldL : C.glass}"/>`; }
  // Zifferblatt am Bug
  { const [px, py] = P(17.6, 7, -26); d += `<g transform="translate(${px} ${py})">${ARK.dial(0, 0, 15)}</g>`; }
  // Deck: Dielen, geschnitten auf den Umriss
  d += `<clipPath id="deckclip"><polygon points="${pts(OUT.map(([x, y]) => P(x, y)))}"/></clipPath>`;
  let planks = '';
  for (let y = 0; y < 9; y += 0.5) planks += poly([P(-5, y), P(21, y), P(21, y + 0.5), P(-5, y + 0.5)], (y * 2) % 2 ? W.floorB : W.floorA);
  seed = 9; for (let i = 0; i < 84; i++) { const x = rnd() * 24 - 4, y = Math.floor(rnd() * 18) / 2; planks += line(P(x, y), P(x, y + 0.5), '#8E6640', 0.8, ' opacity="0.5"'); }
  d += `<g clip-path="url(#deckclip)">${planks}</g>`;
  // Reling: hinten (Seite oben rechts und Bug hinten) zuerst, vorne zuletzt
  const railRun = (a, b, n) => { let o = ''; for (let k = 0; k <= n; k++) { const t = k / n; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; o += line(P(x, y, 0), P(x, y, 30), W.rib, 2.2); }
    return o + poly([P(a[0], a[1], 28), P(b[0], b[1], 28), P(b[0], b[1], 34), P(a[0], a[1], 34)], W.c) + line(P(a[0], a[1], 34), P(b[0], b[1], 34), W.floorL, 2); };
  const railBack = railRun([-4, 1.5], [-2.8, 0], 2) + railRun([-2.8, 0], [15, 0], 34) + railRun([15, 0], [20, 4.5], 9);
  const railFront = railRun([-4, 7.5], [-4, 1.5], 9) + railRun([-2.8, 9], [-4, 7.5], 2) + railRun([15, 9], [-2.8, 9], 34) + railRun([20, 4.5], [15, 9], 9);
  // Seile vom Ballon (oben aus dem Bild)
  // hinten hinter dem Deck, vorne über allem (im Spiel: vorn über Ivy)
  const rope = ([x, y]) => line(P(x, y, 34), P(x - 1, y - 2.2, 760), '#5A4632', 1.5);
  const ropesFront = [[0, 9], [6, 9], [13, 9]].map(rope).join('');
  d += [[-1, 0.6], [4, 0], [9, 0], [14, 0]].map(rope).join('');
  d += railBack;
  const S = scene();
  // Fahne am Heck
  S.abs(-3.2, 4.6, line(P(-3.3, 4.5, 0), P(-3.3, 4.5, 150), C.metalD, 3) + poly([P(-3.3, 4.5, 148), P(-3.3, 4.5, 120), [P(-3.3, 4.5, 134)[0] - 56, P(-3.3, 4.5, 134)[1] + 6]], C.coral), { foot: { c: [-3.3, 4.5], r: 0.15 } });
  // Zeitkern: Armillarsphäre auf dem Achterdeck, goldene Leitung ins Unterdeck
  S.abs(7.6, 2.5, (() => { const [x, y] = P(7.0, 1.9); return `<defs>${ARK.SKY}</defs>` + poly([P(6.3, 1.2), P(7.7, 1.2), P(7.7, 2.6), P(6.3, 2.6)], C.ochreD, ' opacity="0.5"') + `<g transform="translate(${x} ${y})">${shadow(30)}<g transform="translate(0 -56) scale(1.3)">${draw ? ARK.armillary(0, 0, 26) : armInner(26)}</g></g>`; })(), { foot: { c: [7.0, 1.9], r: 0.7 }, tag: 'core' });
  // Deckhaus mittschiffs mit Spitzdach (First längs), Tür, Fenster, Rettungsring
  const hx0 = 0.1, hx1 = 3.9, hy0 = 2.2, hy1 = 6.8, hz = 66, rz = 106;
  S.abs(hx1, hy1, (() => { let o = poly([P(hx0, hy1, 0), P(hx1, hy1, 0), P(hx1, hy1, hz), P(hx0, hy1, hz)], W.c) +
    poly([P(hx1, hy1, 0), P(hx1, hy0, 0), P(hx1, hy0, hz), P(hx1, mid, rz), P(hx1, hy1, hz)], W.b);
    for (let z = 12; z < hz; z += 12) o += line(P(hx0, hy1, z), P(hx1, hy1, z), W.rib, 0.8, ' opacity="0.6"');
    o += poly([P(hx0 - 0.3, hy0 - 0.3, hz - 2), P(hx1 + 0.3, hy0 - 0.3, hz - 2), P(hx1 + 0.3, mid, rz), P(hx0 - 0.3, mid, rz)], C.coralD);
    o += poly([P(hx0 - 0.3, mid, rz), P(hx1 + 0.3, mid, rz), P(hx1 + 0.3, hy1 + 0.3, hz - 2), P(hx0 - 0.3, hy1 + 0.3, hz - 2)], C.coral);
    for (const u of [hx0 + 0.4, hx0 + 2.4]) o += poly([P(u, hy1, 26), P(u + 0.9, hy1, 26), P(u + 0.9, hy1, 50), P(u, hy1, 50)], C.ink) + poly([P(u + 0.1, hy1, 28), P(u + 0.8, hy1, 28), P(u + 0.8, hy1, 48), P(u + 0.1, hy1, 48)], C.glass);
    o += poly([P(hx1, 4.0, 0), P(hx1, 5.1, 0), P(hx1, 5.1, 48), P(hx1, 4.0, 48)], W.rib) + poly([P(hx1, 4.1, 0), P(hx1, 5.0, 0), P(hx1, 5.0, 45), P(hx1, 4.1, 45)], '#5A3E28');
    const [lx, ly] = P(hx0 + 1.9, hy1, 36); o += `<circle cx="${lx}" cy="${ly}" r="9" fill="none" stroke="${C.cream}" stroke-width="5"/><circle cx="${lx}" cy="${ly}" r="9" fill="none" stroke="${C.coral}" stroke-width="5" stroke-dasharray="7 7"/>`;
    // Schornstein
    o += box(hx0 + 1.0, 3.6, 0.5, 0.5, rz - 16, 40, C.steel, C.metalD, C.metal); return o; })(), { foot: [hx0 - 0.2, hy0 - 0.2, hx1 + 0.1, hy1 + 0.1] });
  // Kartentisch vorn an der Schiffskante links vom Fernrohr an der freien Stelle (Andre): Seekarte mit Insel, Nadeln und Kompass; hier verteilt man unterwegs Tiere an die Crew
  S.abs(8.0, 8.3, box(6.8, 7.5, 1.2, 0.8, 0, 24, W.floorL, W.c, W.rib) + (() => {
    let o = poly([P(6.9, 7.58, 24.5), P(7.92, 7.58, 24.5), P(7.92, 8.22, 24.5), P(6.9, 8.22, 24.5)], '#F1E3C2') +
      line(P(6.9, 8.22, 24.5), P(7.92, 8.22, 24.5), '#C9B48C', 1.2);
    const isle = [[7.15, 7.75], [7.42, 7.68], [7.6, 7.8], [7.54, 8.02], [7.28, 8.1], [7.1, 7.95]].map(([x, y]) => P(x, y, 24.6));
    o += poly(isle, '#9FC98A') + line(P(7.25, 7.8, 24.6), P(7.46, 7.98, 24.6), '#6E9F64', 1);
    for (const [x, y, col] of [[7.3, 7.86, C.coral], [7.48, 7.84, '#4A7BD0'], [7.76, 8.0, C.coral]]) { const [px, py] = P(x, y, 24.6); o += line([px, py], [px, py - 7], C.ink, 1) + `<circle cx="${px}" cy="${py - 7}" r="2.2" fill="${col}"/>`; }
    const [cx, cy] = P(7.78, 7.72, 24.6); o += `<ellipse cx="${cx}" cy="${cy}" rx="6" ry="3" fill="none" stroke="${C.ochreD}" stroke-width="1"/>` + line([cx - 5, cy], [cx + 5, cy], C.ochreD, 0.8) + line([cx, cy - 2.6], [cx, cy + 2.6], C.ochreD, 0.8);
    return o; })(), { foot: [6.8, 7.5, 8.0, 8.3] });
  // Schild an der Tür (Beschriftung, plan.md: alles Interaktive beschriftet)
  // Treppe ins Unterdeck: Luke mit Geländer
  S.abs(11.4, 5.8, box(10.0, 4.4, 1.4, 1.4, 0, 8, '#5A3E28', W.c, W.rib) + poly([P(10.2, 4.6, 8), P(11.2, 4.6, 8), P(11.2, 5.6, 8), P(10.2, 5.6, 8)], '#2E2016') +
    line(P(10.0, 4.4, 8), P(10.0, 4.4, 30), W.rib, 2) + line(P(11.4, 4.4, 8), P(11.4, 4.4, 30), W.rib, 2) + line(P(10.0, 4.4, 30), P(11.4, 4.4, 30), W.c, 3), { tag: 'hatch' });
  // Brücke am Bug: kleines Häuschen, davor Steuerrad und Zeitkompass, Prof. Noah
  S.abs(15.6, 6.0, box(13.4, 3.2, 2.2, 2.8, 0, 56, W.floorL, W.c, W.b) + poly([P(13.2, 3.0, 56), P(15.8, 3.0, 56), P(15.8, 6.2, 56), P(13.2, 6.2, 56)], W.rib) +
    [13.7, 14.6].map((u) => poly([P(u, 6.0, 26), P(u + 0.7, 6.0, 26), P(u + 0.7, 6.0, 46), P(u, 6.0, 46)], C.glass)).join('') +
    poly([P(15.6, 3.6, 26), P(15.6, 5.6, 26), P(15.6, 5.6, 46), P(15.6, 3.6, 46)], C.glass) + line(P(14.4, 4.2, 56), P(14.4, 4.2, 96), C.metalD, 2) + `<circle cx="${P(14.4, 4.2, 96)[0]}" cy="${P(14.4, 4.2, 96)[1]}" r="3" fill="${C.coral}"/>`, { foot: [13.3, 3.1, 15.7, 6.1] });
  S.abs(16.9, 5.0, box(16.3, 4.4, 0.6, 0.6, 0, 26, W.floorL, W.c, W.rib) + (() => { const [x, y] = P(16.6, 4.7, 26); return `<g transform="translate(${x} ${y - 30})"><circle r="16" fill="none" stroke="${W.rib}" stroke-width="3"/>${[0, 1, 2, 3].map((k) => line([Math.cos(k * 0.785) * 22, Math.sin(k * 0.785) * 22], [-Math.cos(k * 0.785) * 22, -Math.sin(k * 0.785) * 22], W.rib, 2.4)).join('')}<circle r="4" fill="${C.ochreD}"/></g>`; })(), { foot: [16.2, 4.3, 17.0, 5.1] });
  S.put(16.0, 5.6, profEZ(), false, 0.82, { npc: true, foot: { c: [16.0, 5.6], r: 0.35 }, cond: { winter: false } });
  // im Eis (plan.md 6d.6): Anorak und Bommelmütze, dieselbe Figur wie in stil-tests/worker.cjs
  WORKER.WINTER.on = true;
  S.put(16.0, 5.6, WORKER.draw('ez', 'idle', 0), false, 0.82, { npc: true, foot: { c: [16.0, 5.6], r: 0.35 }, cond: { winter: true }, alt: true });
  WORKER.WINTER.on = false;
  // Ivy an der Reling oben rechts, von hinten, schaut hinunter; Fernrohr daneben
  S.put(11.8, 0.7, girl.idleBack(0), false, 1, SKIP);
  S.abs(10.2, 0.9, line(P(10, 0.8, 0), P(9.8, 0.6, 40), C.metalD, 2) + line(P(10.3, 0.9, 0), P(9.8, 0.6, 40), C.metalD, 2) + line(P(9.7, 1.0, 0), P(9.8, 0.6, 40), C.metalD, 2) +
    `<g transform="translate(${P(9.8, 0.6, 44)[0]} ${P(9.8, 0.6, 44)[1]}) rotate(-24)"><rect x="-6" y="-5" width="34" height="10" fill="${C.ochreD}"/><rect x="24" y="-6" width="8" height="12" fill="${C.ochre}"/></g>`, { foot: { c: [10.0, 0.8], r: 0.35 } });
  // Forschertisch am Heck mit Mikroskop und Gläsern, Forscher daran
  S.abs(1.0, 8.4, box(-1.0, 7.4, 2.0, 1.0, 0, 26, W.floorL, W.c, W.rib) + (() => { let o = ''; for (const [k, col] of [[-0.6, C.screen], [-0.2, '#9FD07A'], [0.2, C.ochre]]) { const [jx, jy] = P(k, 7.9, 26); o += `<rect x="${jx - 3.5}" y="${jy - 14}" width="7" height="14" fill="${C.glassL}" fill-opacity="0.7"/><rect x="${jx - 3.5}" y="${jy - 8}" width="7" height="8" fill="${col}"/>`; }
    const [mx, my] = P(0.6, 7.9, 26); return o + `<g transform="translate(${mx} ${my})"><rect x="-6" y="-3" width="12" height="3" fill="${C.ink}"/><path d="M-2 -3 L-2 -16 L4 -24 L7 -22 L2 -15 L2 -3 Z" fill="${C.metalL}"/></g>`; })(), { foot: [-1.0, 7.4, 1.0, 8.4] });
  S.put(1.6, 7.9, person({ hair: '#2C3A44', hairD: '#1E2A32', skin: ['#E2B48E', '#C99A74'], specs: true }), false, 0.82, SKIP);   // im Spiel: die Crew
  // Kisten, Fässer, Seilrolle an der hinteren Reling
  const barrel = (s = 1) => `<g transform="scale(${s})">${shadow(14)}<path d="M-12 0 L-14 -14 L-12 -28 L12 -28 L14 -14 L12 0 Z" fill="${W.c}"/><path d="M2 -28 L12 -28 L14 -14 L12 0 L2 0 Z" fill="${W.b}"/><rect x="-14" y="-20" width="28" height="3" fill="${C.metalD}"/><rect x="-13" y="-8" width="26" height="3" fill="${C.metalD}"/><ellipse cx="0" cy="-28" rx="12" ry="4" fill="${W.floorL}"/></g>`;
  const bf = (x, y) => ({ foot: { c: [x, y], r: 0.4 } });
  S.put(-0.6, 0.9, barrel(), false, 1, bf(-0.6, 0.9)); S.put(0.2, 0.8, barrel(0.9), false, 1, bf(0.2, 0.8)); S.put(-0.2, 1.6, barrel(), false, 1, bf(-0.2, 1.6));
  S.abs(5.2, 1.4, box(3.6, 0.4, 1.4, 1.0, 0, 26, '#C9A06E', W.c, W.rib) + box(3.8, 0.5, 1.0, 0.8, 26, 20, '#C9A06E', W.c, W.rib), { foot: [3.6, 0.4, 5.0, 1.4] });
  S.put(13.6, 1.0, `${shadow(14)}<ellipse cx="0" cy="-4" rx="16" ry="7" fill="${C.straw}"/><ellipse cx="0" cy="-7" rx="16" ry="7" fill="${C.strawD}"/><ellipse cx="0" cy="-7" rx="8" ry="3.5" fill="${W.rib}"/>`, false, 1, { foot: { c: [13.6, 1.0], r: 0.4 } });
  // Pflanzen in Kübeln
  const pot = () => `${shadow(14)}<path d="M-10 0 L-12 -14 L12 -14 L10 0 Z" fill="${C.coralD}"/><path d="M0 -14 C-8 -34 -24 -38 -28 -32 C-20 -30 -10 -22 -2 -14 Z" fill="${C.leaf || '#4E8F5E'}"/><path d="M0 -14 C4 -38 18 -46 24 -42 C16 -36 8 -26 2 -14 Z" fill="#6AA873"/><path d="M0 -14 C-2 -40 0 -52 6 -54 C4 -42 4 -28 2 -14 Z" fill="#4E8F5E"/>`;
  S.put(13.4, 2.4, FIG.tortoise.walk(0.2), false, 1, SKIP);
  // Tiere an Deck: Dodo, Lemur auf dem Dach des Deckhauses? nein: auf einer Kiste; Papagei auf der Reling; Ralle
  S.put(8.2, 8.0, FIG.dodo.idle(0), false, 1, SKIP); S.put(12.6, 3.6, FIG.dodo.eat(0.3), true, 1, SKIP);
  S.abs(13.8, 8.4, box(12.8, 7.6, 1.0, 0.8, 0, 24, '#C9A06E', W.c, W.rib), { foot: [12.8, 7.6, 13.8, 8.4] });
  S.abs(13.81, 8.41, (() => { const [x, y] = P(13.3, 8.0, 24); return `<g transform="translate(${x} ${y})">${FIG.lemur.idle(0)}</g>`; })(), SKIP);
  S.put(8.4, 6.8, FIG.rail.idle(0.2), false, 1, SKIP);
  { const [x, y] = P(8.0, 0, 34); S.abs(8.0, 0.05, `<g transform="translate(${x} ${y}) scale(0.85)">${FIG.parrot.idle(0)}</g>`, SKIP); }
  const ship = d;
  d += S.svg() + railFront + ropesFront;
  body = `<g transform="scale(${Z}) translate(${-VB[0]} ${-VB[1]})">${body}<g>${d}</g></g>`;
  // Wahl der Lichtung: Tafel mit 2 Karten (nur Bild 2)
  if (!open) {
    const px = 30, py = 60, pw = 520, ph = 250;
    let t = `<rect x="${px + 4}" y="${py + 6}" width="${pw}" height="${ph}" rx="10" fill="#000" opacity="0.15"/><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="10" fill="${C.teal}"/>`;
    t += `<text x="${px + pw / 2}" y="${py + 32}" text-anchor="middle" font-family="Bahnschrift, Barlow, sans-serif" font-size="20" fill="#FFFFFF">Wohin als Nächstes?</text>`;
    for (let i = 0; i < 4; i++) t += `<rect x="${px + pw / 2 - 40 + i * 22}" y="${py + 44}" width="10" height="10" transform="rotate(45 ${px + pw / 2 - 35 + i * 22} ${py + 49})" fill="${i < 1 ? C.gold : '#FFFFFF'}" opacity="${i < 1 ? 1 : 0.5}"/>`;
    const card = (cx, title, sub, sp, n, rare) => {
      const x = cx - 115, y = py + 66;
      let o = `<rect x="${x}" y="${y}" width="230" height="166" rx="8" fill="${C.cream}"/>`;
      o += `<rect x="${x}" y="${y}" width="230" height="30" rx="8" fill="${rare ? '#4A7BD0' : C.tealD}"/><rect x="${x}" y="${y + 20}" width="230" height="10" fill="${rare ? '#4A7BD0' : C.tealD}"/>`;
      o += `<text x="${cx}" y="${y + 21}" text-anchor="middle" font-family="Bahnschrift, Barlow, sans-serif" font-size="15" fill="#FFFFFF">${title}</text>`;
      o += `<text x="${cx}" y="${y + 52}" text-anchor="middle" font-family="Bahnschrift, Barlow, sans-serif" font-size="13" fill="${C.ink}">${sub}</text>`;
      sp.forEach(([s, k], j) => { o += `<g transform="translate(${cx - 52 + j * 104} ${y + 132}) scale(${k})">${icon(FIG[s])}</g><text x="${cx - 52 + j * 104}" y="${y + 156}" text-anchor="middle" font-family="Bahnschrift, Barlow, sans-serif" font-size="13" fill="${C.ink}">× ${n[j]}</text>`; });
      return o; };
    t += card(px + 135, 'Seltenes Tier', 'Wald · sonnig', [['lemur', 0.8], ['dodo', 0.8]], [2, 3], true);
    t += card(px + pw - 135, '3 Schildkröten', 'Strand · Regen', [['tortoise', 0.62], ['rail', 0.8]], [3, 2], false);
    body += t;
  }
  if (draw) finish(open ? 'arche-wolkenloch' : 'arche-reling', [0, 0, 1600, 900], '#D6E1EA', body,
    open ? 'Arche: Lichtung gewählt, die Wolken brechen auf, unten liegt die Karte' : 'Arche: an der Reling in Spielgröße, Luke, Zeitkern und Reling nah beieinander; Wahl der nächsten Lichtung', defs);
  // Spieldaten: Ivy läuft innerhalb der Reling; Luke = Treppe ins Unterdeck; an der Reling (oben rechts) die Wahl der
  // nächsten Lichtung. Das Loch in den Wolken macht das Spiel selbst (src/scenes/ArkScene.js, hole).
  const walkPoly = [[-3.45, 1.75], [-2.55, 0.5], [14.8, 0.5], [19.2, 4.5], [14.8, 8.5], [-2.55, 8.5], [-3.45, 7.25]];
  return { id: 'deck', sky: '#D6E1EA', clouds: cd.svg, bg: ship, room: S.items(), front: railFront + ropesFront,
    walk: { polys: [walkPoly], holes: [] },
    doors: [{ id: 'hold', to: 'hold', zone: [10.3, 4.7, 11.1, 5.5], spawn: [9.0, 5.1], away: true,   // nordwestlich der Luke, Blick zur Reling (Andre 10. Dezember 2026: kam südlich heraus und lief gleich wieder hinunter)
      label: { at: [10.7, 5.1], z: 62 } }],
    spots: [{ tag: 'rail', at: [12.0, 1.0], r: 1.6, label: 'actRoute', icon: 'scanner', sign: { key: 'lblRoute', at: [12.4, 0.0], z: 74 } },
      { tag: 'core', at: [7.0, 1.9], r: 1.5, label: 'actCore', icon: 'amber', sign: { key: 'lblCore', at: [6.4, 1.3], z: 100 } },
      { tag: 'crew', at: [7.4, 7.9], r: 1.4, label: 'actCrew', sign: { key: 'lblCrew', at: [7.2, 7.9], z: 46 } }],
    core: { at: [7.0, 1.9], z: 56, r: 33.8 },   // Mitte der Armillarsphäre (Weltpixel über dem Boden) und Radius der großen Ringe
    pens: [{ id: 'deck', sp: [], poly: walkPoly, room: true }],
    hole: { x: 650, y: 40, rx: 150, ry: 80 },   // frei von den Ballonseilen
    start: [11.6, 1.6], bounds: BND };
};

// =====================================================================
// Bild 4: Zeitsprung, die Arche bricht aus dem Wolkenwirbel
// =====================================================================
const zeitsprung = () => {
  seed = 77;
  const VB = [0, 0, 1600, 900], cx = 640, cy = 420;
  let o = `<rect width="1600" height="900" fill="url(#sky)"/>`;
  // ferne Wolken der neuen Epoche (normaler Himmel)
  o += ARK.cloud(1050, 820, 600, 1.6) + ARK.cloud(-80, 860, 520, 1.5) + ARK.cloud(1180, 230, 300, 0.9, '#FFFFFF', '#E4EEF1', 0.6);
  // Wirbel: Spiralarme aus Wolkenbuckeln, außen weiß, innen violett und türkis, Mitte leuchtet golden
  const defs = `<radialGradient id="vortex" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFF4D0"/><stop offset="0.25" stop-color="#F2C14E" stop-opacity="0.9"/><stop offset="0.55" stop-color="#8E7CC3" stop-opacity="0.75"/><stop offset="1" stop-color="#8E7CC3" stop-opacity="0"/></radialGradient>`;
  o += `<ellipse cx="${cx}" cy="${cy}" rx="420" ry="300" fill="url(#vortex)"/>`;
  const tones = [['#FFFFFF', '#D5E0E8'], ['#E9E3F7', '#C9BCE6'], ['#C9BCE6', '#9F8FD1'], ['#A9E3DC', '#6FBFB6'], ['#FFE7A0', '#F2C14E']];
  const puffs = [];
  for (let arm = 0; arm < 4; arm++) for (let k = 0; k < 26; k++) {
    const t = k / 26, ang = arm * Math.PI / 2 + t * 4.2, r = 470 * (1 - t) + 40;
    puffs.push({ x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r * 0.66, s: 1.5 - t * 1.1, tone: tones[Math.min(4, Math.floor(t * 5))], ang });
  }
  for (const p of puffs.sort((a, b) => b.s - a.s)) {
    const rot = (p.ang * 180 / Math.PI + 90).toFixed(0);
    o += `<g transform="translate(${f(p.x)} ${f(p.y)}) rotate(${rot}) scale(${f(p.s)})"><ellipse cx="0" cy="6" rx="64" ry="26" fill="${p.tone[1]}"/><ellipse cx="-4" cy="-2" rx="54" ry="20" fill="${p.tone[0]}"/></g>`;
  }
  // Funken und Lichtstreifen aus der Mitte
  for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, r0 = 60 + rnd() * 80, r1 = r0 + 60 + rnd() * 160;
    o += line([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.7], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.7], i % 3 ? '#FFFFFF' : C.gold, 2 + rnd() * 2, ' opacity="0.7" stroke-linecap="round"'); }
  // Die Arche schießt heraus, leicht nach unten rechts geneigt; Fahrtstreifen dahinter
  const ax = 820, ay = 470, sc = 1.35;
  for (const [dy, len] of [[-40, 320], [10, 420], [60, 300], [110, 260]]) o += line([ax - 120, ay + dy], [ax - 120 - len, ay + dy - len * 0.18], '#FFFFFF', 4, ' opacity="0.6" stroke-linecap="round"');
  o += `<g transform="translate(${ax} ${ay}) rotate(8) scale(${sc}) translate(-360 -200)">${ARK.archeA({ balloonRings: true, armillary: true, dial: true })}</g>`;
  // Ringe leuchten nach (heller Schein über dem Ballon)
  o += `<ellipse cx="${ax - 10}" cy="${ay - 90}" rx="120" ry="150" fill="url(#core)" opacity="0.55"/>`;
  // ein paar Wolkenfetzen vor der Arche
  o += `<g opacity="0.85">${ARK.cloud(1180, 760, 260, 1.1)}${ARK.cloud(120, 260, 200, 0.8, '#FFFFFF', '#C9BCE6')}</g>`;
  // Ort und Zeit wie im Film (plan.md 7.0)
  o += `<text x="80" y="790" font-family="Bahnschrift, Barlow, sans-serif" font-size="26" fill="${C.ink}" letter-spacing="2">Mauritius</text><text x="80" y="846" font-family="Bahnschrift, Barlow, sans-serif" font-size="54" font-weight="bold" fill="${C.ink}" letter-spacing="4">1681</text>`;
  finish('arche-zeitsprung', VB, '#CFE8E6', o, 'Arche: Zeitsprung geglückt, sie bricht aus dem Wolkenwirbel', defs);
};

module.exports = { sections: () => [unterdeck(false), reling(false, false)] };
if (require.main === module) { unterdeck(); reling(false); reling(true); zeitsprung(); }
