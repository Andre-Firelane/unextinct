// Die Arche von außen: 4 Entwürfe vor wolkigem Himmel (Seitenansicht, fliegt nach rechts).
// Darunter hängt der Aufzug (eingeholt), an der Reling vorn steht Ivy klein zum Größenvergleich.
// node arche-varianten.cjs → arche-varianten.svg (PNG mit Chrome, siehe render-all.sh)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');

const C = {
  ink: '#2C3A44', cream: '#F7EEDC', creamD: '#E3D5BC', creamDD: '#CDBC9F',
  coral: '#E9876D', coralD: '#C96B53', ochre: '#E8B84E', ochreD: '#C89436',
  teal: '#3E9E9A', tealD: '#2E7C74', tealL: '#5DB8B2',
  wood: '#8C6440', woodD: '#6F4E31', woodL: '#A47A50', woodDD: '#563B24',
  metal: '#5D6F7A', metalD: '#4A5A64', metalL: '#7E909A', steel: '#3A4650', steelL: '#4C5A66',
  white: '#F4F6F4', whiteD: '#D6DEDF', whiteDD: '#B9C6C9',
  glass: '#8FD3CC', glassL: '#C4ECE6', glow: '#B8F3EA',
  gold: '#F2C14E', goldL: '#FFE7A0',
};
const f = (n) => n.toFixed(1);
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const line = (x1, y1, x2, y2, col, w = 1, extra = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${col}" stroke-width="${w}"${extra}/>`;
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---- Himmel und Wolken ----
const SKY = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CCAD8"/><stop offset="0.65" stop-color="#CFE8E6"/><stop offset="1" stop-color="#F3EEDD"/></linearGradient>
<radialGradient id="core" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${C.goldL}" stop-opacity="0.95"/><stop offset="0.5" stop-color="${C.gold}" stop-opacity="0.45"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>`;
// Wolke: Buckel aus Kreisen, unten flach, oben hell, unten Schatten
const cloud = (x, y, w, s = 1, light = '#FFFFFF', shade = '#D5E0E8', op = 1) => {
  const n = Math.max(2, Math.round(w / (46 * s)));
  let sh = '', li = '';
  for (let i = 0; i < n; i++) {
    const mid = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1);
    const r = (22 + rnd() * 16) * s * (1.25 - mid * 0.5);
    const cx = x + (i + 0.5) * (w / n) + (rnd() - 0.5) * 10;
    sh += `<circle cx="${f(cx)}" cy="${f(y - r * 0.75)}" r="${f(r)}"/>`;
    li += `<circle cx="${f(cx - 3)}" cy="${f(y - r * 0.75 - 6 * s)}" r="${f(r - 2 * s)}"/>`;
  }
  return `<g opacity="${op}"><g fill="${shade}">${sh}<rect x="${f(x + 10)}" y="${f(y - 22 * s)}" width="${f(w - 20)}" height="${f(22 * s)}"/></g><g fill="${light}">${li}</g>` +
    `<rect x="${f(x + 10)}" y="${f(y - 7 * s)}" width="${f(w - 20)}" height="${f(7 * s)}" fill="${shade}"/></g>`;
};
const skyBack = (W, H) => {
  seed = 11;
  let o = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  // ferne Wolken, blass
  for (const [x, y, w] of [[-30, 120, 220], [520, 90, 240], [250, 60, 150]]) o += cloud(x, y, w, 0.7, '#FFFFFF', '#E4EEF1', 0.55);
  return o;
};
// Wolkenmeer unten (Ebene hinter dem Aufzug) und vorbeiziehende Wolken davor
const cloudSea = (W, H) => { seed = 23; let o = '';
  for (const [x, y, w, s] of [[-40, H - 40, 300, 1.1], [220, H - 30, 320, 1.2], [480, H - 46, 300, 1.0]]) o += cloud(x, y, w, s, '#FFFFFF', '#D7E2EA');
  o += `<rect y="${H - 34}" width="${W}" height="34" fill="#FFFFFF"/><rect y="${H - 12}" width="${W}" height="12" fill="#D7E2EA"/>`;
  return o; };
const cloudFront = (W, H) => { seed = 41; return cloud(-60, H - 4, 230, 1.15, '#FFFFFF', '#CBD8E2') + cloud(W - 170, H + 4, 240, 1.2, '#FFFFFF', '#CBD8E2'); };

// ---- Hülle: kantige Zigarre aus Facetten, oben hell, unten dunkel ----
// Gibt Punkte entlang der Kontur; Heck (links) spitzer als Bug (rechts)
const envPts = (cx, cy, a, b, n = 14) => {
  const at = (t) => { const c = Math.cos(t), s = Math.sin(t); const p = c < 0 ? 1.55 : 2.4;
    return [cx + a * Math.sign(c) * Math.abs(c) ** (2 / p), cy + b * Math.sign(s) * Math.abs(s) ** (2 / 2.4)]; };
  const top = Array.from({ length: n + 1 }, (_, i) => at(Math.PI + (i / n) * Math.PI));
  const bot = Array.from({ length: n + 1 }, (_, i) => at((i / n) * Math.PI));
  return { top, bot, yAt: (x) => { // obere/untere Kante bei x (aus den Punkten interpoliert)
    const lerp = (arr) => { for (let i = 0; i < arr.length - 1; i++) { const [x0, y0] = arr[i], [x1, y1] = arr[i + 1];
      if ((x - x0) * (x - x1) <= 0 && x0 !== x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return cy; };
    return [lerp(top), lerp([...bot].reverse())]; } };
};
const envelope = (E, cy, light, mid, dark) => {
  // Mittelband: zwischen oberer Hälfte und der unteren Hälfte ein Streifen mittlerer Ton
  const upper = poly(E.top, light);
  const lower = poly([...E.bot], dark);
  const band = poly([...E.top.map(([x, y]) => [x, cy + (y - cy) * 0.35]), ...E.bot.map(([x, y]) => [x, cy + (y - cy) * 0.05]).reverse()], mid);
  return upper + lower + band;
};
// Rippen (feste Hülle) als senkrechte Linien zwischen oberer und unterer Kante
const ribs = (E, x0, x1, step, col, w = 1.4) => { let o = '';
  for (let x = x0; x <= x1; x += step) { const [t, b] = E.yAt(x); o += line(x, t + 2, x, b - 2, col, w); } return o; };
// Höhenruder am Heck: Kreuz aus Flossen
const fins = (x, cy, h, col, colD, edge) =>
  poly([[x + 70, cy - 30], [x + 6, cy - 30 - h], [x - 18, cy - 30 - h], [x + 8, cy - 22]], col) +
  poly([[x + 70, cy + 28], [x + 6, cy + 26 + h], [x - 18, cy + 26 + h], [x + 8, cy + 20]], colD) +
  poly([[x + 64, cy - 4], [x - 26, cy - 8], [x - 26, cy + 4], [x + 64, cy + 6]], colD) +
  (edge ? line(x - 18, cy - 30 - h, x - 18, cy - 30 - h + 10, edge, 3) + line(x - 18, cy + 26 + h, x - 18, cy + 16 + h, edge, 3) : '');
// Propeller von der Seite: Gondel, Nabe und unscharfe Scheibe
const prop = (x, y, s = 1, pod = C.metal, podD = C.metalD, blade = '#9AA8B0') =>
  `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` +
  `<path d="M-26 -8 L6 -9 L14 -4 L14 4 L6 9 L-26 8 L-30 0 Z" fill="${pod}"/><path d="M-30 0 L14 0 L14 4 L6 9 L-26 8 Z" fill="${podD}"/>` +
  `<ellipse cx="-33" cy="0" rx="5" ry="27" fill="${blade}" opacity="0.45"/><rect x="-35" y="-26" width="3" height="52" fill="${blade}" opacity="0.55"/>` +
  `<circle cx="-32" cy="0" r="4" fill="${C.ink}"/></g>`;
// Mantelpropeller (Ring um den Propeller)
const ducted = (x, y, s = 1, ring = C.white, ringD = C.whiteDD, accent = C.teal) =>
  `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` +
  `<path d="M-10 -26 L10 -24 L10 24 L-10 26 Z" fill="${ringD}"/><path d="M-10 -26 L10 -24 L10 -4 L-10 -4 Z" fill="${ring}"/>` +
  `<rect x="-4" y="-22" width="4" height="44" fill="#9AA8B0" opacity="0.5"/><rect x="-10" y="-2" width="20" height="4" fill="${accent}"/>` +
  `<path d="M10 -6 L26 -4 L26 4 L10 6 Z" fill="${C.metal}"/></g>`;
const antenna = (x, y, h, col = C.metalD, tip = C.coral) => line(x, y, x, y - h, col, 2) + `<circle cx="${f(x)}" cy="${f(y - h)}" r="3" fill="${tip}"/>`;
const dish = (x, y, col = C.white, colD = C.whiteDD) => line(x, y, x, y - 12, C.metalD, 2) + `<path d="M${x - 10} ${y - 20} Q${x} ${y - 6} ${x + 10} ${y - 20} Z" fill="${colD}"/><path d="M${x - 10} ${y - 20} Q${x} ${y - 14} ${x + 10} ${y - 20} Z" fill="${col}"/>`;
const ropes = (pairs, col = '#5A4632', w = 1.3) => pairs.map(([a, b, c, d]) => line(a, b, c, d, col, w)).join('');
// Zeitkern: goldene Kugel mit Schein (Gold nur für Energie)
const core = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.4)}" fill="url(#core)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${C.gold}"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.45)}" fill="${C.goldL}"/>`;
const ivy = (x, y, s = 0.42) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${girl.idle(0)}</g>`;
// Reling: Handlauf und Pfosten
const rail = (x0, x1, y, h, col, post = 12) => { let o = line(x0, y - h, x1, y - h, col, 2.2);
  for (let x = x0; x <= x1 + 0.1; x += post) o += line(x, y, x, y - h, col, 1.4); return o; };
const windows = (x0, y, n, gap, w, h, fill = C.glass, frame = C.ink) => { let o = '';
  for (let i = 0; i < n; i++) o += `<rect x="${f(x0 + i * gap)}" y="${f(y)}" width="${w}" height="${h}" fill="${frame}"/><rect x="${f(x0 + i * gap + 2)}" y="${f(y + 2)}" width="${w - 4}" height="${h - 4}" fill="${fill}"/><rect x="${f(x0 + i * gap + 2)}" y="${f(y + 2)}" width="${(w - 4) * 0.4}" height="${h - 4}" fill="${C.glassL}"/>`;
  return o; };
// Aufzug, eingeholt: Holzplattform mit Geländer an vier Seilen
// liftDeck: nur die Plattform ohne Seile (die Übergänge in src/scenes/TransitScene.js ziehen die Seile selbst)
const liftDeck = (x, y, w) => poly([[x, y - 4], [x + w, y - 4], [x + w - 6, y + 6], [x + 6, y + 6]], C.woodD) + `<rect x="${x}" y="${y - 8}" width="${w}" height="5" fill="${C.woodL}"/>` +
  rail(x + 2, x + w - 2, y - 8, 12, C.woodD, 9);
const liftWood = (x, y, w, hang, top) => ropes([[x + 6, top, x + 6, y - 14], [x + w - 6, top, x + w - 6, y - 14], [x + 18, top, x + 18, y - 14], [x + w - 18, top, x + w - 18, y - 14]]) +
  liftDeck(x, y, w);
// Aufzug als Metallscheibe mit Landekreis (passt zum Arche-Anleger)
const liftDisc = (x, y, w, top) => ropes([[x + 8, top, x + 8, y - 6], [x + w - 8, top, x + w - 8, y - 6], [x + w / 2, top, x + w / 2, y - 6]], C.metalD, 1.4) +
  `<ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="7" fill="${C.whiteDD}"/><ellipse cx="${x + w / 2}" cy="${y - 2}" rx="${w / 2}" ry="6" fill="${C.white}"/>` +
  `<ellipse cx="${x + w / 2}" cy="${y - 2}" rx="${w * 0.2}" ry="2.6" fill="none" stroke="${C.coral}" stroke-width="2"/>` + rail(x + 4, x + w - 4, y - 4, 10, C.glass, 7);

// ================= Entwürfe =================
const V = {};

// A: Holz-Arche unter Flickenballon. Ein echter Schiffsrumpf (wie Noahs Arche) hängt an Seilen unter einem geflickten Stoffballon.
// Zeitring: senkrecht stehender Ring von der Seite (schmale Ellipse); hintere Hälfte dunkel, vordere hell mit Glanz
const ringBack = (x, y, rx, ry, w = 7) => `<path d="M${x} ${y - ry} A ${rx} ${ry} 0 0 0 ${x} ${y + ry}" fill="none" stroke="${C.ochreD}" stroke-width="${w}"/>`;
const ringFront = (x, y, rx, ry, w = 7) => `<path d="M${x} ${y - ry} A ${rx} ${ry} 0 0 1 ${x} ${y + ry}" fill="none" stroke="${C.gold}" stroke-width="${w}"/>` +
  `<path d="M${f(x + rx * 0.45)} ${f(y - ry * 0.75)} A ${rx} ${ry} 0 0 1 ${f(x + rx * 0.8)} ${f(y - ry * 0.25)}" fill="none" stroke="${C.goldL}" stroke-width="${w * 0.4}"/>`;
const glowAt = (x, y, rx, ry, op = 0.5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#core)" opacity="${op}"/>`;
// Armillarsphäre: goldene Ringe in verschiedenen Neigungen um den Zeitkern
const armillary = (x, y, r) => { let o = glowAt(x, y, r * 2.2, r * 2.2, 0.7);
  for (const [rot, sq, col] of [[0, 1, C.ochreD], [60, 0.35, C.gold], [-60, 0.35, C.gold], [0, 0.3, C.gold], [90, 0.3, C.ochreD]])
    o += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * sq)}" transform="rotate(${rot} ${x} ${y})" fill="none" stroke="${col}" stroke-width="3"/>`;
  return o + core(x, y, r * 0.32) + `<rect x="${x - 3}" y="${y + r}" width="6" height="14" fill="${C.woodDD}"/><rect x="${x - 14}" y="${y + r + 10}" width="28" height="6" fill="${C.woodD}"/>`; };
// Zifferblatt (Zeitkompass) als rundes Fenster
const dial = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${C.ochreD}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.cream}"/>` +
  Array.from({ length: 12 }, (_, i) => { const t = i / 12 * Math.PI * 2; return line(x + Math.cos(t) * r * 0.75, y + Math.sin(t) * r * 0.75, x + Math.cos(t) * r * 0.92, y + Math.sin(t) * r * 0.92, C.ink, 1.2); }).join('') +
  line(x, y, x + r * 0.5, y - r * 0.35, C.ink, 2) + line(x, y, x - r * 0.1, y - r * 0.7, C.coralD, 1.6) + `<circle cx="${x}" cy="${y}" r="2" fill="${C.ink}"/>`;

const archeA = (k = {}) => {
  const cx = 360, cy = 128, E = envPts(cx, cy, 235, 72); let o = '';
  const deck0 = 252;
  if (k.balloonRings) for (const x of [cx - 45, cx + 5]) o += ringBack(x, cy, 18, 86);
  if (k.bigRing) o += ringBack(cx - 20, (cy - 90 + deck0 + 70) / 2, 30, (deck0 + 70 - cy + 90) / 2, 9);
  o += fins(cx - 250, cy, 34, C.coral, C.coralD);
  o += envelope(E, cy, C.cream, C.creamD, C.creamDD);
  // Nähte längs und Flicken
  o += line(cx - 200, cy - 40, cx + 205, cy - 40, C.creamDD, 1, ' stroke-dasharray="5 4"') + line(cx - 225, cy + 10, cx + 228, cy + 10, C.creamDD, 1, ' stroke-dasharray="5 4"');
  for (const [px, py, w, h, col] of [[cx - 130, cy - 52, 38, 26, C.coral], [cx + 40, cy - 22, 30, 22, C.ochre], [cx + 130, cy + 18, 34, 24, C.tealL], [cx - 40, cy + 26, 26, 20, C.coral]])
    o += poly([[px, py], [px + w, py + 3], [px + w - 3, py + h], [px + 2, py + h - 2]], col) + `<rect x="${px + 2}" y="${py + 2}" width="${w - 6}" height="${h - 6}" fill="none" stroke="${C.ink}" stroke-opacity="0.35" stroke-dasharray="3 3"/>`;
  if (k.balloonRings) { for (const x of [cx - 45, cx + 5]) o += ringFront(x, cy, 18, 86); o += glowAt(cx - 20, cy, 70, 100, 0.45); }
  // Seilnetz zum Rumpf
  const deck = 252;
  o += ropes([[cx - 170, cy + 40, cx - 150, deck - 30], [cx - 90, cy + 62, cx - 110, deck - 30], [cx - 10, cy + 70, cx - 30, deck - 30], [cx + 70, cy + 66, cx + 60, deck - 30], [cx + 150, cy + 50, cx + 130, deck - 30]]);
  // Propeller an Auslegern
  o += line(cx - 200, deck - 10, cx - 236, deck - 22, C.woodD, 4) + prop(cx - 236, deck - 22, 0.9, C.ochre, C.ochreD);
  // Rumpf: Bug rechts hochgezogen, Planken
  const x0 = cx - 190, x1 = cx + 170;
  const hull = [[x0 - 18, deck - 14], [x1 + 30, deck - 24], [x1 + 8, deck + 26], [x1 - 50, deck + 58], [x0 + 40, deck + 60], [x0, deck + 30]];
  o += poly(hull, C.wood) + poly([[x0, deck + 30], [x1 + 8, deck + 26], [x1 - 50, deck + 58], [x0 + 40, deck + 60]], C.woodD);
  for (let k = 1; k <= 4; k++) o += line(x0 - 10 + k * 3, deck - 6 + k * 13, x1 + 20 - k * 10, deck - 14 + k * 12, C.woodDD, 1.2);
  // Bullaugen
  for (let i = 0; i < 6; i++) o += `<circle cx="${x0 + 50 + i * 48}" cy="${deck + 14}" r="6" fill="${C.woodDD}"/><circle cx="${x0 + 50 + i * 48}" cy="${deck + 14}" r="4" fill="${i === 2 ? C.goldL : C.glass}"/>`;
  // Deckhaus mit Spitzdach (Noahs Arche), Fenster, Ofenrohr
  o += `<rect x="${cx - 120}" y="${deck - 58}" width="170" height="46" fill="${C.woodL}"/><rect x="${cx - 120}" y="${deck - 30}" width="170" height="18" fill="${C.wood}"/>`;
  o += poly([[cx - 132, deck - 56], [cx - 35, deck - 86], [cx + 62, deck - 56]], C.coral) + poly([[cx - 132, deck - 56], [cx - 35, deck - 70], [cx + 62, deck - 56]], C.coralD);
  o += windows(cx - 108, deck - 50, 5, 32, 22, 16);
  o += `<rect x="${cx - 100}" y="${deck - 104}" width="8" height="26" fill="${C.metalD}"/><rect x="${cx - 102}" y="${deck - 106}" width="12" height="4" fill="${C.steel}"/>`;
  // Brücke am Bug mit Zeitkompass
  o += `<rect x="${cx + 80}" y="${deck - 48}" width="54" height="36" fill="${C.woodL}"/>` + poly([[cx + 76, deck - 48], [cx + 138, deck - 48], [cx + 130, deck - 58], [cx + 84, deck - 58]], C.woodD) + windows(cx + 86, deck - 42, 2, 22, 18, 14);
  o += antenna(cx + 120, deck - 58, 30) + dish(cx + 96, deck - 58, C.cream, C.creamDD);
  if (k.armillary) o += armillary(cx - 160, deck - 52, 26); else o += core(cx - 175, deck - 22, 8);
  if (k.dial) o += dial(cx + 152, deck + 4, 13);
  if (k.drive) { // Zeitantrieb am Heck: Ringe um den Propeller, goldene Spur dahinter
    const px = cx - 236, py = deck - 22;
    o = glowAt(px - 50, py, 70, 22, 0.6) + o;
    for (const [dx, r] of [[16, 30], [36, 34]]) o += ringBack(px + dx, py, 9, r, 5);
    o += prop(px, py, 0.9, C.ochre, C.ochreD);
    for (const [dx, r] of [[16, 30], [36, 34]]) o += ringFront(px + dx, py, 9, r, 5); }
  o += rail(x0 - 12, x1 + 24, deck - 14, 12, C.woodDD, 11);
  if (!k.noIvy) o += ivy(x1 + 2, deck - 14);
  if (!k.noLift) o += liftWood(cx - 40, deck + 86, 90, 0, deck + 58);
  if (k.bigRing) { const yc = (cy - 90 + deck0 + 70) / 2, ry = (deck0 + 70 - cy + 90) / 2; o += ringFront(cx - 20, yc, 30, ry, 9) + glowAt(cx - 20, yc, 60, ry, 0.3); }
  return o; };
V.A = { label: 'Holz-Arche (wie vorher)', draw: () => archeA() };
V.A1 = { label: 'zwei Zeitringe um den Ballon (wie D)', draw: () => archeA({ balloonRings: true }) };
V.A2 = { label: 'ein großer Zeitring um das ganze Schiff', draw: () => archeA({ bigRing: true }) };
V.A3 = { label: 'Zeitkern als Armillarsphäre auf dem Achterdeck, Zifferblatt am Bug', draw: () => archeA({ armillary: true, dial: true }) };
V.Arche = { label: 'Entschieden: Holz-Arche mit zwei Zeitringen am Ballon und Armillarsphäre als Zeitkern', draw: () => archeA({ balloonRings: true, armillary: true, dial: true }) };
V.A4 = { label: 'Zeitantrieb am Heck (Ringe um den Propeller, goldene Spur), Zifferblatt am Bug', draw: () => archeA({ drive: true, dial: true }) };

// B: Forschungs-Luftschiff. Feste weiße Hülle mit Paneelen und Türkisstreifen, Gondel aus Stahl und Glas, passt zur Station im Berg.
V.B = { label: 'Forschungs-Luftschiff: feste weiße Hülle, Gondel aus Stahl und Glas, wie die Station im Berg', draw: () => {
  const cx = 360, cy = 132, E = envPts(cx, cy, 245, 70); let o = '';
  o += fins(cx - 258, cy, 30, C.white, C.whiteDD, C.teal);
  o += envelope(E, cy, C.white, C.whiteD, C.whiteDD) + ribs(E, cx - 200, cx + 220, 46, C.whiteDD, 1.2);
  // Türkisstreifen und Kennung
  o += poly([...E.top.map(([x, y]) => [x, cy + (y - cy) * 0.12]), ...E.top.map(([x, y]) => [x, cy + (y - cy) * 0.02]).reverse()].filter(([x]) => x > cx - 230 && x < cx + 236), C.teal);
  o += `<text x="${cx + 70}" y="${cy - 26}" font-family="Bahnschrift, Barlow, sans-serif" font-size="22" font-weight="bold" fill="${C.teal}" letter-spacing="3">ARK</text>`;
  o += ducted(cx - 200, cy + 54, 1.0) + ducted(cx + 170, cy + 54, 0.9);
  // Gondel: lang, unten angesetzt, große Fensterfront vorn
  const g0 = cx - 140, g1 = cx + 150, gy = 204;
  o += line(cx - 120, cy + 66, g0 + 20, gy, C.metalD, 3) + line(cx + 120, cy + 64, g1 - 30, gy, C.metalD, 3);
  o += poly([[g0, gy], [g1, gy], [g1 + 36, gy + 22], [g1 + 18, gy + 52], [g0 + 10, gy + 52], [g0 - 14, gy + 26]], C.steelL) + poly([[g0 - 14, gy + 26], [g1 + 30, gy + 30], [g1 + 18, gy + 52], [g0 + 10, gy + 52]], C.steel);
  o += windows(g0 + 6, gy + 8, 7, 30, 24, 16, C.glass, C.steel);
  o += poly([[g1 + 4, gy + 4], [g1 + 30, gy + 22], [g1 + 18, gy + 44], [g1 + 4, gy + 44]], C.glass) + poly([[g1 + 4, gy + 4], [g1 + 16, gy + 13], [g1 + 8, gy + 44], [g1 + 4, gy + 44]], C.glassL);
  o += `<rect x="${g0 - 4}" y="${gy + 28}" width="${g1 - g0 + 30}" height="3" fill="${C.teal}"/>`;
  // offenes Aussichtsdeck am Heck der Gondel mit Glasreling
  o += `<rect x="${g0 - 70}" y="${gy + 34}" width="70" height="8" fill="${C.metalL}"/><rect x="${g0 - 70}" y="${gy + 42}" width="70" height="5" fill="${C.metalD}"/>`;
  o += `<rect x="${g0 - 70}" y="${gy + 18}" width="70" height="16" fill="${C.glass}" opacity="0.5"/>` + line(g0 - 70, gy + 18, g0, gy + 18, C.metalD, 2);
  o += ivy(g0 - 36, gy + 34);
  o += core(cx + 20, gy + 66, 9) + `<rect x="${cx + 8}" y="${gy + 52}" width="24" height="6" fill="${C.steel}"/>`;
  o += antenna(cx - 60, cy - 70, 26, C.metalD, C.teal) + dish(cx + 20, cy - 70);
  o += liftDisc(cx - 90, gy + 92, 120, gy + 52);
  return o; } };

// C: Mischung. Holzrumpf der Arche, aber feste Hülle in Creme und Türkis, Mantelpropeller, Glaskuppel als Brücke, Zeitkern im Glaszylinder mittschiffs.
V.C = { label: 'Mischung: Holzrumpf, feste Hülle Creme/Türkis, Glaskuppel als Brücke, Zeitkern mittschiffs', draw: () => {
  const cx = 360, cy = 126, E = envPts(cx, cy, 238, 70); let o = '';
  o += fins(cx - 252, cy, 32, C.teal, C.tealD, C.coral);
  o += envelope(E, cy, C.cream, C.creamD, C.creamDD) + ribs(E, cx - 190, cx + 210, 52, C.creamDD, 1.4);
  // Türkise Kappen vorn und hinten
  o += poly(E.top.filter(([x]) => x > cx + 175).concat([[cx + 175, cy]]), C.teal) + poly(E.bot.filter(([x]) => x > cx + 175).concat([[cx + 175, cy]]), C.tealD);
  o += poly(E.top.filter(([x]) => x < cx - 190).concat([[cx - 190, cy]]), C.teal) + poly(E.bot.filter(([x]) => x < cx - 190).concat([[cx - 190, cy]]), C.tealD);
  const deck = 250, x0 = cx - 175, x1 = cx + 165;
  // Stahlstreben statt Seile
  o += [[cx - 150, x0 + 30], [cx - 50, cx - 60], [cx + 50, cx + 40], [cx + 140, x1 - 30]].map(([a, b]) => { const [, yb] = E.yAt(a); return line(a, yb - 4, b, deck - 14, C.metalD, 3); }).join('');
  o += line(cx - 200, cy + 38, cx - 210, deck - 30, C.metalD, 3) + ducted(cx - 214, deck - 34, 0.85, C.cream, C.creamDD, C.coral);
  o += ducted(cx + 214, cy + 50, 0.8, C.cream, C.creamDD, C.coral);
  // Holzrumpf
  const hull = [[x0 - 14, deck - 12], [x1 + 26, deck - 20], [x1 + 6, deck + 22], [x1 - 44, deck + 50], [x0 + 36, deck + 52], [x0, deck + 26]];
  o += poly(hull, C.wood) + poly([[x0, deck + 26], [x1 + 6, deck + 22], [x1 - 44, deck + 50], [x0 + 36, deck + 52]], C.woodD);
  for (let k = 1; k <= 3; k++) o += line(x0 - 6 + k * 3, deck - 4 + k * 14, x1 + 16 - k * 12, deck - 10 + k * 13, C.woodDD, 1.2);
  o += `<rect x="${x0 - 12}" y="${deck - 14}" width="${x1 - x0 + 36}" height="4" fill="${C.teal}"/>`;
  // Zeitkern mittschiffs im Glaszylinder
  o += `<rect x="${cx - 40}" y="${deck - 60}" width="34" height="48" fill="${C.glass}" opacity="0.55"/>` + core(cx - 23, deck - 36, 9) +
    `<rect x="${cx - 44}" y="${deck - 64}" width="42" height="6" fill="${C.metalD}"/><rect x="${cx - 44}" y="${deck - 16}" width="42" height="6" fill="${C.metalD}"/>`;
  // Kabine hinten, Glaskuppel vorn (Brücke)
  o += `<rect x="${cx - 150}" y="${deck - 50}" width="90" height="38" fill="${C.cream}"/><rect x="${cx - 150}" y="${deck - 26}" width="90" height="14" fill="${C.creamD}"/>` +
    poly([[cx - 156, deck - 50], [cx - 54, deck - 50], [cx - 60, deck - 58], [cx - 150, deck - 58]], C.coral) + windows(cx - 142, deck - 44, 3, 28, 20, 14);
  o += `<path d="M${cx + 50} ${deck - 12} L${cx + 50} ${deck - 30} L${cx + 66} ${deck - 52} L${cx + 104} ${deck - 52} L${cx + 120} ${deck - 30} L${cx + 120} ${deck - 12} Z" fill="${C.glass}" opacity="0.8"/>` +
    `<path d="M${cx + 50} ${deck - 12} L${cx + 50} ${deck - 30} L${cx + 66} ${deck - 52} L${cx + 78} ${deck - 52} L${cx + 64} ${deck - 30} L${cx + 64} ${deck - 12} Z" fill="${C.glassL}"/>` +
    line(cx + 85, deck - 52, cx + 85, deck - 12, C.metalD, 1.5) + line(cx + 50, deck - 30, cx + 120, deck - 30, C.metalD, 1.5);
  o += antenna(cx + 100, deck - 52, 24, C.metalD, C.coral);
  o += rail(x0 - 10, x1 + 20, deck - 14, 12, C.metalD, 11);
  o += ivy(x1 + 2, deck - 14);
  o += liftWood(cx - 30, deck + 80, 86, 0, deck + 50);
  return o; } };

// D: Ring-Arche. Stoffballon mit Korallenstreifen, um die Mitte zwei leuchtende Zeitringe (der Zeitkern), lange offene Promenade als Gondel.
V.D = { label: 'Ring-Arche: zwei goldene Zeitringe um den Ballon, lange Gondel mit offener Promenade', draw: () => {
  const cx = 360, cy = 128, E = envPts(cx, cy, 232, 74); let o = '';
  const ringX = [cx - 40, cx + 10];
  // hintere Ringhälften
  for (const x of ringX) o += `<path d="M${x} ${cy - 96} A 18 96 0 0 0 ${x} ${cy + 96}" fill="none" stroke="${C.ochreD}" stroke-width="7"/>`;
  o += fins(cx - 246, cy, 32, C.coral, C.coralD);
  o += envelope(E, cy, C.cream, C.creamD, C.creamDD);
  o += poly(E.top.map(([x, y]) => [x, cy + (y - cy) * 0.62]).concat(E.top.map(([x, y]) => [x, cy + (y - cy) * 0.48]).reverse()).filter(([x]) => x > cx - 225 && x < cx + 225), C.coral);
  o += ribs(E, cx - 180, cx + 200, 40, C.creamDD, 1);
  // Gondel: lange Promenade, oben offen mit Dach
  const gy = 222, g0 = cx - 150, g1 = cx + 140;
  o += ropes([[cx - 140, cy + 52, g0 + 20, gy - 30], [cx - 70, cy + 70, cx - 80, gy - 30], [cx + 60, cy + 70, cx + 50, gy - 30], [cx + 140, cy + 52, g1 - 20, gy - 30]], C.metalD, 1.6);
  o += poly([[g0 - 10, gy - 32], [g1 + 20, gy - 32], [g1 + 10, gy - 26], [g0, gy - 26]], C.teal);
  o += poly([[g0 - 14, gy], [g1 + 34, gy], [g1 + 16, gy + 36], [g0 + 6, gy + 36]], C.tealD) + `<rect x="${g0 - 14}" y="${gy - 4}" width="${g1 - g0 + 48}" height="6" fill="${C.cream}"/>`;
  for (let x = g0; x <= g1 + 10; x += 36) o += line(x, gy - 26, x, gy - 4, C.metalD, 2.4);
  o += rail(g0 - 10, g1 + 30, gy - 4, 11, C.metalD, 9);
  o += windows(g0 + 10, gy + 10, 7, 38, 26, 14, C.glass, C.steel);
  o += ivy(g1 + 12, gy - 4) + ivy(cx - 30, gy - 4, 0.0);
  o += prop(g0 - 20, gy + 14, 0.85) + `<path d="M${g1 + 34} ${gy} L${g1 + 54} ${gy + 10} L${g1 + 16} ${gy + 36} Z" fill="${C.glass}"/>`;
  // vordere Ringhälften mit Glanz und Propellern
  for (const x of ringX) o += `<path d="M${x} ${cy - 96} A 18 96 0 0 1 ${x} ${cy + 96}" fill="none" stroke="${C.gold}" stroke-width="7"/><path d="M${x + 8} ${cy - 70} A 18 96 0 0 1 ${x + 14} ${cy - 20}" fill="none" stroke="${C.goldL}" stroke-width="3"/>`;
  o += `<ellipse cx="${cx - 15}" cy="${cy}" rx="70" ry="110" fill="url(#core)" opacity="0.5"/>`;
  o += prop(ringX[1] + 14, cy - 96, 0.7, C.metal, C.metalD) + antenna(cx + 120, cy - 66, 26, C.metalD, C.coral);
  o += liftDisc(cx - 60, gy + 76, 110, gy + 36);
  return o; } };

module.exports = { archeA, liftDeck, ivy, cloud, C, SKY, envPts, ringFront, ringBack, armillary, dial, core };
if (require.main === module) {
// ---- Blatt: 2×2 ----
const PW = 720, PH = 450;
const font = 'font-family="Trebuchet MS, Arial"';
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(V);
let body = '';
ids.forEach((id, i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})"><svg width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" overflow="hidden">
    ${skyBack(PW, PH)}${cloudSea(PW, PH)}<g transform="translate(0 34)">${V[id].draw()}</g>${cloudFront(PW, PH)}
    <rect x="8" y="8" width="${V[id].label.length * 6.6 + 30 + id.length * 12}" height="26" fill="${C.cream}" opacity="0.92"/>
    <text x="16" y="28" ${font} font-size="18" font-weight="bold" fill="${C.ink}">${id}</text>
    <text x="${22 + id.length * 12}" y="26" ${font} font-size="12" fill="${C.ink}">${V[id].label}</text></svg>
    <rect width="${PW}" height="${PH}" fill="none" stroke="${C.ink}" stroke-width="2"/></g>`;
});
const W = Math.min(ids.length, 2) * PW, H = Math.ceil(ids.length / 2) * PH;
const nm = process.argv[2] ? `arche-varianten-${ids.join('-')}` : 'arche-varianten';
fs.writeFileSync(path.join(__dirname, nm + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}${SKY}</defs>${body}</svg>`);
console.log(nm, W, H);
}
