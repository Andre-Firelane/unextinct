// Entwurf Ankunft nach dem Zeitsprung (Andre 15. Dezember 2026): Beim Herauskommen nicht dasselbe Bild wie beim
// Hineinspringen, sondern vorn groß eine Nahaufnahme des Bioms mit einem Tier (wie die Biomwahl), hinten im Himmel
// öffnet sich der Zeitriss und die Arche bricht heraus. Ort und Zeit stehen schon da, bevor der Riss aufgeht.
// Der Himmel hellt um den Riss stark auf (Lesbarkeit). Das Tier reagiert: Dodo pickt, schaut hoch, kreischt, rennt weg;
// Mammut grast, trompetet, wenn der Riss aufgeht, stemmt sich, als die Arche durchkommt, zieht weiter.
// Zwei Bildaufbauten je Biom: A = Tier rechts, Riss links oben, Arche fliegt übers Bild nach rechts;
//                               B = Tier ganz nah links (angeschnitten), Riss mittig rechts, Schrift unten rechts.
// node stil-tests/ankunft.cjs → stil-tests/ankunft-<biom>-<A|B>.svg (PNG mit Chrome, siehe unten)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const DODO = require('./dodo.cjs');
const MAM = require('./mammoth.cjs');

const W = 1600, H = 900;
const f = (n) => Number(n.toFixed(1));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const FONT = 'Bahnschrift, Barlow, Segoe UI, sans-serif';
const INK = '#2C3A44';

// Zeitriss wie im Sprung (src/scenes/JumpScene.js): 4 Arme aus Wolkenbuckeln, außen weiß, innen lila/türkis, Mitte golden
const TONES = [['#FFFFFF', '#D5E0E8'], ['#E9E3F7', '#C9BCE6'], ['#C9BCE6', '#9F8FD1'], ['#A9E3DC', '#6FBFB6'], ['#FFE7A0', '#F2C14E']];
function rift(cx, cy, size, open, spin) {
  if (open <= 0) return '';
  const S = size * (0.4 + 0.6 * open);
  let s = `<circle cx="${cx}" cy="${cy}" r="${f(900 * size * open)}" fill="url(#riftLight)" opacity="${f(open)}"/>`;
  for (const [r, col, a] of [[1, '#8E7CC3', 0.18], [0.75, '#8E7CC3', 0.22], [0.5, '#F2C14E', 0.3], [0.3, '#FFE7A0', 0.5], [0.15, '#FFF4D0', 0.8]])
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${f(420 * r * S)}" ry="${f(300 * r * S)}" fill="${col}" opacity="${f(a * open)}"/>`;
  const puffs = [];
  for (let arm = 0; arm < 4; arm++) for (let k = 0; k < 24; k++) {
    const q = k / 24, sc = 1.5 - q * 1.1, ang = arm * Math.PI / 2 + q * 4.2 + spin, r = 470 * (1 - q) + 40;
    const x = cx + Math.cos(ang) * r * S, y = cy + Math.sin(ang) * r * 0.66 * S, tone = TONES[Math.min(4, Math.floor(q * 5))];
    puffs.push({ sc, g: `<g transform="translate(${f(x)} ${f(y)}) rotate(${f((ang + Math.PI / 2) * 180 / Math.PI)}) scale(${f(sc * S)})" opacity="${f(open)}">` +
      `<ellipse cx="0" cy="6" rx="64" ry="26" fill="${tone[1]}"/><ellipse cx="-4" cy="-2" rx="54" ry="20" fill="${tone[0]}"/></g>` });
  }
  puffs.sort((a, b) => b.sc - a.sc).forEach((p) => { s += p.g; });
  return s;
}
// Arche von der Seite (public/art/ark-side.svg, Bug rechts), Mittelpunkt x/y
const ark = (x, y, k, rot, winter, alpha = 1) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(k)})" opacity="${alpha}"><image href="../public/art/${winter ? 'ark-sidew' : 'ark-side'}.svg" x="-285" y="-165" width="570" height="330"/></g>`;
const streaks = (x, y, k, a) => [[-40, 320], [10, 420], [60, 300], [110, 260]].map(([dy, len]) => {
  const x0 = x - 300 * k, y0 = y + dy * 2 * k;
  return `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x0 - len * k * 1.6)}" y2="${f(y0 - len * 0.18 * k * 1.6)}" stroke="#FFFFFF" stroke-width="${f(10 * k)}" stroke-linecap="round" opacity="${a}"/>`;
}).join('');

// Ort und Zeit wie im Sprung: klein der Ort, groß die Zeit, Buchstabe für Buchstabe
function words(place, year, n, right) {
  const p = place.slice(0, n), y = year.slice(0, Math.max(0, n - place.length - 2));
  const x = right ? W - 80 : 80, anchor = right ? 'end' : 'start';
  return `<text x="${x + (right ? -2 : 2)}" y="${H - 140}" font-family="${FONT}" font-size="30" letter-spacing="2" fill="${INK}" text-anchor="${anchor}">${p}</text>` +
    `<text x="${x}" y="${H - 70}" font-family="${FONT}" font-size="64" font-weight="700" letter-spacing="4" fill="${INK}" text-anchor="${anchor}">${y}</text>`;
}
const tuft = (x, y, s, c1, c2) => {
  let o = '';
  for (let i = -3; i <= 3; i++) {
    const tx = x + i * 3 * s, h = (10 + (3 - Math.abs(i)) * 5) * s, lean = i * 2.2 * s;
    o += poly([[tx - 2 * s, y], [tx + lean, y - h], [tx + 2 * s, y]], i % 2 ? c1 : c2);
  }
  return o;
};
const sky = (id, top, mid, bot) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`;

// ---------------- Inseln: Strand, Meer, Vulkaninsel am Horizont, Palme ----------------
function palm(x0, y0, k, lean) {
  let s = '';
  const trunk = [];
  for (let i = 0; i <= 9; i++) { const t = i / 9; trunk.push([x0 + t * lean * k + Math.sin(t * 2.4) * 30 * k, y0 - t * 560 * k]); }
  trunk.forEach(([x, y], i) => { if (i) { const [px, py] = trunk[i - 1], w0 = (20 - i) * k, w1 = (19 - i) * k; s += poly([[px - w0, py], [x - w1, y], [x + w1, y], [px + w0, py]], i % 2 ? '#8C6440' : '#A27650'); } });
  const [cx, cy] = trunk[9];
  [[-160, 150], [-120, 190], [-70, 160], [-20, 180], [30, 150], [80, 130], [120, 110], [200, 140]].forEach(([ang, len], i) => {
    const a = (ang - 10) * Math.PI / 180, ex = cx + Math.cos(a) * len * k, ey = cy - Math.sin(a) * len * 0.6 * k + len * 0.35 * k;
    const mx = (cx + ex) / 2, my = (cy + ey) / 2 - 36 * k;
    s += poly([[cx, cy], [mx - 16 * k, my - 12 * k], [ex, ey], [mx + 12 * k, my + 16 * k]], i % 2 ? '#3B7350' : '#4E8F5E');
  });
  s += `<circle cx="${f(cx - 8 * k)}" cy="${f(cy + 16 * k)}" r="${f(13 * k)}" fill="#6F4E31"/><circle cx="${f(cx + 14 * k)}" cy="${f(cy + 20 * k)}" r="${f(12 * k)}" fill="#6F4E31"/>`;
  return s;
}
function islandBack(v) {
  seed = 7;
  const hz = 470;
  let s = `<rect width="${W}" height="${H}" fill="url(#skyPast)"/>`;
  s += `<circle cx="${v === 'A' ? 1320 : 260}" cy="170" r="70" fill="#FFF4D6" opacity="0.9"/>`;
  for (const [x, y, k] of [[180, 120, 1.4], [760, 80, 1], [1240, 300, 1.2], [560, 330, 0.8]])
    s += poly([[x, y], [x + 40 * k, y - 26 * k], [x + 90 * k, y - 20 * k], [x + 120 * k, y - 40 * k], [x + 180 * k, y - 24 * k], [x + 220 * k, y]], '#FFF7EA', ' opacity="0.9"');
  // Vulkaninsel am Horizont
  const vx = v === 'A' ? 980 : 200;
  s += poly([[vx - 260, hz], [vx - 120, hz - 90], [vx - 30, hz - 150], [vx + 20, hz - 150], [vx + 110, hz - 90], [vx + 330, hz]], '#4E8F5E');
  s += poly([[vx + 5, hz - 150], [vx + 20, hz - 150], [vx + 110, hz - 90], [vx + 330, hz], [vx + 120, hz]], '#3B7350');
  // Meer
  s += `<rect y="${hz - 2}" width="${W}" height="190" fill="#3FB3AC"/><rect y="${hz - 2}" width="${W}" height="34" fill="#5CC6BC"/>`;
  for (let i = 0; i < 22; i++) s += `<rect x="${f(rnd() * W)}" y="${f(hz + 44 + rnd() * 120)}" width="${f(30 + rnd() * 60)}" height="4" fill="#8FDCD0"/>`;
  // Strand mit Schaumkante
  s += poly([[0, 650], [300, 636], [700, 648], [1100, 630], [1600, 646], [1600, H], [0, H]], '#FFFFFF');
  s += poly([[0, 662], [300, 648], [700, 660], [1100, 642], [1600, 658], [1600, H], [0, H]], '#F2E2BE');
  s += poly([[0, 800], [500, 786], [1000, 806], [1600, 790], [1600, H], [0, H]], '#E6D0A4');
  return s;
}
function islandFront(v) {
  let s = '';
  if (v === 'A') s += palm(1560, 930, 1.05, -150) + tuft(30, 895, 3, '#6AA873', '#4E8F5E') + tuft(1380, 720, 2, '#6AA873', '#4E8F5E');
  else s += palm(1500, 930, 0.95, -120) + tuft(760, 760, 2.2, '#6AA873', '#4E8F5E');
  return s;
}

// ---------------- Eiszeit: Steppe, Gletscher, Nebel am Horizont, Schnee ----------------
function iceBack(v) {
  seed = 19;
  const hz = 500;
  let s = `<rect width="${W}" height="${H}" fill="url(#skyIce)"/>`;
  s += `<circle cx="${v === 'A' ? 1300 : 240}" cy="160" r="60" fill="#FFFFFF" opacity="0.55"/>`;
  // Berge und Gletscher
  s += poly([[0, hz], [120, 360], [220, 410], [380, 280], [520, 400], [640, 350], [800, hz - 40], [980, 330], [1120, 380], [1300, 260], [1460, 360], [1600, 320], [1600, hz], [0, hz]], '#A9C0CE');
  s += poly([[380, 280], [420, 330], [392, 322], [364, 350], [350, 318]], '#F4F8FA') + poly([[1300, 260], [1340, 312], [1306, 302], [1278, 330], [1264, 300]], '#F4F8FA');
  s += poly([[900, hz], [1060, 400], [1300, 360], [1600, 380], [1600, hz]], '#EAF3F7') + poly([[1060, 400], [1110, 420], [1090, hz], [1030, hz]], '#BFD6E2') + poly([[1380, 372], [1420, 386], [1410, hz], [1370, hz]], '#BFD6E2');
  // Nebelband am Horizont
  s += `<rect y="${hz - 60}" width="${W}" height="110" fill="#FFFFFF" opacity="0.45"/>`;
  // Steppe
  s += poly([[0, hz], [1600, hz - 6], [1600, H], [0, H]], '#D9C48A');
  s += poly([[0, 640], [700, 620], [1600, 650], [1600, H], [0, H]], '#CBB173');
  s += poly([[60, 560], [260, 548], [340, 566], [180, 576]], '#F4F8FA') + poly([[1100, 590], [1340, 578], [1420, 598], [1220, 610]], '#F4F8FA');
  s += poly([[0, 850], [300, 826], [640, 850], [620, H], [0, H]], '#F4F8FA');
  return s;
}
function iceFront(v, noSnow) {
  let s = '';
  s += v === 'A' ? tuft(120, 780, 3, '#B49A5C', '#E0CB8F') + tuft(1500, 860, 3.4, '#B49A5C', '#E0CB8F') + tuft(640, 640, 1.6, '#B49A5C', '#E0CB8F')
    : tuft(780, 898, 3, '#B49A5C', '#E0CB8F') + tuft(900, 680, 1.8, '#B49A5C', '#E0CB8F');
  if (noSnow) return s;   // im Spiel fallen die Flocken (src/scenes/JumpScene.js)
  seed = 31;
  for (let i = 0; i < 70; i++) s += `<circle cx="${f(rnd() * W)}" cy="${f(rnd() * H)}" r="${f(2 + rnd() * 4)}" fill="#FFFFFF" opacity="${f(0.6 + rnd() * 0.4)}"/>`;
  return s;
}

// ---------------- Tiere ----------------
const at = (x, y, k, flip, svg) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(flip ? -k : k)} ${f(k)})">${svg}</g>`;
function dodoUp() {
  // call() bei p klein: Kopf hoch, Schnabel noch fast zu
  return DODO.call(0.08);
}
const fruit = (x, y, k) => `<ellipse cx="${x}" cy="${y + 4 * k}" rx="${f(16 * k)}" ry="${f(5 * k)}" fill="${INK}" opacity="0.15"/><circle cx="${x}" cy="${y - 8 * k}" r="${f(11 * k)}" fill="#E9876D"/><circle cx="${f(x - 3 * k)}" cy="${f(y - 11 * k)}" r="${f(3.5 * k)}" fill="#F6B39E"/><path d="M${x} ${f(y - 19 * k)} l${f(5 * k)} ${f(-6 * k)}" stroke="#3B7350" stroke-width="${f(3 * k)}"/>`;

// ---------------- Ablauf ----------------
// je Biom und Aufbau: Tierposition, Riss, Arche-Weg. Schlüsselbilder 1–4.
const SET = {
  inseln: {
    place: 'Mauritius', year: '1681', winter: false, back: islandBack, front: islandFront,
    A: { rift: [430, 230, 0.42], animal: [1060, 830, 6.2], flip: false, ark3: [560, 250, 0.42, -8], ark4: [930, 300, 0.62, 4], right: false },
    B: { rift: [1080, 250, 0.4], animal: [400, 960, 10.5], flip: true, ark3: [1180, 270, 0.4, -8], ark4: [1380, 330, 0.68, 5], right: true },
    beats: [
      { t: '0–1,5 s', what: 'Der Dodo pickt an einer Frucht. Ort und Zeit erscheinen.', n: 6, open: 0, animal: () => DODO.eat(0.22), fruit: true },
      { t: '1,5–2,5 s', what: 'Der Riss öffnet sich, der Himmel hellt auf. Der Dodo hebt den Kopf.', n: 99, open: 0.75, animal: dodoUp, fruit: true },
      { t: '2,5–3,5 s', what: 'Die Arche bricht heraus. Der Dodo kreischt, Flügel hoch.', n: 99, open: 1, ark: 3, animal: () => DODO.call(0.45), fruit: true },
      { t: '3,5–5 s', what: 'Der Dodo rennt davon, die Arche gleitet weiter, der Riss schließt sich.', n: 99, open: 0.25, ark: 4, animal: () => DODO.walk(0.3), run: true, fruit: true },
    ],
  },
  eiszeit: {
    place: 'Mammutsteppe', year: 'vor 15.000 Jahren', winter: true, back: iceBack, front: iceFront,
    A: { rift: [420, 220, 0.42], animal: [1080, 850, 2.55], flip: false, ark3: [550, 240, 0.42, -8], ark4: [900, 280, 0.6, 4], right: false },
    B: { rift: [1100, 240, 0.4], animal: [470, 940, 3.9], flip: true, ark3: [1200, 260, 0.4, -8], ark4: [1390, 320, 0.66, 5], right: true },
    beats: [
      { t: '0–1,5 s', what: 'Das Mammut grast. Ort und Zeit erscheinen.', n: 9, open: 0, animal: () => MAM.graze(0.3) },
      { t: '1,5–2,5 s', what: 'Der Riss öffnet sich, der Himmel hellt auf. Das Mammut trompetet.', n: 99, open: 0.75, animal: () => MAM.trumpet(0.5) },
      { t: '2,5–3,5 s', what: 'Die Arche bricht heraus. Das Mammut stemmt sich, Kopf gesenkt.', n: 99, open: 1, ark: 3, animal: () => MAM.defend(0.3) },
      { t: '3,5–5 s', what: 'Das Mammut stapft davon, die Arche gleitet weiter, der Riss schließt sich.', n: 99, open: 0.25, ark: 4, animal: () => MAM.walk(0.3), run: true },
    ],
  },
};

function frame(bio, v, i) {
  const S = SET[bio], L = S[v], b = S.beats[i];
  let s = S.back(v);
  const [rx, ry, rs] = L.rift;
  s += rift(rx, ry, rs, b.open, i * 0.9);
  if (b.open > 0) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.12 * b.open)}"/>`;   // ganzer Himmel etwas heller
  if (b.ark === 3) { const [x, y, k, r] = L.ark3; s += `<circle cx="${rx}" cy="${ry}" r="120" fill="#FFFFFF" opacity="0.55"/>` + streaks(x, y, k, 0.7) + ark(x, y, k, r, S.winter); }
  if (b.ark === 4) { const [x, y, k, r] = L.ark4; s += streaks(x, y, k, 0.35) + ark(x, y, k, r, S.winter); }
  // Tier: beim Weglaufen ein Stück weiter, vom Riss weg (A nach rechts, B nach links), angeschnitten
  let [ax, ay, ak] = L.animal, flip = L.flip;
  if (b.run) { ax += (v === 'A' ? 330 : -260); flip = !flip; }
  if (b.fruit && !b.run) s += fruit(ax + (flip ? 1 : -1) * 34 * ak, ay + 6, ak * 0.32);
  if (b.fruit && b.run) s += fruit(L.animal[0] + (L.flip ? 1 : -1) * 34 * ak, ay + 6, ak * 0.32);
  s += at(ax, ay, ak, flip, b.animal());
  s += S.front(v);
  s += words(S.place, S.year, b.n, L.right);
  return s;
}

function sheet(bio, v) {
  const S = SET[bio], k = 0.5, fw = W * k, fh = H * k, gap = 34, top = 90, lab = 64;
  let s = `<rect width="${2 * fw + 3 * gap}" height="${top + 2 * (fh + lab) + gap}" fill="#26323B"/>`;
  const title = `Ankunft ${bio === 'inseln' ? 'Inseln' : 'Eiszeit'} · Aufbau ${v}: ${v === 'A' ? 'Tier rechts, Riss links oben, Schrift unten links' : 'Tier ganz nah links (angeschnitten), Riss rechts, Schrift unten rechts'}`;
  s += `<text x="${gap}" y="56" font-family="${FONT}" font-size="30" font-weight="700" fill="#F2F5F8">${title}</text>`;
  S.beats.forEach((b, i) => {
    const x = gap + (i % 2) * (fw + gap), y = top + Math.floor(i / 2) * (fh + lab);
    s += `<clipPath id="fc${i}"><rect width="${W}" height="${H}"/></clipPath>`;
    s += `<g transform="translate(${x} ${y}) scale(${k})"><g clip-path="url(#fc${i})">${frame(bio, v, i)}</g></g>`;
    s += `<text x="${x}" y="${y + fh + 30}" font-family="${FONT}" font-size="19" font-weight="700" fill="#F2C14E">${i + 1} · ${b.t}</text>`;
    s += `<text x="${x + 130}" y="${y + fh + 30}" font-family="${FONT}" font-size="17" fill="#C9D6DC">${b.what}</text>`;
  });
  const w = 2 * fw + 3 * gap, h = top + 2 * (fh + lab) + gap;
  const defs = `${DEFS}${sky('skyPast', '#4FBDD3', '#BFE4DF', '#F8D7AA')}${sky('skyIce', '#6FA8CC', '#C9DEEA', '#EEF3F6')}
<radialGradient id="riftLight"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.85"/><stop offset="0.45" stop-color="#FFF8EA" stop-opacity="0.4"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`;
  const name = `ankunft-${bio}-${v}`;
  fs.writeFileSync(path.join(__dirname, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${s}</svg>`);
  console.log(name, w, h);
}

if (require.main === module) for (const bio of ['inseln', 'eiszeit']) for (const v of ['A', 'B']) sheet(bio, v);

// ---------------- fürs Spiel (tools/build-art.cjs, src/scenes/JumpScene.js) ----------------
// Gewählt (Andre 15. Dezember 2026): Inseln Aufbau A, Eiszeit Aufbau B. Je Biom Hintergrund (mit Himmel) und Vordergrund
// als 1600 × 900, das Tier als eigene Bögen je Bewegung (in Bildeinheiten, schon auf Nahaufnahme-Größe, gespiegelt wo nötig).
// meta.arrive[biom]: Lage von Tier, Riss, Arche und Schrift; groups: Bögen (N, C, CW, CH, FX, FY).
const STILL = { u: 0, lift: 0, tilt: 0 };
const dodoHead = (r) => DODO.pose({ bob: 0, roll: 0, near: STILL, far: STILL, head: [0, 0], headRot: r, beakOpen: 0, tail: 3, wing: -2, blink: false });
const GAME = {
  islands: { set: 'inseln', v: 'A', box: [-42, -84, 96, 94],
    groups: {
      eat: { n: 8, fn: (p) => DODO.eat(p) },
      up: { n: 4, fn: (p) => dodoHead(4 + p * 16) },                        // hebt den Kopf zum Riss
      call: { n: 10, fn: (p) => DODO.call(0.1 + p * 0.8) },                 // kreischt
      walk: { n: 8, flip: true, fn: (p) => DODO.walk(p) },                  // rennt nach rechts davon
    } },
  iceage: { set: 'eiszeit', v: 'B', box: [-200, -215, 290, 236],   // unten Platz für den Schatten (sonst ragt er ins Bild darunter)
    groups: {
      graze: { n: 8, flip: true, fn: (p) => MAM.graze(p) },
      trumpet: { n: 6, flip: true, fn: (p) => MAM.trumpet(0.05 + p * 0.9) },
      defend: { n: 4, flip: true, fn: (p) => MAM.defend(p) },
      walk: { n: 8, fn: (p) => MAM.walk(p) },                               // dreht um und stapft nach links davon
    } },
};
function files() {
  const out = [], meta = {};
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="${Math.ceil(w)}" height="${Math.ceil(h)}"><defs>${DEFS}${sky('skyPast', '#4FBDD3', '#BFE4DF', '#F8D7AA')}${sky('skyIce', '#6FA8CC', '#C9DEEA', '#EEF3F6')}</defs>${body}</svg>`;
  for (const [id, g] of Object.entries(GAME)) {
    const S = SET[g.set], L = S[g.v], [ax, ay, k] = L.animal;
    let back = S.back(g.v);
    if (g.set === 'inseln') back += fruit(ax + (L.flip ? 1 : -1) * 27 * k, ay + 6, k * 0.32);
    out.push([`arrive-${id}-back`, svg(W, H, back)]);
    out.push([`arrive-${id}-front`, svg(W, H, g.set === 'eiszeit' ? iceFront(g.v, true) : S.front(g.v))]);
    const groups = {};
    for (const [name, gr] of Object.entries(g.groups)) {
      const fl = !!gr.flip;   // gespiegelt: Blick nach rechts
      const [x0, y0, bw, bh] = g.box, bx0 = fl ? -(x0 + bw) : x0;
      const CW = Math.ceil(bw * k), CH = Math.ceil(bh * k), FX = -bx0 * k, FY = -y0 * k, C = Math.min(gr.n, Math.max(1, Math.floor(7600 / (CW * 1.3))));
      let body = '';
      for (let i = 0; i < gr.n; i++) body += `<g transform="translate(${f((i % C) * CW + FX)} ${f(Math.floor(i / C) * CH + FY)}) scale(${fl ? -k : k} ${k})">${gr.fn(i / gr.n)}</g>`;
      out.push([`arrive-${id}-${name}`, svg(C * CW, Math.ceil(gr.n / C) * CH, body)]);
      groups[name] = { N: gr.n, C, CW, CH, FX: f(FX), FY: f(FY) };
    }
    meta[id] = { animal: [ax, ay], rift: L.rift, ark3: L.ark3, ark4: L.ark4, right: L.right, groups };
  }
  return { files: out, meta };
}
module.exports = { files };
