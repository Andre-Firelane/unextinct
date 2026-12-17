// Fackel und alte Feuerstelle der Höhlenmenschen (Bärenhöhle, plan.md 6d.7 neues Konzept): Ivy zündet an der Feuerstelle eine
// Fackel an (E), die Flamme sitzt in ihrer Hand wie der Futterbeutel; das Licht ist warm und flackert (Andre).
// torch(o): Fackel, Griff unten bei (0,0), schräg nach oben; o.p 0…1 Flammenflackern, o.lit false = aus (nur Glut/Rauch)
// hearth(o): Feuerstelle, Mitte (0,0) am Boden (iso flach); o.lit: brennt, sonst kalt mit Resten
// Entwürfe A–D sind nur Einstellungen (VARIANTS), siehe torch-varianten.cjs.
const { f } = require('./rig.cjs');

const VARIANTS = {
  A: { label: 'Ast mit Fellwickel und Harz: brauner Stock, dunkle Wicklung, kräftige Flamme',
    stick: '#8A5E36', stickD: '#6A4626', wrap: '#4A3A30', wrapL: '#6A5646', len: 26, flame: 1 },
  B: { label: 'Knochenfackel: Röhrenknochen als Griff, oben Fellwicklung (passt zu den Knochen in der Höhle)',
    stick: '#E6DCC6', stickD: '#C4B89E', wrap: '#5A4436', wrapL: '#7A6050', len: 24, flame: 0.95, bone: true },
  C: { label: 'Kienspan-Bündel: dünne Späne mit Sehne gebunden, breite, unruhige Flamme',
    stick: '#B08A5A', stickD: '#8A6A40', wrap: '#6E4A2E', wrapL: '#8E6A46', len: 25, flame: 1.15, bundle: true },
  D: { label: 'Birkenrinde: weißer Rindenwickel mit schwarzen Streifen um einen Stock (fällt im Dunkeln gut auf)',
    stick: '#7A5232', stickD: '#5A3A22', wrap: '#EDE6D8', wrapL: '#2C2622', len: 26, flame: 1, birch: true },
};
const VARIANT = { id: 'A' };   // gewählt (Andre, 16. Dezember 2026): Ast mit Fellwickel und Harz
const V = () => VARIANTS[VARIANT.id];
const P = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + ' Z';

// Flamme: drei Schichten (dunkelorange, orange, gelb), Spitzen züngeln mit p; Fußpunkt (0,0), k Größe
function flame(p, k = 1) {
  const w = (i, a) => Math.sin(2 * Math.PI * (p * (1 + i * 0.37) + a));
  const layer = (s, col, ph) => {
    const h = 15 * s * k * (1 + 0.12 * w(1, ph)), bw = 6.2 * s * k;
    return `<path d="${P([[-bw, 0], [-bw * 0.9, -h * 0.35], [-bw * 0.4 + w(2, ph) * 1.2, -h * 0.7], [w(0, ph) * 1.8, -h], [bw * 0.5 + w(3, ph), -h * 0.62], [bw * 0.95, -h * 0.3], [bw, 0], [0, bw * 0.35]])}" fill="${col}"/>`;
  };
  return `<circle cx="0" cy="${f(-6 * k)}" r="${f(16 * k)}" fill="#FFB347" opacity="0.18"/>` + layer(1, '#E8562A', 0) + layer(0.74, '#F7932E', 0.3) + layer(0.46, '#FFD65A', 0.6);
}

function torch(o = {}) {
  const v = V(), p = o.p || 0, lit = o.lit !== false, L = v.len;
  let s = '';
  // Griff (schräg nach rechts oben gehalten: in eigenen Koordinaten senkrecht, gedreht von außen)
  if (v.bone) s += `<path d="${P([[-1.6, 2], [1.6, 2], [1.4, -L + 6], [-1.4, -L + 6]])}" fill="${v.stick}"/><ellipse cx="0" cy="2.4" rx="3" ry="2" fill="${v.stick}"/><path d="M0.6 1 L0.6 ${-L + 7}" stroke="${v.stickD}" stroke-width="1"/>`;
  else if (v.bundle) for (const dx of [-1.8, -0.6, 0.6, 1.8]) s += `<path d="M${dx} 2 L${f(dx * 1.6)} ${-L + 4}" stroke="${dx > 0 ? v.stickD : v.stick}" stroke-width="1.4" stroke-linecap="round"/>`;
  else s += `<path d="${P([[-1.5, 2], [1.5, 2], [1.3, -L + 6], [-1.3, -L + 6]])}" fill="${v.stick}"/><path d="M0.5 1 L0.4 ${-L + 7}" stroke="${v.stickD}" stroke-width="1"/>`;
  // Kopf (Wicklung)
  const top = -L + 6;
  if (v.bundle) s += `<path d="M-3 ${top + 4} L3 ${top + 4}" stroke="${v.wrap}" stroke-width="1.8"/><path d="M-3.2 ${top - 3} L3.2 ${top - 3}" stroke="${v.wrapL}" stroke-width="1.4"/>`;
  else {
    s += `<path d="${P([[-3.4, top + 3], [3.4, top + 3], [3.8, top - 6], [-3.8, top - 6]])}" fill="${v.wrap}"/>`;
    s += v.birch ? [top + 1, top - 2.5, top - 5].map((y) => `<path d="M-3.4 ${y} L-0.6 ${y - 0.4} M1.2 ${y - 0.2} L3.2 ${y}" stroke="${v.wrapL}" stroke-width="0.9"/>`).join('')
      : `<path d="M-3.6 ${top} L3.6 ${top - 1.5} M-3.6 ${top - 3.5} L3.6 ${top - 5}" stroke="${v.wrapL}" stroke-width="1"/>`;
  }
  if (lit) s += `<g transform="translate(0 ${top - 5})">${flame(p, v.flame)}</g>`;
  else s += `<circle cx="0" cy="${top - 5}" r="1.6" fill="#E8562A" opacity="0.6"/><path d="M0 ${top - 7} q-3 -5 0 -9 q3 -4 0 -9" fill="none" stroke="#9A948C" stroke-width="1.2" opacity="0.5"/>`;
  return s;
}

// Feuerstelle: Steinring (iso flach), Asche, angekohlte Äste, ein paar Knochen, dazu zwei Fackeln an die Wand gelehnt
function hearth(o = {}) {
  const v = V(), lit = !!o.lit, p = o.p || 0;
  let s = `<ellipse cx="0" cy="0" rx="34" ry="15" fill="#2E2826" opacity="0.35"/>`;
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2, x = Math.cos(a) * 28, y = Math.sin(a) * 12, r = 4.2 + (i * 7 % 3);
    s += `<path d="${P([[x - r, y], [x - r * 0.5, y - r * 0.7], [x + r * 0.6, y - r * 0.6], [x + r, y + 0.5], [x + r * 0.3, y + r * 0.5], [x - r * 0.6, y + r * 0.4]])}" fill="${i % 2 ? '#6E6862' : '#827C74'}"/>`;
  }
  s += `<ellipse cx="0" cy="0" rx="21" ry="8.5" fill="#3A3532"/><ellipse cx="-2" cy="1" rx="14" ry="5.5" fill="#575250"/>`;   // Asche
  s += `<path d="M-14 2 L10 -3" stroke="#2A221E" stroke-width="3" stroke-linecap="round"/><path d="M-8 -4 L14 3" stroke="#3A2E26" stroke-width="2.6" stroke-linecap="round"/>`;   // angekohlte Äste
  s += `<path d="M18 9 l9 -2" stroke="#E6DCC6" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="9" r="1.6" fill="#E6DCC6"/><circle cx="27" cy="7" r="1.6" fill="#E6DCC6"/>`;   // Knochen
  if (lit) s += `<g transform="translate(0 0)">${flame(p, 1.35)}</g>`;
  else s += `<circle cx="-3" cy="-1" r="2" fill="#E8562A" opacity="0.55"/><circle cx="4" cy="1" r="1.4" fill="#F7932E" opacity="0.5"/>`;   // letzte Glut
  // zwei Fackeln, an einen Stein gelehnt (aus): eine nimmt Ivy
  // o.taken: Ivy hat eine genommen, nur noch eine lehnt da
  if (!o.taken) s += `<g transform="translate(-40 -4) rotate(-20)">${torch({ lit: false })}</g>`;
  s += `<g transform="translate(-34 -2) rotate(-8)">${torch({ lit: false })}</g>`;
  return s;
}

module.exports = { VARIANTS, VARIANT, torch, hearth, flame };
