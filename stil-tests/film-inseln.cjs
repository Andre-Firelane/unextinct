// Entwurf (plan.md 8d.4): Film „Inseln“ in Dauerschleife auf dem großen Bildschirm. Ohne Text, in Farbe wie das Spiel
// (Andre 11. Dezember 2026: kein Holo-Stil, es ist ein großer Bildschirm). Kein Tier stirbt im Bild, leere Plätze erzählen genug.
// Ablauf (etwa 10 s): ruhige Küste, Dodos am Nest mit Ei → ein Segelschiff gleitet heran, Anker fällt → ein Tau zum Pfahl am
// Strand, fünf Ratten huschen hintereinander darüber an Land → die Dodos schrecken auf und rennen davon, die Ratten fallen
// über das Nest her (Andre 11. Dezember 2026) → kurz dunkel → dieselbe
// Küste später: Schiff weg, Nest leer, nur eine Feder. Mit geretteter Art (Schalter „gerettet“) danach noch gut 2 s
// Hoffnung: Dodos im Tal der Zuflucht, Herz.
// node film-inseln.cjs → film-inseln.html (Dauerschleife im Browser) und film-inseln.png (Schlüsselbilder)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const DODO = require('./dodo.cjs');

// Dodo-Bilder vorab (Spielfiguren, Blick nach links): ruhig, laufen, Schreck (Ruf)
const frames = {
  idle: Array.from({ length: 24 }, (_, i) => DODO.idle(i / 24)),
  walk: Array.from({ length: 12 }, (_, i) => DODO.walk(i / 12)),
  call: Array.from({ length: 18 }, (_, i) => DODO.call(i / 18)),
};

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Film Inseln</title>
<style>
body{margin:0;background:#1E262C;font-family:Bahnschrift,Arial,sans-serif;color:#C9D6DC;display:flex;flex-direction:column;align-items:center;gap:12px;padding:18px}
#bar{display:flex;gap:16px;align-items:center;font-size:14px}
label{cursor:pointer}
</style></head><body>
<div id="bar"><b>Film Inseln (Entwurf)</b><label><input type="checkbox" id="saved"> gerettet (Schleife endet mit Dodos im Tal)</label><span id="time"></span></div>
<svg id="v" width="1200" height="675" viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
<defs>${DEFS}
  <!-- Holo: Helligkeit → Türkis, leicht durchsichtig -->
  <filter id="holo" x="-5%" y="-5%" width="110%" height="110%">
    <feColorMatrix type="matrix" values="0.10 0.20 0.04 0 0.02  0.30 0.55 0.12 0 0.30  0.30 0.55 0.14 0 0.36  0 0 0 0.9 0"/>
  </filter>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" opacity="0.28"/></pattern>
  <radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
  <clipPath id="scr"><rect x="20" y="20" width="600" height="320" rx="6"/></clipPath>
</defs>
<g id="screen"></g>
</svg>
<script>
const F = ${JSON.stringify(frames)};
const CUT = 7.8, L = 10.1, HOPE = 2.4;  // Schnitt zum leeren Nest, Filmlänge, Zusatz mit geretteter Art
const ease = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const seg = (t, a, b) => ease((t - a) / (b - a));
const C = { sky: '#BFE4DF', skyT: '#4FBDD3', sea: '#3A968F', seaL: '#56B2A9', sand: '#EAD5AA', land: '#86B48E', landD: '#6E9A76', bush: '#4E9A7E', bushD: '#2E7C74', wood: '#8C6440', woodL: '#B97E43', sail: '#F7EEDC', line: '#D8C9A6' };
const pts = (a) => a.map((p) => p.join(',')).join(' ');
const poly = (a, f, x = '') => '<polygon points="' + pts(a) + '" fill="' + f + '"' + x + '/>';

// Dodo (Spielfigur) bei x, y, Maßstab s, gespiegelt?, Bild
const dodo = (x, y, s, flip, svg) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' + svg + '</g>';
// Ratte, von der Seite, läuft nach links; k = Laufschritt 0..1
const rat = (x, y, s, k, flip) => { const b = Math.sin(k * Math.PI * 2) * 1.2; return '<g transform="translate(' + x + ' ' + (y + b * 0.4) + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' +
  '<path d="M14 -3 C22 -2 28 0 34 -4" stroke="#C9A28C" stroke-width="1.6" fill="none"/>' +
  poly([[-12, -4], [-6, -10], [6, -11], [14, -6], [14, -1], [-8, 0]], '#6E625A') + poly([[-12, -4], [-18, -2], [-12, 0], [-8, 0]], '#857870') +
  '<circle cx="-5" cy="-11" r="2.6" fill="#C9A28C"/><circle cx="-12" cy="-4.6" r="1" fill="#2C3A44"/>' +
  poly([[-6, 0], [-4 + b * 2, 3], [-2, 0]], '#C9A28C') + poly([[6, 0], [8 - b * 2, 3], [10, 0]], '#C9A28C') + '</g>'; };
// Segelschiff (Fleute um 1680), Seitenansicht, Bug links; furl 0..1 Segel gerefft
const ship = (x, y, furl, rock) => { const sh = (h) => h * (1 - 0.75 * furl);
  let s = '<g transform="translate(' + x + ' ' + y + ') rotate(' + rock + ')">';
  s += poly([[-74, -18], [64, -18], [78, -38], [60, 10], [-54, 10]], C.wood) + poly([[-70, -14], [64, -14], [60, -8], [-62, -8]], C.woodL) + poly([[-58, -6], [54, -6], [52, -3], [-54, -3]], '#E8B84E');
  s += poly([[44, -14], [76, -14], [78, -40], [48, -40]], '#6F4E31') + '<rect x="58" y="-34" width="6" height="6" fill="#FFD99A"/><rect x="55" y="-70" width="1.4" height="30" fill="#6F4E31"/>' + poly([[56, -70], [72, -66], [56, -62]], '#E9876D');   // Achterkastell
  for (const [mx, h] of [[-30, 92], [8, 104], [52, 70]]) {
    s += '<rect x="' + (mx - 1.5) + '" y="' + (-14 - h) + '" width="3" height="' + h + '" fill="' + C.wood + '"/>';
    s += poly([[mx - 22, -14 - h + 10], [mx + 20, -14 - h + 10], [mx + 18, -14 - h + 10 + sh(28)], [mx - 20, -14 - h + 10 + sh(28)]], C.sail);
    s += poly([[mx - 26, -14 - h + 50], [mx + 24, -14 - h + 50], [mx + 22, -14 - h + 50 + sh(28)], [mx - 24, -14 - h + 50 + sh(28)]], C.sail);
  }
  s += '<line x1="-70" y1="-14" x2="-104" y2="-40" stroke="' + C.wood + '" stroke-width="2.4"/>';   // Bugspriet
  s += '<path d="M-104 -40 L-30 -106 M-30 -106 L8 -118" stroke="#6F4E31" stroke-width="0.8" opacity="0.7"/>';
  return s + '</g>'; };
// Küste: Meer, Strand, Hügel mit Büschen und Palmen, Nest
// bare: fürs Spiel ohne Wolken, Wellen, Ei und Feder (die zeichnet src/film.js lebendig); 'back' nur Himmel und Meer,
// 'front' nur Strand, Hügel, Pfahl und Nest (die Wellen liegen dazwischen)
const coast = (t, later, bare) => {
  let s = bare === 'front' ? '' : '<rect x="0" y="0" width="640" height="360" fill="' + C.sky + '"/><rect x="0" y="0" width="640" height="90" fill="' + C.skyT + '" opacity="0.35"/><circle cx="520" cy="70" r="26" fill="#FFF4D6"/>';
  if (!bare) for (const [cx, cy, w] of [[120, 60, 70], [360, 44, 90], [560, 120, 60]]) s += '<ellipse cx="' + ((cx + t * 4) % 700 - 30) + '" cy="' + cy + '" rx="' + w / 2 + '" ry="' + w / 7 + '" fill="#FFF8EA"/>';
  if (bare !== 'front') s += '<rect x="0" y="210" width="640" height="150" fill="' + C.sea + '"/>';
  if (bare === 'back') return s;
  if (!bare) for (let i = 0; i < 9; i++) { const y = 222 + i * 14, o = (t * 18 + i * 37) % 80; s += '<path d="M' + (-80 + o) + ' ' + y + ' ' + Array.from({ length: 10 }, (_, k) => 'l20 -2 l20 2').join(' ') + '" stroke="' + C.seaL + '" stroke-width="1.2" fill="none" opacity="0.6"/>'; }
  s += poly([[0, 250], [120, 232], [250, 226], [330, 236], [360, 262], [300, 290], [0, 300]], C.sand);
  s += poly([[0, 240], [40, 170], [110, 150], [200, 168], [270, 212], [250, 228], [120, 232], [0, 246]], C.land);
  s += poly([[0, 240], [40, 170], [80, 160], [60, 200], [20, 244]], C.landD, ' opacity="0.6"');
  for (const [bx, by, r] of [[30, 178, 22], [70, 160, 26], [130, 156, 22], [190, 176, 20], [236, 204, 16], [10, 210, 18]]) s += '<path d="M' + (bx - r) + ' ' + by + ' l' + r * 0.4 + ' ' + (-r * 0.8) + ' l' + r * 0.8 + ' ' + (-r * 0.3) + ' l' + r * 0.8 + ' ' + r * 0.4 + ' l' + r * 0.2 + ' ' + r * 0.7 + ' z" fill="' + C.bush + '"/>';
  for (const [px, h] of [[96, 70], [160, 62]]) s += '<path d="M' + px + ' 160 q6 ' + (-h / 2) + ' 14 ' + (-h) + '" stroke="' + C.wood + '" stroke-width="3" fill="none"/>' +
    [-140, -100, -60, -20, 20].map((a) => '<path d="M' + (px + 14) + ' ' + (160 - h) + ' l' + Math.cos(a * Math.PI / 180) * 26 + ' ' + (Math.sin(a * Math.PI / 180) * 18 + 6) + '" stroke="' + C.bushD + '" stroke-width="4" stroke-linecap="round"/>').join('');
  // Pfahl am Strand (für das Tau)
  s += '<rect x="298" y="228" width="5" height="22" fill="' + C.wood + '"/>';
  // Nest
  s += '<ellipse cx="200" cy="246" rx="22" ry="6" fill="#B89A68"/><path d="M180 244 q20 8 40 0" stroke="#C9AC7A" stroke-width="2" fill="none"/>';
  if (bare) return s;
  if (!later && t < 6.3) s += '<ellipse cx="200" cy="240" rx="6" ry="7.5" fill="#F7EEDC"/>';   // unter den Ratten verschwunden, nie gezeigt, was passiert
  else s += '<path d="M226 250 q8 -6 14 -2 q-6 0 -12 4 z" fill="#7D8FA3"/>';   // nur eine Feder (grau wie ein Dodo)
  return s;
};
// Tal der Zuflucht (Hoffnung): Ausschnitt aus dem Tal-Bild des Spiels (public/art/valley.svg, Weltpunkte), um die Wiese
const VB = [-983.1, -81, 2222.2, 1250];
const valleyOpen = (inner) => '<svg x="20" y="20" width="600" height="320" viewBox="-200 250 600 320"><image href="../public/art/valley.svg" x="' + VB[0] + '" y="' + VB[1] + '" width="' + VB[2] + '" height="' + VB[3] + '"/>' + inner + '</svg>';
const heart = (x, y, s, o) => '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 4 C-8 -2 -8 -9 -3 -9 C-1 -9 0 -7 0 -6 C0 -7 1 -9 3 -9 C8 -9 8 -2 0 4 Z" fill="#E9876D" opacity="' + o + '"/>';

function scene(t, saved) {
  let s = '';
  if (t < CUT) {
    s += '<g transform="translate(230 245) scale(1.3) translate(-230 -245)">';
    s += coast(t, false);
    // Schiff: gleitet von rechts heran (1,0–3,0), schaukelt, Segel reffen
    const sx = 760 - 320 * seg(t, 1.0, 3.0), rock = Math.sin(t * 2.2) * 1.4;
    s += ship(sx, 236, seg(t, 2.6, 3.4), rock);
    if (t > 2.9 && t < 3.6) s += '<line x1="' + (sx - 40) + '" y1="226" x2="' + (sx - 40) + '" y2="' + (226 + 40 * seg(t, 2.9, 3.4)) + '" stroke="' + C.line + '" stroke-width="1"/>';   // Anker fällt
    // Tau vom Bug zum Pfahl (ab 3,3)
    const bow = [sx - 104 + 4, 236 - 38], post = [300, 230], k = seg(t, 3.3, 3.7);
    const tip = [bow[0] + (post[0] - bow[0]) * k, bow[1] + (post[1] - bow[1]) * k];
    if (t > 3.3) s += '<path d="M' + bow.join(' ') + ' Q' + ((bow[0] + tip[0]) / 2) + ' ' + (Math.max(bow[1], tip[1]) + 10) + ' ' + tip.join(' ') + '" stroke="' + C.line + '" stroke-width="1.4" fill="none"/>';
    // Dodos: picken ruhig am Nest; als die erste Ratte an Land ist (4,9), schrecken sie auf und rufen, ab 5,5 rennen sie
    // nach links davon ins Gebüsch (aus dem Bild)
    const fr = (k, n) => F[k][Math.floor(n) % F[k].length];
    const dodoAt = (x0, y0, s0, off, up) => {   // up: steigt beim Rennen schräg nach hinten (hinter dem Nest vorbei)
      if (t < 4.9) return dodo(x0, y0, s0, off > 3, fr('idle', t * 12 + off));
      if (t < 5.5) return dodo(x0, y0, s0, true, fr('call', (t - 4.9) * 16 + off));
      const r = (t - 5.5 - off * 0.02) * 130;   // rennen
      return r < 0 ? dodo(x0, y0, s0, true, fr('call', 9)) : dodo(x0 - r, y0 - r * up, s0 * (1 - Math.min(0.25, r * up / 300)), false, fr('walk', r / 4));
    };
    s += dodoAt(232, 250, 0.58, 6, 0.5) + dodoAt(176, 252, 0.62, 0, 0.1);
    // Ratten: hintereinander über das Tau (je 0,8 s), dann über den Strand zum Nest und fallen darüber her (wuseln, drehen sich)
    const AT = [[-14, -1], [11, -3], [1, 4], [-5, -7], [17, 3]];
    for (let i = 0; i < 5; i++) {
      const t0 = 3.8 + i * 0.45, a = seg(t, t0, t0 + 0.8), b = Math.min(1, (t - t0 - 0.8) / 0.75);
      if (t < t0) continue;
      const nx = 200 + AT[i][0], ny = 246 + AT[i][1];
      let x, y, flip = false;
      if (a < 1) { x = bow[0] + (post[0] - bow[0]) * a; y = bow[1] + (post[1] - bow[1]) * a + Math.sin(a * Math.PI) * 9 - 2; }
      else if (b < 1) { x = post[0] + (nx - post[0]) * b; y = post[1] + 12 + (ny - post[1] - 12) * b; }
      else { const w = t * 5 + i * 1.7; x = nx + Math.sin(w) * 4; y = ny + Math.sin(w * 1.3) * 1.5; flip = Math.cos(w) > 0; }
      s += rat(x, y, 0.75, t * 7 + i, flip);
    }
    s += '</g>';
  } else if (t < L) {
    // später: Schiff weg, Ratten weg, Dodos weg, Nest leer, nur eine Feder (langsames Heranzoomen aufs Nest)
    const z = 1.3 + 0.3 * seg(t, CUT, L);
    s += '<g transform="translate(200 246) scale(' + z + ') translate(-200 -246)">' + coast(t, true) + '</g>';
  } else {
    // Hoffnung (nur mit geretteter Art): Dodos laufen im Tal, ein Herz
    const h = t - L;
    const fr = (n) => F.walk[Math.floor(n) % 12];
    let v = dodo(170 - h * 22, 400 + h * 11, 0.8, false, fr(h * 14)) + dodo(220 - h * 22, 420 + h * 11, 0.8, false, fr(h * 14 + 5));
    v += dodo(40, 470, 0.8, true, F.idle[Math.floor(h * 12) % 24]);
    if (h > 0.6) v += heart(170 - h * 22, 340 - (h - 0.6) * 14, 1.6, Math.min(1, (h - 0.6) * 3) * (1 - seg(h, 1.9, HOPE)));
    s += valleyOpen(v);
  }
  return s;
}
// großer Bildschirm mit Rahmen; an den Schnitten kurz abblenden
function draw(t, saved) {
  const len = L + (saved ? HOPE : 0);
  const dark = Math.max(...[CUT, ...(saved ? [L] : []), len, 0].map((c) => 1 - Math.min(1, Math.abs(t - c) / 0.3)));
  let s = '<rect x="0" y="0" width="640" height="360" rx="14" fill="#2C363E"/><rect x="12" y="12" width="616" height="336" rx="10" fill="#0E1A20"/>';
  s += '<g clip-path="url(#scr)">' + scene(t, saved) + '<rect x="20" y="20" width="600" height="320" fill="#0E1A20" opacity="' + dark.toFixed(2) + '"/></g>';
  s += '<rect x="20" y="20" width="600" height="320" rx="6" fill="none" stroke="#4A5A64" stroke-width="2"/>';
  return s;
}
const scr = document.getElementById('screen'), tm = document.getElementById('time'), cb = document.getElementById('saved');
const params = new URLSearchParams(location.search);
if (params.has('saved')) cb.checked = true;
let t0 = performance.now();
cb.onchange = () => { t0 = performance.now(); };
function tick() {
  const saved = cb.checked, len = L + (saved ? HOPE : 0);
  const t = params.has('t') ? +params.get('t') : ((performance.now() - t0) / 1000) % len;
  scr.innerHTML = draw(t, saved);
  tm.textContent = t.toFixed(1) + ' / ' + len.toFixed(1) + ' s';
  if (!params.has('t')) requestAnimationFrame(tick);
}
tick();
</script></body></html>`;
// fürs Spiel (tools/build-art.cjs → art/film-*.svg, src/film.js): die festen Teile als Bilder; Wolken, Wellen, Ei, Feder,
// Tau und Herz zeichnet das Spiel selbst, die Dodos sind die Spielfiguren. Dieselben Zeichenfunktionen wie in der Vorschau.
const lib = () => {
  const code = html.slice(html.indexOf('<script>') + 8, html.indexOf('function scene('));
  return new Function(code + '; return { coast, ship, rat };')();
};
const BOX = { coast: [0, 0, 640, 360], ship: [-110, -136, 192, 150], rat: [-20, -14, 56, 18] };
const files = () => {
  const L = lib(), svg = (b, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}" width="${b[2]}" height="${b[3]}">${body}</svg>`;
  return { meta: { box: BOX }, files: [
    ['film-coastb', svg(BOX.coast, L.coast(0, false, 'back'))], ['film-coastf', svg(BOX.coast, L.coast(0, false, 'front'))],
    ['film-ship', svg(BOX.ship, L.ship(0, 0, 0, 0))], ['film-shipf', svg(BOX.ship, L.ship(0, 0, 1, 0))],
    ['film-rat0', svg(BOX.rat, L.rat(0, 0, 1, 0, false))], ['film-rat1', svg(BOX.rat, L.rat(0, 0, 1, 0.5, false))],
  ] };
};
module.exports = { files };
if (require.main !== module) return;
const out = path.join(__dirname, 'film-inseln.html');
fs.writeFileSync(out, html);

// Schlüsselbilder als ein Bild (3 × 2)
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: 1240, height: 760 } });
  const shots = [];
  for (const [t, saved] of [[2.4, 0], [4.4, 0], [5.2, 0], [5.9, 0], [7.0, 0], [11.4, 1]]) {
    await pg.goto('file:///' + out.replace(/\\/g, '/') + `?t=${t}${saved ? '&saved' : ''}`);
    shots.push((await pg.locator('#v').screenshot()).toString('base64'));
  }
  const lbl = ['2,4 s Schiff kommt', '4,4 s Ratten übers Tau', '5,2 s Dodos schrecken auf', '5,9 s Dodos rennen weg, Ratten am Nest', '7,0 s Ratten über dem Nest', '11,4 s gerettet: Dodos im Tal'];
  await pg.setViewportSize({ width: 1800, height: 700 });
  await pg.setContent(`<body style="margin:0;background:#1E262C;display:grid;grid-template-columns:repeat(3,600px);font-family:Bahnschrift,Arial;color:#C9D6DC">${shots.map((s, i) => `<div><img src="data:image/png;base64,${s}" style="width:600px;height:338px;display:block"><div style="padding:2px 8px 8px;font-size:14px">${lbl[i]}</div></div>`).join('')}</body>`);
  await pg.screenshot({ path: path.join(__dirname, 'film-inseln.png'), fullPage: true });
  await b.close(); console.log(out);
})();
