// Optik-Test Kreidezeit „Tal der Riesen“ (plan.md 6g): langsamer Schritt eines Brachiosaurus über Ivy hinweg.
// Beine als Flächen live im laufenden Spiel gezeichnet (Regenwald als Platzhalter), Bild für Bild aufgenommen.
// Jeder Tritt: leichtes Beben wie beim Mammut (src/herd.js), Krone der Südbuche zittert und verliert Blätter.
//   node stil-tests/brachio-schritt.cjs <Ordner für Einzelbilder>   (danach mit ffmpeg zu brachio-schritt.mp4)
const path = require('path'), fs = require('fs'), http = require('http');
const { spawn } = require('child_process');
const dir = process.argv[2], PORT = 5186, FPS = 30, SEC = 12;
// Ivy im Schutzanzug (Entwurf D): Ruhe-Bilder, ersetzen im Video die Spielfigur (im Spiel selbst noch nicht eingebaut)
const girl = require('./girl.cjs'), { DEFS } = require('./chars.cjs');
girl.WINTER.look = girl.SUIT_LOOKS[girl.SUIT_PICK];
const IVY = [...Array(24)].map((_, i) => `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="390" viewBox="-50 -118 100 130"><defs>${DEFS}</defs>${girl.idle(i / 24)}</svg>`);
girl.WINTER.look = null;
function loadPlaywright() {
  try { return require('playwright'); } catch {}
  const c = path.join(process.env.LOCALAPPDATA, 'npm-cache', '_npx');
  for (const d of fs.readdirSync(c)) { const p = path.join(c, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) return require(p); }
}
const setup = () => {
  const s = window.__state, C = { x: -70, y: 430 }, H = 640, T = 8, L = 170, SW = 0.24;
  const D = { x: -277 / 307, y: 132 / 307 };                    // Laufrichtung (nach unten links)
  const col = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, parseInt(v.slice(1), 16)]));
  const NEAR = col({ l: '#B79C78', m: '#9C8262', d: '#7D674E', k: '#665340', nail: '#DCCBA8', nd: '#BBA784' });
  const FAR = col({ l: '#927B60', m: '#7E6950', d: '#66543F', k: '#544433', nail: '#B5A384', nd: '#998869' });
  const FRONT = [[0, -52, 50], [14, -55, 53], [34, -48, 46], [62, -39, 37], [120, -38, 35], [165, -45, 40], [205, -47, 43], [260, -43, 42], [360, -50, 52], [480, -62, 66], [H, -78, 84]];
  const HIND = [[0, -54, 52], [14, -57, 55], [34, -50, 48], [62, -38, 42], [115, -34, 47], [160, -40, 50], [205, -52, 47], [260, -55, 48], [360, -64, 62], [480, -78, 82], [H, -96, 104]];
  // Reihenfolge hinten nah, vorn nah, hinten fern, vorn fern: immer nur ein Fuß in der Luft
  const LEGS = [{ P: HIND, C: NEAR, x: 214, y: -26, off: 0.75 }, { P: FRONT, C: NEAR, x: -62, y: 106, off: 0.5 }, { P: HIND, C: FAR, x: 62, y: -108, off: 0.25 }, { P: FRONT, C: FAR, x: -215, y: 24, off: 0 }];
  for (const l of LEGS) { l.sh = s.add.graphics().setDepth(-8.9e4); l.G = s.add.graphics(); l.dust = s.add.graphics(); l.a = 1; }
  const body = s.add.graphics().setDepth(-9e4), prints = s.add.graphics().setDepth(-9.1e4);
  const S = [[-520, 215], [-400, 172], [-300, 165], [-215, 150], [-60, 150], [90, 78], [205, 10], [330, -75], [540, -205], [420, -165], [270, -112], [120, -118], [-30, -92], [-190, -18], [-285, 62], [-390, 130]];
  const pg = (G, a, c, o = 1) => { G.fillStyle(c, o); G.fillPoints(a.map(([x, y]) => ({ x, y })), true); };
  const SOLE = (t) => 15 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), KN = 190;
  const smooth = (q) => q * q * (3 - 2 * q);
  function draw(G, P, C, foot, lift, bend, hip) {
    G.clear();
    const mid = (h) => {                                        // Mittellinie: gerade zur Hüfte, Knie nach vorn
      const q = h / H, k = h < KN ? Math.sin(h / KN * Math.PI / 2) : Math.cos((h - KN) / (H - KN) * Math.PI / 2) ** 1.4;
      return [foot[0] + (hip[0] - foot[0]) * q - bend * k, foot[1] - lift + (hip[1] - H - foot[1] + lift) * q + bend * 0.12 * k];
    };
    const at = (h) => { let i = 1; while (i < P.length - 1 && P[i][0] < h) i++; const a = P[i - 1], b = P[i], t = (h - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const X = (h, t) => {
      const [l, r] = at(h), a = mid(Math.max(0, h - 14)), b = mid(Math.min(H, h + 14)), m = mid(h);
      const ang = Math.atan2(b[0] - a[0], a[1] - b[1]) * (h < 60 ? 0.45 + 0.55 * h / 60 : 1), w = l + (r - l) * t, dn = h < 40 ? (1 - h / 40) * SOLE(t) : 0;
      return [m[0] + Math.cos(ang) * w - Math.sin(ang) * dn, m[1] + Math.sin(ang) * w + Math.cos(ang) * dn];
    };
    const hs = []; for (let h = 0; h <= H; h += h < 60 ? 10 : 20) hs.push(h);
    const strip = (f0, f1, c) => pg(G, [...[...Array(9)].map((_, i) => X(0, f1(0) + (f0(0) - f1(0)) * i / 8)), ...hs.map((h) => X(h, f0(h))), ...[...hs].reverse().map((h) => X(h, f1(h)))], c);
    const n = (v) => () => v;
    strip(n(0), n(1), C.m); strip((h) => 0.66 + 0.045 * Math.sin(h / 47 + 1), n(1), C.d); strip((h) => 0.88 + 0.045 * Math.sin(h / 47 + 2), n(1), C.k); strip(n(0), (h) => 0.27 + 0.05 * Math.sin(h / 39), C.l);
    for (const [h, a, b, d] of [[50, 0.1, 0.72, 6], [62, 0.22, 0.9, 6], [76, 0.08, 0.55, 5], [172, 0.14, 0.7, 8], [188, 0.25, 0.9, 9], [206, 0.12, 0.6, 7], [330, 0.3, 0.8, 8]]) {
      const p = X(h, a), q = X(h, b), m = X(h - d, (a + b) / 2), m2 = X(h - d - 3.2 - bend * 0.03, (a + b) / 2); pg(G, [p, m, q, m2], C.k, 0.55);
    }
    for (const [h, t, r] of [[105, 0.42, 7], [128, 0.56, 5], [138, 0.36, 5], [236, 0.45, 9], [262, 0.6, 6], [280, 0.38, 7], [380, 0.48, 11], [410, 0.62, 7]]) {
      const [x, y] = X(h, t); pg(G, [[x - r, y], [x - r * 0.4, y - r * 0.75], [x + r * 0.7, y - r * 0.6], [x + r, y + r * 0.2], [x + r * 0.2, y + r * 0.7]], t > 0.55 ? C.m : C.l, 0.75);
    }
    for (const [t, w, h] of [[0.1, 14, 16], [0.29, 19, 20], [0.53, 20, 20], [0.75, 15, 16]]) {
      const b = X(0, t), u = X(20, t), e = [(u[0] - b[0]), (u[1] - b[1])], l = Math.hypot(...e), ux = e[0] / l, uy = e[1] / l, q = (a, c) => [b[0] - uy * a + ux * c, b[1] + ux * a + uy * c];
      const y0 = SOLE(t) - SOLE(Math.max(0, t - 0.08)), y1 = SOLE(t) - SOLE(t + 0.08);
      pg(G, [q(-w / 2, y0), q(-w / 2 + 1, h * 0.7), q(0, h), q(w / 2 - 1, h * 0.7), q(w / 2, y1), q(0, -1)], C.nail); pg(G, [q(1, -1), q(1, h), q(w / 2 - 1, h * 0.7), q(w / 2, y1)], C.nd);
    }
  }
  for (const o of s.children.list) if (o.texture && ((/^prop-/.test(o.texture.key) && /beech|treefern|rock|log/.test(o.texture.key) && Math.abs(o.x - C.x) < 420 && o.depth > C.y - 170 && o.depth < C.y + 230))) { o.setVisible(false); o.setScale(0); }
  // Kakadus ohne ihren Baum würden schweben: fest ausblenden
  for (const o of s.children.list) if (o.texture && /^cockatoo/.test(o.texture.key)) Object.defineProperty(o, 'renderFlags', { get: () => 0, set() {} });
  s.target = null; s.girl.x = C.x + 22; s.girl.y = C.y + 6;
  // Beben: gleicher Effekt wie beim Mammut (dort 0.00027 / 130 ms), für den Riesen kräftiger, dafür nur alle 2 s
  const SHAKE = 0.0009, SHAKE_MS = 220;
  const hits = []; for (const l of LEGS) for (let n = 1; n < 9; n++) { const at = T * (n - l.off); if (at > 0.05 && at < SEC_) hits.push(at); }
  hits.sort((a, b) => a - b);
  // Südbuche: Bilder aus dem Spiel, Krone als eigenes Bild
  const TR = { x: C.x + 225, y: C.y + 128, k: 1.35 }, bp = s.isl.props.find((q) => q.kind === 'beech' && q.crown && (q.frame || 0) === 1) || s.isl.props.find((q) => q.kind === 'beech' && q.crown);
  const ks = TR.k * (bp.scale || 1);
  const trunk = s.sprite(bp.key, bp.frame || 0, TR.x, TR.y).setDepth(TR.y), crown = s.sprite('prop-beechc', bp.frame || 0, TR.x + bp.crown.x * TR.k, TR.y + bp.crown.y * TR.k).setDepth(TR.y + 0.5);
  trunk.setScale(ks / s.RES); crown.setScale(ks / s.RES);
  const lg = s.add.graphics().setDepth(TR.y - 0.5), la = s.add.graphics().setDepth(TR.y + 60);
  let sd = 90210; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const leaves = hits.flatMap((at) => [...Array(6 + Math.floor(rnd() * 3))].map(() => { const x = (rnd() * 2 - 1) * 44 * TR.k;
    return { at: at + 0.04 + rnd() * 0.5, x, y0: -(66 + rnd() * 40) * TR.k, y1: (rnd() * 2 - 1) * 24 + 5, v: 38 + rnd() * 16, w: 9 + rnd() * 9, f: 2.4 + rnd() * 1.2, p: rnd() * 6.28, r: 3.6 + rnd() * 1.8, dx: (rnd() - 0.6) * 26, c: [0x5E9450, 0x7FB05A, 0xA3C46A][Math.floor(rnd() * 3)] }; }));
  Object.defineProperty(s.girl.img, 'renderFlags', { get: () => 0, set() {} });   // Phaser zeichnet nach renderFlags
  const ivy = s.add.image(0, 0, 'ivy-0').setOrigin(0.5, 118 / 130).setDisplaySize(80, 104), isx = ivy.scaleX;
  let last = 0;
  window.__giant = (t) => {
    for (const h of hits) if (h > last && h <= t) s.cameras.main.shake(SHAKE_MS, SHAKE, true);
    last = t;
    ivy.setTexture('ivy-' + Math.floor(t * 9) % 24).setPosition(s.girl.x, s.girl.y - s.elev(s.girl.x, s.girl.y)).setDepth(s.depthOf(s.girl)).setScale(s.girl.mirror ? -isx : isx, isx);
    let j = 0; for (const h of hits) if (t >= h) { const e = t - h; j += Math.exp(-e * 3.2) * Math.sin(e * 24) * 1.7; }
    crown.setAngle(Math.sin(t * 0.9) * 0.7 + j);
    lg.clear(); la.clear();
    for (const q of leaves) { const e = t - q.at; if (e < 0) continue;
      const dur = (q.y1 - q.y0) / q.v, d = Math.min(e, dur), fall = q.y0 + q.v * d, sw = Math.min(1, d * 2) * Math.sin(d * q.f + q.p) * q.w, down = e >= dur;
      const x = TR.x + q.x + q.dx * d / dur + sw, y = TR.y + fall, an = down ? q.p : Math.sin(d * q.f + q.p) * 0.9 + q.p, fl = down ? 0.45 : 0.55 + 0.4 * Math.abs(Math.cos(d * 3 + q.p));
      const ca = Math.cos(an), si = Math.sin(an), R = q.r;
      pg(down ? lg : la, [[-R * 1.5, 0], [0, -R * fl], [R * 1.5, 0], [0, R * fl]].map(([a, b]) => [x + a * ca - b * si, y + a * si + b * ca]), q.c, down ? 0.85 : 1); }
    const go = L * (t / T - SEC_ / T / 2), B = [C.x + D.x * go, C.y + D.y * go];
    body.clear(); pg(body, S.map(([x, y]) => [B[0] + x, B[1] + y]), 0x16240F, 0.36);
    prints.clear();
    for (const l of LEGS) {
      const ph = t / T + l.off, n = Math.floor(ph), fr = ph - n, st = 1 - SW, sw = fr > st ? (fr - st) / SW : 0;
      // Fußpunkt der n-ten Standphase: dort, wo die Hüfte in deren Mitte ist
      const pos = (k) => { const g = L * (k - l.off + st / 2 - SEC_ / T / 2); return [C.x + l.x + D.x * g, C.y + l.y + D.y * g]; };
      const a = pos(n), b = pos(n + 1), m = smooth(Math.min(1, Math.max(0, (sw - 0.12) / 0.74)));
      const foot = [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m];
      const up = sw <= 0 ? 0 : sw < 0.45 ? smooth(sw / 0.45) : sw < 0.68 ? 1 : 1 - ((sw - 0.68) / 0.32) ** 2, lift = 40 * up, bend = 58 * up;
      const hip = [B[0] + l.x, B[1] + l.y];
      draw(l.G, l.P, l.C, foot, lift, bend, hip); l.G.setDepth(foot[1]);
      // vor Ivy durchsichtig
      const g = s.girl, cover = foot[1] > g.y && Math.abs(foot[0] - g.x - bend * 0.5) < 74; l.a += ((cover ? 0.42 : 1) - l.a) * 0.18; l.G.setAlpha(l.a);
      const k = 1 - up * 0.25; l.sh.clear().fillStyle(0x1E2A18, 0.36 - up * 0.16).fillEllipse(foot[0] + 8, foot[1] + 6, 160 * k, 54 * k);
      for (let q = 0; q < n + (sw > 0 ? 1 : 0); q++) { const p = pos(q); prints.fillStyle(0x7E9A56, 0.45).fillEllipse(p[0] + 2, p[1] + 8, 112, 42); prints.fillStyle(0x4C6236, 0.6).fillEllipse(p[0], p[1] + 5, 102, 36); }
      const since = fr * T; l.dust.clear().setDepth(foot[1] + 1);
      if (n > 0 && sw === 0 && since < 1.3) { const e = since / 1.3, o = 1 - (1 - e) ** 3;
        for (let i = 0; i < 18; i++) { const v = (i * 7 % 5) / 5, an = i / 18 * 6.283 + v * 0.4, r = 50 + (30 + 34 * v) * o, z = (0.55 + v * 0.7) * (0.7 + 0.8 * o);
          l.dust.fillStyle(i % 2 ? 0xA9AE84 : 0x98A072, 0.34 * (1 - e) ** 1.3).fillEllipse(foot[0] + Math.cos(an) * r, foot[1] + 8 + Math.sin(an) * r * 0.38 - (6 + 12 * v) * o, 46 * z, 24 * z); }
      }
    }
  };
};
const up = () => new Promise((r) => http.get(`http://localhost:${PORT}/`, (q) => { q.resume(); r(true); }).on('error', () => r(false)));
(async () => {
  let server = null, browser;
  if (!(await up())) { server = spawn(process.execPath, [path.join(__dirname, '../node_modules/vite/bin/vite.js'), '--port', String(PORT), '--strictPort'], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }); for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 250)); }
  try {
    browser = await loadPlaywright().chromium.launch();
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    page.on('pageerror', (e) => console.log('[pageerror]', e.message));
    await page.goto(`http://localhost:${PORT}/?lang=en&direct&map=rainforest&noradio`);
    await page.waitForFunction(() => window.__state?.phase === 'play', null, { timeout: 30000 });
    await page.evaluate((list) => Promise.all(list.map((svg, i) => new Promise((ok, no) => { const m = new Image(); m.onload = () => { window.__state.textures.addImage('ivy-' + i, m); ok(); }; m.onerror = no; m.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }))), IVY);
    await page.evaluate(`window.SEC_=${SEC}; (${setup})()`);
    await page.waitForTimeout(1500);                            // Kamera kommt an
    await page.evaluate(() => { window.__game.loop.sleep(); window.__t0 = performance.now(); });
    fs.mkdirSync(dir, { recursive: true });
    const N = Number(process.argv[3]) || SEC * FPS;                // zweites Argument: nur so viele Bilder (Probe)
    for (let i = 0; i < N; i++) {
      const u = await page.evaluate(([i, fps]) => { window.__giant(i / fps); window.__game.step(window.__t0 + i * 1000 / fps, 1000 / fps); return window.__game.canvas.toDataURL('image/jpeg', 0.93); }, [i, FPS]);
      fs.writeFileSync(path.join(dir, `f${String(i).padStart(3, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
    }
    console.log('Bilder:', N, await page.evaluate(() => { const s = window.__state, a = s.children.list.find((o) => o.texture && /^ivy-/.test(o.texture.key)); return a && JSON.stringify([a.x, a.y, a.depth, a.displayWidth, a.visible, a.texture.key, s.girl.img.depth]); }));
  } finally { await browser?.close(); server?.kill(); }
})();
