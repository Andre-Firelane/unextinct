// Hauptmenü beim Start (wie im Zoo-Spiel): Weiterspielen (nur mit Spielstand), Neues Spiel (mit Spielstand erst nach einer
// Rückfrage, dann ist der alte Stand weg) und Test-Spiel (beginnt immer von vorn und speichert nie, der echte Stand bleibt
// unberührt; src/store.js). Enter = der grüne Knopf. Mit Test-Schaltern in der Adresse (?gift, ?room …, ?direct) gibt es kein Menü.
import { edge } from '../view.js';
import { t, LANG } from '../text.js';
import { store, KEYS, hasSave, removeItem } from '../store.js';
import { coll, reloadColl } from '../collection.js';
import { reloadRecord } from '../expedition.js';
import { reloadTold } from '../told.js';
import { confirmBox } from './confirm.js';
import { startLogoPet } from './logoPet.js';
import { openTestPanel } from './testPanel.js';

// nur diese Schalter erlauben das Menü (test: Test-Spiel aus der Schalter-Tafel, src/ui/testPanel.js, startet direkt) (Sprache, Auflösung, Bildrate); alles andere ist ein Test und startet direkt
const MENU_OK = ['lang', 'res', 'fps'];
export const wantsMenu = () => [...new URLSearchParams(location.search).keys()].every((k) => MENU_OK.includes(k));

function savedLine() {
  const n = coll.animals.filter((a) => !a.egg).length;
  const parts = [t('menuAnimals', n)];
  if (coll.savedAt) {
    const d = new Date(coll.savedAt);
    parts.push(d.toLocaleDateString(LANG, { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' }));
  }
  return parts.join(' · ');
}

// Logo (Entwurf A aus stil-tests/logo.cjs): türkiser „UN“-Stempel vor EXTINCT, darauf ein zufälliges Tier (logoPet.js); gleich im Ladebildschirm (index.html)
const LOGO = '<div class="logo"><div class="lg-card"><span class="lg-un">UN</span><span class="lg-ex">EXTINCT</span></div></div>';

// onStart(): das Spiel geht los (Sammlung, Rekord und Funksprüche sind dann passend geladen)
export function openMainMenu(onStart) {
  const saved = hasSave();
  const el = document.createElement('div');
  el.id = 'menu';
  el.innerHTML = `<div class="menu-in">
      ${LOGO}<div class="sub">${t('menuSub')}</div>
      <button class="mbtn go" data-act="continue"${saved ? '' : ' disabled'}><span>${t('menuContinue')}</span><small>${saved ? savedLine() : t('menuNoSave')}</small></button>
      <button class="mbtn" data-act="new"><span>${t('menuNew')}</span></button>
      <button class="mbtn test" data-act="test"><span>${t('menuTest')}</span><small>${t('menuTestNote')}</small></button>
    </div>`;
  document.getElementById('ui').append(el);   // in #ui, damit die Rückfrage (auch dort) darüber liegt
  startLogoPet(el);
  let busy = false;   // Rückfrage offen
  const fit = () => {
    const k = Math.min(1, (window.innerWidth - 24 - edge()) / 480, (window.innerHeight - 24 - edge()) / 640);
    el.querySelector('.menu-in').style.transform = `scale(${k})`;
  };
  const close = () => {
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    el.classList.add('gone');
    setTimeout(() => el.remove(), 400);
    onStart();
  };
  const fresh = () => { reloadColl(); reloadRecord(); reloadTold(); };
  const act = (a) => {
    if (busy) return;
    if (a === 'continue' && saved) close();
    else if (a === 'new') {
      const go = () => { for (const k of KEYS) removeItem(k); fresh(); close(); };
      if (!saved) return go();
      busy = true;
      confirmBox({ title: t('menuNewTitle'), text: t('menuNewText'), yes: t('menuNewYes'), no: t('menuNewNo') }, go, () => { busy = false; });
    } else if (a === 'test') {
      // erst die Test-Schalter zum Anklicken (src/ui/testPanel.js); das Menü hört solange nicht auf Tasten
      busy = true;
      window.removeEventListener('keydown', onKey, true);
      el.style.visibility = 'hidden';
      openTestPanel(() => { store.test = true; fresh(); close(); },
        () => { busy = false; el.style.visibility = ''; window.addEventListener('keydown', onKey, true); });
    }
  };
  const onKey = (e) => {
    if (busy) return;
    if (e.code === 'Enter' || e.code === 'NumpadEnter') act(saved ? 'continue' : 'new');
    e.stopPropagation(); e.preventDefault();
  };
  el.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.mbtn');
    if (b && !b.disabled) { e.preventDefault(); act(b.dataset.act); }
  });
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', fit);
  fit();
}
