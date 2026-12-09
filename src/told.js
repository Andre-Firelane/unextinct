// Funksprüche von Prof. Noah, die schon einmal kamen (Erklärungen, Lob beim ersten Tier einer Art, Wetter): im Browser
// gespeichert, damit er sie nicht auf jeder Lichtung wiederholt. Was nur für die eine Lichtung gilt (Begrüßung mit den
// Tieren der Karte, alle an Bord, seltenes Tier, Kapsel), läuft nicht hierüber. ?fresh vergisst alles (zum Testen).
import { getItem, setItem, removeItem } from './store.js';

const KEY = 'unextinct.told';
const known = new Set();
if (new URLSearchParams(location.search).has('fresh')) removeItem(KEY);
// Hauptmenü: neu laden (nach „Neues Spiel“ oder im Test-Spiel leer)
export function reloadTold() {
  known.clear();
  try { for (const k of JSON.parse(getItem(KEY) || '[]')) known.add(k); } catch { /* ohne Speicher eben jedes Mal */ }
}
reloadTold();

export const toldEver = (key) => known.has(key);
export function tellOnce(key) {
  if (known.has(key)) return false;
  known.add(key);
  setItem(KEY, JSON.stringify([...known]));
  return true;
}

// this.told der Lichtung: alles, was schon einmal kam, gilt als gesagt; neu Gesagtes wird gleich gespeichert
export function toldMap() {
  return new Proxy({}, {
    get: (o, k) => o[k] || (typeof k === 'string' && known.has(k)),
    set: (o, k, v) => { o[k] = v; if (v && typeof k === 'string') tellOnce(k); return true; },
  });
}
