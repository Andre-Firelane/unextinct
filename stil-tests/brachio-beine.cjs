// Optik-Test Kreidezeit „Tal der Riesen“ (plan.md 6g): Beine eines Brachiosaurus neben Ivy, Körper nur als Schatten.
// Regenwald als Platzhalter. Setzt die Beine in das laufende Spiel (tools/screenshot.cjs).
//   node stil-tests/brachio-beine.cjs [pc|phone]  → brachio-beine-<größe>.png, -dahinter.png (Bein durchsichtig)
const path = require('path');
const { spawnSync } = require('child_process');
const f = (n) => Number((+n).toFixed(1));
const poly = (a, c, o = 1) => `<polygon points="${a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const NEAR = { l: '#B79C78', m: '#9C8262', d: '#7D674E', k: '#665340', nail: '#DCCBA8', nd: '#BBA784' };
const FAR = { l: '#927B60', m: '#7E6950', d: '#66543F', k: '#544433', nail: '#B5A384', nd: '#998869' };
const H = 640, W = 260;
// Umriss links/rechts je Höhe: [Höhe, links, rechts]
const FRONT = [[0, -52, 50], [14, -55, 53], [34, -48, 46], [62, -39, 37], [120, -38, 35], [165, -45, 40], [205, -47, 43], [260, -43, 42], [360, -50, 52], [480, -62, 66], [H, -78, 84]];
const HIND = [[0, -54, 52], [14, -57, 55], [34, -50, 48], [62, -38, 42], [115, -34, 47], [160, -40, 50], [205, -52, 47], [260, -55, 48], [360, -64, 62], [480, -78, 82], [H, -96, 104]];
const SOLE = (t) => 15 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
function leg(P, C) {
  const at = (h) => { let i = 1; while (i < P.length - 1 && P[i][0] < h) i++; const a = P[i - 1], b = P[i], t = (h - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const X = (h, t) => { const [l, r] = at(h); return [l + (r - l) * t, -h + (h < 40 ? (1 - h / 40) * SOLE(t) : 0)]; };
  const strip = (t0, t1, c) => poly([...[...Array(9)].map((_, i) => { const a = typeof t0 === 'function' ? t0(0) : t0; return X(0, t1 + (a - t1) * i / 8); }), ...P.map(([h]) => X(h, typeof t0 === 'function' ? t0(h) : t0)), ...[...P].reverse().map(([h]) => X(h, t1))], c);
  const wob = (b, s) => (h) => b + 0.045 * Math.sin(h / 47 + s);
  let s = strip(0, 1, C.m) + strip(wob(0.66, 1), 1, C.d) + strip(wob(0.88, 2), 1, C.k);
  s += poly([...[...Array(5)].map((_, i) => X(0, 0.27 * (1 - i / 4))), ...P.map(([h]) => X(h, 0)), ...[...P].reverse().map(([h]) => X(h, 0.27 + 0.05 * Math.sin(h / 39)))], C.l);
  // Hautfalten an Knöchel und Knie
  for (const [h, a, b, d] of [[50, 0.1, 0.72, 6], [62, 0.22, 0.9, 6], [76, 0.08, 0.55, 5], [172, 0.14, 0.7, 8], [188, 0.25, 0.9, 9], [206, 0.12, 0.6, 7], [330, 0.3, 0.8, 8]]) {
    const p = X(h, a), q = X(h, b), mx = (p[0] + q[0]) / 2; s += poly([p, [mx, p[1] + d], q, [mx, p[1] + d + 3.2]], C.k, 0.55);
  }
  // große Hautplatten
  for (const [h, t, r] of [[105, 0.42, 7], [128, 0.56, 5], [138, 0.36, 5], [236, 0.45, 9], [262, 0.6, 6], [280, 0.38, 7], [380, 0.48, 11], [410, 0.62, 7]]) {
    const [x, y] = X(h, t); s += poly([[x - r, y], [x - r * 0.4, y - r * 0.75], [x + r * 0.7, y - r * 0.6], [x + r, y + r * 0.2], [x + r * 0.2, y + r * 0.7]], t > 0.55 ? C.m : C.l, 0.75);
  }
  // Zehennägel, nach vorn links
  for (const [t0, w, h] of [[0.1, 14, 16], [0.29, 19, 20], [0.53, 20, 20], [0.75, 15, 16]]) {
    const y = SOLE(t0) + 1, y0 = SOLE(t0 - 0.08), y1 = SOLE(t0 + 0.08), x = X(0, t0)[0];
    s += poly([[x - w / 2, y0], [x - w / 2 + 1, y - h * 0.7], [x, y - h], [x + w / 2 - 1, y - h * 0.7], [x + w / 2, y1], [x, y]], C.nail) + poly([[x + 1, y], [x + 1, y - h], [x + w / 2 - 1, y - h * 0.7], [x + w / 2, y1]], C.nd);
  }
  const sh = `<ellipse cx="8" cy="6" rx="80" ry="27" fill="#1E2A18" opacity="0.34"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 3}" height="${(H + 40) * 3}" viewBox="${-W / 2} ${-H} ${W} ${H + 40}">${sh}${s}</svg>`;
}
// Körperschatten entlang der Iso-Achse (Kopf unten links), Hals und Schwanz laufen aus
const S = [[-520, 215], [-400, 172], [-300, 165], [-215, 150], [-60, 150], [90, 78], [205, 10], [330, -75], [540, -205], [420, -165], [270, -112], [120, -118], [-30, -92], [-190, -18], [-285, 62], [-390, 130]];
const shadow = `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="500" viewBox="-550 -250 1100 500">${poly(S, '#16240F', 0.36)}</svg>`;
const rnd = ((q) => () => (q = q * 16807 % 2147483647) / 2147483647)(4711);
let lv = ''; for (let i = 0; i < 46; i++) { const x = -330 + rnd() * 660, air = i % 3 === 0, y = air ? -300 + rnd() * 330 : -60 + rnd() * 190, r = 3.5 + rnd() * 3.5, a = rnd() * 180;
  lv += `<polygon points="${-r},0 0,${f(-r * 0.5)} ${r},0 0,${f(r * 0.5)}" fill="${['#4A7C4A', '#66A04C', '#8DBB5E'][i % 3]}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"/>`; }
const leaves = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1000" viewBox="-350 -320 700 500">${lv}</svg>`;

const C = { x: -70, y: 430 };                                  // Mitte zwischen den Beinen
const LEGS = [['hf', 62, -108], ['fn', -215, 24], ['hn', 214, -26], ['ff', -62, 106]];
const inGame = async (svgs, C, LEGS, W, H) => {
  const s = window.__state, tex = (k, svg) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { s.textures.addImage(k, i); ok(); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  for (const k in svgs) await tex('br-' + k, svgs[k]);
  const pos = LEGS.map(([, x, y]) => [C.x + x, C.y + y]);
  for (const o of s.children.list) if (o.texture && /^prop-/.test(o.texture.key) && Math.abs(o.x - C.x) < 330 && o.depth > C.y - 150 && o.depth < C.y + 190 && /beech|treefern|rock|log/.test(o.texture.key)) { o.setVisible(false); o.setScale(0); }
  s.add.image(C.x, C.y, 'br-shadow').setDepth(-9e4);
  window.__legs = LEGS.map(([k], i) => s.add.image(pos[i][0], pos[i][1], k === 'hf' ? 'br-hindFar' : k === 'hn' ? 'br-hindNear' : k === 'fn' ? 'br-frontFar' : 'br-frontNear').setOrigin(0.5, H / (H + 40)).setDisplaySize(W, H + 40).setDepth(pos[i][1]));
  s.add.image(C.x, C.y, 'br-leaves').setOrigin(0.5, 0.64).setDisplaySize(700, 500).setDepth(C.y + 300);
  window.__put = (x, y) => { s.target = null; s.girl.x = C.x + x; s.girl.y = C.y + y; };
  for (const a of s.animals || []) { a.x += 9000; }
  window.__put(48, 62);
};
const svgs = { hindFar: leg(HIND, FAR), hindNear: leg(HIND, NEAR), frontFar: leg(FRONT, FAR), frontNear: leg(FRONT, NEAR), shadow, leaves };
const size = process.argv[2] || 'pc', out = path.join(__dirname, `brachio-beine-${size}.png`);
const fs = require('fs'), os = require('os');
// Zeichnungen über den Dev-Server laden wäre umständlich, daher direkt im Aufruf (unter 32 k Zeichen)
const code = `(${inGame})(${JSON.stringify(svgs)},${JSON.stringify(C)},${JSON.stringify(LEGS)},${W},${H})`;
void fs; void os;
const r = spawnSync(process.execPath, [path.join(__dirname, '../tools/screenshot.cjs'), '--map', 'rainforest', '--size', size, '--eval', code, '--key', 'pause:2500', '--key', `shot:brachio-beine-${size}.png`,
  '--eval', 'window.__put(-62,60); window.__legs[3].setAlpha(0.45); undefined', '--wait', '2000', '--out', out.replace('.png', '-dahinter.png')], { encoding: 'utf8', timeout: 80000 });
console.log(code.length, r.stdout, r.stderr, r.error || '');
