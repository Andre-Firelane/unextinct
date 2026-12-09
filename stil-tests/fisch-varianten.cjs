// Erster Fisch: Quastenflosser (plan.md 5.7, selten, wird mitgenommen und schwimmt später im großen Aquarium der Zuflucht).
// 4 Entwürfe als Standbilder, Seitenansicht, Blick nach links. Je Feld: groß, dann in Spielgröße im Aquarium neben Ivy.
// node stil-tests/fisch-varianten.cjs → stil-tests/fisch-varianten.svg (+ .png mit Playwright)
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');

const f = (n) => Number(n.toFixed(2));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');

const VARIANTS = {
  A: { label: 'Klassisch: stahlblau mit weißen Flecken, Lappenflossen, Schwanz mit drittem Lappen',
    body: '#3F6E9A', bodyD: '#2D5479', bodyL: '#5A8DB8', belly: '#6E9CC2', fin: '#355F87', fringe: '#7FA8CB', spot: '#E8EEF2',
    L: 110, H: 34, snout: 0.55, ped: 0.34, spots: 14, spotR: 2.6, eye: '#9ED6C4', eyeR: 4.2 },
  B: { label: 'Knubbel: kurz und rund, großes Auge, dicke Lappenflossen wie kleine Beinchen',
    body: '#4C7FA8', bodyD: '#36628A', bodyL: '#6C9DC4', belly: '#8DB5D4', fin: '#3D6C95', fringe: '#9BC0DC', spot: '#F1F4F6',
    L: 84, H: 40, snout: 0.8, ped: 0.38, spots: 9, spotR: 3.2, eye: '#B4E3D3', eyeR: 6.2, chunky: true },
  C: { label: 'Urzeit-Panzer: dunkles Blaugrau, große kantige Schuppenplatten, grün leuchtendes Auge',
    body: '#3A4E5E', bodyD: '#27384A', bodyL: '#566F82', belly: '#62798A', fin: '#2F4252', fringe: '#6E8798', spot: '#C9D6DD',
    L: 112, H: 33, snout: 0.5, ped: 0.32, spots: 8, spotR: 2.2, eye: '#7FE0B0', eyeR: 4.2, plates: true, glow: true },
  D: { label: 'Tiefsee: tiefblau, türkis schimmernde Flecken, lange elegante Flossen',
    body: '#25507E', bodyD: '#1A3A60', bodyL: '#3A6E9E', belly: '#4C7EAA', fin: '#2B5A88', fringe: '#62C6C9', spot: '#8FE3DC',
    L: 118, H: 30, snout: 0.45, ped: 0.3, spots: 16, spotR: 2.2, eye: '#8FE3DC', eyeR: 4, longFins: true, shimmer: true },
};

// Umriss: Kopf links (x = -L/2), Schwanzstiel bei x = L*0.36
function profile(v) {
  const L = v.L, H = v.H, top = [], bot = [];
  const N = 9;
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = -L / 2 + t * L * 0.86;
    // Form: stumpfe Schnauze, dickste Stelle bei ~35 %, dann zum Stiel hin schmal
    let h;
    if (t < 0.35) h = v.snout + (1 - v.snout) * Math.sin((t / 0.35) * Math.PI / 2);
    else h = 1 - (1 - v.ped) * Math.pow((t - 0.35) / 0.65, v.chunky ? 1.4 : 1.15);
    if (i === 0) h *= 0.75;
    top.push([x, -H / 2 * h * 1.05]);
    bot.push([x, H / 2 * h * (v.chunky ? 1.05 : 0.95)]);
  }
  return { top, bot, tailX: -L / 2 + L * 0.86 };
}

// Lappenflosse: fleischiger Stiel (Körperfarbe, geschuppt) und Fransenfächer am Ende
function lobe(x, y, ang, len, w, v, fanLen) {
  const fl = fanLen ?? len * 0.7;
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${ang})">`;
  // Fächer
  const fan = [[len - 2, -w * 0.5], [len + fl * 0.7, -w * 1.1], [len + fl, -w * 0.2], [len + fl * 0.95, w * 0.6], [len + fl * 0.6, w * 1.1], [len - 2, w * 0.5]];
  s += `<polygon points="${pts(fan)}" fill="${v.fringe}" opacity="0.9"/>`;
  for (let k = -2; k <= 2; k++) s += `<line x1="${len}" y1="${f(k * w * 0.15)}" x2="${f(len + fl * (0.88 - Math.abs(k) * 0.06))}" y2="${f(k * w * 0.42)}" stroke="${v.fin}" stroke-width="0.6" opacity="0.7"/>`;
  // Stiel
  const st = [[0, -w * 0.55], [len * 0.5, -w * 0.62], [len, -w * 0.42], [len, w * 0.42], [len * 0.5, w * 0.62], [0, w * 0.55]];
  s += `<polygon points="${pts(st)}" fill="${v.fin}"/>`;
  s += `<polygon points="${pts([[0, -w * 0.55], [len * 0.5, -w * 0.62], [len, -w * 0.42], [len * 0.5, -w * 0.05]])}" fill="${v.bodyL}" opacity="0.45"/>`;
  s += '</g>';
  return s;
}

function fish(v) {
  const { top, bot, tailX } = profile(v);
  const H = v.H, L = v.L;
  const at = (arr, t) => { const i = Math.min(arr.length - 2, Math.floor(t * (arr.length - 1))), u = t * (arr.length - 1) - i; return [arr[i][0] + (arr[i + 1][0] - arr[i][0]) * u, arr[i][1] + (arr[i + 1][1] - arr[i][1]) * u]; };
  const fl = v.longFins ? 1.35 : 1;
  let s = '';
  // Schwanzflosse: oberer + unterer Lappen, kleiner Mittellappen (typisch Quastenflosser)
  const pw = H * v.ped * 0.5, tx = tailX;
  const tl = L * 0.2 * (v.chunky ? 0.95 : 1) * (v.longFins ? 1.15 : 1);
  s += `<polygon points="${pts([[tx - 4, -pw], [tx + tl * 0.55, -pw - H * 0.5], [tx + tl * 0.8, -pw - H * 0.42], [tx + tl * 0.42, -2], [tx + tl * 0.8, pw + H * 0.42], [tx + tl * 0.55, pw + H * 0.5], [tx - 4, pw]])}" fill="${v.fin}"/>`;
  s += `<polygon points="${pts([[tx + 2, -pw * 0.8], [tx + tl * 0.55, -pw - H * 0.48], [tx + tl * 0.5, -pw]])}" fill="${v.bodyL}" opacity="0.4"/>`;
  // Mittellappen: Stiel + kleiner Pinsel
  s += `<polygon points="${pts([[tx - 2, -2.2], [tx + tl * 0.75, -1.6], [tx + tl * 0.75, 1.6], [tx - 2, 2.2]])}" fill="${v.body}"/>`;
  s += `<polygon points="${pts([[tx + tl * 0.72, -1.8], [tx + tl * 1.02, -4.5], [tx + tl * 1.08, 0], [tx + tl * 1.02, 4.5], [tx + tl * 0.72, 1.8]])}" fill="${v.fringe}"/>`;
  // Flossen hinter dem Körper: 2. Rückenflosse + Afterflosse (gelappt), Bauchflosse (gelappt)
  const [d2x, d2y] = at(top, 0.66), [a2x, a2y] = at(bot, 0.66), [px, py] = at(bot, 0.44);
  s += lobe(d2x - 3, d2y + 2, -38, H * 0.32 * fl, H * 0.2, v);
  s += lobe(a2x - 3, a2y - 2, 38, H * 0.32 * fl, H * 0.2, v);
  s += lobe(px - 2, py - 2, 48, H * 0.34 * fl, H * 0.2, v);
  // 1. Rückenflosse: Stachelfächer (nicht gelappt)
  const [d1x, d1y] = at(top, 0.42);
  const d1h = H * 0.42 * fl;
  s += `<polygon points="${pts([[d1x - 7, d1y + 2], [d1x - 3, d1y - d1h], [d1x + 3, d1y - d1h * 0.92], [d1x + 8, d1y - d1h * 0.55], [d1x + 10, d1y + 2]])}" fill="${v.fin}"/>`;
  for (let k = 0; k < 4; k++) s += `<line x1="${f(d1x - 5 + k * 4)}" y1="${f(d1y + 1)}" x2="${f(d1x - 3 + k * 4)}" y2="${f(d1y - d1h * (1 - k * 0.14))}" stroke="${v.fringe}" stroke-width="0.9" opacity="0.7"/>`;
  // Körper
  // Schnauze: rund nach vorn, leicht überstehende Oberseite
  const [nx, nyT] = top[0], [, nyB] = bot[0], nm = (nyT + nyB) / 2;
  const nose = [[nx - L * 0.025, nyB * 0.8], [nx - L * 0.06, nm + H * 0.06], [nx - L * 0.07, nm - H * 0.04], [nx - L * 0.045, nyT * 0.75]];
  const outline = [...top, [tailX, -pw], [tailX, pw], ...bot.slice().reverse(), ...nose];
  s += `<polygon points="${pts(outline)}" fill="${v.body}"/>`;
  s += `<polygon points="${pts([top[0], [nx - L * 0.045, nyT * 0.75], [nx - L * 0.07, nm - H * 0.04], [nx - L * 0.02, nm - H * 0.06]])}" fill="${v.bodyL}" opacity="0.35"/>`;
  // Bauch heller, Rücken dunkler (kantige Flächen)
  const mid = top.map((p, i) => [p[0], (p[1] + bot[i][1]) / 2 + H * 0.08]);
  s += `<polygon points="${pts([...mid, [tailX, pw * 0.3], [tailX, pw], ...bot.slice().reverse()])}" fill="${v.belly}" opacity="0.55"/>`;
  const up = top.map((p, i) => [p[0], p[1] * 0.55 + mid[i][1] * 0.45 - H * 0.05]);
  s += `<polygon points="${pts([...top, [tailX, -pw], [tailX, -pw * 0.4], ...up.slice().reverse()])}" fill="${v.bodyD}" opacity="0.5"/>`;
  s += `<polygon points="${pts([top[1], top[2], top[3], [top[3][0], top[3][1] + H * 0.12], [top[1][0], top[1][1] + H * 0.1]])}" fill="${v.bodyL}" opacity="0.45"/>`;
  // Schuppen: Rautengitter oder große Platten
  const x0 = -L / 2 + L * 0.22, x1 = tailX - 4;
  const step = v.plates ? 9 : 5.5;
  let sc = '';
  for (let x = x0; x < x1; x += step) {
    for (let y = -H / 2; y < H / 2; y += step * 0.9) {
      const o = (Math.round((x - x0) / step) % 2) * step * 0.45;
      const cy = y + o;
      if (v.plates) sc += `<polygon points="${pts([[x, cy], [x + step * 0.5, cy - step * 0.42], [x + step, cy], [x + step * 0.5, cy + step * 0.42]])}" fill="${(Math.round(x * 3 + cy) % 3) ? v.bodyL : v.bodyD}" opacity="0.35" stroke="${v.bodyD}" stroke-width="0.5"/>`;
      else sc += `<path d="M${f(x)} ${f(cy - step * 0.4)} Q${f(x + step * 0.55)} ${f(cy)} ${f(x)} ${f(cy + step * 0.4)}" fill="none" stroke="${v.bodyD}" stroke-width="0.5" opacity="0.4"/>`;
    }
  }
  const clipId = 'cl' + Math.random().toString(36).slice(2, 7);
  s += `<clipPath id="${clipId}"><polygon points="${pts(outline)}"/></clipPath><g clip-path="url(#${clipId})">${sc}`;
  // Flecken (unregelmäßig, kantig)
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < v.spots; i++) {
    const t = 0.12 + rnd() * 0.8, [ux, uy] = at(top, t), [, by] = at(bot, t);
    const y = uy + (by - uy) * (0.1 + rnd() * 0.8), r = v.spotR * (0.7 + rnd() * 0.7);
    const n = 5 + Math.floor(rnd() * 2), sp = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + rnd(); sp.push([ux + Math.cos(a) * r * (0.7 + rnd() * 0.5) * 1.3, y + Math.sin(a) * r * (0.7 + rnd() * 0.5)]); }
    if (v.shimmer) s += `<polygon points="${pts(sp)}" fill="${v.spot}" opacity="0.35" transform="translate(${f(ux)} ${f(y)}) scale(1.7) translate(${f(-ux)} ${f(-y)})"/>`;
    s += `<polygon points="${pts(sp)}" fill="${v.spot}" opacity="${v.shimmer ? 0.95 : 0.85}"/>`;
  }
  s += '</g>';
  // Kiemendeckel (kantige Linie)
  const [gx, gy] = at(top, 0.22), [, gb] = at(bot, 0.22);
  s += `<polyline points="${pts([[gx - 2, gy + 3], [gx + 2, gy + (gb - gy) * 0.4], [gx, gb - 3]])}" fill="none" stroke="${v.bodyD}" stroke-width="1.3" stroke-linejoin="round"/>`;
  // Brustflosse (gelappt, auf dem Körper)
  s += lobe(gx + 3, gy + (gb - gy) * 0.62, 32, H * 0.3 * fl, H * 0.19, v);
  // Maul
  const [sx, sy] = top[0], [, sb] = bot[0];
  const my = sy + (sb - sy) * 0.62;
  s += `<polyline points="${pts([[sx - L * 0.055, my], [sx + L * 0.08, my + 1.5]])}" fill="none" stroke="${v.bodyD}" stroke-width="1.1" stroke-linecap="round"/>`;
  // Auge
  const ex = sx + L * 0.085 + (v.chunky ? 2 : 0), ey = sy + (sb - sy) * 0.36, er = v.eyeR;
  if (v.glow) s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er * 1.7)}" fill="${v.eye}" opacity="0.25"/>`;
  s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 0.9)}" fill="${v.bodyD}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${v.eye}"/>`;
  s += `<circle cx="${f(ex - er * 0.15)}" cy="${f(ey)}" r="${f(er * 0.58)}" fill="${C.ink}"/><circle cx="${f(ex - er * 0.38)}" cy="${f(ey - er * 0.35)}" r="${f(er * 0.24)}" fill="#FFFFFF"/>`;
  return s;
}

// Aquarium-Ausschnitt in Spielgröße: Wasser, Sand, Steine, Ivy davor
function aquarium(x, y, w, h, v) {
  let s = `<g transform="translate(${x} ${y})">`;
  s += `<defs><linearGradient id="aq${x}${y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FA9C4"/><stop offset="1" stop-color="#2E6F8E"/></linearGradient></defs>`;
  s += `<rect width="${w}" height="${h}" rx="6" fill="url(#aq${x}${y})"/>`;
  for (let k = 0; k < 4; k++) s += `<polygon points="${pts([[30 + k * 55, 0], [52 + k * 55, 0], [12 + k * 55 + 40, h * 0.8], [k * 55 + 26, h * 0.8]])}" fill="#FFFFFF" opacity="0.06"/>`;
  s += `<polygon points="${pts([[0, h - 22], [w * 0.3, h - 28], [w * 0.6, h - 24], [w, h - 30], [w, h], [0, h]])}" fill="#D9C79E"/>`;
  s += `<polygon points="${pts([[w * 0.68, h - 26], [w * 0.74, h - 58], [w * 0.84, h - 66], [w * 0.92, h - 40], [w * 0.95, h - 29]])}" fill="#5E6B70"/><polygon points="${pts([[w * 0.74, h - 58], [w * 0.84, h - 66], [w * 0.8, h - 44]])}" fill="#7A878C"/>`;
  s += `<polygon points="${pts([[w * 0.06, h - 24], [w * 0.1, h - 44], [w * 0.18, h - 40], [w * 0.2, h - 25]])}" fill="#6A777C"/>`;
  for (const sx of [w * 0.12, w * 0.6]) s += `<path d="M${f(sx)} ${h - 24} q-6 -18 2 -34 q-8 16 -2 34 M${f(sx + 6)} ${h - 25} q6 -14 -1 -28" stroke="#4E8A5A" stroke-width="3" fill="none"/>`;
  s += `<g transform="translate(${w * 0.42} ${h * 0.42}) scale(0.75)">${fish(v)}</g>`;
  for (const [bx, by, br] of [[w * 0.2, h * 0.3, 2], [w * 0.22, h * 0.22, 1.4], [w * 0.88, h * 0.25, 1.8]]) s += `<circle cx="${f(bx)}" cy="${f(by)}" r="${br}" fill="none" stroke="#FFFFFF" stroke-width="0.8" opacity="0.6"/>`;
  s += `<rect width="${w}" height="${h}" rx="6" fill="none" stroke="#9FB4BC" stroke-width="5"/>`;
  s += '</g>';
  return s;
}

if (require.main === module) {
const PW = 560, PH = 440, ids = Object.keys(VARIANTS);
let body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#E8E2D4"/>`;
ids.forEach((id, i) => {
  const v = VARIANTS[id], x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/>`;
  body += `<text x="${x0 + 20}" y="${y0 + 34}" font-family="Bahnschrift, sans-serif" font-size="22" font-weight="bold" fill="${C.ink}">${id}</text>`;
  body += `<text x="${x0 + 48}" y="${y0 + 33}" font-family="Bahnschrift, sans-serif" font-size="13" fill="${C.ink}">${v.label}</text>`;
  body += `<g transform="translate(${x0 + 260} ${y0 + 150}) scale(2.9)">${fish(v)}</g>`;
  // Spielgröße: Aquarium-Scheibe, Ivy steht davor
  body += aquarium(x0 + 120, y0 + 270, 300, 140, v);
  body += `<line x1="${x0 + 100}" y1="${y0 + 416}" x2="${x0 + 440}" y2="${y0 + 416}" stroke="#CFC5B0" stroke-width="2"/>`;
  body += `<g transform="translate(${x0 + 460} ${y0 + 416}) scale(0.8)">${girl.idle(0)}</g>`;
});
const out = path.join(__dirname, 'fisch-varianten.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
console.log(out);
}
module.exports = { fish, VARIANTS };
