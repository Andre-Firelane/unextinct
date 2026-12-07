// Elefantenvogel (Endling der Inseln, plan.md 4.8): 4 Entwürfe als Standbilder, schräg von vorn (Blick nach links).
// Je Feld: groß, in Spielgröße neben Ivy, im Hochgras (Phase 1: nur Kopf und Hals) und nachts (nur die Augen glänzen).
// node elephantbird-varianten.cjs [A,C] → elephantbird-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');

const f = (n) => Number(n.toFixed(2));
const VARIANTS = {
  A: { label: 'Riesen-Strauß: schlank, langer nackter Hals, kurzer Schnabel',
    body: '#8A6A4A', bodyD: '#6B4F35', bodyL: '#A58460', neck: '#A9AEAE', neckD: '#8D9393', beak: '#CDB98E', leg: '#8C8A84', legD: '#706E69',
    rx: 44, ry: 31, tilt: -6, neckLen: 1, neckW: [20, 9], neckBend: 10, head: [-38, -168], beakL: 14, beakCurve: 1, fringe: 16,
    neckFeather: false, eyeR: 1.7, legW: 10 },
  B: { label: 'Kiwi-Riese: rund und zottelig, langer gebogener Schnabel, Barthaare',
    body: '#7A6553', bodyD: '#5C4A3B', bodyL: '#957F6B', neck: '#7A6553', neckD: '#5C4A3B', beak: '#D8C7A0', leg: '#B09A74', legD: '#8E7A57',
    rx: 50, ry: 38, tilt: -3, neckW: [30, 15], neckBend: -6, head: [-40, -150], beakL: 34, beakCurve: 9, fringe: 22,
    neckFeather: true, whiskers: true, eyeR: 1.3, legW: 13 },
  C: { label: 'Helmvogel: fast schwarz, blauer nackter Hals, kleiner Helm',
    body: '#3A3634', bodyD: '#262321', bodyL: '#57504A', neck: '#5C8FB0', neckD: '#467795', neckBase: '#C9A46A', beak: '#3E3A36', leg: '#7D7F80', legD: '#5F6162',
    rx: 46, ry: 33, tilt: -8, neckW: [22, 10], neckBend: 6, head: [-36, -164], beakL: 16, beakCurve: 3, fringe: 18,
    neckFeather: false, casque: '#B89868', eyeR: 1.8, eyeCol: '#C9A24A', legW: 11 },
  D: { label: 'Zottelberg: riesig, Fransen bis zu den Knien, Mähne, trübe Augen (fast blind)',
    body: '#A87F55', bodyD: '#86613D', bodyL: '#C29A6E', neck: '#A87F55', neckD: '#86613D', beak: '#BDB2A0', leg: '#857E74', legD: '#696259',
    rx: 54, ry: 38, tilt: -4, neckW: [32, 13], neckBend: 0, head: [-42, -166], beakL: 19, beakCurve: 4, fringe: 34,
    neckFeather: true, mane: true, milky: true, eyeR: 2.4, legW: 15, wing: true },
};

// Hals als Band um eine Bezierkurve (dick unten, schmal oben)
function neckPath(v, base, top) {
  const c1 = [base[0] + v.neckBend - 4, base[1] - 30], c2 = [top[0] + v.neckBend + 6, top[1] + 30];
  const pts = [], L = [], R = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, u = 1 - t;
    const p = [0, 1].map(k => u * u * u * base[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * top[k]);
    const d = [0, 1].map(k => 3 * u * u * (c1[k] - base[k]) + 6 * u * t * (c2[k] - c1[k]) + 3 * t * t * (top[k] - c2[k]));
    const len = Math.hypot(d[0], d[1]), n = [-d[1] / len, d[0] / len], w = (v.neckW[0] * u + v.neckW[1] * t) / 2;
    pts.push(p); L.push([p[0] + n[0] * w, p[1] + n[1] * w]); R.push([p[0] - n[0] * w, p[1] - n[1] * w]);
  }
  const poly = [...L, ...R.reverse()].map(q => `${f(q[0])} ${f(q[1])}`).join(' L');
  return { d: `M${poly} Z`, pts, L, R: R.reverse() };
}
// hängende Federfransen (Dreiecke) entlang einer Linie
function strands(from, to, n, len, fill, seed = 1) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, tm = (t0 + t1) / 2;
    const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    const a = at(t0), b = at(t1), m = at(tm);
    const l = len * (0.7 + 0.3 * Math.abs(Math.sin(i * 2.3 + seed)));
    s += `<path d="M${f(a[0])} ${f(a[1])} L${f(m[0] + 2)} ${f(m[1] + l)} L${f(b[0])} ${f(b[1])} Z" fill="${fill}"/>`;
  }
  return s;
}
function legPart(v, hip, ankle, colLeg, colThigh) {
  const heel = [ankle[0] + 7, (hip[1] + ankle[1]) / 2 + 6], w = v.legW;
  const thigh = `<path d="M${hip[0] - w} ${hip[1]} L${hip[0] + w} ${hip[1]} L${heel[0] + w * 0.55} ${heel[1]} L${heel[0] - w * 0.6} ${heel[1]} Z" fill="${colThigh}"/>`;
  const shin = `<path d="M${heel[0] - w * 0.5} ${heel[1]} L${heel[0] + w * 0.5} ${heel[1]} L${ankle[0] + w * 0.42} ${ankle[1]} L${ankle[0] - w * 0.42} ${ankle[1]} Z" fill="${colLeg}"/>
    <circle cx="${heel[0]}" cy="${heel[1]}" r="${f(w * 0.52)}" fill="${colLeg}"/>`;
  const k = w / 10;
  const foot = `<g transform="translate(${ankle[0]} ${ankle[1]}) scale(${f(k)})">
    <path d="M4 -3 L-6 -3.5 L-20 -2 L-21 1 L-7 1.5 L-17 5 L-15 7.5 L-3 3.5 L4 3 Z M2 -2 L-3 -6 L-6 -5 L-1 0 Z" fill="${colLeg}"/></g>`;
  return thigh + shin + foot;
}

function bird(id, o = {}) {
  const v = VARIANTS[id];
  const cx = 10, cy = -92;
  const top = v.head, base = [cx - v.rx * 0.55, cy - v.ry * 0.45];
  const N = neckPath(v, base, top);
  const clip = `ebClip${id}${o.k || ''}`;
  const bodyE = `<ellipse cx="${cx}" cy="${cy}" rx="${v.rx}" ry="${v.ry}" transform="rotate(${v.tilt} ${cx} ${cy})"`;
  // Beine
  let s = `<ellipse cx="4" cy="0" rx="${v.rx + 4}" ry="${f((v.rx + 4) * 0.28)}" fill="${C.ink}" opacity="0.18"/>`;
  s += legPart(v, [cx + 14, cy + 18], [cx + 12, -6], v.legD, v.bodyD);
  // Schwanzbusch hinten
  s += `<path d="M${cx + v.rx - 12} ${cy - 18} C${cx + v.rx + 14} ${cy - 22} ${cx + v.rx + 22} ${cy} ${cx + v.rx + 16} ${cy + 18} C${cx + v.rx + 8} ${cy + 8} ${cx + v.rx - 2} ${cy + 6} ${cx + v.rx - 14} ${cy + 4} Z" fill="${v.bodyD}"/>`;
  // Körper
  s += `<defs><clipPath id="${clip}">${bodyE}/></clipPath></defs>${bodyE} fill="${v.body}"/>
    <g clip-path="url(#${clip})">
      <path d="M${cx - 70} ${cy + 6} C${cx - 20} ${cy + 34} ${cx + 30} ${cy + 26} ${cx + 70} ${cy - 10} L${cx + 70} ${cy + 60} L${cx - 70} ${cy + 60} Z" fill="${v.bodyD}"/>
      <path d="M${cx - 60} ${cy - 10} C${cx - 40} ${cy - 40} ${cx} ${cy - 44} ${cx + 22} ${cy - 40} C${cx - 6} ${cy - 30} ${cx - 30} ${cy - 18} ${cx - 44} ${cy + 4} Z" fill="${v.bodyL}"/>
    </g>`;
  // Fransen unten am Bauch
  s += strands([cx - v.rx * 0.85, cy + v.ry * 0.45], [cx + v.rx * 0.9, cy + v.ry * 0.35], Math.round(v.rx / 4.5), v.fringe, v.bodyD, 1);
  s += strands([cx - v.rx * 0.6, cy + v.ry * 0.62], [cx + v.rx * 0.5, cy + v.ry * 0.7], Math.round(v.rx / 6), v.fringe * 0.8, v.body, 2);
  // nahes Bein
  s += legPart(v, [cx - 8, cy + 20], [cx - 12, -2], v.leg, v.body);
  if (v.fringe > 30) s += strands([cx - 26, cy + v.ry * 0.7], [cx + 8, cy + v.ry * 0.75], 5, v.fringe * 0.9, v.bodyD, 3);
  // Stummelflügel
  if (v.wing) s += `<path d="M${cx + 6} ${cy - 18} C${cx + 18} ${cy - 22} ${cx + 26} ${cy - 12} ${cx + 22} ${cy} L${cx + 18} ${cy - 4} L${cx + 14} ${cy + 2} L${cx + 11} ${cy - 5} C${cx + 8} ${cy - 9} ${cx + 6} ${cy - 13} ${cx + 6} ${cy - 18} Z" fill="${v.bodyD}"/>`;
  else s += `<path d="M${cx + 8} ${cy - 16} C${cx + 16} ${cy - 18} ${cx + 20} ${cy - 10} ${cx + 18} ${cy - 3} L${cx + 13} ${cy - 7} C${cx + 10} ${cy - 10} ${cx + 8} ${cy - 13} ${cx + 8} ${cy - 16} Z" fill="${v.bodyD}"/>`;
  // Hals
  s += `<path d="${N.d}" fill="${v.neck}"/>`;
  const R = N.R;
  s += `<path d="M${R.map(q => `${f(q[0])} ${f(q[1])}`).join(' L')} L${f(N.pts[16][0])} ${f(N.pts[16][1])} L${f(N.pts[0][0])} ${f(N.pts[0][1])} Z" fill="${v.neckD}" opacity="0.55"/>`;
  if (v.neckBase) s += `<path d="M${f(N.L[0][0])} ${f(N.L[0][1])} L${f(N.L[5][0])} ${f(N.L[5][1])} L${f(N.R[5][0])} ${f(N.R[5][1])} L${f(N.R[0][0])} ${f(N.R[0][1])} Z" fill="${v.neckBase}"/>
    ${strands(N.L[5], N.R[5], 4, 6, v.body, 4)}`;
  if (v.neckFeather) for (let i = 2; i < 14; i += 2) s += `<path d="M${f(N.L[i][0])} ${f(N.L[i][1])} L${f(N.L[i][0] - 5)} ${f(N.L[i][1] + 7)} L${f(N.L[i + 1][0])} ${f(N.L[i + 1][1])} Z" fill="${v.neck}"/>`;
  if (v.mane) for (let i = 1; i < 13; i += 2) s += `<path d="M${f(N.R[i][0])} ${f(N.R[i][1])} L${f(N.R[i][0] + 9)} ${f(N.R[i][1] + 10)} L${f(N.R[i + 2][0])} ${f(N.R[i + 2][1])} Z" fill="${v.bodyD}"/>`;
  // Kopf
  const [hx, hy] = top;
  if (v.casque) s += `<path d="M${hx - 8} ${hy - 6} C${hx - 6} ${hy - 18} ${hx + 4} ${hy - 19} ${hx + 6} ${hy - 6} Z" fill="${v.casque}"/>`;
  s += `<ellipse cx="${hx}" cy="${hy}" rx="11" ry="9" fill="${v.neck}"/>`;
  if (v.neckFeather) s += `<path d="M${hx + 2} ${hy - 9} C${hx + 10} ${hy - 8} ${hx + 13} ${hy} ${hx + 9} ${hy + 6} L${hx + 4} ${hy + 4} Z" fill="${v.neckD}"/>`;
  // Schnabel: Oberseite gerade bis gebogen, Spitze nach unten
  const bL = v.beakL, bc = v.beakCurve, bx = hx - 8;
  s += `<path d="M${bx} ${hy - 4} C${bx - bL * 0.5} ${hy - 4 - bc * 0.2} ${bx - bL + 2} ${hy - 2 + bc * 0.3} ${bx - bL} ${hy + 2 + bc}
      C${bx - bL + 3} ${hy + 3 + bc} ${bx - bL * 0.5} ${hy + 3 + bc * 0.2} ${bx + 1} ${hy + 4} Z" fill="${v.beak}"/>
    <path d="M${bx - bL + 3} ${hy + 1 + bc * 0.85} C${bx - bL * 0.5} ${hy + 0.5 + bc * 0.1} ${bx - 2} ${hy + 1} ${bx + 1} ${hy + 1}" fill="none" stroke="${C.ink}" stroke-width="0.8" opacity="0.5"/>`;
  if (v.whiskers) s += [[-2, -1, -14, -6], [-1, 1, -15, 2], [0, 3, -12, 8]].map(([a, b, c, d]) => `<path d="M${bx + a} ${hy + b} L${bx + c} ${hy + d}" stroke="${v.bodyL}" stroke-width="0.7"/>`).join('');
  // Auge (klein: er sieht fast nichts)
  const ex = hx - 3, ey = hy - 2;
  if (o.night) s += `<circle cx="${ex}" cy="${ey}" r="${v.eyeR + 1.4}" fill="#FFF3B0" opacity="0.5"/><circle cx="${ex}" cy="${ey}" r="${v.eyeR + 0.3}" fill="#FFF7D0"/>`;
  else if (v.milky) s += `<circle cx="${ex}" cy="${ey}" r="${v.eyeR}" fill="#D9DCD6"/><circle cx="${ex - 0.4}" cy="${ey}" r="${v.eyeR * 0.5}" fill="#9DA5A3"/>`;
  else s += `<circle cx="${ex}" cy="${ey}" r="${v.eyeR + 0.6}" fill="${v.eyeCol || C.cream}"/><circle cx="${ex - 0.3}" cy="${ey}" r="${v.eyeR * 0.7}" fill="${C.ink}"/>`;
  return s;
}

// Hochgras-Streifen (Phase 1)
function grass(w, y, h) {
  let s = `<rect x="0" y="${y}" width="${w}" height="${h}" fill="#C9B25E"/>`;
  for (let x = -6; x < w + 6; x += 9) {
    const hh = 22 + 12 * Math.abs(Math.sin(x * 0.37));
    s += `<path d="M${x} ${y + 10} L${x + 4} ${y - hh} L${x + 9} ${y + 10} Z" fill="${x % 18 ? '#B79E4E' : '#D8C474'}"/>`;
  }
  return s;
}

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(VARIANTS);
const PW = 820, PH = 520, BIG = 2.15, GAME = 0.9;
const font = 'font-family="Trebuchet MS, Arial"';
let body = '';
ids.forEach((id, i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
  body += `<g transform="translate(${x0} ${y0})">
    <rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${PH - 70}" width="${PW}" height="70" fill="#7DB37E"/>
    <text x="18" y="38" ${font} font-size="28" font-weight="bold" fill="#2C3A44">${id}</text>
    <text x="50" y="36" ${font} font-size="15" fill="#2C3A44">${VARIANTS[id].label}</text>
    <g transform="translate(220 ${PH - 40}) scale(${BIG})">${bird(id, { k: 'big' })}</g>
    <g transform="translate(470 ${PH - 30}) scale(${GAME})">${girl.idle(0)}</g>
    <g transform="translate(540 ${PH - 30}) scale(${GAME})">${bird(id, { k: 'game' })}</g>
    <text x="470" y="${PH - 8}" ${font} font-size="12" fill="#2C3A44">Spielgröße neben Ivy</text>
    <g transform="translate(640 60)">
      <rect width="164" height="150" rx="8" fill="#F3E6C2"/>
      <svg width="164" height="150" viewBox="0 0 164 150"><g transform="translate(90 220) scale(${GAME})">${bird(id, { k: 'gras' })}</g>${grass(164, 95, 60)}</svg>
      <text x="6" y="166" ${font} font-size="12" fill="#2C3A44">im Hochgras</text>
    </g>
    <g transform="translate(640 250)">
      <rect y="0" width="164" height="150" rx="8" fill="#1B2733"/>
      <svg width="164" height="150" viewBox="0 0 164 150"><g transform="translate(90 220) scale(${GAME})" opacity="1">
        <g opacity="0.12">${bird(id, { k: 'nacht' })}</g>${bird(id, { k: 'auge', night: true }).match(/<circle[^>]*FFF[^>]*\/>/g).join('')}</g></svg>
      <text x="6" y="166" ${font} font-size="12" fill="#2C3A44">nachts</text>
    </g>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
  </g>`;
});
const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
const out = path.join(__dirname, process.argv[2] ? `elephantbird-varianten-${ids.join('-')}.svg` : 'elephantbird-varianten.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out, W, Hh);
