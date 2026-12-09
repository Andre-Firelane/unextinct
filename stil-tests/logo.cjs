// Logo-Entwürfe für Unextinct, mit dem Spiel-Dodo. Vier Varianten nebeneinander:
// A Stempel:   „EXTINCT“ in Tinte, „UN“ als schräger Korallen-Stempel davor, Dodo springt oben auf dem T
// B Abzeichen: eckiges Zeitportal (Achteck) mit Dodo, Band mit Schriftzug quer darüber
// C Hervorlugen: dunkel, Dodo schaut hinter einer Schrifttafel hervor, das X aus zwei Bernstein-Splittern
// D Bernstein: links ein Bernstein mit Dodo-Umriss drin (ausgestorben), rechts der echte Dodo daneben (zurück)
// node stil-tests/logo.cjs → stil-tests/logo-varianten.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const dodo = require('./dodo.cjs');

const f = (n) => Number(n.toFixed(1));
const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}"${extra}/>`;
const UI = { ink: '#2C3A44', cream: '#FFF7EA', paper: '#FBF3E4', coral: '#E9876D', coralD: '#C96B53', teal: '#2E7C74', tealL: '#3FB3AC',
  gold: '#E8B84E', goldD: '#C89436', goldL: '#F6D27A', night: '#26323B', green: '#4FAE5E' };
const FONTN = `font-family="Bahnschrift, Barlow, sans-serif"`, FONT = FONTN + ` font-weight="700"`;
const W = 800, H = 450;
const label = (t) => `<text x="24" y="${H - 20}" ${FONTN} font-size="16" fill="#8A949B">${t}</text>`;

// A: Stempel
function A() {
  let s = `<rect width="${W}" height="${H}" fill="${UI.paper}"/>`;
  // „UN“-Stempel
  s += `<g transform="translate(118 268) rotate(-8)">
<rect x="-6" y="-92" width="150" height="104" fill="${UI.teal}" transform="translate(6 7)"/>
<rect x="-6" y="-92" width="150" height="104" fill="${UI.tealL}"/>
<rect x="2" y="-84" width="134" height="88" fill="none" stroke="${UI.cream}" stroke-width="3"/>
<text x="69" y="-6" text-anchor="middle" ${FONT} font-size="96" fill="${UI.cream}">UN</text></g>`;
  s += `<text x="272" y="272" ${FONT} font-size="120" fill="${UI.ink}" letter-spacing="-2">EXTINCT</text>`;
  // Dodo springt auf dem T
  s += `<g transform="translate(672 190) scale(2.1)">${dodo.idle(0)}</g>`;
  s += `<text x="276" y="318" ${FONTN} font-size="22" fill="${UI.teal}" letter-spacing="6">RESCUE THROUGH TIME</text>`;
  return s + label('A · Stempel');
}

// B: Abzeichen
function B() {
  let s = `<rect width="${W}" height="${H}" fill="${UI.paper}"/>`;
  const cx = 400, cy = 200, oct = (r, rot = Math.PI / 8) => Array.from({ length: 8 }, (_, i) => [cx + r * Math.cos(rot + i * Math.PI / 4), cy + r * Math.sin(rot + i * Math.PI / 4)]);
  s += poly(oct(168).map(([x, y]) => [x + 7, y + 8]), UI.ink, ' opacity="0.18"');
  s += poly(oct(168), UI.gold);
  s += poly(oct(150), UI.teal);
  s += poly(oct(150).slice(0, 5).concat([[cx, cy]]), UI.tealL, ' opacity="0.35"');
  // Zeitstriche wie ein Zifferblatt
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12, r0 = i % 6 ? 136 : 126;
    s += `<line x1="${f(cx + r0 * Math.cos(a))}" y1="${f(cy + r0 * Math.sin(a))}" x2="${f(cx + 146 * Math.cos(a))}" y2="${f(cy + 146 * Math.sin(a))}" stroke="${UI.cream}" stroke-width="${i % 6 ? 2 : 4}" opacity="0.7"/>`;
  }
  s += `<ellipse cx="${cx}" cy="${cy + 66}" rx="60" ry="12" fill="${UI.ink}" opacity="0.25"/>`;
  s += `<g transform="translate(${cx + 6} ${cy + 66}) scale(2.6)">${dodo.idle(0)}</g>`;
  // Band
  const by = 300;
  s += poly([[170, by - 4], [222, by - 4], [222, by + 58], [170, by + 58], [190, by + 27]], UI.coralD);
  s += poly([[630, by - 4], [578, by - 4], [578, by + 58], [630, by + 58], [610, by + 27]], UI.coralD);
  s += poly([[210, by - 16], [590, by - 16], [598, by + 42], [202, by + 42]], UI.coral);
  s += `<text x="${cx}" y="${by + 28}" text-anchor="middle" ${FONT} font-size="54" fill="${UI.cream}" letter-spacing="3">UNEXTINCT</text>`;
  return s + label('B · Abzeichen');
}

// Bernstein-Splitter (für C) und Bernstein (für D)
const shard = (pts0, c1, c2) => poly(pts0, c1) + poly([pts0[0], pts0[1], [(pts0[0][0] + pts0[2][0]) / 2, (pts0[0][1] + pts0[2][1]) / 2]], c2);

// C: Hervorlugen
function C() {
  let s = `<rect width="${W}" height="${H}" fill="${UI.night}"/>`;
  for (let gx = 0; gx < W; gx += 40) s += `<rect x="${gx}" width="1" height="${H}" fill="#3FC1B0" opacity="0.05"/>`;
  for (let gy = 0; gy < H; gy += 40) s += `<rect y="${gy}" width="${W}" height="1" fill="#3FC1B0" opacity="0.05"/>`;
  // Dodo hinter der Tafel
  s += `<g transform="translate(560 300) scale(3.1)">${dodo.call(0.45)}</g>`;
  // Tafel
  s += poly([[90, 200], [716, 186], [730, 318], [80, 330]], UI.teal);
  s += poly([[80, 192], [708, 178], [720, 306], [72, 320]], UI.cream);
  s += `<g transform="rotate(-1.3 400 250)">
<text x="104" y="296" ${FONT} font-size="100" fill="${UI.ink}">UNE</text>
<text x="410" y="296" ${FONT} font-size="100" fill="${UI.ink}">TINCT</text></g>`;
  // X aus zwei Bernstein-Splittern
  s += `<g transform="translate(360 256) rotate(-1.3)">
${shard([[-34, -44], [-18, -46], [34, 42], [18, 44]], UI.gold, UI.goldL)}
${shard([[18, -46], [34, -44], [-18, 44], [-34, 42]], UI.goldD, UI.gold)}
${poly([[-6, -4], [0, -10], [6, -4], [0, 4]], UI.goldL)}</g>`;
  s += `<text x="400" y="380" text-anchor="middle" ${FONTN} font-size="20" fill="#C9D6DC" letter-spacing="8">RESCUE THROUGH TIME</text>`;
  return s + label('C · Hervorlugen');
}

// D: Bernstein
function D() {
  let s = `<rect width="${W}" height="${H}" fill="${UI.paper}"/>`;
  const gx = 170, gy = 190;
  const gem = [[gx - 70, gy - 40], [gx - 20, gy - 110], [gx + 54, gy - 100], [gx + 84, gy - 20], [gx + 50, gy + 84], [gx - 40, gy + 96], [gx - 86, gy + 30]];
  s += poly(gem.map(([x, y]) => [x + 6, y + 8]), UI.ink, ' opacity="0.18"');
  s += poly(gem, UI.gold);
  s += poly([gem[0], gem[1], gem[2], [gx + 10, gy - 30]], UI.goldL);
  s += poly([gem[3], gem[4], gem[5], [gx + 10, gy + 30]], UI.goldD);
  // Dodo-Umriss im Bernstein
  s += `<g transform="translate(${gx + 6} ${gy + 56}) scale(1.9)" filter="url(#silD)" opacity="0.55">${dodo.idle(0)}</g>`;
  s += poly([[gx - 50, gy - 50], [gx - 30, gy - 86], [gx - 22, gy - 80], [gx - 42, gy - 44]], '#FFFFFF', ' opacity="0.5"');
  // Splitter fliegen ab
  s += shard([[gx + 96, gy - 56], [gx + 112, gy - 70], [gx + 118, gy - 48]], UI.gold, UI.goldL);
  s += shard([[gx + 104, gy + 4], [gx + 124, gy - 6], [gx + 120, gy + 14]], UI.goldD, UI.gold);
  // echter Dodo springt heraus
  s += `<g transform="translate(336 286) scale(2.2)">${dodo.joy(0.3)}</g>`;
  s += `<text x="418" y="226" ${FONT} font-size="66" fill="${UI.ink}">UN<tspan fill="${UI.coral}">EXTINCT</tspan></text>`;
  s += `<rect x="420" y="246" width="330" height="5" fill="${UI.gold}"/>`;
  s += `<text x="421" y="282" ${FONTN} font-size="17" fill="${UI.teal}" letter-spacing="6">RESCUE THROUGH TIME</text>`;
  return s + label('D · Bernstein');
}

const panels = [A, B, C, D].map((fn, i) => `<g transform="translate(${(i % 2) * W} ${Math.floor(i / 2) * H})">${fn()}</g>`).join('');
const defs = `${DEFS}<filter id="silD"><feFlood flood-color="#7A4E1E"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
fs.writeFileSync(path.join(__dirname, 'logo-varianten.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${2 * W} ${2 * H}" width="${2 * W}" height="${2 * H}"><defs>${defs}</defs>${panels}
<rect x="${W - 1}" width="2" height="${2 * H}" fill="#C9C2B4"/><rect y="${H - 1}" width="${2 * W}" height="2" fill="#C9C2B4"/></svg>`);
console.log('ok');
