// Laufbahn der Forscher (plan.md 3b.12b): 4 Entwürfe, wie man die Stufen am Aussehen sieht.
// Je Zeile: Assistent, Forscher, Expertin, Koryphäe (vorn), Koryphäe von hinten (so sieht man sie beim Studieren), Ruhestand.
// Unten alle Koryphäen in Spielgröße neben Ivy. node forscher-stufen.cjs → forscher-stufen.svg (PNG: node svg-png.cjs)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const W = require('./worker.cjs');

const BASE = { hair: '#B5532E', hairD: '#8F4022', hs: 'bun', skin: ['#F3CDB0', '#E0B492'] };   // rC
const FIELD = { reptiles: '#5E9B5A', birds: '#3E9E9A', mammals: '#E9876D' };
const FC = FIELD.reptiles;   // Beispiel: Reptilienforscherin
const ink = '#2C3A44', cream = '#F7EEDC', coral = '#E9876D', teal = '#3E9E9A';
const KHAKI = '#C2A872', KHAKI_D = '#A68C58', BROWN = '#8C6440', BROWN_L = '#B9774A';

// ---- Teile vorn (mid: über dem Kittel, unter Kopf und vorderem Arm) ----
const pens = `<path d="M-9.4 -68.5 L-9 -62.5" stroke="${coral}" stroke-width="1.6" stroke-linecap="round"/><path d="M-7.4 -67.5 L-7.2 -62.5" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>`;
const nameTag = `<rect x="5" y="-67" width="7.5" height="5" rx="0.8" fill="${cream}" stroke="${ink}" stroke-width="0.6"/><path d="M6.4 -64.6 L11 -64.6" stroke="${teal}" stroke-width="1.2"/>`;
const rosette = (c) => `<path d="M6 -58 L4.6 -50 L7 -52 L8.4 -49.6 L9 -58 Z" fill="${coral}"/><circle cx="7.5" cy="-59.5" r="3.6" fill="${c}" stroke="${cream}" stroke-width="1"/><circle cx="7.5" cy="-59.5" r="1.4" fill="${cream}"/>`;
const strapF = `<path d="M-10.5 -73 L13 -42" stroke="${BROWN}" stroke-width="2.6"/>`;
const bagF = `<path d="M7 -45 L19 -45 L18.5 -31 L7.5 -31 Z" fill="${BROWN_L}"/><path d="M7 -45 L19 -45 L19 -39 L7 -40 Z" fill="${BROWN}"/><rect x="11.6" y="-41.5" width="2.6" height="2.4" fill="${KHAKI}"/>`;
const binoF = `<path d="M-5 -75 L-2 -62 M6 -75 L4 -62" stroke="${ink}" stroke-width="0.9" fill="none"/><g transform="translate(1 -59)"><rect x="-5.2" y="-3.5" width="4.6" height="8" rx="1.6" fill="${ink}"/><rect x="0.6" y="-3.5" width="4.6" height="8" rx="1.6" fill="#3A4650"/><rect x="-1" y="-1.5" width="2.2" height="3" fill="#5D6F7A"/></g>`;
const scarfF = (c) => `<path d="M-6.5 -76.5 L8.5 -76.5 L1.4 -65 Z" fill="${c}"/><path d="M1 -76.5 L8.5 -76.5 L1.4 -65 Z" fill="#000" opacity="0.15"/><circle cx="1.2" cy="-74.6" r="2" fill="${c}"/>`;
const vestF = `<path d="M-12 -73 L-4 -73 L-5 -38 L-13.8 -38 Z M4 -73 L12 -73 L14 -38 L4.6 -38 Z" fill="${KHAKI}"/><path d="M8 -73 L12 -73 L14 -38 L8.4 -38 Z" fill="${KHAKI_D}"/>` +
  `<rect x="-12" y="-62" width="6" height="5" fill="${KHAKI_D}"/><rect x="5.4" y="-62" width="6" height="5" fill="${KHAKI_D}"/><rect x="-12.6" y="-49" width="6.5" height="6" fill="${KHAKI_D}"/><rect x="5.8" y="-49" width="6.5" height="6" fill="${KHAKI_D}"/>`;
const skirtF = (c, d) => `<path d="M-14.5 -29 L14.5 -29 L16 -15 L-16 -15 Z" fill="${c}"/><path d="M3.5 -29 L14.5 -29 L16 -15 L4 -15 Z" fill="${d}"/><path d="M-0.4 -29 L-0.6 -15" stroke="${d}" stroke-width="1"/>`;
const mug = (h) => `<g transform="translate(${h[0].toFixed(1)} ${(h[1] - 1).toFixed(1)})"><rect x="-3.6" y="-4" width="7.2" height="8" rx="1" fill="${cream}"/><path d="M3.6 -2 C7 -2 7 3 3.6 3" fill="none" stroke="${cream}" stroke-width="1.4"/><rect x="-3.6" y="-1" width="7.2" height="2" fill="${coral}"/>` +
  `<path d="M-1 -7 C-2 -9 0 -10 -1 -12 M2 -7 C1 -9 3 -10 2 -12" stroke="#FFFFFF" stroke-width="0.9" fill="none" opacity="0.8"/></g>`;
const book = (h) => `<g transform="translate(${h[0].toFixed(1)} ${h[1].toFixed(1)}) rotate(-8)"><rect x="-4" y="-6" width="9" height="12" fill="${FC}"/><rect x="-4" y="-6" width="1.6" height="12" fill="#000" opacity="0.2"/><rect x="-1" y="-3" width="4.4" height="1.2" fill="${cream}"/></g>`;

// ---- Teile hinten (after: über Rücken und Kopf) ----
const strapB = `<path d="M11 -73 L-12 -42" stroke="${BROWN}" stroke-width="2.6"/>`;
const bagB = `<path d="M-19 -45 L-7 -45 L-7.5 -31 L-18.5 -31 Z" fill="${BROWN_L}"/><path d="M-19 -45 L-7 -45 L-7 -40 L-19 -39 Z" fill="${BROWN}"/>`;
const vestB = `<path d="M-12 -73 L12 -73 L13.8 -38 L-13.6 -38 Z" fill="${KHAKI}"/><path d="M3 -73 L12 -73 L13.8 -38 L3.4 -38 Z" fill="${KHAKI_D}"/><path d="M-11 -58 L11.6 -58" stroke="${KHAKI_D}" stroke-width="1.4"/>`;
const binoStrapB = `<path d="M-6 -75 C-8 -72 6 -72 4 -75" stroke="${ink}" stroke-width="0.9" fill="none"/>`;
const skirtB = (c, d) => `<path d="M-14.5 -29 L14.5 -29 L16 -15 L-16 -15 Z" fill="${c}"/><path d="M3.5 -29 L14.5 -29 L16 -15 L4 -15 Z" fill="${d}"/><path d="M-0.7 -29 L-0.8 -15" stroke="${d}" stroke-width="1.2"/>`;

const SUN = (band) => ({ hat: 'sun', hatC: '#E3CF9C', hatD: '#C4AE76', hatBand: band });
const CARDIGAN = (c, d) => ({ overall: true, coat: c, coatD: d, pants: '#5D6F7A', pantsD: '#4A5A64' });

// Stufen je Entwurf: { look, mid, back (after von hinten), after (Gegenstand in der Hand) }
// Runde 2 (Andre, 23. Dezember 2026): A (Abzeichen) mit Kittelfarbe kombinieren, keine Hüte;
// Ruhestand = Hut und langer Mantel (aus D)
const coat = (c, d) => ({ coat: c, coatD: d });
const RETIRE = { look: { coat: '#3F6E58', coatD: '#335B48', ...SUN(coral) }, mid: skirtF('#3F6E58', '#335B48') + scarfF(coral), back: skirtB('#3F6E58', '#335B48'),
  label: 'Hut und langer Mantel' };
const badges = (i, rc) => [{}, { mid: pens }, { mid: pens + nameTag }, { look: { specs: true }, mid: pens + nameTag + rosette(rc) }][i];
const withCoats = (coats, rc) => coats.map((c, i) => { const b = badges(i, rc); return { ...b, look: { ...(b.look || {}), ...(c || {}) } }; });
const V2 = {
  A1: { title: 'Sand', label: 'weiß → creme → sand → hellbraun; neutral, verwechselt sich mit keiner Seltenheitsfarbe',
    st: withCoats([null, coat('#F3E6C8', '#DDCDA8'), coat('#DCC59A', '#C4AC7E'), coat('#B98E62', '#9E774F')], teal), retire: RETIRE },
  A2: { title: 'Erst die Koryphäe farbig', label: 'weiß bleibt bis Expertin, nur die Koryphäe trägt einen dunklen Kittel (Schiefer)',
    st: withCoats([null, null, null, coat('#4E6270', '#3F505C')], coral), retire: RETIRE },
  A3: { title: 'Fachgebiet-Farbe', label: 'Kittel wird Stufe für Stufe kräftiger in der Farbe des Fachgebiets (hier Reptilien); Achtung: grün = normal, blau = selten',
    st: withCoats([null, coat('#E4EFD6', '#CFDDBE'), coat('#B8D39A', '#A0BE82'), coat('#6E9E5E', '#5A8A4C')], coral), retire: RETIRE },
  A4: { title: 'Grau-Blau', label: 'weiß → hellgrau → taubenblau → nachtblau',
    st: withCoats([null, coat('#E6E8E6', '#CED2D0'), coat('#AFC0CC', '#98AAB7'), coat('#3B4F63', '#2F4052')], coral), retire: RETIRE },
};
const V = {
  A: { title: 'Abzeichen', label: 'immer der Kittel; Stifte, Namensschild, Rosette in der Fachgebiet-Farbe, Brille',
    st: [{}, { mid: pens }, { mid: pens + nameTag }, { look: { specs: true }, mid: pens + nameTag + rosette(FC) }],
    retire: { look: { ...CARDIGAN('#9C7350', '#835E40'), specs: true }, after: mug, label: 'Strickjacke, Tasse' } },
  B: { title: 'Feldausrüstung', label: 'Kittel bleibt; Umhängetasche, Fernglas, Sonnenhut',
    st: [{}, { mid: strapF + bagF, back: strapB + bagB }, { mid: strapF + bagF + binoF, back: strapB + bagB + binoStrapB },
      { look: SUN(BROWN), mid: strapF + bagF + binoF, back: strapB + bagB + binoStrapB }],
    retire: { look: { ...CARDIGAN('#6E8B4E', '#5A7340'), ...SUN(coral) }, after: mug, label: 'Gartenjacke, Hut, Tasse' } },
  C: { title: 'Fachgebiet-Farbe', label: 'Halstuch in der Fachgebiet-Farbe, dann Feldweste, dann Hut mit farbigem Band',
    st: [{}, { mid: scarfF(FC) }, { mid: vestF + scarfF(FC), back: vestB }, { look: SUN(FC), mid: vestF + scarfF(FC), back: vestB }],
    retire: { look: { ...CARDIGAN(KHAKI, KHAKI_D) }, mid: scarfF(FC), after: book, label: 'alte Weste, Halstuch, Buch' } },
  D: { title: 'Kleidung wechselt', label: 'Kittel → Kittel mit Halstuch → Feldjacke → langer Mantel mit Hut',
    st: [{}, { mid: scarfF(FC) }, { look: { coat: KHAKI, coatD: KHAKI_D }, mid: scarfF(FC) },
      { look: { coat: '#3F6E58', coatD: '#335B48', ...SUN(FC) }, mid: skirtF('#3F6E58', '#335B48') + scarfF(FC), back: skirtB('#3F6E58', '#335B48') }],
    retire: { look: { ...CARDIGAN('#4A6A82', '#3D586C'), specs: true }, after: book, label: 'Pullover, Lesebrille, Buch' } },
};
const TITLES = ['Assistent', 'Forscher', 'Expertin', 'Koryphäe'];

const front = (s, hands) => W.front({ ...BASE, ...(s.look || {}) }, { bob: -0.3, roll: 0.4, swing: 0.1, mid: s.mid || '',
  ...(s.after ? { hands: { near: [4, -52], far: [17.5, -46] }, after: s.after } : {}) });
const back = (s) => W.backV({ ...BASE, ...(s.look || {}) }, { bob: -0.3, roll: 0.4, swing: 0.1, after: s.back || '' });

const font = 'font-family="Trebuchet MS, Arial"';
const COLW = 118, LEFT = 200, RH = 300, BIG = 1.85;
const ROUND2 = true; const VV = ROUND2 ? V2 : V; const ids = Object.keys(VV);
const WID = LEFT + COLW * 6 + 30;
let body = '';
ids.forEach((id, r) => {
  const v = VV[id], y0 = r * RH;
  body += `<g transform="translate(0 ${y0})"><rect width="${WID}" height="${RH}" fill="${r % 2 ? '#DED4C0' : '#D8CDB8'}"/><rect y="${RH - 50}" width="${WID}" height="50" fill="#B9A98C"/>
    <text x="16" y="40" ${font} font-size="30" font-weight="bold" fill="${ink}">${id}</text>
    <text x="66" y="38" ${font} font-size="17" font-weight="bold" fill="${ink}">${v.title}</text>
    <foreignObject x="16" y="52" width="${LEFT - 26}" height="120"><div xmlns="http://www.w3.org/1999/xhtml" style="font:13px Trebuchet MS, Arial;color:${ink}">${v.label}</div></foreignObject>`;
  const cells = [...v.st.map((s) => front(s)), back(v.st[3]), front(v.retire)];
  const caps = [...TITLES, 'Koryphäe hinten', 'Ruhestand'];
  cells.forEach((svg, c) => {
    const x = LEFT + c * COLW + COLW / 2;
    if (c === 4) body += `<path d="M${x - COLW / 2 + 4} 20 L${x - COLW / 2 + 4} ${RH - 60}" stroke="${ink}" stroke-width="1" stroke-dasharray="4 4" opacity="0.4"/>`;
    body += `<g transform="translate(${x} ${RH - 58}) scale(${BIG})">${svg}</g><text x="${x}" y="${RH - 20}" text-anchor="middle" ${font} font-size="14" fill="${ink}">${caps[c]}</text>`;
  });
  body += `<text x="${LEFT + 5 * COLW + COLW / 2}" y="${RH - 6}" text-anchor="middle" ${font} font-size="11" fill="${ink}">${v.retire.label}</text></g>`;
});
// Spielgröße: alle Koryphäen und Assistenten neben Ivy
const y0 = ids.length * RH, GH = 200;
let row = '';
ids.forEach((id, i) => {
  const x = 90 + i * 150;
  row += `<g transform="translate(${x} ${GH - 40}) scale(0.8)">${front(VV[id].st[0])}</g><g transform="translate(${x + 45} ${GH - 40}) scale(0.8)">${front(VV[id].st[3])}</g>` +
    `<text x="${x + 22}" y="${GH - 12}" text-anchor="middle" ${font} font-size="14" font-weight="bold" fill="${ink}">${id}</text>`;
});
body += `<g transform="translate(0 ${y0})"><rect width="${WID}" height="${GH}" fill="#D8CDB8"/><rect y="${GH - 50}" width="${WID}" height="50" fill="#B9A98C"/>
  <text x="16" y="30" ${font} font-size="16" font-weight="bold" fill="${ink}">Spielgröße: Assistent und Koryphäe je Entwurf, rechts Ruhestand und Ivy</text>${row}
  <g transform="translate(${WID - 140} ${GH - 40}) scale(0.8)">${front(RETIRE)}</g><g transform="translate(${WID - 70} ${GH - 40}) scale(0.8)">${girl.idle(0)}</g><text x="${WID - 70}" y="${GH - 12}" text-anchor="middle" ${font} font-size="13" fill="${ink}">Ivy</text></g>`;
const H = y0 + GH;
const out = path.join(__dirname, ROUND2 ? 'forscher-stufen-2.svg' : 'forscher-stufen.svg');
fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WID} ${H}" width="${WID}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(out);
