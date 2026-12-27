// Laden in Paketen und mit Neuversuch (27. Dezember 2026). Ohne Pakete holte eine Lichtung rund 350 Bilder einzeln; bei
// 600 ms Verzögerung im WLAN dauerte das 50 s. Und eine einzige hängende oder fehlende Datei hielt das Spiel für immer an.
// Die Szenen laden weiter mit this.load.svg/audio, nur die Quelle ist hier eine andere:
// - Pakete (tools/pack-art.mjs beim Build, Regel src/packRule.js). Beim Entwickeln gibt es keine, dann lädt alles einzeln.
// - Kommt STALL ms lang nichts mehr an, wird abgebrochen und neu versucht; klappt ein Paket gar nicht, einzeln laden.
// - Einzeldateien: Zeitgrenze und Neuversuche (LOADER in der Spiel-Konfiguration, src/main.js). Eine Webseite statt eines Bilds
//   (so antwortet der Server, wenn eine Datei fehlt, z. B. während neu gebaut wird) zählt als Fehler.
import Phaser from 'phaser';
import { packOf, SOUND_PACK } from './packRule.js';
import { nextPet } from './ui/logoPet.js';

export const LOADER = { maxParallelDownloads: 32, maxRetries: 6, timeout: 45000 };
const STALL = 9000, TRIES = 5;
const KEEP = 30e6;               // so viele Zeichen Zeichnungen im Speicher behalten (die ältesten Pakete gehen zuerst)
const PIN = new Set(['ark']);    // Bilder der Heimreise: bleiben da, sobald sie einmal geladen sind

let list = {};
const packs = new Map();         // Name → { p: Promise, size }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url) {
  const ctl = new AbortController();
  let timer = setTimeout(() => ctl.abort(), STALL);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok || /text\/html/.test(res.headers.get('content-type') || '')) throw new Error(`fehlt: ${url}`);
    const rd = res.body.getReader(), dec = new TextDecoder(), parts = [];
    for (;;) {
      const { done, value } = await rd.read();
      clearTimeout(timer);
      if (done) break;
      parts.push(dec.decode(value, { stream: true }));
      timer = setTimeout(() => ctl.abort(), STALL);
    }
    return parts.join('') + dec.decode();
  } finally { clearTimeout(timer); }
}
// art.json: ohne sie geht nichts, deshalb so lange versuchen, bis sie da ist
export async function fetchJson(url) {
  for (let n = 1; ; n++) {
    try { return JSON.parse(await fetchText(url)); } catch (err) { console.warn('[laden]', url, err && err.message); await wait(Math.min(4000, 500 * n)); }
  }
}
export async function loadPackList() {
  if (import.meta.env.DEV) return;
  for (let n = 0; n < 3; n++) {
    try { list = JSON.parse(await fetchText('packs/packs.json')); return; } catch { await wait(400 * (n + 1)); }
  }
}
function getPack(name) {
  const had = packs.get(name);
  if (had) { packs.delete(name); packs.set(name, had); return had.p; }   // zuletzt benutzt nach hinten
  const e = { size: 0 };
  e.p = (async () => {
    for (let n = 0; n < TRIES; n++) {
      try {
        const s = await fetchText(`packs/${list[name]}`), files = JSON.parse(s);
        e.size = s.length;
        trim();
        return files;
      } catch (err) { console.warn('[Paket]', name, err && err.message); await wait(500 * (n + 1)); }
    }
    packs.delete(name);          // später noch einmal versuchen
    return null;
  })();
  packs.set(name, e);
  return e.p;
}
function trim() {
  let sum = 0;
  for (const e of packs.values()) sum += e.size;
  for (const [k, e] of packs) {
    if (sum <= KEEP) break;
    if (!e.size || PIN.has(k)) continue;
    packs.delete(k); sum -= e.size;
  }
}
const packFor = (file) => {
  const p = file.type === 'svg' ? /^art\/[^/]+\.svg$/.test(file.url) && packOf(file.key) : file.type === 'audio' ? SOUND_PACK : null;
  return p && list[p] ? p : null;
};
const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;

export function installLoader() {
  const F = Phaser.Loader.File.prototype, P = Phaser.Loader.LoaderPlugin.prototype;
  const load = F.load, onLoad = F.onLoad, onError = F.onError, start = P.start;
  // alle Pakete einer Szene gleich beim Start anfordern, nicht erst, wenn ihre Dateien an der Reihe sind
  P.start = function (...a) {
    if (!this.isLoading()) for (const f of this.list.entries ? [...this.list.entries] : []) { const p = packFor(f); if (p) getPack(p); }
    return start.apply(this, a);
  };
  F.load = function () {
    const p = !this.noPack && packFor(this);
    if (!p) return load.call(this);
    this.state = Phaser.Loader.FILE_LOADING;
    this.src = this.url;
    getPack(p).then((files) => {
      const L = this.loader;
      if (!L || !L.inflight || !L.inflight.contains(this)) return;   // Szene inzwischen verlassen
      const d = files && files[this.key];
      if (!d) { this.noPack = true; load.call(this); return; }
      this.xhrLoader = this.type === 'audio' ? { response: bytes(d) } : { responseText: d };
      this.state = Phaser.Loader.FILE_LOADED;
      L.nextFile(this, true);
    });
  };
  F.onLoad = function (xhr, ev) {
    if (xhr.status === 200 && /text\/html/.test(xhr.getResponseHeader('content-type') || '')) { this.onError(xhr, ev); return; }
    onLoad.call(this, xhr, ev);
  };
  F.onError = function (...a) {
    console.warn('[laden]', this.key, 'noch', this.retryAttempts);
    if (!(this.retryAttempts > 0)) { onError.apply(this, a); return; }
    this.resetXHR();
    this.retryAttempts--;
    setTimeout(() => { const L = this.loader; if (L && L.inflight && L.inflight.contains(this)) load.call(this); }, 600);
  };
}

// Ladebalken für Szenen ohne eigenen Ladebildschirm (Zeitsprung, Übergang, Tal): erst, wenn es spürbar dauert. Am Ende von
// preload aufrufen
export function lateBar(scene, after = 500) {
  const bar = document.getElementById('loading');
  if (!bar) return;
  const fill = bar.querySelector('.fill');
  let shown = false;
  const set = (v) => { if (shown) fill.style.width = `${Math.round(10 + 90 * v)}%`; };
  const timer = setTimeout(() => { shown = true; nextPet(); bar.classList.remove('gone'); set(scene.load.progress || 0); }, after);
  const end = () => {
    clearTimeout(timer); scene.load.off('progress', set); scene.load.off('complete', end); scene.events.off('shutdown', end);
    if (shown) { shown = false; bar.classList.add('gone'); }
  };
  scene.load.on('progress', set);
  scene.load.once('complete', end);
  scene.events.once('shutdown', end);
  if (!scene.load.list.size) end();
}
