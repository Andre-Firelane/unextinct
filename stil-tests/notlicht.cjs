// Dodo-Streich „Stromkasten“ (plan.md 8d.6, Andre 31. Dezember 2026): die Haupthalle im Notlicht, der Dodo ist ertappt.
// node stil-tests/notlicht.cjs → notlicht-halle.png (ganze Szene), notlicht-dodo.png (Nahaufnahme)
// Kulisse: die Höhle aus zuflucht-berg.cjs, wie sie heute im Spiel ist (Aufteilung und Türen kommen später neu).
const fs = require('fs'), path = require('path');
const { DEFS, girl } = require('./chars.cjs');
const Z = require('./zuflucht-berg.cjs'), { C, P, poly, line, box, isoCircle, fig } = Z.kit;
const WK = require('./worker.cjs'), D = require('./dodo.cjs');
const { STILL } = require('./rig.cjs');
const W = 1280, H = 720;
const cave = Z.sections().find((s) => s.id === 'cave');

// ---- Strom weg: alles, was sonst leuchtet, ist aus ----
const off = (s) => s.replaceAll(C.screenD, '#2C4448').replaceAll(C.screen, '#35494F').replaceAll(C.glow, '#35494F')
  .replaceAll('#B98A5A', '#7C6250').replaceAll(C.warmD, '#59656C').replaceAll(C.warm, '#4A555C').replaceAll('#F4D9A0', '#4A555C').replaceAll('#CFE9F2', '#5B6C75').replaceAll('#4F7E92', '#495A63');

// ---- Stromkasten an der linken Wand, Klappe offen ----
const BX = { d: 0.55, y0: 9.72, y1: 10.92, z0: 16, z1: 100 };
function cabinet() {
  const { d, y0, y1, z0, z1 } = BX, F = (u, z, x = d) => P(x, y1 - u * (y1 - y0), z);   // u: 0 links, 1 rechts auf der Vorderseite
  const q = (a, b, c, e, col, x) => poly([F(a, c, x), F(b, c, x), F(b, e, x), F(a, e, x)], col);
  let s = box(0, y0, d, y1 - y0, z0, z1 - z0, C.metalL, C.metal, C.metalD) + q(0.07, 0.93, z0 + 5, z1 - 5, '#1B2329');
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {   // Sicherungen, ein paar herausgerissen
    const u = 0.15 + k * 0.19, z = 82 - r * 17, gone = (r === 1 && k > 1) || (r === 2 && k === 3);
    s += q(u, u + 0.13, z - 11, z, gone ? '#0E1418' : C.cream) + (gone ? '' : q(u + 0.03, u + 0.1, z - 7, z - 2, r === 0 && k === 1 ? C.coral : C.steelL));
  }
  s += q(0.12, 0.88, 22, 33, C.steel);
  // Klappe: rechts angeschlagen, steht weit offen, mit Blitz-Zeichen
  const dq = (a, b) => P(d + a * 1.15, y0 - 0.02 - a * 0.25, b);
  s = poly([dq(0, z0 + 2), dq(1, z0 + 2), dq(1, z1 - 2), dq(0, z1 - 2)], C.metal) + poly([dq(0.08, z0 + 8), dq(0.92, z0 + 8), dq(0.92, z1 - 8), dq(0.08, z1 - 8)], C.metalL) +
    poly([dq(0.5, 82), dq(0.86, 40), dq(0.14, 40)], C.ochre) + poly([dq(0.56, 71), dq(0.4, 56), dq(0.5, 56), dq(0.44, 45), dq(0.62, 60), dq(0.51, 60)], C.ink) + s;
  return s;
}

// ---- der ertappte Dodo: Körper zum Kasten, Kopf zu Ivy gedreht, ein Bein noch in der Luft, Kabel im Schnabel ----
function dodo() {
  let s = D.pose({ bob: -1.5, roll: 0, near: { u: 3, lift: 6, tilt: -20 }, far: STILL, head: [0, -2.5], headRot: 0, tail: 16, wing: -16, beakOpen: 9, turn: true });
  const eye = (x, y, r, px) => `<circle cx="${x}" cy="${y}" r="${r + 0.7}" fill="${C.ink}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF4"/><circle cx="${x + px}" cy="${y + 0.2}" r="1.25" fill="${C.ink}"/>`;
  s = s.replace(/<circle cx="-9" cy="-51" r="2\.4"[^>]*><circle[^>]*><circle class="eyeM"[^>]*>/, eye(-16.6, -53.6, 3.7, -0.5) + eye(-8.6, -52.4, 5, -0.9));
  return s;
}
const cableTo = (a, b, sag, col) => `<path d="M${a[0]} ${a[1]} C${a[0] + 6} ${a[1] + sag} ${b[0] - 14} ${b[1] + sag} ${b[0]} ${b[1]}" fill="none" stroke="${C.ink}" stroke-width="4.4" stroke-linecap="round"/><path d="M${a[0]} ${a[1]} C${a[0] + 6} ${a[1] + sag} ${b[0] - 14} ${b[1] + sag} ${b[0]} ${b[1]}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`;
// Funken: kleiner Lichtblitz am Kabelende, davon fliegen leichte Glutpunkte mit kurzem Schweif in Bögen weg
const sparks = (x, y) => {
  let q = 29; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
  let o = `<circle cx="${x}" cy="${y}" r="7" fill="#FFF3C4" opacity="0.55"/><circle cx="${x}" cy="${y}" r="3.4" fill="#FFFFFF"/>`;
  for (let i = 0; i < 17; i++) {
    const a = -2.5 + r() * 2.9, v = 26 + r() * 34, t = 0.35 + r() * 0.95, at = (k) => [x + Math.cos(a) * v * k, y + Math.sin(a) * v * k + 26 * k * k], [ax, ay] = at(t), [bx, by] = at(Math.max(0, t - 0.16));
    o += `<path d="M${bx.toFixed(1)} ${by.toFixed(1)} L${ax.toFixed(1)} ${ay.toFixed(1)}" stroke="${t > 0.9 ? '#FF9A4A' : '#FFD97A'}" stroke-width="${(1.7 - t * 0.7).toFixed(1)}" stroke-linecap="round"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="${(1.5 - t * 0.5).toFixed(1)}" fill="#FFF3C4"/>`;
  }
  return o;
};
const feather = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-8 0 Q0 -5 9 0 Q0 4 -8 0 Z" fill="#8A9BAE"/><path d="M-11 0.4 L7 0" stroke="#5F7084" stroke-width="0.9"/></g>`;

// ---- Notleuchte an der Wand ----
const lampAt = (plane, u, z) => plane === 'x' ? P(0.12, u, z) : P(u, 0.12, z);
const LAMPS = [['x', 10.3, 158], ['x', 3.2, 172], ['y', 4.6, 182], ['y', 12.8, 150]];
const lamp = ([x, y]) => `<rect x="${x - 11}" y="${y - 15}" width="22" height="6" rx="1" fill="${C.steelL}"/><path d="M${x - 8.5} ${y - 9} L${x + 8.5} ${y - 9} L${x + 6} ${y + 5} L${x - 6} ${y + 5} Z" fill="#FF5A44"/><path d="M${x - 4.5} ${y - 7} L${x + 1} ${y - 7} L${x} ${y + 3} L${x - 3.5} ${y + 3} Z" fill="#FFC9B4"/><path d="M${x - 9} ${y - 2} L${x + 9} ${y - 2} M${x} ${y - 9} L${x} ${y + 6}" stroke="${C.steelD}" stroke-width="1.4"/>`;

// Augen noch einmal über dem Notlicht, damit sie aus dem Dunkel leuchten (gleiche Stelle wie in dodo())
const eyes = (dx, dy, k = 1.12) => `<g transform="translate(${dx} ${dy}) scale(${k})">` + [[8.6, -57.6, 3.7, 0.5], [0.6, -56.4, 5, 0.9]].map(([x, y, r, px]) =>
  `<circle cx="${x}" cy="${y}" r="${r + 0.7}" fill="#1E1418"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFEDE4"/><circle cx="${x + px}" cy="${y + 0.2}" r="1.25" fill="#1E1418"/>`).join('') + '</g>';

const TUFTS = '<path d="M-13 -97 L-17 -93 L-19.5 -87 L-16.5 -86.5 L-18 -80 L-12 -78 L-4 -76.5 L4 -76.5 L11 -78 L16 -80 L14.5 -86.5 L17.5 -87 L15 -93 L11 -97 L10 -88 L4 -84 L-6 -84 L-12 -88 Z" fill="#F4F1EA"/>';   // Noahs Haarkranz von hinten
function world() {
  const items = cave.room.filter((o) => !(o.foot && o.foot.c && o.foot.c[0] === 0.9 && o.foot.c[1] === 10.2))   // Tropfstein, wo jetzt der Kasten steht
    .map((o) => ({ y: o.y, svg: off(o.tag === 'plan' ? o.svg.replace(/<g transform="translate\([^)]*\)" opacity="0\.9">[\s\S]*?<\/g>/, '').replace(/<polygon[^>]*opacity="0\.12"\/>/, '') : o.svg) }));
  const put = (tx, ty, svg, flip) => { const [x, y] = P(tx, ty); items.push({ y, svg: `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${svg}</g>` }); };
  items.push({ y: P(BX.d, 10.0)[1] - 8, svg: cabinet() });
  // Riesenbildschirm aus: totes Glas mit schwachem Widerschein
  const sc = (x, z) => P(x, 1.35, z), film = items.find((o) => o.svg.includes('#0E1A20'));
  if (film) items.push({ y: film.y + 0.01, svg: poly([sc(6.6, 162), sc(7.7, 162), sc(6.5, 40), sc(5.6, 40), sc(5.6, 58)], '#9FB4BC', ' opacity="0.16"') + poly([sc(8.1, 162), sc(8.5, 162), sc(7.3, 40), sc(6.9, 40)], '#9FB4BC', ' opacity="0.12"') });
  const DP = [2.55, 9.95], [dx, dy] = P(...DP), k = 1.12;
  put(...DP, `<g transform="scale(${k})">${dodo()}</g>`);
  const mouth = [dx + 11, dy - 53 * k + 6], hole = P(BX.d, 10.05, 58);
  items.push({ y: dy + 0.5, svg: cableTo([hole[0], hole[1]], mouth, 34, C.coral) + `<path d="M${mouth[0] - 2} ${mouth[1]} q7 3 9 11" fill="none" stroke="${C.ink}" stroke-width="4.4" stroke-linecap="round"/><path d="M${mouth[0] - 2} ${mouth[1]} q7 3 9 11" fill="none" stroke="${C.coral}" stroke-width="2.6" stroke-linecap="round"/><path d="M${mouth[0] + 7} ${mouth[1] + 11} l-2 6 M${mouth[0] + 7} ${mouth[1] + 11} l1 7 M${mouth[0] + 7} ${mouth[1] + 11} l4 5" stroke="${C.ochre}" stroke-width="1.3"/>` });
  put(6.5, 10.6, fig(girl()), true);
  items.push({ y: dy + 60, svg: feather(dx - 34, dy - 84, -25) + feather(dx + 40, dy - 88, 30, 0.8) + feather(dx + 50, dy - 20, 12, 0.9) });
  const nx = 6.2 + 2.6 - 14 / 32, ny = 1.0 + 3.6 - 1.0 - 14 / 32;
  { const [x, y] = P(nx, ny); items.push({ y: P(11.5, 4.4)[1] + 1, svg: `<g transform="translate(${x} ${y})">${WK.backV({ ...WK.LOOKS.ez, id: 'ez' }, { hands: { near: [-15, -94], far: [18, -46] }, roll: -2, after: TUFTS })}</g>` }); }
  put(14.2, 7.0, WK.draw('assist', 'idle', 0));
  return off(cave.bg) + items.sort((a, b) => a.y - b.y).map((o) => o.svg).join('\n') + off(cave.front);
}

function picture(cx, cy, vw) {
  const vh = vw * H / W, x = cx - vw / 2, y = cy - vh / 2, full = `x="${x}" y="${y}" width="${vw}" height="${vh}"`;
  const L = LAMPS.map((l) => lampAt(...l)), box = P(BX.d, 10.3, 58), [dx, dy] = P(2.55, 9.95);
  const glow = (px, py, rx, ry, id, o) => `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${o}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${vw} ${vh}"><defs>${DEFS}
    <radialGradient id="gR"><stop offset="0" stop-color="#FF4A36"/><stop offset="0.35" stop-color="#C22E28" stop-opacity="0.6"/><stop offset="1" stop-color="#7A1418" stop-opacity="0"/></radialGradient>
    <radialGradient id="gW"><stop offset="0" stop-color="#FFE3A0"/><stop offset="1" stop-color="#FFB050" stop-opacity="0"/></radialGradient></defs>
    <rect ${full} fill="#24221F"/>${world()}
    <rect ${full} fill="#A0565C" style="mix-blend-mode:multiply"/>
    <g style="mix-blend-mode:screen">${L.map(([px, py]) => glow(px, py + 20, 210, 170, 'gR', 0.55)).join('')}${glow(dx + 40, dy, 330, 150, 'gR', 0.42)}${glow(360, 330, 420, 170, 'gR', 0.22)}${glow(box[0] + 8, box[1], 95, 80, 'gW', 0.5)}</g>
    ${L.map(lamp).join('')}
    ${sparks(box[0] + 2, box[1])}${eyes(dx, dy)}
  </svg>`;
}
const SHOTS = { 'notlicht-halle': [20, 135, 1130], 'notlicht-dodo': [-190, 165, 400] };
module.exports = { picture };
if (require.main === module) (async () => {
  let pw; try { pw = require('playwright'); } catch { const c = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx'); for (const d of fs.readdirSync(c)) { const p = path.join(c, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  const b = await pw.chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  for (const [n, v] of Object.entries(SHOTS)) { await pg.setContent(`<html><body style="margin:0">${picture(...v)}</body></html>`); await pg.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n); }
  await b.close();
})();
