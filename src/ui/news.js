// Zeitungsseite zum ersten Brief (plan.md 8c.1, 3b.10): „Lebender Dodo in Mauritius!“ mit dem Bild des abgegebenen Tiers.
// Ein leicht schiefes Blatt; Antippen, Enter, Leertaste oder Esc schließt, dann geht die Pinnwand auf.
import { edge } from '../view.js';
import { t } from '../text.js';

export function openNews(news, onDone) {
  const art = window.__game && window.__game.registry.get('art');
  const v = news.variant && art && art.variants[news.sp] && art.variants[news.sp][news.variant];
  const img = `art/icon-${news.sp}${v ? news.variant : ''}.svg`;
  const el = document.createElement('div');
  el.className = 'news';
  el.innerHTML = `<div class="paper">
    <div class="mast">${t('newsPaper')}</div>
    <h1>${t('newsHead', news.sp, t(`place_${news.place}`))}</h1>
    <div class="photo"><img src="${img}" alt="" draggable="false"></div>
    <div class="cols"><i></i><i></i><i></i><i></i><i></i><i></i></div>
  </div>`;
  const fit = () => {
    const k = Math.min(1, (window.innerWidth - 32 - edge()) / 560, (window.innerHeight - 32 - edge()) / 520);
    el.querySelector('.paper').style.setProperty('--k', k);
  };
  let ready = false;
  const close = (e) => {
    if (!ready) return;
    if (e) { e.preventDefault(); e.stopPropagation(); }
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    el.remove();
    onDone();
  };
  const onKey = (e) => {
    e.stopPropagation();
    if (['Enter', 'NumpadEnter', 'Space', 'Escape', 'KeyE'].includes(e.code)) close(e);
  };
  el.addEventListener('pointerdown', close);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', fit);
  document.getElementById('ui').append(el);
  fit();
  setTimeout(() => { ready = true; }, 600);   // nicht gleich wegklicken, was eben noch die Tafel war
}
