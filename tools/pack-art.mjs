// Nach „vite build“: bündelt die vielen kleinen Dateien zu Paketen (dist/packs/), damit bei langsamem Netz nicht Hunderte
// Anfragen nacheinander warten (Waldkarte: 350 Dateien, 27. Dezember 2026). Die Einzeldateien bleiben daneben liegen (Bilder der
// Oberfläche, Rückfall in src/artPack.js). Aufruf: node tools/pack-art.mjs [Ordner, sonst dist]
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { packOf, SOUND_PACK, BIG_SOUND } from '../src/packRule.js';

const dist = path.resolve(process.argv[2] || 'dist'), out = path.join(dist, 'packs');
const packs = {};
const add = (p, key, v) => { (packs[p] = packs[p] || {})[key] = v; };
for (const f of fs.readdirSync(path.join(dist, 'art')).sort()) {
  if (!f.endsWith('.svg')) continue;
  const key = f.slice(0, -4), p = packOf(key);
  if (p) add(p, key, fs.readFileSync(path.join(dist, 'art', f), 'utf8'));
}
for (const f of fs.readdirSync(path.join(dist, 'sounds')).sort()) {
  const key = f.slice(0, -4);
  if (f.endsWith('.mp3') && !BIG_SOUND.test(key)) add(SOUND_PACK, key, fs.readFileSync(path.join(dist, 'sounds', f)).toString('base64'));
}
fs.mkdirSync(out, { recursive: true });
const list = {};
let bytes = 0;
for (const [p, files] of Object.entries(packs)) {
  if (Object.keys(files).length < 2) continue;   // eine Datei allein: einzeln laden
  const s = JSON.stringify(files), name = `${p}.${createHash('sha1').update(s).digest('hex').slice(0, 8)}.json`;
  fs.writeFileSync(path.join(out, name), s);
  list[p] = name; bytes += s.length;
}
fs.writeFileSync(path.join(out, 'packs.json'), JSON.stringify(list));
console.log(`Pakete: ${Object.keys(list).length} (${(bytes / 1e6).toFixed(0)} MB ungepackt) in ${path.relative(process.cwd(), out)}`);
