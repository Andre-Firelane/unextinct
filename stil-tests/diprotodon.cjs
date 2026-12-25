// Diprotodon-Mutter (Endling Australiens, plan.md 6f.1): Entwürfe A–D als Standbilder. Seitlich, Kopf links, Fußpunkt (0,0)
// am Boden unter der Körpermitte. Größtes Beuteltier, so groß wie ein Nashorn: wuchtiger, tiefer Rumpf, kurze Säulenbeine mit
// Krallen, großer Wombatkopf mit breiter Nase und kleinen runden Ohren, Stummelschwanz. Der Beutel ist nach hinten offen
// (wie beim Wombat): Öffnung hinten unten am Bauch, dort schaut das Junge heraus (später auch Ivy).
// Noch im Entwurf: VARIANT.id wählt; Bewegungen kommen nach der Auswahl.
const f = (v) => +(+v).toFixed(1);
const INK = '#2C3A44';

// fur Fell, furD dunkel (Rücken, ferne Beine), furL hell (Licht), belly Bauch, face Gesicht, nose Nasenspiegel,
// ear Ohr innen, claw Krallen, eyeR Augenring; round runder, head Kopfgröße, eye Auge, shag zottige Büschel, stripe Sattel
const VARIANTS = {
  A: { label: 'A  naturnah: graubraunes Fell, heller Bauch, breite dunkle Nase, kleine Augen, kräftige Krallen',
    fur: '#8A7462', furD: '#6E5A4A', furL: '#A08A76', belly: '#B9A58F', face: '#94806C', nose: '#3A3230', ear: '#B88E80', claw: '#E6DAC4',
    round: 1, head: 1, eye: 2.6, eyeR: null, shag: false, stripe: null, pink: false },
  B: { label: 'B  knuffig: rund, großer Kopf, große Augen mit hellem Ring, warmes Hellbraun, rosa Nase',
    fur: '#A57E5C', furD: '#86644A', furL: '#C09A76', belly: '#DCC2A0', face: '#B08A68', nose: '#D98C80', ear: '#E2A99C', claw: '#F0E6D4',
    round: 1.1, head: 1.18, eye: 4, eyeR: '#F7EEDC', shag: false, stripe: null, pink: true },
  C: { label: 'C  Outback-Rot: rotbraunes Fell mit dunklem Sattel auf dem Rücken, cremefarbener Bauch und Schnauze',
    fur: '#9A5A3C', furD: '#6E3E2A', furL: '#B47052', belly: '#DDB890', face: '#A6684A', nose: '#3A2A24', ear: '#C88A72', claw: '#EEDCC0',
    round: 1, head: 1, eye: 2.8, eyeR: null, shag: false, stripe: '#5E3424', muzzle: '#E2C49E', pink: false },
  D: { label: 'D  Riesenwombat: dunkles, zottiges Fell, große eckige Nase, sehr breiter Kopf, Fellbüschel an Rücken und Bauch',
    fur: '#5E544C', furD: '#463E38', furL: '#776A60', belly: '#8E8276', face: '#685C52', nose: '#2A2624', ear: '#8A7468', claw: '#D8CCB6',
    round: 1.04, head: 1.08, eye: 2.6, eyeR: null, shag: true, stripe: null, square: true, pink: false },
};
const VARIANT = { id: 'A' };
const V = () => VARIANTS[VARIANT.id];

// o: step (Laufphase 0..1, null = stehen), head (Kopfwinkel, + = hoch), mouth (0..1 Brummen), joey (Junges schaut hinten
// aus dem Beutel), blink, shadow
function pose(o = {}) {
  const v = V();
  o = { step: null, head: 0, mouth: 0, joey: false, ivy: null, kick: 0, blink: false, shadow: true, ...o };
  const R = v.round, HK = v.head;
  const legH = 30, top = -150 * R + 10, bot = -30;
  const bob = o.step == null ? 0 : -2 * Math.abs(Math.sin(Math.PI * 2 * o.step));
  // Beine: Säulen mit breiten Füßen und 3 Krallen vorn; ferne Beine dunkler und etwas versetzt
  const swing = (ph) => (o.step == null ? 0 : Math.sin(Math.PI * 2 * (o.step + ph)) * 12);
  const lift = (ph) => (o.step == null ? 0 : Math.max(0, Math.sin(Math.PI * 2 * (o.step + ph))) * 5);
  const leg = (x, ph, col, far) => {
    const dx = swing(ph), ly = lift(ph), w = far ? 30 : 34;   // dicke Säulenbeine
    const hx = x, fx = x + dx, fy = -ly;
    return `<path d="M${f(hx - w / 2)} ${f(bot - 22 + bob)} L${f(hx + w / 2)} ${f(bot - 22 + bob)} L${f(fx + w / 2 + 2)} ${f(fy - 6)} C${f(fx + w / 2 + 3)} ${f(fy - 1)} ${f(fx + w / 2)} ${f(fy)} ${f(fx + w / 2 - 4)} ${f(fy)} L${f(fx - w / 2 - 4)} ${f(fy)} C${f(fx - w / 2 - 7)} ${f(fy)} ${f(fx - w / 2 - 7)} ${f(fy - 5)} ${f(fx - w / 2 - 3)} ${f(fy - 7)} Z" fill="${col}"/>
      ${far ? '' : [0, 1, 2].map((k) => `<path d="M${f(fx - w / 2 - 5 + k * 5)} ${f(fy - 1.5)} l-3 1.6" stroke="${v.claw}" stroke-width="2.2" stroke-linecap="round"/>`).join('')}`;
  };
  const legs = leg(-34, 0.5, v.furD, true) + leg(56, 0, v.furD, true);
  const legsNear = leg(-50, 0, v.fur, false) + leg(o.ivy ? 56 : 48, 0.5, v.fur, false);   // Hinterbein etwas zurück: Platz für den Beutel
  // Rumpf: tiefes, rundes Fass, Rücken hinten etwas höher (kräftige Hüfte)
  const B = (x, y) => `${f(x * R)} ${f(y * R + bob)}`;
  const body = `M${B(-78, -62)} C${B(-86, -112)} ${B(-50, -146)} ${B(4, -146)} C${B(58, -148)} ${B(92, -122)} ${B(94, -84)} C${B(96, -54)} ${B(76, -38)} ${B(40, -36)} L${B(-40, -36)} C${B(-66, -36)} ${B(-76, -46)} ${B(-78, -62)} Z`;
  const bellyP = `M${B(-70, -50)} C${B(-56, -38)} ${B(-30, -36)} ${B(0, -36)} L${B(40, -36)} C${B(62, -37)} ${B(80, -44)} ${B(88, -60)} C${B(60, -54)} ${B(20, -54)} ${B(-20, -58)} C${B(-44, -60)} ${B(-60, -58)} ${B(-70, -50)} Z`;
  const back = `M${B(-60, -124)} C${B(-30, -146)} ${B(30, -150)} ${B(70, -134)} C${B(40, -138)} ${B(-10, -136)} ${B(-60, -124)} Z`;
  const light = `M${B(-70, -96)} C${B(-62, -126)} ${B(-30, -140)} ${B(6, -140)} C${B(-24, -132)} ${B(-50, -116)} ${B(-62, -90)} Z`;
  const stripe = v.stripe ? `<path d="M${B(-56, -132)} C${B(-20, -152)} ${B(40, -152)} ${B(84, -122)} C${B(70, -118)} ${B(40, -136)} ${B(0, -138)} C${B(-24, -138)} ${B(-44, -132)} ${B(-56, -126)} Z" fill="${v.stripe}" opacity="0.85"/>` : '';
  const shag = v.shag ? [[-66, -70], [-40, -40], [-10, -38], [20, -38], [52, -40], [80, -56], [88, -96], [60, -138], [20, -146], [-24, -142], [-62, -118]].map(([x, y], i) =>
    `<path d="M${B(x - 5, y)} l${f(3 + (i % 3))} ${f(y > -60 ? 8 : -6)} l${f(4 - (i % 2) * 2)} ${f(y > -60 ? -6 : 5)} Z" fill="${i % 2 ? v.furD : v.furL}"/>`).join('') : '';
  // Beutel: mitten unten am Bauch zwischen den Beinen (Andre, 24. Dezember 2026: ganz hinten sah er aus wie der After, direkt
  // vor dem Hinterbein passte auch nicht), eine leichte
  // Wölbung unter der Bauchlinie, Öffnung nach hinten (wie beim Wombat); dort schaut das Junge heraus
  const pouch = `<path d="M${B(-30, -38)} C${B(-24, -24)} ${B(-4, -20)} ${B(10, -26)} C${B(12, -30)} ${B(12, -34)} ${B(10, -38)} Z" fill="${v.belly}"/>
    <path d="M${B(-30, -38)} C${B(-24, -24)} ${B(-4, -20)} ${B(10, -26)}" fill="none" stroke="${v.furD}" stroke-width="2" opacity="0.55" stroke-linecap="round"/>
    <path d="M${B(10, -38)} C${B(15, -35)} ${B(15, -28)} ${B(10, -26)} C${B(7, -29)} ${B(7, -35)} ${B(10, -38)} Z" fill="#3A2A24" opacity="0.7"/>`;
  const joeyHead = (x, y, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">
    <ellipse cx="2" cy="0" rx="9" ry="7.5" fill="${v.face}"/><ellipse cx="9" cy="2" rx="4.4" ry="3.4" fill="${v.muzzle || v.furL}"/>
    <ellipse cx="12" cy="1.4" rx="2.2" ry="1.8" fill="${v.nose}"/><circle cx="-2" cy="-6.5" r="3" fill="${v.face}"/><circle cx="-2" cy="-6.5" r="1.6" fill="${v.ear}"/>
    <circle cx="5" cy="-2" r="1.8" fill="${INK}"/><circle cx="4.4" cy="-2.7" r="0.6" fill="#F7EEDC"/></g>`;
  // Ivy im Beutel (plan.md 6f.1): der Beutel hängt dann schwer durch, die Öffnung wird größer. 'feet' kopfüber hineingeflutscht,
  // nur die Beine schauen hinten heraus; 'peek' umgedreht, ihr Kopf und das Köpfchen des Jungen schauen nach hinten (Rückspiegel);
  // 'throw' wie peek, dazu wirft sie mit dem Arm einen Köder nach hinten
  const full = o.ivy ? `<path d="M${B(-44, -38)} C${B(-40, 2)} ${B(0, 4)} ${B(14, -6)} C${B(20, -16)} ${B(20, -38)} ${B(14, -46)} Z" fill="${v.belly}"/>
    <path d="M${B(-44, -38)} C${B(-40, 2)} ${B(0, 4)} ${B(14, -6)}" fill="none" stroke="${v.furD}" stroke-width="2" opacity="0.55" stroke-linecap="round"/>
    <path d="M${B(-30, -30)} C${B(-24, -10)} ${B(-8, -8)} ${B(4, -12)}" fill="none" stroke="${v.furD}" stroke-width="1.6" opacity="0.25" stroke-linecap="round"/>
    <path d="M${B(14, -46)} C${B(26, -38)} ${B(26, -14)} ${B(14, -6)} C${B(7, -14)} ${B(7, -38)} ${B(14, -46)} Z" fill="#3A2A24" opacity="0.75"/>` : '';
  const ox = 14 * R, oy = (y) => y * R + bob;
  const IC = { skin: '#F0C29E', skinD: '#DDA77F', hair: '#6B4A32', hairD: '#553A26', ink: INK, lens: '#8FD3CC', coral: '#E9876D', boot: '#4A3A30',
    cream: '#F7EEDC', teal: '#3E9E9A', tealD: '#2E7C74' };
  // Ivys Kopf im Profil, Blick nach rechts (hinten), Mitte (0,0)
  const ivyHead = (x, y, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">
    <ellipse cx="-3" cy="1" rx="2.6" ry="3.2" fill="${IC.skinD}"/>
    <circle cx="0" cy="0" r="12" fill="${IC.skin}"/>
    <path d="M11.4 -2 Q14.4 0.6 11.6 3.4 Z" fill="${IC.skin}"/>
    <path d="M-12.5 4 C-14.5 -7 -8 -14.5 1 -14 C8 -13.6 12.5 -9 12.4 -4.5 C7 -8 1 -8.6 -3 -6.5 C-5 -3 -6 1 -7 4 Z" fill="${IC.hair}"/>
    <path d="M-12.5 4 C-14 -4 -11 -10 -6 -12.5 C-8 -7 -8.5 -2 -9 4 Z" fill="${IC.hairD}"/>
    <path d="M-10.5 -7.5 L12.5 -9.5" stroke="${IC.ink}" stroke-width="1.8"/>
    <circle cx="7.5" cy="-9.4" r="3.6" fill="${IC.ink}"/><circle cx="7.5" cy="-9.4" r="2.4" fill="${IC.lens}"/><circle cx="6.8" cy="-10.2" r="0.8" fill="${IC.cream}"/>
    <ellipse cx="7" cy="-1.2" rx="1.4" ry="1.9" fill="${IC.ink}"/>
    <path d="M5.4 -4.6 L8.6 -5" stroke="${IC.hairD}" stroke-width="1" stroke-linecap="round"/>
    <path d="M7.6 5 Q9.6 6.6 11.4 5" fill="none" stroke="${IC.ink}" stroke-width="1" stroke-linecap="round"/>
    <circle cx="4" cy="3" r="2.1" fill="${IC.coral}" opacity="0.45"/></g>`;
  // ein Bein von (x0,y0) in Richtung a (Grad), Schienbein + Stiefel, Sohle nach außen (kopfüber)
  const ivyLeg = (x0, y0, a, len, near) => {
    const r = a * Math.PI / 180, ex = x0 + Math.cos(r) * len, ey = y0 + Math.sin(r) * len;
    return `<path d="M${f(x0)} ${f(y0)} L${f(ex)} ${f(ey)}" stroke="${near ? IC.skin : IC.skinD}" stroke-width="6.6" stroke-linecap="round"/>
      <g transform="translate(${f(ex)} ${f(ey)}) rotate(${f(a)}) scale(1.2)"><rect x="-2" y="-3.6" width="3" height="7.2" fill="${IC.cream}"/>
      <path d="M0 -3.8 L8 -3.8 L8 4 L6 9 L1 9 L0 4 Z" fill="${IC.boot}"/><rect x="7.6" y="-4.2" width="2.2" height="9" rx="1" fill="${near ? IC.cream : '#E3D6BC'}"/></g>`;
  };
  const lip = `<path d="M${B(14, -46)} C${B(7, -38)} ${B(7, -14)} ${B(14, -6)}" fill="none" stroke="${v.belly}" stroke-width="3.2" stroke-linecap="round"/>`;
  let inside = '';
  if (o.ivy === 'feet') {
    const k = o.kick || 0;
    inside = ivyLeg(ox, oy(-34), -28 - 8 * k, 30, false) + ivyLeg(ox + 1, oy(-20), -8 + 8 * k, 31, true) + lip;
  } else if (o.ivy) {
    const arm = o.ivy === 'throw'
      ? `<path d="M${f(ox + 8)} ${f(oy(-10))} L${f(ox + 24)} ${f(oy(-14))}" stroke="${IC.teal}" stroke-width="6" stroke-linecap="round"/>
         <path d="M${f(ox + 24)} ${f(oy(-14))} L${f(ox + 34)} ${f(oy(-26))}" stroke="${IC.skin}" stroke-width="4.8" stroke-linecap="round"/>
         <circle cx="${f(ox + 35)}" cy="${f(oy(-27))}" r="3.4" fill="${IC.skin}"/>
         <path d="M${f(ox + 40)} ${f(oy(-32))} Q${f(ox + 48)} ${f(oy(-50))} ${f(ox + 60)} ${f(oy(-54))}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="3 4" opacity="0.5"/>
         <g transform="translate(${f(ox + 68)} ${f(oy(-54))}) rotate(20)"><path d="M-7 0 C-3 -4.5 4 -4.5 7 0 C4 4.5 -3 4.5 -7 0 Z" fill="#C9A27A"/>
         <path d="M7 0 L12 -4 L12 4 Z" fill="#B08A64"/><circle cx="-3.6" cy="-0.8" r="1" fill="${INK}"/></g>`
      : `<circle cx="${f(ox + 4)}" cy="${f(oy(-7))}" r="3.6" fill="${IC.skin}"/><circle cx="${f(ox + 12)}" cy="${f(oy(-6))}" r="3.6" fill="${IC.skin}"/>`;
    inside = ivyHead(ox + 7, oy(-18), 1.15) + arm + lip + joeyHead(ox + 20, oy(-38), 1.15);
  }
  const joey = o.joey ? `<g transform="translate(${f(15 * R)} ${f(-32 * R + bob)}) scale(1.35)">
    <ellipse cx="2" cy="0" rx="9" ry="7.5" fill="${v.face}"/><ellipse cx="9" cy="2" rx="4.4" ry="3.4" fill="${v.muzzle || v.furL}"/>
    <ellipse cx="12" cy="1.4" rx="2.2" ry="1.8" fill="${v.nose}"/><circle cx="-2" cy="-6.5" r="3" fill="${v.face}"/><circle cx="-2" cy="-6.5" r="1.6" fill="${v.ear}"/>
    <circle cx="5" cy="-2" r="1.8" fill="${INK}"/><circle cx="4.4" cy="-2.7" r="0.6" fill="#F7EEDC"/></g>` : '';
  const tail = `<path d="M${B(90, -88)} C${B(100, -86)} ${B(102, -78)} ${B(94, -74)} Z" fill="${v.furD}"/>`;
  // Kopf: groß, eckig-rund, breite Schnauze vorn, Nasenspiegel, kleine runde Ohren oben hinten
  const hx = -78 * R, hy = -96 * R + bob;
  const k = HK;
  const P = (x, y) => `${f(x * k)} ${f(y * k)}`;
  const mouthOpen = o.mouth * 5;
  const nose = v.square
    ? `<path d="M${P(-50, -18)} L${P(-36, -20)} C${P(-33, -14)} ${P(-33, -6)} ${P(-36, -2)} L${P(-50, -2)} C${P(-53, -8)} ${P(-53, -14)} ${P(-50, -18)} Z" fill="${v.nose}"/>`
    : `<path d="M${P(-49, -16)} C${P(-44, -21)} ${P(-36, -20)} ${P(-34, -14)} C${P(-33, -8)} ${P(-37, -3)} ${P(-44, -3)} C${P(-50, -4)} ${P(-53, -10)} ${P(-49, -16)} Z" fill="${v.nose}"/>`;
  const eyeX = -14 * k, eyeY = -24 * k, er = v.eye;
  const eye = o.blink
    ? `<path d="M${f(eyeX - er)} ${f(eyeY)} Q${f(eyeX)} ${f(eyeY + er * 0.8)} ${f(eyeX + er)} ${f(eyeY)}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`
    : (v.eyeR ? `<circle cx="${f(eyeX)}" cy="${f(eyeY)}" r="${f(er + 1.6)}" fill="${v.eyeR}"/>` : '') +
      `<circle cx="${f(eyeX)}" cy="${f(eyeY)}" r="${f(er)}" fill="${INK}"/><circle cx="${f(eyeX - er * 0.35)}" cy="${f(eyeY - er * 0.4)}" r="${f(Math.max(0.8, er * 0.32))}" fill="#F7EEDC"/>`;
  const headSvg = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(-o.head)} 10 0)">
    <path d="M${P(4, -40)} C${P(-14, -46)} ${P(-34, -38)} ${P(-44, -26)} C${P(-54, -18)} ${P(-56, -6)} ${P(-50, 4)} C${P(-44, 12)} ${P(-30, 16)} ${P(-14, 16)} C${P(4, 16)} ${P(18, 8)} ${P(22, -8)} C${P(24, -24)} ${P(18, -36)} ${P(4, -40)} Z" fill="${v.face}"/>
    <path d="M${P(-52, -2)} C${P(-46, 10)} ${P(-30, 14)} ${P(-14, 14)} C${P(-20, 8)} ${P(-34, 4)} ${P(-44, -4)} Z" fill="${v.muzzle || v.furD}" opacity="${v.muzzle ? 1 : 0.35}"/>
    ${v.muzzle ? `<path d="M${P(-52, -14)} C${P(-50, -24)} ${P(-40, -28)} ${P(-30, -26)} C${P(-28, -14)} ${P(-34, -2)} ${P(-48, -2)} Z" fill="${v.muzzle}"/>` : ''}
    <path d="M${P(-30, -38)} C${P(-10, -46)} ${P(10, -42)} ${P(20, -28)} C${P(8, -36)} ${P(-10, -38)} ${P(-30, -38)} Z" fill="${v.furL}" opacity="0.7"/>
    <circle cx="${f(10 * k)}" cy="${f(-40 * k)}" r="${f(7 * k)}" fill="${v.furD}"/><circle cx="${f(10 * k)}" cy="${f(-40 * k)}" r="${f(3.8 * k)}" fill="${v.ear}"/>
    ${nose}
    <path d="M${P(-46, 2)} Q${P(-36, 8 + mouthOpen)} ${P(-24, 6)}" fill="${o.mouth ? '#5A3A34' : 'none'}" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
    ${eye}</g>`;
  const shadow = o.shadow ? `<ellipse cx="0" cy="0" rx="104" ry="12" fill="${INK}" opacity="0.16"/>` : '';
  return `<g>${shadow}${legs}${tail}
    <path d="${body}" fill="${v.fur}"/>${stripe}
    <path d="${light}" fill="${v.furL}" opacity="0.55"/>
    <path d="${back}" fill="${v.furD}" opacity="0.35"/>
    <path d="${bellyP}" fill="${v.belly}"/>
    ${shag}
    ${legsNear}
    ${o.ivy ? full + inside : pouch + joey}
    ${headSvg}</g>`;
}

const POSES = {
  stand: () => pose({}),
  walk: () => pose({ step: 0.15 }),
  hum: () => pose({ head: 12, mouth: 1, blink: true }),
  joey: () => pose({ joey: true, head: -4 }),
  ivyFeet: () => pose({ ivy: 'feet', kick: 0.6 }),
  ivyPeek: () => pose({ ivy: 'peek', step: 0.3 }),
  ivyThrow: () => pose({ ivy: 'throw', step: 0.6 }),
};

module.exports = { VARIANTS, VARIANT, pose, POSES };
