// Junge der kleinen Vogelarten für die Aufzuchtstation (plan.md 7.0c, Entwürfe in jungtiere-entwuerfe.cjs, Andre
// 12. Dezember 2026: „passen alle“): Riesenalk, Labradorente, Ralle, Papagei. Wie dodobaby.cjs je Art:
//   egg (wackelt), Baby (Flaumküken): babyIdle, babyWalk, babyJoy, babySleep, babyIdleBack, babyWalkBack
//   halbwüchsig (Mini-Eltern im Jugendkleid, Bewegungen der Eltern-Figur): teenIdle, teenWalk, teenJoy, teenEat, teenIdleBack, teenWalkBack
// Alk und Ente werden im Spiel nur von vorn gezeichnet: ihre halbwüchsigen „von hinten“ sind die gespiegelten Vorderbilder.
// Seltene Eltern vererben ihre Farben: dieselben Ids wie bei den Eltern (RARE), Küken um 60 % der Farbänderung verschoben,
// Jugendkleid aus den Elternfarben gemischt. module.exports = { aukbaby, duckbaby, railbaby, parrotbaby, parakeetbaby } (für build-art).
const { C } = require('./chars.cjs');
const { TAU, f, bump, footCycle, STILL } = require('./rig.cjs');

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('').toUpperCase();
const shift = (base, from, to, k) => '#' + hex(base).map((v, i) => Math.max(0, Math.min(255, Math.round(v + (hex(to)[i] - hex(from)[i]) * k))).toString(16).padStart(2, '0')).join('').toUpperCase();
const isCol = (x) => typeof x === 'string' && x[0] === '#';
const breathe = (p, k = 1) => 0.5 + 0.5 * Math.sin(TAU * p * k);
const mirror = (svg) => `<g transform="scale(-1 1)">${svg}</g>`;

// ---- Arten: Küken (Maße, Farben, Schnabel), Ei, Jugendkleid (Proportionen mal, feste Werte set, Farben zu den Küken hin) ----
const SPECIES = {
  auk: { mod: './auk.cjs', egg: { w: 9, h: 13, base: '#EFE9D8', dark: '#5A4A3A', scribble: true, spots: 5 },
    chick: { rx: 14, ry: 13.5, hr: 10, legLen: 3, down: '#8E8A82', downD: '#6E6A63', downL: '#ABA79F', belly: '#D9D4C9', head: '#7E7A73', bill: 'auk', beak: '#353A40', groove: '#CFCAC0', leg: '#3A3F45', legD: '#2C3034', web: true, eye: 2.9, blush: true },
    // welche Elternfarbe welche Kükenfarbe verschiebt (seltene Eltern)
    inherit: { down: 'back', downD: 'back', downL: 'backL', head: 'back', belly: 'belly', beak: 'bill', leg: 'foot', legD: 'foot' },
    teen: { s: 0.62, mal: { head: 1.25, eye: 1.15, billLen: 0.7, h: 0.9, patchR: 0.6 }, set: { grooves: 0 }, k: 0.45,
      juv: { back: '#7E7A73', backL: '#9A958C', belly: '#C9C3B6', bellyD: '#B0AA9E', patch: '#B9B4A9' },
      anim: { idle: 'idle', walk: 'walk', joy: 'joy', eat: 'gulp' }, back: false } },
  duck: { mod: './duck.cjs', egg: { w: 7.5, h: 10, base: '#DDE3CC', dark: '#9AA38A' },
    chick: { rx: 12, ry: 11, hr: 8.5, legLen: 3, down: '#7A6A4E', downD: '#5E513B', downL: '#94835F', belly: '#F0D98A', head: '#F0D98A', cap: '#7A6A4E', stripe: '#5E513B', bill: 'duck', beak: '#5A5650', leg: '#E8963E', legD: '#C67A2C', web: true, eye: 2.4, blush: true },
    inherit: { down: 'body', downD: 'body', downL: 'bodyL', cap: 'cap', stripe: 'cap', belly: 'head', head: 'head', leg: 'leg', legD: 'leg' },
    teen: { s: 0.7, mal: { head_: 1.3, eye: 1.2, billLen: 0.75, neck: 0.7 }, set: {}, k: 0.5,
      juv: { body: '#7A6A4E', bodyL: '#8E7D5E', belly: '#A8946A', head: '#E6CF8A', cheek: '#E6CF8A', cap: '#7A6A4E', collar: '#7A6A4E', wing: '#B8A57A', wingD: '#9E8C64', tip: '#7A6A4E', bill: '#8A7A5A' },
      anim: { idle: 'idle', walk: 'walk', joy: 'joy', eat: 'call' }, back: false } },
  rail: { mod: './rail.cjs', egg: { w: 7, h: 9.5, base: '#EDE0C4', dark: '#8A5A3E', spots: 12 },
    chick: { rx: 12, ry: 11.5, hr: 8.5, legLen: 3, down: '#2F2C2B', downD: '#1F1D1C', downL: '#4A4542', belly: '#433E3B', head: '#2F2C2B', bill: 'rail', beak: '#EBD9A6', beakTip: '#D2553E', leg: '#5A4A44', legD: '#4A3C37', eye: 2.4, ring: '#6A625C', tuft: '#4A4542' },
    inherit: { down: 'body', downD: 'bodyD', downL: 'bodyL', belly: 'body', head: 'body', tuft: 'bodyL', beak: 'beak', leg: 'leg', legD: 'legD' },
    teen: { s: 0.72, mal: { headR: 1.3, eyeR: 1.5, beakLen: 0.6 }, set: { shag: true }, k: 0.5,
      juv: { body: '#3A3532', bodyL: '#4E4744', bodyD: '#2A2624', wing: '#2F2B2A', throat: '#5A524D', leg: '#5A4A44', legD: '#4A3C37' },
      anim: { idle: 'idle', walk: 'walk', joy: 'joy', eat: 'call', idleBack: 'idleBack', walkBack: 'walkBack' }, back: true } },
  parrot: { mod: './parrot.cjs', egg: { w: 8, h: 9.5, base: '#F7F4EC', dark: '#C9C2B2', round: true },
    chick: { rx: 12.5, ry: 12, hr: 10, legLen: 3, down: '#AEB8C1', downD: '#8E99A3', downL: '#C9D1D8', belly: '#C9D1D8', head: '#AEB8C1', bill: 'parrot', beak: '#E58A78', beakD: '#C46A5A', leg: '#7E8A94', legD: '#66717A', eye: 2.8, ring: '#F7EEDC', tuft: '#C9D1D8' },
    inherit: { down: 'body', downD: 'bodyD', downL: 'bodyL', belly: 'belly', head: 'head', tuft: 'headL', beak: 'beak', beakD: 'beakD' },
    teen: { s: 0.72, mal: { headR: 1.25, eye: 1.3, tail: 0.55, crest: 0.5 }, set: {}, k: 0.5,
      juv: { body: '#AEB8C1', bodyD: '#8E99A3', bodyL: '#C9D1D8', belly: '#C9D1D8', wing: '#8E99A3', wingD: '#7A858F', head: '#AEB8C1', headL: '#C9D1D8', crestC: '#8E99A3', beak: '#E58A78', beakD: '#C46A5A', face: '#E6EAED' },
      anim: { idle: 'idleGround', walk: 'walk', joy: 'joy', eat: 'chatter', idleBack: 'idleBack', walkBack: 'walkBack' }, back: true } },
  // Paradiessittich (Andre, 22. Dezember 2026: auch mit Jungen): kleines rundes weißes Ei wie beim Papagei (Höhlenbrüter im
  // Termitenhügel), Küken mit hellgrauem Flaum und Hakenschnabel, halbwüchsig blasser (Jungvögel sind matter), noch kurzer Schwanz
  parakeet: { mod: './parakeet.cjs', egg: { w: 5.5, h: 7, base: '#F7F4EC', dark: '#C9C2B2', round: true },
    chick: { rx: 7.5, ry: 7, hr: 6.2, legLen: 2, down: '#C4C8C2', downD: '#9EA49E', downL: '#DCE0DA', belly: '#DCE0DA', head: '#C4C8C2', bill: 'parrot', beak: '#C8C2B6', beakD: '#9E988C', leg: '#8C8580', legD: '#726C68', eye: 2, tuft: '#DCE0DA' },
    inherit: { down: 'back', downD: 'wing', downL: 'backL', belly: 'face', head: 'back', tuft: 'faceL', beak: 'beak', beakD: 'beakD' },
    teen: { s: 0.75, mal: { R: 1.22, eye: 1.25, tailL_: 0.55 }, set: {}, k: 0.45,
      juv: { face: '#8CBCB2', faceL: '#A8CEC6', cap: '#6A5E52', front: '#C88A70', patch: '#B89A80', belly: '#C8A08A', back: '#9A8064', backL: '#B09878', wing: '#8A7258', wingD: '#6E5A44', rump: '#8AA8B8', tail: '#7A8E94', tailL: '#9AAEB4' },
      anim: { idle: 'idle', walk: 'walk', joy: 'joy', eat: 'eat' }, back: false } },
};

// weicher Flaumrand als gemeinsame Form (DEFS): Kreise rund um eine Ellipse um (0,0)
const ringD = (rx, ry, n, r) => { let d = '';
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * (0.8 + 0.3 * Math.abs(Math.sin(i * 1.3))), x = Math.cos(a) * rx * 0.97, y = Math.sin(a) * ry * 0.97;
    d += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(2 * rr)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-2 * rr)} 0`; }
  return d; };

// Schnabel je Art: oberer und unterer Teil (für offen), bx/by = Ansatz vorn am Kopf
function bill(c, hr, open) {
  const bx = -hr * 0.82, by = hr * 0.05;
  let up = '', low = '';
  if (c.bill === 'auk') {
    up = `<path d="M${f(bx + 2)} ${f(by - 3.4)} L${f(bx - 6)} ${f(by - 1)} Q${f(bx - 7.4)} ${f(by + 0.6)} ${f(bx - 5.6)} ${f(by + 0.8)} L${f(bx + 2)} ${f(by + 0.8)} Z" fill="${c.beak}"/><path d="M${f(bx - 2.6)} ${f(by - 1.8)} l0.4 2.4" stroke="${c.groove}" stroke-width="0.9"/>`;
    low = `<path d="M${f(bx + 2)} ${f(by + 0.8)} L${f(bx - 5.4)} ${f(by + 0.8)} Q${f(bx - 5.6)} ${f(by + 1.8)} ${f(bx - 4)} ${f(by + 2.2)} L${f(bx + 2)} ${f(by + 3)} Z" fill="${c.beak}"/>`;
  } else if (c.bill === 'duck') {
    up = `<path d="M${f(bx + 2)} ${f(by - 2)} L${f(bx - 6.5)} ${f(by - 1.2)} Q${f(bx - 8.6)} ${f(by - 0.2)} ${f(bx - 7.6)} ${f(by + 0.6)} L${f(bx + 2)} ${f(by + 0.6)} Z" fill="${c.beak}"/>`;
    low = `<path d="M${f(bx + 2)} ${f(by + 0.6)} L${f(bx - 7.4)} ${f(by + 0.6)} Q${f(bx - 8)} ${f(by + 2)} ${f(bx - 6.5)} ${f(by + 2.2)} L${f(bx + 2)} ${f(by + 2)} Z" fill="${mix(c.beak, '#000000', 0.15)}"/>`;
  } else if (c.bill === 'rail') {
    up = `<path d="M${f(bx + 2)} ${f(by - 1.8)} Q${f(bx - 5)} ${f(by - 1)} ${f(bx - 9)} ${f(by + 1.2)} L${f(bx + 2)} ${f(by + 0.5)} Z" fill="${c.beak}"/>` +
      (c.beakTip ? `<path d="M${f(bx - 5.6)} ${f(by - 0.2)} Q${f(bx - 7.4)} ${f(by + 0.3)} ${f(bx - 9)} ${f(by + 1.2)} L${f(bx - 5.6)} ${f(by + 0.85)} Z" fill="${c.beakTip}"/>` : '');
    low = `<path d="M${f(bx + 2)} ${f(by + 0.5)} L${f(bx - 8)} ${f(by + 1.3)} Q${f(bx - 4)} ${f(by + 1.7)} ${f(bx + 2)} ${f(by + 1.9)} Z" fill="${c.beak}"/>`;
  } else {
    up = `<path d="M${f(bx + 2.5)} ${f(by - 4)} C${f(bx - 4)} ${f(by - 4.6)} ${f(bx - 7)} ${f(by - 1)} ${f(bx - 5.6)} ${f(by + 4)} C${f(bx - 4.6)} ${f(by + 1.8)} ${f(bx - 3)} ${f(by + 0.6)} ${f(bx - 1)} ${f(by + 1)} L${f(bx + 2.5)} ${f(by + 1.4)} Z" fill="${c.beak}"/>`;
    low = `<path d="M${f(bx + 1.5)} ${f(by + 1.4)} L${f(bx - 2.4)} ${f(by + 1.4)} L${f(bx - 1)} ${f(by + 4)} L${f(bx + 1.5)} ${f(by + 4)} Z" fill="${c.beakD}"/>`;
  }
  if (!open) return low + up;
  const px = bx + 2, py = by + 0.8;
  return `<path d="M${f(px)} ${f(py - 1)} L${f(bx - 4)} ${f(py)} L${f(px)} ${f(py + 2)} Z" fill="#7A3E36"/>` +
    `<g transform="rotate(${f(-open * 0.4)} ${f(px)} ${f(py)})">${low}</g><g transform="rotate(${f(open * 0.3)} ${f(px)} ${f(py)})">${up}</g>`;
}
function eyeOf(c, hr, o) {
  const ex = -hr * 0.3, ey = -hr * 0.15, er = c.eye;
  let s = c.ring && o.eye !== 'sleep' ? `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 1)}" fill="${c.ring}"/>` : '';
  if (o.eye === 'happy') return s + `<path d="M${f(ex - er)} ${f(ey + 0.6)} Q${f(ex)} ${f(ey - er * 1.1)} ${f(ex + er)} ${f(ey + 0.6)}" fill="none" stroke="${C.ink}" stroke-width="1.2" stroke-linecap="round"/>`;
  if (o.eye === 'blink' || o.eye === 'sleep') return s + `<path d="M${f(ex - er)} ${f(ey)} Q${f(ex)} ${f(ey + er * 0.8)} ${f(ex + er)} ${f(ey)}" fill="none" stroke="${c.eyeLine || C.ink}" stroke-width="1.1" stroke-linecap="round"/>`;
  return s + `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${C.ink}"/><circle cx="${f(ex - er * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(er * 0.38)}" fill="#FFFFFF"/><circle cx="${f(ex + er * 0.35)}" cy="${f(ey + er * 0.35)}" r="${f(er * 0.16)}" fill="#FFFFFF"/>`;
}
const SPOTS = [[-0.5, -0.35], [0.1, -0.55], [0.5, -0.15], [-0.2, 0.15], [0.35, 0.3], [-0.65, 0.1], [0.05, -0.1], [-0.35, -0.65], [0.65, -0.45]];
const DEF = { bob: 0, drop: 0, roll: 0, squash: 1, near: STILL, far: STILL, head: [0, 0], headRot: 0, wing: 0, tail: 0, eye: 'open', beakOpen: 0 };
const DIR = [1, -0.5];

function make(sp) {
  const S = SPECIES[sp], M = require(S.mod), key = `vj${sp}`;
  const ch = S.chick, cy = -(ch.ry + ch.legLen), hx = -ch.rx * 0.5, hy = cy - ch.ry * 0.85;
  const DEFS = `<path id="${key}BO" d="${ringD(ch.rx, ch.ry, 20, 2.5)}"/><path id="${key}BI" d="${ringD(ch.rx * 0.98, ch.ry * 0.98, 20, 2.2)}"/>` +
    `<path id="${key}HO" d="${ringD(ch.hr, ch.hr, 16, 2.1)}"/><path id="${key}HI" d="${ringD(ch.hr * 0.98, ch.hr * 0.98, 16, 1.9)}"/>`;
  const use = (part, x, y, fill) => `<use href="#${key}${part}" x="${f(x)}" y="${f(y)}" fill="${fill}"/>`;

  // aktuelle seltene Variante (setLook({ rare: id }) aus build-art)
  let RID = null;
  const parentBase = () => M.VARIANTS ? M.VARIANTS[M.VARIANT.id] : {};
  const parentCur = () => ({ ...parentBase(), ...(RID ? M.RARE[RID].look : {}) });
  // Kükenfarben: die Änderung der seltenen Eltern zu 60 % übernommen; Tupfen der Eltern kommen mit
  const chickCols = () => {
    const c = { ...ch };
    if (!RID) return c;
    const b = parentBase(), r = parentCur();
    for (const [k, pk] of Object.entries(S.inherit)) if (isCol(c[k]) && isCol(b[pk]) && isCol(r[pk]) && b[pk] !== r[pk]) c[k] = shift(c[k], b[pk], r[pk], 0.6);
    const sp2 = M.RARE[RID].look.spots; if (isCol(sp2)) c.spots = mix(sp2, c.down, 0.3);
    if (c.down && hex(c.down).reduce((a, x) => a + x, 0) < 200) c.eyeLine = '#F4F1E6';   // dunkler Flaum: geschlossenes Auge hell
    return c;
  };
  if (hex(ch.down).reduce((a, x) => a + x, 0) < 200) ch.eyeLine = '#8A837E';

  // ---- Küken ----
  function legs(c, o) {
    const top0 = cy + ch.ry * 0.7 + o.drop;
    const leg = (x, fs, col) => {
      const ax = x + DIR[0] * fs.u, ay = DIR[1] * fs.u - fs.lift, top = Math.min(top0, ay - 0.5);
      const foot = c.web ? `<path d="M1.5 0 L-6 -0.5 L-5 1.8 Z" fill="${col}"/>` : `<path d="M1 0 L-5 -1 M0 0 L-5 1.4" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`;
      return `<path d="M${f(x)} ${f(top)} L${f(ax)} ${f(ay - 1)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/><g transform="translate(${f(ax)} ${f(ay)}) rotate(${f(fs.tilt || 0)})">${foot}</g>`;
    };
    return leg(4, o.far, c.legD || c.leg) + leg(-3, o.near, c.leg);
  }
  function chick(o, back = false) {
    o = { ...DEF, ...o };
    const c = chickCols(), { rx, ry, hr } = ch;
    let s = `<ellipse cx="1" cy="0" rx="${f(rx + 2 + o.bob * 0.3)}" ry="3.6" fill="${C.ink}" opacity="0.18"/>`;
    if (o.drop < 2.5) s += legs(c, o);
    let b = `<g transform="rotate(${f(o.tail)} ${f(rx - 2)} ${f(cy)})"><path d="M${f(rx - 2)} ${f(cy - 1)} q6 -5 8 -3 q-4 1 -5 6 Z" fill="${c.downD}"/></g>`;
    b += use('BO', 1, cy, c.downD) + use('BI', 1, cy - 0.6, c.down);
    b += `<ellipse cx="1" cy="${f(cy)}" rx="${rx}" ry="${ry}" fill="${c.down}"/>`;
    if (back) b += `<ellipse cx="${f(1 - rx * 0.2)}" cy="${f(cy - ry * 0.35)}" rx="${f(rx * 0.5)}" ry="${f(ry * 0.4)}" fill="${c.downL}" opacity="0.6"/>`;
    else if (c.belly) b += `<ellipse cx="${f(-rx * 0.2)}" cy="${f(cy + ry * 0.3)}" rx="${f(rx * 0.62)}" ry="${f(ry * 0.6)}" fill="${c.belly}"/>`;
    b += `<ellipse cx="${f(1 + rx * 0.3)}" cy="${f(cy + ry * 0.5)}" rx="${f(rx * 0.6)}" ry="${f(ry * 0.35)}" fill="${c.downD}" opacity="0.35"/>`;
    if (c.spots) b += SPOTS.map(([x, y]) => `<ellipse cx="${f(1 + x * rx)}" cy="${f(cy + y * ry)}" rx="1.4" ry="1.1" fill="${c.spots}"/>`).join('');
    const wx = rx * 0.1, wy = cy - 4;
    b += `<g transform="rotate(${f(o.wing)} ${f(wx + 1)} ${f(wy + 1)})"><path d="M${f(wx)} ${f(wy)} C${f(wx + 7)} ${f(wy - 1)} ${f(wx + 9)} ${f(wy + 5)} ${f(wx + 7)} ${f(wy + 10)} C${f(wx + 2)} ${f(wy + 7)} ${f(wx - 1)} ${f(wy + 4)} ${f(wx)} ${f(wy)} Z" fill="${c.wing || c.downD}"/></g>`;
    // Kopf, dreht um den Hals
    b += `<g transform="translate(${f(hx + o.head[0])} ${f(hy + o.head[1])}) rotate(${f(o.headRot)} 2 ${f(hr * 0.8)})">`;
    if (back) b += bill({ ...c }, hr, 0).replace(/<path d="M[^"]*" stroke[^>]*\/>/g, '');   // Schnabel schaut vorn (nach dem Spiegeln rechts) hinter dem Kopf hervor
    b += use('HO', 0, 0, c.downD) + use('HI', 0, -0.5, c.head || c.down);
    b += `<circle r="${hr}" fill="${c.head || c.down}"/>`;
    if (back) {
      if (c.cap) b += `<circle r="${hr}" fill="${c.cap}"/>`;   // Hinterkopf ganz in der Kappenfarbe (Ente)
      b += `<ellipse cx="${f(hr * 0.25)}" cy="${f(-hr * 0.35)}" rx="${f(hr * 0.4)}" ry="${f(hr * 0.42)}" fill="${c.downL}" opacity="0.5"/>`;
    } else {
      if (c.cap) b += `<path d="M${f(-hr * 0.9)} ${f(-hr * 0.3)} A${hr} ${hr} 0 0 1 ${f(hr * 0.95)} ${f(-hr * 0.2)} Q0 ${f(-hr * 0.55)} ${f(-hr * 0.9)} ${f(-hr * 0.3)} Z" fill="${c.cap}"/>`;
      if (c.stripe) b += `<path d="M${f(-hr * 0.95)} ${f(-hr * 0.05)} L${f(hr * 0.5)} ${f(-hr * 0.25)}" stroke="${c.stripe}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    if (c.tuft) b += `<path d="M-1 ${f(-hr + 0.5)} q-1 -5 3 -6 q-2 3 0 6 Z" fill="${c.tuft}"/>`;
    if (!back) {
      b += bill(c, hr, o.beakOpen) + eyeOf(c, hr, o);
      if (c.blush && o.eye !== 'sleep') b += `<ellipse cx="${f(-hr * 0.3 + 1)}" cy="${f(-hr * 0.15 + c.eye + 2.4)}" rx="2.2" ry="1.2" fill="${C.coral}" opacity="0.45"/>`;
    }
    b += '</g>';
    const base = cy + ry, sq = o.squash;
    const g = `<g transform="translate(0 ${f(o.bob + o.drop)}) rotate(${f(o.roll)} 0 -4) translate(0 ${f(base)}) scale(${f(1 / Math.sqrt(sq))} ${f(sq)}) translate(0 ${f(-base)})">${b}</g>`;
    return back ? mirror(s + g) : s + g;
  }

  const step = { A: 1.8, STANCE: 0.55, LIFT: 2, TILT: -15 }, cyc = footCycle(step);
  const babyIdle = (p, back = false) => { const wob = bump(p, 0.78, 0.96);
    return chick({ squash: 1 - 0.03 * breathe(p, 2), roll: 6 * wob * Math.sin(TAU * 2 * (p - 0.78) / 0.18), head: [0, 0.6 * breathe(p, 2)], headRot: -12 * bump(p, 0.28, 0.52),
      eye: (p > 0.12 && p < 0.16) || (p > 0.6 && p < 0.63) ? 'blink' : 'open', beakOpen: 22 * bump(p, 0.52, 0.6), wing: -8 * bump(p, 0.52, 0.6), tail: 6 * wob }, back); };
  const babyWalk = (p, back = false) => chick({ bob: -1.3 * Math.abs(Math.sin(TAU * p)), roll: 7 * Math.sin(TAU * p), near: cyc(p), far: cyc(p + 0.5),
    head: [-0.8 * Math.cos(2 * TAU * p), 0], wing: -10 * Math.abs(Math.sin(TAU * p + 0.6)), tail: 10 * Math.sin(TAU * p + 1) }, back);
  const babyJoy = (p) => { const h = p < 0.45 ? 6 * Math.sin(Math.PI * p / 0.45) : (p > 0.5 && p < 0.85 ? 4 * Math.sin(Math.PI * (p - 0.5) / 0.35) : 0);
    const land = Math.max(bump(p, 0.42, 0.52), bump(p, 0.83, 0.95)), air = { u: 0, lift: h * 0.4, tilt: -18 * h / 6 };
    return chick({ bob: -h, squash: 1 - 0.12 * land + 0.06 * (h / 6), near: air, far: air, headRot: 8 * Math.sin(Math.PI * p), wing: -30 * Math.abs(Math.sin(TAU * p * 4)),
      tail: 14 * Math.sin(TAU * p * 3), eye: p > 0.04 && p < 0.96 ? 'happy' : 'open', beakOpen: 26 * bump(p, 0.08, 0.5) }); };
  const babySleep = (p) => { const nod = bump(p, 0.55, 0.8);
    return chick({ drop: 3, squash: 0.97 - 0.05 * breathe(p), roll: -2, head: [1.5, 3 + 0.8 * breathe(p) + 1.2 * nod], headRot: -10 - 6 * nod, eye: 'sleep', wing: 2, tail: -4 }); };

  // ---- halbwüchsig: Eltern-Figur, Proportionen und Jugendkleid über setLook, kleiner gezeichnet ----
  const T = S.teen;
  const teenLook = () => {
    const v = parentCur(), L = { ...(RID ? M.RARE[RID].look : {}), ...T.set };
    for (const [k, x] of Object.entries(T.mal)) if (typeof v[k] === 'number') L[k] = v[k] * x;
    for (const [k, c] of Object.entries(T.juv)) if (isCol(v[k])) L[k] = mix(v[k], c, T.k);
    return L;
  };
  const teen = (name, back = false) => (p) => {
    M.setLook(teenLook());
    const svg = `<g transform="scale(${T.s})">${M[name](p)}</g>`;
    M.setLook(RID ? M.RARE[RID].look : {});
    M.setLook({});
    return back ? mirror(svg) : svg;
  };
  const A = T.anim;
  const egg = (p) => { const e = S.egg, w = bump(p, 0.3, 0.75), a = 14 * w * Math.sin(TAU * 2 * (p - 0.3) / 0.45);
    return eggSvg(e, a); };

  const FRAMES = { egg: 24, babyIdle: 48, babyWalk: 12, babyJoy: 24, babySleep: 48, babyIdleBack: 48, babyWalkBack: 12,
    teenIdle: 48, teenWalk: 12, teenJoy: 24, teenEat: 24, teenIdleBack: 48, teenWalkBack: 12 };
  const RARE = Object.fromEntries(Object.entries(M.RARE || {}).map(([id, v]) => [id, { tier: v.tier, size: v.size, name: v.name, say: v.say, look: { rare: id } }]));
  return {
    SPECIES: sp, ANIMS: FRAMES, FRAMES, RARE, DEFS, LOOK: {}, setLook: (look) => { RID = look && look.rare ? look.rare : null; },
    TRAVEL: M.TRAVEL * T.s, TRAVEL_CALF: (2 * step.A) / step.STANCE, TEEN_SCALE: T.s,
    egg, babyIdle: (p) => babyIdle(p), babyWalk: (p) => babyWalk(p), babyJoy, babySleep,
    babyIdleBack: (p) => babyIdle(p, true), babyWalkBack: (p) => babyWalk(p, true),
    teenIdle: teen(A.idle), teenWalk: teen(A.walk), teenJoy: teen(A.joy), teenEat: teen(A.eat),
    teenIdleBack: A.idleBack ? teen(A.idleBack) : teen(A.idle, true), teenWalkBack: A.walkBack ? teen(A.walkBack) : teen(A.walk, true),
    CELL: { CW: 90, CH: 96, FX: 46, FY: 74 },
  };
}
// Ei: Grundfarbe, Flecken oder Kritzel, Glanz; a = Wackelwinkel
function eggSvg({ w = 9, h = 12, base, dark, spots = 0, scribble = false, round = false }, a = 0) {
  const rw = round ? h * 0.95 : w;
  let s = `<path d="M0 ${-2 * h} C${f(rw * 1.35)} ${-2 * h} ${f(rw * 1.1)} 0 0 0 C${f(-rw * 1.1)} 0 ${f(-rw * 1.35)} ${-2 * h} 0 ${-2 * h} Z" fill="${base}"/>`;
  s += `<path d="M${f(rw * 0.55)} ${f(-h * 1.7)} C${f(rw * 1.1)} ${f(-h * 1.1)} ${f(rw * 0.9)} ${f(-h * 0.2)} 0 0 C${f(rw * 0.7)} ${f(-h * 0.5)} ${f(rw * 0.8)} ${f(-h * 1.2)} ${f(rw * 0.55)} ${f(-h * 1.7)} Z" fill="${dark}" opacity="0.35"/>`;
  for (let i = 0; i < spots; i++) { const t = i * 2.4, r = 0.3 + 0.55 * ((i * 37) % 10) / 10;
    s += `<ellipse cx="${f(Math.cos(t) * rw * 0.6 * r + rw * 0.05)}" cy="${f(-h + Math.sin(t) * h * 0.65 * r - h * 0.1)}" rx="${f(0.7 + (i % 3) * 0.35)}" ry="${f(0.6 + (i % 2) * 0.3)}" fill="${dark}"/>`; }
  if (scribble) s += `<path d="M${f(-rw * 0.5)} ${f(-h * 1.3)} q3 -2 4 1 t5 -1 M${f(-rw * 0.3)} ${f(-h * 0.8)} q2 2 5 0 t3 1 M${f(-rw * 0.1)} ${f(-h * 1.6)} q2 -1 3 1" fill="none" stroke="${dark}" stroke-width="1" stroke-linecap="round"/>`;
  s += `<ellipse cx="${f(-rw * 0.4)}" cy="${f(-h * 1.45)}" rx="${f(rw * 0.22)}" ry="${f(h * 0.25)}" fill="#FFFFFF" opacity="0.5" transform="rotate(-20 ${f(-rw * 0.4)} ${f(-h * 1.45)})"/>`;
  return `<ellipse cx="0" cy="0" rx="${f(rw + 2)}" ry="2.6" fill="${C.ink}" opacity="0.18"/><g transform="rotate(${f(a)} 0 0)">${s}</g>`;
}

module.exports = { aukbaby: make('auk'), duckbaby: make('duck'), railbaby: make('rail'), parrotbaby: make('parrot'), parakeetbaby: make('parakeet'), SPECIES, eggSvg };
