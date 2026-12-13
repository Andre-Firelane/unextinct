// Dodo-Baby für die Aufzuchtstation (plan.md 7.0c, Andre 12. Dezember 2026: Junge als eigene, extra niedliche Figuren).
// 4 Entwürfe als Standbilder, Blick nach links wie der erwachsene Dodo. Je Feld: groß, dann in Spielgröße neben
// dem erwachsenen Dodo und Ivy. Farben aus dem normalen Dodo, damit seltene Eltern später ihre Farben vererben können.
// node stil-tests/dodobaby-varianten.cjs → stil-tests/dodobaby-varianten.svg (PNG: node svg-png.cjs dodobaby-varianten.svg)
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const DODO = require('./dodo.cjs');

const f = (n) => Number(n.toFixed(2));
// Flaum: heller als der erwachsene Dodo (Babyflaum), Flügel und Schatten aus dessen Farben
const DOWN = { down: '#A3B2C2', downD: '#7D8FA3', downL: '#C4CFDA', wing: '#5F7187', face: '#E6DECD', beak: '#EBD999', hook: '#D29A5A', leg: '#E8B84E', legD: '#C89436', tail: C.cream, tailD: C.creamD };
const VARIANTS = {
  A: { label: 'Flaumkugel: fast rund, Kopf geht in den Körper über, Mini-Schnabel',
    rx: 16, ry: 15, cy: -16, head: [-6, -25], headR: 11, beak: [6, 5.5, 2], eye: 2.9, legLen: 3, feet: 0.55, fluff: 10, tuft: 1, blush: true },
  B: { label: 'Großkopf: Kopf so groß wie der Körper, kurzer Hakenschnabel, Federlocke oben',
    rx: 12, ry: 10.5, cy: -16, head: [-10, -34], headR: 12.5, beak: [9, 7.5, 3.2], eye: 3.2, legLen: 5, feet: 0.6, fluff: 7, tuft: 2, curl: true, blush: true },
  C: { label: 'Mini-Dodo: wie die Eltern, nur pummelig; großer Schnabel als Erkennungszeichen',
    rx: 14, ry: 11.5, cy: -18, head: [-12, -33], headR: 9.5, beak: [13, 9, 4.5], eye: 2.6, legLen: 5, feet: 0.62, fluff: 6, tuft: 1, tail: true },
  D: { label: 'Tollpatsch: große Füße, Eierschale auf dem Kopf, zerzauster Flaum',
    rx: 12.5, ry: 11, cy: -20, head: [-10, -36], headR: 10.5, beak: [10, 7.5, 3.5], eye: 3, legLen: 7, feet: 0.95, fluff: 9, tuft: 3, shell: true, messy: true, lean: -6 },
};

// weicher Flaumrand: kleine runde Bögen am Rand (statt Zacken)
const softRing = (cx, cy, rx, ry, n, r, fill) => { let s = '';
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s += `<circle cx="${f(cx + Math.cos(a) * rx * 0.97)}" cy="${f(cy + Math.sin(a) * ry * 0.97)}" r="${f(r * (0.8 + 0.3 * Math.abs(Math.sin(i * 1.3))))}" fill="${fill}"/>`; }
  return s; };
const fluffRing = (cx, cy, rx, ry, n, len, fill, seed = 1) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    const l = len * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7 + seed)));
    const p = (a, r) => [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
    const [x0, y0] = p(a0, 0.9), [x1, y1] = p(a1, 0.9), [xm, ym] = p(am, 1 + l / rx), [qa, qb] = p(am - 0.08, 0.98 + l / rx);
    s += `<path d="M${f(x0)} ${f(y0)} Q${f(qa)} ${f(qb)} ${f(xm)} ${f(ym)} L${f(x1)} ${f(y1)} Z" fill="${fill}"/>`;
  }
  return s;
};
// Dodo-Fuß (wie beim erwachsenen, Zehen nach links)
const FOOT = 'M3 0.5 L1.5 -1.5 L-3.5 -1.8 L-8.5 -3 L-9 -1.8 L-4.5 -0.4 L-11 0.6 L-10.8 2 L-4.5 1.8 L-8.5 3.8 L-7.4 4.6 L-2.5 2.6 L2.2 2.4 Z';

function baby(v, c = DOWN) {
  let s = `<ellipse cx="1" cy="0" rx="${v.rx + 3}" ry="4" fill="${C.ink}" opacity="0.18"/>`;
  const legTop = v.cy + v.ry * 0.75;
  const leg = (x, col) => `<path d="M${x} ${f(legTop)} L${x - 0.5} -1.5" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>` +
    `<g transform="translate(${x - 0.5} -0.6) scale(${v.feet})"><path d="${FOOT}" fill="${col}"/></g>`;
  s += leg(5, c.legD) + leg(-3, c.leg);
  s += `<g transform="rotate(${v.lean || 0} 0 -4)">`;
  // Schwanzbüschel hinten
  if (v.tail) s += `<path d="M${v.rx - 2} ${v.cy - 2} C${v.rx + 4} ${v.cy - 10} ${v.rx + 9} ${v.cy - 10} ${v.rx + 10} ${v.cy - 7} C${v.rx + 5} ${v.cy - 6} ${v.rx + 2} ${v.cy - 3} ${v.rx} ${v.cy + 2} Z" fill="${c.tail}"/>`;
  else s += `<path d="M${v.rx - 2} ${v.cy - 1} q6 -6 9 -4 q-4 1 -6 6 Z" fill="${c.tail}"/>`;
  // Rumpf mit Flaum
  s += softRing(1, v.cy, v.rx, v.ry, 20, 2.6, c.downD) + softRing(1, v.cy - 0.6, v.rx * 0.98, v.ry * 0.98, 20, 2.3, c.down);
  s += `<ellipse cx="1" cy="${v.cy}" rx="${v.rx}" ry="${v.ry}" fill="${c.down}"/>`;
  s += `<ellipse cx="${f(1 + v.rx * 0.25)}" cy="${f(v.cy + v.ry * 0.45)}" rx="${f(v.rx * 0.75)}" ry="${f(v.ry * 0.45)}" fill="${c.downD}" opacity="0.45"/>`;
  s += `<ellipse cx="${f(1 - v.rx * 0.35)}" cy="${f(v.cy - v.ry * 0.1)}" rx="${f(v.rx * 0.45)}" ry="${f(v.ry * 0.55)}" fill="${c.downL}" opacity="0.7"/>`;
  if (v.messy) s += fluffRing(1, v.cy - v.ry * 0.2, v.rx * 0.95, v.ry * 0.95, 9, 2.6, c.downL, 5);
  // Stummelflügel
  s += `<path d="M${f(v.rx * 0.15)} ${f(v.cy - 4)} C${f(v.rx * 0.15 + 7)} ${f(v.cy - 5)} ${f(v.rx * 0.15 + 10)} ${f(v.cy + 1)} ${f(v.rx * 0.15 + 8)} ${f(v.cy + 6)} L${f(v.rx * 0.15 + 5)} ${f(v.cy + 4)} L${f(v.rx * 0.15 + 3)} ${f(v.cy + 6)} C${f(v.rx * 0.15)} ${f(v.cy + 2)} ${f(v.rx * 0.15 - 1)} ${f(v.cy - 1)} ${f(v.rx * 0.15)} ${f(v.cy - 4)} Z" fill="${c.wing}"/>`;
  // Kopf
  const [hx, hy] = v.head, r = v.headR, [bl, bh, hk] = v.beak;
  s += `<g transform="translate(${hx} ${hy})">`;
  s += softRing(0, 0, r, r, 16, 2.2, c.downD) + softRing(0, -0.5, r * 0.98, r * 0.98, 16, 2, c.down);
  s += `<circle cx="0" cy="0" r="${r}" fill="${c.down}"/>`;
  s += `<path d="M${f(-r * 0.2)} ${f(r * 0.95)} C${f(r * 0.6)} ${f(r * 0.9)} ${f(r * 0.95)} ${f(r * 0.4)} ${f(r * 0.95)} ${f(-r * 0.1)} C${f(r * 0.7)} ${f(r * 0.5)} ${f(r * 0.2)} ${f(r * 0.7)} ${f(-r * 0.2)} ${f(r * 0.95)} Z" fill="${c.downD}" opacity="0.5"/>`;
  // Federlocke / Büschel oben
  if (v.tuft === 1) s += `<path d="M-1 ${f(-r + 0.5)} q-1 -5 3 -6 q-2 3 0 6 Z" fill="${c.downL}"/>`;
  if (v.tuft === 2) s += `<path d="M0 ${f(-r + 0.5)} C-1 ${f(-r - 6)} 6 ${f(-r - 8)} 6 ${f(-r - 3)} C6 ${f(-r - 1)} 3 ${f(-r - 1)} 3 ${f(-r - 3)} C3 ${f(-r - 5)} 1 ${f(-r - 4)} 2 ${f(-r + 0.5)} Z" fill="${c.downL}"/>`;
  if (v.tuft === 3) s += `<path d="M-4 ${f(-r + 1)} l-3 -5 l4 2 l1 -6 l3 5 l3 -5 l0 7 l4 -2 l-3 5 Z" fill="${c.downL}"/>`;
  // Gesicht: heller Fleck um das Auge bis zum Schnabel
  s += `<ellipse cx="${f(-r * 0.42)}" cy="${f(-r * 0.12)}" rx="${f(r * 0.52)}" ry="${f(r * 0.45)}" fill="${c.face}"/>`;
  // Schnabel: oben gerade, vorn Haken nach unten (Dodo), unten kurz
  const bx = -r * 0.72, by = -bh * 0.35;
  s += `<path d="M${f(bx + 2)} ${f(by)} L${f(bx - bl + hk)} ${f(by + 0.5)} C${f(bx - bl - 1)} ${f(by + 1)} ${f(bx - bl - 1)} ${f(by + bh * 0.75)} ${f(bx - bl + hk * 0.6)} ${f(by + bh)} ` +
    `C${f(bx - bl + hk)} ${f(by + bh * 0.7)} ${f(bx - bl + hk + 1)} ${f(by + bh * 0.6)} ${f(bx - bl + hk + 2)} ${f(by + bh * 0.62)} L${f(bx + 2)} ${f(by + bh)} Z" fill="${c.beak}"/>`;
  s += `<path d="M${f(bx - bl + hk + 0.5)} ${f(by + 0.4)} C${f(bx - bl - 1)} ${f(by + 1)} ${f(bx - bl - 1)} ${f(by + bh * 0.75)} ${f(bx - bl + hk * 0.6)} ${f(by + bh)} C${f(bx - bl + hk)} ${f(by + bh * 0.7)} ${f(bx - bl + hk + 1)} ${f(by + bh * 0.6)} ${f(bx - bl + hk + 2)} ${f(by + bh * 0.62)} Z" fill="${c.hook}"/>`;
  s += `<path d="M${f(bx + 1)} ${f(by + bh * 0.62)} L${f(bx - bl + hk + 2)} ${f(by + bh * 0.62)}" stroke="${C.ink}" stroke-width="0.6" opacity="0.6"/>`;
  // Auge groß mit Glanzpunkten
  const ex = -r * 0.32, ey = -r * 0.18, er = v.eye;
  s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${C.ink}"/><circle cx="${f(ex - er * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(er * 0.38)}" fill="#FFFFFF"/><circle cx="${f(ex + er * 0.35)}" cy="${f(ey + er * 0.35)}" r="${f(er * 0.16)}" fill="#FFFFFF"/>`;
  if (v.blush) s += `<ellipse cx="${f(ex + er * 0.6)}" cy="${f(ey + er * 1.9)}" rx="2.4" ry="1.4" fill="${C.coral}" opacity="0.45"/>`;
  if (v.shell) s += `<path d="M${f(-r * 0.75)} ${f(-r * 0.55)} L${f(-r * 0.5)} ${f(-r - 4)} L${f(-r * 0.2)} ${f(-r - 1)} L${f(r * 0.1)} ${f(-r - 5)} L${f(r * 0.4)} ${f(-r - 1.5)} L${f(r * 0.75)} ${f(-r * 0.45)} C${f(r * 0.4)} ${f(-r * 0.95)} ${f(-r * 0.4)} ${f(-r * 0.95)} ${f(-r * 0.75)} ${f(-r * 0.55)} Z" fill="#F2E8D2" stroke="#C9BC9C" stroke-width="0.8"/>`;
  s += '</g></g>';
  return s;
}

const PW = 520, PH = 420, ids = Object.keys(VARIANTS);
let body = `<rect width="${PW * 2}" height="${PH * 2}" fill="#E8E2D4"/>`;
ids.forEach((id, i) => {
  const v = VARIANTS[id], x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<rect x="${x0 + 6}" y="${y0 + 6}" width="${PW - 12}" height="${PH - 12}" rx="10" fill="#F6F1E6"/>`;
  body += `<text x="${x0 + 20}" y="${y0 + 34}" font-family="Bahnschrift, sans-serif" font-size="22" font-weight="bold" fill="${C.ink}">${id}</text>`;
  body += `<text x="${x0 + 48}" y="${y0 + 33}" font-family="Bahnschrift, sans-serif" font-size="13" fill="${C.ink}">${v.label}</text>`;
  body += `<g transform="translate(${x0 + 165} ${y0 + 330}) scale(4.6)">${baby(v)}</g>`;
  // Spielgröße: erwachsener Dodo, Baby, Ivy
  const g = 0.8;
  body += `<g transform="translate(${x0 + 340} ${y0 + 350}) scale(${g})">${DODO.idle(0)}</g>`;
  body += `<g transform="translate(${x0 + 392} ${y0 + 350}) scale(${g})">${baby(v)}</g>`;
  body += `<g transform="translate(${x0 + 460} ${y0 + 350}) scale(${g})">${girl.idle(0)}</g>`;
  body += `<line x1="${x0 + 280}" y1="${y0 + 351}" x2="${x0 + PW - 20}" y2="${y0 + 351}" stroke="#CFC5B0" stroke-width="2"/>`;
});
const out = path.join(__dirname, 'dodobaby-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW * 2} ${PH * 2}" width="1600" height="900"><defs>${DEFS}</defs>${body}</svg>`);
module.exports = { VARIANTS, baby };
console.log(out);

// ---- Wachstumsreihe (Andre, 12. Dezember 2026: A als Baby, C als halbwüchsig) ----
// Ei → Baby (A) → halbwüchsig → fast erwachsen (Dodo 85 %) → erwachsen. Zwei Fassungen für halbwüchsig:
// oben C wie im Entwurf, unten C gestreckt (längere Beine, kleinerer Kopf, Flaum dunkler, erste glatte Federn).
const TEEN = { ...VARIANTS.C, rx: 14.5, ry: 11.5, cy: -21, head: [-13, -37], headR: 8.6, beak: [14, 9, 4.8], eye: 2.4, feet: 0.75, tuft: 1, tail: true };
const TEEN_C = { ...DOWN, down: '#8C9DB0', downD: '#6E8197', downL: '#A9B8C6', face: '#E0D7C4' };
const eggSvg = (s = 1) => `<g transform="scale(${s})"><ellipse cx="0" cy="0" rx="13" ry="4" fill="${C.ink}" opacity="0.16"/><ellipse cx="0" cy="-12" rx="9" ry="12" fill="#F2E8D2"/>` +
  `<path d="M-9 -11 C-9 2 9 2 9 -11 C6 -5 -6 -5 -9 -11 Z" fill="#D8CCB2" opacity="0.8"/><circle cx="-3" cy="-16" r="1.6" fill="#C9BC9C"/><circle cx="4" cy="-9" r="1.4" fill="#C9BC9C"/><circle cx="2" cy="-19" r="1.1" fill="#C9BC9C"/>` +
  `<ellipse cx="-3.5" cy="-19" rx="2.6" ry="1.5" fill="#FFFFFF" opacity="0.7"/></g>`;
{
  const RW = 1600, RH = 900, S = 2.4;
  let b = `<rect width="${RW}" height="${RH}" fill="#E8E2D4"/>`;
  const names = ['Ei', 'Baby (A)', 'halbwüchsig', 'fast erwachsen', 'erwachsen'];
  const row = (y, teen, teenC, label) => {
    let o = `<rect x="16" y="${y - 330}" width="${RW - 32}" height="400" rx="10" fill="#F6F1E6"/>`;
    o += `<text x="36" y="${y - 296}" font-family="Bahnschrift, sans-serif" font-size="18" fill="${C.ink}">${label}</text>`;
    o += `<line x1="60" y1="${y + 1}" x2="${RW - 60}" y2="${y + 1}" stroke="#CFC5B0" stroke-width="2"/>`;
    const figs = [eggSvg(), baby(VARIANTS.A), baby(teen, teenC), `<g transform="scale(0.85)">${DODO.idle(0)}</g>`, DODO.idle(0)];
    figs.forEach((svg, i) => {
      const x = 180 + i * 300;
      o += `<g transform="translate(${x} ${y}) scale(${S})">${svg}</g>`;
      o += `<text x="${x}" y="${y + 40}" text-anchor="middle" font-family="Bahnschrift, sans-serif" font-size="17" fill="${C.ink}">${names[i]}</text>`;
      if (i < 4) o += `<path d="M${x + 125} ${y - 60} l14 10 l-14 10" stroke="#B9AE96" stroke-width="3" fill="none"/>`;
    });
    // klein in Spielgröße, rechts oben: die ganze Reihe neben Ivy
    return o;
  };
  b += row(400, VARIANTS.C, DOWN, 'halbwüchsig = C wie im Entwurf');
  b += row(850, TEEN, TEEN_C, 'halbwüchsig = C gestreckt: längere Beine, kleinerer Kopf, Flaum schon dunkler');
  fs.writeFileSync(path.join(__dirname, 'dodobaby-reihe.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${RW} ${RH}" width="${RW}" height="${RH}"><defs>${DEFS}</defs>${b}</svg>`);
}
