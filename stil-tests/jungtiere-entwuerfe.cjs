// Junge für die Aufzuchtstation, Runde 1 (plan.md 7.0c, Andre 12. Dezember 2026: vorerst nur kleine Arten).
// Je Art ein Feld: Ei (Vögel und Reptilien), Baby, halbwüchsig, erwachsen, groß gezeichnet; unten in Spielgröße neben Ivy
// und dem Dodo-Baby. Vogelküken als Flaumkugel wie das Dodo-Baby (A), halbwüchsige als Mini-Eltern (wie Dodo C).
// Säuger: großer Kopf, große Augen, kurze Schnauze (Proportionen der Figur über setLook). Reptilien: Schlüpflinge
// sehen aus wie die Eltern in klein (Skink mit Jugendstreifen).
// node stil-tests/jungtiere-entwuerfe.cjs → stil-tests/jungtiere-entwuerfe.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const girl = require('./girl.cjs');
const DB = require('./dodobaby.cjs');
const M = { auk: require('./auk.cjs'), duck: require('./duck.cjs'), rail: require('./rail.cjs'), parrot: require('./parrot.cjs'),
  lemur: require('./lemur.cjs'), flyingfox: require('./flyingfox.cjs'), pika: require('./pika.cjs'),
  tortoise: require('./tortoise.cjs'), skink: require('./skink.cjs') };
const f = (n) => Number(n.toFixed(2));

// ---- Flaumküken (wie das Dodo-Baby A): runder Körper, runder Kopf, große Augen, Schnabel je Art ----
const softRing = (cx, cy, rx, ry, n, r, fill) => { let s = '';
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s += `<circle cx="${f(cx + Math.cos(a) * rx * 0.97)}" cy="${f(cy + Math.sin(a) * ry * 0.97)}" r="${f(r * (0.8 + 0.3 * Math.abs(Math.sin(i * 1.3))))}" fill="${fill}"/>`; }
  return s; };
function chick(c) {
  const rx = c.rx || 14, ry = c.ry || 13, cy = -(ry + (c.legLen || 3)), hr = c.hr || 10, hx = -rx * 0.5, hy = cy - ry * 0.85;
  let s = `<ellipse cx="1" cy="0" rx="${rx + 2}" ry="3.6" fill="${C.ink}" opacity="0.18"/>`;
  for (const [x, col] of [[4, c.legD || c.leg], [-3, c.leg]]) s += `<path d="M${x} ${f(cy + ry * 0.7)} L${x} -1" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`
    + (c.web ? `<path d="M${x + 1.5} 0 L${x - 6} -0.5 L${x - 5} 1.8 Z" fill="${col}"/>` : `<path d="M${x + 1} 0 L${x - 5} -1 M${x} 0 L${x - 5} 1.4" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`);
  s += `<path d="M${rx - 2} ${cy - 1} q6 -5 8 -3 q-4 1 -5 6 Z" fill="${c.downD}"/>`;                                     // Stummelschwanz
  s += softRing(1, cy, rx, ry, 20, 2.5, c.downD) + softRing(1, cy - 0.6, rx * 0.98, ry * 0.98, 20, 2.2, c.down);
  s += `<ellipse cx="1" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c.down}"/>`;
  if (c.belly) s += `<ellipse cx="${f(-rx * 0.2)}" cy="${f(cy + ry * 0.3)}" rx="${f(rx * 0.62)}" ry="${f(ry * 0.6)}" fill="${c.belly}"/>`;
  s += `<ellipse cx="${f(1 + rx * 0.3)}" cy="${f(cy + ry * 0.5)}" rx="${f(rx * 0.6)}" ry="${f(ry * 0.35)}" fill="${c.downD}" opacity="0.35"/>`;
  s += `<path d="M${f(rx * 0.1)} ${f(cy - 4)} C${f(rx * 0.1 + 7)} ${f(cy - 5)} ${f(rx * 0.1 + 9)} ${f(cy + 1)} ${f(rx * 0.1 + 7)} ${f(cy + 6)} C${f(rx * 0.1 + 2)} ${f(cy + 3)} ${f(rx * 0.1 - 1)} ${f(cy)} ${f(rx * 0.1)} ${f(cy - 4)} Z" fill="${c.wing || c.downD}"/>`;
  s += `<g transform="translate(${f(hx)} ${f(hy)})">`;
  s += softRing(0, 0, hr, hr, 16, 2.1, c.downD) + softRing(0, -0.5, hr * 0.98, hr * 0.98, 16, 1.9, c.head || c.down);
  s += `<circle r="${hr}" fill="${c.head || c.down}"/>`;
  if (c.cap) s += `<path d="M${f(-hr * 0.9)} ${f(-hr * 0.3)} A${hr} ${hr} 0 0 1 ${f(hr * 0.95)} ${f(-hr * 0.2)} Q0 ${f(-hr * 0.55)} ${f(-hr * 0.9)} ${f(-hr * 0.3)} Z" fill="${c.cap}"/>`;
  if (c.face) s += `<ellipse cx="${f(-hr * 0.4)}" cy="${f(hr * 0.1)}" rx="${f(hr * 0.55)}" ry="${f(hr * 0.5)}" fill="${c.face}"/>`;
  if (c.stripe) s += `<path d="M${f(-hr * 0.95)} ${f(-hr * 0.05)} L${f(hr * 0.5)} ${f(-hr * 0.25)}" stroke="${c.stripe}" stroke-width="1.6" stroke-linecap="round"/>`;
  if (c.tuft) s += `<path d="M-1 ${f(-hr + 0.5)} q-1 -5 3 -6 q-2 3 0 6 Z" fill="${c.tuft}"/>`;
  // Schnabel
  const bx = -hr * 0.82, by = hr * 0.05;
  if (c.bill === 'auk') s += `<path d="M${f(bx + 2)} ${f(by - 3.4)} L${f(bx - 6)} ${f(by - 1)} Q${f(bx - 7.4)} ${f(by + 0.6)} ${f(bx - 5.6)} ${f(by + 2)} L${f(bx + 2)} ${f(by + 3)} Z" fill="${c.beak}"/><path d="M${f(bx - 2.6)} ${f(by - 1.8)} l0.6 4" stroke="${c.groove}" stroke-width="0.9"/>`;
  if (c.bill === 'duck') s += `<path d="M${f(bx + 2)} ${f(by - 2)} L${f(bx - 6.5)} ${f(by - 1.2)} Q${f(bx - 8.6)} ${f(by + 0.6)} ${f(bx - 6.5)} ${f(by + 2.2)} L${f(bx + 2)} ${f(by + 2)} Z" fill="${c.beak}"/><path d="M${f(bx + 1.5)} ${f(by + 0.5)} L${f(bx - 7)} ${f(by + 0.6)}" stroke="${C.ink}" stroke-width="0.5" opacity="0.5"/>`;
  if (c.bill === 'rail') s += `<path d="M${f(bx + 2)} ${f(by - 1.8)} Q${f(bx - 5)} ${f(by - 1)} ${f(bx - 9)} ${f(by + 1.4)} Q${f(bx - 4)} ${f(by + 1.4)} ${f(bx + 2)} ${f(by + 1.8)} Z" fill="${c.beak}"/>${c.beakTip ? `<path d="M${f(bx - 5)} ${f(by - 0.2)} Q${f(bx - 7)} ${f(by + 0.3)} ${f(bx - 9)} ${f(by + 1.4)} Q${f(bx - 7)} ${f(by + 1.5)} ${f(bx - 5)} ${f(by + 1.5)} Z" fill="${c.beakTip}"/>` : ''}`;
  if (c.bill === 'parrot') s += `<path d="M${f(bx + 2.5)} ${f(by - 4)} C${f(bx - 4)} ${f(by - 4.6)} ${f(bx - 7)} ${f(by - 1)} ${f(bx - 5.6)} ${f(by + 4)} C${f(bx - 4.6)} ${f(by + 1.8)} ${f(bx - 3)} ${f(by + 0.6)} ${f(bx - 1)} ${f(by + 1)} L${f(bx + 2.5)} ${f(by + 2)} Z" fill="${c.beak}"/><path d="M${f(bx + 1.5)} ${f(by + 1.8)} L${f(bx - 2.4)} ${f(by + 1.6)} L${f(bx - 1)} ${f(by + 4)} L${f(bx + 1.5)} ${f(by + 4)} Z" fill="${c.beakD}"/>`;
  // Auge groß mit Glanzpunkten
  const ex = -hr * 0.3, ey = -hr * 0.15, er = c.eye || 2.8;
  if (c.ring) s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 1)}" fill="${c.ring}"/>`;
  s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${C.ink}"/><circle cx="${f(ex - er * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(er * 0.38)}" fill="#FFFFFF"/><circle cx="${f(ex + er * 0.35)}" cy="${f(ey + er * 0.35)}" r="${f(er * 0.16)}" fill="#FFFFFF"/>`;
  if (c.blush) s += `<ellipse cx="${f(ex + 1)}" cy="${f(ey + er + 2.4)}" rx="2.2" ry="1.2" fill="#E9876D" opacity="0.45"/>`;
  return s + '</g>';
}
// Ei: Grundfarbe, Flecken oder Kritzel, Glanz oben links
function egg({ w = 9, h = 12, base, dark, spots = 0, scribble = false, round = false }) {
  const rw = round ? h * 0.95 : w;
  let s = `<ellipse cx="0" cy="0" rx="${rw + 2}" ry="2.6" fill="${C.ink}" opacity="0.18"/>`;
  s += `<path d="M0 ${-2 * h} C${f(rw * 1.35)} ${-2 * h} ${f(rw * 1.1)} 0 0 0 C${f(-rw * 1.1)} 0 ${f(-rw * 1.35)} ${-2 * h} 0 ${-2 * h} Z" fill="${base}"/>`;
  s += `<path d="M${f(rw * 0.55)} ${f(-h * 1.7)} C${f(rw * 1.1)} ${f(-h * 1.1)} ${f(rw * 0.9)} ${f(-h * 0.2)} 0 0 C${f(rw * 0.7)} ${f(-h * 0.5)} ${f(rw * 0.8)} ${f(-h * 1.2)} ${f(rw * 0.55)} ${f(-h * 1.7)} Z" fill="${dark}" opacity="0.35"/>`;
  for (let i = 0; i < spots; i++) { const a = i * 2.4, r = 0.3 + 0.55 * ((i * 37) % 10) / 10;
    s += `<ellipse cx="${f(Math.cos(a) * rw * 0.6 * r + rw * 0.05)}" cy="${f(-h + Math.sin(a) * h * 0.65 * r - h * 0.1)}" rx="${f(0.7 + (i % 3) * 0.35)}" ry="${f(0.6 + (i % 2) * 0.3)}" fill="${dark}"/>`; }
  if (scribble) s += `<path d="M${f(-rw * 0.5)} ${f(-h * 1.3)} q3 -2 4 1 t5 -1 M${f(-rw * 0.3)} ${f(-h * 0.8)} q2 2 5 0 t3 1 M${f(-rw * 0.1)} ${f(-h * 1.6)} q2 -1 3 1" fill="none" stroke="${dark}" stroke-width="1" stroke-linecap="round"/>`;
  s += `<ellipse cx="${f(-rw * 0.4)}" cy="${f(-h * 1.45)}" rx="${f(rw * 0.22)}" ry="${f(h * 0.25)}" fill="#FFFFFF" opacity="0.5" transform="rotate(-20 ${f(-rw * 0.4)} ${f(-h * 1.45)})"/>`;
  return s;
}
// Proportionen einer Figur über setLook verstellen (mal: Faktor je Zahl der gewählten Variante, set: feste Werte)
const withLook = (Mod, mal = {}, set = {}, draw) => {
  const v = Mod.VARIANTS ? Mod.VARIANTS[Mod.VARIANT.id] : {}, L = { ...set };
  for (const [k, x] of Object.entries(mal)) if (typeof v[k] === 'number') L[k] = v[k] * x;
  Mod.setLook(L); const s = draw(); Mod.setLook({}); return s;
};
// Jugendkleid (Andre, 12. Dezember 2026): halbwüchsige Vögel noch nicht ganz in den Farben der Eltern, zwischen Küken und
// Gefieder. mix: Farbe a zu b, k = Anteil b. juv: jede genannte Farbe der Eltern zur Kükenfarbe hin (k Anteil Küken)
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
const juv = (Mod, to, k = 0.5) => { const v = Mod.VARIANTS[Mod.VARIANT.id], L = {};
  for (const [key, c] of Object.entries(to)) if (typeof v[key] === 'string' && v[key][0] === '#') L[key] = mix(v[key], c, k); return L; };
const ffGround = (o = {}) => `<g transform="scale(${M.flyingfox.SIZE})">${M.flyingfox.ground({ fruit: false, ...o })}</g>`;

// ---- die Arten: Ei, Baby, halbwüchsig, erwachsen (Funktionen liefern SVG mit Fußpunkt 0,0) ----
const SP = [
  { id: 'auk', name: 'Riesenalk', note: 'Küken graubraun (wie echte Alkküken), halbwüchsig graubraun-weiß, Augenfleck klein, Schnabel noch ohne Rillen',
    egg: () => egg({ w: 9, h: 13, base: '#EFE9D8', dark: '#5A4A3A', scribble: true, spots: 5 }),
    baby: () => chick({ rx: 14, ry: 13.5, hr: 10, down: '#8E8A82', downD: '#6E6A63', belly: '#D9D4C9', head: '#7E7A73', face: null, bill: 'auk', beak: '#353A40', groove: '#CFCAC0', leg: '#3A3F45', web: true, eye: 2.9, blush: true }),
    teen: () => withLook(M.auk, { head: 1.25, eye: 1.15, billLen: 0.7, h: 0.9, patchR: 0.6 }, { ...juv(M.auk, { back: '#7E7A73', backL: '#9A958C', belly: '#C9C3B6', bellyD: '#B0AA9E', patch: '#B9B4A9' }, 0.45), grooves: 0 }, () => M.auk.idle(0)), teenS: 0.62,
    adult: () => M.auk.idle(0) },
  { id: 'duck', name: 'Labradorente', note: 'Entenküken braun mit gelbem Gesicht und Augenstrich; halbwüchsig bräunlich, Kopf noch gelblich, Schnabel erst halb orange',
    egg: () => egg({ w: 7.5, h: 10, base: '#DDE3CC', dark: '#9AA38A' }),
    baby: () => chick({ rx: 12, ry: 11, hr: 8.5, down: '#7A6A4E', downD: '#5E513B', belly: '#F0D98A', head: '#F0D98A', cap: '#7A6A4E', stripe: '#5E513B', bill: 'duck', beak: '#5A5650', leg: '#E8963E', legD: '#C67A2C', web: true, eye: 2.4, blush: true }),
    teen: () => withLook(M.duck, { head_: 1.3, eye: 1.2, billLen: 0.75, neck: 0.7 }, juv(M.duck, { body: '#7A6A4E', bodyL: '#8E7D5E', belly: '#A8946A', head: '#E6CF8A', cheek: '#E6CF8A', cap: '#7A6A4E', collar: '#7A6A4E', wing: '#B8A57A', wingD: '#9E8C64', tip: '#7A6A4E', bill: '#8A7A5A' }, 0.5), () => M.duck.idle(0)), teenS: 0.7,
    adult: () => M.duck.idle(0) },
  { id: 'rail', name: 'Ralle', note: 'Rallenküken sind schwarze Flaumbälle mit hellem Schnabel (wie in echt); halbwüchsig dunkles Rostbraun, noch zottig',
    egg: () => egg({ w: 7, h: 9.5, base: '#EDE0C4', dark: '#8A5A3E', spots: 12 }),
    baby: () => chick({ rx: 12, ry: 11.5, hr: 8.5, down: '#2F2C2B', downD: '#1F1D1C', belly: '#433E3B', head: '#2F2C2B', bill: 'rail', beak: '#EBD9A6', beakTip: '#D2553E', leg: '#5A4A44', eye: 2.4, ring: '#6A625C', tuft: '#4A4542' }),
    teen: () => withLook(M.rail, { headR: 1.3, eyeR: 1.5, beakLen: 0.6 }, { ...juv(M.rail, { body: '#3A3532', bodyL: '#4E4744', bodyD: '#2A2624', wing: '#2F2B2A', throat: '#5A524D', leg: '#5A4A44', legD: '#4A3C37' }, 0.5), shag: true }, () => M.rail.idle(0)), teenS: 0.72,
    adult: () => M.rail.idle(0) },
  { id: 'parrot', name: 'Breitschnabelpapagei', note: 'Küken hellgrauer Flaum, großer weicher Schnabel; halbwüchsig blasser Schiefer, Schnabel noch rosa-rot, Haube kurz',
    egg: () => egg({ w: 8, h: 9.5, base: '#F7F4EC', dark: '#C9C2B2', round: true }),
    baby: () => chick({ rx: 12.5, ry: 12, hr: 10, down: '#AEB8C1', downD: '#8E99A3', belly: '#C9D1D8', head: '#AEB8C1', bill: 'parrot', beak: '#E58A78', beakD: '#C46A5A', leg: '#7E8A94', eye: 2.8, ring: '#F7EEDC', blush: false, tuft: '#C9D1D8' }),
    teen: () => withLook(M.parrot, { headR: 1.25, eye: 1.3, tail: 0.55, crest: 0.5 }, juv(M.parrot, { body: '#AEB8C1', bodyD: '#8E99A3', bodyL: '#C9D1D8', belly: '#C9D1D8', wing: '#8E99A3', wingD: '#7A858F', head: '#AEB8C1', headL: '#C9D1D8', crestC: '#8E99A3', beak: '#E58A78', beakD: '#C46A5A', face: '#E6EAED' }, 0.5), () => M.parrot.idle(0)), teenS: 0.72,
    adult: () => M.parrot.idle(0) },
  { id: 'lemur', name: 'Katta-Riese', note: 'Säuger, kein Ei: großer Kopf, Riesenaugen, kurzer Schwanz',
    baby: () => withLook(M.lemur, { head: 1.45, eye: 1.25, bulk: 0.85, tail: 0.65, snoutL: 0.6 }, {}, () => M.lemur.idle(0)), babyS: 0.45,
    teen: () => withLook(M.lemur, { head: 1.2, eye: 1.1, bulk: 0.92, tail: 0.85, snoutL: 0.8 }, {}, () => M.lemur.idle(0)), teenS: 0.7,
    adult: () => M.lemur.idle(0) },
  { id: 'flyingfox', name: 'Flughund', note: 'Säuger, kein Ei: Jungtier mit großem Kopf, kleine Flügel',
    baby: () => withLook(M.flyingfox, { head: 1.5, eye: 1.6, snout: 0.6, wingS: 0.8 }, {}, () => ffGround()), babyS: 0.55,
    teen: () => withLook(M.flyingfox, { head: 1.2, eye: 1.25, snout: 0.85 }, {}, () => ffGround()), teenS: 0.75,
    adult: () => ffGround() },
  { id: 'pika', name: 'Pfeifhase', note: 'schon winzig: Baby fast nur Kopf und Ohren',
    baby: () => withLook(M.pika, { head_: 1.3, eye: 1.25, ears: 1.15 }, {}, () => M.pika.idle(0)), babyS: 0.55,
    teen: () => withLook(M.pika, { head_: 1.12, eye: 1.1 }, {}, () => M.pika.idle(0)), teenS: 0.78,
    adult: () => M.pika.idle(0) },
  { id: 'tortoise', name: 'Riesenschildkröte', note: 'Schlüpfling wie die Eltern in klein, Ei kugelrund',
    egg: () => egg({ w: 9, h: 9, base: '#F4F0E4', dark: '#CFC7B4', round: true }),
    baby: () => M.tortoise.idle(0), babyS: 0.32,
    teen: () => M.tortoise.idle(0), teenS: 0.6,
    adult: () => M.tortoise.idle(0) },
  { id: 'skink', name: 'Riesenskink', note: 'Schlüpfling mit hellen Jugendstreifen, die später verblassen',
    egg: () => egg({ w: 6.5, h: 9.5, base: '#EDE6D6', dark: '#BDB29A' }),
    baby: () => withLook(M.skink, {}, { stripes: '#F2DDB0' }, () => M.skink.idle(0)), babyS: 0.45,
    teen: () => withLook(M.skink, {}, { stripes: '#D9B988' }, () => M.skink.idle(0)), teenS: 0.7,
    adult: () => M.skink.idle(0) },
];

const PW = 900, PH = 430, BIG = 2.6, GAME = 0.8;
const T = (x, y, t, s = 12, b = false) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" ${b ? 'font-weight="bold"' : ''} fill="#2C3A44">${t}</text>`;
const g = (x, y, sc, svg) => `<g transform="translate(${x} ${y}) scale(${f(sc)})">${svg}</g>`;
let body = '';
SP.forEach((sp, i) => {
  const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH, bs = sp.babyS || 1, ts = sp.teenS || 1;
  const cols = [sp.egg && ['Ei', sp.egg, 1], ['Baby', sp.baby, bs], ['halbwüchsig', sp.teen, ts], ['erwachsen', sp.adult, 1]].filter(Boolean);
  let cells = '';
  // groß: alle im selben Maßstab, damit die Größen stimmen (erwachsen etwas kleiner, wenn er sonst nicht passt)
  const big = ['lemur', 'tortoise'].includes(sp.id) ? 1.6 : BIG;
  cols.forEach(([lab, fn, s], k) => { const cx = 110 + k * 190; cells += g(cx, 255, big * s, fn()) + T(cx - 30, 285, lab); });
  // Spielgröße: Ivy, Dodo-Baby, dann die Stufen
  let row = g(40, PH - 22, GAME, girl.idle(0)) + g(95, PH - 22, GAME, DB.babyIdle(0));
  cols.forEach(([lab, fn, s], k) => { row += g(160 + k * 70, PH - 22, GAME * s, fn()); });
  body += `<g transform="translate(${x0} ${y0})"><rect width="${PW}" height="${PH}" fill="#EEF0E6"/><rect y="${PH - 110}" width="${PW}" height="110" fill="#D6CDB4"/>
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
    ${T(18, 32, sp.name, 22, true)}${T(20, 54, sp.note, 13)}${cells}${row}${T(20, PH - 6, 'Spielgröße: Ivy, Dodo-Baby, dann die Stufen', 11)}</g>`;
});
const W = 2 * PW, H = Math.ceil(SP.length / 2) * PH;
const out = path.join(__dirname, 'jungtiere-entwuerfe.svg');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}${DB.DEFS}</defs>${body}</svg>`;
fs.writeFileSync(out, svg);
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png'), fullPage: true }); await b.close();
  console.log(out.replace('.svg', '.png'));
})();
