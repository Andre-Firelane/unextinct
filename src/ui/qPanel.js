// Qs Werkstatt (plan.md 7.0): Erfindungen mit Wissen bauen. Je Erfindung eine Karte mit Wirkung, Preis und Zustand
// (gebaut, zuerst die vorige, zu wenig Wissen, bauen). Esc oder „Zurück“ schließt.
import { edge } from '../view.js';
import { ICONS } from './icons.js';
import { t } from '../text.js';
import { coll, INVENTIONS, inventionState, build, PENS, penShow, penLevel } from '../collection.js';
import { nurseryOpen, PLACES } from '../nursery.js';

// Gehege-Ausbau erstmal ausgeblendet (Andre, 28. Dezember 2026: unklar, ob er nötig ist); schon gebaute Stufen wirken weiter
const SHOW_PENS = false;

export function openWorkshop(onBack) {
  const el = document.createElement('div');
  el.className = 'route refuge qws';
  document.getElementById('ui').append(el);
  const fit = () => {
    const box = el.querySelector('.route-in');
    const k = box && Math.min(1, (window.innerWidth - 36 - edge()) / box.offsetWidth, (window.innerHeight - 30 - edge()) / box.offsetHeight);   // so groß wie möglich
    if (box) box.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  window.addEventListener('resize', fit);
  let toastT = 0;
  const card = (v) => {
    const st = inventionState(v), name = t(`inv_${v.id}`);
    const eff = v.tank ? t('invTank', v.tank) : v.companion ? t({ sloth: 'invSloth', magpie: 'invMagpie', squirrel: 'invSquirrel' }[v.companion] || 'invDog') : v.buddy ? t(`invEff_${v.id}`) : v.nursery ? t('invNursery', PLACES[v.nursery]) : t('invSeat');
    const foot = st === 'built' ? `<span class="tag built">${t('invBuilt')}</span>`
      : st === 'locked' ? `<span class="tag">${t('invNeeds', t(`inv_${v.needs}`))}</span>`
        : `<button class="go small" data-b="${v.id}"${st === 'poor' ? ' disabled' : ''}>${t('invBuild')}</button>${st === 'poor' ? `<small>${t('invPoor')}</small>` : ''}`;
    return `<div class="inv s-${st}"><span class="ico">${ICONS[v.tank ? 'energy' : v.companion ? v.companion : v.buddy === 'dog' ? 'dog' : v.buddy ? 'robo' : v.nursery ? 'egg' : 'lift']}</span><b>${name}</b><span class="eff">${eff}</span>
      <span class="price">${ICONS.wissen}<b>${v.price}</b></span><div class="ifoot">${foot}</div></div>`;
  };
  // Gehege-Ausbau: je Gehege mit geretteten Tieren eine Karte mit der nächsten Stufe
  const penCard = (pen) => {
    const lv = penLevel(pen), v = INVENTIONS.find((x) => x.pen === pen && x.lv === lv + 1), name = t(`pen_${pen}`);
    const pics = PENS[pen].filter((sp) => coll.animals.some((a) => a.sp === sp)).map((sp) => `<img src="art/icon-${sp}.svg" alt="">`).join('');
    if (!v) return `<div class="inv pen s-built"><span class="pics">${pics}</span><b>${name}</b><span class="eff">${t('penFull', penShow(pen)[lv])}</span>
      <div class="ifoot"><span class="tag built">${t('penMax')}</span></div></div>`;
    const st = inventionState(v);
    return `<div class="inv pen s-${st}"><span class="pics">${pics}</span><b>${name}</b><span class="eff">${t('penEff', penShow(pen)[lv], penShow(pen)[lv + 1])}</span>
      <span class="price">${ICONS.wissen}<b>${v.price}</b></span><div class="ifoot"><button class="go small" data-b="${v.id}"${st === 'poor' ? ' disabled' : ''}>${t('invBuild')}</button>${st === 'poor' ? `<small>${t('invPoor')}</small>` : ''}</div></div>`;
  };
  const render = () => {
    // Gebautes verschwindet ganz (Andre, 9. Dezember 2026), auch voll ausgebaute Gehege
    const pens = !SHOW_PENS ? [] : Object.keys(PENS).filter((pen) => INVENTIONS.some((v) => v.pen === pen && v.lv === penLevel(pen) + 1) && PENS[pen].some((sp) => coll.animals.some((a) => a.sp === sp)));   // ohne Endling-Gehege (nichts auszubauen)
    // Begleiter-Stufen: nur die nächste (Hund erst, wenn er gebaut ist)
    const invs = INVENTIONS.filter((v) => !v.pen && !coll.built.includes(v.id) && (!v.buddy || !v.needs || coll.built.includes(v.needs))
      && (!v.nursery || (nurseryOpen() && (!v.needs || coll.built.includes(v.needs)))));   // Aufzuchtstation: erst wenn offen, nur die nächste Stufe
    el.innerHTML = `<div class="route-in ref">
      <h1 class="ref-h">${t('qTitle')}</h1><p class="line">${t('qLine')}</p>
      ${invs.length ? `<div class="invs">${invs.map(card).join('')}</div>` : ''}
      ${!invs.length && !pens.length ? `<p class="line">${t('qEmpty')}</p>` : ''}
      ${pens.length ? `<h2 class="qsub">${t('qPens')}</h2><div class="invs pens">${pens.map(penCard).join('')}</div>` : ''}
      <div class="arr-foot"><div class="have">${ICONS.wissen}<b>${coll.wissen}</b><span>${t('wissenName')}</span></div>
        <button class="back">${t('back')}<kbd>Esc</kbd></button></div></div>
      <div class="ref-toast"></div>`;
    el.querySelectorAll('[data-b]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.b;
      if (!build(id)) return;
      render();
      const tt = el.querySelector('.ref-toast');
      const pv = INVENTIONS.find((x) => x.id === id);
      tt.textContent = pv.pen ? t('penDone', t(`pen_${pv.pen}`)) : t('invDone', t(`inv_${id}`)); tt.classList.add('on');
      clearTimeout(toastT); toastT = setTimeout(() => tt.classList.remove('on'), 2400);
    }));
    el.querySelector('.back').addEventListener('click', close);
    fit();
  };
  const close = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', fit);
    el.remove();
    onBack();
  };
  const onKey = (e) => { if (e.code === 'Escape') close(e); e.stopPropagation(); };
  window.addEventListener('keydown', onKey, true);
  render();
}
