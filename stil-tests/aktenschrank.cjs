// Dodo-Streich „Aktenschrank“ (plan.md 8d.6, Andre 31. Dezember 2026): läuft beim ersten Besuch in der Haupthalle nebenbei.
// node stil-tests/aktenschrank.cjs → aktenschrank-halle.png, aktenschrank-dodo.png. Kulisse: die Höhle wie heute im Spiel.
const fs = require('fs'), path = require('path');
const { DEFS, girl } = require('./chars.cjs');
const Z = require('./zuflucht-berg.cjs'), { C, P, poly, line, box, fig } = Z.kit;
const WK = require('./worker.cjs'), D = require('./dodo.cjs'), { STILL } = require('./rig.cjs');
const W = 1280, H = 720, cave = Z.sections().find((s) => s.id === 'cave');
let q = 91; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
const PAPER = ['#F7EEDC', '#FFF9EC', '#EFE3CB'], FOLD = [C.ochre, C.coral, C.teal, '#D9B77A'];

// ---- Blatt oder Mappe: flach auf dem Boden (Kacheln, gedreht) oder in der Luft (Bild) ----
function sheet(m, kind, col) {   // m: (u, v) → Bildpunkt, u -0.5..0.5 quer, v -0.5..0.5 längs
  const pg = (a, c, x) => poly(a.map(([u, v]) => m(u, v)), c, x), ln = (u0, v0, u1, v1, c) => line(m(u0, v0), m(u1, v1), c, 0.9);
  if (kind === 'folder') return pg([[-0.5, -0.5], [-0.1, -0.5], [0, -0.42], [0.5, -0.42], [0.5, 0.5], [-0.5, 0.5]], col) + pg([[-0.4, -0.3], [0.56, -0.36], [0.6, 0.38], [-0.38, 0.42]], PAPER[1]) + pg([[-0.5, -0.12], [0.44, -0.12], [0.5, 0.5], [-0.5, 0.5]], col, ' stroke="#2C3A44" stroke-opacity="0.18" stroke-width="0.7"');
  let s = pg([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], col);
  if (kind === 'photo') return s + pg([[-0.38, -0.4], [0.38, -0.4], [0.38, 0.12], [-0.38, 0.12]], '#8FC7BE') + pg([[-0.2, 0.12], [-0.22, -0.12], [0.02, -0.3], [0.2, -0.1], [0.18, 0.12]], '#5F7084') + ln(-0.3, 0.3, 0.3, 0.3, '#9C8F78');
  for (let k = 0; k < 4; k++) s += ln(-0.34, -0.3 + k * 0.18, 0.34 - (k % 2) * 0.22, -0.3 + k * 0.18, '#B3A68E');
  return s;
}
const onFloor = (tx, ty, a, k, z = 0.6) => (u, v) => { const x = u * 0.5 * k, y = v * 0.68 * k; return P(tx + x * Math.cos(a) - y * Math.sin(a), ty + x * Math.sin(a) + y * Math.cos(a), z); };
const inAir = (x, y, a, k, tilt = 0.7) => (u, v) => { const px = u * 15 * k, py = v * 20 * k * tilt; return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a) + Math.sin((u + 0.5) * Math.PI) * -2.5 * k]; };
const kindOf = () => { const t = r(); return t < 0.2 ? ['folder', FOLD[Math.floor(r() * 4)]] : t < 0.32 ? ['photo', PAPER[1]] : ['page', PAPER[Math.floor(r() * 3)]]; };

// ---- Aktenschrank an der Rückwand links neben dem Bildschirm (Andre: im Hintergrund sichtbar, wenn man mit Noah spricht) ----
const K = { x0: 3.25, x1: 4.4, d: 0.8, h: 84 };
function cabinet() {
  const { x0, x1, d, h } = K, n = 3, dh = (h - 6) / n;
  const fr = (a, b, c, e, col, y) => poly([P(x0 + a * (x1 - x0), y, c), P(x0 + b * (x1 - x0), y, c), P(x0 + b * (x1 - x0), y, e), P(x0 + a * (x1 - x0), y, e)], col);
  let s = box(x0, 0, x1 - x0, d, 0, h, '#8FA39A', '#7C9389', '#6F857C');
  [0, 0, 0.62].forEach((o, i) => {   // nur die oberste Schublade ist offen
    const z0 = 4 + i * dh, z1 = z0 + dh - 4, y = d + o;
    if (o) {
      s += fr(0.05, 0.95, z0, z1, '#26302E', d) + box(x0 + 0.08, d, x1 - x0 - 0.16, o, z0, z1 - z0 - 3, '#2B3633', '#6F857C', '#5D7169');
      for (let k = 0; k < 4; k++) { const py = d + 0.1 + k * 0.14; s += poly([P(x0 + 0.18, py, z1 - 5), P(x1 - 0.18, py, z1 - 5), P(x1 - 0.18, py + 0.02, z1 + 4 + k % 2), P(x0 + 0.18, py + 0.02, z1 + 5)], k % 2 ? PAPER[0] : FOLD[k]); }
    }
    s += fr(0.05, 0.95, z0, z1, '#9DB1A7', y + 0.02) + fr(0.36, 0.64, z0 + 12, z0 + 16, '#3A4650', y + 0.03) + fr(0.38, 0.62, z0 + 5, z0 + 9, C.cream, y + 0.03);
  });
  return s;
}

function world(film) {
  const items = cave.room.map((o) => ({ y: o.y, svg: o.svg }));
  const put = (tx, ty, svg, flip) => { const [x, y] = P(tx, ty); items.push({ y, svg: `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${svg}</g>` }); };
  if (film) { const f = items.find((o) => o.svg.includes('#0E1A20')), [ax, ay] = P(5.6, 1.35, 162), [bx, by] = P(12, 1.35, 162); items.push({ y: f.y + 0.01, svg: `<g transform="matrix(${(bx - ax) / film.W} ${(by - ay) / film.W} 0 ${122 / film.H} ${ax} ${ay})"><image href="${film.src}" width="${film.W}" height="${film.H}" preserveAspectRatio="none"/></g>` }); }
  // Dodo hockt oben auf dem Schrank, holt eine Mappe nach der anderen aus der Schublade und lässt sie fallen
  const [cx, cy] = P((K.x0 + K.x1) / 2, 0.42, K.h), k = 0.95, dodo = D.pose({ bob: 7, roll: -5, near: STILL, far: STILL, head: [-2, 3], headRot: -14, tail: 10, wing: -4, beakOpen: 7 });
  const base = P(K.x1, K.d)[1];
  items.push({ y: base, svg: cabinet() + `<g transform="translate(${cx} ${cy + 3}) scale(${k})">${dodo}</g>` + sheet(inAir(cx - 32, cy - 20, 0.25, 0.95), 'folder', C.ochre) });
  // kleines Häufchen vor dem Schrank, ein Blatt segelt gerade hinunter
  let floor = '';
  for (const [tx, ty, a, kd, c] of [[3.5, 2.2, 0.3, 'page', 0], [4.2, 2.0, 1.2, 'folder', C.teal], [4.0, 2.7, 2.1, 'page', 1], [3.3, 1.8, 0.9, 'page', 2], [4.6, 2.6, 0.5, 'photo', 1], [3.8, 2.15, 2.7, 'folder', C.coral], [4.4, 3.4, 1.7, 'page', 1]]) floor += sheet(onFloor(tx, ty, a, 0.85), kd, typeof c === 'number' ? PAPER[c] : c);
  items.push({ y: base + 1, svg: sheet(inAir(cx - 40, cy + 34, -0.5, 0.85), 'page', PAPER[1]) });
  put(7.2, 6.0, fig(girl()));
  { const [x, y] = P(8.3625, 3.1625); items.push({ y: P(11.5, 4.4)[1] + 1, svg: `<g transform="translate(${x} ${y}) scale(-1 1)">${WK.draw('ez', 'idle', 0)}</g>` }); }
  put(14.2, 7.0, WK.draw('assist', 'idle', 0));
  return cave.bg + floor + items.sort((a, b) => a.y - b.y).map((o) => o.svg).join('\n') + cave.front;
}
function picture(cx, cy, vw, film) { q = 91; const vh = vw * H / W, x = cx - vw / 2, y = cy - vh / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${vw} ${vh}"><defs>${DEFS}</defs><rect x="${x}" y="${y}" width="${vw}" height="${vh}" fill="#24221F"/>${world(film)}</svg>`; }
const SHOTS = { 'aktenschrank-halle': [20, 135, 1130], 'aktenschrank-dodo': [125, 75, 480] };
if (require.main === module) (async () => {
  let pw; try { pw = require('playwright'); } catch { const c = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx'); for (const d of fs.readdirSync(c)) { const p = path.join(c, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  const b = await pw.chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  // Film auf dem Monitor: aus dem fertigen Bild zuflucht-berg-hoehle-film.png entzerrt (Ecken dort in Bildpunkten)
  const png = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'zuflucht-berg-hoehle-film.png')).toString('base64');
  const film = { W: 512, H: 305, src: await pg.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 512; c.height = 305; const g = c.getContext('2d');
    const x0 = 890, x1 = 1146, y0 = 176, m = 0.5, h = 152; for (let x = 0; x < 512; x++) { const sx = x0 + x / 512 * (x1 - x0); g.drawImage(i, sx, y0 + (sx - x0) * m, 1, h, x, 0, 1.5, 305); } return c.toDataURL(); }, png) };
  for (const [n, v] of Object.entries(SHOTS)) { await pg.setContent(`<html><body style="margin:0">${picture(...v, film)}</body></html>`); await pg.screenshot({ path: path.join(__dirname, n + '.png') }); console.log(n); }
  await b.close();
})();
