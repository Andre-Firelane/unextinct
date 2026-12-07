// Vorschaubilder der Inseln für das Wolkenloch an der Reling der Arche (src/scenes/ArkScene.js): Boden und alle Dinge
// darauf (Bäume, Steine, Gras) von oben, klein als PNG (public/art/view-<insel>.png). Gezeichnet im Browser (Playwright),
// neu nur, wenn sich die Insel geändert hat (Prüfsumme in tools/view-hashes.json).
//   node tools/make-views.cjs   (läuft am Ende von tools/build-art.cjs)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ART = path.join(__dirname, '..', 'public', 'art');
const HASHF = path.join(__dirname, 'view-hashes.json');
const W = 640;                                   // Breite des Bildes in Pixeln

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
  const meta = JSON.parse(fs.readFileSync(path.join(ART, 'art.json'), 'utf8'));
  const old = fs.existsSync(HASHF) ? JSON.parse(fs.readFileSync(HASHF, 'utf8')) : {};
  const hashes = {}, todo = [];
  for (const [id, m] of Object.entries(meta.maps)) {
    if (id === 'tutorial') continue;
    const file = (k) => path.join(ART, `${k}.svg`);
    const keys = [...m.chunks.map((c) => c.key), ...new Set(m.props.map((p) => p.key))];
    const h = crypto.createHash('sha1').update(JSON.stringify(m)).update(keys.map((k) => (fs.existsSync(file(k)) ? fs.statSync(file(k)).size : 0)).join(',')).digest('hex').slice(0, 16);
    hashes[id] = h;
    if (old[id] !== h || !fs.existsSync(path.join(ART, `view-${id}.png`))) todo.push(id);
  }
  if (!todo.length) { fs.writeFileSync(HASHF, JSON.stringify(hashes)); return; }
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const base = 'file:///' + ART.replace(/\\/g, '/') + '/';
    await page.goto(base + 'art.json');
    for (const id of todo) {
      const m = meta.maps[id];
      const s = W / m.bounds.w, H = Math.round(m.bounds.h * s);
      const props = m.props.map((p) => ({ ...p, sh: meta.sheets[p.key] })).filter((p) => p.sh).sort((a, b) => a.y - b.y);
      await page.setViewportSize({ width: W, height: H });
      await page.setContent(`<html><body style="margin:0;background:#3A968F"><canvas id="c" width="${W}" height="${H}"></canvas></body></html>`);
      await page.evaluate(async ({ m, props, s, base }) => {
        const load = (k) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `${base}${k}.svg`; });
        const imgs = {};
        for (const k of [...m.chunks.map((c) => c.key), ...new Set(props.map((p) => p.key))]) imgs[k] = await load(k);
        const g = document.getElementById('c').getContext('2d'), b = m.bounds;
        for (const c of m.chunks) if (imgs[c.key]) g.drawImage(imgs[c.key], (c.x - b.x) * s, (c.y - b.y) * s, c.w * s, c.h * s);
        for (const p of props) {
          const img = imgs[p.key], q = p.sh;
          if (!img) continue;
          const f = p.frame || 0, sc = (p.scale || 1) * s, y = p.y - (p.high ? m.E || 0 : 0);
          g.save();
          g.translate((p.x - b.x) * s, (y - b.y) * s);
          if (p.flip) g.scale(-1, 1);
          const kx = img.naturalWidth / (Math.min(12, q.N) * q.CW), ky = img.naturalHeight / (Math.ceil(q.N / 12) * q.CH);
          g.drawImage(img, (f % 12) * q.CW * kx, Math.floor(f / 12) * q.CH * ky, q.CW * kx, q.CH * ky, -q.FX * sc, -q.FY * sc, q.CW * sc, q.CH * sc);
          g.restore();
        }
      }, { m, props, s, base });
      await page.locator('#c').screenshot({ path: path.join(ART, `view-${id}.png`) });
    }
    console.log('Inselbilder:', todo.length);
  } finally {
    await browser.close();
  }
  fs.writeFileSync(HASHF, JSON.stringify(hashes));
})();
