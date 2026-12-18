// Screenshots vom laufenden Spiel.
//
//   node tools/screenshot.cjs [--size pc|phone|tablet|1024x768] [--key d:800] [--eval "js"] [--wait 1500] [--out datei.png]
//
//   --key d:800      Taste 800 ms halten (mehrfach möglich, in dieser Reihenfolge); click@x,y tippt dort,
//                    pause:500 wartet, shot:name.png macht zwischendurch ein Bild
//   --eval "js"      im Spiel ausführen (window.__state = Lichtungs-Szene), mehrfach möglich, in Reihenfolge mit --key;
//                    ein zurückgegebenes Promise wird abgewartet (z. B. bis ein Dodo folgt)
//   --map tutorial   einzelne Testkarte (ohne: Durchlauf, beginnt mit der türkisen Lichtungswahl; Karte mit --key 1 wählen)
//   --weather rain   Wetter erzwingen (rain, sun, changeable; nur wo die Karte es kennt, src/weather.js)
//   --wait 1500      Millisekunden vor dem Bild
//   --shots 3        mehrere Bilder im Abstand von --every ms (Dateien -1, -2, …)
//   --until "js"     statt --wait warten, bis der Ausdruck wahr ist (höchstens 30 s)
//
// Wartet, bis der Aufzug unten ist (Phase "play") oder die Lichtungswahl da ist. Test-Port 5186; läuft dort kein Server, startet das Skript
// selbst einen (vite) und beendet ihn danach. Im Bash-Tool mit dangerouslyDisableSandbox aufrufen.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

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

const args = process.argv.slice(2);
const opt = { radio: false, map: null, size: 'pc', wait: 800, out: null, port: 5186, steps: [], shots: 1, every: 1000, until: null, lang: 'en' };
for (let i = 0; i < args.length; i++) {
  const a = args[i], v = args[i + 1];
  if (a === '--size') { opt.size = v; i++; }
  else if (a === '--wait') { opt.wait = Number(v); i++; }
  else if (a === '--out') { opt.out = v; i++; }
  else if (a === '--key') { opt.steps.push({ key: v }); i++; }
  else if (a === '--eval') { opt.steps.push({ eval: v }); i++; }
  else if (a === '--shots') { opt.shots = Number(v); i++; }
  else if (a === '--every') { opt.every = Number(v); i++; }
  else if (a === '--until') { opt.until = v; i++; }
  else if (a === '--lang') { opt.lang = v; i++; }
  else if (a === '--map') { opt.map = v; i++; }
  else if (a === '--weather') { opt.weather = v; i++; }
  else if (a === '--params') { opt.params = v; i++; }   // weitere URL-Parameter, z. B. variant=E1
  else if (a === '--radio') opt.radio = true;            // Funksprüche zeigen (sonst ?noradio: sie verdecken das Bild)
}
const SIZES = { pc: [1280, 720, false], phone: [844, 390, true], tablet: [1280, 800, true] };
const [W, H, touch] = SIZES[opt.size] || [...opt.size.split('x').map(Number), false];
const out = opt.out || path.join(__dirname, 'shots', `${opt.size}.png`);
fs.mkdirSync(path.dirname(out), { recursive: true });

const up = () => new Promise((res) => http.get(`http://localhost:${opt.port}/`, (r) => { r.resume(); res(true); }).on('error', () => res(false)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  let server = null;
  if (!(await up())) {
    server = spawn(process.execPath, [path.join(__dirname, '..', 'node_modules', 'vite', 'bin', 'vite.js'), '--port', String(opt.port), '--strictPort'],
      { cwd: path.join(__dirname, '..'), stdio: 'ignore' });
    for (let i = 0; i < 60 && !(await up()); i++) await sleep(250);
  }
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch });
  page.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('[shot]')) console.log('[console]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  try {
    await page.goto(`http://localhost:${opt.port}/?lang=${opt.lang}&direct${opt.map ? `&map=${opt.map}` : ''}${opt.weather ? `&weather=${opt.weather}` : ''}${opt.params ? `&${opt.params}` : ''}${opt.radio ? '' : '&noradio'}`);
    // auch Zeitsprung und Übergänge (?jump, ?transit) zählen als bereit
    await page.waitForFunction(() => (window.__state && window.__state.phase === 'play') || document.querySelector('.route') || document.querySelector('.biomes') ||
      (window.__game && (window.__game.scene.isActive('transit') || window.__game.scene.isActive('jump'))), null, { timeout: 30000 });
    for (const s of opt.steps) {
      if (s.eval) { const r = await page.evaluate(s.eval); if (r !== undefined) console.log('[eval]', JSON.stringify(r)); continue; }
      const k = s.key;
      if (k.startsWith('click@')) { const [x, y] = k.slice(6).split(',').map(Number); await page.mouse.click(x, y); continue; }
      if (k.startsWith('shot:')) { const f = path.join(path.dirname(out), k.slice(5)); await page.screenshot({ path: f }); console.log('Bild:', f); continue; }
      if (k.startsWith('pause:')) { await sleep(Number(k.slice(6))); continue; }
      const [name, ms] = k.split(':');
      const key = name.length === 1 ? name.toUpperCase() : name;
      if (ms) { await page.keyboard.down(key); await sleep(Number(ms)); await page.keyboard.up(key); } else await page.keyboard.press(key);
    }
    if (opt.until) await page.waitForFunction(opt.until, null, { timeout: 30000 }).catch(() => console.log('[until] Zeit abgelaufen'));
    else await sleep(opt.wait);
    for (let i = 0; i < opt.shots; i++) {
      const f = opt.shots > 1 ? out.replace(/\.png$/, `-${i + 1}.png`) : out;
      await page.screenshot({ path: f });
      console.log('Bild:', f);
      if (i + 1 < opt.shots) await sleep(opt.every);
    }
  } finally {
    await browser.close();
    if (server) server.kill();
  }
})();
