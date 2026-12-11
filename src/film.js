// Film zur Bedrohung (plan.md 8d.4) auf dem Riesenbildschirm in der Höhle, hinter Prof. Noah, in Dauerschleife.
// Inseln (Andre 11. Dezember 2026, Entwurf stil-tests/film-inseln.html): ruhige Küste, Dodos am Nest → ein Segelschiff legt
// an → fünf Ratten über das Tau an Land → die Dodos schrecken auf und rennen davon, die Ratten fallen über das Nest her →
// kurz dunkel → das leere Nest, nur eine Feder. Kein Tier stirbt im Bild. Für jede gerettete Art der Inseln (höchstens 4)
// endet die Schleife mit einem kurzen Bild von ihr im Tal der Zuflucht (die erste mit Herz).
// Feste Teile als Bilder (art/film-*.svg aus stil-tests/film-inseln.cjs), Wolken, Wellen, Ei, Feder, Tau und Herz werden
// gezeichnet, Dodos und Tiere im Tal sind die Spielfiguren. Alles auf einer Leinwand, geschert wie die Bildschirmfläche
// (isometrisch: je Kachel nach rechts 16 Bildpunkte tiefer); neu gezeichnet 15-mal je Sekunde und nur, wenn man sie sieht.
import Phaser from 'phaser';
import { coll, SPECIES_BIOME } from './collection.js';

const CUT = 7.8, L = 10.1, SHOT = 1.6, FPS_DRAW = 15;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t, a, b) => ease((t - a) / (b - a));
const FLY = new Set(['parrot', 'flyingfox']);
const HEART = new Path2D('M0 4 C-8 -2 -8 -9 -3 -9 C-1 -9 0 -7 0 -6 C0 -7 1 -9 3 -9 C8 -9 8 -2 0 4 Z');
const PARTS = ['film-coastb', 'film-coastf', 'film-ship', 'film-shipf', 'film-rat0', 'film-rat1'];

// gerettete Arten der Inseln für das hoffnungsvolle Ende (Reihenfolge der Rettung)
const hopeSpecies = () => {
  const seen = [];
  for (const a of coll.animals) if (!a.egg && !SPECIES_BIOME[a.sp] && !seen.includes(a.sp) && a.sp !== 'elephantbird' && a.sp !== 'ebchick') seen.push(a.sp);
  return seen.slice(0, 4);
};
const hopeSheet = (sp) => `${sp}-${FLY.has(sp) ? 'fly' : 'walk'}`;

// in preload der Zuflucht: was der Film braucht
export function preloadFilm(scene, art, RES) {
  const s = Math.min(RES, 2) * 1.2;
  for (const k of PARTS) if (!scene.textures.exists(k)) scene.load.svg(k, `art/${k}.svg`, { scale: s });
  for (const k of ['dodo-idle', 'dodo-walk', 'dodo-call', ...hopeSpecies().map(hopeSheet)]) if (art.sheets[k] && !scene.textures.exists(k)) scene.load.svg(k, `art/${k}.svg`, { scale: RES });
  if (hopeSpecies().length && !scene.textures.exists('valley')) scene.load.svg('valley', 'art/valley.svg', { scale: 0.8 });
}

// in create: Leinwand anlegen; gibt { update(dt), destroy() } zurück
export function setupFilm(scene, FS, depth) {
  const RES = scene.registry.get('RES'), k = Math.min(RES, 2), art = scene.registry.get('art');
  const n = FS.b[0] - FS.a[0], dxW = n * 32, dyW = n * 16, hW = FS.z1 - FS.z0;
  const W = Math.ceil(dxW * k), H = Math.ceil((dyW + hW) * k);
  const key = `film-canvas-${scene.secId}`;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, W, H), ctx = tex.getContext();
  const x0 = (FS.a[0] - FS.a[1]) * 32, y0 = (FS.a[0] + FS.a[1]) * 16 - FS.z1;
  const img = scene.add.image(x0, y0, key).setOrigin(0, 0).setScale(1 / k).setDepth(depth);
  // Bildausschnitt des Films (Filmkoordinaten 640 × 360, sichtbar 20..620 × 20..340): gleichmäßig auf die Höhe, mittig
  const s = hW / 320, visW = Math.min(600, dxW / s), u0 = 320 - visW / 2;
  const hope = hopeSpecies(), len = L + hope.length * SHOT;
  const src = (key2) => (scene.textures.exists(key2) ? scene.textures.get(key2).getSourceImage() : null);
  const box = art.film.box;
  // Bild mit viewBox-Ursprung bei (x, y)
  const part = (k2, b, x, y, sc = 1, flip = false) => {
    const im = src(k2); if (!im) return;
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, b[0] * sc, b[1] * sc, b[2] * sc, b[3] * sc); ctx.restore();
  };
  // Spielfigur (Bogen) mit Fußpunkt bei (x, y), Maßstab sc (Figureneinheiten), flip: Blick nach rechts
  const fig = (sheet, f, x, y, sc, flip) => {
    const m = art.sheets[sheet]; if (!m || !scene.textures.exists(sheet)) return;
    const t = scene.textures.get(sheet), fr = t.get(((Math.floor(f) % m.N) + m.N) % m.N); if (!fr) return;
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(t.getSourceImage(), fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, -m.FX * sc, -m.FY * sc, m.CW * sc, m.CH * sc); ctx.restore();
  };
  const heart = (x, y, sc, o) => { ctx.save(); ctx.globalAlpha = o; ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = '#E9876D'; ctx.fill(HEART); ctx.restore(); };

  const coastBack = (t) => {
    part('film-coastb', box.coast, 0, 0);
    ctx.fillStyle = '#FFF8EA';
    for (const [cx, cy, w] of [[120, 60, 70], [360, 44, 90], [560, 120, 60]]) { ctx.beginPath(); ctx.ellipse((cx + t * 4) % 700 - 30, cy, w / 2, w / 7, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(86,178,169,0.6)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) {
      const y = 222 + i * 14, o = (t * 18 + i * 37) % 80;
      ctx.beginPath(); ctx.moveTo(-80 + o, y);
      for (let q = 0; q < 10; q++) { ctx.lineTo(-80 + o + q * 40 + 20, y - 2); ctx.lineTo(-80 + o + q * 40 + 40, y); }
      ctx.stroke();
    }
  };
  const nest = (egg, feather) => {
    if (egg) { ctx.fillStyle = '#F7EEDC'; ctx.beginPath(); ctx.ellipse(200, 240, 6, 7.5, 0, 0, Math.PI * 2); ctx.fill(); }
    if (feather) { ctx.fillStyle = '#7D8FA3'; ctx.fill(new Path2D('M226 250 q8 -6 14 -2 q-6 0 -12 4 z')); }
  };

  const scene1 = (t) => {   // Küste, Schiff, Ratten, Dodos (bis zum Schnitt)
    ctx.save(); ctx.translate(230, 245); ctx.scale(1.3, 1.3); ctx.translate(-230, -245);
    coastBack(t);
    const sx = 760 - 320 * seg(t, 1.0, 3.0), rock = Math.sin(t * 2.2) * 1.4, furl = seg(t, 2.6, 3.4);
    ctx.save(); ctx.translate(sx, 236); ctx.rotate(rock * Math.PI / 180);
    ctx.globalAlpha = 1 - furl; part('film-ship', box.ship, 0, 0); ctx.globalAlpha = furl; part('film-shipf', box.ship, 0, 0);
    ctx.restore();
    part('film-coastf', box.coast, 0, 0);
    nest(t < 6.3, t >= 6.3);
    ctx.strokeStyle = '#D8C9A6';
    if (t > 2.9 && t < 3.6) { ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx - 40, 226); ctx.lineTo(sx - 40, 226 + 40 * seg(t, 2.9, 3.4)); ctx.stroke(); }   // Anker
    const bow = [sx - 100, 198], post = [300, 230], kk = seg(t, 3.3, 3.7);
    const tip = [bow[0] + (post[0] - bow[0]) * kk, bow[1] + (post[1] - bow[1]) * kk];
    if (t > 3.3) { ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(...bow); ctx.quadraticCurveTo((bow[0] + tip[0]) / 2, Math.max(bow[1], tip[1]) + 10, ...tip); ctx.stroke(); }
    // Dodos: picken; erschrecken, als die erste Ratte an Land ist; rennen davon (der hintere den Hang hinauf)
    const dodoAt = (x, y, sc, off, up) => {
      if (t < 4.9) return fig('dodo-idle', t * 12 + off, x, y, sc, off > 3);
      if (t < 5.5) return fig('dodo-call', (t - 4.9) * 16 + off, x, y, sc, true);
      const r = (t - 5.5 - off * 0.02) * 130;
      if (r < 0) return fig('dodo-call', 9, x, y, sc, true);
      fig('dodo-walk', r / 4, x - r, y - r * up, sc * (1 - Math.min(0.25, r * up / 300)), false);
    };
    dodoAt(232, 250, 0.58, 6, 0.5); dodoAt(176, 252, 0.62, 0, 0.1);
    // Ratten: über das Tau, über den Strand zum Nest, dort wuseln
    const AT = [[-14, -1], [11, -3], [1, 4], [-5, -7], [17, 3]];
    for (let i = 0; i < 5; i++) {
      const t0 = 3.8 + i * 0.45; if (t < t0) continue;
      const a = seg(t, t0, t0 + 0.8), b = Math.min(1, (t - t0 - 0.8) / 0.75), nx = 200 + AT[i][0], ny = 246 + AT[i][1];
      let x, y, flip = false;
      if (a < 1) { x = bow[0] + (post[0] - bow[0]) * a; y = bow[1] + (post[1] - bow[1]) * a + Math.sin(a * Math.PI) * 9 - 2; }
      else if (b < 1) { x = post[0] + (nx - post[0]) * b; y = post[1] + 12 + (ny - post[1] - 12) * b; }
      else { const w = t * 5 + i * 1.7; x = nx + Math.sin(w) * 4; y = ny + Math.sin(w * 1.3) * 1.5; flip = Math.cos(w) > 0; }
      const step = Math.floor((t * 7 + i) * 2) % 2;
      part(step ? 'film-rat1' : 'film-rat0', box.rat, x, y + Math.sin((t * 7 + i) * Math.PI * 2) * 0.5, 0.75, flip);
    }
    ctx.restore();
  };
  const scene2 = (t) => {   // später: Nest leer, nur eine Feder, langsam näher
    const z = 1.3 + 0.3 * seg(t, CUT, L);
    ctx.save(); ctx.translate(200, 246); ctx.scale(z, z); ctx.translate(-200, -246);
    coastBack(t); part('film-coastf', box.coast, 0, 0); nest(false, true);
    ctx.restore();
  };
  const scene3 = (h, i) => {   // Hoffnung: eine gerettete Art läuft durchs Tal
    const v = src('valley'), VB = art.valley.vb, sp = hope[i];
    if (v) { const kx = v.width / VB[2], ky = v.height / VB[3]; ctx.drawImage(v, (-200 - VB[0]) * kx, (250 - VB[1]) * ky, 600 * kx, 320 * ky, 20, 20, 600, 320); }
    else { ctx.fillStyle = '#86B48E'; ctx.fillRect(20, 20, 600, 320); }
    const sheet = hopeSheet(sp), m = art.sheets[sheet], f = h * 14;
    const X = (wx) => 20 + wx + 200, Y = (wy) => 20 + wy - 250;
    if (m) {
      fig(sheet, f, X(170 - h * 34), Y(400 + h * 17) - (FLY.has(sp) ? 40 : 0), 0.8, false);
      fig(sheet, f + 5, X(225 - h * 34), Y(425 + h * 17) - (FLY.has(sp) ? 40 : 0), 0.8, false);
    }
    if (i === 0 && h > 0.5) heart(X(175 - h * 34), Y(340 - (h - 0.5) * 14), 1.6, Math.min(1, (h - 0.5) * 3) * (1 - seg(h, 1.2, SHOT)));
  };

  let acc = 1, t = Math.random() * len;
  const draw = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // Filmkoordinaten → Leinwand: gleichmäßig s, geschert (je Bildpunkt nach rechts einen halben tiefer)
    ctx.setTransform(k * s, k * s * 0.5, 0, k * s, -k * s * u0, -k * s * (0.5 * u0 + 20));
    ctx.save(); ctx.beginPath(); ctx.rect(u0, 20, visW, 320); ctx.clip();
    if (t < CUT) scene1(t); else if (t < L) scene2(t); else { const h = t - L, i = Math.min(hope.length - 1, Math.floor(h / SHOT)); scene3(h - i * SHOT, i); }
    // an den Schnitten kurz abblenden
    const cuts = [CUT, L, len, 0, ...hope.map((_, i) => L + i * SHOT)];
    const dark = Math.max(...cuts.map((c) => 1 - Math.min(1, Math.abs(t - c) / 0.3)));
    if (dark > 0) { ctx.fillStyle = `rgba(14,26,32,${dark.toFixed(2)})`; ctx.fillRect(u0, 20, visW, 320); }
    ctx.restore();
    tex.refresh();
  };
  draw();
  return {
    update(dt) {
      t = (t + dt) % len;
      acc += dt;
      if (acc < 1 / FPS_DRAW) return;
      acc = 0;
      const v = scene.cameras.main.worldView, b = img.getBounds();
      if (!Phaser.Geom.Intersects.RectangleToRectangle(v, b)) return;
      draw();
    },
    seek(x) { t = x % len; acc = 1; },   // zum Testen
    len,
    destroy() { img.destroy(); if (scene.textures.exists(key)) scene.textures.remove(key); },
  };
}
