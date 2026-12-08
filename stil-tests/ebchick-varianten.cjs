// Küken des Elefantenvogels (plan.md 4.8, ab dem 2. Fang: Ei → Küken, bis zu 4). 4 Entwürfe als Standbilder, Blick nach links.
// Je Feld: groß, dann in Spielgröße neben dem Elefantenvogel und Ivy.
// node stil-tests/ebchick-varianten.cjs → stil-tests/ebchick-varianten.svg
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const EB = require('./elephantbird.cjs');

const f = (n) => Number(n.toFixed(2));
const VARIANTS = {
  A: { label: 'Flaumkugel: rund, dunkelgrauer Flaum, kurzer blauer Hals, Helm-Höcker',
    down: '#4E4945', downD: '#37332F', downL: '#6E6760', neck: '#7FA9C4', neckD: '#5F8DAB', beak: '#4A4540', leg: '#8E9091', legD: '#6F7172',
    rx: 17, ry: 15, cy: -24, head: [-16, -44], headR: 8.5, neckW: 7, legLen: 10, fluff: 9, bump: true },
  B: { label: 'Streifenküken: sandfarbener Flaum mit dunklen Streifen (wie Straußenküken)',
    down: '#C2A27A', downD: '#9C7E58', downL: '#D9BE98', stripe: '#5E4A36', neck: '#A9C3D2', neckD: '#8AA9BB', beak: '#5A5048', leg: '#A79C8E', legD: '#857B6E',
    rx: 16, ry: 13, cy: -26, head: [-15, -46], headR: 8, neckW: 6, legLen: 13, fluff: 11, stripes: true },
  C: { label: 'Mini-Helmvogel: wie die Mutter, nur pummelig, großes Auge',
    down: '#3F3A37', downD: '#2A2624', downL: '#5C554F', neck: '#5C8FB0', neckD: '#467795', beak: '#3E3A36', leg: '#7D7F80', legD: '#5F6162',
    rx: 15, ry: 12, cy: -30, head: [-14, -56], headR: 7.5, neckW: 6, legLen: 17, fluff: 7, casque: true, collar: '#C9A46A', bigEye: true },
  D: { label: 'Tollpatsch: lange Beine, große Füße, Eierschale auf dem Kopf',
    down: '#46413D', downD: '#302C29', downL: '#8A8178', neck: '#6E9DBB', neckD: '#527F9C', beak: '#4A4540', leg: '#8E9091', legD: '#6F7172',
    rx: 14, ry: 12, cy: -34, head: [-13, -55], headR: 8, neckW: 6, legLen: 22, fluff: 9, shell: true, bigFeet: true, messy: true },
};

const fluffRing = (cx, cy, rx, ry, n, len, fill, seed = 1) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    const l = len * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7 + seed)));
    const p = (a, r) => [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
    const [x0, y0] = p(a0, 0.9), [x1, y1] = p(a1, 0.9), [xm, ym] = p(am, 1 + l / rx);
    const [qa, qb] = p(am - 0.08, 0.98 + l / rx);
    s += `<path d="M${f(x0)} ${f(y0)} Q${f(qa)} ${f(qb)} ${f(xm)} ${f(ym)} L${f(x1)} ${f(y1)} Z" fill="${fill}"/>`;
  }
  return s;
};

function chick(v) {
  let s = `<ellipse cx="2" cy="0" rx="${v.rx + 2}" ry="4" fill="${C.ink}" opacity="0.18"/>`;
  // Beine
  const foot = (x, col) => `<g transform="translate(${x} 0) scale(${v.bigFeet ? 0.8 : 0.5})"><path d="M4 -3 L-6 -3.5 L-20 -2 L-21 1 L-7 1.5 L-17 5 L-15 7.5 L-3 3.5 L4 3 Z" fill="${col}"/></g>`;
  const legY = v.cy + v.ry * 0.6;
  s += `<path d="M6 ${legY} L5 -1" stroke="${v.legD}" stroke-width="3.2" stroke-linecap="round"/>` + foot(6, v.legD);
  s += `<path d="M-2 ${legY} L-3 -1" stroke="${v.leg}" stroke-width="3.6" stroke-linecap="round"/>` + foot(-2, v.leg);
  // Rumpf mit Flaum
  s += fluffRing(2, v.cy, v.rx, v.ry, 36, v.fluff * 0.28, v.downD, 2);
  s += `<ellipse cx="2" cy="${v.cy}" rx="${v.rx}" ry="${v.ry}" fill="${v.down}"/>`;
  s += `<ellipse cx="-1" cy="${v.cy - v.ry * 0.35}" rx="${v.rx * 0.6}" ry="${v.ry * 0.45}" fill="${v.downL}" opacity="0.6"/>`;
  if (v.stripes) for (const k of [-0.4, 0, 0.4]) s += `<path d="M${f(2 + v.rx * k - 6)} ${f(v.cy - v.ry * 0.9)} Q${f(2 + v.rx * k)} ${v.cy} ${f(2 + v.rx * k - 3)} ${f(v.cy + v.ry * 0.8)}" stroke="${v.stripe}" stroke-width="2.4" fill="none" opacity="0.8"/>`;
  if (v.messy) s += fluffRing(2, v.cy - v.ry * 0.5, v.rx * 0.6, v.ry * 0.4, 7, v.fluff * 0.6, v.downL, 5);
  // Stummelflügel
  s += `<path d="M${f(2 + v.rx * 0.1)} ${f(v.cy - 3)} q8 2 9 10 q-8 -1 -9 -10 Z" fill="${v.downD}"/>`;
  // Hals
  const base = [2 - v.rx * 0.55, v.cy - v.ry * 0.55], [hx, hy] = v.head;
  s += `<path d="M${f(base[0] - v.neckW)} ${f(base[1] + 2)} Q${f(hx - 4)} ${f((base[1] + hy) / 2)} ${f(hx - v.neckW * 0.4)} ${hy} L${f(hx + v.neckW * 0.6)} ${hy} Q${f(hx + 6)} ${f((base[1] + hy) / 2)} ${f(base[0] + v.neckW)} ${f(base[1])} Z" fill="${v.neck}"/>`;
  if (v.collar) s += `<ellipse cx="${f(base[0])}" cy="${f(base[1])}" rx="${v.neckW + 2}" ry="3" fill="${v.collar}"/>`;
  s += fluffRing(base[0], base[1] + 1, v.neckW + 2, 3, 8, 3, v.down, 3);
  // Kopf
  const r = v.headR;
  s += `<g transform="translate(${hx} ${hy})">`;
  if (v.casque) s += `<path d="M-4 ${-r + 2} C-3 ${-r - 5} 3 ${-r - 6} 4 ${-r + 2} Z" fill="#B89868"/>`;
  if (v.bump) s += `<ellipse cx="0" cy="${-r + 1}" rx="3" ry="2.4" fill="#A88E68"/>`;
  s += `<circle cx="0" cy="0" r="${r}" fill="${v.neck}"/><path d="M${-r * 0.8} ${-r * 0.4} C${-r * 0.4} ${-r} ${r * 0.4} ${-r} ${r * 0.7} ${-r * 0.6}" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="0.35"/>`;
  s += `<path d="M${-r * 0.7} ${r * 0.5} C${-r * 0.2} ${r} ${r * 0.6} ${r} ${r * 0.9} ${r * 0.3}" fill="${v.neckD}" opacity="0.5"/>`;
  // Schnabel (kurz, stumpf) mit Eizahn
  s += `<path d="M${-r + 1} -2 L${-r - 7} 0.5 L${-r + 1} 3 Z" fill="${v.beak}"/><circle cx="${-r - 5.5}" cy="0" r="0.8" fill="#EFE6D2"/>`;
  const er = v.bigEye ? 2.6 : 2;
  s += `<circle cx="${-r * 0.3}" cy="-1.5" r="${er}" fill="#C9A24A"/><circle cx="${-r * 0.35}" cy="-1.5" r="${er * 0.55}" fill="${C.ink}"/><circle cx="${-r * 0.42}" cy="-2.2" r="${er * 0.2}" fill="#FFFFFF"/>`;
  if (v.shell) s += `<path d="M${-r * 0.6} ${-r * 0.6} L${-r * 0.3} ${-r - 5} L${-r * 0.05} ${-r - 2} L${r * 0.25} ${-r - 6} L${r * 0.5} ${-r - 2} L${r * 0.75} ${-r * 0.5} C${r * 0.4} ${-r * 0.95} ${-r * 0.3} ${-r * 0.95} ${-r * 0.6} ${-r * 0.6} Z" fill="#EFE6D2" stroke="#C9BC9C" stroke-width="0.8"/>`;
  s += '</g>';
  return s;
}

const PW = 520, PH = 420, ids = Object.keys(VARIANTS);
let body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#E8E2D4"/>`;
ids.forEach((id, i) => {
  const v = VARIANTS[id], x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/>`;
  body += `<text x="${x0 + 20}" y="${y0 + 34}" font-family="Bahnschrift, sans-serif" font-size="22" font-weight="bold" fill="${C.ink}">${id}</text>`;
  body += `<text x="${x0 + 48}" y="${y0 + 33}" font-family="Bahnschrift, sans-serif" font-size="13" fill="${C.ink}">${v.label}</text>`;
  // groß
  body += `<g transform="translate(${x0 + 150} ${y0 + 330}) scale(3.6)">${chick(v)}</g>`;
  // Spielgröße: Mutter, Küken, Ivy
  const g = 0.8;
  body += `<g transform="translate(${x0 + 330} ${y0 + 350}) scale(${g})">${EB.pose({})}</g>`;
  body += `<g transform="translate(${x0 + 400} ${y0 + 350}) scale(${g})">${chick(v)}</g>`;
  body += `<g transform="translate(${x0 + 465} ${y0 + 350}) scale(${g})">${girl.idle(0)}</g>`;
  body += `<line x1="${x0 + 250}" y1="${y0 + 351}" x2="${x0 + PW - 20}" y2="${y0 + 351}" stroke="#CFC5B0" stroke-width="2"/>`;
});
const out = path.join(__dirname, 'ebchick-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="${PW * 2}" height="${PH * 2}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
