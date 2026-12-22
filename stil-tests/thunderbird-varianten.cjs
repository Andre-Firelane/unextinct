// Donnervogel (Genyornis): Entwürfe A–D (+ A2) als Standbilder, Figur in thunderbird.cjs. Gewählt: A2 (22. Dezember 2026).
// node thunderbird-varianten.cjs [A,C] → thunderbird-varianten.svg und .png
const fs = require('fs'), path = require('path');
const { DEFS } = require('./chars.cjs');
const girl = require('./girl.cjs');
const K = require('./kangaroo.cjs');
const Th = require('./thylacine.cjs');
const E = require('./echidna.cjs');
const Pk = require('./parakeet.cjs');
const { VARIANTS, VARIANT, POSES, SIZE, rings } = require('./thunderbird.cjs');

const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(VARIANTS);
  const PW = 960, PH = 640, BIG = 2.7, SM = 0.78, GY = PH - 110;
  const Tx = (x, y, t, s = 12) => `<text x="${x}" y="${y}" font-family="Trebuchet MS, Arial" font-size="${s}" fill="#2C3A44">${t}</text>`;
  let body = '';
  ids.forEach((id, i) => {
    VARIANT.id = id;
    const x0 = (i % 2) * PW, y0 = Math.floor(i / 2) * PH;
    const cell = (cx, cy, label, fig, x = 0) => `${Tx(cx - 70, cy - 170, label)}<g transform="translate(${cx + 10 + x} ${cy}) scale(${SM})">${fig}</g>`;
    body += `<g transform="translate(${x0} ${y0})">
      <rect width="${PW}" height="${PH}" fill="#F4E6CA"/><rect y="${GY}" width="${PW}" height="${PH - GY}" fill="#D9A97A"/>
      <rect width="${PW}" height="${PH}" fill="none" stroke="#2C3A44" stroke-width="2"/>
      <text x="18" y="36" font-family="Trebuchet MS, Arial" font-size="26" font-weight="bold" fill="#2C3A44">${id}</text>
      ${Tx(50, 34, VARIANTS[id].label, 14)}
      <g transform="translate(250 470) scale(${BIG})">${POSES.stand()}</g>
      ${cell(560, 240, 'stakst (leise)', POSES.walk())}
      ${cell(710, 240, 'gelockt: stampft laut', POSES.stomp())}
      ${cell(860, 240, 'sucht den Boden ab (bereit)', POSES.search(), 10)}
      ${cell(560, 470, 'Alarm: plustert, dröhnt', POSES.alarm() + rings(-46, -136), 6)}
      ${cell(710, 470, 'rennt davon', POSES.run(), 8)}
      ${cell(860, 470, 'Freude', POSES.joy())}
      <g transform="translate(60 ${PH - 22}) scale(0.8)">${girl.idle(0)}</g>
      <g transform="translate(180 ${PH - 22}) scale(${0.8 * SIZE})">${POSES.stand()}</g>
      <g transform="translate(320 ${PH - 22}) scale(0.8)">${K.POSES.stand()}</g>
      <g transform="translate(470 ${PH - 22}) scale(0.8)">${Th.POSES.stand()}</g>
      <g transform="translate(600 ${PH - 22}) scale(${0.8 * E.SIZE})">${E.POSES.stand()}</g>
      <g transform="translate(700 ${PH - 22}) scale(${0.8 * Pk.SIZE})">${Pk.POSES.stand()}</g>
      ${Tx(50, PH - 4, 'Spielgröße: Ivy, Donnervogel, Riesenkänguru, Beutelwolf, Ameisenigel, Paradiessittich')}
    </g>`;
  });
  const W = Math.min(2, ids.length) * PW, Hh = Math.ceil(ids.length / 2) * PH;
  const out = path.join(__dirname, process.argv[2] ? `thunderbird-varianten-${ids.join('-')}.svg` : 'thunderbird-varianten.svg');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs>${DEFS}</defs>${body}</svg>`;
  fs.writeFileSync(out, svg);
  let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
    for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
  (async () => {
    const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
    await pg.setContent(`<html><body style="margin:0">${svg}</body></html>`); await pg.screenshot({ path: out.replace('.svg', '.png') }); await b.close();
    console.log(out.replace('.svg', '.png'));
  })();
VARIANT.id = 'A2';
