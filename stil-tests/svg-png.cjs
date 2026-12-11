// SVG-Entwürfe als PNG (1600 × 900) mit Chrome headless: node svg-png.cjs datei.svg [weitere.svg …]
const fs = require('fs'), path = require('path');
function loadPlaywright() {
  try { return require('playwright'); } catch {}
  const cache = path.join(process.env.LOCALAPPDATA ?? '', 'npm-cache', '_npx');
  for (const d of fs.existsSync(cache) ? fs.readdirSync(cache) : []) { const p = path.join(cache, d, 'node_modules', 'playwright'); if (fs.existsSync(p)) return require(p); }
  throw new Error('Playwright fehlt');
}
(async () => {
  const b = await loadPlaywright().chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  for (const f of process.argv.slice(2)) { const abs = path.resolve(f); await p.goto('file:///' + abs.split(path.sep).join('/')); await p.screenshot({ path: abs.replace(/\.svg$/, '.png') }); }
  await b.close();
})();
