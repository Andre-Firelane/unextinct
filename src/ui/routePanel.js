// Wahl der nächsten Lichtung (plan.md 4.3): türkiser Hintergrund, 2 Karten. Jede zeigt die Belohnung oben, darunter Kartentyp,
// Wetter und beide Arten mit Anzahl. Antippen oder 1/2 wählt, R würfelt neu (dieselben Würfel wie in der Kapsel).
// Unten die bisher geretteten Tiere. Dazu die Schlusstafel des Durchlaufs.
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { run, REROLLS } from '../supply.js';
import { exp, rollCards, CLEARINGS } from '../expedition.js';

const animalImg = (sp, cls = '') => `<img class="${cls}" src="art/icon-${sp}.svg" alt="">`;

function rewardHtml(c) {
  if (c.reward === 'drop') {
    return `<div class="rw drop"><div class="big">${ICONS.drop}</div><span class="tag">${t('rewardDrop')}</span><small>${t('rewardDropText')}</small></div>`;
  }
  if (c.reward === 'rare') {
    return `<div class="rw ${c.tier}"><div class="big">${animalImg(c.sp)}<i class="star">★</i></div>
      <span class="tag">${t(c.tier === 'epic' ? 'rewardEpic' : 'rewardRare')}</span><small>${t(`name_${c.sp}`)}</small></div>`;
  }
  return `<div class="rw animals"><div class="big">${animalImg(c.sp)}</div>
    <span class="tag">${t('rewardAnimals')}</span><small>${t('count', c.sp, c.counts[c.sp])}</small></div>`;
}

function cardHtml(c, i) {
  const beasts = Object.entries(c.counts).map(([sp, n]) => `<span class="beast" title="${t(`name_${sp}`)}">${animalImg(sp)}<b>×${n}</b></span>`).join('');
  return `<button class="rcard r-${c.reward}" data-i="${i}"><kbd>${i + 1}</kbd>
    ${rewardHtml(c)}
    <div class="place"><b>${t(`map_${c.map}`)}</b><span class="wx">${ICONS[c.weather] || ''}${t(`weather_${c.weather}`)}</span></div>
    <div class="beasts">${beasts}</div></button>`;
}

function savedHtml() {
  if (!exp.saved.length) return '';
  const icons = exp.saved.map((a) => `<span class="sv${a.tier ? ` ${a.tier}` : ''}">${animalImg(a.sp)}</span>`).join('');
  return `<div class="saved"><span class="lbl">${t('routeSaved')}</span>${icons}</div>`;
}

// Passt die Tafel in den Bildschirm (wie die Kapsel-Tafel)
function fitter(el, w, h) {
  const fit = () => {
    const k = Math.min(1, (window.innerWidth - 16) / w, (window.innerHeight - 16) / h);
    el.querySelector('.route-in').style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  window.addEventListener('resize', fit);
  return { fit, off: () => window.removeEventListener('resize', fit) };
}

export function openRoute(onPick) {
  let cards = rollCards();
  const el = document.createElement('div');
  el.className = 'route';
  document.getElementById('ui').append(el);
  const { fit, off } = fitter(el, 660, 560);
  const render = () => {
    const dots = Array.from({ length: CLEARINGS }, (_, i) => `<i class="${i < exp.step ? 'past' : i === exp.step ? 'now' : ''}"></i>`).join('');
    const dice = Array.from({ length: REROLLS }, (_, i) => `<span class="${i < run.rerolls ? '' : 'used'}">${ICONS.die}</span>`).join('');
    el.innerHTML = `<div class="route-in">
      <div class="steps">${dots}</div>
      <h1>${t('routeTitle', exp.step + 1, CLEARINGS)}</h1><p>${t('routePick')}</p>
      <div class="rcards">${cards.map(cardHtml).join('')}</div>
      <button class="reroll"${run.rerolls > 0 ? '' : ' disabled'}><span class="dice">${dice}</span>${t('reroll')}<kbd>R</kbd></button>
      ${savedHtml()}</div>`;
    el.querySelectorAll('.rcard').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); pick(+b.dataset.i); }));
    el.querySelector('.reroll').addEventListener('pointerdown', (e) => { e.preventDefault(); reroll(); });
    fit();
  };
  const reroll = () => {
    if (run.rerolls <= 0) return;
    run.rerolls--;
    cards = rollCards();
    render();
    el.querySelector('.rcards').classList.add('roll');
  };
  const pick = (i) => {
    const c = cards[i];
    if (!c) return;
    close();
    onPick(c);
  };
  const onKey = (e) => {
    const n = { Digit1: 0, Digit2: 1, Numpad1: 0, Numpad2: 1 }[e.code];
    if (n !== undefined) pick(n);
    else if (e.code === 'KeyR') reroll();
    e.stopPropagation(); e.preventDefault();
  };
  const close = () => { window.removeEventListener('keydown', onKey, true); off(); el.remove(); };
  window.addEventListener('keydown', onKey, true);
  render();
}

// Ende des Durchlaufs: alle geretteten Tiere, „Neue Expedition“
export function showRunDone(onNew) {
  const el = document.createElement('div');
  el.className = 'route';
  document.getElementById('ui').append(el);
  const { fit, off } = fitter(el, 660, 420);
  el.innerHTML = `<div class="route-in end">
    <div class="steps">${Array.from({ length: CLEARINGS }, () => '<i class="past"></i>').join('')}</div>
    <h1>${t('runDoneTitle')}</h1><p>${t('runDoneLine', exp.saved.length)}</p>
    ${savedHtml()}
    <button class="go">${t('newRun')}</button></div>`;
  const go = (e) => { e.preventDefault(); window.removeEventListener('keydown', onKey, true); off(); el.remove(); onNew(); };
  const onKey = (e) => { if (e.code === 'Enter' || e.code === 'Space') go(e); };
  el.querySelector('.go').addEventListener('click', go);
  window.addEventListener('keydown', onKey, true);
  fit();
}
