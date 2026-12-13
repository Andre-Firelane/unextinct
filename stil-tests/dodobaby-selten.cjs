// Dodo-Nachwuchs seltener Eltern (plan.md 7.0c: Seltenheit und Farben erbt das Junge): je Variante Eltern, Baby, halbwüchsig
// (vorn und hinten). node dodobaby-selten.cjs → dodobaby-selten.svg (PNG: node svg-png.cjs dodobaby-selten.svg)
const fs = require('fs'), path = require('path');
const { DEFS, C } = require('./chars.cjs');
const DODO = require('./dodo.cjs'), M = require('./dodobaby.cjs');
const rows = [['normal', null], ...Object.entries(M.RARE)];
let b = `<rect width="1600" height="900" fill="#E8E2D4"/>`;
rows.forEach(([id, v], r) => {
  const y = 150 + r * 170, S = 1.9;
  b += `<rect x="12" y="${y - 140}" width="1576" height="160" rx="10" fill="#F6F1E6"/>`;
  b += `<text x="30" y="${y - 60}" font-family="Bahnschrift, sans-serif" font-size="20" fill="${C.ink}">${id === 'normal' ? 'normal' : id + ' ' + v.name.de}</text>`;
  DODO.setLook(v ? DODO.RARE[id].look : {}); M.setLook(v ? v.look : {});
  const sz = (v && v.size) || 1;
  const figs = [DODO.idle(0), M.babyIdle(0), M.babyIdleBack(0), M.babySleep(0), M.teenIdle(0), M.teenIdleBack(0), M.teenJoy(0.3)];
  figs.forEach((svg, i) => { b += `<g transform="translate(${330 + i * 185} ${y}) scale(${S * sz})">${svg}</g>`; });
});
DODO.setLook(); M.setLook();
fs.writeFileSync(path.join(__dirname, 'dodobaby-selten.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900"><defs>${DEFS}${M.DEFS}</defs>${b}</svg>`);
