// Robo-Elster (Begleiter Futterabwurf, plan.md 4.9): 4 Entwürfe als Standbilder: auf Ivys Schulter, sitzt, fliegt mit
// 2 Portionen, wirft ab; dazu in Spielgröße. Seitlich, Blick nach links, Fußpunkt (0,0) (Flug: Körpermitte), Farben wie der Papagei.
// node robo-magpie-varianten.cjs → robo-magpie-varianten.svg (PNG mit Chrome, siehe robo-parrot-anim.sh)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const { K } = require('./robo-parrot.cjs');
const { f } = require('./rig.cjs');

const poly = (pts, fill, extra = '') => `<path d="M${pts.map((p) => p.join(' ')).join(' L')} Z" fill="${fill}" stroke="${fill}" stroke-width="0.6" stroke-linejoin="round" ${extra}/>`;
const line = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const NIGHT = '#33486B', NIGHTD = '#263650', SHINE = '#4F8FD6';   // blau schimmerndes Elsterschwarz
const fruit = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="3.6" fill="${K.coral}"/><path d="M1 -3.5 A3.6 3.6 0 0 1 1 3.5 Q3 0 1 -3.5 Z" fill="${K.coralD}"/><path d="M0 -3.4 Q1 -6.4 4.4 -6 Q3.4 -3.4 0 -3.4 Z" fill="#7FA650"/></g>`;
const dial = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K.cream}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.72)}" fill="${K.ink}"/>${line(`M${x} ${y} L${f(x - r * 0.55)} ${f(y - r * 0.3)}`, K.lens, f(r * 0.28))}<circle cx="${f(x + r * 0.25)}" cy="${f(y - r * 0.32)}" r="${f(r * 0.18)}" fill="#fff"/>`;
const lens = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K.metal}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.76)}" fill="${K.lens}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.42)}" fill="${K.ink}"/><circle cx="${f(x - r * 0.25)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.2)}" fill="#fff"/>`;
const beak = (c, d) => `<path d="M-4.6 -1.8 L-13 0.9 L-4.4 1.2 Z" fill="${c}"/><path d="M-11 0.9 L-4.4 1.2 L-4.6 2.8 Z" fill="${d}"/>`;

// tail(): Ansatz (0,0), zeigt nach +x. wingF: gefaltet am Körper (Schulter bei 0,0, nach +x). wingUp: ausgebreitet nach oben, w = Farbton (nah/fern)
const plates = (cols, L) => cols.map((c, i) => `<rect x="0" y="${f(-2.6 + i * 1.9)}" width="${L - i * 4}" height="2.2" rx="1.1" fill="${c}"/>`).join('');
const spread = (inner, tip, rim) => `${poly([[-5, 1], [-3, -13], [4, -25], [8, -24], [9, -20], [12, -19], [11.5, -14], [14, -12], [11, -6], [7, 1]], inner)}${poly([[-1.6, -16], [4, -25], [8, -24], [9, -20], [12, -19], [11.5, -15]], tip)}${line('M-4 0 L-2 -12.6 L4.4 -24', rim, 1.4)}`;
const VARIANTS = {
  A: {
    label: 'Schwester von Papagei, Hund und Faultier: türkiser Kopf, cremefarbener Bauch, Koralle-Gürtel, blauschwarze Flügel',
    body: () => `<ellipse rx="10" ry="7.4" fill="${K.cream}"/><path d="M-9 3 A10 7.4 0 0 0 9.4 2.6 Q0 6 -9 3 Z" fill="${K.creamD}"/><path d="M-4.6 -6.6 L-1.4 -7.4 L-1 7.4 L-4.4 6.8 Z" fill="${K.coral}"/>`,
    head: () => `<circle r="5.8" fill="${K.teal}"/><path d="M1 -5.7 A5.8 5.8 0 0 1 3.4 4.7 Q4.6 -1 1 -5.7 Z" fill="${K.tealD}" opacity="0.7"/>${beak(K.coral, K.coralD)}${dial(-1.6, -1, 2.7)}`,
    tail: () => plates([NIGHT, K.teal, NIGHTD], 23),
    wingF: () => `<path d="M-2 -3 Q8 -6 17 3 Q8 6.4 0 4 Z" fill="${NIGHT}"/><path d="M2 -1.6 Q8 -2.6 12 1.6 Q6 2.4 2 1.4 Z" fill="${K.cream}"/>`,
    wingUp: (far) => spread(far ? K.creamD : K.cream, far ? NIGHTD : NIGHT, K.metalD), leg: K.metal, foot: K.coral, carry: 'claws',
  },
  B: {
    label: 'Echte Elster: schwarz-weiß mit blauem Schimmer, langer Stufenschwanz, trägt zwei Netze am Band',
    body: () => `<ellipse rx="10" ry="7.2" fill="${NIGHT}"/><path d="M-8 4.2 Q-2 -1 9 1 Q8 7.2 0 7.2 Q-5 7.2 -8 4.2 Z" fill="${K.cream}"/>${line('M-7 -3.4 Q-2 -6.4 4 -5.4', SHINE, 1)}`,
    head: () => `<circle r="5.8" fill="${NIGHT}"/>${line('M-2 -4.4 Q1.6 -5 3.6 -2', SHINE, 1)}${beak(K.ink, NIGHTD)}${lens(-1.4, -0.8, 2.8)}<circle cx="3.6" cy="2" r="0.7" fill="${K.metal}"/>`,
    tail: () => plates([NIGHTD, SHINE, K.teal, NIGHT], 27),
    wingF: () => `<path d="M-2 -3.4 Q9 -6 18 3.4 Q8 6 0 3.6 Z" fill="${SHINE}"/><path d="M-1.6 -3 Q4 -5 8 -2.6 Q6 2 0 2.6 Z" fill="${K.cream}"/>${line('M8 2 L15 3', NIGHT, 0.9)}`,
    wingUp: (far) => spread(far ? NIGHTD : NIGHT, far ? K.creamD : K.cream, SHINE), leg: K.metalD, foot: K.ink, carry: 'nets',
  },
  C: {
    label: 'Frachtflieger: Fliegerbrille, zwei Klappen im Bauch, durch die Fenster sieht man die Portionen',
    body: (o) => `<rect x="-11" y="-7.2" width="22" height="14.4" rx="6.6" fill="${K.panel}"/><rect x="-9" y="-6" width="16" height="2.2" rx="1.1" fill="#56708A"/><path d="M-11 0 L11 0 Q11 7.2 4.4 7.2 L-4.4 7.2 Q-11 7.2 -11 0 Z" fill="${K.cream}"/>
      ${[-4.2, 4.2].map((x, i) => `<circle cx="${x}" cy="1.6" r="3.7" fill="${K.metalD}"/><circle cx="${x}" cy="1.6" r="3" fill="${K.lens}"/>${(o.n ?? 2) > i ? fruit(x, 2, 0.62) : ''}`).join('')}${line('M0 -1.6 L0 6.6', K.metalD, 0.8)}
      ${o.open ? line('M1 7 L-2 11.6', K.metal, 1.6) + line('M7.6 6.4 L11 10.6', K.metal, 1.6) : ''}`,
    head: () => `<circle r="5.8" fill="${K.panel}"/><path d="M-5 -3 A5.8 5.8 0 0 1 4.6 -3.4 Z" fill="${K.ochre}"/>${line('M-4 -1.4 L5.4 -2.2', K.ink, 1.6)}${beak(K.ochre, K.ochreD)}${lens(-1.8, -1.2, 3)}`,
    tail: () => plates([K.panel, K.coral, K.panel], 20) + `<path d="M15 -3 L21 -8 L22 -2 Z" fill="${K.coral}"/>`,
    wingF: () => `<path d="M-2 -3 L15 0.4 L16 3 L0 2 Z" fill="${K.ochre}"/><path d="M0 2 L16 3 L15 4 L2 3.4 Z" fill="${K.ochreD}"/>`,
    wingUp: (far) => spread(far ? K.ochreD : K.ochre, far ? K.coralD : K.coral, K.metalD), leg: K.metal, foot: K.metalD, carry: 'hatch',
  },
  D: {
    label: 'Diebische Elster: aus Glitzerfunden gebaut, Löffel und Gabel im Schwanz, Knopfauge, Beutel um den Hals',
    body: () => `<ellipse rx="10" ry="7.4" fill="${K.tealD}"/><path d="M-8 4.4 Q0 -0.6 9.2 2.6 Q7 7.4 0 7.4 Q-5 7.4 -8 4.4 Z" fill="${K.cream}"/><rect x="0" y="-5.4" width="5.6" height="4.4" rx="0.6" fill="${K.ochre}" transform="rotate(-8 2 -3)"/><circle cx="1.4" cy="-4.4" r="0.5" fill="${K.ink}"/><circle cx="4.6" cy="-2.6" r="0.5" fill="${K.ink}"/>`,
    head: () => `<circle r="5.8" fill="${K.tealD}"/>${line('M0 -5.6 L-0.6 -9 M2.4 -5 L4 -8.2', K.metalD, 0.9)}<circle cx="-0.6" cy="-9.6" r="1.3" fill="${K.lens}"/><circle cx="4.4" cy="-8.8" r="1.1" fill="${K.ochre}"/>${beak(K.metal, K.metalD)}
      <circle cx="-1.6" cy="-0.8" r="3" fill="${K.coral}"/><circle cx="-1.6" cy="-0.8" r="2.1" fill="${K.coralD}"/>${[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].map(([x, y]) => `<circle cx="${f(-1.6 + x)}" cy="${f(-0.8 + y)}" r="0.45" fill="${K.ink}"/>`).join('')}`,
    tail: () => `${line('M0 -1 L17 -3', K.metal, 1.5)}<ellipse cx="20" cy="-3.4" rx="4.2" ry="2.5" fill="${K.metal}" transform="rotate(-7 20 -3.4)"/><ellipse cx="19.6" cy="-3.8" rx="2.4" ry="1.2" fill="#D5DDE2" transform="rotate(-7 20 -3.4)"/>
      ${line('M0 1.4 L16 2.6 M16 0.4 L16 4.8 M16 0.4 L21 0.8 M16 2.6 L21.4 3 M16 4.8 L21 5.2', K.ochreD, 1.1)}`,
    wingF: () => `<path d="M-2 -3 Q8 -6 17 3 Q8 6.4 0 4 Z" fill="${K.teal}"/>${line('M4 0 L13 2.4 M4 2.6 L10 4', K.tealL, 0.9)}<circle cx="1" cy="0.4" r="1.2" fill="${K.ochre}"/>`,
    wingUp: (far) => spread(far ? K.tealD : K.teal, far ? K.creamD : K.cream, K.metalD), leg: K.metalD, foot: K.ochreD, carry: 'sack',
  },
};
// Zweite Runde (Andre, 28. Dezember 2026: A, B, C stark, Tendenz B): B mit Teilen von A und C
{
  const B = VARIANTS.B;
  const belt = `<path d="M-5 -6.3 L-1.8 -7.1 L-1.4 7.1 L-4.8 6.4 Z" fill="${K.coral}"/><path d="M-5 3.4 L-1.6 3.8 L-1.4 7.1 L-4.8 6.4 Z" fill="${K.coralD}"/>`;
  const skull = `<circle r="5.8" fill="${NIGHT}"/>${line('M-2 -4.4 Q1.6 -5 3.6 -2', SHINE, 1)}`;
  const goggles = `<path d="M-4.9 -3.2 A5.8 5.8 0 0 1 4.6 -3.5 Z" fill="${K.ochre}"/>${line('M-4 -1.6 L5.4 -2.4', K.ink, 1.6)}`;
  const windows = (o) => `<ellipse rx="11" ry="7.6" fill="${NIGHT}"/><path d="M-10.4 2.2 Q-9 -2.8 0 -2.8 Q9 -2.8 10.6 1.6 Q9 7.6 0 7.6 Q-8.6 7.6 -10.4 2.2 Z" fill="${K.cream}"/>${line('M-7 -4 Q-2 -7 4 -6', SHINE, 1)}
    ${[-4.4, 4.2].map((x, i) => `<circle cx="${x}" cy="1.8" r="3.7" fill="${K.metalD}"/><circle cx="${x}" cy="1.8" r="3" fill="${K.lens}"/>${(o.n ?? 2) > i ? fruit(x, 2.2, 0.62) : ''}`).join('')}
    ${o.open ? line('M1 7 L-2 11.6', K.metal, 1.6) + line('M7.6 6.4 L11 10.6', K.metal, 1.6) : ''}`;
  Object.assign(VARIANTS, {
    B1: { ...B, label: 'B mit A: Koralle-Gürtel, Drehknopf-Auge und Schnabel in Koralle, Früchte in den Krallen', body: () => B.body() + belt,
      head: () => skull + beak(K.coral, K.coralD) + dial(-1.6, -1, 2.8), foot: K.coral, carry: 'claws' },
    B2: { ...B, label: 'B mit C: Fliegerbrille und zwei Fenster im Bauch, durch die man die Portionen sieht', body: windows,
      head: () => skull + goggles + beak(K.ink, NIGHTD) + lens(-1.8, -1.2, 3), carry: 'hatch' },
    B3: { ...B, label: 'B mit A und C: Fliegerbrille, Koralle-Gürtel, Schnabel in Ocker, Früchte in den Krallen', body: () => B.body() + belt,
      head: () => skull + goggles + beak(K.ochre, K.ochreD) + lens(-1.8, -1.2, 3), foot: K.ochreD, carry: 'claws' },
  });
}
const at = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r})">${s}</g>`;
// Portionen je Trageart im Flug; n = noch dabei
function cargo(v, n) {
  const legs = [-2.6, 3.4].map((x, i) => line(`M${x} 6 L${x + 0.6} 10`, v.leg, 1.3) + line(`M${x - 1.6} 11.4 L${x + 0.6} 10 L${x + 2.6} 11.4`, v.foot, 1.2)).join('');
  if (v.carry === 'claws') return [-4.4, 4.8].map((x, i) => (i < n ? fruit(x, 14.4) : '')).join('') + legs;
  if (v.carry === 'nets') return [-4.8, 5].map((x, i) => (i < n ? line(`M${x > 0 ? 3.8 : -2} 10.6 L${x} 14`, K.ochreD, 0.8) + fruit(x, 18) + line(`M${x - 3.6} 17 Q${x} 13 ${x + 3.6} 17 M${x - 3.4} 19.4 L${x + 2} 15 M${x - 2} 15 L${x + 3.4} 19.4 M${x - 3.6} 17 Q${x} 25.4 ${x + 3.6} 17`, K.creamD, 0.6) : '')).join('') + legs;
  if (v.carry === 'sack') return legs;
  return '';
}
const sack = (n) => `<path d="M-4 0 L4 0 Q7.4 8 0 8.6 Q-7.4 8 -4 0 Z" fill="${K.ochre}"/><path d="M1 0 L4 0 Q7.4 8 0 8.6 Q4.4 6 1 0 Z" fill="${K.ochreD}"/>${n > 0 ? fruit(-1.8, -1.6, 0.8) : ''}${n > 1 ? fruit(2.4, -1.2, 0.75) : ''}<path d="M-4.6 0.4 L4.6 0.4" stroke="${K.coral}" stroke-width="1.4" stroke-linecap="round"/>`;
function sit(v, shadow = true) {
  return `${shadow ? `<ellipse cx="2" cy="0.3" rx="11" ry="1.8" fill="${K.ink}" opacity="0.15"/>` : ''}
    ${[-1.6, 2.4].map((x) => line(`M${x} -6 L${x} -0.8`, v.leg, 1.3) + line(`M${x - 2.6} 0 L${x} -0.8 L${x + 1.8} 0`, v.foot, 1.2)).join('')}
    ${at(7, -9.6, 24, v.tail())}${at(0, -12, 24, v.body({}))}${at(-1.6, -14, 30, v.wingF())}
    ${v.carry === 'sack' ? line('M-9 -17 Q-6 -13 -3 -15', K.coral, 1) + at(-7.4, -12.6, 6, `<g transform="scale(0.8)">${sack(2)}</g>`) : ''}${at(-6.6, -21.6, 0, v.head())}`;
}
function fly(v, n, open) {
  return `${at(-1, -4, 14, v.wingUp(true))}${at(8.6, -1, 0, v.tail())}${cargo(v, n)}${at(0, 0, 0, v.body({ n, open }))}
    ${v.carry === 'sack' ? line('M-10 1 Q-7 8 -4 5', K.coral, 1) + at(-6.4, 7.4, open ? -70 : 0, sack(n)) : ''}${at(-10.4, -5, 0, v.head())}${at(1.6, -3, 34, v.wingUp(false))}`;
}
const onIvy = (v) => { const g = girl.idle(0), sh = girl.HAND.shoulder; return `${g}<g transform="translate(${f(sh[0] - 1)} ${f(sh[1])}) scale(-0.82 0.82)">${sit(v, false)}</g>`; };
const falling = `${line('M4 21 L4 27 M8 23 L8 28', '#FFFFFF', 0.9)}${fruit(6, 34)}`;

// ---------- Bogen ----------
const PW = 860, PH = 380, G = 310, font = 'font-family="Trebuchet MS, Arial"';
let body = '';
const ids = process.argv[2] ? process.argv[2].split(',') : ['A', 'B', 'C', 'D'], name = `robo-magpie-varianten${process.argv[2] ? '-' + ids.join('-') : ''}`;
ids.map((id) => [id, VARIANTS[id]]).forEach(([id, v], i) => {
  const cap = (x, t) => `<text x="${x}" y="${G + 26}" ${font} font-size="12" fill="#2C3A44" text-anchor="middle">${t}</text>`;
  body += `<g transform="translate(${(i % 2) * PW} ${Math.floor(i / 2) * PH})"><rect width="${PW}" height="${PH}" fill="#E9D6A8"/><rect y="${G}" width="${PW}" height="${PH - G}" fill="#7DB37E"/>
    <text x="18" y="36" ${font} font-size="26" font-weight="bold" fill="#2C3A44">${id}</text><text x="62" y="34" ${font} font-size="14" fill="#2C3A44">${v.label}</text>
    <g transform="translate(120 ${G}) scale(2.4)">${onIvy(v)}</g>${cap(120, 'auf Ivys Schulter')}
    <g transform="translate(285 ${G}) scale(3.4)">${sit(v)}</g>${cap(290, 'sitzt')}
    <g transform="translate(470 ${G - 120}) scale(3.2)">${fly(v, 2)}</g>${cap(470, 'fliegt mit 2 Portionen')}
    <g transform="translate(660 ${G - 120}) scale(3.2)">${fly(v, 1, true)}${falling}</g>${cap(660, 'wirft ab')}
    <g transform="translate(795 ${G})">${onIvy(v)}</g>${cap(795, 'Spielgröße')}
    <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/></g>`;
});
const W = 2 * PW, H = 2 * PH;
fs.writeFileSync(path.join(__dirname, name + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${DEFS}</defs>${body}</svg>`);
console.log(name, W, H);
