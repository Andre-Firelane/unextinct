// Zuflucht (Übergangstafel auf türkisem Grund, bis es die echte Zuflucht gibt; plan.md 3b, Schritt 3): alle geretteten Tiere als
// Karten mit Stufe, Arten-Bonus und Nebeneigenschaften. Antippen gibt ein Tier Prof. EZ zum Erforschen (Forschungspunkte:
// normal 1, selten 2, episch 3) oder nimmt es wieder weg. Oben die Boni, die damit für die nächste Expedition gelten.
// „Aufbrechen“ (Enter) startet den Durchlauf.
import { t, LANG } from '../text.js';
import { ICONS } from './icons.js';
import { coll, POINTS, toggleCrew, usedPoints, maxPoints, crewBoni, speciesValue, traitValue, byId } from '../collection.js';
import { tankSize } from '../expedition.js';

const ORDER = { epic: 0, rare: 1, normal: 2 };

function animalName(a) {
  const art = window.__game && window.__game.registry.get('art');
  const v = a.variant && art && art.variants[a.sp] && art.variants[a.sp][a.variant];
  return v ? v.name[LANG] : t(`name_${a.sp}`);
}
const dots = (n, of, cls = '') => Array.from({ length: of }, (_, i) => `<i class="${i < n ? `on ${cls}` : ''}"></i>`).join('');

function cardHtml(a, inCrew, fits) {
  const sv = speciesValue(a);
  const sb = sv === null ? `<span class="sb none">${t('sbLater')}</span>`
    : `<span class="sb"><b>${t(`sb_${a.sp}`)}</b> ${t(`sbText_${a.sp}`, sv)}</span>`;
  const traits = a.traits.map((tr) => `<li class="${tr.strong ? 'strong' : ''}"><b>${t(`tr_${tr.id}`)}</b> ${t(`trText_${tr.id}`, traitValue(tr))}</li>`).join('');
  return `<button class="acard t-${a.tier}${inCrew ? ' in' : ''}${!inCrew && !fits ? ' off' : ''}" data-id="${a.id}">
    <span class="cost">${dots(POINTS[a.tier], POINTS[a.tier])}</span>
    <span class="pic"><img src="art/icon-${a.sp}.svg" alt="">${a.tier !== 'normal' ? '<i class="star">★</i>' : ''}</span>
    <span class="nm">${animalName(a)}</span>
    ${a.tier !== 'normal' ? `<span class="tier">${t(a.tier === 'epic' ? 'tierEpic' : 'tierRare')}</span>` : ''}
    ${sb}
    ${traits ? `<ul class="tr">${traits}</ul>` : ''}
  </button>`;
}

// Boni der Crew als kurze Zeilen
function summary(b) {
  const L = [`<li class="tk">${ICONS.energy}<b>${t('sumTank', tankSize(b))}</b></li>`];
  const add = (k, ...v) => L.push(`<li>${t(k, ...v)}</li>`);
  if (b.sun) add('sumSun', b.sun);
  if (b.weatherPlus) add('sumWeather', b.weatherPlus);
  if (b.mounds) add('sumMounds', b.mounds);
  if (b.bigAmber) add('sumBigAmber');
  if (b.dice) add('sumDice', b.dice);
  if (b.cards > 2) add('sumCards', b.cards);
  if (b.luck) add('sumLuck', Math.round(b.luck * 100));
  if (b.amberPlus) add('sumAmber', b.amberPlus);
  if (b.insectMul > 1) add('sumInsect', b.insectMul);
  if (b.gentleEvery) add('sumGentle', b.gentleEvery);
  if (b.completePlus) add('sumComplete', b.completePlus);
  if (b.rarePlus || b.epicPlus) add('sumRadiant', b.rarePlus, b.epicPlus);
  return L.join('');
}

export function openRefuge(onGo) {
  const el = document.createElement('div');
  el.className = 'route refuge';
  document.getElementById('ui').append(el);
  const fit = () => {
    const k = Math.min(1, (window.innerWidth - 16) / 900, (window.innerHeight - 16) / 700);
    el.querySelector('.route-in').style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  window.addEventListener('resize', fit);
  let scroll = 0;
  const render = () => {
    const grid = el.querySelector('.ref-grid');
    if (grid) scroll = grid.scrollTop;
    const used = usedPoints(), max = maxPoints();
    const list = coll.animals.slice().sort((a, b) => ORDER[a.tier] - ORDER[b.tier] || a.sp.localeCompare(b.sp) || a.id - b.id);
    const slots = coll.crew.map(byId).filter(Boolean)
      .map((a) => `<span class="slot t-${a.tier}"><img src="art/icon-${a.sp}.svg" alt=""></span>`).join('');
    el.innerHTML = `<div class="route-in ref">
      <h1>${t('refugeTitle')}</h1><p>${t('refugeLine')}</p>
      <div class="ref-top">
        <div class="researcher"><span class="tag">Prof. <b>EZ</b></span>
          <span class="pts">${t('researchPoints')} ${dots(used, max, 'pt')}</span>
          <div class="slots">${slots || `<span class="empty">${t('crewEmpty')}</span>`}</div></div>
        <ul class="sum">${summary(crewBoni())}</ul>
      </div>
      <div class="ref-grid">${list.map((a) => cardHtml(a, coll.crew.includes(a.id), used + POINTS[a.tier] <= max)).join('')}</div>
      <button class="go">${t('depart')}<kbd>↵</kbd></button></div>`;
    el.querySelector('.ref-grid').scrollTop = scroll;
    el.querySelectorAll('.acard').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault();
      if (toggleCrew(+b.dataset.id)) render();
      else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); }
    }));
    el.querySelector('.go').addEventListener('click', go);
    fit();
  };
  const go = (e) => {
    if (e) e.preventDefault();
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    el.remove();
    onGo();
  };
  const onKey = (e) => {
    if (e.code === 'Enter' || e.code === 'NumpadEnter') go(e);
    e.stopPropagation();
  };
  window.addEventListener('keydown', onKey, true);
  render();
}
