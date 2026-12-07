// Misst die Umrisse von SVG-Stücken im Browser (getBBox), für die Bilder der Zuflucht (tools/build-art.cjs).
//   node tools/measure-svg.cjs ein.json aus.json
// ein.json: { defs, items: [{ id, svg }] } (svg in Weltkoordinaten); aus.json: { id: [x, y, w, h] }
const fs = require('fs');
const path = require('path');

function loadPlaywright() {
  try { return require('playwright'); } catch {}
  const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) {
    const p = path.join(cache, d, 'node_modules', 'playwright');
    if (fs.existsSync(p)) return require(p);
  }
  console.error('Playwright fehlt: einmal "npx playwright install chromium" ausführen.');
  process.exit(1);
}

(async () => {
  const [inFile, outFile] = process.argv.slice(2);
  const { defs, items } = JSON.parse(fs.readFileSync(inFile, 'utf8'));
  const html = `<!DOCTYPE html><html><body><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><defs>${defs}</defs>${
    items.map((it) => `<g id="m${it.id}">${it.svg}</g>`).join('')}</svg></body></html>`;
  const tmp = path.join(path.dirname(outFile), `measure-${process.pid}.html`);
  fs.writeFileSync(tmp, html);
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + tmp.replace(/\\/g, '/'));
    const res = await page.evaluate((ids) => {
      const o = {};
      for (const id of ids) { const b = document.getElementById('m' + id).getBBox(); o[id] = [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); }
      return o;
    }, items.map((it) => it.id));
    fs.writeFileSync(outFile, JSON.stringify(res));
  } finally {
    await browser.close();
    fs.unlinkSync(tmp);
  }
})();
