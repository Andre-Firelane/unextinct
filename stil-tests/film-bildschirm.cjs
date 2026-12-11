// Entwurf (plan.md 8d.4, Andre 11. Dezember 2026): wo der Film zur Bedrohung groß in der Höhle läuft, hinter Prof. Noah.
// Gewählt: Riesenbildschirm statt der runden Bildschirmwand, Plattform schmaler (Entwürfe A–C verworfen).
// node film-bildschirm.cjs → zuflucht-berg-hoehle-film.png (ein Bild aus dem Insel-Film, bei 5,9 s)
const fs = require('fs'), path = require('path');
const ZB = require('./zuflucht-berg.cjs');
let pw; try { pw = require('playwright'); } catch { const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) { pw = require(p); break; } } }
(async () => {
  const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: 1240, height: 760 } });
  // Filmbild: nur die Bildfläche (600 × 320 im Film, im Browser 1,875-fach)
  await pg.goto('file:///' + path.join(__dirname, 'film-inseln.html').replace(/\\/g, '/') + '?t=5.9');
  const box = await pg.locator('#v').boundingBox(), k = box.width / 640;
  const png = await pg.screenshot({ clip: { x: box.x + 20 * k, y: box.y + 20 * k, width: 600 * k, height: 320 * k } });
  const film = 'data:image/png;base64,' + png.toString('base64');
  ZB.caveScreen({ label: 'Riesenbildschirm, Plattform schmaler (Film bei 5,9 s)', film, W: 600, H: 320 });
  await pg.setViewportSize({ width: 1600, height: 900 });
  const f = path.join(__dirname, 'zuflucht-berg-hoehle-film');
  await pg.goto('file:///' + (f + '.svg').split(path.sep).join('/'));
  await pg.screenshot({ path: f + '.png' });
  await b.close(); console.log('ok');
})();
