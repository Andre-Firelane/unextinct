// Zwergflusspferd: Kontaktbogen aller Bewegungen (6 Bilder je Bewegung, Zellränder sichtbar und abgeschnitten wie im Spiel).
// node hippo-bewegungen.cjs → hippo-bewegungen.svg (PNG mit Chrome)
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const H = require('./hippo.cjs');
const kinds = ['idle', 'idleBack', 'walk', 'walkBack', 'run', 'graze', 'sniff', 'startle', 'call', 'joy', 'float', 'swim', 'dive'];
const n = 6, S = 1.2, LW = 80;
let b = '', y = 0;
kinds.forEach((k, r) => {
  const c = (H.CELLS && H.CELLS[k]) || H.CELL, wet = ['float', 'swim', 'dive'].includes(k);
  b += `<text x="6" y="${y + 20}" font-family="Arial" font-size="14" fill="#2C3A44">${k}</text>`;
  for (let i = 0; i < n; i++) {
    const x = LW + i * c.CW * S;
    b += `<clipPath id="c${r}_${i}"><rect x="${x}" y="${y}" width="${c.CW * S}" height="${c.CH * S}"/></clipPath>`;
    b += `<g clip-path="url(#c${r}_${i})"><rect x="${x}" y="${y}" width="${c.CW * S}" height="${c.CH * S}" fill="${wet ? '#4FA59D' : '#E9D6A8'}" stroke="#bbb"/>`;
    b += `<g transform="translate(${x + c.FX * S} ${y + c.FY * S}) scale(${S})">${H[k](i / n)}</g></g>`;
  }
  y += c.CH * S + 6;
});
const W = LW + n * 172 * S;
fs.writeFileSync(path.join(__dirname, 'hippo-bewegungen.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${y}"><defs>${DEFS}</defs><rect width="100%" height="100%" fill="#F4EBD3"/>${b}</svg>`);
console.log(Math.ceil(W), Math.ceil(y));
