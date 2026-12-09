// Spielmenü (Andre, 9. Dezember 2026): Knopf unten links neben dem Tierbuch oder Taste P, überall (Lichtung, Arche,
// Zuflucht). Weiterspielen, Speichern (das Spiel speichert ohnehin bei jeder Änderung, der Knopf schreibt den Stand
// sofort und zeigt die Uhrzeit) und Hauptmenü. Während einer Expedition fragt das Hauptmenü erst nach: der Durchlauf endet,
// gerettete Tiere sind sicher, Tiere der laufenden Lichtung bleiben zurück. Solange es offen ist, stehen die Szenen still.
// Zum Hauptmenü wird die Seite neu geladen (ohne Test-Schalter in der Adresse, sonst käme kein Menü).
import { t, LANG } from '../text.js';
import { coll, saveNow } from '../collection.js';
import { store } from '../store.js';
import { confirmBox } from './confirm.js';
import { edge } from '../view.js';

const BLOCKERS = '.route, .biomes, .supply, .ref, .news, .confirm, .book, #menu:not(.gone), #loading:not(.gone)';
const MENU_ICON = `<svg viewBox="0 0 40 40" width="30" height="30"><path d="M9 12 L31 12 M9 20 L31 20 M9 28 L31 28" stroke="#2E7C74" stroke-width="4" stroke-linecap="round"/></svg>`;
const KEEP = ['lang', 'res', 'fps'];                    // diese Schalter bleiben beim Neuladen

let el = null, paused = [], saved = false;
const game = () => window.__game;
const inRun = () => ['clearing', 'ark', 'transit'].some((k) => { const s = game()?.scene.getScene(k); return s && (s.sys.isActive() || s.sys.isPaused()); });

function savedLine() {
  if (store.test) return t('gmTest');
  if (!coll.savedAt) return '';
  const time = new Date(coll.savedAt).toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' });
  return `${saved ? `${t('gmSaved')} · ` : ''}${t('gmLast', time)}`;
}

export function setupGameMenu() {
  const btn = document.createElement('div');
  btn.className = 'menubtn';
  btn.innerHTML = `<div class="shadow"></div><div class="box"></div><span class="ico">${MENU_ICON}</span>`;
  btn.title = `${t('gmTitle')} (P)`;
  btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); });
  btn.addEventListener('click', (e) => { e.stopPropagation(); if (el) close(); else if (!document.querySelector(BLOCKERS)) open(); });
  document.getElementById('ui').append(btn);
  window.addEventListener('keydown', (e) => {
    if (el || e.code !== 'KeyP' || e.repeat || /INPUT|TEXTAREA/.test(e.target?.tagName || '')) return;
    if (document.querySelector(BLOCKERS)) return;
    e.stopPropagation(); e.preventDefault();
    open();
  }, true);
}

function render() {
  el.innerHTML = `<div class="gm-in">
    <h2>${t('gmTitle')}</h2>
    <button class="mbtn go" data-act="resume"><span>${t('menuContinue')}</span></button>
    <button class="mbtn" data-act="save"${store.test ? ' disabled' : ''}><span>${saved ? `✓ ${t('gmSaved')}` : t('gmSave')}</span></button>
    <button class="mbtn" data-act="title"><span>${t('gmToMenu')}</span></button>
    <p class="gm-saved">${savedLine()}</p></div>`;
  const k = Math.min(1, (window.innerWidth - 24 - edge()) / 440, (window.innerHeight - 24 - edge()) / 480);
  el.querySelector('.gm-in').style.transform = `translate(-50%, -50%) scale(${k})`;
}

function open() {
  paused = (game()?.scene.getScenes(true) || []);
  for (const s of paused) s.scene.pause();
  saved = false;
  el = document.createElement('div');
  el.className = 'gmenu';
  document.getElementById('ui').append(el);
  render();
  el.addEventListener('pointerdown', onDown);
  window.addEventListener('keydown', onKey, true);
}

function close() {
  if (!el) return;
  window.removeEventListener('keydown', onKey, true);
  el.remove(); el = null;
  for (const s of paused) if (s.sys.isPaused()) s.scene.resume();
  paused = [];
}

function toTitle() {
  const p = new URLSearchParams(location.search), keep = new URLSearchParams();
  for (const k of KEEP) if (p.has(k)) keep.set(k, p.get(k));
  const q = keep.toString();
  location.href = location.pathname + (q ? `?${q}` : '');
}

function act(a) {
  if (a === 'resume') close();
  else if (a === 'save' && !store.test) { saveNow(); saved = true; render(); }
  else if (a === 'title') {
    if (!inRun()) { if (!store.test) saveNow(); toTitle(); return; }
    window.removeEventListener('keydown', onKey, true);   // die Rückfrage hat ihre eigenen Tasten
    const onClearing = game()?.scene.getScene('clearing')?.sys.isPaused();   // Tiere einer laufenden Lichtung bleiben zurück
    confirmBox({ title: t('gmRunTitle'), text: t(onClearing ? 'gmRunText' : 'gmRunTextArk'), yes: t('gmToMenu'), no: t('gmStay'), danger: true },
      () => { if (!store.test) saveNow(); toTitle(); },
      () => { window.addEventListener('keydown', onKey, true); });
  }
}

function onDown(e) {
  if (document.querySelector('.confirm')) return;
  const b = e.target.closest('.mbtn');
  if (b) { e.preventDefault(); if (!b.disabled) act(b.dataset.act); }
  else if (!e.target.closest('.gm-in')) { e.preventDefault(); close(); }
}

function onKey(e) {
  if (e.code === 'Escape' || e.code === 'KeyP') close();
  e.stopPropagation(); e.preventDefault();
}
