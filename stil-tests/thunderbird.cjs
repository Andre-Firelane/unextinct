// Donnervogel (Genyornis, Australien, plan.md 6f „Der Ruf der Beute“): Figur und Bewegungen.
// Seitlich, Blick nach links, Fußpunkt (0,0), gleiche Einheiten wie girl.cjs. Großer flugunfähiger Vogel, schwerer Rumpf,
// dicke Stampfbeine mit Hufkrallen, kräftiger hoher Schnabel (sein Kennzeichen, anders als der Elefantenvogel).
// Posen: stehen, stakst, stampft gelockt (laut, Staub), sucht den Boden ab (bereit), Alarm (Hals gestreckt, plustert,
// tiefes Dröhnen), rennt davon, Freude; dazu in Spielgröße neben Ivy und den Nachbartieren.
// Entwürfe: thunderbird-varianten.cjs. Gewählt: A2 (A naturnah mit dem Knopfauge von B, Andre, 22. Dezember 2026).
const { C } = require('./chars.cjs');
const { TAU, bump, footCycle, ik } = require('./rig.cjs');

const f = (v) => +(+v).toFixed(2);
const P = (pts) => pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');
const poly = (pts, col, extra = '') => `<path d="M${P(pts)} Z" fill="${col}"${extra}/>`;
const seg = (a, b, wa, wb, c) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], c) +
    `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(wb)}" fill="${c}"/>`;
};
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

// c: Farben; w/h Rumpf, neckW Hals unten/oben, hr Kopfradius, bL/bH Schnabel Länge/Höhe, hook Spitze nach unten,
// eye Radius, btn Knopfauge, legW Beindicke, shag Fransen am Bauch, sac Kehlsack (Farbe beim Dröhnen), mask dunkle Maske,
// ruff Halskrause, crest Federschopf, stripe heller Streifen am Hals
const VARIANTS = {
  A: { label: 'A  naturnah: graubraun, heller Hals, hoher hornfarbener Schnabel, graue Stampfbeine',
    c: { body: '#6E5A48', bodyD: '#54443A', bodyL: '#8A745E', neck: '#A9A49A', neckD: '#8C877E', head: '#A9A49A', beak: '#D6C08A', beakD: '#A88E5A',
      leg: '#8C8478', legD: '#6E675D', nail: '#3E3832', eye: '#C99A3A', sac: '#B8AFA2' },
    w: 1, h: 1, neckW: [17, 9], hr: 8, bL: 20, bH: 14, hook: 3, eye: 1.6, btn: false, legW: 6.5, shag: 10 },
  A2: { label: '   wie A, aber mit dem Knopfauge von B',
    c: { body: '#6E5A48', bodyD: '#54443A', bodyL: '#8A745E', neck: '#A9A49A', neckD: '#8C877E', head: '#A9A49A', beak: '#D6C08A', beakD: '#A88E5A',
      leg: '#8C8478', legD: '#6E675D', nail: '#3E3832', eye: '#1A1D21', sac: '#B8AFA2' },
    w: 1, h: 1, neckW: [17, 9], hr: 8, bL: 20, bH: 14, hook: 3, eye: 2.4, btn: true, legW: 6.5, shag: 10 },
  B: { label: 'B  Donnerkopf: riesiger gelber Schnabel, rund und mächtig, Knopfaugen, kurzer dicker Hals',
    c: { body: '#5E6670', bodyD: '#48505A', bodyL: '#7A838E', neck: '#7A838E', neckD: '#5E6670', head: '#7A838E', beak: '#F2C230', beakD: '#C8901E',
      leg: '#E0A040', legD: '#B87E2E', nail: '#4A3A2A', eye: '#1A1D21', sac: '#E9876D' },
    w: 1.12, h: 1.1, neckW: [22, 13], hr: 10, bL: 26, bH: 20, hook: 5, eye: 2.4, btn: true, legW: 7.5, shag: 6, headY: 10 },
  C: { label: 'C  Gewitter: schiefergrau mit weißem Halsstreifen, roter Kehlsack (bläht sich beim Dröhnen)',
    c: { body: '#3E4654', bodyD: '#2C3340', bodyL: '#56607A', neck: '#4E5868', neckD: '#3A4250', head: '#4E5868', beak: '#3A3634', beakD: '#262321',
      leg: '#5E6066', legD: '#46484E', nail: '#22262C', eye: '#F2C230', sac: '#D8504A', stripe: '#F2EEE4' },
    w: 1, h: 1, neckW: [17, 9], hr: 8.5, bL: 21, bH: 15, hook: 4, eye: 1.8, btn: false, legW: 6.5, shag: 12, crest: true },
  D: { label: 'D  Outback-rot: rostrotes Zottelgefieder, Halskrause, schwarze Gesichtsmaske, heller Schnabel',
    c: { body: '#A0563A', bodyD: '#7E402A', bodyL: '#BC6E4A', neck: '#B8704E', neckD: '#94563A', head: '#2E2624', beak: '#EDE2C8', beakD: '#C2B494',
      leg: '#6A5A50', legD: '#52443C', nail: '#2A2220', eye: '#F2E6CC', sac: '#C9805A', mask: true },
    w: 1.05, h: 1.05, neckW: [19, 10], hr: 8.5, bL: 22, bH: 15, hook: 4, eye: 1.5, btn: false, legW: 7, shag: 18, ruff: true },
};
const VARIANT = { id: 'A2' };
const LOOK = {};   // seltene Varianten: { v, c } überschreiben Maße und Farben
const setLook = (look = {}) => { for (const k of Object.keys(LOOK)) delete LOOK[k]; Object.assign(LOOK, look); };
// seltene (blau) und epische (lila) Varianten, gewählt von Andre am 22. Dezember 2026 (thunderbird-varianten-selten.png)
const RARE = {
  S1: { tier: 'rare', name: { en: 'white-necked thunderbird', de: 'Weißhals' }, say: { en: 'a white-necked thunderbird', de: 'ein Weißhals' },
    look: { c: { neck: '#EFE8D8', neckD: '#D4CCBA', head: '#EFE8D8', body: '#4E4036', bodyD: '#3A3028', bodyL: '#66564A' } } },
  S4: { tier: 'rare', name: { en: 'sand thunderbird', de: 'Sandvogel' }, say: { en: 'a sand thunderbird', de: 'ein Sandvogel' },
    look: { c: { body: '#C4A47A', bodyD: '#A8885E', bodyL: '#D8BC94', neck: '#D8D0C0', neckD: '#BDB4A2', head: '#D8D0C0', beak: '#EDE2C8', beakD: '#C2B494' } } },
  E1: { tier: 'epic', name: { en: 'storm bird', de: 'Gewittervogel' }, say: { en: 'a storm bird', de: 'ein Gewittervogel' },
    look: { v: { crest: true }, c: { body: '#3E4654', bodyD: '#2C3340', bodyL: '#56607A', neck: '#4E5868', neckD: '#3A4250', head: '#4E5868', stripe: '#F2EEE4', beak: '#F2C230', beakD: '#C8901E', leg: '#5E6066', legD: '#46484E' } } },
  E5: { tier: 'epic', name: { en: 'fire bird', de: 'Feuervogel' }, say: { en: 'a fire bird', de: 'ein Feuervogel' },
    look: { v: { mask: true }, c: { body: '#A0563A', bodyD: '#7E402A', bodyL: '#BC6E4A', neck: '#E0863A', neckD: '#B86A2A', head: '#2E2624', beak: '#EDE2C8', beakD: '#C2B494', eye: '#1A1D21' } } },
};

// o: head [x,y] Kopf, legs { near, far } je { u Versatz, lift Hub, heel Kniezug }, tilt Rumpf (Grad, − = vorn tief), bob,
// puff 0..1 (plustern), open 0..1 Schnabel, sac 0..1 Kehlsack, eye ('open'|'closed'|'happy'|'wide'), wing (Stummel hoch, Grad)
function pose(o = {}) {
  const V = { ...VARIANTS[VARIANT.id], ...(LOOK.v || {}) }, K = { ...V.c, ...(LOOK.c || {}) }, puff = o.puff || 0, bob = o.bob || 0;
  const RX = 33 * V.w * (1 + puff * 0.1), RY = 23 * V.h * (1 + puff * 0.14);
  const CX = 8, CY = -66 + bob, tilt = o.tilt ?? -6;
  const rot = (p) => { const a = tilt * Math.PI / 180, dx = p[0] - CX, dy = p[1] - CY; return [CX + dx * Math.cos(a) - dy * Math.sin(a), CY + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const hp = V.headAt || [-28, -118 + (V.headY || 0)];
  const head = o.head ? [o.head[0] + (V.headAt ? V.headAt[0] + 28 : 0), o.head[1] * (V.headAt ? V.headAt[1] / -118 : 1)] : [hp[0], hp[1] + bob];   // Küken: Kopfhöhe im Verhältnis
  const legs = o.legs || {};
  let s = `<ellipse cx="4" cy="0" rx="${f(RX + 6)}" ry="${f((RX + 6) * 0.22)}" fill="${C.ink}" opacity="0.16"/>`;

  // Bein: befiedeter Schenkel im Rumpf, Lauf nach hinten geknickt (Ferse), drei dicke Zehen mit Hufkrallen nach vorn
  const leg = (near) => {
    const st = (near ? legs.near : legs.far) || {}, u = st.u || 0, lift = st.lift || 0;
    const hip = rot([CX + (near ? -2 : 6), CY + RY * 0.35]);
    const foot = [hip[0] - 4 + u, -lift - 2];
    const top = [hip[0] + 1, hip[1] + 6];
    const heel = ik(top, foot, 22, 33, 1);
    const col = near ? K.leg : K.legD, w = V.legW;
    let r = `<ellipse cx="${f(hip[0] + 1)}" cy="${f(hip[1] - 2)}" rx="${f(w * 1.9)}" ry="${f(w * 2.3)}" fill="${near ? K.body : K.bodyD}"/>`;
    r += seg(top, heel, w * 1.15, w * 0.75, near ? K.bodyD : K.bodyD);
    r += seg(heel, foot, w * 0.62, w * 0.55, col);
    // Zehen: kurz und dick, Hufkrallen (stampft)
    const k = w / 4.2;
    r += `<ellipse cx="${f(foot[0] - 1)}" cy="${f(foot[1] + 0.5)}" rx="${f(4.2 * k)}" ry="${f(2.6 * k)}" fill="${col}"/>`;
    [[-10, 1.2, near ? K.legD : col], [-9, 2.4, col], [-6, 0, near ? K.legD : col]].forEach(([dx, dy, c]) => {
      const tip = [foot[0] + dx * k * (st.curl ? 0.6 : 1), foot[1] + dy - (st.curl ? 2.5 : 0)];
      r += seg([foot[0], foot[1] + dy * 0.5], tip, 1.7 * k, 1.4 * k, c);
      r += `<path d="M${f(tip[0] + 0.4 * k)} ${f(tip[1] - 1.5 * k)} Q${f(tip[0] - 2.6 * k)} ${f(tip[1] - 0.6 * k)} ${f(tip[0] - 2.2 * k)} ${f(tip[1] + 1.4 * k)} L${f(tip[0] + 0.4 * k)} ${f(tip[1] + 1.4 * k)} Z" fill="${K.nail}"/>`;
    });
    return r;
  };

  const sit = o.sit;
  if (!sit) s += leg(false);
  // Schwanzbusch
  const t0 = rot([CX + RX * 0.8, CY - RY * 0.45]), t1 = rot([CX + RX + 13, CY - RY * 0.2 - 4]), t2 = rot([CX + RX + 9, CY + RY * 0.3]), t3 = rot([CX + RX * 0.7, CY + RY * 0.3]);
  s += poly([t0, t1, [t1[0] + 2, t1[1] + 6], t2, t3], K.bodyD);
  // Rumpf
  const clip = `tbc${VARIANT.id}${pose.n = (pose.n || 0) + 1}`;
  const bodyE = `<ellipse cx="${CX}" cy="${f(CY)}" rx="${f(RX)}" ry="${f(RY)}" transform="rotate(${tilt} ${CX} ${f(CY)})"`;
  s += `<defs><clipPath id="${clip}">${bodyE}/></clipPath></defs>${bodyE} fill="${K.body}"/>
    <g clip-path="url(#${clip})"><g transform="rotate(${tilt} ${CX} ${f(CY)})">
      <path d="M${CX - 60} ${f(CY + 6)} C${CX - 20} ${f(CY + 30)} ${CX + 30} ${f(CY + 24)} ${CX + 60} ${f(CY - 6)} L${CX + 60} ${f(CY + 60)} L${CX - 60} ${f(CY + 60)} Z" fill="${K.bodyD}"/>
      <path d="M${CX - 34} ${f(CY - 12)} C${CX - 20} ${f(CY - 30)} ${CX + 6} ${f(CY - 32)} ${CX + 24} ${f(CY - 26)} C${CX + 2} ${f(CY - 20)} ${CX - 18} ${f(CY - 12)} ${CX - 28} ${f(CY - 2)} Z" fill="${K.bodyL}"/>
      ${V.stripes ? Array.from({ length: V.stripes }, (_, i) => { const y = CY - RY * 0.75 + i * RY * 1.4 / V.stripes;
        return `<path d="M${f(CX - RX)} ${f(y + 4)} Q${f(CX)} ${f(y - 6)} ${f(CX + RX)} ${f(y + 2)}" stroke="${K.stripe}" stroke-width="${f(RY * 0.13)}" fill="none" stroke-linecap="round"/>`; }).join('') : ''}
      ${V.speckle ? Array.from({ length: 22 }, (_, i) => `<ellipse cx="${f(CX + (rnd(i * 3) - 0.5) * RX * 1.7)}" cy="${f(CY + (rnd(i * 5 + 1) - 0.5) * RY * 1.6)}" rx="${f(1.6 + rnd(i) * 1.4)}" ry="${f(1.2 + rnd(i + 7))}" fill="${K.stripe}"/>`).join('') : ''}
    </g></g>`;
  // Fransen unten am Bauch (zottelig)
  if (V.shag) {
    const a = rot([CX - RX * 0.75, CY + RY * 0.55]), b = rot([CX + RX * 0.85, CY + RY * 0.4]), n = Math.round(RX / 4);
    for (let i = 0; i < n; i++) {
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * RY * 0.35];
      const p0 = at(i / n), p1 = at((i + 1) / n), pm = at((i + 0.5) / n), l = V.shag * (0.6 + 0.4 * rnd(i + 3));
      s += poly([p0, [pm[0] + 2, pm[1] + l], p1], i % 2 ? K.bodyD : K.body);
    }
  }
  // aufgeplusterte Rückenfedern
  if (puff) for (let i = 0; i < 7; i++) {
    const t = Math.PI * 1.15 + i * 0.12, b = rot([CX + Math.cos(t) * RX, CY + Math.sin(t) * RY]), d = rot([CX + Math.cos(t) * (RX + 8 * puff), CY + Math.sin(t) * (RY + 8 * puff)]);
    s += poly([[b[0] - 3, b[1]], [d[0] + 3, d[1] - 1], [b[0] + 3, b[1] + 1]], K.body);
  }
  // Stummelflügel
  const w0 = rot([CX - 2, CY - RY * 0.45]), wr = (o.wing || 0);
  s += `<g transform="rotate(${-wr} ${f(w0[0])} ${f(w0[1])})"><path d="M${f(w0[0])} ${f(w0[1])} C${f(w0[0] + 12)} ${f(w0[1] - 4)} ${f(w0[0] + 20)} ${f(w0[1] + 6)} ${f(w0[0] + 16)} ${f(w0[1] + 16)} L${f(w0[0] + 12)} ${f(w0[1] + 11)} L${f(w0[0] + 8)} ${f(w0[1] + 16)} L${f(w0[0] + 5)} ${f(w0[1] + 9)} C${f(w0[0] + 1)} ${f(w0[1] + 6)} ${f(w0[0] - 1)} ${f(w0[1] + 3)} ${f(w0[0])} ${f(w0[1])} Z" fill="${K.bodyD}"/></g>`;
  if (!sit) s += leg(true);
  else for (const [dx, c] of [[4, K.legD], [-4, K.leg]]) {
    const ft = [CX - RX * 0.35 + dx, -2];
    s += `<ellipse cx="${f(ft[0])}" cy="${f(ft[1])}" rx="7" ry="3" fill="${c}"/><path d="M${f(ft[0] - 7)} ${f(ft[1] - 2)} q-3 1 -2.5 3.5 l2.5 0 Z" fill="${K.nail}"/>`;
  }

  // Hals: Band um eine Bezierkurve; hängt der Kopf tief, wölbt er sich erst hoch
  const base = rot([CX - RX * 0.62, CY - RY * 0.35]);
  const up = Math.max(-1, Math.min(1, (base[1] - head[1]) / 40));
  const c1 = [base[0] - 6 - 4 * (1 - up), base[1] - 18 - 6 * (1 - up)];
  const c2 = up > 0 ? [head[0] + 8, head[1] + 22 * up] : [head[0] + 10 - 6 * up, head[1] - 20 * -up];
  const L = [], R = [], pts = [];
  const nw = [V.neckW[0] * (1 + puff * 0.25), V.neckW[1] * (1 + puff * 0.2)];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, q = 1 - t;
    const p = [0, 1].map((k) => q * q * q * base[k] + 3 * q * q * t * c1[k] + 3 * q * t * t * c2[k] + t * t * t * head[k]);
    const d = [0, 1].map((k) => 3 * q * q * (c1[k] - base[k]) + 6 * q * t * (c2[k] - c1[k]) + 3 * t * t * (head[k] - c2[k]));
    const len = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / len, d[0] / len], w = (nw[0] * q + nw[1] * t) / 2;
    pts.push(p); L.push([p[0] + n[0] * w, p[1] + n[1] * w]); R.push([p[0] - n[0] * w, p[1] - n[1] * w]);
  }
  s += `<path d="M${P([...L, ...R.slice().reverse()])} Z" fill="${K.neck}"/>`;
  s += `<path d="M${P([...R, pts[16], pts[0]])} Z" fill="${K.neckD}" opacity="0.5"/>`;
  if (K.stripe && !V.stripes && !V.speckle) s += `<path d="M${P([...L.slice(3, 15), ...pts.slice(3, 15).map((p, i) => [(p[0] + L[i + 3][0]) / 2, (p[1] + L[i + 3][1]) / 2]).reverse()])} Z" fill="${K.stripe}"/>`;
  if (V.stripes) for (const q of [0.3, 0.6]) { const i = Math.round(q * 16); s += `<path d="M${f(L[i][0])} ${f(L[i][1])} L${f(R[i][0])} ${f(R[i][1])}" stroke="${K.stripe}" stroke-width="${f(nw[0] * 0.22)}"/>`; }
  if (V.ruff) { s += strands(L[2], R[2], 7, 12 + 5 * puff, K.bodyD); s += strands(L[5], R[5], 5, 9 + 4 * puff, K.body); }
  // Kehlsack (beim Dröhnen prall)
  const sac = Math.max(o.sac || 0, V.sacAlways || 0);
  if (sac > 0) {
    const m = pts[14], l = L[14];
    s += `<ellipse cx="${f(l[0] + 1 - sac * 3)}" cy="${f(m[1] + 3)}" rx="${f(3 + sac * 6)}" ry="${f(4 + sac * 7)}" fill="${K.sac}"/>`;
    s += `<ellipse cx="${f(l[0] - sac * 4)}" cy="${f(m[1] + 1)}" rx="${f(1 + sac * 2)}" ry="${f(1.5 + sac * 2.5)}" fill="#fff" opacity="0.25"/>`;
  }
  // Kopfdrehung (Andre, 29. Dezember 2026): turn in Grad, 0 nach vorn (links), 90 zum Betrachter, 180 nach hinten, 270 weg
  if (o.turn !== undefined) return s + turnedHead(V, K, head, o, puff) + (o.extra || '');
  // Kopf mit Schnabel
  const [hx, hy] = head, hr = V.hr;
  let h = '';
  if (V.crest) h += poly([[hx + 2, hy - hr * 0.8], [hx + hr + 8, hy - hr - 4 - puff * 4], [hx + hr * 0.8, hy - hr * 0.2]], K.bodyD) + poly([[hx + 4, hy - hr * 0.5], [hx + hr + 7, hy - hr * 0.3], [hx + hr * 0.6, hy + 1]], K.bodyD);
  h += `<ellipse cx="${f(hx)}" cy="${f(hy)}" rx="${f(hr * 1.12)}" ry="${f(hr)}" fill="${K.head}"/>`;
  const x0 = hx - hr * 0.55, bL = V.bL, bH = V.bH, hk = V.hook, op = o.open || 0;
  // Unterschnabel (dreht sich beim Öffnen)
  const lower = `<path d="M${f(x0 + 3)} ${f(hy + 1)} L${f(x0 - bL + 5)} ${f(hy + bH * 0.22)} C${f(x0 - bL * 0.6)} ${f(hy + bH * 0.42)} ${f(x0 - bL * 0.2)} ${f(hy + bH * 0.5)} ${f(x0 + 3)} ${f(hy + bH * 0.42)} Z" fill="${K.beakD}"/>`;
  if (op) h += `<path d="M${f(x0 + 2)} ${f(hy)} L${f(x0 - bL * 0.75)} ${f(hy + 1)} L${f(x0 - bL * 0.6)} ${f(hy + 2 + op * bH * 0.5)} Z" fill="#8C4A44"/>`;
  h += `<g transform="rotate(${f(-op * 24)} ${f(x0 + 3)} ${f(hy + 1)})">${lower}</g>`;
  // Oberschnabel: hoch gewölbter First, Spitze nach unten gehakt
  h += `<path d="M${f(x0 + 4)} ${f(hy - bH * 0.62)} C${f(x0 - bL * 0.35)} ${f(hy - bH * 0.78)} ${f(x0 - bL * 0.9)} ${f(hy - bH * 0.35)} ${f(x0 - bL)} ${f(hy + hk)}
    C${f(x0 - bL + 2)} ${f(hy + hk * 0.6)} ${f(x0 - bL + 4)} ${f(hy + 0.5)} ${f(x0 - bL + 6)} ${f(hy + 0.6)} L${f(x0 + 4)} ${f(hy + 1.5)} Z" fill="${K.beak}"/>`;
  h += `<path d="M${f(x0 + 2)} ${f(hy - bH * 0.48)} C${f(x0 - bL * 0.3)} ${f(hy - bH * 0.62)} ${f(x0 - bL * 0.65)} ${f(hy - bH * 0.4)} ${f(x0 - bL * 0.8)} ${f(hy - bH * 0.1)}" stroke="#fff" stroke-width="1.2" fill="none" opacity="0.28"/>`;
  h += `<ellipse cx="${f(x0 - bL * 0.18)}" cy="${f(hy - bH * 0.28)}" rx="1.1" ry="0.7" fill="${K.beakD}"/>`;   // Nasenloch
  if (V.mask) h += `<path d="M${f(x0 + 3)} ${f(hy - bH * 0.6)} C${f(hx + 2)} ${f(hy - hr * 1.1)} ${f(hx + hr * 0.9)} ${f(hy - hr * 0.5)} ${f(hx + hr * 0.8)} ${f(hy + hr * 0.3)} C${f(hx + 2)} ${f(hy + hr * 0.6)} ${f(x0 + 4)} ${f(hy + 2)} ${f(x0 + 4)} ${f(hy - bH * 0.6)} Z" fill="#1E1816" opacity="0.55"/>`;
  // Auge
  const ex = hx - hr * 0.05, ey = hy - hr * 0.28, er = V.eye * (o.eye === 'wide' ? 1.2 : 1);
  if (o.eye === 'closed') h += `<path d="M${f(ex - er)} ${f(ey)} l${f(er * 2)} 0" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
  else if (o.eye === 'happy') h += `<path d="M${f(ex - er)} ${f(ey + 0.5)} Q${f(ex)} ${f(ey - er * 1.2)} ${f(ex + er)} ${f(ey + 0.5)}" stroke="${C.ink}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  else if (V.btn) h += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="${K.eye}"/><circle cx="${f(ex - er * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(er * 0.35)}" fill="#fff"/>`;
  else h += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er + 0.6)}" fill="${K.eye}"/><circle cx="${f(ex - 0.3)}" cy="${f(ey)}" r="${f(er * 0.6)}" fill="${C.ink}"/><circle cx="${f(ex - 0.7)}" cy="${f(ey - 0.6)}" r="0.4" fill="#fff"/>`;
  s += `<g transform="rotate(${f(o.headRot || 0)} ${f(hx + hr)} ${f(hy)})">${h}</g>`;
  return s + (o.extra || '');
}
// gedrehter Kopf: Schnabel von der Seite, verkürzt; zum Betrachter hin von vorn, mit beiden Augen; weggedreht nur der Hinterkopf
function turnedHead(V, K, [hx, hy], o, puff) {
  const a = o.turn * Math.PI / 180, c = Math.cos(a), v = Math.sin(a), hr = V.hr, bL = V.bL, bH = V.bH, hk = V.hook, X = (x) => hx + (x - hx) * c;
  const x0 = hx - hr * 0.55;
  const side = `<path d="M${f(X(x0 + 3))} ${f(hy + 1)} L${f(X(x0 - bL + 5))} ${f(hy + bH * 0.22)} C${f(X(x0 - bL * 0.6))} ${f(hy + bH * 0.42)} ${f(X(x0 - bL * 0.2))} ${f(hy + bH * 0.5)} ${f(X(x0 + 3))} ${f(hy + bH * 0.42)} Z" fill="${K.beakD}"/>`
    + `<path d="M${f(X(x0 + 4))} ${f(hy - bH * 0.62)} C${f(X(x0 - bL * 0.35))} ${f(hy - bH * 0.78)} ${f(X(x0 - bL * 0.9))} ${f(hy - bH * 0.35)} ${f(X(x0 - bL))} ${f(hy + hk)} C${f(X(x0 - bL + 2))} ${f(hy + hk * 0.6)} ${f(X(x0 - bL + 4))} ${f(hy + 0.5)} ${f(X(x0 - bL + 6))} ${f(hy + 0.6)} L${f(X(x0 + 4))} ${f(hy + 1.5)} Z" fill="${K.beak}"/>`
    + (v > -0.3 ? `<ellipse cx="${f(X(x0 - bL * 0.18))}" cy="${f(hy - bH * 0.28)}" rx="${f(Math.max(0.5, 1.1 * Math.abs(c)))}" ry="0.7" fill="${K.beakD}"/>` : '');
  // von vorn: hoher schmaler Schnabel, zum Betrachter hin etwas tiefer
  const fx = hx - c * (hr * 0.6 + bL * 0.55), w = bH * 0.34 + 1;
  const front = `<path d="M${f(fx - w)} ${f(hy + bH * 0.1)} C${f(fx - w)} ${f(hy - bH * 0.45)} ${f(fx - w * 0.5)} ${f(hy - bH * 0.62)} ${f(fx)} ${f(hy - bH * 0.62)} C${f(fx + w * 0.5)} ${f(hy - bH * 0.62)} ${f(fx + w)} ${f(hy - bH * 0.45)} ${f(fx + w)} ${f(hy + bH * 0.1)} L${f(fx + w * 0.75)} ${f(hy + bH * 0.5)} L${f(fx - w * 0.75)} ${f(hy + bH * 0.5)} Z" fill="${K.beakD}"/>`
    + `<path d="M${f(fx - w)} ${f(hy + bH * 0.12)} C${f(fx - w)} ${f(hy - bH * 0.45)} ${f(fx - w * 0.5)} ${f(hy - bH * 0.62)} ${f(fx)} ${f(hy - bH * 0.62)} C${f(fx + w * 0.5)} ${f(hy - bH * 0.62)} ${f(fx + w)} ${f(hy - bH * 0.45)} ${f(fx + w)} ${f(hy + bH * 0.12)} L${f(fx)} ${f(hy + bH * 0.35 + hk)} Z" fill="${K.beak}"/>`
    + `<path d="M${f(fx)} ${f(hy - bH * 0.5)} L${f(fx)} ${f(hy + bH * 0.1)}" stroke="#fff" stroke-width="1.2" opacity="0.28" stroke-linecap="round"/>`;
  const skull = `<ellipse cx="${f(hx)}" cy="${f(hy)}" rx="${f(hr * (1 + 0.12 * Math.abs(c)))}" ry="${f(hr)}" fill="${K.head}"/>`;
  const crest = V.crest ? poly([[X(hx + 2), hy - hr * 0.8], [X(hx + hr + 8), hy - hr - 4 - puff * 4], [X(hx + hr * 0.8), hy - hr * 0.2]], K.bodyD) + poly([[X(hx + 4), hy - hr * 0.5], [X(hx + hr + 7), hy - hr * 0.3], [X(hx + hr * 0.6), hy + 1]], K.bodyD) : '';
  const mask = V.mask && v > -0.5 ? `<ellipse cx="${f(hx - c * hr * 0.25)}" cy="${f(hy - hr * 0.2)}" rx="${f(hr * 0.85)}" ry="${f(hr * 0.62)}" fill="#1E1816" opacity="0.55"/>` : '';
  // Augen seitlich am Kopf: jedes nur zu sehen, wenn es zum Betrachter zeigt
  const ey = hy - hr * 0.28, er = V.eye;
  let eyes = '';
  for (const off of [74, -74]) {
    const q = a + off * Math.PI / 180, z = Math.sin(q);
    if (z < 0.12) continue;
    const ex = hx - Math.cos(q) * hr * 0.82, rx = er * Math.max(0.5, Math.min(1, z * 1.15));
    if (o.eye === 'closed') eyes += `<path d="M${f(ex - rx)} ${f(ey)} l${f(rx * 2)} 0" stroke="${C.ink}" stroke-width="0.9" stroke-linecap="round"/>`;
    else if (V.btn) eyes += `<ellipse cx="${f(ex)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(er)}" fill="${K.eye}"/><circle cx="${f(ex - rx * 0.35)}" cy="${f(ey - er * 0.4)}" r="${f(er * 0.35)}" fill="#fff"/>`;
    else eyes += `<ellipse cx="${f(ex)}" cy="${f(ey)}" rx="${f(rx + 0.6)}" ry="${f(er + 0.6)}" fill="${K.eye}"/><circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er * 0.6)}" fill="${C.ink}"/>`;
  }
  if (v < -0.25) return (Math.abs(c) > 0.2 ? side : '') + skull + eyes + crest;   // weggedreht: Schnabel hinter dem Kopf
  return crest + skull + mask + (Math.abs(c) < 0.45 ? front : side) + eyes;
}
function strands(a, b, n, len, fill) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const p0 = at(i / n), p1 = at((i + 1) / n), pm = at((i + 0.5) / n), l = len * (0.7 + 0.3 * rnd(i + 9));
    s += poly([p0, [pm[0] + 2, pm[1] + l], p1], fill);
  }
  return s;
}
const dust = (x, y, k = 1) => [[-6, 0, 6], [4, -2, 5], [12, 1, 4], [-14, 1, 4]].map(([dx, dy, r]) => `<circle cx="${f(x + dx * k)}" cy="${f(y + dy * k)}" r="${f(r * k)}" fill="#D9B48A" opacity="0.75"/>`).join('');
const rings = (x, y) => [10, 17, 24].map((r, i) => `<path d="M${x - r * 0.5} ${y - r} A${r} ${r} 0 0 0 ${x - r * 0.5} ${y + r}" stroke="#7A5A9A" stroke-width="${2.2 - i * 0.5}" fill="none" opacity="${0.8 - i * 0.2}"/>`).join('');
const marks = (x, y) => [[0, 0, -8, -6], [3, -3, 0, -12], [7, 0, 13, -8]].map(([a, b, c, d]) => `<path d="M${x + a} ${y + b} L${x + c} ${y + d}" stroke="${C.ink}" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/>`).join('');
const POSES = {
  stand: () => pose({}),
  walk: () => pose({ legs: { near: { u: -12 }, far: { u: 10, lift: 6, curl: 1 } }, head: [-32, -116], tilt: -8 }),
  stomp: () => pose({ legs: { near: { u: 6, lift: 14, curl: 1 }, far: { u: -6 } }, head: [-34, -112], tilt: -10, bob: 2,
    extra: dust(-10, -1) + dust(16, 0, 0.8) + marks(-4, -30) }),
  search: () => pose({ head: [-40, -12], tilt: -16, legs: { near: { u: -4 }, far: { u: 8 } }, extra: dust(-56, -1, 0.5) }),
  alarm: () => pose({ head: [-22, -140], puff: 1, sac: 1, open: 0.7, eye: 'wide', tilt: -2, headRot: 8, legs: { near: { u: -6 }, far: { u: 8 } }, wing: 20 }),
  run: () => pose({ legs: { near: { u: -26, lift: 4 }, far: { u: 22, lift: 22, curl: 1 } }, head: [-46, -100], tilt: -16, bob: -6 }),
  joy: () => pose({ legs: { near: { u: -2, lift: 10 }, far: { u: 6, lift: 12 } }, bob: -10, eye: 'happy', open: 0.5, wing: 40, head: [-26, -132] }),
};
const SIZE = 1.0;   // Kopf gut eine Handbreit über Ivy (thunderbird-varianten.png)

// ---------- Bewegungen (im Spiel SIZE-fach) ----------
const S_ = (o) => `<g transform="scale(${SIZE})">${pose(o)}</g>`;
const blink = (p, ...at) => at.some((a) => p > a && p < a + 0.03);
const eyeAt = (p, ...at) => (blink(p, ...at) ? 'closed' : undefined);
const nod = (p, k = 1) => Math.sin(TAU * p * 2) * k;   // Kopf nickt im Schritt (zwei Schritte je Zyklus)
// staksen (leise): ruhige, weite Schritte, Kopf nickt vor und zurück
const WALK = { A: 10, STANCE: 0.58, LIFT: 8, TILT: 0 };
const wc = footCycle(WALK);
const legsAt = (c, p, curlFrom = 3) => { const n = c(p), m = c(p + 0.5);
  return { near: { u: n.u, lift: n.lift, curl: n.lift > curlFrom }, far: { u: m.u, lift: m.lift, curl: m.lift > curlFrom } }; };
const walk = (p) => S_({ legs: legsAt(wc, p), tilt: -8, bob: -1.5 * Math.abs(Math.sin(TAU * p)), head: [-32 - 3 * nod(p), -116 + 1.5 * Math.abs(nod(p))] });
// gelockt stampfen (laut): hohe, schwere Schritte, Rumpf sackt beim Auftreten, Staub am Fuß
const STOMP = { A: 11, STANCE: 0.55, LIFT: 16, TILT: 0 };
const sc = footCycle(STOMP);
const stomp = (p) => { const n = sc(p), m = sc(p + 0.5), down = (q) => bump(((q % 1) + 1) % 1, 0, 0.14);
  const dn = down(p), dm = down(p + 0.5), hit = Math.max(dn, dm);
  const fx = dn > dm ? -4 - WALK.A : 4 - WALK.A;
  return S_({ legs: legsAt(sc, p, 5), tilt: -10, bob: 3 * hit - 1, head: [-34 - 4 * nod(p), -112 + 3 * hit],
    extra: hit > 0.15 ? dust(fx - 6, -1, 0.5 + 0.5 * hit) : '' }); };
// rennt davon: große Sätze, Hals weit vorn
const RUN = { A: 22, STANCE: 0.42, LIFT: 20, TILT: 0 };
const rc = footCycle(RUN);
const run = (p) => S_({ legs: legsAt(rc, p, 4), tilt: -18, bob: -6 * Math.abs(Math.sin(TAU * p)) + 2, head: [-48 - 2 * nod(p), -100 + 2 * nod(p)], wing: 25 + 15 * Math.sin(TAU * p * 2) });
// stehen: atmet, schaut umher (Kopf hebt sich, dreht), blinzelt
const idle = (p) => { const look = bump(p, 0.25, 0.55), up = bump(p, 0.65, 0.85);
  return S_({ bob: 0.6 * Math.sin(TAU * p * 2), head: [-28 + 6 * look, -118 - 6 * up + 2 * look], headRot: 6 * up, eye: eyeAt(p, 0.12, 0.6) }); };
// Kopfdrehung im Stehen (24 Bilder = einmal rundherum, je 15°; das Spiel wählt das Bild nach dem Blick, src/thunderbird.js)
const turn = (p) => S_({ head: [-28 + 5 * (1 - Math.cos(TAU * p)) / 2, -120], turn: p * 360 });
// sucht den Boden ab (gelockt, bereit): Kopf tief, pickt hier und da, scharrt einmal mit dem nahen Fuß
const search = (p) => { const pk = Math.max(bump(p, 0.08, 0.22), bump(p, 0.3, 0.44), bump(p, 0.72, 0.86)), scr = bump(p, 0.5, 0.66);
  const hx = -40 + 8 * Math.sin(TAU * p) , hy = -16 + 8 * pk;
  return S_({ head: [hx, hy + 4 * scr - 4], tilt: -16, legs: { near: { u: -4 + 10 * scr, lift: 4 * scr }, far: { u: 8 } },
    open: 0.3 * pk, extra: (pk > 0.6 ? dust(hx - 16, -1, 0.35) : '') + (scr > 0.5 ? dust(2, -1, 0.4) : '') }); };
// hackt im Uferschlamm (am Wasserloch): schneller Stoß nach unten, hebt den Kopf, schluckt
const peck = (p) => { const d = Math.max(bump(p, 0.1, 0.3), bump(p, 0.55, 0.75)), sw = bump(p, 0.32, 0.5);
  return S_({ head: [-42 + 4 * d, -60 + 46 * d - 10 * sw], tilt: -12, headRot: -10 * sw, open: 0.25 * d, legs: { near: { u: -6 }, far: { u: 8 } } }); };
// trinkt: Schnabel ins Wasser, hebt den Kopf zum Schlucken
const drink = (p) => { const d = bump(p, 0, 0.55), up = bump(p, 0.55, 0.95);
  return S_({ head: [-42, -60 + 50 * d - 26 * up], tilt: -12 - 4 * d, headRot: 14 * up, open: 0.2 * d, legs: { near: { u: -6 }, far: { u: 8 } } }); };
// Alarm: streckt den Hals, plustert sich, Kehlsack schwillt, tiefes Dröhnen (Ringe zeichnet das Spiel)
const alarm = (p) => { const k = Math.min(1, p * 4), dr = 0.75 + 0.25 * Math.sin(TAU * p * 3);
  return S_({ head: [-28 + 6 * k, -118 - 22 * k], puff: k, sac: k * dr, open: 0.7 * k, eye: 'wide', tilt: -6 + 4 * k, headRot: 8 * k,
    legs: { near: { u: -6 }, far: { u: 8 } }, wing: 20 * k, bob: 0.8 * Math.sin(TAU * p * 6) * k }); };
// Ruf (wird aufgenommen): reckt sich, Kehlsack pulst zweimal, Schnabel auf
const call = (p) => { const k = bump(p, 0.02, 0.98), q = Math.max(bump(p, 0.15, 0.45), bump(p, 0.55, 0.85));
  return S_({ head: [-28 + 4 * k, -118 - 14 * k], sac: q, open: 0.6 * q, headRot: 10 * k, puff: 0.4 * q, legs: { near: { u: -4 }, far: { u: 6 } } }); };
// Freude: zwei Hüpfer, Flügelstummel hoch, Augen lachen
const joy = (p) => { const h = 12 * bump(p, 0, 0.45) + 8 * bump(p, 0.5, 0.92);
  return S_({ legs: { near: { u: -2, lift: h }, far: { u: 6, lift: h } }, bob: -h, eye: p > 0.03 && p < 0.97 ? 'happy' : undefined,
    open: 0.5 * bump(p, 0.05, 0.6), wing: 20 + 30 * Math.abs(Math.sin(TAU * p * 3)), head: [-26, -126 - 0.4 * h] }); };
// schläft: sitzt auf den Fersen, Kopf auf dem Rücken eingezogen, atmet
const sleep = (p) => S_({ sit: true, bob: 40 + 0.8 * Math.sin(TAU * p), tilt: -2, puff: 0.5,
  head: [-4, -40 + 0.6 * Math.sin(TAU * p)], headRot: -30, eye: 'closed' });

const ANIMS = { idle, turn, walk, stomp, run, search, peck, drink, alarm, call, joy, sleep };
const N = { idle: 48, turn: 24, walk: 12, stomp: 12, run: 8, search: 48, peck: 24, drink: 24, alarm: 24, call: 24, joy: 24, sleep: 48 };
const CELL = { CW: 170, CH: 180, FX: 80, FY: 168 };
const TRAVEL = 2 * WALK.A / WALK.STANCE * SIZE, STOMP_TRAVEL = 2 * STOMP.A / STOMP.STANCE * SIZE, RUN_TRAVEL = 2 * RUN.A / RUN.STANCE * SIZE;

module.exports = { VARIANTS, VARIANT, RARE, LOOK, setLook, SIZE, pose, POSES, dust, rings, ...ANIMS, ANIMS, N, CELL, TRAVEL, STOMP_TRAVEL, RUN_TRAVEL };
