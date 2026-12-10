// Prüft, ob jeder Test-Schalter aus der Adresse (?energy=20 …) auch im Test-Spiel-Menü steht (PARAMS in src/ui/testPanel.js).
// Läuft vor `npm run dev`; fehlt einer, gibt es nur eine gelbe Warnung, der Server startet trotzdem.
// Gefunden wird alles der Form  new URLSearchParams(location.search).get('x') / .has('x')  sowie  params.get('x') / q.has('x') usw.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
// Absichtlich nicht im Menü: test (macht das Menü selbst), wipe/fresh (Test-Spiel ist ohnehin immer frisch), direct (screenshot.cjs)
const SKIP = new Set(['test', 'wipe', 'fresh', 'direct']);

const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.(js|mjs)$/.test(f.name)) files.push(p);
  }
})(SRC);

const RE = /(?:URLSearchParams\([^)]*\)|\b(?:params|q|qs|p|query|search))\.(?:get|has)\(\s*'([A-Za-z0-9_]+)'\s*\)/g;
const used = new Map();   // Name → Datei
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(RE)) if (!used.has(m[1])) used.set(m[1], path.relative(ROOT, f).replace(/\\/g, '/'));
}

const panel = fs.readFileSync(path.join(SRC, 'ui', 'testPanel.js'), 'utf8');
const listed = new Set([...panel.matchAll(/^\s*\['([A-Za-z0-9_]+)'/gm)].map((m) => m[1]));

const missing = [...used].filter(([k]) => !listed.has(k) && !SKIP.has(k));
if (missing.length) {
  console.warn('\x1b[33m⚠ Test-Schalter fehlen im Test-Spiel-Menü (PARAMS in src/ui/testPanel.js):\x1b[0m');
  for (const [k, f] of missing) console.warn(`  ?${k}   (${f})`);
} else {
  console.log(`Test-Schalter: alle ${used.size - [...used.keys()].filter((k) => SKIP.has(k)).length} im Test-Spiel-Menü.`);
}
